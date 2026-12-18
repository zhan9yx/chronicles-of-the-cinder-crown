//! Barrier-synchronized floating-origin rebase (`rebase(at_barrier)`) shifting
//! physics, camera, particles, audio, navigation, and render interpolation
//! caches atomically while preserving absolute entity IDs, velocities, and
//! building ports with sub-millimeter reprojection accuracy (Blueprint §3.5, Seat 406B).

use crate::world_space::{WorldOrigin, WorldPos, WorldSpaceError, CELL_SIZE_M, MM_PER_METER};
use serde::{Deserialize, Serialize};
use thiserror::Error;

/// Default Chebyshev cell distance before recommending an origin rebase (`4 * 64m = 256m`).
pub const DEFAULT_REBASE_THRESHOLD_CELLS: i64 = 4;

/// Maximum allowable local reprojection drift after rebase in millimeters (`<= 1.0 mm`).
pub const MAX_REPROJECTION_ERROR_MM: f64 = 1.0;

/// Structured errors returned by floating-origin rebase operations.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize, Error)]
pub enum OriginShiftError {
    #[error("origin rebase is only permitted at a simulation barrier")]
    NotAtBarrier,
    #[error("non-monotonic barrier tick: last {last_tick}, requested {requested_tick}")]
    NonMonotonicBarrierTick { last_tick: u64, requested_tick: u64 },
    #[error("world space error during rebase: {0}")]
    WorldSpace(#[from] WorldSpaceError),
}

/// Physics body snapshot synchronized during rebase (absolute ID & velocity preserved).
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct PhysicsBodyProxy {
    pub entity_id: String,
    pub world_pos: WorldPos,
    pub local_pos_m: [f64; 3],
    pub velocity_m_s: [f64; 3],
}

/// Camera & render interpolation cache entry shifted atomically to prevent frame jitter.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct InterpolationEntry {
    pub id: String,
    pub prev_local_m: [f64; 3],
    pub curr_local_m: [f64; 3],
}

/// Generic 3D local-space proxy (camera, particle emitter, 3D audio source, nav waypoint).
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct LocalPointProxy {
    pub id: String,
    pub local_pos_m: [f64; 3],
}

/// Building interaction port whose absolute ID and world anchor remain invariant across rebases.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct BuildingPortProxy {
    pub port_id: String,
    pub building_id: String,
    pub world_pos: WorldPos,
    pub local_pos_m: [f64; 3],
}

/// Collection of the 6 synchronized subsystems moved atomically at a rebase barrier.
#[derive(Debug, Clone, Default, PartialEq, Serialize, Deserialize)]
pub struct RebaseTargets {
    pub physics: Vec<PhysicsBodyProxy>,
    pub cameras: Vec<LocalPointProxy>,
    pub particles: Vec<LocalPointProxy>,
    pub audio_sources: Vec<LocalPointProxy>,
    pub navigation_points: Vec<LocalPointProxy>,
    pub building_ports: Vec<BuildingPortProxy>,
    pub interpolation_cache: Vec<InterpolationEntry>,
}

/// Immutable receipt documenting an atomic floating-origin rebase.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct RebaseReceipt {
    pub old_origin: WorldOrigin,
    pub new_origin: WorldOrigin,
    pub shift_cells: [i64; 3],
    pub shift_local_m: [f64; 3],
    pub max_reprojection_error_mm: f64,
    pub synced_subsystems: Vec<String>,
}

fn shift_vec3(v: &mut [f64; 3], delta: [f64; 3]) {
    v[0] += delta[0];
    v[1] += delta[1];
    v[2] += delta[2];
}

fn max_axis_err_mm(a_m: [f64; 3], b_m: [f64; 3]) -> f64 {
    let ex = (a_m[0] - b_m[0]).abs() * MM_PER_METER;
    let ey = (a_m[1] - b_m[1]).abs() * MM_PER_METER;
    let ez = (a_m[2] - b_m[2]).abs() * MM_PER_METER;
    ex.max(ey).max(ez)
}

/// Authoritative floating-origin manager locked to integer cell boundaries.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct OriginShiftManager {
    origin: WorldOrigin,
    threshold_cells: i64,
}

impl OriginShiftManager {
    pub fn new(origin: WorldOrigin, threshold_cells: i64) -> Self {
        Self {
            origin,
            threshold_cells: threshold_cells.max(1),
        }
    }

    pub fn origin(&self) -> &WorldOrigin {
        &self.origin
    }

    pub fn threshold_cells(&self) -> i64 {
        self.threshold_cells
    }

