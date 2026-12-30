//! Frozen identities of the 5 capital cities and 9 anchored towns.
//!
//! Coordinates are never duplicated here: every fixed settlement resolves its center,
//! radius, elevation and biome from the atlas site with the same `site_id`. These tables
//! only add narrative topology expressed in the site's local polar frame (bearing in
//! degrees from world +X toward world +Z, radius as a fraction of the surveyed radius).

use serde::Serialize;

use super::{hash_str, hash_words, FacilityKind, ResourceKind};
use crate::urban_grammar::DistrictArchetype;

const SALT_LAYOUT_VARIANT: u64 = 0x5E77_1E00_0000_00A1;
const SALT_LAIR_VARIANT: u64 = 0x1A1B_0000_0000_00B2;

/// One fixed district. The core disc is `inner_frac == 0.0` and spans all bearings;
/// ring districts span from `start_deg` to the next ring district's `start_deg`.
#[derive(Clone, Copy, Debug)]
pub struct DistrictSpec {
    pub id: &'static str,
    pub archetype: DistrictArchetype,
    pub start_deg: f64,
    pub inner_frac: f64,
}

/// Fixed landmark or narrative building in the site's local polar frame.
#[derive(Clone, Copy, Debug)]
pub struct LandmarkSpec {
    pub id: &'static str,
    pub kind: &'static str,
    pub bearing_deg: f64,
    pub radius_frac: f64,
    pub narrative: bool,
}

/// Fixed quest anchor in the site's local polar frame.
#[derive(Clone, Copy, Debug)]
pub struct QuestAnchorSpec {
    pub id: &'static str,
    pub bearing_deg: f64,
    pub radius_frac: f64,
}

#[derive(Clone, Copy, Debug)]
pub struct CityBlueprint {
    pub site_id: &'static str,
    pub display_name: &'static str,
    pub identity: &'static str,
    pub region_biome: &'static str,
    pub faction_culture: &'static str,
    pub layout_variant_pool: &'static [&'static str],
    pub population: u32,
    pub districts: &'static [DistrictSpec],
    pub landmarks: &'static [LandmarkSpec],
    /// Atlas river ids crossing or skirting the city, or `"coast"` for open sea.
    pub waterways: &'static [&'static str],
    pub produces: &'static [ResourceKind],
}

/// Frozen functional identity of an anchored town.
#[derive(Clone, Copy, Debug, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize)]
#[serde(rename_all = "snake_case")]
pub enum TownIdentity {
    CaravanHub,
    SilverMining,
    HorseBreeding,
    Observatory,
    FenFishing,
    Forestry,
    HotSpringSmelting,
    PassMonastery,
    LakesideTrade,
}

impl TownIdentity {
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::CaravanHub => "caravan_hub",
            Self::SilverMining => "silver_mining",
            Self::HorseBreeding => "horse_breeding",
            Self::Observatory => "observatory",
            Self::FenFishing => "fen_fishing",
            Self::Forestry => "forestry",
            Self::HotSpringSmelting => "hot_spring_smelting",
            Self::PassMonastery => "pass_monastery",
            Self::LakesideTrade => "lakeside_trade",
        }
    }

    /// Signature facility that must exist for the identity to be playable.
    pub const fn signature_facility(self) -> FacilityKind {
        match self {
            Self::CaravanHub => FacilityKind::Caravanserai,
            Self::SilverMining => FacilityKind::Mine,
            Self::HorseBreeding => FacilityKind::Pasture,
            Self::Observatory => FacilityKind::Observatory,
            Self::FenFishing => FacilityKind::FishingDock,
            Self::Forestry => FacilityKind::Lumberyard,
            Self::HotSpringSmelting => FacilityKind::Smelter,
            Self::PassMonastery => FacilityKind::Monastery,
            Self::LakesideTrade => FacilityKind::Warehouse,
        }
    }

    pub const fn produces(self) -> &'static [ResourceKind] {
        match self {
            Self::CaravanHub => &[ResourceKind::Grain, ResourceKind::Salt],
            Self::SilverMining => &[ResourceKind::Ore, ResourceKind::Stone],
            Self::HorseBreeding => &[ResourceKind::Livestock, ResourceKind::Game],
            Self::Observatory => &[ResourceKind::Stone, ResourceKind::Herbs],
            Self::FenFishing => &[ResourceKind::Fish, ResourceKind::Peat],
            Self::Forestry => &[ResourceKind::Timber, ResourceKind::Game],
            Self::HotSpringSmelting => &[ResourceKind::Ore, ResourceKind::Salt],
            Self::PassMonastery => &[ResourceKind::Herbs, ResourceKind::Stone],
            Self::LakesideTrade => &[ResourceKind::Fish, ResourceKind::Timber],
        }
    }
}

/// Role of a settlement in the inter-settlement transport graph.
#[derive(Clone, Copy, Debug, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize)]
#[serde(rename_all = "snake_case")]
pub enum TransportRole {
    /// Capital: origin of two or more surveyed trunks.
    Hub,
    /// Town where two surveyed trunks meet.
    Junction,
    /// Interior stop on a single trunk.
    Waystation,
    /// Interior stop on an alpine pass trunk.
    PassStation,
    /// End of a surveyed trunk.
    Terminus,
    /// Procedural settlement reached by a spur or link corridor.
    Spur,
}

impl TransportRole {
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::Hub => "hub",
            Self::Junction => "junction",
            Self::Waystation => "waystation",
            Self::PassStation => "pass_station",
            Self::Terminus => "terminus",
            Self::Spur => "spur",
        }
    }
}

#[derive(Clone, Copy, Debug)]
pub struct TownBlueprint {
    pub site_id: &'static str,
    pub display_name: &'static str,
    pub identity: TownIdentity,
    pub region_biome: &'static str,
    pub faction_culture: &'static str,
    pub layout_variant_pool: &'static [&'static str],
    pub transport_role: TransportRole,
    pub population: u32,
    pub quest_anchors: &'static [QuestAnchorSpec],
}

/// Multi-dimensional settlement layout pool entry keyed by
/// `(scale_tier, region_biome, faction_culture)`, matching
/// `data/worldgen/settlement_layout_variants.v1.json`.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct SettlementLayoutPoolSpec {
    pub scale_tier: &'static str,
    pub region_biome: &'static str,
    pub faction_culture: &'static str,
    pub max_height_m_tenths: u16,
    pub max_stories: u8,
    pub layout_variant_pool: &'static [&'static str],
}

/// Hostile / monster / wild faction blueprint carrying multi-zone lair layout
/// variants matching `data/worldgen/monster_lair_templates.v1.json`.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct LairFactionBlueprint {
    pub lair_faction: &'static str,
    pub display_name: &'static str,
    pub danger_min: u8,
    pub danger_max: u8,
    pub primary_biomes: &'static [&'static str],
    pub layout_variant_pool: &'static [&'static str],
}

const fn ring(id: &'static str, archetype: DistrictArchetype, start_deg: f64) -> DistrictSpec {
    DistrictSpec {
        id,
        archetype,
        start_deg,
        inner_frac: 0.30,
    }
}

const fn core(id: &'static str, archetype: DistrictArchetype) -> DistrictSpec {
    DistrictSpec {
        id,
        archetype,
        start_deg: 0.0,
        inner_frac: 0.0,
    }
}

const fn mark(
    id: &'static str,
    kind: &'static str,
    bearing_deg: f64,
    radius_frac: f64,
    narrative: bool,
) -> LandmarkSpec {
    LandmarkSpec {
        id,
        kind,
        bearing_deg,
        radius_frac,
        narrative,
    }
}

