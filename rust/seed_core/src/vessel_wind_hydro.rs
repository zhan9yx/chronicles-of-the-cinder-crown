//! Deterministic real-scale wind-propelled vessel hydro-aerodynamics solver.
//!
//! Models realistic vessel scales (`RiverFerry` 9m, `MerchantCog` 20m,
//! `Brigantine` 30m, `Galleon` 44m) with:
//! - Multi-point hull buoyancy sampling & hydrostatic restoring moments
//! - Apparent wind vector computation (`V_app = V_wind - V_ship`)
//! - Cambered sail aerodynamics (lift + drag polar, sail trim angle, reefing `0..1`,
//!   genuine tailwind buff acceleration, close-hauled/reach tacking, in-irons drag,
//!   and realistic leeward heel torque)
//! - Hydrodynamic hull resistance (skin friction, form drag, Froude wave drag),
//!   keel lateral resistance, and flow-coupled rudder turning torque
//! - XPBD sail billow & luff-flutter vector output for cloth sail rigs
//! - Pure deterministic state snapshots (F5/F9 JSON round-trip + canonical digest)
//!
//! Coordinate convention (right-handed, matching Godot 4.7 3D):
//! - `+Y` = Up
//! - `-Z` = Local Forward (Bow), `+Z` = Local Aft (Stern)
//! - `+X` = Local Starboard (Right), `-X` = Local Port (Left)
//! - `heading_rad = 0.0` points along world `-Z`; positive yaw rotates bow toward
//!   `-X` (port/left), negative yaw rotates bow toward `+X` (starboard/right).
//! - `heel_rad > 0.0` tilts masthead toward starboard (`+X`).
//! - `pitch_rad > 0.0` lifts bow (`-Z`) upward (`+Y`).

use crate::hydro::Vec3;
use serde::{Deserialize, Serialize};
use std::f32::consts::{FRAC_PI_2, PI, TAU};

/// Standard gravity (m/s^2).
pub const GRAVITY_M_S2: f32 = 9.81;
/// Standard dry air density at sea level (kg/m^3).
pub const AIR_DENSITY_KG_M3: f32 = 1.225;
/// Standard coastal seawater density (kg/m^3).
pub const SEAWATER_DENSITY_KG_M3: f32 = 1025.0;
/// Standard freshwater density (kg/m^3).
pub const FRESHWATER_DENSITY_KG_M3: f32 = 1000.0;

const MAX_DT_S: f32 = 0.25;
const MAX_SUBSTEP_S: f32 = 0.02;
const MAX_HEEL_RAD: f32 = 0.72; // ~41 deg capsize clamp
const MAX_PITCH_RAD: f32 = 0.45;
const MAX_SPEED_MPS: f32 = 30.0;
const MAX_ANGULAR_RATE_RAD_S: f32 = 3.0;

fn finite_or(value: f32, fallback: f32) -> f32 {
    if value.is_finite() {
        value
    } else {
        fallback
    }
}

fn clamp_finite(value: f32, min_v: f32, max_v: f32) -> f32 {
    if value.is_finite() {
        value.clamp(min_v, max_v)
    } else {
        0.0f32.clamp(min_v, max_v)
    }
}

fn wrap_angle_pi(angle: f32) -> f32 {
    if !angle.is_finite() {
        return 0.0;
    }
    let mut a = (angle + PI).rem_euclid(TAU) - PI;
    if a <= -PI {
        a += TAU;
    }
    a
}

/// Canonical real-scale vessel classes.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub enum VesselPreset {
    /// 9m timber river ferry with lateen/sprit sail and high maneuverability.
    RiverFerry,
    /// 20m deep-hulled coastal merchant cog with broad beam and heavy cargo draft.
    MerchantCog,
    /// 30m two-masted brigantine (square foremast + fore-and-aft mainmast).
    Brigantine,
    /// 44m three-masted ocean galleon with high freeboard and towering sail plan.
    Galleon,
}

/// Point of sail classification derived from apparent wind angle off the bow.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub enum PointOfSail {
    Calm,
    InIrons,
    CloseHauled,
    BeamReach,
    BroadReach,
    Running,
}

/// Physical dimensions and hydrodynamic coefficients of a real-scale vessel.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct VesselSpec {
    pub preset: VesselPreset,
    pub length_m: f32,
    pub beam_m: f32,
    pub draft_m: f32,
    pub freeboard_m: f32,
    pub mass_kg: f32,
    pub nominal_water_density_kg_m3: f32,
    pub sail_area_m2: f32,
    pub mast_height_m: f32,
    pub sail_center_of_effort_y_m: f32,
    pub keel_area_m2: f32,
    pub rudder_area_m2: f32,
    pub hull_speed_mps: f32,
    pub drag_coeff_longitudinal: f32,
    pub drag_coeff_lateral: f32,
    pub metacentric_height_roll_m: f32,
    pub metacentric_height_pitch_m: f32,
    pub inertia_roll_kg_m2: f32,
    pub inertia_pitch_kg_m2: f32,
    pub inertia_yaw_kg_m2: f32,
    pub oar_thrust_n: f32,
    pub buoyancy_probes: Vec<HullBuoyancyProbe>,
}

/// Individual hull station sampled against the live water surface heightfield.
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct HullBuoyancyProbe {
    /// Local position at the bottom of the hull section (`y = -draft_m`).
    pub local_keel_pos: Vec3,
    /// Equivalent waterplane area contributing to hydrostatic lift (m^2).
    pub waterplane_area_m2: f32,
    /// Maximum vertical hull depth from keel to gunwale (m).
    pub hull_depth_m: f32,
}

