//! Hydro-mechanical primitives: waterwheel rotor (`HydroRotor`) and sluice gate (`HydroGate`).
//!
//! M2 (`205A`) preserves the semi-implicit linearized drag damping, adds signed net
//! mechanical work accumulation (`signed_work_j`), and enforces long-duration finiteness
//! guardrails so full-open gates never produce `NaN` or `inf`.

use crate::water_budget::WATER_DENSITY_KG_M3;
use serde::{Deserialize, Serialize};

const MAX_FINITE_REL_SPEED_MPS: f32 = 1.0e4;
const MAX_FINITE_OMEGA_RAD_S: f32 = 1.0e4;
const MAX_FINITE_TORQUE_NM: f32 = 1.0e12;
const MAX_FINITE_DT_S: f32 = 10.0;

fn finite_or_zero(value: f32) -> f32 {
    if value.is_finite() {
        value
    } else {
        0.0
    }
}

fn clamp_finite(value: f32, limit: f32) -> f32 {
    if value.is_finite() {
        value.clamp(-limit, limit)
    } else {
        0.0
    }
}

#[derive(Debug, Clone, Copy, PartialEq, Default, Serialize, Deserialize)]
pub struct Vec3 {
    pub x: f32,
    pub y: f32,
    pub z: f32,
}

impl Vec3 {
    pub const ZERO: Self = Self { x: 0.0, y: 0.0, z: 0.0 };

    pub const fn new(x: f32, y: f32, z: f32) -> Self {
        Self { x, y, z }
    }

    pub fn is_finite(self) -> bool {
        self.x.is_finite() && self.y.is_finite() && self.z.is_finite()
    }

    pub fn sanitized(self) -> Self {
        Self::new(
            finite_or_zero(self.x),
            finite_or_zero(self.y),
            finite_or_zero(self.z),
        )
    }

    pub fn add(self, other: Self) -> Self {
        Self::new(self.x + other.x, self.y + other.y, self.z + other.z)
    }

    pub fn sub(self, other: Self) -> Self {
        Self::new(self.x - other.x, self.y - other.y, self.z - other.z)
    }

    pub fn scale(self, s: f32) -> Self {
        let s_safe = finite_or_zero(s);
        Self::new(self.x * s_safe, self.y * s_safe, self.z * s_safe)
    }

    pub fn dot(self, other: Self) -> f32 {
        self.x * other.x + self.y * other.y + self.z * other.z
    }

    pub fn cross(self, other: Self) -> Self {
        Self::new(
            self.y * other.z - self.z * other.y,
            self.z * other.x - self.x * other.z,
            self.x * other.y - self.y * other.x,
        )
    }

    pub fn length(self) -> f32 {
        let sq = self.dot(self);
        if sq.is_finite() && sq >= 0.0 {
            sq.sqrt()
        } else {
            0.0
        }
    }

    pub fn normalized(self) -> Self {
        let clean = self.sanitized();
        let len = clean.length();
        if len.is_finite() && len > 1e-6 {
            clean.scale(1.0 / len)
        } else {
            Self::new(0.0, 0.0, 1.0)
        }
    }
}

#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
pub struct HydroBlade {
    pub local_position: Vec3,
    pub normal: Vec3,
    pub radius_m: f32,
    pub area_m2: f32,
    pub drag_coeff: f32,
}

