//! Integration tests for M2 Wave 211 Seat 211A: Structural Destruction & Voxel Edits.
//! Covers all 7 Blueprint §3.3 `211A` scenarios.

use seed_core::fracture::{FractureConfig, FractureDropGuard, solve_fracture};
use seed_core::kernel::{RejectCode, Scope};
use seed_core::structure::{
    BrickSleepState, CollapseReason, MaterialStrengthTable, StructureConfig, SupportSummary,
    analyze_structure,
};
use seed_core::voxel_edits::{
    DIRTY_BOUNDARY_HALO, DIRTY_WATER_COUPLING, EditBrush, EditableVoxelWorld,
    cancel_planned_edit, commit_planned_edit, plan_edit,
};
use seed_core::voxel_field::VoxelCell;
use seed_core::water_budget::LiquidKind;
use std::collections::BTreeMap;

const MAT_STONE: u16 = 1;
const MAT_WOOD: u16 = 2;

fn test_scope() -> Scope {
    Scope::new("cinder_crown", 1, 0, "citadel_bridge", 1)
}

fn fill_box(
    world: &mut EditableVoxelWorld,
    min: [i32; 3],
    max: [i32; 3],
    palette_index: u32,
    material_id: u16,
) {
    let cell = VoxelCell::solid(palette_index, material_id);
    for x in min[0]..=max[0] {
        for y in min[1]..=max[1] {
            for z in min[2]..=max[2] {
                world.field_mut().set_voxel(x, y, z, cell);
            }
        }
    }
}

/// Scenario 1: Removing a non-load-bearing ornament/trim leaves the rest intact (0 collapse).
#[test]
fn wp211a_scenario_1_remove_ornament_zero_collapse() {
    let mut world = EditableVoxelWorld::new(test_scope(), 0.125);
    // Solid stone wall from x=2..=8, y=0..=5, z=4
    fill_box(&mut world, [2, 0, 4], [8, 5, 4], 1, MAT_STONE);
    // Non-load-bearing decorative finial/trim on top of the wall at (5, 6, 4) and (5, 7, 4)
    fill_box(&mut world, [5, 6, 4], [5, 7, 4], 2, MAT_WOOD);

    let initial_voxels = world.field().solid_voxel_count();
    let brush = EditBrush::carve_box([5, 6, 4], [5, 7, 4]);
    let planned = match plan_edit(&mut world, &brush, 0) {
        Ok(p) => p,
        Err(err) => panic!("expected plan_edit to succeed: {err}"),
    };

    assert!(!planned.structure.has_collapse());
    assert_eq!(planned.structure.unsupported_voxel_count, 0);
    assert!(planned.structure.unsupported_components.is_empty());
    assert!(planned.fracture.debris_chunks.is_empty());
    assert_eq!(planned.fracture.removed_voxels, 2);
    assert_eq!(planned.fracture.salvaged_voxels, 2);
    assert!(planned.fracture.is_conserved());
    assert_eq!(world.field().solid_voxel_count(), initial_voxels - 2);
    assert_eq!(planned.edit_set.base_rev, 0);
    assert_eq!(planned.edit_set.rev, 1);
    assert!(planned.edit_set.validate().is_ok());
}

