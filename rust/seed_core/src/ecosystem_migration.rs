//! Deterministic living ecosystem food-chain, diurnal lair shift, and biome
//! migration solver for wild creatures and monsters.
//!
//! Reuses canonical `seed_core` types (`ecology_ai::WildMonsterSpecies` and
//! `species_ai_doctrine`, `daily_jobs::{NpcSchedulePhase, SocietyWeather}`, and
//! `world_event_scheduler::WorldEventKind`) plus the 12 verbatim `sub_biomes`
//! from `godot/data/full_catalog_biome_rules.json`.
//!
//! Pure deterministic Rust with zero `unsafe`, zero `.unwrap()`, zero `.expect()`,
//! and zero `std::time` dependencies. All outputs are canonically sorted so
//! repeated evaluations and permuted input slices produce identical results.

use crate::daily_jobs::{NpcSchedulePhase, SocietyWeather};
use crate::ecology_ai::{
    species_ai_doctrine, MonsterCircadian, MonsterSocialStructure, WildMonsterSpecies,
};
use crate::world_event_scheduler::WorldEventKind;
use serde::{Deserialize, Serialize};
use std::collections::BTreeMap;

/// Normalized hunger threshold that triggers cross-biome foraging migration.
pub const HUNGER_MIGRATION_THRESHOLD: f32 = 0.65;

/// Normalized threat pressure threshold that triggers evacuation migration.
pub const THREAT_MIGRATION_THRESHOLD: f32 = 0.60;

/// Minimum single-species headcount that triggers overcrowding dispersal.
pub const OVERCROWDING_HEADCOUNT_THRESHOLD: u32 = 16;

/// Minimum `prey_group_size` required for a `ForagerHerd` to form a defensive circle
/// against a solitary predator instead of bolting downwind.
pub const DEFENSIVE_CIRCLE_MIN_GROUP: u32 = 5;

/// Minimum `prey_group_size` required for a `ForagerHerd` to stand in a defensive circle
/// against a non-apex pack predator.
pub const DEFENSIVE_CIRCLE_PACK_GROUP: u32 = 10;

/// Complete ordered catalog of the 12 canonical sub-biome IDs matching
/// `godot/data/full_catalog_biome_rules.json`.
pub const CANONICAL_SUB_BIOMES: [&str; 12] = [
    "birch_sunlit_grove",
    "ancient_dense_pinewood",
    "mistfen_willow_mire",
    "highland_windswept_larch",
    "alpine_frost_ridge",
    "cinder_charred_thicket",
    "coastal_saltmarsh_harbor",
    "steppe_windgrass_plateau",
    "amber_canyon_badlands",
    "dawncrest_alluvial_farmland",
    "underdark_mycelium_cavern",
    "deepwell_salt_karst_darkriver",
];

/// Broad trophic role governing diurnal rhythm overrides, encounter resolution,
/// and cross-biome migration triggers.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum EcologicalTrophicTier {
    AmbientPrey,
    ForagerHerd,
    PackPredator,
    NocturnalStalker,
    ApexTerritorial,
    CampRaider,
}

impl EcologicalTrophicTier {
    /// Complete ordered list of all 6 trophic tiers.
    pub const ALL: [Self; 6] = [
        Self::AmbientPrey,
        Self::ForagerHerd,
        Self::PackPredator,
        Self::NocturnalStalker,
        Self::ApexTerritorial,
        Self::CampRaider,
    ];

    /// Canonical snake_case identifier.
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::AmbientPrey => "ambient_prey",
            Self::ForagerHerd => "forager_herd",
            Self::PackPredator => "pack_predator",
            Self::NocturnalStalker => "nocturnal_stalker",
            Self::ApexTerritorial => "apex_territorial",
            Self::CampRaider => "camp_raider",
        }
    }

    /// Food-chain dominance rank used for predator-prey and retreat comparisons.
    pub const fn dominance_rank(self) -> u8 {
        match self {
            Self::AmbientPrey => 0,
            Self::ForagerHerd => 1,
            Self::CampRaider => 2,
            Self::PackPredator => 3,
            Self::NocturnalStalker => 3,
            Self::ApexTerritorial => 5,
        }
    }

    /// Returns `true` for prey/forager tiers that prioritize open grazing and fleeing threats.
    pub const fn is_prey(self) -> bool {
        matches!(self, Self::AmbientPrey | Self::ForagerHerd)
    }

    /// Returns `true` for hunting, stalking, raiding, or apex tiers.
    pub const fn is_predator(self) -> bool {
        !self.is_prey()
    }
}

/// Resolved diurnal activity mode for a species population under current schedule and weather.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum DiurnalActivityMode {
    ActivePatrol,
    ForagingOpen,
    LairResting,
    NocturnalProwl,
    StormSheltering,
}

impl DiurnalActivityMode {
    /// Complete ordered list of all 5 diurnal activity modes.
    pub const ALL: [Self; 5] = [
        Self::ActivePatrol,
        Self::ForagingOpen,
        Self::LairResting,
        Self::NocturnalProwl,
        Self::StormSheltering,
    ];

    /// Canonical snake_case identifier.
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::ActivePatrol => "active_patrol",
            Self::ForagingOpen => "foraging_open",
            Self::LairResting => "lair_resting",
            Self::NocturnalProwl => "nocturnal_prowl",
            Self::StormSheltering => "storm_sheltering",
        }
    }
}

/// Emergent outcome when two wild populations cross paths within sensing range.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum PredatorPreyOutcome {
    Ignore,
    HerdFleeDownwind,
    DefensiveCircle,
    PackAmbushHunt,
    ApexTerritorialClash,
    ScavengeRetreat,
}

