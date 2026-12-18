//! Acceptance test suite for M3 Wave 302 Seat 302A:
//! 20-Class Atomic Ports, Leases, Inventory Transfer & Scene Enforcement.

use seed_core::INSTALLED_TICKETS;
use seed_core::atomic::AtomicPortKind;
use seed_core::atomic_scene::{ActorPosture, AtomicScene, CommitContext};
use seed_core::inventory::{ContainerInventory, ItemLot, Transfer};
use seed_core::leases::{LeaseRejectReason, LeaseTable};
use std::fmt::Debug;

fn must_ok<T, E: Debug>(res: Result<T, E>, ctx: &str) -> T {
    match res {
        Ok(val) => val,
        Err(err) => panic!("{ctx}: unexpected Err({err:?})"),
    }
}

fn must_some<T>(opt: Option<T>, ctx: &str) -> T {
    match opt {
        Some(val) => val,
        None => panic!("{ctx}: expected Some, got None"),
    }
}

#[test]
fn ticket_302a_is_registered_by_build_rs() {
    assert!(
        INSTALLED_TICKETS.contains(&"302A"),
        "build.rs must auto-register 302A when inventory.rs, leases.rs, and atomic_scene.rs exist"
    );
}

#[test]
fn all_20_port_classes_and_verbs_match_atomic_spec() {
    let expected: [(&str, &[&str]); 20] = [
        ("display", &["place", "take"]),
        ("surface", &["place", "take"]),
        ("cargo", &["place", "take"]),
        ("storage", &["open", "close", "deposit", "withdraw"]),
        ("input", &["deposit", "withdraw"]),
        ("output", &["withdraw"]),
        ("fuel", &["deposit", "withdraw"]),
        ("seat", &["sit", "leave"]),
        ("rest", &["rest", "leave"]),
        ("station", &["begin", "craft", "leave"]),
        ("counter", &["trade", "leave"]),
        ("text", &["read"]),
        ("light", &["light", "extinguish"]),
        ("control", &["activate", "reset"]),
        ("door", &["open", "close"]),
        ("water", &["draw", "fill"]),
        ("resource", &["gather"]),
        ("passenger", &["board", "leave"]),
        ("helm", &["pilot", "leave"]),
        ("clue", &["inspect"]),
    ];

    let kinds = AtomicPortKind::standard_kinds();
    let table = AtomicPortKind::standard_port_verb_table();
    assert_eq!(kinds.len(), 20);
    assert_eq!(table.len(), 20);

    for (idx, (kind_str, verbs)) in expected.iter().enumerate() {
        let kind = &kinds[idx];
        assert_eq!(kind.as_str(), *kind_str);
        assert_eq!(AtomicPortKind::from_kind_str(kind_str), *kind);
        assert_eq!(kind.canonical_verbs(), *verbs);
        assert_eq!(table[idx], (*kind_str, *verbs));
        for verb in *verbs {
            assert!(kind.supports_verb(verb));
        }
    }

    // Explicitly verify seat and rest anchors forbid item placement.
    assert!(AtomicPortKind::Seat.is_seat_or_rest_anchor());
    assert!(AtomicPortKind::Rest.is_seat_or_rest_anchor());
    assert!(AtomicPortKind::Seat.forbids_item_placement());
    assert!(AtomicPortKind::Rest.forbids_item_placement());

    // Item placement ports allow placement.
    for placeable in [
        AtomicPortKind::Display,
        AtomicPortKind::Surface,
        AtomicPortKind::Cargo,
        AtomicPortKind::Storage,
        AtomicPortKind::Input,
        AtomicPortKind::Fuel,
    ] {
        assert!(!placeable.forbids_item_placement());
    }
}

