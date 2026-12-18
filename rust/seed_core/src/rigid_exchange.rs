//! Fluid-rigid body momentum exchange, mutually exclusive buoyancy quadrature,
//! and zero-fake-spin waterwheel coupling (`208B`).
//!
//! All spatial math runs in deterministic `f64` with strict finiteness guards,
//! zero `unwrap()`/`expect()`, zero `unsafe`, and zero wall-clock dependencies.

use crate::water_budget::{LiquidKind, WATER_DENSITY_KG_M3};
use serde::{Deserialize, Serialize};
use std::f64::consts::PI;

/// Standard gravitational acceleration (m/s^2).
pub const STANDARD_GRAVITY_M_S2: f64 = 9.81;

const EPSILON: f64 = 1.0e-12;
const MAX_FINITE_DT_S: f64 = 10.0;
const MAX_FINITE_SPEED_MPS: f64 = 1.0e4;
const MAX_FINITE_OMEGA_RAD_S: f64 = 1.0e4;
const MAX_FINITE_TORQUE_NM: f64 = 1.0e12;

fn finite_or_zero(v: f64) -> f64 {
    if v.is_finite() {
        v
    } else {
        0.0
    }
}

fn finite_pos(v: f64) -> f64 {
    finite_or_zero(v).max(0.0)
}

fn clamp_finite(v: f64, limit: f64) -> f64 {
    if v.is_finite() {
        v.clamp(-limit, limit)
    } else {
        0.0
    }
}

fn sanitize_vec3(v: [f64; 3]) -> [f64; 3] {
    [
        finite_or_zero(v[0]),
        finite_or_zero(v[1]),
        finite_or_zero(v[2]),
    ]
}

fn vec3_add(a: [f64; 3], b: [f64; 3]) -> [f64; 3] {
    [a[0] + b[0], a[1] + b[1], a[2] + b[2]]
}

