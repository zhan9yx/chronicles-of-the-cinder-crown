//! Integration tests for `seed_core::atomic`, `seed_core::causal_trace`, and
//! `seed_core::world_delta`.

use seed_core::atomic::{
    AtomicError, AtomicHost, AtomicPort, AtomicPortKind, AtomicWorld, ItemInstance,
};
use seed_core::causal_trace::{CausalEntry, CausalTrace};
use seed_core::world_delta::{
    DeltaError, RegionDeltaOp, RegionDeltaStore, validate_public_op, validate_region_port_world,
};
use serde_json::json;
use std::collections::BTreeMap;
use std::fmt::Debug;

fn must_ok<T, E: Debug>(res: Result<T, E>, context: &str) -> T {
    match res {
        Ok(value) => value,
        Err(err) => panic!("{context}: unexpected error {err:?}"),
    }
}

fn must_some<T>(opt: Option<T>, context: &str) -> T {
    match opt {
        Some(value) => value,
        None => panic!("{context}: expected Some, got None"),
    }
}

#[test]
fn all_twenty_atomic_port_kinds_and_custom_register_cleanly() {
    let mut world = AtomicWorld::new();
    let mut host = AtomicHost::new("host_omnibus_01");

    let standard = AtomicPortKind::standard_kinds();
    assert_eq!(standard.len(), 20);

    for (idx, kind) in standard.iter().enumerate() {
        let port_id = format!("port_{idx:02}_{}", kind.as_str());
        assert_eq!(&AtomicPortKind::from_kind_str(kind.as_str()), kind);
        host.add_port(AtomicPort::new(port_id, kind.clone()));
    }

    let custom_kind = AtomicPortKind::Custom("rune_altar".to_string());
    assert_eq!(custom_kind.as_str(), "rune_altar");
    assert_eq!(AtomicPortKind::from_kind_str("rune_altar"), custom_kind);
    host.add_port(AtomicPort::new("port_custom_rune", custom_kind.clone()));

    must_ok(world.register_host(host), "register omnibus host");
    let stored = must_some(world.get_host("host_omnibus_01"), "fetch omnibus host");
    assert_eq!(stored.ports.len(), 21);
    assert!(stored.has_port_kind(&AtomicPortKind::Display));
    assert!(stored.has_port_kind(&AtomicPortKind::Clue));
    assert!(stored.has_port_kind(&custom_kind));
}

#[test]
fn door_open_close_and_fireplace_fuel_ignition_flow() {
    let mut world = AtomicWorld::new();

    let mut door = AtomicHost::new("door_tavern_front");
    door.add_port(AtomicPort::new("main_leaf", AtomicPortKind::Door));
    must_ok(world.register_host(door), "register door");

    let opened = must_ok(world.toggle_open("door_tavern_front"), "toggle door open");
    assert!((opened - 1.0).abs() < 1e-6);

    let ajar = must_ok(world.set_open("door_tavern_front", 0.35), "set door ajar");
    assert!((ajar - 0.35).abs() < 1e-6);

    let re_opened = must_ok(world.toggle_open("door_tavern_front"), "toggle from ajar");
    assert!((re_opened - 1.0).abs() < 1e-6);

    let closed = must_ok(world.toggle_open("door_tavern_front"), "toggle door closed");
    assert!((closed - 0.0).abs() < 1e-6);

    let mut hearth = AtomicHost::new("hearth_inn_01");
    hearth.add_port(AtomicPort::new("firebox", AtomicPortKind::Fuel).with_capacity_slots(4));
    hearth.add_port(AtomicPort::new("flame", AtomicPortKind::Light));
    must_ok(world.register_host(hearth), "register hearth");

    // Igniting without fuel must fail.
    assert_eq!(
        world.ignite("hearth_inn_01"),
        Err(AtomicError::InsufficientFuel {
            host_id: "hearth_inn_01".to_string()
        })
    );

    let fuel = must_ok(world.add_fuel("hearth_inn_01", 3.5), "add firewood");
    assert!((fuel - 3.5).abs() < 1e-6);

    let lit = must_ok(world.ignite("hearth_inn_01"), "ignite hearth");
    assert!(lit);

    let ext = must_ok(world.extinguish("hearth_inn_01"), "extinguish hearth");
    assert!(!ext);
}

