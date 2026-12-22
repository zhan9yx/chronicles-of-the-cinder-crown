//! Deterministic distance-driven stride clock, presentation modes, Froude gait
//! hysteresis, lead switching, and world-space foot-lock tracking for Motion v2 (`WP-AC10`).
//!
//! Key guarantees:
//! - Stride phase advances strictly from real ground travel (`delta_phase = delta_s / stride_length_m`).
//! - Exact analytical exponential integration guarantees 30 / 60 / 120 Hz tick-rate invariance
//!   across steady travel, acceleration ramps, and deceleration stopping settle.
//! - Explicit separation of `travel_distance_m` (actor displacement) from camera distance.
//! - Three showcase/runtime presentation modes: `in_place`, `treadmill`, and `real_move`.

use std::collections::BTreeMap;

use serde::{Deserialize, Serialize};

use super::types::MotionV2Error;

/// Standard gravitational acceleration (m/s^2) used for dimensionless Froude number.
pub const GRAVITY_MPS2: f64 = 9.80665;

/// Snap epsilon near 0.0 / 1.0 wrap boundary so 30/60/120 Hz phase integration agrees identically.
pub const PHASE_WRAP_SNAP_EPS: f64 = 1e-9;

/// Showcase and runtime locomotion presentation mode (Plan section 6.4).
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum PresentationMode {
    /// Actor remains at origin and ground stays stationary; inspects joint cadence and silhouette.
    InPlace,
    /// Actor stays centered while ground belt moves backward at `-effective_speed_mps`.
    Treadmill,
    /// Actor translates through world space with real world-locked stance foot anchors.
    RealMove,
}

impl Default for PresentationMode {
    fn default() -> Self {
        Self::Treadmill
    }
}

/// Locomotion gait family supported by quadruped and biped Motion v2 profiles.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum GaitKind {
    Walk,
    Trot,
    Canter,
    Gallop,
    Bound,
    Run,
}

impl GaitKind {
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::Walk => "walk",
            Self::Trot => "trot",
            Self::Canter => "canter",
            Self::Gallop => "gallop",
            Self::Bound => "bound",
            Self::Run => "run",
        }
    }

    /// Parse canonical or legacy locomotion clip identifiers into a `GaitKind`.
    pub fn from_clip_name(name: &str) -> Option<Self> {
        match name.trim().to_ascii_lowercase().as_str() {
            "walk" | "walk_cycle" | "quadruped_walk" | "humanoid_walk" | "avian_stride_walk"
            | "backstep" | "prowl" | "heavy_stomp_march" => Some(Self::Walk),
            "trot" | "trot_diagonal" | "quadruped_trot" => Some(Self::Trot),
            "canter" | "canter_gallop" => Some(Self::Canter),
            "gallop" | "quadruped_gallop_transverse" | "quadruped_gallop_rotary"
            | "rotary_gallop" | "sheep_gallop_left" | "sheep_gallop_right" | "sprint" => {
                Some(Self::Gallop)
            }
            "bound" | "gallop_bound" | "stotting_leap" | "sheep_bound" => Some(Self::Bound),
            "run" | "humanoid_run" | "run_sprint" | "avian_run" => Some(Self::Run),
            _ => None,
        }
    }
}

/// Leading limb side for asymmetric gaits (canter, transverse/rotary gallop, bound).
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
pub enum LeadSide {
    #[serde(rename = "L")]
    Left,
    #[serde(rename = "R")]
    Right,
}

impl Default for LeadSide {
    fn default() -> Self {
        Self::Right
    }
}

impl LeadSide {
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::Left => "L",
            Self::Right => "R",
        }
    }

    pub const fn opposite(self) -> Self {
        match self {
            Self::Left => Self::Right,
            Self::Right => Self::Left,
        }
    }

    /// Scalar blend target: `0.0` = Right lead, `1.0` = Left lead.
    pub const fn blend_target(self) -> f64 {
        match self {
            Self::Right => 0.0,
            Self::Left => 1.0,
        }
    }
}

/// Policy controlling when a requested left/right lead change commits.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum LeadSwitchPolicy {
    /// Switch active lead immediately (useful in interactive showcase preview or from rest).
    Immediate,
    /// Queue the lead change and commit cleanly during suspension or cycle wrap.
    OnSuspensionOrCycleWrap,
}

impl Default for LeadSwitchPolicy {
    fn default() -> Self {
        Self::OnSuspensionOrCycleWrap
    }
}

/// Locomotion state machine tracking start, cruise, deceleration settle, and standing rest.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum StopSettleState {
    Stopped,
    Moving,
    StoppingSettle,
}

impl Default for StopSettleState {
    fn default() -> Self {
        Self::Stopped
    }
}

/// Exponential smoothing and stopping-settle tuning loaded from `gait_profiles.json`.
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ClockTuning {
    pub accel_tau_s: f64,
    pub decel_tau_s: f64,
    pub settle_tau_s: f64,
    pub gait_blend_tau_s: f64,
    pub lead_blend_tau_s: f64,
    pub stop_speed_threshold_mps: f64,
}

