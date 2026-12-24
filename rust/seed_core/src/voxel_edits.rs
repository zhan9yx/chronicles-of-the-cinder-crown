//! Transactional voxel edit planner, dirty-brick boundary propagation,
//! structural collapse + fracture coupling, watertightness & `water_revision` coupling,
//! and lossless edit cancellation (Blueprint §3.3 `211A`).

use crate::fracture::{
    DamageKind, DropClaimReceipt, FractureCluster, FractureConfig, FractureDropGuard,
    FractureOutcome, fracture_clusters, preview_fracture,
};
use crate::kernel::{Reject, RejectCode, Scope};
use crate::session_tx::{ColliderChange, EditBrick, EditSet, PortalChange};
use crate::structure::{
    GroundAnchorRule, MaterialStrengthTable, StructureAnalysis, StructureConfig,
    StructureDamageEvent, StructureKind, StructureSpec, StructureStatus, SupportSummary,
    VoxelBounds, analyze_destruction, analyze_structure,
};
use crate::voxel_field::{BRICK_SIZE, VoxelCell, VoxelField, WatertightReport, split_voxel_coords};
use crate::water_budget::LiquidKind;
use serde::{Deserialize, Serialize};
use std::collections::{BTreeMap, BTreeSet};

/// Bitmask flags stored in `session_tx::EditBrick::dirty_mask`.
pub const DIRTY_VOXEL_DATA: u64 = 1 << 0;
pub const DIRTY_COLLIDER: u64 = 1 << 1;
pub const DIRTY_BOUNDARY_HALO: u64 = 1 << 2;
pub const DIRTY_STRUCTURAL_COLLAPSE: u64 = 1 << 3;
pub const DIRTY_WATER_COUPLING: u64 = 1 << 4;

/// Default upper bound on voxels touched by a single `EditBrush`.
pub const DEFAULT_MAX_BRUSH_VOXELS: usize = 16_384;

/// Operation performed by an `EditBrush`.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub enum EditOp {
    Carve,
    Place {
        palette_index: u32,
        semantic_material_id: u16,
    },
}

/// Axis-aligned voxel edit brush in signed world voxel coordinates (inclusive bounds).
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct EditBrush {
    pub op: EditOp,
    pub min_voxel: [i32; 3],
    pub max_voxel_inclusive: [i32; 3],
}

impl EditBrush {
    pub fn carve_box(min_voxel: [i32; 3], max_voxel_inclusive: [i32; 3]) -> Self {
        Self {
            op: EditOp::Carve,
            min_voxel,
            max_voxel_inclusive,
        }
    }

    pub fn carve_single(coord: [i32; 3]) -> Self {
        Self::carve_box(coord, coord)
    }

    pub fn place_box(
        min_voxel: [i32; 3],
        max_voxel_inclusive: [i32; 3],
        palette_index: u32,
        semantic_material_id: u16,
    ) -> Self {
        Self {
            op: EditOp::Place {
                palette_index,
                semantic_material_id,
            },
            min_voxel,
            max_voxel_inclusive,
        }
    }

    pub fn place_single(coord: [i32; 3], palette_index: u32, semantic_material_id: u16) -> Self {
        Self::place_box(coord, coord, palette_index, semantic_material_id)
    }

    /// Number of voxel cells covered by this brush, or `None` if bounds are inverted or overflow.
    pub fn cell_count(&self) -> Option<usize> {
        let mut total: usize = 1;
        for axis in 0..3 {
            if self.min_voxel[axis] > self.max_voxel_inclusive[axis] {
                return None;
            }
            let span = (self.max_voxel_inclusive[axis] as i64)
                .checked_sub(self.min_voxel[axis] as i64)?
                .checked_add(1)?;
            let span_usize = usize::try_from(span).ok()?;
            total = total.checked_mul(span_usize)?;
        }
        Some(total)
    }
}

/// Monitored water basin, trough, or channel probe coupled to voxel watertightness.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct WaterBasinProbe {
    pub basin_id: String,
    pub room_id: String,
    pub outside_room_id: String,
    pub seed_voxel: [i32; 3],
    pub rim_y: i32,
    pub liquid_kind: LiquidKind,
    pub store_id: Option<String>,
    pub was_watertight: bool,
    pub last_cavity_voxels: usize,
}

/// Watertightness breach or restoration record emitted during `plan_edit`.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct WaterBreachRecord {
    pub basin_id: String,
    pub breached: bool,
    pub restored: bool,
    pub leak_point: Option<[i32; 3]>,
    pub previous_cavity_voxels: usize,
    pub new_cavity_voxels: usize,
    pub cavity_volume_liters: f64,
    pub liquid_kind: LiquidKind,
    pub store_id: Option<String>,
}

/// Reversible backup of a single modified voxel cell.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct VoxelBackup {
    pub coord: [i32; 3],
    pub previous: VoxelCell,
    pub next: VoxelCell,
}

/// Reversible snapshot of a basin probe's state before an edit.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct BasinProbeBackup {
    pub basin_id: String,
    pub was_watertight: bool,
    pub last_cavity_voxels: usize,
}

/// Authoritative editable voxel world holding brick data, structural/fracture configs,
/// water basin probes, revision counters, and material inventory for lossless cancel/commit.
#[derive(Debug, Clone)]
pub struct EditableVoxelWorld {
    scope: Scope,
    field: VoxelField,
    revision: u64,
    water_revision: u64,
    brick_revisions: BTreeMap<[i32; 3], u64>,
    structure_config: StructureConfig,
    fracture_config: FractureConfig,
    neighbor_summaries: BTreeMap<[i32; 3], SupportSummary>,
    basin_probes: BTreeMap<String, WaterBasinProbe>,
    inventory: BTreeMap<u16, u64>,
    enforce_inventory: bool,
    max_brush_voxels: usize,
    drop_guard: FractureDropGuard,
    active_staged_rev: Option<u64>,
}

impl EditableVoxelWorld {
    pub fn new(scope: Scope, voxel_size_meters: f32) -> Self {
        Self::with_field(scope, VoxelField::new(voxel_size_meters))
    }

    pub fn with_field(scope: Scope, field: VoxelField) -> Self {
        let vs = field.voxel_size_meters();
        let mut fracture_config = FractureConfig::default();
        fracture_config.voxel_size_meters = vs;
        Self {
            scope,
            field,
            revision: 0,
            water_revision: 0,
            brick_revisions: BTreeMap::new(),
            structure_config: StructureConfig::default(),
            fracture_config,
            neighbor_summaries: BTreeMap::new(),
            basin_probes: BTreeMap::new(),
            inventory: BTreeMap::new(),
            enforce_inventory: false,
            max_brush_voxels: DEFAULT_MAX_BRUSH_VOXELS,
            drop_guard: FractureDropGuard::new(),
            active_staged_rev: None,
        }
    }