#[test]
fn harvest_port_to_actor_and_place_actor_to_port_conserves_items() {
    let mut scene = AtomicScene::new();
    must_ok(
        scene.register_port("port_herb_patch", AtomicPortKind::Resource, 4, 5_000),
        "register resource port",
    );
    must_ok(
        scene.register_port("port_counter_shelf", AtomicPortKind::Display, 4, 5_000),
        "register display port",
    );
    must_ok(
        scene.register_actor("actor_aria", 8, 10_000),
        "register actor_aria",
    );
    must_ok(
        scene.seed_port_lot(
            "port_herb_patch",
            ItemLot::new("lot_cinder_herb_01", "item_cinder_herb", 5, 200, 0.9),
        ),
        "seed herb lot",
    );

    assert_eq!(scene.total_conserved_qty("lot_cinder_herb_01"), 5);

    // Phase 1 & 2: Harvest 3 herbs from resource port -> actor.
    let rev_before = must_some(scene.port_rev("port_herb_patch"), "port rev");
    let lease_h = must_ok(
        scene.reserve("port_herb_patch", "actor_aria", rev_before, 120, 100),
        "reserve herb patch",
    );
    let transfer_h = must_ok(
        scene.commit_harvest(
            lease_h.lease_id,
            "actor_aria",
            "lot_cinder_herb_01",
            3,
            CommitContext::clear_standing(1.2, 2.0),
            105,
            "gather",
        ),
        "commit harvest",
    );
    assert_eq!(
        transfer_h,
        Transfer {
            lot: "lot_cinder_herb_01".to_string(),
            qty: 3,
            from: "port_herb_patch".to_string(),
            to: "actor_aria".to_string(),
            reason: "gather".to_string(),
            rev: rev_before + 1,
        }
    );
    assert_eq!(scene.total_conserved_qty("lot_cinder_herb_01"), 5);
    assert_eq!(
        must_some(scene.port("port_herb_patch"), "herb port")
            .inventory
            .qty_of("lot_cinder_herb_01"),
        2
    );
    assert_eq!(
        must_some(scene.actor_inventory("actor_aria"), "aria inv").qty_of("lot_cinder_herb_01"),
        3
    );

    // Phase 1 & 2: Place 2 herbs from actor -> display port.
    let shelf_rev = must_some(scene.port_rev("port_counter_shelf"), "shelf rev");
    let lease_p = must_ok(
        scene.reserve("port_counter_shelf", "actor_aria", shelf_rev, 130, 110),
        "reserve display shelf",
    );
    let transfer_p = must_ok(
        scene.commit_place(
            lease_p.lease_id,
            "actor_aria",
            "lot_cinder_herb_01",
            2,
            CommitContext::clear_standing(0.9, 2.0),
            112,
            "place",
        ),
        "commit place",
    );
    assert_eq!(transfer_p.from, "actor_aria");
    assert_eq!(transfer_p.to, "port_counter_shelf");
    assert_eq!(transfer_p.qty, 2);
    assert_eq!(transfer_p.rev, shelf_rev + 1);
    assert_eq!(scene.total_conserved_qty("lot_cinder_herb_01"), 5);
    assert_eq!(scene.leases().active_count(), 0);
}

#[test]
fn seat_and_rest_anchors_forbid_item_placement() {
    let mut scene = AtomicScene::new();
    must_ok(
        scene.register_port("port_tavern_chair", AtomicPortKind::Seat, 1, 1_000),
        "register seat",
    );
    must_ok(
        scene.register_port("port_inn_bed", AtomicPortKind::Rest, 1, 1_000),
        "register rest",
    );
    must_ok(
        scene.register_actor("actor_borin", 4, 10_000),
        "register actor_borin",
    );
    must_ok(
        scene.seed_actor_lot(
            "actor_borin",
            ItemLot::new("lot_lantern_01", "item_lantern", 1, 800, 1.0),
        ),
        "seed lantern",
    );

    // Seeding directly onto seat/rest is also forbidden.
    assert_eq!(
        scene.seed_port_lot(
            "port_tavern_chair",
            ItemLot::new("lot_mug_01", "item_mug", 1, 300, 1.0),
        ),
        Err(LeaseRejectReason::SeatAnchorForbidsItem)
    );

    for port_id in ["port_tavern_chair", "port_inn_bed"] {
        let rev = must_some(scene.port_rev(port_id), "anchor rev");
        let lease = must_ok(
            scene.reserve(port_id, "actor_borin", rev, 200, 150),
            "reserve anchor",
        );
        let err = scene.commit_place(
            lease.lease_id,
            "actor_borin",
            "lot_lantern_01",
            1,
            CommitContext::clear_standing(0.8, 2.0),
            155,
            "place",
        );
        assert_eq!(err, Err(LeaseRejectReason::SeatAnchorForbidsItem));
        // Lease must be released on failure and item conserved in actor inventory.
        assert_eq!(scene.leases().active_count(), 0);
        assert_eq!(
            must_some(scene.actor_inventory("actor_borin"), "borin inv").qty_of("lot_lantern_01"),
            1
        );
    }
}

