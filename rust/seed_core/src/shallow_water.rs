//! 2D Shallow Water Equations (Saint-Venant) solver (`206A`).
//!
//! Implements a finite-volume HLL Riemann solver with Audusse et al. (2004)
//! well-balanced hydrostatic reconstruction, positivity-preserving wetting-drying,
//! semi-implicit Manning bed friction, gated interior faces, adaptive CFL
//! sub-stepping, and exact integer-milligram mass accounting.
//!
//! Pure simulation boundary: zero rendering or quality-tier coupling.

use serde::{Deserialize, Serialize};
use std::collections::BTreeMap;
use thiserror::Error;

/// Default gravitational acceleration (m/s^2).
pub const DEFAULT_GRAVITY_M_S2: f64 = 9.81;

/// Reference water density in milligrams per cubic meter (`1000 kg/m^3 * 1e6 mg/kg`).
pub const WATER_MG_PER_M3: f64 = 1_000_000_000.0;

/// Dry-bed desingularization threshold (m).
pub const DRY_EPS_M: f64 = 1e-7;

/// Minimum wave-speed denominator (m/s) used for CFL sub-step computation.
const MIN_WAVE_SPEED_MPS: f64 = 1e-6;

/// Safety cap on adaptive sub-steps per `step_swe` call.
const MAX_SUBSTEPS: u32 = 100_000;

/// Cardinal face direction for gated interior interfaces.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, PartialOrd, Ord, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub enum FaceDir {
    East,
    West,
    North,
    South,
}

/// Errors returned by `SweGrid` construction and `step_swe`.
#[derive(Debug, Clone, PartialEq, Error)]
pub enum SweError {
    #[error("negative water depth at cell ({x}, {y}): h = {h} m")]
    NegativeDepth { x: usize, y: usize, h: f64 },
    #[error("non-finite cell state at ({x}, {y})")]
    NonFiniteCell { x: usize, y: usize },
    #[error("invalid grid dimensions: {width}x{height}")]
    InvalidGridDimensions { width: usize, height: usize },
    #[error("cell buffer length {actual} does not match width*height = {expected}")]
    CellCountMismatch { expected: usize, actual: usize },
    #[error("invalid timestep dt_s: {0}")]
    InvalidTimestep(f64),
    #[error("invalid cell spacing dx: {0}")]
    InvalidDx(f64),
    #[error("invalid gravity: {0}")]
    InvalidGravity(f64),
    #[error("invalid CFL number (must be in (0, 0.5]): {0}")]
    InvalidCfl(f64),
    #[error("invalid Manning roughness coefficient: {0}")]
    InvalidManning(f64),
    #[error("invalid rainfall rate (m/s): {0}")]
    InvalidRain(f64),
    #[error("invalid source at ({x}, {y}) with rate {rate_m3_s} m^3/s")]
    InvalidSource {
        x: usize,
        y: usize,
        rate_m3_s: f64,
    },
    #[error("invalid drain at ({x}, {y}) with max_rate {max_rate_m3_s} m^3/s")]
    InvalidDrain {
        x: usize,
        y: usize,
        max_rate_m3_s: f64,
    },
    #[error("invalid gate at ({x}, {y})")]
    InvalidGate { x: usize, y: usize },
    #[error("substep limit ({0}) exceeded during CFL integration")]
    SubstepLimitExceeded(u32),
}

/// Conserved finite-volume state in a single 2D shallow-water cell.
#[derive(Debug, Clone, Copy, PartialEq, Default, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Cell {
    /// Water depth `h >= 0` (m).
    pub h: f64,
    /// X-momentum `h * u` (m^2/s).
    pub hu: f64,
    /// Y-momentum `h * v` (m^2/s).
    pub hv: f64,
    /// Bed elevation `z` (m).
    pub bed: f64,
}

impl Cell {
    /// Construct a dry cell (`h = 0, hu = 0, hv = 0`) at elevation `bed`.
    pub fn dry(bed: f64) -> Self {
        Self {
            h: 0.0,
            hu: 0.0,
            hv: 0.0,
            bed,
        }
    }

