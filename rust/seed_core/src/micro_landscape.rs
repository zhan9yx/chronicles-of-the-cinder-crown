//! Deterministic Procedural Micro-Landscape & Causal Scenic Diorama World-Gen Engine.
//!
//! Bridges Doc 14 (`LandformRecipe` 1:1 world-scale terrain stamps + real catalog prop anchors +
//! runtime `fluidSource` lips) with causal geography placement (`RoadsideAndScenicArchitecture3D`
//! & `src/world/wonders/`) and a Real-Catalog Biome Scatter Planner.
//!
//! Core guarantees:
//! - 100% deterministic across seeds via `SeedRng` and canonical `compute_deterministic_hash128`.
//! - Strict Capital mask avoidance (zero circle-vs-AABB overlap with any `CapitalMaskRect`).
//! - Zero overlap between placed dioramas (minimum breathing spacing enforced).
//! - Dry watertight plunge basins & troughs with explicit `fluid_sources[]` (never static water).
//! - Pure-data `LandformRecipe` + `MicroLandscapeInstance` + F5/F9 canonical JSON serialization.

use crate::rng::{SeedRng, compute_deterministic_hash128};
use serde::{Deserialize, Serialize};
use std::collections::{BTreeMap, BTreeSet};
use std::f64::consts::{PI, TAU};

/// Canonical sea level datum in meters (matches `capital_site_plan.json` and `SeedTerrainStreamer`).
pub const SEA_LEVEL_M: f32 = 0.0;

/// Default minimum clearance margin (meters) outside every Capital mask rectangle.
pub const DEFAULT_CAPITAL_CLEARANCE_M: f32 = 14.0;

/// Default minimum spacing (meters) between outer edges of two dioramas.
pub const DEFAULT_INTER_DIORAMA_GAP_M: f32 = 24.0;

/// Schema version for deterministic micro-landscape save snapshots (F5/F9).
pub const MICRO_LANDSCAPE_SCHEMA_VERSION: u32 = 1;

// Canonical semantic material IDs aligned with `docs/architecture_research/semantic_material_table.json`.
pub const SEMANTIC_MAT_UNKNOWN_SOLID: u16 = 1;
pub const SEMANTIC_MAT_STONE: u16 = 2;
pub const SEMANTIC_MAT_ASHLAR: u16 = 3;
pub const SEMANTIC_MAT_TIMBER: u16 = 5;
pub const SEMANTIC_MAT_EMISSIVE_RUNE: u16 = 18;
pub const SEMANTIC_MAT_FOLIAGE: u16 = 22;
pub const SEMANTIC_MAT_SOIL: u16 = 23;
pub const SEMANTIC_MAT_SAND: u16 = 24;

// Continuous procedural terrain biome codes matching `SeedWorldGenNode` & `SeedTerrainStreamer`.
pub const TERRAIN_BIOME_EMERALD_MEADOW: u8 = 0;
pub const TERRAIN_BIOME_PINE_HIGHLAND: u8 = 1;
pub const TERRAIN_BIOME_REDSAND_RIDGE: u8 = 2;
pub const TERRAIN_BIOME_RIVER_GORGE: u8 = 3;
pub const TERRAIN_BIOME_COASTAL_CLIFFS: u8 = 4;

/// Real catalog asset IDs guaranteed present in exported `.glb` bundles (`catalog` / `m1_samples`),
/// combining the 12 baseline M1 sample IDs (for bare CI parity) with the canonical sculpted
/// `biome_wonder` micro-diorama assets across all world biomes.
pub const REAL_CATALOG_DIORAMA_IDS: &[&str] = &[
    // Baseline M1 sample assets (always present in godot/assets/m1_samples)
    "c9_blp_fountain_atrium_courtyard",
    "c10_run_vine_broken_belfry",
    "c6_homeland_human_postroad_stable",
    "c9_blp_windmill_granary_estate",
    "c4_ca_furn_basalt_quenching_oil_trough",
    "c5_furn_inn_copper_washbasin_mirror_vanity",
    "c1_furn_oak_abacus_shop_counter",
    "c1_furn_clockwork_alchemical_workbench",
    "c9_wpn_dawn_giltridge_longsword",
    "c2_wep_copperanvil_runic_warhammer",
    "cfam_wolf_grey_pack",
    "cfam_goblin_camp_scavenger",
    // Sculpted biome_wonder micro-diorama hero & companion assets (godot/assets/catalog)
    "c10_run_half_sunken_stone_gate",
    "c8_lnd_vine_hermit_grotto",
    "c9_clu_overturned_gilded_coach",
    "c10_run_abandoned_minecart_track",
    "c6_lab_broken_bridge_springpad",
    "c10_cst_stranded_whalebone_dune",
    "c10_cst_stepped_brine_saltpan",
    "c9_clu_century_fragrant_orchard",
    "c8_lnd_lightning_hollow_camphor",
    "c10_run_ancient_aqueduct_pier",
    "c10_run_mossy_sacred_altar",
    "c5_bio_roadside_moss_cairn_wayshrine",
    "c10_run_broken_pillar_colonnade",
    "c10_run_fallen_sword_obelisk",
    "c10_run_giant_sundial_monolith_arc",
    "c8_lnd_basalt_pillar_cluster",
    "c10_dsv_basalt_hex_column_cluster",
    "c10_alp_ridge_lightning_pine",
    "c10_alp_icicle_snag_old_fir",
    "c10_alp_icicle_draped_pillar",
    "c1_biome_greyharbor_tidal_coral_arch",
    "c10_cst_driftwood_plank_jetty",
    "c10_cst_fishing_net_dryrack",
    "c8_lnd_boulder_windbreak_hollow",
    "c8_lnd_woodland_hunter_lean_to",
    "c9_clu_snapped_banner_camp",
    "c9_clu_snuffed_stone_lanterns",
    "c8_lnd_moss_stone_colossus",
    "c8_lnd_rotted_dam_waterwheel",
    "c5_bio_dry_stone_lichen_field_wall",
    "c5_bio_harvest_golden_haystack_fork",
    "c5_bio_split_rail_pasture_timber_fence",
    "c5_bio_rutted_cobble_verge_milestone",
    "c9_clu_arrow_riddled_signpost",
    "c9_clu_triple_locked_iron_chest",
    "c9_clu_severed_bridge_satchel",
    "c10_run_forester_antler_shrine",
    "c10_run_spring_bamboo_water_basin",
    "c10_run_traveler_prayer_cairn",
    "c10_cst_burlap_salt_barrow",
    "c10_cst_wooden_saltrake_rack",
    "c10_cst_whitesand_conch_bank",
    "c10_cst_swaying_seareed_clump",
    "c10_cst_dune_marram_tuft",
    // Verified shrine waystone, lantern & ore vein interactable fixture GLBs (P1-3)
    "c6_homeland_elf_moss_waystone",
    "c10_rdw_night_guide_stone_lantern",
    "c10_dsv_hematite_vein_outcrop",
    "mc_node_copper_ore_vein",
    // Temperate forest canopy & understory assets framing forest_sunken_stone_gate
    "c10_bir_broadleaf_wood_fern_clump",
    "c10_bir_fiddlehead_plume_fern",
    "c10_bir_bluebell_meadow_tuft",
    "c10_bir_forest_floor_moss_boulder",
    "c10_bir_mossy_fallen_birch_log",
    "c10_bir_hazelnut_broadleaf_shrub",
    "c10_bir_woodshade_honeysuckle_bush",
    "c10_bir_fungi_rotting_wood_stump",
    "c10_bir_mossy_old_beech_tree",
    "c10_bir_tiered_canopy_ancient_oak",
    "c10_bir_buttress_giant_whitebirch",
    "c10_bir_twin_trunk_silverbirch",
    "c10_bir_vine_draped_ancient_elm",
    "c10_bir_towering_silver_poplar",
    "c10_bir_verdant_tulip_poplar",
    "c10_bir_whitebirch_sapling_thicket",
];

/// Pure-data specification for a world-integrated sculpted biome micro-diorama template.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct ScenicBiomeDioramaSpec {
    pub id: String,
    pub archetype: DioramaArchetype,
    pub hero_asset_id: String,
    pub fallback_asset_id: String,
    pub companion_asset_ids: Vec<String>,
    pub host_biomes: Vec<String>,
    pub pad_radius_m: f32,
    pub outer_radius_m: f32,
    pub roadside_affinity: bool,
    pub coastal_only: bool,
}

/// Circular world exclusion zone (settlements, monster lairs, existing dioramas).
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct ExclusionCircle {
    pub id: String,
    pub center_xz: [f32; 2],
    pub radius_m: f32,
}

/// Linear world corridor exclusion (trunk roads, river channels).
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct ExclusionSegment {
    pub id: String,
    pub a_xz: [f32; 2],
    pub b_xz: [f32; 2],
    pub half_width_m: f32,
}

/// Conformal micro-voxel terrain-apron sample aligned with live terrain relief.
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct ConformalApronSample {
    pub inside: bool,
    pub apron_y_m: f32,
    pub pad_weight: f32,
    pub outer_tuck_m: f32,
}

/// Canonical 8 causal micro-landscape / scenic diorama archetypes.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum DioramaArchetype {
    WaterfallPlungeGorge,
    AncientAqueductRuinCrossing,
    WaysideShrineGrove,
    CrystalBasaltOutcrop,
    CoastalSeaArchCove,
    ShepherdTerracedHollow,
    SunkenWaystoneRing,
    BanditWatchCrag,
}

impl DioramaArchetype {
    pub const ALL: [DioramaArchetype; 8] = [
        Self::WaterfallPlungeGorge,
        Self::AncientAqueductRuinCrossing,
        Self::WaysideShrineGrove,
        Self::CrystalBasaltOutcrop,
        Self::CoastalSeaArchCove,
        Self::ShepherdTerracedHollow,
        Self::SunkenWaystoneRing,
        Self::BanditWatchCrag,
    ];

    pub const fn as_str(self) -> &'static str {
        match self {
            Self::WaterfallPlungeGorge => "waterfall_plunge_gorge",
            Self::AncientAqueductRuinCrossing => "ancient_aqueduct_ruin_crossing",
            Self::WaysideShrineGrove => "wayside_shrine_grove",
            Self::CrystalBasaltOutcrop => "crystal_basalt_outcrop",
            Self::CoastalSeaArchCove => "coastal_sea_arch_cove",
            Self::ShepherdTerracedHollow => "shepherd_terraced_hollow",
            Self::SunkenWaystoneRing => "sunken_waystone_ring",
            Self::BanditWatchCrag => "bandit_watch_crag",
        }
    }

    pub fn from_str_id(raw: &str) -> Option<Self> {
        match raw.trim() {
            "waterfall_plunge_gorge" => Some(Self::WaterfallPlungeGorge),
            "ancient_aqueduct_ruin_crossing" => Some(Self::AncientAqueductRuinCrossing),
            "wayside_shrine_grove" => Some(Self::WaysideShrineGrove),
            "crystal_basalt_outcrop" => Some(Self::CrystalBasaltOutcrop),
            "coastal_sea_arch_cove" => Some(Self::CoastalSeaArchCove),
            "shepherd_terraced_hollow" => Some(Self::ShepherdTerracedHollow),
            "sunken_waystone_ring" => Some(Self::SunkenWaystoneRing),
            "bandit_watch_crag" => Some(Self::BanditWatchCrag),
            _ => None,
        }
    }

    pub const fn display_name_zh(self) -> &'static str {
        match self {
            Self::WaterfallPlungeGorge => "飞瀑深潭峡谷",
            Self::AncientAqueductRuinCrossing => "古引水渠断拱跨谷",
            Self::WaysideShrineGrove => "道旁石龛古树林",
            Self::CrystalBasaltOutcrop => "玄武岩晶簇露头",
            Self::CoastalSeaArchCove => "白鸥海蚀拱门湾",
            Self::ShepherdTerracedHollow => "牧羊人石垣梯洼",
            Self::SunkenWaystoneRing => "沉没青苔界碑环",
            Self::BanditWatchCrag => "匪徒峭壁瞭望崖",
        }
    }
}

/// Axis-aligned exclusion rectangle for Capital terraces and urban decks.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct CapitalMaskRect {
    pub id: String,
    pub min_x: f32,
    pub max_x: f32,
    pub min_z: f32,
    pub max_z: f32,
    pub y: f32,
}

impl CapitalMaskRect {
    pub fn new(id: impl Into<String>, x0: f32, x1: f32, z0: f32, z1: f32, y: f32) -> Self {
        Self {
            id: id.into(),
            min_x: x0.min(x1),
            max_x: x0.max(x1),
            min_z: z0.min(z1),
            max_z: z0.max(z1),
            y,
        }
    }

    /// Returns true if a circle centered at `(wx, wz)` with `radius_m` overlaps or touches this rect.
    pub fn overlaps_circle(&self, wx: f32, wz: f32, radius_m: f32) -> bool {
        let clamped_x = wx.clamp(self.min_x, self.max_x);
        let clamped_z = wz.clamp(self.min_z, self.max_z);
        let dx = wx - clamped_x;
        let dz = wz - clamped_z;
        let r = radius_m.max(0.0);
        (dx * dx + dz * dz) <= (r * r)
    }

    /// Distance from `(wx, wz)` to the nearest point on this rectangle (0.0 when inside).
    pub fn distance_to_point(&self, wx: f32, wz: f32) -> f32 {
        let dx = if wx < self.min_x {
            self.min_x - wx
        } else if wx > self.max_x {
            wx - self.max_x
        } else {
            0.0
        };
        let dz = if wz < self.min_z {
            self.min_z - wz
        } else if wz > self.max_z {
            wz - self.max_z
        } else {
            0.0
        };
        (dx * dx + dz * dz).sqrt()
    }
}

/// Operation performed by a single terrain stamp primitive.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum StampOp {
    Add,
    Carve,
    FlattenTo,
    TerraceStep,
    BasinCarve,
}

impl StampOp {
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::Add => "add",
            Self::Carve => "carve",
            Self::FlattenTo => "flatten_to",
            Self::TerraceStep => "terrace_step",
            Self::BasinCarve => "basin_carve",
        }
    }
}

/// Implicit 2D shape footprint of a terrain stamp primitive.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum StampShape {
    Ellipse,
    Crescent,
    Channel,
    HexCluster,
    Ring,
    Ledge,
    Amphitheater,
}

impl StampShape {
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::Ellipse => "ellipse",
            Self::Crescent => "crescent",
            Self::Channel => "channel",
            Self::HexCluster => "hex_cluster",
            Self::Ring => "ring",
            Self::Ledge => "ledge",
            Self::Amphitheater => "amphitheater",
        }
    }
}

/// Individual SDF/elevation & material stamp primitive inside a `TerrainStamp`.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct StampPrimitive {
    pub op: StampOp,
    pub shape: StampShape,
    pub local_offset_xz: [f32; 2],
    pub half_extents_xz: [f32; 2],
    pub amplitude_m: f32,
    pub target_rel_y_m: f32,
    pub step_height_m: f32,
    pub semantic_material_id: u16,
    pub material_key: String,
    pub is_dry_basin: bool,
}

/// Composite terrain elevation & surface material modifier hugging a placed diorama seamlessly.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct TerrainStamp {
    pub center_xz: [f32; 2],
    pub base_y: f32,
    pub yaw: f32,
    pub inner_radius_m: f32,
    pub outer_radius_m: f32,
    pub blend_feather_m: f32,
    pub ops: Vec<StampPrimitive>,
}

/// Evaluated terrain height delta and semantic material override at a single world `(x, z)` sample.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct TerrainDeltaSample {
    pub has_stamp: bool,
    pub delta_y_m: f32,
    pub flatten_weight: f32,
    pub flatten_target_y_m: f32,
    pub blend_weight: f32,
    pub semantic_material_id: u16,
    pub material_key: String,
    pub diorama_id: String,
    pub archetype: String,
    pub is_dry_basin: bool,
}

impl Default for TerrainDeltaSample {
    fn default() -> Self {
        Self {
            has_stamp: false,
            delta_y_m: 0.0,
            flatten_weight: 0.0,
            flatten_target_y_m: 0.0,
            blend_weight: 0.0,
            semantic_material_id: 0,
            material_key: String::new(),
            diorama_id: String::new(),
            archetype: String::new(),
            is_dry_basin: false,
        }
    }
}

impl TerrainStamp {
    /// Pure world-coordinate evaluation with cubic smoothstep edge feathering so chunk seams
    /// have exact 0 discontinuity at `outer_radius_m`.
    pub fn evaluate_at(&self, wx: f32, wz: f32, diorama_id: &str, archetype: &str) -> TerrainDeltaSample {
        let dx = wx - self.center_xz[0];
        let dz = wz - self.center_xz[1];
        let dist_sq = dx * dx + dz * dz;
        let outer = self.outer_radius_m.max(1.0);
        if dist_sq >= outer * outer {
            return TerrainDeltaSample::default();
        }

        let dist = dist_sq.sqrt();
        let inner = self.inner_radius_m.clamp(0.5, outer);
        let radial_fade = if dist <= inner {
            1.0_f32
        } else {
            1.0_f32 - smootherstep_f32(inner, outer, dist)
        };
        if radial_fade <= 1e-5 {
            return TerrainDeltaSample::default();
        }

        // Rotate world delta into Godot right-handed Y-up diorama-local (u = right, v = forward)
        // coordinates matching `Transform3D(Basis(Vector3.UP, yaw), world_pos)` inverse.
        let cos_y = self.yaw.cos();
        let sin_y = self.yaw.sin();
        let u = dx * cos_y - dz * sin_y;
        let v = dx * sin_y + dz * cos_y;

        let mut delta_y = 0.0_f32;
        let mut flatten_w = 0.0_f32;
        let mut flatten_target = self.base_y;
        let mut best_mat_weight = 0.0_f32;
        let mut best_mat_id = 0_u16;
        let mut best_mat_key = String::new();
        let mut is_dry_basin = false;

        for prim in &self.ops {
            let lu = u - prim.local_offset_xz[0];
            let lv = v - prim.local_offset_xz[1];
            let rx = prim.half_extents_xz[0].max(0.5);
            let rz = prim.half_extents_xz[1].max(0.5);

            let shape_w = evaluate_shape_weight(prim.shape, lu, lv, rx, rz);
            if shape_w <= 1e-4 {
                continue;
            }
            let eff_w = (shape_w * radial_fade).clamp(0.0, 1.0);

            match prim.op {
                StampOp::Add => {
                    delta_y += prim.amplitude_m * eff_w;
                }
                StampOp::Carve => {
                    delta_y -= prim.amplitude_m.abs() * eff_w;
                }
                StampOp::BasinCarve => {
                    delta_y -= prim.amplitude_m.abs() * eff_w;
                    let t_y = self.base_y + prim.target_rel_y_m;
                    if eff_w > flatten_w {
                        flatten_w = eff_w * 0.85;
                        flatten_target = t_y;
                    }
                    if prim.is_dry_basin && shape_w >= 0.35 {
                        is_dry_basin = true;
                    }
                }
                StampOp::FlattenTo => {
                    let t_y = self.base_y + prim.target_rel_y_m;
                    if eff_w > flatten_w {
                        flatten_w = eff_w;
                        flatten_target = t_y;
                    }
                }
                StampOp::TerraceStep => {
                    let raw_h = prim.amplitude_m * shape_w;
                    let step = prim.step_height_m.max(0.25);
                    let stepped = (raw_h / step).round() * step;
                    delta_y += stepped * radial_fade;
                }
            }

            if eff_w > best_mat_weight {
                best_mat_weight = eff_w;
                best_mat_id = prim.semantic_material_id;
                best_mat_key = prim.material_key.clone();
            }
        }

        if best_mat_weight <= 1e-4 && delta_y.abs() <= 1e-4 && flatten_w <= 1e-4 {
            return TerrainDeltaSample::default();
        }

        TerrainDeltaSample {
            has_stamp: true,
            delta_y_m: delta_y,
            flatten_weight: flatten_w.clamp(0.0, 1.0),
            flatten_target_y_m: flatten_target,
            blend_weight: radial_fade.clamp(0.0, 1.0),
            semantic_material_id: best_mat_id,
            material_key: best_mat_key,
            diorama_id: diorama_id.to_string(),
            archetype: archetype.to_string(),
            is_dry_basin,
        }
    }
}

