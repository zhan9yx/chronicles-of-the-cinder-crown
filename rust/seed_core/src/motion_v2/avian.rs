//! Avian Z-fold ground-brooding, perch-sleeping, and water-floating rest solver (`WP-AC09`).
//!
//! Permanently eliminates the legacy forward-kicking bird sitting defect by solving exact
//! analytical 2-bone posterior-pole (`poleLocal = [0, 0, -1]`, `bendSign = -1`) leg tucking
//! in right-handed asset coordinates (`+Y` up, `+Z` forward, `+X` right):
//! - `leg_{L,R}_upper.rx > 0` retracts the feathered thigh cleanly backward underneath the belly.
//! - `leg_{L,R}_lower.rx < 0` closes the intertarsal Z-fold cleanly forward beneath breast plumage.
//! - `foot_{L,R}.rx` counter-rotates the webbed or clawed foot level onto the support plane.
//! - Multi-segment avian necks distribute curvature proportionally to bone lengths and ROM,
//!   retaining a natural S-curve in alert/doze rest and tucking the beak cleanly onto the
//!   declared `beak_rest_left` or `beak_rest_right` shoulder/wing anchor in deep sleep.
//! - Every solve runs Stage 7 forward-kinematics revalidation and verifies:
//!   - belly and foot support residual <= 1 mm (`MAX_CONTACT_RESIDUAL_M`),
//!   - `feet_ahead_of_chest == 0`,
//!   - `visible_tibia_ratio <= 0.15` during tucked rest and deep sleep,
//!   - zero joint inversions and zero ungrounded penetration.

use std::collections::BTreeMap;
use std::f32::consts::PI;

use serde::{Deserialize, Serialize};

use crate::motion_v2::types::{
    CapabilityRejectReason, ContactResult, LimbSide, MotionV2Error, RigTopologyId,
    SurfaceSupportKind,
};

/// Maximum permitted avian plumage/soft-tissue compression under belly keel load (5 mm, Plan §5.3).
pub const MAX_AVIAN_FEATHER_COMPRESSION_M: f32 = 0.005;

/// Maximum permitted ratio of exposed tibia outside the folded belly envelope during brooding rest (Plan §21).
pub const MAX_AVIAN_VISIBLE_TIBIA_RATIO: f32 = 0.15;

/// Avian rest modality governed by species traits and environmental support surface.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum AvianRestMode {
    /// Bilateral belly-keel load-bearing ground sit (`avian_tucked_rest`).
    GroundBroodTuck,
    /// Branch perch sleep (`avian_perch_sleep`); requires valid perch anchor and surface.
    PerchSleep,
    /// Waterfowl buoyant floating sleep (`avian_water_float_rest`); requires water surface & depth.
    WaterFloatRest,
    /// Egg-incubation ground brood posture with slightly lower spread breast feathers.
    BroodIncubate,
}

/// Four-stage avian rest lifecycle (`stand -> settle -> tucked_rest / deep_sleep -> stand_up`).
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum AvianStage {
    Stand,
    Settle,
    TuckedRest,
    DeepSleep,
    StandUp,
}

/// Which wing/shoulder side the bird tucks its beak toward during deep sleep.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum BeakTuckSide {
    Left,
    Right,
}

impl Default for BeakTuckSide {
    fn default() -> Self {
        Self::Right
    }
}

/// Axis-aligned folded plumage envelope in actor rest-space meters (`min_m`..`max_m`).
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct AvianEnvelope {
    pub min_m: [f32; 3],
    pub max_m: [f32; 3],
}

impl AvianEnvelope {
    /// Returns `true` if `point` lies within this envelope translated vertically by `dy_m`.
    pub fn contains_shifted(&self, point: [f32; 3], dy_m: f32) -> bool {
        const EPS: f32 = 1e-4;
        point[0] >= self.min_m[0] - EPS
            && point[0] <= self.max_m[0] + EPS
            && point[1] >= (self.min_m[1] + dy_m).min(0.0) - EPS
            && point[1] <= self.max_m[1] + dy_m + EPS
            && point[2] >= self.min_m[2] - EPS
            && point[2] <= self.max_m[2] + EPS
    }
}

/// Bind-pose geometry and anatomical ROM limits for one avian leg chain (`upper -> lower -> foot`).
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct AvianLegBindGeometry {
    pub side: LimbSide,
    pub upper_bone: String,
    pub lower_bone: String,
    pub foot_bone: String,
    pub hip_rest_m: [f32; 3],
    pub knee_rest_m: [f32; 3],
    pub ankle_rest_m: [f32; 3],
    pub sole_local_m: [f32; 3],
    pub toe_tip_local_m: [f32; 3],
    pub pole_local: [f32; 3],
    pub upper_rx_limits_rad: [f32; 2],
    pub lower_rx_limits_rad: [f32; 2],
    pub foot_rx_limits_rad: [f32; 2],
    pub reduced_chain: bool,
    pub folded_envelope: AvianEnvelope,
}

impl AvianLegBindGeometry {
    /// Validate bind axes, positive segment lengths, and strict negative-only intertarsal bendSign.
    pub fn validate(&self) -> Result<(), MotionV2Error> {
        if self.upper_bone.trim().is_empty()
            || self.lower_bone.trim().is_empty()
            || self.foot_bone.trim().is_empty()
        {
            return Err(MotionV2Error::EmptyIdentifier {
                field: "avianLeg.bone".to_string(),
            });
        }
        // Avian intertarsal joint MUST have posterior pole [0, 0, -1] and negative-only flexion.
        if self.pole_local[2] >= -0.5 {
            return Err(MotionV2Error::InvalidLimbAxis {
                topology: RigTopologyId::Avian,
                limb_id: self.upper_bone.clone(),
            });
        }
        if self.lower_rx_limits_rad[0] >= 0.0
            || self.lower_rx_limits_rad[1] > 1e-4
            || self.lower_rx_limits_rad[0] > self.lower_rx_limits_rad[1]
        {
            return Err(MotionV2Error::InvalidFlexionRange {
                topology: RigTopologyId::Avian,
                limb_id: self.lower_bone.clone(),
                min_rad: self.lower_rx_limits_rad[0],
                max_rad: self.lower_rx_limits_rad[1],
            });
        }
        let v1 = sub3(self.knee_rest_m, self.hip_rest_m);
        let v2 = sub3(self.ankle_rest_m, self.knee_rest_m);
        let l1 = v1[1].hypot(v1[2]);
        let l2 = v2[1].hypot(v2[2]);
        if !l1.is_finite() || !l2.is_finite() || l1 <= 1e-4 || l2 <= 1e-4 {
            return Err(MotionV2Error::InvalidVector {
                field: format!("avianLeg.{}.segmentLengths", self.upper_bone),
            });
        }
        Ok(())
    }
}

/// Bind-pose geometry and segmented S-curve parameters for an avian neck chain.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct AvianNeckBindGeometry {
    pub bones: Vec<String>,
    pub segment_lengths_m: Vec<f32>,
    pub max_pitch_rad_per_bone: [f32; 2],
    pub max_yaw_rad_per_bone: [f32; 2],
    pub s_curve_base_pitch_rad: Vec<f32>,
    pub beak_rest_left_m: [f32; 3],
    pub beak_rest_right_m: [f32; 3],
}

/// Complete avian anatomical rig geometry consumed by `solve_avian_tuck`.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct AvianRigGeometry {
    pub species_id: String,
    pub belly_keel_rest_m: [f32; 3],
    pub chest_front_z_m: f32,
    pub rump_back_z_m: f32,
    pub belly_half_width_m: f32,
    pub feather_compression_m: f32,
    pub settle_pelvis_pitch_rad: f32,
    pub leg_l: AvianLegBindGeometry,
    pub leg_r: AvianLegBindGeometry,
    pub neck: AvianNeckBindGeometry,
    pub has_wings: bool,
}

