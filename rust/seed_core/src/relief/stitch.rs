//! Cross-LOD tile border stitcher and transition skirt generator (`WP-050-J`, upgraded in
//! `WP-070-O` for `0.0625 / 0.125 / 0.25 / 0.5 / 1 / 2 / 4 m` border locking, exact refined hinge
//! closure, bidirectional coarse/fine exposure sealing, zero duplicate overlapping faces, and
//! canonical `WP-070-H` `surface::encode_surface` channels).
//!
//! Eliminates T-junction cracks, duplicate overlapping faces, and silhouette gaps between adjacent
//! tiles at different LOD or sub-voxel refinement resolutions by:
//! 1. Isolating only the outermost 1-cell border band on the requested [`TileEdge`] via exact
//!    polygon clipping so interior vertices and walk heights remain bit-for-bit unaltered.
//! 2. Subdividing border-touching triangles along every elevation/span transition of the coarser
//!    neighbor to eliminate T-junctions across greedy-merged strips.
//! 3. Clamping border-plane visual vertices cleanly onto the matching coarse span layer (preserving
//!    multi-span vertical openings for natural arches, bridges, and overhangs).
//! 4. Closing perpendicular step transitions using each refined sub-cell's exact hinge depth and
//!    emitting visual-only transition/skirt quads on any residual uncovered exposure (`fine \ coarse`
//!    and `coarse \ fine_post_clamp`) without EVER mutating `collider_tris`, emitting duplicate
//!    overlapping faces, or introducing collision snagging lips.
//! 5. Routing all newly generated and interpolated vertex material channels through `WP-070-H`
//!    `surface::encode_surface` / `surface::canonicalize_packed_channels` and re-sealing
//!    [`MeshPacket::digest`] deterministically.

use std::collections::{BTreeMap, HashMap};

use serde::{Deserialize, Serialize};

use super::surface::{
    canonicalize_packed_channels, default_surface_sample, encode_surface, validate_packed_channels,
};
use super::types::{
    ColumnSpans, ColumnTile, MeshPacket, Q, ReliefMaterialId, SpanFlags,
};

const BORDER_EPS: f32 = 1e-4;
const DEGEN_AREA_SQ_EPS: f32 = 1e-10;
const MIN_SPAN_SEPARATION_M: f32 = 0.08;

/// Cardinal perimeter edge of a [`ColumnTile`] / [`MeshPacket`].
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum TileEdge {
    /// `-X` border (`local x == 0.0`).
    West,
    /// `+X` border (`local x == tile_span_m`).
    East,
    /// `-Z` border (`local z == 0.0`).
    North,
    /// `+Z` border (`local z == tile_span_m`).
    South,
}

impl TileEdge {
    /// Outward horizontal unit normal of this tile edge.
    #[inline]
    pub const fn outward_normal(self) -> [f32; 3] {
        match self {
            Self::West => [-1.0, 0.0, 0.0],
            Self::East => [1.0, 0.0, 0.0],
            Self::North => [0.0, 0.0, -1.0],
            Self::South => [0.0, 0.0, 1.0],
        }
    }

    /// Opposite cardinal perimeter edge shared by the adjacent neighbor tile.
    #[inline]
    pub const fn opposite(self) -> Self {
        match self {
            Self::West => Self::East,
            Self::East => Self::West,
            Self::North => Self::South,
            Self::South => Self::North,
        }
    }

    /// Axis index (`0` = X, `2` = Z) perpendicular to this edge.
    #[inline]
    const fn border_axis(self) -> usize {
        match self {
            Self::West | Self::East => 0,
            Self::North | Self::South => 2,
        }
    }

    /// Axis index (`2` = Z, `0` = X) running along this edge.
    #[inline]
    const fn edge_axis(self) -> usize {
        match self {
            Self::West | Self::East => 2,
            Self::North | Self::South => 0,
        }
    }

    /// Border coordinate in tile-local meters (`0.0` or `tile_span_m`).
    #[inline]
    fn border_coord(self, tile_span_m: f32) -> f32 {
        match self {
            Self::West | Self::North => 0.0,
            Self::East | Self::South => tile_span_m,
        }
    }

    /// `+1.0` when tile interior lies in positive axis direction, `-1.0` otherwise.
    #[inline]
    const fn inward_sign(self) -> f32 {
        match self {
            Self::West | Self::North => 1.0,
            Self::East | Self::South => -1.0,
        }
    }
}

/// Diagnostic summary returned by [`stitch_lod_border_with_report`].
#[derive(Debug, Clone, Copy, PartialEq, Eq, Default)]
pub struct StitchReport {
    /// Number of additional triangles created by hinge-band and coarse-step subdivision.
    pub split_triangles: usize,
    /// Number of border-plane visual vertices clamped to the coarser neighbor profile.
    pub clamped_vertices: usize,
    /// Number of visual-only vertical transition/skirt quads appended along the border.
    pub skirt_quads: usize,
    /// Number of perpendicular step-closure triangles emitted at coarse height transitions.
    pub closure_triangles: usize,
    /// Number of collapsed zero-area side triangles pruned after border clamping.
    pub removed_degenerate_triangles: usize,
}

/// Full vertex attribute bundle interpolated cleanly during 1-plane polygon clipping.
#[derive(Clone, Copy)]
struct FullVertex {
    pos: [f32; 3],
    norm: [f32; 3],
    uv: [f32; 2],
    color: [f32; 4],
    custom0: [f32; 4],
    custom1: [f32; 4],
}

impl FullVertex {
    #[inline]
    fn from_packet(pkt: &MeshPacket, idx: usize) -> Self {
        Self {
            pos: pkt.positions[idx],
            norm: pkt.normals[idx],
            uv: pkt.uvs[idx],
            color: pkt.colors[idx],
            custom0: pkt.custom0[idx],
            custom1: pkt.custom1[idx],
        }
    }

    #[inline]
    fn lerp(a: Self, b: Self, t: f32) -> Self {
        let u = 1.0 - t;
        let lerp2 = |x: [f32; 2], y: [f32; 2]| [x[0] * u + y[0] * t, x[1] * u + y[1] * t];
        let lerp3 = |x: [f32; 3], y: [f32; 3]| {
            [
                x[0] * u + y[0] * t,
                x[1] * u + y[1] * t,
                x[2] * u + y[2] * t,
            ]
        };
        let lerp4 = |x: [f32; 4], y: [f32; 4]| {
            [
                x[0] * u + y[0] * t,
                x[1] * u + y[1] * t,
                x[2] * u + y[2] * t,
                x[3] * u + y[3] * t,
            ]
        };
        let norm_raw = lerp3(a.norm, b.norm);
        let nlen = (norm_raw[0] * norm_raw[0] + norm_raw[1] * norm_raw[1] + norm_raw[2] * norm_raw[2])
            .sqrt();
        let norm = if nlen > 1e-6 {
            [norm_raw[0] / nlen, norm_raw[1] / nlen, norm_raw[2] / nlen]
        } else {
            a.norm
        };
        let raw_c0 = lerp4(a.custom0, b.custom0);
        let raw_c1 = lerp4(a.custom1, b.custom1);
        let (custom0, custom1) = canonicalize_packed_channels(raw_c0, raw_c1).as_tuple();
        Self {
            pos: lerp3(a.pos, b.pos),
            norm,
            uv: lerp2(a.uv, b.uv),
            color: lerp4(a.color, b.color),
            custom0,
            custom1,
        }
    }
}

/// Stitch the border of `fine` along `side` against a coarser adjacent `coarse_neighbor` tile,
/// eliminating T-junction cracks and silhouette gaps while leaving interior walk heights and
/// `collider_tris` completely unaltered.
pub fn stitch_lod_border(
    fine: &mut MeshPacket,
    fine_columns: &ColumnTile,
    coarse_neighbor: &ColumnTile,
    side: TileEdge,
) {
    let _ = stitch_lod_border_with_report(fine, fine_columns, coarse_neighbor, side);
}

