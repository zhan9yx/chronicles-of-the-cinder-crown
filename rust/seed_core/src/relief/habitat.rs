//! Deterministic v0.5.0 multi-tier hillside forest & ecology habitat sampler (`WP-050-H`).
//!
//! Resolves both v0.4 scatter defects:
//! 1. **Fully decoupled deterministic RNG channels**: Every [`HabitatLayer`] (`CanopyTree`,
//!    `Sapling`, `Shrub`, `GrassClump`, `Boulder`, `Wildflower`) and the independent mineral/ore
//!    channel (`ORE_CHANNEL_SALT`) derive cell hashes exclusively from `(seed, channel_salt, gx, gz)`.
//!    Disabling or tuning any layer or ore channel NEVER alters any other layer's instance IDs,
//!    positions, species, rotations, or scales, and setting tree density to `0.0` produces strictly
//!    `0` canopy trees.
//! 2. **Post-placement authoritative grounding with root embedment**: Final world `(x, z)` is
//!    computed and quantized to `Q` *before* querying [`SurfaceQuery::highest_walkable`] /
//!    [`SurfaceQuery::support_below`]. Ground elevation is then embedded by `0.08..=0.20 m`
//!    (scaled by slope and local root probing) so zero floating roots occur on hillside slopes.
//!
//! Cross-tile consistency is guaranteed mathematically via:
//! - Global spatial-hash candidate lattice (`cell_s = r_min / sqrt(2)`) with fixed-round synchronous
//!   parallel Maximal Independent Set (Poisson-disk exclusion) evaluated across a `K * 2`-cell halo.
//! - Half-open Euclidean `Q` tile ownership (`x_q.div_euclid(tile_size_q) == tile_x`), ensuring
//!   zero cross-tile duplicates and zero cross-border Poisson spacing violations even across
//!   negative coordinates (`x = 0`, `z = 0`).
//! - Stable LOD-independent `instance_id: u64` derived strictly from `(seed, channel_salt, gx, gz)`.

use std::borrow::Cow;
use std::collections::BTreeMap;
use std::f64::consts::{SQRT_2, TAU};

use serde::{Deserialize, Serialize};

use crate::relief::composition_spec::V06_MAX_WILD_FLOWER_CAP_PCT;
use crate::relief::types::{
    BoundaryMode, HabitatInstance, HabitatLayer, HabitatTile, HabitatZoneSpec, LithologyId,
    MacroField, MacroSample, ParcelSpec, ProtectedVolume, Q, Q_PER_METER, ReliefMaterialId,
    ReliefSitePlan, RoadGraphNodeSpec, SpanFlags, SurfaceHit, SurfaceQuery, ViewCorridorSpec,
    meters_to_q, point_in_polygon_xz, point_to_polygon_distance_xz, point_to_segment_distance_2d,
    q_to_meters, world_q_to_cell,
};

#[path = "habitat_community.rs"]
pub mod habitat_community;

pub use habitat_community::{
    CommunityWorldContext, HabitatAssetMetric, HabitatAssetMetricsCatalog,
    HabitatCommunityMetrics, HabitatCommunityResult, RockScaleClass,
    generate_all_communities_for_composition, generate_community, generate_community_in_world,
    place_geological_outcrops, visual_corridor_v06_h_clear,
};

/// Dedicated deterministic hash channel salt for mineral/ore outcrops, strictly separated
/// from all 6 [`HabitatLayer::channel_salt`] channels (`0x51a7_c001_0000_0001..=0006`).
pub const ORE_CHANNEL_SALT: u64 = 0x51a7_c001_0000_0007;

/// Dedicated deterministic hash salt for world-space grove clustering noise (`N(p/38)`).
const GROVE_NOISE_SALT: u64 = 0x51a7_c001_0000_0101;

/// Dedicated deterministic hash salt for secondary understory/edge noise.
const EDGE_NOISE_SALT: u64 = 0x51a7_c001_0000_0102;

/// Dedicated deterministic hash salt for multi-scale Voronoi grove cell clustering.
const VORONOI_GROVE_SALT: u64 = 0x51a7_c001_0000_0103;

/// Strict maximum terrain slope in degrees for canopy trees (`> 32 deg` cliffs reject trees).
pub const CANOPY_MAX_SLOPE_DEG: f32 = 32.0;

/// Minimum road carriageway clearance margin in meters for all wilderness habitat layers.
pub const ATLAS_ROAD_SAFETY_MARGIN_M: f64 = 2.5;

/// Minimum road carriageway clearance margin in meters for tall canopy trees.
pub const ATLAS_ROAD_CANOPY_MARGIN_M: f64 = 6.0;

/// Minimum river bank clearance margin in meters beyond half-channel width.
pub const ATLAS_RIVER_SAFETY_MARGIN_M: f64 = 1.5;

/// Minimum dry elevation freeboard above sea level (`y = 0.0 m`) or river water surface.
pub const WATER_FREEBOARD_MARGIN_M: f64 = 0.35;

/// Minimum root embedment depth in meters (`0.08 m`).
pub const DEFAULT_MIN_ROOT_EMBED_M: f64 = 0.08;

/// Maximum root embedment depth in meters (`0.20 m`).
pub const DEFAULT_MAX_ROOT_EMBED_M: f64 = 0.20;

/// Minimum elevation in meters for winter snow-laden alpine conifer species (`y >= 140.0 m`).
pub const SNOW_TREE_MIN_ELEVATION_M: f64 = 140.0;

/// Minimum elevation in meters above sea level before coastal canopy trees and saplings
/// establish inland of intertidal sand flats, beaches, and low saltpan dunes.
pub const COASTAL_CANOPY_MIN_ELEVATION_M: f64 = 5.0;

/// Maximum elevation in meters above sea level at which coastal-only landforms
/// (`lf_det_coastal_*`) may spawn.
pub const COASTAL_LANDFORM_MAX_ELEVATION_M: f64 = 12.0;

/// Living broad-leaf oaks, birches, beeches, maples, and freshwater willows disallowed
/// on coastal/saltwater shorelines (`y < 5.0 m`) and coastal headlands.
const COASTAL_EXCLUDED_INTERTIDAL_TREES: &[&str] = &[
    "c1_flora_summer_canopy_white_oak",
    "c10_bir_tiered_canopy_ancient_oak",
    "c10_bir_mossy_old_beech_tree",
    "c10_bir_buttress_giant_whitebirch",
    "c10_bir_twin_trunk_silverbirch",
    "eco_can_birch_grove_slender_clump",
    "c10_alp_wind_twisted_ermans_birch",
    "c10_bir_whitebirch_sapling_thicket",
    "c10_bir_golden_autumn_sugar_maple",
    "c10_bir_crimson_five_lobe_maple",
    "c1_flora_autumn_crimson_maple_tree",
    "c5_flr_autumn_crimson_maple_tree",
    "c10_bir_waterside_weeping_willow",
    "eco_can_wetland_willow_roots_dry_bank",
];

/// Returns `true` if a catalog flora ID represents a winter/snow/rime/frost conifer species.
pub fn is_snow_laden_species(entry_id: &str) -> bool {
    let low = entry_id.to_ascii_lowercase();
    low.contains("snow")
        || low.contains("rime")
        || low.contains("frost")
        || low.contains("winter")
        || low.contains("icicle")
}

/// Returns `true` if an asset ID is a coastal-only landform detail (`lf_det_coastal_*`).
pub fn is_coastal_only_landform(entry_id: &str) -> bool {
    entry_id
        .trim()
        .to_ascii_lowercase()
        .starts_with("lf_det_coastal_")
}

/// Returns `true` if `entry_id` is allowed for the given sub-biome and ground elevation.
/// Coastal-only landforms (`lf_det_coastal_*`) require `CoastalSaltmarshHarbor` and `<= 12.0 m`.
pub fn is_coastal_landform_admitted(
    entry_id: &str,
    sub_biome: HabitatSubBiome,
    ground_y_m: f64,
) -> bool {
    if !is_coastal_only_landform(entry_id) {
        return true;
    }
    sub_biome == HabitatSubBiome::CoastalSaltmarshHarbor
        && ground_y_m.is_finite()
        && ground_y_m <= COASTAL_LANDFORM_MAX_ELEVATION_M
}

/// Returns `true` if a catalog flora ID is a broad-leaf oak, birch, beech, maple,
/// or freshwater willow excluded from coastal/saltwater shorelines (`y < 5.0 m`).
/// Uses exact IDs plus underscore-tokenized matching so fallen logs and non-tree
/// nouns (such as `cloak`) are never false-matched.
pub fn is_coastal_excluded_intertidal_tree(entry_id: &str) -> bool {
    let clean = entry_id.trim().to_ascii_lowercase();
    if COASTAL_EXCLUDED_INTERTIDAL_TREES.contains(&clean.as_str()) {
        return true;
    }
    let tokens: Vec<&str> = clean.split('_').collect();
    if tokens
        .iter()
        .any(|t| matches!(*t, "log" | "stump" | "fern" | "moss" | "boulder" | "mushroom" | "flower" | "grass"))
    {
        return false;
    }
    tokens.iter().any(|t| {
        matches!(
            *t,
            "oak" | "birch" | "whitebirch" | "silverbirch" | "beech" | "maple" | "willow"
        )
    })
}

/// Returns `true` if a catalog flora ID is a broad temperate oak/broadleaf/willow
/// disallowed on coastal dunes, saltpans, and intertidal saltwater shorelines.
pub fn is_coastal_excluded_oak(entry_id: &str) -> bool {
    is_coastal_excluded_intertidal_tree(entry_id)
}

fn is_coastal_habitat_context(
    sub_biome: HabitatSubBiome,
    atlas_inf: &crate::world_gen::atlas::Influence,
    macro_sample: &MacroSample,
    elev_m: f64,
) -> bool {
    if sub_biome == HabitatSubBiome::CoastalSaltmarshHarbor
        || atlas_inf.belt_id == "coastal_bay"
        || macro_sample.lithology == LithologyId::CoastalCliff
    {
        return true;
    }
    elev_m < COASTAL_CANOPY_MIN_ELEVATION_M
        && atlas_inf.belt_biome_weights()[crate::world_gen::MultiBiomeId::CoastalBay.code() as usize]
            > 0.08
}

// ---------------------------------------------------------------------------
// 12 Canonical Sub-Biomes & Verified Zero-Matte Baked Catalog Species Palettes
// ---------------------------------------------------------------------------

/// All 12 canonical wilderness sub-biomes aligned with `godot/data/full_catalog_biome_rules.json`.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[repr(u8)]
pub enum HabitatSubBiome {
    BirchSunlitGrove = 0,
    AncientDensePinewood = 1,
    MistfenWillowMire = 2,
    HighlandWindsweptLarch = 3,
    AlpineFrostRidge = 4,
    CinderCharredThicket = 5,
    CoastalSaltmarshHarbor = 6,
    SteppeWindgrassPlateau = 7,
    AmberCanyonBadlands = 8,
    DawncrestAlluvialFarmland = 9,
    UnderdarkMyceliumCavern = 10,
    DeepwellSaltKarstDarkriver = 11,
}

impl HabitatSubBiome {
    pub const ALL: &'static [HabitatSubBiome] = &[
        HabitatSubBiome::BirchSunlitGrove,
        HabitatSubBiome::AncientDensePinewood,
        HabitatSubBiome::MistfenWillowMire,
        HabitatSubBiome::HighlandWindsweptLarch,
        HabitatSubBiome::AlpineFrostRidge,
        HabitatSubBiome::CinderCharredThicket,
        HabitatSubBiome::CoastalSaltmarshHarbor,
        HabitatSubBiome::SteppeWindgrassPlateau,
        HabitatSubBiome::AmberCanyonBadlands,
        HabitatSubBiome::DawncrestAlluvialFarmland,
        HabitatSubBiome::UnderdarkMyceliumCavern,
        HabitatSubBiome::DeepwellSaltKarstDarkriver,
    ];

    pub const fn id_str(self) -> &'static str {
        match self {
            HabitatSubBiome::BirchSunlitGrove => "birch_sunlit_grove",
            HabitatSubBiome::AncientDensePinewood => "ancient_dense_pinewood",
            HabitatSubBiome::MistfenWillowMire => "mistfen_willow_mire",
            HabitatSubBiome::HighlandWindsweptLarch => "highland_windswept_larch",
            HabitatSubBiome::AlpineFrostRidge => "alpine_frost_ridge",
            HabitatSubBiome::CinderCharredThicket => "cinder_charred_thicket",
            HabitatSubBiome::CoastalSaltmarshHarbor => "coastal_saltmarsh_harbor",
            HabitatSubBiome::SteppeWindgrassPlateau => "steppe_windgrass_plateau",
            HabitatSubBiome::AmberCanyonBadlands => "amber_canyon_badlands",
            HabitatSubBiome::DawncrestAlluvialFarmland => "dawncrest_alluvial_farmland",
            HabitatSubBiome::UnderdarkMyceliumCavern => "underdark_mycelium_cavern",
            HabitatSubBiome::DeepwellSaltKarstDarkriver => "deepwell_salt_karst_darkriver",
        }
    }
}

/// Per-sub-biome wilderness density and multi-scale Voronoi grove clustering profile.
#[derive(Debug, Clone, Copy)]
struct SubBiomeWildProfile {
    canopy_base: f64,
    sapling_base: f64,
    shrub_base: f64,
    grass_base: f64,
    wildflower_base: f64,
    boulder_base: f64,
    grove_cell_m: f64,
    glade_floor: f64,
    max_canopy_elev_m: f64,
}

const fn sub_biome_wild_profile(sub: HabitatSubBiome) -> SubBiomeWildProfile {
    match sub {
        HabitatSubBiome::BirchSunlitGrove => SubBiomeWildProfile {
            canopy_base: 0.60,
            sapling_base: 0.24,
            shrub_base: 0.44,
            grass_base: 0.80,
            wildflower_base: 0.068,
            boulder_base: 0.075,
            grove_cell_m: 44.0,
            glade_floor: 0.34,
            max_canopy_elev_m: 158.0,
        },
        HabitatSubBiome::AncientDensePinewood => SubBiomeWildProfile {
            canopy_base: 0.78,
            sapling_base: 0.30,
            shrub_base: 0.52,
            grass_base: 0.76,
            wildflower_base: 0.036,
            boulder_base: 0.11,
            grove_cell_m: 52.0,
            glade_floor: 0.48,
            max_canopy_elev_m: 175.0,
        },
        HabitatSubBiome::MistfenWillowMire => SubBiomeWildProfile {
            canopy_base: 0.52,
            sapling_base: 0.22,
            shrub_base: 0.56,
            grass_base: 0.86,
            wildflower_base: 0.056,
            boulder_base: 0.065,
            grove_cell_m: 38.0,
            glade_floor: 0.32,
            max_canopy_elev_m: 145.0,
        },
        HabitatSubBiome::HighlandWindsweptLarch => SubBiomeWildProfile {
            canopy_base: 0.44,
            sapling_base: 0.20,
            shrub_base: 0.46,
            grass_base: 0.74,
            wildflower_base: 0.052,
            boulder_base: 0.16,
            grove_cell_m: 48.0,
            glade_floor: 0.28,
            max_canopy_elev_m: 205.0,
        },
        HabitatSubBiome::AlpineFrostRidge => SubBiomeWildProfile {
            canopy_base: 0.28,
            sapling_base: 0.16,
            shrub_base: 0.34,
            grass_base: 0.50,
            wildflower_base: 0.048,
            boulder_base: 0.22,
            grove_cell_m: 56.0,
            glade_floor: 0.20,
            max_canopy_elev_m: 245.0,
        },
        HabitatSubBiome::CinderCharredThicket => SubBiomeWildProfile {
            canopy_base: 0.22,
            sapling_base: 0.12,
            shrub_base: 0.32,
            grass_base: 0.40,
            wildflower_base: 0.018,
            boulder_base: 0.26,
            grove_cell_m: 46.0,
            glade_floor: 0.22,
            max_canopy_elev_m: 225.0,
        },
        HabitatSubBiome::CoastalSaltmarshHarbor => SubBiomeWildProfile {
            canopy_base: 0.36,
            sapling_base: 0.16,
            shrub_base: 0.44,
            grass_base: 0.74,
            wildflower_base: 0.038,
            boulder_base: 0.15,
            grove_cell_m: 42.0,
            glade_floor: 0.24,
            max_canopy_elev_m: 140.0,
        },
        HabitatSubBiome::SteppeWindgrassPlateau => SubBiomeWildProfile {
            canopy_base: 0.20,
            sapling_base: 0.12,
            shrub_base: 0.40,
            grass_base: 0.86,
            wildflower_base: 0.068,
            boulder_base: 0.11,
            grove_cell_m: 64.0,
            glade_floor: 0.14,
            max_canopy_elev_m: 168.0,
        },
        HabitatSubBiome::AmberCanyonBadlands => SubBiomeWildProfile {
            canopy_base: 0.18,
            sapling_base: 0.10,
            shrub_base: 0.38,
            grass_base: 0.48,
            wildflower_base: 0.026,
            boulder_base: 0.22,
            grove_cell_m: 58.0,
            glade_floor: 0.16,
            max_canopy_elev_m: 185.0,
        },
        HabitatSubBiome::DawncrestAlluvialFarmland => SubBiomeWildProfile {
            canopy_base: 0.30,
            sapling_base: 0.16,
            shrub_base: 0.40,
            grass_base: 0.84,
            wildflower_base: 0.072,
            boulder_base: 0.06,
            grove_cell_m: 50.0,
            glade_floor: 0.22,
            max_canopy_elev_m: 145.0,
        },
        HabitatSubBiome::UnderdarkMyceliumCavern => SubBiomeWildProfile {
            canopy_base: 0.68,
            sapling_base: 0.28,
            shrub_base: 0.56,
            grass_base: 0.78,
            wildflower_base: 0.060,
            boulder_base: 0.14,
            grove_cell_m: 34.0,
            glade_floor: 0.44,
            max_canopy_elev_m: 140.0,
        },
        HabitatSubBiome::DeepwellSaltKarstDarkriver => SubBiomeWildProfile {
            canopy_base: 0.38,
            sapling_base: 0.18,
            shrub_base: 0.42,
            grass_base: 0.60,
            wildflower_base: 0.036,
            boulder_base: 0.20,
            grove_cell_m: 40.0,
            glade_floor: 0.26,
            max_canopy_elev_m: 140.0,
        },
    }
}

/// Resolve the owning canonical [`HabitatSubBiome`] at world `(wx, wz)`.
pub fn resolve_habitat_sub_biome(
    wx: f64,
    wz: f64,
    macro_sample: &MacroSample,
    zone_opt: Option<&HabitatZoneSpec>,
) -> HabitatSubBiome {
    if let Some(zone) = zone_opt {
        let b = zone.biome.to_ascii_lowercase();
        if b.contains("mycelium") || b.contains("underdark") {
            return HabitatSubBiome::UnderdarkMyceliumCavern;
        }
        if b.contains("karst") || b.contains("deepwell") {
            return HabitatSubBiome::DeepwellSaltKarstDarkriver;
        }
        if b.contains("cinder") || b.contains("volcanic") || b.contains("basalt") {
            return HabitatSubBiome::CinderCharredThicket;
        }
        if b.contains("canyon") || b.contains("badland") || b.contains("mesa") || b.contains("arid") || b.contains("desert") {
            return HabitatSubBiome::AmberCanyonBadlands;
        }
        if b.contains("marsh") || b.contains("mistfen") || b.contains("willow") || b.contains("river") || b.contains("riparian") {
            return HabitatSubBiome::MistfenWillowMire;
        }
        if b.contains("frost") || b.contains("snow") || (b.contains("alpine") && macro_sample.elevation >= SNOW_TREE_MIN_ELEVATION_M) {
            return HabitatSubBiome::AlpineFrostRidge;
        }
        if b.contains("larch") || b.contains("foothill") || b.contains("highland") || b.contains("pine_highland") {
            return HabitatSubBiome::HighlandWindsweptLarch;
        }
        if b.contains("pinewood") || b.contains("taiga") || b.contains("eastmere_woods") {
            return HabitatSubBiome::AncientDensePinewood;
        }
        if b.contains("birch") || b.contains("silverwood") || b.contains("whispering_forest") || b.contains("forest") {
            return HabitatSubBiome::BirchSunlitGrove;
        }
        if b.contains("coastal")
            || b.contains("harbor")
            || b.contains("saltmarsh")
            || b.contains("saltpan")
            || b.contains("beach")
            || b.contains("dune")
        {
            return HabitatSubBiome::CoastalSaltmarshHarbor;
        }
        if b.contains("steppe") || b.contains("prairie") || b.contains("windgrass") {
            return HabitatSubBiome::SteppeWindgrassPlateau;
        }
        if b.contains("farm") || b.contains("orchard") || b.contains("alluvial") || b.contains("meadow") || b.contains("garden") {
            return HabitatSubBiome::DawncrestAlluvialFarmland;
        }
    }

    // Canonical volcanic basalt gorge & copper_uplands SSOT aligned 1:1 with `surface.rs`
    // and `placement.rs`: never fall back into `AmberCanyonBadlands` inside the volcanic zone.
    if crate::settlements::placement::is_volcanic_basalt_gorge_zone(wx, wz) {
        return HabitatSubBiome::CinderCharredThicket;
    }

    let inf = crate::world_gen::atlas::influence(wx, wz);
    match inf.belt_id {
        "silverwoods" => return HabitatSubBiome::BirchSunlitGrove,
        "eastmere_woods" => return HabitatSubBiome::AncientDensePinewood,
        "mist_marsh" => return HabitatSubBiome::MistfenWillowMire,
        "white_horn_foothills" => {
            return if macro_sample.elevation >= SNOW_TREE_MIN_ELEVATION_M {
                HabitatSubBiome::AlpineFrostRidge
            } else {
                HabitatSubBiome::HighlandWindsweptLarch
            };
        }
        "snow_divide" | "white_horn_range" => return HabitatSubBiome::AlpineFrostRidge,
        "red_mesa" => return HabitatSubBiome::AmberCanyonBadlands,
        "copper_uplands" => return HabitatSubBiome::CinderCharredThicket,
        "wind_grassland" | "windscar_prairie" => return HabitatSubBiome::SteppeWindgrassPlateau,
        "alluvial" | "windward_meadows" | "eastmere_lowlands" => {
            return HabitatSubBiome::DawncrestAlluvialFarmland;
        }
        "coastal_bay" => return HabitatSubBiome::CoastalSaltmarshHarbor,
        "deepwell_mycelium" => return HabitatSubBiome::UnderdarkMyceliumCavern,
        "deepwell_karst" => return HabitatSubBiome::DeepwellSaltKarstDarkriver,
        _ => {}
    }

    if macro_sample.elevation >= SNOW_TREE_MIN_ELEVATION_M {
        HabitatSubBiome::AlpineFrostRidge
    } else if macro_sample.wetness >= 0.65 {
        HabitatSubBiome::MistfenWillowMire
    } else if macro_sample.lithology == LithologyId::Basalt {
        HabitatSubBiome::CinderCharredThicket
    } else if macro_sample.lithology == LithologyId::Sandstone && macro_sample.wetness < 0.30 {
        HabitatSubBiome::AmberCanyonBadlands
    } else if macro_sample.lithology == LithologyId::CoastalCliff {
        HabitatSubBiome::CoastalSaltmarshHarbor
    } else if macro_sample.elevation >= 78.0 {
        HabitatSubBiome::HighlandWindsweptLarch
    } else if macro_sample.lithology == LithologyId::Shale && macro_sample.wetness < 0.42 {
        HabitatSubBiome::SteppeWindgrassPlateau
    } else if macro_sample.lithology == LithologyId::Alluvium && macro_sample.wetness < 0.56 {
        HabitatSubBiome::DawncrestAlluvialFarmland
    } else {
        HabitatSubBiome::BirchSunlitGrove
    }
}

// ---------------------------------------------------------------------------
// Verified Zero-Matte Baked Catalog Species Pools (All 12 Sub-Biomes x 4 Layers)
// ---------------------------------------------------------------------------

/// Green coastal/montane conifers & slender highland trees for spring low/mid-altitude slopes (`y < 140 m`).
const TREE_POOL_PINE_HIGHLAND: &[&str] = &[
    "c10_alp_cliff_welcome_pine",
    "c10_alp_twin_trunk_black_pine",
    "c10_alp_windbent_slant_larch",
    "eco_can_scots_pine_windswept_crown",
    "eco_can_spruce_conifer_tiered_tall",
    "c10_alp_wind_twisted_ermans_birch",
    "c10_alp_ridge_lightning_pine",
    "c10_bir_towering_silver_poplar",
    "c10_bir_twin_trunk_silverbirch",
];

/// High-altitude snow-laden alpine conifers strictly gated to `y >= SNOW_TREE_MIN_ELEVATION_M` (`140 m`).
const TREE_POOL_ALPINE_SNOW: &[&str] = &[
    "c5_flr_winter_rime_snow_spruce",
    "eco_can_snow_laden_fir_boughs",
    "c1_flora_winter_snowladen_larch",
    "c10_alp_heavy_snow_tower_fir",
    "c10_alp_rime_silver_spruce",
    "c10_alp_hoarfrost_jade_white_pine",
    "c10_alp_snowcap_ironthorn_cypress",
    "c10_alp_cliff_welcome_pine",
];