/// Real catalog `.glb` prop anchor placed inside a diorama's local coordinate frame.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct PropAnchor {
    pub anchor_id: String,
    pub asset_id: String,
    pub role: String,
    pub local_pos: [f32; 3],
    pub local_yaw: f32,
    pub scale: f32,
    pub as_creature: bool,
    pub interact_kind: Option<String>,
    pub interact_label: String,
    pub interact_hint: String,
}

/// Runtime dynamic fluid emitter lip feeding dry carved basins/troughs (never static water).
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct DioramaFluidSource {
    pub source_id: String,
    pub fluid_kind: String,
    pub local_pos: [f32; 3],
    pub flow_dir: [f32; 3],
    pub flow_rate_lps: f32,
    pub basin_capacity_l: f32,
}

/// Interactive gameplay anchor inside a diorama (shrine, relic chest, ore vein, campfire, basin).
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct DioramaInteractableAnchor {
    pub anchor_id: String,
    pub kind: String,
    pub label_zh: String,
    pub hint_zh: String,
    pub local_pos: [f32; 3],
    pub radius_m: f32,
    pub default_state: String,
}

/// Pure-data 1:1 world-scale landform recipe (aligned with Doc 14 Section A4.1).
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct LandformRecipe {
    pub id: String,
    pub archetype: DioramaArchetype,
    pub preview_asset_id: String,
    pub display_name_zh: String,
    pub host_biomes: Vec<String>,
    pub footprint_m: [f32; 2],
    pub min_spacing_m: f32,
    pub preferred_elevation_m: [f32; 2],
    pub slope_range: [f32; 2],
    pub water_affinity: f32,
    pub stamps: Vec<StampPrimitive>,
    pub prop_anchors: Vec<PropAnchor>,
    pub fluid_sources: Vec<DioramaFluidSource>,
    pub interactables: Vec<DioramaInteractableAnchor>,
    pub ecology_spawn_tags: Vec<String>,
}

/// Concrete world-placed instance of a causal micro-landscape diorama.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct MicroLandscapeInstance {
    pub id: String,
    pub archetype: DioramaArchetype,
    pub recipe_id: String,
    pub preview_asset_id: String,
    pub display_name_zh: String,
    pub biome: String,
    pub world_pos: [f32; 3],
    pub yaw: f32,
    pub radius_m: f32,
    pub terrain_stamp: TerrainStamp,
    pub prop_anchors: Vec<PropAnchor>,
    pub fluid_sources: Vec<DioramaFluidSource>,
    pub interactables: Vec<DioramaInteractableAnchor>,
    pub ecology_spawn_tags: Vec<String>,
    pub causal_score: f32,
    pub local_seed: u64,
}

/// Category of deterministic real-catalog biome scatter item.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum ScatterKind {
    BoulderCluster,
    RuinFragment,
    CampProp,
    WildflowerPatch,
    LandmarkTree,
    MineralVein,
}

impl ScatterKind {
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::BoulderCluster => "boulder_cluster",
            Self::RuinFragment => "ruin_fragment",
            Self::CampProp => "camp_prop",
            Self::WildflowerPatch => "wildflower_patch",
            Self::LandmarkTree => "landmark_tree",
            Self::MineralVein => "mineral_vein",
        }
    }
}

/// Deterministic biome-aware scatter placement replacing hardcoded 2-4-box colored cubes.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct BiomeScatterItem {
    pub id: String,
    pub kind: ScatterKind,
    pub biome: String,
    pub asset_id: String,
    pub has_real_glb: bool,
    pub world_pos: [f32; 3],
    pub yaw: f32,
    pub scale: f32,
    pub semantic_material_id: u16,
    pub tint_rgb: [f32; 3],
}

/// Continuous procedural terrain sample matching `SeedWorldGenNode` & `SeedTerrainStreamer`.
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct TerrainSample {
    pub height_m: f32,
    pub biome_code: u8,
    pub slope_ratio: f32,
    pub downhill_xz: [f32; 2],
    pub river_channel_w: f32,
    pub coast_band_w: f32,
}

/// Saved interaction state for F5/F9 persistence.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct AnchorInteractionRecord {
    pub diorama_id: String,
    pub anchor_id: String,
    pub state_key: String,
    pub interaction_count: u32,
}

/// Complete serializable snapshot of generated micro-landscapes, scatter, and interaction states.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct MicroLandscapeSnapshot {
    pub schema_version: u32,
    pub world_seed: u64,
    pub center_xz: [f32; 2],
    pub radius_m: f32,
    pub capital_rects: Vec<CapitalMaskRect>,
    pub instances: Vec<MicroLandscapeInstance>,
    pub scatter_items: Vec<BiomeScatterItem>,
    pub interactions: BTreeMap<String, AnchorInteractionRecord>,
    pub state_digest: String,
}

/// Stateful deterministic generator & terrain stamp query engine.
#[derive(Debug, Clone, Default)]
pub struct MicroLandscapeEngine {
    pub world_seed: u64,
    pub center_xz: [f32; 2],
    pub radius_m: f32,
    pub capital_rects: Vec<CapitalMaskRect>,
    pub instances: Vec<MicroLandscapeInstance>,
    pub scatter_items: Vec<BiomeScatterItem>,
    pub interactions: BTreeMap<String, AnchorInteractionRecord>,
}

impl MicroLandscapeEngine {
    pub fn new() -> Self {
        Self::default()
    }

    pub fn clear(&mut self) {
        self.instances.clear();
        self.scatter_items.clear();
        self.interactions.clear();
        self.capital_rects.clear();
        self.center_xz = [0.0, 0.0];
        self.radius_m = 0.0;
    }

    /// Deterministically generate all causal micro-landscape dioramas in `(center_x, center_z, radius_m)`
    /// while strictly avoiding every `CapitalMaskRect` and maintaining non-overlapping spacing.
    pub fn generate_region(
        &mut self,
        world_seed: u64,
        center_x: f32,
        center_z: f32,
        radius_m: f32,
        capital_rects: Vec<CapitalMaskRect>,
    ) -> &[MicroLandscapeInstance] {
        let safe_radius = radius_m.clamp(64.0, 6000.0);
        let mut norm_rects: Vec<CapitalMaskRect> = capital_rects
            .into_iter()
            .map(|r| CapitalMaskRect::new(r.id, r.min_x, r.max_x, r.min_z, r.max_z, r.y))
            .collect();
        norm_rects.sort_by(|a, b| {
            a.id.cmp(&b.id)
                .then_with(|| a.min_x.total_cmp(&b.min_x))
                .then_with(|| a.min_z.total_cmp(&b.min_z))
        });

        self.world_seed = world_seed;
        self.center_xz = [center_x, center_z];
        self.radius_m = safe_radius;
        self.capital_rects = norm_rects;
        self.instances.clear();
        self.interactions.clear();

        let recipes = canonical_landform_recipes();
        let candidates = build_causal_candidate_pool(
            world_seed,
            center_x,
            center_z,
            safe_radius,
            &self.capital_rects,
        );
        if candidates.is_empty() {
            return &self.instances;
        }

        let mut placed: Vec<MicroLandscapeInstance> = Vec::new();
        let mut archetype_counts: BTreeMap<DioramaArchetype, usize> = BTreeMap::new();

        // Pass 1: Guarantee causal placement of all 8 distinct archetypes (strictest geographic affinity first).
        let pass_order: [DioramaArchetype; 8] = [
            DioramaArchetype::CoastalSeaArchCove,
            DioramaArchetype::WaterfallPlungeGorge,
            DioramaArchetype::AncientAqueductRuinCrossing,
            DioramaArchetype::BanditWatchCrag,
            DioramaArchetype::CrystalBasaltOutcrop,
            DioramaArchetype::ShepherdTerracedHollow,
            DioramaArchetype::WaysideShrineGrove,
            DioramaArchetype::SunkenWaystoneRing,
        ];

        for arch in pass_order {
            if let Some(recipe) = recipes.iter().find(|r| r.archetype == arch) {
                if let Some(inst) = pick_best_candidate_for_recipe(
                    world_seed,
                    recipe,
                    &candidates,
                    &self.capital_rects,
                    &placed,
                    0,
                ) {
                    *archetype_counts.entry(arch).or_insert(0) += 1;
                    placed.push(inst);
                }
            }
        }

        // Pass 2: For expansive wilderness regions (radius >= 900m), populate additional scenic sites
        // proportionally to open wilderness area so exploration feels rich in every compass quadrant.
        let target_total = if safe_radius >= 1600.0 {
            16_usize
        } else if safe_radius >= 1000.0 {
            12_usize
        } else {
            8_usize
        };

        let mut extra_rng = SeedRng::from_seed(world_seed).fork(
            "micro_landscape_extra_pass",
            quantize_region_salt(center_x, center_z, safe_radius),
        );
        let mut attempts = 0_usize;
        while placed.len() < target_total && attempts < 24 {
            attempts += 1;
            let idx = (extra_rng.next_u64() as usize) % DioramaArchetype::ALL.len();
            let arch = DioramaArchetype::ALL[idx];
            let existing_count = *archetype_counts.get(&arch).unwrap_or(&0);
            if existing_count >= 3 {
                continue;
            }
            if let Some(recipe) = recipes.iter().find(|r| r.archetype == arch) {
                if let Some(inst) = pick_best_candidate_for_recipe(
                    world_seed,
                    recipe,
                    &candidates,
                    &self.capital_rects,
                    &placed,
                    existing_count,
                ) {
                    *archetype_counts.entry(arch).or_insert(0) += 1;
                    placed.push(inst);
                }
            }
        }

        // Deterministic canonical ordering by ID.
        placed.sort_by(|a, b| a.id.cmp(&b.id));
        self.instances = placed;
        &self.instances
    }

    /// Deterministically plan biome-aware real-catalog scatter items across the region,
    /// avoiding Capital mask rects and diorama inner clearings.
    pub fn generate_biome_scatter(
        &mut self,
        world_seed: u64,
        center_x: f32,
        center_z: f32,
        radius_m: f32,
        capital_rects: &[CapitalMaskRect],
        max_items: usize,
    ) -> &[BiomeScatterItem] {
        let safe_radius = radius_m.clamp(48.0, 4000.0);
        let cap = max_items.clamp(8, 512);
        let norm_rects: Vec<CapitalMaskRect> = if capital_rects.is_empty() {
            self.capital_rects.clone()
        } else {
            capital_rects
                .iter()
                .map(|r| CapitalMaskRect::new(&r.id, r.min_x, r.max_x, r.min_z, r.max_z, r.y))
                .collect()
        };

        let mut rng = SeedRng::from_seed(world_seed).fork(
            "biome_scatter_planner",
            quantize_region_salt(center_x, center_z, safe_radius),
        );

        let mut items: Vec<BiomeScatterItem> = Vec::with_capacity(cap);
        let grid_probes = (cap * 5).clamp(96, 2048);
        let golden_angle = PI * (3.0 - 5.0_f64.sqrt());

        for i in 0..grid_probes {
            if items.len() >= cap {
                break;
            }
            let frac = (i as f64 + 0.5) / (grid_probes as f64);
            let r = safe_radius as f64 * frac.sqrt();
            let theta = (i as f64) * golden_angle + f64::from(rng.next_f32()) * 0.45;
            let wx = center_x + (r * theta.cos()) as f32;
            let wz = center_z + (r * theta.sin()) as f32;

            // Strict Capital exclusion with 6m buffer.
            if norm_rects.iter().any(|rect| rect.overlaps_circle(wx, wz, 6.0)) {
                continue;
            }

            // Avoid dropping scatter inside diorama inner clearings (outer rim ok for wildflowers/boulders).
            let mut inside_diorama_core = false;
            for inst in &self.instances {
                let dx = wx - inst.world_pos[0];
                let dz = wz - inst.world_pos[2];
                let clear_r = inst.terrain_stamp.inner_radius_m + 2.5;
                if dx * dx + dz * dz < clear_r * clear_r {
                    inside_diorama_core = true;
                    break;
                }
            }
            if inside_diorama_core {
                continue;
            }

            // Keep scatter items comfortably separated from one another.
            if items.iter().any(|other| {
                let dx = wx - other.world_pos[0];
                let dz = wz - other.world_pos[2];
                dx * dx + dz * dz < 16.0
            }) {
                continue;
            }

            let sample = sample_base_terrain(world_seed, f64::from(wx), f64::from(wz));
            if sample.height_m <= SEA_LEVEL_M + 0.35 || sample.height_m >= 180.0 {
                continue;
            }
            if sample.slope_ratio > 0.78 {
                continue;
            }

            let roll = rng.next_f32();
            let (kind, asset_id, has_real_glb, mat_id, tint_rgb, scale_base) =
                choose_biome_scatter_spec(sample.biome_code, sample.slope_ratio, sample.height_m, roll);

            // Apply any outer-rim terrain stamp delta so scatter hugs sculpted terrain cleanly.
            let delta = self.sample_terrain_delta(wx, wz);
            let final_y = apply_terrain_delta(sample.height_m, &delta);
            let yaw = rng.next_f32() * (TAU as f32);
            let scale = scale_base * (0.84 + rng.next_f32() * 0.34);

            items.push(BiomeScatterItem {
                id: format!("scatter_{:04}_{}", items.len(), kind.as_str()),
                kind,
                biome: biome_code_to_str(sample.biome_code).to_string(),
                asset_id: asset_id.to_string(),
                has_real_glb,
                world_pos: [round3(wx), round3(final_y), round3(wz)],
                yaw: round3(yaw),
                scale: round3(scale),
                semantic_material_id: mat_id,
                tint_rgb,
            });
        }

        self.scatter_items = items;
        &self.scatter_items
    }

    /// Evaluate the combined terrain elevation delta and material override from all placed dioramas.
    pub fn sample_terrain_delta(&self, wx: f32, wz: f32) -> TerrainDeltaSample {
        let mut combined = TerrainDeltaSample::default();
        let mut strongest_blend = 0.0_f32;

        for inst in &self.instances {
            let s = inst
                .terrain_stamp
                .evaluate_at(wx, wz, &inst.id, inst.archetype.as_str());
            if !s.has_stamp {
                continue;
            }
            combined.has_stamp = true;
            combined.delta_y_m += s.delta_y_m;
            if s.flatten_weight > combined.flatten_weight {
                combined.flatten_weight = s.flatten_weight;
                combined.flatten_target_y_m = s.flatten_target_y_m;
            }
            if s.is_dry_basin {
                combined.is_dry_basin = true;
            }
            if s.blend_weight > strongest_blend {
                strongest_blend = s.blend_weight;
                combined.blend_weight = s.blend_weight;
                combined.semantic_material_id = s.semantic_material_id;
                combined.material_key = s.material_key;
                combined.diorama_id = s.diorama_id;
                combined.archetype = s.archetype;
            }
        }

        combined
    }

    /// Sample base procedural terrain height plus micro-landscape terrain stamp modulation at `(wx, wz)`.
    pub fn sample_world_height_with_stamps(&self, wx: f32, wz: f32) -> (TerrainSample, TerrainDeltaSample, f32) {
        let base = sample_base_terrain(self.world_seed, f64::from(wx), f64::from(wz));
        let delta = self.sample_terrain_delta(wx, wz);
        let final_y = apply_terrain_delta(base.height_m, &delta);
        (base, delta, final_y)
    }

    /// Record a deterministic interaction state change (shrine blessed, chest opened, ore mined, campfire toggled).
    pub fn record_anchor_interaction(
        &mut self,
        diorama_id: &str,
        anchor_id: &str,
        state_key: &str,
    ) -> bool {
        let clean_d = diorama_id.trim();
        let clean_a = anchor_id.trim();
        let clean_s = state_key.trim();
        if clean_d.is_empty() || clean_a.is_empty() || clean_s.is_empty() {
            return false;
        }
        let exists = self.instances.iter().any(|inst| {
            inst.id == clean_d
                && (inst.interactables.iter().any(|a| a.anchor_id == clean_a)
                    || inst.prop_anchors.iter().any(|p| p.anchor_id == clean_a))
        });
        if !exists {
            return false;
        }
        let key = format!("{clean_d}::{clean_a}");
        let entry = self
            .interactions
            .entry(key)
            .or_insert_with(|| AnchorInteractionRecord {
                diorama_id: clean_d.to_string(),
                anchor_id: clean_a.to_string(),
                state_key: clean_s.to_string(),
                interaction_count: 0,
            });
        entry.state_key = clean_s.to_string();
        entry.interaction_count = entry.interaction_count.saturating_add(1);
        true
    }

    /// Compute canonical deterministic 128-bit digest of the entire micro-landscape state.
    pub fn compute_state_digest(&self) -> String {
        let payload = SnapshotDigestBody {
            schema_version: MICRO_LANDSCAPE_SCHEMA_VERSION,
            world_seed: self.world_seed,
            center_xz: self.center_xz,
            radius_m: self.radius_m,
            capital_rects: &self.capital_rects,
            instances: &self.instances,
            scatter_items: &self.scatter_items,
            interactions: &self.interactions,
        };
        let canonical = serde_json::to_string(&payload).unwrap_or_default();
        compute_deterministic_hash128(&canonical)
    }