/// Stitch `fine` along `side` against `coarse_neighbor` and return detailed [`StitchReport`] metrics.
pub fn stitch_lod_border_with_report(
    fine: &mut MeshPacket,
    fine_columns: &ColumnTile,
    coarse_neighbor: &ColumnTile,
    side: TileEdge,
) -> StitchReport {
    let mut report = StitchReport::default();
    if fine.indices.is_empty()
        || fine_columns.tile_cells == 0
        || coarse_neighbor.tile_cells == 0
    {
        return report;
    }

    let fine_n = fine_columns.tile_cells as usize;
    let fine_cs = fine_columns.cell_size_m;
    let coarse_cs = coarse_neighbor.cell_size_m;
    let fine_span = (fine_n as f32) * fine_cs;

    let b_axis = side.border_axis();
    let u_axis = side.edge_axis();
    let border_coord = side.border_coord(fine_span);
    let inward = side.inward_sign();
    let hinge_coord = border_coord + inward * fine_cs;

    // Maximum vertical snap delta allowed for clamping border vertices smoothly onto coarse steps
    // without distorting genuine sheer cliffs or stretching fine `0.0625-0.125 m` border cells.
    let snap_tolerance_m = (coarse_cs.max(fine_cs) * 1.25).max(0.25);

    let empty_col = ColumnSpans::new();
    let fine_profile = build_fine_border_profile(fine_columns, side, &empty_col);
    let coarse_profile = build_coarse_border_profile(fine_columns, coarse_neighbor, side, &empty_col);

    // Locate every internal coarse elevation/span transition along `u in (0, fine_span)`.
    let mut u_splits: Vec<f32> = Vec::new();
    for i in 1..fine_n {
        if coarse_profile[i - 1] != coarse_profile[i] {
            u_splits.push((i as f32) * fine_cs);
        }
    }

    let mut out_tris: Vec<[FullVertex; 3]> = Vec::with_capacity(fine.indices.len() / 3 + fine_n * 4);

    for tri_idx in fine.indices.chunks_exact(3) {
        let tri = [
            FullVertex::from_packet(fine, tri_idx[0] as usize),
            FullVertex::from_packet(fine, tri_idx[1] as usize),
            FullVertex::from_packet(fine, tri_idx[2] as usize),
        ];

        // Fast pass-through: any triangle with zero vertices on `side` stays bit-for-bit untouched.
        let touches_border = tri
            .iter()
            .any(|v| (v.pos[b_axis] - border_coord).abs() <= BORDER_EPS);
        if !touches_border {
            out_tris.push(tri);
            continue;
        }

        // Step 1: Isolate the 1-cell border band (`[border_coord, hinge_coord]`) so interior
        // vertices strictly past `hinge_coord` NEVER tilt or change elevation.
        let mut border_band_tris: Vec<[FullVertex; 3]> = Vec::with_capacity(4);
        let extends_interior = tri
            .iter()
            .any(|v| (v.pos[b_axis] - hinge_coord) * inward > BORDER_EPS);
        if extends_interior {
            let (interior_side, band_side) = split_triangle_by_axis_plane(
                tri,
                b_axis,
                hinge_coord,
                inward,
            );
            report.split_triangles += (interior_side.len() + band_side.len()).saturating_sub(1);
            out_tris.extend(interior_side);
            border_band_tris.extend(band_side);
        } else {
            border_band_tris.push(tri);
        }

        // Step 2: Subdivide border-band triangles across every coarse profile transition `u_split`
        // so greedy-merged border quads conform exactly to coarse steps with zero T-junctions.
        let mut work = border_band_tris;
        for &u_split in &u_splits {
            let mut next_work = Vec::with_capacity(work.len());
            for t in work {
                let u_min = t[0].pos[u_axis].min(t[1].pos[u_axis]).min(t[2].pos[u_axis]);
                let u_max = t[0].pos[u_axis].max(t[1].pos[u_axis]).max(t[2].pos[u_axis]);
                if u_min + BORDER_EPS < u_split && u_split < u_max - BORDER_EPS {
                    let (hi_u, lo_u) = split_triangle_by_axis_plane(t, u_axis, u_split, 1.0);
                    report.split_triangles += (hi_u.len() + lo_u.len()).saturating_sub(1);
                    next_work.extend(lo_u);
                    next_work.extend(hi_u);
                } else {
                    next_work.push(t);
                }
            }
            work = next_work;
        }

        // Step 3: Clamp border-plane vertices of each sub-triangle onto the matching coarse span.
        for mut t in work {
            let still_touches = t
                .iter()
                .any(|v| (v.pos[b_axis] - border_coord).abs() <= BORDER_EPS);
            if !still_touches {
                out_tris.push(t);
                continue;
            }

            let u_min = t[0].pos[u_axis].min(t[1].pos[u_axis]).min(t[2].pos[u_axis]);
            let u_max = t[0].pos[u_axis].max(t[1].pos[u_axis]).max(t[2].pos[u_axis]);
            let u_mid = (t[0].pos[u_axis] + t[1].pos[u_axis] + t[2].pos[u_axis]) / 3.0;
            let orig_norm = t[0].norm;

            // Detect perpendicular side risers lying directly on an internal `u` cell plane
            // (normal aligned with `+/-u_axis`): top vertex belongs to the solid back cell while
            // bottom vertex meets the adjacent lower front cell.
            let is_perp_riser = (u_max - u_min) <= BORDER_EPS && orig_norm[u_axis].abs() > 0.5;
            let mut clamped_any = false;
            let candidate = {
                let mut tmp = t;
                let y_tri_min = tmp[0].pos[1].min(tmp[1].pos[1]).min(tmp[2].pos[1]);
                let y_tri_max = tmp[0].pos[1].max(tmp[1].pos[1]).max(tmp[2].pos[1]);
                let y_tri_mid = 0.5 * (y_tri_min + y_tri_max);

                for v in &mut tmp {
                    if (v.pos[b_axis] - border_coord).abs() <= BORDER_EPS {
                        let u_cells = u_mid / fine_cs;
                        let on_cell_boundary = (u_cells - u_cells.round()).abs() <= 1e-3;
                        let cell_i = if is_perp_riser && on_cell_boundary {
                            let boundary_idx = u_cells.round() as isize;
                            let front_dir = if orig_norm[u_axis] > 0.0 { 0isize } else { -1isize };
                            let back_dir = if orig_norm[u_axis] > 0.0 { -1isize } else { 0isize };
                            let chosen = if v.pos[1] >= y_tri_mid {
                                boundary_idx + back_dir
                            } else {
                                boundary_idx + front_dir
                            };
                            chosen.clamp(0, (fine_n as isize) - 1) as usize
                        } else {
                            (u_cells.floor() as isize).clamp(0, (fine_n as isize) - 1) as usize
                        };
                        let coarse_col = coarse_profile[cell_i];
                        let fine_col = fine_profile[cell_i];

                        if let Some(target_y) = resolve_coarse_target_y(
                            v.pos[1],
                            orig_norm,
                            fine_col,
                            coarse_col,
                            snap_tolerance_m,
                        ) {
                            if (target_y - v.pos[1]).abs() > 1e-5 {
                                v.pos[1] = target_y;
                                clamped_any = true;
                                report.clamped_vertices += 1;
                            }
                        }
                    }
                }
                tmp
            };

            if clamped_any {
                match compute_cw_geometric_normal(
                    candidate[0].pos,
                    candidate[1].pos,
                    candidate[2].pos,
                ) {
                    None => {
                        // Clamping pinched a small border riser to exact zero height: drop cleanly.
                        report.removed_degenerate_triangles += 1;
                        continue;
                    }
                    Some(new_n) => {
                        if dot3(new_n, orig_norm) > 0.0 {
                            t = candidate;
                            for v in &mut t {
                                v.norm = new_n;
                            }
                        }
                    }
                }
            }
            out_tris.push(t);
        }
    }

    // Record outward-facing vertical wall triangles already present directly on `border_coord`
    // per fine cell so Step 4 never emits duplicate coplanar border quads and never lets a lone
    // triangular sliver mask an uncovered half-quad crack.
    let outward_n = side.outward_normal();
    let mut existing_border_wall_tris: Vec<Vec<([f32; 2], [f32; 2], [f32; 2])>> =
        vec![Vec::new(); fine_n];
    let mut existing_border_walls: Vec<Vec<(f32, f32, f32, f32)>> = vec![Vec::new(); fine_n];
    for t in &out_tris {
        let on_border = t
            .iter()
            .all(|v| (v.pos[b_axis] - border_coord).abs() <= BORDER_EPS);
        if !on_border {
            continue;
        }
        if dot3(t[0].norm, outward_n) <= 0.25 {
            continue;
        }
        let u_min = t[0].pos[u_axis].min(t[1].pos[u_axis]).min(t[2].pos[u_axis]);
        let u_max = t[0].pos[u_axis].max(t[1].pos[u_axis]).max(t[2].pos[u_axis]);
        let y_min = t[0].pos[1].min(t[1].pos[1]).min(t[2].pos[1]);
        let y_max = t[0].pos[1].max(t[1].pos[1]).max(t[2].pos[1]);
        if y_max - y_min <= 1e-4 || u_max - u_min <= 1e-4 {
            continue;
        }
        let tri_2d = (
            [t[0].pos[u_axis], t[0].pos[1]],
            [t[1].pos[u_axis], t[1].pos[1]],
            [t[2].pos[u_axis], t[2].pos[1]],
        );
        let i0 = ((u_min / fine_cs).floor() as isize).clamp(0, (fine_n as isize) - 1) as usize;
        let i1 = (((u_max - 1e-4) / fine_cs).floor() as isize).clamp(0, (fine_n as isize) - 1)
            as usize;
        for ci in i0..=i1 {
            existing_border_wall_tris[ci].push(tri_2d);
        }
    }
    for ci in 0..fine_n {
        let cu0 = (ci as f32) * fine_cs;
        let cu1 = ((ci + 1) as f32) * fine_cs;
        existing_border_walls[ci] =
            extract_fully_covered_border_rects(&existing_border_wall_tris[ci], cu0, cu1);
    }

    // Step 4A: Emit perpendicular step-closure triangles at coarse `u_split` boundaries where a
    // flat fine interior shelf forked to two different coarse heights `y_left != y_right`.
    // Uses each side's ACTUAL refined border hinge depth (`b_hinge`) so refined `0.0625-0.25 m`
    // sub-voxel borders never sprout shark-fin protrusions or leave diagonal gaps, and skips any
    // closure triangle already present from a previous stitch pass.
    for i in 1..fine_n {
        if coarse_profile[i - 1] == coarse_profile[i] {
            continue;
        }
        let u_split = (i as f32) * fine_cs;
        let left_fine = fine_profile[i - 1];
        let right_fine = fine_profile[i];
        let left_coarse = coarse_profile[i - 1];
        let right_coarse = coarse_profile[i];

        for (s_idx, span) in left_fine.spans().iter().enumerate() {
            if left_fine.clearance_above(s_idx) == Q::ZERO {
                continue;
            }
            // Check if the right fine cell shares the exact same interior top elevation.
            let right_has_same_top = right_fine
                .spans()
                .iter()
                .enumerate()
                .any(|(r_idx, rs)| {
                    right_fine.clearance_above(r_idx) > Q::ZERO && rs.hi_q == span.hi_q
                });
            if !right_has_same_top {
                continue;
            }
            let y_f = span.hi_q.to_meters_f32();
            let y_l = resolve_coarse_target_y(
                y_f,
                [0.0, 1.0, 0.0],
                left_fine,
                left_coarse,
                snap_tolerance_m,
            )
            .unwrap_or(y_f);
            let y_r = resolve_coarse_target_y(
                y_f,
                [0.0, 1.0, 0.0],
                right_fine,
                right_coarse,
                snap_tolerance_m,
            )
            .unwrap_or(y_f);
            if (y_l - y_r).abs() <= 1e-4 {
                continue;
            }

            let h_left = find_actual_border_hinge_b(
                &out_tris,
                b_axis,
                u_axis,
                border_coord,
                inward,
                u_split,
                -1.0,
                y_f,
                hinge_coord,
            );
            let h_right = find_actual_border_hinge_b(
                &out_tris,
                b_axis,
                u_axis,
                border_coord,
                inward,
                u_split,
                1.0,
                y_f,
                hinge_coord,
            );
            let mut desired_n = [0.0f32; 3];
            desired_n[u_axis] = if y_r > y_l { -1.0 } else { 1.0 };

            let mut candidate_tris: Vec<[FullVertex; 3]> = Vec::with_capacity(3);
            if (h_left - h_right).abs() <= 1e-4 {
                let p_hinge = make_edge_pos(b_axis, u_axis, h_left, y_f, u_split);
                let p_lo = make_edge_pos(b_axis, u_axis, border_coord, y_l.min(y_r), u_split);
                let p_hi = make_edge_pos(b_axis, u_axis, border_coord, y_l.max(y_r), u_split);
                if let Some(tri) = build_oriented_triangle(
                    p_hinge,
                    p_hi,
                    p_lo,
                    desired_n,
                    span.material,
                    0.86,
                ) {
                    candidate_tris.push(tri);
                }
            } else {
                // Mixed-refinement fork across `u_split`: decompose exact gap between left ramp
                // `(h_left, y_f)->(border, y_l)` and right ramp `(h_right, y_f)->(border, y_r)`
                // cleanly at `b_near` so no shark-fin or T-junction forms at the finer hinge.
                let dist_l = (h_left - border_coord).abs();
                let dist_r = (h_right - border_coord).abs();
                let (b_near, b_far, y_far_end) = if dist_l < dist_r {
                    (h_left, h_right, y_r)
                } else {
                    (h_right, h_left, y_l)
                };
                let frac = if (b_far - border_coord).abs() > 1e-5 {
                    ((b_far - b_near).abs() / (b_far - border_coord).abs()).clamp(0.0, 1.0)
                } else {
                    0.0
                };
                let y_mid_far = y_f + (y_far_end - y_f) * frac;
                let p_far = make_edge_pos(b_axis, u_axis, b_far, y_f, u_split);
                let p_near_flat = make_edge_pos(b_axis, u_axis, b_near, y_f, u_split);
                let p_near_ramp = make_edge_pos(b_axis, u_axis, b_near, y_mid_far, u_split);
                let p_border_l = make_edge_pos(b_axis, u_axis, border_coord, y_l, u_split);
                let p_border_r = make_edge_pos(b_axis, u_axis, border_coord, y_r, u_split);

                if (y_mid_far - y_f).abs() > 1e-4 {
                    if let Some(t1) = build_oriented_triangle(
                        p_far,
                        p_near_ramp,
                        p_near_flat,
                        desired_n,
                        span.material,
                        0.86,
                    ) {
                        candidate_tris.push(t1);
                    }
                }
                let (p_near_hi, p_near_lo) = if y_mid_far >= y_f {
                    (p_near_ramp, p_near_flat)
                } else {
                    (p_near_flat, p_near_ramp)
                };
                let (p_b_hi, p_b_lo) = if y_l >= y_r {
                    (p_border_l, p_border_r)
                } else {
                    (p_border_r, p_border_l)
                };
                if let Some(t2) = build_oriented_triangle(
                    p_near_hi,
                    p_b_hi,
                    p_b_lo,
                    desired_n,
                    span.material,
                    0.86,
                ) {
                    candidate_tris.push(t2);
                }
                if (y_mid_far - y_f).abs() > 1e-4 {
                    if let Some(t3) = build_oriented_triangle(
                        p_near_hi,
                        p_b_lo,
                        p_near_lo,
                        desired_n,
                        span.material,
                        0.86,
                    ) {
                        candidate_tris.push(t3);
                    }
                }
            }

            for tri in candidate_tris {
                if !has_coplanar_overlapping_tri(&out_tris, &tri) {
                    out_tris.push(tri);
                    report.closure_triangles += 1;
                }
            }
        }
    }

    // Step 4B: Emit visual-only transition / skirt quads along `side` for every residual exposed
    // vertical interval (`fine_post_clamp \ coarse`) not already covered by an existing border wall.
    for i in 0..fine_n {
        let fine_col = fine_profile[i];
        let coarse_col = coarse_profile[i];
        if fine_col.is_empty() {
            continue;
        }
        let u0 = (i as f32) * fine_cs;
        let u1 = ((i + 1) as f32) * fine_cs;

        for exp in fine_col.exposed_face_intervals(coarse_col) {
            let mut y_lo = exp.lo_q.to_meters_f32();
            let mut y_hi = exp.hi_q.to_meters_f32();

            // Adjust `y_hi` if the top of this span was clamped cleanly down onto `coarse_col`.
            if let Some(clamped_hi) = resolve_coarse_target_y(
                y_hi,
                [0.0, 1.0, 0.0],
                fine_col,
                coarse_col,
                snap_tolerance_m,
            ) {
                if clamped_hi < y_hi {
                    y_hi = clamped_hi;
                }
            }
            // Adjust `y_lo` if the bottom was clamped cleanly up onto `coarse_col`.
            if let Some(clamped_lo) = resolve_coarse_target_y(
                y_lo,
                [0.0, -1.0, 0.0],
                fine_col,
                coarse_col,
                snap_tolerance_m,
            ) {
                if clamped_lo > y_lo {
                    y_lo = clamped_lo;
                }
            }

            if y_hi - y_lo <= 1e-4 {
                continue;
            }

            // Subtract any vertical sub-rectangles already emitted on `border_coord` by `mesh_tile`
            // or `refine_surface` so partial sub-voxel border walls never mask an uncovered crack.
            let uncovered_rects =
                subtract_border_rects_f32((u0, u1, y_lo, y_hi), &existing_border_walls[i]);
            for (ru0, ru1, seg_lo, seg_hi) in uncovered_rects {
                if ru1 - ru0 <= 1e-4 || seg_hi - seg_lo <= 1e-4 {
                    continue;
                }
                append_border_skirt_strip(
                    &mut out_tris,
                    side,
                    border_coord,
                    ru0,
                    ru1,
                    seg_lo,
                    seg_hi,
                    exp.material,
                );
                report.skirt_quads += 1;
            }
        }
    }

    // Prune any exact duplicate or degenerate triangles before packing buffers.
    prune_duplicate_tris(&mut out_tris);

    // Rebuild visual vertex/index buffers cleanly while preserving `collider_tris` bit-for-bit
    // and guaranteeing every vertex carries valid canonical `encode_surface` channels.
    let vcount = out_tris.len() * 3;
    let mut positions = Vec::with_capacity(vcount);
    let mut normals = Vec::with_capacity(vcount);
    let mut uvs = Vec::with_capacity(vcount);
    let mut colors = Vec::with_capacity(vcount);
    let mut custom0 = Vec::with_capacity(vcount);
    let mut custom1 = Vec::with_capacity(vcount);
    let mut indices = Vec::with_capacity(vcount);

    for tri in out_tris {
        let base = positions.len() as u32;
        for v in tri {
            let (c0, c1) = ensure_canonical_channels(v.custom0, v.custom1);
            positions.push(v.pos);
            normals.push(v.norm);
            uvs.push(v.uv);
            colors.push(v.color);
            custom0.push(c0);
            custom1.push(c1);
        }
        indices.push(base);
        indices.push(base + 1);
        indices.push(base + 2);
    }

    fine.positions = positions;
    fine.normals = normals;
    fine.uvs = uvs;
    fine.colors = colors;
    fine.custom0 = custom0;
    fine.custom1 = custom1;
    fine.indices = indices;
    // Notice: `fine.collider_tris` is intentionally NOT touched!
    fine.seal();

    report
}

