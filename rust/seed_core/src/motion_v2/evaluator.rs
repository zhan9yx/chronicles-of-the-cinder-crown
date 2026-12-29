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
    BotwCampClipId, CreatureArchetypeKey, ExpansionSpeciesClipId, ExtendedCreatureClipGroup,
    ExtendedCreatureClipId, MOTION_V2_SCHEMA_VERSION, MotionContractBundle, MotionEvent,
    MotionPoseFrameV2, MotionRequestV2, MotionV2Error, PoseCommitStageId, PoseDiagnostics,
    RigTopologyId, SpeciesAuthenticClipId, extended_clip_spec, species_clip_spec,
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
    #[serde(default)]
    pub throat_sac_scale: f32,
    #[serde(default)]
    pub tongue_extend: f32,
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
        sq += self.throat_sac_scale * self.throat_sac_scale;
        sq += self.tongue_extend * self.tongue_extend;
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
        sq += (self.throat_sac_scale - other.throat_sac_scale).powi(2);
        sq += (self.tongue_extend - other.tongue_extend).powi(2);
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
    let throat_sac_scale = 0.0_f32;
    let tongue_extend = 0.0_f32;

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
            // 3-phase authentic ursine rear-up -> explosive lunge & sweeping claw swipe -> grounded settle
            let (pelv_rx, torso_rx, torso_ry, head_rx, head_ry, jaw, oz, oy, arm_l_rx, arm_r_rx, elbow_l, elbow_r, leg_flex, splay) =
                if u < 0.34 {
                    let r = sp_smooth(u / 0.34);
                    let roar_vib = (8.0 * pi * u).sin() * r;
                    let base_rx = if archetype == CreatureArchetypeKey::Biped { -0.26 } else { -0.60 };
                    (
                        base_rx * r,
                        -0.38 * r,
                        -0.14 * r,
                        0.26 * r + 0.04 * roar_vib,
                        0.12 * roar_vib,
                        0.62 * r,
                        -0.06 * l * r,
                        if archetype == CreatureArchetypeKey::Biped { 0.0 } else { -(0.02_f32.min(0.015 * h)) * r },
                        -1.24 * r,
                        -1.24 * r,
                        -0.56 * r,
                        -0.56 * r,
                        0.36 * r,
                        0.26 * r,
                    )
                } else if u < 0.60 {
                    let k = sp_smooth((u - 0.34) / 0.26);
                    let base_rx = if archetype == CreatureArchetypeKey::Biped { -0.26 } else { -0.60 };
                    let lunge_rx = base_rx + (0.16 - base_rx) * k;
                    let swipe_arc = (pi * k).sin();
                    (
                        lunge_rx,
                        -0.38 + 0.58 * k,
                        -0.14 + 0.60 * k,
                        0.26 * (1.0 - 0.65 * k),
                        -0.28 * swipe_arc,
                        0.62 * (1.0 - 0.35 * k),
                        (-0.06 + 0.34 * k) * l,
                        -(0.02_f32.min(0.015 * h)) * (1.0 - 0.5 * k),
                        -1.24 + 0.96 * k,
                        -1.24 + 1.68 * k,
                        -0.56 + 0.28 * k,
                        -0.56 + 0.36 * k,
                        0.36 + 0.14 * swipe_arc,
                        0.26 * (1.0 - 0.3 * k),
                    )
                } else {
                    let k = sp_smooth((u - 0.60) / 0.40);
                    let recoil = (pi * k).sin();
                    (
                        0.16 * (1.0 - k),
                        0.20 * (1.0 - k) + 0.06 * recoil,
                        0.46 * (1.0 - k),
                        0.09 * (1.0 - k),
                        0.0,
                        0.40 * (1.0 - k),
                        0.28 * l * (1.0 - k),
                        -(0.025_f32.min(0.02 * h)) * recoil,
                        -0.28 * (1.0 - k),
                        0.44 * (1.0 - k),
                        -0.28 * (1.0 - k),
                        -0.20 * (1.0 - k),
                        0.36 * (1.0 - k) + 0.16 * recoil,
                        0.18 * (1.0 - k),
                    )
                };
            pelvis_offset_m = [0.0, oy, oz];
            pelvis_euler_rad = [pelv_rx, 0.28 * torso_ry, 0.04 * (2.0 * pi * u).sin()];
            torso_euler_rad = [torso_rx, torso_ry, 0.0];
            head_euler_rad = [head_rx, head_ry, 0.0];
            jaw_open_rad = jaw;
            ear_rx_rad = 0.22 * (1.0 - sp_smooth((u - 0.60) / 0.40));
            arm_l_upper_rx_rad = arm_l_rx;
            arm_r_upper_rx_rad = arm_r_rx;
            elbow_l_rx_rad = elbow_l;
            elbow_r_rx_rad = elbow_r;
            leg_lower_flex_rad = leg_flex;
            leg_splay_rad = splay;
            tail_pitch_rad = 0.22 * (1.0 - sp_smooth((u - 0.60) / 0.40));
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
        && tail_pitch_rad.is_finite()
        && throat_sac_scale.is_finite()
        && tongue_extend.is_finite();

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
        throat_sac_scale,
        tongue_extend,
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

/// Deterministic sampled pose snapshot across all 39 unified clips (17 wild + 10 BotW camp + 12 Wave 11 expansion),
/// matching JS `CreatureActions.js` and Godot `CreatureAnimator` 1:1.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ExtendedCreaturePoseSample {
    pub clip: ExtendedCreatureClipId,
    pub clip_key: String,
    pub group: ExtendedCreatureClipGroup,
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
    #[serde(default)]
    pub throat_sac_scale: f32,
    #[serde(default)]
    pub tongue_extend: f32,
    pub finite: bool,
}

impl ExtendedCreaturePoseSample {
    pub fn delta_magnitude(&self) -> f32 {
        let mut sq = 0.0_f32;
        for v in self
            .pelvis_offset_m
            .iter()
            .chain(self.pelvis_euler_rad.iter())
            .chain(self.torso_euler_rad.iter())
            .chain(self.head_euler_rad.iter())
        {
            sq += v * v;
        }
        for s in self.gel_scale {
            sq += (s - 1.0) * (s - 1.0);
        }
        sq += self.jaw_open_rad * self.jaw_open_rad
            + self.ear_rx_rad * self.ear_rx_rad
            + self.arm_l_upper_rx_rad * self.arm_l_upper_rx_rad
            + self.arm_r_upper_rx_rad * self.arm_r_upper_rx_rad
            + self.elbow_l_rx_rad * self.elbow_l_rx_rad
            + self.elbow_r_rx_rad * self.elbow_r_rx_rad
            + self.limb_stride_rad * self.limb_stride_rad
            + self.leg_lower_flex_rad * self.leg_lower_flex_rad
            + self.leg_splay_rad * self.leg_splay_rad
            + self.wing_flap_rad * self.wing_flap_rad
            + self.wing_unfold * self.wing_unfold
            + self.tail_yaw_rad * self.tail_yaw_rad
            + self.tail_pitch_rad * self.tail_pitch_rad
            + self.throat_sac_scale * self.throat_sac_scale
            + self.tongue_extend * self.tongue_extend;
        sq.sqrt()
    }

    pub fn distance_to(&self, other: &Self) -> f32 {
        let mut sq = 0.0_f32;
        for i in 0..3 {
            sq += (self.pelvis_offset_m[i] - other.pelvis_offset_m[i]).powi(2);
            sq += (self.pelvis_euler_rad[i] - other.pelvis_euler_rad[i]).powi(2);
            sq += (self.torso_euler_rad[i] - other.torso_euler_rad[i]).powi(2);
            sq += (self.head_euler_rad[i] - other.head_euler_rad[i]).powi(2);
            sq += (self.gel_scale[i] - other.gel_scale[i]).powi(2);
        }
        sq += (self.jaw_open_rad - other.jaw_open_rad).powi(2)
            + (self.ear_rx_rad - other.ear_rx_rad).powi(2)
            + (self.arm_l_upper_rx_rad - other.arm_l_upper_rx_rad).powi(2)
            + (self.arm_r_upper_rx_rad - other.arm_r_upper_rx_rad).powi(2)
            + (self.elbow_l_rx_rad - other.elbow_l_rx_rad).powi(2)
            + (self.elbow_r_rx_rad - other.elbow_r_rx_rad).powi(2)
            + (self.limb_stride_rad - other.limb_stride_rad).powi(2)
            + (self.leg_lower_flex_rad - other.leg_lower_flex_rad).powi(2)
            + (self.leg_splay_rad - other.leg_splay_rad).powi(2)
            + (self.wing_flap_rad - other.wing_flap_rad).powi(2)
            + (self.wing_unfold - other.wing_unfold).powi(2)
            + (self.tail_yaw_rad - other.tail_yaw_rad).powi(2)
            + (self.tail_pitch_rad - other.tail_pitch_rad).powi(2)
            + (self.throat_sac_scale - other.throat_sac_scale).powi(2)
            + (self.tongue_extend - other.tongue_extend).powi(2);
        sq.sqrt()
    }
}

