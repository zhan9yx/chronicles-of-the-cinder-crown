//! Deterministic procedural dungeon delve layout, regional quest chain, and
//! exploration discovery progression engine for Chronicles of the Cinder Crown.
//!
//! Connects the 12 canonical sub-biomes (`ecosystem_migration::CANONICAL_SUB_BIOMES`),
//! sub-biome adjacency corridors (`ecosystem_migration::canonical_sub_biome_corridors`),
//! 6 canonical trading polities (`faction_economy_contracts::CANONICAL_POLITIES`),
//! 35 wild monster species (`ecology_ai::WildMonsterSpecies`), bounty difficulty tiers
//! (`faction_economy_contracts::BountyTier`), dynamic world events
//! (`world_event_scheduler::WorldEventKind`), and 14 Deepwell outer side shafts
//! (`deepwell::DEEPWELL_OUTER_SIDE_SHAFTS`) with the canonical dungeon asset packs.
//!
//! Pure deterministic Rust with zero `unsafe`, zero `.unwrap()`, zero `.expect()`,
//! zero `panic!()`, zero `std::time`, and zero `HashMap`/`HashSet` iteration
//! non-determinism. All hashes use FNV-1a + `xorshift64*` and all ordered
//! collections use `BTreeMap` and `BTreeSet`.

use crate::deepwell::DEEPWELL_OUTER_SIDE_SHAFTS;
use crate::ecology_ai::{ALL_WILD_MONSTER_SPECIES, WildMonsterSpecies};
use crate::ecosystem_migration::{CANONICAL_SUB_BIOMES, canonical_sub_biome_corridors};
use crate::faction_economy_contracts::{BountyTier, CANONICAL_POLITIES};
use crate::world_event_scheduler::WorldEventKind;
use serde::{Deserialize, Serialize};
use std::collections::{BTreeMap, BTreeSet};

/// Minimum number of chambers produced by [`generate_dungeon_delve_plan`].
pub const MIN_DELVE_CHAMBERS: usize = 5;

/// Maximum number of chambers produced by [`generate_dungeon_delve_plan`].
pub const MAX_DELVE_CHAMBERS: usize = 9;

/// Minimum number of stages produced by [`compose_regional_quest_chain`].
pub const MIN_QUEST_CHAIN_STAGES: usize = 3;

/// Maximum number of stages produced by [`compose_regional_quest_chain`].
pub const MAX_QUEST_CHAIN_STAGES: usize = 5;

/// Maximum number of prioritized frontier hints emitted by [`evaluate_exploration_discovery`].
pub const MAX_FRONTIER_HINTS: usize = 4;

/// Canonical dungeon pack identifier for entrance portals and sealed doors.
pub const PACK_DUNGEON_ENTRANCES: &str = "pack_dungeon_entrances_and_portals";

/// Canonical dungeon pack identifier for traps, lifts, and seal obelisks.
pub const PACK_DUNGEON_DELVER_TRAPS: &str = "pack_dungeon_delver_and_traps";

/// Canonical dungeon pack identifier for chamber setpieces and altars.
pub const PACK_DUNGEON_CHAMBER_SETPIECES: &str = "pack_dungeon_chamber_setpieces";

/// Canonical dungeon pack identifier for chests, reliquaries, and waystone shrines.
pub const PACK_DUNGEON_RELICS_CHESTS: &str = "pack_dungeon_relics_and_chests";

/// Canonical dungeon pack identifier for dungeon oozes, gargoyles, observers, and mimics.
pub const PACK_DUNGEON_SLIMES_MIMICS: &str = "pack_dungeon_slimes_and_mimics";

/// Canonical theme governing dungeon delve entrances, traps, bosses, and setpieces.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum DelveTheme {
    AncientCrypt,
    DeepwellMine,
    SunkenAbbey,
    CinderVault,
    FeyRootHollow,
    SunspireTomb,
}

impl DelveTheme {
    /// Complete ordered catalog of all 6 canonical delve themes.
    pub const ALL: [Self; 6] = [
        Self::AncientCrypt,
        Self::DeepwellMine,
        Self::SunkenAbbey,
        Self::CinderVault,
        Self::FeyRootHollow,
        Self::SunspireTomb,
    ];

    /// Canonical snake_case identifier.
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::AncientCrypt => "ancient_crypt",
            Self::DeepwellMine => "deepwell_mine",
            Self::SunkenAbbey => "sunken_abbey",
            Self::CinderVault => "cinder_vault",
            Self::FeyRootHollow => "fey_root_hollow",
            Self::SunspireTomb => "sunspire_tomb",
        }
    }

    /// Human-readable display label.
    pub const fn label(self) -> &'static str {
        match self {
            Self::AncientCrypt => "Ancient Crypt",
            Self::DeepwellMine => "Deepwell Mine",
            Self::SunkenAbbey => "Sunken Abbey",
            Self::CinderVault => "Cinder Vault",
            Self::FeyRootHollow => "Fey Root Hollow",
            Self::SunspireTomb => "Sunspire Tomb",
        }
    }

    /// Canonical entrance asset ID from `pack_dungeon_entrances_and_portals` or megacity vault gates.
    pub const fn entrance_asset_id(self) -> &'static str {
        match self {
            Self::AncientCrypt => "dng_forest_mossy_barrow_crypt_gate",
            Self::DeepwellMine => "dng_canyon_dwarven_sealed_vault_door",
            Self::SunkenAbbey => "dng_mire_sunken_cathedral_stair_portal",
            Self::CinderVault => "dng_volcanic_abyssal_gate_maw",
            Self::FeyRootHollow => "dng_forest_mossy_barrow_crypt_gate",
            Self::SunspireTomb => "dng_canyon_dwarven_sealed_vault_door",
        }
    }

    /// Primary thematic chamber setpiece from `pack_dungeon_chamber_setpieces`.
    pub const fn primary_setpiece_asset_id(self) -> &'static str {
        match self {
            Self::AncientCrypt => "dng_runic_summoning_circle_dais",
            Self::DeepwellMine => "dng_dwarven_pressure_plate_treasure_pedestal",
            Self::SunkenAbbey => "dng_sunken_bell_reliquary_altar",
            Self::CinderVault => "dng_iron_gibbet_prisoner_cage",
            Self::FeyRootHollow => "dng_chained_obsidian_ward_pillar",
            Self::SunspireTomb => "dng_dwarven_pressure_plate_treasure_pedestal",
        }
    }

    /// Secondary thematic chamber setpiece from `pack_dungeon_chamber_setpieces`.
    pub const fn secondary_setpiece_asset_id(self) -> &'static str {
        match self {
            Self::AncientCrypt => "dng_chained_obsidian_ward_pillar",
            Self::DeepwellMine => "dng_iron_gibbet_prisoner_cage",
            Self::SunkenAbbey => "dng_chained_obsidian_ward_pillar",
            Self::CinderVault => "dng_runic_summoning_circle_dais",
            Self::FeyRootHollow => "dng_sunken_bell_reliquary_altar",
            Self::SunspireTomb => "dng_runic_summoning_circle_dais",
        }
    }
}

/// Functional role assigned to each node in a procedural dungeon delve graph.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum ChamberRole {
    EntrancePortal,
    TrapCorridor,
    PuzzleSealGate,
    BarracksEncounter,
    TreasureVault,
    BossSanctum,
}

impl ChamberRole {
    /// Complete ordered catalog of all 6 chamber roles.
    pub const ALL: [Self; 6] = [
        Self::EntrancePortal,
        Self::TrapCorridor,
        Self::PuzzleSealGate,
        Self::BarracksEncounter,
        Self::TreasureVault,
        Self::BossSanctum,
    ];

    /// Canonical snake_case identifier.
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::EntrancePortal => "entrance_portal",
            Self::TrapCorridor => "trap_corridor",
            Self::PuzzleSealGate => "puzzle_seal_gate",
            Self::BarracksEncounter => "barracks_encounter",
            Self::TreasureVault => "treasure_vault",
            Self::BossSanctum => "boss_sanctum",
        }
    }

    /// Human-readable display label.
    pub const fn label(self) -> &'static str {
        match self {
            Self::EntrancePortal => "Entrance Portal",
            Self::TrapCorridor => "Trap Corridor",
            Self::PuzzleSealGate => "Puzzle Seal Gate",
            Self::BarracksEncounter => "Barracks Encounter",
            Self::TreasureVault => "Treasure Vault",
            Self::BossSanctum => "Boss Sanctum",
        }
    }
}

/// Archetype of a single step within a multi-stage regional RPG quest chain.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum QuestStageKind {
    InvestigateLandmark,
    ClearOutpost,
    RetrieveRelic,
    SolveRunicSeal,
    DefeatBoss,
    ReportToGuild,
}

impl QuestStageKind {
    /// Complete ordered catalog of all 6 quest stage kinds.
    pub const ALL: [Self; 6] = [
        Self::InvestigateLandmark,
        Self::ClearOutpost,
        Self::RetrieveRelic,
        Self::SolveRunicSeal,
        Self::DefeatBoss,
        Self::ReportToGuild,
    ];

    /// Canonical snake_case identifier.
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::InvestigateLandmark => "investigate_landmark",
            Self::ClearOutpost => "clear_outpost",
            Self::RetrieveRelic => "retrieve_relic",
            Self::SolveRunicSeal => "solve_runic_seal",
            Self::DefeatBoss => "defeat_boss",
            Self::ReportToGuild => "report_to_guild",
        }
    }
}

/// Category of persistent open-world exploration milestone.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum DiscoveryMilestoneKind {
    SubBiomeExplored,
    RunicMegalithActivated,
    DelveCleared,
    PolityReputationRank,
    ApexBeastSlain,
}

impl DiscoveryMilestoneKind {
    /// Complete ordered catalog of all 5 discovery milestone kinds.
    pub const ALL: [Self; 5] = [
        Self::SubBiomeExplored,
        Self::RunicMegalithActivated,
        Self::DelveCleared,
        Self::PolityReputationRank,
        Self::ApexBeastSlain,
    ];

    /// Canonical snake_case identifier.
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::SubBiomeExplored => "sub_biome_explored",
            Self::RunicMegalithActivated => "runic_megalith_activated",
            Self::DelveCleared => "delve_cleared",
            Self::PolityReputationRank => "polity_reputation_rank",
            Self::ApexBeastSlain => "apex_beast_slain",
        }
    }
}

#[derive(Debug, Clone, Copy)]
struct SubBiomeDelveMetadata {
    sub_biome_id: &'static str,
    default_theme: DelveTheme,
    megalith_id: &'static str,
    megalith_label: &'static str,
    landmark_id: &'static str,
    primary_side_shaft: &'static str,
    alternate_side_shaft: &'static str,
}

