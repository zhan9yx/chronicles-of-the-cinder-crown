//! Integration test suite for WP-AC12: Single Authoritative Motion v2 Pose Solver,
//! Layer Blender, ROM & Contact Constraints Engine.
//!
//! Covers:
//! - Exact 10-stage Pose Commit Pipeline order & atomic `PoseFrame` commit with diagnostics
//! - Mutual-exclusion layer conflicts (`upper_combat_weapon` vs `upper_combat_magic`) & suppression
//! - Facial channel strict disjointness & post-constraint write lock
//! - Unified `bendSign` polarity & ROM clamping across humanoid, quadruped, and avian rigs
//! - Analytical 3D 2-bone Soft-IK (`> 0.94*L` damping, `> 0.96*L` pelvis drop, zero inversion)
//! - Ground, perch, seat, belly support, and offhand-grip contact resolution
//! - Unreachable IK targets & ROM-limited targets (honest FK residuals, never faked)
//! - Post-blend / crossfade final contact residual (`<= 1 mm`) & repeated-eval zero drift
//! - Missing bones, illegal joint axes, inverted `bendSign`, and malformed bind poses

use std::collections::{BTreeMap, BTreeSet};

use seed_core::action_timeline::ActionPhase;
use seed_core::motion_v2::contacts::{
    ContactConstraintTarget, PELVIS_DROP_TRIGGER_RATIO, SOFT_IK_START_RATIO, SupportStatus,
    TwoBoneSoftIkParams, solve_two_bone_soft_ik,
};
use seed_core::motion_v2::evaluator::{
    MotionEvaluationState, MotionEvaluatorV2, PoseEvaluationInput, PoseSolverConfig, evaluate_pose,
    resolve_motion,
};
use seed_core::motion_v2::layers::{LayerPoseContribution, PostureCrossfadeInput};
use seed_core::motion_v2::solver::{
    BindBoneSpec, JointRomLimit, QUAT_IDENTITY, RigBindPose, SocketAttachmentSpec, SolverError,
    UnidirectionalLock, quat_angular_distance_rad, quat_from_euler_xyz, quat_rotate_vec3,
    quat_to_euler_xyz, validate_limb_chain_spec, vec3_dist,
};
use seed_core::motion_v2::types::{
    ActionTimelineView, DominantHand, EquipmentView, LimbChainSpec, LimbRole, LimbSide,
    MAX_CONTACT_RESIDUAL_M, MAX_REPEATED_EVAL_DRIFT_M, MAX_STANCE_SLIP_M, MotionContractBundle,
    MotionEvent, MotionRequestV2, MotionV2Error, PoseCommitStageId, RigTopologyId, SupportContext,
    SurfaceSupportKind, WeaponGripMode, downward_segment_pitch_vec,
};

const TOPOLOGIES_JSON: &str = include_str!("../../../data/motion_library/v2/rig_topologies.json");
const ALIASES_JSON: &str = include_str!("../../../data/motion_library/v2/joint_aliases.json");
const LAYERS_JSON: &str = include_str!("../../../data/motion_library/v2/layer_masks.json");
const ACTIVITIES_JSON: &str = include_str!("../../../data/motion_library/v2/activity_mapping.json");

fn load_bundle() -> MotionContractBundle {
    MotionContractBundle::from_json_strs(
        TOPOLOGIES_JSON,
        ALIASES_JSON,
        LAYERS_JSON,
        ACTIVITIES_JSON,
    )
    .expect("canonical motion_v2 JSON bundle must parse and validate")
}

/// Standard 20+5 Humanoid bind pose (hip Y = 0.90 m, thigh = 0.45 m, shin = 0.45 m, foot at Y = 0.0).
fn build_humanoid_rig(bundle: &MotionContractBundle) -> RigBindPose {
    let topo = bundle
        .topologies
        .get(RigTopologyId::Humanoid)
        .expect("humanoid topology");
    let bones = vec![
        BindBoneSpec::new("root", None::<&str>, [0.0, 0.0, 0.0]),
        BindBoneSpec::new("pelvis", Some("root"), [0.0, 0.90, 0.0]).with_root_translator(true),
        BindBoneSpec::new("spine", Some("pelvis"), [0.0, 0.14, 0.0]),
        BindBoneSpec::new("chest", Some("spine"), [0.0, 0.22, 0.0]),
        BindBoneSpec::new("neck", Some("chest"), [0.0, 0.18, 0.0]),
        BindBoneSpec::new("head", Some("neck"), [0.0, 0.12, 0.0]),
        BindBoneSpec::new("jaw", Some("head"), [0.0, -0.04, 0.06]),
        BindBoneSpec::new("eyelid.L", Some("head"), [-0.03, 0.02, 0.08]).with_side(LimbSide::Left),
        BindBoneSpec::new("eyelid.R", Some("head"), [0.03, 0.02, 0.08]).with_side(LimbSide::Right),
        BindBoneSpec::new("brow.L", Some("head"), [-0.03, 0.05, 0.08]).with_side(LimbSide::Left),
        BindBoneSpec::new("brow.R", Some("head"), [0.03, 0.05, 0.08]).with_side(LimbSide::Right),
        BindBoneSpec::new("shoulder.L", Some("chest"), [-0.14, 0.14, 0.0])
            .with_side(LimbSide::Left),
        BindBoneSpec::new("upperArm.L", Some("shoulder.L"), [-0.06, -0.02, 0.0])
            .with_side(LimbSide::Left),
        BindBoneSpec::new("forearm.L", Some("upperArm.L"), [0.0, -0.28, 0.0])
            .with_side(LimbSide::Left),
        BindBoneSpec::new("hand.L", Some("forearm.L"), [0.0, -0.26, 0.0]).with_side(LimbSide::Left),
        BindBoneSpec::new("shoulder.R", Some("chest"), [0.14, 0.14, 0.0])
            .with_side(LimbSide::Right),
        BindBoneSpec::new("upperArm.R", Some("shoulder.R"), [0.06, -0.02, 0.0])
            .with_side(LimbSide::Right),
        BindBoneSpec::new("forearm.R", Some("upperArm.R"), [0.0, -0.28, 0.0])
            .with_side(LimbSide::Right),
        BindBoneSpec::new("hand.R", Some("forearm.R"), [0.0, -0.26, 0.0])
            .with_side(LimbSide::Right),
        BindBoneSpec::new("thigh.L", Some("pelvis"), [-0.10, 0.0, 0.0]).with_side(LimbSide::Left),
        BindBoneSpec::new("shin.L", Some("thigh.L"), [0.0, -0.45, 0.0]).with_side(LimbSide::Left),
        BindBoneSpec::new("foot.L", Some("shin.L"), [0.0, -0.45, 0.0]).with_side(LimbSide::Left),
        BindBoneSpec::new("thigh.R", Some("pelvis"), [0.10, 0.0, 0.0]).with_side(LimbSide::Right),
        BindBoneSpec::new("shin.R", Some("thigh.R"), [0.0, -0.45, 0.0]).with_side(LimbSide::Right),
        BindBoneSpec::new("foot.R", Some("shin.R"), [0.0, -0.45, 0.0]).with_side(LimbSide::Right),
    ];
    let sockets = vec![
        SocketAttachmentSpec {
            socket_id: "grip.R".to_string(),
            parent_bone: "hand.R".to_string(),
            local_offset_m: [0.0, -0.05, 0.04],
            local_rotation: QUAT_IDENTITY,
        },
        SocketAttachmentSpec {
            socket_id: "grip.L".to_string(),
            parent_bone: "hand.L".to_string(),
            local_offset_m: [0.0, -0.05, 0.04],
            local_rotation: QUAT_IDENTITY,
        },
        SocketAttachmentSpec {
            socket_id: "cape.root".to_string(),
            parent_bone: "chest".to_string(),
            local_offset_m: [0.0, 0.14, -0.11],
            local_rotation: QUAT_IDENTITY,
        },
    ];
    RigBindPose::new(
        "humanoid_test_rig",
        RigTopologyId::Humanoid,
        bones,
        topo.support_anchors.iter().cloned().collect(),
        topo.capabilities.iter().cloned().collect(),
        sockets,
    )
    .expect("valid humanoid bind pose")
}

