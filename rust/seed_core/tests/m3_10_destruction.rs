use seed_core::fracture::DamageKind;
use seed_core::kernel::Scope;
use seed_core::serde_json::{self, Value};
use seed_core::structure::{
    CollapseReason, StructureKind, StructureSpec, StructureStatus, VoxelBounds,
};
use seed_core::terrain_jobs::{
    ChunkBuildOutput, ChunkCoord, ChunkJobScheduler, CommitDecision, MAX_EDIT_REBUILD_BATCH,
};
use seed_core::voxel_edits::{
    CollisionDirtyChunk, DIRTY_BOUNDARY_HALO, EditShape, JournalVoxel, RouteSpec, RouteState,
    VoxelEditBaseline, VoxelEditCommand, VoxelEditJournal, VoxelJournalError,
};
use seed_core::voxel_field::{VoxelCell, VoxelField};
use std::collections::BTreeSet;

const STONE: u16 = 2;
const TIMBER: u16 = 5;
const BRICK: u16 = 6;
const IRON: u16 = 11;
const EARTH: u16 = 23;

fn voxel(coord: [i32; 3], material_id: u16) -> JournalVoxel {
    JournalVoxel {
        coord,
        palette_index: u32::from(material_id),
        material_id,
    }
}

fn baseline(voxels: Vec<JournalVoxel>) -> VoxelEditBaseline {
    VoxelEditBaseline {
        scope: Scope::new("cinder_crown", 1, 0, "ford", 1),
        voxel_size_meters: 0.25,
        ground_anchor: Default::default(),
        voxels,
        structures: vec![],
        routes: vec![],
    }
}

fn bridge() -> VoxelEditBaseline {
    let deck: BTreeSet<_> = (14..=34).map(|x| [x, 3, 1]).collect();
    let mut voxels: Vec<_> = deck.iter().map(|&coord| voxel(coord, STONE)).collect();
    for x in [14, 34] {
        voxels.extend((0..3).map(|y| voxel([x, y, 1], STONE)));
    }
    let mut site = baseline(voxels);
    site.structures.push(StructureSpec {
        id: "ford-bridge".into(),
        kind: StructureKind::Bridge,
        cells: site.voxels.iter().map(|v| v.coord).collect(),
        breach_cells: deck.clone(),
    });
    site.routes.push(RouteSpec {
        id: "trade-ford".into(),
        structure_id: Some("ford-bridge".into()),
        required_floor: deck,
        clearance: Default::default(),
    });
    site
}

fn carve(min: [i32; 3], max: [i32; 3]) -> VoxelEditCommand {
    VoxelEditCommand::Carve {
        bounds: VoxelBounds { min, max },
        shape: EditShape::Box,
    }
}

fn hit(min: [i32; 3], max: [i32; 3], damage_kind: DamageKind, intensity: u32) -> VoxelEditCommand {
    VoxelEditCommand::Damage {
        bounds: VoxelBounds { min, max },
        shape: EditShape::Box,
        damage_kind,
        intensity,
    }
}

fn place(coord: [i32; 3], material: u16) -> VoxelEditCommand {
    VoxelEditCommand::Place {
        bounds: VoxelBounds {
            min: coord,
            max: coord,
        },
        palette_index: u32::from(material),
        material_id: material,
    }
}

fn solid(journal: &VoxelEditJournal, [x, y, z]: [i32; 3]) -> bool {
    journal.field().is_solid(x, y, z)
}

#[test]
fn explosive_cuts_foundations_and_detaches_entire_cross_brick_span() {
    let mut journal = VoxelEditJournal::new(bridge()).unwrap();
    let receipt = journal
        .apply(0, hit([14, 1, 1], [34, 1, 1], DamageKind::Explosive, 2500))
        .unwrap();
    assert_eq!(receipt.clusters.len(), 1);
    let cluster = &receipt.clusters[0];
    assert_eq!(cluster.reason, CollapseReason::DisconnectedFromSupport);
    assert_eq!(cluster.voxels.len(), 23);
    assert_eq!(cluster.id.len(), 16);
    assert!(cluster.mass_kg > 0.0);
    assert_eq!(
        cluster.bounds,
        VoxelBounds {
            min: [14, 2, 1],
            max: [34, 3, 1]
        }
    );
    let event = &receipt.structure_events[0];
    assert_eq!(event.bridge_id.as_deref(), Some("ford-bridge"));
    assert_eq!(event.previous, StructureStatus::Intact);
    assert_eq!(event.status, StructureStatus::Collapsed);
    assert_eq!(event.repair_materials[&STONE], 25);
    assert_eq!(event.debris_bounds, Some(cluster.bounds));
    assert_eq!(event.affected_route_ids, ["trade-ford"]);
    assert_eq!(receipt.route_disruptions[0].status, RouteState::Severed);
    assert_eq!(
        receipt
            .nav_dirty
            .iter()
            .map(|dirty| dirty.brick[0])
            .collect::<Vec<_>>(),
        [0, 1, 2]
    );
    assert!(
        receipt
            .collision_dirty
            .iter()
            .any(|dirty| dirty.brick == [1, 0, 0] && dirty.remove_collision)
    );
    assert_eq!(journal.field().solid_voxel_count(), 2);
}