const SUB_BIOME_METADATA: [SubBiomeDelveMetadata; 12] = [
    SubBiomeDelveMetadata {
        sub_biome_id: "birch_sunlit_grove",
        default_theme: DelveTheme::FeyRootHollow,
        megalith_id: "megalith_emerald_stag_waystone",
        megalith_label: "Emerald Stag Waystone",
        landmark_id: "mon_emeraldbough_stag_spirit_shrine",
        primary_side_shaft: "labyrinth_02_emerald_giant_root_cavern",
        alternate_side_shaft: "labyrinth_01_old_capital_sunken_necropolis",
    },
    SubBiomeDelveMetadata {
        sub_biome_id: "ancient_dense_pinewood",
        default_theme: DelveTheme::AncientCrypt,
        megalith_id: "megalith_silverwood_barrow_stele",
        megalith_label: "Silverwood Barrow Stele",
        landmark_id: "ruin_forest_broken_aqueduct_arch",
        primary_side_shaft: "labyrinth_01_old_capital_sunken_necropolis",
        alternate_side_shaft: "labyrinth_02_emerald_giant_root_cavern",
    },
    SubBiomeDelveMetadata {
        sub_biome_id: "mistfen_willow_mire",
        default_theme: DelveTheme::SunkenAbbey,
        megalith_id: "megalith_mistfen_drowned_obelisk",
        megalith_label: "Mistfen Drowned Obelisk",
        landmark_id: "cry_sunken_bell_weathered_mausoleum_tomb",
        primary_side_shaft: "labyrinth_03_sunken_bell_black_marsh_aqueduct",
        alternate_side_shaft: "labyrinth_05_mistfen_geothermal_glass_sinkhole",
    },
    SubBiomeDelveMetadata {
        sub_biome_id: "highland_windswept_larch",
        default_theme: DelveTheme::SunspireTomb,
        megalith_id: "megalith_highland_standing_dolmen",
        megalith_label: "Highland Standing Dolmen",
        landmark_id: "ruin_highland_standing_stone_dolmen",
        primary_side_shaft: "labyrinth_09_faulted_plateau_golden_ancient_well",
        alternate_side_shaft: "labyrinth_08_ironthorn_border_sunken_redoubt",
    },
    SubBiomeDelveMetadata {
        sub_biome_id: "alpine_frost_ridge",
        default_theme: DelveTheme::AncientCrypt,
        megalith_id: "megalith_frostspine_granite_stele",
        megalith_label: "Frostspine Granite Stele",
        landmark_id: "c10_alp_snowclad_granite_megalith",
        primary_side_shaft: "labyrinth_06_frostspine_avalanche_ice_crevasse",
        alternate_side_shaft: "labyrinth_14_rimepeak_glacier_fumarole_well",
    },
    SubBiomeDelveMetadata {
        sub_biome_id: "cinder_charred_thicket",
        default_theme: DelveTheme::CinderVault,
        megalith_id: "megalith_cindercrown_obsidian_spire",
        megalith_label: "Cindercrown Obsidian Spire",
        landmark_id: "dng_volcanic_abyssal_gate_maw",
        primary_side_shaft: "labyrinth_12_cindercrown_volcanic_mana_abyss",
        alternate_side_shaft: "labyrinth_07_dwarven_geothermal_fissure",
    },
    SubBiomeDelveMetadata {
        sub_biome_id: "coastal_saltmarsh_harbor",
        default_theme: DelveTheme::SunkenAbbey,
        megalith_id: "megalith_greysail_beacon_monolith",
        megalith_label: "Greysail Beacon Monolith",
        landmark_id: "ruin_coastal_broken_beacon_tower",
        primary_side_shaft: "labyrinth_04_greysail_sea_cave_smuggler_shaft",
        alternate_side_shaft: "labyrinth_03_sunken_bell_black_marsh_aqueduct",
    },
    SubBiomeDelveMetadata {
        sub_biome_id: "steppe_windgrass_plateau",
        default_theme: DelveTheme::SunspireTomb,
        megalith_id: "megalith_steppe_watch_cairn",
        megalith_label: "Steppe Watch Cairn",
        landmark_id: "ruin_steppe_crumbled_watch_minaret",
        primary_side_shaft: "labyrinth_08_ironthorn_border_sunken_redoubt",
        alternate_side_shaft: "labyrinth_09_faulted_plateau_golden_ancient_well",
    },
    SubBiomeDelveMetadata {
        sub_biome_id: "amber_canyon_badlands",
        default_theme: DelveTheme::SunspireTomb,
        megalith_id: "megalith_red_mesa_astrolabe_pillar",
        megalith_label: "Red Mesa Astrolabe Pillar",
        landmark_id: "des_sun_carved_canyon_sphinx_gate",
        primary_side_shaft: "labyrinth_11_starfall_mesa_astrolabe_chasm",
        alternate_side_shaft: "labyrinth_07_dwarven_geothermal_fissure",
    },
    SubBiomeDelveMetadata {
        sub_biome_id: "dawncrest_alluvial_farmland",
        default_theme: DelveTheme::AncientCrypt,
        megalith_id: "megalith_dawncrest_cenotaph_stone",
        megalith_label: "Dawncrest Cenotaph Stone",
        landmark_id: "cry_runic_hero_cenotaph_obelisk",
        primary_side_shaft: "labyrinth_10_ravencrown_sealed_bronze_catacomb",
        alternate_side_shaft: "labyrinth_01_old_capital_sunken_necropolis",
    },
    SubBiomeDelveMetadata {
        sub_biome_id: "underdark_mycelium_cavern",
        default_theme: DelveTheme::FeyRootHollow,
        megalith_id: "megalith_mycelium_ward_obelisk",
        megalith_label: "Mycelium Ward Obelisk",
        landmark_id: "dng_chained_obsidian_ward_pillar",
        primary_side_shaft: "labyrinth_05_mistfen_geothermal_glass_sinkhole",
        alternate_side_shaft: "labyrinth_02_emerald_giant_root_cavern",
    },
    SubBiomeDelveMetadata {
        sub_biome_id: "deepwell_salt_karst_darkriver",
        default_theme: DelveTheme::DeepwellMine,
        megalith_id: "megalith_deepwell_seal_obelisk",
        megalith_label: "Deepwell Seal Obelisk",
        landmark_id: "mc_wild_deepwell_dungeon_gate",
        primary_side_shaft: "labyrinth_07_dwarven_geothermal_fissure",
        alternate_side_shaft: "labyrinth_13_saltflat_karst_swallowhole",
    },
];

/// Canonical set of 10 apex species aligned with `faction_economy_contracts`.
const CANONICAL_APEX_SPECIES: [WildMonsterSpecies; 10] = [
    WildMonsterSpecies::Bear,
    WildMonsterSpecies::Dragonkin,
    WildMonsterSpecies::FireElemental,
    WildMonsterSpecies::Griffin,
    WildMonsterSpecies::IceElemental,
    WildMonsterSpecies::Ogre,
    WildMonsterSpecies::SnowLeopard,
    WildMonsterSpecies::Treant,
    WildMonsterSpecies::Troll,
    WildMonsterSpecies::Vampire,
];

/// Input request evaluated by [`generate_dungeon_delve_plan`].
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct DelvePlanRequest {
    pub world_seed: u64,
    pub sub_biome_id: String,
    #[serde(default = "default_bounty_tier_t1")]
    pub tier: BountyTier,
    #[serde(default)]
    pub theme_override: Option<DelveTheme>,
    #[serde(default)]
    pub desired_chambers: Option<usize>,
    #[serde(default = "default_true")]
    pub include_shortcut: bool,
    #[serde(default)]
    pub active_event: Option<WorldEventKind>,
}

impl Default for DelvePlanRequest {
    fn default() -> Self {
        Self {
            world_seed: 0,
            sub_biome_id: "ancient_dense_pinewood".to_string(),
            tier: BountyTier::T1,
            theme_override: None,
            desired_chambers: None,
            include_shortcut: true,
            active_event: None,
        }
    }
}

/// Single chamber node within a generated dungeon delve layout graph.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct DelveChamberNode {
    pub chamber_id: String,
    pub index: usize,
    pub depth: u8,
    pub role: ChamberRole,
    pub label: String,
    pub pack_id: String,
    pub setpiece_asset_ids: Vec<String>,
    pub mechanism_tags: Vec<String>,
    #[serde(default)]
    pub guardian_species: Option<WildMonsterSpecies>,
    pub encounter_count: u8,
    pub hazard_rating_01: f32,
    pub has_healing_shrine: bool,
    pub loot_cache_present: bool,
}

/// Directed corridor edge connecting two chambers inside a dungeon delve.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct DelveCorridorEdge {
    pub from_chamber_id: String,
    pub to_chamber_id: String,
    pub is_shortcut: bool,
    pub locked_by_seal: bool,
    #[serde(default)]
    pub mechanism_tag: Option<String>,
    pub traversal_m: u32,
}

/// Reward summary for completing a generated dungeon delve.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct DelveTreasureHoard {
    pub gold_reward: u32,
    pub xp_reward: u32,
    pub relic_tier: BountyTier,
    pub chest_asset_ids: Vec<String>,
    pub loot_tags: Vec<String>,
}

/// Complete connected procedural dungeon delve layout plan.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct DelveLayoutPlan {
    pub delve_id: String,
    pub world_seed: u64,
    pub sub_biome_id: String,
    pub theme: DelveTheme,
    pub tier: BountyTier,
    pub entrance_pack_id: String,
    pub entrance_asset_id: String,
    #[serde(default)]
    pub linked_side_shaft_id: Option<String>,
    pub boss_species: WildMonsterSpecies,
    pub boss_title: String,
    pub referenced_packs: Vec<String>,
    pub entrance_chamber_id: String,
    pub boss_chamber_id: String,
    #[serde(default)]
    pub treasure_vault_chamber_id: Option<String>,
    pub chambers: Vec<DelveChamberNode>,
    pub corridors: Vec<DelveCorridorEdge>,
    pub recommended_party_size: u8,
    pub estimated_duration_min: u32,
    pub treasure_hoard: DelveTreasureHoard,
    pub has_shortcut_edge: bool,
    pub total_traps: u32,
    pub total_seal_puzzles: u32,
}

/// Input request evaluated by [`compose_regional_quest_chain`].
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct QuestChainRequest {
    pub world_seed: u64,
    #[serde(default)]
    pub day_index: u32,
    pub polity_id: String,
    #[serde(default)]
    pub sub_biome_id: String,
    #[serde(default)]
    pub tier: Option<BountyTier>,
    #[serde(default = "default_one_u8")]
    pub danger_tier: u8,
    #[serde(default)]
    pub active_event: Option<WorldEventKind>,
    #[serde(default)]
    pub desired_stages: Option<usize>,
    #[serde(default)]
    pub landmark_hint: Option<String>,
    #[serde(default)]
    pub delve_theme_override: Option<DelveTheme>,
}

impl Default for QuestChainRequest {
    fn default() -> Self {
        Self {
            world_seed: 0,
            day_index: 0,
            polity_id: "kingdom_greyharbor_south".to_string(),
            sub_biome_id: "coastal_saltmarsh_harbor".to_string(),
            tier: None,
            danger_tier: 1,
            active_event: None,
            desired_stages: None,
            landmark_hint: None,
            delve_theme_override: None,
        }
    }
}

/// Single playable stage inside a composed regional quest chain.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct QuestStage {
    pub stage_index: u8,
    pub stage_id: String,
    pub kind: QuestStageKind,
    pub title: String,
    pub objective_text: String,
    pub target_sub_biome_id: String,
    pub target_landmark_id: String,
    #[serde(default)]
    pub target_species: Option<WildMonsterSpecies>,
    pub target_count: u32,
    pub reward_xp: u32,
    pub reward_gold: u32,
    pub reward_reputation: i32,
    #[serde(default)]
    pub unlocks_delve_id: Option<String>,
    #[serde(default)]
    pub required_mechanism_tag: Option<String>,
}