fn vec3_sub(a: [f64; 3], b: [f64; 3]) -> [f64; 3] {
    [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
}

fn vec3_scale(v: [f64; 3], s: f64) -> [f64; 3] {
    let s_safe = finite_or_zero(s);
    [v[0] * s_safe, v[1] * s_safe, v[2] * s_safe]
}

fn vec3_neg(v: [f64; 3]) -> [f64; 3] {
    [-v[0], -v[1], -v[2]]
}

fn vec3_dot(a: [f64; 3], b: [f64; 3]) -> f64 {
    a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
}

fn vec3_cross(a: [f64; 3], b: [f64; 3]) -> [f64; 3] {
    [
        a[1] * b[2] - a[2] * b[1],
        a[2] * b[0] - a[0] * b[2],
        a[0] * b[1] - a[1] * b[0],
    ]
}

fn vec3_len(v: [f64; 3]) -> f64 {
    let sq = vec3_dot(v, v);
    if sq.is_finite() && sq > 0.0 {
        sq.sqrt()
    } else {
        0.0
    }
}

fn vec3_normalize_or(v: [f64; 3], fallback: [f64; 3]) -> [f64; 3] {
    let clean = sanitize_vec3(v);
    let len = vec3_len(clean);
    if len > EPSILON {
        vec3_scale(clean, 1.0 / len)
    } else {
        fallback
    }
}

fn normalize_quat(q: [f64; 4]) -> [f64; 4] {
    let x = finite_or_zero(q[0]);
    let y = finite_or_zero(q[1]);
    let z = finite_or_zero(q[2]);
    let w = finite_or_zero(q[3]);
    let norm_sq = x * x + y * y + z * z + w * w;
    if norm_sq.is_finite() && norm_sq > EPSILON * EPSILON {
        let inv = 1.0 / norm_sq.sqrt();
        [x * inv, y * inv, z * inv, w * inv]
    } else {
        [0.0, 0.0, 0.0, 1.0]
    }
}

fn quat_rotate_vec(q: [f64; 4], v: [f64; 3]) -> [f64; 3] {
    let [qx, qy, qz, qw] = normalize_quat(q);
    let q_vec = [qx, qy, qz];
    let t = vec3_scale(vec3_cross(q_vec, v), 2.0);
    vec3_add(vec3_add(v, vec3_scale(t, qw)), vec3_cross(q_vec, t))
}

/// Returns the world-Y row `[R_yx, R_yy, R_yz]` of the rotation matrix for quaternion `q`.
fn quat_world_y_row(q: [f64; 4]) -> [f64; 3] {
    let [x, y, z, w] = normalize_quat(q);
    [
        2.0 * (x * y + w * z),
        1.0 - 2.0 * (x * x + z * z),
        2.0 * (y * z - w * x),
    ]
}

/// Hydrostatic center-of-pressure Y coordinate for a vertical span `[y_bot, y_top]`
/// submerged below `surface_y` (where `y_bot <= y_top <= surface_y`).
fn hydrostatic_cp_y(y_bot: f64, y_top: f64, surface_y: f64) -> f64 {
    let d_top = (surface_y - y_top).max(0.0);
    let d_bot = (surface_y - y_bot).max(d_top);
    let h = d_bot - d_top;
    if h <= EPSILON {
        return 0.5 * (y_bot + y_top);
    }
    let denom = 1.5 * (d_bot + d_top);
    if denom <= EPSILON {
        return 0.5 * (y_bot + y_top);
    }
    let cp_depth = (d_bot * d_bot + d_bot * d_top + d_top * d_top) / denom;
    surface_y - cp_depth
}

/// Rigid body collision/buoyancy shape primitives supported by fluid exchange.
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
pub enum RigidShape {
    Box {
        half_extents: [f64; 3],
    },
    Cylinder {
        radius: f64,
        half_height: f64,
    },
    Sphere {
        radius: f64,
    },
    PaddleBlade {
        width: f64,
        height: f64,
        thickness: f64,
        lever_arm: [f64; 3],
    },
}

impl RigidShape {
    /// Exact analytical total volume in cubic meters.
    pub fn total_volume_m3(&self) -> f64 {
        match *self {
            Self::Box { half_extents } => {
                8.0 * finite_pos(half_extents[0])
                    * finite_pos(half_extents[1])
                    * finite_pos(half_extents[2])
            }
            Self::Cylinder {
                radius,
                half_height,
            } => {
                let r = finite_pos(radius);
                let hh = finite_pos(half_height);
                PI * r * r * 2.0 * hh
            }
            Self::Sphere { radius } => {
                let r = finite_pos(radius);
                (4.0 / 3.0) * PI * r * r * r
            }
            Self::PaddleBlade {
                width,
                height,
                thickness,
                ..
            } => finite_pos(width) * finite_pos(height) * finite_pos(thickness),
        }
    }

    /// Reference hydrodynamic drag coefficient for the shape.
    pub fn drag_coefficient(&self) -> f64 {
        match *self {
            Self::Box { .. } => 1.05,
            Self::Cylinder { .. } => 0.82,
            Self::Sphere { .. } => 0.47,
            Self::PaddleBlade { .. } => 1.40,
        }
    }
}

/// World-space rigid body pose with normalized quaternion `[x, y, z, w]`.
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
pub struct RigidTransform {
    pub position: [f64; 3],
    pub rotation_quat: [f64; 4],
}

impl Default for RigidTransform {
    fn default() -> Self {
        Self::identity()
    }
}

impl RigidTransform {
    pub const fn identity() -> Self {
        Self {
            position: [0.0, 0.0, 0.0],
            rotation_quat: [0.0, 0.0, 0.0, 1.0],
        }
    }

    pub fn new(position: [f64; 3], rotation_quat: [f64; 4]) -> Self {
        Self {
            position: sanitize_vec3(position),
            rotation_quat: normalize_quat(rotation_quat),
        }
    }

    pub fn from_position(position: [f64; 3]) -> Self {
        Self {
            position: sanitize_vec3(position),
            rotation_quat: [0.0, 0.0, 0.0, 1.0],
        }
    }

    pub fn from_axis_angle(position: [f64; 3], axis: [f64; 3], angle_rad: f64) -> Self {
        let ax = vec3_normalize_or(axis, [0.0, 0.0, 1.0]);
        let half = 0.5 * finite_or_zero(angle_rad);
        let (s, c) = half.sin_cos();
        Self {
            position: sanitize_vec3(position),
            rotation_quat: normalize_quat([ax[0] * s, ax[1] * s, ax[2] * s, c]),
        }
    }

    pub fn normalized_quat(&self) -> [f64; 4] {
        normalize_quat(self.rotation_quat)
    }

    pub fn rotate_vec(&self, local: [f64; 3]) -> [f64; 3] {
        quat_rotate_vec(self.rotation_quat, sanitize_vec3(local))
    }

    pub fn local_to_world(&self, local: [f64; 3]) -> [f64; 3] {
        vec3_add(sanitize_vec3(self.position), self.rotate_vec(local))
    }
}

/// Linear (m/s) and angular (rad/s) velocity of a rigid body in world space.
#[derive(Debug, Clone, Copy, PartialEq, Default, Serialize, Deserialize)]
pub struct RigidVelocity {
    pub linear: [f64; 3],
    pub angular: [f64; 3],
}

impl RigidVelocity {
    pub const ZERO: Self = Self {
        linear: [0.0, 0.0, 0.0],
        angular: [0.0, 0.0, 0.0],
    };

    pub fn new(linear: [f64; 3], angular: [f64; 3]) -> Self {
        Self {
            linear: sanitize_vec3(linear),
            angular: sanitize_vec3(angular),
        }
    }

    /// Exact rigid-body point velocity `v_surface = v_body + omega x r`.
    pub fn point_velocity(&self, lever_arm_r: [f64; 3]) -> [f64; 3] {
        let lin = sanitize_vec3(self.linear);
        let ang = sanitize_vec3(self.angular);
        let r = sanitize_vec3(lever_arm_r);
        vec3_add(lin, vec3_cross(ang, r))
    }
}

/// Local fluid sample field at a rigid body's location.
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
pub struct FluidSampleField {
    pub surface_y: f64,
    pub flow_velocity: [f64; 3],
    pub rho_kg_m3: f64,
    pub g: f64,
}

impl Default for FluidSampleField {
    fn default() -> Self {
        Self::still_water(0.0)
    }
}

impl FluidSampleField {
    pub fn still_water(surface_y: f64) -> Self {
        Self {
            surface_y: finite_or_zero(surface_y),
            flow_velocity: [0.0, 0.0, 0.0],
            rho_kg_m3: WATER_DENSITY_KG_M3 as f64,
            g: STANDARD_GRAVITY_M_S2,
        }
    }

    pub fn from_liquid(surface_y: f64, flow_velocity: [f64; 3], kind: LiquidKind) -> Self {
        Self {
            surface_y: finite_or_zero(surface_y),
            flow_velocity: sanitize_vec3(flow_velocity),
            rho_kg_m3: kind.default_density_kg_m3() as f64,
            g: STANDARD_GRAVITY_M_S2,
        }
    }
}

/// Fluid-rigid exchange sample for a single mutually exclusive submerged sub-region.
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
pub struct BodySample {
    pub world_point: [f64; 3],
    pub lever_arm_r: [f64; 3],
    pub surface_velocity: [f64; 3],
    pub relative_flow_velocity: [f64; 3],
    pub submerged_volume_m3: f64,
    pub center_of_pressure: [f64; 3],
    pub buoyancy_force_n: [f64; 3],
    pub drag_impulse_ns: [f64; 3],
}

/// Aggregated fluid-rigid exchange result over all mutually exclusive submerged sub-regions.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct BodySampleResult {
    pub samples: Vec<BodySample>,
    pub total_volume_m3: f64,
    pub submerged_volume_m3: f64,
    pub submerged_fraction: f64,
    pub center_of_buoyancy: [f64; 3],
    pub center_of_pressure: [f64; 3],
    pub total_buoyancy_force_n: [f64; 3],
    pub total_drag_impulse_ns: [f64; 3],
    /// Total linear impulse `+J` imparted onto the rigid body over `dt_s`.
    pub body_linear_impulse_ns: [f64; 3],
    /// Equal-and-opposite linear impulse `-J` imparted back onto the fluid over `dt_s`.
    pub fluid_reaction_impulse_ns: [f64; 3],
    /// Total angular impulse `sum(r x J)` imparted onto the rigid body about its COM.
    pub body_angular_impulse_nms: [f64; 3],
    /// Instantaneous hydrostatic buoyancy torque `sum(r_buoy x F_buoy)` in N*m.
    pub buoyancy_torque_nm: [f64; 3],
}

