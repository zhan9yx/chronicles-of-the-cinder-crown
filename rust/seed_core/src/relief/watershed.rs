//! Deterministic Priority-Flood watershed, D8 flow accumulation, fluvial incision,
//! waterfall drop detection, and cross-tile basin stitching (`seed_core::relief::watershed`).
//!
//! Implements WP-050-E per `v0.5.0` terrain architecture Section 3.3:
//! - Two-phase Barnes (2014) Priority-Flood depression filling & shortest-path flat
//!   resolution guaranteeing 100% monotone non-ascending drainage, zero internal
//!   no-outlet sinks, and zero flow cycles across every cell in a basin.
//! - Strict hydrological separation of natural ravines vs. elevated artificial hydro
//!   structures (`ProtectedVolume` and `is_artificial_hydro == true` outlets):
//!   non-protected runoff never enters protected hydro/flume zones and protected cells
//!   receive strictly zero fluvial incision and zero waterfall carving.
//! - Resolution-invariant flow accumulation (`1.0` normalized unit = `64 m^2`, one
//!   canonical `8 m x 8 m` macro watershed cell), stream-power incision
//!   `E = clamp(K * A^0.45 * S^0.8, 0, 32)`, channel width
//!   `W = clamp(2 + 1.8 * sqrt(A), 3, 38)`, distance-field valley banks with alluvial
//!   benches, downstream carved-bed monotonicity, cliff-ledge waterfall & plunge-pool
//!   detection, and physically grounded riparian/waterfall wetness (`[0.0, 1.0]`).
//! - Macro `1024 m x 1024 m` (`128 x 128 @ 8 m`) watershed solver (`solve_macro_watershed`)
//!   with exact sub-tile slicing and cross-tile boundary continuity.

use std::cmp::{Ordering, Reverse};
use std::collections::{BTreeMap, BinaryHeap, VecDeque};

use super::orography::{WorkerPoolThreadGuard, bounded_scope_workers};
use super::types::{
    BasinBoundary, BasinCell, BasinTile, BoundaryMode, MacroField, MacroSample, ReliefError,
    ReliefSitePlan, WaterfallDrop, meters_to_q,
};

// ---------------------------------------------------------------------------
// Constants & Canonical D8 Encoding
// ---------------------------------------------------------------------------

/// Canonical macro watershed span per side in meters (`1024 m`, Section 3.3).
pub const MACRO_WATERSHED_SIZE_M: f64 = 1024.0;

/// Canonical macro watershed sampling cell size in meters (`8 m`, Section 3.3).
pub const MACRO_WATERSHED_CELL_SIZE_M: f64 = 8.0;

/// Canonical macro watershed cells per side (`1024 / 8 = 128`).
pub const MACRO_WATERSHED_CELLS_PER_SIDE: u32 = 128;

/// Reference cell area (`8 m x 8 m = 64 m^2`) defining `1.0` normalized `flow_accum` unit.
pub const REFERENCE_CELL_AREA_M2: f64 = 64.0;

/// Open sea level in meters (`y <= 0.0 m`).
pub const SEA_LEVEL_M: f64 = 0.0;

/// Sentinel D8 flow direction denoting a terminal outlet / open sea cell.
pub const D8_NO_FLOW: u8 = 255;

/// Canonical D8 neighbor `(dx, dz)` offsets (`0..=7`):
/// `0: E, 1: SE, 2: S, 3: SW, 4: W, 5: NW, 6: N, 7: NE`.
pub const D8_OFFSETS: [(i32, i32); 8] = [
    (1, 0),
    (1, 1),
    (0, 1),
    (-1, 1),
    (-1, 0),
    (-1, -1),
    (0, -1),
    (1, -1),
];

/// Minimum normalized contributing area (`4.0` units = `256 m^2`) where channel incision begins.
pub const STREAM_INIT_ACCUM: f32 = 4.0;

/// Minimum normalized contributing area (`8.0` units = `512 m^2`) required to form a waterfall.
pub const WATERFALL_MIN_ACCUM: f32 = 8.0;

/// Minimum vertical drop (meters) required to record a waterfall ledge (Section 3.3).
pub const WATERFALL_MIN_DROP_M: f32 = 3.0;

/// Nominal single-tier waterfall drop ceiling (meters) before cascading into tiers (Section 3.3).
pub const WATERFALL_MAX_SINGLE_TIER_DROP_M: f32 = 18.0;

/// Maximum fluvial valley incision depth in meters (Section 3.3).
pub const MAX_INCISION_M: f32 = 32.0;

/// Canonical D8 step offset `(dx, dz)` for direction code `0..=7`.
#[inline]
pub const fn d8_offset(dir: u8) -> Option<(i32, i32)> {
    if (dir as usize) < D8_OFFSETS.len() {
        Some(D8_OFFSETS[dir as usize])
    } else {
        None
    }
}

/// Step length in cell units (`1.0` cardinal, `sqrt(2)` diagonal) for D8 direction `0..=7`.
#[inline]
pub const fn d8_step_distance(dir: u8) -> Option<f64> {
    match dir {
        0 | 2 | 4 | 6 => Some(1.0),
        1 | 3 | 5 | 7 => Some(std::f64::consts::SQRT_2),
        _ => None,
    }
}

/// Return global downstream cell `(cell_x + dx, cell_z + dz)` for a valid D8 direction `0..=7`.
#[inline]
pub fn d8_downstream_cell(cell_x: i64, cell_z: i64, dir: u8) -> Option<(i64, i64)> {
    let (dx, dz) = d8_offset(dir)?;
    Some((cell_x.checked_add(i64::from(dx))?, cell_z.checked_add(i64::from(dz))?))
}

/// Section 3.3 empirical channel width in meters: `W = clamp(2 + 1.8 * sqrt(A), 3, 38)`.
#[inline]
pub fn channel_width_m(flow_accum: f32) -> f32 {
    let a = if flow_accum.is_finite() {
        flow_accum.max(0.0)
    } else {
        0.0
    };
    (2.0 + 1.8 * a.sqrt()).clamp(3.0, 38.0)
}

/// Section 3.3 stream-power incision formula: `E = clamp(K * A^0.45 * S^0.8, 0, 32)`.
#[inline]
pub fn stream_incision_m(erodibility_k: f32, flow_accum: f32, slope: f32) -> f32 {
    if !erodibility_k.is_finite() || !flow_accum.is_finite() || !slope.is_finite() {
        return 0.0;
    }
    let k = erodibility_k.max(0.0) as f64;
    let a = flow_accum.max(0.0) as f64;
    let s = slope.max(0.0) as f64;
    if k <= 0.0 || a <= 0.0 || s <= 0.0 {
        return 0.0;
    }
    (k * a.powf(0.45) * s.powf(0.8)).clamp(0.0, f64::from(MAX_INCISION_M)) as f32
}

/// Return `true` iff global cell `(cell_x, cell_z)` at `cell_size_m` overlaps any
/// [`ProtectedVolume`](super::types::ProtectedVolume) in `plan` (including clearance).
pub fn is_cell_protected(
    cell_x: i64,
    cell_z: i64,
    cell_size_m: f64,
    plan: &ReliefSitePlan,
) -> bool {
    if plan.protected_volumes.is_empty() || !cell_size_m.is_finite() || cell_size_m <= 0.0 {
        return false;
    }
    let wx = (cell_x as f64 + 0.5) * cell_size_m;
    let wz = (cell_z as f64 + 0.5) * cell_size_m;
    let half_cell = 0.5 * cell_size_m;
    plan.protected_volumes.iter().any(|vol| {
        let pad = vol.clearance_m.max(0.0) + half_cell;
        vol.geometry.contains_xz(wx, wz, pad)
    })
}

// ---------------------------------------------------------------------------
// Public Data Structures
// ---------------------------------------------------------------------------

/// Cardinal perimeter edge of a [`MacroWatershed`] used for cross-macro stitching.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash)]
pub enum MacroEdge {
    North,
    South,
    East,
    West,
}

/// Detailed result of a watershed solve including authoritative elevation layers
/// and protected-cell classification alongside the compact [`BasinTile`].
#[derive(Debug, Clone, PartialEq)]
pub struct BasinSolveResult {
    pub tile: BasinTile,
    /// Raw macro elevation (meters) sampled from `MacroField` prior to filling.
    pub raw_elevation_m: Vec<f64>,
    /// Monotone Barnes (2014) Priority-Flood filled elevation (meters).
    pub filled_elevation_m: Vec<f64>,
    /// Post-incision riverbed/surface elevation (`filled_elevation_m - channel_depth_m`).
    pub carved_elevation_m: Vec<f64>,
    /// True iff cell overlaps a `ProtectedVolume` in `ReliefSitePlan`.
    pub protected_mask: Vec<bool>,
}

impl BasinSolveResult {
    /// Global integer cell coordinate `(cell_x, cell_z)` for local cell `(lx, lz)`.
    #[inline]
    pub fn local_to_global_cell(&self, lx: u32, lz: u32) -> (i64, i64) {
        let cx = self.tile.tile_x * i64::from(self.tile.width) + i64::from(lx);
        let cz = self.tile.tile_z * i64::from(self.tile.height) + i64::from(lz);
        (cx, cz)
    }

    /// World-space center `(x_m, z_m)` of local cell `(lx, lz)`.
    #[inline]
    pub fn local_to_world_center(&self, lx: u32, lz: u32) -> (f64, f64) {
        let (cx, cz) = self.local_to_global_cell(lx, lz);
        let cs = f64::from(self.tile.cell_size_m);
        ((cx as f64 + 0.5) * cs, (cz as f64 + 0.5) * cs)
    }

    /// Verify that every cell drains monotonically without uphill steps or cycles on
    /// both `filled_elevation_m` and `carved_elevation_m`, and reaches an outlet (`255`).
    pub fn verify_monotone_acyclic(&self) -> Result<(), String> {
        let w = self.tile.width;
        let h = self.tile.height;
        let n = (w as usize) * (h as usize);
        if self.tile.flow_dir.len() != n
            || self.filled_elevation_m.len() != n
            || self.carved_elevation_m.len() != n
        {
            return Err("mismatched basin array dimensions".to_string());
        }

        // 0 = unvisited, 1 = visiting (on stack), 2 = verified terminating at outlet
        let mut state = vec![0u8; n];
        for start in 0..n {
            if state[start] == 2 {
                continue;
            }
            let mut cur = start;
            let mut chain = Vec::new();
            loop {
                if state[cur] == 2 {
                    break;
                }
                if state[cur] == 1 {
                    return Err(format!("cycle detected at cell index {cur}"));
                }
                state[cur] = 1;
                chain.push(cur);

                let dir = self.tile.flow_dir[cur];
                if dir == D8_NO_FLOW {
                    break;
                }
                let Some((dx, dz)) = d8_offset(dir) else {
                    return Err(format!("invalid D8 direction {dir} at cell index {cur}"));
                };
                let lx = (cur % (w as usize)) as i64;
                let lz = (cur / (w as usize)) as i64;
                let nx = lx + i64::from(dx);
                let nz = lz + i64::from(dz);
                if nx < 0 || nz < 0 || nx >= i64::from(w) || nz >= i64::from(h) {
                    return Err(format!(
                        "flow arrow exits tile bounds from ({lx}, {lz}) to ({nx}, {nz})"
                    ));
                }
                let next = (nz as usize) * (w as usize) + (nx as usize);

                if self.filled_elevation_m[next] > self.filled_elevation_m[cur] + 1e-9 {
                    return Err(format!(
                        "uphill filled elevation from ({lx},{lz})={} to ({nx},{nz})={}",
                        self.filled_elevation_m[cur], self.filled_elevation_m[next]
                    ));
                }
                if self.carved_elevation_m[next] > self.carved_elevation_m[cur] + 1e-9 {
                    return Err(format!(
                        "uphill carved elevation from ({lx},{lz})={} to ({nx},{nz})={}",
                        self.carved_elevation_m[cur], self.carved_elevation_m[next]
                    ));
                }
                cur = next;
            }
            for idx in chain {
                state[idx] = 2;
            }
        }
        Ok(())
    }
}

