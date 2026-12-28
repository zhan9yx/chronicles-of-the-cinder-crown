//! Deterministic XPBD cloth physics solver and outfit soft-zone synergy
//! for Chronicles of the Cinder Crown (M2 Wave 214A).
//!
//! Integrates with Turn 24 `outfit.rs` soft zones (`cape`, `cloak`, `skirt`,
//! `ribbon`, `scarf`) while guaranteeing:
//! - Exact 0.0 pin drift on pinned vertices across movement, LOD switches, and teleports.
//! - Deterministic fixed-step XPBD constraint iteration (zero non-deterministic maps).
//! - Body capsule, sphere, equipment SDF box, neck keepout, and self-collision projection.
//! - Physical wetness mass/drag and frozen stiffness modulation.

use crate::outfit::{ALLOWED_CLOTH_SOCKETS, ClothPanelSpec};
use serde::{Deserialize, Serialize};

/// Default gravity vector in meters per second squared.
pub const DEFAULT_GRAVITY_MPS2: [f32; 3] = [0.0, -9.81, 0.0];

/// Default fixed-step substep count for near-field XPBD simulation.
pub const DEFAULT_XPBD_SUBSTEPS: u32 = 8;

/// Default constraint projection iterations per substep.
pub const DEFAULT_XPBD_ITERATIONS: u32 = 10;

/// Maximum stretch ratio enforced by the strain-limiting pass.
pub const MAX_ALLOWED_STRETCH_RATIO: f32 = 1.12;

/// Maximum allowed vertex velocity magnitude (m/s) to prevent numerical blowup.
pub const MAX_VERTEX_SPEED_MPS: f32 = 25.0;

/// Near-field vs far-field cloth simulation LOD mode.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
pub enum ClothLodMode {
    /// Full fixed-step XPBD vertex simulation with collider and self-collision projection.
    NearXpbd,
    /// Lightweight deterministic bone + harmonic wind deflection with exact pin locking.
    FarBoneWind,
}

/// Turn 24 `outfit.rs` soft-cloth zones eligible for XPBD cloth simulation.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
pub enum ClothSoftZone {
    Cape,
    Cloak,
    Skirt,
    Ribbon,
    Scarf,
}

impl ClothSoftZone {
    /// Canonical lowercase identifier matching `outfit.rs` and `wearable_fitter.gd`.
    pub fn as_str(self) -> &'static str {
        match self {
            Self::Cape => "cape",
            Self::Cloak => "cloak",
            Self::Skirt => "skirt",
            Self::Ribbon => "ribbon",
            Self::Scarf => "scarf",
        }
    }

    /// Default canonical humanoid socket anchor from `outfit::ALLOWED_CLOTH_SOCKETS`.
    pub fn default_socket_id(self) -> &'static str {
        match self {
            Self::Cape | Self::Cloak => "cape.root",
            Self::Skirt => "pelvis",
            Self::Ribbon => "back.high",
            Self::Scarf => "neck",
        }
    }

    /// Resolves a soft zone from a zone ID string.
    pub fn from_zone_id(zone_id: &str) -> Option<Self> {
        let lower = zone_id.trim().to_ascii_lowercase();
        if lower.contains("cape") {
            Some(Self::Cape)
        } else if lower.contains("cloak") {
            Some(Self::Cloak)
        } else if lower.contains("skirt") {
            Some(Self::Skirt)
        } else if lower.contains("ribbon") || lower.contains("sash") || lower.contains("banner") {
            Some(Self::Ribbon)
        } else if lower.contains("scarf") {
            Some(Self::Scarf)
        } else {
            None
        }
    }
}

/// Exact pin binding for a cloth vertex in the host pose's local frame.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct ClothPin {
    pub vertex_index: usize,
    pub local_offset: [f32; 3],
    pub socket_id: String,
}

/// XPBD distance constraint (used for stretch, bend, and seam constraints).
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
pub struct DistanceConstraint {
    pub a: usize,
    pub b: usize,
    pub rest_length_m: f32,
    pub compliance: f32,
}

/// Collision primitive checked against cloth vertices.
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
pub enum ClothCollider {
    Capsule {
        a: [f32; 3],
        b: [f32; 3],
        radius: f32,
    },
    Sphere {
        center: [f32; 3],
        radius: f32,
    },
    EquipmentSdfBox {
        center: [f32; 3],
        half_extents: [f32; 3],
    },
    NeckKeepout {
        center: [f32; 3],
        radius: f32,
    },
}

/// Host character or prop rigid pose transform for pinning and rest-space reference.
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
pub struct ClothPose {
    pub root_position: [f32; 3],
    pub basis_x: [f32; 3],
    pub basis_y: [f32; 3],
    pub basis_z: [f32; 3],
}

impl Default for ClothPose {
    fn default() -> Self {
        Self::identity()
    }
}

impl ClothPose {
    pub fn identity() -> Self {
        Self {
            root_position: [0.0, 0.0, 0.0],
            basis_x: [1.0, 0.0, 0.0],
            basis_y: [0.0, 1.0, 0.0],
            basis_z: [0.0, 0.0, 1.0],
        }
    }

    pub fn from_position(root_position: [f32; 3]) -> Self {
        Self {
            root_position,
            ..Self::identity()
        }
    }

    pub fn from_position_yaw(root_position: [f32; 3], yaw_rad: f32) -> Self {
        let (s, c) = yaw_rad.sin_cos();
        Self {
            root_position,
            basis_x: [c, 0.0, -s],
            basis_y: [0.0, 1.0, 0.0],
            basis_z: [s, 0.0, c],
        }
    }

    #[inline]
    pub fn transform_point(&self, local: [f32; 3]) -> [f32; 3] {
        [
            self.root_position[0]
                + self.basis_x[0] * local[0]
                + self.basis_y[0] * local[1]
                + self.basis_z[0] * local[2],
            self.root_position[1]
                + self.basis_x[1] * local[0]
                + self.basis_y[1] * local[1]
                + self.basis_z[1] * local[2],
            self.root_position[2]
                + self.basis_x[2] * local[0]
                + self.basis_y[2] * local[1]
                + self.basis_z[2] * local[2],
        ]
    }

    #[inline]
    pub fn transform_direction(&self, dir: [f32; 3]) -> [f32; 3] {
        [
            self.basis_x[0] * dir[0] + self.basis_y[0] * dir[1] + self.basis_z[0] * dir[2],
            self.basis_x[1] * dir[0] + self.basis_y[1] * dir[1] + self.basis_z[1] * dir[2],
            self.basis_x[2] * dir[0] + self.basis_y[2] * dir[1] + self.basis_z[2] * dir[2],
        ]
    }
}

/// Pure-data XPBD cloth asset descriptor.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct ClothAsset {
    pub id: String,
    pub soft_zone: ClothSoftZone,
    pub rest_positions: Vec<[f32; 3]>,
    pub pins: Vec<ClothPin>,
    pub stretch_constraints: Vec<DistanceConstraint>,
    pub bend_constraints: Vec<DistanceConstraint>,
    pub seam_constraints: Vec<DistanceConstraint>,
    pub thickness_m: f32,
    pub triangles: Vec<[usize; 3]>,
    pub wet_mass_factor: f32,
    pub frozen_stiffness_factor: f32,
}

/// Mutable runtime simulation state for a cloth instance.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct ClothState {
    pub positions: Vec<[f32; 3]>,
    pub prev_positions: Vec<[f32; 3]>,
    pub velocities: Vec<[f32; 3]>,
    pub inv_masses: Vec<f32>,
    pub lod_mode: ClothLodMode,
    pub sim_time_s: f32,
    pub step_count: u64,
    pub last_pose: ClothPose,
}

/// Diagnostic metrics emitted by every `advance()` step.
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
pub struct ClothStepDiagnostics {
    pub pin_drift_m: f32,
    pub max_stretch_ratio: f32,
    pub negative_area_triangles: usize,
    pub wall_penetrations: usize,
    pub neck_penetrations: usize,
    pub self_collision_corrections: usize,
    pub lod_mode: ClothLodMode,
    pub effective_mass_factor: f32,
    pub effective_stiffness_factor: f32,
    pub max_vertex_speed_mps: f32,
}

impl ClothState {
    /// Initializes a clean rest-pose state for the given cloth asset and world pose.
    pub fn from_asset(asset: &ClothAsset, pose: &ClothPose) -> Self {
        let n = asset.rest_positions.len();
        let mut positions = Vec::with_capacity(n);
        for p in &asset.rest_positions {
            positions.push(pose.transform_point(*p));
        }

        let mut inv_masses = vec![1.0_f32; n];
        for pin in &asset.pins {
            if pin.vertex_index < n {
                inv_masses[pin.vertex_index] = 0.0;
                positions[pin.vertex_index] = pose.transform_point(pin.local_offset);
            }
        }

        Self {
            prev_positions: positions.clone(),
            positions,
            velocities: vec![[0.0, 0.0, 0.0]; n],
            inv_masses,
            lod_mode: ClothLodMode::NearXpbd,
            sim_time_s: 0.0,
            step_count: 0,
            last_pose: *pose,
        }
    }
}

impl ClothAsset {
    /// Builds a cloth asset directly from a Turn 24 `outfit.rs` `ClothPanelSpec`.
    pub fn from_outfit_panel(panel: &ClothPanelSpec) -> Self {
        let cols = (panel.grid_cols as usize).clamp(4, 16);
        let rows = (panel.grid_rows as usize).clamp(4, 16);
        let soft_zone = ClothSoftZone::from_zone_id(&panel.zone_id).unwrap_or(ClothSoftZone::Cape);
        let socket_id = if ALLOWED_CLOTH_SOCKETS.contains(&panel.socket_id.as_str()) {
            panel.socket_id.as_str()
        } else {
            soft_zone.default_socket_id()
        };

        let (width_m, height_m, top_y, back_z) = match soft_zone {
            ClothSoftZone::Cape => (0.54, 0.96, 1.38, -0.18),
            ClothSoftZone::Cloak => (0.68, 1.12, 1.40, -0.19),
            ClothSoftZone::Skirt => (0.58, 0.56, 0.90, -0.16),
            ClothSoftZone::Ribbon => (0.18, 0.72, 1.24, -0.18),
            ClothSoftZone::Scarf => (0.24, 0.64, 1.42, -0.15),
        };

        build_vertical_grid_asset(
            &panel.zone_id,
            soft_zone,
            socket_id,
            cols,
            rows,
            width_m,
            height_m,
            top_y,
            back_z,
            0.015,
            2.4,
            18.0,
            true,
        )
    }

    /// Canonical benchmark 1: horizontal flag pinned along the left flagpole edge (`x = 0`).
    pub fn flag() -> Self {
        let cols = 9usize;
        let rows = 6usize;
        let width_m = 1.20_f32;
        let height_m = 0.75_f32;
        let base_y = 2.0_f32;

        let mut rest_positions = Vec::with_capacity(cols * rows);
        let mut pins = Vec::new();
        for r in 0..rows {
            let v = r as f32 / (rows - 1) as f32;
            let y = base_y + (1.0 - v) * height_m;
            for c in 0..cols {
                let u = c as f32 / (cols - 1) as f32;
                let x = u * width_m;
                let pos = [x, y, 0.0];
                let idx = r * cols + c;
                rest_positions.push(pos);
                if c == 0 {
                    pins.push(ClothPin {
                        vertex_index: idx,
                        local_offset: pos,
                        socket_id: "back.high".to_string(),
                    });
                }
            }
        }

        let (stretch, bend, seam, triangles) =
            build_grid_topology(cols, rows, &rest_positions, 0.00015, 0.004, false);

        Self {
            id: "benchmark_flag".to_string(),
            soft_zone: ClothSoftZone::Ribbon,
            rest_positions,
            pins,
            stretch_constraints: stretch,
            bend_constraints: bend,
            seam_constraints: seam,
            thickness_m: 0.012,
            triangles,
            wet_mass_factor: 2.3,
            frozen_stiffness_factor: 16.0,
        }
    }

    /// Canonical benchmark 2: vertical door curtain pinned along the top lintel (`y = 2.1m`).
    pub fn door_curtain() -> Self {
        build_vertical_grid_asset(
            "benchmark_door_curtain",
            ClothSoftZone::Cloak,
            "back.high",
            8,
            10,
            1.12,
            1.90,
            2.10,
            0.0,
            0.015,
            2.6,
            20.0,
            true,
        )
    }

    /// Canonical benchmark 3: character cape pinned at `cape.root` behind the shoulders,
    /// strictly clear of the neck keepout zone.
    pub fn cape() -> Self {
        build_vertical_grid_asset(
            "benchmark_cape",
            ClothSoftZone::Cape,
            "cape.root",
            7,
            9,
            0.52,
            0.94,
            1.38,
            -0.19,
            0.015,
            2.5,
            18.0,
            true,
        )
    }

    /// Canonical benchmark 4: horizontal draped blanket pinned along two anchor corners.
    pub fn blanket() -> Self {
        let cols = 8usize;
        let rows = 8usize;
        let span_m = 1.20_f32;
        let height_y = 1.05_f32;

        let mut rest_positions = Vec::with_capacity(cols * rows);
        let mut pins = Vec::new();
        for r in 0..rows {
            let v = r as f32 / (rows - 1) as f32;
            let z = (v - 0.5) * span_m;
            for c in 0..cols {
                let u = c as f32 / (cols - 1) as f32;
                let x = (u - 0.5) * span_m;
                let pos = [x, height_y, z];
                let idx = r * cols + c;
                rest_positions.push(pos);
                if r == 0 && (c == 0 || c == cols - 1) {
                    pins.push(ClothPin {
                        vertex_index: idx,
                        local_offset: pos,
                        socket_id: "pelvis".to_string(),
                    });
                }
            }
        }

        let (stretch, bend, seam, triangles) =
            build_grid_topology(cols, rows, &rest_positions, 0.0002, 0.005, true);

        Self {
            id: "benchmark_blanket".to_string(),
            soft_zone: ClothSoftZone::Cloak,
            rest_positions,
            pins,
            stretch_constraints: stretch,
            bend_constraints: bend,
            seam_constraints: seam,
            thickness_m: 0.020,
            triangles,
            wet_mass_factor: 2.8,
            frozen_stiffness_factor: 22.0,
        }
    }
}

/// Switches between near-field XPBD and far-field bone/wind LOD with exact 0.0 pin drift.
pub fn set_lod_mode(
    state: &mut ClothState,
    asset: &ClothAsset,
    pose: &ClothPose,
    mode: ClothLodMode,
) {
    ensure_state_layout(state, asset, pose);
    state.lod_mode = mode;
    enforce_exact_pins(state, asset, pose);
    // Synchronize previous positions and damp velocities so switching into NearXpbd never spikes.
    for i in 0..state.positions.len() {
        state.prev_positions[i] = state.positions[i];
        if state.inv_masses[i] == 0.0 {
            state.velocities[i] = [0.0, 0.0, 0.0];
        } else {
            state.velocities[i] = vec3_scale(state.velocities[i], 0.25);
        }
    }
    state.last_pose = *pose;
}

