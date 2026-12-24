//! M3-06 Full-World Quest Graph, Campaign & Unified Runtime Verification Suite.
//!
//! Verifies:
//! 1. Authoritative `discover(actor, event, state)` + `advance(state, event)` across:
//!    - All 3 migrated legacy Godot starter quests (`q_hydro_mill`, `q_capital_tour`, `q_wilds_hunt`)
//!    - Main storyline (primary route, alternate diplomacy/trade route, multi-ending finale)
//!    - Regional side quests, faction arc, companion arc
//!    - Repeatable regional contracts (with cooldown enforcement & multi-cycle payouts)
//!    - Ecological timed events (expiry aftermath + fallback relief unlock)
//! 2. Failure consequence + alternate route fallback still reaching world endings cleanly.
//! 3. Strict idempotent reward payout & faction standing protection under:
//!    - Same-event replay (same `seq`)
//!    - New-event completion replay (different `seq`)
//!    - Save-capture & restore (`capture_state_json` / `restore_state_json`) followed by replay.
//! 4. Campaign arc outcome recording idempotency & HUD active journal filtering.
//! 5. Zero regressions on legacy `QuestEngine` and `QuestGraphRuntime` flows.

use seed_core::campaign::{CampaignArcOutcome, CampaignEngine, CampaignRegion};
use seed_core::entity::EntityId;
use seed_core::event_bus::{Audience, WorldEvent};
use seed_core::quest::{
    LEGACY_GODOT_STARTER_QUEST_IDS, LEGACY_STARTER_CAPITAL_TOUR_ID, LEGACY_STARTER_HYDRO_MILL_ID,
    LEGACY_STARTER_WILDS_HUNT_ID, QuestCategory, QuestError, QuestLifecycleStatus,
};
use seed_core::quest_graph::{
    QuestDeltaKind, QuestState, UnifiedQuestBundle, advance, discover,
};
use seed_core::serde_json::json;

fn make_event(
    seq: u64,
    tick: u64,
    kind: &str,
    actor: EntityId,
    entity_key: &str,
    payload: seed_core::serde_json::Value,
) -> WorldEvent {
    WorldEvent {
        seq,
        tick,
        priority: 0,
        domain: "quest".to_string(),
        kind: kind.to_string(),
        actor_id: Some(actor),
        entity_key: entity_key.to_string(),
        audience: Audience::Public,
        payload_json: payload.to_string(),
    }
}

#[test]
fn full_world_manifest_migrates_legacy_starters_and_verifies_reachability() {
    let state = QuestState::with_full_world_defaults();
    let report = state
        .verify_reachability_and_manifest()
        .expect("full-world default manifest must pass reachability and ownership checks");

    assert!(report.quest_count >= 11);
    for starter_id in LEGACY_GODOT_STARTER_QUEST_IDS {
        assert!(
            report.starter_quest_ids.iter().any(|id| id == starter_id),
            "missing migrated legacy starter quest {starter_id}"
        );
        let meta = state.meta(starter_id).expect("starter meta");
        assert_eq!(meta.category, QuestCategory::StarterGuide);
        assert!(!meta.region_id.is_empty());
    }
    assert!(
        report
            .world_ending_quests
            .contains(&"q_main_03_crown_reckoning".to_string())
    );
    assert!(
        report.fallback_links.contains(&(
            "q_main_02_harbor_convoy".to_string(),
            "q_main_02b_smuggler_detour".to_string()
        ))
    );
    assert!(report.region_counts.len() >= 4);

    // Roundtrip via UnifiedQuestBundle JSON into QuestState::from_compiled_json.
    let bundle = UnifiedQuestBundle {
        topology: None,
        compiled: Some(state.runtime.compiled().clone()),
        quest_meta: state.quest_meta.clone(),
        known_assets: Vec::new(),
        allow_fallback_assets: false,
    };
    let bundle_json = seed_core::serde_json::to_string(&bundle).expect("serialize bundle");
    let reloaded = QuestState::from_compiled_json(&bundle_json).expect("load bundle");
    assert_eq!(
        reloaded.runtime.compiled().content_digest,
        state.runtime.compiled().content_digest
    );
}