/// Evaluates any of the 39 unified species-authentic, BotW camp-life, or Wave 11 expansion clips
/// with strict anatomical clamps matching JS `CreatureActions.js` and Godot `CreatureAnimator`.
pub fn evaluate_extended_creature_pose(
    clip: ExtendedCreatureClipId,
    t_sec: f32,
    archetype: CreatureArchetypeKey,
    height_m: f32,
    length_m: f32,
) -> ExtendedCreaturePoseSample {
    if let ExtendedCreatureClipId::Wild(wid) = clip {
        let s = evaluate_species_authentic_pose(wid, t_sec, archetype, height_m, length_m);
        return ExtendedCreaturePoseSample {
            clip,
            clip_key: wid.as_str().to_string(),
            group: ExtendedCreatureClipGroup::WildSpecies,
            archetype: s.archetype,
            t_sec: s.t_sec,
            u: s.u,
            pelvis_offset_m: s.pelvis_offset_m,
            pelvis_euler_rad: s.pelvis_euler_rad,
            torso_euler_rad: s.torso_euler_rad,
            head_euler_rad: s.head_euler_rad,
            jaw_open_rad: s.jaw_open_rad,
            ear_rx_rad: s.ear_rx_rad,
            arm_l_upper_rx_rad: s.arm_l_upper_rx_rad,
            arm_r_upper_rx_rad: s.arm_r_upper_rx_rad,
            elbow_l_rx_rad: s.elbow_l_rx_rad,
            elbow_r_rx_rad: s.elbow_r_rx_rad,
            limb_stride_rad: s.limb_stride_rad,
            leg_lower_flex_rad: s.leg_lower_flex_rad,
            leg_splay_rad: s.leg_splay_rad,
            wing_flap_rad: s.wing_flap_rad,
            wing_unfold: s.wing_unfold,
            tail_yaw_rad: s.tail_yaw_rad,
            tail_pitch_rad: s.tail_pitch_rad,
            gel_scale: s.gel_scale,
            throat_sac_scale: s.throat_sac_scale,
            tongue_extend: s.tongue_extend,
            finite: s.finite,
        };
    }

    let spec = extended_clip_spec(clip);
    let safe_t = if t_sec.is_finite() { t_sec } else { 0.0 };
    let h = if height_m.is_finite() && height_m > 0.05 {
        height_m
    } else {
        1.0
    };
    let l = if length_m.is_finite() && length_m > 0.05 {
        length_m
    } else {
        h
    };
    let lunge_l = if archetype == CreatureArchetypeKey::Biped {
        l.max(0.45 * h)
    } else {
        l
    };
    let u = sp_phase01(safe_t, spec.duration_sec);
    let pi = std::f32::consts::PI;
    let tau = 2.0 * pi;
    let phi = u * tau;

    let mut pelvis_offset_m = [0.0_f32; 3];
    let mut pelvis_euler_rad = [0.0_f32; 3];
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
    let mut gel_scale = [1.0_f32; 3];
    let throat_sac_scale = 0.0_f32;
    let tongue_extend = 0.0_f32;

    match clip {
        ExtendedCreatureClipId::Wild(_) => {}
        ExtendedCreatureClipId::Camp(BotwCampClipId::RoastFood) => {
            let turn = phi.sin();
            let turn_c = phi.cos();
            let sniff = (2.0 * phi).sin();
            pelvis_offset_m = [0.0, -(0.065_f32.min(0.06 * h)) * (0.9 + 0.1 * sniff), 0.025 * lunge_l];
            pelvis_euler_rad = [0.08 + 0.02 * turn, 0.0, 0.0];
            torso_euler_rad = [0.18 + 0.04 * turn, 0.09 * turn_c, 0.03 * turn];
            head_euler_rad = [0.16 + 0.05 * sniff, 0.12 * turn_c, 0.0];
            jaw_open_rad = 0.06 + 0.14 * sniff.max(0.0);
            arm_r_upper_rx_rad = -0.78 + 0.14 * turn;
            arm_l_upper_rx_rad = -0.50 - 0.08 * turn;
            elbow_r_rx_rad = -(0.94 - 0.16 * turn_c);
            elbow_l_rx_rad = -0.80;
            leg_lower_flex_rad = 0.44;
            tail_yaw_rad = 0.22 * turn;
        }
        ExtendedCreatureClipId::Camp(BotwCampClipId::WarmFire) => {
            let sway = phi.sin();
            let rub = (2.0 * phi).sin();
            let rub_c = (2.0 * phi).cos();
            pelvis_offset_m = [0.0, -(0.075_f32.min(0.07 * h)) * (0.86 + 0.14 * phi.cos()), 0.0];
            pelvis_euler_rad = [0.06 + 0.03 * phi.cos(), 0.0, 0.0];
            torso_euler_rad = [0.16 + 0.05 * phi.cos(), 0.11 * sway, 0.06 * rub];
            head_euler_rad = [0.12 + 0.05 * phi.cos(), 0.14 * sway, 0.0];
            ear_rx_rad = 0.14 * sway;
            arm_l_upper_rx_rad = -0.84 - 0.16 * rub;
            arm_r_upper_rx_rad = -0.84 + 0.16 * rub;
            elbow_l_rx_rad = -(0.72 - 0.14 * rub_c);
            elbow_r_rx_rad = -(0.72 + 0.14 * rub_c);
            leg_lower_flex_rad = 0.50;
        }
        ExtendedCreatureClipId::Camp(BotwCampClipId::DozeNod) => {
            let snap = sp_bell(u, 0.56, 0.88);
            let droop = (1.0 - snap) * (0.35 + 0.65 * (u / 0.56).min(1.0));
            let sway = (2.0 * phi).sin();
            pelvis_offset_m = [0.0, -(0.05_f32.min(0.045 * h)) * droop, 0.0];
            pelvis_euler_rad = [0.06 * droop - 0.06 * snap, 0.0, 0.0];
            torso_euler_rad = [0.24 * droop - 0.18 * snap, 0.0, 0.10 * sway * droop];
            head_euler_rad = [0.40 * droop - 0.34 * snap, 0.0, 0.16 * droop + 0.08 * sway];
            ear_rx_rad = 0.24 * droop - 0.30 * snap;
            arm_l_upper_rx_rad = 0.16 * droop - 0.52 * snap;
            arm_r_upper_rx_rad = 0.16 * droop - 0.52 * snap;
            elbow_l_rx_rad = -(0.36 + 0.34 * snap);
            elbow_r_rx_rad = -(0.36 + 0.34 * snap);
            leg_lower_flex_rad = 0.30 * droop + 0.14 * snap;
        }
        ExtendedCreatureClipId::Camp(BotwCampClipId::BlowAlarmHorn) => {
            let blast = sp_smooth(0.5 + 0.5 * (phi - 0.4).sin());
            pelvis_offset_m = [0.0, 0.0, -0.04 * lunge_l * blast];
            pelvis_euler_rad = [-0.06 * blast, 0.0, 0.0];
            torso_euler_rad = [-0.20 * blast, 0.12 * blast, 0.0];
            head_euler_rad = [-0.24 * blast, 0.0, 0.0];
            jaw_open_rad = 0.14 + 0.38 * blast;
            ear_rx_rad = -0.18 * blast;
            arm_r_upper_rx_rad = -1.16 - 0.14 * blast;
            arm_l_upper_rx_rad = -0.46 + 0.14 * blast;
            elbow_r_rx_rad = -1.14;
            elbow_l_rx_rad = -0.70;
            leg_lower_flex_rad = 0.30;
        }
        ExtendedCreatureClipId::Camp(BotwCampClipId::PointTaunt) => {
            let jab = (2.0 * phi).sin().max(0.0);
            let sway = phi.sin();
            pelvis_offset_m = [0.0, 0.0, 0.04 * lunge_l * jab];
            pelvis_euler_rad = [0.06, 0.0, 0.0];
            torso_euler_rad = [0.12, -0.22 + 0.34 * jab, 0.05 * sway];
            head_euler_rad = [-0.14, 0.18 * sway, 0.0];
            jaw_open_rad = 0.12 + 0.38 * (3.0 * phi).sin().abs();
            arm_r_upper_rx_rad = -1.22 - 0.14 * jab;
            arm_l_upper_rx_rad = 0.24 - 0.16 * sway;
            elbow_r_rx_rad = -0.18;
            elbow_l_rx_rad = -0.84;
            leg_lower_flex_rad = 0.26;
            tail_yaw_rad = 0.34 * (2.0 * phi).sin();
        }
        ExtendedCreatureClipId::Camp(BotwCampClipId::RockToss) => {
            let scoop = sp_smooth(u / 0.28) * (1.0 - sp_smooth((u - 0.28) / 0.14));
            let wind = sp_smooth((u - 0.25) / 0.22) * (1.0 - sp_smooth((u - 0.50) / 0.14));
            let throw_f = sp_smooth((u - 0.50) / 0.14) * (1.0 - sp_smooth((u - 0.72) / 0.28));
            pelvis_offset_m = [
                0.0,
                -(0.055_f32.min(0.045 * h)) * scoop,
                -0.05 * lunge_l * wind + 0.14 * lunge_l * throw_f,
            ];
            pelvis_euler_rad = [0.14 * scoop - 0.06 * wind + 0.12 * throw_f, 0.0, 0.0];
            torso_euler_rad = [
                0.18 * scoop - 0.20 * wind + 0.20 * throw_f,
                0.32 * wind - 0.36 * throw_f,
                0.0,
            ];
            head_euler_rad = [
                0.12 * scoop - 0.16 * wind + 0.16 * throw_f,
                -0.16 * wind + 0.18 * throw_f,
                0.0,
            ];
            arm_r_upper_rx_rad = -0.45 * scoop - 1.32 * wind - 0.38 * throw_f;
            arm_l_upper_rx_rad = -0.32 * wind + 0.26 * throw_f;
            elbow_r_rx_rad = -(0.40 * scoop + 1.02 * wind + 0.16 * throw_f);
            elbow_l_rx_rad = -0.52;
            limb_stride_rad = 0.34 * throw_f - 0.22 * wind;
            leg_lower_flex_rad = 0.62 * scoop + 0.32 * wind + 0.38 * throw_f;
        }
        ExtendedCreatureClipId::Camp(BotwCampClipId::CowerRain) => {
            let chill = (4.0 * phi).sin();
            let sway = phi.sin();
            let hunch = 0.5 + 0.5 * phi.cos();
            pelvis_offset_m = [0.0, -(0.08_f32.min(0.08 * h)) * (0.82 + 0.18 * hunch), 0.0];
            pelvis_euler_rad = [0.08 + 0.04 * hunch, 0.0, 0.0];
            torso_euler_rad = [0.20 + 0.08 * hunch, 0.12 * sway, 0.10 * chill];
            head_euler_rad = [0.24 + 0.08 * hunch, 0.18 * sway, 0.12 * sway];
            ear_rx_rad = 0.24 + 0.12 * hunch;
            arm_l_upper_rx_rad = -1.10 - 0.16 * hunch;
            arm_r_upper_rx_rad = -1.10 - 0.16 * hunch;
            elbow_l_rx_rad = -(1.12 + 0.18 * hunch);
            elbow_r_rx_rad = -(1.12 + 0.18 * hunch);
            leg_lower_flex_rad = 0.62 + 0.10 * hunch;
        }
        ExtendedCreatureClipId::Camp(BotwCampClipId::CampfireBanter) => {
            let talk = (2.0 * phi).sin();
            let nod = (3.0 * phi).sin();
            let c = phi.cos();
            pelvis_offset_m = [0.0, -(0.025_f32.min(0.02 * h)), 0.0];
            pelvis_euler_rad = [0.04, 0.0, 0.0];
            torso_euler_rad = [0.06 + 0.05 * c, 0.20 * talk, 0.05 * phi.sin()];
            head_euler_rad = [0.10 * nod, 0.24 * c, 0.0];
            jaw_open_rad = 0.08 + 0.28 * (3.0 * phi).sin().abs();
            arm_l_upper_rx_rad = -0.62 + 0.30 * talk;
            arm_r_upper_rx_rad = -0.62 - 0.30 * talk;
            elbow_l_rx_rad = -(0.86 - 0.18 * c);
            elbow_r_rx_rad = -(0.86 + 0.18 * c);
            leg_lower_flex_rad = 0.22;
            tail_yaw_rad = 0.30 * talk;
        }
        ExtendedCreatureClipId::Camp(BotwCampClipId::CelebrateBeat) => {
            let beat_w = (2.0 * phi).sin();
            let hop = 0.5 + 0.5 * (4.0 * phi).sin();
            pelvis_offset_m = [0.0, (0.08_f32.min(0.07 * h)) * hop, 0.0];
            pelvis_euler_rad = [-0.04, 0.0, 0.0];
            torso_euler_rad = [-0.15, 0.15 * beat_w, 0.05 * phi.sin()];
            head_euler_rad = [-0.20, 0.0, 0.0];
            jaw_open_rad = 0.14 + 0.36 * beat_w.abs();
            ear_rx_rad = -0.18 * hop;
            arm_l_upper_rx_rad = -0.92 + 0.34 * beat_w;
            arm_r_upper_rx_rad = -0.92 - 0.34 * beat_w;
            elbow_l_rx_rad = -1.06;
            elbow_r_rx_rad = -1.06;
            leg_lower_flex_rad = 0.30 + 0.28 * (1.0 - hop);
        }
        ExtendedCreatureClipId::Camp(BotwCampClipId::GrabWeapon) => {
            let stoop = sp_smooth(u / 0.38) * (1.0 - sp_smooth((u - 0.38) / 0.24));
            let rise = sp_smooth((u - 0.44) / 0.26);
            pelvis_offset_m = [0.0, -(0.08_f32.min(0.07 * h)) * stoop, 0.06 * lunge_l * stoop];
            pelvis_euler_rad = [0.14 * stoop - 0.04 * rise, 0.0, 0.0];
            torso_euler_rad = [0.22 * stoop - 0.06 * rise, -0.16 * stoop + 0.18 * rise, 0.0];
            head_euler_rad = [0.24 * stoop - 0.12 * rise, 0.0, 0.0];
            arm_r_upper_rx_rad = -0.62 * stoop - 0.90 * rise;
            arm_l_upper_rx_rad = -0.36 * stoop - 0.24 * rise;
            elbow_r_rx_rad = -(0.34 * stoop + 0.94 * rise);
            elbow_l_rx_rad = -0.50;
            leg_lower_flex_rad = 0.78 * stoop + 0.24 * rise;
        }
        // 12 Wave 11 Expansion Species Clips
        ExtendedCreatureClipId::Expansion(ExpansionSpeciesClipId::DragonkinFlameRoar) => {
            let inhale = if u < 0.38 {
                1.0 - sp_smooth((u - 0.26) / 0.12)
            } else {
                0.0
            };
            let blast = sp_bell(u, 0.28, 0.84);
            let tremor = (10.0 * pi * u).sin() * blast;
            pelvis_offset_m = [
                0.0,
                -(0.04_f32.min(0.025 * h)) * inhale,
                -0.07 * lunge_l * inhale + 0.16 * lunge_l * blast,
            ];
            pelvis_euler_rad = [-0.16 * inhale + 0.14 * blast, 0.10 * (2.0 * pi * u).sin() * blast, 0.0];
            torso_euler_rad = [-0.26 * inhale + 0.20 * blast, 0.16 * (2.0 * pi * u).sin() * blast, 0.0];
            head_euler_rad = [
                -0.28 * inhale + 0.18 * blast + 0.06 * tremor,
                0.22 * (2.0 * pi * u).sin() * blast,
                0.0,
            ];
            jaw_open_rad = 0.10 + 0.60 * blast * (0.88 + 0.12 * (12.0 * pi * u).sin());
            wing_unfold = (0.52 * inhale + 0.88 * blast).clamp(0.0, 1.0);
            wing_flap_rad = 0.52 * inhale + 0.88 * blast;
            arm_l_upper_rx_rad = -0.54 * inhale - 0.72 * blast;
            arm_r_upper_rx_rad = -0.54 * inhale - 0.72 * blast;
            elbow_l_rx_rad = -(0.74 * inhale + 0.48 * blast);
            elbow_r_rx_rad = -(0.74 * inhale + 0.48 * blast);
            limb_stride_rad = 0.26 * blast;
            leg_lower_flex_rad = 0.36 * inhale + 0.44 * blast;
            tail_pitch_rad = -0.20 * inhale + 0.26 * blast;
            tail_yaw_rad = (0.36 * blast + 0.18 * inhale) * (2.0 * phi).sin();
        }
        ExtendedCreatureClipId::Expansion(ExpansionSpeciesClipId::GriffinSkyPounce) => {
            let crouch = if u < 0.30 {
                1.0 - sp_smooth((u - 0.20) / 0.10)
            } else {
                0.0
            };
            let leap = sp_bell(u, 0.22, 0.72);
            let land = sp_bell(u, 0.64, 1.0);
            pelvis_offset_m = [
                0.0,
                -(0.055_f32.min(0.05 * h)) * crouch + 0.22 * h * leap - (0.06_f32.min(0.05 * h)) * land,
                -0.06 * l * crouch + 0.26 * l * leap + 0.10 * l * land,
            ];
            pelvis_euler_rad = [0.18 * crouch - 0.26 * leap + 0.16 * land, 0.0, 0.0];
            torso_euler_rad = [0.16 * crouch - 0.20 * leap + 0.14 * land, 0.0, 0.0];
            head_euler_rad = [0.24 * crouch + 0.18 * leap - 0.12 * land, 0.0, 0.0];
            wing_unfold = (0.74 * crouch + 0.92 * leap + 0.38 * land).clamp(0.0, 1.0);
            wing_flap_rad = 0.74 * crouch + (0.65 + 0.42 * (2.0 * phi).sin()) * leap + 0.38 * land;
            limb_stride_rad = 0.58 * leap - 0.20 * crouch;
            leg_lower_flex_rad = 0.46 * crouch + 0.26 * leap + 0.46 * land;
            tail_pitch_rad = -0.18 * crouch + 0.42 * leap - 0.16 * land;
            tail_yaw_rad = 0.30 * (2.0 * phi).sin();
        }
        ExtendedCreatureClipId::Expansion(ExpansionSpeciesClipId::HarpyShriekGust) => {
            let draw_back = if u < 0.36 {
                1.0 - sp_smooth((u - 0.24) / 0.12)
            } else {
                0.0
            };
            let gust = sp_bell(u, 0.26, 0.84);
            let wing_clap = (4.0 * pi * u).sin() * gust;
            pelvis_offset_m = [0.0, (0.06 + 0.10 * gust + 0.04 * draw_back) * h, 0.0];
            pelvis_euler_rad = [-0.18 * draw_back + 0.14 * gust, 0.0, 0.08 * (2.0 * phi).sin()];
            torso_euler_rad = [-0.22 * draw_back + 0.20 * gust, 0.0, 0.0];
            head_euler_rad = [-0.30 * draw_back + 0.24 * gust, 0.22 * (3.0 * phi).sin() * gust, 0.0];
            jaw_open_rad = 0.14 + 0.54 * gust * (0.86 + 0.14 * (14.0 * pi * u).sin());
            ear_rx_rad = -0.24 * draw_back + 0.28 * gust;
            wing_unfold = (0.82 * draw_back + 0.90 * gust).clamp(0.0, 1.0);
            wing_flap_rad = 0.82 * draw_back + (0.35 + 0.68 * wing_clap) * gust;
            arm_l_upper_rx_rad = -0.92 * draw_back - 0.68 * gust + 0.32 * wing_clap;
            arm_r_upper_rx_rad = -0.92 * draw_back - 0.68 * gust + 0.32 * wing_clap;
            elbow_l_rx_rad = -(0.46 * draw_back + 0.34 * gust);
            elbow_r_rx_rad = -(0.46 * draw_back + 0.34 * gust);
            leg_lower_flex_rad = 0.44 * draw_back + 0.62 * gust;
            tail_pitch_rad = -0.24 * draw_back + 0.36 * gust;
        }
        ExtendedCreatureClipId::Expansion(ExpansionSpeciesClipId::DryadVineBloom) => {
            let gather = 0.5 - 0.5 * phi.cos();
            let bloom = 0.5 + 0.5 * (phi - 0.6).sin();
            let sway = phi.sin();
            pelvis_offset_m = [0.0, -(0.04_f32.min(0.03 * h)) * (1.0 - bloom), 0.0];
            pelvis_euler_rad = [0.06 * (1.0 - bloom) - 0.06 * bloom, 0.14 * sway, 0.0];
            torso_euler_rad = [0.14 * (1.0 - bloom) - 0.18 * bloom, 0.18 * sway, 0.08 * phi.cos()];
            head_euler_rad = [0.12 * (1.0 - bloom) - 0.24 * bloom, -0.14 * sway, 0.10 * sway];
            ear_rx_rad = 0.14 * bloom;
            arm_l_upper_rx_rad = -0.68 * gather - 1.38 * bloom - 0.14 * sway;
            arm_r_upper_rx_rad = -0.68 * gather - 1.38 * bloom + 0.14 * sway;
            elbow_l_rx_rad = -(0.96 * (1.0 - bloom) + 0.34 * bloom);
            elbow_r_rx_rad = -(0.96 * (1.0 - bloom) + 0.34 * bloom);
            leg_lower_flex_rad = 0.44 * (1.0 - bloom) + 0.14 * bloom;
            tail_yaw_rad = 0.26 * sway;
        }
        ExtendedCreatureClipId::Expansion(ExpansionSpeciesClipId::TreantRootSlam) => {
            let heave = if u < 0.44 {
                1.0 - sp_smooth((u - 0.32) / 0.12)
            } else {
                0.0
            };
            let slam = sp_bell(u, 0.36, 0.76);
            let quake = sp_bell(u, 0.68, 1.0) * (12.0 * pi * u).sin();
            pelvis_offset_m = [
                0.0,
                (0.04_f32.min(0.02 * h)) * heave - (0.085_f32.min(0.045 * h)) * slam,
                -0.05 * lunge_l * heave + 0.14 * lunge_l * slam,
            ];
            pelvis_euler_rad = [-0.14 * heave + 0.22 * slam, 0.0, 0.05 * quake];
            torso_euler_rad = [-0.28 * heave + 0.36 * slam, 0.0, 0.08 * quake];
            head_euler_rad = [-0.26 * heave + 0.32 * slam, 0.0, 0.0];
            jaw_open_rad = 0.08 + 0.38 * slam;
            arm_l_upper_rx_rad = -1.46 * heave + 0.22 * slam;
            arm_r_upper_rx_rad = -1.46 * heave + 0.22 * slam;
            elbow_l_rx_rad = -(0.62 * heave + 0.26 * slam + 0.20 * quake.abs());
            elbow_r_rx_rad = -(0.62 * heave + 0.26 * slam + 0.20 * quake.abs());
            limb_stride_rad = 0.28 * heave;
            leg_lower_flex_rad = 0.38 * heave + 0.68 * slam;
        }
        ExtendedCreatureClipId::Expansion(ExpansionSpeciesClipId::VampireCapeStalk) => {
            let stride = phi.sin();
            let glide = phi.cos();
            pelvis_offset_m = [
                0.0,
                -(0.05_f32.min(0.035 * h)) * (0.85 + 0.15 * (2.0 * phi).cos()),
                0.05 * lunge_l * stride,
            ];
            pelvis_euler_rad = [0.10, -0.18 + 0.14 * stride, 0.0];
            torso_euler_rad = [0.14, -0.22 + 0.18 * stride, 0.06 * glide];
            head_euler_rad = [-0.12, 0.28 - 0.12 * stride, -0.08];
            ear_rx_rad = -0.12;
            arm_l_upper_rx_rad = -1.08 + 0.10 * glide;
            elbow_l_rx_rad = -1.24;
            arm_r_upper_rx_rad = -0.34 - 0.22 * stride;
            elbow_r_rx_rad = -(0.58 + 0.14 * stride.abs());
            limb_stride_rad = 0.34 * stride;
            leg_lower_flex_rad = 0.34 + 0.26 * (-stride).max(0.0);
            tail_pitch_rad = 0.24 + 0.16 * (2.0 * phi).sin();
            tail_yaw_rad = 0.28 * glide;
        }
        ExtendedCreatureClipId::Expansion(ExpansionSpeciesClipId::WerewolfMoonHowl) => {
            let crouch = if u < 0.26 {
                1.0 - sp_smooth((u - 0.16) / 0.10)
            } else {
                0.0
            };
            let howl = sp_bell(u, 0.18, 0.88);
            let vibrato = (10.0 * pi * u).sin() * howl;
            pelvis_offset_m = [0.0, -(0.055_f32.min(0.04 * h)) * crouch, 0.0];
            pelvis_euler_rad = [0.18 * crouch - 0.18 * howl, 0.0, 0.0];
            torso_euler_rad = [0.24 * crouch - 0.34 * howl, 0.0, 0.05 * vibrato];
            head_euler_rad = [
                0.28 * crouch - 0.54 * howl + 0.05 * vibrato,
                0.10 * (2.0 * pi * u).sin() * howl,
                0.0,
            ];
            jaw_open_rad = 0.12 + 0.58 * howl * (0.90 + 0.10 * (10.0 * pi * u).sin());
            ear_rx_rad = 0.26 * howl;
            arm_l_upper_rx_rad = -0.64 * crouch - 0.86 * howl;
            arm_r_upper_rx_rad = -0.64 * crouch - 0.86 * howl;
            elbow_l_rx_rad = -(0.96 * crouch + 0.44 * howl);
            elbow_r_rx_rad = -(0.96 * crouch + 0.44 * howl);
            leg_lower_flex_rad = 0.68 * crouch + 0.24 * howl;
            tail_pitch_rad = -0.16 * crouch + 0.30 * howl;
            tail_yaw_rad = 0.24 * (2.0 * phi).sin();
        }
        ExtendedCreatureClipId::Expansion(ExpansionSpeciesClipId::GhostPhaseWail) => {
            let wail = 0.5 + 0.5 * (phi - 0.3).sin();
            let sway = phi.sin();
            let shimmer = (3.0 * phi).sin();
            let sx = (0.94 - 0.08 * wail + 0.05 * shimmer).clamp(0.65, 1.48);
            let sy = (1.04 + 0.18 * wail).clamp(0.65, 1.48);
            let sz = (0.96 + 0.06 * (2.0 * phi).cos()).clamp(0.65, 1.48);
            gel_scale = [sx, sy, sz];
            pelvis_offset_m = [0.0, (0.04 + 0.06 * wail) * h, 0.0];
            pelvis_euler_rad = [-0.14 * wail + 0.06 * phi.cos(), 0.16 * sway, 0.10 * phi.cos()];
            torso_euler_rad = [-0.20 * wail + 0.08 * phi.cos(), 0.18 * sway, 0.12 * phi.cos()];
            head_euler_rad = [-0.34 * wail + 0.08 * shimmer, 0.20 * sway, 0.14 * phi.cos()];
            jaw_open_rad = 0.20 + 0.48 * (0.5 + 0.5 * (2.0 * phi - 0.3).sin());
            arm_l_upper_rx_rad = -0.96 - 0.34 * wail - 0.18 * sway;
            arm_r_upper_rx_rad = -0.96 - 0.34 * wail + 0.18 * sway;
            elbow_l_rx_rad = -(0.42 + 0.28 * (1.0 - wail));
            elbow_r_rx_rad = -(0.42 + 0.28 * (1.0 - wail));
            tail_pitch_rad = 0.22 * wail + 0.18 * (2.0 * phi).sin();
            tail_yaw_rad = 0.34 * sway;
        }
        ExtendedCreatureClipId::Expansion(ExpansionSpeciesClipId::ElementalCoreSurge) => {
            let charge = if u < 0.38 {
                1.0 - sp_smooth((u - 0.28) / 0.10)
            } else {
                0.0
            };
            let burst = sp_bell(u, 0.30, 0.78);
            let ripple = if u > 0.65 {
                (1.0 - u) * (6.0 * pi * u).sin()
            } else {
                0.0
            };
            let sx = (1.0 + 0.14 * charge - 0.10 * burst + 0.08 * ripple).clamp(0.65, 1.48);
            let sy = (1.0 - 0.14 * charge + 0.24 * burst - 0.06 * ripple).clamp(0.65, 1.48);
            let sz = (1.0 + 0.12 * charge - 0.08 * burst + 0.06 * ripple).clamp(0.65, 1.48);
            gel_scale = [sx, sy, sz];
            pelvis_offset_m = [0.0, (0.02 * charge + 0.11 * burst) * h, 0.0];
            pelvis_euler_rad = [0.14 * charge - 0.22 * burst, 0.22 * phi.sin(), 0.08 * (2.0 * phi).sin()];
            torso_euler_rad = [0.22 * charge - 0.28 * burst, 0.22 * phi.sin(), 0.0];
            head_euler_rad = [0.20 * charge - 0.34 * burst, -0.16 * phi.sin(), 0.0];
            arm_l_upper_rx_rad = -0.66 * charge - 1.24 * burst;
            arm_r_upper_rx_rad = -0.66 * charge - 1.24 * burst;
            elbow_l_rx_rad = -(1.08 * charge + 0.28 * burst);
            elbow_r_rx_rad = -(1.08 * charge + 0.28 * burst);
            tail_pitch_rad = -0.18 * charge + 0.32 * burst;
            tail_yaw_rad = 0.36 * (3.0 * phi).sin();
        }
        ExtendedCreatureClipId::Expansion(ExpansionSpeciesClipId::PlantTendrilSnap) => {
            let coil = if u < 0.42 {
                1.0 - sp_smooth((u - 0.30) / 0.12)
            } else {
                0.0
            };
            let snap = sp_bell(u, 0.34, 0.74);
            let gape = sp_bell(u, 0.06, 0.48);
            let chomp = sp_bell(u, 0.44, 0.72);
            pelvis_euler_rad = [-0.22 * coil + 0.24 * snap, 0.16 * phi.sin(), 0.0];
            torso_euler_rad = [-0.32 * coil + 0.42 * snap, 0.14 * (2.0 * phi).sin() * (1.0 - snap), 0.0];
            head_euler_rad = [-0.30 * coil + 0.44 * snap, -0.18 * phi.sin(), 0.0];
            jaw_open_rad = (0.08 + 0.60 * gape - 0.30 * chomp).clamp(0.03, 0.72);
            arm_l_upper_rx_rad = -0.58 * coil + 0.48 * snap;
            arm_r_upper_rx_rad = -0.58 * coil + 0.48 * snap;
            elbow_l_rx_rad = -0.34 * coil;
            elbow_r_rx_rad = -0.34 * coil;
            tail_pitch_rad = -0.18 * coil + 0.22 * snap;
            tail_yaw_rad = 0.30 * (2.0 * phi).sin();
        }
        ExtendedCreatureClipId::Expansion(ExpansionSpeciesClipId::AntfolkMandibleRally) => {
            let clack = (4.0 * phi).sin();
            let rally = 0.5 + 0.5 * phi.sin();
            let sway = (2.0 * phi).sin();
            pelvis_offset_m = [0.0, -(0.03_f32.min(0.025 * h)) * (1.0 - rally), 0.0];
            pelvis_euler_rad = [0.06 - 0.10 * rally, 0.12 * phi.sin(), 0.0];
            torso_euler_rad = [-0.12 * rally, 0.18 * phi.sin(), 0.0];
            head_euler_rad = [-0.16 * rally + 0.06 * clack, 0.22 * phi.cos(), 0.0];
            ear_rx_rad = -0.22 + 0.26 * (3.0 * phi).sin();
            arm_r_upper_rx_rad = -1.18 - 0.24 * rally + 0.16 * sway;
            elbow_r_rx_rad = -(0.34 + 0.20 * (1.0 - rally));
            arm_l_upper_rx_rad = -0.56 - 0.16 * sway;
            elbow_l_rx_rad = -0.78;
            limb_stride_rad = 0.20 * rally;
            leg_lower_flex_rad = 0.24 + 0.16 * (1.0 - rally);
            tail_pitch_rad = 0.20 + 0.16 * clack.abs();
            tail_yaw_rad = 0.20 * sway;
        }
        ExtendedCreatureClipId::Expansion(ExpansionSpeciesClipId::LeopardStalkPounce) => {
            let stalk = if u < 0.38 {
                1.0 - sp_smooth((u - 0.28) / 0.10)
            } else {
                0.0
            };
            let leap = sp_bell(u, 0.30, 0.74);
            let land = sp_bell(u, 0.68, 1.0);
            let wiggle = (6.0 * pi * (u / 0.38).clamp(0.0, 1.0)).sin() * stalk;
            pelvis_offset_m = [
                0.0,
                -(0.08_f32.min(0.095 * h)) * stalk + 0.22 * h * leap - (0.055_f32.min(0.065 * h)) * land,
                -0.05 * l * stalk + 0.32 * l * leap + 0.10 * l * land,
            ];
            pelvis_euler_rad = [0.14 * stalk - 0.28 * leap + 0.16 * land, 0.14 * wiggle, 0.0];
            torso_euler_rad = [0.16 * stalk - 0.22 * leap + 0.14 * land, -0.12 * wiggle, 0.0];
            head_euler_rad = [-0.14 * stalk + 0.18 * leap, 0.0, 0.0];
            jaw_open_rad = 0.06 + 0.48 * sp_bell(u, 0.34, 0.78);
            limb_stride_rad = 0.62 * leap - 0.24 * stalk;
            leg_lower_flex_rad = 0.50 * stalk + 0.22 * leap + 0.42 * land;
            leg_splay_rad = 0.12 * stalk;
            tail_pitch_rad = -0.12 * stalk + 0.34 * leap - 0.10 * land;
            tail_yaw_rad = 0.44 * (3.0 * phi).sin() * stalk + 0.24 * (2.0 * phi).sin() * leap;
        }
    }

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
        && tail_pitch_rad.is_finite()
        && throat_sac_scale.is_finite()
        && tongue_extend.is_finite();

    ExtendedCreaturePoseSample {
        clip,
        clip_key: clip.as_str().to_string(),
        group: clip.group(),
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
        throat_sac_scale,
        tongue_extend,
        finite,
    }
}

