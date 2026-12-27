//! Deterministic faction diplomacy, trade route economy, and bounty board contract solver.
//!
//! Models the 6 canonical trading polities of Chronicles of the Cinder Crown
//! (`kingdom_greyharbor_south`, `kingdom_morningstar`, `concord_emerald_bough`,
//! `commonwealth_copperanvil`, `marches_ironthorn`, `neutral_steppe_nomad_khanate`),
//! 8 canonical trade commodities, 8 atlas-aligned inter-polity corridors, and
//! guild bounty board contracts grounded in `seed_core`'s 12 canonical sub-biomes
//! and 35 `WildMonsterSpecies` families.
//!
//! Pure deterministic Rust with zero `unsafe`, zero `.unwrap()`, zero `.expect()`,
//! zero `panic!()`, zero `std::time`, and zero `HashMap`/`HashSet` iteration
//! non-determinism. All hashes use FNV-1a + `xorshift64*` and all maps use `BTreeMap`.

use crate::daily_jobs::{SocietyWeather, WarAlert};
use crate::ecology_ai::{ALL_WILD_MONSTER_SPECIES, WildMonsterSpecies};
use crate::ecosystem_migration::CANONICAL_SUB_BIOMES;
use crate::world_event_scheduler::WorldEventKind;
use serde::{Deserialize, Serialize};
use std::collections::{BTreeMap, BTreeSet};

/// Minimum allowed bilateral trade tariff multiplier (strongest alliance discount).
pub const MIN_TARIFF_MULTIPLIER: f32 = 0.85;

/// Maximum allowed bilateral trade tariff multiplier (embargo / active war cap).
pub const MAX_TARIFF_MULTIPLIER: f32 = 1.65;

/// Minimum allowed diplomatic caravan safety modifier.
pub const MIN_CARAVAN_SAFETY_MODIFIER: f32 = 0.25;

/// Maximum allowed diplomatic caravan safety modifier.
pub const MAX_CARAVAN_SAFETY_MODIFIER: f32 = 1.25;

/// Minimum contracts returned by [`generate_bounty_board_contracts`].
pub const MIN_BOUNTY_CONTRACTS: usize = 3;

/// Maximum contracts returned by [`generate_bounty_board_contracts`].
pub const MAX_BOUNTY_CONTRACTS: usize = 6;

/// Complete ordered catalog of the 6 canonical core trading polity IDs matching
/// `docs/world_bible/INDEX.md`, `godot/data/wave_expansion_biome_catalog_v1.json`,
/// and `godot/scripts/seed_studio_sites.gd`.
pub const CANONICAL_POLITIES: [&str; 6] = [
    "commonwealth_copperanvil",
    "concord_emerald_bough",
    "kingdom_greyharbor_south",
    "kingdom_morningstar",
    "marches_ironthorn",
    "neutral_steppe_nomad_khanate",
];

#[derive(Debug, Clone, Copy)]
struct PolityProfile {
    id: &'static str,
    short_code: &'static str,
    home_sub_biome: &'static str,
    surplus: &'static [TradeCommodity],
    imports: &'static [TradeCommodity],
}

const POLITY_PROFILES: [PolityProfile; 6] = [
    PolityProfile {
        id: "commonwealth_copperanvil",
        short_code: "cpa",
        home_sub_biome: "amber_canyon_badlands",
        surplus: &[
            TradeCommodity::IronOre,
            TradeCommodity::MithrilIngot,
            TradeCommodity::ArcaneCrystal,
        ],
        imports: &[
            TradeCommodity::SaltedCod,
            TradeCommodity::SunSpices,
            TradeCommodity::MoonSilk,
        ],
    },
    PolityProfile {
        id: "concord_emerald_bough",
        short_code: "emb",
        home_sub_biome: "birch_sunlit_grove",
        surplus: &[TradeCommodity::Timber, TradeCommodity::MoonSilk],
        imports: &[
            TradeCommodity::IronOre,
            TradeCommodity::MithrilIngot,
            TradeCommodity::SaltedCod,
        ],
    },
    PolityProfile {
        id: "kingdom_greyharbor_south",
        short_code: "grh",
        home_sub_biome: "coastal_saltmarsh_harbor",
        surplus: &[TradeCommodity::SaltedCod, TradeCommodity::SunSpices],
        imports: &[
            TradeCommodity::Timber,
            TradeCommodity::IronOre,
            TradeCommodity::MithrilIngot,
        ],
    },
    PolityProfile {
        id: "kingdom_morningstar",
        short_code: "msr",
        home_sub_biome: "dawncrest_alluvial_farmland",
        surplus: &[TradeCommodity::Timber, TradeCommodity::HighlandWool],
        imports: &[
            TradeCommodity::ArcaneCrystal,
            TradeCommodity::MithrilIngot,
            TradeCommodity::SunSpices,
        ],
    },
    PolityProfile {
        id: "marches_ironthorn",
        short_code: "irt",
        home_sub_biome: "alpine_frost_ridge",
        surplus: &[TradeCommodity::HighlandWool, TradeCommodity::IronOre],
        imports: &[
            TradeCommodity::SunSpices,
            TradeCommodity::SaltedCod,
            TradeCommodity::Timber,
            TradeCommodity::ArcaneCrystal,
        ],
    },
    PolityProfile {
        id: "neutral_steppe_nomad_khanate",
        short_code: "snk",
        home_sub_biome: "steppe_windgrass_plateau",
        surplus: &[
            TradeCommodity::HighlandWool,
            TradeCommodity::SunSpices,
            TradeCommodity::MoonSilk,
        ],
        imports: &[
            TradeCommodity::IronOre,
            TradeCommodity::MithrilIngot,
            TradeCommodity::Timber,
        ],
    },
];

#[derive(Debug, Clone, Copy)]
struct TradeCorridorDef {
    corridor_id: &'static str,
    polity_a: &'static str,
    polity_b: &'static str,
    sub_biome_id: &'static str,
    distance_m: u32,
    base_hazard_01: f32,
    base_transit_hours: u32,
}

const CANONICAL_CORRIDORS: [TradeCorridorDef; 8] = [
    TradeCorridorDef {
        corridor_id: "east_forest",
        polity_a: "concord_emerald_bough",
        polity_b: "kingdom_greyharbor_south",
        sub_biome_id: "birch_sunlit_grove",
        distance_m: 4600,
        base_hazard_01: 0.20,
        base_transit_hours: 18,
    },
    TradeCorridorDef {
        corridor_id: "frost_caravan_trail",
        polity_a: "marches_ironthorn",
        polity_b: "neutral_steppe_nomad_khanate",
        sub_biome_id: "alpine_frost_ridge",
        distance_m: 3650,
        base_hazard_01: 0.34,
        base_transit_hours: 22,
    },
    TradeCorridorDef {
        corridor_id: "grain_road",
        polity_a: "kingdom_greyharbor_south",
        polity_b: "kingdom_morningstar",
        sub_biome_id: "dawncrest_alluvial_farmland",
        distance_m: 4200,
        base_hazard_01: 0.14,
        base_transit_hours: 14,
    },
    TradeCorridorDef {
        corridor_id: "north_pass",
        polity_a: "commonwealth_copperanvil",
        polity_b: "marches_ironthorn",
        sub_biome_id: "steppe_windgrass_plateau",
        distance_m: 5200,
        base_hazard_01: 0.36,
        base_transit_hours: 28,
    },
    TradeCorridorDef {
        corridor_id: "silverwood_grain_link",
        polity_a: "concord_emerald_bough",
        polity_b: "kingdom_morningstar",
        sub_biome_id: "birch_sunlit_grove",
        distance_m: 2950,
        base_hazard_01: 0.18,
        base_transit_hours: 12,
    },
    TradeCorridorDef {
        corridor_id: "south_bay_charter",
        polity_a: "kingdom_greyharbor_south",
        polity_b: "neutral_steppe_nomad_khanate",
        sub_biome_id: "coastal_saltmarsh_harbor",
        distance_m: 3900,
        base_hazard_01: 0.26,
        base_transit_hours: 19,
    },
    TradeCorridorDef {
        corridor_id: "steppe_spur",
        polity_a: "commonwealth_copperanvil",
        polity_b: "neutral_steppe_nomad_khanate",
        sub_biome_id: "steppe_windgrass_plateau",
        distance_m: 1450,
        base_hazard_01: 0.22,
        base_transit_hours: 9,
    },
    TradeCorridorDef {
        corridor_id: "west_trade",
        polity_a: "commonwealth_copperanvil",
        polity_b: "kingdom_greyharbor_south",
        sub_biome_id: "amber_canyon_badlands",
        distance_m: 4800,
        base_hazard_01: 0.24,
        base_transit_hours: 20,
    },
];

/// Canonical inter-polity trade commodities.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum TradeCommodity {
    Timber,
    IronOre,
    MithrilIngot,
    SunSpices,
    MoonSilk,
    SaltedCod,
    ArcaneCrystal,
    HighlandWool,
}

impl TradeCommodity {
    /// Complete ordered catalog of all 8 canonical commodities.
    pub const ALL: [Self; 8] = [
        Self::Timber,
        Self::IronOre,
        Self::MithrilIngot,
        Self::SunSpices,
        Self::MoonSilk,
        Self::SaltedCod,
        Self::ArcaneCrystal,
        Self::HighlandWool,
    ];

    /// Canonical snake_case identifier.
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::Timber => "timber",
            Self::IronOre => "iron_ore",
            Self::MithrilIngot => "mithril_ingot",
            Self::SunSpices => "sun_spices",
            Self::MoonSilk => "moon_silk",
            Self::SaltedCod => "salted_cod",
            Self::ArcaneCrystal => "arcane_crystal",
            Self::HighlandWool => "highland_wool",
        }
    }

    /// Reference wholesale base unit price in gold coins (aligned with `00_CORE_WORLD_LORE.md`).
    pub const fn base_price_gold(self) -> f32 {
        match self {
            Self::SaltedCod => 9.0,
            Self::Timber => 12.0,
            Self::HighlandWool => 16.0,
            Self::IronOre => 18.0,
            Self::SunSpices => 24.0,
            Self::MoonSilk => 42.0,
            Self::ArcaneCrystal => 54.0,
            Self::MithrilIngot => 68.0,
        }
    }

    /// Sensitivity weight to import disruptions and corridor danger premiums.
    pub const fn danger_sensitivity(self) -> f32 {
        match self {
            Self::MithrilIngot => 1.25,
            Self::ArcaneCrystal => 1.20,
            Self::MoonSilk => 1.10,
            Self::SunSpices => 1.05,
            Self::IronOre => 0.90,
            Self::SaltedCod => 0.85,
            Self::HighlandWool => 0.80,
            Self::Timber => 0.72,
        }
    }
}

