//! Real container opening ports, pouring trajectories, slosh/tilt spill geometry,
//! rain catch, breach-hole leaks, and integer-milligram ledger integration (`209A`).
//!
//! Enforces strict zero-fake-fill and exact mass conservation:
//! - Rim offset away from water stream -> `NoContact`, `0` mg inflow.
//! - Inverted container (`world_normal.y < -0.1`) -> `0` mg inflow, drains carried liquid.
//! - Closed lid (`lid_closed == true`) -> `BlockedLid`, `0` mg inflow and `0` mg outflow.
//! - Half-full turning/sloshing spills only when effective tilt pushes the free surface
//!   past the gravity-lowest rim spill point (`lowest_spill_point`).
//! - Pouring over adjacent troughs splits flow deterministically by ballistic landing
//!   footprint; missed pours route strictly to `PourDestination::GroundSpill`.
//! - Rain catch fills only upward-facing open rims (`world_normal.y > 0` and `!lid_closed`).
//! - Broken bottoms (`BreachHole`) leak physically downward even when upright.
//! - Strictly deterministic safe Rust with no panicking unwraps or wall-clock calls.

use crate::rigid_exchange::{RigidTransform, RigidVelocity, STANDARD_GRAVITY_M_S2};
use crate::water_budget::{
    liters_to_mg, mg_to_liters, LiquidKind, WaterBudgetError, WaterBudgetLedger,
    WATER_DENSITY_KG_M3,
};
use serde::{Deserialize, Serialize};
use std::collections::BTreeMap;
use std::f64::consts::PI;

const EPSILON: f64 = 1.0e-12;
const MAX_FINITE_DT_S: f64 = 10.0;
const INVERTED_NORMAL_Y_THRESHOLD: f64 = -0.1;
const WEIR_DISCHARGE_COEFF: f64 = 0.62;
const ORIFICE_DISCHARGE_COEFF: f64 = 0.61;
const STREAM_STENCIL_GRID: i32 = 5;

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
    let sf = finite_or_zero(s);
    [v[0] * sf, v[1] * sf, v[2] * sf]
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
    let sq = x * x + y * y + z * z + w * w;
    if sq.is_finite() && sq > EPSILON * EPSILON {
        let inv = 1.0 / sq.sqrt();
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

fn mass_kg_to_mg(mass_kg: f64) -> i64 {
    if !mass_kg.is_finite() || mass_kg <= 0.0 {
        return 0;
    }
    let raw = mass_kg * 1_000_000.0;
    if !raw.is_finite() {
        return 0;
    }
    raw.clamp(0.0, (i64::MAX / 4) as f64).round() as i64
}

fn deterministic_liquid_uid(container_id: &str, kind: LiquidKind, tick: u64) -> u64 {
    let mut hash: u64 = 0xcbf2_9ce4_8422_2325;
    for byte in container_id.as_bytes() {
        hash ^= *byte as u64;
        hash = hash.wrapping_mul(0x0000_0100_0000_01b3);
    }
    hash ^= (kind as u64).wrapping_add(1);
    hash = hash.wrapping_mul(0x0000_0100_0000_01b3);
    hash ^= tick.wrapping_add(1);
    hash = hash.wrapping_mul(0x0000_0100_0000_01b3);
    if hash == 0 {
        1
    } else {
        hash
    }
}

/// Physical lifecycle state of a fluid-carrying container.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub enum ContainerState {
    Empty,
    Contact,
    Carrying,
    Pouring,
    Drained,
}

impl Default for ContainerState {
    fn default() -> Self {
        Self::Empty
    }
}

impl ContainerState {
    pub fn as_str(self) -> &'static str {
        match self {
            Self::Empty => "empty",
            Self::Contact => "contact",
            Self::Carrying => "carrying",
            Self::Pouring => "pouring",
            Self::Drained => "drained",
        }
    }
}

/// Physical opening geometry attached to a container in local coordinates.
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub enum PortShape {
    OpenRim {
        radius_m: f64,
        height_m: f64,
        local_normal: [f64; 3],
        lid_closed: bool,
    },
    Spout {
        offset: [f64; 3],
        radius_m: f64,
        local_normal: [f64; 3],
    },
    BreachHole {
        offset: [f64; 3],
        area_m2: f64,
        local_normal: [f64; 3],
    },
}

/// Named port attached to a [`ContainerPortRig`].
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ContainerPort {
    pub port_id: String,
    pub shape: PortShape,
}

/// World-space container pose and rigid-body velocity.
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ContainerPose {
    pub position: [f64; 3],
    pub rotation_quat: [f64; 4],
    pub linear_vel: [f64; 3],
    pub angular_vel: [f64; 3],
}

impl Default for ContainerPose {
    fn default() -> Self {
        Self::identity()
    }
}

impl ContainerPose {
    pub const fn identity() -> Self {
        Self {
            position: [0.0, 0.0, 0.0],
            rotation_quat: [0.0, 0.0, 0.0, 1.0],
            linear_vel: [0.0, 0.0, 0.0],
            angular_vel: [0.0, 0.0, 0.0],
        }
    }

    pub fn from_position(position: [f64; 3]) -> Self {
        Self {
            position: sanitize_vec3(position),
            rotation_quat: [0.0, 0.0, 0.0, 1.0],
            linear_vel: [0.0, 0.0, 0.0],
            angular_vel: [0.0, 0.0, 0.0],
        }
    }

    pub fn from_axis_angle(position: [f64; 3], axis: [f64; 3], angle_rad: f64) -> Self {
        let ax = vec3_normalize_or(axis, [1.0, 0.0, 0.0]);
        let half = 0.5 * finite_or_zero(angle_rad);
        let (s, c) = half.sin_cos();
        Self {
            position: sanitize_vec3(position),
            rotation_quat: normalize_quat([ax[0] * s, ax[1] * s, ax[2] * s, c]),
            linear_vel: [0.0, 0.0, 0.0],
            angular_vel: [0.0, 0.0, 0.0],
        }
    }

