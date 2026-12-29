//! v0.5.0 Macro Orography Engine: two-stage domain-warped 5-octave Ridged Multifractal,
//! directional asymmetric `RidgeSpline` modulation, explicit 3-mode `CliffEdgeSpec`
//! transitions (`NaturalCliff`, `RetainingWall`, `WalkableBank`), geological fault steps,
//! `1.5–5.0 m` rock-bed strata terracing, lithology classification, and true multi-scale
//! (`2 m` / `6 m`) central-difference macro slopes (`WP-050-D`).
//!
//! Pure deterministic math: zero heap allocations per point query, Euclidean floor indexing
//! across negative coordinates and `x = 0` / `z = 0`, and zero chunk-boundary seams.

use std::cell::Cell;
use std::f64::consts::SQRT_2;
use std::sync::Arc;

use serde::{Deserialize, Serialize};

#[path = "rock_formation.rs"]
pub mod rock_formation;

use crate::relief::composition_spec::{CompositionSpec, RockFormationSpec};
use crate::relief::density::DEFAULT_BEDROCK_FLOOR_M;
use crate::relief::habitat::habitat_community::stable_species_code;
use crate::relief::site_contract::{BoundsXZ, CanopyPatch, SiteError, validate_canopy_patch};
use crate::relief::types::{
    BoundaryMode, CliffEdgeSpec, CliffProfileSpec, LithologyId, MacroField, MacroSample,
    ProtectedGeometry, ReliefMaterialId, ReliefSitePlan, RidgeSpline, TaggedProtectedGeometry,
    point_to_polygon_distance_xz, point_to_segment_distance_2d,
};
use crate::world_gen::landforms::{
    LandformError, LandformField, LandformHost, LandformMaterial, LandformProtection,
    LandformSample, LandformSite,
};
use crate::world_gen::{MultiBiomeId, MultiNoiseSample, MULTI_BIOME_COUNT, SEA_LEVEL_M, atlas};
use rock_formation::RockFormationField;

// ---------------------------------------------------------------------------
// Unified Bounded Rust Worker-Thread Budget & Nested-Parallelism Guard
// ---------------------------------------------------------------------------

/// Default minimum/maximum Rust worker budget (`clamp(available_parallelism - 2, 2, 6)`).
pub const DEFAULT_MIN_WORKER_BUDGET: usize = 2;
pub const DEFAULT_MAX_WORKER_BUDGET: usize = 6;
/// Hard safety upper bound when overridden via `SEED_MAX_WORKERS`.
pub const ENV_MAX_WORKER_BUDGET: usize = 16;

thread_local! {
    /// Nesting depth of enclosing Rust worker-pool / parallel-scope frames on this OS thread.
    /// When `> 0`, inner `std::thread::scope` fan-outs collapse to `1` to prevent N x M
    /// thread oversubscription on desktop 6C/12T CPUs while keeping output 100% bit-exact.
    static PARALLEL_POOL_DEPTH: Cell<u32> = const { Cell::new(0) };
}

/// RAII guard marking the current OS thread as executing inside a bounded Rust worker
/// pool or parallel scope. Inner `bounded_scope_workers()` calls observe depth `> 0`
/// and run inline (`1`).
pub struct WorkerPoolThreadGuard {
    _private: (),
}

impl WorkerPoolThreadGuard {
    #[inline]
    pub fn enter() -> Self {
        PARALLEL_POOL_DEPTH.with(|d| d.set(d.get().saturating_add(1)));
        Self { _private: () }
    }
}

impl Drop for WorkerPoolThreadGuard {
    #[inline]
    fn drop(&mut self) {
        PARALLEL_POOL_DEPTH.with(|d| d.set(d.get().saturating_sub(1)));
    }
}

/// Returns `true` when this OS thread is already executing inside a Rust worker pool
/// or an enclosing `std::thread::scope` parallel block.
#[inline]
pub fn is_on_worker_pool_thread() -> bool {
    PARALLEL_POOL_DEPTH.with(|d| d.get() > 0)
}

/// Deterministic worker budget helper:
/// - Without override: `clamp(available_cores - 2, 2, 6)`
/// - With positive `SEED_MAX_WORKERS` override: `clamp(override, 1, 16)`
#[inline]
pub fn compute_worker_budget(available_cores: usize, env_override: Option<usize>) -> usize {
    if let Some(ov) = env_override {
        if ov >= 1 {
            return ov.clamp(1, ENV_MAX_WORKER_BUDGET);
        }
    }
    available_cores
        .saturating_sub(2)
        .clamp(DEFAULT_MIN_WORKER_BUDGET, DEFAULT_MAX_WORKER_BUDGET)
}

/// Unified host worker-thread budget respecting `SEED_MAX_WORKERS` if set to a
/// positive integer, otherwise `clamp(available_parallelism - 2, 2, 6)`.
pub fn unified_worker_budget() -> usize {
    let cores = std::thread::available_parallelism()
        .map(|n| n.get())
        .unwrap_or(4);
    let env_override = std::env::var("SEED_MAX_WORKERS")
        .ok()
        .and_then(|raw| raw.trim().parse::<usize>().ok())
        .filter(|&v| v >= 1);
    compute_worker_budget(cores, env_override)
}

/// Bounded worker count for `std::thread::scope` fan-outs inside `seed_core::relief`.
/// Collapses to `1` when already executing on a worker pool thread or nested scope.
#[inline]
pub fn bounded_scope_workers(work_items: usize) -> usize {
    if work_items <= 1 || is_on_worker_pool_thread() {
        return 1;
    }
    unified_worker_budget().min(work_items).max(1)
}

/// Relief terrain/refinement/horizon pool cap (`world_gen_node.rs`), sized so
/// `relief + support(1) + chunk_jobs + habitat <= max(total_budget, 4)` across all hosts
/// and `<= 6` on 12T hosts (`total_budget == 6`).
#[inline]
pub fn relief_pool_worker_cap(total_budget: usize) -> usize {
    let other_pools = 1 + chunk_jobs_worker_cap(total_budget) + habitat_pool_worker_cap(total_budget);
    total_budget.saturating_sub(other_pools).clamp(1, 6)
}

/// Async heightfield chunk-jobs pool cap (`chunk_jobs_node.rs`).
#[inline]
pub fn chunk_jobs_worker_cap(total_budget: usize) -> usize {
    match total_budget {
        0..=6 => 1,
        n => (n / 4).clamp(1, 2),
    }
}

/// Bounded habitat tile worker pool cap (`micro_landscape_node.rs`, 1..=2 threads).
#[inline]
pub fn habitat_pool_worker_cap(total_budget: usize) -> usize {
    match total_budget {
        0..=7 => 1,
        _ => 2,
    }
}

// ---------------------------------------------------------------------------
// Constants & Deterministic Gradient Table
// ---------------------------------------------------------------------------

/// Two-stage domain warp parameters from Spec Section 3.1.A:
/// `p' = p + 65 * N_2(p / 460) + 14 * N_2(p / 96)`.
const WARP_COARSE_AMP_M: f64 = 65.0;
const WARP_COARSE_SCALE_M: f64 = 460.0;
const WARP_FINE_AMP_M: f64 = 14.0;
const WARP_FINE_SCALE_M: f64 = 96.0;

/// 5-octave weighted Ridged Multifractal constants from Spec Section 3.1.A.
const RIDGED_OCTAVES: usize = 5;
const RIDGED_GAIN: f64 = 0.52;
/// Exact geometric sum `1 + 0.52 + 0.52^2 + 0.52^3 + 0.52^4`.
const RIDGED_NORM: f64 = 1.0 + 0.52 + 0.2704 + 0.140608 + 0.07311616;

// Independent deterministic SplitMix64 channel salts.
const SALT_WARP_CX: u64 = 0x10a1_9f23_5c4b_0001;
const SALT_WARP_CZ: u64 = 0x10a1_9f23_5c4b_0002;
const SALT_WARP_FX: u64 = 0x10a1_9f23_5c4b_0003;
const SALT_WARP_FZ: u64 = 0x10a1_9f23_5c4b_0004;
const SALT_RIDGED_HILLS: u64 = 0x20b2_8e34_6d5c_0010;
const SALT_RIDGED_COAST: u64 = 0x20b2_8e34_6d5c_0020;
const SALT_RIDGED_GORGE: u64 = 0x20b2_8e34_6d5c_0030;
const SALT_RIDGED_ALPINE: u64 = 0x20b2_8e34_6d5c_0040;
const SALT_RIDGED_CIRQUE: u64 = 0x20b2_8e34_6d5c_0050;
const SALT_RIDGED_FAR: u64 = 0x20b2_8e34_6d5c_0060;
const SALT_CONTINENT: u64 = 0x30c3_7d45_7e6d_0070;
const SALT_STRATA_DIP: u64 = 0x40d4_6c56_8f7e_0080;
const SALT_FAULT_TRACE: u64 = 0x50e5_5b67_908f_0090;
const SALT_LITHOLOGY: u64 = 0x60f6_4a78_a190_00a0;
const SALT_HUMIDITY: u64 = 0x7007_3989_b2a1_00b0;
const SALT_CLIFF_CRAG: u64 = 0x8018_289a_c3b2_00c0;
const SALT_SPLINE_WARP_X: u64 = 0x9029_17ab_d4c3_00d0;
const SALT_SPLINE_WARP_Z: u64 = 0x9029_17ab_d4c3_00d1;
const SALT_ALPINE_SEED_SHIFT: u64 = 0xa03a_06bc_e5d4_00e0;
const SALT_RIDGE_DIR_NOISE: u64 = 0xb04b_f5cd_f6e5_00f0;
const SALT_FOREST_CANOPY: u64 = 0xc05c_e4de_07f6_0100;
const SALT_SNOW_EROSION: u64 = 0xd06d_d3ef_1807_0110;
const SALT_TECTONIC_STRIKE: u64 = 0xe17e_c2f0_2918_0120;
const SALT_MACRO_PROVINCE: u64 = 0xe17e_c2f0_2918_0121;
const SALT_MACRO_FOLD_1: u64 = 0xe17e_c2f0_2918_0122;
const SALT_MACRO_FOLD_2: u64 = 0xe17e_c2f0_2918_0123;
const SALT_MACRO_SADDLE: u64 = 0xe17e_c2f0_2918_0124;
const SALT_WATERSHED_TRUNK: u64 = 0xe17e_c2f0_2918_0125;
const SALT_WATERSHED_TRIB: u64 = 0xe17e_c2f0_2918_0126;
const SALT_MACRO_WARP_X: u64 = 0xe17e_c2f0_2918_0127;
const SALT_MACRO_WARP_Z: u64 = 0xe17e_c2f0_2918_0128;
const SALT_MESO_WARP_X: u64 = 0xf28f_b101_3a29_0130;
const SALT_MESO_WARP_Z: u64 = 0xf28f_b101_3a29_0131;
const SALT_MESO_ROLL: u64 = 0xf28f_b101_3a29_0132;
const SALT_MESO_SCARP: u64 = 0xf28f_b101_3a29_0133;
const SALT_MESO_SWALE: u64 = 0xf28f_b101_3a29_0134;

/// Coherent geological macro-orography province classification (V5-12).
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum MacroOrographyProvince {
    CordilleraRange,
    FoothillSpur,
    IntermontaneValley,
    WatershedBasin,
    PiedmontApron,
    OpenSea,
}

/// Public diagnostic sample exposing coherent macro ranges, intermontane valleys, watersheds,
/// basins, and local-detail noise confinement across the full 21 km x 15 km world (V5-12).
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
pub struct MacroGeologySample {
    pub province: MacroOrographyProvince,
    pub elevation_m: f64,
    pub base_elevation_m: f64,
    pub range_uplift_m: f64,
    pub valley_incision_m: f64,
    pub local_detail_m: f64,
    pub basin_flatness_01: f32,
    pub ridge_strike_xz: [f32; 2],
    pub forest_belt_weight: f32,
    pub horizon_layer_band: u8,
}

/// Canonical peak silhouette IDs for regional geological mountain spines & headlands (`WP-070-Q`).
pub const PEAK_ID_NONE: u16 = 0;
pub const PEAK_ID_NEAR_NW_SPUR: u16 = 1;
pub const PEAK_ID_EAST_HARBOR_CAPE: u16 = 2;
pub const PEAK_ID_WEST_HARBOR_CAPE: u16 = 3;
pub const PEAK_ID_MID_WEST_FLANK: u16 = 4;
pub const PEAK_ID_MID_EAST_FLANK: u16 = 5;
pub const PEAK_ID_MID_NORTH_FOOTHILLS: u16 = 6;
pub const PEAK_ID_NW_SOVEREIGN_PEAK: u16 = 7;
pub const PEAK_ID_NORTH_CROWN_PEAK: u16 = 8;
pub const PEAK_ID_EAST_ALPINE_MASSIF: u16 = 9;
pub const PEAK_ID_FAR_NORTH_CORDILLERA: u16 = 10;
pub const PEAK_ID_FAR_EAST_CORDILLERA: u16 = 11;
// Dedicated 4-Capital framing mountain / canyon / highland spines (W2-03).
pub const PEAK_ID_DAWNCREST_VINEYARD_HILLS: u16 = 12;
pub const PEAK_ID_DAWNCREST_LIMESTONE_RIDGE: u16 = 13;
pub const PEAK_ID_DAWNCREST_SOUTH_BLUFFS: u16 = 14;
pub const PEAK_ID_WHITEBIRCH_EMERALD_RIDGE: u16 = 15;
pub const PEAK_ID_WHITEBIRCH_SILVERWOOD_CREST: u16 = 16;
pub const PEAK_ID_IRONVEIN_TERRACOTTA_RIM: u16 = 17;
pub const PEAK_ID_IRONVEIN_BASALT_RIM: u16 = 18;
pub const PEAK_ID_FROSTGATE_WEST_SPUR: u16 = 19;
pub const PEAK_ID_FROSTGATE_CORDILLERA: u16 = 20;

const GREYHARBOR_ALPINE_SPINE_COUNT: usize = 5;
const GREYHARBOR_REGIONAL_SPINE_COUNT: usize = 6;

/// 32 exact unit gradient vectors `(cos(2*pi*k/32), sin(2*pi*k/32))` for bit-exact
/// cross-platform zero-trig 2D gradient noise.
const GRAD2_TABLE: [(f64, f64); 32] = [
    (1.0000000000000000, 0.0000000000000000),
    (0.9807852804032304, 0.1950903220161283),
    (0.9238795325112867, 0.3826834323650898),
    (0.8314696123025452, 0.5555702330196022),
    (0.7071067811865476, 0.7071067811865475),
    (0.5555702330196023, 0.8314696123025452),
    (0.3826834323650898, 0.9238795325112867),
    (0.1950903220161283, 0.9807852804032304),
    (0.0000000000000000, 1.0000000000000000),
    (-0.1950903220161282, 0.9807852804032304),
    (-0.3826834323650897, 0.9238795325112867),
    (-0.5555702330196022, 0.8314696123025452),
    (-0.7071067811865475, 0.7071067811865476),
    (-0.8314696123025452, 0.5555702330196023),
    (-0.9238795325112867, 0.3826834323650899),
    (-0.9807852804032304, 0.1950903220161283),
    (-1.0000000000000000, 0.0000000000000000),
    (-0.9807852804032304, -0.1950903220161282),
    (-0.9238795325112867, -0.3826834323650897),
    (-0.8314696123025452, -0.5555702330196022),
    (-0.7071067811865476, -0.7071067811865475),
    (-0.5555702330196023, -0.8314696123025452),
    (-0.3826834323650899, -0.9238795325112867),
    (-0.1950903220161284, -0.9807852804032304),
    (0.0000000000000000, -1.0000000000000000),
    (0.1950903220161281, -0.9807852804032304),
    (0.3826834323650896, -0.9238795325112867),
    (0.5555702330196021, -0.8314696123025453),
    (0.7071067811865475, -0.7071067811865476),
    (0.8314696123025451, -0.5555702330196024),
    (0.9238795325112866, -0.3826834323650899),
    (0.9807852804032304, -0.1950903220161285),
];

/// Pre-baked static regional alpine ridge spine descriptor.
#[derive(Debug, Clone, Copy)]
struct BuiltinAlpineSpine {
    peak_id: u16,
    points_xyz: &'static [[f64; 3]],
    flank_widths_m: [f64; 2],
    amplitude_m: f64,
    wavelength_m: f64,
    strike_dir_xz: [f64; 2],
    ridge_gamma: f64,
    salt: u64,
}

/// Built-in northern alpine cordillera spines at `~2.5 km` and `~3.8 km` north of H1/H3.
/// Positioned to flank the Citadel (`L18`/`L20`) on the North-West, Due-North, and Far-East
/// while leaving a deliberate low contrast saddle behind `L18 (192, 180, -1144)` and
/// `L20 (544, 184, -1184)`.
const BUILTIN_ALPINE_SPINES: &[BuiltinAlpineSpine] = &[
    // 1. North-West Sovereign Peak Spine (~2.5 km NNW of H1/H3, azimuth ~-22 deg)
    BuiltinAlpineSpine {
        peak_id: PEAK_ID_NW_SOVEREIGN_PEAK,
        points_xyz: &[
            [-1780.0, 520.0, -2560.0],
            [-1300.0, 625.0, -2860.0],
            [-990.0, 450.0, -2760.0],
        ],
        flank_widths_m: [270.0, 440.0],
        amplitude_m: 565.0,
        wavelength_m: 620.0,
        strike_dir_xz: [0.910, -0.415],
        ridge_gamma: 2.05,
        salt: 0xb101_0001,
    },
    // 2. North Crown Main Peak Spine (~2.5 km due North of H1/H3, azimuth ~-2..+8 deg)
    BuiltinAlpineSpine {
        peak_id: PEAK_ID_NORTH_CROWN_PEAK,
        points_xyz: &[
            [-530.0, 540.0, -2910.0],
            [-290.0, 640.0, -2960.0],
            [90.0, 585.0, -3040.0],
        ],
        flank_widths_m: [265.0, 460.0],
        amplitude_m: 585.0,
        wavelength_m: 680.0,
        strike_dir_xz: [0.979, -0.205],
        ridge_gamma: 2.15,
        salt: 0xb101_0002,
    },
    // 3. East Alpine Flanking Massif (right of L20 Citadel saddle, azimuth ~+58..+68 deg)
    BuiltinAlpineSpine {
        peak_id: PEAK_ID_EAST_ALPINE_MASSIF,
        points_xyz: &[
            [1880.0, 535.0, -2120.0],
            [2320.0, 610.0, -1840.0],
            [2760.0, 515.0, -1560.0],
        ],
        flank_widths_m: [320.0, 500.0],
        amplitude_m: 545.0,
        wavelength_m: 720.0,
        strike_dir_xz: [0.844, 0.537],
        ridge_gamma: 2.00,
        salt: 0xb101_0003,
    },
    // 4. Far Ring-3 Cordillera (~3.7-4.1 km north, multi-layered distant skyline crests)
    BuiltinAlpineSpine {
        peak_id: PEAK_ID_FAR_NORTH_CORDILLERA,
        points_xyz: &[
            [-2600.0, 760.0, -3720.0],
            [-1520.0, 845.0, -3960.0],
            [-680.0, 790.0, -4080.0],
            [220.0, 825.0, -4120.0],
        ],
        flank_widths_m: [500.0, 760.0],
        amplitude_m: 745.0,
        wavelength_m: 1220.0,
        strike_dir_xz: [0.990, -0.140],
        ridge_gamma: 2.10,
        salt: 0xb101_0004,
    },
    // 5. Far Ring-3 Eastern High Cordillera (beyond the East Flanking Massif)
    BuiltinAlpineSpine {
        peak_id: PEAK_ID_FAR_EAST_CORDILLERA,
        points_xyz: &[
            [2480.0, 725.0, -3280.0],
            [3160.0, 820.0, -2820.0],
            [3720.0, 755.0, -2360.0],
        ],
        flank_widths_m: [520.0, 760.0],
        amplitude_m: 725.0,
        wavelength_m: 1280.0,
        strike_dir_xz: [0.803, 0.596],
        ridge_gamma: 2.05,
        salt: 0xb101_0005,
    },
    // 6. Frostgate (Ironthorn) Towering Jagged Alpine Cordillera Massif (~880-1,350 m NNE/NE
    //    behind Frostgate bastion muster plaza at (-950, -5440), east of white_horn_pass)
    BuiltinAlpineSpine {
        peak_id: PEAK_ID_FROSTGATE_CORDILLERA,
        points_xyz: &[
            [-480.0, 620.0, -6180.0],
            [80.0, 715.0, -6120.0],
            [560.0, 635.0, -5680.0],
        ],
        flank_widths_m: [240.0, 390.0],
        amplitude_m: 410.0,
        wavelength_m: 560.0,
        strike_dir_xz: [0.894, 0.448],
        ridge_gamma: 2.25,
        salt: 0xb101_0006,
    },
];

/// Near and mid-distance geological headland & foothill spine descriptor (`WP-070-Q`).
#[derive(Debug, Clone, Copy)]
struct BuiltinRegionalRidgeSpine {
    peak_id: u16,
    layer_band: u8,
    points_xyz: &'static [[f64; 3]],
    flank_widths_m: [f64; 2],
    amplitude_m: f64,
    wavelength_m: f64,
    strike_dir_xz: [f64; 2],
    ridge_gamma: f64,
    lithology: LithologyId,
    fault_step_m: f64,
    salt: u64,
}

const BUILTIN_REGIONAL_SPINES: &[BuiltinRegionalRidgeSpine] = &[
    // Layer 1 (Near Headlands, Ring 1: 256-640 m)
    BuiltinRegionalRidgeSpine {
        peak_id: PEAK_ID_NEAR_NW_SPUR,
        layer_band: 1,
        points_xyz: &[
            [-540.0, 128.0, -960.0],
            [-360.0, 148.0, -1080.0],
            [-250.0, 122.0, -1180.0],
        ],
        flank_widths_m: [75.0, 115.0],
        amplitude_m: 126.0,
        wavelength_m: 180.0,
        strike_dir_xz: [0.796, -0.605],
        ridge_gamma: 1.95,
        lithology: LithologyId::Basalt,
        fault_step_m: 7.5,
        salt: 0xb201_0001,
    },
    BuiltinRegionalRidgeSpine {
        peak_id: PEAK_ID_EAST_HARBOR_CAPE,
        layer_band: 1,
        points_xyz: &[
            [860.0, 126.0, -420.0],
            [920.0, 152.0, -620.0],
            [960.0, 166.0, -820.0],
        ],
        flank_widths_m: [90.0, 145.0],
        amplitude_m: 145.0,
        wavelength_m: 210.0,
        strike_dir_xz: [0.242, -0.970],
        ridge_gamma: 1.90,
        lithology: LithologyId::CoastalCliff,
        fault_step_m: 8.5,
        salt: 0xb201_0002,
    },
    BuiltinRegionalRidgeSpine {
        peak_id: PEAK_ID_WEST_HARBOR_CAPE,
        layer_band: 1,
        points_xyz: &[
            [-605.0, 178.0, -10.0],
            [-760.0, 174.0, -190.0],
            [-920.0, 164.0, -460.0],
            [-820.0, 142.0, -680.0],
        ],
        flank_widths_m: [82.0, 145.0],
        amplitude_m: 182.0,
        wavelength_m: 195.0,
        strike_dir_xz: [-0.306, -0.952],
        ridge_gamma: 2.00,
        lithology: LithologyId::CoastalCliff,
        fault_step_m: 9.0,
        salt: 0xb201_0003,
    },
    // Layer 2 (Mid Foothills & Flanking Massifs, Ring 2: 640-1600 m)
    BuiltinRegionalRidgeSpine {
        peak_id: PEAK_ID_MID_WEST_FLANK,
        layer_band: 2,
        points_xyz: &[
            [-960.0, 170.0, -1340.0],
            [-740.0, 140.0, -1040.0],
            [-560.0, 108.0, -800.0],
        ],
        flank_widths_m: [95.0, 200.0],
        amplitude_m: 135.0,
        wavelength_m: 340.0,
        strike_dir_xz: [0.595, 0.804],
        ridge_gamma: 1.95,
        lithology: LithologyId::Limestone,
        fault_step_m: 6.5,
        salt: 0xb201_0004,
    },
    BuiltinRegionalRidgeSpine {
        peak_id: PEAK_ID_MID_EAST_FLANK,
        layer_band: 2,
        points_xyz: &[
            [780.0, 165.0, -760.0],
            [940.0, 240.0, -1040.0],
            [1160.0, 318.0, -1380.0],
        ],
        flank_widths_m: [95.0, 215.0],
        amplitude_m: 265.0,
        wavelength_m: 360.0,
        strike_dir_xz: [0.522, -0.853],
        ridge_gamma: 2.00,
        lithology: LithologyId::Limestone,
        fault_step_m: 8.0,
        salt: 0xb201_0005,
    },
    BuiltinRegionalRidgeSpine {
        peak_id: PEAK_ID_MID_NORTH_FOOTHILLS,
        layer_band: 2,
        points_xyz: &[
            [-460.0, 250.0, -1620.0],
            [-180.0, 282.0, -1720.0],
            [60.0, 230.0, -1680.0],
        ],
        flank_widths_m: [120.0, 200.0],
        amplitude_m: 260.0,
        wavelength_m: 340.0,
        strike_dir_xz: [0.993, -0.115],
        ridge_gamma: 2.05,
        lithology: LithologyId::Granite,
        fault_step_m: 10.0,
        salt: 0xb201_0006,
    },
    // -----------------------------------------------------------------------
    // Dedicated Framing Spines for the 4 Non-Greyharbor Capitals (W2-03)
    // Positioned strictly outside each capital grading apron, roads & rivers.
    // -----------------------------------------------------------------------
    // 7. Dawncrest (Morningstar) N/NNW Sunlit Terraced Vineyard Hills (~640-840 m N of (4020, 880))
    BuiltinRegionalRidgeSpine {
        peak_id: PEAK_ID_DAWNCREST_VINEYARD_HILLS,
        layer_band: 1,
        points_xyz: &[
            [3560.0, 96.0, 140.0],
            [3880.0, 118.0, 200.0],
            [4180.0, 98.0, 260.0],
        ],
        flank_widths_m: [135.0, 195.0],
        amplitude_m: 96.0,
        wavelength_m: 260.0,
        strike_dir_xz: [0.980, 0.198],
        ridge_gamma: 1.75,
        lithology: LithologyId::Limestone,
        fault_step_m: 5.5,
        salt: 0xb202_0001,
    },
    // 8. Dawncrest East Dawnwater River-Valley Limestone Ridge (~1,150-1,350 m E across Dawnwater)
    BuiltinRegionalRidgeSpine {
        peak_id: PEAK_ID_DAWNCREST_LIMESTONE_RIDGE,
        layer_band: 2,
        points_xyz: &[
            [5180.0, 155.0, 220.0],
            [5320.0, 185.0, 720.0],
            [5160.0, 150.0, 1260.0],
        ],
        flank_widths_m: [145.0, 255.0],
        amplitude_m: 152.0,
        wavelength_m: 340.0,
        strike_dir_xz: [-0.020, 0.999],
        ridge_gamma: 1.95,
        lithology: LithologyId::Limestone,
        fault_step_m: 9.0,
        salt: 0xb202_0002,
    },
    // 9. Dawncrest South River-Valley Limestone Bluffs (~1,050-1,200 m S across Dawnwater bend)
    BuiltinRegionalRidgeSpine {
        peak_id: PEAK_ID_DAWNCREST_SOUTH_BLUFFS,
        layer_band: 2,
        points_xyz: &[
            [3680.0, 115.0, 1960.0],
            [4180.0, 138.0, 2000.0],
            [4680.0, 120.0, 1860.0],
        ],
        flank_widths_m: [145.0, 225.0],
        amplitude_m: 112.0,
        wavelength_m: 310.0,
        strike_dir_xz: [0.995, -0.100],
        ridge_gamma: 1.85,
        lithology: LithologyId::Limestone,
        fault_step_m: 6.5,
        salt: 0xb202_0003,
    },
    // 10. Whitebirch (Emeraldbough) North Rolling Emerald Highland Ridge (~850-1,060 m N/NNE of (4360, -2020))
    BuiltinRegionalRidgeSpine {
        peak_id: PEAK_ID_WHITEBIRCH_EMERALD_RIDGE,
        layer_band: 2,
        points_xyz: &[
            [4120.0, 185.0, -2840.0],
            [4520.0, 215.0, -3040.0],
            [4920.0, 190.0, -3200.0],
        ],
        flank_widths_m: [155.0, 240.0],
        amplitude_m: 175.0,
        wavelength_m: 350.0,
        strike_dir_xz: [0.919, -0.394],
        ridge_gamma: 1.80,
        lithology: LithologyId::Limestone,
        fault_step_m: 6.5,
        salt: 0xb202_0004,
    },
    // 11. Whitebirch East Silverwood Canopy-Valley Crest (~1,080-1,300 m E/SE across Dawnwater)
    BuiltinRegionalRidgeSpine {
        peak_id: PEAK_ID_WHITEBIRCH_SILVERWOOD_CREST,
        layer_band: 2,
        points_xyz: &[
            [5460.0, 185.0, -2140.0],
            [5560.0, 222.0, -1680.0],
            [5360.0, 178.0, -1220.0],
        ],
        flank_widths_m: [145.0, 235.0],
        amplitude_m: 178.0,
        wavelength_m: 340.0,
        strike_dir_xz: [-0.110, 0.994],
        ridge_gamma: 1.85,
        lithology: LithologyId::Granite,
        fault_step_m: 7.0,
        salt: 0xb202_0005,
    },
    // 12. Ironvein (Copperanvil) N/NE Tiered Terracotta Canyon Rim (~690-820 m N/NE of (-4370, -1790))
    BuiltinRegionalRidgeSpine {
        peak_id: PEAK_ID_IRONVEIN_TERRACOTTA_RIM,
        layer_band: 1,
        points_xyz: &[
            [-4380.0, 265.0, -2480.0],
            [-4080.0, 305.0, -2490.0],
            [-3820.0, 262.0, -2260.0],
        ],
        flank_widths_m: [110.0, 210.0],
        amplitude_m: 205.0,
        wavelength_m: 260.0,
        strike_dir_xz: [0.930, 0.368],
        ridge_gamma: 2.05,
        lithology: LithologyId::Sandstone,
        fault_step_m: 12.5,
        salt: 0xb202_0006,
    },
    // 13. Ironvein W/SW Basalt Canyon Rim across Copper Run (~1,100-1,250 m W/SW of Ironvein)
    BuiltinRegionalRidgeSpine {
        peak_id: PEAK_ID_IRONVEIN_BASALT_RIM,
        layer_band: 2,
        points_xyz: &[
            [-5560.0, 285.0, -1920.0],
            [-5440.0, 330.0, -1360.0],
            [-5020.0, 280.0, -860.0],
        ],
        flank_widths_m: [120.0, 235.0],
        amplitude_m: 295.0,
        wavelength_m: 300.0,
        strike_dir_xz: [0.456, 0.890],
        ridge_gamma: 2.10,
        lithology: LithologyId::Basalt,
        fault_step_m: 14.0,
        salt: 0xb202_0007,
    },
    // 14. Frostgate (Ironthorn) West-Northwest Sentinel Alpine Spur (~1,030-1,200 m W/WNW of (-950, -5440))
    BuiltinRegionalRidgeSpine {
        peak_id: PEAK_ID_FROSTGATE_WEST_SPUR,
        layer_band: 2,
        points_xyz: &[
            [-1980.0, 440.0, -5420.0],
            [-2040.0, 510.0, -5860.0],
            [-2340.0, 465.0, -6240.0],
        ],
        flank_widths_m: [175.0, 285.0],
        amplitude_m: 345.0,
        wavelength_m: 410.0,
        strike_dir_xz: [-0.410, -0.912],
        ridge_gamma: 2.15,
        lithology: LithologyId::Granite,
        fault_step_m: 12.0,
        salt: 0xb202_0008,
    },
];