/// Evaluate fluid-rigid exchange samples with COM at the shape's local origin.
pub fn body_samples(
    shape: &RigidShape,
    transform: &RigidTransform,
    velocity: &RigidVelocity,
    fluid: &FluidSampleField,
    dt_s: f64,
) -> BodySampleResult {
    body_samples_with_com_offset(shape, transform, velocity, [0.0, 0.0, 0.0], fluid, dt_s)
}

/// Evaluate fluid-rigid exchange samples with an explicit local center-of-mass offset
/// (e.g., for eccentric loads or capsizing boats).
pub fn body_samples_with_com_offset(
    shape: &RigidShape,
    transform: &RigidTransform,
    velocity: &RigidVelocity,
    com_local_offset: [f64; 3],
    fluid: &FluidSampleField,
    dt_s: f64,
) -> BodySampleResult {
    let dt = finite_pos(dt_s).min(MAX_FINITE_DT_S);
    let rho = finite_pos(fluid.rho_kg_m3);
    let g = finite_pos(fluid.g);
    let surface_y = finite_or_zero(fluid.surface_y);
    let flow_vel = [
        clamp_finite(fluid.flow_velocity[0], MAX_FINITE_SPEED_MPS),
        clamp_finite(fluid.flow_velocity[1], MAX_FINITE_SPEED_MPS),
        clamp_finite(fluid.flow_velocity[2], MAX_FINITE_SPEED_MPS),
    ];

    let total_volume = shape.total_volume_m3();
    let cd = shape.drag_coefficient();
    let com_world = transform.local_to_world(com_local_offset);
    let y_row = quat_world_y_row(transform.rotation_quat);

    let mut samples: Vec<BodySample> = Vec::new();
    let mut submerged_volume = 0.0;
    let mut cb_weighted = [0.0; 3];
    let mut cp_weighted = [0.0; 3];
    let mut cp_weight_sum = 0.0;
    let mut total_buoyancy_force = [0.0; 3];
    let mut total_drag_impulse = [0.0; 3];
    let mut total_body_angular_impulse = [0.0; 3];
    let mut total_buoyancy_torque = [0.0; 3];

    let mut push_subregion = |cb_world: [f64; 3],
                              cp_world: [f64; 3],
                              sub_vol: f64,
                              eff_drag_area: f64| {
        if sub_vol <= EPSILON {
            return;
        }
        let lever_buoy = vec3_sub(cb_world, com_world);
        let lever_cp = vec3_sub(cp_world, com_world);
        let surface_velocity = velocity.point_velocity(lever_cp);
        let rel_flow = vec3_sub(flow_vel, surface_velocity);
        let rel_speed = vec3_len(rel_flow);

        let f_buoy = [0.0, rho * g * sub_vol, 0.0];
        let drag_imp = if dt > 0.0 && rel_speed > EPSILON && eff_drag_area > EPSILON {
            let f_drag = vec3_scale(rel_flow, 0.5 * rho * cd * eff_drag_area * rel_speed);
            vec3_scale(f_drag, dt)
        } else {
            [0.0, 0.0, 0.0]
        };

        let j_buoy = vec3_scale(f_buoy, dt);
        let tau_buoy = vec3_cross(lever_buoy, f_buoy);
        let ang_imp = vec3_add(vec3_cross(lever_buoy, j_buoy), vec3_cross(lever_cp, drag_imp));

        submerged_volume += sub_vol;
        cb_weighted = vec3_add(cb_weighted, vec3_scale(cb_world, sub_vol));

        let cp_weight = vec3_len(f_buoy) + if dt > EPSILON { vec3_len(drag_imp) / dt } else { 0.0 };
        cp_weighted = vec3_add(cp_weighted, vec3_scale(cp_world, cp_weight));
        cp_weight_sum += cp_weight;

        total_buoyancy_force = vec3_add(total_buoyancy_force, f_buoy);
        total_drag_impulse = vec3_add(total_drag_impulse, drag_imp);
        total_body_angular_impulse = vec3_add(total_body_angular_impulse, ang_imp);
        total_buoyancy_torque = vec3_add(total_buoyancy_torque, tau_buoy);

        samples.push(BodySample {
            world_point: cb_world,
            lever_arm_r: lever_cp,
            surface_velocity,
            relative_flow_velocity: rel_flow,
            submerged_volume_m3: sub_vol,
            center_of_pressure: cp_world,
            buoyancy_force_n: f_buoy,
            drag_impulse_ns: drag_imp,
        });
    };

    match *shape {
        RigidShape::Box { half_extents } => {
            let hx = finite_pos(half_extents[0]);
            let hy = finite_pos(half_extents[1]);
            let hz = finite_pos(half_extents[2]);
            if hx > EPSILON && hy > EPSILON && hz > EPSILON {
                integrate_disjoint_box(
                    transform,
                    y_row,
                    [0.0, 0.0, 0.0],
                    [hx, hy, hz],
                    [4, 4, 4],
                    surface_y,
                    &mut push_subregion,
                );
            }
        }
        RigidShape::PaddleBlade {
            width,
            height,
            thickness,
            lever_arm,
        } => {
            let hx = 0.5 * finite_pos(width);
            let hy = 0.5 * finite_pos(height);
            let hz = 0.5 * finite_pos(thickness);
            if hx > EPSILON && hy > EPSILON && hz > EPSILON {
                integrate_disjoint_box(
                    transform,
                    y_row,
                    sanitize_vec3(lever_arm),
                    [hx, hy, hz],
                    [2, 4, 1],
                    surface_y,
                    &mut push_subregion,
                );
            }
        }
        RigidShape::Cylinder {
            radius,
            half_height,
        } => {
            let r = finite_pos(radius);
            let hh = finite_pos(half_height);
            if r > EPSILON && hh > EPSILON {
                // 8 axial slices x 4 angular quadrants = 32 mutually exclusive wedges.
                const NY: usize = 8;
                const NQ: usize = 4;
                let dy = (2.0 * hh) / (NY as f64);
                let wedge_vol = (PI * r * r * dy) / (NQ as f64);
                let wedge_area = ((2.0 * r * dy) / (NQ as f64)).max(EPSILON);
                let centroid_offset = (4.0 * r) / (3.0 * PI);
                let quad_signs: [(f64, f64); NQ] =
                    [(1.0, 1.0), (-1.0, 1.0), (-1.0, -1.0), (1.0, -1.0)];
                let sub_half_r = 0.5 * r;
                let world_hy = (y_row[0].abs() * sub_half_r
                    + y_row[1].abs() * (0.5 * dy)
                    + y_row[2].abs() * sub_half_r)
                    .max(EPSILON);

                for iy in 0..NY {
                    let ly = -hh + (iy as f64 + 0.5) * dy;
                    for &(sx, sz) in &quad_signs {
                        let local_c = [sx * centroid_offset, ly, sz * centroid_offset];
                        let world_c = transform.local_to_world(local_c);
                        let y_bot = world_c[1] - world_hy;
                        let y_top = world_c[1] + world_hy;
                        if surface_y <= y_bot {
                            continue;
                        }
                        let y_clip_top = surface_y.min(y_top);
                        let frac = ((y_clip_top - y_bot) / (2.0 * world_hy)).clamp(0.0, 1.0);
                        let sub_vol = wedge_vol * frac;
                        let cb_y = 0.5 * (y_bot + y_clip_top);
                        let cp_y = hydrostatic_cp_y(y_bot, y_clip_top, surface_y);
                        push_subregion(
                            [world_c[0], cb_y, world_c[2]],
                            [world_c[0], cp_y, world_c[2]],
                            sub_vol,
                            wedge_area * frac,
                        );
                    }
                }
            }
        }
        RigidShape::Sphere { radius } => {
            let r = finite_pos(radius);
            if r > EPSILON {
                // 16 mutually exclusive horizontal spherical frustum slices.
                // Exact analytical volume integration in world Y (rotationally invariant).
                const NY: usize = 16;
                let pos = sanitize_vec3(transform.position);
                let dy = (2.0 * r) / (NY as f64);
                let rel_surface = surface_y - pos[1];

                for iy in 0..NY {
                    let y0 = -r + (iy as f64) * dy;
                    let y1 = y0 + dy;
                    if rel_surface <= y0 {
                        continue;
                    }
                    let y_cut = rel_surface.min(y1);
                    let sub_vol = PI
                        * (r * r * (y_cut - y0) - (y_cut * y_cut * y_cut - y0 * y0 * y0) / 3.0);
                    if sub_vol <= EPSILON {
                        continue;
                    }
                    let y_moment = PI
                        * (0.5 * r * r * (y_cut * y_cut - y0 * y0)
                            - 0.25 * (y_cut.powi(4) - y0.powi(4)));
                    let local_cb_y = y_moment / sub_vol;
                    let world_y_bot = pos[1] + y0;
                    let world_y_top = pos[1] + y_cut;
                    let cb_world = [pos[0], pos[1] + local_cb_y, pos[2]];
                    let cp_world = [
                        pos[0],
                        hydrostatic_cp_y(world_y_bot, world_y_top, surface_y),
                        pos[2],
                    ];
                    let mid_y = 0.5 * (y0 + y_cut);
                    let slice_r = (r * r - mid_y * mid_y).max(0.0).sqrt();
                    let eff_area = 2.0 * slice_r * (y_cut - y0);
                    push_subregion(cb_world, cp_world, sub_vol, eff_area);
                }
            }
        }
    }

    let submerged_fraction = if total_volume > EPSILON {
        (submerged_volume / total_volume).clamp(0.0, 1.0)
    } else {
        0.0
    };
    let center_of_buoyancy = if submerged_volume > EPSILON {
        vec3_scale(cb_weighted, 1.0 / submerged_volume)
    } else {
        com_world
    };
    let center_of_pressure = if cp_weight_sum > EPSILON {
        vec3_scale(cp_weighted, 1.0 / cp_weight_sum)
    } else {
        center_of_buoyancy
    };

    let body_linear_impulse_ns = vec3_add(vec3_scale(total_buoyancy_force, dt), total_drag_impulse);
    let fluid_reaction_impulse_ns = vec3_neg(body_linear_impulse_ns);

    BodySampleResult {
        samples,
        total_volume_m3: total_volume,
        submerged_volume_m3: submerged_volume,
        submerged_fraction,
        center_of_buoyancy,
        center_of_pressure,
        total_buoyancy_force_n: total_buoyancy_force,
        total_drag_impulse_ns: total_drag_impulse,
        body_linear_impulse_ns,
        fluid_reaction_impulse_ns,
        body_angular_impulse_nms: total_body_angular_impulse,
        buoyancy_torque_nm: total_buoyancy_torque,
    }
}