/// World-space hydrological sample returned by [`MacroWatershed::sample_world`].
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct BasinSample {
    pub cell: BasinCell,
    pub raw_elevation_m: f64,
    pub filled_elevation_m: f64,
    pub carved_elevation_m: f64,
    pub is_protected: bool,
}

/// Result of tracing D8 flow from a starting cell in a [`BasinTile`].
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct FlowTrace {
    pub path: Vec<(u32, u32)>,
    pub terminal: (u32, u32),
    pub reached_outlet: bool,
    pub has_cycle: bool,
    pub exited_bounds: bool,
}

/// Trace D8 downstream flow from `(start_local_x, start_local_z)` until reaching an outlet
/// (`flow_dir == 255`), detecting a cycle, or exiting the tile.
pub fn trace_flow_path(tile: &BasinTile, start_local_x: u32, start_local_z: u32) -> FlowTrace {
    let w = tile.width;
    let h = tile.height;
    let n = (w as usize).saturating_mul(h as usize);
    if start_local_x >= w || start_local_z >= h || tile.flow_dir.len() != n {
        return FlowTrace {
            path: Vec::new(),
            terminal: (start_local_x, start_local_z),
            reached_outlet: false,
            has_cycle: false,
            exited_bounds: true,
        };
    }

    let mut visited = vec![false; n];
    let mut path = Vec::new();
    let mut lx = start_local_x;
    let mut lz = start_local_z;

    loop {
        let idx = (lz as usize) * (w as usize) + (lx as usize);
        if visited[idx] {
            return FlowTrace {
                path,
                terminal: (lx, lz),
                reached_outlet: false,
                has_cycle: true,
                exited_bounds: false,
            };
        }
        visited[idx] = true;
        path.push((lx, lz));

        let dir = tile.flow_dir[idx];
        if dir == D8_NO_FLOW {
            return FlowTrace {
                path,
                terminal: (lx, lz),
                reached_outlet: true,
                has_cycle: false,
                exited_bounds: false,
            };
        }
        let Some((dx, dz)) = d8_offset(dir) else {
            return FlowTrace {
                path,
                terminal: (lx, lz),
                reached_outlet: false,
                has_cycle: false,
                exited_bounds: true,
            };
        };
        let nx = i64::from(lx) + i64::from(dx);
        let nz = i64::from(lz) + i64::from(dz);
        if nx < 0 || nz < 0 || nx >= i64::from(w) || nz >= i64::from(h) {
            return FlowTrace {
                path,
                terminal: (lx, lz),
                reached_outlet: false,
                has_cycle: false,
                exited_bounds: true,
            };
        }
        lx = nx as u32;
        lz = nz as u32;
    }
}

/// Solved `1024 m x 1024 m` (`128 x 128 @ 8 m`) regional macro watershed with
/// sub-tile slicing and cross-tile boundary extraction.
#[derive(Debug, Clone, PartialEq)]
pub struct MacroWatershed {
    pub tile: BasinTile,
    pub raw_elevation_m: Vec<f64>,
    pub filled_elevation_m: Vec<f64>,
    pub carved_elevation_m: Vec<f64>,
    pub protected_mask: Vec<bool>,
}

impl MacroWatershed {
    /// World-space inclusive-min / exclusive-max XZ bounds `[min_x, min_z, max_x, max_z]`.
    pub fn world_bounds_xz(&self) -> [f64; 4] {
        let cs = f64::from(self.tile.cell_size_m);
        let min_x = (self.tile.tile_x * i64::from(self.tile.width)) as f64 * cs;
        let min_z = (self.tile.tile_z * i64::from(self.tile.height)) as f64 * cs;
        let max_x = min_x + f64::from(self.tile.width) * cs;
        let max_z = min_z + f64::from(self.tile.height) * cs;
        [min_x, min_z, max_x, max_z]
    }

    /// Borrow as a [`BasinSolveResult`] clone for verification helpers.
    pub fn to_solve_result(&self) -> BasinSolveResult {
        BasinSolveResult {
            tile: self.tile.clone(),
            raw_elevation_m: self.raw_elevation_m.clone(),
            filled_elevation_m: self.filled_elevation_m.clone(),
            carved_elevation_m: self.carved_elevation_m.clone(),
            protected_mask: self.protected_mask.clone(),
        }
    }

    /// Sample macro watershed hydrology at world coordinate `(x_m, z_m)` using Euclidean
    /// cell indexing (zero off-by-one drift across negative coordinates).
    pub fn sample_world(&self, x_m: f64, z_m: f64) -> Option<BasinSample> {
        if !x_m.is_finite() || !z_m.is_finite() {
            return None;
        }
        let cs = f64::from(self.tile.cell_size_m);
        let gx = (x_m / cs).floor() as i64;
        let gz = (z_m / cs).floor() as i64;
        self.sample_global_cell(gx, gz)
    }

    /// Sample macro watershed hydrology at global macro cell `(cell_x, cell_z)`.
    pub fn sample_global_cell(&self, cell_x: i64, cell_z: i64) -> Option<BasinSample> {
        let ox = self.tile.tile_x * i64::from(self.tile.width);
        let oz = self.tile.tile_z * i64::from(self.tile.height);
        let lx = cell_x.checked_sub(ox)?;
        let lz = cell_z.checked_sub(oz)?;
        if lx < 0 || lz < 0 || lx >= i64::from(self.tile.width) || lz >= i64::from(self.tile.height)
        {
            return None;
        }
        let lx_u = lx as u32;
        let lz_u = lz as u32;
        let idx = self.tile.cell_index(lx_u, lz_u)?;
        let cell = self.tile.cell_at(lx_u, lz_u)?;
        Some(BasinSample {
            cell,
            raw_elevation_m: self.raw_elevation_m[idx],
            filled_elevation_m: self.filled_elevation_m[idx],
            carved_elevation_m: self.carved_elevation_m[idx],
            is_protected: self.protected_mask[idx],
        })
    }

    /// Slice a self-contained sub-tile (`cells_per_side x cells_per_side` at macro `8 m`
    /// resolution) directly out of this solved `1024 m` macro watershed.
    ///
    /// Any perimeter cell whose macro flow direction crosses outside the sub-tile is
    /// converted into a terminal `D8_NO_FLOW` (`255`) outlet and exported in `outlets`
    /// with its exact carved riverbed elevation and upstream discharge for cross-tile
    /// continuity.
    pub fn slice_tile(
        &self,
        tile_x: i32,
        tile_z: i32,
        cells_per_side: u32,
    ) -> Result<BasinTile, ReliefError> {
        if cells_per_side == 0 {
            return Err(ReliefError::InvalidTileSize { tile_cells: 0 });
        }
        let macro_ox = self.tile.tile_x * i64::from(self.tile.width);
        let macro_oz = self.tile.tile_z * i64::from(self.tile.height);
        let sub_ox = i64::from(tile_x) * i64::from(cells_per_side);
        let sub_oz = i64::from(tile_z) * i64::from(cells_per_side);

        let sub_max_x = sub_ox + i64::from(cells_per_side);
        let sub_max_z = sub_oz + i64::from(cells_per_side);
        let macro_max_x = macro_ox + i64::from(self.tile.width);
        let macro_max_z = macro_oz + i64::from(self.tile.height);

        if sub_ox < macro_ox || sub_oz < macro_oz || sub_max_x > macro_max_x || sub_max_z > macro_max_z {
            return Err(ReliefError::OutOfTileBounds {
                local_x: cells_per_side,
                local_z: cells_per_side,
                tile_cells: self.tile.width,
            });
        }

        let mut out = BasinTile::new(
            i64::from(tile_x),
            i64::from(tile_z),
            cells_per_side,
            cells_per_side,
            self.tile.cell_size_m,
        )?;

        let mut outlet_map: BTreeMap<(i64, i64), BasinBoundary> = BTreeMap::new();
        for b in &self.tile.outlets {
            if b.cell_x >= sub_ox && b.cell_x < sub_max_x && b.cell_z >= sub_oz && b.cell_z < sub_max_z {
                outlet_map.insert((b.cell_x, b.cell_z), b.clone());
            }
        }

        for lz in 0..cells_per_side {
            let gz = sub_oz + i64::from(lz);
            let mlz = (gz - macro_oz) as u32;
            for lx in 0..cells_per_side {
                let gx = sub_ox + i64::from(lx);
                let mlx = (gx - macro_ox) as u32;

                let s_idx = (lz as usize) * (cells_per_side as usize) + (lx as usize);
                let m_idx = (mlz as usize) * (self.tile.width as usize) + (mlx as usize);

                let m_dir = self.tile.flow_dir[m_idx];
                let mut local_dir = m_dir;
                if let Some((dgx, dgz)) = d8_downstream_cell(gx, gz, m_dir) {
                    if dgx < sub_ox || dgx >= sub_max_x || dgz < sub_oz || dgz >= sub_max_z {
                        local_dir = D8_NO_FLOW;
                        outlet_map
                            .entry((gx, gz))
                            .or_insert_with(|| BasinBoundary {
                                id: format!("macro_slice_exit_{gx}_{gz}"),
                                cell_x: gx,
                                cell_z: gz,
                                elevation_m: self.carved_elevation_m[m_idx],
                                inflow_accum: self.tile.flow_accum[m_idx],
                                is_outlet: true,
                            });
                    }
                }

                out.flow_dir[s_idx] = local_dir;
                out.flow_accum[s_idx] = self.tile.flow_accum[m_idx];
                out.channel_depth_m[s_idx] = self.tile.channel_depth_m[m_idx];
                out.waterfall_drop_m[s_idx] = self.tile.waterfall_drop_m[m_idx];
                out.wetness[s_idx] = self.tile.wetness[m_idx];
            }
        }

        out.outlets = outlet_map.into_values().collect();
        out.waterfalls = self
            .tile
            .waterfalls
            .iter()
            .filter(|wf| {
                wf.cell_x >= sub_ox
                    && wf.cell_x < sub_max_x
                    && wf.cell_z >= sub_oz
                    && wf.cell_z < sub_max_z
            })
            .cloned()
            .collect();

        Ok(out)
    }

