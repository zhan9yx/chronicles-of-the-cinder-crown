//! Deterministic seasonal weather fronts, environmental hazard/shelter exposure
//! pressure, and seasonal trade harvest yield engine for Chronicles of the Cinder Crown.
//!
//! Connects the 12 canonical sub-biomes (`ecosystem_migration::CANONICAL_SUB_BIOMES`),
//! `daily_jobs::SocietyWeather`, `world_event_scheduler::WorldEventKind`,
//! `faction_economy_contracts::{CANONICAL_POLITIES, TradeCommodity}`, and
//! `clock::Season` with zero SSOT duplication.
//!
//! Pure deterministic Rust with zero `unsafe`, zero `.unwrap()`, zero `.expect()`,
//! zero `panic!()`, zero `std::time`, and zero `HashMap`/`HashSet` iteration
//! non-determinism. All hashes use FNV-1a + `xorshift64*` and all ordered
//! collections use `BTreeMap` and `BTreeSet`.

use crate::clock::Season;
use crate::daily_jobs::SocietyWeather;
use crate::ecosystem_migration::CANONICAL_SUB_BIOMES;
use crate::faction_economy_contracts::{CANONICAL_POLITIES, TradeCommodity};
use crate::world_event_scheduler::WorldEventKind;
use serde::{Deserialize, Serialize};
use std::collections::{BTreeMap, BTreeSet};

/// Number of days produced by [`forecast_regional_weather_front`].
pub const FORECAST_HORIZON_DAYS: usize = 3;

/// Minimum allowed visibility factor across forecasts and hazard evaluations.
pub const MIN_VISIBILITY_FACTOR: f32 = 0.15;

/// Maximum allowed visibility factor across forecasts and hazard evaluations.
pub const MAX_VISIBILITY_FACTOR: f32 = 1.0;

/// Minimum allowed seasonal harvest production multiplier.
pub const MIN_HARVEST_YIELD_MULTIPLIER: f32 = 0.45;

/// Maximum allowed seasonal harvest production multiplier.
pub const MAX_HARVEST_YIELD_MULTIPLIER: f32 = 1.65;

/// Threshold above which effective environmental hazard causes steady health chip.
pub const HEALTH_CHIP_SEVERITY_THRESHOLD: f32 = 0.55;

/// Threshold at or below which a refuge is considered environmentally safe.
pub const SAFE_REFUGE_SEVERITY_THRESHOLD: f32 = 0.18;

/// Maximum allowed stamina drain multiplier under peak unmitigated exposure.
pub const MAX_STAMINA_DRAIN_MULTIPLIER: f32 = 2.85;

/// Canonical four-season macro cycle governing weather fronts and trade harvests.
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum WorldSeason {
    #[default]
    SpringBloom,
    HighSummer,
    HarvestAutumn,
    DeepWinter,
}

impl WorldSeason {
    /// Complete ordered catalog of all 4 canonical world seasons.
    pub const ALL: [Self; 4] = [
        Self::SpringBloom,
        Self::HighSummer,
        Self::HarvestAutumn,
        Self::DeepWinter,
    ];

    /// Canonical snake_case identifier.
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::SpringBloom => "spring_bloom",
            Self::HighSummer => "high_summer",
            Self::HarvestAutumn => "harvest_autumn",
            Self::DeepWinter => "deep_winter",
        }
    }

    /// Human-readable display label.
    pub const fn label(self) -> &'static str {
        match self {
            Self::SpringBloom => "Spring Bloom",
            Self::HighSummer => "High Summer",
            Self::HarvestAutumn => "Harvest Autumn",
            Self::DeepWinter => "Deep Winter",
        }
    }

    /// Next season in the annual progression.
    pub const fn next(self) -> Self {
        match self {
            Self::SpringBloom => Self::HighSummer,
            Self::HighSummer => Self::HarvestAutumn,
            Self::HarvestAutumn => Self::DeepWinter,
            Self::DeepWinter => Self::SpringBloom,
        }
    }

    /// Maps directly to the canonical simulation clock [`Season`].
    pub const fn to_clock_season(self) -> Season {
        match self {
            Self::SpringBloom => Season::Spring,
            Self::HighSummer => Season::Summer,
            Self::HarvestAutumn => Season::Autumn,
            Self::DeepWinter => Season::Winter,
        }
    }

    /// Maps from the canonical simulation clock [`Season`].
    pub const fn from_clock_season(season: Season) -> Self {
        match season {
            Season::Spring => Self::SpringBloom,
            Season::Summer => Self::HighSummer,
            Season::Autumn => Self::HarvestAutumn,
            Season::Winter => Self::DeepWinter,
        }
    }
}

/// Regional meteorological weather front driving atmosphere, AI weather tags,
/// environmental hazards, and harvest modifiers.
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum WeatherFrontKind {
    #[default]
    ClearSky,
    GentleRain,
    CoastalGale,
    AlpineBlizzard,
    CanyonHeatwave,
    MireFog,
    VolcanicAshfall,
}

impl WeatherFrontKind {
    /// Complete ordered catalog of all 7 weather fronts.
    pub const ALL: [Self; 7] = [
        Self::ClearSky,
        Self::GentleRain,
        Self::CoastalGale,
        Self::AlpineBlizzard,
        Self::CanyonHeatwave,
        Self::MireFog,
        Self::VolcanicAshfall,
    ];

    /// Canonical snake_case identifier.
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::ClearSky => "clear_sky",
            Self::GentleRain => "gentle_rain",
            Self::CoastalGale => "coastal_gale",
            Self::AlpineBlizzard => "alpine_blizzard",
            Self::CanyonHeatwave => "canyon_heatwave",
            Self::MireFog => "mire_fog",
            Self::VolcanicAshfall => "volcanic_ashfall",
        }
    }

    /// Human-readable display label.
    pub const fn label(self) -> &'static str {
        match self {
            Self::ClearSky => "Clear Sky",
            Self::GentleRain => "Gentle Rain",
            Self::CoastalGale => "Coastal Gale",
            Self::AlpineBlizzard => "Alpine Blizzard",
            Self::CanyonHeatwave => "Canyon Heatwave",
            Self::MireFog => "Mire Fog",
            Self::VolcanicAshfall => "Volcanic Ashfall",
        }
    }

    /// Maps this front directly to the canonical `daily_jobs::SocietyWeather` enum.
    pub const fn society_weather(self) -> SocietyWeather {
        match self {
            Self::ClearSky | Self::CanyonHeatwave | Self::MireFog => SocietyWeather::Clear,
            Self::GentleRain => SocietyWeather::Rain,
            Self::CoastalGale | Self::VolcanicAshfall => SocietyWeather::Storm,
            Self::AlpineBlizzard => SocietyWeather::Snow,
        }
    }

    /// Primary environmental hazard associated with this weather front.
    pub const fn default_hazard(self) -> EnvironmentalHazardKind {
        match self {
            Self::ClearSky | Self::GentleRain => EnvironmentalHazardKind::None,
            Self::CoastalGale => EnvironmentalHazardKind::GaleVisibility,
            Self::AlpineBlizzard => EnvironmentalHazardKind::HypothermiaCold,
            Self::CanyonHeatwave => EnvironmentalHazardKind::DesertHeatstroke,
            Self::MireFog => EnvironmentalHazardKind::MireMiasma,
            Self::VolcanicAshfall => EnvironmentalHazardKind::AshChoke,
        }
    }

    /// Returns `true` when this front triggers the ashfall overlay flag.
    pub const fn is_ashfall_overlay(self) -> bool {
        matches!(self, Self::VolcanicAshfall)
    }

    /// Returns `true` when this front triggers the fog overlay flag.
    pub const fn is_foggy_overlay(self) -> bool {
        matches!(self, Self::MireFog)
    }

    /// Returns `true` for severe or visibility-impairing fronts.
    pub const fn is_inclement(self) -> bool {
        !matches!(self, Self::ClearSky)
    }
}

/// Active open-world survival hazard category induced by weather fronts or extremes.
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum EnvironmentalHazardKind {
    #[default]
    None,
    HypothermiaCold,
    DesertHeatstroke,
    AshChoke,
    GaleVisibility,
    MireMiasma,
}

impl EnvironmentalHazardKind {
    /// Complete ordered catalog of all 6 environmental hazard kinds.
    pub const ALL: [Self; 6] = [
        Self::None,
        Self::HypothermiaCold,
        Self::DesertHeatstroke,
        Self::AshChoke,
        Self::GaleVisibility,
        Self::MireMiasma,
    ];

    /// Canonical snake_case identifier.
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::None => "none",
            Self::HypothermiaCold => "hypothermia_cold",
            Self::DesertHeatstroke => "desert_heatstroke",
            Self::AshChoke => "ash_choke",
            Self::GaleVisibility => "gale_visibility",
            Self::MireMiasma => "mire_miasma",
        }
    }

    /// Human-readable display label.
    pub const fn label(self) -> &'static str {
        match self {
            Self::None => "None",
            Self::HypothermiaCold => "Hypothermia Cold",
            Self::DesertHeatstroke => "Desert Heatstroke",
            Self::AshChoke => "Ash Choke",
            Self::GaleVisibility => "Gale Visibility",
            Self::MireMiasma => "Mire Miasma",
        }
    }

    /// Returns `true` when active survival pressure applies.
    pub const fn is_hazardous(self) -> bool {
        !matches!(self, Self::None)
    }
}

/// Refuge tier offering progressive environmental attenuation across wilds,
/// camp tarps, roadside waystations (alpine bothies and shaded wellhouses),
/// subterranean caverns, and sealed town inn hearths.
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum ShelterRefugeKind {
    #[default]
    OpenWilderness,
    CampfireTarp,
    RoadsideWaystation,
    TownInnHearth,
    CavernOutpost,
}