impl VesselSpec {
    /// Construct a real-world scale vessel specification with calibrated multi-point
    /// hull buoyancy probes summing to exact hydrostatic equilibrium at `draft_m`.
    pub fn from_preset(preset: VesselPreset) -> Self {
        let (
            length_m,
            beam_m,
            draft_m,
            freeboard_m,
            mass_kg,
            nominal_water_density_kg_m3,
            sail_area_m2,
            mast_height_m,
            keel_area_m2,
            rudder_area_m2,
            drag_coeff_longitudinal,
            drag_coeff_lateral,
            gm_roll_m,
            gm_pitch_m,
            oar_thrust_n,
        ): (
            f32,
            f32,
            f32,
            f32,
            f32,
            f32,
            f32,
            f32,
            f32,
            f32,
            f32,
            f32,
            f32,
            f32,
            f32,
        ) = match preset {
            VesselPreset::RiverFerry => (
                9.0,
                3.2,
                0.75,
                1.05,
                5_200.0,
                FRESHWATER_DENSITY_KG_M3,
                26.0,
                7.8,
                3.4,
                1.15,
                0.085,
                1.40,
                1.05,
                4.2,
                1_100.0,
            ),
            VesselPreset::MerchantCog => (
                20.0,
                6.8,
                2.10,
                2.80,
                64_000.0,
                SEAWATER_DENSITY_KG_M3,
                185.0,
                18.5,
                16.5,
                4.6,
                0.075,
                1.48,
                1.65,
                11.5,
                4_200.0,
            ),
            VesselPreset::Brigantine => (
                30.0,
                8.4,
                3.10,
                3.40,
                148_000.0,
                SEAWATER_DENSITY_KG_M3,
                460.0,
                26.5,
                34.0,
                8.8,
                0.058,
                1.58,
                1.95,
                18.0,
                6_500.0,
            ),
            VesselPreset::Galleon => (
                44.0,
                12.2,
                4.60,
                5.80,
                460_000.0,
                SEAWATER_DENSITY_KG_M3,
                1_080.0,
                38.5,
                72.0,
                16.5,
                0.068,
                1.62,
                2.45,
                29.0,
                11_000.0,
            ),
        };

        // Froude hull speed: v_hull ~ 1.25 * sqrt(L_waterline_m)
        let hull_speed_mps = 1.28 * (length_m * 0.92).sqrt();
        let sail_center_of_effort_y_m = freeboard_m * 0.55 + mast_height_m * 0.42;

        // Rigid-body rotational inertias for an elongated ellipsoidal hull
        let inertia_roll_kg_m2 =
            mass_kg * (beam_m * beam_m + (draft_m + freeboard_m).powi(2)) / 10.0;
        let inertia_pitch_kg_m2 =
            mass_kg * (length_m * length_m + (draft_m + freeboard_m).powi(2)) / 12.0;
        let inertia_yaw_kg_m2 = mass_kg * (length_m * length_m + beam_m * beam_m) / 11.5;

        // Calibrate 8 symmetric hull buoyancy probes so total waterplane area yields
        // exact hydrostatic balance `sum(rho * g * A_i * draft) == mass * g`.
        let total_waterplane_area_m2 = mass_kg / (nominal_water_density_kg_m3 * draft_m);
        let hull_depth_m = draft_m + freeboard_m;

        // Longitudinal stations (bow = -Z, stern = +Z) with beam flare weights
        let stations: [(f32, f32, f32); 4] = [
            (-0.40 * length_m, 0.24 * beam_m, 0.16), // bow
            (-0.15 * length_m, 0.44 * beam_m, 0.34), // mid-fore
            (0.15 * length_m, 0.44 * beam_m, 0.34),  // mid-aft
            (0.39 * length_m, 0.30 * beam_m, 0.16),  // stern
        ];

        let mut buoyancy_probes = Vec::with_capacity(8);
        for &(z_pos, x_half, station_weight) in &stations {
            let probe_area = total_waterplane_area_m2 * station_weight * 0.5;
            buoyancy_probes.push(HullBuoyancyProbe {
                local_keel_pos: Vec3::new(-x_half, -draft_m, z_pos),
                waterplane_area_m2: probe_area,
                hull_depth_m,
            });
            buoyancy_probes.push(HullBuoyancyProbe {
                local_keel_pos: Vec3::new(x_half, -draft_m, z_pos),
                waterplane_area_m2: probe_area,
                hull_depth_m,
            });
        }

        Self {
            preset,
            length_m,
            beam_m,
            draft_m,
            freeboard_m,
            mass_kg,
            nominal_water_density_kg_m3,
            sail_area_m2,
            mast_height_m,
            sail_center_of_effort_y_m,
            keel_area_m2,
            rudder_area_m2,
            hull_speed_mps,
            drag_coeff_longitudinal,
            drag_coeff_lateral,
            metacentric_height_roll_m: gm_roll_m,
            metacentric_height_pitch_m: gm_pitch_m,
            inertia_roll_kg_m2,
            inertia_pitch_kg_m2,
            inertia_yaw_kg_m2,
            oar_thrust_n,
            buoyancy_probes,
        }
    }
}

/// Water surface sample returned at a world XZ probe coordinate.
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct WaterSurfaceSample {
    pub surface_y_m: f32,
    pub current_velocity_mps: Vec3,
    pub fluid_density_kg_m3: f32,
}

impl WaterSurfaceSample {
    pub fn calm(surface_y_m: f32, fluid_density_kg_m3: f32) -> Self {
        Self {
            surface_y_m,
            current_velocity_mps: Vec3::ZERO,
            fluid_density_kg_m3,
        }
    }
}

/// Ambient atmospheric wind field sampled at the vessel rig.
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct WindEnvironment {
    /// True world wind velocity vector (m/s, direction the air travels toward).
    pub wind_velocity_mps: Vec3,
    /// Air density (kg/m^3), default `1.225`.
    pub air_density_kg_m3: f32,
    /// Normalized turbulence/gustiness `[0, 1]` used for sail luff jitter.
    pub gust_turbulence_01: f32,
}

impl Default for WindEnvironment {
    fn default() -> Self {
        Self {
            wind_velocity_mps: Vec3::new(0.0, 0.0, -6.0),
            air_density_kg_m3: AIR_DENSITY_KG_M3,
            gust_turbulence_01: 0.15,
        }
    }
}

/// Helm and sail trim commands for a simulation step.
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct VesselControlInput {
    /// Sail yard/boom angle relative to ship aft centerline (`+Z`) in radians.
    /// `0.0` = aligned fore-and-aft; `+/- FRAC_PI_2` = square across beam (ideal for tailwind).
    pub sail_trim_rad: f32,
    /// Reefing fraction in `[0.0, 1.0]`: `0.0` = full unfurled canvas (100% area),
    /// `1.0` = fully reefed/furled (0% area).
    pub sail_reef_01: f32,
    /// Helm rudder command in `[-1.0, 1.0]`: `+1.0` = turn starboard (right),
    /// `-1.0` = turn port (left).
    pub rudder_input: f32,
    /// Optional automatic optimal sail trimming within physical rig limits.
    pub auto_trim_sail: bool,
    /// Optional auxiliary oar / tug / stern-sweep thrust in `[-0.5, 1.0]` for harbor docking
    /// or dead-water comparison baseline.
    pub oar_assist_01: f32,
}

impl Default for VesselControlInput {
    fn default() -> Self {
        Self {
            sail_trim_rad: FRAC_PI_2,
            sail_reef_01: 0.0,
            rudder_input: 0.0,
            auto_trim_sail: false,
            oar_assist_01: 0.0,
        }
    }
}

impl VesselControlInput {
    pub fn full_sail(sail_trim_rad: f32, rudder_input: f32) -> Self {
        Self {
            sail_trim_rad: clamp_finite(sail_trim_rad, -FRAC_PI_2, FRAC_PI_2),
            sail_reef_01: 0.0,
            rudder_input: clamp_finite(rudder_input, -1.0, 1.0),
            auto_trim_sail: false,
            oar_assist_01: 0.0,
        }
    }

    pub fn furled(rudder_input: f32, oar_assist_01: f32) -> Self {
        Self {
            sail_trim_rad: 0.0,
            sail_reef_01: 1.0,
            rudder_input: clamp_finite(rudder_input, -1.0, 1.0),
            auto_trim_sail: false,
            oar_assist_01: clamp_finite(oar_assist_01, -0.5, 1.0),
        }
    }
}

/// Output driving dynamic XPBD cloth sail meshes and taut shroud rigging.
#[derive(Debug, Clone, Copy, PartialEq, Default, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SailBillowOutput {
    /// World-space aerodynamic billow force direction scaled by pressure intensity.
    pub billow_vector_world: Vec3,
    /// Ship-local aerodynamic billow vector (`+X` stbd, `+Y` up, `-Z` bow).
    pub billow_vector_local: Vec3,
    /// Normalized fullness of the canvas `[0, 1]`.
    pub billow_strength_01: f32,
    /// Normalized luffing / edge-flutter intensity `[0, 1]` (high when pointing into wind).
    pub luff_flutter_01: f32,
    /// Active sail trim angle (rad) after optional auto-trim.
    pub active_sail_trim_rad: f32,
    /// Active unfurled canvas ratio `1.0 - sail_reef_01`.
    pub sail_deploy_01: f32,
    /// Shroud leeward/windward tension bias `[-1, 1]` (`+` starboard shroud load).
    pub shroud_tension_bias: f32,
}