    /// Construct a still wet cell (`hu = 0, hv = 0`) with depth `h` on bed `bed`.
    pub fn still(h: f64, bed: f64) -> Self {
        Self {
            h,
            hu: 0.0,
            hv: 0.0,
            bed,
        }
    }

    /// Water surface elevation `h + bed` (m).
    pub fn surface_m(&self) -> f64 {
        self.h + self.bed
    }

    /// Desingularized velocity `(u, v)` in m/s (`(0, 0)` when dry).
    pub fn velocity(&self) -> (f64, f64) {
        if self.h > DRY_EPS_M {
            (self.hu / self.h, self.hv / self.h)
        } else {
            (0.0, 0.0)
        }
    }

    /// Desingularized flow speed `sqrt(u^2 + v^2)` in m/s.
    pub fn speed(&self) -> f64 {
        let (u, v) = self.velocity();
        (u * u + v * v).sqrt()
    }
}

/// Numerical flux across a single cell interface produced by the HLL Riemann solver.
#[derive(Debug, Clone, Copy, PartialEq, Default, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct FaceFlux {
    pub mass_flux: f64,
    pub mom_x_flux: f64,
    pub mom_y_flux: f64,
    pub max_wave_speed: f64,
}

/// Point volumetric inflow source into cell `(x, y)`.
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SweSource {
    pub x: usize,
    pub y: usize,
    pub rate_m3_s: f64,
}

/// Point volumetric outflow drain from cell `(x, y)`.
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SweDrain {
    pub x: usize,
    pub y: usize,
    pub max_rate_m3_s: f64,
}

/// Gated weir/sluice obstacle on an interior face adjacent to `(x, y)`.
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SweGate {
    pub x: usize,
    pub y: usize,
    pub dir: FaceDir,
    pub crest_m: f64,
    pub opening_01: f64,
}

/// 2D uniform Cartesian shallow-water simulation grid.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SweGrid {
    pub width: usize,
    pub height: usize,
    pub dx: f64,
    pub gravity: f64,
    pub cfl: f64,
    pub manning_n: f64,
    pub cells: Vec<Cell>,
    pub gates: Vec<SweGate>,
}

impl SweGrid {
    /// Construct a dry `width x height` grid with uniform bed elevation `bed_m`.
    pub fn new(
        width: usize,
        height: usize,
        dx: f64,
        bed_m: f64,
    ) -> Result<Self, SweError> {
        if width == 0 || height == 0 {
            return Err(SweError::InvalidGridDimensions { width, height });
        }
        if !dx.is_finite() || dx <= 0.0 {
            return Err(SweError::InvalidDx(dx));
        }
        if !bed_m.is_finite() {
            return Err(SweError::NonFiniteCell { x: 0, y: 0 });
        }
        let count = width
            .checked_mul(height)
            .ok_or(SweError::InvalidGridDimensions { width, height })?;
        Ok(Self {
            width,
            height,
            dx,
            gravity: DEFAULT_GRAVITY_M_S2,
            cfl: 0.45,
            manning_n: 0.0,
            cells: vec![Cell::dry(bed_m); count],
            gates: Vec::new(),
        })
    }

    /// Flat index for `(x, y)` if in bounds.
    pub fn index(&self, x: usize, y: usize) -> Option<usize> {
        if x < self.width && y < self.height {
            Some(y * self.width + x)
        } else {
            None
        }
    }

    /// Read-only access to cell `(x, y)`.
    pub fn cell(&self, x: usize, y: usize) -> Option<&Cell> {
        self.index(x, y).and_then(|i| self.cells.get(i))
    }

    /// Mutable access to cell `(x, y)`.
    pub fn cell_mut(&mut self, x: usize, y: usize) -> Option<&mut Cell> {
        self.index(x, y).and_then(|i| self.cells.get_mut(i))
    }