    /// Extract cross-tile inflow and outflow [`BasinBoundary`] constraints from this
    /// `1024 m` macro watershed for any sub-tile `(tile_x, tile_z, cell_size_m, cells_per_side)`
    /// (supporting both `8 m` tiles and finer `4 m / 2 m / 1 m` sub-tiles).
    pub fn extract_subtile_boundaries(
        &self,
        tile_x: i32,
        tile_z: i32,
        cell_size_m: f64,
        cells_per_side: u32,
    ) -> Result<Vec<BasinBoundary>, ReliefError> {
        if cells_per_side == 0 {
            return Err(ReliefError::InvalidTileSize { tile_cells: 0 });
        }
        if !cell_size_m.is_finite() || cell_size_m <= 0.0 {
            return Err(ReliefError::InvalidCellSize {
                cell_size_m: format!("{cell_size_m}"),
            });
        }

        let sub_ox = i64::from(tile_x) * i64::from(cells_per_side);
        let sub_oz = i64::from(tile_z) * i64::from(cells_per_side);
        let min_x = sub_ox as f64 * cell_size_m;
        let min_z = sub_oz as f64 * cell_size_m;
        let max_x = (sub_ox + i64::from(cells_per_side)) as f64 * cell_size_m;
        let max_z = (sub_oz + i64::from(cells_per_side)) as f64 * cell_size_m;

        let macro_cs = f64::from(self.tile.cell_size_m);
        let macro_ox = self.tile.tile_x * i64::from(self.tile.width);
        let macro_oz = self.tile.tile_z * i64::from(self.tile.height);

        let inside_subtile_world = |wx: f64, wz: f64| -> bool {
            wx >= min_x && wx < max_x && wz >= min_z && wz < max_z
        };

        // Group sub-tile perimeter cells by macro cell to conserve discharge cleanly
        // when refining from 8 m macro cells to finer sub-tile grids.
        let mut boundaries: BTreeMap<(i64, i64), BasinBoundary> = BTreeMap::new();
        let mut macro_inflow_best: BTreeMap<(i64, i64), (f64, i64, i64, f64, f32)> =
            BTreeMap::new();

        for lz in 0..cells_per_side {
            for lx in 0..cells_per_side {
                let on_edge = lx == 0
                    || lz == 0
                    || lx + 1 == cells_per_side
                    || lz + 1 == cells_per_side;
                if !on_edge {
                    continue;
                }
                let gx = sub_ox + i64::from(lx);
                let gz = sub_oz + i64::from(lz);
                let wx = (gx as f64 + 0.5) * cell_size_m;
                let wz = (gz as f64 + 0.5) * cell_size_m;

                let mx = (wx / macro_cs).floor() as i64;
                let mz = (wz / macro_cs).floor() as i64;
                let mlx = mx - macro_ox;
                let mlz = mz - macro_oz;
                if mlx < 0
                    || mlz < 0
                    || mlx >= i64::from(self.tile.width)
                    || mlz >= i64::from(self.tile.height)
                {
                    continue;
                }
                let m_idx = (mlz as usize) * (self.tile.width as usize) + (mlx as usize);
                if self.protected_mask[m_idx] {
                    continue;
                }

                let m_dir = self.tile.flow_dir[m_idx];
                let exits_subtile = if m_dir == D8_NO_FLOW {
                    true
                } else if let Some((dmx, dmz)) = d8_downstream_cell(mx, mz, m_dir) {
                    let dwx = (dmx as f64 + 0.5) * macro_cs;
                    let dwz = (dmz as f64 + 0.5) * macro_cs;
                    !inside_subtile_world(dwx, dwz)
                } else {
                    false
                };

                if exits_subtile {
                    boundaries.insert(
                        (gx, gz),
                        BasinBoundary {
                            id: format!("macro_exit_{gx}_{gz}"),
                            cell_x: gx,
                            cell_z: gz,
                            elevation_m: self.carved_elevation_m[m_idx],
                            inflow_accum: 0.0,
                            is_outlet: true,
                        },
                    );
                    continue;
                }

                // Sum upstream macro neighbors outside the sub-tile whose D8 arrow enters (mx, mz).
                let mut incoming_accum = 0.0_f32;
                for (dx, dz) in D8_OFFSETS {
                    let nmx = mx + i64::from(dx);
                    let nmz = mz + i64::from(dz);
                    let nmlx = nmx - macro_ox;
                    let nmlz = nmz - macro_oz;
                    if nmlx < 0
                        || nmlz < 0
                        || nmlx >= i64::from(self.tile.width)
                        || nmlz >= i64::from(self.tile.height)
                    {
                        continue;
                    }
                    let nwx = (nmx as f64 + 0.5) * macro_cs;
                    let nwz = (nmz as f64 + 0.5) * macro_cs;
                    if inside_subtile_world(nwx, nwz) {
                        continue;
                    }
                    let n_idx = (nmlz as usize) * (self.tile.width as usize) + (nmlx as usize);
                    if let Some((tx, tz)) = d8_downstream_cell(nmx, nmz, self.tile.flow_dir[n_idx]) {
                        if tx == mx && tz == mz {
                            incoming_accum += self.tile.flow_accum[n_idx];
                        }
                    }
                }

                if incoming_accum > 0.0 {
                    let m_cx = (mx as f64 + 0.5) * macro_cs;
                    let m_cz = (mz as f64 + 0.5) * macro_cs;
                    let dist2 = (wx - m_cx).powi(2) + (wz - m_cz).powi(2);
                    let elev = self.filled_elevation_m[m_idx];
                    match macro_inflow_best.get(&(mx, mz)) {
                        Some(&(best_d2, _, _, _, _)) if dist2 >= best_d2 => {}
                        _ => {
                            macro_inflow_best.insert((mx, mz), (dist2, gx, gz, elev, incoming_accum));
                        }
                    }
                }
            }
        }

        for (_, (_, gx, gz, elev, inflow_accum)) in macro_inflow_best {
            boundaries.entry((gx, gz)).or_insert_with(|| BasinBoundary {
                id: format!("macro_inflow_{gx}_{gz}"),
                cell_x: gx,
                cell_z: gz,
                elevation_m: elev,
                inflow_accum,
                is_outlet: false,
            });
        }

        Ok(boundaries.into_values().collect())
    }

    /// Solve a sub-tile with cross-tile boundary continuity derived automatically from
    /// this `1024 m` macro watershed.
    pub fn solve_subtile(
        &self,
        tile_x: i32,
        tile_z: i32,
        cell_size_m: f64,
        cells_per_side: u32,
        field: &dyn MacroField,
        plan: &ReliefSitePlan,
    ) -> Result<BasinTile, ReliefError> {
        let bnds = self.extract_subtile_boundaries(tile_x, tile_z, cell_size_m, cells_per_side)?;
        let res = solve_basin_detailed(tile_x, tile_z, cell_size_m, cells_per_side, &bnds, field, plan)?;
        Ok(res.tile)
    }

    /// Export boundary handoff records along one cardinal perimeter of this `1024 m` macro tile
    /// for stitching an adjacent `1024 m` macro tile across the shared border.
    ///
    /// Returned records carry the **receiving neighbor cell coordinate** just across `edge`
    /// with `is_outlet = false` and `inflow_accum` equal to the outgoing macro discharge,
    /// ready to pass directly into `solve_macro_watershed` for the adjacent macro tile.
    pub fn extract_edge_boundaries(&self, edge: MacroEdge) -> Vec<BasinBoundary> {
        let w = self.tile.width;
        let h = self.tile.height;
        let ox = self.tile.tile_x * i64::from(w);
        let oz = self.tile.tile_z * i64::from(h);

        let mut incoming_by_target: BTreeMap<(i64, i64), (f64, f32)> = BTreeMap::new();

        let cells: Vec<(u32, u32)> = match edge {
            MacroEdge::North => (0..w).map(|lx| (lx, 0)).collect(),
            MacroEdge::South => (0..w).map(|lx| (lx, h - 1)).collect(),
            MacroEdge::West => (0..h).map(|lz| (0, lz)).collect(),
            MacroEdge::East => (0..h).map(|lz| (w - 1, lz)).collect(),
        };

        let (nx_off, nz_off): (i64, i64) = match edge {
            MacroEdge::North => (0, -1),
            MacroEdge::South => (0, 1),
            MacroEdge::West => (-1, 0),
            MacroEdge::East => (1, 0),
        };

        for (lx, lz) in cells {
            let idx = (lz as usize) * (w as usize) + (lx as usize);
            if self.protected_mask[idx] {
                continue;
            }
            let gx = ox + i64::from(lx);
            let gz = oz + i64::from(lz);
            let dir = self.tile.flow_dir[idx];

            // Either D8 points directly across the edge, or a perimeter exit sits on this edge.
            let target = if let Some((dgx, dgz)) = d8_downstream_cell(gx, gz, dir) {
                let crosses = match edge {
                    MacroEdge::North => dgz < oz,
                    MacroEdge::South => dgz >= oz + i64::from(h),
                    MacroEdge::West => dgx < ox,
                    MacroEdge::East => dgx >= ox + i64::from(w),
                };
                if crosses { Some((dgx, dgz)) } else { None }
            } else if dir == D8_NO_FLOW && self.tile.flow_accum[idx] >= STREAM_INIT_ACCUM {
                Some((gx + nx_off, gz + nz_off))
            } else {
                None
            };

            if let Some(tgt) = target {
                let elev = self.carved_elevation_m[idx];
                let accum = self.tile.flow_accum[idx];
                incoming_by_target
                    .entry(tgt)
                    .and_modify(|(e, a)| {
                        *e = e.min(elev);
                        *a += accum;
                    })
                    .or_insert((elev, accum));
            }
        }

        incoming_by_target
            .into_iter()
            .map(|((cx, cz), (elev, accum))| BasinBoundary {
                id: format!("macro_handoff_{cx}_{cz}"),
                cell_x: cx,
                cell_z: cz,
                elevation_m: elev,
                inflow_accum: accum,
                is_outlet: false,
            })
            .collect()
    }
}

// ---------------------------------------------------------------------------
// Public Entry Points
// ---------------------------------------------------------------------------

/// Solve a single deterministic watershed tile with Priority-Flood depression filling,
/// D8 flow routing, upstream flow accumulation, fluvial valley incision, waterfall drop
/// detection, and riparian wetness.
///
/// Matches the WP-050-E authoritative signature verbatim. Use [`solve_basin_with_boundaries`]
/// when supplying zero or multiple [`BasinBoundary`] constraints.
pub fn solve_basin(
    tile_x: i32,
    tile_z: i32,
    cell_size_m: f64,
    cells_per_side: u32,
    boundaries: &BasinBoundary,
    field: &dyn MacroField,
    plan: &ReliefSitePlan,
) -> BasinTile {
    solve_basin_with_boundaries(
        tile_x,
        tile_z,
        cell_size_m,
        cells_per_side,
        std::slice::from_ref(boundaries),
        field,
        plan,
    )
}

/// Solve a deterministic watershed tile accepting a slice of zero or more cross-tile
/// [`BasinBoundary`] elevation/discharge constraints.
pub fn solve_basin_with_boundaries(
    tile_x: i32,
    tile_z: i32,
    cell_size_m: f64,
    cells_per_side: u32,
    boundaries: &[BasinBoundary],
    field: &dyn MacroField,
    plan: &ReliefSitePlan,
) -> BasinTile {
    match solve_basin_detailed(
        tile_x,
        tile_z,
        cell_size_m,
        cells_per_side,
        boundaries,
        field,
        plan,
    ) {
        Ok(res) => res.tile,
        Err(_) => BasinTile {
            tile_x: i64::from(tile_x),
            tile_z: i64::from(tile_z),
            width: 0,
            height: 0,
            cell_size_m: if cell_size_m.is_finite() && cell_size_m > 0.0 {
                cell_size_m as f32
            } else {
                1.0
            },
            ..BasinTile::default()
        },
    }
}