pub fn evaluate_extended_creature_pose_by_name(
    clip_name: &str,
    t_sec: f32,
    archetype_raw: &str,
    height_m: f32,
    length_m: f32,
) -> Option<ExtendedCreaturePoseSample> {
    let clip = ExtendedCreatureClipId::from_str_id(clip_name)?;
    let arch = CreatureArchetypeKey::parse_alias(archetype_raw);
    Some(evaluate_extended_creature_pose(
        clip, t_sec, arch, height_m, length_m,
    ))
}

/// Clade classification for species-authentic signature actions across all major animal/monster clades.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum CreatureSignatureClade {
    Amphibian,
    Bear,
    Feline,
    Canine,
    Deer,
    HornedUngulate,
    Boar,
    Equine,
    Serpent,
    DrakeDragon,
    Spider,
    Scorpion,
    Crab,
    Beetle,
    Avian,
    TreantGolem,
    Slime,
    HumanoidBiped,
}

impl CreatureSignatureClade {
    pub const ALL: [Self; 18] = [
        Self::Amphibian,
        Self::Bear,
        Self::Feline,
        Self::Canine,
        Self::Deer,
        Self::HornedUngulate,
        Self::Boar,
        Self::Equine,
        Self::Serpent,
        Self::DrakeDragon,
        Self::Spider,
        Self::Scorpion,
        Self::Crab,
        Self::Beetle,
        Self::Avian,
        Self::TreantGolem,
        Self::Slime,
        Self::HumanoidBiped,
    ];

    pub fn from_family_or_clade(raw: &str) -> Self {
        let s = raw.trim().to_ascii_lowercase();
        if s.contains("frog") || s.contains("toad") || s.contains("amphib") {
            Self::Amphibian
        } else if s.contains("bear") || s.contains("owlbear") || s.contains("strigibear") || s.contains("ursid") {
            Self::Bear
        } else if s.contains("slime") || s.contains("ooze") || s.contains("jelly") || s == "gel" {
            Self::Slime
        } else if s.contains("scorpion") {
            Self::Scorpion
        } else if s.contains("crab") || s.contains("lobster") || s.contains("crustacean") {
            Self::Crab
        } else if s.contains("beetle") || s.contains("scarab") || s.contains("stag_bug") || s.contains("mantis") {
            Self::Beetle
        } else if s.contains("spider") || s.contains("arachnid") {
            Self::Spider
        } else if s.contains("dragon") || s.contains("drake") || s.contains("wyvern") {
            Self::DrakeDragon
        } else if s.contains("serpent") || s.contains("snake") || s.contains("wyrm") || s.contains("viper") {
            Self::Serpent
        } else if s.contains("treant") || s.contains("golem") || s.contains("giant") || s.contains("ogre") || s.contains("troll") || s.contains("cyclops") {
            Self::TreantGolem
        } else if s.contains("horse") || s.contains("equine") || s.contains("pony") || s.contains("donkey") || s.contains("steed") {
            Self::Equine
        } else if s.contains("boar") || s.contains("swine") || s.contains("pig") || s.contains("hog") {
            Self::Boar
        } else if s.contains("deer") || s.contains("stag") || s.contains("elk") || s.contains("moose") || s.contains("cervid") {
            Self::Deer
        } else if s.contains("ram") || s.contains("bison") || s.contains("rhino") || s.contains("cattle") || s.contains("bull") || s.contains("ox") || s.contains("buffalo") || s.contains("goat") || s.contains("sheep") {
            Self::HornedUngulate
        } else if s.contains("feline") || s.contains("felid") || s.contains("cat") || s.contains("leopard") || s.contains("tiger") || s.contains("lion") || s.contains("panther") || s.contains("lynx") {
            Self::Feline
        } else if s.contains("wolf") || s.contains("canid") || s.contains("canine") || s.contains("hound") || s.contains("fox") || s.contains("dog") || s.contains("warg") {
            Self::Canine
        } else if s.contains("avian") || s.contains("bird") || s.contains("gryphon") || s.contains("griffin") || s.contains("eagle") || s.contains("hawk") || s.contains("bat") || s.contains("harpy") || s.contains("duck") || s.contains("goose") || s.contains("crane") || s.contains("sparrow") || s.contains("owl") {
            Self::Avian
        } else {
            Self::HumanoidBiped
        }
    }
}

/// All 10 smooth locomotion clades used by anti-glitch flee evaluation across JS, Rust, and Godot.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum SmoothFleeClade {
    Quadruped,
    Biped,
    Avian,
    Hopper,
    Arachnid,
    Serpent,
    Aquatic,
    Slime,
    MultiLimb,
    TreantGolem,
}

impl SmoothFleeClade {
    pub const ALL: [Self; 10] = [
        Self::Quadruped,
        Self::Biped,
        Self::Avian,
        Self::Hopper,
        Self::Arachnid,
        Self::Serpent,
        Self::Aquatic,
        Self::Slime,
        Self::MultiLimb,
        Self::TreantGolem,
    ];