#[test]
fn last_item_contention_race_has_single_winner_and_zero_duplication() {
    let mut scene = AtomicScene::new();
    must_ok(
        scene.register_port("port_relic_pedestal", AtomicPortKind::Display, 2, 5_000),
        "register pedestal",
    );
    must_ok(
        scene.register_actor("actor_first", 4, 10_000),
        "register actor_first",
    );
    must_ok(
        scene.register_actor("actor_second", 4, 10_000),
        "register actor_second",
    );
    must_ok(
        scene.seed_port_lot(
            "port_relic_pedestal",
            ItemLot::new("lot_crown_shard", "item_crown_shard", 1, 450, 1.0),
        ),
        "seed last relic",
    );

    let initial_rev = must_some(scene.port_rev("port_relic_pedestal"), "initial rev");

    // First actor reserves at initial_rev.
    let lease_1 = must_ok(
        scene.reserve("port_relic_pedestal", "actor_first", initial_rev, 50, 10),
        "first reserves",
    );

    // While first holds lease, second actor cannot reserve the port.
    assert_eq!(
        scene.reserve("port_relic_pedestal", "actor_second", initial_rev, 50, 12),
        Err(LeaseRejectReason::AlreadyLeased)
    );

    // First actor commits harvest of the last item.
    let transfer = must_ok(
        scene.commit_harvest(
            lease_1.lease_id,
            "actor_first",
            "lot_crown_shard",
            1,
            CommitContext::clear_standing(1.0, 2.0),
            15,
            "take",
        ),
        "first commits",
    );
    assert_eq!(transfer.qty, 1);

    // Second actor retrying with stale revision fails with RevisionMismatch.
    assert_eq!(
        scene.reserve("port_relic_pedestal", "actor_second", initial_rev, 60, 16),
        Err(LeaseRejectReason::RevisionMismatch)
    );

    // Even with updated revision, attempting to harvest the empty port fails with InsufficientStock.
    let new_rev = must_some(scene.port_rev("port_relic_pedestal"), "updated rev");
    let lease_2 = must_ok(
        scene.reserve("port_relic_pedestal", "actor_second", new_rev, 60, 17),
        "second reserves updated rev",
    );
    assert_eq!(
        scene.commit_harvest(
            lease_2.lease_id,
            "actor_second",
            "lot_crown_shard",
            1,
            CommitContext::clear_standing(1.0, 2.0),
            18,
            "take",
        ),
        Err(LeaseRejectReason::InsufficientStock)
    );

    // Strict conservation: exactly 1 unit exists across the entire scene.
    assert_eq!(scene.total_conserved_qty("lot_crown_shard"), 1);
    assert_eq!(
        must_some(scene.actor_inventory("actor_first"), "first inv").qty_of("lot_crown_shard"),
        1
    );
    assert_eq!(
        must_some(scene.actor_inventory("actor_second"), "second inv").qty_of("lot_crown_shard"),
        0
    );
}