    /// Serialize complete micro-landscape state to canonical JSON for F5 save fidelity.
    pub fn serialize_state_json(&self) -> Result<String, serde_json::Error> {
        let digest = self.compute_state_digest();
        let snapshot = MicroLandscapeSnapshot {
            schema_version: MICRO_LANDSCAPE_SCHEMA_VERSION,
            world_seed: self.world_seed,
            center_xz: self.center_xz,
            radius_m: self.radius_m,
            capital_rects: self.capital_rects.clone(),
            instances: self.instances.clone(),
            scatter_items: self.scatter_items.clone(),
            interactions: self.interactions.clone(),
            state_digest: digest,
        };
        serde_json::to_string(&snapshot)
    }

    /// Restore and verify deterministic micro-landscape state from an F5/F9 JSON snapshot.
    pub fn restore_state_json(&mut self, json_str: &str) -> Result<String, String> {
        let snapshot: MicroLandscapeSnapshot =
            serde_json::from_str(json_str).map_err(|e| format!("invalid_snapshot_json: {e}"))?;
        if snapshot.schema_version != MICRO_LANDSCAPE_SCHEMA_VERSION {
            return Err(format!(
                "unsupported_schema_version: expected {}, got {}",
                MICRO_LANDSCAPE_SCHEMA_VERSION, snapshot.schema_version
            ));
        }

        let mut candidate = MicroLandscapeEngine {
            world_seed: snapshot.world_seed,
            center_xz: snapshot.center_xz,
            radius_m: snapshot.radius_m,
            capital_rects: snapshot.capital_rects,
            instances: snapshot.instances,
            scatter_items: snapshot.scatter_items,
            interactions: snapshot.interactions,
        };
        candidate.instances.sort_by(|a, b| a.id.cmp(&b.id));

        let computed = candidate.compute_state_digest();
        if !snapshot.state_digest.is_empty() && snapshot.state_digest != computed {
            return Err(format!(
                "digest_mismatch: expected {}, computed {}",
                snapshot.state_digest, computed
            ));
        }

        *self = candidate;
        Ok(computed)
    }

    /// Export placed diorama inner clearings as v0.5 [`crate::relief::ProtectedVolume`] records
    /// so v0.5 habitat sampling never spawns canopy trees or boulders inside scenic focal clearings.
    pub fn v05_diorama_exclusion_volumes(&self) -> Vec<crate::relief::ProtectedVolume> {
        self.instances
            .iter()
            .map(|inst| crate::relief::ProtectedVolume {
                id: format!("diorama_clearing_{}", inst.id),
                kind: "micro_landscape_diorama".to_string(),
                geometry: crate::relief::ProtectedGeometry::cylinder(
                    f64::from(inst.world_pos[0]),
                    f64::from(inst.world_pos[2]),
                    f64::from((inst.terrain_stamp.inner_radius_m + 2.5).max(3.0)),
                ),
                min_y: f64::from(inst.world_pos[1]) - 8.0,
                max_y: f64::from(inst.world_pos[1]) + 24.0,
                clearance_m: 0.5,
                locked: true,
            })
            .collect()
    }

    /// Bridge v0.4 placed scenic dioramas cleanly into the v0.5 multi-tier habitat sampler
    /// (`crate::relief::habitat`) without mutating or breaking any legacy v0.4 scatter paths.
    #[allow(clippy::too_many_arguments)]
    pub fn sample_v05_habitat_tile(
        &self,
        tile_x: i32,
        tile_z: i32,
        tile_size_m: f64,
        query: &dyn crate::relief::SurfaceQuery,
        macro_field: &dyn crate::relief::MacroField,
        plan: &crate::relief::ReliefSitePlan,
        seed: u64,
    ) -> crate::relief::HabitatTile {
        let config = crate::relief::habitat::HabitatSamplerConfig {
            extra_protected_volumes: self.v05_diorama_exclusion_volumes(),
            ..Default::default()
        };
        crate::relief::habitat::sample_habitat_with_config(
            tile_x,
            tile_z,
            tile_size_m,
            query,
            macro_field,
            plan,
            seed,
            &config,
        )
    }
}

#[derive(Serialize)]
struct SnapshotDigestBody<'a> {
    schema_version: u32,
    world_seed: u64,
    center_xz: [f32; 2],
    radius_m: f32,
    capital_rects: &'a [CapitalMaskRect],
    instances: &'a [MicroLandscapeInstance],
    scatter_items: &'a [BiomeScatterItem],
    interactions: &'a BTreeMap<String, AnchorInteractionRecord>,
}

/// Apply a `TerrainDeltaSample` smoothly onto a base terrain height.
pub fn apply_terrain_delta(base_height_m: f32, delta: &TerrainDeltaSample) -> f32 {
    if !delta.has_stamp {
        return base_height_m;
    }
    let fw = delta.flatten_weight.clamp(0.0, 1.0);
    let blended_base = base_height_m * (1.0 - fw) + delta.flatten_target_y_m * fw;
    blended_base + delta.delta_y_m
}

/// Return the canonical multi-biome catalog of world-integrated sculpted micro-diorama
/// templates backed by real `biome_wonder` catalog GLBs across all 8 world biomes.
pub fn canonical_biome_diorama_catalog() -> Vec<ScenicBiomeDioramaSpec> {
    vec![
        ScenicBiomeDioramaSpec {
            id: "forest_sunken_stone_gate".to_string(),
            archetype: DioramaArchetype::WaysideShrineGrove,
            hero_asset_id: "c10_run_half_sunken_stone_gate".to_string(),
            fallback_asset_id: "c10_run_vine_broken_belfry".to_string(),
            companion_asset_ids: vec![
                "c8_lnd_vine_hermit_grotto".to_string(),
                "c9_clu_snuffed_stone_lanterns".to_string(),
                "c5_bio_roadside_moss_cairn_wayshrine".to_string(),
                "c8_lnd_boulder_windbreak_hollow".to_string(),
                "c10_bir_broadleaf_wood_fern_clump".to_string(),
                "c10_bir_fiddlehead_plume_fern".to_string(),
                "c10_bir_bluebell_meadow_tuft".to_string(),
                "c10_bir_forest_floor_moss_boulder".to_string(),
                "c10_bir_mossy_fallen_birch_log".to_string(),
                "c10_bir_hazelnut_broadleaf_shrub".to_string(),
                "c10_bir_woodshade_honeysuckle_bush".to_string(),
                "c10_bir_fungi_rotting_wood_stump".to_string(),
                "c10_bir_mossy_old_beech_tree".to_string(),
                "c10_bir_tiered_canopy_ancient_oak".to_string(),
                "c10_bir_buttress_giant_whitebirch".to_string(),
                "c10_bir_twin_trunk_silverbirch".to_string(),
                "c10_bir_vine_draped_ancient_elm".to_string(),
                "c10_bir_towering_silver_poplar".to_string(),
                "c10_bir_verdant_tulip_poplar".to_string(),
                "c10_bir_whitebirch_sapling_thicket".to_string(),
            ],
            host_biomes: vec!["whispering_forest".to_string(), "wildflower_meadow".to_string()],
            pad_radius_m: 4.8,
            outer_radius_m: 11.2,
            roadside_affinity: false,
            coastal_only: false,
        },
        ScenicBiomeDioramaSpec {
            id: "roadside_overturned_gilded_coach".to_string(),
            archetype: DioramaArchetype::BanditWatchCrag,
            hero_asset_id: "c9_clu_overturned_gilded_coach".to_string(),
            fallback_asset_id: "c6_homeland_human_postroad_stable".to_string(),
            companion_asset_ids: vec![
                "c9_clu_snapped_banner_camp".to_string(),
                "c5_bio_dry_stone_lichen_field_wall".to_string(),
                "c5_bio_split_rail_pasture_timber_fence".to_string(),
                "c8_lnd_boulder_windbreak_hollow".to_string(),
            ],
            host_biomes: vec![
                "wildflower_meadow".to_string(),
                "highland_steppe".to_string(),
                "whispering_forest".to_string(),
            ],
            pad_radius_m: 5.4,
            outer_radius_m: 10.6,
            roadside_affinity: true,
            coastal_only: false,
        },
        ScenicBiomeDioramaSpec {
            id: "canyon_abandoned_minecart_crossing".to_string(),
            archetype: DioramaArchetype::AncientAqueductRuinCrossing,
            hero_asset_id: "c10_run_abandoned_minecart_track".to_string(),
            fallback_asset_id: "c10_run_vine_broken_belfry".to_string(),
            companion_asset_ids: vec![
                "c6_lab_broken_bridge_springpad".to_string(),
                "c8_lnd_basalt_pillar_cluster".to_string(),
                "c8_lnd_boulder_windbreak_hollow".to_string(),
            ],
            host_biomes: vec![
                "terracotta_canyon".to_string(),
                "basalt_gorge".to_string(),
                "highland_steppe".to_string(),
            ],
            pad_radius_m: 5.8,
            outer_radius_m: 11.2,
            roadside_affinity: false,
            coastal_only: false,
        },
        ScenicBiomeDioramaSpec {
            id: "coastal_whalebone_saltpan_cove".to_string(),
            archetype: DioramaArchetype::CoastalSeaArchCove,
            hero_asset_id: "c10_cst_stranded_whalebone_dune".to_string(),
            fallback_asset_id: "c9_blp_fountain_atrium_courtyard".to_string(),
            companion_asset_ids: vec![
                "c10_cst_stepped_brine_saltpan".to_string(),
                "c10_cst_driftwood_plank_jetty".to_string(),
                "c10_cst_fishing_net_dryrack".to_string(),
            ],
            host_biomes: vec!["coastal_bay".to_string(), "marsh_fen".to_string()],
            pad_radius_m: 6.4,
            outer_radius_m: 12.0,
            roadside_affinity: false,
            coastal_only: true,
        },
        ScenicBiomeDioramaSpec {
            id: "forest_camphor_orchard_sanctuary".to_string(),
            archetype: DioramaArchetype::ShepherdTerracedHollow,
            hero_asset_id: "c8_lnd_lightning_hollow_camphor".to_string(),
            fallback_asset_id: "c9_blp_windmill_granary_estate".to_string(),
            companion_asset_ids: vec![
                "c9_clu_century_fragrant_orchard".to_string(),
                "c10_run_mossy_sacred_altar".to_string(),
                "c9_clu_snuffed_stone_lanterns".to_string(),
            ],
            host_biomes: vec!["whispering_forest".to_string(), "wildflower_meadow".to_string()],
            pad_radius_m: 6.0,
            outer_radius_m: 11.4,
            roadside_affinity: false,
            coastal_only: false,
        },
        ScenicBiomeDioramaSpec {
            id: "alpine_lightning_pine_sanctuary".to_string(),
            archetype: DioramaArchetype::CrystalBasaltOutcrop,
            hero_asset_id: "c10_alp_ridge_lightning_pine".to_string(),
            fallback_asset_id: "c10_run_vine_broken_belfry".to_string(),
            companion_asset_ids: vec![
                "c10_alp_icicle_draped_pillar".to_string(),
                "c10_alp_icicle_snag_old_fir".to_string(),
            ],
            host_biomes: vec!["alpine_snowpeak".to_string()],
            pad_radius_m: 5.4,
            outer_radius_m: 10.6,
            roadside_affinity: false,
            coastal_only: false,
        },
        ScenicBiomeDioramaSpec {
            id: "volcanic_basalt_pillar_spire".to_string(),
            archetype: DioramaArchetype::CrystalBasaltOutcrop,
            hero_asset_id: "c8_lnd_basalt_pillar_cluster".to_string(),
            fallback_asset_id: "c4_ca_furn_basalt_quenching_oil_trough".to_string(),
            companion_asset_ids: vec![
                "c10_dsv_basalt_hex_column_cluster".to_string(),
                "c10_run_broken_pillar_colonnade".to_string(),
            ],
            host_biomes: vec!["basalt_gorge".to_string(), "terracotta_canyon".to_string()],
            pad_radius_m: 5.6,
            outer_radius_m: 11.0,
            roadside_affinity: false,
            coastal_only: false,
        },
        ScenicBiomeDioramaSpec {
            id: "marsh_moss_colossus_dam".to_string(),
            archetype: DioramaArchetype::WaterfallPlungeGorge,
            hero_asset_id: "c8_lnd_moss_stone_colossus".to_string(),
            fallback_asset_id: "c10_run_vine_broken_belfry".to_string(),
            companion_asset_ids: vec![
                "c8_lnd_rotted_dam_waterwheel".to_string(),
                "c5_bio_roadside_moss_cairn_wayshrine".to_string(),
            ],
            host_biomes: vec!["marsh_fen".to_string(), "whispering_forest".to_string()],
            pad_radius_m: 5.6,
            outer_radius_m: 10.8,
            roadside_affinity: false,
            coastal_only: false,
        },
        ScenicBiomeDioramaSpec {
            id: "steppe_fallen_sword_monolith".to_string(),
            archetype: DioramaArchetype::SunkenWaystoneRing,
            hero_asset_id: "c10_run_fallen_sword_obelisk".to_string(),
            fallback_asset_id: "c10_run_vine_broken_belfry".to_string(),
            companion_asset_ids: vec![
                "c10_run_broken_pillar_colonnade".to_string(),
                "c10_run_giant_sundial_monolith_arc".to_string(),
                "c8_lnd_boulder_windbreak_hollow".to_string(),
            ],
            host_biomes: vec!["highland_steppe".to_string(), "wildflower_meadow".to_string()],
            pad_radius_m: 5.8,
            outer_radius_m: 11.2,
            roadside_affinity: false,
            coastal_only: false,
        },
        ScenicBiomeDioramaSpec {
            id: "forest_hermit_grotto_glade".to_string(),
            archetype: DioramaArchetype::WaysideShrineGrove,
            hero_asset_id: "c8_lnd_vine_hermit_grotto".to_string(),
            fallback_asset_id: "c10_run_vine_broken_belfry".to_string(),
            companion_asset_ids: vec![
                "c8_lnd_woodland_hunter_lean_to".to_string(),
                "c10_run_mossy_sacred_altar".to_string(),
                "c9_clu_snuffed_stone_lanterns".to_string(),
            ],
            host_biomes: vec!["whispering_forest".to_string()],
            pad_radius_m: 5.4,
            outer_radius_m: 10.6,
            roadside_affinity: false,
            coastal_only: false,
        },
    ]
}

/// Evaluate conformal live-terrain-blended apron elevation for a diorama cell at local `(lx, lz)`.
/// Inside `pad_r`, smoothly levels toward `pad_y_m` so hero GLB corners never float; across
/// `[pad_r..outer_r]` with an organic jagged silhouette, feathers seamlessly into `live_ground_y_m`
/// and tucks `0.16m` beneath the live surface at the perimeter for zero exposed seam lip.
pub fn evaluate_conformal_apron_height(
    local_x: f32,
    local_z: f32,
    pad_r: f32,
    outer_r: f32,
    live_ground_y_m: f32,
    pad_y_m: f32,
    shape_seed: u64,
) -> ConformalApronSample {
    if !local_x.is_finite()
        || !local_z.is_finite()
        || !pad_r.is_finite()
        || !outer_r.is_finite()
        || !live_ground_y_m.is_finite()
        || !pad_y_m.is_finite()
    {
        return ConformalApronSample {
            inside: false,
            apron_y_m: if live_ground_y_m.is_finite() {
                live_ground_y_m
            } else {
                0.0
            },
            pad_weight: 0.0,
            outer_tuck_m: 0.0,
        };
    }
    let clamped_outer = outer_r.clamp(7.5, 22.0);
    let clamped_pad = pad_r.clamp(3.2, clamped_outer * 0.72);
    let dist = (local_x * local_x + local_z * local_z).sqrt();
    let ang = local_z.atan2(local_x);
    let phase = ((shape_seed % 628) as f32) * 0.01;
    let organic_r = clamped_outer
        * (0.90 + 0.07 * (ang * 3.0 + phase).sin() + 0.04 * (ang * 5.0 - phase * 1.3).cos());
    if dist > organic_r {
        return ConformalApronSample {
            inside: false,
            apron_y_m: live_ground_y_m,
            pad_weight: 0.0,
            outer_tuck_m: 0.0,
        };
    }
    let pad_w = 1.0 - smootherstep_f32(clamped_pad * 0.72, organic_r * 0.90, dist);
    let outer_tuck = smootherstep_f32(organic_r * 0.66, organic_r, dist) * 0.16;
    let mut y = live_ground_y_m * (1.0 - pad_w) + (pad_y_m + 0.04) * pad_w - outer_tuck;
    if dist <= clamped_pad * 0.82 {
        y = y.max(live_ground_y_m + 0.03);
    }
    let quantized = (y * 8.0).round() * 0.125;
    ConformalApronSample {
        inside: true,
        apron_y_m: quantized,
        pad_weight: pad_w,
        outer_tuck_m: outer_tuck,
    }
}

/// Shortest Euclidean distance from point `p` to line segment `(a, b)` in XZ meters.
fn point_to_segment_distance_xz(p: [f32; 2], a: [f32; 2], b: [f32; 2]) -> f32 {
    let abx = b[0] - a[0];
    let abz = b[1] - a[1];
    let len_sq = abx * abx + abz * abz;
    if len_sq <= 1e-6 {
        let dx = p[0] - a[0];
        let dz = p[1] - a[1];
        return (dx * dx + dz * dz).sqrt();
    }
    let t = (((p[0] - a[0]) * abx + (p[1] - a[1]) * abz) / len_sq).clamp(0.0, 1.0);
    let cx = a[0] + abx * t;
    let cz = a[1] + abz * t;
    let dx = p[0] - cx;
    let dz = p[1] - cz;
    (dx * dx + dz * dz).sqrt()
}

