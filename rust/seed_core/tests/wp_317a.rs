//! Work-package 317A acceptance suite: single-player seamless cross-region
//! atomic transfer, unified world checkpoint barrier, and deterministic
//! simulation event log (Blueprint §3.4, Seat 317A).

use seed_core::dormant_region::DormantRegionState;
use seed_core::event_bus::Audience;
use seed_core::region_transfer::{
    RegionTransferLedger, TransferEntity, TransferError, TransferItem, TransferPhase,
};
use seed_core::sim_log::{verify_replay, SimLog, SimLogError, SIM_LOG_GENESIS_HASH};
use seed_core::world_checkpoint::{
    barrier, compute_checkpoint_digest, restore_private_lane, verify_checkpoint, CheckpointError,
    CombatSnapshotEntry, CommodityEntry, DelayedCastEntry, FluidInTransitEntry, LeaseSnapshotEntry,
    PrivateEventStreamEntry, RegionSnapshotEntry, RelationshipEntry, RngCheckpointState,
    WorldBarrierState, WORLD_CHECKPOINT_SCHEMA_VERSION,
};
use seed_core::INSTALLED_TICKETS;
use std::collections::BTreeMap;

fn sample_entity(
    entity_id: &str,
    region_id: &str,
    items: Vec<(&str, u64, u64)>,
    delayed_cast_tick: Option<u64>,
) -> TransferEntity {
    TransferEntity {
        entity_id: entity_id.to_string(),
        origin_region: region_id.to_string(),
        current_region: region_id.to_string(),
        items: items
            .into_iter()
            .map(|(id, qty, weight_g)| TransferItem {
                item_id: id.to_string(),
                qty,
                weight_g,
            })
            .collect(),
        active_leases: vec![format!("lease_{entity_id}")],
        delayed_cast_tick,
    }
}

#[test]
fn wp_317a_ticket_is_installed() {
    assert!(INSTALLED_TICKETS.contains(&"317A"));
}

#[test]
fn wp_317a_atomic_transfer_and_single_ownership_conservation() {
    let mut ledger = RegionTransferLedger::new();
    assert!(ledger.register_region("ashford").is_ok());
    assert!(ledger.register_region("cinder_pass").is_ok());

    let hero = sample_entity(
        "hero_01",
        "ashford",
        vec![("cinder_blade", 1, 1400), ("healing_draught", 3, 450)],
        Some(120),
    );
    assert!(ledger.place_entity("ashford", hero).is_ok());

    let audit_before = match ledger.verify_single_ownership() {
        Ok(audit) => audit,
        Err(err) => panic!("unexpected ownership audit error before transfer: {err}"),
    };
    assert_eq!(audit_before.total_entities, 1);
    assert_eq!(audit_before.total_items, 2);
    assert_eq!(audit_before.total_item_qty, 4);
    assert_eq!(audit_before.total_weight_g, 1850);
    assert_eq!(audit_before.in_flight_count, 0);

    let staged = match ledger.stage_outbox("hero_01", "ashford", "cinder_pass", 100) {
        Ok(env) => env,
        Err(err) => panic!("stage_outbox failed: {err}"),
    };
    assert_eq!(staged.seq, 1);
    assert_eq!(staged.phase, TransferPhase::StagedOutbox);
    assert!(ledger.has_in_flight_transfers());

    // Entity cannot be staged twice while already in flight.
    let dup_stage = ledger.stage_outbox("hero_01", "ashford", "cinder_pass", 101);
    assert!(matches!(dup_stage, Err(TransferError::AlreadyInFlight { .. })));

    let in_transit = match ledger.dispatch_to_inbox(&staged.transfer_id) {
        Ok(env) => env,
        Err(err) => panic!("dispatch_to_inbox failed: {err}"),
    };
    assert_eq!(in_transit.phase, TransferPhase::InTransit);
    assert_eq!(ledger.locate_entity("hero_01"), None);

    // Ownership conservation holds even while in transit (zero duplication, zero loss).
    let audit_transit = match ledger.verify_single_ownership() {
        Ok(audit) => audit,
        Err(err) => panic!("ownership audit failed in transit: {err}"),
    };
    assert_eq!(audit_transit.total_entities, 1);
    assert_eq!(audit_transit.total_item_qty, 4);
    assert_eq!(audit_transit.total_weight_g, 1850);
    assert_eq!(audit_transit.in_flight_count, 1);

    let committed = match ledger.commit_inbox(&staged.transfer_id, 1440) {
        Ok(env) => env,
        Err(err) => panic!("commit_inbox failed: {err}"),
    };
    assert_eq!(committed.phase, TransferPhase::Committed);
    assert_eq!(ledger.locate_entity("hero_01"), Some("cinder_pass"));
    assert!(!ledger.has_in_flight_transfers());

    let migrated = match ledger.get_entity("cinder_pass", "hero_01") {
        Some(entity) => entity,
        None => panic!("expected hero_01 in cinder_pass"),
    };
    assert_eq!(migrated.delayed_cast_tick, Some(120));
    assert_eq!(migrated.items.len(), 2);

    // Duplicate commit of an already committed envelope must be rejected.
    let dup_commit = ledger.commit_inbox(&staged.transfer_id, 1440);
    assert!(matches!(
        dup_commit,
        Err(TransferError::DuplicateEnvelope { .. })
    ));

    let audit_after = match ledger.verify_single_ownership() {
        Ok(audit) => audit,
        Err(err) => panic!("ownership audit failed after commit: {err}"),
    };
    assert_eq!(audit_after.total_entities, 1);
    assert_eq!(audit_after.total_item_qty, 4);
    assert_eq!(audit_after.total_weight_g, 1850);
    assert_eq!(audit_after.in_flight_count, 0);
}

