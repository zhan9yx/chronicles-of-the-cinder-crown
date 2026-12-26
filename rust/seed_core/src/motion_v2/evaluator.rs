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
    CreatureArchetypeKey, MOTION_V2_SCHEMA_VERSION, MotionContractBundle, MotionEvent,
    MotionPoseFrameV2, MotionRequestV2, MotionV2Error, PoseCommitStageId, PoseDiagnostics,
    RigTopologyId, SpeciesAuthenticClipId, species_clip_spec,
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

/// Deterministic species-authentic wild monster pose sample mirroring JS
/// `CreatureActions.applySpeciesAuthenticPose` and Godot `creature_animator.gd`.
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SpeciesPoseSample {
    pub clip: SpeciesAuthenticClipId,
    pub archetype: CreatureArchetypeKey,
    pub t_sec: f32,
    pub u: f32,
    pub pelvis_offset_m: [f32; 3],
    pub pelvis_euler_rad: [f32; 3],
    pub torso_euler_rad: [f32; 3],
    pub head_euler_rad: [f32; 3],
    pub jaw_open_rad: f32,
    pub ear_rx_rad: f32,
    pub arm_l_upper_rx_rad: f32,
    pub arm_r_upper_rx_rad: f32,
    pub elbow_l_rx_rad: f32,
    pub elbow_r_rx_rad: f32,
    pub limb_stride_rad: f32,
    pub leg_lower_flex_rad: f32,
    pub leg_splay_rad: f32,
    pub wing_flap_rad: f32,
    pub wing_unfold: f32,
    pub tail_yaw_rad: f32,
    pub tail_pitch_rad: f32,
    pub gel_scale: [f32; 3],
    pub finite: bool,
}

impl SpeciesPoseSample {
    /// Euclidean motion energy magnitude relative to neutral bind pose.
    pub fn delta_magnitude(&self) -> f32 {
        let mut sq = 0.0_f32;
        for v in self.pelvis_offset_m {
            sq += v * v;
        }
        for v in self.pelvis_euler_rad {
            sq += v * v;
        }
        for v in self.torso_euler_rad {
            sq += v * v;
        }
        for v in self.head_euler_rad {
            sq += v * v;
        }
        sq += self.jaw_open_rad * self.jaw_open_rad;
        sq += self.ear_rx_rad * self.ear_rx_rad;
        sq += self.arm_l_upper_rx_rad * self.arm_l_upper_rx_rad;
        sq += self.arm_r_upper_rx_rad * self.arm_r_upper_rx_rad;
        sq += self.elbow_l_rx_rad * self.elbow_l_rx_rad;
        sq += self.elbow_r_rx_rad * self.elbow_r_rx_rad;
        sq += self.limb_stride_rad * self.limb_stride_rad;
        sq += self.leg_lower_flex_rad * self.leg_lower_flex_rad;
        sq += self.leg_splay_rad * self.leg_splay_rad;
        sq += self.wing_flap_rad * self.wing_flap_rad;
        sq += self.tail_yaw_rad * self.tail_yaw_rad;
        sq += self.tail_pitch_rad * self.tail_pitch_rad;
        for s in self.gel_scale {
            let d = s - 1.0;
            sq += d * d;
        }
        sq.sqrt()
    }

    /// Distance between two sampled pose frames.
    pub fn distance_to(&self, other: &Self) -> f32 {
        let mut sq = 0.0_f32;
        for i in 0..3 {
            let dp = self.pelvis_offset_m[i] - other.pelvis_offset_m[i];
            let dr = self.pelvis_euler_rad[i] - other.pelvis_euler_rad[i];
            let dt = self.torso_euler_rad[i] - other.torso_euler_rad[i];
            let dh = self.head_euler_rad[i] - other.head_euler_rad[i];
            let ds = self.gel_scale[i] - other.gel_scale[i];
            sq += dp * dp + dr * dr + dt * dt + dh * dh + ds * ds;
        }
        sq += (self.jaw_open_rad - other.jaw_open_rad).powi(2);
        sq += (self.ear_rx_rad - other.ear_rx_rad).powi(2);
        sq += (self.arm_l_upper_rx_rad - other.arm_l_upper_rx_rad).powi(2);
        sq += (self.arm_r_upper_rx_rad - other.arm_r_upper_rx_rad).powi(2);
        sq += (self.elbow_l_rx_rad - other.elbow_l_rx_rad).powi(2);
        sq += (self.elbow_r_rx_rad - other.elbow_r_rx_rad).powi(2);
        sq += (self.limb_stride_rad - other.limb_stride_rad).powi(2);
        sq += (self.leg_lower_flex_rad - other.leg_lower_flex_rad).powi(2);
        sq += (self.leg_splay_rad - other.leg_splay_rad).powi(2);
        sq += (self.wing_flap_rad - other.wing_flap_rad).powi(2);
        sq += (self.tail_yaw_rad - other.tail_yaw_rad).powi(2);
        sq += (self.tail_pitch_rad - other.tail_pitch_rad).powi(2);
        sq.sqrt()
    }
}

