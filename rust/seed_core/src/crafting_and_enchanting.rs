//! Deterministic crafting recipe resolution, biome-reagent alchemy brewing, and
//! equipment tempering/elemental rune enchantment engine for Chronicles of the
//! Cinder Crown.
//!
//! Connects canonical `seed_core` SSOT types with zero duplication:
//! - `faction_economy_contracts::{CANONICAL_POLITIES, TradeCommodity}`
//! - `ecosystem_migration::CANONICAL_SUB_BIOMES`
//! - `seasonal_weather_and_hazards::{EnvironmentalHazardKind, WorldSeason}`
//!
//! Pure deterministic Rust with zero `unsafe`, zero unwrap/expect calls, zero
//! panic macros, zero `std::time`, and zero `HashMap`/`HashSet` usage. All
//! hashes use FNV-1a + `xorshift64*` and all associative collections use
//! `BTreeMap`/`BTreeSet`.

use crate::ecosystem_migration::CANONICAL_SUB_BIOMES;
use crate::faction_economy_contracts::{CANONICAL_POLITIES, TradeCommodity};
use crate::seasonal_weather_and_hazards::{EnvironmentalHazardKind, WorldSeason};
use serde::{Deserialize, Serialize};
use std::collections::BTreeMap;

/// Maximum artisan crafting/enchanting skill rating.
pub const MAX_ARTISAN_SKILL: u8 = 100;

/// Minimum allowed crafting workbench or altar tier.
pub const MIN_WORKBENCH_TIER: u8 = 1;

/// Maximum allowed crafting workbench or altar tier.
pub const MAX_WORKBENCH_TIER: u8 = 3;

/// Maximum allowed equipment temper refinement level (`+10`).
pub const MAX_TEMPER_LEVEL: u8 = 10;

/// Maximum crafting quantity resolved in a single recipe batch.
pub const MAX_CRAFT_QUANTITY: u32 = 20;

/// Minimum allowed crafting output power multiplier.
pub const MIN_POWER_MULTIPLIER: f32 = 1.0;

/// Maximum allowed crafting output power multiplier.
pub const MAX_POWER_MULTIPLIER: f32 = 1.85;

/// Minimum allowed brewed tonic potency multiplier.
pub const MIN_ALCHEMY_POTENCY: f32 = 1.0;

/// Maximum allowed brewed tonic potency multiplier.
pub const MAX_ALCHEMY_POTENCY: f32 = 2.5;

/// Minimum allowed brewed tonic duration in seconds.
pub const MIN_ALCHEMY_DURATION_SECS: u32 = 30;

/// Maximum allowed brewed tonic duration in seconds.
pub const MAX_ALCHEMY_DURATION_SECS: u32 = 600;

/// Minimum allowed environmental hazard mitigation rating from an alchemy tonic.
pub const MIN_HAZARD_MITIGATION: f32 = 0.0;

/// Maximum allowed environmental hazard mitigation rating from an alchemy tonic.
pub const MAX_HAZARD_MITIGATION: f32 = 0.65;

/// Minimum required reagent count for alchemy brewing.
pub const MIN_ALCHEMY_REAGENTS: usize = 2;

/// Maximum accepted reagent count for alchemy brewing.
pub const MAX_ALCHEMY_REAGENTS: usize = 3;

/// Minimum allowed tempered equipment attack multiplier.
pub const MIN_TEMPER_ATTACK_MULTIPLIER: f32 = 1.0;

/// Maximum allowed tempered equipment attack multiplier.
pub const MAX_TEMPER_ATTACK_MULTIPLIER: f32 = 2.10;

/// Minimum allowed elemental bonus damage fraction from rune infusion.
pub const MIN_ELEMENTAL_BONUS_DAMAGE: f32 = 0.0;

/// Maximum allowed elemental bonus damage fraction from rune infusion.
pub const MAX_ELEMENTAL_BONUS_DAMAGE: f32 = 0.55;

/// Canonical RPG crafting workbench and altar stations.
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum CraftingStationKind {
    #[default]
    ForgeAnvil,
    AlchemyTable,
    EnchantingAltar,
    BowyerBench,
    JewelerBench,
    CookHearth,
}

impl CraftingStationKind {
    /// Complete ordered catalog of all 6 canonical crafting stations.
    pub const ALL: [Self; 6] = [
        Self::ForgeAnvil,
        Self::AlchemyTable,
        Self::EnchantingAltar,
        Self::BowyerBench,
        Self::JewelerBench,
        Self::CookHearth,
    ];

    /// Canonical snake_case identifier.
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::ForgeAnvil => "forge_anvil",
            Self::AlchemyTable => "alchemy_table",
            Self::EnchantingAltar => "enchanting_altar",
            Self::BowyerBench => "bowyer_bench",
            Self::JewelerBench => "jeweler_bench",
            Self::CookHearth => "cook_hearth",
        }
    }

    /// Human-readable display label.
    pub const fn label(self) -> &'static str {
        match self {
            Self::ForgeAnvil => "Forge Anvil",
            Self::AlchemyTable => "Alchemy Table",
            Self::EnchantingAltar => "Enchanting Altar",
            Self::BowyerBench => "Bowyer Bench",
            Self::JewelerBench => "Jeweler Bench",
            Self::CookHearth => "Cook Hearth",
        }
    }

    /// Returns `true` when this station supports alchemy tonic brewing.
    pub const fn supports_alchemy_brewing(self) -> bool {
        matches!(self, Self::AlchemyTable | Self::CookHearth)
    }

    /// Returns `true` when this station supports equipment tempering and rune infusion.
    pub const fn supports_temper_and_enchant(self) -> bool {
        matches!(self, Self::ForgeAnvil | Self::EnchantingAltar)
    }
}

/// Canonical elemental magic schools for weapon/armor rune infusion.
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum ElementalInfusionKind {
    #[default]
    Pyromancy,
    Cryomancy,
    Stormcall,
    Verdant,
    Umbral,
    Astral,
}

impl ElementalInfusionKind {
    /// Complete ordered catalog of all 6 elemental infusion schools.
    pub const ALL: [Self; 6] = [
        Self::Pyromancy,
        Self::Cryomancy,
        Self::Stormcall,
        Self::Verdant,
        Self::Umbral,
        Self::Astral,
    ];

    /// Canonical snake_case identifier.
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::Pyromancy => "pyromancy",
            Self::Cryomancy => "cryomancy",
            Self::Stormcall => "stormcall",
            Self::Verdant => "verdant",
            Self::Umbral => "umbral",
            Self::Astral => "astral",
        }
    }

    /// Human-readable display label.
    pub const fn label(self) -> &'static str {
        match self {
            Self::Pyromancy => "Pyromancy",
            Self::Cryomancy => "Cryomancy",
            Self::Stormcall => "Stormcall",
            Self::Verdant => "Verdant",
            Self::Umbral => "Umbral",
            Self::Astral => "Astral",
        }
    }

    /// Primary canonical trade commodity catalyst required for this school.
    pub const fn catalyst_commodity(self) -> TradeCommodity {
        match self {
            Self::Pyromancy => TradeCommodity::SunSpices,
            Self::Cryomancy => TradeCommodity::ArcaneCrystal,
            Self::Stormcall => TradeCommodity::MithrilIngot,
            Self::Verdant => TradeCommodity::Timber,
            Self::Umbral => TradeCommodity::MoonSilk,
            Self::Astral => TradeCommodity::ArcaneCrystal,
        }
    }

    /// Secondary binding catalyst associated with this school.
    pub const fn secondary_catalyst(self) -> TradeCommodity {
        match self {
            Self::Pyromancy => TradeCommodity::IronOre,
            Self::Cryomancy => TradeCommodity::SaltedCod,
            Self::Stormcall => TradeCommodity::ArcaneCrystal,
            Self::Verdant => TradeCommodity::HighlandWool,
            Self::Umbral => TradeCommodity::ArcaneCrystal,
            Self::Astral => TradeCommodity::MithrilIngot,
        }
    }

    /// World season granting elemental attunement synergy for this school.
    pub const fn favored_season(self) -> WorldSeason {
        match self {
            Self::Pyromancy => WorldSeason::HighSummer,
            Self::Cryomancy => WorldSeason::DeepWinter,
            Self::Stormcall => WorldSeason::HarvestAutumn,
            Self::Verdant => WorldSeason::SpringBloom,
            Self::Umbral => WorldSeason::DeepWinter,
            Self::Astral => WorldSeason::HarvestAutumn,
        }
    }

    /// Environmental survival hazard countered by attuning this rune school.
    pub const fn mitigates_hazard(self) -> EnvironmentalHazardKind {
        match self {
            Self::Pyromancy => EnvironmentalHazardKind::HypothermiaCold,
            Self::Cryomancy => EnvironmentalHazardKind::DesertHeatstroke,
            Self::Stormcall => EnvironmentalHazardKind::GaleVisibility,
            Self::Verdant => EnvironmentalHazardKind::MireMiasma,
            Self::Umbral => EnvironmentalHazardKind::AshChoke,
            Self::Astral => EnvironmentalHazardKind::None,
        }
    }
}

/// Canonical 5-tier item quality scale mirroring `rarityTier` (`0..=4`).
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum ItemQualityTier {
    #[default]
    Common,
    Fine,
    Masterwork,
    Relic,
    Mythic,
}

impl ItemQualityTier {
    /// Complete ordered catalog of all 5 quality tiers (`0..=4`).
    pub const ALL: [Self; 5] = [
        Self::Common,
        Self::Fine,
        Self::Masterwork,
        Self::Relic,
        Self::Mythic,
    ];