/// Verify a candidate diorama center `(wx, wz)` with `outer_radius_m` has strict zero collision
/// against capitals, settlements, monster lairs, rivers, trunk roads, and other dioramas.
pub fn is_diorama_site_clear(
    wx: f32,
    wz: f32,
    outer_radius_m: f32,
    allow_roadside_verge: bool,
    capital_rects: &[CapitalMaskRect],
    settlements: &[ExclusionCircle],
    lairs: &[ExclusionCircle],
    roads: &[ExclusionSegment],
    rivers: &[ExclusionSegment],
    existing_dioramas: &[ExclusionCircle],
) -> bool {
    if !wx.is_finite() || !wz.is_finite() || !outer_radius_m.is_finite() {
        return false;
    }
    let r = outer_radius_m.max(1.0);
    if capital_rects.iter().any(|rect| {
        !rect.min_x.is_finite()
            || !rect.max_x.is_finite()
            || !rect.min_z.is_finite()
            || !rect.max_z.is_finite()
            || rect.overlaps_circle(wx, wz, r + DEFAULT_CAPITAL_CLEARANCE_M)
    }) {
        return false;
    }
    for s in settlements {
        if !s.center_xz[0].is_finite() || !s.center_xz[1].is_finite() || !s.radius_m.is_finite() {
            return false;
        }
        let min_d = s.radius_m + r + 36.0;
        let dx = wx - s.center_xz[0];
        let dz = wz - s.center_xz[1];
        if dx * dx + dz * dz < min_d * min_d {
            return false;
        }
    }
    for l in lairs {
        if !l.center_xz[0].is_finite() || !l.center_xz[1].is_finite() || !l.radius_m.is_finite() {
            return false;
        }
        let min_d = l.radius_m + r + 24.0;
        let dx = wx - l.center_xz[0];
        let dz = wz - l.center_xz[1];
        if dx * dx + dz * dz < min_d * min_d {
            return false;
        }
    }
    for riv in rivers {
        if !riv.a_xz[0].is_finite()
            || !riv.a_xz[1].is_finite()
            || !riv.b_xz[0].is_finite()
            || !riv.b_xz[1].is_finite()
            || !riv.half_width_m.is_finite()
        {
            return false;
        }
        let d = point_to_segment_distance_xz([wx, wz], riv.a_xz, riv.b_xz);
        if d < riv.half_width_m + r + 14.0 {
            return false;
        }
    }
    let road_margin = if allow_roadside_verge { 6.0 } else { 12.0 };
    for rd in roads {
        if !rd.a_xz[0].is_finite()
            || !rd.a_xz[1].is_finite()
            || !rd.b_xz[0].is_finite()
            || !rd.b_xz[1].is_finite()
            || !rd.half_width_m.is_finite()
        {
            return false;
        }
        let d = point_to_segment_distance_xz([wx, wz], rd.a_xz, rd.b_xz);
        if d < rd.half_width_m + r + road_margin {
            return false;
        }
    }
    for other in existing_dioramas {
        if !other.center_xz[0].is_finite()
            || !other.center_xz[1].is_finite()
            || !other.radius_m.is_finite()
        {
            return false;
        }
        let min_d = other.radius_m + r + DEFAULT_INTER_DIORAMA_GAP_M;
        let dx = wx - other.center_xz[0];
        let dz = wz - other.center_xz[1];
        if dx * dx + dz * dz < min_d * min_d {
            return false;
        }
    }
    true
}

/// Collect all unique canonical real catalog asset IDs used across all 8 archetype recipes and scatter.
pub fn get_all_diorama_catalog_ids() -> Vec<String> {
    let mut ids: BTreeSet<String> = BTreeSet::new();
    for recipe in canonical_landform_recipes() {
        for anchor in recipe.prop_anchors {
            ids.insert(anchor.asset_id);
        }
    }
    for spec in canonical_biome_diorama_catalog() {
        ids.insert(spec.hero_asset_id);
        ids.insert(spec.fallback_asset_id);
        for cid in spec.companion_asset_ids {
            ids.insert(cid);
        }
    }
    for &id in REAL_CATALOG_DIORAMA_IDS {
        ids.insert(id.to_string());
    }
    ids.into_iter().collect()
}