/// Regional river-gorge & glacial-valley incision curve (`V_river(p)` in Astra Section 8.2).
#[derive(Debug, Clone, Copy)]
struct BuiltinValleyChannel {
    polyline_xz: &'static [[f64; 2]],
    half_width_m: f64,
    depth_m: f64,
    end_taper_m: f64,
}

const BUILTIN_VALLEY_CHANNELS: &[BuiltinValleyChannel] = &[
    // 1. West Gorge fluvial drainage from northern foothills down to Harbor Bay
    BuiltinValleyChannel {
        polyline_xz: &[
            [-327.0, -330.0],
            [-334.0, -640.0],
            [-392.0, -1120.0],
            [-530.0, -1740.0],
        ],
        half_width_m: 58.0,
        depth_m: 34.0,
        end_taper_m: 140.0,
    },
    // 2. Glacial inter-massif pass separating NW Sovereign Peak from North Crown Main Peak
    BuiltinValleyChannel {
        polyline_xz: &[
            [-760.0, -2040.0],
            [-805.0, -2780.0],
            [-930.0, -3560.0],
        ],
        half_width_m: 215.0,
        depth_m: 112.0,
        end_taper_m: 260.0,
    },
    // 3. Eastern glacial trough reinforcing Citadel open-sky backdrop contrast valley
    BuiltinValleyChannel {
        polyline_xz: &[
            [1160.0, -1520.0],
            [1520.0, -2140.0],
            [1860.0, -2840.0],
        ],
        half_width_m: 240.0,
        depth_m: 108.0,
        end_taper_m: 280.0,
    },
    // 4. Mid-north alpine couloir valley sculpting independent sub-peaks
    BuiltinValleyChannel {
        polyline_xz: &[
            [-145.0, -1980.0],
            [-85.0, -2480.0],
            [-15.0, -3340.0],
        ],
        half_width_m: 155.0,
        depth_m: 62.0,
        end_taper_m: 220.0,
    },
];

/// Built-in regional coastal cliff escarpment along the Hydro-Mill south bluff belt
/// (`x = -460..-245, z = -445..-365`) providing 3 distinct rocky promontories separated
/// by the central harbor ship sightline cove (`x ~ -340..-310`).
/// Explicit `plan.cliff_edges` smoothly supersede these wherever authored.
#[derive(Debug, Clone, Copy)]
struct BuiltinSouthBluff {
    polyline_xz: &'static [[f64; 2]],
    top_y: f64,
    toe_y: f64,
    face_width_m: f64,
    top_blend_m: f64,
    toe_blend_m: f64,
    end_taper_m: f64,
    strata_strength: f64,
    fault_jump_m: f64,
}

const BUILTIN_SOUTH_BLUFFS: &[BuiltinSouthBluff] = &[
    // Bluff 1A: Outer West Sea-Cliff primary sheer drop (x = -456..-398, ~32 m drop!)
    BuiltinSouthBluff {
        polyline_xz: &[[-456.0, -431.0], [-426.0, -428.0], [-398.0, -425.0]],
        top_y: 38.0,
        toe_y: 6.0,
        face_width_m: 8.5,
        top_blend_m: 14.0,
        toe_blend_m: 7.5,
        end_taper_m: 7.5,
        strata_strength: 0.88,
        fault_jump_m: 6.0,
    },
    // Bluff 1B: Outer West wave-cut sea-edge drop below rocky bench (x = -456..-400)
    BuiltinSouthBluff {
        polyline_xz: &[[-456.0, -396.0], [-428.0, -393.0], [-400.0, -391.0]],
        top_y: 6.5,
        toe_y: -1.5,
        face_width_m: 4.5,
        top_blend_m: 6.0,
        toe_blend_m: 8.0,
        end_taper_m: 7.5,
        strata_strength: 0.82,
        fault_jump_m: 3.0,
    },
    // Bluff 2A: Inner West Headland primary sheer drop (x = -388..-346, ~28 m drop!)
    BuiltinSouthBluff {
        polyline_xz: &[[-388.0, -424.0], [-366.0, -421.0], [-346.0, -417.0]],
        top_y: 34.5,
        toe_y: 6.0,
        face_width_m: 8.0,
        top_blend_m: 14.0,
        toe_blend_m: 7.5,
        end_taper_m: 6.5,
        strata_strength: 0.86,
        fault_jump_m: 5.5,
    },
    // Bluff 2B: Inner West wave-cut sea-edge drop (x = -386..-348)
    BuiltinSouthBluff {
        polyline_xz: &[[-386.0, -391.0], [-366.0, -388.0], [-348.0, -385.0]],
        top_y: 6.2,
        toe_y: -1.2,
        face_width_m: 4.5,
        top_blend_m: 6.0,
        toe_blend_m: 8.0,
        end_taper_m: 6.5,
        strata_strength: 0.80,
        fault_jump_m: 2.5,
    },
    // Bluff 3A: East Mill Headland primary cliff (east of central harbor sightline, ~26 m drop!)
    BuiltinSouthBluff {
        polyline_xz: &[[-306.0, -420.0], [-278.0, -416.0], [-250.0, -411.0]],
        top_y: 34.0,
        toe_y: 7.5,
        face_width_m: 8.0,
        top_blend_m: 14.0,
        toe_blend_m: 8.0,
        end_taper_m: 7.5,
        strata_strength: 0.85,
        fault_jump_m: 5.0,
    },
    // Bluff 3B: East Mill Headland wave-cut sea-edge drop (x = -304..-254)
    BuiltinSouthBluff {
        polyline_xz: &[[-304.0, -388.0], [-278.0, -384.0], [-254.0, -380.0]],
        top_y: 7.5,
        toe_y: -0.5,
        face_width_m: 4.5,
        top_blend_m: 6.0,
        toe_blend_m: 8.0,
        end_taper_m: 7.5,
        strata_strength: 0.78,
        fault_jump_m: 2.5,
    },
];

// ---------------------------------------------------------------------------
// Public OrographyField & Free Entry Function
// ---------------------------------------------------------------------------

/// Deterministic v0.5.0 / v0.6.0 macro terrain generator implementing [`MacroField`].
///
/// Precomputes lightweight spatial bounds for authored `ridge_splines` and `cliff_edges`,
/// optionally couples a shared v0.6 [`RockFormationField`] (strike/dip bedding strata,
/// conjugate fracture joints, 3-tier cliff/block/notch erosion, and talus aprons), and
/// produces bit-exact identical results to [`sample_macro`] when no rock formations are attached.
#[derive(Debug, Clone)]
pub struct OrographyField {
    seed: u64,
    plan: ReliefSitePlan,
    ridge_bounds: Vec<[f64; 4]>,
    cliff_bounds: Vec<[f64; 4]>,
    rock_formations: Option<RockFormationField>,
    landforms: Option<Arc<LandformField>>,
}

impl OrographyField {
    /// Construct a new deterministic v0.5.0 macro orography field bound to `seed` and `plan`.
    pub fn new(seed: u64, plan: ReliefSitePlan) -> Self {
        let ridge_bounds = plan
            .ridge_splines
            .iter()
            .map(compute_ridge_aabb)
            .collect();
        let cliff_bounds = plan
            .cliff_edges
            .iter()
            .map(compute_cliff_aabb)
            .collect();
        Self {
            seed,
            plan,
            ridge_bounds,
            cliff_bounds,
            rock_formations: None,
            landforms: None,
        }
    }

    /// Construct a v0.6 macro orography field coupled with authored [`RockFormationSpec`]s.
    pub fn with_rock_formations(
        seed: u64,
        plan: ReliefSitePlan,
        specs: &[RockFormationSpec],
    ) -> Self {
        let mut field = Self::new(seed, plan);
        if !specs.is_empty() {
            field.rock_formations = Some(RockFormationField::from_specs(seed, specs));
        }
        field
    }

    /// Construct a v0.6 macro orography field coupled with a precompiled [`RockFormationField`].
    pub fn with_rock_formation_field(
        seed: u64,
        plan: ReliefSitePlan,
        rock_formations: RockFormationField,
    ) -> Self {
        let mut field = Self::new(seed, plan);
        if !rock_formations.is_empty() {
            field.rock_formations = Some(rock_formations);
        }
        field
    }

    /// Construct a v0.6 macro orography field coupled directly to a [`CompositionSpec`].
    pub fn from_composition(
        seed: u64,
        plan: ReliefSitePlan,
        composition: &CompositionSpec,
    ) -> Self {
        Self::with_rock_formation_field(
            seed,
            plan,
            RockFormationField::from_composition(seed, composition),
        )
    }

    /// Attach or replace the optional v0.6 [`RockFormationField`] on an existing `OrographyField`.
    pub fn attach_rock_formations(mut self, rock_formations: RockFormationField) -> Self {
        self.rock_formations = if rock_formations.is_empty() {
            None
        } else {
            Some(rock_formations)
        };
        self
    }

    #[inline]
    pub const fn seed(&self) -> u64 {
        self.seed
    }

    #[inline]
    pub fn plan(&self) -> &ReliefSitePlan {
        &self.plan
    }

    #[inline]
    pub fn rock_formations(&self) -> Option<&RockFormationField> {
        self.rock_formations.as_ref()
    }

    pub(crate) fn attach_world_landforms(
        mut self,
        protection: &LandformProtection,
    ) -> Result<Self, LandformError> {
        self.landforms = Some(Arc::new(
            crate::world_gen::landforms::plan_world_landforms_parallel(
                self.seed,
                atlas::atlas().bounds,
                protection,
                &|at| self.survey_landform_site(at),
            )?,
        ));
        Ok(self)
    }

    pub fn landforms(&self) -> Option<&LandformField> {
        self.landforms.as_deref()
    }

    pub fn landform_at(&self, x: f64, z: f64) -> Option<LandformSample<'_>> {
        self.landforms()?.sample([x, z])
    }

    fn survey_landform_site(&self, [x, z]: [f64; 2]) -> Option<LandformSite> {
        let base = self.eval_base(x, z);
        if base.explicit_boundary_locked {
            return None;
        }
        if (base.elevation - SEA_LEVEL_M).abs() <= 24.0 {
            let east = self.eval_base(x + 96.0, z).elevation;
            let west = self.eval_base(x - 96.0, z).elevation;
            let north = self.eval_base(x, z - 96.0).elevation;
            let south = self.eval_base(x, z + 96.0).elevation;
            let low = east.min(west).min(north).min(south);
            let high = east.max(west).max(north).max(south);
            if low < SEA_LEVEL_M - 1.0 && high > SEA_LEVEL_M + 1.0 {
                return Some(LandformSite {
                    host: LandformHost::Coast,
                    yaw_rad: Some((south - north).atan2(east - west).rem_euclid(std::f64::consts::TAU)),
                });
            }
        }
        if base.elevation <= SEA_LEVEL_M + 3.0 {
            return None;
        }
        let geology = grad_noise_2d(self.seed, x, z, 1100.0, SALT_FAULT_TRACE);
        let host = if base.elevation >= 170.0 {
            LandformHost::Alpine
        } else if base.lithology == LithologyId::Basalt {
            if base.wetness >= 0.45 {
                LandformHost::Geothermal
            } else {
                LandformHost::Volcanic
            }
        } else if base.elevation < 85.0
            && (atlas::sample(self.seed, x, z).1.biome_weights[MultiBiomeId::MarshFen.code() as usize] >= 0.25
                || (base.wetness >= 0.60 && geology < -0.22))
        {
            LandformHost::Geothermal
        } else if base.lithology == LithologyId::Limestone && geology > 0.02 {
            LandformHost::SolubleBedrock
        } else {
            LandformHost::Inland
        };
        Some(LandformSite::new(host))
    }

    fn eval_base(&self, x: f64, z: f64) -> CoreEval {
        eval_point_core(
            self.seed,
            x,
            z,
            &self.plan,
            Some(&self.ridge_bounds),
            Some(&self.cliff_bounds),
            self.rock_formations.as_ref(),
        )
    }

    /// Surveyed base elevation before the optional world landform field is evaluated.
    pub fn sample_base_elevation(&self, x: f64, z: f64) -> f64 {
        let (x, z) = sanitize_xz(x, z);
        self.eval_base(x, z).elevation
    }

    /// Fast continuous elevation query (`H'(x, z)` in meters) without finite differences.
    /// This is identical to `self.sample_macro(x, z).elevation`.
    #[inline]
    pub fn sample_elevation_only(&self, x: f64, z: f64) -> f64 {
        let (x, z) = sanitize_xz(x, z);
        let base = self.eval_base(x, z).elevation;
        let mut elev = self
            .landform_at(x, z)
            .map_or(base, |form| world_landform_surface(base, form));
        if let Some(field) = self.landforms() {
            let sec = field.sample_secondary_geomorphology([x, z]);
            if sec.present {
                let immunity = atlas::influence(x, z).relief_immunity_mask();
                elev += sec.height_delta_m * immunity;
            }
        }
        elev
    }

    /// Sample full [`MacroSample`] including true multi-scale central-difference slopes
    /// (`slope_2m` over `±1 m` span and `slope_6m` over `±3 m` span).
    pub fn sample_macro_point(&self, x: f64, z: f64) -> MacroSample {
        sample_macro_impl(
            self.seed,
            x,
            z,
            &self.plan,
            Some(&self.ridge_bounds),
            Some(&self.cliff_bounds),
            self.rock_formations.as_ref(),
            self.landforms(),
        )
    }

    /// Batch-sample an `n x n` cell-centered grid of [`MacroSample`] values at
    /// `(origin_x_m + (lx + 0.5) * cell_size_m, origin_z_m + (lz + 0.5) * cell_size_m)`,
    /// indexed row-major as `lz * n + lx`.
    ///
    /// When `cell_size_m` is `0.5` or `1.0` on an integer-meter origin (LOD 0 / LOD 1 tiles),
    /// shares the `±1 m` / `±3 m` finite-difference elevation stencil across a single padded
    /// halo grid (6.4x fewer core evaluations) with bit-exact IEEE-754 identity to
    /// [`Self::sample_macro_point`].
    pub(crate) fn sample_macro_grid(
        &self,
        origin_x_m: f64,
        origin_z_m: f64,
        cell_size_m: f64,
        cells_per_side: u32,
        parallel: bool,
    ) -> Vec<MacroSample> {
        let n = cells_per_side as usize;
        if n == 0 {
            return Vec::new();
        }
        let seed = self.seed;
        let plan = &self.plan;
        let ridge_bounds = Some(self.ridge_bounds.as_slice());
        let cliff_bounds = Some(self.cliff_bounds.as_slice());
        let rock_formations = self.rock_formations.as_ref();
        let tile_span_m = (n as f64) * cell_size_m;
        let halo_pad_m = 4.0;
        let h_min_x = origin_x_m - halo_pad_m;
        let h_min_z = origin_z_m - halo_pad_m;
        let h_max_x = origin_x_m + tile_span_m + halo_pad_m;
        let h_max_z = origin_z_m + tile_span_m + halo_pad_m;
        // Primary landforms extend to 1.0 * radius_m and secondary geomorphology aprons strictly
        // vanish beyond 1.82 * radius_m; a 2.0 * radius_m (= diameter_m) AABB check safely skips
        // all per-cell landform region lookups on tiles outside every landform halo.
        let landforms = self.landforms().filter(|lf| {
            lf.instances().iter().any(|f| {
                let [cx, cz] = f.center_xz_m();
                let r_apron = f.diameter_m();
                let dx = (h_min_x - cx).max(cx - h_max_x).max(0.0);
                let dz = (h_min_z - cz).max(cz - h_max_z).max(0.0);
                dx * dx + dz * dz < r_apron * r_apron
            })
        });

        let exact_halo_step = origin_x_m.is_finite()
            && origin_z_m.is_finite()
            && origin_x_m.fract() == 0.0
            && origin_z_m.fract() == 0.0
            && origin_x_m.abs() < 1e9
            && origin_z_m.abs() < 1e9
            && ((cell_size_m - 0.5).abs() == 0.0 || (cell_size_m - 1.0).abs() == 0.0);

        if exact_halo_step {
            let step_1: usize = if (cell_size_m - 0.5).abs() == 0.0 { 2 } else { 1 };
            let step_3: usize = step_1 * 3;
            let halo = step_3;
            let gw = n + 2 * halo;

            let mut elev = vec![0.0_f64; gw * gw];
            let mut center_data: Vec<CenterMacroEval> = vec![CenterMacroEval::EMPTY; n * n];

            let workers = if parallel && n >= 32 {
                bounded_scope_workers(gw)
            } else {
                1
            };

            if workers <= 1 {
                for gz in 0..gw {
                    let wz = origin_z_m + ((gz as isize - halo as isize) as f64 + 0.5) * cell_size_m;
                    let is_inner_z = gz >= halo && gz < halo + n;
                    let lz = gz.wrapping_sub(halo);
                    let elev_row = &mut elev[gz * gw..(gz + 1) * gw];
                    for gx in 0..gw {
                        let wx =
                            origin_x_m + ((gx as isize - halo as isize) as f64 + 0.5) * cell_size_m;
                        if is_inner_z && gx >= halo && gx < halo + n {
                            let eval = eval_point_with_landforms(
                                seed,
                                wx,
                                wz,
                                plan,
                                ridge_bounds,
                                cliff_bounds,
                                rock_formations,
                                landforms,
                            );
                            elev_row[gx] = eval.core.elevation;
                            center_data[lz * n + (gx - halo)] = eval;
                        } else {
                            elev_row[gx] = eval_elevation_with_landforms(
                                seed,
                                wx,
                                wz,
                                plan,
                                ridge_bounds,
                                cliff_bounds,
                                rock_formations,
                                landforms,
                            );
                        }
                    }
                }
            } else {
                let rows_per = gw.div_ceil(workers);
                let mut elev_rows: Vec<(usize, &mut [f64])> = elev
                    .chunks_mut(rows_per * gw)
                    .enumerate()
                    .map(|(bi, sl)| (bi * rows_per, sl))
                    .collect();
                // Compute interior center_data rows alongside elev_rows using a per-band Vec,
                // then copy into center_data in exact band order (zero unsafe).
                let band_centers: Vec<Vec<(usize, CenterMacroEval)>> = std::thread::scope(|s| {
                    let mut handles = Vec::with_capacity(elev_rows.len());
                    for (start_gz, elev_slice) in elev_rows.drain(..) {
                        let band_rows = elev_slice.len() / gw;
                        handles.push(s.spawn(move || {
                            let _pool_guard = WorkerPoolThreadGuard::enter();
                            let mut local_centers = Vec::new();
                            for dr in 0..band_rows {
                                let gz = start_gz + dr;
                                let wz = origin_z_m
                                    + ((gz as isize - halo as isize) as f64 + 0.5) * cell_size_m;
                                let is_inner_z = gz >= halo && gz < halo + n;
                                let lz = gz.wrapping_sub(halo);
                                let row = &mut elev_slice[dr * gw..(dr + 1) * gw];
                                for gx in 0..gw {
                                    let wx = origin_x_m
                                        + ((gx as isize - halo as isize) as f64 + 0.5)
                                            * cell_size_m;
                                    if is_inner_z && gx >= halo && gx < halo + n {
                                        let eval = eval_point_with_landforms(
                                            seed,
                                            wx,
                                            wz,
                                            plan,
                                            ridge_bounds,
                                            cliff_bounds,
                                            rock_formations,
                                            landforms,
                                        );
                                        row[gx] = eval.core.elevation;
                                        local_centers.push((lz * n + (gx - halo), eval));
                                    } else {
                                        row[gx] = eval_elevation_with_landforms(
                                            seed,
                                            wx,
                                            wz,
                                            plan,
                                            ridge_bounds,
                                            cliff_bounds,
                                            rock_formations,
                                            landforms,
                                        );
                                    }
                                }
                            }
                            local_centers
                        }));
                    }
                    handles
                        .into_iter()
                        .map(|h| h.join().expect("sample_macro_grid worker panicked"))
                        .collect()
                });
                for band in band_centers {
                    for (idx, eval) in band {
                        center_data[idx] = eval;
                    }
                }
            }

            let mut out = vec![MacroSample::default(); n * n];
            let assemble_row = |lz: usize, out_row: &mut [MacroSample]| {
                let gz = lz + halo;
                let wz = origin_z_m + (lz as f64 + 0.5) * cell_size_m;
                let row_off = gz * gw;
                let n1_off = (gz - step_1) * gw;
                let s1_off = (gz + step_1) * gw;
                let n3_off = (gz - step_3) * gw;
                let s3_off = (gz + step_3) * gw;
                for lx in 0..n {
                    let gx = lx + halo;
                    let wx = origin_x_m + (lx as f64 + 0.5) * cell_size_m;
                    let c = &center_data[lz * n + lx];
                    out_row[lx] = assemble_macro_sample(
                        wx,
                        wz,
                        c,
                        elev[row_off + gx + step_1],
                        elev[row_off + gx - step_1],
                        elev[s1_off + gx],
                        elev[n1_off + gx],
                        elev[row_off + gx + step_3],
                        elev[row_off + gx - step_3],
                        elev[s3_off + gx],
                        elev[n3_off + gx],
                        plan,
                        rock_formations,
                    );
                }
            };

            if workers > 1 && rock_formations.is_some() {
                let rows_per = n.div_ceil(workers);
                std::thread::scope(|s| {
                    for (bi, out_chunk) in out.chunks_mut(rows_per * n).enumerate() {
                        let start_lz = bi * rows_per;
                        let elev_ref = &elev;
                        let centers_ref = &center_data;
                        s.spawn(move || {
                            let _pool_guard = WorkerPoolThreadGuard::enter();
                            let band_rows = out_chunk.len() / n;
                            for dr in 0..band_rows {
                                let lz = start_lz + dr;
                                let gz = lz + halo;
                                let wz = origin_z_m + (lz as f64 + 0.5) * cell_size_m;
                                let row_off = gz * gw;
                                let n1_off = (gz - step_1) * gw;
                                let s1_off = (gz + step_1) * gw;
                                let n3_off = (gz - step_3) * gw;
                                let s3_off = (gz + step_3) * gw;
                                let out_row = &mut out_chunk[dr * n..(dr + 1) * n];
                                for lx in 0..n {
                                    let gx = lx + halo;
                                    let wx = origin_x_m + (lx as f64 + 0.5) * cell_size_m;
                                    let c = &centers_ref[lz * n + lx];
                                    out_row[lx] = assemble_macro_sample(
                                        wx,
                                        wz,
                                        c,
                                        elev_ref[row_off + gx + step_1],
                                        elev_ref[row_off + gx - step_1],
                                        elev_ref[s1_off + gx],
                                        elev_ref[n1_off + gx],
                                        elev_ref[row_off + gx + step_3],
                                        elev_ref[row_off + gx - step_3],
                                        elev_ref[s3_off + gx],
                                        elev_ref[n3_off + gx],
                                        plan,
                                        rock_formations,
                                    );
                                }
                            }
                        });
                    }
                });
            } else {
                for (lz, out_row) in out.chunks_mut(n).enumerate() {
                    assemble_row(lz, out_row);
                }
            }
            return out;
        }

        // General fallback for coarser LODs (e.g. cell_size_m = 2.0 or 4.0) or non-integer origins.
        let mut out = vec![MacroSample::default(); n * n];
        let workers = if parallel && n >= 16 {
            bounded_scope_workers(n)
        } else {
            1
        };
        if workers <= 1 {
            for lz in 0..n {
                let wz = origin_z_m + (lz as f64 + 0.5) * cell_size_m;
                for lx in 0..n {
                    let wx = origin_x_m + (lx as f64 + 0.5) * cell_size_m;
                    out[lz * n + lx] = self.sample_macro_point(wx, wz);
                }
            }
        } else {
            let rows_per = n.div_ceil(workers);
            std::thread::scope(|s| {
                for (bi, chunk) in out.chunks_mut(rows_per * n).enumerate() {
                    let start_lz = bi * rows_per;
                    s.spawn(move || {
                        let _pool_guard = WorkerPoolThreadGuard::enter();
                        let band_rows = chunk.len() / n;
                        for dr in 0..band_rows {
                            let lz = start_lz + dr;
                            let wz = origin_z_m + (lz as f64 + 0.5) * cell_size_m;
                            let row = &mut chunk[dr * n..(dr + 1) * n];
                            for lx in 0..n {
                                let wx = origin_x_m + (lx as f64 + 0.5) * cell_size_m;
                                row[lx] = self.sample_macro_point(wx, wz);
                            }
                        }
                    });
                }
            });
        }
        out
    }
}

impl MacroField for OrographyField {
    #[inline]
    fn sample_macro(&self, x: f64, z: f64) -> MacroSample {
        self.sample_macro_point(x, z)
    }

    #[inline]
    fn sample_elevation_m(&self, x: f64, z: f64) -> f64 {
        self.sample_elevation_only(x, z)
    }

    fn is_open_sea(&self, x: f64, z: f64, elevation_m: f64) -> bool {
        elevation_m <= SEA_LEVEL_M
            && (self.landform_at(x, z).is_none() || self.sample_base_elevation(x, z) <= SEA_LEVEL_M)
    }
}

/// Thin skylight rims open onto the same cave floor in the macro ring and the near column.
pub(super) fn is_landform_skylight(cavity: crate::world_gen::landforms::LandformCavity) -> bool {
    use super::types::{MIN_ARCH_CLEARANCE_Q, MIN_ARCH_ROOF_THICKNESS_Q};
    cavity.ceiling_depth_m < MIN_ARCH_ROOF_THICKNESS_Q.to_meters()
        && cavity.floor_depth_m - cavity.ceiling_depth_m >= MIN_ARCH_CLEARANCE_Q.to_meters()
}

fn world_landform_surface(base: f64, form: LandformSample<'_>) -> f64 {
    let mut delta = form.height_delta_m;
    if let Some(cavity) = form.cavity.filter(|&cavity| is_landform_skylight(cavity)) {
        delta -= cavity.floor_depth_m.max(0.0);
    }
    // Preserve relief without crossing the minimum bearing thickness. Soften the
    // deepest cuts into that limit without flattening them all to the same level.
    let cut_room = (base - (DEFAULT_BEDROCK_FLOOR_M + 3.0)).max(0.0);
    let start = cut_room * 0.65;
    if delta < -start {
        let remaining = cut_room - start;
        let excess = -delta - start;
        delta = -(start + excess * (remaining / (remaining + excess)));
    }
    base + delta
}

/// Authoritative v0.5.0 macro landform query (`WP-050-D`).
///
/// Produces bit-exact identical output to `OrographyField::new(seed, plan.clone()).sample_macro(x, z)`
/// with zero heap allocations and seamless cross-tile continuity across negative coordinates.
pub fn sample_macro(seed: u64, x: f64, z: f64, plan: &ReliefSitePlan) -> MacroSample {
    sample_macro_impl(seed, x, z, plan, None, None, None, None)
}

/// Authoritative v0.6.0 macro landform query coupled with a shared [`RockFormationField`].
///
/// Produces bit-exact identical output to
/// `OrographyField::with_rock_formation_field(seed, plan.clone(), rf).sample_macro(x, z)`
/// and bit-exact identical output to [`sample_macro`] when `rock_formations` is `None`.
pub fn sample_macro_with_rock_formations(
    seed: u64,
    x: f64,
    z: f64,
    plan: &ReliefSitePlan,
    rock_formations: Option<&RockFormationField>,
) -> MacroSample {
    sample_macro_impl(seed, x, z, plan, None, None, rock_formations, None)
}

// ---------------------------------------------------------------------------
// v0.7.0 Geological Ridge Skeleton & Hard-Edge Strata API (`WP-070-Q`)
// ---------------------------------------------------------------------------

