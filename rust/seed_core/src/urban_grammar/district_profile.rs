//! District urban grammar profiles covering L01-L20 capital districts and procedural towns.
//!
//! Aligns Astra Master Blueprint §4.4 B/C street cross-sections, architectural streetwall heights,
//! focal landmark semantics, and WorldPool zone tags across all 7 district archetypes.

use serde::{Deserialize, Serialize};
use std::fmt;

use crate::relief::road_detail::RoadGrade;
use crate::settlements::layout::SettlementScaleTier;
use crate::world_gen::MultiBiomeId;

/// Canonical district archetypes driving street sections, facade massing, and plaza grammar.
#[derive(
    Clone, Copy, Debug, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize,
)]
#[serde(rename_all = "snake_case")]
pub enum DistrictArchetype {
    Harbor,
    Market,
    Guild,
    InnerCity,
    Citadel,
    Village,
    Outskirts,
}

impl DistrictArchetype {
    /// All 7 supported urban and settlement archetypes.
    pub const ALL: [Self; 7] = [
        Self::Harbor,
        Self::Market,
        Self::Guild,
        Self::InnerCity,
        Self::Citadel,
        Self::Village,
        Self::Outskirts,
    ];

    /// Primary 6 settlement archetypes from Astra §4.4 B.
    pub const SIX_PRIMARY: [Self; 6] = [
        Self::Harbor,
        Self::Market,
        Self::Guild,
        Self::InnerCity,
        Self::Citadel,
        Self::Village,
    ];

    #[inline]
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::Harbor => "harbor",
            Self::Market => "market",
            Self::Guild => "guild",
            Self::InnerCity => "inner_city",
            Self::Citadel => "citadel",
            Self::Village => "village",
            Self::Outskirts => "outskirts",
        }
    }

    /// WorldPool `zone` tag aligned with `godot/data/world_asset_pool_v1.json`.
    #[inline]
    pub const fn world_zone_tag(self) -> &'static str {
        match self {
            Self::Harbor => "harbor",
            Self::Market => "market",
            Self::Guild => "guild",
            Self::InnerCity => "inner_city",
            Self::Citadel => "citadel",
            Self::Village => "trade_route",
            Self::Outskirts => "rural_outskirts",
        }
    }
}

impl fmt::Display for DistrictArchetype {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        f.write_str(self.as_str())
    }
}

/// Architectural typology of a plaza's central focal landmark (Step 2).
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum FocalLandmarkKind {
    Fountain,
    Monument,
    ClockTower,
    AssemblyDais,
    HarborBeacon,
    GuildStele,
    WaypostShrine,
}

impl FocalLandmarkKind {
    #[inline]
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::Fountain => "fountain",
            Self::Monument => "monument",
            Self::ClockTower => "clock_tower",
            Self::AssemblyDais => "assembly_dais",
            Self::HarborBeacon => "harbor_beacon",
            Self::GuildStele => "guild_stele",
            Self::WaypostShrine => "waypost_shrine",
        }
    }
}

/// Complete architectural and functional grammar profile for one district archetype.
#[derive(Clone, Copy, Debug, PartialEq)]
pub struct DistrictUrbanProfile {
    pub archetype: DistrictArchetype,
    pub zone_tag: &'static str,
    pub road_grade: RoadGrade,
    /// Enclosing streetwall story count range `[min, max]` (Astra §4.4 C: 3-5 stories in core commerce).
    pub facade_story_range: [u8; 2],
    /// Whether perimeter frontage arcs carry ground-floor arcades/colonnades.
    pub colonnade_enclosure: bool,
    pub focal_kind: FocalLandmarkKind,
    /// Primary WorldPool query `"category/role"` for the focal centerpiece.
    pub preferred_focal_query: &'static str,
    /// Verified focal monument asset candidates (preferred once semantics & bake checks pass).
    pub canonical_focal_candidates: &'static [&'static str],
    /// WorldPool `"category/role"` queries for perimeter stalls / district bays.
    pub stall_queries: &'static [&'static str],
    /// WorldPool `"category/role"` query for concentric benches / seating.
    pub seating_query: &'static str,
    /// WorldPool `"category/role"` query for rhythmic path & entrance lighting.
    pub lighting_query: &'static str,
    /// WorldPool `"category/role"` queries for building-base foundation edging.
    pub edging_queries: &'static [&'static str],
    /// Spacing between rhythmic lamps along paths and plaza rings (meters).
    pub lamp_spacing_m: f64,
    /// Bay pitch between perimeter stalls along frontage arcs (meters).
    pub stall_bay_spacing_m: f64,
    /// Preferred radius of concentric seating ring around focal anchor (meters).
    pub seating_ring_radius_m: f64,
    /// Minimum open radius preserved around focal medallion for combat and civic events (meters).
    pub combat_event_radius_m: f64,
    /// Optional boulevard greenbelt / tree-pit furniture strip width (meters).
    pub greenbelt_width_m: f64,
    /// Building frontage apron width along streetwalls (meters).
    pub frontage_apron_width_m: f64,
}