impl ShelterRefugeKind {
    /// Complete ordered catalog of all 5 shelter tiers (ascending general protection).
    pub const ALL: [Self; 5] = [
        Self::OpenWilderness,
        Self::CampfireTarp,
        Self::RoadsideWaystation,
        Self::CavernOutpost,
        Self::TownInnHearth,
    ];

    /// Canonical snake_case identifier.
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::OpenWilderness => "open_wilderness",
            Self::CampfireTarp => "campfire_tarp",
            Self::RoadsideWaystation => "roadside_waystation",
            Self::TownInnHearth => "town_inn_hearth",
            Self::CavernOutpost => "cavern_outpost",
        }
    }

    /// Human-readable display label.
    pub const fn label(self) -> &'static str {
        match self {
            Self::OpenWilderness => "Open Wilderness",
            Self::CampfireTarp => "Campfire Tarp",
            Self::RoadsideWaystation => "Roadside Waystation",
            Self::TownInnHearth => "Town Inn Hearth",
            Self::CavernOutpost => "Cavern Outpost",
        }
    }

    /// Hazard-specific fractional relief attenuation in `[0.0, 0.96]`.
    ///
    /// Strictly monotonic for every active hazard:
    /// `TownInnHearth > CavernOutpost > RoadsideWaystation > CampfireTarp > OpenWilderness`.
    pub const fn relief_for_hazard(self, hazard: EnvironmentalHazardKind) -> f32 {
        match hazard {
            EnvironmentalHazardKind::None => 0.0,
            EnvironmentalHazardKind::HypothermiaCold => match self {
                Self::OpenWilderness => 0.0,
                Self::CampfireTarp => 0.38,
                Self::RoadsideWaystation => 0.72,
                Self::CavernOutpost => 0.76,
                Self::TownInnHearth => 0.95,
            },
            EnvironmentalHazardKind::DesertHeatstroke => match self {
                Self::OpenWilderness => 0.0,
                Self::CampfireTarp => 0.26,
                Self::RoadsideWaystation => 0.68,
                Self::CavernOutpost => 0.84,
                Self::TownInnHearth => 0.90,
            },
            EnvironmentalHazardKind::AshChoke => match self {
                Self::OpenWilderness => 0.0,
                Self::CampfireTarp => 0.28,
                Self::RoadsideWaystation => 0.64,
                Self::CavernOutpost => 0.80,
                Self::TownInnHearth => 0.92,
            },
            EnvironmentalHazardKind::GaleVisibility => match self {
                Self::OpenWilderness => 0.0,
                Self::CampfireTarp => 0.32,
                Self::RoadsideWaystation => 0.70,
                Self::CavernOutpost => 0.86,
                Self::TownInnHearth => 0.96,
            },
            EnvironmentalHazardKind::MireMiasma => match self {
                Self::OpenWilderness => 0.0,
                Self::CampfireTarp => 0.24,
                Self::RoadsideWaystation => 0.60,
                Self::CavernOutpost => 0.62,
                Self::TownInnHearth => 0.90,
            },
        }
    }

    /// Approximate ambient temperature stabilization strength toward 20 C (`0.0..=1.0`).
    pub const fn thermal_stabilization_01(self) -> f32 {
        match self {
            Self::OpenWilderness => 0.0,
            Self::CampfireTarp => 0.28,
            Self::RoadsideWaystation => 0.64,
            Self::CavernOutpost => 0.74,
            Self::TownInnHearth => 0.92,
        }
    }
}

#[derive(Debug, Clone, Copy)]
struct SubBiomeClimateProfile {
    sub_biome_id: &'static str,
    base_temp_c: f32,
    is_subterranean: bool,
    wind_exposure: f32,
    base_moisture_01: f32,
}

const SUB_BIOME_CLIMATES: [SubBiomeClimateProfile; 12] = [
    SubBiomeClimateProfile {
        sub_biome_id: "birch_sunlit_grove",
        base_temp_c: 14.0,
        is_subterranean: false,
        wind_exposure: 0.75,
        base_moisture_01: 0.45,
    },
    SubBiomeClimateProfile {
        sub_biome_id: "ancient_dense_pinewood",
        base_temp_c: 9.0,
        is_subterranean: false,
        wind_exposure: 0.65,
        base_moisture_01: 0.58,
    },
    SubBiomeClimateProfile {
        sub_biome_id: "mistfen_willow_mire",
        base_temp_c: 14.0,
        is_subterranean: false,
        wind_exposure: 0.70,
        base_moisture_01: 0.88,
    },
    SubBiomeClimateProfile {
        sub_biome_id: "highland_windswept_larch",
        base_temp_c: 7.0,
        is_subterranean: false,
        wind_exposure: 1.25,
        base_moisture_01: 0.48,
    },
    SubBiomeClimateProfile {
        sub_biome_id: "alpine_frost_ridge",
        base_temp_c: -6.0,
        is_subterranean: false,
        wind_exposure: 1.40,
        base_moisture_01: 0.62,
    },
    SubBiomeClimateProfile {
        sub_biome_id: "cinder_charred_thicket",
        base_temp_c: 25.0,
        is_subterranean: false,
        wind_exposure: 1.05,
        base_moisture_01: 0.22,
    },
    SubBiomeClimateProfile {
        sub_biome_id: "coastal_saltmarsh_harbor",
        base_temp_c: 13.0,
        is_subterranean: false,
        wind_exposure: 1.30,
        base_moisture_01: 0.78,
    },
    SubBiomeClimateProfile {
        sub_biome_id: "steppe_windgrass_plateau",
        base_temp_c: 16.0,
        is_subterranean: false,
        wind_exposure: 1.28,
        base_moisture_01: 0.30,
    },
    SubBiomeClimateProfile {
        sub_biome_id: "amber_canyon_badlands",
        base_temp_c: 28.0,
        is_subterranean: false,
        wind_exposure: 1.00,
        base_moisture_01: 0.14,
    },
    SubBiomeClimateProfile {
        sub_biome_id: "dawncrest_alluvial_farmland",
        base_temp_c: 15.0,
        is_subterranean: false,
        wind_exposure: 0.85,
        base_moisture_01: 0.50,
    },
    SubBiomeClimateProfile {
        sub_biome_id: "underdark_mycelium_cavern",
        base_temp_c: 13.0,
        is_subterranean: true,
        wind_exposure: 0.20,
        base_moisture_01: 0.72,
    },
    SubBiomeClimateProfile {
        sub_biome_id: "deepwell_salt_karst_darkriver",
        base_temp_c: 10.0,
        is_subterranean: true,
        wind_exposure: 0.26,
        base_moisture_01: 0.68,
    },
];

#[derive(Debug, Clone, Copy)]
struct PolityHarvestProfile {
    polity_id: &'static str,
    home_sub_biome: &'static str,
    surplus: &'static [TradeCommodity],
    imports: &'static [TradeCommodity],
}

// Mirrors `faction_economy_contracts::POLITY_PROFILES` verbatim for SSOT alignment.
const POLITY_HARVEST_PROFILES: [PolityHarvestProfile; 6] = [
    PolityHarvestProfile {
        polity_id: "commonwealth_copperanvil",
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
    PolityHarvestProfile {
        polity_id: "concord_emerald_bough",
        home_sub_biome: "birch_sunlit_grove",
        surplus: &[TradeCommodity::Timber, TradeCommodity::MoonSilk],
        imports: &[
            TradeCommodity::IronOre,
            TradeCommodity::MithrilIngot,
            TradeCommodity::SaltedCod,
        ],
    },
    PolityHarvestProfile {
        polity_id: "kingdom_greyharbor_south",
        home_sub_biome: "coastal_saltmarsh_harbor",
        surplus: &[TradeCommodity::SaltedCod, TradeCommodity::SunSpices],
        imports: &[
            TradeCommodity::Timber,
            TradeCommodity::IronOre,
            TradeCommodity::MithrilIngot,
        ],
    },
    PolityHarvestProfile {
        polity_id: "kingdom_morningstar",
        home_sub_biome: "dawncrest_alluvial_farmland",
        surplus: &[TradeCommodity::Timber, TradeCommodity::HighlandWool],
        imports: &[
            TradeCommodity::ArcaneCrystal,
            TradeCommodity::MithrilIngot,
            TradeCommodity::SunSpices,
        ],
    },
    PolityHarvestProfile {
        polity_id: "marches_ironthorn",
        home_sub_biome: "alpine_frost_ridge",
        surplus: &[TradeCommodity::HighlandWool, TradeCommodity::IronOre],
        imports: &[
            TradeCommodity::SunSpices,
            TradeCommodity::SaltedCod,
            TradeCommodity::Timber,
            TradeCommodity::ArcaneCrystal,
        ],
    },
    PolityHarvestProfile {
        polity_id: "neutral_steppe_nomad_khanate",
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

/// Request evaluated by [`forecast_regional_weather_front`].
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct WeatherFrontRequest {
    pub world_seed: u64,
    #[serde(default)]
    pub day_index: u32,
    #[serde(default)]
    pub season: WorldSeason,
    #[serde(default)]
    pub active_event: Option<WorldEventKind>,
    #[serde(default)]
    pub active_event_sub_biome_id: Option<String>,
    #[serde(default)]
    pub storm_intensity_bias_01: Option<f32>,
}

impl Default for WeatherFrontRequest {
    fn default() -> Self {
        Self {
            world_seed: 0,
            day_index: 0,
            season: WorldSeason::SpringBloom,
            active_event: None,
            active_event_sub_biome_id: None,
            storm_intensity_bias_01: None,
        }
    }
}

/// Weather conditions for one canonical sub-biome on a single forecast day.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct SubBiomeDayWeather {
    pub sub_biome_id: String,
    pub day_index: u32,
    pub front: WeatherFrontKind,
    pub society_weather: SocietyWeather,
    pub hazard_kind: EnvironmentalHazardKind,
    pub hazard_severity_01: f32,
    pub wind_speed_mps: f32,
    pub precipitation_01: f32,
    pub visibility_factor: f32,
    pub ambient_temp_c: f32,
    pub is_ashfall_overlay: bool,
    pub is_foggy_overlay: bool,
    pub event_overridden: bool,
}

/// One full day slice across all 12 canonical sub-biomes.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct DailyWeatherFrontSlice {
    pub day_offset: u8,
    pub day_index: u32,
    pub synoptic_pressure_hpa: f32,
    pub front_wave_01: f32,
    pub dominant_front: WeatherFrontKind,
    pub biomes: Vec<SubBiomeDayWeather>,
}

/// 3-day deterministic regional weather front forecast across all 12 canonical sub-biomes.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct RegionalWeatherForecast {
    pub world_seed: u64,
    pub start_day_index: u32,
    pub horizon_days: u8,
    pub sub_biome_count: usize,
    pub season: WorldSeason,
    #[serde(default)]
    pub active_event: Option<WorldEventKind>,
    pub regional_pressure_hpa: f32,
    pub dominant_front: WeatherFrontKind,
    pub severe_front_biome_count: usize,
    pub days: Vec<DailyWeatherFrontSlice>,
}

