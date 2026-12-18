use seed_core::chemistry::ElementState;
use seed_core::clock::{Season, WorldClock, DAYS_PER_SEASON};
use seed_core::entity::{
    DiningReceipt, DiningReceiptError, DiningReceiptLog, DiningReplayOutcome, EntityId, TargetRef,
};
use seed_core::event_bus::WorldEventBus;
use seed_core::rng::SeedRng;
use seed_core::status::{
    bridge_status_to_chemistry, StackPolicy, StatMod, StatusApplyOutcome, StatusDefinition,
    StatusRegistry, StatusStore,
};

#[test]
fn seed_rng_fork_is_deterministic_and_domain_separated() {
    let root_a = SeedRng::from_seed(0xC1AD_E001_u64);
    let root_b = SeedRng::from_seed(0xC1AD_E001_u64);

    let mut weather_a = root_a.fork("weather", 7);
    let mut weather_b = root_b.fork("weather", 7);
    let mut loot_a = root_a.fork("loot", 7);
    let mut weather_salt_b = root_a.fork("weather", 8);

    let seq_a: Vec<u64> = (0..16).map(|_| weather_a.next_u64()).collect();
    let seq_b: Vec<u64> = (0..16).map(|_| weather_b.next_u64()).collect();
    let seq_loot: Vec<u64> = (0..16).map(|_| loot_a.next_u64()).collect();
    let seq_salt: Vec<u64> = (0..16).map(|_| weather_salt_b.next_u64()).collect();

    assert_eq!(seq_a, seq_b);
    assert_ne!(seq_a, seq_loot);
    assert_ne!(seq_a, seq_salt);

    for _ in 0..128 {
        let f32_val = weather_a.next_f32();
        let f64_val = weather_a.next_f64();
        let i32_val = weather_a.range_i32(-5, 5);
        assert!((0.0..1.0).contains(&f32_val));
        assert!((0.0..1.0).contains(&f64_val));
        assert!((-5..=5).contains(&i32_val));
    }

    assert_eq!(weather_a.range_i32(42, 42), 42);
    assert_eq!(weather_a.range_i32(10, 2), 10);
}

#[test]
fn world_clock_diurnal_phase_and_season_progression() {
    let ticks_per_day = 1000_u64;
    let mut clock = WorldClock::new(50, ticks_per_day);
    assert_eq!(clock.season, Season::Spring);
    assert_eq!(clock.day, 0);
    assert_eq!(clock.elapsed_ms(), 0);

    // Advance to early afternoon (~0.58) vs pre-dawn (~0.08).
    clock.advance(80);
    let pre_dawn_temp = clock.ambient_temp_c();
    assert!((clock.day_phase01() - 0.08).abs() < 1e-5);

    clock.advance(500);
    let afternoon_temp = clock.ambient_temp_c();
    assert!((clock.day_phase01() - 0.58).abs() < 1e-5);
    assert!(afternoon_temp > pre_dawn_temp + 10.0);

    // Advance through a full spring (30 days) into summer.
    clock.advance(DAYS_PER_SEASON * ticks_per_day);
    assert_eq!(clock.season, Season::Summer);
    assert_eq!(clock.day, DAYS_PER_SEASON);
    let summer_afternoon = clock.ambient_temp_c();
    assert!(summer_afternoon > afternoon_temp + 7.0);

    // Advance two more seasons (Autumn -> Winter).
    clock.advance(2 * DAYS_PER_SEASON * ticks_per_day);
    assert_eq!(clock.season, Season::Winter);
    let winter_afternoon = clock.ambient_temp_c();
    assert!(winter_afternoon < afternoon_temp - 10.0);

    assert_eq!(clock.elapsed_ms(), clock.tick * 50);

    let json = serde_json::to_string(&clock).expect("serialize world clock");
    let restored: WorldClock = serde_json::from_str(&json).expect("deserialize world clock");
    assert_eq!(restored, clock);
}

#[test]
fn status_mounts_on_all_five_target_refs() {
    let registry = StatusRegistry::with_builtin_rules();
    let mut store = StatusStore::new();
    let caster = Some(EntityId(1));

    let targets = vec![
        TargetRef::Entity(EntityId(42)),
        TargetRef::ItemInstance("sword_iron_01".to_string()),
        TargetRef::FoodServing("serving_stew_01".to_string()),
        TargetRef::VoxelCell([12, 4, -8]),
        TargetRef::Region("cinder_plaza".to_string()),
    ];

    for target in &targets {
        let outcome = store
            .apply(&registry, target.clone(), "wet", 10, Some(100), 1.0, caster)
            .expect("apply wet to target");
        assert!(matches!(outcome, StatusApplyOutcome::Applied { .. }));
        assert!(store.has_status(target, "wet"));
        assert_eq!(store.query_target(target).len(), 1);
    }

    assert_eq!(store.len(), 5);

    // Verify full JSON snapshot roundtrip across all TargetRef variants.
    let json = serde_json::to_string(&store).expect("serialize status store");
    let restored: StatusStore = serde_json::from_str(&json).expect("deserialize status store");
    for target in &targets {
        assert!(restored.has_status(target, "wet"));
    }
}