const fn anchor(id: &'static str, bearing_deg: f64, radius_frac: f64) -> QuestAnchorSpec {
    QuestAnchorSpec {
        id,
        bearing_deg,
        radius_frac,
    }
}

use DistrictArchetype as A;

const CAPITALS: [CityBlueprint; 5] = [
    CityBlueprint {
        site_id: "pilot_port_hydro_megacity",
        display_name: "Greyharbor",
        identity: "port_hydro_megacity",
        region_biome: "maritime_coast",
        faction_culture: "maritime_guild",
        layout_variant_pool: &[
            "capital_district_maritime_coast_guild_stepped_terrace_duplex_c",
            "capital_district_maritime_coast_guild_canal_wharf_courtyard_d",
            "capital_district_maritime_coast_guild_grand_sanctuary_precinct",
            "fortified_town_maritime_coast_guild_u_court_rowhouse_a",
            "fortified_town_maritime_coast_guild_o_cloister_garden_b",
            "fortified_town_maritime_coast_guild_citadel_bailey_compound",
            "market_town_maritime_coast_guild_colonnaded_square",
            "market_town_maritime_coast_guild_dual_street_bazaar",
            "market_town_maritime_coast_guild_harbor_fishmarket_quay",
        ],
        population: 48_000,
        districts: &[
            core("acropolis_civic", A::Citadel),
            ring("harbor_bay", A::Harbor, 45.0),
            ring("port_market", A::Market, 135.0),
            ring("hydro_mill_gorge", A::Guild, 200.0),
            ring("inner_rampart", A::InnerCity, 255.0),
            ring("merchant_terrace", A::InnerCity, 310.0),
            ring("east_wharves", A::Harbor, 355.0),
        ],
        landmarks: &[
            mark("citadel_keep", "keep", 270.0, 0.08, true),
            mark("twin_bell_spires", "bell_tower", 225.0, 0.20, true),
            mark("sea_gate", "sea_gate", 90.0, 0.86, true),
            mark("ship_locks", "lock", 60.0, 0.72, false),
            mark("grand_stair_foot", "stair", 160.0, 0.48, true),
            mark("hydro_mill", "water_mill", 225.0, 0.62, true),
            mark("customs_arcade", "arcade", 140.0, 0.70, false),
        ],
        waterways: &["coast"],
        produces: &[ResourceKind::Fish, ResourceKind::Salt, ResourceKind::Grain],
    },
    CityBlueprint {
        site_id: "capital_morningstar_dawncrest",
        display_name: "Morningstar Dawncrest",
        identity: "grain_cathedral_city",
        region_biome: "sunstone_steppe",
        faction_culture: "sunstone_order",
        layout_variant_pool: &[
            "capital_district_sunstone_steppe_order_stepped_terrace_duplex_c",
            "capital_district_sunstone_steppe_order_canal_wharf_courtyard_d",
            "capital_district_sunstone_steppe_order_grand_sanctuary_precinct",
            "fortified_town_sunstone_steppe_order_u_court_rowhouse_a",
            "fortified_town_sunstone_steppe_order_o_cloister_garden_b",
            "fortified_town_sunstone_steppe_order_citadel_bailey_compound",
            "market_town_sunstone_steppe_order_colonnaded_square",
            "market_town_sunstone_steppe_order_dual_street_bazaar",
            "market_town_sunstone_steppe_order_craft_guild_court",
        ],
        population: 26_000,
        districts: &[
            core("dawn_cathedral_close", A::Citadel),
            ring("grain_exchange", A::Market, 0.0),
            ring("millers_row", A::Guild, 70.0),
            ring("dawnwater_quays", A::Harbor, 140.0),
            ring("sunrise_terrace", A::InnerCity, 210.0),
            ring("orchard_outskirts", A::Outskirts, 290.0),
        ],
        landmarks: &[
            mark("dawn_cathedral", "cathedral", 0.0, 0.05, true),
            mark("sunrise_gate", "city_gate", 200.0, 0.92, true),
            mark("grain_exchange_hall", "exchange", 20.0, 0.55, false),
            mark("clock_tower", "clock_tower", 250.0, 0.40, true),
            mark("dawnwater_bridge", "bridge", 150.0, 0.88, false),
        ],
        waterways: &["dawnwater"],
        produces: &[ResourceKind::Grain, ResourceKind::Livestock],
    },
    CityBlueprint {
        site_id: "capital_emeraldbough_whitebirch",
        display_name: "Emeraldbough Whitebirch",
        identity: "forest_canopy_city",
        region_biome: "temperate_woodland",
        faction_culture: "sylvan_conclave",
        layout_variant_pool: &[
            "capital_district_temperate_woodland_sylvan_stepped_terrace_duplex_c",
            "capital_district_temperate_woodland_sylvan_canal_wharf_courtyard_d",
            "capital_district_temperate_woodland_sylvan_grand_sanctuary_precinct",
            "fortified_town_temperate_woodland_sylvan_u_court_rowhouse_a",
            "fortified_town_temperate_woodland_sylvan_o_cloister_garden_b",
            "fortified_town_temperate_woodland_sylvan_citadel_bailey_compound",
            "market_town_temperate_woodland_sylvan_colonnaded_square",
            "market_town_temperate_woodland_sylvan_dual_street_bazaar",
            "market_town_temperate_woodland_sylvan_craft_guild_court",
        ],
        population: 22_000,
        districts: &[
            core("world_tree_court", A::Citadel),
            ring("canopy_market", A::Market, 30.0),
            ring("timber_guild_yards", A::Guild, 110.0),
            ring("moonwell_terrace", A::InnerCity, 190.0),
            ring("ranger_outskirts", A::Outskirts, 270.0),
        ],
        landmarks: &[
            mark("whitebirch_world_tree", "great_tree", 0.0, 0.0, true),
            mark("ranger_lodge", "lodge", 280.0, 0.72, true),
            mark("moon_well", "well_shrine", 200.0, 0.50, true),
            mark("timber_guildhall", "guildhall", 130.0, 0.60, false),
        ],
        waterways: &["dawnwater"],
        produces: &[ResourceKind::Timber, ResourceKind::Herbs, ResourceKind::Game],
    },
    CityBlueprint {
        site_id: "capital_copperanvil_ironvein",
        display_name: "Copperanvil Ironvein",
        identity: "forge_canyon_city",
        region_biome: "volcanic_forge",
        faction_culture: "volcanic_foundry",
        layout_variant_pool: &[
            "capital_district_volcanic_forge_foundry_stepped_terrace_duplex_c",
            "capital_district_volcanic_forge_foundry_canal_wharf_courtyard_d",
            "capital_district_volcanic_forge_foundry_grand_sanctuary_precinct",
            "fortified_town_volcanic_forge_foundry_u_court_rowhouse_a",
            "fortified_town_volcanic_forge_foundry_o_cloister_garden_b",
            "fortified_town_volcanic_forge_foundry_citadel_bailey_compound",
            "market_town_volcanic_forge_foundry_colonnaded_square",
            "market_town_volcanic_forge_foundry_dual_street_bazaar",
            "market_town_volcanic_forge_foundry_craft_guild_court",
        ],
        population: 30_000,
        districts: &[
            core("anvil_keep", A::Citadel),
            ring("assay_market", A::Market, 20.0),
            ring("great_forge_quarter", A::Guild, 100.0),
            ring("copper_run_wharf", A::Harbor, 160.0),
            ring("ironvein_terrace", A::InnerCity, 230.0),
            ring("slag_outskirts", A::Outskirts, 300.0),
        ],
        landmarks: &[
            mark("anvil_keep_tower", "keep", 0.0, 0.06, true),
            mark("great_forge", "forge", 120.0, 0.55, true),
            mark("ironvein_mine_gate", "mine_gate", 260.0, 0.85, true),
            mark("assay_hall", "exchange", 40.0, 0.50, false),
        ],
        waterways: &["copper_run"],
        produces: &[ResourceKind::Ore, ResourceKind::Stone],
    },
    CityBlueprint {
        site_id: "capital_ironthorn_frostgate",
        display_name: "Ironthorn Frostgate",
        identity: "alpine_fortress_city",
        region_biome: "alpine_highland",
        faction_culture: "alpine_warden",
        layout_variant_pool: &[
            "capital_district_alpine_highland_warden_stepped_terrace_duplex_c",
            "capital_district_alpine_highland_warden_canal_wharf_courtyard_d",
            "capital_district_alpine_highland_warden_grand_sanctuary_precinct",
            "fortified_town_alpine_highland_warden_u_court_rowhouse_a",
            "fortified_town_alpine_highland_warden_o_cloister_garden_b",
            "fortified_town_alpine_highland_warden_citadel_bailey_compound",
            "market_town_alpine_highland_warden_colonnaded_square",
            "market_town_alpine_highland_warden_dual_street_bazaar",
            "market_town_alpine_highland_warden_craft_guild_court",
        ],
        population: 18_000,
        districts: &[
            core("thorn_keep_ward", A::Citadel),
            ring("pass_market", A::Market, 60.0),
            ring("frost_forges", A::Guild, 150.0),
            ring("warden_terrace", A::InnerCity, 230.0),
            ring("glacier_outskirts", A::Outskirts, 310.0),
        ],
        landmarks: &[
            mark("thorn_keep", "keep", 0.0, 0.04, true),
            mark("frostgate_bastion", "bastion", 250.0, 0.90, true),
            mark("ice_cistern", "cistern", 160.0, 0.45, false),
            mark("pass_warden_hall", "hall", 70.0, 0.55, true),
        ],
        waterways: &[],
        produces: &[ResourceKind::Stone, ResourceKind::Ore, ResourceKind::Game],
    },
];

