//! Motion Runtime v2 Analytical 3D 2-Bone Soft-IK and Contact Constraint Solver.
//!
//! Implements Stage 6 (`joint_rom_and_contact_ik_joint_solve`) of the single authoritative
//! 10-stage pose commit pipeline:
//! - Exponential Soft-IK reach damping above `0.94 * L_total` (`SOFT_IK_DAMP_ZONE_RATIO = 0.055`),
//!   eliminating `acos` knee hyper-extension singularities.
//! - Automatic pelvis height drop when a grounded target exceeds `0.96 * L_total`.
//! - Tangential outward thigh abduction clearance for wide belly/pelvis radii.
//! - Strictly locked anatomical pole plane obeying unified `bendSign` polarity
//!   (`fore = +1`, `hind = -1`, `avian intertarsal = -1`, `humanoid knee = +1 / elbow = -1`),
//!   guaranteeing zero knee/elbow/hock inversion.
//! - Ground (`FootGround`), branch (`Perch`), furniture (`Seat`), sternal/keel (`BellySupport`),
//!   and two-hand weapon (`OffhandGrip`) contact resolution.
//! - Post-IK joint ROM re-clamping with iterative re-solve and honest FK residual reporting
//!   (`<= 1 mm` grounded tolerance).

use std::collections::{BTreeMap, BTreeSet};

use serde::{Deserialize, Serialize};

use crate::motion_v2::layers::FACIAL_CHANNEL_BONES;
use crate::motion_v2::solver::{
    FkSkeletonState, JointRomTable, MIN_SEGMENT_LEN_M, QUAT_IDENTITY, RigBindPose, RomClampDetail,
    SolverError, clamp_joint_rotation, clamp_pose_rom, quat_conjugate, quat_from_axis_angle,
    quat_from_unit_vectors, quat_mul, quat_normalize, quat_rotate_vec3, quat_slerp, vec3_add,
    vec3_cross, vec3_dist, vec3_dot, vec3_is_finite, vec3_len, vec3_len_sq, vec3_normalize,
    vec3_scale, vec3_sub,
};
use crate::motion_v2::types::{
    ContactResult, LimbChainSpec, LimbSide, MAX_CONTACT_RESIDUAL_M, MotionV2Error,
};

/// Fraction of total limb length `L1 + L2` where exponential Soft-IK reach damping begins.
pub const SOFT_IK_START_RATIO: f32 = 0.94;

/// Exponential Soft-IK damping band (`0.94 + 0.055 = 0.995`, asymptotic cap below full lock).
pub const SOFT_IK_DAMP_ZONE_RATIO: f32 = 0.055;

/// Fraction of total limb length `L1 + L2` that triggers automatic downward pelvis drop.
pub const PELVIS_DROP_TRIGGER_RATIO: f32 = 0.96;

/// Hard cap on automatic pelvis drop as a fraction of limb reach (prevents dragging off cliffs).
pub const MAX_PELVIS_DROP_RATIO: f32 = 0.25;

/// Maximum permitted avian/soft-tissue feather compression allowance (5 mm, Plan §5.3).
pub const MAX_FEATHER_COMPRESSION_M: f32 = 0.005;

/// Maximum joint ROM + contact re-solve iterations when ROM clamping disturbs a contact.
pub const MAX_RESOLVE_ITERATIONS: u8 = 3;

/// Category of spatial contact or support constraint resolved in Stage 6.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum ContactKind {
    FootGround,
    Perch,
    Seat,
    BellySupport,
    OffhandGrip,
}

/// Overall support-constraint satisfaction verdict reported in `PoseFrameDiagnostics`.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum SupportStatus {
    /// All active grounded/support contacts satisfied within tolerance (`<= 1 mm`) with zero inversions.
    Satisfied,
    /// No active grounded/support constraints were requested for this frame (e.g. airborne or swim).
    NoActiveContacts,
    /// At least one active contact target lies beyond anatomical reach even after bounded pelvis drop.
    Unreachable,
    /// Target was geometrically reachable, but strict joint ROM limits prevented closing residual <= tolerance.
    RomLimited,
    /// Contact request failed validation.
    Rejected,
}

/// Authoritative Stage 6 contact constraint target input.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ContactConstraintTarget {
    pub contact_id: String,
    pub kind: ContactKind,
    #[serde(default)]
    pub limb_id: Option<String>,
    pub bone_name: String,
    #[serde(default)]
    pub sole_local_offset_m: [f32; 3],
    pub grounded: bool,
    #[serde(default = "default_one")]
    pub weight: f32,
    pub target_world_m: [f32; 3],
    #[serde(default = "default_up")]
    pub surface_normal: [f32; 3],
    #[serde(default = "default_tolerance")]
    pub tolerance_m: f32,
    #[serde(default)]
    pub belly_radius_m: f32,
    #[serde(default)]
    pub feather_compression_m: f32,
}

impl ContactConstraintTarget {
    pub fn foot_ground(
        contact_id: impl Into<String>,
        limb_id: impl Into<String>,
        bone_name: impl Into<String>,
        target_world_m: [f32; 3],
    ) -> Self {
        Self {
            contact_id: contact_id.into(),
            kind: ContactKind::FootGround,
            limb_id: Some(limb_id.into()),
            bone_name: bone_name.into(),
            sole_local_offset_m: [0.0, 0.0, 0.0],
            grounded: true,
            weight: 1.0,
            target_world_m,
            surface_normal: [0.0, 1.0, 0.0],
            tolerance_m: MAX_CONTACT_RESIDUAL_M,
            belly_radius_m: 0.0,
            feather_compression_m: 0.0,
        }
    }

    pub fn perch(
        contact_id: impl Into<String>,
        limb_id: impl Into<String>,
        bone_name: impl Into<String>,
        target_world_m: [f32; 3],
    ) -> Self {
        Self {
            kind: ContactKind::Perch,
            ..Self::foot_ground(contact_id, limb_id, bone_name, target_world_m)
        }
    }

    pub fn seat(
        contact_id: impl Into<String>,
        bone_name: impl Into<String>,
        target_world_m: [f32; 3],
    ) -> Self {
        Self {
            contact_id: contact_id.into(),
            kind: ContactKind::Seat,
            limb_id: None,
            bone_name: bone_name.into(),
            sole_local_offset_m: [0.0, 0.0, 0.0],
            grounded: true,
            weight: 1.0,
            target_world_m,
            surface_normal: [0.0, 1.0, 0.0],
            tolerance_m: MAX_CONTACT_RESIDUAL_M,
            belly_radius_m: 0.0,
            feather_compression_m: 0.0,
        }
    }