fn integrate_disjoint_box<F>(
    transform: &RigidTransform,
    y_row: [f64; 3],
    local_center_offset: [f64; 3],
    half_extents: [f64; 3],
    subdivisions: [usize; 3],
    surface_y: f64,
    emit: &mut F,
) where
    F: FnMut([f64; 3], [f64; 3], f64, f64),
{
    let nx = subdivisions[0].max(1);
    let ny = subdivisions[1].max(1);
    let nz = subdivisions[2].max(1);

    let dx = (2.0 * half_extents[0]) / (nx as f64);
    let dy = (2.0 * half_extents[1]) / (ny as f64);
    let dz = (2.0 * half_extents[2]) / (nz as f64);
    let cell_vol = dx * dy * dz;
    // Projected characteristic drag area per cell (one face area scaled to partition).
    let cell_area = ((dx * dy + dy * dz + dx * dz) / 3.0).max(EPSILON);

    let sub_hx = 0.5 * dx;
    let sub_hy = 0.5 * dy;
    let sub_hz = 0.5 * dz;
    let world_hy = (y_row[0].abs() * sub_hx + y_row[1].abs() * sub_hy + y_row[2].abs() * sub_hz)
        .max(EPSILON);

    for ix in 0..nx {
        let lx = local_center_offset[0] - half_extents[0] + (ix as f64 + 0.5) * dx;
        for iy in 0..ny {
            let ly = local_center_offset[1] - half_extents[1] + (iy as f64 + 0.5) * dy;
            for iz in 0..nz {
                let lz = local_center_offset[2] - half_extents[2] + (iz as f64 + 0.5) * dz;
                let world_c = transform.local_to_world([lx, ly, lz]);
                let y_bot = world_c[1] - world_hy;
                let y_top = world_c[1] + world_hy;
                if surface_y <= y_bot {
                    continue;
                }
                let y_clip_top = surface_y.min(y_top);
                let frac = ((y_clip_top - y_bot) / (2.0 * world_hy)).clamp(0.0, 1.0);
                let sub_vol = cell_vol * frac;
                let cb_y = 0.5 * (y_bot + y_clip_top);
                let cp_y = hydrostatic_cp_y(y_bot, y_clip_top, surface_y);
                emit(
                    [world_c[0], cb_y, world_c[2]],
                    [world_c[0], cp_y, world_c[2]],
                    sub_vol,
                    cell_area * frac,
                );
            }
        }
    }
}