    /// Canonical snake_case identifier.
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::Common => "common",
            Self::Fine => "fine",
            Self::Masterwork => "masterwork",
            Self::Relic => "relic",
            Self::Mythic => "mythic",
        }
    }

    /// Human-readable display label.
    pub const fn label(self) -> &'static str {
        match self {
            Self::Common => "Common",
            Self::Fine => "Fine",
            Self::Masterwork => "Masterwork",
            Self::Relic => "Relic",
            Self::Mythic => "Mythic",
        }
    }

    /// Integer rarity rank in `0..=4`.
    pub const fn rank(self) -> u8 {
        match self {
            Self::Common => 0,
            Self::Fine => 1,
            Self::Masterwork => 2,
            Self::Relic => 3,
            Self::Mythic => 4,
        }
    }

    /// Clamped constructor from an integer rank (`0..=4`).
    pub const fn from_rank(rank: u8) -> Self {
        match rank {
            0 => Self::Common,
            1 => Self::Fine,
            2 => Self::Masterwork,
            3 => Self::Relic,
            _ => Self::Mythic,
        }
    }

    /// Baseline crafting power multiplier floor for this quality tier.
    pub const fn power_multiplier_floor(self) -> f32 {
        match self {
            Self::Common => 1.0,
            Self::Fine => 1.12,
            Self::Masterwork => 1.30,
            Self::Relic => 1.52,
            Self::Mythic => 1.72,
        }
    }
}

/// Gameplay buff categories granted by brewed alchemy tonics and hearth dishes.
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum ConsumableEffectKind {
    #[default]
    HealthRestore,
    StaminaSurge,
    ThermalResist,
    FrostResist,
    PoisonWard,
    ArcaneFocus,
}

impl ConsumableEffectKind {
    /// Complete ordered catalog of all 6 consumable effect categories.
    pub const ALL: [Self; 6] = [
        Self::HealthRestore,
        Self::StaminaSurge,
        Self::ThermalResist,
        Self::FrostResist,
        Self::PoisonWard,
        Self::ArcaneFocus,
    ];

    /// Canonical snake_case identifier.
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::HealthRestore => "health_restore",
            Self::StaminaSurge => "stamina_surge",
            Self::ThermalResist => "thermal_resist",
            Self::FrostResist => "frost_resist",
            Self::PoisonWard => "poison_ward",
            Self::ArcaneFocus => "arcane_focus",
        }
    }

    /// Human-readable display label.
    pub const fn label(self) -> &'static str {
        match self {
            Self::HealthRestore => "Health Restore",
            Self::StaminaSurge => "Stamina Surge",
            Self::ThermalResist => "Thermal Resist",
            Self::FrostResist => "Frost Resist",
            Self::PoisonWard => "Poison Ward",
            Self::ArcaneFocus => "Arcane Focus",
        }
    }

    /// Canonical survival hazard directly mitigated by this consumable effect.
    pub const fn countered_hazard(self) -> EnvironmentalHazardKind {
        match self {
            Self::HealthRestore => EnvironmentalHazardKind::AshChoke,
            Self::StaminaSurge => EnvironmentalHazardKind::GaleVisibility,
            Self::ThermalResist => EnvironmentalHazardKind::DesertHeatstroke,
            Self::FrostResist => EnvironmentalHazardKind::HypothermiaCold,
            Self::PoisonWard => EnvironmentalHazardKind::MireMiasma,
            Self::ArcaneFocus => EnvironmentalHazardKind::None,
        }
    }

    /// Preferred trade commodity catalyst for synergy amplification.
    pub const fn preferred_catalyst(self) -> TradeCommodity {
        match self {
            Self::HealthRestore => TradeCommodity::SaltedCod,
            Self::StaminaSurge => TradeCommodity::HighlandWool,
            Self::ThermalResist => TradeCommodity::SunSpices,
            Self::FrostResist => TradeCommodity::IronOre,
            Self::PoisonWard => TradeCommodity::Timber,
            Self::ArcaneFocus => TradeCommodity::ArcaneCrystal,
        }
    }
}

#[derive(Debug, Clone, Copy)]
struct CanonicalRecipeDef {
    recipe_id: &'static str,
    output_item_id: &'static str,
    station: CraftingStationKind,
    favored_season: WorldSeason,
    materials: &'static [(TradeCommodity, u32)],
}

const CANONICAL_RECIPES: [CanonicalRecipeDef; 12] = [
    CanonicalRecipeDef {
        recipe_id: "forge_ironthorn_longsword",
        output_item_id: "c9_wpn_ironthorn_longsword",
        station: CraftingStationKind::ForgeAnvil,
        favored_season: WorldSeason::DeepWinter,
        materials: &[(TradeCommodity::IronOre, 3), (TradeCommodity::Timber, 1)],
    },
    CanonicalRecipeDef {
        recipe_id: "forge_mithril_bastion_blade",
        output_item_id: "c3_ca_wep_mithril_inlaid_greataxe",
        station: CraftingStationKind::ForgeAnvil,
        favored_season: WorldSeason::HarvestAutumn,
        materials: &[
            (TradeCommodity::MithrilIngot, 2),
            (TradeCommodity::IronOre, 2),
            (TradeCommodity::HighlandWool, 1),
        ],
    },
    CanonicalRecipeDef {
        recipe_id: "alch_hearthfire_salve",
        output_item_id: "tonic_hearthfire_salve",
        station: CraftingStationKind::AlchemyTable,
        favored_season: WorldSeason::HighSummer,
        materials: &[(TradeCommodity::SunSpices, 2), (TradeCommodity::SaltedCod, 1)],
    },
    CanonicalRecipeDef {
        recipe_id: "alch_mycelium_antidote",
        output_item_id: "tonic_mycelium_antidote",
        station: CraftingStationKind::AlchemyTable,
        favored_season: WorldSeason::SpringBloom,
        materials: &[
            (TradeCommodity::ArcaneCrystal, 1),
            (TradeCommodity::SunSpices, 1),
            (TradeCommodity::Timber, 1),
        ],
    },
    CanonicalRecipeDef {
        recipe_id: "ench_astral_ward_glyph",
        output_item_id: "rune_astral_ward_glyph",
        station: CraftingStationKind::EnchantingAltar,
        favored_season: WorldSeason::HarvestAutumn,
        materials: &[(TradeCommodity::ArcaneCrystal, 2), (TradeCommodity::MoonSilk, 1)],
    },
    CanonicalRecipeDef {
        recipe_id: "ench_cinder_rune_scroll",
        output_item_id: "rune_cinder_rune_scroll",
        station: CraftingStationKind::EnchantingAltar,
        favored_season: WorldSeason::HighSummer,
        materials: &[
            (TradeCommodity::ArcaneCrystal, 1),
            (TradeCommodity::SunSpices, 2),
            (TradeCommodity::MoonSilk, 1),
        ],
    },
    CanonicalRecipeDef {
        recipe_id: "bow_heartwood_longbow",
        output_item_id: "c2_wep_emeraldbough_heartwood_longbow",
        station: CraftingStationKind::BowyerBench,
        favored_season: WorldSeason::SpringBloom,
        materials: &[(TradeCommodity::Timber, 3), (TradeCommodity::HighlandWool, 1)],
    },
    CanonicalRecipeDef {
        recipe_id: "bow_windblade_greatbow",
        output_item_id: "c11_mhg_windblade_wyvern_greatbow",
        station: CraftingStationKind::BowyerBench,
        favored_season: WorldSeason::HarvestAutumn,
        materials: &[
            (TradeCommodity::Timber, 2),
            (TradeCommodity::MoonSilk, 2),
            (TradeCommodity::IronOre, 1),
        ],
    },
    CanonicalRecipeDef {
        recipe_id: "jwl_copperanvil_signet",
        output_item_id: "ring_copperanvil_signet",
        station: CraftingStationKind::JewelerBench,
        favored_season: WorldSeason::DeepWinter,
        materials: &[(TradeCommodity::MithrilIngot, 1), (TradeCommodity::ArcaneCrystal, 1)],
    },
    CanonicalRecipeDef {
        recipe_id: "jwl_starfall_astrolabe_amulet",
        output_item_id: "amulet_starfall_astrolabe",
        station: CraftingStationKind::JewelerBench,
        favored_season: WorldSeason::HarvestAutumn,
        materials: &[
            (TradeCommodity::ArcaneCrystal, 2),
            (TradeCommodity::MithrilIngot, 1),
            (TradeCommodity::MoonSilk, 1),
        ],
    },
    CanonicalRecipeDef {
        recipe_id: "cook_harbor_spiced_chowder",
        output_item_id: "meal_harbor_spiced_chowder",
        station: CraftingStationKind::CookHearth,
        favored_season: WorldSeason::SpringBloom,
        materials: &[(TradeCommodity::SaltedCod, 2), (TradeCommodity::SunSpices, 1)],
    },
    CanonicalRecipeDef {
        recipe_id: "cook_frostmarch_hearth_stew",
        output_item_id: "meal_frostmarch_hearth_stew",
        station: CraftingStationKind::CookHearth,
        favored_season: WorldSeason::DeepWinter,
        materials: &[
            (TradeCommodity::SaltedCod, 2),
            (TradeCommodity::SunSpices, 1),
            (TradeCommodity::Timber, 1),
        ],
    },
];

#[derive(Debug, Clone, Copy)]
struct BiomeReagentDef {
    reagent_id: &'static str,
    label: &'static str,
    sub_biome_id: &'static str,
    bloom_season: WorldSeason,
    effect: ConsumableEffectKind,
}

