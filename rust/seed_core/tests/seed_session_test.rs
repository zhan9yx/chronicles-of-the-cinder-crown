//! End-to-end integration tests for SeedSession, QuestEngine, EconomyWorld,
//! DormantRegionLedger, WorldGen, and CRC32-verified snapshot roundtrip.

use seed_core::dormant_region::DormantRegionState;
use seed_core::economy::{
    EconomyError, MarketGoods, RegionMarket, DEFAULT_MARKET_REGION_ID,
};
use seed_core::entity::{DiningReceipt, DiningReceiptError, DiningReplayOutcome, EntityId, TargetRef};
use seed_core::fluid_container::{FluidContainer, FluidKind};
use seed_core::quest::{
    QuestLayer, QuestNode, QuestState, QuestTriggerEvent, QuestTriggerKind,
    VERTICAL_SLICE_QUEST_ID,
};
use seed_core::seed_session::{
    LaunchMode, LaunchPolicyCheck, SeedSession, SeedSessionError, SEED_SNAPSHOT_SCHEMA_VERSION,
};
use seed_core::world_gen::{BiomeKind, WorldGen, MAT_GRASS, MAT_STONE, MAT_WATER, WATER_LEVEL_Y};

#[test]
fn seed_session_full_vertical_slice_and_snapshot_roundtrip() {
    let mut session = SeedSession::new_from_seed(0xC1AD_E202_6001);
    assert_eq!(session.clock.tick, 0);

    // 1. Step simulation clock forward.
    session.step(250);
    assert_eq!(session.clock.tick, 5);

    // 2. Apply built-in warm_meal status buff to player entity.
    let player_target = TargetRef::Entity(EntityId(1));
    let apply_res = session
        .status_store
        .apply(
            &session.status_registry,
            player_target.clone(),
            "warm_meal",
            session.clock.tick,
            Some(200),
            1.0,
            None,
        )
        .expect("warm_meal status should apply cleanly");
    assert!(session.status_store.has_status(&player_target, "warm_meal"));
    let _ = apply_res;

    // 3. Record dining receipt and verify idempotent replay + conflict rejection.
    let receipt = DiningReceipt {
        command_id: "dine_cmd_001".to_string(),
        serving_id: "serving_hearth_stew_01".to_string(),
        source: "hearth_kitchen".to_string(),
        payload_digest: "sha256_stew_001".to_string(),
        recorded_tick: session.clock.tick,
        applied_dish_count: 1,
    };
    let first = session
        .dining_receipts
        .record_or_replay(receipt.clone())
        .expect("first dining receipt should record");
    assert!(matches!(first, DiningReplayOutcome::Recorded(_)));

    let replay = session
        .dining_receipts
        .record_or_replay(receipt.clone())
        .expect("identical dining receipt should replay idempotently");
    assert!(matches!(replay, DiningReplayOutcome::AlreadyApplied(_)));

    let mut tampered = receipt.clone();
    tampered.payload_digest = "sha256_tampered".to_string();
    let conflict = session.dining_receipts.record_or_replay(tampered);
    assert!(matches!(
        conflict,
        Err(DiningReceiptError::PayloadDigestConflict { .. })
    ));

    // 4. Register a stone trough fluid container to verify FluidLedger snapshot roundtrip.
    let mut trough = FluidContainer::new("blacksmith_stone_trough", 100.0);
    trough.volume_liters = 42.5;
    trough.fluid_kind = FluidKind::Water;
    session
        .fluid_ledger
        .register_container(trough)
        .expect("stone trough should register");

    // 5. Economy trade, affinity discount, idempotency, and last-item stock race protection.
    let low_affinity_quote = session
        .economy
        .quote_for_buyer(
            DEFAULT_MARKET_REGION_ID,
            "npc_blacksmith",
            "quench_salt",
            1,
            0.1,
        )
        .expect("low affinity quote should succeed");
    let high_affinity_quote = session
        .economy
        .quote_for_buyer(
            DEFAULT_MARKET_REGION_ID,
            "npc_blacksmith",
            "quench_salt",
            1,
            0.95,
        )
        .expect("high affinity quote should succeed");
    assert!(high_affinity_quote.unit_price_copper < low_affinity_quote.unit_price_copper);

    // Compete over the last 1 masterwork_whetstone in stock.
    let buyer_a_quote = session
        .economy
        .quote_for_buyer_with_command(
            DEFAULT_MARKET_REGION_ID,
            "npc_blacksmith",
            "buyer_a",
            "masterwork_whetstone",
            1,
            0.5,
            "cmd_last_item_a",
        )
        .expect("buyer_a quote should succeed");
    let buyer_b_quote = session
        .economy
        .quote_for_buyer_with_command(
            DEFAULT_MARKET_REGION_ID,
            "npc_blacksmith",
            "buyer_b",
            "masterwork_whetstone",
            1,
            0.5,
            "cmd_last_item_b",
        )
        .expect("buyer_b quote should succeed");

    let mut buyer_a_copper: u64 = 1_000;
    let mut buyer_b_copper: u64 = 1_000;

    let receipt_a = session
        .economy
        .execute_trade(&buyer_a_quote, &mut buyer_a_copper)
        .expect("buyer_a should win last item");
    assert!(!receipt_a.already_applied);
    let balance_after_first = buyer_a_copper;

    // Replaying buyer_a's command_id is strictly idempotent (no second charge).
    let receipt_a_replay = session
        .economy
        .execute_trade(&buyer_a_quote, &mut buyer_a_copper)
        .expect("buyer_a replay should be idempotent");
    assert!(receipt_a_replay.already_applied);
    assert_eq!(buyer_a_copper, balance_after_first);

    // Buyer B attempting to buy the now-empty last item must be rejected without losing copper.
    let race_err = session.economy.execute_trade(&buyer_b_quote, &mut buyer_b_copper);
    assert!(matches!(
        race_err,
        Err(EconomyError::InsufficientStock {
            available: 0,
            requested: 1,
            ..
        })
    ));
    assert_eq!(buyer_b_copper, 1_000);

    // 6. Accept and complete the vertical-slice blacksmith quench quest.
    let accepted = session
        .quest_engine
        .accept_quest(VERTICAL_SLICE_QUEST_ID)
        .expect("vertical slice quest should be acceptable");
    assert_eq!(accepted.state, QuestState::Active);

    let completed = session.quest_engine.consume_event(&QuestTriggerEvent {
        kind: QuestTriggerKind::CollectItem,
        target: "stone_trough_water_sample".to_string(),
        tick: session.clock.tick,
    });
    assert_eq!(completed, vec![VERTICAL_SLICE_QUEST_ID.to_string()]);
    assert_eq!(
        session
            .quest_engine
            .get_quest(VERTICAL_SLICE_QUEST_ID)
            .map(|q| q.state),
        Some(QuestState::Completed)
    );

    // 7. Dormant region zero-day long rest strict idempotency.
    session
        .dormant_regions
        .register_region(DormantRegionState::new("ash_outpost", session.clock.tick));
    let before_rest = session
        .dormant_regions
        .get_region("ash_outpost")
        .cloned()
        .expect("ash_outpost should exist");
    session.dormant_regions.on_long_rest("ash_outpost", 0);
    let after_zero_rest = session
        .dormant_regions
        .get_region("ash_outpost")
        .cloned()
        .expect("ash_outpost should still exist");
    assert_eq!(before_rest, after_zero_rest);
    assert!(session.dormant_regions.on_long_rest("unknown_camp", 0).is_none());
    assert!(session.dormant_regions.get_region("unknown_camp").is_none());

    // Positive long rest advances days, supply pressure, and camp hunger.
    session.dormant_regions.on_long_rest("ash_outpost", 2);
    let after_two_days = session
        .dormant_regions
        .get_region("ash_outpost")
        .expect("ash_outpost should exist");
    assert_eq!(after_two_days.days_elapsed, 2);
    assert!(after_two_days.supply_pressure01 > 0.0);
    assert!(after_two_days.camp_hunger01 > 0.0);

    // 8. Full snapshot serialization and restoration roundtrip.
    let snapshot = session
        .snapshot_json()
        .expect("snapshot serialization should succeed");
    let report = LaunchPolicyCheck::validate_snapshot_json(LaunchMode::Restore, &snapshot)
        .expect("valid snapshot should pass launch policy");
    assert_eq!(report.schema_version, SEED_SNAPSHOT_SCHEMA_VERSION);
    assert_eq!(report.tick, session.clock.tick);

    let mut restored =
        SeedSession::restore_snapshot_json(&snapshot).expect("snapshot restore should succeed");
    assert_eq!(restored.world_seed, session.world_seed);
    assert_eq!(restored.clock.tick, session.clock.tick);
    assert!(restored.status_store.has_status(&player_target, "warm_meal"));
    assert_eq!(
        restored
            .quest_engine
            .get_quest(VERTICAL_SLICE_QUEST_ID)
            .map(|q| q.state),
        Some(QuestState::Completed)
    );
    assert_eq!(
        restored
            .fluid_ledger
            .get_container("blacksmith_stone_trough")
            .map(|c| c.volume_liters),
        Some(42.5)
    );

    // DiningReceiptLog survives snapshot restore and remains idempotent.
    let restored_replay = restored
        .dining_receipts
        .record_or_replay(receipt)
        .expect("restored dining receipt should replay as AlreadyApplied");
    assert!(matches!(
        restored_replay,
        DiningReplayOutcome::AlreadyApplied(_)
    ));

    // Reject incompatible schema_version and tampered digest fail-closed.
    let bad_version = snapshot.replacen(
        &format!("\"schema_version\":{}", SEED_SNAPSHOT_SCHEMA_VERSION),
        "\"schema_version\":999",
        1,
    );
    let bad_ver_err = SeedSession::restore_snapshot_json(&bad_version);
    assert!(matches!(
        bad_ver_err,
        Err(SeedSessionError::IncompatibleSchemaVersion {
            expected: SEED_SNAPSHOT_SCHEMA_VERSION,
            actual: 999
        })
    ));

    let tampered_snapshot = snapshot.replacen("\"tick\":5", "\"tick\":6", 1);
    let tampered_err = SeedSession::restore_snapshot_json(&tampered_snapshot);
    assert!(matches!(
        tampered_err,
        Err(SeedSessionError::CorruptedSnapshotDigest { .. })
    ));
}

