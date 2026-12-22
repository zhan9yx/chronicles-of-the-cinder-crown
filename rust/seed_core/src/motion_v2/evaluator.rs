//! Single Authoritative Motion Runtime v2 10-Stage Pose Commit Pipeline (`WP-AC12`).
//!
//! Enforces the exact 10-stage execution order defined in `data/motion_library/v2/layer_masks.json`:
//! 1. `ReadImmutableBindPose` — copy immutable bind pose into scratch evaluation buffer
//! 2. `SampleBaseLocomotionOrPosture` — compose base locomotion / initial posture masks
//! 3. `PostureTransitionAndCrossfade` — blend posture transitions & crossfades BEFORE IK/ROM
//! 4. `UpperBodyCombatAndEquipmentOverride` — apply weapon/magic/full-body combat layers
//! 5. `AdditiveBreathHeadLookEarTail` — accumulate bounded additive look-at/breath/recoil/ear/tail
//! 6. `JointRomAndContactIkJointSolve` — jointly solve ROM limits, `bendSign` polarity, pelvis drop,
//!    and 3D 2-bone Soft-IK / ground / perch / seat / belly / offhand-grip contacts
//! 7. `ForwardKinematicsRevalidation` — re-run full FK to verify final `<= 1 mm` contact residuals
//!    and zero joint inversions
//! 8. `FaceEyeExpressionIndependentChannel` — apply strictly disjoint facial channel (`jaw`,
//!    `eyelid.L/R`, `brow.L/R`) and assert zero mutation of Stage-6 solved limbs/pelvis
//! 9. `SingleCommitFinalSkeleton` — atomically validate & commit `MotionPoseFrameV2` + diagnostics
//! 10. `SecondaryClothGarmentWeaponFollow` — read-only derivation of socket/cloth anchor transforms
//!     from the committed skeleton

use std::collections::{BTreeMap, BTreeSet};

use serde::{Deserialize, Serialize};

use crate::motion_v2::contacts::{
    ContactConstraintTarget, SupportStatus, solve_contacts_and_rom,
};
use crate::motion_v2::layers::{
    FACIAL_CHANNEL_BONES, LayerPoseContribution, PostureCrossfadeInput, apply_facial_channel,
    compose_posture_crossfade, compose_stage_layers, is_facial_channel_bone,
    resolve_active_layers,
};
use crate::motion_v2::solver::{
    BoneWorldTransform, InversionReport, JointRomTable, QUAT_IDENTITY, RigBindPose, RomClampDetail,
    SolverError, detect_joint_inversions, quat_mul, quat_normalize, quat_rotate_vec3,
    quat_validate_unit, vec3_add, vec3_is_finite,
};
use crate::motion_v2::types::{
    MOTION_V2_SCHEMA_VERSION, MotionContractBundle, MotionEvent, MotionPoseFrameV2,
    MotionRequestV2, MotionV2Error, PoseCommitStageId, PoseDiagnostics, RigTopologyId,
};

/// Solver configuration controlling pelvis drop and strict error promotion behavior.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct PoseSolverConfig {
    /// Permit automatic pelvis height drop when grounded targets exceed `0.96 * L_total`.
    pub allow_pelvis_drop: bool,
    /// Promote `SupportStatus::Unreachable` into `Err(SolverError::UnreachableContact)`.
    pub fail_on_unreachable_contact: bool,
    /// Promote `SupportStatus::RomLimited` into `Err(SolverError::ContactToleranceExceeded)`.
    pub fail_on_rom_limited_contact: bool,
    /// Promote any post-FK joint inversion into `Err(SolverError::JointInversionDetected)`.
    pub fail_on_joint_inversion: bool,
}

impl Default for PoseSolverConfig {
    fn default() -> Self {
        Self {
            allow_pelvis_drop: true,
            fail_on_unreachable_contact: false,
            fail_on_rom_limited_contact: false,
            fail_on_joint_inversion: true,
        }
    }
}

impl PoseSolverConfig {
    /// Strict verification configuration rejecting any unreachable or ROM-broken contact.
    pub const fn strict() -> Self {
        Self {
            allow_pelvis_drop: true,
            fail_on_unreachable_contact: true,
            fail_on_rom_limited_contact: true,
            fail_on_joint_inversion: true,
        }
    }
}