#[test]
fn wet_extinguishes_burning_and_burning_melts_frozen_into_wet() {
    let registry = StatusRegistry::with_builtin_rules();
    let mut store = StatusStore::new();
    let target = TargetRef::Entity(EntityId(7));

    // Apply burning, then apply wet -> burning is extinguished.
    store
        .apply(&registry, target.clone(), "burning", 0, Some(100), 1.0, None)
        .expect("apply burning");
    assert!(store.has_status(&target, "burning"));

    let wet_outcome = store
        .apply(&registry, target.clone(), "wet", 10, Some(100), 1.0, None)
        .expect("apply wet");
    match wet_outcome {
        StatusApplyOutcome::Applied {
            cancelled_status_ids,
            ..
        } => {
            assert!(cancelled_status_ids.contains(&"burning".to_string()));
        }
        other => panic!("expected Applied cancelling burning, got {:?}", other),
    }
    assert!(!store.has_status(&target, "burning"));
    assert!(store.has_status(&target, "wet"));

    // Apply frozen (cancels wet), then apply burning -> melts frozen into wet.
    store
        .apply(&registry, target.clone(), "frozen", 20, Some(100), 1.0, None)
        .expect("apply frozen");
    assert!(store.has_status(&target, "frozen"));
    assert!(!store.has_status(&target, "wet"));
    assert_eq!(store.stat_multiplier(&registry, &target, "move_speed"), 0.0);

    let melt_outcome = store
        .apply(&registry, target.clone(), "burning", 30, Some(100), 1.0, None)
        .expect("apply burning to frozen");
    match melt_outcome {
        StatusApplyOutcome::Transformed {
            spawned_status_id,
            cancelled_status_ids,
            ..
        } => {
            assert_eq!(spawned_status_id, "wet");
            assert!(cancelled_status_ids.contains(&"frozen".to_string()));
        }
        other => panic!("expected Transformed into wet, got {:?}", other),
    }
    assert!(!store.has_status(&target, "frozen"));
    assert!(!store.has_status(&target, "burning"));
    assert!(store.has_status(&target, "wet"));

    let mut element = ElementState {
        frozen: true,
        burning: true,
        wet01: 0.0,
        temp_c: -10.0,
        electrified: false,
    };
    bridge_status_to_chemistry(&store, &target, &mut element, 35);
    assert!(!element.frozen);
    assert!(!element.burning);
    assert!(element.wet01 >= 0.35);
}

#[test]
fn warm_meal_dispels_chilled_blocks_reapplication_and_expires_cleanly() {
    let mut registry = StatusRegistry::with_builtin_rules();
    // Verify custom status extension works alongside built-in rules.
    registry.register(StatusDefinition {
        id: "focus_tonic".to_string(),
        stack_policy: StackPolicy::Stack,
        max_stacks: 2,
        default_duration_ticks: 50,
        stat_mods: vec![StatMod {
            stat_key: "craft_speed".to_string(),
            add: 0.0,
            mul: 1.1,
        }],
        tick_effects: Vec::new(),
        ambient_temp_delta_c: 0.0,
        vfx_cues: Vec::new(),
        tags: vec!["buff".to_string()],
        cancels_tags: Vec::new(),
        blocked_by_tags: Vec::new(),
    });

    let mut store = StatusStore::new();
    let hero = TargetRef::Entity(EntityId(99));

    store
        .apply(&registry, hero.clone(), "chilled", 0, Some(120), 1.0, None)
        .expect("apply chilled");
    assert!(store.has_status(&hero, "chilled"));
    assert!((store.stat_multiplier(&registry, &hero, "move_speed") - 0.75).abs() < 1e-5);

    // Eating a warm meal dispels chilled.
    let meal_outcome = store
        .apply(&registry, hero.clone(), "warm_meal", 10, Some(80), 1.0, None)
        .expect("apply warm_meal");
    assert!(matches!(
        meal_outcome,
        StatusApplyOutcome::Applied { ref cancelled_status_ids, .. }
            if cancelled_status_ids.contains(&"chilled".to_string())
    ));
    assert!(!store.has_status(&hero, "chilled"));
    assert!(store.has_status(&hero, "warm_meal"));

    // While warm_meal is active, chilled is blocked.
    let blocked = store
        .apply(&registry, hero.clone(), "chilled", 20, Some(60), 1.0, None)
        .expect("attempt chilled while warm_meal active");
    assert_eq!(
        blocked,
        StatusApplyOutcome::Blocked {
            blocked_by: "warm_meal".to_string()
        }
    );

    // Periodic heal fires at applied_tick (10) + interval (40) = tick 50.
    let tick_50 = store.step(&registry, 50);
    assert_eq!(tick_50.len(), 1);
    assert_eq!(tick_50[0].kind, "heal_hp");
    assert!(!tick_50[0].expired);
    assert!((tick_50[0].magnitude - 2.0).abs() < 1e-5);

    // Expires at tick 10 + 80 = 90 and is automatically removed.
    let tick_90 = store.step(&registry, 90);
    assert_eq!(tick_90.len(), 1);
    assert!(tick_90[0].expired);
    assert!(!store.has_status(&hero, "warm_meal"));
    assert!(store.is_empty());
}