    pub fn scope(&self) -> &Scope {
        &self.scope
    }

    pub fn revision(&self) -> u64 {
        self.revision
    }

    pub fn water_revision(&self) -> u64 {
        self.water_revision
    }

    pub fn field(&self) -> &VoxelField {
        &self.field
    }

    pub fn field_mut(&mut self) -> &mut VoxelField {
        &mut self.field
    }

    pub fn structure_config(&self) -> &StructureConfig {
        &self.structure_config
    }

    pub fn structure_config_mut(&mut self) -> &mut StructureConfig {
        &mut self.structure_config
    }

    pub fn fracture_config(&self) -> &FractureConfig {
        &self.fracture_config
    }

    pub fn fracture_config_mut(&mut self) -> &mut FractureConfig {
        &mut self.fracture_config
    }

    pub fn drop_guard(&self) -> &FractureDropGuard {
        &self.drop_guard
    }

    pub fn drop_guard_mut(&mut self) -> &mut FractureDropGuard {
        &mut self.drop_guard
    }

    pub fn set_neighbor_support_summary(&mut self, summary: SupportSummary) {
        self.neighbor_summaries.insert(summary.brick, summary);
    }

    pub fn set_max_brush_voxels(&mut self, max_voxels: usize) {
        self.max_brush_voxels = max_voxels.max(1);
    }

    pub fn set_enforce_inventory(&mut self, enforce: bool) {
        self.enforce_inventory = enforce;
    }

    pub fn set_resource_count(&mut self, material_id: u16, count: u64) {
        self.inventory.insert(material_id, count);
    }

    pub fn resource_count(&self, material_id: u16) -> u64 {
        self.inventory.get(&material_id).copied().unwrap_or(0)
    }

    pub fn inventory(&self) -> &BTreeMap<u16, u64> {
        &self.inventory
    }

    pub fn brick_revision(&self, brick: [i32; 3]) -> u64 {
        self.brick_revisions.get(&brick).copied().unwrap_or(0)
    }

    /// Register a water basin, trough, or channel probe and immediately record its
    /// baseline watertightness state.
    pub fn register_water_basin(
        &mut self,
        basin_id: impl Into<String>,
        room_id: impl Into<String>,
        outside_room_id: impl Into<String>,
        seed_voxel: [i32; 3],
        rim_y: i32,
        liquid_kind: LiquidKind,
        store_id: Option<String>,
    ) -> WatertightReport {
        let id = basin_id.into();
        let report = self.field.check_watertight(seed_voxel, rim_y);
        let probe = WaterBasinProbe {
            basin_id: id.clone(),
            room_id: room_id.into(),
            outside_room_id: outside_room_id.into(),
            seed_voxel,
            rim_y,
            liquid_kind,
            store_id,
            was_watertight: report.is_watertight,
            last_cavity_voxels: report.cavity_voxel_count,
        };
        self.basin_probes.insert(id, probe);
        report
    }

    pub fn basin_probe(&self, basin_id: &str) -> Option<&WaterBasinProbe> {
        self.basin_probes.get(basin_id)
    }
}

/// Complete staged result returned by `plan_edit`.
///
/// Can either be finalized via `commit_planned_edit` or losslessly reverted via
/// `cancel_planned_edit` with zero lost resources and zero lost voxels.
#[derive(Debug, Clone)]
pub struct PlannedEdit {
    pub edit_set: EditSet,
    pub structure: StructureAnalysis,
    pub fracture: FractureOutcome,
    pub water_breaches: Vec<WaterBreachRecord>,
    pub spent_materials: BTreeMap<u16, u64>,
    previous_water_revision: u64,
    previous_brick_revisions: BTreeMap<[i32; 3], Option<u64>>,
    basin_backups: Vec<BasinProbeBackup>,
    voxel_backups: Vec<VoxelBackup>,
}

impl PlannedEdit {
    pub fn modified_voxel_count(&self) -> usize {
        self.voxel_backups.len()
    }
}

/// Receipt returned by `commit_planned_edit`.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct EditCommitReceipt {
    pub rev: u64,
    pub water_revision: u64,
    pub drop_claim: DropClaimReceipt,
}

/// Receipt returned by `cancel_planned_edit` confirming 100% voxel and resource restoration.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct CancelEditReceipt {
    pub cancelled_rev: u64,
    pub restored_revision: u64,
    pub restored_water_revision: u64,
    pub restored_voxels: usize,
    pub restored_resources: BTreeMap<u16, u64>,
}

/// Plan and stage a voxel edit against `world`, producing a validated frozen `session_tx::EditSet`.
///
/// - Enforces optimistic concurrency (`expected_revision == world.revision()`).
/// - Propagates dirty flags to adjacent bricks whenever boundary voxels (`lx/ly/lz == 0 || 15`) change.
/// - Evaluates structural stability strictly on the awake/dirty brick frontier so unaffected
///   dormant neighbor bricks remain sleeping.
/// - Computes deterministic fracture/debris outcomes with exact voxel conservation.
/// - Re-evaluates all registered water basin probes, emitting `PortalChange` + `WaterBreachRecord`
///   and incrementing `water_revision` on breach, seal, or cavity volume change.
pub fn plan_edit(
    world: &mut EditableVoxelWorld,
    brush: &EditBrush,
    expected_revision: u64,
) -> Result<PlannedEdit, Reject> {
    if world.scope.world.trim().is_empty() {
        return Err(Reject::new(
            RejectCode::InvalidSchema,
            "voxel_world.scope.world",
            world.revision,
            false,
        ));
    }
    if expected_revision != world.revision {
        return Err(Reject::new(
            RejectCode::StaleRevision,
            "voxel_world.revision",
            world.revision,
            true,
        ));
    }

    let Some(cell_count) = brush.cell_count() else {
        return Err(Reject::new(
            RejectCode::InvalidSchema,
            "edit_brush.bounds",
            world.revision,
            false,
        ));
    };
    if cell_count == 0 || cell_count > world.max_brush_voxels {
        return Err(Reject::new(
            RejectCode::BudgetExceeded,
            "edit_brush.volume",
            world.revision,
            false,
        ));
    }

    if let EditOp::Place {
        semantic_material_id,
        ..
    } = brush.op
    {
        if semantic_material_id == 0 {
            return Err(Reject::new(
                RejectCode::InvalidSchema,
                "edit_brush.material_id",
                world.revision,
                false,
            ));
        }
    }

    // Collect planned brush coordinates in deterministic (x, y, z) order and check inventory budget.
    let mut target_coords: Vec<[i32; 3]> = Vec::with_capacity(cell_count);
    for x in brush.min_voxel[0]..=brush.max_voxel_inclusive[0] {
        for y in brush.min_voxel[1]..=brush.max_voxel_inclusive[1] {
            for z in brush.min_voxel[2]..=brush.max_voxel_inclusive[2] {
                target_coords.push([x, y, z]);
            }
        }
    }

    stage_voxel_targets(world, &brush.op, &target_coords, false)
}