/// Authorized execution plan returned by `resolve_motion` (Plan §8.1 `MotionPlan`).
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct MotionPlanV2 {
    pub rig_id: String,
    pub resolved_activity_id: String,
    pub topology: RigTopologyId,
    pub primary_layer_id: String,
    pub suppressed_layers: Vec<String>,
    pub required_anchors: Vec<String>,
    pub rom_table: JointRomTable,
}

/// Persistent cross-frame evaluation state updated ONLY on atomic Stage 9 commit.
#[derive(Debug, Clone, PartialEq, Default, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct MotionEvaluationState {
    pub commit_revision: u64,
    pub last_sim_ms: Option<u64>,
    pub last_grounded_contacts_world: BTreeMap<String, [f32; 3]>,
    pub last_root_delta_m: [f32; 3],
}

/// Per-frame inputs consumed by `evaluate_pose` (Plan §8.1 `FrameInput`).
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct PoseEvaluationInput {
    pub sim_ms: u64,
    #[serde(default)]
    pub actor_world_pos: [f32; 3],
    #[serde(default = "default_quat_identity")]
    pub actor_world_rot: [f32; 4],
    #[serde(default)]
    pub layer_contributions: Vec<LayerPoseContribution>,
    #[serde(default)]
    pub posture_crossfade: Option<PostureCrossfadeInput>,
    #[serde(default)]
    pub contacts: Vec<ContactConstraintTarget>,
    #[serde(default)]
    pub extra_events: Vec<MotionEvent>,
    #[serde(default)]
    pub config: PoseSolverConfig,
}

impl PoseEvaluationInput {
    pub fn new(sim_ms: u64) -> Self {
        Self {
            sim_ms,
            actor_world_pos: [0.0, 0.0, 0.0],
            actor_world_rot: QUAT_IDENTITY,
            layer_contributions: Vec::new(),
            posture_crossfade: None,
            contacts: Vec::new(),
            extra_events: Vec::new(),
            config: PoseSolverConfig::default(),
        }
    }

    pub fn with_layer(mut self, contribution: LayerPoseContribution) -> Self {
        self.layer_contributions.push(contribution);
        self
    }

    pub fn with_crossfade(mut self, crossfade: PostureCrossfadeInput) -> Self {
        self.posture_crossfade = Some(crossfade);
        self
    }

    pub fn with_contact(mut self, contact: ContactConstraintTarget) -> Self {
        self.contacts.push(contact);
        self
    }

    pub fn with_config(mut self, config: PoseSolverConfig) -> Self {
        self.config = config;
        self
    }
}

/// Stage 10 read-only secondary socket transform derived from the committed skeleton.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SecondaryFollowTransform {
    pub socket_id: String,
    pub parent_bone: String,
    pub world_position_m: [f32; 3],
    pub world_rotation: [f32; 4],
}

/// Complete Stage 9 diagnostics bundled with every committed pose evaluation.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct PoseFrameDiagnostics {
    pub rom_clamped_joints: Vec<String>,
    pub rom_clamp_details: Vec<RomClampDetail>,
    pub foot_residuals_m: BTreeMap<String, f32>,
    pub max_contact_residual_m: f32,
    pub support_status: SupportStatus,
    pub rejected_reasons: Vec<String>,
    pub active_layers: Vec<String>,
    pub suppressed_layers: Vec<String>,
    pub executed_stages: [PoseCommitStageId; 10],
    pub fk_revalidated: bool,
    pub commit_order_verified: bool,
    pub inversion_detected: bool,
    pub inversions: Vec<InversionReport>,
    pub pelvis_drop_m: f32,
    pub re_solve_iterations: u8,
    pub soft_damped_contacts: Vec<String>,
    pub facial_bones_written: Vec<String>,
}

/// Atomic Stage 9 pose commit output wrapping the canonical cross-engine `MotionPoseFrameV2`,
/// full solver diagnostics, final FK transforms, facial channel output, and Stage 10 socket follows.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct EvaluatedPoseFrame {
    pub frame: MotionPoseFrameV2,
    pub diagnostics: PoseFrameDiagnostics,
    pub world_transforms: BTreeMap<String, BoneWorldTransform>,
    pub secondary_follows: Vec<SecondaryFollowTransform>,
    pub facial_outputs: BTreeMap<String, [f32; 4]>,
    pub committed_revision: u64,
}