/// Ruminant quadruped bind pose (4 independent legs: FL/FR forelegs bendSign=+1, BL/BR hindlegs bendSign=-1).
fn build_ruminant_rig(bundle: &MotionContractBundle) -> RigBindPose {
    let topo = bundle
        .topologies
        .get(RigTopologyId::Ruminant)
        .expect("ruminant topology");
    let bones = vec![
        BindBoneSpec::new("root", None::<&str>, [0.0, 0.0, 0.0]),
        BindBoneSpec::new("pelvis", Some("root"), [0.0, 0.72, -0.25]).with_root_translator(true),
        BindBoneSpec::new("spine", Some("pelvis"), [0.0, 0.02, 0.25]),
        BindBoneSpec::new("torso", Some("spine"), [0.0, 0.02, 0.28]),
        BindBoneSpec::new("neck", Some("torso"), [0.0, 0.12, 0.20]),
        BindBoneSpec::new("head", Some("neck"), [0.0, 0.10, 0.16]),
        BindBoneSpec::new("tail_0", Some("pelvis"), [0.0, -0.02, -0.14]),
        // Forelegs (attached under torso)
        BindBoneSpec::new("leg_FL_upper", Some("torso"), [-0.14, -0.04, 0.04])
            .with_side(LimbSide::Left),
        BindBoneSpec::new("leg_FL_lower", Some("leg_FL_upper"), [0.0, -0.36, 0.0])
            .with_side(LimbSide::Left),
        BindBoneSpec::new("foot_FL", Some("leg_FL_lower"), [0.0, -0.36, 0.0])
            .with_side(LimbSide::Left),
        BindBoneSpec::new("leg_FR_upper", Some("torso"), [0.14, -0.04, 0.04])
            .with_side(LimbSide::Right),
        BindBoneSpec::new("leg_FR_lower", Some("leg_FR_upper"), [0.0, -0.36, 0.0])
            .with_side(LimbSide::Right),
        BindBoneSpec::new("foot_FR", Some("leg_FR_lower"), [0.0, -0.36, 0.0])
            .with_side(LimbSide::Right),
        // Hindlegs (attached under pelvis)
        BindBoneSpec::new("leg_BL_upper", Some("pelvis"), [-0.14, 0.0, -0.02])
            .with_side(LimbSide::Left),
        BindBoneSpec::new("leg_BL_lower", Some("leg_BL_upper"), [0.0, -0.36, 0.0])
            .with_side(LimbSide::Left),
        BindBoneSpec::new("foot_BL", Some("leg_BL_lower"), [0.0, -0.36, 0.0])
            .with_side(LimbSide::Left),
        BindBoneSpec::new("leg_BR_upper", Some("pelvis"), [0.14, 0.0, -0.02])
            .with_side(LimbSide::Right),
        BindBoneSpec::new("leg_BR_lower", Some("leg_BR_upper"), [0.0, -0.36, 0.0])
            .with_side(LimbSide::Right),
        BindBoneSpec::new("foot_BR", Some("leg_BR_lower"), [0.0, -0.36, 0.0])
            .with_side(LimbSide::Right),
    ];
    RigBindPose::new(
        "sheep_test_rig",
        RigTopologyId::Ruminant,
        bones,
        topo.support_anchors.iter().cloned().collect(),
        topo.capabilities.iter().cloned().collect(),
        Vec::new(),
    )
    .expect("valid ruminant bind pose")
}

/// Avian goose bind pose with realistic slightly pre-bent intertarsal leg geometry (`bendSign = -1`).
fn build_avian_rig(bundle: &MotionContractBundle) -> RigBindPose {
    let topo = bundle
        .topologies
        .get(RigTopologyId::Avian)
        .expect("avian topology");
    let bones = vec![
        BindBoneSpec::new("root", None::<&str>, [0.0, 0.0, 0.0]),
        BindBoneSpec::new("pelvis", Some("root"), [0.0, 0.34, -0.04]).with_root_translator(true),
        BindBoneSpec::new("torso", Some("pelvis"), [0.0, 0.04, 0.08]),
        BindBoneSpec::new("neck", Some("torso"), [0.0, 0.14, 0.10]),
        BindBoneSpec::new("head", Some("neck"), [0.0, 0.16, 0.06]),
        // Slightly pre-bent intertarsal leg bind pose (mirrors real white goose proportions).
        BindBoneSpec::new("leg_L_upper", Some("pelvis"), [-0.06, -0.02, 0.0])
            .with_side(LimbSide::Left),
        BindBoneSpec::new("leg_L_lower", Some("leg_L_upper"), [0.0, -0.16, -0.02])
            .with_side(LimbSide::Left),
        BindBoneSpec::new("foot_L", Some("leg_L_lower"), [0.0, -0.16, 0.02])
            .with_side(LimbSide::Left),
        BindBoneSpec::new("leg_R_upper", Some("pelvis"), [0.06, -0.02, 0.0])
            .with_side(LimbSide::Right),
        BindBoneSpec::new("leg_R_lower", Some("leg_R_upper"), [0.0, -0.16, -0.02])
            .with_side(LimbSide::Right),
        BindBoneSpec::new("foot_R", Some("leg_R_lower"), [0.0, -0.16, 0.02])
            .with_side(LimbSide::Right),
    ];
    RigBindPose::new(
        "goose_test_rig",
        RigTopologyId::Avian,
        bones,
        topo.support_anchors.iter().cloned().collect(),
        topo.capabilities.iter().cloned().collect(),
        Vec::new(),
    )
    .expect("valid avian bind pose")
}

fn make_request(
    rig: &RigBindPose,
    activity: &str,
    surface: SurfaceSupportKind,
) -> MotionRequestV2 {
    MotionRequestV2 {
        actor_id: format!("actor_{}", rig.rig_id),
        rig_id: rig.rig_id.clone(),
        profile_id: format!("profile_{}", rig.topology.as_str()),
        topology: rig.topology,
        activity: activity.to_string(),
        sim_ms: 1000,
        travel_mm: 0,
        speed_mm_s: 0,
        equipment: EquipmentView::default(),
        environment: SupportContext {
            surface,
            ..SupportContext::default()
        },
        action: None,
        variant_seed: 1,
    }
}

fn valid_action_timeline(skill: &str) -> ActionTimelineView {
    ActionTimelineView {
        action_id: 7,
        skill_id: skill.to_string(),
        phase: ActionPhase::Active,
        start_ms: 1000,
        active_at_ms: 1150,
        recover_at_ms: 1350,
        end_ms: 1600,
        impact_at_ms: 1200,
        elapsed_ms: 200,
        is_projectile: false,
        cancelled: false,
    }
}

#[test]
fn exact_10_stage_pipeline_atomic_commit_and_zero_repeated_eval_drift() {
    let bundle = load_bundle();
    let rig = build_humanoid_rig(&bundle);
    let evaluator = MotionEvaluatorV2::new(bundle).expect("evaluator init");
    let req = make_request(&rig, "humanoid_walk", SurfaceSupportKind::Land);
    let plan = evaluator.resolve(&rig, &req).expect("resolve humanoid_walk");
    let mut state = MotionEvaluationState::default();

    let input = PoseEvaluationInput::new(1000)
        .with_layer(
            LayerPoseContribution::new("base_locomotion", 1.0)
                .with_root_delta([0.0, -0.06, 0.0])
                .with_bone_euler_xyz("pelvis", 0.04, 0.05, 0.0)
                .with_bone_euler_xyz("spine", 0.06, -0.05, 0.0)
                .with_bone_euler_xyz("thigh.L", -0.35, 0.0, 0.0)
                .with_bone_euler_xyz("shin.L", 0.50, 0.0, 0.0)
                .with_bone_euler_xyz("thigh.R", 0.20, 0.0, 0.0)
                .with_bone_euler_xyz("shin.R", 0.25, 0.0, 0.0)
                .with_event(MotionEvent {
                    kind: "footfall".to_string(),
                    sim_ms: 1000,
                    channel: "L".to_string(),
                    payload: Some("boot_stone".to_string()),
                }),
        )
        .with_layer(
            LayerPoseContribution::new("upper_combat_weapon", 0.85)
                .with_bone_euler_xyz("chest", 0.08, 0.25, 0.0)
                .with_bone_euler_xyz("upperArm.R", -0.95, 0.15, 0.35)
                .with_bone_euler_xyz("forearm.R", -0.85, 0.0, 0.0),
        )
        .with_layer(
            LayerPoseContribution::new("head_look_at", 0.8)
                .with_bone_euler_xyz("neck", 0.05, 0.20, 0.0)
                .with_bone_euler_xyz("head", -0.04, 0.30, 0.0),
        )
        .with_layer(
            LayerPoseContribution::new("additive_breath_recoil", 0.5)
                .with_bone_euler_xyz("chest", 0.04, 0.0, 0.0),
        )
        .with_layer(
            LayerPoseContribution::new("face_eye_expression", 1.0)
                .with_bone_euler_xyz("jaw", 0.25, 0.0, 0.0)
                .with_bone_euler_xyz("eyelid.L", 0.35, 0.0, 0.0)
                .with_bone_euler_xyz("eyelid.R", 0.35, 0.0, 0.0),
        )
        .with_contact(ContactConstraintTarget::foot_ground(
            "L",
            "leg_L",
            "foot.L",
            [-0.10, 0.0, 0.12],
        ))
        .with_contact(ContactConstraintTarget::foot_ground(
            "R",
            "leg_R",
            "foot.R",
            [0.10, 0.0, -0.08],
        ));

    let first = evaluator
        .evaluate(&rig, &plan, &mut state, &input)
        .expect("10-stage pipeline must succeed");

    assert_eq!(first.diagnostics.executed_stages, PoseCommitStageId::ALL);
    assert!(first.diagnostics.commit_order_verified);
    assert!(first.diagnostics.fk_revalidated);
    assert!(!first.diagnostics.inversion_detected);
    assert_eq!(first.diagnostics.support_status, SupportStatus::Satisfied);
    assert!(first.diagnostics.rejected_reasons.is_empty());
    assert!(
        first.diagnostics.max_contact_residual_m <= MAX_CONTACT_RESIDUAL_M,
        "expected <= 1 mm residual, got {}",
        first.diagnostics.max_contact_residual_m
    );
    assert!(first.diagnostics.foot_residuals_m["L"] <= MAX_CONTACT_RESIDUAL_M);
    assert!(first.diagnostics.foot_residuals_m["R"] <= MAX_CONTACT_RESIDUAL_M);
    assert_eq!(first.committed_revision, 1);
    assert_eq!(first.frame.events.len(), 1);
    assert_eq!(first.secondary_follows.len(), 3);
    assert!(first.frame.validate().is_ok());
    assert!(first
        .diagnostics
        .active_layers
        .contains(&"base_locomotion".to_string()));
    assert!(first
        .diagnostics
        .active_layers
        .contains(&"upper_combat_weapon".to_string()));
    assert!(first
        .diagnostics
        .active_layers
        .contains(&"face_eye_expression".to_string()));
    assert_eq!(first.diagnostics.facial_bones_written.len(), 3);

    // Repeat identical evaluation 120 times (120 Hz for 1 s) and verify cumulative drift <= 0.1 mm.
    let mut max_drift_m = 0.0_f32;
    for step in 1..=120u64 {
        let mut step_input = input.clone();
        step_input.sim_ms = 1000 + step * 8;
        let cur = evaluator
            .evaluate(&rig, &plan, &mut state, &step_input)
            .expect("repeated evaluation");
        for (bone, first_tf) in &first.world_transforms {
            let cur_tf = cur.world_transforms[bone];
            max_drift_m = max_drift_m.max(vec3_dist(first_tf.position_m, cur_tf.position_m));
        }
    }
    assert!(
        max_drift_m <= MAX_REPEATED_EVAL_DRIFT_M,
        "repeated evaluation drift {} m exceeded 0.1 mm",
        max_drift_m
    );
    assert_eq!(state.commit_revision, 121);
}

