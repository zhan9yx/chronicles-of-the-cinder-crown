//! Authoritative structural collision & walkable support generation for M1-04 streets.
//!
//! Resolves Root Cause #1 (Astra Master Blueprint §2.2 / §4.2 C):
//! - Authoritative structural elevation (`structural_height_q()`) enters Jolt collision,
//!   character foot support, and navigation — preserving true 100-150 mm curbs,
//!   -50..-100 mm gutters, and -25..-75 mm wheel ruts without squashing them to 1-14 mm.
//! - Cosmetic micro-detail (`cosmetic_delta_mm`, `±12 mm`) is strictly excluded from
//!   collision geometry.
//! - Covered drainage gutters emit a valid two-span column: sunken `WATER_CHANNEL` bed
//!   below an independent walkable grate bridge span so water flows beneath pedestrians.
//! - Doorway, bridge, stairs, and water protection masks freeze elevation at `base_y_q`
//!   and enforce paved/protected no-grass invariants.

use serde::{Deserialize, Serialize};

use super::micro_surface::{SurfaceCell, SurfaceMasks, SurfacePatch, PATCH_SIDE};
use super::street_section::{road_sample_flags, RoadSurfaceSample, SurfaceZone};
use super::{
    point_to_segment_distance_2d, ColumnSpans, PointQ, ReliefError, ReliefMaterialId as Mat,
    SolidSpan, SpanFlags, AVATAR_MAX_STEP_Q, Q, Q_PER_MM,
};

/// Minimum nominal urban curb step-up in mm (`100 mm`).
pub const MIN_CURB_STEP_UP_MM: i16 = 100;
/// Maximum nominal urban curb step-up in mm (`150 mm`, well below `AVATAR_MAX_STEP_Q = 300 mm`).
pub const MAX_CURB_STEP_UP_MM: i16 = 150;
/// Nominal structural thickness of a walkable gutter grate bridge cover in mm (`25 mm = 50 Q`).
pub const GUTTER_GRATE_THICKNESS_MM: i16 = 25;
/// Default solid backing thickness below walkable terrain support spans (`0.25 m = 500 Q`).
pub const DEFAULT_SUPPORT_BACKING_Q: Q = Q(500);

/// Classification of the authoritative collision support generated for a cell.
#[derive(Clone, Copy, Debug, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum StreetSupportMode {
    /// Standard walkable structural surface at `cell.structural_height_q()`.
    AuthoritativeSurface,
    /// Raised curb top (`+100..+150 mm`), navigable single step-up (`<= AVATAR_MAX_STEP_Q`).
    CurbStepUp,
    /// Open sunken drainage gutter channel (`-50..-100 mm`).
    GutterChannel,
    /// Two-span drainage gutter covered by a walkable grate bridge at carriageway edge height.
    GutterGrateBridge,
    /// Protected doorway/bridge/stairs/water/locked surface pinned to exact `base_y_q`.
    ProtectedStructure,
}

/// Authoritative collision support for a single 50 mm surface cell.
#[derive(Clone, Debug, PartialEq, Eq)]
pub struct StreetCollisionCell {
    pub zone: SurfaceZone,
    pub mode: StreetSupportMode,
    /// Authoritative walkable foot-support elevation in `Q` (excludes `cosmetic_delta_mm`).
    pub walkable_top_q: Q,
    /// Lower drainage channel bed elevation for [`StreetSupportMode::GutterGrateBridge`].
    pub channel_bed_q: Option<Q>,
    /// Validated, sorted, non-overlapping half-open `[lo_q, hi_q)` solid spans.
    pub spans: ColumnSpans,
    /// True if grass scatter & shader grass weight are strictly forbidden on this cell.
    pub grass_forbidden: bool,
    /// True if this cell is locked by a protection mask.
    pub protected: bool,
}

/// Greedy-merged rectangular structural collider slab for Jolt heightfield/box compound export.
#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize)]
pub struct StreetCollisionSpanRect {
    pub min_cell: [i64; 2],
    pub max_cell_exclusive: [i64; 2],
    pub min_world_mm: [i64; 2],
    pub max_world_mm: [i64; 2],
    pub lo_q: Q,
    pub hi_q: Q,
    pub zone: SurfaceZone,
    pub mode: StreetSupportMode,
    pub material: Mat,
    pub flags: u32,
}