    pub fn with_velocity(mut self, linear_vel: [f64; 3], angular_vel: [f64; 3]) -> Self {
        self.linear_vel = sanitize_vec3(linear_vel);
        self.angular_vel = sanitize_vec3(angular_vel);
        self
    }

    pub fn to_rigid_transform(&self) -> RigidTransform {
        RigidTransform::new(self.position, self.rotation_quat)
    }

    pub fn to_rigid_velocity(&self) -> RigidVelocity {
        RigidVelocity::new(self.linear_vel, self.angular_vel)
    }

    pub fn rotate_vec(&self, local: [f64; 3]) -> [f64; 3] {
        quat_rotate_vec(self.rotation_quat, sanitize_vec3(local))
    }

    pub fn local_to_world(&self, local: [f64; 3]) -> [f64; 3] {
        vec3_add(sanitize_vec3(self.position), self.rotate_vec(local))
    }

    pub fn point_velocity(&self, world_point: [f64; 3]) -> [f64; 3] {
        let r = vec3_sub(sanitize_vec3(world_point), sanitize_vec3(self.position));
        vec3_add(
            sanitize_vec3(self.linear_vel),
            vec3_cross(sanitize_vec3(self.angular_vel), r),
        )
    }
}

/// Local fluid environment sampled around a container (stream AABB, surface height, flow, rain).
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct FluidEnvironmentSample {
    pub stream_aabb_min: [f64; 3],
    pub stream_aabb_max: [f64; 3],
    pub surface_y: f64,
    pub flow_velocity: [f64; 3],
    pub rain_rate_m_s: f64,
    pub rho_kg_m3: f64,
    pub liquid: LiquidKind,
}

impl Default for FluidEnvironmentSample {
    fn default() -> Self {
        Self::dry()
    }
}

impl FluidEnvironmentSample {
    /// Dry air with no stream AABB and zero rain.
    pub fn dry() -> Self {
        Self {
            stream_aabb_min: [1.0, 1.0, 1.0],
            stream_aabb_max: [-1.0, -1.0, -1.0],
            surface_y: -1.0e6,
            flow_velocity: [0.0, 0.0, 0.0],
            rain_rate_m_s: 0.0,
            rho_kg_m3: WATER_DENSITY_KG_M3 as f64,
            liquid: LiquidKind::Water,
        }
    }

    /// Active waterfall or water stream AABB.
    pub fn stream(
        stream_aabb_min: [f64; 3],
        stream_aabb_max: [f64; 3],
        surface_y: f64,
        flow_velocity: [f64; 3],
        liquid: LiquidKind,
    ) -> Self {
        Self {
            stream_aabb_min: sanitize_vec3(stream_aabb_min),
            stream_aabb_max: sanitize_vec3(stream_aabb_max),
            surface_y: finite_or_zero(surface_y),
            flow_velocity: sanitize_vec3(flow_velocity),
            rain_rate_m_s: 0.0,
            rho_kg_m3: liquid.default_density_kg_m3() as f64,
            liquid,
        }
    }

    /// Rain-only environment with no stream AABB.
    pub fn rain_only(rain_rate_m_s: f64, liquid: LiquidKind) -> Self {
        let mut env = Self::dry();
        env.rain_rate_m_s = finite_pos(rain_rate_m_s);
        env.liquid = liquid;
        env.rho_kg_m3 = liquid.default_density_kg_m3() as f64;
        env
    }

    pub fn has_valid_stream_aabb(&self) -> bool {
        self.stream_aabb_min[0] < self.stream_aabb_max[0]
            && self.stream_aabb_min[1] < self.stream_aabb_max[1]
            && self.stream_aabb_min[2] < self.stream_aabb_max[2]
    }
}

/// Direction of fluid transfer across a container opening.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub enum CrossingDirection {
    Inflow,
    Outflow,
    BlockedLid,
    NoContact,
}

/// Destination of an outflow crossing determined by real landing trajectory.
#[derive(Debug, Clone, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub enum PourDestination {
    Container(String),
    GroundSpill,
    Trough(String),
    None,
}

/// Evaluated opening crossing for one port (or one destination slice of a split pour).
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct OpeningCrossing {
    pub port_id: String,
    pub world_lip_point: [f64; 3],
    pub world_normal: [f64; 3],
    pub lowest_spill_point: [f64; 3],
    pub submerged_fraction: f64,
    pub mass_delta_mg: i64,
    pub direction: CrossingDirection,
    pub destination: PourDestination,
}

/// Target trough or container receiver positioned in world space.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct TroughReceiver {
    pub id: String,
    pub store_id: String,
    pub aabb_min: [f64; 3],
    pub aabb_max: [f64; 3],
    pub top_y: f64,
    pub is_container: bool,
}

impl TroughReceiver {
    pub fn new(id: impl Into<String>, aabb_min: [f64; 3], aabb_max: [f64; 3]) -> Self {
        let id_str = id.into();
        let min_c = sanitize_vec3(aabb_min);
        let max_c = sanitize_vec3(aabb_max);
        Self {
            store_id: id_str.clone(),
            id: id_str,
            aabb_min: min_c,
            aabb_max: max_c,
            top_y: max_c[1],
            is_container: false,
        }
    }

    pub fn container(id: impl Into<String>, aabb_min: [f64; 3], aabb_max: [f64; 3]) -> Self {
        let mut r = Self::new(id, aabb_min, aabb_max);
        r.is_container = true;
        r
    }

    pub fn with_store_id(mut self, store_id: impl Into<String>) -> Self {
        self.store_id = store_id.into();
        self
    }

    pub fn contains_xz(&self, x: f64, z: f64) -> bool {
        x >= self.aabb_min[0]
            && x <= self.aabb_max[0]
            && z >= self.aabb_min[2]
            && z <= self.aabb_max[2]
    }
}