#[test]
fn wp_317a_paired_sequence_mismatch_rejected() {
    let mut ledger = RegionTransferLedger::new();
    assert!(ledger.register_region("north_gate").is_ok());
    assert!(ledger.register_region("south_gate").is_ok());
    assert!(ledger
        .place_entity(
            "north_gate",
            sample_entity("scout_a", "north_gate", vec![("torch_a", 1, 200)], None),
        )
        .is_ok());
    assert!(ledger
        .place_entity(
            "north_gate",
            sample_entity("scout_b", "north_gate", vec![("torch_b", 1, 200)], None),
        )
        .is_ok());

    let env1 = match ledger.stage_outbox("scout_a", "north_gate", "south_gate", 50) {
        Ok(env) => env,
        Err(err) => panic!("stage env1 failed: {err}"),
    };
    let env2 = match ledger.stage_outbox("scout_b", "north_gate", "south_gate", 51) {
        Ok(env) => env,
        Err(err) => panic!("stage env2 failed: {err}"),
    };
    assert_eq!(env1.seq, 1);
    assert_eq!(env2.seq, 2);

    assert!(ledger.dispatch_to_inbox(&env1.transfer_id).is_ok());
    assert!(ledger.dispatch_to_inbox(&env2.transfer_id).is_ok());

    // Committing seq=2 before seq=1 must fail with SequenceMismatch.
    let out_of_order = ledger.commit_inbox(&env2.transfer_id, 1440);
    assert!(matches!(
        out_of_order,
        Err(TransferError::SequenceMismatch {
            expected_seq: 1,
            got_seq: 2,
            ..
        })
    ));

    // Committing in exact paired sequence order succeeds.
    assert!(ledger.commit_inbox(&env1.transfer_id, 1440).is_ok());
    assert!(ledger.commit_inbox(&env2.transfer_id, 1440).is_ok());
    assert_eq!(ledger.locate_entity("scout_a"), Some("south_gate"));
    assert_eq!(ledger.locate_entity("scout_b"), Some("south_gate"));
}

