//! Hydro-mechanical primitives: waterwheel rotor (`HydroRotor`) and sluice gate (`HydroGate`).

use serde::{Deserialize, Serialize};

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

    pub fn add(self, other: Self) -> Self {
        Self::new(self.x + other.x, self.y + other.y, self.z + other.z)
    }

    pub fn sub(self, other: Self) -> Self {
        Self::new(self.x - other.x, self.y - other.y, self.z - other.z)
    }

    pub fn scale(self, s: f32) -> Self {
        Self::new(self.x * s, self.y * s, self.z * s)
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
        self.dot(self).sqrt()
    }

    pub fn normalized(self) -> Self {
        let len = self.length();
        if len > 1e-6 {
            self.scale(1.0 / len)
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
        let r = radius_m.max(0.1);
        let blade = HydroBlade {
            local_position: Vec3::new(0.0, -r, 0.0),
            normal: Vec3::new(1.0, 0.0, 0.0),
            radius_m: r,
            area_m2: blade_area_m2.max(0.01),
            drag_coeff: 1.4,
        };
        Self {
            id: id.into(),
            axis: Vec3::new(0.0, 0.0, 1.0),
            blades: vec![blade],
            moment_of_inertia: moment_of_inertia.max(0.05),
            gear_damping: gear_damping.max(0.0),
            load_torque_nm: 0.0,
            fluid_density_kg_m3: 1000.0,
            angular_velocity_rad_s: 0.0,
            accumulated_angle_rad: 0.0,
            last_torque_nm: 0.0,
            last_power_watts: 0.0,
        }
    }

    /// Apply an instantaneous fluid impulse `J` (N*s) at offset `r` (m) from the hub.
    pub fn apply_fluid_impulse(&mut self, contact_offset: Vec3, impulse_ns: Vec3) {
        let axis = self.axis.normalized();
        let angular_impulse = contact_offset.cross(impulse_ns).dot(axis);
        let inertia = self.moment_of_inertia.max(1e-4);
        self.angular_velocity_rad_s += angular_impulse / inertia;
    }

    /// Advance the rotor by `dt_seconds` under a local stream velocity `flow_velocity` (m/s).
    ///
    /// Computes `torque = r x F` per blade using quadratic drag against relative
    /// fluid velocity, applies viscous gear damping and constant load torque,
    /// integrates angular velocity and angle, and reports mechanical power in watts.
    pub fn step_from_flow(&mut self, flow_velocity: Vec3, dt_seconds: f32) -> HydroStepOutput {
        if !dt_seconds.is_finite() || dt_seconds <= 0.0 {
            return HydroStepOutput {
                torque_nm: self.last_torque_nm,
                angular_velocity_rad_s: self.angular_velocity_rad_s,
                accumulated_angle_rad: self.accumulated_angle_rad,
                mechanical_power_watts: self.last_power_watts,
            };
        }

        let axis = self.axis.normalized();
        let mut drive_torque = 0.0f32;
        let mut drag_jac = 0.0f32;

        for blade in &self.blades {
            let r = blade.local_position;
            let n = blade.normal.normalized();
            let v_blade = axis.cross(r).scale(self.angular_velocity_rad_s);
            let v_rel = flow_velocity.sub(v_blade);
            let v_n = v_rel.dot(n);
            let k = 0.5 * self.fluid_density_kg_m3 * blade.drag_coeff * blade.area_m2;
            let force_mag = k * v_n * v_n.abs();
            let force = n.scale(force_mag);
            let tau = r.cross(force).dot(axis);
            drive_torque += tau;
            // Semi-implicit drag tangent -d(tau)/d(omega) = 2 * k * |v_n| * (axis x r . n)^2
            let lever = axis.cross(r).dot(n);
            drag_jac += 2.0 * k * v_n.abs() * lever * lever;
        }

        let damping_torque = -self.gear_damping * self.angular_velocity_rad_s;
        let load_sign = if self.angular_velocity_rad_s.abs() > 1e-5 {
            self.angular_velocity_rad_s.signum()
        } else if drive_torque.abs() > self.load_torque_nm {
            drive_torque.signum()
        } else {
            0.0
        };
        let load_resistance = -load_sign * self.load_torque_nm;

        let net_torque = drive_torque + damping_torque + load_resistance;
        let inertia = self.moment_of_inertia.max(1e-4);
        let prev_omega = self.angular_velocity_rad_s;
        let denom = inertia + (self.gear_damping + drag_jac) * dt_seconds;
        let mut next_omega = prev_omega + (net_torque * dt_seconds) / denom;

        // Prevent Coulomb load torque from reversing a decelerating rotor across zero.
        if prev_omega != 0.0 && next_omega.signum() != prev_omega.signum() && drive_torque.abs() <= self.load_torque_nm {
            next_omega = 0.0;
        }

        self.angular_velocity_rad_s = next_omega;
        self.accumulated_angle_rad += next_omega * dt_seconds;
        self.last_torque_nm = drive_torque;
        self.last_power_watts = (drive_torque * next_omega).max(0.0);

        HydroStepOutput {
            torque_nm: self.last_torque_nm,
            angular_velocity_rad_s: self.angular_velocity_rad_s,
            accumulated_angle_rad: self.accumulated_angle_rad,
            mechanical_power_watts: self.last_power_watts,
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
            opening01: opening01.clamp(0.0, 1.0),
            max_flow_rate_lps: max_flow_rate_lps.max(0.0),
            weir_exponent: 1.5,
        }
    }

    pub fn set_opening(&mut self, opening01: f32) {
        self.opening01 = opening01.clamp(0.0, 1.0);
    }

    pub fn flow_factor(&self) -> f32 {
        let exp = if self.weir_exponent.is_finite() && self.weir_exponent > 0.0 {
            self.weir_exponent
        } else {
            1.0
        };
        self.opening01.clamp(0.0, 1.0).powf(exp)
    }

    pub fn effective_flow_rate_lps(&self) -> f32 {
        self.max_flow_rate_lps * self.flow_factor()
    }

    pub fn effective_flow_velocity(&self, max_velocity: Vec3) -> Vec3 {
        max_velocity.scale(self.flow_factor())
    }
}