/// Retrieve the canonical architectural profile for a `DistrictArchetype`.
pub const fn profile_for(archetype: DistrictArchetype) -> DistrictUrbanProfile {
    match archetype {
        DistrictArchetype::Harbor => DistrictUrbanProfile {
            archetype,
            zone_tag: "harbor",
            road_grade: RoadGrade::Commercial,
            facade_story_range: [2, 3],
            colonnade_enclosure: false,
            focal_kind: FocalLandmarkKind::HarborBeacon,
            preferred_focal_query: "prop/lighting",
            canonical_focal_candidates: &[
                "mc_lit_gatehouse_stone_fire_bowl",
                "c9_exh_quay_bronze_bollard",
            ],
            stall_queries: &["furnishing/storage", "furnishing/workstation"],
            seating_query: "furnishing/decoration",
            lighting_query: "prop/lighting",
            edging_queries: &["furnishing/decoration", "furnishing/storage"],
            lamp_spacing_m: 10.0,
            stall_bay_spacing_m: 4.8,
            seating_ring_radius_m: 5.8,
            combat_event_radius_m: 4.5,
            greenbelt_width_m: 0.0,
            frontage_apron_width_m: 1.8,
        },
        DistrictArchetype::Market => DistrictUrbanProfile {
            archetype,
            zone_tag: "market",
            road_grade: RoadGrade::Commercial,
            facade_story_range: [3, 5],
            colonnade_enclosure: true,
            focal_kind: FocalLandmarkKind::Fountain,
            preferred_focal_query: "prop/roadside_landmark",
            canonical_focal_candidates: &[
                "c8_str_sundial_shadow_altar",
                "c9_exh_carved_compass_fountain",
                "mc_civ_dry_tiered_lion_fountain",
            ],
            stall_queries: &[
                "furnishing/display",
                "furnishing/table",
                "furnishing/workstation",
            ],
            seating_query: "furnishing/seat",
            lighting_query: "prop/sign",
            edging_queries: &["prop/container", "furnishing/storage"],
            lamp_spacing_m: 9.0,
            stall_bay_spacing_m: 4.2,
            seating_ring_radius_m: 5.5,
            combat_event_radius_m: 4.6,
            greenbelt_width_m: 1.0,
            frontage_apron_width_m: 1.6,
        },
        DistrictArchetype::Guild => DistrictUrbanProfile {
            archetype,
            zone_tag: "guild",
            road_grade: RoadGrade::Commercial,
            facade_story_range: [2, 4],
            colonnade_enclosure: true,
            focal_kind: FocalLandmarkKind::GuildStele,
            preferred_focal_query: "prop/roadside_landmark",
            canonical_focal_candidates: &[
                "c5_qf_saga_weathered_crossroads_oath_stele",
                "c8_chr_hundred_crafts_stele",
            ],
            stall_queries: &["furnishing/workstation", "prop/workstation"],
            seating_query: "furnishing/seat",
            lighting_query: "prop/sign",
            edging_queries: &["prop/container", "furnishing/workstation"],
            lamp_spacing_m: 9.5,
            stall_bay_spacing_m: 4.6,
            seating_ring_radius_m: 5.6,
            combat_event_radius_m: 4.4,
            greenbelt_width_m: 0.8,
            frontage_apron_width_m: 1.5,
        },
        DistrictArchetype::InnerCity => DistrictUrbanProfile {
            archetype,
            zone_tag: "inner_city",
            road_grade: RoadGrade::Ceremonial,
            facade_story_range: [3, 5],
            colonnade_enclosure: true,
            focal_kind: FocalLandmarkKind::Monument,
            preferred_focal_query: "prop/roadside_landmark",
            canonical_focal_candidates: &[
                "c8_str_sundial_shadow_altar",
                "c9_exh_carved_compass_fountain",
                "mc_lit_town_square_fourway_lamp_clock",
            ],
            stall_queries: &["furnishing/display", "furnishing/table"],
            seating_query: "furnishing/seat",
            lighting_query: "prop/lighting",
            edging_queries: &["furnishing/storage", "furnishing/decoration"],
            lamp_spacing_m: 8.5,
            stall_bay_spacing_m: 4.5,
            seating_ring_radius_m: 6.0,
            combat_event_radius_m: 5.0,
            greenbelt_width_m: 1.2,
            frontage_apron_width_m: 1.6,
        },
        DistrictArchetype::Citadel => DistrictUrbanProfile {
            archetype,
            zone_tag: "citadel",
            road_grade: RoadGrade::Ceremonial,
            facade_story_range: [3, 5],
            colonnade_enclosure: true,
            focal_kind: FocalLandmarkKind::AssemblyDais,
            preferred_focal_query: "prop/roadside_landmark",
            canonical_focal_candidates: &[
                "c8_war_fallen_heroes_memorial",
                "c8_war_purifying_brazier_array",
            ],
            stall_queries: &["furnishing/display", "prop/sign"],
            seating_query: "furnishing/seat",
            lighting_query: "prop/lighting",
            edging_queries: &["prop/container", "prop/lighting"],
            lamp_spacing_m: 8.0,
            stall_bay_spacing_m: 5.2,
            seating_ring_radius_m: 6.5,
            combat_event_radius_m: 5.5,
            greenbelt_width_m: 1.2,
            frontage_apron_width_m: 1.8,
        },
        DistrictArchetype::Village => DistrictUrbanProfile {
            archetype,
            zone_tag: "trade_route",
            road_grade: RoadGrade::Residential,
            facade_story_range: [1, 2],
            colonnade_enclosure: false,
            focal_kind: FocalLandmarkKind::WaypostShrine,
            preferred_focal_query: "prop/roadside_landmark",
            canonical_focal_candidates: &[
                "c8_chr_salt_road_milestone",
                "c10_rdw_fourway_wood_signpost",
            ],
            stall_queries: &["prop/roadside_landmark", "prop/prop"],
            seating_query: "prop/roadside_landmark",
            lighting_query: "prop/sign",
            edging_queries: &["prop/decoration", "prop/container"],
            lamp_spacing_m: 12.0,
            stall_bay_spacing_m: 4.5,
            seating_ring_radius_m: 5.0,
            combat_event_radius_m: 4.2,
            greenbelt_width_m: 0.0,
            frontage_apron_width_m: 1.1,
        },
        DistrictArchetype::Outskirts => DistrictUrbanProfile {
            archetype,
            zone_tag: "rural_outskirts",
            road_grade: RoadGrade::Post,
            facade_story_range: [1, 2],
            colonnade_enclosure: false,
            focal_kind: FocalLandmarkKind::WaypostShrine,
            preferred_focal_query: "prop/roadside_landmark",
            canonical_focal_candidates: &[
                "c10_frm_shepherd_cairn_marker",
                "c10_rdw_fourway_wood_signpost",
            ],
            stall_queries: &["prop/roadside_landmark", "prop/prop"],
            seating_query: "prop/roadside_landmark",
            lighting_query: "prop/lighting",
            edging_queries: &["prop/decoration", "prop/container"],
            lamp_spacing_m: 14.0,
            stall_bay_spacing_m: 5.0,
            seating_ring_radius_m: 5.2,
            combat_event_radius_m: 4.5,
            greenbelt_width_m: 0.0,
            frontage_apron_width_m: 1.0,
        },
    }
}

/// Map Greyharbor L01-L20 capital landmark district codes to their authoritative `DistrictArchetype`.
pub fn capital_landmark_archetype(code: &str) -> Option<DistrictArchetype> {
    match code.trim().to_ascii_uppercase().as_str() {
        // Tier 0 Harbor Bay, Sea Gate, Ship Locks, Wharves
        "L01" | "L02" | "L03" | "L04" | "L05" => Some(DistrictArchetype::Harbor),
        // Tier 1 Port Market, Customs Arcade, Grand Stair Foot
        "L06" | "L07" | "L08" => Some(DistrictArchetype::Market),
        // Tier 2 Hydro-Mill Gorge, Aqueducts, Artisan Guild Terrace
        "L09" | "L10" | "L11" | "L12" => Some(DistrictArchetype::Guild),
        // Tier 3 Inner Rampart, Merchant Upper Terrace, Civic Promenade
        "L13" | "L14" | "L15" | "L16" => Some(DistrictArchetype::InnerCity),
        // Tier 4-5 Acropolis Civic Plaza, Twin Bell Spires, Citadel Keep
        "L17" | "L18" | "L19" | "L20" => Some(DistrictArchetype::Citadel),
        _ => None,
    }
}

/// Resolve any capital district ID, town ID, landmark code (L01-L20), or archetype string
/// into a canonical `DistrictArchetype`.
pub fn archetype_for_district_key(key: &str) -> DistrictArchetype {
    let trimmed = key.trim();
    if let Some(arch) = capital_landmark_archetype(trimmed) {
        return arch;
    }
    let lower = trimmed.to_ascii_lowercase();
    if lower.contains("harbor") || lower.contains("sea_gate") || lower.contains("quay") || lower.contains("wharf") {
        DistrictArchetype::Harbor
    } else if lower.contains("market") || lower.contains("plaza") || lower.contains("bazaar") {
        DistrictArchetype::Market
    } else if lower.contains("guild") || lower.contains("mill") || lower.contains("artisan") || lower.contains("forge") {
        DistrictArchetype::Guild
    } else if lower.contains("citadel") || lower.contains("acropolis") || lower.contains("keep") {
        DistrictArchetype::Citadel
    } else if lower.contains("inner") || lower.contains("rampart") || lower.contains("promenade") {
        DistrictArchetype::InnerCity
    } else if lower.contains("west_gate") || lower.contains("outskirt") || lower.contains("wild") || lower.contains("rural") {
        DistrictArchetype::Outskirts
    } else if lower.contains("village") || lower.contains("town") || lower.contains("caravan") || lower.contains("crossing") {
        DistrictArchetype::Village
    } else {
        DistrictArchetype::Market
    }
}

// ---------------------------------------------------------------------------
// V5-07 Urban Streetwall & Continuous Frontage District Policy
// ---------------------------------------------------------------------------

/// Minimum required buildable street-edge frontage coverage on commercial main streets (`>= 85%`).
pub const V5_COMMERCIAL_FRONTAGE_COVERAGE_MIN: f64 = 0.85;

/// Minimum required buildable street-edge frontage coverage in general urban districts (`>= 70%`).
pub const V5_URBAN_FRONTAGE_COVERAGE_MIN: f64 = 0.70;