/// Emit one visual-only CW-wound transition skirt quad on `side` covering `[u0, u1] x [y_lo, y_hi]`.
#[allow(clippy::too_many_arguments)]
fn append_border_skirt_strip(
    out_tris: &mut Vec<[FullVertex; 3]>,
    side: TileEdge,
    border_coord: f32,
    u0: f32,
    u1: f32,
    y_lo: f32,
    y_hi: f32,
    material: ReliefMaterialId,
) {
    let normal = side.outward_normal();
    let sample = default_surface_sample(material, normal, std::f32::consts::FRAC_PI_2);
    let (c0, c1) = encode_surface(&sample).as_tuple();
    let rgb = skirt_material_rgb(material, normal);

    let (verts, uvs) = match side {
        TileEdge::West => (
            [
                [border_coord, y_hi, u0],
                [border_coord, y_hi, u1],
                [border_coord, y_lo, u1],
                [border_coord, y_lo, u0],
            ],
            [[u0, y_hi], [u1, y_hi], [u1, y_lo], [u0, y_lo]],
        ),
        TileEdge::East => (
            [
                [border_coord, y_hi, u1],
                [border_coord, y_hi, u0],
                [border_coord, y_lo, u0],
                [border_coord, y_lo, u1],
            ],
            [[u1, y_hi], [u0, y_hi], [u0, y_lo], [u1, y_lo]],
        ),
        TileEdge::North => (
            [
                [u1, y_hi, border_coord],
                [u0, y_hi, border_coord],
                [u0, y_lo, border_coord],
                [u1, y_lo, border_coord],
            ],
            [[u1, y_hi], [u0, y_hi], [u0, y_lo], [u1, y_lo]],
        ),
        TileEdge::South => (
            [
                [u0, y_hi, border_coord],
                [u1, y_hi, border_coord],
                [u1, y_lo, border_coord],
                [u0, y_lo, border_coord],
            ],
            [[u0, y_hi], [u1, y_hi], [u1, y_lo], [u0, y_lo]],
        ),
    };

    let ao_top = 0.92_f32;
    let ao_bot = 0.78_f32;
    let mk = |idx: usize, ao: f32| FullVertex {
        pos: verts[idx],
        norm: normal,
        uv: uvs[idx],
        color: [rgb[0] * ao, rgb[1] * ao, rgb[2] * ao, ao],
        custom0: c0,
        custom1: c1,
    };

    let v0 = mk(0, ao_top);
    let v1 = mk(1, ao_top);
    let v2 = mk(2, ao_bot);
    let v3 = mk(3, ao_bot);
    out_tris.push([v0, v1, v2]);
    out_tris.push([v0, v2, v3]);
}

/// Generate a standalone visual-only vertical skirt strip directly into a [`MeshPacket`] along
/// `side` for every exposed interval `fine_columns \ coarse_neighbor`, then re-seal `fine`.
///
/// Never mutates `fine.collider_tris`.
pub fn generate_border_skirt_strips(
    fine: &mut MeshPacket,
    fine_columns: &ColumnTile,
    coarse_neighbor: &ColumnTile,
    side: TileEdge,
) -> usize {
    if fine_columns.tile_cells == 0 || coarse_neighbor.tile_cells == 0 {
        return 0;
    }
    let fine_n = fine_columns.tile_cells as usize;
    let fine_cs = fine_columns.cell_size_m;
    let fine_span = (fine_n as f32) * fine_cs;
    let border_coord = side.border_coord(fine_span);

    let empty = ColumnSpans::new();
    let fine_profile = build_fine_border_profile(fine_columns, side, &empty);
    let coarse_profile = build_coarse_border_profile(fine_columns, coarse_neighbor, side, &empty);

    let mut tris: Vec<[FullVertex; 3]> = Vec::new();
    let mut quad_count = 0usize;
    for i in 0..fine_n {
        let u0 = (i as f32) * fine_cs;
        let u1 = ((i + 1) as f32) * fine_cs;
        for exp in fine_profile[i].exposed_face_intervals(coarse_profile[i]) {
            let y_lo = exp.lo_q.to_meters_f32();
            let y_hi = exp.hi_q.to_meters_f32();
            if y_hi - y_lo <= 1e-4 {
                continue;
            }
            append_border_skirt_strip(
                &mut tris,
                side,
                border_coord,
                u0,
                u1,
                y_lo,
                y_hi,
                exp.material,
            );
            quad_count += 1;
        }
    }

    for tri in tris {
        let base = fine.positions.len() as u32;
        for v in tri {
            fine.positions.push(v.pos);
            fine.normals.push(v.norm);
            fine.uvs.push(v.uv);
            fine.colors.push(v.color);
            fine.custom0.push(v.custom0);
            fine.custom1.push(v.custom1);
        }
        fine.indices.push(base);
        fine.indices.push(base + 1);
        fine.indices.push(base + 2);
    }
    fine.seal();
    quad_count
}

// ---------------------------------------------------------------------------
// Profile Sampling, Multi-Span Matching & 1-Plane Triangle Clipping Helpers
// ---------------------------------------------------------------------------

fn build_fine_border_profile<'a>(
    fine: &'a ColumnTile,
    side: TileEdge,
    empty: &'a ColumnSpans,
) -> Vec<&'a ColumnSpans> {
    let n = fine.tile_cells;
    let mut out = Vec::with_capacity(n as usize);
    for i in 0..n {
        let (lx, lz) = match side {
            TileEdge::West => (0, i),
            TileEdge::East => (n - 1, i),
            TileEdge::North => (i, 0),
            TileEdge::South => (i, n - 1),
        };
        out.push(fine.get_column(lx, lz).unwrap_or(empty));
    }
    out
}

fn build_coarse_border_profile<'a>(
    fine: &ColumnTile,
    coarse: &'a ColumnTile,
    side: TileEdge,
    empty: &'a ColumnSpans,
) -> Vec<&'a ColumnSpans> {
    let fine_n = fine.tile_cells;
    let coarse_n = coarse.tile_cells;
    let fine_cs = f64::from(fine.cell_size_m);
    let fine_span = f64::from(fine_n) * fine_cs;
    let coarse_cs = f64::from(coarse.cell_size_m);
    let (fx0_q, fz0_q) = fine.origin_q().unwrap_or((Q::ZERO, Q::ZERO));
    let fx0 = fx0_q.to_meters();
    let fz0 = fz0_q.to_meters();

    let mut out = Vec::with_capacity(fine_n as usize);
    for i in 0..fine_n {
        let u_local = (f64::from(i) + 0.5) * fine_cs;
        // World coordinate of the adjacent coarse sample just across `side`.
        let (wx, wz) = match side {
            TileEdge::West => (fx0 - 0.5 * coarse_cs, fz0 + u_local),
            TileEdge::East => (fx0 + fine_span + 0.5 * coarse_cs, fz0 + u_local),
            TileEdge::North => (fx0 + u_local, fz0 - 0.5 * coarse_cs),
            TileEdge::South => (fx0 + u_local, fz0 + fine_span + 0.5 * coarse_cs),
        };

        if let Some((clx, clz)) = coarse.world_to_local(wx, wz) {
            out.push(coarse.get_column(clx, clz).unwrap_or(empty));
            continue;
        }

        // Proportional fallback if synthetic neighbor uses non-contiguous tile indices.
        let ci = ((u_local / fine_span).clamp(0.0, 0.999_999) * f64::from(coarse_n)).floor() as u32;
        let ci = ci.min(coarse_n - 1);
        let (clx, clz) = match side {
            TileEdge::West => (coarse_n - 1, ci),
            TileEdge::East => (0, ci),
            TileEdge::North => (ci, coarse_n - 1),
            TileEdge::South => (ci, 0),
        };
        out.push(coarse.get_column(clx, clz).unwrap_or(empty));
    }
    out
}

