//! Layer 3 deterministic surface-mounted tabletop & shelf clutter packing:
//! - Two-tier surface discovery (`atomicSpec.ports` Surface/Display first,
//!   `0.08 m` inset flat-top fallback second)
//! - Exact 2D circle + SAT OBB packing (`0.04 m` min gap, `0` overhang, `0` overlap)
//! - 3-stage composition: centerpiece -> socket-aligned place settings -> shelf/counter fill
//! - Full `parent_placement_id` and `atomic_port_id` binding.

use crate::prop_placement::obb::{PlacedObb, obb_2d_overlap};
use crate::prop_placement::rules_codec::{PropPlacementRules, SurfaceClutterProfile};
use crate::prop_placement::types::{
    DetRng, PlacedProp, PlacedPropSpec, PlacementLayer, PlacementRejectReason, PropSurfaceIndex,
    PropSurfaceMeta, RejectedPlacement, SurfacePolicy, derive_child_seed, transform_local_point,
};
use serde::{Deserialize, Serialize};

/// Resolved mountable rectangle in parent-local XZ space at height `local_y`.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct ResolvedSurface {
    pub port_id: String,
    pub local_y: f64,
    pub sx0: f64,
    pub sx1: f64,
    pub sz0: f64,
    pub sz1: f64,
    pub clearance_h: f64,
    pub accepts: Vec<String>,
    pub is_fallback: bool,
}

impl ResolvedSurface {
    pub fn width_x(&self) -> f64 {
        (self.sx1 - self.sx0).max(0.0)
    }

    pub fn depth_z(&self) -> f64 {
        (self.sz1 - self.sz0).max(0.0)
    }

    pub fn area_m2(&self) -> f64 {
        self.width_x() * self.depth_z()
    }

    pub fn center_xz(&self) -> (f64, f64) {
        (0.5 * (self.sx0 + self.sx1), 0.5 * (self.sz0 + self.sz1))
    }

    /// True iff `item_meta` is accepted by `self.accepts` (or whitelist is unrestricted).
    pub fn accepts_item(&self, item_meta: &PropSurfaceMeta, respect_accepts: bool) -> bool {
        if !respect_accepts || self.accepts.is_empty() {
            return true;
        }
        for allowed in &self.accepts {
            if allowed.eq_ignore_ascii_case("any") {
                return true;
            }
            if item_meta
                .tags
                .iter()
                .any(|t| t.eq_ignore_ascii_case(allowed))
            {
                return true;
            }
        }
        false
    }
}

/// Discover all mountable surfaces on `parent_meta` using the two-tier policy:
/// 1. Authoritative `atomicSpec.ports` (`Surface` or `Display`) clamped strictly inside
///    parent bounds inset by `inset_margin_m`.
/// 2. Safe flat-top fallback ONLY when `surface_policy == FlatTopFallback` and Tier A is empty.
pub fn discover_surfaces(
    parent_world_y: f64,
    parent_meta: &PropSurfaceMeta,
    ceiling_world_y: f64,
    inset_margin_m: f64,
) -> Vec<ResolvedSurface> {
    let inset = inset_margin_m.max(0.04);
    let safe_x0 = parent_meta.bounds_min[0] + inset;
    let safe_x1 = parent_meta.bounds_max[0] - inset;
    let safe_z0 = parent_meta.bounds_min[2] + inset;
    let safe_z1 = parent_meta.bounds_max[2] - inset;

    // Tier A: Authoritative atomicSpec Surface/Display ports
    let mut surfaces = Vec::new();
    for port in &parent_meta.surfaces {
        if !port.is_mountable_surface() {
            continue;
        }
        let hw = port.clearance_m[0] * 0.5;
        let hd = port.clearance_m[2] * 0.5;
        let px0 = (port.at[0] - hw).max(safe_x0);
        let px1 = (port.at[0] + hw).min(safe_x1);
        let pz0 = (port.at[2] - hd).max(safe_z0);
        let pz1 = (port.at[2] + hd).min(safe_z1);
        let world_surf_y = parent_world_y + port.at[1];
        let avail_h = (ceiling_world_y - world_surf_y).max(0.0);
        let clear_h = port.clearance_m[1].min(avail_h);
        if px1 - px0 >= 0.12 && pz1 - pz0 >= 0.12 && clear_h >= 0.06 {
            surfaces.push(ResolvedSurface {
                port_id: port.port_id.clone(),
                local_y: port.at[1],
                sx0: px0,
                sx1: px1,
                sz0: pz0,
                sz1: pz1,
                clearance_h: clear_h,
                accepts: port.accepts.clone(),
                is_fallback: false,
            });
        }
    }

    if !surfaces.is_empty() {
        surfaces.sort_by(|a, b| a.port_id.cmp(&b.port_id));
        return surfaces;
    }

    // Tier B: Safe Flat-Top Fallback (never on hearths, sloped stalls, beds, chairs, or lamps)
    if parent_meta.surface_policy == SurfacePolicy::FlatTopFallback {
        let local_y = parent_meta.bounds_max[1];
        let world_surf_y = parent_world_y + local_y;
        let clear_h = 0.85_f64.min((ceiling_world_y - world_surf_y).max(0.0));
        if safe_x1 - safe_x0 >= 0.14 && safe_z1 - safe_z0 >= 0.14 && clear_h >= 0.08 {
            surfaces.push(ResolvedSurface {
                port_id: "flat_top_fallback".to_string(),
                local_y,
                sx0: safe_x0,
                sx1: safe_x1,
                sz0: safe_z0,
                sz1: safe_z1,
                clearance_h: clear_h,
                accepts: Vec::new(),
                is_fallback: true,
            });
        }
    }

    surfaces
}