impl Default for ClockTuning {
    fn default() -> Self {
        Self {
            accel_tau_s: 0.18,
            decel_tau_s: 0.15,
            settle_tau_s: 0.12,
            gait_blend_tau_s: 0.16,
            lead_blend_tau_s: 0.14,
            stop_speed_threshold_mps: 0.05,
        }
    }
}

impl ClockTuning {
    pub fn validate(&self, profile_id: &str) -> Result<(), MotionV2Error> {
        let vals = [
            self.accel_tau_s,
            self.decel_tau_s,
            self.settle_tau_s,
            self.gait_blend_tau_s,
            self.lead_blend_tau_s,
            self.stop_speed_threshold_mps,
        ];
        if !vals.iter().all(|v| v.is_finite() && *v > 0.0) {
            return Err(MotionV2Error::InvalidActivityRule {
                activity_id: profile_id.to_string(),
                reason: "clockTuning time constants and stopSpeedThresholdMps must be finite > 0"
                    .to_string(),
            });
        }
        Ok(())
    }
}

/// Hysteresis Froude-number thresholds (`Fr = v^2 / (g * L_leg)`) preventing gait chatter.
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct FroudeTransitions {
    pub walk_to_trot_up: f64,
    pub trot_to_walk_down: f64,
    pub trot_to_canter_up: f64,
    pub canter_to_trot_down: f64,
    pub canter_to_gallop_up: f64,
    pub gallop_to_canter_down: f64,
}

impl Default for FroudeTransitions {
    fn default() -> Self {
        Self {
            walk_to_trot_up: 0.45,
            trot_to_walk_down: 0.32,
            trot_to_canter_up: 1.55,
            canter_to_trot_down: 1.2,
            canter_to_gallop_up: 3.0,
            gallop_to_canter_down: 2.4,
        }
    }
}

impl FroudeTransitions {
    pub fn validate(&self, profile_id: &str) -> Result<(), MotionV2Error> {
        let all = [
            self.walk_to_trot_up,
            self.trot_to_walk_down,
            self.trot_to_canter_up,
            self.canter_to_trot_down,
            self.canter_to_gallop_up,
            self.gallop_to_canter_down,
        ];
        if !all.iter().all(|v| v.is_finite() && *v > 0.0) {
            return Err(MotionV2Error::InvalidActivityRule {
                activity_id: profile_id.to_string(),
                reason: "froudeTransitions must be finite positive numbers".to_string(),
            });
        }
        if !(self.trot_to_walk_down < self.walk_to_trot_up
            && self.canter_to_trot_down < self.trot_to_canter_up
            && self.gallop_to_canter_down < self.canter_to_gallop_up
            && self.walk_to_trot_up < self.trot_to_canter_up
            && self.trot_to_canter_up < self.canter_to_gallop_up)
        {
            return Err(MotionV2Error::InvalidActivityRule {
                activity_id: profile_id.to_string(),
                reason: "froudeTransitions must satisfy strict hysteresis bands (down < up, monotonic)".to_string(),
            });
        }
        Ok(())
    }
}

/// World/belt stance anchor recorded at foot touchdown to eliminate foot skating.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct FootLockAnchor {
    pub contact_id: String,
    pub locked: bool,
    pub touchdown_world_m: [f64; 3],
    pub touchdown_actor_pos_m: [f64; 3],
    pub touchdown_belt_offset_m: f64,
    pub last_local_target_m: [f64; 3],
    pub stance_slip_m: f64,
}

/// Per-tick input to `StrideClock::step`.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct StrideStepInput {
    pub dt_s: f64,
    #[serde(default)]
    pub presentation_mode: PresentationMode,
    /// Desired signed forward locomotion speed (m/s).
    pub target_speed_mps: f64,
    /// Actual signed ground displacement (m) in `real_move` (e.g. physics-clamped travel).
    /// When `Some(d)` in `real_move`, stride phase advances strictly by `d / stride_length_m`.
    pub actual_ground_distance_m: Option<f64>,
    /// Current actor world position in meters (`+Y` up, `+Z` forward, `+X` right).
    #[serde(default)]
    pub actor_world_pos_m: [f64; 3],
    /// Current actor yaw heading around `+Y` in radians (`0` faces `+Z`).
    #[serde(default)]
    pub actor_yaw_rad: f64,
    /// Active stride length in meters (strictly `> 0.0`).
    pub stride_length_m: f64,
    /// Functional leg length in meters (strictly `> 0.0`) for Froude number.
    pub leg_length_m: f64,
    /// Optional explicit gait override (bypasses Froude auto-selection).
    pub forced_gait: Option<GaitKind>,
    /// Optional explicit leading-leg request.
    pub requested_lead: Option<LeadSide>,
    #[serde(default)]
    pub lead_switch_policy: LeadSwitchPolicy,
    /// Optional yaw turn rate (rad/s); positive turns left (`+Y` CCW) -> Left lead bias.
    #[serde(default)]
    pub turn_rate_rad_s: f64,
    /// Hint whether the previous gait sample was airborne (allows clean mid-flight lead swap).
    #[serde(default)]
    pub in_suspension: bool,
    /// True for 4-hoof quadrupeds (`walk/trot/canter/gallop/bound`); false for bipeds (`walk/run`).
    #[serde(default = "default_true")]
    pub is_quadruped: bool,
    /// Explicitly reset clock history and foot locks (e.g. spawn / teleport).
    #[serde(default)]
    pub reset: bool,
}