/// Return the 8 canonical `LandformRecipe` definitions encoding causal geography, dry fluid basins,
/// terrain stamp primitives, real catalog prop anchors, interactive anchors, and ecology tags.
pub fn canonical_landform_recipes() -> Vec<LandformRecipe> {
    vec![
        // 1. Waterfall Plunge Gorge: dry carved cliff amphitheater + plunge basin + fluidSource lip
        LandformRecipe {
            id: "recipe_waterfall_plunge_gorge".to_string(),
            archetype: DioramaArchetype::WaterfallPlungeGorge,
            preview_asset_id: "c1_bio_waterfall_pillar_arch".to_string(),
            display_name_zh: DioramaArchetype::WaterfallPlungeGorge.display_name_zh().to_string(),
            host_biomes: vec!["river_gorge".to_string(), "pine_highland".to_string()],
            footprint_m: [18.0, 24.0],
            min_spacing_m: 85.0,
            preferred_elevation_m: [14.0, 130.0],
            slope_range: [0.10, 0.72],
            water_affinity: 0.90,
            stamps: vec![
                StampPrimitive {
                    op: StampOp::Add,
                    shape: StampShape::Amphitheater,
                    local_offset_xz: [0.0, -5.5],
                    half_extents_xz: [13.5, 11.0],
                    amplitude_m: 7.5,
                    target_rel_y_m: 0.0,
                    step_height_m: 1.0,
                    semantic_material_id: SEMANTIC_MAT_STONE,
                    material_key: "slate".to_string(),
                    is_dry_basin: false,
                },
                StampPrimitive {
                    op: StampOp::BasinCarve,
                    shape: StampShape::Ellipse,
                    local_offset_xz: [0.0, 2.0],
                    half_extents_xz: [7.8, 6.8],
                    amplitude_m: 2.6,
                    target_rel_y_m: -2.4,
                    step_height_m: 0.5,
                    semantic_material_id: SEMANTIC_MAT_STONE,
                    material_key: "river_gravel".to_string(),
                    is_dry_basin: true,
                },
                StampPrimitive {
                    op: StampOp::Carve,
                    shape: StampShape::Channel,
                    local_offset_xz: [0.0, 11.0],
                    half_extents_xz: [3.8, 8.5],
                    amplitude_m: 1.5,
                    target_rel_y_m: -1.4,
                    step_height_m: 0.5,
                    semantic_material_id: SEMANTIC_MAT_STONE,
                    material_key: "river_gravel".to_string(),
                    is_dry_basin: true,
                },
            ],
            prop_anchors: vec![
                PropAnchor {
                    anchor_id: "gorge_courtyard_basin".to_string(),
                    asset_id: "c9_blp_fountain_atrium_courtyard".to_string(),
                    role: "plunge_basin_masonry".to_string(),
                    local_pos: [0.0, -0.4, 11.2],
                    local_yaw: 0.0,
                    scale: 0.68,
                    as_creature: false,
                    interact_kind: Some("basin".to_string()),
                    interact_label: "瀑潭古石汇水池".to_string(),
                    interact_hint: "[E] 查探干涸汇水池并导流瀑水".to_string(),
                },
                PropAnchor {
                    anchor_id: "gorge_basalt_trough".to_string(),
                    asset_id: "c4_ca_furn_basalt_quenching_oil_trough".to_string(),
                    role: "catchment_trough".to_string(),
                    local_pos: [6.4, 0.2, 5.2],
                    local_yaw: -0.55,
                    scale: 1.0,
                    as_creature: false,
                    interact_kind: Some("basin".to_string()),
                    interact_label: "玄武岩接水槽".to_string(),
                    interact_hint: "[E] 从瀑雾石槽取水".to_string(),
                },
            ],
            fluid_sources: vec![DioramaFluidSource {
                source_id: "waterfall_lip_emitter".to_string(),
                fluid_kind: "water".to_string(),
                local_pos: [0.0, 6.8, -5.2],
                flow_dir: [0.0, -0.80, 0.60],
                flow_rate_lps: 85.0,
                basin_capacity_l: 42000.0,
            }],
            interactables: vec![
                DioramaInteractableAnchor {
                    anchor_id: "waterfall_spirit_shrine".to_string(),
                    kind: "shrine".to_string(),
                    label_zh: "飞瀑灵泉碑".to_string(),
                    hint_zh: "[E] 聆听瀑声祈愿".to_string(),
                    local_pos: [-6.8, 0.4, 4.8],
                    radius_m: 2.6,
                    default_state: "pristine".to_string(),
                },
                DioramaInteractableAnchor {
                    anchor_id: "gorge_wet_ore_vein".to_string(),
                    kind: "ore_vein".to_string(),
                    label_zh: "峡壁润水矿脉".to_string(),
                    hint_zh: "[E] 开采峡谷矿石".to_string(),
                    local_pos: [7.6, 0.8, -1.8],
                    radius_m: 2.4,
                    default_state: "rich".to_string(),
                },
            ],
            ecology_spawn_tags: vec![
                "river_gorge_wildlife".to_string(),
                "waterfall_mist_fauna".to_string(),
                "cfam_wolf_grey_pack".to_string(),
            ],
        },
        // 2. Ancient Aqueduct Ruin Crossing: broken masonry arches spanning valley/stream + mossy scree
        LandformRecipe {
            id: "recipe_ancient_aqueduct_ruin_crossing".to_string(),
            archetype: DioramaArchetype::AncientAqueductRuinCrossing,
            preview_asset_id: "c10_run_ancient_aqueduct_span".to_string(),
            display_name_zh: DioramaArchetype::AncientAqueductRuinCrossing.display_name_zh().to_string(),
            host_biomes: vec![
                "river_gorge".to_string(),
                "emerald_meadow".to_string(),
                "redsand_ridge".to_string(),
            ],
            footprint_m: [20.0, 26.0],
            min_spacing_m: 90.0,
            preferred_elevation_m: [6.0, 82.0],
            slope_range: [0.02, 0.48],
            water_affinity: 0.65,
            stamps: vec![
                StampPrimitive {
                    op: StampOp::Carve,
                    shape: StampShape::Channel,
                    local_offset_xz: [0.0, 0.0],
                    half_extents_xz: [5.5, 16.0],
                    amplitude_m: 1.9,
                    target_rel_y_m: -1.8,
                    step_height_m: 0.5,
                    semantic_material_id: SEMANTIC_MAT_STONE,
                    material_key: "river_gravel".to_string(),
                    is_dry_basin: true,
                },
                StampPrimitive {
                    op: StampOp::Add,
                    shape: StampShape::Ledge,
                    local_offset_xz: [-11.5, 0.0],
                    half_extents_xz: [6.2, 6.2],
                    amplitude_m: 2.6,
                    target_rel_y_m: 2.4,
                    step_height_m: 0.5,
                    semantic_material_id: SEMANTIC_MAT_ASHLAR,
                    material_key: "ashlar".to_string(),
                    is_dry_basin: false,
                },
                StampPrimitive {
                    op: StampOp::Add,
                    shape: StampShape::Ledge,
                    local_offset_xz: [11.5, 0.0],
                    half_extents_xz: [6.2, 6.2],
                    amplitude_m: 2.6,
                    target_rel_y_m: 2.4,
                    step_height_m: 0.5,
                    semantic_material_id: SEMANTIC_MAT_ASHLAR,
                    material_key: "ashlar".to_string(),
                    is_dry_basin: false,
                },
            ],
            prop_anchors: vec![
                PropAnchor {
                    anchor_id: "aqueduct_west_belfry_pier".to_string(),
                    asset_id: "c10_run_vine_broken_belfry".to_string(),
                    role: "hero_ruin_pier".to_string(),
                    local_pos: [-11.8, 2.2, 0.0],
                    local_yaw: 1.5708,
                    scale: 0.88,
                    as_creature: false,
                    interact_kind: None,
                    interact_label: "藤蔓断渠钟楼墩".to_string(),
                    interact_hint: "".to_string(),
                },
                PropAnchor {
                    anchor_id: "aqueduct_settling_trough".to_string(),
                    asset_id: "c4_ca_furn_basalt_quenching_oil_trough".to_string(),
                    role: "cistern_trough".to_string(),
                    local_pos: [10.4, 2.1, 2.4],
                    local_yaw: 0.25,
                    scale: 1.0,
                    as_creature: false,
                    interact_kind: Some("basin".to_string()),
                    interact_label: "古渠沉沙石槽".to_string(),
                    interact_hint: "[E] 检视引水渠石槽".to_string(),
                },
                PropAnchor {
                    anchor_id: "aqueduct_sentinel_blade".to_string(),
                    asset_id: "c9_wpn_dawn_giltridge_longsword".to_string(),
                    role: "relic_prop".to_string(),
                    local_pos: [7.8, 1.4, -2.6],
                    local_yaw: -0.8,
                    scale: 1.15,
                    as_creature: false,
                    interact_kind: Some("chest".to_string()),
                    interact_label: "断拱守望者遗剑".to_string(),
                    interact_hint: "[E] 查探古渠遗物".to_string(),
                },
            ],
            fluid_sources: vec![DioramaFluidSource {
                source_id: "aqueduct_broken_conduit_lip".to_string(),
                fluid_kind: "water".to_string(),
                local_pos: [-4.6, 5.2, 0.0],
                flow_dir: [0.55, -0.83, 0.0],
                flow_rate_lps: 22.0,
                basin_capacity_l: 12000.0,
            }],
            interactables: vec![
                DioramaInteractableAnchor {
                    anchor_id: "aqueduct_scree_chest".to_string(),
                    kind: "chest".to_string(),
                    label_zh: "断渠石砾秘匣".to_string(),
                    hint_zh: "[E] 开启古渠秘匣".to_string(),
                    local_pos: [10.2, 2.1, -2.2],
                    radius_m: 2.4,
                    default_state: "unopened".to_string(),
                },
            ],
            ecology_spawn_tags: vec![
                "ruin_scavengers".to_string(),
                "aqueduct_moss_hollow".to_string(),
                "cfam_goblin_camp_scavenger".to_string(),
            ],
        },
        // 3. Wayside Shrine Grove: stone lantern steps + sacred clearing + ancient tree anchor + stone torii/arch
        LandformRecipe {
            id: "recipe_wayside_shrine_grove".to_string(),
            archetype: DioramaArchetype::WaysideShrineGrove,
            preview_asset_id: "c10_run_wayside_pilgrim_shrine".to_string(),
            display_name_zh: DioramaArchetype::WaysideShrineGrove.display_name_zh().to_string(),
            host_biomes: vec!["emerald_meadow".to_string(), "pine_highland".to_string()],
            footprint_m: [16.0, 21.0],
            min_spacing_m: 85.0,
            preferred_elevation_m: [8.0, 95.0],
            slope_range: [0.0, 0.34],
            water_affinity: 0.05,
            stamps: vec![
                StampPrimitive {
                    op: StampOp::FlattenTo,
                    shape: StampShape::Ellipse,
                    local_offset_xz: [0.0, 0.0],
                    half_extents_xz: [11.5, 11.5],
                    amplitude_m: 0.0,
                    target_rel_y_m: 0.4,
                    step_height_m: 0.5,
                    semantic_material_id: SEMANTIC_MAT_ASHLAR,
                    material_key: "moss_ashlar".to_string(),
                    is_dry_basin: false,
                },
                StampPrimitive {
                    op: StampOp::TerraceStep,
                    shape: StampShape::Ledge,
                    local_offset_xz: [0.0, -5.2],
                    half_extents_xz: [7.5, 5.2],
                    amplitude_m: 1.5,
                    target_rel_y_m: 1.5,
                    step_height_m: 0.5,
                    semantic_material_id: SEMANTIC_MAT_ASHLAR,
                    material_key: "ashlar".to_string(),
                    is_dry_basin: false,
                },
            ],
            prop_anchors: vec![
                PropAnchor {
                    anchor_id: "shrine_bell_pavilion".to_string(),
                    asset_id: "c10_run_vine_broken_belfry".to_string(),
                    role: "shrine_sanctuary".to_string(),
                    local_pos: [0.0, 1.4, -6.2],
                    local_yaw: 0.0,
                    scale: 0.76,
                    as_creature: false,
                    interact_kind: Some("shrine".to_string()),
                    interact_label: "古林石龛钟亭".to_string(),
                    interact_hint: "[E] 在林间石龛祈愿".to_string(),
                },
                PropAnchor {
                    anchor_id: "shrine_offering_altar".to_string(),
                    asset_id: "c1_furn_clockwork_alchemical_workbench".to_string(),
                    role: "offering_table".to_string(),
                    local_pos: [0.0, 0.4, 0.8],
                    local_yaw: 0.0,
                    scale: 1.0,
                    as_creature: false,
                    interact_kind: Some("shrine".to_string()),
                    interact_label: "林龛香火供桌".to_string(),
                    interact_hint: "[E] 献上草药获得祝福".to_string(),
                },
                PropAnchor {
                    anchor_id: "shrine_lustration_basin".to_string(),
                    asset_id: "c5_furn_inn_copper_washbasin_mirror_vanity".to_string(),
                    role: "purification_font".to_string(),
                    local_pos: [4.2, 0.4, 3.6],
                    local_yaw: -0.6,
                    scale: 0.95,
                    as_creature: false,
                    interact_kind: Some("basin".to_string()),
                    interact_label: "净手铜盆石台".to_string(),
                    interact_hint: "[E] 汲取清泉净手".to_string(),
                },
            ],
            fluid_sources: vec![DioramaFluidSource {
                source_id: "shrine_spring_spout".to_string(),
                fluid_kind: "water".to_string(),
                local_pos: [4.2, 1.5, 3.2],
                flow_dir: [0.0, -0.92, 0.39],
                flow_rate_lps: 4.5,
                basin_capacity_l: 450.0,
            }],
            interactables: vec![
                DioramaInteractableAnchor {
                    anchor_id: "shrine_main_altar".to_string(),
                    kind: "shrine".to_string(),
                    label_zh: "道旁古林神龛".to_string(),
                    hint_zh: "[E] 祈祷恢复精力".to_string(),
                    local_pos: [0.0, 0.5, 1.6],
                    radius_m: 3.0,
                    default_state: "pristine".to_string(),
                },
            ],
            ecology_spawn_tags: vec![
                "sacred_grove_peaceful".to_string(),
                "lantern_fireflies".to_string(),
            ],
        },
        // 4. Crystal Basalt Outcrop: hexagonal stepped basalt columns + mineral ore veins + glowing crystals
        LandformRecipe {
            id: "recipe_crystal_basalt_outcrop".to_string(),
            archetype: DioramaArchetype::CrystalBasaltOutcrop,
            preview_asset_id: "c10_udk_crystal_basalt_spire".to_string(),
            display_name_zh: DioramaArchetype::CrystalBasaltOutcrop.display_name_zh().to_string(),
            host_biomes: vec![
                "pine_highland".to_string(),
                "redsand_ridge".to_string(),
                "coastal_cliffs".to_string(),
            ],
            footprint_m: [16.0, 22.0],
            min_spacing_m: 85.0,
            preferred_elevation_m: [18.0, 155.0],
            slope_range: [0.04, 0.65],
            water_affinity: -0.45,
            stamps: vec![
                StampPrimitive {
                    op: StampOp::TerraceStep,
                    shape: StampShape::HexCluster,
                    local_offset_xz: [0.0, -1.5],
                    half_extents_xz: [11.5, 10.5],
                    amplitude_m: 5.0,
                    target_rel_y_m: 0.0,
                    step_height_m: 0.75,
                    semantic_material_id: SEMANTIC_MAT_STONE,
                    material_key: "basalt".to_string(),
                    is_dry_basin: false,
                },
                StampPrimitive {
                    op: StampOp::Add,
                    shape: StampShape::Ellipse,
                    local_offset_xz: [0.0, 0.0],
                    half_extents_xz: [15.0, 14.0],
                    amplitude_m: 1.4,
                    target_rel_y_m: 0.0,
                    step_height_m: 0.5,
                    semantic_material_id: SEMANTIC_MAT_EMISSIVE_RUNE,
                    material_key: "crystal_vein".to_string(),
                    is_dry_basin: false,
                },
            ],
            prop_anchors: vec![
                PropAnchor {
                    anchor_id: "basalt_assay_trough".to_string(),
                    asset_id: "c4_ca_furn_basalt_quenching_oil_trough".to_string(),
                    role: "mineral_trough".to_string(),
                    local_pos: [-4.4, 0.8, 5.2],
                    local_yaw: 0.42,
                    scale: 1.05,
                    as_creature: false,
                    interact_kind: Some("basin".to_string()),
                    interact_label: "玄武岩淘矿淬火槽".to_string(),
                    interact_hint: "[E] 检视矿槽与晶砂".to_string(),
                },
                PropAnchor {
                    anchor_id: "basalt_survey_bench".to_string(),
                    asset_id: "c1_furn_clockwork_alchemical_workbench".to_string(),
                    role: "crystal_workbench".to_string(),
                    local_pos: [4.8, 0.7, 4.6],
                    local_yaw: -0.65,
                    scale: 0.96,
                    as_creature: false,
                    interact_kind: Some("ore_vein".to_string()),
                    interact_label: "晶簇勘探炼金台".to_string(),
                    interact_hint: "[E] 提炼晶簇矿样".to_string(),
                },
                PropAnchor {
                    anchor_id: "basalt_prospector_hammer".to_string(),
                    asset_id: "c2_wep_copperanvil_runic_warhammer".to_string(),
                    role: "mining_relic".to_string(),
                    local_pos: [-1.8, 1.2, 4.0],
                    local_yaw: 0.35,
                    scale: 1.15,
                    as_creature: false,
                    interact_kind: None,
                    interact_label: "矮人符文矿锤".to_string(),
                    interact_hint: "".to_string(),
                },
            ],
            fluid_sources: vec![],
            interactables: vec![
                DioramaInteractableAnchor {
                    anchor_id: "crystal_vein_primary".to_string(),
                    kind: "ore_vein".to_string(),
                    label_zh: "高能辉晶矿脉".to_string(),
                    hint_zh: "[E] 采集辉晶原矿".to_string(),
                    local_pos: [0.0, 1.4, 2.4],
                    radius_m: 2.8,
                    default_state: "rich".to_string(),
                },
                DioramaInteractableAnchor {
                    anchor_id: "crystal_vein_flank".to_string(),
                    kind: "ore_vein".to_string(),
                    label_zh: "玄武柱侧翼矿簇".to_string(),
                    hint_zh: "[E] 采集玄武晶石".to_string(),
                    local_pos: [-6.4, 1.0, 0.5],
                    radius_m: 2.5,
                    default_state: "rich".to_string(),
                },
            ],
            ecology_spawn_tags: vec![
                "highland_mineral_fauna".to_string(),
                "basalt_resonance".to_string(),
                "cfam_wolf_grey_pack".to_string(),
            ],
        },
        // 5. Coastal Sea Arch Cove: White-Gull-Bay style curved headland + tidal sandbar + pier ruins + sea arch
        LandformRecipe {
            id: "recipe_coastal_sea_arch_cove".to_string(),
            archetype: DioramaArchetype::CoastalSeaArchCove,
            preview_asset_id: "c2_sea_island_whitegull_freshwater_cove".to_string(),
            display_name_zh: DioramaArchetype::CoastalSeaArchCove.display_name_zh().to_string(),
            host_biomes: vec!["coastal_cliffs".to_string(), "river_gorge".to_string()],
            footprint_m: [20.0, 26.0],
            min_spacing_m: 95.0,
            preferred_elevation_m: [-1.0, 32.0],
            slope_range: [0.0, 0.55],
            water_affinity: 1.0,
            stamps: vec![
                StampPrimitive {
                    op: StampOp::Add,
                    shape: StampShape::Crescent,
                    local_offset_xz: [0.0, -4.0],
                    half_extents_xz: [16.5, 13.0],
                    amplitude_m: 5.8,
                    target_rel_y_m: 0.0,
                    step_height_m: 0.5,
                    semantic_material_id: SEMANTIC_MAT_STONE,
                    material_key: "limestone".to_string(),
                    is_dry_basin: false,
                },
                StampPrimitive {
                    op: StampOp::BasinCarve,
                    shape: StampShape::Ellipse,
                    local_offset_xz: [0.0, 5.5],
                    half_extents_xz: [9.5, 7.5],
                    amplitude_m: 2.1,
                    target_rel_y_m: -1.8,
                    step_height_m: 0.5,
                    semantic_material_id: SEMANTIC_MAT_SAND,
                    material_key: "sand".to_string(),
                    is_dry_basin: true,
                },
                StampPrimitive {
                    op: StampOp::FlattenTo,
                    shape: StampShape::Ellipse,
                    local_offset_xz: [7.8, 3.0],
                    half_extents_xz: [6.5, 5.2],
                    amplitude_m: 0.0,
                    target_rel_y_m: 0.8,
                    step_height_m: 0.5,
                    semantic_material_id: SEMANTIC_MAT_SAND,
                    material_key: "sand".to_string(),
                    is_dry_basin: false,
                },
            ],
            prop_anchors: vec![
                PropAnchor {
                    anchor_id: "cove_pier_ruin_shed".to_string(),
                    asset_id: "c6_homeland_human_postroad_stable".to_string(),
                    role: "pier_shelter_ruin".to_string(),
                    local_pos: [8.2, 0.8, 3.2],
                    local_yaw: -1.15,
                    scale: 0.78,
                    as_creature: false,
                    interact_kind: None,
                    interact_label: "海湾旧木栈棚".to_string(),
                    interact_hint: "".to_string(),
                },
                PropAnchor {
                    anchor_id: "cove_wharf_ledger_counter".to_string(),
                    asset_id: "c1_furn_oak_abacus_shop_counter".to_string(),
                    role: "wharf_cargo_prop".to_string(),
                    local_pos: [4.2, 0.6, 5.4],
                    local_yaw: -0.4,
                    scale: 1.0,
                    as_creature: false,
                    interact_kind: Some("chest".to_string()),
                    interact_label: "白鸥湾残桥货柜".to_string(),
                    interact_hint: "[E] 搜寻海湾遗留补给".to_string(),
                },
                PropAnchor {
                    anchor_id: "cove_brass_basin".to_string(),
                    asset_id: "c5_furn_inn_copper_washbasin_mirror_vanity".to_string(),
                    role: "salvaged_nautical_prop".to_string(),
                    local_pos: [-6.2, 0.9, 2.4],
                    local_yaw: 0.7,
                    scale: 0.92,
                    as_creature: false,
                    interact_kind: Some("basin".to_string()),
                    interact_label: "海湾淡水接泉铜盆".to_string(),
                    interact_hint: "[E] 汲取白鸥湾淡水泉".to_string(),
                },
            ],
            fluid_sources: vec![DioramaFluidSource {
                source_id: "whitegull_freshwater_spring".to_string(),
                fluid_kind: "water".to_string(),
                local_pos: [-5.8, 4.0, -5.8],
                flow_dir: [0.32, -0.76, 0.56],
                flow_rate_lps: 24.0,
                basin_capacity_l: 16000.0,
            }],
            interactables: vec![
                DioramaInteractableAnchor {
                    anchor_id: "cove_smuggler_chest".to_string(),
                    kind: "chest".to_string(),
                    label_zh: "白鸥湾潮汐秘箱".to_string(),
                    hint_zh: "[E] 开启潮汐秘箱".to_string(),
                    local_pos: [-7.0, 0.8, 5.0],
                    radius_m: 2.5,
                    default_state: "unopened".to_string(),
                },
                DioramaInteractableAnchor {
                    anchor_id: "cove_driftwood_campfire".to_string(),
                    kind: "campfire".to_string(),
                    label_zh: "沙洲浮木篝火".to_string(),
                    hint_zh: "[E] 点燃或熄灭沙洲篝火".to_string(),
                    local_pos: [1.8, 0.6, 8.8],
                    radius_m: 2.5,
                    default_state: "lit".to_string(),
                },
            ],
            ecology_spawn_tags: vec![
                "whitegull_coastal_seabirds".to_string(),
                "tidal_reef_ecology".to_string(),
            ],
        },
        // 6. Shepherd Terraced Hollow: dry-stone meadow walls + windmill/well clearing + wildflower patches
        LandformRecipe {
            id: "recipe_shepherd_terraced_hollow".to_string(),
            archetype: DioramaArchetype::ShepherdTerracedHollow,
            preview_asset_id: "c5_rur_shepherd_terraced_hollow".to_string(),
            display_name_zh: DioramaArchetype::ShepherdTerracedHollow.display_name_zh().to_string(),
            host_biomes: vec!["emerald_meadow".to_string()],
            footprint_m: [19.0, 25.0],
            min_spacing_m: 90.0,
            preferred_elevation_m: [8.0, 68.0],
            slope_range: [0.0, 0.30],
            water_affinity: 0.0,
            stamps: vec![
                StampPrimitive {
                    op: StampOp::FlattenTo,
                    shape: StampShape::Ellipse,
                    local_offset_xz: [0.0, 0.0],
                    half_extents_xz: [13.5, 12.0],
                    amplitude_m: 0.0,
                    target_rel_y_m: 0.0,
                    step_height_m: 0.5,
                    semantic_material_id: SEMANTIC_MAT_SOIL,
                    material_key: "meadow_soil".to_string(),
                    is_dry_basin: false,
                },
                StampPrimitive {
                    op: StampOp::TerraceStep,
                    shape: StampShape::Crescent,
                    local_offset_xz: [0.0, -5.0],
                    half_extents_xz: [16.5, 13.5],
                    amplitude_m: 2.0,
                    target_rel_y_m: 0.0,
                    step_height_m: 0.5,
                    semantic_material_id: SEMANTIC_MAT_FOLIAGE,
                    material_key: "meadow_terrace".to_string(),
                    is_dry_basin: false,
                },
            ],
            prop_anchors: vec![
                PropAnchor {
                    anchor_id: "shepherd_windmill_estate".to_string(),
                    asset_id: "c9_blp_windmill_granary_estate".to_string(),
                    role: "windmill_focal".to_string(),
                    local_pos: [-4.5, 0.0, -3.6],
                    local_yaw: 0.35,
                    scale: 0.80,
                    as_creature: false,
                    interact_kind: None,
                    interact_label: "梯洼风车粮仓".to_string(),
                    interact_hint: "".to_string(),
                },
                PropAnchor {
                    anchor_id: "shepherd_fold_stable".to_string(),
                    asset_id: "c6_homeland_human_postroad_stable".to_string(),
                    role: "sheepfold_barn".to_string(),
                    local_pos: [7.8, 0.0, -1.8],
                    local_yaw: -0.92,
                    scale: 0.82,
                    as_creature: false,
                    interact_kind: None,
                    interact_label: "石垣牧棚".to_string(),
                    interact_hint: "".to_string(),
                },
                PropAnchor {
                    anchor_id: "shepherd_water_trough".to_string(),
                    asset_id: "c4_ca_furn_basalt_quenching_oil_trough".to_string(),
                    role: "livestock_trough".to_string(),
                    local_pos: [3.2, 0.0, 5.2],
                    local_yaw: 0.15,
                    scale: 0.95,
                    as_creature: false,
                    interact_kind: Some("basin".to_string()),
                    interact_label: "牧场石饮水槽".to_string(),
                    interact_hint: "[E] 为干涸饮水槽注水".to_string(),
                },
            ],
            fluid_sources: vec![DioramaFluidSource {
                source_id: "shepherd_well_spring".to_string(),
                fluid_kind: "water".to_string(),
                local_pos: [1.5, 1.0, 5.8],
                flow_dir: [0.0, -1.0, 0.0],
                flow_rate_lps: 5.5,
                basin_capacity_l: 1800.0,
            }],
            interactables: vec![
                DioramaInteractableAnchor {
                    anchor_id: "shepherd_stone_well".to_string(),
                    kind: "basin".to_string(),
                    label_zh: "梯洼古石井".to_string(),
                    hint_zh: "[E] 摇动辘轳取井水".to_string(),
                    local_pos: [1.5, 0.2, 6.2],
                    radius_m: 2.5,
                    default_state: "dry".to_string(),
                },
                DioramaInteractableAnchor {
                    anchor_id: "shepherd_hearth_campfire".to_string(),
                    kind: "campfire".to_string(),
                    label_zh: "牧人暖灶营火".to_string(),
                    hint_zh: "[E] 围炉歇息或拨火".to_string(),
                    local_pos: [-2.8, 0.1, 6.4],
                    radius_m: 2.5,
                    default_state: "lit".to_string(),
                },
            ],
            ecology_spawn_tags: vec![
                "pastoral_meadow_flock".to_string(),
                "wildflower_pollinators".to_string(),
            ],
        },
        // 7. Sunken Waystone Ring: mossy monolith ring + sunken flagstone depression + buried chest/relic socket
        LandformRecipe {
            id: "recipe_sunken_waystone_ring".to_string(),
            archetype: DioramaArchetype::SunkenWaystoneRing,
            preview_asset_id: "c10_run_sunken_waystone_ring".to_string(),
            display_name_zh: DioramaArchetype::SunkenWaystoneRing.display_name_zh().to_string(),
            host_biomes: vec![
                "emerald_meadow".to_string(),
                "pine_highland".to_string(),
                "redsand_ridge".to_string(),
            ],
            footprint_m: [15.0, 20.0],
            min_spacing_m: 85.0,
            preferred_elevation_m: [10.0, 120.0],
            slope_range: [0.0, 0.28],
            water_affinity: -0.2,
            stamps: vec![
                StampPrimitive {
                    op: StampOp::Carve,
                    shape: StampShape::Ellipse,
                    local_offset_xz: [0.0, 0.0],
                    half_extents_xz: [8.8, 8.8],
                    amplitude_m: 1.5,
                    target_rel_y_m: -1.4,
                    step_height_m: 0.5,
                    semantic_material_id: SEMANTIC_MAT_ASHLAR,
                    material_key: "flagstone".to_string(),
                    is_dry_basin: false,
                },
                StampPrimitive {
                    op: StampOp::Add,
                    shape: StampShape::Ring,
                    local_offset_xz: [0.0, 0.0],
                    half_extents_xz: [12.5, 12.5],
                    amplitude_m: 1.8,
                    target_rel_y_m: 0.0,
                    step_height_m: 0.5,
                    semantic_material_id: SEMANTIC_MAT_STONE,
                    material_key: "mossy_stone".to_string(),
                    is_dry_basin: false,
                },
            ],
            prop_anchors: vec![
                PropAnchor {
                    anchor_id: "waystone_north_bastion".to_string(),
                    asset_id: "c10_run_vine_broken_belfry".to_string(),
                    role: "monolith_ruin".to_string(),
                    local_pos: [0.0, 0.8, -10.8],
                    local_yaw: 0.0,
                    scale: 0.68,
                    as_creature: false,
                    interact_kind: None,
                    interact_label: "界碑北垣残塔".to_string(),
                    interact_hint: "".to_string(),
                },
                PropAnchor {
                    anchor_id: "waystone_relic_blade".to_string(),
                    asset_id: "c9_wpn_dawn_giltridge_longsword".to_string(),
                    role: "buried_relic".to_string(),
                    local_pos: [0.0, -1.1, 0.0],
                    local_yaw: 0.4,
                    scale: 1.25,
                    as_creature: false,
                    interact_kind: Some("shrine".to_string()),
                    interact_label: "环心古剑界碑".to_string(),
                    interact_hint: "[E] 共鸣沉没界碑".to_string(),
                },
                PropAnchor {
                    anchor_id: "waystone_inscription_desk".to_string(),
                    asset_id: "c1_furn_clockwork_alchemical_workbench".to_string(),
                    role: "astro_plinth".to_string(),
                    local_pos: [4.6, -1.0, 2.2],
                    local_yaw: -1.2,
                    scale: 0.90,
                    as_creature: false,
                    interact_kind: None,
                    interact_label: "星象铭文石台".to_string(),
                    interact_hint: "".to_string(),
                },
            ],
            fluid_sources: vec![],
            interactables: vec![
                DioramaInteractableAnchor {
                    anchor_id: "waystone_buried_chest".to_string(),
                    kind: "chest".to_string(),
                    label_zh: "沉没石环古匣".to_string(),
                    hint_zh: "[E] 发掘埋藏古匣".to_string(),
                    local_pos: [-3.4, -1.1, 2.8],
                    radius_m: 2.6,
                    default_state: "unopened".to_string(),
                },
                DioramaInteractableAnchor {
                    anchor_id: "waystone_central_obelisk".to_string(),
                    kind: "shrine".to_string(),
                    label_zh: "青苔界碑共鸣石".to_string(),
                    hint_zh: "[E] 激活界碑记忆".to_string(),
                    local_pos: [0.0, -1.0, -2.4],
                    radius_m: 2.8,
                    default_state: "dormant".to_string(),
                },
            ],
            ecology_spawn_tags: vec![
                "ancient_waystone_wisps".to_string(),
                "ruin_patrol".to_string(),
                "cfam_wolf_grey_pack".to_string(),
            ],
        },
        // 8. Bandit Watch Crag: elevated rocky ledge + palisade overlook + campfire pit + supply crates
        LandformRecipe {
            id: "recipe_bandit_watch_crag".to_string(),
            archetype: DioramaArchetype::BanditWatchCrag,
            preview_asset_id: "c8_rnd_bandit_watch_crag".to_string(),
            display_name_zh: DioramaArchetype::BanditWatchCrag.display_name_zh().to_string(),
            host_biomes: vec![
                "redsand_ridge".to_string(),
                "pine_highland".to_string(),
                "emerald_meadow".to_string(),
            ],
            footprint_m: [16.0, 22.0],
            min_spacing_m: 85.0,
            preferred_elevation_m: [22.0, 145.0],
            slope_range: [0.05, 0.58],
            water_affinity: -0.55,
            stamps: vec![
                StampPrimitive {
                    op: StampOp::Add,
                    shape: StampShape::Ledge,
                    local_offset_xz: [0.0, 0.0],
                    half_extents_xz: [11.5, 9.5],
                    amplitude_m: 4.2,
                    target_rel_y_m: 4.2,
                    step_height_m: 0.5,
                    semantic_material_id: SEMANTIC_MAT_STONE,
                    material_key: "crag_rock".to_string(),
                    is_dry_basin: false,
                },
                StampPrimitive {
                    op: StampOp::FlattenTo,
                    shape: StampShape::Ellipse,
                    local_offset_xz: [0.0, 0.5],
                    half_extents_xz: [8.5, 7.2],
                    amplitude_m: 0.0,
                    target_rel_y_m: 4.2,
                    step_height_m: 0.5,
                    semantic_material_id: SEMANTIC_MAT_SOIL,
                    material_key: "packed_earth".to_string(),
                    is_dry_basin: false,
                },
            ],
            prop_anchors: vec![
                PropAnchor {
                    anchor_id: "crag_lookout_shelter".to_string(),
                    asset_id: "c6_homeland_human_postroad_stable".to_string(),
                    role: "palisade_lookout".to_string(),
                    local_pos: [-4.2, 4.1, -3.2],
                    local_yaw: 0.45,
                    scale: 0.74,
                    as_creature: false,
                    interact_kind: None,
                    interact_label: "峭壁木栅哨棚".to_string(),
                    interact_hint: "".to_string(),
                },
                PropAnchor {
                    anchor_id: "crag_supply_counter".to_string(),
                    asset_id: "c1_furn_oak_abacus_shop_counter".to_string(),
                    role: "supply_crates".to_string(),
                    local_pos: [4.4, 4.1, -1.2],
                    local_yaw: -0.75,
                    scale: 1.0,
                    as_creature: false,
                    interact_kind: Some("chest".to_string()),
                    interact_label: "劫掠物资账台".to_string(),
                    interact_hint: "[E] 搜刮匪徒补给".to_string(),
                },
                PropAnchor {
                    anchor_id: "crag_quench_trough".to_string(),
                    asset_id: "c4_ca_furn_basalt_quenching_oil_trough".to_string(),
                    role: "camp_trough".to_string(),
                    local_pos: [5.0, 4.1, 2.4],
                    local_yaw: -1.1,
                    scale: 0.92,
                    as_creature: false,
                    interact_kind: Some("basin".to_string()),
                    interact_label: "营地淬火石槽".to_string(),
                    interact_hint: "[E] 检视营地石槽".to_string(),
                },
                PropAnchor {
                    anchor_id: "crag_looted_warhammer".to_string(),
                    asset_id: "c2_wep_copperanvil_runic_warhammer".to_string(),
                    role: "weapon_stash".to_string(),
                    local_pos: [3.2, 4.1, -2.5],
                    local_yaw: 0.9,
                    scale: 1.12,
                    as_creature: false,
                    interact_kind: None,
                    interact_label: "劫掠符文战锤".to_string(),
                    interact_hint: "".to_string(),
                },
            ],
            fluid_sources: vec![],
            interactables: vec![
                DioramaInteractableAnchor {
                    anchor_id: "crag_campfire_pit".to_string(),
                    kind: "campfire".to_string(),
                    label_zh: "峭壁瞭望篝火".to_string(),
                    hint_zh: "[E] 拨动营火或休整".to_string(),
                    local_pos: [0.0, 4.2, 1.8],
                    radius_m: 2.6,
                    default_state: "lit".to_string(),
                },
                DioramaInteractableAnchor {
                    anchor_id: "crag_plunder_chest".to_string(),
                    kind: "chest".to_string(),
                    label_zh: "峭壁劫掠宝箱".to_string(),
                    hint_zh: "[E] 撬开劫掠宝箱".to_string(),
                    local_pos: [-4.8, 4.2, 2.6],
                    radius_m: 2.5,
                    default_state: "unopened".to_string(),
                },
                DioramaInteractableAnchor {
                    anchor_id: "crag_iron_vein".to_string(),
                    kind: "ore_vein".to_string(),
                    label_zh: "崖壁露头铁矿".to_string(),
                    hint_zh: "[E] 挖掘铁矿脉".to_string(),
                    local_pos: [-8.2, 2.2, 5.2],
                    radius_m: 2.4,
                    default_state: "rich".to_string(),
                },
            ],
            ecology_spawn_tags: vec![
                "bandit_lookout_camp".to_string(),
                "scavenger_raiders".to_string(),
                "cfam_goblin_camp_scavenger".to_string(),
                "cfam_wolf_grey_pack".to_string(),
            ],
        },
    ]
}