/// Deterministic geological mountain ridge, strata, erosion, and forest-belt sample
/// (`WP-070-Q`, Astra Plan Section 8.2 & Section 11).
///
/// Captures the macro geological skeleton
/// `H_macro(p) = H_base(p) + sum_i A_i * exp(-d_i(p)^2 / w_i^2) - V_river(p)`,
/// directional warped sharp-ridge noise `R(p)`, distinct peak silhouette identity,
/// world-locked strata phase shared across all 3 horizon rings, hard-edge rock-face
/// normal split vs smooth snow/scree shading, snowline/erosion, lithology, and
/// continuous forest-belt canopy coverage aligned with `WP-070-N` [`CanopyPatch`].
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
pub struct RidgeSample {
    /// Final stratified elevation in Godot world meters.
    pub elevation_m: f64,
    /// Underlying macro base elevation `H_base(p)` prior to spine uplift and valley incision (m).
    pub base_elevation_m: f64,
    /// Summed geological spine uplift `sum_i A_i * exp(-d_i(p)^2 / w_i^2)` (m).
    pub spine_elevation_m: f64,
    /// River-gorge and glacial-valley incision depth `V_river(p) >= 0.0` (m).
    pub river_valley_depth_m: f64,
    /// Directional domain-warped sharp-ridge multifractal `R(p)` in `[0.0, 1.0]`.
    pub directional_ridge_noise: f32,
    /// Distinct geological peak/headland silhouette identity (`0` = basin/sea, `1..=11` = named spine).
    pub peak_silhouette_id: u16,
    /// Horizon ring silhouette depth band (`0` = core/sea, `1` = near headland, `2` = mid foothill, `3` = far alpine).
    pub silhouette_layer_band: u8,
    /// Normalized proximity to the dominant geological spine crest in `[0.0, 1.0]`.
    pub ridge_crest_weight: f32,
    /// Signed ridge curvature across a 6 m stencil (positive = sharp convex crest/scarp, negative = valley/cirque).
    pub ridge_curvature: f32,
    /// Macro surface slope gradient `|grad H|` (rise/run).
    pub slope_gradient: f32,
    /// Dominant geological rock lithology at `(x, z)`.
    pub lithology: LithologyId,
    /// Shared world-coordinate bedding-plane strata phase in `[0.0, 1.0)` invariant across all 3 horizon rings.
    pub strata_phase: f32,
    /// Geological fault plane offset in meters.
    pub fault_offset_m: f32,
    /// `true` when exposed bedrock strata / fault scarp / sharp ridge curvature requires hard-edge
    /// faceted normal splitting; `false` when snowfield, scree/talus, or smooth soil slope keeps smooth normals.
    pub hard_edge_normal_split: bool,
    /// Continuous rock-face hard-edge sharpness in `[0.0, 1.0]` (`0.0` = smooth snow/scree, `1.0` = crisp cliff/arête).
    pub rock_face_sharpness: f32,
    /// Aspect- and slope-modulated local snowline altitude in meters.
    pub snowline_elevation_m: f32,
    /// Alpine snowpack coverage in `[0.0, 1.0]` (retains smooth continuous shading).
    pub snow_coverage: f32,
    /// Glacial/fluvial erosion & couloir carving intensity in `[0.0, 1.0]`.
    pub erosion_factor: f32,
    /// Continuous forest-belt canopy coverage in `[0.0, 1.0]` bridging `WP-070-N` `CanopyPatch` across 120-1400 m.
    pub forest_canopy_coverage: f32,
    /// Mean forest-belt canopy top height above terrain in meters (`0.0` outside forest belt).
    pub forest_canopy_height_m: f32,
    /// Deterministic dominant forest species code matching `habitat_community::stable_species_code`.
    pub forest_dominant_species: u32,
}

/// Canonical `WP-070-Q` geological ridge skeleton sampler (Astra Plan Section 8.2 & Section 11).
///
/// Pure deterministic zero-allocation query sharing world-coordinate bedding-plane strata
/// phase identically across all 3 horizon rings (`Ring 1: 256-640 m`, `Ring 2: 640-1600 m`,
/// `Ring 3: 1600-4500 m`).
pub fn sample_ridge_system(x: f64, z: f64, seed: u64) -> RidgeSample {
    let (sx, sz) = sanitize_xz(x, z);
    let center = eval_ridge_core(sx, sz, seed);

    // 6 m central-difference stencil for macro slope, aspect, and ridge-crest curvature.
    const STENCIL_M: f64 = 6.0;
    let h_e = eval_ridge_core(sx + STENCIL_M, sz, seed).elevation_m;
    let h_w = eval_ridge_core(sx - STENCIL_M, sz, seed).elevation_m;
    let h_s = eval_ridge_core(sx, sz + STENCIL_M, seed).elevation_m;
    let h_n = eval_ridge_core(sx, sz - STENCIL_M, seed).elevation_m;

    let gx = (h_e - h_w) / (2.0 * STENCIL_M);
    let gz = (h_s - h_n) / (2.0 * STENCIL_M);
    let slope_grad = (gx * gx + gz * gz).sqrt();
    let inv_nlen = 1.0 / (gx * gx + 1.0 + gz * gz).sqrt();
    let n_y = inv_nlen;
    let n_z = -gz * inv_nlen;
    // -Z is North in Godot world space; north-facing slopes shade colder and hold lower snowline.
    let north_aspect = (-n_z).clamp(0.0, 1.0);

    // Positive curvature = convex ridge crest / fault lip; negative = concave valley / glacial cirque.
    let avg_nb = 0.25 * (h_e + h_w + h_s + h_n);
    let curvature = (center.elevation_m - avg_nb) / STENCIL_M;

    // Aspect-, slope-, and ridge-modulated alpine snowline & glacial/fluvial erosion factor.
    let snow_n = grad_noise_2d(seed, sx, sz, 210.0, SALT_SNOW_EROSION);
    let ridge_snow_mod = snow_n * 24.0 + (f64::from(center.directional_ridge_noise) - 0.5) * 28.0;
    let snowline_m =
        260.0 - north_aspect * 28.0 + (slope_grad * 56.0).min(88.0) + ridge_snow_mod;
    let snow_alt_w = smootherstep_f64(snowline_m - 24.0, snowline_m + 46.0, center.elevation_m);
    let snow_slope_w = smootherstep_f64(0.38, 0.72, n_y);
    let snow_coverage = (snow_alt_w * snow_slope_w).clamp(0.0, 1.0);

    let cirque_erode = (1.0 - f64::from(center.directional_ridge_noise)).powf(1.35);
    let valley_concav = smootherstep_f64(0.01, 0.28, (-curvature).max(0.0));
    let river_erode = smootherstep_f64(4.0, 52.0, center.river_valley_depth_m);
    let erosion_factor =
        (0.45 * cirque_erode + 0.30 * valley_concav + 0.25 * river_erode).clamp(0.0, 1.0);

    // Refine scree/talus aprons along eroded moderate cliff toes (soft continuous normals).
    let lithology = if center.lithology != LithologyId::CoastalCliff
        && center.lithology != LithologyId::Alluvium
        && center.elevation_m > 4.0
        && center.elevation_m < 235.0
        && slope_grad > 0.38
        && slope_grad < 0.76
        && erosion_factor > 0.48
        && center.ridge_crest_weight < 0.52
    {
        LithologyId::Scree
    } else {
        center.lithology
    };

    // Hard-edge rock-face normal splitting vs smooth snowfield/scree continuity (Astra Section 8.2):
    // Split normals on crisp exposed bedrock cliffs, fault scarps, strata risers, and sharp ridges;
    // keep continuous smooth normals on snowfields, scree/talus slopes, and gentle alluvial/meadow ground.
    let strata_riser = smootherstep_f64(0.62, 0.92, f64::from(center.strata_phase));
    let slope_sharp = smootherstep_f64(0.36, 0.88, slope_grad);
    let crest_sharp = smootherstep_f64(0.04, 0.22, curvature.max(0.0));
    let fault_sharp = smootherstep_f64(1.8, 7.5, center.fault_offset_m.abs());
    let exposed_bedrock_w = match lithology {
        LithologyId::Granite | LithologyId::Basalt | LithologyId::CoastalCliff => 1.0,
        LithologyId::Limestone | LithologyId::Shale | LithologyId::Sandstone => 0.86,
        LithologyId::Scree | LithologyId::Alluvium => 0.0,
    };
    let snow_smooth_damp = 1.0 - smootherstep_f64(0.28, 0.56, snow_coverage);
    let raw_sharpness = (0.48 * slope_sharp
        + 0.24 * crest_sharp
        + 0.16 * strata_riser * slope_sharp.max(0.35)
        + 0.12 * fault_sharp)
        * exposed_bedrock_w
        * snow_smooth_damp;
    let rock_face_sharpness = raw_sharpness.clamp(0.0, 1.0);
    let hard_edge_normal_split = exposed_bedrock_w > 0.5
        && snow_coverage < 0.42
        && rock_face_sharpness >= 0.42;

    // Continuous forest-belt canopy coverage matching WP-070-N CanopyPatch across 120-1400 m.
    let (forest_canopy_coverage, forest_canopy_height_m, forest_dominant_species) =
        eval_ridge_forest_belt(
            seed,
            sx,
            sz,
            center.elevation_m,
            slope_grad,
            snow_coverage,
            erosion_factor,
            lithology,
            hard_edge_normal_split,
        );

    RidgeSample {
        elevation_m: center.elevation_m,
        base_elevation_m: center.base_elevation_m,
        spine_elevation_m: center.spine_elevation_m,
        river_valley_depth_m: center.river_valley_depth_m,
        directional_ridge_noise: center.directional_ridge_noise,
        peak_silhouette_id: center.peak_silhouette_id,
        silhouette_layer_band: center.silhouette_layer_band,
        ridge_crest_weight: center.ridge_crest_weight,
        ridge_curvature: if curvature.is_finite() {
            curvature as f32
        } else {
            0.0
        },
        slope_gradient: if slope_grad.is_finite() {
            slope_grad as f32
        } else {
            0.0
        },
        lithology,
        strata_phase: center.strata_phase,
        fault_offset_m: center.fault_offset_m as f32,
        hard_edge_normal_split,
        rock_face_sharpness: rock_face_sharpness as f32,
        snowline_elevation_m: snowline_m as f32,
        snow_coverage: snow_coverage as f32,
        erosion_factor: erosion_factor as f32,
        forest_canopy_coverage,
        forest_canopy_height_m,
        forest_dominant_species,
    }
}

/// Aggregate a validated `WP-070-N` [`CanopyPatch`] over `bounds` directly from
/// [`sample_ridge_system`] so near/mid/far mountain forest belts share locked species
/// identity, bounds, density, and mean canopy height across `120-1400 m` and beyond.
pub fn sample_ridge_canopy_patch(bounds: BoundsXZ, seed: u64) -> Result<CanopyPatch, SiteError> {
    bounds.validate()?;
    let min_x = bounds.min_x_q.to_meters();
    let max_x = bounds.max_x_q.to_meters();
    let min_z = bounds.min_z_q.to_meters();
    let max_z = bounds.max_z_q.to_meters();

    const GRID_N: usize = 5;
    let mut sum_cov = 0.0_f64;
    let mut sum_h = 0.0_f64;
    let mut sum_h2 = 0.0_f64;
    let mut forested_n = 0_usize;
    let mut species_counts: [(u32, usize); 6] = [(0, 0); 6];
    let mut species_len = 0_usize;

    for iz in 0..GRID_N {
        let tz = (iz as f64 + 0.5) / (GRID_N as f64);
        let z = min_z + (max_z - min_z) * tz;
        for ix in 0..GRID_N {
            let tx = (ix as f64 + 0.5) / (GRID_N as f64);
            let x = min_x + (max_x - min_x) * tx;
            let rs = sample_ridge_system(x, z, seed);
            sum_cov += f64::from(rs.forest_canopy_coverage);
            if rs.forest_canopy_coverage >= 0.08 && rs.forest_canopy_height_m > 0.0 {
                let ch = f64::from(rs.forest_canopy_height_m);
                sum_h += ch;
                sum_h2 += ch * ch;
                forested_n += 1;
                let mut found = false;
                for slot in &mut species_counts[..species_len] {
                    if slot.0 == rs.forest_dominant_species {
                        slot.1 += 1;
                        found = true;
                        break;
                    }
                }
                if !found && species_len < species_counts.len() {
                    species_counts[species_len] = (rs.forest_dominant_species, 1);
                    species_len += 1;
                }
            }
        }
    }

    let total_samples = (GRID_N * GRID_N) as f64;
    let density = (sum_cov / total_samples).clamp(0.0, 1.0) as f32;
    let (canopy_height_m, age_variance) = if forested_n > 0 {
        let mean_h = sum_h / (forested_n as f64);
        let var_h = (sum_h2 / (forested_n as f64) - mean_h * mean_h).max(0.0);
        let std_h = var_h.sqrt();
        (
            mean_h.max(0.0) as f32,
            (std_h / (mean_h.max(1.0) * 0.35)).clamp(0.12, 0.85) as f32,
        )
    } else {
        (0.0, 0.0)
    };

    let mut dom_species = stable_species_code("c10_alp_cliff_welcome_pine");
    let mut best_count = 0_usize;
    for &(sp, cnt) in &species_counts[..species_len] {
        if cnt > best_count || (cnt == best_count && sp < dom_species) {
            best_count = cnt;
            dom_species = sp;
        }
    }

    let patch = CanopyPatch {
        bounds,
        density,
        canopy_height_m,
        dominant_species: dom_species,
        age_variance,
    };
    validate_canopy_patch(&patch)?;
    Ok(patch)
}

/// Directional domain-warped sharp-ridge multifractal noise (Astra Section 8.2):
/// `R(p) = sum_k a_k * (1 - |N(2^k * warp_dir(p))|)^gamma` normalized to `[0.0, 1.0]`.
#[inline]
pub fn directional_ridged_noise(
    seed: u64,
    x: f64,
    z: f64,
    strike_dir_xz: [f64; 2],
    wavelength_m: f64,
    gamma: f64,
    salt: u64,
) -> f64 {
    let (wx, wz) = domain_warp_2stage(seed, x, z, salt ^ SALT_RIDGE_DIR_NOISE);
    let slen = strike_dir_xz[0].hypot(strike_dir_xz[1]);
    let (tx, tz) = if slen > 1e-6 {
        (strike_dir_xz[0] / slen, strike_dir_xz[1] / slen)
    } else {
        (1.0, 0.0)
    };
    // Anisotropic geological strike projection: elongated ridges along strike, sharp cross-cut ribs.
    let along_strike = (wx * tx + wz * tz) * 0.62;
    let cross_strike = (-wx * tz + wz * tx) * 1.24;

    let base_lambda = wavelength_m.max(1.0);
    let exp_gamma = gamma.clamp(1.2, 3.0);
    let mut sum = 0.0_f64;
    let mut weight = 1.0_f64;
    let mut amp = 1.0_f64;
    let mut lambda = base_lambda;

    for oct in 0..RIDGED_OCTAVES {
        let oct_salt = salt.wrapping_add((oct as u64).wrapping_mul(0x9e37_79b9_7f4a_7c15));
        let n = grad_noise_2d(seed, along_strike, cross_strike, lambda, oct_salt);
        let ridge_raw = (1.0 - n.abs()).clamp(0.0, 1.0);
        let r_i = ridge_raw.powf(exp_gamma);
        sum += amp * r_i * weight;
        weight = (2.0 * r_i).clamp(0.0, 1.0);
        amp *= RIDGED_GAIN;
        lambda *= 0.5;
    }

    (sum / RIDGED_NORM).clamp(0.0, 1.0)
}

#[derive(Debug, Clone, Copy)]
struct RidgeCoreEval {
    elevation_m: f64,
    base_elevation_m: f64,
    spine_elevation_m: f64,
    river_valley_depth_m: f64,
    directional_ridge_noise: f32,
    peak_silhouette_id: u16,
    silhouette_layer_band: u8,
    ridge_crest_weight: f32,
    lithology: LithologyId,
    strata_phase: f32,
    fault_offset_m: f64,
}

fn eval_valley_incision(x: f64, z: f64) -> f64 {
    let mut v_river = 0.0_f64;
    for ch in BUILTIN_VALLEY_CHANNELS {
        let proj = project_polyline_2d(x, z, ch.polyline_xz, ch.end_taper_m);
        if proj.end_taper <= 1e-5 {
            continue;
        }
        let u = proj.dist / ch.half_width_m.max(4.0);
        if u > 3.2 {
            continue;
        }
        // Steep V/U glacial-fluvial trough profile
        let profile = (-u * u).exp() * proj.end_taper;
        let carve = ch.depth_m * profile;
        v_river = smooth_max(v_river, carve, 16.0);
    }
    v_river
}

/// Shared world-coordinate bedding-plane strata operator guaranteeing identical strata phase
/// across Ring 0 terrain and Horizon Rings 1..3.
#[inline]
fn eval_world_strata_bedding(
    seed: u64,
    x: f64,
    z: f64,
    height_m: f64,
    lithology: LithologyId,
    fault_offset: f64,
    alpha_cliff: f64,
) -> (f64, f32) {
    let dip_noise = grad_noise_2d(seed, x, z, 340.0, SALT_STRATA_DIP);
    let base_tilt_m = 0.028 * x + 0.018 * z + 5.5 * dip_noise - fault_offset;
    let bed_thickness_m = f64::from(lithology.default_strata_thickness_m());
    strata_terrace(height_m, base_tilt_m, bed_thickness_m, alpha_cliff)
}

fn eval_ridge_core(x: f64, z: f64, seed: u64) -> RidgeCoreEval {
    let (wx, wz) = domain_warp_2stage(seed, x, z, 0);
    let r_hills = ridged_multifractal_5oct_warped(seed, wx, wz, 280.0, SALT_RIDGED_HILLS);
    let r_coast = ridged_multifractal_5oct_warped(seed, wx, wz, 145.0, SALT_RIDGED_COAST);
    let r_gorge = ridged_multifractal_5oct_warped(seed, wx, wz, 96.0, SALT_RIDGED_GORGE);
    let cont_n = grad_noise_2d(seed, wx, wz, 1150.0, SALT_CONTINENT);
    let lith_n = grad_noise_2d(seed, wx, wz, 480.0, SALT_LITHOLOGY);

    // Southern Harbor Bay & open sea boundary (+Z is South)
    let bay_x_span = 1080.0 + (z.max(-240.0) + 240.0) * 0.92;
    let bay_x_w = 1.0 - smootherstep_f64(bay_x_span * 0.62, bay_x_span * 1.22, x.abs());
    let bay_z_w = smootherstep_f64(-350.0, -170.0, z);
    let south_sea_w = bay_x_w * bay_z_w;
    let land_w = 1.0 - south_sea_w;

    let north_cont = smootherstep_f64(-260.0, -2400.0, z);
    let h_base_land = 8.0 + 26.0 * north_cont + 14.0 * cont_n + (24.0 + 36.0 * north_cont) * r_hills.powf(1.22);
    let h_sea = -8.5 - smootherstep_f64(-120.0, 900.0, z) * 11.0 + cont_n * 2.5;
    let legacy_base_elevation_m = h_base_land * land_w + h_sea * south_sea_w;
    let core_w = capital_core_preservation_mask(x, z);
    let macro_tect = if core_w < 1.0 - 1e-6 {
        Some(eval_macro_world_tectonics(
            seed, x, z, land_w, cont_n, lith_n, r_hills, r_coast, r_gorge,
        ))
    } else {
        None
    };
    let base_elevation_m = match macro_tect {
        Some(mt) => legacy_base_elevation_m * core_w + mt.base_elevation_m * (1.0 - core_w),
        None => legacy_base_elevation_m,
    };

    let mut lithology = classify_base_lithology(base_elevation_m, lith_n, r_gorge, land_w);
    let mut spine_sum_m = 0.0_f64;
    let mut fault_offset_m = 0.0_f64;
    let mut dom_peak_id: u16 = PEAK_ID_NONE;
    let mut dom_layer_band: u8 = 0;
    let mut dom_contrib: f64 = 0.0;
    let mut max_crest_w: f64 = 0.0;
    let mut dom_strike: [f64; 2] = [0.94, -0.34];
    let mut dom_lambda: f64 = 480.0;
    let mut dom_gamma: f64 = 2.0;
    let mut dom_salt: u64 = SALT_RIDGE_DIR_NOISE;

    // Seed-locked subtle regional jitter preserves distinct peaks across seeds without losing silhouette composition.
    let shift_x = hash_unit_signed(seed, SALT_ALPINE_SEED_SHIFT) * 48.0;
    let shift_z = hash_unit_signed(seed, SALT_ALPINE_SEED_SHIFT ^ 0x55aa_1234) * 40.0;

    if land_w > 0.01 {
        if let Some(mt) = macro_tect {
            let mw = 1.0 - core_w;
            if mw > 1e-5 {
                let tect_uplift = mt.range_uplift_m * mw;
                spine_sum_m = smooth_max(spine_sum_m, tect_uplift, 36.0);
                max_crest_w = max_crest_w.max(mt.chain_weight * mw);
                fault_offset_m += mt.fault_offset_m * mw;
                if tect_uplift > dom_contrib && mt.chain_weight > 0.22 {
                    dom_contrib = tect_uplift;
                    dom_layer_band = mt.horizon_layer_band;
                    dom_strike = mt.strike_xz;
                    dom_lambda = 720.0;
                    dom_gamma = 2.05;
                    dom_salt = SALT_MACRO_FOLD_1;
                    if mt.range_uplift_m > 140.0 {
                        lithology = LithologyId::Granite;
                    }
                }
            }
        }
        // 1. Near headlands & mid foothill geological spines (Layer 1 & Layer 2, Greyharbor core)
        for sp in &BUILTIN_REGIONAL_SPINES[..GREYHARBOR_REGIONAL_SPINE_COUNT] {
            let proj = project_polyline_3d_shifted(
                x + (wx - x) * 0.18,
                z + (wz - z) * 0.18,
                sp.points_xyz,
                140.0,
            );
            let w_flank = asymmetric_flank_width(proj.signed_d, sp.flank_widths_m);
            let u = proj.dist / w_flank;
            if u > 3.5 || proj.end_taper <= 1e-5 {
                continue;
            }
            let gauss = (-u * u).exp() * proj.end_taper;
            let y_ratio = (proj.y_interp / sp.amplitude_m.max(1.0)).clamp(0.68, 1.24);
            let r_dir = directional_ridged_noise(
                seed,
                x,
                z,
                sp.strike_dir_xz,
                sp.wavelength_m,
                sp.ridge_gamma,
                sp.salt,
            );
            // Asymmetric geological spine profile: A_i(s) * exp(-d_i^2 / w_i^2) * (0.60 + 0.40 * R(p))
            let contrib = sp.amplitude_m * y_ratio * gauss * (0.60 + 0.40 * r_dir);
            spine_sum_m = smooth_max(spine_sum_m, contrib, 34.0);
            max_crest_w = max_crest_w.max(gauss);

            // Fault plane scarp along steep flank
            if sp.fault_step_m.abs() > 1e-4 {
                let scarp_off = (sp.flank_widths_m[0] * 0.24).clamp(4.0, 26.0);
                let scarp_w = (sp.flank_widths_m[0] * 0.20).clamp(4.0, 14.0);
                let f_t = smootherstep_f64(scarp_off - scarp_w * 0.5, scarp_off + scarp_w * 0.5, proj.signed_d);
                fault_offset_m += sp.fault_step_m * (f_t - 0.5) * gauss;
            }

            if contrib > dom_contrib && gauss > 0.18 {
                dom_contrib = contrib;
                dom_peak_id = sp.peak_id;
                dom_layer_band = sp.layer_band;
                dom_strike = sp.strike_dir_xz;
                dom_lambda = sp.wavelength_m;
                dom_gamma = sp.ridge_gamma;
                dom_salt = sp.salt;
                if gauss > 0.28 {
                    lithology = sp.lithology;
                }
            }
        }

        // 2. Far soaring alpine cordillera spines (Layer 3, Greyharbor core, z < -1300)
        if z < -1300.0 {
            let alpine_zone = smootherstep_f64(-1320.0, -1720.0, z);
            let saddle_mask = citadel_contrast_saddle_mask(x, z);
            for spine in &BUILTIN_ALPINE_SPINES[..GREYHARBOR_ALPINE_SPINE_COUNT] {
                let spine_sx = shift_x + hash_unit_signed(seed, spine.salt) * 28.0;
                let spine_sz = shift_z + hash_unit_signed(seed, spine.salt ^ 0x33cc_7799) * 22.0;
                let proj = project_polyline_3d_shifted(
                    x + (wx - x) * 0.24 + spine_sx,
                    z + (wz - z) * 0.24 + spine_sz,
                    spine.points_xyz,
                    260.0,
                );
                let w_flank = asymmetric_flank_width(proj.signed_d, spine.flank_widths_m);
                let u = proj.dist / w_flank;
                if u > 3.6 || proj.end_taper <= 1e-5 {
                    continue;
                }
                let gauss = (-u * u).exp() * proj.end_taper;
                let y_ratio = (proj.y_interp / spine.amplitude_m.max(1.0)).clamp(0.65, 1.25);
                let r_dir = directional_ridged_noise(
                    seed,
                    x,
                    z,
                    spine.strike_dir_xz,
                    spine.wavelength_m,
                    spine.ridge_gamma,
                    spine.salt,
                );
                // Distinct asymmetric peak profile attenuated cleanly inside Citadel backdrop saddle
                let raw_crest = spine.amplitude_m * y_ratio * gauss * (0.56 + 0.44 * r_dir);
                let crest = raw_crest * alpine_zone * (1.0 - saddle_mask * 0.86);
                spine_sum_m = smooth_max(spine_sum_m, crest, 44.0);
                max_crest_w = max_crest_w.max(gauss * alpine_zone * (1.0 - saddle_mask * 0.65));

                let scarp_off = (spine.flank_widths_m[0] * 0.22).clamp(16.0, 64.0);
                let scarp_w = (spine.flank_widths_m[0] * 0.18).clamp(10.0, 42.0);
                let f_t = smootherstep_f64(scarp_off - scarp_w * 0.5, scarp_off + scarp_w * 0.5, proj.signed_d);
                fault_offset_m += 14.0 * (f_t - 0.5) * gauss * alpine_zone;

                if crest > dom_contrib && gauss > 0.14 {
                    dom_contrib = crest;
                    dom_peak_id = spine.peak_id;
                    dom_layer_band = 3;
                    dom_strike = spine.strike_dir_xz;
                    dom_lambda = spine.wavelength_m;
                    dom_gamma = spine.ridge_gamma;
                    dom_salt = spine.salt;
                    if crest > 110.0 {
                        lithology = LithologyId::Granite;
                    }
                }
            }
        }
    }

    // Directional sharp-ridge multifractal aligned with dominant tectonic strike.
    let dir_r = directional_ridged_noise(seed, x, z, dom_strike, dom_lambda, dom_gamma, dom_salt);

    // River & glacial valley incision V_river(p) + world-scale coherent watershed valleys
    let macro_valley_m = macro_tect.map_or(0.0, |mt| mt.valley_incision_m * (1.0 - core_w));
    let river_valley_depth_m = eval_valley_incision(x, z) * land_w + macro_valley_m;

    // Combine H_macro = H_base + sum(A_i * exp(-d_i^2 / w_i^2)) - V_river + confined local crag detail
    let legacy_crag = ((dir_r - 0.42) * 34.0 * max_crest_w + (r_coast - 0.38) * 10.0) * land_w;
    let secondary_crag = match macro_tect {
        Some(mt) => legacy_crag * core_w + mt.local_detail_m * (1.0 - core_w),
        None => legacy_crag,
    };
    let mut h_macro = base_elevation_m + spine_sum_m * land_w - river_valley_depth_m + secondary_crag;
    if let Some(mt) = macro_tect {
        if land_w > 0.5 && core_w < 0.5 && mt.valley_incision_m > 18.0 && h_macro < 120.0 {
            lithology = LithologyId::Alluvium;
        }
    }
    if land_w > 0.5 && z < -1320.0 {
        let saddle_mask = citadel_contrast_saddle_mask(x, z);
        if saddle_mask > 0.01 {
            let saddle_floor = 128.0 + 36.0 * r_hills;
            h_macro = h_macro * (1.0 - saddle_mask * 0.72) + saddle_floor * (saddle_mask * 0.72);
        }
    }
    if h_macro >= 225.0 && land_w > 0.5 {
        lithology = LithologyId::Granite;
    }

    // Regional tectonic fault trace + shared world-coordinate bedding-plane strata phase.
    let fault_n = grad_noise_2d(seed, wx, wz, 220.0, SALT_FAULT_TRACE);
    let fault_band = smootherstep_f64(-0.08, 0.08, fault_n);
    fault_offset_m += (fault_band - 0.5) * 4.5 * land_w;

    let strata_alpha = if land_w < 0.25 {
        0.0
    } else {
        (0.22 + 0.50 * max_crest_w + 0.16 * dir_r).clamp(0.18, 0.78)
    };
    let (h_stratified, strata_phase) = eval_world_strata_bedding(
        seed,
        x,
        z,
        h_macro,
        lithology,
        fault_offset_m,
        strata_alpha,
    );

    // Apply before finite differences so normals and the support query see the same cuts.
    let atlas = crate::world_gen::atlas::influence(x, z);
    let base_after_atlas = atlas.height(h_stratified);
    let immunity = atlas.relief_immunity_mask();
    let mut final_elevation_m = base_after_atlas;
    let mut final_spine_m = spine_sum_m * land_w;
    let mut final_strata_phase = strata_phase;

    if land_w > 0.01 && immunity > 1e-6 {
        let outer = eval_outer_capital_framing_spines(seed, x, z, wx, wz);
        let guard = greyharbor_sightline_guard(x, z);
        let meso_m = if guard > 1e-6 {
            eval_wilderness_meso_relief(
                seed,
                x,
                z,
                base_after_atlas,
                &atlas.belt_biome_weights(),
                atlas.belt_weight(),
                lith_n,
                land_w,
            ) * guard
        } else {
            0.0
        };
        let outer_uplift = outer.terraced_uplift_m * land_w;
        final_elevation_m = base_after_atlas + (outer_uplift + meso_m) * immunity;
        if outer.uplift_m > 1e-4 {
            let scaled_outer = outer.uplift_m * land_w * immunity;
            final_spine_m = smooth_max(final_spine_m, scaled_outer, 36.0);
            max_crest_w = max_crest_w.max(outer.crest_weight * immunity);
            fault_offset_m += outer.fault_offset_m * immunity;
            if scaled_outer > dom_contrib && outer.crest_weight > 0.14 {
                dom_peak_id = outer.peak_id;
                dom_layer_band = outer.layer_band;
                if let Some(outer_lith) = outer.lithology {
                    lithology = outer_lith;
                }
            }
            if scaled_outer > 8.0 {
                let (_, outer_phase) = eval_world_strata_bedding(
                    seed,
                    x,
                    z,
                    final_elevation_m,
                    lithology,
                    fault_offset_m,
                    0.0,
                );
                final_strata_phase = outer_phase;
            }
        }
    }

    RidgeCoreEval {
        elevation_m: final_elevation_m,
        base_elevation_m,
        spine_elevation_m: final_spine_m,
        river_valley_depth_m,
        directional_ridge_noise: dir_r as f32,
        peak_silhouette_id: dom_peak_id,
        silhouette_layer_band: dom_layer_band,
        ridge_crest_weight: max_crest_w.clamp(0.0, 1.0) as f32,
        lithology,
        strata_phase: final_strata_phase,
        fault_offset_m,
    }
}

