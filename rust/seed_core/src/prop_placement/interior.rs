//! Constraint-driven 4-Layer Interior Furnishing Solver:
//! - BuildingStratum::Enterable guard + WallSpan/CornerSlot/WindowLightCone extraction
//! - Layer 1: Wall-hugging anchors (`0.02 m` standoff, inward normal yaw, exterior hearth & deep corner priority)
//! - Layer 2: Compound focal vignette templates (organic `+/-10 deg` yaw & `0..0.15 m` slide-out,
//!   `integrated_seating` guard, `L -> M -> S` size degradation)
//! - Layer 3: Surface-mounted tabletop & shelf clutter via `surface_pack`
//! - Layer 4: Floor rugs (`+0.005 m`, `>= 0.85 m` hearth clearance), hanging wall decor
//!   (`y in [1.50, 2.20] m`), and corner micro-clutter
//! - Strict 4-axis SAT OBB zero-overlap + `0.25 m` inflated A* reachability rollback proof.

use crate::prop_placement::obb::{PlacedObb, SpatialHash2D, obbs_conflict};
use crate::prop_placement::reachability::{
    NavGridConfig, NavTarget, compute_escape_spine, distance_to_spine, verify_room_reachability,
};
use crate::prop_placement::rules_codec::{
    PropPlacementRules, RoomArchetypeRule, VignetteChildPattern, VignetteChildRule,
    VignetteTemplateRule, WallAnchorRule, WallPlacementMode,
};
use crate::prop_placement::surface_pack::{pack_surface_clutter, verify_surface_children};
use crate::prop_placement::types::{
    BuildingInteriorResult, DetRng, LayoutDigest, LayoutInvariantReport, PlacedProp,
    PlacedPropSpec, PlacementLayer, PlacementRejectReason, PropSurfaceIndex, PropSurfaceMeta,
    RejectedPlacement, RoomLayoutResult, derive_child_seed, derive_room_seed, quantize_pos_q,
    transform_local_point,
};
use crate::room_kit::{
    BuildingStratum, ClearanceBox, CornerSlot, FloorSlab, FloorSpec, Opening, OpeningKind,
    PartGraph, RoomPolygon, StairLink, Vec2, WallSpan, WindowLightCone, ensure_ccw_vertices,
    extract_corner_slots, extract_door_free_wall_spans, extract_wall_spans,
    extract_window_light_cones, point_in_polygon, polygon_area, polygon_bounds,
};
use serde::{Deserialize, Serialize};
use std::collections::{BTreeMap, BTreeSet};

const MIN_HEARTH_RUG_CLEARANCE_M: f64 = 0.85;
const APPROACH_RESERVATION_HALF_M: f64 = 0.325; // 0.65m x 0.65m walkable stand box

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct RoomSolveRequest {
    pub world_seed: u64,
    pub site_revision: u64,
    pub building_id: String,
    #[serde(default = "default_enterable_stratum")]
    pub building_stratum: BuildingStratum,
    pub room: RoomPolygon,
    #[serde(default)]
    pub all_rooms: Vec<RoomPolygon>,
    pub floor_slab: FloorSlab,
    #[serde(default)]
    pub openings: Vec<Opening>,
    #[serde(default)]
    pub stairs: Vec<StairLink>,
    #[serde(default)]
    pub obstacles: Vec<ClearanceBox>,
    #[serde(default)]
    pub archetype_hint: Option<String>,
    #[serde(default = "default_true")]
    pub prefer_baked: bool,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct BuildingSolveRequest {
    pub world_seed: u64,
    pub site_revision: u64,
    pub building_id: String,
    #[serde(default = "default_enterable_stratum")]
    pub building_stratum: BuildingStratum,
    pub part_graph: PartGraph,
    #[serde(default)]
    pub room_archetype_overrides: BTreeMap<String, String>,
    #[serde(default = "default_true")]
    pub prefer_baked: bool,
}

fn default_enterable_stratum() -> BuildingStratum {
    BuildingStratum::Enterable
}

fn default_true() -> bool {
    true
}

#[derive(Debug, Clone)]
struct DoorKeepout {
    center: Vec2,
    radius_m: f64,
}

#[derive(Debug, Clone)]
struct StairKeepout {
    min_x: f64,
    max_x: f64,
    min_z: f64,
    max_z: f64,
}

/// Canonicalize a room polygon (CCW winding + lexicographically smallest start vertex)
/// so vertex rotation or reversal produces bit-exact identical solver output.
fn canonicalize_polygon(vertices: &[Vec2]) -> Vec<Vec2> {
    let mut verts = ensure_ccw_vertices(vertices);
    if verts.len() < 3 {
        return verts;
    }
    let mut best_idx = 0usize;
    let mut best_key = (quantize_pos_q(verts[0].x), quantize_pos_q(verts[0].z));
    for (idx, v) in verts.iter().enumerate().skip(1) {
        let key = (quantize_pos_q(v.x), quantize_pos_q(v.z));
        if key < best_key {
            best_key = key;
            best_idx = idx;
        }
    }
    verts.rotate_left(best_idx);
    verts
}

fn opening_touches_room(o: &Opening, room: &RoomPolygon) -> bool {
    o.floor_id == room.floor_id
        && (o.room_a == room.room_id || o.room_b.as_deref() == Some(room.room_id.as_str()))
}

fn is_hearth_like_role(role: &str) -> bool {
    let lower = role.to_ascii_lowercase();
    lower.contains("hearth")
        || lower.contains("forge")
        || lower.contains("oven")
        || lower.contains("stove")
}

/// Solver state for one room across Layers 1 -> 2 -> 3 -> 4.
struct RoomSolverCtx<'a> {
    rules: &'a PropPlacementRules,
    index: &'a PropSurfaceIndex,
    room: RoomPolygon,
    floor_y: f64,
    ceiling_y: f64,
    floor_area_m2: f64,
    prefer_baked: bool,
    wall_spans: Vec<WallSpan>,
    door_free_spans: Vec<WallSpan>,
    corner_slots: Vec<CornerSlot>,
    window_cones: Vec<WindowLightCone>,
    door_keepouts: Vec<DoorKeepout>,
    stair_keepouts: Vec<StairKeepout>,
    escape_spine: Vec<Vec2>,
    primary_entry: Vec2,
    portal_targets: Vec<NavTarget>,
    static_obstacles: Vec<PlacedObb>,
    hearth_obbs: Vec<PlacedObb>,
    hearth_aprons: Vec<PlacedObb>,
    approach_boxes: Vec<PlacedObb>,
    spatial: SpatialHash2D,
    placements: Vec<PlacedProp>,
    placement_surface_profiles: Vec<Option<String>>,
    vignette_members: BTreeMap<String, Vec<String>>,
    rejected: Vec<RejectedPlacement>,
    next_id: u32,
}

impl<'a> RoomSolverCtx<'a> {
    fn all_nav_obstacles(&self) -> Vec<PlacedObb> {
        let mut all = self.static_obstacles.clone();
        all.extend(self.spatial.items().iter().cloned());
        all
    }

    fn all_nav_targets(&self) -> Vec<NavTarget> {
        let mut targets = self.portal_targets.clone();
        for prop in &self.placements {
            for (idx, ap) in prop.approach_world_positions.iter().enumerate() {
                targets.push(NavTarget {
                    id: format!("sock:{}:{}", prop.placement_id, idx),
                    pos: Vec2 { x: ap[0], z: ap[2] },
                    is_portal: false,
                    owner_placement_id: Some(prop.placement_id.clone()),
                    owner_vignette_id: prop.vignette_id.clone(),
                });
            }
        }
        targets
    }

    fn check_geometry_constraints(
        &self,
        obb: &PlacedObb,
        prop_height_m: f64,
        ignore_hearth_aprons: bool,
        ignore_approach_boxes: bool,
        allow_same_vignette_id: Option<&str>,
    ) -> Result<(), PlacementRejectReason> {
        // 1. Strictly inside room polygon (handles concave L-shapes)
        if !obb.fits_inside_polygon(&self.room.vertices, 0.005) {
            return Err(PlacementRejectReason::OutOfRoomBounds);
        }

        // 2. Doorway swing clearance (>= 1.25m radius)
        if !obb.is_wall_decor {
            for dk in &self.door_keepouts {
                if obb.overlaps_circle_xz(dk.center.x, dk.center.z, dk.radius_m) {
                    return Err(PlacementRejectReason::DoorwayClearanceConflict);
                }
            }
        }

        // 3. Stair landing keepout
        if !obb.is_flat_rug && !obb.is_wall_decor {
            for sk in &self.stair_keepouts {
                if obb.overlaps_aabb_xz(sk.min_x, sk.max_x, sk.min_z, sk.max_z) {
                    return Err(PlacementRejectReason::StairLandingConflict);
                }
            }
        }

        // 4. Height-gated WindowLightCone (tall props > sill_y_m rejected; low props <= sill_y_m allowed!)
        if !obb.is_flat_rug {
            for cone in &self.window_cones {
                if obb.overlaps_aabb_xz(cone.min_x, cone.max_x, cone.min_z, cone.max_z) {
                    let top_rel = obb.y_max - self.floor_y;
                    if prop_height_m > cone.sill_y_m + 1e-4 || top_rel > cone.sill_y_m + 1e-4 {
                        return Err(PlacementRejectReason::WindowLightConeBlocked);
                    }
                }
            }
        }

        // 5. Hearth ember safety aprons
        if !ignore_hearth_aprons && !obb.is_wall_decor {
            for apron in &self.hearth_aprons {
                if obbs_conflict(obb, apron, 0.0) {
                    return Err(PlacementRejectReason::HearthApronConflict);
                }
            }
        }

        // 6. Static obstacles & room work surfaces
        for stat in &self.static_obstacles {
            if obbs_conflict(obb, stat, 0.01) {
                return Err(PlacementRejectReason::ObbCollision);
            }
        }

        // 7. Existing placed furniture OBBs (exact 4-axis SAT + Y interval)
        if self.spatial.has_conflict(obb, 0.01) {
            return Err(PlacementRejectReason::ObbCollision);
        }

        // 8. Approach-socket 0.65m x 0.65m walkable stand reservations
        if !ignore_approach_boxes && !obb.is_flat_rug && !obb.is_wall_decor {
            for ap in &self.approach_boxes {
                if let Some(vid) = allow_same_vignette_id {
                    if ap.parent_placement_id.as_deref() == Some(vid) {
                        continue;
                    }
                }
                if obbs_conflict(obb, ap, 0.0) {
                    return Err(PlacementRejectReason::ObbCollision);
                }
            }
        }

        Ok(())
    }