/// Multi-stage open-world RPG quest arc linking hub, landmark, delve, and guild turn-in.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct RegionalQuestChain {
    pub chain_id: String,
    pub world_seed: u64,
    pub day_index: u32,
    pub polity_id: String,
    pub hub_landmark_id: String,
    pub sub_biome_id: String,
    pub tier: BountyTier,
    #[serde(default)]
    pub active_event: Option<WorldEventKind>,
    pub title: String,
    pub summary_hook: String,
    pub linked_delve_id: String,
    pub linked_delve_theme: DelveTheme,
    pub linked_megalith_id: String,
    pub antagonist_species: WildMonsterSpecies,
    pub stages: Vec<QuestStage>,
    pub total_xp_reward: u32,
    pub total_gold_reward: u32,
    pub total_reputation_reward: i32,
    pub recommended_level: u8,
}

/// Record of one cleared dungeon delve supplied to [`evaluate_exploration_discovery`].
#[derive(Debug, Clone, PartialEq, Eq, PartialOrd, Ord, Serialize, Deserialize)]
pub struct ClearedDelveRecord {
    pub delve_id: String,
    pub sub_biome_id: String,
    pub theme: DelveTheme,
    #[serde(default = "default_bounty_tier_t1")]
    pub tier: BountyTier,
}

/// Input snapshot evaluated by [`evaluate_exploration_discovery`].
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct DiscoveryProgressInput {
    pub world_seed: u64,
    #[serde(default)]
    pub explored_sub_biomes: Vec<String>,
    #[serde(default)]
    pub activated_megaliths: Vec<String>,
    #[serde(default)]
    pub cleared_delves: Vec<ClearedDelveRecord>,
    #[serde(default)]
    pub polity_reputation: BTreeMap<String, i32>,
    #[serde(default)]
    pub slain_apex_species: Vec<WildMonsterSpecies>,
    #[serde(default)]
    pub milestones_already_claimed: Vec<DiscoveryMilestoneKind>,
}

impl Default for DiscoveryProgressInput {
    fn default() -> Self {
        Self {
            world_seed: 0,
            explored_sub_biomes: Vec::new(),
            activated_megaliths: Vec::new(),
            cleared_delves: Vec::new(),
            polity_reputation: BTreeMap::new(),
            slain_apex_species: Vec::new(),
            milestones_already_claimed: Vec::new(),
        }
    }
}

/// Unlocked fast-travel waystone shrine entry tied to a canonical sub-biome.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct WaystoneShrineRecord {
    pub shrine_id: String,
    pub sub_biome_id: String,
    pub label: String,
    pub asset_id: String,
    pub unlock_reason: String,
}

/// Codex completion breakdown for one of the 12 canonical sub-biomes.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct SubBiomeCodexEntry {
    pub sub_biome_id: String,
    pub megalith_id: String,
    pub explored: bool,
    pub megalith_activated: bool,
    pub waystone_unlocked: bool,
    pub delves_cleared_count: u32,
    #[serde(default)]
    pub highest_delve_tier: Option<BountyTier>,
    pub completion_pct: f32,
    pub recommended_theme: DelveTheme,
    pub neighbor_sub_biomes: Vec<String>,
}

/// Unlocked discovery milestone emitted by [`evaluate_exploration_discovery`].
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct DiscoveryMilestone {
    pub kind: DiscoveryMilestoneKind,
    pub milestone_id: String,
    pub title: String,
    pub achieved_count: u32,
    pub target_count: u32,
    pub already_claimed: bool,
}

/// Next recommended open-world exploration objective derived from codex state.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct FrontierHint {
    pub priority: u8,
    pub sub_biome_id: String,
    pub action_kind: DiscoveryMilestoneKind,
    pub target_id: String,
    pub hint_text: String,
    pub estimated_mastery_gain_pct: f32,
}

/// Full deterministic world discovery and mastery snapshot.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct DiscoveryProgressSnapshot {
    pub world_seed: u64,
    pub region_mastery_pct: f32,
    pub mastery_rank: String,
    pub explored_biome_count: usize,
    pub total_canonical_biomes: usize,
    pub activated_megalith_count: usize,
    pub total_canonical_megaliths: usize,
    pub cleared_delve_count: usize,
    pub unique_themes_cleared: usize,
    pub slain_apex_count: usize,
    pub polities_ranked_count: usize,
    pub unlocked_waystone_shrines: Vec<WaystoneShrineRecord>,
    pub sub_biome_codex: Vec<SubBiomeCodexEntry>,
    pub milestones: Vec<DiscoveryMilestone>,
    pub frontier_hints: Vec<FrontierHint>,
}

/// Generates a deterministic, connected, acyclic-plus-shortcut multi-chamber dungeon
/// delve layout (5 to 9 chambers) grounded in canonical sub-biomes, delve tiers,
/// monster species, Deepwell side shafts, and dungeon asset packs.
///
/// Invariants:
/// - Every chamber index is unique and ordered from `EntrancePortal` (depth 0).
/// - Every non-entrance chamber is reachable from `EntrancePortal` via primary edges.
/// - Every edge goes strictly forward in depth (`from.depth < to.depth`), so both the
///   primary subgraph and full graph (including shortcut bypass) are strictly acyclic.
/// - Terminates cleanly at `BossSanctum` (for 5 chambers) or `BossSanctum -> TreasureVault`
///   (for 6 to 9 chambers).
pub fn generate_dungeon_delve_plan(input: &DelvePlanRequest) -> DelveLayoutPlan {
    let sub_biome_id = canonical_or_fallback_biome(&input.sub_biome_id, "ancient_dense_pinewood");
    let meta = find_biome_metadata(&sub_biome_id);
    let theme = input.theme_override.unwrap_or(meta.default_theme);
    let base_hash = compute_delve_hash(
        input.world_seed,
        &sub_biome_id,
        theme,
        input.tier,
        input.active_event,
    );

    let chamber_count = resolve_chamber_count(input.tier, input.desired_chambers, base_hash);
    let boss_species = select_delve_boss_species(theme, &sub_biome_id, input.tier, base_hash);
    let boss_title = format!(
        "{} of the {}",
        humanize_snake(boss_species.as_str()),
        theme.label()
    );
    let delve_id = format!(
        "dlv:{}:{}:{}:{:08x}",
        theme.as_str(),
        slugify_id(&sub_biome_id),
        input.tier.as_str(),
        (base_hash & 0xFFFF_FFFF) as u32
    );

    let linked_side_shaft_id = select_verified_side_shaft(meta, base_hash);
    let blueprint = chamber_blueprint(chamber_count);
    let mut chambers = Vec::with_capacity(chamber_count);
    let mut referenced_packs: BTreeSet<String> = BTreeSet::new();
    referenced_packs.insert(PACK_DUNGEON_ENTRANCES.to_string());
    referenced_packs.insert(PACK_DUNGEON_RELICS_CHESTS.to_string());

    let mut total_traps = 0u32;
    let mut total_seal_puzzles = 0u32;
    let mut entrance_chamber_id = String::new();
    let mut boss_chamber_id = String::new();
    let mut treasure_vault_chamber_id: Option<String> = None;

    let tier_idx = tier_index(input.tier);
    let pre_boss_index = blueprint
        .iter()
        .position(|(role, _)| *role == ChamberRole::BossSanctum)
        .and_then(|pos| pos.checked_sub(1))
        .unwrap_or(0);

    for (idx, &(role, depth)) in blueprint.iter().enumerate() {
        let ch_hash = mix_u64(base_hash, format!("chm:{idx}:{}", role.as_str()).as_bytes());
        let chamber_id = format!("chm_{idx:02}_{}", role.as_str());
        let label = format_chamber_label(theme, role, idx, ch_hash);
        let (pack_id, mut setpieces, mut mechanisms) =
            chamber_assets_and_mechanisms(theme, role, input.tier, ch_hash);

        referenced_packs.insert(pack_id.to_string());

        let has_healing_shrine = (role == ChamberRole::EntrancePortal && tier_idx >= 1)
            || (idx == pre_boss_index && role != ChamberRole::EntrancePortal && chamber_count >= 6);
        if has_healing_shrine {
            setpieces.push("rel_shrine_wayfarer_healing_font".to_string());
            mechanisms.push("commune_healing_font".to_string());
        }

        let loot_cache_present = role == ChamberRole::TreasureVault
            || (role == ChamberRole::BossSanctum && chamber_count == MIN_DELVE_CHAMBERS)
            || (role == ChamberRole::BarracksEncounter && tier_idx >= 2 && (ch_hash % 3 == 0));

        if loot_cache_present && role != ChamberRole::TreasureVault {
            let chest = if tier_idx >= 2 {
                "rel_chest_drow_obsidian_strongbox"
            } else {
                "rel_chest_ironbound_raider_hoard"
            };
            setpieces.push(chest.to_string());
            mechanisms.push(if tier_idx >= 2 {
                "unseal_obsidian_strongbox".to_string()
            } else {
                "open_reward_chest".to_string()
            });
        }

        if role == ChamberRole::TrapCorridor {
            total_traps = total_traps.saturating_add(1 + (tier_idx as u32) / 2);
        }
        if role == ChamberRole::PuzzleSealGate {
            total_seal_puzzles = total_seal_puzzles.saturating_add(1);
        }

        let (guardian_species, encounter_count) = match role {
            ChamberRole::EntrancePortal => (None, 0),
            ChamberRole::TreasureVault => {
                let mimic_present = tier_idx >= 1 && (ch_hash % 4 == 0);
                if mimic_present {
                    referenced_packs.insert(PACK_DUNGEON_SLIMES_MIMICS.to_string());
                    setpieces.push("cfam_dng_treasure_chest_mimic".to_string());
                    (Some(WildMonsterSpecies::Slime), 1)
                } else {
                    (None, 0)
                }
            }
            ChamberRole::BossSanctum => {
                let adds = match input.tier {
                    BountyTier::T1 => 0,
                    BountyTier::T2 => 1,
                    BountyTier::T3 => 2,
                    BountyTier::Boss => 3,
                };
                (Some(boss_species), 1 + adds)
            }
            ChamberRole::TrapCorridor => {
                referenced_packs.insert(PACK_DUNGEON_SLIMES_MIMICS.to_string());
                setpieces.push(select_dungeon_denizen_asset(theme, ch_hash));
                let sp = select_delve_minion_species(theme, &sub_biome_id, ch_hash);
                (Some(sp), 1 + (tier_idx >= 2) as u8)
            }
            ChamberRole::PuzzleSealGate => {
                let sp = select_delve_minion_species(theme, &sub_biome_id, ch_hash);
                (Some(sp), 2 + (tier_idx >= 3) as u8)
            }
            ChamberRole::BarracksEncounter => {
                if ch_hash % 2 == 0 {
                    referenced_packs.insert(PACK_DUNGEON_SLIMES_MIMICS.to_string());
                    setpieces.push(select_dungeon_denizen_asset(theme, ch_hash));
                }
                let sp = select_delve_minion_species(theme, &sub_biome_id, ch_hash);
                (Some(sp), 2 + tier_idx + (ch_hash as u8 % 2))
            }
        };

        let hazard_base = match role {
            ChamberRole::EntrancePortal => 0.08,
            ChamberRole::TreasureVault => 0.16,
            ChamberRole::PuzzleSealGate => 0.44,
            ChamberRole::TrapCorridor => 0.58,
            ChamberRole::BarracksEncounter => 0.62,
            ChamberRole::BossSanctum => 0.84,
        };
        let event_bump = if input.active_event.is_some() {
            0.05
        } else {
            0.0
        };
        let hazard_rating_01 =
            round4((hazard_base + (tier_idx as f32) * 0.06 + event_bump).clamp(0.05, 0.99));

        if role == ChamberRole::EntrancePortal {
            entrance_chamber_id = chamber_id.clone();
        }
        if role == ChamberRole::BossSanctum {
            boss_chamber_id = chamber_id.clone();
        }
        if role == ChamberRole::TreasureVault {
            treasure_vault_chamber_id = Some(chamber_id.clone());
        }

        dedup_preserve_order(&mut setpieces);
        dedup_preserve_order(&mut mechanisms);

        chambers.push(DelveChamberNode {
            chamber_id,
            index: idx,
            depth,
            role,
            label,
            pack_id: pack_id.to_string(),
            setpiece_asset_ids: setpieces,
            mechanism_tags: mechanisms,
            guardian_species,
            encounter_count,
            hazard_rating_01,
            has_healing_shrine,
            loot_cache_present,
        });
    }

    let mut corridors = build_corridors(chamber_count, &chambers, input.include_shortcut, base_hash);
    corridors.sort_by(|a, b| {
        a.is_shortcut
            .cmp(&b.is_shortcut)
            .then_with(|| a.from_chamber_id.cmp(&b.from_chamber_id))
            .then_with(|| a.to_chamber_id.cmp(&b.to_chamber_id))
    });
    let has_shortcut_edge = corridors.iter().any(|c| c.is_shortcut);

    let treasure_hoard = build_treasure_hoard(theme, input.tier, chamber_count, base_hash);
    let recommended_party_size = match input.tier {
        BountyTier::T1 => 1,
        BountyTier::T2 => 2,
        BountyTier::T3 => 3,
        BountyTier::Boss => 4,
    };
    let estimated_duration_min =
        (chamber_count as u32) * 4 + (tier_idx as u32) * 6 + if has_shortcut_edge { 0 } else { 3 };

    DelveLayoutPlan {
        delve_id,
        world_seed: input.world_seed,
        sub_biome_id,
        theme,
        tier: input.tier,
        entrance_pack_id: PACK_DUNGEON_ENTRANCES.to_string(),
        entrance_asset_id: theme.entrance_asset_id().to_string(),
        linked_side_shaft_id,
        boss_species,
        boss_title,
        referenced_packs: referenced_packs.into_iter().collect(),
        entrance_chamber_id,
        boss_chamber_id,
        treasure_vault_chamber_id,
        chambers,
        corridors,
        recommended_party_size,
        estimated_duration_min,
        treasure_hoard,
        has_shortcut_edge,
        total_traps,
        total_seal_puzzles,
    }
}