#[test]
fn legacy_three_starter_quests_run_end_to_end_via_unified_graph() {
    let mut state = QuestState::with_full_world_defaults();
    let hero = EntityId(101);

    // 1. Discover & complete q_hydro_mill via primary mill_settled event.
    let talk_evt = make_event(
        1,
        10,
        "npc_talk",
        hero,
        "npc_miller_thomas",
        json!({ "region_id": "capital_morningstar_dawncrest" }),
    );
    let offers = discover(hero, &talk_evt, &state);
    assert!(
        offers
            .iter()
            .any(|o| o.quest_id == LEGACY_STARTER_HYDRO_MILL_ID)
    );

    let accept_mill = make_event(
        2,
        12,
        "quest_accept",
        hero,
        LEGACY_STARTER_HYDRO_MILL_ID,
        json!({ "quest_id": LEGACY_STARTER_HYDRO_MILL_ID }),
    );
    let deltas = advance(&mut state, &accept_mill).expect("accept hydro mill");
    assert!(deltas.iter().any(|d| d.kind == QuestDeltaKind::Accepted));

    // HUD active journal shows active starter quest.
    let journal = state.active_journal();
    assert_eq!(journal.len(), 1);
    assert_eq!(journal[0].quest_id, LEGACY_STARTER_HYDRO_MILL_ID);

    let settle_mill = make_event(3, 40, "mill_settled", hero, "hydro_mill", json!({}));
    let mill_deltas = advance(&mut state, &settle_mill).expect("settle hydro mill");
    assert!(
        mill_deltas
            .iter()
            .any(|d| d.kind == QuestDeltaKind::Completed && d.quest_id == LEGACY_STARTER_HYDRO_MILL_ID)
    );
    assert_eq!(state.reward_ledger.cumulative_gold(), 40);
    assert_eq!(
        state.reward_ledger.faction_standing("polity_cinder_crown"),
        8
    );

    // 2. Discover & complete q_capital_tour via world_map_opened.
    let accept_tour = make_event(
        4,
        45,
        "quest_accept",
        hero,
        LEGACY_STARTER_CAPITAL_TOUR_ID,
        json!({ "quest_id": LEGACY_STARTER_CAPITAL_TOUR_ID }),
    );
    advance(&mut state, &accept_tour).expect("accept capital tour");
    let map_evt = make_event(5, 50, "world_map_opened", hero, "atlas_ui", json!({}));
    advance(&mut state, &map_evt).expect("complete capital tour");
    assert_eq!(
        state.lifecycle_status(LEGACY_STARTER_CAPITAL_TOUR_ID),
        Some(QuestLifecycleStatus::Completed)
    );

    // 3. Auto-discover & complete q_wilds_hunt via ambush + alternate elemental drill.
    let ambush_evt = make_event(
        6,
        60,
        "wilds_ambush",
        hero,
        "wolf_pack_edge",
        json!({ "region_id": "region_wilderness_frontier" }),
    );
    let ambush_deltas = advance(&mut state, &ambush_evt).expect("auto discover wilds hunt");
    assert!(
        ambush_deltas
            .iter()
            .any(|d| d.kind == QuestDeltaKind::Discovered && d.quest_id == LEGACY_STARTER_WILDS_HUNT_ID)
    );
    assert_eq!(
        state.lifecycle_status(LEGACY_STARTER_WILDS_HUNT_ID),
        Some(QuestLifecycleStatus::Active)
    );

    let drill_evt = make_event(7, 75, "elemental_drill_completed", hero, "hero", json!({}));
    let drill_deltas = advance(&mut state, &drill_evt).expect("complete wilds hunt via alt route");
    assert!(
        drill_deltas
            .iter()
            .any(|d| d.kind == QuestDeltaKind::AlternateRouteTaken)
    );
    assert_eq!(
        state.lifecycle_status(LEGACY_STARTER_WILDS_HUNT_ID),
        Some(QuestLifecycleStatus::Completed)
    );
    assert_eq!(state.reward_ledger.cumulative_gold(), 40 + 25 + 30);
    assert!(state.active_journal().is_empty());
}

