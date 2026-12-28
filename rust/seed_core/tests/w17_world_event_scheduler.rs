//! Wave 17 deterministic integration tests for the regional open-world event
//! and encounter scheduler (`seed_core::world_event_scheduler`).

use seed_core::daily_jobs::{NpcSchedulePhase, SocietyWeather, WarAlert};
use seed_core::deepwell::DEEPWELL_OUTER_SIDE_SHAFTS;
use seed_core::ecology_ai::WildMonsterSpecies;
use seed_core::world_event_scheduler::{
    advance_world_event_lifecycle, schedule_regional_world_events, ActiveWorldEvent,
    EventKindCooldown, RegionalEventContext, WorldEventKind, WorldEventLifecycleState,
    APEX_HUNT_MIN_DANGER_TIER, RAID_MARCH_PRESSURE_THRESHOLD,
};
use std::collections::BTreeSet;

fn base_ctx(sub_biome_id: &str) -> RegionalEventContext {
    RegionalEventContext {
        seed: 2026_1227,
        day_index: 4,
        phase: NpcSchedulePhase::Midday,
        weather: SocietyWeather::Clear,
        is_ashfall: false,
        is_foggy: false,
        sub_biome_id: sub_biome_id.to_string(),
        danger_tier: 1,
        lair_raid_pressure: 0.0,
        nearby_settlement_id: Some("town_caravan_crossing".to_string()),
        active_event_ids: Vec::new(),
        cooldowns: Vec::new(),
    }
}