fn stage_voxel_targets(
    world: &mut EditableVoxelWorld,
    op: &EditOp,
    target_coords: &[[i32; 3]],
    exact_support: bool,
) -> Result<PlannedEdit, Reject> {
    let mut required_materials: BTreeMap<u16, u64> = BTreeMap::new();
    if let EditOp::Place {
        palette_index,
        semantic_material_id,
    } = *op
    {
        let next_cell = VoxelCell::solid(palette_index, semantic_material_id);
        for &coord in target_coords {
            let prev = world
                .field
                .get_voxel(coord[0], coord[1], coord[2])
                .unwrap_or_else(VoxelCell::empty);
            if prev != next_cell {
                *required_materials.entry(semantic_material_id).or_insert(0) += 1;
            }
        }
        if world.enforce_inventory {
            for (&mat_id, &needed) in &required_materials {
                let avail = world.resource_count(mat_id);
                if avail < needed {
                    return Err(Reject::new(
                        RejectCode::BudgetExceeded,
                        "voxel_world.inventory",
                        world.revision,
                        false,
                    ));
                }
            }
        }
    }

    // Deduct required placement materials (reverted 100% if cancelled).
    let mut spent_materials: BTreeMap<u16, u64> = BTreeMap::new();
    for (&mat_id, &needed) in &required_materials {
        let avail = world.resource_count(mat_id);
        let deducted = avail.min(needed);
        if deducted > 0 {
            world
                .inventory
                .insert(mat_id, avail.saturating_sub(deducted));
            spent_materials.insert(mat_id, deducted);
        }
    }

    let base_rev = world.revision;
    let next_rev = base_rev.saturating_add(1);
    let previous_water_revision = world.water_revision;

    let mut voxel_backups: Vec<VoxelBackup> = Vec::new();
    let mut mined_voxels: Vec<([i32; 3], u16)> = Vec::new();
    let mut dirty_masks: BTreeMap<[i32; 3], u64> = BTreeMap::new();

    // Apply brush voxels and propagate dirty masks across brick seams when boundary voxels change.
    for &coord in target_coords {
        let prev = world
            .field
            .get_voxel(coord[0], coord[1], coord[2])
            .unwrap_or_else(VoxelCell::empty);
        let next = match *op {
            EditOp::Carve => VoxelCell::empty(),
            EditOp::Place {
                palette_index,
                semantic_material_id,
            } => VoxelCell::solid(palette_index, semantic_material_id),
        };
        if prev == next {
            continue;
        }

        voxel_backups.push(VoxelBackup {
            coord,
            previous: prev,
            next,
        });
        if prev.solid && !next.solid {
            mined_voxels.push((coord, prev.semantic_material_id));
        }
        world.field.set_voxel(coord[0], coord[1], coord[2], next);
        mark_dirty_and_propagate(
            coord,
            DIRTY_VOXEL_DATA | DIRTY_COLLIDER,
            DIRTY_BOUNDARY_HALO,
            &mut dirty_masks,
        );
    }

    let structure = if exact_support {
        analyze_destruction(
            &world.field,
            &world.structure_config,
            voxel_backups.iter().map(|backup| backup.coord),
        )
    } else {
        let awake_bricks = dirty_masks.keys().copied().collect();
        analyze_structure(
            &world.field,
            &world.structure_config,
            Some(&awake_bricks),
            &world.neighbor_summaries,
        )
    };

    // Remove collapsed unsupported voxels from the world (backing them up for lossless cancel)
    // and collect detached components for fracture solving.
    let mut detached_components: Vec<Vec<([i32; 3], u16)>> =
        Vec::with_capacity(structure.unsupported_components.len());
    for comp in &structure.unsupported_components {
        detached_components.push(comp.voxels.clone());
        for &(coord, _mat_id) in &comp.voxels {
            let prev = world
                .field
                .get_voxel(coord[0], coord[1], coord[2])
                .unwrap_or_else(VoxelCell::empty);
            if prev.solid {
                let next = VoxelCell::empty();
                voxel_backups.push(VoxelBackup {
                    coord,
                    previous: prev,
                    next,
                });
                world.field.set_voxel(coord[0], coord[1], coord[2], next);
                mark_dirty_and_propagate(
                    coord,
                    DIRTY_VOXEL_DATA | DIRTY_COLLIDER | DIRTY_STRUCTURAL_COLLAPSE,
                    DIRTY_BOUNDARY_HALO,
                    &mut dirty_masks,
                );
            }
        }
    }

    // Preview fracture outcome without consuming drop_guard entries until commit
    // (so cancelling never burns revision/chunk IDs).
    let fracture = preview_fracture(
        next_rev,
        &mined_voxels,
        &detached_components,
        &world.structure_config.strength_table,
        &world.fracture_config,
        &world.drop_guard,
    );

    // Watertightness & water_revision coupling across all registered water basins.
    let mut basin_backups: Vec<BasinProbeBackup> = Vec::new();
    let mut water_breaches: Vec<WaterBreachRecord> = Vec::new();
    let mut portal_changes: Vec<PortalChange> = Vec::new();
    let mut water_changed = false;

    let basin_ids: Vec<String> = world.basin_probes.keys().cloned().collect();
    for basin_id in basin_ids {
        let Some(probe_snapshot) = world.basin_probes.get(&basin_id).cloned() else {
            continue;
        };
        let report = world
            .field
            .check_watertight(probe_snapshot.seed_voxel, probe_snapshot.rim_y);

        let breached = probe_snapshot.was_watertight && !report.is_watertight;
        let restored = !probe_snapshot.was_watertight && report.is_watertight;
        let cavity_changed = report.cavity_voxel_count != probe_snapshot.last_cavity_voxels;

        if breached || restored || cavity_changed {
            basin_backups.push(BasinProbeBackup {
                basin_id: basin_id.clone(),
                was_watertight: probe_snapshot.was_watertight,
                last_cavity_voxels: probe_snapshot.last_cavity_voxels,
            });
            if let Some(probe) = world.basin_probes.get_mut(&basin_id) {
                probe.was_watertight = report.is_watertight;
                probe.last_cavity_voxels = report.cavity_voxel_count;
            }
            water_changed = true;

            if breached || restored {
                portal_changes.push(PortalChange {
                    portal_id: format!("water_breach:{basin_id}"),
                    open_state: breached,
                    room_a: probe_snapshot.room_id.clone(),
                    room_b: probe_snapshot.outside_room_id.clone(),
                });
                water_breaches.push(WaterBreachRecord {
                    basin_id: basin_id.clone(),
                    breached,
                    restored,
                    leak_point: report.leak_point,
                    previous_cavity_voxels: probe_snapshot.last_cavity_voxels,
                    new_cavity_voxels: report.cavity_voxel_count,
                    cavity_volume_liters: report.cavity_volume_liters,
                    liquid_kind: probe_snapshot.liquid_kind,
                    store_id: probe_snapshot.store_id.clone(),
                });

                // Tag the seed brick with water coupling dirty bit.
                let ((bx, by, bz), _) = split_voxel_coords(
                    probe_snapshot.seed_voxel[0],
                    probe_snapshot.seed_voxel[1],
                    probe_snapshot.seed_voxel[2],
                );
                let entry = dirty_masks.entry([bx, by, bz]).or_insert(0);
                *entry |= DIRTY_WATER_COUPLING;
            }
        }
    }

    let next_water_revision = if water_changed {
        previous_water_revision.saturating_add(1)
    } else {
        previous_water_revision
    };

    // Build deterministic EditBrick and ColliderChange lists sorted by brick coord.
    let mut previous_brick_revisions: BTreeMap<[i32; 3], Option<u64>> = BTreeMap::new();
    let mut bricks: Vec<EditBrick> = Vec::with_capacity(dirty_masks.len());
    let mut collider_changes: Vec<ColliderChange> = Vec::with_capacity(dirty_masks.len());

    for (&brick_coord, &mask) in &dirty_masks {
        let prev_brev = world.brick_revisions.get(&brick_coord).copied();
        previous_brick_revisions.insert(brick_coord, prev_brev);
        let new_brev = prev_brev.unwrap_or(0).saturating_add(1);
        world.brick_revisions.insert(brick_coord, new_brev);

        bricks.push(EditBrick {
            coord: brick_coord,
            revision: new_brev,
            dirty_mask: mask,
        });

        let box_count = count_brick_collider_boxes(&world.field, brick_coord);
        let change_kind = if box_count == 0 {
            "remove".to_string()
        } else if prev_brev.is_none() {
            "create".to_string()
        } else {
            "rebuild".to_string()
        };
        collider_changes.push(ColliderChange {
            brick: brick_coord,
            change_kind,
            box_count,
        });
    }

    let edit_set = EditSet {
        scope: world.scope.clone(),
        base_rev,
        rev: next_rev,
        bricks,
        collider_changes,
        portal_changes,
        water_revision: next_water_revision,
    };
    edit_set.validate()?;

    world.revision = next_rev;
    world.water_revision = next_water_revision;
    world.active_staged_rev = Some(next_rev);

    Ok(PlannedEdit {
        edit_set,
        structure,
        fracture,
        water_breaches,
        spent_materials,
        previous_water_revision,
        previous_brick_revisions,
        basin_backups,
        voxel_backups,
    })
}