impl PredatorPreyOutcome {
    /// Complete ordered list of all 6 predator-prey outcomes.
    pub const ALL: [Self; 6] = [
        Self::Ignore,
        Self::HerdFleeDownwind,
        Self::DefensiveCircle,
        Self::PackAmbushHunt,
        Self::ApexTerritorialClash,
        Self::ScavengeRetreat,
    ];

    /// Canonical snake_case identifier.
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::Ignore => "ignore",
            Self::HerdFleeDownwind => "herd_flee_downwind",
            Self::DefensiveCircle => "defensive_circle",
            Self::PackAmbushHunt => "pack_ambush_hunt",
            Self::ApexTerritorialClash => "apex_territorial_clash",
            Self::ScavengeRetreat => "scavenge_retreat",
        }
    }
}

/// Ecological driver explaining why a population migrates across a sub-biome corridor.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum MigrationReason {
    HungerForagePush,
    ThreatEvacuation,
    StormAshfallRefuge,
    EventPressureShift,
    OvercrowdingDispersal,
    RaidStagingAdvance,
}

impl MigrationReason {
    /// Complete ordered list of all 6 migration reasons.
    pub const ALL: [Self; 6] = [
        Self::HungerForagePush,
        Self::ThreatEvacuation,
        Self::StormAshfallRefuge,
        Self::EventPressureShift,
        Self::OvercrowdingDispersal,
        Self::RaidStagingAdvance,
    ];

    /// Canonical snake_case identifier.
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::HungerForagePush => "hunger_forage_push",
            Self::ThreatEvacuation => "threat_evacuation",
            Self::StormAshfallRefuge => "storm_ashfall_refuge",
            Self::EventPressureShift => "event_pressure_shift",
            Self::OvercrowdingDispersal => "overcrowding_dispersal",
            Self::RaidStagingAdvance => "raid_staging_advance",
        }
    }
}

/// Snapshot of a wild species population residing in a canonical sub-biome.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct BiomeEcologyPopulation {
    pub sub_biome_id: String,
    pub species: WildMonsterSpecies,
    pub tier: EcologicalTrophicTier,
    pub headcount: u32,
    pub hunger_01: f32,
    pub threat_pressure_01: f32,
    pub home_lair_tier: u8,
}

/// Resolved diurnal activity shift and cover/visibility weights for one species.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct DiurnalShiftDecision {
    pub species: WildMonsterSpecies,
    pub mode: DiurnalActivityMode,
    pub visibility_weight_01: f32,
    pub preferred_cover_distance_m: f32,
}

/// Resolved behavioral encounter outcome between two species populations.
///
/// Convention: `flee_bearing_deg` uses degrees in `[0.0, 360.0)` pointing downwind
/// in the direction the wind blows toward (with small deterministic scatter).
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct PredatorPreyDecision {
    pub outcome: PredatorPreyOutcome,
    pub flee_bearing_deg: f32,
    pub alert_radius_m: f32,
    pub pursuit_duration_s: f32,
}

/// Deterministic cross-sub-biome migration push emitted by [`step_biome_ecosystem_migration`].
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct MigrationDecision {
    pub from_sub_biome: String,
    pub to_sub_biome: String,
    pub species: WildMonsterSpecies,
    pub migrating_count: u32,
    pub reason: MigrationReason,
    pub urgency_01: f32,
}

#[derive(Debug, Clone, Copy)]
struct SubBiomeProfile {
    id: &'static str,
    shelter_rating: f32,
    forage_rating: f32,
    is_volcanic: bool,
    is_subterranean: bool,
    is_trade_corridor: bool,
    neighbors: &'static [&'static str],
}