#[test]
fn seat_lease_conflict_renewal_disconnect_and_expiry_sweep() {
    let mut world = AtomicWorld::new();

    let mut bench = AtomicHost::new("bench_square_01");
    bench.add_port(AtomicPort::new("seat_left", AtomicPortKind::Seat));
    bench.add_port(AtomicPort::new("seat_right", AtomicPortKind::Seat));
    must_ok(world.register_host(bench), "register bench");

    let lease_a = must_ok(
        world.sit("bench_square_01", "seat_left", "actor_alice", 100, 30),
        "alice sits on left seat",
    );
    assert_eq!(lease_a.expires_tick, 130);

    // Bob cannot steal Alice's active seat lease.
    let conflict = world.sit("bench_square_01", "seat_left", "actor_bob", 110, 30);
    assert_eq!(
        conflict,
        Err(AtomicError::LeaseConflict {
            host_id: "bench_square_01".to_string(),
            port_id: "seat_left".to_string(),
            current_holder: "actor_alice".to_string(),
        })
    );

    // Alice renews her lease.
    let renewed = must_ok(
        world
            .leases_mut()
            .renew(lease_a.lease_id, "actor_alice", 120, 40),
        "alice renews lease",
    );
    assert_eq!(renewed.expires_tick, 160);

    // Alice disconnects: all her leases are released in one call.
    let released = world.disconnect_actor("actor_alice");
    assert_eq!(released.len(), 1);
    assert_eq!(released[0].lease_id, lease_a.lease_id);

    // Bob can now sit on seat_left.
    let lease_b = must_ok(
        world.sit("bench_square_01", "seat_left", "actor_bob", 125, 10),
        "bob sits after alice disconnect",
    );
    assert_eq!(lease_b.expires_tick, 135);

    // Advance past expiry and sweep.
    let expired = world.sweep_expired_leases(135);
    assert_eq!(expired.len(), 1);
    assert_eq!(expired[0].holder_id, "actor_bob");
    assert!(world.leases().is_empty());
}

#[test]
fn item_place_take_enforces_tag_slot_and_weight_limits() {
    let mut world = AtomicWorld::new();

    let mut shelf = AtomicHost::new("shelf_apothecary_01");
    shelf.add_port(
        AtomicPort::new("rack_top", AtomicPortKind::Display)
            .with_capacity_slots(2)
            .with_max_weight_kg(3.0)
            .with_accepted_tags(vec!["potion".to_string(), "herb".to_string()]),
    );
    must_ok(world.register_host(shelf), "register shelf");

    must_ok(
        world.register_item(ItemInstance::new(
            "item_tonic_1",
            "tpl_tonic",
            1.2,
            100.0,
            vec!["potion".to_string()],
        )),
        "register tonic 1",
    );
    must_ok(
        world.register_item(ItemInstance::new(
            "item_tonic_2",
            "tpl_tonic",
            1.5,
            100.0,
            vec!["potion".to_string()],
        )),
        "register tonic 2",
    );
    must_ok(
        world.register_item(ItemInstance::new(
            "item_tonic_3",
            "tpl_tonic",
            0.5,
            100.0,
            vec!["potion".to_string()],
        )),
        "register tonic 3",
    );
    must_ok(
        world.register_item(ItemInstance::new(
            "item_anvil",
            "tpl_anvil",
            2.5,
            500.0,
            vec!["potion".to_string()],
        )),
        "register heavy tagged item",
    );
    must_ok(
        world.register_item(ItemInstance::new(
            "item_brick",
            "tpl_brick",
            1.0,
            100.0,
            vec!["stone".to_string()],
        )),
        "register brick",
    );

    // Wrong tag rejected.
    assert!(matches!(
        world.place_item("shelf_apothecary_01", "rack_top", "item_brick"),
        Err(AtomicError::TagMismatch { .. })
    ));

    // Place first item (1.2 kg).
    must_ok(
        world.place_item("shelf_apothecary_01", "rack_top", "item_tonic_1"),
        "place tonic 1",
    );

    // Double placement rejected.
    assert!(matches!(
        world.place_item("shelf_apothecary_01", "rack_top", "item_tonic_1"),
        Err(AtomicError::ItemAlreadyPlaced { .. })
    ));

    // Weight limit rejected (1.2 + 2.5 > 3.0).
    assert!(matches!(
        world.place_item("shelf_apothecary_01", "rack_top", "item_anvil"),
        Err(AtomicError::WeightLimitExceeded { .. })
    ));

    // Place second item (1.2 + 1.5 = 2.7 <= 3.0, 2/2 slots used).
    must_ok(
        world.place_item("shelf_apothecary_01", "rack_top", "item_tonic_2"),
        "place tonic 2",
    );

    // Slot capacity rejected (2/2 slots used).
    assert_eq!(
        world.place_item("shelf_apothecary_01", "rack_top", "item_tonic_3"),
        Err(AtomicError::PortCapacityExceeded {
            host_id: "shelf_apothecary_01".to_string(),
            port_id: "rack_top".to_string(),
            capacity_slots: 2,
        })
    );

    // Taking tonic_1 frees slot and weight for tonic_3.
    let taken = must_ok(
        world.take_item("shelf_apothecary_01", "rack_top", "item_tonic_1"),
        "take tonic 1",
    );
    assert_eq!(taken.item_id, "item_tonic_1");
    assert_eq!(world.item_location("item_tonic_1"), None);

    must_ok(
        world.place_item("shelf_apothecary_01", "rack_top", "item_tonic_3"),
        "place tonic 3 after take",
    );
    assert_eq!(
        world.item_location("item_tonic_3"),
        Some(("shelf_apothecary_01", "rack_top"))
    );
}