#[test]
fn all_seven_event_kinds_trigger_across_canonical_contexts() {
    let mut seen_kinds = BTreeSet::new();

    // 1. CinderCultRitualSurge: cinder_charred_thicket + ashfall.
    let mut cinder_ctx = base_ctx("cinder_charred_thicket");
    cinder_ctx.is_ashfall = true;
    cinder_ctx.danger_tier = 2;
    let cinder_res = schedule_regional_world_events(&cinder_ctx, 2);
    assert!(!cinder_res.scheduled.is_empty());
    assert_eq!(
        cinder_res.scheduled[0].kind,
        WorldEventKind::CinderCultRitualSurge
    );
    assert_eq!(cinder_res.scheduled[0].recommended_war_alert, WarAlert::Alert);
    assert!(cinder_res.scheduled[0].hostile_species_hint.is_some());
    seen_kinds.insert(cinder_res.scheduled[0].kind);

    // 2. SunkenBellMistProcession: mistfen_willow_mire + Night and + Foggy.
    let mut mire_night = base_ctx("mistfen_willow_mire");
    mire_night.phase = NpcSchedulePhase::Night;
    mire_night.nearby_settlement_id = Some("town_mistfen".to_string());
    let mire_night_res = schedule_regional_world_events(&mire_night, 2);
    assert!(!mire_night_res.scheduled.is_empty());
    assert_eq!(
        mire_night_res.scheduled[0].kind,
        WorldEventKind::SunkenBellMistProcession
    );
    assert_eq!(
        mire_night_res.scheduled[0].landmark_anchor_hint,
        "labyrinth_03_sunken_bell_black_marsh_aqueduct"
    );
    seen_kinds.insert(mire_night_res.scheduled[0].kind);

    let mut mire_fog = base_ctx("mistfen_willow_mire");
    mire_fog.phase = NpcSchedulePhase::Morning;
    mire_fog.is_foggy = true;
    let mire_fog_res = schedule_regional_world_events(&mire_fog, 1);
    assert_eq!(mire_fog_res.scheduled.len(), 1);
    assert_eq!(
        mire_fog_res.scheduled[0].kind,
        WorldEventKind::SunkenBellMistProcession
    );

    // 3. WarbandRaidMarch: high lair_raid_pressure >= 0.70 escalates to WarAlert::Raid.
    let mut raid_ctx = base_ctx("steppe_windgrass_plateau");
    raid_ctx.lair_raid_pressure = RAID_MARCH_PRESSURE_THRESHOLD;
    raid_ctx.danger_tier = 3;
    raid_ctx.nearby_settlement_id = Some("town_steppe".to_string());
    let raid_res = schedule_regional_world_events(&raid_ctx, 1);
    assert_eq!(raid_res.scheduled.len(), 1);
    assert_eq!(raid_res.scheduled[0].kind, WorldEventKind::WarbandRaidMarch);
    assert_eq!(raid_res.scheduled[0].recommended_war_alert, WarAlert::Raid);
    assert_eq!(raid_res.aggregate_war_alert, WarAlert::Raid);
    assert_eq!(
        raid_res.scheduled[0].landmark_anchor_hint,
        "town_steppe_outer_gate"
    );
    assert!(raid_res.scheduled[0].recommended_lair_tier >= 2);
    seen_kinds.insert(raid_res.scheduled[0].kind);

    // Also verify raid escalation beats night ashfall ritual at pressure threshold.
    let mut cinder_raid = cinder_ctx.clone();
    cinder_raid.phase = NpcSchedulePhase::Night;
    cinder_raid.lair_raid_pressure = RAID_MARCH_PRESSURE_THRESHOLD;
    let cinder_raid_res = schedule_regional_world_events(&cinder_raid, 1);
    assert_eq!(
        cinder_raid_res.scheduled[0].kind,
        WorldEventKind::WarbandRaidMarch
    );
    assert_eq!(cinder_raid_res.aggregate_war_alert, WarAlert::Raid);

    // 4. SideWellDeepBreach: both subterranean sub-biomes reference real Deepwell shafts.
    for sub in ["underdark_mycelium_cavern", "deepwell_salt_karst_darkriver"] {
        let mut deep_ctx = base_ctx(sub);
        deep_ctx.danger_tier = 2;
        deep_ctx.phase = NpcSchedulePhase::Night;
        let deep_res = schedule_regional_world_events(&deep_ctx, 2);
        assert!(!deep_res.scheduled.is_empty());
        let ev = &deep_res.scheduled[0];
        assert_eq!(ev.kind, WorldEventKind::SideWellDeepBreach);
        assert!(
            DEEPWELL_OUTER_SIDE_SHAFTS
                .iter()
                .any(|(shaft_id, _)| *shaft_id == ev.landmark_anchor_hint),
            "unexpected shaft anchor: {}",
            ev.landmark_anchor_hint
        );
        seen_kinds.insert(ev.kind);
    }

    // 5. WayfarerMerchantBivouac: clear daytime meadow/steppe/desert corridor at low pressure.
    for sub in [
        "dawncrest_alluvial_farmland",
        "steppe_windgrass_plateau",
        "amber_canyon_badlands",
    ] {
        let mut peace_ctx = base_ctx(sub);
        peace_ctx.danger_tier = 1;
        peace_ctx.lair_raid_pressure = 0.0;
        let peace_res = schedule_regional_world_events(&peace_ctx, 2);
        assert!(
            peace_res
                .scheduled
                .iter()
                .any(|e| e.kind == WorldEventKind::WayfarerMerchantBivouac),
            "expected WayfarerMerchantBivouac in {sub}"
        );
        let bivouac = peace_res
            .scheduled
            .iter()
            .find(|e| e.kind == WorldEventKind::WayfarerMerchantBivouac);
        assert!(bivouac.is_some());
        if let Some(ev) = bivouac {
            assert_eq!(ev.recommended_war_alert, WarAlert::Peace);
            assert_eq!(ev.hostile_species_hint, None);
            assert_eq!(ev.recommended_lair_tier, 0);
            assert!(ev.kind.is_peaceful());
            seen_kinds.insert(ev.kind);
        }
    }

    // 6. CaravanAmbush: trade corridor with moderate pressure or danger tier 2.
    let mut ambush_ctx = base_ctx("amber_canyon_badlands");
    ambush_ctx.danger_tier = 2;
    ambush_ctx.lair_raid_pressure = 0.45;
    ambush_ctx.phase = NpcSchedulePhase::Evening;
    let ambush_res = schedule_regional_world_events(&ambush_ctx, 2);
    assert!(!ambush_res.scheduled.is_empty());
    assert_eq!(ambush_res.scheduled[0].kind, WorldEventKind::CaravanAmbush);
    assert_eq!(ambush_res.scheduled[0].recommended_war_alert, WarAlert::Alert);
    assert!(ambush_res.scheduled[0].hostile_species_hint.is_some());
    seen_kinds.insert(ambush_res.scheduled[0].kind);

    // 7. ApexBeastTerritoryHunt: unlocked only at danger_tier >= 3.
    let mut apex_blocked = base_ctx("alpine_frost_ridge");
    apex_blocked.danger_tier = APEX_HUNT_MIN_DANGER_TIER - 1;
    apex_blocked.weather = SocietyWeather::Snow;
    let blocked_res = schedule_regional_world_events(&apex_blocked, 4);
    assert!(
        blocked_res
            .scheduled
            .iter()
            .all(|e| e.kind != WorldEventKind::ApexBeastTerritoryHunt)
    );

    let mut apex_ctx = base_ctx("alpine_frost_ridge");
    apex_ctx.danger_tier = APEX_HUNT_MIN_DANGER_TIER;
    apex_ctx.weather = SocietyWeather::Snow;
    apex_ctx.phase = NpcSchedulePhase::Night;
    let apex_res = schedule_regional_world_events(&apex_ctx, 2);
    assert!(!apex_res.scheduled.is_empty());
    assert_eq!(
        apex_res.scheduled[0].kind,
        WorldEventKind::ApexBeastTerritoryHunt
    );
    assert_eq!(apex_res.scheduled[0].recommended_lair_tier, 3);
    assert!(matches!(
        apex_res.scheduled[0].hostile_species_hint,
        Some(
            WildMonsterSpecies::SnowLeopard
                | WildMonsterSpecies::IceElemental
                | WildMonsterSpecies::Griffin
        )
    ));
    seen_kinds.insert(apex_res.scheduled[0].kind);

    assert_eq!(seen_kinds.len(), WorldEventKind::ALL.len());
}