const TOWNS: [TownBlueprint; 9] = [
    TownBlueprint {
        site_id: "town_caravan_crossing",
        display_name: "Caravan Crossing",
        identity: TownIdentity::CaravanHub,
        region_biome: "temperate_woodland",
        faction_culture: "frontier_rural",
        layout_variant_pool: &[
            "village_temperate_woodland_frontier_riverside_mill_cluster",
            "village_temperate_woodland_frontier_crossroads_well_green",
            "village_temperate_woodland_frontier_walled_frontier_stockade",
            "market_town_temperate_woodland_frontier_colonnaded_square",
            "market_town_temperate_woodland_frontier_dual_street_bazaar",
            "market_town_temperate_woodland_frontier_craft_guild_court",
        ],
        transport_role: TransportRole::Waystation,
        population: 2_400,
        quest_anchors: &[
            anchor("caravan_master_yard", 10.0, 0.45),
            anchor("toll_gate", 180.0, 0.80),
            anchor("well_square", 0.0, 0.0),
        ],
    },
    TownBlueprint {
        site_id: "town_silver_claim",
        display_name: "Silver Claim",
        identity: TownIdentity::SilverMining,
        region_biome: "volcanic_forge",
        faction_culture: "volcanic_foundry",
        layout_variant_pool: &[
            "village_volcanic_forge_foundry_riverside_mill_cluster",
            "village_volcanic_forge_foundry_crossroads_well_green",
            "village_volcanic_forge_foundry_walled_frontier_stockade",
            "market_town_volcanic_forge_foundry_colonnaded_square",
            "market_town_volcanic_forge_foundry_dual_street_bazaar",
            "market_town_volcanic_forge_foundry_craft_guild_court",
        ],
        transport_role: TransportRole::Junction,
        population: 3_100,
        quest_anchors: &[
            anchor("claim_office", 0.0, 0.10),
            anchor("old_adit", 250.0, 0.78),
            anchor("assayer_bench", 120.0, 0.40),
        ],
    },
    TownBlueprint {
        site_id: "town_steppe",
        display_name: "Windscar Hold",
        identity: TownIdentity::HorseBreeding,
        region_biome: "sunstone_steppe",
        faction_culture: "sunstone_order",
        layout_variant_pool: &[
            "village_sunstone_steppe_order_riverside_mill_cluster",
            "village_sunstone_steppe_order_crossroads_well_green",
            "village_sunstone_steppe_order_walled_frontier_stockade",
            "market_town_sunstone_steppe_order_colonnaded_square",
            "market_town_sunstone_steppe_order_dual_street_bazaar",
            "market_town_sunstone_steppe_order_craft_guild_court",
        ],
        transport_role: TransportRole::Waystation,
        population: 1_800,
        quest_anchors: &[
            anchor("stud_corral", 300.0, 0.62),
            anchor("khan_yurt", 0.0, 0.08),
        ],
    },
    TownBlueprint {
        site_id: "town_observatory",
        display_name: "Starwatch",
        identity: TownIdentity::Observatory,
        region_biome: "alpine_highland",
        faction_culture: "alpine_warden",
        layout_variant_pool: &[
            "village_alpine_highland_warden_riverside_mill_cluster",
            "village_alpine_highland_warden_crossroads_well_green",
            "village_alpine_highland_warden_walled_frontier_stockade",
            "market_town_alpine_highland_warden_colonnaded_square",
            "market_town_alpine_highland_warden_dual_street_bazaar",
            "market_town_alpine_highland_warden_craft_guild_court",
        ],
        transport_role: TransportRole::PassStation,
        population: 1_200,
        quest_anchors: &[
            anchor("great_lens_dome", 270.0, 0.55),
            anchor("almanac_archive", 90.0, 0.30),
        ],
    },
    TownBlueprint {
        site_id: "town_mistfen",
        display_name: "Mistfen",
        identity: TownIdentity::FenFishing,
        region_biome: "mistfen_marsh",
        faction_culture: "frontier_rural",
        layout_variant_pool: &[
            "village_mistfen_marsh_rural_riverside_mill_cluster",
            "village_mistfen_marsh_rural_crossroads_well_green",
            "village_mistfen_marsh_rural_walled_frontier_stockade",
            "market_town_mistfen_marsh_rural_colonnaded_square",
            "market_town_mistfen_marsh_rural_dual_street_bazaar",
            "market_town_mistfen_marsh_rural_harbor_fishmarket_quay",
        ],
        transport_role: TransportRole::Junction,
        population: 2_100,
        quest_anchors: &[
            anchor("eel_weir", 120.0, 0.70),
            anchor("lantern_jetty", 60.0, 0.85),
            anchor("fen_witch_hut", 300.0, 0.75),
        ],
    },
    TownBlueprint {
        site_id: "town_oak_ring",
        display_name: "Oak Ring",
        identity: TownIdentity::Forestry,
        region_biome: "temperate_woodland",
        faction_culture: "sylvan_conclave",
        layout_variant_pool: &[
            "village_temperate_woodland_sylvan_riverside_mill_cluster",
            "village_temperate_woodland_sylvan_crossroads_well_green",
            "village_temperate_woodland_sylvan_walled_frontier_stockade",
            "market_town_temperate_woodland_sylvan_colonnaded_square",
            "market_town_temperate_woodland_sylvan_dual_street_bazaar",
            "market_town_temperate_woodland_sylvan_craft_guild_court",
        ],
        transport_role: TransportRole::Waystation,
        population: 1_900,
        quest_anchors: &[
            anchor("elder_oak_circle", 0.0, 0.0),
            anchor("sawpit_clearing", 210.0, 0.66),
        ],
    },
    TownBlueprint {
        site_id: "town_copper_springs",
        display_name: "Copper Springs",
        identity: TownIdentity::HotSpringSmelting,
        region_biome: "volcanic_forge",
        faction_culture: "volcanic_foundry",
        layout_variant_pool: &[
            "village_volcanic_forge_foundry_riverside_mill_cluster",
            "village_volcanic_forge_foundry_crossroads_well_green",
            "village_volcanic_forge_foundry_walled_frontier_stockade",
            "fortified_town_volcanic_forge_foundry_u_court_rowhouse_a",
            "fortified_town_volcanic_forge_foundry_o_cloister_garden_b",
            "fortified_town_volcanic_forge_foundry_citadel_bailey_compound",
        ],
        transport_role: TransportRole::Terminus,
        population: 2_300,
        quest_anchors: &[
            anchor("steam_baths", 100.0, 0.50),
            anchor("smelter_yard", 240.0, 0.60),
        ],
    },
    TownBlueprint {
        site_id: "town_white_horn",
        display_name: "White Horn",
        identity: TownIdentity::PassMonastery,
        region_biome: "alpine_highland",
        faction_culture: "alpine_warden",
        layout_variant_pool: &[
            "village_alpine_highland_warden_riverside_mill_cluster",
            "village_alpine_highland_warden_crossroads_well_green",
            "village_alpine_highland_warden_walled_frontier_stockade",
            "fortified_town_alpine_highland_warden_u_court_rowhouse_a",
            "fortified_town_alpine_highland_warden_o_cloister_garden_b",
            "fortified_town_alpine_highland_warden_citadel_bailey_compound",
        ],
        transport_role: TransportRole::Terminus,
        population: 1_100,
        quest_anchors: &[
            anchor("horn_monastery", 270.0, 0.50),
            anchor("summit_cairn", 300.0, 0.90),
        ],
    },
    TownBlueprint {
        site_id: "town_eastmere",
        display_name: "Eastmere",
        identity: TownIdentity::LakesideTrade,
        region_biome: "maritime_coast",
        faction_culture: "maritime_guild",
        layout_variant_pool: &[
            "village_maritime_coast_guild_riverside_mill_cluster",
            "village_maritime_coast_guild_crossroads_well_green",
            "village_maritime_coast_guild_walled_frontier_stockade",
            "market_town_maritime_coast_guild_colonnaded_square",
            "market_town_maritime_coast_guild_dual_street_bazaar",
            "market_town_maritime_coast_guild_harbor_fishmarket_quay",
        ],
        transport_role: TransportRole::Terminus,
        population: 2_600,
        quest_anchors: &[
            anchor("mere_harbor_master", 30.0, 0.70),
            anchor("lakeside_market_cross", 0.0, 0.12),
            anchor("drowned_chapel", 80.0, 0.92),
        ],
    },
];