// One canonical harvested reagent for every entry in `CANONICAL_SUB_BIOMES`.
const BIOME_REAGENTS: [BiomeReagentDef; 12] = [
    BiomeReagentDef {
        reagent_id: "sunleaf_blossom",
        label: "Sunleaf",
        sub_biome_id: "birch_sunlit_grove",
        bloom_season: WorldSeason::SpringBloom,
        effect: ConsumableEffectKind::HealthRestore,
    },
    BiomeReagentDef {
        reagent_id: "resinous_pine_sap",
        label: "Pinesap",
        sub_biome_id: "ancient_dense_pinewood",
        bloom_season: WorldSeason::HarvestAutumn,
        effect: ConsumableEffectKind::StaminaSurge,
    },
    BiomeReagentDef {
        reagent_id: "willow_mire_reed",
        label: "Mirereed",
        sub_biome_id: "mistfen_willow_mire",
        bloom_season: WorldSeason::HarvestAutumn,
        effect: ConsumableEffectKind::PoisonWard,
    },
    BiomeReagentDef {
        reagent_id: "windlarch_lichen",
        label: "Windlichen",
        sub_biome_id: "highland_windswept_larch",
        bloom_season: WorldSeason::SpringBloom,
        effect: ConsumableEffectKind::StaminaSurge,
    },
    BiomeReagentDef {
        reagent_id: "frost_edelweiss",
        label: "Frostbloom",
        sub_biome_id: "alpine_frost_ridge",
        bloom_season: WorldSeason::DeepWinter,
        effect: ConsumableEffectKind::FrostResist,
    },
    BiomeReagentDef {
        reagent_id: "ember_cinder_cap",
        label: "Cindercap",
        sub_biome_id: "cinder_charred_thicket",
        bloom_season: WorldSeason::HighSummer,
        effect: ConsumableEffectKind::ThermalResist,
    },
    BiomeReagentDef {
        reagent_id: "sea_salt_kelp",
        label: "Saltkelp",
        sub_biome_id: "coastal_saltmarsh_harbor",
        bloom_season: WorldSeason::SpringBloom,
        effect: ConsumableEffectKind::PoisonWard,
    },
    BiomeReagentDef {
        reagent_id: "steppe_sage_root",
        label: "Steppesage",
        sub_biome_id: "steppe_windgrass_plateau",
        bloom_season: WorldSeason::HighSummer,
        effect: ConsumableEffectKind::StaminaSurge,
    },
    BiomeReagentDef {
        reagent_id: "amber_cactus_dew",
        label: "Amberdew",
        sub_biome_id: "amber_canyon_badlands",
        bloom_season: WorldSeason::HighSummer,
        effect: ConsumableEffectKind::ThermalResist,
    },
    BiomeReagentDef {
        reagent_id: "dawncrest_golden_wheat",
        label: "Dawnwheat",
        sub_biome_id: "dawncrest_alluvial_farmland",
        bloom_season: WorldSeason::HarvestAutumn,
        effect: ConsumableEffectKind::HealthRestore,
    },
    BiomeReagentDef {
        reagent_id: "luminous_mycelium_spore",
        label: "Glowspore",
        sub_biome_id: "underdark_mycelium_cavern",
        bloom_season: WorldSeason::DeepWinter,
        effect: ConsumableEffectKind::ArcaneFocus,
    },
    BiomeReagentDef {
        reagent_id: "karst_brine_crystal",
        label: "Brinecrystal",
        sub_biome_id: "deepwell_salt_karst_darkriver",
        bloom_season: WorldSeason::DeepWinter,
        effect: ConsumableEffectKind::FrostResist,
    },
];

/// Request evaluated by [`resolve_crafting_recipe`].
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct CraftingRecipeRequest {
    #[serde(default)]
    pub world_seed: u64,
    pub recipe_id: String,
    #[serde(default)]
    pub station: CraftingStationKind,
    #[serde(default)]
    pub expected_station: Option<CraftingStationKind>,
    #[serde(default)]
    pub polity_id: Option<String>,
    #[serde(default)]
    pub season: WorldSeason,
    #[serde(default)]
    pub festival_boon_active: bool,
    #[serde(default)]
    pub artisan_skill: u8,
    #[serde(default = "default_workbench_tier")]
    pub workbench_tier: u8,
    #[serde(default)]
    pub inventory: BTreeMap<TradeCommodity, u32>,
    #[serde(default)]
    pub required_materials_override: BTreeMap<TradeCommodity, u32>,
    #[serde(default)]
    pub quality_bias_01: f32,
    #[serde(default = "default_one_u32")]
    pub quantity: u32,
}

impl Default for CraftingRecipeRequest {
    fn default() -> Self {
        Self {
            world_seed: 0,
            recipe_id: "forge_ironthorn_longsword".to_string(),
            station: CraftingStationKind::ForgeAnvil,
            expected_station: None,
            polity_id: None,
            season: WorldSeason::SpringBloom,
            festival_boon_active: false,
            artisan_skill: 0,
            workbench_tier: MIN_WORKBENCH_TIER,
            inventory: BTreeMap::new(),
            required_materials_override: BTreeMap::new(),
            quality_bias_01: 0.0,
            quantity: 1,
        }
    }
}

/// Deterministic resolution output returned by [`resolve_crafting_recipe`].
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct CraftingRecipeOutcome {
    pub succeeded: bool,
    pub recipe_id: String,
    pub output_item_id: String,
    pub output_quantity: u32,
    pub station_used: CraftingStationKind,
    pub required_station: CraftingStationKind,
    pub station_mismatch: bool,
    #[serde(default)]
    pub failure_reason: Option<String>,
    pub quality_tier: ItemQualityTier,
    pub quality_rank: u8,
    pub masterwork_chance: f32,
    pub output_power_multiplier: f32,
    pub polity_affinity_bonus: f32,
    pub seasonal_boon_bonus: f32,
    pub consumed_materials: BTreeMap<TradeCommodity, u32>,
    pub missing_materials: BTreeMap<TradeCommodity, u32>,
    pub remaining_inventory: BTreeMap<TradeCommodity, u32>,
    pub deterministic_roll_01: f32,
    pub crafting_note: String,
}

/// Request evaluated by [`brew_alchemy_tonic`].
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct AlchemyBrewRequest {
    #[serde(default)]
    pub world_seed: u64,
    #[serde(default = "default_alchemy_station")]
    pub station: CraftingStationKind,
    #[serde(default = "default_workbench_tier")]
    pub workbench_tier: u8,
    #[serde(default)]
    pub artisan_skill: u8,
    #[serde(default)]
    pub sub_biome_id: String,
    #[serde(default)]
    pub season: WorldSeason,
    #[serde(default)]
    pub reagents: Vec<String>,
    #[serde(default)]
    pub catalyst: Option<TradeCommodity>,
    #[serde(default)]
    pub potency_bias_01: f32,
}

impl Default for AlchemyBrewRequest {
    fn default() -> Self {
        Self {
            world_seed: 0,
            station: CraftingStationKind::AlchemyTable,
            workbench_tier: MIN_WORKBENCH_TIER,
            artisan_skill: 0,
            sub_biome_id: "dawncrest_alluvial_farmland".to_string(),
            season: WorldSeason::SpringBloom,
            reagents: vec![
                "sunleaf_blossom".to_string(),
                "dawncrest_golden_wheat".to_string(),
            ],
            catalyst: None,
            potency_bias_01: 0.0,
        }
    }
}

/// Deterministic alchemy potion or hearth elixir outcome from [`brew_alchemy_tonic`].
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct AlchemyBrewOutcome {
    pub succeeded: bool,
    #[serde(default)]
    pub failure_reason: Option<String>,
    pub tonic_id: String,
    pub tonic_name: String,
    pub station_used: CraftingStationKind,
    pub sub_biome_id: String,
    pub season: WorldSeason,
    pub canonical_reagents: Vec<String>,
    pub effect: ConsumableEffectKind,
    pub quality_tier: ItemQualityTier,
    pub quality_rank: u8,
    pub potency: f32,
    pub duration_seconds: u32,
    pub mitigated_hazard: EnvironmentalHazardKind,
    pub hazard_mitigation_rating: f32,
    pub catalyst_synergy_active: bool,
    pub biome_reagent_matches: u32,
    pub seasonal_bloom_matches: u32,
    pub synergy_bonus: f32,
    pub brewing_note: String,
}

/// Request evaluated by [`temper_and_enchant_equipment`].
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct EquipmentTemperRequest {
    #[serde(default)]
    pub world_seed: u64,
    pub weapon_id: String,
    #[serde(default)]
    pub current_temper_level: u8,
    #[serde(default = "default_one_u8")]
    pub target_temper_steps: u8,
    #[serde(default)]
    pub existing_infusion: Option<ElementalInfusionKind>,
    #[serde(default)]
    pub requested_infusion: Option<ElementalInfusionKind>,
    #[serde(default)]
    pub station: CraftingStationKind,
    #[serde(default = "default_workbench_tier")]
    pub station_tier: u8,
    #[serde(default)]
    pub artisan_skill: u8,
    #[serde(default)]
    pub season: WorldSeason,
    #[serde(default)]
    pub catalysts: BTreeMap<TradeCommodity, u32>,
    #[serde(default)]
    pub available_gold: Option<u32>,
    #[serde(default)]
    pub enforce_costs: bool,
    #[serde(default)]
    pub synergy_bias_01: f32,
}

impl Default for EquipmentTemperRequest {
    fn default() -> Self {
        Self {
            world_seed: 0,
            weapon_id: "c9_wpn_northmarch_wolftooth_axe".to_string(),
            current_temper_level: 0,
            target_temper_steps: 1,
            existing_infusion: None,
            requested_infusion: None,
            station: CraftingStationKind::ForgeAnvil,
            station_tier: MIN_WORKBENCH_TIER,
            artisan_skill: 0,
            season: WorldSeason::SpringBloom,
            catalysts: BTreeMap::new(),
            available_gold: None,
            enforce_costs: false,
            synergy_bias_01: 0.0,
        }
    }
}

