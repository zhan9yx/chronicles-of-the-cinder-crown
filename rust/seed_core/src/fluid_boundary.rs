//! Near-wall SDF boundary extraction, thin-shell swept collision against
//! tunneling, and mass-conserving violent slosh clamping (`206B`).

use crate::fluid_tiles::{TileBounds, TileKey, TilePlan};
use serde::{Deserialize, Serialize};
use std::collections::BTreeSet;

/// Classification of a tile boundary cell or internal solid boundary.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub enum BoundaryFaceKind {
    SolidWall,
    OverflowWeir,
    FluxInlet,
    FluxOutlet,
    OpenNeighbor,
}

/// Boundary sample for a single grid cell inside a tile.
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct BoundaryCell {
    pub cell: [i32; 3],
    pub sdf_m: f32,
    pub normal: [f32; 3],
    pub face_kind: BoundaryFaceKind,
    pub neighbor_tile: Option<TileKey>,
}

/// Extracted boundary map for a single MPM tile.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct TileBoundaryMap {
    pub tile: TileKey,
    pub interior: TileBounds,
    pub cells: Vec<BoundaryCell>,
    pub solid_wall_count: usize,
    pub overflow_weir_count: usize,
    pub flux_inlet_count: usize,
    pub flux_outlet_count: usize,
    pub open_neighbor_count: usize,
}

/// Result of a swept thin-shell collision test preventing fast-particle tunneling.
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SweepHit {
    pub toi: f32,
    pub contact_point: [f32; 3],
    pub resolved_position: [f32; 3],
    pub normal: [f32; 3],
    pub penetration_m: f32,
}

/// Particle state used for exact mass-conserving slosh clamp verification.
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SloshParticle {
    pub id: u64,
    pub position_m: [f32; 3],
    pub velocity_m_s: [f32; 3],
    pub mass_mg: i64,
}

/// Exact integer-milligram conservation report from [`slosh_clamp_step`].
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SloshStepReport {
    pub particle_count: usize,
    pub initial_mass_mg: i64,
    pub final_mass_mg: i64,
    pub retained_mass_mg: i64,
    pub overflow_mass_mg: i64,
    pub mass_error_mg: i64,
    pub wall_impacts: usize,
    pub swept_clamps: usize,
}

#[inline]
fn dot3(a: [f32; 3], b: [f32; 3]) -> f32 {
    a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
}