    fn verify_approach_sockets_clear(&self, prop: &PlacedProp, new_obb: &PlacedObb) -> bool {
        for ap in &prop.approach_world_positions {
            if !point_in_polygon(ap[0], ap[2], &self.room.vertices) {
                return false;
            }
            let stand_box = PlacedObb::from_aabb_xz(
                "stand_check",
                ap[0] - APPROACH_RESERVATION_HALF_M,
                ap[0] + APPROACH_RESERVATION_HALF_M,
                ap[2] - APPROACH_RESERVATION_HALF_M,
                ap[2] + APPROACH_RESERVATION_HALF_M,
                self.floor_y,
                self.floor_y + 1.9,
                PlacementLayer::Layer1WallAnchor,
            );
            // Ignore collision with self (`new_obb`)
            for existing in self.spatial.items() {
                if existing.id != new_obb.id
                    && existing.collision_enabled
                    && !existing.is_flat_rug
                    && !existing.is_wall_decor
                    && obbs_conflict(&stand_box, existing, 0.0)
                {
                    return false;
                }
            }
        }
        true
    }

    /// Tentatively push a prop, verify A* reachability, and roll back if disconnected.
    fn try_commit_prop(
        &mut self,
        prop: PlacedProp,
        surface_profile: Option<String>,
        front_apron_m: f64,
        check_nav: bool,
        allow_same_vignette_id: Option<&str>,
    ) -> Result<usize, PlacementRejectReason> {
        let obb = PlacedObb::from_placed_prop(&prop);
        let prop_height = prop.bounds_max_local[1] - prop.bounds_min_local[1];

        self.check_geometry_constraints(&obb, prop_height, false, false, allow_same_vignette_id)?;

        // For non-dining anchors (counters, workbenches, beds, hearths), ensure approach sockets lie clear
        if prop.layer == PlacementLayer::Layer1WallAnchor
            && !self.verify_approach_sockets_clear(&prop, &obb)
        {
            return Err(PlacementRejectReason::ObbCollision);
        }

        let snap_spatial = self.spatial.len();
        let snap_props = self.placements.len();
        let snap_profiles = self.placement_surface_profiles.len();
        let snap_aprons = self.hearth_aprons.len();
        let snap_hearths = self.hearth_obbs.len();
        let snap_approach = self.approach_boxes.len();

        let is_hearth = is_hearth_like_role(&prop.role);
        let prop_id = prop.placement_id.clone();
        let vig_id = prop.vignette_id.clone();

        // Register approach reservations (`0.65m x 0.65m`)
        for (idx, ap) in prop.approach_world_positions.iter().enumerate() {
            let mut box_obb = PlacedObb::from_aabb_xz(
                format!("approach:{}:{}", prop_id, idx),
                ap[0] - APPROACH_RESERVATION_HALF_M,
                ap[0] + APPROACH_RESERVATION_HALF_M,
                ap[2] - APPROACH_RESERVATION_HALF_M,
                ap[2] + APPROACH_RESERVATION_HALF_M,
                self.floor_y,
                self.floor_y + 1.9,
                prop.layer,
            );
            // Store vignette_id on parent_placement_id so same-vignette dining chairs aren't self-blocked
            box_obb.parent_placement_id = vig_id.clone();
            self.approach_boxes.push(box_obb);
        }

        // Register front safety apron if hearth/forge/oven or anchor requested it
        if front_apron_m > 0.05 && is_hearth {
            let apron_depth = front_apron_m;
            let front_z = prop.bounds_max_local[2].max(0.0);
            let local_apron_pos = [0.0, 0.0, front_z + apron_depth * 0.5 + 0.02];
            let world_apron_pos =
                transform_local_point(prop.pos_m, prop.yaw_rad, local_apron_pos);
            let hx = 0.5 * (prop.bounds_max_local[0] - prop.bounds_min_local[0]);
            let apron_obb = PlacedObb::from_transform_and_bounds(
                format!("apron:{}", prop_id),
                world_apron_pos,
                prop.yaw_rad,
                [-hx, 0.0, -apron_depth * 0.5],
                [hx, 1.8, apron_depth * 0.5],
                prop.layer,
                None,
                false,
                false,
                true,
            );
            self.hearth_aprons.push(apron_obb);
            self.hearth_obbs.push(obb.clone());
        } else if is_hearth {
            self.hearth_obbs.push(obb.clone());
        }

        self.spatial.insert(obb);
        self.placements.push(prop);
        self.placement_surface_profiles.push(surface_profile);

        if let Some(ref vid) = vig_id {
            self.vignette_members
                .entry(vid.clone())
                .or_default()
                .push(prop_id.clone());
        }

        if check_nav {
            let report = verify_room_reachability(
                &self.room.vertices,
                self.floor_y,
                self.primary_entry,
                &self.all_nav_targets(),
                &self.all_nav_obstacles(),
                &self.vignette_members,
                NavGridConfig::default(),
            );
            if !report.all_reachable {
                self.spatial.truncate(snap_spatial);
                self.placements.truncate(snap_props);
                self.placement_surface_profiles.truncate(snap_profiles);
                self.hearth_aprons.truncate(snap_aprons);
                self.hearth_obbs.truncate(snap_hearths);
                self.approach_boxes.truncate(snap_approach);
                if let Some(ref vid) = vig_id {
                    if let Some(members) = self.vignette_members.get_mut(vid) {
                        members.retain(|m| m != &prop_id);
                    }
                }
                return Err(PlacementRejectReason::BlocksNavReachability);
            }
        }

        Ok(snap_props)
    }

    fn alloc_id(&mut self, prefix: &str) -> String {
        let id = format!("{}:{}:{:03}", self.room.room_id, prefix, self.next_id);
        self.next_id += 1;
        id
    }

    fn record_rejection(
        &mut self,
        candidate_id: String,
        entry_id: String,
        role: String,
        layer: PlacementLayer,
        reason: PlacementRejectReason,
        detail: impl Into<String>,
    ) {
        self.rejected.push(RejectedPlacement {
            candidate_id,
            entry_id,
            role,
            layer,
            reason,
            detail: detail.into(),
        });
    }

    // -----------------------------------------------------------------------
    // Layer 1: Structural Wall-Hugging Anchors
    // -----------------------------------------------------------------------
    fn solve_layer1(&mut self, arch: &RoomArchetypeRule, room_seed: u64) {
        let mut rng = DetRng::new(derive_child_seed(room_seed, "layer1", 0));

        // Sort anchors in strict priority order (ExteriorWallFocal -> DeepCorner -> EntryCorner -> WallSpan -> UnderWindowOk)
        let mut anchors: Vec<(usize, &WallAnchorRule)> =
            arch.layer1_wall_anchors.iter().enumerate().collect();
        anchors.sort_by_key(|(idx, a)| (a.placement_mode, *idx));

        for (anchor_idx, anchor) in anchors {
            let candidates =
                self.rules
                    .resolve_role_candidates(&anchor.role, self.index, self.prefer_baked);
            if candidates.is_empty() {
                self.record_rejection(
                    format!("l1:{}:{}", anchor.role, anchor_idx),
                    String::new(),
                    anchor.role.clone(),
                    PlacementLayer::Layer1WallAnchor,
                    PlacementRejectReason::NoCandidateAsset,
                    "empty role pool",
                );
                continue;
            }

            let target_count = rng.range_usize(anchor.count_range[0], anchor.count_range[1]);
            for inst_idx in 0..target_count {
                let entry_id = candidates[(anchor_idx + inst_idx + (rng.next_u64() as usize))
                    % candidates.len()]
                .clone();
                let meta = self.index.get_or_fallback(&entry_id);
                let placed = self.place_single_wall_anchor(anchor, &meta, inst_idx, &mut rng);
                if let Err(reason) = placed {
                    self.record_rejection(
                        format!("l1:{}:{}:{}", anchor.role, anchor_idx, inst_idx),
                        entry_id,
                        anchor.role.clone(),
                        PlacementLayer::Layer1WallAnchor,
                        reason,
                        format!("failed mode {:?}", anchor.placement_mode),
                    );
                }
            }
        }
    }