/// Match a border vertex height `y` on a fine face against the corresponding coarse span layer
/// within `snap_tolerance_m`, strictly preventing multi-span arch/bridge layer collapse.
fn resolve_coarse_target_y(
    y: f32,
    normal: [f32; 3],
    fine_col: &ColumnSpans,
    coarse_col: &ColumnSpans,
    snap_tolerance_m: f32,
) -> Option<f32> {
    if coarse_col.is_empty() {
        return None;
    }

    let is_top = normal[1] > 0.5;
    let is_bottom = normal[1] < -0.5;

    let mut best_y: Option<f32> = None;
    let mut best_diff = snap_tolerance_m + 1e-5;

    for (idx, span) in coarse_col.spans().iter().enumerate() {
        let top_exposed = coarse_col.clearance_above(idx) > Q::ZERO;
        let bot_exposed = if idx > 0 {
            span.lo_q > coarse_col.spans()[idx - 1].hi_q
        } else {
            SpanFlags::has(span.flags, SpanFlags::BRIDGE_DECK)
                || SpanFlags::has(span.flags, SpanFlags::OVERHANG_ROOF)
        };

        if is_top {
            if top_exposed {
                let cy = span.hi_q.to_meters_f32();
                let diff = (cy - y).abs();
                if diff < best_diff {
                    best_diff = diff;
                    best_y = Some(cy);
                }
            }
        } else if is_bottom {
            if bot_exposed {
                let cy = span.lo_q.to_meters_f32();
                let diff = (cy - y).abs();
                if diff < best_diff {
                    best_diff = diff;
                    best_y = Some(cy);
                }
            }
        } else {
            // Side face vertex: match top-to-top or bottom-to-bottom based on which fine endpoint
            // `y` coincides with.
            let matches_fine_top = fine_col
                .spans()
                .iter()
                .any(|fs| (fs.hi_q.to_meters_f32() - y).abs() <= 1e-3);
            let matches_fine_bot = fine_col
                .spans()
                .iter()
                .any(|fs| (fs.lo_q.to_meters_f32() - y).abs() <= 1e-3);

            if top_exposed && (matches_fine_top || !matches_fine_bot) {
                let cy = span.hi_q.to_meters_f32();
                let diff = (cy - y).abs();
                if diff < best_diff {
                    best_diff = diff;
                    best_y = Some(cy);
                }
            }
            if bot_exposed && matches_fine_bot {
                let cy = span.lo_q.to_meters_f32();
                let diff = (cy - y).abs();
                if diff < best_diff {
                    best_diff = diff;
                    best_y = Some(cy);
                }
            }
        }
    }

    let target = best_y?;

    // Guard multi-span integrity: never move a surface across another distinct span layer in `fine_col`.
    if fine_col.len() > 1 {
        let lo_move = y.min(target);
        let hi_move = y.max(target);
        for span in fine_col.spans() {
            let s_lo = span.lo_q.to_meters_f32();
            let s_hi = span.hi_q.to_meters_f32();
            if (s_hi - y).abs() <= 1e-3 || (s_lo - y).abs() <= 1e-3 {
                // Ensure clamping does not invert this span itself (`hi <= lo`).
                if (s_hi - y).abs() <= 1e-3 && target <= s_lo + MIN_SPAN_SEPARATION_M {
                    return None;
                }
                if (s_lo - y).abs() <= 1e-3 && target >= s_hi - MIN_SPAN_SEPARATION_M {
                    return None;
                }
                continue;
            }
            // Reject clamping if movement crosses an unrelated solid span layer.
            if lo_move < s_hi - MIN_SPAN_SEPARATION_M && hi_move > s_lo + MIN_SPAN_SEPARATION_M {
                return None;
            }
        }
    }

    Some(target)
}

/// Split one triangle by an axis-aligned plane `(pos[axis] - plane_val) * positive_sign >= 0`
/// into `(positive_side_tris, negative_side_tris)`, preserving winding and interpolated attributes.
fn split_triangle_by_axis_plane(
    tri: [FullVertex; 3],
    axis: usize,
    plane_val: f32,
    positive_sign: f32,
) -> (Vec<[FullVertex; 3]>, Vec<[FullVertex; 3]>) {
    let signed_dist = |v: &FullVertex| (v.pos[axis] - plane_val) * positive_sign;
    let pos_poly = clip_polygon_halfspace(&tri, |v| signed_dist(v));
    let neg_poly = clip_polygon_halfspace(&tri, |v| -signed_dist(v));
    (fan_triangulate(&pos_poly), fan_triangulate(&neg_poly))
}

/// Sutherland-Hodgman polygon clip against `eval_dist(v) >= 0`.
fn clip_polygon_halfspace<F>(poly: &[FullVertex], eval_dist: F) -> Vec<FullVertex>
where
    F: Fn(&FullVertex) -> f32,
{
    if poly.is_empty() {
        return Vec::new();
    }
    let mut out = Vec::with_capacity(poly.len() + 1);
    let n = poly.len();
    for i in 0..n {
        let cur = poly[i];
        let next = poly[(i + 1) % n];
        let d_cur = eval_dist(&cur);
        let d_next = eval_dist(&next);
        let cur_in = d_cur >= -1e-6;
        let next_in = d_next >= -1e-6;

        if cur_in {
            out.push(cur);
        }
        if cur_in != next_in {
            let denom = d_cur - d_next;
            if denom.abs() > 1e-12 {
                let t = (d_cur / denom).clamp(0.0, 1.0);
                out.push(FullVertex::lerp(cur, next, t));
            }
        }
    }
    out
}

fn fan_triangulate(poly: &[FullVertex]) -> Vec<[FullVertex; 3]> {
    if poly.len() < 3 {
        return Vec::new();
    }
    let mut out = Vec::with_capacity(poly.len() - 2);
    for i in 1..(poly.len() - 1) {
        let tri = [poly[0], poly[i], poly[i + 1]];
        if compute_cw_geometric_normal(tri[0].pos, tri[1].pos, tri[2].pos).is_some() {
            out.push(tri);
        }
    }
    out
}

/// Outward geometric unit normal for a Godot CW-wound triangle `[v0, v1, v2]`:
/// `normalize((v2 - v0) x (v1 - v0))`, or `None` if degenerate.
#[inline]
fn compute_cw_geometric_normal(v0: [f32; 3], v1: [f32; 3], v2: [f32; 3]) -> Option<[f32; 3]> {
    let e1 = [v1[0] - v0[0], v1[1] - v0[1], v1[2] - v0[2]];
    let e2 = [v2[0] - v0[0], v2[1] - v0[1], v2[2] - v0[2]];
    let nx = e2[1] * e1[2] - e2[2] * e1[1];
    let ny = e2[2] * e1[0] - e2[0] * e1[2];
    let nz = e2[0] * e1[1] - e2[1] * e1[0];
    let len_sq = nx * nx + ny * ny + nz * nz;
    if len_sq <= DEGEN_AREA_SQ_EPS || !len_sq.is_finite() {
        return None;
    }
    let inv = len_sq.sqrt().recip();
    Some([nx * inv, ny * inv, nz * inv])
}

#[inline]
fn dot3(a: [f32; 3], b: [f32; 3]) -> f32 {
    a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
}

#[inline]
fn make_edge_pos(b_axis: usize, u_axis: usize, b_val: f32, y_val: f32, u_val: f32) -> [f32; 3] {
    let mut p = [0.0f32; 3];
    p[b_axis] = b_val;
    p[1] = y_val;
    p[u_axis] = u_val;
    p
}

fn build_oriented_triangle(
    p0: [f32; 3],
    mut p1: [f32; 3],
    mut p2: [f32; 3],
    desired_normal: [f32; 3],
    material: ReliefMaterialId,
    ao: f32,
) -> Option<[FullVertex; 3]> {
    let n = compute_cw_geometric_normal(p0, p1, p2)?;
    let final_n = if dot3(n, desired_normal) < 0.0 {
        std::mem::swap(&mut p1, &mut p2);
        [-n[0], -n[1], -n[2]]
    } else {
        n
    };
    let sample = default_surface_sample(material, final_n, std::f32::consts::FRAC_PI_2);
    let (c0, c1) = encode_surface(&sample).as_tuple();
    let rgb = skirt_material_rgb(material, final_n);
    let mk = |p: [f32; 3]| FullVertex {
        pos: p,
        norm: final_n,
        uv: [p[0] + p[2], p[1]],
        color: [rgb[0] * ao, rgb[1] * ao, rgb[2] * ao, ao],
        custom0: c0,
        custom1: c1,
    };
    Some([mk(p0), mk(p1), mk(p2)])
}

/// Diagnostic summary for `WP-060-K` refined cross-tile / cross-LOD border stitching.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Default)]
pub struct RefinedStitchReport {
    /// Underlying cross-LOD clamping, split, and skirt report (zeroed on same-LOD seams).
    pub lod_report: StitchReport,
    /// Number of conforming border-edge triangle splits inserted to eliminate cross-tile T-junctions
    /// between `0.125-0.25 m` refined meshes and coarser/unrefined neighbor tiles.
    pub t_junction_splits: usize,
    /// Number of neighbor border vertices evaluated along the shared perimeter seam.
    pub neighbor_border_vertices: usize,
}

/// Independent seam-integrity audit produced by [`audit_tile_seam_cracks`].
#[derive(Debug, Clone, Copy, PartialEq, Default)]
pub struct SeamAuditReport {
    /// Unsealed vertical height cracks between adjacent tile borders (must be `0`).
    pub vertical_crack_count: usize,
    /// Cross-tile T-junctions where a vertex on one tile's border lies strictly inside a border
    /// edge of the adjacent tile without a matching vertex (must be `0` after pair stitching).
    pub t_junction_count: usize,
    /// Duplicate or coplanar overlapping faces detected across both tiles (must be `0`).
    pub duplicate_face_count: usize,
    /// Maximum vertical seam mismatch in meters among unsealed gaps.
    pub max_unsealed_gap_m: f32,
    /// Degenerate border triangles detected across both tiles (must be `0`).
    pub degenerate_border_triangles: usize,
    /// Non-finite vertex coordinates detected across both tiles (must be `0`).
    pub non_finite_vertices: usize,
}

/// Stitch `target` along `side` against an adjacent neighbor tile (`neighbor_columns`, and
/// optionally its rendered `neighbor_packet`), supporting BOTH cross-LOD seams (`0.0625/0.125/
/// 0.25/0.5 m` <-> `0.25/0.5/1/2/4 m`) AND same-LOD mixed-refinement seams (`0.0625/0.125 m`
/// <-> `0.25/0.5/1 m`).
///
/// Guarantees zero mutation of `target.collider_tris`, zero degenerate triangles, zero duplicate
/// overlapping faces, valid Godot CW front-face winding, canonical `encode_surface` vertex
/// channels, and a re-sealed SHA-256 digest.
pub fn stitch_refined_border(
    target: &mut MeshPacket,
    target_columns: &ColumnTile,
    neighbor_packet: Option<&MeshPacket>,
    neighbor_columns: &ColumnTile,
    side: TileEdge,
) -> RefinedStitchReport {
    let mut report = RefinedStitchReport::default();
    if target.indices.is_empty() || target_columns.tile_cells == 0 || neighbor_columns.tile_cells == 0
    {
        return report;
    }

    // Step 1A: If neighbor has strictly coarser column cell resolution, run full multi-span LOD
    // border clamping, exact refined hinge step-fork closure, and visual-only skirt sealing.
    if neighbor_columns.cell_size_m > target_columns.cell_size_m + 1e-5 {
        report.lod_report =
            stitch_lod_border_with_report(target, target_columns, neighbor_columns, side);
    } else if target_columns.cell_size_m > neighbor_columns.cell_size_m + 1e-5 {
        // Step 1B: If `target` is the strictly COARSER side, seal any sub-cell vertical wall
        // intervals (`coarse \ fine_post_clamp`) hidden by coarse single-point neighbor culling.
        report.lod_report.skirt_quads =
            seal_coarse_side_exposed_border(target, target_columns, neighbor_columns, side);
    }

    // Step 2: Conforming cross-tile T-junction elimination against `neighbor_packet`'s border
    // vertices (handles `0.0625 <-> 0.25`, `0.125 <-> 0.5`, `0.5 <-> 1.0`, etc. seamlessly).
    if let Some(nbr_pkt) = neighbor_packet {
        let nbr_pts =
            collect_neighbor_border_uy(target_columns, nbr_pkt, neighbor_columns, side);
        report.neighbor_border_vertices = nbr_pts.len();
        if !nbr_pts.is_empty() {
            let span = (target_columns.tile_cells as f32) * target_columns.cell_size_m;
            let splits = insert_conforming_border_splits(target, side, span, &nbr_pts);
            report.t_junction_splits = splits;
            if splits > 0 {
                target.seal();
            }
        }
    }

    report
}