#[allow(clippy::too_many_arguments)]
fn eval_ridge_forest_belt(
    seed: u64,
    x: f64,
    z: f64,
    elevation_m: f64,
    slope_grad: f64,
    snow_coverage: f64,
    erosion_factor: f64,
    lithology: LithologyId,
    hard_edge_rock: bool,
) -> (f32, f32, u32) {
    // Forest belt spans natural coastal foothills to subalpine timberline (~6 m..232 m),
    // aligning continuous canopy coverage with WP-070-N CanopyPatch across 120-1400 m.
    let species_id = if elevation_m >= 165.0 {
        "c10_alp_twin_trunk_black_pine"
    } else if elevation_m >= 78.0 {
        "c10_alp_cliff_welcome_pine"
    } else if erosion_factor > 0.52 {
        "c10_bir_mossy_old_beech_tree"
    } else {
        "c10_alp_cliff_welcome_pine"
    };
    let species_code = stable_species_code(species_id);

    if elevation_m < 4.5 || elevation_m > 248.0 || lithology == LithologyId::Scree {
        return (0.0, 0.0, species_code);
    }

    // Organic treeline modulation (gullies sustain trees higher than exposed wind-scoured ridges)
    let grove_n = grad_noise_2d(seed, x, z, 135.0, SALT_FOREST_CANOPY) * 0.5 + 0.5;
    let cluster_n = grad_noise_2d(seed, x, z, 48.0, SALT_FOREST_CANOPY ^ 0x44aa_1199) * 0.5 + 0.5;
    let treeline_top = 216.0 + (grove_n - 0.5) * 32.0 + erosion_factor * 14.0;

    let low_ramp = smootherstep_f64(5.5, 20.0, elevation_m);
    let high_fade = 1.0 - smootherstep_f64(treeline_top - 52.0, treeline_top + 16.0, elevation_m);
    let slope_ok = 1.0 - smootherstep_f64(0.46, 0.82, slope_grad);
    let snow_ok = 1.0 - smootherstep_f64(0.12, 0.48, snow_coverage);
    let rock_damp = if hard_edge_rock { 0.25 } else { 1.0 };

    // Keep natural clearings / canopy cluster gaps matching WP-070-N 55%-80% natural stand closure
    let stand_patch = (0.52 + 0.36 * grove_n + 0.18 * cluster_n).clamp(0.0, 1.0);
    let density = crate::world_gen::atlas::influence(x, z).scatter_scale;
    let coverage = (low_ramp * high_fade * slope_ok * snow_ok * rock_damp * stand_patch * density)
        .clamp(0.0, 0.92);

    if coverage < 0.04 {
        return (0.0, 0.0, species_code);
    }

    // Species-consistent canopy height tapering naturally toward subalpine timberline
    let base_h = if elevation_m >= 165.0 {
        7.8
    } else if elevation_m >= 78.0 {
        9.6
    } else {
        11.2
    };
    let timberline_scale = 0.52 + 0.48 * high_fade;
    let height_m = (base_h * timberline_scale * (0.86 + 0.28 * cluster_n)).clamp(2.8, 14.5);

    (coverage as f32, height_m as f32, species_code)
}

// ---------------------------------------------------------------------------
// Public Noise, Domain Warp & Strata Building Blocks
// ---------------------------------------------------------------------------

/// Two-stage domain warp from Spec Section 3.1.A:
/// `p' = p + 65 * N_2(p / 460) + 14 * N_2(p / 96)`.
#[inline]
pub fn domain_warp_2stage(seed: u64, x: f64, z: f64, salt: u64) -> (f64, f64) {
    let cx = grad_noise_2d(seed, x, z, WARP_COARSE_SCALE_M, salt ^ SALT_WARP_CX);
    let cz = grad_noise_2d(seed, x, z, WARP_COARSE_SCALE_M, salt ^ SALT_WARP_CZ);
    let fx = grad_noise_2d(seed, x, z, WARP_FINE_SCALE_M, salt ^ SALT_WARP_FX);
    let fz = grad_noise_2d(seed, x, z, WARP_FINE_SCALE_M, salt ^ SALT_WARP_FZ);
    (
        x + WARP_COARSE_AMP_M * cx + WARP_FINE_AMP_M * fx,
        z + WARP_COARSE_AMP_M * cz + WARP_FINE_AMP_M * fz,
    )
}

/// Two-stage domain-warped 5-octave weighted Ridged Multifractal in `[0.0, 1.0]`
/// (Spec Section 3.1.A):
/// `r_i = (1 - |N(2^i * p' / lambda)|)^2`, `w_0 = 1`, `w_{i+1} = clamp(2 * r_i, 0, 1)`.
#[inline]
pub fn ridged_multifractal_5oct(
    seed: u64,
    x: f64,
    z: f64,
    wavelength_m: f64,
    salt: u64,
) -> f64 {
    let (wx, wz) = domain_warp_2stage(seed, x, z, salt);
    ridged_multifractal_5oct_warped(seed, wx, wz, wavelength_m, salt)
}

/// 5-octave weighted Ridged Multifractal evaluated directly on pre-warped coordinates `(wx, wz)`.
#[inline]
pub fn ridged_multifractal_5oct_warped(
    seed: u64,
    wx: f64,
    wz: f64,
    wavelength_m: f64,
    salt: u64,
) -> f64 {
    let base_lambda = wavelength_m.max(1.0);
    let mut sum = 0.0_f64;
    let mut weight = 1.0_f64;
    let mut amp = 1.0_f64;
    let mut lambda = base_lambda;

    for oct in 0..RIDGED_OCTAVES {
        let oct_salt = salt.wrapping_add((oct as u64).wrapping_mul(0x9e37_79b9_7f4a_7c15));
        let n = grad_noise_2d(seed, wx, wz, lambda, oct_salt);
        let ridge_raw = 1.0 - n.abs();
        let r_i = ridge_raw * ridge_raw;
        sum += amp * r_i * weight;
        weight = (2.0 * r_i).clamp(0.0, 1.0);
        amp *= RIDGED_GAIN;
        lambda *= 0.5;
    }

    (sum / RIDGED_NORM).clamp(0.0, 1.0)
}

/// Geological bedding-plane strata terracing from Spec Section 3.2:
/// `q = (H - b) / t`, `B(H) = b + t * (floor(q) + smoothstep(0.68, 0.94, fract(q)))`,
/// `H' = H + alpha_cliff * (B(H) - H)`.
///
/// Returns `(H', strata_phase)` where `strata_phase = fract(q) in [0.0, 1.0)`.
#[inline]
pub fn strata_terrace(
    height_m: f64,
    base_tilt_m: f64,
    bed_thickness_m: f64,
    cliff_alpha: f64,
) -> (f64, f32) {
    let t = bed_thickness_m.clamp(1.5, 5.0);
    let q = (height_m - base_tilt_m) / t;
    let q_floor = q.floor();
    let frac = (q - q_floor).clamp(0.0, 1.0 - f64::EPSILON);
    let bench_h = base_tilt_m + t * (q_floor + smoothstep_f64(0.68, 0.94, frac));
    let alpha = cliff_alpha.clamp(0.0, 0.95);
    let h_prime = height_m + alpha * (bench_h - height_m);
    // Guarantee `phase` stays strictly inside `[0.0, 1.0)` even after f64 -> f32 rounding.
    let phase = (frac as f32).clamp(0.0, f32::from_bits(1.0_f32.to_bits() - 1));
    (h_prime, phase)
}

// ---------------------------------------------------------------------------
// Core Macro Sampler Implementation
// ---------------------------------------------------------------------------

#[derive(Debug, Clone, Copy)]
struct CoreEval {
    elevation: f64,
    ridge_weight: f32,
    cliff_mask: f32,
    lithology: LithologyId,
    fault_offset: f32,
    strata_phase: f32,
    wetness: f32,
    boundary_mode: BoundaryMode,
    explicit_boundary_locked: bool,
}

#[derive(Debug, Clone, Copy)]
struct LandformMacroFinish {
    material: LandformMaterial,
    feature: crate::world_gen::landforms::LandformFeature,
    surface_weight: f64,
}

#[derive(Debug, Clone, Copy)]
struct SecondaryMacroFinish {
    present: bool,
    apron_weight: f32,
    lava_apron_weight: f32,
    deposition_fan_weight: f32,
    scour_gully_weight: f32,
    lithology: u8,
    moisture: u8,
}

#[derive(Debug, Clone, Copy)]
struct CenterMacroEval {
    core: CoreEval,
    form: Option<LandformMacroFinish>,
    sec: Option<SecondaryMacroFinish>,
}

impl CenterMacroEval {
    const EMPTY: Self = Self {
        core: CoreEval {
            elevation: 0.0,
            ridge_weight: 0.0,
            cliff_mask: 0.0,
            lithology: LithologyId::Limestone,
            fault_offset: 0.0,
            strata_phase: 0.0,
            wetness: 0.0,
            boundary_mode: BoundaryMode::NaturalCliff,
            explicit_boundary_locked: false,
        },
        form: None,
        sec: None,
    };
}

#[inline]
#[allow(clippy::too_many_arguments)]
fn eval_point_with_landforms(
    seed: u64,
    x: f64,
    z: f64,
    plan: &ReliefSitePlan,
    ridge_bounds: Option<&[[f64; 4]]>,
    cliff_bounds: Option<&[[f64; 4]]>,
    rock_formations: Option<&RockFormationField>,
    landforms: Option<&LandformField>,
) -> CenterMacroEval {
    let mut base = eval_point_core(seed, x, z, plan, ridge_bounds, cliff_bounds, rock_formations);
    let mut form_out = None;
    let mut sec_out = None;
    if let Some(lf) = landforms {
        if let Some(form) = lf.sample([x, z]) {
            base.elevation = world_landform_surface(base.elevation, form);
            form_out = Some(LandformMacroFinish {
                material: form.material,
                feature: form.feature,
                surface_weight: form.surface_weight,
            });
        }
        let sec = lf.sample_secondary_geomorphology([x, z]);
        if sec.present {
            let immunity = atlas::influence(x, z).relief_immunity_mask();
            base.elevation += sec.height_delta_m * immunity;
        }
        sec_out = Some(SecondaryMacroFinish {
            present: sec.present,
            apron_weight: sec.apron_weight,
            lava_apron_weight: sec.lava_apron_weight,
            deposition_fan_weight: sec.deposition_fan_weight,
            scour_gully_weight: sec.scour_gully_weight,
            lithology: sec.lithology,
            moisture: sec.moisture,
        });
    }
    CenterMacroEval {
        core: base,
        form: form_out,
        sec: sec_out,
    }
}

#[inline]
#[allow(clippy::too_many_arguments)]
fn eval_elevation_with_landforms(
    seed: u64,
    x: f64,
    z: f64,
    plan: &ReliefSitePlan,
    ridge_bounds: Option<&[[f64; 4]]>,
    cliff_bounds: Option<&[[f64; 4]]>,
    rock_formations: Option<&RockFormationField>,
    landforms: Option<&LandformField>,
) -> f64 {
    let mut elev =
        eval_point_core(seed, x, z, plan, ridge_bounds, cliff_bounds, rock_formations).elevation;
    if let Some(lf) = landforms {
        if let Some(form) = lf.sample([x, z]) {
            elev = world_landform_surface(elev, form);
        }
        let sec = lf.sample_secondary_geomorphology([x, z]);
        if sec.present {
            let immunity = atlas::influence(x, z).relief_immunity_mask();
            elev += sec.height_delta_m * immunity;
        }
    }
    elev
}

#[inline]
#[allow(clippy::too_many_arguments)]
fn assemble_macro_sample(
    sx: f64,
    sz: f64,
    center_eval: &CenterMacroEval,
    h_e1: f64,
    h_w1: f64,
    h_s1: f64,
    h_n1: f64,
    h_e3: f64,
    h_w3: f64,
    h_s3: f64,
    h_n3: f64,
    plan: &ReliefSitePlan,
    rock_formations: Option<&RockFormationField>,
) -> MacroSample {
    let center = center_eval.core;

    let gx_2m = (h_e1 - h_w1) * 0.5;
    let gz_2m = (h_s1 - h_n1) * 0.5;
    let slope_2m = (gx_2m * gx_2m + gz_2m * gz_2m).sqrt() as f32;

    let gx_6m = (h_e3 - h_w3) / 6.0;
    let gz_6m = (h_s3 - h_n3) / 6.0;
    let slope_6m = (gx_6m * gx_6m + gz_6m * gz_6m).sqrt() as f32;

    // Reinforce cliff_mask from true multi-scale macro slope so steep cliffs never get painted
    // green grass on 1 m voxel tops, while respecting explicit WalkableBank boundaries.
    let slope_cliff = smootherstep_f64(0.58, 1.12, f64::from(slope_6m.max(slope_2m * 0.85))) as f32;
    let cliff_mask = if center.explicit_boundary_locked
        && center.boundary_mode == BoundaryMode::WalkableBank
    {
        center.cliff_mask.min(0.18)
    } else {
        center.cliff_mask.max(slope_cliff).clamp(0.0, 1.0)
    };

    let boundary_mode = if center.explicit_boundary_locked {
        center.boundary_mode
    } else if cliff_mask >= 0.55 && slope_6m >= 0.70 {
        BoundaryMode::NaturalCliff
    } else {
        center.boundary_mode
    };

    // Talus / scree refinement at moderate-steep cliff toes:
    // - When a v0.6 RockFormationField covers (sx, sz) outside protected/waterway corridors,
    //   evaluate its authored talus repose angle (`talus_angle_deg`) and lithology.
    // - Otherwise retain exact v0.5 scree classification.
    let mut lithology = if !center.explicit_boundary_locked
        && center.lithology != LithologyId::CoastalCliff
        && center.lithology != LithologyId::Granite
        && center.lithology != LithologyId::Basalt
        && center.elevation > 2.5
        && center.elevation < 28.0
        && slope_6m > 0.45
        && slope_6m < 0.85
        && center.cliff_mask > 0.25
        && center.cliff_mask < 0.65
    {
        LithologyId::Scree
    } else {
        center.lithology
    };

    if let Some(rf_field) = rock_formations {
        if !center.explicit_boundary_locked && rf_field.contains_bounds_xz(sx, sz) {
            let excl = rock_formation_exclusion_damp(sx, sz, plan, rf_field);
            if excl < 0.5 {
                if let Some((rf, poly_w)) = rf_field.formation_at(sx, sz) {
                    if poly_w >= 0.5 {
                        let talus_m = rf.eval_talus_mask(
                            f64::from(slope_6m),
                            f64::from(cliff_mask),
                            center.elevation,
                        );
                        if talus_m >= 0.52 {
                            lithology = LithologyId::Scree;
                        } else if cliff_mask >= 0.35 || slope_6m >= 0.65 {
                            lithology = rf.lithology;
                        }
                    }
                }
            }
        }
    }

    // Wetness slightly drains on steep exposed rock faces unless in the coastal spray zone.
    let drain = if center.elevation > 10.0 {
        smootherstep_f64(0.55, 1.50, f64::from(slope_6m)) as f32 * 0.28
    } else {
        0.0
    };
    let mut wetness = (center.wetness - drain).clamp(0.0, 1.0);
    if let Some(form) = center_eval.form {
        let (form_lithology, _) = landform_geology(form.material);
        if form.surface_weight >= 0.5 {
            lithology = form_lithology;
        }
        use crate::world_gen::landforms::LandformFeature::*;
        let target: f32 = match form.feature {
            WaveCutPlatform | Reef | Pools => 0.84,
            Canyon | Tributaries | Sinkholes => 0.60,
            Caldera | Vents | Ejecta => 0.13,
            _ => wetness,
        };
        wetness += (target - wetness) * form.surface_weight as f32;
    } else if let Some(sec) = center_eval.sec {
        if sec.present && sec.apron_weight >= 0.25 {
            if sec.lava_apron_weight >= 0.35 {
                lithology = LithologyId::Basalt;
                wetness = (wetness * (1.0 - 0.65 * sec.lava_apron_weight)).clamp(0.0, 1.0);
            } else if sec.deposition_fan_weight >= 0.35 {
                lithology = if sec.lithology == LandformField::LITHOLOGY_SCREE {
                    LithologyId::Scree
                } else {
                    LithologyId::Alluvium
                };
                let target_w = f32::from(sec.moisture) / 255.0;
                wetness = (wetness + (target_w - wetness) * 0.45 * sec.apron_weight).clamp(0.0, 1.0);
            } else if sec.scour_gully_weight >= 0.35 {
                let target_w = f32::from(sec.moisture) / 255.0;
                wetness = (wetness + (target_w - wetness) * 0.50 * sec.apron_weight).clamp(0.0, 1.0);
            }
        }
    }

    MacroSample {
        elevation: center.elevation,
        ridge_weight: center.ridge_weight.clamp(0.0, 1.0),
        cliff_mask,
        lithology,
        fault_offset: center.fault_offset,
        strata_phase: center.strata_phase.clamp(0.0, 1.0),
        slope_2m: if slope_2m.is_finite() { slope_2m } else { 0.0 },
        slope_6m: if slope_6m.is_finite() { slope_6m } else { 0.0 },
        wetness,
        boundary_mode,
    }
}

#[allow(clippy::too_many_arguments)]
fn sample_macro_impl(
    seed: u64,
    x: f64,
    z: f64,
    plan: &ReliefSitePlan,
    ridge_bounds: Option<&[[f64; 4]]>,
    cliff_bounds: Option<&[[f64; 4]]>,
    rock_formations: Option<&RockFormationField>,
    landforms: Option<&LandformField>,
) -> MacroSample {
    let (sx, sz) = sanitize_xz(x, z);
    let center = eval_point_with_landforms(
        seed,
        sx,
        sz,
        plan,
        ridge_bounds,
        cliff_bounds,
        rock_formations,
        landforms,
    );
    let eval_elev = |px, pz| {
        eval_elevation_with_landforms(
            seed,
            px,
            pz,
            plan,
            ridge_bounds,
            cliff_bounds,
            rock_formations,
            landforms,
        )
    };

    // True multi-scale central-difference macro slopes on the final stratified/graded surface:
    // - 2 m scale: (H'(x + 1, z) - H'(x - 1, z)) / 2.0
    // - 6 m scale: (H'(x + 3, z) - H'(x - 3, z)) / 6.0
    let h_e1 = eval_elev(sx + 1.0, sz);
    let h_w1 = eval_elev(sx - 1.0, sz);
    let h_s1 = eval_elev(sx, sz + 1.0);
    let h_n1 = eval_elev(sx, sz - 1.0);
    let h_e3 = eval_elev(sx + 3.0, sz);
    let h_w3 = eval_elev(sx - 3.0, sz);
    let h_s3 = eval_elev(sx, sz + 3.0);
    let h_n3 = eval_elev(sx, sz - 3.0);

    assemble_macro_sample(
        sx,
        sz,
        &center,
        h_e1,
        h_w1,
        h_s1,
        h_n1,
        h_e3,
        h_w3,
        h_s3,
        h_n3,
        plan,
        rock_formations,
    )
}

/// Bind terrain features to the established terrain/collision material channels.
pub(super) fn landform_geology(material: LandformMaterial) -> (LithologyId, ReliefMaterialId) {
    use LandformMaterial::*;
    match material {
        ImpactBreccia | GlacialBedrock => (LithologyId::Granite, ReliefMaterialId::GRANITE),
        LithicEjecta | GlacialTill => (LithologyId::Scree, ReliefMaterialId::SCREE),
        Basalt | Scoria => (LithologyId::Basalt, ReliefMaterialId::BASALT),
        Alluvium => (LithologyId::Alluvium, ReliefMaterialId::ALLUVIAL_SILT),
        Sandstone => (LithologyId::Sandstone, ReliefMaterialId::SANDSTONE),
        Limestone | ReefCarbonate | Travertine | SulfurCrust =>
            (LithologyId::Limestone, ReliefMaterialId::LIMESTONE),
        CoastalRock => (LithologyId::CoastalCliff, ReliefMaterialId::WET_ROCK),
        MarineSediment => (LithologyId::Alluvium, ReliefMaterialId::SAND),
    }
}