#[test]
fn economy_lifo_savepoint_rollback_and_fail_closed_behavior() {
    let mut session = SeedSession::new_from_seed(42);
    let mut market = RegionMarket::new("test_bazaar", 1000);
    market.upsert_goods(MarketGoods {
        item_id: "iron_ore".to_string(),
        base_price_copper: 50,
        stock: 3,
        demand_factor: 1.0,
    });
    session.economy.register_market(market);

    // Rolling back without an active savepoint must fail closed.
    assert_eq!(
        session.economy.rollback_to_savepoint(1),
        Err(EconomyError::NoActiveSavepoint)
    );

    let sp1 = session.economy.create_savepoint();
    let sp2 = session.economy.create_savepoint();
    assert_eq!(session.economy.active_savepoint_count(), 2);

    // Attempting out-of-order rollback (skipping sp2 to sp1) violates strict LIFO.
    assert_eq!(
        session.economy.rollback_to_savepoint(sp1),
        Err(EconomyError::InvalidSavepoint {
            expected: sp2,
            actual: sp1
        })
    );

    let quote = session
        .economy
        .quote_for_buyer_with_command(
            "test_bazaar",
            "merchant_1",
            "buyer_1",
            "iron_ore",
            2,
            0.5,
            "cmd_sp_trade",
        )
        .expect("quote should succeed");
    let mut copper = 500;
    session
        .economy
        .execute_trade(&quote, &mut copper)
        .expect("trade should succeed");
    assert_eq!(
        session
            .economy
            .get_market("test_bazaar")
            .and_then(|m| m.get_goods("iron_ore"))
            .map(|g| g.stock),
        Some(1)
    );

    // Rollback top savepoint sp2 restores stock and clears executed command.
    session
        .economy
        .rollback_to_savepoint(sp2)
        .expect("LIFO rollback of sp2 should succeed");
    assert_eq!(
        session
            .economy
            .get_market("test_bazaar")
            .and_then(|m| m.get_goods("iron_ore"))
            .map(|g| g.stock),
        Some(3)
    );
    assert!(session.economy.get_receipt("cmd_sp_trade").is_none());

    session
        .economy
        .commit_savepoint(sp1)
        .expect("committing remaining sp1 should succeed");
    assert_eq!(session.economy.active_savepoint_count(), 0);
}