/// The 5 frozen capital city blueprints, in atlas declaration order.
pub fn capital_blueprints() -> &'static [CityBlueprint; 5] {
    &CAPITALS
}

/// The 9 frozen anchored town blueprints, in atlas declaration order.
pub fn town_blueprints() -> &'static [TownBlueprint; 9] {
    &TOWNS
}

impl CityBlueprint {
    /// Resolve the district owning a local polar coordinate (`r_frac` in `[0, 1]`).
    pub fn district_at(&self, bearing_deg: f64, r_frac: f64) -> Option<&DistrictSpec> {
        if !(0.0..=1.0).contains(&r_frac) {
            return None;
        }
        let core = self.districts.iter().find(|d| d.inner_frac == 0.0)?;
        let rings: Vec<&DistrictSpec> = self.districts.iter().filter(|d| d.inner_frac > 0.0).collect();
        if rings.is_empty() || r_frac < rings[0].inner_frac {
            return Some(core);
        }
        let b = bearing_deg.rem_euclid(360.0);
        let mut owner = rings[rings.len() - 1];
        for ring in &rings {
            if b >= ring.start_deg {
                owner = ring;
            }
        }
        Some(owner)
    }

    /// Angular span `[start, end)` of a ring district (wrapping past 360).
    pub fn ring_span(&self, id: &str) -> Option<(f64, f64)> {
        let rings: Vec<&DistrictSpec> = self.districts.iter().filter(|d| d.inner_frac > 0.0).collect();
        let i = rings.iter().position(|d| d.id == id)?;
        let start = rings[i].start_deg;
        let next = rings[(i + 1) % rings.len()].start_deg;
        let end = if next > start { next } else { next + 360.0 };
        Some((start, end))
    }
}

const fn pool_spec(
    scale_tier: &'static str,
    region_biome: &'static str,
    faction_culture: &'static str,
    max_height_m_tenths: u16,
    max_stories: u8,
    layout_variant_pool: &'static [&'static str],
) -> SettlementLayoutPoolSpec {
    SettlementLayoutPoolSpec {
        scale_tier,
        region_biome,
        faction_culture,
        max_height_m_tenths,
        max_stories,
        layout_variant_pool,
    }
}