/// Mutually stitch a pair of adjacent tiles (`pkt_a` on `edge_a` meeting `pkt_b` on
/// `edge_a.opposite()`) so BOTH sides share exact conforming border vertices with `0` vertical
/// cracks, `0` cross-tile T-junctions, and `0` duplicate overlapping faces across any LOD or
/// refinement combination (`0.5m <-> 0.125m`, `0.25m <-> 0.0625m`, `0.5m <-> 1.0m`, etc.).
pub fn stitch_refined_tile_pair(
    pkt_a: &mut MeshPacket,
    cols_a: &ColumnTile,
    pkt_b: &mut MeshPacket,
    cols_b: &ColumnTile,
    edge_a: TileEdge,
) -> (RefinedStitchReport, RefinedStitchReport) {
    let edge_b = edge_a.opposite();
    let mut rep_a = RefinedStitchReport::default();
    let mut rep_b = RefinedStitchReport::default();

    // Step 1: Run LOD clamping/skirts on whichever side is strictly finer AND seal any uncovered
    // sub-cell vertical cliff exposure on the strictly coarser side.
    if cols_b.cell_size_m > cols_a.cell_size_m + 1e-5 {
        rep_a.lod_report = stitch_lod_border_with_report(pkt_a, cols_a, cols_b, edge_a);
        rep_b.lod_report.skirt_quads =
            seal_coarse_side_exposed_border(pkt_b, cols_b, cols_a, edge_b);
    } else if cols_a.cell_size_m > cols_b.cell_size_m + 1e-5 {
        rep_b.lod_report = stitch_lod_border_with_report(pkt_b, cols_b, cols_a, edge_b);
        rep_a.lod_report.skirt_quads =
            seal_coarse_side_exposed_border(pkt_a, cols_a, cols_b, edge_a);
    }

    let span_a = (cols_a.tile_cells as f32) * cols_a.cell_size_m;
    let span_b = (cols_b.tile_cells as f32) * cols_b.cell_size_m;

    // Step 2: Fixed-point symmetric border vertex exchange + self-border conforming passes so
    // neither side retains any cross-tile or internal border T-junctions.
    for round in 0..2 {
        let pts_from_b = collect_neighbor_border_uy(cols_a, pkt_b, cols_b, edge_a);
        let pts_from_a = collect_neighbor_border_uy(cols_b, pkt_a, cols_a, edge_b);
        if round == 0 {
            rep_a.neighbor_border_vertices = pts_from_b.len();
            rep_b.neighbor_border_vertices = pts_from_a.len();
        }

        let mut changed = false;
        if !pts_from_b.is_empty() {
            let splits = insert_conforming_border_splits(pkt_a, edge_a, span_a, &pts_from_b);
            rep_a.t_junction_splits += splits;
            if splits > 0 {
                pkt_a.seal();
                changed = true;
            }
        }
        if !pts_from_a.is_empty() {
            let splits = insert_conforming_border_splits(pkt_b, edge_b, span_b, &pts_from_a);
            rep_b.t_junction_splits += splits;
            if splits > 0 {
                pkt_b.seal();
                changed = true;
            }
        }

        let self_pts_a = collect_neighbor_border_uy(cols_a, pkt_a, cols_a, edge_b);
        if !self_pts_a.is_empty() {
            let extra = insert_conforming_border_splits(pkt_a, edge_a, span_a, &self_pts_a);
            rep_a.t_junction_splits += extra;
            if extra > 0 {
                pkt_a.seal();
                changed = true;
            }
        }
        let self_pts_b = collect_neighbor_border_uy(cols_b, pkt_b, cols_b, edge_a);
        if !self_pts_b.is_empty() {
            let extra = insert_conforming_border_splits(pkt_b, edge_b, span_b, &self_pts_b);
            rep_b.t_junction_splits += extra;
            if extra > 0 {
                pkt_b.seal();
                changed = true;
            }
        }

        if !changed {
            break;
        }
    }

    (rep_a, rep_b)
}

/// Independently audit the shared border seam between two adjacent tiles for vertical cracks,
/// cross-tile T-junctions, duplicate overlapping faces, degenerate triangles, and non-finite coords.
pub fn audit_tile_seam_cracks(
    pkt_a: &MeshPacket,
    cols_a: &ColumnTile,
    pkt_b: &MeshPacket,
    cols_b: &ColumnTile,
    edge_a: TileEdge,
) -> SeamAuditReport {
    let mut audit = SeamAuditReport::default();
    let edge_b = edge_a.opposite();

    for pkt in [pkt_a, pkt_b] {
        for p in &pkt.positions {
            if !p.iter().all(|c| c.is_finite()) {
                audit.non_finite_vertices += 1;
            }
        }
        for tri in pkt.indices.chunks_exact(3) {
            let p0 = pkt.positions[tri[0] as usize];
            let p1 = pkt.positions[tri[1] as usize];
            let p2 = pkt.positions[tri[2] as usize];
            if compute_cw_geometric_normal(p0, p1, p2).is_none() {
                audit.degenerate_border_triangles += 1;
            }
        }
        audit.duplicate_face_count += count_duplicate_overlapping_faces(pkt);
    }

    let span_a = (cols_a.tile_cells as f32) * cols_a.cell_size_m;
    let span_b = (cols_b.tile_cells as f32) * cols_b.cell_size_m;

    // 1. Check cross-tile T-junctions in both directions.
    let pts_b_in_a = collect_neighbor_border_uy(cols_a, pkt_b, cols_b, edge_a);
    let pts_a_in_b = collect_neighbor_border_uy(cols_b, pkt_a, cols_a, edge_b);
    audit.t_junction_count += count_border_t_junctions(pkt_a, edge_a, span_a, &pts_b_in_a);
    audit.t_junction_count += count_border_t_junctions(pkt_b, edge_b, span_b, &pts_a_in_b);

    // 2. Check vertical height sealing symmetrically in BOTH directions along the shared seam at
    //    dense `min_cs / 2` samples (down to `0.03125 m` so every `0.0625 m` sub-voxel is tested).
    let sample_step = cols_a.cell_size_m.min(cols_b.cell_size_m).min(0.25) * 0.5;
    let sample_step = sample_step.max(0.03125);
    let samples = ((span_a / sample_step).floor() as usize).max(1);
    let b_axis = edge_a.border_axis();
    let u_axis = edge_a.edge_axis();
    let border_a = edge_a.border_coord(span_a);
    let border_b = edge_b.border_coord(span_b);
    let inward_a = edge_a.inward_sign() * 1e-4;
    let inward_b = edge_b.inward_sign() * 1e-4;

    let walls_a = collect_border_wall_rects(pkt_a, b_axis, u_axis, border_a);
    let walls_b = collect_border_wall_rects(pkt_b, b_axis, u_axis, border_b);

    let (ax0, az0) = cols_a.origin_q().unwrap_or((Q::ZERO, Q::ZERO));
    let (bx0, bz0) = cols_b.origin_q().unwrap_or((Q::ZERO, Q::ZERO));
    let u_shift = match edge_a {
        TileEdge::West | TileEdge::East => (az0.to_meters() - bz0.to_meters()) as f32,
        TileEdge::North | TileEdge::South => (ax0.to_meters() - bx0.to_meters()) as f32,
    };

    for s in 0..samples {
        let u_a = (s as f32 + 0.5) * sample_step;
        if u_a <= 1e-3 || u_a >= span_a - 1e-3 {
            continue;
        }
        let u_b = u_a + u_shift;
        if u_b <= 1e-3 || u_b >= span_b - 1e-3 {
            continue;
        }

        let tops_a = raycast_seam_tops(pkt_a, b_axis, u_axis, border_a + inward_a, u_a);
        let tops_b = raycast_seam_tops(pkt_b, b_axis, u_axis, border_b + inward_b, u_b);

        for &ya in &tops_a {
            let nearest_b = tops_b
                .iter()
                .copied()
                .min_by(|x, y| (x - ya).abs().total_cmp(&(y - ya).abs()));
            if let Some(yb) = nearest_b {
                let gap = (ya - yb).abs();
                if gap <= 1e-2 {
                    continue;
                }
                let (lo, hi) = (ya.min(yb), ya.max(yb));
                let sealed = if ya > yb {
                    interval_covered_by_walls(u_a, lo, hi, &walls_a)
                } else {
                    interval_covered_by_walls(u_b, lo, hi, &walls_b)
                };
                if !sealed {
                    audit.vertical_crack_count += 1;
                    audit.max_unsealed_gap_m = audit.max_unsealed_gap_m.max(gap);
                }
            }
        }

        for &yb in &tops_b {
            let nearest_a = tops_a
                .iter()
                .copied()
                .min_by(|x, y| (x - yb).abs().total_cmp(&(y - yb).abs()));
            if let Some(ya) = nearest_a {
                let gap = (yb - ya).abs();
                if gap <= 1e-2 {
                    continue;
                }
                let (lo, hi) = (ya.min(yb), ya.max(yb));
                let sealed = if yb > ya {
                    interval_covered_by_walls(u_b, lo, hi, &walls_b)
                } else {
                    interval_covered_by_walls(u_a, lo, hi, &walls_a)
                };
                if !sealed {
                    audit.vertical_crack_count += 1;
                    audit.max_unsealed_gap_m = audit.max_unsealed_gap_m.max(gap);
                }
            }
        }
    }

    audit
}