    fn place_single_wall_anchor(
        &mut self,
        anchor: &WallAnchorRule,
        meta: &PropSurfaceMeta,
        inst_idx: usize,
        rng: &mut DetRng,
    ) -> Result<usize, PlacementRejectReason> {
        let gc = &self.rules.global_constraints;
        let (hx, _hz) = meta.half_extents_xz();
        let inward_offset = meta.back_depth_z() + gc.wall_snap_standoff_m;
        let mut last_reason = PlacementRejectReason::ObbCollision;

        // Corner-priority placement modes (`DeepCorner` / `EntryCorner`)
        if matches!(
            anchor.placement_mode,
            WallPlacementMode::DeepCorner | WallPlacementMode::EntryCorner
        ) {
            let mut corners = self.corner_slots.clone();
            if anchor.placement_mode == WallPlacementMode::DeepCorner {
                corners.sort_by(|a, b| {
                    b.is_deep_corner
                        .cmp(&a.is_deep_corner)
                        .then_with(|| b.dist_from_entrance_m.total_cmp(&a.dist_from_entrance_m))
                        .then_with(|| a.corner_id.cmp(&b.corner_id))
                });
            } else {
                corners.sort_by(|a, b| {
                    b.is_entry_corner
                        .cmp(&a.is_entry_corner)
                        .then_with(|| a.dist_from_entrance_m.total_cmp(&b.dist_from_entrance_m))
                        .then_with(|| a.corner_id.cmp(&b.corner_id))
                });
            }

            for corner in &corners {
                // Try snapping back flush to either wall meeting at this corner
                let candidate_edges = [corner.next_edge_index, corner.prev_edge_index];
                for edge_idx in candidate_edges {
                    let matching_spans: Vec<WallSpan> = self
                        .wall_spans
                        .iter()
                        .filter(|sp| sp.edge_index == edge_idx && !sp.has_window_overlap)
                        .cloned()
                        .collect();
                    for span in matching_spans {
                        if span.length_m < hx * 2.0 + 0.08 {
                            continue;
                        }
                        let dist_start = ((span.edge_start.x + span.tangent.x * span.s_start_m
                            - corner.vertex.x)
                            .powi(2)
                            + (span.edge_start.z + span.tangent.z * span.s_start_m
                                - corner.vertex.z)
                                .powi(2))
                        .sqrt();
                        let s_pos = if dist_start < 0.25 {
                            span.s_start_m + hx + 0.04
                        } else {
                            span.s_end_m - hx - 0.04
                        };
                        let pt = span.point_at(s_pos, inward_offset);
                        let yaw = span.inward_yaw_rad();
                        let pid = self.alloc_id("l1");
                        let prop = PlacedProp::from_spec(PlacedPropSpec {
                            placement_id: pid,
                            role: anchor.role.clone(),
                            layer: PlacementLayer::Layer1WallAnchor,
                            world_pos: [pt.x, self.floor_y + meta.floor_lift_y(), pt.z],
                            yaw_rad: yaw,
                            meta,
                            parent_placement_id: None,
                            atomic_port_id: None,
                            vignette_id: None,
                            room_id: Some(self.room.room_id.clone()),
                            floor_id: Some(self.room.floor_id),
                            district_id: None,
                            is_flat_rug: false,
                            is_wall_decor: false,
                            small_prop_cutoff_m: gc.small_prop_max_extent_m,
                            priority_rank: 10 + inst_idx as u32,
                        });
                        match self.try_commit_prop(
                            prop,
                            anchor.surface_clutter_profile.clone(),
                            anchor.front_apron_m,
                            true,
                            None,
                        ) {
                            Ok(idx) => return Ok(idx),
                            Err(err) => last_reason = err,
                        }
                    }
                }
            }
        }

        // Linear wall-span packing (`ExteriorWallFocal`, `WallSpan`, `UnderWindowOk`, or corner fallback)
        let mut candidate_spans: Vec<WallSpan> = match anchor.placement_mode {
            WallPlacementMode::UnderWindowOk => {
                let mut sp = self.door_free_spans.clone();
                // Prefer spans overlapping windows for low under-window items
                sp.sort_by(|a, b| {
                    b.has_window_overlap
                        .cmp(&a.has_window_overlap)
                        .then_with(|| b.length_m.total_cmp(&a.length_m))
                        .then_with(|| a.span_id.cmp(&b.span_id))
                });
                sp
            }
            WallPlacementMode::ExteriorWallFocal => {
                let mut sp: Vec<WallSpan> = self
                    .wall_spans
                    .iter()
                    .filter(|s| !s.has_window_overlap)
                    .cloned()
                    .collect();
                sp.sort_by(|a, b| {
                    b.is_exterior
                        .cmp(&a.is_exterior)
                        .then_with(|| b.length_m.total_cmp(&a.length_m))
                        .then_with(|| a.span_id.cmp(&b.span_id))
                });
                sp
            }
            _ => {
                let mut sp: Vec<WallSpan> = self
                    .wall_spans
                    .iter()
                    .filter(|s| !s.has_window_overlap)
                    .cloned()
                    .collect();
                sp.sort_by(|a, b| {
                    b.length_m
                        .total_cmp(&a.length_m)
                        .then_with(|| a.span_id.cmp(&b.span_id))
                });
                sp
            }
        };

        // Slight deterministic rotation across equal-tier spans for variety across seeds
        if candidate_spans.len() > 1 && anchor.placement_mode == WallPlacementMode::WallSpan {
            let rot = (rng.next_u64() as usize) % candidate_spans.len();
            candidate_spans.rotate_left(rot);
        }

        for span in &candidate_spans {
            let s_min = span.s_start_m + hx + 0.06;
            let s_max = span.s_end_m - hx - 0.06;
            if s_max < s_min {
                continue;
            }
            let s_mid = 0.5 * (s_min + s_max);
            // Sample center first, then outward offsets every 0.30m
            let mut s_trials = vec![s_mid];
            let mut off = 0.30_f64;
            while s_mid - off >= s_min || s_mid + off <= s_max {
                if s_mid - off >= s_min {
                    s_trials.push(s_mid - off);
                }
                if s_mid + off <= s_max {
                    s_trials.push(s_mid + off);
                }
                off += 0.30;
            }

            let yaw = span.inward_yaw_rad();
            for s in s_trials {
                let pt = span.point_at(s, inward_offset);
                let pid = self.alloc_id("l1");
                let prop = PlacedProp::from_spec(PlacedPropSpec {
                    placement_id: pid,
                    role: anchor.role.clone(),
                    layer: PlacementLayer::Layer1WallAnchor,
                    world_pos: [pt.x, self.floor_y + meta.floor_lift_y(), pt.z],
                    yaw_rad: yaw,
                    meta,
                    parent_placement_id: None,
                    atomic_port_id: None,
                    vignette_id: None,
                    room_id: Some(self.room.room_id.clone()),
                    floor_id: Some(self.room.floor_id),
                    district_id: None,
                    is_flat_rug: false,
                    is_wall_decor: false,
                    small_prop_cutoff_m: gc.small_prop_max_extent_m,
                    priority_rank: 10 + inst_idx as u32,
                });
                match self.try_commit_prop(
                    prop,
                    anchor.surface_clutter_profile.clone(),
                    anchor.front_apron_m,
                    true,
                    None,
                ) {
                    Ok(idx) => return Ok(idx),
                    Err(err) => last_reason = err,
                }
            }
        }

        Err(last_reason)
    }

    // -----------------------------------------------------------------------
    // Layer 2: Functional Focal Vignette Groups (Compound Templates)
    // -----------------------------------------------------------------------
    fn resolve_degradation_chain(&self, start_id: &str) -> Vec<String> {
        let mut chain = Vec::new();
        let mut seen = BTreeSet::new();
        let mut cur = Some(start_id);
        while let Some(tid) = cur {
            if !seen.insert(tid) {
                break;
            }
            if let Some(tmpl) = self.rules.vignette_templates.get(tid) {
                chain.push(tid.to_string());
                cur = tmpl.degrade_to.as_deref();
            } else {
                break;
            }
        }
        // Start at the first template whose min_room_area_m2 <= floor_area_m2 (falling back to smallest)
        let start_pos = chain
            .iter()
            .position(|tid| {
                self.rules
                    .vignette_templates
                    .get(tid)
                    .map(|t| self.floor_area_m2 + 1e-6 >= t.min_room_area_m2)
                    .unwrap_or(false)
            })
            .unwrap_or_else(|| chain.len().saturating_sub(1));
        chain.into_iter().skip(start_pos).collect()
    }

    fn dominant_room_yaw(&self) -> f64 {
        self.wall_spans
            .iter()
            .max_by(|a, b| a.length_m.total_cmp(&b.length_m))
            .map(|sp| sp.inward_yaw_rad())
            .unwrap_or(0.0)
    }

    fn solve_layer2(&mut self, arch: &RoomArchetypeRule, room_seed: u64) {
        let mut rng = DetRng::new(derive_child_seed(room_seed, "layer2", 0));
        let yaw_room = self.dominant_room_yaw();

        for (vig_rule_idx, vig_assign) in arch.layer2_vignettes.iter().enumerate() {
            let chain = self.resolve_degradation_chain(&vig_assign.template_id);
            if chain.is_empty() {
                continue;
            }
            // Scale vignette instance count gently with floor area
            let desired_count = if self.floor_area_m2 >= 36.0 {
                rng.range_usize(vig_assign.count_range[0], vig_assign.count_range[1])
            } else {
                vig_assign.count_range[0].max(1).min(vig_assign.count_range[1])
            };

            for inst_idx in 0..desired_count {
                let vig_seed = derive_child_seed(
                    room_seed,
                    &format!("vig:{}:{}", vig_assign.template_id, vig_rule_idx),
                    inst_idx as u32,
                );
                let mut placed_any = false;
                let mut last_err = PlacementRejectReason::ObbCollision;

                for tid in &chain {
                    let Some(tmpl) = self.rules.vignette_templates.get(tid).cloned() else {
                        continue;
                    };
                    match self.try_place_vignette(tid, &tmpl, yaw_room, vig_seed, inst_idx) {
                        Ok(()) => {
                            placed_any = true;
                            break;
                        }
                        Err(err) => last_err = err,
                    }
                }

                if !placed_any {
                    self.record_rejection(
                        format!("l2:{}:{}:{}", vig_assign.template_id, vig_rule_idx, inst_idx),
                        String::new(),
                        vig_assign.template_id.clone(),
                        PlacementLayer::Layer2VignetteRoot,
                        last_err,
                        "no valid vignette placement after size degradation",
                    );
                }
            }
        }
    }

