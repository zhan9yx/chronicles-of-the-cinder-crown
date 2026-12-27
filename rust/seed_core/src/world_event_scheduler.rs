//! Deterministic open-world regional event and encounter scheduler.
//!
//! Coordinates dynamic regional events linking the 12 canonical sub-biomes,
//! T1-T3 monster lairs, Deepwell outer side-wells, weather conditions
//! (`SocietyWeather` plus explicit `is_ashfall` / `is_foggy` flags matching
//! `crate::npc_social_group`), daily schedule phases, and settlement raid alerts.
//!
//! Pure deterministic Rust with zero `unsafe`, zero `.unwrap()`, zero `.expect()`,
//! and zero `std::time` dependencies. All outputs are canonically sorted so
//! repeated evaluations and permuted input slices produce identical results.

use crate::daily_jobs::{NpcSchedulePhase, SocietyWeather, WarAlert};
use crate::deepwell::DEEPWELL_OUTER_SIDE_SHAFTS;
use crate::ecology_ai::WildMonsterSpecies;
use serde::{Deserialize, Serialize};
use std::collections::{BTreeMap, BTreeSet};

/// Minimum normalized `lair_raid_pressure` that triggers [`WorldEventKind::WarbandRaidMarch`]
/// and escalates settlement alert recommendations to [`WarAlert::Raid`].
pub const RAID_MARCH_PRESSURE_THRESHOLD: f32 = 0.70;

/// Minimum `danger_tier` required to unlock [`WorldEventKind::ApexBeastTerritoryHunt`].
pub const APEX_HUNT_MIN_DANGER_TIER: u8 = 3;

/// Default duration in seconds spent in [`WorldEventLifecycleState::Spawning`].
pub const DEFAULT_SPAWNING_DURATION_S: f32 = 15.0;

/// Default duration in seconds spent in [`WorldEventLifecycleState::Resolving`].
pub const DEFAULT_RESOLVING_DURATION_S: f32 = 20.0;

/// Minimum active duration in seconds when converting a scheduled event into an active instance.
pub const MIN_ACTIVE_DURATION_S: f32 = 10.0;

/// Canonical open-world dynamic event families.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum WorldEventKind {
    CaravanAmbush,
    WarbandRaidMarch,
    CinderCultRitualSurge,
    SunkenBellMistProcession,
    SideWellDeepBreach,
    WayfarerMerchantBivouac,
    ApexBeastTerritoryHunt,
}

impl WorldEventKind {
    /// Complete ordered catalog of all 7 regional event kinds.
    pub const ALL: [Self; 7] = [
        Self::CaravanAmbush,
        Self::WarbandRaidMarch,
        Self::CinderCultRitualSurge,
        Self::SunkenBellMistProcession,
        Self::SideWellDeepBreach,
        Self::WayfarerMerchantBivouac,
        Self::ApexBeastTerritoryHunt,
    ];

    /// Canonical snake_case identifier used in event IDs, telemetry, and JSON payloads.
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::CaravanAmbush => "caravan_ambush",
            Self::WarbandRaidMarch => "warband_raid_march",
            Self::CinderCultRitualSurge => "cinder_cult_ritual_surge",
            Self::SunkenBellMistProcession => "sunken_bell_mist_procession",
            Self::SideWellDeepBreach => "side_well_deep_breach",
            Self::WayfarerMerchantBivouac => "wayfarer_merchant_bivouac",
            Self::ApexBeastTerritoryHunt => "apex_beast_territory_hunt",
        }
    }

    /// Returns `true` for peaceful non-hostile regional encounters.
    pub const fn is_peaceful(self) -> bool {
        matches!(self, Self::WayfarerMerchantBivouac)
    }
}

/// Active cooldown entry preventing a recently expired event kind from immediately respawning.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct EventKindCooldown {
    pub kind: WorldEventKind,
    pub remaining_s: f32,
}

/// Regional snapshot evaluated by [`schedule_regional_world_events`].
///
/// Reuses canonical enums from `crate::daily_jobs`. Because [`SocietyWeather`]
/// does not define ashfall or fog variants, those atmospheric overlays are passed
/// via `is_ashfall` and `is_foggy` (matching `crate::npc_social_group`).
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct RegionalEventContext {
    pub seed: u64,
    pub day_index: u32,
    pub phase: NpcSchedulePhase,
    pub weather: SocietyWeather,
    #[serde(default)]
    pub is_ashfall: bool,
    #[serde(default)]
    pub is_foggy: bool,
    pub sub_biome_id: String,
    pub danger_tier: u8,
    pub lair_raid_pressure: f32,
    #[serde(default)]
    pub nearby_settlement_id: Option<String>,
    #[serde(default)]
    pub active_event_ids: Vec<String>,
    #[serde(default)]
    pub cooldowns: Vec<EventKindCooldown>,
}

impl Default for RegionalEventContext {
    fn default() -> Self {
        Self {
            seed: 0,
            day_index: 0,
            phase: NpcSchedulePhase::Midday,
            weather: SocietyWeather::Clear,
            is_ashfall: false,
            is_foggy: false,
            sub_biome_id: "dawncrest_alluvial_farmland".to_string(),
            danger_tier: 1,
            lair_raid_pressure: 0.0,
            nearby_settlement_id: None,
            active_event_ids: Vec::new(),
            cooldowns: Vec::new(),
        }
    }
}

/// Deterministic specification for one newly scheduled regional world event.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct ScheduledWorldEvent {
    pub event_id: String,
    pub kind: WorldEventKind,
    pub sub_biome_id: String,
    pub recommended_war_alert: WarAlert,
    pub hostile_species_hint: Option<WildMonsterSpecies>,
    pub recommended_lair_tier: u8,
    pub landmark_anchor_hint: String,
    pub duration_s: f32,
    pub reward_tier: u8,
    pub spawn_budget: u8,
    pub cooldown_s: f32,
    pub priority_score: f32,
}