#[test]
fn single_abutment_cannot_keep_a_long_stone_cantilever() {
    let mut journal = VoxelEditJournal::new(bridge()).unwrap();
    let receipt = journal.apply(0, carve([14, 1, 1], [14, 1, 1])).unwrap();
    assert_eq!(
        receipt.clusters[0].reason,
        CollapseReason::CantileverExceeded
    );
    assert!(!solid(&journal, [31, 3, 1]));
    assert!(solid(&journal, [32, 3, 1]));
    assert!(solid(&journal, [34, 2, 1]));
    assert_eq!(
        journal.route_status("trade-ford"),
        Some(RouteState::Severed)
    );
}

#[test]
fn impact_fire_and_axe_respect_runtime_materials() {
    let materials = [STONE, TIMBER, BRICK, IRON, EARTH];
    let mut journal = VoxelEditJournal::new(baseline(
        materials
            .into_iter()
            .enumerate()
            .map(|(x, mat)| voxel([x as i32, 0, 0], mat))
            .collect(),
    ))
    .unwrap();
    journal
        .apply(0, hit([0, 0, 0], [4, 0, 0], DamageKind::Impact, 600))
        .unwrap();
    assert!(!solid(&journal, [4, 0, 0]));
    journal
        .apply(1, hit([0, 0, 0], [4, 0, 0], DamageKind::Fire, 1500))
        .unwrap();
    assert!(!solid(&journal, [1, 0, 0]));
    assert!(solid(&journal, [0, 0, 0]));
    assert!(solid(&journal, [2, 0, 0]));
    journal
        .apply(2, hit([0, 0, 0], [4, 0, 0], DamageKind::Axe, 2400))
        .unwrap();
    assert!(!solid(&journal, [2, 0, 0]));
    assert!(solid(&journal, [0, 0, 0]));
    assert!(solid(&journal, [3, 0, 0]));
}

#[test]
fn rebuilding_progresses_from_damaged_to_breached_to_collapsed_and_back() {
    let coords = [[0, 0, 0], [0, 1, 0], [0, 2, 0], [1, 0, 0], [1, 1, 0]];
    let mut site = baseline(
        coords
            .into_iter()
            .map(|coord| voxel(coord, STONE))
            .collect(),
    );
    site.structures.push(StructureSpec {
        id: "workshop".into(),
        kind: StructureKind::Building,
        cells: coords.into_iter().collect(),
        breach_cells: BTreeSet::from([[1, 1, 0]]),
    });
    let mut journal = VoxelEditJournal::new(site).unwrap();
    let scar = hit([1, 1, 0], [1, 1, 0], DamageKind::Impact, 17500);
    let event = &journal.apply(0, scar.clone()).unwrap().structure_events[0];
    assert_eq!(event.status, StructureStatus::Damaged);
    assert_eq!(event.repair_materials[&STONE], 1);
    let second = journal.apply(1, scar).unwrap();
    assert_eq!(second.structure_events[0].status, StructureStatus::Breached);
    assert_eq!(
        second.structure_events[0].building_id.as_deref(),
        Some("workshop")
    );
    let third = journal.apply(2, carve([0, 1, 0], [0, 1, 0])).unwrap();
    assert_eq!(third.structure_events[0].status, StructureStatus::Collapsed);
    assert_eq!(third.structure_events[0].repair_materials[&STONE], 3);

    journal.apply(3, place([0, 1, 0], STONE)).unwrap();
    journal.apply(4, place([0, 2, 0], STONE)).unwrap();
    journal.apply(5, place([1, 1, 0], STONE)).unwrap();
    let status = journal.structure_status("workshop").unwrap();
    assert_eq!(status.status, StructureStatus::Intact);
    assert!(status.repair_materials.is_empty());
}