fn eval_point_core(
    seed: u64,
    x: f64,
    z: f64,
    plan: &ReliefSitePlan,
    ridge_bounds: Option<&[[f64; 4]]>,
    cliff_bounds: Option<&[[f64; 4]]>,
    rock_formations: Option<&RockFormationField>,
) -> CoreEval {
    // 1. Two-stage domain warp shared across macro landform ridged channels.
    let (wx, wz) = domain_warp_2stage(seed, x, z, 0);

    // 2. Multi-scale 5-octave Ridged Multifractal channels.
    let r_hills = ridged_multifractal_5oct_warped(seed, wx, wz, 280.0, SALT_RIDGED_HILLS);
    let r_coast = ridged_multifractal_5oct_warped(seed, wx, wz, 145.0, SALT_RIDGED_COAST);
    let r_gorge = ridged_multifractal_5oct_warped(seed, wx, wz, 96.0, SALT_RIDGED_GORGE);
    let cont_n = grad_noise_2d(seed, wx, wz, 1150.0, SALT_CONTINENT);
    let humid_n = grad_noise_2d(seed, x, z, 620.0, SALT_HUMIDITY);
    let lith_n = grad_noise_2d(seed, wx, wz, 480.0, SALT_LITHOLOGY);

    // 3. Southern Harbor Bay & Open Sea Horizon (+Z is South).
    let bay_x_span = 1080.0 + (z.max(-240.0) + 240.0) * 0.92;
    let bay_x_w = 1.0 - smootherstep_f64(bay_x_span * 0.62, bay_x_span * 1.22, x.abs());
    let bay_z_w = smootherstep_f64(-350.0, -170.0, z);
    let south_sea_w = bay_x_w * bay_z_w;
    let land_w = 1.0 - south_sea_w;

    // 4. Wilderness Forested Hills (inside Capital core) transitioning C2-smoothly into coherent
    //    folded/faulted mountain ranges, intermontane valleys, watersheds, and basins world-wide.
    let core_w = capital_core_preservation_mask(x, z);
    let north_cont = smootherstep_f64(-260.0, -2400.0, z);
    let wild_valley_base = 8.0 + 28.0 * north_cont + 14.0 * cont_n;
    let wild_ridge_lift = (36.0 + 54.0 * north_cont) * r_hills.powf(1.20)
        + 16.0 * (r_coast - 0.32)
        + 7.0 * (r_gorge - 0.35);
    let sea_bed_h = -8.5 - smootherstep_f64(-120.0, 900.0, z) * 11.0 + cont_n * 2.5;
    let legacy_h = (wild_valley_base + wild_ridge_lift) * land_w + sea_bed_h * south_sea_w;
    let legacy_ridge_w = (r_hills * 0.65 + r_coast * 0.35) * land_w;

    let macro_tect = if core_w < 1.0 - 1e-6 {
        Some(eval_macro_world_tectonics(
            seed, x, z, land_w, cont_n, lith_n, r_hills, r_coast, r_gorge,
        ))
    } else {
        None
    };

    let mut h = match macro_tect {
        Some(mt) => legacy_h * core_w + mt.elevation_m * (1.0 - core_w),
        None => legacy_h,
    };
    let mut ridge_weight = match macro_tect {
        Some(mt) => legacy_ridge_w * core_w + (mt.chain_weight * land_w) * (1.0 - core_w),
        None => legacy_ridge_w,
    };
    let mut cliff_mask = 0.08_f64 * land_w;
    let mut fault_offset = macro_tect.map_or(0.0, |mt| mt.fault_offset_m * (1.0 - core_w));
    let mut strata_strength = 0.12_f64;
    let mut boundary_mode = BoundaryMode::WalkableBank;
    let mut explicit_boundary_locked = false;

    if let Some(mt) = macro_tect {
        let mw = 1.0 - core_w;
        if mt.range_uplift_m > 110.0 {
            cliff_mask = cliff_mask.max(
                smootherstep_f64(110.0, 290.0, mt.range_uplift_m) * (0.42 + 0.36 * mt.chain_weight) * mw,
            );
            strata_strength = strata_strength.max(0.54 * mt.chain_weight * mw);
        }
    }

    // Default geological lithology from regional rock bands & altitude.
    let mut lithology = classify_base_lithology(h, lith_n, r_gorge, land_w);
    if let Some(mt) = macro_tect {
        let mw = 1.0 - core_w;
        if mw > 0.5 && land_w > 0.5 && mt.valley_incision_m > 22.0 && h < 115.0 && lithology != LithologyId::Basalt {
            lithology = LithologyId::Alluvium;
        }
    }

    // 5. Flanking East/West Sea-Cliff Headlands framing Harbor Bay outside the city.
    let flank_west = (1.0 - smootherstep_f64(130.0, 420.0, (x + 920.0).abs()))
        * (1.0 - smootherstep_f64(110.0, 340.0, (z + 220.0).abs()));
    let flank_east = (1.0 - smootherstep_f64(130.0, 420.0, (x - 900.0).abs()))
        * (1.0 - smootherstep_f64(110.0, 340.0, (z + 230.0).abs()));
    let outer_headland_w = flank_west.max(flank_east);
    let basalt_headland = outer_headland_w > 0.35;
    if outer_headland_w > 1e-4 {
        h += outer_headland_w * (22.0 + 34.0 * r_coast);
        cliff_mask = cliff_mask.max(outer_headland_w * 0.72);
        strata_strength = strata_strength.max(outer_headland_w * 0.70);
        if basalt_headland {
            lithology = LithologyId::Basalt;
        }
    }

    // 5b. Outer Western Harbor Sea-Cliff Promontory (`PEAK_ID_WEST_HARBOR_CAPE`, strictly x < -505).
    //     Provides V1 overview with a real Layer-1 coastal headland foreground (d ~ 500-730 m)
    //     matching `sample_ridge_system` while keeping the entire Capital core (x >= -505) bit-exact.
    if x < -505.0 && z > -860.0 && z < 260.0 {
        let east_gate = smootherstep_f64(-505.0, -565.0, x);
        if east_gate > 1e-5 {
            let cape = &BUILTIN_REGIONAL_SPINES[2];
            let proj = project_polyline_3d_shifted(x, z, cape.points_xyz, 110.0);
            let w_flank = asymmetric_flank_width(proj.signed_d, cape.flank_widths_m);
            let u = proj.dist / w_flank.max(1.0);
            if u < 3.4 {
                let gauss = (-u * u).exp() * east_gate;
                let y_ratio = (proj.y_interp / cape.amplitude_m.max(1.0)).clamp(0.70, 1.15);
                let cape_target = cape.amplitude_m * y_ratio * gauss * (0.72 + 0.28 * r_coast);
                if cape_target > h {
                    let cape_blend = smootherstep_f64(0.06, 0.42, gauss);
                    h = h * (1.0 - cape_blend) + cape_target * cape_blend;
                }
                cliff_mask = cliff_mask.max(gauss * 0.84);
                strata_strength = strata_strength.max(gauss * 0.78);
                ridge_weight = ridge_weight.max(gauss * (0.55 + 0.45 * r_coast));
                // Where the two formations overlap, keep the stronger lithology mask.
                if gauss > 0.28 && (!basalt_headland || gauss > outer_headland_w) {
                    lithology = cape.lithology;
                }
            }
        }
    }

    // 6. Capital Coastal Mountain Amphitheater (x in [-900, +980], z in [-1560, -250]).
    //    Preserves the 6-tier city elevation envelope up to Citadel +148..154 m base (+184 m crown)
    //    while replacing the flat analytical plane with real ridged hillside topography.
    if x > -1150.0 && x < 1250.0 && z > -1680.0 && z < -200.0 {
        let cap_x = 1.0 - smootherstep_f64(640.0, 1120.0, (x - 80.0).abs());
        let cap_z = smootherstep_f64(-1650.0, -1320.0, z) * (1.0 - smootherstep_f64(-350.0, -220.0, z));
        let amph_w = cap_x * cap_z;
        if amph_w > 1e-4 {
            let climb_t = ((-320.0 - z) / 1000.0).clamp(0.0, 1.0);
            // Piecewise smooth climb honoring Tier 0 (0-6), Tier 1 (12-24), Tier 2 (34-58),
            // Tier 3 (78-108), Tier 4 (136), Tier 5 (152).
            let tier_base = eval_capital_amphitheater_elevation(climb_t);
            let ridge_undulation = (r_coast - 0.38) * 14.0 + (r_gorge - 0.42) * 6.5;
            // East-west shoulder: Citadel high ground slightly lifted on east crown (x > 100)
            let east_crown_lift = smootherstep_f64(-120.0, 520.0, x)
                * smootherstep_f64(-850.0, -1180.0, z)
                * 10.0;
            let cap_target = tier_base + ridge_undulation + east_crown_lift;
            let blend = amph_w * 0.84;
            h = h * (1.0 - blend) + cap_target * blend;
            ridge_weight = ridge_weight.max(amph_w * (0.25 + 0.55 * r_coast));
        }
    }

    // 7. Soaring Northern Alpine Cordillera & Deliberate Citadel Backdrop Saddle (z < -1320).
    //    Reaches ~650-700 m at ~2.5 km from H1/H3 (11-19 deg elevation angle, >= 4 deg prominence)
    //    while keeping a low misty saddle behind L18 (192, 180, -1144) & L20 (544, 184, -1184).
    let mut alpine_uplift_applied = 0.0_f64;
    let saddle_mask = if z < -1260.0 {
        citadel_contrast_saddle_mask(x, z)
    } else {
        0.0
    };
    if z < -1300.0 {
        let alpine_zone = smootherstep_f64(-1320.0, -1720.0, z);
        let r_alpine = ridged_multifractal_5oct_warped(seed, wx, wz, 680.0, SALT_RIDGED_ALPINE);
        // Rotated coordinates for cross-cutting glacial cirques & secondary knife-edge aretes
        let rx = wx * 0.7986355 - wz * 0.6018150;
        let rz = wx * 0.6018150 + wz * 0.7986355;
        let r_cirque = ridged_multifractal_5oct_warped(seed, rx, rz, 260.0, SALT_RIDGED_CIRQUE);
        let r_far = if z < -2500.0 {
            ridged_multifractal_5oct_warped(seed, wx, wz, 1250.0, SALT_RIDGED_FAR)
        } else {
            r_alpine
        };

        // Small deterministic seed-dependent shift keeps peaks lively across seeds without
        // violating elevation angle or Citadel saddle geometry.
        let shift_x = (hash_unit_signed(seed, SALT_ALPINE_SEED_SHIFT)) * 55.0;
        let shift_z = (hash_unit_signed(seed, SALT_ALPINE_SEED_SHIFT ^ 0x55aa_1234)) * 45.0;

        let mut spine_h = 0.0_f64;
        let mut spine_env_max = 0.0_f64;
        for spine in &BUILTIN_ALPINE_SPINES[..GREYHARBOR_ALPINE_SPINE_COUNT] {
            let spine_sx = shift_x + hash_unit_signed(seed, spine.salt) * 28.0;
            let spine_sz = shift_z + hash_unit_signed(seed, spine.salt ^ 0x33cc_7799) * 22.0;
            let proj = project_polyline_3d_shifted(
                x + (wx - x) * 0.25 + spine_sx,
                z + (wz - z) * 0.25 + spine_sz,
                spine.points_xyz,
                260.0,
            );
            let w_flank = asymmetric_flank_width(proj.signed_d, spine.flank_widths_m);
            let u = proj.dist / w_flank;
            if u > 3.6 {
                continue;
            }
            let gauss = (-u * u).exp();
            // Control-point Y modulation creates explicit peak crests and glacial saddles along s
            let y_ratio = (proj.y_interp / spine.amplitude_m.max(1.0)).clamp(0.65, 1.25);
            let local_r = if spine.wavelength_m > 900.0 {
                r_far
            } else {
                r_alpine
            };
            // Blend directional strike-aligned sharp ridge noise with macro alpine multifractal
            // so soaring peaks exhibit distinct geological arêtes instead of bland smoothed cones.
            let dir_r = directional_ridged_noise(
                seed,
                x,
                z,
                spine.strike_dir_xz,
                spine.wavelength_m * 0.85,
                spine.ridge_gamma,
                spine.salt,
            );
            let combined_r = (0.58 * local_r + 0.42 * dir_r).clamp(0.0, 1.0);
            // Exact Spec Section 3.1.B + Astra Section 8.2 directional ridge crest formula
            let crest = spine.amplitude_m * y_ratio * gauss * (0.55 + 0.45 * combined_r);
            // Smooth max keeps intersecting ranges crisp without double-stacking peaks
            spine_h = smooth_max(spine_h, crest, 48.0);
            spine_env_max = spine_env_max.max(gauss);
        }

        // Glacial cirque sculpting & incised inter-massif alpine valleys (`V_river`) sharpen >= 4 deg prominence
        let alpine_valley_carve = eval_valley_incision(x, z) * 0.45 * (1.0 - 0.40 * spine_env_max);
        let cirque_carve =
            (1.0 - r_cirque).powf(1.65) * 115.0 * (1.0 - 0.55 * spine_env_max) + alpine_valley_carve;
        let secondary_arete = r_cirque * 55.0 * spine_env_max;
        let background_cordillera =
            alpine_zone * core_w * (45.0 + 145.0 * r_alpine.powf(1.45) + 35.0 * r_cirque);

        let raw_alpine_lift = (spine_h + secondary_arete - cirque_carve)
            .max(background_cordillera * 0.55)
            .max(0.0)
            * alpine_zone;

        // Deliberate Citadel Backdrop Saddle / Contrast Gap behind L18 (192, 180, -1144)
        // and L20 (544, 184, -1184) so the twin spires silhouette cleanly against open sky.
        let attenuated_lift = raw_alpine_lift * (1.0 - saddle_mask * 0.92);

        // In the saddle itself, softly pull high base ground into a misty ~112-144 m glacial pass
        if saddle_mask > 1e-4 {
            let saddle_floor = 112.0 + 28.0 * r_hills + 10.0 * r_cirque;
            let pull = saddle_mask * alpine_zone * 0.86;
            h = h * (1.0 - pull) + saddle_floor * pull;
        }

        h += attenuated_lift;
        alpine_uplift_applied = attenuated_lift;

        let alpine_ridge = (spine_env_max * (0.5 + 0.5 * r_alpine) * (1.0 - saddle_mask * 0.72))
            .clamp(0.0, 1.0);
        ridge_weight = ridge_weight.max(alpine_ridge);
        if attenuated_lift > 120.0 {
            cliff_mask = cliff_mask.max(
                smootherstep_f64(140.0, 380.0, h) * (0.45 + 0.45 * r_cirque),
            );
            strata_strength = strata_strength.max(0.55 * alpine_zone);
            if h >= 230.0 {
                lithology = LithologyId::Granite;
            }
        }
    }

    // 8. Artist-Editable `plan.ridge_splines` Directional Tectonic Uplift (Spec Section 3.1.B).
    //    Applied BEFORE fluvial gorge incision & coastal cliff faulting so rivers carve through
    //    ridges and coastal sea-cliffs cut cleanly into uplifted headlands without double-stacking!
    let mut best_spline_env = 0.0_f64;
    for (idx, ridge) in plan.ridge_splines.iter().enumerate() {
        if ridge.points_xyz.len() < 2 {
            continue;
        }
        if let Some(bounds) = ridge_bounds {
            let b = bounds[idx];
            if x < b[0] || x > b[2] || z < b[1] || z > b[3] {
                continue;
            }
        }

        let ridge_salt = fnv1a_64(ridge.id.as_bytes());
        let min_flank = ridge.flank_widths_m[0].min(ridge.flank_widths_m[1]).max(4.0);
        let warp_amp = (min_flank * 0.22).min(18.0);
        let warp_scale = (min_flank * 1.8).clamp(32.0, 260.0);
        let rwx = x + warp_amp * grad_noise_2d(seed, x, z, warp_scale, ridge_salt ^ SALT_SPLINE_WARP_X);
        let rwz = z + warp_amp * grad_noise_2d(seed, x, z, warp_scale, ridge_salt ^ SALT_SPLINE_WARP_Z);

        let proj = project_polyline_3d(rwx, rwz, &ridge.points_xyz);
        let w_flank = asymmetric_flank_width(proj.signed_d, ridge.flank_widths_m);
        let u = proj.dist / w_flank;
        if u > 3.6 {
            continue;
        }
        let gauss = (-u * u).exp();
        if gauss <= 1e-5 {
            continue;
        }

        let lambda = ridge.wavelength_m.unwrap_or(160.0).max(16.0);
        let r_local = ridged_multifractal_5oct_warped(seed, wx, wz, lambda, ridge_salt ^ 0x5555_aa33);

        // Arc-length amplitude A(s): honors authored control point Y profile + subtle 240 m peak/saddle rhythm
        let mean_y = mean_control_y(&ridge.points_xyz);
        let y_scale = if mean_y.abs() > 1.0 {
            (proj.y_interp / mean_y).clamp(0.60, 1.40)
        } else {
            1.0
        };
        let saddle_wave =
            1.0 + 0.12 * grad_noise_2d(seed, proj.arc_s, 0.0, 240.0, ridge_salt ^ 0x7711_3399);
        let amp_s = ridge.amplitude_m * y_scale * saddle_wave;

        // Exact Spec Section 3.1.B equation: H_ridge(p) = A(s) * exp(-(d/W)^2) * (0.55 + 0.45 * R)
        let mut h_ridge = amp_s * gauss * (0.55 + 0.45 * r_local);
        if saddle_mask > 1e-4 {
            h_ridge *= 1.0 - saddle_mask * 0.90;
        }

        if ridge.amplitude_m >= 180.0 && alpine_uplift_applied > 80.0 {
            let base_without_alpine = h - alpine_uplift_applied;
            let combined_lift = smooth_max(alpine_uplift_applied, h_ridge, 45.0);
            h = base_without_alpine + combined_lift;
        } else {
            h += h_ridge * 0.68;
        }

        // Optional fault step along the steeper flank (flank_widths_m[0] side)
        if let Some(fault_step) = ridge.fault_step_m {
            if fault_step.abs() > 1e-4 {
                let scarp_offset = (ridge.flank_widths_m[0] * 0.25).clamp(3.0, 20.0);
                let scarp_band = (ridge.flank_widths_m[0] * 0.18).clamp(2.5, 9.0);
                let f_t = smootherstep_f64(
                    scarp_offset - scarp_band * 0.5,
                    scarp_offset + scarp_band * 0.5,
                    proj.signed_d,
                );
                let f_env = (-((proj.signed_d - scarp_offset) / (scarp_band * 2.5)).powi(2)).exp();
                let scarp_contrib = fault_step * (0.5 - f_t) * gauss.sqrt();
                h += scarp_contrib;
                fault_offset += fault_step * f_t * gauss;
                cliff_mask = cliff_mask.max(f_env * gauss * 0.85);
                strata_strength = strata_strength.max(f_env * gauss * 0.80);
            }
        }

        ridge_weight = ridge_weight.max(gauss * (0.45 + 0.55 * r_local));
        if gauss > best_spline_env && gauss > 0.32 {
            best_spline_env = gauss;
            lithology = ridge.lithology;
        }
    }

    // Keep the deliberate open-sky Citadel backdrop saddle behind L18/L20 strictly below
    // 7.0 deg from H1/H3/V1 even where mid-ground/saddle plan splines traverse z < -1280.
    if saddle_mask > 1e-4 {
        let saddle_z_env = smootherstep_f64(-1260.0, -1380.0, z);
        let saddle_floor = 114.0 + 26.0 * r_hills;
        let pull = saddle_mask * saddle_z_env * 0.86;
        if h > saddle_floor {
            h = h * (1.0 - pull) + saddle_floor * pull;
        }
    }

    // 9. Hydro-Mill Pilot Hillside, Western Ravine Flank & South 3-Bluff Coastal Headland
    //    (x in [-560, -160], z in [-760, -300]).
    //    Fluvial gorge incision and sea-cliff faulting cut cleanly through uplifted ridges!
    let mut west_gorge_wetness = 0.0_f64;
    if x > -720.0 && x < -140.0 && z > -1300.0 && z < -290.0 {
        // 9a. Western Ravine Flank & Gorge Canyon (aligned with west_gorge_harbor_outlet x=-327)
        let gorge_z_env = smootherstep_f64(-1280.0, -960.0, z)
            * (1.0 - smootherstep_f64(-340.0, -295.0, z));
        let gorge_center_x = -327.0 + ((z + 480.0) * 0.0085).sin() * 14.0;
        let dx_gorge = (x - gorge_center_x).abs();

        // Protect Hydro-Mill upper flume / mill terrace plateau (z in [-550, -450]) from deep
        // natural gorge bottom drop so the elevated artificial water canal stays at ~30.5..34 m.
        let mill_bench_mask = (1.0 - smootherstep_f64(24.0, 56.0, (x + 327.0).abs()))
            * smootherstep_f64(-568.0, -540.0, z)
            * (1.0 - smootherstep_f64(-458.0, -432.0, z));

        let gorge_channel =
            (1.0 - smootherstep_f64(11.0, 28.0, dx_gorge)) * gorge_z_env * (1.0 - mill_bench_mask * 0.92);
        let west_crag_flank = smootherstep_f64(-355.0, -410.0, x)
            * (1.0 - smootherstep_f64(-475.0, -680.0, x))
            * smootherstep_f64(-450.0, -520.0, z)
            * smootherstep_f64(-1280.0, -960.0, z);

        if west_crag_flank > 1e-4 {
            // Stratified basalt/limestone ravine flank rising west of the mill
            let flank_lift = 10.0 + 24.0 * r_gorge + 10.0 * r_coast;
            h += west_crag_flank * flank_lift * 0.55;
            cliff_mask = cliff_mask.max(west_crag_flank * (0.45 + 0.45 * r_gorge));
            strata_strength = strata_strength.max(west_crag_flank * 0.72);
            if west_crag_flank > 0.40 && r_gorge > 0.45 {
                lithology = LithologyId::Basalt;
            }
        }

        // 9b. Hydro-Mill North Rising Terraced Hillside (z in [-610, -438], x in [-455, -210])
        //     Natural hill rises from ~34 m near z=-450 to ~54 m near z=-600 (Spec §4.1).
        if x > -485.0 && x < -185.0 && z > -640.0 && z < -415.0 {
            let hx = 1.0 - smootherstep_f64(110.0, 150.0, (x + 335.0).abs());
            let hz = smootherstep_f64(-635.0, -595.0, z) * (1.0 - smootherstep_f64(-445.0, -420.0, z));
            let hill_w = hx * hz;
            if hill_w > 1e-4 {
                let climb_north = ((-450.0 - z) / 150.0).clamp(0.0, 1.0);
                let west_rise = smootherstep_f64(-335.0, -445.0, x) * 5.5;
                let natural_hill =
                    34.0 + climb_north * 20.0 + west_rise + (r_gorge - 0.45) * 4.5;
                let blend = hill_w * 0.72;
                h = h * (1.0 - blend) + natural_hill * blend;
            }
        }

        if gorge_channel > 1e-4 {
            // Carve natural gorge south of mill (open harbor ship sightline cove) and upstream north of mill
            let south_cove_t = smootherstep_f64(-448.0, -372.0, z);
            let upstream_t = smootherstep_f64(-555.0, -700.0, z);
            let carve_target = if south_cove_t >= upstream_t {
                // Harbor sightline cove dropping smoothly toward sea level at z = -330
                let cove_drop = ((-330.0 - z) / 115.0).clamp(0.0, 1.0);
                0.8 + cove_drop * 14.0
            } else {
                let up_climb = ((-550.0 - z) / 650.0).clamp(0.0, 1.0);
                36.0 + up_climb * 58.0
            };
            let carve_w = gorge_channel * south_cove_t.max(upstream_t) * 0.92;
            h = h * (1.0 - carve_w) + carve_target * carve_w;
            west_gorge_wetness = west_gorge_wetness.max(gorge_channel * 0.78);
            if carve_w > 0.45 && h < 12.0 {
                lithology = LithologyId::Alluvium;
            }
        }

        // 9c. South Coastal Headland 3-Bluff Escarpment (x in [-480, -230], z in [-452, -340]).
        //     Replaces v0.4's uniform 176.8 m 19.8 deg ramp with 3 crisp 55-82 deg sea-cliff
        //     bluffs separated by the central harbor sightline cove (x ~ -338..-312) and
        //     the walkable Market climbing bank (x > -245).
        if x > -480.0 && x < -230.0 && z > -455.0 && z < -340.0 {
            let crag_n = grad_noise_2d(seed, x, z, 28.0, SALT_CLIFF_CRAG);
            let mut sum_w = 0.0_f64;
            let mut sum_h = 0.0_f64;
            let mut max_w = 0.0_f64;
            let mut bluff_cliff = 0.0_f64;
            let mut bluff_fault = 0.0_f64;
            let mut bluff_strata = 0.0_f64;

            for bluff in BUILTIN_SOUTH_BLUFFS {
                let proj = project_polyline_2d(x, z, bluff.polyline_xz, bluff.end_taper_m);
                let warped_sd = proj.signed_d + crag_n * 2.1;
                let band_neg = bluff.top_blend_m;
                let band_pos = bluff.face_width_m + bluff.toe_blend_m;
                if warped_sd < -band_neg || warped_sd > band_pos || proj.end_taper <= 1e-5 {
                    continue;
                }

                // Weight is 1.0 on the cliff face [0, face_width_m], smoothly fading on top & toe.
                let cross_w = if warped_sd < 0.0 {
                    1.0 - smootherstep_f64(0.0, band_neg, -warped_sd)
                } else if warped_sd <= bluff.face_width_m {
                    1.0
                } else {
                    1.0 - smootherstep_f64(0.0, bluff.toe_blend_m, warped_sd - bluff.face_width_m)
                };
                let w = cross_w * proj.end_taper;
                if w <= 1e-5 {
                    continue;
                }

                // Crisp natural cliff S-curve across [0, face_width_m] (~65-78 deg face).
                let top_h = bluff.top_y + (r_coast - 0.45) * 3.0;
                let toe_h = bluff.toe_y + (r_gorge - 0.50) * 1.4;
                let face_t = (warped_sd / bluff.face_width_m).clamp(0.0, 1.0);
                let steep_s = smoothstep_f64(0.04, 0.96, face_t);
                let target_h = top_h + (toe_h - top_h) * steep_s;

                let focus_w = w * w;
                sum_w += focus_w;
                sum_h += focus_w * target_h;
                if w > max_w {
                    max_w = w;
                }

                let on_face = smootherstep_f64(-2.5, 0.5, warped_sd)
                    * (1.0 - smootherstep_f64(bluff.face_width_m - 0.5, bluff.face_width_m + 3.5, warped_sd))
                    * proj.end_taper;
                bluff_cliff = bluff_cliff.max(on_face * 0.92 + w * 0.35);
                bluff_strata = bluff_strata.max(on_face * bluff.strata_strength);
                let fault_step = smootherstep_f64(-1.5, bluff.face_width_m * 0.6, warped_sd);
                bluff_fault += bluff.fault_jump_m * fault_step * w;
            }

            if sum_w > 1e-6 {
                let target_bluff_h = sum_h / sum_w;
                let blend = max_w.clamp(0.0, 1.0);
                h = h * (1.0 - blend) + target_bluff_h * blend;
                cliff_mask = cliff_mask.max(bluff_cliff.clamp(0.0, 0.96));
                strata_strength = strata_strength.max(bluff_strata);
                fault_offset += bluff_fault;
                if bluff_cliff > 0.35 {
                    lithology = LithologyId::CoastalCliff;
                    boundary_mode = BoundaryMode::NaturalCliff;
                }
            }
        }
    }

    // 10. Explicit 3-Mode `plan.cliff_edges` Transitions (Spec Section 3.1.C):
    //     `NaturalCliff` (3-12 m, 55-85 deg), `RetainingWall` (0.5-3 m), `WalkableBank` (graded).
    if !plan.cliff_edges.is_empty() {
        let mut sum_w = 0.0_f64;
        let mut sum_h = 0.0_f64;
        let mut max_w = 0.0_f64;
        let mut dom_w = 0.0_f64;
        let mut dom_mode = boundary_mode;
        let mut dom_lith = lithology;
        let mut edge_cliff_mask = 0.0_f64;
        let mut edge_strata = 0.0_f64;
        let mut edge_fault = 0.0_f64;
        let mut any_walkable_override = false;
        let mut walkable_w = 0.0_f64;

        let crag_n = grad_noise_2d(seed, x, z, 26.0, SALT_CLIFF_CRAG);

        for (idx, edge) in plan.cliff_edges.iter().enumerate() {
            if edge.polyline_xz.len() < 2 {
                continue;
            }
            if let Some(bounds) = cliff_bounds {
                let b = bounds[idx];
                if x < b[0] || x > b[2] || z < b[1] || z > b[3] {
                    continue;
                }
            }

            let eval = eval_cliff_edge(edge, x, z, h, crag_n, r_coast, r_gorge);
            if eval.weight <= 1e-5 {
                continue;
            }

            let fw = eval.weight * eval.weight;
            sum_w += fw;
            sum_h += fw * eval.target_h;
            if eval.weight > max_w {
                max_w = eval.weight;
            }

            if eval.mode == BoundaryMode::WalkableBank {
                any_walkable_override = true;
                walkable_w = walkable_w.max(eval.weight);
            } else {
                edge_cliff_mask = edge_cliff_mask.max(eval.cliff_mask);
                edge_strata = edge_strata.max(eval.strata_strength);
                edge_fault += eval.fault_offset;
            }

            if eval.weight > dom_w {
                dom_w = eval.weight;
                dom_mode = eval.mode;
                dom_lith = eval.lithology;
            }
        }

        if sum_w > 1e-6 {
            let target_h = sum_h / sum_w;
            let blend = max_w.clamp(0.0, 1.0);
            h = h * (1.0 - blend) + target_h * blend;
            fault_offset += edge_fault;

            if dom_w >= 0.20 {
                boundary_mode = dom_mode;
                explicit_boundary_locked = true;
                match dom_mode {
                    BoundaryMode::NaturalCliff => {
                        cliff_mask = cliff_mask.max(edge_cliff_mask);
                        strata_strength = strata_strength.max(edge_strata);
                        lithology = dom_lith;
                    }
                    BoundaryMode::RetainingWall => {
                        cliff_mask = cliff_mask.max(edge_cliff_mask);
                        // Architectural cut: suppress natural wavy rock strata on masonry face
                        strata_strength = (strata_strength * (1.0 - dom_w)).max(edge_strata * 0.25);
                        lithology = dom_lith;
                    }
                    BoundaryMode::WalkableBank => {
                        cliff_mask *= (1.0 - walkable_w).clamp(0.0, 1.0);
                        strata_strength *= (1.0 - walkable_w).clamp(0.0, 1.0);
                        if any_walkable_override && walkable_w > 0.5 {
                            lithology = dom_lith;
                        }
                    }
                }
            }
        }
    }

    // 11. Regional tectonic fault offset channel (coherent fractures across cliffs & highlands).
    let fault_n = grad_noise_2d(seed, wx, wz, 220.0, SALT_FAULT_TRACE);
    let fault_band = smootherstep_f64(-0.08, 0.08, fault_n);
    fault_offset += (fault_band - 0.5) * 4.5 * land_w;

    // 12. Protected Volume Attenuation (Spec Section 3.2: damp strata terracing to 0 near
    //     protected hydro volumes, spawn corridors, and locked landmarks).
    let protect_damp = protected_volume_damp(x, z, plan);

    // 13. Geological Bedding-Plane Tilt, Strata Phase & Rock-Bed Terracing (Spec Section 3.2).
    //     Uses the exact shared world-coordinate strata helper also called by `sample_ridge_system`
    //     so all 3 horizon rings share identical strata phase.
    let raw_alpha_cliff = match boundary_mode {
        BoundaryMode::NaturalCliff => (0.65 + 0.15 * strata_strength).clamp(0.65, 0.80),
        BoundaryMode::RetainingWall => 0.0,
        BoundaryMode::WalkableBank => (cliff_mask * 0.55).clamp(0.0, 0.15),
    };
    let alpha_cliff = raw_alpha_cliff * (1.0 - protect_damp);

    let (h_v05_stratified, v05_strata_phase) =
        eval_world_strata_bedding(seed, x, z, h, lithology, fault_offset, alpha_cliff);

    // 13b. Optional v0.6 Unified RockFormation Strata, Conjugate Joints & 3-Tier Erosion.
    //      Strictly 0.0 perturbation inside ProtectedVolumes, hydraulic channels/waterways,
    //      arch passageways, explicit RetainingWall/WalkableBank cuts, or when `rock_formations`
    //      is `None` (100% bit-exact v0.5 backward compatibility).
    let (h_stratified, strata_phase) = if let Some(rf_field) = rock_formations {
        if rf_field.contains_bounds_xz(x, z)
            && !(explicit_boundary_locked && boundary_mode != BoundaryMode::NaturalCliff)
        {
            let excl = rock_formation_exclusion_damp(x, z, plan, rf_field);
            if excl < 1.0 - 1e-6 {
                if let Some((rf, poly_w)) = rf_field.formation_at(x, z) {
                    let active_w = (poly_w * (1.0 - excl)).clamp(0.0, 1.0);
                    let rf_raw_alpha = match boundary_mode {
                        BoundaryMode::NaturalCliff => {
                            (0.68 + 0.16 * strata_strength).clamp(0.68, 0.84)
                        }
                        BoundaryMode::RetainingWall => 0.0,
                        BoundaryMode::WalkableBank => (cliff_mask * 0.55).clamp(0.0, 0.18),
                    };
                    let rf_alpha = rf_raw_alpha * (1.0 - excl);
                    let (h_rf_strata, _) =
                        rf.strata_terrace_elevation(seed, x, h, z, fault_offset, rf_alpha);

                    let rf_sample = rf.eval_sample_3d(
                        seed,
                        x,
                        h_rf_strata,
                        z,
                        fault_offset,
                        active_w,
                        0.0,
                        cliff_mask,
                    );
                    let cliff_act = smootherstep_f64(0.28, 0.70, cliff_mask);
                    let cliff_relief_m = cliff_act
                        * (0.42 * rf_sample.tier1_cliff_m
                            + 0.36 * rf_sample.tier2_block_m
                            + 0.35 * rf_sample.tier3_notch_m);
                    let talus_apron_w = smootherstep_f64(0.18, 0.36, cliff_mask)
                        * (1.0 - smootherstep_f64(0.60, 0.80, cliff_mask))
                        * smootherstep_f64(2.0, 6.0, h_rf_strata);
                    let talus_delta_m = talus_apron_w * rf_sample.talus_rubble_m;

                    let h_rf_total = h_rf_strata + cliff_relief_m + talus_delta_m;
                    let h_blended = h_v05_stratified * (1.0 - active_w) + h_rf_total * active_w;

                    let (_, _, rf_phase_final, _) =
                        rf.eval_bedding_3d(seed, x, h_blended, z, fault_offset);
                    if active_w >= 0.5 && (cliff_mask >= 0.32 || boundary_mode == BoundaryMode::NaturalCliff) {
                        lithology = rf.lithology;
                    }
                    let final_phase = if active_w >= 0.5 {
                        rf_phase_final
                    } else {
                        v05_strata_phase
                    };
                    (h_blended, final_phase)
                } else {
                    (h_v05_stratified, v05_strata_phase)
                }
            } else {
                (h_v05_stratified, v05_strata_phase)
            }
        } else {
            (h_v05_stratified, v05_strata_phase)
        }
    } else {
        (h_v05_stratified, v05_strata_phase)
    };

    // 14. Riparian / Coastal / Climate Wetness in [0.0, 1.0].
    let coastal_wet = 1.0 - smootherstep_f64(-1.0, 6.5, h_stratified);
    let outlet_wet = watershed_outlet_wetness(x, z, plan);
    let macro_valley_wet = macro_tect.map_or(0.0, |mt| mt.valley_wetness * (1.0 - core_w));
    let climate_wet = (0.34 + 0.26 * humid_n) * (1.0 - smootherstep_f64(180.0, 480.0, h_stratified));
    let wetness = coastal_wet
        .max(west_gorge_wetness)
        .max(outlet_wet)
        .max(macro_valley_wet)
        .max(climate_wet)
        .clamp(0.0, 1.0) as f32;

    let atlas = crate::world_gen::atlas::influence(x, z);
    let base_after_atlas = atlas.height(h_stratified);
    let immunity = atlas.relief_immunity_mask();
    let mut final_elevation = base_after_atlas;
    let mut final_strata_phase = strata_phase;

    if land_w > 0.01 && immunity > 1e-6 && !explicit_boundary_locked {
        let outer = eval_outer_capital_framing_spines(seed, x, z, wx, wz);
        let guard = greyharbor_sightline_guard(x, z);
        let meso_m = if guard > 1e-6 {
            eval_wilderness_meso_relief(
                seed,
                x,
                z,
                base_after_atlas,
                &atlas.belt_biome_weights(),
                atlas.belt_weight(),
                lith_n,
                land_w,
            ) * guard
        } else {
            0.0
        };
        let outer_uplift = outer.terraced_uplift_m * land_w;
        final_elevation = base_after_atlas + (outer_uplift + meso_m) * immunity;
        if outer.uplift_m > 1e-4 {
            let scaled_outer = outer.uplift_m * land_w * immunity;
            ridge_weight = ridge_weight.max(outer.crest_weight * immunity);
            fault_offset += outer.fault_offset_m * immunity;
            if scaled_outer > 24.0 {
                cliff_mask = cliff_mask.max(
                    smootherstep_f64(24.0, 120.0, scaled_outer) * (0.42 + 0.40 * outer.crest_weight) * immunity,
                );
            }
            if outer.crest_weight * immunity > 0.24 {
                if let Some(outer_lith) = outer.lithology {
                    lithology = outer_lith;
                }
            }
            if scaled_outer > 8.0 {
                let (_, outer_phase) = eval_world_strata_bedding(
                    seed,
                    x,
                    z,
                    final_elevation,
                    lithology,
                    fault_offset,
                    0.0,
                );
                final_strata_phase = outer_phase;
            }
        }
    }

    CoreEval {
        elevation: final_elevation,
        ridge_weight: ridge_weight.clamp(0.0, 1.0) as f32,
        cliff_mask: (cliff_mask.clamp(0.0, 1.0) * (1.0 - atlas.dry)) as f32,
        lithology,
        fault_offset: fault_offset as f32,
        strata_phase: final_strata_phase,
        wetness: atlas.wetness(f64::from(wetness)) as f32,
        boundary_mode,
        explicit_boundary_locked,
    }
}

// ---------------------------------------------------------------------------
// CliffEdgeSpec Three-Mode Evaluator (NaturalCliff / RetainingWall / WalkableBank)
// ---------------------------------------------------------------------------

#[derive(Debug, Clone, Copy)]
struct CliffEdgeEval {
    weight: f64,
    target_h: f64,
    cliff_mask: f64,
    strata_strength: f64,
    fault_offset: f64,
    mode: BoundaryMode,
    lithology: LithologyId,
}