const SUB_BIOME_PROFILES: [SubBiomeProfile; 12] = [
    SubBiomeProfile {
        id: "birch_sunlit_grove",
        shelter_rating: 0.72,
        forage_rating: 0.85,
        is_volcanic: false,
        is_subterranean: false,
        is_trade_corridor: true,
        neighbors: &[
            "ancient_dense_pinewood",
            "dawncrest_alluvial_farmland",
            "highland_windswept_larch",
            "mistfen_willow_mire",
        ],
    },
    SubBiomeProfile {
        id: "ancient_dense_pinewood",
        shelter_rating: 0.86,
        forage_rating: 0.68,
        is_volcanic: false,
        is_subterranean: false,
        is_trade_corridor: true,
        neighbors: &[
            "birch_sunlit_grove",
            "highland_windswept_larch",
            "mistfen_willow_mire",
            "underdark_mycelium_cavern",
        ],
    },
    SubBiomeProfile {
        id: "mistfen_willow_mire",
        shelter_rating: 0.70,
        forage_rating: 0.76,
        is_volcanic: false,
        is_subterranean: false,
        is_trade_corridor: false,
        neighbors: &[
            "ancient_dense_pinewood",
            "birch_sunlit_grove",
            "coastal_saltmarsh_harbor",
            "underdark_mycelium_cavern",
        ],
    },
    SubBiomeProfile {
        id: "highland_windswept_larch",
        shelter_rating: 0.56,
        forage_rating: 0.52,
        is_volcanic: false,
        is_subterranean: false,
        is_trade_corridor: false,
        neighbors: &[
            "alpine_frost_ridge",
            "ancient_dense_pinewood",
            "birch_sunlit_grove",
            "cinder_charred_thicket",
            "steppe_windgrass_plateau",
        ],
    },
    SubBiomeProfile {
        id: "alpine_frost_ridge",
        shelter_rating: 0.42,
        forage_rating: 0.25,
        is_volcanic: false,
        is_subterranean: false,
        is_trade_corridor: false,
        neighbors: &[
            "cinder_charred_thicket",
            "deepwell_salt_karst_darkriver",
            "highland_windswept_larch",
        ],
    },
    SubBiomeProfile {
        id: "cinder_charred_thicket",
        shelter_rating: 0.35,
        forage_rating: 0.22,
        is_volcanic: true,
        is_subterranean: false,
        is_trade_corridor: false,
        neighbors: &[
            "alpine_frost_ridge",
            "amber_canyon_badlands",
            "deepwell_salt_karst_darkriver",
            "highland_windswept_larch",
        ],
    },
    SubBiomeProfile {
        id: "coastal_saltmarsh_harbor",
        shelter_rating: 0.60,
        forage_rating: 0.72,
        is_volcanic: false,
        is_subterranean: false,
        is_trade_corridor: true,
        neighbors: &[
            "amber_canyon_badlands",
            "dawncrest_alluvial_farmland",
            "mistfen_willow_mire",
        ],
    },
    SubBiomeProfile {
        id: "steppe_windgrass_plateau",
        shelter_rating: 0.32,
        forage_rating: 0.80,
        is_volcanic: false,
        is_subterranean: false,
        is_trade_corridor: true,
        neighbors: &[
            "amber_canyon_badlands",
            "dawncrest_alluvial_farmland",
            "highland_windswept_larch",
        ],
    },
    SubBiomeProfile {
        id: "amber_canyon_badlands",
        shelter_rating: 0.50,
        forage_rating: 0.38,
        is_volcanic: false,
        is_subterranean: false,
        is_trade_corridor: true,
        neighbors: &[
            "cinder_charred_thicket",
            "coastal_saltmarsh_harbor",
            "deepwell_salt_karst_darkriver",
            "steppe_windgrass_plateau",
        ],
    },
    SubBiomeProfile {
        id: "dawncrest_alluvial_farmland",
        shelter_rating: 0.64,
        forage_rating: 0.94,
        is_volcanic: false,
        is_subterranean: false,
        is_trade_corridor: true,
        neighbors: &[
            "birch_sunlit_grove",
            "coastal_saltmarsh_harbor",
            "steppe_windgrass_plateau",
        ],
    },
    SubBiomeProfile {
        id: "underdark_mycelium_cavern",
        shelter_rating: 0.96,
        forage_rating: 0.48,
        is_volcanic: false,
        is_subterranean: true,
        is_trade_corridor: false,
        neighbors: &[
            "ancient_dense_pinewood",
            "deepwell_salt_karst_darkriver",
            "mistfen_willow_mire",
        ],
    },
    SubBiomeProfile {
        id: "deepwell_salt_karst_darkriver",
        shelter_rating: 0.94,
        forage_rating: 0.34,
        is_volcanic: false,
        is_subterranean: true,
        is_trade_corridor: false,
        neighbors: &[
            "alpine_frost_ridge",
            "amber_canyon_badlands",
            "cinder_charred_thicket",
            "underdark_mycelium_cavern",
        ],
    },
];

/// Returns the connected canonical sub-biome corridor neighbors for `sub_biome_id`.
/// Empty or unknown IDs return an empty slice.
pub fn canonical_sub_biome_corridors(sub_biome_id: &str) -> &'static [&'static str] {
    let norm = normalize_id(sub_biome_id);
    match find_sub_biome(&norm) {
        Some(profile) => profile.neighbors,
        None => &[],
    }
}