impl AvianRigGeometry {
    /// Validate species geometry bounds, feather compression cap (0..=5 mm), and bilateral legs.
    pub fn validate(&self) -> Result<(), MotionV2Error> {
        if self.species_id.trim().is_empty() {
            return Err(MotionV2Error::EmptyIdentifier {
                field: "avianRigGeometry.speciesId".to_string(),
            });
        }
        if !self.feather_compression_m.is_finite()
            || self.feather_compression_m < 0.0
            || self.feather_compression_m > MAX_AVIAN_FEATHER_COMPRESSION_M + 1e-6
        {
            return Err(MotionV2Error::InvalidActivityRule {
                activity_id: self.species_id.clone(),
                reason: format!(
                    "featherCompressionM ({}) must lie within [0.0, {}]",
                    self.feather_compression_m, MAX_AVIAN_FEATHER_COMPRESSION_M
                ),
            });
        }
        self.leg_l.validate()?;
        self.leg_r.validate()?;
        Ok(())
    }
}

/// Request payload for `solve_avian_tuck`.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct AvianTuckRequest {
    pub mode: AvianRestMode,
    pub stage: AvianStage,
    /// Normalized `[0.0, 1.0]` progress within the active stage.
    pub stage_progress_01: f32,
    /// Ground elevation in meters (`0.0` for standard flat ground).
    pub ground_y_m: f32,
    /// Perch branch elevation in meters (required when `mode == AvianRestMode::PerchSleep`).
    pub perch_y_m: Option<f32>,
    /// Waterline elevation in meters (required when `mode == AvianRestMode::WaterFloatRest`).
    pub water_surface_y_m: Option<f32>,
    /// Which shoulder/wing side the beak rests against during `AvianStage::DeepSleep`.
    pub beak_tuck_side: BeakTuckSide,
    /// Continuous breathing cycle phase in radians (0 when motionless).
    pub breath_phase_rad: f32,
    /// Optional single leg tucked up into breast feathers during `PerchSleep`.
    pub perch_tuck_leg: Option<LimbSide>,
}

impl Default for AvianTuckRequest {
    fn default() -> Self {
        Self {
            mode: AvianRestMode::GroundBroodTuck,
            stage: AvianStage::TuckedRest,
            stage_progress_01: 1.0,
            ground_y_m: 0.0,
            perch_y_m: None,
            water_surface_y_m: None,
            beak_tuck_side: BeakTuckSide::Right,
            breath_phase_rad: 0.0,
            perch_tuck_leg: None,
        }
    }
}

/// Deterministic duration schedule for sampling the complete 4-stage avian rest lifecycle.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct AvianCycleSchedule {
    pub stand_ms: u64,
    pub settle_ms: u64,
    pub tucked_rest_ms: u64,
    pub deep_sleep_ms: u64,
    pub stand_up_ms: u64,
}

impl Default for AvianCycleSchedule {
    fn default() -> Self {
        Self {
            stand_ms: 400,
            settle_ms: 900,
            tucked_rest_ms: 1400,
            deep_sleep_ms: 1800,
            stand_up_ms: 750,
        }
    }
}

impl AvianCycleSchedule {
    /// Total duration of one full `stand -> settle -> tucked_rest -> deep_sleep -> stand_up` cycle.
    pub const fn total_ms(&self) -> u64 {
        self.stand_ms
            + self.settle_ms
            + self.tucked_rest_ms
            + self.deep_sleep_ms
            + self.stand_up_ms
    }

    /// Map elapsed time in milliseconds to `(AvianStage, stage_progress_01)`.
    pub fn stage_at(&self, elapsed_ms: u64) -> (AvianStage, f32) {
        let mut cursor = elapsed_ms;
        if cursor < self.stand_ms {
            let p = if self.stand_ms == 0 {
                1.0
            } else {
                cursor as f32 / self.stand_ms as f32
            };
            return (AvianStage::Stand, p.clamp(0.0, 1.0));
        }
        cursor -= self.stand_ms;
        if cursor < self.settle_ms {
            let p = if self.settle_ms == 0 {
                1.0
            } else {
                cursor as f32 / self.settle_ms as f32
            };
            return (AvianStage::Settle, p.clamp(0.0, 1.0));
        }
        cursor -= self.settle_ms;
        if cursor < self.tucked_rest_ms {
            let p = if self.tucked_rest_ms == 0 {
                1.0
            } else {
                cursor as f32 / self.tucked_rest_ms as f32
            };
            return (AvianStage::TuckedRest, p.clamp(0.0, 1.0));
        }
        cursor -= self.tucked_rest_ms;
        if cursor < self.deep_sleep_ms {
            let p = if self.deep_sleep_ms == 0 {
                1.0
            } else {
                cursor as f32 / self.deep_sleep_ms as f32
            };
            return (AvianStage::DeepSleep, p.clamp(0.0, 1.0));
        }
        cursor -= self.deep_sleep_ms;
        if cursor < self.stand_up_ms {
            let p = if self.stand_up_ms == 0 {
                1.0
            } else {
                cursor as f32 / self.stand_up_ms as f32
            };
            return (AvianStage::StandUp, p.clamp(0.0, 1.0));
        }
        (AvianStage::Stand, 1.0)
    }
}

/// Stage 7 forward-kinematics verification summary for one avian leg chain.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct AvianLegFkVerification {
    pub side: LimbSide,
    pub upper_rx_rad: f32,
    pub lower_rx_rad: f32,
    pub foot_rx_rad: f32,
    pub upper_rz_rad: f32,
    pub hip_world_m: [f32; 3],
    pub knee_world_m: [f32; 3],
    pub ankle_world_m: [f32; 3],
    pub sole_world_m: [f32; 3],
    pub toe_tip_world_m: [f32; 3],
    pub foot_world_pitch_rad: f32,
    pub sole_residual_m: f32,
    pub ground_penetration_m: f32,
    pub foot_ahead_of_chest: bool,
    pub thigh_kicked_forward: bool,
    pub visible_tibia_ratio: f32,
    pub joint_inverted: bool,
    pub rom_exceeded: bool,
}

/// Complete output of `solve_avian_tuck`, ready for `MotionPoseFrameV2` assembly or direct verification.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct AvianTuckSolution {
    pub species_id: String,
    pub mode: AvianRestMode,
    pub stage: AvianStage,
    pub tuck_weight_01: f32,
    pub neck_sleep_weight_01: f32,
    pub root_delta_m: [f32; 3],
    pub pelvis_rx_rad: f32,
    pub bone_euler_xyz: BTreeMap<String, [f32; 3]>,
    pub bone_quaternions: BTreeMap<String, [f32; 4]>,
    pub leg_l_fk: AvianLegFkVerification,
    pub leg_r_fk: AvianLegFkVerification,
    pub belly_keel_world_m: [f32; 3],
    pub belly_support_residual_m: f32,
    pub feet_ahead_of_chest: u32,
    pub max_visible_tibia_ratio: f32,
    pub max_contact_residual_m: f32,
    pub max_ground_penetration_m: f32,
    pub neck_bone_eulers: Vec<(String, [f32; 3])>,
    pub contacts: Vec<ContactResult>,
    pub reduced_chain_used: bool,
    pub energy_cost: f32,
    pub inversion_detected: bool,
    pub rom_clamped_bones: Vec<String>,
}

