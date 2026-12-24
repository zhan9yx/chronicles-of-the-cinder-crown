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