impl Default for StrideStepInput {
    fn default() -> Self {
        Self {
            dt_s: 1.0 / 60.0,
            presentation_mode: PresentationMode::Treadmill,
            target_speed_mps: 0.0,
            actual_ground_distance_m: None,
            actor_world_pos_m: [0.0, 0.0, 0.0],
            actor_yaw_rad: 0.0,
            stride_length_m: 1.5,
            leg_length_m: 0.5,
            forced_gait: None,
            requested_lead: None,
            lead_switch_policy: LeadSwitchPolicy::OnSuspensionOrCycleWrap,
            turn_rate_rad_s: 0.0,
            in_suspension: false,
            is_quadruped: true,
            reset: false,
        }
    }
}

/// Deterministic output emitted by `StrideClock::step`.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct StrideStepOutput {
    pub unwrapped_cycle: f64,
    pub phase: f64,
    pub delta_phase: f64,
    pub step_distance_m: f64,
    /// Cumulative signed actor travel distance in meters (distinct from camera `distance_m`).
    pub travel_distance_m: f64,
    pub effective_speed_mps: f64,
    /// Synchronized ground belt velocity in `treadmill` mode (`-effective_speed_mps`); `0.0` otherwise.
    pub belt_velocity_mps: f64,
    /// Cumulative ground belt offset in meters in `treadmill` mode; `0.0` otherwise.
    pub belt_offset_m: f64,
    pub stride_frequency_hz: f64,
    pub froude_number: f64,
    pub active_gait: GaitKind,
    pub previous_gait: GaitKind,
    pub gait_blend: f64,
    pub active_lead: LeadSide,
    pub pending_lead: Option<LeadSide>,
    /// Smoothly blended lead factor: `0.0` = Right lead, `1.0` = Left lead.
    pub lead_blend: f64,
    /// Locomotion drive envelope in `[0.0, 1.0]`.
    pub drive: f64,
    pub settle_state: StopSettleState,
    /// Stopping settle factor in `[0.0, 1.0]` (`1.0` = fully settled standing with all feet loaded).
    pub settle_weight: f64,
    pub wrapped_cycle_boundary: bool,
    pub presentation_mode: PresentationMode,
}

/// Stateful deterministic stride clock with tick-rate invariant integration and foot locking.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct StrideClock {
    pub unwrapped_cycle: f64,
    pub travel_distance_m: f64,
    pub belt_offset_m: f64,
    pub effective_speed_mps: f64,
    pub active_gait: GaitKind,
    pub previous_gait: GaitKind,
    pub gait_blend: f64,
    pub active_lead: LeadSide,
    pub pending_lead: Option<LeadSide>,
    pub lead_blend: f64,
    pub settle_weight: f64,
    pub settle_state: StopSettleState,
    pub last_presentation_mode: PresentationMode,
    pub last_actor_pos_m: [f64; 3],
    pub has_actor_pos: bool,
    pub tuning: ClockTuning,
    pub transitions: FroudeTransitions,
    pub foot_locks: BTreeMap<String, FootLockAnchor>,
}

impl Default for StrideClock {
    fn default() -> Self {
        Self::new(ClockTuning::default(), FroudeTransitions::default(), LeadSide::Right)
    }
}

impl StrideClock {
    /// Construct a fresh deterministic stride clock settled at standing rest (`phase = 0.0`).
    pub fn new(tuning: ClockTuning, transitions: FroudeTransitions, initial_lead: LeadSide) -> Self {
        Self {
            unwrapped_cycle: 0.0,
            travel_distance_m: 0.0,
            belt_offset_m: 0.0,
            effective_speed_mps: 0.0,
            active_gait: GaitKind::Walk,
            previous_gait: GaitKind::Walk,
            gait_blend: 1.0,
            active_lead: initial_lead,
            pending_lead: None,
            lead_blend: initial_lead.blend_target(),
            settle_weight: 1.0,
            settle_state: StopSettleState::Stopped,
            last_presentation_mode: PresentationMode::Treadmill,
            last_actor_pos_m: [0.0, 0.0, 0.0],
            has_actor_pos: false,
            tuning,
            transitions,
            foot_locks: BTreeMap::new(),
        }
    }

    /// Clear accumulated motion history and release all stance foot locks.
    pub fn reset(&mut self, initial_cycle: f64, lead: LeadSide) {
        let cycle = if initial_cycle.is_finite() {
            initial_cycle
        } else {
            0.0
        };
        self.unwrapped_cycle = cycle;
        self.travel_distance_m = 0.0;
        self.belt_offset_m = 0.0;
        self.effective_speed_mps = 0.0;
        self.active_gait = GaitKind::Walk;
        self.previous_gait = GaitKind::Walk;
        self.gait_blend = 1.0;
        self.active_lead = lead;
        self.pending_lead = None;
        self.lead_blend = lead.blend_target();
        self.settle_weight = 1.0;
        self.settle_state = StopSettleState::Stopped;
        self.has_actor_pos = false;
        self.foot_locks.clear();
    }