/// Count exact duplicate or coplanar overlapping same-facing triangles inside `packet` using
/// spatial-hashed coplanar plane bucketing and exact 2D Sutherland-Hodgman polygon intersection.
/// A clean watertight mesh returns `0`.
pub fn count_duplicate_overlapping_faces(packet: &MeshPacket) -> usize {
    if packet.indices.len() < 6 {
        return 0;
    }

    struct CoplanarTri {
        v: [[f32; 2]; 3],
        min_u: f32,
        max_u: f32,
        min_v: f32,
        max_v: f32,
    }

    let mut planes: HashMap<(i32, i32, i32, i64), Vec<CoplanarTri>> = HashMap::new();

    for tri in packet.indices.chunks_exact(3) {
        let p0 = packet.positions[tri[0] as usize];
        let p1 = packet.positions[tri[1] as usize];
        let p2 = packet.positions[tri[2] as usize];
        let Some(n) = compute_cw_geometric_normal(p0, p1, p2) else {
            continue;
        };
        let nq = (
            (n[0] * 100.0).round() as i32,
            (n[1] * 100.0).round() as i32,
            (n[2] * 100.0).round() as i32,
        );
        let plane_d = dot3(n, p0);
        let dq = (f64::from(plane_d) * 2_000.0).round() as i64;

        let (a0, a1) = projection_axes_for_normal(n);
        let mut pts2 = [[p0[a0], p0[a1]], [p1[a0], p1[a1]], [p2[a0], p2[a1]]];
        // Ensure CCW 2D winding for half-plane clipping.
        let area2 = (pts2[1][0] - pts2[0][0]) * (pts2[2][1] - pts2[0][1])
            - (pts2[1][1] - pts2[0][1]) * (pts2[2][0] - pts2[0][0]);
        if area2.abs() <= 1e-8 {
            continue;
        }
        if area2 < 0.0 {
            pts2.swap(1, 2);
        }
        let min_u = pts2[0][0].min(pts2[1][0]).min(pts2[2][0]);
        let max_u = pts2[0][0].max(pts2[1][0]).max(pts2[2][0]);
        let min_v = pts2[0][1].min(pts2[1][1]).min(pts2[2][1]);
        let max_v = pts2[0][1].max(pts2[1][1]).max(pts2[2][1]);

        planes
            .entry((nq.0, nq.1, nq.2, dq))
            .or_default()
            .push(CoplanarTri {
                v: pts2,
                min_u,
                max_u,
                min_v,
                max_v,
            });
    }

    let mut overlaps = 0usize;
    let mut seen_pairs: HashMap<(usize, usize), ()> = HashMap::new();

    for bucket in planes.values() {
        if bucket.len() < 2 {
            continue;
        }
        if bucket.len() <= 24 {
            for i in 0..bucket.len() {
                let a = &bucket[i];
                for b in &bucket[(i + 1)..] {
                    if a.max_u <= b.min_u + 1e-4
                        || b.max_u <= a.min_u + 1e-4
                        || a.max_v <= b.min_v + 1e-4
                        || b.max_v <= a.min_v + 1e-4
                    {
                        continue;
                    }
                    if tri_2d_intersection_area(a.v, b.v) > 1e-6 {
                        overlaps += 1;
                    }
                }
            }
            continue;
        }

        // Spatial 2D grid hash inside large coplanar plateaus for O(N) performance.
        let mut grid: HashMap<(i32, i32), Vec<usize>> = HashMap::with_capacity(bucket.len());
        for (idx, t) in bucket.iter().enumerate() {
            let gx0 = t.min_u.floor() as i32;
            let gx1 = t.max_u.floor() as i32;
            let gy0 = t.min_v.floor() as i32;
            let gy1 = t.max_v.floor() as i32;
            for gx in gx0..=gx1 {
                for gy in gy0..=gy1 {
                    grid.entry((gx, gy)).or_default().push(idx);
                }
            }
        }
        seen_pairs.clear();
        for ids in grid.values() {
            if ids.len() < 2 {
                continue;
            }
            for ia in 0..ids.len() {
                let i = ids[ia];
                let a = &bucket[i];
                for &j in &ids[(ia + 1)..] {
                    let pair = if i < j { (i, j) } else { (j, i) };
                    if seen_pairs.contains_key(&pair) {
                        continue;
                    }
                    let b = &bucket[j];
                    if a.max_u <= b.min_u + 1e-4
                        || b.max_u <= a.min_u + 1e-4
                        || a.max_v <= b.min_v + 1e-4
                        || b.max_v <= a.min_v + 1e-4
                    {
                        continue;
                    }
                    seen_pairs.insert(pair, ());
                    if tri_2d_intersection_area(a.v, b.v) > 1e-6 {
                        overlaps += 1;
                    }
                }
            }
        }
    }

    overlaps
}

/// Subtract already-covered `(u0, u1, y0, y1)` rectangles on `border_coord` from target `(tu0, tu1, ty0, ty1)`.
fn subtract_border_rects_f32(
    target: (f32, f32, f32, f32),
    cuts: &[(f32, f32, f32, f32)],
) -> Vec<(f32, f32, f32, f32)> {
    let (tu0, tu1, ty0, ty1) = target;
    if cuts.is_empty() {
        return vec![target];
    }

    // Collect distinct sorted U breakpoints within `[tu0, tu1]`.
    let mut u_breaks = vec![tu0, tu1];
    for &(cu0, cu1, _, _) in cuts {
        if cu0 > tu0 + 1e-4 && cu0 < tu1 - 1e-4 {
            u_breaks.push(cu0);
        }
        if cu1 > tu0 + 1e-4 && cu1 < tu1 - 1e-4 {
            u_breaks.push(cu1);
        }
    }
    u_breaks.sort_by(|a, b| a.total_cmp(b));
    u_breaks.dedup_by(|a, b| (*a - *b).abs() <= 1e-4);

    let mut out = Vec::new();
    for seg in u_breaks.windows(2) {
        let su0 = seg[0];
        let su1 = seg[1];
        if su1 - su0 <= 1e-4 {
            continue;
        }
        let u_mid = 0.5 * (su0 + su1);
        let y_cuts: Vec<(f32, f32)> = cuts
            .iter()
            .filter(|&&(cu0, cu1, _, _)| u_mid >= cu0 - 1e-4 && u_mid <= cu1 + 1e-4)
            .map(|&(_, _, cy0, cy1)| (cy0, cy1))
            .collect();
        for (ry0, ry1) in subtract_intervals_f32((ty0, ty1), &y_cuts) {
            if ry1 - ry0 > 1e-4 {
                out.push((su0, su1, ry0, ry1));
            }
        }
    }
    out
}

/// Collect unique `(u_target_local, y)` vertices lying on `neighbor`'s mating border plane
/// `side.opposite()`, mapped into `target_columns`'s local `u` coordinate space.
fn collect_neighbor_border_uy(
    target_columns: &ColumnTile,
    neighbor_packet: &MeshPacket,
    neighbor_columns: &ColumnTile,
    side: TileEdge,
) -> Vec<[f32; 2]> {
    let opp = side.opposite();
    let b_axis = opp.border_axis();
    let u_axis = opp.edge_axis();
    let nbr_span = (neighbor_columns.tile_cells as f32) * neighbor_columns.cell_size_m;
    let nbr_border = opp.border_coord(nbr_span);
    let tgt_span = (target_columns.tile_cells as f32) * target_columns.cell_size_m;

    let (tx0, tz0) = target_columns.origin_q().unwrap_or((Q::ZERO, Q::ZERO));
    let (nx0, nz0) = neighbor_columns.origin_q().unwrap_or((Q::ZERO, Q::ZERO));
    let u_offset = match side {
        TileEdge::West | TileEdge::East => (nz0.to_meters() - tz0.to_meters()) as f32,
        TileEdge::North | TileEdge::South => (nx0.to_meters() - tx0.to_meters()) as f32,
    };

    let mut unique: std::collections::BTreeMap<(i64, i64), [f32; 2]> =
        std::collections::BTreeMap::new();
    for p in &neighbor_packet.positions {
        if (p[b_axis] - nbr_border).abs() <= BORDER_EPS {
            let u_tgt = p[u_axis] + u_offset;
            if u_tgt >= -BORDER_EPS && u_tgt <= tgt_span + BORDER_EPS {
                let key = (
                    (f64::from(u_tgt) * 10_000.0).round() as i64,
                    (f64::from(p[1]) * 10_000.0).round() as i64,
                );
                unique.entry(key).or_insert([u_tgt, p[1]]);
            }
        }
    }
    unique.into_values().collect()
}

/// Insert exact conforming splits on border-plane edges of `target` wherever a neighbor vertex
/// `(u, y)` lies strictly inside a border edge. Preserves `collider_tris`, normals, and CW winding.
fn insert_conforming_border_splits(
    target: &mut MeshPacket,
    side: TileEdge,
    tile_span: f32,
    nbr_uy: &[[f32; 2]],
) -> usize {
    let b_axis = side.border_axis();
    let u_axis = side.edge_axis();
    let border_coord = side.border_coord(tile_span);

    let mut tris: Vec<[FullVertex; 3]> = Vec::with_capacity(target.indices.len() / 3 + nbr_uy.len());
    for tri_idx in target.indices.chunks_exact(3) {
        tris.push([
            FullVertex::from_packet(target, tri_idx[0] as usize),
            FullVertex::from_packet(target, tri_idx[1] as usize),
            FullVertex::from_packet(target, tri_idx[2] as usize),
        ]);
    }

    let mut total_splits = 0usize;
    let mut edge_hits: Vec<(f32, [f32; 2])> = Vec::new();
    for _pass in 0..16 {
        let mut splits_pass = 0usize;
        let mut next_tris = Vec::with_capacity(tris.len() + 64);

        for tri in tris {
            let mut chosen_edge: Option<(usize, Vec<(f32, [f32; 2])>)> = None;
            for edge_i in 0..3 {
                let va = tri[edge_i];
                let vb = tri[(edge_i + 1) % 3];
                if (va.pos[b_axis] - border_coord).abs() > BORDER_EPS
                    || (vb.pos[b_axis] - border_coord).abs() > BORDER_EPS
                {
                    continue;
                }
                let a2 = [va.pos[u_axis], va.pos[1]];
                let b2 = [vb.pos[u_axis], vb.pos[1]];
                edge_hits.clear();
                for &pt in nbr_uy {
                    if let Some(t) = point_on_segment_2d(pt, a2, b2, 2e-4) {
                        edge_hits.push((t, pt));
                    }
                }
                if !edge_hits.is_empty() {
                    edge_hits.sort_by(|x, y| x.0.total_cmp(&y.0));
                    edge_hits.dedup_by(|x, y| {
                        let du = x.1[0] - y.1[0];
                        let dy = x.1[1] - y.1[1];
                        (x.0 - y.0).abs() <= 1e-4 || (du * du + dy * dy) <= 4e-8
                    });
                    let take = match &chosen_edge {
                        None => true,
                        Some((_, prev)) => edge_hits.len() > prev.len(),
                    };
                    if take {
                        chosen_edge = Some((edge_i, edge_hits.clone()));
                    }
                }
            }

            if let Some((e, pts)) = chosen_edge {
                let i0 = e;
                let i1 = (e + 1) % 3;
                let i2 = (e + 2) % 3;
                let mut chain: Vec<FullVertex> = Vec::with_capacity(pts.len() + 2);
                chain.push(tri[i0]);
                for (t, exact_uy) in pts {
                    let mut mid = FullVertex::lerp(tri[i0], tri[i1], t);
                    mid.pos[b_axis] = border_coord;
                    mid.pos[u_axis] = exact_uy[0];
                    mid.pos[1] = exact_uy[1];
                    // Preserve exact flat face normal of the parent triangle.
                    mid.norm = tri[i0].norm;
                    // Only keep split points that form a valid non-degenerate sub-triangle with
                    // the previous accepted vertex and `tri[i2]`.
                    let prev = *chain.last().unwrap();
                    if compute_cw_geometric_normal(prev.pos, mid.pos, tri[i2].pos).is_some()
                        && compute_cw_geometric_normal(mid.pos, tri[i1].pos, tri[i2].pos).is_some()
                    {
                        chain.push(mid);
                    }
                }
                chain.push(tri[i1]);

                if chain.len() >= 3 {
                    let mut sub_tris: Vec<[FullVertex; 3]> = Vec::with_capacity(chain.len() - 1);
                    let mut all_valid = true;
                    for seg in chain.windows(2) {
                        let sub = [seg[0], seg[1], tri[i2]];
                        if compute_cw_geometric_normal(sub[0].pos, sub[1].pos, sub[2].pos).is_some()
                        {
                            sub_tris.push(sub);
                        } else {
                            all_valid = false;
                            break;
                        }
                    }
                    if all_valid && sub_tris.len() >= 2 {
                        splits_pass += sub_tris.len() - 1;
                        total_splits += sub_tris.len() - 1;
                        next_tris.extend(sub_tris);
                        continue;
                    }
                }
            }
            next_tris.push(tri);
        }

        tris = next_tris;
        if splits_pass == 0 {
            break;
        }
    }

    if total_splits == 0 {
        return 0;
    }

    let vcount = tris.len() * 3;
    let mut positions = Vec::with_capacity(vcount);
    let mut normals = Vec::with_capacity(vcount);
    let mut uvs = Vec::with_capacity(vcount);
    let mut colors = Vec::with_capacity(vcount);
    let mut custom0 = Vec::with_capacity(vcount);
    let mut custom1 = Vec::with_capacity(vcount);
    let mut indices = Vec::with_capacity(vcount);

    for tri in tris {
        let base = positions.len() as u32;
        for v in tri {
            let (c0, c1) = ensure_canonical_channels(v.custom0, v.custom1);
            positions.push(v.pos);
            normals.push(v.norm);
            uvs.push(v.uv);
            colors.push(v.color);
            custom0.push(c0);
            custom1.push(c1);
        }
        indices.push(base);
        indices.push(base + 1);
        indices.push(base + 2);
    }

    target.positions = positions;
    target.normals = normals;
    target.uvs = uvs;
    target.colors = colors;
    target.custom0 = custom0;
    target.custom1 = custom1;
    target.indices = indices;
    total_splits
}