/// Snaps the cloth mesh cleanly to `new_pose` with zero velocity explosion and 0.0 pin drift.
pub fn teleport_reset(state: &mut ClothState, asset: &ClothAsset, new_pose: &ClothPose) {
    let n = asset.rest_positions.len();
    state.positions.resize(n, [0.0, 0.0, 0.0]);
    state.prev_positions.resize(n, [0.0, 0.0, 0.0]);
    state.velocities.resize(n, [0.0, 0.0, 0.0]);
    state.inv_masses.resize(n, 1.0);

    for i in 0..n {
        let p = new_pose.transform_point(asset.rest_positions[i]);
        state.positions[i] = p;
        state.prev_positions[i] = p;
        state.velocities[i] = [0.0, 0.0, 0.0];
        state.inv_masses[i] = 1.0;
    }

    for pin in &asset.pins {
        if pin.vertex_index < n {
            let p = new_pose.transform_point(pin.local_offset);
            state.inv_masses[pin.vertex_index] = 0.0;
            state.positions[pin.vertex_index] = p;
            state.prev_positions[pin.vertex_index] = p;
            state.velocities[pin.vertex_index] = [0.0, 0.0, 0.0];
        }
    }
    state.last_pose = *new_pose;
}

/// Advances the cloth simulation by `dt_s` seconds using a deterministic fixed-step XPBD solver
/// (or deterministic bone/wind fallback in `ClothLodMode::FarBoneWind`).
#[allow(clippy::too_many_arguments)]
pub fn advance(
    state: &mut ClothState,
    asset: &ClothAsset,
    pose: &ClothPose,
    wind: [f32; 3],
    colliders: &[ClothCollider],
    wetness_01: f32,
    frozen_01: f32,
    dt_s: f32,
) -> ClothStepDiagnostics {
    ensure_state_layout(state, asset, pose);

    let wetness = sanitize_unit(wetness_01);
    let frozen = sanitize_unit(frozen_01);
    let wet_factor = asset.wet_mass_factor.max(1.0);
    let frozen_factor = asset.frozen_stiffness_factor.max(1.0);
    let effective_mass_factor = 1.0 + wetness * (wet_factor - 1.0);
    let effective_stiffness_factor = 1.0 + frozen * (frozen_factor - 1.0);

    let dt = if dt_s.is_finite() {
        dt_s.clamp(0.0, 0.05)
    } else {
        0.0
    };

    if dt <= 0.0 || asset.rest_positions.is_empty() {
        enforce_exact_pins(state, asset, pose);
        state.last_pose = *pose;
        return compute_diagnostics(
            state,
            asset,
            pose,
            colliders,
            0,
            effective_mass_factor,
            effective_stiffness_factor,
        );
    }

    state.sim_time_s += dt;
    state.step_count += 1;

    let mut self_collision_corrections = 0usize;

    match state.lod_mode {
        ClothLodMode::FarBoneWind => {
            step_far_bone_wind(
                state,
                asset,
                pose,
                wind,
                colliders,
                effective_mass_factor,
                effective_stiffness_factor,
                dt,
            );
        }
        ClothLodMode::NearXpbd => {
            self_collision_corrections = step_near_xpbd(
                state,
                asset,
                pose,
                wind,
                colliders,
                wetness,
                frozen,
                effective_mass_factor,
                effective_stiffness_factor,
                dt,
            );
        }
    }

    // Final deterministic invariant enforcement: exact pin lock + collider + strain guard.
    for _ in 0..2 {
        project_colliders(state, asset, colliders);
        enforce_strain_limit(state, asset, MAX_ALLOWED_STRETCH_RATIO);
        enforce_exact_pins(state, asset, pose);
    }
    state.last_pose = *pose;

    compute_diagnostics(
        state,
        asset,
        pose,
        colliders,
        self_collision_corrections,
        effective_mass_factor,
        effective_stiffness_factor,
    )
}

#[allow(clippy::too_many_arguments)]
fn step_near_xpbd(
    state: &mut ClothState,
    asset: &ClothAsset,
    pose: &ClothPose,
    wind: [f32; 3],
    colliders: &[ClothCollider],
    wetness: f32,
    frozen: f32,
    effective_mass_factor: f32,
    effective_stiffness_factor: f32,
    dt: f32,
) -> usize {
    let n = state.positions.len();
    let substeps = DEFAULT_XPBD_SUBSTEPS;
    let sub_dt = dt / substeps as f32;
    let inv_sub_dt = 1.0 / sub_dt;
    let inv_sub_dt2 = inv_sub_dt * inv_sub_dt;

    // Aerodynamic drag & velocity damping increase when wet or frozen.
    let wind_gain = (0.42 / effective_mass_factor) * (1.0 - 0.55 * frozen);
    let lin_damping = (1.6 + 2.4 * wetness + 4.5 * frozen).min(14.0);
    let damp_factor = (1.0 - lin_damping * sub_dt).clamp(0.25, 1.0);
    // Effective inverse mass for solver weighting (still 0.0 for pinned vertices).
    let inv_mass_scale = 1.0 / effective_mass_factor;
    let mut self_collision_corrections = 0usize;

    // Deterministic integer-cell spatial hash reused across substeps for O(N) self-collision.
    let min_self_sep = (asset.thickness_m.max(0.005) * 1.4).min(0.04);
    let mut self_collision_grid = SelfCollisionGrid::with_capacity(n);

    for _sub in 0..substeps {
        // 1. Save previous positions and integrate forces on unpinned vertices.
        for i in 0..n {
            state.prev_positions[i] = state.positions[i];
            if state.inv_masses[i] <= 0.0 {
                state.velocities[i] = [0.0, 0.0, 0.0];
                continue;
            }

            let rel_wind = vec3_sub(wind, state.velocities[i]);
            let wind_accel = vec3_scale(rel_wind, wind_gain);
            let total_accel = vec3_add(DEFAULT_GRAVITY_MPS2, wind_accel);

            let mut vel = vec3_add(state.velocities[i], vec3_scale(total_accel, sub_dt));
            vel = vec3_scale(vel, damp_factor);
            vel = clamp_vec3_len(vel, MAX_VERTEX_SPEED_MPS);

            state.positions[i] = vec3_add(state.positions[i], vec3_scale(vel, sub_dt));
        }

        // 2. Exact pin lock before constraint iterations.
        enforce_exact_pins(state, asset, pose);

        // 3. Deterministic XPBD constraint projection iterations.
        for _iter in 0..DEFAULT_XPBD_ITERATIONS {
            for c in &asset.stretch_constraints {
                project_distance_constraint(
                    &mut state.positions,
                    &state.inv_masses,
                    inv_mass_scale,
                    c,
                    effective_stiffness_factor,
                    inv_sub_dt2,
                );
            }
            for c in &asset.seam_constraints {
                project_distance_constraint(
                    &mut state.positions,
                    &state.inv_masses,
                    inv_mass_scale,
                    c,
                    effective_stiffness_factor,
                    inv_sub_dt2,
                );
            }
            for c in &asset.bend_constraints {
                project_distance_constraint(
                    &mut state.positions,
                    &state.inv_masses,
                    inv_mass_scale,
                    c,
                    effective_stiffness_factor,
                    inv_sub_dt2,
                );
            }

            // Frozen cloth also gently restores toward its rest pose to simulate ice rigidity.
            if frozen > 0.01 {
                let restore_alpha = (0.045 * frozen).clamp(0.0, 0.12);
                for i in 0..n {
                    if state.inv_masses[i] > 0.0 {
                        let rest_w = pose.transform_point(asset.rest_positions[i]);
                        state.positions[i] = vec3_lerp(state.positions[i], rest_w, restore_alpha);
                    }
                }
            }

            enforce_strain_limit(state, asset, MAX_ALLOWED_STRETCH_RATIO);
            project_colliders(state, asset, colliders);
            enforce_exact_pins(state, asset, pose);
        }

        // 4. Boundary / vertex-vertex anti-penetration self-collision pass.
        self_collision_corrections +=
            project_self_collisions(state, asset, min_self_sep, &mut self_collision_grid);
        project_colliders(state, asset, colliders);
        enforce_exact_pins(state, asset, pose);

        // 5. Derive velocities from projected positions.
        for i in 0..n {
            if state.inv_masses[i] <= 0.0 {
                state.velocities[i] = [0.0, 0.0, 0.0];
            } else {
                let raw_vel = vec3_scale(
                    vec3_sub(state.positions[i], state.prev_positions[i]),
                    inv_sub_dt,
                );
                state.velocities[i] = clamp_vec3_len(raw_vel, MAX_VERTEX_SPEED_MPS);
            }
        }
    }

    self_collision_corrections
}

#[allow(clippy::too_many_arguments)]
fn step_far_bone_wind(
    state: &mut ClothState,
    asset: &ClothAsset,
    pose: &ClothPose,
    wind: [f32; 3],
    colliders: &[ClothCollider],
    effective_mass_factor: f32,
    effective_stiffness_factor: f32,
    dt: f32,
) {
    let n = state.positions.len();
    let inv_dt = 1.0 / dt.max(1e-5);
    let compliance_scale = 1.0 / (effective_mass_factor * effective_stiffness_factor.sqrt());

    // Reference anchor centroid for measuring drape distance.
    let anchor_ref = if let Some(first_pin) = asset.pins.first() {
        first_pin.local_offset
    } else {
        [0.0, 0.0, 0.0]
    };

    for i in 0..n {
        state.prev_positions[i] = state.positions[i];
        if state.inv_masses[i] <= 0.0 {
            continue;
        }
        let rest_local = asset.rest_positions[i];
        let dist_from_anchor = vec3_len(vec3_sub(rest_local, anchor_ref));
        let weight = (dist_from_anchor * 0.45).clamp(0.0, 0.85) * compliance_scale;
        let phase = state.sim_time_s * 3.2 + rest_local[0] * 4.0 + rest_local[1] * 3.0;
        let flutter = phase.sin() * 0.025 * weight;

        let rest_world = pose.transform_point(rest_local);
        let wind_offset = [
            (wind[0] * 0.045 * weight).clamp(-0.35, 0.35),
            (wind[1] * 0.025 * weight).clamp(-0.20, 0.20),
            (wind[2] * 0.045 * weight + flutter).clamp(-0.35, 0.35),
        ];
        state.positions[i] = vec3_add(rest_world, wind_offset);
    }

    for _ in 0..4 {
        enforce_strain_limit(state, asset, MAX_ALLOWED_STRETCH_RATIO);
        project_colliders(state, asset, colliders);
        enforce_exact_pins(state, asset, pose);
    }

    for i in 0..n {
        if state.inv_masses[i] <= 0.0 {
            state.velocities[i] = [0.0, 0.0, 0.0];
        } else {
            let v = vec3_scale(vec3_sub(state.positions[i], state.prev_positions[i]), inv_dt);
            state.velocities[i] = clamp_vec3_len(v, MAX_VERTEX_SPEED_MPS);
        }
    }
}

fn ensure_state_layout(state: &mut ClothState, asset: &ClothAsset, pose: &ClothPose) {
    let n = asset.rest_positions.len();
    if state.positions.len() != n
        || state.prev_positions.len() != n
        || state.velocities.len() != n
        || state.inv_masses.len() != n
    {
        teleport_reset(state, asset, pose);
        return;
    }

    for i in 0..n {
        state.inv_masses[i] = 1.0;
    }
    for pin in &asset.pins {
        if pin.vertex_index < n {
            state.inv_masses[pin.vertex_index] = 0.0;
        }
    }
}

fn enforce_exact_pins(state: &mut ClothState, asset: &ClothAsset, pose: &ClothPose) {
    let n = state.positions.len();
    for pin in &asset.pins {
        if pin.vertex_index < n {
            let target = pose.transform_point(pin.local_offset);
            state.positions[pin.vertex_index] = target;
            state.velocities[pin.vertex_index] = [0.0, 0.0, 0.0];
        }
    }
}

fn project_distance_constraint(
    positions: &mut [[f32; 3]],
    inv_masses: &[f32],
    inv_mass_scale: f32,
    c: &DistanceConstraint,
    stiffness_factor: f32,
    inv_sub_dt2: f32,
) {
    let n = positions.len();
    if c.a >= n || c.b >= n || c.a == c.b || c.rest_length_m <= 1e-6 {
        return;
    }
    let w1 = inv_masses[c.a] * inv_mass_scale;
    let w2 = inv_masses[c.b] * inv_mass_scale;
    let w_sum = w1 + w2;
    if w_sum <= 0.0 {
        return;
    }

    let delta = vec3_sub(positions[c.b], positions[c.a]);
    let dist = vec3_len(delta);
    if dist <= 1e-6 {
        return;
    }

    let err = dist - c.rest_length_m;
    let alpha = (c.compliance.max(0.0) / stiffness_factor.max(1.0)) * inv_sub_dt2;
    let denom = w_sum + alpha;
    if denom <= 1e-12 {
        return;
    }

    let corr_mag = err / denom;
    let dir = vec3_scale(delta, 1.0 / dist);

    if w1 > 0.0 {
        positions[c.a] = vec3_add(positions[c.a], vec3_scale(dir, corr_mag * w1));
    }
    if w2 > 0.0 {
        positions[c.b] = vec3_sub(positions[c.b], vec3_scale(dir, corr_mag * w2));
    }
}

fn enforce_strain_limit(state: &mut ClothState, asset: &ClothAsset, max_ratio: f32) {
    let n = state.positions.len();
    for c in &asset.stretch_constraints {
        if c.a >= n || c.b >= n || c.a == c.b || c.rest_length_m <= 1e-6 {
            continue;
        }
        let w1 = state.inv_masses[c.a];
        let w2 = state.inv_masses[c.b];
        let w_sum = w1 + w2;
        if w_sum <= 0.0 {
            continue;
        }
        let delta = vec3_sub(state.positions[c.b], state.positions[c.a]);
        let dist = vec3_len(delta);
        let max_len = c.rest_length_m * max_ratio;
        if dist > max_len && dist > 1e-6 {
            let excess = dist - max_len;
            let dir = vec3_scale(delta, 1.0 / dist);
            if w1 > 0.0 {
                state.positions[c.a] =
                    vec3_add(state.positions[c.a], vec3_scale(dir, excess * (w1 / w_sum)));
            }
            if w2 > 0.0 {
                state.positions[c.b] =
                    vec3_sub(state.positions[c.b], vec3_scale(dir, excess * (w2 / w_sum)));
            }
        }
    }
}

fn project_colliders(state: &mut ClothState, asset: &ClothAsset, colliders: &[ClothCollider]) {
    let thickness = asset.thickness_m.max(0.002);
    let n = state.positions.len();
    for i in 0..n {
        if state.inv_masses[i] <= 0.0 {
            continue;
        }
        let mut p = state.positions[i];
        for col in colliders {
            p = project_point_out_of_collider(p, *col, thickness);
        }
        state.positions[i] = p;
    }
}