/// Result returned by [`schedule_regional_world_events`].
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct WorldEventScheduleDecision {
    pub scheduled: Vec<ScheduledWorldEvent>,
    pub normalized_sub_biome: String,
    pub active_count: usize,
    pub available_slots: usize,
    pub skipped_duplicate_count: usize,
    pub skipped_cooldown_count: usize,
    pub aggregate_war_alert: WarAlert,
}

/// Monotonic lifecycle phase for an active regional world event.
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum WorldEventLifecycleState {
    #[default]
    Spawning,
    Active,
    Resolving,
    Expired,
}

impl WorldEventLifecycleState {
    /// Canonical snake_case identifier.
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::Spawning => "spawning",
            Self::Active => "active",
            Self::Resolving => "resolving",
            Self::Expired => "expired",
        }
    }
}

/// Mutable-free snapshot of an in-flight event stepped by [`advance_world_event_lifecycle`].
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct ActiveWorldEvent {
    pub event_id: String,
    pub kind: WorldEventKind,
    pub state: WorldEventLifecycleState,
    pub recommended_war_alert: WarAlert,
    pub elapsed_s: f32,
    pub spawning_duration_s: f32,
    pub active_duration_s: f32,
    pub resolving_duration_s: f32,
    #[serde(default)]
    pub resolved_early: bool,
    #[serde(default)]
    pub cooldown_s: f32,
}

impl ActiveWorldEvent {
    /// Creates an [`ActiveWorldEvent`] starting in [`WorldEventLifecycleState::Spawning`]
    /// from a [`ScheduledWorldEvent`] decision.
    pub fn from_scheduled(event: &ScheduledWorldEvent) -> Self {
        let total = sanitize_positive(event.duration_s, 180.0);
        let spawning = DEFAULT_SPAWNING_DURATION_S.min(total * 0.25).max(1.0);
        let resolving = DEFAULT_RESOLVING_DURATION_S.min(total * 0.25).max(1.0);
        let active = (total - spawning - resolving).max(MIN_ACTIVE_DURATION_S);
        Self {
            event_id: event.event_id.clone(),
            kind: event.kind,
            state: WorldEventLifecycleState::Spawning,
            recommended_war_alert: event.recommended_war_alert,
            elapsed_s: 0.0,
            spawning_duration_s: round2(spawning),
            active_duration_s: round2(active),
            resolving_duration_s: round2(resolving),
            resolved_early: false,
            cooldown_s: round2(sanitize_non_negative(event.cooldown_s)),
        }
    }
}

/// Recorded state transition emitted during [`advance_world_event_lifecycle`].
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct WorldEventTransition {
    pub event_id: String,
    pub kind: WorldEventKind,
    pub from: WorldEventLifecycleState,
    pub to: WorldEventLifecycleState,
}

/// Cooldown emission produced when an active event reaches [`WorldEventLifecycleState::Expired`].
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct WorldEventCooldownRecord {
    pub event_id: String,
    pub kind: WorldEventKind,
    pub cooldown_s: f32,
}