/// Bilateral diplomatic stance governing tariffs, caravan safety, and war alert hints.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum DiplomaticStance {
    Allied,
    Friendly,
    Neutral,
    Tense,
    Embargoed,
    AtWar,
}

impl DiplomaticStance {
    /// Complete ordered list from closest alliance to open warfare.
    pub const ALL: [Self; 6] = [
        Self::Allied,
        Self::Friendly,
        Self::Neutral,
        Self::Tense,
        Self::Embargoed,
        Self::AtWar,
    ];

    /// Canonical snake_case identifier.
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::Allied => "allied",
            Self::Friendly => "friendly",
            Self::Neutral => "neutral",
            Self::Tense => "tense",
            Self::Embargoed => "embargoed",
            Self::AtWar => "at_war",
        }
    }

    /// Maps a normalized bilateral relation score in `[-1.0, 1.0]` to its stance band.
    pub fn from_relation_score(score: f32) -> Self {
        let s = clamp_range(score, -1.0, 1.0);
        if s >= 0.65 {
            Self::Allied
        } else if s >= 0.25 {
            Self::Friendly
        } else if s >= -0.20 {
            Self::Neutral
        } else if s >= -0.50 {
            Self::Tense
        } else if s >= -0.80 {
            Self::Embargoed
        } else {
            Self::AtWar
        }
    }

    /// Returns `true` when formal overland trade between the pair is suspended.
    pub const fn is_embargo_active(self) -> bool {
        matches!(self, Self::Embargoed | Self::AtWar)
    }

    /// Recommended settlement alert escalation for this bilateral relationship.
    pub const fn war_alert_hint(self) -> WarAlert {
        match self {
            Self::AtWar => WarAlert::Raid,
            Self::Embargoed | Self::Tense => WarAlert::Alert,
            Self::Allied | Self::Friendly | Self::Neutral => WarAlert::Peace,
        }
    }
}

/// Guild bounty board contract archetypes.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum BountyContractKind {
    MonsterLairCull,
    CaravanEscort,
    BanditBounty,
    RareHarvest,
    RelicRecovery,
    BeastHunt,
}

impl BountyContractKind {
    /// Complete ordered catalog of all 6 bounty contract kinds.
    pub const ALL: [Self; 6] = [
        Self::MonsterLairCull,
        Self::CaravanEscort,
        Self::BanditBounty,
        Self::RareHarvest,
        Self::RelicRecovery,
        Self::BeastHunt,
    ];

    /// Canonical snake_case identifier.
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::MonsterLairCull => "monster_lair_cull",
            Self::CaravanEscort => "caravan_escort",
            Self::BanditBounty => "bandit_bounty",
            Self::RareHarvest => "rare_harvest",
            Self::RelicRecovery => "relic_recovery",
            Self::BeastHunt => "beast_hunt",
        }
    }
}

/// Difficulty and reward tier on a regional guild bounty board.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum BountyTier {
    T1,
    T2,
    T3,
    Boss,
}

impl BountyTier {
    /// Complete ordered list from entry tier to boss hunt.
    pub const ALL: [Self; 4] = [Self::T1, Self::T2, Self::T3, Self::Boss];

    /// Canonical snake_case identifier.
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::T1 => "t1",
            Self::T2 => "t2",
            Self::T3 => "t3",
            Self::Boss => "boss",
        }
    }
}

/// Optional prior bilateral relation score override.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct BilateralRelationSeed {
    pub polity_a: String,
    pub polity_b: String,
    pub relation_score: f32,
}

/// Border friction or raid report affecting bilateral diplomacy.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct BorderIncidentReport {
    pub polity_a: String,
    pub polity_b: String,
    pub severity_01: f32,
    #[serde(default = "default_one_u32")]
    pub incident_count: u32,
}

/// Fulfilled overland or harbor trade volume improving bilateral trust.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct BilateralTradeVolume {
    pub polity_a: String,
    pub polity_b: String,
    pub completed_caravans: u32,
    #[serde(default)]
    pub gold_volume: f32,
}

/// Active diplomatic or trade treaty bonus between two polities.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct BilateralTreaty {
    pub polity_a: String,
    pub polity_b: String,
    pub treaty_bonus_01: f32,
}

/// Input snapshot evaluated by [`evaluate_polity_diplomacy`].
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct DiplomacyTickInput {
    pub world_seed: u64,
    pub day_index: u32,
    #[serde(default)]
    pub prior_relations: Vec<BilateralRelationSeed>,
    #[serde(default)]
    pub border_incidents: Vec<BorderIncidentReport>,
    #[serde(default)]
    pub trade_volumes: Vec<BilateralTradeVolume>,
    #[serde(default)]
    pub shared_monster_threat_01: BTreeMap<String, f32>,
    #[serde(default)]
    pub active_treaties: Vec<BilateralTreaty>,
}

impl Default for DiplomacyTickInput {
    fn default() -> Self {
        Self {
            world_seed: 0,
            day_index: 0,
            prior_relations: Vec::new(),
            border_incidents: Vec::new(),
            trade_volumes: Vec::new(),
            shared_monster_threat_01: BTreeMap::new(),
            active_treaties: Vec::new(),
        }
    }
}

/// Computed bilateral diplomatic state for one unordered pair of core polities.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct BilateralDiplomacyState {
    pub polity_a: String,
    pub polity_b: String,
    pub previous_stance: DiplomaticStance,
    pub stance: DiplomaticStance,
    pub relation_score: f32,
    pub relation_delta: f32,
    pub tariff_multiplier: f32,
    pub caravan_safety_modifier: f32,
    pub border_incident_penalty: f32,
    pub shared_threat_bonus: f32,
    pub trade_trust_bonus: f32,
    pub embargo_active: bool,
    pub war_alert_hint: WarAlert,
}

/// Full pairwise diplomacy matrix across all 6 core trading polities (15 pairs).
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct DiplomacyMatrixSnapshot {
    pub world_seed: u64,
    pub day_index: u32,
    pub polities: Vec<String>,
    pub relations: Vec<BilateralDiplomacyState>,
    pub most_hostile_pair: Option<String>,
    pub strongest_ally_pair: Option<String>,
    pub average_tariff_multiplier: f32,
}

/// Disruption affecting a specific inter-polity trade corridor.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct RouteDisruptionEvent {
    pub corridor_id: String,
    pub severity_01: f32,
    #[serde(default)]
    pub active_event: Option<WorldEventKind>,
}

/// Regional world-event signal feeding route hazard and commodity disruption premiums.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct ActiveRouteEventHint {
    pub sub_biome_id: String,
    pub kind: WorldEventKind,
    pub severity_01: f32,
}

/// Input snapshot evaluated by [`solve_trade_route_prices`].
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct TradeRouteTickInput {
    pub world_seed: u64,
    pub day_index: u32,
    #[serde(default)]
    pub weather: SocietyWeather,
    #[serde(default)]
    pub is_ashfall: bool,
    #[serde(default)]
    pub is_foggy: bool,
    #[serde(default)]
    pub diplomacy: Option<DiplomacyMatrixSnapshot>,
    #[serde(default)]
    pub local_stock_ratios: BTreeMap<String, BTreeMap<TradeCommodity, f32>>,
    #[serde(default)]
    pub local_demand_multipliers: BTreeMap<String, BTreeMap<TradeCommodity, f32>>,
    #[serde(default)]
    pub route_disruptions: Vec<RouteDisruptionEvent>,
    #[serde(default)]
    pub active_world_events: Vec<ActiveRouteEventHint>,
}

impl Default for TradeRouteTickInput {
    fn default() -> Self {
        Self {
            world_seed: 0,
            day_index: 0,
            weather: SocietyWeather::Clear,
            is_ashfall: false,
            is_foggy: false,
            diplomacy: None,
            local_stock_ratios: BTreeMap::new(),
            local_demand_multipliers: BTreeMap::new(),
            route_disruptions: Vec::new(),
            active_world_events: Vec::new(),
        }
    }
}

/// Quoted price and factor breakdown for one commodity inside a polity market.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct CommodityMarketPrice {
    pub commodity: TradeCommodity,
    pub base_price_gold: f32,
    pub unit_price_gold: f32,
    pub supply_demand_factor: f32,
    pub tariff_factor: f32,
    pub road_danger_premium: f32,
    pub disruption_premium: f32,
    pub is_surplus_export: bool,
}

/// Regional commodity price board for one core polity.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct PolityMarketQuote {
    pub polity_id: String,
    pub home_sub_biome: String,
    pub prices: Vec<CommodityMarketPrice>,
    pub average_tariff_multiplier: f32,
    pub mean_corridor_hazard_01: f32,
}

/// Operational status for an overland or coastal trade corridor.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum CaravanDispatchStatus {
    Active,
    Escorted,
    Delayed,
    Suspended,
}

impl CaravanDispatchStatus {
    /// Canonical snake_case identifier.
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::Active => "active",
            Self::Escorted => "escorted",
            Self::Delayed => "delayed",
            Self::Suspended => "suspended",
        }
    }
}

/// One cargo line item aboard a scheduled inter-polity caravan.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct CargoManifestItem {
    pub commodity: TradeCommodity,
    pub units: u32,
    pub origin_unit_price_gold: f32,
    pub destination_unit_price_gold: f32,
}

/// Effective hazard, tariff, and disruption status for one canonical trade corridor.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct TradeCorridorStatus {
    pub corridor_id: String,
    pub polity_a: String,
    pub polity_b: String,
    pub sub_biome_id: String,
    pub distance_m: u32,
    pub stance: DiplomaticStance,
    pub tariff_multiplier: f32,
    pub effective_hazard_01: f32,
    pub disruption_01: f32,
    pub status: CaravanDispatchStatus,
}

/// Scheduled deterministic caravan dispatch between two connected polities.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct CaravanDispatch {
    pub caravan_id: String,
    pub corridor_id: String,
    pub origin_polity_id: String,
    pub destination_polity_id: String,
    pub sub_biome_id: String,
    pub status: CaravanDispatchStatus,
    pub effective_hazard_01: f32,
    pub tariff_multiplier: f32,
    pub escort_strength: u8,
    pub estimated_transit_hours: u32,
    pub cargo_manifest: Vec<CargoManifestItem>,
    pub expected_profit_gold: f32,
}

/// Regional trade price curves, corridor conditions, and scheduled caravan dispatches.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct RegionalMarketSnapshot {
    pub world_seed: u64,
    pub day_index: u32,
    pub weather: SocietyWeather,
    pub markets: Vec<PolityMarketQuote>,
    pub corridor_statuses: Vec<TradeCorridorStatus>,
    pub caravans: Vec<CaravanDispatch>,
    pub average_route_hazard_01: f32,
    pub disrupted_corridor_count: usize,
}