#[test]
fn mutual_exclusion_layer_conflict_rejected_atomically_and_death_suppresses_breath() {
    let bundle = load_bundle();
    let rig = build_humanoid_rig(&bundle);
    let req = make_request(&rig, "idle_alert", SurfaceSupportKind::Land);
    let plan = resolve_motion(&bundle, &rig, &req).expect("resolve idle_alert");
    let mut state = MotionEvaluationState::default();

    // Simultaneous upper_combat_weapon and upper_combat_magic at priority 40 MUST be rejected!
    let conflict_input = PoseEvaluationInput::new(2000)
        .with_layer(
            LayerPoseContribution::new("upper_combat_weapon", 1.0)
                .with_bone_euler_xyz("upperArm.R", -0.8, 0.0, 0.2),
        )
        .with_layer(
            LayerPoseContribution::new("upper_combat_magic", 1.0)
                .with_bone_euler_xyz("upperArm.R", -0.5, 0.2, 0.1),
        );

    let err = evaluate_pose(&bundle, &rig, &plan, &mut state, &conflict_input)
        .expect_err("mutually exclusive upper combat layers must fail");
    assert!(matches!(
        err,
        SolverError::Contract(MotionV2Error::LayerPriorityConflict { priority: 40, .. })
    ));
    // Atomic guarantee: failed frame must not advance commit revision!
    assert_eq!(state.commit_revision, 0);

    // Death terminal activity suppresses base_locomotion, head_look_at, and additive_breath_recoil.
    let death_req = make_request(&rig, "death_terminal", SurfaceSupportKind::Land);
    let death_plan = resolve_motion(&bundle, &rig, &death_req).expect("resolve death_terminal");
    let death_input = PoseEvaluationInput::new(3000)
        .with_layer(
            LayerPoseContribution::new("posture_rest", 1.0)
                .with_root_delta([0.0, -0.78, 0.0])
                .with_bone_euler_xyz("pelvis", 0.35, 0.0, 0.0),
        )
        .with_layer(
            LayerPoseContribution::new("additive_breath_recoil", 1.0)
                .with_bone_euler_xyz("chest", 0.35, 0.0, 0.0),
        )
        .with_layer(
            LayerPoseContribution::new("head_look_at", 1.0)
                .with_bone_euler_xyz("head", 0.0, 0.55, 0.0),
        );

    let death_out = evaluate_pose(&bundle, &rig, &death_plan, &mut state, &death_input)
        .expect("death evaluation succeeds with breath/look suppressed");
    assert!(death_out
        .diagnostics
        .suppressed_layers
        .contains(&"additive_breath_recoil".to_string()));
    assert!(death_out
        .diagnostics
        .suppressed_layers
        .contains(&"head_look_at".to_string()));
    let chest_idx = rig.bone_index("chest").expect("chest");
    let head_idx = rig.bone_index("head").expect("head");
    assert!(
        quat_angular_distance_rad(death_out.frame.local_rotations[chest_idx], QUAT_IDENTITY) < 1e-5,
        "suppressed breath layer must not mutate chest"
    );
    assert!(
        quat_angular_distance_rad(death_out.frame.local_rotations[head_idx], QUAT_IDENTITY) < 1e-5,
        "suppressed head_look_at layer must not mutate head"
    );
}

#[test]
fn facial_channel_is_disjoint_from_limbs_and_enforces_post_constraint_lock() {
    let bundle = load_bundle();
    let rig = build_humanoid_rig(&bundle);
    let req = make_request(&rig, "idle_alert", SurfaceSupportKind::Land);
    let plan = resolve_motion(&bundle, &rig, &req).expect("resolve");
    let mut state = MotionEvaluationState::default();

    // 1. Limb layer attempting to pass eyelid.L/brow.R/jaw must NOT mutate those excluded facial bones.
    let limb_only_input = PoseEvaluationInput::new(4000).with_layer(
        LayerPoseContribution::new("base_locomotion", 1.0)
            .with_bone_euler_xyz("thigh.L", -0.25, 0.0, 0.0)
            .with_bone_euler_xyz("eyelid.L", 0.45, 0.0, 0.0)
            .with_bone_euler_xyz("brow.R", -0.30, 0.0, 0.0)
            .with_bone_euler_xyz("jaw", 0.50, 0.0, 0.0),
    );
    let out = evaluate_pose(&bundle, &rig, &plan, &mut state, &limb_only_input)
        .expect("masked excluded facial bones in base_locomotion are ignored");
    for face_bone in ["eyelid.L", "brow.R", "jaw"] {
        let idx = rig.bone_index(face_bone).expect("facial bone");
        assert!(
            quat_angular_distance_rad(out.frame.local_rotations[idx], QUAT_IDENTITY) < 1e-6,
            "base_locomotion must never mutate facial bone {face_bone}"
        );
    }

    // 2. Stage 8 face_eye_expression attempting to write a limb bone (`shin.L`) MUST fail!
    let illegal_face_bone = PoseEvaluationInput::new(4010).with_layer(
        LayerPoseContribution::new("face_eye_expression", 1.0)
            .with_bone_euler_xyz("shin.L", 0.5, 0.0, 0.0),
    );
    let err = evaluate_pose(&bundle, &rig, &plan, &mut state, &illegal_face_bone)
        .expect_err("facial channel touching shin.L must trigger PostConstraintWriteViolation");
    assert!(matches!(
        err,
        SolverError::Contract(MotionV2Error::PostConstraintWriteViolation { .. })
    ));

    // 3. Stage 8 face_eye_expression attempting to shift root_delta_m MUST fail!
    let illegal_face_root = PoseEvaluationInput::new(4020).with_layer(
        LayerPoseContribution::new("face_eye_expression", 1.0)
            .with_root_delta([0.0, -0.05, 0.0])
            .with_bone_euler_xyz("eyelid.L", 0.2, 0.0, 0.0),
    );
    let err_root = evaluate_pose(&bundle, &rig, &plan, &mut state, &illegal_face_root)
        .expect_err("facial channel shifting root_delta_m must trigger PostConstraintWriteViolation");
    assert!(matches!(
        err_root,
        SolverError::Contract(MotionV2Error::PostConstraintWriteViolation { .. })
    ));

    // 4. Pre-constraint layer attempting to tag a post-constraint stage MUST fail!
    let illegal_stage_hint = PoseEvaluationInput::new(4030).with_layer(
        LayerPoseContribution::new("base_locomotion", 1.0)
            .with_stage_hint(PoseCommitStageId::SingleCommitFinalSkeleton)
            .with_bone_euler_xyz("pelvis", 0.1, 0.0, 0.0),
    );
    let err_stage = evaluate_pose(&bundle, &rig, &plan, &mut state, &illegal_stage_hint)
        .expect_err("pre-constraint layer writing after constraint solver must fail");
    assert!(matches!(
        err_stage,
        SolverError::Contract(MotionV2Error::PostConstraintWriteViolation { .. })
    ));
}