/// Result returned by [`advance_world_event_lifecycle`].
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct WorldEventTickResult {
    pub events: Vec<ActiveWorldEvent>,
    pub transitions: Vec<WorldEventTransition>,
    pub expired_event_ids: Vec<String>,
    pub newly_started_cooldowns: Vec<WorldEventCooldownRecord>,
    pub settlement_war_alert: WarAlert,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
enum SubBiomeCategory {
    BirchSunlitGrove,
    AncientDensePinewood,
    MistfenWillowMire,
    HighlandWindsweptLarch,
    AlpineFrostRidge,
    CinderCharredThicket,
    CoastalSaltmarshHarbor,
    SteppeWindgrassPlateau,
    AmberCanyonBadlands,
    DawncrestAlluvialFarmland,
    UnderdarkMyceliumCavern,
    DeepwellSaltKarstDarkriver,
    Unknown,
}

impl SubBiomeCategory {
    fn from_normalized(id: &str) -> Self {
        match id {
            "birch_sunlit_grove" => Self::BirchSunlitGrove,
            "ancient_dense_pinewood" => Self::AncientDensePinewood,
            "mistfen_willow_mire" => Self::MistfenWillowMire,
            "highland_windswept_larch" => Self::HighlandWindsweptLarch,
            "alpine_frost_ridge" => Self::AlpineFrostRidge,
            "cinder_charred_thicket" => Self::CinderCharredThicket,
            "coastal_saltmarsh_harbor" => Self::CoastalSaltmarshHarbor,
            "steppe_windgrass_plateau" => Self::SteppeWindgrassPlateau,
            "amber_canyon_badlands" => Self::AmberCanyonBadlands,
            "dawncrest_alluvial_farmland" => Self::DawncrestAlluvialFarmland,
            "underdark_mycelium_cavern" => Self::UnderdarkMyceliumCavern,
            "deepwell_salt_karst_darkriver" => Self::DeepwellSaltKarstDarkriver,
            _ => Self::Unknown,
        }
    }

    const fn is_subterranean(self) -> bool {
        matches!(
            self,
            Self::UnderdarkMyceliumCavern | Self::DeepwellSaltKarstDarkriver
        )
    }

    const fn is_trade_corridor(self) -> bool {
        matches!(
            self,
            Self::DawncrestAlluvialFarmland
                | Self::SteppeWindgrassPlateau
                | Self::AmberCanyonBadlands
                | Self::BirchSunlitGrove
                | Self::CoastalSaltmarshHarbor
                | Self::AncientDensePinewood
        )
    }
}

/// Deterministically selects regional open-world events matching sub-biome,
/// weather (including `is_ashfall` and `is_foggy`), schedule phase, danger tier,
/// and lair raid pressure. Respects `max_concurrent`, deduplicates active event IDs
/// and active kind+sub-biome pairs, and honors active cooldown entries.
pub fn schedule_regional_world_events(
    ctx: &RegionalEventContext,
    max_concurrent: usize,
) -> WorldEventScheduleDecision {
    let normalized_sub_biome = normalize_sub_biome(&ctx.sub_biome_id);
    let biome = SubBiomeCategory::from_normalized(&normalized_sub_biome);
    let pressure = clamp01(ctx.lair_raid_pressure);
    let danger = ctx.danger_tier.clamp(1, 5);
    let settlement_norm = ctx
        .nearby_settlement_id
        .as_deref()
        .map(normalize_id)
        .filter(|s| !s.is_empty());

    let active_set: BTreeSet<String> = ctx
        .active_event_ids
        .iter()
        .map(|s| normalize_id(s))
        .filter(|s| !s.is_empty())
        .collect();
    let active_count = active_set.len();
    let available_slots = max_concurrent.saturating_sub(active_count);

    let active_cooldown_kinds: BTreeSet<WorldEventKind> = ctx
        .cooldowns
        .iter()
        .filter(|c| c.remaining_s.is_finite() && c.remaining_s > 0.0)
        .map(|c| c.kind)
        .collect();

    if available_slots == 0 {
        return WorldEventScheduleDecision {
            scheduled: Vec::new(),
            normalized_sub_biome,
            active_count,
            available_slots: 0,
            skipped_duplicate_count: 0,
            skipped_cooldown_count: 0,
            aggregate_war_alert: WarAlert::Peace,
        };
    }

    let base_hash = compute_region_hash(ctx.seed, ctx.day_index, ctx.phase, &normalized_sub_biome);
    let is_clear_day = ctx.weather == SocietyWeather::Clear
        && !ctx.is_ashfall
        && matches!(
            ctx.phase,
            NpcSchedulePhase::Dawn | NpcSchedulePhase::Morning | NpcSchedulePhase::Midday
        );
    let is_night_or_dusk = matches!(
        ctx.phase,
        NpcSchedulePhase::Evening | NpcSchedulePhase::Night
    );
    let is_inclement = ctx.is_ashfall
        || matches!(
            ctx.weather,
            SocietyWeather::Rain | SocietyWeather::Storm | SocietyWeather::Snow
        );

    let mut candidates: Vec<ScheduledWorldEvent> = Vec::new();

    for kind in WorldEventKind::ALL {
        let kind_hash = mix_u64(base_hash, kind.as_str().as_bytes());
        let jitter = hash_unit_f32(kind_hash) * 0.08;

        let raw_score = match kind {
            WorldEventKind::WarbandRaidMarch => {
                if pressure >= RAID_MARCH_PRESSURE_THRESHOLD {
                    Some(1.45 + (pressure - RAID_MARCH_PRESSURE_THRESHOLD) * 0.8 + jitter)
                } else {
                    None
                }
            }
            WorldEventKind::CinderCultRitualSurge => {
                if biome == SubBiomeCategory::CinderCharredThicket && ctx.is_ashfall {
                    Some(1.08 + if is_night_or_dusk { 0.08 } else { 0.0 } + jitter)
                } else if biome == SubBiomeCategory::CinderCharredThicket
                    && (is_night_or_dusk || ctx.weather == SocietyWeather::Storm)
                {
                    Some(0.76 + (danger as f32) * 0.04 + jitter)
                } else if ctx.is_ashfall && is_night_or_dusk && !biome.is_subterranean() {
                    Some(0.68 + (danger as f32) * 0.03 + jitter)
                } else {
                    None
                }
            }
            WorldEventKind::SunkenBellMistProcession => {
                if biome == SubBiomeCategory::MistfenWillowMire
                    && (ctx.phase == NpcSchedulePhase::Night || ctx.is_foggy)
                {
                    let overlap_bonus =
                        if ctx.phase == NpcSchedulePhase::Night && ctx.is_foggy {
                            0.08
                        } else {
                            0.0
                        };
                    Some(1.04 + overlap_bonus + jitter)
                } else if biome == SubBiomeCategory::MistfenWillowMire
                    && ctx.phase == NpcSchedulePhase::Evening
                    && ctx.weather == SocietyWeather::Rain
                {
                    Some(0.82 + jitter)
                } else if biome == SubBiomeCategory::CoastalSaltmarshHarbor
                    && ctx.phase == NpcSchedulePhase::Night
                    && ctx.is_foggy
                {
                    Some(0.74 + jitter)
                } else {
                    None
                }
            }
            WorldEventKind::SideWellDeepBreach => {
                if biome.is_subterranean() {
                    let tier_bonus = (danger as f32) * 0.04;
                    let phase_bonus = if is_night_or_dusk { 0.06 } else { 0.0 };
                    Some(0.98 + tier_bonus + phase_bonus + pressure * 0.15 + jitter)
                } else {
                    None
                }
            }
            WorldEventKind::ApexBeastTerritoryHunt => {
                if danger >= APEX_HUNT_MIN_DANGER_TIER {
                    let storm_bonus = if is_inclement || ctx.is_foggy {
                        0.06
                    } else {
                        0.0
                    };
                    let night_bonus = if ctx.phase == NpcSchedulePhase::Night {
                        0.05
                    } else {
                        0.0
                    };
                    Some(0.72 + ((danger - 2) as f32) * 0.10 + storm_bonus + night_bonus + jitter)
                } else {
                    None
                }
            }
            WorldEventKind::WayfarerMerchantBivouac => {
                if is_clear_day
                    && biome.is_trade_corridor()
                    && !ctx.is_foggy
                    && pressure < RAID_MARCH_PRESSURE_THRESHOLD
                {
                    let calm_bonus = if danger <= 1 {
                        0.18
                    } else if danger == 2 {
                        0.06
                    } else {
                        -0.06
                    };
                    let pressure_penalty = pressure * 0.28;
                    Some(0.78 + calm_bonus - pressure_penalty + jitter)
                } else {
                    None
                }
            }
            WorldEventKind::CaravanAmbush => {
                if biome.is_trade_corridor() && (is_clear_day || ctx.phase == NpcSchedulePhase::Evening)
                {
                    let pressure_bonus = pressure * 0.35;
                    let danger_bonus = if danger >= 2 { 0.12 } else { 0.0 };
                    let dusk_bonus = if ctx.phase == NpcSchedulePhase::Evening {
                        0.08
                    } else {
                        0.0
                    };
                    Some(0.70 + pressure_bonus + danger_bonus + dusk_bonus + jitter)
                } else if !biome.is_subterranean() && pressure >= 0.35 {
                    Some(0.54 + pressure * 0.22 + jitter)
                } else {
                    None
                }
            }
        };

        let Some(score) = raw_score else {
            continue;
        };

        let event = build_scheduled_event(
            kind,
            biome,
            &normalized_sub_biome,
            ctx.day_index,
            ctx.phase,
            danger,
            pressure,
            ctx.is_ashfall,
            settlement_norm.as_deref(),
            kind_hash,
            score,
        );
        candidates.push(event);
    }

    // Sort highest priority first, tie-breaking canonically by event_id.
    candidates.sort_by(|a, b| {
        b.priority_score
            .total_cmp(&a.priority_score)
            .then_with(|| a.event_id.cmp(&b.event_id))
    });

    let mut scheduled = Vec::new();
    let mut skipped_duplicate_count = 0usize;
    let mut skipped_cooldown_count = 0usize;

    for cand in candidates {
        if scheduled.len() >= available_slots {
            break;
        }
        if is_duplicate_active(&active_set, &cand) {
            skipped_duplicate_count += 1;
            continue;
        }
        if active_cooldown_kinds.contains(&cand.kind) {
            skipped_cooldown_count += 1;
            continue;
        }
        scheduled.push(cand);
    }

    let aggregate_war_alert = scheduled
        .iter()
        .map(|e| e.recommended_war_alert)
        .max()
        .unwrap_or(WarAlert::Peace);

    WorldEventScheduleDecision {
        scheduled,
        normalized_sub_biome,
        active_count,
        available_slots,
        skipped_duplicate_count,
        skipped_cooldown_count,
        aggregate_war_alert,
    }
}

/// Deterministically advances active world events across
/// `Spawning -> Active -> Resolving -> Expired`, recording transitions, newly
/// started cooldowns, expired IDs, and the aggregate `settlement_war_alert`.
///
/// Non-finite or negative `dt_s` values are sanitized to `0.0`. During
/// `Resolving`, `WarAlert::Raid` steps down to `WarAlert::Alert` so settlements
/// transition smoothly into post-raid watch before returning to `Peace` on expiry.
pub fn advance_world_event_lifecycle(
    events: &[ActiveWorldEvent],
    dt_s: f32,
) -> WorldEventTickResult {
    let dt = sanitize_non_negative(dt_s);

    // Deduplicate and sort canonically by event_id for permutation invariance.
    let mut by_id: BTreeMap<String, ActiveWorldEvent> = BTreeMap::new();
    for ev in events {
        let id = ev.event_id.trim();
        let key = if id.is_empty() {
            format!("evt:unnamed:{}", ev.kind.as_str())
        } else {
            id.to_string()
        };
        by_id.entry(key).or_insert_with(|| ev.clone());
    }

    let mut updated_events = Vec::with_capacity(by_id.len());
    let mut transitions = Vec::new();
    let mut expired_event_ids = Vec::new();
    let mut newly_started_cooldowns = Vec::new();
    let mut settlement_war_alert = WarAlert::Peace;

    for (canonical_id, mut ev) in by_id {
        ev.event_id = canonical_id;
        ev.spawning_duration_s = sanitize_non_negative(ev.spawning_duration_s);
        ev.active_duration_s = sanitize_non_negative(ev.active_duration_s);
        ev.resolving_duration_s = sanitize_non_negative(ev.resolving_duration_s);
        ev.elapsed_s = sanitize_non_negative(ev.elapsed_s);
        ev.cooldown_s = sanitize_non_negative(ev.cooldown_s);

        let t_active = ev.spawning_duration_s;
        let t_resolving = t_active + ev.active_duration_s;
        let t_expired = t_resolving + ev.resolving_duration_s;

        let started_expired = ev.state == WorldEventLifecycleState::Expired;
        ev.elapsed_s = round4(ev.elapsed_s + dt);

        if ev.resolved_early
            && matches!(
                ev.state,
                WorldEventLifecycleState::Spawning | WorldEventLifecycleState::Active
            )
        {
            let from = ev.state;
            ev.state = WorldEventLifecycleState::Resolving;
            if ev.elapsed_s < t_resolving {
                ev.elapsed_s = round4(t_resolving);
            }
            transitions.push(WorldEventTransition {
                event_id: ev.event_id.clone(),
                kind: ev.kind,
                from,
                to: WorldEventLifecycleState::Resolving,
            });
        }

        if ev.state == WorldEventLifecycleState::Spawning
            && ev.elapsed_s >= t_active
            && (dt > 0.0 || t_active > 0.0)
        {
            ev.state = WorldEventLifecycleState::Active;
            transitions.push(WorldEventTransition {
                event_id: ev.event_id.clone(),
                kind: ev.kind,
                from: WorldEventLifecycleState::Spawning,
                to: WorldEventLifecycleState::Active,
            });
        }

        if ev.state == WorldEventLifecycleState::Active
            && ev.elapsed_s >= t_resolving
            && (dt > 0.0 || t_resolving > 0.0)
        {
            ev.state = WorldEventLifecycleState::Resolving;
            transitions.push(WorldEventTransition {
                event_id: ev.event_id.clone(),
                kind: ev.kind,
                from: WorldEventLifecycleState::Active,
                to: WorldEventLifecycleState::Resolving,
            });
        }

        if ev.state == WorldEventLifecycleState::Resolving
            && ev.elapsed_s >= t_expired
            && (dt > 0.0 || t_expired > 0.0)
        {
            ev.state = WorldEventLifecycleState::Expired;
            transitions.push(WorldEventTransition {
                event_id: ev.event_id.clone(),
                kind: ev.kind,
                from: WorldEventLifecycleState::Resolving,
                to: WorldEventLifecycleState::Expired,
            });
        }

        match ev.state {
            WorldEventLifecycleState::Spawning | WorldEventLifecycleState::Active => {
                settlement_war_alert = settlement_war_alert.max(ev.recommended_war_alert);
            }
            WorldEventLifecycleState::Resolving => {
                let aftermath_alert = ev.recommended_war_alert.min(WarAlert::Alert);
                settlement_war_alert = settlement_war_alert.max(aftermath_alert);
            }
            WorldEventLifecycleState::Expired => {
                expired_event_ids.push(ev.event_id.clone());
                if !started_expired {
                    newly_started_cooldowns.push(WorldEventCooldownRecord {
                        event_id: ev.event_id.clone(),
                        kind: ev.kind,
                        cooldown_s: ev.cooldown_s,
                    });
                }
            }
        }

        updated_events.push(ev);
    }

    WorldEventTickResult {
        events: updated_events,
        transitions,
        expired_event_ids,
        newly_started_cooldowns,
        settlement_war_alert,
    }
}

#[allow(clippy::too_many_arguments)]
fn build_scheduled_event(
    kind: WorldEventKind,
    biome: SubBiomeCategory,
    normalized_sub_biome: &str,
    day_index: u32,
    phase: NpcSchedulePhase,
    danger_tier: u8,
    pressure: f32,
    is_ashfall: bool,
    settlement_id: Option<&str>,
    kind_hash: u64,
    priority_score: f32,
) -> ScheduledWorldEvent {
    let event_id = format!(
        "evt:{}:{}:d{:03}:{}:{:08x}",
        kind.as_str(),
        slugify_id(normalized_sub_biome),
        day_index,
        phase.as_str(),
        (kind_hash & 0xFFFF_FFFF) as u32
    );

    let recommended_war_alert = match kind {
        WorldEventKind::WayfarerMerchantBivouac => WarAlert::Peace,
        WorldEventKind::WarbandRaidMarch => WarAlert::Raid,
        WorldEventKind::CinderCultRitualSurge => {
            if danger_tier >= 3 && pressure >= 0.65 {
                WarAlert::Raid
            } else {
                WarAlert::Alert
            }
        }
        WorldEventKind::SideWellDeepBreach => {
            if pressure >= RAID_MARCH_PRESSURE_THRESHOLD || danger_tier >= 4 {
                WarAlert::Raid
            } else {
                WarAlert::Alert
            }
        }
        WorldEventKind::CaravanAmbush | WorldEventKind::ApexBeastTerritoryHunt => {
            if pressure >= RAID_MARCH_PRESSURE_THRESHOLD {
                WarAlert::Raid
            } else {
                WarAlert::Alert
            }
        }
        WorldEventKind::SunkenBellMistProcession => WarAlert::Alert,
    };

    let hostile_species_hint =
        select_species_hint(kind, biome, is_ashfall, kind_hash);

    let recommended_lair_tier = match kind {
        WorldEventKind::WayfarerMerchantBivouac => 0,
        WorldEventKind::WarbandRaidMarch => {
            if danger_tier >= 3 || pressure >= 0.88 {
                3
            } else {
                2
            }
        }
        WorldEventKind::ApexBeastTerritoryHunt => 3,
        WorldEventKind::SideWellDeepBreach => danger_tier.clamp(2, 3),
        WorldEventKind::CinderCultRitualSurge => {
            if is_ashfall && danger_tier >= 3 {
                3
            } else {
                danger_tier.clamp(1, 3)
            }
        }
        WorldEventKind::SunkenBellMistProcession | WorldEventKind::CaravanAmbush => {
            danger_tier.clamp(1, 3)
        }
    };

    let landmark_anchor_hint =
        select_landmark_anchor(kind, biome, settlement_id, kind_hash);

    let (duration_s, reward_tier, spawn_budget, cooldown_s) = match kind {
        WorldEventKind::WayfarerMerchantBivouac => (300.0, 1, 3, 420.0),
        WorldEventKind::CaravanAmbush => (
            180.0,
            recommended_lair_tier.max(1),
            3 + recommended_lair_tier,
            360.0,
        ),
        WorldEventKind::WarbandRaidMarch => (
            240.0,
            recommended_lair_tier.max(2),
            5 + recommended_lair_tier * 2,
            600.0,
        ),
        WorldEventKind::CinderCultRitualSurge => (
            210.0,
            recommended_lair_tier.max(2),
            4 + recommended_lair_tier,
            540.0,
        ),
        WorldEventKind::SunkenBellMistProcession => (
            220.0,
            recommended_lair_tier.max(1),
            4 + recommended_lair_tier,
            480.0,
        ),
        WorldEventKind::SideWellDeepBreach => (
            240.0,
            recommended_lair_tier.max(2),
            5 + recommended_lair_tier,
            540.0,
        ),
        WorldEventKind::ApexBeastTerritoryHunt => (
            300.0,
            if danger_tier >= 4 { 4 } else { 3 },
            1 + danger_tier.min(3),
            720.0,
        ),
    };

    ScheduledWorldEvent {
        event_id,
        kind,
        sub_biome_id: normalized_sub_biome.to_string(),
        recommended_war_alert,
        hostile_species_hint,
        recommended_lair_tier,
        landmark_anchor_hint,
        duration_s,
        reward_tier,
        spawn_budget,
        cooldown_s,
        priority_score: round4(priority_score),
    }
}

fn select_species_hint(
    kind: WorldEventKind,
    biome: SubBiomeCategory,
    is_ashfall: bool,
    hash: u64,
) -> Option<WildMonsterSpecies> {
    match kind {
        WorldEventKind::WayfarerMerchantBivouac => None,
        WorldEventKind::CinderCultRitualSurge => {
            if is_ashfall && (hash % 2 == 0) {
                Some(WildMonsterSpecies::FireElemental)
            } else {
                const POOL: [WildMonsterSpecies; 3] = [
                    WildMonsterSpecies::FireElemental,
                    WildMonsterSpecies::Skeleton,
                    WildMonsterSpecies::Dragonkin,
                ];
                Some(POOL[(hash as usize) % POOL.len()])
            }
        }
        WorldEventKind::SunkenBellMistProcession => {
            const POOL: [WildMonsterSpecies; 4] = [
                WildMonsterSpecies::Ghost,
                WildMonsterSpecies::Zombie,
                WildMonsterSpecies::Ghoul,
                WildMonsterSpecies::Lizardfolk,
            ];
            Some(POOL[(hash as usize) % POOL.len()])
        }
        WorldEventKind::CaravanAmbush => {
            const POOL: [WildMonsterSpecies; 4] = [
                WildMonsterSpecies::Bandit,
                WildMonsterSpecies::Wolf,
                WildMonsterSpecies::Goblin,
                WildMonsterSpecies::WildBoar,
            ];
            Some(POOL[(hash as usize) % POOL.len()])
        }
        WorldEventKind::SideWellDeepBreach => match biome {
            SubBiomeCategory::UnderdarkMyceliumCavern => {
                const POOL: [WildMonsterSpecies; 4] = [
                    WildMonsterSpecies::SilversilkSpider,
                    WildMonsterSpecies::CaveSpider,
                    WildMonsterSpecies::Antfolk,
                    WildMonsterSpecies::GiantBat,
                ];
                Some(POOL[(hash as usize) % POOL.len()])
            }
            SubBiomeCategory::DeepwellSaltKarstDarkriver => {
                const POOL: [WildMonsterSpecies; 4] = [
                    WildMonsterSpecies::Kobold,
                    WildMonsterSpecies::Slime,
                    WildMonsterSpecies::Skeleton,
                    WildMonsterSpecies::GiantRat,
                ];
                Some(POOL[(hash as usize) % POOL.len()])
            }
            _ => Some(WildMonsterSpecies::Kobold),
        },
        WorldEventKind::WarbandRaidMarch => match biome {
            SubBiomeCategory::AmberCanyonBadlands | SubBiomeCategory::SteppeWindgrassPlateau => {
                const POOL: [WildMonsterSpecies; 3] = [
                    WildMonsterSpecies::Orc,
                    WildMonsterSpecies::Bandit,
                    WildMonsterSpecies::Boarfolk,
                ];
                Some(POOL[(hash as usize) % POOL.len()])
            }
            SubBiomeCategory::AlpineFrostRidge | SubBiomeCategory::HighlandWindsweptLarch => {
                const POOL: [WildMonsterSpecies; 3] = [
                    WildMonsterSpecies::Orc,
                    WildMonsterSpecies::Troll,
                    WildMonsterSpecies::Goatman,
                ];
                Some(POOL[(hash as usize) % POOL.len()])
            }
            SubBiomeCategory::CinderCharredThicket => {
                const POOL: [WildMonsterSpecies; 3] = [
                    WildMonsterSpecies::Orc,
                    WildMonsterSpecies::Dragonkin,
                    WildMonsterSpecies::FireElemental,
                ];
                Some(POOL[(hash as usize) % POOL.len()])
            }
            SubBiomeCategory::MistfenWillowMire | SubBiomeCategory::CoastalSaltmarshHarbor => {
                const POOL: [WildMonsterSpecies; 3] = [
                    WildMonsterSpecies::Lizardfolk,
                    WildMonsterSpecies::Goblin,
                    WildMonsterSpecies::Bandit,
                ];
                Some(POOL[(hash as usize) % POOL.len()])
            }
            SubBiomeCategory::UnderdarkMyceliumCavern
            | SubBiomeCategory::DeepwellSaltKarstDarkriver => {
                const POOL: [WildMonsterSpecies; 3] = [
                    WildMonsterSpecies::Antfolk,
                    WildMonsterSpecies::Kobold,
                    WildMonsterSpecies::Skeleton,
                ];
                Some(POOL[(hash as usize) % POOL.len()])
            }
            _ => {
                const POOL: [WildMonsterSpecies; 4] = [
                    WildMonsterSpecies::Goblin,
                    WildMonsterSpecies::Orc,
                    WildMonsterSpecies::Bandit,
                    WildMonsterSpecies::Kobold,
                ];
                Some(POOL[(hash as usize) % POOL.len()])
            }
        },
        WorldEventKind::ApexBeastTerritoryHunt => match biome {
            SubBiomeCategory::AlpineFrostRidge => {
                const POOL: [WildMonsterSpecies; 3] = [
                    WildMonsterSpecies::SnowLeopard,
                    WildMonsterSpecies::IceElemental,
                    WildMonsterSpecies::Griffin,
                ];
                Some(POOL[(hash as usize) % POOL.len()])
            }
            SubBiomeCategory::HighlandWindsweptLarch => {
                const POOL: [WildMonsterSpecies; 3] = [
                    WildMonsterSpecies::Griffin,
                    WildMonsterSpecies::Bear,
                    WildMonsterSpecies::Harpy,
                ];
                Some(POOL[(hash as usize) % POOL.len()])
            }
            SubBiomeCategory::CinderCharredThicket => {
                const POOL: [WildMonsterSpecies; 3] = [
                    WildMonsterSpecies::Dragonkin,
                    WildMonsterSpecies::FireElemental,
                    WildMonsterSpecies::Troll,
                ];
                Some(POOL[(hash as usize) % POOL.len()])
            }
            SubBiomeCategory::MistfenWillowMire => {
                const POOL: [WildMonsterSpecies; 3] = [
                    WildMonsterSpecies::Troll,
                    WildMonsterSpecies::Vampire,
                    WildMonsterSpecies::ManEatingPlant,
                ];
                Some(POOL[(hash as usize) % POOL.len()])
            }
            SubBiomeCategory::BirchSunlitGrove | SubBiomeCategory::AncientDensePinewood => {
                const POOL: [WildMonsterSpecies; 3] = [
                    WildMonsterSpecies::Treant,
                    WildMonsterSpecies::Werewolf,
                    WildMonsterSpecies::Bear,
                ];
                Some(POOL[(hash as usize) % POOL.len()])
            }
            SubBiomeCategory::AmberCanyonBadlands | SubBiomeCategory::SteppeWindgrassPlateau => {
                const POOL: [WildMonsterSpecies; 3] = [
                    WildMonsterSpecies::Griffin,
                    WildMonsterSpecies::Ogre,
                    WildMonsterSpecies::Dragonkin,
                ];
                Some(POOL[(hash as usize) % POOL.len()])
            }
            SubBiomeCategory::CoastalSaltmarshHarbor => {
                const POOL: [WildMonsterSpecies; 3] = [
                    WildMonsterSpecies::Harpy,
                    WildMonsterSpecies::Troll,
                    WildMonsterSpecies::WindSprite,
                ];
                Some(POOL[(hash as usize) % POOL.len()])
            }
            SubBiomeCategory::DawncrestAlluvialFarmland => {
                const POOL: [WildMonsterSpecies; 3] = [
                    WildMonsterSpecies::Werewolf,
                    WildMonsterSpecies::Bear,
                    WildMonsterSpecies::Ogre,
                ];
                Some(POOL[(hash as usize) % POOL.len()])
            }
            SubBiomeCategory::UnderdarkMyceliumCavern => {
                const POOL: [WildMonsterSpecies; 3] = [
                    WildMonsterSpecies::SilversilkSpider,
                    WildMonsterSpecies::Vampire,
                    WildMonsterSpecies::Dragonkin,
                ];
                Some(POOL[(hash as usize) % POOL.len()])
            }
            SubBiomeCategory::DeepwellSaltKarstDarkriver => {
                const POOL: [WildMonsterSpecies; 3] = [
                    WildMonsterSpecies::Troll,
                    WildMonsterSpecies::Dragonkin,
                    WildMonsterSpecies::Ogre,
                ];
                Some(POOL[(hash as usize) % POOL.len()])
            }
            SubBiomeCategory::Unknown => {
                const POOL: [WildMonsterSpecies; 3] = [
                    WildMonsterSpecies::Bear,
                    WildMonsterSpecies::Ogre,
                    WildMonsterSpecies::Troll,
                ];
                Some(POOL[(hash as usize) % POOL.len()])
            }
        },
    }
}

fn select_landmark_anchor(
    kind: WorldEventKind,
    biome: SubBiomeCategory,
    settlement_id: Option<&str>,
    hash: u64,
) -> String {
    match kind {
        WorldEventKind::WarbandRaidMarch => match settlement_id {
            Some(s) => format!("{s}_outer_gate"),
            None => "frontier_warband_corridor".to_string(),
        },
        WorldEventKind::CinderCultRitualSurge => {
            if hash % 2 == 0 {
                "labyrinth_12_cindercrown_volcanic_mana_abyss".to_string()
            } else {
                "geo_cinder_obsidian_fumarole_spire".to_string()
            }
        }
        WorldEventKind::SunkenBellMistProcession => match biome {
            SubBiomeCategory::CoastalSaltmarshHarbor => {
                "labyrinth_04_greysail_sea_cave_smuggler_shaft".to_string()
            }
            _ => "labyrinth_03_sunken_bell_black_marsh_aqueduct".to_string(),
        },
        WorldEventKind::SideWellDeepBreach => {
            let idx = (hash as usize) % DEEPWELL_OUTER_SIDE_SHAFTS.len();
            match biome {
                SubBiomeCategory::DeepwellSaltKarstDarkriver => {
                    const KARST_SHAFTS: [&str; 4] = [
                        "labyrinth_07_dwarven_geothermal_fissure",
                        "labyrinth_13_saltflat_karst_swallowhole",
                        "labyrinth_14_rimepeak_glacier_fumarole_well",
                        "labyrinth_04_greysail_sea_cave_smuggler_shaft",
                    ];
                    let picked = KARST_SHAFTS[(hash as usize) % KARST_SHAFTS.len()];
                    if DEEPWELL_OUTER_SIDE_SHAFTS
                        .iter()
                        .any(|(shaft_id, _)| *shaft_id == picked)
                    {
                        picked.to_string()
                    } else {
                        DEEPWELL_OUTER_SIDE_SHAFTS[idx].0.to_string()
                    }
                }
                _ => {
                    const CAVERN_SHAFTS: [&str; 4] = [
                        "labyrinth_02_emerald_giant_root_cavern",
                        "labyrinth_05_mistfen_geothermal_glass_sinkhole",
                        "labyrinth_01_old_capital_sunken_necropolis",
                        "labyrinth_10_ravencrown_sealed_bronze_catacomb",
                    ];
                    let picked = CAVERN_SHAFTS[(hash as usize) % CAVERN_SHAFTS.len()];
                    if DEEPWELL_OUTER_SIDE_SHAFTS
                        .iter()
                        .any(|(shaft_id, _)| *shaft_id == picked)
                    {
                        picked.to_string()
                    } else {
                        DEEPWELL_OUTER_SIDE_SHAFTS[idx].0.to_string()
                    }
                }
            }
        }
        WorldEventKind::WayfarerMerchantBivouac => match settlement_id {
            Some(s) => format!("{s}_road_bivouac"),
            None => match biome {
                SubBiomeCategory::SteppeWindgrassPlateau => "north_pass_waystation".to_string(),
                SubBiomeCategory::AmberCanyonBadlands => "copper_crest_outpost".to_string(),
                SubBiomeCategory::CoastalSaltmarshHarbor => "harbor_quay_bivouac".to_string(),
                SubBiomeCategory::BirchSunlitGrove | SubBiomeCategory::AncientDensePinewood => {
                    "east_forest_clearing".to_string()
                }
                _ => "grain_road_camp".to_string(),
            },
        },
        WorldEventKind::CaravanAmbush => match settlement_id {
            Some(s) => format!("{s}_approach_road"),
            None => match biome {
                SubBiomeCategory::SteppeWindgrassPlateau => "north_pass_ridge_bend".to_string(),
                SubBiomeCategory::AmberCanyonBadlands => "copper_crest_defiles".to_string(),
                SubBiomeCategory::CoastalSaltmarshHarbor => "west_trade_marsh_turn".to_string(),
                SubBiomeCategory::BirchSunlitGrove | SubBiomeCategory::AncientDensePinewood => {
                    "east_forest_fork".to_string()
                }
                _ => "grain_road_bridge".to_string(),
            },
        },
        WorldEventKind::ApexBeastTerritoryHunt => match biome {
            SubBiomeCategory::AlpineFrostRidge => "frostspine_apex_crag".to_string(),
            SubBiomeCategory::HighlandWindsweptLarch => "white_horn_wind_roost".to_string(),
            SubBiomeCategory::CinderCharredThicket => "cindercrown_wyrm_roost".to_string(),
            SubBiomeCategory::MistfenWillowMire => "mistfen_drowned_sanctum".to_string(),
            SubBiomeCategory::BirchSunlitGrove | SubBiomeCategory::AncientDensePinewood => {
                "silverwoods_elder_hollow".to_string()
            }
            SubBiomeCategory::AmberCanyonBadlands | SubBiomeCategory::SteppeWindgrassPlateau => {
                "red_mesa_eyrie".to_string()
            }
            SubBiomeCategory::CoastalSaltmarshHarbor => "greysail_cliff_aerie".to_string(),
            SubBiomeCategory::DawncrestAlluvialFarmland => "dawnwater_river_den".to_string(),
            SubBiomeCategory::UnderdarkMyceliumCavern
            | SubBiomeCategory::DeepwellSaltKarstDarkriver => "deepwell_apex_basin".to_string(),
            SubBiomeCategory::Unknown => "frontier_apex_den".to_string(),
        },
    }
}

fn is_duplicate_active(active_set: &BTreeSet<String>, cand: &ScheduledWorldEvent) -> bool {
    let cand_id = cand.event_id.to_ascii_lowercase();
    if active_set.contains(&cand_id) {
        return true;
    }
    let kind_str = cand.kind.as_str();
    let kind_biome_prefix = format!("evt:{kind_str}:{}:", slugify_id(&cand.sub_biome_id));
    active_set
        .iter()
        .any(|id| id == kind_str || id.starts_with(&kind_biome_prefix))
}

fn normalize_sub_biome(raw: &str) -> String {
    let norm = normalize_id(raw);
    if norm.is_empty() {
        "unknown".to_string()
    } else {
        norm
    }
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

fn compute_region_hash(
    seed: u64,
    day_index: u32,
    phase: NpcSchedulePhase,
    sub_biome_id: &str,
) -> u64 {
    let mut h: u64 = 0xCBF2_9CE4_8422_2325;
    h = fnv1a_update(h, &seed.to_le_bytes());
    h = fnv1a_update(h, &day_index.to_le_bytes());
    h = fnv1a_update(h, phase.as_str().as_bytes());
    h = fnv1a_update(h, &[0xFF]);
    h = fnv1a_update(h, sub_biome_id.as_bytes());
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
    if value.is_finite() {
        value.clamp(0.0, 1.0)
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