/// Complete telemetry produced by a vessel simulation step.
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct VesselStepOutput {
    pub position_m: Vec3,
    pub velocity_mps: Vec3,
    pub forward_speed_mps: f32,
    pub leeway_speed_mps: f32,
    pub heading_rad: f32,
    pub heel_rad: f32,
    pub pitch_rad: f32,
    pub yaw_rate_rad_s: f32,
    pub apparent_wind_world_mps: Vec3,
    pub apparent_wind_local_mps: Vec3,
    pub apparent_wind_speed_mps: f32,
    pub sail_thrust_forward_n: f32,
    pub sail_side_force_n: f32,
    pub hull_drag_forward_n: f32,
    pub keel_lateral_force_n: f32,
    pub rudder_yaw_torque_nm: f32,
    pub buoyancy_force_n: f32,
    pub submerged_fraction_01: f32,
    pub wind_buff_ratio: f32,
    pub point_of_sail: PointOfSail,
    pub sail_billow: SailBillowOutput,
}

/// Persistent deterministic physical state of a wind-propelled real-scale vessel.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct VesselWindHydroState {
    pub id: String,
    pub spec: VesselSpec,
    pub position_m: Vec3,
    pub velocity_mps: Vec3,
    pub heading_rad: f32,
    pub heel_rad: f32,
    pub pitch_rad: f32,
    pub yaw_rate_rad_s: f32,
    pub heel_rate_rad_s: f32,
    pub pitch_rate_rad_s: f32,
    pub active_sail_trim_rad: f32,
    pub active_sail_reef_01: f32,
    pub active_rudder_rad: f32,
    pub sim_time_s: f64,
    pub step_count: u64,
    pub last_point_of_sail: PointOfSail,
    pub last_billow: SailBillowOutput,
}

impl VesselWindHydroState {
    /// Construct a new vessel resting at waterline equilibrium (`y = water_level_y`).
    pub fn new(
        id: impl Into<String>,
        preset: VesselPreset,
        spawn_pos_m: Vec3,
        heading_rad: f32,
    ) -> Self {
        Self {
            id: id.into(),
            spec: VesselSpec::from_preset(preset),
            position_m: spawn_pos_m.sanitized(),
            velocity_mps: Vec3::ZERO,
            heading_rad: wrap_angle_pi(heading_rad),
            heel_rad: 0.0,
            pitch_rad: 0.0,
            yaw_rate_rad_s: 0.0,
            heel_rate_rad_s: 0.0,
            pitch_rate_rad_s: 0.0,
            active_sail_trim_rad: FRAC_PI_2,
            active_sail_reef_01: 0.0,
            active_rudder_rad: 0.0,
            sim_time_s: 0.0,
            step_count: 0,
            last_point_of_sail: PointOfSail::Calm,
            last_billow: SailBillowOutput::default(),
        }
    }

    /// World-space forward unit vector (local `-Z` rotated by `heading_rad`).
    pub fn forward_dir_xz(&self) -> Vec3 {
        Vec3::new(-self.heading_rad.sin(), 0.0, -self.heading_rad.cos())
    }

    /// World-space starboard unit vector (local `+X` rotated by `heading_rad`).
    pub fn starboard_dir_xz(&self) -> Vec3 {
        Vec3::new(self.heading_rad.cos(), 0.0, -self.heading_rad.sin())
    }

    /// Forward velocity component along bow heading (m/s).
    pub fn forward_speed_mps(&self) -> f32 {
        self.velocity_mps.dot(self.forward_dir_xz())
    }

    /// Lateral leeway velocity component along starboard axis (m/s).
    pub fn leeway_speed_mps(&self) -> f32 {
        self.velocity_mps.dot(self.starboard_dir_xz())
    }

    /// Effective unfurled sail area in m^2 (`base * (1 - reef_01)`).
    pub fn effective_sail_area_m2(&self, sail_reef_01: f32) -> f32 {
        let deploy = 1.0 - clamp_finite(sail_reef_01, 0.0, 1.0);
        self.spec.sail_area_m2 * deploy
    }

    /// Compute apparent wind vector in world space: `V_apparent = V_wind - V_ship`.
    pub fn apparent_wind_world(&self, true_wind_mps: Vec3) -> Vec3 {
        true_wind_mps.sanitized().sub(self.velocity_mps.sanitized())
    }

    /// Transform a local vector into world space using `(heading, pitch, heel)`.
    pub fn local_to_world_vec(&self, local: Vec3) -> Vec3 {
        // 1. Heel around +Z (positive heel tilts +Y toward +X starboard: angle = -heel)
        let (sh, ch) = (-self.heel_rad).sin_cos();
        let x1 = local.x * ch - local.y * sh;
        let y1 = local.x * sh + local.y * ch;
        let z1 = local.z;

        // 2. Pitch around +X (positive pitch lifts -Z bow toward +Y: angle = +pitch)
        let (sp, cp) = self.pitch_rad.sin_cos();
        let x2 = x1;
        let y2 = y1 * cp - z1 * sp;
        let z2 = y1 * sp + z1 * cp;

        // 3. Heading yaw around +Y
        let (sy, cy) = self.heading_rad.sin_cos();
        Vec3::new(x2 * cy + z2 * sy, y2, -x2 * sy + z2 * cy)
    }

    /// Transform a world horizontal/3D vector into ship yaw-aligned horizontal frame
    /// (`+X` starboard, `+Y` up, `-Z` bow).
    pub fn world_to_hull_frame(&self, world: Vec3) -> Vec3 {
        let stbd = self.starboard_dir_xz();
        let fwd = self.forward_dir_xz();
        Vec3::new(world.dot(stbd), world.y, -world.dot(fwd))
    }

    /// Compute optimal physical sail trim angle (rad from aft `+Z`) for an apparent wind
    /// in hull-local coordinates (`+X` stbd, `-Z` bow).
    pub fn compute_optimal_sail_trim_rad(apparent_wind_local: Vec3) -> f32 {
        let w_speed = (apparent_wind_local.x * apparent_wind_local.x
            + apparent_wind_local.z * apparent_wind_local.z)
            .sqrt();
        if w_speed < 0.05 {
            return FRAC_PI_2;
        }
        // Wind flow vector in XZ: dead run = (0, -1), dead headwind = (0, +1)
        let wx = apparent_wind_local.x / w_speed;
        let wz = apparent_wind_local.z / w_speed;
        // Angle of airflow relative to aft +Z axis (0 = dead headwind, PI = dead tailwind)
        let flow_angle = wx.atan2(wz);
        let abs_flow = flow_angle.abs();
        let sign = if flow_angle >= 0.0 { 1.0 } else { -1.0 };

        if abs_flow >= 2.55 {
            // Running nearly dead downwind: square the yards across the beam
            return FRAC_PI_2;
        }
        if abs_flow <= 0.42 {
            // In irons: sheet close-hauled to try to catch air on one tack
            return sign * 0.24;
        }
        // Target ~24 deg (0.42 rad) angle of attack for peak lift-to-drag ratio
        let desired_trim = (abs_flow - 0.42).clamp(0.22, FRAC_PI_2);
        sign * desired_trim
    }