/// Scenario 2: Removing the last load-bearing column triggers deterministic collapse of upper mass.
#[test]
fn wp211a_scenario_2_remove_last_column_deterministic_collapse() {
    let build_world = || {
        let mut world = EditableVoxelWorld::new(test_scope(), 0.125);
        // Single load-bearing stone column at x=6, z=6, y=0..=3
        fill_box(&mut world, [6, 0, 6], [6, 3, 6], 1, MAT_STONE);
        // Heavy upper stone platform/roof resting on top of the column: x=4..=8, y=4, z=4..=8 (25 voxels)
        fill_box(&mut world, [4, 4, 4], [8, 4, 8], 1, MAT_STONE);
        world
    };

    let mut world_a = build_world();
    let mut world_b = build_world();

    // Carve out the base of the only column at (6, 1, 6)
    let brush = EditBrush::carve_single([6, 1, 6]);
    let planned_a = match plan_edit(&mut world_a, &brush, 0) {
        Ok(p) => p,
        Err(err) => panic!("plan_edit A failed: {err}"),
    };
    let planned_b = match plan_edit(&mut world_b, &brush, 0) {
        Ok(p) => p,
        Err(err) => panic!("plan_edit B failed: {err}"),
    };

    assert!(planned_a.structure.has_collapse());
    assert_eq!(planned_a.structure.unsupported_components.len(), 1);
    assert_eq!(
        planned_a.structure.unsupported_components[0].reason,
        CollapseReason::DisconnectedFromSupport
    );
    // Upper column stubs (6,2,6) and (6,3,6) + 25 roof voxels = 27 collapsed voxels
    assert_eq!(planned_a.structure.unsupported_voxel_count, 27);
    assert_eq!(planned_a.fracture.salvaged_voxels, 1);
    assert_eq!(planned_a.fracture.debris_voxels, 27);
    assert_eq!(planned_a.fracture.removed_voxels, 28);
    assert!(planned_a.fracture.is_conserved());
    assert!(!planned_a.fracture.debris_chunks.is_empty());

    // Exact determinism across independent runs
    assert_eq!(planned_a.structure, planned_b.structure);
    assert_eq!(planned_a.fracture, planned_b.fracture);
    assert_eq!(planned_a.edit_set, planned_b.edit_set);
    // Only the grounded base voxel (6, 0, 6) remains standing
    assert_eq!(world_a.field().solid_voxel_count(), 1);
    assert!(world_a.field().is_solid(6, 0, 6));
}

/// Scenario 3: Cross-brick arch bridge stays supported via compressive arch path across brick seam
/// until the keystone fails.
#[test]
fn wp211a_scenario_3_cross_brick_arch_bridge() {
    let mut world = EditableVoxelWorld::new(test_scope(), 0.125);
    // Build a stepped stone arch bridge spanning brick (0,0,0) [x=10..=15] to brick (1,0,0) [x=16..=21]
    // Left abutment in brick (0,0,0) at x=10, y=0..=2
    fill_box(&mut world, [10, 0, 4], [10, 2, 4], 1, MAT_STONE);
    // Left rising arch ribs
    fill_box(&mut world, [11, 2, 4], [11, 3, 4], 1, MAT_STONE);
    fill_box(&mut world, [12, 3, 4], [12, 4, 4], 1, MAT_STONE);
    fill_box(&mut world, [13, 4, 4], [15, 4, 4], 1, MAT_STONE); // x=15 is brick 0 seam!
    // Right rising arch ribs in brick (1,0,0)
    fill_box(&mut world, [16, 4, 4], [18, 4, 4], 1, MAT_STONE); // x=16 is brick 1 seam!
    fill_box(&mut world, [19, 3, 4], [19, 4, 4], 1, MAT_STONE);
    fill_box(&mut world, [20, 2, 4], [20, 3, 4], 1, MAT_STONE);
    // Right abutment in brick (1,0,0) at x=21, y=0..=2
    fill_box(&mut world, [21, 0, 4], [21, 2, 4], 1, MAT_STONE);

    // Full cross-brick structural check: arch stays 100% supported across the x=15 | x=16 seam!
    let analysis_intact = analyze_structure(
        world.field(),
        world.structure_config(),
        None,
        &BTreeMap::new(),
    );
    assert!(!analysis_intact.has_collapse());
    assert_eq!(analysis_intact.unsupported_voxel_count, 0);
    assert!(analysis_intact.arch_supported_voxel_count > 0);
    assert_eq!(analysis_intact.awake_bricks, vec![[0, 0, 0], [1, 0, 0]]);

    // Now carve the keystone at the brick boundary (15, 4, 4).
    // Boundary propagation wakes brick [1, 0, 0] automatically!
    let brush = EditBrush::carve_single([15, 4, 4]);
    let planned = match plan_edit(&mut world, &brush, 0) {
        Ok(p) => p,
        Err(err) => panic!("keystone carve failed: {err}"),
    };

    // Both bricks [0,0,0] and [1,0,0] must be in EditSet.bricks due to seam propagation
    let brick_coords: Vec<[i32; 3]> = planned.edit_set.bricks.iter().map(|b| b.coord).collect();
    assert!(brick_coords.contains(&[0, 0, 0]));
    assert!(brick_coords.contains(&[1, 0, 0]));
    let nb_brick = planned
        .edit_set
        .bricks
        .iter()
        .find(|b| b.coord == [1, 0, 0]);
    assert!(nb_brick.is_some());
    if let Some(b) = nb_brick {
        assert_ne!(b.dirty_mask & DIRTY_BOUNDARY_HALO, 0);
    }

    // With keystone gone, compressive arch thrust is broken; inner unsupported spans collapse!
    assert!(planned.structure.has_collapse());
    assert!(planned.structure.unsupported_voxel_count > 0);
    assert!(planned.fracture.is_conserved());
}