#[test]
fn unified_bendsign_polarity_and_rom_clamping_prevent_inversion_across_clades() {
    let bundle = load_bundle();

    // A. Humanoid: knee bendSign = +1 (rx >= 0), elbow bendSign = -1 (rx <= 0).
    let human = build_humanoid_rig(&bundle);
    let human_plan = resolve_motion(
        &bundle,
        &human,
        &make_request(&human, "idle_alert", SurfaceSupportKind::Land),
    )
    .expect("human plan");
    let mut state = MotionEvaluationState::default();
    let human_bad = PoseEvaluationInput::new(5000).with_layer(
        LayerPoseContribution::new("base_locomotion", 1.0)
            // Illegal inverted knee (-0.9) and illegal hyper-extended elbow (+0.85)
            .with_bone_euler_xyz("shin.L", -0.9, 0.4, 0.3)
            .with_bone_euler_xyz("forearm.R", 0.85, 0.5, 0.3)
            // Excessive ankle pitch+yaw to verify bend cone clamp
            .with_bone_euler_xyz("foot.L", 0.70, 0.20, 0.50),
    );
    let human_out = evaluate_pose(&bundle, &human, &human_plan, &mut state, &human_bad)
        .expect("ROM clamp rescues illegal raw angles with zero inversion");
    assert!(!human_out.diagnostics.inversion_detected);
    assert!(human_out
        .diagnostics
        .rom_clamped_joints
        .contains(&"shin.L".to_string()));
    assert!(human_out
        .diagnostics
        .rom_clamped_joints
        .contains(&"forearm.R".to_string()));
    let shin_l_rx = quat_to_euler_xyz(human_out.frame.local_rotations[human.bone_index("shin.L").unwrap()])[0];
    let forearm_r_rx =
        quat_to_euler_xyz(human_out.frame.local_rotations[human.bone_index("forearm.R").unwrap()])[0];
    assert!(shin_l_rx >= -1e-5, "humanoid knee must stay >= 0, got {shin_l_rx}");
    assert!(forearm_r_rx <= 1e-5, "humanoid elbow must stay <= 0, got {forearm_r_rx}");
    assert!(human_out
        .diagnostics
        .rom_clamp_details
        .iter()
        .any(|d| d.bone_name == "shin.L" && d.inversion_prevented));
    assert!(human_out
        .diagnostics
        .rom_clamp_details
        .iter()
        .any(|d| d.bone_name == "forearm.R" && d.inversion_prevented));

    // B. Quadruped (Ruminant sheep): foreleg carpus = +1 (rx >= 0), hindleg hock = -1 (rx <= 0).
    let sheep = build_ruminant_rig(&bundle);
    let sheep_plan = resolve_motion(
        &bundle,
        &sheep,
        &make_request(&sheep, "quadruped_gallop_transverse", SurfaceSupportKind::Land),
    )
    .expect("sheep plan");
    let mut sheep_state = MotionEvaluationState::default();
    let sheep_bad = PoseEvaluationInput::new(5100).with_layer(
        LayerPoseContribution::new("base_locomotion", 1.0)
            // Feed wrong-sign flexion to both fore and hind lower legs
            .with_bone_euler_xyz("leg_FL_lower", -0.8, 0.0, 0.0)
            .with_bone_euler_xyz("leg_BL_lower", 0.8, 0.0, 0.0),
    );
    let sheep_out = evaluate_pose(&bundle, &sheep, &sheep_plan, &mut sheep_state, &sheep_bad)
        .expect("quadruped ROM clamps opposite-sign fore/hind");
    assert!(!sheep_out.diagnostics.inversion_detected);
    let fl_rx = quat_to_euler_xyz(
        sheep_out.frame.local_rotations[sheep.bone_index("leg_FL_lower").unwrap()],
    )[0];
    let bl_rx = quat_to_euler_xyz(
        sheep_out.frame.local_rotations[sheep.bone_index("leg_BL_lower").unwrap()],
    )[0];
    assert!(fl_rx >= -1e-5, "foreleg carpus must be >= 0, got {fl_rx}");
    assert!(bl_rx <= 1e-5, "hindleg hock must be <= 0, got {bl_rx}");

    // C. Avian (goose): intertarsal bendSign = -1 (rx <= 0).
    let goose = build_avian_rig(&bundle);
    let goose_plan = resolve_motion(
        &bundle,
        &goose,
        &make_request(&goose, "avian_stride_walk", SurfaceSupportKind::Land),
    )
    .expect("goose plan");
    let mut goose_state = MotionEvaluationState::default();
    let goose_bad = PoseEvaluationInput::new(5200).with_layer(
        LayerPoseContribution::new("base_locomotion", 1.0)
            .with_bone_euler_xyz("leg_L_lower", 1.1, 0.0, 0.0)
            .with_bone_euler_xyz("leg_R_lower", 0.9, 0.0, 0.0),
    );
    let goose_out = evaluate_pose(&bundle, &goose, &goose_plan, &mut goose_state, &goose_bad)
        .expect("avian intertarsal forward-kick clamped cleanly");
    assert!(!goose_out.diagnostics.inversion_detected);
    let av_l_rx = quat_to_euler_xyz(
        goose_out.frame.local_rotations[goose.bone_index("leg_L_lower").unwrap()],
    )[0];
    assert!(av_l_rx <= 1e-5, "avian intertarsal must be <= 0, got {av_l_rx}");
}

