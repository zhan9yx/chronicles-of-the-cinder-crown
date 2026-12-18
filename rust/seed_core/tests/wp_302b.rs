//! Acceptance test suite for M3 Wave 302 Seat 302B:
//! Multi-Region Event Scheduler, Dormant Aggregation & Multi-Layer Navigation Graph.

use seed_core::INSTALLED_TICKETS;
use seed_core::dormant_region::{DormantRegionLedger, DormantRegionState};
use seed_core::nav_graph::{
    AgentNavCaps, NavGraph, NavMedium, NavNode, NavNodeId, PathValidation,
};
use seed_core::region_scheduler::{
    MigrationError, RegionEventKind, RegionScheduler, RegionTier, RegionWatermark,
};
use seed_core::world_gen::{DEFAULT_REGION_SPAN_VOXELS, RegionCoord, WorldGen};
use std::collections::BTreeSet;

#[test]
fn ticket_302b_is_registered_by_build_rs() {
    assert!(
        INSTALLED_TICKETS.contains(&"302B"),
        "build.rs must auto-register 302B when region_scheduler.rs and nav_graph.rs exist"
    );
}

#[test]
fn world_gen_deterministic_region_boundary_hooks_preserve_existing_api() {
    let wg_a = WorldGen::new(0x5EED_C0DE_0302, [0, 0], 48);
    let wg_b = WorldGen::new(0x5EED_C0DE_0302, [0, 0], 48);

    // Existing API remains deterministic
    assert_eq!(wg_a.sample_height(10, 10), wg_b.sample_height(10, 10));
    assert_eq!(wg_a.sample_biome(10, 10), wg_b.sample_biome(10, 10));

    // Region coordinate and boundary hooks are deterministic and symmetric
    let coord = wg_a.region_coord_for_voxel(64, -1, DEFAULT_REGION_SPAN_VOXELS);
    assert_eq!(coord, RegionCoord::new(1, -1));
    assert!(wg_a.is_on_region_boundary(0, 12, DEFAULT_REGION_SPAN_VOXELS));
    assert!(wg_a.is_on_region_boundary(63, 12, DEFAULT_REGION_SPAN_VOXELS));
    assert!(!wg_a.is_on_region_boundary(32, 32, DEFAULT_REGION_SPAN_VOXELS));

    let hook_a = wg_a.region_boundary_hook(1, -1, DEFAULT_REGION_SPAN_VOXELS);
    let hook_b = wg_b.region_boundary_hook(1, -1, DEFAULT_REGION_SPAN_VOXELS);
    assert_eq!(hook_a, hook_b);
    assert_eq!(hook_a.region_id, "region_1_-1");
    assert_eq!(hook_a.neighbor_ids.len(), 4);
    assert_eq!(hook_a.boundary_revision, 1);
}

#[test]
fn dormant_zero_day_and_zero_tick_idempotency() {
    let mut state = DormantRegionState::new("ash_outpost", 50);
    let before_state = state.clone();

    let delta_rest_zero = state.rest_days(0);
    assert!(delta_rest_zero.is_zero());
    assert_eq!(state, before_state);

    let delta_ticks_zero = state.advance_dormant(0, 100);
    assert!(delta_ticks_zero.is_zero());
    assert_eq!(state, before_state);

    let mut ledger = DormantRegionLedger::new();
    ledger.register_region(state.clone());
    let before_ledger = ledger.clone();

    // Zero-day rest and zero-tick advance on registered and unregistered regions mutate nothing
    let d1 = ledger.rest_days("ash_outpost", 0);
    let d2 = ledger.advance_dormant("ash_outpost", 0, 100);
    let d3 = ledger.rest_days("unregistered_far_camp", 0);
    let d4 = ledger.advance_dormant("unregistered_far_camp", 0, 100);
    assert!(d1.is_zero() && d2.is_zero() && d3.is_zero() && d4.is_zero());
    assert_eq!(ledger, before_ledger);
    assert!(ledger.get_region("unregistered_far_camp").is_none());

    // Multi-day advance preserves every crossed day boundary index
    let d_multi = ledger.advance_dormant("ash_outpost", 250, 100);
    assert_eq!(d_multi.days_applied, 3);
    assert_eq!(d_multi.crossed_day_boundaries, vec![1, 2, 3]);
    let updated = ledger.get_region("ash_outpost").expect("registered region");
    assert_eq!(updated.days_elapsed, 3);
    assert_eq!(updated.last_active_tick, 300);
}