fn project_point_out_of_collider(p: [f32; 3], col: ClothCollider, thickness: f32) -> [f32; 3] {
    match col {
        ClothCollider::Capsule { a, b, radius } => {
            let closest = closest_point_on_segment(p, a, b);
            let diff = vec3_sub(p, closest);
            let dist = vec3_len(diff);
            let min_dist = radius.max(0.0) + thickness;
            if dist < min_dist {
                let normal = if dist > 1e-6 {
                    vec3_scale(diff, 1.0 / dist)
                } else {
                    [0.0, 0.0, -1.0]
                };
                vec3_add(closest, vec3_scale(normal, min_dist))
            } else {
                p
            }
        }
        ClothCollider::Sphere { center, radius }
        | ClothCollider::NeckKeepout { center, radius } => {
            let diff = vec3_sub(p, center);
            let dist = vec3_len(diff);
            let min_dist = radius.max(0.0) + thickness;
            if dist < min_dist {
                let normal = if dist > 1e-6 {
                    vec3_scale(diff, 1.0 / dist)
                } else {
                    [0.0, 0.0, -1.0]
                };
                vec3_add(center, vec3_scale(normal, min_dist))
            } else {
                p
            }
        }
        ClothCollider::EquipmentSdfBox {
            center,
            half_extents,
        } => {
            let rel = vec3_sub(p, center);
            let ex = half_extents[0].max(0.0) + thickness;
            let ey = half_extents[1].max(0.0) + thickness;
            let ez = half_extents[2].max(0.0) + thickness;

            if rel[0].abs() < ex && rel[1].abs() < ey && rel[2].abs() < ez {
                let px = ex - rel[0].abs();
                let py = ey - rel[1].abs();
                let pz = ez - rel[2].abs();
                let mut out = p;
                if px <= py && px <= pz {
                    let sign = if rel[0] >= 0.0 { 1.0 } else { -1.0 };
                    out[0] = center[0] + sign * ex;
                } else if py <= px && py <= pz {
                    let sign = if rel[1] >= 0.0 { 1.0 } else { -1.0 };
                    out[1] = center[1] + sign * ey;
                } else {
                    let sign = if rel[2] >= 0.0 { 1.0 } else { -1.0 };
                    out[2] = center[2] + sign * ez;
                }
                out
            } else {
                p
            }
        }
    }
}

/// Reusable deterministic integer-cell spatial hash scratch buffer for O(N) cloth self-collision.
struct SelfCollisionGrid {
    cell_coords: Vec<[i32; 3]>,
    cell_starts: Vec<usize>,
    cell_cursor: Vec<usize>,
    sorted_verts: Vec<usize>,
    candidates: Vec<usize>,
}

impl SelfCollisionGrid {
    fn with_capacity(n: usize) -> Self {
        let table_size = (n.saturating_mul(2)).next_power_of_two().max(64);
        Self {
            cell_coords: Vec::with_capacity(n),
            cell_starts: Vec::with_capacity(table_size + 1),
            cell_cursor: Vec::with_capacity(table_size),
            sorted_verts: Vec::with_capacity(n),
            candidates: Vec::with_capacity(32),
        }
    }

    #[inline]
    fn quantize_axis(coord: f32, inv_cell: f32) -> i32 {
        let scaled = (coord * inv_cell).floor();
        if scaled.is_finite() {
            scaled.clamp(-2_000_000_000.0, 2_000_000_000.0) as i32
        } else {
            0
        }
    }

    #[inline]
    fn hash_cell(cell: [i32; 3], mask: usize) -> usize {
        let hx = (cell[0] as u32).wrapping_mul(73_856_093);
        let hy = (cell[1] as u32).wrapping_mul(19_349_663);
        let hz = (cell[2] as u32).wrapping_mul(83_492_791);
        ((hx ^ hy ^ hz) as usize) & mask
    }

    /// Build deterministic counting-sort bucket ranges for `positions[..n]` at `cell_size`.
    /// Returns the power-of-two bucket mask.
    fn rebuild(&mut self, positions: &[[f32; 3]], n: usize, inv_cell: f32) -> usize {
        let table_size = (n.saturating_mul(2)).next_power_of_two().max(64);
        let mask = table_size - 1;

        self.cell_coords.clear();
        self.cell_coords.reserve(n);
        self.cell_starts.clear();
        self.cell_starts.resize(table_size + 1, 0);

        for pos in positions.iter().take(n) {
            let cell = [
                Self::quantize_axis(pos[0], inv_cell),
                Self::quantize_axis(pos[1], inv_cell),
                Self::quantize_axis(pos[2], inv_cell),
            ];
            self.cell_coords.push(cell);
            let bucket = Self::hash_cell(cell, mask);
            self.cell_starts[bucket + 1] += 1;
        }

        for b in 0..table_size {
            self.cell_starts[b + 1] += self.cell_starts[b];
        }

        self.cell_cursor.clear();
        self.cell_cursor
            .extend_from_slice(&self.cell_starts[..table_size]);
        self.sorted_verts.resize(n, 0);

        for i in 0..n {
            let bucket = Self::hash_cell(self.cell_coords[i], mask);
            let dst = self.cell_cursor[bucket];
            self.sorted_verts[dst] = i;
            self.cell_cursor[bucket] = dst + 1;
        }

        mask
    }
}

fn project_self_collisions(
    state: &mut ClothState,
    asset: &ClothAsset,
    min_sep: f32,
    grid: &mut SelfCollisionGrid,
) -> usize {
    let n = state.positions.len().min(asset.rest_positions.len());
    if n < 2 || min_sep <= 1e-5 {
        return 0;
    }

    let min_sep_sq = min_sep * min_sep;
    let rest_skip = min_sep * 1.15;
    let rest_skip_sq = rest_skip * rest_skip;
    let inv_cell = 1.0 / min_sep;
    let mask = grid.rebuild(&state.positions, n, inv_cell);
    let mut corrections = 0usize;

    for i in 0..n {
        let wi = state.inv_masses[i];
        let base_cell = grid.cell_coords[i];
        grid.candidates.clear();

        // Query the 3x3x3 integer-cell neighborhood around vertex `i`.
        // Since all 27 neighbor cells are distinct and verified by exact `cell_coords[j] == nc`,
        // each candidate `j > i` is appended at most once.
        for dx in -1..=1 {
            let nx = base_cell[0] + dx;
            for dy in -1..=1 {
                let ny = base_cell[1] + dy;
                for dz in -1..=1 {
                    let nc = [nx, ny, base_cell[2] + dz];
                    let bucket = SelfCollisionGrid::hash_cell(nc, mask);
                    let start = grid.cell_starts[bucket];
                    let end = grid.cell_starts[bucket + 1];
                    for &j in &grid.sorted_verts[start..end] {
                        if j > i && grid.cell_coords[j] == nc {
                            grid.candidates.push(j);
                        }
                    }
                }
            }
        }

        if grid.candidates.is_empty() {
            continue;
        }
        if grid.candidates.len() > 1 {
            grid.candidates.sort_unstable();
        }

        for k in 0..grid.candidates.len() {
            let j = grid.candidates[k];
            let wj = state.inv_masses[j];
            if wi <= 0.0 && wj <= 0.0 {
                continue;
            }

            let diff = vec3_sub(state.positions[j], state.positions[i]);
            let dist_sq = vec3_dot(diff, diff);
            if dist_sq >= min_sep_sq {
                continue;
            }

            // Skip vertices that are naturally close in rest pose (adjacent mesh neighbors),
            // using squared distance to avoid per-pair square roots.
            let rest_diff = vec3_sub(asset.rest_positions[j], asset.rest_positions[i]);
            if vec3_dot(rest_diff, rest_diff) <= rest_skip_sq {
                continue;
            }

            let dist = dist_sq.sqrt();
            let dir = if dist > 1e-6 {
                vec3_scale(diff, 1.0 / dist)
            } else {
                [0.0, 0.0, -1.0]
            };
            let push = min_sep - dist;
            let w_sum = wi + wj;
            if wi > 0.0 {
                state.positions[i] =
                    vec3_sub(state.positions[i], vec3_scale(dir, push * (wi / w_sum)));
            }
            if wj > 0.0 {
                state.positions[j] =
                    vec3_add(state.positions[j], vec3_scale(dir, push * (wj / w_sum)));
            }
            corrections += 1;
        }
    }

    corrections
}

fn compute_diagnostics(
    state: &ClothState,
    asset: &ClothAsset,
    pose: &ClothPose,
    colliders: &[ClothCollider],
    self_collision_corrections: usize,
    effective_mass_factor: f32,
    effective_stiffness_factor: f32,
) -> ClothStepDiagnostics {
    let n = state.positions.len();

    let mut pin_drift_m = 0.0_f32;
    for pin in &asset.pins {
        if pin.vertex_index < n {
            let expected = pose.transform_point(pin.local_offset);
            let drift = vec3_len(vec3_sub(state.positions[pin.vertex_index], expected));
            if drift > pin_drift_m {
                pin_drift_m = drift;
            }
        }
    }

    let mut max_stretch_ratio = 1.0_f32;
    for c in &asset.stretch_constraints {
        if c.a < n && c.b < n && c.rest_length_m > 1e-6 {
            let dist = vec3_len(vec3_sub(state.positions[c.b], state.positions[c.a]));
            let ratio = dist / c.rest_length_m;
            if ratio > max_stretch_ratio {
                max_stretch_ratio = ratio;
            }
        }
    }

    let mut negative_area_triangles = 0usize;
    for tri in &asset.triangles {
        if tri[0] >= n || tri[1] >= n || tri[2] >= n {
            negative_area_triangles += 1;
            continue;
        }
        let p0 = state.positions[tri[0]];
        let p1 = state.positions[tri[1]];
        let p2 = state.positions[tri[2]];
        let area = 0.5 * vec3_len(vec3_cross(vec3_sub(p1, p0), vec3_sub(p2, p0)));
        if !area.is_finite() || area <= 1e-7 {
            negative_area_triangles += 1;
        }
    }

    let mut wall_penetrations = 0usize;
    let mut neck_penetrations = 0usize;
    let eps = 1e-4_f32;

    for i in 0..n {
        let p = state.positions[i];
        for col in colliders {
            match *col {
                ClothCollider::NeckKeepout { center, radius } => {
                    if vec3_len(vec3_sub(p, center)) < radius - eps {
                        neck_penetrations += 1;
                    }
                }
                ClothCollider::Capsule { a, b, radius } => {
                    if state.inv_masses[i] > 0.0 {
                        let closest = closest_point_on_segment(p, a, b);
                        if vec3_len(vec3_sub(p, closest)) < radius - eps {
                            wall_penetrations += 1;
                        }
                    }
                }
                ClothCollider::Sphere { center, radius } => {
                    if state.inv_masses[i] > 0.0 && vec3_len(vec3_sub(p, center)) < radius - eps {
                        wall_penetrations += 1;
                    }
                }
                ClothCollider::EquipmentSdfBox {
                    center,
                    half_extents,
                } => {
                    if state.inv_masses[i] > 0.0 {
                        let rel = vec3_sub(p, center);
                        if rel[0].abs() < half_extents[0] - eps
                            && rel[1].abs() < half_extents[1] - eps
                            && rel[2].abs() < half_extents[2] - eps
                        {
                            wall_penetrations += 1;
                        }
                    }
                }
            }
        }
    }

    let mut max_vertex_speed_mps = 0.0_f32;
    for v in &state.velocities {
        let speed = vec3_len(*v);
        if speed > max_vertex_speed_mps {
            max_vertex_speed_mps = speed;
        }
    }

    ClothStepDiagnostics {
        pin_drift_m,
        max_stretch_ratio,
        negative_area_triangles,
        wall_penetrations,
        neck_penetrations,
        self_collision_corrections,
        lod_mode: state.lod_mode,
        effective_mass_factor,
        effective_stiffness_factor,
        max_vertex_speed_mps,
    }
}

#[allow(clippy::too_many_arguments)]
fn build_vertical_grid_asset(
    id: &str,
    soft_zone: ClothSoftZone,
    socket_id: &str,
    cols: usize,
    rows: usize,
    width_m: f32,
    height_m: f32,
    top_y: f32,
    back_z: f32,
    thickness_m: f32,
    wet_mass_factor: f32,
    frozen_stiffness_factor: f32,
    add_center_seam: bool,
) -> ClothAsset {
    let mut rest_positions = Vec::with_capacity(cols * rows);
    let mut pins = Vec::new();

    for r in 0..rows {
        let v = r as f32 / (rows - 1).max(1) as f32;
        let y = top_y - v * height_m;
        // Slight outward flare for capes/cloaks so rest pose clears the torso cleanly.
        let z = back_z - v * 0.04;
        for c in 0..cols {
            let u = c as f32 / (cols - 1).max(1) as f32;
            let x = (u - 0.5) * width_m;
            let pos = [x, y, z];
            let idx = r * cols + c;
            rest_positions.push(pos);
            if r == 0 {
                pins.push(ClothPin {
                    vertex_index: idx,
                    local_offset: pos,
                    socket_id: socket_id.to_string(),
                });
            }
        }
    }

    let (stretch, bend, seam, triangles) = build_grid_topology(
        cols,
        rows,
        &rest_positions,
        0.00015,
        0.0045,
        add_center_seam,
    );

    ClothAsset {
        id: id.to_string(),
        soft_zone,
        rest_positions,
        pins,
        stretch_constraints: stretch,
        bend_constraints: bend,
        seam_constraints: seam,
        thickness_m,
        triangles,
        wet_mass_factor,
        frozen_stiffness_factor,
    }
}

fn build_grid_topology(
    cols: usize,
    rows: usize,
    rest_positions: &[[f32; 3]],
    stretch_compliance: f32,
    bend_compliance: f32,
    add_center_seam: bool,
) -> (
    Vec<DistanceConstraint>,
    Vec<DistanceConstraint>,
    Vec<DistanceConstraint>,
    Vec<[usize; 3]>,
) {
    let mut stretch = Vec::new();
    let mut bend = Vec::new();
    let mut seam = Vec::new();
    let mut triangles = Vec::new();

    for r in 0..rows {
        for c in 0..cols {
            let idx = r * cols + c;
            if c + 1 < cols {
                let right = r * cols + (c + 1);
                stretch.push(DistanceConstraint {
                    a: idx,
                    b: right,
                    rest_length_m: vec3_len(vec3_sub(rest_positions[right], rest_positions[idx])),
                    compliance: stretch_compliance,
                });
            }
            if r + 1 < rows {
                let down = (r + 1) * cols + c;
                stretch.push(DistanceConstraint {
                    a: idx,
                    b: down,
                    rest_length_m: vec3_len(vec3_sub(rest_positions[down], rest_positions[idx])),
                    compliance: stretch_compliance,
                });
            }
            if c + 1 < cols && r + 1 < rows {
                let right = r * cols + (c + 1);
                let down = (r + 1) * cols + c;
                let diag = (r + 1) * cols + (c + 1);

                // Shear diagonals keep triangles from collapsing into zero area.
                stretch.push(DistanceConstraint {
                    a: idx,
                    b: diag,
                    rest_length_m: vec3_len(vec3_sub(rest_positions[diag], rest_positions[idx])),
                    compliance: stretch_compliance * 2.0,
                });
                stretch.push(DistanceConstraint {
                    a: right,
                    b: down,
                    rest_length_m: vec3_len(vec3_sub(rest_positions[down], rest_positions[right])),
                    compliance: stretch_compliance * 2.0,
                });

                triangles.push([idx, down, diag]);
                triangles.push([idx, diag, right]);
            }

            if c + 2 < cols {
                let right2 = r * cols + (c + 2);
                bend.push(DistanceConstraint {
                    a: idx,
                    b: right2,
                    rest_length_m: vec3_len(vec3_sub(rest_positions[right2], rest_positions[idx])),
                    compliance: bend_compliance,
                });
            }
            if r + 2 < rows {
                let down2 = (r + 2) * cols + c;
                bend.push(DistanceConstraint {
                    a: idx,
                    b: down2,
                    rest_length_m: vec3_len(vec3_sub(rest_positions[down2], rest_positions[idx])),
                    compliance: bend_compliance,
                });
            }
        }
    }

    if add_center_seam && cols >= 2 {
        let seam_col = cols / 2;
        for r in 0..(rows.saturating_sub(1)) {
            let a = r * cols + seam_col;
            let b = (r + 1) * cols + seam_col;
            seam.push(DistanceConstraint {
                a,
                b,
                rest_length_m: vec3_len(vec3_sub(rest_positions[b], rest_positions[a])),
                compliance: 0.00002,
            });
        }
    }

    (stretch, bend, seam, triangles)
}