    pub fn as_str(self) -> &'static str {
        match self {
            Self::Quadruped => "quadruped",
            Self::Biped => "biped",
            Self::Avian => "avian",
            Self::Hopper => "hopper",
            Self::Arachnid => "arachnid",
            Self::Serpent => "serpent",
            Self::Aquatic => "aquatic",
            Self::Slime => "slime",
            Self::MultiLimb => "multi_limb",
            Self::TreantGolem => "treant_golem",
        }
    }

    pub fn max_freq_hz(self) -> f32 {
        match self {
            Self::Quadruped => 2.15,
            Self::Biped => 2.20,
            Self::Avian => 2.25,
            Self::Hopper => 1.95,
            Self::Arachnid => 2.30,
            Self::Serpent => 1.85,
            Self::Aquatic => 2.00,
            Self::Slime => 1.85,
            Self::MultiLimb => 2.10,
            Self::TreantGolem => 1.35,
        }
    }

    pub fn from_str_or_family(raw: &str) -> Self {
        let s = raw.trim().to_ascii_lowercase();
        match s.as_str() {
            "quadruped" => return Self::Quadruped,
            "biped" => return Self::Biped,
            "avian" | "avian_winged" => return Self::Avian,
            "hopper" => return Self::Hopper,
            "arachnid" => return Self::Arachnid,
            "serpent" | "serpentine" => return Self::Serpent,
            "aquatic" => return Self::Aquatic,
            "slime" | "gel" => return Self::Slime,
            "multi_limb" | "multilimb" => return Self::MultiLimb,
            "treant_golem" => return Self::TreantGolem,
            _ => {}
        }
        if s.contains("slime") || s.contains("ooze") || s.contains("jelly") {
            Self::Slime
        } else if s.contains("frog") || s.contains("toad") || s.contains("rabbit") || s.contains("hare") || s.contains("hopper") {
            Self::Hopper
        } else if s.contains("treant") || s.contains("golem") || s.contains("giant") || s.contains("ogre") || s.contains("troll") {
            Self::TreantGolem
        } else if s.contains("centipede") || s.contains("beetle") || s.contains("crab") || s.contains("insect") || s.contains("ant") {
            Self::MultiLimb
        } else if s.contains("spider") || s.contains("scorpion") || s.contains("arachnid") {
            Self::Arachnid
        } else if s.contains("snake") || s.contains("serpent") || s.contains("wyrm") || s.contains("viper") {
            Self::Serpent
        } else if s.contains("fish") || s.contains("shark") || s.contains("whale") || s.contains("aquatic") || s.contains("octopus") {
            Self::Aquatic
        } else if s.contains("bird") || s.contains("avian") || s.contains("gryphon") || s.contains("griffin") || s.contains("bat") || s.contains("dragon") || s.contains("drake") || s.contains("wyvern") || s.contains("eagle") || s.contains("duck") || s.contains("goose") || s.contains("sparrow") || s.contains("harpy") {
            Self::Avian
        } else if s.contains("human") || s.contains("goblin") || s.contains("kobold") || s.contains("elf") || s.contains("dwarf") || s.contains("bandit") || s.contains("skeleton") || s.contains("biped") {
            Self::Biped
        } else {
            Self::Quadruped
        }
    }
}

/// Deterministic signature action & smooth flee pose output shared with JS & Godot.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CreatureSignaturePoseSample {
    pub clade: CreatureSignatureClade,
    pub t_sec: f32,
    pub u: f32,
    pub pelvis_offset_m: [f32; 3],
    pub pelvis_euler_rad: [f32; 3],
    pub torso_euler_rad: [f32; 3],
    pub head_euler_rad: [f32; 3],
    pub jaw_open_rad: f32,
    pub arm_l_upper_rx_rad: f32,
    pub arm_r_upper_rx_rad: f32,
    pub arm_l_splay_rz_rad: f32,
    pub arm_r_splay_rz_rad: f32,
    pub elbow_l_rx_rad: f32,
    pub elbow_r_rx_rad: f32,
    pub limb_stride_rad: f32,
    pub leg_lower_flex_rad: f32,
    pub leg_splay_rad: f32,
    pub hind_hip_rx_rad: f32,
    pub hind_knee_rx_rad: f32,
    pub wing_flap_rad: f32,
    pub wing_unfold: f32,
    pub tail_yaw_rad: f32,
    pub tail_pitch_rad: f32,
    pub spine_wave_rad: f32,
    pub gel_scale: [f32; 3],
    #[serde(default)]
    pub throat_sac_scale: f32,
    #[serde(default)]
    pub tongue_extend: f32,
    #[serde(default)]
    pub vfx_event: Option<String>,
    #[serde(default)]
    pub vfx_intensity: f32,
    pub finite: bool,
}

fn c2_smootherstep(v: f32) -> f32 {
    let x = v.clamp(0.0, 1.0);
    x * x * x * (x * (x * 6.0 - 15.0) + 10.0)
}

