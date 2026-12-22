//! v0.5.0 Macro Orography Engine: two-stage domain-warped 5-octave Ridged Multifractal,
//! directional asymmetric `RidgeSpline` modulation, explicit 3-mode `CliffEdgeSpec`
//! transitions (`NaturalCliff`, `RetainingWall`, `WalkableBank`), geological fault steps,
//! `1.5–5.0 m` rock-bed strata terracing, lithology classification, and true multi-scale
//! (`2 m` / `6 m`) central-difference macro slopes (`WP-050-D`).
//!
//! Pure deterministic math: zero heap allocations per point query, Euclidean floor indexing
//! across negative coordinates and `x = 0` / `z = 0`, and zero chunk-boundary seams.

use std::f64::consts::SQRT_2;

#[path = "rock_formation.rs"]
pub mod rock_formation;

use crate::relief::composition_spec::{CompositionSpec, RockFormationSpec};
use crate::relief::types::{
    BoundaryMode, CliffEdgeSpec, CliffProfileSpec, LithologyId, MacroField, MacroSample,
    ProtectedGeometry, ReliefMaterialId, ReliefSitePlan, RidgeSpline, TaggedProtectedGeometry,
    point_to_polygon_distance_xz, point_to_segment_distance_2d,
};
use rock_formation::RockFormationField;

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
    points_xyz: &'static [[f64; 3]],
    flank_widths_m: [f64; 2],
    amplitude_m: f64,
    wavelength_m: f64,
    salt: u64,
}

/// Built-in northern alpine cordillera spines at `~2.5 km` and `~3.8 km` north of H1/H3.
/// Positioned to flank the Citadel (`L18`/`L20`) on the North-West, Due-North, and Far-East
/// while leaving a deliberate low contrast saddle behind `L18 (192, 180, -1144)` and
/// `L20 (544, 184, -1184)`.
const BUILTIN_ALPINE_SPINES: &[BuiltinAlpineSpine] = &[
    // 1. North-West Sovereign Peak Spine (~2.5 km NNW of H1/H3, azimuth ~-22 deg)
    BuiltinAlpineSpine {
        points_xyz: &[
            [-1780.0, 520.0, -2560.0],
            [-1300.0, 625.0, -2860.0],
            [-990.0, 450.0, -2760.0],
        ],
        flank_widths_m: [270.0, 440.0],
        amplitude_m: 565.0,
        wavelength_m: 620.0,
        salt: 0xb101_0001,
    },
    // 2. North Crown Main Peak Spine (~2.5 km due North of H1/H3, azimuth ~-2..+8 deg)
    BuiltinAlpineSpine {
        points_xyz: &[
            [-530.0, 540.0, -2910.0],
            [-290.0, 640.0, -2960.0],
            [90.0, 585.0, -3040.0],
        ],
        flank_widths_m: [265.0, 460.0],
        amplitude_m: 585.0,
        wavelength_m: 680.0,
        salt: 0xb101_0002,
    },
    // 3. East Alpine Flanking Massif (right of L20 Citadel saddle, azimuth ~+58..+68 deg)
    BuiltinAlpineSpine {
        points_xyz: &[
            [1880.0, 535.0, -2120.0],
            [2320.0, 610.0, -1840.0],
            [2760.0, 515.0, -1560.0],
        ],
        flank_widths_m: [320.0, 500.0],
        amplitude_m: 545.0,
        wavelength_m: 720.0,
        salt: 0xb101_0003,
    },
    // 4. Far Ring-3 Cordillera (~3.7-4.1 km north, multi-layered distant skyline crests)
    BuiltinAlpineSpine {
        points_xyz: &[
            [-2600.0, 760.0, -3720.0],
            [-1520.0, 845.0, -3960.0],
            [-680.0, 790.0, -4080.0],
            [220.0, 825.0, -4120.0],
        ],
        flank_widths_m: [500.0, 760.0],
        amplitude_m: 745.0,
        wavelength_m: 1220.0,
        salt: 0xb101_0004,
    },
    // 5. Far Ring-3 Eastern High Cordillera (beyond the East Flanking Massif)
    BuiltinAlpineSpine {
        points_xyz: &[
            [2480.0, 725.0, -3280.0],
            [3160.0, 820.0, -2820.0],
            [3720.0, 755.0, -2360.0],
        ],
        flank_widths_m: [520.0, 760.0],
        amplitude_m: 725.0,
        wavelength_m: 1280.0,
        salt: 0xb101_0005,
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

    /// Fast continuous elevation query (`H'(x, z)` in meters) without computing finite-difference
    /// slopes. Guaranteed bit-exact identical to `self.sample_macro(x, z).elevation`.
    #[inline]
    pub fn sample_elevation_only(&self, x: f64, z: f64) -> f64 {
        let (sx, sz) = sanitize_xz(x, z);
        eval_point_core(
            self.seed,
            sx,
            sz,
            &self.plan,
            Some(&self.ridge_bounds),
            Some(&self.cliff_bounds),
            self.rock_formations.as_ref(),
        )
        .elevation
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
        )
    }
}