#[inline]
fn sanitize_unit(v: f32) -> f32 {
    if v.is_finite() {
        v.clamp(0.0, 1.0)
    } else {
        0.0
    }
}

#[inline]
fn vec3_add(a: [f32; 3], b: [f32; 3]) -> [f32; 3] {
    [a[0] + b[0], a[1] + b[1], a[2] + b[2]]
}

#[inline]
fn vec3_sub(a: [f32; 3], b: [f32; 3]) -> [f32; 3] {
    [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
}

#[inline]
fn vec3_scale(a: [f32; 3], s: f32) -> [f32; 3] {
    [a[0] * s, a[1] * s, a[2] * s]
}

#[inline]
fn vec3_dot(a: [f32; 3], b: [f32; 3]) -> f32 {
    a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
}

#[inline]
fn vec3_cross(a: [f32; 3], b: [f32; 3]) -> [f32; 3] {
    [
        a[1] * b[2] - a[2] * b[1],
        a[2] * b[0] - a[0] * b[2],
        a[0] * b[1] - a[1] * b[0],
    ]
}

#[inline]
fn vec3_len(a: [f32; 3]) -> f32 {
    vec3_dot(a, a).sqrt()
}

#[inline]
fn vec3_lerp(a: [f32; 3], b: [f32; 3], t: f32) -> [f32; 3] {
    [
        a[0] + (b[0] - a[0]) * t,
        a[1] + (b[1] - a[1]) * t,
        a[2] + (b[2] - a[2]) * t,
    ]
}

#[inline]
fn clamp_vec3_len(v: [f32; 3], max_len: f32) -> [f32; 3] {
    let len = vec3_len(v);
    if len > max_len && len > 1e-6 {
        vec3_scale(v, max_len / len)
    } else {
        v
    }
}

#[inline]
fn closest_point_on_segment(p: [f32; 3], a: [f32; 3], b: [f32; 3]) -> [f32; 3] {
    let ab = vec3_sub(b, a);
    let ab_len_sq = vec3_dot(ab, ab);
    if ab_len_sq <= 1e-12 {
        return a;
    }
    let t = (vec3_dot(vec3_sub(p, a), ab) / ab_len_sq).clamp(0.0, 1.0);
    vec3_add(a, vec3_scale(ab, t))
}

// ===========================================================================
// M3-03 wearable garment cloth: XPBD panels on posed body colliders and the
// deterministic 10-pose kinematic clearance sweep.
//
// This section is an f64 1:1 mirror of `scripts/engineering/check-wardrobe-motion.mjs`
// and consumes the frozen pose library shared with the Godot driver
// (`godot/scripts/wardrobe_motion/wardrobe_motion_poses_v1.json`).
// ===========================================================================

use crate::character_v2::garment_fit::{BodyCage, ProtectedOrganKind};
use std::collections::BTreeMap;
use std::sync::OnceLock;

/// Frozen 10-pose library and wearable solver constants (single source of truth).
pub const WEARABLE_POSE_LIBRARY_JSON: &str =
    include_str!("../../../godot/scripts/wardrobe_motion/wardrobe_motion_poses_v1.json");

/// Authored wearable voxel edge length in meters.
pub const WEARABLE_CELL_M: f64 = 0.01;

/// Gravity along +Y used by the wearable solver (m/s^2).
pub const WEARABLE_GRAVITY_Y: f64 = -9.81;

/// Forward-kinematics bone order (parents strictly before children).
pub const WEARABLE_BONE_ORDER: [&str; 21] = [
    "pelvis", "spine", "chest", "neck", "head", "shoulder.L", "upperArm.L", "forearm.L",
    "hand.L", "shoulder.R", "upperArm.R", "forearm.R", "hand.R", "thigh.L", "shin.L", "foot.L",
    "thigh.R", "shin.R", "foot.R", "tail", "wings",
];

const WEARABLE_TORSO_BONES: [&str; 5] = ["pelvis", "spine", "chest", "neck", "head"];
const WEARABLE_LIMB_BONES: [&str; 7] =
    ["shoulder", "upperArm", "forearm", "hand", "thigh", "shin", "foot"];
const WEARABLE_PHYSICAL_ORGANS: [&str; 9] = [
    "tail", "wings", "horns", "long_ears", "snout", "tusks", "fungal_cap", "crest",
    "braided_beard",
];

/// Distance thresholds for the runtime wearable cloth LOD.
pub const WEARABLE_LOD_NEAR_M: f64 = 12.0;
pub const WEARABLE_LOD_FAR_M: f64 = 35.0;

/// Wearable XPBD solver constants (`solver` block of the pose library).
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct WearableSolverParams {
    pub frame_dt_s: f64,
    pub substeps: u32,
    pub constraint_iterations: u32,
    pub theta_bins: i64,
    pub row_spacing_m: f64,
    pub cloth_thickness_m: f64,
    pub collision_offset_m: f64,
    pub torso_fillet_ratio: f64,
    pub stretch_compliance: f64,
    pub shear_compliance: f64,
    pub bend_compliance: f64,
    pub max_strain_ratio: f64,
    pub drag_per_s: f64,
    pub damping_per_s: f64,
    pub max_particle_speed_mps: f64,
    pub rigid_sample_spacing_m: f64,
    pub cloth_pin_rigid_radius_m: f64,
    pub ambient_wind_mps: [f64; 3],
}

/// Per-pose acceptance thresholds.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct WearableThresholds {
    pub max_penetration_mm: f64,
    pub max_pin_stretch_ratio: f64,
    pub max_self_fold_ratio: f64,
    pub self_fold_compression_ratio: f64,
}

/// One kinematic sweep pose (blend from bind, then hold).
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct WearablePose {
    pub id: String,
    pub blend_s: f64,
    pub hold_s: f64,
    pub grounded: bool,
    pub root_velocity_mps: [f64; 3],
    pub wind_mps: Option<[f64; 3]>,
    pub airborne_apex_m: f64,
    pub bench: bool,
    pub rotations_deg: BTreeMap<String, [f64; 3]>,
}

/// Parsed frozen pose library.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct WearablePoseLibrary {
    pub schema: String,
    pub solver: WearableSolverParams,
    pub thresholds: WearableThresholds,
    pub bone_parents: BTreeMap<String, String>,
    pub pin_bones: Vec<String>,
    pub poses: Vec<WearablePose>,
}

impl WearablePoseLibrary {
    /// Pose IDs in sweep order.
    pub fn pose_ids(&self) -> Vec<&str> {
        self.poses.iter().map(|p| p.id.as_str()).collect()
    }

    /// Looks up a pose by ID.
    pub fn pose(&self, id: &str) -> Option<&WearablePose> {
        self.poses.iter().find(|p| p.id == id)
    }
}

/// Returns the shared frozen pose library (parsed once, validated against the FK order).
pub fn wearable_pose_library() -> &'static WearablePoseLibrary {
    static LIB: OnceLock<WearablePoseLibrary> = OnceLock::new();
    LIB.get_or_init(|| {
        let lib: WearablePoseLibrary = serde_json::from_str(WEARABLE_POSE_LIBRARY_JSON)
            .expect("wardrobe_motion_poses_v1.json parses");
        assert_eq!(lib.schema, "wardrobe_motion_poses_v1");
        assert_eq!(lib.bone_parents.len(), WEARABLE_BONE_ORDER.len());
        for (i, name) in WEARABLE_BONE_ORDER.iter().enumerate() {
            let parent = lib.bone_parents.get(*name).expect("bone order matches library");
            if !parent.is_empty() {
                let pi = wearable_bone_index(parent).expect("parent is a library bone");
                assert!(pi < i, "parent {parent} must precede {name}");
            }
        }
        lib
    })
}

/// Index of a bone in [`WEARABLE_BONE_ORDER`].
pub fn wearable_bone_index(name: &str) -> Option<usize> {
    WEARABLE_BONE_ORDER.iter().position(|b| *b == name)
}

// ---------------------------------------------------------------------------
// Small f64 math helpers (row-major 3x3)
// ---------------------------------------------------------------------------

type Mat3 = [f64; 9];
const MAT3_IDENTITY: Mat3 = [1.0, 0.0, 0.0, 0.0, 1.0, 0.0, 0.0, 0.0, 1.0];

#[inline]
fn m3_mul(a: &Mat3, b: &Mat3) -> Mat3 {
    [
        a[0] * b[0] + a[1] * b[3] + a[2] * b[6],
        a[0] * b[1] + a[1] * b[4] + a[2] * b[7],
        a[0] * b[2] + a[1] * b[5] + a[2] * b[8],
        a[3] * b[0] + a[4] * b[3] + a[5] * b[6],
        a[3] * b[1] + a[4] * b[4] + a[5] * b[7],
        a[3] * b[2] + a[4] * b[5] + a[5] * b[8],
        a[6] * b[0] + a[7] * b[3] + a[8] * b[6],
        a[6] * b[1] + a[7] * b[4] + a[8] * b[7],
        a[6] * b[2] + a[7] * b[5] + a[8] * b[8],
    ]
}

#[inline]
fn m3_vec(m: &Mat3, v: [f64; 3]) -> [f64; 3] {
    [
        m[0] * v[0] + m[1] * v[1] + m[2] * v[2],
        m[3] * v[0] + m[4] * v[1] + m[5] * v[2],
        m[6] * v[0] + m[7] * v[1] + m[8] * v[2],
    ]
}

#[inline]
fn len3(dx: f64, dy: f64, dz: f64) -> f64 {
    (dx * dx + dy * dy + dz * dz).sqrt()
}

#[inline]
fn js_min(a: f64, b: f64) -> f64 {
    if b < a { b } else { a }
}

#[inline]
fn js_max(a: f64, b: f64) -> f64 {
    if b > a { b } else { a }
}

#[inline]
fn js_round3(x: f64) -> f64 {
    (x * 1000.0 + 0.5).floor() / 1000.0
}

/// R = Ry * Rx * Rz (degrees) in the parent frame.
pub fn wearable_euler_matrix(rx_deg: f64, ry_deg: f64, rz_deg: f64) -> [f64; 9] {
    let deg = std::f64::consts::PI / 180.0;
    let (sx, cx) = ((rx_deg * deg).sin(), (rx_deg * deg).cos());
    let (sy, cy) = ((ry_deg * deg).sin(), (ry_deg * deg).cos());
    let (sz, cz) = ((rz_deg * deg).sin(), (rz_deg * deg).cos());
    let rx = [1.0, 0.0, 0.0, 0.0, cx, -sx, 0.0, sx, cx];
    let ry = [cy, 0.0, sy, 0.0, 1.0, 0.0, -sy, 0.0, cy];
    let rz = [cz, -sz, 0.0, sz, cz, 0.0, 0.0, 0.0, 1.0];
    m3_mul(&ry, &m3_mul(&rx, &rz))
}

fn seg_dist(p: [f64; 3], a: [f64; 3], b: [f64; 3]) -> f64 {
    let abx = b[0] - a[0];
    let aby = b[1] - a[1];
    let abz = b[2] - a[2];
    let l2 = abx * abx + aby * aby + abz * abz;
    let mut t = 0.0;
    if l2 > 1e-12 {
        t = js_min(
            1.0,
            js_max(0.0, ((p[0] - a[0]) * abx + (p[1] - a[1]) * aby + (p[2] - a[2]) * abz) / l2),
        );
    }
    let dx = p[0] - (a[0] + abx * t);
    let dy = p[1] - (a[1] + aby * t);
    let dz = p[2] - (a[2] + abz * t);
    (dx * dx + dy * dy + dz * dz).sqrt()
}

fn smoothstep01(t: f64) -> f64 {
    let x = js_min(1.0, js_max(0.0, t));
    x * x * (3.0 - 2.0 * x)
}

// ---------------------------------------------------------------------------
// Body cage input and posable analytical body rig
// ---------------------------------------------------------------------------

/// One bind-space bone segment of a species body cage (camelCase or snake_case JSON).
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct WearableCageBone {
    #[serde(alias = "originM")]
    pub origin_m: [f64; 3],
    #[serde(alias = "endM")]
    pub end_m: [f64; 3],
    #[serde(alias = "centerM")]
    pub center_m: [f64; 3],
    #[serde(alias = "radiusXM")]
    pub radius_x_m: f64,
    #[serde(alias = "radiusZFrontM")]
    pub radius_z_front_m: f64,
    #[serde(alias = "radiusZBackM")]
    pub radius_z_back_m: f64,
    #[serde(alias = "boundsMinM")]
    pub bounds_min_m: [f64; 3],
    #[serde(alias = "boundsMaxM")]
    pub bounds_max_m: [f64; 3],
}

/// Protected species organ capsule (tail, horns, long ears, ...).
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct WearableCageOrgan {
    pub kind: String,
    #[serde(default)]
    pub bone: Option<String>,
    #[serde(alias = "p0M")]
    pub p0_m: [f64; 3],
    #[serde(alias = "p1M")]
    pub p1_m: [f64; 3],
    #[serde(alias = "radiusM")]
    pub radius_m: f64,
}

/// Species body cage consumed by [`WearableBodyRig::from_cage`].
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct WearableBodyCage {
    pub bones: BTreeMap<String, WearableCageBone>,
    #[serde(default, alias = "protectedOrgans")]
    pub protected_organs: Vec<WearableCageOrgan>,
}

fn organ_kind_str(kind: ProtectedOrganKind) -> &'static str {
    match kind {
        ProtectedOrganKind::Horns => "horns",
        ProtectedOrganKind::LongEars => "long_ears",
        ProtectedOrganKind::Wings => "wings",
        ProtectedOrganKind::Tail => "tail",
        ProtectedOrganKind::FungalCap => "fungal_cap",
        ProtectedOrganKind::Crest => "crest",
        ProtectedOrganKind::Snout => "snout",
        ProtectedOrganKind::Tusks => "tusks",
        ProtectedOrganKind::Halo => "halo",
        ProtectedOrganKind::BraidedBeard => "braided_beard",
    }
}

impl WearableBodyCage {
    /// Converts an M3-01 layer-1 [`BodyCage`] (f32) into the wearable f64 cage.
    pub fn from_body_cage(cage: &BodyCage) -> Self {
        let f = |v: [f32; 3]| [v[0] as f64, v[1] as f64, v[2] as f64];
        let bones = cage
            .bones
            .iter()
            .map(|(name, s)| {
                (
                    name.clone(),
                    WearableCageBone {
                        origin_m: f(s.origin_m),
                        end_m: f(s.end_m),
                        center_m: f(s.center_m),
                        radius_x_m: s.radius_x_m as f64,
                        radius_z_front_m: s.radius_z_front_m as f64,
                        radius_z_back_m: s.radius_z_back_m as f64,
                        bounds_min_m: f(s.bounds_min_m),
                        bounds_max_m: f(s.bounds_max_m),
                    },
                )
            })
            .collect();
        let protected_organs = cage
            .protected_organs
            .iter()
            .map(|o| WearableCageOrgan {
                kind: organ_kind_str(o.kind).to_string(),
                bone: Some(o.bone.clone()),
                p0_m: f(o.p0_m),
                p1_m: f(o.p1_m),
                radius_m: o.radius_m as f64,
            })
            .collect();
        Self { bones, protected_organs }
    }
}