/// Deterministic tempering and rune infusion result from [`temper_and_enchant_equipment`].
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct EquipmentTemperOutcome {
    pub succeeded: bool,
    #[serde(default)]
    pub failure_reason: Option<String>,
    pub weapon_id: String,
    pub weapon_archetype: String,
    pub station_used: CraftingStationKind,
    pub previous_temper_level: u8,
    pub new_temper_level: u8,
    pub levels_gained: u8,
    pub at_temper_cap: bool,
    #[serde(default)]
    pub active_infusion: Option<ElementalInfusionKind>,
    pub infusion_changed: bool,
    pub quality_tier: ItemQualityTier,
    pub quality_rank: u8,
    pub attack_multiplier: f32,
    pub elemental_bonus_damage: f32,
    pub durability_bonus: u32,
    pub gold_cost: u32,
    pub required_materials: BTreeMap<TradeCommodity, u32>,
    pub consumed_materials: BTreeMap<TradeCommodity, u32>,
    pub missing_materials: BTreeMap<TradeCommodity, u32>,
    pub remaining_catalysts: BTreeMap<TradeCommodity, u32>,
    pub infusion_synergy_note: String,
}

/// Returns the canonical recipe IDs known by the built-in crafting catalog.
pub fn canonical_recipe_ids() -> [&'static str; 12] {
    [
        CANONICAL_RECIPES[0].recipe_id,
        CANONICAL_RECIPES[1].recipe_id,
        CANONICAL_RECIPES[2].recipe_id,
        CANONICAL_RECIPES[3].recipe_id,
        CANONICAL_RECIPES[4].recipe_id,
        CANONICAL_RECIPES[5].recipe_id,
        CANONICAL_RECIPES[6].recipe_id,
        CANONICAL_RECIPES[7].recipe_id,
        CANONICAL_RECIPES[8].recipe_id,
        CANONICAL_RECIPES[9].recipe_id,
        CANONICAL_RECIPES[10].recipe_id,
        CANONICAL_RECIPES[11].recipe_id,
    ]
}

/// Returns the canonical biome-harvested reagent IDs covering all 12 sub-biomes.
pub fn canonical_reagent_ids() -> [&'static str; 12] {
    [
        BIOME_REAGENTS[0].reagent_id,
        BIOME_REAGENTS[1].reagent_id,
        BIOME_REAGENTS[2].reagent_id,
        BIOME_REAGENTS[3].reagent_id,
        BIOME_REAGENTS[4].reagent_id,
        BIOME_REAGENTS[5].reagent_id,
        BIOME_REAGENTS[6].reagent_id,
        BIOME_REAGENTS[7].reagent_id,
        BIOME_REAGENTS[8].reagent_id,
        BIOME_REAGENTS[9].reagent_id,
        BIOME_REAGENTS[10].reagent_id,
        BIOME_REAGENTS[11].reagent_id,
    ]
}

/// Resolves a deterministic crafting, forging, bowyery, jeweling, enchanting, or
/// cooking recipe without mutating input inventory on failure.
///
/// Monotonicity invariant: holding `(world_seed, recipe_id, station, polity_id, season,
/// festival_boon_active, quantity, quality_bias_01)` constant, increasing `artisan_skill`
/// or `workbench_tier` never decreases `masterwork_chance`, `quality_rank`, or
/// `output_power_multiplier`.
pub fn resolve_crafting_recipe(req: &CraftingRecipeRequest) -> CraftingRecipeOutcome {
    let norm_recipe = normalize_id(&req.recipe_id);
    let quantity = req.quantity.clamp(1, MAX_CRAFT_QUANTITY);
    let skill = req.artisan_skill.min(MAX_ARTISAN_SKILL);
    let tier = req
        .workbench_tier
        .clamp(MIN_WORKBENCH_TIER, MAX_WORKBENCH_TIER);
    let quality_bias = clamp01(req.quality_bias_01);
    let original_inv = req.inventory.clone();

    let canonical_def = find_canonical_recipe(&norm_recipe);
    let has_custom_mats = !req.required_materials_override.is_empty();

    if canonical_def.is_none() && !has_custom_mats {
        return CraftingRecipeOutcome {
            succeeded: false,
            recipe_id: norm_recipe,
            output_item_id: String::new(),
            output_quantity: 0,
            station_used: req.station,
            required_station: req.expected_station.unwrap_or(req.station),
            station_mismatch: false,
            failure_reason: Some("unknown_recipe".to_string()),
            quality_tier: ItemQualityTier::Common,
            quality_rank: 0,
            masterwork_chance: 0.0,
            output_power_multiplier: MIN_POWER_MULTIPLIER,
            polity_affinity_bonus: 0.0,
            seasonal_boon_bonus: 0.0,
            consumed_materials: BTreeMap::new(),
            missing_materials: BTreeMap::new(),
            remaining_inventory: original_inv,
            deterministic_roll_01: 0.0,
            crafting_note: "Recipe ID is not registered and no override materials were supplied."
                .to_string(),
        };
    }

    let required_station = req
        .expected_station
        .or_else(|| canonical_def.map(|def| def.station))
        .unwrap_or(req.station);
    let output_item_id = canonical_def
        .map(|def| def.output_item_id.to_string())
        .unwrap_or_else(|| format!("crafted_{}", sanitize_slug(&norm_recipe)));
    let favored_season = canonical_def.map(|def| def.favored_season);

    if req.station != required_station {
        return CraftingRecipeOutcome {
            succeeded: false,
            recipe_id: norm_recipe,
            output_item_id,
            output_quantity: 0,
            station_used: req.station,
            required_station,
            station_mismatch: true,
            failure_reason: Some("station_mismatch".to_string()),
            quality_tier: ItemQualityTier::Common,
            quality_rank: 0,
            masterwork_chance: 0.0,
            output_power_multiplier: MIN_POWER_MULTIPLIER,
            polity_affinity_bonus: 0.0,
            seasonal_boon_bonus: 0.0,
            consumed_materials: BTreeMap::new(),
            missing_materials: BTreeMap::new(),
            remaining_inventory: original_inv,
            deterministic_roll_01: 0.0,
            crafting_note: format!(
                "Station mismatch: {} required, {} supplied.",
                required_station.label(),
                req.station.label()
            ),
        };
    }

    let mut required_materials: BTreeMap<TradeCommodity, u32> = BTreeMap::new();
    if has_custom_mats {
        for (&commodity, &count) in &req.required_materials_override {
            if count > 0 {
                let scaled = count.saturating_mul(quantity);
                let entry = required_materials.entry(commodity).or_insert(0);
                *entry = entry.saturating_add(scaled);
            }
        }
    } else if let Some(def) = canonical_def {
        for &(commodity, count) in def.materials {
            let scaled = count.saturating_mul(quantity);
            let entry = required_materials.entry(commodity).or_insert(0);
            *entry = entry.saturating_add(scaled);
        }
    }

    let mut missing_materials: BTreeMap<TradeCommodity, u32> = BTreeMap::new();
    for (&commodity, &needed) in &required_materials {
        let owned = original_inv.get(&commodity).copied().unwrap_or(0);
        if owned < needed {
            missing_materials.insert(commodity, needed.saturating_sub(owned));
        }
    }

    if !missing_materials.is_empty() {
        return CraftingRecipeOutcome {
            succeeded: false,
            recipe_id: norm_recipe,
            output_item_id,
            output_quantity: 0,
            station_used: req.station,
            required_station,
            station_mismatch: false,
            failure_reason: Some("insufficient_materials".to_string()),
            quality_tier: ItemQualityTier::Common,
            quality_rank: 0,
            masterwork_chance: 0.0,
            output_power_multiplier: MIN_POWER_MULTIPLIER,
            polity_affinity_bonus: 0.0,
            seasonal_boon_bonus: 0.0,
            consumed_materials: BTreeMap::new(),
            missing_materials,
            remaining_inventory: original_inv,
            deterministic_roll_01: 0.0,
            crafting_note: "Insufficient trade commodities; inventory left untouched.".to_string(),
        };
    }

    let mut remaining_inventory = original_inv;
    let mut consumed_materials: BTreeMap<TradeCommodity, u32> = BTreeMap::new();
    for (&commodity, &needed) in &required_materials {
        let owned = remaining_inventory.get(&commodity).copied().unwrap_or(0);
        let after = owned.saturating_sub(needed);
        if after == 0 {
            remaining_inventory.remove(&commodity);
        } else {
            remaining_inventory.insert(commodity, after);
        }
        consumed_materials.insert(commodity, needed);
    }

    let canonical_polity = req
        .polity_id
        .as_deref()
        .and_then(find_canonical_polity);
    let polity_affinity_bonus = match canonical_polity {
        Some(polity) => {
            let station_bonus = polity_station_affinity(polity, req.station);
            let surplus = polity_surplus_commodities(polity);
            let overlap = required_materials
                .keys()
                .filter(|c| surplus.contains(c))
                .count();
            let material_bonus = (overlap as f32 * 0.02).min(0.06);
            round4((station_bonus + material_bonus).min(0.12))
        }
        None => 0.0,
    };

    let season_match_bonus: f32 = match favored_season {
        Some(fav) if fav == req.season => 0.05,
        _ if req.season == WorldSeason::HarvestAutumn => 0.02,
        _ => 0.0,
    };
    let festival_bonus: f32 = if req.festival_boon_active { 0.05 } else { 0.0 };
    let seasonal_boon_bonus = round4((season_match_bonus + festival_bonus).min(0.10));

    // Roll intentionally excludes skill and tier so skill/tier increases remain
    // strictly monotonic for masterwork chance, quality tier, and power multiplier.
    let roll_hash = compute_crafting_hash(
        req.world_seed,
        &norm_recipe,
        req.station,
        canonical_polity.unwrap_or("none"),
        req.season,
        quantity,
    );
    let deterministic_roll_01 = round4(hash_unit_f32(roll_hash));

    let skill_term = (f32::from(skill) / f32::from(MAX_ARTISAN_SKILL)) * 0.50;
    let tier_term = f32::from(tier.saturating_sub(1)) * 0.12;
    let bias_term = quality_bias * 0.10;
    let chance_base = skill_term + tier_term + polity_affinity_bonus + seasonal_boon_bonus + bias_term;
    let masterwork_chance = round4(clamp01(chance_base));

    let score_01 = clamp01(chance_base + (deterministic_roll_01 - 0.5) * 0.14);
    let quality_tier = quality_tier_from_score(score_01);
    let output_power_multiplier = round4(clamp_range(
        MIN_POWER_MULTIPLIER + score_01 * (MAX_POWER_MULTIPLIER - MIN_POWER_MULTIPLIER),
        MIN_POWER_MULTIPLIER,
        MAX_POWER_MULTIPLIER,
    ));

    let crafting_note = format!(
        "Crafted {}x {} ({}) at {} tier {} (skill {}).",
        quantity,
        output_item_id,
        quality_tier.label(),
        req.station.label(),
        tier,
        skill
    );

    CraftingRecipeOutcome {
        succeeded: true,
        recipe_id: norm_recipe,
        output_item_id,
        output_quantity: quantity,
        station_used: req.station,
        required_station,
        station_mismatch: false,
        failure_reason: None,
        quality_tier,
        quality_rank: quality_tier.rank(),
        masterwork_chance,
        output_power_multiplier,
        polity_affinity_bonus,
        seasonal_boon_bonus,
        consumed_materials,
        missing_materials: BTreeMap::new(),
        remaining_inventory,
        deterministic_roll_01,
        crafting_note,
    }
}