#[test]
fn wp_317a_pre_commit_and_post_commit_power_loss_recovery() {
    let mut ledger = RegionTransferLedger::new();
    assert!(ledger.register_region("ember_hold").is_ok());
    assert!(ledger.register_region("iron_fen").is_ok());

    assert!(ledger
        .place_entity(
            "ember_hold",
            sample_entity("caravan_pre", "ember_hold", vec![("salt_crate", 5, 5000)], None),
        )
        .is_ok());
    assert!(ledger
        .place_entity(
            "ember_hold",
            sample_entity(
                "caravan_post",
                "ember_hold",
                vec![("oil_cask", 2, 3200)],
                Some(2900),
            ),
        )
        .is_ok());

    // caravan_post is dispatched into inbox (post-commit boundary crossed).
    let post_env = match ledger.stage_outbox("caravan_post", "ember_hold", "iron_fen", 2875) {
        Ok(env) => env,
        Err(err) => panic!("stage caravan_post failed: {err}"),
    };
    assert!(ledger.dispatch_to_inbox(&post_env.transfer_id).is_ok());

    // caravan_pre is only staged in outbox (pre-commit).
    let pre_env = match ledger.stage_outbox("caravan_pre", "ember_hold", "iron_fen", 2876) {
        Ok(env) => env,
        Err(err) => panic!("stage caravan_pre failed: {err}"),
    };
    assert_eq!(pre_env.phase, TransferPhase::StagedOutbox);

    // Simulate power loss and deterministic recovery.
    let recovery = ledger.recover_after_power_loss(1440);
    assert_eq!(recovery.rolled_back_pre_commit, 1);
    assert_eq!(recovery.completed_post_commit, 1);
    assert!(!ledger.has_in_flight_transfers());

    // Pre-commit entity stays in source; post-commit entity arrives in destination.
    assert_eq!(ledger.locate_entity("caravan_pre"), Some("ember_hold"));
    assert_eq!(ledger.locate_entity("caravan_post"), Some("iron_fen"));

    let audit = match ledger.verify_single_ownership() {
        Ok(audit) => audit,
        Err(err) => panic!("ownership audit failed after power-loss recovery: {err}"),
    };
    assert_eq!(audit.total_entities, 2);
    assert_eq!(audit.total_item_qty, 7);
    assert_eq!(audit.total_weight_g, 8200);
    assert_eq!(audit.in_flight_count, 0);
}

#[test]
fn wp_317a_cross_day_consequences_ordered_by_event_time_not_frame_order() {
    let mut ledger = RegionTransferLedger::new();
    assert!(ledger.register_region("valley").is_ok());
    assert!(ledger.register_region("citadel").is_ok());
    assert!(ledger.register_region("marsh").is_ok());

    assert!(ledger
        .place_entity(
            "valley",
            sample_entity("late_arriver", "valley", vec![("relic_1", 1, 300)], None),
        )
        .is_ok());
    assert!(ledger
        .place_entity(
            "marsh",
            sample_entity("early_arriver", "marsh", vec![("relic_2", 1, 300)], None),
        )
        .is_ok());

    // Commit a later-tick event FIRST (simulating frame arrival order),
    // then commit an earlier-tick cross-day event SECOND.
    let late = match ledger.stage_outbox("late_arriver", "valley", "citadel", 1445) {
        Ok(env) => env,
        Err(err) => panic!("stage late failed: {err}"),
    };
    assert!(ledger.dispatch_to_inbox(&late.transfer_id).is_ok());
    assert!(ledger.commit_inbox(&late.transfer_id, 1440).is_ok());

    let early = match ledger.stage_outbox("early_arriver", "marsh", "citadel", 1438) {
        Ok(env) => env,
        Err(err) => panic!("stage early failed: {err}"),
    };
    assert!(ledger.dispatch_to_inbox(&early.transfer_id).is_ok());
    assert!(ledger.commit_inbox(&early.transfer_id, 1440).is_ok());

    let ordered = ledger.ordered_day_consequences();
    assert_eq!(ordered.len(), 2);
    assert_eq!(ordered[0].entity_id, "early_arriver");
    assert_eq!(ordered[0].event_tick, 1438);
    assert_eq!(ordered[0].day_index, 0);
    assert_eq!(ordered[1].entity_id, "late_arriver");
    assert_eq!(ordered[1].event_tick, 1445);
    assert_eq!(ordered[1].day_index, 1);
}