#[derive(Debug, Clone, Copy, PartialEq)]
pub struct HydroStepOutput {
    pub torque_nm: f32,
    pub angular_velocity_rad_s: f32,
    pub accumulated_angle_rad: f32,
    pub mechanical_power_watts: f32,
    pub signed_work_delta_j: f64,
    pub signed_work_j: f64,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct HydroRotor {
    pub id: String,
    pub axis: Vec3,
    pub blades: Vec<HydroBlade>,
    pub moment_of_inertia: f32,
    pub gear_damping: f32,
    pub load_torque_nm: f32,
    pub fluid_density_kg_m3: f32,
    pub angular_velocity_rad_s: f32,
    pub accumulated_angle_rad: f32,
    pub last_torque_nm: f32,
    pub last_power_watts: f32,
    #[serde(default)]
    pub signed_work_j: f64,
    #[serde(default)]
    pub sub_joule_carry_j: f64,
}

impl HydroRotor {
    /// Create a balanced undershot waterwheel rotor around the +Z axis with
    /// an active submerged paddle at the bottom (`y = -radius_m`).
    pub fn new_undershot(
        id: impl Into<String>,
        radius_m: f32,
        blade_area_m2: f32,
        moment_of_inertia: f32,
        gear_damping: f32,
    ) -> Self {
        let r = finite_or_zero(radius_m).max(0.1);
        let blade = HydroBlade {
            local_position: Vec3::new(0.0, -r, 0.0),
            normal: Vec3::new(1.0, 0.0, 0.0),
            radius_m: r,
            area_m2: finite_or_zero(blade_area_m2).max(0.01),
            drag_coeff: 1.4,
        };
        Self {
            id: id.into(),
            axis: Vec3::new(0.0, 0.0, 1.0),
            blades: vec![blade],
            moment_of_inertia: finite_or_zero(moment_of_inertia).max(0.05),
            gear_damping: finite_or_zero(gear_damping).max(0.0),
            load_torque_nm: 0.0,
            fluid_density_kg_m3: 1000.0,
            angular_velocity_rad_s: 0.0,
            accumulated_angle_rad: 0.0,
            last_torque_nm: 0.0,
            last_power_watts: 0.0,
            signed_work_j: 0.0,
            sub_joule_carry_j: 0.0,
        }
    }

    /// Cumulative signed mechanical work (`sum(tau * omega * dt)`) in Joules.
    pub fn signed_work_j(&self) -> f64 {
        if self.signed_work_j.is_finite() {
            self.signed_work_j
        } else {
            0.0
        }
    }

    /// Instantaneous rotational kinetic energy (`0.5 * I * omega^2`) in Joules.
    pub fn rotational_energy_j(&self) -> f64 {
        let i = finite_or_zero(self.moment_of_inertia).max(1e-4) as f64;
        let w = finite_or_zero(self.angular_velocity_rad_s) as f64;
        0.5 * i * w * w
    }

    /// Net usable work after deducting stored rotational kinetic energy.
    pub fn net_usable_work_j(&self) -> f64 {
        self.signed_work_j() - self.rotational_energy_j()
    }

    pub fn reset_signed_work(&mut self) {
        self.signed_work_j = 0.0;
        self.sub_joule_carry_j = 0.0;
    }

    /// Accumulate a positive work delta (in Joules) into `sub_joule_carry_j` and
    /// extract whole deliverable Joules without dropping sub-joule remainders.
    pub fn extract_whole_joules_with_carry(&mut self, work_delta_j: f64) -> u64 {
        if !work_delta_j.is_finite() || work_delta_j <= 0.0 {
            return 0;
        }
        if !self.sub_joule_carry_j.is_finite() || self.sub_joule_carry_j < 0.0 {
            self.sub_joule_carry_j = 0.0;
        }
        let combined = self.sub_joule_carry_j + work_delta_j;
        let whole = combined.floor().min(u64::MAX as f64) as u64;
        self.sub_joule_carry_j = (combined - (whole as f64)).max(0.0);
        whole
    }

    /// Apply an instantaneous fluid impulse `J` (N*s) at offset `r` (m) from the hub.
    pub fn apply_fluid_impulse(&mut self, contact_offset: Vec3, impulse_ns: Vec3) {
        if !contact_offset.is_finite() || !impulse_ns.is_finite() {
            return;
        }
        let axis = self.axis.normalized();
        let angular_impulse = contact_offset.cross(impulse_ns).dot(axis);
        if !angular_impulse.is_finite() {
            return;
        }
        let inertia = finite_or_zero(self.moment_of_inertia).max(1e-4);
        let prev = clamp_finite(self.angular_velocity_rad_s, MAX_FINITE_OMEGA_RAD_S);
        self.angular_velocity_rad_s =
            clamp_finite(prev + angular_impulse / inertia, MAX_FINITE_OMEGA_RAD_S);
    }