/// Physical container rig with attached ports, mass properties, arm load lever, and liquid state.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ContainerPortRig {
    pub id: String,
    pub store_id: String,
    pub dry_mass_kg: f64,
    pub arm_lever_m: f64,
    pub inner_radius_m: f64,
    pub inner_height_m: f64,
    pub capacity_mg: i64,
    pub liquid_mass_mg: i64,
    pub liquid_kind: LiquidKind,
    pub liquid_uid: u64,
    pub state: ContainerState,
    pub ports: Vec<ContainerPort>,
    pub slosh_tilt_rad: f64,
    pub gravity_m_s2: f64,
}

impl ContainerPortRig {
    /// Construct a standard open-top cylindrical bucket with a single `OpenRim` port `"rim"`.
    pub fn new_bucket(
        id: impl Into<String>,
        capacity_liters: f64,
        dry_mass_kg: f64,
        inner_radius_m: f64,
        inner_height_m: f64,
    ) -> Self {
        let id_str = id.into();
        let cap_l = finite_pos(capacity_liters).max(0.1);
        let radius = finite_pos(inner_radius_m).max(0.05);
        let height = finite_pos(inner_height_m).max(0.05);
        let cap_mg = liters_to_mg(cap_l as f32, WATER_DENSITY_KG_M3).max(1);
        Self {
            store_id: id_str.clone(),
            id: id_str,
            dry_mass_kg: finite_pos(dry_mass_kg).max(0.05),
            arm_lever_m: 0.65,
            inner_radius_m: radius,
            inner_height_m: height,
            capacity_mg: cap_mg,
            liquid_mass_mg: 0,
            liquid_kind: LiquidKind::Water,
            liquid_uid: 0,
            state: ContainerState::Empty,
            ports: vec![ContainerPort {
                port_id: "rim".to_string(),
                shape: PortShape::OpenRim {
                    radius_m: radius,
                    height_m: height,
                    local_normal: [0.0, 1.0, 0.0],
                    lid_closed: false,
                },
            }],
            slosh_tilt_rad: 0.0,
            gravity_m_s2: STANDARD_GRAVITY_M_S2,
        }
    }

    pub fn with_store_id(mut self, store_id: impl Into<String>) -> Self {
        self.store_id = store_id.into();
        self
    }

    pub fn with_arm_lever_m(mut self, arm_lever_m: f64) -> Self {
        self.arm_lever_m = finite_pos(arm_lever_m);
        self
    }

    pub fn with_initial_liquid_mg(mut self, liquid_mass_mg: i64, kind: LiquidKind) -> Self {
        let clamped = liquid_mass_mg.clamp(0, self.capacity_mg);
        self.liquid_mass_mg = clamped;
        self.liquid_kind = kind;
        if clamped > 0 {
            self.liquid_uid = deterministic_liquid_uid(&self.id, kind, 0);
            self.state = ContainerState::Carrying;
        } else {
            self.liquid_uid = 0;
            self.state = ContainerState::Empty;
        }
        self
    }

    pub fn set_lid_closed(&mut self, closed: bool) {
        for port in &mut self.ports {
            if let PortShape::OpenRim {
                ref mut lid_closed, ..
            } = port.shape
            {
                *lid_closed = closed;
            }
        }
    }

    pub fn is_lid_closed(&self) -> bool {
        self.ports.iter().any(|p| {
            matches!(
                p.shape,
                PortShape::OpenRim {
                    lid_closed: true,
                    ..
                }
            )
        })
    }

    pub fn add_spout(
        &mut self,
        port_id: impl Into<String>,
        offset: [f64; 3],
        radius_m: f64,
        local_normal: [f64; 3],
    ) {
        self.ports.push(ContainerPort {
            port_id: port_id.into(),
            shape: PortShape::Spout {
                offset: sanitize_vec3(offset),
                radius_m: finite_pos(radius_m).max(0.005),
                local_normal: vec3_normalize_or(local_normal, [1.0, 0.0, 0.0]),
            },
        });
    }

    pub fn add_breach_hole(
        &mut self,
        port_id: impl Into<String>,
        offset: [f64; 3],
        area_m2: f64,
        local_normal: [f64; 3],
    ) {
        self.ports.push(ContainerPort {
            port_id: port_id.into(),
            shape: PortShape::BreachHole {
                offset: sanitize_vec3(offset),
                area_m2: finite_pos(area_m2),
                local_normal: vec3_normalize_or(local_normal, [0.0, -1.0, 0.0]),
            },
        });
    }

    pub fn liquid_mass_kg(&self) -> f64 {
        (self.liquid_mass_mg.max(0) as f64) * 1.0e-6
    }

    pub fn total_mass_kg(&self) -> f64 {
        finite_pos(self.dry_mass_kg) + self.liquid_mass_kg()
    }

    pub fn arm_load_force_n(&self) -> f64 {
        self.total_mass_kg() * finite_pos(self.gravity_m_s2)
    }

    pub fn arm_load_torque_nm(&self) -> f64 {
        self.arm_load_force_n() * finite_pos(self.arm_lever_m)
    }

    pub fn fill_fraction(&self) -> f64 {
        if self.capacity_mg <= 0 {
            0.0
        } else {
            (self.liquid_mass_mg as f64 / self.capacity_mg as f64).clamp(0.0, 1.0)
        }
    }

    pub fn free_capacity_mg(&self) -> i64 {
        self.capacity_mg.saturating_sub(self.liquid_mass_mg).max(0)
    }

    pub fn volume_liters(&self) -> f64 {
        mg_to_liters(self.liquid_mass_mg, self.liquid_kind.default_density_kg_m3()) as f64
    }

    pub fn capacity_liters(&self) -> f64 {
        mg_to_liters(self.capacity_mg, self.liquid_kind.default_density_kg_m3()) as f64
    }

    pub fn sync_from_ledger(&mut self, ledger: &WaterBudgetLedger) {
        if let Some(store) = ledger.get_store(&self.store_id) {
            self.liquid_mass_mg = store.mass_mg;
            self.capacity_mg = store.cap_mg;
            self.liquid_kind = store.kind;
            if self.liquid_mass_mg <= 0 {
                self.liquid_uid = 0;
            } else if self.liquid_uid == 0 {
                self.liquid_uid = deterministic_liquid_uid(&self.id, self.liquid_kind, store.rev);
            }
        }
    }
}