/// Resolves deterministic diurnal lair shifts, visibility weight, and cover distance
/// from species doctrine, trophic tier, schedule phase, weather, and ashfall overlay.
pub fn resolve_diurnal_lair_shift(
    species: WildMonsterSpecies,
    tier: EcologicalTrophicTier,
    phase: NpcSchedulePhase,
    weather: SocietyWeather,
    is_ashfall: bool,
) -> DiurnalShiftDecision {
    let doctrine = species_ai_doctrine(species);
    let is_ash_adapted = is_ash_adapted_species(species);
    let is_frost_adapted = is_frost_adapted_species(species);
    let is_severe_weather = weather == SocietyWeather::Storm || is_ashfall;
    let is_mild_inclement = matches!(weather, SocietyWeather::Rain | SocietyWeather::Snow);
    let is_night_or_dusk = matches!(phase, NpcSchedulePhase::Evening | NpcSchedulePhase::Night);

    // 1. Elemental weather sensitivities take precedence for iconic fidelity.
    if species == WildMonsterSpecies::FireElemental
        && matches!(weather, SocietyWeather::Rain | SocietyWeather::Storm)
    {
        return build_shift(species, DiurnalActivityMode::StormSheltering, 0.28, 3.0);
    }
    if species == WildMonsterSpecies::IceElemental && is_ashfall {
        return build_shift(species, DiurnalActivityMode::StormSheltering, 0.24, 3.0);
    }

    // 2. Prey & foraging herds graze openly at dawn/day and shelter in storms/ashfall.
    if tier.is_prey() {
        if is_severe_weather || (tier == EcologicalTrophicTier::AmbientPrey && weather == SocietyWeather::Snow) {
            return build_shift(
                species,
                DiurnalActivityMode::StormSheltering,
                if tier == EcologicalTrophicTier::AmbientPrey { 0.14 } else { 0.20 },
                if tier == EcologicalTrophicTier::AmbientPrey { 1.8 } else { 2.8 },
            );
        }
        let (mode, mut vis, mut cover) = match phase {
            NpcSchedulePhase::Dawn => {
                if tier == EcologicalTrophicTier::ForagerHerd {
                    (DiurnalActivityMode::ForagingOpen, 0.84, 20.0)
                } else {
                    (DiurnalActivityMode::ForagingOpen, 0.72, 13.0)
                }
            }
            NpcSchedulePhase::Morning => {
                if tier == EcologicalTrophicTier::ForagerHerd {
                    (DiurnalActivityMode::ForagingOpen, 0.90, 24.0)
                } else {
                    (DiurnalActivityMode::ForagingOpen, 0.76, 15.0)
                }
            }
            NpcSchedulePhase::Midday => {
                if tier == EcologicalTrophicTier::ForagerHerd {
                    (DiurnalActivityMode::ForagingOpen, 0.78, 18.0)
                } else {
                    (DiurnalActivityMode::ForagingOpen, 0.64, 12.0)
                }
            }
            NpcSchedulePhase::Evening => {
                if tier == EcologicalTrophicTier::ForagerHerd {
                    (DiurnalActivityMode::ForagingOpen, 0.56, 11.0)
                } else {
                    (DiurnalActivityMode::ForagingOpen, 0.44, 7.5)
                }
            }
            NpcSchedulePhase::Night => {
                if tier == EcologicalTrophicTier::ForagerHerd {
                    (DiurnalActivityMode::LairResting, 0.22, 3.5)
                } else {
                    (DiurnalActivityMode::LairResting, 0.15, 2.2)
                }
            }
        };
        if is_mild_inclement && !(is_frost_adapted && weather == SocietyWeather::Snow) {
            vis *= 0.82;
            cover *= 0.75;
        }
        return build_shift(species, mode, vis, cover);
    }

    // 3. Severe weather shelter for non-fearless, non-adapted hunters & raiders.
    let weather_shelters = if species == WildMonsterSpecies::IceElemental {
        is_ashfall
    } else if is_ash_adapted && is_ashfall && weather != SocietyWeather::Storm {
        false
    } else {
        is_severe_weather && !doctrine.fearless
    };
    if weather_shelters {
        return build_shift(species, DiurnalActivityMode::StormSheltering, 0.22, 3.2);
    }

    // 4. Nocturnal stalkers and light-averse / nocturnal non-prey prowl at dusk/night
    //    and shelter inside lairs during dawn/morning/midday.
    let behaves_nocturnally = tier == EcologicalTrophicTier::NocturnalStalker
        || doctrine.aversion_light
        || doctrine.circadian == MonsterCircadian::Nocturnal;

    if behaves_nocturnally {
        let (mode, mut vis, mut cover) = match phase {
            NpcSchedulePhase::Night => (DiurnalActivityMode::NocturnalProwl, 0.90, 22.0),
            NpcSchedulePhase::Evening => (DiurnalActivityMode::NocturnalProwl, 0.74, 15.0),
            NpcSchedulePhase::Dawn => (DiurnalActivityMode::LairResting, 0.28, 3.8),
            NpcSchedulePhase::Morning => (DiurnalActivityMode::LairResting, 0.18, 2.4),
            NpcSchedulePhase::Midday => (DiurnalActivityMode::LairResting, 0.14, 1.8),
        };
        if is_mild_inclement && !(is_frost_adapted && weather == SocietyWeather::Snow) {
            vis *= 0.88;
            cover *= 0.82;
        }
        return build_shift(species, mode, vis, cover);
    }

    // 5. Remaining PackPredator, ApexTerritorial, and CampRaider follow circadian rhythm.
    let (mode, mut vis, mut cover): (DiurnalActivityMode, f32, f32) = match doctrine.circadian {
        MonsterCircadian::Crepuscular => match phase {
            NpcSchedulePhase::Night => (DiurnalActivityMode::NocturnalProwl, 0.84, 20.0),
            NpcSchedulePhase::Evening => (DiurnalActivityMode::NocturnalProwl, 0.80, 18.0),
            NpcSchedulePhase::Dawn => (DiurnalActivityMode::ActivePatrol, 0.82, 19.0),
            NpcSchedulePhase::Morning => (DiurnalActivityMode::ActivePatrol, 0.64, 13.0),
            NpcSchedulePhase::Midday => (DiurnalActivityMode::LairResting, 0.30, 4.5),
        },
        MonsterCircadian::Diurnal => match phase {
            NpcSchedulePhase::Dawn => (DiurnalActivityMode::ActivePatrol, 0.74, 16.0),
            NpcSchedulePhase::Morning => (DiurnalActivityMode::ActivePatrol, 0.88, 22.0),
            NpcSchedulePhase::Midday => (DiurnalActivityMode::ActivePatrol, 0.84, 20.0),
            NpcSchedulePhase::Evening => (DiurnalActivityMode::ActivePatrol, 0.62, 12.0),
            NpcSchedulePhase::Night => (DiurnalActivityMode::LairResting, 0.24, 3.6),
        },
        MonsterCircadian::Tireless => {
            if is_night_or_dusk && tier != EcologicalTrophicTier::ApexTerritorial {
                (DiurnalActivityMode::NocturnalProwl, 0.78, 16.0)
            } else {
                (DiurnalActivityMode::ActivePatrol, 0.80, 18.0)
            }
        }
        // Covered above by `behaves_nocturnally`, retained exhaustively without panic.
        MonsterCircadian::Nocturnal => (DiurnalActivityMode::LairResting, 0.16, 2.0),
    };

    if tier == EcologicalTrophicTier::ApexTerritorial && mode != DiurnalActivityMode::LairResting {
        vis = (vis + 0.08).min(0.98);
        cover += 6.0;
    }
    if is_ashfall && is_ash_adapted && mode != DiurnalActivityMode::LairResting {
        vis = (vis + 0.06).min(0.98);
        cover += 4.0;
    }
    if is_mild_inclement && !(is_frost_adapted && weather == SocietyWeather::Snow) {
        vis *= 0.85;
        cover *= 0.78;
    }

    build_shift(species, mode, vis, cover)
}