/// Monster lair threat feeding guild cull contracts.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct LairThreatSignal {
    pub sub_biome_id: String,
    pub family_id: String,
    #[serde(default = "default_one_u8")]
    pub lair_tier: u8,
    pub raid_pressure_01: f32,
}

/// Predator outbreak signal feeding beast hunt contracts.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct PredatorOutbreakSignal {
    pub sub_biome_id: String,
    pub family_id: String,
    pub headcount: u32,
    pub threat_pressure_01: f32,
}

/// Disrupted caravan route signal feeding escort and bandit bounty contracts.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct DisruptedCorridorSignal {
    pub corridor_id: String,
    pub sub_biome_id: String,
    pub severity_01: f32,
    #[serde(default)]
    pub active_event: Option<WorldEventKind>,
}

/// Input snapshot evaluated by [`generate_bounty_board_contracts`].
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct BountyBoardRequest {
    pub world_seed: u64,
    pub day_index: u32,
    pub polity_id: String,
    #[serde(default)]
    pub region_sub_biome_id: String,
    #[serde(default = "default_one_u8")]
    pub danger_tier: u8,
    #[serde(default)]
    pub desired_count: Option<usize>,
    #[serde(default)]
    pub active_lair_threats: Vec<LairThreatSignal>,
    #[serde(default)]
    pub predator_outbreaks: Vec<PredatorOutbreakSignal>,
    #[serde(default)]
    pub disrupted_corridors: Vec<DisruptedCorridorSignal>,
    #[serde(default)]
    pub scarce_commodities: Vec<TradeCommodity>,
    #[serde(default)]
    pub active_world_events: Vec<WorldEventKind>,
}

impl Default for BountyBoardRequest {
    fn default() -> Self {
        Self {
            world_seed: 0,
            day_index: 0,
            polity_id: "kingdom_greyharbor_south".to_string(),
            region_sub_biome_id: "coastal_saltmarsh_harbor".to_string(),
            danger_tier: 1,
            desired_count: None,
            active_lair_threats: Vec::new(),
            predator_outbreaks: Vec::new(),
            disrupted_corridors: Vec::new(),
            scarce_commodities: Vec::new(),
            active_world_events: Vec::new(),
        }
    }
}

/// Single guild bounty board contract grounded in canonical biomes and species.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct BountyContract {
    pub contract_id: String,
    pub issuer_polity_id: String,
    pub kind: BountyContractKind,
    pub tier: BountyTier,
    pub title: String,
    pub target_biome_id: String,
    pub target_family_id: String,
    pub target_count: u32,
    #[serde(default)]
    pub target_commodity: Option<TradeCommodity>,
    #[serde(default)]
    pub corridor_id: Option<String>,
    pub reward_gold: u32,
    pub reputation_delta: i32,
    pub expires_day: u32,
    pub urgency_01: f32,
    pub source_reason: String,
}

/// Generated regional guild bounty board containing 3 to 6 deterministic contracts.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct BountyBoardSnapshot {
    pub world_seed: u64,
    pub day_index: u32,
    pub polity_id: String,
    pub region_sub_biome_id: String,
    pub contracts: Vec<BountyContract>,
    pub refresh_day: u32,
    pub highest_tier: BountyTier,
}

/// Evaluates pairwise diplomacy, tariff multipliers (`0.85..=1.65`), and caravan
/// safety modifiers across all 6 canonical core polities.
///
/// Strictly permutation-invariant across input slices and free of non-deterministic state.
pub fn evaluate_polity_diplomacy(input: &DiplomacyTickInput) -> DiplomacyMatrixSnapshot {
    let mut prior_map: BTreeMap<(String, String), f32> = BTreeMap::new();
    for entry in &input.prior_relations {
        if let Some(pair) = canonical_polity_pair(&entry.polity_a, &entry.polity_b) {
            if entry.relation_score.is_finite() {
                prior_map.insert(pair, clamp_range(entry.relation_score, -1.0, 1.0));
            }
        }
    }

    let mut incident_map: BTreeMap<(String, String), (f32, u32)> = BTreeMap::new();
    for inc in &input.border_incidents {
        if let Some(pair) = canonical_polity_pair(&inc.polity_a, &inc.polity_b) {
            let sev = clamp01(inc.severity_01);
            let count = inc.incident_count.max(1);
            let acc = incident_map.entry(pair).or_insert((0.0, 0));
            acc.0 = (acc.0 + sev * (count.min(10) as f32)).min(12.0);
            acc.1 = acc.1.saturating_add(count);
        }
    }

    let mut trade_map: BTreeMap<(String, String), (u32, f32)> = BTreeMap::new();
    for tv in &input.trade_volumes {
        if let Some(pair) = canonical_polity_pair(&tv.polity_a, &tv.polity_b) {
            let acc = trade_map.entry(pair).or_insert((0, 0.0));
            acc.0 = acc.0.saturating_add(tv.completed_caravans);
            acc.1 += sanitize_non_negative(tv.gold_volume);
        }
    }

    let mut treaty_map: BTreeMap<(String, String), f32> = BTreeMap::new();
    for tr in &input.active_treaties {
        if let Some(pair) = canonical_polity_pair(&tr.polity_a, &tr.polity_b) {
            let acc = treaty_map.entry(pair).or_insert(0.0);
            *acc = (*acc + clamp01(tr.treaty_bonus_01)).min(1.0);
        }
    }

    let mut threat_map: BTreeMap<String, f32> = BTreeMap::new();
    for (raw_polity, threat) in &input.shared_monster_threat_01 {
        let p = normalize_polity_id(raw_polity);
        if find_polity_profile(&p).is_some() {
            let slot = threat_map.entry(p).or_insert(0.0);
            *slot = (*slot).max(clamp01(*threat));
        }
    }

    let mut relations = Vec::with_capacity(15);
    let mut tariff_sum = 0.0f64;
    let mut most_hostile: Option<(String, f32)> = None;
    let mut strongest_ally: Option<(String, f32)> = None;

    for i in 0..CANONICAL_POLITIES.len() {
        for j in (i + 1)..CANONICAL_POLITIES.len() {
            let a = CANONICAL_POLITIES[i];
            let b = CANONICAL_POLITIES[j];
            let pair_key = (a.to_string(), b.to_string());

            let previous_score = prior_map
                .get(&pair_key)
                .copied()
                .unwrap_or_else(|| baseline_pair_relation(a, b));
            let previous_stance = DiplomaticStance::from_relation_score(previous_score);

            let (weighted_inc, inc_count) = incident_map.get(&pair_key).copied().unwrap_or((0.0, 0));
            let border_incident_penalty = if inc_count == 0 {
                0.0
            } else {
                (weighted_inc * 0.14 + (inc_count.min(10) as f32) * 0.03).min(1.25)
            };

            let (caravans, gold) = trade_map.get(&pair_key).copied().unwrap_or((0, 0.0));
            let trade_trust_bonus =
                ((caravans.min(24) as f32) * 0.02 + (gold / 6000.0).min(0.28)).min(0.58);

            let threat_a = threat_map.get(a).copied().unwrap_or(0.0);
            let threat_b = threat_map.get(b).copied().unwrap_or(0.0);
            let shared_threat_bonus = threat_a.min(threat_b) * 0.28;

            let treaty_bonus = treaty_map.get(&pair_key).copied().unwrap_or(0.0) * 0.45;

            let drift_hash = compute_pair_hash(input.world_seed, input.day_index, a, b, b"dip");
            let drift = (hash_unit_f32(drift_hash) - 0.5) * 0.03;

            let relation_score = round4(clamp_range(
                previous_score
                    + trade_trust_bonus
                    + shared_threat_bonus
                    + treaty_bonus
                    - border_incident_penalty
                    + drift,
                -1.0,
                1.0,
            ));
            let relation_delta = round4(relation_score - previous_score);
            let stance = DiplomaticStance::from_relation_score(relation_score);
            let tariff_multiplier = compute_tariff_multiplier(stance, relation_score);
            let caravan_safety_modifier = compute_caravan_safety_modifier(stance, relation_score);
            let embargo_active = stance.is_embargo_active();
            let war_alert_hint = stance.war_alert_hint();

            tariff_sum += f64::from(tariff_multiplier);

            let label = format!("{a}::{b}");
            match &most_hostile {
                None => most_hostile = Some((label.clone(), relation_score)),
                Some((cur_lbl, cur_score)) => {
                    if relation_score < *cur_score
                        || (relation_score == *cur_score && label < *cur_lbl)
                    {
                        most_hostile = Some((label.clone(), relation_score));
                    }
                }
            }
            match &strongest_ally {
                None => strongest_ally = Some((label.clone(), relation_score)),
                Some((cur_lbl, cur_score)) => {
                    if relation_score > *cur_score
                        || (relation_score == *cur_score && label < *cur_lbl)
                    {
                        strongest_ally = Some((label, relation_score));
                    }
                }
            }

            relations.push(BilateralDiplomacyState {
                polity_a: a.to_string(),
                polity_b: b.to_string(),
                previous_stance,
                stance,
                relation_score,
                relation_delta,
                tariff_multiplier,
                caravan_safety_modifier,
                border_incident_penalty: round4(border_incident_penalty),
                shared_threat_bonus: round4(shared_threat_bonus),
                trade_trust_bonus: round4(trade_trust_bonus),
                embargo_active,
                war_alert_hint,
            });
        }
    }

    let average_tariff_multiplier = if relations.is_empty() {
        1.0
    } else {
        round4((tariff_sum / (relations.len() as f64)) as f32)
    };

    DiplomacyMatrixSnapshot {
        world_seed: input.world_seed,
        day_index: input.day_index,
        polities: CANONICAL_POLITIES.iter().map(|s| (*s).to_string()).collect(),
        relations,
        most_hostile_pair: most_hostile.map(|(lbl, _)| lbl),
        strongest_ally_pair: strongest_ally.map(|(lbl, _)| lbl),
        average_tariff_multiplier,
    }
}