/// Sunlit birch grove pool: strongly prioritizes white-bark micro-voxel silver birches
/// alongside sunlit poplar and wild cherry woodland accents.
const TREE_POOL_BIRCH_SUNLIT: &[&str] = &[
    "c10_bir_buttress_giant_whitebirch",
    "c10_bir_twin_trunk_silverbirch",
    "eco_can_birch_grove_slender_clump",
    "c10_bir_buttress_giant_whitebirch",
    "c10_bir_twin_trunk_silverbirch",
    "eco_can_birch_grove_slender_clump",
    "c10_bir_towering_silver_poplar",
    "c10_bir_fruited_wild_cherry_tree",
    "c5_flr_spring_blossom_cherry_tree",
];

/// Ancient dense pinewood, mossy beech, ancient oak, vine elm & towering deadwood snags.
const TREE_POOL_ANCIENT_PINEWOOD: &[&str] = &[
    "eco_can_spruce_conifer_tiered_tall",
    "eco_can_scots_pine_windswept_crown",
    "c10_alp_twin_trunk_black_pine",
    "c10_bir_mossy_old_beech_tree",
    "c10_bir_tiered_canopy_ancient_oak",
    "c10_bir_vine_draped_ancient_elm",
    "c10_bir_woodedge_crooked_locust",
    "eco_can_mossy_deadwood_snag_tall",
];

const TREE_POOL_COASTAL_HEADLAND: &[&str] = &[
    "c10_alp_cliff_welcome_pine",
    "c10_cst_mangrove_stilted_grove",
    "c10_cst_windbent_coastal_palm",
    "c10_alp_twin_trunk_black_pine",
    "eco_can_scots_pine_windswept_crown",
    "c9_har_oldvine_blood_orange",
    "c7_life_crisp_red_apple_tree",
];

const TREE_POOL_MEADOW_ORCHARD: &[&str] = &[
    "c1_flora_summer_canopy_white_oak",
    "c6_home_red_apple_tree",
    "c7_life_early_sweet_cherry_tree",
    "eco_can_orchard_apple_tree_gnarled",
    "c10_bir_tiered_canopy_ancient_oak",
    "c10_bir_fruited_wild_cherry_tree",
    "c5_flr_golden_ginkgo_fan_canopy",
];

const TREE_POOL_STEPPE_COPSE: &[&str] = &[
    "eco_can_scots_pine_windswept_crown",
    "c10_bir_woodedge_crooked_locust",
    "c10_bir_golden_autumn_sugar_maple",
    "c6_home_red_apple_tree",
];

const TREE_POOL_RIPARIAN_MIRE: &[&str] = &[
    "c10_bir_waterside_weeping_willow",
    "eco_can_wetland_willow_roots_dry_bank",
    "c10_bir_mossy_old_beech_tree",
    "c10_bir_vine_draped_ancient_elm",
    "c10_bir_verdant_tulip_poplar",
    "c1_flora_summer_canopy_white_oak",
];

const TREE_POOL_CANYON_BADLANDS: &[&str] = &[
    "c10_dsv_twisted_golden_poplar",
    "c10_dsv_fruiting_date_palm_clump",
    "c10_alp_cliff_welcome_pine",
];

const TREE_POOL_CINDER_VOLCANIC: &[&str] = &[
    "c10_dsv_ash_charred_snag_trunk",
    "eco_can_volcanic_ash_charred_snag",
    "c10_alp_ridge_lightning_pine",
];

const TREE_POOL_UNDERDARK_MYCELIUM: &[&str] = &[
    "c1_flora_azure_spore_parasol_fungus",
    "c10_udk_fungi_cyan_canopy_shroom",
    "c10_udk_fungi_twin_violet_cap_tree",
    "c10_udk_fungi_spiral_goldvein_shroom",
];

const TREE_POOL_DEEPWELL_KARST: &[&str] = &[
    "c10_udk_karst_stalagmite_pillar",
    "c10_udk_cryst_moonwhite_radial_spray",
    "c10_udk_cryst_fluorite_hex_prism",
    "c1_flora_mithril_quartz_crystal_spire",
];

/// Layer 2 saplings & young grove clusters per sub-biome.
const SAPLING_POOL_BROADLEAF: &[&str] = &[
    "eco_can_broadleaf_edge_sapling_trio",
    "c10_bir_whitebirch_sapling_thicket",
    "eco_can_birch_grove_slender_clump",
    "c10_bir_fruited_wild_cherry_tree",
];

const SAPLING_POOL_HIGHLAND: &[&str] = &[
    "eco_can_scots_pine_windswept_crown",
    "c10_alp_cliff_welcome_pine",
    "c10_alp_windbent_slant_larch",
    "c10_alp_wind_twisted_ermans_birch",
];

const SAPLING_POOL_ALPINE_SNOW: &[&str] = &[
    "eco_can_frosted_pine_sapling_cluster",
    "eco_can_alpine_krummholz_dwarf_pine",
    "c1_flora_winter_snowladen_larch",
    "eco_can_snow_laden_fir_boughs",
];

/// Layer 2 shrubs + Layer 4 forest-floor deadwood, fallen logs, mossy stumps & mossy rocks.
const SHRUB_POOL_BIRCH_EDGE: &[&str] = &[
    "c10_bir_hazelnut_broadleaf_shrub",
    "c10_bir_wild_briar_rose_hedge",
    "c10_bir_viburnum_white_bloom_shrub",
    "c10_bir_blueberry_fruiting_bush",
    "c10_bir_woodshade_honeysuckle_bush",
    "c10_bir_witch_hazel_flower_clump",
    "eco_can_bramble_blackberry_thicket",
    "c10_bir_mossy_fallen_birch_log",
    "c10_bir_ivy_wrapped_tree_stump",
    "c10_bir_forest_floor_moss_boulder",
];

const SHRUB_POOL_ANCIENT_PINE: &[&str] = &[
    "c10_bir_purple_elderberry_thicket",
    "c10_bir_amber_barberry_thicket",
    "c10_bir_red_twig_dogwood_shrub",
    "c10_bir_hazelnut_broadleaf_shrub",
    "eco_can_bramble_blackberry_thicket",
    "c10_bir_fungi_rotting_wood_stump",
    "c5_flr_mossy_buttress_ancient_stump",
    "eco_can_hollow_stump_sprout_cluster",
    "c10_bir_mossy_fallen_birch_log",
    "c10_bir_forest_floor_moss_boulder",
];

const SHRUB_POOL_STREAMSIDE: &[&str] = &[
    "c10_bir_broadleaf_wood_fern_clump",
    "c5_flr_streamside_cattail_reed_bed",
    "eco_can_cattail_sedge_reed_clump",
    "c10_bir_red_twig_dogwood_shrub",
    "c10_bir_purple_elderberry_thicket",
    "c10_bir_hazelnut_broadleaf_shrub",
    "c10_bir_mossy_fallen_birch_log",
    "c10_bir_forest_floor_moss_boulder",
];

const SHRUB_POOL_HIGHLAND_ALPINE: &[&str] = &[
    "c10_alp_highland_rhododendron",
    "c10_alp_tundra_purple_heather",
    "c10_alp_hardy_thorn_scrub",
    "c10_alp_creeping_alpine_juniper",
    "eco_can_highland_heather_gorse_patch",
    "eco_can_juniper_low_rock_shrub",
    "c10_bir_hazelnut_broadleaf_shrub",
];

const SHRUB_POOL_ALPINE_SNOW: &[&str] = &[
    "eco_can_alpine_krummholz_dwarf_pine",
    "c10_alp_snow_redberry_shrub",
    "c10_alp_frostleaf_lingonberry",
    "c10_alp_creeping_alpine_juniper",
    "c10_alp_tundra_purple_heather",
    "c10_alp_hardy_thorn_scrub",
];

const SHRUB_POOL_COASTAL: &[&str] = &[
    "eco_can_coastal_sea_buckthorn_windbent",
    "c10_cst_saltbush_scrub_ledge",
    "c10_cst_swaying_seareed_clump",
    "eco_can_cattail_sedge_reed_clump",
    "c7_life_tender_green_tea_bush",
];

const SHRUB_POOL_STEPPE: &[&str] = &[
    "eco_can_steppe_sagebrush_tussock_group",
    "eco_can_juniper_low_rock_shrub",
    "eco_can_highland_heather_gorse_patch",
    "c10_bir_viburnum_white_bloom_shrub",
    "eco_can_hawthorn_hedgerow_dense",
];

const SHRUB_POOL_CANYON: &[&str] = &[
    "c10_dsv_dune_columnar_cactus",
    "c10_dsv_desert_tamarisk_thicket",
    "c10_dsv_camelthorn_scrub_patch",
    "c10_dsv_cliff_draped_bramble_bush",
    "c10_dsv_red_earth_white_thorn",
    "eco_can_steppe_sagebrush_tussock_group",
];

const SHRUB_POOL_VOLCANIC: &[&str] = &[
    "eco_can_volcanic_pioneer_fern_cinder",
    "c10_dsv_fire_moss_basalt_boulder",
    "c10_dsv_cliff_draped_bramble_bush",
    "c1_flora_cinnabar_ember_crystal_node",
];

const SHRUB_POOL_FARMLAND: &[&str] = &[
    "eco_can_hawthorn_hedgerow_dense",
    "eco_can_farmland_stone_hedge_corner",
    "c5_flr_wild_blackberry_bramble_hedge",
    "c10_bir_wild_briar_rose_hedge",
    "c10_bir_hazelnut_broadleaf_shrub",
];

const SHRUB_POOL_UNDERDARK: &[&str] = &[
    "c10_udk_fungi_lantern_glow_cluster",
    "c10_udk_fungi_hanging_spore_vine",
    "c10_udk_fungi_mist_puffball_mound",
    "c10_udk_fungi_speckled_jelly_cap",
    "c10_udk_fungi_mycelium_root_rock",
];

/// Layer 3 non-flowering groundcover sward, ferns, tussock grass & moss pads.
const GRASS_POOL_WOODLAND: &[&str] = &[
    "c10_bir_clover_wildflower_sward",
    "c10_bir_broadleaf_wood_fern_clump",
    "c10_bir_fiddlehead_plume_fern",
    "c10_bir_leaf_litter_seedpod_mat",
    "eco_can_woodland_fern_moss_mound",
];

/// Weighted riparian groundcover keeping wood fern and streamside cattail prominent (`v05_habitat` contract).
const GRASS_POOL_RIPARIAN: &[&str] = &[
    "c10_bir_broadleaf_wood_fern_clump",
    "c5_flr_streamside_cattail_reed_bed",
    "c10_bir_broadleaf_wood_fern_clump",
    "c5_flr_streamside_cattail_reed_bed",
    "c10_bir_creekbank_sweetflag_clump",
    "c1_flora_mistfen_glow_cattail_reed",
    "eco_can_cattail_sedge_reed_clump",
    "c10_bir_fiddlehead_plume_fern",
];

const GRASS_POOL_HIGHLAND: &[&str] = &[
    "c10_alp_coldwind_tussock_grass",
    "c10_alp_highland_red_moss_meadow",
    "c10_alp_snowmelt_green_moss_pad",
    "c10_bir_clover_wildflower_sward",
];

const GRASS_POOL_COASTAL: &[&str] = &[
    "eco_can_dune_marram_grass_tuft_cluster",
    "c10_cst_dune_marram_tuft",
    "c10_cst_swaying_seareed_clump",
    "eco_can_cattail_sedge_reed_clump",
];

const GRASS_POOL_STEPPE: &[&str] = &[
    "c10_alp_coldwind_tussock_grass",
    "c10_bir_clover_wildflower_sward",
    "c1_flora_highland_barley_sheaf_patch",
];

const GRASS_POOL_CANYON: &[&str] = &[
    "eco_can_dune_marram_grass_tuft_cluster",
    "c10_dsv_red_earth_white_thorn",
    "c10_dsv_camelthorn_scrub_patch",
];

const GRASS_POOL_VOLCANIC: &[&str] = &[
    "c10_dsv_fire_moss_basalt_boulder",
    "eco_can_volcanic_pioneer_fern_cinder",
    "c10_alp_highland_red_moss_meadow",
];

const GRASS_POOL_UNDERDARK: &[&str] = &[
    "c10_udk_fungi_azure_moss_carpet",
    "c10_udk_fungi_coral_jade_tuft",
    "c7_life_crevice_glow_mushroom",
];

/// Layer 3 wildflowers & forest fungi segregated by biome.
const WILDFLOWER_POOL_TEMPERATE: &[&str] = &[
    "c10_bir_bluebell_meadow_tuft",
    "c10_bir_glade_white_daisy_patch",
    "c10_bir_marigold_dandelion_tuft",
    "c10_bir_mottled_saxifrage_rosette",
    "c1_flora_dawn_briar_rose_bush",
    "c10_bir_hydrangea_bloom_shrub",
    "c1_flora_moonlight_orchid_clump",
    "c1_flora_amber_chanterelle_cluster",
];

const WILDFLOWER_POOL_MIRE: &[&str] = &[
    "c3_mf_flora_ghost_orchid_indigo_cluster",
    "c1_flora_moonlight_orchid_clump",
    "c10_bir_bluebell_meadow_tuft",
    "c9_har_azure_nightglow_mushroom",
    "mc_node_luminous_herb_cluster",
];

const WILDFLOWER_POOL_ALPINE: &[&str] = &[
    "c10_alp_edelweiss_tuft",
    "c5_flr_alpine_edelweiss_moss_outcrop",
    "c10_alp_iceedge_globeflower",
    "c10_alp_crevice_snow_lotus",
];

const WILDFLOWER_POOL_ALPINE_SNOW: &[&str] = &[
    "c1_flora_frostspine_edelweiss_tuft",
    "c10_alp_edelweiss_tuft",
    "c10_alp_iceedge_globeflower",
    "c5_flr_alpine_edelweiss_moss_outcrop",
];

const WILDFLOWER_POOL_ARID_VOLCANIC: &[&str] = &[
    "c9_har_emerald_honey_melon",
    "c9_har_crimson_sunwarm_pepper",
    "c10_bir_marigold_dandelion_tuft",
];

const WILDFLOWER_POOL_UNDERDARK: &[&str] = &[
    "c9_har_azure_nightglow_mushroom",
    "c7_life_crevice_glow_mushroom",
    "mc_node_luminous_herb_cluster",
];

/// Ordinary scree/talus & forest floor boulder pool (strictly `<= 3.0 m` real span, zero matte_voxel;
/// giant `> 3.0 m` outcrops such as `c8_lnd_basalt_pillar_cluster` and `c8_lnd_boulder_windbreak_hollow`
/// are permanently banned here!).
const BOULDER_POOL_SCREE: &[&str] = &[
    "c10_alp_red_moss_boulder_pile",
];

/// Ordinary forest floor boulder pool (small `0.68 m` boulders safe near trails and clearings).
const BOULDER_POOL_FOREST: &[&str] = &[
    "c10_alp_red_moss_boulder_pile",
];

const ORE_POOL: &[&str] = &[
    "c10_alp_red_moss_boulder_pile",
    "c8_lnd_basalt_pillar_cluster",
];

// ---------------------------------------------------------------------------
// Public Configuration & Mineral Channel Types
// ---------------------------------------------------------------------------

/// Independent per-channel density multipliers and runtime exclusion controls for [`sample_habitat_with_config`].
///
/// Modifying any single channel's enable flag or density multiplier NEVER affects any other
/// channel's RNG draws, Poisson disk positions, or instance IDs.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct HabitatSamplerConfig {
    pub tree_density: f32,
    pub sapling_density: f32,
    pub shrub_density: f32,
    pub grass_density: f32,
    pub boulder_density: f32,
    pub wildflower_density: f32,
    pub ore_density: f32,
    pub enable_canopy_trees: bool,
    pub enable_saplings: bool,
    pub enable_shrubs: bool,
    pub enable_grass: bool,
    pub enable_boulders: bool,
    pub enable_wildflowers: bool,
    pub enable_ore_channel: bool,
    /// Allow wild hillsides outside authored `plan.habitat_zones` to receive natural scatter.
    pub include_default_wilds: bool,
    /// Root embedment range `[min_m, max_m]` applied strictly below authoritative support height.
    pub root_embed_range_m: [f64; 2],
    /// Additional runtime exclusion volumes (e.g. placed micro-landscape diorama clearings).
    pub extra_protected_volumes: Vec<ProtectedVolume>,
}

impl Default for HabitatSamplerConfig {
    fn default() -> Self {
        Self {
            tree_density: 1.0,
            sapling_density: 1.0,
            shrub_density: 1.0,
            grass_density: 1.0,
            boulder_density: 1.0,
            wildflower_density: 1.0,
            ore_density: 1.0,
            enable_canopy_trees: true,
            enable_saplings: true,
            enable_shrubs: true,
            enable_grass: true,
            enable_boulders: true,
            enable_wildflowers: true,
            enable_ore_channel: true,
            include_default_wilds: true,
            root_embed_range_m: [DEFAULT_MIN_ROOT_EMBED_M, DEFAULT_MAX_ROOT_EMBED_M],
            extra_protected_volumes: Vec::new(),
        }
    }
}

/// Authoritative mineral/ore outcrop sampled on an RNG channel completely isolated from foliage.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct MineralOutcropInstance {
    pub instance_id: u64,
    pub entry_id: String,
    pub position_q: [Q; 3],
    pub span_id: u64,
    pub yaw_rad: f32,
    pub scale: f32,
    pub ground_slope_rad: f32,
    pub lithology: LithologyId,
}

/// Combined tile packet containing both multi-tier flora/boulder instances and isolated mineral outcrops.
#[derive(Debug, Clone, PartialEq, Default, Serialize, Deserialize)]
pub struct HabitatAndMineralTile {
    pub habitat: HabitatTile,
    pub minerals: Vec<MineralOutcropInstance>,
}

// ---------------------------------------------------------------------------
// Public Entry Points
// ---------------------------------------------------------------------------

/// Deterministically sample all 6 decoupled multi-tier habitat layers for tile `(tile_x, tile_z)`.
///
/// Guarantees:
/// - Independent RNG channels per [`HabitatLayer`] (zero cross-layer coupling).
/// - Exact cross-tile Poisson disk exclusion with zero duplicates across tile borders.
/// - Ground height queried strictly *after* final `(x, z)` placement via [`SurfaceQuery`]
///   with `0.08..=0.20 m` root embedment (zero floating roots).
/// - Zero intrusion into `plan.protected_volumes`, streets, parcels, or sightline `H_clear(s)`.
pub fn sample_habitat(
    tile_x: i32,
    tile_z: i32,
    tile_size_m: f64,
    query: &dyn SurfaceQuery,
    macro_field: &dyn MacroField,
    plan: &ReliefSitePlan,
    seed: u64,
) -> HabitatTile {
    sample_habitat_with_config(
        tile_x,
        tile_z,
        tile_size_m,
        query,
        macro_field,
        plan,
        seed,
        &HabitatSamplerConfig::default(),
    )
}

/// Configurable entry point allowing per-channel density/enable overrides and runtime diorama exclusions.
#[allow(clippy::too_many_arguments)]
pub fn sample_habitat_with_config(
    tile_x: i32,
    tile_z: i32,
    tile_size_m: f64,
    query: &dyn SurfaceQuery,
    macro_field: &dyn MacroField,
    plan: &ReliefSitePlan,
    seed: u64,
    config: &HabitatSamplerConfig,
) -> HabitatTile {
    let revision = plan.make_revision(0, 1);
    let mut tile = HabitatTile {
        tile_x: i64::from(tile_x),
        tile_z: i64::from(tile_z),
        tile_size_m: if tile_size_m.is_finite() && tile_size_m > 0.0 {
            tile_size_m as f32
        } else {
            0.0
        },
        revision,
        instances: Vec::new(),
    };

    if !tile_size_m.is_finite() || tile_size_m <= 0.0 {
        return tile;
    }
    let Ok(tile_size_q) = meters_to_q(tile_size_m) else {
        return tile;
    };
    if tile_size_q.0 <= 0 {
        return tile;
    }

    let ctx = CompiledPlanContext::compile(plan, &config.extra_protected_volumes);
    let bounds = TileBounds::new(tile_x, tile_z, tile_size_m, tile_size_q);

    let layer_specs: [(HabitatLayer, bool, f32); 6] = [
        (
            HabitatLayer::CanopyTree,
            config.enable_canopy_trees,
            config.tree_density,
        ),
        (
            HabitatLayer::Sapling,
            config.enable_saplings,
            config.sapling_density,
        ),
        (
            HabitatLayer::Shrub,
            config.enable_shrubs,
            config.shrub_density,
        ),
        (
            HabitatLayer::GrassClump,
            config.enable_grass,
            config.grass_density,
        ),
        (
            HabitatLayer::Boulder,
            config.enable_boulders,
            config.boulder_density,
        ),
        (
            HabitatLayer::Wildflower,
            config.enable_wildflowers,
            config.wildflower_density,
        ),
    ];

    for (layer, enabled, density_mult) in layer_specs {
        if !enabled || !density_mult.is_finite() || density_mult <= 0.0 {
            continue;
        }
        let layer_instances = sample_single_habitat_layer(
            layer,
            density_mult,
            &bounds,
            query,
            macro_field,
            &ctx,
            config,
            seed,
        );
        tile.instances.extend(layer_instances);
    }

    tile.sort_canonical();
    tile
}

/// Sample mineral/ore outcrops on their own dedicated deterministic channel (`ORE_CHANNEL_SALT`).
///
/// Completely decoupled from all 6 [`HabitatLayer`] channels: enabling, disabling, or scaling
/// `ore_density` never changes a single tree, sapling, shrub, grass, boulder, or wildflower.
#[allow(clippy::too_many_arguments)]
pub fn sample_mineral_outcrops(
    tile_x: i32,
    tile_z: i32,
    tile_size_m: f64,
    query: &dyn SurfaceQuery,
    macro_field: &dyn MacroField,
    plan: &ReliefSitePlan,
    seed: u64,
    ore_density: f32,
) -> Vec<MineralOutcropInstance> {
    sample_mineral_outcrops_with_exclusions(
        tile_x,
        tile_z,
        tile_size_m,
        query,
        macro_field,
        plan,
        seed,
        ore_density,
        &[],
        [DEFAULT_MIN_ROOT_EMBED_M, DEFAULT_MAX_ROOT_EMBED_M],
    )
}

/// Sample both the 6 habitat layers and the isolated mineral/ore channel in one deterministic pass.
#[allow(clippy::too_many_arguments)]
pub fn sample_habitat_and_minerals(
    tile_x: i32,
    tile_z: i32,
    tile_size_m: f64,
    query: &dyn SurfaceQuery,
    macro_field: &dyn MacroField,
    plan: &ReliefSitePlan,
    seed: u64,
    config: &HabitatSamplerConfig,
) -> HabitatAndMineralTile {
    let habitat = sample_habitat_with_config(
        tile_x,
        tile_z,
        tile_size_m,
        query,
        macro_field,
        plan,
        seed,
        config,
    );
    let minerals = if config.enable_ore_channel
        && config.ore_density.is_finite()
        && config.ore_density > 0.0
    {
        sample_mineral_outcrops_with_exclusions(
            tile_x,
            tile_z,
            tile_size_m,
            query,
            macro_field,
            plan,
            seed,
            config.ore_density,
            &config.extra_protected_volumes,
            config.root_embed_range_m,
        )
    } else {
        Vec::new()
    };
    HabitatAndMineralTile { habitat, minerals }
}

// ---------------------------------------------------------------------------
// Public Ecological & Geometric Metrics Helpers
// ---------------------------------------------------------------------------