/// Quantitative step-clearance check between two adjacent walkable cells.
#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize)]
pub struct StepClearance {
    pub delta_q: i64,
    pub delta_mm: i32,
    pub walkable_by_avatar: bool,
    pub is_curb_transition: bool,
}

/// Protection mask category for doorway, bridge, stairs, water, and locked structures.
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum ProtectionMaskKind {
    Doorway,
    Bridge,
    Stairs,
    Water,
    LockedStructure,
}

/// Spatial protection volume locking street elevation in an XZ segment corridor + Y band.
#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
pub struct ProtectionMaskVolume {
    pub id: String,
    pub kind: ProtectionMaskKind,
    /// Corridor endpoints `[x, z]` in meters. For point/circle masks, set `start_xz_m == end_xz_m`.
    pub start_xz_m: [f64; 2],
    pub end_xz_m: [f64; 2],
    /// Horizontal protection radius in meters (`>= 0`).
    pub radius_m: f64,
    /// Inclusive vertical protection range `[min_y_q, max_y_q]`.
    pub min_y_q: Q,
    pub max_y_q: Q,
}

impl ProtectionMaskVolume {
    pub fn doorway_threshold(
        id: impl Into<String>,
        start_xz_m: [f64; 2],
        end_xz_m: [f64; 2],
        half_width_m: f64,
        threshold_y_q: Q,
        vertical_band_q: Q,
    ) -> Self {
        Self {
            id: id.into(),
            kind: ProtectionMaskKind::Doorway,
            start_xz_m,
            end_xz_m,
            radius_m: half_width_m.max(0.05),
            min_y_q: threshold_y_q.saturating_sub(vertical_band_q),
            max_y_q: threshold_y_q.saturating_add(vertical_band_q),
        }
    }

    pub fn corridor(
        id: impl Into<String>,
        kind: ProtectionMaskKind,
        start_xz_m: [f64; 2],
        end_xz_m: [f64; 2],
        radius_m: f64,
        min_y_q: Q,
        max_y_q: Q,
    ) -> Self {
        Self {
            id: id.into(),
            kind,
            start_xz_m,
            end_xz_m,
            radius_m: radius_m.max(0.0),
            min_y_q,
            max_y_q,
        }
    }

    pub fn contains(&self, point: PointQ, y_q: Q) -> bool {
        if y_q < self.min_y_q || y_q > self.max_y_q {
            return false;
        }
        let xz = point.to_meters();
        point_to_segment_distance_2d(xz, self.start_xz_m, self.end_xz_m) <= self.radius_m
    }
}

/// Evaluate all active protection volumes at `(point, base_y_q)` into [`SurfaceMasks`].
pub fn evaluate_protection_masks(
    point: PointQ,
    base_y_q: Q,
    volumes: &[ProtectionMaskVolume],
) -> SurfaceMasks {
    let mut masks = SurfaceMasks::default();
    for volume in volumes {
        if !volume.contains(point, base_y_q) {
            continue;
        }
        match volume.kind {
            ProtectionMaskKind::Doorway => masks.doorway = true,
            ProtectionMaskKind::Bridge => masks.bridge = true,
            ProtectionMaskKind::Stairs => masks.stairs = true,
            ProtectionMaskKind::Water => masks.water = true,
            ProtectionMaskKind::LockedStructure => masks.protected = true,
        }
    }
    masks
}

/// Enforce doorway/bridge/stairs/water protection masks directly on a [`RoadSurfaceSample`].
///
/// Zeroes both structural and cosmetic deltas so the graded structure elevation stays exact,
/// marks `PROTECTED | NO_GRASS`, and annotates structure-specific flags.
pub fn apply_protection_masks_to_sample(sample: &mut RoadSurfaceSample, masks: SurfaceMasks) {
    if !(masks.doorway || masks.bridge || masks.stairs || masks.water || masks.protected) {
        return;
    }
    sample.structural_delta_mm = 0;
    sample.cosmetic_delta_mm = 0;
    sample.relief_mm = 0;
    sample.flags |= road_sample_flags::PROTECTED | road_sample_flags::NO_GRASS;
    if masks.doorway {
        sample.flags |= road_sample_flags::DOORWAY_MASK;
    }
    if masks.bridge {
        sample.zone = SurfaceZone::Bridge;
        sample.flags |= road_sample_flags::BRIDGE_DECK | road_sample_flags::PAVED;
    } else if masks.stairs {
        sample.zone = SurfaceZone::Stairs;
        sample.flags |= road_sample_flags::STAIR_FLIGHT | road_sample_flags::PAVED;
    }
}