#[test]
fn main_arc_failure_consequence_fallback_route_and_multi_ending_reachability() {
    // Run 1: Failure of Chapter 2 -> Faction Penalty -> Fallback Smuggler Recovery -> World Ending #2 (Free Charter)
    let mut state = QuestState::with_full_world_defaults();
    let hero = EntityId(202);

    // Chapter 1: complete via alternate trade broker route.
    let ch1_discover = make_event(
        1,
        100,
        "npc_talk",
        hero,
        "npc_harbor_auditor",
        json!({ "region_id": "region_freeport_harbor" }),
    );
    let offers = discover(hero, &ch1_discover, &state);
    assert!(
        offers
            .iter()
            .any(|o| o.quest_id == "q_main_01_cinder_ledger")
    );

    advance(
        &mut state,
        &make_event(
            2,
            105,
            "quest_accept",
            hero,
            "q_main_01_cinder_ledger",
            json!({ "quest_id": "q_main_01_cinder_ledger" }),
        ),
    )
    .expect("accept ch1");

    let ch1_out = advance(
        &mut state,
        &make_event(3, 120, "trade_brokered", hero, "harbor_exchange", json!({})),
    )
    .expect("complete ch1 via trade");
    assert!(
        ch1_out
            .iter()
            .any(|d| d.kind == QuestDeltaKind::AlternateRouteTaken)
    );
    assert_eq!(
        state.reward_ledger.faction_standing("polity_freeport_league"),
        10
    );

    // Chapter 2: accept, then fail via organic `convoy_destroyed` failure transition.
    advance(
        &mut state,
        &make_event(
            4,
            130,
            "quest_accept",
            hero,
            "q_main_02_harbor_convoy",
            json!({ "quest_id": "q_main_02_harbor_convoy" }),
        ),
    )
    .expect("accept ch2");

    let fail_deltas = advance(
        &mut state,
        &make_event(5, 160, "convoy_destroyed", hero, "convoy_wagon", json!({})),
    )
    .expect("fail ch2 with consequence");
    assert!(
        fail_deltas
            .iter()
            .any(|d| d.kind == QuestDeltaKind::Failed && d.quest_id == "q_main_02_harbor_convoy")
    );
    assert!(fail_deltas.iter().any(|d| {
        d.kind == QuestDeltaKind::FallbackUnlocked
            && d.fallback_quest_id.as_deref() == Some("q_main_02b_smuggler_detour")
    }));
    assert_eq!(
        state.lifecycle_status("q_main_02_harbor_convoy"),
        Some(QuestLifecycleStatus::Failed)
    );
    assert_eq!(
        state.reward_ledger.faction_standing("polity_cinder_crown"),
        -6
    );

    // Replaying failure event MUST NOT drop faction standing again!
    let replay_fail = advance(
        &mut state,
        &make_event(
            6,
            161,
            "quest_fail",
            hero,
            "q_main_02_harbor_convoy",
            json!({ "quest_id": "q_main_02_harbor_convoy", "reason": "replay" }),
        ),
    )
    .expect("idempotent failure replay");
    assert!(replay_fail.is_empty());
    assert_eq!(
        state.reward_ledger.faction_standing("polity_cinder_crown"),
        -6
    );

    // Chapter 2b fallback recovery is now discoverable and completable!
    let fb_offers = discover(
        hero,
        &make_event(
            7,
            170,
            "rumor_heard",
            hero,
            "harbor_alley",
            json!({ "region_id": "region_freeport_harbor" }),
        ),
        &state,
    );
    assert!(
        fb_offers
            .iter()
            .any(|o| o.quest_id == "q_main_02b_smuggler_detour")
    );

    advance(
        &mut state,
        &make_event(
            8,
            175,
            "quest_accept",
            hero,
            "q_main_02b_smuggler_detour",
            json!({ "quest_id": "q_main_02b_smuggler_detour" }),
        ),
    )
    .expect("accept fallback");
    advance(
        &mut state,
        &make_event(
            9,
            190,
            "smuggler_cache_recovered",
            hero,
            "canal_cache",
            json!({}),
        ),
    )
    .expect("complete fallback");

    // Chapter 3 world finale is now unlocked via hook_crown_reckoning_ready!
    let finale_evt = make_event(
        10,
        200,
        "throne_summons",
        hero,
        "dome_throne",
        json!({ "region_id": "capital_morningstar_dawncrest" }),
    );
    advance(&mut state, &finale_evt).expect("auto-discover finale");
    assert_eq!(
        state.lifecycle_status("q_main_03_crown_reckoning"),
        Some(QuestLifecycleStatus::Active)
    );

    let ending_deltas = advance(
        &mut state,
        &make_event(
            11,
            250,
            "choose_ending_charter",
            hero,
            "throne_council",
            json!({}),
        ),
    )
    .expect("reach world ending #2");
    assert!(
        ending_deltas
            .iter()
            .any(|d| d.kind == QuestDeltaKind::EndingRecorded
                && d.ending_id.as_deref() == Some("end_free_charter"))
    );

    let endings = state.completed_endings();
    let world_endings: Vec<_> = endings.iter().filter(|e| e.is_world_ending).collect();
    assert_eq!(world_endings.len(), 1);
    assert_eq!(world_endings[0].ending_id, "end_free_charter");

    // Run 2: Alternate diplomacy route on Ch2 -> World Ending #1 (Crown Restored)
    let mut state2 = QuestState::with_full_world_defaults();
    advance(
        &mut state2,
        &make_event(
            1,
            10,
            "quest_accept",
            hero,
            "q_main_01_cinder_ledger",
            json!({ "quest_id": "q_main_01_cinder_ledger" }),
        ),
    )
    .expect("accept ch1 run2");
    advance(
        &mut state2,
        &make_event(2, 20, "ledger_audited", hero, "harbor", json!({})),
    )
    .expect("complete ch1 run2");
    advance(
        &mut state2,
        &make_event(
            3,
            30,
            "quest_accept",
            hero,
            "q_main_02_harbor_convoy",
            json!({ "quest_id": "q_main_02_harbor_convoy" }),
        ),
    )
    .expect("accept ch2 run2");
    advance(
        &mut state2,
        &make_event(
            4,
            40,
            "convoy_diplomacy_settled",
            hero,
            "ironthorn_pass",
            json!({}),
        ),
    )
    .expect("complete ch2 via diplomacy");
    advance(
        &mut state2,
        &make_event(
            5,
            50,
            "throne_summons",
            hero,
            "dome_throne",
            json!({ "region_id": "capital_morningstar_dawncrest" }),
        ),
    )
    .expect("activate finale run2");
    advance(
        &mut state2,
        &make_event(6, 60, "choose_ending_crown", hero, "dome_throne", json!({})),
    )
    .expect("reach ending #1");
    assert_eq!(
        state2.runtime.completed_ending("q_main_03_crown_reckoning"),
        Some("end_crown_restored")
    );
}