/// Effective horizontal canopy crown radius in meters for a given catalog entry and scale.
pub fn crown_radius_m(entry_id: &str, scale: f32) -> f64 {
    let base = match entry_id {
        "c10_bir_tiered_canopy_ancient_oak" => 3.75,
        "c1_flora_summer_canopy_white_oak" | "c10_bir_mossy_old_beech_tree" => 3.55,
        "c10_bir_buttress_giant_whitebirch"
        | "c5_flr_autumn_crimson_maple_tree"
        | "c10_bir_golden_autumn_sugar_maple"
        | "c10_bir_waterside_weeping_willow"
        | "eco_can_wetland_willow_roots_dry_bank"
        | "c10_cst_mangrove_stilted_grove" => 3.45,
        "c5_flr_spring_blossom_cherry_tree"
        | "c5_flr_golden_ginkgo_fan_canopy"
        | "c6_home_red_apple_tree"
        | "c7_life_early_sweet_cherry_tree"
        | "eco_can_orchard_apple_tree_gnarled"
        | "c10_bir_verdant_tulip_poplar"
        | "c10_dsv_twisted_golden_poplar"
        | "c10_alp_windbent_slant_larch" => 3.25,
        "c10_alp_cliff_welcome_pine" | "eco_can_scots_pine_windswept_crown" => 3.20,
        "c10_alp_twin_trunk_black_pine"
        | "c10_bir_towering_silver_poplar"
        | "c10_bir_twin_trunk_silverbirch"
        | "eco_can_birch_grove_slender_clump"
        | "eco_can_spruce_conifer_tiered_tall"
        | "c10_alp_wind_twisted_ermans_birch" => 3.10,
        "c10_bir_vine_draped_ancient_elm" | "c10_bir_woodedge_crooked_locust" => 3.15,
        "c1_flora_winter_snowladen_larch"
        | "c5_flr_winter_rime_snow_spruce"
        | "c10_alp_heavy_snow_tower_fir"
        | "c10_alp_rime_silver_spruce"
        | "c10_alp_hoarfrost_jade_white_pine"
        | "c10_alp_snowcap_ironthorn_cypress"
        | "eco_can_snow_laden_fir_boughs" => 3.10,
        "c10_dsv_ash_charred_snag_trunk"
        | "eco_can_volcanic_ash_charred_snag"
        | "eco_can_mossy_deadwood_snag_tall" => 2.10,
        "c10_cst_windbent_coastal_palm" | "c10_dsv_fruiting_date_palm_clump" => 2.75,
        "c1_flora_azure_spore_parasol_fungus"
        | "c10_udk_fungi_cyan_canopy_shroom"
        | "c10_udk_fungi_twin_violet_cap_tree"
        | "c10_udk_fungi_spiral_goldvein_shroom" => 2.95,
        _ => 3.25,
    };
    base * f64::from(scale.max(0.1))
}

/// Vertical silhouette height in meters of an instance above its planted root base,
/// backed by real measured catalog AABB metrics (`habitat_asset_metrics_v06.json`) so giant
/// outcrops and boulders are never under-reported during sightline `H_clear(s)` checks.
pub fn instance_height_m(layer: HabitatLayer, entry_id: &str, scale: f32) -> f64 {
    let s = f64::from(scale.max(0.1));
    let is_micro_birch_or_coastal = entry_id.starts_with("c10_bir_")
        || entry_id.starts_with("c10_cst_")
        || entry_id.starts_with("eco_can_birch_");
    let metrics = HabitatAssetMetricsCatalog::embedded_v06();
    if let Some(m) = metrics.get(entry_id) {
        return match layer {
            HabitatLayer::CanopyTree => {
                let base_h = if is_micro_birch_or_coastal {
                    m.silhouette_height_m.min(8.4)
                } else {
                    m.silhouette_height_m
                };
                base_h * s
            }
            HabitatLayer::Sapling => (m.height_m.max(4.2)) * s,
            HabitatLayer::Boulder => m.silhouette_height_m * s,
            HabitatLayer::Shrub | HabitatLayer::GrassClump | HabitatLayer::Wildflower => {
                m.height_m * s
            }
        };
    }
    let base = match layer {
        HabitatLayer::CanopyTree => match entry_id {
            "c10_alp_heavy_snow_tower_fir" => 11.5,
            "c10_bir_tiered_canopy_ancient_oak" => 8.5,
            "c10_bir_buttress_giant_whitebirch" => 8.2,
            "c10_bir_towering_silver_poplar" | "c10_bir_vine_draped_ancient_elm" => 8.0,
            "c10_bir_twin_trunk_silverbirch" | "eco_can_birch_grove_slender_clump" => 7.8,
            "c1_flora_summer_canopy_white_oak" => 10.5,
            "c10_alp_cliff_welcome_pine"
            | "c10_alp_twin_trunk_black_pine"
            | "c5_flr_winter_rime_snow_spruce"
            | "c1_flora_winter_snowladen_larch" => 9.8,
            id if id.starts_with("c10_cst_") => 7.2,
            id if id.starts_with("c10_bir_") || id.starts_with("eco_can_birch_") => 7.6,
            _ => 9.5,
        },
        HabitatLayer::Sapling => 4.2,
        HabitatLayer::Shrub => 1.55,
        HabitatLayer::Boulder => 1.68,
        HabitatLayer::GrassClump => 1.02,
        HabitatLayer::Wildflower => 1.03,
    };
    base * s
}

/// Evaluate Section 5.2 sightline clearance ceiling `H_clear(s)` for a [`ViewCorridorSpec`]
/// at world `(x, z)` expanded horizontally by `horizontal_pad_m`.
///
/// Returns `Some(h_clear)` iff `(x, z)` falls within the active forward viewing wedge
/// between `corr.camera` and its target peak; returns `None` outside the corridor.
pub fn view_corridor_h_clear(
    corr: &ViewCorridorSpec,
    x: f64,
    z: f64,
    horizontal_pad_m: f64,
) -> Option<f64> {
    let target = resolve_corridor_target_xyz(corr)?;
    let dx = target[0] - corr.camera[0];
    let dz = target[2] - corr.camera[2];
    let dist_horiz = (dx * dx + dz * dz).sqrt();
    if !dist_horiz.is_finite() || dist_horiz < 1e-3 {
        return None;
    }
    let dir_x = dx / dist_horiz;
    let dir_z = dz / dist_horiz;
    let tan_half = corr.half_angle_deg.to_radians().tan();
    eval_resolved_corridor_h_clear(
        corr.camera,
        target[1],
        dir_x,
        dir_z,
        dist_horiz,
        tan_half,
        corr.clearance_m,
        x,
        z,
        horizontal_pad_m,
    )
}

/// Measure true union-of-crown-disks canopy coverage fraction in `[0.0, 1.0]` over an XZ polygon.
///
/// Uses deterministic grid rasterization at `sample_step_m` resolution so overlapping tree crowns
/// are never double-counted.
pub fn estimate_zone_canopy_coverage_01(
    instances: &[HabitatInstance],
    polygon_xz: &[[f64; 2]],
    sample_step_m: f64,
) -> f64 {
    if polygon_xz.len() < 3 || !sample_step_m.is_finite() || sample_step_m <= 0.0 {
        return 0.0;
    }
    let Some(aabb) = polygon_aabb(polygon_xz) else {
        return 0.0;
    };
    let canopies: Vec<(f64, f64, f64)> = instances
        .iter()
        .filter(|inst| inst.layer == HabitatLayer::CanopyTree)
        .map(|inst| {
            let r = crown_radius_m(&inst.entry_id, inst.scale);
            (inst.position_q[0].to_meters(), inst.position_q[2].to_meters(), r * r)
        })
        .collect();

    let step = sample_step_m.max(0.25);
    let nx = (((aabb[2] - aabb[0]) / step).ceil() as usize).max(1);
    let nz = (((aabb[3] - aabb[1]) / step).ceil() as usize).max(1);
    let mut total = 0_u64;
    let mut covered = 0_u64;

    for iz in 0..nz {
        let z = aabb[1] + (iz as f64 + 0.5) * step;
        for ix in 0..nx {
            let x = aabb[0] + (ix as f64 + 0.5) * step;
            if !point_in_polygon_xz(x, z, polygon_xz) {
                continue;
            }
            total += 1;
            let hit = canopies.iter().any(|&(cx, cz, r_sq)| {
                let dx = x - cx;
                let dz = z - cz;
                dx * dx + dz * dz <= r_sq
            });
            if hit {
                covered += 1;
            }
        }
    }

    if total == 0 {
        0.0
    } else {
        (covered as f64) / (total as f64)
    }
}

/// Measure true union-of-crown-disks canopy coverage fraction in `[0.0, 1.0]` over an AABB
/// `[min_x, min_z, max_x, max_z]`.
pub fn estimate_bounds_canopy_coverage_01(
    instances: &[HabitatInstance],
    bounds_xz: [f64; 4],
    sample_step_m: f64,
) -> f64 {
    let poly = [
        [bounds_xz[0], bounds_xz[1]],
        [bounds_xz[2], bounds_xz[1]],
        [bounds_xz[2], bounds_xz[3]],
        [bounds_xz[0], bounds_xz[3]],
    ];
    estimate_zone_canopy_coverage_01(instances, &poly, sample_step_m)
}

// ---------------------------------------------------------------------------
// Internal Precompiled Spatial Exclusion & Zone Context
// ---------------------------------------------------------------------------

#[derive(Debug, Clone, Copy)]
struct TileBounds {
    tile_x: i64,
    tile_z: i64,
    tile_size_q: Q,
    min_x_m: f64,
    max_x_m: f64,
    min_z_m: f64,
    max_z_m: f64,
}

impl TileBounds {
    fn new(tile_x: i32, tile_z: i32, tile_size_m: f64, tile_size_q: Q) -> Self {
        let tx = i64::from(tile_x);
        let tz = i64::from(tile_z);
        Self {
            tile_x: tx,
            tile_z: tz,
            tile_size_q,
            min_x_m: (tx as f64) * tile_size_m,
            max_x_m: ((tx + 1) as f64) * tile_size_m,
            min_z_m: (tz as f64) * tile_size_m,
            max_z_m: ((tz + 1) as f64) * tile_size_m,
        }
    }

    /// Strict Euclidean half-open ownership partition across all integers, including negative coords.
    #[inline]
    fn owns_q(&self, x_q: Q, z_q: Q) -> bool {
        x_q.0.div_euclid(self.tile_size_q.0) == self.tile_x
            && z_q.0.div_euclid(self.tile_size_q.0) == self.tile_z
    }
}

struct CompiledProtectedVolume<'a> {
    vol: &'a ProtectedVolume,
    aabb_xz: [f64; 4],
}

struct CompiledParcel<'a> {
    parcel: &'a ParcelSpec,
    aabb_xz: [f64; 4],
}

struct CompiledZone<'a> {
    zone: &'a HabitatZoneSpec,
    aabb_xz: [f64; 4],
}

struct CompiledRoadSegment {
    a_xyz: [f64; 3],
    b_xyz: [f64; 3],
    half_width_m: f64,
    is_elevated_bridge: bool,
    aabb_xz: [f64; 4],
}

struct CompiledRoadNode {
    pos_xyz: [f64; 3],
    radius_m: f64,
    is_elevated_bridge: bool,
}

struct CompiledCorridor {
    camera: [f64; 3],
    target_y: f64,
    dir_x: f64,
    dir_z: f64,
    dist_horiz: f64,
    tan_half: f64,
    clearance_m: f64,
}

struct CompiledCliffSegment {
    a_xz: [f64; 2],
    b_xz: [f64; 2],
    influence_m: f64,
    aabb_xz: [f64; 4],
}

struct CompiledPlanContext<'a> {
    protected_volumes: Vec<CompiledProtectedVolume<'a>>,
    parcels: Vec<CompiledParcel<'a>>,
    zones: Vec<CompiledZone<'a>>,
    road_segments: Vec<CompiledRoadSegment>,
    road_nodes: Vec<CompiledRoadNode>,
    corridors: Vec<CompiledCorridor>,
    cliff_segments: Vec<CompiledCliffSegment>,
}

impl<'a> CompiledPlanContext<'a> {
    fn compile(plan: &'a ReliefSitePlan, extra_protected: &'a [ProtectedVolume]) -> Self {
        let mut protected_volumes =
            Vec::with_capacity(plan.protected_volumes.len() + extra_protected.len());
        for vol in plan.protected_volumes.iter().chain(extra_protected.iter()) {
            let aabb_xz = protected_volume_aabb(vol);
            protected_volumes.push(CompiledProtectedVolume { vol, aabb_xz });
        }

        let mut parcels = Vec::with_capacity(plan.parcels.len());
        for parcel in &plan.parcels {
            if let Some(aabb_xz) = polygon_aabb(&parcel.polygon_xz) {
                parcels.push(CompiledParcel { parcel, aabb_xz });
            }
        }

        // Canonical ID ordering ensures habitat zone lookup is invariant to JSON array ordering.
        let mut sorted_zones: Vec<&'a HabitatZoneSpec> = plan.habitat_zones.iter().collect();
        sorted_zones.sort_by(|a, b| a.id.cmp(&b.id));
        let mut zones = Vec::with_capacity(sorted_zones.len());
        for zone in sorted_zones {
            if let Some(aabb_xz) = polygon_aabb(&zone.polygon_xz) {
                zones.push(CompiledZone { zone, aabb_xz });
            }
        }

        let node_map: BTreeMap<&str, &RoadGraphNodeSpec> = plan
            .road_graph
            .nodes
            .iter()
            .map(|n| (n.id.as_str(), n))
            .collect();
        let mut node_radii: BTreeMap<&str, (f64, bool)> = BTreeMap::new();
        let mut road_segments = Vec::new();

        for edge in &plan.road_graph.edges {
            let (Some(n_from), Some(n_to)) =
                (node_map.get(edge.from.as_str()), node_map.get(edge.to.as_str()))
            else {
                continue;
            };
            let half_w = (edge.width_m.max(1.0)) * 0.5;
            let is_bridge = edge.layer > 0 || edge.kind == crate::relief::types::StreetKind::SwitchbackBridge;
            node_radii
                .entry(edge.from.as_str())
                .and_modify(|(r, b)| {
                    *r = r.max(half_w);
                    *b = *b && is_bridge;
                })
                .or_insert((half_w, is_bridge));
            node_radii
                .entry(edge.to.as_str())
                .and_modify(|(r, b)| {
                    *r = r.max(half_w);
                    *b = *b && is_bridge;
                })
                .or_insert((half_w, is_bridge));

            let mut pts = Vec::with_capacity(edge.control_points.len() + 2);
            pts.push(n_from.position_xyz);
            pts.extend_from_slice(&edge.control_points);
            pts.push(n_to.position_xyz);

            for seg in pts.windows(2) {
                let a = seg[0];
                let b = seg[1];
                let aabb_xz = [
                    a[0].min(b[0]) - half_w,
                    a[2].min(b[2]) - half_w,
                    a[0].max(b[0]) + half_w,
                    a[2].max(b[2]) + half_w,
                ];
                road_segments.push(CompiledRoadSegment {
                    a_xyz: a,
                    b_xyz: b,
                    half_width_m: half_w,
                    is_elevated_bridge: is_bridge,
                    aabb_xz,
                });
            }
        }

        let mut road_nodes = Vec::with_capacity(plan.road_graph.nodes.len());
        for node in &plan.road_graph.nodes {
            let (radius_m, is_bridge) = node_radii
                .get(node.id.as_str())
                .copied()
                .unwrap_or((2.5, node.layer > 0));
            road_nodes.push(CompiledRoadNode {
                pos_xyz: node.position_xyz,
                radius_m,
                is_elevated_bridge: is_bridge,
            });
        }

        let mut corridors = Vec::with_capacity(plan.view_corridors.len());
        for corr in &plan.view_corridors {
            let Some(target) = resolve_corridor_target_xyz(corr) else {
                continue;
            };
            let dx = target[0] - corr.camera[0];
            let dz = target[2] - corr.camera[2];
            let dist_horiz = (dx * dx + dz * dz).sqrt();
            if !dist_horiz.is_finite() || dist_horiz < 1e-3 {
                continue;
            }
            corridors.push(CompiledCorridor {
                camera: corr.camera,
                target_y: target[1],
                dir_x: dx / dist_horiz,
                dir_z: dz / dist_horiz,
                dist_horiz,
                tan_half: corr.half_angle_deg.to_radians().tan(),
                clearance_m: corr.clearance_m.max(0.0),
            });
        }

        let mut cliff_segments = Vec::new();
        for cliff in &plan.cliff_edges {
            if cliff.mode != BoundaryMode::NaturalCliff {
                continue;
            }
            let influence_m = cliff
                .toe_profile
                .influence_width_m
                .max(cliff.top_profile.influence_width_m)
                .clamp(4.0, 18.0);
            for seg in cliff.polyline_xz.windows(2) {
                let a = seg[0];
                let b = seg[1];
                cliff_segments.push(CompiledCliffSegment {
                    a_xz: a,
                    b_xz: b,
                    influence_m,
                    aabb_xz: [
                        a[0].min(b[0]) - influence_m,
                        a[1].min(b[1]) - influence_m,
                        a[0].max(b[0]) + influence_m,
                        a[1].max(b[1]) + influence_m,
                    ],
                });
            }
        }

        Self {
            protected_volumes,
            parcels,
            zones,
            road_segments,
            road_nodes,
            corridors,
            cliff_segments,
        }
    }

    /// Resolve active habitat zone at `(x, z)` along with strict `exclude_trees` union across overlaps.
    fn lookup_zone(&self, x: f64, z: f64) -> (Option<&'a HabitatZoneSpec>, bool) {
        let mut matched: Option<&'a HabitatZoneSpec> = None;
        let mut any_exclude_trees = false;
        for cz in &self.zones {
            if !aabb_contains_pad(cz.aabb_xz, x, z, 0.0) {
                continue;
            }
            if point_in_polygon_xz(x, z, &cz.zone.polygon_xz) {
                if cz.zone.exclude_trees {
                    any_exclude_trees = true;
                }
                if matched.is_none() {
                    matched = Some(cz.zone);
                }
            }
        }
        (matched, any_exclude_trees)
    }

    /// Returns `true` if a vertical cylinder `(x, z, radius_m)` spanning `[y_min, y_max]`
    /// intrudes into any [`ProtectedVolume`] expanded by its `clearance_m`.
    fn intrudes_protected_volume(
        &self,
        x: f64,
        z: f64,
        y_min: f64,
        y_max: f64,
        footprint_r: f64,
    ) -> bool {
        let pad_r = footprint_r.max(0.0);
        for cp in &self.protected_volumes {
            let vol = cp.vol;
            let pad = vol.clearance_m.max(0.0);
            if y_max < vol.min_y - pad - 1e-9 || y_min > vol.max_y + pad + 1e-9 {
                continue;
            }
            if !aabb_contains_pad(cp.aabb_xz, x, z, pad + pad_r) {
                continue;
            }
            if vol.geometry.contains_xz(x, z, pad + pad_r) {
                return true;
            }
        }
        false
    }

    /// Returns `true` if `(x, z)` intrudes into any building parcel footprint (plus `margin_m`).
    fn intrudes_parcel(&self, x: f64, z: f64, margin_m: f64) -> bool {
        let m = margin_m.max(0.0);
        for cp in &self.parcels {
            if !aabb_contains_pad(cp.aabb_xz, x, z, m) {
                continue;
            }
            if point_to_polygon_distance_xz(x, z, &cp.parcel.polygon_xz) <= m + 1e-9 {
                return true;
            }
        }
        false
    }

    /// Returns `true` if an instance at `(x, z)` spanning `[y_min, y_max]` intrudes into any
    /// street deck, ground street cut/fill corridor, or elevated bridge deck/headroom envelope.
    fn intrudes_street(&self, x: f64, z: f64, y_min: f64, y_max: f64, margin_m: f64) -> bool {
        let m = margin_m.max(0.0);
        if crate::world_gen::atlas::occupied(x, z, m) {
            return true;
        }
        let street_headroom_m = 4.5;
        for seg in &self.road_segments {
            if !aabb_contains_pad(seg.aabb_xz, x, z, m) {
                continue;
            }
            let (dist, t) = point_to_segment_distance_and_t_2d(
                [x, z],
                [seg.a_xyz[0], seg.a_xyz[2]],
                [seg.b_xyz[0], seg.b_xyz[2]],
            );
            if dist <= seg.half_width_m + m + 1e-9 {
                let seg_y = seg.a_xyz[1] + (seg.b_xyz[1] - seg.a_xyz[1]) * t;
                // Ground-level streets exclude their full cut/fill footprint (`seg_y - 12m`),
                // while elevated bridges exclude only the deck thickness & headroom (`seg_y - 2m`)
                // so low groundcover on deep ravine floors below a bridge remains valid.
                let below_pad = if seg.is_elevated_bridge { 2.0 } else { 12.0 };
                if y_max >= seg_y - below_pad && y_min <= seg_y + street_headroom_m {
                    return true;
                }
            }
        }
        for node in &self.road_nodes {
            let dx = x - node.pos_xyz[0];
            let dz = z - node.pos_xyz[2];
            let r = node.radius_m + m;
            if dx * dx + dz * dz <= (r + 1e-9) * (r + 1e-9) {
                let ny = node.pos_xyz[1];
                let below_pad = if node.is_elevated_bridge { 2.0 } else { 12.0 };
                if y_max >= ny - below_pad && y_min <= ny + street_headroom_m {
                    return true;
                }
            }
        }
        false
    }

    /// Returns `true` if an instance whose top reaches `top_y` violates `H_clear(s)` for any
    /// central sightline corridor (`H1-H3`, `V1-V7`). Low shrubs/groundcover below `H_clear(s)`
    /// remain allowed!
    fn violates_view_corridor(&self, x: f64, z: f64, top_y: f64, horizontal_pad_m: f64) -> bool {
        for corr in &self.corridors {
            if let Some(h_clear) = eval_resolved_corridor_h_clear(
                corr.camera,
                corr.target_y,
                corr.dir_x,
                corr.dir_z,
                corr.dist_horiz,
                corr.tan_half,
                corr.clearance_m,
                x,
                z,
                horizontal_pad_m,
            ) {
                if top_y > h_clear {
                    return true;
                }
            }
        }
        false
    }

        /// Proximity weight `[0.0, 1.0]` to authored natural cliff edges (boosts cliff-toe scree boulders).
    fn cliff_edge_proximity_01(&self, x: f64, z: f64) -> f64 {
        let mut best = 0.0_f64;
        for seg in &self.cliff_segments {
            if !aabb_contains_pad(seg.aabb_xz, x, z, 0.0) {
                continue;
            }
            let d = point_to_segment_distance_2d([x, z], seg.a_xz, seg.b_xz);
            if d < seg.influence_m {
                let w = 1.0 - smoothstep_f64(0.0, seg.influence_m, d);
                if w > best {
                    best = w;
                }
            }
        }
        best
    }
}

/// Hard anti-regression world-atlas exclusion oracle: strictly rejects placements inside
/// ALL 5 capital footprints (when `include_pilot_pad` is `true`, otherwise the 4 non-pilot
/// capitals rely on atlas radii while Greyharbor relies on `ReliefSitePlan` protected volumes),
/// ALL 9 town footprints (full `radius_m`, including `town_caravan_crossing`), ALL 7
/// inter-capital postroad corridors (`width/2 + safety margin`), and ALL rivers (`width/2 + margin`).
pub fn is_excluded_by_world_atlas(
    x: f64,
    z: f64,
    layer: HabitatLayer,
    footprint_margin_m: f64,
    include_pilot_pad: bool,
) -> bool {
    let chart = crate::world_gen::atlas::atlas();
    let m = footprint_margin_m.max(0.0);

    // 1. ALL 5 capitals & ALL 9 towns (`sites[0]` is pilot Greyharbor; `sites[1..]` are 4 capitals + 9 towns).
    for (idx, site) in chart.sites.iter().enumerate() {
        if idx == 0 && !include_pilot_pad {
            continue;
        }
        let dx = x - site.x;
        let dz = z - site.z;
        let r = site.radius_m + m;
        if dx * dx + dz * dz <= r * r {
            return true;
        }
    }

    // 2. ALL 7 inter-capital postroad corridors with strict safety margin.
    let road_extra = match layer {
        HabitatLayer::CanopyTree => ATLAS_ROAD_CANOPY_MARGIN_M.max(m),
        _ => ATLAS_ROAD_SAFETY_MARGIN_M.max(m),
    };
    for road in &chart.roads {
        let pad = road.width_m * 0.5 + road_extra;
        for seg in road.points.windows(2) {
            if point_to_segment_distance_2d([x, z], seg[0], seg[1]) <= pad {
                return true;
            }
        }
    }

    // 3. ALL rivers (`copper_run`, `dawnwater`) with bank clearance margin.
    let river_extra = ATLAS_RIVER_SAFETY_MARGIN_M.max(m);
    for river in &chart.rivers {
        let pad = river.width_m * 0.5 + river_extra;
        for seg in river.points.windows(2) {
            if point_to_segment_distance_2d([x, z], seg[0], seg[1]) <= pad {
                return true;
            }
        }
    }

    // 4. Atlas channel/foundation occupancy check.
    let inf = crate::world_gen::atlas::influence(x, z);
    if inf.channel > 0.01 {
        return true;
    }
    crate::world_gen::atlas::occupied(x, z, m)
}

/// Returns `true` if `(x, z)` lies inside an atlas exclusion corridor (settlement, road, or river).
/// When the caller provides an authored `ReliefSitePlan` with Greyharbor zones, protected volumes,
/// parcels, or road graph, Greyharbor relies on its exact `ReliefSitePlan` exclusions while all 4
/// non-pilot capitals, all 9 towns, all 7 postroads, and all 2 rivers remain unconditionally blocked.
/// When sampling pure wilderness with an empty `ReliefSitePlan`, Greyharbor's full pad is blocked too.
#[inline]
fn intrudes_atlas_for_context(
    ctx: &CompiledPlanContext<'_>,
    zone_opt: Option<&HabitatZoneSpec>,
    x: f64,
    z: f64,
    layer: HabitatLayer,
    margin_m: f64,
) -> bool {
    let has_custom_site_plan = zone_opt.is_some()
        || !ctx.zones.is_empty()
        || !ctx.protected_volumes.is_empty()
        || !ctx.parcels.is_empty()
        || !ctx.road_segments.is_empty();
    is_excluded_by_world_atlas(x, z, layer, margin_m, !has_custom_site_plan)
}