#[test]
fn soft_ik_damping_above_094_pelvis_drop_above_096_and_multi_species_contacts() {
    let bundle = load_bundle();

    // 1. Standalone Soft-IK > 0.94 * L damping verification (L = 0.90, 0.95*L = 0.855).
    let ik_soft = solve_two_bone_soft_ik(&TwoBoneSoftIkParams {
        limb_id: "leg_L".to_string(),
        hip_world_m: [-0.10, 0.855, 0.0],
        parent_world_rot: QUAT_IDENTITY,
        upper_to_lower_local_m: [0.0, -0.45, 0.0],
        lower_to_end_local_m: [0.0, -0.45, 0.0],
        lower_bind_rot: QUAT_IDENTITY,
        target_world_m: [-0.10, 0.0, 0.0],
        bend_sign: 1,
        pole_local: [0.0, 0.0, 1.0],
        flexion_axis: [1.0, 0.0, 0.0],
        flexion_range_rad: [0.0, 2.3038],
        side: LimbSide::Left,
        belly_radius_m: 0.15,
        grounded: true,
        tolerance_m: MAX_CONTACT_RESIDUAL_M,
    })
    .expect("soft IK at 0.95*L");
    assert!(ik_soft.soft_damped, "must engage Soft-IK damping above 0.94*L");
    assert!(ik_soft.pole_aligned, "pole plane must remain aligned");
    assert!(ik_soft.hinge_angle_rad >= 0.0, "knee must never invert");
    assert!(
        ik_soft.raw_dist_m > SOFT_IK_START_RATIO * ik_soft.total_len_m
            && ik_soft.raw_dist_m < PELVIS_DROP_TRIGGER_RATIO * ik_soft.total_len_m
    );
    assert_eq!(ik_soft.suggested_pelvis_drop_m, 0.0);
    assert!(
        vec3_dist(ik_soft.solved_end_world_m, [-0.10, 0.0, 0.0]) <= MAX_CONTACT_RESIDUAL_M,
        "true 3D solved foot must stay within 1 mm"
    );

    // 2. Full pipeline automatic pelvis drop when grounded target exceeds 0.96 * L (L = 0.90, hip raised to 0.95 m -> 1.055*L).
    let human = build_humanoid_rig(&bundle);
    let human_plan = resolve_motion(
        &bundle,
        &human,
        &make_request(&human, "humanoid_walk", SurfaceSupportKind::Land),
    )
    .expect("humanoid plan");
    let mut state = MotionEvaluationState::default();
    let stretch_input = PoseEvaluationInput::new(6000)
        .with_layer(
            LayerPoseContribution::new("base_locomotion", 1.0).with_root_delta([0.0, 0.05, 0.0]),
        )
        .with_contact(ContactConstraintTarget::foot_ground(
            "L",
            "leg_L",
            "foot.L",
            [-0.10, 0.0, 0.04],
        ))
        .with_contact(ContactConstraintTarget::foot_ground(
            "R",
            "leg_R",
            "foot.R",
            [0.10, 0.0, -0.04],
        ));
    let stretch_out = evaluate_pose(&bundle, &human, &human_plan, &mut state, &stretch_input)
        .expect("pelvis drop brings 1.055*L target cleanly into reach");
    assert!(
        stretch_out.diagnostics.pelvis_drop_m > 0.03,
        "expected pelvis drop > 0.03 m, got {}",
        stretch_out.diagnostics.pelvis_drop_m
    );
    assert!(
        stretch_out.diagnostics.soft_damped_contacts.contains(&"L".to_string())
            || stretch_out.diagnostics.soft_damped_contacts.contains(&"R".to_string())
    );
    assert_eq!(stretch_out.diagnostics.support_status, SupportStatus::Satisfied);
    assert!(stretch_out.diagnostics.max_contact_residual_m <= MAX_CONTACT_RESIDUAL_M);
    assert!(!stretch_out.diagnostics.inversion_detected);

    // 3. Quadruped 4-hoof contact on sloped terrain with sole offset and opposite fore/hind bendSign!
    let sheep = build_ruminant_rig(&bundle);
    let sheep_plan = resolve_motion(
        &bundle,
        &sheep,
        &make_request(&sheep, "quadruped_walk", SurfaceSupportKind::Land),
    )
    .expect("sheep walk plan");
    let mut sheep_state = MotionEvaluationState::default();
    let slope_normal = [0.0, 0.9950372, -0.09950372];
    let sheep_input = PoseEvaluationInput::new(6100)
        .with_layer(
            LayerPoseContribution::new("base_locomotion", 1.0).with_root_delta([0.0, -0.06, 0.0]),
        )
        .with_contact(
            ContactConstraintTarget::foot_ground("FL", "leg_FL", "foot_FL", [-0.14, 0.04, 0.34])
                .with_sole_offset([0.0, -0.03, 0.0])
                .with_surface_normal(slope_normal),
        )
        .with_contact(
            ContactConstraintTarget::foot_ground("FR", "leg_FR", "foot_FR", [0.14, 0.03, 0.28])
                .with_sole_offset([0.0, -0.03, 0.0])
                .with_surface_normal(slope_normal),
        )
        .with_contact(
            ContactConstraintTarget::foot_ground("BL", "leg_BL", "foot_BL", [-0.14, -0.01, -0.24])
                .with_sole_offset([0.0, -0.03, 0.0])
                .with_surface_normal(slope_normal),
        )
        .with_contact(
            ContactConstraintTarget::foot_ground("BR", "leg_BR", "foot_BR", [0.14, -0.02, -0.30])
                .with_sole_offset([0.0, -0.03, 0.0])
                .with_surface_normal(slope_normal),
        );
    let sheep_out = evaluate_pose(&bundle, &sheep, &sheep_plan, &mut sheep_state, &sheep_input)
        .expect("quadruped 4-hoof slope contact solve");
    assert_eq!(sheep_out.diagnostics.support_status, SupportStatus::Satisfied);
    assert!(!sheep_out.diagnostics.inversion_detected);
    for id in ["FL", "FR", "BL", "BR"] {
        assert!(
            sheep_out.diagnostics.foot_residuals_m[id] <= MAX_CONTACT_RESIDUAL_M,
            "hoof {id} residual {} exceeded 1 mm",
            sheep_out.diagnostics.foot_residuals_m[id]
        );
    }

    // 4. Avian perch + belly support with feather compression (<= 5 mm) on pre-bent goose rig!
    let goose = build_avian_rig(&bundle);
    let perch_req = make_request(&goose, "avian_perch_sleep", SurfaceSupportKind::Perch);
    let perch_plan = resolve_motion(&bundle, &goose, &perch_req).expect("avian perch plan");
    let mut goose_state = MotionEvaluationState::default();
    let perch_input = PoseEvaluationInput::new(6200)
        .with_layer(
            LayerPoseContribution::new("posture_rest", 1.0).with_root_delta([0.0, -0.04, 0.0]),
        )
        .with_contact(ContactConstraintTarget::perch(
            "L",
            "leg_L",
            "foot_L",
            [-0.06, 0.04, -0.02],
        ))
        .with_contact(ContactConstraintTarget::perch(
            "R",
            "leg_R",
            "foot_R",
            [0.06, 0.04, -0.02],
        ));
    let perch_out = evaluate_pose(&bundle, &goose, &perch_plan, &mut goose_state, &perch_input)
        .expect("avian perch contact solve");
    assert_eq!(perch_out.diagnostics.support_status, SupportStatus::Satisfied);
    assert!(!perch_out.diagnostics.inversion_detected);
    assert!(perch_out.diagnostics.max_contact_residual_m <= MAX_CONTACT_RESIDUAL_M);

    let brood_req = make_request(&goose, "avian_tucked_rest", SurfaceSupportKind::Land);
    let brood_plan = resolve_motion(&bundle, &goose, &brood_req).expect("avian brood plan");
    let brood_input = PoseEvaluationInput::new(6250)
        .with_contact(ContactConstraintTarget::belly_support(
            "belly_keel",
            "torso",
            [0.0, -0.10, 0.0],
            0.0,
            0.003,
        ));
    let brood_out = evaluate_pose(&bundle, &goose, &brood_plan, &mut goose_state, &brood_input)
        .expect("avian belly keel support solve");
    assert_eq!(brood_out.diagnostics.support_status, SupportStatus::Satisfied);
    assert!(brood_out.diagnostics.foot_residuals_m["belly_keel"] <= MAX_CONTACT_RESIDUAL_M);

    // 5. Humanoid chair seat + grounded feet + two-hand offhand grip IK!
    let mut sit_req = make_request(&human, "humanoid_seated_rest", SurfaceSupportKind::Seat);
    sit_req.environment.available_anchors.push("seat".to_string());
    let sit_plan = resolve_motion(&bundle, &human, &sit_req).expect("seat plan");
    let mut sit_state = MotionEvaluationState::default();
    let sit_input = PoseEvaluationInput::new(6300)
        .with_contact(ContactConstraintTarget::seat(
            "seat",
            "pelvis",
            [0.0, 0.50, 0.0],
        ))
        .with_contact(ContactConstraintTarget::foot_ground(
            "L",
            "leg_L",
            "foot.L",
            [-0.10, 0.0, 0.36],
        ))
        .with_contact(ContactConstraintTarget::foot_ground(
            "R",
            "leg_R",
            "foot.R",
            [0.10, 0.0, 0.36],
        ));
    let sit_out = evaluate_pose(&bundle, &human, &sit_plan, &mut sit_state, &sit_input)
        .expect("seated humanoid with grounded feet");
    assert_eq!(sit_out.diagnostics.support_status, SupportStatus::Satisfied);
    assert!(!sit_out.diagnostics.inversion_detected);
    assert!(sit_out.diagnostics.max_contact_residual_m <= MAX_CONTACT_RESIDUAL_M);

    // Two-hand spear offhand grip IK (`arm_L`, bendSign = -1 elbow).
    let mut spear_req = make_request(&human, "polearm_spear", SurfaceSupportKind::Land);
    spear_req.equipment = EquipmentView {
        weapon_class: Some("spear".to_string()),
        offhand_class: None,
        grip: WeaponGripMode::TwoHand,
        dominant_hand: DominantHand::R,
        has_shield: false,
        arm_l_intact: true,
        arm_r_intact: true,
        can_cast_magic: false,
        silenced: false,
    };
    spear_req.action = Some(valid_action_timeline("spear_thrust"));
    let spear_plan = resolve_motion(&bundle, &human, &spear_req).expect("spear plan");
    let mut spear_state = MotionEvaluationState::default();
    let spear_input = PoseEvaluationInput::new(6400)
        .with_layer(
            LayerPoseContribution::new("upper_combat_weapon", 1.0)
                .with_bone_euler_xyz("shoulder.L", 0.0, 0.22, 0.0)
                .with_bone_euler_xyz("upperArm.R", -0.85, 0.0, 0.15)
                .with_bone_euler_xyz("forearm.R", -0.60, 0.0, 0.0),
        )
        .with_contact(ContactConstraintTarget::offhand_grip(
            "grip.L",
            "arm_L",
            "hand.L",
            [-0.16, 1.12, 0.34],
        ));
    let spear_out = evaluate_pose(&bundle, &human, &spear_plan, &mut spear_state, &spear_input)
        .expect("two-hand offhand grip IK");
    assert_eq!(spear_out.diagnostics.support_status, SupportStatus::Satisfied);
    assert!(!spear_out.diagnostics.inversion_detected);
    assert!(spear_out.diagnostics.foot_residuals_m["grip.L"] <= MAX_CONTACT_RESIDUAL_M);

    // Verify chest keep-out clamp (+8 deg adduction limit on arm_L) catches torso-clipping grip honestly.
    let chest_clip_input = PoseEvaluationInput::new(6450).with_contact(
        ContactConstraintTarget::offhand_grip("grip.L", "arm_L", "hand.L", [0.15, 1.12, 0.20]),
    );
    let clip_out = evaluate_pose(
        &bundle,
        &human,
        &spear_plan,
        &mut spear_state,
        &chest_clip_input,
    )
    .expect("chest keep-out clamp protects torso and reports RomLimited honestly");
    assert_eq!(clip_out.diagnostics.support_status, SupportStatus::RomLimited);
    assert!(clip_out
        .diagnostics
        .rom_clamped_joints
        .contains(&"upperArm.L".to_string()));
}