    /// Advance the stride clock by one tick using exact exponential velocity integration
    /// (in `in_place` / `treadmill`) or real physics displacement (in `real_move`).
    pub fn step(&mut self, input: &StrideStepInput) -> Result<StrideStepOutput, MotionV2Error> {
        if !input.dt_s.is_finite() || input.dt_s < 0.0 {
            return Err(MotionV2Error::InvalidActivityRule {
                activity_id: "stride_clock".to_string(),
                reason: format!("dt_s must be finite and >= 0, got {}", input.dt_s),
            });
        }
        if !input.target_speed_mps.is_finite() {
            return Err(MotionV2Error::InvalidActivityRule {
                activity_id: "stride_clock".to_string(),
                reason: "target_speed_mps must be finite".to_string(),
            });
        }
        if !input.stride_length_m.is_finite() || input.stride_length_m <= 0.0 {
            return Err(MotionV2Error::InvalidActivityRule {
                activity_id: "stride_clock".to_string(),
                reason: format!(
                    "stride_length_m must be finite > 0, got {}",
                    input.stride_length_m
                ),
            });
        }
        if !input.leg_length_m.is_finite() || input.leg_length_m <= 0.0 {
            return Err(MotionV2Error::InvalidActivityRule {
                activity_id: "stride_clock".to_string(),
                reason: format!("leg_length_m must be finite > 0, got {}", input.leg_length_m),
            });
        }
        if !input.actor_world_pos_m.iter().all(|v| v.is_finite()) || !input.actor_yaw_rad.is_finite()
        {
            return Err(MotionV2Error::InvalidVector {
                field: "actorWorldPosM".to_string(),
            });
        }
        if let Some(d) = input.actual_ground_distance_m {
            if !d.is_finite() {
                return Err(MotionV2Error::InvalidActivityRule {
                    activity_id: "stride_clock".to_string(),
                    reason: "actual_ground_distance_m must be finite".to_string(),
                });
            }
        }

        if input.reset {
            self.reset(0.0, input.requested_lead.unwrap_or(self.active_lead));
        } else if input.presentation_mode != self.last_presentation_mode {
            // Mode switch drops stale world/belt locks cleanly while preserving phase continuity.
            self.foot_locks.clear();
            if input.presentation_mode != PresentationMode::Treadmill {
                self.belt_offset_m = 0.0;
            }
            self.has_actor_pos = false;
        }
        self.last_presentation_mode = input.presentation_mode;

        let dt = input.dt_s;
        let stop_eps = self.tuning.stop_speed_threshold_mps;

        // 1. Compute exact step displacement and smoothed velocity per presentation mode.
        // In InPlace/Treadmill, compute exact sub-step stop-threshold crossing `t_cross`
        // so acceleration, deceleration, and stopping settle are strictly invariant across
        // 30 / 60 / 120 Hz tick rates to floating-point precision.
        let mut settle_dt = dt;
        let mut crossed_stop_this_tick = false;
        let step_distance_m = match input.presentation_mode {
            PresentationMode::InPlace | PresentationMode::Treadmill => {
                let target = if input.target_speed_mps.abs() < stop_eps {
                    0.0
                } else {
                    input.target_speed_mps
                };
                if target == 0.0 && self.effective_speed_mps.abs() <= stop_eps {
                    self.effective_speed_mps = 0.0;
                    0.0
                } else if target == 0.0 && dt > 0.0 {
                    let tau = self.tuning.decel_tau_s;
                    let (next_v, full_ds) =
                        exact_exp_distance_integral(self.effective_speed_mps, 0.0, dt, tau);
                    if next_v.abs() < stop_eps {
                        // Analytical instant inside (0, dt] when |v(t)| hits stop_eps.
                        let t_cross = if tau > 1e-9 {
                            (tau * (self.effective_speed_mps.abs() / stop_eps).ln()).clamp(0.0, dt)
                        } else {
                            0.0
                        };
                        let v_cross = self.effective_speed_mps.signum() * stop_eps;
                        let ds_before_stop = (self.effective_speed_mps - v_cross) * tau;
                        self.effective_speed_mps = 0.0;
                        settle_dt = (dt - t_cross).max(0.0);
                        crossed_stop_this_tick = true;
                        ds_before_stop
                    } else {
                        self.effective_speed_mps = next_v;
                        full_ds
                    }
                } else {
                    let accelerating = target.abs() >= self.effective_speed_mps.abs()
                        && self.effective_speed_mps * target >= 0.0
                        && target.abs() > 0.0;
                    let tau = if accelerating {
                        self.tuning.accel_tau_s
                    } else {
                        self.tuning.decel_tau_s
                    };
                    let (next_v, ds) =
                        exact_exp_distance_integral(self.effective_speed_mps, target, dt, tau);
                    self.effective_speed_mps = next_v;
                    ds
                }
            }
            PresentationMode::RealMove => {
                let raw_ds = if let Some(explicit_d) = input.actual_ground_distance_m {
                    explicit_d
                } else if self.has_actor_pos {
                    let dx = input.actor_world_pos_m[0] - self.last_actor_pos_m[0];
                    let dy = input.actor_world_pos_m[1] - self.last_actor_pos_m[1];
                    let dz = input.actor_world_pos_m[2] - self.last_actor_pos_m[2];
                    let dist_3d = (dx * dx + dy * dy + dz * dz).sqrt();
                    let jump_limit = (2.0 * input.stride_length_m).max(4.0);
                    if dist_3d > jump_limit {
                        self.foot_locks.clear();
                        0.0
                    } else {
                        let fwd_x = input.actor_yaw_rad.sin();
                        let fwd_z = input.actor_yaw_rad.cos();
                        let sign = if dx * fwd_x + dz * fwd_z < -1e-9 {
                            -1.0
                        } else {
                            1.0
                        };
                        sign * dist_3d
                    }
                } else {
                    0.0
                };
                self.last_actor_pos_m = input.actor_world_pos_m;
                self.has_actor_pos = true;

                let measured_speed = if dt > 1e-9 {
                    raw_ds / dt
                } else {
                    input.target_speed_mps
                };
                let tau = if measured_speed.abs() >= self.effective_speed_mps.abs() {
                    self.tuning.accel_tau_s * 0.5
                } else {
                    self.tuning.decel_tau_s
                };
                if dt > 0.0 {
                    self.effective_speed_mps =
                        exact_exp_approach(self.effective_speed_mps, measured_speed, dt, tau);
                } else {
                    self.effective_speed_mps = measured_speed;
                }
                raw_ds
            }
        };

        // 2. Stopping settle state machine (tick-rate invariant exact exponential).
        let actively_commanded = match input.presentation_mode {
            PresentationMode::RealMove => {
                step_distance_m.abs() > 1e-7
                    || (self.effective_speed_mps.abs() >= stop_eps
                        && input.actual_ground_distance_m.map_or(true, |d| d.abs() > 1e-7))
            }
            PresentationMode::InPlace | PresentationMode::Treadmill => {
                !crossed_stop_this_tick
                    && (input.target_speed_mps.abs() >= stop_eps
                        || self.effective_speed_mps.abs() >= stop_eps)
            }
        };

        if actively_commanded {
            self.settle_state = StopSettleState::Moving;
            self.settle_weight =
                exact_exp_approach(self.settle_weight, 0.0, dt, self.tuning.settle_tau_s);
            if self.settle_weight < 1e-9 {
                self.settle_weight = 0.0;
            }
        } else {
            if crossed_stop_this_tick {
                let pre_dt = (dt - settle_dt).max(0.0);
                self.settle_weight =
                    exact_exp_approach(self.settle_weight, 0.0, pre_dt, self.tuning.settle_tau_s);
            }
            self.settle_weight =
                exact_exp_approach(self.settle_weight, 1.0, settle_dt, self.tuning.settle_tau_s);
            if self.settle_weight >= 0.995 || (dt == 0.0 && self.effective_speed_mps.abs() < stop_eps)
            {
                self.settle_weight = 1.0;
                self.effective_speed_mps = 0.0;
                self.settle_state = StopSettleState::Stopped;
            } else {
                self.settle_state = StopSettleState::StoppingSettle;
            }
        }

        // 3. Advance unwrapped cycle strictly by ground travel distance / stride_length_m.
        let prev_floor = self.unwrapped_cycle.floor();
        let delta_phase = stride_increment(step_distance_m, input.stride_length_m, true)?;
        self.unwrapped_cycle += delta_phase;
        if !self.unwrapped_cycle.is_finite() {
            return Err(MotionV2Error::InvalidActivityRule {
                activity_id: "stride_clock".to_string(),
                reason: "stride cycle overflow".to_string(),
            });
        }
        let next_floor = self.unwrapped_cycle.floor();
        let wrapped_cycle_boundary =
            delta_phase.abs() > 0.0 && (next_floor - prev_floor).abs() >= 1.0;

        let phase = normalize_phase(self.unwrapped_cycle);
        self.travel_distance_m += step_distance_m;

        // 4. Presentation mode belt telemetry.
        let (belt_velocity_mps, belt_offset_m) = match input.presentation_mode {
            PresentationMode::Treadmill => {
                self.belt_offset_m -= step_distance_m;
                (-self.effective_speed_mps, self.belt_offset_m)
            }
            PresentationMode::InPlace | PresentationMode::RealMove => {
                self.belt_offset_m = 0.0;
                (0.0, 0.0)
            }
        };

        // 5. Froude number & hysteresis gait selection + smooth exponential blend.
        let speed_abs = self.effective_speed_mps.abs();
        let fr = froude_number(speed_abs, input.leg_length_m);
        let desired_gait = match input.forced_gait {
            Some(g) => g,
            None => select_gait_with_hysteresis(
                self.active_gait,
                fr,
                input.is_quadruped,
                &self.transitions,
            ),
        };
        if desired_gait != self.active_gait {
            self.previous_gait = self.active_gait;
            self.active_gait = desired_gait;
            self.gait_blend = if dt <= 0.0 || self.settle_state == StopSettleState::Stopped {
                1.0
            } else {
                0.0
            };
        }
        if self.gait_blend < 1.0 && dt > 0.0 {
            self.gait_blend =
                exact_exp_approach(self.gait_blend, 1.0, dt, self.tuning.gait_blend_tau_s);
            if self.gait_blend > 0.999 {
                self.gait_blend = 1.0;
            }
        }

        // 6. Left / Right leading-leg switching (explicit or turn-driven).
        let target_lead = if let Some(req) = input.requested_lead {
            Some(req)
        } else if input.turn_rate_rad_s > 0.25 {
            Some(LeadSide::Left)
        } else if input.turn_rate_rad_s < -0.25 {
            Some(LeadSide::Right)
        } else {
            None
        };

        if let Some(desired) = target_lead {
            if desired != self.active_lead {
                let can_commit_now = input.lead_switch_policy == LeadSwitchPolicy::Immediate
                    || self.settle_state == StopSettleState::Stopped
                    || input.in_suspension
                    || wrapped_cycle_boundary;
                if can_commit_now {
                    self.active_lead = desired;
                    self.pending_lead = None;
                } else {
                    self.pending_lead = Some(desired);
                }
            } else {
                self.pending_lead = None;
            }
        } else if let Some(pending) = self.pending_lead {
            if input.in_suspension
                || wrapped_cycle_boundary
                || self.settle_state == StopSettleState::Stopped
            {
                self.active_lead = pending;
                self.pending_lead = None;
            }
        }

        let lead_target = self.active_lead.blend_target();
        if dt > 0.0 && input.lead_switch_policy != LeadSwitchPolicy::Immediate {
            self.lead_blend =
                exact_exp_approach(self.lead_blend, lead_target, dt, self.tuning.lead_blend_tau_s);
        } else {
            self.lead_blend = lead_target;
        }
        if (self.lead_blend - lead_target).abs() < 1e-4 {
            self.lead_blend = lead_target;
        }

        // 7. Compute smooth locomotion drive envelope (0 at settled rest, 1 at cruise).
        let stride_frequency_hz = speed_abs / input.stride_length_m;
        let raw_drive = smoothstep(stride_frequency_hz / 0.6);
        let drive = (raw_drive * (1.0 - self.settle_weight)).clamp(0.0, 1.0);

        Ok(StrideStepOutput {
            unwrapped_cycle: self.unwrapped_cycle,
            phase,
            delta_phase,
            step_distance_m,
            travel_distance_m: self.travel_distance_m,
            effective_speed_mps: self.effective_speed_mps,
            belt_velocity_mps,
            belt_offset_m,
            stride_frequency_hz,
            froude_number: fr,
            active_gait: self.active_gait,
            previous_gait: self.previous_gait,
            gait_blend: self.gait_blend,
            active_lead: self.active_lead,
            pending_lead: self.pending_lead,
            lead_blend: self.lead_blend,
            drive,
            settle_state: self.settle_state,
            settle_weight: self.settle_weight,
            wrapped_cycle_boundary,
            presentation_mode: input.presentation_mode,
        })
    }