/// Build authoritative structural collision spans for one [`SurfaceCell`].
///
/// Key invariants:
/// - `walkable_top_q` uses `cell.structural_height_q()` (or `base_y_q` on grate covers and
///   protected structures) and NEVER includes `cell.cosmetic_delta_mm`.
/// - Paved, hardscape, and protected cells always set `grass_forbidden = true`.
/// - Covered drainage gutters emit a valid 2-span `ColumnSpans`: sunken `WATER_CHANNEL`
///   bed beneath a non-overlapping walkable bridge grate span.
pub fn build_street_collision_cell(
    cell: SurfaceCell,
    sample: Option<&RoadSurfaceSample>,
    owner_id: u32,
) -> Result<StreetCollisionCell, ReliefError> {
    let zone = sample.map_or(cell.zone, |s| s.zone);
    let is_protected = cell.flags & SurfaceCell::PROTECTED != 0
        || sample.is_some_and(|s| s.has_flag(road_sample_flags::PROTECTED))
        || zone.is_protected_structure();

    let grass_forbidden = !cell.grass_allowed()
        || zone.is_hardscape()
        || is_protected
        || sample.is_some_and(|s| !s.grass_allowed());

    if is_protected {
        let top_q = cell.base_y_q;
        let lo_q = top_q.saturating_sub(DEFAULT_SUPPORT_BACKING_Q);
        let mut span_flags = SpanFlags::WALKABLE | SpanFlags::PROTECTED | SpanFlags::EDIT_LOCKED;
        if zone == SurfaceZone::Bridge {
            span_flags |= SpanFlags::BRIDGE_DECK | SpanFlags::LOAD_BEARING;
        } else if zone == SurfaceZone::Stairs {
            span_flags |= SpanFlags::STAIR_STEP | SpanFlags::LOAD_BEARING;
        }
        let span = SolidSpan::new(lo_q, top_q, cell.material, owner_id, span_flags)?;
        return Ok(StreetCollisionCell {
            zone,
            mode: StreetSupportMode::ProtectedStructure,
            walkable_top_q: top_q,
            channel_bed_q: None,
            spans: ColumnSpans::single(span)?,
            grass_forbidden: true,
            protected: true,
        });
    }

    let is_grate = cell.flags & SurfaceCell::GUTTER_GRATE != 0
        || sample.is_some_and(|s| s.has_flag(road_sample_flags::GUTTER_GRATE));

    if zone == SurfaceZone::Gutter && is_grate {
        // Two-span column: sunken water channel bed below a walkable grate bridge cover at base_y_q.
        let structural_top_q = cell.structural_height_q();
        let grate_top_q = cell.base_y_q;
        let channel_bed_q = structural_top_q.min(grate_top_q.saturating_sub(Q(40)));
        let available_gap_q = grate_top_q.0.saturating_sub(channel_bed_q.0);
        let grate_thickness_q =
            Q((i64::from(GUTTER_GRATE_THICKNESS_MM) * Q_PER_MM).min(available_gap_q / 2).max(10));
        let grate_lo_q = grate_top_q.saturating_sub(grate_thickness_q);
        let bed_hi_q = channel_bed_q.min(grate_lo_q.saturating_sub(Q(10)));
        let bed_lo_q = bed_hi_q.saturating_sub(DEFAULT_SUPPORT_BACKING_Q);

        let bed_span = SolidSpan::new(
            bed_lo_q,
            bed_hi_q,
            Mat::WATER_CHANNEL_STONE,
            owner_id,
            SpanFlags::WATER_CHANNEL | SpanFlags::LOAD_BEARING,
        )?;
        let grate_span = SolidSpan::new(
            grate_lo_q,
            grate_top_q,
            Mat::ASHLAR,
            owner_id,
            SpanFlags::WALKABLE | SpanFlags::STREET_DECK | SpanFlags::LOAD_BEARING,
        )?;
        let spans = ColumnSpans::from_sorted_validated(vec![bed_span, grate_span])?;
        return Ok(StreetCollisionCell {
            zone,
            mode: StreetSupportMode::GutterGrateBridge,
            walkable_top_q: grate_top_q,
            channel_bed_q: Some(bed_hi_q),
            spans,
            grass_forbidden: true,
            protected: false,
        });
    }

    let top_q = cell.structural_height_q();
    let lo_q = top_q.saturating_sub(DEFAULT_SUPPORT_BACKING_Q);

    let (mode, span_flags) = if zone == SurfaceZone::Gutter {
        (
            StreetSupportMode::GutterChannel,
            SpanFlags::WALKABLE | SpanFlags::WATER_CHANNEL | SpanFlags::STREET_DECK,
        )
    } else if zone == SurfaceZone::Curb
        || (cell.flags & SurfaceCell::CURB_STEP != 0)
        || sample.is_some_and(|s| s.has_flag(road_sample_flags::CURB_EDGE))
    {
        (
            StreetSupportMode::CurbStepUp,
            SpanFlags::WALKABLE | SpanFlags::STREET_DECK | SpanFlags::LOAD_BEARING,
        )
    } else if cell.flags & SurfaceCell::ROAD != 0 || zone.is_hardscape() {
        (
            StreetSupportMode::AuthoritativeSurface,
            SpanFlags::WALKABLE | SpanFlags::STREET_DECK,
        )
    } else {
        (
            StreetSupportMode::AuthoritativeSurface,
            SpanFlags::WALKABLE | SpanFlags::NATURAL_TERRAIN,
        )
    };

    let span = SolidSpan::new(lo_q, top_q, cell.material, owner_id, span_flags)?;
    Ok(StreetCollisionCell {
        zone,
        mode,
        walkable_top_q: top_q,
        channel_bed_q: (mode == StreetSupportMode::GutterChannel).then_some(top_q),
        spans: ColumnSpans::single(span)?,
        grass_forbidden,
        protected: false,
    })
}