    pub fn belly_support(
        contact_id: impl Into<String>,
        bone_name: impl Into<String>,
        sole_local_offset_m: [f32; 3],
        ground_y_m: f32,
        feather_compression_m: f32,
    ) -> Self {
        Self {
            contact_id: contact_id.into(),
            kind: ContactKind::BellySupport,
            limb_id: None,
            bone_name: bone_name.into(),
            sole_local_offset_m,
            grounded: true,
            weight: 1.0,
            target_world_m: [0.0, ground_y_m, 0.0],
            surface_normal: [0.0, 1.0, 0.0],
            tolerance_m: MAX_CONTACT_RESIDUAL_M,
            belly_radius_m: 0.0,
            feather_compression_m,
        }
    }

    pub fn offhand_grip(
        contact_id: impl Into<String>,
        limb_id: impl Into<String>,
        bone_name: impl Into<String>,
        target_world_m: [f32; 3],
    ) -> Self {
        Self {
            kind: ContactKind::OffhandGrip,
            ..Self::foot_ground(contact_id, limb_id, bone_name, target_world_m)
        }
    }

    pub fn with_sole_offset(mut self, offset_m: [f32; 3]) -> Self {
        self.sole_local_offset_m = offset_m;
        self
    }

    pub fn with_surface_normal(mut self, normal: [f32; 3]) -> Self {
        self.surface_normal = normal;
        self
    }

    pub fn with_weight(mut self, weight: f32) -> Self {
        self.weight = weight;
        self
    }

    pub fn with_grounded(mut self, grounded: bool) -> Self {
        self.grounded = grounded;
        self
    }

    pub fn with_belly_radius(mut self, radius_m: f32) -> Self {
        self.belly_radius_m = radius_m;
        self
    }

    pub fn with_tolerance(mut self, tolerance_m: f32) -> Self {
        self.tolerance_m = tolerance_m;
        self
    }
}

/// Standalone input parameters for analytical 3D 2-bone Soft-IK.
#[derive(Debug, Clone, PartialEq)]
pub struct TwoBoneSoftIkParams {
    pub limb_id: String,
    pub hip_world_m: [f32; 3],
    pub parent_world_rot: [f32; 4],
    pub upper_to_lower_local_m: [f32; 3],
    pub lower_to_end_local_m: [f32; 3],
    pub lower_bind_rot: [f32; 4],
    pub target_world_m: [f32; 3],
    pub bend_sign: i8,
    pub pole_local: [f32; 3],
    pub flexion_axis: [f32; 3],
    pub flexion_range_rad: [f32; 2],
    pub side: LimbSide,
    pub belly_radius_m: f32,
    pub grounded: bool,
    pub tolerance_m: f32,
}

/// Result of analytical 3D 2-bone Soft-IK solving.
#[derive(Debug, Clone, PartialEq)]
pub struct TwoBoneSoftIkOutput {
    pub upper_local_rot: [f32; 4],
    pub lower_local_rot: [f32; 4],
    pub hinge_angle_rad: f32,
    pub raw_dist_m: f32,
    pub effective_dist_m: f32,
    pub total_len_m: f32,
    pub soft_damped: bool,
    pub suggested_pelvis_drop_m: f32,
    pub reachable: bool,
    pub solved_knee_world_m: [f32; 3],
    pub solved_end_world_m: [f32; 3],
    pub pole_aligned: bool,
}

/// Full summary returned by Stage 6 contact and ROM joint resolution.
#[derive(Debug, Clone, PartialEq)]
pub struct ContactSolveSummary {
    pub contacts: Vec<ContactResult>,
    pub foot_residuals_m: BTreeMap<String, f32>,
    pub max_contact_residual_m: f32,
    pub pelvis_drop_m: f32,
    pub support_status: SupportStatus,
    pub rejected_reasons: Vec<String>,
    pub rom_clamps: Vec<RomClampDetail>,
    pub re_solve_iterations: u8,
    pub soft_damped_contacts: Vec<String>,
}