#[test]
fn disconnect_revokes_lease_and_frees_port() {
    let mut scene = AtomicScene::new();
    must_ok(
        scene.register_port("port_crate_01", AtomicPortKind::Storage, 4, 10_000),
        "register crate",
    );
    must_ok(
        scene.register_actor("actor_drop", 4, 10_000),
        "register actor_drop",
    );
    must_ok(
        scene.register_actor("actor_next", 4, 10_000),
        "register actor_next",
    );
    must_ok(
        scene.seed_port_lot(
            "port_crate_01",
            ItemLot::new("lot_ingot_iron", "item_iron_ingot", 2, 1_000, 0.85),
        ),
        "seed ingots",
    );

    let rev = must_some(scene.port_rev("port_crate_01"), "crate rev");
    let lease = must_ok(
        scene.reserve("port_crate_01", "actor_drop", rev, 200, 100),
        "drop reserves",
    );

    let revoked = scene.disconnect_actor("actor_drop");
    assert_eq!(revoked.len(), 1);
    assert_eq!(revoked[0].lease_id, lease.lease_id);
    assert!(!revoked[0].active);

    // Disconnected actor's late commit fails with Disconnected.
    assert_eq!(
        scene.commit_harvest(
            lease.lease_id,
            "actor_drop",
            "lot_ingot_iron",
            1,
            CommitContext::clear_standing(1.0, 2.0),
            105,
            "withdraw",
        ),
        Err(LeaseRejectReason::Disconnected)
    );

    // Next actor can immediately reserve and harvest.
    let lease_next = must_ok(
        scene.reserve("port_crate_01", "actor_next", rev, 200, 106),
        "next reserves after disconnect",
    );
    let tr = must_ok(
        scene.commit_harvest(
            lease_next.lease_id,
            "actor_next",
            "lot_ingot_iron",
            1,
            CommitContext::clear_standing(1.0, 2.0),
            107,
            "withdraw",
        ),
        "next commits",
    );
    assert_eq!(tr.to, "actor_next");
    assert_eq!(scene.total_conserved_qty("lot_ingot_iron"), 2);
}

#[test]
fn expired_lease_is_rejected_and_purged() {
    let mut table = LeaseTable::new();
    let lease = must_ok(
        table.reserve("port_chest", "actor_k", 1, 50, 40),
        "reserve lease",
    );
    assert_eq!(table.active_count(), 1);

    // Commit at tick 50 (at/past expiry) fails with LeaseExpired.
    assert_eq!(
        table.verify_and_commit(lease.lease_id, "actor_k", 1, 50),
        Err(LeaseRejectReason::LeaseExpired)
    );
    assert_eq!(table.active_count(), 0);

    // Reserve two more leases and purge expired at tick 80.
    let l1 = must_ok(table.reserve("port_a", "actor_k", 1, 75, 60), "reserve a");
    let _l2 = must_ok(table.reserve("port_b", "actor_k", 1, 95, 60), "reserve b");
    let expired = table.purge_expired(80);
    assert_eq!(expired.len(), 1);
    assert_eq!(expired[0].lease_id, l1.lease_id);
    assert_eq!(table.active_count(), 1);
}