/// Maximum permitted unplanned frontage gap along a buildable streetwall span (`<= 5.0 m`).
pub const V5_MAX_UNPLANNED_FRONTAGE_GAP_M: f64 = 5.0;

/// Maximum consecutive identical facade archetypes along any streetwall run (`<= 2`).
pub const V5_MAX_CONSECUTIVE_IDENTICAL_FACADES: usize = 2;

/// Minimum unobstructed doorway apron clearance radius in meters (`1.6 m`).
pub const V5_DOORWAY_APRON_CLEARANCE_M: f64 = 1.6;

/// Street frontage coverage tier governing Wave 5 V5-07 acceptance floors.
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum FrontageCoverageTier {
    /// Primary commercial avenues, market boulevards, harbor quays, and guild shopping streets (`>= 85%`).
    CommercialMainStreet,
    /// General urban residential, inner-city, citadel, and town core streets (`>= 70%`).
    GeneralUrban,
    /// Rural outskirts and post-road fringes (`>= 50%`).
    RuralOutskirts,
}

impl FrontageCoverageTier {
    #[inline]
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::CommercialMainStreet => "commercial_main_street",
            Self::GeneralUrban => "general_urban",
            Self::RuralOutskirts => "rural_outskirts",
        }
    }

    #[inline]
    pub const fn min_coverage_01(self) -> f64 {
        match self {
            Self::CommercialMainStreet => V5_COMMERCIAL_FRONTAGE_COVERAGE_MIN,
            Self::GeneralUrban => V5_URBAN_FRONTAGE_COVERAGE_MIN,
            Self::RuralOutskirts => 0.50,
        }
    }

    #[inline]
    pub const fn max_unplanned_gap_m(self) -> f64 {
        match self {
            Self::CommercialMainStreet | Self::GeneralUrban => V5_MAX_UNPLANNED_FRONTAGE_GAP_M,
            Self::RuralOutskirts => 12.0,
        }
    }
}

/// Classify a street segment into its V5-07 frontage coverage tier.
#[inline]
pub const fn classify_frontage_tier(
    archetype: DistrictArchetype,
    is_commercial_main_street: bool,
) -> FrontageCoverageTier {
    if is_commercial_main_street {
        return FrontageCoverageTier::CommercialMainStreet;
    }
    match archetype {
        DistrictArchetype::Outskirts => FrontageCoverageTier::RuralOutskirts,
        DistrictArchetype::Market
        | DistrictArchetype::Harbor
        | DistrictArchetype::Guild
        | DistrictArchetype::InnerCity
        | DistrictArchetype::Citadel
        | DistrictArchetype::Village => FrontageCoverageTier::GeneralUrban,
    }
}

/// V5-07 continuous streetwall, roofline variation, corner articulation, and alley-depth policy
/// per [`DistrictArchetype`]. Backed by verified `world_glb` catalog buildings and modular kits
/// (`pack_streetwall_connectors`, `pack_urban_section_kit`, `pack_megacity_pilot_kit`).
#[derive(Clone, Copy, Debug, PartialEq, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct StreetwallDistrictPolicy {
    pub archetype: DistrictArchetype,
    pub default_tier: FrontageCoverageTier,
    /// Minimum buildable-edge frontage coverage floor for this district archetype.
    pub min_frontage_coverage_01: f64,
    /// Target buildable-edge frontage coverage for packing optimization.
    pub target_frontage_coverage_01: f64,
    /// Hard maximum unplanned frontage gap along a buildable span (m).
    pub max_unplanned_gap_m: f64,
    /// Hard maximum consecutive identical facade archetypes along a run.
    pub max_consecutive_identical: usize,
    /// Target eave height band `[min_m, max_m]` aligned with district storey massing.
    pub eave_height_range_m: [f64; 2],
    /// Minimum preferred eave height delta between adjacent buildings for roofline rhythm (m).
    pub preferred_eave_step_m: f64,
    /// Planned pedestrian/service alley width band `[min_m, max_m]` (always `<= 5.0 m`).
    pub planned_alley_width_range_m: [f64; 2],
    /// Nominal spacing between planned mid-block pedestrian alleys along long spans (m).
    pub planned_alley_cadence_m: f64,
    /// Secondary lot depth behind primary streetwall for alley & rear facade coverage (m).
    pub secondary_alley_depth_m: f64,
    /// Whether street intersections require explicit dual-frontage corner articulation.
    pub require_corner_articulation: bool,
    /// Ground-floor arcaded/colonnaded streetwall preference.
    pub colonnade_ground_floor: bool,
    /// Verified mature primary streetwall building catalog IDs for this archetype.
    pub preferred_main_buildings: &'static [&'static str],
    /// Verified corner-capable dual-frontage building catalog IDs for this archetype.
    pub preferred_corner_buildings: &'static [&'static str],
    /// Verified `pack_streetwall_connectors` modular infill/arcade/alley connector IDs.
    pub preferred_connector_kits: &'static [&'static str],
    /// Verified `pack_urban_section_kit` curb/threshold/apron transition IDs.
    pub preferred_section_kits: &'static [&'static str],
    /// Verified overhead alley bridge/gate arch connector IDs (`pack_streetwall_connectors`).
    pub preferred_alley_bridges: &'static [&'static str],
}