/// Evaluate species-authentic signature actions across all major clades (amphibian vocal-sac
/// croak & jaw-open extending tongue-lash, bear rear-up lunge-swipe, feline pounce, canine
/// snap-bite, ungulate antler/horn/tusk/buck, serpent fang lunge, drake breath, arachnid/
/// scorpion/crab/beetle, avian talon swoop, treant/golem slam, slime Q-elastic lunge).
pub fn evaluate_creature_signature_pose(
    action_id: &str,
    clade_or_family: &str,
    t_sec: f32,
    height_m: f32,
    length_m: f32,
) -> CreatureSignaturePoseSample {
    let pi = std::f32::consts::PI;
    let tau = std::f32::consts::TAU;
    let act = action_id.trim().to_ascii_lowercase();
    let clade = CreatureSignatureClade::from_family_or_clade(clade_or_family);
    if let Some(skill) = SpeciesSkillKind::from_str_id(&act) {
        return evaluate_species_skill_pose(skill, clade, t_sec, skill.default_duration_sec());
    }
    let safe_t = if t_sec.is_finite() { t_sec } else { 0.0 };
    let h = if height_m.is_finite() { height_m.max(0.05) } else { 1.0 };
    let l = if length_m.is_finite() { length_m.max(0.05) } else { h };

    let mut pelvis_offset_m = [0.0_f32; 3];
    let mut pelvis_euler_rad = [0.0_f32; 3];
    let mut torso_euler_rad = [0.0_f32; 3];
    let mut head_euler_rad = [0.0_f32; 3];
    let mut jaw_open_rad = 0.0_f32;
    let mut arm_l_upper_rx_rad = 0.0_f32;
    let mut arm_r_upper_rx_rad = 0.0_f32;
    let mut arm_l_splay_rz_rad = 0.0_f32;
    let mut arm_r_splay_rz_rad = 0.0_f32;
    let mut elbow_l_rx_rad = -0.18_f32;
    let mut elbow_r_rx_rad = -0.18_f32;
    let mut limb_stride_rad = 0.0_f32;
    let mut leg_lower_flex_rad = 0.0_f32;
    let mut leg_splay_rad = 0.0_f32;
    let mut hind_hip_rx_rad = 0.0_f32;
    let mut hind_knee_rx_rad = 0.0_f32;
    let mut wing_flap_rad = 0.0_f32;
    let mut wing_unfold = 0.0_f32;
    let mut tail_yaw_rad = 0.0_f32;
    let mut tail_pitch_rad = 0.0_f32;
    let mut spine_wave_rad = 0.0_f32;
    let mut gel_scale = [1.0_f32; 3];
    let mut throat_sac_scale = 0.0_f32;
    let mut tongue_extend = 0.0_f32;

    let dur = match act.as_str() {
        "croak" | "throat_sac_croak" | "throat_puff" | "bellow" | "intimidate"
            if clade == CreatureSignatureClade::Amphibian
                || matches!(act.as_str(), "croak" | "throat_sac_croak" | "throat_puff") =>
        {
            1.20
        }
        "tongue_lash" | "tongue_snap" | "tongue_snap_lunge" | "snatch" => 0.90,
        "attack" if clade == CreatureSignatureClade::Amphibian => 0.90,
        "bear_maul" | "bear_standing_maul" | "bear_rear_roar" | "maul" | "swipe" => 1.45,
        "attack" | "attack_claw_l" | "attack_claw_r" if clade == CreatureSignatureClade::Bear => 1.45,
        _ => 1.25,
    };
    let u = sp_phase01(safe_t, dur);

    // 1. Amphibian Idle (subtle vocal-sac breathing, tongue strictly 0.0, zero torso bloat)
    if clade == CreatureSignatureClade::Amphibian && act == "idle" {
        let breath = 0.5 + 0.5 * (tau * u).sin();
        throat_sac_scale = 0.06 + 0.08 * breath;
        torso_euler_rad[0] = -0.025 * breath;
        head_euler_rad[0] = -0.02 * breath;
        jaw_open_rad = 0.0;
        tongue_extend = 0.0;
    } else if matches!(act.as_str(), "croak" | "throat_sac_croak" | "throat_puff")
        || (clade == CreatureSignatureClade::Amphibian && matches!(act.as_str(), "bellow" | "intimidate"))
    {
        // 2. Amphibian Vocal-Sac Puff Croak (ZERO whole-body scale bloat, closed mouth, retracted tongue)
        let s = (pi * u).sin().max(0.0);
        let p = s * s; // C^2 smooth pulse 0 -> 1 -> 0
        throat_sac_scale = 0.60 * p;
        torso_euler_rad[0] = -0.14 * p;
        head_euler_rad[0] = -0.18 * p;
        jaw_open_rad = 0.0;
        tongue_extend = 0.0;
        leg_splay_rad = 0.08 * p;
    } else if matches!(act.as_str(), "tongue_lash" | "tongue_snap" | "tongue_snap_lunge" | "snatch")
        || (clade == CreatureSignatureClade::Amphibian && act == "attack")
    {
        // 3. Amphibian Jaw-Open Extending Tongue-Lash (5-stage authentic biomechanics)
        if u < 0.18 {
            // u in 0.00..0.18: crouch aim, jaw ramps up, tongue strictly 0.0
            let k = c2_smootherstep(u / 0.18);
            pelvis_offset_m = [0.0, -(0.06 * h).min(0.03) * k, -0.04 * l * k];
            torso_euler_rad[0] = 0.14 * k;
            head_euler_rad[0] = -0.10 * k;
            jaw_open_rad = 0.24 * k;
            tongue_extend = 0.0;
            throat_sac_scale = 0.04 * k;
            leg_lower_flex_rad = 0.52 * k;
        } else if u < 0.36 {
            // u in 0.18..0.36: jaw opens WIDE (0.68..0.80), tongue shoots 0 -> 1, slight forward head lunge
            let k = c2_smootherstep((u - 0.18) / 0.18);
            pelvis_offset_m = [0.0, -(0.06 * h).min(0.03) * (1.0 - 0.65 * k), (-0.04 + 0.22 * k) * l];
            torso_euler_rad[0] = 0.14 + 0.12 * k;
            head_euler_rad[0] = -0.10 + 0.26 * k;
            jaw_open_rad = 0.24 + 0.54 * k;
            tongue_extend = k;
            throat_sac_scale = 0.04 * (1.0 - k);
            leg_lower_flex_rad = 0.52 * (1.0 - 0.5 * k);
        } else if u < 0.56 {
            // u in 0.36..0.56: sticky hold at peak (tongue_extend ~ 0.94..1.0, jaw_open ~ 0.72..0.78)
            let k = (u - 0.36) / 0.20;
            pelvis_offset_m = [0.0, -(0.02 * h).min(0.012), 0.18 * l * (1.0 - 0.08 * k)];
            torso_euler_rad[0] = 0.26 - 0.04 * k;
            head_euler_rad[0] = 0.16;
            jaw_open_rad = 0.78 - 0.05 * k;
            tongue_extend = 1.0 - 0.05 * k;
            leg_lower_flex_rad = 0.26;
        } else if u < 0.78 {
            // u in 0.56..0.78: rapid elastic snap-back (tongue -> 0.0 BEFORE jaw closes!)
            let k_tongue = c2_smootherstep((u - 0.56) / 0.14); // hits 1.0 at u=0.70!
            let k_jaw = c2_smootherstep((u - 0.64) / 0.14);
            pelvis_offset_m = [0.0, -(0.02 * h).min(0.012) * (1.0 - k_jaw), 0.165 * l * (1.0 - k_jaw)];
            torso_euler_rad[0] = 0.22 * (1.0 - k_jaw);
            head_euler_rad[0] = 0.16 * (1.0 - k_jaw) - 0.08 * k_jaw;
            tongue_extend = 0.95 * (1.0 - k_tongue);
            jaw_open_rad = 0.73 * (1.0 - 0.78 * k_jaw);
            leg_lower_flex_rad = 0.26 * (1.0 - k_jaw);
        } else {
            // u in 0.78..1.00: jaw -> 0, subtle swallow pulse on throat_sac_scale ~ 0.22, settle
            let k = (u - 0.78) / 0.22;
            let k_close = c2_smootherstep((u - 0.78) / 0.08);
            let swallow = (pi * k).sin().max(0.0).powi(2);
            jaw_open_rad = 0.16 * (1.0 - k_close);
            tongue_extend = 0.0;
            throat_sac_scale = 0.22 * swallow;
            head_euler_rad[0] = -0.08 * (1.0 - c2_smootherstep(k));
        }
    } else if clade == CreatureSignatureClade::Bear
        || matches!(act.as_str(), "bear_maul" | "bear_standing_maul" | "bear_rear_roar" | "maul" | "swipe")
    {
        // 4. Bear Rear-Up, Lunge & Sweeping Claw Swipe (left/right alternation on attack_claw_l/r)
        let swipe_sign: f32 = if act == "attack_claw_l" { -1.0 } else { 1.0 };
        if u < 0.34 {
            let r = c2_smootherstep(u / 0.34);
            pelvis_offset_m = [0.0, 0.12 * h * r, -0.08 * l * r];
            pelvis_euler_rad = [-0.60 * r, -0.14 * swipe_sign * r, 0.0];
            torso_euler_rad = [-0.38 * r, -0.22 * swipe_sign * r, 0.0];
            head_euler_rad = [0.28 * r, 0.10 * swipe_sign * r, 0.0];
            jaw_open_rad = 0.62 * r;
            arm_l_upper_rx_rad = -1.26 * r;
            arm_r_upper_rx_rad = -1.26 * r;
            arm_l_splay_rz_rad = -0.38 * r;
            arm_r_splay_rz_rad = 0.38 * r;
            elbow_l_rx_rad = -0.54 * r;
            elbow_r_rx_rad = -0.54 * r;
            hind_hip_rx_rad = 0.56 * r;
            hind_knee_rx_rad = 0.36 * r;
            leg_lower_flex_rad = 0.36 * r;
            leg_splay_rad = 0.26 * r;
        } else if u < 0.60 {
            let k = c2_smootherstep((u - 0.34) / 0.26);
            let swipe_arc = (pi * k).sin();
            pelvis_offset_m = [0.0, 0.12 * h * (1.0 - k) - (0.04 * h).min(0.06) * k, (-0.08 + 0.38 * k) * l];
            pelvis_euler_rad = [-0.60 + 0.76 * k, (-0.14 + 0.42 * k) * swipe_sign, 0.05 * swipe_sign * swipe_arc];
            torso_euler_rad = [-0.38 + 0.58 * k, (-0.22 + 0.68 * k) * swipe_sign, 0.06 * swipe_sign * swipe_arc];
            head_euler_rad = [0.28 * (1.0 - 0.6 * k), -0.26 * swipe_sign * swipe_arc, 0.0];
            jaw_open_rad = 0.62 * (1.0 - 0.30 * k);
            if swipe_sign > 0.0 {
                arm_r_upper_rx_rad = -1.26 + 1.80 * k;
                arm_r_splay_rz_rad = 0.38 - 0.72 * swipe_arc;
                arm_l_upper_rx_rad = -1.26 + 0.92 * k;
                arm_l_splay_rz_rad = -0.38 * (1.0 - 0.4 * k);
            } else {
                arm_l_upper_rx_rad = -1.26 + 1.80 * k;
                arm_l_splay_rz_rad = -0.38 + 0.72 * swipe_arc;
                arm_r_upper_rx_rad = -1.26 + 0.92 * k;
                arm_r_splay_rz_rad = 0.38 * (1.0 - 0.4 * k);
            }
            elbow_l_rx_rad = -0.54 + 0.30 * k;
            elbow_r_rx_rad = -0.54 + 0.30 * k;
            hind_hip_rx_rad = 0.56 * (1.0 - k) - 0.24 * k;
            hind_knee_rx_rad = 0.36 + 0.24 * swipe_arc;
            limb_stride_rad = 0.52 * swipe_arc;
            leg_lower_flex_rad = 0.36 + 0.24 * swipe_arc;
            leg_splay_rad = 0.26 * (1.0 - 0.3 * k);
        } else {
            let k = c2_smootherstep((u - 0.60) / 0.40);
            let recoil = (pi * k).sin();
            pelvis_offset_m = [0.0, -(0.04 * h).min(0.06) * (1.0 - k + 0.5 * recoil), 0.30 * l * (1.0 - k)];
            pelvis_euler_rad = [0.16 * (1.0 - k), 0.28 * swipe_sign * (1.0 - k), 0.0];
            torso_euler_rad = [0.20 * (1.0 - k) + 0.08 * recoil, 0.46 * swipe_sign * (1.0 - k), 0.0];
            head_euler_rad = [0.11 * (1.0 - k), 0.0, 0.0];
            jaw_open_rad = 0.43 * (1.0 - k);
            if swipe_sign > 0.0 {
                arm_r_upper_rx_rad = 0.54 * (1.0 - k);
                arm_l_upper_rx_rad = -0.34 * (1.0 - k);
            } else {
                arm_l_upper_rx_rad = 0.54 * (1.0 - k);
                arm_r_upper_rx_rad = -0.34 * (1.0 - k);
            }
            elbow_l_rx_rad = -0.24 * (1.0 - k);
            elbow_r_rx_rad = -0.24 * (1.0 - k);
            hind_hip_rx_rad = -0.24 * (1.0 - k);
            hind_knee_rx_rad = 0.36 * (1.0 - k) + 0.16 * recoil;
            leg_lower_flex_rad = 0.36 * (1.0 - k) + 0.16 * recoil;
            leg_splay_rad = 0.18 * (1.0 - k);
        }
    } else {
        // 5. All Other Major Clades' Authentic Signature Actions
        match clade {
            CreatureSignatureClade::Feline => {
                // Deep crouch coil -> explosive spine-stretched pounce + twin paw swipe & bite
                let coil = if u < 0.34 { c2_smootherstep(u / 0.34) } else { 1.0 - c2_smootherstep((u - 0.34) / 0.12) };
                let pounce = sp_bell(u, 0.30, 0.72);
                let land = sp_bell(u, 0.66, 1.0);
                pelvis_offset_m = [0.0, -(0.11 * h).min(0.09) * coil + 0.24 * h * pounce - (0.06 * h).min(0.06) * land, (-0.08 * coil + 0.38 * pounce + 0.10 * land) * l];
                pelvis_euler_rad = [0.22 * coil - 0.30 * pounce + 0.16 * land, 0.0, 0.0];
                torso_euler_rad = [0.26 * coil - 0.28 * pounce + 0.14 * land, 0.0, 0.0];
                head_euler_rad = [-0.20 * coil + 0.22 * pounce, 0.0, 0.0];
                jaw_open_rad = 0.58 * pounce;
                arm_l_upper_rx_rad = -1.16 * pounce;
                arm_r_upper_rx_rad = -1.16 * pounce;
                elbow_l_rx_rad = -(0.82 * coil + 0.24 * pounce);
                elbow_r_rx_rad = -(0.82 * coil + 0.24 * pounce);
                limb_stride_rad = 0.72 * pounce - 0.32 * coil;
                leg_lower_flex_rad = 0.88 * coil + 0.24 * pounce + 0.56 * land;
                tail_pitch_rad = -0.18 * coil + 0.44 * pounce;
                tail_yaw_rad = 0.36 * (2.0 * pi * u).sin() * coil;
            }
            CreatureSignatureClade::Canine => {
                // Low shoulder stalk -> rapid snap-bite lunge + lateral head shake
                let stalk = if u < 0.32 { c2_smootherstep(u / 0.32) } else { 1.0 - c2_smootherstep((u - 0.32) / 0.10) };
                let lunge = sp_bell(u, 0.28, 0.64);
                let shake = sp_bell(u, 0.52, 0.88) * (8.0 * pi * u).sin();
                pelvis_offset_m = [0.0, -(0.09 * h).min(0.08) * stalk + 0.05 * h * lunge, (-0.06 * stalk + 0.34 * lunge) * l];
                torso_euler_rad = [0.24 * stalk - 0.16 * lunge, 0.18 * shake, 0.0];
                head_euler_rad = [-0.18 * stalk + 0.24 * lunge, 0.42 * shake, 0.24 * shake];
                jaw_open_rad = 0.68 * sp_bell(u, 0.24, 0.52) + 0.12 * sp_bell(u, 0.52, 0.85);
                limb_stride_rad = 0.68 * lunge - 0.34 * stalk;
                leg_lower_flex_rad = 0.78 * stalk + 0.32 * lunge;
                tail_pitch_rad = 0.22 * lunge;
                tail_yaw_rad = 0.30 * shake;
            }
            CreatureSignatureClade::Deer => {
                // Deer lateral antler sweep + forehoof stomp
                let load = if u < 0.36 { c2_smootherstep(u / 0.36) } else { 1.0 - c2_smootherstep((u - 0.36) / 0.14) };
                let sweep = sp_bell(u, 0.32, 0.74);
                let stomp = sp_bell(u, 0.60, 0.96);
                pelvis_offset_m = [0.0, -(0.06 * h).min(0.08) * load + 0.05 * h * stomp, (-0.06 * load + 0.28 * sweep) * l];
                torso_euler_rad = [0.28 * load - 0.20 * sweep, 0.24 * load - 0.44 * sweep, 0.0];
                head_euler_rad = [0.64 * load - 0.46 * sweep, 0.34 * load - 0.62 * sweep, 0.28 * sweep];
                arm_r_upper_rx_rad = -0.86 * stomp;
                limb_stride_rad = 0.56 * sweep - 0.42 * stomp;
                leg_lower_flex_rad = 0.58 * load + 0.72 * stomp;
            }
            CreatureSignatureClade::HornedUngulate => {
                // Ram/bison/rhino lowered-head horn ram charge
                let brace = if u < 0.36 { c2_smootherstep(u / 0.36) } else { 1.0 - c2_smootherstep((u - 0.36) / 0.12) };
                let ram = sp_bell(u, 0.32, 0.78);
                pelvis_offset_m = [0.0, -(0.08 * h).min(0.10) * brace, (-0.10 * brace + 0.36 * ram) * l];
                torso_euler_rad = [0.34 * brace + 0.18 * ram, 0.0, 0.0];
                head_euler_rad = [0.72 * brace + 0.12 * ram, 0.0, 0.0];
                limb_stride_rad = 0.76 * (4.0 * pi * u).sin() * ram;
                leg_lower_flex_rad = 0.64 * brace + 0.58 * ram;
                leg_splay_rad = 0.20 * brace;
            }
            CreatureSignatureClade::Boar => {
                // Boar low snout dig -> upward diagonal tusk slash
                let dig = if u < 0.36 { c2_smootherstep(u / 0.36) } else { 1.0 - c2_smootherstep((u - 0.36) / 0.12) };
                let slash = sp_bell(u, 0.32, 0.76);
                pelvis_offset_m = [0.0, -(0.09 * h).min(0.08) * dig + 0.04 * h * slash, (-0.06 * dig + 0.32 * slash) * l];
                torso_euler_rad = [0.32 * dig - 0.26 * slash, -0.22 * dig + 0.42 * slash, 0.12 * slash];
                head_euler_rad = [0.62 * dig - 0.56 * slash, -0.28 * dig + 0.54 * slash, 0.26 * slash];
                jaw_open_rad = 0.38 * slash;
                limb_stride_rad = 0.58 * (4.0 * pi * u).sin() * slash;
                leg_lower_flex_rad = 0.62 * dig + 0.44 * slash;
            }
            CreatureSignatureClade::Equine => {
                // Horse forward weight shift -> explosive twin hind-leg buck kick
                let shift = if u < 0.30 { c2_smootherstep(u / 0.30) } else { 1.0 - c2_smootherstep((u - 0.30) / 0.12) };
                let buck = sp_bell(u, 0.26, 0.72);
                pelvis_offset_m = [0.0, -(0.05 * h).min(0.08) * shift + 0.18 * h * buck, (0.06 * shift - 0.16 * buck) * l];
                pelvis_euler_rad = [-0.10 * shift + 0.44 * buck, 0.0, 0.0];
                torso_euler_rad = [0.24 * shift + 0.22 * buck, 0.0, 0.0];
                head_euler_rad = [0.36 * shift + 0.20 * buck, 0.0, 0.0];
                hind_hip_rx_rad = 1.05 * buck;
                hind_knee_rx_rad = 0.88 * shift + 0.18 * buck;
                limb_stride_rad = -0.96 * buck + 0.24 * shift;
                leg_lower_flex_rad = 0.82 * shift + 0.20 * buck;
                tail_pitch_rad = 0.48 * buck;
            }
            CreatureSignatureClade::Serpent => {
                // Serpent S-coil lateral pullback -> lightning straight fang strike lunge
                let coil = if u < 0.40 { c2_smootherstep(u / 0.40) } else { 1.0 - c2_smootherstep((u - 0.40) / 0.10) };
                let strike = sp_bell(u, 0.36, 0.68);
                pelvis_offset_m = [0.0, 0.08 * h * coil, (-0.12 * coil + 0.44 * strike) * l];
                torso_euler_rad = [-0.30 * coil + 0.22 * strike, 0.48 * coil - 0.16 * strike, 0.0];
                spine_wave_rad = 0.78 * coil * (2.0 * pi * u).sin() + 0.12 * strike;
                head_euler_rad = [-0.24 * coil + 0.32 * strike, -0.36 * coil, 0.0];
                jaw_open_rad = 0.30 * coil + 0.76 * strike;
                tail_yaw_rad = -0.58 * coil + 0.28 * strike;
            }
            CreatureSignatureClade::DrakeDragon => {
                // Drake/dragon raised-neck wing-flare wide-jaw breath projection
                let inhale = if u < 0.36 { c2_smootherstep(u / 0.36) } else { 1.0 - c2_smootherstep((u - 0.36) / 0.12) };
                let breath = sp_bell(u, 0.32, 0.86);
                pelvis_offset_m = [0.0, -(0.04 * h).min(0.06) * inhale, (-0.08 * inhale + 0.18 * breath) * l];
                pelvis_euler_rad = [-0.18 * inhale + 0.14 * breath, 0.0, 0.0];
                torso_euler_rad = [-0.32 * inhale + 0.22 * breath, 0.20 * (2.0 * pi * u).sin() * breath, 0.0];
                head_euler_rad = [-0.38 * inhale + 0.24 * breath, 0.28 * (2.0 * pi * u).sin() * breath, 0.0];
                jaw_open_rad = 0.16 * inhale + 0.74 * breath;
                wing_unfold = (0.68 * inhale + 0.96 * breath).clamp(0.0, 1.0);
                wing_flap_rad = 0.64 * inhale + 0.92 * breath;
                tail_pitch_rad = -0.22 * inhale + 0.30 * breath;
                tail_yaw_rad = 0.34 * (2.0 * pi * u).sin();
            }
            CreatureSignatureClade::Spider => {
                // Spider forelegs 1-2 dramatic upward threat-rear + downward fang stab (rear legs planted)
                let rear = if u < 0.42 { c2_smootherstep(u / 0.42) } else { 1.0 - c2_smootherstep((u - 0.42) / 0.12) };
                let stab = sp_bell(u, 0.38, 0.78);
                pelvis_offset_m = [0.0, 0.10 * h * rear - (0.05 * h).min(0.04) * stab, (-0.05 * rear + 0.24 * stab) * l];
                pelvis_euler_rad = [-0.46 * rear + 0.24 * stab, 0.0, 0.0];
                torso_euler_rad = [-0.22 * rear + 0.34 * stab, 0.0, 0.0];
                head_euler_rad = [-0.16 * rear + 0.28 * stab, 0.0, 0.0];
                jaw_open_rad = 0.64 * rear + 0.22 * stab;
                arm_l_upper_rx_rad = -1.12 * rear + 0.42 * stab;
                arm_r_upper_rx_rad = -1.12 * rear + 0.42 * stab;
                leg_splay_rad = 0.54 * rear + 0.22 * stab;
                leg_lower_flex_rad = 0.42 * rear + 0.68 * stab;
            }
            CreatureSignatureClade::Scorpion => {
                // Scorpion pincer snap + dramatic overhead curled tail-sting whip
                let curl = if u < 0.40 { c2_smootherstep(u / 0.40) } else { 1.0 - c2_smootherstep((u - 0.40) / 0.12) };
                let sting = sp_bell(u, 0.36, 0.74);
                pelvis_offset_m = [0.0, -(0.04 * h).min(0.03) * curl, (-0.04 * curl + 0.20 * sting) * l];
                torso_euler_rad = [-0.14 * curl + 0.20 * sting, 0.16 * curl - 0.16 * sting, 0.0];
                arm_l_upper_rx_rad = -0.84 * curl - 0.32 * sting;
                arm_r_upper_rx_rad = -0.96 * curl - 0.44 * sting;
                elbow_l_rx_rad = -0.68 * curl;
                elbow_r_rx_rad = -0.68 * curl;
                tail_pitch_rad = 1.24 * curl - 1.48 * sting;
                tail_yaw_rad = 0.18 * (2.0 * pi * u).sin();
                leg_splay_rad = 0.46;
            }
            CreatureSignatureClade::Crab => {
                // Crab low wide stance + asymmetric heavy pincer clamp
                let cock = if u < 0.38 { c2_smootherstep(u / 0.38) } else { 1.0 - c2_smootherstep((u - 0.38) / 0.14) };
                let clamp_s = sp_bell(u, 0.34, 0.78);
                pelvis_offset_m = [0.04 * l * (2.0 * pi * u).sin(), -(0.04 * h).min(0.03) * cock, 0.14 * l * clamp_s];
                torso_euler_rad = [-0.12 * cock + 0.16 * clamp_s, 0.26 * cock - 0.34 * clamp_s, 0.08 * clamp_s];
                arm_r_upper_rx_rad = -1.12 * cock + 0.46 * clamp_s;
                arm_l_upper_rx_rad = -0.58 * cock - 0.28 * clamp_s;
                elbow_r_rx_rad = -(0.72 * cock + 0.34 * clamp_s);
                elbow_l_rx_rad = -0.56;
                leg_splay_rad = 0.58;
            }
            CreatureSignatureClade::Beetle => {
                // Beetle low brace -> upward horn scoop
                let brace = if u < 0.38 { c2_smootherstep(u / 0.38) } else { 1.0 - c2_smootherstep((u - 0.38) / 0.12) };
                let scoop = sp_bell(u, 0.34, 0.78);
                pelvis_offset_m = [0.0, -(0.06 * h).min(0.04) * brace + 0.06 * h * scoop, (-0.06 * brace + 0.24 * scoop) * l];
                torso_euler_rad = [0.34 * brace - 0.42 * scoop, 0.0, 0.0];
                head_euler_rad = [0.58 * brace - 0.74 * scoop, 0.0, 0.0];
                leg_splay_rad = 0.44 * brace;
                leg_lower_flex_rad = 0.64 * brace + 0.28 * scoop;
            }
            CreatureSignatureClade::Avian => {
                // Symmetrical high wing flare -> forward talon swoop + downstroke buffet + beak snap
                let flare = if u < 0.36 { c2_smootherstep(u / 0.36) } else { 1.0 - c2_smootherstep((u - 0.36) / 0.14) };
                let swoop = sp_bell(u, 0.32, 0.76);
                pelvis_offset_m = [0.0, 0.22 * h * flare + 0.08 * h * swoop, (-0.05 * flare + 0.36 * swoop) * l];
                pelvis_euler_rad = [-0.26 * flare + 0.34 * swoop, 0.0, 0.0];
                torso_euler_rad = [-0.22 * flare + 0.28 * swoop, 0.0, 0.0];
                head_euler_rad = [-0.20 * flare + 0.42 * swoop, 0.0, 0.0];
                jaw_open_rad = 0.24 * flare + 0.56 * swoop;
                wing_unfold = (0.94 * flare + 0.88 * swoop).clamp(0.0, 1.0);
                wing_flap_rad = 1.02 * flare - 0.78 * swoop;
                limb_stride_rad = -0.84 * swoop;
                leg_lower_flex_rad = 0.68 * flare + 0.24 * swoop;
            }
            CreatureSignatureClade::TreantGolem => {
                // Massive telegraphed overhead dual-arm wind-up -> seismic ground slam + recoil
                let heave = if u < 0.46 { c2_smootherstep(u / 0.46) } else { 1.0 - c2_smootherstep((u - 0.46) / 0.12) };
                let slam = sp_bell(u, 0.42, 0.78);
                let recoil = sp_bell(u, 0.72, 1.0);
                pelvis_offset_m = [0.0, 0.05 * h * heave - (0.09 * h).min(0.14) * slam, (-0.06 * heave + 0.20 * slam) * l];
                pelvis_euler_rad = [-0.18 * heave + 0.24 * slam, 0.0, 0.0];
                torso_euler_rad = [-0.34 * heave + 0.46 * slam - 0.10 * recoil, 0.0, 0.0];
                head_euler_rad = [-0.28 * heave + 0.36 * slam, 0.0, 0.0];
                jaw_open_rad = 0.46 * slam;
                arm_l_upper_rx_rad = -1.56 * heave + 0.72 * slam;
                arm_r_upper_rx_rad = -1.56 * heave + 0.72 * slam;
                elbow_l_rx_rad = -(0.68 * heave + 0.22 * slam);
                elbow_r_rx_rad = -(0.68 * heave + 0.22 * slam);
                leg_lower_flex_rad = 0.36 * heave + 0.72 * slam;
            }
            CreatureSignatureClade::Slime => {
                // Preserve Q-elastic squash-stretch bounce & gelatinous forward splat lunge!
                let squash = if u < 0.34 { c2_smootherstep(u / 0.34) } else { 1.0 - c2_smootherstep((u - 0.34) / 0.12) };
                let splat = sp_bell(u, 0.30, 0.74);
                let wobble = sp_bell(u, 0.68, 1.0) * (6.0 * pi * u).sin();
                let sx = (1.0 + 0.26 * squash - 0.18 * splat + 0.08 * wobble).clamp(0.65, 1.48);
                let sy = (1.0 - 0.24 * squash + 0.28 * splat - 0.08 * wobble).clamp(0.65, 1.48);
                let sz = (1.0 + 0.12 * squash + 0.26 * splat + 0.06 * wobble).clamp(0.65, 1.48);
                gel_scale = [sx, sy, sz];
                pelvis_offset_m = [0.0, (0.20 * h * splat).max(0.0), (-0.06 * squash + 0.30 * splat) * l];
                pelvis_euler_rad = [-0.16 * squash + 0.28 * splat, 0.0, 0.06 * wobble];
            }
            CreatureSignatureClade::HumanoidBiped | CreatureSignatureClade::Amphibian | CreatureSignatureClade::Bear => {
                let wind = if u < 0.36 { c2_smootherstep(u / 0.36) } else { 1.0 - c2_smootherstep((u - 0.36) / 0.12) };
                let strike = sp_bell(u, 0.32, 0.74);
                pelvis_offset_m = [0.0, -(0.06 * h).min(0.08) * wind, (-0.06 * wind + 0.24 * strike) * l];
                torso_euler_rad = [-0.14 * wind + 0.24 * strike, 0.36 * wind - 0.44 * strike, 0.0];
                arm_r_upper_rx_rad = -1.28 * wind + 0.48 * strike;
                arm_l_upper_rx_rad = -0.44 * wind - 0.24 * strike;
                elbow_r_rx_rad = -(0.88 * wind + 0.20 * strike);
                elbow_l_rx_rad = -0.68;
                limb_stride_rad = 0.42 * strike;
                leg_lower_flex_rad = 0.48 * wind + 0.40 * strike;
            }
        }
    }

    // Hard safety bounds: NEVER deform gel_scale on non-slimes!
    if clade != CreatureSignatureClade::Slime {
        gel_scale = [1.0, 1.0, 1.0];
    }
    pelvis_offset_m[1] = pelvis_offset_m[1].max(-0.14 * h);
    jaw_open_rad = jaw_open_rad.clamp(0.0, 0.82);
    elbow_l_rx_rad = elbow_l_rx_rad.clamp(-2.3562, 0.0);
    elbow_r_rx_rad = elbow_r_rx_rad.clamp(-2.3562, 0.0);
    leg_lower_flex_rad = leg_lower_flex_rad.clamp(0.0, 1.85);
    throat_sac_scale = throat_sac_scale.clamp(0.0, 0.65);
    tongue_extend = tongue_extend.clamp(0.0, 1.0);

    let finite = vec3_is_finite(pelvis_offset_m)
        && vec3_is_finite(pelvis_euler_rad)
        && vec3_is_finite(torso_euler_rad)
        && vec3_is_finite(head_euler_rad)
        && vec3_is_finite(gel_scale)
        && jaw_open_rad.is_finite()
        && throat_sac_scale.is_finite()
        && tongue_extend.is_finite();

    CreatureSignaturePoseSample {
        clade,
        t_sec: safe_t,
        u,
        pelvis_offset_m,
        pelvis_euler_rad,
        torso_euler_rad,
        head_euler_rad,
        jaw_open_rad,
        arm_l_upper_rx_rad,
        arm_r_upper_rx_rad,
        arm_l_splay_rz_rad,
        arm_r_splay_rz_rad,
        elbow_l_rx_rad,
        elbow_r_rx_rad,
        limb_stride_rad,
        leg_lower_flex_rad,
        leg_splay_rad,
        hind_hip_rx_rad,
        hind_knee_rx_rad,
        wing_flap_rad,
        wing_unfold,
        tail_yaw_rad,
        tail_pitch_rad,
        spine_wave_rad,
        gel_scale,
        throat_sac_scale,
        tongue_extend,
        vfx_event: None,
        vfx_intensity: 0.0,
        finite,
    }
}