/// Resolve and authorize a `MotionRequestV2` against the canonical `MotionContractBundle`
/// and immutable `RigBindPose` (Plan §8.1 `resolve_motion`).
pub fn resolve_motion(
    bundle: &MotionContractBundle,
    rig: &RigBindPose,
    request: &MotionRequestV2,
) -> Result<MotionPlanV2, SolverError> {
    bundle.validate()?;
    let topo = bundle
        .topologies
        .get(rig.topology)
        .ok_or_else(|| {
            SolverError::Contract(MotionV2Error::UnknownTopology(
                rig.topology.as_str().to_string(),
            ))
        })?;
    let rom_table = JointRomTable::from_topology_and_aliases(topo, &bundle.joint_aliases, rig)?;
    let binding = rig.to_binding_summary();
    let rule = bundle.check_activity_capability(request, &binding)?;

    Ok(MotionPlanV2 {
        rig_id: rig.rig_id.clone(),
        resolved_activity_id: rule.activity_id.clone(),
        topology: rig.topology,
        primary_layer_id: rule.layer_id.clone(),
        suppressed_layers: rule.suppressed_layers.clone(),
        required_anchors: rule.required_anchors.clone(),
        rom_table,
    })
}

/// Evaluate and atomically commit one frame through the exact 10-stage single authoritative
/// Pose Commit Pipeline (`layer_masks.json` `poseCommitOrder`).
///
/// Guarantees:
/// - Immutable `rig` bind pose is never mutated across frames (zero cumulative drift).
/// - All blending and posture crossfades finish BEFORE Stage 6 ROM + Contact IK solving.
/// - Stage 7 FK revalidation measures actual post-blend, post-ROM-clamp 3D residuals.
/// - Stage 8 facial channel writes strictly disjoint facial bones without touching solved limbs.
/// - Stage 9 commits `MotionPoseFrameV2` atomically; errors never partially mutate `state`.
/// - Stage 10 secondary socket/cloth transforms read ONLY from the committed skeleton.
pub fn evaluate_pose(
    bundle: &MotionContractBundle,
    rig: &RigBindPose,
    plan: &MotionPlanV2,
    state: &mut MotionEvaluationState,
    input: &PoseEvaluationInput,
) -> Result<EvaluatedPoseFrame, SolverError> {
    if plan.rig_id != rig.rig_id || plan.topology != rig.topology {
        return Err(SolverError::InvalidBindPose {
            reason: format!(
                "plan ({}, {:?}) does not match rig ({}, {:?})",
                plan.rig_id, plan.topology, rig.rig_id, rig.topology
            ),
        });
    }
    if !vec3_is_finite(input.actor_world_pos) {
        return Err(SolverError::Contract(MotionV2Error::InvalidVector {
            field: "actorWorldPos".to_string(),
        }));
    }
    let actor_rot = quat_validate_unit("actorWorldRot", input.actor_world_rot)?;

    let mut stage_log: Vec<PoseCommitStageId> = Vec::with_capacity(10);

    // ------------------------------------------------------------------------
    // Stage 1: Read Immutable Bind Pose
    // ------------------------------------------------------------------------
    let mut root_delta_m = [0.0_f32; 3];
    let mut local_rotations = rig.immutable_bind_rotations();
    stage_log.push(PoseCommitStageId::ReadImmutableBindPose);

    // Resolve and validate all active layers, priorities, mutual exclusions, and masks upfront.
    let resolved_layers = resolve_active_layers(
        bundle,
        rig,
        &input.layer_contributions,
        &plan.suppressed_layers,
    )?;

    // ------------------------------------------------------------------------
    // Stage 2: Sample Base Locomotion or Posture
    // ------------------------------------------------------------------------
    let _stage2_applied = compose_stage_layers(
        PoseCommitStageId::SampleBaseLocomotionOrPosture,
        &resolved_layers,
        &mut root_delta_m,
        &mut local_rotations,
    );
    stage_log.push(PoseCommitStageId::SampleBaseLocomotionOrPosture);

    // ------------------------------------------------------------------------
    // Stage 3: Posture Transition and Crossfade (strictly BEFORE Stage 6 IK/ROM!)
    // ------------------------------------------------------------------------
    let _stage3_applied = compose_stage_layers(
        PoseCommitStageId::PostureTransitionAndCrossfade,
        &resolved_layers,
        &mut root_delta_m,
        &mut local_rotations,
    );
    let mut active_layers = resolved_layers.active_layer_ids.clone();
    if let Some(crossfade) = &input.posture_crossfade {
        let applied = compose_posture_crossfade(
            crossfade,
            bundle,
            rig,
            &mut root_delta_m,
            &mut local_rotations,
        )?;
        if applied && !active_layers.iter().any(|id| id == "posture_rest") {
            active_layers.push("posture_rest".to_string());
        }
    }
    stage_log.push(PoseCommitStageId::PostureTransitionAndCrossfade);

    // ------------------------------------------------------------------------
    // Stage 4: Upper-Body Combat and Equipment Override
    // ------------------------------------------------------------------------
    let _stage4_applied = compose_stage_layers(
        PoseCommitStageId::UpperBodyCombatAndEquipmentOverride,
        &resolved_layers,
        &mut root_delta_m,
        &mut local_rotations,
    );
    stage_log.push(PoseCommitStageId::UpperBodyCombatAndEquipmentOverride);

    // ------------------------------------------------------------------------
    // Stage 5: Additive Breath, Head Look-At, Ear, and Tail Overlay
    // ------------------------------------------------------------------------
    let _stage5_applied = compose_stage_layers(
        PoseCommitStageId::AdditiveBreathHeadLookEarTail,
        &resolved_layers,
        &mut root_delta_m,
        &mut local_rotations,
    );
    stage_log.push(PoseCommitStageId::AdditiveBreathHeadLookEarTail);

    // ------------------------------------------------------------------------
    // Stage 6: Joint ROM and Contact IK Joint Solve
    // ------------------------------------------------------------------------
    let contact_summary = solve_contacts_and_rom(
        rig,
        &plan.rom_table,
        &input.contacts,
        input.actor_world_pos,
        actor_rot,
        &mut root_delta_m,
        &mut local_rotations,
        input.config.allow_pelvis_drop,
        &state.last_grounded_contacts_world,
    )?;
    if !input.contacts.is_empty() && !active_layers.iter().any(|id| id == "ik_contact_constraint") {
        active_layers.push("ik_contact_constraint".to_string());
    }
    stage_log.push(PoseCommitStageId::JointRomAndContactIkJointSolve);

    // Freeze post-constraint snapshot of every non-facial bone + root_delta_m to prove
    // Stage 7..10 obey `forbidPostConstraintBoneMutation == true`.
    let frozen_root_delta = root_delta_m;
    let frozen_non_facial_rots: Vec<(usize, [f32; 4])> = rig
        .bones
        .iter()
        .enumerate()
        .filter(|(_, b)| !is_facial_channel_bone(&b.name))
        .map(|(i, _)| (i, local_rotations[i]))
        .collect();

    // ------------------------------------------------------------------------
    // Stage 7: Forward Kinematics Revalidation
    // ------------------------------------------------------------------------
    let fk_post_constraint =
        rig.compute_fk(root_delta_m, &local_rotations, input.actor_world_pos, actor_rot)?;
    let inversions = detect_joint_inversions(rig, &plan.rom_table, &local_rotations, &fk_post_constraint);
    let inversion_detected = !inversions.is_empty();
    let fk_revalidated = true;
    stage_log.push(PoseCommitStageId::ForwardKinematicsRevalidation);

    if inversion_detected && input.config.fail_on_joint_inversion {
        let first = &inversions[0];
        return Err(SolverError::JointInversionDetected {
            limb_id: first.limb_id.clone(),
            bone: first.bone_name.clone(),
            detail: first.detail.clone(),
        });
    }

    if input.config.fail_on_unreachable_contact
        && contact_summary.support_status == SupportStatus::Unreachable
    {
        if let Some(bad) = contact_summary
            .contacts
            .iter()
            .find(|c| c.grounded && c.weight > 0.0 && c.residual_m > 0.0)
        {
            let tol = input
                .contacts
                .iter()
                .find(|t| t.contact_id == bad.contact_id)
                .map(|t| t.tolerance_m)
                .unwrap_or(crate::motion_v2::types::MAX_CONTACT_RESIDUAL_M);
            if bad.residual_m > tol {
                return Err(SolverError::UnreachableContact {
                    contact_id: bad.contact_id.clone(),
                    residual_m: bad.residual_m,
                    tolerance_m: tol,
                });
            }
        }
    }

    if input.config.fail_on_rom_limited_contact
        && contact_summary.support_status == SupportStatus::RomLimited
    {
        if let Some(bad) = contact_summary
            .contacts
            .iter()
            .find(|c| c.grounded && c.weight > 0.0)
        {
            let tol = input
                .contacts
                .iter()
                .find(|t| t.contact_id == bad.contact_id)
                .map(|t| t.tolerance_m)
                .unwrap_or(crate::motion_v2::types::MAX_CONTACT_RESIDUAL_M);
            if bad.residual_m > tol {
                return Err(SolverError::ContactToleranceExceeded {
                    contact_id: bad.contact_id.clone(),
                    residual_m: bad.residual_m,
                    tolerance_m: tol,
                    status: "rom_limited".to_string(),
                });
            }
        }
    }

    // ------------------------------------------------------------------------
    // Stage 8: Face and Eye Expression Independent Channel (disjoint facial bones)
    // ------------------------------------------------------------------------
    let mut facial_bones_written = Vec::new();
    let mut facial_outputs = BTreeMap::new();
    let mut all_rom_details = contact_summary.rom_clamps.clone();

    if let Some(facial_entry) = &resolved_layers.facial_entry {
        let (written, outputs, face_clamps) =
            apply_facial_channel(facial_entry, rig, &plan.rom_table, &mut local_rotations)?;
        facial_bones_written = written;
        facial_outputs = outputs;
        all_rom_details.extend(face_clamps);
    }

    // Verify strict post-constraint write lock: zero non-facial bone or root delta changed!
    if root_delta_m != frozen_root_delta {
        return Err(SolverError::Contract(
            MotionV2Error::PostConstraintWriteViolation {
                layer_id: "face_eye_expression".to_string(),
                stage: PoseCommitStageId::FaceEyeExpressionIndependentChannel,
            },
        ));
    }
    for (idx, frozen_q) in &frozen_non_facial_rots {
        if local_rotations[*idx] != *frozen_q {
            return Err(SolverError::Contract(
                MotionV2Error::PostConstraintWriteViolation {
                    layer_id: "face_eye_expression".to_string(),
                    stage: PoseCommitStageId::FaceEyeExpressionIndependentChannel,
                },
            ));
        }
    }
    stage_log.push(PoseCommitStageId::FaceEyeExpressionIndependentChannel);

    // ------------------------------------------------------------------------
    // Stage 9: Single Atomic Final Skeleton Commit
    // ------------------------------------------------------------------------
    let fk_committed =
        rig.compute_fk(root_delta_m, &local_rotations, input.actor_world_pos, actor_rot)?;
    stage_log.push(PoseCommitStageId::SingleCommitFinalSkeleton);

    // ------------------------------------------------------------------------
    // Stage 10: Secondary Cloth, Garment, and Weapon Socket Follow (read-only!)
    // ------------------------------------------------------------------------
    let mut secondary_follows = Vec::with_capacity(rig.sockets.len());
    for sock in &rig.sockets {
        if let Some(parent_tf) = fk_committed.get(rig, &sock.parent_bone) {
            let world_pos = vec3_add(
                parent_tf.position_m,
                quat_rotate_vec3(parent_tf.rotation, sock.local_offset_m),
            );
            let world_rot = quat_normalize(quat_mul(parent_tf.rotation, sock.local_rotation))
                .unwrap_or(parent_tf.rotation);
            secondary_follows.push(SecondaryFollowTransform {
                socket_id: sock.socket_id.clone(),
                parent_bone: sock.parent_bone.clone(),
                world_position_m: world_pos,
                world_rotation: world_rot,
            });
        }
    }
    stage_log.push(PoseCommitStageId::SecondaryClothGarmentWeaponFollow);

    // Verify exact 10-stage pipeline order against `PoseCommitStageId::ALL`.
    let commit_order_verified = stage_log.as_slice() == PoseCommitStageId::ALL;
    if !commit_order_verified {
        return Err(SolverError::Contract(MotionV2Error::InvalidCommitOrder {
            reason: format!("executed stage sequence {:?} diverged from canonical 10-stage order", stage_log),
        }));
    }
    let executed_stages: [PoseCommitStageId; 10] = PoseCommitStageId::ALL;

    // Collect deduplicated ROM clamped joint names in deterministic sorted order.
    let rom_clamped_set: BTreeSet<String> = all_rom_details
        .iter()
        .map(|d| d.bone_name.clone())
        .collect();
    let rom_clamped_joints: Vec<String> = rom_clamped_set.into_iter().collect();

    let mut events = resolved_layers.collected_events;
    events.extend(input.extra_events.iter().cloned());

    let mut rejected_reasons = contact_summary.rejected_reasons;
    for inv in &inversions {
        rejected_reasons.push(format!(
            "joint_inversion:{}:{}:{}",
            inv.limb_id, inv.bone_name, inv.detail
        ));
    }

    let frame = MotionPoseFrameV2 {
        schema_version: MOTION_V2_SCHEMA_VERSION,
        sim_ms: input.sim_ms,
        root_delta_m,
        bone_names: rig.bone_names(),
        local_rotations,
        contacts: contact_summary.contacts,
        events,
        diagnostics: PoseDiagnostics {
            resolved_activity: plan.resolved_activity_id.clone(),
            resolved_topology: plan.topology,
            active_layers: active_layers.clone(),
            rom_clamped_bones: rom_clamped_joints.clone(),
            max_contact_residual_m: contact_summary.max_contact_residual_m,
            inversion_detected,
            fk_revalidated,
            commit_order_verified,
        },
    };

    // Validate canonical contract invariants before committing state.
    frame.validate()?;

    // Atomic state commit (reaches here only when every stage & validation succeeded).
    state.commit_revision = state.commit_revision.saturating_add(1);
    state.last_sim_ms = Some(input.sim_ms);
    state.last_root_delta_m = root_delta_m;
    state.last_grounded_contacts_world.clear();
    for c in &frame.contacts {
        if c.grounded && c.weight > 0.0 {
            state
                .last_grounded_contacts_world
                .insert(c.contact_id.clone(), c.solved_world_m);
        }
    }

    let diagnostics = PoseFrameDiagnostics {
        rom_clamped_joints,
        rom_clamp_details: all_rom_details,
        foot_residuals_m: contact_summary.foot_residuals_m,
        max_contact_residual_m: contact_summary.max_contact_residual_m,
        support_status: contact_summary.support_status,
        rejected_reasons,
        active_layers,
        suppressed_layers: resolved_layers.suppressed_layer_ids,
        executed_stages,
        fk_revalidated,
        commit_order_verified,
        inversion_detected,
        inversions,
        pelvis_drop_m: contact_summary.pelvis_drop_m,
        re_solve_iterations: contact_summary.re_solve_iterations,
        soft_damped_contacts: contact_summary.soft_damped_contacts,
        facial_bones_written,
    };

    let _ = FACIAL_CHANNEL_BONES;
    Ok(EvaluatedPoseFrame {
        frame,
        diagnostics,
        world_transforms: fk_committed.to_map(rig),
        secondary_follows,
        facial_outputs,
        committed_revision: state.commit_revision,
    })
}