fn eval_cliff_edge(
    edge: &CliffEdgeSpec,
    x: f64,
    z: f64,
    base_h: f64,
    crag_n: f64,
    r_coast: f64,
    r_gorge: f64,
) -> CliffEdgeEval {
    let top_h_opt = edge.top_profile.elevation_m;
    let toe_h_opt = edge.toe_profile.elevation_m;
    let h_top = top_h_opt.unwrap_or(base_h.max(toe_h_opt.unwrap_or(base_h) + 12.0));
    let h_toe = toe_h_opt.unwrap_or((h_top - 16.0).min(base_h));
    let dh = (h_top - h_toe).abs();

    let (face_w, top_blend, toe_blend, end_taper, lateral_crag) = match edge.mode {
        BoundaryMode::NaturalCliff => {
            // Crisp 3-12 m transition band delivering 55-85 deg steep rock faces (Spec §3.1.C).
            let slope_deg = if edge.top_profile.slope_deg > 1.0 {
                edge.top_profile.slope_deg.clamp(55.0, 85.0)
            } else {
                74.0
            };
            let geom_w = if dh > 0.5 {
                dh / slope_deg.to_radians().tan()
            } else {
                6.0
            };
            let authored_w = if edge.top_profile.influence_width_m > 0.0 {
                edge.top_profile.influence_width_m
            } else {
                geom_w
            };
            let fw = authored_w.max(geom_w).clamp(3.0, 12.0);
            let tb = (edge.top_profile.influence_width_m.max(6.0) * 1.8).clamp(8.0, 18.0);
            let toe_b = edge.toe_profile.influence_width_m.clamp(5.0, 14.0);
            (fw, tb, toe_b, 10.0, 1.8)
        }
        BoundaryMode::RetainingWall => {
            // Tight 0.5-3 m architectural cut/masonry wall margin (Spec §3.1.C).
            let fw = if edge.top_profile.influence_width_m > 0.0 {
                edge.top_profile.influence_width_m.clamp(0.5, 3.0)
            } else {
                1.5
            };
            let tb = (fw * 2.5).clamp(3.0, 8.0);
            let toe_b = edge.toe_profile.influence_width_m.clamp(2.5, 7.0);
            (fw, tb, toe_b, 4.0, 0.0)
        }
        BoundaryMode::WalkableBank => {
            // Gentle graded beach / stream bank / climbing shoulder solved by actual slope length
            // (Spec §3.1.C). Accounts for cubic smoothstep's 1.5x midpoint slope factor so peak
            // grade strictly honors `slope_deg` (<= 24 deg).
            let slope_deg = if edge.top_profile.slope_deg > 1.0 {
                edge.top_profile.slope_deg.clamp(6.0, 24.0)
            } else {
                14.0
            };
            let geom_w = if dh > 0.5 {
                (dh * 1.55) / slope_deg.to_radians().tan()
            } else {
                18.0
            };
            let hint_w = edge
                .top_profile
                .influence_width_m
                .max(edge.toe_profile.influence_width_m);
            let fw = geom_w.max(hint_w).clamp(14.0, 180.0);
            let tb = (fw * 0.28).clamp(8.0, 28.0);
            let toe_b = (fw * 0.28).clamp(8.0, 28.0);
            (fw, tb, toe_b, 12.0, 0.5)
        }
    };

    let proj = project_polyline_2d(x, z, &edge.polyline_xz, end_taper);
    let sd = proj.signed_d + crag_n * lateral_crag;

    if sd < -top_blend || sd > face_w + toe_blend || proj.end_taper <= 1e-5 {
        return CliffEdgeEval {
            weight: 0.0,
            target_h: base_h,
            cliff_mask: 0.0,
            strata_strength: 0.0,
            fault_offset: 0.0,
            mode: edge.mode,
            lithology: LithologyId::Limestone,
        };
    }

    let cross_w = if sd < 0.0 {
        1.0 - smootherstep_f64(0.0, top_blend, -sd)
    } else if sd <= face_w {
        1.0
    } else {
        1.0 - smootherstep_f64(0.0, toe_blend, sd - face_w)
    };
    let weight = (cross_w * proj.end_taper).clamp(0.0, 1.0);

    let (target_h, cliff_mask, strata_strength, fault_offset) = match edge.mode {
        BoundaryMode::NaturalCliff => {
            // Concentrate ~86% of the vertical drop into the crisp 3-12 m cliff face
            // and ~14% into a rocky talus/scree toe apron below.
            let talus_share = if dh > 6.0 { 0.14 } else { 0.0 };
            let h_face_bottom = h_toe + (h_top - h_toe) * talus_share;
            let h_lip = h_top + (r_coast - 0.45) * 1.6;
            let h_foot = h_toe + (r_gorge - 0.50) * 0.8;

            let profile_h = if sd <= 0.0 {
                h_lip
            } else if sd <= face_w {
                let t = (sd / face_w).clamp(0.0, 1.0);
                let s = smoothstep_f64(0.03, 0.97, t);
                h_lip + (h_face_bottom - h_lip) * s
            } else {
                let t = ((sd - face_w) / toe_blend).clamp(0.0, 1.0);
                let s = smoothstep_f64(0.0, 1.0, t);
                h_face_bottom + (h_foot - h_face_bottom) * s
            };

            let on_face = smootherstep_f64(-2.0, 0.4, sd)
                * (1.0 - smootherstep_f64(face_w - 0.4, face_w + 2.8, sd))
                * proj.end_taper;
            let strata_s = profile_strata_strength(&edge.top_profile, 0.85);
            let f_step = smootherstep_f64(-1.0, face_w * 0.65, sd);
            (
                profile_h,
                (on_face * 0.94 + weight * 0.25).clamp(0.0, 0.98),
                on_face * strata_s,
                (dh * 0.22).clamp(2.0, 8.0) * f_step * weight,
            )
        }
        BoundaryMode::RetainingWall => {
            let t = (sd / face_w).clamp(0.0, 1.0);
            let s = smoothstep_f64(0.05, 0.95, t);
            let profile_h = h_top + (h_toe - h_top) * s;
            let on_wall = smootherstep_f64(-0.75, 0.15, sd)
                * (1.0 - smootherstep_f64(face_w - 0.15, face_w + 0.9, sd))
                * proj.end_taper;
            (
                profile_h,
                (on_wall * 0.96).clamp(0.0, 0.98),
                profile_strata_strength(&edge.top_profile, 0.15) * on_wall,
                0.0,
            )
        }
        BoundaryMode::WalkableBank => {
            let t = (sd / face_w).clamp(0.0, 1.0);
            let s = smoothstep_f64(0.0, 1.0, t);
            let profile_h = h_top + (h_toe - h_top) * s;
            (profile_h, 0.05 * weight, 0.0, 0.0)
        }
    };

    let lithology = cliff_material_to_lithology(edge.material_id(), &edge.material, edge.mode);
    CliffEdgeEval {
        weight,
        target_h,
        cliff_mask,
        strata_strength,
        fault_offset,
        mode: edge.mode,
        lithology,
    }
}

#[inline]
fn profile_strata_strength(profile: &CliffProfileSpec, fallback: f64) -> f64 {
    if profile.strata_strength > 0.0 {
        profile.strata_strength.clamp(0.0, 1.0)
    } else {
        fallback
    }
}

#[inline]
fn cliff_material_to_lithology(
    mat: ReliefMaterialId,
    raw_key: &str,
    mode: BoundaryMode,
) -> LithologyId {
    let key = raw_key.trim().to_ascii_lowercase();
    if key.contains("coastal") {
        return LithologyId::CoastalCliff;
    }
    match mat {
        ReliefMaterialId::BASALT => LithologyId::Basalt,
        ReliefMaterialId::GRANITE => LithologyId::Granite,
        ReliefMaterialId::SHALE => LithologyId::Shale,
        ReliefMaterialId::SANDSTONE => LithologyId::Sandstone,
        ReliefMaterialId::SCREE => LithologyId::Scree,
        ReliefMaterialId::ALLUVIAL_SILT | ReliefMaterialId::SAND => LithologyId::Alluvium,
        ReliefMaterialId::LIMESTONE => {
            if mode == BoundaryMode::NaturalCliff {
                LithologyId::CoastalCliff
            } else {
                LithologyId::Limestone
            }
        }
        _ => match mode {
            BoundaryMode::NaturalCliff => LithologyId::CoastalCliff,
            BoundaryMode::RetainingWall => LithologyId::Limestone,
            BoundaryMode::WalkableBank => LithologyId::Alluvium,
        },
    }
}

// ---------------------------------------------------------------------------
// Regional Helpers (Citadel Saddle, Capital Amphitheater, Lithology, Protection)
// ---------------------------------------------------------------------------

/// Smooth mask in `[0.0, 1.0]` carving a deliberate low saddle / contrast valley behind
/// `L18 (192, 180, -1144)` and `L20 (544, 184, -1184)` as viewed from `H1 (-324, 34, -468)`,
/// `H3 (-285/-184, 42..60, -555..-584)`, and `V1 (-420, 85, +480)`.
fn citadel_contrast_saddle_mask(x: f64, z: f64) -> f64 {
    if z >= -1260.0 {
        return 0.0;
    }
    let z_gate = smootherstep_f64(-1260.0, -1330.0, z);

    // 1. Legacy H1/H3 midpoint sightline (-304, -512)
    let dx0 = x - (-304.0);
    let dz0 = z - (-512.0);
    let d0 = (dx0 * dx0 + dz0 * dz0).sqrt();
    let m0 = if dz0 < -700.0 && d0 >= 950.0 {
        let az0 = dx0.atan2(-dz0).to_degrees();
        smootherstep_f64(24.0, 34.0, az0)
            * (1.0 - smootherstep_f64(54.0, 64.0, az0))
            * smootherstep_f64(1150.0, 1550.0, d0)
    } else {
        0.0
    };

    // 2. Canonical H3 sightline (-184, -584): L18 @ +33.9 deg (d=675m), L20 @ +50.5 deg (d=943m)
    let dx1 = x - (-184.0);
    let dz1 = z - (-584.0);
    let d1 = (dx1 * dx1 + dz1 * dz1).sqrt();
    let m1 = if dz1 < -660.0 && d1 >= 780.0 {
        let az1 = dx1.atan2(-dz1).to_degrees();
        smootherstep_f64(24.0, 31.0, az1)
            * (1.0 - smootherstep_f64(53.0, 59.0, az1))
            * smootherstep_f64(820.0, 1080.0, d1)
    } else {
        0.0
    };

    // 3. Canonical V1 overview sightline (-420, +480): L18 @ +20.7 deg, L20 @ +30.1 deg
    let dx2 = x - (-420.0);
    let dz2 = z - 480.0;
    let d2 = (dx2 * dx2 + dz2 * dz2).sqrt();
    let m2 = if d2 >= 1750.0 {
        let az2 = dx2.atan2(-dz2).to_degrees();
        smootherstep_f64(15.0, 19.5, az2)
            * (1.0 - smootherstep_f64(31.0, 36.5, az2))
            * smootherstep_f64(1850.0, 2250.0, d2)
    } else {
        0.0
    };

    (m0.max(m1).max(m2) * z_gate).clamp(0.0, 1.0)
}

/// Monotonic 6-tier capital amphitheater baseline (`climb_t in [0, 1]` for `z = -320..-1320`).
#[inline]
fn eval_capital_amphitheater_elevation(t: f64) -> f64 {
    let t = t.clamp(0.0, 1.0);
    // Smooth S-shaped coastal mountainside:
    // t=0.00 (z=-320): 4 m
    // t=0.14 (z=-460): 28 m
    // t=0.32 (z=-640): 44 m
    // t=0.58 (z=-900): 84 m
    // t=0.82 (z=-1140): 138 m
    // t=1.00 (z=-1320): 154 m
    let nodes: &[(f64, f64)] = &[
        (0.00, 4.0),
        (0.14, 28.0),
        (0.32, 44.0),
        (0.58, 84.0),
        (0.82, 138.0),
        (1.00, 154.0),
    ];
    for i in 0..(nodes.len() - 1) {
        let (x0, y0) = nodes[i];
        let (x1, y1) = nodes[i + 1];
        if t <= x1 {
            let u = smoothstep_f64(x0, x1, t);
            return y0 + (y1 - y0) * u;
        }
    }
    154.0
}

#[inline]
fn classify_base_lithology(h: f64, lith_n: f64, r_gorge: f64, land_w: f64) -> LithologyId {
    if land_w < 0.35 || h < 3.5 {
        return LithologyId::Alluvium;
    }
    if h >= 225.0 {
        return LithologyId::Granite;
    }
    if lith_n < -0.35 {
        if r_gorge > 0.55 {
            LithologyId::Basalt
        } else {
            LithologyId::Shale
        }
    } else if lith_n > 0.35 {
        LithologyId::Sandstone
    } else {
        LithologyId::Limestone
    }
}

fn protected_geometry_distance_xz(x: f64, z: f64, geom: &ProtectedGeometry) -> f64 {
    match geom {
        ProtectedGeometry::BoxBounds(b)
        | ProtectedGeometry::Tagged(TaggedProtectedGeometry::Aabb { bounds_xz: b }) => {
            let dx = if x < b[0] {
                b[0] - x
            } else if x > b[2] {
                x - b[2]
            } else {
                0.0
            };
            let dz = if z < b[1] {
                b[1] - z
            } else if z > b[3] {
                z - b[3]
            } else {
                0.0
            };
            (dx * dx + dz * dz).sqrt()
        }
        ProtectedGeometry::Polygon(poly)
        | ProtectedGeometry::Tagged(TaggedProtectedGeometry::Polygon { polygon_xz: poly }) => {
            point_to_polygon_distance_xz(x, z, poly)
        }
        ProtectedGeometry::Tagged(TaggedProtectedGeometry::Cylinder {
            center_xz,
            radius_m,
        }) => {
            let dx = x - center_xz[0];
            let dz = z - center_xz[1];
            ((dx * dx + dz * dz).sqrt() - radius_m).max(0.0)
        }
        ProtectedGeometry::Tagged(TaggedProtectedGeometry::Capsule {
            from_xz,
            to_xz,
            radius_m,
        }) => (point_to_segment_distance_2d([x, z], *from_xz, *to_xz) - radius_m).max(0.0),
    }
}

fn protected_volume_damp(x: f64, z: f64, plan: &ReliefSitePlan) -> f64 {
    let mut damp = 0.0_f64;
    for vol in &plan.protected_volumes {
        let dist = protected_geometry_distance_xz(x, z, &vol.geometry);
        let pad = vol.clearance_m.max(0.0);
        if dist <= pad {
            return 1.0;
        }
        if dist < pad + 6.0 {
            let w = 1.0 - smootherstep_f64(pad, pad + 6.0, dist);
            damp = damp.max(w);
        }
    }
    damp
}

/// Combined exclusion mask in `[0.0, 1.0]` locking rock-formation perturbations strictly to `0.0`
/// inside all `plan.protected_volumes`, `rf_field.protected_volumes()`, hydraulic channels /
/// `plan.watershed_outlets`, and explicit arch/passageway cliff corridors.
fn rock_formation_exclusion_damp(
    x: f64,
    z: f64,
    plan: &ReliefSitePlan,
    rf_field: &RockFormationField,
) -> f64 {
    let mut damp = protected_volume_damp(x, z, plan);
    if damp >= 1.0 {
        return 1.0;
    }

    for vol in rf_field.protected_volumes() {
        let dist = protected_geometry_distance_xz(x, z, &vol.geometry);
        let pad = vol.clearance_m.max(0.0);
        if dist <= pad {
            return 1.0;
        }
        if dist < pad + 6.0 {
            let w = 1.0 - smootherstep_f64(pad, pad + 6.0, dist);
            damp = damp.max(w);
        }
    }

    // Lock ALL watershed hydraulic channels / waterways (both natural and artificial hydro).
    for outlet in &plan.watershed_outlets {
        let ox = outlet.position_xyz[0];
        let oz = outlet.position_xyz[2];
        let half_w = outlet.channel_width_m.max(4.0) * 0.5 + 2.0;
        let dist = if let Some(hw) = outlet.headwater_xyz {
            point_to_segment_dist_2d(x, z, ox, oz, hw[0], hw[2])
        } else {
            ((x - ox).powi(2) + (z - oz).powi(2)).sqrt()
        };
        if dist <= half_w {
            return 1.0;
        }
        if dist < half_w + 5.0 {
            let w = 1.0 - smootherstep_f64(half_w, half_w + 5.0, dist);
            damp = damp.max(w);
        }
    }

    // Keep explicit natural rock arch & vaulted passageway portals/approaches untouched.
    for edge in &plan.cliff_edges {
        if edge.polyline_xz.len() < 2 {
            continue;
        }
        let is_arch_edge = edge.id.to_ascii_lowercase().contains("arch")
            || edge.id.to_ascii_lowercase().contains("sea_gate")
            || edge
                .top_profile
                .preset
                .as_deref()
                .map_or(false, |p| p.starts_with("v05_passageways:"));
        if !is_arch_edge {
            continue;
        }
        let proj = project_polyline_2d(x, z, &edge.polyline_xz, 8.0);
        if proj.end_taper <= 1e-4 {
            continue;
        }
        if proj.dist <= 10.0 {
            damp = damp.max(proj.end_taper);
        } else if proj.dist < 16.0 {
            let w = (1.0 - smootherstep_f64(10.0, 16.0, proj.dist)) * proj.end_taper;
            damp = damp.max(w);
        }
    }

    damp.clamp(0.0, 1.0)
}

fn watershed_outlet_wetness(x: f64, z: f64, plan: &ReliefSitePlan) -> f64 {
    let mut wet = 0.0_f64;
    for outlet in &plan.watershed_outlets {
        if outlet.is_artificial_hydro {
            continue;
        }
        let ox = outlet.position_xyz[0];
        let oz = outlet.position_xyz[2];
        let half_w = outlet.channel_width_m.max(4.0) * 1.8;
        let dist = if let Some(hw) = outlet.headwater_xyz {
            point_to_segment_dist_2d(x, z, ox, oz, hw[0], hw[2])
        } else {
            ((x - ox).powi(2) + (z - oz).powi(2)).sqrt()
        };
        if dist < half_w * 2.5 {
            let w = (1.0 - smootherstep_f64(half_w * 0.4, half_w * 2.5, dist)) * 0.85;
            wet = wet.max(w);
        }
    }
    wet
}

// ---------------------------------------------------------------------------
// Polyline Projection, Bounds & Math Primitives
// ---------------------------------------------------------------------------

#[derive(Debug, Clone, Copy)]
struct PolylineProj {
    dist: f64,
    signed_d: f64,
    arc_s: f64,
    y_interp: f64,
    end_taper: f64,
}

fn project_polyline_2d(x: f64, z: f64, pts: &[[f64; 2]], end_taper_m: f64) -> PolylineProj {
    let n = pts.len();
    debug_assert!(n >= 2);
    let mut best_dist_sq = f64::INFINITY;
    let mut best_signed_d = 0.0_f64;
    let mut best_arc = 0.0_f64;
    let mut cum_len = 0.0_f64;

    for i in 0..(n - 1) {
        let a = pts[i];
        let b = pts[i + 1];
        let vx = b[0] - a[0];
        let vz = b[1] - a[1];
        let len_sq = vx * vx + vz * vz;
        let seg_len = len_sq.sqrt();
        if seg_len <= 1e-12 {
            continue;
        }
        let wx = x - a[0];
        let wz = z - a[1];
        let t = ((wx * vx + wz * vz) / len_sq).clamp(0.0, 1.0);
        let cx = a[0] + t * vx;
        let cz = a[1] + t * vz;
        let dx = x - cx;
        let dz = z - cz;
        let d_sq = dx * dx + dz * dz;

        if d_sq < best_dist_sq {
            best_dist_sq = d_sq;
            let dist = d_sq.sqrt();
            // Right-hand (seaward / South for West->East polyline) normal: (-vz, vx) / seg_len.
            let (nx, nz) = if t <= 1e-9 && i > 0 {
                averaged_vertex_normal_2d(pts[i - 1], a, b)
            } else if t >= 1.0 - 1e-9 && i + 2 < n {
                averaged_vertex_normal_2d(a, b, pts[i + 2])
            } else {
                (-vz / seg_len, vx / seg_len)
            };
            let dot_n = dx * nx + dz * nz;
            best_signed_d = if dot_n >= 0.0 { dist } else { -dist };
            best_arc = cum_len + t * seg_len;
        }
        cum_len += seg_len;
    }

    let dist = best_dist_sq.sqrt();
    let end_taper = if end_taper_m > 1e-6 {
        let (t0x, t0z) = unit_dir_2d(pts[0], pts[1]);
        let (tnx, tnz) = unit_dir_2d(pts[n - 2], pts[n - 1]);
        let ext_start = (-((x - pts[0][0]) * t0x + (z - pts[0][1]) * t0z)).max(0.0);
        let ext_end = ((x - pts[n - 1][0]) * tnx + (z - pts[n - 1][1]) * tnz).max(0.0);
        (1.0 - smootherstep_f64(0.0, end_taper_m, ext_start))
            * (1.0 - smootherstep_f64(0.0, end_taper_m, ext_end))
    } else {
        1.0
    };

    PolylineProj {
        dist,
        signed_d: best_signed_d,
        arc_s: best_arc,
        y_interp: 0.0,
        end_taper,
    }
}

fn project_polyline_3d(x: f64, z: f64, pts: &[[f64; 3]]) -> PolylineProj {
    project_polyline_3d_shifted(x, z, pts, 0.0)
}

fn project_polyline_3d_shifted(
    x: f64,
    z: f64,
    pts: &[[f64; 3]],
    end_taper_m: f64,
) -> PolylineProj {
    let n = pts.len();
    debug_assert!(n >= 2);
    let mut best_dist_sq = f64::INFINITY;
    let mut best_signed_d = 0.0_f64;
    let mut best_arc = 0.0_f64;
    let mut best_y = pts[0][1];
    let mut cum_len = 0.0_f64;

    for i in 0..(n - 1) {
        let a = pts[i];
        let b = pts[i + 1];
        let vx = b[0] - a[0];
        let vz = b[2] - a[2];
        let len_sq = vx * vx + vz * vz;
        let seg_len = len_sq.sqrt();
        if seg_len <= 1e-12 {
            continue;
        }
        let wx = x - a[0];
        let wz = z - a[2];
        let t = ((wx * vx + wz * vz) / len_sq).clamp(0.0, 1.0);
        let cx = a[0] + t * vx;
        let cz = a[2] + t * vz;
        let dx = x - cx;
        let dz = z - cz;
        let d_sq = dx * dx + dz * dz;

        if d_sq < best_dist_sq {
            best_dist_sq = d_sq;
            let dist = d_sq.sqrt();
            let (nx, nz) = if t <= 1e-9 && i > 0 {
                averaged_vertex_normal_2d(
                    [pts[i - 1][0], pts[i - 1][2]],
                    [a[0], a[2]],
                    [b[0], b[2]],
                )
            } else if t >= 1.0 - 1e-9 && i + 2 < n {
                averaged_vertex_normal_2d(
                    [a[0], a[2]],
                    [b[0], b[2]],
                    [pts[i + 2][0], pts[i + 2][2]],
                )
            } else {
                (-vz / seg_len, vx / seg_len)
            };
            let dot_n = dx * nx + dz * nz;
            best_signed_d = if dot_n >= 0.0 { dist } else { -dist };
            best_arc = cum_len + t * seg_len;
            best_y = a[1] + t * (b[1] - a[1]);
        }
        cum_len += seg_len;
    }

    let dist = best_dist_sq.sqrt();
    let end_taper = if end_taper_m > 1e-6 {
        let (t0x, t0z) = unit_dir_2d([pts[0][0], pts[0][2]], [pts[1][0], pts[1][2]]);
        let (tnx, tnz) = unit_dir_2d([pts[n - 2][0], pts[n - 2][2]], [pts[n - 1][0], pts[n - 1][2]]);
        let ext_start = (-((x - pts[0][0]) * t0x + (z - pts[0][2]) * t0z)).max(0.0);
        let ext_end = ((x - pts[n - 1][0]) * tnx + (z - pts[n - 1][2]) * tnz).max(0.0);
        (1.0 - smootherstep_f64(0.0, end_taper_m, ext_start))
            * (1.0 - smootherstep_f64(0.0, end_taper_m, ext_end))
    } else {
        1.0
    };

    PolylineProj {
        dist,
        signed_d: best_signed_d,
        arc_s: best_arc,
        y_interp: best_y,
        end_taper,
    }
}

#[inline]
fn unit_dir_2d(a: [f64; 2], b: [f64; 2]) -> (f64, f64) {
    let dx = b[0] - a[0];
    let dz = b[1] - a[1];
    let len = (dx * dx + dz * dz).sqrt();
    if len > 1e-12 {
        (dx / len, dz / len)
    } else {
        (1.0, 0.0)
    }
}

#[inline]
fn averaged_vertex_normal_2d(prev: [f64; 2], curr: [f64; 2], next: [f64; 2]) -> (f64, f64) {
    let (t1x, t1z) = unit_dir_2d(prev, curr);
    let (t2x, t2z) = unit_dir_2d(curr, next);
    let n1x = -t1z;
    let n1z = t1x;
    let n2x = -t2z;
    let n2z = t2x;
    let sx = n1x + n2x;
    let sz = n1z + n2z;
    let len = (sx * sx + sz * sz).sqrt();
    if len > 1e-9 {
        (sx / len, sz / len)
    } else {
        (n1x, n1z)
    }
}

/// C2-smooth asymmetric flank width transition across the ridge axis `signed_d = 0`.
/// `flank_widths_m[0]` applies to `signed_d >= 0` (right/seaward), `flank_widths_m[1]` to `signed_d < 0`.
#[inline]
fn asymmetric_flank_width(signed_d: f64, flank_widths_m: [f64; 2]) -> f64 {
    let w0 = flank_widths_m[0].max(1.0);
    let w1 = flank_widths_m[1].max(1.0);
    let blend_band = (w0.min(w1) * 0.15).max(1.0);
    let t = smootherstep_f64(-blend_band, blend_band, signed_d);
    w1 + (w0 - w1) * t
}

#[inline]
fn mean_control_y(pts: &[[f64; 3]]) -> f64 {
    if pts.is_empty() {
        return 0.0;
    }
    let sum: f64 = pts.iter().map(|p| p[1]).sum();
    sum / (pts.len() as f64)
}

fn compute_ridge_aabb(ridge: &RidgeSpline) -> [f64; 4] {
    let mut min_x = f64::INFINITY;
    let mut min_z = f64::INFINITY;
    let mut max_x = f64::NEG_INFINITY;
    let mut max_z = f64::NEG_INFINITY;
    for p in &ridge.points_xyz {
        min_x = min_x.min(p[0]);
        min_z = min_z.min(p[2]);
        max_x = max_x.max(p[0]);
        max_z = max_z.max(p[2]);
    }
    let pad = ridge.flank_widths_m[0].max(ridge.flank_widths_m[1]).max(10.0) * 3.8 + 24.0;
    [min_x - pad, min_z - pad, max_x + pad, max_z + pad]
}

fn compute_cliff_aabb(edge: &CliffEdgeSpec) -> [f64; 4] {
    let mut min_x = f64::INFINITY;
    let mut min_z = f64::INFINITY;
    let mut max_x = f64::NEG_INFINITY;
    let mut max_z = f64::NEG_INFINITY;
    for p in &edge.polyline_xz {
        min_x = min_x.min(p[0]);
        min_z = min_z.min(p[1]);
        max_x = max_x.max(p[0]);
        max_z = max_z.max(p[1]);
    }
    let pad = match edge.mode {
        BoundaryMode::NaturalCliff => 40.0,
        BoundaryMode::RetainingWall => 18.0,
        BoundaryMode::WalkableBank => 220.0,
    };
    [min_x - pad, min_z - pad, max_x + pad, max_z + pad]
}

#[inline]
fn point_to_segment_dist_2d(px: f64, pz: f64, ax: f64, az: f64, bx: f64, bz: f64) -> f64 {
    let vx = bx - ax;
    let vz = bz - az;
    let wx = px - ax;
    let wz = pz - az;
    let len_sq = vx * vx + vz * vz;
    if len_sq <= 1e-12 {
        return (wx * wx + wz * wz).sqrt();
    }
    let t = ((wx * vx + wz * vz) / len_sq).clamp(0.0, 1.0);
    let dx = px - (ax + t * vx);
    let dz = pz - (az + t * vz);
    (dx * dx + dz * dz).sqrt()
}

// ---------------------------------------------------------------------------
// Deterministic Zero-Trig 2D Gradient Noise & Utilities
// ---------------------------------------------------------------------------

#[inline]
fn sanitize_xz(x: f64, z: f64) -> (f64, f64) {
    (
        if x.is_finite() { x } else { 0.0 },
        if z.is_finite() { z } else { 0.0 },
    )
}

#[inline]
fn splitmix64(mut x: u64) -> u64 {
    x = x.wrapping_add(0x9e37_79b9_7f4a_7c15);
    x = (x ^ (x >> 30)).wrapping_mul(0xbf58_476d_1ce4_e5b9);
    x = (x ^ (x >> 27)).wrapping_mul(0x94d0_49bb_1331_11eb);
    x ^ (x >> 31)
}

#[inline]
fn lattice_hash_2d(seed: u64, gx: i64, gz: i64, salt: u64) -> u64 {
    let hx = splitmix64((gx as u64).wrapping_mul(0x9e37_79b9_7f4a_7c15) ^ seed ^ salt);
    splitmix64(hx ^ (gz as u64).wrapping_mul(0xd6e8_feb8_6659_fd93))
}

#[inline]
fn hash_unit_signed(seed: u64, salt: u64) -> f64 {
    let h = splitmix64(seed ^ salt);
    let u01 = ((h >> 11) as f64) * (1.0 / ((1u64 << 53) as f64));
    u01 * 2.0 - 1.0
}

#[inline]
fn fnv1a_64(bytes: &[u8]) -> u64 {
    let mut h: u64 = 0xcbf2_9ce4_8422_2325;
    for &b in bytes {
        h ^= u64::from(b);
        h = h.wrapping_mul(0x0000_0100_0000_01b3);
    }
    h
}