/// Bind-space bone segment of the wearable rig.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct WearableBoneSeg {
    pub origin: [f64; 3],
    pub end: [f64; 3],
    pub center: [f64; 3],
    pub rx: f64,
    pub rz_front: f64,
    pub rz_back: f64,
    pub y_min: f64,
    pub y_max: f64,
}

/// Analytical body collider shapes.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub enum WearableColliderKind {
    /// Elliptic torso cylinder with filleted cap rims (bone-local Y axis).
    Elliptic,
    /// Cranium ellipsoid.
    Ellipsoid,
    /// Limb / trapezius / organ capsule.
    Capsule,
}

/// Bind-space body collider riding one library bone.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct WearableBodyCollider {
    pub kind: WearableColliderKind,
    pub bone: usize,
    pub label: String,
    pub center_xz: [f64; 2],
    pub rx: f64,
    pub rz_front: f64,
    pub rz_back: f64,
    pub y_min: f64,
    pub y_max: f64,
    pub a: [f64; 3],
    pub b: [f64; 3],
    pub r: f64,
}

impl WearableBodyCollider {
    /// Cap-rim fillet radius of an elliptic torso cylinder.
    pub fn torso_fillet_m(&self, solver: &WearableSolverParams) -> f64 {
        js_min(
            solver.torso_fillet_ratio * js_min(js_min(self.rx, self.rz_front), self.rz_back),
            0.45 * (self.y_max - self.y_min),
        )
    }
}

/// Posable wearable body rig (bind space) built from a species body cage.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct WearableBodyRig {
    pub bones: BTreeMap<String, WearableBoneSeg>,
    pub colliders: Vec<WearableBodyCollider>,
    pub bind_sole: f64,
    pub tail_origin: [f64; 3],
    pub wing_origin: [f64; 3],
    pub chest_center_z: f64,
}

/// Error raised when a cage cannot drive the wearable rig.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct WearableRigError(pub String);

impl std::fmt::Display for WearableRigError {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        write!(f, "wearable body rig: {}", self.0)
    }
}

impl std::error::Error for WearableRigError {}

impl WearableBodyRig {
    /// Builds the posable rig (mirrors `buildWearableBodyRig`).
    pub fn from_cage(cage: &WearableBodyCage) -> Result<Self, WearableRigError> {
        let mut bones = BTreeMap::new();
        for (name, s) in &cage.bones {
            bones.insert(
                name.clone(),
                WearableBoneSeg {
                    origin: s.origin_m,
                    end: s.end_m,
                    center: s.center_m,
                    rx: s.radius_x_m,
                    rz_front: s.radius_z_front_m,
                    rz_back: s.radius_z_back_m,
                    y_min: s.bounds_min_m[1],
                    y_max: s.bounds_max_m[1],
                },
            );
        }
        for req in [
            "pelvis", "spine", "chest", "neck", "head", "shoulder.L", "shoulder.R", "upperArm.L",
            "upperArm.R", "thigh.L", "thigh.R",
        ] {
            if !bones.contains_key(req) {
                return Err(WearableRigError(format!("missing bone {req}")));
            }
        }
        let idx = |name: &str| wearable_bone_index(name).expect("library bone");
        let mut colliders = Vec::new();
        let shoulder_y = js_min(bones["shoulder.L"].origin[1], bones["shoulder.R"].origin[1]);
        for name in WEARABLE_TORSO_BONES {
            let b = &bones[name];
            let y_max = if name == "chest" { js_min(b.y_max, shoulder_y) } else { b.y_max };
            let kind = if name == "head" {
                WearableColliderKind::Ellipsoid
            } else {
                WearableColliderKind::Elliptic
            };
            colliders.push(WearableBodyCollider {
                kind,
                bone: idx(name),
                label: name.to_string(),
                center_xz: [b.center[0], b.center[2]],
                rx: b.rx,
                rz_front: b.rz_front,
                rz_back: b.rz_back,
                y_min: b.y_min,
                y_max,
                a: [0.0; 3],
                b: [0.0; 3],
                r: 0.0,
            });
        }
        let neck = bones["neck"].clone();
        let capsule = |bone: usize, label: String, a: [f64; 3], b: [f64; 3], r: f64| {
            WearableBodyCollider {
                kind: WearableColliderKind::Capsule,
                bone,
                label,
                center_xz: [0.0; 2],
                rx: 0.0,
                rz_front: 0.0,
                rz_back: 0.0,
                y_min: 0.0,
                y_max: 0.0,
                a,
                b,
                r,
            }
        };
        for side in ["L", "R"] {
            let sh = &bones[&format!("shoulder.{side}")];
            let sign = if side == "L" { -1.0 } else { 1.0 };
            let sh_r = 0.5 * (sh.rx + 0.5 * (sh.rz_front + sh.rz_back));
            colliders.push(capsule(
                idx("chest"),
                format!("trapezius.{side}"),
                [sign * neck.rx * 0.8, neck.y_min + 0.01, neck.center[2]],
                [sh.origin[0], sh.origin[1] + 0.02, sh.origin[2]],
                0.6 * sh_r,
            ));
            for limb in WEARABLE_LIMB_BONES {
                let name = format!("{limb}.{side}");
                let Some(b) = bones.get(&name) else { continue };
                colliders.push(capsule(
                    idx(&name),
                    name.clone(),
                    b.origin,
                    b.end,
                    0.5 * (b.rx + 0.5 * (b.rz_front + b.rz_back)),
                ));
            }
        }
        let mut tail_origin = None;
        let mut wing_origin = None;
        for o in &cage.protected_organs {
            if !WEARABLE_PHYSICAL_ORGANS.contains(&o.kind.as_str()) || !o.radius_m.is_finite() {
                continue;
            }
            let bone = match o.kind.as_str() {
                "tail" => "tail".to_string(),
                "wings" => "wings".to_string(),
                _ => o.bone.clone().unwrap_or_else(|| "head".to_string()),
            };
            let Some(bi) = wearable_bone_index(&bone) else { continue };
            if bone == "tail" && tail_origin.is_none() {
                tail_origin = Some(o.p0_m);
            }
            if bone == "wings" && wing_origin.is_none() {
                wing_origin = Some(o.p0_m);
            }
            colliders.push(capsule(bi, format!("organ:{}", o.kind), o.p0_m, o.p1_m, o.radius_m));
        }
        let mut bind_sole = f64::INFINITY;
        for c in &colliders {
            if c.kind == WearableColliderKind::Capsule
                && WEARABLE_BONE_ORDER[c.bone].starts_with("foot.")
            {
                bind_sole = js_min(js_min(bind_sole, c.a[1] - c.r), c.b[1] - c.r);
            }
        }
        if !bind_sole.is_finite() {
            bind_sole = 0.0;
        }
        let tail_origin = tail_origin.unwrap_or(bones["pelvis"].origin);
        let wing_origin = wing_origin.unwrap_or(bones["chest"].origin);
        let chest_center_z = bones["chest"].center[2];
        Ok(Self { bones, colliders, bind_sole, tail_origin, wing_origin, chest_center_z })
    }

    /// Builds the rig from an M3-01 [`BodyCage`].
    pub fn from_body_cage(cage: &BodyCage) -> Result<Self, WearableRigError> {
        Self::from_cage(&WearableBodyCage::from_body_cage(cage))
    }

    fn bone_origin(&self, name: &str) -> Option<[f64; 3]> {
        match name {
            "tail" => Some(self.tail_origin),
            "wings" => Some(self.wing_origin),
            _ => self.bones.get(name).map(|b| b.origin),
        }
    }

    fn nearest_bone(&self, p: [f64; 3], candidates: &[String]) -> usize {
        let mut best = candidates[0].as_str();
        let mut best_d = f64::INFINITY;
        for name in candidates {
            let Some(b) = self.bones.get(name) else { continue };
            let d = seg_dist(p, b.origin, b.end);
            if d < best_d - 1e-12 {
                best_d = d;
                best = name;
            }
        }
        wearable_bone_index(best).expect("pin bone is a library bone")
    }
}

/// World transform of a posed bone: world(x) = t + r (x - o).
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
pub struct WearableBoneTransform {
    pub r: [f64; 9],
    pub t: [f64; 3],
    pub o: [f64; 3],
}

impl WearableBoneTransform {
    #[inline]
    pub fn apply(&self, p: [f64; 3]) -> [f64; 3] {
        let d = m3_vec(&self.r, [p[0] - self.o[0], p[1] - self.o[1], p[2] - self.o[2]]);
        [self.t[0] + d[0], self.t[1] + d[1], self.t[2] + d[2]]
    }
}

/// Posed rig: one transform per [`WEARABLE_BONE_ORDER`] entry (None when the cage lacks it).
pub type WearablePosedRig = [Option<WearableBoneTransform>; 21];

/// Forward kinematics for `pose` blended by `s` with a world root offset.
pub fn wearable_pose_rig(
    rig: &WearableBodyRig,
    pose: &WearablePose,
    s: f64,
    root_offset: [f64; 3],
) -> WearablePosedRig {
    let lib = wearable_pose_library();
    let mut out: WearablePosedRig = [None; 21];
    for (i, name) in WEARABLE_BONE_ORDER.iter().enumerate() {
        let Some(o) = rig.bone_origin(name) else { continue };
        let parent = lib.bone_parents[*name].as_str();
        let rot = pose.rotations_deg.get(*name);
        let local = match rot {
            Some(r) => wearable_euler_matrix(r[0] * s, r[1] * s, r[2] * s),
            None => MAT3_IDENTITY,
        };
        if parent.is_empty() {
            out[i] = Some(WearableBoneTransform {
                r: local,
                t: [o[0] + root_offset[0], o[1] + root_offset[1], o[2] + root_offset[2]],
                o,
            });
            continue;
        }
        let Some(p) = out[wearable_bone_index(parent).expect("parent")] else { continue };
        let d = m3_vec(&p.r, [o[0] - p.o[0], o[1] - p.o[1], o[2] - p.o[2]]);
        out[i] = Some(WearableBoneTransform {
            r: if rot.is_some() { m3_mul(&p.r, &local) } else { p.r },
            t: [p.t[0] + d[0], p.t[1] + d[1], p.t[2] + d[2]],
            o,
        });
    }
    out
}

/// Integral of the smoothstep blend over [0, t].
pub fn wearable_blend_integral(blend_s: f64, t: f64) -> f64 {
    if blend_s <= 0.0 {
        return t;
    }
    if t >= blend_s {
        return 0.5 * blend_s + (t - blend_s);
    }
    let u = js_max(0.0, t / blend_s);
    blend_s * (u * u * u - 0.5 * u * u * u * u)
}

/// Root offset at time `t` (ground alignment, ramped root velocity, ballistic arc).
pub fn wearable_root_offset(rig: &WearableBodyRig, pose: &WearablePose, s: f64, t: f64) -> [f64; 3] {
    let v = pose.root_velocity_mps;
    let travel = wearable_blend_integral(pose.blend_s, t);
    let mut off = [v[0] * travel, v[1] * travel, v[2] * travel];
    if pose.grounded {
        let posed = wearable_pose_rig(rig, pose, s, [0.0, 0.0, 0.0]);
        let mut low = f64::INFINITY;
        for c in &rig.colliders {
            if c.kind != WearableColliderKind::Capsule
                || !WEARABLE_BONE_ORDER[c.bone].starts_with("foot.")
            {
                continue;
            }
            let Some(bt) = posed[c.bone] else { continue };
            low = js_min(js_min(low, bt.apply(c.a)[1] - c.r), bt.apply(c.b)[1] - c.r);
        }
        if low.is_finite() {
            off[1] += rig.bind_sole - low;
        }
    } else if pose.airborne_apex_m > 0.0 {
        let v0 = (2.0 * -WEARABLE_GRAVITY_Y * pose.airborne_apex_m).sqrt();
        let tc = js_min(t, v0 / -WEARABLE_GRAVITY_Y);
        off[1] += v0 * tc + 0.5 * WEARABLE_GRAVITY_Y * tc * tc;
    }
    off
}

/// World-space instance of a body collider for the current pose.
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct WearableWorldCollider {
    pub a: [f64; 3],
    pub b: [f64; 3],
    pub xf: WearableBoneTransform,
    pub bc: [f64; 3],
    pub br: f64,
}

/// Posed world colliders (index-aligned with `rig.colliders`).
#[derive(Debug, Clone, PartialEq)]
pub struct WearableWorldColliders {
    pub items: Vec<WearableWorldCollider>,
}

impl WearableWorldColliders {
    pub fn new(rig: &WearableBodyRig) -> Self {
        let zero = WearableBoneTransform { r: MAT3_IDENTITY, t: [0.0; 3], o: [0.0; 3] };
        Self {
            items: vec![
                WearableWorldCollider { a: [0.0; 3], b: [0.0; 3], xf: zero, bc: [0.0; 3], br: 0.0 };
                rig.colliders.len()
            ],
        }
    }

    pub fn update(&mut self, rig: &WearableBodyRig, posed: &WearablePosedRig) {
        for (w, c) in self.items.iter_mut().zip(&rig.colliders) {
            let bt = posed[c.bone].expect("collider bone is posed");
            if c.kind == WearableColliderKind::Capsule {
                w.a = bt.apply(c.a);
                w.b = bt.apply(c.b);
                w.bc = [
                    (w.a[0] + w.b[0]) * 0.5,
                    (w.a[1] + w.b[1]) * 0.5,
                    (w.a[2] + w.b[2]) * 0.5,
                ];
                let hx = w.b[0] - w.a[0];
                let hy = w.b[1] - w.a[1];
                let hz = w.b[2] - w.a[2];
                w.br = 0.5 * (hx * hx + hy * hy + hz * hz).sqrt() + c.r;
            } else {
                w.xf = bt;
                let cy = 0.5 * (c.y_min + c.y_max);
                w.bc = bt.apply([c.center_xz[0], cy, c.center_xz[1]]);
                let rr = js_max(js_max(c.rx, c.rz_front), c.rz_back);
                let hh = 0.5 * (c.y_max - c.y_min);
                w.br = (rr * rr + hh * hh).sqrt();
            }
        }
    }
}