    /// Classify point of sail from local apparent wind vector.
    pub fn classify_point_of_sail(apparent_wind_local: Vec3) -> PointOfSail {
        let w_speed = (apparent_wind_local.x * apparent_wind_local.x
            + apparent_wind_local.z * apparent_wind_local.z)
            .sqrt();
        if w_speed < 0.35 {
            return PointOfSail::Calm;
        }
        // Flow coming FROM bow blows TOWARD +Z (`wz > 0`); tailwind blows TOWARD -Z (`wz < 0`).
        let cos_from_bow = (apparent_wind_local.z / w_speed).clamp(-1.0, 1.0);
        let angle_from_bow_rad = cos_from_bow.acos(); // 0 = dead headwind, PI = dead tailwind
        let deg = angle_from_bow_rad.to_degrees();
        if deg < 32.0 {
            PointOfSail::InIrons
        } else if deg < 68.0 {
            PointOfSail::CloseHauled
        } else if deg < 112.0 {
            PointOfSail::BeamReach
        } else if deg < 152.0 {
            PointOfSail::BroadReach
        } else {
            PointOfSail::Running
        }
    }

    /// Advance the vessel deterministically on a uniform water level & current.
    pub fn step_uniform_water(
        &mut self,
        control: &VesselControlInput,
        env: &WindEnvironment,
        water_level_y_m: f32,
        water_current_mps: Vec3,
        dt_s: f32,
    ) -> VesselStepOutput {
        let density = self.spec.nominal_water_density_kg_m3;
        let sample = WaterSurfaceSample {
            surface_y_m: finite_or(water_level_y_m, 0.0),
            current_velocity_mps: water_current_mps.sanitized(),
            fluid_density_kg_m3: density,
        };
        self.step_with_water_sampler(control, env, |_| sample, dt_s)
    }

    /// Advance the vessel deterministically using a per-probe water heightfield sampler
    /// (compatible with Rust SWE / MLS-MPM surface queries).
    pub fn step_with_water_sampler<F>(
        &mut self,
        control: &VesselControlInput,
        env: &WindEnvironment,
        water_sampler: F,
        dt_s: f32,
    ) -> VesselStepOutput
    where
        F: Fn(Vec3) -> WaterSurfaceSample,
    {
        let total_dt = clamp_finite(dt_s, 0.0, MAX_DT_S);
        if total_dt <= 1e-7 {
            return self.current_telemetry(env, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.5);
        }

        let substeps = ((total_dt / MAX_SUBSTEP_S).ceil() as u32).clamp(1, 32);
        let sub_dt = total_dt / (substeps as f32);

        let mut last_out = self.current_telemetry(env, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.5);
        for _ in 0..substeps {
            last_out = self.step_substep(control, env, &water_sampler, sub_dt);
        }
        last_out
    }