/// Retrieve the V5-07 streetwall and frontage generation policy for `archetype`.
pub const fn streetwall_policy_for(archetype: DistrictArchetype) -> StreetwallDistrictPolicy {
    match archetype {
        DistrictArchetype::Market => StreetwallDistrictPolicy {
            archetype,
            default_tier: FrontageCoverageTier::CommercialMainStreet,
            min_frontage_coverage_01: V5_COMMERCIAL_FRONTAGE_COVERAGE_MIN,
            target_frontage_coverage_01: 0.92,
            max_unplanned_gap_m: V5_MAX_UNPLANNED_FRONTAGE_GAP_M,
            max_consecutive_identical: V5_MAX_CONSECUTIVE_IDENTICAL_FACADES,
            eave_height_range_m: [7.4, 13.8],
            preferred_eave_step_m: 0.85,
            planned_alley_width_range_m: [2.4, 3.8],
            planned_alley_cadence_m: 44.0,
            secondary_alley_depth_m: 10.5,
            require_corner_articulation: true,
            colonnade_ground_floor: true,
            preferred_main_buildings: &[
                "mc11_lower_town_arcaded_shophouse",
                "c7_town_housing_rowhouse_t2",
                "c8_shop_redbrick_hearth_bakery",
                "c5_prem_golden_crust_brick_oven_bakery",
                "c8_shop_hundred_herb_apothecary",
                "c5_prem_emerald_retort_alchemy_apothecarion",
                "c1_prem_bridgehead_stone_general_shop",
                "c1_prem_emeraldbough_silk_florist_pavilion",
                "c3_eb_bld_canopy_herb_tea_house",
                "c9_blp_glasshouse_tea_parlor",
            ],
            preferred_corner_buildings: &[
                "mc12_corner_inn_and_guildhouse",
                "c5_civ_vaulted_colonnade_arcade_market",
                "c1_prem_canal_hearth_two_story_tavern",
                "mc11_lower_town_arcaded_shophouse",
            ],
            preferred_connector_kits: &[
                "sw_conn_shopfront_bay_striped_awning",
                "sw_conn_shopfront_bay_arched_glass",
                "sw_conn_arcade_bay_limestone_3m",
                "sw_conn_stepped_gable_party_wall",
                "sw_conn_arcade_corner_pier_chamfer",
                "sw_conn_blind_infill_wall_niche",
            ],
            preferred_section_kits: &[
                "u_sec_arcade_plinth_gutter_apron",
                "u_sec_market_awning_anchor_socket",
                "u_sec_alley_threshold_step_drain",
                "u_sec_curb_guardstone_corner",
                "u_sec_planter_low_ashlar_hedgebox",
            ],
            preferred_alley_bridges: &[
                "sw_conn_alley_arch_bridge_single",
                "sw_conn_courtyard_gate_iron_arch",
            ],
        },
        DistrictArchetype::Harbor => StreetwallDistrictPolicy {
            archetype,
            default_tier: FrontageCoverageTier::CommercialMainStreet,
            min_frontage_coverage_01: V5_COMMERCIAL_FRONTAGE_COVERAGE_MIN,
            target_frontage_coverage_01: 0.90,
            max_unplanned_gap_m: V5_MAX_UNPLANNED_FRONTAGE_GAP_M,
            max_consecutive_identical: V5_MAX_CONSECUTIVE_IDENTICAL_FACADES,
            eave_height_range_m: [6.4, 11.4],
            preferred_eave_step_m: 0.75,
            planned_alley_width_range_m: [2.6, 4.0],
            planned_alley_cadence_m: 46.0,
            secondary_alley_depth_m: 10.0,
            require_corner_articulation: true,
            colonnade_ground_floor: false,
            preferred_main_buildings: &[
                "c3_gh_bld_coral_arcade_customs_house",
                "c3_gh_bld_shiprib_cantilever_sailor_inn",
                "c1_prem_greyharbor_teak_fish_warehouse",
                "c4_gh_bld_drydock_gantry_ropewalk_shed",
                "c1_prem_canal_hearth_two_story_tavern",
                "mc11_lower_town_arcaded_shophouse",
                "c7_town_housing_rowhouse_t2",
                "c6_homeland_harbor_shipwood_cot",
            ],
            preferred_corner_buildings: &[
                "c3_gh_bld_coral_arcade_customs_house",
                "c4_gh_bld_maritime_prize_auction_rotunda",
                "c3_gh_bld_shiprib_cantilever_sailor_inn",
                "mc12_corner_inn_and_guildhouse",
            ],
            preferred_connector_kits: &[
                "sw_conn_arcade_harbor_basalt_vault",
                "sw_conn_harbor_warehouse_loading_bay",
                "sw_conn_harbor_seawall_buttress_segment",
                "sw_conn_arcade_corner_pier_chamfer",
                "sw_conn_stepped_gable_party_wall",
            ],
            preferred_section_kits: &[
                "u_sec_harbor_mooring_bollard_heavy",
                "u_sec_harbor_iron_cleat_ring_block",
                "u_sec_alley_threshold_step_drain",
                "u_sec_curb_guardstone_corner",
            ],
            preferred_alley_bridges: &[
                "sw_conn_alley_timber_skybridge",
                "sw_conn_alley_arch_bridge_single",
            ],
        },
        DistrictArchetype::Guild => StreetwallDistrictPolicy {
            archetype,
            default_tier: FrontageCoverageTier::CommercialMainStreet,
            min_frontage_coverage_01: V5_COMMERCIAL_FRONTAGE_COVERAGE_MIN,
            target_frontage_coverage_01: 0.90,
            max_unplanned_gap_m: V5_MAX_UNPLANNED_FRONTAGE_GAP_M,
            max_consecutive_identical: V5_MAX_CONSECUTIVE_IDENTICAL_FACADES,
            eave_height_range_m: [7.0, 12.8],
            preferred_eave_step_m: 0.80,
            planned_alley_width_range_m: [2.4, 3.8],
            planned_alley_cadence_m: 42.0,
            secondary_alley_depth_m: 10.0,
            require_corner_articulation: true,
            colonnade_ground_floor: true,
            preferred_main_buildings: &[
                "c1_prem_copperanvil_blast_smithy_workshop",
                "c1_prem_mistfen_skylight_apothecary_lab",
                "c1_civic_brocade_silk_couture_atelier",
                "c1_civic_copperanvil_blast_mint_armory",
                "c3_ca_bld_stepped_gable_assay_guildhall",
                "c9_blp_reopened_hearth_smithy",
                "mc11_lower_town_arcaded_shophouse",
                "c7_town_housing_rowhouse_t2",
            ],
            preferred_corner_buildings: &[
                "mc12_corner_inn_and_guildhouse",
                "c3_ca_bld_stepped_gable_assay_guildhall",
                "c1_civic_copperanvil_blast_mint_armory",
                "mc11_lower_town_arcaded_shophouse",
            ],
            preferred_connector_kits: &[
                "sw_conn_shopfront_bay_artisan_shutter",
                "sw_conn_shopfront_bay_guild_counter",
                "sw_conn_arcade_timber_overhang_bay",
                "sw_conn_stepped_gable_party_wall",
                "sw_conn_blind_infill_wall_niche",
            ],
            preferred_section_kits: &[
                "u_sec_arcade_plinth_gutter_apron",
                "u_sec_alley_threshold_step_drain",
                "u_sec_wagon_wheel_rub_guard_iron",
                "u_sec_curb_guardstone_corner",
            ],
            preferred_alley_bridges: &[
                "sw_conn_alley_arch_bridge_single",
                "sw_conn_alley_timber_skybridge",
            ],
        },
        DistrictArchetype::InnerCity => StreetwallDistrictPolicy {
            archetype,
            default_tier: FrontageCoverageTier::GeneralUrban,
            min_frontage_coverage_01: V5_URBAN_FRONTAGE_COVERAGE_MIN,
            target_frontage_coverage_01: 0.88,
            max_unplanned_gap_m: V5_MAX_UNPLANNED_FRONTAGE_GAP_M,
            max_consecutive_identical: V5_MAX_CONSECUTIVE_IDENTICAL_FACADES,
            eave_height_range_m: [7.6, 13.6],
            preferred_eave_step_m: 0.85,
            planned_alley_width_range_m: [2.5, 4.0],
            planned_alley_cadence_m: 44.0,
            secondary_alley_depth_m: 11.0,
            require_corner_articulation: true,
            colonnade_ground_floor: true,
            preferred_main_buildings: &[
                "c3_ms_bld_griffin_chancery_manor",
                "c1_civic_master_luthier_music_conservatory",
                "c1_civic_emeraldbough_conservatory_herbarium",
                "c7_town_housing_rowhouse_t2",
                "mc11_lower_town_arcaded_shophouse",
                "c9_blp_fountain_atrium_courtyard",
                "c8_shop_redbrick_hearth_bakery",
                "c5_prem_emerald_retort_alchemy_apothecarion",
            ],
            preferred_corner_buildings: &[
                "mc12_corner_inn_and_guildhouse",
                "c5_civ_vaulted_colonnade_arcade_market",
                "c3_ms_bld_griffin_chancery_manor",
                "c1_civic_master_luthier_music_conservatory",
            ],
            preferred_connector_kits: &[
                "sw_conn_highcity_colonnade_link",
                "sw_conn_arcade_bay_limestone_3m",
                "sw_conn_corner_turret_plinth_cap",
                "sw_conn_stepped_gable_party_wall",
                "sw_conn_blind_infill_wall_niche",
            ],
            preferred_section_kits: &[
                "u_sec_curb_step_double_civic",
                "u_sec_arcade_plinth_gutter_apron",
                "u_sec_planter_low_ashlar_hedgebox",
                "u_sec_curb_bollard_iron_pair",
            ],
            preferred_alley_bridges: &[
                "sw_conn_courtyard_gate_iron_arch",
                "sw_conn_alley_arch_bridge_single",
            ],
        },
        DistrictArchetype::Citadel => StreetwallDistrictPolicy {
            archetype,
            default_tier: FrontageCoverageTier::GeneralUrban,
            min_frontage_coverage_01: V5_URBAN_FRONTAGE_COVERAGE_MIN,
            target_frontage_coverage_01: 0.84,
            max_unplanned_gap_m: V5_MAX_UNPLANNED_FRONTAGE_GAP_M,
            max_consecutive_identical: V5_MAX_CONSECUTIVE_IDENTICAL_FACADES,
            eave_height_range_m: [8.0, 14.5],
            preferred_eave_step_m: 0.90,
            planned_alley_width_range_m: [2.8, 4.2],
            planned_alley_cadence_m: 48.0,
            secondary_alley_depth_m: 11.0,
            require_corner_articulation: true,
            colonnade_ground_floor: true,
            preferred_main_buildings: &[
                "c1_civic_ironthorn_bastion_magistrate_ward",
                "c5_civ_bridgehead_customs_guardhouse",
                "c3_it_bld_crenellated_signal_watchhouse",
                "c3_ms_bld_griffin_chancery_manor",
                "c9_blp_renewed_stone_watchtower",
                "c9_blp_fountain_atrium_courtyard",
            ],
            preferred_corner_buildings: &[
                "c1_civic_ironthorn_bastion_magistrate_ward",
                "c9_blp_renewed_stone_watchtower",
                "c5_civ_bridgehead_customs_guardhouse",
            ],
            preferred_connector_kits: &[
                "sw_conn_highcity_colonnade_link",
                "sw_conn_highcity_grand_stair_landing",
                "sw_conn_corner_turret_plinth_cap",
                "sw_conn_blind_infill_wall_niche",
            ],
            preferred_section_kits: &[
                "u_sec_curb_step_double_civic",
                "u_sec_curb_bollard_iron_pair",
                "u_sec_street_notice_plinth_stone",
            ],
            preferred_alley_bridges: &[
                "sw_conn_courtyard_gate_iron_arch",
                "sw_conn_alley_arch_bridge_single",
            ],
        },
        DistrictArchetype::Village => StreetwallDistrictPolicy {
            archetype,
            default_tier: FrontageCoverageTier::GeneralUrban,
            min_frontage_coverage_01: V5_URBAN_FRONTAGE_COVERAGE_MIN,
            target_frontage_coverage_01: 0.80,
            max_unplanned_gap_m: V5_MAX_UNPLANNED_FRONTAGE_GAP_M,
            max_consecutive_identical: V5_MAX_CONSECUTIVE_IDENTICAL_FACADES,
            eave_height_range_m: [5.0, 9.2],
            preferred_eave_step_m: 0.65,
            planned_alley_width_range_m: [2.4, 4.0],
            planned_alley_cadence_m: 40.0,
            secondary_alley_depth_m: 9.0,
            require_corner_articulation: false,
            colonnade_ground_floor: false,
            preferred_main_buildings: &[
                "c7_town_housing_cottage_t1",
                "c1_prem_sunmeadow_walled_courtyard_cottage",
                "c6_homeland_human_postroad_stable",
                "c9_blp_reopened_hearth_smithy",
                "c9_blp_windmill_granary_estate",
                "c1_rural_crossroad_jettied_waystation_inn",
            ],
            preferred_corner_buildings: &[
                "c1_rural_crossroad_jettied_waystation_inn",
                "c1_prem_royal_road_coaching_inn_yard",
                "c7_town_housing_cottage_t1",
            ],
            preferred_connector_kits: &[
                "sw_conn_village_wattle_gate_connector",
                "sw_conn_village_low_dry_stone_wall",
                "sw_conn_sloped_entry_stoop_left",
                "sw_conn_sloped_entry_stoop_right",
            ],
            preferred_section_kits: &[
                "u_sec_verge_moss_cobble_transition",
                "u_sec_greenbelt_edging_timber_peg",
                "u_sec_road_edge_milestone_kerb",
            ],
            preferred_alley_bridges: &["sw_conn_village_wattle_gate_connector"],
        },
        DistrictArchetype::Outskirts => StreetwallDistrictPolicy {
            archetype,
            default_tier: FrontageCoverageTier::RuralOutskirts,
            min_frontage_coverage_01: 0.50,
            target_frontage_coverage_01: 0.65,
            max_unplanned_gap_m: 12.0,
            max_consecutive_identical: V5_MAX_CONSECUTIVE_IDENTICAL_FACADES,
            eave_height_range_m: [4.6, 8.6],
            preferred_eave_step_m: 0.60,
            planned_alley_width_range_m: [3.0, 5.0],
            planned_alley_cadence_m: 50.0,
            secondary_alley_depth_m: 8.0,
            require_corner_articulation: false,
            colonnade_ground_floor: false,
            preferred_main_buildings: &[
                "c1_prem_sunmeadow_walled_courtyard_cottage",
                "c6_homeland_human_postroad_stable",
                "c1_rural_orchard_cider_courtyard_homestead",
                "c10_frm_tool_thatch_shed",
                "c7_town_housing_cottage_t1",
            ],
            preferred_corner_buildings: &[
                "c1_rural_crossroad_jettied_waystation_inn",
                "c6_homeland_human_postroad_stable",
            ],
            preferred_connector_kits: &[
                "sw_conn_village_low_dry_stone_wall",
                "sw_conn_sloped_retaining_wall_stepped",
                "sw_conn_sloped_ramp_parapet_stone",
            ],
            preferred_section_kits: &[
                "u_sec_road_edge_milestone_kerb",
                "u_sec_verge_moss_cobble_transition",
            ],
            preferred_alley_bridges: &["sw_conn_village_wattle_gate_connector"],
        },
    }
}