/// Solve the canonical `1024 m x 1024 m` (`128 x 128 @ 8 m`) macro watershed region at
/// `(macro_tile_x, macro_tile_z)` supporting exact sub-tile slicing and cross-tile
/// boundary continuity.
pub fn solve_macro_watershed(
    macro_tile_x: i32,
    macro_tile_z: i32,
    boundaries: &[BasinBoundary],
    field: &dyn MacroField,
    plan: &ReliefSitePlan,
) -> MacroWatershed {
    let res = solve_basin_detailed(
        macro_tile_x,
        macro_tile_z,
        MACRO_WATERSHED_CELL_SIZE_M,
        MACRO_WATERSHED_CELLS_PER_SIDE,
        boundaries,
        field,
        plan,
    )
    .expect("canonical 128x128 @ 8m macro watershed parameters are always valid");

    MacroWatershed {
        tile: res.tile,
        raw_elevation_m: res.raw_elevation_m,
        filled_elevation_m: res.filled_elevation_m,
        carved_elevation_m: res.carved_elevation_m,
        protected_mask: res.protected_mask,
    }
}

/// Parallel bit-exact equivalent of [`solve_macro_watershed`] for `Sync` fields.
pub(crate) fn solve_macro_watershed_parallel<F: MacroField + Sync>(
    macro_tile_x: i32,
    macro_tile_z: i32,
    boundaries: &[BasinBoundary],
    field: &F,
    plan: &ReliefSitePlan,
) -> MacroWatershed {
    let res = solve_basin_detailed_parallel(
        macro_tile_x,
        macro_tile_z,
        MACRO_WATERSHED_CELL_SIZE_M,
        MACRO_WATERSHED_CELLS_PER_SIDE,
        boundaries,
        field,
        plan,
    )
    .expect("canonical 128x128 @ 8m macro watershed parameters are always valid");

    MacroWatershed {
        tile: res.tile,
        raw_elevation_m: res.raw_elevation_m,
        filled_elevation_m: res.filled_elevation_m,
        carved_elevation_m: res.carved_elevation_m,
        protected_mask: res.protected_mask,
    }
}

fn solve_basin_detailed_parallel<F: MacroField + Sync>(
    tile_x: i32,
    tile_z: i32,
    cell_size_m: f64,
    cells_per_side: u32,
    boundaries: &[BasinBoundary],
    field: &F,
    plan: &ReliefSitePlan,
) -> Result<BasinSolveResult, ReliefError> {
    if cells_per_side == 0 {
        return Err(ReliefError::InvalidTileSize { tile_cells: 0 });
    }
    if !cell_size_m.is_finite() || cell_size_m <= 0.0 {
        return Err(ReliefError::InvalidCellSize {
            cell_size_m: format!("{cell_size_m}"),
        });
    }

    let w = cells_per_side as usize;
    let h = cells_per_side as usize;
    let n = w.checked_mul(h).ok_or(ReliefError::CoordinateOverflow)?;
    let origin_cx = i64::from(tile_x) * i64::from(cells_per_side);
    let origin_cz = i64::from(tile_z) * i64::from(cells_per_side);

    let half_cell = 0.5 * cell_size_m;
    let vol_aabbs: Vec<([f64; 4], f64)> = plan
        .protected_volumes
        .iter()
        .map(|v| {
            let pad = v.clearance_m.max(0.0) + half_cell;
            (v.geometry.bounds_xz(pad), pad)
        })
        .collect();

    let workers = bounded_scope_workers(h.max(1));

    let (samples, raw_elev, protected) = if workers <= 1 || n < 1024 {
        let mut samples = Vec::with_capacity(n);
        let mut raw_elev = Vec::with_capacity(n);
        let mut protected = Vec::with_capacity(n);
        for lz in 0..h {
            let cz = origin_cz + (lz as i64);
            let wz = (cz as f64 + 0.5) * cell_size_m;
            for lx in 0..w {
                let cx = origin_cx + (lx as i64);
                let wx = (cx as f64 + 0.5) * cell_size_m;
                let sample = field.sample_macro(wx, wz);
                let elev = sanitize_f64(sample.elevation);
                let is_p = plan
                    .protected_volumes
                    .iter()
                    .zip(&vol_aabbs)
                    .any(|(vol, &(b, pad))| {
                        !(wx < b[0] - 1e-9
                            || wx > b[2] + 1e-9
                            || wz < b[1] - 1e-9
                            || wz > b[3] + 1e-9)
                            && vol.geometry.contains_xz(wx, wz, pad)
                    });
                samples.push(sample);
                raw_elev.push(elev);
                protected.push(is_p);
            }
        }
        (samples, raw_elev, protected)
    } else {
        let rows_per = h.div_ceil(workers);
        let vol_aabbs_ref = &vol_aabbs;
        let chunks: Vec<(Vec<MacroSample>, Vec<f64>, Vec<bool>)> = std::thread::scope(|scope| {
            let mut handles = Vec::with_capacity(workers);
            for wi in 0..workers {
                let r0 = wi * rows_per;
                if r0 >= h {
                    break;
                }
                let r1 = ((wi + 1) * rows_per).min(h);
                handles.push(scope.spawn(move || {
                    let _pool_guard = WorkerPoolThreadGuard::enter();
                    let count = (r1 - r0) * w;
                    let mut ls = Vec::with_capacity(count);
                    let mut le = Vec::with_capacity(count);
                    let mut lp = Vec::with_capacity(count);
                    for lz in r0..r1 {
                        let cz = origin_cz + (lz as i64);
                        let wz = (cz as f64 + 0.5) * cell_size_m;
                        for lx in 0..w {
                            let cx = origin_cx + (lx as i64);
                            let wx = (cx as f64 + 0.5) * cell_size_m;
                            let sample = field.sample_macro(wx, wz);
                            let elev = sanitize_f64(sample.elevation);
                            let is_p = plan
                                .protected_volumes
                                .iter()
                                .zip(vol_aabbs_ref)
                                .any(|(vol, &(b, pad))| {
                                    !(wx < b[0] - 1e-9
                                        || wx > b[2] + 1e-9
                                        || wz < b[1] - 1e-9
                                        || wz > b[3] + 1e-9)
                                        && vol.geometry.contains_xz(wx, wz, pad)
                                });
                            ls.push(sample);
                            le.push(elev);
                            lp.push(is_p);
                        }
                    }
                    (ls, le, lp)
                }));
            }
            handles
                .into_iter()
                .map(|h| h.join().expect("watershed grid worker panicked"))
                .collect()
        });
        let mut samples = Vec::with_capacity(n);
        let mut raw_elev = Vec::with_capacity(n);
        let mut protected = Vec::with_capacity(n);
        for (ls, le, lp) in chunks {
            samples.extend(ls);
            raw_elev.extend(le);
            protected.extend(lp);
        }
        (samples, raw_elev, protected)
    };

    solve_basin_from_sampled_grid(
        tile_x,
        tile_z,
        cell_size_m,
        cells_per_side,
        boundaries,
        field,
        plan,
        samples,
        raw_elev,
        protected,
    )
}

/// Full watershed solver returning both [`BasinTile`] and authoritative elevation/protection
/// grids (`raw_elevation_m`, `filled_elevation_m`, `carved_elevation_m`, `protected_mask`).
pub fn solve_basin_detailed(
    tile_x: i32,
    tile_z: i32,
    cell_size_m: f64,
    cells_per_side: u32,
    boundaries: &[BasinBoundary],
    field: &dyn MacroField,
    plan: &ReliefSitePlan,
) -> Result<BasinSolveResult, ReliefError> {
    if cells_per_side == 0 {
        return Err(ReliefError::InvalidTileSize { tile_cells: 0 });
    }
    if !cell_size_m.is_finite() || cell_size_m <= 0.0 {
        return Err(ReliefError::InvalidCellSize {
            cell_size_m: format!("{cell_size_m}"),
        });
    }

    let w = cells_per_side as usize;
    let h = cells_per_side as usize;
    let n = w.checked_mul(h).ok_or(ReliefError::CoordinateOverflow)?;
    let origin_cx = i64::from(tile_x) * i64::from(cells_per_side);
    let origin_cz = i64::from(tile_z) * i64::from(cells_per_side);

    // -----------------------------------------------------------------------
    // 1. Sample MacroField & Classify Protected Volumes
    // -----------------------------------------------------------------------
    let mut samples = Vec::with_capacity(n);
    let mut raw_elev = Vec::with_capacity(n);
    let mut protected = Vec::with_capacity(n);

    for lz in 0..h {
        let cz = origin_cz + (lz as i64);
        let wz = (cz as f64 + 0.5) * cell_size_m;
        for lx in 0..w {
            let cx = origin_cx + (lx as i64);
            let wx = (cx as f64 + 0.5) * cell_size_m;
            let sample = field.sample_macro(wx, wz);
            let elev = sanitize_f64(sample.elevation);
            samples.push(sample);
            raw_elev.push(elev);
            protected.push(is_cell_protected(cx, cz, cell_size_m, plan));
        }
    }

    solve_basin_from_sampled_grid(
        tile_x,
        tile_z,
        cell_size_m,
        cells_per_side,
        boundaries,
        field,
        plan,
        samples,
        raw_elev,
        protected,
    )
}