#[test]
fn wp_317a_world_checkpoint_barrier_rejects_half_tx_and_isolates_private_lanes() {
    let mut ledger = RegionTransferLedger::new();
    assert!(ledger.register_region("ashford").is_ok());
    assert!(ledger.register_region("cinder_pass").is_ok());
    assert!(ledger
        .place_entity(
            "ashford",
            sample_entity("mage_01", "ashford", vec![("staff_01", 1, 900)], Some(1500)),
        )
        .is_ok());

    let env = match ledger.stage_outbox("mage_01", "ashford", "cinder_pass", 1440) {
        Ok(env) => env,
        Err(err) => panic!("stage mage_01 failed: {err}"),
    };

    let mut private_lanes: BTreeMap<String, Vec<PrivateEventStreamEntry>> = BTreeMap::new();
    private_lanes.insert(
        "mage_01".to_string(),
        vec![PrivateEventStreamEntry {
            actor_id: "mage_01".to_string(),
            seq: 1,
            tick: 1440,
            event_kind: "delayed_cast_primed".to_string(),
            payload_digest: "dig_mage_01".to_string(),
        }],
    );
    private_lanes.insert(
        "rogue_02".to_string(),
        vec![PrivateEventStreamEntry {
            actor_id: "rogue_02".to_string(),
            seq: 1,
            tick: 1440,
            event_kind: "secret_stash_note".to_string(),
            payload_digest: "dig_rogue_02".to_string(),
        }],
    );

    let mut rng_cursors = BTreeMap::new();
    rng_cursors.insert("combat".to_string(), 42);
    rng_cursors.insert("weather".to_string(), 17);

    let mut state = WorldBarrierState {
        epoch: 3,
        last_barrier_tick: 1000,
        regions: vec![
            RegionSnapshotEntry {
                region_id: "ashford".to_string(),
                is_active: true,
                revision: 5,
                dormant_state: None,
                entity_ids: vec![],
            },
            RegionSnapshotEntry {
                region_id: "cinder_pass".to_string(),
                is_active: false,
                revision: 2,
                dormant_state: Some(DormantRegionState::new("cinder_pass", 900)),
                entity_ids: vec!["mage_01".to_string()],
            },
        ],
        fluid_in_transit: vec![FluidInTransitEntry {
            channel_id: "aqueduct_north".to_string(),
            from_region: "ashford".to_string(),
            to_region: "cinder_pass".to_string(),
            mass_mg: 250_000,
            arrival_tick: 1460,
        }],
        delayed_casts: vec![DelayedCastEntry {
            cast_id: "cast_meteor_01".to_string(),
            caster_id: "mage_01".to_string(),
            spell_id: "cinder_meteor".to_string(),
            region_id: "cinder_pass".to_string(),
            trigger_tick: 1500,
            cancelled: false,
        }],
        combats: vec![CombatSnapshotEntry {
            encounter_id: "enc_bridge".to_string(),
            region_id: "cinder_pass".to_string(),
            round: 2,
            active: true,
        }],
        relationships: vec![RelationshipEntry {
            actor_a: "mage_01".to_string(),
            actor_b: "warden_kael".to_string(),
            affinity: 35,
        }],
        commodities: vec![CommodityEntry {
            region_id: "ashford".to_string(),
            item_id: "iron_ingot".to_string(),
            stock: 48,
            unit_price_minor: 120,
        }],
        leases: vec![LeaseSnapshotEntry {
            lease_id: 9,
            port_id: "forge_anvil_01".to_string(),
            actor_id: "mage_01".to_string(),
            expires_tick: 1520,
        }],
        rng: RngCheckpointState {
            world_seed: 987654321,
            stream_cursors: rng_cursors,
        },
        transfer_ledger: ledger,
        private_lanes,
    };

    // Barrier MUST refuse while an uncommitted cross-region transfer is in flight.
    let half_tx_err = barrier(&state, 1445);
    assert!(matches!(
        half_tx_err,
        Err(CheckpointError::UncommittedTransferInFlight { count: 1 })
    ));

    // Complete the transfer cleanly, then capture barrier.
    assert!(state.transfer_ledger.dispatch_to_inbox(&env.transfer_id).is_ok());
    assert!(state.transfer_ledger.commit_inbox(&env.transfer_id, 1440).is_ok());

    let mut cp = match barrier(&state, 1445) {
        Ok(cp) => cp,
        Err(err) => panic!("barrier failed after clean commit: {err}"),
    };
    assert_eq!(cp.schema_version, WORLD_CHECKPOINT_SCHEMA_VERSION);
    assert_eq!(cp.tick, 1445);
    assert_eq!(cp.fluid_in_transit[0].mass_mg, 250_000);
    assert_eq!(cp.delayed_casts[0].trigger_tick, 1500);
    assert!(verify_checkpoint(&cp).is_ok());

    // Isolated private lane restoration returns strictly the target actor's events.
    let mage_lane = match restore_private_lane(&cp, "mage_01") {
        Ok(lane) => lane,
        Err(err) => panic!("restore_private_lane failed: {err}"),
    };
    assert_eq!(mage_lane.len(), 1);
    assert_eq!(mage_lane[0].actor_id, "mage_01");
    assert_eq!(mage_lane[0].event_kind, "delayed_cast_primed");

    // Tampering with fluid mass breaks integrity digest verification.
    let original_digest = match compute_checkpoint_digest(&cp) {
        Ok(d) => d,
        Err(err) => panic!("digest compute failed: {err}"),
    };
    assert_eq!(original_digest, cp.digest);
    cp.fluid_in_transit[0].mass_mg += 1;
    let tamper_err = verify_checkpoint(&cp);
    assert!(matches!(tamper_err, Err(CheckpointError::DigestMismatch { .. })));
}