/// Commit a staged `PlannedEdit`, idempotently claiming fracture drops via `world.drop_guard`
/// and crediting salvaged materials to `world.inventory`.
pub fn commit_planned_edit(
    world: &mut EditableVoxelWorld,
    planned: &PlannedEdit,
) -> Result<EditCommitReceipt, Reject> {
    if planned.edit_set.rev > world.revision {
        return Err(Reject::new(
            RejectCode::StaleRevision,
            "voxel_world.commit_rev",
            world.revision,
            true,
        ));
    }

    let drop_claim = world.drop_guard.claim_fracture_drops(&planned.fracture);
    for drop in &drop_claim.claimed_salvage {
        let entry = world.inventory.entry(drop.material_id).or_insert(0);
        *entry = entry.saturating_add(u64::from(drop.voxel_count));
    }

    if world.active_staged_rev == Some(planned.edit_set.rev) {
        world.active_staged_rev = None;
    }

    Ok(EditCommitReceipt {
        rev: planned.edit_set.rev,
        water_revision: planned.edit_set.water_revision,
        drop_claim,
    })
}

/// Cancel a staged `PlannedEdit`, reverting all voxel changes, structural collapses,
/// brick/world/water revisions, basin watertightness states, and spent materials with
/// 100% resource and voxel conservation.
pub fn cancel_planned_edit(
    world: &mut EditableVoxelWorld,
    planned: PlannedEdit,
) -> Result<CancelEditReceipt, Reject> {
    if world.revision != planned.edit_set.rev
        || world.active_staged_rev != Some(planned.edit_set.rev)
    {
        return Err(Reject::new(
            RejectCode::StaleRevision,
            "voxel_world.cancel_rev",
            world.revision,
            false,
        ));
    }

    // Restore every modified and collapsed voxel in exact reverse order.
    let restored_voxels = planned.voxel_backups.len();
    for backup in planned.voxel_backups.iter().rev() {
        world.field.set_voxel(
            backup.coord[0],
            backup.coord[1],
            backup.coord[2],
            backup.previous,
        );
    }

    // Restore world and water revisions.
    world.revision = planned.edit_set.base_rev;
    world.water_revision = planned.previous_water_revision;
    world.active_staged_rev = None;

    // Restore per-brick revisions.
    for (brick_coord, prev_rev) in planned.previous_brick_revisions {
        match prev_rev {
            Some(r) => {
                world.brick_revisions.insert(brick_coord, r);
            }
            None => {
                world.brick_revisions.remove(&brick_coord);
            }
        }
    }

    // Restore water basin probe snapshots.
    for b in planned.basin_backups {
        if let Some(probe) = world.basin_probes.get_mut(&b.basin_id) {
            probe.was_watertight = b.was_watertight;
            probe.last_cavity_voxels = b.last_cavity_voxels;
        }
    }

    // Restore 100% of spent placement materials back into inventory.
    let mut restored_resources: BTreeMap<u16, u64> = BTreeMap::new();
    for (mat_id, amount) in planned.spent_materials {
        let entry = world.inventory.entry(mat_id).or_insert(0);
        *entry = entry.saturating_add(amount);
        restored_resources.insert(mat_id, amount);
    }

    Ok(CancelEditReceipt {
        cancelled_rev: planned.edit_set.rev,
        restored_revision: world.revision,
        restored_water_revision: world.water_revision,
        restored_voxels,
        restored_resources,
    })
}