#[inline]
fn quintic(t: f64) -> f64 {
    t * t * t * (t * (t * 6.0 - 15.0) + 10.0)
}

#[inline]
fn smoothstep_f64(edge0: f64, edge1: f64, x: f64) -> f64 {
    if (edge1 - edge0).abs() <= 1e-12 {
        return if x < edge0 { 0.0 } else { 1.0 };
    }
    let t = ((x - edge0) / (edge1 - edge0)).clamp(0.0, 1.0);
    t * t * (3.0 - 2.0 * t)
}

#[inline]
fn smootherstep_f64(edge0: f64, edge1: f64, x: f64) -> f64 {
    if (edge1 - edge0).abs() <= 1e-12 {
        return if x < edge0 { 0.0 } else { 1.0 };
    }
    let t = ((x - edge0) / (edge1 - edge0)).clamp(0.0, 1.0);
    quintic(t)
}

/// Polynomial smooth maximum preserving C1 continuity when blending mountain ranges.
#[inline]
fn smooth_max(a: f64, b: f64, k: f64) -> f64 {
    if k <= 1e-9 {
        return a.max(b);
    }
    let h = (k - (a - b).abs()).max(0.0) / k;
    a.max(b) + h * h * k * 0.25
}

/// Deterministic C2-continuous 2D gradient noise strictly in `[-1.0, 1.0]`.
/// Uses Euclidean floor (`floor() as i64`) so negative coordinates cross `0` seamlessly.
#[inline]
fn grad_noise_2d(seed: u64, x: f64, z: f64, wavelength_m: f64, salt: u64) -> f64 {
    let inv = 1.0 / wavelength_m.max(1e-6);
    let sx = x * inv;
    let sz = z * inv;
    let fx = sx.floor();
    let fz = sz.floor();
    let gx0 = fx as i64;
    let gz0 = fz as i64;
    let gx1 = gx0.wrapping_add(1);
    let gz1 = gz0.wrapping_add(1);

    let tx = sx - fx;
    let tz = sz - fz;
    let ux = quintic(tx);
    let uz = quintic(tz);

    let g00 = GRAD2_TABLE[(lattice_hash_2d(seed, gx0, gz0, salt) & 31) as usize];
    let g10 = GRAD2_TABLE[(lattice_hash_2d(seed, gx1, gz0, salt) & 31) as usize];
    let g01 = GRAD2_TABLE[(lattice_hash_2d(seed, gx0, gz1, salt) & 31) as usize];
    let g11 = GRAD2_TABLE[(lattice_hash_2d(seed, gx1, gz1, salt) & 31) as usize];

    let d00 = g00.0 * tx + g00.1 * tz;
    let d10 = g10.0 * (tx - 1.0) + g10.1 * tz;
    let d01 = g01.0 * tx + g01.1 * (tz - 1.0);
    let d11 = g11.0 * (tx - 1.0) + g11.1 * (tz - 1.0);

    let nx0 = d00 + (d10 - d00) * ux;
    let nx1 = d01 + (d11 - d01) * ux;
    ((nx0 + (nx1 - nx0) * uz) * SQRT_2).clamp(-1.0, 1.0)
}

// ---------------------------------------------------------------------------
// W2-03 Continent-Wide Mid-Scale Relief & 4-Capital Framing Spine Evaluators
// ---------------------------------------------------------------------------

/// Smooth mask equal to `0.0` across Greyharbor and its northern alpine skyline corridor so
/// every Greyharbor plinth, coastal bluff, Citadel saddle, and H1/H3/V1 elevation-angle gate
/// stays 100% bit-exact, transitioning C2-smoothly to `1.0` across the wider continent and all
/// 4 non-Greyharbor capitals.
#[inline]
fn greyharbor_sightline_guard(x: f64, z: f64) -> f64 {
    let in_core_x =
        smootherstep_f64(-1500.0, -1100.0, x) * (1.0 - smootherstep_f64(1100.0, 1500.0, x));
    let in_core_z =
        smootherstep_f64(-3800.0, -3400.0, z) * (1.0 - smootherstep_f64(200.0, 550.0, z));
    let in_alpine_x =
        smootherstep_f64(-2900.0, -2400.0, x) * (1.0 - smootherstep_f64(3400.0, 3900.0, x));
    let in_alpine_z =
        smootherstep_f64(-4400.0, -3900.0, z) * (1.0 - smootherstep_f64(-1600.0, -1250.0, z));
    (1.0 - (in_core_x * in_core_z).max(in_alpine_x * in_alpine_z)).clamp(0.0, 1.0)
}

#[inline]
fn point_in_polyline_aabb(x: f64, z: f64, pts: &[[f64; 3]], pad_m: f64) -> bool {
    let mut min_x = f64::INFINITY;
    let mut max_x = f64::NEG_INFINITY;
    let mut min_z = f64::INFINITY;
    let mut max_z = f64::NEG_INFINITY;
    for p in pts {
        min_x = min_x.min(p[0]);
        max_x = max_x.max(p[0]);
        min_z = min_z.min(p[2]);
        max_z = max_z.max(p[2]);
    }
    x >= min_x - pad_m && x <= max_x + pad_m && z >= min_z - pad_m && z <= max_z + pad_m
}

#[derive(Debug, Clone, Copy)]
struct OuterFramingSpineEval {
    uplift_m: f64,
    terraced_uplift_m: f64,
    crest_weight: f64,
    fault_offset_m: f64,
    peak_id: u16,
    layer_band: u8,
    lithology: Option<LithologyId>,
}

impl Default for OuterFramingSpineEval {
    fn default() -> Self {
        Self {
            uplift_m: 0.0,
            terraced_uplift_m: 0.0,
            crest_weight: 0.0,
            fault_offset_m: 0.0,
            peak_id: PEAK_ID_NONE,
            layer_band: 0,
            lithology: None,
        }
    }
}

/// Evaluate the dedicated regional & alpine framing spines around all 4 non-Greyharbor capitals
/// (`Dawncrest`, `Whitebirch`, `Ironvein`, `Frostgate`) with tight per-spine AABB early-outs.
fn eval_outer_capital_framing_spines(
    seed: u64,
    x: f64,
    z: f64,
    wx: f64,
    wz: f64,
) -> OuterFramingSpineEval {
    // Fast global reject for Greyharbor core (`x in [-2800, 2600], z in [-4400, 1200]`).
    if x > -2800.0 && x < 2600.0 && z > -4400.0 && z < 1200.0 {
        return OuterFramingSpineEval::default();
    }

    let mut out = OuterFramingSpineEval::default();
    let mut dom_contrib = 0.0_f64;

    // 1. Regional framing ridges (Dawncrest, Whitebirch, Ironvein, Frostgate West Spur)
    for sp in &BUILTIN_REGIONAL_SPINES[GREYHARBOR_REGIONAL_SPINE_COUNT..] {
        let max_flank = sp.flank_widths_m[0].max(sp.flank_widths_m[1]);
        let pad = max_flank * 3.55 + 160.0;
        if !point_in_polyline_aabb(x, z, sp.points_xyz, pad) {
            continue;
        }
        let proj = project_polyline_3d_shifted(
            x + (wx - x) * 0.16,
            z + (wz - z) * 0.16,
            sp.points_xyz,
            140.0,
        );
        let w_flank = asymmetric_flank_width(proj.signed_d, sp.flank_widths_m);
        let u = proj.dist / w_flank;
        if u > 3.5 || proj.end_taper <= 1e-5 {
            continue;
        }
        let gauss = (-u * u).exp() * proj.end_taper;
        let y_ratio = (proj.y_interp / mean_control_y(sp.points_xyz).max(1.0)).clamp(0.75, 1.24);
        let r_dir = directional_ridged_noise(
            seed,
            x,
            z,
            sp.strike_dir_xz,
            sp.wavelength_m,
            sp.ridge_gamma,
            sp.salt,
        );
        let contrib = sp.amplitude_m * y_ratio * gauss * (0.62 + 0.38 * r_dir);
        out.uplift_m = smooth_max(out.uplift_m, contrib, 32.0);
        out.crest_weight = out.crest_weight.max(gauss);

        if sp.fault_step_m.abs() > 1e-4 {
            let scarp_off = (sp.flank_widths_m[0] * 0.24).clamp(4.0, 26.0);
            let scarp_w = (sp.flank_widths_m[0] * 0.20).clamp(4.0, 14.0);
            let f_t = smootherstep_f64(
                scarp_off - scarp_w * 0.5,
                scarp_off + scarp_w * 0.5,
                proj.signed_d,
            );
            out.fault_offset_m += sp.fault_step_m * (f_t - 0.5) * gauss;
        }

        if contrib > dom_contrib && gauss > 0.14 {
            dom_contrib = contrib;
            out.peak_id = sp.peak_id;
            out.layer_band = sp.layer_band;
            out.lithology = Some(sp.lithology);
        }
    }

    // 2. Alpine framing massifs (Frostgate Ironthorn Cordillera)
    for spine in &BUILTIN_ALPINE_SPINES[GREYHARBOR_ALPINE_SPINE_COUNT..] {
        let max_flank = spine.flank_widths_m[0].max(spine.flank_widths_m[1]);
        let pad = max_flank * 3.6 + 260.0;
        if !point_in_polyline_aabb(x, z, spine.points_xyz, pad) {
            continue;
        }
        let spine_sx = hash_unit_signed(seed, spine.salt) * 24.0;
        let spine_sz = hash_unit_signed(seed, spine.salt ^ 0x33cc_7799) * 20.0;
        let proj = project_polyline_3d_shifted(
            x + (wx - x) * 0.20 + spine_sx,
            z + (wz - z) * 0.20 + spine_sz,
            spine.points_xyz,
            240.0,
        );
        let w_flank = asymmetric_flank_width(proj.signed_d, spine.flank_widths_m);
        let u = proj.dist / w_flank;
        if u > 3.6 || proj.end_taper <= 1e-5 {
            continue;
        }
        let gauss = (-u * u).exp() * proj.end_taper;
        let y_ratio = (proj.y_interp / mean_control_y(spine.points_xyz).max(1.0)).clamp(0.75, 1.25);
        let r_dir = directional_ridged_noise(
            seed,
            x,
            z,
            spine.strike_dir_xz,
            spine.wavelength_m,
            spine.ridge_gamma,
            spine.salt,
        );
        let contrib = spine.amplitude_m * y_ratio * gauss * (0.58 + 0.42 * r_dir);
        out.uplift_m = smooth_max(out.uplift_m, contrib, 40.0);
        out.crest_weight = out.crest_weight.max(gauss);

        let scarp_off = (spine.flank_widths_m[0] * 0.22).clamp(14.0, 56.0);
        let scarp_w = (spine.flank_widths_m[0] * 0.18).clamp(10.0, 38.0);
        let f_t = smootherstep_f64(
            scarp_off - scarp_w * 0.5,
            scarp_off + scarp_w * 0.5,
            proj.signed_d,
        );
        out.fault_offset_m += 14.0 * (f_t - 0.5) * gauss;

        if contrib > dom_contrib && gauss > 0.12 {
            dom_contrib = contrib;
            out.peak_id = spine.peak_id;
            out.layer_band = 3;
            out.lithology = Some(LithologyId::Granite);
        }
    }

    // Apply self-contained geological strata terracing directly to uplift (vanishing smoothly
    // at uplift == 0 so flat aprons & distant plains receive zero perturbation).
    if out.uplift_m > 1e-4 {
        let lith = out.lithology.unwrap_or(LithologyId::Limestone);
        let bed_t = f64::from(lith.default_strata_thickness_m());
        let alpha = match lith {
            LithologyId::Sandstone | LithologyId::Basalt => 0.42,
            LithologyId::Limestone => 0.30,
            _ => 0.24,
        } * smootherstep_f64(6.0, 34.0, out.uplift_m);
        let (terraced, _) = strata_terrace(out.uplift_m, 0.0, bed_t, alpha);
        out.terraced_uplift_m = terraced.max(0.0);
    }

    out
}

/// Playable BotW-cadence mid-scale wilderness relief (`120-240 m` sightline cadence,
/// biome-weighted `6-28 m` vertical relief across rolling hills, terraced limestone/sandstone
/// escarpments, shallow swales/ravines, basalt ridges, and alpine spurs).
///
/// Strictly smooth (C2 continuous), non-flooding above sea level, and ALWAYS multiplied by
/// `atlas::Influence::relief_immunity_mask()` at every call site so no capital/town pad,
/// building foundation, road carriageway, or river channel is ever disturbed.
fn eval_wilderness_meso_relief(
    seed: u64,
    x: f64,
    z: f64,
    base_h: f64,
    biome_weights: &[f64; MULTI_BIOME_COUNT],
    belt_weight: f64,
    lith_n: f64,
    land_w: f64,
) -> f64 {
    let dry_land_gate = land_w * smootherstep_f64(0.5, 6.5, base_h);
    if dry_land_gate <= 1e-5 {
        return 0.0;
    }

    // Gentle organic domain warp (`26 m` @ `280 m` wavelength) avoids grid-aligned ridges.
    let mwx = x + 26.0 * grad_noise_2d(seed, x, z, 280.0, SALT_MESO_WARP_X);
    let mwz = z + 26.0 * grad_noise_2d(seed, x, z, 280.0, SALT_MESO_WARP_Z);

    // 1. Primary rolling knoll/hill cadence (~215 m wavelength, smooth BotW hill rhythm).
    let n_roll = grad_noise_2d(seed, mwx, mwz, 215.0, SALT_MESO_ROLL);
    // 2. Secondary escarpment / spur cadence (~135 m wavelength).
    let n_scarp_raw = grad_noise_2d(seed, mwx, mwz, 135.0, SALT_MESO_SCARP);
    // 3. Diagonal incised drainage swale / ravine cadence (~165 m wavelength).
    let sw_u = mwx * 0.848 + mwz * 0.530;
    let sw_v = -mwx * 0.530 + mwz * 0.848;
    let n_swale = grad_noise_2d(seed, sw_u, sw_v, 165.0, SALT_MESO_SWALE);

    // Stepped limestone/sandstone terrace shelf wave in `[-1.0, 1.0]`.
    let q = (n_scarp_raw * 1.60 + 1.60).clamp(0.0, 3.20);
    let q_step = q.floor() + smoothstep_f64(0.54, 0.90, q.fract());
    let n_terrace = (q_step / 1.60) - 1.0;

    // Asymmetric basalt / alpine ridge spur wave in `[-0.50, 0.85]`.
    let n_ridge = (1.0 - n_scarp_raw.abs()).powf(1.65) * 1.35 - 0.50;

    // Gentle incised swale cut in `[-1.0, 0.0]`.
    let swale_cut = -(1.0 - smootherstep_f64(0.0, 0.28, n_swale.abs())).powf(1.40);

    // Biome-specific relief profiles: (roll_m, terrace_m, ridge_m, swale_m)
    const PROFILES: [[f64; 4]; MULTI_BIOME_COUNT] = [
        [6.4, 2.5, 1.5, 2.0],  // 0: CoastalBay (headlands & coastal bluffs)
        [9.2, 2.8, 0.8, 2.8],  // 1: WildflowerMeadow (rolling pastoral hills & swales)
        [10.8, 3.4, 1.5, 3.4], // 2: WhisperingForest (woodland knolls & hollows)
        [9.0, 9.4, 2.4, 4.4],  // 3: TerracottaCanyon (stepped sandstone mesa escarpments)
        [11.2, 6.2, 2.6, 3.5], // 4: HighlandSteppe (wind-swept downs & limestone scarps)
        [9.6, 3.2, 8.2, 4.0],  // 5: BasaltGorge (basalt ridges & cinder ribs)
        [12.0, 2.6, 9.4, 4.4], // 6: AlpineSnowpeak (craggy alpine spurs & moraine swells)
        [3.4, 0.8, 0.2, 0.8],  // 7: MarshFen (low dry hummocks & levees, never flooded)
    ];

    // Natural fallback profile outside authored biome belts, driven by altitude & lithology.
    let fallback = if base_h >= 180.0 {
        PROFILES[MultiBiomeId::AlpineSnowpeak.code() as usize]
    } else if lith_n < -0.32 {
        PROFILES[MultiBiomeId::BasaltGorge.code() as usize]
    } else if lith_n > 0.28 {
        PROFILES[MultiBiomeId::TerracottaCanyon.code() as usize]
    } else if base_h >= 95.0 {
        PROFILES[MultiBiomeId::HighlandSteppe.code() as usize]
    } else {
        [9.4, 3.8, 1.8, 3.0]
    };

    let mut w_sum = 0.0_f64;
    let mut b_prof = [0.0_f64; 4];
    for i in 0..MULTI_BIOME_COUNT {
        let wi = biome_weights[i].max(0.0);
        if wi > 0.0 {
            w_sum += wi;
            for k in 0..4 {
                b_prof[k] += wi * PROFILES[i][k];
            }
        }
    }
    let bw = belt_weight.clamp(0.0, 1.0);
    let mut prof = fallback;
    if w_sum > 1e-6 && bw > 1e-6 {
        let inv = 1.0 / w_sum;
        for k in 0..4 {
            prof[k] = fallback[k] * (1.0 - bw) + (b_prof[k] * inv) * bw;
        }
    }

    let raw_delta =
        prof[0] * n_roll + prof[1] * n_terrace + prof[2] * n_ridge + prof[3] * swale_cut;

    // Anti-flooding guardrail: never carve dry wilderness basins down into sea level.
    let down_room = (base_h - 3.0).max(0.0);
    let safe_delta = if raw_delta < 0.0 {
        -((-raw_delta).min(down_room * 0.65))
    } else {
        raw_delta
    };

    safe_delta * dry_land_gate
}

/// Shared continental verticality & 4-capital framing relief applied consistently to
/// [`crate::world_gen::evaluate_multi_noise_terrain`] and [`crate::world_gen::atlas::sample`].
///
/// Strictly zero inside Greyharbor (`inf.envelope() == 0.0`) and strictly zero across every
/// surveyed capital/town pad, building foundation, road carriageway, and river channel
/// (`inf.relief_immunity_mask() == 0.0`).
pub(crate) fn apply_continental_relief_to_multi_noise(
    seed: u64,
    x: f64,
    z: f64,
    inf: &atlas::Influence,
    s: &mut MultiNoiseSample,
) {
    let env = inf.envelope();
    let immunity = inf.relief_immunity_mask();
    if env <= 1e-6 || immunity <= 1e-6 {
        return;
    }
    let base_h = f64::from(s.height_m);
    let land_w = smootherstep_f64(-0.5, 2.5, base_h);
    if land_w <= 1e-5 {
        return;
    }

    let (sx, sz) = sanitize_xz(x, z);
    let outer = if sx > -2800.0 && sx < 2600.0 && sz > -4400.0 && sz < 1200.0 {
        OuterFramingSpineEval::default()
    } else {
        let (wx, wz) = domain_warp_2stage(seed, sx, sz, 0);
        eval_outer_capital_framing_spines(seed, sx, sz, wx, wz)
    };

    let guard = greyharbor_sightline_guard(sx, sz);
    let meso_m = if guard > 1e-6 {
        let mut bw = [0.0_f64; MULTI_BIOME_COUNT];
        for i in 0..MULTI_BIOME_COUNT {
            bw[i] = f64::from(s.biome_weights[i]);
        }
        // Inside authored belts (which damp base noise by 42-81%), apply full meso relief;
        // outside belts blend smoothly with natural multi-noise hills so slopes stay playable.
        let belt_comp = 0.45 + 0.55 * inf.belt_weight();
        eval_wilderness_meso_relief(
            seed,
            sx,
            sz,
            base_h,
            &bw,
            1.0,
            s.channels.weirdness,
            land_w,
        ) * belt_comp
            * guard
    } else {
        0.0
    };

    let delta = (outer.terraced_uplift_m * land_w + meso_m) * env * immunity;
    if delta.abs() > 1e-6 {
        s.height_m = (base_h + delta) as f32;
        if outer.uplift_m > 24.0 && outer.crest_weight > 0.20 {
            let spine_cliff = (smootherstep_f64(24.0, 120.0, outer.uplift_m)
                * outer.crest_weight
                * 0.55
                * env
                * immunity) as f32;
            s.cliff_factor = s.cliff_factor.max(spine_cliff).clamp(0.0, 1.0);
        }
    }
}

// ---------------------------------------------------------------------------
// V5-12 Coherent World-Scale Macro Tectonics, Intermontane Valleys & Watersheds
// ---------------------------------------------------------------------------

/// Smooth mask equal to `1.0` across the Capital amphitheater, Harbor Bay, and immediate
/// Northern Cordillera (`x in [-2400, 3850], z in [-4300, 500]`), tapering C2-smoothly to `0.0`
/// over `700 m` outside so the wider 21 km x 15 km world is organized by coherent tectonic
/// mountain chains, intermontane valleys, watersheds, and basins with zero Capital regression.
#[inline]
fn capital_core_preservation_mask(x: f64, z: f64) -> f64 {
    let wx_lo = smootherstep_f64(-3100.0, -2400.0, x);
    let wx_hi = 1.0 - smootherstep_f64(3850.0, 4550.0, x);
    let wz_lo = smootherstep_f64(-5000.0, -4300.0, z);
    let wz_hi = 1.0 - smootherstep_f64(500.0, 1200.0, z);
    (wx_lo * wx_hi * wz_lo * wz_hi).clamp(0.0, 1.0)
}

#[derive(Debug, Clone, Copy)]
struct MacroTectonicEval {
    elevation_m: f64,
    base_elevation_m: f64,
    range_uplift_m: f64,
    valley_incision_m: f64,
    local_detail_m: f64,
    chain_weight: f64,
    basin_flatness: f64,
    fault_offset_m: f64,
    strike_xz: [f64; 2],
    valley_wetness: f64,
    province: MacroOrographyProvince,
    horizon_layer_band: u8,
}

#[allow(clippy::too_many_arguments)]
fn eval_macro_world_tectonics(
    seed: u64,
    x: f64,
    z: f64,
    land_w: f64,
    cont_n: f64,
    lith_n: f64,
    r_hills: f64,
    r_coast: f64,
    r_gorge: f64,
) -> MacroTectonicEval {
    // 1. Low-frequency tectonic arc warp (smooth sweeping mountain bends, never choppy noise).
    let tx = x + 320.0 * grad_noise_2d(seed, x, z, 2800.0, SALT_MACRO_WARP_X);
    let tz = z + 320.0 * grad_noise_2d(seed, x, z, 2800.0, SALT_MACRO_WARP_Z);

    // 2. Orogenic province mask partitioning the continent into coherent cordillera belts,
    //    foothill spurs, and broad depositional basins / piedmont aprons.
    let prov_n = 0.72 * grad_noise_2d(seed, tx, tz, 3800.0, SALT_MACRO_PROVINCE)
        + 0.28 * grad_noise_2d(seed, tx, tz, 1950.0, SALT_MACRO_PROVINCE ^ 0x55aa_0001);

    // Volcanic basalt provinces (`lith_n < -0.32`) naturally form broad basalt piedmont basins
    // flanked by distant cordillera ranges rather than burying volcanic fields under granite peaks.
    let basalt_basin_w = smootherstep_f64(-0.28, -0.42, lith_n);
    let raw_range_prov = smootherstep_f64(-0.04, 0.46, prov_n);
    let range_province = raw_range_prov * (1.0 - 0.72 * basalt_basin_w);
    let basin_province = (1.0 - smootherstep_f64(-0.36, 0.08, prov_n)).max(basalt_basin_w * 0.78);

    // 3. Seed-driven primary tectonic strike and conjugate fault-spur system (3.5:1 elongated chains).
    let theta1 = 0.36 + hash_unit_signed(seed, SALT_TECTONIC_STRIKE) * 0.48;
    let (s1, c1) = theta1.sin_cos();
    let theta2 = theta1 + 1.08;
    let (s2, c2) = theta2.sin_cos();

    let u1 = tx * c1 + tz * s1;
    let v1 = -tx * s1 + tz * c1;
    let fold1 = grad_noise_2d(seed, u1 * 0.30, v1 * 1.15, 1720.0, SALT_MACRO_FOLD_1);
    let chain1 = (1.0 - fold1.abs()).powf(1.85);

    let u2 = tx * c2 + tz * s2;
    let v2 = -tx * s2 + tz * c2;
    let fold2 = grad_noise_2d(seed, u2 * 0.38, v2 * 1.10, 1340.0, SALT_MACRO_FOLD_2);
    let chain2 = (1.0 - fold2.abs()).powf(1.80);

    let chain_env = smooth_max(chain1, chain2 * 0.64, 0.16).clamp(0.0, 1.0);
    let saddle_n = 0.5 + 0.5 * grad_noise_2d(seed, u1, v1 * 0.35, 1650.0, SALT_MACRO_SADDLE);
    let saddle_mod = 0.58 + 0.42 * saddle_n;
    let highland_bias = smootherstep_f64(-200.0, -7800.0, z);

    let range_uplift_m =
        range_province * chain_env * (165.0 + 210.0 * highland_bias) * saddle_mod * land_w;
    let fault_offset_m =
        (smootherstep_f64(-0.28, 0.28, fold1) - 0.5) * 14.0 * chain1 * range_province * land_w;

    // 4. Continuous erosion drainage watersheds & intermontane valleys (zero-contour troughs).
    let ws_trunk = grad_noise_2d(seed, tx, tz, 2300.0, SALT_WATERSHED_TRUNK);
    let trunk_valley = (1.0 - smootherstep_f64(0.0, 0.23, ws_trunk.abs())).powf(1.35);
    let ws_trib = grad_noise_2d(seed, tx, tz, 1120.0, SALT_WATERSHED_TRIB);
    let trib_valley = (1.0 - smootherstep_f64(0.0, 0.21, ws_trib.abs())).powf(1.45)
        * smootherstep_f64(0.08, 0.26, ws_trunk.abs());

    // Keep volcanic basalt basins cleanly drained so volcanic host geology does not flood into swamp.
    let valley_scale = 1.0 - 0.55 * basalt_basin_w;
    let valley_incision_m = (trunk_valley * (24.0 + 0.44 * range_uplift_m)
        + trib_valley * (9.0 + 0.20 * range_uplift_m))
        * valley_scale
        * land_w;

    // 5. Confine high-frequency noise strictly to active mountain crests & steep scarps;
    //    keep basins, piedmont aprons, and valley floors broad, clean, and spike-free.
    let crest_detail_gate =
        smootherstep_f64(0.24, 0.72, range_province * chain_env) * (1.0 - trunk_valley * 0.85);
    let dir_crag =
        directional_ridged_noise(seed, x, z, [c1, s1], 420.0, 2.0, SALT_RIDGED_ALPINE);
    let local_detail_m = (crest_detail_gate
        * ((dir_crag - 0.44) * 24.0 + (r_coast - 0.46) * 6.5)
        + (1.0 - crest_detail_gate) * ((r_hills - 0.48) * 2.8 + (r_gorge - 0.50) * 1.0))
        * land_w;

    // 6. Broad depositional basin / piedmont apron baseline + smooth continental sea drop.
    let macro_basin_base = 16.0
        + 46.0 * highland_bias
        + 16.0 * cont_n
        + 24.0 * (1.0 - basin_province) * (0.5 + 0.5 * prov_n);
    let sea_bed_h = -8.5 - smootherstep_f64(-120.0, 900.0, z) * 11.0 + cont_n * 2.5;
    let base_elevation_m = macro_basin_base * land_w + sea_bed_h * (1.0 - land_w);

    let h_land = (macro_basin_base + range_uplift_m - valley_incision_m + local_detail_m).max(3.5);
    let elevation_m = h_land * land_w + sea_bed_h * (1.0 - land_w);

    let valley_wetness =
        (trunk_valley * 0.52 + trib_valley * 0.28) * (1.0 - 0.72 * basalt_basin_w) * land_w;
    let basin_flatness =
        ((1.0 - crest_detail_gate) * (0.55 * basin_province + 0.45 * (1.0 - chain_env))).clamp(0.0, 1.0);

    let province = if land_w < 0.35 || elevation_m <= SEA_LEVEL_M {
        MacroOrographyProvince::OpenSea
    } else if trunk_valley >= 0.42 || valley_incision_m >= 26.0 {
        MacroOrographyProvince::IntermontaneValley
    } else if range_uplift_m >= 120.0 {
        MacroOrographyProvince::CordilleraRange
    } else if range_uplift_m >= 42.0 {
        MacroOrographyProvince::FoothillSpur
    } else if basin_province >= 0.55 {
        MacroOrographyProvince::WatershedBasin
    } else {
        MacroOrographyProvince::PiedmontApron
    };

    let horizon_layer_band = match province {
        MacroOrographyProvince::CordilleraRange => 3,
        MacroOrographyProvince::FoothillSpur => 2,
        MacroOrographyProvince::PiedmontApron | MacroOrographyProvince::WatershedBasin => 1,
        MacroOrographyProvince::IntermontaneValley => 1,
        MacroOrographyProvince::OpenSea => 0,
    };

    let strike_xz = if chain1 >= chain2 * 0.64 {
        [c1, s1]
    } else {
        [c2, s2]
    };

    MacroTectonicEval {
        elevation_m,
        base_elevation_m,
        range_uplift_m,
        valley_incision_m,
        local_detail_m,
        chain_weight: (range_province * chain_env).clamp(0.0, 1.0),
        basin_flatness,
        fault_offset_m,
        strike_xz,
        valley_wetness,
        province,
        horizon_layer_band,
    }
}