/// Request evaluated by [`evaluate_environmental_hazard_and_shelter`].
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct HazardExposureRequest {
    #[serde(default)]
    pub world_seed: u64,
    pub sub_biome_id: String,
    #[serde(default)]
    pub season: WorldSeason,
    #[serde(default)]
    pub weather_front: WeatherFrontKind,
    #[serde(default)]
    pub hazard_kind: Option<EnvironmentalHazardKind>,
    #[serde(default)]
    pub wind_speed_mps: Option<f32>,
    #[serde(default)]
    pub precipitation_01: Option<f32>,
    #[serde(default)]
    pub visibility_factor: Option<f32>,
    #[serde(default)]
    pub shelter: ShelterRefugeKind,
    #[serde(default)]
    pub is_night: bool,
    #[serde(default)]
    pub elevation_m: f32,
    #[serde(default)]
    pub lantern_lit: bool,
    #[serde(default)]
    pub mantle_equipped: bool,
    #[serde(default)]
    pub mantle_kind: Option<String>,
    #[serde(default)]
    pub gear_insulation_01: f32,
    #[serde(default)]
    pub near_hearth_or_fire: bool,
    #[serde(default)]
    pub wet_factor_01: f32,
    #[serde(default = "default_exposure_minutes")]
    pub exposure_minutes: f32,
    #[serde(default)]
    pub active_event: Option<WorldEventKind>,
}

impl Default for HazardExposureRequest {
    fn default() -> Self {
        Self {
            world_seed: 0,
            sub_biome_id: "dawncrest_alluvial_farmland".to_string(),
            season: WorldSeason::SpringBloom,
            weather_front: WeatherFrontKind::ClearSky,
            hazard_kind: None,
            wind_speed_mps: None,
            precipitation_01: None,
            visibility_factor: None,
            shelter: ShelterRefugeKind::OpenWilderness,
            is_night: false,
            elevation_m: 0.0,
            lantern_lit: false,
            mantle_equipped: false,
            mantle_kind: None,
            gear_insulation_01: 0.0,
            near_hearth_or_fire: false,
            wet_factor_01: 0.0,
            exposure_minutes: default_exposure_minutes(),
            active_event: None,
        }
    }
}

/// Complete survival exposure evaluation returned by [`evaluate_environmental_hazard_and_shelter`].
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct HazardExposureReport {
    pub sub_biome_id: String,
    pub season: WorldSeason,
    pub weather_front: WeatherFrontKind,
    pub society_weather: SocietyWeather,
    pub hazard_kind: EnvironmentalHazardKind,
    pub shelter: ShelterRefugeKind,
    pub ambient_temp_c: f32,
    pub effective_temp_c: f32,
    pub raw_hazard_severity_01: f32,
    pub shelter_relief_01: f32,
    pub lantern_bonus_01: f32,
    pub mantle_bonus_01: f32,
    pub hearth_bonus_01: f32,
    pub effective_hazard_severity_01: f32,
    pub stamina_drain_multiplier: f32,
    pub visibility_factor: f32,
    pub health_chip_per_min: f32,
    pub hypothermia_risk_01: f32,
    pub heatstroke_risk_01: f32,
    pub choke_miasma_risk_01: f32,
    pub shelter_recommended: bool,
    pub is_safe_refuge: bool,
    pub comfort_rating: String,
    pub active_mitigations: Vec<String>,
    pub survival_note: String,
}

/// Request evaluated by [`compute_seasonal_harvest_yields`].
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct SeasonalHarvestRequest {
    pub world_seed: u64,
    #[serde(default)]
    pub day_index: u32,
    #[serde(default)]
    pub season: WorldSeason,
    #[serde(default)]
    pub active_event: Option<WorldEventKind>,
    #[serde(default)]
    pub weather_front_override: Option<WeatherFrontKind>,
    #[serde(default)]
    pub biome_weather_overrides: BTreeMap<String, WeatherFrontKind>,
    #[serde(default)]
    pub polity_soil_quality_bias: BTreeMap<String, f32>,
}

impl Default for SeasonalHarvestRequest {
    fn default() -> Self {
        Self {
            world_seed: 0,
            day_index: 0,
            season: WorldSeason::SpringBloom,
            active_event: None,
            weather_front_override: None,
            biome_weather_overrides: BTreeMap::new(),
            polity_soil_quality_bias: BTreeMap::new(),
        }
    }
}

/// Seasonal and weather-adjusted harvest breakdown for one commodity within one polity.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct CommodityHarvestYield {
    pub commodity: TradeCommodity,
    pub is_home_surplus: bool,
    pub base_seasonal_multiplier: f32,
    pub weather_modifier: f32,
    pub polity_specialty_bonus: f32,
    pub yield_multiplier: f32,
    pub stock_ratio_hint: f32,
    pub harvest_grade: String,
    pub weather_impact_note: String,
}

/// Harvest yield table for one canonical trading polity across all 8 trade commodities.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct PolityHarvestYields {
    pub polity_id: String,
    pub home_sub_biome: String,
    pub active_front: WeatherFrontKind,
    pub society_weather: SocietyWeather,
    pub yields: Vec<CommodityHarvestYield>,
    pub polity_average_multiplier: f32,
}

/// Complete regional harvest production snapshot for all 6 polities and 8 commodities.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct SeasonalHarvestSnapshot {
    pub world_seed: u64,
    pub day_index: u32,
    pub season: WorldSeason,
    #[serde(default)]
    pub active_event: Option<WorldEventKind>,
    pub polities: Vec<PolityHarvestYields>,
    pub commodity_global_averages: BTreeMap<TradeCommodity, f32>,
    pub recommended_stock_ratios: BTreeMap<String, BTreeMap<TradeCommodity, f32>>,
    pub scarce_commodities: Vec<TradeCommodity>,
    pub bumper_commodities: Vec<TradeCommodity>,
}

/// Computes a 3-day deterministic weather front progression across all 12 canonical
/// sub-biomes. Per-day synoptic waves depend strictly on `(world_seed, season, actual_day)`
/// so rolling horizons stay meteorologically coherent.
pub fn forecast_regional_weather_front(input: &WeatherFrontRequest) -> RegionalWeatherForecast {
    let event_targets = resolve_event_target_biomes(
        input.active_event,
        input.active_event_sub_biome_id.as_deref(),
    );
    let bias_opt = input.storm_intensity_bias_01.map(clamp01);

    let mut days = Vec::with_capacity(FORECAST_HORIZON_DAYS);

    for offset in 0..FORECAST_HORIZON_DAYS {
        let day_index = input.day_index.saturating_add(offset as u32);
        let synoptic_hash = compute_synoptic_hash(input.world_seed, input.season, day_index);
        let base_wave = hash_unit_f32(synoptic_hash);
        let cycle_wave = ((day_index as f32) * 0.62).sin() * 0.14 + 0.50;
        let combined_wave = clamp01(base_wave * 0.68 + cycle_wave * 0.32);
        let front_wave_01 = match bias_opt {
            Some(bias) => clamp01(combined_wave * 0.45 + bias * 0.55),
            None => combined_wave,
        };
        let synoptic_pressure_hpa = round2(1030.0 - front_wave_01 * 56.0);

        let mut biomes = Vec::with_capacity(CANONICAL_SUB_BIOMES.len());
        let mut front_counts: BTreeMap<WeatherFrontKind, usize> = BTreeMap::new();

        for &sub_biome_id in &CANONICAL_SUB_BIOMES {
            let climate = find_biome_climate(sub_biome_id);
            let biome_hash = mix_u64(synoptic_hash, sub_biome_id.as_bytes());
            let local_roll = hash_unit_f32(biome_hash);
            let local_intensity = clamp01(front_wave_01 * 0.62 + local_roll * 0.38);

            let mut front = select_biome_weather_front(
                climate,
                input.season,
                local_intensity,
                local_roll,
                front_wave_01,
            );
            let mut event_overridden = false;

            if let Some(ev) = input.active_event {
                if event_targets.contains(sub_biome_id) {
                    if let Some(ev_front) = event_front_override(ev, climate, input.season) {
                        front = ev_front;
                        event_overridden = true;
                    }
                }
            }

            let severity_boost = if event_overridden && front.default_hazard().is_hazardous() {
                0.22
            } else {
                0.0
            };
            let (wind_speed_mps, precipitation_01, visibility_factor, hazard_severity_01) =
                compute_front_metrics(
                    front,
                    climate,
                    local_intensity,
                    severity_boost,
                    local_roll,
                );
            let ambient_temp_c =
                compute_ambient_temp_c(climate, input.season, front, false, 0.0);
            let hazard_kind = derive_effective_hazard(front, climate, input.season, false);

            *front_counts.entry(front).or_insert(0) += 1;

            biomes.push(SubBiomeDayWeather {
                sub_biome_id: sub_biome_id.to_string(),
                day_index,
                front,
                society_weather: front.society_weather(),
                hazard_kind,
                hazard_severity_01: round4(if hazard_kind.is_hazardous() {
                    hazard_severity_01
                } else {
                    0.0
                }),
                wind_speed_mps: round2(wind_speed_mps),
                precipitation_01: round4(precipitation_01),
                visibility_factor: round4(visibility_factor),
                ambient_temp_c: round2(ambient_temp_c),
                is_ashfall_overlay: front.is_ashfall_overlay(),
                is_foggy_overlay: front.is_foggy_overlay(),
                event_overridden,
            });
        }

        let dominant_front = pick_dominant_front(&front_counts);
        days.push(DailyWeatherFrontSlice {
            day_offset: offset as u8,
            day_index,
            synoptic_pressure_hpa,
            front_wave_01: round4(front_wave_01),
            dominant_front,
            biomes,
        });
    }

    let (regional_pressure_hpa, dominant_front, severe_front_biome_count) = match days.first() {
        Some(day0) => {
            let severe = day0
                .biomes
                .iter()
                .filter(|b| b.hazard_kind.is_hazardous())
                .count();
            (day0.synoptic_pressure_hpa, day0.dominant_front, severe)
        }
        None => (1013.25, WeatherFrontKind::ClearSky, 0),
    };

    RegionalWeatherForecast {
        world_seed: input.world_seed,
        start_day_index: input.day_index,
        horizon_days: FORECAST_HORIZON_DAYS as u8,
        sub_biome_count: CANONICAL_SUB_BIOMES.len(),
        season: input.season,
        active_event: input.active_event,
        regional_pressure_hpa,
        dominant_front,
        severe_front_biome_count,
        days,
    }
}