#[test]
fn quest_json_import_and_deadline_expiration() {
    let mut session = SeedSession::new_from_seed(7);
    let custom_node = QuestNode {
        id: "quest_timed_delivery".to_string(),
        layer: QuestLayer::Quest,
        title_zh: "限时护送火种".to_string(),
        parent_id: None,
        trigger: QuestTriggerKind::TalkNpc,
        trigger_target: "gate_captain".to_string(),
        state: QuestState::Available,
        deadline_tick: Some(10),
        timeout_consequence: Some("lantern_extinguished".to_string()),
        prerequisites: Vec::new(),
    };
    let json = serde_json::to_string(&custom_node).expect("quest node should serialize");
    let count = session
        .quest_engine
        .import_from_json_str(&json)
        .expect("quest import should succeed");
    assert_eq!(count, 1);

    session
        .quest_engine
        .accept_quest("quest_timed_delivery")
        .expect("timed quest should accept");
    let timeouts = session.quest_engine.step_deadlines(10);
    assert_eq!(timeouts.len(), 1);
    assert_eq!(timeouts[0].quest_id, "quest_timed_delivery");
    assert_eq!(
        timeouts[0].consequence.as_deref(),
        Some("lantern_extinguished")
    );
    assert_eq!(
        session
            .quest_engine
            .get_quest("quest_timed_delivery")
            .map(|q| q.state),
        Some(QuestState::Expired)
    );
}