/// Composes a deterministic 3 to 5 stage open-world RPG quest arc linking a polity hub,
/// an overworld landmark/runic megalith, an active regional threat or procedural delve,
/// and a guild turn-in with deterministic XP, gold, and faction reputation scaling.
pub fn compose_regional_quest_chain(input: &QuestChainRequest) -> RegionalQuestChain {
    let polity_id = normalize_polity_id(&input.polity_id);
    let fallback_biome = polity_home_sub_biome(&polity_id);
    let sub_biome_id = canonical_or_fallback_biome(&input.sub_biome_id, fallback_biome);
    let meta = find_biome_metadata(&sub_biome_id);
    let tier = input
        .tier
        .unwrap_or_else(|| tier_from_danger(input.danger_tier.clamp(1, 5)));
    let base_hash = compute_quest_hash(
        input.world_seed,
        input.day_index,
        &polity_id,
        &sub_biome_id,
        tier,
        input.active_event,
    );

    let stage_count = resolve_quest_stage_count(tier, input.desired_stages);
    let linked_delve = generate_dungeon_delve_plan(&DelvePlanRequest {
        world_seed: mix_u64(base_hash, b"linked_delve"),
        sub_biome_id: sub_biome_id.clone(),
        tier,
        theme_override: input.delve_theme_override,
        desired_chambers: None,
        include_shortcut: true,
        active_event: input.active_event,
    });

    let hub_landmark_id = polity_hub_landmark(&polity_id).to_string();
    let overworld_landmark = input
        .landmark_hint
        .as_deref()
        .map(slugify_id)
        .filter(|s| s != "unknown")
        .unwrap_or_else(|| meta.landmark_id.to_string());

    let chain_id = format!(
        "qch:{}:{}:{}:{:08x}",
        polity_short_code(&polity_id),
        slugify_id(&sub_biome_id),
        tier.as_str(),
        (base_hash & 0xFFFF_FFFF) as u32
    );

    let stage_kinds = select_stage_kinds(stage_count, input.active_event, linked_delve.theme, base_hash);
    let mut stages = Vec::with_capacity(stage_kinds.len());
    let mut total_xp_reward = 0u32;
    let mut total_gold_reward = 0u32;
    let mut total_reputation_reward = 0i32;

    let tier_mult = match tier {
        BountyTier::T1 => 1.0f32,
        BountyTier::T2 => 1.75f32,
        BountyTier::T3 => 2.85f32,
        BountyTier::Boss => 4.25f32,
    };
    let event_bonus_mult = match input.active_event {
        Some(WorldEventKind::WayfarerMerchantBivouac) => 1.05,
        Some(_) => 1.20,
        None => 1.0,
    };

    for (idx, kind) in stage_kinds.into_iter().enumerate() {
        let stage_hash = mix_u64(base_hash, format!("stg:{idx}:{}", kind.as_str()).as_bytes());
        let jitter = 0.92 + hash_unit_f32(stage_hash) * 0.16;

        let (base_xp, base_gold, base_rep, target_landmark, target_species, target_count, title, objective_text, unlocks_delve, mechanism_tag) =
            match kind {
                QuestStageKind::InvestigateLandmark => (
                    45.0,
                    22.0,
                    8.0,
                    overworld_landmark.clone(),
                    None,
                    1,
                    format!("Survey {}", humanize_snake(&overworld_landmark)),
                    format!(
                        "Inspect {} in {} and record clues linked to the {}.",
                        humanize_snake(&overworld_landmark),
                        humanize_snake(&sub_biome_id),
                        linked_delve.theme.label()
                    ),
                    Some(linked_delve.delve_id.clone()),
                    None,
                ),
                QuestStageKind::ClearOutpost => {
                    let sp = select_delve_minion_species(linked_delve.theme, &sub_biome_id, stage_hash);
                    let cnt = 3 + (tier_index(tier) as u32);
                    (
                        75.0,
                        42.0,
                        14.0,
                        linked_delve
                            .linked_side_shaft_id
                            .clone()
                            .unwrap_or_else(|| meta.landmark_id.to_string()),
                        Some(sp),
                        cnt,
                        format!("Clear {} Outpost", humanize_snake(sp.as_str())),
                        format!(
                            "Disperse {} {} raiders staging near {}.",
                            cnt,
                            humanize_snake(sp.as_str()),
                            humanize_snake(&sub_biome_id)
                        ),
                        None,
                        None,
                    )
                }
                QuestStageKind::RetrieveRelic => (
                    80.0,
                    48.0,
                    16.0,
                    linked_delve
                        .treasure_vault_chamber_id
                        .clone()
                        .unwrap_or_else(|| linked_delve.boss_chamber_id.clone()),
                    Some(select_delve_minion_species(
                        linked_delve.theme,
                        &sub_biome_id,
                        stage_hash,
                    )),
                    1,
                    format!("Recover {} Relic", linked_delve.theme.label()),
                    format!(
                        "Retrieve the sealed relic from {} inside delve {}.",
                        linked_delve.theme.label(),
                        linked_delve.delve_id
                    ),
                    None,
                    Some("open_reward_chest".to_string()),
                ),
                QuestStageKind::SolveRunicSeal => (
                    70.0,
                    36.0,
                    15.0,
                    meta.megalith_id.to_string(),
                    None,
                    1,
                    format!("Attune {}", meta.megalith_label),
                    format!(
                        "Activate the runic seal at {} to open the inner sanctum gate.",
                        meta.megalith_label
                    ),
                    Some(linked_delve.delve_id.clone()),
                    Some("attune_fast_travel_waystone".to_string()),
                ),
                QuestStageKind::DefeatBoss => (
                    135.0,
                    92.0,
                    26.0,
                    linked_delve.boss_chamber_id.clone(),
                    Some(linked_delve.boss_species),
                    1,
                    format!("Slay {}", linked_delve.boss_title),
                    format!(
                        "Enter {} and defeat {} in the boss sanctum.",
                        linked_delve.delve_id, linked_delve.boss_title
                    ),
                    None,
                    Some("open_boss_reliquary".to_string()),
                ),
                QuestStageKind::ReportToGuild => (
                    40.0,
                    32.0,
                    12.0,
                    hub_landmark_id.clone(),
                    None,
                    1,
                    format!("Report to {}", humanize_snake(&polity_id)),
                    format!(
                        "Return to {} and deliver the survey ledger to the guild factor.",
                        humanize_snake(&hub_landmark_id)
                    ),
                    None,
                    None,
                ),
            };

        let reward_xp = (base_xp * tier_mult * event_bonus_mult * jitter)
            .round()
            .max(10.0) as u32;
        let reward_gold = (base_gold * tier_mult * event_bonus_mult * jitter)
            .round()
            .max(5.0) as u32;
        let reward_reputation = (base_rep * (1.0 + (tier_index(tier) as f32) * 0.45))
            .round()
            .max(4.0) as i32;

        total_xp_reward = total_xp_reward.saturating_add(reward_xp);
        total_gold_reward = total_gold_reward.saturating_add(reward_gold);
        total_reputation_reward = total_reputation_reward.saturating_add(reward_reputation);

        stages.push(QuestStage {
            stage_index: idx as u8,
            stage_id: format!("{chain_id}:s{idx}"),
            kind,
            title,
            objective_text,
            target_sub_biome_id: sub_biome_id.clone(),
            target_landmark_id: target_landmark,
            target_species,
            target_count,
            reward_xp,
            reward_gold,
            reward_reputation,
            unlocks_delve_id: unlocks_delve,
            required_mechanism_tag: mechanism_tag,
        });
    }

    let title = format!(
        "Charter of the {} ({})",
        linked_delve.theme.label(),
        humanize_snake(&polity_id)
    );
    let summary_hook = match input.active_event {
        Some(ev) => format!(
            "Following {} activity in {}, {} dispatches agents toward {} and {}.",
            humanize_snake(ev.as_str()),
            humanize_snake(&sub_biome_id),
            humanize_snake(&polity_id),
            meta.megalith_label,
            linked_delve.theme.label()
        ),
        None => format!(
            "{} seeks an expedition to survey {}, unseal {}, and secure {}.",
            humanize_snake(&polity_id),
            humanize_snake(&sub_biome_id),
            meta.megalith_label,
            linked_delve.theme.label()
        ),
    };

    let recommended_level = match tier {
        BountyTier::T1 => 2 + (input.danger_tier.min(3)),
        BountyTier::T2 => 8 + (input.danger_tier.min(4)),
        BountyTier::T3 => 15 + (input.danger_tier.min(5)),
        BountyTier::Boss => 24 + (input.danger_tier.min(6)),
    };

    RegionalQuestChain {
        chain_id,
        world_seed: input.world_seed,
        day_index: input.day_index,
        polity_id,
        hub_landmark_id,
        sub_biome_id,
        tier,
        active_event: input.active_event,
        title,
        summary_hook,
        linked_delve_id: linked_delve.delve_id,
        linked_delve_theme: linked_delve.theme,
        linked_megalith_id: meta.megalith_id.to_string(),
        antagonist_species: linked_delve.boss_species,
        stages,
        total_xp_reward,
        total_gold_reward,
        total_reputation_reward,
        recommended_level,
    }
}