    fn try_place_vignette(
        &mut self,
        template_id: &str,
        tmpl: &VignetteTemplateRule,
        yaw_room: f64,
        vig_seed: u64,
        inst_idx: usize,
    ) -> Result<(), PlacementRejectReason> {
        let mut rng = DetRng::new(vig_seed);
        let root_candidates =
            self.rules
                .resolve_role_candidates(&tmpl.root_role, self.index, self.prefer_baked);
        let Some(root_entry) = rng.choose(&root_candidates).cloned() else {
            return Err(PlacementRejectReason::NoCandidateAsset);
        };
        let root_meta = self.index.get_or_fallback(&root_entry);
        let gc = &self.rules.global_constraints;

        let Some((min_x, max_x, min_z, max_z)) = polygon_bounds(&self.room.vertices) else {
            return Err(PlacementRejectReason::OutOfRoomBounds);
        };
        let cx_room = 0.5 * (min_x + max_x);
        let cz_room = 0.5 * (min_z + max_z);

        // Build deterministic scored candidate poses (x, z, yaw, host_wall_opt)
        let mut pose_candidates: Vec<(f64, Vec2, f64, Option<WallSpan>)> = Vec::new();

        if let Some(wall_offset) = tmpl.align_to_wall_offset_m {
            // Merchant counter bay: parallel to longest sales wall leaving >= wall_offset clerk aisle!
            let total_offset = wall_offset + root_meta.back_depth_z();
            let (hx, _) = root_meta.half_extents_xz();
            for span in self.wall_spans.iter().filter(|s| !s.has_window_overlap) {
                let s_min = span.s_start_m + hx + 0.25;
                let s_max = span.s_end_m - hx - 0.25;
                if s_max < s_min {
                    continue;
                }
                let s_mid = 0.5 * (s_min + s_max);
                let pt = span.point_at(s_mid, total_offset);
                let yaw = span.inward_yaw_rad();
                let dist_entry = ((pt.x - self.primary_entry.x).powi(2)
                    + (pt.z - self.primary_entry.z).powi(2))
                .sqrt();
                let score = span.length_m * 2.0 + dist_entry * 0.5;
                pose_candidates.push((score, pt, yaw, Some(span.clone())));
            }
        } else {
            // Room-core deterministic 0.5m grid
            let step = 0.50_f64;
            let margin = if self.floor_area_m2 >= 20.0 { 0.85 } else { 0.45 };
            let mut z = min_z + margin;
            while z <= max_z - margin + 1e-6 {
                let mut x = min_x + margin;
                while x <= max_x - margin + 1e-6 {
                    if point_in_polygon(x, z, &self.room.vertices) {
                        let pt = Vec2 { x, z };
                        let min_door_d = self
                            .door_keepouts
                            .iter()
                            .map(|d| {
                                ((x - d.center.x).powi(2) + (z - d.center.z).powi(2)).sqrt()
                            })
                            .fold(f64::INFINITY, f64::min);
                        let dist_center = ((x - cx_room).powi(2) + (z - cz_room).powi(2)).sqrt();
                        let spine_d = distance_to_spine(pt, &self.escape_spine);
                        let spine_bonus = if spine_d >= 0.95 { 2.0 } else { spine_d };
                        // Bonus near forge/hearth for smithy_work_triangle & hearth_living_circle
                        let hearth_bonus = if (template_id == "smithy_work_triangle"
                            || template_id == "hearth_living_circle")
                            && !self.hearth_obbs.is_empty()
                        {
                            let hd = self.hearth_obbs[0].distance_to_point_xz(x, z);
                            2.5 - (hd - 1.8).abs()
                        } else {
                            0.0
                        };
                        let score = min_door_d.min(3.5) * 1.4
                            + spine_bonus
                            + hearth_bonus
                            - dist_center * 0.65;
                        for &yaw_delta in &[0.0, std::f64::consts::FRAC_PI_2] {
                            pose_candidates.push((score, pt, yaw_room + yaw_delta, None));
                        }
                    }
                    x += step;
                }
                z += step;
            }
        }

        // Deterministic sort: highest score first, deterministic geometric tie-break
        pose_candidates.sort_by(|a, b| {
            b.0.total_cmp(&a.0)
                .then_with(|| quantize_pos_q(a.1.x).cmp(&quantize_pos_q(b.1.x)))
                .then_with(|| quantize_pos_q(a.1.z).cmp(&quantize_pos_q(b.1.z)))
                .then_with(|| a.2.total_cmp(&b.2))
        });

        let mut last_err = PlacementRejectReason::ObbCollision;
        for (_, pt, yaw, host_wall) in pose_candidates.into_iter().take(40) {
            let snap_spatial = self.spatial.len();
            let snap_props = self.placements.len();
            let snap_profiles = self.placement_surface_profiles.len();
            let snap_aprons = self.hearth_aprons.len();
            let snap_hearths = self.hearth_obbs.len();
            let snap_approach = self.approach_boxes.len();
            let snap_next_id = self.next_id;

            let vig_id = format!("vig:{}:{}:{}", self.room.room_id, template_id, inst_idx);
            let root_pid = self.alloc_id("l2r");
            let root_prop = PlacedProp::from_spec(PlacedPropSpec {
                placement_id: root_pid.clone(),
                role: tmpl.root_role.clone(),
                layer: PlacementLayer::Layer2VignetteRoot,
                world_pos: [pt.x, self.floor_y + root_meta.floor_lift_y(), pt.z],
                yaw_rad: yaw,
                meta: &root_meta,
                parent_placement_id: None,
                atomic_port_id: None,
                vignette_id: Some(vig_id.clone()),
                room_id: Some(self.room.room_id.clone()),
                floor_id: Some(self.room.floor_id),
                district_id: None,
                is_flat_rug: false,
                is_wall_decor: false,
                small_prop_cutoff_m: gc.small_prop_max_extent_m,
                priority_rank: 50 + inst_idx as u32 * 10,
            });

            // Validate root placement geometry first (A* deferred until children settle)
            if let Err(err) = self.try_commit_prop(
                root_prop.clone(),
                tmpl.surface_clutter_profile.clone(),
                0.0,
                false,
                Some(&vig_id),
            ) {
                last_err = err;
                self.next_id = snap_next_id;
                continue;
            }

            // Spawn compound children according to pattern
            let mut required_child_failed = false;
            for (c_idx, child_rule) in tmpl.children.iter().enumerate() {
                if child_rule.skip_if_root_integrated_seating && root_meta.integrated_seating {
                    continue;
                }
                let child_ok = self.spawn_vignette_child(
                    &root_prop,
                    &root_meta,
                    child_rule,
                    &vig_id,
                    host_wall.as_ref(),
                    derive_child_seed(vig_seed, &child_rule.slot_id, c_idx as u32),
                );
                if !child_ok && !child_rule.optional_drop_on_collision {
                    required_child_failed = true;
                    break;
                }
            }

            if !required_child_failed {
                let nav = verify_room_reachability(
                    &self.room.vertices,
                    self.floor_y,
                    self.primary_entry,
                    &self.all_nav_targets(),
                    &self.all_nav_obstacles(),
                    &self.vignette_members,
                    NavGridConfig::default(),
                );
                if nav.all_reachable {
                    return Ok(());
                }
                last_err = PlacementRejectReason::BlocksNavReachability;
            }

            // Roll back whole vignette attempt and try next candidate pose
            self.spatial.truncate(snap_spatial);
            self.placements.truncate(snap_props);
            self.placement_surface_profiles.truncate(snap_profiles);
            self.hearth_aprons.truncate(snap_aprons);
            self.hearth_obbs.truncate(snap_hearths);
            self.approach_boxes.truncate(snap_approach);
            self.vignette_members.remove(&vig_id);
            self.next_id = snap_next_id;
        }

        Err(last_err)
    }

