//! Integration tests covering personality/affinity savepoints, ecology AI,
//! intelligence-tiered combat tactics, emergent action vocabulary, resident
//! protocol golden fixtures, stream tombstone/tamper guards, and authority cache invalidation.

use seed_core::action_vocab::{ActionChannel, ActionVocabulary};
use seed_core::causal_trace::CausalTrace;
use seed_core::combat_tactics::{IntelligenceTier, TacticalUnit, TacticsOrder, TacticsPlanner};
use seed_core::ecology_ai::{EcologyContext, EcologyIntent, EcologyPlanner};
use seed_core::personality::{AffinityError, AffinityStore, HabitFlags, PersonalityProfile};
use seed_core::resident_protocol::{
    read_resident_intent, read_resident_page, RegionKey, ResidentAuthority,
    ResidentInteractionKind, ResidentPosition, ResidentRow, ResidentScope, ResidentStream,
    ResidentStreamClient,
};
use seed_core::taxonomy::{CombatRole, Rank, SubTag};
use serde_json::Value;

fn sample_scope() -> ResidentScope {
    ResidentScope {
        epoch: "epoch_golden_rs_0001".to_string(),
        region_key: RegionKey {
            domain_id: 0,
            floor_id: 0,
            region_id: "market_square".to_string(),
            world_id: "world_29a3378afc48c6d98921".to_string(),
        },
        room_id: "room_ff584eb4d82dd3559d01".to_string(),
        world_id: "world_29a3378afc48c6d98921".to_string(),
    }
}

#[test]
fn affinity_store_lossless_lifo_savepoint_and_rollback() {
    let mut store = AffinityStore::new();
    store
        .adjust_bidirectional("npc_baker", "player_1", 0.3, 0.0, 0.2, 10, Some("shared_bread"))
        .unwrap();

    let sp0 = store.create_savepoint();
    store
        .adjust("npc_baker", "player_1", -0.8, 0.7, -0.2, 20, Some("theft"))
        .unwrap();
    let sp1 = store.create_savepoint();
    store
        .adjust("npc_smith", "player_1", 0.5, 0.0, 0.5, 30, Some("forged_blade"))
        .unwrap();
    assert_eq!(store.savepoint_depth(), 2);

    // Roll back nested sp1 first.
    store.rollback_to_savepoint(sp1).unwrap();
    assert!(store.get("npc_smith", "player_1").is_none());
    assert!(store
        .get("npc_baker", "player_1")
        .unwrap()
        .memory_tags
        .contains(&"theft".to_string()));

    // Roll back sp0: restores original pre-theft state cleanly.
    store.rollback_to_savepoint(sp0).unwrap();
    assert_eq!(store.savepoint_depth(), 0);
    let restored = store.get("npc_baker", "player_1").unwrap();
    assert!((restored.affinity - 0.3).abs() < 1e-5);
    assert!((restored.hostility - 0.0).abs() < 1e-5);
    assert_eq!(restored.memory_tags, vec!["shared_bread".to_string()]);

    // Invalid savepoint index is rejected.
    let err = store.rollback_to_savepoint(0).unwrap_err();
    assert_eq!(
        err,
        AffinityError::InvalidSavepoint {
            requested: 0,
            active: 0
        }
    );
}