/// Signed distance (m, negative inside) from `p` to a posed collider. When `offset` is
/// `Some` and the distance is below it, also returns the projected point at `offset`.
pub fn wearable_collider_sd(
    c: &WearableBodyCollider,
    w: &WearableWorldCollider,
    solver: &WearableSolverParams,
    p: [f64; 3],
    offset: Option<f64>,
) -> (f64, Option<[f64; 3]>) {
    let wants = |sd: f64| matches!(offset, Some(o) if sd < o);
    let off = offset.unwrap_or(0.0);
    if c.kind == WearableColliderKind::Capsule {
        let a = w.a;
        let b = w.b;
        let abx = b[0] - a[0];
        let aby = b[1] - a[1];
        let abz = b[2] - a[2];
        let l2 = abx * abx + aby * aby + abz * abz;
        let mut t = 0.0;
        if l2 > 1e-12 {
            t = js_min(
                1.0,
                js_max(0.0, ((p[0] - a[0]) * abx + (p[1] - a[1]) * aby + (p[2] - a[2]) * abz) / l2),
            );
        }
        let cx = a[0] + abx * t;
        let cy = a[1] + aby * t;
        let cz = a[2] + abz * t;
        let mut dx = p[0] - cx;
        let mut dy = p[1] - cy;
        let mut dz = p[2] - cz;
        let d = (dx * dx + dy * dy + dz * dz).sqrt();
        let sd = d - c.r;
        if !wants(sd) {
            return (sd, None);
        }
        if d > 1e-9 {
            dx /= d;
            dy /= d;
            dz /= d;
        } else {
            dx = 0.0;
            dy = 0.0;
            dz = -1.0;
        }
        let m = c.r + off;
        return (sd, Some([cx + dx * m, cy + dy * m, cz + dz * m]));
    }
    let r = &w.xf.r;
    let o = w.xf.o;
    let tt = w.xf.t;
    let rel = [p[0] - tt[0], p[1] - tt[1], p[2] - tt[2]];
    let lx = r[0] * rel[0] + r[3] * rel[1] + r[6] * rel[2] + o[0];
    let ly = r[1] * rel[0] + r[4] * rel[1] + r[7] * rel[2] + o[1];
    let lz = r[2] * rel[0] + r[5] * rel[1] + r[8] * rel[2] + o[2];
    let to_world = |n: [f64; 3]| {
        let wp = m3_vec(r, [n[0] - o[0], n[1] - o[1], n[2] - o[2]]);
        [tt[0] + wp[0], tt[1] + wp[1], tt[2] + wp[2]]
    };
    if c.kind == WearableColliderKind::Ellipsoid {
        let cy = 0.5 * (c.y_min + c.y_max);
        let ry = js_max(0.5 * (c.y_max - c.y_min), 1e-4);
        let ex = lx - c.center_xz[0];
        let ey = ly - cy;
        let ez = lz - c.center_xz[1];
        let erz = if ez >= 0.0 { c.rz_front } else { c.rz_back };
        let kx = ex / c.rx;
        let ky = ey / ry;
        let kz = ez / erz;
        let k = (kx * kx + ky * ky + kz * kz).sqrt();
        let len = (ex * ex + ey * ey + ez * ez).sqrt();
        if k < 1e-9 || len < 1e-9 {
            let sd0 = -js_min(js_min(c.rx, ry), erz);
            if !wants(sd0) {
                return (sd0, None);
            }
            return (sd0, Some(to_world([c.center_xz[0], cy, c.center_xz[1] - erz - off])));
        }
        let sd = len * (1.0 - 1.0 / k);
        if !wants(sd) {
            return (sd, None);
        }
        let m = len / k + off;
        return (
            sd,
            Some(to_world([
                c.center_xz[0] + (ex / len) * m,
                cy + (ey / len) * m,
                c.center_xz[1] + (ez / len) * m,
            ])),
        );
    }
    let dx = lx - c.center_xz[0];
    let dz = lz - c.center_xz[1];
    let rz = if dz >= 0.0 { c.rz_front } else { c.rz_back };
    let rr = (dx * dx + dz * dz).sqrt();
    let mut ux = 0.0;
    let mut uz = -1.0;
    if rr > 1e-9 {
        ux = dx / rr;
        uz = dz / rr;
    }
    let ex = ux / c.rx;
    let ez = uz / rz;
    let br = 1.0 / (ex * ex + ez * ez).sqrt();
    let radial = rr - br;
    let y_sign = if ly > 0.5 * (c.y_min + c.y_max) { 1.0 } else { -1.0 };
    let dys = if y_sign > 0.0 { ly - c.y_max } else { c.y_min - ly };
    let f = c.torso_fillet_m(solver);
    let qx = radial + f;
    let qy = dys + f;
    let (sd, zone) = if qx > 0.0 && qy > 0.0 {
        ((qx * qx + qy * qy).sqrt() - f, 1)
    } else if dys > 0.0 {
        (dys, 2)
    } else {
        (radial, 0)
    };
    if !wants(sd) {
        return (sd, None);
    }
    let (mut nx, mut ny, mut nz) = (lx, ly, lz);
    if zone == 0 {
        let m = br + off;
        nx = c.center_xz[0] + ux * m;
        nz = c.center_xz[1] + uz * m;
    } else if zone == 2 {
        ny = if y_sign > 0.0 { c.y_max + off } else { c.y_min - off };
    } else {
        let len = js_max(sd + f, 1e-9);
        let k = off - sd;
        nx = lx + ux * (qx / len) * k;
        nz = lz + uz * (qx / len) * k;
        ny = ly + y_sign * (qy / len) * k;
    }
    (sd, Some(to_world([nx, ny, nz])))
}

// ---------------------------------------------------------------------------
// Wearable cloth panel
// ---------------------------------------------------------------------------

/// Non-cloth hardware voxel (collar, clasp, trim) with its authored part bone.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct WearableRigidSample {
    pub p: [f64; 3],
    pub bone: String,
}

/// Authored / fitted wearable cell in 1 cm units (`y` already includes any fitted `dy`).
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct WearableCell {
    pub x: f64,
    pub y: f64,
    pub z: f64,
    pub cloth: bool,
    pub bone: String,
}

/// Downsampled rigid hardware riding a library bone.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct WearableRigidPoint {
    pub p: [f64; 3],
    pub bone: usize,
}

/// XPBD distance edge `(a, b, rest_length_m)`.
pub type WearableEdge = (usize, usize, f64);

/// Panel construction statistics.
#[derive(Debug, Clone, Default, PartialEq, Serialize, Deserialize)]
pub struct WearablePanelStats {
    pub particles: usize,
    pub pins: usize,
    pub stretch_constraints: usize,
    pub shear_constraints: usize,
    pub bend_constraints: usize,
    pub triangles: usize,
    pub rigid_samples: usize,
    pub islands: usize,
    pub auto_pinned_islands: usize,
    pub cloth_voxels: usize,
    pub rigid_voxels: usize,
}

/// Wearable garment cloth lattice (cylindrical body-hugging bins, collar pins, tethers).
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct WearableClothPanel {
    pub id: String,
    /// Worn rest positions (bind space, settled out of the bind-pose body).
    pub rest: Vec<[f64; 3]>,
    pub pinned: Vec<bool>,
    /// Library bone index each pin rides (meaningful for pinned particles only).
    pub pin_bone: Vec<usize>,
    pub stretch: Vec<WearableEdge>,
    pub shear: Vec<WearableEdge>,
    pub bend: Vec<WearableEdge>,
    pub triangles: Vec<[usize; 3]>,
    /// Long-range attachment tether target pin per particle (`None` for pins).
    pub tether_pin: Vec<Option<usize>>,
    pub tether_len: Vec<f64>,
    pub rigid: Vec<WearableRigidPoint>,
    pub stats: WearablePanelStats,
}

struct BinEntry {
    row: i64,
    t: i64,
    r: f64,
    p: [f64; 3],
}

impl WearableClothPanel {
    /// Converts authored / fitted 1 cm wearable cells into a panel (mirrors `buildWearableClothPanel`).
    pub fn from_cells(cells: &[WearableCell], rig: &WearableBodyRig, pin_top_edge: bool, id: &str) -> Self {
        let mut cloth = Vec::new();
        let mut rigid = Vec::new();
        for c in cells {
            let p = [
                (c.x + 0.5) * WEARABLE_CELL_M,
                (c.y + 0.5) * WEARABLE_CELL_M,
                (c.z + 0.5) * WEARABLE_CELL_M,
            ];
            if c.cloth {
                cloth.push(p);
            } else {
                rigid.push(WearableRigidSample { p, bone: c.bone.clone() });
            }
        }
        Self::from_samples(&cloth, &rigid, rig, pin_top_edge, id)
    }

    /// Builds a panel from cloth voxel centers and rigid hardware samples
    /// (mirrors `buildWearableClothPanelFromSamples`).
    pub fn from_samples(
        cloth_pts: &[[f64; 3]],
        rigid_pts: &[WearableRigidSample],
        rig: &WearableBodyRig,
        pin_top_edge: bool,
        id: &str,
    ) -> Self {
        let lib = wearable_pose_library();
        let solver = &lib.solver;
        let bins = solver.theta_bins;
        let row_m = solver.row_spacing_m;
        let zc = rig.chest_center_z;
        let pi = std::f64::consts::PI;
        let mut bin_map: BTreeMap<i64, BinEntry> = BTreeMap::new();
        for p in cloth_pts {
            let dzb = p[2] - zc;
            let theta = p[0].atan2(-dzb);
            let mut t = (((theta + pi) / (2.0 * pi)) * bins as f64).floor() as i64;
            if t >= bins {
                t = bins - 1;
            }
            if t < 0 {
                t = 0;
            }
            let row = (p[1] / row_m).floor() as i64;
            let key = row * bins + t;
            let r = (p[0] * p[0] + dzb * dzb).sqrt();
            match bin_map.get_mut(&key) {
                None => {
                    bin_map.insert(key, BinEntry { row, t, r, p: *p });
                }
                Some(cur) => {
                    if r < cur.r || (r == cur.r && (p[1] < cur.p[1] || (p[1] == cur.p[1] && p[0] < cur.p[0]))) {
                        *cur = BinEntry { row, t, r, p: *p };
                    }
                }
            }
        }
        let mut index: BTreeMap<i64, usize> = BTreeMap::new();
        let mut rest: Vec<[f64; 3]> = Vec::new();
        let mut rows_of = Vec::new();
        let mut cols_of = Vec::new();
        for (key, b) in &bin_map {
            let dzb = b.p[2] - zc;
            let r = js_max(b.r, 1e-6);
            let inner = js_max(0.0, r - 0.5 * WEARABLE_CELL_M) / r;
            index.insert(*key, rest.len());
            rest.push([b.p[0] * inner, b.p[1], zc + dzb * inner]);
            rows_of.push(b.row);
            cols_of.push(b.t);
        }
        let n = rest.len();
        let lookup = |row: i64, t: i64| index.get(&(row * bins + (((t % bins) + bins) % bins))).copied();
        let rigid_samples = downsample_rigid(rigid_pts, solver.rigid_sample_spacing_m, rig, lib);
        let mut stretch: Vec<WearableEdge> = Vec::new();
        let mut shear: Vec<WearableEdge> = Vec::new();
        let mut bend: Vec<WearableEdge> = Vec::new();
        let mut triangles = Vec::new();
        let dist = |rest: &[[f64; 3]], i: usize, j: usize| {
            len3(rest[j][0] - rest[i][0], rest[j][1] - rest[i][1], rest[j][2] - rest[i][2])
        };
        for i in 0..n {
            let row = rows_of[i];
            let t = cols_of[i];
            let right = if bins > 2 { lookup(row, t + 1) } else { None };
            let up = lookup(row + 1, t);
            let up_right = lookup(row + 1, t + 1);
            if let Some(rt) = right.filter(|&rt| rt != i) {
                stretch.push((i, rt, dist(&rest, i, rt)));
            }
            if let Some(u) = up {
                stretch.push((i, u, dist(&rest, i, u)));
            }
            if let Some(ur) = up_right.filter(|&ur| ur != i) {
                shear.push((i, ur, dist(&rest, i, ur)));
            }
            if let Some(ul) = lookup(row + 1, t - 1).filter(|&ul| ul != i) {
                shear.push((i, ul, dist(&rest, i, ul)));
            }
            if bins > 4 {
                if let Some(r2) = lookup(row, t + 2).filter(|&r2| r2 != i) {
                    bend.push((i, r2, dist(&rest, i, r2)));
                }
            }
            if let Some(u2) = lookup(row + 2, t) {
                bend.push((i, u2, dist(&rest, i, u2)));
            }
            if let (Some(rt), Some(u), Some(ur)) = (right, up, up_right) {
                triangles.push([i, rt, ur]);
                triangles.push([i, ur, u]);
            }
        }
        // Pins: collar band column tops + cloth sewn to rigid hardware.
        let mut pinned = vec![false; n];
        let mut col_top: BTreeMap<i64, usize> = BTreeMap::new();
        for i in 0..n {
            match col_top.get(&cols_of[i]) {
                Some(&cur) if rows_of[i] <= rows_of[cur] => {}
                _ => {
                    col_top.insert(cols_of[i], i);
                }
            }
        }
        let mut top_y = f64::NEG_INFINITY;
        for &i in col_top.values() {
            top_y = js_max(top_y, rest[i][1]);
        }
        if pin_top_edge {
            for &i in col_top.values() {
                if rest[i][1] >= top_y - 0.08 {
                    pinned[i] = true;
                }
            }
        }
        if !rigid_samples.is_empty() && n > 0 {
            let r2 = solver.cloth_pin_rigid_radius_m + 0.5 * solver.rigid_sample_spacing_m;
            for i in 0..n {
                if pinned[i] {
                    continue;
                }
                for q in &rigid_samples {
                    if len3(q.p[0] - rest[i][0], q.p[1] - rest[i][1], q.p[2] - rest[i][2]) <= r2 {
                        pinned[i] = true;
                        break;
                    }
                }
            }
        }
        // Islands without any pin get their top row pinned (sewn to the garment body).
        let mut adj: Vec<Vec<usize>> = vec![Vec::new(); n];
        for &(a, b, _) in stretch.iter().chain(shear.iter()) {
            adj[a].push(b);
            adj[b].push(a);
        }
        let mut island = vec![-1i64; n];
        let mut islands = 0usize;
        let mut auto_pinned_islands = 0usize;
        for s0 in 0..n {
            if island[s0] >= 0 {
                continue;
            }
            let mut members = Vec::new();
            let mut stack = vec![s0];
            island[s0] = islands as i64;
            while let Some(k) = stack.pop() {
                members.push(k);
                for &j in &adj[k] {
                    if island[j] < 0 {
                        island[j] = islands as i64;
                        stack.push(j);
                    }
                }
            }
            if !members.iter().any(|&k| pinned[k]) {
                auto_pinned_islands += 1;
                let max_row = members.iter().map(|&k| rows_of[k]).max().unwrap_or(0);
                for &k in &members {
                    if rows_of[k] == max_row {
                        pinned[k] = true;
                    }
                }
            }
            islands += 1;
        }
        let mut pin_bone = vec![0usize; n];
        for i in 0..n {
            if pinned[i] {
                pin_bone[i] = rig.nearest_bone(rest[i], &lib.pin_bones);
            }
        }
        settle_worn_rest(&mut rest, &pinned, rig);
        for e in stretch.iter_mut().chain(shear.iter_mut()).chain(bend.iter_mut()) {
            e.2 = dist(&rest, e.0, e.1);
        }
        let free_edge = |e: &WearableEdge| !(pinned[e.0] && pinned[e.1]);
        let stretch: Vec<WearableEdge> = stretch.into_iter().filter(free_edge).collect();
        let shear: Vec<WearableEdge> = shear.into_iter().filter(free_edge).collect();
        let bend: Vec<WearableEdge> = bend.into_iter().filter(free_edge).collect();
        let pin_list: Vec<usize> = (0..n).filter(|&i| pinned[i]).collect();
        let mut tether_pin = vec![None; n];
        let mut tether_len = vec![0.0; n];
        for i in 0..n {
            if pinned[i] {
                continue;
            }
            let mut best = None;
            let mut best_d = f64::INFINITY;
            for &j in &pin_list {
                let d = dist(&rest, i, j);
                if d < best_d - 1e-12 {
                    best_d = d;
                    best = Some(j);
                }
            }
            tether_pin[i] = best;
            tether_len[i] = best_d;
        }
        let stats = WearablePanelStats {
            particles: n,
            pins: pinned.iter().filter(|&&p| p).count(),
            stretch_constraints: stretch.len(),
            shear_constraints: shear.len(),
            bend_constraints: bend.len(),
            triangles: triangles.len(),
            rigid_samples: rigid_samples.len(),
            islands,
            auto_pinned_islands,
            cloth_voxels: cloth_pts.len(),
            rigid_voxels: rigid_pts.len(),
        };
        Self {
            id: id.to_string(),
            rest,
            pinned,
            pin_bone,
            stretch,
            shear,
            bend,
            triangles,
            tether_pin,
            tether_len,
            rigid: rigid_samples,
            stats,
        }
    }
}