    /// Advance the rotor by `dt_seconds` under a local stream velocity `flow_velocity` (m/s).
    ///
    /// Computes `torque = r x F` per blade using quadratic drag against relative
    /// fluid velocity with semi-implicit linearized drag damping, applies viscous gear
    /// damping and constant load torque, integrates angular velocity and angle,
    /// accumulates signed net mechanical work (`signed_work_j`), and enforces finiteness.
    pub fn step_from_flow(&mut self, flow_velocity: Vec3, dt_seconds: f32) -> HydroStepOutput {
        if !dt_seconds.is_finite() || dt_seconds <= 0.0 {
            return HydroStepOutput {
                torque_nm: finite_or_zero(self.last_torque_nm),
                angular_velocity_rad_s: finite_or_zero(self.angular_velocity_rad_s),
                accumulated_angle_rad: finite_or_zero(self.accumulated_angle_rad),
                mechanical_power_watts: finite_or_zero(self.last_power_watts),
                signed_work_delta_j: 0.0,
                signed_work_j: self.signed_work_j(),
            };
        }

        let dt = dt_seconds.min(MAX_FINITE_DT_S);
        let safe_flow = Vec3::new(
            clamp_finite(flow_velocity.x, MAX_FINITE_REL_SPEED_MPS),
            clamp_finite(flow_velocity.y, MAX_FINITE_REL_SPEED_MPS),
            clamp_finite(flow_velocity.z, MAX_FINITE_REL_SPEED_MPS),
        );

        let axis = self.axis.normalized();
        let prev_omega = clamp_finite(self.angular_velocity_rad_s, MAX_FINITE_OMEGA_RAD_S);
        let density = finite_or_zero(self.fluid_density_kg_m3).max(0.0);
        let gear_damping = finite_or_zero(self.gear_damping).max(0.0);
        let load_torque = finite_or_zero(self.load_torque_nm).max(0.0);

        let mut drive_torque = 0.0f32;
        let mut drag_jac = 0.0f32;

        for blade in &self.blades {
            let r = blade.local_position.sanitized();
            let n = blade.normal.normalized();
            let v_blade = axis.cross(r).scale(prev_omega);
            let v_rel = safe_flow.sub(v_blade);
            let v_n = clamp_finite(v_rel.dot(n), MAX_FINITE_REL_SPEED_MPS);
            let area = finite_or_zero(blade.area_m2).max(0.0);
            let cd = finite_or_zero(blade.drag_coeff).max(0.0);
            let k = 0.5 * density * cd * area;
            let force_mag = clamp_finite(k * v_n * v_n.abs(), MAX_FINITE_TORQUE_NM);
            let force = n.scale(force_mag);
            let tau = clamp_finite(r.cross(force).dot(axis), MAX_FINITE_TORQUE_NM);
            drive_torque = clamp_finite(drive_torque + tau, MAX_FINITE_TORQUE_NM);
            // Semi-implicit drag tangent -d(tau)/d(omega) = 2 * k * |v_n| * (axis x r . n)^2
            let lever = finite_or_zero(axis.cross(r).dot(n));
            let jac_term = finite_or_zero(2.0 * k * v_n.abs() * lever * lever).max(0.0);
            drag_jac = clamp_finite(drag_jac + jac_term, MAX_FINITE_TORQUE_NM).max(0.0);
        }

        let damping_torque = -gear_damping * prev_omega;
        let load_sign = if prev_omega.abs() > 1e-5 {
            prev_omega.signum()
        } else if drive_torque.abs() > load_torque {
            drive_torque.signum()
        } else {
            0.0
        };
        let load_resistance = -load_sign * load_torque;

        let net_torque = clamp_finite(
            drive_torque + damping_torque + load_resistance,
            MAX_FINITE_TORQUE_NM,
        );
        let inertia = finite_or_zero(self.moment_of_inertia).max(1e-4);
        let denom = finite_or_zero(inertia + (gear_damping + drag_jac) * dt).max(1e-4);
        let mut next_omega = clamp_finite(
            prev_omega + (net_torque * dt) / denom,
            MAX_FINITE_OMEGA_RAD_S,
        );

        // Prevent Coulomb load torque from reversing a decelerating rotor across zero.
        if prev_omega != 0.0
            && next_omega.signum() != prev_omega.signum()
            && drive_torque.abs() <= load_torque
        {
            next_omega = 0.0;
        }

        let angle_delta = finite_or_zero(next_omega * dt);
        let next_angle = finite_or_zero(self.accumulated_angle_rad) + angle_delta;
        let avg_omega = 0.5 * ((prev_omega as f64) + (next_omega as f64));
        let signed_power = (drive_torque as f64) * avg_omega;
        let signed_work_delta_j = if signed_power.is_finite() {
            signed_power * (dt as f64)
        } else {
            0.0
        };

        self.angular_velocity_rad_s = next_omega;
        self.accumulated_angle_rad = if next_angle.is_finite() {
            next_angle
        } else {
            0.0
        };
        self.last_torque_nm = drive_torque;
        self.last_power_watts = finite_or_zero((drive_torque * next_omega).max(0.0));
        let next_work = self.signed_work_j() + signed_work_delta_j;
        self.signed_work_j = if next_work.is_finite() {
            next_work
        } else {
            self.signed_work_j()
        };

        HydroStepOutput {
            torque_nm: self.last_torque_nm,
            angular_velocity_rad_s: self.angular_velocity_rad_s,
            accumulated_angle_rad: self.accumulated_angle_rad,
            mechanical_power_watts: self.last_power_watts,
            signed_work_delta_j,
            signed_work_j: self.signed_work_j,
        }
    }
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct HydroGate {
    pub id: String,
    pub opening01: f32,
    pub max_flow_rate_lps: f32,
    /// `1.0` for linear modulation; `1.5` for rectangular weir flow (`Q ~ h^(3/2)`).
    pub weir_exponent: f32,
}

impl HydroGate {
    pub fn new(id: impl Into<String>, max_flow_rate_lps: f32, opening01: f32) -> Self {
        Self {
            id: id.into(),
            opening01: finite_or_zero(opening01).clamp(0.0, 1.0),
            max_flow_rate_lps: finite_or_zero(max_flow_rate_lps).max(0.0),
            weir_exponent: 1.5,
        }
    }