impl MacroField for OrographyField {
    #[inline]
    fn sample_macro(&self, x: f64, z: f64) -> MacroSample {
        self.sample_macro_point(x, z)
    }
}

/// Authoritative v0.5.0 macro landform query (`WP-050-D`).
///
/// Produces bit-exact identical output to `OrographyField::new(seed, plan.clone()).sample_macro(x, z)`
/// with zero heap allocations and seamless cross-tile continuity across negative coordinates.
pub fn sample_macro(seed: u64, x: f64, z: f64, plan: &ReliefSitePlan) -> MacroSample {
    sample_macro_impl(seed, x, z, plan, None, None, None)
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
    sample_macro_impl(seed, x, z, plan, None, None, rock_formations)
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

fn sample_macro_impl(
    seed: u64,
    x: f64,
    z: f64,
    plan: &ReliefSitePlan,
    ridge_bounds: Option<&[[f64; 4]]>,
    cliff_bounds: Option<&[[f64; 4]]>,
    rock_formations: Option<&RockFormationField>,
) -> MacroSample {
    let (sx, sz) = sanitize_xz(x, z);
    let center = eval_point_core(
        seed,
        sx,
        sz,
        plan,
        ridge_bounds,
        cliff_bounds,
        rock_formations,
    );

    // True multi-scale central-difference macro slopes on the final stratified/graded surface:
    // - 2 m scale: (H'(x + 1, z) - H'(x - 1, z)) / 2.0
    // - 6 m scale: (H'(x + 3, z) - H'(x - 3, z)) / 6.0
    let h_e1 = eval_point_core(
        seed,
        sx + 1.0,
        sz,
        plan,
        ridge_bounds,
        cliff_bounds,
        rock_formations,
    )
    .elevation;
    let h_w1 = eval_point_core(
        seed,
        sx - 1.0,
        sz,
        plan,
        ridge_bounds,
        cliff_bounds,
        rock_formations,
    )
    .elevation;
    let h_s1 = eval_point_core(
        seed,
        sx,
        sz + 1.0,
        plan,
        ridge_bounds,
        cliff_bounds,
        rock_formations,
    )
    .elevation;
    let h_n1 = eval_point_core(
        seed,
        sx,
        sz - 1.0,
        plan,
        ridge_bounds,
        cliff_bounds,
        rock_formations,
    )
    .elevation;
    let gx_2m = (h_e1 - h_w1) * 0.5;
    let gz_2m = (h_s1 - h_n1) * 0.5;
    let slope_2m = (gx_2m * gx_2m + gz_2m * gz_2m).sqrt() as f32;

    let h_e3 = eval_point_core(
        seed,
        sx + 3.0,
        sz,
        plan,
        ridge_bounds,
        cliff_bounds,
        rock_formations,
    )
    .elevation;
    let h_w3 = eval_point_core(
        seed,
        sx - 3.0,
        sz,
        plan,
        ridge_bounds,
        cliff_bounds,
        rock_formations,
    )
    .elevation;
    let h_s3 = eval_point_core(
        seed,
        sx,
        sz + 3.0,
        plan,
        ridge_bounds,
        cliff_bounds,
        rock_formations,
    )
    .elevation;
    let h_n3 = eval_point_core(
        seed,
        sx,
        sz - 3.0,
        plan,
        ridge_bounds,
        cliff_bounds,
        rock_formations,
    )
    .elevation;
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
    let wetness = (center.wetness - drain).clamp(0.0, 1.0);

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

    // 4. Wilderness Forested Hills base (sharp ridged crests + eroded valleys, NOT sine hills).
    let north_cont = smootherstep_f64(-260.0, -2400.0, z);
    let wild_valley_base = 8.0 + 28.0 * north_cont + 14.0 * cont_n;
    let wild_ridge_lift = (36.0 + 54.0 * north_cont) * r_hills.powf(1.20)
        + 16.0 * (r_coast - 0.32)
        + 7.0 * (r_gorge - 0.35);
    let sea_bed_h = -8.5 - smootherstep_f64(-120.0, 900.0, z) * 11.0 + cont_n * 2.5;

    let mut h = (wild_valley_base + wild_ridge_lift) * land_w + sea_bed_h * south_sea_w;
    let mut ridge_weight = (r_hills * 0.65 + r_coast * 0.35) * land_w;
    let mut cliff_mask = 0.08_f64 * land_w;
    let mut fault_offset = 0.0_f64;
    let mut strata_strength = 0.12_f64;
    let mut boundary_mode = BoundaryMode::WalkableBank;
    let mut explicit_boundary_locked = false;

    // Default geological lithology from regional rock bands & altitude.
    let mut lithology = classify_base_lithology(h, lith_n, r_gorge, land_w);

    // 5. Flanking East/West Sea-Cliff Headlands framing Harbor Bay outside the city.
    let flank_west = (1.0 - smootherstep_f64(130.0, 420.0, (x + 920.0).abs()))
        * (1.0 - smootherstep_f64(110.0, 340.0, (z + 220.0).abs()));
    let flank_east = (1.0 - smootherstep_f64(130.0, 420.0, (x - 900.0).abs()))
        * (1.0 - smootherstep_f64(110.0, 340.0, (z + 230.0).abs()));
    let outer_headland_w = flank_west.max(flank_east);
    if outer_headland_w > 1e-4 {
        h += outer_headland_w * (22.0 + 34.0 * r_coast);
        cliff_mask = cliff_mask.max(outer_headland_w * 0.72);
        strata_strength = strata_strength.max(outer_headland_w * 0.70);
        if outer_headland_w > 0.35 {
            lithology = LithologyId::Basalt;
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
        for spine in BUILTIN_ALPINE_SPINES {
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
            // Exact Spec Section 3.1.B formula: A(s) * exp(-(d/W)^2) * (0.55 + 0.45 * R)
            let crest = spine.amplitude_m * y_ratio * gauss * (0.55 + 0.45 * local_r);
            // Smooth max keeps intersecting ranges crisp without double-stacking peaks
            spine_h = smooth_max(spine_h, crest, 48.0);
            spine_env_max = spine_env_max.max(gauss);
        }

        // Glacial cirque sculpting & eroded alpine valleys between peaks (sharpens >= 4 deg prominence!)
        let cirque_carve = (1.0 - r_cirque).powf(1.65) * 115.0 * (1.0 - 0.55 * spine_env_max);
        let secondary_arete = r_cirque * 55.0 * spine_env_max;
        let background_cordillera =
            alpine_zone * (45.0 + 145.0 * r_alpine.powf(1.45) + 35.0 * r_cirque);

        let raw_alpine_lift = (spine_h + secondary_arete - cirque_carve)
            .max(background_cordillera * 0.55)
            .max(0.0)
            * alpine_zone;

        // Deliberate Citadel Backdrop Saddle / Contrast Gap behind L18 (192, 180, -1144)
        // and L20 (544, 184, -1184) so the twin spires silhouette cleanly against open sky.
        let saddle_mask = citadel_contrast_saddle_mask(x, z);
        let attenuated_lift = raw_alpine_lift * (1.0 - saddle_mask * 0.84);

        // In the saddle itself, softly pull high base ground into a misty ~140-210 m glacial pass
        if saddle_mask > 1e-4 {
            let saddle_floor = 135.0 + 48.0 * r_hills + 18.0 * r_cirque;
            let pull = saddle_mask * alpine_zone * 0.78;
            h = h * (1.0 - pull) + saddle_floor * pull;
        }

        h += attenuated_lift;
        alpine_uplift_applied = attenuated_lift;

        let alpine_ridge = (spine_env_max * (0.5 + 0.5 * r_alpine) * (1.0 - saddle_mask * 0.65))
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
        let h_ridge = amp_s * gauss * (0.55 + 0.45 * r_local);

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
    let dip_noise = grad_noise_2d(seed, x, z, 340.0, SALT_STRATA_DIP);
    let base_tilt_m = 0.028 * x + 0.018 * z + 5.5 * dip_noise - fault_offset;
    let bed_thickness_m = f64::from(lithology.default_strata_thickness_m());

    let raw_alpha_cliff = match boundary_mode {
        BoundaryMode::NaturalCliff => (0.65 + 0.15 * strata_strength).clamp(0.65, 0.80),
        BoundaryMode::RetainingWall => 0.0,
        BoundaryMode::WalkableBank => (cliff_mask * 0.55).clamp(0.0, 0.15),
    };
    let alpha_cliff = raw_alpha_cliff * (1.0 - protect_damp);

    let (h_v05_stratified, v05_strata_phase) =
        strata_terrace(h, base_tilt_m, bed_thickness_m, alpha_cliff);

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
    let climate_wet = (0.34 + 0.26 * humid_n) * (1.0 - smootherstep_f64(180.0, 480.0, h_stratified));
    let wetness = coastal_wet
        .max(west_gorge_wetness)
        .max(outlet_wet)
        .max(climate_wet)
        .clamp(0.0, 1.0) as f32;

    CoreEval {
        elevation: h_stratified,
        ridge_weight: ridge_weight.clamp(0.0, 1.0) as f32,
        cliff_mask: cliff_mask.clamp(0.0, 1.0) as f32,
        lithology,
        fault_offset: fault_offset as f32,
        strata_phase,
        wetness,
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
/// `L18 (192, 180, -1144)` and `L20 (544, 184, -1184)` as viewed from `H1 (-324, 34, -468)`
/// and `H3 (-285, 41.62, -555)`.
fn citadel_contrast_saddle_mask(x: f64, z: f64) -> f64 {
    // Ray origin anchored midway between H1 and H3.
    let ox = -304.0;
    let oz = -512.0;
    let dx = x - ox;
    let dz = z - oz;
    // Only behind Citadel (north of z = -1250)
    if dz >= -700.0 {
        return 0.0;
    }
    let dist = (dx * dx + dz * dz).sqrt();
    if dist < 950.0 {
        return 0.0;
    }
    // Azimuth east of true North (-Z): atan2(+dx, -dz) in degrees.
    // L18 lies at ~+38 deg; L20 lies at ~+51 deg.
    let az_deg = dx.atan2(-dz).to_degrees();
    let az_mask = smootherstep_f64(24.0, 34.0, az_deg) * (1.0 - smootherstep_f64(54.0, 64.0, az_deg));
    let dist_mask = smootherstep_f64(1150.0, 1550.0, dist);
    (az_mask * dist_mask).clamp(0.0, 1.0)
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