/// Complete 48-cell `(6 scale_tiers x 8 regional/cultural tracks)` settlement layout
/// pool catalog totaling 168 distinct concrete variants synchronized with
/// `data/worldgen/settlement_layout_variants.v1.json`.
const SETTLEMENT_LAYOUT_POOLS: [SettlementLayoutPoolSpec; 48] = [
    // --- solo_outpost_shrine (<= 8.5m, 1 story) ---
    pool_spec("solo_outpost_shrine", "maritime_coast", "maritime_guild", 85, 1, &[
        "solo_outpost_shrine_maritime_coast_guild_roadside_shrine_enclosure",
        "solo_outpost_shrine_maritime_coast_guild_waystation_relay_pavilion",
        "solo_outpost_shrine_maritime_coast_guild_overlook_cairn_sanctum",
    ]),
    pool_spec("solo_outpost_shrine", "sunstone_steppe", "sunstone_order", 85, 1, &[
        "solo_outpost_shrine_sunstone_steppe_order_roadside_shrine_enclosure",
        "solo_outpost_shrine_sunstone_steppe_order_waystation_relay_pavilion",
        "solo_outpost_shrine_sunstone_steppe_order_overlook_cairn_sanctum",
    ]),
    pool_spec("solo_outpost_shrine", "temperate_woodland", "sylvan_conclave", 85, 1, &[
        "solo_outpost_shrine_temperate_woodland_sylvan_roadside_shrine_enclosure",
        "solo_outpost_shrine_temperate_woodland_sylvan_waystation_relay_pavilion",
        "solo_outpost_shrine_temperate_woodland_sylvan_overlook_cairn_sanctum",
    ]),
    pool_spec("solo_outpost_shrine", "volcanic_forge", "volcanic_foundry", 85, 1, &[
        "solo_outpost_shrine_volcanic_forge_foundry_roadside_shrine_enclosure",
        "solo_outpost_shrine_volcanic_forge_foundry_waystation_relay_pavilion",
        "solo_outpost_shrine_volcanic_forge_foundry_overlook_cairn_sanctum",
    ]),
    pool_spec("solo_outpost_shrine", "alpine_highland", "alpine_warden", 85, 1, &[
        "solo_outpost_shrine_alpine_highland_warden_roadside_shrine_enclosure",
        "solo_outpost_shrine_alpine_highland_warden_waystation_relay_pavilion",
        "solo_outpost_shrine_alpine_highland_warden_overlook_cairn_sanctum",
    ]),
    pool_spec("solo_outpost_shrine", "temperate_woodland", "frontier_rural", 85, 1, &[
        "solo_outpost_shrine_temperate_woodland_frontier_roadside_shrine_enclosure",
        "solo_outpost_shrine_temperate_woodland_frontier_waystation_relay_pavilion",
        "solo_outpost_shrine_temperate_woodland_frontier_overlook_cairn_sanctum",
    ]),
    pool_spec("solo_outpost_shrine", "mistfen_marsh", "frontier_rural", 85, 1, &[
        "solo_outpost_shrine_mistfen_marsh_rural_roadside_shrine_enclosure",
        "solo_outpost_shrine_mistfen_marsh_rural_waystation_relay_pavilion",
        "solo_outpost_shrine_mistfen_marsh_rural_overlook_cairn_sanctum",
    ]),
    pool_spec("solo_outpost_shrine", "subterranean_delve", "volcanic_foundry", 85, 1, &[
        "solo_outpost_shrine_subterranean_delve_foundry_roadside_shrine_enclosure",
        "solo_outpost_shrine_subterranean_delve_foundry_waystation_relay_pavilion",
        "solo_outpost_shrine_subterranean_delve_foundry_overlook_cairn_sanctum",
    ]),
    // --- hamlet (<= 8.5m, 1 story) ---
    pool_spec("hamlet", "maritime_coast", "maritime_guild", 85, 1, &[
        "hamlet_maritime_coast_guild_linear_postroad_ribbon",
        "hamlet_maritime_coast_guild_forked_crossroads_green",
        "hamlet_maritime_coast_guild_terraced_hillside_farmstead",
    ]),
    pool_spec("hamlet", "sunstone_steppe", "sunstone_order", 85, 1, &[
        "hamlet_sunstone_steppe_order_linear_postroad_ribbon",
        "hamlet_sunstone_steppe_order_forked_crossroads_green",
        "hamlet_sunstone_steppe_order_terraced_hillside_farmstead",
    ]),
    pool_spec("hamlet", "temperate_woodland", "sylvan_conclave", 85, 1, &[
        "hamlet_temperate_woodland_sylvan_linear_postroad_ribbon",
        "hamlet_temperate_woodland_sylvan_forked_crossroads_green",
        "hamlet_temperate_woodland_sylvan_terraced_hillside_farmstead",
    ]),
    pool_spec("hamlet", "volcanic_forge", "volcanic_foundry", 85, 1, &[
        "hamlet_volcanic_forge_foundry_linear_postroad_ribbon",
        "hamlet_volcanic_forge_foundry_forked_crossroads_green",
        "hamlet_volcanic_forge_foundry_terraced_hillside_farmstead",
    ]),
    pool_spec("hamlet", "alpine_highland", "alpine_warden", 85, 1, &[
        "hamlet_alpine_highland_warden_linear_postroad_ribbon",
        "hamlet_alpine_highland_warden_forked_crossroads_green",
        "hamlet_alpine_highland_warden_terraced_hillside_farmstead",
    ]),
    pool_spec("hamlet", "temperate_woodland", "frontier_rural", 85, 1, &[
        "hamlet_temperate_woodland_frontier_linear_postroad_ribbon",
        "hamlet_temperate_woodland_frontier_forked_crossroads_green",
        "hamlet_temperate_woodland_frontier_terraced_hillside_farmstead",
    ]),
    pool_spec("hamlet", "mistfen_marsh", "frontier_rural", 85, 1, &[
        "hamlet_mistfen_marsh_rural_linear_postroad_ribbon",
        "hamlet_mistfen_marsh_rural_forked_crossroads_green",
        "hamlet_mistfen_marsh_rural_terraced_hillside_farmstead",
    ]),
    pool_spec("hamlet", "subterranean_delve", "volcanic_foundry", 85, 1, &[
        "hamlet_subterranean_delve_foundry_linear_postroad_ribbon",
        "hamlet_subterranean_delve_foundry_forked_crossroads_green",
        "hamlet_subterranean_delve_foundry_terraced_hillside_farmstead",
    ]),
    // --- village (<= 10.5m, 2 stories) ---
    pool_spec("village", "maritime_coast", "maritime_guild", 105, 2, &[
        "village_maritime_coast_guild_riverside_mill_cluster",
        "village_maritime_coast_guild_crossroads_well_green",
        "village_maritime_coast_guild_walled_frontier_stockade",
    ]),
    pool_spec("village", "sunstone_steppe", "sunstone_order", 105, 2, &[
        "village_sunstone_steppe_order_riverside_mill_cluster",
        "village_sunstone_steppe_order_crossroads_well_green",
        "village_sunstone_steppe_order_walled_frontier_stockade",
        "village_sunstone_steppe_order_oasis_caravan_laager",
    ]),
    pool_spec("village", "temperate_woodland", "sylvan_conclave", 105, 2, &[
        "village_temperate_woodland_sylvan_riverside_mill_cluster",
        "village_temperate_woodland_sylvan_crossroads_well_green",
        "village_temperate_woodland_sylvan_walled_frontier_stockade",
        "village_temperate_woodland_sylvan_canopy_amphitheater_glade",
    ]),
    pool_spec("village", "volcanic_forge", "volcanic_foundry", 105, 2, &[
        "village_volcanic_forge_foundry_riverside_mill_cluster",
        "village_volcanic_forge_foundry_crossroads_well_green",
        "village_volcanic_forge_foundry_walled_frontier_stockade",
        "village_volcanic_forge_foundry_slag_terrace_spur",
    ]),
    pool_spec("village", "alpine_highland", "alpine_warden", 105, 2, &[
        "village_alpine_highland_warden_riverside_mill_cluster",
        "village_alpine_highland_warden_crossroads_well_green",
        "village_alpine_highland_warden_walled_frontier_stockade",
        "village_alpine_highland_warden_switchback_hearth_hamlet",
    ]),
    pool_spec("village", "temperate_woodland", "frontier_rural", 105, 2, &[
        "village_temperate_woodland_frontier_riverside_mill_cluster",
        "village_temperate_woodland_frontier_crossroads_well_green",
        "village_temperate_woodland_frontier_walled_frontier_stockade",
    ]),
    pool_spec("village", "mistfen_marsh", "frontier_rural", 105, 2, &[
        "village_mistfen_marsh_rural_riverside_mill_cluster",
        "village_mistfen_marsh_rural_crossroads_well_green",
        "village_mistfen_marsh_rural_walled_frontier_stockade",
        "village_mistfen_marsh_rural_reed_channel_stilt_row",
    ]),
    pool_spec("village", "subterranean_delve", "volcanic_foundry", 105, 2, &[
        "village_subterranean_delve_foundry_riverside_mill_cluster",
        "village_subterranean_delve_foundry_crossroads_well_green",
        "village_subterranean_delve_foundry_walled_frontier_stockade",
        "village_subterranean_delve_foundry_geode_switch_terrace",
    ]),
    // --- market_town (<= 12.5m, 2 stories) ---
    pool_spec("market_town", "maritime_coast", "maritime_guild", 125, 2, &[
        "market_town_maritime_coast_guild_colonnaded_square",
        "market_town_maritime_coast_guild_dual_street_bazaar",
        "market_town_maritime_coast_guild_harbor_fishmarket_quay",
    ]),
    pool_spec("market_town", "sunstone_steppe", "sunstone_order", 125, 2, &[
        "market_town_sunstone_steppe_order_colonnaded_square",
        "market_town_sunstone_steppe_order_dual_street_bazaar",
        "market_town_sunstone_steppe_order_craft_guild_court",
        "market_town_sunstone_steppe_order_canyon_caravan_caravanserai",
    ]),
    pool_spec("market_town", "temperate_woodland", "sylvan_conclave", 125, 2, &[
        "market_town_temperate_woodland_sylvan_colonnaded_square",
        "market_town_temperate_woodland_sylvan_dual_street_bazaar",
        "market_town_temperate_woodland_sylvan_craft_guild_court",
        "market_town_temperate_woodland_sylvan_bough_bridge_lantern_fair",
    ]),
    pool_spec("market_town", "volcanic_forge", "volcanic_foundry", 125, 2, &[
        "market_town_volcanic_forge_foundry_colonnaded_square",
        "market_town_volcanic_forge_foundry_dual_street_bazaar",
        "market_town_volcanic_forge_foundry_craft_guild_court",
        "market_town_volcanic_forge_foundry_terraced_forge_bridge_market",
    ]),
    pool_spec("market_town", "alpine_highland", "alpine_warden", 125, 2, &[
        "market_town_alpine_highland_warden_colonnaded_square",
        "market_town_alpine_highland_warden_dual_street_bazaar",
        "market_town_alpine_highland_warden_craft_guild_court",
        "market_town_alpine_highland_warden_switchback_timber_exchange",
    ]),
    pool_spec("market_town", "temperate_woodland", "frontier_rural", 125, 2, &[
        "market_town_temperate_woodland_frontier_colonnaded_square",
        "market_town_temperate_woodland_frontier_dual_street_bazaar",
        "market_town_temperate_woodland_frontier_craft_guild_court",
    ]),
    pool_spec("market_town", "mistfen_marsh", "frontier_rural", 125, 2, &[
        "market_town_mistfen_marsh_rural_colonnaded_square",
        "market_town_mistfen_marsh_rural_dual_street_bazaar",
        "market_town_mistfen_marsh_rural_harbor_fishmarket_quay",
        "market_town_mistfen_marsh_rural_raised_fen_boardwalk_trade_wharf",
    ]),
    pool_spec("market_town", "subterranean_delve", "volcanic_foundry", 125, 2, &[
        "market_town_subterranean_delve_foundry_colonnaded_square",
        "market_town_subterranean_delve_foundry_dual_street_bazaar",
        "market_town_subterranean_delve_foundry_craft_guild_court",
        "market_town_subterranean_delve_foundry_underdark_fungal_bridge_bazaar",
    ]),
    // --- fortified_town (<= 15.0m, 3 stories) ---
    pool_spec("fortified_town", "maritime_coast", "maritime_guild", 150, 3, &[
        "fortified_town_maritime_coast_guild_u_court_rowhouse_a",
        "fortified_town_maritime_coast_guild_o_cloister_garden_b",
        "fortified_town_maritime_coast_guild_citadel_bailey_compound",
    ]),
    pool_spec("fortified_town", "sunstone_steppe", "sunstone_order", 150, 3, &[
        "fortified_town_sunstone_steppe_order_u_court_rowhouse_a",
        "fortified_town_sunstone_steppe_order_o_cloister_garden_b",
        "fortified_town_sunstone_steppe_order_citadel_bailey_compound",
        "fortified_town_sunstone_steppe_order_canyon_relay_bastion_court",
    ]),
    pool_spec("fortified_town", "temperate_woodland", "sylvan_conclave", 150, 3, &[
        "fortified_town_temperate_woodland_sylvan_u_court_rowhouse_a",
        "fortified_town_temperate_woodland_sylvan_o_cloister_garden_b",
        "fortified_town_temperate_woodland_sylvan_citadel_bailey_compound",
        "fortified_town_temperate_woodland_sylvan_canopy_watch_rampart_ring",
    ]),
    pool_spec("fortified_town", "volcanic_forge", "volcanic_foundry", 150, 3, &[
        "fortified_town_volcanic_forge_foundry_u_court_rowhouse_a",
        "fortified_town_volcanic_forge_foundry_o_cloister_garden_b",
        "fortified_town_volcanic_forge_foundry_citadel_bailey_compound",
        "fortified_town_volcanic_forge_foundry_twin_causeway_foundry_keep",
    ]),
    pool_spec("fortified_town", "alpine_highland", "alpine_warden", 150, 3, &[
        "fortified_town_alpine_highland_warden_u_court_rowhouse_a",
        "fortified_town_alpine_highland_warden_o_cloister_garden_b",
        "fortified_town_alpine_highland_warden_citadel_bailey_compound",
        "fortified_town_alpine_highland_warden_glacial_gatehouse_muster_court",
    ]),
    pool_spec("fortified_town", "temperate_woodland", "frontier_rural", 150, 3, &[
        "fortified_town_temperate_woodland_frontier_u_court_rowhouse_a",
        "fortified_town_temperate_woodland_frontier_o_cloister_garden_b",
        "fortified_town_temperate_woodland_frontier_citadel_bailey_compound",
    ]),
    pool_spec("fortified_town", "mistfen_marsh", "frontier_rural", 150, 3, &[
        "fortified_town_mistfen_marsh_rural_u_court_rowhouse_a",
        "fortified_town_mistfen_marsh_rural_o_cloister_garden_b",
        "fortified_town_mistfen_marsh_rural_citadel_bailey_compound",
        "fortified_town_mistfen_marsh_rural_wetland_beacon_causeway_bailey",
    ]),
    pool_spec("fortified_town", "subterranean_delve", "volcanic_foundry", 150, 3, &[
        "fortified_town_subterranean_delve_foundry_u_court_rowhouse_a",
        "fortified_town_subterranean_delve_foundry_o_cloister_garden_b",
        "fortified_town_subterranean_delve_foundry_citadel_bailey_compound",
        "fortified_town_subterranean_delve_foundry_crystal_ward_chasm_gate",
    ]),
    // --- capital_district (<= 48.0m, 5 stories) ---
    pool_spec("capital_district", "maritime_coast", "maritime_guild", 480, 5, &[
        "capital_district_maritime_coast_guild_stepped_terrace_duplex_c",
        "capital_district_maritime_coast_guild_canal_wharf_courtyard_d",
        "capital_district_maritime_coast_guild_grand_sanctuary_precinct",
    ]),
    pool_spec("capital_district", "sunstone_steppe", "sunstone_order", 480, 5, &[
        "capital_district_sunstone_steppe_order_stepped_terrace_duplex_c",
        "capital_district_sunstone_steppe_order_canal_wharf_courtyard_d",
        "capital_district_sunstone_steppe_order_grand_sanctuary_precinct",
        "capital_district_sunstone_steppe_order_stepped_colonnade_bazaar_forum",
    ]),
    pool_spec("capital_district", "temperate_woodland", "sylvan_conclave", 480, 5, &[
        "capital_district_temperate_woodland_sylvan_stepped_terrace_duplex_c",
        "capital_district_temperate_woodland_sylvan_canal_wharf_courtyard_d",
        "capital_district_temperate_woodland_sylvan_grand_sanctuary_precinct",
        "capital_district_temperate_woodland_sylvan_rootwoven_conclave_terrace",
    ]),
    pool_spec("capital_district", "volcanic_forge", "volcanic_foundry", 480, 5, &[
        "capital_district_volcanic_forge_foundry_stepped_terrace_duplex_c",
        "capital_district_volcanic_forge_foundry_canal_wharf_courtyard_d",
        "capital_district_volcanic_forge_foundry_grand_sanctuary_precinct",
        "capital_district_volcanic_forge_foundry_iron_viaduct_foundry_forum",
    ]),
    pool_spec("capital_district", "alpine_highland", "alpine_warden", 480, 5, &[
        "capital_district_alpine_highland_warden_stepped_terrace_duplex_c",
        "capital_district_alpine_highland_warden_canal_wharf_courtyard_d",
        "capital_district_alpine_highland_warden_grand_sanctuary_precinct",
        "capital_district_alpine_highland_warden_ironthorn_citadel_rampart_plaza",
    ]),
    pool_spec("capital_district", "temperate_woodland", "frontier_rural", 480, 5, &[
        "capital_district_temperate_woodland_frontier_stepped_terrace_duplex_c",
        "capital_district_temperate_woodland_frontier_canal_wharf_courtyard_d",
        "capital_district_temperate_woodland_frontier_grand_sanctuary_precinct",
    ]),
    pool_spec("capital_district", "mistfen_marsh", "frontier_rural", 480, 5, &[
        "capital_district_mistfen_marsh_rural_stepped_terrace_duplex_c",
        "capital_district_mistfen_marsh_rural_canal_wharf_courtyard_d",
        "capital_district_mistfen_marsh_rural_grand_sanctuary_precinct",
        "capital_district_mistfen_marsh_rural_wetland_conservatory_canal_ward",
    ]),
    pool_spec("capital_district", "subterranean_delve", "volcanic_foundry", 480, 5, &[
        "capital_district_subterranean_delve_foundry_stepped_terrace_duplex_c",
        "capital_district_subterranean_delve_foundry_canal_wharf_courtyard_d",
        "capital_district_subterranean_delve_foundry_grand_sanctuary_precinct",
        "capital_district_subterranean_delve_foundry_abyss_vault_bridge_sanctum",
    ]),
];

