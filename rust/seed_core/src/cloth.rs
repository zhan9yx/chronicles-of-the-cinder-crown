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

    // Precompute adjacency lookup via sorted edge pairs for deterministic self-collision skipping.
    let min_self_sep = (asset.thickness_m.max(0.005) * 1.4).min(0.04);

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
        self_collision_corrections += project_self_collisions(state, asset, min_self_sep);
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

fn project_self_collisions(state: &mut ClothState, asset: &ClothAsset, min_sep: f32) -> usize {
    let n = state.positions.len();
    if n < 2 || min_sep <= 1e-5 {
        return 0;
    }

    let min_sep_sq = min_sep * min_sep;
    let mut corrections = 0usize;

    for i in 0..n {
        for j in (i + 1)..n {
            let wi = state.inv_masses[i];
            let wj = state.inv_masses[j];
            if wi <= 0.0 && wj <= 0.0 {
                continue;
            }
            // Skip vertices that are naturally close in rest pose (adjacent mesh neighbors).
            let rest_d = vec3_len(vec3_sub(asset.rest_positions[j], asset.rest_positions[i]));
            if rest_d <= min_sep * 1.15 {
                continue;
            }

            let diff = vec3_sub(state.positions[j], state.positions[i]);
            let dist_sq = vec3_dot(diff, diff);
            if dist_sq < min_sep_sq {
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