    fn spawn_vignette_child(
        &mut self,
        root: &PlacedProp,
        root_meta: &PropSurfaceMeta,
        rule: &VignetteChildRule,
        vig_id: &str,
        host_wall: Option<&WallSpan>,
        child_seed: u64,
    ) -> bool {
        let mut rng = DetRng::new(child_seed);
        let candidates =
            self.rules
                .resolve_role_candidates(&rule.role, self.index, self.prefer_baked);
        let Some(entry_id) = rng.choose(&candidates).cloned() else {
            return false;
        };
        let child_meta = self.index.get_or_fallback(&entry_id);
        let gc = &self.rules.global_constraints;
        let (root_hx, root_hz) = root_meta.half_extents_xz();
        let (child_hx, child_hz) = child_meta.half_extents_xz();

        let yaw_jit_deg = rule.yaw_jitter_deg.unwrap_or(0.0);
        let slide_range = rule.slide_out_range_m.unwrap_or([0.0, 0.0]);

        let mut poses: Vec<([f64; 3], f64)> = Vec::new();

        match rule.pattern {
            VignetteChildPattern::PerimeterInward => {
                let count_lo = rule.count_range.map(|r| r[0]).unwrap_or(2);
                let count_hi = rule.count_range.map(|r| r[1]).unwrap_or(4);
                let target_n = rng.range_usize(count_lo, count_hi);
                let spacing = rule.spacing_m.unwrap_or(0.68).max(child_hx * 2.0 + 0.06);
                let per_side = ((root_hx * 2.0) / spacing).floor().max(1.0) as usize;
                let max_long_seats = per_side * 2;
                let long_n = target_n.min(max_long_seats);

                let mut slot_idx = 0usize;
                for side in [1.0_f64, -1.0_f64] {
                    let n_this_side = if side > 0.0 {
                        (long_n + 1) / 2
                    } else {
                        long_n / 2
                    };
                    for i in 0..n_this_side {
                        let mut slot_rng = rng.fork("seat", slot_idx as u32);
                        slot_idx += 1;
                        let frac = if n_this_side <= 1 {
                            0.0
                        } else {
                            (i as f64 / (n_this_side - 1) as f64) * 2.0 - 1.0
                        };
                        let span_x = (root_hx - child_hx * 0.85).max(0.0);
                        let lat_jit = slot_rng.range_f64(-0.04, 0.04);
                        let slide_out = slot_rng.range_f64(slide_range[0], slide_range[1]);
                        let lx = frac * span_x + lat_jit;
                        let lz = side * (root_hz + child_hz + 0.04 + slide_out);
                        let inward_local_yaw = (-lx * 0.0).atan2(-lz);
                        let jit_rad = slot_rng
                            .range_f64(-yaw_jit_deg, yaw_jit_deg)
                            .to_radians();
                        let wpos = transform_local_point(
                            root.pos_m,
                            root.yaw_rad,
                            [lx, child_meta.floor_lift_y() - root_meta.floor_lift_y(), lz],
                        );
                        poses.push((
                            [wpos[0], self.floor_y + child_meta.floor_lift_y(), wpos[2]],
                            root.yaw_rad + inward_local_yaw + jit_rad,
                        ));
                    }
                }
                // Optional head seats along +/-X when table width >= 1.8m and target_n > long_n
                if root_hx * 2.0 >= 1.80 && target_n > long_n {
                    for side_x in [-1.0_f64, 1.0_f64] {
                        if poses.len() >= target_n {
                            break;
                        }
                        let mut slot_rng = rng.fork("head_seat", poses.len() as u32);
                        let slide_out = slot_rng.range_f64(slide_range[0], slide_range[1]);
                        let lx = side_x * (root_hx + child_hz + 0.06 + slide_out);
                        let lz = slot_rng.range_f64(-0.04, 0.04);
                        let inward_local_yaw = (-lx).atan2(-lz);
                        let jit_rad = slot_rng
                            .range_f64(-yaw_jit_deg, yaw_jit_deg)
                            .to_radians();
                        let wpos = transform_local_point(root.pos_m, root.yaw_rad, [lx, 0.0, lz]);
                        poses.push((
                            [wpos[0], self.floor_y + child_meta.floor_lift_y(), wpos[2]],
                            root.yaw_rad + inward_local_yaw + jit_rad,
                        ));
                    }
                }
            }
            VignetteChildPattern::FixedOffset => {
                let off = rule.offset_xz.unwrap_or([0.0, root_hz + child_hz + 0.25]);
                let slide_out = rng.range_f64(slide_range[0], slide_range[1]);
                let dir_len = (off[0] * off[0] + off[1] * off[1]).sqrt().max(1e-6);
                let lx = off[0] + (off[0] / dir_len) * slide_out;
                let lz = off[1] + (off[1] / dir_len) * slide_out;
                let yaw_off = rule.yaw_offset_deg.unwrap_or(0.0).to_radians();
                let jit_rad = rng.range_f64(-yaw_jit_deg, yaw_jit_deg).to_radians();
                let wpos = transform_local_point(root.pos_m, root.yaw_rad, [lx, 0.0, lz]);
                poses.push((
                    [wpos[0], self.floor_y + child_meta.floor_lift_y(), wpos[2]],
                    root.yaw_rad + yaw_off + jit_rad,
                ));
            }
            VignetteChildPattern::SymmetricFlank => {
                let off = rule.offset_xz.unwrap_or([root_hx + child_hx + 0.50, 0.0]);
                let base_yaw_deg = rule.yaw_offset_deg.unwrap_or(0.0);
                for (i, sign) in [-1.0_f64, 1.0_f64].into_iter().enumerate() {
                    let mut slot_rng = rng.fork("flank", i as u32);
                    let jit_rad = slot_rng
                        .range_f64(-yaw_jit_deg, yaw_jit_deg)
                        .to_radians();
                    let wpos =
                        transform_local_point(root.pos_m, root.yaw_rad, [sign * off[0], 0.0, off[1]]);
                    let yaw_off = (sign * base_yaw_deg).to_radians();
                    poses.push((
                        [wpos[0], self.floor_y + child_meta.floor_lift_y(), wpos[2]],
                        root.yaw_rad + yaw_off + jit_rad,
                    ));
                }
            }
            VignetteChildPattern::RadialRing => {
                let count_lo = rule.count_range.map(|r| r[0]).unwrap_or(2);
                let count_hi = rule.count_range.map(|r| r[1]).unwrap_or(3);
                let n = rng.range_usize(count_lo, count_hi);
                let r_range = rule.radius_range_m.unwrap_or([1.1, 1.35]);
                let phase = rng.range_f64(0.0, std::f64::consts::TAU);
                for i in 0..n {
                    let mut slot_rng = rng.fork("ring", i as u32);
                    let ang = phase + (i as f64) * std::f64::consts::TAU / (n as f64);
                    let rad = slot_rng.range_f64(r_range[0], r_range[1]);
                    let lx = rad * ang.sin();
                    let lz = rad * ang.cos();
                    let inward_yaw = (-lx).atan2(-lz);
                    let jit_rad = slot_rng
                        .range_f64(-yaw_jit_deg, yaw_jit_deg)
                        .to_radians();
                    let wpos = transform_local_point(root.pos_m, root.yaw_rad, [lx, 0.0, lz]);
                    poses.push((
                        [wpos[0], self.floor_y + child_meta.floor_lift_y(), wpos[2]],
                        root.yaw_rad + inward_yaw + jit_rad,
                    ));
                }
            }
            VignetteChildPattern::BackWallAligned => {
                if let Some(wall) = host_wall {
                    let s_mid = 0.5 * (wall.s_start_m + wall.s_end_m);
                    let pt = wall.point_at(s_mid, child_meta.back_depth_z() + gc.wall_snap_standoff_m);
                    poses.push((
                        [pt.x, self.floor_y + child_meta.floor_lift_y(), pt.z],
                        wall.inward_yaw_rad(),
                    ));
                } else {
                    let off = rule.offset_xz.unwrap_or([0.0, -1.15]);
                    let wpos = transform_local_point(root.pos_m, root.yaw_rad, [off[0], 0.0, off[1]]);
                    poses.push((
                        [wpos[0], self.floor_y + child_meta.floor_lift_y(), wpos[2]],
                        root.yaw_rad,
                    ));
                }
            }
        }

        let mut placed_count = 0usize;
        for (idx, (wpos, wyaw)) in poses.into_iter().enumerate() {
            let pid = self.alloc_id("l2c");
            let prop = PlacedProp::from_spec(PlacedPropSpec {
                placement_id: pid,
                role: rule.role.clone(),
                layer: PlacementLayer::Layer2VignetteChild,
                world_pos: wpos,
                yaw_rad: wyaw,
                meta: &child_meta,
                parent_placement_id: Some(root.placement_id.clone()),
                atomic_port_id: None,
                vignette_id: Some(vig_id.to_string()),
                room_id: Some(self.room.room_id.clone()),
                floor_id: Some(self.room.floor_id),
                district_id: None,
                is_flat_rug: false,
                is_wall_decor: false,
                small_prop_cutoff_m: gc.small_prop_max_extent_m,
                priority_rank: 70 + idx as u32,
            });
            match self.try_commit_prop(prop, None, 0.0, false, Some(vig_id)) {
                Ok(_) => placed_count += 1,
                Err(_) if rule.optional_drop_on_collision => {}
                Err(_) => return false,
            }
        }
        placed_count > 0 || rule.optional_drop_on_collision
    }

    // -----------------------------------------------------------------------
    // Layer 3: Surface-Mounted Tabletop & Shelf Clutter
    // -----------------------------------------------------------------------
    fn solve_layer3(&mut self, arch: &RoomArchetypeRule, room_seed: u64) {
        let host_count = self.placements.len();
        let mut new_clutter = Vec::new();
        let mut new_rejects = Vec::new();

        for idx in 0..host_count {
            let parent = self.placements[idx].clone();
            let profile_key = self.placement_surface_profiles[idx]
                .as_deref()
                .unwrap_or(&arch.layer3_default_surface_profile);
            let Some(profile) = self.rules.surface_clutter_profiles.get(profile_key) else {
                continue;
            };
            let parent_meta = self.index.get_or_fallback(&parent.entry_id);
            let parent_seed = derive_child_seed(room_seed, &parent.placement_id, idx as u32);
            let (children, rejs) = pack_surface_clutter(
                &parent,
                &parent_meta,
                profile,
                self.rules,
                self.index,
                self.ceiling_y,
                parent_seed,
                self.prefer_baked,
                200 + (idx as u32) * 16,
            );
            new_clutter.extend(children);
            new_rejects.extend(rejs);
        }

        for item in new_clutter {
            self.spatial.insert(PlacedObb::from_placed_prop(&item));
            self.placements.push(item);
            self.placement_surface_profiles.push(None);
        }
        self.rejected.extend(new_rejects);
    }