#[test]
fn causal_trace_ring_buffer_eviction_and_json_export() {
    let mut trace = CausalTrace::new(3);
    assert_eq!(trace.capacity(), 3);
    assert!(trace.is_empty());

    for idx in 1..=5u64 {
        let mut scores = BTreeMap::new();
        scores.insert("hunger".to_string(), 0.2 * (idx as f32));
        scores.insert("warmth".to_string(), 0.5);
        trace.record(
            100 + idx,
            "npc_baker",
            "utility_ai",
            format!("intent_{idx}"),
            scores,
            vec!["hearth_near".to_string()],
            "accepted",
        );
    }

    let entries = trace.entries();
    assert_eq!(entries.len(), 3);
    assert_eq!(entries[0].seq, 3);
    assert_eq!(entries[1].seq, 4);
    assert_eq!(entries[2].seq, 5);
    assert_eq!(entries[2].intent, "intent_5");

    let json_text = must_ok(trace.to_json_string(), "serialize causal trace");
    let decoded: Vec<CausalEntry> =
        must_ok(serde_json::from_str(&json_text), "deserialize causal trace");
    assert_eq!(decoded, entries);

    trace.clear();
    assert!(trace.is_empty());
    let fresh = trace.record(
        200,
        "npc_baker",
        "utility_ai",
        "rest",
        BTreeMap::new(),
        vec![],
        "ok",
    );
    assert_eq!(fresh.seq, 1);
}

#[test]
fn world_delta_blocks_passport_leak_and_guest_writes() {
    must_ok(
        validate_region_port_world("world_576215d9ec3bc442d436", "world_576215d9ec3bc442d436"),
        "same world id accepted",
    );
    assert!(matches!(
        validate_region_port_world("world_8e77cfed0ebd61f7ef52", "world_576215d9ec3bc442d436"),
        Err(DeltaError::CrossWorldIdentity { .. })
    ));

    let mut store = RegionDeltaStore::new();

    // Nested passportId key in payload must be rejected.
    let leak_payload_op = RegionDeltaOp {
        op_id: "op_leak_1".to_string(),
        region_id: "reg_ash_crossing".to_string(),
        seq: 1,
        kind: "campaign_start".to_string(),
        entity_id: "camp_ash".to_string(),
        actor_role: "host".to_string(),
        payload: json!({
            "campaignId": "camp_ash",
            "meta": {
                "nested": [
                    { "passportId": "pass_3b0d74e8a697d6af5062" }
                ]
            }
        }),
    };
    assert!(matches!(
        store.append_op(leak_payload_op),
        Err(DeltaError::PrivateCredentialLeak { .. })
    ));

    // Secret token embedded inside entity_id must also be rejected.
    let leak_entity_op = RegionDeltaOp {
        op_id: "op_leak_2".to_string(),
        region_id: "reg_ash_crossing".to_string(),
        seq: 1,
        kind: "campaign_start".to_string(),
        entity_id: "actor_secretToken_99".to_string(),
        actor_role: "host".to_string(),
        payload: json!({ "ok": true }),
    };
    assert!(matches!(
        validate_public_op(&leak_entity_op),
        Err(DeltaError::PrivateCredentialLeak { .. })
    ));

    // private_key in payload rejected.
    let leak_key_op = RegionDeltaOp {
        op_id: "op_leak_3".to_string(),
        region_id: "reg_ash_crossing".to_string(),
        seq: 1,
        kind: "campaign_start".to_string(),
        entity_id: "camp_ash".to_string(),
        actor_role: "host".to_string(),
        payload: json!({ "private_key": "raw_hex" }),
    };
    assert!(matches!(
        validate_public_op(&leak_key_op),
        Err(DeltaError::PrivateCredentialLeak { .. })
    ));

    // Guest authority mutation rejected (matches warfront_boundary.json).
    let guest_op = RegionDeltaOp {
        op_id: "cmd_golden_guest_1".to_string(),
        region_id: "reg_north_watch".to_string(),
        seq: 1,
        kind: "campaign_start".to_string(),
        entity_id: "camp_guest_forged".to_string(),
        actor_role: "guest".to_string(),
        payload: json!({ "gameDay": 3 }),
    };
    assert!(matches!(
        store.append_op(guest_op),
        Err(DeltaError::GuestAuthorityRejected { .. })
    ));

    // Store remains clean after all rejected operations.
    assert_eq!(store.read_continuity("reg_ash_crossing"), None);
    assert_eq!(store.read_continuity("reg_north_watch"), None);
}