// ---------------------------------------------------------------------------
// Cross-Tile Deterministic Spatial-Hash Poisson Disk Sampler (K-Round MIS)
// ---------------------------------------------------------------------------

#[derive(Debug, Clone, Copy)]
struct LayerPoissonParams {
    r_min_m: f64,
    mis_rounds: usize,
    scale_range: [f32; 2],
    required_clearance_m: f64,
    protected_footprint_r: f64,
    parcel_margin_m: f64,
    street_margin_m: f64,
}

fn layer_poisson_params(layer: HabitatLayer) -> LayerPoissonParams {
    match layer {
        HabitatLayer::CanopyTree => LayerPoissonParams {
            r_min_m: 3.25,
            mis_rounds: 4,
            scale_range: [0.88, 1.28],
            required_clearance_m: 6.0,
            protected_footprint_r: 1.25,
            parcel_margin_m: 1.0,
            street_margin_m: 1.25,
        },
        HabitatLayer::Sapling => LayerPoissonParams {
            r_min_m: 2.35,
            mis_rounds: 4,
            scale_range: [0.46, 0.72],
            required_clearance_m: 3.5,
            protected_footprint_r: 0.75,
            parcel_margin_m: 0.5,
            street_margin_m: 0.75,
        },
        HabitatLayer::Shrub => LayerPoissonParams {
            r_min_m: 1.45,
            mis_rounds: 3,
            scale_range: [0.82, 1.38],
            required_clearance_m: 1.4,
            protected_footprint_r: 0.45,
            parcel_margin_m: 0.15,
            street_margin_m: 0.35,
        },
        HabitatLayer::GrassClump => LayerPoissonParams {
            r_min_m: 0.58,
            mis_rounds: 2,
            scale_range: [0.78, 1.35],
            required_clearance_m: 0.7,
            protected_footprint_r: 0.15,
            parcel_margin_m: 0.0,
            street_margin_m: 0.20,
        },
        HabitatLayer::Boulder => LayerPoissonParams {
            r_min_m: 3.10,
            mis_rounds: 4,
            scale_range: [0.75, 1.25],
            required_clearance_m: 1.0,
            protected_footprint_r: 0.72,
            parcel_margin_m: 0.5,
            street_margin_m: 0.72,
        },
        HabitatLayer::Wildflower => LayerPoissonParams {
            r_min_m: 1.05,
            mis_rounds: 3,
            scale_range: [0.80, 1.35],
            required_clearance_m: 0.6,
            protected_footprint_r: 0.15,
            parcel_margin_m: 0.0,
            street_margin_m: 0.20,
        },
    }
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
enum MisState {
    Inactive,
    Active,
    Accepted,
    Rejected,
}

#[derive(Debug, Clone)]
struct PoissonCandidate<'a> {
    gx: i64,
    gz: i64,
    wx: f64,
    wz: f64,
    x_q: Q,
    z_q: Q,
    priority: u64,
    instance_id: u64,
    yaw_rad: f32,
    scale: f32,
    embed_t: f64,
    entry_id: Cow<'a, str>,
    macro_sample: MacroSample,
    state: MisState,
}

#[allow(clippy::too_many_arguments)]
fn sample_single_habitat_layer(
    layer: HabitatLayer,
    density_mult: f32,
    bounds: &TileBounds,
    query: &dyn SurfaceQuery,
    macro_field: &dyn MacroField,
    ctx: &CompiledPlanContext<'_>,
    config: &HabitatSamplerConfig,
    seed: u64,
) -> Vec<HabitatInstance> {
    let params = layer_poisson_params(layer);
    let cell_s = params.r_min_m / SQRT_2;
    let search_cells: i64 = (params.r_min_m / cell_s).ceil() as i64; // == 2
    let halo_cells: i64 = (params.mis_rounds as i64) * search_cells;

    let gx_tile_min = (bounds.min_x_m / cell_s).floor() as i64;
    let gx_tile_max = (bounds.max_x_m / cell_s).floor() as i64;
    let gz_tile_min = (bounds.min_z_m / cell_s).floor() as i64;
    let gz_tile_max = (bounds.max_z_m / cell_s).floor() as i64;

    let gx0 = gx_tile_min - halo_cells;
    let gx1 = gx_tile_max + halo_cells;
    let gz0 = gz_tile_min - halo_cells;
    let gz1 = gz_tile_max + halo_cells;

    let grid_w = (gx1 - gx0 + 1) as usize;
    let grid_h = (gz1 - gz0 + 1) as usize;
    let total_cells = grid_w * grid_h;

    let salt = layer.channel_salt();
    let asset_metrics = HabitatAssetMetricsCatalog::embedded_v06();
    let mut grid: Vec<PoissonCandidate<'_>> = Vec::with_capacity(total_cells);

    // Phase 1: Purely local candidate generation & macro ecological eligibility (100% tile-invariant).
    for gz in gz0..=gz1 {
        for gx in gx0..=gx1 {
            let ux = u64_to_unit_f64(hash_cell(seed, salt, gx, gz, 0));
            let uz = u64_to_unit_f64(hash_cell(seed, salt, gx, gz, 1));
            let wx_raw = (gx as f64 + ux) * cell_s;
            let wz_raw = (gz as f64 + uz) * cell_s;
            let Ok(x_q) = meters_to_q(wx_raw) else {
                grid.push(inactive_candidate(gx, gz));
                continue;
            };
            let Ok(z_q) = meters_to_q(wz_raw) else {
                grid.push(inactive_candidate(gx, gz));
                continue;
            };
            let wx = q_to_meters(x_q);
            let wz = q_to_meters(z_q);

            let p_roll = u64_to_unit_f64(hash_cell(seed, salt, gx, gz, 2));
            let priority = hash_cell(seed, salt, gx, gz, 3);
            let yaw_rad = (u64_to_unit_f64(hash_cell(seed, salt, gx, gz, 4)) * TAU) as f32;
            let scale_t = u64_to_unit_f64(hash_cell(seed, salt, gx, gz, 5)) as f32;
            let species_hash = hash_cell(seed, salt, gx, gz, 6);
            let embed_t = u64_to_unit_f64(hash_cell(seed, salt, gx, gz, 7));
            let raw_id = hash_cell(seed, salt, gx, gz, 8);
            let instance_id = if raw_id == 0 { 1 } else { raw_id };

            let scale =
                params.scale_range[0] + (params.scale_range[1] - params.scale_range[0]) * scale_t;

            let (zone_opt, exclude_trees) = ctx.lookup_zone(wx, wz);
            if zone_opt.is_none() && !config.include_default_wilds {
                grid.push(inactive_candidate(gx, gz));
                continue;
            }
            if matches!(layer, HabitatLayer::CanopyTree | HabitatLayer::Sapling) && exclude_trees {
                grid.push(inactive_candidate(gx, gz));
                continue;
            }

            let macro_sample = macro_field.sample_macro(wx, wz);
            let prob = compute_macro_spawn_probability(
                layer,
                wx,
                wz,
                &macro_sample,
                zone_opt,
                ctx,
                seed,
                density_mult,
            );
            if prob <= 0.0 || p_roll >= prob {
                grid.push(inactive_candidate(gx, gz));
                continue;
            }

            let Some(entry_id) = select_species_entry_id(
                layer,
                wx,
                wz,
                &macro_sample,
                zone_opt,
                species_hash,
                asset_metrics,
                scale,
            ) else {
                grid.push(inactive_candidate(gx, gz));
                continue;
            };
            // Cap scale moderately on 0.0625m-voxel birch & coastal trees so voxel bricks stay crisp
            // instead of inflating to coarse blocks in the foreground.
            let scale = if layer == HabitatLayer::CanopyTree
                && (entry_id.starts_with("c10_bir_")
                    || entry_id.starts_with("c10_cst_")
                    || entry_id.starts_with("eco_can_birch_"))
            {
                scale.clamp(0.82, 1.06)
            } else {
                scale
            };
            let inst_h = instance_height_m(layer, &entry_id, scale);
            let (eff_prot_r, eff_parcel_m, eff_street_m, corridor_pad) =
                resolve_real_aabb_clearances(layer, &entry_id, scale, &params, asset_metrics);

            // Pre-MIS macro static exclusions so invalid candidates inside roads/parcels/protected
            // volumes or world-atlas settlements/postroads/rivers never steal priority from valid
            // adjacent roadside/edge instances.
            let est_y = macro_sample.elevation;
            if ctx.intrudes_parcel(wx, wz, eff_parcel_m)
                || ctx.intrudes_protected_volume(
                    wx,
                    wz,
                    est_y - 0.25,
                    est_y + inst_h,
                    eff_prot_r,
                )
                || ctx.intrudes_street(
                    wx,
                    wz,
                    est_y - 0.25,
                    est_y + inst_h,
                    eff_street_m,
                )
                || intrudes_atlas_for_context(ctx, zone_opt, wx, wz, layer, eff_street_m)
                || ctx.violates_view_corridor(wx, wz, est_y + inst_h, corridor_pad)
            {
                grid.push(inactive_candidate(gx, gz));
                continue;
            }

            grid.push(PoissonCandidate {
                gx,
                gz,
                wx,
                wz,
                x_q,
                z_q,
                priority,
                instance_id,
                yaw_rad,
                scale,
                embed_t,
                entry_id,
                macro_sample,
                state: MisState::Active,
            });
        }
    }

    // Phase 2: Exact K-round synchronous parallel Maximal Independent Set (Poisson disk exclusion).
    run_synchronous_mis(
        &mut grid,
        grid_w,
        grid_h,
        search_cells,
        params.r_min_m * params.r_min_m,
        params.mis_rounds,
    );

    // Phase 3: Filter strictly to this tile's owned half-open Q bounds, then perform authoritative
    // post-placement SurfaceQuery grounding, root embedment, and final 3D exclusion verification.
    let mut out = Vec::new();
    let local_z_start = (gz_tile_min - gz0) as usize;
    let local_z_end = (gz_tile_max - gz0) as usize;
    let local_x_start = (gx_tile_min - gx0) as usize;
    let local_x_end = (gx_tile_max - gx0) as usize;

    let min_embed = config.root_embed_range_m[0].clamp(0.08, 0.20);
    let max_embed = config.root_embed_range_m[1].clamp(min_embed, 0.20);

    for lz in local_z_start..=local_z_end {
        let row = lz * grid_w;
        for lx in local_x_start..=local_x_end {
            let cand = &grid[row + lx];
            if cand.state != MisState::Accepted {
                continue;
            }
            if !bounds.owns_q(cand.x_q, cand.z_q) {
                continue;
            }

            let Some(hit) = query_authoritative_support(
                query,
                cand.wx,
                cand.wz,
                cand.macro_sample.elevation,
                params.required_clearance_m,
            ) else {
                continue;
            };

            // Reject non-walkable, protected, water channel, street, bridge, masonry, or basement spans.
            if !is_valid_habitat_surface(layer, &hit) {
                continue;
            }

            // Compute exact local slope combining surface normal, neighboring support probes, and macro slope.
            let ground_slope_rad = compute_effective_ground_slope_rad(
                query,
                cand.wx,
                cand.wz,
                &hit,
                &cand.macro_sample,
            );
            let soil_depth_m =
                estimate_soil_depth_m(&cand.macro_sample, hit.material, ground_slope_rad);

            // Strict final slope, elevation, material, water-freeboard, and cliff-edge verification.
            let (zone_opt_final, _) = ctx.lookup_zone(cand.wx, cand.wz);
            let sub_biome_final =
                resolve_habitat_sub_biome(cand.wx, cand.wz, &cand.macro_sample, zone_opt_final);
            let atlas_inf_final = crate::world_gen::atlas::influence(cand.wx, cand.wz);
            let local_water_y = if atlas_inf_final.channel > 0.0 || !atlas_inf_final.river_id.is_empty() {
                atlas_inf_final.water_m.max(0.0)
            } else {
                0.0
            };
            if hit.y_m() <= local_water_y + WATER_FREEBOARD_MARGIN_M {
                continue;
            }
            if !passes_grounded_ecology_filter_for_sub_biome(
                layer,
                sub_biome_final,
                hit.y_m(),
                hit.material,
                ground_slope_rad,
                soil_depth_m,
                &cand.macro_sample,
            ) {
                continue;
            }

            // Perimeter root-seat probe for trees/saplings/boulders: prevents half-hanging trunks
            // on vertical drops while computing adaptive embed depth strictly in [0.08, 0.20] m.
            let Some(embed_m) = compute_root_embedment_m(
                layer,
                query,
                cand.wx,
                cand.wz,
                &hit,
                ground_slope_rad,
                cand.embed_t,
                min_embed,
                max_embed,
            ) else {
                continue;
            };

            let Ok(embed_q) = meters_to_q(embed_m) else {
                continue;
            };
            let placed_y_q = hit.y_q.saturating_sub(embed_q);
            let placed_y = placed_y_q.to_meters();
            // Hard altitude & coastal ecology gates:
            // - Coastal-only landforms (`lf_det_coastal_*`) require CoastalSaltmarshHarbor and y <= 12.0 m.
            // - Winter snow-laden species ONLY spawn at alpine altitude y >= 140 m.
            // - Broad-leaf oaks, birches, beeches, maples, and freshwater willows NEVER spawn in
            //   coastal/saltwater intertidal bands (y < 5.0 m) or coastal headlands.
            if !is_coastal_landform_admitted(&cand.entry_id, sub_biome_final, hit.y_m()) {
                continue;
            }
            let is_coastal_ctx = is_coastal_habitat_context(
                sub_biome_final,
                &atlas_inf_final,
                &cand.macro_sample,
                hit.y_m(),
            );
            if is_coastal_ctx
                && matches!(layer, HabitatLayer::CanopyTree | HabitatLayer::Sapling)
                && hit.y_m() <= COASTAL_CANOPY_MIN_ELEVATION_M
            {
                continue;
            }
            let mut final_entry_id: &str = if hit.y_m() < SNOW_TREE_MIN_ELEVATION_M
                && is_snow_laden_species(&cand.entry_id)
            {
                TREE_POOL_PINE_HIGHLAND
                    [(cand.instance_id as usize) % TREE_POOL_PINE_HIGHLAND.len()]
            } else {
                cand.entry_id.as_ref()
            };
            if is_coastal_ctx
                && matches!(layer, HabitatLayer::CanopyTree | HabitatLayer::Sapling | HabitatLayer::Shrub)
                && is_coastal_excluded_intertidal_tree(final_entry_id)
            {
                if layer == HabitatLayer::Shrub {
                    continue;
                }
                final_entry_id = "c10_alp_cliff_welcome_pine";
            }
            if !is_coastal_landform_admitted(final_entry_id, sub_biome_final, hit.y_m()) {
                continue;
            }
            // Permanent anti-contamination guard: never emit > 3.0 m giant outcrops in ordinary Boulder layer.
            if layer == HabitatLayer::Boulder
                && !asset_metrics.is_allowed_ordinary_boulder(final_entry_id, cand.scale)
            {
                continue;
            }
            let inst_h = instance_height_m(layer, final_entry_id, cand.scale);
            let top_y = placed_y + inst_h;
            let (eff_prot_r, eff_parcel_m, eff_street_m, corridor_pad) =
                resolve_real_aabb_clearances(layer, final_entry_id, cand.scale, &params, asset_metrics);

            // Final authoritative 3D exclusion gate at the exact grounded coordinates!
            if query.is_protected(cand.wx, hit.y_m(), cand.wz)
                || query.is_protected(cand.wx, placed_y + 0.5 * inst_h, cand.wz)
                || query.is_protected(cand.wx, top_y, cand.wz)
                || ctx.intrudes_protected_volume(
                    cand.wx,
                    cand.wz,
                    placed_y,
                    top_y,
                    eff_prot_r,
                )
                || ctx.intrudes_parcel(cand.wx, cand.wz, eff_parcel_m)
                || ctx.intrudes_street(cand.wx, cand.wz, placed_y, top_y, eff_street_m)
                || intrudes_atlas_for_context(ctx, zone_opt_final, cand.wx, cand.wz, layer, eff_street_m)
                || ctx.violates_view_corridor(cand.wx, cand.wz, top_y, corridor_pad)
            {
                continue;
            }

            let span_id = resolve_stable_span_id(query, cand.x_q, cand.z_q, &hit);

            out.push(HabitatInstance {
                instance_id: cand.instance_id,
                layer,
                entry_id: final_entry_id.to_string(),
                position_q: [cand.x_q, placed_y_q, cand.z_q],
                span_id,
                yaw_rad: cand.yaw_rad,
                scale: cand.scale,
                ground_slope_rad,
                soil_depth_m,
            });
        }
    }

    out
}

#[allow(clippy::too_many_arguments)]
fn sample_mineral_outcrops_with_exclusions(
    tile_x: i32,
    tile_z: i32,
    tile_size_m: f64,
    query: &dyn SurfaceQuery,
    macro_field: &dyn MacroField,
    plan: &ReliefSitePlan,
    seed: u64,
    ore_density: f32,
    extra_protected: &[ProtectedVolume],
    embed_range: [f64; 2],
) -> Vec<MineralOutcropInstance> {
    if !tile_size_m.is_finite()
        || tile_size_m <= 0.0
        || !ore_density.is_finite()
        || ore_density <= 0.0
    {
        return Vec::new();
    }
    let Ok(tile_size_q) = meters_to_q(tile_size_m) else {
        return Vec::new();
    };
    if tile_size_q.0 <= 0 {
        return Vec::new();
    }

    let ctx = CompiledPlanContext::compile(plan, extra_protected);
    let bounds = TileBounds::new(tile_x, tile_z, tile_size_m, tile_size_q);

    let r_min_m = 4.6_f64;
    let mis_rounds = 4_usize;
    let cell_s = r_min_m / SQRT_2;
    let search_cells: i64 = (r_min_m / cell_s).ceil() as i64;
    let halo_cells: i64 = (mis_rounds as i64) * search_cells;

    let gx_tile_min = (bounds.min_x_m / cell_s).floor() as i64;
    let gx_tile_max = (bounds.max_x_m / cell_s).floor() as i64;
    let gz_tile_min = (bounds.min_z_m / cell_s).floor() as i64;
    let gz_tile_max = (bounds.max_z_m / cell_s).floor() as i64;

    let gx0 = gx_tile_min - halo_cells;
    let gx1 = gx_tile_max + halo_cells;
    let gz0 = gz_tile_min - halo_cells;
    let gz1 = gz_tile_max + halo_cells;

    let grid_w = (gx1 - gx0 + 1) as usize;
    let grid_h = (gz1 - gz0 + 1) as usize;
    let asset_metrics = HabitatAssetMetricsCatalog::embedded_v06();
    let mut grid: Vec<PoissonCandidate<'static>> = Vec::with_capacity(grid_w * grid_h);

    for gz in gz0..=gz1 {
        for gx in gx0..=gx1 {
            let ux = u64_to_unit_f64(hash_cell(seed, ORE_CHANNEL_SALT, gx, gz, 0));
            let uz = u64_to_unit_f64(hash_cell(seed, ORE_CHANNEL_SALT, gx, gz, 1));
            let Ok(x_q) = meters_to_q((gx as f64 + ux) * cell_s) else {
                grid.push(inactive_candidate(gx, gz));
                continue;
            };
            let Ok(z_q) = meters_to_q((gz as f64 + uz) * cell_s) else {
                grid.push(inactive_candidate(gx, gz));
                continue;
            };
            let wx = q_to_meters(x_q);
            let wz = q_to_meters(z_q);

            let p_roll = u64_to_unit_f64(hash_cell(seed, ORE_CHANNEL_SALT, gx, gz, 2));
            let priority = hash_cell(seed, ORE_CHANNEL_SALT, gx, gz, 3);
            let yaw_rad =
                (u64_to_unit_f64(hash_cell(seed, ORE_CHANNEL_SALT, gx, gz, 4)) * TAU) as f32;
            let scale_t = u64_to_unit_f64(hash_cell(seed, ORE_CHANNEL_SALT, gx, gz, 5)) as f32;
            let species_hash = hash_cell(seed, ORE_CHANNEL_SALT, gx, gz, 6);
            let embed_t = u64_to_unit_f64(hash_cell(seed, ORE_CHANNEL_SALT, gx, gz, 7));
            let raw_id = hash_cell(seed, ORE_CHANNEL_SALT, gx, gz, 8);
            let instance_id = if raw_id == 0 { 1 } else { raw_id };
            let scale = 0.80 + 0.55 * scale_t;

            let macro_sample = macro_field.sample_macro(wx, wz);
            let rocky_affinity = match macro_sample.lithology {
                LithologyId::Basalt | LithologyId::Granite => 1.0_f64,
                LithologyId::CoastalCliff | LithologyId::Scree => 0.85,
                LithologyId::Limestone | LithologyId::Sandstone => 0.45,
                LithologyId::Shale => 0.55,
                LithologyId::Alluvium => 0.10,
            };
            let slope_deg = macro_slope_rad(&macro_sample).to_degrees() as f64;
            let slope_w = smoothstep_f64(10.0, 28.0, slope_deg)
                * (1.0 - smoothstep_f64(54.0, 68.0, slope_deg));
            let cliff_w = ctx.cliff_edge_proximity_01(wx, wz);
            let prob = (0.14
                * rocky_affinity
                * (0.35 + 0.65 * slope_w.max(cliff_w).max(f64::from(macro_sample.ridge_weight)))
                * f64::from(ore_density))
            .clamp(0.0, 0.92);

            if macro_sample.elevation < 1.0 || prob <= 0.0 || p_roll >= prob {
                grid.push(inactive_candidate(gx, gz));
                continue;
            }

            let entry_id = ORE_POOL[(species_hash as usize) % ORE_POOL.len()];
            let est_h = asset_metrics.silhouette_height_m(entry_id, scale);
            let real_foot_r = asset_metrics.real_footprint_radius_m(entry_id, scale);
            let real_clear_r = asset_metrics.real_clearance_radius_m(entry_id, scale);
            let street_pad = if asset_metrics.is_street_scatter_safe(entry_id) {
                real_clear_r
            } else {
                real_clear_r + 3.0
            };
            if ctx.intrudes_parcel(wx, wz, real_clear_r)
                || ctx.intrudes_protected_volume(
                    wx,
                    wz,
                    macro_sample.elevation - 0.25,
                    macro_sample.elevation + est_h,
                    real_clear_r,
                )
                || ctx.intrudes_street(
                    wx,
                    wz,
                    macro_sample.elevation - 0.25,
                    macro_sample.elevation + est_h,
                    street_pad,
                )
                || intrudes_atlas_for_context(
                    &ctx,
                    None,
                    wx,
                    wz,
                    HabitatLayer::Boulder,
                    street_pad,
                )
                || ctx.violates_view_corridor(wx, wz, macro_sample.elevation + est_h, real_foot_r)
            {
                grid.push(inactive_candidate(gx, gz));
                continue;
            }

            grid.push(PoissonCandidate {
                gx,
                gz,
                wx,
                wz,
                x_q,
                z_q,
                priority,
                instance_id,
                yaw_rad,
                scale,
                embed_t,
                entry_id: Cow::Borrowed(entry_id),
                macro_sample,
                state: MisState::Active,
            });
        }
    }

    run_synchronous_mis(
        &mut grid,
        grid_w,
        grid_h,
        search_cells,
        r_min_m * r_min_m,
        mis_rounds,
    );

    let min_embed = embed_range[0].clamp(0.08, 0.20);
    let max_embed = embed_range[1].clamp(min_embed, 0.20);
    let local_z_start = (gz_tile_min - gz0) as usize;
    let local_z_end = (gz_tile_max - gz0) as usize;
    let local_x_start = (gx_tile_min - gx0) as usize;
    let local_x_end = (gx_tile_max - gx0) as usize;

    let mut out = Vec::new();
    for lz in local_z_start..=local_z_end {
        let row = lz * grid_w;
        for lx in local_x_start..=local_x_end {
            let cand = &grid[row + lx];
            if cand.state != MisState::Accepted || !bounds.owns_q(cand.x_q, cand.z_q) {
                continue;
            }
            let Some(hit) = query_authoritative_support(
                query,
                cand.wx,
                cand.wz,
                cand.macro_sample.elevation,
                1.0,
            ) else {
                continue;
            };
            if !is_valid_habitat_surface(HabitatLayer::Boulder, &hit) || hit.y_m() < 0.5 {
                continue;
            }
            let ground_slope_rad = compute_effective_ground_slope_rad(
                query,
                cand.wx,
                cand.wz,
                &hit,
                &cand.macro_sample,
            );
            if ground_slope_rad.to_degrees() > CANOPY_MAX_SLOPE_DEG
                || cand.macro_sample.cliff_mask >= 0.55
            {
                continue;
            }
            let Some(embed_m) = compute_root_embedment_m(
                HabitatLayer::Boulder,
                query,
                cand.wx,
                cand.wz,
                &hit,
                ground_slope_rad,
                cand.embed_t,
                min_embed,
                max_embed,
            ) else {
                continue;
            };
            let Ok(embed_q) = meters_to_q(embed_m) else {
                continue;
            };
            let placed_y_q = hit.y_q.saturating_sub(embed_q);
            let placed_y = placed_y_q.to_meters();
            let est_h = asset_metrics.silhouette_height_m(&cand.entry_id, cand.scale);
            let real_foot_r = asset_metrics.real_footprint_radius_m(&cand.entry_id, cand.scale);
            let real_clear_r = asset_metrics.real_clearance_radius_m(&cand.entry_id, cand.scale);
            let street_pad = if asset_metrics.is_street_scatter_safe(&cand.entry_id) {
                real_clear_r
            } else {
                real_clear_r + 3.0
            };
            let top_y = placed_y + est_h;

            if query.is_protected(cand.wx, hit.y_m(), cand.wz)
                || query.is_protected(cand.wx, top_y, cand.wz)
                || ctx.intrudes_protected_volume(cand.wx, cand.wz, placed_y, top_y, real_clear_r)
                || ctx.intrudes_parcel(cand.wx, cand.wz, real_clear_r)
                || ctx.intrudes_street(cand.wx, cand.wz, placed_y, top_y, street_pad)
                || intrudes_atlas_for_context(
                    &ctx,
                    None,
                    cand.wx,
                    cand.wz,
                    HabitatLayer::Boulder,
                    street_pad,
                )
                || ctx.violates_view_corridor(cand.wx, cand.wz, top_y, real_foot_r)
            {
                continue;
            }

            let span_id = resolve_stable_span_id(query, cand.x_q, cand.z_q, &hit);
            out.push(MineralOutcropInstance {
                instance_id: cand.instance_id,
                entry_id: cand.entry_id.to_string(),
                position_q: [cand.x_q, placed_y_q, cand.z_q],
                span_id,
                yaw_rad: cand.yaw_rad,
                scale: cand.scale,
                ground_slope_rad,
                lithology: cand.macro_sample.lithology,
            });
        }
    }

    out.sort_by_key(|m| m.instance_id);
    out
}