#[test]
fn bad_posture_out_of_range_and_sweep_blocked_fail_cleanly() {
    let mut scene = AtomicScene::new();
    must_ok(
        scene.register_port("port_table_top", AtomicPortKind::Surface, 4, 5_000),
        "register surface",
    );
    must_ok(
        scene.register_actor("actor_mira", 4, 5_000),
        "register mira",
    );
    must_ok(
        scene.seed_port_lot(
            "port_table_top",
            ItemLot::new("lot_bread_01", "item_bread", 2, 300, 0.95),
        ),
        "seed bread",
    );

    let rev = must_some(scene.port_rev("port_table_top"), "table rev");

    // Bad posture (Seated, Prone, Stunned).
    for posture in [
        ActorPosture::Seated,
        ActorPosture::Resting,
        ActorPosture::Prone,
        ActorPosture::Stunned,
    ] {
        let lease = must_ok(
            scene.reserve("port_table_top", "actor_mira", rev, 200, 10),
            "reserve for posture test",
        );
        let ctx = CommitContext {
            distance_m: 1.0,
            max_reach_m: 2.0,
            sweep_clear: true,
            posture,
        };
        assert_eq!(
            scene.commit_harvest(lease.lease_id, "actor_mira", "lot_bread_01", 1, ctx, 12, "take"),
            Err(LeaseRejectReason::BadPosture)
        );
        assert_eq!(scene.leases().active_count(), 0);
    }

    // Out of range.
    let lease_oor = must_ok(
        scene.reserve("port_table_top", "actor_mira", rev, 200, 20),
        "reserve for range test",
    );
    assert_eq!(
        scene.commit_harvest(
            lease_oor.lease_id,
            "actor_mira",
            "lot_bread_01",
            1,
            CommitContext::clear_standing(3.5, 2.0),
            21,
            "take",
        ),
        Err(LeaseRejectReason::OutOfRange)
    );
    assert_eq!(scene.leases().active_count(), 0);

    // Sweep blocked.
    let lease_blk = must_ok(
        scene.reserve("port_table_top", "actor_mira", rev, 200, 25),
        "reserve for sweep test",
    );
    let blocked_ctx = CommitContext {
        distance_m: 1.0,
        max_reach_m: 2.0,
        sweep_clear: false,
        posture: ActorPosture::Crouching,
    };
    assert_eq!(
        scene.commit_harvest(
            lease_blk.lease_id,
            "actor_mira",
            "lot_bread_01",
            1,
            blocked_ctx,
            26,
            "take",
        ),
        Err(LeaseRejectReason::SweepBlocked)
    );
    assert_eq!(scene.leases().active_count(), 0);
    assert_eq!(scene.total_conserved_qty("lot_bread_01"), 2);
}

#[test]
fn weight_capacity_limits_and_inventory_rollback_conserve_mass() {
    let mut port = ContainerInventory::new("port_anvil_rack", 2, 10_000);
    let mut actor = ContainerInventory::new("actor_pack", 1, 1_500);

    must_ok(
        port.insert_lot(ItemLot::new("lot_ore", "item_ore", 2, 1_000, 0.8)),
        "insert ore",
    );
    must_ok(
        port.insert_lot(ItemLot::new("lot_gem", "item_gem", 1, 200, 1.0)),
        "insert gem",
    );

    // WeightExceeded: 2 * 1000g = 2000g > 1500g actor limit.
    assert_eq!(
        ContainerInventory::harvest_port_to_actor(&mut port, &mut actor, "lot_ore", 2, "take"),
        Err(LeaseRejectReason::WeightExceeded)
    );
    assert_eq!(port.qty_of("lot_ore"), 2);
    assert_eq!(actor.total_qty(), 0);

    // 1 * 1000g fits in actor pack (1/1 slot, 1000g/1500g).
    let tr1 = must_ok(
        ContainerInventory::harvest_port_to_actor(&mut port, &mut actor, "lot_ore", 1, "take"),
        "harvest 1 ore",
    );
    assert_eq!(tr1.qty, 1);

    // CapacityExceeded: actor has only 1 slot, already occupied by lot_ore.
    assert_eq!(
        ContainerInventory::harvest_port_to_actor(&mut port, &mut actor, "lot_gem", 1, "take"),
        Err(LeaseRejectReason::CapacityExceeded)
    );
    assert_eq!(port.qty_of("lot_gem"), 1);

    // Reserve + rollback leaves stock and rev unchanged.
    let rev_before = port.rev;
    let res_id = must_ok(port.reserve_out("lot_gem", 1, "actor_pack"), "reserve gem");
    assert_eq!(port.available_qty("lot_gem"), 0);
    assert!(port.rollback_reservation(res_id));
    assert_eq!(port.available_qty("lot_gem"), 1);
    assert_eq!(port.rev, rev_before);
}