/// Computes deterministic regional commodity price curves, corridor conditions,
/// and scheduled caravan dispatches across all 6 core polities and 8 trade corridors.
pub fn solve_trade_route_prices(input: &TradeRouteTickInput) -> RegionalMarketSnapshot {
    let default_diplomacy;
    let diplomacy = match &input.diplomacy {
        Some(d) => d,
        None => {
            default_diplomacy = evaluate_polity_diplomacy(&DiplomacyTickInput {
                world_seed: input.world_seed,
                day_index: input.day_index,
                ..DiplomacyTickInput::default()
            });
            &default_diplomacy
        }
    };

    let mut relation_lookup: BTreeMap<(String, String), &BilateralDiplomacyState> =
        BTreeMap::new();
    for rel in &diplomacy.relations {
        if let Some(pair) = canonical_polity_pair(&rel.polity_a, &rel.polity_b) {
            relation_lookup.insert(pair, rel);
        }
    }

    let mut corridor_disruptions: BTreeMap<String, (f32, Option<WorldEventKind>)> = BTreeMap::new();
    for d in &input.route_disruptions {
        let key = normalize_id(&d.corridor_id);
        if key.is_empty() {
            continue;
        }
        let sev = clamp01(d.severity_01);
        let entry = corridor_disruptions.entry(key).or_insert((0.0, None));
        entry.0 = (entry.0 + sev).min(1.0);
        if d.active_event.is_some() {
            entry.1 = merge_severe_event(entry.1, d.active_event);
        }
    }

    let mut biome_events: BTreeMap<String, Vec<(WorldEventKind, f32)>> = BTreeMap::new();
    for ev in &input.active_world_events {
        let biome = normalize_sub_biome_id(&ev.sub_biome_id);
        if !biome.is_empty() {
            biome_events
                .entry(biome)
                .or_default()
                .push((ev.kind, clamp01(ev.severity_01)));
        }
    }

    let weather_hazard = weather_hazard_penalty(input.weather, input.is_ashfall, input.is_foggy);
    let weather_price_premium =
        weather_price_premium(input.weather, input.is_ashfall, input.is_foggy);

    // 1. Evaluate all 8 canonical corridors.
    let mut corridor_statuses = Vec::with_capacity(CANONICAL_CORRIDORS.len());
    let mut polity_tariffs: BTreeMap<&str, Vec<f32>> = BTreeMap::new();
    let mut polity_hazards: BTreeMap<&str, Vec<f32>> = BTreeMap::new();
    let mut polity_disruptions: BTreeMap<&str, Vec<f32>> = BTreeMap::new();
    let mut corridor_event_premium: BTreeMap<&str, f32> = BTreeMap::new();

    for c in &CANONICAL_CORRIDORS {
        let pair_key = (c.polity_a.to_string(), c.polity_b.to_string());
        let rel = relation_lookup.get(&pair_key).copied();
        let stance = rel.map(|r| r.stance).unwrap_or(DiplomaticStance::Neutral);
        let tariff = rel
            .map(|r| r.tariff_multiplier)
            .unwrap_or_else(|| compute_tariff_multiplier(stance, baseline_pair_relation(c.polity_a, c.polity_b)));
        let safety_mod = rel
            .map(|r| r.caravan_safety_modifier)
            .unwrap_or_else(|| compute_caravan_safety_modifier(stance, baseline_pair_relation(c.polity_a, c.polity_b)));

        let (explicit_disruption, explicit_ev) = corridor_disruptions
            .get(c.corridor_id)
            .copied()
            .unwrap_or((0.0, None));

        let mut ev_hazard = explicit_ev.map(world_event_hazard_delta).unwrap_or(0.0);
        let mut ev_price = explicit_ev.map(world_event_price_delta).unwrap_or(0.0);
        if let Some(ev_list) = biome_events.get(c.sub_biome_id) {
            for &(kind, sev) in ev_list {
                let scale = sev.max(0.25);
                ev_hazard += world_event_hazard_delta(kind) * scale;
                ev_price += world_event_price_delta(kind) * scale;
            }
        }
        ev_hazard = ev_hazard.clamp(-0.08, 0.45);
        ev_price = ev_price.clamp(-0.08, 0.45);

        let stance_hazard = (1.0 - safety_mod) * 0.35;
        let combined_disruption = clamp01(explicit_disruption + ev_hazard.max(0.0));
        let effective_hazard = round4(clamp01(
            c.base_hazard_01 + explicit_disruption * 0.55 + ev_hazard + weather_hazard + stance_hazard,
        ));

        let status = if stance.is_embargo_active() || effective_hazard >= 0.85 {
            CaravanDispatchStatus::Suspended
        } else if effective_hazard >= 0.62 {
            CaravanDispatchStatus::Delayed
        } else if effective_hazard >= 0.38 {
            CaravanDispatchStatus::Escorted
        } else {
            CaravanDispatchStatus::Active
        };

        polity_tariffs.entry(c.polity_a).or_default().push(tariff);
        polity_tariffs.entry(c.polity_b).or_default().push(tariff);
        polity_hazards
            .entry(c.polity_a)
            .or_default()
            .push(effective_hazard);
        polity_hazards
            .entry(c.polity_b)
            .or_default()
            .push(effective_hazard);
        polity_disruptions
            .entry(c.polity_a)
            .or_default()
            .push(combined_disruption);
        polity_disruptions
            .entry(c.polity_b)
            .or_default()
            .push(combined_disruption);
        corridor_event_premium.insert(c.corridor_id, ev_price + explicit_disruption * 0.28);

        corridor_statuses.push(TradeCorridorStatus {
            corridor_id: c.corridor_id.to_string(),
            polity_a: c.polity_a.to_string(),
            polity_b: c.polity_b.to_string(),
            sub_biome_id: c.sub_biome_id.to_string(),
            distance_m: c.distance_m,
            stance,
            tariff_multiplier: round4(tariff),
            effective_hazard_01: effective_hazard,
            disruption_01: round4(combined_disruption),
            status,
        });
    }

    // Normalize caller-provided stock/demand maps by canonical polity ID.
    let mut stock_map: BTreeMap<String, &BTreeMap<TradeCommodity, f32>> = BTreeMap::new();
    for (raw_p, m) in &input.local_stock_ratios {
        stock_map.insert(normalize_polity_id(raw_p), m);
    }
    let mut demand_map: BTreeMap<String, &BTreeMap<TradeCommodity, f32>> = BTreeMap::new();
    for (raw_p, m) in &input.local_demand_multipliers {
        demand_map.insert(normalize_polity_id(raw_p), m);
    }

    // 2. Price all 8 commodities across all 6 core polities.
    let mut markets = Vec::with_capacity(POLITY_PROFILES.len());
    let mut price_lookup: BTreeMap<(&str, TradeCommodity), f32> = BTreeMap::new();

    for profile in &POLITY_PROFILES {
        let avg_tariff = mean_f32(polity_tariffs.get(profile.id).map(Vec::as_slice), 1.15);
        let mean_hazard = mean_f32(polity_hazards.get(profile.id).map(Vec::as_slice), 0.22);
        let mean_disruption =
            mean_f32(polity_disruptions.get(profile.id).map(Vec::as_slice), 0.0);

        let mut prices = Vec::with_capacity(TradeCommodity::ALL.len());
        for commodity in TradeCommodity::ALL {
            let is_surplus = profile.surplus.contains(&commodity);
            let is_import = profile.imports.contains(&commodity);

            let spec_factor = if is_surplus {
                0.82
            } else if is_import {
                1.22
            } else {
                1.00
            };

            let stock_ratio = stock_map
                .get(profile.id)
                .and_then(|m| m.get(&commodity).copied())
                .filter(|v| v.is_finite())
                .map(|v| v.clamp(0.25, 2.50))
                .unwrap_or(1.0);
            let demand_mul = demand_map
                .get(profile.id)
                .and_then(|m| m.get(&commodity).copied())
                .filter(|v| v.is_finite())
                .map(|v| v.clamp(0.50, 2.20))
                .unwrap_or(1.0);
            let scarcity_mul = if stock_ratio < 1.0 {
                1.0 + (1.0 - stock_ratio) * 0.72
            } else {
                1.0 - (stock_ratio - 1.0).min(1.0) * 0.22
            };
            let supply_demand_factor = (scarcity_mul * demand_mul).clamp(0.65, 2.40);

            let import_weight = if is_import {
                1.0
            } else if is_surplus {
                0.22
            } else {
                0.55
            };

            let tariff_factor = 1.0 + (avg_tariff - 1.0) * (0.48 * import_weight + 0.14);
            let road_danger_premium =
                mean_hazard * 0.42 * commodity.danger_sensitivity() * import_weight;
            let disruption_premium =
                mean_disruption * 0.36 * commodity.danger_sensitivity() * import_weight;

            let noise_hash = compute_market_hash(
                input.world_seed,
                input.day_index,
                profile.id,
                commodity.as_str(),
            );
            let seasonal_noise = (hash_unit_f32(noise_hash) - 0.5) * 0.08;

            let base_price = commodity.base_price_gold();
            let raw_unit = base_price
                * spec_factor
                * supply_demand_factor
                * tariff_factor
                * (1.0 + road_danger_premium + disruption_premium + weather_price_premium)
                * (1.0 + seasonal_noise);
            let unit_price_gold = round2(raw_unit.max(1.0));

            price_lookup.insert((profile.id, commodity), unit_price_gold);
            prices.push(CommodityMarketPrice {
                commodity,
                base_price_gold: base_price,
                unit_price_gold,
                supply_demand_factor: round4(supply_demand_factor),
                tariff_factor: round4(tariff_factor),
                road_danger_premium: round4(road_danger_premium),
                disruption_premium: round4(disruption_premium),
                is_surplus_export: is_surplus,
            });
        }

        markets.push(PolityMarketQuote {
            polity_id: profile.id.to_string(),
            home_sub_biome: profile.home_sub_biome.to_string(),
            prices,
            average_tariff_multiplier: round4(avg_tariff),
            mean_corridor_hazard_01: round4(mean_hazard),
        });
    }

    // 3. Schedule active/escorted/delayed/suspended caravan dispatches via price spread.
    let mut caravans = Vec::with_capacity(CANONICAL_CORRIDORS.len());
    let mut hazard_sum = 0.0f64;
    let mut disrupted_corridor_count = 0usize;

    for (idx, c) in CANONICAL_CORRIDORS.iter().enumerate() {
        let cs = &corridor_statuses[idx];
        hazard_sum += f64::from(cs.effective_hazard_01);
        if cs.disruption_01 >= 0.25 || cs.status == CaravanDispatchStatus::Suspended {
            disrupted_corridor_count += 1;
        }

        let dir_hash =
            compute_pair_hash(input.world_seed, input.day_index, c.polity_a, c.polity_b, b"crv");
        let (origin, dest) = if dir_hash % 2 == 0 {
            (c.polity_a, c.polity_b)
        } else {
            (c.polity_b, c.polity_a)
        };

        let mut cargo_manifest = Vec::new();
        let mut expected_profit_gold = 0.0f32;
        let mut escort_strength = 0u8;
        let event_prem = corridor_event_premium
            .get(c.corridor_id)
            .copied()
            .unwrap_or(0.0);

        if cs.status != CaravanDispatchStatus::Suspended {
            let mut spreads: Vec<(TradeCommodity, f32, f32, f32)> = Vec::new();
            for commodity in TradeCommodity::ALL {
                let p_orig = price_lookup
                    .get(&(origin, commodity))
                    .copied()
                    .unwrap_or(commodity.base_price_gold());
                let p_dest = price_lookup
                    .get(&(dest, commodity))
                    .copied()
                    .unwrap_or(commodity.base_price_gold());
                let margin = p_dest - p_orig;
                spreads.push((commodity, p_orig, p_dest, margin));
            }
            spreads.sort_by(|a, b| {
                b.3.total_cmp(&a.3)
                    .then_with(|| a.0.as_str().cmp(b.0.as_str()))
            });

            for (slot_i, &(commodity, p_orig, p_dest, margin)) in
                spreads.iter().take(3).enumerate()
            {
                let item_hash = mix_u64(dir_hash, commodity.as_str().as_bytes());
                let units = 6 + ((item_hash % 13) as u32);
                if slot_i == 0 || margin > -1.0 {
                    let net_unit = margin - (p_orig * (cs.tariff_multiplier - 1.0) * 0.25)
                        + event_prem * p_orig * 0.1;
                    expected_profit_gold += net_unit * (units as f32);
                    cargo_manifest.push(CargoManifestItem {
                        commodity,
                        units,
                        origin_unit_price_gold: p_orig,
                        destination_unit_price_gold: p_dest,
                    });
                }
            }

            let hazard_guards = (cs.effective_hazard_01 * 8.0).ceil() as u8;
            let value_guards = if expected_profit_gold > 180.0 { 2 } else { 1 };
            escort_strength = (hazard_guards.saturating_add(value_guards)).clamp(1, 10);
        }

        let delay_mul = 1.0 + weather_hazard * 1.4 + cs.disruption_01 * 0.9;
        let estimated_transit_hours = ((c.base_transit_hours as f32) * delay_mul)
            .round()
            .max(1.0) as u32;

        let caravan_id = format!(
            "crv:{}:d{:03}:{:08x}",
            c.corridor_id,
            input.day_index,
            (dir_hash & 0xFFFF_FFFF) as u32
        );

        caravans.push(CaravanDispatch {
            caravan_id,
            corridor_id: c.corridor_id.to_string(),
            origin_polity_id: origin.to_string(),
            destination_polity_id: dest.to_string(),
            sub_biome_id: c.sub_biome_id.to_string(),
            status: cs.status,
            effective_hazard_01: cs.effective_hazard_01,
            tariff_multiplier: cs.tariff_multiplier,
            escort_strength,
            estimated_transit_hours,
            cargo_manifest,
            expected_profit_gold: round2(expected_profit_gold),
        });
    }

    caravans.sort_by(|a, b| a.caravan_id.cmp(&b.caravan_id));

    let average_route_hazard_01 = if corridor_statuses.is_empty() {
        0.0
    } else {
        round4((hazard_sum / (corridor_statuses.len() as f64)) as f32)
    };

    RegionalMarketSnapshot {
        world_seed: input.world_seed,
        day_index: input.day_index,
        weather: input.weather,
        markets,
        corridor_statuses,
        caravans,
        average_route_hazard_01,
        disrupted_corridor_count,
    }
}