/// Synchronous parallel Maximal Independent Set over a padded spatial hash grid.
///
/// Guarantees:
/// - Any two accepted candidates in the infinite plane are strictly separated by `>= sqrt(r_min_sq)`.
/// - Every cell inside the unpadded tile core has an identical `Accepted/Rejected` outcome
///   regardless of tile partitioning or negative coordinate boundaries.
fn run_synchronous_mis(
    grid: &mut [PoissonCandidate<'_>],
    grid_w: usize,
    grid_h: usize,
    search_cells: i64,
    r_min_sq: f64,
    rounds: usize,
) {
    let mut newly_accepted: Vec<usize> = Vec::new();
    let gw = grid_w as i64;
    let gh = grid_h as i64;

    for _round in 0..rounds {
        newly_accepted.clear();

        for lz in 0..gh {
            let row = (lz as usize) * grid_w;
            for lx in 0..gw {
                let idx = row + (lx as usize);
                let c = &grid[idx];
                if c.state != MisState::Active {
                    continue;
                }
                let mut is_local_max = true;
                let nz_min = (lz - search_cells).max(0);
                let nz_max = (lz + search_cells).min(gh - 1);
                let nx_min = (lx - search_cells).max(0);
                let nx_max = (lx + search_cells).min(gw - 1);

                'neighbors: for nz in nz_min..=nz_max {
                    let nrow = (nz as usize) * grid_w;
                    for nx in nx_min..=nx_max {
                        if nx == lx && nz == lz {
                            continue;
                        }
                        let other = &grid[nrow + (nx as usize)];
                        if other.state != MisState::Active {
                            continue;
                        }
                        let dx = c.wx - other.wx;
                        let dz = c.wz - other.wz;
                        if dx * dx + dz * dz < r_min_sq && candidate_beats(other, c) {
                            is_local_max = false;
                            break 'neighbors;
                        }
                    }
                }

                if is_local_max {
                    newly_accepted.push(idx);
                }
            }
        }

        if newly_accepted.is_empty() {
            break;
        }

        for &idx in &newly_accepted {
            grid[idx].state = MisState::Accepted;
        }

        for &idx in &newly_accepted {
            let ax = grid[idx].wx;
            let az = grid[idx].wz;
            let lx = (idx % grid_w) as i64;
            let lz = (idx / grid_w) as i64;
            let nz_min = (lz - search_cells).max(0);
            let nz_max = (lz + search_cells).min(gh - 1);
            let nx_min = (lx - search_cells).max(0);
            let nx_max = (lx + search_cells).min(gw - 1);

            for nz in nz_min..=nz_max {
                let nrow = (nz as usize) * grid_w;
                for nx in nx_min..=nx_max {
                    let nidx = nrow + (nx as usize);
                    if nidx == idx || grid[nidx].state != MisState::Active {
                        continue;
                    }
                    let dx = ax - grid[nidx].wx;
                    let dz = az - grid[nidx].wz;
                    if dx * dx + dz * dz < r_min_sq {
                        grid[nidx].state = MisState::Rejected;
                    }
                }
            }
        }
    }
}

#[inline]
fn candidate_beats(a: &PoissonCandidate<'_>, b: &PoissonCandidate<'_>) -> bool {
    (a.priority, a.gx, a.gz) > (b.priority, b.gx, b.gz)
}

#[inline]
fn inactive_candidate<'a>(gx: i64, gz: i64) -> PoissonCandidate<'a> {
    PoissonCandidate {
        gx,
        gz,
        wx: 0.0,
        wz: 0.0,
        x_q: Q::ZERO,
        z_q: Q::ZERO,
        priority: 0,
        instance_id: 0,
        yaw_rad: 0.0,
        scale: 1.0,
        embed_t: 0.0,
        entry_id: Cow::Borrowed(""),
        macro_sample: MacroSample::default(),
        state: MisState::Inactive,
    }
}

// ---------------------------------------------------------------------------
// Ecological Probability, Species Selection & Grounding Logic
// ---------------------------------------------------------------------------

#[allow(clippy::too_many_arguments)]
fn compute_macro_spawn_probability(
    layer: HabitatLayer,
    wx: f64,
    wz: f64,
    macro_sample: &MacroSample,
    zone_opt: Option<&HabitatZoneSpec>,
    ctx: &CompiledPlanContext<'_>,
    seed: u64,
    density_mult: f32,
) -> f64 {
    let zone_scale = zone_opt.map(|z| f64::from(z.density_scale.max(0.0))).unwrap_or(1.0);
    let atlas_inf = crate::world_gen::atlas::influence(wx, wz);
    let total_scale = f64::from(density_mult.max(0.0)) * zone_scale * atlas_inf.scatter_scale;
    if total_scale <= 0.0 {
        return 0.0;
    }

    let elev = macro_sample.elevation;
    let local_water_y = if atlas_inf.channel > 0.0 || !atlas_inf.river_id.is_empty() {
        atlas_inf.water_m.max(0.0)
    } else {
        0.0
    };
    if elev <= local_water_y + WATER_FREEBOARD_MARGIN_M {
        return 0.0;
    }

    let sub_biome = resolve_habitat_sub_biome(wx, wz, macro_sample, zone_opt);
    let prof = sub_biome_wild_profile(sub_biome);

    let m_slope_rad = macro_slope_rad(macro_sample);
    let slope_deg = m_slope_rad.to_degrees() as f64;
    let est_soil = estimate_soil_depth_m(
        macro_sample,
        macro_sample.lithology.default_material(),
        m_slope_rad,
    ) as f64;
    let wetness = f64::from(macro_sample.wetness.clamp(0.0, 1.0));
    let cliff_mask = f64::from(macro_sample.cliff_mask.clamp(0.0, 1.0));
    let grove_n = grove_cluster_noise(seed, wx, wz);
    let grove_s = smoothstep_f64(0.35, 0.75, grove_n);
    let voronoi_g = voronoi_grove_cluster_01(seed, wx, wz, prof.grove_cell_m);
    let clump_s = (0.58 * voronoi_g + 0.42 * grove_s).clamp(0.0, 1.0);
    let edge_n = edge_cluster_noise(seed, wx, wz);
    // Ecotone woodland-margin ring peaks at intermediate clump values (sunlit glade & forest edge).
    let ecotone_edge = (1.0 - ((clump_s - 0.44).abs() * 1.9).clamp(0.0, 0.78)).clamp(0.0, 1.0);

    match layer {
        HabitatLayer::CanopyTree => {
            let max_elev = if zone_opt.is_some() { 158.0 } else { prof.max_canopy_elev_m };
            let is_coastal_ctx =
                is_coastal_habitat_context(sub_biome, &atlas_inf, macro_sample, elev);
            if elev <= 0.4
                || elev >= max_elev
                || (is_coastal_ctx && elev <= COASTAL_CANOPY_MIN_ELEVATION_M)
            {
                return 0.0;
            }
            if slope_deg > f64::from(CANOPY_MAX_SLOPE_DEG)
                || cliff_mask >= 0.55
                || macro_sample.lithology == LithologyId::Scree
                || est_soil < 0.14
            {
                return 0.0;
            }

            let f_slope = 1.0 - smoothstep_f64(20.0, f64::from(CANOPY_MAX_SLOPE_DEG), slope_deg);
            let f_soil = smoothstep_f64(0.14, 0.42, est_soil);
            let f_moisture = 0.84 + 0.16 * smoothstep_f64(0.05, 0.55, wetness);

            if let Some(zone) = zone_opt {
                if zone.exclude_trees || zone.canopy_target_01 <= 0.0 {
                    return 0.0;
                }
                let target = f64::from(zone.canopy_target_01.clamp(0.0, 0.95));
                // Calibrate candidate activation rate against Poisson r_min = 3.25 m and
                // mean crown radius ~3.6 m so target 0.55..=0.80 lands accurately in 55%-80%
                // union canopy coverage (180-380 trees/ha) with organic grove-and-glade texture.
                let grove_mod = (0.45 * target + 0.68 * grove_s).clamp(0.0, 1.0);
                let base_rate = (0.46 * target + 0.24 * target * target).clamp(0.0, 0.90);
                (base_rate * grove_mod * f_soil * f_moisture * f_slope * total_scale)
                    .clamp(0.0, 0.95)
            } else {
                // Full 12-sub-biome multi-scale Voronoi grove-and-glade canopy curve.
                let elev_taper = if max_elev > 160.0 {
                    1.0 - 0.55 * smoothstep_f64(max_elev - 55.0, max_elev, elev)
                } else {
                    1.0
                };
                let grove_mod = (prof.glade_floor + (1.0 - prof.glade_floor) * clump_s).clamp(0.0, 1.0);
                let base_rate = (0.58 * prof.canopy_base + 0.34 * prof.canopy_base * prof.canopy_base)
                    .clamp(0.0, 0.92);
                (base_rate * grove_mod * f_soil * f_moisture * f_slope * elev_taper * total_scale)
                    .clamp(0.0, 0.94)
            }
        }
        HabitatLayer::Sapling => {
            let max_elev = if zone_opt.is_some() { 152.0 } else { prof.max_canopy_elev_m - 6.0 };
            let is_coastal_ctx =
                is_coastal_habitat_context(sub_biome, &atlas_inf, macro_sample, elev);
            if elev <= 0.5
                || elev >= max_elev
                || (is_coastal_ctx && elev <= COASTAL_CANOPY_MIN_ELEVATION_M)
            {
                return 0.0;
            }
            if slope_deg > 30.0
                || cliff_mask >= 0.55
                || macro_sample.lithology == LithologyId::Scree
                || est_soil < 0.12
            {
                return 0.0;
            }
            let f_slope = 1.0 - smoothstep_f64(18.0, 30.0, slope_deg);
            let f_soil = smoothstep_f64(0.12, 0.40, est_soil);
            if let Some(z) = zone_opt {
                if z.exclude_trees || z.canopy_target_01 <= 0.0 {
                    return 0.0;
                }
                let zone_boost = 0.30 + 0.70 * f64::from(z.canopy_target_01.clamp(0.0, 1.0));
                let grove_ring = (0.35 + 0.65 * grove_s) * (0.55 + 0.45 * edge_n);
                (0.11 * zone_boost * grove_ring * f_soil * f_slope * total_scale).clamp(0.0, 0.65)
            } else {
                // Understory saplings thrive inside dappled groves and along glade margins.
                let grove_ring = (0.30 + 0.42 * clump_s + 0.28 * ecotone_edge) * (0.55 + 0.45 * edge_n);
                (prof.sapling_base * grove_ring * f_soil * f_slope * total_scale).clamp(0.0, 0.72)
            }
        }
        HabitatLayer::Shrub => {
            let max_elev = if zone_opt.is_some() { 165.0 } else { (prof.max_canopy_elev_m + 18.0).min(260.0) };
            if elev <= 0.4 || elev >= max_elev || slope_deg > 32.0 || cliff_mask >= 0.55 {
                return 0.0;
            }
            let is_scree = macro_sample.lithology == LithologyId::Scree
                || (cliff_mask >= 0.30 && slope_deg >= 20.0);
            let is_streamside = wetness >= 0.55 || sub_biome == HabitatSubBiome::MistfenWillowMire;
            let f_slope = 1.0 - smoothstep_f64(22.0, 32.0, slope_deg);

            // Edge-cluster preference: denser at forest margins, streamsides, scrublands, and scree toes.
            let edge_affinity = if zone_opt.is_some() {
                1.0 - ((grove_n - 0.42).abs() * 1.8).clamp(0.0, 0.75)
            } else {
                ecotone_edge.max(0.45 * clump_s)
            };
            let base_coeff = if zone_opt.is_some() { 0.26 } else { prof.shrub_base };
            let mut base = base_coeff * (0.45 + 0.55 * edge_affinity) * (0.48 + 0.52 * edge_n);
            if is_streamside {
                base = base.max(0.48) * (1.0 + 0.42 * wetness);
            } else if is_scree {
                base = base.max(0.32);
            } else if est_soil < 0.08 {
                return 0.0;
            }
            (base * f_slope * total_scale).clamp(0.0, 0.88)
        }
        HabitatLayer::GrassClump => {
            let max_elev = if zone_opt.is_some() { 158.0 } else { (prof.max_canopy_elev_m + 12.0).min(255.0) };
            if elev <= 0.35 || elev >= max_elev {
                return 0.0;
            }
            let max_slope = 32.0;
            if slope_deg > max_slope || cliff_mask >= 0.55 {
                return 0.0;
            }
            if macro_sample.lithology == LithologyId::Scree && wetness < 0.55 {
                return 0.0;
            }
            if est_soil < 0.10 && wetness < 0.55 {
                return 0.0;
            }
            let f_slope = 1.0 - smoothstep_f64(22.0, max_slope, slope_deg);
            let f_soil = if wetness >= 0.55 {
                0.75_f64.max(smoothstep_f64(0.06, 0.30, est_soil))
            } else {
                smoothstep_f64(0.10, 0.35, est_soil)
            };
            let wet_boost = 1.0 + 0.30 * smoothstep_f64(0.45, 0.85, wetness);
            let base_grass = if zone_opt.is_some() { 0.62 } else { prof.grass_base };
            // Targets dense lush groundcover carpet across every sub-biome.
            (base_grass * f_soil * f_slope * wet_boost * (0.65 + 0.35 * edge_n) * total_scale)
                .clamp(0.0, 0.94)
        }
        HabitatLayer::Boulder => {
            if elev <= WATER_FREEBOARD_MARGIN_M
                || elev > 265.0
                || slope_deg > 32.0
                || cliff_mask >= 0.55
            {
                return 0.0;
            }
            let cliff_prox = ctx.cliff_edge_proximity_01(wx, wz);
            let litho_rock = match macro_sample.lithology {
                LithologyId::Scree => 1.0_f64,
                LithologyId::CoastalCliff | LithologyId::Basalt | LithologyId::Granite => 0.75,
                LithologyId::Shale => 0.55,
                LithologyId::Limestone | LithologyId::Sandstone => 0.35,
                LithologyId::Alluvium => 0.25,
            };
            let slope_scree = smoothstep_f64(14.0, 34.0, slope_deg);
            let talus_signal = cliff_mask.max(cliff_prox).max(slope_scree * 0.85);
            let floor_base = if zone_opt.is_some() { 0.045 } else { prof.boulder_base };
            let base = floor_base + 0.34 * litho_rock * talus_signal;
            (base * (0.60 + 0.40 * edge_n) * total_scale).clamp(0.0, 0.85)
        }
        HabitatLayer::Wildflower => {
            let max_elev = if zone_opt.is_some() { 138.0 } else { (prof.max_canopy_elev_m + 5.0).min(245.0) };
            if elev <= 0.6 || elev >= max_elev || slope_deg > 32.0 || cliff_mask >= 0.55 || est_soil < 0.14 {
                return 0.0;
            }
            let is_garden = zone_opt.is_some_and(is_garden_zone);
            let cap_pct = zone_opt
                .map(|z| {
                    if is_garden {
                        f64::from(z.flower_cap_pct.clamp(0.0, 100.0))
                    } else {
                        f64::from(z.flower_cap_pct.clamp(0.0, V06_MAX_WILD_FLOWER_CAP_PCT))
                    }
                })
                .unwrap_or(f64::from(V06_MAX_WILD_FLOWER_CAP_PCT));
            if cap_pct <= 0.0 {
                return 0.0;
            }
            let f_slope = 1.0 - smoothstep_f64(18.0, 32.0, slope_deg);
            let f_soil = smoothstep_f64(0.14, 0.40, est_soil);
            // Wildflowers form sunlit glade and woodland-edge patches (<= 3% natural cover; gardens exempted).
            let sunlight = 1.0 - 0.50 * clump_s + 0.20 * ecotone_edge;
            let patch = smoothstep_f64(0.50, 0.86, edge_n);
            let cap_scale = if is_garden {
                (cap_pct / 3.0).clamp(0.0, 6.0)
            } else {
                (cap_pct / 3.0).clamp(0.0, 1.0)
            };
            let base = if is_garden {
                0.18 * cap_scale * (0.45 + 0.55 * edge_n)
            } else if zone_opt.is_some() {
                0.048 * cap_scale * (0.18 + 0.82 * patch)
            } else {
                prof.wildflower_base * cap_scale * (0.24 + 0.76 * patch)
            };
            (base * sunlight * f_soil * f_slope * total_scale).clamp(0.0, 0.78)
        }
    }
}

#[inline]
fn is_garden_zone(zone: &HabitatZoneSpec) -> bool {
    let b = zone.biome.to_ascii_lowercase();
    b.contains("garden") || b.contains("courtyard") || b.contains("orchard")
}

fn resolve_real_aabb_clearances(
    layer: HabitatLayer,
    entry_id: &str,
    scale: f32,
    params: &LayerPoissonParams,
    asset_metrics: &HabitatAssetMetricsCatalog,
) -> (f64, f64, f64, f64) {
    let foot_r = asset_metrics.real_footprint_radius_m(entry_id, scale);
    let clear_r = asset_metrics.real_clearance_radius_m(entry_id, scale);
    let trunk_r = asset_metrics.effective_trunk_radius_m(entry_id, scale);
    match layer {
        HabitatLayer::CanopyTree => {
            let prot_r = params.protected_footprint_r.max(trunk_r + 0.5);
            let parcel_m = params.parcel_margin_m.max(trunk_r + 0.55);
            let street_m = params.street_margin_m.max(trunk_r + 0.75);
            let corr_pad = corridor_horizontal_pad(layer, entry_id, scale).max(foot_r);
            (prot_r, parcel_m, street_m, corr_pad)
        }
        HabitatLayer::Sapling => {
            let prot_r = params.protected_footprint_r.max(trunk_r + 0.35);
            let parcel_m = params.parcel_margin_m.max(trunk_r + 0.30);
            let street_m = params.street_margin_m.max(trunk_r + 0.45);
            let corr_pad = corridor_horizontal_pad(layer, entry_id, scale);
            (prot_r, parcel_m, street_m, corr_pad)
        }
        HabitatLayer::Boulder => {
            let prot_r = params.protected_footprint_r.max(clear_r);
            let parcel_m = params.parcel_margin_m.max(clear_r);
            let street_m = if asset_metrics.is_street_scatter_safe(entry_id) {
                params.street_margin_m.max(clear_r)
            } else {
                params.street_margin_m.max(clear_r + 3.0)
            };
            let corr_pad = corridor_horizontal_pad(layer, entry_id, scale).max(foot_r);
            (prot_r, parcel_m, street_m, corr_pad)
        }
        HabitatLayer::Shrub => {
            let prot_r = params.protected_footprint_r.max(foot_r);
            let parcel_m = params.parcel_margin_m.max(foot_r * 0.5);
            let street_m = params.street_margin_m.max(foot_r);
            let corr_pad = corridor_horizontal_pad(layer, entry_id, scale).max(foot_r);
            (prot_r, parcel_m, street_m, corr_pad)
        }
        HabitatLayer::GrassClump | HabitatLayer::Wildflower => {
            let prot_r = params.protected_footprint_r.max(foot_r * 0.35);
            let parcel_m = params.parcel_margin_m;
            let street_m = params.street_margin_m.max(foot_r * 0.35);
            let corr_pad = corridor_horizontal_pad(layer, entry_id, scale);
            (prot_r, parcel_m, street_m, corr_pad)
        }
    }
}