/// Deterministically resolves an encounter between two wild populations given
/// trophic tiers, prey group size, wind direction (`wind_dir_deg`, blowing toward),
/// separation distance, and deterministic seed.
#[allow(clippy::too_many_arguments)]
pub fn resolve_predator_prey_encounter(
    predator: WildMonsterSpecies,
    predator_tier: EcologicalTrophicTier,
    prey: WildMonsterSpecies,
    prey_tier: EcologicalTrophicTier,
    prey_group_size: u32,
    wind_dir_deg: f32,
    distance_m: f32,
    seed: u64,
) -> PredatorPreyDecision {
    let pred_doc = species_ai_doctrine(predator);
    let prey_doc = species_ai_doctrine(prey);
    let base_alert = pred_doc
        .alert_radius_m
        .max(prey_doc.alert_radius_m)
        .clamp(10.0, 90.0);
    let group_bonus = (prey_group_size.min(12) as f32) * 0.75;
    let alert_radius_m = round2((base_alert + group_bonus).clamp(10.0, 96.0));

    if prey_group_size == 0 || !distance_m.is_finite() {
        return PredatorPreyDecision {
            outcome: PredatorPreyOutcome::Ignore,
            flee_bearing_deg: 0.0,
            alert_radius_m,
            pursuit_duration_s: 0.0,
        };
    }

    let dist = distance_m.max(0.0);
    if dist > alert_radius_m {
        return PredatorPreyDecision {
            outcome: PredatorPreyOutcome::Ignore,
            flee_bearing_deg: 0.0,
            alert_radius_m,
            pursuit_duration_s: 0.0,
        };
    }

    let h = compute_encounter_hash(seed, predator, predator_tier, prey, prey_tier, prey_group_size);
    let jitter_unit = hash_unit_f32(h); // [0.0, 1.0)
    let downwind_jitter_deg = (jitter_unit - 0.5) * 16.0;
    let downwind_bearing = normalize_deg_360(wind_dir_deg + downwind_jitter_deg);

    // Rival apex beasts (including same species) clash over territory.
    if predator_tier == EcologicalTrophicTier::ApexTerritorial
        && prey_tier == EcologicalTrophicTier::ApexTerritorial
    {
        return PredatorPreyDecision {
            outcome: PredatorPreyOutcome::ApexTerritorialClash,
            flee_bearing_deg: 0.0,
            alert_radius_m,
            pursuit_duration_s: round2(25.0 + jitter_unit * 20.0),
        };
    }

    // Same non-apex species ignore one another; prey-vs-prey also ignore.
    if predator == prey || (predator_tier.is_prey() && prey_tier.is_prey()) {
        return PredatorPreyDecision {
            outcome: PredatorPreyOutcome::Ignore,
            flee_bearing_deg: 0.0,
            alert_radius_m,
            pursuit_duration_s: 0.0,
        };
    }

    // Weaker actor meeting a stronger non-prey tier retreats downwind.
    if predator_tier.dominance_rank() < prey_tier.dominance_rank() {
        return PredatorPreyDecision {
            outcome: PredatorPreyOutcome::ScavengeRetreat,
            flee_bearing_deg: downwind_bearing,
            alert_radius_m,
            pursuit_duration_s: round2(10.0 + jitter_unit * 10.0),
        };
    }

    let is_solitary_hunter = pred_doc.social == MonsterSocialStructure::Solitary;
    let is_pack_hunter = predator_tier == EcologicalTrophicTier::PackPredator
        && matches!(
            pred_doc.social,
            MonsterSocialStructure::Pack | MonsterSocialStructure::Colony
        );

    // Large foraging herds hold ground in a defensive circle against lone hunters
    // (or massive herds against non-apex pack hunters).
    if prey_tier == EcologicalTrophicTier::ForagerHerd {
        if (prey_group_size >= DEFENSIVE_CIRCLE_MIN_GROUP && is_solitary_hunter)
            || (prey_group_size >= DEFENSIVE_CIRCLE_PACK_GROUP
                && predator_tier != EcologicalTrophicTier::ApexTerritorial)
        {
            return PredatorPreyDecision {
                outcome: PredatorPreyOutcome::DefensiveCircle,
                flee_bearing_deg: 0.0,
                alert_radius_m,
                pursuit_duration_s: round2(12.0 + jitter_unit * 8.0),
            };
        }
        if (is_pack_hunter || predator_tier == EcologicalTrophicTier::NocturnalStalker)
            && dist <= alert_radius_m * 0.60
        {
            return PredatorPreyDecision {
                outcome: PredatorPreyOutcome::PackAmbushHunt,
                flee_bearing_deg: 0.0,
                alert_radius_m,
                pursuit_duration_s: round2(18.0 + jitter_unit * 14.0),
            };
        }
        return PredatorPreyDecision {
            outcome: PredatorPreyOutcome::HerdFleeDownwind,
            flee_bearing_deg: downwind_bearing,
            alert_radius_m,
            pursuit_duration_s: round2(14.0 + jitter_unit * 12.0),
        };
    }

    if prey_tier == EcologicalTrophicTier::AmbientPrey {
        if (is_pack_hunter || predator_tier == EcologicalTrophicTier::NocturnalStalker)
            && dist <= alert_radius_m * 0.70
        {
            return PredatorPreyDecision {
                outcome: PredatorPreyOutcome::PackAmbushHunt,
                flee_bearing_deg: 0.0,
                alert_radius_m,
                pursuit_duration_s: round2(12.0 + jitter_unit * 10.0),
            };
        }
        return PredatorPreyDecision {
            outcome: PredatorPreyOutcome::HerdFleeDownwind,
            flee_bearing_deg: downwind_bearing,
            alert_radius_m,
            pursuit_duration_s: round2(10.0 + jitter_unit * 8.0),
        };
    }

    // Non-prey vs non-prey of equal or lower target rank.
    if (is_pack_hunter || predator_tier == EcologicalTrophicTier::NocturnalStalker)
        && prey_tier == EcologicalTrophicTier::CampRaider
    {
        return PredatorPreyDecision {
            outcome: PredatorPreyOutcome::PackAmbushHunt,
            flee_bearing_deg: 0.0,
            alert_radius_m,
            pursuit_duration_s: round2(16.0 + jitter_unit * 12.0),
        };
    }

    // Equal non-apex rivals disengage via scavenge retreat to avoid mutual attrition.
    PredatorPreyDecision {
        outcome: PredatorPreyOutcome::ScavengeRetreat,
        flee_bearing_deg: downwind_bearing,
        alert_radius_m,
        pursuit_duration_s: round2(8.0 + jitter_unit * 8.0),
    }
}