#[test]
fn settled_rubble_blocks_and_excavation_reopens_doorway() {
    let floor = [-1, 0, 0];
    let clearance = [-1, 1, 0];
    let mut site = baseline(vec![voxel(floor, EARTH)]);
    site.routes.push(RouteSpec {
        id: "alley-door".into(),
        structure_id: None,
        required_floor: BTreeSet::from([floor]),
        clearance: BTreeSet::from([clearance]),
    });
    let mut journal = VoxelEditJournal::new(site).unwrap();
    let rubble = VoxelEditCommand::SettleRubble {
        bounds: VoxelBounds {
            min: clearance,
            max: clearance,
        },
        palette_index: 2,
        material_id: STONE,
    };
    let blocked = journal.apply(0, rubble.clone()).unwrap();
    assert_eq!(blocked.route_disruptions[0].status, RouteState::Blocked);
    assert_eq!(blocked.route_disruptions[0].bounds.min, clearance);
    assert!(
        blocked
            .collision_dirty
            .iter()
            .any(|dirty| dirty.brick == [0, 0, 0] && dirty.dirty_mask & DIRTY_BOUNDARY_HALO != 0)
    );
    assert!(journal.apply(1, rubble).is_err());
    assert_eq!(journal.revision(), 1);
    let reopened = journal.apply(1, carve(clearance, clearance)).unwrap();
    assert_eq!(reopened.route_disruptions[0].previous, RouteState::Blocked);
    assert_eq!(reopened.route_disruptions[0].status, RouteState::Open);
}

#[test]
fn snapshot_replays_identical_receipts_and_rejects_bad_payloads() {
    let mut original = VoxelEditJournal::new(bridge()).unwrap();
    let command = carve([14, 1, 1], [34, 1, 1]);
    original.apply(0, command.clone()).unwrap();
    assert!(matches!(
        original.apply(0, command.clone()),
        Err(VoxelJournalError::Stale { .. })
    ));
    assert!(original.apply(1, carve([8; 3], [1; 3])).is_err());
    let snapshot = original.snapshot().unwrap();
    let mut corrupt: Value = serde_json::from_str(&snapshot).unwrap();
    corrupt["payload"] = Value::String("corrupted".into());
    assert!(matches!(
        VoxelEditJournal::restore(&corrupt.to_string()),
        Err(VoxelJournalError::Digest)
    ));
    let mut restored = VoxelEditJournal::restore(&snapshot).unwrap();
    assert_eq!(restored.snapshot().unwrap(), snapshot);
    assert_eq!(restored.digest().unwrap(), original.digest().unwrap());
    assert_eq!(restored.receipts_after(0, 1), original.receipts_after(0, 1));
    assert_eq!(
        restored.structure_status("ford-bridge"),
        original.structure_status("ford-bridge")
    );
    assert_eq!(
        restored.route_status("trade-ford"),
        Some(RouteState::Severed)
    );
    assert!(restored.receipts_after(1, 32).is_empty());

    let mut reordered = bridge();
    reordered.voxels.reverse();
    let mut replay = VoxelEditJournal::new(reordered).unwrap();
    replay.apply(0, command).unwrap();
    assert_eq!(replay.snapshot().unwrap(), snapshot);
    let placement = place([14, 1, 1], STONE);
    assert_eq!(
        restored.apply(1, placement.clone()).unwrap(),
        original.apply(1, placement).unwrap()
    );
    assert_eq!(restored.digest().unwrap(), original.digest().unwrap());
}

#[test]
fn reloaded_chunks_apply_air_tombstones_and_keep_unedited_cells() {
    let left = [-16, 0, -1];
    let right = [-17, 0, -1];
    let mut journal =
        VoxelEditJournal::new(baseline(vec![voxel(left, EARTH), voxel(right, EARTH)])).unwrap();
    journal.apply(0, carve(left, left)).unwrap();
    journal.apply(1, place([-16, 0, -2], STONE)).unwrap();
    let journal = VoxelEditJournal::restore(&journal.snapshot().unwrap()).unwrap();
    let mut fresh = VoxelField::new(0.25);
    for [x, y, z] in [left, right] {
        fresh.set_voxel(x, y, z, VoxelCell::solid(u32::from(EARTH), EARTH));
    }
    for _ in 0..2 {
        journal.replay_brick([-1, 0, -1], &mut fresh);
        journal.replay_brick([-2, 0, -1], &mut fresh);
    }
    assert!(!fresh.is_solid(-16, 0, -1));
    assert!(fresh.is_solid(-17, 0, -1));
    assert_eq!(
        fresh.get_voxel(-16, 0, -2).unwrap().semantic_material_id,
        STONE
    );
}

#[test]
fn carved_crater_preserves_box_corners() {
    let mut voxels = Vec::new();
    for x in -2..=2 {
        for y in -4..=0 {
            for z in -2..=2 {
                voxels.push(voxel([x, y, z], EARTH));
            }
        }
    }
    let mut journal = VoxelEditJournal::new(baseline(voxels)).unwrap();
    journal
        .apply(
            0,
            VoxelEditCommand::Carve {
                bounds: VoxelBounds {
                    min: [-2, -2, -2],
                    max: [2, 2, 2],
                },
                shape: EditShape::Ellipsoid,
            },
        )
        .unwrap();
    assert!(!solid(&journal, [0, 0, 0]));
    assert!(solid(&journal, [2, -2, 2]));
    assert!(solid(&journal, [0, -3, 0]));
}