/// Scenario 4: Dormant neighbor brick remains sleeping when unaffected by interior edits,
/// and unloaded neighbor bricks with conservative SupportSummary do not trigger false collapse.
#[test]
fn wp211a_scenario_4_dormant_neighbor_stays_sleeping() {
    let mut world = EditableVoxelWorld::new(test_scope(), 0.125);
    // Structure A in interior of brick (0, 0, 0): x=4..=6, y=0..=3, z=4
    fill_box(&mut world, [4, 0, 4], [6, 3, 4], 1, MAT_STONE);
    // Structure B in neighbor brick (1, 0, 0): x=18..=20, y=0..=3, z=4
    fill_box(&mut world, [18, 0, 4], [20, 3, 4], 1, MAT_STONE);

    // Edit an interior voxel of brick (0, 0, 0) at (5, 3, 4) — not on the x=15 boundary!
    let brush = EditBrush::carve_single([5, 3, 4]);
    let planned = match plan_edit(&mut world, &brush, 0) {
        Ok(p) => p,
        Err(err) => panic!("interior carve failed: {err}"),
    };

    assert!(planned.structure.is_brick_awake([0, 0, 0]));
    assert!(planned.structure.is_brick_sleeping([1, 0, 0]));
    assert_eq!(
        planned.structure.brick_states.get(&[1, 0, 0]),
        Some(&BrickSleepState::Sleeping)
    );
    assert!(!planned.structure.has_collapse());
    // Brick [1, 0, 0] was not dirtied and its revision remains 0
    assert_eq!(world.brick_revision([1, 0, 0]), 0);
    assert!(!planned.edit_set.bricks.iter().any(|b| b.coord == [1, 0, 0]));

    // Also verify conservative SupportSummary prevents false collapse at an unloaded brick boundary
    let mut edge_world = EditableVoxelWorld::new(test_scope(), 0.125);
    // Floating stone lintel touching brick (1, 0, 0) boundary at x=15, y=5, z=5
    fill_box(&mut edge_world, [14, 5, 5], [15, 5, 5], 1, MAT_STONE);
    let mut summaries = BTreeMap::new();
    summaries.insert([1, 0, 0], SupportSummary::conservative_dormant([1, 0, 0]));

    let edge_analysis = analyze_structure(
        edge_world.field(),
        &StructureConfig::default(),
        None,
        &summaries,
    );
    assert!(!edge_analysis.has_collapse());
    assert_eq!(edge_analysis.unsupported_voxel_count, 0);
}

/// Helper to build a watertight 5x4x5 stone water basin (interior cavity x=3..=5, y=2..=3, z=3..=5).
fn build_water_basin_world() -> EditableVoxelWorld {
    let mut world = EditableVoxelWorld::new(test_scope(), 0.125);
    // Ground foundation at y=0
    fill_box(&mut world, [2, 0, 2], [6, 0, 6], 1, MAT_STONE);
    // Basin bottom at y=1
    fill_box(&mut world, [2, 1, 2], [6, 1, 6], 1, MAT_STONE);
    // Four perimeter walls y=2..=4
    fill_box(&mut world, [2, 2, 2], [6, 4, 2], 1, MAT_STONE); // -Z wall
    fill_box(&mut world, [2, 2, 6], [6, 4, 6], 1, MAT_STONE); // +Z wall
    fill_box(&mut world, [2, 2, 2], [2, 4, 6], 1, MAT_STONE); // -X wall
    fill_box(&mut world, [6, 2, 2], [6, 4, 6], 1, MAT_STONE); // +X wall

    let report = world.register_water_basin(
        "courtyard_basin",
        "basin_interior",
        "under_floor_drain",
        [4, 2, 4],
        4,
        LiquidKind::Water,
        Some("store_courtyard".to_string()),
    );
    assert!(report.is_watertight);
    assert!(report.cavity_voxel_count > 0);
    world
}