/// Generates 3 to 6 deterministic regional guild bounty board contracts grounded in
/// ecological lair threats, predator outbreaks, disrupted trade corridors, scarce
/// commodities, and active world events.
pub fn generate_bounty_board_contracts(input: &BountyBoardRequest) -> BountyBoardSnapshot {
    let profile = find_polity_profile(&normalize_polity_id(&input.polity_id))
        .unwrap_or(&POLITY_PROFILES[2]);
    let polity_id = profile.id.to_string();
    let region_sub_biome = canonical_or_fallback_biome(
        &input.region_sub_biome_id,
        profile.home_sub_biome,
    );
    let danger = input.danger_tier.clamp(1, 5);
    let base_hash = compute_bounty_hash(
        input.world_seed,
        input.day_index,
        profile.id,
        &region_sub_biome,
    );

    let desired_count = match input.desired_count {
        Some(n) => n.clamp(MIN_BOUNTY_CONTRACTS, MAX_BOUNTY_CONTRACTS),
        None => {
            let signal_total = input.active_lair_threats.len()
                + input.predator_outbreaks.len()
                + input.disrupted_corridors.len()
                + input.scarce_commodities.len()
                + input.active_world_events.len();
            if signal_total >= 4 {
                MAX_BOUNTY_CONTRACTS
            } else if signal_total >= 2 {
                5
            } else {
                4 + ((base_hash % 2) as usize)
            }
        }
    };

    let mut candidates: Vec<(f32, BountyContract)> = Vec::new();

    // 1. Lair threats -> MonsterLairCull or BanditBounty.
    for lair in &input.active_lair_threats {
        let biome = canonical_or_fallback_biome(&lair.sub_biome_id, &region_sub_biome);
        let family = canonical_or_biome_species(&lair.family_id, &biome, base_hash);
        let pressure = clamp01(lair.raid_pressure_01);
        let lt = lair.lair_tier.clamp(1, 4).max(danger.min(3));
        let kind = if is_raider_humanoid(family) {
            BountyContractKind::BanditBounty
        } else {
            BountyContractKind::MonsterLairCull
        };
        let tier = if lt >= 4 || (pressure >= 0.88 && danger >= 4) {
            BountyTier::Boss
        } else if lt >= 3 || pressure >= 0.72 {
            BountyTier::T3
        } else if lt >= 2 || pressure >= 0.45 {
            BountyTier::T2
        } else {
            BountyTier::T1
        };
        let urgency = clamp01(0.45 + pressure * 0.50);
        let h = mix_u64(
            base_hash,
            format!("lair:{biome}:{}:{lt}", family.as_str()).as_bytes(),
        );
        let title = if kind == BountyContractKind::BanditBounty {
            format!("Clear {} Raiding Camp", humanize_snake(family.as_str()))
        } else {
            format!("Cull {} Lair", humanize_snake(family.as_str()))
        };
        let target_count = match tier {
            BountyTier::Boss => 1,
            BountyTier::T3 => 6,
            BountyTier::T2 => 5,
            BountyTier::T1 => 3,
        };
        candidates.push((
            1.20 + urgency * 0.50,
            build_contract(
                profile,
                input.day_index,
                kind,
                tier,
                title,
                &biome,
                family,
                target_count,
                None,
                None,
                urgency,
                "lair_raid_pressure",
                h,
            ),
        ));
    }

    // 2. Predator outbreaks -> BeastHunt.
    for out in &input.predator_outbreaks {
        let biome = canonical_or_fallback_biome(&out.sub_biome_id, &region_sub_biome);
        let family = canonical_or_biome_species(&out.family_id, &biome, base_hash ^ 0xA5);
        let pressure = clamp01(out.threat_pressure_01);
        let tier = if (pressure >= 0.82 && danger >= 3) || is_apex_species(family) && pressure >= 0.65 {
            BountyTier::Boss
        } else if pressure >= 0.62 || out.headcount >= 12 {
            BountyTier::T3
        } else if pressure >= 0.35 || out.headcount >= 6 {
            BountyTier::T2
        } else {
            BountyTier::T1
        };
        let urgency = clamp01(0.42 + pressure * 0.52);
        let h = mix_u64(
            base_hash,
            format!("outbreak:{biome}:{}:{}", family.as_str(), out.headcount).as_bytes(),
        );
        let title = if tier == BountyTier::Boss {
            format!("Slay Alpha {}", humanize_snake(family.as_str()))
        } else {
            format!("Hunt {} Pack", humanize_snake(family.as_str()))
        };
        let target_count = if tier == BountyTier::Boss {
            1
        } else {
            out.headcount.clamp(2, 8)
        };
        candidates.push((
            1.15 + urgency * 0.48,
            build_contract(
                profile,
                input.day_index,
                BountyContractKind::BeastHunt,
                tier,
                title,
                &biome,
                family,
                target_count,
                None,
                None,
                urgency,
                "predator_outbreak",
                h,
            ),
        ));
    }

    // 3. Disrupted corridors -> CaravanEscort or BanditBounty.
    for dc in &input.disrupted_corridors {
        let corridor = find_corridor(&normalize_id(&dc.corridor_id));
        let fallback_biome = corridor
            .map(|c| c.sub_biome_id)
            .unwrap_or(region_sub_biome.as_str());
        let biome = canonical_or_fallback_biome(&dc.sub_biome_id, fallback_biome);
        let sev = clamp01(dc.severity_01);
        let is_ambush = matches!(dc.active_event, Some(WorldEventKind::CaravanAmbush));
        let kind = if is_ambush {
            BountyContractKind::BanditBounty
        } else {
            BountyContractKind::CaravanEscort
        };
        let family = if is_ambush {
            WildMonsterSpecies::Bandit
        } else {
            biome_guardian_species(&biome, base_hash ^ 0x5A)
        };
        let tier = if sev >= 0.78 {
            BountyTier::T3
        } else if sev >= 0.42 || danger >= 2 {
            BountyTier::T2
        } else {
            BountyTier::T1
        };
        let urgency = clamp01(0.40 + sev * 0.54);
        let cid = normalize_id(&dc.corridor_id);
        let h = mix_u64(base_hash, format!("corridor:{cid}:{biome}").as_bytes());
        let corridor_label = if cid.is_empty() {
            humanize_snake(&biome)
        } else {
            humanize_snake(&cid)
        };
        let title = if kind == BountyContractKind::CaravanEscort {
            format!("Escort {} Caravan", corridor_label)
        } else {
            format!("Break {} Ambushers", corridor_label)
        };
        let commodity = profile.imports.first().copied();
        candidates.push((
            1.12 + urgency * 0.45,
            build_contract(
                profile,
                input.day_index,
                kind,
                tier,
                title,
                &biome,
                family,
                if kind == BountyContractKind::CaravanEscort {
                    1
                } else {
                    4
                },
                commodity,
                if cid.is_empty() { None } else { Some(cid) },
                urgency,
                "disrupted_corridor",
                h,
            ),
        ));
    }

    // 4. Scarce commodities -> RareHarvest.
    for commodity in &input.scarce_commodities {
        let biome = commodity_source_biome(*commodity);
        let family = biome_guardian_species(biome, base_hash ^ (*commodity as u64 + 17));
        let tier = if matches!(
            commodity,
            TradeCommodity::MithrilIngot | TradeCommodity::ArcaneCrystal
        ) || danger >= 3
        {
            BountyTier::T3
        } else if matches!(commodity, TradeCommodity::MoonSilk | TradeCommodity::SunSpices)
            || danger >= 2
        {
            BountyTier::T2
        } else {
            BountyTier::T1
        };
        let urgency = if tier == BountyTier::T3 { 0.72 } else { 0.54 };
        let h = mix_u64(base_hash, format!("harvest:{}", commodity.as_str()).as_bytes());
        let title = format!("Secure {} Supply", humanize_snake(commodity.as_str()));
        candidates.push((
            0.96 + urgency * 0.35,
            build_contract(
                profile,
                input.day_index,
                BountyContractKind::RareHarvest,
                tier,
                title,
                biome,
                family,
                match tier {
                    BountyTier::T1 => 4,
                    BountyTier::T2 => 3,
                    BountyTier::T3 | BountyTier::Boss => 2,
                },
                Some(*commodity),
                None,
                urgency,
                "scarce_commodity",
                h,
            ),
        ));
    }

    // 5. World event contracts -> RelicRecovery / MonsterLairCull / BeastHunt.
    for &ev in &input.active_world_events {
        let (kind, biome, family, tier, title) = match ev {
            WorldEventKind::SideWellDeepBreach => (
                BountyContractKind::RelicRecovery,
                "deepwell_salt_karst_darkriver",
                WildMonsterSpecies::Kobold,
                if danger >= 3 { BountyTier::T3 } else { BountyTier::T2 },
                "Recover Sealed Well Chart".to_string(),
            ),
            WorldEventKind::CinderCultRitualSurge => (
                BountyContractKind::RelicRecovery,
                "cinder_charred_thicket",
                WildMonsterSpecies::FireElemental,
                BountyTier::T3,
                "Seize Ritual Brazier Core".to_string(),
            ),
            WorldEventKind::SunkenBellMistProcession => (
                BountyContractKind::RelicRecovery,
                "mistfen_willow_mire",
                WildMonsterSpecies::Ghost,
                BountyTier::T2,
                "Reclaim Sunken Bell Seal".to_string(),
            ),
            WorldEventKind::ApexBeastTerritoryHunt => (
                BountyContractKind::BeastHunt,
                region_sub_biome.as_str(),
                biome_apex_species(&region_sub_biome, base_hash),
                BountyTier::Boss,
                "Claim Apex Territory Trophy".to_string(),
            ),
            WorldEventKind::WarbandRaidMarch => (
                BountyContractKind::BanditBounty,
                region_sub_biome.as_str(),
                WildMonsterSpecies::Orc,
                BountyTier::T3,
                "Intercept Warband Vanguard".to_string(),
            ),
            WorldEventKind::CaravanAmbush => (
                BountyContractKind::CaravanEscort,
                region_sub_biome.as_str(),
                WildMonsterSpecies::Bandit,
                BountyTier::T2,
                "Guard Relief Supply Train".to_string(),
            ),
            WorldEventKind::WayfarerMerchantBivouac => (
                BountyContractKind::RareHarvest,
                region_sub_biome.as_str(),
                biome_guardian_species(&region_sub_biome, base_hash ^ 0x33),
                BountyTier::T1,
                "Gather Wayfarer Provisions".to_string(),
            ),
        };
        let h = mix_u64(base_hash, format!("wev:{}", ev.as_str()).as_bytes());
        let urgency = match tier {
            BountyTier::Boss => 0.94,
            BountyTier::T3 => 0.80,
            BountyTier::T2 => 0.62,
            BountyTier::T1 => 0.42,
        };
        candidates.push((
            1.02 + urgency * 0.40,
            build_contract(
                profile,
                input.day_index,
                kind,
                tier,
                title,
                biome,
                family,
                if tier == BountyTier::Boss { 1 } else { 3 },
                None,
                None,
                urgency,
                "world_event",
                h,
            ),
        ));
    }

    // 6. Seeded frontier patrol fallback pool guaranteeing 3..=6 diverse contracts.
    for (slot_idx, kind) in BountyContractKind::ALL.iter().copied().enumerate() {
        let h = mix_u64(base_hash, format!("ambient:{slot_idx}:{}", kind.as_str()).as_bytes());
        let biome = if slot_idx == 0 {
            region_sub_biome.as_str()
        } else {
            let nbr_idx = (h as usize) % CANONICAL_SUB_BIOMES.len();
            CANONICAL_SUB_BIOMES[nbr_idx]
        };
        let (family, tier, title, commodity, corridor_opt, count) = match kind {
            BountyContractKind::MonsterLairCull => {
                let f = biome_guardian_species(biome, h);
                (
                    f,
                    tier_from_danger(danger, false),
                    format!("Suppress {} Den", humanize_snake(f.as_str())),
                    None,
                    None,
                    4,
                )
            }
            BountyContractKind::CaravanEscort => {
                let cor = polity_primary_corridor(profile.id, h);
                let f = biome_guardian_species(cor.sub_biome_id, h ^ 0x19);
                (
                    f,
                    tier_from_danger(danger, false),
                    format!("Escort {} Convoy", humanize_snake(cor.corridor_id)),
                    profile.imports.first().copied(),
                    Some(cor.corridor_id.to_string()),
                    1,
                )
            }
            BountyContractKind::BanditBounty => (
                WildMonsterSpecies::Bandit,
                tier_from_danger(danger, false),
                "Subdue Highway Outlaws".to_string(),
                None,
                None,
                4,
            ),
            BountyContractKind::RareHarvest => {
                let comm = profile.imports[(h as usize) % profile.imports.len()];
                let b = commodity_source_biome(comm);
                let f = biome_guardian_species(b, h ^ 0x71);
                (
                    f,
                    tier_from_danger(danger, false),
                    format!("Harvest {} Stock", humanize_snake(comm.as_str())),
                    Some(comm),
                    None,
                    3,
                )
            }
            BountyContractKind::RelicRecovery => {
                let f = biome_guardian_species("underdark_mycelium_cavern", h);
                (
                    f,
                    if danger >= 2 {
                        BountyTier::T2
                    } else {
                        BountyTier::T1
                    },
                    "Recover Survey Relic".to_string(),
                    None,
                    None,
                    1,
                )
            }
            BountyContractKind::BeastHunt => {
                let is_boss = danger >= 4 && (h % 3 == 0);
                let f = if is_boss {
                    biome_apex_species(biome, h)
                } else {
                    biome_guardian_species(biome, h)
                };
                (
                    f,
                    tier_from_danger(danger, is_boss),
                    format!("Track {} Threat", humanize_snake(f.as_str())),
                    None,
                    None,
                    if is_boss { 1 } else { 3 },
                )
            }
        };
        let target_biome = match (kind, commodity) {
            (BountyContractKind::CaravanEscort, _) => {
                polity_primary_corridor(profile.id, h).sub_biome_id
            }
            (BountyContractKind::RareHarvest, Some(comm)) => commodity_source_biome(comm),
            (BountyContractKind::RelicRecovery, _) => "underdark_mycelium_cavern",
            _ => biome,
        };
        let urgency = 0.28 + hash_unit_f32(h) * 0.24;
        candidates.push((
            0.40 + (slot_idx == 0) as u8 as f32 * 0.08 + hash_unit_f32(h) * 0.15,
            build_contract(
                profile,
                input.day_index,
                kind,
                tier,
                title,
                target_biome,
                family,
                count,
                commodity,
                corridor_opt,
                urgency,
                "frontier_patrol",
                h,
            ),
        ));
    }

    candidates.sort_by(|a, b| {
        b.0.total_cmp(&a.0)
            .then_with(|| a.1.contract_id.cmp(&b.1.contract_id))
    });

    let mut contracts = Vec::with_capacity(desired_count);
    let mut seen_keys: BTreeSet<(BountyContractKind, String, String)> = BTreeSet::new();
    let mut seen_ids: BTreeSet<String> = BTreeSet::new();

    for (_, contract) in candidates {
        if contracts.len() >= desired_count {
            break;
        }
        let dedup_key = (
            contract.kind,
            contract.target_biome_id.clone(),
            contract.target_family_id.clone(),
        );
        if seen_keys.contains(&dedup_key) || seen_ids.contains(&contract.contract_id) {
            continue;
        }
        seen_keys.insert(dedup_key);
        seen_ids.insert(contract.contract_id.clone());
        contracts.push(contract);
    }

    let highest_tier = contracts
        .iter()
        .map(|c| c.tier)
        .max()
        .unwrap_or(BountyTier::T1);

    BountyBoardSnapshot {
        world_seed: input.world_seed,
        day_index: input.day_index,
        polity_id,
        region_sub_biome_id: region_sub_biome,
        contracts,
        refresh_day: input.day_index.saturating_add(1),
        highest_tier,
    }
}