fn downsample_rigid(
    pts: &[WearableRigidSample],
    spacing: f64,
    rig: &WearableBodyRig,
    lib: &WearablePoseLibrary,
) -> Vec<WearableRigidPoint> {
    let mut cells: BTreeMap<String, [f64; 4]> = BTreeMap::new();
    for s in pts {
        let p = s.p;
        let key = format!(
            "{}|{},{},{}",
            s.bone,
            (p[0] / spacing).floor() as i64,
            (p[1] / spacing).floor() as i64,
            (p[2] / spacing).floor() as i64
        );
        let cur = cells.entry(key).or_insert([0.0; 4]);
        cur[0] += p[0];
        cur[1] += p[1];
        cur[2] += p[2];
        cur[3] += 1.0;
    }
    cells
        .iter()
        .map(|(k, c)| {
            let p = [c[0] / c[3], c[1] / c[3], c[2] / c[3]];
            let authored = &k[..k.find('|').unwrap_or(0)];
            let posable = lib.bone_parents.contains_key(authored) && rig.bone_origin(authored).is_some();
            let bone = if posable {
                wearable_bone_index(authored).expect("library bone")
            } else {
                rig.nearest_bone(p, &lib.pin_bones)
            };
            WearableRigidPoint { p, bone }
        })
        .collect()
}

fn idle_world(rig: &WearableBodyRig) -> (WearablePosedRig, WearableWorldColliders) {
    let lib = wearable_pose_library();
    let idle = &lib.poses[0];
    let posed = wearable_pose_rig(rig, idle, 0.0, wearable_root_offset(rig, idle, 0.0, 0.0));
    let mut world = WearableWorldColliders::new(rig);
    world.update(rig, &posed);
    (posed, world)
}

fn settle_worn_rest(rest: &mut [[f64; 3]], pinned: &[bool], rig: &WearableBodyRig) {
    let solver = &wearable_pose_library().solver;
    let (_, world) = idle_world(rig);
    let offset = solver.collision_offset_m;
    for _ in 0..3 {
        for (i, pt) in rest.iter_mut().enumerate() {
            if pinned[i] {
                continue;
            }
            for (c, w) in rig.colliders.iter().zip(&world.items) {
                let (sd, proj) = wearable_collider_sd(c, w, solver, *pt, Some(offset));
                if sd < offset {
                    *pt = proj.expect("projection below offset");
                }
            }
            if pt[1] < solver.cloth_thickness_m {
                pt[1] = solver.cloth_thickness_m;
            }
        }
    }
}

// ---------------------------------------------------------------------------
// Runtime wearable cloth rig (XPBD state stepped against a posed body)
// ---------------------------------------------------------------------------

/// Seat box generated for bench poses.
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
pub struct WearableBenchBox {
    pub min: [f64; 3],
    pub max: [f64; 3],
}

impl WearableBenchBox {
    fn from_world(rig: &WearableBodyRig, world: &WearableWorldColliders, posed: &WearablePosedRig) -> Self {
        let thick = wearable_pose_library().solver.cloth_thickness_m;
        let mut seat_top = f64::INFINITY;
        let mut z_min = f64::INFINITY;
        let mut z_max = f64::NEG_INFINITY;
        let pelvis = wearable_bone_index("pelvis").expect("pelvis");
        for (c, w) in rig.colliders.iter().zip(&world.items) {
            if c.bone == pelvis && c.kind == WearableColliderKind::Elliptic {
                let bottom = posed[pelvis]
                    .expect("pelvis posed")
                    .apply([c.center_xz[0], c.y_min, c.center_xz[1]]);
                seat_top = js_min(seat_top, bottom[1] - c.rz_back * 0.25);
                z_min = js_min(z_min, bottom[2] - c.rz_back - 0.05);
            }
            if c.kind == WearableColliderKind::Capsule && WEARABLE_BONE_ORDER[c.bone].starts_with("thigh.") {
                seat_top = js_min(seat_top, js_min(w.a[1], w.b[1]) - c.r);
                z_max = js_max(js_max(z_max, w.a[2]), w.b[2]);
            }
        }
        let top = seat_top - 2.0 * thick;
        Self { min: [-0.6, 0.0, z_min], max: [0.6, top, z_max] }
    }

    fn project(&self, p: &mut [f64; 3], thick: f64) {
        if p[0] <= self.min[0] || p[0] >= self.max[0] || p[2] <= self.min[2] || p[2] >= self.max[2] {
            return;
        }
        if p[1] >= self.max[1] + thick {
            return;
        }
        let up = self.max[1] + thick - p[1];
        let back = p[2] - (self.min[2] - thick);
        if up <= back {
            p[1] = self.max[1] + thick;
        } else {
            p[2] = self.min[2] - thick;
        }
    }
}

/// Runtime simulation LOD for wearable cloth.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
pub enum WearableClothLod {
    /// Full substeps x iterations XPBD with body collisions.
    Near,
    /// One substep, one iteration (cheap mid-field drape).
    Mid,
    /// Kinematic: the worn drape is skinned to its pin bones (no simulation).
    Far,
}

impl WearableClothLod {
    /// Distance-based LOD selection.
    pub fn for_distance(distance_m: f64) -> Self {
        if !(distance_m.is_finite()) || distance_m > WEARABLE_LOD_FAR_M {
            Self::Far
        } else if distance_m > WEARABLE_LOD_NEAR_M {
            Self::Mid
        } else {
            Self::Near
        }
    }
}

/// Per-step runtime diagnostics.
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
pub struct WearableClothStepStats {
    pub lod: WearableClothLod,
    pub substeps: u32,
    pub iterations: u32,
    pub max_pin_drift_m: f64,
    pub finite: bool,
}

/// Stateful wearable cloth (flat f64 positions / velocities) driven by a posed body rig.
#[derive(Debug, Clone, PartialEq)]
pub struct WearableClothRig {
    pub panel: WearableClothPanel,
    pub x: Vec<f64>,
    pub xp: Vec<f64>,
    pub v: Vec<f64>,
    pub lod: WearableClothLod,
    pub sim_time_s: f64,
    pub step_count: u64,
    world: WearableWorldColliders,
}

impl WearableClothRig {
    /// Places the worn panel on the given posed body (pins on their bones).
    pub fn new(panel: WearableClothPanel, rig: &WearableBodyRig, posed: &WearablePosedRig) -> Self {
        let n = panel.rest.len();
        let mut out = Self {
            x: vec![0.0; n * 3],
            xp: vec![0.0; n * 3],
            v: vec![0.0; n * 3],
            lod: WearableClothLod::Near,
            sim_time_s: 0.0,
            step_count: 0,
            world: WearableWorldColliders::new(rig),
            panel,
        };
        out.reset_to_pose(posed);
        out
    }

    /// Teleport / respawn reset: pins ride their bones, free particles take the worn rest.
    pub fn reset_to_pose(&mut self, posed: &WearablePosedRig) {
        for i in 0..self.panel.rest.len() {
            let q = if self.panel.pinned[i] {
                posed[self.panel.pin_bone[i]].expect("pin bone posed").apply(self.panel.rest[i])
            } else {
                self.panel.rest[i]
            };
            self.x[i * 3..i * 3 + 3].copy_from_slice(&q);
            self.v[i * 3..i * 3 + 3].copy_from_slice(&[0.0; 3]);
        }
    }

    /// Particle position.
    pub fn position(&self, i: usize) -> [f64; 3] {
        [self.x[i * 3], self.x[i * 3 + 1], self.x[i * 3 + 2]]
    }

    /// Maximum distance between a pinned particle and its bone-driven target.
    pub fn max_pin_drift_m(&self, posed: &WearablePosedRig) -> f64 {
        let mut worst: f64 = 0.0;
        for i in 0..self.panel.rest.len() {
            if !self.panel.pinned[i] {
                continue;
            }
            let q = posed[self.panel.pin_bone[i]].expect("pin bone posed").apply(self.panel.rest[i]);
            let p = self.position(i);
            worst = worst.max(len3(p[0] - q[0], p[1] - q[1], p[2] - q[2]));
        }
        worst
    }

    /// Advances one frame of `dt_s` with distance LOD against the posed body.
    pub fn step(
        &mut self,
        rig: &WearableBodyRig,
        posed: &WearablePosedRig,
        wind: [f64; 3],
        dt_s: f64,
        camera_distance_m: f64,
    ) -> WearableClothStepStats {
        let solver = &wearable_pose_library().solver;
        self.lod = WearableClothLod::for_distance(camera_distance_m);
        let dt = if dt_s.is_finite() { dt_s.clamp(0.0, 0.05) } else { 0.0 };
        let (subs, iters) = match self.lod {
            WearableClothLod::Near => (solver.substeps, solver.constraint_iterations),
            WearableClothLod::Mid => (1, 1),
            WearableClothLod::Far => (0, 0),
        };
        self.world.update(rig, posed);
        if self.lod == WearableClothLod::Far || dt <= 0.0 {
            self.skin_far(posed);
        } else {
            let h = dt / subs as f64;
            let world = self.world.clone();
            for _ in 0..subs {
                self.substep(rig, &world, posed, wind, h, iters, None);
            }
        }
        self.sim_time_s += dt;
        self.step_count += 1;
        WearableClothStepStats {
            lod: self.lod,
            substeps: subs,
            iterations: iters,
            max_pin_drift_m: self.max_pin_drift_m(posed),
            finite: self.x.iter().all(|v| v.is_finite()),
        }
    }

    fn skin_far(&mut self, posed: &WearablePosedRig) {
        let chest = posed[wearable_bone_index("chest").expect("chest")].expect("chest posed");
        for i in 0..self.panel.rest.len() {
            let bt = if self.panel.pinned[i] {
                posed[self.panel.pin_bone[i]].expect("pin bone posed")
            } else {
                chest
            };
            let q = bt.apply(self.panel.rest[i]);
            self.x[i * 3..i * 3 + 3].copy_from_slice(&q);
            self.v[i * 3..i * 3 + 3].copy_from_slice(&[0.0; 3]);
        }
    }

    /// One XPBD substep: integrate, pin, Gauss-Seidel (distance, tethers, collisions), velocity.
    #[allow(clippy::too_many_arguments)]
    pub fn substep(
        &mut self,
        rig: &WearableBodyRig,
        world: &WearableWorldColliders,
        posed: &WearablePosedRig,
        wind: [f64; 3],
        h: f64,
        iterations: u32,
        bench: Option<&WearableBenchBox>,
    ) {
        let solver = &wearable_pose_library().solver;
        let panel = &self.panel;
        let n = panel.rest.len();
        let x = &mut self.x;
        let xp = &mut self.xp;
        let v = &mut self.v;
        let drag = solver.drag_per_s;
        let damp = js_max(0.0, 1.0 - solver.damping_per_s * h);
        let vmax = solver.max_particle_speed_mps;
        // 1. Integrate free particles (gravity + aerodynamic drag toward the wind).
        for i in 0..n {
            let k = i * 3;
            xp[k] = x[k];
            xp[k + 1] = x[k + 1];
            xp[k + 2] = x[k + 2];
            if panel.pinned[i] {
                continue;
            }
            let mut vx = v[k] + drag * (wind[0] - v[k]) * h;
            let mut vy = v[k + 1] + (WEARABLE_GRAVITY_Y + drag * (wind[1] - v[k + 1])) * h;
            let mut vz = v[k + 2] + drag * (wind[2] - v[k + 2]) * h;
            vx *= damp;
            vy *= damp;
            vz *= damp;
            let sp = (vx * vx + vy * vy + vz * vz).sqrt();
            if sp > vmax {
                vx *= vmax / sp;
                vy *= vmax / sp;
                vz *= vmax / sp;
            }
            x[k] += vx * h;
            x[k + 1] += vy * h;
            x[k + 2] += vz * h;
        }
        // 2. Kinematic pins follow their bones exactly (zero pin drift).
        for i in 0..n {
            if !panel.pinned[i] {
                continue;
            }
            let q = posed[panel.pin_bone[i]].expect("pin bone posed").apply(panel.rest[i]);
            x[i * 3] = q[0];
            x[i * 3 + 1] = q[1];
            x[i * 3 + 2] = q[2];
        }
        // 3. Gauss-Seidel: XPBD distance constraints, tethers, then body collisions.
        let groups: [(&[WearableEdge], f64); 3] = [
            (&panel.stretch, solver.stretch_compliance),
            (&panel.shear, solver.shear_compliance),
            (&panel.bend, solver.bend_compliance),
        ];
        let offset = solver.collision_offset_m;
        let thick = solver.cloth_thickness_m;
        for _ in 0..iterations {
            for (edges, compliance) in groups {
                let alpha = compliance / (h * h);
                for &(a, b, r0) in edges {
                    let wa = if panel.pinned[a] { 0.0 } else { 1.0 };
                    let wb = if panel.pinned[b] { 0.0 } else { 1.0 };
                    let ws = wa + wb;
                    if ws == 0.0 {
                        continue;
                    }
                    let ka = a * 3;
                    let kb = b * 3;
                    let dx = x[kb] - x[ka];
                    let dy = x[kb + 1] - x[ka + 1];
                    let dz = x[kb + 2] - x[ka + 2];
                    let d = (dx * dx + dy * dy + dz * dz).sqrt();
                    if d < 1e-9 {
                        continue;
                    }
                    let corr = (d - r0) / (ws + alpha) / d;
                    if wa != 0.0 {
                        x[ka] += dx * corr;
                        x[ka + 1] += dy * corr;
                        x[ka + 2] += dz * corr;
                    }
                    if wb != 0.0 {
                        x[kb] -= dx * corr;
                        x[kb + 1] -= dy * corr;
                        x[kb + 2] -= dz * corr;
                    }
                }
            }
            for i in 0..n {
                let Some(j) = panel.tether_pin[i] else { continue };
                let k = i * 3;
                let kj = j * 3;
                let dx = x[k] - x[kj];
                let dy = x[k + 1] - x[kj + 1];
                let dz = x[k + 2] - x[kj + 2];
                let d = (dx * dx + dy * dy + dz * dz).sqrt();
                let lim = panel.tether_len[i] * solver.max_strain_ratio;
                if d <= lim || d < 1e-9 {
                    continue;
                }
                let sc = lim / d;
                x[k] = x[kj] + dx * sc;
                x[k + 1] = x[kj + 1] + dy * sc;
                x[k + 2] = x[kj + 2] + dz * sc;
            }
            for i in 0..n {
                if panel.pinned[i] {
                    continue;
                }
                let k = i * 3;
                let mut pt = [x[k], x[k + 1], x[k + 2]];
                for (c, w) in rig.colliders.iter().zip(&world.items) {
                    let ddx = pt[0] - w.bc[0];
                    let ddy = pt[1] - w.bc[1];
                    let ddz = pt[2] - w.bc[2];
                    let reach = w.br + offset + 0.01;
                    if ddx * ddx + ddy * ddy + ddz * ddz > reach * reach {
                        continue;
                    }
                    let (sd, proj) = wearable_collider_sd(c, w, solver, pt, Some(offset));
                    if sd < offset {
                        pt = proj.expect("projection below offset");
                    }
                }
                if pt[1] < thick {
                    pt[1] = thick;
                }
                if let Some(bench) = bench {
                    bench.project(&mut pt, thick);
                }
                x[k] = pt[0];
                x[k + 1] = pt[1];
                x[k + 2] = pt[2];
            }
        }
        // 4. Velocity update from the projected positions.
        for i in 0..n {
            let k = i * 3;
            if panel.pinned[i] {
                v[k] = 0.0;
                v[k + 1] = 0.0;
                v[k + 2] = 0.0;
                continue;
            }
            v[k] = (x[k] - xp[k]) / h;
            v[k + 1] = (x[k + 1] - xp[k + 1]) / h;
            v[k + 2] = (x[k + 2] - xp[k + 2]) / h;
        }
    }
}