/// Evaluates environmental cold, heat, ash, gale, and miasma exposure pressure,
/// applying strictly monotonic attenuation for [`ShelterRefugeKind`], off-hand
/// lanterns, cultural mantles, and camp/hearth warmth.
pub fn evaluate_environmental_hazard_and_shelter(
    input: &HazardExposureRequest,
) -> HazardExposureReport {
    let sub_biome_id = canonical_or_fallback_biome(&input.sub_biome_id, "dawncrest_alluvial_farmland");
    let climate = find_biome_climate(&sub_biome_id);
    let elevation_m = clamp_range(input.elevation_m, 0.0, 4000.0);
    let wet = clamp01(input.wet_factor_01);
    let exposure_min = clamp_range(input.exposure_minutes, 0.0, 1440.0);

    let ambient_temp_c = compute_ambient_temp_c(
        climate,
        input.season,
        input.weather_front,
        input.is_night,
        elevation_m,
    );

    let default_metrics = compute_front_metrics(
        input.weather_front,
        climate,
        0.65,
        if input.active_event.is_some() { 0.14 } else { 0.0 },
        0.50,
    );
    let wind_speed_mps = input
        .wind_speed_mps
        .map(|w| clamp_range(w, 0.0, 60.0))
        .unwrap_or(default_metrics.0);
    let precipitation_01 = input
        .precipitation_01
        .map(clamp01)
        .unwrap_or(default_metrics.1);
    let base_visibility = input
        .visibility_factor
        .map(|v| clamp_range(v, MIN_VISIBILITY_FACTOR, MAX_VISIBILITY_FACTOR))
        .unwrap_or(default_metrics.2);

    let hazard_kind = input.hazard_kind.unwrap_or_else(|| {
        derive_effective_hazard(input.weather_front, climate, input.season, input.is_night)
    });

    let raw_hazard_severity_01 = compute_raw_hazard_severity(
        hazard_kind,
        ambient_temp_c,
        wind_speed_mps,
        precipitation_01,
        base_visibility,
        wet,
        input.is_night,
        exposure_min,
        input.active_event,
    );

    let shelter_relief_01 = if hazard_kind.is_hazardous() {
        input.shelter.relief_for_hazard(hazard_kind)
    } else {
        0.0
    };
    let after_shelter = raw_hazard_severity_01 * (1.0 - shelter_relief_01);

    let lantern_bonus_01 = if input.lantern_lit && hazard_kind.is_hazardous() {
        let base_lantern = match hazard_kind {
            EnvironmentalHazardKind::None => 0.0,
            EnvironmentalHazardKind::GaleVisibility => 0.34,
            EnvironmentalHazardKind::MireMiasma => 0.24,
            EnvironmentalHazardKind::AshChoke => 0.16,
            EnvironmentalHazardKind::HypothermiaCold => 0.14,
            EnvironmentalHazardKind::DesertHeatstroke => 0.04,
        };
        let night_factor = if input.is_night { 1.15 } else { 1.0 };
        clamp_range(base_lantern * night_factor, 0.0, 0.45)
    } else {
        0.0
    };
    let after_lantern = after_shelter * (1.0 - lantern_bonus_01);

    let mantle_bonus_01 = if hazard_kind.is_hazardous() {
        let mantle_base = if input.mantle_equipped {
            match hazard_kind {
                EnvironmentalHazardKind::None => 0.0,
                EnvironmentalHazardKind::HypothermiaCold => 0.36,
                EnvironmentalHazardKind::AshChoke => 0.32,
                EnvironmentalHazardKind::DesertHeatstroke => 0.30,
                EnvironmentalHazardKind::MireMiasma => 0.26,
                EnvironmentalHazardKind::GaleVisibility => 0.22,
            }
        } else {
            0.0
        };
        let synergy = if input.mantle_equipped {
            mantle_kind_synergy(input.mantle_kind.as_deref(), hazard_kind)
        } else {
            0.0
        };
        let extra_gear = clamp01(input.gear_insulation_01) * 0.25;
        clamp_range(mantle_base + synergy + extra_gear, 0.0, 0.72)
    } else {
        0.0
    };
    let after_mantle = after_lantern * (1.0 - mantle_bonus_01);

    let hearth_bonus_01 = if input.near_hearth_or_fire && hazard_kind.is_hazardous() {
        match hazard_kind {
            EnvironmentalHazardKind::HypothermiaCold => 0.30,
            EnvironmentalHazardKind::MireMiasma => 0.16,
            EnvironmentalHazardKind::GaleVisibility => 0.12,
            EnvironmentalHazardKind::AshChoke => 0.06,
            EnvironmentalHazardKind::DesertHeatstroke | EnvironmentalHazardKind::None => 0.0,
        }
    } else {
        0.0
    };
    let effective_hazard_severity_01 =
        round4(clamp01(after_mantle * (1.0 - hearth_bonus_01)));

    let effective_temp_c = compute_effective_temp_c(
        ambient_temp_c,
        input.shelter,
        input.mantle_equipped,
        input.gear_insulation_01,
        input.near_hearth_or_fire,
        input.lantern_lit,
        hazard_kind,
    );

    let lantern_vis_boost = if input.lantern_lit {
        if input.is_night { 0.26 } else { 0.16 }
    } else {
        0.0
    };
    let shelter_vis_boost = shelter_relief_01 * 0.22;
    let visibility_factor = round4(clamp_range(
        base_visibility + lantern_vis_boost + shelter_vis_boost,
        MIN_VISIBILITY_FACTOR,
        MAX_VISIBILITY_FACTOR,
    ));

    let stamina_drain_multiplier = round4(clamp_range(
        1.0 + effective_hazard_severity_01 * 1.65
            + if wind_speed_mps > 12.0 && input.shelter == ShelterRefugeKind::OpenWilderness {
                0.20
            } else {
                0.0
            },
        1.0,
        MAX_STAMINA_DRAIN_MULTIPLIER,
    ));

    let health_chip_per_min = if effective_hazard_severity_01 >= HEALTH_CHIP_SEVERITY_THRESHOLD {
        round2((effective_hazard_severity_01 - HEALTH_CHIP_SEVERITY_THRESHOLD) * 20.0)
    } else {
        0.0
    };

    let hypothermia_risk_01 = match hazard_kind {
        EnvironmentalHazardKind::HypothermiaCold => effective_hazard_severity_01,
        _ => {
            if effective_temp_c < 2.0 {
                round4(clamp01((2.0 - effective_temp_c) / 28.0) * (1.0 - shelter_relief_01))
            } else {
                0.0
            }
        }
    };
    let heatstroke_risk_01 = match hazard_kind {
        EnvironmentalHazardKind::DesertHeatstroke => effective_hazard_severity_01,
        _ => {
            if effective_temp_c > 33.0 {
                round4(clamp01((effective_temp_c - 33.0) / 18.0) * (1.0 - shelter_relief_01))
            } else {
                0.0
            }
        }
    };
    let choke_miasma_risk_01 = match hazard_kind {
        EnvironmentalHazardKind::AshChoke | EnvironmentalHazardKind::MireMiasma => {
            effective_hazard_severity_01
        }
        _ => 0.0,
    };

    let is_safe_refuge = !hazard_kind.is_hazardous()
        || effective_hazard_severity_01 <= SAFE_REFUGE_SEVERITY_THRESHOLD;
    let shelter_recommended = effective_hazard_severity_01 >= 0.35;

    let comfort_rating = if is_safe_refuge {
        "sheltered"
    } else if effective_hazard_severity_01 < 0.35 {
        "tolerable"
    } else if effective_hazard_severity_01 < 0.55 {
        "straining"
    } else if effective_hazard_severity_01 < 0.80 {
        "severe"
    } else {
        "lethal"
    }
    .to_string();

    let mut active_mitigations: BTreeSet<String> = BTreeSet::new();
    if input.shelter != ShelterRefugeKind::OpenWilderness {
        active_mitigations.insert(format!("shelter_{}", input.shelter.as_str()));
    }
    if input.lantern_lit {
        active_mitigations.insert("offhand_lantern".to_string());
    }
    if input.mantle_equipped {
        active_mitigations.insert("cultural_mantle".to_string());
        if let Some(ref tag) = input.mantle_kind {
            let norm = normalize_id(tag);
            if !norm.is_empty() {
                active_mitigations.insert(format!("mantle_tag_{norm}"));
            }
        }
    }
    if input.gear_insulation_01 > 0.01 {
        active_mitigations.insert("insulated_gear".to_string());
    }
    if input.near_hearth_or_fire {
        active_mitigations.insert("hearth_fire_warmth".to_string());
    }

    let survival_note = build_survival_note(hazard_kind, input.shelter, effective_hazard_severity_01);

    HazardExposureReport {
        sub_biome_id,
        season: input.season,
        weather_front: input.weather_front,
        society_weather: input.weather_front.society_weather(),
        hazard_kind,
        shelter: input.shelter,
        ambient_temp_c: round2(ambient_temp_c),
        effective_temp_c: round2(effective_temp_c),
        raw_hazard_severity_01: round4(raw_hazard_severity_01),
        shelter_relief_01: round4(shelter_relief_01),
        lantern_bonus_01: round4(lantern_bonus_01),
        mantle_bonus_01: round4(mantle_bonus_01),
        hearth_bonus_01: round4(hearth_bonus_01),
        effective_hazard_severity_01,
        stamina_drain_multiplier,
        visibility_factor,
        health_chip_per_min,
        hypothermia_risk_01,
        heatstroke_risk_01,
        choke_miasma_risk_01,
        shelter_recommended,
        is_safe_refuge,
        comfort_rating,
        active_mitigations: active_mitigations.into_iter().collect(),
        survival_note,
    }
}