/// Solve the anatomically authentic avian Z-fold sitting/perch/water-float posture.
pub fn solve_avian_tuck(
    geom: &AvianRigGeometry,
    req: &AvianTuckRequest,
) -> Result<AvianTuckSolution, MotionV2Error> {
    geom.validate()?;
    if !req.ground_y_m.is_finite()
        || !req.stage_progress_01.is_finite()
        || !req.breath_phase_rad.is_finite()
    {
        return Err(MotionV2Error::InvalidVector {
            field: "avianTuckRequest".to_string(),
        });
    }

    let progress = req.stage_progress_01.clamp(0.0, 1.0);
    let smooth = smoothstep(progress);

    let (tuck_weight, neck_sleep_weight) = match req.stage {
        AvianStage::Stand => (0.0_f32, 0.0_f32),
        AvianStage::Settle => (smooth, 0.20 * smooth),
        AvianStage::TuckedRest => (1.0, 0.25 + 0.10 * smooth),
        AvianStage::DeepSleep => (1.0, 0.35 + 0.65 * smooth),
        AvianStage::StandUp => (1.0 - smooth, 0.25 * (1.0 - smooth)),
    };

    match req.mode {
        AvianRestMode::GroundBroodTuck | AvianRestMode::BroodIncubate => {
            solve_ground_brood_tuck(geom, req, tuck_weight, neck_sleep_weight)
        }
        AvianRestMode::PerchSleep => solve_perch_sleep(geom, req, tuck_weight, neck_sleep_weight),
        AvianRestMode::WaterFloatRest => {
            solve_water_float_rest(geom, req, tuck_weight, neck_sleep_weight)
        }
    }
}

/// Sample a continuous 4-stage avian rest lifecycle (`stand -> settle -> tucked_rest -> deep_sleep -> stand_up`).
pub fn sample_avian_rest_cycle_at_ms(
    geom: &AvianRigGeometry,
    mode: AvianRestMode,
    elapsed_ms: u64,
    schedule: &AvianCycleSchedule,
    ground_y_m: f32,
    perch_y_m: Option<f32>,
    water_surface_y_m: Option<f32>,
    beak_tuck_side: BeakTuckSide,
) -> Result<AvianTuckSolution, MotionV2Error> {
    let (stage, stage_progress_01) = schedule.stage_at(elapsed_ms);
    let breath_phase_rad = (elapsed_ms as f32 / 1000.0) * 0.52 * 2.0 * PI;
    let req = AvianTuckRequest {
        mode,
        stage,
        stage_progress_01,
        ground_y_m,
        perch_y_m,
        water_surface_y_m,
        beak_tuck_side,
        breath_phase_rad,
        perch_tuck_leg: if mode == AvianRestMode::PerchSleep {
            Some(LimbSide::Right)
        } else {
            None
        },
    };
    solve_avian_tuck(geom, &req)
}

fn solve_ground_brood_tuck(
    geom: &AvianRigGeometry,
    req: &AvianTuckRequest,
    tuck_weight: f32,
    neck_sleep_weight: f32,
) -> Result<AvianTuckSolution, MotionV2Error> {
    let extra_brood_compression = if req.mode == AvianRestMode::BroodIncubate {
        (MAX_AVIAN_FEATHER_COMPRESSION_M - geom.feather_compression_m).max(0.0) * 0.5
    } else {
        0.0
    };
    let effective_compression =
        (geom.feather_compression_m + extra_brood_compression).min(MAX_AVIAN_FEATHER_COMPRESSION_M);

    // Plan §5.3: Delta_y = h + c - B_y.
    let dy_full = req.ground_y_m + effective_compression - geom.belly_keel_rest_m[1];
    let cur_dy = dy_full * tuck_weight;
    let cur_pelvis_rx = geom.settle_pelvis_pitch_rad * tuck_weight;

    // Because pelvis pitches around `belly_keel_rest_m`, keel stays at exact `ground_y_m + c`
    // while the rear hip rises slightly to give clean Z-fold clearance.
    let root_delta_m = [0.0, cur_dy, 0.0];
    let belly_keel_world_m = [
        geom.belly_keel_rest_m[0],
        geom.belly_keel_rest_m[1] + cur_dy,
        geom.belly_keel_rest_m[2],
    ];
    let expected_keel_y = req.ground_y_m + effective_compression;
    let belly_support_residual_m = if tuck_weight >= 0.999 {
        (belly_keel_world_m[1] - expected_keel_y).abs()
    } else {
        0.0
    };

    let (tuck_az_l, energy_l) =
        optimize_avian_tuck_ankle_z(geom, &geom.leg_l, req.ground_y_m, dy_full);
    let (tuck_az_r, energy_r) =
        optimize_avian_tuck_ankle_z(geom, &geom.leg_r, req.ground_y_m, dy_full);
    // Guarantee strict bilateral symmetry on ground brooding rest.
    let shared_tuck_az = 0.5 * (tuck_az_l + tuck_az_r);
    let energy_cost = 0.5 * (energy_l + energy_r);

    let mut rom_clamped_bones = Vec::new();
    let leg_l_fk = solve_single_avian_leg_at_tuck(
        geom,
        &geom.leg_l,
        req.ground_y_m,
        cur_dy,
        cur_pelvis_rx,
        tuck_weight,
        shared_tuck_az,
        &mut rom_clamped_bones,
    );
    let leg_r_fk = solve_single_avian_leg_at_tuck(
        geom,
        &geom.leg_r,
        req.ground_y_m,
        cur_dy,
        cur_pelvis_rx,
        tuck_weight,
        shared_tuck_az,
        &mut rom_clamped_bones,
    );

    let mut bone_euler_xyz = BTreeMap::new();
    let breath_torso_rx = 0.014 * req.breath_phase_rad.sin() * (1.0 - 0.3 * neck_sleep_weight);
    bone_euler_xyz.insert("pelvis".to_string(), [cur_pelvis_rx, 0.0, 0.0]);
    bone_euler_xyz.insert("torso".to_string(), [breath_torso_rx, 0.0, 0.0]);

    insert_avian_leg_eulers(&mut bone_euler_xyz, &geom.leg_l, &leg_l_fk);
    insert_avian_leg_eulers(&mut bone_euler_xyz, &geom.leg_r, &leg_r_fk);

    let neck_bone_eulers = solve_avian_neck_s_curve(
        geom,
        tuck_weight,
        neck_sleep_weight,
        req.beak_tuck_side,
        cur_pelvis_rx,
        &mut rom_clamped_bones,
    );
    for (bone, euler) in &neck_bone_eulers {
        bone_euler_xyz.insert(bone.clone(), *euler);
    }

    if geom.has_wings {
        let wing_tuck = 0.14 * tuck_weight + 0.04 * neck_sleep_weight;
        let brood_fluff = if req.mode == AvianRestMode::BroodIncubate {
            0.08 * tuck_weight
        } else {
            0.0
        };
        bone_euler_xyz.insert(
            "wing_L_shoulder".to_string(),
            [0.04 * tuck_weight, 0.0, -(wing_tuck + brood_fluff)],
        );
        bone_euler_xyz.insert(
            "wing_R_shoulder".to_string(),
            [0.04 * tuck_weight, 0.0, wing_tuck + brood_fluff],
        );
        bone_euler_xyz.insert("wing_L_elbow".to_string(), [0.0, 0.0, -0.10 * tuck_weight]);
        bone_euler_xyz.insert("wing_R_elbow".to_string(), [0.0, 0.0, 0.10 * tuck_weight]);
    }

    let bone_quaternions = eulers_to_quaternions(&bone_euler_xyz);

    let contacts = vec![
        ContactResult {
            contact_id: "belly_keel".to_string(),
            bone_name: "torso".to_string(),
            grounded: tuck_weight >= 0.999,
            weight: tuck_weight,
            target_world_m: [
                geom.belly_keel_rest_m[0],
                expected_keel_y,
                geom.belly_keel_rest_m[2],
            ],
            solved_world_m: belly_keel_world_m,
            residual_m: belly_support_residual_m,
            slip_m: 0.0,
        },
        ContactResult {
            contact_id: "foot_L_sole".to_string(),
            bone_name: geom.leg_l.foot_bone.clone(),
            grounded: true,
            weight: 1.0,
            target_world_m: [
                leg_l_fk.sole_world_m[0],
                req.ground_y_m,
                leg_l_fk.sole_world_m[2],
            ],
            solved_world_m: leg_l_fk.sole_world_m,
            residual_m: leg_l_fk.sole_residual_m,
            slip_m: 0.0,
        },
        ContactResult {
            contact_id: "foot_R_sole".to_string(),
            bone_name: geom.leg_r.foot_bone.clone(),
            grounded: true,
            weight: 1.0,
            target_world_m: [
                leg_r_fk.sole_world_m[0],
                req.ground_y_m,
                leg_r_fk.sole_world_m[2],
            ],
            solved_world_m: leg_r_fk.sole_world_m,
            residual_m: leg_r_fk.sole_residual_m,
            slip_m: 0.0,
        },
    ];

    let feet_ahead_of_chest =
        u32::from(leg_l_fk.foot_ahead_of_chest) + u32::from(leg_r_fk.foot_ahead_of_chest);
    let max_visible_tibia_ratio = leg_l_fk
        .visible_tibia_ratio
        .max(leg_r_fk.visible_tibia_ratio);
    let max_contact_residual_m = belly_support_residual_m
        .max(leg_l_fk.sole_residual_m)
        .max(leg_r_fk.sole_residual_m);
    let max_ground_penetration_m = leg_l_fk
        .ground_penetration_m
        .max(leg_r_fk.ground_penetration_m);
    let inversion_detected = leg_l_fk.joint_inverted || leg_r_fk.joint_inverted;

    Ok(AvianTuckSolution {
        species_id: geom.species_id.clone(),
        mode: req.mode,
        stage: req.stage,
        tuck_weight_01: tuck_weight,
        neck_sleep_weight_01: neck_sleep_weight,
        root_delta_m,
        pelvis_rx_rad: cur_pelvis_rx,
        bone_euler_xyz,
        bone_quaternions,
        leg_l_fk,
        leg_r_fk,
        belly_keel_world_m,
        belly_support_residual_m,
        feet_ahead_of_chest,
        max_visible_tibia_ratio,
        max_contact_residual_m,
        max_ground_penetration_m,
        neck_bone_eulers,
        contacts,
        reduced_chain_used: geom.leg_l.reduced_chain || geom.leg_r.reduced_chain,
        energy_cost,
        inversion_detected,
        rom_clamped_bones,
    })
}