    // -----------------------------------------------------------------------
    // Layer 4: Floor Rugs, Hanging Wall Decor & Corner Micro-Clutter
    // -----------------------------------------------------------------------
    fn solve_layer4(&mut self, arch: &RoomArchetypeRule, room_seed: u64) {
        let mut rng = DetRng::new(derive_child_seed(room_seed, "layer4", 0));
        let gc = &self.rules.global_constraints;

        // 4A. Floor Rug (`+0.005 m` anti-z-fighting lift, `>= 0.85 m` hearth clearance)
        if !arch.forbid_flammable_rugs {
            if let Some(ref rug_role) = arch.layer4_decor.rug_role {
                let candidates =
                    self.rules
                        .resolve_role_candidates(rug_role, self.index, self.prefer_baked);
                if let Some(rug_entry) = rng.choose(&candidates).cloned() {
                    let rug_meta = self.index.get_or_fallback(&rug_entry);
                    let target_pose = self
                        .placements
                        .iter()
                        .find(|p| p.layer == PlacementLayer::Layer2VignetteRoot)
                        .map(|p| (Vec2 { x: p.pos_m[0], z: p.pos_m[2] }, p.yaw_rad))
                        .or_else(|| {
                            polygon_bounds(&self.room.vertices).map(|(x0, x1, z0, z1)| {
                                (
                                    Vec2 {
                                        x: 0.5 * (x0 + x1),
                                        z: 0.5 * (z0 + z1),
                                    },
                                    self.dominant_room_yaw(),
                                )
                            })
                        });

                    if let Some((center, yaw)) = target_pose {
                        let pid = self.alloc_id("l4rug");
                        let rug_prop = PlacedProp::from_spec(PlacedPropSpec {
                            placement_id: pid.clone(),
                            role: rug_role.clone(),
                            layer: PlacementLayer::Layer4FloorRug,
                            world_pos: [
                                center.x,
                                self.floor_y + gc.rug_anti_zfight_lift_m + rug_meta.floor_lift_y(),
                                center.z,
                            ],
                            yaw_rad: yaw,
                            meta: &rug_meta,
                            parent_placement_id: None,
                            atomic_port_id: None,
                            vignette_id: None,
                            room_id: Some(self.room.room_id.clone()),
                            floor_id: Some(self.room.floor_id),
                            district_id: None,
                            is_flat_rug: true,
                            is_wall_decor: false,
                            small_prop_cutoff_m: gc.small_prop_max_extent_m,
                            priority_rank: 350,
                        });

                        let rug_obb = PlacedObb::from_placed_prop(&rug_prop);
                        // Check >= 0.25m inset from room boundary
                        let padded_rug = PlacedObb {
                            hx: rug_obb.hx + 0.25,
                            hz: rug_obb.hz + 0.25,
                            ..rug_obb.clone()
                        };
                        let near_hearth = self.hearth_obbs.iter().any(|h| {
                            let d = h.distance_to_point_xz(rug_obb.cx, rug_obb.cz);
                            let rug_r = rug_obb.hx.max(rug_obb.hz);
                            d - rug_r < MIN_HEARTH_RUG_CLEARANCE_M
                        });

                        let hits_door = self.door_keepouts.iter().any(|dk| {
                            rug_obb.overlaps_circle_xz(dk.center.x, dk.center.z, dk.radius_m)
                        });

                        if near_hearth {
                            self.record_rejection(
                                pid,
                                rug_entry,
                                rug_role.clone(),
                                PlacementLayer::Layer4FloorRug,
                                PlacementRejectReason::FlammableRugNearHearth,
                                "rug within 0.85m ember clearance of hearth/forge",
                            );
                        } else if !hits_door
                            && padded_rug.fits_inside_polygon(&self.room.vertices, 0.0)
                            && !self.spatial.has_conflict(&rug_obb, 0.02)
                        {
                            // A walkable rug may still have authored interaction sockets.
                            // Commit those atomically with their access reservations.
                            if rug_prop.approach_world_positions.is_empty() {
                                self.spatial.insert(rug_obb);
                                self.placements.push(rug_prop);
                                self.placement_surface_profiles.push(None);
                            } else if let Err(reason) =
                                self.try_commit_prop(rug_prop, None, 0.0, true, None)
                            {
                                self.record_rejection(
                                    pid,
                                    rug_entry,
                                    rug_role.clone(),
                                    PlacementLayer::Layer4FloorRug,
                                    reason,
                                    "rug interaction must be reachable",
                                );
                            }
                        }
                    }
                }
            }
        }

        // 4B. Hanging Wall Decor (`y in [1.50, 2.20] m`, `0.025 m` standoff)
        if !arch.layer4_decor.wall_hanging_roles.is_empty() {
            let target_hangings = rng.range_usize(
                arch.layer4_decor.wall_hanging_count_range[0],
                arch.layer4_decor.wall_hanging_count_range[1],
            );
            let mut placed_hangings = 0usize;
            let [y_lo, y_hi] = gc.wall_decor_height_band_m;
            let mount_y_base = self.floor_y + 0.5 * (y_lo + y_hi);
            let solid_spans: Vec<WallSpan> = self
                .wall_spans
                .iter()
                .filter(|sp| !sp.has_window_overlap)
                .cloned()
                .collect();

            for (sp_idx, span) in solid_spans.iter().enumerate() {
                if placed_hangings >= target_hangings {
                    break;
                }
                let role = &arch.layer4_decor.wall_hanging_roles
                    [sp_idx % arch.layer4_decor.wall_hanging_roles.len()];
                let candidates =
                    self.rules
                        .resolve_role_candidates(role, self.index, self.prefer_baked);
                let Some(entry_id) = rng.choose(&candidates).cloned() else {
                    continue;
                };
                let meta = self.index.get_or_fallback(&entry_id);
                let (hx, _) = meta.half_extents_xz();
                if span.length_m < hx * 2.0 + 0.25 {
                    continue;
                }
                let s_mid = 0.5 * (span.s_start_m + span.s_end_m);
                let pt = span.point_at(s_mid, meta.back_depth_z() + gc.wall_decor_standoff_m);
                let mount_y = (mount_y_base - meta.height_m() * 0.5)
                    .max(self.floor_y + y_lo)
                    .min(self.floor_y + y_hi - meta.height_m().min(0.45));
                if mount_y + meta.height_m() > self.ceiling_y - 0.05 {
                    continue;
                }
                let pid = self.alloc_id("l4wall");
                let prop = PlacedProp::from_spec(PlacedPropSpec {
                    placement_id: pid,
                    role: role.clone(),
                    layer: PlacementLayer::Layer4WallDecor,
                    world_pos: [pt.x, mount_y + meta.floor_lift_y(), pt.z],
                    yaw_rad: span.inward_yaw_rad(),
                    meta: &meta,
                    parent_placement_id: None,
                    atomic_port_id: None,
                    vignette_id: None,
                    room_id: Some(self.room.room_id.clone()),
                    floor_id: Some(self.room.floor_id),
                    district_id: None,
                    is_flat_rug: false,
                    is_wall_decor: true,
                    small_prop_cutoff_m: gc.small_prop_max_extent_m,
                    priority_rank: 380 + placed_hangings as u32,
                });
                let obb = PlacedObb::from_placed_prop(&prop);
                // Reject if overlapping any tall furniture (`y_max > floor_y + 1.45m`),
                // any existing decor/object (via Y-interval + SAT), or any WindowLightCone!
                let tall_conflict = self.spatial.has_conflict(&obb, 0.05)
                    || self.spatial.items().iter().any(|existing| {
                        existing.y_max > self.floor_y + 1.45 && obbs_conflict(&obb, existing, 0.05)
                    });
                let window_conflict = self.window_cones.iter().any(|cone| {
                    obb.overlaps_aabb_xz(cone.min_x, cone.max_x, cone.min_z, cone.max_z)
                });
                if !tall_conflict
                    && !window_conflict
                    && obb.fits_inside_polygon(&self.room.vertices, 0.002)
                {
                    self.spatial.insert(obb);
                    self.placements.push(prop);
                    self.placement_surface_profiles.push(None);
                    placed_hangings += 1;
                }
            }
        }

        // 4C. Unused Corner Micro-Clutter (angled 35-55 deg inward, A* reachability verified!)
        if !arch.layer4_decor.corner_clutter_roles.is_empty() {
            let target_corners = rng.range_usize(
                arch.layer4_decor.corner_clutter_count_range[0],
                arch.layer4_decor.corner_clutter_count_range[1],
            );
            let mut placed_corners = 0usize;
            let corners = self.corner_slots.clone();

            for (c_idx, corner) in corners.iter().enumerate() {
                if placed_corners >= target_corners {
                    break;
                }
                let role = &arch.layer4_decor.corner_clutter_roles
                    [c_idx % arch.layer4_decor.corner_clutter_roles.len()];
                let candidates =
                    self.rules
                        .resolve_role_candidates(role, self.index, self.prefer_baked);
                let Some(entry_id) = rng.choose(&candidates).cloned() else {
                    continue;
                };
                let meta = self.index.get_or_fallback(&entry_id);
                let (hx, hz) = meta.half_extents_xz();
                let rad = (hx * hx + hz * hz).sqrt();
                let inset = (rad + 0.14).max(0.36);
                let px = corner.vertex.x + corner.inward_bisector.x * inset;
                let pz = corner.vertex.z + corner.inward_bisector.z * inset;
                let base_yaw = corner.inward_bisector.x.atan2(corner.inward_bisector.z);
                // Angle 35-55 deg into room (bisector is already 45 deg +/- 10 deg)
                let yaw = base_yaw + rng.range_f64(-10.0, 10.0).to_radians();

                let pid = self.alloc_id("l4cor");
                let prop = PlacedProp::from_spec(PlacedPropSpec {
                    placement_id: pid,
                    role: role.clone(),
                    layer: PlacementLayer::Layer4CornerClutter,
                    world_pos: [px, self.floor_y + meta.floor_lift_y(), pz],
                    yaw_rad: yaw,
                    meta: &meta,
                    parent_placement_id: None,
                    atomic_port_id: None,
                    vignette_id: None,
                    room_id: Some(self.room.room_id.clone()),
                    floor_id: Some(self.room.floor_id),
                    district_id: None,
                    is_flat_rug: false,
                    is_wall_decor: false,
                    small_prop_cutoff_m: gc.small_prop_max_extent_m,
                    priority_rank: 420 + placed_corners as u32,
                });
                if self.try_commit_prop(prop, None, 0.0, true, None).is_ok() {
                    placed_corners += 1;
                }
            }
        }
    }
}