/// Deterministically evaluates cross-sub-biome migration waves across connected
/// canonical sub-biome corridors when hunger, threat, weather/ashfall, active
/// regional events, or overcrowding cross ecological thresholds.
///
/// Output is independent of input slice ordering (canonical merge and sort) and
/// safely sanitizes `NaN`, infinite, negative, zero-headcount, and unknown-biome entries.
pub fn step_biome_ecosystem_migration(
    populations: &[BiomeEcologyPopulation],
    weather: SocietyWeather,
    is_ashfall: bool,
    active_event: Option<WorldEventKind>,
    day_index: u64,
    seed: u64,
) -> Vec<MigrationDecision> {
    if populations.is_empty() {
        return Vec::new();
    }

    // Canonical grouping guarantees identical output under any input slice permutation.
    let mut grouped: BTreeMap<(String, WildMonsterSpecies, EcologicalTrophicTier), Vec<&BiomeEcologyPopulation>> =
        BTreeMap::new();
    let mut biome_total_headcount: BTreeMap<String, u32> = BTreeMap::new();
    let mut biome_prey_headcount: BTreeMap<String, u32> = BTreeMap::new();
    let mut biome_max_threat: BTreeMap<String, f32> = BTreeMap::new();

    for pop in populations {
        let norm_biome = normalize_id(&pop.sub_biome_id);
        if find_sub_biome(&norm_biome).is_none() || pop.headcount == 0 {
            continue;
        }
        let threat = clamp01(pop.threat_pressure_01);
        let total = biome_total_headcount.entry(norm_biome.clone()).or_insert(0);
        *total = total.saturating_add(pop.headcount);
        if pop.tier.is_prey() {
            let prey = biome_prey_headcount.entry(norm_biome.clone()).or_insert(0);
            *prey = prey.saturating_add(pop.headcount);
        }
        let peak_threat = biome_max_threat.entry(norm_biome.clone()).or_insert(0.0);
        if threat > *peak_threat {
            *peak_threat = threat;
        }
        grouped
            .entry((norm_biome, pop.species, pop.tier))
            .or_default()
            .push(pop);
    }

    let mut decisions = Vec::new();

    for ((from_biome, species, tier), mut rows) in grouped {
        let Some(origin) = find_sub_biome(&from_biome) else {
            continue;
        };
        if origin.neighbors.is_empty() {
            continue;
        }

        // Canonicalize bucket order before numeric fold for strict permutation invariance.
        rows.sort_by(|a, b| {
            a.home_lair_tier
                .cmp(&b.home_lair_tier)
                .then_with(|| a.headcount.cmp(&b.headcount))
                .then_with(|| clamp01(a.hunger_01).total_cmp(&clamp01(b.hunger_01)))
                .then_with(|| {
                    clamp01(a.threat_pressure_01).total_cmp(&clamp01(b.threat_pressure_01))
                })
        });

        let mut headcount = 0u32;
        let mut weighted_hunger = 0.0f64;
        let mut weighted_threat = 0.0f64;
        let mut max_lair_tier = 0u8;
        for row in &rows {
            let c = row.headcount;
            headcount = headcount.saturating_add(c);
            weighted_hunger += f64::from(clamp01(row.hunger_01)) * f64::from(c);
            weighted_threat += f64::from(clamp01(row.threat_pressure_01)) * f64::from(c);
            if row.home_lair_tier > max_lair_tier {
                max_lair_tier = row.home_lair_tier;
            }
        }
        if headcount == 0 {
            continue;
        }
        let hunger = clamp01((weighted_hunger / f64::from(headcount)) as f32);
        let threat = clamp01((weighted_threat / f64::from(headcount)) as f32);
        let biome_total = biome_total_headcount.get(&from_biome).copied().unwrap_or(0);
        let doctrine = species_ai_doctrine(species);

        let mut best_trigger: Option<(MigrationReason, f32)> = None;
        let mut consider = |reason: MigrationReason, urgency: f32| {
            let u = clamp01(urgency);
            if u <= 0.0 {
                return;
            }
            match best_trigger {
                None => best_trigger = Some((reason, u)),
                Some((cur_reason, cur_u)) => {
                    if u > cur_u || (u == cur_u && reason < cur_reason) {
                        best_trigger = Some((reason, u));
                    }
                }
            }
        };

        // 1. Weather / Ashfall refuge push.
        if is_ashfall && !origin.is_subterranean && !is_ash_adapted_species(species) {
            let base = if origin.is_volcanic { 0.86 } else { 0.68 };
            let vuln_bonus = if tier.is_prey() { 0.08 } else { 0.0 };
            consider(MigrationReason::StormAshfallRefuge, base + vuln_bonus);
        } else if weather == SocietyWeather::Storm
            && !origin.is_subterranean
            && origin.shelter_rating < 0.70
            && !doctrine.fearless
            && species != WildMonsterSpecies::IceElemental
        {
            let exposure = (0.75 - origin.shelter_rating).max(0.0);
            let vuln_bonus = if tier.is_prey() { 0.14 } else { 0.0 };
            consider(MigrationReason::StormAshfallRefuge, 0.56 + exposure * 0.45 + vuln_bonus);
        }

        // 2. Active regional event pressure pushes.
        if let Some(ev) = active_event {
            match ev {
                WorldEventKind::WarbandRaidMarch => {
                    if tier == EcologicalTrophicTier::CampRaider && headcount >= 2 {
                        let lair_bonus = f32::from(max_lair_tier.min(3)) * 0.04;
                        consider(MigrationReason::RaidStagingAdvance, 0.76 + lair_bonus);
                    } else if tier.is_prey() {
                        consider(MigrationReason::EventPressureShift, 0.74 + threat * 0.16);
                    }
                }
                WorldEventKind::CinderCultRitualSurge => {
                    if origin.is_volcanic && !is_ash_adapted_species(species) && !doctrine.fearless {
                        consider(MigrationReason::EventPressureShift, 0.80);
                    }
                }
                WorldEventKind::SunkenBellMistProcession => {
                    if matches!(
                        origin.id,
                        "mistfen_willow_mire" | "coastal_saltmarsh_harbor"
                    ) && tier.is_prey()
                    {
                        consider(MigrationReason::EventPressureShift, 0.70);
                    }
                }
                WorldEventKind::SideWellDeepBreach => {
                    if origin.is_subterranean && tier.is_predator() {
                        consider(MigrationReason::EventPressureShift, 0.78);
                    } else if !origin.is_subterranean && tier.is_prey() {
                        consider(MigrationReason::EventPressureShift, 0.62);
                    }
                }
                WorldEventKind::ApexBeastTerritoryHunt => {
                    if tier != EcologicalTrophicTier::ApexTerritorial {
                        let prey_bonus = if tier.is_prey() { 0.10 } else { 0.0 };
                        consider(MigrationReason::EventPressureShift, 0.64 + prey_bonus);
                    }
                }
                WorldEventKind::CaravanAmbush => {
                    if origin.is_trade_corridor && tier == EcologicalTrophicTier::CampRaider {
                        consider(MigrationReason::RaidStagingAdvance, 0.66);
                    } else if origin.is_trade_corridor && tier.is_prey() && threat >= 0.35 {
                        consider(MigrationReason::EventPressureShift, 0.58 + threat * 0.18);
                    }
                }
                WorldEventKind::WayfarerMerchantBivouac => {}
            }
        }

        // 3. Threat pressure evacuation (apex beasts hold ground longer).
        let calm_offset = if matches!(active_event, Some(WorldEventKind::WayfarerMerchantBivouac)) {
            0.05
        } else {
            0.0
        };
        let threat_gate = if tier == EcologicalTrophicTier::ApexTerritorial {
            0.85
        } else {
            THREAT_MIGRATION_THRESHOLD + calm_offset
        };
        if threat >= threat_gate {
            let excess = (threat - threat_gate) / (1.0 - threat_gate).max(0.05);
            consider(MigrationReason::ThreatEvacuation, 0.60 + excess * 0.36);
        }

        // 4. Hunger-driven forage push.
        if hunger >= HUNGER_MIGRATION_THRESHOLD && (doctrine.needs_food || tier.is_prey()) {
            let excess = (hunger - HUNGER_MIGRATION_THRESHOLD)
                / (1.0 - HUNGER_MIGRATION_THRESHOLD).max(0.05);
            consider(MigrationReason::HungerForagePush, 0.58 + excess * 0.34);
        }

        // 5. Overcrowding dispersal.
        if headcount >= OVERCROWDING_HEADCOUNT_THRESHOLD || biome_total >= 28 {
            let crowd_ratio = ((headcount as f32) / (OVERCROWDING_HEADCOUNT_THRESHOLD as f32))
                .max((biome_total as f32) / 28.0);
            let urgency = (0.48 + (crowd_ratio - 1.0) * 0.30).clamp(0.48, 0.85);
            consider(MigrationReason::OvercrowdingDispersal, urgency);
        }

        let Some((reason, urgency)) = best_trigger else {
            continue;
        };

        // Pick best connected corridor destination deterministically.
        let mut best_dest: Option<(&str, f32)> = None;
        for &neighbor_id in origin.neighbors {
            let Some(dest) = find_sub_biome(neighbor_id) else {
                continue;
            };
            let dest_total = biome_total_headcount.get(neighbor_id).copied().unwrap_or(0) as f32;
            let dest_prey = biome_prey_headcount.get(neighbor_id).copied().unwrap_or(0) as f32;
            let dest_threat = biome_max_threat.get(neighbor_id).copied().unwrap_or(0.0);
            let crowding_penalty = (dest_total / 30.0).min(1.0);
            let prey_bonus = (dest_prey / 12.0).min(1.0);

            let mut score = match reason {
                MigrationReason::StormAshfallRefuge => {
                    dest.shelter_rating * 1.15
                        + if dest.is_subterranean { 0.25 } else { 0.0 }
                        - if dest.is_volcanic { 0.60 } else { 0.0 }
                        - crowding_penalty * 0.15
                }
                MigrationReason::ThreatEvacuation => {
                    dest.shelter_rating * 0.70 + (1.0 - dest_threat) * 0.65 - crowding_penalty * 0.20
                }
                MigrationReason::HungerForagePush => {
                    if tier.is_predator() {
                        prey_bonus * 0.85 + dest.forage_rating * 0.40 - crowding_penalty * 0.15
                    } else {
                        dest.forage_rating * 1.05 + (1.0 - dest_threat) * 0.25 - crowding_penalty * 0.15
                    }
                }
                MigrationReason::OvercrowdingDispersal => {
                    (1.0 - crowding_penalty) * 0.90 + dest.forage_rating * 0.30
                }
                MigrationReason::RaidStagingAdvance => {
                    (if dest.is_trade_corridor { 0.55 } else { 0.0 })
                        + dest.forage_rating * 0.35
                        + prey_bonus * 0.30
                        - if dest.is_subterranean { 0.35 } else { 0.0 }
                }
                MigrationReason::EventPressureShift => {
                    if origin.is_subterranean && matches!(active_event, Some(WorldEventKind::SideWellDeepBreach)) {
                        (if !dest.is_subterranean { 0.70 } else { -0.40 }) + dest.forage_rating * 0.35
                    } else {
                        dest.shelter_rating * 0.65
                            + (1.0 - dest_threat) * 0.40
                            + if dest.is_volcanic { -0.50 } else { 0.0 }
                    }
                }
            };

            let jitter_hash = compute_migration_hash(seed, day_index, &from_biome, neighbor_id, species);
            score += hash_unit_f32(jitter_hash) * 0.04;

            match best_dest {
                None => best_dest = Some((neighbor_id, score)),
                Some((cur_id, cur_score)) => {
                    if score > cur_score || (score == cur_score && neighbor_id < cur_id) {
                        best_dest = Some((neighbor_id, score));
                    }
                }
            }
        }

        let Some((to_biome, _)) = best_dest else {
            continue;
        };

        let fraction = match reason {
            MigrationReason::OvercrowdingDispersal => 0.25 + urgency * 0.20,
            MigrationReason::RaidStagingAdvance => 0.30 + urgency * 0.30,
            _ => 0.20 + urgency * 0.45,
        };
        let migrating_count = ((headcount as f32) * fraction)
            .round()
            .max(1.0)
            .min(headcount as f32) as u32;

        decisions.push(MigrationDecision {
            from_sub_biome: from_biome,
            to_sub_biome: to_biome.to_string(),
            species,
            migrating_count,
            reason,
            urgency_01: round4(urgency),
        });
    }

    decisions.sort_by(|a, b| {
        b.urgency_01
            .total_cmp(&a.urgency_01)
            .then_with(|| a.from_sub_biome.cmp(&b.from_sub_biome))
            .then_with(|| a.to_sub_biome.cmp(&b.to_sub_biome))
            .then_with(|| a.species.as_str().cmp(b.species.as_str()))
            .then_with(|| a.reason.as_str().cmp(b.reason.as_str()))
    });

    decisions
}