#[test]
fn unreachable_and_rom_limited_ik_targets_report_honest_residuals_and_fail_in_strict_mode() {
    let bundle = load_bundle();
    let human = build_humanoid_rig(&bundle);
    let plan = resolve_motion(
        &bundle,
        &human,
        &make_request(&human, "humanoid_walk", SurfaceSupportKind::Land),
    )
    .expect("plan");
    let mut state = MotionEvaluationState::default();

    // 1. Unreachable target 2.5 m forward / down from a 0.90 m leg.
    let unreachable_input = PoseEvaluationInput::new(7000).with_contact(
        ContactConstraintTarget::foot_ground("L", "leg_L", "foot.L", [-0.10, -0.50, 2.20]),
    );
    let out = evaluate_pose(&bundle, &human, &plan, &mut state, &unreachable_input)
        .expect("default config commits safe damped frame with Unreachable diagnostics");
    assert_eq!(out.diagnostics.support_status, SupportStatus::Unreachable);
    assert!(out.diagnostics.foot_residuals_m["L"] > 0.5);
    assert!(out.diagnostics.max_contact_residual_m > 0.5);
    assert!(!out.diagnostics.inversion_detected);
    assert!(out
        .diagnostics
        .rejected_reasons
        .iter()
        .any(|r| r.starts_with("unreachable_contact:L")));
    assert!(out.frame.validate().is_ok());

    // Strict mode MUST reject unreachable contact with Err(UnreachableContact) without mutating state.
    let rev_before = state.commit_revision;
    let strict_input = unreachable_input.with_config(PoseSolverConfig::strict());
    let err = evaluate_pose(&bundle, &human, &plan, &mut state, &strict_input)
        .expect_err("strict config must reject unreachable target");
    assert!(matches!(err, SolverError::UnreachableContact { ref contact_id, .. } if contact_id == "L"));
    assert_eq!(state.commit_revision, rev_before);

    // 2. ROM-limited target: geometrically within 0.90 m reach, but behind pelvis requiring > +0.75 rad hip extension!
    let mut tight_plan = plan.clone();
    tight_plan
        .rom_table
        .set_limit(
            "thigh.L",
            JointRomLimit {
                rx: [-0.25, 0.25],
                ry: [-0.15, 0.15],
                rz: [-0.20, 0.10],
                bend_cone_rad: None,
                unidirectional_lock: UnidirectionalLock::None,
                bend_sign: 0,
                flexion_axis: [1.0, 0.0, 0.0],
            },
        )
        .expect("set tight thigh ROM");
    let rom_blocked_input = PoseEvaluationInput::new(7100)
        .with_contact(ContactConstraintTarget::foot_ground(
            "L",
            "leg_L",
            "foot.L",
            [-0.10, 0.20, 0.52],
        ));
    let rom_out = evaluate_pose(&bundle, &human, &tight_plan, &mut state, &rom_blocked_input)
        .expect("ROM-limited contact reports honest post-clamp residual");
    assert_eq!(rom_out.diagnostics.support_status, SupportStatus::RomLimited);
    assert!(rom_out.diagnostics.foot_residuals_m["L"] > MAX_CONTACT_RESIDUAL_M);
    assert!(rom_out
        .diagnostics
        .rejected_reasons
        .iter()
        .any(|r| r.starts_with("rom_limited_contact:L")));
    assert!(rom_out.diagnostics.re_solve_iterations >= 1);

    let strict_rom = rom_blocked_input.with_config(PoseSolverConfig::strict());
    let err_rom = evaluate_pose(&bundle, &human, &tight_plan, &mut state, &strict_rom)
        .expect_err("strict mode rejects ROM-limited contact");
    assert!(matches!(
        err_rom,
        SolverError::ContactToleranceExceeded { ref contact_id, .. } if contact_id == "L"
    ));
}

#[test]
fn post_blend_crossfade_preserves_sub_millimeter_contact_residual_and_low_slip() {
    let bundle = load_bundle();
    let human = build_humanoid_rig(&bundle);
    let plan = resolve_motion(
        &bundle,
        &human,
        &make_request(&human, "humanoid_walk", SurfaceSupportKind::Land),
    )
    .expect("plan");
    let mut state = MotionEvaluationState::default();

    let standing = LayerPoseContribution::new("posture_rest", 1.0)
        .with_root_delta([0.0, -0.04, 0.0])
        .with_bone_euler_xyz("pelvis", 0.0, 0.0, 0.0)
        .with_bone_euler_xyz("thigh.L", -0.15, 0.0, 0.0)
        .with_bone_euler_xyz("shin.L", 0.30, 0.0, 0.0)
        .with_bone_euler_xyz("thigh.R", -0.15, 0.0, 0.0)
        .with_bone_euler_xyz("shin.R", 0.30, 0.0, 0.0);
    let crouch = LayerPoseContribution::new("posture_rest", 1.0)
        .with_root_delta([0.0, -0.24, 0.0])
        .with_bone_euler_xyz("pelvis", 0.18, 0.0, 0.0)
        .with_bone_euler_xyz("thigh.L", -0.95, 0.0, 0.0)
        .with_bone_euler_xyz("shin.L", 1.55, 0.0, 0.0)
        .with_bone_euler_xyz("thigh.R", -0.95, 0.0, 0.0)
        .with_bone_euler_xyz("shin.R", 1.55, 0.0, 0.0);

    let foot_l_world = [-0.10, 0.0, 0.08];
    let foot_r_world = [0.10, 0.0, -0.06];

    for (step, &alpha) in [0.0_f32, 0.25, 0.5, 0.75, 1.0].iter().enumerate() {
        let mut input = PoseEvaluationInput::new(8000 + step as u64 * 16)
            .with_crossfade(PostureCrossfadeInput {
                from: standing.clone(),
                to: crouch.clone(),
                alpha,
            })
            .with_layer(
                LayerPoseContribution::new("upper_combat_weapon", 0.9)
                    .with_bone_euler_xyz("chest", 0.10, 0.30, 0.0)
                    .with_bone_euler_xyz("upperArm.R", -1.1, 0.0, 0.3),
            )
            .with_layer(
                LayerPoseContribution::new("additive_breath_recoil", 0.6)
                    .with_bone_euler_xyz("chest", 0.05, 0.0, 0.0),
            )
            .with_layer(
                LayerPoseContribution::new("face_eye_expression", 1.0)
                    .with_bone_euler_xyz("eyelid.L", 0.3, 0.0, 0.0)
                    .with_bone_euler_xyz("eyelid.R", 0.3, 0.0, 0.0),
            )
            .with_contact(ContactConstraintTarget::foot_ground(
                "L",
                "leg_L",
                "foot.L",
                foot_l_world,
            ))
            .with_contact(ContactConstraintTarget::foot_ground(
                "R",
                "leg_R",
                "foot.R",
                foot_r_world,
            ));
        // Advance actor slightly forward across stance while keeping feet locked to world footprint!
        input.actor_world_pos = [0.0, 0.0, step as f32 * 0.02];

        let out = evaluate_pose(&bundle, &human, &plan, &mut state, &input)
            .expect("post-blend crossfade must keep grounded contact <= 1 mm");
        assert_eq!(out.diagnostics.support_status, SupportStatus::Satisfied);
        assert!(!out.diagnostics.inversion_detected);
        assert!(
            out.diagnostics.max_contact_residual_m <= MAX_CONTACT_RESIDUAL_M,
            "alpha={alpha}: residual {} m > 1 mm",
            out.diagnostics.max_contact_residual_m
        );
        for c in &out.frame.contacts {
            assert!(
                c.slip_m <= MAX_STANCE_SLIP_M,
                "alpha={alpha}: stance foot {} slipped {} m > 2 mm",
                c.contact_id,
                c.slip_m
            );
        }
    }
}