/// Evaluate anti-glitch C^infinity smooth flee pose across ALL 10 locomotion clades.
/// Guarantees:
/// - Bounded stride frequency <= 2.4 Hz (ZERO 2.5x panic harmonic!)
/// - Smooth C^1/C^2 waveforms (ZERO abs(sin) or max(0, sin) cusps!)
/// - Bounded torso/root roll <= 0.12 rad amplitude and yaw <= 0.14 rad amplitude
/// - Smooth 0.35 Hz over-the-shoulder glance (<= +/- 0.26 rad head yaw)
/// - ZERO non-slime whole-body scale distortion (`gel_scale == [1,1,1]`, `tongue_extend == 0.0`)
pub fn evaluate_smooth_flee_pose(
    clade: SmoothFleeClade,
    t_sec: f32,
    height_m: f32,
    length_m: f32,
) -> CreatureSignaturePoseSample {
    let tau = std::f32::consts::TAU;
    let safe_t = if t_sec.is_finite() { t_sec } else { 0.0 };
    let h = if height_m.is_finite() { height_m.max(0.05) } else { 1.0 };
    let l = if length_m.is_finite() { length_m.max(0.05) } else { h };

    let freq_hz = clade.max_freq_hz().min(2.4);
    let phi = safe_t * tau * freq_hz;
    let s = phi.sin();
    let c = phi.cos();
    let smooth_bob = 0.5 - 0.5 * (2.0 * phi).cos(); // C^infinity in [0, 1], zero cusps!
    let smooth_hop = 0.5 - 0.5 * c; // C^infinity in [0, 1], zero cusps!
    let glance_yaw = 0.24 * (safe_t * tau * 0.35).sin(); // smooth 0.35 Hz glance, <= +/- 0.26 rad

    let pelvis_offset_m: [f32; 3];
    let pelvis_euler_rad: [f32; 3];
    let torso_euler_rad: [f32; 3];
    let head_euler_rad: [f32; 3];
    let mut arm_l_upper_rx_rad = 0.0_f32;
    let mut arm_r_upper_rx_rad = 0.0_f32;
    let mut elbow_l_rx_rad = -0.35_f32;
    let mut elbow_r_rx_rad = -0.35_f32;
    let mut limb_stride_rad = 0.0_f32;
    let mut leg_lower_flex_rad = 0.0_f32;
    let mut leg_splay_rad = 0.0_f32;
    let mut wing_flap_rad = 0.0_f32;
    let mut wing_unfold = 0.0_f32;
    let mut tail_yaw_rad = 0.0_f32;
    let mut tail_pitch_rad = -0.28_f32;
    let mut spine_wave_rad = 0.0_f32;
    let mut gel_scale = [1.0_f32; 3];

    let sig_clade = match clade {
        SmoothFleeClade::Quadruped => {
            pelvis_offset_m = [0.0, 0.09 * h * smooth_hop, 0.06 * l * s];
            pelvis_euler_rad = [0.18 + 0.12 * c, 0.06 * s, 0.04 * s];
            torso_euler_rad = [0.14 - 0.10 * s, -0.06 * s, 0.04 * c];
            head_euler_rad = [-0.08 + 0.05 * c, glance_yaw, 0.0];
            limb_stride_rad = 0.72 * s;
            leg_lower_flex_rad = 0.56 + 0.28 * smooth_bob;
            tail_pitch_rad = -0.34;
            tail_yaw_rad = 0.18 * c;
            CreatureSignatureClade::Canine
        }
        SmoothFleeClade::Biped => {
            pelvis_offset_m = [0.015 * h * s, 0.055 * h * smooth_bob, 0.05 * l];
            pelvis_euler_rad = [0.16, 0.07 * s, 0.04 * c];
            torso_euler_rad = [0.20, -0.10 * s, 0.05 * s];
            head_euler_rad = [-0.06, glance_yaw, 0.0];
            limb_stride_rad = 0.76 * s;
            leg_lower_flex_rad = 0.62 + 0.28 * smooth_bob;
            arm_l_upper_rx_rad = -0.32 - 0.56 * s;
            arm_r_upper_rx_rad = -0.32 + 0.56 * s;
            elbow_l_rx_rad = -1.02;
            elbow_r_rx_rad = -1.02;
            CreatureSignatureClade::HumanoidBiped
        }
        SmoothFleeClade::Avian => {
            pelvis_offset_m = [0.0, (0.10 + 0.08 * smooth_hop) * h, 0.06 * l];
            pelvis_euler_rad = [0.14 - 0.06 * c, 0.04 * s, 0.06 * s];
            torso_euler_rad = [0.16, -0.05 * s, 0.04 * c];
            head_euler_rad = [-0.10, glance_yaw * 0.85, 0.0];
            wing_unfold = 0.92;
            wing_flap_rad = 0.82 * s;
            limb_stride_rad = 0.62 * s;
            leg_lower_flex_rad = 0.58 + 0.24 * smooth_bob;
            tail_pitch_rad = -0.18 * s;
            CreatureSignatureClade::Avian
        }
        SmoothFleeClade::Hopper => {
            pelvis_offset_m = [0.0, 0.16 * h * smooth_hop, 0.07 * l * s];
            pelvis_euler_rad = [0.12 - 0.18 * smooth_hop, 0.0, 0.03 * s];
            torso_euler_rad = [0.10 - 0.14 * smooth_hop, 0.0, 0.03 * c];
            head_euler_rad = [-0.08, glance_yaw * 0.75, 0.0];
            limb_stride_rad = 0.66 * s;
            leg_lower_flex_rad = 0.76 - 0.42 * smooth_hop;
            leg_splay_rad = 0.16;
            CreatureSignatureClade::Amphibian
        }
        SmoothFleeClade::Arachnid => {
            pelvis_offset_m = [0.015 * l * s, 0.025 * h * smooth_bob, 0.04 * l];
            pelvis_euler_rad = [0.08, 0.05 * s, 0.04 * c];
            torso_euler_rad = [0.06, -0.06 * s, 0.03 * s];
            head_euler_rad = [0.04, glance_yaw * 0.6, 0.0];
            limb_stride_rad = 0.68 * s;
            leg_lower_flex_rad = 0.52 + 0.20 * smooth_bob;
            leg_splay_rad = 0.36;
            CreatureSignatureClade::Spider
        }
        SmoothFleeClade::Serpent => {
            pelvis_offset_m = [0.03 * l * s, 0.0, 0.05 * l];
            pelvis_euler_rad = [0.04, 0.08 * s, 0.05 * c];
            torso_euler_rad = [0.04, -0.10 * s, 0.04 * c];
            spine_wave_rad = 0.54 * s;
            head_euler_rad = [0.02, -0.08 * s + glance_yaw * 0.5, 0.0];
            tail_yaw_rad = 0.64 * c;
            tail_pitch_rad = 0.0;
            CreatureSignatureClade::Serpent
        }
        SmoothFleeClade::Aquatic => {
            pelvis_offset_m = [0.02 * l * s, 0.02 * h * c, 0.07 * l];
            pelvis_euler_rad = [0.05, 0.09 * s, 0.06 * c];
            torso_euler_rad = [0.03, -0.10 * s, 0.05 * s];
            spine_wave_rad = 0.58 * s;
            head_euler_rad = [0.0, glance_yaw * 0.6, 0.0];
            tail_yaw_rad = 0.78 * c;
            tail_pitch_rad = 0.0;
            CreatureSignatureClade::Serpent
        }
        SmoothFleeClade::Slime => {
            let stretch = 0.16 * s;
            gel_scale = [
                (1.0 - 0.10 * s).clamp(0.78, 1.24),
                (1.0 + stretch).clamp(0.78, 1.24),
                (1.0 - 0.06 * s).clamp(0.78, 1.24),
            ];
            pelvis_offset_m = [0.0, 0.14 * h * smooth_hop, 0.06 * l * s];
            pelvis_euler_rad = [0.14 * c, 0.0, 0.05 * s];
            torso_euler_rad = [0.08 * c, 0.0, 0.04 * s];
            head_euler_rad = [0.0, glance_yaw * 0.5, 0.0];
            CreatureSignatureClade::Slime
        }
        SmoothFleeClade::MultiLimb => {
            pelvis_offset_m = [0.02 * l * s, 0.02 * h * smooth_bob, 0.05 * l];
            pelvis_euler_rad = [0.06, 0.06 * s, 0.05 * c];
            torso_euler_rad = [0.06, -0.07 * s, 0.04 * c];
            spine_wave_rad = 0.28 * s;
            head_euler_rad = [0.04, glance_yaw * 0.6, 0.0];
            limb_stride_rad = 0.64 * s;
            leg_lower_flex_rad = 0.46 + 0.18 * smooth_bob;
            leg_splay_rad = 0.40;
            CreatureSignatureClade::Beetle
        }
        SmoothFleeClade::TreantGolem => {
            pelvis_offset_m = [0.025 * h * s, 0.045 * h * smooth_bob, 0.04 * l];
            pelvis_euler_rad = [0.12, 0.07 * s, 0.07 * c];
            torso_euler_rad = [0.14, -0.09 * s, 0.08 * s];
            head_euler_rad = [0.04, glance_yaw * 0.7, 0.0];
            limb_stride_rad = 0.54 * s;
            leg_lower_flex_rad = 0.48 + 0.20 * smooth_bob;
            arm_l_upper_rx_rad = -0.24 - 0.44 * s;
            arm_r_upper_rx_rad = -0.24 + 0.44 * s;
            elbow_l_rx_rad = -0.64;
            elbow_r_rx_rad = -0.64;
            CreatureSignatureClade::TreantGolem
        }
    };

    let finite = vec3_is_finite(pelvis_offset_m)
        && vec3_is_finite(pelvis_euler_rad)
        && vec3_is_finite(torso_euler_rad)
        && vec3_is_finite(head_euler_rad)
        && vec3_is_finite(gel_scale);

    CreatureSignaturePoseSample {
        clade: sig_clade,
        t_sec: safe_t,
        u: sp_phase01(safe_t, 1.0 / freq_hz),
        pelvis_offset_m,
        pelvis_euler_rad,
        torso_euler_rad,
        head_euler_rad,
        jaw_open_rad: 0.0,
        arm_l_upper_rx_rad,
        arm_r_upper_rx_rad,
        arm_l_splay_rz_rad: 0.0,
        arm_r_splay_rz_rad: 0.0,
        elbow_l_rx_rad: elbow_l_rx_rad.clamp(-2.3562, 0.0),
        elbow_r_rx_rad: elbow_r_rx_rad.clamp(-2.3562, 0.0),
        limb_stride_rad,
        leg_lower_flex_rad: leg_lower_flex_rad.clamp(0.0, 1.85),
        leg_splay_rad,
        hind_hip_rx_rad: 0.0,
        hind_knee_rx_rad: 0.0,
        wing_flap_rad,
        wing_unfold,
        tail_yaw_rad,
        tail_pitch_rad,
        spine_wave_rad,
        gel_scale,
        throat_sac_scale: 0.0,
        tongue_extend: 0.0,
        vfx_event: None,
        vfx_intensity: 0.0,
        finite,
    }
}