fn mark_dirty_and_propagate(
    coord: [i32; 3],
    self_mask: u64,
    neighbor_mask: u64,
    dirty_masks: &mut BTreeMap<[i32; 3], u64>,
) {
    let ((bx, by, bz), (lx, ly, lz)) = split_voxel_coords(coord[0], coord[1], coord[2]);
    let entry = dirty_masks.entry([bx, by, bz]).or_insert(0);
    *entry |= self_mask;

    if lx == 0 {
        let nb = dirty_masks
            .entry([bx.saturating_sub(1), by, bz])
            .or_insert(0);
        *nb |= neighbor_mask;
    } else if lx + 1 == BRICK_SIZE {
        let nb = dirty_masks
            .entry([bx.saturating_add(1), by, bz])
            .or_insert(0);
        *nb |= neighbor_mask;
    }

    if ly == 0 {
        let nb = dirty_masks
            .entry([bx, by.saturating_sub(1), bz])
            .or_insert(0);
        *nb |= neighbor_mask;
    } else if ly + 1 == BRICK_SIZE {
        let nb = dirty_masks
            .entry([bx, by.saturating_add(1), bz])
            .or_insert(0);
        *nb |= neighbor_mask;
    }

    if lz == 0 {
        let nb = dirty_masks
            .entry([bx, by, bz.saturating_sub(1)])
            .or_insert(0);
        *nb |= neighbor_mask;
    } else if lz + 1 == BRICK_SIZE {
        let nb = dirty_masks
            .entry([bx, by, bz.saturating_add(1)])
            .or_insert(0);
        *nb |= neighbor_mask;
    }
}

fn count_brick_collider_boxes(field: &VoxelField, brick_coord: [i32; 3]) -> u32 {
    let key = (brick_coord[0], brick_coord[1], brick_coord[2]);
    let Some(brick) = field.bricks().get(&key) else {
        return 0;
    };
    if brick.is_empty() {
        return 0;
    }

    let mut local_field = VoxelField::new(field.voxel_size_meters());
    for ly in 0..BRICK_SIZE {
        for lz in 0..BRICK_SIZE {
            for lx in 0..BRICK_SIZE {
                if let Some(cell) = brick.get(lx, ly, lz) {
                    if cell.solid {
                        local_field.set_voxel(lx as i32, ly as i32, lz as i32, cell);
                    }
                }
            }
        }
    }
    local_field.build_greedy_colliders().len() as u32
}

/// One solid voxel in the immutable region baseline.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub struct JournalVoxel {
    pub coord: [i32; 3],
    pub palette_index: u32,
    pub material_id: u16,
}

impl JournalVoxel {
    fn cell(self) -> VoxelCell {
        VoxelCell::solid(self.palette_index, self.material_id)
    }
}

/// The final cell to overlay on an immutable baseline brick. Air tombstones
/// have `solid == false` and zero palette/material IDs.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub struct VoxelOverride {
    pub coord: [i32; 3],
    pub solid: bool,
    pub palette_index: u32,
    pub material_id: u16,
}

/// Runtime portal/route dependencies, sampled in voxel coordinates from the
/// authored walkable surface and its agent clearance volume.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct RouteSpec {
    pub id: String,
    #[serde(default)]
    pub structure_id: Option<String>,
    #[serde(default)]
    pub required_floor: BTreeSet<[i32; 3]>,
    #[serde(default)]
    pub clearance: BTreeSet<[i32; 3]>,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct VoxelEditBaseline {
    pub scope: Scope,
    pub voxel_size_meters: f32,
    #[serde(default)]
    pub ground_anchor: GroundAnchorRule,
    pub voxels: Vec<JournalVoxel>,
    #[serde(default)]
    pub structures: Vec<StructureSpec>,
    #[serde(default)]
    pub routes: Vec<RouteSpec>,
}

#[derive(Debug, Clone, Copy, Default, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum EditShape {
    #[default]
    Box,
    Ellipsoid,
}

