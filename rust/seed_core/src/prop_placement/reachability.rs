//! Interior navigation proof (`0.25 m` grid, `0.40 m` agent radius inflation,
//! deterministic A* shortest-path reachability) connecting the primary entrance
//! door to every other door, stair landing, and interactive `approachLocal` socket.

use crate::prop_placement::obb::PlacedObb;
use crate::prop_placement::types::PlacementLayer;
use crate::room_kit::{Vec2, ensure_ccw_vertices, point_in_polygon, polygon_bounds};
use serde::{Deserialize, Serialize};
use std::cmp::Reverse;
use std::collections::{BTreeMap, BinaryHeap};

pub const NAV_CELL_SIZE_M: f64 = 0.25;
pub const NAV_AGENT_RADIUS_M: f64 = 0.40;
pub const NAV_WALL_CLEARANCE_M: f64 = 0.18;

#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
pub struct NavGridConfig {
    pub cell_size_m: f64,
    pub agent_radius_m: f64,
    pub wall_clearance_m: f64,
    pub max_portal_snap_m: f64,
    pub max_socket_snap_m: f64,
}

impl Default for NavGridConfig {
    fn default() -> Self {
        Self {
            cell_size_m: NAV_CELL_SIZE_M,
            agent_radius_m: NAV_AGENT_RADIUS_M,
            wall_clearance_m: NAV_WALL_CLEARANCE_M,
            max_portal_snap_m: 0.85,
            max_socket_snap_m: 0.85,
        }
    }
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct NavTarget {
    pub id: String,
    pub pos: Vec2,
    pub is_portal: bool,
    pub owner_placement_id: Option<String>,
    pub owner_vignette_id: Option<String>,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct ReachabilityReport {
    pub all_reachable: bool,
    pub reachable_targets: Vec<String>,
    pub unreachable_targets: Vec<String>,
    pub shortest_path_cells: BTreeMap<String, usize>,
}

fn distance_point_to_segment(px: f64, pz: f64, a: Vec2, b: Vec2) -> f64 {
    let dx = b.x - a.x;
    let dz = b.z - a.z;
    let len_sq = dx * dx + dz * dz;
    if len_sq <= 1e-12 {
        return ((px - a.x).powi(2) + (pz - a.z).powi(2)).sqrt();
    }
    let t = (((px - a.x) * dx + (pz - a.z) * dz) / len_sq).clamp(0.0, 1.0);
    let cx = a.x + t * dx;
    let cz = a.z + t * dz;
    ((px - cx).powi(2) + (pz - cz).powi(2)).sqrt()
}

fn min_distance_to_polygon_edges(px: f64, pz: f64, poly: &[Vec2]) -> f64 {
    let mut best = f64::INFINITY;
    for i in 0..poly.len() {
        let d = distance_point_to_segment(px, pz, poly[i], poly[(i + 1) % poly.len()]);
        if d < best {
            best = d;
        }
    }
    best
}

fn is_solid_nav_obstacle(obb: &PlacedObb, floor_y: f64) -> bool {
    if !obb.collision_enabled || obb.is_flat_rug || obb.is_wall_decor {
        return false;
    }
    if obb.layer == PlacementLayer::Layer3SurfaceClutter {
        return false;
    }
    // Overhead fixtures mounted above pedestrian head height do not block walking
    obb.y_min < floor_y + 2.05 && obb.y_max > floor_y + 0.05
}

struct NavGrid {
    min_x: f64,
    min_z: f64,
    step: f64,
    nx: usize,
    nz: usize,
    walkable: Vec<bool>,
}

impl NavGrid {
    fn build(
        room_vertices: &[Vec2],
        floor_y: f64,
        obstacles: &[PlacedObb],
        config: NavGridConfig,
    ) -> Option<Self> {
        let verts = ensure_ccw_vertices(room_vertices);
        let (min_x, max_x, min_z, max_z) = polygon_bounds(&verts)?;
        let step = config.cell_size_m.max(0.10);
        let nx = (((max_x - min_x) / step).ceil() as usize).max(2);
        let nz = (((max_z - min_z) / step).ceil() as usize).max(2);
        let total = nx.saturating_mul(nz);
        let mut walkable = vec![false; total];

        let solid: Vec<&PlacedObb> = obstacles
            .iter()
            .filter(|o| is_solid_nav_obstacle(o, floor_y))
            .collect();

        for iz in 0..nz {
            let z = min_z + (iz as f64 + 0.5) * step;
            for ix in 0..nx {
                let x = min_x + (ix as f64 + 0.5) * step;
                if !point_in_polygon(x, z, &verts) {
                    continue;
                }
                if min_distance_to_polygon_edges(x, z, &verts) < config.wall_clearance_m - 1e-5 {
                    continue;
                }
                let blocked = solid
                    .iter()
                    .any(|obb| obb.overlaps_circle_xz(x, z, config.agent_radius_m));
                if !blocked {
                    walkable[iz * nx + ix] = true;
                }
            }
        }

        Some(Self {
            min_x,
            min_z,
            step,
            nx,
            nz,
            walkable,
        })
    }

    #[inline]
    fn cell_center(&self, idx: usize) -> Vec2 {
        let ix = idx % self.nx;
        let iz = idx / self.nx;
        Vec2 {
            x: self.min_x + (ix as f64 + 0.5) * self.step,
            z: self.min_z + (iz as f64 + 0.5) * self.step,
        }
    }

    /// Snap a world target point to the nearest walkable cell within `max_dist` without
    /// jumping through a non-exempt solid obstacle.
    fn snap_target(
        &self,
        pt: Vec2,
        max_dist: f64,
        solid: &[&PlacedObb],
        exempt_ids: &[&str],
        is_portal: bool,
    ) -> Option<usize> {
        // Hard reject if a non-exempt solid obstacle sits right on top of the target point
        let direct_margin = if is_portal { 0.25 } else { 0.10 };
        for obb in solid {
            if exempt_ids.iter().any(|&ex| ex == obb.id) {
                continue;
            }
            if obb.contains_point_xz(pt.x, pt.z, direct_margin) {
                return None;
            }
        }

        let mut best: Option<usize> = None;
        let mut best_dist = f64::INFINITY;
        for iz in 0..self.nz {
            let z = self.min_z + (iz as f64 + 0.5) * self.step;
            if (z - pt.z).abs() > max_dist {
                continue;
            }
            for ix in 0..self.nx {
                let idx = iz * self.nx + ix;
                if !self.walkable[idx] {
                    continue;
                }
                let x = self.min_x + (ix as f64 + 0.5) * self.step;
                let d = ((x - pt.x).powi(2) + (z - pt.z).powi(2)).sqrt();
                if d > max_dist || d >= best_dist {
                    continue;
                }
                // Check midpoint between target and snapped cell is not inside a non-exempt blocker
                let mx = 0.5 * (pt.x + x);
                let mz = 0.5 * (pt.z + z);
                let blocked_mid = solid.iter().any(|obb| {
                    !exempt_ids.iter().any(|&ex| ex == obb.id)
                        && obb.contains_point_xz(mx, mz, 0.02)
                });
                if blocked_mid {
                    continue;
                }
                best_dist = d;
                best = Some(idx);
            }
        }
        best
    }

    /// Deterministic A* search returning the reconstructed cell path from `start` to `goal`.
    fn astar_path(&self, start: usize, goal: usize) -> Option<Vec<usize>> {
        if start == goal {
            return Some(vec![start]);
        }
        let total = self.walkable.len();
        let mut g_score = vec![i64::MAX; total];
        let mut came_from = vec![usize::MAX; total];
        let mut heap: BinaryHeap<Reverse<(i64, usize)>> = BinaryHeap::new();

        let goal_pt = self.cell_center(goal);
        let heuristic = |idx: usize| -> i64 {
            let p = self.cell_center(idx);
            let d = ((p.x - goal_pt.x).powi(2) + (p.z - goal_pt.z).powi(2)).sqrt();
            (d * 1000.0).round() as i64
        };

        g_score[start] = 0;
        heap.push(Reverse((heuristic(start), start)));

        const DIRS: [(isize, isize, i64); 8] = [
            (1, 0, 250),
            (-1, 0, 250),
            (0, 1, 250),
            (0, -1, 250),
            (1, 1, 354),
            (1, -1, 354),
            (-1, 1, 354),
            (-1, -1, 354),
        ];

        while let Some(Reverse((_, cur))) = heap.pop() {
            if cur == goal {
                let mut path = Vec::new();
                let mut node = goal;
                path.push(node);
                while node != start {
                    node = came_from[node];
                    if node == usize::MAX {
                        return None;
                    }
                    path.push(node);
                }
                path.reverse();
                return Some(path);
            }

            let cur_g = g_score[cur];
            let ix = (cur % self.nx) as isize;
            let iz = (cur / self.nx) as isize;

            for &(dx, dz, base_cost) in &DIRS {
                let nx_i = ix + dx;
                let nz_i = iz + dz;
                if nx_i < 0
                    || nz_i < 0
                    || (nx_i as usize) >= self.nx
                    || (nz_i as usize) >= self.nz
                {
                    continue;
                }
                let n_idx = (nz_i as usize) * self.nx + (nx_i as usize);
                if !self.walkable[n_idx] {
                    continue;
                }
                // Prevent diagonal corner cutting through blocked orthogonal cells
                if dx != 0 && dz != 0 {
                    let orth_a = (iz as usize) * self.nx + (nx_i as usize);
                    let orth_b = (nz_i as usize) * self.nx + (ix as usize);
                    if !self.walkable[orth_a] || !self.walkable[orth_b] {
                        continue;
                    }
                }
                let step_cost = ((base_cost as f64) * (self.step / 0.25)).round() as i64;
                let tentative = cur_g.saturating_add(step_cost);
                if tentative < g_score[n_idx] {
                    g_score[n_idx] = tentative;
                    came_from[n_idx] = cur;
                    let f = tentative.saturating_add(heuristic(n_idx));
                    heap.push(Reverse((f, n_idx)));
                }
            }
        }
        None
    }
}

/// Verify via `0.25 m` inflated A* that `primary_entry` reaches every target in `targets`
/// (all doors, stair landings, and interactive `approachLocal` sockets).
pub fn verify_room_reachability(
    room_vertices: &[Vec2],
    floor_y: f64,
    primary_entry: Vec2,
    targets: &[NavTarget],
    obstacles: &[PlacedObb],
    vignette_members: &BTreeMap<String, Vec<String>>,
    config: NavGridConfig,
) -> ReachabilityReport {
    let Some(grid) = NavGrid::build(room_vertices, floor_y, obstacles, config) else {
        return ReachabilityReport {
            all_reachable: false,
            reachable_targets: Vec::new(),
            unreachable_targets: targets.iter().map(|t| t.id.clone()).collect(),
            shortest_path_cells: BTreeMap::new(),
        };
    };

    let solid: Vec<&PlacedObb> = obstacles
        .iter()
        .filter(|o| is_solid_nav_obstacle(o, floor_y))
        .collect();

    let Some(start_cell) =
        grid.snap_target(primary_entry, config.max_portal_snap_m, &solid, &[], true)
    else {
        return ReachabilityReport {
            all_reachable: false,
            reachable_targets: Vec::new(),
            unreachable_targets: targets.iter().map(|t| t.id.clone()).collect(),
            shortest_path_cells: BTreeMap::new(),
        };
    };

    let mut reachable_targets = Vec::new();
    let mut unreachable_targets = Vec::new();
    let mut shortest_path_cells = BTreeMap::new();

    for target in targets {
        let mut exempt_storage: Vec<&str> = Vec::new();
        if !target.is_portal {
            if let Some(ref owner) = target.owner_placement_id {
                exempt_storage.push(owner.as_str());
            }
            // Seating chairs belonging to the same dining vignette sit directly at feast sockets
            if let Some(ref vig_id) = target.owner_vignette_id {
                if let Some(members) = vignette_members.get(vig_id) {
                    for m in members {
                        exempt_storage.push(m.as_str());
                    }
                }
            }
        }

        let snap_limit = if target.is_portal {
            config.max_portal_snap_m
        } else {
            config.max_socket_snap_m
        };

        let goal_cell = grid.snap_target(
            target.pos,
            snap_limit,
            &solid,
            &exempt_storage,
            target.is_portal,
        );

        let reached = match goal_cell {
            Some(goal) => grid.astar_path(start_cell, goal).map(|p| p.len()),
            None => None,
        };

        if let Some(path_len) = reached {
            reachable_targets.push(target.id.clone());
            shortest_path_cells.insert(target.id.clone(), path_len);
        } else {
            unreachable_targets.push(target.id.clone());
        }
    }

    ReachabilityReport {
        all_reachable: unreachable_targets.is_empty(),
        reachable_targets,
        unreachable_targets,
        shortest_path_cells,
    }
}

/// Compute the nominal primary circulation spine (world XZ polyline points) inside an empty
/// room connecting `primary_entry` to all secondary doors and stair landings.
pub fn compute_escape_spine(
    room_vertices: &[Vec2],
    floor_y: f64,
    primary_entry: Vec2,
    other_portals: &[Vec2],
    config: NavGridConfig,
) -> Vec<Vec2> {
    let Some(grid) = NavGrid::build(room_vertices, floor_y, &[], config) else {
        return Vec::new();
    };
    let Some(start) = grid.snap_target(primary_entry, config.max_portal_snap_m, &[], &[], true)
    else {
        return Vec::new();
    };
    let mut spine_pts = Vec::new();
    for &portal in other_portals {
        if let Some(goal) = grid.snap_target(portal, config.max_portal_snap_m, &[], &[], true) {
            if let Some(path) = grid.astar_path(start, goal) {
                for cell in path {
                    spine_pts.push(grid.cell_center(cell));
                }
            }
        }
    }
    spine_pts
}

/// Minimum Euclidean distance from an XZ point to the computed escape spine.
pub fn distance_to_spine(pt: Vec2, spine: &[Vec2]) -> f64 {
    if spine.is_empty() {
        return f64::INFINITY;
    }
    let mut best = f64::INFINITY;
    for s in spine {
        let d = ((pt.x - s.x).powi(2) + (pt.z - s.z).powi(2)).sqrt();
        if d < best {
            best = d;
        }
    }
    best
}