    pub fn set_opening(&mut self, opening01: f32) {
        self.opening01 = finite_or_zero(opening01).clamp(0.0, 1.0);
    }

    pub fn flow_factor(&self) -> f32 {
        let exp = if self.weir_exponent.is_finite() && self.weir_exponent > 0.0 {
            self.weir_exponent
        } else {
            1.0
        };
        let opening = finite_or_zero(self.opening01).clamp(0.0, 1.0);
        finite_or_zero(opening.powf(exp)).clamp(0.0, 1.0)
    }

    pub fn effective_flow_rate_lps(&self) -> f32 {
        finite_or_zero(self.max_flow_rate_lps).max(0.0) * self.flow_factor()
    }

    pub fn effective_flow_velocity(&self, max_velocity: Vec3) -> Vec3 {
        max_velocity.sanitized().scale(self.flow_factor())
    }
}

/// Hydraulic input measured at a channel crossing over the last simulation step.
#[derive(Debug, Clone, Copy, Default, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ChannelFlow {
    pub volume_rate_m3_s: f64,
    pub head_m: f64,
    pub velocity_m_s: Vec3,
}

/// Power is the shaft work delivered to the connected load, averaged over the step.
#[derive(Debug, Clone, Copy, Default, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ShaftDelivery {
    pub rpm: f64,
    pub torque_nm: f64,
    pub hydraulic_power_w: f64,
    pub shaft_power_w: f64,
    pub shaft_work_j: f64,
}