#[test]
fn multi_region_event_calendar_never_skips_day_or_economic_boundaries() {
    // 100 ticks/day, 50 ticks/economic cycle, fine-step every 25 ticks
    let mut sched = RegionScheduler::new(100, 50).with_fine_step_interval(25);
    sched.register_region("region_0_0", RegionTier::NearFineStep, 0);
    sched.register_region("region_5_0", RegionTier::FarDormantAggregate, 0);

    // Zero-tick advance is a no-op
    assert!(sched.advance_until(0).is_empty());

    // Advance across 2 full days (200 ticks = 2 day boundaries + 4 economic boundaries)
    let events = sched.advance_until(200);
    assert!(!events.is_empty());

    // Verify strict deterministic (tick, region_id, seq) ordering
    for pair in events.windows(2) {
        let a = &pair[0];
        let b = &pair[1];
        let ord_a = (a.tick, a.region_id.as_str(), a.seq);
        let ord_b = (b.tick, b.region_id.as_str(), b.seq);
        assert!(ord_a < ord_b, "events must be strictly ordered by (tick, region_id, seq)");
    }

    for region_id in ["region_0_0", "region_5_0"] {
        let day_ticks: Vec<u64> = events
            .iter()
            .filter(|e| e.region_id == region_id && e.kind == RegionEventKind::DayBoundary)
            .map(|e| e.tick)
            .collect();
        let econ_ticks: Vec<u64> = events
            .iter()
            .filter(|e| e.region_id == region_id && e.kind == RegionEventKind::EconomicBoundary)
            .map(|e| e.tick)
            .collect();
        assert_eq!(
            day_ticks,
            vec![100, 200],
            "region {region_id} must not skip day boundaries"
        );
        assert_eq!(
            econ_ticks,
            vec![50, 100, 150, 200],
            "region {region_id} must not skip economic boundaries"
        );
    }

    // Near region emits fine steps; far region emits dormant aggregates only
    let near_fine = events
        .iter()
        .filter(|e| e.region_id == "region_0_0" && e.kind == RegionEventKind::FineStep)
        .count();
    let far_fine = events
        .iter()
        .filter(|e| e.region_id == "region_5_0" && e.kind == RegionEventKind::FineStep)
        .count();
    let far_agg = events
        .iter()
        .filter(|e| e.region_id == "region_5_0" && e.kind == RegionEventKind::DormantAggregate)
        .count();
    assert_eq!(near_fine, 8);
    assert_eq!(far_fine, 0);
    assert_eq!(far_agg, 4);

    let far_dormant = sched.dormant_state("region_5_0").expect("far region state");
    assert_eq!(far_dormant.days_elapsed, 2);
}