/// Brews a deterministic alchemy potion or hearth elixir from 2 to 3 biome-harvested
/// reagents at `AlchemyTable` or `CookHearth`.
///
/// Permutation invariance invariant: reagent ordering has zero effect on the
/// resolved tonic ID, effect, potency, duration, or hazard mitigation rating.
pub fn brew_alchemy_tonic(req: &AlchemyBrewRequest) -> AlchemyBrewOutcome {
    let sub_biome_id = canonical_or_fallback_biome(&req.sub_biome_id, "dawncrest_alluvial_farmland");
    let tier = req
        .workbench_tier
        .clamp(MIN_WORKBENCH_TIER, MAX_WORKBENCH_TIER);
    let skill = req.artisan_skill.min(MAX_ARTISAN_SKILL);
    let potency_bias = clamp01(req.potency_bias_01);

    let mut canonical_reagents: Vec<String> = req
        .reagents
        .iter()
        .map(|raw| normalize_id(raw))
        .filter(|s| !s.is_empty())
        .collect();
    canonical_reagents.sort();

    if !req.station.supports_alchemy_brewing() {
        return AlchemyBrewOutcome {
            succeeded: false,
            failure_reason: Some("station_mismatch".to_string()),
            tonic_id: String::new(),
            tonic_name: String::new(),
            station_used: req.station,
            sub_biome_id,
            season: req.season,
            canonical_reagents,
            effect: ConsumableEffectKind::HealthRestore,
            quality_tier: ItemQualityTier::Common,
            quality_rank: 0,
            potency: MIN_ALCHEMY_POTENCY,
            duration_seconds: MIN_ALCHEMY_DURATION_SECS,
            mitigated_hazard: EnvironmentalHazardKind::None,
            hazard_mitigation_rating: MIN_HAZARD_MITIGATION,
            catalyst_synergy_active: false,
            biome_reagent_matches: 0,
            seasonal_bloom_matches: 0,
            synergy_bonus: 0.0,
            brewing_note: format!(
                "Cannot brew tonics at {}; use Alchemy Table or Cook Hearth.",
                req.station.label()
            ),
        };
    }

    let reagent_count = canonical_reagents.len();
    if !(MIN_ALCHEMY_REAGENTS..=MAX_ALCHEMY_REAGENTS).contains(&reagent_count) {
        return AlchemyBrewOutcome {
            succeeded: false,
            failure_reason: Some("invalid_reagent_count".to_string()),
            tonic_id: String::new(),
            tonic_name: String::new(),
            station_used: req.station,
            sub_biome_id,
            season: req.season,
            canonical_reagents,
            effect: ConsumableEffectKind::HealthRestore,
            quality_tier: ItemQualityTier::Common,
            quality_rank: 0,
            potency: MIN_ALCHEMY_POTENCY,
            duration_seconds: MIN_ALCHEMY_DURATION_SECS,
            mitigated_hazard: EnvironmentalHazardKind::None,
            hazard_mitigation_rating: MIN_HAZARD_MITIGATION,
            catalyst_synergy_active: false,
            biome_reagent_matches: 0,
            seasonal_bloom_matches: 0,
            synergy_bonus: 0.0,
            brewing_note: format!(
                "Alchemy brewing requires {} to {} reagents ({} supplied).",
                MIN_ALCHEMY_REAGENTS, MAX_ALCHEMY_REAGENTS, reagent_count
            ),
        };
    }

    let mut effect_votes: BTreeMap<ConsumableEffectKind, u32> = BTreeMap::new();
    let mut biome_reagent_matches = 0u32;
    let mut seasonal_bloom_matches = 0u32;
    let mut primary_label: Option<&str> = None;

    for reagent_id in &canonical_reagents {
        if let Some(def) = find_biome_reagent(reagent_id) {
            if primary_label.is_none() {
                primary_label = Some(def.label);
            }
            if def.sub_biome_id == sub_biome_id {
                biome_reagent_matches = biome_reagent_matches.saturating_add(1);
            }
            if def.bloom_season == req.season {
                seasonal_bloom_matches = seasonal_bloom_matches.saturating_add(1);
            }
            let entry = effect_votes.entry(def.effect).or_insert(0);
            *entry = entry.saturating_add(2);
        } else {
            let fallback_hash = mix_bytes(0xCBF2_9CE4_8422_2325, reagent_id.as_bytes());
            let idx = (fallback_hash as usize) % ConsumableEffectKind::ALL.len();
            let eff = ConsumableEffectKind::ALL[idx];
            let entry = effect_votes.entry(eff).or_insert(0);
            *entry = entry.saturating_add(1);
        }
    }

    // Choose dominant effect deterministically using BTreeMap order on ties.
    let mut chosen_effect = ConsumableEffectKind::HealthRestore;
    let mut best_vote = 0u32;
    for (&eff, &votes) in &effect_votes {
        if votes > best_vote {
            best_vote = votes;
            chosen_effect = eff;
        }
    }

    let mitigated_hazard = chosen_effect.countered_hazard();
    let catalyst_synergy_active = req
        .catalyst
        .is_some_and(|cat| cat == chosen_effect.preferred_catalyst());

    let triple_reagent_bonus = if canonical_reagents.len() == MAX_ALCHEMY_REAGENTS {
        0.10
    } else {
        0.0
    };
    let station_bonus = match req.station {
        CraftingStationKind::AlchemyTable => 0.14,
        CraftingStationKind::CookHearth => match chosen_effect {
            ConsumableEffectKind::HealthRestore | ConsumableEffectKind::StaminaSurge => 0.14,
            _ => 0.06,
        },
        _ => 0.0,
    };
    let biome_bonus = (biome_reagent_matches as f32 * 0.12).min(0.30);
    let season_bonus = (seasonal_bloom_matches as f32 * 0.10).min(0.24);
    let catalyst_bonus = if catalyst_synergy_active { 0.22 } else { 0.0 };
    let synergy_bonus = round4(biome_bonus + season_bonus + catalyst_bonus + triple_reagent_bonus);

    let skill_ratio = f32::from(skill) / f32::from(MAX_ARTISAN_SKILL);
    let tier_bonus = f32::from(tier.saturating_sub(1)) * 0.16;

    let brew_hash = compute_alchemy_hash(
        req.world_seed,
        req.station,
        &sub_biome_id,
        req.season,
        &canonical_reagents,
        req.catalyst,
    );
    let roll_01 = hash_unit_f32(brew_hash);

    let raw_potency = MIN_ALCHEMY_POTENCY
        + skill_ratio * 0.42
        + tier_bonus
        + station_bonus
        + synergy_bonus
        + potency_bias * 0.15
        + roll_01 * 0.06;
    let potency = round4(clamp_range(
        raw_potency,
        MIN_ALCHEMY_POTENCY,
        MAX_ALCHEMY_POTENCY,
    ));

    let duration_raw = 60.0
        + f32::from(tier.saturating_sub(1)) * 75.0
        + skill_ratio * 150.0
        + (biome_reagent_matches as f32) * 35.0
        + (seasonal_bloom_matches as f32) * 30.0
        + if catalyst_synergy_active { 90.0 } else { 0.0 }
        + if canonical_reagents.len() == MAX_ALCHEMY_REAGENTS {
            45.0
        } else {
            0.0
        }
        + potency_bias * 45.0;
    let duration_seconds =
        (duration_raw.round() as u32).clamp(MIN_ALCHEMY_DURATION_SECS, MAX_ALCHEMY_DURATION_SECS);

    let hazard_mitigation_rating = if mitigated_hazard.is_hazardous() {
        let raw_mit = 0.14
            + skill_ratio * 0.14
            + f32::from(tier.saturating_sub(1)) * 0.06
            + (biome_reagent_matches as f32) * 0.05
            + (seasonal_bloom_matches as f32) * 0.05
            + if catalyst_synergy_active { 0.12 } else { 0.0 }
            + potency_bias * 0.05;
        round4(clamp_range(
            raw_mit,
            MIN_HAZARD_MITIGATION,
            MAX_HAZARD_MITIGATION,
        ))
    } else {
        0.0
    };

    let quality_norm = clamp01(
        (potency - MIN_ALCHEMY_POTENCY) / (MAX_ALCHEMY_POTENCY - MIN_ALCHEMY_POTENCY),
    );
    let quality_tier = quality_tier_from_score(quality_norm);

    let tonic_id = format!(
        "tonic:{}:{}:{:08x}",
        chosen_effect.as_str(),
        req.season.as_str(),
        (brew_hash & 0xFFFF_FFFF) as u32
    );
    let prefix = primary_label.unwrap_or("Wayfarer");
    let vessel = match req.station {
        CraftingStationKind::CookHearth => "Broth",
        _ if quality_tier.rank() >= 3 => "Elixir",
        _ => "Tonic",
    };
    let tonic_name = format!("{prefix} {} {vessel}", chosen_effect.label());

    let brewing_note = if catalyst_synergy_active {
        format!(
            "Catalyst synergy active with {}; mitigates {} by {:.0}%.",
            chosen_effect.preferred_catalyst().as_str(),
            mitigated_hazard.label(),
            hazard_mitigation_rating * 100.0
        )
    } else if biome_reagent_matches > 0 || seasonal_bloom_matches > 0 {
        format!(
            "Matched {} biome reagent(s) and {} seasonal bloom(s) in {}.",
            biome_reagent_matches,
            seasonal_bloom_matches,
            req.season.label()
        )
    } else {
        format!(
            "Standard {} brew prepared at {}.",
            chosen_effect.label(),
            req.station.label()
        )
    };

    AlchemyBrewOutcome {
        succeeded: true,
        failure_reason: None,
        tonic_id,
        tonic_name,
        station_used: req.station,
        sub_biome_id,
        season: req.season,
        canonical_reagents,
        effect: chosen_effect,
        quality_tier,
        quality_rank: quality_tier.rank(),
        potency,
        duration_seconds,
        mitigated_hazard,
        hazard_mitigation_rating,
        catalyst_synergy_active,
        biome_reagent_matches,
        seasonal_bloom_matches,
        synergy_bonus,
        brewing_note,
    }
}