#[test]
fn ecology_ai_nocturnal_rain_contest_food_and_alarm_howl() {
    let mut trace = CausalTrace::new(32);

    // 1. Nocturnal creature during daytime sleeps/rests.
    let nocturnal_habits = HabitFlags {
        nocturnal: true,
        burrowing: true,
        ..HabitFlags::default()
    };
    let calm_day = EcologyContext {
        tick: 10,
        day_phase01: 0.5,
        ..EcologyContext::default()
    };
    let d_sleep = EcologyPlanner::decide(
        "bat_01",
        &PersonalityProfile::default(),
        &nocturnal_habits,
        &calm_day,
        Some(&mut trace),
    );
    assert_eq!(d_sleep.intent, EcologyIntent::SleepRest);

    // 2. Non-aquatic creature seeks shelter in rain.
    let rain_ctx = EcologyContext {
        tick: 11,
        day_phase01: 0.1,
        is_raining: true,
        ..EcologyContext::default()
    };
    let d_rain = EcologyPlanner::decide(
        "fox_01",
        &PersonalityProfile::new(0.3, 0.5, 0.5, 0.3, 0.4, 0.5, 0.6),
        &HabitFlags {
            nocturnal: true,
            ..HabitFlags::default()
        },
        &rain_ctx,
        Some(&mut trace),
    );
    assert_eq!(d_rain.intent, EcologyIntent::SeekShelterRain);

    // 3. Hungry aggressive predator with nearby food and rivals contests food.
    let food_ctx = EcologyContext {
        tick: 12,
        day_phase01: 0.5,
        hunger01: 0.85,
        nearby_food: true,
        nearby_rivals: 2,
        ..EcologyContext::default()
    };
    let d_contest = EcologyPlanner::decide(
        "boar_01",
        &PersonalityProfile::new(0.9, 0.4, 0.3, 0.8, 0.85, 0.4, 0.4),
        &HabitFlags {
            diurnal: true,
            predator: true,
            ..HabitFlags::default()
        },
        &food_ctx,
        Some(&mut trace),
    );
    assert_eq!(d_contest.intent, EcologyIntent::ContestFood);

    // 4. Pack-social courageous wolf under high threat with allies sounds alarm howl.
    let alarm_ctx = EcologyContext {
        tick: 13,
        day_phase01: 0.1,
        threat_level01: 0.8,
        nearby_allies: 3,
        ..EcologyContext::default()
    };
    let d_alarm = EcologyPlanner::decide(
        "wolf_alpha",
        &PersonalityProfile::new(0.6, 0.5, 0.8, 0.9, 0.3, 0.9, 0.65),
        &HabitFlags {
            pack_social: true,
            nocturnal: true,
            ..HabitFlags::default()
        },
        &alarm_ctx,
        Some(&mut trace),
    );
    assert_eq!(d_alarm.intent, EcologyIntent::SoundAlarmHowl);
    assert_eq!(trace.len(), 4);
}

#[test]
fn combat_tactics_low_int_charges_while_high_int_focuses_healer_and_commander_rallies() {
    let mut trace = CausalTrace::new(16);

    let enemies = vec![
        TacticalUnit {
            unit_id: "player_tank".to_string(),
            team: 1,
            hp_ratio01: 1.0,
            rank: Rank::Elite,
            role: CombatRole::Tank,
            sub_tags: vec![],
            position: [2.0, 0.0, 0.0],
            is_wet: false,
            near_oil: false,
        },
        TacticalUnit {
            unit_id: "player_healer".to_string(),
            team: 1,
            hp_ratio01: 0.9,
            rank: Rank::Elite,
            role: CombatRole::Healer,
            sub_tags: vec![],
            position: [12.0, 0.0, 0.0],
            is_wet: false,
            near_oil: false,
        },
    ];

    // 1. Low-intelligence minion charges nearest enemy (tank).
    let minion = TacticalUnit {
        unit_id: "goblin_grunt".to_string(),
        team: 2,
        hp_ratio01: 1.0,
        rank: Rank::Minion,
        role: CombatRole::None,
        sub_tags: vec![],
        position: [0.0, 0.0, 0.0],
        is_wet: false,
        near_oil: false,
    };
    let low_int = PersonalityProfile::new(0.8, 0.2, 0.3, 0.6, 0.5, 0.4, 0.15);
    let d_minion = TacticsPlanner::plan(&minion, &low_int, &[], &enemies, Some(&mut trace));
    assert_eq!(d_minion.tier, IntelligenceTier::Instinct);
    assert_eq!(d_minion.order, TacticsOrder::ChargeNearest);
    assert_eq!(d_minion.target_unit_id.as_deref(), Some("player_tank"));

    // 2. High-intelligence elite assassin/warrior focuses enemy Healer.
    let smart_unit = TacticalUnit {
        unit_id: "goblin_stalker".to_string(),
        team: 2,
        hp_ratio01: 1.0,
        rank: Rank::Elite,
        role: CombatRole::Warrior,
        sub_tags: vec![],
        position: [0.0, 0.0, 0.0],
        is_wet: false,
        near_oil: false,
    };
    let high_int = PersonalityProfile::new(0.6, 0.7, 0.5, 0.7, 0.5, 0.5, 0.90);
    let d_smart = TacticsPlanner::plan(&smart_unit, &high_int, &[], &enemies, Some(&mut trace));
    assert_eq!(d_smart.tier, IntelligenceTier::Mastermind);
    assert_eq!(d_smart.order, TacticsOrder::FocusHealer);
    assert_eq!(d_smart.target_unit_id.as_deref(), Some("player_healer"));

    // 3. Unit with SubTag::Commander issues CommanderRally when allies are present.
    let commander = TacticalUnit {
        unit_id: "orc_captain".to_string(),
        team: 2,
        hp_ratio01: 1.0,
        rank: Rank::Elite,
        role: CombatRole::Warrior,
        sub_tags: vec![SubTag::Commander],
        position: [0.0, 0.0, 0.0],
        is_wet: false,
        near_oil: false,
    };
    let ally = TacticalUnit {
        unit_id: "orc_grunt".to_string(),
        team: 2,
        hp_ratio01: 0.45,
        rank: Rank::Minion,
        role: CombatRole::None,
        sub_tags: vec![],
        position: [1.0, 0.0, 1.0],
        is_wet: false,
        near_oil: false,
    };
    let d_cmd = TacticsPlanner::plan(&commander, &high_int, &[ally], &enemies, Some(&mut trace));
    assert_eq!(d_cmd.order, TacticsOrder::CommanderRally);
    assert_eq!(trace.len(), 3);
}