#[allow(clippy::too_many_arguments)]
fn solve_basin_from_sampled_grid(
    tile_x: i32,
    tile_z: i32,
    cell_size_m: f64,
    cells_per_side: u32,
    boundaries: &[BasinBoundary],
    field: &dyn MacroField,
    plan: &ReliefSitePlan,
    samples: Vec<MacroSample>,
    raw_elev: Vec<f64>,
    protected: Vec<bool>,
) -> Result<BasinSolveResult, ReliefError> {
    let w = cells_per_side as usize;
    let h = cells_per_side as usize;
    let n = w * h;
    let origin_cx = i64::from(tile_x) * i64::from(cells_per_side);
    let origin_cz = i64::from(tile_z) * i64::from(cells_per_side);
    let min_x = origin_cx as f64 * cell_size_m;
    let min_z = origin_cz as f64 * cell_size_m;
    let max_x = (origin_cx + i64::from(cells_per_side)) as f64 * cell_size_m;
    let max_z = (origin_cz + i64::from(cells_per_side)) as f64 * cell_size_m;

    // Working elevation grid (starts from raw_elev, incorporates fixed boundary pins).
    let mut working_elev = raw_elev.clone();
    let mut inflow_bonus = vec![0.0_f32; n];
    let mut is_outlet_cell = vec![false; n];
    let mut outlet_max_incision = vec![f64::from(MAX_INCISION_M); n];
    let mut outlet_records: BTreeMap<usize, BasinBoundary> = BTreeMap::new();

    // 1a. Apply explicit BasinBoundary constraints falling inside this tile.
    for b in boundaries {
        let lx = b.cell_x - origin_cx;
        let lz = b.cell_z - origin_cz;
        if lx < 0 || lz < 0 || lx >= (w as i64) || lz >= (h as i64) {
            continue;
        }
        let idx = (lz as usize) * w + (lx as usize);
        if protected[idx] {
            // Never carve or route external drainage into protected hydro volumes.
            continue;
        }
        if b.is_outlet {
            let target_e = if b.elevation_m.is_finite() {
                b.elevation_m.min(working_elev[idx])
            } else {
                working_elev[idx]
            };
            working_elev[idx] = target_e;
            is_outlet_cell[idx] = true;
            outlet_records.insert(
                idx,
                BasinBoundary {
                    id: if b.id.trim().is_empty() {
                        format!("boundary_outlet_{}_{}", b.cell_x, b.cell_z)
                    } else {
                        b.id.clone()
                    },
                    cell_x: b.cell_x,
                    cell_z: b.cell_z,
                    elevation_m: target_e,
                    inflow_accum: sanitize_nonneg_f32(b.inflow_accum),
                    is_outlet: true,
                },
            );
        } else {
            let bonus = sanitize_nonneg_f32(b.inflow_accum);
            if bonus > 0.0 {
                inflow_bonus[idx] += bonus;
            }
            if b.elevation_m.is_finite() && b.elevation_m < working_elev[idx] {
                working_elev[idx] = b.elevation_m;
            }
        }
    }

    // 1b. Apply natural (non-artificial) ReliefSitePlan watershed outlets in or on border of tile.
    let border_tol = 0.5 * cell_size_m + 1e-6;
    for outlet in &plan.watershed_outlets {
        if outlet.is_artificial_hydro {
            // Strict separation: elevated artificial mill canal branches are managed
            // by the hydro ledger and never act as natural valley erosion outlets.
            continue;
        }
        let ox = outlet.position_xyz[0];
        let oz = outlet.position_xyz[2];
        if !ox.is_finite() || !oz.is_finite() {
            continue;
        }
        if ox < min_x - border_tol
            || ox > max_x + border_tol
            || oz < min_z - border_tol
            || oz > max_z + border_tol
        {
            continue;
        }
        let raw_lx = ((ox / cell_size_m).floor() as i64) - origin_cx;
        let raw_lz = ((oz / cell_size_m).floor() as i64) - origin_cz;
        let lx = raw_lx.clamp(0, (w as i64) - 1) as usize;
        let lz = raw_lz.clamp(0, (h as i64) - 1) as usize;
        let idx = lz * w + lx;
        if protected[idx] {
            continue;
        }
        let target_e = outlet
            .target_elevation_m
            .unwrap_or(outlet.position_xyz[1]);
        let pinned_e = if target_e.is_finite() {
            target_e.min(working_elev[idx])
        } else {
            working_elev[idx]
        };
        working_elev[idx] = pinned_e;
        is_outlet_cell[idx] = true;
        if outlet.max_incision_m.is_finite() && outlet.max_incision_m > 0.0 {
            outlet_max_incision[idx] = outlet_max_incision[idx].min(outlet.max_incision_m);
        }
        let gx = origin_cx + (lx as i64);
        let gz = origin_cz + (lz as i64);
        outlet_records.insert(
            idx,
            BasinBoundary {
                id: outlet.id.clone(),
                cell_x: gx,
                cell_z: gz,
                elevation_m: pinned_e,
                inflow_accum: 0.0,
                is_outlet: true,
            },
        );
    }

    // 1c. Leave a newly cut inland depression in the drainage solve even below the sea datum.
    for idx in 0..n {
        let lx = (idx % w) as i64;
        let lz = (idx / w) as i64;
        let gx = origin_cx + lx;
        let gz = origin_cz + lz;
        let x = (gx as f64 + 0.5) * cell_size_m;
        let z = (gz as f64 + 0.5) * cell_size_m;
        if !protected[idx] && field.is_open_sea(x, z, working_elev[idx]) {
            is_outlet_cell[idx] = true;
            outlet_records.entry(idx).or_insert_with(|| BasinBoundary {
                id: format!("sea_outlet_{gx}_{gz}"),
                cell_x: gx,
                cell_z: gz,
                elevation_m: working_elev[idx],
                inflow_accum: 0.0,
                is_outlet: true,
            });
        }
    }

    // 1d. Fallback perimeter outlets iff tile has zero primary outlets (inland standalone tile).
    let has_primary_outlet = is_outlet_cell.iter().any(|&v| v);
    if !has_primary_outlet {
        // First try downhill perimeter cells whose exterior neighbor is <= cell elevation.
        let mut downhill_perim = Vec::new();
        let mut all_perim = Vec::new();
        for lz in 0..h {
            for lx in 0..w {
                let on_edge = lx == 0 || lz == 0 || lx + 1 == w || lz + 1 == h;
                if !on_edge {
                    continue;
                }
                let idx = lz * w + lx;
                if protected[idx] {
                    continue;
                }
                // Do not turn an explicit upstream inflow cell into a fallback outlet
                // if other perimeter exits exist.
                if inflow_bonus[idx] <= 0.0 {
                    all_perim.push((lx, lz, idx));
                }
                let cx = origin_cx + (lx as i64);
                let cz = origin_cz + (lz as i64);
                let mut exterior_lower = false;
                for (dx, dz) in D8_OFFSETS {
                    let nlx = (lx as i64) + i64::from(dx);
                    let nlz = (lz as i64) + i64::from(dz);
                    if nlx >= 0 && nlz >= 0 && nlx < (w as i64) && nlz < (h as i64) {
                        continue;
                    }
                    let ewx = ((cx + i64::from(dx)) as f64 + 0.5) * cell_size_m;
                    let ewz = ((cz + i64::from(dz)) as f64 + 0.5) * cell_size_m;
                    let ext_e = sanitize_f64(field.sample_elevation_m(ewx, ewz));
                    if ext_e <= working_elev[idx] + 1e-6 {
                        exterior_lower = true;
                        break;
                    }
                }
                if exterior_lower && inflow_bonus[idx] <= 0.0 {
                    downhill_perim.push((lx, lz, idx));
                }
            }
        }

        let chosen = if !downhill_perim.is_empty() {
            downhill_perim
        } else if !all_perim.is_empty() {
            all_perim
        } else {
            // Degenerate fallback: entire perimeter (even if protected/inflow)
            let mut any_perim = Vec::new();
            for lz in 0..h {
                for lx in 0..w {
                    if lx == 0 || lz == 0 || lx + 1 == w || lz + 1 == h {
                        any_perim.push((lx, lz, lz * w + lx));
                    }
                }
            }
            any_perim
        };

        for (lx, lz, idx) in chosen {
            is_outlet_cell[idx] = true;
            let gx = origin_cx + (lx as i64);
            let gz = origin_cz + (lz as i64);
            outlet_records.entry(idx).or_insert_with(|| BasinBoundary {
                id: format!("perimeter_outlet_{gx}_{gz}"),
                cell_x: gx,
                cell_z: gz,
                elevation_m: working_elev[idx],
                inflow_accum: 0.0,
                is_outlet: true,
            });
        }
    }

    // -----------------------------------------------------------------------
    // 2. Two-Phase Barnes (2014) Priority-Flood Depression Filling
    // -----------------------------------------------------------------------
    // Phase 1 floods all reachable non-protected cells without ever traversing
    // into protected volumes. Phase 2 floods protected cells (and any islands
    // completely enclosed by protected volumes) strictly outward from Phase 1.
    // Every cell receives `(filled_elev, pf_order, phase)` such that every
    // non-outlet cell has at least one neighbor with `phase[v] <= phase[u]` and
    // `(filled_elev[v], pf_order[v]) < (filled_elev[u], pf_order[u])`.
    let mut filled_elev = working_elev.clone();
    let mut pf_order = vec![u32::MAX; n];
    let mut phase = vec![0u8; n];
    let mut visited = vec![false; n];
    let mut open: BinaryHeap<Reverse<HeapCell>> = BinaryHeap::new();
    let mut pit: VecDeque<usize> = VecDeque::new();
    let mut next_order: u32 = 0;

    // Seed Phase 1 with all non-protected outlets.
    for idx in 0..n {
        if is_outlet_cell[idx] && !protected[idx] {
            visited[idx] = true;
            phase[idx] = 1;
            open.push(Reverse(HeapCell::new(filled_elev[idx], idx)));
        }
    }

    run_barnes_priority_flood_phase(
        w,
        h,
        1,
        true, // restrict traversal to non-protected cells
        &protected,
        &mut filled_elev,
        &mut pf_order,
        &mut phase,
        &mut visited,
        &mut open,
        &mut pit,
        &mut next_order,
    );

    // Seed Phase 2 with all Phase-1 cells bordering at least one unvisited (protected) cell.
    // Keep their existing `pf_order` (< Phase 2) and `filled_elev` so Phase-2 cells always
    // receive strictly greater `pf_order` and `>= filled_elev`.
    let mut phase2_seeds: Vec<usize> = Vec::new();
    for idx in 0..n {
        if !visited[idx] {
            continue;
        }
        let lx = (idx % w) as i64;
        let lz = (idx / w) as i64;
        let mut touches_unvisited = false;
        for (dx, dz) in D8_OFFSETS {
            let nx = lx + i64::from(dx);
            let nz = lz + i64::from(dz);
            if nx >= 0 && nz >= 0 && nx < (w as i64) && nz < (h as i64) {
                let n_idx = (nz as usize) * w + (nx as usize);
                if !visited[n_idx] {
                    touches_unvisited = true;
                    break;
                }
            }
        }
        if touches_unvisited {
            phase2_seeds.push(idx);
        }
    }

    if !phase2_seeds.is_empty() {
        let mut p2_open: BinaryHeap<Reverse<HeapCell>> = BinaryHeap::new();
        let mut p2_pit: VecDeque<usize> = VecDeque::new();
        // Sort seeds deterministically by (filled_elev, pf_order, idx) via heap.
        for s_idx in phase2_seeds {
            p2_open.push(Reverse(HeapCell::new(filled_elev[s_idx], s_idx)));
        }
        while let Some(cur) = pop_next_cell(&mut p2_pit, &mut p2_open) {
            if phase[cur] == 0 {
                // Should not occur; safety guard.
                phase[cur] = 2;
            }
            if pf_order[cur] == u32::MAX {
                pf_order[cur] = next_order;
                next_order += 1;
            }
            let cur_elev = filled_elev[cur];
            let lx = (cur % w) as i64;
            let lz = (cur / w) as i64;
            for (dx, dz) in D8_OFFSETS {
                let nx = lx + i64::from(dx);
                let nz = lz + i64::from(dz);
                if nx < 0 || nz < 0 || nx >= (w as i64) || nz >= (h as i64) {
                    continue;
                }
                let n_idx = (nz as usize) * w + (nx as usize);
                if visited[n_idx] {
                    continue;
                }
                visited[n_idx] = true;
                phase[n_idx] = 2;
                if filled_elev[n_idx] <= cur_elev {
                    filled_elev[n_idx] = cur_elev;
                    p2_pit.push_back(n_idx);
                } else {
                    p2_open.push(Reverse(HeapCell::new(filled_elev[n_idx], n_idx)));
                }
            }
        }
    }

    // Degenerate case: entire tile was protected (Phase 1 was empty). Seed lowest perimeter cells.
    if visited.iter().any(|&v| !v) {
        let mut p3_open: BinaryHeap<Reverse<HeapCell>> = BinaryHeap::new();
        let mut p3_pit: VecDeque<usize> = VecDeque::new();
        for lz in 0..h {
            for lx in 0..w {
                let idx = lz * w + lx;
                if !visited[idx] && (lx == 0 || lz == 0 || lx + 1 == w || lz + 1 == h) {
                    visited[idx] = true;
                    phase[idx] = 2;
                    is_outlet_cell[idx] = true;
                    let gx = origin_cx + (lx as i64);
                    let gz = origin_cz + (lz as i64);
                    outlet_records.entry(idx).or_insert_with(|| BasinBoundary {
                        id: format!("protected_perimeter_outlet_{gx}_{gz}"),
                        cell_x: gx,
                        cell_z: gz,
                        elevation_m: filled_elev[idx],
                        inflow_accum: 0.0,
                        is_outlet: true,
                    });
                    p3_open.push(Reverse(HeapCell::new(filled_elev[idx], idx)));
                }
            }
        }
        run_barnes_priority_flood_phase(
            w,
            h,
            2,
            false,
            &protected,
            &mut filled_elev,
            &mut pf_order,
            &mut phase,
            &mut visited,
            &mut p3_open,
            &mut p3_pit,
            &mut next_order,
        );
    }

    // -----------------------------------------------------------------------
    // 3. Deterministic D8 Flow Routing (Zero Cycles, Zero Uphill Backflow)
    // -----------------------------------------------------------------------
    let mut flow_dir = vec![D8_NO_FLOW; n];
    for lz in 0..h {
        for lx in 0..w {
            let idx = lz * w + lx;
            if is_outlet_cell[idx] {
                flow_dir[idx] = D8_NO_FLOW;
                continue;
            }
            let cur_e = filled_elev[idx];
            let cur_ord = pf_order[idx];
            let cur_phase = phase[idx];

            let mut best_steep: Option<(f64, f64, u32, u8)> = None;
            let mut best_flat: Option<(u32, f64, u8)> = None;

            for (dir_u, &(dx, dz)) in D8_OFFSETS.iter().enumerate() {
                let nx = (lx as i64) + i64::from(dx);
                let nz = (lz as i64) + i64::from(dz);
                if nx < 0 || nz < 0 || nx >= (w as i64) || nz >= (h as i64) {
                    continue;
                }
                let n_idx = (nz as usize) * w + (nx as usize);
                // Phase 1 (non-protected) cells never flow into Phase 2 (protected) cells.
                if phase[n_idx] > cur_phase {
                    continue;
                }
                let n_e = filled_elev[n_idx];
                let n_ord = pf_order[n_idx];

                // Strict lexicographic descent on `(filled_elev, pf_order)` guarantees a DAG.
                if n_e < cur_e {
                    let dist = d8_step_distance(dir_u as u8).unwrap_or(1.0);
                    let slope = (cur_e - n_e) / dist;
                    let candidate = (slope, n_e, n_ord, dir_u as u8);
                    let better = match best_steep {
                        None => true,
                        Some((bs, be, bo, bd)) => {
                            if (slope - bs).abs() > 1e-12 {
                                slope > bs
                            } else if (n_e - be).abs() > 1e-12 {
                                n_e < be
                            } else if n_ord != bo {
                                n_ord < bo
                            } else {
                                (dir_u as u8) < bd
                            }
                        }
                    };
                    if better {
                        best_steep = Some(candidate);
                    }
                } else if n_e == cur_e && n_ord < cur_ord {
                    let dist = d8_step_distance(dir_u as u8).unwrap_or(1.0);
                    let better = match best_flat {
                        None => true,
                        Some((bo, bdist, bd)) => {
                            if n_ord != bo {
                                n_ord < bo
                            } else if (dist - bdist).abs() > 1e-12 {
                                dist < bdist
                            } else {
                                (dir_u as u8) < bd
                            }
                        }
                    };
                    if better {
                        best_flat = Some((n_ord, dist, dir_u as u8));
                    }
                }
            }

            if let Some((_, _, _, d)) = best_steep {
                flow_dir[idx] = d;
            } else if let Some((_, _, d)) = best_flat {
                flow_dir[idx] = d;
            } else {
                // Unreachable under Barnes Priority-Flood invariant, but keep safe.
                flow_dir[idx] = D8_NO_FLOW;
            }
        }
    }

    // -----------------------------------------------------------------------
    // 4. Topological Flow Accumulation (Resolution-Invariant Normalized Area)
    // -----------------------------------------------------------------------
    let mut topo_order: Vec<usize> = (0..n).collect();
    // Downstream-to-upstream order: ascending `(filled_elev, pf_order, idx)`.
    topo_order.sort_by(|&a, &b| {
        filled_elev[a]
            .total_cmp(&filled_elev[b])
            .then_with(|| pf_order[a].cmp(&pf_order[b]))
            .then_with(|| a.cmp(&b))
    });

    let local_area_unit = ((cell_size_m * cell_size_m) / REFERENCE_CELL_AREA_M2) as f32;
    let mut flow_accum = vec![local_area_unit; n];
    for idx in 0..n {
        flow_accum[idx] += inflow_bonus[idx];
    }

    // Traverse upstream-to-downstream (reverse of `topo_order`).
    for &idx in topo_order.iter().rev() {
        let dir = flow_dir[idx];
        if let Some(next) = local_downstream_idx(idx, w, h, dir) {
            flow_accum[next] += flow_accum[idx];
        }
    }

    // Propagate outlet max_incision constraints upstream along the flow tree so each
    // catchment respects its receiving outlet's `max_incision_m`.
    for &idx in &topo_order {
        if let Some(next) = local_downstream_idx(idx, w, h, flow_dir[idx]) {
            outlet_max_incision[idx] = outlet_max_incision[idx].min(outlet_max_incision[next]);
        }
    }

    // -----------------------------------------------------------------------
    // 5. Fluvial Valley Incision + Distance-Field Bank/Alluvial Profiles
    // -----------------------------------------------------------------------
    let mut centerline_depth = vec![0.0_f32; n];
    for idx in 0..n {
        if protected[idx] {
            continue;
        }
        let a = flow_accum[idx];
        if a <= STREAM_INIT_ACCUM * 0.5 {
            continue;
        }
        let sample = samples[idx];
        let step_slope = downstream_reach_slope(idx, w, h, cell_size_m, &flow_dir, &filled_elev);
        // Effective fluvial slope: combines reach drop slope with macro slope and gentle
        // minimum river grade on mature trunks, capped so vertical cliff drops carve a
        // caprock lip notch rather than erasing the cliff face.
        let base_grade = if a >= 12.0 { 0.025 } else { 0.0 };
        let s_eff = step_slope
            .max(f64::from(sample.slope_6m.max(0.0)) * 0.35)
            .max(base_grade)
            .min(0.65);

        let k = sample.lithology.erodibility_k();
        let raw_inc = f64::from(stream_incision_m(k, a, s_eff as f32));
        let init_ramp = smoothstep_f64(
            f64::from(STREAM_INIT_ACCUM) * 0.5,
            f64::from(STREAM_INIT_ACCUM) * 2.5,
            f64::from(a),
        );
        // Hard cliff caprock resists downcutting at waterfall knickpoints, leaving crisp
        // rock ledges while carving an authentic rim notch.
        let cliff_resist = 1.0 - 0.60 * f64::from(sample.cliff_mask.clamp(0.0, 1.0));
        let max_allowed = outlet_max_incision[idx].min(f64::from(MAX_INCISION_M));

        let mut depth = (raw_inc * init_ramp * cliff_resist).clamp(0.0, max_allowed);
        // Never incise dry land below deep submarine floor unless already submerged.
        if filled_elev[idx] > SEA_LEVEL_M {
            let max_above_bed = (filled_elev[idx] - (SEA_LEVEL_M - 1.5)).max(0.0);
            depth = depth.min(max_above_bed);
        } else {
            depth = 0.0;
        }
        centerline_depth[idx] = depth as f32;
    }

    // Distance-field lateral channel carving with alluvial terrace benches (Section 3.3 step 6).
    let mut channel_depth = centerline_depth.clone();
    for idx in 0..n {
        let d_center = centerline_depth[idx];
        if d_center <= 0.05 || protected[idx] {
            continue;
        }
        let half_w = 0.5 * f64::from(channel_width_m(flow_accum[idx]));
        let outer_r = half_w * 1.6;
        let radius_cells = (outer_r / cell_size_m).ceil() as i64;
        if radius_cells <= 0 {
            continue;
        }
        let lx = (idx % w) as i64;
        let lz = (idx / w) as i64;
        let stream_elev = filled_elev[idx];

        let min_nx = (lx - radius_cells).max(0);
        let max_nx = (lx + radius_cells).min((w as i64) - 1);
        let min_nz = (lz - radius_cells).max(0);
        let max_nz = (lz + radius_cells).min((h as i64) - 1);

        for nz in min_nz..=max_nz {
            let dz_m = ((nz - lz) as f64) * cell_size_m;
            for nx in min_nx..=max_nx {
                if nx == lx && nz == lz {
                    continue;
                }
                let n_idx = (nz as usize) * w + (nx as usize);
                if protected[n_idx] || filled_elev[n_idx] <= SEA_LEVEL_M {
                    continue;
                }
                let dx_m = ((nx - lx) as f64) * cell_size_m;
                let dist_m = (dx_m * dx_m + dz_m * dz_m).sqrt();
                if dist_m > outer_r {
                    continue;
                }
                let u = dist_m / half_w;
                let factor = if u <= 1.0 {
                    // Inner wetted channel wall profile.
                    (1.0 - smoothstep_f64(0.15, 1.0, u)).powf(1.25)
                } else {
                    // Outer alluvial terrace shoulder (1.0 < u <= 1.6).
                    0.18 * (1.0 - smoothstep_f64(1.0, 1.6, u))
                };
                if factor <= 1e-4 {
                    continue;
                }
                let target_depth = f64::from(d_center) * factor;
                let target_bed = stream_elev - target_depth;
                // Only carve bank cells standing above the projected valley cross-section
                // so cliff-crest streams never project excavation onto lower cliff faces.
                let bank_elev = filled_elev[n_idx];
                if bank_elev <= target_bed || (bank_elev - stream_elev).abs() > half_w * 0.85 + 8.0 {
                    continue;
                }
                let local_cut = (bank_elev - target_bed)
                    .clamp(0.0, target_depth)
                    .min(outlet_max_incision[n_idx]);
                if (local_cut as f32) > channel_depth[n_idx] {
                    channel_depth[n_idx] = local_cut as f32;
                }
            }
        }
    }

    // -----------------------------------------------------------------------
    // 6. Enforce Downstream Carved-Bed Monotonicity + Waterfall & Plunge Pool
    // -----------------------------------------------------------------------
    let mut carved_elev = enforce_carved_monotonicity(
        w,
        h,
        &topo_order,
        &flow_dir,
        &filled_elev,
        &protected,
        &mut channel_depth,
    );

    // Detect cliff-ledge / fault-scarp waterfalls along incised channels, deepen plunge
    // pools where downhill monotonicity allows, and finalize canonical `WaterfallDrop` list.
    let (waterfall_drop_m, waterfalls) = detect_waterfalls_and_plunge_pools(
        w,
        h,
        origin_cx,
        origin_cz,
        cell_size_m,
        &topo_order,
        &flow_dir,
        &flow_accum,
        &samples,
        &filled_elev,
        &protected,
        &mut channel_depth,
        &mut carved_elev,
        &outlet_max_incision,
    );

    // -----------------------------------------------------------------------
    // 7. Physically Grounded Wetness (`[0.0, 1.0]`)
    // -----------------------------------------------------------------------
    let wetness = compute_wetness(
        w,
        h,
        cell_size_m,
        &samples,
        &flow_dir,
        &flow_accum,
        &filled_elev,
        &channel_depth,
        &waterfall_drop_m,
        &waterfalls,
        origin_cx,
        origin_cz,
        &protected,
    );

    // Finalize outlet records with solved discharge and carved elevation.
    let mut outlets: Vec<BasinBoundary> = outlet_records
        .into_iter()
        .map(|(idx, mut rec)| {
            rec.elevation_m = carved_elev[idx];
            rec.inflow_accum = flow_accum[idx];
            rec.is_outlet = true;
            rec
        })
        .collect();
    outlets.sort_by(|a, b| {
        a.cell_z
            .cmp(&b.cell_z)
            .then_with(|| a.cell_x.cmp(&b.cell_x))
            .then_with(|| a.id.cmp(&b.id))
    });

    let tile = BasinTile {
        tile_x: i64::from(tile_x),
        tile_z: i64::from(tile_z),
        width: cells_per_side,
        height: cells_per_side,
        cell_size_m: cell_size_m as f32,
        flow_dir,
        flow_accum,
        channel_depth_m: channel_depth,
        waterfall_drop_m,
        wetness,
        outlets,
        waterfalls,
    };

    Ok(BasinSolveResult {
        tile,
        raw_elevation_m: raw_elev,
        filled_elevation_m: filled_elev,
        carved_elevation_m: carved_elev,
        protected_mask: protected,
    })
}