/// Authoritative per-step conservation and physics receipt for a container.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ContainerStepReceipt {
    pub container_id: String,
    pub store_id: String,
    pub state: ContainerState,
    pub liquid_kind: LiquidKind,
    pub liquid_uid: u64,
    pub liquid_mass_mg: i64,
    pub capacity_mg: i64,
    pub volume_liters: f64,
    pub dry_mass_kg: f64,
    pub liquid_mass_kg: f64,
    pub total_mass_kg: f64,
    pub arm_load_force_n: f64,
    pub arm_load_torque_nm: f64,
    pub inflow_mg: i64,
    pub outflow_to_receivers_mg: i64,
    pub ground_spill_mg: i64,
    pub receiver_deltas_mg: BTreeMap<String, i64>,
    pub crossings: Vec<OpeningCrossing>,
    pub conservation_error_mg: i64,
}

/// Compute the gravity-lowest point on a circular opening centered at `center_world`
/// with unit normal `normal_world` and radius `radius_m`.
pub fn compute_lowest_rim_point(
    center_world: [f64; 3],
    normal_world: [f64; 3],
    radius_m: f64,
    pose: &ContainerPose,
) -> [f64; 3] {
    let r = finite_pos(radius_m);
    if r <= EPSILON {
        return sanitize_vec3(center_world);
    }
    let n = vec3_normalize_or(normal_world, [0.0, 1.0, 0.0]);
    let down = [0.0, -1.0, 0.0];
    let proj = vec3_sub(down, vec3_scale(n, vec3_dot(down, n)));
    let proj_len = vec3_len(proj);
    let dir = if proj_len > 1.0e-6 {
        vec3_scale(proj, 1.0 / proj_len)
    } else {
        // Horizontal rim: pick deterministic tangent along rotated local +X projected onto rim plane.
        let fallback = pose.rotate_vec([1.0, 0.0, 0.0]);
        let t = vec3_sub(fallback, vec3_scale(n, vec3_dot(fallback, n)));
        vec3_normalize_or(t, [1.0, 0.0, 0.0])
    };
    vec3_add(sanitize_vec3(center_world), vec3_scale(dir, r))
}

/// Maximum fill fraction `[0.0, 1.0]` a cylindrical container of radius `r` and height `h`
/// can hold at effective tilt `theta_eff_rad` before liquid spills over the lowest rim lip.
pub fn max_hold_fraction_for_tilt(
    inner_radius_m: f64,
    inner_height_m: f64,
    theta_eff_rad: f64,
) -> f64 {
    let r = finite_pos(inner_radius_m).max(1.0e-4);
    let h = finite_pos(inner_height_m).max(1.0e-4);
    let theta = finite_pos(theta_eff_rad);
    let half_pi = 0.5 * PI;
    if theta >= half_pi - 1.0e-6 {
        return 0.0;
    }
    let theta_crit = (h / (2.0 * r)).atan();
    if theta <= theta_crit {
        (1.0 - (r * theta.tan()) / h).clamp(0.0, 1.0)
    } else {
        let span = (half_pi - theta_crit).max(1.0e-6);
        let u = ((theta - theta_crit) / span).clamp(0.0, 1.0);
        (0.5 * (1.0 - u) * (1.0 - u)).clamp(0.0, 0.5)
    }
}

/// Evaluate horizontal & vertical overlap fraction `[0.0, 1.0]` of a circular rim
/// against the environment stream AABB.
fn rim_stream_submerged_fraction(
    rim_center: [f64; 3],
    lowest_lip: [f64; 3],
    radius_m: f64,
    env: &FluidEnvironmentSample,
) -> f64 {
    if !env.has_valid_stream_aabb() {
        return 0.0;
    }
    let r = finite_pos(radius_m).max(1.0e-4);
    let min_b = env.stream_aabb_min;
    let max_b = env.stream_aabb_max;

    // Vertical bounds check: rim must intersect stream vertical span.
    let rim_y_min = lowest_lip[1].min(rim_center[1] - r * 0.25);
    let rim_y_max = rim_center[1] + r * 0.25;
    if rim_y_max < min_b[1] || rim_y_min > max_b[1] {
        return 0.0;
    }

    // Horizontal overlap check using deterministic 5x5 disk stencil on XZ.
    let mut inside_count = 0usize;
    let mut total_disk = 0usize;
    let step = (2.0 * r) / (STREAM_STENCIL_GRID as f64);
    for ix in 0..STREAM_STENCIL_GRID {
        let dx = -r + (ix as f64 + 0.5) * step;
        for iz in 0..STREAM_STENCIL_GRID {
            let dz = -r + (iz as f64 + 0.5) * step;
            if dx * dx + dz * dz <= r * r + 1.0e-9 {
                total_disk += 1;
                let wx = rim_center[0] + dx;
                let wz = rim_center[2] + dz;
                if wx >= min_b[0] && wx <= max_b[0] && wz >= min_b[2] && wz <= max_b[2] {
                    inside_count += 1;
                }
            }
        }
    }
    if total_disk == 0 || inside_count == 0 {
        return 0.0;
    }
    let xz_frac = (inside_count as f64) / (total_disk as f64);

    // If stream is a calm pool (near-zero downward velocity), require rim to be at or below surface_y.
    let stream_falling = env.flow_velocity[1] < -0.05 || vec3_len(env.flow_velocity) > 0.1;
    if stream_falling {
        xz_frac.clamp(0.0, 1.0)
    } else if lowest_lip[1] < env.surface_y {
        let depth_frac = ((env.surface_y - lowest_lip[1]) / (2.0 * r)).clamp(0.0, 1.0);
        (xz_frac * depth_frac).clamp(0.0, 1.0)
    } else {
        0.0
    }
}