/// Analytical 3D 2-Bone Soft-IK solver operating in true 3D local quaternions.
///
/// Uses Rodrigues hinge-angle solving around `flexion_axis` (exact for both collinear
/// and pre-bent bind poses such as avian/digitigrade legs) followed by shortest-arc
/// swing + locked pole-plane twist (ZERO knee/elbow/hock inversion!).
pub fn solve_two_bone_soft_ik(
    params: &TwoBoneSoftIkParams,
) -> Result<TwoBoneSoftIkOutput, SolverError> {
    if !vec3_is_finite(params.hip_world_m)
        || !vec3_is_finite(params.target_world_m)
        || !vec3_is_finite(params.upper_to_lower_local_m)
        || !vec3_is_finite(params.lower_to_end_local_m)
    {
        return Err(SolverError::InvalidInputValue {
            field: format!("ik.{}", params.limb_id),
            reason: "non-finite IK position or segment vector".to_string(),
        });
    }
    let Some(flex_axis) = vec3_normalize(params.flexion_axis) else {
        return Err(SolverError::IllegalJointAxis {
            bone_or_limb: params.limb_id.clone(),
            reason: "flexion_axis cannot be zero or non-finite".to_string(),
        });
    };
    let Some(base_pole) = vec3_normalize(params.pole_local) else {
        return Err(SolverError::IllegalJointAxis {
            bone_or_limb: params.limb_id.clone(),
            reason: "pole_local cannot be zero or non-finite".to_string(),
        });
    };
    if !matches!(params.bend_sign, -1 | 0 | 1) {
        return Err(SolverError::IllegalBendSign {
            limb_id: params.limb_id.clone(),
            expected: 1,
            actual: params.bend_sign,
        });
    }

    let v1 = params.upper_to_lower_local_m;
    let lower_bind_q = quat_normalize(params.lower_bind_rot).unwrap_or(QUAT_IDENTITY);
    let v2 = quat_rotate_vec3(lower_bind_q, params.lower_to_end_local_m);
    let l1 = vec3_len(v1);
    let l2 = vec3_len(v2);
    if l1 < MIN_SEGMENT_LEN_M {
        return Err(SolverError::DegenerateLimbSegment {
            limb_id: params.limb_id.clone(),
            segment: "upper".to_string(),
            length_m: l1,
        });
    }
    if l2 < MIN_SEGMENT_LEN_M {
        return Err(SolverError::DegenerateLimbSegment {
            limb_id: params.limb_id.clone(),
            segment: "lower".to_string(),
            length_m: l2,
        });
    }

    let parent_q = quat_normalize(params.parent_world_rot).unwrap_or(QUAT_IDENTITY);
    let to_target_world = vec3_sub(params.target_world_m, params.hip_world_m);
    let to_target_parent = quat_rotate_vec3(quat_conjugate(parent_q), to_target_world);
    let raw_dist = vec3_len(to_target_parent);
    let total_len = l1 + l2;
    let min_len = (l1 - l2).abs() + 1e-4;
    let dir_parent = vec3_normalize(to_target_parent)
        .unwrap_or_else(|| vec3_normalize(v1).unwrap_or([0.0, -1.0, 0.0]));

    let suggested_pelvis_drop_m = (raw_dist - PELVIS_DROP_TRIGGER_RATIO * total_len).max(0.0);

    // Exponential Soft-IK reach damping above 0.94 * L_total (`dampZone = 0.055`).
    let soft_start = SOFT_IK_START_RATIO * total_len;
    let soft_band = (SOFT_IK_DAMP_ZONE_RATIO * total_len).max(0.005);
    let mut soft_damped = false;
    let mut eff_dist = raw_dist;
    if raw_dist > soft_start {
        let excess = raw_dist - soft_start;
        let d_soft = soft_start + soft_band * (1.0 - (-excess / soft_band).exp());
        soft_damped = true;
        // For grounded stance contacts inside the soft zone (<= 0.995 * L), preserve damped
        // knee smoothness while keeping true FK reach within 0.5 * tolerance_m of target.
        if params.grounded && raw_dist <= total_len * 0.998 {
            let tol_guard = (params.tolerance_m.max(1e-4)) * 0.5;
            eff_dist = d_soft.max(raw_dist - tol_guard);
        } else {
            eff_dist = d_soft;
        }
    }
    let max_eff = total_len * 0.9995;
    eff_dist = eff_dist.clamp(min_len, max_eff);
    let reachable = raw_dist <= total_len + params.tolerance_m.max(MAX_CONTACT_RESIDUAL_M) * 0.5
        && raw_dist >= (l1 - l2).abs() - params.tolerance_m.max(MAX_CONTACT_RESIDUAL_M) * 0.5;

    // Exact Rodrigues solution for hinge angle `phi` around `flex_axis` such that
    // `|v1 + R(flex_axis, phi) * v2| == eff_dist`, locked to `bend_sign` polarity!
    let c_term = vec3_dot(flex_axis, v1) * vec3_dot(flex_axis, v2);
    let a_term = vec3_dot(v1, v2) - c_term;
    let b_term = vec3_dot(v1, vec3_cross(flex_axis, v2));
    let r_amp = a_term.hypot(b_term);

    let [min_rad, max_rad] = params.flexion_range_rad;
    let (sign_lo, sign_hi) = match params.bend_sign {
        1 => (min_rad.max(0.0), max_rad.max(0.0)),
        -1 => (min_rad.min(0.0), max_rad.min(0.0)),
        _ => (min_rad, max_rad),
    };

    let hinge_angle_rad = if params.bend_sign == 0 || r_amp <= 1e-8 {
        0.0
    } else {
        let rhs = 0.5 * (eff_dist * eff_dist - l1 * l1 - l2 * l2) - c_term;
        let cos_arg = (rhs / r_amp).clamp(-1.0, 1.0);
        let delta = cos_arg.acos();
        let phi_0 = b_term.atan2(a_term);

        let candidates = [
            wrap_angle_pi(phi_0 + delta),
            wrap_angle_pi(phi_0 - delta),
        ];

        // Pick the candidate respecting bend_sign polarity and minimizing chord length error.
        let mut best_phi = 0.0_f32;
        let mut best_score = f32::INFINITY;
        for &cand in &candidates {
            let clamped = cand.clamp(sign_lo, sign_hi);
            let q_test = quat_from_axis_angle(flex_axis, clamped).unwrap_or(QUAT_IDENTITY);
            let chord_len = vec3_len(vec3_add(v1, quat_rotate_vec3(q_test, v2)));
            let len_err = (chord_len - eff_dist).abs();
            // Slight penalty if raw candidate had opposite sign to bend_sign.
            let sign_penalty = if (params.bend_sign > 0 && cand < -1e-4)
                || (params.bend_sign < 0 && cand > 1e-4)
            {
                10.0
            } else {
                0.0
            };
            let score = len_err + sign_penalty;
            if score < best_score {
                best_score = score;
                best_phi = clamped;
            }
        }
        // Strictly enforce unidirectional sign after selection.
        match params.bend_sign {
            1 => best_phi.max(0.0).clamp(sign_lo, sign_hi),
            -1 => best_phi.min(0.0).clamp(sign_lo, sign_hi),
            _ => best_phi.clamp(sign_lo, sign_hi),
        }
    };

    let q_lower_delta = quat_from_axis_angle(flex_axis, hinge_angle_rad).unwrap_or(QUAT_IDENTITY);
    let lower_local_rot =
        quat_normalize(quat_mul(lower_bind_q, q_lower_delta)).unwrap_or(lower_bind_q);

    // Bent leg chord in upper bone local frame.
    let v2_after_lower = quat_rotate_vec3(lower_local_rot, params.lower_to_end_local_m);
    let end_in_upper = vec3_add(v1, v2_after_lower);
    let chord_dir_local =
        vec3_normalize(end_in_upper).unwrap_or_else(|| vec3_normalize(v1).unwrap_or([0.0, -1.0, 0.0]));

    // Step 1: Swing chord onto `dir_parent`.
    let q_swing = quat_from_unit_vectors(chord_dir_local, dir_parent);

    // Step 2: Locked pole-plane twist around `dir_parent` (NEVER flips to -pole_local!)
    // plus tangential outward abduction clearance for wide belly radii.
    let s_sign: f32 = match params.side {
        LimbSide::Left => -1.0,
        LimbSide::Right => 1.0,
        LimbSide::Center => {
            if params.hip_world_m[0] < -1e-4 {
                -1.0
            } else {
                1.0
            }
        }
    };
    let mut desired_pole = base_pole;
    if params.belly_radius_m > 0.001 {
        let base_hip_pitch = dir_parent[2].atan2((-dir_parent[1]).max(0.001));
        let forward_swing = base_hip_pitch.max(0.0);
        let clearance_gain = (params.belly_radius_m * 0.95).clamp(0.0, 0.44);
        let abd = clearance_gain
            * (0.28 + 0.72 * (forward_swing + 0.25).clamp(0.0, std::f32::consts::FRAC_PI_2).sin());
        let side_axis = [s_sign, 0.0, 0.0];
        let side_perp = vec3_sub(side_axis, vec3_scale(dir_parent, vec3_dot(side_axis, dir_parent)));
        if let Some(side_hat) = vec3_normalize(side_perp) {
            let shift = (abd * 0.45).clamp(0.0, 0.35);
            if let Some(shifted) = vec3_normalize(vec3_add(desired_pole, vec3_scale(side_hat, shift)))
            {
                desired_pole = shifted;
            }
        }
    }

    let mut pole_perp = vec3_sub(
        desired_pole,
        vec3_scale(dir_parent, vec3_dot(desired_pole, dir_parent)),
    );
    if vec3_len_sq(pole_perp) < 1e-6 {
        let mut ref_axis = [0.0, 0.0, if params.bend_sign < 0 { -1.0 } else { 1.0 }];
        if vec3_dot(dir_parent, ref_axis).abs() > 0.95 {
            ref_axis = [s_sign, 0.0, 0.0];
        }
        pole_perp = vec3_sub(ref_axis, vec3_scale(dir_parent, vec3_dot(ref_axis, dir_parent)));
    }

    let k_after_swing = quat_rotate_vec3(q_swing, v1);
    let k_perp = vec3_sub(
        k_after_swing,
        vec3_scale(dir_parent, vec3_dot(k_after_swing, dir_parent)),
    );

    let upper_local_rot = if let (Some(k_hat), Some(p_hat)) =
        (vec3_normalize(k_perp), vec3_normalize(pole_perp))
    {
        let cos_t = vec3_dot(k_hat, p_hat).clamp(-1.0, 1.0);
        let sin_t = vec3_dot(dir_parent, vec3_cross(k_hat, p_hat));
        let twist = sin_t.atan2(cos_t);
        let q_twist = quat_from_axis_angle(dir_parent, twist).unwrap_or(QUAT_IDENTITY);
        quat_normalize(quat_mul(q_twist, q_swing)).unwrap_or(q_swing)
    } else {
        q_swing
    };

    // Compute exact solved 3D knee and end positions in world space for verification.
    let upper_world_rot = quat_normalize(quat_mul(parent_q, upper_local_rot)).unwrap_or(parent_q);
    let lower_world_rot =
        quat_normalize(quat_mul(upper_world_rot, lower_local_rot)).unwrap_or(upper_world_rot);
    let solved_knee_world_m = vec3_add(params.hip_world_m, quat_rotate_vec3(upper_world_rot, v1));
    let solved_end_world_m = vec3_add(
        solved_knee_world_m,
        quat_rotate_vec3(lower_world_rot, params.lower_to_end_local_m),
    );

    // Verify mathematical pole alignment in parent space (zero knee-flip guarantee).
    let final_k_parent = quat_rotate_vec3(upper_local_rot, v1);
    let final_k_perp = vec3_sub(
        final_k_parent,
        vec3_scale(dir_parent, vec3_dot(final_k_parent, dir_parent)),
    );
    let pole_aligned = if let (Some(k_hat), Some(p_hat)) =
        (vec3_normalize(final_k_perp), vec3_normalize(pole_perp))
    {
        vec3_dot(k_hat, p_hat) >= -1e-4
    } else {
        true
    };

    Ok(TwoBoneSoftIkOutput {
        upper_local_rot,
        lower_local_rot,
        hinge_angle_rad,
        raw_dist_m: raw_dist,
        effective_dist_m: eff_dist,
        total_len_m: total_len,
        soft_damped,
        suggested_pelvis_drop_m,
        reachable,
        solved_knee_world_m,
        solved_end_world_m,
        pole_aligned,
    })
}