/// Persistent waterwheel fluid-rigid coupling state with strict zero-fake-spin invariants.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct WaterwheelCoupleState {
    pub omega_rad_s: f64,
    pub inertia_kg_m2: f64,
    pub shaft_locked: bool,
    pub friction_torque_nm: f64,
    pub millstone_load_torque_nm: f64,
    pub stream_connected: bool,
    pub inflow_velocity: [f64; 3],
    pub axis: [f64; 3],
    pub wheel_radius_m: f64,
    pub blade_area_m2: f64,
    pub drag_coeff: f64,
    pub fluid_density_kg_m3: f64,
    pub gravity_m_s2: f64,
    pub head_drop_m: f64,
    pub volumetric_flow_m3_s: f64,
    pub viscous_damping_nm_s: f64,
    pub accumulated_angle_rad: f64,
    pub initial_ke_j: f64,
    pub signed_load_work_j: f64,
    pub signed_drive_work_j: f64,
    pub available_hydraulic_energy_j: f64,
    pub last_fluid_torque_nm: f64,
    pub last_reaction_torque_nm: f64,
    pub last_power_watts: f64,
}

impl Default for WaterwheelCoupleState {
    fn default() -> Self {
        Self::new(18.0, 1.2, 0.45)
    }
}

impl WaterwheelCoupleState {
    pub fn new(inertia_kg_m2: f64, wheel_radius_m: f64, blade_area_m2: f64) -> Self {
        Self {
            omega_rad_s: 0.0,
            inertia_kg_m2: finite_pos(inertia_kg_m2).max(1.0e-4),
            shaft_locked: false,
            friction_torque_nm: 0.45,
            millstone_load_torque_nm: 0.0,
            stream_connected: false,
            inflow_velocity: [0.0, 0.0, 0.0],
            axis: [0.0, 0.0, 1.0],
            wheel_radius_m: finite_pos(wheel_radius_m).max(0.1),
            blade_area_m2: finite_pos(blade_area_m2).max(0.01),
            drag_coeff: 1.4,
            fluid_density_kg_m3: WATER_DENSITY_KG_M3 as f64,
            gravity_m_s2: STANDARD_GRAVITY_M_S2,
            head_drop_m: 0.0,
            volumetric_flow_m3_s: 0.0,
            viscous_damping_nm_s: 0.5,
            accumulated_angle_rad: 0.0,
            initial_ke_j: 0.0,
            signed_load_work_j: 0.0,
            signed_drive_work_j: 0.0,
            available_hydraulic_energy_j: 0.0,
            last_fluid_torque_nm: 0.0,
            last_reaction_torque_nm: 0.0,
            last_power_watts: 0.0,
        }
    }