/// Solve a single interior room using the 4-layer constraint-driven placement grammar.
pub fn solve_interior_room(
    req: &RoomSolveRequest,
    rules: &PropPlacementRules,
    index: &PropSurfaceIndex,
) -> RoomLayoutResult {
    let seed_room = derive_room_seed(
        req.world_seed,
        req.site_revision,
        &req.building_id,
        &req.room.room_id,
    );
    let norm_verts = canonicalize_polygon(&req.room.vertices);
    let floor_area = polygon_area(&norm_verts);

    // Hard guard: only Enterable buildings may be furnished!
    if req.building_stratum != BuildingStratum::Enterable {
        let rej = RejectedPlacement {
            candidate_id: req.room.room_id.clone(),
            entry_id: req.building_id.clone(),
            role: "building_stratum".into(),
            layer: PlacementLayer::Layer1WallAnchor,
            reason: PlacementRejectReason::NonEnterableBuilding,
            detail: format!(
                "building '{}' stratum '{}' is not enterable",
                req.building_id,
                req.building_stratum.as_str()
            ),
        };
        return RoomLayoutResult {
            building_id: req.building_id.clone(),
            room_id: req.room.room_id.clone(),
            floor_id: req.room.floor_id,
            archetype_id: String::new(),
            seed_room,
            floor_area_m2: floor_area,
            covered_area_m2: 0.0,
            coverage_ratio: 0.0,
            placements: Vec::new(),
            rejected: vec![rej],
            layout_digest_sha256: LayoutDigest::compute_sha256(&[]),
            invariants: LayoutInvariantReport {
                passed: true,
                nav_reachable: true,
                ..Default::default()
            },
        };
    }

    let query_arch = req
        .archetype_hint
        .as_deref()
        .filter(|s| !s.trim().is_empty())
        .unwrap_or(&req.room.kind);
    let Some(archetype_id) = rules.resolve_archetype_id(query_arch) else {
        let rej = RejectedPlacement {
            candidate_id: req.room.room_id.clone(),
            entry_id: String::new(),
            role: query_arch.to_string(),
            layer: PlacementLayer::Layer1WallAnchor,
            reason: PlacementRejectReason::UnknownArchetype,
            detail: format!("unknown room archetype '{}'", query_arch),
        };
        return RoomLayoutResult {
            building_id: req.building_id.clone(),
            room_id: req.room.room_id.clone(),
            floor_id: req.room.floor_id,
            archetype_id: query_arch.to_string(),
            seed_room,
            floor_area_m2: floor_area,
            covered_area_m2: 0.0,
            coverage_ratio: 0.0,
            placements: Vec::new(),
            rejected: vec![rej],
            layout_digest_sha256: LayoutDigest::compute_sha256(&[]),
            invariants: LayoutInvariantReport {
                passed: true,
                nav_reachable: true,
                ..Default::default()
            },
        };
    };

    let arch = rules.room_archetypes[&archetype_id].clone();
    let gc = &rules.global_constraints;

    // Canonicalize & sort all room inputs for strict order invariance
    let mut norm_room = req.room.clone();
    norm_room.vertices = norm_verts;
    let mut sorted_all_rooms = req.all_rooms.clone();
    sorted_all_rooms.sort_by(|a, b| a.room_id.cmp(&b.room_id));
    let mut sorted_openings: Vec<Opening> = req
        .openings
        .iter()
        .filter(|o| opening_touches_room(o, &norm_room))
        .cloned()
        .collect();
    sorted_openings.sort_by(|a, b| a.id.cmp(&b.id));
    let mut sorted_stairs = req.stairs.clone();
    sorted_stairs.sort_by(|a, b| a.id.cmp(&b.id));
    let mut sorted_obstacles = req.obstacles.clone();
    sorted_obstacles.sort_by(|a, b| a.id.cmp(&b.id));

    let wall_spans = extract_wall_spans(&norm_room, &sorted_all_rooms, &sorted_openings);
    let door_free_spans =
        extract_door_free_wall_spans(&norm_room, &sorted_all_rooms, &sorted_openings);
    let corner_slots = extract_corner_slots(&norm_room, &sorted_all_rooms, &sorted_openings);
    let window_cones = extract_window_light_cones(
        &norm_room,
        &sorted_openings,
        gc.window_light_cone_depth_m,
        gc.default_window_sill_y_m,
    );

    let mut door_keepouts = Vec::new();
    let mut portal_targets = Vec::new();
    let mut primary_entry_opt: Option<Vec2> = None;

    for o in &sorted_openings {
        if o.kind == OpeningKind::Door {
            let r = gc.door_swing_clearance_radius_m.max(o.width_m * 0.95);
            door_keepouts.push(DoorKeepout {
                center: o.center,
                radius_m: r,
            });
            if primary_entry_opt.is_none() && (o.is_entrance || o.room_b.is_none()) {
                primary_entry_opt = Some(o.center);
            }
            portal_targets.push(NavTarget {
                id: format!("door:{}", o.id),
                pos: o.center,
                is_portal: true,
                owner_placement_id: None,
                owner_vignette_id: None,
            });
        }
    }

    let mut stair_keepouts = Vec::new();
    for st in &sorted_stairs {
        let half_w = st.width_m.max(1.0) * 0.5;
        if st.from_room_id == norm_room.room_id && st.from_floor_id == norm_room.floor_id {
            stair_keepouts.push(StairKeepout {
                min_x: st.landing_from.x - 0.625,
                max_x: st.landing_from.x + 0.625,
                min_z: st.landing_from.z - half_w,
                max_z: st.landing_from.z + half_w,
            });
            portal_targets.push(NavTarget {
                id: format!("stair_from:{}", st.id),
                pos: st.landing_from,
                is_portal: true,
                owner_placement_id: None,
                owner_vignette_id: None,
            });
        }
        if st.to_room_id == norm_room.room_id && st.to_floor_id == norm_room.floor_id {
            stair_keepouts.push(StairKeepout {
                min_x: st.landing_to.x - 0.625,
                max_x: st.landing_to.x + 0.625,
                min_z: st.landing_to.z - half_w,
                max_z: st.landing_to.z + half_w,
            });
            portal_targets.push(NavTarget {
                id: format!("stair_to:{}", st.id),
                pos: st.landing_to,
                is_portal: true,
                owner_placement_id: None,
                owner_vignette_id: None,
            });
        }
    }

    let primary_entry = primary_entry_opt
        .or_else(|| portal_targets.first().map(|p| p.pos))
        .unwrap_or_else(|| {
            polygon_bounds(&norm_room.vertices)
                .map(|(x0, x1, z0, z1)| Vec2 {
                    x: 0.5 * (x0 + x1),
                    z: 0.5 * (z0 + z1),
                })
                .unwrap_or(Vec2 { x: 0.0, z: 0.0 })
        });

    let other_portal_pts: Vec<Vec2> = portal_targets.iter().map(|t| t.pos).collect();
    let escape_spine = compute_escape_spine(
        &norm_room.vertices,
        req.floor_slab.elevation_m,
        primary_entry,
        &other_portal_pts,
        NavGridConfig::default(),
    );

    let floor_y = req.floor_slab.elevation_m;
    let ceiling_y = floor_y + req.floor_slab.ceiling_m;
    let mut static_obstacles = Vec::new();
    for obs in sorted_obstacles
        .iter()
        .chain(norm_room.work_surfaces.iter())
        .filter(|b| b.room_id == norm_room.room_id && b.floor_id == norm_room.floor_id)
    {
        static_obstacles.push(PlacedObb::from_aabb_xz(
            obs.id.clone(),
            obs.min_x,
            obs.max_x,
            obs.min_z,
            obs.max_z,
            floor_y,
            floor_y + 2.0,
            PlacementLayer::Layer1WallAnchor,
        ));
    }

    let mut ctx = RoomSolverCtx {
        rules,
        index,
        room: norm_room,
        floor_y,
        ceiling_y,
        floor_area_m2: floor_area,
        prefer_baked: req.prefer_baked,
        wall_spans,
        door_free_spans,
        corner_slots,
        window_cones,
        door_keepouts,
        stair_keepouts,
        escape_spine,
        primary_entry,
        portal_targets,
        static_obstacles,
        hearth_obbs: Vec::new(),
        hearth_aprons: Vec::new(),
        approach_boxes: Vec::new(),
        spatial: SpatialHash2D::new(2.0),
        placements: Vec::new(),
        placement_surface_profiles: Vec::new(),
        vignette_members: BTreeMap::new(),
        rejected: Vec::new(),
        next_id: 0,
    };

    ctx.solve_layer1(&arch, seed_room);
    ctx.solve_layer2(&arch, seed_room);
    ctx.solve_layer3(&arch, seed_room);
    ctx.solve_layer4(&arch, seed_room);

    // Compute covered floor area (solid floor furniture in Layers 1, 2, and 4 corner clutter)
    let covered_area_m2: f64 = ctx
        .placements
        .iter()
        .filter(|p| {
            !p.is_flat_rug
                && !p.is_wall_decor
                && p.layer != PlacementLayer::Layer3SurfaceClutter
        })
        .map(|p| PlacedObb::from_placed_prop(p).area_m2())
        .sum();
    let coverage_ratio = if floor_area > 1e-6 {
        covered_area_m2 / floor_area
    } else {
        0.0
    };

    let digest = LayoutDigest::compute_sha256(&ctx.placements);
    let invariants = verify_interior_invariants(req, &ctx.placements, rules, index);

    RoomLayoutResult {
        building_id: req.building_id.clone(),
        room_id: req.room.room_id.clone(),
        floor_id: req.room.floor_id,
        archetype_id,
        seed_room,
        floor_area_m2: floor_area,
        covered_area_m2,
        coverage_ratio,
        placements: ctx.placements,
        rejected: ctx.rejected,
        layout_digest_sha256: digest,
        invariants,
    }
}