/// Evaluates region mastery percentage (`0.0..=100.0`), unlocked fast-travel waystone
/// shrines, codex completion across all 12 canonical sub-biomes, earned milestones,
/// and prioritized next exploration frontier hints.
///
/// Strictly permutation-invariant across input slices and monotonically non-decreasing
/// as additional biomes, megaliths, delves, polity ranks, or apex kills are recorded.
pub fn evaluate_exploration_discovery(input: &DiscoveryProgressInput) -> DiscoveryProgressSnapshot {
    let explored_set: BTreeSet<String> = input
        .explored_sub_biomes
        .iter()
        .map(|s| normalize_id(s))
        .filter(|s| CANONICAL_SUB_BIOMES.contains(&s.as_str()))
        .collect();

    let canonical_megaliths: BTreeSet<&'static str> =
        SUB_BIOME_METADATA.iter().map(|m| m.megalith_id).collect();
    let activated_set: BTreeSet<String> = input
        .activated_megaliths
        .iter()
        .map(|s| normalize_id(s))
        .filter(|s| canonical_megaliths.contains(s.as_str()))
        .collect();

    let mut unique_delves: BTreeSet<(String, String, DelveTheme, BountyTier)> = BTreeSet::new();
    let mut cleared_themes: BTreeSet<DelveTheme> = BTreeSet::new();
    let mut biome_delve_counts: BTreeMap<String, u32> = BTreeMap::new();
    let mut biome_highest_tier: BTreeMap<String, BountyTier> = BTreeMap::new();

    for rec in &input.cleared_delves {
        let biome = normalize_id(&rec.sub_biome_id);
        if !CANONICAL_SUB_BIOMES.contains(&biome.as_str()) {
            continue;
        }
        let id = normalize_id(&rec.delve_id);
        let canonical_id = if id.is_empty() {
            format!("unnamed:{}:{}", biome, rec.theme.as_str())
        } else {
            id
        };
        if unique_delves.insert((canonical_id, biome.clone(), rec.theme, rec.tier)) {
            cleared_themes.insert(rec.theme);
            let cnt = biome_delve_counts.entry(biome.clone()).or_insert(0);
            *cnt = cnt.saturating_add(1);
            let prev = biome_highest_tier.get(&biome).copied();
            let best = match prev {
                Some(existing) => existing.max(rec.tier),
                None => rec.tier,
            };
            biome_highest_tier.insert(biome, best);
        }
    }

    let mut normalized_rep: BTreeMap<String, i32> = BTreeMap::new();
    for (raw_polity, &score) in &input.polity_reputation {
        let pol = normalize_polity_id(raw_polity);
        if CANONICAL_POLITIES.contains(&pol.as_str()) {
            let entry = normalized_rep.entry(pol).or_insert(0);
            if score > *entry {
                *entry = score;
            }
        }
    }

    let mut total_rep_rank_points = 0u32;
    let mut polities_ranked_count = 0usize;
    for pol in CANONICAL_POLITIES {
        let score = normalized_rep.get(pol).copied().unwrap_or(0);
        let rank = reputation_rank_from_score(score);
        if rank > 0 {
            polities_ranked_count += 1;
        }
        total_rep_rank_points += u32::from(rank);
    }

    let apex_set: BTreeSet<WildMonsterSpecies> = input
        .slain_apex_species
        .iter()
        .copied()
        .filter(|s| CANONICAL_APEX_SPECIES.contains(s))
        .collect();

    let claimed_set: BTreeSet<DiscoveryMilestoneKind> =
        input.milestones_already_claimed.iter().copied().collect();

    // Mastery breakdown summing strictly to 100.0 maximum:
    // - Explored sub-biomes (0..=12): 36.0 pts (3.0 each)
    // - Activated megaliths (0..=12): 24.0 pts (2.0 each)
    // - Unique delve themes cleared (0..=6): 12.0 pts (2.0 each)
    // - Sub-biomes with cleared delve (0..=12): 6.0 pts (0.5 each)
    // - Polity reputation ranks (0..=24): 12.0 pts (0.5 each)
    // - Distinct apex species slain (0..=10): 10.0 pts (1.0 each)
    let raw_mastery = (explored_set.len() as f32) * 3.0
        + (activated_set.len() as f32) * 2.0
        + (cleared_themes.len() as f32) * 2.0
        + (biome_delve_counts.len() as f32) * 0.5
        + (total_rep_rank_points as f32) * 0.5
        + (apex_set.len() as f32) * 1.0;
    let region_mastery_pct = round2(raw_mastery.clamp(0.0, 100.0));
    let mastery_rank = mastery_rank_label(region_mastery_pct).to_string();

    let mut sub_biome_codex = Vec::with_capacity(CANONICAL_SUB_BIOMES.len());
    let mut unlocked_waystone_shrines = Vec::new();

    for biome_id in CANONICAL_SUB_BIOMES {
        let meta = find_biome_metadata(biome_id);
        let explored = explored_set.contains(biome_id);
        let megalith_activated = activated_set.contains(meta.megalith_id);
        let delves_cleared_count = biome_delve_counts.get(biome_id).copied().unwrap_or(0);
        let highest_delve_tier = biome_highest_tier.get(biome_id).copied();
        let waystone_unlocked = megalith_activated || (explored && delves_cleared_count > 0);

        if waystone_unlocked {
            let reason = if megalith_activated {
                "megalith_attuned"
            } else {
                "biome_delve_cleared"
            };
            unlocked_waystone_shrines.push(WaystoneShrineRecord {
                shrine_id: format!("waystone:{biome_id}"),
                sub_biome_id: biome_id.to_string(),
                label: meta.megalith_label.to_string(),
                asset_id: "rel_shrine_astral_fasttravel_obelisk".to_string(),
                unlock_reason: reason.to_string(),
            });
        }

        let completion_pct = round2(
            (if explored { 40.0f32 } else { 0.0f32 }
                + if megalith_activated { 35.0f32 } else { 0.0f32 }
                + if delves_cleared_count > 0 { 25.0f32 } else { 0.0f32 })
            .min(100.0f32),
        );

        let neighbor_sub_biomes = canonical_sub_biome_corridors(biome_id)
            .iter()
            .map(|s| (*s).to_string())
            .collect();

        sub_biome_codex.push(SubBiomeCodexEntry {
            sub_biome_id: biome_id.to_string(),
            megalith_id: meta.megalith_id.to_string(),
            explored,
            megalith_activated,
            waystone_unlocked,
            delves_cleared_count,
            highest_delve_tier,
            completion_pct,
            recommended_theme: meta.default_theme,
            neighbor_sub_biomes,
        });
    }
    sub_biome_codex.sort_by(|a, b| a.sub_biome_id.cmp(&b.sub_biome_id));
    unlocked_waystone_shrines.sort_by(|a, b| a.sub_biome_id.cmp(&b.sub_biome_id));

    let milestones = build_discovery_milestones(
        explored_set.len() as u32,
        activated_set.len() as u32,
        unique_delves.len() as u32,
        polities_ranked_count as u32,
        apex_set.len() as u32,
        &claimed_set,
    );

    let frontier_hints = build_frontier_hints(
        &explored_set,
        &activated_set,
        &biome_delve_counts,
        &cleared_themes,
        &normalized_rep,
        &apex_set,
        input.world_seed,
    );

    DiscoveryProgressSnapshot {
        world_seed: input.world_seed,
        region_mastery_pct,
        mastery_rank,
        explored_biome_count: explored_set.len(),
        total_canonical_biomes: CANONICAL_SUB_BIOMES.len(),
        activated_megalith_count: activated_set.len(),
        total_canonical_megaliths: SUB_BIOME_METADATA.len(),
        cleared_delve_count: unique_delves.len(),
        unique_themes_cleared: cleared_themes.len(),
        slain_apex_count: apex_set.len(),
        polities_ranked_count,
        unlocked_waystone_shrines,
        sub_biome_codex,
        milestones,
        frontier_hints,
    }
}

/// JSON wire wrapper around [`generate_dungeon_delve_plan`].
pub fn generate_dungeon_delve_plan_json(request_json: &str) -> Result<String, String> {
    let trimmed = request_json.trim();
    if trimmed.is_empty() {
        return Err("delve plan request JSON is empty".to_string());
    }
    let request: DelvePlanRequest = serde_json::from_str(trimmed)
        .map_err(|err| format!("invalid delve plan request JSON: {err}"))?;
    let plan = generate_dungeon_delve_plan(&request);
    serde_json::to_string(&plan).map_err(|err| format!("failed to serialize delve plan: {err}"))
}

/// JSON wire wrapper around [`compose_regional_quest_chain`].
pub fn compose_regional_quest_chain_json(request_json: &str) -> Result<String, String> {
    let trimmed = request_json.trim();
    if trimmed.is_empty() {
        return Err("quest chain request JSON is empty".to_string());
    }
    let request: QuestChainRequest = serde_json::from_str(trimmed)
        .map_err(|err| format!("invalid quest chain request JSON: {err}"))?;
    let chain = compose_regional_quest_chain(&request);
    serde_json::to_string(&chain).map_err(|err| format!("failed to serialize quest chain: {err}"))
}

/// JSON wire wrapper around [`evaluate_exploration_discovery`].
pub fn evaluate_exploration_discovery_json(request_json: &str) -> Result<String, String> {
    let trimmed = request_json.trim();
    if trimmed.is_empty() {
        return Err("discovery progress input JSON is empty".to_string());
    }
    let input: DiscoveryProgressInput = serde_json::from_str(trimmed)
        .map_err(|err| format!("invalid discovery progress input JSON: {err}"))?;
    let snapshot = evaluate_exploration_discovery(&input);
    serde_json::to_string(&snapshot)
        .map_err(|err| format!("failed to serialize discovery snapshot: {err}"))
}

fn resolve_chamber_count(tier: BountyTier, override_count: Option<usize>, hash: u64) -> usize {
    if let Some(n) = override_count {
        return n.clamp(MIN_DELVE_CHAMBERS, MAX_DELVE_CHAMBERS);
    }
    let bump = (hash % 2) as usize;
    match tier {
        BountyTier::T1 => (5 + bump).clamp(MIN_DELVE_CHAMBERS, MAX_DELVE_CHAMBERS),
        BountyTier::T2 => (6 + bump).clamp(MIN_DELVE_CHAMBERS, MAX_DELVE_CHAMBERS),
        BountyTier::T3 => (7 + bump).clamp(MIN_DELVE_CHAMBERS, MAX_DELVE_CHAMBERS),
        BountyTier::Boss => (8 + bump).clamp(MIN_DELVE_CHAMBERS, MAX_DELVE_CHAMBERS),
    }
}