fn build_shift(
    species: WildMonsterSpecies,
    mode: DiurnalActivityMode,
    visibility_weight_01: f32,
    preferred_cover_distance_m: f32,
) -> DiurnalShiftDecision {
    DiurnalShiftDecision {
        species,
        mode,
        visibility_weight_01: round4(clamp01(visibility_weight_01)),
        preferred_cover_distance_m: round2(sanitize_positive(preferred_cover_distance_m, 1.5)),
    }
}

fn find_sub_biome(normalized_id: &str) -> Option<&'static SubBiomeProfile> {
    SUB_BIOME_PROFILES.iter().find(|p| p.id == normalized_id)
}

fn is_ash_adapted_species(species: WildMonsterSpecies) -> bool {
    matches!(
        species,
        WildMonsterSpecies::FireElemental | WildMonsterSpecies::Dragonkin
    )
}

fn is_frost_adapted_species(species: WildMonsterSpecies) -> bool {
    matches!(
        species,
        WildMonsterSpecies::IceElemental | WildMonsterSpecies::SnowLeopard
    )
}

fn normalize_id(raw: &str) -> String {
    raw.trim().to_ascii_lowercase()
}

fn normalize_deg_360(deg: f32) -> f32 {
    if !deg.is_finite() {
        return 0.0;
    }
    let wrapped = deg.rem_euclid(360.0);
    round2(if wrapped >= 360.0 { 0.0 } else { wrapped })
}