/// Scenario 5 & Scenario 6:
/// - Scenario 6: Breaching pool/trough bottom triggers watertightness loss + PortalChange + water_revision bump.
/// - Scenario 5: Sealing the breach hole / rebuilding restores stability & watertightness and bumps water_revision cleanly.
#[test]
fn wp211a_scenarios_5_and_6_breach_and_seal_water_basin() {
    let mut world = build_water_basin_world();
    assert_eq!(world.water_revision(), 0);

    // Scenario 6: Breach the basin bottom (y=0 and y=1 at x=4, z=4) so water drains out the bottom.
    let breach_brush = EditBrush::carve_box([4, 0, 4], [4, 1, 4]);
    let breached = match plan_edit(&mut world, &breach_brush, 0) {
        Ok(p) => p,
        Err(err) => panic!("breach edit failed: {err}"),
    };

    assert_eq!(breached.edit_set.water_revision, 1);
    assert_eq!(world.water_revision(), 1);
    assert_eq!(breached.water_breaches.len(), 1);
    assert!(breached.water_breaches[0].breached);
    assert!(!breached.water_breaches[0].restored);
    assert!(breached.water_breaches[0].leak_point.is_some());
    assert_eq!(breached.edit_set.portal_changes.len(), 1);
    assert_eq!(
        breached.edit_set.portal_changes[0].portal_id,
        "water_breach:courtyard_basin"
    );
    assert!(breached.edit_set.portal_changes[0].open_state);
    assert_eq!(breached.edit_set.portal_changes[0].room_a, "basin_interior");
    assert_eq!(
        breached.edit_set.portal_changes[0].room_b,
        "under_floor_drain"
    );
    assert!(
        breached
            .edit_set
            .bricks
            .iter()
            .any(|b| (b.dirty_mask & DIRTY_WATER_COUPLING) != 0)
    );

    // Scenario 5: Seal the breach hole by rebuilding the stone bottom at (4, 0..=1, 4).
    let seal_brush = EditBrush::place_box([4, 0, 4], [4, 1, 4], 1, MAT_STONE);
    let sealed = match plan_edit(&mut world, &seal_brush, 1) {
        Ok(p) => p,
        Err(err) => panic!("seal edit failed: {err}"),
    };

    assert!(!sealed.structure.has_collapse());
    assert_eq!(sealed.edit_set.water_revision, 2);
    assert_eq!(world.water_revision(), 2);
    assert_eq!(sealed.water_breaches.len(), 1);
    assert!(!sealed.water_breaches[0].breached);
    assert!(sealed.water_breaches[0].restored);
    assert!(sealed.water_breaches[0].leak_point.is_none());
    assert_eq!(sealed.edit_set.portal_changes.len(), 1);
    assert!(!sealed.edit_set.portal_changes[0].open_state);
    assert!(
        world
            .basin_probe("courtyard_basin")
            .map_or(false, |p| p.was_watertight)
    );
}