    fn step_substep<F>(
        &mut self,
        control: &VesselControlInput,
        env: &WindEnvironment,
        water_sampler: &F,
        dt: f32,
    ) -> VesselStepOutput
    where
        F: Fn(Vec3) -> WaterSurfaceSample,
    {
        let reef_01 = clamp_finite(control.sail_reef_01, 0.0, 1.0);
        let deploy_01 = 1.0 - reef_01;
        let rudder_cmd = clamp_finite(control.rudder_input, -1.0, 1.0);
        let oar_cmd = clamp_finite(control.oar_assist_01, -0.5, 1.0);
        self.active_sail_reef_01 = reef_01;
        self.active_rudder_rad = rudder_cmd * 0.62; // max +/- 35.5 deg rudder deflection

        // 1. Multi-point hull buoyancy sampling & hydrostatic restoring moments
        let mut total_buoyancy_n = 0.0f32;
        let mut buoy_pitch_torque_nm = 0.0f32;
        let mut buoy_roll_torque_nm = 0.0f32;
        let mut mean_current = Vec3::ZERO;
        let mut mean_water_density = 0.0f32;
        let mut submerged_sum = 0.0f32;
        let probe_count = self.spec.buoyancy_probes.len().max(1) as f32;

        for probe in &self.spec.buoyancy_probes {
            let offset_world = self.local_to_world_vec(probe.local_keel_pos);
            let probe_world = self.position_m.add(offset_world);
            let sample = water_sampler(probe_world);
            let rho_w = clamp_finite(
                sample.fluid_density_kg_m3,
                500.0,
                1500.0,
            );
            let surf_y = finite_or(sample.surface_y_m, 0.0);
            let submerged_m = (surf_y - probe_world.y).clamp(0.0, probe.hull_depth_m);
            let sub_ratio = (submerged_m / self.spec.draft_m.max(0.1)).clamp(0.0, 1.5);
            submerged_sum += (submerged_m / probe.hull_depth_m.max(0.1)).clamp(0.0, 1.0);

            let f_buoy = rho_w * GRAVITY_M_S2 * probe.waterplane_area_m2 * submerged_m;

            // Vertical velocity of this hull station for heave/pitch/roll hydrodynamic damping
            let probe_vy = self.velocity_mps.y
                - self.pitch_rate_rad_s * probe.local_keel_pos.z
                - self.heel_rate_rad_s * probe.local_keel_pos.x;
            let heave_damp_coeff =
                rho_w * probe.waterplane_area_m2 * (0.85 + 0.55 * sub_ratio);
            let f_vert = (f_buoy - heave_damp_coeff * probe_vy * sub_ratio.min(1.0))
                .max(-self.spec.mass_kg * GRAVITY_M_S2 * 0.5);

            total_buoyancy_n += f_vert;

            // Pitch torque (+pitch lifts bow -Z up): upward force at -Z creates +pitch torque
            buoy_pitch_torque_nm += -probe.local_keel_pos.z * f_vert;
            // Roll/heel torque (+heel tilts masthead to +X starboard): upward force at +X lifts
            // starboard side, tilting masthead to -X port (negative heel torque)
            buoy_roll_torque_nm += -probe.local_keel_pos.x * f_vert;

            mean_current = mean_current.add(sample.current_velocity_mps.sanitized());
            mean_water_density += rho_w;
        }

        mean_current = mean_current.scale(1.0 / probe_count);
        mean_water_density /= probe_count;
        let submerged_fraction_01 = (submerged_sum / probe_count).clamp(0.0, 1.0);
        let hull_in_water = (submerged_fraction_01 * 2.2).clamp(0.0, 1.0);

        // 2. Apparent wind vector (`V_app = V_wind - V_ship`) & Sail Aerodynamics
        let app_wind_world = self.apparent_wind_world(env.wind_velocity_mps);
        let app_wind_local = self.world_to_hull_frame(app_wind_world);
        let point_of_sail = Self::classify_point_of_sail(app_wind_local);

        let trim_rad = if control.auto_trim_sail {
            Self::compute_optimal_sail_trim_rad(app_wind_local)
        } else {
            clamp_finite(control.sail_trim_rad, -FRAC_PI_2, FRAC_PI_2)
        };
        self.active_sail_trim_rad = trim_rad;

        let eff_sail_area = self.effective_sail_area_m2(reef_01);
        let rho_air = clamp_finite(env.air_density_kg_m3, 0.2, 3.0);

        let w_xz_speed =
            (app_wind_local.x * app_wind_local.x + app_wind_local.z * app_wind_local.z).sqrt();

        let (sail_force_local, billow_strength_01, luff_flutter_01) =
            if eff_sail_area > 0.01 && w_xz_speed > 0.05 {
                let w_dir = Vec3::new(app_wind_local.x / w_xz_speed, 0.0, app_wind_local.z / w_xz_speed);

                // Sail chord axis at `trim_rad` from aft `+Z`
                let chord_raw = Vec3::new(trim_rad.sin(), 0.0, trim_rad.cos());
                // Align chord with the flow hemisphere so angle of attack is in [-PI/2, PI/2]
                let chord_dir = if w_dir.dot(chord_raw) >= 0.0 {
                    chord_raw
                } else {
                    chord_raw.scale(-1.0)
                };
                let chord_perp = Vec3::new(-chord_dir.z, 0.0, chord_dir.x);
                let sin_a = w_dir.dot(chord_perp).clamp(-1.0, 1.0);
                let cos_a = w_dir.dot(chord_dir).clamp(0.0, 1.0);
                let alpha = sin_a.atan2(cos_a);
                let abs_alpha = alpha.abs();

                // Realistic cambered tall-ship sail polar (lift peaks ~25-32 deg; drag peaks at 90 deg)
                let c_lift =
                    1.68 * (2.0 * abs_alpha).sin() * (-0.42 * (abs_alpha - 0.40).max(0.0)).exp();
                let c_drag = 0.08 + 1.32 * sin_a * sin_a;

                // Heel reduces projected vertical sail area slightly (`cos(heel)^1.3`)
                let heel_proj = self.heel_rad.cos().max(0.35).powf(1.3);
                let dynamic_pressure = 0.5 * rho_air * w_xz_speed * w_xz_speed;
                let scale = dynamic_pressure * eff_sail_area * heel_proj;

                // Lift acts perpendicular to apparent wind flow, toward the suction side
                let w_perp = Vec3::new(-w_dir.z, 0.0, w_dir.x);
                let lift_sign = if sin_a.abs() > 1e-4 {
                    sin_a.signum()
                } else {
                    0.0
                };
                let lift_dir = w_perp.scale(lift_sign);

                let f_lift = lift_dir.scale(scale * c_lift);
                let f_drag = w_dir.scale(scale * c_drag);
                let f_total = f_lift.add(f_drag);

                // Billow fullness increases with aerodynamic pressure & attack angle;
                // luff flutter spikes when angle of attack is small (pointing into wind).
                let pressure_01 = (dynamic_pressure / 95.0).clamp(0.0, 1.0);
                let attack_fullness = (abs_alpha / 0.35).clamp(0.0, 1.0);
                let billow = (pressure_01 * (0.25 + 0.75 * attack_fullness) * deploy_01).clamp(0.0, 1.0);
                let luff = if abs_alpha < 0.28 {
                    let near_luff = 1.0 - abs_alpha / 0.28;
                    (near_luff * (0.45 + 0.55 * pressure_01) * deploy_01
                        + env.gust_turbulence_01 * 0.25)
                        .clamp(0.0, 1.0)
                } else {
                    (env.gust_turbulence_01 * 0.18 * pressure_01 * deploy_01).clamp(0.0, 0.35)
                };

                (f_total, billow, luff)
            } else {
                (Vec3::ZERO, 0.0, 0.0)
            };

        // Forward thrust is `-sail_force_local.z`; starboard side force is `+sail_force_local.x`
        let sail_thrust_forward_n = -sail_force_local.z;
        let sail_side_force_n = sail_force_local.x;

        // 3. Hydrodynamic hull drag, Froude wave resistance, keel lateral resistance, and rudder
        let rel_water_world = self.velocity_mps.sub(mean_current);
        let rel_water_local = self.world_to_hull_frame(rel_water_world);
        let v_fwd = -rel_water_local.z; // positive moving forward toward bow (-Z)
        let v_stbd = rel_water_local.x; // positive drifting toward starboard (+X)

        // Wetted frontal cross-section and Froude wave-making multiplier
        let wetted_front_area = self.spec.beam_m * self.spec.draft_m * 0.62 * hull_in_water;
        let froude_excess = (v_fwd.abs() / self.spec.hull_speed_mps.max(1.0) - 0.85).max(0.0);
        let wave_drag_mult = 1.0 + 3.4 * froude_excess * froude_excess;
        let drag_long_n = -(0.5
            * mean_water_density
            * self.spec.drag_coeff_longitudinal
            * wetted_front_area
            * wave_drag_mult
            * v_fwd
            * v_fwd.abs()
            + 18.0 * wetted_front_area * v_fwd);

        // Keel + submerged hull lateral resistance suppresses sideways leeway
        let keel_eff_area = self.spec.keel_area_m2 * hull_in_water;
        let keel_lateral_n = -(0.5
            * mean_water_density
            * self.spec.drag_coeff_lateral
            * keel_eff_area
            * v_stbd
            * v_stbd.abs()
            + 95.0 * keel_eff_area * v_stbd);

        // Auxiliary oar / stern-sweep thrust (for harbor docking or dead-water baseline)
        let oar_thrust_forward_n = self.spec.oar_thrust_n * oar_cmd * hull_in_water;

        // Rudder turning torque (proportional to water flow over the rudder blade)
        let rudder_angle = self.active_rudder_rad;
        let rudder_flow_mps = if v_fwd.abs() > 0.15 {
            v_fwd
        } else if oar_cmd.abs() > 0.05 {
            oar_cmd.signum() * 0.85
        } else {
            v_fwd
        };
        let rudder_lift_coeff = 1.25 * (2.0 * rudder_angle).sin();
        let rudder_side_force_n = 0.5
            * mean_water_density
            * self.spec.rudder_area_m2
            * hull_in_water
            * rudder_flow_mps
            * rudder_flow_mps.abs()
            * rudder_lift_coeff;
        // Rudder sits at stern (`+0.46 * L`). Positive `rudder_cmd` (turn starboard) generates
        // port-ward push at stern -> rotates bow toward starboard -> negative yaw torque!
        let rudder_lever_m = self.spec.length_m * 0.46;
        let rudder_yaw_torque_nm = -rudder_side_force_n * rudder_lever_m;

        // Hydrodynamic yaw damping + mild weather-helm tendency under strong heel
        let yaw_damping_nm = -(0.35
            * mean_water_density
            * keel_eff_area
            * (self.spec.length_m * 0.35).powi(3)
            * self.yaw_rate_rad_s
            * self.yaw_rate_rad_s.abs()
            + 0.45 * self.spec.inertia_yaw_kg_m2 * self.yaw_rate_rad_s);
        let net_yaw_torque_nm = rudder_yaw_torque_nm + yaw_damping_nm;

        // 4. Heeling & pitching torques (multi-point waterplane buoyancy + low-CG ballast keel)
        let sail_heel_torque_nm = sail_side_force_n * self.spec.sail_center_of_effort_y_m;
        let gm_righting_roll_nm = -self.spec.mass_kg
            * GRAVITY_M_S2
            * (self.spec.metacentric_height_roll_m * 0.42)
            * self.heel_rad.sin()
            * hull_in_water;
        let roll_damping_nm = -1.65 * self.spec.inertia_roll_kg_m2 * self.heel_rate_rad_s;
        let net_roll_torque_nm =
            sail_heel_torque_nm + buoy_roll_torque_nm + gm_righting_roll_nm + roll_damping_nm;

        let sail_pitch_torque_nm = -sail_thrust_forward_n * self.spec.sail_center_of_effort_y_m * 0.10;
        let gm_righting_pitch_nm = -self.spec.mass_kg
            * GRAVITY_M_S2
            * (self.spec.metacentric_height_pitch_m * 0.14)
            * self.pitch_rad.sin()
            * hull_in_water;
        let pitch_damping_nm = -1.85 * self.spec.inertia_pitch_kg_m2 * self.pitch_rate_rad_s;
        let net_pitch_torque_nm =
            sail_pitch_torque_nm + buoy_pitch_torque_nm + gm_righting_pitch_nm + pitch_damping_nm;

        // 5. Semi-implicit Euler integration (deterministic, bounded)
        let net_fwd_n = sail_thrust_forward_n + drag_long_n + oar_thrust_forward_n;
        let net_stbd_n = sail_side_force_n + keel_lateral_n;
        let net_vert_n = total_buoyancy_n - self.spec.mass_kg * GRAVITY_M_S2;

        let fwd_dir = self.forward_dir_xz();
        let stbd_dir = self.starboard_dir_xz();
        let inv_mass = 1.0 / self.spec.mass_kg.max(1.0);

        let accel_world = fwd_dir
            .scale(net_fwd_n * inv_mass)
            .add(stbd_dir.scale(net_stbd_n * inv_mass))
            .add(Vec3::new(0.0, net_vert_n * inv_mass, 0.0));

        let next_vel = self.velocity_mps.add(accel_world.scale(dt));
        let horiz_speed = (next_vel.x * next_vel.x + next_vel.z * next_vel.z).sqrt();
        let clamped_vel = if horiz_speed > MAX_SPEED_MPS {
            let s = MAX_SPEED_MPS / horiz_speed;
            Vec3::new(
                next_vel.x * s,
                clamp_finite(next_vel.y, -15.0, 15.0),
                next_vel.z * s,
            )
        } else {
            Vec3::new(
                finite_or(next_vel.x, 0.0),
                clamp_finite(next_vel.y, -15.0, 15.0),
                finite_or(next_vel.z, 0.0),
            )
        };
        self.velocity_mps = clamped_vel;
        self.position_m = self.position_m.add(self.velocity_mps.scale(dt)).sanitized();

        self.yaw_rate_rad_s = clamp_finite(
            self.yaw_rate_rad_s + (net_yaw_torque_nm / self.spec.inertia_yaw_kg_m2.max(1.0)) * dt,
            -MAX_ANGULAR_RATE_RAD_S,
            MAX_ANGULAR_RATE_RAD_S,
        );
        self.heading_rad = wrap_angle_pi(self.heading_rad + self.yaw_rate_rad_s * dt);

        self.heel_rate_rad_s = clamp_finite(
            self.heel_rate_rad_s + (net_roll_torque_nm / self.spec.inertia_roll_kg_m2.max(1.0)) * dt,
            -MAX_ANGULAR_RATE_RAD_S,
            MAX_ANGULAR_RATE_RAD_S,
        );
        self.heel_rad = clamp_finite(
            self.heel_rad + self.heel_rate_rad_s * dt,
            -MAX_HEEL_RAD,
            MAX_HEEL_RAD,
        );

        self.pitch_rate_rad_s = clamp_finite(
            self.pitch_rate_rad_s
                + (net_pitch_torque_nm / self.spec.inertia_pitch_kg_m2.max(1.0)) * dt,
            -MAX_ANGULAR_RATE_RAD_S,
            MAX_ANGULAR_RATE_RAD_S,
        );
        self.pitch_rad = clamp_finite(
            self.pitch_rad + self.pitch_rate_rad_s * dt,
            -MAX_PITCH_RAD,
            MAX_PITCH_RAD,
        );

        // 6. Compute XPBD sail billow vector output
        let billow_local = if sail_force_local.length() > 1e-3 {
            sail_force_local
                .normalized()
                .scale(billow_strength_01 * (1.0 + 0.35 * w_xz_speed.min(18.0) / 18.0))
        } else {
            Vec3::ZERO
        };
        let billow_world = self.local_to_world_vec(billow_local);
        let shroud_tension_bias = (self.heel_rad / 0.38).clamp(-1.0, 1.0);

        self.last_point_of_sail = point_of_sail;
        self.last_billow = SailBillowOutput {
            billow_vector_world: billow_world,
            billow_vector_local: billow_local,
            billow_strength_01,
            luff_flutter_01,
            active_sail_trim_rad: self.active_sail_trim_rad,
            sail_deploy_01: deploy_01,
            shroud_tension_bias,
        };

        self.sim_time_s += dt as f64;
        self.step_count += 1;

        self.current_telemetry(
            env,
            sail_thrust_forward_n,
            sail_side_force_n,
            drag_long_n,
            keel_lateral_n,
            rudder_yaw_torque_nm,
            total_buoyancy_n,
            submerged_fraction_01,
        )
    }