    /// Update world-space stance lock for a single foot (Plan section 6.3).
    ///
    /// - In `RealMove`: locks `P_world_touchdown` at stance entry and returns the exact
    ///   actor-local inverse transform `T_actor(t)^(-1) * P_world_touchdown` so world foot
    ///   slip stays `0.0 m` (`<= 2 mm` requirement).
    /// - In `Treadmill`: tracks the foot along the moving belt at exact `belt_offset_m` delta.
    /// - In `InPlace`: returns the nominal kinematic local foot position without world drift.
    pub fn update_foot_lock(
        &mut self,
        contact_id: &str,
        stance: bool,
        nominal_local_m: [f64; 3],
        actor_world_pos_m: [f64; 3],
        actor_yaw_rad: f64,
        presentation_mode: PresentationMode,
        max_reach_span_m: f64,
    ) -> ([f64; 3], [f64; 3], f64) {
        let nominal_world = local_to_world_point(nominal_local_m, actor_world_pos_m, actor_yaw_rad);
        if !stance {
            if let Some(anchor) = self.foot_locks.get_mut(contact_id) {
                anchor.locked = false;
                anchor.last_local_target_m = nominal_local_m;
                anchor.stance_slip_m = 0.0;
            }
            return (nominal_world, nominal_local_m, 0.0);
        }

        match presentation_mode {
            PresentationMode::InPlace => {
                self.foot_locks.insert(
                    contact_id.to_string(),
                    FootLockAnchor {
                        contact_id: contact_id.to_string(),
                        locked: true,
                        touchdown_world_m: nominal_world,
                        touchdown_actor_pos_m: actor_world_pos_m,
                        touchdown_belt_offset_m: self.belt_offset_m,
                        last_local_target_m: nominal_local_m,
                        stance_slip_m: 0.0,
                    },
                );
                (nominal_world, nominal_local_m, 0.0)
            }
            PresentationMode::Treadmill => {
                let entry = self
                    .foot_locks
                    .entry(contact_id.to_string())
                    .or_insert_with(|| FootLockAnchor {
                        contact_id: contact_id.to_string(),
                        locked: false,
                        touchdown_world_m: nominal_world,
                        touchdown_actor_pos_m: actor_world_pos_m,
                        touchdown_belt_offset_m: self.belt_offset_m,
                        last_local_target_m: nominal_local_m,
                        stance_slip_m: 0.0,
                    });
                let belt_delta = self.belt_offset_m - entry.touchdown_belt_offset_m;
                if !entry.locked || belt_delta.abs() > max_reach_span_m.max(0.5) {
                    entry.locked = true;
                    entry.touchdown_world_m = nominal_world;
                    entry.touchdown_actor_pos_m = actor_world_pos_m;
                    entry.touchdown_belt_offset_m = self.belt_offset_m;
                    entry.last_local_target_m = nominal_local_m;
                    entry.stance_slip_m = 0.0;
                    (nominal_world, nominal_local_m, 0.0)
                } else {
                    let locked_local = [
                        entry.touchdown_world_m[0],
                        nominal_local_m[1],
                        entry.touchdown_world_m[2] + belt_delta,
                    ];
                    let locked_world =
                        local_to_world_point(locked_local, actor_world_pos_m, actor_yaw_rad);
                    entry.last_local_target_m = locked_local;
                    entry.stance_slip_m = 0.0;
                    (locked_world, locked_local, 0.0)
                }
            }
            PresentationMode::RealMove => {
                let entry = self
                    .foot_locks
                    .entry(contact_id.to_string())
                    .or_insert_with(|| FootLockAnchor {
                        contact_id: contact_id.to_string(),
                        locked: false,
                        touchdown_world_m: nominal_world,
                        touchdown_actor_pos_m: actor_world_pos_m,
                        touchdown_belt_offset_m: 0.0,
                        last_local_target_m: nominal_local_m,
                        stance_slip_m: 0.0,
                    });
                let actor_travel = vec3_dist(actor_world_pos_m, entry.touchdown_actor_pos_m);
                if !entry.locked || actor_travel > max_reach_span_m.max(0.5) {
                    entry.locked = true;
                    entry.touchdown_world_m = nominal_world;
                    entry.touchdown_actor_pos_m = actor_world_pos_m;
                    entry.touchdown_belt_offset_m = 0.0;
                    entry.last_local_target_m = nominal_local_m;
                    entry.stance_slip_m = 0.0;
                    (nominal_world, nominal_local_m, 0.0)
                } else {
                    let locked_world = entry.touchdown_world_m;
                    let locked_local =
                        world_to_local_point(locked_world, actor_world_pos_m, actor_yaw_rad);
                    let reprojected =
                        local_to_world_point(locked_local, actor_world_pos_m, actor_yaw_rad);
                    let slip = vec3_dist(reprojected, locked_world);
                    entry.last_local_target_m = locked_local;
                    entry.stance_slip_m = slip;
                    (locked_world, locked_local, slip)
                }
            }
        }
    }
}