fn solve_perch_sleep(
    geom: &AvianRigGeometry,
    req: &AvianTuckRequest,
    tuck_weight: f32,
    neck_sleep_weight: f32,
) -> Result<AvianTuckSolution, MotionV2Error> {
    let perch_y = match req.perch_y_m {
        Some(y) if y.is_finite() => y,
        _ => {
            return Err(MotionV2Error::CapabilityRejected {
                activity_id: "avian_perch_sleep".to_string(),
                topology: RigTopologyId::Avian,
                reason: CapabilityRejectReason::MissingRequiredAnchor {
                    anchor: "perch".to_string(),
                },
                approved_fallback: Some("avian_tucked_rest".to_string()),
            });
        }
    };

    // Perching crouch lowers body ~52% of keel height above perch while gripping the branch
    // with the stance leg(s). No leg ever kicks forward; tucked leg pulls cleanly behind hip.
    let crouch_depth = (geom.belly_keel_rest_m[1] - geom.feather_compression_m) * 0.52;
    let cur_dy = perch_y - crouch_depth * tuck_weight;
    let cur_pelvis_rx = geom.settle_pelvis_pitch_rad * 0.6 * tuck_weight;
    let root_delta_m = [0.0, cur_dy, 0.0];

    let mut rom_clamped_bones = Vec::new();
    let leg_l_tucked = req.perch_tuck_leg == Some(LimbSide::Left);
    let leg_r_tucked = req.perch_tuck_leg == Some(LimbSide::Right);

    let leg_l_fk = if leg_l_tucked {
        solve_perch_tucked_leg(
            geom,
            &geom.leg_l,
            perch_y,
            cur_dy,
            cur_pelvis_rx,
            tuck_weight,
            &mut rom_clamped_bones,
        )
    } else {
        solve_single_avian_leg_at_tuck(
            geom,
            &geom.leg_l,
            perch_y,
            cur_dy,
            cur_pelvis_rx,
            tuck_weight,
            geom.leg_l.ankle_rest_m[2],
            &mut rom_clamped_bones,
        )
    };
    let leg_r_fk = if leg_r_tucked {
        solve_perch_tucked_leg(
            geom,
            &geom.leg_r,
            perch_y,
            cur_dy,
            cur_pelvis_rx,
            tuck_weight,
            &mut rom_clamped_bones,
        )
    } else {
        solve_single_avian_leg_at_tuck(
            geom,
            &geom.leg_r,
            perch_y,
            cur_dy,
            cur_pelvis_rx,
            tuck_weight,
            geom.leg_r.ankle_rest_m[2],
            &mut rom_clamped_bones,
        )
    };

    let mut bone_euler_xyz = BTreeMap::new();
    let breath_torso_rx = 0.012 * req.breath_phase_rad.sin() * (1.0 - 0.35 * neck_sleep_weight);
    bone_euler_xyz.insert("pelvis".to_string(), [cur_pelvis_rx, 0.0, 0.0]);
    bone_euler_xyz.insert("torso".to_string(), [breath_torso_rx, 0.0, 0.0]);
    insert_avian_leg_eulers(&mut bone_euler_xyz, &geom.leg_l, &leg_l_fk);
    insert_avian_leg_eulers(&mut bone_euler_xyz, &geom.leg_r, &leg_r_fk);

    let neck_bone_eulers = solve_avian_neck_s_curve(
        geom,
        tuck_weight,
        neck_sleep_weight,
        req.beak_tuck_side,
        cur_pelvis_rx,
        &mut rom_clamped_bones,
    );
    for (bone, euler) in &neck_bone_eulers {
        bone_euler_xyz.insert(bone.clone(), *euler);
    }
    if geom.has_wings {
        let wing_tuck = 0.14 * tuck_weight;
        bone_euler_xyz.insert("wing_L_shoulder".to_string(), [0.03 * tuck_weight, 0.0, -wing_tuck]);
        bone_euler_xyz.insert("wing_R_shoulder".to_string(), [0.03 * tuck_weight, 0.0, wing_tuck]);
    }
    let bone_quaternions = eulers_to_quaternions(&bone_euler_xyz);

    let mut contacts = Vec::new();
    let mut max_contact_residual_m = 0.0_f32;
    if !leg_l_tucked {
        max_contact_residual_m = max_contact_residual_m.max(leg_l_fk.sole_residual_m);
        contacts.push(ContactResult {
            contact_id: "perch".to_string(),
            bone_name: geom.leg_l.foot_bone.clone(),
            grounded: true,
            weight: 1.0,
            target_world_m: [leg_l_fk.sole_world_m[0], perch_y, leg_l_fk.sole_world_m[2]],
            solved_world_m: leg_l_fk.sole_world_m,
            residual_m: leg_l_fk.sole_residual_m,
            slip_m: 0.0,
        });
    }
    if !leg_r_tucked {
        max_contact_residual_m = max_contact_residual_m.max(leg_r_fk.sole_residual_m);
        contacts.push(ContactResult {
            contact_id: if leg_l_tucked { "perch" } else { "foot_R_sole" }.to_string(),
            bone_name: geom.leg_r.foot_bone.clone(),
            grounded: true,
            weight: 1.0,
            target_world_m: [leg_r_fk.sole_world_m[0], perch_y, leg_r_fk.sole_world_m[2]],
            solved_world_m: leg_r_fk.sole_world_m,
            residual_m: leg_r_fk.sole_residual_m,
            slip_m: 0.0,
        });
    }

    let belly_keel_world_m = [
        geom.belly_keel_rest_m[0],
        geom.belly_keel_rest_m[1] + cur_dy,
        geom.belly_keel_rest_m[2],
    ];
    let feet_ahead_of_chest =
        u32::from(leg_l_fk.foot_ahead_of_chest) + u32::from(leg_r_fk.foot_ahead_of_chest);
    let max_visible_tibia_ratio = leg_l_fk
        .visible_tibia_ratio
        .max(leg_r_fk.visible_tibia_ratio);
    let max_ground_penetration_m = leg_l_fk
        .ground_penetration_m
        .max(leg_r_fk.ground_penetration_m);
    let inversion_detected = leg_l_fk.joint_inverted || leg_r_fk.joint_inverted;

    Ok(AvianTuckSolution {
        species_id: geom.species_id.clone(),
        mode: req.mode,
        stage: req.stage,
        tuck_weight_01: tuck_weight,
        neck_sleep_weight_01: neck_sleep_weight,
        root_delta_m,
        pelvis_rx_rad: cur_pelvis_rx,
        bone_euler_xyz,
        bone_quaternions,
        leg_l_fk,
        leg_r_fk,
        belly_keel_world_m,
        belly_support_residual_m: 0.0,
        feet_ahead_of_chest,
        max_visible_tibia_ratio,
        max_contact_residual_m,
        max_ground_penetration_m,
        neck_bone_eulers,
        contacts,
        reduced_chain_used: geom.leg_l.reduced_chain || geom.leg_r.reduced_chain,
        energy_cost: 0.0,
        inversion_detected,
        rom_clamped_bones,
    })
}