/// Route an outflow mass (`total_outflow_mg > 0`) from `origin` with initial velocity `v0`
/// across `target_troughs` using a deterministic ballistic landing footprint.
/// Returns `(PourDestination, allocated_mg)` pairs whose integer sum equals `total_outflow_mg`.
fn route_outflow_ballistic(
    origin: [f64; 3],
    v0: [f64; 3],
    stream_radius_m: f64,
    gravity_m_s2: f64,
    target_troughs: &[TroughReceiver],
    total_outflow_mg: i64,
) -> Vec<(PourDestination, i64)> {
    if total_outflow_mg <= 0 {
        return Vec::new();
    }
    if target_troughs.is_empty() {
        return vec![(PourDestination::GroundSpill, total_outflow_mg)];
    }

    let g = finite_pos(gravity_m_s2).max(0.1);
    let sr = finite_pos(stream_radius_m).max(0.01);

    // Deterministic 5x5 disk stencil over the stream cross-section.
    let mut dest_hits: BTreeMap<usize, usize> = BTreeMap::new();
    let mut ground_hits: usize = 0;
    let mut total_samples: usize = 0;

    let step = (2.0 * sr) / (STREAM_STENCIL_GRID as f64);
    for ix in 0..STREAM_STENCIL_GRID {
        let ox = -sr + (ix as f64 + 0.5) * step;
        for iz in 0..STREAM_STENCIL_GRID {
            let oz = -sr + (iz as f64 + 0.5) * step;
            if ox * ox + oz * oz > sr * sr + 1.0e-9 {
                continue;
            }
            total_samples += 1;

            // Find the highest receiver hit by this ballistic ray.
            let mut best_idx: Option<usize> = None;
            let mut best_y: f64 = f64::NEG_INFINITY;

            for (idx, trough) in target_troughs.iter().enumerate() {
                if origin[1] < trough.top_y - 0.05 {
                    continue;
                }
                let dy = (origin[1] - trough.top_y).max(0.0);
                // Solve: 0.5 * g * t^2 - v0.y * t - dy = 0 for t >= 0.
                let disc = v0[1] * v0[1] + 2.0 * g * dy;
                let t_hit = if disc >= 0.0 {
                    ((v0[1] + disc.sqrt()) / g).max(0.0)
                } else {
                    0.0
                };
                let land_x = origin[0] + ox + v0[0] * t_hit;
                let land_z = origin[2] + oz + v0[2] * t_hit;
                if trough.contains_xz(land_x, land_z) && trough.top_y > best_y {
                    best_y = trough.top_y;
                    best_idx = Some(idx);
                }
            }

            if let Some(hit_idx) = best_idx {
                *dest_hits.entry(hit_idx).or_insert(0) += 1;
            } else {
                ground_hits += 1;
            }
        }
    }

    if total_samples == 0 || dest_hits.is_empty() {
        return vec![(PourDestination::GroundSpill, total_outflow_mg)];
    }

    let mut allocations: Vec<(PourDestination, i64)> = Vec::new();
    let mut assigned_mg: i64 = 0;

    for (&idx, &hits) in &dest_hits {
        let share = ((total_outflow_mg as i128) * (hits as i128) / (total_samples as i128)) as i64;
        if share > 0 {
            let trough = &target_troughs[idx];
            let dest = if trough.is_container {
                PourDestination::Container(trough.id.clone())
            } else {
                PourDestination::Trough(trough.id.clone())
            };
            allocations.push((dest, share));
            assigned_mg += share;
        }
    }

    if ground_hits > 0 {
        let ground_share =
            ((total_outflow_mg as i128) * (ground_hits as i128) / (total_samples as i128)) as i64;
        if ground_share > 0 {
            allocations.push((PourDestination::GroundSpill, ground_share));
            assigned_mg += ground_share;
        }
    }

    let remainder = total_outflow_mg - assigned_mg;
    if remainder > 0 {
        if let Some(first) = allocations.first_mut() {
            first.1 += remainder;
        } else {
            allocations.push((PourDestination::GroundSpill, remainder));
        }
    }

    allocations
}