    /// Total water volume on the grid in cubic meters (`m^3`).
    pub fn total_volume_m3(&self) -> f64 {
        let cell_area = self.dx * self.dx;
        let sum_h: f64 = self.cells.iter().map(|c| c.h).sum();
        sum_h * cell_area
    }

    /// Total water mass on the grid in exact integer milligrams (`1 m^3 = 1e9 mg`).
    pub fn total_mass_mg(&self) -> i64 {
        volume_m3_to_water_mg(self.total_volume_m3())
    }
}

/// Diagnostic and conservation summary returned by `step_swe`.
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SweSummary {
    pub substeps: u32,
    pub min_dt: f64,
    pub max_wave_speed: f64,
    pub total_mass_before_mg: i64,
    pub total_mass_after_mg: i64,
    pub injected_mg: i64,
    pub drained_mg: i64,
    pub conservation_error_mg: i64,
    pub max_depth_m: f64,
    pub max_speed_mps: f64,
}

/// Compute the HLL Riemann numerical flux across an interface with unit normal
/// `(normal_x, normal_y)` using Audusse et al. (2004) hydrostatic reconstruction
/// and optional gated crest throttling.
pub fn flux(
    left: &Cell,
    right: &Cell,
    normal_x: f64,
    normal_y: f64,
    gravity: f64,
    gate_crest: Option<f64>,
    gate_opening_01: f64,
) -> FaceFlux {
    let alpha = gate_opening_01.clamp(0.0, 1.0);
    if alpha <= 0.0 || !gravity.is_finite() || gravity <= 0.0 {
        return FaceFlux::default();
    }

    let n_len = (normal_x * normal_x + normal_y * normal_y).sqrt();
    if !n_len.is_finite() || n_len <= 0.0 {
        return FaceFlux::default();
    }
    let nx = normal_x / n_len;
    let ny = normal_y / n_len;

    let z_star = reconstructed_interface_bed(left.bed, right.bed, gate_crest);
    let h_l = (left.h + left.bed - z_star).max(0.0);
    let h_r = (right.h + right.bed - z_star).max(0.0);

    if h_l <= DRY_EPS_M && h_r <= DRY_EPS_M {
        return FaceFlux::default();
    }

    let (u_l, v_l) = left.velocity();
    let (u_r, v_r) = right.velocity();

    let un_l = u_l * nx + v_l * ny;
    let ut_l = -u_l * ny + v_l * nx;
    let un_r = u_r * nx + v_r * ny;
    let ut_r = -u_r * ny + v_r * nx;

    let c_l = (gravity * h_l).sqrt();
    let c_r = (gravity * h_r).sqrt();

    // Positivity-preserving wave-speed estimates (including dry-bed Ritter rarefaction speed).
    let (s_l, s_r) = if h_l <= DRY_EPS_M {
        (un_r - 2.0 * c_r, un_r + c_r)
    } else if h_r <= DRY_EPS_M {
        (un_l - c_l, un_l + 2.0 * c_l)
    } else {
        ((un_l - c_l).min(un_r - c_r), (un_l + c_l).max(un_r + c_r))
    };

    let f_h_l = h_l * un_l;
    let f_mn_l = h_l * un_l * un_l + 0.5 * gravity * h_l * h_l;
    let f_mt_l = h_l * un_l * ut_l;

    let f_h_r = h_r * un_r;
    let f_mn_r = h_r * un_r * un_r + 0.5 * gravity * h_r * h_r;
    let f_mt_r = h_r * un_r * ut_r;

    let (f_h, f_mn, f_mt) = if s_l >= 0.0 {
        (f_h_l, f_mn_l, f_mt_l)
    } else if s_r <= 0.0 {
        (f_h_r, f_mn_r, f_mt_r)
    } else {
        let denom = s_r - s_l;
        if denom <= 0.0 {
            (0.0, 0.5 * (f_mn_l + f_mn_r), 0.0)
        } else {
            let w_r = -s_l / denom;
            let w_sr = (s_l * s_r) / denom;
            let fh = f_h_l + w_r * (f_h_r - f_h_l) + w_sr * (h_r - h_l);
            let fmn = f_mn_l + w_r * (f_mn_r - f_mn_l) + w_sr * (h_r * un_r - h_l * un_l);
            let fmt = f_mt_l + w_r * (f_mt_r - f_mt_l) + w_sr * (h_r * ut_r - h_l * ut_l);
            (fh, fmn, fmt)
        }
    };

    let mom_x = f_mn * nx - f_mt * ny;
    let mom_y = f_mn * ny + f_mt * nx;
    let max_wave_speed = s_l.abs().max(s_r.abs());

    FaceFlux {
        mass_flux: alpha * f_h,
        mom_x_flux: alpha * mom_x,
        mom_y_flux: alpha * mom_y,
        max_wave_speed,
    }
}