/// JSON wire wrapper around [`evaluate_polity_diplomacy`] for GDExt bridge calls.
pub fn evaluate_polity_diplomacy_json(input_json: &str) -> Result<String, String> {
    let trimmed = input_json.trim();
    if trimmed.is_empty() {
        return Err("diplomacy input JSON is empty".to_string());
    }
    let input: DiplomacyTickInput = serde_json::from_str(trimmed)
        .map_err(|err| format!("invalid diplomacy input JSON: {err}"))?;
    let snapshot = evaluate_polity_diplomacy(&input);
    serde_json::to_string(&snapshot)
        .map_err(|err| format!("failed to serialize diplomacy snapshot: {err}"))
}

/// JSON wire wrapper around [`solve_trade_route_prices`] for GDExt bridge calls.
pub fn solve_trade_route_prices_json(input_json: &str) -> Result<String, String> {
    let trimmed = input_json.trim();
    if trimmed.is_empty() {
        return Err("trade route input JSON is empty".to_string());
    }
    let input: TradeRouteTickInput = serde_json::from_str(trimmed)
        .map_err(|err| format!("invalid trade route input JSON: {err}"))?;
    let snapshot = solve_trade_route_prices(&input);
    serde_json::to_string(&snapshot)
        .map_err(|err| format!("failed to serialize regional market snapshot: {err}"))
}

/// JSON wire wrapper around [`generate_bounty_board_contracts`] for GDExt bridge calls.
pub fn generate_bounty_board_contracts_json(input_json: &str) -> Result<String, String> {
    let trimmed = input_json.trim();
    if trimmed.is_empty() {
        return Err("bounty board input JSON is empty".to_string());
    }
    let request: BountyBoardRequest = serde_json::from_str(trimmed)
        .map_err(|err| format!("invalid bounty board input JSON: {err}"))?;
    let snapshot = generate_bounty_board_contracts(&request);
    serde_json::to_string(&snapshot)
        .map_err(|err| format!("failed to serialize bounty board snapshot: {err}"))
}