/// Sample all physical openings on `container` at `pose` against `env` and `target_troughs`
/// over timestep `dt_s`.
///
/// Pure evaluation: returns deterministic [`OpeningCrossing`] records with exact integer-mg
/// `mass_delta_mg` (`> 0` for `Inflow`, `< 0` for `Outflow`, `0` for `BlockedLid`/`NoContact`).
pub fn sample_openings(
    container: &ContainerPortRig,
    pose: &ContainerPose,
    env: &FluidEnvironmentSample,
    target_troughs: &[TroughReceiver],
    dt_s: f64,
) -> Vec<OpeningCrossing> {
    let dt = finite_pos(dt_s).min(MAX_FINITE_DT_S);
    let mut crossings: Vec<OpeningCrossing> = Vec::new();
    let g = finite_pos(container.gravity_m_s2).max(0.1);
    let rho_env = finite_pos(env.rho_kg_m3).max(1.0);
    let rho_carried = container.liquid_kind.default_density_kg_m3() as f64;
    let mut remaining_liquid_mg = container.liquid_mass_mg.max(0);
    let mut remaining_free_cap_mg = container.free_capacity_mg();

    let bucket_up_world = vec3_normalize_or(pose.rotate_vec([0.0, 1.0, 0.0]), [0.0, 1.0, 0.0]);

    for port in &container.ports {
        match port.shape {
            PortShape::OpenRim {
                radius_m,
                height_m,
                local_normal,
                lid_closed,
            } => {
                let r = finite_pos(radius_m).max(0.01);
                let h = finite_pos(height_m).max(0.01);
                let rim_center = pose.local_to_world([0.0, h, 0.0]);
                let world_normal = vec3_normalize_or(pose.rotate_vec(local_normal), [0.0, 1.0, 0.0]);
                let lowest_lip = compute_lowest_rim_point(rim_center, world_normal, r, pose);

                if lid_closed {
                    crossings.push(OpeningCrossing {
                        port_id: port.port_id.clone(),
                        world_lip_point: rim_center,
                        world_normal,
                        lowest_spill_point: lowest_lip,
                        submerged_fraction: 0.0,
                        mass_delta_mg: 0,
                        direction: CrossingDirection::BlockedLid,
                        destination: PourDestination::None,
                    });
                    continue;
                }

                let submerged_frac = rim_stream_submerged_fraction(rim_center, lowest_lip, r, env);

                // Compute tilt + dynamic slosh from angular velocity and lateral turning.
                let cos_theta = world_normal[1].clamp(-1.0, 1.0);
                let theta = cos_theta.acos();
                let omega_mag = vec3_len(sanitize_vec3(pose.angular_vel));
                let slosh_omega = if g * h > EPSILON {
                    (omega_mag * r / (g * h).sqrt()).min(0.45)
                } else {
                    0.0
                };
                let theta_eff = (theta + slosh_omega + finite_pos(container.slosh_tilt_rad)).min(PI);

                let max_hold_frac = max_hold_fraction_for_tilt(
                    container.inner_radius_m,
                    container.inner_height_m,
                    theta_eff,
                );
                let max_hold_mg = ((max_hold_frac * (container.capacity_mg.max(0) as f64)).round()
                    as i64)
                    .clamp(0, container.capacity_mg.max(0));
                let excess_mg = remaining_liquid_mg.saturating_sub(max_hold_mg);

                // Outflow when tilted/sloshing past lowest_spill_point or inverted.
                if excess_mg > 0 && dt > 0.0 {
                    let fill_frac = if container.capacity_mg > 0 {
                        (remaining_liquid_mg as f64 / container.capacity_mg as f64).clamp(0.0, 1.0)
                    } else {
                        0.0
                    };
                    let head_m = if world_normal[1] < INVERTED_NORMAL_Y_THRESHOLD {
                        (fill_frac * h).max(0.05)
                    } else {
                        ((fill_frac - max_hold_frac).max(0.01) * h).max(0.015)
                    };
                    let q_m3_s = if world_normal[1] < INVERTED_NORMAL_Y_THRESHOLD {
                        // Inverted open rim drains rapidly under full gravity head.
                        ORIFICE_DISCHARGE_COEFF * (PI * r * r) * (2.0 * g * head_m).sqrt()
                    } else {
                        // Tilted weir flow over the lowest rim lip.
                        let weir_width = (1.6 * r * (theta_eff.sin().max(0.25))).min(2.0 * r);
                        WEIR_DISCHARGE_COEFF * weir_width * head_m * (2.0 * g * head_m).sqrt()
                    };
                    let desired_out_mg = mass_kg_to_mg(q_m3_s * rho_carried * dt).max(1);
                    let actual_out_mg = desired_out_mg.min(excess_mg).min(remaining_liquid_mg);

                    if actual_out_mg > 0 {
                        remaining_liquid_mg -= actual_out_mg;
                        let lip_vel = pose.point_velocity(lowest_lip);
                        let radial_out = vec3_sub(lowest_lip, rim_center);
                        let radial_xz = vec3_normalize_or(
                            [radial_out[0], 0.0, radial_out[2]],
                            [0.0, 0.0, 0.0],
                        );
                        let pour_exit_speed =
                            if world_normal[1] < INVERTED_NORMAL_Y_THRESHOLD {
                                0.0
                            } else {
                                (0.35 * (2.0 * g * head_m).sqrt()).min(1.2)
                            };
                        let v0 = vec3_add(lip_vel, vec3_scale(radial_xz, pour_exit_speed));
                        let stream_r = (0.28 * r).clamp(0.06, 0.20);
                        let splits = route_outflow_ballistic(
                            lowest_lip,
                            v0,
                            stream_r,
                            g,
                            target_troughs,
                            actual_out_mg,
                        );
                        for (dest, share_mg) in splits {
                            crossings.push(OpeningCrossing {
                                port_id: port.port_id.clone(),
                                world_lip_point: rim_center,
                                world_normal,
                                lowest_spill_point: lowest_lip,
                                submerged_fraction: submerged_frac,
                                mass_delta_mg: -share_mg,
                                direction: CrossingDirection::Outflow,
                                destination: dest,
                            });
                        }
                        continue;
                    }
                }

                // Zero-fake-fill rule: inverted rim never fills from stream or rain.
                if world_normal[1] < INVERTED_NORMAL_Y_THRESHOLD {
                    crossings.push(OpeningCrossing {
                        port_id: port.port_id.clone(),
                        world_lip_point: rim_center,
                        world_normal,
                        lowest_spill_point: lowest_lip,
                        submerged_fraction: 0.0,
                        mass_delta_mg: 0,
                        direction: CrossingDirection::NoContact,
                        destination: PourDestination::None,
                    });
                    continue;
                }

                // Compute real stream inflow + upward rain catch.
                let mut total_inflow_mg: i64 = 0;

                if submerged_frac > 0.0 && dt > 0.0 {
                    let area = PI * r * r * submerged_frac;
                    let flux_into_rim = (-vec3_dot(sanitize_vec3(env.flow_velocity), world_normal))
                        .max(0.0);
                    let hydrostatic_speed = if lowest_lip[1] < env.surface_y && world_normal[1] > 0.0
                    {
                        let depth = (env.surface_y - lowest_lip[1]).max(0.0);
                        WEIR_DISCHARGE_COEFF * (2.0 * g * depth).sqrt() * world_normal[1]
                    } else {
                        0.0
                    };
                    let capture_speed = flux_into_rim.max(hydrostatic_speed);
                    if capture_speed > EPSILON {
                        let vol_m3 = area * capture_speed * dt;
                        total_inflow_mg =
                            total_inflow_mg.saturating_add(mass_kg_to_mg(vol_m3 * rho_env));
                    }
                }

                if env.rain_rate_m_s > 0.0 && world_normal[1] > 0.0 && dt > 0.0 {
                    let projected_area = PI * r * r * world_normal[1];
                    let rain_vol_m3 = finite_pos(env.rain_rate_m_s) * projected_area * dt;
                    total_inflow_mg =
                        total_inflow_mg.saturating_add(mass_kg_to_mg(rain_vol_m3 * rho_env));
                }

                let accepted_inflow_mg = total_inflow_mg.min(remaining_free_cap_mg);
                if accepted_inflow_mg > 0 {
                    remaining_free_cap_mg -= accepted_inflow_mg;
                    crossings.push(OpeningCrossing {
                        port_id: port.port_id.clone(),
                        world_lip_point: rim_center,
                        world_normal,
                        lowest_spill_point: lowest_lip,
                        submerged_fraction: submerged_frac,
                        mass_delta_mg: accepted_inflow_mg,
                        direction: CrossingDirection::Inflow,
                        destination: PourDestination::Container(container.id.clone()),
                    });
                } else {
                    crossings.push(OpeningCrossing {
                        port_id: port.port_id.clone(),
                        world_lip_point: rim_center,
                        world_normal,
                        lowest_spill_point: lowest_lip,
                        submerged_fraction: submerged_frac,
                        mass_delta_mg: 0,
                        direction: CrossingDirection::NoContact,
                        destination: PourDestination::None,
                    });
                }
            }

            PortShape::Spout {
                offset,
                radius_m,
                local_normal,
            } => {
                let r = finite_pos(radius_m).max(0.005);
                let lip_world = pose.local_to_world(offset);
                let world_normal =
                    vec3_normalize_or(pose.rotate_vec(local_normal), [1.0, 0.0, 0.0]);
                let lowest_lip = compute_lowest_rim_point(lip_world, world_normal, r, pose);

                let fill_frac = if container.capacity_mg > 0 {
                    (remaining_liquid_mg as f64 / container.capacity_mg as f64).clamp(0.0, 1.0)
                } else {
                    0.0
                };
                let surface_world_y =
                    pose.position[1] + fill_frac * container.inner_height_m * bucket_up_world[1].max(0.0);
                let head_m = (surface_world_y - lowest_lip[1]).max(0.0);
                let downward_tilt = world_normal[1] < -0.15;

                if remaining_liquid_mg > 0 && dt > 0.0 && (head_m > 0.005 || downward_tilt) {
                    let eff_head = if downward_tilt {
                        head_m.max(fill_frac * container.inner_height_m * 0.5).max(0.02)
                    } else {
                        head_m
                    };
                    let q_m3_s =
                        ORIFICE_DISCHARGE_COEFF * (PI * r * r) * (2.0 * g * eff_head).sqrt();
                    let out_mg = mass_kg_to_mg(q_m3_s * rho_carried * dt)
                        .min(remaining_liquid_mg);
                    if out_mg > 0 {
                        remaining_liquid_mg -= out_mg;
                        let exit_speed = (2.0 * g * eff_head).sqrt().min(2.5);
                        let v0 = vec3_add(
                            pose.point_velocity(lowest_lip),
                            vec3_scale(world_normal, exit_speed * 0.45),
                        );
                        let splits = route_outflow_ballistic(
                            lowest_lip,
                            v0,
                            r.max(0.05),
                            g,
                            target_troughs,
                            out_mg,
                        );
                        for (dest, share_mg) in splits {
                            crossings.push(OpeningCrossing {
                                port_id: port.port_id.clone(),
                                world_lip_point: lip_world,
                                world_normal,
                                lowest_spill_point: lowest_lip,
                                submerged_fraction: 0.0,
                                mass_delta_mg: -share_mg,
                                direction: CrossingDirection::Outflow,
                                destination: dest,
                            });
                        }
                        continue;
                    }
                }

                crossings.push(OpeningCrossing {
                    port_id: port.port_id.clone(),
                    world_lip_point: lip_world,
                    world_normal,
                    lowest_spill_point: lowest_lip,
                    submerged_fraction: 0.0,
                    mass_delta_mg: 0,
                    direction: CrossingDirection::NoContact,
                    destination: PourDestination::None,
                });
            }

            PortShape::BreachHole {
                offset,
                area_m2,
                local_normal,
            } => {
                let area = finite_pos(area_m2);
                let breach_world = pose.local_to_world(offset);
                let world_normal =
                    vec3_normalize_or(pose.rotate_vec(local_normal), [0.0, -1.0, 0.0]);

                if area > EPSILON && remaining_liquid_mg > 0 && dt > 0.0 {
                    let fill_frac = if container.capacity_mg > 0 {
                        (remaining_liquid_mg as f64 / container.capacity_mg as f64).clamp(0.0, 1.0)
                    } else {
                        0.0
                    };
                    let liquid_height_m = (fill_frac * container.inner_height_m).max(0.01);
                    let surface_y = pose.position[1] + liquid_height_m * bucket_up_world[1].max(0.2);
                    let head_m = (surface_y - breach_world[1]).max(liquid_height_m * 0.5);
                    let q_m3_s = ORIFICE_DISCHARGE_COEFF * area * (2.0 * g * head_m).sqrt();
                    let leak_mg = mass_kg_to_mg(q_m3_s * rho_carried * dt)
                        .max(1)
                        .min(remaining_liquid_mg);

                    if leak_mg > 0 {
                        remaining_liquid_mg -= leak_mg;
                        let hole_radius = (area / PI).sqrt().max(0.01);
                        let v0 = pose.point_velocity(breach_world);
                        let splits = route_outflow_ballistic(
                            breach_world,
                            v0,
                            hole_radius,
                            g,
                            target_troughs,
                            leak_mg,
                        );
                        for (dest, share_mg) in splits {
                            crossings.push(OpeningCrossing {
                                port_id: port.port_id.clone(),
                                world_lip_point: breach_world,
                                world_normal,
                                lowest_spill_point: breach_world,
                                submerged_fraction: 0.0,
                                mass_delta_mg: -share_mg,
                                direction: CrossingDirection::Outflow,
                                destination: dest,
                            });
                        }
                        continue;
                    }
                }

                crossings.push(OpeningCrossing {
                    port_id: port.port_id.clone(),
                    world_lip_point: breach_world,
                    world_normal,
                    lowest_spill_point: breach_world,
                    submerged_fraction: 0.0,
                    mass_delta_mg: 0,
                    direction: CrossingDirection::NoContact,
                    destination: PourDestination::None,
                });
            }
        }
    }

    crossings
}