/// Computes seasonal and weather-adjusted harvest production multipliers (`0.45..=1.65`)
/// across all 6 canonical polities and all 8 canonical [`TradeCommodity`] goods.
///
/// Emits `recommended_stock_ratios` directly consumable by
/// `faction_economy_contracts::TradeRouteTickInput::local_stock_ratios`.
pub fn compute_seasonal_harvest_yields(input: &SeasonalHarvestRequest) -> SeasonalHarvestSnapshot {
    let forecast = forecast_regional_weather_front(&WeatherFrontRequest {
        world_seed: input.world_seed,
        day_index: input.day_index,
        season: input.season,
        active_event: input.active_event,
        active_event_sub_biome_id: None,
        storm_intensity_bias_01: None,
    });

    let mut day0_fronts: BTreeMap<String, WeatherFrontKind> = BTreeMap::new();
    if let Some(day0) = forecast.days.first() {
        for b in &day0.biomes {
            day0_fronts.insert(b.sub_biome_id.clone(), b.front);
        }
    }

    let mut normalized_biome_overrides: BTreeMap<String, WeatherFrontKind> = BTreeMap::new();
    for (k, &v) in &input.biome_weather_overrides {
        normalized_biome_overrides.insert(normalize_id(k), v);
    }

    let mut normalized_soil_bias: BTreeMap<String, f32> = BTreeMap::new();
    for (k, &v) in &input.polity_soil_quality_bias {
        normalized_soil_bias.insert(normalize_id(k), clamp_range(v, -0.25, 0.25));
    }

    let mut polities = Vec::with_capacity(CANONICAL_POLITIES.len());
    let mut commodity_sums: BTreeMap<TradeCommodity, f64> = BTreeMap::new();
    let mut recommended_stock_ratios: BTreeMap<String, BTreeMap<TradeCommodity, f32>> =
        BTreeMap::new();

    for &polity_id in &CANONICAL_POLITIES {
        let profile = find_polity_profile(polity_id);
        let active_front = normalized_biome_overrides
            .get(profile.home_sub_biome)
            .copied()
            .or(input.weather_front_override)
            .or_else(|| day0_fronts.get(profile.home_sub_biome).copied())
            .unwrap_or(WeatherFrontKind::ClearSky);

        let soil_bias = normalized_soil_bias.get(polity_id).copied().unwrap_or(0.0);
        let mut yields = Vec::with_capacity(TradeCommodity::ALL.len());
        let mut polity_stock_map: BTreeMap<TradeCommodity, f32> = BTreeMap::new();
        let mut polity_sum = 0.0f64;

        for &commodity in &TradeCommodity::ALL {
            let is_home_surplus = profile.surplus.contains(&commodity);
            let is_import = profile.imports.contains(&commodity);
            let base_seasonal = seasonal_commodity_multiplier(input.season, commodity);
            let weather_mod =
                weather_commodity_modifier(active_front, commodity, profile.home_sub_biome);
            let specialty_bonus = if is_home_surplus {
                0.14
            } else if is_import {
                -0.08
            } else {
                0.0
            };

            let jitter_hash = compute_harvest_hash(
                input.world_seed,
                input.day_index,
                polity_id,
                commodity.as_str(),
            );
            let jitter = (hash_unit_f32(jitter_hash) - 0.5) * 0.12;

            let raw_multiplier = base_seasonal + weather_mod + specialty_bonus + soil_bias + jitter;
            let yield_multiplier = round4(clamp_range(
                raw_multiplier,
                MIN_HARVEST_YIELD_MULTIPLIER,
                MAX_HARVEST_YIELD_MULTIPLIER,
            ));

            let harvest_grade = if yield_multiplier < 0.65 {
                "blighted"
            } else if yield_multiplier < 0.85 {
                "poor"
            } else if yield_multiplier <= 1.15 {
                "normal"
            } else if yield_multiplier <= 1.38 {
                "abundant"
            } else {
                "bumper"
            }
            .to_string();

            let weather_impact_note =
                harvest_weather_note(active_front, commodity, weather_mod);

            *commodity_sums.entry(commodity).or_insert(0.0) += f64::from(yield_multiplier);
            polity_sum += f64::from(yield_multiplier);
            polity_stock_map.insert(commodity, yield_multiplier);

            yields.push(CommodityHarvestYield {
                commodity,
                is_home_surplus,
                base_seasonal_multiplier: round4(base_seasonal),
                weather_modifier: round4(weather_mod),
                polity_specialty_bonus: round4(specialty_bonus),
                yield_multiplier,
                stock_ratio_hint: yield_multiplier,
                harvest_grade,
                weather_impact_note,
            });
        }

        let polity_average_multiplier =
            round4((polity_sum / (TradeCommodity::ALL.len() as f64)) as f32);
        recommended_stock_ratios.insert(polity_id.to_string(), polity_stock_map);

        polities.push(PolityHarvestYields {
            polity_id: polity_id.to_string(),
            home_sub_biome: profile.home_sub_biome.to_string(),
            active_front,
            society_weather: active_front.society_weather(),
            yields,
            polity_average_multiplier,
        });
    }

    let polity_count = CANONICAL_POLITIES.len() as f64;
    let mut commodity_global_averages: BTreeMap<TradeCommodity, f32> = BTreeMap::new();
    let mut scarce_commodities = Vec::new();
    let mut bumper_commodities = Vec::new();

    for &commodity in &TradeCommodity::ALL {
        let sum = commodity_sums.get(&commodity).copied().unwrap_or(0.0);
        let avg = round4((sum / polity_count) as f32);
        commodity_global_averages.insert(commodity, avg);
        if avg < 0.85 {
            scarce_commodities.push(commodity);
        } else if avg > 1.15 {
            bumper_commodities.push(commodity);
        }
    }

    SeasonalHarvestSnapshot {
        world_seed: input.world_seed,
        day_index: input.day_index,
        season: input.season,
        active_event: input.active_event,
        polities,
        commodity_global_averages,
        recommended_stock_ratios,
        scarce_commodities,
        bumper_commodities,
    }
}

/// JSON wire wrapper around [`forecast_regional_weather_front`].
pub fn forecast_regional_weather_front_json(request_json: &str) -> Result<String, String> {
    let trimmed = request_json.trim();
    if trimmed.is_empty() {
        return Err("weather front request JSON is empty".to_string());
    }
    let request: WeatherFrontRequest = serde_json::from_str(trimmed)
        .map_err(|err| format!("invalid weather front request JSON: {err}"))?;
    let forecast = forecast_regional_weather_front(&request);
    serde_json::to_string(&forecast)
        .map_err(|err| format!("failed to serialize weather front forecast: {err}"))
}

/// JSON wire wrapper around [`evaluate_environmental_hazard_and_shelter`].
pub fn evaluate_environmental_hazard_and_shelter_json(
    request_json: &str,
) -> Result<String, String> {
    let trimmed = request_json.trim();
    if trimmed.is_empty() {
        return Err("hazard exposure request JSON is empty".to_string());
    }
    let request: HazardExposureRequest = serde_json::from_str(trimmed)
        .map_err(|err| format!("invalid hazard exposure request JSON: {err}"))?;
    let report = evaluate_environmental_hazard_and_shelter(&request);
    serde_json::to_string(&report)
        .map_err(|err| format!("failed to serialize hazard exposure report: {err}"))
}