/// Complete 9 hostile / monster / wild faction blueprints totaling 36 multi-zone
/// lair layouts synchronized with `data/worldgen/monster_lair_templates.v1.json`.
const LAIR_FACTIONS: [LairFactionBlueprint; 9] = [
    LairFactionBlueprint {
        lair_faction: "goblin_warren_camp",
        display_name: "Goblin Warren Camp",
        danger_min: 1,
        danger_max: 2,
        primary_biomes: &["temperate_woodland", "sunstone_steppe", "volcanic_forge"],
        layout_variant_pool: &[
            "goblin_warren_scavenger_scrap_ring",
            "goblin_warren_cave_mouth_palisade",
            "goblin_warren_roadside_toll_ambush",
            "goblin_warren_ridge_ambush_culvert",
        ],
    },
    LairFactionBlueprint {
        lair_faction: "orc_warband_fort",
        display_name: "Orc Warband Fort",
        danger_min: 3,
        danger_max: 4,
        primary_biomes: &["sunstone_steppe", "alpine_highland", "volcanic_forge"],
        layout_variant_pool: &[
            "orc_warband_spiked_longhouse_bailey",
            "orc_warband_war_pit_arena_ring",
            "orc_warband_canyon_blockade",
            "orc_warband_siege_stockade_yard",
        ],
    },
    LairFactionBlueprint {
        lair_faction: "bandit_hideout",
        display_name: "Bandit Hideout",
        danger_min: 2,
        danger_max: 3,
        primary_biomes: &["temperate_woodland", "sunstone_steppe", "alpine_highland", "maritime_coast"],
        layout_variant_pool: &[
            "bandit_hideout_ruined_tower_camp",
            "bandit_hideout_forest_supply_wagon_clearing",
            "bandit_hideout_cliffside_watchpost",
            "bandit_hideout_smuggler_culvert_toll",
        ],
    },
    LairFactionBlueprint {
        lair_faction: "kobold_mine_burrow",
        display_name: "Kobold Mine Burrow",
        danger_min: 2,
        danger_max: 3,
        primary_biomes: &["volcanic_forge", "subterranean_delve", "sunstone_steppe"],
        layout_variant_pool: &[
            "kobold_mine_timbered_shafthead_camp",
            "kobold_mine_ore_cart_rail_warren",
            "kobold_mine_geode_hoard_adit",
            "kobold_mine_catwalk_trap_shaft",
        ],
    },
    LairFactionBlueprint {
        lair_faction: "lizardfolk_marsh_camp",
        display_name: "Lizardfolk Marsh Camp",
        danger_min: 2,
        danger_max: 3,
        primary_biomes: &["mistfen_marsh", "maritime_coast"],
        layout_variant_pool: &[
            "lizardfolk_marsh_stilt_hut_reed_ring",
            "lizardfolk_marsh_sunken_stone_totem_island",
            "lizardfolk_marsh_dugout_smokehouse_jetty",
            "lizardfolk_marsh_tidal_altar_shoal",
        ],
    },
    LairFactionBlueprint {
        lair_faction: "spider_webbed_hollow",
        display_name: "Spider Webbed Hollow",
        danger_min: 2,
        danger_max: 3,
        primary_biomes: &["temperate_woodland", "mistfen_marsh", "subterranean_delve"],
        layout_variant_pool: &[
            "spider_webbed_forest_canopy_snare_glade",
            "spider_webbed_ruined_arch_cocoon_den",
            "spider_webbed_fungal_cavern_brood_hollow",
            "spider_webbed_fissure_vent_brood",
        ],
    },
    LairFactionBlueprint {
        lair_faction: "undead_crypt_barrow",
        display_name: "Undead Crypt Barrow",
        danger_min: 3,
        danger_max: 4,
        primary_biomes: &["alpine_highland", "temperate_woodland", "subterranean_delve"],
        layout_variant_pool: &[
            "undead_crypt_megalithic_tomb_ring",
            "undead_crypt_ruined_chapel_graveyard",
            "undead_crypt_sunken_ossuary",
            "undead_crypt_rift_ossuary_court",
        ],
    },
    LairFactionBlueprint {
        lair_faction: "wild_beast_den",
        display_name: "Wild Beast Den",
        danger_min: 1,
        danger_max: 3,
        primary_biomes: &["alpine_highland", "temperate_woodland", "mistfen_marsh"],
        layout_variant_pool: &[
            "wild_beast_wolf_rocky_hollow",
            "wild_beast_bear_timber_cave_mouth",
            "wild_beast_boar_bramble_wallow",
            "wild_beast_hot_mud_ridge_den",
        ],
    },
    LairFactionBlueprint {
        lair_faction: "ancient_ruin_outpost",
        display_name: "Ancient Ruin Outpost",
        danger_min: 3,
        danger_max: 4,
        primary_biomes: &["sunstone_steppe", "temperate_woodland", "subterranean_delve"],
        layout_variant_pool: &[
            "ancient_ruin_broken_aqueduct_shrine",
            "ancient_ruin_overgrown_watchtower",
            "ancient_ruin_collapsed_arcane_circle",
            "ancient_ruin_ferry_sundial_sanctum",
        ],
    },
];