/// Sample the coherent macro geological province, mountain chain uplift, valley incision,
/// local-detail confinement, and forest-belt weight at any world coordinate `(x, z)` (V5-12).
pub fn sample_macro_geology(seed: u64, x: f64, z: f64) -> MacroGeologySample {
    let (sx, sz) = sanitize_xz(x, z);
    let (wx, wz) = domain_warp_2stage(seed, sx, sz, 0);
    let r_hills = ridged_multifractal_5oct_warped(seed, wx, wz, 280.0, SALT_RIDGED_HILLS);
    let r_coast = ridged_multifractal_5oct_warped(seed, wx, wz, 145.0, SALT_RIDGED_COAST);
    let r_gorge = ridged_multifractal_5oct_warped(seed, wx, wz, 96.0, SALT_RIDGED_GORGE);
    let cont_n = grad_noise_2d(seed, wx, wz, 1150.0, SALT_CONTINENT);
    let lith_n = grad_noise_2d(seed, wx, wz, 480.0, SALT_LITHOLOGY);

    let bay_x_span = 1080.0 + (sz.max(-240.0) + 240.0) * 0.92;
    let bay_x_w = 1.0 - smootherstep_f64(bay_x_span * 0.62, bay_x_span * 1.22, sx.abs());
    let bay_z_w = smootherstep_f64(-350.0, -170.0, sz);
    let south_sea_w = bay_x_w * bay_z_w;
    let land_w = 1.0 - south_sea_w;

    let mt = eval_macro_world_tectonics(
        seed, sx, sz, land_w, cont_n, lith_n, r_hills, r_coast, r_gorge,
    );
    let ridge = sample_ridge_system(sx, sz, seed);

    MacroGeologySample {
        province: mt.province,
        elevation_m: ridge.elevation_m,
        base_elevation_m: mt.base_elevation_m,
        range_uplift_m: mt.range_uplift_m.max(ridge.spine_elevation_m),
        valley_incision_m: mt.valley_incision_m.max(ridge.river_valley_depth_m),
        local_detail_m: mt.local_detail_m,
        basin_flatness_01: mt.basin_flatness as f32,
        ridge_strike_xz: [mt.strike_xz[0] as f32, mt.strike_xz[1] as f32],
        forest_belt_weight: ridge.forest_canopy_coverage,
        horizon_layer_band: mt.horizon_layer_band.max(ridge.silhouette_layer_band),
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::collections::BTreeSet;

    #[test]
    fn sample_ridge_system_is_deterministic_and_finite() {
        let probes: &[(f64, f64)] = &[
            (-760.0, -190.0),  // West Harbor Cape (Layer 1)
            (920.0, -620.0),   // East Harbor Cape (Layer 1)
            (-180.0, -1720.0), // Mid North Foothills (Layer 2)
            (-1300.0, -2860.0),// NW Sovereign Peak (Layer 3)
            (-290.0, -2960.0), // North Crown Main Peak (Layer 3)
            (2320.0, -1840.0), // East Alpine Massif (Layer 3)
            (-1520.0, -3960.0),// Far Ring-3 Cordillera (Layer 3)
            (-805.0, -2780.0), // Inter-Massif Glacial Valley
            (0.0, 180.0),      // Open Harbor Bay
            (f64::NAN, f64::INFINITY),
        ];

        for &(x, z) in probes {
            let a = sample_ridge_system(x, z, 202_604);
            let b = sample_ridge_system(x, z, 202_604);
            assert_eq!(a, b, "sample_ridge_system must be bit-deterministic at ({x}, {z})");
            assert!(a.elevation_m.is_finite());
            assert!(a.base_elevation_m.is_finite());
            assert!(a.spine_elevation_m.is_finite() && a.spine_elevation_m >= 0.0);
            assert!(a.river_valley_depth_m.is_finite() && a.river_valley_depth_m >= 0.0);
            assert!((0.0..=1.0).contains(&a.directional_ridge_noise));
            assert!((0.0..=1.0).contains(&a.ridge_crest_weight));
            assert!((0.0..1.0).contains(&a.strata_phase));
            assert!((0.0..=1.0).contains(&a.rock_face_sharpness));
            assert!((0.0..=1.0).contains(&a.snow_coverage));
            assert!((0.0..=1.0).contains(&a.erosion_factor));
            assert!((0.0..=1.0).contains(&a.forest_canopy_coverage));
            assert!(a.forest_canopy_height_m >= 0.0);
            assert!(a.forest_dominant_species != 0);
        }
    }

    #[test]
    fn geological_ridge_skeleton_produces_distinct_peaks_valleys_and_three_layers() {
        let seed = 202_604_u64;
        let mut observed_peaks = BTreeSet::new();
        let mut observed_layers = BTreeSet::new();

        let landmarks: &[(f64, f64, u16, u8)] = &[
            (-760.0, -190.0, PEAK_ID_WEST_HARBOR_CAPE, 1),
            (920.0, -620.0, PEAK_ID_EAST_HARBOR_CAPE, 1),
            (-180.0, -1720.0, PEAK_ID_MID_NORTH_FOOTHILLS, 2),
            (-1300.0, -2860.0, PEAK_ID_NW_SOVEREIGN_PEAK, 3),
            (-290.0, -2960.0, PEAK_ID_NORTH_CROWN_PEAK, 3),
            (2320.0, -1840.0, PEAK_ID_EAST_ALPINE_MASSIF, 3),
            (-1520.0, -3960.0, PEAK_ID_FAR_NORTH_CORDILLERA, 3),
        ];

        for &(x, z, expected_id, expected_band) in landmarks {
            let s = sample_ridge_system(x, z, seed);
            assert_eq!(
                s.peak_silhouette_id, expected_id,
                "expected distinct peak_silhouette_id {expected_id} at ({x}, {z}), got {}",
                s.peak_silhouette_id
            );
            assert_eq!(s.silhouette_layer_band, expected_band);
            observed_peaks.insert(s.peak_silhouette_id);
            observed_layers.insert(s.silhouette_layer_band);
        }

        assert!(observed_peaks.len() >= 7);
        assert_eq!(observed_layers.len(), 3, "must resolve all 3 horizon depth layers");

        // Verify incised glacial valley between NW Sovereign Peak and North Crown Peak
        let nw_peak = sample_ridge_system(-1300.0, -2860.0, seed);
        let valley = sample_ridge_system(-805.0, -2780.0, seed);
        let nc_peak = sample_ridge_system(-290.0, -2960.0, seed);
        assert!(
            valley.river_valley_depth_m >= 50.0,
            "glacial pass must have significant V_river incision (got {:.1} m)",
            valley.river_valley_depth_m
        );
        assert!(
            nw_peak.elevation_m > valley.elevation_m + 180.0
                && nc_peak.elevation_m > valley.elevation_m + 180.0,
            "distinct peaks ({:.1}m, {:.1}m) must tower cleanly above incised pass ({:.1}m)",
            nw_peak.elevation_m,
            nc_peak.elevation_m,
            valley.elevation_m
        );
    }

    #[test]
    fn hard_edge_rock_normal_split_separates_from_smooth_snow_and_scree() {
        let seed = 202_604_u64;
        let mut hard_rock_hits = 0_usize;
        let mut smooth_snow_hits = 0_usize;
        let mut smooth_scree_or_lowland_hits = 0_usize;

        for gx in (-1800..=1200).step_by(60) {
            for gz in (-3600..=-200).step_by(60) {
                let s = sample_ridge_system(f64::from(gx), f64::from(gz), seed);
                if s.hard_edge_normal_split {
                    assert!(
                        s.snow_coverage < 0.42,
                        "hard-edge normal split must not trigger on deep snowfield"
                    );
                    assert!(
                        !matches!(s.lithology, LithologyId::Scree | LithologyId::Alluvium),
                        "hard-edge normal split must not trigger on scree/alluvium"
                    );
                    hard_rock_hits += 1;
                } else if s.snow_coverage >= 0.45 {
                    smooth_snow_hits += 1;
                } else if s.lithology == LithologyId::Scree || s.elevation_m > 10.0 {
                    smooth_scree_or_lowland_hits += 1;
                }
            }
        }

        assert!(hard_rock_hits >= 15, "must find hard-edge rock cliff faces (got {hard_rock_hits})");
        assert!(smooth_snow_hits >= 15, "must find smooth continuous alpine snowfields (got {smooth_snow_hits})");
        assert!(smooth_scree_or_lowland_hits >= 15);
    }

    #[test]
    fn forest_belt_canopy_patch_matches_wp070n_contract() {
        let seed = 202_604_u64;
        let bounds = BoundsXZ::from_meters(-900.0, -1200.0, -450.0, -750.0).expect("valid bounds");
        let patch = sample_ridge_canopy_patch(bounds, seed).expect("valid CanopyPatch");
        assert!(validate_canopy_patch(&patch).is_ok());
        assert!(
            patch.density > 0.15 && patch.density <= 0.92,
            "mid-distance foothill belt must carry continuous forest coverage (got {:.3})",
            patch.density
        );
        assert!(
            patch.canopy_height_m >= 5.0 && patch.canopy_height_m <= 14.5,
            "canopy height must match species scale (got {:.2} m)",
            patch.canopy_height_m
        );
        assert_ne!(patch.dominant_species, 0);

        // High alpine snow summit (> 500 m) must taper forest canopy strictly to 0.0
        let summit = sample_ridge_system(-290.0, -2960.0, seed);
        assert!(summit.elevation_m > 450.0);
        assert_eq!(summit.forest_canopy_coverage, 0.0);
        assert_eq!(summit.forest_canopy_height_m, 0.0);
    }

    #[test]
    fn w2_03_wilderness_basins_achieve_botw_vertical_relief_across_biomes() {
        use crate::relief::fixtures::sample_hydromill_pilot_site_plan;
        use crate::world_gen::evaluate_multi_noise_terrain;

        let plan = sample_hydromill_pilot_site_plan();
        let basins: &[(&str, f64, f64)] = &[
            ("alluvial_meadow_se", 3250.0, 620.0),
            ("eastmere_meadow", 6950.0, -1450.0),
            ("eastmere_woods", 7100.0, -3300.0),
            ("copper_uplands_canyon", -6600.0, -3450.0),
            ("windscar_steppe", -7100.0, -4750.0),
            ("white_horn_foothills", -3600.0, -7900.0),
            ("snow_divide_alpine", 1800.0, -5600.0),
            ("nw_basalt_basin", -7600.0, -7200.0),
        ];

        for seed in [20261221_u64, 202_604_u64, 42_u64] {
            let field = OrographyField::new(seed, plan.clone());
            for &(label, cx, cz) in basins {
                let mut oro_lo = f64::INFINITY;
                let mut oro_hi = f64::NEG_INFINITY;
                let mut rdg_lo = f64::INFINITY;
                let mut rdg_hi = f64::NEG_INFINITY;
                let mut mn_lo = f64::INFINITY;
                let mut mn_hi = f64::NEG_INFINITY;
                for dz in (-125..=125).step_by(25) {
                    for dx in (-125..=125).step_by(25) {
                        let x = cx + f64::from(dx);
                        let z = cz + f64::from(dz);
                        let ho = field.sample_base_elevation(x, z);
                        let hr = sample_ridge_system(x, z, seed).elevation_m;
                        let hm = f64::from(evaluate_multi_noise_terrain(seed, x, z).height_m);
                        assert!(ho.is_finite() && hr.is_finite() && hm.is_finite());
                        oro_lo = oro_lo.min(ho);
                        oro_hi = oro_hi.max(ho);
                        rdg_lo = rdg_lo.min(hr);
                        rdg_hi = rdg_hi.max(hr);
                        mn_lo = mn_lo.min(hm);
                        mn_hi = mn_hi.max(hm);
                    }
                }
                let oro_span = oro_hi - oro_lo;
                let rdg_span = rdg_hi - rdg_lo;
                let mn_span = mn_hi - mn_lo;
                if seed == 20261221 {
                    println!(
                        "W2_03_BASIN {label:24} oro_span={oro_span:5.2}m rdg_span={rdg_span:5.2}m mn_span={mn_span:5.2}m min_oro={oro_lo:5.2}m"
                    );
                }
                assert!(
                    oro_span >= 8.0,
                    "seed={seed} basin {label} OrographyField 250m span {oro_span:.2}m < 8.0m"
                );
                assert!(
                    rdg_span >= 8.0,
                    "seed={seed} basin {label} sample_ridge_system 250m span {rdg_span:.2}m < 8.0m"
                );
                assert!(
                    mn_span >= 8.0,
                    "seed={seed} basin {label} evaluate_multi_noise_terrain 250m span {mn_span:.2}m < 8.0m"
                );
                assert!(
                    oro_lo > 2.0,
                    "seed={seed} basin {label} OrographyField carved into sea level (oro_lo={oro_lo:.2}m)"
                );
                if !atlas::influence(cx, cz).belt_id.is_empty() {
                    assert!(
                        mn_lo > 2.0,
                        "seed={seed} belted basin {label} MultiNoise carved into sea level (mn_lo={mn_lo:.2}m)"
                    );
                }
            }
        }
    }

    #[test]
    fn w2_03_all_five_capitals_have_dramatic_framing_backdrops() {
        use crate::relief::fixtures::sample_hydromill_pilot_site_plan;
        use crate::world_gen::evaluate_multi_noise_terrain;

        let plan = sample_hydromill_pilot_site_plan();
        for seed in [20261221_u64, 202_604_u64] {
            let field = OrographyField::new(seed, plan.clone());
            for site in atlas::atlas().sites.iter().filter(|s| s.is_capital()) {
                let mut oro_max = f64::NEG_INFINITY;
                let mut rdg_max = f64::NEG_INFINITY;
                let mut mn_max = f64::NEG_INFINITY;
                for deg in (0..360).step_by(5) {
                    let (s, c) = f64::from(deg).to_radians().sin_cos();
                    for dist in (350..=1500).step_by(50) {
                        let d = f64::from(dist);
                        let x = site.x + c * d;
                        let z = site.z + s * d;
                        oro_max = oro_max.max(field.sample_base_elevation(x, z));
                        rdg_max = rdg_max.max(sample_ridge_system(x, z, seed).elevation_m);
                        mn_max = mn_max.max(f64::from(evaluate_multi_noise_terrain(seed, x, z).height_m));
                    }
                }
                let oro_gain = oro_max - site.elevation_m;
                let rdg_gain = rdg_max - site.elevation_m;
                let mn_gain = mn_max - site.elevation_m;
                if seed == 20261221 {
                    println!(
                        "W2_03_CAPITAL {:32} pad={:5.1}m oro_max={:6.1}m (+{:5.1}m) rdg_max={:6.1}m (+{:5.1}m) mn_max={:6.1}m (+{:5.1}m)",
                        site.id, site.elevation_m, oro_max, oro_gain, rdg_max, rdg_gain, mn_max, mn_gain
                    );
                }
                assert!(
                    oro_gain >= 90.0,
                    "seed={seed} capital {} OrographyField backdrop gain +{oro_gain:.1}m < +90.0m",
                    site.id
                );
                assert!(
                    rdg_gain >= 90.0,
                    "seed={seed} capital {} RidgeSystem backdrop gain +{rdg_gain:.1}m < +90.0m",
                    site.id
                );
                assert!(
                    mn_gain >= 90.0,
                    "seed={seed} capital {} MultiNoise backdrop gain +{mn_gain:.1}m < +90.0m",
                    site.id
                );
            }

            // Verify every dedicated framing spine around the 4 non-Greyharbor capitals resolves
            // its canonical peak ID, lithology, and dramatic uplift above its capital pad.
            let spine_checks: &[(&str, f64, f64, u16, LithologyId, f64, f64)] = &[
                ("dawncrest_vineyard", 3880.0, 200.0, PEAK_ID_DAWNCREST_VINEYARD_HILLS, LithologyId::Limestone, 18.0, 60.0),
                ("dawncrest_limestone_ridge", 5320.0, 720.0, PEAK_ID_DAWNCREST_LIMESTONE_RIDGE, LithologyId::Limestone, 18.0, 100.0),
                ("dawncrest_south_bluffs", 4180.0, 2000.0, PEAK_ID_DAWNCREST_SOUTH_BLUFFS, LithologyId::Limestone, 18.0, 75.0),
                ("whitebirch_emerald_ridge", 4520.0, -3040.0, PEAK_ID_WHITEBIRCH_EMERALD_RIDGE, LithologyId::Limestone, 52.0, 100.0),
                ("whitebirch_silverwood", 5560.0, -1680.0, PEAK_ID_WHITEBIRCH_SILVERWOOD_CREST, LithologyId::Granite, 52.0, 100.0),
                ("ironvein_terracotta_rim", -4080.0, -2490.0, PEAK_ID_IRONVEIN_TERRACOTTA_RIM, LithologyId::Sandstone, 128.0, 95.0),
                ("ironvein_basalt_rim", -5440.0, -1360.0, PEAK_ID_IRONVEIN_BASALT_RIM, LithologyId::Basalt, 128.0, 100.0),
                ("frostgate_west_spur", -2040.0, -5860.0, PEAK_ID_FROSTGATE_WEST_SPUR, LithologyId::Granite, 208.0, 140.0),
                ("frostgate_cordillera", 80.0, -6120.0, PEAK_ID_FROSTGATE_CORDILLERA, LithologyId::Granite, 208.0, 200.0),
            ];
            for &(label, x, z, expected_peak, expected_lith, pad_y, min_rise_m) in spine_checks {
                let r = sample_ridge_system(x, z, seed);
                let h_oro = field.sample_base_elevation(x, z);
                assert_eq!(
                    r.peak_silhouette_id, expected_peak,
                    "seed={seed} {label} expected peak_id={expected_peak}, got {}",
                    r.peak_silhouette_id
                );
                assert_eq!(
                    r.lithology, expected_lith,
                    "seed={seed} {label} expected lithology {:?}, got {:?}",
                    expected_lith, r.lithology
                );
                assert!(
                    r.elevation_m >= pad_y + min_rise_m && h_oro >= pad_y + min_rise_m,
                    "seed={seed} {label} crest too low: rdg={:.1}m oro={:.1}m (need >= {:.1}m)",
                    r.elevation_m, h_oro, pad_y + min_rise_m
                );
                if expected_peak == PEAK_ID_FROSTGATE_CORDILLERA {
                    assert!(
                        r.snow_coverage >= 0.45,
                        "seed={seed} Frostgate cordillera summit must carry snowpack (got {:.2})",
                        r.snow_coverage
                    );
                }
            }
        }
    }

    #[test]
    fn w2_03_zero_capital_pad_town_road_river_or_landform_regressions() {
        use crate::relief::fixtures::sample_hydromill_pilot_site_plan;
        use crate::world_gen::{evaluate_multi_noise_terrain, CapitalGradingField};

        let seed = 20261221_u64;
        let chart = atlas::atlas();
        let plan = sample_hydromill_pilot_site_plan();
        let prot = LandformProtection::from_world(chart, &[&plan]).expect("world protection");
        let field = OrographyField::new(seed, plan)
            .attach_world_landforms(&prot)
            .expect("attach world landforms");
        let lf = field.landforms().expect("landforms present");

        // 1. Landform density safely increased (>= 1.0/km2) with ZERO overlap into any capital,
        //    town, road, or river exclusion zone.
        let density_per_km2 = lf.instances().len() as f64 / chart.area_km2();
        println!(
            "W2_03_LANDFORMS count={} density={density_per_km2:.2}/km2",
            lf.instances().len()
        );
        assert!(
            lf.instances().len() >= 320 && density_per_km2 >= 1.0,
            "expected higher wilderness landform density (>= 320 / >= 1.0/km2), got {} ({density_per_km2:.2}/km2)",
            lf.instances().len()
        );
        for inst in lf.instances() {
            assert!(
                prot.conflict(inst).is_none(),
                "landform {} violated world protection: {:?}",
                inst.id(),
                prot.conflict(inst)
            );
            let [cx, cz] = inst.center_xz_m();
            let r = inst.diameter_m() * 0.5;
            for site in &chart.sites {
                let d = (cx - site.x).hypot(cz - site.z);
                let min_clear = site.radius_m + if site.is_capital() { 185.0 } else { 120.0 } + r;
                assert!(
                    d >= min_clear - 1e-6,
                    "landform {} encroached on {} (d={d:.1}m < {min_clear:.1}m)",
                    inst.id(),
                    site.id
                );
            }
            for route in chart.roads.iter().chain(&chart.rivers) {
                let d = route.distance_to(cx, cz);
                let min_clear = route.width_m * 0.5 + 48.0 + r;
                assert!(
                    d >= min_clear - 1e-6,
                    "landform {} encroached on route {} (d={d:.1}m < {min_clear:.1}m)",
                    inst.id(),
                    route.id
                );
            }
        }

        // 2. Zero capital/town pad elevation drift, zero poke-through, zero flooded pads!
        for site in chart.sites.iter().skip(1) {
            if site.has_rolling_terrain() {
                let (_, s, _) = atlas::sample(seed, site.x, site.z);
                assert!((f64::from(s.height_m) - site.elevation_m).abs() < 1e-5);
                assert!((field.sample_elevation_only(site.x, site.z) - site.elevation_m).abs() < 1e-5);
                continue;
            }
            // Probe center + 16 points across the entire pad disc (`0.5 R` and `0.92 R`).
            for &frac in &[0.0_f64, 0.50, 0.92] {
                let steps = if frac == 0.0 { 1 } else { 8 };
                for k in 0..steps {
                    let ang = std::f64::consts::TAU * (k as f64) / (steps as f64);
                    let x = site.x + ang.cos() * site.radius_m * frac;
                    let z = site.z + ang.sin() * site.radius_m * frac;
                    let inf = atlas::influence(x, z);
                    assert_eq!(inf.relief_immunity_mask(), 0.0, "{} pad immunity must be 0", site.id);
                    let h_oro = field.sample_elevation_only(x, z);
                    let h_rdg = sample_ridge_system(x, z, seed).elevation_m;
                    let s_mn = evaluate_multi_noise_terrain(seed, x, z);
                    assert!(
                        (h_oro - site.elevation_m).abs() < 1e-6,
                        "{} pad OrographyField drift at ({x:.1},{z:.1}): got {h_oro:.4}m vs {:.1}m",
                        site.id, site.elevation_m
                    );
                    assert!(
                        (h_rdg - site.elevation_m).abs() < 1e-6,
                        "{} pad RidgeSystem drift at ({x:.1},{z:.1}): got {h_rdg:.4}m vs {:.1}m",
                        site.id, site.elevation_m
                    );
                    assert!(
                        (f64::from(s_mn.height_m) - site.elevation_m).abs() < 1e-5,
                        "{} pad MultiNoise drift at ({x:.1},{z:.1}): got {:.4}m vs {:.1}m",
                        site.id, s_mn.height_m, site.elevation_m
                    );
                    assert!(
                        f64::from(s_mn.height_m) > f64::from(s_mn.water_surface_y_m) + 1.0 && s_mn.river_factor == 0.0,
                        "{} pad flooded at ({x:.1},{z:.1})",
                        site.id
                    );
                }
            }
        }

        // 3. Greyharbor 23 pilot capital masks: zero deck poke-through.
        let grading = CapitalGradingField::from_pilot_defaults();
        for m in grading.masks() {
            let cx = 0.5 * (m.min_x + m.max_x);
            let cz = 0.5 * (m.min_z + m.max_z);
            let s = evaluate_multi_noise_terrain(seed, cx, cz);
            let g = grading.grade_point(cx, cz, f64::from(s.height_m), 0.1, 0.5);
            let q = grading.apply_edits_and_quantize(cx, cz, &g, s.primary_biome, 0.1, &[]);
            assert!(
                f64::from(q) <= m.y + 0.001,
                "Greyharbor mask {} poked through deck ({q:.2}m > {:.2}m)",
                m.id, m.y
            );
        }

        // 4. All 7 surveyed postroads: zero terrain poke-through, dry, and grade < 0.20 in BOTH
        //    OrographyField (with landforms!) and evaluate_multi_noise_terrain.
        let mut road_samples = 0usize;
        for road in &chart.roads {
            for pair in road.points.windows(2) {
                let len = (pair[1][0] - pair[0][0]).hypot(pair[1][1] - pair[0][1]);
                let n = (len / 10.0).ceil().max(1.0) as usize;
                let step = len / (n as f64);
                let mut prev_oro: Option<f64> = None;
                let mut prev_mn: Option<f64> = None;
                for i in 0..=n {
                    let t = (i as f64) / (n as f64);
                    let x = pair[0][0] + (pair[1][0] - pair[0][0]) * t;
                    let z = pair[0][1] + (pair[1][1] - pair[0][1]) * t;
                    if x.abs() < 1340.0 && z > -3820.0 {
                        prev_oro = None;
                        prev_mn = None;
                        continue;
                    }
                    let inf = atlas::influence(x, z);
                    assert_eq!(inf.relief_immunity_mask(), 0.0, "road {} immunity != 0 at ({x:.1},{z:.1})", road.id);
                    let h_oro = field.sample_elevation_only(x, z);
                    let s_mn = evaluate_multi_noise_terrain(seed, x, z);
                    let h_mn = f64::from(s_mn.height_m);
                    assert!(
                        (h_oro - h_mn).abs() < 1e-4,
                        "road {} OrographyField ({h_oro:.3}m) diverged from MultiNoise ({h_mn:.3}m) at ({x:.1},{z:.1})",
                        road.id
                    );
                    assert!(
                        h_mn > f64::from(s_mn.water_surface_y_m) && s_mn.river_factor == 0.0,
                        "road {} flooded at ({x:.1},{z:.1})",
                        road.id
                    );
                    if let (Some(po), Some(pm)) = (prev_oro, prev_mn) {
                        assert!((h_oro - po).abs() / step < 0.20, "road {} oro grade violation", road.id);
                        assert!((h_mn - pm).abs() / step < 0.20, "road {} mn grade violation", road.id);
                    }
                    prev_oro = Some(h_oro);
                    prev_mn = Some(h_mn);
                    road_samples += 1;
                }
            }
        }
        assert!(road_samples >= 2000);

        // 5. Both surveyed rivers: monotonic descent to sea level, zero damming.
        for river in &chart.rivers {
            let mut last_water = f64::INFINITY;
            for pair in river.points.windows(2) {
                for t in [0.0, 0.25, 0.5, 0.75, 1.0] {
                    let x = pair[0][0] + (pair[1][0] - pair[0][0]) * t;
                    let z = pair[0][1] + (pair[1][1] - pair[0][1]) * t;
                    let (_, s, _) = atlas::sample(seed, x, z);
                    let h_oro = field.sample_elevation_only(x, z);
                    let w_y = f64::from(s.water_surface_y_m);
                    assert!(w_y <= last_water + 1e-5, "river {} water rose", river.id);
                    assert!((w_y - h_oro - 3.5).abs() < 1e-4, "river {} bed blocked at ({x:.1},{z:.1})", river.id);
                    last_water = w_y;
                }
            }
            assert!((last_water - 0.0).abs() < 1e-5);
        }
    }

    #[test]
    fn wp_perf_5_unified_worker_budget_and_bit_exact_nesting_guard() {
        // Default formula: clamp(available_parallelism - 2, 2, 6).
        assert_eq!(compute_worker_budget(1, None), 2);
        assert_eq!(compute_worker_budget(4, None), 2);
        assert_eq!(compute_worker_budget(6, None), 4);
        assert_eq!(compute_worker_budget(8, None), 6);
        assert_eq!(compute_worker_budget(12, None), 6);
        assert_eq!(compute_worker_budget(24, None), 6);

        // Positive SEED_MAX_WORKERS override respected and clamped safely.
        assert_eq!(compute_worker_budget(12, Some(1)), 1);
        assert_eq!(compute_worker_budget(12, Some(3)), 3);
        assert_eq!(compute_worker_budget(12, Some(8)), 8);
        assert_eq!(compute_worker_budget(12, Some(64)), ENV_MAX_WORKER_BUDGET);
        assert_eq!(compute_worker_budget(12, Some(0)), 6);

        // Combined pool caps stay <= max(budget, 4) for every budget in 1..=16,
        // and <= 6 on 12T RTX 4060 hosts (budget = 6).
        for budget in 1..=ENV_MAX_WORKER_BUDGET {
            let total_persistent = relief_pool_worker_cap(budget)
                + 1
                + chunk_jobs_worker_cap(budget)
                + habitat_pool_worker_cap(budget);
            assert!(
                total_persistent <= budget.max(4),
                "budget={budget} combined persistent worker cap exceeded ({total_persistent})"
            );
            assert!((1..=2).contains(&habitat_pool_worker_cap(budget)));
        }
        let budget_12t = compute_worker_budget(12, None);
        let total_persistent_12t = relief_pool_worker_cap(budget_12t)
            + 1
            + chunk_jobs_worker_cap(budget_12t)
            + habitat_pool_worker_cap(budget_12t);
        assert!(
            total_persistent_12t <= 6,
            "12T combined persistent worker cap must be <= 6 (got {total_persistent_12t})"
        );

        // Nesting guard collapses inner std::thread::scope fan-outs to 1 and restores on Drop.
        assert!(!is_on_worker_pool_thread());
        assert!(bounded_scope_workers(64) <= unified_worker_budget());
        {
            let _outer = WorkerPoolThreadGuard::enter();
            assert!(is_on_worker_pool_thread());
            assert_eq!(bounded_scope_workers(64), 1);
            {
                let _inner = WorkerPoolThreadGuard::enter();
                assert_eq!(bounded_scope_workers(64), 1);
            }
            assert!(is_on_worker_pool_thread());
        }
        assert!(!is_on_worker_pool_thread());

        // Bit-exactness: sample_macro_grid under WorkerPoolThreadGuard matches outer parallel & serial.
        let plan = crate::relief::fixtures::sample_hydromill_pilot_site_plan();
        let field = OrographyField::new(20261221, plan);
        let serial = field.sample_macro_grid(-352.0, -480.0, 1.0, 32, false);
        let outer_par = field.sample_macro_grid(-352.0, -480.0, 1.0, 32, true);
        let nested_par = {
            let _guard = WorkerPoolThreadGuard::enter();
            field.sample_macro_grid(-352.0, -480.0, 1.0, 32, true)
        };
        assert_eq!(serial.len(), outer_par.len());
        assert_eq!(serial.len(), nested_par.len());
        for i in 0..serial.len() {
            assert_eq!(serial[i].elevation.to_bits(), outer_par[i].elevation.to_bits());
            assert_eq!(serial[i].elevation.to_bits(), nested_par[i].elevation.to_bits());
            assert_eq!(serial[i].slope_2m.to_bits(), nested_par[i].slope_2m.to_bits());
            assert_eq!(serial[i].cliff_mask.to_bits(), nested_par[i].cliff_mask.to_bits());
        }
    }
}