fn resolve_limb_for_contact<'a>(
    contact: &ContactConstraintTarget,
    rom_table: &'a JointRomTable,
) -> Result<&'a LimbChainSpec, SolverError> {
    if let Some(limb_id) = &contact.limb_id {
        if let Some(limb) = rom_table.limb(limb_id) {
            return Ok(limb);
        }
        return Err(SolverError::MissingBone {
            bone: limb_id.clone(),
            context: format!("contact '{}' limb chain", contact.contact_id),
        });
    }
    rom_table
        .limb_for_end_bone(&contact.bone_name)
        .ok_or_else(|| SolverError::MissingBone {
            bone: contact.bone_name.clone(),
            context: format!("contact '{}' end-effector limb chain", contact.contact_id),
        })
}

fn validate_contact_target(
    contact: &ContactConstraintTarget,
    rig: &RigBindPose,
) -> Result<[f32; 3], SolverError> {
    if contact.contact_id.trim().is_empty() {
        return Err(SolverError::Contract(MotionV2Error::EmptyIdentifier {
            field: "contact.contactId".to_string(),
        }));
    }
    if !vec3_is_finite(contact.target_world_m) || !vec3_is_finite(contact.sole_local_offset_m) {
        return Err(SolverError::Contract(MotionV2Error::InvalidVector {
            field: format!("contacts.{}", contact.contact_id),
        }));
    }
    if !contact.weight.is_finite() || !(0.0..=1.0).contains(&contact.weight) {
        return Err(SolverError::InvalidInputValue {
            field: format!("contacts.{}.weight", contact.contact_id),
            reason: format!("weight {} must be finite in [0.0, 1.0]", contact.weight),
        });
    }
    if !contact.tolerance_m.is_finite() || contact.tolerance_m <= 0.0 {
        return Err(SolverError::InvalidInputValue {
            field: format!("contacts.{}.toleranceM", contact.contact_id),
            reason: format!("tolerance {} must be finite and > 0", contact.tolerance_m),
        });
    }
    if !contact.belly_radius_m.is_finite() || contact.belly_radius_m < 0.0 {
        return Err(SolverError::InvalidInputValue {
            field: format!("contacts.{}.bellyRadiusM", contact.contact_id),
            reason: "belly_radius_m must be finite and >= 0".to_string(),
        });
    }
    if !contact.feather_compression_m.is_finite()
        || !(0.0..=MAX_FEATHER_COMPRESSION_M).contains(&contact.feather_compression_m)
    {
        return Err(SolverError::InvalidInputValue {
            field: format!("contacts.{}.featherCompressionM", contact.contact_id),
            reason: format!(
                "feather_compression_m {} must lie in [0.0, {}]",
                contact.feather_compression_m, MAX_FEATHER_COMPRESSION_M
            ),
        });
    }
    if rig.bone_index(&contact.bone_name).is_none() {
        return Err(SolverError::MissingBone {
            bone: contact.bone_name.clone(),
            context: format!("contact '{}'", contact.contact_id),
        });
    }
    vec3_normalize(contact.surface_normal).ok_or_else(|| SolverError::IllegalJointAxis {
        bone_or_limb: format!("contact.{}", contact.contact_id),
        reason: format!(
            "surface_normal {:?} must be finite and non-zero",
            contact.surface_normal
        ),
    })
}