#[test]
fn concurrency_cap_deduplication_and_cooldowns_are_enforced() {
    let mut ctx = base_ctx("cinder_charred_thicket");
    ctx.is_ashfall = true;
    ctx.danger_tier = 3;
    ctx.lair_raid_pressure = 0.85;

    // Zero concurrency cap schedules nothing.
    let zero_res = schedule_regional_world_events(&ctx, 0);
    assert!(zero_res.scheduled.is_empty());
    assert_eq!(zero_res.available_slots, 0);

    // First call schedules Raid March + Cinder Cult Ritual Surge.
    let full = schedule_regional_world_events(&ctx, 2);
    assert_eq!(full.scheduled.len(), 2);
    assert_eq!(full.scheduled[0].kind, WorldEventKind::WarbandRaidMarch);
    assert_eq!(full.scheduled[1].kind, WorldEventKind::CinderCultRitualSurge);

    // Already at capacity with two active IDs -> schedules zero new events.
    ctx.active_event_ids = full.scheduled.iter().map(|e| e.event_id.clone()).collect();
    let capped = schedule_regional_world_events(&ctx, 2);
    assert_eq!(capped.active_count, 2);
    assert_eq!(capped.available_slots, 0);
    assert!(capped.scheduled.is_empty());

    // One slot occupied by exact Raid March ID -> deduplicated, fills slot with Ritual Surge.
    ctx.active_event_ids = vec![full.scheduled[0].event_id.clone()];
    let dedup = schedule_regional_world_events(&ctx, 2);
    assert_eq!(dedup.available_slots, 1);
    assert_eq!(dedup.skipped_duplicate_count, 1);
    assert_eq!(dedup.scheduled.len(), 1);
    assert_eq!(dedup.scheduled[0].kind, WorldEventKind::CinderCultRitualSurge);

    // Kind-name cooldown suppresses CinderCultRitualSurge and falls through to ApexBeastTerritoryHunt.
    ctx.cooldowns = vec![EventKindCooldown {
        kind: WorldEventKind::CinderCultRitualSurge,
        remaining_s: 120.0,
    }];
    let cd = schedule_regional_world_events(&ctx, 2);
    assert_eq!(cd.skipped_duplicate_count, 1);
    assert_eq!(cd.skipped_cooldown_count, 1);
    assert_eq!(cd.scheduled.len(), 1);
    assert_eq!(
        cd.scheduled[0].kind,
        WorldEventKind::ApexBeastTerritoryHunt
    );

    // Expired cooldown (0.0s or NaN) does not suppress.
    ctx.cooldowns = vec![
        EventKindCooldown {
            kind: WorldEventKind::CinderCultRitualSurge,
            remaining_s: 0.0,
        },
        EventKindCooldown {
            kind: WorldEventKind::ApexBeastTerritoryHunt,
            remaining_s: f32::NAN,
        },
    ];
    let cd_cleared = schedule_regional_world_events(&ctx, 2);
    assert_eq!(cd_cleared.skipped_cooldown_count, 0);
    assert_eq!(
        cd_cleared.scheduled[0].kind,
        WorldEventKind::CinderCultRitualSurge
    );
}