#[test]
fn two_phase_migrate_entity_and_simultaneous_dual_end_wake_preserve_single_identity() {
    let mut sched = RegionScheduler::new(100, 50);
    let wm_east_initial = sched.register_region("region_east", RegionTier::FarDormantAggregate, 0);
    let wm_west_initial = sched.register_region("region_west", RegionTier::FarDormantAggregate, 0);

    sched
        .spawn_entity("region_west", "caravan_01")
        .expect("spawn caravan_01");
    assert_eq!(sched.entity_occurrence_count("caravan_01"), 1);
    assert!(sched.verify_single_identity_invariant());

    // Simultaneous dual-end wake of region_west with the same pre-wake watermark
    let wake_1 = sched
        .activate("region_west", wm_west_initial.clone())
        .expect("first wake succeeds");
    let wake_2 = sched
        .activate("region_west", wm_west_initial.clone())
        .expect("second simultaneous wake is idempotent");
    assert_eq!(wake_1, wake_2);
    assert_eq!(sched.region_tier("region_west"), Some(RegionTier::NearFineStep));
    assert_eq!(sched.entity_occurrence_count("caravan_01"), 1);
    assert!(sched.verify_single_identity_invariant());

    // Also wake destination region_east from both ends
    let east_wake_1 = sched
        .activate("region_east", wm_east_initial.clone())
        .expect("east wake 1");
    let east_wake_2 = sched
        .activate("region_east", east_wake_1.clone())
        .expect("east wake 2");
    assert_eq!(east_wake_1, east_wake_2);

    // Stale watermark from revision 0 is rejected
    let stale_err = sched.activate(
        "region_west",
        RegionWatermark::new("region_west", 0, 0, 0),
    );
    assert!(matches!(stale_err, Err(MigrationError::StaleWatermark { .. })));

    // Phase 1 reserve locks out concurrent migration attempts with AlreadyMigrating
    let _pending = sched
        .reserve_migration("caravan_01", "region_west", "region_east")
        .expect("reserve succeeds");
    let dup_err = sched.migrate_entity("caravan_01", "region_west", "region_east");
    assert_eq!(
        dup_err,
        Err(MigrationError::AlreadyMigrating {
            entity_id: "caravan_01".to_string()
        })
    );
    assert_eq!(sched.entity_occurrence_count("caravan_01"), 1);

    // Phase 2 commit transfers atomically with zero ghosts
    let ticket = sched
        .commit_migration("caravan_01")
        .expect("commit succeeds");
    assert_eq!(ticket.from_region, "region_west");
    assert_eq!(ticket.to_region, "region_east");
    assert_eq!(sched.entity_region("caravan_01"), Some("region_east"));
    assert_eq!(sched.entity_occurrence_count("caravan_01"), 1);
    assert!(sched.verify_single_identity_invariant());

    // Boundary lock blocks return migration
    sched.set_boundary_locked("region_west", true);
    let locked_err = sched.migrate_entity("caravan_01", "region_east", "region_west");
    assert_eq!(
        locked_err,
        Err(MigrationError::BoundaryLocked {
            region_id: "region_west".to_string()
        })
    );
    sched.set_boundary_locked("region_west", false);

    // Migrating into a region that already owns the entity returns EntityAlreadyInDest
    let already_in_dest = sched.migrate_entity("caravan_01", "region_west", "region_east");
    assert_eq!(
        already_in_dest,
        Err(MigrationError::EntityAlreadyInDest {
            entity_id: "caravan_01".to_string(),
            to_region: "region_east".to_string()
        })
    );

    // Full two-phase migrate_entity back to region_west succeeds with single identity preserved
    let back_ticket = sched
        .migrate_entity("caravan_01", "region_east", "region_west")
        .expect("migrate back");
    assert_eq!(back_ticket.to_region, "region_west");
    assert_eq!(sched.entity_occurrence_count("caravan_01"), 1);
    assert!(sched.verify_single_identity_invariant());
}

#[test]
fn nav_graph_same_xz_multi_layer_separation() {
    let mut graph = NavGraph::new();
    // Same (x, z) = (1, 0) on floor 0 (y=0.0m) and floor 1 (y=4.0m)
    let f0_start = NavNodeId::new(0, 0, 0);
    let f0_mid = NavNodeId::new(1, 0, 0);
    let f0_stair = NavNodeId::new(2, 0, 0);
    let f1_stair = NavNodeId::new(2, 0, 1);
    let f1_mid = NavNodeId::new(1, 0, 1);

    graph.add_node(NavNode::walkable(f0_start, 0.0));
    graph.add_node(NavNode::walkable(f0_mid, 0.0));
    graph.add_node(NavNode::walkable(f0_stair, 0.0));
    graph.add_node(NavNode::walkable(f1_stair, 4.0));
    graph.add_node(NavNode::walkable(f1_mid, 4.0));

    graph.add_bidirectional_edge(f0_start, f0_mid, 1.0, None, false);
    graph.add_bidirectional_edge(f0_mid, f0_stair, 1.0, None, false);
    graph.add_bidirectional_edge(f0_stair, f1_stair, 2.5, None, false);
    graph.add_bidirectional_edge(f1_stair, f1_mid, 1.0, None, false);

    // Verify (1, 0) stores 2 distinct layers without conflation
    let stacked = graph.nodes_at_xz(1, 0);
    assert_eq!(stacked.len(), 2);
    assert_eq!(stacked[0].id.layer, 0);
    assert_eq!(stacked[1].id.layer, 1);

    let caps = AgentNavCaps::default();
    let path = graph
        .find_path(f0_start, f1_mid, &caps)
        .expect("path via stair");
    assert_eq!(path.nodes, vec![f0_start, f0_mid, f0_stair, f1_stair, f1_mid]);
    assert!((path.total_cost - 5.5).abs() < 1e-4);
}