/// Scenario 7: Cancelling an edit conserves 100% resources & voxels, and duplicate
/// fracture chunk_id / edit_revision never double-drops loot or resources.
#[test]
fn wp211a_scenario_7_cancel_conservation_and_idempotent_drops() {
    let mut world = build_water_basin_world();
    world.set_enforce_inventory(true);
    world.set_resource_count(MAT_STONE, 50);

    let initial_voxels = world.field().solid_voxel_count();
    let initial_stone = world.resource_count(MAT_STONE);
    let initial_rev = world.revision();
    let initial_water_rev = world.water_revision();

    // 7a. Plan a placement edit consuming stone, then cancel -> 100% resources & voxels restored!
    let place_brush = EditBrush::place_box([2, 5, 2], [6, 5, 2], 1, MAT_STONE);
    let planned_place = match plan_edit(&mut world, &place_brush, initial_rev) {
        Ok(p) => p,
        Err(err) => panic!("place edit failed: {err}"),
    };
    assert_eq!(world.resource_count(MAT_STONE), initial_stone - 5);
    assert_eq!(world.field().solid_voxel_count(), initial_voxels + 5);

    let cancel_place = match cancel_planned_edit(&mut world, planned_place) {
        Ok(c) => c,
        Err(err) => panic!("cancel place edit failed: {err}"),
    };
    assert_eq!(cancel_place.restored_voxels, 5);
    assert_eq!(cancel_place.restored_revision, initial_rev);
    assert_eq!(cancel_place.restored_water_revision, initial_water_rev);
    assert_eq!(world.resource_count(MAT_STONE), initial_stone);
    assert_eq!(world.field().solid_voxel_count(), initial_voxels);
    assert_eq!(world.revision(), initial_rev);
    assert_eq!(world.water_revision(), initial_water_rev);

    // 7b. Plan a destructive breach edit, then cancel -> basin watertightness & water_revision fully restored!
    let breach_brush = EditBrush::carve_box([4, 0, 4], [4, 1, 4]);
    let planned_breach = match plan_edit(&mut world, &breach_brush, initial_rev) {
        Ok(p) => p,
        Err(err) => panic!("breach edit failed: {err}"),
    };
    assert_eq!(world.water_revision(), initial_water_rev + 1);
    assert!(!world.basin_probe("courtyard_basin").map_or(true, |p| p.was_watertight));

    let cancel_breach = match cancel_planned_edit(&mut world, planned_breach) {
        Ok(c) => c,
        Err(err) => panic!("cancel breach failed: {err}"),
    };
    assert_eq!(cancel_breach.restored_voxels, 2);
    assert_eq!(world.field().solid_voxel_count(), initial_voxels);
    assert_eq!(world.water_revision(), initial_water_rev);
    assert!(world.basin_probe("courtyard_basin").map_or(false, |p| p.was_watertight));

    // 7c. Commit a carve edit and verify idempotent drop guard blocks duplicate drops on replay!
    let carve_brush = EditBrush::carve_box([2, 4, 2], [3, 4, 2]);
    let planned_carve = match plan_edit(&mut world, &carve_brush, initial_rev) {
        Ok(p) => p,
        Err(err) => panic!("carve edit failed: {err}"),
    };
    let commit_1 = match commit_planned_edit(&mut world, &planned_carve) {
        Ok(r) => r,
        Err(err) => panic!("first commit failed: {err}"),
    };
    assert!(!commit_1.drop_claim.duplicate_revision);
    assert_eq!(commit_1.drop_claim.claimed_salvage_voxels, 2);
    assert_eq!(world.resource_count(MAT_STONE), initial_stone + 2);

    // Replaying commit on the same PlannedEdit MUST NOT double-drop salvage or debris!
    let commit_2 = match commit_planned_edit(&mut world, &planned_carve) {
        Ok(r) => r,
        Err(err) => panic!("second commit failed: {err}"),
    };
    assert!(commit_2.drop_claim.duplicate_revision);
    assert_eq!(commit_2.drop_claim.claimed_salvage_voxels, 0);
    assert!(commit_2.drop_claim.claimed_salvage.is_empty());
    assert_eq!(world.resource_count(MAT_STONE), initial_stone + 2);

    // Also verify solve_fracture directly rejects duplicate edit_revision and duplicate chunk_id
    let mut guard = FractureDropGuard::new();
    let table = MaterialStrengthTable::builtin_defaults();
    let cfg = FractureConfig::default();
    let mined = vec![([1, 1, 1], MAT_STONE)];
    let detached = vec![vec![
        ([2, 2, 2], MAT_STONE),
        ([2, 2, 3], MAT_STONE),
        ([2, 3, 2], MAT_STONE),
        ([2, 3, 3], MAT_STONE),
    ]];

    let first = solve_fracture(42, &mined, &detached, &table, &cfg, &mut guard);
    assert!(!first.duplicate_suppressed);
    assert_eq!(first.removed_voxels, 5);
    assert_eq!(first.salvaged_voxels, 1);
    assert_eq!(first.debris_voxels, 4);
    assert!(first.is_conserved());

    let replay = solve_fracture(42, &mined, &detached, &table, &cfg, &mut guard);
    assert!(replay.duplicate_suppressed);
    assert_eq!(replay.removed_voxels, 0);
    assert!(replay.debris_chunks.is_empty());
    assert!(replay.salvage_drops.is_empty());
    assert!(replay.is_conserved());

    // Stale revision check
    let stale_err = plan_edit(&mut world, &carve_brush, 0);
    assert!(matches!(
        stale_err,
        Err(ref r) if r.code == RejectCode::StaleRevision
    ));
}