#[test]
fn missing_bones_illegal_axes_and_bind_pose_errors_are_rejected() {
    let bundle = load_bundle();
    let human = build_humanoid_rig(&bundle);
    let human_topo = bundle
        .topologies
        .get(RigTopologyId::Humanoid)
        .expect("humanoid topology");

    // 1. Missing required topology bone (`shin.R` removed).
    let incomplete_bones: Vec<BindBoneSpec> = human
        .bones
        .iter()
        .filter(|b| b.name != "shin.R" && b.name != "foot.R")
        .cloned()
        .collect();
    let incomplete_rig = RigBindPose::new(
        "incomplete_human",
        RigTopologyId::Humanoid,
        incomplete_bones,
        human.bound_anchors.clone(),
        human.capabilities.clone(),
        Vec::new(),
    )
    .expect("structurally valid partial skeleton");
    assert!(matches!(
        incomplete_rig.validate_against_topology(human_topo),
        Err(SolverError::MissingBone { ref bone, .. }) if bone == "shin.R"
    ));

    // 2. Layer contribution referencing missing bone (`nonexistent_wing_99`).
    let plan = resolve_motion(
        &bundle,
        &human,
        &make_request(&human, "idle_alert", SurfaceSupportKind::Land),
    )
    .expect("plan");
    let mut state = MotionEvaluationState::default();
    let missing_layer_bone = PoseEvaluationInput::new(9000).with_layer(
        LayerPoseContribution::new("base_locomotion", 1.0)
            .with_bone_euler_xyz("nonexistent_wing_99", 0.2, 0.0, 0.0),
    );
    assert!(matches!(
        evaluate_pose(&bundle, &human, &plan, &mut state, &missing_layer_bone),
        Err(SolverError::MissingBone { ref bone, .. }) if bone == "nonexistent_wing_99"
    ));

    // 3. Contact referencing missing bone.
    let missing_contact_bone = PoseEvaluationInput::new(9010).with_contact(
        ContactConstraintTarget::foot_ground("FL", "leg_FL", "foot_FL", [0.0, 0.0, 0.0]),
    );
    assert!(matches!(
        evaluate_pose(&bundle, &human, &plan, &mut state, &missing_contact_bone),
        Err(SolverError::MissingBone { ref bone, .. }) if bone == "foot_FL"
    ));

    // 4. Illegal joint axes: zero flexion_axis, non-unit pole_local, collinear axis/pole.
    let mut bad_limb = human_topo.limb("leg_L").expect("leg_L").clone();
    bad_limb.flexion_axis = [0.0, 0.0, 0.0];
    assert!(matches!(
        validate_limb_chain_spec(RigTopologyId::Humanoid, &bad_limb, &human),
        Err(SolverError::IllegalJointAxis { .. })
    ));

    let mut non_unit_pole = human_topo.limb("leg_L").expect("leg_L").clone();
    non_unit_pole.pole_local = [0.0, 0.0, 3.0];
    assert!(matches!(
        validate_limb_chain_spec(RigTopologyId::Humanoid, &non_unit_pole, &human),
        Err(SolverError::IllegalJointAxis { .. })
    ));

    let mut collinear = human_topo.limb("leg_L").expect("leg_L").clone();
    collinear.flexion_axis = [0.0, 0.0, 1.0];
    collinear.pole_local = [0.0, 0.0, 1.0];
    assert!(matches!(
        validate_limb_chain_spec(RigTopologyId::Humanoid, &collinear, &human),
        Err(SolverError::IllegalJointAxis { .. })
    ));

    // 5. Illegal bendSign polarities: humanoid knee -1, humanoid elbow +1, quadruped fore -1, avian +1.
    let mut bad_knee = human_topo.limb("leg_L").expect("leg_L").clone();
    bad_knee.bend_sign = -1;
    assert!(matches!(
        validate_limb_chain_spec(RigTopologyId::Humanoid, &bad_knee, &human),
        Err(SolverError::IllegalBendSign { expected: 1, actual: -1, .. })
    ));

    let mut bad_elbow = human_topo.limb("arm_R").expect("arm_R").clone();
    bad_elbow.bend_sign = 1;
    assert!(matches!(
        validate_limb_chain_spec(RigTopologyId::Humanoid, &bad_elbow, &human),
        Err(SolverError::IllegalBendSign { expected: -1, actual: 1, .. })
    ));

    let sheep = build_ruminant_rig(&bundle);
    let sheep_topo = bundle.topologies.get(RigTopologyId::Ruminant).expect("ruminant");
    let mut bad_fore = sheep_topo.limb("leg_FL").expect("leg_FL").clone();
    bad_fore.bend_sign = -1;
    assert!(matches!(
        validate_limb_chain_spec(RigTopologyId::Ruminant, &bad_fore, &sheep),
        Err(SolverError::IllegalBendSign { expected: 1, actual: -1, .. })
    ));

    let goose = build_avian_rig(&bundle);
    let goose_topo = bundle.topologies.get(RigTopologyId::Avian).expect("avian");
    let mut bad_avian = goose_topo.limb("leg_L").expect("leg_L").clone();
    bad_avian.bend_sign = 1;
    assert!(matches!(
        validate_limb_chain_spec(RigTopologyId::Avian, &bad_avian, &goose),
        Err(SolverError::IllegalBendSign { expected: -1, actual: 1, .. })
    ));

    // 6. Bind-pose structural errors: empty, duplicate, missing parent, cycle, multiple translators, non-unit quat, degenerate zero segment.
    assert!(matches!(
        RigBindPose::new("empty", RigTopologyId::Humanoid, Vec::new(), BTreeSet::new(), BTreeSet::new(), Vec::new()),
        Err(SolverError::InvalidBindPose { .. })
    ));

    assert!(matches!(
        RigBindPose::new(
            "dup",
            RigTopologyId::Humanoid,
            vec![
                BindBoneSpec::new("root", None::<&str>, [0.0, 0.0, 0.0]),
                BindBoneSpec::new("root", None::<&str>, [0.0, 0.0, 0.0]),
            ],
            BTreeSet::new(),
            BTreeSet::new(),
            Vec::new(),
        ),
        Err(SolverError::DuplicateBindBone { ref bone }) if bone == "root"
    ));

    assert!(matches!(
        RigBindPose::new(
            "missing_parent",
            RigTopologyId::Humanoid,
            vec![BindBoneSpec::new("pelvis", Some("ghost_root"), [0.0, 0.9, 0.0])],
            BTreeSet::new(),
            BTreeSet::new(),
            Vec::new(),
        ),
        Err(SolverError::MissingParentBone { ref parent, .. }) if parent == "ghost_root"
    ));

    assert!(matches!(
        RigBindPose::new(
            "cycle",
            RigTopologyId::Humanoid,
            vec![
                BindBoneSpec::new("a", Some("b"), [0.0, 0.1, 0.0]),
                BindBoneSpec::new("b", Some("a"), [0.0, 0.1, 0.0]),
            ],
            BTreeSet::new(),
            BTreeSet::new(),
            Vec::new(),
        ),
        Err(SolverError::SkeletonCycle { .. })
    ));

    assert!(matches!(
        RigBindPose::new(
            "multi_trans",
            RigTopologyId::Humanoid,
            vec![
                BindBoneSpec::new("root", None::<&str>, [0.0, 0.0, 0.0]).with_root_translator(true),
                BindBoneSpec::new("pelvis", Some("root"), [0.0, 0.9, 0.0]).with_root_translator(true),
            ],
            BTreeSet::new(),
            BTreeSet::new(),
            Vec::new(),
        ),
        Err(SolverError::MultipleRootTranslators { .. })
    ));

    assert!(matches!(
        RigBindPose::new(
            "bad_quat",
            RigTopologyId::Humanoid,
            vec![BindBoneSpec::new("root", None::<&str>, [0.0, 0.0, 0.0]).with_bind_rotation([0.0, 0.0, 0.0, 3.0])],
            BTreeSet::new(),
            BTreeSet::new(),
            Vec::new(),
        ),
        Err(SolverError::Contract(MotionV2Error::InvalidQuaternion { .. }))
    ));

    // Zero-length shin segment rejected as DegenerateLimbSegment.
    let mut zero_seg_bones = human.bones.clone();
    for b in &mut zero_seg_bones {
        if b.name == "shin.L" {
            b.pivot_local_m = [0.0, 0.0, 0.0];
        }
    }
    let zero_seg_rig = RigBindPose::new(
        "zero_seg",
        RigTopologyId::Humanoid,
        zero_seg_bones,
        human.bound_anchors.clone(),
        human.capabilities.clone(),
        Vec::new(),
    )
    .expect("construct zero_seg_rig");
    assert!(matches!(
        zero_seg_rig.validate_against_topology(human_topo),
        Err(SolverError::DegenerateLimbSegment { ref limb_id, .. }) if limb_id == "leg_L"
    ));

    // Broken parent-child limb chain rejected by validate_limb_chain_spec.
    let broken_chain = LimbChainSpec {
        id: "broken_leg".to_string(),
        role: LimbRole::HumanoidLeg,
        side: LimbSide::Left,
        bones: vec!["thigh.L".to_string(), "foot.L".to_string()],
        anatomical_joint: "knee".to_string(),
        bend_sign: 1,
        pole_local: [0.0, 0.0, 1.0],
        flexion_axis: [1.0, 0.0, 0.0],
        flexion_range_rad: [0.0, 2.3],
        reduced_chain_allowed: false,
        full_chain_roles: vec!["hip".to_string(), "knee".to_string(), "foot".to_string()],
        optional: false,
    };
    assert!(matches!(
        validate_limb_chain_spec(RigTopologyId::Humanoid, &broken_chain, &human),
        Err(SolverError::InvalidBindPose { .. })
    ));

    // Illegal contact surface_normal [0, 0, 0] and excessive feather_compression_m > 5 mm.
    let bad_normal = PoseEvaluationInput::new(9100).with_contact(
        ContactConstraintTarget::foot_ground("L", "leg_L", "foot.L", [-0.10, 0.0, 0.0])
            .with_surface_normal([0.0, 0.0, 0.0]),
    );
    assert!(matches!(
        evaluate_pose(&bundle, &human, &plan, &mut state, &bad_normal),
        Err(SolverError::IllegalJointAxis { .. })
    ));

    let bad_feather = PoseEvaluationInput::new(9110).with_contact(
        ContactConstraintTarget::belly_support("belly", "pelvis", [0.0, 0.0, 0.0], 0.0, 0.02),
    );
    assert!(matches!(
        evaluate_pose(&bundle, &human, &plan, &mut state, &bad_feather),
        Err(SolverError::InvalidInputValue { .. })
    ));
}