// ---------------------------------------------------------------------------
// Multi-Biome (12 World Biomes) & Multi-Tier Settlement District Grammar Spine
// ---------------------------------------------------------------------------

#[inline]
const fn clamp_f64(value: f64, min_v: f64, max_v: f64) -> f64 {
    if value < min_v {
        min_v
    } else if value > max_v {
        max_v
    } else {
        value
    }
}

/// Canonical 12-biome architectural & cultural grammar taxonomy spanning all
/// macro atlas biomes (`MultiBiomeId`) and all 12 ecological sub-biomes.
#[derive(
    Clone, Copy, Debug, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize,
)]
#[serde(rename_all = "snake_case")]
pub enum WorldBiomeGrammar {
    TemperateMeadow,
    AncientForest,
    BirchGrove,
    MistfenMarsh,
    CoastalCliff,
    HighlandSteppe,
    HighlandLarch,
    AlpineSnow,
    DesertOasis,
    VolcanicAsh,
    MyceliumCavern,
    KarstDarkriver,
}

impl WorldBiomeGrammar {
    /// All 12 canonical world biomes in deterministic order.
    pub const ALL: [Self; 12] = [
        Self::TemperateMeadow,
        Self::AncientForest,
        Self::BirchGrove,
        Self::MistfenMarsh,
        Self::CoastalCliff,
        Self::HighlandSteppe,
        Self::HighlandLarch,
        Self::AlpineSnow,
        Self::DesertOasis,
        Self::VolcanicAsh,
        Self::MyceliumCavern,
        Self::KarstDarkriver,
    ];