// ---------------------------------------------------------------------------
// 10-pose kinematic sweep evaluator
// ---------------------------------------------------------------------------

/// Rest-pose penetration baseline per (sample, collider).
#[derive(Debug, Clone, PartialEq)]
pub struct WearableRestBaseline {
    pub cloth: Vec<f64>,
    pub rigid: Vec<f64>,
    pub rest_cage_intersection_mm: f64,
}

/// Structured per-pose clearance metrics (field names match the JS gate report).
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct WearablePoseClearance {
    pub pose: String,
    pub max_penetration_mm: f64,
    pub cloth_penetration_mm: f64,
    pub rigid_penetration_mm: f64,
    pub raw_penetration_mm: f64,
    pub penetration_bone: String,
    pub penetration_sample: String,
    pub peak_time_s: f64,
    pub self_fold_ratio: f64,
    pub pin_stretch_ratio: f64,
    pub max_stretch_ratio: f64,
    pub env_penetration_mm: f64,
    pub passed: bool,
    pub failure_reason: Option<String>,
}

/// Full 10-pose clearance report.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct WearableClearanceReport {
    pub passed: bool,
    pub poses: Vec<WearablePoseClearance>,
    pub failed_poses: Vec<String>,
    pub worst_pose: String,
    pub max_penetration_mm: f64,
    pub rest_cage_intersection_mm: f64,
}

/// Computes the rest-pose baseline (mirrors `computeRestBaseline`).
pub fn wearable_rest_baseline(panel: &WearableClothPanel, rig: &WearableBodyRig) -> WearableRestBaseline {
    let solver = &wearable_pose_library().solver;
    let (posed, world) = idle_world(rig);
    let n = panel.rest.len();
    let nc = rig.colliders.len();
    let pos = |i: usize| {
        if panel.pinned[i] {
            posed[panel.pin_bone[i]].expect("pin bone posed").apply(panel.rest[i])
        } else {
            panel.rest[i]
        }
    };
    let mut cloth = vec![0.0; (n + panel.stretch.len()) * nc];
    let mut rest_max: f64 = 0.0;
    for si in 0..n + panel.stretch.len() {
        let p = if si < n {
            pos(si)
        } else {
            let (a, b, _) = panel.stretch[si - n];
            let pa = pos(a);
            let pb = pos(b);
            [0.5 * (pa[0] + pb[0]), 0.5 * (pa[1] + pb[1]), 0.5 * (pa[2] + pb[2])]
        };
        for ci in 0..nc {
            let (sd, _) = wearable_collider_sd(&rig.colliders[ci], &world.items[ci], solver, p, None);
            if sd < 0.0 {
                cloth[si * nc + ci] = -sd;
                rest_max = js_max(rest_max, -sd);
            }
        }
    }
    let mut rigid = vec![0.0; panel.rigid.len() * nc];
    for (ri, rp) in panel.rigid.iter().enumerate() {
        let q = posed[rp.bone].expect("rigid bone posed").apply(rp.p);
        for ci in 0..nc {
            let (sd, _) = wearable_collider_sd(&rig.colliders[ci], &world.items[ci], solver, q, None);
            if sd < 0.0 {
                rigid[ri * nc + ci] = -sd;
            }
        }
    }
    WearableRestBaseline { cloth, rigid, rest_cage_intersection_mm: js_round3(rest_max * 1000.0) }
}

/// Evaluates one pose sweep (mirrors `evaluatePoseSweep`).
pub fn evaluate_wearable_pose_sweep(
    panel: &WearableClothPanel,
    rig: &WearableBodyRig,
    pose: &WearablePose,
    baseline: &WearableRestBaseline,
) -> WearablePoseClearance {
    let lib = wearable_pose_library();
    let solver = &lib.solver;
    let th = &lib.thresholds;
    let n = panel.rest.len();
    let dt = solver.frame_dt_s;
    let subs = solver.substeps;
    let h = dt / subs as f64;
    let wind = pose.wind_mps.unwrap_or(solver.ambient_wind_mps);
    let total_s = pose.blend_s + pose.hold_s;
    let frames = ((total_s / dt).round() as i64).max(1);
    let nc = rig.colliders.len();
    let rest_posed = wearable_pose_rig(rig, pose, 0.0, wearable_root_offset(rig, pose, 0.0, 0.0));
    let mut cloth = WearableClothRig::new(panel.clone(), rig, &rest_posed);
    let mut world = WearableWorldColliders::new(rig);
    let mut posed = rest_posed;
    let mut bench: Option<WearableBenchBox> = None;
    let mut peak_cal = 0.0;
    let mut peak_raw = 0.0;
    let mut peak_label = String::new();
    let mut peak_kind = String::new();
    let mut peak_t = 0.0;
    let mut peak_rigid = 0.0;
    let mut peak_rigid_label = String::new();
    let mut peak_pin_stretch = 1.0;
    let mut peak_pin_stretch_label = String::new();
    let mut peak_stretch = 1.0;
    let mut env_pen: f64 = 0.0;
    let mut non_finite = false;

    for f in 1..=frames {
        if non_finite {
            break;
        }
        for sstep in 1..=subs as i64 {
            let t = ((f - 1) * subs as i64 + sstep) as f64 * h;
            let s = if pose.blend_s > 0.0 { smoothstep01(t / pose.blend_s) } else { 1.0 };
            posed = wearable_pose_rig(rig, pose, s, wearable_root_offset(rig, pose, s, t));
            world.update(rig, &posed);
            if pose.bench && bench.is_none() && s >= 1.0 {
                bench = Some(WearableBenchBox::from_world(rig, &world, &posed));
            }
            cloth.substep(rig, &world, &posed, wind, h, solver.constraint_iterations, bench.as_ref());
        }
        if f % 2 == 0 || f == frames {
            if cloth.x.iter().any(|v| !v.is_finite()) {
                non_finite = true;
                break;
            }
            let t_now = f as f64 * dt;
            let final_frame = f == frames;
            let x = &cloth.x;
            // Cloth samples: particles + structural edge midpoints (rest-baseline calibrated).
            let mut calibrated = 0.0;
            let mut raw = 0.0;
            let mut label = String::new();
            let mut kind = "";
            let sample_count = n + panel.stretch.len();
            for si in 0..sample_count {
                let pt = if si < n {
                    [x[si * 3], x[si * 3 + 1], x[si * 3 + 2]]
                } else {
                    let (a, b, _) = panel.stretch[si - n];
                    [
                        0.5 * (x[a * 3] + x[b * 3]),
                        0.5 * (x[a * 3 + 1] + x[b * 3 + 1]),
                        0.5 * (x[a * 3 + 2] + x[b * 3 + 2]),
                    ]
                };
                for ci in 0..nc {
                    let w = &world.items[ci];
                    let ddx = pt[0] - w.bc[0];
                    let ddy = pt[1] - w.bc[1];
                    let ddz = pt[2] - w.bc[2];
                    let reach = w.br + 0.01;
                    if ddx * ddx + ddy * ddy + ddz * ddz > reach * reach {
                        continue;
                    }
                    let (sd, _) = wearable_collider_sd(&rig.colliders[ci], w, solver, pt, None);
                    if sd >= 0.0 {
                        continue;
                    }
                    let depth = -sd;
                    let cal = depth - baseline.cloth[si * nc + ci];
                    if depth > raw {
                        raw = depth;
                    }
                    if cal > calibrated {
                        calibrated = cal;
                        label = rig.colliders[ci].label.clone();
                        kind = if si >= n {
                            "edge"
                        } else if panel.pinned[si] {
                            "pin"
                        } else {
                            "particle"
                        };
                    }
                }
            }
            if calibrated > peak_cal {
                peak_cal = calibrated;
                peak_label = label;
                peak_kind = kind.to_string();
                peak_t = t_now;
            }
            if raw > peak_raw {
                peak_raw = raw;
            }
            // Rigid hardware samples ride their bone.
            for (ri, rp) in panel.rigid.iter().enumerate() {
                let q = posed[rp.bone].expect("rigid bone posed").apply(rp.p);
                for ci in 0..nc {
                    let w = &world.items[ci];
                    let ddx = q[0] - w.bc[0];
                    let ddy = q[1] - w.bc[1];
                    let ddz = q[2] - w.bc[2];
                    let reach = w.br + 0.01;
                    if ddx * ddx + ddy * ddy + ddz * ddz > reach * reach {
                        continue;
                    }
                    let (sd, _) = wearable_collider_sd(&rig.colliders[ci], w, solver, q, None);
                    if sd >= 0.0 {
                        continue;
                    }
                    let cal = -sd - baseline.rigid[ri * nc + ci];
                    if cal > peak_rigid {
                        peak_rigid = cal;
                        peak_rigid_label = rig.colliders[ci].label.clone();
                    }
                }
            }
            // Pin stretch: tether demand over the (two-row floored) rest distance.
            for i in 0..n {
                let Some(j) = panel.tether_pin[i] else { continue };
                let l = js_max(panel.tether_len[i], 2.0 * solver.row_spacing_m);
                let ratio = len3(
                    x[i * 3] - x[j * 3],
                    x[i * 3 + 1] - x[j * 3 + 1],
                    x[i * 3 + 2] - x[j * 3 + 2],
                ) / l;
                if ratio > peak_pin_stretch {
                    peak_pin_stretch = ratio;
                    let p = [x[i * 3], x[i * 3 + 1], x[i * 3 + 2]];
                    let mut best = String::new();
                    let mut best_sd = f64::INFINITY;
                    for ci in 0..nc {
                        let (sd, _) = wearable_collider_sd(&rig.colliders[ci], &world.items[ci], solver, p, None);
                        if sd < best_sd {
                            best_sd = sd;
                            best = rig.colliders[ci].label.clone();
                        }
                    }
                    peak_pin_stretch_label = best;
                }
            }
            for &(a, b, r0) in &panel.stretch {
                let ratio = len3(
                    x[b * 3] - x[a * 3],
                    x[b * 3 + 1] - x[a * 3 + 1],
                    x[b * 3 + 2] - x[a * 3 + 2],
                ) / r0;
                if ratio > peak_stretch {
                    peak_stretch = ratio;
                }
            }
            if final_frame {
                if let Some(bb) = bench {
                    for i in 0..n {
                        let y = x[i * 3 + 1];
                        if x[i * 3] > bb.min[0]
                            && x[i * 3] < bb.max[0]
                            && x[i * 3 + 2] > bb.min[2]
                            && x[i * 3 + 2] < bb.max[2]
                            && y < bb.max[1]
                        {
                            env_pen = js_max(env_pen, bb.max[1] - y);
                        }
                    }
                }
            }
        }
    }

    let x = &cloth.x;
    let mut folded = 0usize;
    for &(a, b, r0) in &panel.bend {
        let d = len3(x[b * 3] - x[a * 3], x[b * 3 + 1] - x[a * 3 + 1], x[b * 3 + 2] - x[a * 3 + 2]);
        if d < r0 * th.self_fold_compression_ratio {
            folded += 1;
        }
    }
    let self_fold = if panel.bend.is_empty() { 0.0 } else { folded as f64 / panel.bend.len() as f64 };
    let cloth_pen_mm = js_round3(peak_cal * 1000.0);
    let rigid_pen_mm = js_round3(peak_rigid * 1000.0);
    let failure = if non_finite {
        Some("non_finite_state".to_string())
    } else if cloth_pen_mm > th.max_penetration_mm {
        Some(format!("body_penetration:{peak_label}"))
    } else if rigid_pen_mm > th.max_penetration_mm {
        Some(format!("rigid_part_clip:{peak_rigid_label}"))
    } else if peak_pin_stretch > th.max_pin_stretch_ratio {
        Some(format!("pin_overstretch:{peak_pin_stretch_label}"))
    } else if self_fold > th.max_self_fold_ratio {
        Some("self_fold_collapse".to_string())
    } else {
        None
    };
    let cloth_wins = peak_cal >= peak_rigid;
    WearablePoseClearance {
        pose: pose.id.clone(),
        max_penetration_mm: js_max(cloth_pen_mm, rigid_pen_mm),
        cloth_penetration_mm: cloth_pen_mm,
        rigid_penetration_mm: rigid_pen_mm,
        raw_penetration_mm: js_round3(peak_raw * 1000.0),
        penetration_bone: if cloth_wins { peak_label } else { peak_rigid_label },
        penetration_sample: if cloth_wins { peak_kind } else { "rigid".to_string() },
        peak_time_s: js_round3(peak_t),
        self_fold_ratio: js_round3(self_fold),
        pin_stretch_ratio: js_round3(peak_pin_stretch),
        max_stretch_ratio: js_round3(peak_stretch),
        env_penetration_mm: js_round3(env_pen * 1000.0),
        passed: failure.is_none(),
        failure_reason: failure,
    }
}

/// Deterministic 10-pose kinematic clearance sweep (mirrors `evaluate10PoseClearance`).
pub fn evaluate_10_pose_clearance(panel: &WearableClothPanel, rig: &WearableBodyRig) -> WearableClearanceReport {
    let lib = wearable_pose_library();
    let baseline = wearable_rest_baseline(panel, rig);
    let poses: Vec<WearablePoseClearance> = lib
        .poses
        .iter()
        .map(|pose| evaluate_wearable_pose_sweep(panel, rig, pose, &baseline))
        .collect();
    let failed_poses: Vec<String> = poses.iter().filter(|p| !p.passed).map(|p| p.pose.clone()).collect();
    let mut worst = &poses[0];
    for p in &poses[1..] {
        if p.max_penetration_mm > worst.max_penetration_mm {
            worst = p;
        }
    }
    let max_penetration_mm = poses.iter().fold(f64::NEG_INFINITY, |m, p| js_max(m, p.max_penetration_mm));
    WearableClearanceReport {
        passed: failed_poses.is_empty(),
        worst_pose: worst.pose.clone(),
        failed_poses,
        max_penetration_mm,
        rest_cage_intersection_mm: baseline.rest_cage_intersection_mm,
        poses,
    }
}