/// Convert terrain biome code to canonical snake_case ID matching `SeedTerrainStreamer`.
pub const fn biome_code_to_str(code: u8) -> &'static str {
    match code {
        TERRAIN_BIOME_PINE_HIGHLAND => "pine_highland",
        TERRAIN_BIOME_REDSAND_RIDGE => "redsand_ridge",
        TERRAIN_BIOME_RIVER_GORGE => "river_gorge",
        TERRAIN_BIOME_COASTAL_CLIFFS => "coastal_cliffs",
        _ => "emerald_meadow",
    }
}

// ============================================================================
// Internal Causal Geography Solver & Terrain Sampler (Parity with SeedWorldGenNode)
// ============================================================================

#[derive(Debug, Clone)]
struct CandidateSite {
    wx: f32,
    wz: f32,
    sample: TerrainSample,
    prominence_m: f32,
}

fn build_causal_candidate_pool(
    world_seed: u64,
    center_x: f32,
    center_z: f32,
    radius_m: f32,
    capital_rects: &[CapitalMaskRect],
) -> Vec<CandidateSite> {
    let mut rng = SeedRng::from_seed(world_seed).fork(
        "micro_landscape_candidates",
        quantize_region_salt(center_x, center_z, radius_m),
    );
    let sample_count: usize = 360;
    let golden_angle = PI * (3.0 - 5.0_f64.sqrt());
    let mut pool = Vec::with_capacity(sample_count);

    for i in 0..sample_count {
        let frac = (i as f64 + 0.5) / (sample_count as f64);
        let r = f64::from(radius_m) * (0.14 + 0.84 * frac.sqrt());
        let theta = (i as f64) * golden_angle + f64::from(rng.next_f32()) * 0.22;
        let wx = center_x + (r * theta.cos()) as f32;
        let wz = center_z + (r * theta.sin()) as f32;

        // Preliminary rejection with base clearance so we only survey open wilderness.
        if capital_rects
            .iter()
            .any(|rect| rect.overlaps_circle(wx, wz, 22.0 + DEFAULT_CAPITAL_CLEARANCE_M))
        {
            continue;
        }

        let sample = sample_base_terrain(world_seed, f64::from(wx), f64::from(wz));
        if sample.height_m < -2.5 || sample.height_m > 178.0 {
            continue;
        }

        // Measure local prominence against a 28m ring (positive = ridge/crag, negative = valley/hollow).
        let h_n = evaluate_procedural_terrain_raw(world_seed, f64::from(wx), f64::from(wz - 28.0)).0;
        let h_s = evaluate_procedural_terrain_raw(world_seed, f64::from(wx), f64::from(wz + 28.0)).0;
        let h_w = evaluate_procedural_terrain_raw(world_seed, f64::from(wx - 28.0), f64::from(wz)).0;
        let h_e = evaluate_procedural_terrain_raw(world_seed, f64::from(wx + 28.0), f64::from(wz)).0;
        let ring_avg = (h_n + h_s + h_w + h_e) * 0.25;
        let prominence_m = sample.height_m - ring_avg;

        pool.push(CandidateSite {
            wx,
            wz,
            sample,
            prominence_m,
        });
    }

    pool
}

fn pick_best_candidate_for_recipe(
    world_seed: u64,
    recipe: &LandformRecipe,
    candidates: &[CandidateSite],
    capital_rects: &[CapitalMaskRect],
    placed: &[MicroLandscapeInstance],
    ordinal: usize,
) -> Option<MicroLandscapeInstance> {
    let mut inst_rng = SeedRng::from_seed(world_seed).fork(
        recipe.archetype.as_str(),
        (ordinal as u64).wrapping_mul(0x9E37_79B9_7F4A_7C15),
    );
    let radius_m = recipe.footprint_m[0]
        + (recipe.footprint_m[1] - recipe.footprint_m[0]) * inst_rng.next_f32();
    let outer_radius = radius_m + 6.0;
    let capital_check_radius = outer_radius + DEFAULT_CAPITAL_CLEARANCE_M;

    let mut best_idx: Option<usize> = None;
    let mut best_score = f32::NEG_INFINITY;

    for (idx, cand) in candidates.iter().enumerate() {
        // 1. Strict zero-overlap check against every Capital mask rectangle.
        if capital_rects
            .iter()
            .any(|rect| rect.overlaps_circle(cand.wx, cand.wz, capital_check_radius))
        {
            continue;
        }

        // 2. Strict zero-overlap check against all previously placed dioramas.
        let mut overlaps_existing = false;
        for other in placed {
            let dx = cand.wx - other.world_pos[0];
            let dz = cand.wz - other.world_pos[2];
            let min_dist = outer_radius + other.terrain_stamp.outer_radius_m + DEFAULT_INTER_DIORAMA_GAP_M;
            let same_type_bonus = if other.archetype == recipe.archetype {
                recipe.min_spacing_m
            } else {
                0.0
            };
            let req_dist = min_dist.max(same_type_bonus);
            if dx * dx + dz * dz < req_dist * req_dist {
                overlaps_existing = true;
                break;
            }
        }
        if overlaps_existing {
            continue;
        }

        let score = score_candidate_for_recipe(recipe, cand);
        if score > best_score {
            best_score = score;
            best_idx = Some(idx);
        }
    }

    let chosen = &candidates[best_idx?];
    let local_seed = inst_rng.next_u64();

    // Causal yaw orientation:
    // - Waterfall, watch crag, coastal arch orient along downhill / seaward slope!
    // - Aqueduct spans perpendicular to downhill/valley channel!
    // - Grove / hollow / waystone face gently downslope with subtle seed variation!
    let downhill_yaw = chosen.sample.downhill_xz[0].atan2(chosen.sample.downhill_xz[1]);
    let jitter_yaw = (inst_rng.next_f32() - 0.5) * 0.35;
    let yaw = match recipe.archetype {
        DioramaArchetype::WaterfallPlungeGorge
        | DioramaArchetype::BanditWatchCrag
        | DioramaArchetype::CoastalSeaArchCove => downhill_yaw,
        DioramaArchetype::AncientAqueductRuinCrossing => downhill_yaw + (PI as f32 * 0.5),
        _ => downhill_yaw + jitter_yaw,
    };

    let base_y = chosen.sample.height_m;
    let terrain_stamp = TerrainStamp {
        center_xz: [round3(chosen.wx), round3(chosen.wz)],
        base_y: round3(base_y),
        yaw: round3(yaw),
        inner_radius_m: round3(radius_m * 0.72),
        outer_radius_m: round3(outer_radius),
        blend_feather_m: round3(outer_radius - radius_m * 0.72),
        ops: recipe.stamps.clone(),
    };

    let inst_id = format!(
        "diorama_{}_{:02}_{:06x}",
        recipe.archetype.as_str(),
        ordinal,
        local_seed & 0x00FF_FFFF
    );

    Some(MicroLandscapeInstance {
        id: inst_id,
        archetype: recipe.archetype,
        recipe_id: recipe.id.clone(),
        preview_asset_id: recipe.preview_asset_id.clone(),
        display_name_zh: recipe.display_name_zh.clone(),
        biome: biome_code_to_str(chosen.sample.biome_code).to_string(),
        world_pos: [round3(chosen.wx), round3(base_y), round3(chosen.wz)],
        yaw: round3(yaw),
        radius_m: round3(radius_m),
        terrain_stamp,
        prop_anchors: recipe.prop_anchors.clone(),
        fluid_sources: recipe.fluid_sources.clone(),
        interactables: recipe.interactables.clone(),
        ecology_spawn_tags: recipe.ecology_spawn_tags.clone(),
        causal_score: round3(best_score),
        local_seed,
    })
}

fn score_candidate_for_recipe(recipe: &LandformRecipe, cand: &CandidateSite) -> f32 {
    let biome_name = biome_code_to_str(cand.sample.biome_code);
    let mut score = 0.0_f32;

    if recipe.host_biomes.iter().any(|b| b == biome_name) {
        score += 36.0;
    }

    // Elevation suitability band.
    let h = cand.sample.height_m;
    let [h_min, h_max] = recipe.preferred_elevation_m;
    if h >= h_min && h <= h_max {
        score += 20.0;
    } else {
        let dist = if h < h_min { h_min - h } else { h - h_max };
        score -= (dist * 0.45).min(30.0);
    }

    // Slope suitability band.
    let s = cand.sample.slope_ratio;
    let [s_min, s_max] = recipe.slope_range;
    if s >= s_min && s <= s_max {
        score += 18.0;
    } else {
        let diff = if s < s_min { s_min - s } else { s - s_max };
        score -= (diff * 40.0).min(24.0);
    }

    // Water & geomorphology causality bonuses.
    let water_signal = cand.sample.river_channel_w.max(cand.sample.coast_band_w);
    if recipe.water_affinity > 0.0 {
        score += water_signal * 28.0 * recipe.water_affinity;
    } else if recipe.water_affinity < 0.0 {
        score -= water_signal * 24.0 * recipe.water_affinity.abs();
    }

    match recipe.archetype {
        DioramaArchetype::WaterfallPlungeGorge => {
            score += cand.sample.river_channel_w * 26.0 + (s * 24.0).min(16.0);
        }
        DioramaArchetype::CoastalSeaArchCove => {
            score += cand.sample.coast_band_w * 42.0;
            if h >= -0.5 && h <= 18.0 {
                score += 18.0;
            }
        }
        DioramaArchetype::BanditWatchCrag => {
            score += cand.prominence_m.clamp(-8.0, 18.0) * 1.8;
        }
        DioramaArchetype::AncientAqueductRuinCrossing => {
            score += cand.sample.river_channel_w * 22.0 + (-cand.prominence_m).clamp(-6.0, 12.0) * 1.2;
        }
        DioramaArchetype::ShepherdTerracedHollow => {
            score += (-cand.prominence_m).clamp(-4.0, 10.0) * 1.1;
            if s < 0.18 {
                score += 12.0;
            }
        }
        DioramaArchetype::CrystalBasaltOutcrop => {
            if cand.sample.biome_code == TERRAIN_BIOME_REDSAND_RIDGE
                || cand.sample.biome_code == TERRAIN_BIOME_PINE_HIGHLAND
            {
                score += 14.0;
            }
            score += cand.prominence_m.clamp(-4.0, 12.0) * 0.9;
        }
        DioramaArchetype::WaysideShrineGrove | DioramaArchetype::SunkenWaystoneRing => {
            if s < 0.20 {
                score += 14.0;
            }
        }
    }

    score
}

fn choose_biome_scatter_spec(
    biome_code: u8,
    slope_ratio: f32,
    height_m: f32,
    roll: f32,
) -> (ScatterKind, &'static str, bool, u16, [f32; 3], f32) {
    // Real `.glb` catalog ruins & camp props on flat dry ground
    if roll < 0.11 && slope_ratio < 0.26 {
        return (
            ScatterKind::RuinFragment,
            "c10_run_vine_broken_belfry",
            true,
            SEMANTIC_MAT_ASHLAR,
            [0.72, 0.71, 0.67],
            0.42,
        );
    }
    if roll < 0.24 && slope_ratio < 0.28 {
        let (prop_id, tint) = if biome_code == TERRAIN_BIOME_REDSAND_RIDGE
            || biome_code == TERRAIN_BIOME_PINE_HIGHLAND
        {
            ("c4_ca_furn_basalt_quenching_oil_trough", [0.46, 0.48, 0.52])
        } else if biome_code == TERRAIN_BIOME_COASTAL_CLIFFS {
            ("c5_furn_inn_copper_washbasin_mirror_vanity", [0.68, 0.52, 0.38])
        } else if roll < 0.18 {
            ("c1_furn_oak_abacus_shop_counter", [0.64, 0.49, 0.34])
        } else {
            ("c1_furn_clockwork_alchemical_workbench", [0.58, 0.54, 0.44])
        };
        return (
            ScatterKind::CampProp,
            prop_id,
            true,
            SEMANTIC_MAT_TIMBER,
            tint,
            0.95,
        );
    }

    // Mineral ore veins on steep scarps, redsand ridges, highlands, and gorges
    if (roll < 0.38 && (slope_ratio >= 0.22 || biome_code == TERRAIN_BIOME_REDSAND_RIDGE || biome_code == TERRAIN_BIOME_PINE_HIGHLAND))
        || roll < 0.30
    {
        let tint = match biome_code {
            TERRAIN_BIOME_REDSAND_RIDGE => [0.84, 0.50, 0.24],
            TERRAIN_BIOME_RIVER_GORGE | TERRAIN_BIOME_COASTAL_CLIFFS => [0.32, 0.72, 0.80],
            _ => [0.52, 0.68, 0.86],
        };
        return (
            ScatterKind::MineralVein,
            "procedural_mineral_crystal_vein",
            false,
            SEMANTIC_MAT_EMISSIVE_RUNE,
            tint,
            1.05,
        );
    }

    // Sculpted landmark trees on gentle dry slopes below alpine snowline
    if roll < 0.60 && slope_ratio < 0.32 && height_m > 3.2 && height_m < 142.0 {
        let tint = match biome_code {
            TERRAIN_BIOME_PINE_HIGHLAND => [0.18, 0.38, 0.24],
            TERRAIN_BIOME_REDSAND_RIDGE => [0.46, 0.44, 0.22],
            TERRAIN_BIOME_RIVER_GORGE => [0.22, 0.46, 0.30],
            TERRAIN_BIOME_COASTAL_CLIFFS => [0.28, 0.48, 0.30],
            _ => [0.26, 0.52, 0.24],
        };
        return (
            ScatterKind::LandmarkTree,
            "procedural_landmark_tree_canopy",
            false,
            SEMANTIC_MAT_FOLIAGE,
            tint,
            1.15,
        );
    }

    // Vibrant wildflower patches in meadows, riverbanks, and sunny clearings
    if roll < 0.82 && slope_ratio < 0.34 && height_m > 2.4 && height_m < 130.0 {
        let tint = match biome_code {
            TERRAIN_BIOME_REDSAND_RIDGE => [0.88, 0.62, 0.22],
            TERRAIN_BIOME_PINE_HIGHLAND => [0.62, 0.54, 0.88],
            TERRAIN_BIOME_RIVER_GORGE => [0.36, 0.76, 0.82],
            TERRAIN_BIOME_COASTAL_CLIFFS => [0.92, 0.84, 0.46],
            _ => [0.92, 0.74, 0.26],
        };
        return (
            ScatterKind::WildflowerPatch,
            "procedural_wildflower_bouquet",
            false,
            SEMANTIC_MAT_FOLIAGE,
            tint,
            1.0,
        );
    }

    // Eroded stratified boulder clusters everywhere else
    let rock_tint = match biome_code {
        TERRAIN_BIOME_REDSAND_RIDGE => [0.68, 0.40, 0.25],
        TERRAIN_BIOME_COASTAL_CLIFFS => [0.32, 0.35, 0.39],
        TERRAIN_BIOME_RIVER_GORGE => [0.38, 0.42, 0.44],
        TERRAIN_BIOME_PINE_HIGHLAND => [0.50, 0.52, 0.54],
        _ => [0.52, 0.53, 0.48],
    };
    (
        ScatterKind::BoulderCluster,
        "procedural_stratified_boulder_cluster",
        false,
        SEMANTIC_MAT_STONE,
        rock_tint,
        1.1,
    )
}