/// Advance the 2D shallow-water grid by `dt_s` seconds using adaptive CFL sub-stepping.
pub fn step_swe(
    grid: &mut SweGrid,
    sources: &[SweSource],
    drains: &[SweDrain],
    rain_m_s: f64,
    dt_s: f64,
) -> Result<SweSummary, SweError> {
    validate_inputs(grid, sources, drains, rain_m_s, dt_s)?;

    let gate_map = build_gate_map(grid)?;
    let total_mass_before_mg = grid.total_mass_mg();
    let cell_area = grid.dx * grid.dx;
    let dim_factor = if grid.width > 1 && grid.height > 1 {
        0.5
    } else {
        1.0
    };

    let mut remaining_dt = dt_s;
    let mut substeps: u32 = 0;
    let mut min_dt = f64::INFINITY;
    let mut global_max_wave_speed: f64 = 0.0;
    let mut total_injected_m3: f64 = 0.0;
    let mut total_drained_m3: f64 = 0.0;

    let n_cells = grid.cells.len();
    let x_face_count = grid.width.saturating_sub(1) * grid.height;
    let y_face_count = grid.width * grid.height.saturating_sub(1);

    let mut x_faces: Vec<InteriorFaceEval> = Vec::with_capacity(x_face_count);
    let mut y_faces: Vec<InteriorFaceEval> = Vec::with_capacity(y_face_count);
    let mut outgoing_h = vec![0.0_f64; n_cells];
    let mut out_scale = vec![1.0_f64; n_cells];
    let mut dh = vec![0.0_f64; n_cells];
    let mut dhu = vec![0.0_f64; n_cells];
    let mut dhv = vec![0.0_f64; n_cells];

    while remaining_dt > 1e-15 {
        if substeps >= MAX_SUBSTEPS {
            return Err(SweError::SubstepLimitExceeded(MAX_SUBSTEPS));
        }

        x_faces.clear();
        y_faces.clear();

        let mut step_max_wave = compute_max_cell_wave_speed(grid);

        // Evaluate each interior X-face exactly once.
        for y in 0..grid.height {
            for x in 0..grid.width.saturating_sub(1) {
                let left_idx = y * grid.width + x;
                let right_idx = left_idx + 1;
                let left = grid.cells[left_idx];
                let right = grid.cells[right_idx];
                let (gate_crest, alpha) = gate_map
                    .get(&(x, y, true))
                    .copied()
                    .map(|(c, o)| (Some(c), o))
                    .unwrap_or((None, 1.0));

                let f = flux(&left, &right, 1.0, 0.0, grid.gravity, gate_crest, alpha);
                if f.max_wave_speed > step_max_wave {
                    step_max_wave = f.max_wave_speed;
                }

                let z_star = reconstructed_interface_bed(left.bed, right.bed, gate_crest);
                let h_l_star = (left.h + left.bed - z_star).max(0.0);
                let h_r_star = (right.h + right.bed - z_star).max(0.0);
                let corr_l = hydrostatic_pressure_correction(left.h, h_l_star, grid.gravity, alpha);
                let corr_r =
                    hydrostatic_pressure_correction(right.h, h_r_star, grid.gravity, alpha);

                x_faces.push(InteriorFaceEval {
                    left_idx,
                    right_idx,
                    flux: f,
                    corr_l,
                    corr_r,
                });
            }
        }

        // Evaluate each interior Y-face exactly once.
        for y in 0..grid.height.saturating_sub(1) {
            for x in 0..grid.width {
                let left_idx = y * grid.width + x;
                let right_idx = (y + 1) * grid.width + x;
                let left = grid.cells[left_idx];
                let right = grid.cells[right_idx];
                let (gate_crest, alpha) = gate_map
                    .get(&(x, y, false))
                    .copied()
                    .map(|(c, o)| (Some(c), o))
                    .unwrap_or((None, 1.0));

                let f = flux(&left, &right, 0.0, 1.0, grid.gravity, gate_crest, alpha);
                if f.max_wave_speed > step_max_wave {
                    step_max_wave = f.max_wave_speed;
                }

                let z_star = reconstructed_interface_bed(left.bed, right.bed, gate_crest);
                let h_l_star = (left.h + left.bed - z_star).max(0.0);
                let h_r_star = (right.h + right.bed - z_star).max(0.0);
                let corr_l = hydrostatic_pressure_correction(left.h, h_l_star, grid.gravity, alpha);
                let corr_r =
                    hydrostatic_pressure_correction(right.h, h_r_star, grid.gravity, alpha);

                y_faces.push(InteriorFaceEval {
                    left_idx,
                    right_idx,
                    flux: f,
                    corr_l,
                    corr_r,
                });
            }
        }

        if step_max_wave > global_max_wave_speed {
            global_max_wave_speed = step_max_wave;
        }

        let denom = step_max_wave.max(MIN_WAVE_SPEED_MPS);
        let dt_cfl = (dim_factor * grid.cfl * grid.dx) / denom;
        let dt_sub = remaining_dt.min(dt_cfl);
        let dt_over_dx = dt_sub / grid.dx;

        if dt_sub < min_dt {
            min_dt = dt_sub;
        }

        // Positivity-preserving flux limiter: ensure total outgoing mass from any cell <= cell.h.
        outgoing_h.fill(0.0);
        for face in &x_faces {
            if face.flux.mass_flux > 0.0 {
                outgoing_h[face.left_idx] += dt_over_dx * face.flux.mass_flux;
            } else if face.flux.mass_flux < 0.0 {
                outgoing_h[face.right_idx] += dt_over_dx * (-face.flux.mass_flux);
            }
        }
        for face in &y_faces {
            if face.flux.mass_flux > 0.0 {
                outgoing_h[face.left_idx] += dt_over_dx * face.flux.mass_flux;
            } else if face.flux.mass_flux < 0.0 {
                outgoing_h[face.right_idx] += dt_over_dx * (-face.flux.mass_flux);
            }
        }
        for i in 0..n_cells {
            if outgoing_h[i] > grid.cells[i].h && outgoing_h[i] > 0.0 {
                out_scale[i] = (grid.cells[i].h / outgoing_h[i]).clamp(0.0, 1.0);
            } else {
                out_scale[i] = 1.0;
            }
        }

        dh.fill(0.0);
        dhu.fill(0.0);
        dhv.fill(0.0);

        // Apply interior X-faces symmetrically.
        for face in &x_faces {
            let scale = if face.flux.mass_flux > 0.0 {
                out_scale[face.left_idx]
            } else if face.flux.mass_flux < 0.0 {
                out_scale[face.right_idx]
            } else {
                1.0
            };
            let mf = face.flux.mass_flux * scale;
            dh[face.left_idx] -= dt_over_dx * mf;
            dh[face.right_idx] += dt_over_dx * mf;

            dhu[face.left_idx] -= dt_over_dx * (face.flux.mom_x_flux + face.corr_l);
            dhv[face.left_idx] -= dt_over_dx * face.flux.mom_y_flux;

            dhu[face.right_idx] += dt_over_dx * (face.flux.mom_x_flux + face.corr_r);
            dhv[face.right_idx] += dt_over_dx * face.flux.mom_y_flux;
        }

        // Apply interior Y-faces symmetrically.
        for face in &y_faces {
            let scale = if face.flux.mass_flux > 0.0 {
                out_scale[face.left_idx]
            } else if face.flux.mass_flux < 0.0 {
                out_scale[face.right_idx]
            } else {
                1.0
            };
            let mf = face.flux.mass_flux * scale;
            dh[face.left_idx] -= dt_over_dx * mf;
            dh[face.right_idx] += dt_over_dx * mf;

            dhu[face.left_idx] -= dt_over_dx * face.flux.mom_x_flux;
            dhv[face.left_idx] -= dt_over_dx * (face.flux.mom_y_flux + face.corr_l);

            dhu[face.right_idx] += dt_over_dx * face.flux.mom_x_flux;
            dhv[face.right_idx] += dt_over_dx * (face.flux.mom_y_flux + face.corr_r);
        }

        // Reflective solid outer domain walls (preserves exact lake-at-rest).
        for y in 0..grid.height {
            let left_idx = y * grid.width;
            let right_idx = y * grid.width + (grid.width - 1);
            let h_l = grid.cells[left_idx].h;
            let h_r = grid.cells[right_idx].h;
            dhu[left_idx] += dt_over_dx * (0.5 * grid.gravity * h_l * h_l);
            dhu[right_idx] -= dt_over_dx * (0.5 * grid.gravity * h_r * h_r);
        }
        for x in 0..grid.width {
            let bot_idx = x;
            let top_idx = (grid.height - 1) * grid.width + x;
            let h_b = grid.cells[bot_idx].h;
            let h_t = grid.cells[top_idx].h;
            dhv[bot_idx] += dt_over_dx * (0.5 * grid.gravity * h_b * h_b);
            dhv[top_idx] -= dt_over_dx * (0.5 * grid.gravity * h_t * h_t);
        }

        // Commit hyperbolic update + semi-implicit Manning bed friction.
        let g = grid.gravity;
        let n2 = grid.manning_n * grid.manning_n;
        for i in 0..n_cells {
            let c = &mut grid.cells[i];
            let new_h = (c.h + dh[i]).max(0.0);
            let mut new_hu = c.hu + dhu[i];
            let mut new_hv = c.hv + dhv[i];

            if new_h <= DRY_EPS_M {
                new_hu = 0.0;
                new_hv = 0.0;
            } else if n2 > 0.0 {
                let u = new_hu / new_h;
                let v = new_hv / new_h;
                let speed = (u * u + v * v).sqrt();
                if speed > 0.0 {
                    let h_4_3 = new_h.powf(4.0 / 3.0);
                    let denom_fric = 1.0 + dt_sub * g * n2 * speed / h_4_3;
                    new_hu /= denom_fric;
                    new_hv /= denom_fric;
                }
            }

            c.h = new_h;
            c.hu = new_hu;
            c.hv = new_hv;
        }

        // Apply uniform rainfall.
        if rain_m_s > 0.0 {
            let rain_dh = rain_m_s * dt_sub;
            for c in &mut grid.cells {
                c.h += rain_dh;
            }
            total_injected_m3 += rain_dh * cell_area * (n_cells as f64);
        }

        // Apply point sources.
        for src in sources {
            let idx = src.y * grid.width + src.x;
            let vol = src.rate_m3_s * dt_sub;
            if vol > 0.0 {
                grid.cells[idx].h += vol / cell_area;
                total_injected_m3 += vol;
            }
        }

        // Apply point drains (clamped to available depth).
        for drain in drains {
            let idx = drain.y * grid.width + drain.x;
            let max_dh = (drain.max_rate_m3_s * dt_sub) / cell_area;
            if max_dh > 0.0 {
                let c = &mut grid.cells[idx];
                let removed_dh = max_dh.min(c.h);
                if removed_dh > 0.0 {
                    let prev_h = c.h;
                    c.h = (c.h - removed_dh).max(0.0);
                    if c.h <= DRY_EPS_M || prev_h <= DRY_EPS_M {
                        c.hu = 0.0;
                        c.hv = 0.0;
                    } else {
                        let ratio = c.h / prev_h;
                        c.hu *= ratio;
                        c.hv *= ratio;
                    }
                    total_drained_m3 += removed_dh * cell_area;
                }
            }
        }

        remaining_dt -= dt_sub;
        substeps += 1;
    }

    let total_mass_after_mg = grid.total_mass_mg();
    let injected_mg = volume_m3_to_water_mg(total_injected_m3);
    let drained_mg = volume_m3_to_water_mg(total_drained_m3);
    let expected_after_mg = total_mass_before_mg
        .saturating_add(injected_mg)
        .saturating_sub(drained_mg);
    let conservation_error_mg = total_mass_after_mg.saturating_sub(expected_after_mg);

    let mut max_depth_m: f64 = 0.0;
    let mut max_speed_mps: f64 = 0.0;
    for c in &grid.cells {
        if c.h > max_depth_m {
            max_depth_m = c.h;
        }
        let spd = c.speed();
        if spd > max_speed_mps {
            max_speed_mps = spd;
        }
    }

    Ok(SweSummary {
        substeps,
        min_dt: if min_dt.is_finite() { min_dt } else { 0.0 },
        max_wave_speed: global_max_wave_speed,
        total_mass_before_mg,
        total_mass_after_mg,
        injected_mg,
        drained_mg,
        conservation_error_mg,
        max_depth_m,
        max_speed_mps,
    })
}