/// Deterministically tempers equipment (`+0 -> +10`) and optionally infuses an
/// elemental rune school for any `armory_v1.json` weapon or shield ID.
///
/// Idempotency invariant: calling again on an already `+10` weapon with no new
/// infusion requested leaves temper level at `10` with `gold_cost == 0` and
/// empty `required_materials`.
pub fn temper_and_enchant_equipment(req: &EquipmentTemperRequest) -> EquipmentTemperOutcome {
    let weapon_id = normalize_id(&req.weapon_id);
    let weapon_archetype = classify_weapon_archetype(&weapon_id).to_string();
    let prev_level = req.current_temper_level.min(MAX_TEMPER_LEVEL);
    let tier = req
        .station_tier
        .clamp(MIN_WORKBENCH_TIER, MAX_WORKBENCH_TIER);
    let skill = req.artisan_skill.min(MAX_ARTISAN_SKILL);
    let synergy_bias = clamp01(req.synergy_bias_01);
    let original_catalysts = req.catalysts.clone();

    if weapon_id.is_empty() {
        return EquipmentTemperOutcome {
            succeeded: false,
            failure_reason: Some("empty_weapon_id".to_string()),
            weapon_id,
            weapon_archetype,
            station_used: req.station,
            previous_temper_level: prev_level,
            new_temper_level: prev_level,
            levels_gained: 0,
            at_temper_cap: prev_level >= MAX_TEMPER_LEVEL,
            active_infusion: req.existing_infusion,
            infusion_changed: false,
            quality_tier: temper_quality_tier(prev_level, req.existing_infusion.is_some()),
            quality_rank: temper_quality_tier(prev_level, req.existing_infusion.is_some()).rank(),
            attack_multiplier: MIN_TEMPER_ATTACK_MULTIPLIER,
            elemental_bonus_damage: MIN_ELEMENTAL_BONUS_DAMAGE,
            durability_bonus: 0,
            gold_cost: 0,
            required_materials: BTreeMap::new(),
            consumed_materials: BTreeMap::new(),
            missing_materials: BTreeMap::new(),
            remaining_catalysts: original_catalysts,
            infusion_synergy_note: "Weapon ID cannot be empty.".to_string(),
        };
    }

    if !req.station.supports_temper_and_enchant() {
        let prev_attack = compute_attack_multiplier(prev_level, skill, tier, req.station);
        let prev_elem = compute_elemental_bonus(
            req.existing_infusion,
            prev_level,
            skill,
            tier,
            req.station,
            req.season,
            &weapon_id,
            &weapon_archetype,
            &original_catalysts,
            synergy_bias,
        )
        .0;
        let prev_durability =
            compute_durability_bonus(prev_level, tier, req.station, &weapon_archetype, false);
        let prev_quality = temper_quality_tier(prev_level, req.existing_infusion.is_some());
        return EquipmentTemperOutcome {
            succeeded: false,
            failure_reason: Some("station_mismatch".to_string()),
            weapon_id,
            weapon_archetype,
            station_used: req.station,
            previous_temper_level: prev_level,
            new_temper_level: prev_level,
            levels_gained: 0,
            at_temper_cap: prev_level >= MAX_TEMPER_LEVEL,
            active_infusion: req.existing_infusion,
            infusion_changed: false,
            quality_tier: prev_quality,
            quality_rank: prev_quality.rank(),
            attack_multiplier: prev_attack,
            elemental_bonus_damage: prev_elem,
            durability_bonus: prev_durability,
            gold_cost: 0,
            required_materials: BTreeMap::new(),
            consumed_materials: BTreeMap::new(),
            missing_materials: BTreeMap::new(),
            remaining_catalysts: original_catalysts,
            infusion_synergy_note: format!(
                "Cannot temper or infuse at {}; use Forge Anvil or Enchanting Altar.",
                req.station.label()
            ),
        };
    }

    let requested_steps = req.target_temper_steps.min(MAX_TEMPER_LEVEL);
    let candidate_new_level = prev_level.saturating_add(requested_steps).min(MAX_TEMPER_LEVEL);
    let levels_gained = candidate_new_level.saturating_sub(prev_level);
    let infusion_changed = req
        .requested_infusion
        .is_some_and(|wanted| Some(wanted) != req.existing_infusion);
    let active_infusion = if infusion_changed {
        req.requested_infusion
    } else {
        req.existing_infusion
    };

    let mut required_materials: BTreeMap<TradeCommodity, u32> = BTreeMap::new();
    let mut gold_cost = 0u32;

    for step in prev_level..candidate_new_level {
        let next_lvl = step.saturating_add(1);
        gold_cost = gold_cost.saturating_add(35u32.saturating_add(u32::from(next_lvl).saturating_mul(25)));
        if next_lvl <= 4 {
            let entry = required_materials.entry(TradeCommodity::IronOre).or_insert(0);
            *entry = entry.saturating_add(1);
        } else {
            let entry = required_materials
                .entry(TradeCommodity::MithrilIngot)
                .or_insert(0);
            *entry = entry.saturating_add(1);
            if next_lvl >= 8 {
                let cry = required_materials
                    .entry(TradeCommodity::ArcaneCrystal)
                    .or_insert(0);
                *cry = cry.saturating_add(1);
            }
        }
    }

    if infusion_changed {
        if let Some(inf) = active_infusion {
            let inf_fee = 120u32.saturating_add(u32::from(tier).saturating_mul(30));
            let discount = if inf.favored_season() == req.season {
                inf_fee / 10
            } else {
                0
            };
            gold_cost = gold_cost.saturating_add(inf_fee.saturating_sub(discount));
            let prim = required_materials
                .entry(inf.catalyst_commodity())
                .or_insert(0);
            *prim = prim.saturating_add(1);
            let sec = required_materials
                .entry(inf.secondary_catalyst())
                .or_insert(0);
            *sec = sec.saturating_add(1);
        }
    }

    let mut missing_materials: BTreeMap<TradeCommodity, u32> = BTreeMap::new();
    for (&commodity, &needed) in &required_materials {
        let owned = original_catalysts.get(&commodity).copied().unwrap_or(0);
        if owned < needed {
            missing_materials.insert(commodity, needed.saturating_sub(owned));
        }
    }

    let gold_short = req
        .available_gold
        .is_some_and(|budget| budget < gold_cost);

    if req.enforce_costs && (!missing_materials.is_empty() || gold_short) {
        let reason = if !missing_materials.is_empty() {
            "insufficient_catalysts"
        } else {
            "insufficient_gold"
        };
        let prev_attack = compute_attack_multiplier(prev_level, skill, tier, req.station);
        let prev_elem = compute_elemental_bonus(
            req.existing_infusion,
            prev_level,
            skill,
            tier,
            req.station,
            req.season,
            &weapon_id,
            &weapon_archetype,
            &original_catalysts,
            synergy_bias,
        )
        .0;
        let prev_durability =
            compute_durability_bonus(prev_level, tier, req.station, &weapon_archetype, false);
        let prev_quality = temper_quality_tier(prev_level, req.existing_infusion.is_some());
        return EquipmentTemperOutcome {
            succeeded: false,
            failure_reason: Some(reason.to_string()),
            weapon_id,
            weapon_archetype,
            station_used: req.station,
            previous_temper_level: prev_level,
            new_temper_level: prev_level,
            levels_gained: 0,
            at_temper_cap: prev_level >= MAX_TEMPER_LEVEL,
            active_infusion: req.existing_infusion,
            infusion_changed: false,
            quality_tier: prev_quality,
            quality_rank: prev_quality.rank(),
            attack_multiplier: prev_attack,
            elemental_bonus_damage: prev_elem,
            durability_bonus: prev_durability,
            gold_cost,
            required_materials,
            consumed_materials: BTreeMap::new(),
            missing_materials,
            remaining_catalysts: original_catalysts,
            infusion_synergy_note: "Cost requirements unmet; armament left unchanged.".to_string(),
        };
    }

    let mut consumed_materials: BTreeMap<TradeCommodity, u32> = BTreeMap::new();
    let mut remaining_catalysts = original_catalysts.clone();
    for (&commodity, &needed) in &required_materials {
        let owned = remaining_catalysts.get(&commodity).copied().unwrap_or(0);
        let take = owned.min(needed);
        if take > 0 {
            consumed_materials.insert(commodity, take);
            let after = owned.saturating_sub(take);
            if after == 0 {
                remaining_catalysts.remove(&commodity);
            } else {
                remaining_catalysts.insert(commodity, after);
            }
        }
    }

    let attack_multiplier =
        compute_attack_multiplier(candidate_new_level, skill, tier, req.station);
    let (elemental_bonus_damage, synergy_tags) = compute_elemental_bonus(
        active_infusion,
        candidate_new_level,
        skill,
        tier,
        req.station,
        req.season,
        &weapon_id,
        &weapon_archetype,
        &original_catalysts,
        synergy_bias,
    );
    let durability_bonus = compute_durability_bonus(
        candidate_new_level,
        tier,
        req.station,
        &weapon_archetype,
        levels_gained > 0,
    );
    let quality_tier = temper_quality_tier(candidate_new_level, active_infusion.is_some());
    let at_temper_cap = candidate_new_level >= MAX_TEMPER_LEVEL;

    let infusion_synergy_note = if at_temper_cap && levels_gained == 0 && !infusion_changed {
        format!(
            "Temper cap +{} reached; {} is already at peak refinement.",
            MAX_TEMPER_LEVEL, weapon_id
        )
    } else if let Some(inf) = active_infusion {
        if synergy_tags.is_empty() {
            format!(
                "{} rune bound to {} ({}) at +{} via {}.",
                inf.label(),
                weapon_id,
                weapon_archetype,
                candidate_new_level,
                req.station.label()
            )
        } else {
            format!(
                "{} resonates with {} on {} (+{}).",
                inf.label(),
                synergy_tags.join(", "),
                weapon_archetype,
                candidate_new_level
            )
        }
    } else {
        format!(
            "Tempered {} from +{} to +{} at {} tier {}.",
            weapon_id,
            prev_level,
            candidate_new_level,
            req.station.label(),
            tier
        )
    };

    EquipmentTemperOutcome {
        succeeded: true,
        failure_reason: None,
        weapon_id,
        weapon_archetype,
        station_used: req.station,
        previous_temper_level: prev_level,
        new_temper_level: candidate_new_level,
        levels_gained,
        at_temper_cap,
        active_infusion,
        infusion_changed,
        quality_tier,
        quality_rank: quality_tier.rank(),
        attack_multiplier,
        elemental_bonus_damage,
        durability_bonus,
        gold_cost,
        required_materials,
        consumed_materials,
        missing_materials,
        remaining_catalysts,
        infusion_synergy_note,
    }
}

