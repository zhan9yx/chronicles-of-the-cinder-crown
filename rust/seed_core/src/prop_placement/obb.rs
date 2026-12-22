//! Exact 4-axis 2D Separating Axis Theorem (SAT) Oriented Bounding Box (OBB)
//! collision detection + vertical Y-interval testing + deterministic `4.0 m`
//! spatial hash grid.

use crate::prop_placement::types::{PlacedProp, PlacementLayer};
use crate::room_kit::{Vec2, point_in_polygon};
use serde::{Deserialize, Serialize};
use std::collections::{BTreeMap, BTreeSet};

/// Vertical interval overlap tolerance (`5 mm`), matching Spec §4.2.
pub const Y_OVERLAP_EPS_M: f64 = 0.005;

/// Default exterior spatial hash cell size (`4.0 m`), matching Spec §4.2.
pub const DEFAULT_SPATIAL_CELL_M: f64 = 4.0;

/// Oriented bounding box in world XZ with vertical `[y_min, y_max]` extent.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct PlacedObb {
    pub id: String,
    pub cx: f64,
    pub cz: f64,
    pub hx: f64,
    pub hz: f64,
    pub cos_y: f64,
    pub sin_y: f64,
    pub y_min: f64,
    pub y_max: f64,
    pub layer: PlacementLayer,
    pub parent_placement_id: Option<String>,
    pub is_flat_rug: bool,
    pub is_wall_decor: bool,
    pub collision_enabled: bool,
}

impl PlacedObb {
    /// Construct an OBB from a transform `(pos, yaw_rad)` and local bounds `[min, max]`.
    /// Properly shifts asymmetric local bounds centers into world space.
    #[allow(clippy::too_many_arguments)]
    pub fn from_transform_and_bounds(
        id: impl Into<String>,
        pos: [f64; 3],
        yaw_rad: f64,
        bounds_min: [f64; 3],
        bounds_max: [f64; 3],
        layer: PlacementLayer,
        parent_placement_id: Option<String>,
        is_flat_rug: bool,
        is_wall_decor: bool,
        collision_enabled: bool,
    ) -> Self {
        let local_cx = 0.5 * (bounds_min[0] + bounds_max[0]);
        let local_cz = 0.5 * (bounds_min[2] + bounds_max[2]);
        let hx = (0.5 * (bounds_max[0] - bounds_min[0])).max(0.01);
        let hz = (0.5 * (bounds_max[2] - bounds_min[2])).max(0.01);
        let cos_y = yaw_rad.cos();
        let sin_y = yaw_rad.sin();
        let cx = pos[0] + local_cx * cos_y + local_cz * sin_y;
        let cz = pos[2] - local_cx * sin_y + local_cz * cos_y;
        let y_min = pos[1] + bounds_min[1];
        let y_max = pos[1] + bounds_max[1];

        Self {
            id: id.into(),
            cx,
            cz,
            hx,
            hz,
            cos_y,
            sin_y,
            y_min,
            y_max,
            layer,
            parent_placement_id,
            is_flat_rug,
            is_wall_decor,
            collision_enabled,
        }
    }

    /// Exact OBB half-extent projected onto a unit XZ direction `(ux, uz)`.
    #[inline]
    pub fn projected_half_extent_xz(&self, ux: f64, uz: f64) -> f64 {
        let dot_x = (self.cos_y * ux - self.sin_y * uz).abs();
        let dot_z = (self.sin_y * ux + self.cos_y * uz).abs();
        self.hx * dot_x + self.hz * dot_z
    }

    pub fn from_placed_prop(prop: &PlacedProp) -> Self {
        Self::from_transform_and_bounds(
            prop.placement_id.clone(),
            prop.pos_m,
            prop.yaw_rad,
            prop.bounds_min_local,
            prop.bounds_max_local,
            prop.layer,
            prop.parent_placement_id.clone(),
            prop.is_flat_rug,
            prop.is_wall_decor,
            prop.collision_enabled,
        )
    }