fn count_border_t_junctions(
    pkt: &MeshPacket,
    side: TileEdge,
    tile_span: f32,
    nbr_uy: &[[f32; 2]],
) -> usize {
    let b_axis = side.border_axis();
    let u_axis = side.edge_axis();
    let border_coord = side.border_coord(tile_span);
    let mut count = 0usize;

    for tri in pkt.indices.chunks_exact(3) {
        let pts = [
            pkt.positions[tri[0] as usize],
            pkt.positions[tri[1] as usize],
            pkt.positions[tri[2] as usize],
        ];
        for e in 0..3 {
            let va = pts[e];
            let vb = pts[(e + 1) % 3];
            if (va[b_axis] - border_coord).abs() > BORDER_EPS
                || (vb[b_axis] - border_coord).abs() > BORDER_EPS
            {
                continue;
            }
            let a2 = [va[u_axis], va[1]];
            let b2 = [vb[u_axis], vb[1]];
            for &pt in nbr_uy {
                if point_on_segment_2d(pt, a2, b2, 2e-4).is_some() {
                    count += 1;
                }
            }
        }
    }
    count
}

#[inline]
fn point_on_segment_2d(p: [f32; 2], a: [f32; 2], b: [f32; 2], tol: f32) -> Option<f32> {
    let ab = [b[0] - a[0], b[1] - a[1]];
    let len_sq = ab[0] * ab[0] + ab[1] * ab[1];
    if len_sq <= 1e-8 {
        return None;
    }
    let ap = [p[0] - a[0], p[1] - a[1]];
    let t = (ap[0] * ab[0] + ap[1] * ab[1]) / len_sq;
    let margin = (tol / len_sq.sqrt()).clamp(1e-4, 0.05);
    if t <= margin || t >= 1.0 - margin {
        return None;
    }
    let dx = p[0] - (a[0] + ab[0] * t);
    let dy = p[1] - (a[1] + ab[1] * t);
    if dx * dx + dy * dy <= tol * tol {
        Some(t)
    } else {
        None
    }
}

fn collect_border_wall_rects(
    pkt: &MeshPacket,
    b_axis: usize,
    u_axis: usize,
    border_coord: f32,
) -> Vec<(f32, f32, f32, f32)> {
    let mut rects = Vec::new();
    for tri in pkt.indices.chunks_exact(3) {
        let p = [
            pkt.positions[tri[0] as usize],
            pkt.positions[tri[1] as usize],
            pkt.positions[tri[2] as usize],
        ];
        if p.iter().all(|v| (v[b_axis] - border_coord).abs() <= 1e-3) {
            let u0 = p[0][u_axis].min(p[1][u_axis]).min(p[2][u_axis]);
            let u1 = p[0][u_axis].max(p[1][u_axis]).max(p[2][u_axis]);
            let y0 = p[0][1].min(p[1][1]).min(p[2][1]);
            let y1 = p[0][1].max(p[1][1]).max(p[2][1]);
            if u1 - u0 > 1e-4 && y1 - y0 > 1e-4 {
                rects.push((u0, u1, y0, y1));
            }
        }
    }
    rects
}

fn interval_covered_by_walls(
    u: f32,
    lo: f32,
    hi: f32,
    walls: &[(f32, f32, f32, f32)],
) -> bool {
    let cuts: Vec<(f32, f32)> = walls
        .iter()
        .filter(|&&(u0, u1, _, _)| u >= u0 - 1e-3 && u <= u1 + 1e-3)
        .map(|&(_, _, y0, y1)| (y0 - 1e-2, y1 + 1e-2))
        .collect();
    subtract_intervals_f32((lo, hi), &cuts).is_empty()
}

fn raycast_seam_tops(
    pkt: &MeshPacket,
    b_axis: usize,
    u_axis: usize,
    b_sample: f32,
    u_sample: f32,
) -> Vec<f32> {
    let mut hits = Vec::new();
    let (sx, sz) = if b_axis == 0 {
        (b_sample, u_sample)
    } else {
        (u_sample, b_sample)
    };
    let _ = u_axis;

    for tri in pkt.indices.chunks_exact(3) {
        let a = pkt.positions[tri[0] as usize];
        let b = pkt.positions[tri[1] as usize];
        let c = pkt.positions[tri[2] as usize];
        let v0x = b[0] - a[0];
        let v0z = b[2] - a[2];
        let v1x = c[0] - a[0];
        let v1z = c[2] - a[2];
        let denom = v0x * v1z - v1x * v0z;
        if denom.abs() <= 1e-8 {
            continue;
        }
        let px = sx - a[0];
        let pz = sz - a[2];
        let u = (px * v1z - v1x * pz) / denom;
        let v = (v0x * pz - px * v0z) / denom;
        let w = 1.0 - u - v;
        if u >= -1e-5 && v >= -1e-5 && w >= -1e-5 {
            if let Some(n) = compute_cw_geometric_normal(a, b, c) {
                if n[1] > 0.05 {
                    let y = w * a[1] + u * b[1] + v * c[1];
                    hits.push(y);
                }
            }
        }
    }
    hits.sort_by(|a, b| a.total_cmp(b));
    hits.dedup_by(|a, b| (*a - *b).abs() <= 1e-3);
    hits
}

/// Subtract a list of already-covered `[a, b]` vertical intervals from `[lo, hi]`.
fn subtract_intervals_f32(target: (f32, f32), cuts: &[(f32, f32)]) -> Vec<(f32, f32)> {
    let mut rem = vec![target];
    for &(c_lo, c_hi) in cuts {
        let mut next = Vec::with_capacity(rem.len() + 1);
        for (a, b) in rem {
            if c_hi <= a + 1e-4 || c_lo >= b - 1e-4 {
                next.push((a, b));
            } else {
                if a + 1e-4 < c_lo {
                    next.push((a, c_lo));
                }
                if c_hi + 1e-4 < b {
                    next.push((c_hi, b));
                }
            }
        }
        rem = next;
        if rem.is_empty() {
            break;
        }
    }
    rem
}

fn skirt_material_rgb(material: ReliefMaterialId, normal: [f32; 3]) -> [f32; 3] {
    let base = match material {
        ReliefMaterialId::LIMESTONE => [0.56, 0.54, 0.49],
        ReliefMaterialId::BASALT => [0.28, 0.30, 0.33],
        ReliefMaterialId::GRANITE => [0.50, 0.50, 0.53],
        ReliefMaterialId::SANDSTONE => [0.66, 0.54, 0.38],
        ReliefMaterialId::GRASS_MEADOW | ReliefMaterialId::FOREST_DUFF => [0.50, 0.48, 0.43],
        ReliefMaterialId::BRIDGE_MASONRY | ReliefMaterialId::RETAINING_MASONRY => [0.55, 0.53, 0.49],
        ReliefMaterialId::WATER_CHANNEL_STONE => [0.37, 0.41, 0.44],
        _ => [0.50, 0.49, 0.46],
    };
    let shade = if normal[0].abs() > 0.5 { 0.91 } else { 0.96 };
    [base[0] * shade, base[1] * shade, base[2] * shade]
}

// ---------------------------------------------------------------------------
// WP-070-O Border Locking, Bidirectional Sealing & Exact Overlap Helpers
// ---------------------------------------------------------------------------

#[inline]
fn ensure_canonical_channels(custom0: [f32; 4], custom1: [f32; 4]) -> ([f32; 4], [f32; 4]) {
    if validate_packed_channels(custom0, custom1).is_ok() {
        (custom0, custom1)
    } else {
        canonicalize_packed_channels(custom0, custom1).as_tuple()
    }
}

/// Seal any sub-cell vertical exposures (`coarse \ fine_post_clamp`) on a strictly coarser tile's
/// mating border edge when coarse single-point neighbor culling omitted part of a stepped wall.
fn seal_coarse_side_exposed_border(
    coarse_pkt: &mut MeshPacket,
    coarse_cols: &ColumnTile,
    fine_cols: &ColumnTile,
    coarse_edge: TileEdge,
) -> usize {
    if coarse_pkt.indices.is_empty() || coarse_cols.tile_cells == 0 || fine_cols.tile_cells == 0 {
        return 0;
    }
    let fine_edge = coarse_edge.opposite();
    let fine_n = fine_cols.tile_cells as usize;
    let fine_cs = fine_cols.cell_size_m;
    let coarse_cs = coarse_cols.cell_size_m;
    let coarse_span = (coarse_cols.tile_cells as f32) * coarse_cs;
    let border_coord = coarse_edge.border_coord(coarse_span);
    let b_axis = coarse_edge.border_axis();
    let u_axis = coarse_edge.edge_axis();
    let outward_n = coarse_edge.outward_normal();

    let (cx0, cz0) = coarse_cols.origin_q().unwrap_or((Q::ZERO, Q::ZERO));
    let (fx0, fz0) = fine_cols.origin_q().unwrap_or((Q::ZERO, Q::ZERO));
    let u_offset_fine_to_coarse = match coarse_edge {
        TileEdge::West | TileEdge::East => (fz0.to_meters() - cz0.to_meters()) as f32,
        TileEdge::North | TileEdge::South => (fx0.to_meters() - cx0.to_meters()) as f32,
    };

    let empty = ColumnSpans::new();
    let fine_profile = build_fine_border_profile(fine_cols, fine_edge, &empty);
    let coarse_profile = build_coarse_border_profile(fine_cols, coarse_cols, fine_edge, &empty);
    let snap_tolerance_m = (coarse_cs.max(fine_cs) * 1.25).max(0.25);

    // Collect existing outward wall triangles on `coarse_pkt`'s `coarse_edge`.
    let mut existing_tris_2d: Vec<([f32; 2], [f32; 2], [f32; 2])> = Vec::new();
    for tri in coarse_pkt.indices.chunks_exact(3) {
        let p0 = coarse_pkt.positions[tri[0] as usize];
        let p1 = coarse_pkt.positions[tri[1] as usize];
        let p2 = coarse_pkt.positions[tri[2] as usize];
        if (p0[b_axis] - border_coord).abs() > BORDER_EPS
            || (p1[b_axis] - border_coord).abs() > BORDER_EPS
            || (p2[b_axis] - border_coord).abs() > BORDER_EPS
        {
            continue;
        }
        let n0 = coarse_pkt.normals[tri[0] as usize];
        if dot3(n0, outward_n) <= 0.25 {
            continue;
        }
        existing_tris_2d.push((
            [p0[u_axis], p0[1]],
            [p1[u_axis], p1[1]],
            [p2[u_axis], p2[1]],
        ));
    }

    let mut new_tris: Vec<[FullVertex; 3]> = Vec::new();
    let mut emitted_quads = 0usize;

    for i in 0..fine_n {
        let fine_col = fine_profile[i];
        let coarse_col = coarse_profile[i];
        if coarse_col.is_empty() {
            continue;
        }
        let u0 = ((i as f32) * fine_cs + u_offset_fine_to_coarse).clamp(0.0, coarse_span);
        let u1 = (((i + 1) as f32) * fine_cs + u_offset_fine_to_coarse).clamp(0.0, coarse_span);
        if u1 - u0 <= 1e-4 {
            continue;
        }
        let covered_rects = extract_fully_covered_border_rects(&existing_tris_2d, u0, u1);

        for exp in coarse_col.exposed_face_intervals(fine_col) {
            let mut y_lo = exp.lo_q.to_meters_f32();
            let y_hi = exp.hi_q.to_meters_f32();

            // If the fine side's top below this exposed coarse interval was cleanly clamped up to
            // `y_hi` during `stitch_lod_border`, no vertical gap remains here.
            if let Some(clamped_up) = resolve_coarse_target_y(
                y_lo,
                [0.0, 1.0, 0.0],
                fine_col,
                coarse_col,
                snap_tolerance_m,
            ) {
                if clamped_up > y_lo {
                    y_lo = clamped_up.min(y_hi);
                }
            }
            if y_hi - y_lo <= 1e-4 {
                continue;
            }
            for (ru0, ru1, ry0, ry1) in
                subtract_border_rects_f32((u0, u1, y_lo, y_hi), &covered_rects)
            {
                if ru1 - ru0 <= 1e-4 || ry1 - ry0 <= 1e-4 {
                    continue;
                }
                append_border_skirt_strip(
                    &mut new_tris,
                    coarse_edge,
                    border_coord,
                    ru0,
                    ru1,
                    ry0,
                    ry1,
                    exp.material,
                );
                emitted_quads += 1;
            }
        }
    }

    if new_tris.is_empty() {
        return 0;
    }
    for tri in new_tris {
        let base = coarse_pkt.positions.len() as u32;
        for v in tri {
            let (c0, c1) = ensure_canonical_channels(v.custom0, v.custom1);
            coarse_pkt.positions.push(v.pos);
            coarse_pkt.normals.push(v.norm);
            coarse_pkt.uvs.push(v.uv);
            coarse_pkt.colors.push(v.color);
            coarse_pkt.custom0.push(c0);
            coarse_pkt.custom1.push(c1);
        }
        coarse_pkt.indices.push(base);
        coarse_pkt.indices.push(base + 1);
        coarse_pkt.indices.push(base + 2);
    }
    coarse_pkt.seal();
    emitted_quads
}