#[test]
fn action_vocab_never_collapses_emergent_primitives_to_idle_or_walk() {
    let primitives = ActionVocabulary::emergent_primitives();
    assert_eq!(primitives.len(), 43);

    for (idx, prim) in primitives.iter().enumerate() {
        let cue = ActionVocabulary::resolve_activity("wolf_pack", prim, idx as u64 + 1);
        assert_eq!(cue.primitive, *prim);
        assert_ne!(cue.primitive, "idle");
        assert_ne!(cue.primitive, "walk");
        assert!((0.1..=1.0).contains(&cue.intensity));
    }

    let wing_cue = ActionVocabulary::resolve_activity("harpy_scout", "preen", 42);
    assert_eq!(wing_cue.channel, ActionChannel::Wing);
    assert_eq!(wing_cue.primitive, "preen");

    let eco_cue = ActionVocabulary::resolve_activity("wolf_pack", "sound_alarm_howl", 7);
    assert_eq!(eco_cue.primitive, "horn");
    assert_eq!(eco_cue.channel, ActionChannel::Jaw);
}

#[test]
fn resident_protocol_matches_golden_fixture_digests_and_rejections() {
    let raw = include_str!("../fixtures/golden/resident_protocol.json");
    let doc: Value = serde_json::from_str(raw).unwrap();
    let cases = doc["cases"].as_array().unwrap();

    for case in cases {
        let case_id = case["caseId"].as_str().unwrap();
        let fn_name = case["input"]["fn"].as_str().unwrap();
        let payload = &case["input"]["payload"];
        let expected_ok = case["expected"]["ok"].as_bool().unwrap();

        if fn_name == "readResidentIntent" {
            let res = read_resident_intent(payload);
            if expected_ok {
                let intent = res.unwrap_or_else(|e| panic!("{case_id} failed: {e}"));
                let exp_digest = case["expected"]["digest"].as_str().unwrap();
                assert_eq!(intent.digest, exp_digest, "digest mismatch on {case_id}");
                if intent.verb == "talk" {
                    assert_eq!(intent.interaction_kind, ResidentInteractionKind::Chat);
                } else if intent.verb == "trade" {
                    assert_eq!(intent.interaction_kind, ResidentInteractionKind::Trade);
                }
            } else {
                let err = res.unwrap_err();
                let exp_reason = case["expected"]["reason"].as_str().unwrap();
                assert_eq!(err.reason(), exp_reason, "reason mismatch on {case_id}");
            }
        } else if fn_name == "readResidentPage" {
            let res = read_resident_page(payload);
            if expected_ok {
                let page = res.unwrap_or_else(|e| panic!("{case_id} failed: {e}"));
                let exp_digest = case["expected"]["digest"].as_str().unwrap();
                let exp_bytes = case["expected"]["bytes"].as_u64().unwrap() as usize;
                assert_eq!(page.digest, exp_digest, "digest mismatch on {case_id}");
                assert_eq!(page.bytes, exp_bytes, "bytes mismatch on {case_id}");
            } else {
                let err = res.unwrap_err();
                let exp_reason = case["expected"]["reason"].as_str().unwrap();
                assert_eq!(err.reason(), exp_reason, "reason mismatch on {case_id}");
            }
        }
    }
}