#[allow(clippy::too_many_arguments)]
fn select_species_entry_id<'a>(
    layer: HabitatLayer,
    wx: f64,
    wz: f64,
    macro_sample: &MacroSample,
    zone_opt: Option<&'a HabitatZoneSpec>,
    species_hash: u64,
    asset_metrics: &HabitatAssetMetricsCatalog,
    scale: f32,
) -> Option<Cow<'a, str>> {
    let sub_biome = resolve_habitat_sub_biome(wx, wz, macro_sample, zone_opt);
    let atlas_inf = crate::world_gen::atlas::influence(wx, wz);
    let is_coastal_ctx =
        is_coastal_habitat_context(sub_biome, &atlas_inf, macro_sample, macro_sample.elevation);

    // 1. Honor authored v0.5/v0.6 HabitatZoneSpec pools strictly when provided.
    if let Some(zone) = zone_opt {
        let season = zone.season_id.as_deref();
        let garden = is_garden_zone(zone);
        match layer {
            HabitatLayer::CanopyTree | HabitatLayer::Sapling if !zone.species_pool.is_empty() => {
                if is_coastal_ctx && macro_sample.elevation <= COASTAL_CANOPY_MIN_ELEVATION_M {
                    return None;
                }
                let valid: Vec<&str> = zone
                    .species_pool
                    .iter()
                    .map(String::as_str)
                    .filter(|id| {
                        asset_metrics.is_altitude_compatible(id, macro_sample.elevation)
                            && is_coastal_landform_admitted(id, sub_biome, macro_sample.elevation)
                            && (!is_coastal_ctx || !is_coastal_excluded_intertidal_tree(id))
                            && season.map_or(true, |s| asset_metrics.is_season_compatible(id, s))
                    })
                    .collect();
                if valid.is_empty() {
                    return None;
                }
                let dom_opt = zone
                    .effective_dominant_species()
                    .filter(|d| valid.contains(d))
                    .or_else(|| valid.first().copied());
                let dom = dom_opt?;
                let secondaries: Vec<&str> =
                    valid.iter().copied().filter(|&id| id != dom).collect();
                if secondaries.is_empty() {
                    return Some(Cow::Borrowed(dom));
                }
                let share = f64::from(zone.dominant_share_01.clamp(0.70, 0.85));
                let roll = u64_to_unit_f64(splitmix64_mix(species_hash ^ 0x9E37_79B9));
                if roll < share {
                    return Some(Cow::Borrowed(dom));
                }
                return Some(Cow::Borrowed(
                    secondaries[(species_hash as usize) % secondaries.len()],
                ));
            }
            HabitatLayer::Shrub if !zone.understory_pool.is_empty() => {
                let valid: Vec<&str> = zone
                    .understory_pool
                    .iter()
                    .map(String::as_str)
                    .filter(|id| {
                        (garden || !asset_metrics.is_high_saturation_flower(id))
                            && is_coastal_landform_admitted(id, sub_biome, macro_sample.elevation)
                            && (!is_coastal_ctx || !is_coastal_excluded_intertidal_tree(id))
                            && season.map_or(true, |s| asset_metrics.is_season_compatible(id, s))
                    })
                    .collect();
                if !valid.is_empty() {
                    return Some(Cow::Borrowed(valid[(species_hash as usize) % valid.len()]));
                }
            }
            HabitatLayer::GrassClump if !zone.groundcover_pool.is_empty() => {
                let valid: Vec<&str> = zone
                    .groundcover_pool
                    .iter()
                    .map(String::as_str)
                    .filter(|id| {
                        (garden || !asset_metrics.is_high_saturation_flower(id))
                            && is_coastal_landform_admitted(id, sub_biome, macro_sample.elevation)
                            && (macro_sample.wetness >= 0.50 || !asset_metrics.is_riparian_species(id))
                            && season.map_or(true, |s| asset_metrics.is_season_compatible(id, s))
                    })
                    .collect();
                if !valid.is_empty() {
                    return Some(Cow::Borrowed(valid[(species_hash as usize) % valid.len()]));
                }
            }
            HabitatLayer::Boulder if !zone.boulder_pool.is_empty() => {
                // Strictly reject > 3.0 m giant outcrops and out-of-range coastal landforms!
                let valid: Vec<&str> = zone
                    .boulder_pool
                    .iter()
                    .map(String::as_str)
                    .filter(|id| {
                        asset_metrics.is_allowed_ordinary_boulder(id, scale)
                            && is_coastal_landform_admitted(id, sub_biome, macro_sample.elevation)
                    })
                    .collect();
                if valid.is_empty() {
                    return None;
                }
                return Some(Cow::Borrowed(valid[(species_hash as usize) % valid.len()]));
            }
            _ => {}
        }
    }

    // 2. Full 12-SubBiome cohesive verified catalog pools.
    let is_alpine_snow = macro_sample.elevation >= SNOW_TREE_MIN_ELEVATION_M;
    if is_coastal_ctx
        && matches!(layer, HabitatLayer::CanopyTree | HabitatLayer::Sapling)
        && macro_sample.elevation <= COASTAL_CANOPY_MIN_ELEVATION_M
    {
        return None;
    }
    let pool: &[&str] = match layer {
        HabitatLayer::CanopyTree => match sub_biome {
            HabitatSubBiome::AlpineFrostRidge => {
                if is_alpine_snow {
                    TREE_POOL_ALPINE_SNOW
                } else {
                    TREE_POOL_PINE_HIGHLAND
                }
            }
            HabitatSubBiome::HighlandWindsweptLarch => {
                if is_alpine_snow {
                    TREE_POOL_ALPINE_SNOW
                } else {
                    TREE_POOL_PINE_HIGHLAND
                }
            }
            HabitatSubBiome::BirchSunlitGrove => TREE_POOL_BIRCH_SUNLIT,
            HabitatSubBiome::AncientDensePinewood => TREE_POOL_ANCIENT_PINEWOOD,
            HabitatSubBiome::MistfenWillowMire => TREE_POOL_RIPARIAN_MIRE,
            HabitatSubBiome::CinderCharredThicket => TREE_POOL_CINDER_VOLCANIC,
            HabitatSubBiome::CoastalSaltmarshHarbor => TREE_POOL_COASTAL_HEADLAND,
            HabitatSubBiome::SteppeWindgrassPlateau => TREE_POOL_STEPPE_COPSE,
            HabitatSubBiome::AmberCanyonBadlands => TREE_POOL_CANYON_BADLANDS,
            HabitatSubBiome::DawncrestAlluvialFarmland => TREE_POOL_MEADOW_ORCHARD,
            HabitatSubBiome::UnderdarkMyceliumCavern => TREE_POOL_UNDERDARK_MYCELIUM,
            HabitatSubBiome::DeepwellSaltKarstDarkriver => TREE_POOL_DEEPWELL_KARST,
        },
        HabitatLayer::Sapling => match sub_biome {
            HabitatSubBiome::AlpineFrostRidge if is_alpine_snow => SAPLING_POOL_ALPINE_SNOW,
            HabitatSubBiome::HighlandWindsweptLarch | HabitatSubBiome::AlpineFrostRidge => {
                SAPLING_POOL_HIGHLAND
            }
            HabitatSubBiome::BirchSunlitGrove | HabitatSubBiome::AncientDensePinewood => {
                SAPLING_POOL_BROADLEAF
            }
            HabitatSubBiome::MistfenWillowMire => TREE_POOL_RIPARIAN_MIRE,
            HabitatSubBiome::CinderCharredThicket => TREE_POOL_CINDER_VOLCANIC,
            HabitatSubBiome::CoastalSaltmarshHarbor => TREE_POOL_COASTAL_HEADLAND,
            HabitatSubBiome::SteppeWindgrassPlateau => TREE_POOL_STEPPE_COPSE,
            HabitatSubBiome::AmberCanyonBadlands => TREE_POOL_CANYON_BADLANDS,
            HabitatSubBiome::DawncrestAlluvialFarmland => TREE_POOL_MEADOW_ORCHARD,
            HabitatSubBiome::UnderdarkMyceliumCavern => TREE_POOL_UNDERDARK_MYCELIUM,
            HabitatSubBiome::DeepwellSaltKarstDarkriver => TREE_POOL_DEEPWELL_KARST,
        },
        HabitatLayer::Shrub => {
            if macro_sample.wetness >= 0.55 || sub_biome == HabitatSubBiome::MistfenWillowMire {
                SHRUB_POOL_STREAMSIDE
            } else {
                match sub_biome {
                    HabitatSubBiome::BirchSunlitGrove => SHRUB_POOL_BIRCH_EDGE,
                    HabitatSubBiome::AncientDensePinewood => SHRUB_POOL_ANCIENT_PINE,
                    HabitatSubBiome::MistfenWillowMire => SHRUB_POOL_STREAMSIDE,
                    HabitatSubBiome::HighlandWindsweptLarch => SHRUB_POOL_HIGHLAND_ALPINE,
                    HabitatSubBiome::AlpineFrostRidge => {
                        if is_alpine_snow {
                            SHRUB_POOL_ALPINE_SNOW
                        } else {
                            SHRUB_POOL_HIGHLAND_ALPINE
                        }
                    }
                    HabitatSubBiome::CinderCharredThicket => SHRUB_POOL_VOLCANIC,
                    HabitatSubBiome::CoastalSaltmarshHarbor => SHRUB_POOL_COASTAL,
                    HabitatSubBiome::SteppeWindgrassPlateau => SHRUB_POOL_STEPPE,
                    HabitatSubBiome::AmberCanyonBadlands => SHRUB_POOL_CANYON,
                    HabitatSubBiome::DawncrestAlluvialFarmland => SHRUB_POOL_FARMLAND,
                    HabitatSubBiome::UnderdarkMyceliumCavern
                    | HabitatSubBiome::DeepwellSaltKarstDarkriver => SHRUB_POOL_UNDERDARK,
                }
            }
        }
        HabitatLayer::GrassClump => {
            if macro_sample.wetness >= 0.55 || sub_biome == HabitatSubBiome::MistfenWillowMire {
                GRASS_POOL_RIPARIAN
            } else {
                match sub_biome {
                    HabitatSubBiome::BirchSunlitGrove
                    | HabitatSubBiome::AncientDensePinewood
                    | HabitatSubBiome::DawncrestAlluvialFarmland => GRASS_POOL_WOODLAND,
                    HabitatSubBiome::MistfenWillowMire => GRASS_POOL_RIPARIAN,
                    HabitatSubBiome::HighlandWindsweptLarch
                    | HabitatSubBiome::AlpineFrostRidge => GRASS_POOL_HIGHLAND,
                    HabitatSubBiome::CinderCharredThicket => GRASS_POOL_VOLCANIC,
                    HabitatSubBiome::CoastalSaltmarshHarbor => GRASS_POOL_COASTAL,
                    HabitatSubBiome::SteppeWindgrassPlateau => GRASS_POOL_STEPPE,
                    HabitatSubBiome::AmberCanyonBadlands => GRASS_POOL_CANYON,
                    HabitatSubBiome::UnderdarkMyceliumCavern
                    | HabitatSubBiome::DeepwellSaltKarstDarkriver => GRASS_POOL_UNDERDARK,
                }
            }
        }
        HabitatLayer::Wildflower => match sub_biome {
            HabitatSubBiome::MistfenWillowMire => WILDFLOWER_POOL_MIRE,
            HabitatSubBiome::AlpineFrostRidge => {
                if is_alpine_snow {
                    WILDFLOWER_POOL_ALPINE_SNOW
                } else {
                    WILDFLOWER_POOL_ALPINE
                }
            }
            HabitatSubBiome::HighlandWindsweptLarch => WILDFLOWER_POOL_ALPINE,
            HabitatSubBiome::AmberCanyonBadlands | HabitatSubBiome::CinderCharredThicket => {
                WILDFLOWER_POOL_ARID_VOLCANIC
            }
            HabitatSubBiome::UnderdarkMyceliumCavern
            | HabitatSubBiome::DeepwellSaltKarstDarkriver => WILDFLOWER_POOL_UNDERDARK,
            _ => WILDFLOWER_POOL_TEMPERATE,
        },
        HabitatLayer::Boulder => {
            if macro_sample.lithology == LithologyId::Scree
                || macro_sample.lithology == LithologyId::CoastalCliff
                || macro_sample.lithology == LithologyId::Basalt
                || macro_sample.cliff_mask >= 0.25
            {
                BOULDER_POOL_SCREE
            } else {
                BOULDER_POOL_FOREST
            }
        }
    };
    if matches!(layer, HabitatLayer::CanopyTree | HabitatLayer::Sapling) && pool.len() > 1 {
        let share = zone_opt
            .map(|z| f64::from(z.dominant_share_01.clamp(0.70, 0.85)))
            .unwrap_or(0.55);
        let roll = u64_to_unit_f64(splitmix64_mix(species_hash ^ 0x9E37_79B9));
        if roll < share {
            return Some(Cow::Borrowed(pool[0]));
        }
        let sec_idx = 1 + ((species_hash as usize) % (pool.len() - 1));
        return Some(Cow::Borrowed(pool[sec_idx]));
    }
    Some(Cow::Borrowed(pool[(species_hash as usize) % pool.len()]))
}

pub(crate) fn query_authoritative_support(
    query: &dyn SurfaceQuery,
    x: f64,
    z: f64,
    macro_elev_m: f64,
    required_clearance_m: f64,
) -> Option<SurfaceHit> {
    if let Some(top) = query.highest_walkable(x, z) {
        if let Some(confirmed) = query.support_below(
            x,
            top.y_m() + 0.5,
            z,
            1.5,
            required_clearance_m,
        ) {
            return Some(confirmed);
        }
        // If `highest_walkable` had sufficient clearance directly, accept it only if its
        // headroom satisfies `required_clearance_m`.
        if let Ok(req_q) = meters_to_q(required_clearance_m) {
            if top.clearance_above_q >= req_q {
                return Some(top);
            }
        }
    }

    // Fallback probe from above macro elevation for surfaces where `highest_walkable`
    // (which enforces 2.0 m pedestrian headroom) returned `None` (e.g., low grass/boulders).
    query.support_below(x, macro_elev_m + 32.0, z, 64.0, required_clearance_m)
}

pub(crate) fn is_valid_habitat_surface(layer: HabitatLayer, hit: &SurfaceHit) -> bool {
    if !hit.is_walkable() || hit.is_protected() {
        return false;
    }
    let forbidden_flags = SpanFlags::WATER_CHANNEL
        | SpanFlags::BRIDGE_DECK
        | SpanFlags::STREET_DECK
        | SpanFlags::STAIR_STEP
        | SpanFlags::PARCEL_PAD
        | SpanFlags::MASONRY_PLINTH
        | SpanFlags::RETAINING_WALL
        | SpanFlags::BASEMENT_FLOOR;
    if (hit.flags & forbidden_flags) != 0 {
        return false;
    }
    if matches!(
        hit.material,
        ReliefMaterialId::ASHLAR
            | ReliefMaterialId::COBBLE
            | ReliefMaterialId::RETAINING_MASONRY
            | ReliefMaterialId::BRIDGE_MASONRY
            | ReliefMaterialId::PLINTH_MASONRY
            | ReliefMaterialId::WATER_CHANNEL_STONE
            | ReliefMaterialId::PLASTER
            | ReliefMaterialId::TIMBER
            | ReliefMaterialId::TILE
    ) {
        return false;
    }
    // Trees require open sky or tall headroom (>= 8.0 m); saplings require >= 3.5 m.
    match layer {
        HabitatLayer::CanopyTree => {
            hit.clearance_above_q == Q::MAX || hit.clearance_above_q >= Q(8 * Q_PER_METER)
        }
        HabitatLayer::Sapling => {
            hit.clearance_above_q == Q::MAX || hit.clearance_above_q >= Q(3_500 * 2)
        }
        _ => true,
    }
}

#[derive(Clone, Copy, Debug, PartialEq)]
enum NeighborSupportProbe {
    /// Local support found within normal probe range (surface elevation in meters).
    Height(f64),
    /// Uphill solid rock wall rising > 1.5 m above `base_y` (surface elevation in meters).
    UphillWall(f64),
    /// True sheer downhill drop (> 1.2 m below `base_y`, or non-walkable lower precipice).
    SheerDrop,
    /// Neighbor column lies outside the loaded `ColumnTile` / `SparseColumnWorld` domain.
    OutOfBounds,
}

fn probe_neighbor_support(
    query: &dyn SurfaceQuery,
    nx: f64,
    nz: f64,
    base_y: f64,
    local_up_m: f64,
    local_max_drop_m: f64,
) -> NeighborSupportProbe {
    if let Some(nh) = query.support_below(nx, base_y + local_up_m, nz, local_max_drop_m, 0.5) {
        return NeighborSupportProbe::Height(nh.y_m());
    }

    // Local probe returned `None`. Distinguish 3 cases instead of blindly classifying everything
    // as a sheer drop:
    //  1. True sheer downhill drop (open air at `base_y + 0.25` with lower ground below).
    //  2. Uphill rock wall rising > 1.5 m above `base_y` (probe was inside solid rock).
    //  3. Out-of-bounds / unloaded tile edge (no spans and no walkable surface anywhere in column).
    if let Some(low_h) = query.support_below(nx, base_y + 0.25, nz, 96.0, 0.25) {
        let ly = low_h.y_m();
        if base_y - ly > 1.2 {
            return NeighborSupportProbe::SheerDrop;
        }
        return NeighborSupportProbe::Height(ly);
    }

    let wider = query
        .support_below(nx, base_y + 32.0, nz, 96.0, 0.25)
        .or_else(|| query.highest_walkable(nx, nz));
    if let Some(wh) = wider {
        let wy = wh.y_m();
        if wy > base_y + 1.5 {
            return NeighborSupportProbe::UphillWall(wy);
        }
        if base_y - wy > 1.2 {
            return NeighborSupportProbe::SheerDrop;
        }
        return NeighborSupportProbe::Height(wy);
    }

    let spans = query.spans_at(nx, nz);
    if spans.is_empty() {
        return NeighborSupportProbe::OutOfBounds;
    }
    if let Some(top_y) = spans.iter().map(|s| s.hi_q.to_meters()).reduce(f64::max) {
        if top_y > base_y + 1.5 {
            return NeighborSupportProbe::UphillWall(top_y);
        }
    }
    NeighborSupportProbe::SheerDrop
}

pub(crate) fn compute_effective_ground_slope_rad(
    query: &dyn SurfaceQuery,
    x: f64,
    z: f64,
    hit: &SurfaceHit,
    macro_sample: &MacroSample,
) -> f32 {
    let ny = hit.normal_approx[1].clamp(-1.0, 1.0);
    let mut slope_rad = ny.acos();
    let m_slope = macro_slope_rad(macro_sample);
    if m_slope > slope_rad {
        slope_rad = m_slope;
    }

    // Measure local support height gradient at 1.0 m baseline to catch stepped voxel cliffs
    // and cliff rims even when a flat voxel top reports `normal = +Y`.
    // Distinguish:
    //  - True sheer downhill drop (> 1.2 m below `base_y`) -> `SHEER_DROP_SLOPE_RAD` (~80.2 deg).
    //  - Uphill rock wall rising > 1.5-3.0 m above `base_y` -> real uphill slope `(nh - base_y) / step`.
    //  - Out-of-bounds tile boundary -> one-sided difference preserving tile-size invariance.
    const SHEER_DROP_SLOPE_RAD: f32 = 1.40;
    const SHEER_DROP_THRESHOLD_M: f64 = 1.2;
    let base_y = hit.y_m();
    let probe_step = 1.0_f64;
    let p_l = probe_neighbor_support(query, x - probe_step, z, base_y, 3.0, 6.0);
    let p_r = probe_neighbor_support(query, x + probe_step, z, base_y, 3.0, 6.0);
    let p_d = probe_neighbor_support(query, x, z - probe_step, base_y, 3.0, 6.0);
    let p_u = probe_neighbor_support(query, x, z + probe_step, base_y, 3.0, 6.0);

    let extract_axis = |p_neg: NeighborSupportProbe, p_pos: NeighborSupportProbe| -> Result<(f64, f64), ()> {
        let h_neg = match p_neg {
            NeighborSupportProbe::SheerDrop => return Err(()),
            NeighborSupportProbe::Height(y) => {
                if base_y - y > SHEER_DROP_THRESHOLD_M {
                    return Err(());
                }
                Some(y)
            }
            NeighborSupportProbe::UphillWall(y) => Some(y),
            NeighborSupportProbe::OutOfBounds => None,
        };
        let h_pos = match p_pos {
            NeighborSupportProbe::SheerDrop => return Err(()),
            NeighborSupportProbe::Height(y) => {
                if base_y - y > SHEER_DROP_THRESHOLD_M {
                    return Err(());
                }
                Some(y)
            }
            NeighborSupportProbe::UphillWall(y) => Some(y),
            NeighborSupportProbe::OutOfBounds => None,
        };
        match (h_neg, h_pos) {
            (Some(a), Some(b)) => {
                let g_c = (b - a) / (2.0 * probe_step);
                let g_1 = (base_y - a).abs().max((base_y - b).abs()) / probe_step;
                Ok((g_c, g_1))
            }
            (Some(a), None) => {
                let g = (base_y - a) / probe_step;
                Ok((g, g.abs()))
            }
            (None, Some(b)) => {
                let g = (b - base_y) / probe_step;
                Ok((g, g.abs()))
            }
            (None, None) => Ok((0.0, 0.0)),
        }
    };

    let Ok((gx_c, gx_1)) = extract_axis(p_l, p_r) else {
        return slope_rad.max(SHEER_DROP_SLOPE_RAD);
    };
    let Ok((gz_c, gz_1)) = extract_axis(p_d, p_u) else {
        return slope_rad.max(SHEER_DROP_SLOPE_RAD);
    };

    let local_grad_c = (gx_c * gx_c + gz_c * gz_c).sqrt();
    let local_grad_1 = gx_1.max(gz_1);
    let local_grad_rad = local_grad_c.max(local_grad_1).atan() as f32;
    slope_rad.max(local_grad_rad)
}

pub(crate) fn estimate_soil_depth_m(
    macro_sample: &MacroSample,
    surface_material: ReliefMaterialId,
    slope_rad: f32,
) -> f32 {
    let base_from_mat = match surface_material {
        ReliefMaterialId::FOREST_DUFF => 0.95_f32,
        ReliefMaterialId::GRASS_MEADOW | ReliefMaterialId::ALLUVIAL_SILT | ReliefMaterialId::SOIL => {
            0.85
        }
        ReliefMaterialId::LIMESTONE | ReliefMaterialId::SANDSTONE | ReliefMaterialId::SHALE => 0.68,
        ReliefMaterialId::GRANITE | ReliefMaterialId::BASALT | ReliefMaterialId::STONE => 0.46,
        ReliefMaterialId::MOSSY_ROCK => 0.32,
        ReliefMaterialId::SCREE => 0.14,
        ReliefMaterialId::WET_ROCK | ReliefMaterialId::SAND => 0.12,
        ReliefMaterialId::SNOW | ReliefMaterialId::ICE => 0.06,
        _ => match macro_sample.lithology {
            LithologyId::Alluvium => 0.90,
            LithologyId::Limestone | LithologyId::Sandstone => 0.68,
            LithologyId::Shale => 0.58,
            LithologyId::Granite | LithologyId::Basalt => 0.45,
            LithologyId::CoastalCliff => 0.30,
            LithologyId::Scree => 0.14,
        },
    };

    let slope_deg = slope_rad.to_degrees();
    let slope_retention = 1.0 - smoothstep_f32(18.0, 44.0, slope_deg);
    let cliff_retention = 1.0 - 0.85 * macro_sample.cliff_mask.clamp(0.0, 1.0);
    (base_from_mat * (0.20 + 0.80 * slope_retention) * cliff_retention).clamp(0.0, 1.5)
}

pub(crate) fn passes_grounded_ecology_filter(
    layer: HabitatLayer,
    ground_y_m: f64,
    material: ReliefMaterialId,
    slope_rad: f32,
    soil_depth_m: f32,
    macro_sample: &MacroSample,
) -> bool {
    passes_grounded_ecology_filter_for_sub_biome(
        layer,
        HabitatSubBiome::BirchSunlitGrove,
        ground_y_m,
        material,
        slope_rad,
        soil_depth_m,
        macro_sample,
    )
}

pub(crate) fn passes_grounded_ecology_filter_for_sub_biome(
    layer: HabitatLayer,
    sub_biome: HabitatSubBiome,
    ground_y_m: f64,
    material: ReliefMaterialId,
    slope_rad: f32,
    soil_depth_m: f32,
    macro_sample: &MacroSample,
) -> bool {
    let slope_deg = slope_rad.to_degrees();
    let cliff_mask = macro_sample.cliff_mask.clamp(0.0, 1.0);
    let max_canopy_y = sub_biome_wild_profile(sub_biome).max_canopy_elev_m.max(158.0);
    match layer {
        HabitatLayer::CanopyTree => {
            if ground_y_m <= WATER_FREEBOARD_MARGIN_M
                || ground_y_m >= max_canopy_y
                || (sub_biome == HabitatSubBiome::CoastalSaltmarshHarbor
                    && ground_y_m <= COASTAL_CANOPY_MIN_ELEVATION_M)
            {
                return false;
            }
            if slope_deg > CANOPY_MAX_SLOPE_DEG {
                return false;
            }
            if cliff_mask >= 0.55 {
                return false;
            }
            if macro_sample.lithology == LithologyId::Scree
                || matches!(
                    material,
                    ReliefMaterialId::SCREE
                        | ReliefMaterialId::WET_ROCK
                        | ReliefMaterialId::SAND
                        | ReliefMaterialId::SNOW
                        | ReliefMaterialId::ICE
                )
            {
                return false;
            }
            soil_depth_m >= 0.14
        }
        HabitatLayer::Sapling => {
            if ground_y_m <= 0.4
                || ground_y_m >= max_canopy_y
                || (sub_biome == HabitatSubBiome::CoastalSaltmarshHarbor
                    && ground_y_m <= COASTAL_CANOPY_MIN_ELEVATION_M)
                || slope_deg > 30.0
            {
                return false;
            }
            if cliff_mask >= 0.55 {
                return false;
            }
            if macro_sample.lithology == LithologyId::Scree
                || matches!(
                    material,
                    ReliefMaterialId::SCREE
                        | ReliefMaterialId::WET_ROCK
                        | ReliefMaterialId::SAND
                        | ReliefMaterialId::SNOW
                        | ReliefMaterialId::ICE
                )
            {
                return false;
            }
            soil_depth_m >= 0.12
        }
        HabitatLayer::Shrub => {
            let max_shrub_y = (max_canopy_y + 18.0).min(260.0);
            if ground_y_m <= WATER_FREEBOARD_MARGIN_M
                || ground_y_m >= max_shrub_y
                || slope_deg > 32.0
                || cliff_mask >= 0.55
            {
                return false;
            }
            let rocky_or_wet = macro_sample.lithology == LithologyId::Scree
                || material == ReliefMaterialId::SCREE
                || material == ReliefMaterialId::MOSSY_ROCK
                || macro_sample.wetness >= 0.55;
            rocky_or_wet || soil_depth_m >= 0.08
        }
        HabitatLayer::GrassClump => {
            let max_s = 32.0;
            let max_grass_y = (max_canopy_y + 12.0).min(255.0);
            if ground_y_m <= WATER_FREEBOARD_MARGIN_M
                || ground_y_m >= max_grass_y
                || slope_deg > max_s
                || cliff_mask >= 0.55
            {
                return false;
            }
            if (macro_sample.lithology == LithologyId::Scree || material == ReliefMaterialId::SCREE)
                && macro_sample.wetness < 0.55
            {
                return false;
            }
            macro_sample.wetness >= 0.55 || soil_depth_m >= 0.10
        }
        HabitatLayer::Boulder => {
            ground_y_m > WATER_FREEBOARD_MARGIN_M
                && ground_y_m <= 265.0
                && slope_deg <= 32.0
                && cliff_mask < 0.55
        }
        HabitatLayer::Wildflower => {
            let max_flower_y = (max_canopy_y + 5.0).min(245.0);
            ground_y_m > 0.5
                && ground_y_m < max_flower_y
                && slope_deg <= 32.0
                && cliff_mask < 0.55
                && soil_depth_m >= 0.14
                && !matches!(
                    material,
                    ReliefMaterialId::SCREE | ReliefMaterialId::SNOW | ReliefMaterialId::ICE
                )
        }
    }
}