/// All 48 multi-dimensional settlement layout pools (168 concrete variant IDs).
pub fn settlement_layout_pools() -> &'static [SettlementLayoutPoolSpec; 48] {
    &SETTLEMENT_LAYOUT_POOLS
}

/// All 9 hostile / monster / wild faction blueprints (36 concrete lair variant IDs).
pub fn lair_faction_blueprints() -> &'static [LairFactionBlueprint; 9] {
    &LAIR_FACTIONS
}

/// Look up one hostile lair faction blueprint by its canonical `lair_faction` ID.
pub fn lair_faction_blueprint(lair_faction: &str) -> Option<&'static LairFactionBlueprint> {
    let key = lair_faction.trim();
    LAIR_FACTIONS.iter().find(|bp| bp.lair_faction == key)
}

/// Resolve matching settlement layout variant IDs for `(scale_tier, region_biome, faction_culture)`.
pub fn layout_variants_for_settlement(
    scale_tier: &str,
    region_biome: &str,
    faction_culture: &str,
) -> Vec<&'static str> {
    let tier = scale_tier.trim();
    let biome = region_biome.trim();
    let culture = faction_culture.trim();
    let mut exact = Vec::new();
    for p in &SETTLEMENT_LAYOUT_POOLS {
        if p.scale_tier == tier && p.region_biome == biome && p.faction_culture == culture {
            exact.extend_from_slice(p.layout_variant_pool);
        }
    }
    if !exact.is_empty() {
        return exact;
    }
    let mut by_biome = Vec::new();
    for p in &SETTLEMENT_LAYOUT_POOLS {
        if p.scale_tier == tier && p.region_biome == biome {
            by_biome.extend_from_slice(p.layout_variant_pool);
        }
    }
    if !by_biome.is_empty() {
        return by_biome;
    }
    let mut by_culture = Vec::new();
    for p in &SETTLEMENT_LAYOUT_POOLS {
        if p.scale_tier == tier && p.faction_culture == culture {
            by_culture.extend_from_slice(p.layout_variant_pool);
        }
    }
    if !by_culture.is_empty() {
        return by_culture;
    }
    SETTLEMENT_LAYOUT_POOLS
        .iter()
        .filter(|p| p.scale_tier == tier)
        .flat_map(|p| p.layout_variant_pool.iter().copied())
        .collect()
}