fn chamber_blueprint(count: usize) -> &'static [(ChamberRole, u8)] {
    match count {
        5 => &[
            (ChamberRole::EntrancePortal, 0),
            (ChamberRole::TrapCorridor, 1),
            (ChamberRole::BarracksEncounter, 2),
            (ChamberRole::PuzzleSealGate, 3),
            (ChamberRole::BossSanctum, 4),
        ],
        6 => &[
            (ChamberRole::EntrancePortal, 0),
            (ChamberRole::TrapCorridor, 1),
            (ChamberRole::BarracksEncounter, 2),
            (ChamberRole::PuzzleSealGate, 3),
            (ChamberRole::BossSanctum, 4),
            (ChamberRole::TreasureVault, 5),
        ],
        7 => &[
            (ChamberRole::EntrancePortal, 0),
            (ChamberRole::TrapCorridor, 1),
            (ChamberRole::BarracksEncounter, 2),
            (ChamberRole::PuzzleSealGate, 2),
            (ChamberRole::BarracksEncounter, 3),
            (ChamberRole::BossSanctum, 4),
            (ChamberRole::TreasureVault, 5),
        ],
        8 => &[
            (ChamberRole::EntrancePortal, 0),
            (ChamberRole::TrapCorridor, 1),
            (ChamberRole::BarracksEncounter, 2),
            (ChamberRole::TrapCorridor, 2),
            (ChamberRole::PuzzleSealGate, 3),
            (ChamberRole::BarracksEncounter, 4),
            (ChamberRole::BossSanctum, 5),
            (ChamberRole::TreasureVault, 6),
        ],
        _ => &[
            (ChamberRole::EntrancePortal, 0),
            (ChamberRole::TrapCorridor, 1),
            (ChamberRole::BarracksEncounter, 2),
            (ChamberRole::PuzzleSealGate, 2),
            (ChamberRole::TrapCorridor, 3),
            (ChamberRole::BarracksEncounter, 3),
            (ChamberRole::PuzzleSealGate, 4),
            (ChamberRole::BossSanctum, 5),
            (ChamberRole::TreasureVault, 6),
        ],
    }
}

fn build_corridors(
    count: usize,
    chambers: &[DelveChamberNode],
    include_shortcut: bool,
    hash: u64,
) -> Vec<DelveCorridorEdge> {
    let pairs: &[(usize, usize, bool)] = match count {
        5 => &[(0, 1, false), (1, 2, false), (2, 3, false), (3, 4, true)],
        6 => &[
            (0, 1, false),
            (1, 2, false),
            (2, 3, false),
            (3, 4, true),
            (4, 5, false),
        ],
        7 => &[
            (0, 1, false),
            (1, 2, false),
            (1, 3, false),
            (2, 4, false),
            (3, 4, true),
            (4, 5, false),
            (5, 6, false),
        ],
        8 => &[
            (0, 1, false),
            (1, 2, false),
            (1, 3, false),
            (2, 4, false),
            (3, 4, false),
            (4, 5, true),
            (5, 6, false),
            (6, 7, false),
        ],
        _ => &[
            (0, 1, false),
            (1, 2, false),
            (1, 3, false),
            (2, 4, false),
            (3, 5, false),
            (4, 6, false),
            (5, 6, true),
            (6, 7, false),
            (7, 8, false),
        ],
    };

    let mut edges = Vec::with_capacity(pairs.len() + 1);
    for (idx, &(u, v, sealed)) in pairs.iter().enumerate() {
        let (Some(from_node), Some(to_node)) = (chambers.get(u), chambers.get(v)) else {
            continue;
        };
        let eh = mix_u64(hash, format!("edge:{idx}:{u}:{v}").as_bytes());
        edges.push(DelveCorridorEdge {
            from_chamber_id: from_node.chamber_id.clone(),
            to_chamber_id: to_node.chamber_id.clone(),
            is_shortcut: false,
            locked_by_seal: sealed,
            mechanism_tag: if sealed {
                Some("dng_dlv_ancient_seal_obelisk_gate".to_string())
            } else {
                None
            },
            traversal_m: 18 + (eh as u32 % 28),
        });
    }

    if include_shortcut {
        let shortcut_pair: (usize, usize) = match count {
            5 | 6 => (1, 3),
            7 => (1, 4),
            8 => (1, 5),
            _ => (1, 6),
        };
        if let (Some(from_node), Some(to_node)) =
            (chambers.get(shortcut_pair.0), chambers.get(shortcut_pair.1))
        {
            let sh = mix_u64(hash, b"shortcut_edge");
            edges.push(DelveCorridorEdge {
                from_chamber_id: from_node.chamber_id.clone(),
                to_chamber_id: to_node.chamber_id.clone(),
                is_shortcut: true,
                locked_by_seal: false,
                mechanism_tag: Some("pull_dungeon_rune_lever".to_string()),
                traversal_m: 12 + (sh as u32 % 14),
            });
        }
    }

    edges
}

fn chamber_assets_and_mechanisms(
    theme: DelveTheme,
    role: ChamberRole,
    tier: BountyTier,
    hash: u64,
) -> (&'static str, Vec<String>, Vec<String>) {
    let tier_idx = tier_index(tier);
    match role {
        ChamberRole::EntrancePortal => (
            PACK_DUNGEON_ENTRANCES,
            vec![
                theme.entrance_asset_id().to_string(),
                "dng_dlv_delver_camp_survey_tent".to_string(),
            ],
            vec![
                "attune_fast_travel_waystone".to_string(),
                if theme == DelveTheme::DeepwellMine {
                    "mch_deepwell_brass_steam_valve_wheel".to_string()
                } else {
                    "pull_dungeon_rune_lever".to_string()
                },
            ],
        ),
        ChamberRole::TrapCorridor => {
            let extra = if theme == DelveTheme::DeepwellMine {
                "dng_dlv_dwarven_steam_lift_cage"
            } else {
                "dng_dlv_pressure_plate_dart_pillar"
            };
            (
                PACK_DUNGEON_DELVER_TRAPS,
                vec![
                    "dng_dlv_pressure_plate_dart_pillar".to_string(),
                    extra.to_string(),
                ],
                vec![
                    "disarm_pressure_plate".to_string(),
                    "pull_dungeon_rune_lever".to_string(),
                ],
            )
        }
        ChamberRole::PuzzleSealGate => {
            let mech_asset = match theme {
                DelveTheme::DeepwellMine => "mch_deepwell_brass_steam_valve_wheel",
                DelveTheme::SunspireTomb => "mch_astral_mirror_light_pedestal",
                DelveTheme::CinderVault => "mch_shattered_rift_portal_ring",
                _ => "mch_ancient_rune_lever_console",
            };
            (
                PACK_DUNGEON_DELVER_TRAPS,
                vec![
                    "dng_dlv_ancient_seal_obelisk_gate".to_string(),
                    mech_asset.to_string(),
                ],
                vec![
                    "solve_runic_seal_gate".to_string(),
                    "pull_dungeon_rune_lever".to_string(),
                ],
            )
        }
        ChamberRole::BarracksEncounter => (
            PACK_DUNGEON_CHAMBER_SETPIECES,
            vec![if hash % 2 == 0 {
                theme.primary_setpiece_asset_id().to_string()
            } else {
                theme.secondary_setpiece_asset_id().to_string()
            }],
            vec!["clear_chamber_patrol".to_string()],
        ),
        ChamberRole::TreasureVault => {
            let mut setpieces = vec![
                "dng_dwarven_pressure_plate_treasure_pedestal".to_string(),
                if tier_idx >= 2 {
                    "rel_chest_drow_obsidian_strongbox".to_string()
                } else {
                    "rel_chest_ironbound_raider_hoard".to_string()
                },
            ];
            let mut mechanisms = vec![if tier_idx >= 2 {
                "unseal_obsidian_strongbox".to_string()
            } else {
                "open_reward_chest".to_string()
            }];
            if theme == DelveTheme::CinderVault || theme == DelveTheme::DeepwellMine || tier_idx >= 2 {
                setpieces.push("rel_shrine_cinder_forge_anvil_altar".to_string());
                mechanisms.push("temper_gear_at_forge".to_string());
            }
            (PACK_DUNGEON_RELICS_CHESTS, setpieces, mechanisms)
        }
        ChamberRole::BossSanctum => (
            PACK_DUNGEON_CHAMBER_SETPIECES,
            vec![
                theme.primary_setpiece_asset_id().to_string(),
                if theme == DelveTheme::CinderVault {
                    "dng_dlv_cinder_forge_relic_pedestal".to_string()
                } else {
                    "rel_chest_gilded_royal_reliquary".to_string()
                },
            ],
            vec![
                "open_boss_reliquary".to_string(),
                "attune_fast_travel_waystone".to_string(),
            ],
        ),
    }
}

fn select_dungeon_denizen_asset(theme: DelveTheme, hash: u64) -> String {
    let pool: &[&str] = match theme {
        DelveTheme::SunkenAbbey => &[
            "cfam_dng_amber_gel_cube_slime",
            "cfam_dng_floating_eye_observer",
        ],
        DelveTheme::CinderVault => &[
            "cfam_dng_stone_gargoyle_percher",
            "cfam_dng_floating_eye_observer",
        ],
        DelveTheme::DeepwellMine => &[
            "cfam_dng_treasure_chest_mimic",
            "cfam_dng_amber_gel_cube_slime",
        ],
        _ => &[
            "cfam_dng_amber_gel_cube_slime",
            "cfam_dng_floating_eye_observer",
            "cfam_dng_stone_gargoyle_percher",
            "cfam_dng_treasure_chest_mimic",
        ],
    };
    pool[(hash as usize) % pool.len()].to_string()
}

fn build_treasure_hoard(
    theme: DelveTheme,
    tier: BountyTier,
    chamber_count: usize,
    hash: u64,
) -> DelveTreasureHoard {
    let jitter = hash_unit_f32(mix_u64(hash, b"hoard"));
    let (base_gold, base_xp) = match tier {
        BountyTier::T1 => (90.0, 140.0),
        BountyTier::T2 => (220.0, 290.0),
        BountyTier::T3 => (460.0, 540.0),
        BountyTier::Boss => (920.0, 980.0),
    };
    let chamber_scale = 1.0 + ((chamber_count.saturating_sub(MIN_DELVE_CHAMBERS)) as f32) * 0.08;
    let gold_reward = (base_gold * chamber_scale * (0.90 + jitter * 0.25)).round() as u32;
    let xp_reward = (base_xp * chamber_scale * (0.92 + jitter * 0.20)).round() as u32;

    let mut chest_asset_ids = vec!["rel_chest_ironbound_raider_hoard".to_string()];
    if tier_index(tier) >= 2 {
        chest_asset_ids.push("rel_chest_drow_obsidian_strongbox".to_string());
    }
    if tier == BountyTier::Boss || tier == BountyTier::T3 {
        chest_asset_ids.push("rel_chest_gilded_royal_reliquary".to_string());
    }

    let theme_tag = match theme {
        DelveTheme::AncientCrypt => "barrow_sigil",
        DelveTheme::DeepwellMine => "mithril_assay",
        DelveTheme::SunkenAbbey => "sunken_bell_relic",
        DelveTheme::CinderVault => "cinder_core_shard",
        DelveTheme::FeyRootHollow => "moonsilk_reliquary",
        DelveTheme::SunspireTomb => "sunspire_astrolabe",
    };

    DelveTreasureHoard {
        gold_reward,
        xp_reward,
        relic_tier: tier,
        chest_asset_ids,
        loot_tags: vec![
            theme_tag.to_string(),
            format!("tier_{}", tier.as_str()),
            "delve_completion_cache".to_string(),
        ],
    }
}