#[derive(Debug, Clone, Copy)]
struct InteriorFaceEval {
    left_idx: usize,
    right_idx: usize,
    flux: FaceFlux,
    corr_l: f64,
    corr_r: f64,
}

fn reconstructed_interface_bed(bed_l: f64, bed_r: f64, gate_crest: Option<f64>) -> f64 {
    let base = bed_l.max(bed_r);
    match gate_crest {
        Some(crest) if crest.is_finite() => base.max(crest),
        _ => base,
    }
}

/// Audusse et al. (2004) hydrostatic topography correction combined with the closed-gate
/// reflective wall pressure so lake-at-rest holds identically for any `alpha in [0, 1]`.
fn hydrostatic_pressure_correction(h: f64, h_star: f64, gravity: f64, alpha: f64) -> f64 {
    let half_g = 0.5 * gravity;
    let open_corr = alpha * half_g * (h * h - h_star * h_star);
    let wall_corr = (1.0 - alpha) * half_g * h * h;
    open_corr + wall_corr
}

fn compute_max_cell_wave_speed(grid: &SweGrid) -> f64 {
    let mut max_speed = 0.0_f64;
    for c in &grid.cells {
        if c.h > DRY_EPS_M {
            let (u, v) = c.velocity();
            let wave = u.abs().max(v.abs()) + (grid.gravity * c.h).sqrt();
            if wave > max_speed {
                max_speed = wave;
            }
        }
    }
    max_speed
}