    #[inline]
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::TemperateMeadow => "temperate_meadow",
            Self::AncientForest => "ancient_forest",
            Self::BirchGrove => "birch_grove",
            Self::MistfenMarsh => "mistfen_marsh",
            Self::CoastalCliff => "coastal_cliff",
            Self::HighlandSteppe => "highland_steppe",
            Self::HighlandLarch => "highland_larch",
            Self::AlpineSnow => "alpine_snow",
            Self::DesertOasis => "desert_oasis",
            Self::VolcanicAsh => "volcanic_ash",
            Self::MyceliumCavern => "mycelium_cavern",
            Self::KarstDarkriver => "karst_darkriver",
        }
    }

    /// 1-to-1 non-homogenizing mapping from the 8 atlas `MultiBiomeId` variants.
    #[inline]
    pub const fn from_multi_biome(biome: MultiBiomeId) -> Self {
        match biome {
            MultiBiomeId::WildflowerMeadow => Self::TemperateMeadow,
            MultiBiomeId::WhisperingForest => Self::AncientForest,
            MultiBiomeId::MarshFen => Self::MistfenMarsh,
            MultiBiomeId::CoastalBay => Self::CoastalCliff,
            MultiBiomeId::HighlandSteppe => Self::HighlandSteppe,
            MultiBiomeId::AlpineSnowpeak => Self::AlpineSnow,
            MultiBiomeId::TerracottaCanyon => Self::DesertOasis,
            MultiBiomeId::BasaltGorge => Self::VolcanicAsh,
        }
    }

    /// Parse any canonical biome ID, `MultiBiomeId`, 12 sub-biome ID, or regional alias.
    pub fn parse(raw: &str) -> Option<Self> {
        let key = raw.trim().to_ascii_lowercase();
        match key.as_str() {
            "temperate_meadow"
            | "wildflower_meadow"
            | "dawncrest_alluvial_farmland"
            | "emerald_meadow"
            | "temperate_woodland"
            | "alluvial"
            | "windward_meadows"
            | "eastmere_lowlands"
            | "meadow" => Some(Self::TemperateMeadow),

            "ancient_forest"
            | "ancient_dense_pinewood"
            | "whispering_forest"
            | "emerald_forest"
            | "pine_highland"
            | "forest" => Some(Self::AncientForest),

            "birch_grove" | "birch_sunlit_grove" | "silverwoods" | "eastmere_woods" => {
                Some(Self::BirchGrove)
            }

            "mistfen_marsh"
            | "marsh_fen"
            | "mistfen_willow_mire"
            | "mist_marsh"
            | "wetland"
            | "mistfen"
            | "marsh" => Some(Self::MistfenMarsh),

            "coastal_cliff"
            | "coastal_cliffs"
            | "coastal_bay"
            | "coastal_saltmarsh_harbor"
            | "maritime_coast"
            | "coastal_harbor"
            | "freeport_coast"
            | "coast"
            | "coastal" => Some(Self::CoastalCliff),

            "highland_steppe"
            | "steppe_windgrass_plateau"
            | "steppe_grassland"
            | "sunstone_steppe"
            | "wind_grassland"
            | "windscar_prairie"
            | "steppe" => Some(Self::HighlandSteppe),

            "highland_larch"
            | "highland_windswept_larch"
            | "white_horn_foothills"
            | "white_horn_range" => Some(Self::HighlandLarch),

            "alpine_snow"
            | "alpine_snowpeak"
            | "alpine_frost_ridge"
            | "alpine_highland"
            | "highland_alpine"
            | "snow_divide"
            | "tundra"
            | "alpine" => Some(Self::AlpineSnow),

            "desert_oasis"
            | "terracotta_canyon"
            | "amber_canyon_badlands"
            | "arid_desert"
            | "redsand_ridge"
            | "red_mesa"
            | "oasis"
            | "desert"
            | "canyon" => Some(Self::DesertOasis),

            "volcanic_ash"
            | "basalt_gorge"
            | "cinder_charred_thicket"
            | "volcanic_forge"
            | "volcanic_slag"
            | "volcanic_basalt"
            | "copper_uplands"
            | "ashlands"
            | "volcanic"
            | "basalt" => Some(Self::VolcanicAsh),

            "mycelium_cavern" | "underdark_mycelium_cavern" | "subterranean_delve" => {
                Some(Self::MyceliumCavern)
            }

            "karst_darkriver"
            | "deepwell_salt_karst_darkriver"
            | "deepwell_subterranean"
            | "deepwell" => Some(Self::KarstDarkriver),

            _ => None,
        }
    }

    /// Resolve any biome key string with a deterministic fallback to `TemperateMeadow`.
    pub fn from_biome_key(raw: &str) -> Self {
        Self::parse(raw).unwrap_or(Self::TemperateMeadow)
    }

    /// Derive a canonical biome grammar from an architectural style family tag.
    pub fn from_style_family(style_family: &str) -> Self {
        match style_family.trim() {
            "maritime_timber_stone" | "coastal_maritime" => Self::CoastalCliff,
            "sylvan_half_timber" | "sylvan_organic" => Self::AncientForest,
            "steppe_hearth_timber" | "sunstone_arcade" => Self::HighlandSteppe,
            "alpine_larch_masonry" | "alpine_slate" => Self::AlpineSnow,
            "canyon_adobe_terracotta" => Self::DesertOasis,
            "fenland_stilt_slate" => Self::MistfenMarsh,
            "basalt_forge_stone" | "volcanic_forge" => Self::VolcanicAsh,
            _ => Self::TemperateMeadow,
        }
    }

    #[inline]
    pub const fn is_non_temperate(self) -> bool {
        !matches!(self, Self::TemperateMeadow)
    }
}

impl fmt::Display for WorldBiomeGrammar {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        f.write_str(self.as_str())
    }
}

/// Biome-authentic material, palette, enclosure, and micro-climate architectural grammar.
#[derive(Clone, Copy, Debug, PartialEq, Serialize)]
pub struct BiomeCulturePalette {
    pub biome: WorldBiomeGrammar,
    pub biome_id: &'static str,
    pub palette_tag: &'static str,
    pub style_family: &'static str,
    pub wall_material_tag: &'static str,
    pub roof_material_tag: &'static str,
    pub paving_material_tag: &'static str,
    pub camp_perimeter_grammar: &'static str,
    pub fence_grammar_rural: &'static str,
    pub wall_grammar_town: &'static str,
    pub fortification_wall_grammar: &'static str,
    pub roof_pitch_class: &'static str,
    pub elevated_stilt_foundation: bool,
    pub climate_setback_bonus_m: f64,
    pub verge_ratio_offset: f64,
}