#[derive(Debug, Clone)]
struct LocalSurfaceItem {
    cx: f64,
    cz: f64,
    radius: f64,
    obb: PlacedObb,
    area_m2: f64,
}

fn item_fits_within_rect(
    surf: &ResolvedSurface,
    item_meta: &PropSurfaceMeta,
    lx: f64,
    lz: f64,
    local_yaw: f64,
) -> Option<LocalSurfaceItem> {
    let (icx, icz) = item_meta.local_center_xz();
    let (hx, hz) = item_meta.half_extents_xz();
    let c = local_yaw.cos();
    let s = local_yaw.sin();
    let world_cx = lx + icx * c + icz * s;
    let world_cz = lz - icx * s + icz * c;
    let rx = hx * c.abs() + hz * s.abs();
    let rz = hx * s.abs() + hz * c.abs();

    const EPS: f64 = 1e-5;
    if world_cx - rx < surf.sx0 - EPS
        || world_cx + rx > surf.sx1 + EPS
        || world_cz - rz < surf.sz0 - EPS
        || world_cz + rz > surf.sz1 + EPS
    {
        return None;
    }

    let obb = PlacedObb::from_transform_and_bounds(
        &item_meta.entry_id,
        [lx, surf.local_y + item_meta.floor_lift_y(), lz],
        local_yaw,
        item_meta.bounds_min,
        item_meta.bounds_max,
        PlacementLayer::Layer3SurfaceClutter,
        None,
        false,
        false,
        true,
    );
    let radius = (hx * hx + hz * hz).sqrt();
    Some(LocalSurfaceItem {
        cx: world_cx,
        cz: world_cz,
        radius,
        obb,
        area_m2: (hx * 2.0) * (hz * 2.0),
    })
}

fn overlaps_placed_surface_items(
    cand: &LocalSurfaceItem,
    existing: &[LocalSurfaceItem],
    min_gap_m: f64,
) -> bool {
    for other in existing {
        // Fast 2D circle broadphase
        let dx = cand.cx - other.cx;
        let dz = cand.cz - other.cz;
        let r_sum = cand.radius + other.radius + min_gap_m;
        if dx * dx + dz * dz >= r_sum * r_sum {
            continue;
        }
        // Exact 2D SAT OBB narrowphase
        if obb_2d_overlap(&cand.obb, &other.obb, min_gap_m) {
            return true;
        }
    }
    false
}

