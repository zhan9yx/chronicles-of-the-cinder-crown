//! Frozen identities of the 5 capital cities and 9 anchored towns.
//!
//! Coordinates are never duplicated here: every fixed settlement resolves its center,
//! radius, elevation and biome from the atlas site with the same `site_id`. These tables
//! only add narrative topology expressed in the site's local polar frame (bearing in
//! degrees from world +X toward world +Z, radius as a fraction of the surveyed radius).

use serde::Serialize;

use super::{FacilityKind, ResourceKind};
use crate::urban_grammar::DistrictArchetype;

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
    pub transport_role: TransportRole,
    pub population: u32,
    pub quest_anchors: &'static [QuestAnchorSpec],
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
