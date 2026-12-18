//! Transactional voxel edit planner, dirty-brick boundary propagation,
//! structural collapse + fracture coupling, watertightness & `water_revision` coupling,
//! and lossless edit cancellation (Blueprint §3.3 `211A`).

use crate::fracture::{
    DropClaimReceipt, FractureConfig, FractureDropGuard, FractureOutcome, preview_fracture,
};
use crate::kernel::{Reject, RejectCode, Scope};
use crate::session_tx::{ColliderChange, EditBrick, EditSet, PortalChange};
use crate::structure::{
    StructureAnalysis, StructureConfig, SupportSummary, analyze_structure,
};
use crate::voxel_field::{
    BRICK_SIZE, VoxelCell, VoxelField, WatertightReport, split_voxel_coords,
};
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

    pub fn place_single(
        coord: [i32; 3],
        palette_index: u32,
        semantic_material_id: u16,
    ) -> Self {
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

    let mut required_materials: BTreeMap<u16, u64> = BTreeMap::new();
    if let EditOp::Place {
        palette_index,
        semantic_material_id,
    } = brush.op
    {
        let next_cell = VoxelCell::solid(palette_index, semantic_material_id);
        for &coord in &target_coords {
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
            world.inventory.insert(mat_id, avail.saturating_sub(deducted));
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
    for &coord in &target_coords {
        let prev = world
            .field
            .get_voxel(coord[0], coord[1], coord[2])
            .unwrap_or_else(VoxelCell::empty);
        let next = match brush.op {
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

    // Structural stability pass strictly on the awake/dirty brick frontier so unaffected
    // dormant neighbor bricks stay sleeping.
    let awake_bricks: BTreeSet<[i32; 3]> = dirty_masks.keys().copied().collect();
    let structure = analyze_structure(
        &world.field,
        &world.structure_config,
        Some(&awake_bricks),
        &world.neighbor_summaries,
    );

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
    if world.revision != planned.edit_set.rev || world.active_staged_rev != Some(planned.edit_set.rev) {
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
        world
            .field
            .set_voxel(backup.coord[0], backup.coord[1], backup.coord[2], backup.previous);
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
        let nb = dirty_masks.entry([bx.saturating_sub(1), by, bz]).or_insert(0);
        *nb |= neighbor_mask;
    } else if lx + 1 == BRICK_SIZE {
        let nb = dirty_masks.entry([bx.saturating_add(1), by, bz]).or_insert(0);
        *nb |= neighbor_mask;
    }

    if ly == 0 {
        let nb = dirty_masks.entry([bx, by.saturating_sub(1), bz]).or_insert(0);
        *nb |= neighbor_mask;
    } else if ly + 1 == BRICK_SIZE {
        let nb = dirty_masks.entry([bx, by.saturating_add(1), bz]).or_insert(0);
        *nb |= neighbor_mask;
    }

    if lz == 0 {
        let nb = dirty_masks.entry([bx, by, bz.saturating_sub(1)]).or_insert(0);
        *nb |= neighbor_mask;
    } else if lz + 1 == BRICK_SIZE {
        let nb = dirty_masks.entry([bx, by, bz.saturating_add(1)]).or_insert(0);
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