/// JSON wire wrapper around [`compute_seasonal_harvest_yields`].
pub fn compute_seasonal_harvest_yields_json(request_json: &str) -> Result<String, String> {
    let trimmed = request_json.trim();
    if trimmed.is_empty() {
        return Err("seasonal harvest request JSON is empty".to_string());
    }
    let request: SeasonalHarvestRequest = serde_json::from_str(trimmed)
        .map_err(|err| format!("invalid seasonal harvest request JSON: {err}"))?;
    let snapshot = compute_seasonal_harvest_yields(&request);
    serde_json::to_string(&snapshot)
        .map_err(|err| format!("failed to serialize seasonal harvest snapshot: {err}"))
}

fn resolve_event_target_biomes(
    active_event: Option<WorldEventKind>,
    explicit_sub_biome: Option<&str>,
) -> BTreeSet<&'static str> {
    let mut targets: BTreeSet<&'static str> = BTreeSet::new();
    let Some(ev) = active_event else {
        return targets;
    };

    match ev {
        WorldEventKind::CinderCultRitualSurge => {
            targets.insert("cinder_charred_thicket");
            targets.insert("amber_canyon_badlands");
            targets.insert("highland_windswept_larch");
            targets.insert("steppe_windgrass_plateau");
        }
        WorldEventKind::SunkenBellMistProcession => {
            targets.insert("mistfen_willow_mire");
            targets.insert("coastal_saltmarsh_harbor");
        }
        WorldEventKind::SideWellDeepBreach => {
            targets.insert("deepwell_salt_karst_darkriver");
            targets.insert("underdark_mycelium_cavern");
        }
        WorldEventKind::ApexBeastTerritoryHunt => {
            targets.insert("alpine_frost_ridge");
            targets.insert("highland_windswept_larch");
        }
        WorldEventKind::WarbandRaidMarch => {
            targets.insert("steppe_windgrass_plateau");
            targets.insert("highland_windswept_larch");
            targets.insert("ancient_dense_pinewood");
        }
        WorldEventKind::CaravanAmbush => {
            targets.insert("dawncrest_alluvial_farmland");
            targets.insert("ancient_dense_pinewood");
            targets.insert("steppe_windgrass_plateau");
        }
        WorldEventKind::WayfarerMerchantBivouac => {
            targets.insert("dawncrest_alluvial_farmland");
            targets.insert("birch_sunlit_grove");
        }
    }

    if let Some(raw) = explicit_sub_biome {
        let norm = normalize_id(raw);
        for &canonical in &CANONICAL_SUB_BIOMES {
            if canonical == norm {
                targets.insert(canonical);
                break;
            }
        }
    }

    targets
}

fn event_front_override(
    event: WorldEventKind,
    climate: &SubBiomeClimateProfile,
    season: WorldSeason,
) -> Option<WeatherFrontKind> {
    match event {
        WorldEventKind::CinderCultRitualSurge => Some(WeatherFrontKind::VolcanicAshfall),
        WorldEventKind::SunkenBellMistProcession => Some(WeatherFrontKind::MireFog),
        WorldEventKind::SideWellDeepBreach => {
            if climate.sub_biome_id == "deepwell_salt_karst_darkriver" {
                Some(WeatherFrontKind::VolcanicAshfall)
            } else {
                Some(WeatherFrontKind::MireFog)
            }
        }
        WorldEventKind::ApexBeastTerritoryHunt => match climate.sub_biome_id {
            "cinder_charred_thicket" => Some(WeatherFrontKind::VolcanicAshfall),
            "amber_canyon_badlands" => Some(WeatherFrontKind::CanyonHeatwave),
            "mistfen_willow_mire" => Some(WeatherFrontKind::MireFog),
            "alpine_frost_ridge" => Some(WeatherFrontKind::AlpineBlizzard),
            _ if season == WorldSeason::DeepWinter => Some(WeatherFrontKind::AlpineBlizzard),
            _ => Some(WeatherFrontKind::CoastalGale),
        },
        WorldEventKind::WarbandRaidMarch => {
            if season == WorldSeason::DeepWinter {
                Some(WeatherFrontKind::AlpineBlizzard)
            } else {
                Some(WeatherFrontKind::CoastalGale)
            }
        }
        WorldEventKind::CaravanAmbush => {
            if climate.sub_biome_id == "amber_canyon_badlands" {
                Some(WeatherFrontKind::CanyonHeatwave)
            } else {
                Some(WeatherFrontKind::MireFog)
            }
        }
        WorldEventKind::WayfarerMerchantBivouac => Some(WeatherFrontKind::ClearSky),
    }
}

fn select_biome_weather_front(
    climate: &SubBiomeClimateProfile,
    season: WorldSeason,
    intensity: f32,
    local_roll: f32,
    synoptic_wave: f32,
) -> WeatherFrontKind {
    if climate.is_subterranean {
        return if intensity >= 0.62 || climate.base_moisture_01 * local_roll >= 0.45 {
            WeatherFrontKind::MireFog
        } else {
            WeatherFrontKind::ClearSky
        };
    }

    match climate.sub_biome_id {
        "alpine_frost_ridge" => {
            if season == WorldSeason::DeepWinter || intensity >= 0.56 {
                WeatherFrontKind::AlpineBlizzard
            } else if intensity >= 0.36 {
                WeatherFrontKind::CoastalGale
            } else {
                WeatherFrontKind::ClearSky
            }
        }
        "cinder_charred_thicket" => {
            if intensity >= 0.60 || (season == WorldSeason::HarvestAutumn && local_roll >= 0.52) {
                WeatherFrontKind::VolcanicAshfall
            } else if season == WorldSeason::HighSummer && synoptic_wave >= 0.42 {
                WeatherFrontKind::CanyonHeatwave
            } else if local_roll >= 0.78 {
                WeatherFrontKind::VolcanicAshfall
            } else {
                WeatherFrontKind::ClearSky
            }
        }
        "amber_canyon_badlands" => {
            if season == WorldSeason::HighSummer || (season != WorldSeason::DeepWinter && local_roll >= 0.48)
            {
                WeatherFrontKind::CanyonHeatwave
            } else if intensity >= 0.68 {
                WeatherFrontKind::CoastalGale
            } else if intensity >= 0.55 && local_roll < 0.25 {
                WeatherFrontKind::GentleRain
            } else {
                WeatherFrontKind::ClearSky
            }
        }
        "mistfen_willow_mire" => {
            if intensity >= 0.78 {
                WeatherFrontKind::CoastalGale
            } else if local_roll >= 0.30 || season == WorldSeason::HarvestAutumn {
                WeatherFrontKind::MireFog
            } else if intensity >= 0.44 {
                WeatherFrontKind::GentleRain
            } else {
                WeatherFrontKind::MireFog
            }
        }
        "coastal_saltmarsh_harbor" => {
            if intensity >= 0.64 {
                WeatherFrontKind::CoastalGale
            } else if season == WorldSeason::DeepWinter && intensity >= 0.52 {
                WeatherFrontKind::AlpineBlizzard
            } else if intensity >= 0.42 {
                WeatherFrontKind::GentleRain
            } else if local_roll >= 0.66 {
                WeatherFrontKind::MireFog
            } else {
                WeatherFrontKind::ClearSky
            }
        }
        "highland_windswept_larch" => {
            if season == WorldSeason::DeepWinter && intensity >= 0.48 {
                WeatherFrontKind::AlpineBlizzard
            } else if intensity >= 0.62 {
                WeatherFrontKind::CoastalGale
            } else if intensity >= 0.44 {
                WeatherFrontKind::GentleRain
            } else {
                WeatherFrontKind::ClearSky
            }
        }
        "steppe_windgrass_plateau" => {
            if season == WorldSeason::DeepWinter && intensity >= 0.58 {
                WeatherFrontKind::AlpineBlizzard
            } else if season == WorldSeason::HighSummer && local_roll >= 0.55 {
                WeatherFrontKind::CanyonHeatwave
            } else if intensity >= 0.62 {
                WeatherFrontKind::CoastalGale
            } else if intensity >= 0.48 {
                WeatherFrontKind::GentleRain
            } else {
                WeatherFrontKind::ClearSky
            }
        }
        "ancient_dense_pinewood" => {
            if season == WorldSeason::DeepWinter && intensity >= 0.50 {
                WeatherFrontKind::AlpineBlizzard
            } else if intensity >= 0.58 {
                WeatherFrontKind::GentleRain
            } else if local_roll >= 0.70 {
                WeatherFrontKind::MireFog
            } else {
                WeatherFrontKind::ClearSky
            }
        }
        "birch_sunlit_grove" | "dawncrest_alluvial_farmland" => {
            if season == WorldSeason::DeepWinter && intensity >= 0.68 {
                WeatherFrontKind::AlpineBlizzard
            } else if intensity >= 0.76 {
                WeatherFrontKind::CoastalGale
            } else if intensity >= 0.50 || (season == WorldSeason::SpringBloom && local_roll >= 0.52)
            {
                WeatherFrontKind::GentleRain
            } else if season == WorldSeason::HarvestAutumn && local_roll >= 0.72 {
                WeatherFrontKind::MireFog
            } else {
                WeatherFrontKind::ClearSky
            }
        }
        _ => WeatherFrontKind::ClearSky,
    }
}