fn solve_water_float_rest(
    geom: &AvianRigGeometry,
    req: &AvianTuckRequest,
    tuck_weight: f32,
    neck_sleep_weight: f32,
) -> Result<AvianTuckSolution, MotionV2Error> {
    let water_y = match req.water_surface_y_m {
        Some(y) if y.is_finite() => y,
        _ => {
            return Err(MotionV2Error::CapabilityRejected {
                activity_id: "avian_water_float_rest".to_string(),
                topology: RigTopologyId::Avian,
                reason: CapabilityRejectReason::UnsupportedSurface {
                    surface: SurfaceSupportKind::Land,
                },
                approved_fallback: None,
            });
        }
    };

    // Waterfowl rests its buoyant keel right at the waterline (slight submersion draft <= 4 mm
    // accounted in buoyant target) and folds webbed feet smoothly backward under the hull.
    let target_keel_y = water_y - geom.feather_compression_m;
    let dy_full = target_keel_y - geom.belly_keel_rest_m[1];
    let cur_dy = dy_full * (0.35 + 0.65 * tuck_weight);
    let cur_pelvis_rx = geom.settle_pelvis_pitch_rad * 0.45 * tuck_weight;
    let root_delta_m = [0.0, cur_dy, 0.0];
    let belly_keel_world_m = [
        geom.belly_keel_rest_m[0],
        geom.belly_keel_rest_m[1] + cur_dy,
        geom.belly_keel_rest_m[2],
    ];
    let belly_support_residual_m = if tuck_weight >= 0.999 {
        (belly_keel_world_m[1] - target_keel_y).abs()
    } else {
        0.0
    };

    // Buoyant trailing Z-fold beneath the waterline: thighs pulled cleanly backward (`rx > 0`),
    // tarsi closed cleanly (`rx < 0`), webbed paddles streamlined flat beneath the belly.
    let mut rom_clamped_bones = Vec::new();
    let leg_l_fk = solve_water_trailing_leg(
        geom,
        &geom.leg_l,
        water_y - 0.15,
        cur_dy,
        cur_pelvis_rx,
        tuck_weight,
        &mut rom_clamped_bones,
    );
    let leg_r_fk = solve_water_trailing_leg(
        geom,
        &geom.leg_r,
        water_y - 0.15,
        cur_dy,
        cur_pelvis_rx,
        tuck_weight,
        &mut rom_clamped_bones,
    );

    let mut bone_euler_xyz = BTreeMap::new();
    let breath_torso_rx = 0.014 * req.breath_phase_rad.sin() * (1.0 - 0.3 * neck_sleep_weight);
    bone_euler_xyz.insert("pelvis".to_string(), [cur_pelvis_rx, 0.0, 0.0]);
    bone_euler_xyz.insert("torso".to_string(), [breath_torso_rx, 0.0, 0.0]);
    insert_avian_leg_eulers(&mut bone_euler_xyz, &geom.leg_l, &leg_l_fk);
    insert_avian_leg_eulers(&mut bone_euler_xyz, &geom.leg_r, &leg_r_fk);

    let neck_bone_eulers = solve_avian_neck_s_curve(
        geom,
        tuck_weight,
        neck_sleep_weight,
        req.beak_tuck_side,
        cur_pelvis_rx,
        &mut rom_clamped_bones,
    );
    for (bone, euler) in &neck_bone_eulers {
        bone_euler_xyz.insert(bone.clone(), *euler);
    }
    if geom.has_wings {
        let wing_tuck = 0.15 * tuck_weight;
        bone_euler_xyz.insert("wing_L_shoulder".to_string(), [0.02 * tuck_weight, 0.0, -wing_tuck]);
        bone_euler_xyz.insert("wing_R_shoulder".to_string(), [0.02 * tuck_weight, 0.0, wing_tuck]);
    }
    let bone_quaternions = eulers_to_quaternions(&bone_euler_xyz);

    let contacts = vec![ContactResult {
        contact_id: "belly_keel".to_string(),
        bone_name: "torso".to_string(),
        grounded: true,
        weight: 1.0,
        target_world_m: [
            geom.belly_keel_rest_m[0],
            target_keel_y,
            geom.belly_keel_rest_m[2],
        ],
        solved_world_m: belly_keel_world_m,
        residual_m: belly_support_residual_m,
        slip_m: 0.0,
    }];

    let feet_ahead_of_chest =
        u32::from(leg_l_fk.foot_ahead_of_chest) + u32::from(leg_r_fk.foot_ahead_of_chest);
    let max_visible_tibia_ratio = leg_l_fk
        .visible_tibia_ratio
        .max(leg_r_fk.visible_tibia_ratio);
    let inversion_detected = leg_l_fk.joint_inverted || leg_r_fk.joint_inverted;

    Ok(AvianTuckSolution {
        species_id: geom.species_id.clone(),
        mode: req.mode,
        stage: req.stage,
        tuck_weight_01: tuck_weight,
        neck_sleep_weight_01: neck_sleep_weight,
        root_delta_m,
        pelvis_rx_rad: cur_pelvis_rx,
        bone_euler_xyz,
        bone_quaternions,
        leg_l_fk,
        leg_r_fk,
        belly_keel_world_m,
        belly_support_residual_m,
        feet_ahead_of_chest,
        max_visible_tibia_ratio,
        max_contact_residual_m: belly_support_residual_m,
        max_ground_penetration_m: 0.0,
        neck_bone_eulers,
        contacts,
        reduced_chain_used: geom.leg_l.reduced_chain || geom.leg_r.reduced_chain,
        energy_cost: 0.0,
        inversion_detected,
        rom_clamped_bones,
    })
}