#[test]
fn lifecycle_transitions_and_settlement_war_alert_step_deterministically() {
    let mut raid_ctx = base_ctx("steppe_windgrass_plateau");
    raid_ctx.lair_raid_pressure = 0.80;
    raid_ctx.danger_tier = 3;
    let raid_sched = schedule_regional_world_events(&raid_ctx, 1);
    let mut raid_ev = ActiveWorldEvent::from_scheduled(&raid_sched.scheduled[0]);
    assert_eq!(raid_ev.state, WorldEventLifecycleState::Spawning);

    // Advance into Spawning (still < spawning_duration_s).
    let t0 = advance_world_event_lifecycle(&[raid_ev.clone()], 5.0);
    assert_eq!(t0.events[0].state, WorldEventLifecycleState::Spawning);
    assert!(t0.transitions.is_empty());
    assert_eq!(t0.settlement_war_alert, WarAlert::Raid);

    // Cross Spawning -> Active.
    let t1 = advance_world_event_lifecycle(&t0.events, 12.0);
    assert_eq!(t1.events[0].state, WorldEventLifecycleState::Active);
    assert_eq!(t1.transitions.len(), 1);
    assert_eq!(t1.transitions[0].from, WorldEventLifecycleState::Spawning);
    assert_eq!(t1.transitions[0].to, WorldEventLifecycleState::Active);
    assert_eq!(t1.settlement_war_alert, WarAlert::Raid);

    // Cross Active -> Resolving (Raid steps down to Alert during aftermath).
    let remain_to_resolving =
        t1.events[0].spawning_duration_s + t1.events[0].active_duration_s - t1.events[0].elapsed_s;
    let t2 = advance_world_event_lifecycle(&t1.events, remain_to_resolving + 1.0);
    assert_eq!(t2.events[0].state, WorldEventLifecycleState::Resolving);
    assert_eq!(t2.transitions.len(), 1);
    assert_eq!(t2.transitions[0].from, WorldEventLifecycleState::Active);
    assert_eq!(t2.transitions[0].to, WorldEventLifecycleState::Resolving);
    assert_eq!(t2.settlement_war_alert, WarAlert::Alert);

    // Cross Resolving -> Expired (emits cooldown once, returns settlement to Peace).
    let t3 = advance_world_event_lifecycle(&t2.events, t2.events[0].resolving_duration_s + 5.0);
    assert_eq!(t3.events[0].state, WorldEventLifecycleState::Expired);
    assert_eq!(t3.expired_event_ids, vec![raid_ev.event_id.clone()]);
    assert_eq!(t3.newly_started_cooldowns.len(), 1);
    assert_eq!(t3.newly_started_cooldowns[0].kind, WorldEventKind::WarbandRaidMarch);
    assert_eq!(t3.settlement_war_alert, WarAlert::Peace);

    // Subsequent ticks on already-expired event do not re-emit cooldowns.
    let t4 = advance_world_event_lifecycle(&t3.events, 30.0);
    assert!(t4.transitions.is_empty());
    assert!(t4.newly_started_cooldowns.is_empty());
    assert_eq!(t4.settlement_war_alert, WarAlert::Peace);

    // Early resolution jumps cleanly into Resolving without losing cooldown on expiry.
    raid_ev.resolved_early = true;
    let early = advance_world_event_lifecycle(&[raid_ev], 0.0);
    assert_eq!(early.events[0].state, WorldEventLifecycleState::Resolving);
    assert_eq!(early.settlement_war_alert, WarAlert::Alert);
    let multi_jump = advance_world_event_lifecycle(
        &[ActiveWorldEvent::from_scheduled(&raid_sched.scheduled[0])],
        10_000.0,
    );
    assert_eq!(multi_jump.events[0].state, WorldEventLifecycleState::Expired);
    assert_eq!(multi_jump.transitions.len(), 3);
    assert_eq!(multi_jump.newly_started_cooldowns.len(), 1);
}