/// All 14 Track #8 Wave 2 species-authentic special skills & living-ecology behaviors.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum SpeciesSkillKind {
    VenomSting,
    VenomSpit,
    PoisonSpray,
    SilkShoot,
    WebWeave,
    SniffTreasure,
    CirclePlay,
    StalkChase,
    GroomStretch,
    FlockDart,
    PerchPeck,
    BreathChannel,
    PackHowl,
    SporeBurst,
}

impl SpeciesSkillKind {
    pub const ALL: [Self; 14] = [
        Self::VenomSting,
        Self::VenomSpit,
        Self::PoisonSpray,
        Self::SilkShoot,
        Self::WebWeave,
        Self::SniffTreasure,
        Self::CirclePlay,
        Self::StalkChase,
        Self::GroomStretch,
        Self::FlockDart,
        Self::PerchPeck,
        Self::BreathChannel,
        Self::PackHowl,
        Self::SporeBurst,
    ];

    pub fn as_str(self) -> &'static str {
        match self {
            Self::VenomSting => "venom_sting",
            Self::VenomSpit => "venom_spit",
            Self::PoisonSpray => "poison_spray",
            Self::SilkShoot => "silk_shoot",
            Self::WebWeave => "web_weave",
            Self::SniffTreasure => "sniff_treasure",
            Self::CirclePlay => "circle_play",
            Self::StalkChase => "stalk_chase",
            Self::GroomStretch => "groom_stretch",
            Self::FlockDart => "flock_dart",
            Self::PerchPeck => "perch_peck",
            Self::BreathChannel => "breath_channel",
            Self::PackHowl => "pack_howl",
            Self::SporeBurst => "spore_burst",
        }
    }

    pub fn from_str_id(raw: &str) -> Option<Self> {
        match raw.trim().to_ascii_lowercase().as_str() {
            "venom_sting" => Some(Self::VenomSting),
            "venom_spit" => Some(Self::VenomSpit),
            "poison_spray" => Some(Self::PoisonSpray),
            "silk_shoot" => Some(Self::SilkShoot),
            "web_weave" => Some(Self::WebWeave),
            "sniff_treasure" => Some(Self::SniffTreasure),
            "circle_play" => Some(Self::CirclePlay),
            "stalk_chase" => Some(Self::StalkChase),
            "groom_stretch" => Some(Self::GroomStretch),
            "flock_dart" => Some(Self::FlockDart),
            "perch_peck" => Some(Self::PerchPeck),
            "breath_channel" => Some(Self::BreathChannel),
            "pack_howl" => Some(Self::PackHowl),
            "spore_burst" => Some(Self::SporeBurst),
            _ => None,
        }
    }

    pub fn default_duration_sec(self) -> f32 {
        match self {
            Self::VenomSting => 1.15,
            Self::VenomSpit => 1.15,
            Self::PoisonSpray => 1.45,
            Self::SilkShoot => 1.10,
            Self::WebWeave => 1.60,
            Self::SniffTreasure => 2.00,
            Self::CirclePlay => 1.50,
            Self::StalkChase => 1.80,
            Self::GroomStretch => 2.20,
            Self::FlockDart => 1.20,
            Self::PerchPeck => 1.60,
            Self::BreathChannel => 1.80,
            Self::PackHowl => 1.80,
            Self::SporeBurst => 1.50,
        }
    }

    pub fn emitter_bone(self) -> Option<&'static str> {
        match self {
            Self::VenomSting => Some("tail_tip"),
            Self::VenomSpit => Some("jaw"),
            Self::PoisonSpray => Some("throat_sac"),
            Self::SilkShoot => Some("abdomen"),
            Self::WebWeave => Some("abdomen"),
            Self::BreathChannel => Some("jaw"),
            Self::SporeBurst => Some("torso"),
            _ => None,
        }
    }
}

/// Sample structured VFX trigger hook `(event_name, intensity)` for a species skill at normalized phase `phase01`.
pub fn sample_skill_vfx_event(skill_name: &str, phase01: f32) -> Option<(&'static str, f32)> {
    let u = if phase01.is_finite() {
        phase01.clamp(0.0, 1.0)
    } else {
        return None;
    };
    let (ev, win_start, win_end) = match skill_name.trim().to_ascii_lowercase().as_str() {
        "venom_sting" => ("venom_sting", 0.40_f32, 0.56_f32),
        "venom_spit" => ("venom_spit", 0.38_f32, 0.54_f32),
        "poison_spray" => ("poison_spray", 0.32_f32, 0.68_f32),
        "silk_shoot" => ("silk_shoot", 0.36_f32, 0.54_f32),
        "web_weave" => ("web_weave", 0.22_f32, 0.78_f32),
        "breath_channel" => ("breath_channel", 0.35_f32, 0.80_f32),
        "spore_burst" => ("spore_burst", 0.38_f32, 0.66_f32),
        _ => return None,
    };
    if u < win_start || u > win_end {
        return None;
    }
    let span = (win_end - win_start).max(1e-4);
    let local = ((u - win_start) / span).clamp(0.0, 1.0);
    let intensity = (std::f32::consts::PI * local).sin().clamp(0.0, 1.0);
    Some((ev, intensity))
}

fn skill_bell(u: f32, start: f32, end: f32) -> f32 {
    if u <= start || u >= end {
        return 0.0;
    }
    let x = ((u - start) / (end - start)).clamp(0.0, 1.0);
    (std::f32::consts::PI * x).sin()
}