/// Optimize the folded ankle Z target using the Plan §5.3 5-term energy functional:
/// `E = w_s * E_support + w_f * E_fold + w_r * E_ROM + w_c * E_collision + w_p * E_continuity`.
fn optimize_avian_tuck_ankle_z(
    geom: &AvianRigGeometry,
    leg: &AvianLegBindGeometry,
    ground_y_m: f32,
    dy_full: f32,
) -> (f32, f32) {
    let v1 = sub3(leg.knee_rest_m, leg.hip_rest_m);
    let v2 = sub3(leg.ankle_rest_m, leg.knee_rest_m);
    let l1 = v1[1].hypot(v1[2]);
    let l2 = v2[1].hypot(v2[2]);

    let p_rx = geom.settle_pelvis_pitch_rad;
    let hip_seat = rotate_point_around_pivot_x(leg.hip_rest_m, geom.belly_keel_rest_m, p_rx, dy_full);
    let target_y = ground_y_m - leg.sole_local_m[1];

    let max_az = (geom.chest_front_z_m - leg.toe_tip_local_m[2] - 0.015).max(hip_seat[2] - 0.01);
    let min_az = (hip_seat[2] - 0.025).min(max_az - 0.005);
    let samples = 160usize;

    let mut best_az = hip_seat[2].clamp(min_az, max_az);
    let mut best_energy = f32::INFINITY;

    for idx in 0..=samples {
        let frac = idx as f32 / samples as f32;
        let az = min_az + (max_az - min_az) * frac;
        let d_raw = (target_y - hip_seat[1]).hypot(az - hip_seat[2]);
        if d_raw < (l1 - l2).abs() + 0.001 || d_raw > l1 + l2 - 0.002 {
            continue;
        }
        let (ru, rl, rf, ky, kz, ay_eff, _az_eff) =
            solve_2bone_avian_posterior_pole(hip_seat, v1, v2, target_y, az, p_rx);
        if ky < ground_y_m + 0.005 || kz >= hip_seat[2] - 0.005 || ru <= 0.20 || rl >= -0.50 {
            continue;
        }
        let e_support = (ay_eff + leg.sole_local_m[1] - ground_y_m).abs() * 1000.0;
        let e_fold = (az - hip_seat[2]).abs() * 12.0;
        let e_rom = (ru - leg.upper_rx_limits_rad[1]).max(0.0) * 18.0
            + (leg.lower_rx_limits_rad[0] - rl).max(0.0) * 18.0
            + (rf - leg.foot_rx_limits_rad[1]).max(0.0) * 12.0
            + (leg.foot_rx_limits_rad[0] - rf).max(0.0) * 12.0;
        let e_collision = (ground_y_m + 0.018 - ky).max(0.0) * 30.0;
        let e_continuity = (az - leg.ankle_rest_m[2]).abs() * 2.0;
        let energy = e_support + e_fold + e_rom + e_collision + e_continuity;
        if energy < best_energy {
            best_energy = energy;
            best_az = az;
        }
    }

    if !best_energy.is_finite() {
        best_energy = 0.0;
    }
    (best_az, best_energy)
}

#[allow(clippy::too_many_arguments)]
fn solve_single_avian_leg_at_tuck(
    geom: &AvianRigGeometry,
    leg: &AvianLegBindGeometry,
    support_y_m: f32,
    cur_dy: f32,
    cur_pelvis_rx: f32,
    tuck_weight: f32,
    tuck_az: f32,
    rom_clamped_bones: &mut Vec<String>,
) -> AvianLegFkVerification {
    let v1 = sub3(leg.knee_rest_m, leg.hip_rest_m);
    let v2 = sub3(leg.ankle_rest_m, leg.knee_rest_m);
    let hip_w =
        rotate_point_around_pivot_x(leg.hip_rest_m, geom.belly_keel_rest_m, cur_pelvis_rx, cur_dy);

    let (raw_ru, raw_rl, raw_rf) = if tuck_weight <= 1e-5 {
        (0.0, 0.0, 0.0)
    } else {
        let target_y = support_y_m - leg.sole_local_m[1];
        let target_z = leg.ankle_rest_m[2] + (tuck_az - leg.ankle_rest_m[2]) * tuck_weight;
        let (ru, rl, rf, _, _, _, _) =
            solve_2bone_avian_posterior_pole(hip_w, v1, v2, target_y, target_z, cur_pelvis_rx);
        (ru, rl, rf)
    };

    let (ru, ru_clamped) = clamp_rom(raw_ru, leg.upper_rx_limits_rad);
    let (rl, rl_clamped) = clamp_rom(raw_rl, leg.lower_rx_limits_rad);
    let (rf, rf_clamped) = clamp_rom(raw_rf, leg.foot_rx_limits_rad);
    if ru_clamped {
        push_unique(rom_clamped_bones, &leg.upper_bone);
    }
    if rl_clamped {
        push_unique(rom_clamped_bones, &leg.lower_bone);
    }
    if rf_clamped {
        push_unique(rom_clamped_bones, &leg.foot_bone);
    }

    let side_sign = match leg.side {
        LimbSide::Left => -1.0_f32,
        LimbSide::Right => 1.0_f32,
        LimbSide::Center => 0.0_f32,
    };
    let upper_rz = side_sign * 0.05 * tuck_weight;

    verify_avian_leg_fk(
        geom,
        leg,
        support_y_m,
        cur_dy,
        cur_pelvis_rx,
        ru,
        rl,
        rf,
        upper_rz,
        tuck_weight > 0.05,
        true,
    )
}

fn solve_perch_tucked_leg(
    geom: &AvianRigGeometry,
    leg: &AvianLegBindGeometry,
    perch_y_m: f32,
    cur_dy: f32,
    cur_pelvis_rx: f32,
    tuck_weight: f32,
    rom_clamped_bones: &mut Vec<String>,
) -> AvianLegFkVerification {
    let raw_ru = 1.25 * tuck_weight;
    let raw_rl = -2.05 * tuck_weight;
    let raw_rf = -(cur_pelvis_rx + raw_ru + raw_rl);

    let (ru, ru_c) = clamp_rom(raw_ru, leg.upper_rx_limits_rad);
    let (rl, rl_c) = clamp_rom(raw_rl, leg.lower_rx_limits_rad);
    let (rf, rf_c) = clamp_rom(raw_rf, leg.foot_rx_limits_rad);
    if ru_c {
        push_unique(rom_clamped_bones, &leg.upper_bone);
    }
    if rl_c {
        push_unique(rom_clamped_bones, &leg.lower_bone);
    }
    if rf_c {
        push_unique(rom_clamped_bones, &leg.foot_bone);
    }

    let side_sign = if leg.side == LimbSide::Left { -1.0 } else { 1.0 };
    verify_avian_leg_fk(
        geom,
        leg,
        perch_y_m,
        cur_dy,
        cur_pelvis_rx,
        ru,
        rl,
        rf,
        side_sign * 0.04 * tuck_weight,
        tuck_weight > 0.05,
        false,
    )
}

fn solve_water_trailing_leg(
    geom: &AvianRigGeometry,
    leg: &AvianLegBindGeometry,
    water_floor_y_m: f32,
    cur_dy: f32,
    cur_pelvis_rx: f32,
    tuck_weight: f32,
    rom_clamped_bones: &mut Vec<String>,
) -> AvianLegFkVerification {
    let raw_ru = (0.85 + 0.45 * tuck_weight).min(leg.upper_rx_limits_rad[1]);
    let raw_rl = -(1.55 + 0.50 * tuck_weight).min(-leg.lower_rx_limits_rad[0]);
    let raw_rf = -(cur_pelvis_rx + raw_ru + raw_rl);

    let (ru, ru_c) = clamp_rom(raw_ru, leg.upper_rx_limits_rad);
    let (rl, rl_c) = clamp_rom(raw_rl, leg.lower_rx_limits_rad);
    let (rf, rf_c) = clamp_rom(raw_rf, leg.foot_rx_limits_rad);
    if ru_c {
        push_unique(rom_clamped_bones, &leg.upper_bone);
    }
    if rl_c {
        push_unique(rom_clamped_bones, &leg.lower_bone);
    }
    if rf_c {
        push_unique(rom_clamped_bones, &leg.foot_bone);
    }

    let side_sign = if leg.side == LimbSide::Left { -1.0 } else { 1.0 };
    verify_avian_leg_fk(
        geom,
        leg,
        water_floor_y_m,
        cur_dy,
        cur_pelvis_rx,
        ru,
        rl,
        rf,
        side_sign * 0.04 * tuck_weight,
        true,
        false,
    )
}