/// Deterministically choose a settlement layout variant ID while avoiding `exclude_ids`.
pub fn select_settlement_variant_id(
    scale_tier: &str,
    region_biome: &str,
    faction_culture: &str,
    seed: u64,
    exclude_ids: &[&str],
) -> Option<&'static str> {
    let pool = layout_variants_for_settlement(scale_tier, region_biome, faction_culture);
    if pool.is_empty() {
        return None;
    }
    let filtered: Vec<&'static str> = pool
        .iter()
        .copied()
        .filter(|id| !exclude_ids.contains(id))
        .collect();
    let candidates = if filtered.is_empty() { pool } else { filtered };
    let h = hash_words(
        seed,
        SALT_LAYOUT_VARIANT,
        &[
            hash_str(scale_tier) as i64,
            hash_str(region_biome) as i64,
            hash_str(faction_culture) as i64,
            exclude_ids.len() as i64,
        ],
    );
    Some(candidates[(h as usize) % candidates.len()])
}

/// Deterministically choose a hostile lair variant ID for `lair_faction` while avoiding `exclude_ids`.
pub fn select_lair_variant_id(
    lair_faction: &str,
    seed: u64,
    exclude_ids: &[&str],
) -> Option<&'static str> {
    let bp = lair_faction_blueprint(lair_faction)?;
    let pool = bp.layout_variant_pool;
    if pool.is_empty() {
        return None;
    }
    let filtered: Vec<&'static str> = pool
        .iter()
        .copied()
        .filter(|id| !exclude_ids.contains(id))
        .collect();
    let candidates: &[&'static str] = if filtered.is_empty() { pool } else { &filtered };
    let h = hash_words(
        seed,
        SALT_LAIR_VARIANT,
        &[hash_str(lair_faction) as i64, exclude_ids.len() as i64],
    );
    Some(candidates[(h as usize) % candidates.len()])
}

#[cfg(test)]
mod layout_taxonomy_tests {
    use super::*;
    use std::collections::BTreeSet;
    use std::path::PathBuf;

    fn repo_root() -> PathBuf {
        PathBuf::from(env!("CARGO_MANIFEST_DIR"))
            .parent()
            .expect("rust dir")
            .parent()
            .expect("repo root")
            .to_path_buf()
    }

    #[test]
    fn catalog_layout_pools_and_lair_factions_match_ssot_jsons() {
        let root = repo_root();
        let settlement_raw =
            std::fs::read_to_string(root.join("data/worldgen/settlement_layout_variants.v1.json"))
                .expect("read settlement_layout_variants.v1.json");
        let lair_raw =
            std::fs::read_to_string(root.join("data/worldgen/monster_lair_templates.v1.json"))
                .expect("read monster_lair_templates.v1.json");
        let settlement_json: serde_json::Value =
            serde_json::from_str(&settlement_raw).expect("parse settlement json");
        let lair_json: serde_json::Value =
            serde_json::from_str(&lair_raw).expect("parse lair json");

        let settlement_ids: BTreeSet<&str> = settlement_json["templates"]
            .as_array()
            .expect("settlement templates")
            .iter()
            .map(|t| t["template_id"].as_str().expect("template_id"))
            .collect();
        let lair_ids: BTreeSet<&str> = lair_json["templates"]
            .as_array()
            .expect("lair templates")
            .iter()
            .map(|t| t["template_id"].as_str().expect("template_id"))
            .collect();

        assert!(settlement_ids.len() >= 48, "expected >= 48 settlement variants");
        assert!(lair_ids.len() >= 24, "expected >= 24 monster lair variants");

        for cap in capital_blueprints() {
            assert!(cap.layout_variant_pool.len() >= 3, "{}", cap.site_id);
            for &vid in cap.layout_variant_pool {
                assert!(settlement_ids.contains(vid), "capital {} missing SSOT variant {}", cap.site_id, vid);
            }
        }
        for town in town_blueprints() {
            assert!(town.layout_variant_pool.len() >= 3, "{}", town.site_id);
            for &vid in town.layout_variant_pool {
                assert!(settlement_ids.contains(vid), "town {} missing SSOT variant {}", town.site_id, vid);
            }
        }

        let mut rust_settlement_ids = BTreeSet::new();
        for pool in settlement_layout_pools() {
            assert!(pool.layout_variant_pool.len() >= 3);
            for &vid in pool.layout_variant_pool {
                assert!(settlement_ids.contains(vid), "pool variant missing in SSOT: {vid}");
                rust_settlement_ids.insert(vid);
            }
        }
        assert_eq!(rust_settlement_ids, settlement_ids, "Rust settlement pools must cover 100% of SSOT variants");

        let mut rust_lair_ids = BTreeSet::new();
        assert_eq!(lair_faction_blueprints().len(), 9);
        for fac in lair_faction_blueprints() {
            assert!(fac.layout_variant_pool.len() >= 2, "{}", fac.lair_faction);
            for &vid in fac.layout_variant_pool {
                assert!(lair_ids.contains(vid), "lair {} missing SSOT variant {}", fac.lair_faction, vid);
                rust_lair_ids.insert(vid);
            }
        }
        assert_eq!(rust_lair_ids, lair_ids, "Rust lair factions must cover 100% of SSOT lair variants");
    }

    #[test]
    fn catalog_anti_clone_selection_is_deterministic_and_non_repeating() {
        for pool in settlement_layout_pools() {
            let a = select_settlement_variant_id(
                pool.scale_tier,
                pool.region_biome,
                pool.faction_culture,
                20261229,
                &[],
            )
            .expect("first variant");
            let a_repeat = select_settlement_variant_id(
                pool.scale_tier,
                pool.region_biome,
                pool.faction_culture,
                20261229,
                &[],
            )
            .expect("deterministic repeat");
            assert_eq!(a, a_repeat);
            let b = select_settlement_variant_id(
                pool.scale_tier,
                pool.region_biome,
                pool.faction_culture,
                20261229,
                &[a],
            )
            .expect("second variant");
            assert_ne!(a, b, "adjacent settlement variant must not repeat");
            let c = select_settlement_variant_id(
                pool.scale_tier,
                pool.region_biome,
                pool.faction_culture,
                20261229,
                &[a, b],
            )
            .expect("third variant");
            assert_ne!(a, c);
            assert_ne!(b, c);
        }

        for fac in lair_faction_blueprints() {
            let a = select_lair_variant_id(fac.lair_faction, 777, &[]).expect("first lair");
            let b = select_lair_variant_id(fac.lair_faction, 777, &[a]).expect("second lair");
            let c = select_lair_variant_id(fac.lair_faction, 777, &[a, b]).expect("third lair");
            let d = select_lair_variant_id(fac.lair_faction, 777, &[a, b, c]).expect("fourth lair");
            assert_ne!(a, b);
            assert_ne!(b, c);
            assert_ne!(a, c);
            assert_ne!(a, d);
            assert_ne!(b, d);
            assert_ne!(c, d);
        }
    }
}