/// Retrieve the authoritative architectural material & enclosure palette for any of the 12 world biomes.
pub const fn biome_culture_palette(biome: WorldBiomeGrammar) -> BiomeCulturePalette {
    match biome {
        WorldBiomeGrammar::TemperateMeadow => BiomeCulturePalette {
            biome,
            biome_id: "temperate_meadow",
            palette_tag: "palette_temperate_meadow_oak_limestone",
            style_family: "meadow_rural_half_timber",
            wall_material_tag: "limewash_oak_wattle",
            roof_material_tag: "pitched_reed_clay_tile",
            paving_material_tag: "cobble_clover_verge",
            camp_perimeter_grammar: "oak_stake_palisade_ring",
            fence_grammar_rural: "split_rail_hawthorn_hedge",
            wall_grammar_town: "mortared_fieldstone_low_wall",
            fortification_wall_grammar: "dressed_limestone_curtain_wall",
            roof_pitch_class: "pitched_rain",
            elevated_stilt_foundation: false,
            climate_setback_bonus_m: 0.0,
            verge_ratio_offset: 0.0,
        },
        WorldBiomeGrammar::AncientForest => BiomeCulturePalette {
            biome,
            biome_id: "ancient_forest",
            palette_tag: "palette_ancient_forest_cedar_moss",
            style_family: "sylvan_half_timber",
            wall_material_tag: "moss_cedar_hewn_timber",
            roof_material_tag: "steep_cedar_bark_shake",
            paving_material_tag: "moss_flagstone_pine_corduroy",
            camp_perimeter_grammar: "woven_bramble_timber_ring",
            fence_grammar_rural: "woven_cedar_wattle_hurdle",
            wall_grammar_town: "moss_granite_timber_arcade_wall",
            fortification_wall_grammar: "timber_palisade_stone_bastion",
            roof_pitch_class: "steep_rain",
            elevated_stilt_foundation: false,
            climate_setback_bonus_m: 0.35,
            verge_ratio_offset: 0.03,
        },
        WorldBiomeGrammar::BirchGrove => BiomeCulturePalette {
            biome,
            biome_id: "birch_grove",
            palette_tag: "palette_birch_grove_pale_timber_thatch",
            style_family: "sylvan_half_timber",
            wall_material_tag: "pale_birch_plaster_frame",
            roof_material_tag: "golden_thatch_birch_shingle",
            paving_material_tag: "pale_gravel_leaf_stepping",
            camp_perimeter_grammar: "birch_pole_cord_ring",
            fence_grammar_rural: "peeled_birch_rail_fence",
            wall_grammar_town: "pale_sandstone_birch_parapet",
            fortification_wall_grammar: "ashlar_birch_gallery_curtain",
            roof_pitch_class: "pitched_rain",
            elevated_stilt_foundation: false,
            climate_setback_bonus_m: 0.20,
            verge_ratio_offset: 0.02,
        },
        WorldBiomeGrammar::MistfenMarsh => BiomeCulturePalette {
            biome,
            biome_id: "mistfen_marsh",
            palette_tag: "palette_mistfen_stilt_cypress_reed",
            style_family: "fenland_stilt_slate",
            wall_material_tag: "tarred_cypress_stilt_planking",
            roof_material_tag: "steep_bog_reed_slate_eave",
            paving_material_tag: "elevated_timber_duckboard",
            camp_perimeter_grammar: "driven_piling_reed_ring",
            fence_grammar_rural: "stilt_willow_wattle_barrier",
            wall_grammar_town: "piling_causeway_timber_wall",
            fortification_wall_grammar: "fenland_piling_bulwark_curtain",
            roof_pitch_class: "steep_rain",
            elevated_stilt_foundation: true,
            climate_setback_bonus_m: 0.50,
            verge_ratio_offset: 0.04,
        },
        WorldBiomeGrammar::CoastalCliff => BiomeCulturePalette {
            biome,
            biome_id: "coastal_cliff",
            palette_tag: "palette_coastal_cliff_saltstone_driftwood",
            style_family: "maritime_timber_stone",
            wall_material_tag: "salt_weathered_coral_ashlar",
            roof_material_tag: "weighted_slate_driftwood_hip",
            paving_material_tag: "sea_cobble_shell_flagstone",
            camp_perimeter_grammar: "driftwood_rope_windbreak_ring",
            fence_grammar_rural: "dry_saltstone_windwall",
            wall_grammar_town: "mortared_seastone_quay_parapet",
            fortification_wall_grammar: "coastal_cliff_seawall_bastion",
            roof_pitch_class: "low_wind",
            elevated_stilt_foundation: true,
            climate_setback_bonus_m: 0.30,
            verge_ratio_offset: 0.01,
        },
        WorldBiomeGrammar::HighlandSteppe => BiomeCulturePalette {
            biome,
            biome_id: "highland_steppe",
            palette_tag: "palette_steppe_sunstone_felt_hearth",
            style_family: "steppe_hearth_timber",
            wall_material_tag: "sunstone_rubble_timber_post",
            roof_material_tag: "low_sod_felt_timber_roof",
            paving_material_tag: "compacted_loess_sunstone_slab",
            camp_perimeter_grammar: "steppe_corral_post_ring",
            fence_grammar_rural: "steppe_corral_post_and_rail",
            wall_grammar_town: "sunstone_block_caravan_wall",
            fortification_wall_grammar: "sunstone_battered_rampart_wall",
            roof_pitch_class: "low_wind",
            elevated_stilt_foundation: false,
            climate_setback_bonus_m: 0.40,
            verge_ratio_offset: 0.02,
        },
        WorldBiomeGrammar::HighlandLarch => BiomeCulturePalette {
            biome,
            biome_id: "highland_larch",
            palette_tag: "palette_highland_larch_granite_shingle",
            style_family: "alpine_larch_masonry",
            wall_material_tag: "rough_granite_dark_larch",
            roof_material_tag: "heavy_larch_shingle_stone_weight",
            paving_material_tag: "split_granite_ridge_cobble",
            camp_perimeter_grammar: "larch_log_cairn_ring",
            fence_grammar_rural: "stacked_granite_larch_fence",
            wall_grammar_town: "granite_plinth_larch_wall",
            fortification_wall_grammar: "highland_granite_larch_curtain",
            roof_pitch_class: "steep_snow",
            elevated_stilt_foundation: false,
            climate_setback_bonus_m: 0.45,
            verge_ratio_offset: 0.01,
        },
        WorldBiomeGrammar::AlpineSnow => BiomeCulturePalette {
            biome,
            biome_id: "alpine_snow",
            palette_tag: "palette_alpine_snow_larch_slate",
            style_family: "alpine_larch_masonry",
            wall_material_tag: "frost_granite_interlock_larch",
            roof_material_tag: "steep_slate_snow_shed_gable",
            paving_material_tag: "heated_granite_frost_flagstone",
            camp_perimeter_grammar: "snow_berm_larch_crib_ring",
            fence_grammar_rural: "larch_snow_crib_dry_wall",
            wall_grammar_town: "frost_granite_timber_gallery_wall",
            fortification_wall_grammar: "alpine_timber_bastion_curtain",
            roof_pitch_class: "steep_snow",
            elevated_stilt_foundation: false,
            climate_setback_bonus_m: 0.65,
            verge_ratio_offset: 0.03,
        },
        WorldBiomeGrammar::DesertOasis => BiomeCulturePalette {
            biome,
            biome_id: "desert_oasis",
            palette_tag: "palette_desert_oasis_adobe_ochre",
            style_family: "canyon_adobe_terracotta",
            wall_material_tag: "sunbaked_ochre_adobe_mudbrick",
            roof_material_tag: "flat_terracotta_shade_parapet",
            paving_material_tag: "sandstone_oasis_courtyard_tile",
            camp_perimeter_grammar: "tethered_canvas_sandbag_ring",
            fence_grammar_rural: "low_adobe_mudbrick_courtyard_wall",
            wall_grammar_town: "ochre_adobe_caravan_arcade_wall",
            fortification_wall_grammar: "desert_rammed_earth_bastion_wall",
            roof_pitch_class: "flat_arid",
            elevated_stilt_foundation: false,
            climate_setback_bonus_m: -0.35,
            verge_ratio_offset: -0.03,
        },
        WorldBiomeGrammar::VolcanicAsh => BiomeCulturePalette {
            biome,
            biome_id: "volcanic_ash",
            palette_tag: "palette_volcanic_basalt_slag_iron",
            style_family: "basalt_forge_stone",
            wall_material_tag: "cast_basalt_slag_iron_brace",
            roof_material_tag: "iron_seam_basalt_ash_pitch",
            paving_material_tag: "hex_basalt_slag_sett",
            camp_perimeter_grammar: "slag_cairn_iron_chain_ring",
            fence_grammar_rural: "stacked_slag_basalt_berm",
            wall_grammar_town: "basalt_ashlar_foundry_wall",
            fortification_wall_grammar: "volcanic_basalt_iron_battlement",
            roof_pitch_class: "steep_ash",
            elevated_stilt_foundation: false,
            climate_setback_bonus_m: 0.55,
            verge_ratio_offset: -0.02,
        },
        WorldBiomeGrammar::MyceliumCavern => BiomeCulturePalette {
            biome,
            biome_id: "mycelium_cavern",
            palette_tag: "palette_mycelium_cavern_chitin_basalt",
            style_family: "basalt_forge_stone",
            wall_material_tag: "carved_cavern_shale_mycelium_rib",
            roof_material_tag: "vaulted_fungal_slate_cap",
            paving_material_tag: "phosphor_shale_causeway_slab",
            camp_perimeter_grammar: "fungal_rib_cairn_ring",
            fence_grammar_rural: "low_shale_spore_curb",
            wall_grammar_town: "carved_shale_cavern_arcade_wall",
            fortification_wall_grammar: "cavern_shale_gate_bastion",
            roof_pitch_class: "vaulted_cavern",
            elevated_stilt_foundation: false,
            climate_setback_bonus_m: -0.20,
            verge_ratio_offset: -0.02,
        },
        WorldBiomeGrammar::KarstDarkriver => BiomeCulturePalette {
            biome,
            biome_id: "karst_darkriver",
            palette_tag: "palette_karst_darkriver_saltstone_iron",
            style_family: "basalt_forge_stone",
            wall_material_tag: "cut_karst_limestone_iron_clamp",
            roof_material_tag: "pitched_karst_slab_drip_canopy",
            paving_material_tag: "drained_karst_step_causeway",
            camp_perimeter_grammar: "iron_stanchion_karst_ring",
            fence_grammar_rural: "karst_stone_iron_railing",
            wall_grammar_town: "karst_pier_floodgate_wall",
            fortification_wall_grammar: "karst_darkriver_bastion_curtain",
            roof_pitch_class: "vaulted_cavern",
            elevated_stilt_foundation: true,
            climate_setback_bonus_m: 0.25,
            verge_ratio_offset: 0.0,
        },
    }
}