    #[allow(clippy::too_many_arguments)]
    fn current_telemetry(
        &self,
        env: &WindEnvironment,
        sail_thrust_forward_n: f32,
        sail_side_force_n: f32,
        hull_drag_forward_n: f32,
        keel_lateral_force_n: f32,
        rudder_yaw_torque_nm: f32,
        buoyancy_force_n: f32,
        submerged_fraction_01: f32,
    ) -> VesselStepOutput {
        let app_world = self.apparent_wind_world(env.wind_velocity_mps);
        let app_local = self.world_to_hull_frame(app_world);
        let app_speed = (app_local.x * app_local.x + app_local.z * app_local.z).sqrt();
        let fwd_speed = self.forward_speed_mps();
        let leeway_speed = self.leeway_speed_mps();
        // Wind buff ratio relative to baseline calm oar cruise (~1.1 m/s)
        let wind_buff_ratio = (fwd_speed / 1.1).max(0.0);

        VesselStepOutput {
            position_m: self.position_m,
            velocity_mps: self.velocity_mps,
            forward_speed_mps: fwd_speed,
            leeway_speed_mps: leeway_speed,
            heading_rad: self.heading_rad,
            heel_rad: self.heel_rad,
            pitch_rad: self.pitch_rad,
            yaw_rate_rad_s: self.yaw_rate_rad_s,
            apparent_wind_world_mps: app_world,
            apparent_wind_local_mps: app_local,
            apparent_wind_speed_mps: app_speed,
            sail_thrust_forward_n,
            sail_side_force_n,
            hull_drag_forward_n,
            keel_lateral_force_n,
            rudder_yaw_torque_nm,
            buoyancy_force_n,
            submerged_fraction_01,
            wind_buff_ratio,
            point_of_sail: self.last_point_of_sail,
            sail_billow: self.last_billow,
        }
    }

    /// Serialize vessel state for deterministic F5 quicksave.
    pub fn to_snapshot_json(&self) -> Result<String, serde_json::Error> {
        serde_json::to_string(self)
    }

    /// Restore vessel state from F9 quickload snapshot JSON.
    pub fn from_snapshot_json(raw: &str) -> Result<Self, serde_json::Error> {
        serde_json::from_str(raw)
    }