// ---------------------------------------------------------------------------
// Internal Algorithm Helpers
// ---------------------------------------------------------------------------

#[derive(Debug, Clone, Copy)]
struct HeapCell {
    elev: f64,
    idx: usize,
}

impl HeapCell {
    #[inline]
    fn new(elev: f64, idx: usize) -> Self {
        Self {
            elev: sanitize_f64(elev),
            idx,
        }
    }
}

impl PartialEq for HeapCell {
    #[inline]
    fn eq(&self, other: &Self) -> bool {
        self.elev.total_cmp(&other.elev) == Ordering::Equal && self.idx == other.idx
    }
}

impl Eq for HeapCell {}

impl PartialOrd for HeapCell {
    #[inline]
    fn partial_cmp(&self, other: &Self) -> Option<Ordering> {
        Some(self.cmp(other))
    }
}

impl Ord for HeapCell {
    #[inline]
    fn cmp(&self, other: &Self) -> Ordering {
        self.elev
            .total_cmp(&other.elev)
            .then_with(|| self.idx.cmp(&other.idx))
    }
}

#[inline]
fn sanitize_f64(v: f64) -> f64 {
    if !v.is_finite() || v == 0.0 {
        0.0
    } else {
        v
    }
}

#[inline]
fn sanitize_nonneg_f32(v: f32) -> f32 {
    if !v.is_finite() || v <= 0.0 {
        0.0
    } else {
        v
    }
}