fn volume_m3_to_water_mg(volume_m3: f64) -> i64 {
    if !volume_m3.is_finite() || volume_m3 <= 0.0 {
        return 0;
    }
    let raw = volume_m3 * WATER_MG_PER_M3;
    if !raw.is_finite() {
        return i64::MAX / 2;
    }
    raw.clamp(0.0, (i64::MAX / 2) as f64).round() as i64
}

fn validate_inputs(
    grid: &SweGrid,
    sources: &[SweSource],
    drains: &[SweDrain],
    rain_m_s: f64,
    dt_s: f64,
) -> Result<(), SweError> {
    if grid.width == 0 || grid.height == 0 {
        return Err(SweError::InvalidGridDimensions {
            width: grid.width,
            height: grid.height,
        });
    }
    let expected = grid
        .width
        .checked_mul(grid.height)
        .ok_or(SweError::InvalidGridDimensions {
            width: grid.width,
            height: grid.height,
        })?;
    if grid.cells.len() != expected {
        return Err(SweError::CellCountMismatch {
            expected,
            actual: grid.cells.len(),
        });
    }
    if !dt_s.is_finite() || dt_s <= 0.0 {
        return Err(SweError::InvalidTimestep(dt_s));
    }
    if !grid.dx.is_finite() || grid.dx <= 0.0 {
        return Err(SweError::InvalidDx(grid.dx));
    }
    if !grid.gravity.is_finite() || grid.gravity <= 0.0 {
        return Err(SweError::InvalidGravity(grid.gravity));
    }
    if !grid.cfl.is_finite() || grid.cfl <= 0.0 || grid.cfl > 0.5 {
        return Err(SweError::InvalidCfl(grid.cfl));
    }
    if !grid.manning_n.is_finite() || grid.manning_n < 0.0 {
        return Err(SweError::InvalidManning(grid.manning_n));
    }
    if !rain_m_s.is_finite() || rain_m_s < 0.0 {
        return Err(SweError::InvalidRain(rain_m_s));
    }

    for y in 0..grid.height {
        for x in 0..grid.width {
            let c = grid.cells[y * grid.width + x];
            if !c.h.is_finite() || !c.hu.is_finite() || !c.hv.is_finite() || !c.bed.is_finite() {
                return Err(SweError::NonFiniteCell { x, y });
            }
            if c.h < 0.0 {
                return Err(SweError::NegativeDepth { x, y, h: c.h });
            }
        }
    }

    for src in sources {
        if src.x >= grid.width
            || src.y >= grid.height
            || !src.rate_m3_s.is_finite()
            || src.rate_m3_s < 0.0
        {
            return Err(SweError::InvalidSource {
                x: src.x,
                y: src.y,
                rate_m3_s: src.rate_m3_s,
            });
        }
    }

    for drain in drains {
        if drain.x >= grid.width
            || drain.y >= grid.height
            || !drain.max_rate_m3_s.is_finite()
            || drain.max_rate_m3_s < 0.0
        {
            return Err(SweError::InvalidDrain {
                x: drain.x,
                y: drain.y,
                max_rate_m3_s: drain.max_rate_m3_s,
            });
        }
    }

    Ok(())
}