#[allow(clippy::too_many_arguments)]
fn build_contract(
    profile: &PolityProfile,
    day_index: u32,
    kind: BountyContractKind,
    tier: BountyTier,
    title: String,
    target_biome_id: &str,
    family: WildMonsterSpecies,
    target_count: u32,
    target_commodity: Option<TradeCommodity>,
    corridor_id: Option<String>,
    urgency_01: f32,
    source_reason: &str,
    hash: u64,
) -> BountyContract {
    let urgency = round4(clamp01(urgency_01));
    let jitter = hash_unit_f32(hash);

    let (reward_gold, reputation_delta, lifespan_days) = match tier {
        BountyTier::T1 => (
            (35.0 + urgency * 30.0 + jitter * 15.0).round().clamp(35.0, 80.0) as u32,
            (10.0 + urgency * 6.0 + jitter * 2.0).round().clamp(10.0, 18.0) as i32,
            6u32,
        ),
        BountyTier::T2 => (
            (95.0 + urgency * 50.0 + jitter * 25.0).round().clamp(95.0, 170.0) as u32,
            (20.0 + urgency * 8.0 + jitter * 4.0).round().clamp(20.0, 32.0) as i32,
            5u32,
        ),
        BountyTier::T3 => (
            (200.0 + urgency * 95.0 + jitter * 45.0).round().clamp(200.0, 340.0) as u32,
            (35.0 + urgency * 12.0 + jitter * 5.0).round().clamp(35.0, 52.0) as i32,
            4u32,
        ),
        BountyTier::Boss => (
            (420.0 + urgency * 220.0 + jitter * 110.0).round().clamp(420.0, 750.0) as u32,
            (60.0 + urgency * 20.0 + jitter * 10.0).round().clamp(60.0, 90.0) as i32,
            3u32,
        ),
    };

    let contract_id = format!(
        "bty:{}:{}:d{:03}:{:08x}",
        profile.short_code,
        kind.as_str(),
        day_index,
        (hash & 0xFFFF_FFFF) as u32
    );

    BountyContract {
        contract_id,
        issuer_polity_id: profile.id.to_string(),
        kind,
        tier,
        title,
        target_biome_id: target_biome_id.to_string(),
        target_family_id: family.as_str().to_string(),
        target_count: target_count.max(1),
        target_commodity,
        corridor_id,
        reward_gold,
        reputation_delta,
        expires_day: day_index.saturating_add(lifespan_days),
        urgency_01: urgency,
        source_reason: source_reason.to_string(),
    }
}

fn baseline_pair_relation(polity_a: &str, polity_b: &str) -> f32 {
    match (polity_a, polity_b) {
        // Sharpest canonical tension: Copperanvil mining runoff vs Emerald Bough aquifers.
        ("commonwealth_copperanvil", "concord_emerald_bough") => -0.35,
        // Mountain smiths arming the frost pass garrison.
        ("commonwealth_copperanvil", "marches_ironthorn") => 0.34,
        // Deepwell lift tariffs vs blue-vein silver assay leverage.
        ("commonwealth_copperanvil", "kingdom_greyharbor_south") => 0.12,
        ("commonwealth_copperanvil", "kingdom_morningstar") => 0.10,
        ("commonwealth_copperanvil", "neutral_steppe_nomad_khanate") => 0.22,
        // River timber & grain accord.
        ("concord_emerald_bough", "kingdom_morningstar") => 0.32,
        ("concord_emerald_bough", "kingdom_greyharbor_south") => 0.26,
        ("concord_emerald_bough", "marches_ironthorn") => -0.08,
        ("concord_emerald_bough", "neutral_steppe_nomad_khanate") => 0.04,
        // Grain & winter coal leverage between Morningstar and Ironthorn.
        ("kingdom_morningstar", "marches_ironthorn") => -0.18,
        // Freeport customs jurisdiction friction.
        ("kingdom_greyharbor_south", "kingdom_morningstar") => 0.08,
        ("kingdom_greyharbor_south", "marches_ironthorn") => 0.16,
        ("kingdom_greyharbor_south", "neutral_steppe_nomad_khanate") => 0.30,
        ("kingdom_morningstar", "neutral_steppe_nomad_khanate") => 0.14,
        ("marches_ironthorn", "neutral_steppe_nomad_khanate") => 0.18,
        _ => 0.0,
    }
}

/// Strictly monotonic decreasing tariff multiplier over `[-1.0, 1.0]`, bounded to `0.85..=1.65`.
fn compute_tariff_multiplier(stance: DiplomaticStance, relation_score: f32) -> f32 {
    let s = clamp_range(relation_score, -1.0, 1.0);
    let raw = match stance {
        DiplomaticStance::Allied => (0.93 - (s - 0.65) * 0.22).clamp(0.85, 0.95),
        DiplomaticStance::Friendly => (1.10 - (s - 0.25) * 0.35).clamp(0.96, 1.10),
        DiplomaticStance::Neutral => (1.29 - (s + 0.20) * 0.35).clamp(1.13, 1.29),
        DiplomaticStance::Tense => (1.48 - (s + 0.50) * 0.35).clamp(1.37, 1.48),
        DiplomaticStance::Embargoed => (1.62 - (s + 0.80) * 0.25).clamp(1.54, 1.62),
        DiplomaticStance::AtWar => MAX_TARIFF_MULTIPLIER,
    };
    round4(raw.clamp(MIN_TARIFF_MULTIPLIER, MAX_TARIFF_MULTIPLIER))
}

/// Strictly monotonic increasing caravan safety modifier over `[-1.0, 1.0]`, bounded to `0.25..=1.25`.
fn compute_caravan_safety_modifier(stance: DiplomaticStance, relation_score: f32) -> f32 {
    let s = clamp_range(relation_score, -1.0, 1.0);
    let adj = match stance {
        DiplomaticStance::Allied => 0.07,
        DiplomaticStance::Friendly => 0.03,
        DiplomaticStance::Neutral => 0.00,
        DiplomaticStance::Tense => -0.05,
        DiplomaticStance::Embargoed => -0.10,
        DiplomaticStance::AtWar => -0.15,
    };
    round4((0.72 + s * 0.46 + adj).clamp(MIN_CARAVAN_SAFETY_MODIFIER, MAX_CARAVAN_SAFETY_MODIFIER))
}

fn weather_hazard_penalty(weather: SocietyWeather, is_ashfall: bool, is_foggy: bool) -> f32 {
    let base = match weather {
        SocietyWeather::Clear => 0.0,
        SocietyWeather::Rain => 0.06,
        SocietyWeather::Snow => 0.14,
        SocietyWeather::Storm => 0.24,
    };
    let ash = if is_ashfall { 0.18 } else { 0.0 };
    let fog = if is_foggy { 0.08 } else { 0.0 };
    base + ash + fog
}

fn weather_price_premium(weather: SocietyWeather, is_ashfall: bool, is_foggy: bool) -> f32 {
    let base = match weather {
        SocietyWeather::Clear => 0.0,
        SocietyWeather::Rain => 0.04,
        SocietyWeather::Snow => 0.10,
        SocietyWeather::Storm => 0.16,
    };
    let ash = if is_ashfall { 0.14 } else { 0.0 };
    let fog = if is_foggy { 0.05 } else { 0.0 };
    base + ash + fog
}

fn world_event_hazard_delta(kind: WorldEventKind) -> f32 {
    match kind {
        WorldEventKind::WarbandRaidMarch => 0.32,
        WorldEventKind::CaravanAmbush => 0.28,
        WorldEventKind::CinderCultRitualSurge => 0.22,
        WorldEventKind::SideWellDeepBreach => 0.20,
        WorldEventKind::ApexBeastTerritoryHunt => 0.18,
        WorldEventKind::SunkenBellMistProcession => 0.14,
        WorldEventKind::WayfarerMerchantBivouac => -0.06,
    }
}

fn world_event_price_delta(kind: WorldEventKind) -> f32 {
    match kind {
        WorldEventKind::WarbandRaidMarch => 0.30,
        WorldEventKind::CaravanAmbush => 0.26,
        WorldEventKind::CinderCultRitualSurge => 0.22,
        WorldEventKind::SideWellDeepBreach => 0.20,
        WorldEventKind::ApexBeastTerritoryHunt => 0.18,
        WorldEventKind::SunkenBellMistProcession => 0.14,
        WorldEventKind::WayfarerMerchantBivouac => -0.06,
    }
}

fn merge_severe_event(a: Option<WorldEventKind>, b: Option<WorldEventKind>) -> Option<WorldEventKind> {
    match (a, b) {
        (Some(ea), Some(eb)) => {
            if world_event_hazard_delta(eb) > world_event_hazard_delta(ea) {
                Some(eb)
            } else {
                Some(ea)
            }
        }
        (Some(ea), None) => Some(ea),
        (None, Some(eb)) => Some(eb),
        (None, None) => None,
    }
}

fn normalize_polity_id(raw: &str) -> String {
    let norm = normalize_id(raw);
    match norm.as_str() {
        "hub_grand_freeport" | "pilot_port_hydro_megacity" => {
            "kingdom_greyharbor_south".to_string()
        }
        "capital_morningstar_dawncrest" => "kingdom_morningstar".to_string(),
        "capital_emeraldbough_whitebirch" => "concord_emerald_bough".to_string(),
        "capital_copperanvil_ironvein" => "commonwealth_copperanvil".to_string(),
        "capital_ironthorn_frostgate" => "marches_ironthorn".to_string(),
        "town_steppe" => "neutral_steppe_nomad_khanate".to_string(),
        _ => norm,
    }
}

fn canonical_polity_pair(raw_a: &str, raw_b: &str) -> Option<(String, String)> {
    let a = normalize_polity_id(raw_a);
    let b = normalize_polity_id(raw_b);
    if a == b || find_polity_profile(&a).is_none() || find_polity_profile(&b).is_none() {
        return None;
    }
    if a < b {
        Some((a, b))
    } else {
        Some((b, a))
    }
}

fn find_polity_profile(normalized_id: &str) -> Option<&'static PolityProfile> {
    POLITY_PROFILES.iter().find(|p| p.id == normalized_id)
}

fn find_corridor(normalized_id: &str) -> Option<&'static TradeCorridorDef> {
    CANONICAL_CORRIDORS
        .iter()
        .find(|c| c.corridor_id == normalized_id)
}

fn polity_primary_corridor(polity_id: &str, hash: u64) -> &'static TradeCorridorDef {
    let matching: Vec<&'static TradeCorridorDef> = CANONICAL_CORRIDORS
        .iter()
        .filter(|c| c.polity_a == polity_id || c.polity_b == polity_id)
        .collect();
    if matching.is_empty() {
        &CANONICAL_CORRIDORS[0]
    } else {
        matching[(hash as usize) % matching.len()]
    }
}

fn normalize_sub_biome_id(raw: &str) -> String {
    normalize_id(raw)
}