fn sp_smooth(v: f32) -> f32 {
    if v <= 0.0 {
        0.0
    } else if v >= 1.0 {
        1.0
    } else {
        v * v * (3.0 - 2.0 * v)
    }
}

fn sp_bell(u: f32, start: f32, end: f32) -> f32 {
    if u <= start || u >= end || end <= start {
        return 0.0;
    }
    (std::f32::consts::PI * ((u - start) / (end - start))).sin()
}

fn sp_phase01(t_sec: f32, dur: f32) -> f32 {
    if !t_sec.is_finite() || !dur.is_finite() || dur <= 1e-6 {
        return 0.0;
    }
    let m = t_sec % dur;
    (if m < 0.0 { m + dur } else { m }) / dur
}

/// Evaluate any of the 17 species-authentic wild monster clips deterministically
/// with strict joint-limit, elbow-polarity, knee-flexion, and ground-floor safety.
pub fn evaluate_species_authentic_pose(
    clip: SpeciesAuthenticClipId,
    t_sec: f32,
    archetype: CreatureArchetypeKey,
    height_m: f32,
    length_m: f32,
) -> SpeciesPoseSample {
    let pi = std::f32::consts::PI;
    let tau = std::f32::consts::TAU;
    let spec = species_clip_spec(clip);
    let safe_t = if t_sec.is_finite() { t_sec } else { 0.0 };
    let h = if height_m.is_finite() {
        height_m.max(0.05)
    } else {
        1.0
    };
    let l = if length_m.is_finite() {
        length_m.max(0.05)
    } else {
        h
    };
    let lunge_l = if archetype == CreatureArchetypeKey::Biped {
        l.max(0.45 * h)
    } else {
        l
    };
    let u = sp_phase01(safe_t, spec.duration_sec);
    let phi = u * tau;

    let mut pelvis_offset_m = [0.0_f32; 3];
    let pelvis_euler_rad: [f32; 3];
    let mut torso_euler_rad = [0.0_f32; 3];
    let mut head_euler_rad = [0.0_f32; 3];
    let mut jaw_open_rad = 0.0_f32;
    let mut ear_rx_rad = 0.0_f32;
    let mut arm_l_upper_rx_rad = 0.0_f32;
    let mut arm_r_upper_rx_rad = 0.0_f32;
    let mut elbow_l_rx_rad = 0.0_f32;
    let mut elbow_r_rx_rad = 0.0_f32;
    let mut limb_stride_rad = 0.0_f32;
    let mut leg_lower_flex_rad = 0.0_f32;
    let mut leg_splay_rad = 0.0_f32;
    let mut wing_flap_rad = 0.0_f32;
    let mut wing_unfold = 0.0_f32;
    let mut tail_yaw_rad = 0.0_f32;
    let mut tail_pitch_rad = 0.0_f32;
    let mut gel_scale = [1.0_f32, 1.0, 1.0];

    match clip {
        SpeciesAuthenticClipId::WolfSnarlStalk => {
            let snarl = 0.5 + 0.5 * (2.0 * phi - 0.4).sin();
            pelvis_offset_m = [
                0.0,
                -(0.06_f32.min(0.08 * h)) * (0.85 + 0.15 * (2.0 * phi).cos()),
                0.045 * l * phi.sin(),
            ];
            pelvis_euler_rad = [
                0.10 + 0.04 * (2.0 * phi).cos(),
                0.11 * phi.sin(),
                0.05 * phi.cos(),
            ];
            torso_euler_rad = [
                -0.09 - 0.04 * snarl,
                -0.14 * phi.sin(),
                -0.05 * phi.cos(),
            ];
            head_euler_rad = [
                0.10 - 0.08 * snarl,
                0.14 * (phi + 0.3).sin(),
                0.06 * (2.0 * phi).cos(),
            ];
            jaw_open_rad = 0.16 + 0.24 * snarl;
            ear_rx_rad = 0.32 + 0.08 * snarl;
            limb_stride_rad = 0.28 * phi.sin();
            leg_lower_flex_rad = 0.38 + 0.16 * (-phi.sin()).max(0.0);
            tail_pitch_rad = 0.14 + 0.05 * snarl;
            tail_yaw_rad = 0.24 * phi.sin();
        }
        SpeciesAuthenticClipId::BearRearRoar => {
            let rear = 0.20 + 0.80 * (pi * u).sin().max(0.0).powf(0.78);
            let bellow = (6.0 * pi * u).sin() * rear;
            let swipe = (4.0 * pi * u).sin() * rear;
            let py = if archetype == CreatureArchetypeKey::Biped {
                0.0
            } else {
                -(0.025_f32.min(0.02 * h)) * rear
            };
            pelvis_offset_m = [0.0, py, -0.06 * l * rear];
            pelvis_euler_rad = [
                (if archetype == CreatureArchetypeKey::Biped {
                    -0.22
                } else {
                    -0.62
                }) * rear,
                0.14 * swipe,
                0.06 * bellow,
            ];
            torso_euler_rad = [-0.32 * rear, 0.16 * swipe, 0.0];
            head_euler_rad = [-0.34 * rear, 0.18 * bellow, 0.0];
            jaw_open_rad = 0.15 + 0.54 * rear * (0.86 + 0.14 * (10.0 * pi * u).sin());
            ear_rx_rad = 0.24 * rear;
            arm_l_upper_rx_rad = -1.05 * rear - 0.22 * swipe;
            arm_r_upper_rx_rad = -1.05 * rear + 0.22 * swipe;
            elbow_l_rx_rad = -0.58 * rear;
            elbow_r_rx_rad = -0.58 * rear;
            leg_lower_flex_rad = 0.32 * rear;
            leg_splay_rad = 0.18 * rear;
            tail_pitch_rad = 0.24 * rear;
        }
        SpeciesAuthenticClipId::BoarMudWallow => {
            let roll = phi.sin();
            let shake = (3.0 * phi).sin();
            let bob = (2.0 * phi).sin();
            pelvis_offset_m = [
                0.0,
                -(0.08_f32.min(0.10 * h)) * (0.68 + 0.32 * (0.5 + 0.5 * bob)),
                0.0,
            ];
            pelvis_euler_rad = [0.16 + 0.08 * bob, 0.14 * phi.cos(), 0.24 * roll];
            torso_euler_rad = [0.12, 0.16 * phi.cos(), 0.18 * (phi + 0.4).sin()];
            head_euler_rad = [0.34 + 0.14 * bob, 0.30 * shake, 0.18 * (3.0 * phi).cos()];
            jaw_open_rad = 0.08 + 0.17 * (0.5 + 0.5 * shake);
            ear_rx_rad = 0.24 * (3.0 * phi + 0.5).sin();
            limb_stride_rad = 0.22 * bob;
            leg_lower_flex_rad = 0.46;
            leg_splay_rad = 0.16 * (0.5 + 0.5 * roll);
            tail_yaw_rad = 0.42 * (4.0 * phi).sin();
            tail_pitch_rad = 0.18;
        }
        SpeciesAuthenticClipId::SlimeSplitPulse => {
            let (sx, sy, sz, oy, rz) = if u < 0.36 {
                let k = sp_smooth(u / 0.36);
                (
                    1.0 + 0.36 * k,
                    1.0 - 0.25 * k,
                    1.0 - 0.08 * k,
                    0.0,
                    0.08 * (pi * k).sin(),
                )
            } else if u < 0.62 {
                let k = sp_smooth((u - 0.36) / 0.26);
                (
                    1.36 - 0.54 * k,
                    0.75 + 0.51 * k,
                    0.92 + 0.08 * k,
                    0.045 * h * (pi * k).sin(),
                    -0.10 * (pi * k).sin(),
                )
            } else {
                let k = (u - 0.62) / 0.38;
                let damp = (1.0 - k) * (4.0 * pi * k).sin();
                (
                    0.82 + 0.18 * sp_smooth(k) + 0.14 * damp,
                    1.26 - 0.26 * sp_smooth(k) - 0.12 * damp,
                    1.0 + 0.05 * damp,
                    0.0,
                    0.12 * damp,
                )
            };
            gel_scale = [
                sx.clamp(0.65, 1.48),
                sy.clamp(0.65, 1.48),
                sz.clamp(0.65, 1.48),
            ];
            pelvis_offset_m = [0.0, oy.max(0.0), 0.0];
            pelvis_euler_rad = [0.0, 0.18 * phi.sin(), rz];
        }
        SpeciesAuthenticClipId::SlimeAbsorb => {
            let (sx, sy, sz, oy, oz, rx) = if u < 0.32 {
                let k = sp_smooth(u / 0.32);
                (
                    1.0 + 0.08 * k,
                    1.0 - 0.22 * k,
                    1.0 + 0.30 * k,
                    0.0,
                    0.18 * h * k,
                    0.26 * k,
                )
            } else if u < 0.70 {
                let k = sp_smooth((u - 0.32) / 0.38);
                (
                    1.08 + 0.10 * (pi * k).sin(),
                    0.78 + 0.54 * (pi * (0.2 + 0.8 * k)).sin(),
                    1.30 - 0.16 * k,
                    0.035 * h * (pi * k).sin(),
                    0.18 * h * (1.0 - 0.35 * k),
                    0.26 - 0.38 * k,
                )
            } else {
                let k = (u - 0.70) / 0.30;
                let rip = (1.0 - k) * (5.0 * pi * k).sin();
                (
                    1.08 - 0.08 * sp_smooth(k) + 0.09 * rip,
                    1.08 - 0.08 * sp_smooth(k) - 0.09 * rip,
                    1.14 - 0.14 * sp_smooth(k) + 0.07 * rip,
                    0.0,
                    0.117 * h * (1.0 - sp_smooth(k)),
                    -0.12 * (1.0 - sp_smooth(k)) + 0.08 * rip,
                )
            };
            gel_scale = [
                sx.clamp(0.65, 1.48),
                sy.clamp(0.65, 1.48),
                sz.clamp(0.65, 1.48),
            ];
            pelvis_offset_m = [0.0, oy.max(0.0), oz];
            pelvis_euler_rad = [rx, 0.12 * (2.0 * phi).sin(), 0.0];
        }
        SpeciesAuthenticClipId::SpiderWebDrop => {
            let drop_bob = 0.5 + 0.5 * phi.cos();
            let twist = phi.sin();
            let strike = (2.0 * phi).sin();
            pelvis_offset_m = [0.0, (0.12 + 0.14 * drop_bob) * h, 0.0];
            pelvis_euler_rad = [0.26 + 0.10 * phi.sin(), 0.24 * twist, 0.08 * phi.cos()];
            torso_euler_rad = [0.12 * phi.sin(), -0.10 * twist, 0.0];
            head_euler_rad = [0.14 + 0.08 * strike, 0.12 * twist, 0.0];
            jaw_open_rad = 0.18 + 0.30 * (0.5 + 0.5 * strike);
            arm_l_upper_rx_rad = -0.48 - 0.22 * strike;
            arm_r_upper_rx_rad = -0.48 - 0.22 * strike;
            elbow_l_rx_rad = -0.32;
            elbow_r_rx_rad = -0.32;
            leg_splay_rad = 0.32 + 0.14 * strike.max(0.0);
            leg_lower_flex_rad = 0.30;
            tail_pitch_rad = -0.28 - 0.10 * phi.sin();
        }
        SpeciesAuthenticClipId::SpiderThreatRear => {
            let rear = 0.35 + 0.65 * (0.5 + 0.5 * (phi - 0.4).sin());
            let wave_l = (2.0 * phi).sin();
            let wave_r = (2.0 * phi + 1.15).sin();
            pelvis_offset_m = [0.0, (0.08_f32.min(0.11 * h)) * rear, 0.0];
            pelvis_euler_rad = [-0.44 * rear, 0.12 * phi.sin(), 0.0];
            torso_euler_rad = [-0.15 * rear, 0.0, 0.0];
            head_euler_rad = [-0.18 * rear, 0.14 * (2.0 * phi).sin(), 0.0];
            jaw_open_rad = 0.30 + 0.30 * (0.5 + 0.5 * (3.0 * phi).sin());
            arm_l_upper_rx_rad = -0.68 * rear - 0.22 * wave_l;
            arm_r_upper_rx_rad = -0.68 * rear - 0.22 * wave_r;
            elbow_l_rx_rad = -0.30;
            elbow_r_rx_rad = -0.30;
            leg_splay_rad = 0.56 * rear;
            leg_lower_flex_rad = 0.35 * rear;
            tail_pitch_rad = 0.24 * rear;
        }
        SpeciesAuthenticClipId::BatEchoScreech => {
            let flare = 0.35 + 0.65 * (0.5 + 0.5 * phi.sin());
            let sonar = (3.0 * phi).sin();
            pelvis_offset_m = [0.0, (0.10 + 0.05 * (2.0 * phi).sin()) * h, 0.0];
            pelvis_euler_rad = [-0.14 - 0.08 * flare, 0.0, 0.08 * phi.sin()];
            torso_euler_rad = [-0.10 * flare, 0.10 * phi.cos(), 0.0];
            wing_unfold = 0.85 * flare;
            wing_flap_rad = 0.42 + 0.38 * phi.sin();
            head_euler_rad = [
                -0.18 * flare + 0.06 * sonar,
                0.26 * phi.cos(),
                0.20 * phi.sin(),
            ];
            jaw_open_rad = 0.20 + 0.48 * (0.5 + 0.5 * sonar);
            ear_rx_rad = -0.22 + 0.24 * (4.0 * phi).sin();
            leg_lower_flex_rad = 0.42;
            tail_pitch_rad = 0.18 * flare;
        }
        SpeciesAuthenticClipId::BatSwoopDive => {
            let plunge = sp_bell(u, 0.08, 0.64);
            let flare = sp_bell(u, 0.54, 1.0);
            let alt = (0.28 * (1.0 - 0.72 * plunge) + 0.10 * flare).max(0.06);
            pelvis_offset_m = [0.0, alt * h, 0.24 * l * (pi * u).sin()];
            pelvis_euler_rad = [
                0.52 * plunge - 0.44 * flare,
                0.0,
                0.22 * (2.0 * pi * u).sin(),
            ];
            torso_euler_rad = [0.16 * plunge - 0.18 * flare, 0.0, 0.0];
            wing_unfold = (0.15 * plunge + 0.95 * flare).clamp(0.0, 1.0);
            wing_flap_rad = -0.24 * plunge + 0.78 * flare + 0.12 * (2.0 * phi).sin();
            head_euler_rad = [-0.24 * plunge + 0.18 * flare, 0.0, 0.0];
            jaw_open_rad = 0.10 + 0.45 * flare;
            ear_rx_rad = 0.36 * plunge - 0.18 * flare;
            leg_lower_flex_rad = 0.22 * plunge + 0.48 * flare;
            tail_pitch_rad = -0.26 * plunge + 0.34 * flare;
        }
        SpeciesAuthenticClipId::LizardSwimAmbush => {
            let lunge = sp_bell(u, 0.52, 0.88);
            let glide = 1.0 - 0.65 * lunge;
            let sw = (2.0 * phi).sin();
            pelvis_offset_m = [
                0.0,
                -(0.08_f32.min(0.08 * h)) * glide,
                0.26 * lunge_l * lunge,
            ];
            pelvis_euler_rad = [
                (if archetype == CreatureArchetypeKey::Biped {
                    0.24
                } else {
                    0.10
                }) * glide
                    + 0.14 * lunge,
                0.24 * sw * glide,
                0.08 * (2.0 * phi).cos() * glide,
            ];
            torso_euler_rad = [
                0.18 * glide - 0.08 * lunge,
                0.26 * (2.0 * phi - 0.75).sin() * glide - 0.18 * lunge,
                0.0,
            ];
            head_euler_rad = [-0.12 * glide + 0.26 * lunge, -0.20 * sw * glide, 0.0];
            jaw_open_rad = 0.08 + 0.56 * sp_bell(u, 0.50, 0.86);
            arm_l_upper_rx_rad = 0.44 * glide - 1.15 * lunge;
            arm_r_upper_rx_rad = 0.44 * glide - 1.15 * lunge;
            elbow_l_rx_rad = -(0.45 * glide + 0.24 * lunge);
            elbow_r_rx_rad = -(0.45 * glide + 0.24 * lunge);
            limb_stride_rad = 0.28 * sw * glide;
            leg_lower_flex_rad = 0.48 * glide + 0.32 * lunge;
            tail_yaw_rad = (0.42 + 0.20 * lunge) * (2.0 * phi - 0.85).sin();
        }
        SpeciesAuthenticClipId::ShambleLunge => {
            let lunge = sp_bell(u, 0.48, 0.88);
            let limp = 1.0 - lunge;
            let stag = phi.sin();
            pelvis_offset_m = [
                0.0,
                -(0.022_f32.min(0.015 * h)) * (0.4 + 0.6 * stag.abs()),
                0.24 * lunge_l * lunge,
            ];
            pelvis_euler_rad = [
                0.12 * limp + 0.18 * lunge,
                0.14 * stag * limp,
                0.14 * limp * (0.5 + 0.5 * stag) - 0.05 * lunge,
            ];
            torso_euler_rad = [
                0.18 * limp + 0.18 * lunge,
                0.20 * stag * limp,
                0.18 * limp,
            ];
            head_euler_rad = [
                0.16 * limp - 0.18 * lunge,
                -0.14 * stag,
                -0.22 * (1.0 - 0.5 * lunge),
            ];
            jaw_open_rad = 0.18 + 0.44 * sp_bell(u, 0.44, 0.90);
            arm_l_upper_rx_rad = -0.70 * limp - 1.24 * lunge;
            arm_r_upper_rx_rad = -0.32 * limp - 1.24 * lunge;
            elbow_l_rx_rad = -(0.62 * limp + 0.24 * lunge);
            elbow_r_rx_rad = -(0.62 * limp + 0.24 * lunge);
            limb_stride_rad = 0.26 * limp + 0.36 * lunge;
            leg_lower_flex_rad = 0.26 + 0.44 * lunge;
        }
        SpeciesAuthenticClipId::CorpseFeast => {
            let chk = sp_bell(u, 0.62, 0.88);
            let gnaw = (4.0 * phi).sin() * (1.0 - chk);
            let tear = (4.0 * phi).cos() * (1.0 - chk);
            pelvis_offset_m = [0.0, -(0.075_f32.min(0.065 * h)) * (1.0 - 0.25 * chk), 0.0];
            pelvis_euler_rad = [
                (if archetype == CreatureArchetypeKey::Biped {
                    0.24
                } else {
                    0.16
                }) * (1.0 - 0.35 * chk),
                0.10 * tear,
                0.0,
            ];
            torso_euler_rad = [0.26 * (1.0 - 0.45 * chk), 0.14 * tear + 0.18 * chk, 0.0];
            head_euler_rad = [
                0.34 + 0.16 * gnaw - 0.48 * chk,
                0.18 * tear + 0.44 * chk,
                0.10 * tear + 0.16 * chk,
            ];
            jaw_open_rad = (0.14 + 0.38 * (0.5 + 0.5 * (4.0 * phi).sin())) * (1.0 - 0.65 * chk);
            arm_l_upper_rx_rad = -0.74 * (1.0 - 0.35 * chk) - 0.24 * gnaw;
            arm_r_upper_rx_rad = -0.74 * (1.0 - 0.35 * chk) + 0.24 * gnaw;
            elbow_l_rx_rad = -(0.62 + 0.22 * gnaw.abs());
            elbow_r_rx_rad = -(0.62 + 0.22 * gnaw.abs());
            leg_lower_flex_rad = if archetype == CreatureArchetypeKey::Biped {
                0.74
            } else {
                0.38
            };
            tail_yaw_rad = 0.22 * tear;
        }
        SpeciesAuthenticClipId::BoulderHeave => {
            let pickup = if u < 0.34 {
                1.0 - sp_smooth((u - 0.22) / 0.12)
            } else {
                0.0
            };
            let lift = sp_bell(u, 0.24, 0.70);
            let throw_w = sp_bell(u, 0.58, 1.0);
            pelvis_offset_m = [
                0.0,
                -(0.045_f32.min(0.022 * h)) * pickup - (0.025_f32.min(0.015 * h)) * throw_w,
                -0.06 * lunge_l * lift + 0.22 * lunge_l * throw_w,
            ];
            pelvis_euler_rad = [
                0.18 * pickup - 0.14 * lift + 0.20 * throw_w,
                0.18 * lift - 0.32 * throw_w,
                0.0,
            ];
            torso_euler_rad = [
                0.20 * pickup - 0.22 * lift + 0.20 * throw_w,
                0.20 * lift - 0.34 * throw_w,
                0.0,
            ];
            head_euler_rad = [
                0.24 * pickup - 0.28 * lift + 0.14 * throw_w,
                -0.12 * lift + 0.20 * throw_w,
                0.0,
            ];
            jaw_open_rad = 0.12 + 0.44 * sp_bell(u, 0.34, 0.92);
            let arm_rx =
                -0.58 * pickup - 1.50 * lift + (-0.28 + 0.36 * sp_smooth((u - 0.65) / 0.30)) * throw_w;
            let elbow_mag = 0.44 * pickup + 0.82 * lift + 0.26 * throw_w;
            arm_l_upper_rx_rad = arm_rx;
            arm_r_upper_rx_rad = arm_rx;
            elbow_l_rx_rad = -elbow_mag;
            elbow_r_rx_rad = -elbow_mag;
            limb_stride_rad = 0.30 * throw_w;
            leg_lower_flex_rad = 0.78 * pickup + 0.16 * lift + 0.48 * throw_w;
        }
        SpeciesAuthenticClipId::TrollRegenCrouch => {
            let breath = phi.sin();
            let pulse = 0.5 + 0.5 * breath;
            let shudder = (12.0 * pi * u).sin() * (-((u - 0.5) * 3.8).powi(2)).exp();
            pelvis_offset_m = [
                0.0,
                -(0.065_f32.min(0.045 * h)) * (0.90 + 0.10 * (1.0 - pulse)),
                0.0,
            ];
            pelvis_euler_rad = [0.20 - 0.05 * pulse, 0.0, 0.07 * shudder];
            torso_euler_rad = [0.26 - 0.10 * breath, 0.06 * shudder, 0.10 * shudder];
            head_euler_rad = [0.28 - 0.10 * breath, 0.12 * shudder, 0.08 * shudder];
            jaw_open_rad = 0.10 + 0.22 * pulse;
            ear_rx_rad = -0.18 + 0.16 * shudder;
            arm_l_upper_rx_rad = -0.72 - 0.12 * breath;
            arm_r_upper_rx_rad = -0.72 - 0.12 * breath;
            elbow_l_rx_rad = -(1.10 + 0.14 * pulse);
            elbow_r_rx_rad = -(1.10 + 0.14 * pulse);
            leg_lower_flex_rad = 0.74 + 0.08 * (1.0 - pulse);
        }
        SpeciesAuthenticClipId::GoatmanRamButt => {
            let windup = if u < 0.38 {
                1.0 - sp_smooth((u - 0.28) / 0.10)
            } else {
                0.0
            };
            let charge = sp_bell(u, 0.32, 0.78);
            let recoil = sp_bell(u, 0.70, 1.0);
            let scrape = (6.0 * pi * (u / 0.38).clamp(0.0, 1.0)).sin() * windup;
            pelvis_offset_m = [
                0.0,
                -(0.02_f32.min(0.015 * h)) * (0.6 * windup + 0.8 * charge),
                -0.10 * lunge_l * windup + 0.32 * lunge_l * charge - 0.08 * lunge_l * recoil,
            ];
            pelvis_euler_rad = [0.12 * windup + 0.14 * charge - 0.14 * recoil, 0.0, 0.0];
            torso_euler_rad = [0.24 * windup + 0.34 * charge - 0.18 * recoil, 0.0, 0.0];
            head_euler_rad = [
                0.34 * windup + 0.44 * charge - 0.28 * recoil,
                0.20 * (8.0 * pi * u).sin() * recoil,
                0.0,
            ];
            jaw_open_rad = 0.08 + 0.30 * sp_bell(u, 0.66, 0.98);
            arm_l_upper_rx_rad = 0.42 * windup + 0.56 * charge - 0.32 * recoil;
            arm_r_upper_rx_rad = 0.42 * windup + 0.56 * charge - 0.32 * recoil;
            elbow_l_rx_rad = -(0.72 * windup + 0.48 * charge + 0.34 * recoil);
            elbow_r_rx_rad = -(0.72 * windup + 0.48 * charge + 0.34 * recoil);
            limb_stride_rad = 0.32 * scrape + 0.36 * charge;
            leg_lower_flex_rad = 0.32 * windup + 0.52 * charge + 0.28 * recoil;
            tail_pitch_rad = -0.24 * charge + 0.22 * recoil;
        }
        SpeciesAuthenticClipId::RatBurrowScurry => {
            let look_w = sp_bell(u, 0.64, 1.0);
            let dig_w = 1.0 - look_w;
            let dig_cyc = (6.0 * phi).sin();
            pelvis_offset_m = [
                0.0,
                -(0.04_f32.min(0.07 * h)) * dig_w,
                0.04 * l * (2.0 * phi).sin() * dig_w,
            ];
            pelvis_euler_rad = [
                0.16 * dig_w - 0.18 * look_w,
                0.10 * (3.0 * phi).sin() * dig_w,
                0.0,
            ];
            torso_euler_rad = [
                0.20 * dig_w - 0.16 * look_w,
                0.14 * (3.0 * phi).cos() * dig_w + 0.18 * (4.0 * phi).sin() * look_w,
                0.0,
            ];
            head_euler_rad = [
                0.30 * dig_w - 0.32 * look_w,
                0.14 * (6.0 * phi).sin() * dig_w + 0.42 * (6.0 * phi).sin() * look_w,
                0.0,
            ];
            ear_rx_rad = 0.18 * dig_w - 0.30 * look_w;
            limb_stride_rad = 0.40 * dig_cyc * dig_w;
            leg_lower_flex_rad = 0.36 * dig_w + 0.46 * look_w;
            tail_yaw_rad = 0.42 * (4.0 * phi).sin() * dig_w + 0.16 * (2.0 * phi).sin() * look_w;
            tail_pitch_rad = 0.14 * dig_w - 0.10 * look_w;
        }
        SpeciesAuthenticClipId::BanditWhistleSignal => {
            let whistle = if u < 0.48 {
                1.0 - sp_smooth((u - 0.36) / 0.12)
            } else {
                0.0
            };
            let rally = sp_bell(u, 0.42, 1.0);
            let rally_u = ((u - 0.42) / 0.58).clamp(0.0, 1.0);
            let rally_wave = (3.0 * pi * rally_u).sin();
            pelvis_euler_rad = [0.0, -0.10 * whistle + 0.22 * (1.0 - 2.0 * rally_u) * rally, 0.0];
            torso_euler_rad = [
                -0.08 * whistle + 0.08 * rally,
                -0.14 * whistle + 0.26 * rally_wave * rally,
                0.0,
            ];
            head_euler_rad = [
                -0.16 * whistle - 0.06 * rally,
                -0.22 * (2.0 * pi * u).sin() * whistle + 0.34 * rally_wave * rally,
                0.0,
            ];
            jaw_open_rad = 0.16 * sp_bell(u, 0.02, 0.48);
            arm_r_upper_rx_rad = -1.08 * whistle + (-1.12 + 0.38 * rally_wave) * rally;
            elbow_r_rx_rad = -(1.18 * whistle + 0.28 * rally);
            arm_l_upper_rx_rad = -0.22 * whistle - 0.82 * rally;
            elbow_l_rx_rad = -(0.46 * whistle + 0.38 * rally);
            limb_stride_rad = 0.16 * rally;
            leg_lower_flex_rad = 0.08 * whistle + 0.24 * rally;
        }
    }

    // Hard biomechanical safety bounds matching JS CreatureActions.js & Godot creature_animator.gd.
    pelvis_offset_m[1] = pelvis_offset_m[1].max(-0.14 * h);
    let max_lunge = 0.55 * lunge_l;
    pelvis_offset_m[2] = pelvis_offset_m[2].clamp(-max_lunge, max_lunge);
    jaw_open_rad = jaw_open_rad.clamp(0.0, 0.72);
    elbow_l_rx_rad = elbow_l_rx_rad.clamp(-2.3562, 0.0);
    elbow_r_rx_rad = elbow_r_rx_rad.clamp(-2.3562, 0.0);
    leg_lower_flex_rad = leg_lower_flex_rad.clamp(0.0, 1.85);

    let finite = vec3_is_finite(pelvis_offset_m)
        && vec3_is_finite(pelvis_euler_rad)
        && vec3_is_finite(torso_euler_rad)
        && vec3_is_finite(head_euler_rad)
        && vec3_is_finite(gel_scale)
        && jaw_open_rad.is_finite()
        && ear_rx_rad.is_finite()
        && arm_l_upper_rx_rad.is_finite()
        && arm_r_upper_rx_rad.is_finite()
        && elbow_l_rx_rad.is_finite()
        && elbow_r_rx_rad.is_finite()
        && limb_stride_rad.is_finite()
        && leg_lower_flex_rad.is_finite()
        && leg_splay_rad.is_finite()
        && wing_flap_rad.is_finite()
        && wing_unfold.is_finite()
        && tail_yaw_rad.is_finite()
        && tail_pitch_rad.is_finite();

    SpeciesPoseSample {
        clip,
        archetype,
        t_sec: safe_t,
        u,
        pelvis_offset_m,
        pelvis_euler_rad,
        torso_euler_rad,
        head_euler_rad,
        jaw_open_rad,
        ear_rx_rad,
        arm_l_upper_rx_rad,
        arm_r_upper_rx_rad,
        elbow_l_rx_rad,
        elbow_r_rx_rad,
        limb_stride_rad,
        leg_lower_flex_rad,
        leg_splay_rad,
        wing_flap_rad,
        wing_unfold,
        tail_yaw_rad,
        tail_pitch_rad,
        gel_scale,
        finite,
    }
}

pub fn evaluate_species_authentic_pose_by_name(
    clip_name: &str,
    t_sec: f32,
    archetype_raw: &str,
    height_m: f32,
    length_m: f32,
) -> Option<SpeciesPoseSample> {
    let clip = SpeciesAuthenticClipId::from_str_id(clip_name)?;
    let arch = CreatureArchetypeKey::parse_alias(archetype_raw);
    Some(evaluate_species_authentic_pose(
        clip, t_sec, arch, height_m, length_m,
    ))
}