/// JSON wire wrapper around [`resolve_crafting_recipe`].
pub fn resolve_crafting_recipe_json(request_json: &str) -> Result<String, String> {
    let request: CraftingRecipeRequest = parse_request_object(request_json, "crafting recipe")?;
    let outcome = resolve_crafting_recipe(&request);
    serde_json::to_string(&outcome)
        .map_err(|err| format!("failed to serialize crafting recipe outcome: {err}"))
}

/// JSON wire wrapper around [`brew_alchemy_tonic`].
pub fn brew_alchemy_tonic_json(request_json: &str) -> Result<String, String> {
    let request: AlchemyBrewRequest = parse_request_object(request_json, "alchemy brew")?;
    let outcome = brew_alchemy_tonic(&request);
    serde_json::to_string(&outcome)
        .map_err(|err| format!("failed to serialize alchemy brew outcome: {err}"))
}

/// JSON wire wrapper around [`temper_and_enchant_equipment`].
pub fn temper_and_enchant_equipment_json(request_json: &str) -> Result<String, String> {
    let request: EquipmentTemperRequest = parse_request_object(request_json, "equipment temper")?;
    let outcome = temper_and_enchant_equipment(&request);
    serde_json::to_string(&outcome)
        .map_err(|err| format!("failed to serialize equipment temper outcome: {err}"))
}

fn parse_request_object<T: serde::de::DeserializeOwned>(
    request_json: &str,
    label: &str,
) -> Result<T, String> {
    let trimmed = request_json.trim();
    if trimmed.is_empty() {
        return Err(format!("{label} request JSON is empty"));
    }
    if !trimmed.starts_with('{') {
        return Err(format!(
            "invalid {label} request JSON: expected JSON object"
        ));
    }
    serde_json::from_str(trimmed).map_err(|err| format!("invalid {label} request JSON: {err}"))
}

fn find_canonical_recipe(recipe_id: &str) -> Option<&'static CanonicalRecipeDef> {
    CANONICAL_RECIPES
        .iter()
        .find(|def| def.recipe_id == recipe_id)
}

fn find_biome_reagent(reagent_id: &str) -> Option<&'static BiomeReagentDef> {
    BIOME_REAGENTS
        .iter()
        .find(|def| def.reagent_id == reagent_id)
}

fn find_canonical_polity(raw: &str) -> Option<&'static str> {
    let norm = normalize_id(raw);
    CANONICAL_POLITIES
        .iter()
        .copied()
        .find(|&polity| polity == norm)
}

// Mirrors `faction_economy_contracts::POLITY_PROFILES` surplus lists for SSOT alignment.
fn polity_surplus_commodities(polity_id: &str) -> &'static [TradeCommodity] {
    match polity_id {
        "commonwealth_copperanvil" => &[
            TradeCommodity::IronOre,
            TradeCommodity::MithrilIngot,
            TradeCommodity::ArcaneCrystal,
        ],
        "concord_emerald_bough" => &[TradeCommodity::Timber, TradeCommodity::MoonSilk],
        "kingdom_greyharbor_south" => &[TradeCommodity::SaltedCod, TradeCommodity::SunSpices],
        "kingdom_morningstar" => &[TradeCommodity::Timber, TradeCommodity::HighlandWool],
        "marches_ironthorn" => &[TradeCommodity::HighlandWool, TradeCommodity::IronOre],
        "neutral_steppe_nomad_khanate" => &[
            TradeCommodity::HighlandWool,
            TradeCommodity::SunSpices,
            TradeCommodity::MoonSilk,
        ],
        _ => &[],
    }
}

fn polity_station_affinity(polity_id: &str, station: CraftingStationKind) -> f32 {
    match (polity_id, station) {
        ("commonwealth_copperanvil", CraftingStationKind::ForgeAnvil | CraftingStationKind::JewelerBench) => 0.06,
        ("concord_emerald_bough", CraftingStationKind::BowyerBench | CraftingStationKind::AlchemyTable) => 0.06,
        ("kingdom_greyharbor_south", CraftingStationKind::CookHearth | CraftingStationKind::AlchemyTable) => 0.06,
        ("kingdom_morningstar", CraftingStationKind::EnchantingAltar | CraftingStationKind::ForgeAnvil) => 0.06,
        ("marches_ironthorn", CraftingStationKind::ForgeAnvil | CraftingStationKind::BowyerBench) => 0.06,
        ("neutral_steppe_nomad_khanate", CraftingStationKind::JewelerBench | CraftingStationKind::CookHearth | CraftingStationKind::EnchantingAltar) => 0.06,
        _ => 0.0,
    }
}

fn quality_tier_from_score(score_01: f32) -> ItemQualityTier {
    let s = clamp01(score_01);
    if s < 0.20 {
        ItemQualityTier::Common
    } else if s < 0.42 {
        ItemQualityTier::Fine
    } else if s < 0.65 {
        ItemQualityTier::Masterwork
    } else if s < 0.86 {
        ItemQualityTier::Relic
    } else {
        ItemQualityTier::Mythic
    }
}

fn temper_quality_tier(level: u8, infused: bool) -> ItemQualityTier {
    if level >= MAX_TEMPER_LEVEL {
        ItemQualityTier::Mythic
    } else if level >= 8 {
        ItemQualityTier::Relic
    } else if level >= 5 {
        ItemQualityTier::Masterwork
    } else if level >= 2 || infused {
        ItemQualityTier::Fine
    } else {
        ItemQualityTier::Common
    }
}

fn classify_weapon_archetype(weapon_id: &str) -> &'static str {
    if contains_any(weapon_id, &["shield", "pavise"]) {
        "bulwark_shield"
    } else if contains_any(weapon_id, &["staff", "wand", "scepter", "orrery"]) {
        "arcane_focus"
    } else if contains_any(weapon_id, &["bow", "arbalest"]) {
        "ranged_bow"
    } else if contains_any(weapon_id, &["dagger", "dirk", "kris", "stiletto", "blades"]) {
        "swift_blade"
    } else if contains_any(weapon_id, &["axe", "hammer", "maul", "choppa", "cleaver"]) {
        "heavy_cleaver"
    } else if contains_any(weapon_id, &["spear", "lance", "halberd"]) {
        "polearm"
    } else if contains_any(weapon_id, &["sword", "blade", "cutlass", "scimitar", "sabre"]) {
        "martial_blade"
    } else {
        "standard_armament"
    }
}