/// Pure distance-to-phase increment (`delta_phase = distance_m / stride_length_m`).
pub fn stride_increment(
    distance_m: f64,
    stride_length_m: f64,
    moving: bool,
) -> Result<f64, MotionV2Error> {
    if !distance_m.is_finite() || !stride_length_m.is_finite() || stride_length_m <= 0.0 {
        return Err(MotionV2Error::InvalidActivityRule {
            activity_id: "stride_increment".to_string(),
            reason: "expected finite travel distance and positive stride_length_m".to_string(),
        });
    }
    let inc = if moving {
        distance_m / stride_length_m
    } else {
        0.0
    };
    if !inc.is_finite() {
        return Err(MotionV2Error::InvalidActivityRule {
            activity_id: "stride_increment".to_string(),
            reason: "stride increment overflow".to_string(),
        });
    }
    Ok(inc)
}

/// Pure distance-driven cycle advance returning `(next_unwrapped_cycle, normalized_phase)`.
pub fn advance_stride_distance(
    cycle: f64,
    distance_m: f64,
    stride_length_m: f64,
    moving: bool,
) -> Result<(f64, f64), MotionV2Error> {
    if !cycle.is_finite() {
        return Err(MotionV2Error::InvalidActivityRule {
            activity_id: "advance_stride".to_string(),
            reason: "previous cycle must be finite".to_string(),
        });
    }
    let next = cycle + stride_increment(distance_m, stride_length_m, moving)?;
    if !next.is_finite() {
        return Err(MotionV2Error::InvalidActivityRule {
            activity_id: "advance_stride".to_string(),
            reason: "stride cycle overflow".to_string(),
        });
    }
    Ok((next, normalize_phase(next)))
}