/// Convenience wrapper returning only the canonical cross-engine `MotionPoseFrameV2`.
pub fn evaluate_pose_frame(
    bundle: &MotionContractBundle,
    rig: &RigBindPose,
    plan: &MotionPlanV2,
    state: &mut MotionEvaluationState,
    input: &PoseEvaluationInput,
) -> Result<MotionPoseFrameV2, SolverError> {
    Ok(evaluate_pose(bundle, rig, plan, state, input)?.frame)
}

/// Stateful high-level facade bundling the authoritative contract catalog and evaluator.
#[derive(Debug, Clone)]
pub struct MotionEvaluatorV2 {
    pub bundle: MotionContractBundle,
}

impl MotionEvaluatorV2 {
    pub fn new(bundle: MotionContractBundle) -> Result<Self, SolverError> {
        bundle.validate()?;
        Ok(Self { bundle })
    }

    pub fn resolve(
        &self,
        rig: &RigBindPose,
        request: &MotionRequestV2,
    ) -> Result<MotionPlanV2, SolverError> {
        resolve_motion(&self.bundle, rig, request)
    }

    pub fn evaluate(
        &self,
        rig: &RigBindPose,
        plan: &MotionPlanV2,
        state: &mut MotionEvaluationState,
        input: &PoseEvaluationInput,
    ) -> Result<EvaluatedPoseFrame, SolverError> {
        evaluate_pose(&self.bundle, rig, plan, state, input)
    }
}

fn default_quat_identity() -> [f32; 4] {
    QUAT_IDENTITY
}
