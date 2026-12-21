//! Cross-LOD tile border stitcher and transition skirt generator (`WP-050-J`).
//!
//! Eliminates T-junction cracks and silhouette gaps between adjacent tiles at different LOD
//! cell resolutions (`0.5 m <-> 1 m`, `1 m <-> 2 m`, `2 m <-> 4 m`) by:
//! 1. Isolating only the outermost 1-cell border band on the requested [`TileEdge`] via exact
//!    polygon clipping so interior vertices and walk heights remain bit-for-bit unaltered.
//! 2. Subdividing border-touching triangles along every elevation/span transition of the coarser
//!    neighbor to eliminate T-junctions across greedy-merged strips.
//! 3. Clamping border-plane visual vertices cleanly onto the matching coarse span layer (preserving
//!    multi-span vertical openings for natural arches, bridges, and overhangs).
//! 4. Closing perpendicular step transitions and emitting visual-only transition/skirt quads on
//!    any residual cliff exposure (`fine \ coarse`) without EVER mutating `collider_tris` or
//!    introducing collision snagging lips.
//! 5. Re-sealing [`MeshPacket::digest`] deterministically.

use serde::{Deserialize, Serialize};

use super::mesher::{default_surface_material_sample, pack_surface_material_channels};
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
        Self {
            pos: lerp3(a.pos, b.pos),
            norm,
            uv: lerp2(a.uv, b.uv),
            color: lerp4(a.color, b.color),
            custom0: lerp4(a.custom0, b.custom0),
            custom1: lerp4(a.custom1, b.custom1),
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
    // without distorting genuine sheer multi-meter cliffs or collapsing arch/bridge openings.
    let snap_tolerance_m = (coarse_cs.max(fine_cs) * 1.25).max(1.0);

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
                        let cell_i = if is_perp_riser {
                            let boundary_idx = (u_mid / fine_cs).round() as isize;
                            let front_dir = if orig_norm[u_axis] > 0.0 { 0isize } else { -1isize };
                            let back_dir = if orig_norm[u_axis] > 0.0 { -1isize } else { 0isize };
                            let chosen = if v.pos[1] >= y_tri_mid {
                                boundary_idx + back_dir
                            } else {
                                boundary_idx + front_dir
                            };
                            chosen.clamp(0, (fine_n as isize) - 1) as usize
                        } else {
                            ((u_mid / fine_cs).floor() as isize).clamp(0, (fine_n as isize) - 1)
                                as usize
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

    // Record vertical wall intervals already present directly on `border_coord` per fine cell
    // so Step 4 never emits duplicate coplanar border quads.
    let mut existing_border_walls: Vec<Vec<(f32, f32)>> = vec![Vec::new(); fine_n];
    for t in &out_tris {
        let on_border = t
            .iter()
            .all(|v| (v.pos[b_axis] - border_coord).abs() <= BORDER_EPS);
        if !on_border {
            continue;
        }
        let u_min = t[0].pos[u_axis].min(t[1].pos[u_axis]).min(t[2].pos[u_axis]);
        let u_max = t[0].pos[u_axis].max(t[1].pos[u_axis]).max(t[2].pos[u_axis]);
        let y_min = t[0].pos[1].min(t[1].pos[1]).min(t[2].pos[1]);
        let y_max = t[0].pos[1].max(t[1].pos[1]).max(t[2].pos[1]);
        if y_max - y_min <= 1e-4 || u_max - u_min <= 1e-4 {
            continue;
        }
        let i0 = ((u_min / fine_cs).floor() as isize).clamp(0, (fine_n as isize) - 1) as usize;
        let i1 = (((u_max - 1e-4) / fine_cs).floor() as isize).clamp(0, (fine_n as isize) - 1)
            as usize;
        for cell_walls in &mut existing_border_walls[i0..=i1] {
            cell_walls.push((y_min, y_max));
        }
    }

    // Step 4A: Emit perpendicular step-closure triangles at coarse `u_split` boundaries where a
    // flat fine interior shelf forked to two different coarse heights `y_left != y_right`.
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

            let p_hinge = make_edge_pos(b_axis, u_axis, hinge_coord, y_f, u_split);
            let p_lo = make_edge_pos(b_axis, u_axis, border_coord, y_l.min(y_r), u_split);
            let p_hi = make_edge_pos(b_axis, u_axis, border_coord, y_l.max(y_r), u_split);

            // Outward normal along `u_axis` points toward the lower side.
            let mut desired_n = [0.0f32; 3];
            desired_n[u_axis] = if y_r > y_l { -1.0 } else { 1.0 };

            if let Some(tri) = build_oriented_triangle(
                p_hinge,
                p_hi,
                p_lo,
                desired_n,
                span.material,
                0.86,
            ) {
                out_tris.push(tri);
                report.closure_triangles += 1;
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

            // Subtract any vertical sub-intervals already emitted on `border_coord` by `mesh_tile`.
            let uncovered = subtract_intervals_f32((y_lo, y_hi), &existing_border_walls[i]);
            for (seg_lo, seg_hi) in uncovered {
                if seg_hi - seg_lo <= 1e-4 {
                    continue;
                }
                append_border_skirt_strip(
                    &mut out_tris,
                    side,
                    border_coord,
                    u0,
                    u1,
                    seg_lo,
                    seg_hi,
                    exp.material,
                );
                report.skirt_quads += 1;
            }
        }
    }

    // Rebuild visual vertex/index buffers cleanly while preserving `collider_tris` bit-for-bit!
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
            positions.push(v.pos);
            normals.push(v.norm);
            uvs.push(v.uv);
            colors.push(v.color);
            custom0.push(v.custom0);
            custom1.push(v.custom1);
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
    let sample = default_surface_material_sample(material, normal, std::f32::consts::FRAC_PI_2);
    let (c0, c1) = pack_surface_material_channels(&sample);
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
    let sample = default_surface_material_sample(material, final_n, std::f32::consts::FRAC_PI_2);
    let (c0, c1) = pack_surface_material_channels(&sample);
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