fn compute_front_metrics(
    front: WeatherFrontKind,
    climate: &SubBiomeClimateProfile,
    intensity: f32,
    severity_boost: f32,
    local_roll: f32,
) -> (f32, f32, f32, f32) {
    let i = clamp01(intensity);
    let (base_wind, base_precip, base_vis, base_sev) = match front {
        WeatherFrontKind::ClearSky => (2.8 + i * 3.5, 0.0, 0.98 - i * 0.04, 0.0),
        WeatherFrontKind::GentleRain => (4.5 + i * 5.0, 0.35 + i * 0.40, 0.80 - i * 0.14, 0.0),
        WeatherFrontKind::CoastalGale => (14.0 + i * 12.0, 0.55 + i * 0.40, 0.54 - i * 0.24, 0.48 + i * 0.34),
        WeatherFrontKind::AlpineBlizzard => (15.5 + i * 13.5, 0.65 + i * 0.35, 0.38 - i * 0.20, 0.62 + i * 0.32),
        WeatherFrontKind::CanyonHeatwave => (6.0 + i * 7.5, 0.02, 0.84 - i * 0.16, 0.52 + i * 0.36),
        WeatherFrontKind::MireFog => (2.0 + i * 3.5, 0.18 + i * 0.26, 0.34 - i * 0.17, 0.36 + i * 0.32),
        WeatherFrontKind::VolcanicAshfall => (8.5 + i * 10.5, 0.45 + i * 0.45, 0.36 - i * 0.19, 0.58 + i * 0.36),
    };

    let wind_speed = (base_wind * climate.wind_exposure + (local_roll - 0.5) * 1.6).max(0.4);
    let precip = clamp01(
        if climate.is_subterranean {
            base_precip * 0.35
        } else {
            base_precip * (0.75 + climate.base_moisture_01 * 0.35)
        },
    );
    let vis_penalty = if severity_boost > 0.0 { 0.08 } else { 0.0 };
    let visibility = clamp_range(base_vis - vis_penalty, MIN_VISIBILITY_FACTOR, MAX_VISIBILITY_FACTOR);
    let severity = if front.default_hazard().is_hazardous() {
        clamp01(base_sev + severity_boost)
    } else {
        0.0
    };
    (wind_speed, precip, visibility, severity)
}

fn derive_effective_hazard(
    front: WeatherFrontKind,
    climate: &SubBiomeClimateProfile,
    season: WorldSeason,
    is_night: bool,
) -> EnvironmentalHazardKind {
    match front {
        WeatherFrontKind::ClearSky => {
            if climate.sub_biome_id == "alpine_frost_ridge"
                && (season == WorldSeason::DeepWinter || is_night)
            {
                EnvironmentalHazardKind::HypothermiaCold
            } else {
                EnvironmentalHazardKind::None
            }
        }
        WeatherFrontKind::GentleRain => {
            if climate.sub_biome_id == "alpine_frost_ridge"
                || (season == WorldSeason::DeepWinter && is_night)
            {
                EnvironmentalHazardKind::HypothermiaCold
            } else {
                EnvironmentalHazardKind::None
            }
        }
        other => other.default_hazard(),
    }
}

fn compute_ambient_temp_c(
    climate: &SubBiomeClimateProfile,
    season: WorldSeason,
    front: WeatherFrontKind,
    is_night: bool,
    elevation_m: f32,
) -> f32 {
    let season_delta = match season {
        WorldSeason::SpringBloom => 0.0,
        WorldSeason::HighSummer => 10.0,
        WorldSeason::HarvestAutumn => -1.5,
        WorldSeason::DeepWinter => -12.0,
    };
    let front_delta = match front {
        WeatherFrontKind::ClearSky => 1.5,
        WeatherFrontKind::GentleRain => -2.0,
        WeatherFrontKind::CoastalGale => -4.0,
        WeatherFrontKind::AlpineBlizzard => -13.0,
        WeatherFrontKind::CanyonHeatwave => 12.0,
        WeatherFrontKind::MireFog => -1.0,
        WeatherFrontKind::VolcanicAshfall => 5.0,
    };
    let night_delta = if is_night { -5.0 } else { 0.0 };
    let damping = if climate.is_subterranean { 0.15 } else { 1.0 };
    let elev_lapse = if climate.is_subterranean {
        0.0
    } else {
        -0.006 * elevation_m
    };

    climate.base_temp_c + (season_delta + front_delta + night_delta) * damping + elev_lapse
}

fn compute_effective_temp_c(
    ambient_temp_c: f32,
    shelter: ShelterRefugeKind,
    mantle_equipped: bool,
    gear_insulation_01: f32,
    near_hearth_or_fire: bool,
    lantern_lit: bool,
    hazard_kind: EnvironmentalHazardKind,
) -> f32 {
    let comfort = 20.0f32;
    let stab = shelter.thermal_stabilization_01();
    let mut temp = ambient_temp_c + (comfort - ambient_temp_c) * stab;

    if mantle_equipped {
        if temp < comfort {
            temp += (comfort - temp) * 0.25;
        } else if hazard_kind == EnvironmentalHazardKind::DesertHeatstroke {
            temp -= (temp - comfort) * 0.22;
        }
    }

    let gear = clamp01(gear_insulation_01);
    if gear > 0.0 && temp < comfort {
        temp += (comfort - temp) * gear * 0.20;
    }
    if near_hearth_or_fire && temp < comfort + 2.0 {
        temp += 8.0 * (1.0 - stab * 0.45);
    }
    if lantern_lit && temp < comfort {
        temp += 1.5;
    }

    clamp_range(temp, -45.0, 58.0)
}

#[allow(clippy::too_many_arguments)]
fn compute_raw_hazard_severity(
    hazard: EnvironmentalHazardKind,
    ambient_temp_c: f32,
    wind_speed_mps: f32,
    precipitation_01: f32,
    visibility_factor: f32,
    wet_factor_01: f32,
    is_night: bool,
    exposure_minutes: f32,
    active_event: Option<WorldEventKind>,
) -> f32 {
    if !hazard.is_hazardous() {
        return 0.0;
    }

    let duration_factor = clamp_range(0.80 + (exposure_minutes / 90.0) * 0.22, 0.72, 1.15);
    let event_boost = if active_event.is_some() { 0.10 } else { 0.0 };
    let night_boost = if is_night { 0.08 } else { 0.0 };

    let base = match hazard {
        EnvironmentalHazardKind::None => 0.0,
        EnvironmentalHazardKind::HypothermiaCold => {
            let cold = clamp01((8.0 - ambient_temp_c) / 30.0);
            let wind_chill = clamp01(wind_speed_mps / 28.0) * 0.24;
            let wet_chill = wet_factor_01 * 0.22;
            0.22 + cold * 0.56 + wind_chill + wet_chill + night_boost
        }
        EnvironmentalHazardKind::DesertHeatstroke => {
            let heat = clamp01((ambient_temp_c - 26.0) / 22.0);
            let sun_mod = if is_night { -0.18 } else { 0.14 };
            0.24 + heat * 0.62 + sun_mod
        }
        EnvironmentalHazardKind::AshChoke => {
            let ash = precipitation_01 * 0.42;
            let haze = (1.0 - visibility_factor) * 0.36;
            0.26 + ash + haze + clamp01(wind_speed_mps / 30.0) * 0.12
        }
        EnvironmentalHazardKind::GaleVisibility => {
            let wind = clamp01(wind_speed_mps / 26.0) * 0.50;
            let vis = (1.0 - visibility_factor) * 0.38;
            0.18 + wind + vis + night_boost * 0.75
        }
        EnvironmentalHazardKind::MireMiasma => {
            let fog = (1.0 - visibility_factor) * 0.42;
            let damp = precipitation_01 * 0.22;
            0.20 + fog + damp + night_boost * 1.10
        }
    };

    clamp01((base + event_boost) * duration_factor)
}

fn mantle_kind_synergy(mantle_kind: Option<&str>, hazard: EnvironmentalHazardKind) -> f32 {
    let Some(raw) = mantle_kind else {
        return 0.0;
    };
    let tag = normalize_id(raw);
    match hazard {
        EnvironmentalHazardKind::HypothermiaCold
            if tag.contains("frost") || tag.contains("fur") || tag.contains("wool") =>
        {
            0.18
        }
        EnvironmentalHazardKind::DesertHeatstroke
            if tag.contains("sun") || tag.contains("linen") || tag.contains("sand") =>
        {
            0.18
        }
        EnvironmentalHazardKind::AshChoke
            if tag.contains("ash") || tag.contains("cinder") || tag.contains("veil") =>
        {
            0.20
        }
        EnvironmentalHazardKind::MireMiasma
            if tag.contains("mire") || tag.contains("wax") || tag.contains("moss") =>
        {
            0.16
        }
        EnvironmentalHazardKind::GaleVisibility
            if tag.contains("gale") || tag.contains("storm") || tag.contains("wool") =>
        {
            0.14
        }
        _ => 0.0,
    }
}