/// Pack deterministic Layer 3 tabletop / shelf clutter onto a single parent host placement.
#[allow(clippy::too_many_arguments)]
pub fn pack_surface_clutter(
    parent: &PlacedProp,
    parent_meta: &PropSurfaceMeta,
    profile: &SurfaceClutterProfile,
    rules: &PropPlacementRules,
    index: &PropSurfaceIndex,
    ceiling_world_y: f64,
    parent_seed: u64,
    prefer_baked: bool,
    priority_base: u32,
) -> (Vec<PlacedProp>, Vec<RejectedPlacement>) {
    let gc = &rules.global_constraints;
    let surfaces = discover_surfaces(
        parent.pos_m[1],
        parent_meta,
        ceiling_world_y,
        gc.surface_inset_margin_m,
    );
    if surfaces.is_empty() {
        return (Vec::new(), Vec::new());
    }

    let mut placed_props = Vec::new();
    let mut rejected = Vec::new();
    let mut all_local_items: Vec<LocalSurfaceItem> = Vec::new();
    let mut child_counter = 0u32;

    let min_gap = gc.surface_item_min_gap_m;

    for (surf_idx, surf) in surfaces.iter().enumerate() {
        let mut surf_rng = DetRng::new(derive_child_seed(
            parent_seed,
            &surf.port_id,
            surf_idx as u32,
        ));
        let mut surf_count = 0usize;
        let mut surf_used_area = 0.0_f64;
        let target_fill = surf_rng.range_f64(
            profile.fill_ratio_range[0].clamp(0.05, 0.80),
            profile.fill_ratio_range[1].clamp(0.10, 0.85),
        );
        let surf_area = surf.area_m2().max(0.01);

        let try_place_item = |role: &str,
                                  entry_id: &str,
                                  lx: f64,
                                  lz: f64,
                                  local_yaw: f64,
                                  surf_items: &mut Vec<LocalSurfaceItem>,
                                  out_props: &mut Vec<PlacedProp>,
                                  out_rej: &mut Vec<RejectedPlacement>,
                                  counter: &mut u32|
         -> Option<f64> {
            let meta = index.get_or_fallback(entry_id);
            if meta.height_m() > surf.clearance_h + 1e-6 {
                out_rej.push(RejectedPlacement {
                    candidate_id: format!("{}:{}:c{}", parent.placement_id, surf.port_id, *counter),
                    entry_id: entry_id.to_string(),
                    role: role.to_string(),
                    layer: PlacementLayer::Layer3SurfaceClutter,
                    reason: PlacementRejectReason::SurfaceHeightExceeded,
                    detail: format!(
                        "item height {:.3}m exceeds port '{}' clearance {:.3}m",
                        meta.height_m(),
                        surf.port_id,
                        surf.clearance_h
                    ),
                });
                return None;
            }
            if !surf.accepts_item(&meta, profile.respect_port_accepts) {
                out_rej.push(RejectedPlacement {
                    candidate_id: format!("{}:{}:c{}", parent.placement_id, surf.port_id, *counter),
                    entry_id: entry_id.to_string(),
                    role: role.to_string(),
                    layer: PlacementLayer::Layer3SurfaceClutter,
                    reason: PlacementRejectReason::SurfaceTagRejected,
                    detail: format!("item tags not accepted by port '{}'", surf.port_id),
                });
                return None;
            }
            let Some(cand) = item_fits_within_rect(surf, &meta, lx, lz, local_yaw) else {
                out_rej.push(RejectedPlacement {
                    candidate_id: format!("{}:{}:c{}", parent.placement_id, surf.port_id, *counter),
                    entry_id: entry_id.to_string(),
                    role: role.to_string(),
                    layer: PlacementLayer::Layer3SurfaceClutter,
                    reason: PlacementRejectReason::SurfaceOverhang,
                    detail: format!("item overhangs surface '{}'", surf.port_id),
                });
                return None;
            };
            if overlaps_placed_surface_items(&cand, surf_items, min_gap) {
                return None;
            }

            let local_pos = [lx, surf.local_y + meta.floor_lift_y(), lz];
            let world_pos = transform_local_point(parent.pos_m, parent.yaw_rad, local_pos);
            let world_yaw = parent.yaw_rad + local_yaw;
            let pid = format!("{}:{}:i{}", parent.placement_id, surf.port_id, *counter);
            *counter += 1;

            let prop = PlacedProp::from_spec(PlacedPropSpec {
                placement_id: pid,
                role: role.to_string(),
                layer: PlacementLayer::Layer3SurfaceClutter,
                world_pos,
                yaw_rad: world_yaw,
                meta: &meta,
                parent_placement_id: Some(parent.placement_id.clone()),
                atomic_port_id: Some(surf.port_id.clone()),
                vignette_id: parent.vignette_id.clone(),
                room_id: parent.room_id.clone(),
                floor_id: parent.floor_id,
                district_id: parent.district_id.clone(),
                is_flat_rug: false,
                is_wall_decor: false,
                small_prop_cutoff_m: gc.small_prop_max_extent_m,
                priority_rank: priority_base + *counter,
            });
            let area = cand.area_m2;
            surf_items.push(cand);
            out_props.push(prop);
            Some(area)
        };

        // Stage 1: Hero / Light Centerpiece (placed on first surface or center-rear third)
        if surf_idx == 0 {
            if let Some(ref cp_role) = profile.centerpiece_role {
                let candidates = rules.resolve_role_candidates(cp_role, index, prefer_baked);
                if let Some(entry_id) = surf_rng.choose(&candidates).cloned() {
                    let (cx, cz) = surf.center_xz();
                    let yaw_jit = surf_rng.range_f64(-8.0, 8.0).to_radians();
                    if let Some(area) = try_place_item(
                        cp_role,
                        &entry_id,
                        cx,
                        cz,
                        yaw_jit,
                        &mut all_local_items,
                        &mut placed_props,
                        &mut rejected,
                        &mut child_counter,
                    ) {
                        surf_count += 1;
                        surf_used_area += area;
                    }
                }
            }
        }

        // Stage 2: Socket-Aligned Place Settings (dining tables with approach sockets)
        if !profile.place_setting_roles.is_empty() && !parent_meta.approach_sockets.is_empty() {
            for (sock_idx, sock) in parent_meta.approach_sockets.iter().enumerate() {
                if surf_count >= profile.max_items_per_surface
                    || surf_used_area / surf_area >= target_fill
                {
                    break;
                }
                let role = &profile.place_setting_roles[sock_idx % profile.place_setting_roles.len()];
                let candidates = rules.resolve_role_candidates(role, index, prefer_baked);
                let Some(entry_id) = surf_rng.choose(&candidates).cloned() else {
                    continue;
                };
                let meta = index.get_or_fallback(&entry_id);
                let (hx, hz) = meta.half_extents_xz();
                let lx_min = surf.sx0 + hx + 0.01;
                let lx_max = surf.sx1 - hx - 0.01;
                let lz_min = surf.sz0 + hz + 0.01;
                let lz_max = surf.sz1 - hz - 0.01;
                if lx_min > lx_max || lz_min > lz_max {
                    continue;
                }
                let lx = sock.pos[0].clamp(lx_min, lx_max);
                let lz_target = if sock.pos[2] >= 0.0 {
                    (surf.sz1 - hz - 0.02).clamp(lz_min, lz_max)
                } else {
                    (surf.sz0 + hz + 0.02).clamp(lz_min, lz_max)
                };
                let yaw_jit = surf_rng.range_f64(-12.0, 12.0).to_radians();
                let base_yaw = if sock.pos[2] >= 0.0 {
                    0.0
                } else {
                    std::f64::consts::PI
                };
                if let Some(area) = try_place_item(
                    role,
                    &entry_id,
                    lx,
                    lz_target,
                    base_yaw + yaw_jit,
                    &mut all_local_items,
                    &mut placed_props,
                    &mut rejected,
                    &mut child_counter,
                ) {
                    surf_count += 1;
                    surf_used_area += area;
                }
            }
        }

        // Stage 3: Stratified left-to-right shelf / counter / table fill
        if !profile.item_roles.is_empty() {
            let mut z_cursor = surf.sz0;
            let row_step = 0.24_f64;
            let mut row_idx = 0usize;
            while z_cursor < surf.sz1 - 0.08 && surf_count < profile.max_items_per_surface {
                if surf_used_area / surf_area >= target_fill {
                    break;
                }
                let mut x_cursor = surf.sx0;
                let mut safety = 0usize;
                while x_cursor < surf.sx1 - 0.08
                    && surf_count < profile.max_items_per_surface
                    && safety < 32
                {
                    safety += 1;
                    if surf_used_area / surf_area >= target_fill {
                        break;
                    }
                    let role = &profile.item_roles[(row_idx + safety) % profile.item_roles.len()];
                    let candidates = rules.resolve_role_candidates(role, index, prefer_baked);
                    let Some(entry_id) = surf_rng.choose(&candidates).cloned() else {
                        x_cursor += 0.16;
                        continue;
                    };
                    let meta = index.get_or_fallback(&entry_id);
                    let (hx, hz) = meta.half_extents_xz();
                    let lx = x_cursor + hx + 0.01;
                    let lz = (z_cursor + hz + 0.01).min(surf.sz1 - hz - 0.005);
                    let local_yaw = surf_rng.range_f64(-15.0, 15.0).to_radians();

                    if let Some(area) = try_place_item(
                        role,
                        &entry_id,
                        lx,
                        lz,
                        local_yaw,
                        &mut all_local_items,
                        &mut placed_props,
                        &mut rejected,
                        &mut child_counter,
                    ) {
                        surf_count += 1;
                        surf_used_area += area;
                        let stride_pad = surf_rng.range_f64(0.05, 0.12);
                        x_cursor += hx * 2.0 + stride_pad;
                    } else {
                        x_cursor += (hx + min_gap).max(0.10);
                    }
                }
                z_cursor += row_step;
                row_idx += 1;
            }
        }
    }

    (placed_props, rejected)
}