#[test]
fn world_delta_continuity_verification_and_strict_lifo_rollback() {
    let mut store = RegionDeltaStore::new();

    // Rolling back without an active savepoint fails closed.
    assert_eq!(
        store.rollback_to_savepoint(1),
        Err(DeltaError::NoActiveSavepoint { requested: 1 })
    );

    // Missing region evidence rejected.
    assert_eq!(
        store.verify_continuity(
            "reg_missing_outpost",
            1,
            "rhash_v1_11111111111111111111111111111111"
        ),
        Err(DeltaError::MissingRegionEvidence {
            region_id: "reg_missing_outpost".to_string()
        })
    );

    let sp1 = store.create_savepoint();
    let op1 = RegionDeltaOp {
        op_id: "cmd_golden_start_1".to_string(),
        region_id: "reg_ash_crossing".to_string(),
        seq: 1,
        kind: "campaign_start".to_string(),
        entity_id: "camp_ash".to_string(),
        actor_role: "host".to_string(),
        payload: json!({ "actorId": "actor_ab69a51b462b95c4b8e8", "gameDay": 1 }),
    };
    let anchor1 = must_ok(store.append_op(op1), "append op1");
    assert_eq!(anchor1.revision, 1);

    let verified1 = must_ok(
        store.verify_continuity("reg_ash_crossing", anchor1.revision, &anchor1.digest),
        "verify anchor1",
    );
    assert_eq!(verified1, anchor1);

    // Wrong digest rejected.
    assert!(matches!(
        store.verify_continuity(
            "reg_ash_crossing",
            anchor1.revision,
            "rhash_v1_00000000000000000000000000000000"
        ),
        Err(DeltaError::DigestMismatch { .. })
    ));

    let sp2 = store.create_savepoint();
    let op2 = RegionDeltaOp {
        op_id: "cmd_golden_relief_1".to_string(),
        region_id: "reg_ash_crossing".to_string(),
        seq: 2,
        kind: "campaign_contribute".to_string(),
        entity_id: "camp_ash".to_string(),
        actor_role: "host".to_string(),
        payload: json!({ "supplyKind": "hot_porridge", "quantity": 1, "gameDay": 2 }),
    };
    let anchor2 = must_ok(store.append_op(op2.clone()), "append op2");
    assert_eq!(anchor2.revision, 2);
    assert_ne!(anchor2.digest, anchor1.digest);

    // Non-LIFO rollback (attempting sp1 while sp2 is on top) must fail closed.
    assert_eq!(
        store.rollback_to_savepoint(sp1),
        Err(DeltaError::SavepointOrderViolation {
            expected_top: sp2,
            requested: sp1,
        })
    );
    assert_eq!(store.region_ops("reg_ash_crossing").len(), 2);

    // LIFO rollback to sp2 restores exact state at anchor1.
    must_ok(store.rollback_to_savepoint(sp2), "rollback sp2");
    assert_eq!(store.region_ops("reg_ash_crossing").len(), 1);
    assert_eq!(store.read_continuity("reg_ash_crossing"), Some(anchor1.clone()));

    // Re-appending op2 after rollback produces identical deterministic digest.
    let anchor2_replayed = must_ok(store.append_op(op2), "re-append op2");
    assert_eq!(anchor2_replayed, anchor2);

    // LIFO rollback to sp1 restores empty store.
    must_ok(store.rollback_to_savepoint(sp1), "rollback sp1");
    assert_eq!(store.read_continuity("reg_ash_crossing"), None);
    assert_eq!(store.region_ops("reg_ash_crossing").len(), 0);
    assert_eq!(store.active_savepoint_count(), 0);
}