#[allow(clippy::too_many_arguments)]
pub(crate) fn compute_root_embedment_m(
    layer: HabitatLayer,
    query: &dyn SurfaceQuery,
    x: f64,
    z: f64,
    hit: &SurfaceHit,
    slope_rad: f32,
    embed_t: f64,
    min_embed_m: f64,
    max_embed_m: f64,
) -> Option<f64> {
    let slope_frac = (f64::from(slope_rad.to_degrees()) / f64::from(CANOPY_MAX_SLOPE_DEG)).clamp(0.0, 1.0);
    let base_bias = match layer {
        HabitatLayer::CanopyTree => 0.30 + 0.45 * slope_frac + 0.25 * embed_t,
        HabitatLayer::Boulder => 0.35 + 0.40 * slope_frac + 0.25 * embed_t,
        HabitatLayer::Sapling => 0.20 + 0.40 * slope_frac + 0.25 * embed_t,
        HabitatLayer::Shrub => 0.15 + 0.35 * slope_frac + 0.20 * embed_t,
        HabitatLayer::GrassClump | HabitatLayer::Wildflower => 0.10 + 0.25 * embed_t,
    }
    .clamp(0.0, 1.0);
    let mut embed = min_embed_m + (max_embed_m - min_embed_m) * base_bias;

    // For trunks, saplings, shrubs, and boulders, probe 4 cardinal root perimeter points so
    // roots/bases NEVER overhang a cliff drop or cling to sheer faces with missing support.
    let probe_r = match layer {
        HabitatLayer::CanopyTree => 0.45_f64,
        HabitatLayer::Sapling | HabitatLayer::Boulder => 0.30_f64,
        HabitatLayer::Shrub => 0.25_f64,
        _ => 0.0,
    };
    if probe_r > 0.0 {
        let base_y = hit.y_m();
        let offsets = [
            (probe_r, 0.0),
            (-probe_r, 0.0),
            (0.0, probe_r),
            (0.0, -probe_r),
        ];
        let max_allowed_drop = match layer {
            HabitatLayer::CanopyTree | HabitatLayer::Sapling => 0.65,
            HabitatLayer::Boulder | HabitatLayer::Shrub => 0.75,
            _ => 0.85,
        };
        let mut max_drop = 0.0_f64;
        for (ox, oz) in offsets {
            match probe_neighbor_support(query, x + ox, z + oz, base_y, 1.5, 4.0) {
                NeighborSupportProbe::Height(ny) => {
                    let drop = base_y - ny;
                    if drop > max_allowed_drop {
                        return None;
                    }
                    if drop > max_drop {
                        max_drop = drop;
                    }
                }
                NeighborSupportProbe::UphillWall(_) => {
                    // Neighbor column is solid higher ground (e.g., boulder beside a cliff toe),
                    // not an overhanging abyss drop.
                }
                NeighborSupportProbe::OutOfBounds => {
                    // Neighbor column lies outside the loaded tile domain — skip border probe
                    // to preserve exact tile-size invariance.
                }
                NeighborSupportProbe::SheerDrop => {
                    // True sheer downhill drop beneath root perimeter — reject placement.
                    return None;
                }
            }
        }
        if max_drop > 0.0 {
            embed = embed.max((max_drop + 0.04).min(max_embed_m));
        }
    }

    Some(embed.clamp(min_embed_m, max_embed_m))
}

pub(crate) fn resolve_stable_span_id(query: &dyn SurfaceQuery, x_q: Q, z_q: Q, hit: &SurfaceHit) -> u64 {
    let cell_q = Q(Q_PER_METER);
    let cell_x = world_q_to_cell(x_q, cell_q).unwrap_or(0);
    let cell_z = world_q_to_cell(z_q, cell_q).unwrap_or(0);
    let spans = query.spans_at(x_q.to_meters(), z_q.to_meters());
    if let Some(span) = spans.get(hit.span_index as usize) {
        return span.stable_span_id(cell_x, cell_z, hit.span_index);
    }
    let mut h = 0xcbf2_9ce4_8422_2325_u64;
    let mix = |acc: &mut u64, bytes: &[u8]| {
        for &b in bytes {
            *acc ^= u64::from(b);
            *acc = acc.wrapping_mul(0x0000_0100_0000_01b3);
        }
    };
    mix(&mut h, &cell_x.to_le_bytes());
    mix(&mut h, &cell_z.to_le_bytes());
    mix(&mut h, &hit.span_index.to_le_bytes());
    mix(&mut h, &hit.owner_id.to_le_bytes());
    mix(&mut h, &hit.y_q.0.to_le_bytes());
    h
}

#[inline]
fn corridor_horizontal_pad(layer: HabitatLayer, entry_id: &str, scale: f32) -> f64 {
    let metrics = HabitatAssetMetricsCatalog::embedded_v06();
    match layer {
        HabitatLayer::CanopyTree => {
            crown_radius_m(entry_id, scale).max(metrics.real_footprint_radius_m(entry_id, scale))
        }
        HabitatLayer::Sapling => crown_radius_m(entry_id, scale) * 0.65,
        HabitatLayer::Boulder => metrics.real_footprint_radius_m(entry_id, scale),
        HabitatLayer::Shrub => metrics.real_footprint_radius_m(entry_id, scale),
        HabitatLayer::GrassClump | HabitatLayer::Wildflower => 0.15,
    }
}

#[inline]
pub(crate) fn macro_slope_rad(sample: &MacroSample) -> f32 {
    let s = sample.slope_2m.max(sample.slope_6m).max(0.0);
    s.atan()
}

// ---------------------------------------------------------------------------
// Sightline Corridor Geometry & Pure Math Helpers
// ---------------------------------------------------------------------------

pub(crate) fn resolve_corridor_target_xyz(corr: &ViewCorridorSpec) -> Option<[f64; 3]> {
    if let Some(peak) = corr.target_peak_xyz {
        if peak.iter().all(|v| v.is_finite()) {
            return Some(peak);
        }
    }
    match corr.target_id.trim() {
        "L18_twin_bell_spires" | "L18" => Some([192.0, 180.0, -1144.0]),
        "L20_east_cliff_keep" | "L20" => Some([544.0, 184.0, -1184.0]),
        "harbor_brigantine" | "harbor_ship" => Some([-92.0, 12.0, -168.0]),
        _ => None,
    }
}

#[allow(clippy::too_many_arguments)]
#[inline]
pub(crate) fn eval_resolved_corridor_h_clear(
    camera: [f64; 3],
    target_y: f64,
    dir_x: f64,
    dir_z: f64,
    dist_horiz: f64,
    tan_half: f64,
    clearance_m: f64,
    x: f64,
    z: f64,
    horizontal_pad_m: f64,
) -> Option<f64> {
    let px = x - camera[0];
    let pz = z - camera[2];
    let s = px * dir_x + pz * dir_z;
    if s <= 0.0 || s > dist_horiz {
        return None;
    }
    let perp = (px * dir_z - pz * dir_x).abs();
    let cone_half_w = (s * tan_half).max(1.5);
    if perp > cone_half_w + horizontal_pad_m.max(0.0) {
        return None;
    }
    let h_clear = camera[1] + (s / dist_horiz) * (target_y - camera[1]) - clearance_m;
    Some(h_clear)
}

pub(crate) fn polygon_aabb(poly: &[[f64; 2]]) -> Option<[f64; 4]> {
    let first = *poly.first()?;
    let mut min_x = first[0];
    let mut max_x = first[0];
    let mut min_z = first[1];
    let mut max_z = first[1];
    for p in &poly[1..] {
        if p[0] < min_x {
            min_x = p[0];
        }
        if p[0] > max_x {
            max_x = p[0];
        }
        if p[1] < min_z {
            min_z = p[1];
        }
        if p[1] > max_z {
            max_z = p[1];
        }
    }
    Some([min_x, min_z, max_x, max_z])
}

pub(crate) fn protected_volume_aabb(vol: &ProtectedVolume) -> [f64; 4] {
    use crate::relief::types::{ProtectedGeometry, TaggedProtectedGeometry};
    match &vol.geometry {
        ProtectedGeometry::BoxBounds(b)
        | ProtectedGeometry::Tagged(TaggedProtectedGeometry::Aabb { bounds_xz: b }) => *b,
        ProtectedGeometry::Polygon(poly)
        | ProtectedGeometry::Tagged(TaggedProtectedGeometry::Polygon { polygon_xz: poly }) => {
            polygon_aabb(poly).unwrap_or([0.0; 4])
        }
        ProtectedGeometry::Tagged(TaggedProtectedGeometry::Cylinder {
            center_xz,
            radius_m,
        }) => [
            center_xz[0] - radius_m,
            center_xz[1] - radius_m,
            center_xz[0] + radius_m,
            center_xz[1] + radius_m,
        ],
        ProtectedGeometry::Tagged(TaggedProtectedGeometry::Capsule {
            from_xz,
            to_xz,
            radius_m,
        }) => [
            from_xz[0].min(to_xz[0]) - radius_m,
            from_xz[1].min(to_xz[1]) - radius_m,
            from_xz[0].max(to_xz[0]) + radius_m,
            from_xz[1].max(to_xz[1]) + radius_m,
        ],
    }
}

#[inline]
fn aabb_contains_pad(aabb: [f64; 4], x: f64, z: f64, pad: f64) -> bool {
    x >= aabb[0] - pad && x <= aabb[2] + pad && z >= aabb[1] - pad && z <= aabb[3] + pad
}

#[inline]
pub(crate) fn point_to_segment_distance_and_t_2d(p: [f64; 2], a: [f64; 2], b: [f64; 2]) -> (f64, f64) {
    let vx = b[0] - a[0];
    let vz = b[1] - a[1];
    let wx = p[0] - a[0];
    let wz = p[1] - a[1];
    let len_sq = vx * vx + vz * vz;
    if len_sq <= 1e-18 {
        return ((wx * wx + wz * wz).sqrt(), 0.0);
    }
    let t = ((wx * vx + wz * vz) / len_sq).clamp(0.0, 1.0);
    let dx = p[0] - (a[0] + t * vx);
    let dz = p[1] - (a[1] + t * vz);
    ((dx * dx + dz * dz).sqrt(), t)
}

// ---------------------------------------------------------------------------
// Deterministic Hash & Smooth World-Space Noise Primitives
// ---------------------------------------------------------------------------

#[inline]
pub(crate) fn splitmix64_mix(mut z: u64) -> u64 {
    z = z.wrapping_add(0x9E37_79B9_7F4A_7C15);
    z = (z ^ (z >> 30)).wrapping_mul(0xBF58_476D_1CE4_E5B9);
    z = (z ^ (z >> 27)).wrapping_mul(0x94D0_49BB_1331_11EB);
    z ^ (z >> 31)
}

#[inline]
pub(crate) fn hash_cell(seed: u64, channel_salt: u64, gx: i64, gz: i64, draw_index: u64) -> u64 {
    let mut h = seed ^ channel_salt;
    h = splitmix64_mix(h ^ (gx as u64).wrapping_mul(0x9E37_79B1_85EB_CA87));
    h = splitmix64_mix(h ^ (gz as u64).wrapping_mul(0xC2B2_AE3D_27D4_EB4F));
    splitmix64_mix(h ^ draw_index.wrapping_mul(0x1656_67B1_9E37_79F9))
}

#[inline]
pub(crate) fn u64_to_unit_f64(bits: u64) -> f64 {
    ((bits >> 11) as f64) * (1.0 / ((1_u64 << 53) as f64))
}

#[inline]
pub(crate) fn smoothstep_f64(edge0: f64, edge1: f64, x: f64) -> f64 {
    if (edge1 - edge0).abs() <= 1e-12 {
        return if x >= edge1 { 1.0 } else { 0.0 };
    }
    let t = ((x - edge0) / (edge1 - edge0)).clamp(0.0, 1.0);
    t * t * (3.0 - 2.0 * t)
}

#[inline]
fn smoothstep_f32(edge0: f32, edge1: f32, x: f32) -> f32 {
    if (edge1 - edge0).abs() <= 1e-6 {
        return if x >= edge1 { 1.0 } else { 0.0 };
    }
    let t = ((x - edge0) / (edge1 - edge0)).clamp(0.0, 1.0);
    t * t * (3.0 - 2.0 * t)
}

fn value_noise_2d(seed: u64, salt: u64, wx: f64, wz: f64, wavelength_m: f64) -> f64 {
    let sx = wx / wavelength_m;
    let sz = wz / wavelength_m;
    let fx = sx.floor();
    let fz = sz.floor();
    let gx0 = fx as i64;
    let gz0 = fz as i64;
    let gx1 = gx0.wrapping_add(1);
    let gz1 = gz0.wrapping_add(1);

    let tx = sx - fx;
    let tz = sz - fz;
    let ux = tx * tx * tx * (tx * (tx * 6.0 - 15.0) + 10.0);
    let uz = tz * tz * tz * (tz * (tz * 6.0 - 15.0) + 10.0);

    let v00 = u64_to_unit_f64(hash_cell(seed, salt, gx0, gz0, 0));
    let v10 = u64_to_unit_f64(hash_cell(seed, salt, gx1, gz0, 0));
    let v01 = u64_to_unit_f64(hash_cell(seed, salt, gx0, gz1, 0));
    let v11 = u64_to_unit_f64(hash_cell(seed, salt, gx1, gz1, 0));

    let nx0 = v00 + (v10 - v00) * ux;
    let nx1 = v01 + (v11 - v01) * ux;
    nx0 + (nx1 - nx0) * uz
}

/// Clustered mountain grove noise `N(p/38)` in `[0.0, 1.0]` (Section 3.4).
#[inline]
pub(crate) fn grove_cluster_noise(seed: u64, wx: f64, wz: f64) -> f64 {
    let primary = value_noise_2d(seed, GROVE_NOISE_SALT, wx, wz, 38.0);
    let detail = value_noise_2d(seed, GROVE_NOISE_SALT ^ 0x55AA_33CC, wx, wz, 16.5);
    let blended = 0.72 * primary + 0.28 * detail;
    ((blended - 0.5) * 1.45 + 0.5).clamp(0.0, 1.0)
}

/// Secondary micro-cluster noise for forest edge shrubs, ferns, wildflowers, and scree pockets.
#[inline]
pub(crate) fn edge_cluster_noise(seed: u64, wx: f64, wz: f64) -> f64 {
    let raw = value_noise_2d(seed, EDGE_NOISE_SALT, wx, wz, 14.0);
    ((raw - 0.5) * 1.40 + 0.5).clamp(0.0, 1.0)
}

/// Deterministic 2D multi-scale Voronoi grove clustering factor in `[0.0, 1.0]`.
/// Produces dense grove cores (`~0.85..1.0`), shrubby woodland margins (`~0.35..0.60`),
/// and sunlit glades (`~0.0..0.28`) rather than uniform sparse scatter.
#[inline]
pub(crate) fn voronoi_grove_cluster_01(seed: u64, wx: f64, wz: f64, cell_m: f64) -> f64 {
    let pitch = cell_m.max(16.0);
    let sx = wx / pitch;
    let sz = wz / pitch;
    let cx = sx.floor() as i64;
    let cz = sz.floor() as i64;
    let mut best_d2 = f64::INFINITY;
    let mut best_strength = 0.5_f64;

    for dz in -1..=1 {
        for dx in -1..=1 {
            let gx = cx.wrapping_add(dx);
            let gz = cz.wrapping_add(dz);
            let jx = u64_to_unit_f64(hash_cell(seed, VORONOI_GROVE_SALT, gx, gz, 0));
            let jz = u64_to_unit_f64(hash_cell(seed, VORONOI_GROVE_SALT, gx, gz, 1));
            let px = gx as f64 + 0.15 + 0.70 * jx;
            let pz = gz as f64 + 0.15 + 0.70 * jz;
            let d2 = (sx - px) * (sx - px) + (sz - pz) * (sz - pz);
            if d2 < best_d2 {
                best_d2 = d2;
                best_strength = 0.45 + 0.55 * u64_to_unit_f64(hash_cell(seed, VORONOI_GROVE_SALT, gx, gz, 2));
            }
        }
    }

    let dist = best_d2.sqrt();
    let core = 1.0 - smoothstep_f64(0.18, 0.76, dist);
    (core * best_strength).clamp(0.0, 1.0)
}

#[cfg(test)]
mod w2_04_tests {
    use super::*;
    use crate::relief::types::{
        BoundaryMode, LithologyId, MacroField, MacroSample, ReliefMaterialId, ReliefSitePlan,
        RoadGraphPlan, SolidSpan, SpanFlags, SurfaceHit, SurfaceQuery, V05_GENERATOR_VERSION,
        V05_SITE_PLAN_VERSION,
    };
    use std::collections::BTreeSet;

    #[derive(Clone, Copy)]
    struct UniformWildMacro {
        elev_m: f64,
        wetness: f32,
        lithology: LithologyId,
    }

    impl MacroField for UniformWildMacro {
        fn sample_macro(&self, _x_m: f64, _z_m: f64) -> MacroSample {
            MacroSample {
                elevation: self.elev_m,
                slope_2m: 0.08,
                slope_6m: 0.08,
                ridge_weight: 0.2,
                cliff_mask: 0.0,
                wetness: self.wetness,
                lithology: self.lithology,
                boundary_mode: BoundaryMode::WalkableBank,
                ..MacroSample::default()
            }
        }
    }

    struct UniformWildSurface {
        elev_m: f64,
        material: ReliefMaterialId,
    }

    impl SurfaceQuery for UniformWildSurface {
        fn highest_walkable(&self, _x: f64, _z: f64) -> Option<SurfaceHit> {
            let y_q = meters_to_q(self.elev_m).ok()?;
            Some(SurfaceHit {
                y_q,
                normal_approx: [0.0, 1.0, 0.0],
                material: self.material,
                flags: SpanFlags::WALKABLE | SpanFlags::NATURAL_TERRAIN,
                owner_id: 1,
                span_index: 0,
                clearance_above_q: Q::MAX,
            })
        }

        fn support_below(
            &self,
            _x: f64,
            y: f64,
            _z: f64,
            max_drop_m: f64,
            _required_clearance_m: f64,
        ) -> Option<SurfaceHit> {
            if self.elev_m <= y + 0.01 && y - self.elev_m <= max_drop_m {
                self.highest_walkable(0.0, 0.0)
            } else {
                None
            }
        }

        fn is_protected(&self, _x: f64, _y: f64, _z: f64) -> bool {
            false
        }

        fn spans_at(&self, _x: f64, _z: f64) -> Vec<SolidSpan> {
            Vec::new()
        }
    }

    fn empty_wild_plan() -> ReliefSitePlan {
        ReliefSitePlan {
            schema_version: V05_SITE_PLAN_VERSION,
            generator_version: V05_GENERATOR_VERSION,
            coordinate_space: "godot_world_m".to_string(),
            base_plan: String::new(),
            region_id: "w2_04_wild_test".to_string(),
            bounds_xz: [-12000.0, -12000.0, 12000.0, 12000.0],
            legacy_terrace_cuts: Vec::new(),
            protected_volumes: Vec::new(),
            ridge_splines: Vec::new(),
            watershed_outlets: Vec::new(),
            cliff_edges: Vec::new(),
            road_graph: RoadGraphPlan::default(),
            parcels: Vec::new(),
            building_bindings: Vec::new(),
            view_corridors: Vec::new(),
            habitat_zones: Vec::new(),
        }
    }

    #[test]
    fn w2_04_all_12_sub_biomes_produce_dense_4layer_flora_with_rich_species_diversity() {
        let plan = empty_wild_plan();
        let seed = 2026_1228_u64;
        // 12 probe coordinates far from all settlements/roads/rivers, targeting each sub-biome.
        let probes: &[(HabitatSubBiome, f64, f64, f64, f32, LithologyId, ReliefMaterialId)] = &[
            (HabitatSubBiome::BirchSunlitGrove, 3520.0, -2400.0, 56.0, 0.58, LithologyId::Alluvium, ReliefMaterialId::FOREST_DUFF),
            (HabitatSubBiome::AncientDensePinewood, 7200.0, -2400.0, 74.0, 0.62, LithologyId::Alluvium, ReliefMaterialId::FOREST_DUFF),
            (HabitatSubBiome::MistfenWillowMire, 1850.0, -1100.0, 12.0, 0.85, LithologyId::Alluvium, ReliefMaterialId::ALLUVIAL_SILT),
            (HabitatSubBiome::HighlandWindsweptLarch, -2100.0, -4500.0, 112.0, 0.42, LithologyId::Granite, ReliefMaterialId::GRASS_MEADOW),
            (HabitatSubBiome::AlpineFrostRidge, -1800.0, -6800.0, 182.0, 0.36, LithologyId::Granite, ReliefMaterialId::GRANITE),
            (HabitatSubBiome::CinderCharredThicket, -6200.0, -2800.0, 118.0, 0.16, LithologyId::Basalt, ReliefMaterialId::BASALT),
            (HabitatSubBiome::CoastalSaltmarshHarbor, 1200.0, 1400.0, 8.0, 0.52, LithologyId::CoastalCliff, ReliefMaterialId::GRASS_MEADOW),
            (HabitatSubBiome::SteppeWindgrassPlateau, -4200.0, -3200.0, 88.0, 0.28, LithologyId::Shale, ReliefMaterialId::GRASS_MEADOW),
            (HabitatSubBiome::AmberCanyonBadlands, -3550.0, -1600.0, 92.0, 0.14, LithologyId::Sandstone, ReliefMaterialId::SANDSTONE),
            (HabitatSubBiome::DawncrestAlluvialFarmland, 3200.0, 1400.0, 26.0, 0.48, LithologyId::Alluvium, ReliefMaterialId::GRASS_MEADOW),
            (HabitatSubBiome::UnderdarkMyceliumCavern, 9400.0, 4200.0, 24.0, 0.72, LithologyId::Limestone, ReliefMaterialId::FOREST_DUFF),
            (HabitatSubBiome::DeepwellSaltKarstDarkriver, 9400.0, 4600.0, 24.0, 0.60, LithologyId::Limestone, ReliefMaterialId::LIMESTONE),
        ];

        let mut all_unique_species: BTreeSet<String> = BTreeSet::new();

        for &(expected_sb, cx, cz, elev, wet, litho, mat) in probes {
            let mut local_plan = plan.clone();
            if matches!(
                expected_sb,
                HabitatSubBiome::UnderdarkMyceliumCavern
                    | HabitatSubBiome::DeepwellSaltKarstDarkriver
            ) {
                local_plan.habitat_zones.push(HabitatZoneSpec {
                    id: format!("probe_{}", expected_sb.id_str()),
                    polygon_xz: vec![
                        [cx - 128.0, cz - 128.0],
                        [cx + 128.0, cz - 128.0],
                        [cx + 128.0, cz + 128.0],
                        [cx - 128.0, cz + 128.0],
                    ],
                    biome: expected_sb.id_str().to_string(),
                    canopy_target_01: if expected_sb == HabitatSubBiome::UnderdarkMyceliumCavern {
                        0.72
                    } else {
                        0.38
                    },
                    density_scale: 1.0,
                    exclude_trees: false,
                    ..Default::default()
                });
            }

            let m = UniformWildMacro {
                elev_m: elev,
                wetness: wet,
                lithology: litho,
            };
            let s = UniformWildSurface {
                elev_m: elev,
                material: mat,
            };
            let tx0 = (cx / 32.0).floor() as i32;
            let tz0 = (cz / 32.0).floor() as i32;
            let mut trees = 0usize;
            let mut saplings = 0usize;
            let mut shrubs = 0usize;
            let mut grass = 0usize;
            let mut wildflowers = 0usize;
            let mut boulders = 0usize;
            let mut local_species: BTreeSet<String> = BTreeSet::new();

            for dz in 0..3 {
                for dx in 0..3 {
                    let tile = sample_habitat(tx0 + dx, tz0 + dz, 32.0, &s, &m, &local_plan, seed);
                    for inst in &tile.instances {
                        assert!(
                            !(inst.position_q[1].to_meters() < SNOW_TREE_MIN_ELEVATION_M
                                && is_snow_laden_species(&inst.entry_id)),
                            "snow species {} leaked below 140m in {}",
                            inst.entry_id,
                            expected_sb.id_str()
                        );
                        local_species.insert(inst.entry_id.clone());
                        all_unique_species.insert(inst.entry_id.clone());
                        match inst.layer {
                            HabitatLayer::CanopyTree => trees += 1,
                            HabitatLayer::Sapling => saplings += 1,
                            HabitatLayer::Shrub => shrubs += 1,
                            HabitatLayer::GrassClump => grass += 1,
                            HabitatLayer::Wildflower => wildflowers += 1,
                            HabitatLayer::Boulder => boulders += 1,
                        }
                    }
                }
            }

            println!(
                "W2_04_SUBBIOME {:28} trees={:4} saplings={:3} shrubs={:4} grass={:5} flowers={:3} boulders={:3} species={:2}",
                expected_sb.id_str(),
                trees,
                saplings,
                shrubs,
                grass,
                wildflowers,
                boulders,
                local_species.len()
            );

            assert!(trees >= 8, "{}: expected >= 8 canopy trees across 96x96m, got {trees}", expected_sb.id_str());
            assert!(shrubs >= 30, "{}: expected >= 30 mid-story shrubs/deadwood across 96x96m, got {shrubs}", expected_sb.id_str());
            assert!(grass >= 500, "{}: expected >= 500 groundcover tufts across 96x96m, got {grass}", expected_sb.id_str());
            assert!(local_species.len() >= 8, "{}: expected >= 8 distinct species, got {}", expected_sb.id_str(), local_species.len());
        }

        println!("W2_04_TOTAL_UNIQUE_SPECIES={}", all_unique_species.len());
        assert!(
            all_unique_species.len() >= 55,
            "expected >= 55 unique verified flora/ecology species emitted across 12 sub-biomes, got {}",
            all_unique_species.len()
        );
    }