/// Independently audit all Layer 3 children mounted on `parent`, returning
/// `(overhang_count, overlap_count)` for invariant verification.
pub fn verify_surface_children(
    parent: &PlacedProp,
    parent_meta: &PropSurfaceMeta,
    children: &[&PlacedProp],
    ceiling_world_y: f64,
    inset_margin_m: f64,
    min_gap_m: f64,
) -> (usize, usize) {
    let surfaces = discover_surfaces(
        parent.pos_m[1],
        parent_meta,
        ceiling_world_y,
        inset_margin_m,
    );
    let mut overhang_count = 0usize;
    let mut overlap_count = 0usize;

    let c = parent.yaw_rad.cos();
    let s = parent.yaw_rad.sin();

    let mut local_obbs: Vec<PlacedObb> = Vec::with_capacity(children.len());
    for child in children {
        // Inverse-transform child world position into parent local coordinates
        let dx = child.pos_m[0] - parent.pos_m[0];
        let dz = child.pos_m[2] - parent.pos_m[2];
        let lx = dx * c - dz * s;
        let lz = dx * s + dz * c;
        let ly = child.pos_m[1] - parent.pos_m[1];
        let local_yaw = child.yaw_rad - parent.yaw_rad;

        let local_obb = PlacedObb::from_transform_and_bounds(
            child.placement_id.clone(),
            [lx, ly, lz],
            local_yaw,
            child.bounds_min_local,
            child.bounds_max_local,
            PlacementLayer::Layer3SurfaceClutter,
            child.parent_placement_id.clone(),
            false,
            false,
            true,
        );

        let matching_surf = child
            .atomic_port_id
            .as_deref()
            .and_then(|pid| surfaces.iter().find(|sf| sf.port_id == pid))
            .or_else(|| surfaces.first());

        if let Some(surf) = matching_surf {
            let (min_x, max_x, min_z, max_z) = local_obb.aabb_xz();
            // 2mm quantization margin
            const Q_TOL: f64 = 0.002;
            if min_x < surf.sx0 - Q_TOL
                || max_x > surf.sx1 + Q_TOL
                || min_z < surf.sz0 - Q_TOL
                || max_z > surf.sz1 + Q_TOL
            {
                overhang_count += 1;
            }
        } else {
            overhang_count += 1;
        }

        local_obbs.push(local_obb);
    }

    for i in 0..local_obbs.len() {
        for j in (i + 1)..local_obbs.len() {
            // Allow 2mm quantization tolerance on min_gap
            if obb_2d_overlap(&local_obbs[i], &local_obbs[j], (min_gap_m - 0.002).max(0.0)) {
                overlap_count += 1;
            }
        }
    }

    (overhang_count, overlap_count)
}