/// Wrap any finite unwrapped cycle into `[0.0, 1.0)` with boundary snapping for 30/60/120 Hz parity.
pub fn normalize_phase(unwrapped_cycle: f64) -> f64 {
    let mut phase = unwrapped_cycle - unwrapped_cycle.floor();
    if phase.min(1.0 - phase) < PHASE_WRAP_SNAP_EPS {
        phase = 0.0;
    }
    phase
}

/// Dimensionless Froude number `Fr = v^2 / (g * L_leg)` (Plan section 6.2).
pub fn froude_number(speed_mps: f64, leg_length_m: f64) -> f64 {
    if !speed_mps.is_finite() || !leg_length_m.is_finite() || leg_length_m <= 0.0 {
        return 0.0;
    }
    (speed_mps * speed_mps) / (GRAVITY_MPS2 * leg_length_m)
}

/// Select locomotion gait using hysteresis bands on Froude number `Fr`.
pub fn select_gait_with_hysteresis(
    current: GaitKind,
    froude: f64,
    is_quadruped: bool,
    t: &FroudeTransitions,
) -> GaitKind {
    if !is_quadruped {
        return match current {
            GaitKind::Run | GaitKind::Trot | GaitKind::Canter | GaitKind::Gallop | GaitKind::Bound => {
                if froude < t.trot_to_walk_down {
                    GaitKind::Walk
                } else {
                    GaitKind::Run
                }
            }
            GaitKind::Walk => {
                if froude >= t.walk_to_trot_up {
                    GaitKind::Run
                } else {
                    GaitKind::Walk
                }
            }
        };
    }

    match current {
        GaitKind::Walk => {
            if froude >= t.canter_to_gallop_up {
                GaitKind::Gallop
            } else if froude >= t.trot_to_canter_up {
                GaitKind::Canter
            } else if froude >= t.walk_to_trot_up {
                GaitKind::Trot
            } else {
                GaitKind::Walk
            }
        }
        GaitKind::Trot => {
            if froude >= t.canter_to_gallop_up {
                GaitKind::Gallop
            } else if froude >= t.trot_to_canter_up {
                GaitKind::Canter
            } else if froude < t.trot_to_walk_down {
                GaitKind::Walk
            } else {
                GaitKind::Trot
            }
        }
        GaitKind::Canter => {
            if froude >= t.canter_to_gallop_up {
                GaitKind::Gallop
            } else if froude < t.trot_to_walk_down {
                GaitKind::Walk
            } else if froude < t.canter_to_trot_down {
                GaitKind::Trot
            } else {
                GaitKind::Canter
            }
        }
        GaitKind::Gallop | GaitKind::Bound | GaitKind::Run => {
            if froude < t.trot_to_walk_down {
                GaitKind::Walk
            } else if froude < t.canter_to_trot_down {
                GaitKind::Trot
            } else if froude < t.gallop_to_canter_down {
                GaitKind::Canter
            } else {
                GaitKind::Gallop
            }
        }
    }
}