fn archetype_favors_infusion(archetype: &str, infusion: ElementalInfusionKind) -> bool {
    matches!(
        (archetype, infusion),
        ("arcane_focus", ElementalInfusionKind::Astral | ElementalInfusionKind::Pyromancy | ElementalInfusionKind::Cryomancy | ElementalInfusionKind::Verdant | ElementalInfusionKind::Umbral)
            | ("ranged_bow", ElementalInfusionKind::Stormcall | ElementalInfusionKind::Verdant | ElementalInfusionKind::Cryomancy)
            | ("swift_blade", ElementalInfusionKind::Umbral | ElementalInfusionKind::Stormcall | ElementalInfusionKind::Verdant)
            | ("heavy_cleaver", ElementalInfusionKind::Pyromancy | ElementalInfusionKind::Stormcall)
            | ("polearm", ElementalInfusionKind::Stormcall | ElementalInfusionKind::Cryomancy | ElementalInfusionKind::Astral)
            | ("martial_blade", ElementalInfusionKind::Pyromancy | ElementalInfusionKind::Astral | ElementalInfusionKind::Cryomancy)
            | ("bulwark_shield", ElementalInfusionKind::Astral | ElementalInfusionKind::Cryomancy | ElementalInfusionKind::Verdant)
    )
}

fn weapon_id_resonates_with_infusion(weapon_id: &str, infusion: ElementalInfusionKind) -> bool {
    match infusion {
        ElementalInfusionKind::Pyromancy => {
            contains_any(weapon_id, &["pyro", "ember", "flame", "molten", "cinder", "sun"])
        }
        ElementalInfusionKind::Cryomancy => {
            contains_any(weapon_id, &["glacier", "ice", "frost", "rime", "snow"])
        }
        ElementalInfusionKind::Stormcall => {
            contains_any(weapon_id, &["thunder", "volt", "storm", "wind", "sicklewind"])
        }
        ElementalInfusionKind::Verdant => {
            contains_any(weapon_id, &["emerald", "briar", "moss", "vine", "leaf", "wood"])
        }
        ElementalInfusionKind::Umbral => {
            contains_any(weapon_id, &["void", "obsidian", "drow", "umbral", "shadow", "venom"])
        }
        ElementalInfusionKind::Astral => {
            contains_any(weapon_id, &["astral", "dawn", "star", "orrery", "astrolabe"])
        }
    }
}

fn compute_attack_multiplier(
    level: u8,
    skill: u8,
    tier: u8,
    station: CraftingStationKind,
) -> f32 {
    let temper_frac = f32::from(level.min(MAX_TEMPER_LEVEL)) / f32::from(MAX_TEMPER_LEVEL);
    let skill_ratio = f32::from(skill.min(MAX_ARTISAN_SKILL)) / f32::from(MAX_ARTISAN_SKILL);
    let tier_bonus = f32::from(tier.saturating_sub(1)) * 0.035;
    let forge_bonus = if station == CraftingStationKind::ForgeAnvil {
        0.03
    } else {
        0.0
    };
    let raw = MIN_TEMPER_ATTACK_MULTIPLIER
        + temper_frac * (0.88 + skill_ratio * 0.12 + tier_bonus + forge_bonus);
    round4(clamp_range(
        raw,
        MIN_TEMPER_ATTACK_MULTIPLIER,
        MAX_TEMPER_ATTACK_MULTIPLIER,
    ))
}

#[allow(clippy::too_many_arguments)]
fn compute_elemental_bonus(
    infusion: Option<ElementalInfusionKind>,
    level: u8,
    skill: u8,
    tier: u8,
    station: CraftingStationKind,
    season: WorldSeason,
    weapon_id: &str,
    archetype: &str,
    catalysts: &BTreeMap<TradeCommodity, u32>,
    synergy_bias: f32,
) -> (f32, Vec<&'static str>) {
    let Some(inf) = infusion else {
        return (MIN_ELEMENTAL_BONUS_DAMAGE, Vec::new());
    };
    let temper_frac = f32::from(level.min(MAX_TEMPER_LEVEL)) / f32::from(MAX_TEMPER_LEVEL);
    let skill_ratio = f32::from(skill.min(MAX_ARTISAN_SKILL)) / f32::from(MAX_ARTISAN_SKILL);
    let tier_bonus = f32::from(tier.saturating_sub(1)) * 0.03;

    let mut tags = Vec::new();
    let altar_bonus = if station == CraftingStationKind::EnchantingAltar {
        tags.push("altar focus");
        0.04
    } else {
        0.0
    };
    let catalyst_bonus = if catalysts.get(&inf.catalyst_commodity()).copied().unwrap_or(0) > 0 {
        tags.push("primary catalyst");
        0.04
    } else {
        0.0
    };
    let season_bonus = if inf.favored_season() == season {
        tags.push(season.label());
        0.03
    } else {
        0.0
    };
    let archetype_bonus = if archetype_favors_infusion(archetype, inf) {
        tags.push("weapon archetype");
        0.03
    } else {
        0.0
    };
    let resonance_bonus = if weapon_id_resonates_with_infusion(weapon_id, inf) {
        tags.push("innate rune");
        0.05
    } else {
        0.0
    };

    let raw = 0.14
        + temper_frac * 0.16
        + skill_ratio * 0.08
        + tier_bonus
        + altar_bonus
        + catalyst_bonus
        + season_bonus
        + archetype_bonus
        + resonance_bonus
        + clamp01(synergy_bias) * 0.04;
    let bounded = round4(clamp_range(
        raw,
        MIN_ELEMENTAL_BONUS_DAMAGE,
        MAX_ELEMENTAL_BONUS_DAMAGE,
    ));
    (bounded, tags)
}

fn compute_durability_bonus(
    level: u8,
    tier: u8,
    station: CraftingStationKind,
    archetype: &str,
    applied_forge_work: bool,
) -> u32 {
    if level == 0 && !applied_forge_work {
        return 0;
    }
    let base = u32::from(level).saturating_mul(12);
    let tier_part = u32::from(tier.saturating_sub(1)).saturating_mul(8);
    let forge_part = if station == CraftingStationKind::ForgeAnvil && level > 0 {
        10
    } else {
        0
    };
    let shield_part = if archetype == "bulwark_shield" && level > 0 {
        15
    } else {
        0
    };
    base.saturating_add(tier_part)
        .saturating_add(forge_part)
        .saturating_add(shield_part)
}

fn canonical_or_fallback_biome(raw: &str, fallback: &str) -> String {
    let norm = normalize_id(raw);
    for &canonical in &CANONICAL_SUB_BIOMES {
        if canonical == norm {
            return canonical.to_string();
        }
    }
    fallback.to_string()
}

fn contains_any(haystack: &str, needles: &[&str]) -> bool {
    needles.iter().any(|needle| haystack.contains(needle))
}

fn normalize_id(raw: &str) -> String {
    raw.trim().to_ascii_lowercase()
}

fn sanitize_slug(raw: &str) -> String {
    let mut out = String::with_capacity(raw.len());
    for ch in raw.chars() {
        if ch.is_ascii_alphanumeric() || ch == '_' {
            out.push(ch);
        } else {
            out.push('_');
        }
    }
    out
}

fn compute_crafting_hash(
    seed: u64,
    recipe_id: &str,
    station: CraftingStationKind,
    polity_id: &str,
    season: WorldSeason,
    quantity: u32,
) -> u64 {
    let mut h: u64 = 0xCBF2_9CE4_8422_2325;
    h = fnv1a_update(h, &seed.to_le_bytes());
    h = fnv1a_update(h, &[0xC1]);
    h = fnv1a_update(h, recipe_id.as_bytes());
    h = fnv1a_update(h, &[0xC2]);
    h = fnv1a_update(h, station.as_str().as_bytes());
    h = fnv1a_update(h, &[0xC3]);
    h = fnv1a_update(h, polity_id.as_bytes());
    h = fnv1a_update(h, &[0xC4]);
    h = fnv1a_update(h, season.as_str().as_bytes());
    h = fnv1a_update(h, &[0xC5]);
    h = fnv1a_update(h, &quantity.to_le_bytes());
    xorshift64_star(h)
}

fn compute_alchemy_hash(
    seed: u64,
    station: CraftingStationKind,
    sub_biome_id: &str,
    season: WorldSeason,
    sorted_reagents: &[String],
    catalyst: Option<TradeCommodity>,
) -> u64 {
    let mut h: u64 = 0xCBF2_9CE4_8422_2325;
    h = fnv1a_update(h, &seed.to_le_bytes());
    h = fnv1a_update(h, &[0xA1]);
    h = fnv1a_update(h, station.as_str().as_bytes());
    h = fnv1a_update(h, &[0xA2]);
    h = fnv1a_update(h, sub_biome_id.as_bytes());
    h = fnv1a_update(h, &[0xA3]);
    h = fnv1a_update(h, season.as_str().as_bytes());
    for reagent in sorted_reagents {
        h = fnv1a_update(h, &[0xA4]);
        h = fnv1a_update(h, reagent.as_bytes());
    }
    h = fnv1a_update(h, &[0xA5]);
    h = fnv1a_update(
        h,
        catalyst.map(TradeCommodity::as_str).unwrap_or("none").as_bytes(),
    );
    xorshift64_star(h)
}

fn mix_bytes(base: u64, tag: &[u8]) -> u64 {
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
        min_v
    }
}

fn round4(value: f32) -> f32 {
    if value.is_finite() {
        (value * 10000.0).round() / 10000.0
    } else {
        0.0
    }
}

const fn default_workbench_tier() -> u8 {
    MIN_WORKBENCH_TIER
}

const fn default_one_u32() -> u32 {
    1
}

const fn default_one_u8() -> u8 {
    1
}

const fn default_alchemy_station() -> CraftingStationKind {
    CraftingStationKind::AlchemyTable
}