#[test]
fn right_handed_euler_quaternion_sign_law_and_json_roundtrip() {
    for &rx in &[-1.2_f32, -0.5, 0.0, 0.5, 1.2] {
        let q = quat_from_euler_xyz(rx, 0.0, 0.0);
        let rotated = quat_rotate_vec3(q, [0.0, -1.0, 0.0]);
        let expected = downward_segment_pitch_vec(rx);
        assert!(
            vec3_dist(rotated, expected) < 1e-5,
            "rx={rx}: rotated {:?} != expected {:?}",
            rotated,
            expected
        );
    }

    let sample_eulers = [
        [0.45_f32, -0.32, 0.21],
        [-0.85, 0.50, -0.40],
        [0.0, 0.75, -0.60],
    ];
    for [rx, ry, rz] in sample_eulers {
        let q = quat_from_euler_xyz(rx, ry, rz);
        let back = quat_to_euler_xyz(q);
        assert!((back[0] - rx).abs() < 1e-5);
        assert!((back[1] - ry).abs() < 1e-5);
        assert!((back[2] - rz).abs() < 1e-5);
    }

    // Verify alias resolution through JointAliasTable (e.g., `leg_L_lower` -> `shin.L` on Humanoid).
    let bundle = load_bundle();
    let human = build_humanoid_rig(&bundle);
    let plan = resolve_motion(
        &bundle,
        &human,
        &make_request(&human, "idle_alert", SurfaceSupportKind::Land),
    )
    .expect("plan");
    let mut state = MotionEvaluationState::default();
    let alias_input = PoseEvaluationInput::new(9500).with_layer(
        LayerPoseContribution::new("base_locomotion", 1.0)
            .with_bone_euler_xyz("leg_L_lower", 0.55, 0.0, 0.0),
    );
    let out = evaluate_pose(&bundle, &human, &plan, &mut state, &alias_input)
        .expect("topology-scoped alias leg_L_lower -> shin.L resolves cleanly");
    let shin_rx = quat_to_euler_xyz(out.frame.local_rotations[human.bone_index("shin.L").unwrap()])[0];
    assert!((shin_rx - 0.55).abs() < 1e-4);

    // JSON roundtrip of EvaluatedPoseFrame and camelCase field names.
    let json = serde_json::to_string(&out).expect("serialize EvaluatedPoseFrame");
    assert!(json.contains("\"romClampedJoints\""));
    assert!(json.contains("\"footResidualsM\""));
    assert!(json.contains("\"supportStatus\""));
    assert!(json.contains("\"rejectedReasons\""));
    assert!(json.contains("\"activeLayers\""));
    let decoded: seed_core::motion_v2::evaluator::EvaluatedPoseFrame =
        serde_json::from_str(&json).expect("deserialize EvaluatedPoseFrame");
    assert_eq!(decoded, out);

    // Suppress unused import warning on BTreeMap while verifying diagnostic map type.
    let _: &BTreeMap<String, f32> = &out.diagnostics.foot_residuals_m;
}

#[test]
fn non_limbed_and_invalid_layer_inputs_are_handled_cleanly() {
    let bundle = load_bundle();

    // 1. Serpentine limbless topology (`bendSign = 0`, zero leg chains) evaluates cleanly.
    let serp_topo = bundle
        .topologies
        .get(RigTopologyId::Serpentine)
        .expect("serpentine");
    let serp_bones = vec![
        BindBoneSpec::new("root", None::<&str>, [0.0, 0.0, 0.0]),
        BindBoneSpec::new("pelvis", Some("root"), [0.0, 0.06, 0.0]).with_root_translator(true),
        BindBoneSpec::new("spine", Some("pelvis"), [0.0, 0.0, 0.25]),
        BindBoneSpec::new("torso", Some("spine"), [0.0, 0.0, 0.25]),
        BindBoneSpec::new("neck", Some("torso"), [0.0, 0.02, 0.20]),
        BindBoneSpec::new("head", Some("neck"), [0.0, 0.0, 0.14]),
        BindBoneSpec::new("tail_0", Some("pelvis"), [0.0, 0.0, -0.25]),
        BindBoneSpec::new("tail_1", Some("tail_0"), [0.0, 0.0, -0.25]),
    ];
    let serp_rig = RigBindPose::new(
        "serpent_test_rig",
        RigTopologyId::Serpentine,
        serp_bones,
        serp_topo.support_anchors.iter().cloned().collect(),
        serp_topo.capabilities.iter().cloned().collect(),
        Vec::new(),
    )
    .expect("serpentine bind pose");
    let serp_plan = resolve_motion(
        &bundle,
        &serp_rig,
        &make_request(&serp_rig, "serpentine_slither", SurfaceSupportKind::Land),
    )
    .expect("serpentine slither plan");
    let mut serp_state = MotionEvaluationState::default();
    let serp_input = PoseEvaluationInput::new(9600).with_layer(
        LayerPoseContribution::new("base_locomotion", 1.0)
            .with_bone_euler_xyz("spine", 0.0, 0.35, 0.0)
            .with_bone_euler_xyz("tail_0", 0.0, -0.30, 0.0)
            .with_bone_euler_xyz("tail_1", 0.0, 0.25, 0.0),
    );
    let serp_out = evaluate_pose(&bundle, &serp_rig, &serp_plan, &mut serp_state, &serp_input)
        .expect("serpentine evaluation");
    assert_eq!(
        serp_out.diagnostics.support_status,
        SupportStatus::NoActiveContacts
    );
    assert!(!serp_out.diagnostics.inversion_detected);
    assert!(serp_out.frame.validate().is_ok());

    // 2. Non-unit quaternion inside a layer contribution MUST be rejected cleanly.
    let human = build_humanoid_rig(&bundle);
    let human_plan = resolve_motion(
        &bundle,
        &human,
        &make_request(&human, "idle_alert", SurfaceSupportKind::Land),
    )
    .expect("human plan");
    let mut h_state = MotionEvaluationState::default();
    let bad_quat_layer = PoseEvaluationInput::new(9700).with_layer(
        LayerPoseContribution::new("base_locomotion", 1.0)
            .with_bone_quat("spine", [0.0, 0.0, 0.0, 4.0]),
    );
    assert!(matches!(
        evaluate_pose(&bundle, &human, &human_plan, &mut h_state, &bad_quat_layer),
        Err(SolverError::Contract(MotionV2Error::InvalidQuaternion { ref bone, .. })) if bone == "spine"
    ));

    // 3. Out-of-range layer weight (> 1.0) and out-of-range crossfade alpha (> 1.0) MUST be rejected.
    let bad_weight = PoseEvaluationInput::new(9710)
        .with_layer(LayerPoseContribution::new("base_locomotion", 1.5));
    assert!(matches!(
        evaluate_pose(&bundle, &human, &human_plan, &mut h_state, &bad_weight),
        Err(SolverError::Contract(MotionV2Error::InvalidLayerWeight { .. }))
    ));

    let bad_alpha = PoseEvaluationInput::new(9720).with_crossfade(PostureCrossfadeInput {
        from: LayerPoseContribution::new("posture_rest", 1.0),
        to: LayerPoseContribution::new("posture_rest", 1.0),
        alpha: 1.25,
    });
    assert!(matches!(
        evaluate_pose(&bundle, &human, &human_plan, &mut h_state, &bad_alpha),
        Err(SolverError::InvalidInputValue { .. })
    ));

    // 4. Duplicate active layer ID in a single frame MUST be rejected cleanly.
    let dup_layer = PoseEvaluationInput::new(9730)
        .with_layer(LayerPoseContribution::new("base_locomotion", 0.5))
        .with_layer(LayerPoseContribution::new("base_locomotion", 0.5));
    assert!(matches!(
        evaluate_pose(&bundle, &human, &human_plan, &mut h_state, &dup_layer),
        Err(SolverError::Contract(MotionV2Error::DuplicateIdentifier { .. }))
    ));
    assert_eq!(h_state.commit_revision, 0);
}