    pub fn from_aabb_xz(
        id: impl Into<String>,
        min_x: f64,
        max_x: f64,
        min_z: f64,
        max_z: f64,
        y_min: f64,
        y_max: f64,
        layer: PlacementLayer,
    ) -> Self {
        Self {
            id: id.into(),
            cx: 0.5 * (min_x + max_x),
            cz: 0.5 * (min_z + max_z),
            hx: (0.5 * (max_x - min_x)).max(0.005),
            hz: (0.5 * (max_z - min_z)).max(0.005),
            cos_y: 1.0,
            sin_y: 0.0,
            y_min,
            y_max,
            layer,
            parent_placement_id: None,
            is_flat_rug: false,
            is_wall_decor: false,
            collision_enabled: true,
        }
    }

    /// World unit vector of local `+X` axis (`(cos_y, -sin_y)`).
    #[inline]
    pub fn axis_x(&self) -> (f64, f64) {
        (self.cos_y, -self.sin_y)
    }

    /// World unit vector of local `+Z` axis (`(sin_y, cos_y)`).
    #[inline]
    pub fn axis_z(&self) -> (f64, f64) {
        (self.sin_y, self.cos_y)
    }

    /// World XZ footprint area in square meters.
    #[inline]
    pub fn area_m2(&self) -> f64 {
        (self.hx * 2.0) * (self.hz * 2.0)
    }

    /// Four rotated world XZ corners in CCW order.
    pub fn corners_xz(&self) -> [Vec2; 4] {
        self.scaled_corners_xz(1.0)
    }

    /// Four rotated world XZ corners scaled from center by `scale` (e.g. `0.85` for bearing probes).
    pub fn scaled_corners_xz(&self, scale: f64) -> [Vec2; 4] {
        let (ax_x, ax_z) = self.axis_x();
        let (az_x, az_z) = self.axis_z();
        let sx = self.hx * scale;
        let sz = self.hz * scale;
        [
            Vec2 {
                x: self.cx - ax_x * sx - az_x * sz,
                z: self.cz - ax_z * sx - az_z * sz,
            },
            Vec2 {
                x: self.cx + ax_x * sx - az_x * sz,
                z: self.cz + ax_z * sx - az_z * sz,
            },
            Vec2 {
                x: self.cx + ax_x * sx + az_x * sz,
                z: self.cz + ax_z * sx + az_z * sz,
            },
            Vec2 {
                x: self.cx - ax_x * sx + az_x * sz,
                z: self.cz - ax_z * sx + az_z * sz,
            },
        ]
    }

    /// Axis-aligned bounding box enclosing this OBB in world XZ.
    pub fn aabb_xz(&self) -> (f64, f64, f64, f64) {
        let rx = self.hx * self.cos_y.abs() + self.hz * self.sin_y.abs();
        let rz = self.hx * self.sin_y.abs() + self.hz * self.cos_y.abs();
        (self.cx - rx, self.cx + rx, self.cz - rz, self.cz + rz)
    }

    /// Exact distance from world XZ point `(x, z)` to this OBB (`0.0` if inside).
    pub fn distance_to_point_xz(&self, x: f64, z: f64) -> f64 {
        let dx = x - self.cx;
        let dz = z - self.cz;
        let (ax_x, ax_z) = self.axis_x();
        let (az_x, az_z) = self.axis_z();
        let lx = dx * ax_x + dz * ax_z;
        let lz = dx * az_x + dz * az_z;
        let ex = (lx.abs() - self.hx).max(0.0);
        let ez = (lz.abs() - self.hz).max(0.0);
        (ex * ex + ez * ez).sqrt()
    }

    /// True iff point `(x, z)` lies inside this OBB expanded by `margin` meters.
    pub fn contains_point_xz(&self, x: f64, z: f64, margin: f64) -> bool {
        let dx = x - self.cx;
        let dz = z - self.cz;
        let (ax_x, ax_z) = self.axis_x();
        let (az_x, az_z) = self.axis_z();
        let lx = dx * ax_x + dz * ax_z;
        let lz = dx * az_x + dz * az_z;
        lx.abs() <= self.hx + margin + 1e-6 && lz.abs() <= self.hz + margin + 1e-6
    }

    /// Exact OBB-vs-circle intersection test in XZ.
    pub fn overlaps_circle_xz(&self, cx: f64, cz: f64, radius: f64) -> bool {
        self.distance_to_point_xz(cx, cz) < radius - 1e-5
    }