/// Authoritative scale-calibrated, biome-authentic district grammar profile spanning all
/// streaming settlement tiers (`CampLair`, `Hamlet`, `Village`, `MarketTown`, `FortifiedTown`,
/// `CapitalDistrict`) and all 12 world biomes.
#[derive(Clone, Copy, Debug, PartialEq, Serialize)]
pub struct SettlementDistrictProfile {
    pub streaming_tier: SettlementScaleTier,
    pub archetype: DistrictArchetype,
    pub biome: WorldBiomeGrammar,
    pub biome_id: &'static str,
    pub biome_palette_tag: &'static str,
    pub style_family: &'static str,
    pub min_district_radius_m: f64,
    pub max_district_radius_m: f64,
    pub max_building_height_m: f64,
    pub max_stories: u8,
    pub road_grade: RoadGrade,
    pub road_width_m: f64,
    pub carriageway_width_m: f64,
    pub sidewalk_width_m: f64,
    pub front_setback_m: f64,
    pub verge_ratio: f64,
    pub enclosure_style: &'static str,
    pub enclosure_height_m: f64,
    pub wall_material_tag: &'static str,
    pub roof_material_tag: &'static str,
    pub paving_material_tag: &'static str,
    pub roof_pitch_class: &'static str,
    pub elevated_stilt_foundation: bool,
    pub colonnade_enclosure: bool,
    pub min_frontage_coverage_01: f64,
    pub exclusion_radius_m: f64,
    pub forbids_monumental_structures: bool,
    pub forbids_multi_story_mansions: bool,
}

/// O(1) pure `const` lookup of the authoritative [`SettlementDistrictProfile`] for any
/// `(streaming_tier, biome, archetype)` tuple.
pub const fn settlement_district_profile(
    streaming_tier: SettlementScaleTier,
    biome: WorldBiomeGrammar,
    archetype: DistrictArchetype,
) -> SettlementDistrictProfile {
    let palette = biome_culture_palette(biome);
    let (
        min_district_radius_m,
        max_district_radius_m,
        road_grade,
        carriageway_width_m,
        sidewalk_width_m,
        base_setback_m,
        base_verge_ratio,
        enclosure_style,
        enclosure_height_m,
        colonnade_enclosure,
        min_frontage_coverage_01,
        exclusion_radius_m,
        forbids_monumental_structures,
        forbids_multi_story_mansions,
    ) = match streaming_tier {
        SettlementScaleTier::CampLair => (
            22.0,
            44.0,
            RoadGrade::Trail,
            2.0,
            0.0,
            1.6,
            0.18,
            palette.camp_perimeter_grammar,
            1.80,
            false,
            0.25,
            120.0,
            true,
            true,
        ),
        SettlementScaleTier::Hamlet => (
            34.0,
            66.0,
            RoadGrade::Rural,
            3.0,
            0.6,
            2.4,
            0.24,
            palette.fence_grammar_rural,
            1.05,
            false,
            0.40,
            220.0,
            true,
            true,
        ),
        SettlementScaleTier::Village => (
            68.0,
            108.0,
            RoadGrade::Rural,
            3.6,
            0.9,
            2.8,
            0.26,
            palette.fence_grammar_rural,
            1.30,
            false,
            0.58,
            420.0,
            true,
            false,
        ),
        SettlementScaleTier::MarketTown => (
            115.0,
            185.0,
            RoadGrade::Commercial,
            4.2,
            1.4,
            2.2,
            0.20,
            palette.wall_grammar_town,
            2.20,
            matches!(
                archetype,
                DistrictArchetype::Market
                    | DistrictArchetype::Guild
                    | DistrictArchetype::InnerCity
                    | DistrictArchetype::Harbor
            ),
            0.78,
            620.0,
            true,
            false,
        ),
        SettlementScaleTier::FortifiedTown => (
            160.0,
            240.0,
            RoadGrade::Commercial,
            4.6,
            1.7,
            2.6,
            0.18,
            palette.fortification_wall_grammar,
            4.80,
            matches!(
                archetype,
                DistrictArchetype::Market
                    | DistrictArchetype::Guild
                    | DistrictArchetype::InnerCity
                    | DistrictArchetype::Citadel
            ),
            0.82,
            760.0,
            false,
            false,
        ),
        SettlementScaleTier::CapitalDistrict => (
            240.0,
            520.0,
            profile_for(archetype).road_grade,
            5.4,
            2.4,
            3.0,
            0.22,
            palette.fortification_wall_grammar,
            6.20,
            profile_for(archetype).colonnade_enclosure,
            streetwall_policy_for(archetype).min_frontage_coverage_01,
            1100.0,
            false,
            false,
        ),
    };

    SettlementDistrictProfile {
        streaming_tier,
        archetype,
        biome,
        biome_id: palette.biome_id,
        biome_palette_tag: palette.palette_tag,
        style_family: palette.style_family,
        min_district_radius_m,
        max_district_radius_m,
        max_building_height_m: streaming_tier.max_building_height_m(),
        max_stories: streaming_tier.max_stories(),
        road_grade,
        road_width_m: streaming_tier.road_width_m(),
        carriageway_width_m,
        sidewalk_width_m,
        front_setback_m: clamp_f64(base_setback_m + palette.climate_setback_bonus_m, 1.0, 5.0),
        verge_ratio: clamp_f64(base_verge_ratio + palette.verge_ratio_offset, 0.10, 0.40),
        enclosure_style,
        enclosure_height_m,
        wall_material_tag: palette.wall_material_tag,
        roof_material_tag: palette.roof_material_tag,
        paving_material_tag: palette.paving_material_tag,
        roof_pitch_class: palette.roof_pitch_class,
        elevated_stilt_foundation: palette.elevated_stilt_foundation,
        colonnade_enclosure,
        min_frontage_coverage_01,
        exclusion_radius_m,
        forbids_monumental_structures,
        forbids_multi_story_mansions,
    }
}

/// Resolve an authoritative [`SettlementDistrictProfile`] directly from string keys
/// (used by Godot `SeedSettlementNode` O(1) bridge helpers).
pub fn resolve_settlement_district_profile(
    tier_key: &str,
    biome_key: &str,
    archetype_key: &str,
) -> Option<SettlementDistrictProfile> {
    let tier = SettlementScaleTier::parse(tier_key)?;
    let biome = WorldBiomeGrammar::from_biome_key(biome_key);
    let archetype = if archetype_key.trim().is_empty() {
        tier.default_archetype()
    } else {
        archetype_for_district_key(archetype_key)
    };
    Some(settlement_district_profile(tier, biome, archetype))
}