/// Authoritative commands use integer coordinates and quantized damage. A
/// settlement command records the solid voxels supplied by the physics owner.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(tag = "kind", rename_all = "snake_case")]
pub enum VoxelEditCommand {
    Damage {
        bounds: VoxelBounds,
        #[serde(default)]
        shape: EditShape,
        damage_kind: DamageKind,
        intensity: u32,
    },
    Carve {
        bounds: VoxelBounds,
        #[serde(default)]
        shape: EditShape,
    },
    Place {
        bounds: VoxelBounds,
        palette_index: u32,
        material_id: u16,
    },
    SettleRubble {
        bounds: VoxelBounds,
        palette_index: u32,
        material_id: u16,
    },
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub struct NavDirtyBounds {
    pub brick: [i32; 3],
    /// Inclusive changed geometry. Consumers expand this by their bake border/agent clearance.
    pub bounds: VoxelBounds,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub struct CollisionDirtyChunk {
    pub brick: [i32; 3],
    pub revision: u64,
    /// Seam flags are included so neighbors can rebuild their boundary geometry.
    pub dirty_mask: u64,
    pub remove_collision: bool,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum RouteState {
    Open,
    Blocked,
    Severed,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct RouteDisruptionNotice {
    pub revision: u64,
    pub route_id: String,
    pub structure_id: Option<String>,
    pub previous: RouteState,
    pub status: RouteState,
    pub bounds: VoxelBounds,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct VoxelEditReceipt {
    pub revision: u64,
    pub nav_dirty: Vec<NavDirtyBounds>,
    pub collision_dirty: Vec<CollisionDirtyChunk>,
    pub route_disruptions: Vec<RouteDisruptionNotice>,
    pub structure_events: Vec<StructureDamageEvent>,
    pub clusters: Vec<FractureCluster>,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
struct JournalLog {
    schema: u32,
    baseline: VoxelEditBaseline,
    commands: Vec<VoxelEditCommand>,
}

#[derive(Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
struct JournalSnapshot {
    // Keep canonical text as a string so JSON clients can forward it losslessly.
    payload: String,
    sha256: String,
}

#[derive(Debug, thiserror::Error)]
pub enum VoxelJournalError {
    #[error("invalid journal data: {0}")]
    Invalid(&'static str),
    #[error("stale journal revision: expected {expected}, current {current}")]
    Stale { expected: u64, current: u64 },
    #[error("journal snapshot digest mismatch")]
    Digest,
    #[error(transparent)]
    Edit(#[from] Reject),
    #[error(transparent)]
    Json(#[from] serde_json::Error),
}

/// Committed edit authority for a region. The baseline includes its structural
/// foundations independent of render/collision streaming. Snapshots replay commands
/// through the same solver and rebuild derived state and dirty receipts.
pub struct VoxelEditJournal {
    log: JournalLog,
    world: EditableVoxelWorld,
    materials: crate::material::MaterialRegistry,
    original_cells: BTreeMap<[i32; 3], VoxelCell>,
    structure_status: BTreeMap<String, StructureDamageEvent>,
    route_status: BTreeMap<String, RouteState>,
    damage: BTreeMap<[i32; 3], u16>,
    collapsed_cells: BTreeSet<[i32; 3]>,
    overlays: BTreeMap<[i32; 3], BTreeMap<[i32; 3], VoxelCell>>,
    receipts: Vec<VoxelEditReceipt>,
}

impl VoxelEditJournal {
    pub fn new(mut baseline: VoxelEditBaseline) -> Result<Self, VoxelJournalError> {
        if baseline.scope.world.trim().is_empty()
            || !baseline.voxel_size_meters.is_finite()
            || !(0.001..=10.0).contains(&baseline.voxel_size_meters)
        {
            return Err(VoxelJournalError::Invalid("scope or voxel scale"));
        }
        baseline.voxels.sort_by_key(|cell| cell.coord);
        baseline.structures.sort_by(|a, b| a.id.cmp(&b.id));
        baseline.routes.sort_by(|a, b| a.id.cmp(&b.id));

        let materials = crate::material::MaterialRegistry::builtin_32();
        let mut original_cells = BTreeMap::new();
        let mut world = EditableVoxelWorld::new(baseline.scope.clone(), baseline.voxel_size_meters);
        world.structure_config.ground_anchor = baseline.ground_anchor.clone();
        world.structure_config.strength_table = MaterialStrengthTable::runtime_materials();
        world.fracture_config.salvage_mined_voxels = false;
        for voxel in &baseline.voxels {
            validate_material(&materials, voxel.material_id)?;
            if original_cells.insert(voxel.coord, voxel.cell()).is_some() {
                return Err(VoxelJournalError::Invalid("duplicate baseline voxel"));
            }
            set_cell(&mut world.field, voxel.coord, voxel.cell());
        }

        let mut structure_status = BTreeMap::new();
        let mut claimed_cells = BTreeSet::new();
        for spec in &baseline.structures {
            if spec.id.trim().is_empty()
                || structure_status.contains_key(&spec.id)
                || spec.cells.is_empty()
                || !spec.breach_cells.is_subset(&spec.cells)
                || spec.cells.iter().any(|coord| {
                    !original_cells.contains_key(coord) || !claimed_cells.insert(*coord)
                })
            {
                return Err(VoxelJournalError::Invalid(
                    "structure ID, ownership or breach cells",
                ));
            }
            structure_status.insert(
                spec.id.clone(),
                structure_event(spec, 0, StructureStatus::Intact, StructureStatus::Intact),
            );
        }

        let mut route_status = BTreeMap::new();
        for route in &baseline.routes {
            if route.id.trim().is_empty()
                || route_status.contains_key(&route.id)
                || route
                    .structure_id
                    .as_ref()
                    .is_some_and(|id| !structure_status.contains_key(id))
                || (route.required_floor.is_empty() && route.clearance.is_empty())
                || route
                    .required_floor
                    .iter()
                    .any(|coord| !original_cells.contains_key(coord))
                || route
                    .clearance
                    .iter()
                    .any(|coord| original_cells.contains_key(coord))
            {
                return Err(VoxelJournalError::Invalid(
                    "route ID, owner, floor or clearance",
                ));
            }
            route_status.insert(route.id.clone(), RouteState::Open);
            if let Some(id) = &route.structure_id {
                structure_status
                    .get_mut(id)
                    .unwrap()
                    .affected_route_ids
                    .push(route.id.clone());
            }
        }

        Ok(Self {
            log: JournalLog {
                schema: 1,
                baseline,
                commands: Vec::new(),
            },
            world,
            materials,
            original_cells,
            structure_status,
            route_status,
            damage: BTreeMap::new(),
            collapsed_cells: BTreeSet::new(),
            overlays: BTreeMap::new(),
            receipts: Vec::new(),
        })
    }

    pub fn revision(&self) -> u64 {
        self.world.revision()
    }

    pub fn scope(&self) -> &Scope {
        self.world.scope()
    }

    pub fn brick_revision(&self, brick: [i32; 3]) -> u64 {
        self.world.brick_revision(brick)
    }

    /// Stable order for mesh/collision workers loading the baseline brick.
    pub fn brick_overrides(&self, brick: [i32; 3]) -> impl Iterator<Item = VoxelOverride> + '_ {
        self.overlays
            .get(&brick)
            .into_iter()
            .flatten()
            .map(|(&coord, cell)| VoxelOverride {
                coord,
                solid: cell.solid,
                palette_index: cell.palette_index,
                material_id: cell.semantic_material_id,
            })
    }

    pub fn voxel_size_meters(&self) -> f32 {
        self.world.field.voxel_size_meters()
    }

    pub fn field(&self) -> &VoxelField {
        self.world.field()
    }

    pub fn structure_status(&self, id: &str) -> Option<&StructureDamageEvent> {
        self.structure_status.get(id)
    }

    pub fn route_status(&self, id: &str) -> Option<RouteState> {
        self.route_status.get(id).copied()
    }

    /// Poll with an exclusive revision and keep the cursor at the last receipt
    /// consumed. Each consumer can catch up independently, including after restore.
    pub fn receipts_after(&self, revision: u64, limit: usize) -> &[VoxelEditReceipt] {
        let start = usize::try_from(revision)
            .unwrap_or(usize::MAX)
            .min(self.receipts.len());
        &self.receipts[start..start.saturating_add(limit).min(self.receipts.len())]
    }

    pub fn receipt(&self, revision: u64) -> Option<&VoxelEditReceipt> {
        let index = usize::try_from(revision.checked_sub(1)?).ok()?;
        self.receipts.get(index)
    }

    /// Final sparse overrides for a freshly loaded baseline brick, including air
    /// tombstones. Running this again has the same effect.
    pub fn replay_brick(&self, brick: [i32; 3], field: &mut VoxelField) {
        if let Some(overlay) = self.overlays.get(&brick) {
            for (&coord, &cell) in overlay {
                set_cell(field, coord, cell);
            }
        }
    }

    /// A portable SHA-256 over the canonical command history and its baseline.
    pub fn digest(&self) -> Result<String, VoxelJournalError> {
        Ok(crate::save_codec::sha256_hex(&serde_json::to_vec(
            &self.log,
        )?))
    }

    pub fn snapshot(&self) -> Result<String, VoxelJournalError> {
        let payload = serde_json::to_string(&self.log)?;
        let sha256 = crate::save_codec::sha256_hex(payload.as_bytes());
        Ok(serde_json::to_string(&JournalSnapshot { payload, sha256 })?)
    }

    pub fn restore(snapshot: &str) -> Result<Self, VoxelJournalError> {
        let snapshot: JournalSnapshot = serde_json::from_str(snapshot)?;
        if crate::save_codec::sha256_hex(snapshot.payload.as_bytes()) != snapshot.sha256 {
            return Err(VoxelJournalError::Digest);
        }
        let log: JournalLog = serde_json::from_str(&snapshot.payload)?;
        if log.schema != 1 {
            return Err(VoxelJournalError::Invalid("snapshot schema"));
        }
        let mut journal = Self::new(log.baseline)?;
        for command in log.commands {
            journal.apply(journal.revision(), command)?;
        }
        Ok(journal)
    }

    pub fn apply(
        &mut self,
        expected_revision: u64,
        command: VoxelEditCommand,
    ) -> Result<&VoxelEditReceipt, VoxelJournalError> {
        let current = self.revision();
        if expected_revision != current {
            return Err(VoxelJournalError::Stale {
                expected: expected_revision,
                current,
            });
        }
        if current == u64::MAX {
            return Err(VoxelJournalError::Invalid("revision exhausted"));
        }
        let (op, targets, damage_updates) = self.prepare_targets(&command)?;
        let planned = stage_voxel_targets(&mut self.world, &op, &targets, true)?;
        let revision = planned.edit_set.rev;
        commit_planned_edit(&mut self.world, &planned)?;

        let mut touched: BTreeSet<_> = targets.iter().copied().collect();
        for (coord, damage) in damage_updates {
            self.damage.insert(coord, damage);
            touched.insert(coord);
        }
        let detached: BTreeSet<_> = planned
            .structure
            .unsupported_components
            .iter()
            .flat_map(|component| component.voxels.iter().map(|(coord, _)| *coord))
            .collect();
        self.collapsed_cells.extend(
            detached
                .iter()
                .filter(|coord| self.original_cells.contains_key(*coord)),
        );

        // Coalesce a staged placement followed by collapse to its final cell.
        let mut geometry = BTreeMap::new();
        for backup in &planned.voxel_backups {
            geometry.entry(backup.coord).or_insert(backup.previous);
        }
        let mut nav_by_brick: BTreeMap<_, VoxelBounds> = BTreeMap::new();
        let mut changed = BTreeSet::new();
        for (coord, previous) in geometry {
            let next = get_cell(&self.world.field, coord);
            touched.insert(coord);
            self.damage.remove(&coord);
            if self.original_cells.get(&coord) == Some(&next) {
                self.collapsed_cells.remove(&coord);
            }
            if previous != next {
                let brick = voxel_brick(coord);
                self.overlays.entry(brick).or_default().insert(coord, next);
                changed.insert(coord);
                nav_by_brick
                    .entry(brick)
                    .or_insert(VoxelBounds {
                        min: coord,
                        max: coord,
                    })
                    .include(coord);
            }
        }
        if matches!(command, VoxelEditCommand::Place { .. }) {
            for coord in targets {
                self.damage.remove(&coord);
            }
        }

        let route_disruptions = self.update_routes(revision, &changed);
        let structure_events = self.update_structure_status(revision, &touched, &detached);
        let clusters = fracture_clusters(
            revision,
            &planned.structure.unsupported_components,
            &self.world.structure_config.strength_table,
            &self.world.fracture_config,
        );
        self.log.commands.push(command);
        self.receipts.push(VoxelEditReceipt {
            revision,
            nav_dirty: nav_by_brick
                .into_iter()
                .map(|(brick, bounds)| NavDirtyBounds { brick, bounds })
                .collect(),
            collision_dirty: planned
                .edit_set
                .bricks
                .iter()
                .zip(&planned.edit_set.collider_changes)
                .map(|(brick, collider)| CollisionDirtyChunk {
                    brick: brick.coord,
                    revision: brick.revision,
                    dirty_mask: brick.dirty_mask,
                    remove_collision: collider.box_count == 0,
                })
                .collect(),
            route_disruptions,
            structure_events,
            clusters,
        });
        Ok(self.receipts.last().unwrap())
    }

    fn prepare_targets(
        &self,
        command: &VoxelEditCommand,
    ) -> Result<PreparedTargets, VoxelJournalError> {
        let (bounds, shape) = match command {
            VoxelEditCommand::Damage { bounds, shape, .. }
            | VoxelEditCommand::Carve { bounds, shape } => (*bounds, *shape),
            VoxelEditCommand::Place { bounds, .. }
            | VoxelEditCommand::SettleRubble { bounds, .. } => (*bounds, EditShape::Box),
        };
        let mut coords = edit_coords(bounds, shape)?;
        let mut updates = Vec::new();
        let op = match *command {
            VoxelEditCommand::Damage {
                damage_kind,
                intensity,
                ..
            } => {
                if intensity == 0 {
                    return Err(VoxelJournalError::Invalid("zero damage intensity"));
                }
                coords.retain(|&coord| {
                    let cell = get_cell(&self.world.field, coord);
                    if !cell.solid {
                        return false;
                    }
                    let strength = self
                        .world
                        .structure_config
                        .strength_table
                        .get(cell.semantic_material_id);
                    let material = self
                        .materials
                        .get(cell.semantic_material_id)
                        .expect("journal cells use validated materials");
                    let damage = damage_kind.damage_permille(intensity, strength, material);
                    if damage == 0 {
                        return false;
                    }
                    let total = damage + self.damage.get(&coord).copied().unwrap_or(0);
                    if total < 1000 {
                        updates.push((coord, total));
                    }
                    total >= 1000
                });
                EditOp::Carve
            }
            VoxelEditCommand::Carve { .. } => EditOp::Carve,
            VoxelEditCommand::Place {
                palette_index,
                material_id,
                ..
            }
            | VoxelEditCommand::SettleRubble {
                palette_index,
                material_id,
                ..
            } => {
                validate_material(&self.materials, material_id)?;
                if matches!(command, VoxelEditCommand::SettleRubble { .. })
                    && coords
                        .iter()
                        .any(|&coord| get_cell(&self.world.field, coord).solid)
                {
                    return Err(VoxelJournalError::Invalid("rubble overlaps solid geometry"));
                }
                EditOp::Place {
                    palette_index,
                    semantic_material_id: material_id,
                }
            }
        };
        Ok((op, coords, updates))
    }

    fn update_routes(
        &mut self,
        revision: u64,
        changed: &BTreeSet<[i32; 3]>,
    ) -> Vec<RouteDisruptionNotice> {
        let mut notices = Vec::new();
        for route in &self.log.baseline.routes {
            let Some(bounds) = VoxelBounds::covering(
                route
                    .required_floor
                    .intersection(changed)
                    .chain(route.clearance.intersection(changed))
                    .copied(),
            ) else {
                continue;
            };
            let status = if route
                .required_floor
                .iter()
                .any(|&coord| !get_cell(&self.world.field, coord).solid)
            {
                RouteState::Severed
            } else if route
                .clearance
                .iter()
                .any(|&coord| get_cell(&self.world.field, coord).solid)
            {
                RouteState::Blocked
            } else {
                RouteState::Open
            };
            let previous = self.route_status.insert(route.id.clone(), status).unwrap();
            if previous != status {
                notices.push(RouteDisruptionNotice {
                    revision,
                    route_id: route.id.clone(),
                    structure_id: route.structure_id.clone(),
                    previous,
                    status,
                    bounds,
                });
            }
        }
        notices
    }

    fn update_structure_status(
        &mut self,
        revision: u64,
        touched: &BTreeSet<[i32; 3]>,
        detached: &BTreeSet<[i32; 3]>,
    ) -> Vec<StructureDamageEvent> {
        let mut events = Vec::new();
        for spec in &self.log.baseline.structures {
            if spec.cells.is_disjoint(touched) {
                continue;
            }
            let mut repair_materials = BTreeMap::new();
            let mut missing = 0;
            let mut breached = false;
            for &coord in &spec.cells {
                let original = self.original_cells[&coord];
                let current = get_cell(&self.world.field, coord);
                if !current.solid {
                    missing += 1;
                    breached |= spec.breach_cells.contains(&coord);
                }
                if current != original || self.damage.contains_key(&coord) {
                    *repair_materials
                        .entry(original.semantic_material_id)
                        .or_insert(0) += 1;
                }
            }
            let previous = &self.structure_status[&spec.id];
            let status =
                if missing == spec.cells.len() || !spec.cells.is_disjoint(&self.collapsed_cells) {
                    StructureStatus::Collapsed
                } else if breached {
                    StructureStatus::Breached
                } else if !repair_materials.is_empty() {
                    StructureStatus::Damaged
                } else {
                    StructureStatus::Intact
                };
            let debris_bounds = VoxelBounds::covering(spec.cells.intersection(detached).copied());
            if status != previous.status
                || repair_materials != previous.repair_materials
                || debris_bounds.is_some()
            {
                let mut event = structure_event(spec, revision, previous.status, status);
                event.repair_materials = repair_materials;
                event.debris_bounds = debris_bounds;
                event
                    .affected_route_ids
                    .clone_from(&previous.affected_route_ids);
                self.structure_status.insert(spec.id.clone(), event.clone());
                events.push(event);
            }
        }
        events
    }
}

type PreparedTargets = (EditOp, Vec<[i32; 3]>, Vec<([i32; 3], u16)>);

fn edit_coords(bounds: VoxelBounds, shape: EditShape) -> Result<Vec<[i32; 3]>, VoxelJournalError> {
    let count = EditBrush::carve_box(bounds.min, bounds.max)
        .cell_count()
        .filter(|&count| count <= DEFAULT_MAX_BRUSH_VOXELS)
        .ok_or(VoxelJournalError::Invalid("edit bounds or volume"))?;
    let spans = std::array::from_fn::<_, 3, _>(|axis| {
        i64::from(bounds.max[axis]) - i64::from(bounds.min[axis]) + 1
    });
    let scale = (spans[0] * spans[1] * spans[2]).pow(2);
    let mut coords = Vec::with_capacity(count);
    for x in bounds.min[0]..=bounds.max[0] {
        for y in bounds.min[1]..=bounds.max[1] {
            for z in bounds.min[2]..=bounds.max[2] {
                let coord = [x, y, z];
                if shape == EditShape::Ellipsoid {
                    // Exact integer test at voxel centers. The brush-volume cap
                    // bounds all intermediate products well inside i64.
                    let mut distance = 0;
                    for axis in 0..3 {
                        let offset = 2 * (i64::from(coord[axis]) - i64::from(bounds.min[axis])) + 1
                            - spans[axis];
                        distance +=
                            (offset * (spans[0] * spans[1] * spans[2] / spans[axis])).pow(2);
                    }
                    if distance > scale {
                        continue;
                    }
                }
                coords.push(coord);
            }
        }
    }
    Ok(coords)
}

fn structure_event(
    spec: &StructureSpec,
    revision: u64,
    previous: StructureStatus,
    status: StructureStatus,
) -> StructureDamageEvent {
    StructureDamageEvent {
        revision,
        structure_id: spec.id.clone(),
        previous,
        status,
        bridge_id: (spec.kind == StructureKind::Bridge).then(|| spec.id.clone()),
        building_id: (spec.kind == StructureKind::Building).then(|| spec.id.clone()),
        affected_route_ids: Vec::new(),
        debris_bounds: None,
        repair_materials: BTreeMap::new(),
    }
}

fn validate_material(
    materials: &crate::material::MaterialRegistry,
    id: u16,
) -> Result<(), VoxelJournalError> {
    if !materials.get(id).is_some_and(|spec| !spec.is_fluid) {
        return Err(VoxelJournalError::Invalid(
            "unknown or non-solid semantic material",
        ));
    }
    Ok(())
}

fn get_cell(field: &VoxelField, [x, y, z]: [i32; 3]) -> VoxelCell {
    field.get_voxel(x, y, z).unwrap_or_else(VoxelCell::empty)
}

fn set_cell(field: &mut VoxelField, [x, y, z]: [i32; 3], cell: VoxelCell) {
    field.set_voxel(x, y, z, cell);
}

fn voxel_brick([x, y, z]: [i32; 3]) -> [i32; 3] {
    let ((bx, by, bz), _) = split_voxel_coords(x, y, z);
    [bx, by, bz]
}