    /// Exact 4-axis SAT OBB-vs-AABB intersection test in XZ.
    pub fn overlaps_aabb_xz(&self, min_x: f64, max_x: f64, min_z: f64, max_z: f64) -> bool {
        let box_obb = Self::from_aabb_xz(
            "aabb",
            min_x,
            max_x,
            min_z,
            max_z,
            self.y_min,
            self.y_max,
            self.layer,
        );
        obb_2d_overlap(self, &box_obb, 0.0)
    }

    /// True iff this OBB lies completely inside `vertices` (including concave L-shaped rooms).
    /// Checks all 4 corners, 4 edge midpoints, center, and verifies no OBB edge strictly crosses
    /// any polygon boundary edge.
    pub fn fits_inside_polygon(&self, vertices: &[Vec2], inset_eps: f64) -> bool {
        if vertices.len() < 3 {
            return false;
        }
        let scale = if inset_eps > 0.0 {
            let sx = ((self.hx - inset_eps) / self.hx).clamp(0.1, 1.0);
            let sz = ((self.hz - inset_eps) / self.hz).clamp(0.1, 1.0);
            sx.min(sz)
        } else {
            1.0
        };
        let corners = self.scaled_corners_xz(scale);
        if !point_in_polygon(self.cx, self.cz, vertices) {
            return false;
        }
        for c in &corners {
            if !point_in_polygon(c.x, c.z, vertices) {
                return false;
            }
        }
        for i in 0..4 {
            let a = corners[i];
            let b = corners[(i + 1) % 4];
            let mid = Vec2 {
                x: 0.5 * (a.x + b.x),
                z: 0.5 * (a.z + b.z),
            };
            if !point_in_polygon(mid.x, mid.z, vertices) {
                return false;
            }
            for j in 0..vertices.len() {
                let p = vertices[j];
                let q = vertices[(j + 1) % vertices.len()];
                if segments_strictly_intersect(a, b, p, q) {
                    return false;
                }
            }
        }
        true
    }
}

#[inline]
fn cross2(a: Vec2, b: Vec2, c: Vec2) -> f64 {
    (b.x - a.x) * (c.z - a.z) - (b.z - a.z) * (c.x - a.x)
}

fn segments_strictly_intersect(a: Vec2, b: Vec2, c: Vec2, d: Vec2) -> bool {
    const EPS: f64 = 1e-5;
    let d1 = cross2(a, b, c);
    let d2 = cross2(a, b, d);
    let d3 = cross2(c, d, a);
    let d4 = cross2(c, d, b);
    ((d1 > EPS && d2 < -EPS) || (d1 < -EPS && d2 > EPS))
        && ((d3 > EPS && d4 < -EPS) || (d3 < -EPS && d4 > EPS))
}

/// Vertical interval overlap test (`5 mm` tolerance).
#[inline]
pub fn y_intervals_overlap(a: &PlacedObb, b: &PlacedObb) -> bool {
    a.y_min < b.y_max - Y_OVERLAP_EPS_M && a.y_max > b.y_min + Y_OVERLAP_EPS_M
}

/// Exact 4-axis 2D Separating Axis Theorem (SAT) overlap test in XZ with optional breathing `gap_m`.
#[inline]
pub fn obb_2d_overlap(a: &PlacedObb, b: &PlacedObb, gap_m: f64) -> bool {
    let dx = b.cx - a.cx;
    let dz = b.cz - a.cz;
    let a_ax = a.axis_x();
    let a_az = a.axis_z();
    let b_ax = b.axis_x();
    let b_az = b.axis_z();

    let axes = [a_ax, a_az, b_ax, b_az];
    for (ux, uz) in axes {
        let dist = (dx * ux + dz * uz).abs();
        let proj_a = a.hx * (a_ax.0 * ux + a_ax.1 * uz).abs()
            + a.hz * (a_az.0 * ux + a_az.1 * uz).abs();
        let proj_b = b.hx * (b_ax.0 * ux + b_ax.1 * uz).abs()
            + b.hz * (b_az.0 * ux + b_az.1 * uz).abs();
        if dist >= proj_a + proj_b + gap_m - 1e-5 {
            return false;
        }
    }
    true
}