fn seasonal_commodity_multiplier(season: WorldSeason, commodity: TradeCommodity) -> f32 {
    match (season, commodity) {
        (WorldSeason::SpringBloom, TradeCommodity::Timber) => 1.16,
        (WorldSeason::HighSummer, TradeCommodity::Timber) => 1.06,
        (WorldSeason::HarvestAutumn, TradeCommodity::Timber) => 1.18,
        (WorldSeason::DeepWinter, TradeCommodity::Timber) => 0.76,

        (WorldSeason::SpringBloom, TradeCommodity::IronOre) => 1.04,
        (WorldSeason::HighSummer, TradeCommodity::IronOre) => 0.96,
        (WorldSeason::HarvestAutumn, TradeCommodity::IronOre) => 1.08,
        (WorldSeason::DeepWinter, TradeCommodity::IronOre) => 0.90,

        (WorldSeason::SpringBloom, TradeCommodity::MithrilIngot) => 1.00,
        (WorldSeason::HighSummer, TradeCommodity::MithrilIngot) => 0.98,
        (WorldSeason::HarvestAutumn, TradeCommodity::MithrilIngot) => 1.05,
        (WorldSeason::DeepWinter, TradeCommodity::MithrilIngot) => 0.96,

        (WorldSeason::SpringBloom, TradeCommodity::SunSpices) => 0.94,
        (WorldSeason::HighSummer, TradeCommodity::SunSpices) => 1.30,
        (WorldSeason::HarvestAutumn, TradeCommodity::SunSpices) => 1.12,
        (WorldSeason::DeepWinter, TradeCommodity::SunSpices) => 0.62,

        (WorldSeason::SpringBloom, TradeCommodity::MoonSilk) => 1.22,
        (WorldSeason::HighSummer, TradeCommodity::MoonSilk) => 0.96,
        (WorldSeason::HarvestAutumn, TradeCommodity::MoonSilk) => 1.10,
        (WorldSeason::DeepWinter, TradeCommodity::MoonSilk) => 0.68,

        (WorldSeason::SpringBloom, TradeCommodity::SaltedCod) => 1.10,
        (WorldSeason::HighSummer, TradeCommodity::SaltedCod) => 1.04,
        (WorldSeason::HarvestAutumn, TradeCommodity::SaltedCod) => 1.20,
        (WorldSeason::DeepWinter, TradeCommodity::SaltedCod) => 0.78,

        (WorldSeason::SpringBloom, TradeCommodity::ArcaneCrystal) => 0.96,
        (WorldSeason::HighSummer, TradeCommodity::ArcaneCrystal) => 0.92,
        (WorldSeason::HarvestAutumn, TradeCommodity::ArcaneCrystal) => 1.08,
        (WorldSeason::DeepWinter, TradeCommodity::ArcaneCrystal) => 1.18,

        (WorldSeason::SpringBloom, TradeCommodity::HighlandWool) => 1.24,
        (WorldSeason::HighSummer, TradeCommodity::HighlandWool) => 0.94,
        (WorldSeason::HarvestAutumn, TradeCommodity::HighlandWool) => 1.16,
        (WorldSeason::DeepWinter, TradeCommodity::HighlandWool) => 0.72,
    }
}

fn weather_commodity_modifier(
    front: WeatherFrontKind,
    commodity: TradeCommodity,
    home_sub_biome: &str,
) -> f32 {
    match (front, commodity) {
        (WeatherFrontKind::ClearSky, TradeCommodity::SaltedCod) => 0.06,
        (WeatherFrontKind::ClearSky, TradeCommodity::SunSpices) => 0.05,
        (WeatherFrontKind::ClearSky, _) => 0.02,

        (WeatherFrontKind::GentleRain, TradeCommodity::Timber) => 0.06,
        (WeatherFrontKind::GentleRain, TradeCommodity::MoonSilk) => 0.04,
        (WeatherFrontKind::GentleRain, TradeCommodity::IronOre) => -0.04,
        (WeatherFrontKind::GentleRain, TradeCommodity::SunSpices) => -0.06,
        (WeatherFrontKind::GentleRain, _) => 0.0,

        (WeatherFrontKind::CoastalGale, TradeCommodity::SaltedCod) => -0.32,
        (WeatherFrontKind::CoastalGale, TradeCommodity::Timber) => -0.18,
        (WeatherFrontKind::CoastalGale, TradeCommodity::SunSpices) => -0.16,
        (WeatherFrontKind::CoastalGale, TradeCommodity::MithrilIngot) => -0.06,
        (WeatherFrontKind::CoastalGale, _) => -0.12,

        (WeatherFrontKind::AlpineBlizzard, TradeCommodity::SunSpices) => -0.32,
        (WeatherFrontKind::AlpineBlizzard, TradeCommodity::MoonSilk) => -0.30,
        (WeatherFrontKind::AlpineBlizzard, TradeCommodity::Timber) => -0.24,
        (WeatherFrontKind::AlpineBlizzard, TradeCommodity::SaltedCod) => -0.22,
        (WeatherFrontKind::AlpineBlizzard, TradeCommodity::HighlandWool) => -0.20,
        (WeatherFrontKind::AlpineBlizzard, TradeCommodity::IronOre) => -0.16,
        (WeatherFrontKind::AlpineBlizzard, TradeCommodity::MithrilIngot) => -0.10,
        (WeatherFrontKind::AlpineBlizzard, TradeCommodity::ArcaneCrystal) => 0.06,

        (WeatherFrontKind::CanyonHeatwave, TradeCommodity::SunSpices) => 0.06,
        (WeatherFrontKind::CanyonHeatwave, TradeCommodity::HighlandWool) => -0.16,
        (WeatherFrontKind::CanyonHeatwave, TradeCommodity::IronOre) => -0.12,
        (WeatherFrontKind::CanyonHeatwave, TradeCommodity::SaltedCod) => -0.14,
        (WeatherFrontKind::CanyonHeatwave, TradeCommodity::Timber) => -0.10,
        (WeatherFrontKind::CanyonHeatwave, _) => -0.06,

        (WeatherFrontKind::MireFog, TradeCommodity::MoonSilk) => 0.05,
        (WeatherFrontKind::MireFog, TradeCommodity::ArcaneCrystal) => -0.08,
        (WeatherFrontKind::MireFog, TradeCommodity::SaltedCod) => -0.10,
        (WeatherFrontKind::MireFog, TradeCommodity::SunSpices) => -0.12,
        (WeatherFrontKind::MireFog, _) => -0.04,

        (WeatherFrontKind::VolcanicAshfall, TradeCommodity::ArcaneCrystal) => {
            if home_sub_biome == "cinder_charred_thicket"
                || home_sub_biome == "amber_canyon_badlands"
            {
                0.10
            } else {
                0.02
            }
        }
        (WeatherFrontKind::VolcanicAshfall, TradeCommodity::SunSpices) => -0.34,
        (WeatherFrontKind::VolcanicAshfall, TradeCommodity::MoonSilk) => -0.32,
        (WeatherFrontKind::VolcanicAshfall, TradeCommodity::Timber) => -0.26,
        (WeatherFrontKind::VolcanicAshfall, TradeCommodity::HighlandWool) => -0.22,
        (WeatherFrontKind::VolcanicAshfall, TradeCommodity::SaltedCod) => -0.20,
        (WeatherFrontKind::VolcanicAshfall, TradeCommodity::IronOre) => -0.10,
        (WeatherFrontKind::VolcanicAshfall, TradeCommodity::MithrilIngot) => -0.08,
    }
}

fn harvest_weather_note(
    front: WeatherFrontKind,
    commodity: TradeCommodity,
    weather_mod: f32,
) -> String {
    if weather_mod > 0.04 {
        format!("{} boosts {} output", front.label(), commodity.as_str())
    } else if weather_mod < -0.18 {
        format!("{} severely reduces {} yield", front.label(), commodity.as_str())
    } else if weather_mod < -0.02 {
        format!("{} slows {} harvest", front.label(), commodity.as_str())
    } else {
        format!("{} leaves {} output steady", front.label(), commodity.as_str())
    }
}

fn build_survival_note(
    hazard: EnvironmentalHazardKind,
    shelter: ShelterRefugeKind,
    effective_severity: f32,
) -> String {
    if !hazard.is_hazardous() {
        return "Conditions are mild; travel freely.".to_string();
    }
    if effective_severity <= SAFE_REFUGE_SEVERITY_THRESHOLD {
        return format!("{} shields against {}.", shelter.label(), hazard.label());
    }
    if effective_severity >= HEALTH_CHIP_SEVERITY_THRESHOLD {
        return format!(
            "Severe {}: seek roadside waystation or town inn hearth.",
            hazard.label()
        );
    }
    format!(
        "Active {}: keep mantle equipped and lantern ready.",
        hazard.label()
    )
}

fn pick_dominant_front(counts: &BTreeMap<WeatherFrontKind, usize>) -> WeatherFrontKind {
    let mut best_front = WeatherFrontKind::ClearSky;
    let mut best_count = 0usize;
    for (&front, &count) in counts {
        if count > best_count {
            best_count = count;
            best_front = front;
        }
    }
    best_front
}

fn find_biome_climate(sub_biome_id: &str) -> &'static SubBiomeClimateProfile {
    for profile in &SUB_BIOME_CLIMATES {
        if profile.sub_biome_id == sub_biome_id {
            return profile;
        }
    }
    &SUB_BIOME_CLIMATES[9]
}

fn find_polity_profile(polity_id: &str) -> &'static PolityHarvestProfile {
    for profile in &POLITY_HARVEST_PROFILES {
        if profile.polity_id == polity_id {
            return profile;
        }
    }
    &POLITY_HARVEST_PROFILES[2]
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

fn normalize_id(raw: &str) -> String {
    raw.trim().to_ascii_lowercase()
}

fn compute_synoptic_hash(seed: u64, season: WorldSeason, day_index: u32) -> u64 {
    let mut h: u64 = 0xCBF2_9CE4_8422_2325;
    h = fnv1a_update(h, &seed.to_le_bytes());
    h = fnv1a_update(h, &[0xF1]);
    h = fnv1a_update(h, season.as_str().as_bytes());
    h = fnv1a_update(h, &[0xF2]);
    h = fnv1a_update(h, &day_index.to_le_bytes());
    xorshift64_star(h)
}

fn compute_harvest_hash(seed: u64, day_index: u32, polity_id: &str, commodity: &str) -> u64 {
    let mut h: u64 = 0xCBF2_9CE4_8422_2325;
    h = fnv1a_update(h, &seed.to_le_bytes());
    h = fnv1a_update(h, &day_index.to_le_bytes());
    h = fnv1a_update(h, polity_id.as_bytes());
    h = fnv1a_update(h, &[0xF3]);
    h = fnv1a_update(h, commodity.as_bytes());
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
        min_v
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

const fn default_exposure_minutes() -> f32 {
    30.0
}