/// Diagnostic summary produced by [`build_street_collision_patch`].
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq, Serialize, Deserialize)]
pub struct StreetCollisionReport {
    pub owned_cells: usize,
    pub merged_collider_count: usize,
    pub curb_cells: usize,
    pub gutter_cells: usize,
    pub gutter_grate_cells: usize,
    pub protected_cells: usize,
    pub paved_no_grass_cells: usize,
    pub max_curb_step_up_mm: i16,
    pub all_curb_steps_walkable: bool,
    pub all_paved_no_grass: bool,
    pub cosmetic_isolated_from_collision: bool,
}

/// Authoritative structural collision patch aligned 1:1 with a 160x160 [`SurfacePatch`].
#[derive(Clone, Debug, PartialEq, Eq)]
pub struct StreetCollisionPatch {
    pub origin_mm: [i64; 2],
    pub pitch_mm: u16,
    pub walkable_top_q: Vec<Q>,
    pub halo_west_top_q: Vec<Q>,
    pub halo_east_top_q: Vec<Q>,
    pub halo_north_top_q: Vec<Q>,
    pub halo_south_top_q: Vec<Q>,
    pub zones: Vec<SurfaceZone>,
    pub modes: Vec<StreetSupportMode>,
    pub merged_colliders: Vec<StreetCollisionSpanRect>,
    pub report: StreetCollisionReport,
}

/// Cross-chunk collision seam measurement between two adjacent `StreetCollisionPatch` tiles.
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq, Serialize, Deserialize)]
pub struct CollisionSeamReport {
    pub compared_cells: usize,
    pub max_height_seam_mm: i32,
    pub within_5mm_contract: bool,
}