#[test]
fn resident_stream_golden_digest_tombstone_pruning_and_tamper_rejection() {
    let scope = sample_scope();
    let mut stream = ResidentStream::new(scope.clone(), 2).unwrap();
    let mut client = ResidentStreamClient::new(scope);

    // 1. Initial publish matches golden digest from resident_stream.json case 0.
    let baker = ResidentRow {
        actions: vec!["talk".to_string(), "trade".to_string()],
        npc_id: "npc_baker".to_string(),
        position: ResidentPosition {
            x: 1.5,
            y: 0.0,
            z: -2.25,
        },
        revision: 1,
        status: "active".to_string(),
        stance: None,
        anim_state: None,
    };
    let smith = ResidentRow {
        actions: vec!["fight".to_string(), "talk".to_string()],
        npc_id: "npc_smith".to_string(),
        position: ResidentPosition {
            x: 4.0,
            y: 0.0,
            z: 2.0,
        },
        revision: 1,
        status: "active".to_string(),
        stance: None,
        anim_state: None,
    };

    let pub1 = stream.publish(10, vec![baker.clone(), smith], vec![]).unwrap();
    assert_eq!(
        pub1.digest,
        "2fe6a25b89dd003cbc2dcae0c75b070c4202e8035a6599ff3a4c3ea7245778c1"
    );

    let snap = stream.build_page(None);
    assert_eq!(snap.kind, "snapshot");
    assert_eq!(snap.flags, vec!["rebuild".to_string(), "initial".to_string()]);
    let applied = client.apply_page(&snap).unwrap();
    assert_eq!(applied.revision, 1);
    assert_eq!(client.count(), 2);

    // 2. Tombstone removal prevents resurrection on both stream and client.
    let cursor_r1 = client.cursor(1);
    stream
        .publish(11, vec![], vec!["npc_smith".to_string()])
        .unwrap();
    let tomb_page = stream.build_page(Some(&cursor_r1));
    assert_eq!(tomb_page.kind, "delta");
    assert_eq!(tomb_page.removed, vec!["npc_smith".to_string()]);
    assert!(tomb_page.flags.contains(&"tombstone".to_string()));
    client.apply_page(&tomb_page).unwrap();
    assert_eq!(client.count(), 1);

    let resurrect_err = stream
        .publish(
            12,
            vec![ResidentRow {
                actions: vec!["talk".to_string()],
                npc_id: "npc_smith".to_string(),
                position: ResidentPosition { x: 0.0, y: 0.0, z: 0.0 },
                revision: 2,
                status: "active".to_string(),
                stance: None,
                anim_state: None,
            }],
            vec![],
        )
        .unwrap_err();
    assert_eq!(resurrect_err.reason(), "tombstone_resurrection");

    // 3. Tampered page digest is rejected and leaves committed client state untouched.
    let cursor_r2 = client.cursor(1);
    let mut baker_moved = baker.clone();
    baker_moved.position.x = 2.5;
    baker_moved.revision = 2;
    stream.publish(13, vec![baker_moved], vec![]).unwrap();
    let mut tampered = stream.build_page(Some(&cursor_r2));
    tampered.rows[0].position.x = 999.0;
    let rev_before = client.revision();
    let digest_before = client.digest().to_string();
    let tamper_err = client.apply_page(&tampered).unwrap_err();
    assert_eq!(tamper_err.reason(), "digest_mismatch");
    assert_eq!(client.revision(), rev_before);
    assert_eq!(client.digest(), digest_before);

    // 4. Pruned history forces reconnect snapshot rebuild.
    let mut baker_r4 = baker.clone();
    baker_r4.position.x = 3.5;
    baker_r4.revision = 3;
    stream.publish(14, vec![baker_r4], vec![]).unwrap();
    let mut baker_r5 = baker;
    baker_r5.position.x = 4.5;
    baker_r5.revision = 4;
    stream.publish(15, vec![baker_r5], vec![]).unwrap();

    let reconnect_page = stream.build_page(Some(&cursor_r1));
    assert_eq!(reconnect_page.kind, "snapshot");
    assert!(reconnect_page.flags.contains(&"pruned".to_string()));
    assert!(reconnect_page.flags.contains(&"rebuild".to_string()));
}

#[test]
fn resident_authority_immediately_invalidates_recruited_cache_on_disconnect_expire_and_death() {
    let mut auth = ResidentAuthority::new();
    auth.recruit("actor_a", "npc_scout", 10).unwrap();
    auth.recruit("actor_a", "npc_medic", 10).unwrap();
    auth.recruit("actor_b", "npc_guard", 10).unwrap();

    // 1. Companion death immediately removes npc_medic from recruited_by_actor.
    let owner = auth.mark_companion_dead("npc_medic");
    assert_eq!(owner.as_deref(), Some("actor_a"));
    assert_eq!(auth.recruited_for_actor("actor_a"), vec!["npc_scout".to_string()]);
    assert!(auth.owner_of("npc_medic").is_none());

    // 2. Disconnect immediately invalidates actor_a's recruited cache.
    let released_a = auth.disconnect("actor_a");
    assert_eq!(released_a, vec!["npc_scout".to_string()]);
    assert!(auth.recruited_for_actor("actor_a").is_empty());
    assert!(auth.owner_of("npc_scout").is_none());

    // 3. sweep_expired immediately invalidates stale actor_b's recruited cache.
    let released_b = auth.sweep_expired(100, 30);
    assert_eq!(released_b, vec!["npc_guard".to_string()]);
    assert!(auth.recruited_for_actor("actor_b").is_empty());
    assert!(auth.owner_of("npc_guard").is_none());
}