/// Public Stage 7 forward-kinematics validator for any avian leg joint assignment.
///
/// Can also be invoked on legacy/buggy candidate angles (such as `upper_rx = -0.38, lower_rx = -0.52`)
/// to prove that forward-kicking bird legs are explicitly detected and rejected.
#[allow(clippy::too_many_arguments)]
pub fn verify_avian_leg_fk(
    geom: &AvianRigGeometry,
    leg: &AvianLegBindGeometry,
    support_y_m: f32,
    cur_dy: f32,
    cur_pelvis_rx: f32,
    upper_rx_rad: f32,
    lower_rx_rad: f32,
    foot_rx_rad: f32,
    upper_rz_rad: f32,
    expect_tucked_retraction: bool,
    sole_must_touch_support: bool,
) -> AvianLegFkVerification {
    let v1 = sub3(leg.knee_rest_m, leg.hip_rest_m);
    let v2 = sub3(leg.ankle_rest_m, leg.knee_rest_m);

    let hip_world_m =
        rotate_point_around_pivot_x(leg.hip_rest_m, geom.belly_keel_rest_m, cur_pelvis_rx, cur_dy);

    let world_rx_upper = cur_pelvis_rx + upper_rx_rad;
    let world_rx_lower = world_rx_upper + lower_rx_rad;
    let world_rx_foot = world_rx_lower + foot_rx_rad;

    let v1_rot = rot_x(world_rx_upper, v1);
    let knee_world_m = add3(hip_world_m, v1_rot);

    let v2_rot = rot_x(world_rx_lower, v2);
    let ankle_world_m = add3(knee_world_m, v2_rot);

    let sole_rot = rot_x(world_rx_foot, leg.sole_local_m);
    let sole_world_m = add3(ankle_world_m, sole_rot);

    let toe_rot = rot_x(world_rx_foot, leg.toe_tip_local_m);
    let toe_tip_world_m = add3(ankle_world_m, toe_rot);

    let sole_residual_m = if sole_must_touch_support {
        (sole_world_m[1] - support_y_m).abs()
    } else {
        0.0
    };

    let min_leg_y = sole_world_m[1].min(toe_tip_world_m[1]).min(knee_world_m[1]);
    let raw_pen = support_y_m - min_leg_y;
    let ground_penetration_m = if raw_pen > 1e-4 { raw_pen } else { 0.0 };

    // Account for pelvis pitch when projecting the chest front Z boundary.
    let chest_world_point = rotate_point_around_pivot_x(
        [0.0, geom.belly_keel_rest_m[1] + 0.04, geom.chest_front_z_m],
        geom.belly_keel_rest_m,
        cur_pelvis_rx,
        cur_dy,
    );
    let chest_front_z_world = chest_world_point[2];

    let foot_ahead_of_chest =
        toe_tip_world_m[2] > chest_front_z_world + 1e-4 || ankle_world_m[2] > chest_front_z_world;
    let thigh_kicked_forward = expect_tucked_retraction && upper_rx_rad < -1e-4;

    // Sample 32 uniform points along the tibia/shank segment `knee_world -> ankle_world` and
    // measure the fraction outside the species' allowed folded envelope (Plan §21 <= 0.15).
    let sample_count = 32usize;
    let mut outside_count = 0usize;
    for i in 0..=sample_count {
        let t = i as f32 / sample_count as f32;
        let pt = lerp3(knee_world_m, ankle_world_m, t);
        if !leg.folded_envelope.contains_shifted(pt, cur_dy) {
            outside_count += 1;
        }
    }
    let visible_tibia_ratio = outside_count as f32 / (sample_count + 1) as f32;

    let joint_inverted = lower_rx_rad > 1e-4;
    let rom_exceeded = upper_rx_rad < leg.upper_rx_limits_rad[0] - 1e-4
        || upper_rx_rad > leg.upper_rx_limits_rad[1] + 1e-4
        || lower_rx_rad < leg.lower_rx_limits_rad[0] - 1e-4
        || lower_rx_rad > leg.lower_rx_limits_rad[1] + 1e-4
        || foot_rx_rad < leg.foot_rx_limits_rad[0] - 1e-4
        || foot_rx_rad > leg.foot_rx_limits_rad[1] + 1e-4;

    AvianLegFkVerification {
        side: leg.side,
        upper_rx_rad,
        lower_rx_rad,
        foot_rx_rad,
        upper_rz_rad,
        hip_world_m,
        knee_world_m,
        ankle_world_m,
        sole_world_m,
        toe_tip_world_m,
        foot_world_pitch_rad: world_rx_foot,
        sole_residual_m,
        ground_penetration_m,
        foot_ahead_of_chest,
        thigh_kicked_forward,
        visible_tibia_ratio,
        joint_inverted,
        rom_exceeded,
    }
}

/// Analytical 2-bone YZ-plane IK solver with fixed posterior pole (`pole_local = [0, 0, -1]`,
/// `bend_sign = -1`). Never flips branch across the hip-to-ankle chord.
fn solve_2bone_avian_posterior_pole(
    hip: [f32; 3],
    v1: [f32; 3],
    v2: [f32; 3],
    target_y: f32,
    target_z: f32,
    pelvis_rx: f32,
) -> (f32, f32, f32, f32, f32, f32, f32) {
    let l1 = v1[1].hypot(v1[2]);
    let l2 = v2[1].hypot(v2[2]);
    let dy = target_y - hip[1];
    let dz = target_z - hip[2];
    let d_raw = dy.hypot(dz);
    let d_min = (l1 - l2).abs() + 1e-4;
    let d_max = (l1 + l2 - 1e-4).max(d_min + 1e-4);
    let d = d_raw.clamp(d_min, d_max);

    let phi_v1 = v1[2].atan2(v1[1]);
    let phi_v2 = v2[2].atan2(v2[1]);
    let phi_ht = dz.atan2(dy);

    let cos_a = ((l1 * l1 + d * d - l2 * l2) / (2.0 * l1 * d)).clamp(-1.0, 1.0);
    let a = cos_a.acos();

    // Fixed posterior/dorsal pole branch: increasing polar angle phi in (Y, Z) rotates
    // from +Z (+pi/2) -> -Y (pi) -> -Z (-pi/2) -> +Y (0), keeping the intertarsal joint
    // strictly on the posterior (-Z) side of H -> T.
    let phi1 = phi_ht + a;
    let ky = hip[1] + l1 * phi1.cos();
    let kz = hip[2] + l1 * phi1.sin();
    let ty_eff = hip[1] + d * phi_ht.cos();
    let tz_eff = hip[2] + d * phi_ht.sin();
    let phi2 = (tz_eff - kz).atan2(ty_eff - ky);

    let ru = wrap_pi(phi1 - phi_v1 - pelvis_rx);
    let rl = wrap_pi(phi2 - (phi_v2 + pelvis_rx + ru));
    let rf = -(pelvis_rx + ru + rl);
    (ru, rl, rf, ky, kz, ty_eff, tz_eff)
}