fn select_delve_boss_species(
    theme: DelveTheme,
    sub_biome_id: &str,
    tier: BountyTier,
    hash: u64,
) -> WildMonsterSpecies {
    let pool: &[WildMonsterSpecies] = match (theme, tier) {
        (DelveTheme::CinderVault, BountyTier::Boss | BountyTier::T3) => &[
            WildMonsterSpecies::Dragonkin,
            WildMonsterSpecies::FireElemental,
        ],
        (DelveTheme::CinderVault, _) => &[
            WildMonsterSpecies::FireElemental,
            WildMonsterSpecies::Skeleton,
        ],
        (DelveTheme::DeepwellMine, BountyTier::Boss | BountyTier::T3) => {
            &[WildMonsterSpecies::Troll, WildMonsterSpecies::Ogre]
        }
        (DelveTheme::DeepwellMine, _) => {
            &[WildMonsterSpecies::Kobold, WildMonsterSpecies::Slime]
        }
        (DelveTheme::SunkenAbbey, BountyTier::Boss | BountyTier::T3) => {
            &[WildMonsterSpecies::Vampire, WildMonsterSpecies::Troll]
        }
        (DelveTheme::SunkenAbbey, _) => {
            &[WildMonsterSpecies::Ghoul, WildMonsterSpecies::Ghost]
        }
        (DelveTheme::FeyRootHollow, BountyTier::Boss | BountyTier::T3) => &[
            WildMonsterSpecies::Treant,
            WildMonsterSpecies::SilversilkSpider,
        ],
        (DelveTheme::FeyRootHollow, _) => &[
            WildMonsterSpecies::ManEatingPlant,
            WildMonsterSpecies::CaveSpider,
        ],
        (DelveTheme::SunspireTomb, BountyTier::Boss | BountyTier::T3) => {
            &[WildMonsterSpecies::Griffin, WildMonsterSpecies::Ogre]
        }
        (DelveTheme::SunspireTomb, _) => {
            &[WildMonsterSpecies::Skeleton, WildMonsterSpecies::Orc]
        }
        (DelveTheme::AncientCrypt, BountyTier::Boss | BountyTier::T3) => {
            if sub_biome_id == "alpine_frost_ridge" {
                &[
                    WildMonsterSpecies::IceElemental,
                    WildMonsterSpecies::SnowLeopard,
                ]
            } else {
                &[WildMonsterSpecies::Vampire, WildMonsterSpecies::Werewolf]
            }
        }
        (DelveTheme::AncientCrypt, _) => {
            if sub_biome_id == "alpine_frost_ridge" {
                &[WildMonsterSpecies::SnowLeopard, WildMonsterSpecies::Skeleton]
            } else {
                &[WildMonsterSpecies::Skeleton, WildMonsterSpecies::Ghoul]
            }
        }
    };
    let chosen = pool[(hash as usize) % pool.len()];
    if ALL_WILD_MONSTER_SPECIES.contains(&chosen) {
        chosen
    } else {
        WildMonsterSpecies::Skeleton
    }
}

fn select_delve_minion_species(
    theme: DelveTheme,
    sub_biome_id: &str,
    hash: u64,
) -> WildMonsterSpecies {
    let pool: &[WildMonsterSpecies] = match theme {
        DelveTheme::AncientCrypt => {
            if sub_biome_id == "alpine_frost_ridge" {
                &[WildMonsterSpecies::Skeleton, WildMonsterSpecies::Wolf]
            } else {
                &[
                    WildMonsterSpecies::Skeleton,
                    WildMonsterSpecies::Zombie,
                    WildMonsterSpecies::GiantRat,
                ]
            }
        }
        DelveTheme::DeepwellMine => &[
            WildMonsterSpecies::Kobold,
            WildMonsterSpecies::Slime,
            WildMonsterSpecies::GiantBat,
        ],
        DelveTheme::SunkenAbbey => &[
            WildMonsterSpecies::Ghoul,
            WildMonsterSpecies::Ghost,
            WildMonsterSpecies::Lizardfolk,
        ],
        DelveTheme::CinderVault => &[
            WildMonsterSpecies::FireElemental,
            WildMonsterSpecies::Orc,
            WildMonsterSpecies::Skeleton,
        ],
        DelveTheme::FeyRootHollow => &[
            WildMonsterSpecies::CaveSpider,
            WildMonsterSpecies::SilversilkSpider,
            WildMonsterSpecies::Antfolk,
        ],
        DelveTheme::SunspireTomb => &[
            WildMonsterSpecies::Goblin,
            WildMonsterSpecies::Orc,
            WildMonsterSpecies::Bandit,
        ],
    };
    pool[(hash as usize) % pool.len()]
}

fn format_chamber_label(theme: DelveTheme, role: ChamberRole, idx: usize, hash: u64) -> String {
    match role {
        ChamberRole::EntrancePortal => format!("{} Threshold", theme.label()),
        ChamberRole::TreasureVault => format!("{} Reliquary Vault", theme.label()),
        ChamberRole::BossSanctum => format!("{} Inner Sanctum", theme.label()),
        ChamberRole::TrapCorridor => {
            let names = ["Spike Gallery", "Pressure Passage", "Ward Corridor"];
            format!("{} {}", names[(hash as usize) % names.len()], idx)
        }
        ChamberRole::PuzzleSealGate => {
            let names = ["Runic Lock", "Sigil Vestibule", "Seal Arch"];
            format!("{} {}", names[(hash as usize) % names.len()], idx)
        }
        ChamberRole::BarracksEncounter => {
            let names = ["Guard Hall", "Staging Chamber", "Watch Crypt"];
            format!("{} {}", names[(hash as usize) % names.len()], idx)
        }
    }
}

fn select_verified_side_shaft(meta: &SubBiomeDelveMetadata, hash: u64) -> Option<String> {
    let pick = if hash % 3 == 0 {
        meta.alternate_side_shaft
    } else {
        meta.primary_side_shaft
    };
    if DEEPWELL_OUTER_SIDE_SHAFTS
        .iter()
        .any(|(shaft_id, _)| *shaft_id == pick)
    {
        Some(pick.to_string())
    } else {
        DEEPWELL_OUTER_SIDE_SHAFTS
            .first()
            .map(|(shaft_id, _)| (*shaft_id).to_string())
    }
}

fn resolve_quest_stage_count(tier: BountyTier, desired: Option<usize>) -> usize {
    if let Some(n) = desired {
        return n.clamp(MIN_QUEST_CHAIN_STAGES, MAX_QUEST_CHAIN_STAGES);
    }
    match tier {
        BountyTier::T1 => 3,
        BountyTier::T2 => 4,
        BountyTier::T3 | BountyTier::Boss => 5,
    }
}

fn select_stage_kinds(
    count: usize,
    active_event: Option<WorldEventKind>,
    theme: DelveTheme,
    hash: u64,
) -> Vec<QuestStageKind> {
    let prefer_relic = matches!(
        theme,
        DelveTheme::SunkenAbbey | DelveTheme::SunspireTomb | DelveTheme::AncientCrypt
    ) || matches!(active_event, Some(WorldEventKind::SunkenBellMistProcession));
    let prefer_seal = matches!(
        active_event,
        Some(WorldEventKind::CinderCultRitualSurge | WorldEventKind::SideWellDeepBreach)
    ) || matches!(theme, DelveTheme::CinderVault | DelveTheme::DeepwellMine);

    match count {
        3 => {
            let middle = if matches!(
                active_event,
                Some(WorldEventKind::WarbandRaidMarch | WorldEventKind::CaravanAmbush)
            ) {
                QuestStageKind::ClearOutpost
            } else if prefer_seal {
                QuestStageKind::SolveRunicSeal
            } else if prefer_relic && (hash % 2 == 0) {
                QuestStageKind::RetrieveRelic
            } else {
                QuestStageKind::DefeatBoss
            };
            vec![
                QuestStageKind::InvestigateLandmark,
                middle,
                QuestStageKind::ReportToGuild,
            ]
        }
        4 => {
            let stage_two = if prefer_relic && !prefer_seal {
                QuestStageKind::RetrieveRelic
            } else if prefer_seal {
                QuestStageKind::SolveRunicSeal
            } else {
                QuestStageKind::ClearOutpost
            };
            vec![
                QuestStageKind::InvestigateLandmark,
                stage_two,
                QuestStageKind::DefeatBoss,
                QuestStageKind::ReportToGuild,
            ]
        }
        _ => {
            let stage_two = if prefer_relic && (hash % 2 == 0) {
                QuestStageKind::RetrieveRelic
            } else {
                QuestStageKind::ClearOutpost
            };
            vec![
                QuestStageKind::InvestigateLandmark,
                stage_two,
                QuestStageKind::SolveRunicSeal,
                QuestStageKind::DefeatBoss,
                QuestStageKind::ReportToGuild,
            ]
        }
    }
}

fn build_discovery_milestones(
    explored_biomes: u32,
    activated_megaliths: u32,
    cleared_delves: u32,
    ranked_polities: u32,
    slain_apex: u32,
    claimed_set: &BTreeSet<DiscoveryMilestoneKind>,
) -> Vec<DiscoveryMilestone> {
    let mut out = Vec::new();
    let specs = [
        (
            DiscoveryMilestoneKind::SubBiomeExplored,
            "ms_sub_biome_pioneer",
            "Charted Frontiers",
            explored_biomes,
            3u32,
        ),
        (
            DiscoveryMilestoneKind::RunicMegalithActivated,
            "ms_megalith_attuned",
            "Waystone Resonance",
            activated_megaliths,
            3u32,
        ),
        (
            DiscoveryMilestoneKind::DelveCleared,
            "ms_delve_conqueror",
            "Sanctum Delver",
            cleared_delves,
            2u32,
        ),
        (
            DiscoveryMilestoneKind::PolityReputationRank,
            "ms_polity_envoy",
            "Chartered Envoy",
            ranked_polities,
            2u32,
        ),
        (
            DiscoveryMilestoneKind::ApexBeastSlain,
            "ms_apex_hunter",
            "Apex Trophy Bearer",
            slain_apex,
            1u32,
        ),
    ];

    for (kind, id, title, achieved, target) in specs {
        if achieved >= target {
            out.push(DiscoveryMilestone {
                kind,
                milestone_id: id.to_string(),
                title: title.to_string(),
                achieved_count: achieved,
                target_count: target,
                already_claimed: claimed_set.contains(&kind),
            });
        }
    }
    out
}