/// Inspect border-touching top triangles adjacent to `u_split` on `side_sign` (`-1` left, `+1` right)
/// to find the exact inward hinge coordinate `b` where the border ramp meets flat elevation `y_f`.
#[allow(clippy::too_many_arguments)]
fn find_actual_border_hinge_b(
    tris: &[[FullVertex; 3]],
    b_axis: usize,
    u_axis: usize,
    border_coord: f32,
    inward: f32,
    u_split: f32,
    u_side_sign: f32,
    y_f: f32,
    fallback_hinge: f32,
) -> f32 {
    let mut best_b: Option<f32> = None;
    let mut best_dist = f32::INFINITY;

    for t in tris {
        if t[0].norm[1] <= 0.25 {
            continue;
        }
        let u_mid = (t[0].pos[u_axis] + t[1].pos[u_axis] + t[2].pos[u_axis]) / 3.0;
        if (u_mid - u_split) * u_side_sign <= 0.0 {
            continue;
        }
        let touches_split = t
            .iter()
            .any(|v| (v.pos[u_axis] - u_split).abs() <= BORDER_EPS * 4.0);
        let touches_border = t
            .iter()
            .any(|v| (v.pos[b_axis] - border_coord).abs() <= BORDER_EPS);
        if !touches_split || !touches_border {
            continue;
        }
        for v in t {
            let d_inward = (v.pos[b_axis] - border_coord) * inward;
            if d_inward > 1e-4
                && (v.pos[u_axis] - u_split).abs() <= BORDER_EPS * 4.0
                && (v.pos[1] - y_f).abs() <= 0.05
                && d_inward < best_dist
            {
                best_dist = d_inward;
                best_b = Some(v.pos[b_axis]);
            }
        }
    }

    best_b.unwrap_or(fallback_hinge)
}

/// Extract rectangular `(u0, u1, y0, y1)` strips inside `[cu0, cu1]` that are genuinely covered
/// (`>= 98%` area) by `wall_tris` so a lone right triangle never masks an uncovered half-quad crack.
fn extract_fully_covered_border_rects(
    wall_tris: &[([f32; 2], [f32; 2], [f32; 2])],
    cu0: f32,
    cu1: f32,
) -> Vec<(f32, f32, f32, f32)> {
    if wall_tris.is_empty() {
        return Vec::new();
    }
    let mut u_breaks = vec![cu0, cu1];
    let mut y_breaks = Vec::new();
    let mut relevant: Vec<[[f32; 2]; 3]> = Vec::new();

    for &(a, b, c) in wall_tris {
        let umin = a[0].min(b[0]).min(c[0]);
        let umax = a[0].max(b[0]).max(c[0]);
        if umax <= cu0 + 1e-4 || umin >= cu1 - 1e-4 {
            continue;
        }
        for p in [a, b, c] {
            if p[0] > cu0 + 1e-4 && p[0] < cu1 - 1e-4 {
                u_breaks.push(p[0]);
            }
            y_breaks.push(p[1]);
        }
        let mut pts = [a, b, c];
        let area2 = (pts[1][0] - pts[0][0]) * (pts[2][1] - pts[0][1])
            - (pts[1][1] - pts[0][1]) * (pts[2][0] - pts[0][0]);
        if area2.abs() <= 1e-8 {
            continue;
        }
        if area2 < 0.0 {
            pts.swap(1, 2);
        }
        relevant.push(pts);
    }

    if relevant.is_empty() || y_breaks.len() < 2 {
        return Vec::new();
    }
    u_breaks.sort_by(|a, b| a.total_cmp(b));
    u_breaks.dedup_by(|a, b| (*a - *b).abs() <= 1e-4);
    y_breaks.sort_by(|a, b| a.total_cmp(b));
    y_breaks.dedup_by(|a, b| (*a - *b).abs() <= 1e-4);

    let mut out = Vec::new();
    for uw in u_breaks.windows(2) {
        let su0 = uw[0];
        let su1 = uw[1];
        if su1 - su0 <= 1e-4 {
            continue;
        }
        for yw in y_breaks.windows(2) {
            let sy0 = yw[0];
            let sy1 = yw[1];
            if sy1 - sy0 <= 1e-4 {
                continue;
            }
            let cell_area = (su1 - su0) * (sy1 - sy0);
            let t_a = [[su0, sy0], [su1, sy0], [su1, sy1]];
            let t_b = [[su0, sy0], [su1, sy1], [su0, sy1]];
            let mut covered = 0.0_f32;
            for &tri in &relevant {
                covered += tri_2d_intersection_area(t_a, tri);
                covered += tri_2d_intersection_area(t_b, tri);
                if covered >= cell_area * 0.98 {
                    break;
                }
            }
            if covered >= cell_area * 0.98 {
                out.push((su0, su1, sy0, sy1));
            }
        }
    }
    out
}

fn has_coplanar_overlapping_tri(existing: &[[FullVertex; 3]], cand: &[FullVertex; 3]) -> bool {
    let Some(cn) = compute_cw_geometric_normal(cand[0].pos, cand[1].pos, cand[2].pos) else {
        return true;
    };
    let cd = dot3(cn, cand[0].pos);
    let (a0, a1) = projection_axes_for_normal(cn);
    let mut c2 = [
        [cand[0].pos[a0], cand[0].pos[a1]],
        [cand[1].pos[a0], cand[1].pos[a1]],
        [cand[2].pos[a0], cand[2].pos[a1]],
    ];
    let carea2 =
        (c2[1][0] - c2[0][0]) * (c2[2][1] - c2[0][1]) - (c2[1][1] - c2[0][1]) * (c2[2][0] - c2[0][0]);
    if carea2.abs() <= 1e-8 {
        return true;
    }
    if carea2 < 0.0 {
        c2.swap(1, 2);
    }

    for t in existing {
        let Some(tn) = compute_cw_geometric_normal(t[0].pos, t[1].pos, t[2].pos) else {
            continue;
        };
        if dot3(tn, cn) < 0.98 {
            continue;
        }
        if (dot3(cn, t[0].pos) - cd).abs() > 5e-4 {
            continue;
        }
        let mut t2 = [
            [t[0].pos[a0], t[0].pos[a1]],
            [t[1].pos[a0], t[1].pos[a1]],
            [t[2].pos[a0], t[2].pos[a1]],
        ];
        let tarea2 = (t2[1][0] - t2[0][0]) * (t2[2][1] - t2[0][1])
            - (t2[1][1] - t2[0][1]) * (t2[2][0] - t2[0][0]);
        if tarea2.abs() <= 1e-8 {
            continue;
        }
        if tarea2 < 0.0 {
            t2.swap(1, 2);
        }
        if tri_2d_intersection_area(c2, t2) > 1e-6 {
            return true;
        }
    }
    false
}

fn prune_duplicate_tris(tris: &mut Vec<[FullVertex; 3]>) {
    let mut seen: BTreeMap<([(i64, i64, i64); 3], (i32, i32, i32)), ()> = BTreeMap::new();
    tris.retain(|t| {
        let Some(n) = compute_cw_geometric_normal(t[0].pos, t[1].pos, t[2].pos) else {
            return false;
        };
        let qv = |p: [f32; 3]| -> (i64, i64, i64) {
            (
                (f64::from(p[0]) * 10_000.0).round() as i64,
                (f64::from(p[1]) * 10_000.0).round() as i64,
                (f64::from(p[2]) * 10_000.0).round() as i64,
            )
        };
        let mut verts = [qv(t[0].pos), qv(t[1].pos), qv(t[2].pos)];
        verts.sort_unstable();
        let nq = (
            (n[0] * 100.0).round() as i32,
            (n[1] * 100.0).round() as i32,
            (n[2] * 100.0).round() as i32,
        );
        seen.insert((verts, nq), ()).is_none()
    });
}

#[inline]
fn projection_axes_for_normal(n: [f32; 3]) -> (usize, usize) {
    let ax = n[0].abs();
    let ay = n[1].abs();
    let az = n[2].abs();
    if ay >= ax && ay >= az {
        (0, 2)
    } else if ax >= az {
        (2, 1)
    } else {
        (0, 1)
    }
}

/// Exact 2D convex triangle-triangle intersection area via Sutherland-Hodgman half-plane clipping.
/// Both `a` and `b` MUST be wound CCW in 2D.
fn tri_2d_intersection_area(a: [[f32; 2]; 3], b: [[f32; 2]; 3]) -> f32 {
    let mut poly: Vec<[f32; 2]> = vec![a[0], a[1], a[2]];
    for i in 0..3 {
        let e0 = b[i];
        let e1 = b[(i + 1) % 3];
        let ex = e1[0] - e0[0];
        let ey = e1[1] - e0[1];
        let eval = |p: [f32; 2]| -> f32 { ex * (p[1] - e0[1]) - ey * (p[0] - e0[0]) };

        let mut next: Vec<[f32; 2]> = Vec::with_capacity(poly.len() + 1);
        let n = poly.len();
        for j in 0..n {
            let cur = poly[j];
            let nxt = poly[(j + 1) % n];
            let dc = eval(cur);
            let dn = eval(nxt);
            let cin = dc >= -1e-7;
            let nin = dn >= -1e-7;
            if cin {
                next.push(cur);
            }
            if cin != nin {
                let denom = dc - dn;
                if denom.abs() > 1e-12 {
                    let t = (dc / denom).clamp(0.0, 1.0);
                    next.push([cur[0] + (nxt[0] - cur[0]) * t, cur[1] + (nxt[1] - cur[1]) * t]);
                }
            }
        }
        poly = next;
        if poly.len() < 3 {
            return 0.0;
        }
    }
    let mut sum = 0.0_f32;
    for i in 0..poly.len() {
        let p = poly[i];
        let q = poly[(i + 1) % poly.len()];
        sum += p[0] * q[1] - q[0] * p[1];
    }
    0.5 * sum.abs()
}