#[test]
fn large_debris_clusters_are_bounded_connected_and_conserve_geometry() {
    let mut voxels = Vec::new();
    for x in 0..300 {
        for y in 0..3 {
            voxels.push(voxel([x, y, 0], TIMBER));
        }
    }
    let mut journal = VoxelEditJournal::new(baseline(voxels)).unwrap();
    let receipt = journal.apply(0, carve([0, 1, 0], [299, 1, 0])).unwrap();
    let counts: Vec<_> = receipt
        .clusters
        .iter()
        .map(|cluster| cluster.voxels.len())
        .collect();
    assert_eq!(counts, [256, 44]);
    let mut observed = BTreeSet::new();
    for cluster in &receipt.clusters {
        assert!(
            cluster
                .voxels
                .windows(2)
                .all(|pair| pair[0].0[0] + 1 == pair[1].0[0])
        );
        for &(coord, mat) in &cluster.voxels {
            assert!(observed.insert(coord));
            assert_eq!(mat, TIMBER);
        }
    }
    assert_eq!(observed, (0..300).map(|x| [x, 2, 0]).collect());
}

#[test]
fn visible_edit_jobs_are_bounded_and_cancel_stale_neighbors() {
    let mut scheduler = ChunkJobScheduler::new();
    let old = scheduler.enqueue_job(ChunkCoord::new(1, 0, 0), 4, 2);
    scheduler.pop_next_job();
    let dirty: Vec<_> = (0..50)
        .filter(|&x| x != 1)
        .map(|x| CollisionDirtyChunk {
            brick: [x, 0, 0],
            revision: 1,
            dirty_mask: 1,
            remove_collision: false,
        })
        .collect();
    scheduler.enqueue_edit_rebuilds(&dirty);
    let stale = ChunkBuildOutput::synthetic_for_spec(&old);
    assert_eq!(
        scheduler.try_commit(stale),
        CommitDecision::RejectedNeighborMismatch
    );
    let visible = BTreeSet::from([ChunkCoord::new(3, 0, 0), ChunkCoord::new(5, 0, 0)]);
    let batch = scheduler.pop_visible_rebuild_batch(ChunkCoord::new(4, 0, 0), &visible, usize::MAX);
    assert_eq!(batch.len(), MAX_EDIT_REBUILD_BATCH);
    assert_eq!(batch[0].coord.x, 3);
    assert_eq!(batch[1].coord.x, 5);
    let replacement = batch.iter().find(|spec| spec.coord == old.coord).unwrap();
    assert_eq!(replacement.lod, 2);
    assert_eq!(replacement.neighbor_revisions[0], 2);
    assert!(
        scheduler
            .pop_visible_rebuild_batch(old.coord, &visible, 1)
            .is_empty()
    );
    assert_eq!(
        scheduler.try_commit(ChunkBuildOutput::synthetic_for_spec(replacement)),
        CommitDecision::Committed
    );
    let pending = scheduler.pending_count();
    scheduler.enqueue_edit_rebuilds(&dirty);
    assert_eq!(scheduler.pending_count(), pending);
}

#[test]
fn two_grounded_abutments_keep_the_span_stable_during_edits() {
    let mut journal = VoxelEditJournal::new(bridge()).unwrap();
    let receipt = journal.apply(0, place([24, 4, 1], STONE)).unwrap();
    assert!(receipt.clusters.is_empty());
    assert!(receipt.route_disruptions.is_empty());
    assert!(solid(&journal, [24, 4, 1]));
    assert_eq!(journal.route_status("trade-ford"), Some(RouteState::Open));
}

#[test]
fn journal_revisions_invalidate_chunks_with_independent_streaming_revisions() {
    let mut scheduler = ChunkJobScheduler::new();
    let coord = ChunkCoord::new(0, 0, 0);
    assert_eq!(
        scheduler.invalidate_chunk_and_neighbors(coord, 100),
        (100, 0)
    );
    let old = scheduler.enqueue_job(coord, 0, 1);
    let dirty = CollisionDirtyChunk {
        brick: [0, 0, 0],
        revision: 1,
        dirty_mask: 1,
        remove_collision: true,
    };
    scheduler.enqueue_edit_rebuilds(&[dirty, dirty]);
    assert_eq!(scheduler.expected_revision(coord), 101);
    assert_eq!(
        scheduler.try_commit(ChunkBuildOutput::synthetic_for_spec(&old)),
        CommitDecision::RejectedStaleRevision
    );
    scheduler.enqueue_edit_rebuilds(&[dirty]);
    assert_eq!(scheduler.expected_revision(coord), 101);
}