fn evaluate_shape_weight(shape: StampShape, lu: f32, lv: f32, rx: f32, rz: f32) -> f32 {
    let nx = lu / rx;
    let nz = lv / rz;
    match shape {
        StampShape::Ellipse => {
            let d = (nx * nx + nz * nz).sqrt();
            1.0 - smootherstep_f32(0.25, 1.0, d)
        }
        StampShape::Crescent => {
            let outer = (nx * nx + nz * nz).sqrt();
            let inner_nz = (lv - rz * 0.42) / (rz * 0.68);
            let inner_nx = lu / (rx * 0.66);
            let inner = (inner_nx * inner_nx + inner_nz * inner_nz).sqrt();
            let w_outer = 1.0 - smootherstep_f32(0.55, 1.0, outer);
            let w_cut = smootherstep_f32(0.55, 1.0, inner);
            (w_outer * w_cut).clamp(0.0, 1.0)
        }
        StampShape::Channel => {
            let across = 1.0 - smootherstep_f32(0.35, 1.0, nx.abs());
            let along = 1.0 - smootherstep_f32(0.65, 1.0, nz.abs());
            (across * along).clamp(0.0, 1.0)
        }
        StampShape::HexCluster => {
            let d = (nx * nx + nz * nz).sqrt();
            if d >= 1.0 {
                return 0.0;
            }
            // Hexagonal column cluster modulation producing distinct stepped basalt columns.
            let qx = lu * 0.42;
            let qz = lv * 0.42;
            let hex_cell = ((qx.sin() * qz.cos()).abs() * 0.35 + (1.0 - d) * 0.85).clamp(0.0, 1.0);
            let env = 1.0 - smootherstep_f32(0.50, 1.0, d);
            (hex_cell * env).clamp(0.0, 1.0)
        }
        StampShape::Ring => {
            let d = (nx * nx + nz * nz).sqrt();
            let band = 1.0 - ((d - 0.72).abs() / 0.28).clamp(0.0, 1.0);
            band * band * (3.0 - 2.0 * band)
        }
        StampShape::Ledge => {
            let d_side = 1.0 - smootherstep_f32(0.62, 1.0, nx.abs());
            let d_front = 1.0 - smootherstep_f32(0.55, 1.0, nz.max(0.0));
            let d_back = 1.0 - smootherstep_f32(0.75, 1.0, (-nz).max(0.0));
            (d_side * d_front * d_back).clamp(0.0, 1.0)
        }
        StampShape::Amphitheater => {
            let d = (nx * nx + nz * nz).sqrt();
            let w_outer = 1.0 - smootherstep_f32(0.58, 1.0, d);
            // Open toward +v (downstream plunge basin), steep rock horseshoe behind (-v and flanks).
            let bowl_nx = lu / (rx * 0.56);
            let bowl_nz = (lv - rz * 0.45) / (rz * 0.72);
            let bowl_d = (bowl_nx * bowl_nx + bowl_nz * bowl_nz).sqrt();
            let rim = smootherstep_f32(0.45, 0.95, bowl_d);
            (w_outer * rim).clamp(0.0, 1.0)
        }
    }
}

/// Deterministic base terrain sampler with exact parity against `SeedWorldGenNode` & `SeedTerrainStreamer`.
pub fn sample_base_terrain(world_seed: u64, wx: f64, wz: f64) -> TerrainSample {
    let (height_m, biome_code, river_channel_w, coast_band_w) =
        evaluate_procedural_terrain_raw(world_seed, wx, wz);
    let step = 4.0_f64;
    let h_w = evaluate_procedural_terrain_raw(world_seed, wx - step, wz).0;
    let h_e = evaluate_procedural_terrain_raw(world_seed, wx + step, wz).0;
    let h_n = evaluate_procedural_terrain_raw(world_seed, wx, wz - step).0;
    let h_s = evaluate_procedural_terrain_raw(world_seed, wx, wz + step).0;

    let gx = (h_e - h_w) / (2.0 * step as f32);
    let gz = (h_s - h_n) / (2.0 * step as f32);
    let slope_ratio = (gx * gx + gz * gz).sqrt();
    let downhill_xz = if slope_ratio > 1e-4 {
        [-gx / slope_ratio, -gz / slope_ratio]
    } else {
        [0.0, 1.0]
    };

    TerrainSample {
        height_m,
        biome_code,
        slope_ratio,
        downhill_xz,
        river_channel_w,
        coast_band_w,
    }
}

#[inline]
fn hash_2d(s_lo: u32, s_hi: u32, gx: i32, gz: i32, salt: u32) -> f64 {
    let mut h = (gx as u32) ^ s_lo.wrapping_add(salt);
    h = (h ^ (h >> 16)).wrapping_mul(0x27d4_eb2d);
    h ^= (gz as u32).wrapping_add(s_hi);
    h = (h ^ (h >> 15)).wrapping_mul(0x1656_67b1);
    h ^= salt.wrapping_mul(0x3261_39a5);
    h = (h ^ (h >> 16)).wrapping_mul(0x27d4_eb2d);
    h ^= h >> 13;
    f64::from(h & 0x00FF_FFFF) / 16_777_216.0
}

#[inline]
fn smootherstep_f64(edge0: f64, edge1: f64, x: f64) -> f64 {
    if (edge1 - edge0).abs() <= 1e-9 {
        return if x >= edge1 { 1.0 } else { 0.0 };
    }
    let t = ((x - edge0) / (edge1 - edge0)).clamp(0.0, 1.0);
    t * t * t * (t * (t * 6.0 - 15.0) + 10.0)
}

#[inline]
fn smootherstep_f32(edge0: f32, edge1: f32, x: f32) -> f32 {
    if (edge1 - edge0).abs() <= 1e-6 {
        return if x >= edge1 { 1.0 } else { 0.0 };
    }
    let t = ((x - edge0) / (edge1 - edge0)).clamp(0.0, 1.0);
    t * t * t * (t * (t * 6.0 - 15.0) + 10.0)
}

#[inline]
fn vnoise_2d(s_lo: u32, s_hi: u32, wx: f64, wz: f64, scale: f64, salt: u32) -> f64 {
    let sx = wx / scale;
    let sz = wz / scale;
    let fx = sx.floor();
    let fz = sz.floor();
    let gx0 = fx as i32;
    let gz0 = fz as i32;
    let gx1 = gx0.wrapping_add(1);
    let gz1 = gz0.wrapping_add(1);

    let tx = sx - fx;
    let tz = sz - fz;
    let ux = tx * tx * tx * (tx * (tx * 6.0 - 15.0) + 10.0);
    let uz = tz * tz * tz * (tz * (tz * 6.0 - 15.0) + 10.0);

    let v00 = hash_2d(s_lo, s_hi, gx0, gz0, salt);
    let v10 = hash_2d(s_lo, s_hi, gx1, gz0, salt);
    let v01 = hash_2d(s_lo, s_hi, gx0, gz1, salt);
    let v11 = hash_2d(s_lo, s_hi, gx1, gz1, salt);

    let nx0 = v00 + (v10 - v00) * ux;
    let nx1 = v01 + (v11 - v01) * ux;
    nx0 + (nx1 - nx0) * uz
}

#[inline]
fn fbm_2d(s_lo: u32, s_hi: u32, wx: f64, wz: f64, base_scale: f64, octaves: u32, salt: u32) -> f64 {
    let mut sum = 0.0_f64;
    let mut amp = 1.0_f64;
    let mut norm = 0.0_f64;
    let mut scale = base_scale;
    for oct in 0..octaves {
        sum += vnoise_2d(s_lo, s_hi, wx, wz, scale, salt + oct * 13) * amp;
        norm += amp;
        amp *= 0.5;
        scale *= 0.5;
    }
    if norm > 0.0 { sum / norm } else { 0.5 }
}

fn evaluate_procedural_terrain_raw(seed: u64, wx: f64, wz: f64) -> (f32, u8, f32, f32) {
    let s_lo = (seed & 0xFFFF_FFFF) as u32;
    let s_hi = ((seed >> 32) & 0xFFFF_FFFF) as u32;

    let continent = fbm_2d(s_lo, s_hi, wx, wz, 420.0, 2, 11);
    let hills = fbm_2d(s_lo, s_hi, wx, wz, 130.0, 3, 23);
    let ridge_raw = vnoise_2d(s_lo, s_hi, wx, wz, 190.0, 37);
    let ridge = 1.0 - (ridge_raw * 2.0 - 1.0).abs();
    let detail = vnoise_2d(s_lo, s_hi, wx, wz, 30.0, 53);
    let moisture = fbm_2d(s_lo, s_hi, wx, wz, 340.0, 2, 67);
    let heat = fbm_2d(s_lo, s_hi, wx, wz, 380.0, 2, 83);
    let river_warp = (vnoise_2d(s_lo, s_hi, wx, wz, 260.0, 97) - 0.5) * 180.0;

    let mut h = 14.0
        + continent * 38.0
        + (hills - 0.5) * 32.0
        + ridge * ridge * 28.0
        + (detail - 0.5) * 5.0;

    let coast_x_band = 1.0 - smootherstep_f64(760.0, 1280.0, wx.abs());
    let sea_slope_w = smootherstep_f64(-240.0, 40.0, wz) * coast_x_band;
    if sea_slope_w > 0.001 {
        let seabed_h = -6.5 + (detail - 0.5) * 2.0;
        h = h * (1.0 - sea_slope_w) + seabed_h * sea_slope_w;
    }

    let flank_west = (1.0 - smootherstep_f64(80.0, 320.0, (wx + 830.0).abs()))
        * (1.0 - smootherstep_f64(90.0, 300.0, (wz + 190.0).abs()));
    let flank_east = (1.0 - smootherstep_f64(80.0, 320.0, (wx - 780.0).abs()))
        * (1.0 - smootherstep_f64(90.0, 300.0, (wz + 210.0).abs()));
    let coastal_cliff_w = flank_west.max(flank_east);
    if coastal_cliff_w > 0.001 {
        let cliff_h = 18.0 + ridge * 26.0 + detail * 6.0;
        h = h * (1.0 - coastal_cliff_w * 0.85) + cliff_h * (coastal_cliff_w * 0.85);
    }

    let gorge_active_z = (1.0 - smootherstep_f64(-320.0, -180.0, wz))
        * smootherstep_f64(-1520.0, -1240.0, wz);
    let gorge_center_x = -327.0 + (wz + 520.0) * 0.36 + (wz * 0.0085).sin() * 44.0;
    let dist_cap_gorge = (wx - gorge_center_x).abs();
    let cap_gorge_channel = (1.0 - smootherstep_f64(16.0, 48.0, dist_cap_gorge)) * gorge_active_z;
    let cap_gorge_wall = (smootherstep_f64(36.0, 72.0, dist_cap_gorge)
        * (1.0 - smootherstep_f64(84.0, 165.0, dist_cap_gorge)))
        * gorge_active_z;

    let inf_river_wave = ((wx + river_warp) * 0.0046).sin()
        + ((wz - river_warp * 0.55) * 0.0034).cos() * 0.42;
    let inf_river_dist = inf_river_wave.abs();
    let outer_wild_w = smootherstep_f64(
        750.0,
        1250.0,
        ((wx * wx) + ((wz + 640.0) * (wz + 640.0))).sqrt(),
    );
    let inf_river_channel = (1.0 - smootherstep_f64(0.035, 0.115, inf_river_dist)) * outer_wild_w;

    let river_channel_w = cap_gorge_channel.max(inf_river_channel);
    if cap_gorge_wall > 0.001 {
        h += cap_gorge_wall * (18.0 + ridge * 14.0);
    }
    if river_channel_w > 0.001 {
        let bed_y = if cap_gorge_channel >= inf_river_channel {
            let t_up = ((-240.0 - wz) / 1100.0).clamp(0.0, 1.0);
            2.0 + t_up * 46.0
        } else {
            (h * 0.32).clamp(1.5, 22.0)
        };
        h = h * (1.0 - river_channel_w * 0.82) + bed_y * (river_channel_w * 0.82);
    }

    let dx_massif = (wx - 350.0) / 560.0;
    let dz_massif = (wz + 1630.0) / 260.0;
    let massif_r = (dx_massif * dx_massif + dz_massif * dz_massif).sqrt();
    let massif_w = 1.0 - smootherstep_f64(0.28, 1.25, massif_r);
    if massif_w > 0.001 {
        let peak_target = 192.0 + ridge * 46.0 + hills * 24.0 + detail * 8.0;
        let alpine_blend = smootherstep_f64(0.0, 0.85, massif_w);
        h = h.max(h * (1.0 - alpine_blend) + peak_target * alpine_blend);
    }

    let dx_east_ridge = (wx - 880.0) / 290.0;
    let dz_east_ridge = (wz + 1140.0) / 360.0;
    let east_ridge_w = 1.0
        - smootherstep_f64(
            0.25,
            1.15,
            (dx_east_ridge * dx_east_ridge + dz_east_ridge * dz_east_ridge).sqrt(),
        );
    if east_ridge_w > 0.001 {
        let east_h = 92.0 + ridge * 68.0 + hills * 22.0;
        h = h.max(h * (1.0 - east_ridge_w * 0.85) + east_h * (east_ridge_w * 0.85));
    }

    let dw_x = (wx + 740.0) / 220.0;
    let dw_z = (wz + 620.0) / 210.0;
    let wilds_gate_w = 1.0 - smootherstep_f64(0.35, 1.15, (dw_x * dw_x + dw_z * dw_z).sqrt());
    if wilds_gate_w > 0.001 {
        let meadow_h = 30.0 + (hills - 0.5) * 16.0 + (detail - 0.5) * 4.0;
        h = h * (1.0 - wilds_gate_w * 0.72) + meadow_h * (wilds_gate_w * 0.72);
    }

    let coast_band_w = sea_slope_w
        .max(coastal_cliff_w)
        .max(if outer_wild_w > 0.35 && continent < 0.25 && h < 22.0 {
            0.65
        } else {
            0.0
        });

    let is_coastal = sea_slope_w > 0.12
        || coastal_cliff_w > 0.18
        || (outer_wild_w > 0.35 && continent < 0.25 && h < 22.0);
    let is_river = river_channel_w > 0.22 || cap_gorge_wall > 0.38;

    let biome_id = if is_coastal {
        TERRAIN_BIOME_COASTAL_CLIFFS
    } else if is_river {
        TERRAIN_BIOME_RIVER_GORGE
    } else if h >= 68.0 || massif_w > 0.18 || (moisture >= 0.50 && heat < 0.56 && h >= 40.0) {
        TERRAIN_BIOME_PINE_HIGHLAND
    } else if heat > 0.53 && moisture < 0.50 && wilds_gate_w < 0.35 {
        TERRAIN_BIOME_REDSAND_RIDGE
    } else {
        TERRAIN_BIOME_EMERALD_MEADOW
    };

    if biome_id == TERRAIN_BIOME_REDSAND_RIDGE {
        h += (h * 0.34).sin() * 1.15;
    } else if biome_id == TERRAIN_BIOME_COASTAL_CLIFFS
        && h < 4.5
        && h > -1.5
        && coastal_cliff_w < 0.25
    {
        h = h * 0.72 + 1.2 * 0.28;
    }

    (h as f32, biome_id, river_channel_w as f32, coast_band_w as f32)
}

fn quantize_region_salt(cx: f32, cz: f32, radius_m: f32) -> u64 {
    let qx = (cx.round() as i64) as u64;
    let qz = (cz.round() as i64) as u64;
    let qr = (radius_m.round() as i64) as u64;
    qx.wrapping_mul(0x9E37_79B9_7F4A_7C15)
        ^ qz.rotate_left(21).wrapping_mul(0xBF58_476D_1CE4_E5B9)
        ^ qr.rotate_left(43)
}