#[inline]
fn smoothstep_f64(edge0: f64, edge1: f64, x: f64) -> f64 {
    if edge1 <= edge0 {
        return if x >= edge1 { 1.0 } else { 0.0 };
    }
    let t = ((x - edge0) / (edge1 - edge0)).clamp(0.0, 1.0);
    t * t * (3.0 - 2.0 * t)
}

#[inline]
fn local_downstream_idx(idx: usize, w: usize, h: usize, dir: u8) -> Option<usize> {
    let (dx, dz) = d8_offset(dir)?;
    let lx = (idx % w) as i64 + i64::from(dx);
    let lz = (idx / w) as i64 + i64::from(dz);
    if lx < 0 || lz < 0 || lx >= (w as i64) || lz >= (h as i64) {
        None
    } else {
        Some((lz as usize) * w + (lx as usize))
    }
}

#[inline]
fn pop_next_cell(pit: &mut VecDeque<usize>, open: &mut BinaryHeap<Reverse<HeapCell>>) -> Option<usize> {
    if let Some(c) = pit.pop_front() {
        Some(c)
    } else {
        open.pop().map(|Reverse(h)| h.idx)
    }
}

#[allow(clippy::too_many_arguments)]
fn run_barnes_priority_flood_phase(
    w: usize,
    h: usize,
    phase_id: u8,
    skip_protected: bool,
    protected: &[bool],
    filled_elev: &mut [f64],
    pf_order: &mut [u32],
    phase: &mut [u8],
    visited: &mut [bool],
    open: &mut BinaryHeap<Reverse<HeapCell>>,
    pit: &mut VecDeque<usize>,
    next_order: &mut u32,
) {
    while let Some(cur) = pop_next_cell(pit, open) {
        if pf_order[cur] == u32::MAX {
            pf_order[cur] = *next_order;
            *next_order += 1;
        }
        let cur_elev = filled_elev[cur];
        let lx = (cur % w) as i64;
        let lz = (cur / w) as i64;

        for (dx, dz) in D8_OFFSETS {
            let nx = lx + i64::from(dx);
            let nz = lz + i64::from(dz);
            if nx < 0 || nz < 0 || nx >= (w as i64) || nz >= (h as i64) {
                continue;
            }
            let n_idx = (nz as usize) * w + (nx as usize);
            if visited[n_idx] {
                continue;
            }
            if skip_protected && protected[n_idx] {
                continue;
            }
            visited[n_idx] = true;
            phase[n_idx] = phase_id;
            if filled_elev[n_idx] <= cur_elev {
                filled_elev[n_idx] = cur_elev;
                pit.push_back(n_idx);
            } else {
                open.push(Reverse(HeapCell::new(filled_elev[n_idx], n_idx)));
            }
        }
    }
}

/// Reach-averaged downstream slope over 1..=3 D8 steps to avoid single-cell staircase noise.
fn downstream_reach_slope(
    start: usize,
    w: usize,
    h: usize,
    cell_size_m: f64,
    flow_dir: &[u8],
    filled_elev: &[f64],
) -> f64 {
    let mut cur = start;
    let start_e = filled_elev[start];
    let mut dist_m = 0.0;
    let mut max_slope = 0.0_f64;

    for _ in 0..3 {
        let dir = flow_dir[cur];
        let Some(next) = local_downstream_idx(cur, w, h, dir) else {
            break;
        };
        let step_m = d8_step_distance(dir).unwrap_or(1.0) * cell_size_m;
        dist_m += step_m;
        let drop = (start_e - filled_elev[next]).max(0.0);
        if dist_m > 1e-9 {
            max_slope = max_slope.max(drop / dist_m);
        }
        cur = next;
    }
    max_slope
}

/// Enforce downstream monotonicity (`carved_elev[u] >= carved_elev[v]` for every edge `u -> v`)
/// and strictly zero incision on protected cells.
fn enforce_carved_monotonicity(
    w: usize,
    h: usize,
    topo_order: &[usize],
    flow_dir: &[u8],
    filled_elev: &[f64],
    protected: &[bool],
    channel_depth: &mut [f32],
) -> Vec<f64> {
    let n = filled_elev.len();
    let mut carved_elev = filled_elev.to_vec();

    // Traverse downstream-to-upstream (`topo_order` is ascending `(filled_elev, pf_order)`).
    for &idx in topo_order {
        if protected[idx] {
            channel_depth[idx] = 0.0;
            carved_elev[idx] = filled_elev[idx];
            continue;
        }
        let d = sanitize_nonneg_f32(channel_depth[idx]) as f64;
        if let Some(next) = local_downstream_idx(idx, w, h, flow_dir[idx]) {
            let desired_carved = filled_elev[idx] - d;
            let clamped_carved = desired_carved.max(carved_elev[next]);
            let final_depth = (filled_elev[idx] - clamped_carved).max(0.0);
            channel_depth[idx] = final_depth as f32;
            carved_elev[idx] = filled_elev[idx] - final_depth;
        } else {
            // Outlet cell: do not incise below its pinned target elevation.
            channel_depth[idx] = 0.0;
            carved_elev[idx] = filled_elev[idx];
        }
    }
    debug_assert_eq!(carved_elev.len(), n);
    carved_elev
}

#[inline]
fn is_cliff_or_fault_cell(sample: &MacroSample) -> bool {
    sample.cliff_mask >= 0.35
        || sample.fault_offset.abs() >= 1.0
        || matches!(sample.boundary_mode, BoundaryMode::NaturalCliff)
        || sample.slope_2m >= 0.55
}

#[allow(clippy::too_many_arguments)]
fn detect_waterfalls_and_plunge_pools(
    w: usize,
    h: usize,
    origin_cx: i64,
    origin_cz: i64,
    cell_size_m: f64,
    topo_order: &[usize],
    flow_dir: &[u8],
    flow_accum: &[f32],
    samples: &[MacroSample],
    filled_elev: &[f64],
    protected: &[bool],
    channel_depth: &mut [f32],
    carved_elev: &mut [f64],
    outlet_max_incision: &[f64],
) -> (Vec<f32>, Vec<WaterfallDrop>) {
    let n = flow_dir.len();

    // Mark steep waterfall-capable D8 edges along incised non-protected streams.
    let mut is_steep_edge = vec![false; n];
    for idx in 0..n {
        if protected[idx] || flow_accum[idx] < WATERFALL_MIN_ACCUM {
            continue;
        }
        let dir = flow_dir[idx];
        let Some(next) = local_downstream_idx(idx, w, h, dir) else {
            continue;
        };
        if protected[next] {
            continue;
        }
        let drop = (carved_elev[idx] - carved_elev[next]).max(0.0);
        let step_m = d8_step_distance(dir).unwrap_or(1.0) * cell_size_m;
        let slope = drop / step_m;
        let cliff_ctx = is_cliff_or_fault_cell(&samples[idx])
            || is_cliff_or_fault_cell(&samples[next]);

        if drop >= f64::from(WATERFALL_MIN_DROP_M) && (cliff_ctx || slope >= 0.35) {
            is_steep_edge[idx] = true;
        } else if cliff_ctx && slope >= 0.55 {
            // Supports finer cell sizes (1-2 m) where a cliff ledge spans several cells.
            is_steep_edge[idx] = true;
        }
    }

    // Track whether a cell is already part of an upstream steep cascade so each
    // continuous waterfall drop emits from its true crest/lip cell.
    let mut has_steep_upstream = vec![false; n];
    for idx in 0..n {
        if is_steep_edge[idx] {
            if let Some(next) = local_downstream_idx(idx, w, h, flow_dir[idx]) {
                has_steep_upstream[next] = true;
            }
        }
    }

    // First pass: identify candidate `(lip_idx, pool_idx)` spans and apply plunge-pool scour
    // cleanly bounded by downstream carved bed elevation so monotonicity is never violated.
    let mut raw_falls: Vec<(usize, usize)> = Vec::new();
    let max_cascade_horiz_m = (cell_size_m * 2.5).max(16.0);

    // Process upstream-to-downstream so multi-tier cascades remain deterministic.
    let mut consumed_lip = vec![false; n];
    for &start in topo_order.iter().rev() {
        if !is_steep_edge[start] || consumed_lip[start] {
            continue;
        }
        // Only begin a waterfall segment at the crest of a steep drop (or right after
        // a prior tier closed on an >18 m cascade).
        if has_steep_upstream[start] {
            continue;
        }

        let mut lip = start;
        loop {
            if !is_steep_edge[lip] || consumed_lip[lip] || protected[lip] {
                break;
            }
            let mut cur = lip;
            let mut horiz_m = 0.0;
            let lip_y = carved_elev[lip];
            let mut pool = lip;

            while is_steep_edge[cur] {
                let dir = flow_dir[cur];
                let Some(next) = local_downstream_idx(cur, w, h, dir) else {
                    break;
                };
                if protected[next] {
                    break;
                }
                let step_m = d8_step_distance(dir).unwrap_or(1.0) * cell_size_m;
                let next_drop = (lip_y - carved_elev[next]).max(0.0);
                let cur_drop = (lip_y - carved_elev[pool]).max(0.0);

                // If we already have a valid >= 3 m drop and the next cell would push a
                // multi-cell cascade above the 18 m single-tier window, close this tier
                // here and allow a lower stepped cascade tier from `pool`.
                if cur_drop >= f64::from(WATERFALL_MIN_DROP_M)
                    && (next_drop > f64::from(WATERFALL_MAX_SINGLE_TIER_DROP_M)
                        || horiz_m + step_m > max_cascade_horiz_m)
                {
                    break;
                }
                consumed_lip[cur] = true;
                horiz_m += step_m;
                pool = next;
                cur = next;
            }

            if pool != lip {
                let drop = (lip_y - carved_elev[pool]).max(0.0);
                if drop >= f64::from(WATERFALL_MIN_DROP_M) {
                    raw_falls.push((lip, pool));
                }
                if is_steep_edge[pool] && !consumed_lip[pool] {
                    lip = pool;
                    continue;
                }
            }
            break;
        }
    }

    // Apply plunge-pool scour once per unique pool cell (taking max scour if multiple
    // cascades converge on the same plunge pool), clamped by downstream monotonicity.
    let mut pool_scour: BTreeMap<usize, f64> = BTreeMap::new();
    for &(lip, pool) in &raw_falls {
        if protected[pool] || filled_elev[pool] <= SEA_LEVEL_M {
            continue;
        }
        let drop = (carved_elev[lip] - carved_elev[pool]).max(0.0);
        let desired_scour = (0.18 * drop).clamp(0.4, 2.5);
        pool_scour
            .entry(pool)
            .and_modify(|s| *s = s.max(desired_scour))
            .or_insert(desired_scour);
    }
    for (pool, scour) in pool_scour {
        let max_depth = outlet_max_incision[pool].min(f64::from(MAX_INCISION_M));
        let new_depth = (f64::from(channel_depth[pool]) + scour).min(max_depth);
        channel_depth[pool] = new_depth as f32;
    }

    // Re-enforce carved monotonicity after plunge-pool scour so zero pool creates a pit!
    let updated_carved = enforce_carved_monotonicity(
        w,
        h,
        topo_order,
        flow_dir,
        filled_elev,
        protected,
        channel_depth,
    );
    carved_elev.copy_from_slice(&updated_carved);

    // Emit canonical WaterfallDrop records with exact quantized lip/pool elevations.
    let mut waterfall_drop_m = vec![0.0_f32; n];
    let mut waterfalls = Vec::with_capacity(raw_falls.len());
    for (lip, pool) in raw_falls {
        if protected[lip] || protected[pool] {
            continue;
        }
        let lip_y = carved_elev[lip];
        let pool_y = carved_elev[pool];
        let drop_m = (lip_y - pool_y).max(0.0);
        if drop_m < f64::from(WATERFALL_MIN_DROP_M) {
            continue;
        }
        let Ok(lip_y_q) = meters_to_q(lip_y) else {
            continue;
        };
        let Ok(pool_y_q) = meters_to_q(pool_y) else {
            continue;
        };
        if lip_y_q <= pool_y_q {
            continue;
        }
        let quantized_drop = (lip_y_q - pool_y_q).to_meters() as f32;
        if quantized_drop < WATERFALL_MIN_DROP_M {
            continue;
        }
        waterfall_drop_m[lip] = quantized_drop;
        let lx = (lip % w) as i64;
        let lz = (lip / w) as i64;
        waterfalls.push(WaterfallDrop {
            cell_x: origin_cx + lx,
            cell_z: origin_cz + lz,
            lip_y_q,
            pool_y_q,
            drop_m: quantized_drop,
            flow_accum: flow_accum[lip],
        });
    }

    waterfalls.sort_by(|a, b| {
        a.cell_z
            .cmp(&b.cell_z)
            .then_with(|| a.cell_x.cmp(&b.cell_x))
    });

    (waterfall_drop_m, waterfalls)
}