/// Evaluate one of the 14 species-authentic special skills & living-ecology behaviors
/// with 1:1 parity against JS (`CreatureActions.js`) and Godot (`creature_animator.gd`).
pub fn evaluate_species_skill_pose(
    skill: SpeciesSkillKind,
    clade: CreatureSignatureClade,
    elapsed_sec: f32,
    duration_sec: f32,
) -> CreatureSignaturePoseSample {
    let tau = std::f32::consts::TAU;
    let safe_t = if elapsed_sec.is_finite() {
        elapsed_sec.max(0.0)
    } else {
        0.0
    };
    let dur = if duration_sec.is_finite() && duration_sec > 1e-4 {
        duration_sec
    } else {
        skill.default_duration_sec()
    };
    let u = sp_phase01(safe_t, dur);
    let phi = u * tau;

    let pelvis_offset_m: [f32; 3];
    let pelvis_euler_rad: [f32; 3];
    let torso_euler_rad: [f32; 3];
    let head_euler_rad: [f32; 3];
    let mut jaw_open_rad = 0.0_f32;
    let mut arm_l_upper_rx_rad = 0.0_f32;
    let mut arm_r_upper_rx_rad = 0.0_f32;
    let mut arm_l_splay_rz_rad = 0.0_f32;
    let mut arm_r_splay_rz_rad = 0.0_f32;
    let mut elbow_l_rx_rad = -0.18_f32;
    let mut elbow_r_rx_rad = -0.18_f32;
    let mut limb_stride_rad = 0.0_f32;
    let mut leg_lower_flex_rad = 0.0_f32;
    let mut leg_splay_rad = 0.0_f32;
    let mut hind_hip_rx_rad = 0.0_f32;
    let mut hind_knee_rx_rad = 0.0_f32;
    let mut wing_flap_rad = 0.0_f32;
    let mut wing_unfold = 0.0_f32;
    let mut tail_yaw_rad = 0.0_f32;
    let mut tail_pitch_rad = 0.0_f32;
    let mut spine_wave_rad = 0.0_f32;
    let gel_scale = [1.0_f32; 3];
    let mut throat_sac_scale = 0.0_f32;

    match skill {
        SpeciesSkillKind::VenomSting => {
            let wind = if u < 0.38 {
                c2_smootherstep(u / 0.38)
            } else if u < 0.52 {
                1.0 - c2_smootherstep((u - 0.38) / 0.14)
            } else {
                0.0
            };
            let strike = skill_bell(u, 0.36, 0.62);
            let buzz = (tau * 4.0 * u).sin() * (0.4 + 0.6 * (wind + strike));
            pelvis_offset_m = [0.0, 0.04 * wind - 0.02 * strike, -0.06 * wind + 0.16 * strike];
            pelvis_euler_rad = [-0.14 * wind + 0.18 * strike, 0.0, 0.0];
            torso_euler_rad = [-0.16 * wind + 0.20 * strike, 0.0, 0.0];
            head_euler_rad = [0.10 * wind - 0.12 * strike, 0.0, 0.0];
            jaw_open_rad = 0.18 * strike;
            tail_pitch_rad = -0.64 * wind + 0.82 * strike;
            tail_yaw_rad = 0.08 * phi.sin() * (1.0 - strike);
            wing_unfold = (0.78 * (wind + strike)).clamp(0.0, 1.0);
            wing_flap_rad = 0.42 * (wind + strike) + 0.26 * buzz;
            arm_l_upper_rx_rad = -0.28 * wind + 0.22 * strike;
            arm_r_upper_rx_rad = -0.28 * wind + 0.22 * strike;
            arm_l_splay_rz_rad = -(0.34 * wind + 0.18 * strike);
            arm_r_splay_rz_rad = 0.34 * wind + 0.18 * strike;
            elbow_l_rx_rad = -0.46 * (wind + strike);
            elbow_r_rx_rad = -0.46 * (wind + strike);
            leg_splay_rad = 0.14 * wind + 0.10 * strike;
            leg_lower_flex_rad = 0.24 * (wind + strike);
        }
        SpeciesSkillKind::VenomSpit => {
            let wind = if u < 0.34 {
                c2_smootherstep(u / 0.34)
            } else if u < 0.44 {
                1.0 - c2_smootherstep((u - 0.34) / 0.10)
            } else {
                0.0
            };
            let spit = skill_bell(u, 0.32, 0.62);
            pelvis_offset_m = [0.0, 0.04 * wind - 0.02 * spit, -0.07 * wind + 0.14 * spit];
            pelvis_euler_rad = [-0.14 * wind + 0.12 * spit, 0.0, 0.0];
            torso_euler_rad = [-0.18 * wind + 0.16 * spit, 0.0, 0.0];
            head_euler_rad = [-0.38 * wind + 0.28 * spit, 0.0, 0.0];
            jaw_open_rad = 0.74 * spit;
            tail_yaw_rad = 0.24 * wind - 0.18 * spit;
            leg_lower_flex_rad = 0.22 * (wind + spit);
            if clade == CreatureSignatureClade::Amphibian {
                throat_sac_scale = if u < 0.34 {
                    0.42 * c2_smootherstep(u / 0.34)
                } else if u < 0.58 {
                    0.42 * (1.0 - c2_smootherstep((u - 0.34) / 0.24))
                } else {
                    0.0
                };
            }
        }
        SpeciesSkillKind::PoisonSpray => {
            let up = if u < 0.24 { c2_smootherstep(u / 0.24) } else { 1.0 };
            let dn = if u > 0.74 { 1.0 - c2_smootherstep((u - 0.74) / 0.26) } else { 1.0 };
            let active_env = up * dn;
            let spray_win = skill_bell(u, 0.28, 0.74);
            let sweep = 0.42 * (tau * 1.5 * ((u - 0.24) / 0.52).clamp(0.0, 1.0)).sin() * spray_win;
            pelvis_offset_m = [0.0, -0.055 * active_env, 0.0];
            pelvis_euler_rad = [0.10 * active_env, sweep * 0.45, 0.0];
            torso_euler_rad = [0.08 * active_env, sweep * 0.55, 0.0];
            head_euler_rad = [-0.14 * active_env, sweep, 0.0];
            jaw_open_rad = 0.46 * spray_win;
            leg_splay_rad = 0.24 * active_env;
            leg_lower_flex_rad = 0.30 * active_env;
            arm_l_splay_rz_rad = -0.26 * active_env;
            arm_r_splay_rz_rad = 0.26 * active_env;
            if clade == CreatureSignatureClade::Amphibian {
                throat_sac_scale = (0.58 * active_env * (0.90 + 0.10 * (2.0 * phi).sin())).clamp(0.0, 0.65);
            }
        }
        SpeciesSkillKind::SilkShoot => {
            let aim = if u < 0.34 {
                c2_smootherstep(u / 0.34)
            } else if u < 0.46 {
                1.0 - c2_smootherstep((u - 0.34) / 0.12)
            } else {
                0.0
            };
            let fire = skill_bell(u, 0.34, 0.58);
            pelvis_offset_m = [0.0, -0.045 * (aim + 0.5 * fire), 0.04 * aim - 0.09 * fire];
            pelvis_euler_rad = [0.20 * aim - 0.14 * fire, 0.0, 0.0];
            torso_euler_rad = [0.22 * aim - 0.12 * fire, 0.0, 0.0];
            head_euler_rad = [-0.16 * aim + 0.12 * fire, 0.0, 0.0];
            tail_pitch_rad = -0.48 * aim + 0.38 * fire;
            tail_yaw_rad = 0.14 * (2.0 * phi).sin() * aim;
            arm_l_upper_rx_rad = -0.26 * aim + 0.18 * fire;
            arm_r_upper_rx_rad = -0.26 * aim + 0.18 * fire;
            arm_l_splay_rz_rad = -(0.42 * aim + 0.24 * fire);
            arm_r_splay_rz_rad = 0.42 * aim + 0.24 * fire;
            elbow_l_rx_rad = -0.44 * (aim + fire);
            elbow_r_rx_rad = -0.44 * (aim + fire);
            leg_splay_rad = 0.18 * aim + 0.26 * fire;
            leg_lower_flex_rad = 0.28 * (aim + fire);
        }
        SpeciesSkillKind::WebWeave => {
            let fig_yaw = phi.sin();
            let fig_pitch = (2.0 * phi).sin();
            pelvis_offset_m = [0.03 * fig_yaw, -0.045, 0.025 * phi.cos()];
            pelvis_euler_rad = [0.14 + 0.08 * fig_pitch, 0.20 * fig_yaw, 0.07 * phi.cos()];
            torso_euler_rad = [0.12 + 0.06 * fig_pitch, 0.18 * fig_yaw, 0.0];
            head_euler_rad = [0.22, -0.18 * fig_yaw, 0.0];
            tail_yaw_rad = 0.36 * fig_yaw;
            tail_pitch_rad = -0.18 + 0.24 * fig_pitch;
            limb_stride_rad = 0.28 * fig_pitch;
            leg_splay_rad = 0.22 + 0.12 * fig_yaw.abs();
            leg_lower_flex_rad = 0.26 + 0.16 * (0.5 + 0.5 * fig_pitch);
            arm_l_upper_rx_rad = -0.28 + 0.24 * fig_pitch;
            arm_r_upper_rx_rad = -0.28 - 0.24 * fig_pitch;
            elbow_l_rx_rad = -0.42;
            elbow_r_rx_rad = -0.42;
        }
        SpeciesSkillKind::SniffTreasure => {
            let sniff_env = if u < 0.46 {
                c2_smootherstep((u / 0.10).min(1.0))
                    * if u > 0.38 { 1.0 - c2_smootherstep((u - 0.38) / 0.08) } else { 1.0 }
            } else {
                0.0
            };
            let dig_env = skill_bell(u, 0.44, 0.74);
            let bark_env = if u >= 0.70 {
                c2_smootherstep(((u - 0.70) / 0.08).min(1.0))
                    * if u > 0.92 { 1.0 - c2_smootherstep((u - 0.92) / 0.08) } else { 1.0 }
            } else {
                0.0
            };
            let sniff_sweep = 0.32 * (tau * 2.5 * (u / 0.46).clamp(0.0, 1.0)).sin() * sniff_env;
            let sniff_bob = 0.06 * (tau * 5.0 * (u / 0.46).clamp(0.0, 1.0)).sin() * sniff_env;
            let dig_cycle = (tau * 3.0 * ((u - 0.46) / 0.26).clamp(0.0, 1.0)).sin();
            let wag_speed = if bark_env > 0.1 { 5.0 } else { 3.0 };
            let wag = (tau * wag_speed * u).sin();

            pelvis_offset_m = [0.0, -0.03 * sniff_env - 0.05 * dig_env + 0.02 * bark_env, 0.0];
            pelvis_euler_rad = [0.14 * sniff_env + 0.18 * dig_env - 0.12 * bark_env, 0.0, 0.0];
            torso_euler_rad = [0.16 * sniff_env + 0.24 * dig_env - 0.14 * bark_env, 0.0, 0.0];
            head_euler_rad = [
                (0.64 + sniff_bob) * sniff_env + 0.42 * dig_env - 0.26 * bark_env,
                sniff_sweep,
                0.0,
            ];
            jaw_open_rad = 0.48 * skill_bell(u, 0.74, 0.94);
            arm_l_upper_rx_rad = (-0.56 + 0.34 * dig_cycle) * dig_env;
            arm_r_upper_rx_rad = (-0.28 - 0.18 * dig_cycle) * dig_env;
            leg_lower_flex_rad = 0.42 * dig_env + 0.14 * sniff_env;
            tail_pitch_rad = -0.26 * sniff_env - 0.36 * dig_env - 0.44 * bark_env;
            tail_yaw_rad = (0.38 * sniff_env + 0.46 * dig_env + 0.54 * bark_env) * wag;
        }
        SpeciesSkillKind::CirclePlay => {
            let stride_phi = tau * 2.0 * u; // 1.333 Hz at dur=1.50s (strictly smooth <= 2.0 Hz)
            let c2_bounce = 0.5 - 0.5 * stride_phi.cos();
            let sw = stride_phi.sin();
            let cw = stride_phi.cos();
            pelvis_offset_m = [0.0, 0.07 * c2_bounce - 0.025, 0.04 * sw];
            pelvis_euler_rad = [0.12 + 0.08 * cw, 0.12 + 0.04 * sw, 0.06 + 0.02 * cw];
            torso_euler_rad = [0.10 - 0.06 * sw, 0.24 + 0.04 * sw, 0.14 + 0.03 * cw];
            head_euler_rad = [-0.16 + 0.05 * cw, 0.20 + 0.05 * sw, 0.0];
            jaw_open_rad = 0.20 + 0.04 * c2_bounce;
            limb_stride_rad = 0.56 * sw;
            leg_lower_flex_rad = 0.26 + 0.30 * (0.5 + 0.5 * (stride_phi + 0.55).sin());
            tail_pitch_rad = -0.42 + 0.08 * cw;
            tail_yaw_rad = 0.44 * (stride_phi * 1.5).sin();
        }
        SpeciesSkillKind::StalkChase => {
            let stalk_env = if u < 0.42 {
                c2_smootherstep((u / 0.10).min(1.0))
                    * if u > 0.34 { 1.0 - c2_smootherstep((u - 0.34) / 0.08) } else { 1.0 }
            } else {
                0.0
            };
            let pounce_env = skill_bell(u, 0.40, 0.78);
            let land_env = if u >= 0.74 {
                c2_smootherstep(((u - 0.74) / 0.08).min(1.0))
                    * if u > 0.94 { 1.0 - c2_smootherstep((u - 0.94) / 0.06) } else { 1.0 }
            } else {
                0.0
            };
            let wiggle = (tau * 3.0 * (u / 0.42).clamp(0.0, 1.0)).sin() * stalk_env;
            let bat = (tau * 2.5 * ((u - 0.42) / 0.34).clamp(0.0, 1.0)).sin();
            let look_yaw = 0.36 * (tau * 1.5 * ((u - 0.76) / 0.24).clamp(0.0, 1.0)).sin() * land_env;

            pelvis_offset_m = [
                0.0,
                -0.085 * stalk_env + 0.16 * pounce_env - 0.02 * land_env,
                -0.04 * stalk_env + 0.24 * pounce_env + 0.06 * land_env,
            ];
            pelvis_euler_rad = [
                0.14 * stalk_env - 0.18 * pounce_env + 0.04 * land_env,
                0.14 * wiggle,
                0.08 * wiggle,
            ];
            torso_euler_rad = [
                0.12 * stalk_env - 0.14 * pounce_env,
                -0.10 * wiggle + 0.12 * bat * pounce_env,
                0.0,
            ];
            head_euler_rad = [
                -0.18 * stalk_env + 0.12 * pounce_env - 0.08 * land_env,
                look_yaw,
                0.0,
            ];
            arm_l_upper_rx_rad = -0.34 * stalk_env + (-0.78 + 0.26 * bat) * pounce_env - 0.14 * land_env;
            arm_r_upper_rx_rad = -0.34 * stalk_env + (-0.78 - 0.26 * bat) * pounce_env - 0.14 * land_env;
            hind_hip_rx_rad = 0.44 * stalk_env + 0.56 * pounce_env + 0.12 * land_env;
            hind_knee_rx_rad = 0.62 * stalk_env + 0.32 * pounce_env + 0.24 * land_env;
            leg_lower_flex_rad = 0.52 * stalk_env + 0.28 * pounce_env + 0.22 * land_env;
            tail_pitch_rad = 0.10 * stalk_env - 0.28 * pounce_env - 0.16 * land_env;
            tail_yaw_rad = 0.32 * wiggle + 0.30 * bat * pounce_env;
        }
        SpeciesSkillKind::GroomStretch => {
            let stretch_env = skill_bell(u, 0.02, 0.54);
            let groom_env = skill_bell(u, 0.50, 0.98);
            let lick_nod = 0.14 * (tau * 3.0 * ((u - 0.52) / 0.44).clamp(0.0, 1.0)).sin() * groom_env;
            pelvis_offset_m = [0.0, -0.04 * stretch_env - 0.06 * groom_env, -0.06 * stretch_env - 0.04 * groom_env];
            pelvis_euler_rad = [-0.32 * stretch_env + 0.18 * groom_env, 0.0, 0.0];
            torso_euler_rad = [0.34 * stretch_env + 0.10 * groom_env, 0.0, 0.0];
            head_euler_rad = [-0.22 * stretch_env + (0.42 + lick_nod) * groom_env, -0.18 * groom_env, 0.0];
            arm_l_upper_rx_rad = -0.78 * stretch_env - 0.68 * groom_env;
            arm_r_upper_rx_rad = -0.78 * stretch_env - 0.16 * groom_env;
            hind_hip_rx_rad = 0.28 * stretch_env - 0.54 * groom_env;
            hind_knee_rx_rad = 0.18 * stretch_env + 0.64 * groom_env;
            leg_lower_flex_rad = 0.18 * stretch_env + 0.56 * groom_env;
            tail_pitch_rad = -0.46 * stretch_env + 0.12 * groom_env;
            tail_yaw_rad = 0.20 * phi.sin() * groom_env;
        }
        SpeciesSkillKind::FlockDart => {
            let dart_phi = tau * 2.0 * u; // 1.667 Hz at dur=1.20s (strictly smooth <= 2.0 Hz)
            let bank_wave = phi.sin();
            let burst_wave = dart_phi.sin();
            let is_avian = clade == CreatureSignatureClade::Avian || clade == CreatureSignatureClade::DrakeDragon;
            if is_avian {
                let c2_lift = 0.5 - 0.5 * dart_phi.cos();
                pelvis_offset_m = [0.0, 0.08 + 0.06 * c2_lift, 0.07 * burst_wave];
                pelvis_euler_rad = [0.14 - 0.06 * dart_phi.cos(), 0.0, 0.12 * bank_wave];
                torso_euler_rad = [0.08, 0.0, 0.08 * bank_wave];
                head_euler_rad = [-0.10, 0.10 * bank_wave, 0.0];
                wing_unfold = 0.88;
                wing_flap_rad = 0.34 + 0.62 * burst_wave;
                leg_lower_flex_rad = 0.58;
                tail_pitch_rad = -0.12 + 0.08 * dart_phi.cos();
                tail_yaw_rad = 0.14 * bank_wave;
            } else {
                pelvis_offset_m = [0.0, 0.025 * phi.cos(), 0.06 * burst_wave];
                pelvis_euler_rad = [0.0, 0.12 * burst_wave, 0.10 * bank_wave];
                torso_euler_rad = [0.0, -0.14 * burst_wave, 0.07 * bank_wave];
                spine_wave_rad = 0.36 * burst_wave;
                tail_yaw_rad = 0.52 * (dart_phi - 0.52).sin();
                head_euler_rad = [0.0, -0.08 * burst_wave, 0.0];
            }
        }
        SpeciesSkillKind::PerchPeck => {
            let hop_env = skill_bell(u, 0.00, 0.18);
            let peck1 = skill_bell(u, 0.18, 0.38);
            let peck2 = skill_bell(u, 0.40, 0.60);
            let peck_total = (peck1 + peck2).min(1.0);
            let look_env = skill_bell(u, 0.60, 0.98);
            let look_dir = (tau * ((u - 0.60) / 0.38).clamp(0.0, 1.0)).sin();
            pelvis_offset_m = [0.0, 0.05 * hop_env - 0.025 * peck_total, 0.0];
            pelvis_euler_rad = [-0.06 * hop_env + 0.22 * peck_total - 0.06 * look_env, 0.0, 0.0];
            torso_euler_rad = [0.20 * peck_total - 0.08 * look_env, 0.0, 0.0];
            head_euler_rad = [
                0.62 * peck_total - 0.12 * look_env,
                0.42 * look_dir * look_env,
                0.16 * look_dir * look_env,
            ];
            jaw_open_rad = 0.26 * peck_total;
            wing_flap_rad = 0.22 * hop_env + 0.06 * peck_total;
            tail_pitch_rad = -0.28 * peck_total + 0.14 * hop_env;
            leg_lower_flex_rad = 0.24 * hop_env + 0.18 * peck_total;
        }
        SpeciesSkillKind::BreathChannel => {
            let inhale = if u < 0.34 {
                c2_smootherstep(u / 0.34)
            } else if u < 0.44 {
                1.0 - c2_smootherstep((u - 0.34) / 0.10)
            } else {
                0.0
            };
            let channel = if (0.32..=0.86).contains(&u) {
                c2_smootherstep(((u - 0.32) / 0.08).min(1.0))
                    * if u > 0.76 { 1.0 - c2_smootherstep((u - 0.76) / 0.10) } else { 1.0 }
            } else {
                0.0
            };
            let sweep = 0.28 * (tau * 1.5 * ((u - 0.34) / 0.48).clamp(0.0, 1.0)).sin() * channel;
            let heave = 0.06 * (tau * 3.0 * u).sin() * channel;
            pelvis_offset_m = [0.0, 0.05 * inhale - 0.02 * channel, -0.06 * inhale + 0.10 * channel];
            pelvis_euler_rad = [-0.16 * inhale + 0.08 * channel + 0.04 * heave, 0.0, 0.0];
            torso_euler_rad = [-0.22 * inhale + 0.10 * channel + heave, sweep * 0.40, 0.0];
            head_euler_rad = [-0.44 * inhale + 0.12 * channel, sweep, 0.0];
            jaw_open_rad = 0.72 * channel;
            wing_unfold = (0.92 * (inhale + channel)).clamp(0.0, 1.0);
            wing_flap_rad = 0.72 * inhale + (0.54 + 0.12 * (2.0 * phi).sin()) * channel;
            tail_yaw_rad = -sweep * 0.55;
            tail_pitch_rad = -0.12 * channel;
            leg_lower_flex_rad = 0.24 * (inhale + channel);
        }
        SpeciesSkillKind::PackHowl => {
            let rise = if u < 0.22 {
                c2_smootherstep(u / 0.22)
            } else if u > 0.80 {
                1.0 - c2_smootherstep((u - 0.80) / 0.20)
            } else {
                1.0
            };
            let heave = 0.045 * (tau * 3.0 * u).sin() * rise;
            pelvis_offset_m = [0.0, 0.025 * rise, 0.0];
            pelvis_euler_rad = [(-0.12 + 0.5 * heave) * rise, 0.0, 0.08 * phi.sin() * rise];
            torso_euler_rad = [(-0.24 + heave) * rise, 0.14 * phi.cos() * rise, 0.18 * phi.sin() * rise];
            head_euler_rad = [(-0.68 - 0.04 * (2.0 * phi).sin()) * rise, 0.36 * phi.cos() * rise, 0.0];
            jaw_open_rad = 0.56 * skill_bell(u, 0.16, 0.86) * (0.94 + 0.06 * (tau * 3.0 * u).sin());
            leg_lower_flex_rad = 0.10 * rise;
            tail_pitch_rad = 0.46 * rise;
            tail_yaw_rad = 0.44 * phi.sin() * rise;
        }
        SpeciesSkillKind::SporeBurst => {
            let crouch = if u < 0.36 {
                c2_smootherstep(u / 0.36)
            } else if u < 0.44 {
                1.0 - c2_smootherstep((u - 0.36) / 0.08)
            } else {
                0.0
            };
            let burst = skill_bell(u, 0.36, 0.70);
            let shudder = 0.08 * (tau * 4.5 * ((u - 0.36) / 0.34).clamp(0.0, 1.0)).sin() * burst;
            pelvis_offset_m = [0.0, -0.07 * crouch + 0.06 * burst, 0.0];
            pelvis_euler_rad = [0.18 * crouch - 0.18 * burst, 0.0, shudder * 0.5];
            torso_euler_rad = [0.20 * crouch - 0.22 * burst, shudder, shudder * 0.6];
            head_euler_rad = [0.18 * crouch - 0.26 * burst, -shudder, 0.0];
            arm_l_upper_rx_rad = 0.24 * crouch - 0.48 * burst;
            arm_r_upper_rx_rad = 0.24 * crouch - 0.48 * burst;
            arm_l_splay_rz_rad = -(-0.18 * crouch + 0.44 * burst);
            arm_r_splay_rz_rad = -0.18 * crouch + 0.44 * burst;
            elbow_l_rx_rad = -0.52 * crouch - 0.24 * burst;
            elbow_r_rx_rad = -0.52 * crouch - 0.24 * burst;
            leg_lower_flex_rad = 0.46 * crouch + 0.16 * burst;
            leg_splay_rad = 0.14 * crouch + 0.10 * burst;
            if clade == CreatureSignatureClade::Amphibian {
                throat_sac_scale = if u < 0.38 {
                    0.62 * c2_smootherstep(u / 0.38)
                } else if u < 0.68 {
                    0.62 * (1.0 - 0.65 * c2_smootherstep((u - 0.38) / 0.30))
                } else {
                    0.22 * (1.0 - c2_smootherstep((u - 0.68) / 0.32))
                };
            }
        }
    }

    let (vfx_event, vfx_intensity) = match sample_skill_vfx_event(skill.as_str(), u) {
        Some((ev, inten)) => (Some(ev.to_string()), inten),
        None => (None, 0.0),
    };

    let finite = vec3_is_finite(pelvis_offset_m)
        && vec3_is_finite(pelvis_euler_rad)
        && vec3_is_finite(torso_euler_rad)
        && vec3_is_finite(head_euler_rad)
        && vec3_is_finite(gel_scale)
        && jaw_open_rad.is_finite()
        && throat_sac_scale.is_finite()
        && vfx_intensity.is_finite();

    CreatureSignaturePoseSample {
        clade,
        t_sec: safe_t,
        u,
        pelvis_offset_m,
        pelvis_euler_rad,
        torso_euler_rad,
        head_euler_rad,
        jaw_open_rad: jaw_open_rad.clamp(0.0, 0.85),
        arm_l_upper_rx_rad,
        arm_r_upper_rx_rad,
        arm_l_splay_rz_rad,
        arm_r_splay_rz_rad,
        elbow_l_rx_rad: elbow_l_rx_rad.clamp(-2.3562, 0.0),
        elbow_r_rx_rad: elbow_r_rx_rad.clamp(-2.3562, 0.0),
        limb_stride_rad,
        leg_lower_flex_rad: leg_lower_flex_rad.clamp(0.0, 1.85),
        leg_splay_rad,
        hind_hip_rx_rad,
        hind_knee_rx_rad,
        wing_flap_rad,
        wing_unfold: wing_unfold.clamp(0.0, 1.0),
        tail_yaw_rad,
        tail_pitch_rad,
        spine_wave_rad,
        gel_scale,
        throat_sac_scale: throat_sac_scale.clamp(0.0, 0.65),
        tongue_extend: 0.0,
        vfx_event,
        vfx_intensity,
        finite,
    }
}