/// Verify height continuity along the shared 160-cell border between two adjacent collision patches.
///
/// Compares each tile's border halo support elevation against the neighbor's owned support
/// elevation at the exact same world cell (`a.halo_east[k]` vs `b.owned_west[k]` and
/// `b.halo_west[k]` vs `a.owned_east[k]` for `east_neighbor == true`, or south/north for `false`),
/// ensuring true cross-chunk seam error stays `<= 5 mm` even across curbs or natural terraces.
pub fn verify_adjacent_collision_seam(
    a: &StreetCollisionPatch,
    b: &StreetCollisionPatch,
    east_neighbor: bool,
) -> CollisionSeamReport {
    let mut compared_cells = 0usize;
    let mut max_height_seam_mm = 0_i32;
    for k in 0..PATCH_SIDE {
        let ku = k as usize;
        let (a_owned, b_halo_for_a, b_owned, a_halo_for_b) = if east_neighbor {
            (
                a.support_at_local(PATCH_SIDE - 1, k),
                b.halo_west_top_q.get(ku).copied(),
                b.support_at_local(0, k),
                a.halo_east_top_q.get(ku).copied(),
            )
        } else {
            (
                a.support_at_local(k, PATCH_SIDE - 1),
                b.halo_north_top_q.get(ku).copied(),
                b.support_at_local(k, 0),
                a.halo_south_top_q.get(ku).copied(),
            )
        };
        if let (Some(qa), Some(qb_halo), Some(qb), Some(qa_halo)) =
            (a_owned, b_halo_for_a, b_owned, a_halo_for_b)
        {
            compared_cells += 1;
            let diff_a = ((qa.abs_diff(qb_halo) + (Q_PER_MM as u64 / 2)) / Q_PER_MM as u64) as i32;
            let diff_b = ((qb.abs_diff(qa_halo) + (Q_PER_MM as u64 / 2)) / Q_PER_MM as u64) as i32;
            max_height_seam_mm = max_height_seam_mm.max(diff_a).max(diff_b);
        }
    }
    CollisionSeamReport {
        compared_cells,
        max_height_seam_mm,
        within_5mm_contract: compared_cells == PATCH_SIDE as usize && max_height_seam_mm <= 5,
    }
}

impl StreetCollisionPatch {
    /// Query the authoritative walkable foot-support elevation at owned local cell `(x, z)`.
    pub fn support_at_local(&self, x: i64, z: i64) -> Option<Q> {
        if !(0..PATCH_SIDE).contains(&x) || !(0..PATCH_SIDE).contains(&z) {
            return None;
        }
        let idx = z as usize * PATCH_SIDE as usize + x as usize;
        self.walkable_top_q.get(idx).copied()
    }

    /// Query the semantic zone at owned local cell `(x, z)`.
    pub fn zone_at_local(&self, x: i64, z: i64) -> Option<SurfaceZone> {
        if !(0..PATCH_SIDE).contains(&x) || !(0..PATCH_SIDE).contains(&z) {
            return None;
        }
        let idx = z as usize * PATCH_SIDE as usize + x as usize;
        self.zones.get(idx).copied()
    }

    /// Query the support mode at owned local cell `(x, z)`.
    pub fn mode_at_local(&self, x: i64, z: i64) -> Option<StreetSupportMode> {
        if !(0..PATCH_SIDE).contains(&x) || !(0..PATCH_SIDE).contains(&z) {
            return None;
        }
        let idx = z as usize * PATCH_SIDE as usize + x as usize;
        self.modes.get(idx).copied()
    }

    /// Measure the step height and avatar walkability clearance between two owned local cells.
    pub fn step_clearance_between(&self, a: [i64; 2], b: [i64; 2]) -> Option<StepClearance> {
        let ya = self.support_at_local(a[0], a[1])?;
        let yb = self.support_at_local(b[0], b[1])?;
        let ma = self.mode_at_local(a[0], a[1])?;
        let mb = self.mode_at_local(b[0], b[1])?;
        let delta_q = yb.0.saturating_sub(ya.0);
        let delta_mm = (delta_q / Q_PER_MM) as i32;
        Some(StepClearance {
            delta_q,
            delta_mm,
            walkable_by_avatar: delta_q.unsigned_abs() <= AVATAR_MAX_STEP_Q.0 as u64,
            is_curb_transition: ma == StreetSupportMode::CurbStepUp
                || mb == StreetSupportMode::CurbStepUp,
        })
    }
}