/// Authoritative placement conflict test combining vertical Y-intervals, 4-axis 2D SAT,
/// and explicit exemptions for Layer 3 children on their own host and flat rugs under furniture.
pub fn obbs_conflict(a: &PlacedObb, b: &PlacedObb, gap_m: f64) -> bool {
    // Exemption 1: Layer 3 tabletop/shelf child resting on its own parent host
    if (a.layer == PlacementLayer::Layer3SurfaceClutter
        && a.parent_placement_id.as_deref() == Some(b.id.as_str()))
        || (b.layer == PlacementLayer::Layer3SurfaceClutter
            && b.parent_placement_id.as_deref() == Some(a.id.as_str()))
    {
        return false;
    }

    // Exemption 2: Flat rug under non-rug furniture legs (two rugs overlapping still conflict!)
    if a.is_flat_rug != b.is_flat_rug {
        return false;
    }

    // Quick vertical interval separation (handles wall decor above low benches cleanly!)
    if !y_intervals_overlap(a, b) {
        return false;
    }

    obb_2d_overlap(a, b, gap_m)
}

/// Deterministic `4.0 m` spatial hash grid backed by `BTreeMap` (zero HashMap iteration nondeterminism).
#[derive(Debug, Clone)]
pub struct SpatialHash2D {
    cell_size_m: f64,
    items: Vec<PlacedObb>,
    cells: BTreeMap<(i32, i32), Vec<usize>>,
}

impl SpatialHash2D {
    pub fn new(cell_size_m: f64) -> Self {
        Self {
            cell_size_m: cell_size_m.max(0.5),
            items: Vec::new(),
            cells: BTreeMap::new(),
        }
    }

    pub fn with_default_cell_size() -> Self {
        Self::new(DEFAULT_SPATIAL_CELL_M)
    }

    pub fn len(&self) -> usize {
        self.items.len()
    }

    pub fn is_empty(&self) -> bool {
        self.items.is_empty()
    }

    pub fn items(&self) -> &[PlacedObb] {
        &self.items
    }

    #[inline]
    fn cell_range(&self, obb: &PlacedObb, pad_m: f64) -> (i32, i32, i32, i32) {
        let (min_x, max_x, min_z, max_z) = obb.aabb_xz();
        let inv = 1.0 / self.cell_size_m;
        let ix0 = ((min_x - pad_m) * inv).floor() as i32;
        let ix1 = ((max_x + pad_m) * inv).floor() as i32;
        let iz0 = ((min_z - pad_m) * inv).floor() as i32;
        let iz1 = ((max_z + pad_m) * inv).floor() as i32;
        (ix0, ix1, iz0, iz1)
    }

    pub fn insert(&mut self, obb: PlacedObb) -> usize {
        let idx = self.items.len();
        let (ix0, ix1, iz0, iz1) = self.cell_range(&obb, 0.0);
        for ix in ix0..=ix1 {
            for iz in iz0..=iz1 {
                self.cells.entry((ix, iz)).or_default().push(idx);
            }
        }
        self.items.push(obb);
        idx
    }

    /// Roll back recently inserted OBBs (used when post-commit A* reachability fails).
    pub fn truncate(&mut self, new_len: usize) {
        if new_len >= self.items.len() {
            return;
        }
        self.items.truncate(new_len);
        self.cells.retain(|_, bucket| {
            bucket.retain(|&idx| idx < new_len);
            !bucket.is_empty()
        });
    }

    /// True if `candidate` conflicts with any stored OBB with minimum breathing `gap_m`.
    pub fn has_conflict(&self, candidate: &PlacedObb, gap_m: f64) -> bool {
        let (ix0, ix1, iz0, iz1) = self.cell_range(candidate, gap_m.max(0.0) + 0.01);
        let mut checked = BTreeSet::new();
        for ix in ix0..=ix1 {
            for iz in iz0..=iz1 {
                if let Some(bucket) = self.cells.get(&(ix, iz)) {
                    for &idx in bucket {
                        if !checked.insert(idx) {
                            continue;
                        }
                        if let Some(existing) = self.items.get(idx) {
                            if obbs_conflict(candidate, existing, gap_m) {
                                return true;
                            }
                        }
                    }
                }
            }
        }
        false
    }

    /// Counts all pairwise OBB conflicts across all stored entries (for invariant verification).
    pub fn count_all_conflicts(&self, gap_m: f64) -> usize {
        let mut count = 0usize;
        for i in 0..self.items.len() {
            for j in (i + 1)..self.items.len() {
                if obbs_conflict(&self.items[i], &self.items[j], gap_m) {
                    count += 1;
                }
            }
        }
        count
    }
}