#[test]
fn world_gen_deterministic_city_terraces_and_wilderness_chunks() {
    let gen_a = WorldGen::new(2026_0901, [0, 0], 48);
    let gen_b = WorldGen::new(2026_0901, [0, 0], 48);

    // Stepped megacity terraces descend monotonically outward from center.
    let h_inner = gen_a.sample_height(6, 0);
    let h_upper = gen_a.sample_height(18, 0);
    let h_mid = gen_a.sample_height(30, 0);
    let h_outer = gen_a.sample_height(42, 0);
    assert_eq!((h_inner, h_upper, h_mid, h_outer), (16, 12, 8, 5));
    assert_eq!(gen_a.sample_biome(6, 0), BiomeKind::MegacityTerrace);

    // North-south canal cuts through city reserve, while east-west bridge crosses at z = 0.
    assert_eq!(gen_a.sample_height(0, 10), 2);
    assert_eq!(gen_a.sample_height(0, 0), 16);

    // Deterministic chunk generation in city canal zone contains stone + canal water.
    let city_chunk_1 = gen_a.generate_chunk_voxels(0, 0, 16, 0.25);
    let city_chunk_2 = gen_b.generate_chunk_voxels(0, 0, 16, 0.25);
    assert_eq!(city_chunk_1.solid_voxel_count(), city_chunk_2.solid_voxel_count());
    assert!(city_chunk_1.solid_voxel_count() > 0);
    let water_cell = city_chunk_1
        .get_voxel(0, WATER_LEVEL_Y, 10)
        .expect("canal water voxel should exist");
    assert_eq!(water_cell.semantic_material_id, MAT_WATER);
    let stone_cell = city_chunk_1
        .get_voxel(6, 16, 0)
        .expect("terrace surface stone voxel should exist");
    assert_eq!(stone_cell.semantic_material_id, MAT_STONE);

    // Deterministic wilderness chunk outside city reserve.
    let wild_chunk_1 = gen_a.generate_chunk_voxels(6, 6, 16, 0.25);
    let wild_chunk_2 = gen_b.generate_chunk_voxels(6, 6, 16, 0.25);
    assert_eq!(wild_chunk_1.solid_voxel_count(), wild_chunk_2.solid_voxel_count());
    assert!(wild_chunk_1.solid_voxel_count() > 0);

    // Verify at least one surface voxel uses a non-empty semantic terrain material.
    let wx = 6 * 16 + 4;
    let wz = 6 * 16 + 4;
    let wy = gen_a.sample_height(wx, wz);
    let wild_surface = wild_chunk_1
        .get_voxel(wx, wy, wz)
        .expect("wilderness surface voxel should exist");
    assert!(
        wild_surface.semantic_material_id == MAT_GRASS
            || wild_surface.semantic_material_id == MAT_STONE
            || wild_surface.semantic_material_id == 12
            || wild_surface.semantic_material_id == 13
    );
}