#[test]
fn regional_side_faction_companion_repeatable_and_ecological_arcs() {
    let mut state = QuestState::with_full_world_defaults();
    let hero = EntityId(303);

    // 1. Regional side quest (Freeport Harbor) completed via crafting track.
    let inspect_bell = make_event(
        1,
        10,
        "object_inspect",
        hero,
        "obj_fog_bell",
        json!({ "region_id": "region_freeport_harbor" }),
    );
    let bell_offers = discover(hero, &inspect_bell, &state);
    assert!(
        bell_offers
            .iter()
            .any(|o| o.quest_id == "q_side_harbor_bell")
    );
    advance(
        &mut state,
        &make_event(
            2,
            12,
            "quest_accept",
            hero,
            "q_side_harbor_bell",
            json!({ "quest_id": "q_side_harbor_bell" }),
        ),
    )
    .expect("accept side bell");
    advance(
        &mut state,
        &make_event(
            3,
            20,
            "item_crafted",
            hero,
            "bronze_bell_clapper",
            json!({ "target": "bronze_bell_clapper" }),
        ),
    )
    .expect("complete side bell");
    assert_eq!(
        state.runtime.completed_ending("q_side_harbor_bell"),
        Some("end_bell_recast")
    );

    // 2. Faction arc (Deepwell Wardens) completed via diplomacy.
    let fac_offers = discover(
        hero,
        &make_event(
            4,
            30,
            "faction_dispatch",
            hero,
            "npc_warden_captain",
            json!({ "region_id": "region_deepwell_collar" }),
        ),
        &state,
    );
    assert!(
        fac_offers
            .iter()
            .any(|o| o.quest_id == "q_faction_wardens_accord")
    );
    advance(
        &mut state,
        &make_event(
            5,
            32,
            "quest_accept",
            hero,
            "q_faction_wardens_accord",
            json!({ "quest_id": "q_faction_wardens_accord" }),
        ),
    )
    .expect("accept faction arc");
    advance(
        &mut state,
        &make_event(
            6,
            40,
            "diplomacy_choice",
            hero,
            "sign_supply_accord",
            json!({ "target": "sign_supply_accord" }),
        ),
    )
    .expect("complete faction arc");
    assert_eq!(
        state.reward_ledger.faction_standing("polity_deepwell_wardens"),
        15
    );

    // 3. Companion arc.
    let comp_offers = discover(
        hero,
        &make_event(
            7,
            45,
            "companion_talk",
            hero,
            "comp_lyra_ashward",
            json!({ "region_id": "region_ironthorn_marches" }),
        ),
        &state,
    );
    assert!(
        comp_offers
            .iter()
            .any(|o| o.quest_id == "q_companion_ash_vow")
    );
    advance(
        &mut state,
        &make_event(
            8,
            46,
            "quest_accept",
            hero,
            "q_companion_ash_vow",
            json!({ "quest_id": "q_companion_ash_vow" }),
        ),
    )
    .expect("accept companion arc");
    advance(
        &mut state,
        &make_event(9, 55, "companion_oath_completed", hero, "comp_lyra_ashward", json!({})),
    )
    .expect("complete companion arc");
    assert_eq!(
        state.reward_ledger.faction_standing("polity_deepwell_wardens"),
        23
    );

    // 4. Repeatable regional contract: cycle 1 -> cooldown blocks early repeat -> cycle 2 succeeds!
    advance(
        &mut state,
        &make_event(
            10,
            100,
            "quest_accept",
            hero,
            "q_contract_frontier_patrol",
            json!({ "quest_id": "q_contract_frontier_patrol" }),
        ),
    )
    .expect("accept repeatable cycle 1");
    advance(
        &mut state,
        &make_event(11, 120, "patrol_report_submitted", hero, "board", json!({})),
    )
    .expect("complete repeatable cycle 1");
    let gold_after_c1 = state.reward_ledger.cumulative_gold();

    // Early discover during 4h cooldown (4 * 3600 = 14400 ticks) -> not offered!
    let early_offers = discover(
        hero,
        &make_event(
            12,
            1000,
            "inspect_board",
            hero,
            "frontier_board",
            json!({ "region_id": "region_wilderness_frontier" }),
        ),
        &state,
    );
    assert!(
        !early_offers
            .iter()
            .any(|o| o.quest_id == "q_contract_frontier_patrol")
    );

    // After cooldown expires (120 + 14400 = 14520): re-discover & complete cycle 2!
    let ready_offers = discover(
        hero,
        &make_event(
            13,
            14_600,
            "inspect_board",
            hero,
            "frontier_board",
            json!({ "region_id": "region_wilderness_frontier" }),
        ),
        &state,
    );
    assert!(
        ready_offers
            .iter()
            .any(|o| o.quest_id == "q_contract_frontier_patrol")
    );
    advance(
        &mut state,
        &make_event(
            14,
            14_610,
            "quest_accept",
            hero,
            "q_contract_frontier_patrol",
            json!({ "quest_id": "q_contract_frontier_patrol" }),
        ),
    )
    .expect("accept repeatable cycle 2");
    advance(
        &mut state,
        &make_event(
            15,
            14_650,
            "patrol_report_submitted",
            hero,
            "board",
            json!({}),
        ),
    )
    .expect("complete repeatable cycle 2");
    assert_eq!(state.reward_ledger.cumulative_gold(), gold_after_c1 + 45);
    assert_eq!(
        state.completion_counts.get("q_contract_frontier_patrol").copied(),
        Some(2)
    );

    // 5. Ecological timed event expires -> applies -5 standing ONCE -> unlocks q_eco_flood_relief!
    let eco_start = make_event(
        16,
        20_000,
        "ash_storm_started",
        hero,
        "sluice_gate",
        json!({ "region_id": "capital_morningstar_dawncrest" }),
    );
    advance(&mut state, &eco_start).expect("auto activate eco storm");
    assert_eq!(
        state.lifecycle_status("q_eco_ash_storm_sluice"),
        Some(QuestLifecycleStatus::Active)
    );
    let crown_before_expiry = state.reward_ledger.faction_standing("polity_cinder_crown");
    let tick_deltas = advance(
        &mut state,
        &make_event(17, 20_600, "world_tick", hero, "clock", json!({})),
    )
    .expect("expire eco storm");
    assert!(
        tick_deltas
            .iter()
            .any(|d| d.kind == QuestDeltaKind::Expired && d.quest_id == "q_eco_ash_storm_sluice")
    );
    assert_eq!(
        state.reward_ledger.faction_standing("polity_cinder_crown"),
        crown_before_expiry - 5
    );
    assert!(state.is_quest_ready("q_eco_flood_relief", 20_600));
}