/// Exact analytical exponential approach `x(t+dt) = target + (x - target) * exp(-dt / tau)`.
/// Mathematically invariant to tick-rate subdivision (30 / 60 / 120 Hz).
pub fn exact_exp_approach(current: f64, target: f64, dt_s: f64, tau_s: f64) -> f64 {
    if dt_s <= 0.0 {
        return current;
    }
    if tau_s <= 1e-9 {
        return target;
    }
    let decay = (-dt_s / tau_s).exp();
    target + (current - target) * decay
}

/// Exact analytical velocity update and distance integral over `[0, dt_s]` for
/// `v(u) = v_target + (v0 - v_target) * exp(-u / tau_s)`.
///
/// Returns `(v_next, delta_distance_m)`. Composes identically across arbitrary tick rates
/// (30 / 60 / 120 Hz) to floating-point precision.
pub fn exact_exp_distance_integral(v0: f64, v_target: f64, dt_s: f64, tau_s: f64) -> (f64, f64) {
    if dt_s <= 0.0 {
        return (v0, 0.0);
    }
    if tau_s <= 1e-9 {
        return (v_target, v_target * dt_s);
    }
    let decay = (-dt_s / tau_s).exp();
    let v_next = v_target + (v0 - v_target) * decay;
    let delta_s = v_target * dt_s + (v0 - v_target) * tau_s * (1.0 - decay);
    (v_next, delta_s)
}

/// Transform a point from actor-local space to world space (`+Y` up, `+Z` forward at yaw 0).
pub fn local_to_world_point(
    local_m: [f64; 3],
    actor_pos_m: [f64; 3],
    actor_yaw_rad: f64,
) -> [f64; 3] {
    let (s, c) = actor_yaw_rad.sin_cos();
    let wx = actor_pos_m[0] + local_m[0] * c + local_m[2] * s;
    let wy = actor_pos_m[1] + local_m[1];
    let wz = actor_pos_m[2] - local_m[0] * s + local_m[2] * c;
    [wx, wy, wz]
}

/// Inverse rigid transform `T_actor^(-1) * P_world` mapping a world point into actor-local space.
pub fn world_to_local_point(
    world_m: [f64; 3],
    actor_pos_m: [f64; 3],
    actor_yaw_rad: f64,
) -> [f64; 3] {
    let dx = world_m[0] - actor_pos_m[0];
    let dy = world_m[1] - actor_pos_m[1];
    let dz = world_m[2] - actor_pos_m[2];
    let (s, c) = actor_yaw_rad.sin_cos();
    let lx = dx * c - dz * s;
    let ly = dy;
    let lz = dx * s + dz * c;
    [lx, ly, lz]
}

fn smoothstep(x: f64) -> f64 {
    let t = x.clamp(0.0, 1.0);
    t * t * (3.0 - 2.0 * t)
}

fn vec3_dist(a: [f64; 3], b: [f64; 3]) -> f64 {
    let dx = a[0] - b[0];
    let dy = a[1] - b[1];
    let dz = a[2] - b[2];
    (dx * dx + dy * dy + dz * dz).sqrt()
}

fn default_true() -> bool {
    true
}