fn build_frontier_hints(
    explored_set: &BTreeSet<String>,
    activated_set: &BTreeSet<String>,
    biome_delve_counts: &BTreeMap<String, u32>,
    cleared_themes: &BTreeSet<DelveTheme>,
    normalized_rep: &BTreeMap<String, i32>,
    apex_set: &BTreeSet<WildMonsterSpecies>,
    world_seed: u64,
) -> Vec<FrontierHint> {
    let mut candidates: Vec<(u8, u64, FrontierHint)> = Vec::new();

    // 1. Unexplored sub-biomes adjacent to already explored biomes come first.
    let mut adjacent_unexplored: BTreeSet<String> = BTreeSet::new();
    for exp in explored_set {
        for &nbr in canonical_sub_biome_corridors(exp) {
            if !explored_set.contains(nbr) {
                adjacent_unexplored.insert(nbr.to_string());
            }
        }
    }
    for biome_id in CANONICAL_SUB_BIOMES {
        if explored_set.contains(biome_id) {
            continue;
        }
        let is_adj = adjacent_unexplored.contains(biome_id);
        let priority = if is_adj || explored_set.is_empty() {
            1
        } else {
            2
        };
        let h = mix_u64(world_seed, format!("hint_exp:{biome_id}").as_bytes());
        candidates.push((
            priority,
            h,
            FrontierHint {
                priority,
                sub_biome_id: biome_id.to_string(),
                action_kind: DiscoveryMilestoneKind::SubBiomeExplored,
                target_id: biome_id.to_string(),
                hint_text: format!("Explore {}", humanize_snake(biome_id)),
                estimated_mastery_gain_pct: 3.0,
            },
        ));
    }

    // 2. Unactivated megaliths inside already explored sub-biomes.
    for biome_id in explored_set {
        let meta = find_biome_metadata(biome_id);
        if !activated_set.contains(meta.megalith_id) {
            let h = mix_u64(world_seed, format!("hint_meg:{}", meta.megalith_id).as_bytes());
            candidates.push((
                1,
                h,
                FrontierHint {
                    priority: 1,
                    sub_biome_id: biome_id.clone(),
                    action_kind: DiscoveryMilestoneKind::RunicMegalithActivated,
                    target_id: meta.megalith_id.to_string(),
                    hint_text: format!(
                        "Activate {} to unlock fast travel",
                        meta.megalith_label
                    ),
                    estimated_mastery_gain_pct: 2.0,
                },
            ));
        }
    }

    // 3. Uncleared delves inside explored sub-biomes (preferring new themes).
    for biome_id in explored_set {
        if biome_delve_counts.contains_key(biome_id) {
            continue;
        }
        let meta = find_biome_metadata(biome_id);
        let gain = if cleared_themes.contains(&meta.default_theme) {
            0.5
        } else {
            2.5
        };
        let priority = if cleared_themes.contains(&meta.default_theme) {
            3
        } else {
            2
        };
        let h = mix_u64(world_seed, format!("hint_dlv:{biome_id}").as_bytes());
        candidates.push((
            priority,
            h,
            FrontierHint {
                priority,
                sub_biome_id: biome_id.clone(),
                action_kind: DiscoveryMilestoneKind::DelveCleared,
                target_id: meta.default_theme.as_str().to_string(),
                hint_text: format!(
                    "Clear a {} delve in {}",
                    meta.default_theme.label(),
                    humanize_snake(biome_id)
                ),
                estimated_mastery_gain_pct: gain,
            },
        ));
    }

    // 4. Polity reputation and apex beast opportunities as endgame hints.
    for polity in CANONICAL_POLITIES {
        let score = normalized_rep.get(polity).copied().unwrap_or(0);
        if reputation_rank_from_score(score) < 4 {
            let biome = polity_home_sub_biome(polity);
            let h = mix_u64(world_seed, format!("hint_rep:{polity}").as_bytes());
            candidates.push((
                4,
                h,
                FrontierHint {
                    priority: 4,
                    sub_biome_id: biome.to_string(),
                    action_kind: DiscoveryMilestoneKind::PolityReputationRank,
                    target_id: polity.to_string(),
                    hint_text: format!("Raise standing with {}", humanize_snake(polity)),
                    estimated_mastery_gain_pct: 0.5,
                },
            ));
        }
    }

    for &species in &CANONICAL_APEX_SPECIES {
        if !apex_set.contains(&species) {
            let h = mix_u64(world_seed, format!("hint_apx:{}", species.as_str()).as_bytes());
            candidates.push((
                3,
                h,
                FrontierHint {
                    priority: 3,
                    sub_biome_id: apex_home_sub_biome(species).to_string(),
                    action_kind: DiscoveryMilestoneKind::ApexBeastSlain,
                    target_id: species.as_str().to_string(),
                    hint_text: format!("Hunt apex {}", humanize_snake(species.as_str())),
                    estimated_mastery_gain_pct: 1.0,
                },
            ));
        }
    }

    candidates.sort_by(|a, b| {
        a.0.cmp(&b.0)
            .then_with(|| {
                b.2.estimated_mastery_gain_pct
                    .total_cmp(&a.2.estimated_mastery_gain_pct)
            })
            .then_with(|| a.1.cmp(&b.1))
            .then_with(|| a.2.target_id.cmp(&b.2.target_id))
    });

    candidates
        .into_iter()
        .take(MAX_FRONTIER_HINTS)
        .map(|(_, _, hint)| hint)
        .collect()
}

fn reputation_rank_from_score(score: i32) -> u8 {
    if score >= 800 {
        4
    } else if score >= 500 {
        3
    } else if score >= 250 {
        2
    } else if score >= 100 {
        1
    } else {
        0
    }
}

fn mastery_rank_label(pct: f32) -> &'static str {
    if pct >= 90.0 {
        "Crown Chronicler"
    } else if pct >= 65.0 {
        "Realm Warden"
    } else if pct >= 40.0 {
        "Grand Cartographer"
    } else if pct >= 18.0 {
        "Pathfinder"
    } else {
        "Wayfarer"
    }
}

fn find_biome_metadata(sub_biome_id: &str) -> &'static SubBiomeDelveMetadata {
    SUB_BIOME_METADATA
        .iter()
        .find(|m| m.sub_biome_id == sub_biome_id)
        .unwrap_or(&SUB_BIOME_METADATA[0])
}

fn canonical_or_fallback_biome(raw: &str, fallback: &str) -> String {
    let norm = normalize_id(raw);
    if CANONICAL_SUB_BIOMES.contains(&norm.as_str()) {
        norm
    } else if CANONICAL_SUB_BIOMES.contains(&fallback) {
        fallback.to_string()
    } else {
        CANONICAL_SUB_BIOMES[0].to_string()
    }
}

fn normalize_polity_id(raw: &str) -> String {
    let norm = normalize_id(raw);
    let mapped = match norm.as_str() {
        "hub_grand_freeport" | "pilot_port_hydro_megacity" => "kingdom_greyharbor_south",
        "capital_morningstar_dawncrest" => "kingdom_morningstar",
        "capital_emeraldbough_whitebirch" => "concord_emerald_bough",
        "capital_copperanvil_ironvein" => "commonwealth_copperanvil",
        "capital_ironthorn_frostgate" => "marches_ironthorn",
        "town_steppe" => "neutral_steppe_nomad_khanate",
        other => other,
    };
    if CANONICAL_POLITIES.contains(&mapped) {
        mapped.to_string()
    } else {
        "kingdom_greyharbor_south".to_string()
    }
}

fn polity_home_sub_biome(polity_id: &str) -> &'static str {
    match polity_id {
        "commonwealth_copperanvil" => "amber_canyon_badlands",
        "concord_emerald_bough" => "birch_sunlit_grove",
        "kingdom_greyharbor_south" => "coastal_saltmarsh_harbor",
        "kingdom_morningstar" => "dawncrest_alluvial_farmland",
        "marches_ironthorn" => "alpine_frost_ridge",
        "neutral_steppe_nomad_khanate" => "steppe_windgrass_plateau",
        _ => "coastal_saltmarsh_harbor",
    }
}

fn polity_hub_landmark(polity_id: &str) -> &'static str {
    match polity_id {
        "commonwealth_copperanvil" => "capital_copperanvil_ironvein",
        "concord_emerald_bough" => "capital_emeraldbough_whitebirch",
        "kingdom_greyharbor_south" => "hub_grand_freeport",
        "kingdom_morningstar" => "capital_morningstar_dawncrest",
        "marches_ironthorn" => "capital_ironthorn_frostgate",
        "neutral_steppe_nomad_khanate" => "town_steppe",
        _ => "hub_grand_freeport",
    }
}

fn polity_short_code(polity_id: &str) -> &'static str {
    match polity_id {
        "commonwealth_copperanvil" => "cpa",
        "concord_emerald_bough" => "emb",
        "kingdom_greyharbor_south" => "grh",
        "kingdom_morningstar" => "msr",
        "marches_ironthorn" => "irt",
        "neutral_steppe_nomad_khanate" => "snk",
        _ => "grh",
    }
}

fn apex_home_sub_biome(species: WildMonsterSpecies) -> &'static str {
    match species {
        WildMonsterSpecies::Bear | WildMonsterSpecies::Treant => "ancient_dense_pinewood",
        WildMonsterSpecies::Dragonkin | WildMonsterSpecies::FireElemental => {
            "cinder_charred_thicket"
        }
        WildMonsterSpecies::Griffin => "highland_windswept_larch",
        WildMonsterSpecies::IceElemental | WildMonsterSpecies::SnowLeopard => "alpine_frost_ridge",
        WildMonsterSpecies::Ogre => "amber_canyon_badlands",
        WildMonsterSpecies::Troll => "mistfen_willow_mire",
        WildMonsterSpecies::Vampire => "underdark_mycelium_cavern",
        _ => "birch_sunlit_grove",
    }
}

fn tier_from_danger(danger: u8) -> BountyTier {
    if danger >= 4 {
        BountyTier::Boss
    } else if danger == 3 {
        BountyTier::T3
    } else if danger == 2 {
        BountyTier::T2
    } else {
        BountyTier::T1
    }
}

const fn tier_index(tier: BountyTier) -> u8 {
    match tier {
        BountyTier::T1 => 0,
        BountyTier::T2 => 1,
        BountyTier::T3 => 2,
        BountyTier::Boss => 3,
    }
}

fn dedup_preserve_order(items: &mut Vec<String>) {
    let mut seen: BTreeSet<String> = BTreeSet::new();
    items.retain(|s| seen.insert(s.clone()));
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

fn slugify_id(raw: &str) -> String {
    let mut out = String::with_capacity(raw.len());
    let mut prev_sep = false;
    for ch in raw.trim().to_ascii_lowercase().chars() {
        if ch.is_ascii_alphanumeric() || ch == '_' {
            out.push(ch);
            prev_sep = false;
        } else if !prev_sep && !out.is_empty() {
            out.push('_');
            prev_sep = true;
        }
    }
    while out.ends_with('_') {
        out.pop();
    }
    if out.is_empty() {
        "unknown".to_string()
    } else {
        out
    }
}

fn compute_delve_hash(
    seed: u64,
    sub_biome_id: &str,
    theme: DelveTheme,
    tier: BountyTier,
    active_event: Option<WorldEventKind>,
) -> u64 {
    let mut h: u64 = 0xCBF2_9CE4_8422_2325;
    h = fnv1a_update(h, &seed.to_le_bytes());
    h = fnv1a_update(h, sub_biome_id.as_bytes());
    h = fnv1a_update(h, &[0xFF]);
    h = fnv1a_update(h, theme.as_str().as_bytes());
    h = fnv1a_update(h, &[0xFE]);
    h = fnv1a_update(h, tier.as_str().as_bytes());
    h = fnv1a_update(h, &[0xFD]);
    if let Some(ev) = active_event {
        h = fnv1a_update(h, ev.as_str().as_bytes());
    }
    xorshift64_star(h)
}

fn compute_quest_hash(
    seed: u64,
    day_index: u32,
    polity_id: &str,
    sub_biome_id: &str,
    tier: BountyTier,
    active_event: Option<WorldEventKind>,
) -> u64 {
    let mut h: u64 = 0xCBF2_9CE4_8422_2325;
    h = fnv1a_update(h, &seed.to_le_bytes());
    h = fnv1a_update(h, &day_index.to_le_bytes());
    h = fnv1a_update(h, polity_id.as_bytes());
    h = fnv1a_update(h, &[0xFC]);
    h = fnv1a_update(h, sub_biome_id.as_bytes());
    h = fnv1a_update(h, &[0xFB]);
    h = fnv1a_update(h, tier.as_str().as_bytes());
    h = fnv1a_update(h, &[0xFA]);
    if let Some(ev) = active_event {
        h = fnv1a_update(h, ev.as_str().as_bytes());
    }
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

const fn default_bounty_tier_t1() -> BountyTier {
    BountyTier::T1
}

const fn default_one_u8() -> u8 {
    1
}

const fn default_true() -> bool {
    true
}