fn canonical_or_fallback_biome(raw: &str, fallback: &str) -> String {
    let norm = normalize_sub_biome_id(raw);
    if CANONICAL_SUB_BIOMES.contains(&norm.as_str()) {
        norm
    } else if CANONICAL_SUB_BIOMES.contains(&fallback) {
        fallback.to_string()
    } else {
        CANONICAL_SUB_BIOMES[0].to_string()
    }
}

fn canonical_or_biome_species(raw: &str, biome_id: &str, hash: u64) -> WildMonsterSpecies {
    let norm = normalize_id(raw);
    if let Some(found) = ALL_WILD_MONSTER_SPECIES
        .iter()
        .copied()
        .find(|s| s.as_str() == norm)
    {
        return found;
    }
    biome_guardian_species(biome_id, hash)
}

fn biome_guardian_species(biome_id: &str, hash: u64) -> WildMonsterSpecies {
    match biome_id {
        "alpine_frost_ridge" => {
            pick_species(&[WildMonsterSpecies::SnowLeopard, WildMonsterSpecies::Troll], hash)
        }
        "amber_canyon_badlands" => {
            pick_species(&[WildMonsterSpecies::Ogre, WildMonsterSpecies::Orc], hash)
        }
        "ancient_dense_pinewood" => {
            pick_species(&[WildMonsterSpecies::Wolf, WildMonsterSpecies::Bear], hash)
        }
        "birch_sunlit_grove" => {
            pick_species(&[WildMonsterSpecies::WildBoar, WildMonsterSpecies::Treant], hash)
        }
        "cinder_charred_thicket" => pick_species(
            &[WildMonsterSpecies::FireElemental, WildMonsterSpecies::Dragonkin],
            hash,
        ),
        "coastal_saltmarsh_harbor" => {
            pick_species(&[WildMonsterSpecies::Lizardfolk, WildMonsterSpecies::Harpy], hash)
        }
        "dawncrest_alluvial_farmland" => {
            pick_species(&[WildMonsterSpecies::Bandit, WildMonsterSpecies::Wolf], hash)
        }
        "deepwell_salt_karst_darkriver" => {
            pick_species(&[WildMonsterSpecies::Kobold, WildMonsterSpecies::Slime], hash)
        }
        "highland_windswept_larch" => {
            pick_species(&[WildMonsterSpecies::Goatman, WildMonsterSpecies::Griffin], hash)
        }
        "mistfen_willow_mire" => {
            pick_species(&[WildMonsterSpecies::Ghoul, WildMonsterSpecies::Ghost], hash)
        }
        "steppe_windgrass_plateau" => {
            pick_species(&[WildMonsterSpecies::Goblin, WildMonsterSpecies::Boarfolk], hash)
        }
        "underdark_mycelium_cavern" => pick_species(
            &[
                WildMonsterSpecies::SilversilkSpider,
                WildMonsterSpecies::CaveSpider,
                WildMonsterSpecies::Antfolk,
            ],
            hash,
        ),
        _ => WildMonsterSpecies::Wolf,
    }
}

fn biome_apex_species(biome_id: &str, hash: u64) -> WildMonsterSpecies {
    match biome_id {
        "alpine_frost_ridge" => pick_species(
            &[
                WildMonsterSpecies::IceElemental,
                WildMonsterSpecies::SnowLeopard,
            ],
            hash,
        ),
        "cinder_charred_thicket" => pick_species(
            &[
                WildMonsterSpecies::Dragonkin,
                WildMonsterSpecies::FireElemental,
            ],
            hash,
        ),
        "mistfen_willow_mire" => {
            pick_species(&[WildMonsterSpecies::Troll, WildMonsterSpecies::Vampire], hash)
        }
        "underdark_mycelium_cavern" => pick_species(
            &[
                WildMonsterSpecies::SilversilkSpider,
                WildMonsterSpecies::Vampire,
            ],
            hash,
        ),
        "birch_sunlit_grove" | "ancient_dense_pinewood" => {
            pick_species(&[WildMonsterSpecies::Treant, WildMonsterSpecies::Bear], hash)
        }
        _ => pick_species(&[WildMonsterSpecies::Griffin, WildMonsterSpecies::Troll], hash),
    }
}

fn commodity_source_biome(commodity: TradeCommodity) -> &'static str {
    match commodity {
        TradeCommodity::Timber => "birch_sunlit_grove",
        TradeCommodity::IronOre => "amber_canyon_badlands",
        TradeCommodity::MithrilIngot => "deepwell_salt_karst_darkriver",
        TradeCommodity::SunSpices => "coastal_saltmarsh_harbor",
        TradeCommodity::MoonSilk => "underdark_mycelium_cavern",
        TradeCommodity::SaltedCod => "coastal_saltmarsh_harbor",
        TradeCommodity::ArcaneCrystal => "cinder_charred_thicket",
        TradeCommodity::HighlandWool => "highland_windswept_larch",
    }
}

fn is_raider_humanoid(species: WildMonsterSpecies) -> bool {
    matches!(
        species,
        WildMonsterSpecies::Bandit
            | WildMonsterSpecies::Goblin
            | WildMonsterSpecies::Orc
            | WildMonsterSpecies::Boarfolk
    )
}

fn is_apex_species(species: WildMonsterSpecies) -> bool {
    matches!(
        species,
        WildMonsterSpecies::Bear
            | WildMonsterSpecies::Dragonkin
            | WildMonsterSpecies::FireElemental
            | WildMonsterSpecies::Griffin
            | WildMonsterSpecies::IceElemental
            | WildMonsterSpecies::Ogre
            | WildMonsterSpecies::SnowLeopard
            | WildMonsterSpecies::Treant
            | WildMonsterSpecies::Troll
            | WildMonsterSpecies::Vampire
    )
}

fn tier_from_danger(danger: u8, boss_eligible: bool) -> BountyTier {
    if boss_eligible && danger >= 4 {
        BountyTier::Boss
    } else if danger >= 3 {
        BountyTier::T3
    } else if danger == 2 {
        BountyTier::T2
    } else {
        BountyTier::T1
    }
}

fn pick_species(pool: &[WildMonsterSpecies], hash: u64) -> WildMonsterSpecies {
    if pool.is_empty() {
        WildMonsterSpecies::Wolf
    } else {
        pool[(hash as usize) % pool.len()]
    }
}

fn humanize_snake(raw: &str) -> String {
    raw.split('_')
        .filter(|part| !part.is_empty())
        .map(|part| {
            let mut chars = part.chars();
            match chars.next() {
                None => String::new(),
                Some(first) => {
                    let mut s = String::with_capacity(part.len());
                    s.push(first.to_ascii_uppercase());
                    s.push_str(chars.as_str());
                    s
                }
            }
        })
        .collect::<Vec<String>>()
        .join(" ")
}

fn normalize_id(raw: &str) -> String {
    raw.trim().to_ascii_lowercase()
}

fn mean_f32(values: Option<&[f32]>, fallback: f32) -> f32 {
    let Some(slice) = values else {
        return fallback;
    };
    if slice.is_empty() {
        return fallback;
    }
    let mut sum = 0.0f64;
    let mut count = 0usize;
    for &v in slice {
        if v.is_finite() {
            sum += f64::from(v);
            count += 1;
        }
    }
    if count == 0 {
        fallback
    } else {
        (sum / (count as f64)) as f32
    }
}

fn compute_pair_hash(seed: u64, day_index: u32, a: &str, b: &str, tag: &[u8]) -> u64 {
    let mut h: u64 = 0xCBF2_9CE4_8422_2325;
    h = fnv1a_update(h, &seed.to_le_bytes());
    h = fnv1a_update(h, &day_index.to_le_bytes());
    h = fnv1a_update(h, a.as_bytes());
    h = fnv1a_update(h, &[0xFF]);
    h = fnv1a_update(h, b.as_bytes());
    h = fnv1a_update(h, &[0xFE]);
    h = fnv1a_update(h, tag);
    xorshift64_star(h)
}

fn compute_market_hash(seed: u64, day_index: u32, polity_id: &str, commodity: &str) -> u64 {
    let mut h: u64 = 0xCBF2_9CE4_8422_2325;
    h = fnv1a_update(h, &seed.to_le_bytes());
    h = fnv1a_update(h, &day_index.to_le_bytes());
    h = fnv1a_update(h, polity_id.as_bytes());
    h = fnv1a_update(h, &[0xFD]);
    h = fnv1a_update(h, commodity.as_bytes());
    xorshift64_star(h)
}

fn compute_bounty_hash(seed: u64, day_index: u32, polity_id: &str, biome_id: &str) -> u64 {
    let mut h: u64 = 0xCBF2_9CE4_8422_2325;
    h = fnv1a_update(h, &seed.to_le_bytes());
    h = fnv1a_update(h, &day_index.to_le_bytes());
    h = fnv1a_update(h, polity_id.as_bytes());
    h = fnv1a_update(h, &[0xFC]);
    h = fnv1a_update(h, biome_id.as_bytes());
    xorshift64_star(h)
}

fn mix_u64(base: u64, tag: &[u8]) -> u64 {
    xorshift64_star(fnv1a_update(base, tag))
}

fn fnv1a_update(mut hash: u64, bytes: &[u8]) -> u64 {
    for &b in bytes {
        hash ^= u64::from(b);
        hash = hash.wrapping_mul(0x0000_0100_0000_01B3);
    }
    hash
}

fn xorshift64_star(mut x: u64) -> u64 {
    if x == 0 {
        x = 0x9E37_79B9_7F4A_7C15;
    }
    x ^= x >> 12;
    x ^= x << 25;
    x ^= x >> 27;
    x.wrapping_mul(0x2545_F491_4F6C_DD1D)
}

fn hash_unit_f32(hash: u64) -> f32 {
    let top24 = (hash >> 40) as u32;
    (top24 as f32) / ((1u32 << 24) as f32)
}

fn clamp01(value: f32) -> f32 {
    clamp_range(value, 0.0, 1.0)
}

fn clamp_range(value: f32, min_v: f32, max_v: f32) -> f32 {
    if value.is_finite() {
        value.clamp(min_v, max_v)
    } else {
        0.0
    }
}

fn sanitize_non_negative(value: f32) -> f32 {
    if value.is_finite() && value > 0.0 {
        value
    } else {
        0.0
    }
}

fn round2(value: f32) -> f32 {
    if value.is_finite() {
        (value * 100.0).round() / 100.0
    } else {
        0.0
    }
}

fn round4(value: f32) -> f32 {
    if value.is_finite() {
        (value * 10000.0).round() / 10000.0
    } else {
        0.0
    }
}

const fn default_one_u32() -> u32 {
    1
}

const fn default_one_u8() -> u8 {
    1
}