#[inline]
fn sub3(a: [f32; 3], b: [f32; 3]) -> [f32; 3] {
    [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
}

#[inline]
fn add3(a: [f32; 3], b: [f32; 3]) -> [f32; 3] {
    [a[0] + b[0], a[1] + b[1], a[2] + b[2]]
}

#[inline]
fn scale3(v: [f32; 3], s: f32) -> [f32; 3] {
    [v[0] * s, v[1] * s, v[2] * s]
}

fn normalize3(v: [f32; 3]) -> Option<[f32; 3]> {
    if !v[0].is_finite() || !v[1].is_finite() || !v[2].is_finite() {
        return None;
    }
    let len_sq = dot3(v, v);
    if len_sq <= 1e-12 || !len_sq.is_finite() {
        return None;
    }
    let inv = 1.0 / len_sq.sqrt();
    Some([v[0] * inv, v[1] * inv, v[2] * inv])
}

/// Swept continuous collision test against a thin solid shell centered on
/// `(plane_point, plane_normal)` with total thickness `thickness_m`.
///
/// Prevents fast particles (`|p1 - p0| >> thickness_m`) from tunneling through
/// thin bucket or channel walls from either side.
pub fn sweep_thin_shell(
    p0: [f32; 3],
    p1: [f32; 3],
    plane_point: [f32; 3],
    plane_normal: [f32; 3],
    thickness_m: f32,
) -> Option<SweepHit> {
    if !p0.iter().all(|v| v.is_finite())
        || !p1.iter().all(|v| v.is_finite())
        || !plane_point.iter().all(|v| v.is_finite())
        || !thickness_m.is_finite()
    {
        return None;
    }

    let n = normalize3(plane_normal)?;
    let half_t = thickness_m.max(0.0) * 0.5;
    let eps = 1e-4_f32;

    let d0 = dot3(sub3(p0, plane_point), n);
    let d1 = dot3(sub3(p1, plane_point), n);
    let delta = sub3(p1, p0);

    // Case 1: Starts on positive side (or on +half_t surface) and moves into or past the shell.
    if d0 >= half_t {
        if d1 >= half_t {
            return None;
        }
        let denom = d0 - d1;
        let toi = if denom > 1e-12 {
            ((d0 - half_t) / denom).clamp(0.0, 1.0)
        } else {
            0.0
        };
        let contact_point = add3(p0, scale3(delta, toi));
        let resolved_position = add3(contact_point, scale3(n, eps));
        let penetration_m = (half_t - d1).max(0.0);
        return Some(SweepHit {
            toi,
            contact_point,
            resolved_position,
            normal: n,
            penetration_m,
        });
    }

    // Case 2: Starts on negative side (or on -half_t surface) and moves into or past the shell.
    if d0 <= -half_t {
        if d1 <= -half_t {
            return None;
        }
        let neg_n = scale3(n, -1.0);
        let denom = d1 - d0;
        let toi = if denom > 1e-12 {
            ((-half_t - d0) / denom).clamp(0.0, 1.0)
        } else {
            0.0
        };
        let contact_point = add3(p0, scale3(delta, toi));
        let resolved_position = add3(contact_point, scale3(neg_n, eps));
        let penetration_m = (d1 + half_t).max(0.0);
        return Some(SweepHit {
            toi,
            contact_point,
            resolved_position,
            normal: neg_n,
            penetration_m,
        });
    }

    // Case 3: Starts already inside the thin shell slab `(-half_t, +half_t)`.
    let sign = if d0 >= 0.0 { 1.0_f32 } else { -1.0_f32 };
    let out_n = scale3(n, sign);
    let penetration_m = (half_t - d0.abs()).max(0.0);
    let contact_point = add3(p0, scale3(out_n, penetration_m));
    let resolved_position = add3(contact_point, scale3(out_n, eps));
    Some(SweepHit {
        toi: 0.0,
        contact_point,
        resolved_position,
        normal: out_n,
        penetration_m,
    })
}

/// Extract solid walls, overflow weir faces, open neighbor seams, and SWE flux
/// inlet/outlet ports for `plan`.
pub fn extract_tile_boundary(
    plan: &TilePlan,
    solid_sdf: &dyn Fn([i32; 3]) -> (f32, [f32; 3]),
    overflow_y: Option<i32>,
    active_neighbors: &BTreeSet<TileKey>,
) -> TileBoundaryMap {
    let min_c = plan.interior.min_cell;
    let max_c = plan.interior.max_cell_exclusive;

    let mut cells = Vec::new();
    let mut solid_wall_count = 0usize;
    let mut overflow_weir_count = 0usize;
    let mut flux_inlet_count = 0usize;
    let mut flux_outlet_count = 0usize;
    let mut open_neighbor_count = 0usize;

    if min_c[0] >= max_c[0] || min_c[1] >= max_c[1] || min_c[2] >= max_c[2] {
        return TileBoundaryMap {
            tile: plan.key,
            interior: plan.interior,
            cells,
            solid_wall_count,
            overflow_weir_count,
            flux_inlet_count,
            flux_outlet_count,
            open_neighbor_count,
        };
    }

    let last_x = max_c[0].saturating_sub(1);
    let last_y = max_c[1].saturating_sub(1);
    let last_z = max_c[2].saturating_sub(1);

    for y in min_c[1]..max_c[1] {
        for z in min_c[2]..max_c[2] {
            for x in min_c[0]..max_c[0] {
                let on_min_x = x == min_c[0];
                let on_max_x = x == last_x;
                let on_min_y = y == min_c[1];
                let on_max_y = y == last_y;
                let on_min_z = z == min_c[2];
                let on_max_z = z == last_z;
                let on_shell =
                    on_min_x || on_max_x || on_min_y || on_max_y || on_min_z || on_max_z;

                let cell = [x, y, z];
                let (raw_sdf, raw_normal) = solid_sdf(cell);
                let sdf_m = if raw_sdf.is_finite() { raw_sdf } else { 1.0 };
                let normal = normalize3(raw_normal).unwrap_or([0.0, 1.0, 0.0]);

                if !on_shell {
                    // Only record interior solid cells that sit on a wall surface.
                    if sdf_m <= 0.0 {
                        let neighbor_offsets = [
                            [-1, 0, 0],
                            [1, 0, 0],
                            [0, -1, 0],
                            [0, 1, 0],
                            [0, 0, -1],
                            [0, 0, 1],
                        ];
                        let mut touches_fluid = false;
                        for d in neighbor_offsets {
                            let nb = [
                                x.saturating_add(d[0]),
                                y.saturating_add(d[1]),
                                z.saturating_add(d[2]),
                            ];
                            let (nb_sdf, _) = solid_sdf(nb);
                            if nb_sdf.is_finite() && nb_sdf > 0.0 {
                                touches_fluid = true;
                                break;
                            }
                        }
                        if touches_fluid {
                            solid_wall_count += 1;
                            cells.push(BoundaryCell {
                                cell,
                                sdf_m,
                                normal,
                                face_kind: BoundaryFaceKind::SolidWall,
                                neighbor_tile: None,
                            });
                        }
                    }
                    continue;
                }

                // Determine outward neighbor tile for shell cells.
                let mut candidate_neighbors: Vec<TileKey> = Vec::new();
                if on_min_x {
                    candidate_neighbors.push(plan.key.neighbor(-1, 0, 0));
                }
                if on_max_x {
                    candidate_neighbors.push(plan.key.neighbor(1, 0, 0));
                }
                if on_min_y {
                    candidate_neighbors.push(plan.key.neighbor(0, -1, 0));
                }
                if on_max_y {
                    candidate_neighbors.push(plan.key.neighbor(0, 1, 0));
                }
                if on_min_z {
                    candidate_neighbors.push(plan.key.neighbor(0, 0, -1));
                }
                if on_max_z {
                    candidate_neighbors.push(plan.key.neighbor(0, 0, 1));
                }

                let active_nb = candidate_neighbors
                    .iter()
                    .copied()
                    .find(|k| active_neighbors.contains(k));

                let (face_kind, neighbor_tile) = if sdf_m <= 0.0 {
                    solid_wall_count += 1;
                    (BoundaryFaceKind::SolidWall, None)
                } else if overflow_y.map_or(false, |oy| y >= oy)
                    && (on_max_y || on_min_x || on_max_x || on_min_z || on_max_z)
                {
                    overflow_weir_count += 1;
                    (BoundaryFaceKind::OverflowWeir, active_nb)
                } else if let Some(nb) = active_nb {
                    open_neighbor_count += 1;
                    (BoundaryFaceKind::OpenNeighbor, Some(nb))
                } else if on_min_x || on_min_z || on_max_y {
                    flux_inlet_count += 1;
                    (BoundaryFaceKind::FluxInlet, None)
                } else {
                    flux_outlet_count += 1;
                    (BoundaryFaceKind::FluxOutlet, None)
                };

                cells.push(BoundaryCell {
                    cell,
                    sdf_m,
                    normal,
                    face_kind,
                    neighbor_tile,
                });
            }
        }
    }

    TileBoundaryMap {
        tile: plan.key,
        interior: plan.interior,
        cells,
        solid_wall_count,
        overflow_weir_count,
        flux_inlet_count,
        flux_outlet_count,
        open_neighbor_count,
    }
}

/// Advance particles by `dt_s` under violent sloshing against a thin-walled container
/// `[min_bounds_m, max_bounds_m]`, using swept thin-shell collision to prevent tunneling
/// and preserving 100% of integer-milligram particle mass.
pub fn slosh_clamp_step(
    particles: &mut [SloshParticle],
    min_bounds_m: [f32; 3],
    max_bounds_m: [f32; 3],
    wall_thickness_m: f32,
    dt_s: f32,
    restitution: f32,
    overflow_y_m: Option<f32>,
) -> SloshStepReport {
    let dt = if dt_s.is_finite() && dt_s >= 0.0 {
        dt_s
    } else {
        0.0
    };
    let bounce = if restitution.is_finite() {
        restitution.clamp(0.0, 1.0)
    } else {
        0.0
    };
    let thickness = if wall_thickness_m.is_finite() && wall_thickness_m >= 0.0 {
        wall_thickness_m
    } else {
        0.0
    };
    let half_t = thickness * 0.5;
    let eps = 1e-4_f32;

    let mut initial_mass_mg: i64 = 0;
    for p in particles.iter() {
        initial_mass_mg = initial_mass_mg.saturating_add(p.mass_mg);
    }

    let mut retained_mass_mg: i64 = 0;
    let mut overflow_mass_mg: i64 = 0;
    let mut wall_impacts: usize = 0;
    let mut swept_clamps: usize = 0;

    // 6 container planes: (plane_point, inward_normal, is_top_plane)
    let planes: [([f32; 3], [f32; 3], bool); 6] = [
        ([min_bounds_m[0], 0.0, 0.0], [1.0, 0.0, 0.0], false),
        ([max_bounds_m[0], 0.0, 0.0], [-1.0, 0.0, 0.0], false),
        ([0.0, min_bounds_m[1], 0.0], [0.0, 1.0, 0.0], false),
        ([0.0, max_bounds_m[1], 0.0], [0.0, -1.0, 0.0], true),
        ([0.0, 0.0, min_bounds_m[2]], [0.0, 0.0, 1.0], false),
        ([0.0, 0.0, max_bounds_m[2]], [0.0, 0.0, -1.0], false),
    ];

    for p in particles.iter_mut() {
        let p0 = [
            if p.position_m[0].is_finite() { p.position_m[0] } else { min_bounds_m[0] },
            if p.position_m[1].is_finite() { p.position_m[1] } else { min_bounds_m[1] },
            if p.position_m[2].is_finite() { p.position_m[2] } else { min_bounds_m[2] },
        ];
        let mut vel = [
            if p.velocity_m_s[0].is_finite() { p.velocity_m_s[0] } else { 0.0 },
            if p.velocity_m_s[1].is_finite() { p.velocity_m_s[1] } else { 0.0 },
            if p.velocity_m_s[2].is_finite() { p.velocity_m_s[2] } else { 0.0 },
        ];
        let mut p1 = add3(p0, scale3(vel, dt));

        for &(plane_pt, inward_n, is_top) in &planes {
            if is_top && overflow_y_m.is_some() {
                continue;
            }
            if let Some(hit) = sweep_thin_shell(p0, p1, plane_pt, inward_n, thickness) {
                wall_impacts += 1;
                swept_clamps += 1;
                // Keep particle strictly on the interior side of this plane.
                for axis in 0..3 {
                    if inward_n[axis] > 0.5 {
                        let floor_val = min_bounds_m[axis] + half_t + eps;
                        if p1[axis] < floor_val {
                            p1[axis] = floor_val.max(hit.resolved_position[axis]);
                        }
                        if vel[axis] < 0.0 {
                            vel[axis] = -vel[axis] * bounce;
                        }
                    } else if inward_n[axis] < -0.5 {
                        let ceil_val = max_bounds_m[axis] - half_t - eps;
                        if p1[axis] > ceil_val {
                            p1[axis] = ceil_val.min(hit.resolved_position[axis]);
                        }
                        if vel[axis] > 0.0 {
                            vel[axis] = -vel[axis] * bounce;
                        }
                    }
                }
            }
        }

        // Final hard clamp to guarantee numerical stability under extreme velocities.
        for axis in 0..3 {
            let lo = min_bounds_m[axis] + half_t + eps;
            let hi = max_bounds_m[axis] - half_t - eps;
            if axis == 1 && overflow_y_m.is_some() {
                if p1[axis] < lo {
                    p1[axis] = lo;
                    if vel[axis] < 0.0 {
                        vel[axis] = -vel[axis] * bounce;
                    }
                }
            } else if lo <= hi {
                if p1[axis] < lo {
                    p1[axis] = lo;
                    if vel[axis] < 0.0 {
                        vel[axis] = -vel[axis] * bounce;
                    }
                } else if p1[axis] > hi {
                    p1[axis] = hi;
                    if vel[axis] > 0.0 {
                        vel[axis] = -vel[axis] * bounce;
                    }
                }
            }
        }

        p.position_m = p1;
        p.velocity_m_s = vel;

        if let Some(oy) = overflow_y_m {
            if p.position_m[1] > oy {
                overflow_mass_mg = overflow_mass_mg.saturating_add(p.mass_mg);
            } else {
                retained_mass_mg = retained_mass_mg.saturating_add(p.mass_mg);
            }
        } else {
            retained_mass_mg = retained_mass_mg.saturating_add(p.mass_mg);
        }
    }

    let final_mass_mg = retained_mass_mg.saturating_add(overflow_mass_mg);
    SloshStepReport {
        particle_count: particles.len(),
        initial_mass_mg,
        final_mass_mg,
        retained_mass_mg,
        overflow_mass_mg,
        mass_error_mg: final_mass_mg.saturating_sub(initial_mass_mg),
        wall_impacts,
        swept_clamps,
    }
}