    #[test]
    fn w2_04_zero_intrusion_into_all_5_capitals_9_towns_7_roads_2_rivers_and_sea() {
        let chart = crate::world_gen::atlas::atlas();
        assert_eq!(chart.sites.len(), 14, "expected 5 capitals + 9 towns");
        assert_eq!(chart.roads.len(), 7, "expected 7 inter-capital postroads");
        assert_eq!(chart.rivers.len(), 2, "expected 2 rivers");

        let plan = empty_wild_plan();
        let seed = 2026_1228_u64;

        // 1. ALL 5 capitals and ALL 9 towns: sample tiles overlapping every site center -> ZERO spawns inside radius!
        for site in &chart.sites {
            let elev = site.elevation_m.max(16.0);
            let m = UniformWildMacro {
                elev_m: elev,
                wetness: 0.45,
                lithology: LithologyId::Alluvium,
            };
            let s = UniformWildSurface {
                elev_m: elev,
                material: ReliefMaterialId::GRASS_MEADOW,
            };
            let tx = (site.x / 32.0).floor() as i32;
            let tz = (site.z / 32.0).floor() as i32;
            for dz in -1..=1 {
                for dx in -1..=1 {
                    let tile = sample_habitat(tx + dx, tz + dz, 32.0, &s, &m, &plan, seed);
                    for inst in &tile.instances {
                        let x = inst.position_q[0].to_meters();
                        let z = inst.position_q[2].to_meters();
                        let d = (x - site.x).hypot(z - site.z);
                        assert!(
                            d > site.radius_m - 1e-6,
                            "INTRUSION: {:?} '{}' spawned inside site {} at dist={d:.2}m <= radius={:.2}m",
                            inst.layer,
                            inst.entry_id,
                            site.id,
                            site.radius_m
                        );
                    }
                }
            }
        }

        // 2. ALL 7 inter-capital postroads: sample midpoint of every road -> ZERO spawns inside width/2 + 2.5m!
        for road in &chart.roads {
            let mid = road.points[road.points.len() / 2];
            let m = UniformWildMacro {
                elev_m: 42.0,
                wetness: 0.45,
                lithology: LithologyId::Alluvium,
            };
            let s = UniformWildSurface {
                elev_m: 42.0,
                material: ReliefMaterialId::GRASS_MEADOW,
            };
            let tx = (mid[0] / 32.0).floor() as i32;
            let tz = (mid[1] / 32.0).floor() as i32;
            for dz in -1..=1 {
                for dx in -1..=1 {
                    let tile = sample_habitat(tx + dx, tz + dz, 32.0, &s, &m, &plan, seed);
                    for inst in &tile.instances {
                        let x = inst.position_q[0].to_meters();
                        let z = inst.position_q[2].to_meters();
                        for seg in road.points.windows(2) {
                            let d = point_to_segment_distance_2d([x, z], seg[0], seg[1]);
                            let min_clear = road.width_m * 0.5
                                + if inst.layer == HabitatLayer::CanopyTree {
                                    ATLAS_ROAD_CANOPY_MARGIN_M
                                } else {
                                    ATLAS_ROAD_SAFETY_MARGIN_M
                                };
                            assert!(
                                d >= min_clear - 1e-3,
                                "ROAD INTRUSION: {:?} '{}' on {} at dist={d:.2}m < {min_clear:.2}m",
                                inst.layer,
                                inst.entry_id,
                                road.id
                            );
                        }
                    }
                }
            }
        }

        // 3. ALL 2 rivers & sea level (`y <= 0.35m`): ZERO spawns!
        for river in &chart.rivers {
            let mid = river.points[river.points.len() / 2];
            let m = UniformWildMacro {
                elev_m: 18.0,
                wetness: 0.85,
                lithology: LithologyId::Alluvium,
            };
            let s = UniformWildSurface {
                elev_m: 18.0,
                material: ReliefMaterialId::ALLUVIAL_SILT,
            };
            let tx = (mid[0] / 32.0).floor() as i32;
            let tz = (mid[1] / 32.0).floor() as i32;
            let tile = sample_habitat(tx, tz, 32.0, &s, &m, &plan, seed);
            for inst in &tile.instances {
                let x = inst.position_q[0].to_meters();
                let z = inst.position_q[2].to_meters();
                for seg in river.points.windows(2) {
                    let d = point_to_segment_distance_2d([x, z], seg[0], seg[1]);
                    assert!(
                        d >= river.width_m * 0.5 + ATLAS_RIVER_SAFETY_MARGIN_M - 1e-3,
                        "RIVER INTRUSION: {:?} '{}' in {} at dist={d:.2}m",
                        inst.layer,
                        inst.entry_id,
                        river.id
                    );
                }
            }
        }

        // Sea level (`y = 0.15 m <= sea_level + 0.35 m`): ZERO spawns!
        let sea_m = UniformWildMacro {
            elev_m: 0.15,
            wetness: 0.95,
            lithology: LithologyId::Alluvium,
        };
        let sea_s = UniformWildSurface {
            elev_m: 0.15,
            material: ReliefMaterialId::GRASS_MEADOW,
        };
        let sea_tile = sample_habitat(60, 60, 32.0, &sea_s, &sea_m, &plan, seed);
        assert!(
            sea_tile.instances.is_empty(),
            "sea level y=0.15m must produce 0 instances, got {}",
            sea_tile.instances.len()
        );
    }

    #[test]
    fn qa1_coastal_saltpan_dunes_ban_white_oak_and_low_canopy() {
        assert!(
            !TREE_POOL_COASTAL_HEADLAND.contains(&"c1_flora_summer_canopy_white_oak"),
            "TREE_POOL_COASTAL_HEADLAND must never contain c1_flora_summer_canopy_white_oak"
        );
        assert!(
            !TREE_POOL_COASTAL_HEADLAND.contains(&"c10_bir_tiered_canopy_ancient_oak"),
            "TREE_POOL_COASTAL_HEADLAND must never contain c10_bir_tiered_canopy_ancient_oak"
        );

        let seed = 2026_1221_u64;
        let cx = 1200.0_f64;
        let cz = 1400.0_f64;
        let tx0 = (cx / 32.0).floor() as i32;
        let tz0 = (cz / 32.0).floor() as i32;

        // Low coastal saltpan dune (y = 2.7 m): ZERO canopy trees or saplings, and zero white oak
        // under both wild default sampling and an authored zone attempting to force white oak.
        let mut forced_zone_plan = empty_wild_plan();
        forced_zone_plan.habitat_zones.push(HabitatZoneSpec {
            id: "qa1_coastal_saltpan_probe".to_string(),
            polygon_xz: vec![
                [cx - 128.0, cz - 128.0],
                [cx + 128.0, cz - 128.0],
                [cx + 128.0, cz + 128.0],
                [cx - 128.0, cz + 128.0],
            ],
            biome: "coastal_bay".to_string(),
            species_pool: vec!["c1_flora_summer_canopy_white_oak".to_string()],
            canopy_target_01: 0.75,
            density_scale: 1.0,
            exclude_trees: false,
            ..Default::default()
        });

        for mat in [ReliefMaterialId::SAND, ReliefMaterialId::GRASS_MEADOW] {
            let m = UniformWildMacro {
                elev_m: 2.7,
                wetness: 0.52,
                lithology: LithologyId::CoastalCliff,
            };
            let s = UniformWildSurface {
                elev_m: 2.7,
                material: mat,
            };
            for plan in [empty_wild_plan(), forced_zone_plan.clone()] {
                for dz in 0..3 {
                    for dx in 0..3 {
                        let tile = sample_habitat(tx0 + dx, tz0 + dz, 32.0, &s, &m, &plan, seed);
                        for inst in &tile.instances {
                            assert!(
                                !is_coastal_excluded_oak(&inst.entry_id),
                                "coastal saltpan y=2.7m emitted banned oak {}",
                                inst.entry_id
                            );
                            assert!(
                                !matches!(inst.layer, HabitatLayer::CanopyTree | HabitatLayer::Sapling),
                                "coastal saltpan y=2.7m must suppress canopy/sapling, got {:?} {}",
                                inst.layer,
                                inst.entry_id
                            );
                        }
                    }
                }
            }
        }

        // Elevated coastal headland (y = 8.0 m): coastal conifers/palms/mangroves allowed, zero white oaks.
        let m_head = UniformWildMacro {
            elev_m: 8.0,
            wetness: 0.52,
            lithology: LithologyId::CoastalCliff,
        };
        let s_head = UniformWildSurface {
            elev_m: 8.0,
            material: ReliefMaterialId::GRASS_MEADOW,
        };
        let mut headland_trees = 0usize;
        for dz in 0..3 {
            for dx in 0..3 {
                let tile = sample_habitat(tx0 + dx, tz0 + dz, 32.0, &s_head, &m_head, &empty_wild_plan(), seed);
                for inst in &tile.instances {
                    assert!(
                        !is_coastal_excluded_oak(&inst.entry_id),
                        "coastal headland y=8.0m emitted banned oak {}",
                        inst.entry_id
                    );
                    if inst.layer == HabitatLayer::CanopyTree {
                        headland_trees += 1;
                    }
                }
            }
        }
        assert!(headland_trees >= 8, "coastal headland y=8.0m should retain hardy coastal trees, got {headland_trees}");
    }

    #[test]
    fn qa2_terracotta_canyon_blocks_coastal_landforms_and_elev_gt_12m() {
        let coastal_assets = [
            "lf_det_coastal_intertidal_barnacle_bench",
            "lf_det_coastal_shingle_storm_berm_ridge",
            "lf_det_coastal_driftwood_tide_line_boulders",
            "lf_det_coastal_salt_pitted_honeycomb_rock",
            "lf_det_coastal_sea_stack_pillar_base",
            "lf_det_coastal_wave_notched_cliff_foot",
        ];

        for asset in coastal_assets {
            assert!(is_coastal_only_landform(asset));
            assert!(
                !is_coastal_landform_admitted(asset, HabitatSubBiome::AmberCanyonBadlands, 66.4),
                "{asset} must be rejected in terracotta_canyon/AmberCanyonBadlands at y=66.4m"
            );
            assert!(
                !is_coastal_landform_admitted(asset, HabitatSubBiome::BirchSunlitGrove, 4.0),
                "{asset} must be rejected outside CoastalSaltmarshHarbor even at low elevation"
            );
            assert!(
                !is_coastal_landform_admitted(asset, HabitatSubBiome::CoastalSaltmarshHarbor, 12.1),
                "{asset} must be rejected above 12.0m even inside CoastalSaltmarshHarbor"
            );
            assert!(
                is_coastal_landform_admitted(asset, HabitatSubBiome::CoastalSaltmarshHarbor, 4.0),
                "{asset} must be admitted on coastal beach y=4.0m"
            );
            assert!(
                is_coastal_landform_admitted(asset, HabitatSubBiome::CoastalSaltmarshHarbor, 12.0),
                "{asset} must be admitted up to 12.0m inside CoastalSaltmarshHarbor"
            );
        }

        // Verify live sampling at Patch_-31_-16_0 (-3904, -1984, y=66.4m) in terracotta_canyon
        // rejects forced lf_det_coastal_* entries and emits zero coastal-only landforms.
        let cx = -3904.0_f64;
        let cz = -1984.0_f64;
        let seed = 2026_1221_u64;
        let (inf, sample, _) = crate::world_gen::atlas::sample(seed, cx, cz);
        println!(
            "QA2_PATCH_-31_-16_0_ATLAS belt={} primary={} secondary={} sec_w={:.3} h={:.2} weights={:?}",
            inf.belt_id,
            sample.primary_biome.id_str(),
            sample.secondary_biome.id_str(),
            sample.secondary_weight,
            sample.height_m,
            sample.biome_weights
        );

        let mut plan = empty_wild_plan();
        plan.habitat_zones.push(HabitatZoneSpec {
            id: "qa2_forced_coastal_in_canyon".to_string(),
            polygon_xz: vec![
                [cx - 128.0, cz - 128.0],
                [cx + 128.0, cz - 128.0],
                [cx + 128.0, cz + 128.0],
                [cx - 128.0, cz + 128.0],
            ],
            biome: "terracotta_canyon".to_string(),
            boulder_pool: vec![
                "lf_det_coastal_intertidal_barnacle_bench".to_string(),
                "lf_det_coastal_shingle_storm_berm_ridge".to_string(),
            ],
            understory_pool: vec![
                "lf_det_coastal_intertidal_barnacle_bench".to_string(),
                "c10_dsv_camelthorn_scrub_patch".to_string(),
            ],
            density_scale: 1.0,
            ..Default::default()
        });
        let m = UniformWildMacro {
            elev_m: 66.4,
            wetness: 0.16,
            lithology: LithologyId::Sandstone,
        };
        let s = UniformWildSurface {
            elev_m: 66.4,
            material: ReliefMaterialId::SANDSTONE,
        };
        let tx0 = (cx / 32.0).floor() as i32;
        let tz0 = (cz / 32.0).floor() as i32;
        for dz in -1..=1 {
            for dx in -1..=1 {
                let tile = sample_habitat(tx0 + dx, tz0 + dz, 32.0, &s, &m, &plan, seed);
                for inst in &tile.instances {
                    assert!(
                        !is_coastal_only_landform(&inst.entry_id),
                        "terracotta_canyon y=66.4m emitted coastal landform {}",
                        inst.entry_id
                    );
                }
            }
        }
    }

    #[test]
    fn qa2_coastal_intertidal_excludes_all_broadleaf_oaks_and_willows() {
        let excluded_trees = [
            "c1_flora_summer_canopy_white_oak",
            "c10_bir_tiered_canopy_ancient_oak",
            "c10_bir_mossy_old_beech_tree",
            "c10_bir_buttress_giant_whitebirch",
            "c10_bir_twin_trunk_silverbirch",
            "eco_can_birch_grove_slender_clump",
            "c10_alp_wind_twisted_ermans_birch",
            "c10_bir_whitebirch_sapling_thicket",
            "c10_bir_golden_autumn_sugar_maple",
            "c10_bir_crimson_five_lobe_maple",
            "c1_flora_autumn_crimson_maple_tree",
            "c5_flr_autumn_crimson_maple_tree",
            "c10_bir_waterside_weeping_willow",
            "eco_can_wetland_willow_roots_dry_bank",
        ];
        for id in excluded_trees {
            assert!(
                is_coastal_excluded_intertidal_tree(id),
                "{id} must be excluded in coastal intertidal band"
            );
        }
        // Fallen logs and non-tree items containing "oak" (like "cloak") must NOT false-match.
        assert!(!is_coastal_excluded_intertidal_tree("c10_bir_mossy_fallen_birch_log"));
        assert!(!is_coastal_excluded_intertidal_tree("eco_can_fallen_oak_log_bracket_fungi"));
        assert!(!is_coastal_excluded_intertidal_tree("c10_cst_windbent_coastal_palm"));
        assert!(!is_coastal_excluded_intertidal_tree("c10_alp_cliff_welcome_pine"));
        assert!(!is_coastal_excluded_intertidal_tree("c6_rc_cloak_ash_wool"));

        // Verify DIO-04 shoreline probes at y = 2.2m and y = 4.5m emit zero oaks, birches,
        // beeches, maples, or willows even when an authored zone forces them.
        let seed = 2026_1221_u64;
        for &(cx, cz) in &[(-1400.0, 350.0), (-1200.0, 110.0), (1200.0, 110.0), (-1600.0, 470.0)] {
            let (inf, sample, _) = crate::world_gen::atlas::sample(seed, cx, cz);
            println!(
                "QA2_DIO04_ATLAS ({cx},{cz}) belt={} primary={} secondary={} sec_w={:.3} h={:.2} coast_w={:.3}",
                inf.belt_id,
                sample.primary_biome.id_str(),
                sample.secondary_biome.id_str(),
                sample.secondary_weight,
                sample.height_m,
                sample.biome_weights[crate::world_gen::MultiBiomeId::CoastalBay.code() as usize]
            );
            let mut plan = empty_wild_plan();
            plan.habitat_zones.push(HabitatZoneSpec {
                id: "qa2_forced_intertidal_broadleaf".to_string(),
                polygon_xz: vec![
                    [cx - 128.0, cz - 128.0],
                    [cx + 128.0, cz - 128.0],
                    [cx + 128.0, cz + 128.0],
                    [cx - 128.0, cz + 128.0],
                ],
                biome: "coastal_bay".to_string(),
                species_pool: excluded_trees.iter().map(|s| (*s).to_string()).collect(),
                understory_pool: vec![
                    "c10_bir_whitebirch_sapling_thicket".to_string(),
                    "eco_can_coastal_sea_buckthorn_windbent".to_string(),
                ],
                canopy_target_01: 0.75,
                density_scale: 1.0,
                ..Default::default()
            });
            for elev in [2.2_f64, 4.5_f64] {
                let m = UniformWildMacro {
                    elev_m: elev,
                    wetness: 0.58,
                    lithology: LithologyId::CoastalCliff,
                };
                let s = UniformWildSurface {
                    elev_m: elev,
                    material: ReliefMaterialId::GRASS_MEADOW,
                };
                let tx0 = (cx / 32.0).floor() as i32;
                let tz0 = (cz / 32.0).floor() as i32;
                for dz in 0..2 {
                    for dx in 0..2 {
                        let tile = sample_habitat(tx0 + dx, tz0 + dz, 32.0, &s, &m, &plan, seed);
                        for inst in &tile.instances {
                            assert!(
                                !is_coastal_excluded_intertidal_tree(&inst.entry_id),
                                "coastal intertidal ({cx},{cz}) y={elev}m emitted excluded tree {}",
                                inst.entry_id
                            );
                            assert!(
                                !matches!(inst.layer, HabitatLayer::CanopyTree | HabitatLayer::Sapling),
                                "coastal intertidal ({cx},{cz}) y={elev}m must suppress canopy/sapling, got {:?} {}",
                                inst.layer,
                                inst.entry_id
                            );
                        }
                    }
                }
            }
        }
    }

    #[test]
    fn c24_probe_distinguishes_tile_border_uphill_wall_and_sheer_drop() {
        use crate::relief::types::{ColumnSpans, ColumnTile, SolidSpan, SpanFlags, TerrainRevision};

        let make_span = |lo_m: f64, hi_m: f64| -> SolidSpan {
            SolidSpan::new(
                meters_to_q(lo_m).unwrap(),
                meters_to_q(hi_m).unwrap(),
                ReliefMaterialId::LIMESTONE,
                1,
                SpanFlags::WALKABLE | SpanFlags::NATURAL_TERRAIN | SpanFlags::LOAD_BEARING,
            )
            .unwrap()
        };

        // Build an 8x8 m ColumnTile at [0, 8) x [0, 8) at 1.0 m resolution:
        // - Flat floor at y = 20.0 m everywhere
        // - Uphill rock wall at x == 3 (y = 26.0 m, +6.0 m above floor)
        // - Sheer downhill cliff drop at x == 6 (y = 10.0 m, -10.0 m below floor)
        let mut tile = ColumnTile::new(0, 0, 8, 1.0, 0, TerrainRevision::default()).unwrap();
        for lz in 0..8 {
            for lx in 0..8 {
                let top_y = if lx == 3 {
                    26.0
                } else if lx == 6 {
                    10.0
                } else {
                    20.0
                };
                let mut col = ColumnSpans::default();
                col.insert_overwrite(make_span(0.0, top_y)).unwrap();
                tile.set_column(lx, lz, col).unwrap();
            }
        }
        let flat_macro = MacroSample {
            elevation: 20.0,
            slope_2m: 0.0,
            slope_6m: 0.0,
            ..MacroSample::default()
        };

        // 1. Tile-border column (x = 0.2, z = 4.5 -> x - 1.0 = -0.8 is OutOfBounds!):
        //    Must NOT be misclassified as 80.2 deg sheer drop, and embedment must succeed!
        let border_hit = tile.highest_walkable(0.2, 4.5).unwrap();
        let border_slope = compute_effective_ground_slope_rad(&tile, 0.2, 4.5, &border_hit, &flat_macro);
        assert!(
            border_slope < 0.05,
            "flat tile border must preserve 0 deg slope (tile-size invariance), got {border_slope:.3} rad"
        );
        let border_embed = compute_root_embedment_m(
            HabitatLayer::CanopyTree,
            &tile,
            0.2,
            4.5,
            &border_hit,
            border_slope,
            0.5,
            0.08,
            0.20,
        );
        assert!(
            border_embed.is_some(),
            "flat tile border tree must not be rejected for out-of-bounds neighbor probe"
        );

        // 2. Flat floor beside uphill rock wall (x = 2.7, z = 4.5 -> x + 0.3..1.0 hits x=3 wall at y=26m):
        //    - Slope computes real uphill atan(6.0 / 1.0) ≈ 1.405 rad (trees won't grow on vertical wall)
        //    - Boulder embedment sees UphillWall (NOT an abyss!) and allows placement beside cliff toe!
        let toe_hit = tile.highest_walkable(2.7, 4.5).unwrap();
        let toe_slope = compute_effective_ground_slope_rad(&tile, 2.7, 4.5, &toe_hit, &flat_macro);
        let expected_uphill = (6.0_f64).atan() as f32;
        assert!(
            (toe_slope - expected_uphill).abs() < 0.02,
            "uphill wall must compute real uphill slope {expected_uphill:.3} rad, got {toe_slope:.3} rad"
        );
        let toe_boulder_embed = compute_root_embedment_m(
            HabitatLayer::Boulder,
            &tile,
            2.7,
            4.5,
            &toe_hit,
            0.0,
            0.5,
            0.08,
            0.20,
        );
        assert!(
            toe_boulder_embed.is_some(),
            "boulder sitting on flat floor beside uphill cliff toe must NOT be falsely rejected as hanging over abyss"
        );

        // 3. Cliff rim beside true sheer downhill drop (x = 5.7, z = 4.5 -> x + 0.3..1.0 hits x=6 drop at y=10m):
        //    - Slope must report SHEER_DROP_SLOPE_RAD (>= 1.40 rad)
        //    - Embedment must return None (reject placement overhanging cliff drop!)
        let rim_hit = tile.highest_walkable(5.7, 4.5).unwrap();
        let rim_slope = compute_effective_ground_slope_rad(&tile, 5.7, 4.5, &rim_hit, &flat_macro);
        assert!(
            rim_slope >= 1.399,
            "true sheer downhill drop must report >= 1.40 rad, got {rim_slope:.3} rad"
        );
        let rim_embed = compute_root_embedment_m(
            HabitatLayer::CanopyTree,
            &tile,
            5.7,
            4.5,
            &rim_hit,
            0.0,
            0.5,
            0.08,
            0.20,
        );
        assert!(
            rim_embed.is_none(),
            "tree overhanging sheer downhill cliff drop must be rejected by compute_root_embedment_m"
        );
    }

    #[test]
    fn copper_uplands_wild05_resolves_cinder_charred_thicket_without_canyon_flora() {
        let wx = -6112.0;
        let wz = -2784.0;
        let elev = 116.0;
        assert!(crate::settlements::placement::is_volcanic_basalt_gorge_zone(wx, wz));
        for litho in [
            LithologyId::Sandstone,
            LithologyId::Limestone,
            LithologyId::Granite,
            LithologyId::Scree,
            LithologyId::Basalt,
        ] {
            let mut macro_sample = MacroSample::default();
            macro_sample.elevation = elev;
            macro_sample.wetness = 0.20;
            macro_sample.lithology = litho;
            let sb = resolve_habitat_sub_biome(wx, wz, &macro_sample, None);
            assert_eq!(
                sb,
                HabitatSubBiome::CinderCharredThicket,
                "WILD-05 copper_uplands must resolve CinderCharredThicket for raw litho={litho:?}"
            );
        }

        let plan = empty_wild_plan();
        let m = UniformWildMacro {
            elev_m: elev,
            wetness: 0.20,
            lithology: LithologyId::Sandstone,
        };
        let s = UniformWildSurface {
            elev_m: elev,
            material: ReliefMaterialId::SANDSTONE,
        };
        let tx = (wx / 32.0).floor() as i32;
        let tz = (wz / 32.0).floor() as i32;
        let mut saw_tree = false;
        for dz in -1..=1 {
            for dx in -1..=1 {
                let tile = sample_habitat(tx + dx, tz + dz, 32.0, &s, &m, &plan, 2026_1228_u64);
                for inst in &tile.instances {
                    assert!(
                        inst.entry_id != "c10_dsv_twisted_golden_poplar"
                            && inst.entry_id != "c10_dsv_fruiting_date_palm_clump",
                        "WILD-05 volcanic roost leaked canyon species {}",
                        inst.entry_id
                    );
                    if inst.layer == HabitatLayer::CanopyTree {
                        saw_tree = true;
                        assert!(
                            TREE_POOL_CINDER_VOLCANIC.contains(&inst.entry_id.as_str()),
                            "WILD-05 canopy tree {} must belong to TREE_POOL_CINDER_VOLCANIC",
                            inst.entry_id
                        );
                    }
                }
            }
        }
        assert!(saw_tree, "WILD-05 probe tiles should emit charred volcanic canopy trees");
    }
}