fn world_delta_to_translator_local(
    rig: &RigBindPose,
    fk: &FkSkeletonState,
    actor_world_rot: [f32; 4],
    world_delta: [f32; 3],
) -> [f32; 3] {
    let parent_rot = rig.parent_indices[rig.root_translator_index]
        .map(|p| fk.transforms[p].rotation)
        .unwrap_or(actor_world_rot);
    quat_rotate_vec3(quat_conjugate(parent_rot), world_delta)
}

fn pad_world_position(
    rig: &RigBindPose,
    fk: &FkSkeletonState,
    bone_idx: usize,
    sole_local_offset_m: [f32; 3],
) -> [f32; 3] {
    let tf = fk.transforms[bone_idx];
    let _ = rig;
    vec3_add(tf.position_m, quat_rotate_vec3(tf.rotation, sole_local_offset_m))
}

fn desired_foot_world_rotation(parent_world_rot: [f32; 4], surface_normal: [f32; 3]) -> [f32; 4] {
    let current_up = quat_rotate_vec3(parent_world_rot, [0.0, 1.0, 0.0]);
    let align = quat_from_unit_vectors(current_up, surface_normal);
    quat_normalize(quat_mul(align, parent_world_rot)).unwrap_or(parent_world_rot)
}

/// Stage 6 Joint Solver: executes ROM clamping, pelvis seat/belly/drop anchoring,
/// analytical 3D 2-bone Soft-IK per limb contact, post-IK ROM re-clamping with bounded
/// iterative re-solve, and honest FK contact residual & slip reporting.
#[allow(clippy::too_many_arguments)]
pub fn solve_contacts_and_rom(
    rig: &RigBindPose,
    rom_table: &JointRomTable,
    contacts: &[ContactConstraintTarget],
    actor_world_pos: [f32; 3],
    actor_world_rot: [f32; 4],
    root_delta_m: &mut [f32; 3],
    local_rotations: &mut [[f32; 4]],
    allow_pelvis_drop: bool,
    prev_contact_world: &BTreeMap<String, [f32; 3]>,
) -> Result<ContactSolveSummary, SolverError> {
    let facial_set: BTreeSet<String> = FACIAL_CHANNEL_BONES.iter().map(|s| (*s).to_string()).collect();
    let mut all_rom_clamps: BTreeMap<String, RomClampDetail> = BTreeMap::new();

    // 1. Pre-contact ROM clamping & polarity enforcement across all non-facial bones.
    for rec in clamp_pose_rom(rig, rom_table, local_rotations, &facial_set)? {
        all_rom_clamps.insert(rec.bone_name.clone(), rec);
    }

    // Validate all contacts upfront before mutating root/limb state.
    let mut validated_normals = Vec::with_capacity(contacts.len());
    for contact in contacts {
        validated_normals.push(validate_contact_target(contact, rig)?);
    }

    let active_indices: Vec<usize> = contacts
        .iter()
        .enumerate()
        .filter(|(_, c)| c.grounded && c.weight > 0.0)
        .map(|(i, _)| i)
        .collect();

    if active_indices.is_empty() {
        let fk = rig.compute_fk(*root_delta_m, local_rotations, actor_world_pos, actor_world_rot)?;
        let mut results = Vec::with_capacity(contacts.len());
        let mut foot_residuals_m = BTreeMap::new();
        for contact in contacts {
            let bone_idx = rig
                .bone_index(&contact.bone_name)
                .ok_or_else(|| SolverError::MissingBone {
                    bone: contact.bone_name.clone(),
                    context: format!("contact '{}'", contact.contact_id),
                })?;
            let solved = pad_world_position(rig, &fk, bone_idx, contact.sole_local_offset_m);
            results.push(ContactResult {
                contact_id: contact.contact_id.clone(),
                bone_name: contact.bone_name.clone(),
                grounded: false,
                weight: contact.weight,
                target_world_m: contact.target_world_m,
                solved_world_m: solved,
                residual_m: 0.0,
                slip_m: 0.0,
            });
            foot_residuals_m.insert(contact.contact_id.clone(), 0.0);
        }
        return Ok(ContactSolveSummary {
            contacts: results,
            foot_residuals_m,
            max_contact_residual_m: 0.0,
            pelvis_drop_m: 0.0,
            support_status: SupportStatus::NoActiveContacts,
            rejected_reasons: Vec::new(),
            rom_clamps: all_rom_clamps.into_values().collect(),
            re_solve_iterations: 0,
            soft_damped_contacts: Vec::new(),
        });
    }

    // 2. Apply direct torso/pelvis support contacts (`Seat` and `BellySupport`) before limb IK.
    let mut pelvis_pinned_by_support = false;
    for &idx in &active_indices {
        let contact = &contacts[idx];
        let normal = validated_normals[idx];
        match contact.kind {
            ContactKind::Seat => {
                let fk =
                    rig.compute_fk(*root_delta_m, local_rotations, actor_world_pos, actor_world_rot)?;
                let bone_idx = rig.bone_index(&contact.bone_name).ok_or_else(|| {
                    SolverError::MissingBone {
                        bone: contact.bone_name.clone(),
                        context: format!("seat contact '{}'", contact.contact_id),
                    }
                })?;
                let cur_world = pad_world_position(rig, &fk, bone_idx, contact.sole_local_offset_m);
                let delta_world =
                    vec3_scale(vec3_sub(contact.target_world_m, cur_world), contact.weight);
                let local_shift =
                    world_delta_to_translator_local(rig, &fk, actor_world_rot, delta_world);
                *root_delta_m = vec3_add(*root_delta_m, local_shift);
                pelvis_pinned_by_support = true;
            }
            ContactKind::BellySupport => {
                let fk =
                    rig.compute_fk(*root_delta_m, local_rotations, actor_world_pos, actor_world_rot)?;
                let bone_idx = rig.bone_index(&contact.bone_name).ok_or_else(|| {
                    SolverError::MissingBone {
                        bone: contact.bone_name.clone(),
                        context: format!("belly contact '{}'", contact.contact_id),
                    }
                })?;
                let cur_world = pad_world_position(rig, &fk, bone_idx, contact.sole_local_offset_m);
                let desired_along_n =
                    vec3_dot(contact.target_world_m, normal) - contact.feather_compression_m;
                let cur_along_n = vec3_dot(cur_world, normal);
                let shift_n = (desired_along_n - cur_along_n) * contact.weight;
                let delta_world = vec3_scale(normal, shift_n);
                let local_shift =
                    world_delta_to_translator_local(rig, &fk, actor_world_rot, delta_world);
                *root_delta_m = vec3_add(*root_delta_m, local_shift);
                pelvis_pinned_by_support = true;
            }
            ContactKind::FootGround | ContactKind::Perch | ContactKind::OffhandGrip => {}
        }
    }

    // 3. Pass 1: Automatic pelvis drop across grounded FootGround / Perch contacts > 0.96 * L_total.
    let mut total_pelvis_drop_m = 0.0_f32;
    let mut pre_drop_soft_damped: BTreeSet<String> = BTreeSet::new();

    if allow_pelvis_drop && !pelvis_pinned_by_support {
        let fk = rig.compute_fk(*root_delta_m, local_rotations, actor_world_pos, actor_world_rot)?;
        let mut best_drop_m = 0.0_f32;
        let mut best_drop_vec = [0.0_f32; 3];

        for &idx in &active_indices {
            let contact = &contacts[idx];
            if !matches!(contact.kind, ContactKind::FootGround | ContactKind::Perch) {
                continue;
            }
            let limb = resolve_limb_for_contact(contact, rom_table)?;
            if limb.bones.len() < 3 {
                continue;
            }
            let upper_idx = rig.bone_index(&limb.bones[0]).ok_or_else(|| SolverError::MissingBone {
                bone: limb.bones[0].clone(),
                context: format!("limb '{}'", limb.id),
            })?;
            let lower_idx = rig.bone_index(&limb.bones[1]).ok_or_else(|| SolverError::MissingBone {
                bone: limb.bones[1].clone(),
                context: format!("limb '{}'", limb.id),
            })?;
            let end_idx = rig.bone_index(&limb.bones[2]).ok_or_else(|| SolverError::MissingBone {
                bone: limb.bones[2].clone(),
                context: format!("limb '{}'", limb.id),
            })?;

            let l1 = vec3_len(rig.bones[lower_idx].pivot_local_m);
            let l2 = vec3_len(rig.bones[end_idx].pivot_local_m);
            let total_len = l1 + l2;
            let hip_world = fk.transforms[upper_idx].position_m;
            let parent_rot = rig.parent_indices[upper_idx]
                .map(|p| fk.transforms[p].rotation)
                .unwrap_or(actor_world_rot);
            let foot_q_world = desired_foot_world_rotation(parent_rot, validated_normals[idx]);
            let ankle_goal = vec3_sub(
                contact.target_world_m,
                quat_rotate_vec3(foot_q_world, contact.sole_local_offset_m),
            );
            let offset = vec3_sub(hip_world, ankle_goal);
            let raw_dist = vec3_len(offset);
            if raw_dist > SOFT_IK_START_RATIO * total_len {
                pre_drop_soft_damped.insert(contact.contact_id.clone());
            }
            if raw_dist > PELVIS_DROP_TRIGGER_RATIO * total_len {
                let up = validated_normals[idx];
                let height = vec3_dot(offset, up);
                if height > 0.0 {
                    let lat_sq = (raw_dist * raw_dist - height * height).max(0.0);
                    let target_r = SOFT_IK_START_RATIO * total_len;
                    let max_r = 0.99 * total_len;
                    let raw_drop = if lat_sq < target_r * target_r {
                        (height - (target_r * target_r - lat_sq).sqrt()).max(0.0)
                    } else if lat_sq < max_r * max_r {
                        (height - (max_r * max_r - lat_sq).sqrt()).max(0.0)
                    } else {
                        (raw_dist - PELVIS_DROP_TRIGGER_RATIO * total_len).max(0.0)
                    };
                    let clamped_drop =
                        raw_drop.min(MAX_PELVIS_DROP_RATIO * total_len) * contact.weight;
                    if clamped_drop > best_drop_m {
                        best_drop_m = clamped_drop;
                        best_drop_vec = vec3_scale(up, -clamped_drop);
                    }
                }
            }
        }

        if best_drop_m > 1e-6 {
            let local_shift =
                world_delta_to_translator_local(rig, &fk, actor_world_rot, best_drop_vec);
            *root_delta_m = vec3_add(*root_delta_m, local_shift);
            total_pelvis_drop_m += best_drop_m;
        }
    }

    // 4. Pass 2: Analytical 3D 2-Bone Soft-IK + Post-IK ROM Clamp + Bounded Re-Solve Loop.
    let mut soft_damped_contacts: BTreeSet<String> = pre_drop_soft_damped;
    let mut unreachable_ids: BTreeSet<String> = BTreeSet::new();
    let mut rom_limited_ids: BTreeSet<String> = BTreeSet::new();
    let mut iterations_used: u8 = 0;

    // Preserve pre-IK limb rotations so partial contact weight transfers blend cleanly.
    let pre_ik_rotations = local_rotations.to_vec();

    for iter in 0..MAX_RESOLVE_ITERATIONS {
        iterations_used = iter + 1;
        let fk_before =
            rig.compute_fk(*root_delta_m, local_rotations, actor_world_pos, actor_world_rot)?;
        let mut any_rom_broke_contact = false;
        let mut iter_drop_needed = 0.0_f32;
        let mut iter_drop_vec = [0.0_f32; 3];

        unreachable_ids.clear();
        rom_limited_ids.clear();

        for &idx in &active_indices {
            let contact = &contacts[idx];
            if !matches!(
                contact.kind,
                ContactKind::FootGround | ContactKind::Perch | ContactKind::OffhandGrip
            ) {
                continue;
            }
            let limb = resolve_limb_for_contact(contact, rom_table)?;
            if limb.bones.len() < 3 {
                return Err(SolverError::InvalidBindPose {
                    reason: format!(
                        "contact '{}' requires a 3-bone articulated chain for limb '{}', got {}",
                        contact.contact_id,
                        limb.id,
                        limb.bones.len()
                    ),
                });
            }

            let upper_idx = rig.bone_index(&limb.bones[0]).ok_or_else(|| SolverError::MissingBone {
                bone: limb.bones[0].clone(),
                context: format!("limb '{}'", limb.id),
            })?;
            let lower_idx = rig.bone_index(&limb.bones[1]).ok_or_else(|| SolverError::MissingBone {
                bone: limb.bones[1].clone(),
                context: format!("limb '{}'", limb.id),
            })?;
            let end_idx = rig.bone_index(&limb.bones[2]).ok_or_else(|| SolverError::MissingBone {
                bone: limb.bones[2].clone(),
                context: format!("limb '{}'", limb.id),
            })?;

            let hip_world = fk_before.transforms[upper_idx].position_m;
            let parent_rot = rig.parent_indices[upper_idx]
                .map(|p| fk_before.transforms[p].rotation)
                .unwrap_or(actor_world_rot);
            let normal = validated_normals[idx];

            // Compute desired end-bone orientation so sole offset maps cleanly to target_world_m.
            let target_end_world_rot = if matches!(contact.kind, ContactKind::OffhandGrip) {
                fk_before.transforms[end_idx].rotation
            } else {
                desired_foot_world_rotation(parent_rot, normal)
            };
            let ankle_goal = vec3_sub(
                contact.target_world_m,
                quat_rotate_vec3(target_end_world_rot, contact.sole_local_offset_m),
            );

            let ik_out = solve_two_bone_soft_ik(&TwoBoneSoftIkParams {
                limb_id: limb.id.clone(),
                hip_world_m: hip_world,
                parent_world_rot: parent_rot,
                upper_to_lower_local_m: rig.bones[lower_idx].pivot_local_m,
                lower_to_end_local_m: rig.bones[end_idx].pivot_local_m,
                lower_bind_rot: rig.bones[lower_idx].bind_local_rotation,
                target_world_m: ankle_goal,
                bend_sign: limb.bend_sign,
                pole_local: limb.pole_local,
                flexion_axis: limb.flexion_axis,
                flexion_range_rad: limb.flexion_range_rad,
                side: limb.side,
                belly_radius_m: contact.belly_radius_m,
                grounded: contact.grounded,
                tolerance_m: contact.tolerance_m,
            })?;

            if ik_out.soft_damped {
                soft_damped_contacts.insert(contact.contact_id.clone());
            }

            // Compute local end-bone rotation aligning sole to surface normal.
            let upper_world_rot =
                quat_normalize(quat_mul(parent_rot, ik_out.upper_local_rot)).unwrap_or(parent_rot);
            let lower_world_rot = quat_normalize(quat_mul(upper_world_rot, ik_out.lower_local_rot))
                .unwrap_or(upper_world_rot);
            let solved_end_local = if matches!(contact.kind, ContactKind::OffhandGrip) {
                pre_ik_rotations[end_idx]
            } else {
                quat_normalize(quat_mul(quat_conjugate(lower_world_rot), target_end_world_rot))
                    .unwrap_or(QUAT_IDENTITY)
            };

            // Blend by contact weight if < 1.0, then strictly clamp ALL 3 chain joints against ROM!
            let raw_upper = if contact.weight < 1.0 {
                quat_slerp(pre_ik_rotations[upper_idx], ik_out.upper_local_rot, contact.weight)
            } else {
                ik_out.upper_local_rot
            };
            let raw_lower = if contact.weight < 1.0 {
                quat_slerp(pre_ik_rotations[lower_idx], ik_out.lower_local_rot, contact.weight)
            } else {
                ik_out.lower_local_rot
            };
            let raw_end = if contact.weight < 1.0 {
                quat_slerp(pre_ik_rotations[end_idx], solved_end_local, contact.weight)
            } else {
                solved_end_local
            };

            let mut chain_rom_clamped = false;
            let mut end_rom_clamped = false;
            for (b_idx, q_cand) in [
                (upper_idx, raw_upper),
                (lower_idx, raw_lower),
                (end_idx, raw_end),
            ] {
                let bone = &rig.bones[b_idx];
                if let Some(limit) = rom_table.limit_for(&bone.name) {
                    let (q_clamped, detail) =
                        clamp_joint_rotation(&bone.name, bone.bind_local_rotation, q_cand, limit)?;
                    local_rotations[b_idx] = q_clamped;
                    if let Some(d) = detail {
                        chain_rom_clamped = true;
                        if b_idx == end_idx {
                            end_rom_clamped = true;
                        }
                        all_rom_clamps.insert(d.bone_name.clone(), d);
                    }
                } else {
                    local_rotations[b_idx] = q_cand;
                }
            }

            // If ankle/end ROM clamping tilted a non-zero sole offset, compensate the ankle
            // pivot target once using the actual ROM-clamped end orientation so the sole pad
            // still lands cleanly on the terrain without violating ankle ROM.
            if end_rom_clamped && vec3_len_sq(contact.sole_local_offset_m) > 1e-10 {
                let fk_mid = rig.compute_fk(
                    *root_delta_m,
                    local_rotations,
                    actor_world_pos,
                    actor_world_rot,
                )?;
                let actual_end_rot = fk_mid.transforms[end_idx].rotation;
                let comp_goal = vec3_sub(
                    contact.target_world_m,
                    quat_rotate_vec3(actual_end_rot, contact.sole_local_offset_m),
                );
                let comp_ik = solve_two_bone_soft_ik(&TwoBoneSoftIkParams {
                    limb_id: limb.id.clone(),
                    hip_world_m: hip_world,
                    parent_world_rot: parent_rot,
                    upper_to_lower_local_m: rig.bones[lower_idx].pivot_local_m,
                    lower_to_end_local_m: rig.bones[end_idx].pivot_local_m,
                    lower_bind_rot: rig.bones[lower_idx].bind_local_rotation,
                    target_world_m: comp_goal,
                    bend_sign: limb.bend_sign,
                    pole_local: limb.pole_local,
                    flexion_axis: limb.flexion_axis,
                    flexion_range_rad: limb.flexion_range_rad,
                    side: limb.side,
                    belly_radius_m: contact.belly_radius_m,
                    grounded: contact.grounded,
                    tolerance_m: contact.tolerance_m,
                })?;
                let comp_upper_w = quat_normalize(quat_mul(parent_rot, comp_ik.upper_local_rot))
                    .unwrap_or(parent_rot);
                let comp_lower_w =
                    quat_normalize(quat_mul(comp_upper_w, comp_ik.lower_local_rot))
                        .unwrap_or(comp_upper_w);
                let comp_end_local =
                    quat_normalize(quat_mul(quat_conjugate(comp_lower_w), target_end_world_rot))
                        .unwrap_or(QUAT_IDENTITY);
                let comp_upper = if contact.weight < 1.0 {
                    quat_slerp(pre_ik_rotations[upper_idx], comp_ik.upper_local_rot, contact.weight)
                } else {
                    comp_ik.upper_local_rot
                };
                let comp_lower = if contact.weight < 1.0 {
                    quat_slerp(pre_ik_rotations[lower_idx], comp_ik.lower_local_rot, contact.weight)
                } else {
                    comp_ik.lower_local_rot
                };
                let comp_end = if contact.weight < 1.0 {
                    quat_slerp(pre_ik_rotations[end_idx], comp_end_local, contact.weight)
                } else {
                    comp_end_local
                };
                for (b_idx, q_cand) in [
                    (upper_idx, comp_upper),
                    (lower_idx, comp_lower),
                    (end_idx, comp_end),
                ] {
                    let bone = &rig.bones[b_idx];
                    if let Some(limit) = rom_table.limit_for(&bone.name) {
                        let (q_clamped, detail) =
                            clamp_joint_rotation(&bone.name, bone.bind_local_rotation, q_cand, limit)?;
                        local_rotations[b_idx] = q_clamped;
                        if let Some(d) = detail {
                            all_rom_clamps.insert(d.bone_name.clone(), d);
                        }
                    } else {
                        local_rotations[b_idx] = q_cand;
                    }
                }
            }

            // Re-measure true FK position for this contact after ROM clamp!
            let fk_check =
                rig.compute_fk(*root_delta_m, local_rotations, actor_world_pos, actor_world_rot)?;
            let pad_world = pad_world_position(rig, &fk_check, end_idx, contact.sole_local_offset_m);
            let res_m = vec3_dist(pad_world, contact.target_world_m);

            if res_m > contact.tolerance_m {
                if !ik_out.reachable {
                    unreachable_ids.insert(contact.contact_id.clone());
                } else if chain_rom_clamped {
                    rom_limited_ids.insert(contact.contact_id.clone());
                    any_rom_broke_contact = true;
                    // If pelvis drop is permitted on grounded FootGround/Perch, nudge pelvis slightly
                    // along surface normal toward the target so ROM-clamped hip can close residual.
                    if allow_pelvis_drop
                        && !pelvis_pinned_by_support
                        && matches!(contact.kind, ContactKind::FootGround | ContactKind::Perch)
                    {
                        let remaining_budget =
                            (MAX_PELVIS_DROP_RATIO * ik_out.total_len_m - total_pelvis_drop_m)
                                .max(0.0);
                        let vertical_err = vec3_dot(vec3_sub(pad_world, contact.target_world_m), normal);
                        if vertical_err > 1e-4 && remaining_budget > 1e-4 {
                            let step = vertical_err.min(remaining_budget);
                            if step > iter_drop_needed {
                                iter_drop_needed = step;
                                iter_drop_vec = vec3_scale(normal, -step);
                            }
                        }
                    }
                } else {
                    unreachable_ids.insert(contact.contact_id.clone());
                }
            }
        }

        if !any_rom_broke_contact || iter_drop_needed <= 1e-5 {
            break;
        }
        let fk_cur =
            rig.compute_fk(*root_delta_m, local_rotations, actor_world_pos, actor_world_rot)?;
        let local_shift =
            world_delta_to_translator_local(rig, &fk_cur, actor_world_rot, iter_drop_vec);
        *root_delta_m = vec3_add(*root_delta_m, local_shift);
        total_pelvis_drop_m += iter_drop_needed;
    }

    // Final ROM safety sweep over all non-facial bones so ZERO ROM violations escape Stage 6.
    for rec in clamp_pose_rom(rig, rom_table, local_rotations, &facial_set)? {
        all_rom_clamps.insert(rec.bone_name.clone(), rec);
    }

    // Honest post-clamp FK measurement of every contact (active & inactive).
    let fk_final =
        rig.compute_fk(*root_delta_m, local_rotations, actor_world_pos, actor_world_rot)?;
    let mut results = Vec::with_capacity(contacts.len());
    let mut foot_residuals_m = BTreeMap::new();
    let mut max_contact_residual_m = 0.0_f32;
    let mut rejected_reasons = Vec::new();
    let mut has_unreachable = false;
    let mut has_rom_limited = false;

    for (idx, contact) in contacts.iter().enumerate() {
        let bone_idx = rig
            .bone_index(&contact.bone_name)
            .ok_or_else(|| SolverError::MissingBone {
                bone: contact.bone_name.clone(),
                context: format!("contact '{}'", contact.contact_id),
            })?;
        let solved_world = pad_world_position(rig, &fk_final, bone_idx, contact.sole_local_offset_m);
        let residual_m = if contact.grounded && contact.weight > 0.0 {
            if matches!(contact.kind, ContactKind::BellySupport) {
                let normal = validated_normals[idx];
                let desired_n =
                    vec3_dot(contact.target_world_m, normal) - contact.feather_compression_m;
                let solved_n = vec3_dot(solved_world, normal);
                (solved_n - desired_n).abs()
            } else {
                vec3_dist(solved_world, contact.target_world_m)
            }
        } else {
            0.0
        };

        let slip_m = if contact.grounded && contact.weight > 0.0 {
            prev_contact_world
                .get(&contact.contact_id)
                .map(|&prev| vec3_dist(solved_world, prev))
                .unwrap_or(0.0)
        } else {
            0.0
        };

        if contact.grounded && contact.weight > 0.0 {
            max_contact_residual_m = max_contact_residual_m.max(residual_m);
            if residual_m > contact.tolerance_m {
                if rom_limited_ids.contains(&contact.contact_id) {
                    has_rom_limited = true;
                    rejected_reasons.push(format!(
                        "rom_limited_contact:{}:residual_m={:.6}>tol_m={:.6}",
                        contact.contact_id, residual_m, contact.tolerance_m
                    ));
                } else {
                    has_unreachable = true;
                    rejected_reasons.push(format!(
                        "unreachable_contact:{}:residual_m={:.6}>tol_m={:.6}",
                        contact.contact_id, residual_m, contact.tolerance_m
                    ));
                }
            }
        }

        foot_residuals_m.insert(contact.contact_id.clone(), residual_m);
        results.push(ContactResult {
            contact_id: contact.contact_id.clone(),
            bone_name: contact.bone_name.clone(),
            grounded: contact.grounded,
            weight: contact.weight,
            target_world_m: contact.target_world_m,
            solved_world_m: solved_world,
            residual_m,
            slip_m,
        });
    }

    let support_status = if has_unreachable {
        SupportStatus::Unreachable
    } else if has_rom_limited {
        SupportStatus::RomLimited
    } else {
        SupportStatus::Satisfied
    };

    Ok(ContactSolveSummary {
        contacts: results,
        foot_residuals_m,
        max_contact_residual_m,
        pelvis_drop_m: total_pelvis_drop_m,
        support_status,
        rejected_reasons,
        rom_clamps: all_rom_clamps.into_values().collect(),
        re_solve_iterations: iterations_used,
        soft_damped_contacts: soft_damped_contacts.into_iter().collect(),
    })
}

#[inline]
fn wrap_angle_pi(mut rad: f32) -> f32 {
    let two_pi = std::f32::consts::TAU;
    while rad > std::f32::consts::PI {
        rad -= two_pi;
    }
    while rad < -std::f32::consts::PI {
        rad += two_pi;
    }
    rad
}

fn default_one() -> f32 {
    1.0
}

fn default_up() -> [f32; 3] {
    [0.0, 1.0, 0.0]
}

fn default_tolerance() -> f32 {
    MAX_CONTACT_RESIDUAL_M
}