/// Solve all rooms of an enterable building deterministically (order-invariant across rooms).
pub fn solve_building_interiors(
    req: &BuildingSolveRequest,
    rules: &PropPlacementRules,
    index: &PropSurfaceIndex,
) -> BuildingInteriorResult {
    if req.building_stratum != BuildingStratum::Enterable {
        return BuildingInteriorResult {
            building_id: req.building_id.clone(),
            stratum: req.building_stratum,
            rooms: Vec::new(),
            rejected_building_reason: Some(PlacementRejectReason::NonEnterableBuilding),
            layout_digest_sha256: LayoutDigest::compute_sha256(&[]),
        };
    }

    let floor_map: BTreeMap<i32, FloorSlab> = match &req.part_graph.floors {
        FloorSpec::Measured(slabs) => slabs.iter().map(|f| (f.floor_id, f.clone())).collect(),
        FloorSpec::NumericCountOnly(_) => {
            return BuildingInteriorResult {
                building_id: req.building_id.clone(),
                stratum: req.building_stratum,
                rooms: Vec::new(),
                rejected_building_reason: Some(PlacementRejectReason::NonEnterableBuilding),
                layout_digest_sha256: LayoutDigest::compute_sha256(&[]),
            };
        }
    };

    let mut sorted_rooms = req.part_graph.rooms.clone();
    sorted_rooms.sort_by(|a, b| a.floor_id.cmp(&b.floor_id).then_with(|| a.room_id.cmp(&b.room_id)));

    let mut room_results = Vec::with_capacity(sorted_rooms.len());
    for room in &sorted_rooms {
        let Some(slab) = floor_map.get(&room.floor_id).cloned() else {
            continue;
        };
        let rreq = RoomSolveRequest {
            world_seed: req.world_seed,
            site_revision: req.site_revision,
            building_id: req.building_id.clone(),
            building_stratum: req.building_stratum,
            room: room.clone(),
            all_rooms: sorted_rooms.clone(),
            floor_slab: slab,
            openings: req.part_graph.openings.clone(),
            stairs: req.part_graph.stairs.clone(),
            obstacles: req.part_graph.obstacles.clone(),
            archetype_hint: req.room_archetype_overrides.get(&room.room_id).cloned(),
            prefer_baked: req.prefer_baked,
        };
        room_results.push(solve_interior_room(&rreq, rules, index));
    }

    let digest_pairs: Vec<(&str, &str)> = room_results
        .iter()
        .map(|r| (r.room_id.as_str(), r.layout_digest_sha256.as_str()))
        .collect();
    let combined_digest = LayoutDigest::combine_digests(&digest_pairs);

    BuildingInteriorResult {
        building_id: req.building_id.clone(),
        stratum: req.building_stratum,
        rooms: room_results,
        rejected_building_reason: None,
        layout_digest_sha256: combined_digest,
    }
}

/// Independent, zero-trust invariant verifier for any interior room layout.
pub fn verify_interior_invariants(
    req: &RoomSolveRequest,
    placements: &[PlacedProp],
    rules: &PropPlacementRules,
    index: &PropSurfaceIndex,
) -> LayoutInvariantReport {
    let mut report = LayoutInvariantReport {
        passed: true,
        nav_reachable: true,
        ..Default::default()
    };
    let gc = &rules.global_constraints;
    let norm_verts = canonicalize_polygon(&req.room.vertices);
    let mut norm_room = req.room.clone();
    norm_room.vertices = norm_verts;
    let floor_y = req.floor_slab.elevation_m;
    let ceiling_y = floor_y + req.floor_slab.ceiling_m;

    let obbs: Vec<PlacedObb> = placements.iter().map(PlacedObb::from_placed_prop).collect();

    // 1. Pairwise OBB SAT + Y-interval check
    for i in 0..obbs.len() {
        for j in (i + 1)..obbs.len() {
            if obbs_conflict(&obbs[i], &obbs[j], 0.0) {
                report.obb_overlap_count += 1;
                report.violations.push(format!(
                    "obb_overlap: {} vs {}",
                    obbs[i].id, obbs[j].id
                ));
            }
        }
    }

    // 2. Doorway >= 1.25m clearance
    let room_openings: Vec<&Opening> = req
        .openings
        .iter()
        .filter(|o| opening_touches_room(o, &norm_room))
        .collect();
    for o in &room_openings {
        if o.kind == OpeningKind::Door {
            let r = gc.door_swing_clearance_radius_m.max(o.width_m * 0.95);
            for (p, obb) in placements.iter().zip(obbs.iter()) {
                if p.is_wall_decor || p.layer == PlacementLayer::Layer3SurfaceClutter {
                    continue;
                }
                if obb.overlaps_circle_xz(o.center.x, o.center.z, r) {
                    report.doorway_violations += 1;
                    report.violations.push(format!(
                        "doorway_violation: {} intersects door {} (r={:.2}m)",
                        p.placement_id, o.id, r
                    ));
                }
            }
        }
    }

    // 3. Height-gated WindowLightCone
    let cones = extract_window_light_cones(
        &norm_room,
        &req.openings,
        gc.window_light_cone_depth_m,
        gc.default_window_sill_y_m,
    );
    for cone in &cones {
        for (p, obb) in placements.iter().zip(obbs.iter()) {
            if p.is_flat_rug || p.layer == PlacementLayer::Layer3SurfaceClutter {
                continue;
            }
            if obb.overlaps_aabb_xz(cone.min_x, cone.max_x, cone.min_z, cone.max_z) {
                let top_rel = obb.y_max - floor_y;
                if top_rel > cone.sill_y_m + 0.01 {
                    report.window_cone_violations += 1;
                    report.violations.push(format!(
                        "window_cone_violation: {} top {:.2}m > sill {:.2}m at {}",
                        p.placement_id, top_rel, cone.sill_y_m, cone.opening_id
                    ));
                }
            }
        }
    }

    // 4. Layer 3 surface overhang & overlap audit
    let mut by_parent: BTreeMap<&str, Vec<&PlacedProp>> = BTreeMap::new();
    for p in placements {
        if p.layer == PlacementLayer::Layer3SurfaceClutter {
            if let Some(ref parent_id) = p.parent_placement_id {
                by_parent.entry(parent_id.as_str()).or_default().push(p);
            }
        }
    }
    for (parent_id, children) in by_parent {
        if let Some(parent) = placements.iter().find(|p| p.placement_id == parent_id) {
            let pmeta = index.get_or_fallback(&parent.entry_id);
            let (overhangs, overlaps) = verify_surface_children(
                parent,
                &pmeta,
                &children,
                ceiling_y,
                gc.surface_inset_margin_m,
                gc.surface_item_min_gap_m,
            );
            report.surface_overhang_count += overhangs;
            report.surface_overlap_count += overlaps;
            if overhangs > 0 {
                report.violations.push(format!(
                    "surface_overhang: {} children overhang parent {}",
                    overhangs, parent_id
                ));
            }
            if overlaps > 0 {
                report.violations.push(format!(
                    "surface_overlap: {} pairs overlap on parent {}",
                    overlaps, parent_id
                ));
            }
        }
    }

    // 5. Dry fluid container compliance
    for p in placements {
        if p.dry_fluid_container && (p.initial_volume_liters.abs() > 1e-6 || !p.closed_shell) {
            report.dry_fluid_violations += 1;
            report.violations.push(format!(
                "dry_fluid_violation: {} not empty closed shell",
                p.placement_id
            ));
        }
    }

    // 6. A* Reachability from primary entry door to all doors, stairs, and approach sockets
    let mut targets = Vec::new();
    let mut primary_entry_opt = None;
    for o in &room_openings {
        if o.kind == OpeningKind::Door {
            if primary_entry_opt.is_none() && (o.is_entrance || o.room_b.is_none()) {
                primary_entry_opt = Some(o.center);
            }
            targets.push(NavTarget {
                id: format!("door:{}", o.id),
                pos: o.center,
                is_portal: true,
                owner_placement_id: None,
                owner_vignette_id: None,
            });
        }
    }
    for st in &req.stairs {
        if st.from_room_id == norm_room.room_id && st.from_floor_id == norm_room.floor_id {
            targets.push(NavTarget {
                id: format!("stair_from:{}", st.id),
                pos: st.landing_from,
                is_portal: true,
                owner_placement_id: None,
                owner_vignette_id: None,
            });
        }
        if st.to_room_id == norm_room.room_id && st.to_floor_id == norm_room.floor_id {
            targets.push(NavTarget {
                id: format!("stair_to:{}", st.id),
                pos: st.landing_to,
                is_portal: true,
                owner_placement_id: None,
                owner_vignette_id: None,
            });
        }
    }
    let mut vig_members: BTreeMap<String, Vec<String>> = BTreeMap::new();
    for p in placements {
        if let Some(ref vid) = p.vignette_id {
            vig_members
                .entry(vid.clone())
                .or_default()
                .push(p.placement_id.clone());
        }
        if p.layer == PlacementLayer::Layer3SurfaceClutter {
            continue;
        }
        for (idx, ap) in p.approach_world_positions.iter().enumerate() {
            targets.push(NavTarget {
                id: format!("sock:{}:{}", p.placement_id, idx),
                pos: Vec2 { x: ap[0], z: ap[2] },
                is_portal: false,
                owner_placement_id: Some(p.placement_id.clone()),
                owner_vignette_id: p.vignette_id.clone(),
            });
        }
    }

    if let Some(primary) = primary_entry_opt.or_else(|| targets.first().map(|t| t.pos)) {
        let mut all_obs: Vec<PlacedObb> = req
            .obstacles
            .iter()
            .filter(|b| b.room_id == norm_room.room_id && b.floor_id == norm_room.floor_id)
            .map(|obs| {
                PlacedObb::from_aabb_xz(
                    obs.id.clone(),
                    obs.min_x,
                    obs.max_x,
                    obs.min_z,
                    obs.max_z,
                    floor_y,
                    floor_y + 2.0,
                    PlacementLayer::Layer1WallAnchor,
                )
            })
            .collect();
        all_obs.extend(obbs);
        let nav = verify_room_reachability(
            &norm_room.vertices,
            floor_y,
            primary,
            &targets,
            &all_obs,
            &vig_members,
            NavGridConfig::default(),
        );
        report.nav_reachable = nav.all_reachable;
        report.unreachable_targets = nav.unreachable_targets;
        if !report.nav_reachable {
            report.violations.push(format!(
                "nav_unreachable: {:?}",
                report.unreachable_targets
            ));
        }
    }

    report.passed = report.obb_overlap_count == 0
        && report.doorway_violations == 0
        && report.window_cone_violations == 0
        && report.nav_reachable
        && report.surface_overhang_count == 0
        && report.surface_overlap_count == 0
        && report.dry_fluid_violations == 0;

    report
}
