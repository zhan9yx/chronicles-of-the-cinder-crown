//! Pillar 2: Quest Graph, Factions, Alternate Paths & Endings.
//!
//! Verifies:
//! - Full-world default quest manifest reachability & legacy starter migration.
//! - Advancing real campaign, starter, regional side, and faction quests via `discover()` / `advance()`.
//! - Failure consequences (faction standing penalty + fallback quest unlock) -> alternate recovery
//!   branch -> world ending (`end_free_charter`) vs primary diplomacy path -> distinct world ending
//!   (`end_crown_restored`).
//! - Strict idempotent reward payout, faction standing, and `CampaignEngine` arc recording across
//!   event replays and JSON save/restore round-trips.

use seed_core::campaign::{CampaignArcOutcome, CampaignEngine, CampaignRegion};
use seed_core::entity::EntityId;
use seed_core::event_bus::{Audience, WorldEvent};
use seed_core::quest::{
    QuestLifecycleStatus, LEGACY_GODOT_STARTER_QUEST_IDS, LEGACY_STARTER_CAPITAL_TOUR_ID,
    LEGACY_STARTER_HYDRO_MILL_ID,
};
use seed_core::quest_graph::{advance, discover, QuestDeltaKind, QuestState};
use seed_core::serde_json::json;

fn event(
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
fn pillar2_campaign_failure_recovery_alternate_paths_and_multi_endings() {
    let mut state = QuestState::with_full_world_defaults();
    let manifest = state
        .verify_reachability_and_manifest()
        .expect("full-world quest manifest must pass reachability checks");
    assert!(manifest.quest_count >= 11);
    for starter in LEGACY_GODOT_STARTER_QUEST_IDS {
        assert!(manifest.starter_quest_ids.iter().any(|id| id == starter));
    }

    let hero = EntityId(404_01);

    // 1. Complete legacy starter trio (including alternate route on wilds hunt).
    let offers = discover(
        hero,
        &event(
            1,
            10,
            "npc_talk",
            hero,
            "npc_miller_thomas",
            json!({ "region_id": "capital_morningstar_dawncrest" }),
        ),
        &state,
    );
    assert!(offers.iter().any(|o| o.quest_id == LEGACY_STARTER_HYDRO_MILL_ID));

    advance(
        &mut state,
        &event(
            2,
            12,
            "quest_accept",
            hero,
            LEGACY_STARTER_HYDRO_MILL_ID,
            json!({ "quest_id": LEGACY_STARTER_HYDRO_MILL_ID }),
        ),
    )
    .expect("accept hydro mill");
    advance(
        &mut state,
        &event(3, 25, "mill_settled", hero, "hydro_mill", json!({})),
    )
    .expect("settle hydro mill");

    advance(
        &mut state,
        &event(
            4,
            30,
            "quest_accept",
            hero,
            LEGACY_STARTER_CAPITAL_TOUR_ID,
            json!({ "quest_id": LEGACY_STARTER_CAPITAL_TOUR_ID }),
        ),
    )
    .expect("accept capital tour");
    advance(
        &mut state,
        &event(5, 35, "world_map_opened", hero, "atlas_ui", json!({})),
    )
    .expect("complete capital tour");

    advance(
        &mut state,
        &event(
            6,
            40,
            "wilds_ambush",
            hero,
            "wolf_pack_edge",
            json!({ "region_id": "region_wilderness_frontier" }),
        ),
    )
    .expect("auto-discover wilds hunt");
    let drill = advance(
        &mut state,
        &event(7, 50, "elemental_drill_completed", hero, "hero", json!({})),
    )
    .expect("complete wilds hunt via alternate drill");
    assert!(drill.iter().any(|d| d.kind == QuestDeltaKind::AlternateRouteTaken));
    let starter_gold = state.reward_ledger.cumulative_gold();
    assert_eq!(starter_gold, 40 + 25 + 30);

    // 2. Main Storyline Path A: Ch1 alternate trade route -> Ch2 organic failure -> faction
    //    penalty & fallback unlock -> Ch2b smuggler recovery -> World Ending #2 (end_free_charter).
    advance(
        &mut state,
        &event(
            8,
            60,
            "quest_accept",
            hero,
            "q_main_01_cinder_ledger",
            json!({ "quest_id": "q_main_01_cinder_ledger" }),
        ),
    )
    .expect("accept ch1");
    let ch1 = advance(
        &mut state,
        &event(9, 70, "trade_brokered", hero, "harbor_exchange", json!({})),
    )
    .expect("ch1 trade route");
    assert!(ch1.iter().any(|d| d.kind == QuestDeltaKind::AlternateRouteTaken));
    assert_eq!(state.reward_ledger.faction_standing("polity_freeport_league"), 10);

    let crown_before_fail = state.reward_ledger.faction_standing("polity_cinder_crown");
    advance(
        &mut state,
        &event(
            10,
            80,
            "quest_accept",
            hero,
            "q_main_02_harbor_convoy",
            json!({ "quest_id": "q_main_02_harbor_convoy" }),
        ),
    )
    .expect("accept ch2");
    let fail = advance(
        &mut state,
        &event(11, 95, "convoy_destroyed", hero, "convoy_wagon", json!({})),
    )
    .expect("fail ch2");
    assert!(fail.iter().any(|d| d.kind == QuestDeltaKind::Failed));
    assert!(fail.iter().any(|d| {
        d.kind == QuestDeltaKind::FallbackUnlocked
            && d.fallback_quest_id.as_deref() == Some("q_main_02b_smuggler_detour")
    }));
    assert_eq!(
        state.lifecycle_status("q_main_02_harbor_convoy"),
        Some(QuestLifecycleStatus::Failed)
    );
    assert_eq!(
        state.reward_ledger.faction_standing("polity_cinder_crown"),
        crown_before_fail - 6
    );

    // Replaying failure event must not double-penalize faction standing.
    let replay_fail = advance(
        &mut state,
        &event(
            12,
            96,
            "quest_fail",
            hero,
            "q_main_02_harbor_convoy",
            json!({ "quest_id": "q_main_02_harbor_convoy", "reason": "duplicate" }),
        ),
    )
    .expect("idempotent failure replay");
    assert!(replay_fail.is_empty());
    assert_eq!(
        state.reward_ledger.faction_standing("polity_cinder_crown"),
        crown_before_fail - 6
    );

    // Discover & complete fallback smuggler detour, unlocking Ch3 finale.
    let fb_offers = discover(
        hero,
        &event(
            13,
            105,
            "rumor_heard",
            hero,
            "harbor_alley",
            json!({ "region_id": "region_freeport_harbor" }),
        ),
        &state,
    );
    assert!(fb_offers.iter().any(|o| o.quest_id == "q_main_02b_smuggler_detour"));
    advance(
        &mut state,
        &event(
            14,
            110,
            "quest_accept",
            hero,
            "q_main_02b_smuggler_detour",
            json!({ "quest_id": "q_main_02b_smuggler_detour" }),
        ),
    )
    .expect("accept fallback");
    advance(
        &mut state,
        &event(15, 130, "smuggler_cache_recovered", hero, "canal_cache", json!({})),
    )
    .expect("complete fallback");

    advance(
        &mut state,
        &event(
            16,
            140,
            "throne_summons",
            hero,
            "dome_throne",
            json!({ "region_id": "capital_morningstar_dawncrest" }),
        ),
    )
    .expect("discover finale");
    let ending_a = advance(
        &mut state,
        &event(17, 160, "choose_ending_charter", hero, "throne_council", json!({})),
    )
    .expect("complete world ending charter");
    assert!(ending_a.iter().any(|d| {
        d.kind == QuestDeltaKind::EndingRecorded && d.ending_id.as_deref() == Some("end_free_charter")
    }));
    assert_eq!(
        state.runtime.completed_ending("q_main_03_crown_reckoning"),
        Some("end_free_charter")
    );

    // 3. Regional side quest + faction quest.
    advance(
        &mut state,
        &event(
            18,
            170,
            "quest_accept",
            hero,
            "q_side_harbor_bell",
            json!({ "quest_id": "q_side_harbor_bell" }),
        ),
    )
    .expect("accept regional side quest");
    advance(
        &mut state,
        &event(
            19,
            180,
            "item_crafted",
            hero,
            "bronze_bell_clapper",
            json!({ "target": "bronze_bell_clapper" }),
        ),
    )
    .expect("complete regional side quest");
    assert_eq!(
        state.runtime.completed_ending("q_side_harbor_bell"),
        Some("end_bell_recast")
    );

    let fac_offers = discover(
        hero,
        &event(
            20,
            190,
            "faction_dispatch",
            hero,
            "npc_warden_captain",
            json!({ "region_id": "region_deepwell_collar" }),
        ),
        &state,
    );
    assert!(fac_offers.iter().any(|o| o.quest_id == "q_faction_wardens_accord"));
    let wardens_before = state
        .reward_ledger
        .faction_standing("polity_deepwell_wardens");
    advance(
        &mut state,
        &event(
            21,
            195,
            "quest_accept",
            hero,
            "q_faction_wardens_accord",
            json!({ "quest_id": "q_faction_wardens_accord" }),
        ),
    )
    .expect("accept faction quest");
    advance(
        &mut state,
        &event(
            22,
            210,
            "diplomacy_choice",
            hero,
            "sign_supply_accord",
            json!({ "target": "sign_supply_accord" }),
        ),
    )
    .expect("complete faction quest");
    assert_eq!(
        state.runtime.completed_ending("q_faction_wardens_accord"),
        Some("end_accord_signed")
    );
    assert_eq!(
        state
            .reward_ledger
            .faction_standing("polity_deepwell_wardens"),
        wardens_before + 15
    );

    // 4. Strict reward & faction standing idempotency across replay and JSON save/restore.
    let gold_locked = state.reward_ledger.cumulative_gold();
    let freeport_locked = state.reward_ledger.faction_standing("polity_freeport_league");
    let crown_locked = state.reward_ledger.faction_standing("polity_cinder_crown");

    // Same-seq replay and fresh-seq replay must pay 0 extra gold and 0 extra faction standing.
    let _ = advance(
        &mut state,
        &event(17, 160, "choose_ending_charter", hero, "throne_council", json!({})),
    );
    let _ = advance(
        &mut state,
        &event(23, 220, "choose_ending_charter", hero, "throne_council", json!({})),
    );
    let _ = advance(
        &mut state,
        &event(
            24,
            225,
            "diplomacy_choice",
            hero,
            "sign_supply_accord",
            json!({ "target": "sign_supply_accord" }),
        ),
    );
    assert_eq!(state.reward_ledger.cumulative_gold(), gold_locked);
    assert_eq!(
        state.reward_ledger.faction_standing("polity_freeport_league"),
        freeport_locked
    );
    assert_eq!(
        state.reward_ledger.faction_standing("polity_cinder_crown"),
        crown_locked
    );

    let saved = state.capture_state_json().expect("capture quest state");
    let mut restored = QuestState::restore_state_json(&saved).expect("restore quest state");
    assert_eq!(restored.capture_state_json().expect("clean restore"), saved);
    let payout_count_locked = restored.reward_ledger.payout_count();
    let ledger_before = serde_json::to_string(&restored.reward_ledger).expect("ledger json");

    // Replaying an already-processed seq leaves entire serialized state byte-identical.
    let same_seq_deltas = advance(
        &mut restored,
        &event(17, 160, "choose_ending_charter", hero, "throne_council", json!({})),
    )
    .expect("same-seq post-restore replay");
    assert!(same_seq_deltas.is_empty());
    assert_eq!(
        restored.capture_state_json().expect("re-capture same seq"),
        saved,
        "same-seq post-restore replay must leave quest state byte-identical"
    );

    // Replaying with a brand-new seq emits zero RewardPaid deltas and keeps reward_ledger identical.
    let fresh_seq_deltas = advance(
        &mut restored,
        &event(25, 230, "choose_ending_charter", hero, "throne_council", json!({})),
    )
    .expect("fresh-seq post-restore replay");
    assert!(
        !fresh_seq_deltas
            .iter()
            .any(|d| d.kind == QuestDeltaKind::RewardPaid)
    );
    assert_eq!(restored.reward_ledger.cumulative_gold(), gold_locked);
    assert_eq!(restored.reward_ledger.payout_count(), payout_count_locked);
    assert_eq!(
        serde_json::to_string(&restored.reward_ledger).expect("ledger after replay"),
        ledger_before,
        "fresh-seq post-restore replay must keep reward_ledger byte-identical"
    );

    // 5. CampaignEngine idempotent arc recording.
    let mut campaign = CampaignEngine::new();
    campaign
        .register_region(CampaignRegion::active(
            "region_deepwell_collar",
            vec!["tile_collar_01".to_string()],
        ))
        .expect("register region");
    let outcome = CampaignArcOutcome {
        idempotency_key: "quest::q_faction_wardens_accord::end_accord_signed".to_string(),
        quest_id: "q_faction_wardens_accord".to_string(),
        region_id: "region_deepwell_collar".to_string(),
        ending_id: "end_accord_signed".to_string(),
        polity_id: Some("polity_deepwell_wardens".to_string()),
        standing_delta: 15,
        resolved_tick: 210,
    };
    let applied_first = campaign
        .record_quest_campaign_outcome(outcome.clone())
        .expect("record arc outcome");
    assert!(applied_first);
    let applied_dup = campaign
        .record_quest_campaign_outcome(outcome)
        .expect("duplicate arc outcome must be idempotent");
    assert!(!applied_dup);
    assert_eq!(campaign.quest_arc_outcomes().len(), 1);

    // 6. Second timeline reaches a distinct world ending (end_crown_restored) via clean diplomacy.
    let mut alt = QuestState::with_full_world_defaults();
    for (seq, tick, kind, key, payload) in [
        (1, 10, "quest_accept", "q_main_01_cinder_ledger", json!({"quest_id": "q_main_01_cinder_ledger"})),
        (2, 20, "ledger_audited", "harbor", json!({})),
        (3, 30, "quest_accept", "q_main_02_harbor_convoy", json!({"quest_id": "q_main_02_harbor_convoy"})),
        (4, 40, "convoy_diplomacy_settled", "ironthorn_pass", json!({})),
        (5, 50, "throne_summons", "dome_throne", json!({"region_id": "capital_morningstar_dawncrest"})),
        (6, 60, "choose_ending_crown", "dome_throne", json!({})),
    ] {
        advance(&mut alt, &event(seq, tick, kind, hero, key, payload)).expect("advance alt path");
    }
    assert_eq!(
        alt.runtime.completed_ending("q_main_03_crown_reckoning"),
        Some("end_crown_restored")
    );
    assert_ne!(
        alt.runtime.completed_ending("q_main_03_crown_reckoning"),
        state.runtime.completed_ending("q_main_03_crown_reckoning")
    );
}