#[test]
fn wp_317a_sim_log_chain_audience_isolation_and_replay_tamper_detection() {
    let mut log_a = SimLog::new();
    let mut log_b = SimLog::new();
    assert_eq!(log_a.head_hash(), SIM_LOG_GENESIS_HASH);

    let events = vec![
        (
            1438u64,
            10u32,
            "transfer",
            "mage_01",
            "outbox_staged",
            Audience::Public,
            r#"{"from":"ashford","to":"cinder_pass","seq":1}"#,
        ),
        (
            1440u64,
            5u32,
            "spell",
            "mage_01",
            "delayed_cast_primed",
            Audience::Private("mage_01".to_string()),
            r#"{"spell":"cinder_meteor","trigger_tick":1500}"#,
        ),
        (
            1440u64,
            20u32,
            "stealth",
            "rogue_02",
            "stash_accessed",
            Audience::Private("rogue_02".to_string()),
            r#"{"stash":"crypt_04"}"#,
        ),
        (
            1445u64,
            1u32,
            "checkpoint",
            "world",
            "barrier_committed",
            Audience::Host,
            r#"{"tick":1445}"#,
        ),
    ];

    for (tick, prio, domain, entity, kind, aud, payload) in events {
        assert!(log_a
            .append(tick, prio, domain, entity, kind, aud.clone(), payload)
            .is_ok());
        assert!(log_b
            .append(tick, prio, domain, entity, kind, aud, payload)
            .is_ok());
    }

    assert!(log_a.verify_chain().is_ok());
    assert!(verify_replay(&log_a, &log_b).is_ok());

    // Strict audience projection: mage_01 sees Public + Private("mage_01"), never rogue_02 or Host.
    let mage_view = log_a.entries_for_audience(&Audience::Private("mage_01".to_string()));
    assert_eq!(mage_view.len(), 2);
    assert!(mage_view.iter().all(|e| e.entity_id != "rogue_02"));
    assert!(mage_view.iter().all(|e| e.audience != Audience::Host));

    // Negative test 1: deleting an event triggers MissingEvent on replay verification.
    let mut truncated = log_b.clone();
    truncated.entries_mut().pop();
    let missing_err = verify_replay(&log_a, &truncated);
    assert!(matches!(missing_err, Err(SimLogError::MissingEvent { .. })));

    // Negative test 2: tampering payload triggers ChainHashMismatch.
    let mut tampered = log_b.clone();
    if let Some(first) = tampered.entries_mut().get_mut(0) {
        first.payload_json = r#"{"from":"ashford","to":"cinder_pass","seq":999}"#.to_string();
    }
    assert!(matches!(
        tampered.verify_chain(),
        Err(SimLogError::ChainHashMismatch { seq: 1, .. })
    ));
}