    /// Instantaneous rotational kinetic energy `0.5 * I * omega^2` (J).
    pub fn rotational_energy_j(&self) -> f64 {
        let i = finite_pos(self.inertia_kg_m2).max(1.0e-4);
        let w = clamp_finite(self.omega_rad_s, MAX_FINITE_OMEGA_RAD_S);
        0.5 * i * w * w
    }

    /// Signed net extracted work `sum(tau_load * omega * dt) - (KE_final - KE_initial)` (J).
    pub fn net_extracted_work_j(&self) -> f64 {
        let ke_now = self.rotational_energy_j();
        let ke_init = finite_pos(self.initial_ke_j);
        finite_or_zero(self.signed_load_work_j) - (ke_now - ke_init)
    }

    /// Reset work and energy accumulators anchored to the current kinetic energy.
    pub fn reset_energy_accounting(&mut self) {
        self.initial_ke_j = self.rotational_energy_j();
        self.signed_load_work_j = 0.0;
        self.signed_drive_work_j = 0.0;
        self.available_hydraulic_energy_j = 0.0;
    }

    /// World-space surface velocity of a paddle point at lever arm `r`: `omega x r`.
    pub fn blade_surface_velocity(&self, lever_arm_r: [f64; 3]) -> [f64; 3] {
        let axis = vec3_normalize_or(self.axis, [0.0, 0.0, 1.0]);
        let omega_vec = vec3_scale(axis, clamp_finite(self.omega_rad_s, MAX_FINITE_OMEGA_RAD_S));
        vec3_cross(omega_vec, sanitize_vec3(lever_arm_r))
    }
}

/// Per-step output of [`step_waterwheel_coupling`].
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
pub struct WaterwheelStepReport {
    pub omega_rad_s: f64,
    pub angle_delta_rad: f64,
    pub fluid_torque_nm: f64,
    pub reaction_torque_nm: f64,
    pub body_impulse_ns: [f64; 3],
    pub fluid_reaction_impulse_ns: [f64; 3],
    pub mechanical_power_watts: f64,
    pub load_work_delta_j: f64,
    pub hydraulic_energy_delta_j: f64,
    pub net_extracted_work_j: f64,
    pub available_hydraulic_energy_j: f64,
}