fn compute_encounter_hash(
    seed: u64,
    predator: WildMonsterSpecies,
    predator_tier: EcologicalTrophicTier,
    prey: WildMonsterSpecies,
    prey_tier: EcologicalTrophicTier,
    prey_group_size: u32,
) -> u64 {
    let mut h: u64 = 0xCBF2_9CE4_8422_2325;
    h = fnv1a_update(h, &seed.to_le_bytes());
    h = fnv1a_update(h, predator.as_str().as_bytes());
    h = fnv1a_update(h, &[0xFE]);
    h = fnv1a_update(h, predator_tier.as_str().as_bytes());
    h = fnv1a_update(h, &[0xFD]);
    h = fnv1a_update(h, prey.as_str().as_bytes());
    h = fnv1a_update(h, &[0xFC]);
    h = fnv1a_update(h, prey_tier.as_str().as_bytes());
    h = fnv1a_update(h, &prey_group_size.to_le_bytes());
    xorshift64_star(h)
}

fn compute_migration_hash(
    seed: u64,
    day_index: u64,
    from_biome: &str,
    to_biome: &str,
    species: WildMonsterSpecies,
) -> u64 {
    let mut h: u64 = 0xCBF2_9CE4_8422_2325;
    h = fnv1a_update(h, &seed.to_le_bytes());
    h = fnv1a_update(h, &day_index.to_le_bytes());
    h = fnv1a_update(h, from_biome.as_bytes());
    h = fnv1a_update(h, &[0xFE]);
    h = fnv1a_update(h, to_biome.as_bytes());
    h = fnv1a_update(h, &[0xFD]);
    h = fnv1a_update(h, species.as_str().as_bytes());
    xorshift64_star(h)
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
    if value.is_finite() {
        value.clamp(0.0, 1.0)
    } else {
        0.0
    }
}

fn sanitize_positive(value: f32, fallback: f32) -> f32 {
    if value.is_finite() && value > 0.0 {
        value
    } else {
        fallback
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