#[test]
fn strict_determinism_and_nan_empty_edge_safety() {
    let all_sub_biomes = [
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

    // Repeated calls across all 12 canonical sub-biomes are byte-identical.
    for sub in all_sub_biomes {
        let mut ctx = base_ctx(sub);
        ctx.danger_tier = 3;
        ctx.lair_raid_pressure = 0.55;
        let a = schedule_regional_world_events(&ctx, 4);
        let b = schedule_regional_world_events(&ctx, 4);
        assert_eq!(a, b, "non-deterministic schedule for {sub}");
        for ev in &a.scheduled {
            assert!(ev.priority_score.is_finite());
            assert!(ev.duration_s.is_finite() && ev.duration_s > 0.0);
            assert!(ev.cooldown_s.is_finite() && ev.cooldown_s >= 0.0);
            assert!(!ev.landmark_anchor_hint.is_empty());
        }
    }

    // NaN, Inf, negative pressure, empty biome/settlement, and whitespace IDs never panic.
    let nasty = RegionalEventContext {
        seed: 99,
        day_index: u32::MAX,
        phase: NpcSchedulePhase::Dawn,
        weather: SocietyWeather::Storm,
        is_ashfall: true,
        is_foggy: true,
        sub_biome_id: "   ".to_string(),
        danger_tier: 0,
        lair_raid_pressure: f32::NAN,
        nearby_settlement_id: Some("   ".to_string()),
        active_event_ids: vec!["".to_string(), "   ".to_string()],
        cooldowns: vec![EventKindCooldown {
            kind: WorldEventKind::CaravanAmbush,
            remaining_s: f32::INFINITY,
        }],
    };
    let nasty_res = schedule_regional_world_events(&nasty, 5);
    assert_eq!(nasty_res.normalized_sub_biome, "unknown");
    assert_eq!(nasty_res.active_count, 0);
    for ev in &nasty_res.scheduled {
        assert!(ev.priority_score.is_finite());
        assert_ne!(ev.kind, WorldEventKind::WarbandRaidMarch);
    }

    let neg_pressure = RegionalEventContext {
        lair_raid_pressure: f32::NEG_INFINITY,
        sub_biome_id: "Dawncrest_Alluvial_Farmland".to_string(),
        ..base_ctx("dawncrest_alluvial_farmland")
    };
    let neg_res = schedule_regional_world_events(&neg_pressure, 3);
    assert_eq!(neg_res.normalized_sub_biome, "dawncrest_alluvial_farmland");
    assert!(
        neg_res
            .scheduled
            .iter()
            .all(|e| e.kind != WorldEventKind::WarbandRaidMarch)
    );

    // Lifecycle edge cases: NaN, negative, and +Inf dt_s, plus NaN fields & permuted inputs.
    let ev_a = ActiveWorldEvent {
        event_id: "evt:b".to_string(),
        kind: WorldEventKind::CaravanAmbush,
        state: WorldEventLifecycleState::Spawning,
        recommended_war_alert: WarAlert::Alert,
        elapsed_s: f32::NAN,
        spawning_duration_s: 10.0,
        active_duration_s: 20.0,
        resolving_duration_s: 5.0,
        resolved_early: false,
        cooldown_s: f32::NAN,
    };
    let ev_b = ActiveWorldEvent {
        event_id: "evt:a".to_string(),
        kind: WorldEventKind::WayfarerMerchantBivouac,
        state: WorldEventLifecycleState::Spawning,
        recommended_war_alert: WarAlert::Peace,
        elapsed_s: -3.0,
        spawning_duration_s: 10.0,
        active_duration_s: 20.0,
        resolving_duration_s: 5.0,
        resolved_early: false,
        cooldown_s: 100.0,
    };

    let nan_tick = advance_world_event_lifecycle(&[ev_a.clone(), ev_b.clone()], f32::NAN);
    let perm_tick = advance_world_event_lifecycle(&[ev_b, ev_a], -12.0);
    assert_eq!(nan_tick, perm_tick);
    assert_eq!(nan_tick.events[0].event_id, "evt:a");
    assert_eq!(nan_tick.events[0].elapsed_s, 0.0);
    assert_eq!(nan_tick.events[1].elapsed_s, 0.0);
    assert_eq!(nan_tick.events[1].cooldown_s, 0.0);
    assert!(nan_tick.transitions.is_empty());

    // Serde JSON round-trip preserves exact schedule output.
    let json = serde_json::to_string(&nasty_res).unwrap_or_default();
    assert!(json.contains("\"normalized_sub_biome\":\"unknown\""));
    let parsed: Result<seed_core::world_event_scheduler::WorldEventScheduleDecision, _> =
        serde_json::from_str(&json);
    assert_eq!(parsed.ok(), Some(nasty_res));
}