#[derive(Clone, Copy, PartialEq, Eq)]
struct MergeKey {
    walkable_top_q: Q,
    lo_q: Q,
    zone: SurfaceZone,
    mode: StreetSupportMode,
    material: Mat,
    flags: u32,
}

/// Build authoritative structural collision spans and greedy-merged Jolt collider slabs
/// for every owned cell (`0..160 x 0..160`) in `patch`.
pub fn build_street_collision_patch(
    patch: &SurfacePatch,
    owner_id: u32,
) -> Result<StreetCollisionPatch, ReliefError> {
    build_street_collision_patch_with_overrides(patch, None, owner_id)
}

/// Build authoritative structural collision spans with optional per-cell resolved
/// [`SurfaceCell`] overrides (e.g., junction-arbitrated carriageway/crossing ownership
/// from `surface_patch_render`).
pub fn build_street_collision_patch_with_overrides(
    patch: &SurfacePatch,
    cell_overrides: Option<&[SurfaceCell]>,
    owner_id: u32,
) -> Result<StreetCollisionPatch, ReliefError> {
    let side = PATCH_SIDE as usize;
    let total = side * side;
    let mut walkable_top_q = Vec::with_capacity(total);
    let mut zones = Vec::with_capacity(total);
    let mut modes = Vec::with_capacity(total);
    let mut keys = Vec::with_capacity(total);

    let mut report = StreetCollisionReport {
        owned_cells: total,
        all_curb_steps_walkable: true,
        all_paved_no_grass: true,
        cosmetic_isolated_from_collision: true,
        ..Default::default()
    };

    for z in 0..PATCH_SIDE {
        for x in 0..PATCH_SIDE {
            let flat_idx = z as usize * side + x as usize;
            let cell = if let Some(overrides) = cell_overrides {
                overrides.get(flat_idx).copied().ok_or(ReliefError::OutOfTileBounds {
                    local_x: x as u32,
                    local_z: z as u32,
                    tile_cells: PATCH_SIDE as u32,
                })?
            } else {
                patch
                    .cell(x, z)
                    .ok_or(ReliefError::OutOfTileBounds {
                        local_x: x as u32,
                        local_z: z as u32,
                        tile_cells: PATCH_SIDE as u32,
                    })?
            };
            let col = build_street_collision_cell(cell, None, owner_id)?;
            let top_span = col
                .spans
                .spans()
                .last()
                .expect("StreetCollisionCell always contains >= 1 span");

            // Verify cosmetic micro-detail never leaks into walkable collision top.
            let expected_top = match col.mode {
                StreetSupportMode::GutterGrateBridge | StreetSupportMode::ProtectedStructure => {
                    cell.base_y_q
                }
                _ => cell.structural_height_q(),
            };
            if col.walkable_top_q != expected_top {
                report.cosmetic_isolated_from_collision = false;
            }

            if (cell.flags & SurfaceCell::PAVED != 0 || col.zone.is_hardscape())
                && (!col.grass_forbidden || cell.grass_allowed())
            {
                report.all_paved_no_grass = false;
            }
            if col.grass_forbidden && (cell.flags & SurfaceCell::PAVED != 0 || col.zone.is_hardscape())
            {
                report.paved_no_grass_cells += 1;
            }

            match col.mode {
                StreetSupportMode::CurbStepUp => {
                    report.curb_cells += 1;
                    let step_mm = cell.structural_delta_mm.max(0);
                    report.max_curb_step_up_mm = report.max_curb_step_up_mm.max(step_mm);
                    if i64::from(step_mm) * Q_PER_MM > AVATAR_MAX_STEP_Q.0 {
                        report.all_curb_steps_walkable = false;
                    }
                }
                StreetSupportMode::GutterChannel => report.gutter_cells += 1,
                StreetSupportMode::GutterGrateBridge => {
                    report.gutter_cells += 1;
                    report.gutter_grate_cells += 1;
                }
                StreetSupportMode::ProtectedStructure => report.protected_cells += 1,
                StreetSupportMode::AuthoritativeSurface => {}
            }

            walkable_top_q.push(col.walkable_top_q);
            zones.push(col.zone);
            modes.push(col.mode);
            keys.push(MergeKey {
                walkable_top_q: col.walkable_top_q,
                lo_q: top_span.lo_q,
                zone: col.zone,
                mode: col.mode,
                material: top_span.material,
                flags: top_span.flags,
            });
        }
    }

    // Verify every curb-to-neighbor transition stays within AVATAR_MAX_STEP_Q (300 mm).
    for z in 0..side {
        for x in 0..side {
            let idx = z * side + x;
            if modes[idx] != StreetSupportMode::CurbStepUp {
                continue;
            }
            let y_here = walkable_top_q[idx];
            for (dx, dz) in [(-1_isize, 0), (1, 0), (0, -1), (0, 1)] {
                let nx = x as isize + dx;
                let nz = z as isize + dz;
                if nx < 0 || nz < 0 || nx >= side as isize || nz >= side as isize {
                    continue;
                }
                let nidx = nz as usize * side + nx as usize;
                let step_q = y_here.abs_diff(walkable_top_q[nidx]);
                if step_q > AVATAR_MAX_STEP_Q.0 as u64 {
                    report.all_curb_steps_walkable = false;
                }
            }
        }
    }

    // Greedy-merge coplanar structural colliders across identical (walkable_top_q, zone, mode, flags).
    let mut visited = vec![false; total];
    let mut merged_colliders = Vec::new();
    let pitch = i64::from(patch.pitch_mm);
    for z in 0..side {
        for x in 0..side {
            let idx = z * side + x;
            if visited[idx] {
                continue;
            }
            let key = keys[idx];
            let mut end_x = x + 1;
            while end_x < side && !visited[z * side + end_x] && keys[z * side + end_x] == key {
                end_x += 1;
            }
            let mut end_z = z + 1;
            while end_z < side
                && (x..end_x).all(|ix| !visited[end_z * side + ix] && keys[end_z * side + ix] == key)
            {
                end_z += 1;
            }
            for iz in z..end_z {
                visited[iz * side + x..iz * side + end_x].fill(true);
            }
            merged_colliders.push(StreetCollisionSpanRect {
                min_cell: [x as i64, z as i64],
                max_cell_exclusive: [end_x as i64, end_z as i64],
                min_world_mm: [
                    patch.origin_mm[0] + x as i64 * pitch,
                    patch.origin_mm[1] + z as i64 * pitch,
                ],
                max_world_mm: [
                    patch.origin_mm[0] + end_x as i64 * pitch,
                    patch.origin_mm[1] + end_z as i64 * pitch,
                ],
                lo_q: key.lo_q,
                hi_q: key.walkable_top_q,
                zone: key.zone,
                mode: key.mode,
                material: key.material,
                flags: key.flags,
            });
        }
    }
    report.merged_collider_count = merged_colliders.len();

    let mut halo_west_top_q = Vec::with_capacity(side);
    let mut halo_east_top_q = Vec::with_capacity(side);
    let mut halo_north_top_q = Vec::with_capacity(side);
    let mut halo_south_top_q = Vec::with_capacity(side);
    let sample_halo_top = |hx: i64, hz: i64| -> Result<Q, ReliefError> {
        let hcell = patch.cell(hx, hz).ok_or(ReliefError::OutOfTileBounds {
            local_x: hx.max(0) as u32,
            local_z: hz.max(0) as u32,
            tile_cells: PATCH_SIDE as u32,
        })?;
        Ok(build_street_collision_cell(hcell, None, owner_id)?.walkable_top_q)
    };
    for k in 0..PATCH_SIDE {
        halo_west_top_q.push(sample_halo_top(-1, k)?);
        halo_east_top_q.push(sample_halo_top(PATCH_SIDE, k)?);
        halo_north_top_q.push(sample_halo_top(k, -1)?);
        halo_south_top_q.push(sample_halo_top(k, PATCH_SIDE)?);
    }

    Ok(StreetCollisionPatch {
        origin_mm: patch.origin_mm,
        pitch_mm: patch.pitch_mm,
        walkable_top_q,
        halo_west_top_q,
        halo_east_top_q,
        halo_north_top_q,
        halo_south_top_q,
        zones,
        modes,
        merged_colliders,
        report,
    })
}