impl HydroRotor {
    /// Advance a head-driven wheel with an implicit torque-speed curve. The supplied head
    /// is the total available head (including velocity head if the caller measured it).
    /// A stationary jam dissipates the flow without delivering work.
    pub fn step_channel(
        &mut self,
        flow: ChannelFlow,
        efficiency: f64,
        jammed: bool,
        dt_s: f64,
    ) -> ShaftDelivery {
        let mut output = ShaftDelivery::default();
        if !dt_s.is_finite() || dt_s <= 0.0 {
            return output;
        }
        let dt = dt_s.min(f64::from(MAX_FINITE_DT_S));
        let q = flow.volume_rate_m3_s.clamp(0.0, 1.0e6);
        let head = flow.head_m.clamp(0.0, 1.0e5);
        let efficiency = efficiency.clamp(0.0, 1.0);
        let speed = f64::from(flow.velocity_m_s.length());
        let power = f64::from(WATER_DENSITY_KG_M3) * 9.81 * q * head;
        output.hydraulic_power_w = if power.is_finite() { power } else { 0.0 };
        if jammed {
            self.angular_velocity_rad_s = 0.0;
            self.last_torque_nm = 0.0;
            self.last_power_watts = 0.0;
            return output;
        }

        let inertia = f64::from(finite_or_zero(self.moment_of_inertia).max(1e-4));
        let axis = self.axis.normalized();
        let velocity = flow.velocity_m_s;
        let rotor_speed = f64::from(finite_or_zero(self.angular_velocity_rad_s));
        let damping = f64::from(finite_or_zero(self.gear_damping).max(0.05));
        let load = f64::from(finite_or_zero(self.load_torque_nm).max(0.0));
        let radius = self
            .blades
            .iter()
            .map(|blade| f64::from(finite_or_zero(blade.radius_m)))
            .fold(0.01, f64::max);
        let mut contact_torque = 0.0;
        for blade in &self.blades {
            let normal = blade.normal.normalized();
            let lever = f64::from(blade.local_position.cross(normal).dot(axis));
            let normal_speed = f64::from(velocity.dot(normal));
            contact_torque += 0.5
                * f64::from(WATER_DENSITY_KG_M3)
                * f64::from(blade.drag_coeff.max(0.0))
                * f64::from(blade.area_m2.max(0.0))
                * normal_speed
                * normal_speed.abs()
                * lever;
        }
        let direction = if contact_torque.abs() > 1e-9 && output.hydraulic_power_w > 0.0 {
            contact_torque.signum()
        } else {
            rotor_speed.signum()
        };
        let previous = rotor_speed * direction;
        let free_speed = speed / radius;
        let stall = if free_speed > 1e-6 && efficiency.is_finite() {
            // The parabola torque(omega) * omega peaks at omega_free / 2.
            contact_torque
                .abs()
                .min(4.0 * output.hydraulic_power_w * efficiency / free_speed)
        } else {
            0.0
        };
        let inertial = inertia / dt;
        let resistance = inertial + damping;
        let coast = (inertial * previous - load) / resistance;
        let next = if stall > 0.0 && coast < free_speed {
            let force = inertial * previous + stall;
            let denominator = resistance + stall / free_speed;
            if force > load {
                (force - load) / denominator
            } else if force < -load {
                (force + load) / denominator
            } else {
                0.0
            }
        } else {
            coast.max(0.0)
        };
        let next = next.clamp(
            -f64::from(MAX_FINITE_OMEGA_RAD_S),
            f64::from(MAX_FINITE_OMEGA_RAD_S),
        );
        let next = if next.abs() < 1e-5 {
            0.0
        } else {
            f64::from(next as f32)
        };
        let drive = if stall > 0.0 {
            stall * (1.0 - next / free_speed).max(0.0)
        } else {
            0.0
        };
        let shaft_work = load * next.abs() * dt;
        let angular_speed = next * direction;
        self.angular_velocity_rad_s = angular_speed as f32;
        self.accumulated_angle_rad =
            finite_or_zero(self.accumulated_angle_rad + (angular_speed * dt) as f32);
        self.last_torque_nm = (drive * direction) as f32;
        self.last_power_watts = (shaft_work / dt) as f32;
        self.signed_work_j = self.signed_work_j() + drive * next * dt;
        output.rpm = angular_speed * 60.0 / std::f64::consts::TAU;
        output.torque_nm = drive * direction;
        output.shaft_power_w = shaft_work / dt;
        output.shaft_work_j = shaft_work;
        output
    }
}

/// Net impulses on a prop, barrel or vessel. Apply the opposite linear impulse to a
/// momentum-resolving fluid solver when performing two-way coupling.
#[derive(Debug, Clone, Copy, Default, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct FloatingImpulse {
    pub buoyancy_ns: [f64; 3],
    pub drag_ns: [f64; 3],
    pub angular_nms: [f64; 3],
    pub submerged_volume_m3: f64,
}

pub fn floating_impulse(
    shape: &crate::rigid_exchange::RigidShape,
    transform: &crate::rigid_exchange::RigidTransform,
    velocity: &crate::rigid_exchange::RigidVelocity,
    fluid: &crate::rigid_exchange::FluidSampleField,
    dt_s: f64,
) -> FloatingImpulse {
    use crate::rigid_exchange::body_samples;
    if !dt_s.is_finite() || dt_s <= 0.0 {
        return FloatingImpulse::default();
    }
    let dt_s = dt_s.min(f64::from(MAX_FINITE_DT_S));
    let sample = body_samples(shape, transform, velocity, fluid, dt_s);
    FloatingImpulse {
        buoyancy_ns: sample.total_buoyancy_force_n.map(|force| force * dt_s),
        drag_ns: sample.total_drag_impulse_ns,
        angular_nms: sample.body_angular_impulse_nms,
        submerged_volume_m3: sample.submerged_volume_m3,
    }
}