    /// Canonical 64-bit FNV-1a digest over deterministic simulation state.
    pub fn state_digest_u64(&self) -> u64 {
        let mut h: u64 = 0xcbf2_9ce4_8422_2325;
        let mut mix = |bytes: &[u8]| {
            for &b in bytes {
                h ^= b as u64;
                h = h.wrapping_mul(0x0000_0100_0000_01b3);
            }
        };
        mix(self.id.as_bytes());
        mix(&self.step_count.to_le_bytes());
        for v in [
            self.position_m.x,
            self.position_m.y,
            self.position_m.z,
            self.velocity_mps.x,
            self.velocity_mps.y,
            self.velocity_mps.z,
            self.heading_rad,
            self.heel_rad,
            self.pitch_rad,
            self.yaw_rate_rad_s,
            self.heel_rate_rad_s,
            self.pitch_rate_rad_s,
            self.active_sail_trim_rad,
            self.active_sail_reef_01,
            self.active_rudder_rad,
        ] {
            // Canonicalize -0.0 -> +0.0 for deterministic hashing
            let canon = if v == 0.0 { 0.0f32 } else { v };
            mix(&canon.to_bits().to_le_bytes());
        }
        h
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn realistic_scale_presets_match_real_world_dimensions() {
        let ferry = VesselSpec::from_preset(VesselPreset::RiverFerry);
        let cog = VesselSpec::from_preset(VesselPreset::MerchantCog);
        let brig = VesselSpec::from_preset(VesselPreset::Brigantine);
        let galleon = VesselSpec::from_preset(VesselPreset::Galleon);

        assert!((ferry.length_m - 9.0).abs() < 1e-4);
        assert!((cog.length_m - 20.0).abs() < 1e-4);
        assert!((brig.length_m - 30.0).abs() < 1e-4);
        assert!((galleon.length_m - 44.0).abs() < 1e-4);

        assert!(ferry.mass_kg < cog.mass_kg && cog.mass_kg < brig.mass_kg && brig.mass_kg < galleon.mass_kg);
        assert!(ferry.sail_area_m2 < cog.sail_area_m2 && cog.sail_area_m2 < brig.sail_area_m2 && brig.sail_area_m2 < galleon.sail_area_m2);
        assert!(brig.mast_height_m > 22.0 && galleon.mast_height_m > 35.0);
        assert_eq!(brig.buoyancy_probes.len(), 8);
    }

    #[test]
    fn tailwind_acceleration_buff_exceeds_dead_water_baseline() {
        // Heading 0 -> bow points along -Z. Tailwind blows toward -Z at 11 m/s.
        let mut tailwind_ship =
            VesselWindHydroState::new("brig_tailwind", VesselPreset::Brigantine, Vec3::ZERO, 0.0);
        let mut calm_ship =
            VesselWindHydroState::new("brig_calm", VesselPreset::Brigantine, Vec3::ZERO, 0.0);

        let tailwind_env = WindEnvironment {
            wind_velocity_mps: Vec3::new(0.0, 0.0, -11.0),
            air_density_kg_m3: AIR_DENSITY_KG_M3,
            gust_turbulence_01: 0.1,
        };
        let calm_env = WindEnvironment {
            wind_velocity_mps: Vec3::ZERO,
            air_density_kg_m3: AIR_DENSITY_KG_M3,
            gust_turbulence_01: 0.0,
        };

        let full_run = VesselControlInput::full_sail(FRAC_PI_2, 0.0);
        let calm_oar = VesselControlInput::furled(0.0, 0.4);

        // Sail up for 25s (500 * 0.05s): realistic acceleration window for a 148-tonne 30m Brigantine
        let mut last_tw = tailwind_ship.step_uniform_water(&full_run, &tailwind_env, 0.0, Vec3::ZERO, 0.05);
        let mut last_calm = calm_ship.step_uniform_water(&calm_oar, &calm_env, 0.0, Vec3::ZERO, 0.05);
        for _ in 0..500 {
            last_tw = tailwind_ship.step_uniform_water(&full_run, &tailwind_env, 0.0, Vec3::ZERO, 0.05);
            last_calm = calm_ship.step_uniform_water(&calm_oar, &calm_env, 0.0, Vec3::ZERO, 0.05);
        }

        assert_eq!(last_tw.point_of_sail, PointOfSail::Running);
        assert!(last_tw.sail_thrust_forward_n > 2_000.0);
        // Apparent wind on a downwind run must be strictly slower than true wind (`V_wind - V_ship`)
        assert!(last_tw.apparent_wind_speed_mps < 11.0 - 2.0);
        assert!(
            last_tw.forward_speed_mps > last_calm.forward_speed_mps + 2.5,
            "Tailwind speed {:.2} m/s must strongly exceed dead-water baseline {:.2} m/s",
            last_tw.forward_speed_mps,
            last_calm.forward_speed_mps
        );
        assert!(
            last_tw.forward_speed_mps > 3.5 && last_tw.forward_speed_mps < 12.0,
            "Expected realistic 30m Brigantine cruising speed in (3.5, 12.0) m/s, got {:.2}",
            last_tw.forward_speed_mps
        );
        assert!(last_tw.sail_billow.billow_strength_01 > 0.3);
        assert!(tailwind_ship.position_m.z < -40.0);
    }

    #[test]
    fn headwind_in_irons_drags_while_close_hauled_tacking_advances_upwind() {
        // Dead headwind: blowing toward +Z directly into bow (-Z).
        let mut irons_ship =
            VesselWindHydroState::new("brig_irons", VesselPreset::Brigantine, Vec3::ZERO, 0.0);
        irons_ship.velocity_mps = Vec3::new(0.0, 0.0, -3.0); // initial forward speed

        let headwind_env = WindEnvironment {
            wind_velocity_mps: Vec3::new(0.0, 0.0, 10.0),
            air_density_kg_m3: AIR_DENSITY_KG_M3,
            gust_turbulence_01: 0.2,
        };
        let square_sail = VesselControlInput::full_sail(FRAC_PI_2, 0.0);
        let mut irons_out = irons_ship.step_uniform_water(&square_sail, &headwind_env, 0.0, Vec3::ZERO, 0.05);
        for _ in 0..200 {
            irons_out = irons_ship.step_uniform_water(&square_sail, &headwind_env, 0.0, Vec3::ZERO, 0.05);
        }
        assert_eq!(irons_out.point_of_sail, PointOfSail::InIrons);
        assert!(
            irons_out.sail_thrust_forward_n < 0.0,
            "Dead headwind must push backward, got {:.2} N",
            irons_out.sail_thrust_forward_n
        );
        assert!(
            irons_out.forward_speed_mps < 0.5,
            "Ship in irons must stall/slow down, got {:.2} m/s",
            irons_out.forward_speed_mps
        );

        // Close-hauled tacking: wind from 48 deg off starboard bow (blowing toward port-aft)
        let mut tack_ship =
            VesselWindHydroState::new("brig_tack", VesselPreset::Brigantine, Vec3::ZERO, 0.0);
        let angle_rad = 48.0f32.to_radians();
        let tack_wind = WindEnvironment {
            wind_velocity_mps: Vec3::new(-10.0 * angle_rad.sin(), 0.0, 10.0 * angle_rad.cos()),
            air_density_kg_m3: AIR_DENSITY_KG_M3,
            gust_turbulence_01: 0.1,
        };
        let close_hauled = VesselControlInput {
            sail_trim_rad: -0.34, // sheeted tight to port-aft
            sail_reef_01: 0.0,
            rudder_input: 0.0,
            auto_trim_sail: true,
            oar_assist_01: 0.0,
        };
        let mut tack_out = tack_ship.step_uniform_water(&close_hauled, &tack_wind, 0.0, Vec3::ZERO, 0.05);
        for _ in 0..420 {
            tack_out = tack_ship.step_uniform_water(&close_hauled, &tack_wind, 0.0, Vec3::ZERO, 0.05);
        }
        assert!(
            tack_out.sail_thrust_forward_n > 0.0 && tack_out.forward_speed_mps > 1.5,
            "Close-hauled tacking must generate forward lift thrust (thrust={:.1} N, speed={:.2} m/s)",
            tack_out.sail_thrust_forward_n,
            tack_out.forward_speed_mps
        );
        // Wind coming from starboard pushes ship to heel toward port (`heel_rad < 0`)
        assert!(
            tack_out.heel_rad.abs() > 0.015 && tack_out.heel_rad.abs() < MAX_HEEL_RAD,
            "Side wind must produce realistic non-zero heel, got {:.4} rad",
            tack_out.heel_rad
        );
    }

    #[test]
    fn multipoint_buoyancy_reaches_waterline_equilibrium_and_responds_to_waves() {
        let mut cog = VesselWindHydroState::new(
            "cog_buoyancy",
            VesselPreset::MerchantCog,
            Vec3::new(0.0, 1.4, 0.0), // dropped 1.4m above waterline
            0.0,
        );
        let calm_env = WindEnvironment {
            wind_velocity_mps: Vec3::ZERO,
            air_density_kg_m3: AIR_DENSITY_KG_M3,
            gust_turbulence_01: 0.0,
        };
        let furled = VesselControlInput::furled(0.0, 0.0);

        let mut last = cog.step_uniform_water(&furled, &calm_env, 2.0, Vec3::ZERO, 0.05);
        for _ in 0..400 {
            last = cog.step_uniform_water(&furled, &calm_env, 2.0, Vec3::ZERO, 0.05);
        }

        // Must settle tightly at target waterline y = 2.0m
        assert!(
            (cog.position_m.y - 2.0).abs() < 0.06,
            "Expected equilibrium near y=2.0m, got {:.4}m",
            cog.position_m.y
        );
        assert!(cog.velocity_mps.y.abs() < 0.05);
        assert!(last.buoyancy_force_n > cog.spec.mass_kg * GRAVITY_M_S2 * 0.95);

        // Now sample sloped wave (higher water at bow -Z than stern +Z -> positive bow-up pitch!)
        let mut wave_pitch = 0.0f32;
        for _ in 0..80 {
            let out = cog.step_with_water_sampler(
                &furled,
                &calm_env,
                |p| WaterSurfaceSample {
                    surface_y_m: 2.0 - 0.08 * p.z, // bow (-Z) sees higher wave crest
                    current_velocity_mps: Vec3::ZERO,
                    fluid_density_kg_m3: SEAWATER_DENSITY_KG_M3,
                },
                0.05,
            );
            wave_pitch = out.pitch_rad;
        }
        assert!(
            wave_pitch > 0.02,
            "Higher wave crest under bow must pitch bow upward (>0), got {:.4} rad",
            wave_pitch
        );
    }

    #[test]
    fn rudder_turning_torque_steers_starboard_and_port() {
        let mut stbd_ship =
            VesselWindHydroState::new("ferry_stbd", VesselPreset::RiverFerry, Vec3::ZERO, 0.0);
        let mut port_ship =
            VesselWindHydroState::new("ferry_port", VesselPreset::RiverFerry, Vec3::ZERO, 0.0);
        stbd_ship.velocity_mps = Vec3::new(0.0, 0.0, -4.0);
        port_ship.velocity_mps = Vec3::new(0.0, 0.0, -4.0);

        let wind = WindEnvironment {
            wind_velocity_mps: Vec3::new(0.0, 0.0, -7.0),
            air_density_kg_m3: AIR_DENSITY_KG_M3,
            gust_turbulence_01: 0.0,
        };
        let cmd_stbd = VesselControlInput::full_sail(FRAC_PI_2, 0.85);
        let cmd_port = VesselControlInput::full_sail(FRAC_PI_2, -0.85);

        let mut out_stbd = stbd_ship.step_uniform_water(&cmd_stbd, &wind, 0.0, Vec3::ZERO, 0.05);
        let mut out_port = port_ship.step_uniform_water(&cmd_port, &wind, 0.0, Vec3::ZERO, 0.05);
        for _ in 0..60 {
            out_stbd = stbd_ship.step_uniform_water(&cmd_stbd, &wind, 0.0, Vec3::ZERO, 0.05);
            out_port = port_ship.step_uniform_water(&cmd_port, &wind, 0.0, Vec3::ZERO, 0.05);
        }

        // Positive rudder = turn starboard (bow turns toward +X -> heading_rad < 0)
        assert!(out_stbd.rudder_yaw_torque_nm < -100.0);
        assert!(out_stbd.heading_rad < -0.15);
        assert!(stbd_ship.forward_dir_xz().x > 0.14);

        // Negative rudder = turn port (bow turns toward -X -> heading_rad > 0)
        assert!(out_port.rudder_yaw_torque_nm > 100.0);
        assert!(out_port.heading_rad > 0.15);
        assert!(port_ship.forward_dir_xz().x < -0.14);
    }

    #[test]
    fn deterministic_f5_f9_snapshot_roundtrip_bit_identical() {
        let mut ship_a = VesselWindHydroState::new(
            "galleon_golden",
            VesselPreset::Galleon,
            Vec3::new(12.5, 0.2, -40.0),
            0.35,
        );
        let wind = WindEnvironment {
            wind_velocity_mps: Vec3::new(4.5, 0.0, -9.2),
            air_density_kg_m3: AIR_DENSITY_KG_M3,
            gust_turbulence_01: 0.22,
        };
        let ctrl = VesselControlInput {
            sail_trim_rad: 1.15,
            sail_reef_01: 0.15,
            rudder_input: 0.25,
            auto_trim_sail: true,
            oar_assist_01: 0.0,
        };

        for _ in 0..40 {
            ship_a.step_uniform_water(&ctrl, &wind, 0.0, Vec3::new(0.4, 0.0, -0.2), 0.05);
        }

        // F5 Quicksave snapshot -> F9 Quickload into ship_b
        let snap_json = ship_a.to_snapshot_json().expect("serialize vessel snapshot");
        let mut ship_b =
            VesselWindHydroState::from_snapshot_json(&snap_json).expect("deserialize vessel snapshot");
        assert_eq!(ship_a.state_digest_u64(), ship_b.state_digest_u64());

        // Step both forward 60 more ticks and assert bit-exact parity
        for _ in 0..60 {
            ship_a.step_uniform_water(&ctrl, &wind, 0.0, Vec3::new(0.4, 0.0, -0.2), 0.05);
            ship_b.step_uniform_water(&ctrl, &wind, 0.0, Vec3::new(0.4, 0.0, -0.2), 0.05);
        }

        assert_eq!(ship_a.state_digest_u64(), ship_b.state_digest_u64());
        assert_eq!(ship_a, ship_b);
    }
}