/// Map `SweGate` entries onto canonical interior faces `(x, y, is_east)`.
fn build_gate_map(grid: &SweGrid) -> Result<BTreeMap<(usize, usize, bool), (f64, f64)>, SweError> {
    let mut map: BTreeMap<(usize, usize, bool), (f64, f64)> = BTreeMap::new();
    for gate in &grid.gates {
        if gate.x >= grid.width
            || gate.y >= grid.height
            || !gate.crest_m.is_finite()
            || !gate.opening_01.is_finite()
            || gate.opening_01 < 0.0
            || gate.opening_01 > 1.0
        {
            return Err(SweError::InvalidGate {
                x: gate.x,
                y: gate.y,
            });
        }
        let key = match gate.dir {
            FaceDir::East => {
                if gate.x + 1 >= grid.width {
                    return Err(SweError::InvalidGate {
                        x: gate.x,
                        y: gate.y,
                    });
                }
                (gate.x, gate.y, true)
            }
            FaceDir::West => {
                if gate.x == 0 {
                    return Err(SweError::InvalidGate {
                        x: gate.x,
                        y: gate.y,
                    });
                }
                (gate.x - 1, gate.y, true)
            }
            FaceDir::North => {
                if gate.y + 1 >= grid.height {
                    return Err(SweError::InvalidGate {
                        x: gate.x,
                        y: gate.y,
                    });
                }
                (gate.x, gate.y, false)
            }
            FaceDir::South => {
                if gate.y == 0 {
                    return Err(SweError::InvalidGate {
                        x: gate.x,
                        y: gate.y,
                    });
                }
                (gate.x, gate.y - 1, false)
            }
        };

        map.entry(key)
            .and_modify(|(crest, opening)| {
                *crest = crest.max(gate.crest_m);
                *opening = opening.min(gate.opening_01);
            })
            .or_insert((gate.crest_m, gate.opening_01));
    }
    Ok(map)
}