#[test]
fn dining_receipt_log_json_roundtrip_idempotency_and_conflict_rejection() {
    let mut log = DiningReceiptLog::new();
    let receipt = DiningReceipt {
        command_id: "cmd-dine-0001".to_string(),
        serving_id: "serving-tavern-stew-1".to_string(),
        source: "tavern_table_north".to_string(),
        payload_digest: "sha256:abc123def456".to_string(),
        recorded_tick: 420,
        applied_dish_count: 1,
    };

    let first = log
        .record_or_replay(receipt.clone())
        .expect("first dining receipt");
    assert_eq!(first, DiningReplayOutcome::Recorded(receipt.clone()));
    assert_eq!(log.len(), 1);

    // Roundtrip through JSON snapshot and verify idempotent replay does not duplicate.
    let snapshot_json = serde_json::to_string(&log).expect("serialize dining log");
    let mut restored: DiningReceiptLog =
        serde_json::from_str(&snapshot_json).expect("deserialize dining log");

    let replay = restored
        .record_or_replay(receipt.clone())
        .expect("idempotent replay");
    assert_eq!(replay, DiningReplayOutcome::AlreadyApplied(receipt.clone()));
    assert_eq!(restored.len(), 1);

    // Conflict: same command_id with mutated payload_digest is rejected.
    let mut bad_digest = receipt.clone();
    bad_digest.payload_digest = "sha256:tampered999".to_string();
    assert!(matches!(
        restored.record_or_replay(bad_digest),
        Err(DiningReceiptError::PayloadDigestConflict { .. })
    ));

    // Conflict: same command_id with different source is rejected.
    let mut bad_source = receipt.clone();
    bad_source.source = "campsite_pot".to_string();
    assert!(matches!(
        restored.record_or_replay(bad_source),
        Err(DiningReceiptError::SourceConflict { .. })
    ));

    // Conflict: new command_id reusing an already-consumed serving_id is rejected.
    let mut reused_serving = receipt;
    reused_serving.command_id = "cmd-dine-0002".to_string();
    assert!(matches!(
        restored.record_or_replay(reused_serving),
        Err(DiningReceiptError::ServingConflict { .. })
    ));
}

#[test]
fn world_event_bus_push_recent_and_monotonic_drain() {
    let mut bus = WorldEventBus::new();
    assert!(bus.is_empty());

    let s1 = bus.push(10, "status.applied", Some(EntityId(1)), "{\"id\":\"wet\"}");
    let s2 = bus.push(11, "clock.day_passed", None, "{\"day\":1}");
    let s3 = bus.push(12, "dining.recorded", Some(EntityId(2)), "{\"dishes\":1}");
    assert_eq!((s1, s2, s3), (1, 2, 3));
    assert_eq!(bus.len(), 3);

    let recent_two = bus.recent(2);
    assert_eq!(recent_two.len(), 2);
    assert_eq!(recent_two[0].seq, 2);
    assert_eq!(recent_two[1].seq, 3);

    let drained = bus.drain();
    assert_eq!(drained.len(), 3);
    assert!(bus.is_empty());

    let s4 = bus.push(15, "status.expired", Some(EntityId(1)), "{\"id\":\"wet\"}");
    assert_eq!(s4, 4);
}