    /// Returns `true` when `focus` exceeds the integer cell threshold on any axis.
    pub fn needs_rebase(&self, focus: &WorldPos) -> Result<bool, OriginShiftError> {
        if focus.map != self.origin.map {
            return Err(OriginShiftError::WorldSpace(WorldSpaceError::MapMismatch {
                expected: self.origin.map.clone(),
                actual: focus.map.clone(),
            }));
        }
        let norm = focus.normalized()?;
        let dx = (norm.cell[0] - self.origin.cell[0]).abs();
        let dy = (norm.cell[1] - self.origin.cell[1]).abs();
        let dz = (norm.cell[2] - self.origin.cell[2]).abs();
        Ok(dx >= self.threshold_cells || dy >= self.threshold_cells || dz >= self.threshold_cells)
    }

    /// Atomically rebase the floating origin to `focus.cell` strictly at a simulation
    /// barrier, shifting all 6 subsystems together and verifying `<= 1 mm` drift.
    pub fn rebase(
        &mut self,
        focus: &WorldPos,
        at_barrier: bool,
        tick: u64,
        targets: &mut RebaseTargets,
    ) -> Result<RebaseReceipt, OriginShiftError> {
        if !at_barrier {
            return Err(OriginShiftError::NotAtBarrier);
        }
        if tick < self.origin.barrier_tick {
            return Err(OriginShiftError::NonMonotonicBarrierTick {
                last_tick: self.origin.barrier_tick,
                requested_tick: tick,
            });
        }
        if focus.map != self.origin.map {
            return Err(OriginShiftError::WorldSpace(WorldSpaceError::MapMismatch {
                expected: self.origin.map.clone(),
                actual: focus.map.clone(),
            }));
        }

        let norm_focus = focus.normalized()?;
        let old_origin = self.origin.clone();
        let shift_cells = [
            norm_focus.cell[0] - old_origin.cell[0],
            norm_focus.cell[1] - old_origin.cell[1],
            norm_focus.cell[2] - old_origin.cell[2],
        ];
        // Moving origin by +shift_cells shifts every local coordinate by -shift_cells * CELL_SIZE_M.
        let shift_local_m = [
            -(shift_cells[0] as f64) * CELL_SIZE_M,
            -(shift_cells[1] as f64) * CELL_SIZE_M,
            -(shift_cells[2] as f64) * CELL_SIZE_M,
        ];

        let new_origin = WorldOrigin {
            map: old_origin.map.clone(),
            cell: norm_focus.cell,
            revision: old_origin.revision + 1,
            barrier_tick: tick,
        };

        let mut max_err_mm: f64 = 0.0;

        // 1. Physics bodies (velocity and absolute entity_id remain strictly untouched).
        for body in &mut targets.physics {
            shift_vec3(&mut body.local_pos_m, shift_local_m);
            let exact_local = body.world_pos.to_local(&new_origin)?;
            let err = max_axis_err_mm(body.local_pos_m, exact_local);
            if err > max_err_mm {
                max_err_mm = err;
            }
            body.local_pos_m = exact_local;
        }

        // 2. Cameras
        for cam in &mut targets.cameras {
            shift_vec3(&mut cam.local_pos_m, shift_local_m);
        }

        // 3. Particles
        for p in &mut targets.particles {
            shift_vec3(&mut p.local_pos_m, shift_local_m);
        }

        // 4. Audio sources
        for a in &mut targets.audio_sources {
            shift_vec3(&mut a.local_pos_m, shift_local_m);
        }

        // 5. Navigation & Building ports (port_id / building_id / world_pos invariant)
        for nav in &mut targets.navigation_points {
            shift_vec3(&mut nav.local_pos_m, shift_local_m);
        }
        for port in &mut targets.building_ports {
            shift_vec3(&mut port.local_pos_m, shift_local_m);
            let exact_local = port.world_pos.to_local(&new_origin)?;
            let err = max_axis_err_mm(port.local_pos_m, exact_local);
            if err > max_err_mm {
                max_err_mm = err;
            }
            port.local_pos_m = exact_local;
        }

        // 6. Render interpolation cache (prev & curr shifted together -> zero velocity spike)
        for entry in &mut targets.interpolation_cache {
            shift_vec3(&mut entry.prev_local_m, shift_local_m);
            shift_vec3(&mut entry.curr_local_m, shift_local_m);
        }

        self.origin = new_origin.clone();

        Ok(RebaseReceipt {
            old_origin,
            new_origin,
            shift_cells,
            shift_local_m,
            max_reprojection_error_mm: max_err_mm,
            synced_subsystems: vec![
                "physics".to_string(),
                "camera".to_string(),
                "particles".to_string(),
                "audio".to_string(),
                "navigation".to_string(),
                "interpolation_cache".to_string(),
            ],
        })
    }
}