/// Advance `container` by `dt_s`, applying all sampled [`OpeningCrossing`] transfers directly
/// through `ledger` with exact 0-mg conservation and returning an authoritative [`ContainerStepReceipt`].
pub fn step_container_with_ledger(
    container: &mut ContainerPortRig,
    pose: &ContainerPose,
    env: &FluidEnvironmentSample,
    target_troughs: &[TroughReceiver],
    ledger: &mut WaterBudgetLedger,
    tick: u64,
    dt_s: f64,
) -> Result<ContainerStepReceipt, WaterBudgetError> {
    container.sync_from_ledger(ledger);
    let had_liquid_before = container.liquid_mass_mg > 0;
    let crossings = sample_openings(container, pose, env, target_troughs, dt_s);

    let mut inflow_mg: i64 = 0;
    let mut outflow_to_receivers_mg: i64 = 0;
    let mut ground_spill_mg: i64 = 0;
    let mut receiver_deltas_mg: BTreeMap<String, i64> = BTreeMap::new();
    let mut any_contact = false;
    let mut any_outflow = false;

    for crossing in &crossings {
        if crossing.submerged_fraction > 0.0 && crossing.direction != CrossingDirection::BlockedLid
        {
            any_contact = true;
        }
        match crossing.direction {
            CrossingDirection::Inflow if crossing.mass_delta_mg > 0 => {
                any_contact = true;
                let receipt = ledger.inject_external(
                    &container.store_id,
                    env.liquid,
                    crossing.mass_delta_mg,
                    None,
                )?;
                inflow_mg = inflow_mg.saturating_add(receipt.accepted_mg);
                ground_spill_mg = ground_spill_mg.saturating_add(receipt.spill_to_sink_mg);
                if receipt.accepted_mg > 0 && container.liquid_uid == 0 {
                    container.liquid_uid =
                        deterministic_liquid_uid(&container.id, env.liquid, tick);
                }
            }
            CrossingDirection::Outflow if crossing.mass_delta_mg < 0 => {
                any_outflow = true;
                let available_mg = ledger
                    .get_store(&container.store_id)
                    .map_or(0, |s| s.mass_mg);
                let out_mg = (-crossing.mass_delta_mg).min(available_mg);
                if out_mg <= 0 {
                    continue;
                }

                match &crossing.destination {
                    PourDestination::Trough(target_id) | PourDestination::Container(target_id) => {
                        let target_store_id = target_troughs
                            .iter()
                            .find(|t| &t.id == target_id)
                            .map(|t| t.store_id.as_str())
                            .unwrap_or(target_id.as_str());

                        if let Some(target_free) =
                            ledger.get_store(target_store_id).map(|s| s.free_cap_mg())
                        {
                            let edge_id =
                                format!("pour:{}:{}:{}", container.id, crossing.port_id, target_id);
                            let ticket = ledger.reserve(
                                edge_id,
                                &container.store_id,
                                target_store_id,
                                out_mg,
                                tick,
                            )?;
                            let accepted = out_mg.min(target_free);
                            let spill = out_mg - accepted;
                            let settle = ledger.settle(ticket.ticket_id, accepted, spill, None)?;
                            outflow_to_receivers_mg =
                                outflow_to_receivers_mg.saturating_add(settle.accepted_mg);
                            ground_spill_mg =
                                ground_spill_mg.saturating_add(settle.spill_to_sink_mg);
                            if settle.accepted_mg > 0 {
                                *receiver_deltas_mg.entry(target_id.clone()).or_insert(0) +=
                                    settle.accepted_mg;
                            }
                        } else {
                            let drained = ledger.drain_to_sink(&container.store_id, out_mg)?;
                            ground_spill_mg = ground_spill_mg.saturating_add(drained);
                        }
                    }
                    PourDestination::GroundSpill | PourDestination::None => {
                        let drained = ledger.drain_to_sink(&container.store_id, out_mg)?;
                        ground_spill_mg = ground_spill_mg.saturating_add(drained);
                    }
                }
            }
            _ => {}
        }
    }

    container.sync_from_ledger(ledger);
    if container.liquid_mass_mg == 0 {
        container.liquid_uid = 0;
    }

    // Derive container state strictly from physical contact, outflow, and carried mass.
    container.state = if any_outflow && container.liquid_mass_mg > 0 {
        ContainerState::Pouring
    } else if any_outflow && container.liquid_mass_mg == 0 {
        ContainerState::Drained
    } else if any_contact && inflow_mg > 0 {
        ContainerState::Contact
    } else if container.liquid_mass_mg > 0 {
        ContainerState::Carrying
    } else if had_liquid_before || container.state == ContainerState::Drained {
        ContainerState::Drained
    } else {
        ContainerState::Empty
    };

    Ok(ContainerStepReceipt {
        container_id: container.id.clone(),
        store_id: container.store_id.clone(),
        state: container.state,
        liquid_kind: container.liquid_kind,
        liquid_uid: container.liquid_uid,
        liquid_mass_mg: container.liquid_mass_mg,
        capacity_mg: container.capacity_mg,
        volume_liters: container.volume_liters(),
        dry_mass_kg: container.dry_mass_kg,
        liquid_mass_kg: container.liquid_mass_kg(),
        total_mass_kg: container.total_mass_kg(),
        arm_load_force_n: container.arm_load_force_n(),
        arm_load_torque_nm: container.arm_load_torque_nm(),
        inflow_mg,
        outflow_to_receivers_mg,
        ground_spill_mg,
        receiver_deltas_mg,
        crossings,
        conservation_error_mg: ledger.conservation_error_mg(),
    })
}