#[inline]
fn round3(v: f32) -> f32 {
    if !v.is_finite() {
        return 0.0;
    }
    let r = (v * 1000.0).round() / 1000.0;
    if r == 0.0 { 0.0 } else { r }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn capital_test_masks() -> Vec<CapitalMaskRect> {
        vec![
            CapitalMaskRect::new("seabed_harbor_basin", -900.0, 900.0, -320.0, 60.0, -6.0),
            CapitalMaskRect::new("t1_port_market_terrace", -220.0, 780.0, -520.0, -296.0, 12.0),
            CapitalMaskRect::new("t2_guild_terrace", -620.0, 780.0, -800.0, -450.0, 40.0),
            CapitalMaskRect::new("t3_inner_rampart", -220.0, 720.0, -1060.0, -800.0, 78.0),
            CapitalMaskRect::new("t4_t5_citadel", 120.0, 660.0, -1360.0, -1030.0, 148.0),
        ]
    }

    #[test]
    fn all_eight_archetypes_spawn_cleanly_outside_capital_masks() {
        let masks = capital_test_masks();
        let mut engine = MicroLandscapeEngine::new();
        let placed = engine.generate_region(20261221, 0.0, -640.0, 1650.0, masks.clone());

        assert!(
            placed.len() >= 8,
            "expected at least 8 dioramas, got {}",
            placed.len()
        );

        let present: BTreeSet<DioramaArchetype> = placed.iter().map(|i| i.archetype).collect();
        for arch in DioramaArchetype::ALL {
            assert!(
                present.contains(&arch),
                "missing diorama archetype: {}",
                arch.as_str()
            );
        }

        // Strict zero overlap with any Capital mask rect (including full terrain stamp outer radius!).
        for inst in placed {
            assert!(
                !inst.prop_anchors.is_empty(),
                "diorama {} must have real catalog prop anchors",
                inst.id
            );
            for rect in &masks {
                assert!(
                    !rect.overlaps_circle(
                        inst.world_pos[0],
                        inst.world_pos[2],
                        inst.terrain_stamp.outer_radius_m
                    ),
                    "diorama {} at ({}, {}) overlaps capital mask {}",
                    inst.id,
                    inst.world_pos[0],
                    inst.world_pos[2],
                    rect.id
                );
            }
        }

        // Strict zero overlap between any two dioramas.
        for i in 0..placed.len() {
            for j in (i + 1)..placed.len() {
                let a = &placed[i];
                let b = &placed[j];
                let dx = a.world_pos[0] - b.world_pos[0];
                let dz = a.world_pos[2] - b.world_pos[2];
                let dist = (dx * dx + dz * dz).sqrt();
                let min_sep = a.terrain_stamp.outer_radius_m + b.terrain_stamp.outer_radius_m;
                assert!(
                    dist >= min_sep,
                    "dioramas {} and {} overlap (dist={:.2}m < {:.2}m)",
                    a.id,
                    b.id,
                    dist,
                    min_sep
                );
            }
        }
    }

    #[test]
    fn determinism_across_identical_and_distinct_seeds() {
        let masks = capital_test_masks();
        let mut engine_a1 = MicroLandscapeEngine::new();
        engine_a1.generate_region(20261221, 0.0, -640.0, 1500.0, masks.clone());
        engine_a1.generate_biome_scatter(20261221, 0.0, -640.0, 1500.0, &masks, 96);

        let mut engine_a2 = MicroLandscapeEngine::new();
        engine_a2.generate_region(20261221, 0.0, -640.0, 1500.0, masks.clone());
        engine_a2.generate_biome_scatter(20261221, 0.0, -640.0, 1500.0, &masks, 96);

        let mut engine_b = MicroLandscapeEngine::new();
        engine_b.generate_region(999111222, 0.0, -640.0, 1500.0, masks.clone());
        engine_b.generate_biome_scatter(999111222, 0.0, -640.0, 1500.0, &masks, 96);

        assert_eq!(engine_a1.instances, engine_a2.instances);
        assert_eq!(engine_a1.scatter_items, engine_a2.scatter_items);
        assert_eq!(
            engine_a1.compute_state_digest(),
            engine_a2.compute_state_digest()
        );
        assert_ne!(
            engine_a1.compute_state_digest(),
            engine_b.compute_state_digest()
        );
        assert_ne!(engine_a1.instances[0].world_pos, engine_b.instances[0].world_pos);
    }

    #[test]
    fn terrain_stamp_modifies_interior_and_fades_to_zero_at_boundary() {
        let masks = capital_test_masks();
        let mut engine = MicroLandscapeEngine::new();
        engine.generate_region(20261221, 0.0, -640.0, 1650.0, masks);

        let wf = engine
            .instances
            .iter()
            .find(|i| i.archetype == DioramaArchetype::WaterfallPlungeGorge)
            .expect("waterfall diorama present");

        // Check elevated cliff amphitheater or carved basin inside stamp produces non-zero delta.
        let mut found_nonzero = false;
        let mut found_dry_basin = false;
        for ox in -10..=10 {
            for oz in -10..=10 {
                let sample = engine.sample_terrain_delta(
                    wf.world_pos[0] + (ox as f32) * 1.5,
                    wf.world_pos[2] + (oz as f32) * 1.5,
                );
                if sample.has_stamp && sample.delta_y_m.abs() > 0.25 {
                    found_nonzero = true;
                }
                if sample.is_dry_basin {
                    found_dry_basin = true;
                }
            }
        }
        assert!(found_nonzero, "waterfall stamp must modify interior terrain height");
        assert!(found_dry_basin, "waterfall stamp must carve a dry plunge basin");
        assert!(
            !wf.fluid_sources.is_empty(),
            "waterfall must expose a runtime fluidSource lip"
        );

        // Exactly outside outer_radius_m, blend must fade to strict 0.0 (zero seam step).
        let outside = engine.sample_terrain_delta(
            wf.world_pos[0] + wf.terrain_stamp.outer_radius_m + 0.5,
            wf.world_pos[2],
        );
        assert!(!outside.has_stamp);
        assert_eq!(outside.delta_y_m, 0.0);
        assert_eq!(outside.blend_weight, 0.0);
    }

    #[test]
    fn f5_f9_serialization_roundtrip_preserves_digest_and_interactions() {
        let masks = capital_test_masks();
        let mut engine = MicroLandscapeEngine::new();
        engine.generate_region(20261221, 0.0, -640.0, 1650.0, masks.clone());
        engine.generate_biome_scatter(20261221, 0.0, -640.0, 1650.0, &masks, 64);

        let shrine = engine
            .instances
            .iter()
            .find(|i| i.archetype == DioramaArchetype::WaysideShrineGrove)
            .expect("shrine diorama")
            .id
            .clone();
        assert!(engine.record_anchor_interaction(&shrine, "shrine_main_altar", "blessed"));

        let saved_json = engine.serialize_state_json().expect("serialize ok");
        let saved_digest = engine.compute_state_digest();

        let mut restored = MicroLandscapeEngine::new();
        let restored_digest = restored
            .restore_state_json(&saved_json)
            .expect("restore ok");
        assert_eq!(saved_digest, restored_digest);
        assert_eq!(engine.instances, restored.instances);
        assert_eq!(engine.scatter_items, restored.scatter_items);
        assert_eq!(engine.interactions, restored.interactions);
    }

    #[test]
    fn biome_scatter_respects_capital_masks_and_catalog_ids() {
        let masks = capital_test_masks();
        let mut engine = MicroLandscapeEngine::new();
        engine.generate_region(20261221, 0.0, -640.0, 1650.0, masks.clone());
        let scatter = engine.generate_biome_scatter(20261221, 0.0, -640.0, 1650.0, &masks, 80);

        assert!(scatter.len() >= 32, "expected rich biome scatter, got {}", scatter.len());
        let mut real_glb_count = 0_usize;
        let mut kinds: BTreeSet<ScatterKind> = BTreeSet::new();
        for item in scatter {
            kinds.insert(item.kind);
            if item.has_real_glb {
                real_glb_count += 1;
                assert!(
                    REAL_CATALOG_DIORAMA_IDS.contains(&item.asset_id.as_str()),
                    "scatter real glb id {} must be in REAL_CATALOG_DIORAMA_IDS",
                    item.asset_id
                );
            }
            for rect in &masks {
                assert!(
                    !rect.overlaps_circle(item.world_pos[0], item.world_pos[2], 5.5),
                    "scatter {} overlapped capital mask {}",
                    item.id,
                    rect.id
                );
            }
        }
        assert!(real_glb_count >= 4, "expected real catalog GLB scatter props");
        assert!(kinds.len() >= 4, "expected diverse biome scatter kinds, got {:?}", kinds);
    }

    #[test]
    fn fully_masked_region_places_zero_overlapping_dioramas() {
        let giant_mask = vec![CapitalMaskRect::new(
            "entire_region",
            -5000.0,
            5000.0,
            -5000.0,
            5000.0,
            10.0,
        )];
        let mut engine = MicroLandscapeEngine::new();
        let placed = engine.generate_region(20261221, 0.0, 0.0, 500.0, giant_mask);
        assert!(placed.is_empty());
    }

    #[test]
    fn biome_diorama_catalog_covers_all_eight_world_biomes_with_sculpted_assets() {
        let specs = canonical_biome_diorama_catalog();
        assert!(specs.len() >= 10, "expected >= 10 curated biome diorama templates");
        let all_ids = get_all_diorama_catalog_ids();
        let required_heroes = [
            "c10_run_half_sunken_stone_gate",
            "c8_lnd_vine_hermit_grotto",
            "c9_clu_overturned_gilded_coach",
            "c10_run_abandoned_minecart_track",
            "c10_cst_stranded_whalebone_dune",
            "c10_cst_stepped_brine_saltpan",
            "c8_lnd_lightning_hollow_camphor",
            "c9_clu_century_fragrant_orchard",
            "c10_alp_ridge_lightning_pine",
            "c6_lab_broken_bridge_springpad",
        ];
        for hero in required_heroes {
            assert!(
                all_ids.iter().any(|id| id == hero),
                "missing sculpted biome_wonder asset {hero} in catalog inventory"
            );
        }

        let required_biomes = [
            "whispering_forest",
            "wildflower_meadow",
            "terracotta_canyon",
            "basalt_gorge",
            "coastal_bay",
            "marsh_fen",
            "highland_steppe",
            "alpine_snowpeak",
        ];
        for bio in required_biomes {
            assert!(
                specs.iter().any(|s| s.host_biomes.iter().any(|b| b == bio)),
                "biome {bio} must have at least one curated sculpted micro-diorama template"
            );
        }

        let gate = specs
            .iter()
            .find(|s| s.id == "forest_sunken_stone_gate")
            .expect("forest_sunken_stone_gate spec present");
        let canopy_count = gate
            .companion_asset_ids
            .iter()
            .filter(|id| id.starts_with("c10_bir_"))
            .count();
        assert!(
            canopy_count >= 12,
            "forest_sunken_stone_gate must include rich c10_bir canopy and understory ring (got {canopy_count})"
        );
        for cid in &gate.companion_asset_ids {
            assert!(
                REAL_CATALOG_DIORAMA_IDS.contains(&cid.as_str()),
                "companion asset {cid} must be listed in REAL_CATALOG_DIORAMA_IDS"
            );
        }
    }

    #[test]
    fn conformal_apron_levels_center_pad_and_tucks_outer_rim_below_live_ground() {
        let center = evaluate_conformal_apron_height(0.0, 0.0, 5.4, 10.6, 32.0, 32.0, 42);
        assert!(center.inside);
        assert!(
            (center.apron_y_m - 32.0).abs() <= 0.15,
            "center pad must stay within 0.15m of live ground (got {})",
            center.apron_y_m
        );

        let sloped_rim = evaluate_conformal_apron_height(8.6, 0.0, 5.4, 10.6, 30.5, 32.0, 42);
        assert!(sloped_rim.inside);
        assert!(
            sloped_rim.apron_y_m <= 30.65,
            "outer rim must blend down to sloped live ground rather than floating (got {})",
            sloped_rim.apron_y_m
        );

        let outside = evaluate_conformal_apron_height(12.0, 0.0, 5.4, 10.6, 29.0, 32.0, 42);
        assert!(!outside.inside);
        assert_eq!(outside.apron_y_m, 29.0);
    }

    #[test]
    fn diorama_site_clearance_blocks_capitals_towns_roads_rivers_lairs_and_overlaps() {
        let capitals = capital_test_masks();
        let towns = vec![ExclusionCircle {
            id: "town_oak_ring".to_string(),
            center_xz: [2960.0, -1360.0],
            radius_m: 118.0,
        }];
        let lairs = vec![ExclusionCircle {
            id: "lair_wolf_01".to_string(),
            center_xz: [2400.0, -1500.0],
            radius_m: 28.0,
        }];
        let roads = vec![ExclusionSegment {
            id: "east_forest".to_string(),
            a_xz: [2000.0, -1200.0],
            b_xz: [2800.0, -1200.0],
            half_width_m: 4.0,
        }];
        let rivers = vec![ExclusionSegment {
            id: "dawnwater".to_string(),
            a_xz: [3500.0, -2000.0],
            b_xz: [3500.0, 0.0],
            half_width_m: 26.0,
        }];
        let existing = vec![ExclusionCircle {
            id: "dio_prev".to_string(),
            center_xz: [2600.0, -1650.0],
            radius_m: 11.0,
        }];

        // Reject town overlap
        assert!(!is_diorama_site_clear(2960.0, -1360.0, 11.0, false, &capitals, &towns, &lairs, &roads, &rivers, &existing));
        // Reject lair overlap
        assert!(!is_diorama_site_clear(2410.0, -1500.0, 11.0, false, &capitals, &towns, &lairs, &roads, &rivers, &existing));
        // Reject road carriageway overlap
        assert!(!is_diorama_site_clear(2400.0, -1205.0, 11.0, true, &capitals, &towns, &lairs, &roads, &rivers, &existing));
        // Allow clean roadside verge 24m off road centerline (4 + 11 + 6 = 21 < 24)
        assert!(is_diorama_site_clear(2400.0, -1224.0, 11.0, true, &capitals, &towns, &lairs, &roads, &rivers, &existing));
        // Reject river overlap
        assert!(!is_diorama_site_clear(3515.0, -1400.0, 11.0, false, &capitals, &towns, &lairs, &roads, &rivers, &existing));
        // Reject existing diorama overlap
        assert!(!is_diorama_site_clear(2620.0, -1650.0, 11.0, false, &capitals, &towns, &lairs, &roads, &rivers, &existing));
        // Accept clean wilderness clearing
        assert!(is_diorama_site_clear(2600.0, -1800.0, 11.0, false, &capitals, &towns, &lairs, &roads, &rivers, &existing));
    }

    #[test]
    fn terrain_stamp_evaluate_at_yaw_rotation_matches_godot_basis_up() {
        let yaw = 0.72_f32;
        let stamp = TerrainStamp {
            center_xz: [120.0, -80.0],
            base_y: 10.0,
            yaw,
            inner_radius_m: 12.0,
            outer_radius_m: 20.0,
            blend_feather_m: 4.0,
            ops: vec![StampPrimitive {
                op: StampOp::Add,
                shape: StampShape::Ellipse,
                local_offset_xz: [6.0, 0.0],
                half_extents_xz: [3.0, 1.2],
                amplitude_m: 2.5,
                target_rel_y_m: 0.0,
                step_height_m: 0.5,
                semantic_material_id: 3,
                material_key: "stone".to_string(),
                is_dry_basin: false,
            }],
        };

        // Godot right-handed Y-up Basis(Vector3.UP, yaw) * Vector3(u, 0, v):
        //   dx =  u * cos(yaw) + v * sin(yaw)
        //   dz = -u * sin(yaw) + v * cos(yaw)
        let u = 6.0_f32;
        let v = 0.0_f32;
        let hit_wx = stamp.center_xz[0] + u * yaw.cos() + v * yaw.sin();
        let hit_wz = stamp.center_xz[1] - u * yaw.sin() + v * yaw.cos();
        let hit = stamp.evaluate_at(hit_wx, hit_wz, "yaw_test", "test_arch");
        assert!(hit.has_stamp, "expected hit at Godot-rotated local (+6, 0)");
        assert!(
            hit.delta_y_m > 2.0,
            "expected near-peak stamp amplitude at rotated center, got {}",
            hit.delta_y_m
        );

        // Opposite-sign yaw rotation must miss the elongated off-axis ellipse.
        let wrong_wx = stamp.center_xz[0] + u * yaw.cos() - v * yaw.sin();
        let wrong_wz = stamp.center_xz[1] + u * yaw.sin() + v * yaw.cos();
        let miss = stamp.evaluate_at(wrong_wx, wrong_wz, "yaw_test", "test_arch");
        assert!(!miss.has_stamp, "opposite-sign yaw rotation must not hit stamp");
        assert_eq!(miss.delta_y_m, 0.0);

        // Orthogonal check at yaw = PI / 2: local +Z maps to world +X.
        let mut quarter = stamp.clone();
        quarter.yaw = std::f32::consts::FRAC_PI_2;
        quarter.ops[0].local_offset_xz = [0.0, 6.0];
        quarter.ops[0].half_extents_xz = [1.2, 3.0];
        let hit_q = quarter.evaluate_at(126.0, -80.0, "yaw_q", "test_arch");
        assert!(hit_q.has_stamp && hit_q.delta_y_m > 2.0);
        let miss_q = quarter.evaluate_at(114.0, -80.0, "yaw_q", "test_arch");
        assert!(!miss_q.has_stamp);
    }

    #[test]
    fn conformal_apron_and_site_clearance_guard_non_finite_inputs() {
        let s_nan_x = evaluate_conformal_apron_height(f32::NAN, 0.0, 5.4, 10.6, 32.0, 32.0, 42);
        assert!(!s_nan_x.inside);
        assert_eq!(s_nan_x.apron_y_m, 32.0);

        let s_inf_r = evaluate_conformal_apron_height(0.0, 0.0, 5.4, f32::INFINITY, 32.0, 32.0, 42);
        assert!(!s_inf_r.inside);
        assert_eq!(s_inf_r.apron_y_m, 32.0);

        let s_nan_base = evaluate_conformal_apron_height(0.0, 0.0, 5.4, 10.6, f32::NAN, 32.0, 42);
        assert!(!s_nan_base.inside);
        assert_eq!(s_nan_base.apron_y_m, 0.0);

        let s_nan_pad = evaluate_conformal_apron_height(0.0, 0.0, 5.4, 10.6, 28.0, f32::NEG_INFINITY, 42);
        assert!(!s_nan_pad.inside);
        assert_eq!(s_nan_pad.apron_y_m, 28.0);

        let empty_rects: &[CapitalMaskRect] = &[];
        let empty_circles: &[ExclusionCircle] = &[];
        let empty_segs: &[ExclusionSegment] = &[];

        assert!(!is_diorama_site_clear(f32::NAN, 0.0, 11.0, false, empty_rects, empty_circles, empty_circles, empty_segs, empty_segs, empty_circles));
        assert!(!is_diorama_site_clear(0.0, f32::INFINITY, 11.0, false, empty_rects, empty_circles, empty_circles, empty_segs, empty_segs, empty_circles));
        assert!(!is_diorama_site_clear(0.0, 0.0, f32::NAN, false, empty_rects, empty_circles, empty_circles, empty_segs, empty_segs, empty_circles));
        assert!(!is_diorama_site_clear(0.0, 0.0, f32::NEG_INFINITY, false, empty_rects, empty_circles, empty_circles, empty_segs, empty_segs, empty_circles));

        let nan_rect = [CapitalMaskRect {
            id: "nan_rect".to_string(),
            min_x: f32::NAN,
            max_x: 10.0,
            min_z: -10.0,
            max_z: 10.0,
            y: 0.0,
        }];
        assert!(!is_diorama_site_clear(500.0, 500.0, 11.0, false, &nan_rect, empty_circles, empty_circles, empty_segs, empty_segs, empty_circles));

        let nan_circle = [ExclusionCircle {
            id: "nan_town".to_string(),
            center_xz: [f32::NAN, 0.0],
            radius_m: 10.0,
        }];
        assert!(!is_diorama_site_clear(500.0, 500.0, 11.0, false, empty_rects, &nan_circle, empty_circles, empty_segs, empty_segs, empty_circles));

        let nan_seg = [ExclusionSegment {
            id: "nan_road".to_string(),
            a_xz: [0.0, 0.0],
            b_xz: [f32::INFINITY, 0.0],
            half_width_m: 4.0,
        }];
        assert!(!is_diorama_site_clear(500.0, 500.0, 11.0, false, empty_rects, empty_circles, empty_circles, &nan_seg, empty_segs, empty_circles));
    }
}