#[test]
fn nav_graph_mid_transit_door_collapse_invalidates_and_reroutes_or_aborts() {
    let mut graph = NavGraph::new();
    let start = NavNodeId::new(0, 0, 0);
    let door = NavNodeId::new(1, 0, 0);
    let detour = NavNodeId::new(1, 1, 0);
    let goal = NavNodeId::new(2, 0, 0);

    graph.add_node(NavNode::walkable(start, 0.0));
    let mut door_node = NavNode::walkable(door, 0.0);
    door_node.door_perm = Some("citadel_key".to_string());
    graph.add_node(door_node);
    graph.add_node(NavNode::walkable(detour, 0.0));
    graph.add_node(NavNode::walkable(goal, 0.0));

    graph.add_bidirectional_edge(start, door, 1.0, Some("citadel_key".to_string()), false);
    graph.add_bidirectional_edge(door, goal, 1.0, None, false);
    graph.add_bidirectional_edge(start, detour, 2.0, None, false);
    graph.add_bidirectional_edge(detour, goal, 2.0, None, false);

    let mut perms = BTreeSet::new();
    perms.insert("citadel_key".to_string());
    let caps = AgentNavCaps {
        door_perms: perms,
        ..AgentNavCaps::default()
    };

    // Initial optimal path goes through door (cost 2.0)
    let initial = graph.find_path(start, goal, &caps).expect("initial path");
    assert_eq!(initial.nodes, vec![start, door, goal]);
    assert_eq!(graph.validate_path(&initial, &caps), PathValidation::Valid);

    // Mid-transit door collapse bumps revision and invalidates active path
    assert!(graph.collapse_door(door, 5));
    assert_eq!(
        graph.validate_path(&initial, &caps),
        PathValidation::Invalidated {
            invalid_node: door,
            recorded_revision: 1,
            current_revision: 5,
        }
    );

    // Reroute takes detour (cost 4.0)
    let rerouted = graph
        .reroute_or_abort(&initial, start, goal, &caps)
        .expect("detour available");
    assert_eq!(rerouted.nodes, vec![start, detour, goal]);

    // Collapsing the detour too forces a clean abort (None)
    assert!(graph.collapse_door(detour, 6));
    assert!(graph.reroute_or_abort(&rerouted, start, goal, &caps).is_none());
}

#[test]
fn nav_graph_frozen_bridge_melt_blocks_non_swimmers_and_reroutes() {
    let mut graph = NavGraph::new();
    let start = NavNodeId::new(0, 0, 0);
    let ice_bridge = NavNodeId::new(1, 0, 0);
    let stone_bridge = NavNodeId::new(1, 2, 0);
    let goal = NavNodeId::new(2, 0, 0);

    graph.add_node(NavNode::walkable(start, 1.0));
    let mut ice_node = NavNode::walkable(ice_bridge, 1.0);
    ice_node.medium = NavMedium::Ice;
    graph.add_node(ice_node);
    graph.add_node(NavNode::walkable(stone_bridge, 1.0));
    graph.add_node(NavNode::walkable(goal, 1.0));

    graph.add_bidirectional_edge(start, ice_bridge, 1.0, None, true);
    graph.add_bidirectional_edge(ice_bridge, goal, 1.0, None, true);
    graph.add_bidirectional_edge(start, stone_bridge, 3.0, None, true);
    graph.add_bidirectional_edge(stone_bridge, goal, 3.0, None, true);

    let walker = AgentNavCaps {
        can_swim: false,
        ..AgentNavCaps::default()
    };
    let swimmer = AgentNavCaps {
        can_swim: true,
        ..AgentNavCaps::default()
    };

    // Before melt, non-swimmer walks directly across the ice bridge (cost 2.0)
    let path_before = graph.find_path(start, goal, &walker).expect("ice path");
    assert_eq!(path_before.nodes, vec![start, ice_bridge, goal]);

    // Melt ice bridge -> transitions Ice -> Water and bumps revision
    assert!(graph.melt_ice_bridge(ice_bridge, 4));
    assert_eq!(
        graph.get_node(ice_bridge).map(|n| (n.medium, n.revision)),
        Some((NavMedium::Water, 4))
    );

    // Non-swimmer's path is invalidated immediately and reroutes over stone bridge
    assert!(matches!(
        graph.validate_path(&path_before, &walker),
        PathValidation::Invalidated {
            invalid_node,
            recorded_revision: 1,
            current_revision: 4,
        } if invalid_node == ice_bridge
    ));
    let walker_reroute = graph
        .reroute_or_abort(&path_before, start, goal, &walker)
        .expect("walker reroutes over stone bridge");
    assert_eq!(walker_reroute.nodes, vec![start, stone_bridge, goal]);

    // Swimmer can still cross the melted water channel with a refreshed path revision
    let swimmer_path = graph
        .find_path(start, goal, &swimmer)
        .expect("swimmer crosses water");
    assert_eq!(swimmer_path.nodes, vec![start, ice_bridge, goal]);
    assert_eq!(swimmer_path.node_revisions.get(&ice_bridge), Some(&4));
}