#[test]
fn idempotent_reward_payout_and_standing_under_replay_and_save_restore() {
    let mut state = QuestState::with_full_world_defaults();
    let hero = EntityId(404);

    advance(
        &mut state,
        &make_event(
            1,
            10,
            "quest_accept",
            hero,
            "q_faction_wardens_accord",
            json!({ "quest_id": "q_faction_wardens_accord" }),
        ),
    )
    .expect("accept faction quest");

    let complete_evt = make_event(
        2,
        25,
        "quest_complete_ending",
        hero,
        "q_faction_wardens_accord",
        json!({
            "quest_id": "q_faction_wardens_accord",
            "ending_id": "end_accord_signed"
        }),
    );
    let first_deltas = advance(&mut state, &complete_evt).expect("first completion");
    assert!(
        first_deltas
            .iter()
            .any(|d| d.kind == QuestDeltaKind::RewardPaid
                && d.reward_receipt.as_ref().map(|r| r.newly_paid) == Some(true))
    );
    assert_eq!(state.reward_ledger.cumulative_gold(), 120);
    assert_eq!(state.reward_ledger.cumulative_xp(), 220);
    assert_eq!(
        state.reward_ledger.faction_standing("polity_deepwell_wardens"),
        15
    );

    // Replay 1: exact same WorldEvent (same seq = 2) -> zero deltas, zero mutation.
    let same_seq_replay = advance(&mut state, &complete_evt).expect("same-seq replay");
    assert!(same_seq_replay.is_empty());
    assert_eq!(state.reward_ledger.cumulative_gold(), 120);
    assert_eq!(
        state.reward_ledger.faction_standing("polity_deepwell_wardens"),
        15
    );

    // Replay 2: brand new seq = 99 with same completion ending -> idempotent, zero duplicate payout!
    let new_seq_replay = make_event(
        99,
        30,
        "quest_complete_ending",
        hero,
        "q_faction_wardens_accord",
        json!({
            "quest_id": "q_faction_wardens_accord",
            "ending_id": "end_accord_signed"
        }),
    );
    let replay_deltas = advance(&mut state, &new_seq_replay).expect("new-seq replay");
    assert!(
        !replay_deltas
            .iter()
            .any(|d| d.kind == QuestDeltaKind::RewardPaid)
    );
    assert_eq!(state.reward_ledger.cumulative_gold(), 120);
    assert_eq!(state.reward_ledger.cumulative_xp(), 220);
    assert_eq!(
        state.reward_ledger.faction_standing("polity_deepwell_wardens"),
        15
    );

    // Save capture -> restore -> replay completion again -> STILL zero duplicate payout or standing drift!
    let saved_json = state.capture_state_json().expect("capture save");
    let mut restored = QuestState::restore_state_json(&saved_json).expect("restore save");
    assert_eq!(restored, state);

    let post_restore_replay = make_event(
        105,
        40,
        "quest_complete_ending",
        hero,
        "q_faction_wardens_accord",
        json!({
            "quest_id": "q_faction_wardens_accord",
            "ending_id": "end_accord_signed"
        }),
    );
    let post_deltas = advance(&mut restored, &post_restore_replay).expect("post-restore replay");
    assert!(
        !post_deltas
            .iter()
            .any(|d| d.kind == QuestDeltaKind::RewardPaid)
    );
    assert_eq!(restored.reward_ledger.cumulative_gold(), 120);
    assert_eq!(restored.reward_ledger.cumulative_xp(), 220);
    assert_eq!(
        restored
            .reward_ledger
            .faction_standing("polity_deepwell_wardens"),
        15
    );
    assert_eq!(restored.reward_ledger.payout_count(), 1);

    // Verify campaign arc outcome idempotency in campaign.rs as well.
    let mut campaign = CampaignEngine::new();
    campaign
        .register_region(CampaignRegion::active(
            "region_deepwell_collar",
            vec!["tile_collar_01".to_string()],
        ))
        .expect("register region");
    assert!(campaign.has_region("region_deepwell_collar"));

    let arc_outcome = CampaignArcOutcome {
        idempotency_key: "quest::q_faction_wardens_accord::end_accord_signed".to_string(),
        quest_id: "q_faction_wardens_accord".to_string(),
        region_id: "region_deepwell_collar".to_string(),
        ending_id: "end_accord_signed".to_string(),
        polity_id: Some("polity_deepwell_wardens".to_string()),
        standing_delta: 15,
        resolved_tick: 25,
    };
    assert!(
        campaign
            .record_quest_campaign_outcome(arc_outcome.clone())
            .expect("first campaign record")
    );
    assert!(
        !campaign
            .record_quest_campaign_outcome(arc_outcome)
            .expect("duplicate campaign record skipped")
    );
    assert_eq!(campaign.quest_arc_outcomes().len(), 1);

    // Reject unknown quest accept cleanly.
    let bad_accept = advance(
        &mut restored,
        &make_event(
            110,
            50,
            "quest_accept",
            hero,
            "q_nonexistent",
            json!({ "quest_id": "q_nonexistent" }),
        ),
    );
    assert!(matches!(bad_accept, Err(QuestError::QuestNotFound(_))));
}