/// Compute physically grounded riparian, flow-accumulation (TWI), and waterfall-spray
/// wetness in `[0.0, 1.0]`.
#[allow(clippy::too_many_arguments)]
fn compute_wetness(
    w: usize,
    h: usize,
    cell_size_m: f64,
    samples: &[MacroSample],
    flow_dir: &[u8],
    flow_accum: &[f32],
    filled_elev: &[f64],
    channel_depth: &[f32],
    waterfall_drop_m: &[f32],
    waterfalls: &[WaterfallDrop],
    origin_cx: i64,
    origin_cz: i64,
    protected: &[bool],
) -> Vec<f32> {
    let n = flow_accum.len();
    let mut is_channel_source = vec![false; n];
    for idx in 0..n {
        if !protected[idx]
            && (channel_depth[idx] >= 0.12
                || flow_accum[idx] >= STREAM_INIT_ACCUM * 2.0
                || filled_elev[idx] <= SEA_LEVEL_M)
        {
            is_channel_source[idx] = true;
        }
    }

    let channel_dist_cells = euclidean_distance_transform_2d(w, h, &is_channel_source);

    // Precompute waterfall spray centers (both lip and pool cell where in-bounds).
    let mut wf_points: Vec<(f64, f64, f64)> = Vec::with_capacity(waterfalls.len() * 2);
    for wf in waterfalls {
        let lx = wf.cell_x - origin_cx;
        let lz = wf.cell_z - origin_cz;
        if lx >= 0 && lz >= 0 && lx < (w as i64) && lz < (h as i64) {
            let spray_r = (8.0 + f64::from(wf.drop_m) * 1.2).clamp(10.0, 28.0);
            wf_points.push((lx as f64, lz as f64, spray_r));
            let lip_idx = (lz as usize) * w + (lx as usize);
            if let Some(next) = local_downstream_idx(lip_idx, w, h, flow_dir[lip_idx]) {
                let plx = (next % w) as f64;
                let plz = (next / w) as f64;
                wf_points.push((plx, plz, spray_r * 1.1));
            }
        }
    }

    let mut wetness = vec![0.0_f32; n];
    for idx in 0..n {
        let macro_w = if samples[idx].wetness.is_finite() {
            f64::from(samples[idx].wetness.clamp(0.0, 1.0))
        } else {
            0.0
        };

        if filled_elev[idx] <= SEA_LEVEL_M && !protected[idx] {
            wetness[idx] = 1.0;
            continue;
        }

        // 1. Topographic Wetness Index: ln((A + 0.5) / tan(beta))
        let local_slope = downstream_reach_slope(idx, w, h, cell_size_m, flow_dir, filled_elev)
            .max(f64::from(samples[idx].slope_6m.max(0.0)) * 0.5)
            .max(0.03);
        let twi = ((f64::from(flow_accum[idx]) + 0.5) / local_slope).ln();
        let w_twi = smoothstep_f64(1.2, 8.5, twi) * 0.52;

        // 2. Active channel + riparian bank proximity
        let w_channel = if !protected[idx] && channel_depth[idx] > 0.0 {
            0.35 + 0.50 * smoothstep_f64(0.0, 2.5, f64::from(channel_depth[idx]))
        } else {
            0.0
        };
        let dist_m = f64::from(channel_dist_cells[idx]) * cell_size_m;
        let w_riparian = if !protected[idx] && dist_m.is_finite() {
            0.48 * (-dist_m / 14.0).exp()
        } else {
            0.0
        };

        // 3. Waterfall mist / plunge pool spray
        let mut w_spray = if !protected[idx] && waterfall_drop_m[idx] > 0.0 {
            0.60
        } else {
            0.0
        };
        if !protected[idx] && !wf_points.is_empty() {
            let lx = (idx % w) as f64;
            let lz = (idx / w) as f64;
            for &(wx, wz, spray_r) in &wf_points {
                let d_m = ((lx - wx).powi(2) + (lz - wz).powi(2)).sqrt() * cell_size_m;
                if d_m < spray_r {
                    let s = 0.55 * (1.0 - smoothstep_f64(0.0, spray_r, d_m));
                    if s > w_spray {
                        w_spray = s;
                    }
                }
            }
        }

        // 4. Coastal splash near sea level (0..2.5 m)
        let w_coast = if !protected[idx] && filled_elev[idx] < 2.5 {
            0.40 * (1.0 - smoothstep_f64(0.0, 2.5, filled_elev[idx]))
        } else {
            0.0
        };

        let combined = if protected[idx] {
            // Protected terrace/flume surface stays dry of diverted natural runoff.
            (0.25 * macro_w + 0.35 * w_twi).clamp(0.0, 0.55)
        } else {
            (0.22 * macro_w + w_twi.max(w_riparian) + 0.45 * w_channel + 0.35 * w_spray + w_coast)
                .clamp(0.0, 1.0)
        };
        wetness[idx] = combined as f32;
    }

    wetness
}

/// Exact `O(w * h)` 2D Euclidean distance transform (Felzenszwalb & Huttenlocher 2012)
/// returning Euclidean distance in cell units to the nearest `true` cell in `mask`.
fn euclidean_distance_transform_2d(w: usize, h: usize, mask: &[bool]) -> Vec<f32> {
    let n = w * h;
    if n == 0 || !mask.iter().any(|&v| v) {
        return vec![f32::INFINITY; n];
    }

    const INF: f64 = 1e18;
    let mut f = vec![INF; n];
    for i in 0..n {
        if mask[i] {
            f[i] = 0.0;
        }
    }

    // 1D squared distance transform along columns (z).
    let mut col_in = vec![0.0; h];
    let mut col_out = vec![0.0; h];
    let mut v = vec![0usize; w.max(h)];
    let mut z = vec![0.0; w.max(h) + 1];

    for x in 0..w {
        for y in 0..h {
            col_in[y] = f[y * w + x];
        }
        dt_1d(&col_in, &mut col_out, &mut v, &mut z);
        for y in 0..h {
            f[y * w + x] = col_out[y];
        }
    }

    // 1D squared distance transform along rows (x).
    let mut row_out = vec![0.0; w];
    let mut out = vec![f32::INFINITY; n];
    for y in 0..h {
        let row_slice = &f[y * w..(y + 1) * w];
        dt_1d(row_slice, &mut row_out, &mut v, &mut z);
        for x in 0..w {
            let sq = row_out[x];
            out[y * w + x] = if sq >= INF * 0.5 {
                f32::INFINITY
            } else {
                sq.max(0.0).sqrt() as f32
            };
        }
    }
    out
}

/// 1D squared Euclidean distance transform in `O(m)` via lower envelope of parabolas.
fn dt_1d(f: &[f64], out: &mut [f64], v: &mut [usize], z: &mut [f64]) {
    let m = f.len();
    if m == 0 {
        return;
    }
    let mut k: usize = 0;
    v[0] = 0;
    z[0] = f64::NEG_INFINITY;
    z[1] = f64::INFINITY;

    for q in 1..m {
        if f[q] >= 1e17 {
            continue;
        }
        // If current hull still holds only an infinite placeholder at v[0], replace it.
        if k == 0 && f[v[0]] >= 1e17 {
            v[0] = q;
            z[0] = f64::NEG_INFINITY;
            z[1] = f64::INFINITY;
            continue;
        }
        let qf = q as f64;
        loop {
            let vk = v[k] as f64;
            let s = ((f[q] + qf * qf) - (f[v[k]] + vk * vk)) / (2.0 * qf - 2.0 * vk);
            if s <= z[k] {
                if k == 0 {
                    v[0] = q;
                    z[0] = f64::NEG_INFINITY;
                    z[1] = f64::INFINITY;
                    break;
                }
                k -= 1;
            } else {
                k += 1;
                v[k] = q;
                z[k] = s;
                z[k + 1] = f64::INFINITY;
                break;
            }
        }
    }

    if f[v[0]] >= 1e17 {
        for slot in out.iter_mut() {
            *slot = 1e18;
        }
        return;
    }

    let mut cur = 0usize;
    for (q, slot) in out.iter_mut().enumerate().take(m) {
        let qf = q as f64;
        while z[cur + 1] < qf {
            cur += 1;
        }
        let d = qf - (v[cur] as f64);
        *slot = d * d + f[v[cur]];
    }
}