/// Advance a coupled waterwheel by `dt_s` seconds under real hydraulic momentum exchange.
///
/// Enforces hard zero-fake-spin invariants:
/// - Disconnected stream (`stream_connected == false`) or zero inflow -> zero fluid impulse.
/// - Still water (`|v_flow| == 0`) starting at rest -> zero torque, zero rotation, zero power.
/// - Reverse flow -> reverses rotor angular velocity cleanly.
/// - Locked shaft (`shaft_locked == true`) -> `omega == 0`, reaction torque reported, zero work.
/// - Energy bound: `net_extracted_work_j <= available_hydraulic_energy_j + 1e-6`.
pub fn step_waterwheel_coupling(
    state: &mut WaterwheelCoupleState,
    dt_s: f64,
) -> WaterwheelStepReport {
    let dt = finite_pos(dt_s).min(MAX_FINITE_DT_S);
    if dt <= 0.0 {
        return WaterwheelStepReport {
            omega_rad_s: finite_or_zero(state.omega_rad_s),
            angle_delta_rad: 0.0,
            fluid_torque_nm: finite_or_zero(state.last_fluid_torque_nm),
            reaction_torque_nm: finite_or_zero(state.last_reaction_torque_nm),
            body_impulse_ns: [0.0, 0.0, 0.0],
            fluid_reaction_impulse_ns: [0.0, 0.0, 0.0],
            mechanical_power_watts: finite_or_zero(state.last_power_watts),
            load_work_delta_j: 0.0,
            hydraulic_energy_delta_j: 0.0,
            net_extracted_work_j: state.net_extracted_work_j(),
            available_hydraulic_energy_j: finite_pos(state.available_hydraulic_energy_j),
        };
    }

    let axis = vec3_normalize_or(state.axis, [0.0, 0.0, 1.0]);
    let radius = finite_pos(state.wheel_radius_m).max(0.1);
    let area = finite_pos(state.blade_area_m2).max(0.01);
    let cd = finite_pos(state.drag_coeff);
    let rho = finite_pos(state.fluid_density_kg_m3);
    let g = finite_pos(state.gravity_m_s2);
    let inertia = finite_pos(state.inertia_kg_m2).max(1.0e-4);
    let friction_mag = finite_pos(state.friction_torque_nm);
    let load_mag = finite_pos(state.millstone_load_torque_nm);
    let viscous = finite_pos(state.viscous_damping_nm_s);

    // Choose a radial lever arm perpendicular to `axis` pointing downward (-Y when axis is Z).
    let raw_down = [0.0, -1.0, 0.0];
    let proj_down = vec3_sub(raw_down, vec3_scale(axis, vec3_dot(raw_down, axis)));
    let radial_dir = vec3_normalize_or(proj_down, [1.0, 0.0, 0.0]);
    let lever_arm_r = vec3_scale(radial_dir, radius);
    // Tangential unit vector for positive omega: `axis x radial_dir`.
    let tangent_dir = vec3_normalize_or(vec3_cross(axis, radial_dir), [1.0, 0.0, 0.0]);

    let prev_omega = if state.shaft_locked {
        0.0
    } else {
        clamp_finite(state.omega_rad_s, MAX_FINITE_OMEGA_RAD_S)
    };

    let effective_flow = if state.stream_connected {
        [
            clamp_finite(state.inflow_velocity[0], MAX_FINITE_SPEED_MPS),
            clamp_finite(state.inflow_velocity[1], MAX_FINITE_SPEED_MPS),
            clamp_finite(state.inflow_velocity[2], MAX_FINITE_SPEED_MPS),
        ]
    } else {
        [0.0, 0.0, 0.0]
    };
    let flow_speed = vec3_len(effective_flow);
    let has_active_stream = state.stream_connected && flow_speed > EPSILON;

    // Available hydraulic input energy for this step: E_in = (P_head + P_kinetic) * dt.
    let hydraulic_energy_delta_j = if has_active_stream && rho > 0.0 {
        let q_flow = if state.volumetric_flow_m3_s.is_finite() && state.volumetric_flow_m3_s > 0.0 {
            state.volumetric_flow_m3_s
        } else {
            area * flow_speed
        };
        let m_dot = rho * q_flow;
        let p_kinetic = 0.5 * m_dot * flow_speed * flow_speed;
        let p_head = m_dot * g * finite_pos(state.head_drop_m);
        finite_pos((p_head + p_kinetic) * dt)
    } else {
        0.0
    };

    // Compute fluid force on active submerged paddle ONLY if stream is connected and flowing.
    let mut fluid_force = [0.0, 0.0, 0.0];
    let mut fluid_torque_nm = 0.0;
    let mut drag_jac = 0.0;

    if has_active_stream && rho > 0.0 && cd > 0.0 {
        let v_blade = vec3_scale(tangent_dir, prev_omega * radius);
        let v_rel = vec3_sub(effective_flow, v_blade);
        let v_rel_t = vec3_dot(v_rel, tangent_dir);
        let k = 0.5 * rho * cd * area;
        let f_t = clamp_finite(k * v_rel_t * v_rel_t.abs(), MAX_FINITE_TORQUE_NM / radius);
        fluid_force = vec3_scale(tangent_dir, f_t);
        fluid_torque_nm = clamp_finite(
            vec3_dot(vec3_cross(lever_arm_r, fluid_force), axis),
            MAX_FINITE_TORQUE_NM,
        );
        // Semi-implicit drag tangent -d(tau)/d(omega) = 2 * k * |v_rel_t| * R^2.
        drag_jac = finite_pos(2.0 * k * v_rel_t.abs() * radius * radius);
    }

    // Locked shaft: zero angular velocity, zero work, equal-and-opposite reaction torque.
    if state.shaft_locked {
        let body_impulse = vec3_scale(fluid_force, dt);
        let fluid_reaction_impulse = vec3_neg(body_impulse);
        state.omega_rad_s = 0.0;
        state.last_fluid_torque_nm = fluid_torque_nm;
        state.last_reaction_torque_nm = -fluid_torque_nm;
        state.last_power_watts = 0.0;
        state.available_hydraulic_energy_j += hydraulic_energy_delta_j;

        return WaterwheelStepReport {
            omega_rad_s: 0.0,
            angle_delta_rad: 0.0,
            fluid_torque_nm,
            reaction_torque_nm: -fluid_torque_nm,
            body_impulse_ns: body_impulse,
            fluid_reaction_impulse_ns: fluid_reaction_impulse,
            mechanical_power_watts: 0.0,
            load_work_delta_j: 0.0,
            hydraulic_energy_delta_j,
            net_extracted_work_j: state.net_extracted_work_j(),
            available_hydraulic_energy_j: state.available_hydraulic_energy_j,
        };
    }

    // Enforce physical hydraulic power ceiling so fluid drive work never exceeds E_in.
    if has_active_stream && prev_omega.abs() > EPSILON {
        let est_drive_work = fluid_torque_nm * prev_omega * dt;
        if est_drive_work > hydraulic_energy_delta_j && est_drive_work > EPSILON {
            let scale = (hydraulic_energy_delta_j / est_drive_work).clamp(0.0, 1.0);
            fluid_torque_nm *= scale;
            fluid_force = vec3_scale(fluid_force, scale);
        }
    }

    let total_static_resist = friction_mag + load_mag;
    let damping_torque = -viscous * prev_omega;

    let resist_sign = if prev_omega.abs() > 1.0e-7 {
        prev_omega.signum()
    } else if fluid_torque_nm.abs() > total_static_resist {
        fluid_torque_nm.signum()
    } else {
        0.0
    };

    let friction_torque = -resist_sign * friction_mag;
    let load_torque = -resist_sign * load_mag;

    let net_torque = clamp_finite(
        fluid_torque_nm + damping_torque + friction_torque + load_torque,
        MAX_FINITE_TORQUE_NM,
    );
    let denom = (inertia + (viscous + drag_jac) * dt).max(1.0e-4);
    let mut next_omega = if prev_omega.abs() <= 1.0e-7 && fluid_torque_nm.abs() <= total_static_resist {
        0.0
    } else {
        clamp_finite(prev_omega + (net_torque * dt) / denom, MAX_FINITE_OMEGA_RAD_S)
    };

    // Prevent Coulomb friction/load from reversing a decelerating wheel across zero.
    if prev_omega != 0.0
        && next_omega != 0.0
        && next_omega.signum() != prev_omega.signum()
        && fluid_torque_nm.abs() <= total_static_resist
    {
        next_omega = 0.0;
    }

    if next_omega.abs() < 1.0e-9 && !has_active_stream {
        next_omega = 0.0;
    }

    let avg_omega = 0.5 * (prev_omega + next_omega);
    let angle_delta = finite_or_zero(avg_omega * dt);

    // Work delivered to the millstone load (positive when rotor turns against load).
    let load_work_delta_j = if avg_omega.abs() > EPSILON && load_mag > 0.0 {
        let tau_delivered = avg_omega.signum() * load_mag;
        finite_or_zero(tau_delivered * avg_omega * dt)
    } else {
        0.0
    };
    let drive_work_delta_j = finite_or_zero(fluid_torque_nm * avg_omega * dt);

    let body_impulse = vec3_scale(fluid_force, dt);
    let fluid_reaction_impulse = vec3_neg(body_impulse);
    let mechanical_power_watts = if has_active_stream {
        finite_pos(fluid_torque_nm * next_omega)
    } else {
        0.0
    };

    state.omega_rad_s = next_omega;
    state.accumulated_angle_rad = finite_or_zero(state.accumulated_angle_rad + angle_delta);
    state.signed_load_work_j = finite_or_zero(state.signed_load_work_j + load_work_delta_j);
    state.signed_drive_work_j = finite_or_zero(state.signed_drive_work_j + drive_work_delta_j);
    state.available_hydraulic_energy_j =
        finite_pos(state.available_hydraulic_energy_j + hydraulic_energy_delta_j);
    state.last_fluid_torque_nm = fluid_torque_nm;
    state.last_reaction_torque_nm = 0.0;
    state.last_power_watts = mechanical_power_watts;

    WaterwheelStepReport {
        omega_rad_s: state.omega_rad_s,
        angle_delta_rad: angle_delta,
        fluid_torque_nm,
        reaction_torque_nm: 0.0,
        body_impulse_ns: body_impulse,
        fluid_reaction_impulse_ns: fluid_reaction_impulse,
        mechanical_power_watts,
        load_work_delta_j,
        hydraulic_energy_delta_j,
        net_extracted_work_j: state.net_extracted_work_j(),
        available_hydraulic_energy_j: state.available_hydraulic_energy_j,
    }
}
