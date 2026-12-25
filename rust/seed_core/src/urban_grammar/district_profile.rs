//! District urban grammar profiles covering L01-L20 capital districts and procedural towns.
//!
//! Aligns Astra Master Blueprint §4.4 B/C street cross-sections, architectural streetwall heights,
//! focal landmark semantics, and WorldPool zone tags across all 7 district archetypes.

use serde::{Deserialize, Serialize};
use std::fmt;

use crate::relief::road_detail::RoadGrade;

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