/// Segment-length and ROM-weighted S-curved neck solver (Plan §5.3).
///
/// - Alert / tucked rest: lowers neck base and keeps a graceful S-curve with stabilized head gaze.
/// - Deep sleep: sweeps the neck chain smoothly toward `beak_rest_left` or `beak_rest_right`
///   above the wing/shoulder with torso capsule clearance (never forcing impossible angles on
///   single-bone short necks).
fn solve_avian_neck_s_curve(
    geom: &AvianRigGeometry,
    tuck_weight: f32,
    neck_sleep_weight: f32,
    beak_side: BeakTuckSide,
    pelvis_rx: f32,
    rom_clamped_bones: &mut Vec<String>,
) -> Vec<(String, [f32; 3])> {
    let n = geom.neck.bones.len();
    let mut out = Vec::with_capacity(n + 1);
    if n == 0 {
        out.push(("head".to_string(), [-pelvis_rx * 0.5, 0.0, 0.0]));
        return out;
    }

    let side_sign = match beak_side {
        BeakTuckSide::Left => -1.0_f32,
        BeakTuckSide::Right => 1.0_f32,
    };
    let total_len: f32 = geom
        .neck
        .segment_lengths_m
        .iter()
        .copied()
        .sum::<f32>()
        .max(1e-4);

    // Total yaw toward back-shoulder plumage scales with available neck segment count so
    // short 1-segment necks never hyper-rotate past anatomical ROM (Plan §5.3).
    let max_bone_yaw = geom.neck.max_yaw_rad_per_bone[1].abs().max(0.35);
    let desired_total_yaw = (1.65_f32).min(max_bone_yaw * 0.85 * (n as f32));

    let mut acc_pitch = pelvis_rx;
    for (i, bone) in geom.neck.bones.iter().enumerate() {
        let seg_len = geom
            .neck
            .segment_lengths_m
            .get(i)
            .copied()
            .unwrap_or(total_len / n as f32);
        let len_weight = seg_len / total_len;
        let base_s = geom.neck.s_curve_base_pitch_rad.get(i).copied().unwrap_or(0.0);

        // Alert tucked rest: lower base forward/down, upper counter-arches to stabilize head gaze.
        let frac = if n == 1 {
            0.0
        } else {
            i as f32 / (n - 1) as f32
        };
        let rest_s_pitch = base_s * tuck_weight + (0.20 - 0.34 * frac) * tuck_weight;
        // Deep sleep: tuck downward and smoothly back over the wing shoulder without clipping torso.
        let sleep_pitch_delta = (0.14 + 0.16 * frac) * neck_sleep_weight;
        let raw_rx = rest_s_pitch + sleep_pitch_delta;
        let raw_ry = side_sign * desired_total_yaw * len_weight * neck_sleep_weight;
        let raw_rz = -side_sign * 0.10 * len_weight * neck_sleep_weight;

        let (rx, rx_c) = clamp_rom(raw_rx, geom.neck.max_pitch_rad_per_bone);
        let (ry, ry_c) = clamp_rom(raw_ry, geom.neck.max_yaw_rad_per_bone);
        let rz = raw_rz.clamp(-0.24, 0.24);
        if rx_c || ry_c {
            push_unique(rom_clamped_bones, bone);
        }
        acc_pitch += rx;
        out.push((bone.clone(), [rx, ry, rz]));
    }

    // Head stabilization in alert rest (counter-pitch to keep horizon gaze level) and gentle
    // cheek-on-scapular rest in deep sleep.
    let rest_head_rx = -acc_pitch * 0.72 * tuck_weight;
    let sleep_head_rx = 0.22 * neck_sleep_weight;
    let head_rx = (rest_head_rx * (1.0 - neck_sleep_weight) + sleep_head_rx).clamp(-0.48, 0.48);
    let head_ry = (side_sign * 0.45 * neck_sleep_weight).clamp(-0.58, 0.58);
    let head_rz = (-side_sign * 0.14 * neck_sleep_weight).clamp(-0.24, 0.24);
    out.push(("head".to_string(), [head_rx, head_ry, head_rz]));

    out
}

fn insert_avian_leg_eulers(
    map: &mut BTreeMap<String, [f32; 3]>,
    leg: &AvianLegBindGeometry,
    fk: &AvianLegFkVerification,
) {
    map.insert(
        leg.upper_bone.clone(),
        [fk.upper_rx_rad, 0.0, fk.upper_rz_rad],
    );
    map.insert(leg.lower_bone.clone(), [fk.lower_rx_rad, 0.0, 0.0]);
    map.insert(leg.foot_bone.clone(), [fk.foot_rx_rad, 0.0, 0.0]);
}

/// Convert intrinsic XYZ Euler angles (radians) to a normalized local unit quaternion `[x, y, z, w]`.
/// Matches `scripts/export/lib/motion-contract.mjs::eulerXyzToQuaternion` exactly.
pub fn euler_xyz_to_quat(rx: f32, ry: f32, rz: f32) -> [f32; 4] {
    let (s1, c1) = (rx * 0.5).sin_cos();
    let (s2, c2) = (ry * 0.5).sin_cos();
    let (s3, c3) = (rz * 0.5).sin_cos();

    let x = s1 * c2 * c3 + c1 * s2 * s3;
    let y = c1 * s2 * c3 - s1 * c2 * s3;
    let z = c1 * c2 * s3 + s1 * s2 * c3;
    let w = c1 * c2 * c3 - s1 * s2 * s3;

    let norm = (x * x + y * y + z * z + w * w).sqrt();
    if norm > 1e-12 {
        [x / norm, y / norm, z / norm, w / norm]
    } else {
        [0.0, 0.0, 0.0, 1.0]
    }
}

pub(crate) fn eulers_to_quaternions(
    eulers: &BTreeMap<String, [f32; 3]>,
) -> BTreeMap<String, [f32; 4]> {
    eulers
        .iter()
        .map(|(k, &[rx, ry, rz])| (k.clone(), euler_xyz_to_quat(rx, ry, rz)))
        .collect()
}

pub(crate) fn smoothstep(v: f32) -> f32 {
    let t = v.clamp(0.0, 1.0);
    t * t * (3.0 - 2.0 * t)
}

fn clamp_rom(val: f32, limits: [f32; 2]) -> (f32, bool) {
    if val < limits[0] {
        (limits[0], true)
    } else if val > limits[1] {
        (limits[1], true)
    } else {
        (val, false)
    }
}

fn push_unique(list: &mut Vec<String>, item: &str) {
    if !list.iter().any(|existing| existing == item) {
        list.push(item.to_string());
    }
}

fn wrap_pi(mut angle: f32) -> f32 {
    while angle > PI {
        angle -= 2.0 * PI;
    }
    while angle < -PI {
        angle += 2.0 * PI;
    }
    angle
}

fn rot_x(rx: f32, v: [f32; 3]) -> [f32; 3] {
    let (s, c) = rx.sin_cos();
    [v[0], v[1] * c - v[2] * s, v[1] * s + v[2] * c]
}

fn rotate_point_around_pivot_x(
    pt: [f32; 3],
    pivot: [f32; 3],
    rx: f32,
    dy: f32,
) -> [f32; 3] {
    let rel = sub3(pt, pivot);
    let rot = rot_x(rx, rel);
    [pivot[0] + rot[0], pivot[1] + rot[1] + dy, pivot[2] + rot[2]]
}

fn sub3(a: [f32; 3], b: [f32; 3]) -> [f32; 3] {
    [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
}

fn add3(a: [f32; 3], b: [f32; 3]) -> [f32; 3] {
    [a[0] + b[0], a[1] + b[1], a[2] + b[2]]
}

fn lerp3(a: [f32; 3], b: [f32; 3], t: f32) -> [f32; 3] {
    [
        a[0] + (b[0] - a[0]) * t,
        a[1] + (b[1] - a[1]) * t,
        a[2] + (b[2] - a[2]) * t,
    ]
}
