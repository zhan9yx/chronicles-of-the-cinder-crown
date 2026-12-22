//! Motion Runtime v2 cross-engine contract module (`WP-AC01`).
//!
//! Defines the single authoritative data contract shared by JS, Rust, and Godot:
//! - Right-handed local coordinate system (`+Y` up, `+Z` forward) and unified `bendSign` polarity.
//! - Canonical joint alias resolution and anti-collapse guards (`joint_aliases.json`).
//! - 10-stage unique pose commit pipeline and layer masks (`layer_masks.json`).
//! - Species-separated rest, quadruped gait, and weapon x physical/magic combat activity rules
//!   with explicit capability rejection (`activity_mapping.json`).
//!
//! Wave 2 motion solver submodules (`avian`, `combat`, `contacts`, `evaluator`, `gait`,
//! `layers`, `posture`, `solver`, `stride`) implement species rest postures, 4-hoof gaits,
//! humanoid combat sets, and the authoritative 10-stage pose solver.

pub mod avian;
pub mod combat;
pub mod contacts;
pub mod evaluator;
pub mod gait;
pub mod layers;
pub mod posture;
pub mod solver;
pub mod stride;
pub mod types;

pub use types::{
    ActionTimelineView, ActivityCapabilityRule, ActivityCategory, ActivityMappingCatalog,
    BendSignLaw, BodyPlan, CanonicalJointSpec, CapabilityRejectReason, CombatDeliveryKind,
    CombatMotionKey, ContactResult, CoordinateSystemSpec, DisallowedAnchorAlias, DominantHand,
    EquipmentView, ForbiddenCollapseRule, JointAliasTable, LayerBlendMode, LayerMaskCatalog,
    LayerMaskSpec, LayerStageGroup, LegacyActivityRoute, LimbChainSpec, LimbRole, LimbSide,
    MAX_CONTACT_RESIDUAL_M, MAX_CROSS_ENGINE_ANGLE_DIFF_DEG, MAX_REPEATED_EVAL_DRIFT_M,
    MAX_STANCE_SLIP_M, MOTION_V2_SCHEMA_VERSION, MotionContractBundle, MotionEvent,
    MotionPoseFrameV2, MotionRequestV2, MotionV2Error, MotionV2Units, PoseCommitStageId,
    PoseCommitStageSpec, PoseDiagnostics, QUAT_NORM_EPSILON, REQUIRED_CORE_LAYER_IDS,
    RestIntent, RigBindingSummary, RigTopologyCatalog, RigTopologyId, RigTopologySpec,
    SupportAnchorTarget, SupportContext, SurfaceSupportKind, WeaponGripMode,
    downward_segment_pitch_vec,
};

#[cfg(test)]
mod tests {
    use super::*;
    use crate::action_timeline::ActionPhase;
    use std::collections::BTreeSet;

    const TOPOLOGIES_JSON: &str =
        include_str!("../../../../data/motion_library/v2/rig_topologies.json");
    const ALIASES_JSON: &str =
        include_str!("../../../../data/motion_library/v2/joint_aliases.json");
    const LAYERS_JSON: &str = include_str!("../../../../data/motion_library/v2/layer_masks.json");
    const ACTIVITIES_JSON: &str =
        include_str!("../../../../data/motion_library/v2/activity_mapping.json");

    fn load_bundle() -> MotionContractBundle {
        match MotionContractBundle::from_json_strs(
            TOPOLOGIES_JSON,
            ALIASES_JSON,
            LAYERS_JSON,
            ACTIVITIES_JSON,
        ) {
            Ok(bundle) => bundle,
            Err(err) => panic!("failed to load canonical motion_v2 bundle: {err}"),
        }
    }

    fn rig_for(bundle: &MotionContractBundle, topology: RigTopologyId) -> RigBindingSummary {
        let spec = match bundle.topologies.get(topology) {
            Some(s) => s,
            None => panic!("missing topology {topology:?}"),
        };
        RigBindingSummary {
            rig_id: format!("test_rig_{}", topology.as_str()),
            topology,
            bound_bones: spec.required_bones.iter().cloned().collect(),
            bound_anchors: spec.support_anchors.iter().cloned().collect(),
            capabilities: spec.capabilities.iter().cloned().collect(),
        }
    }

    fn valid_timeline(skill: &str) -> ActionTimelineView {
        ActionTimelineView {
            action_id: 42,
            skill_id: skill.to_string(),
            phase: ActionPhase::Windup,
            start_ms: 1000,
            active_at_ms: 1250,
            recover_at_ms: 1450,
            end_ms: 1750,
            impact_at_ms: 1250,
            elapsed_ms: 50,
            is_projectile: false,
            cancelled: false,
        }
    }

    #[test]
    fn canonical_json_bundle_parses_and_validates_cleanly() {
        let bundle = load_bundle();
        assert_eq!(bundle.topologies.topologies.len(), 11);
        assert_eq!(bundle.layer_masks.pose_commit_order.len(), 10);
        assert!(bundle.layer_masks.forbid_post_constraint_bone_mutation);
        assert!(bundle.activity_mapping.forbid_display_name_routing);
    }

    #[test]
    fn right_handed_downward_pitch_and_bendsign_polarity_are_unified() {
        let bundle = load_bundle();
        let forward_swing = downward_segment_pitch_vec(-0.6);
        let backward_swing = downward_segment_pitch_vec(0.6);
        assert!(forward_swing[2] > 0.5, "rx < 0 must swing distal tip +Z");
        assert!(backward_swing[2] < -0.5, "rx > 0 must swing distal tip -Z");

        let avian = bundle.topologies.get(RigTopologyId::Avian);
        assert!(avian.is_some());
        if let Some(avian) = avian {
            assert_eq!(avian.limb("leg_L").map(|l| l.bend_sign), Some(-1));
            assert_eq!(avian.limb("leg_R").map(|l| l.bend_sign), Some(-1));
        }

        let humanoid = bundle.topologies.get(RigTopologyId::Humanoid);
        assert!(humanoid.is_some());
        if let Some(humanoid) = humanoid {
            assert_eq!(humanoid.limb("leg_L").map(|l| l.bend_sign), Some(1));
            assert_eq!(humanoid.limb("leg_R").map(|l| l.bend_sign), Some(1));
            assert_eq!(humanoid.limb("arm_L").map(|l| l.bend_sign), Some(-1));
            assert_eq!(humanoid.limb("arm_R").map(|l| l.bend_sign), Some(-1));
        }

        for quad in [
            RigTopologyId::Equine,
            RigTopologyId::Ruminant,
            RigTopologyId::CanidFelid,
            RigTopologyId::SwineBear,
        ] {
            let spec = bundle.topologies.get(quad);
            assert!(spec.is_some());
            if let Some(spec) = spec {
                assert_eq!(spec.limb("leg_FL").map(|l| l.bend_sign), Some(1));
                assert_eq!(spec.limb("leg_FR").map(|l| l.bend_sign), Some(1));
                assert_eq!(spec.limb("leg_BL").map(|l| l.bend_sign), Some(-1));
                assert_eq!(spec.limb("leg_BR").map(|l| l.bend_sign), Some(-1));
            }
        }
    }

    #[test]
    fn joint_alias_table_prevents_quadruped_collapse_and_saddle_seat_aliasing() {
        let bundle = load_bundle();
        assert_eq!(
            bundle
                .joint_aliases
                .resolve_joint("hoof_FL", RigTopologyId::Ruminant),
            Ok("foot_FL".to_string())
        );
        assert_eq!(
            bundle
                .joint_aliases
                .resolve_joint("hoof_BL", RigTopologyId::Ruminant),
            Ok("foot_BL".to_string())
        );
        assert_eq!(
            bundle
                .joint_aliases
                .resolve_joint("leg_L_lower", RigTopologyId::Humanoid),
            Ok("shin.L".to_string())
        );
        assert_eq!(
            bundle
                .joint_aliases
                .resolve_joint("leg_L_lower", RigTopologyId::Avian),
            Ok("leg_L_lower".to_string())
        );

        let collapse = bundle.joint_aliases.check_forbidden_collapse(
            "leg_FL_lower",
            "knee_L",
            RigTopologyId::Ruminant,
        );
        assert!(matches!(
            collapse,
            Err(MotionV2Error::ForbiddenAliasCollapse { .. })
        ));

        let saddle_as_seat = bundle.joint_aliases.resolve_anchor("saddle", Some("seat"));
        assert!(matches!(
            saddle_as_seat,
            Err(MotionV2Error::DisallowedAnchorAlias { .. })
        ));
    }

    #[test]
    fn layer_masks_reject_simultaneous_weapon_and_magic_upper_conflict() {
        let bundle = load_bundle();
        assert!(bundle
            .layer_masks
            .validate_active_layer_set(&[
                "base_locomotion",
                "upper_combat_weapon",
                "head_look_at",
                "additive_breath_recoil",
                "face_eye_expression",
            ])
            .is_ok());

        let conflict = bundle
            .layer_masks
            .validate_active_layer_set(&["upper_combat_weapon", "upper_combat_magic"]);
        assert!(matches!(
            conflict,
            Err(MotionV2Error::LayerPriorityConflict { priority: 40, .. })
        ));
    }

    #[test]
    fn legacy_sleep_and_gallop_route_cleanly_per_clade_topology() {
        let bundle = load_bundle();
        assert_eq!(
            bundle
                .activity_mapping
                .resolve_for_topology("sleep", RigTopologyId::Avian)
                .map(|r| r.activity_id.as_str()),
            Some("avian_tucked_rest")
        );
        assert_eq!(
            bundle
                .activity_mapping
                .resolve_for_topology("sleep", RigTopologyId::Equine)
                .map(|r| r.activity_id.as_str()),
            Some("equine_standing_rest")
        );
        assert_eq!(
            bundle
                .activity_mapping
                .resolve_for_topology("sleep", RigTopologyId::Ruminant)
                .map(|r| r.activity_id.as_str()),
            Some("ruminant_sternal_rest")
        );
        assert_eq!(
            bundle
                .activity_mapping
                .resolve_for_topology("sleep", RigTopologyId::CanidFelid)
                .map(|r| r.activity_id.as_str()),
            Some("canid_curled_rest")
        );
        assert_eq!(
            bundle
                .activity_mapping
                .resolve_for_topology("gallop_bound", RigTopologyId::Ruminant)
                .map(|r| r.activity_id.as_str()),
            Some("quadruped_gallop_transverse")
        );
        assert_eq!(
            bundle
                .activity_mapping
                .resolve_for_topology("gallop_bound", RigTopologyId::CanidFelid)
                .map(|r| r.activity_id.as_str()),
            Some("quadruped_gallop_rotary")
        );
    }

    #[test]
    fn capability_checks_reject_broken_limb_silenced_missing_weapon_and_wrong_clade() {
        let bundle = load_bundle();

        // 1. Humanoid 2H cleave rejected when off-hand arm is broken.
        let human_rig = rig_for(&bundle, RigTopologyId::Humanoid);
        let broken_arm_req = MotionRequestV2 {
            actor_id: "hero_01".to_string(),
            rig_id: human_rig.rig_id.clone(),
            profile_id: "race_morningstar_human".to_string(),
            topology: RigTopologyId::Humanoid,
            activity: "2h_cleave".to_string(),
            sim_ms: 1050,
            travel_mm: 0,
            speed_mm_s: 0,
            equipment: EquipmentView {
                weapon_class: Some("greatsword".to_string()),
                offhand_class: None,
                grip: WeaponGripMode::TwoHand,
                dominant_hand: DominantHand::R,
                has_shield: false,
                arm_l_intact: false,
                arm_r_intact: true,
                can_cast_magic: true,
                silenced: false,
            },
            environment: SupportContext::default(),
            action: Some(valid_timeline("sword_heavy_cleave")),
            variant_seed: 7,
        };
        assert!(matches!(
            bundle.check_activity_capability(&broken_arm_req, &human_rig),
            Err(MotionV2Error::CapabilityRejected {
                reason: CapabilityRejectReason::BrokenOrMissingLimb { .. },
                ..
            })
        ));

        // 2. Magic staff channel rejected when silenced.
        let silenced_req = MotionRequestV2 {
            activity: "magic_staff_channel".to_string(),
            equipment: EquipmentView {
                weapon_class: Some("water_staff".to_string()),
                grip: WeaponGripMode::TwoHand,
                can_cast_magic: true,
                silenced: true,
                ..EquipmentView::default()
            },
            action: Some(valid_timeline("staff_projectile")),
            ..broken_arm_req.clone()
        };
        assert!(matches!(
            bundle.check_activity_capability(&silenced_req, &human_rig),
            Err(MotionV2Error::CapabilityRejected {
                reason: CapabilityRejectReason::Silenced,
                ..
            })
        ));

        // 3. Magic staff channel succeeds when casting is allowed and staff is equipped.
        let valid_cast_req = MotionRequestV2 {
            equipment: EquipmentView {
                silenced: false,
                ..silenced_req.equipment.clone()
            },
            ..silenced_req.clone()
        };
        assert!(bundle
            .check_activity_capability(&valid_cast_req, &human_rig)
            .is_ok());

        // 4. 1H sword rejected when unarmed, with approved fallback to unarmed.
        let missing_sword_req = MotionRequestV2 {
            activity: "1h_sword".to_string(),
            equipment: EquipmentView::default(),
            action: Some(valid_timeline("sword_light_slash")),
            ..broken_arm_req.clone()
        };
        assert!(matches!(
            bundle.check_activity_capability(&missing_sword_req, &human_rig),
            Err(MotionV2Error::CapabilityRejected {
                reason: CapabilityRejectReason::MissingWeapon { .. },
                approved_fallback: Some(ref fb),
                ..
            }) if fb == "unarmed"
        ));

        // 5. Avian goose rejected from humanoid_seated_rest (never falls back to chair sit!).
        let avian_rig = rig_for(&bundle, RigTopologyId::Avian);
        let avian_chair_req = MotionRequestV2 {
            actor_id: "goose_01".to_string(),
            rig_id: avian_rig.rig_id.clone(),
            profile_id: "c10_amb_riverbend_white_goose".to_string(),
            topology: RigTopologyId::Avian,
            activity: "humanoid_seated_rest".to_string(),
            sim_ms: 500,
            travel_mm: 0,
            speed_mm_s: 0,
            equipment: EquipmentView::default(),
            environment: SupportContext::default(),
            action: None,
            variant_seed: 1,
        };
        assert!(matches!(
            bundle.check_activity_capability(&avian_chair_req, &avian_rig),
            Err(MotionV2Error::CapabilityRejected {
                reason: CapabilityRejectReason::TopologyExplicitlyForbidden,
                ..
            })
        ));

        // 6. Equine deep sleep rejected when alerted, with approved fallback to equine_standing_rest.
        let equine_rig = rig_for(&bundle, RigTopologyId::Equine);
        let alerted_horse = MotionRequestV2 {
            actor_id: "horse_01".to_string(),
            rig_id: equine_rig.rig_id.clone(),
            profile_id: "fam_horse_domestic".to_string(),
            topology: RigTopologyId::Equine,
            activity: "equine_deep_sleep".to_string(),
            sim_ms: 900,
            travel_mm: 0,
            speed_mm_s: 0,
            equipment: EquipmentView::default(),
            environment: SupportContext {
                alerted: true,
                ..SupportContext::default()
            },
            action: None,
            variant_seed: 2,
        };
        assert!(matches!(
            bundle.check_activity_capability(&alerted_horse, &equine_rig),
            Err(MotionV2Error::CapabilityRejected {
                reason: CapabilityRejectReason::AlertStateBlocksDeepSleep,
                approved_fallback: Some(ref fb),
                ..
            }) if fb == "equine_standing_rest"
        ));

        // 7. Humanoid seated rest rejected when `seat` anchor is absent.
        let mut human_no_seat = human_rig;
        human_no_seat.bound_anchors = BTreeSet::new();
        let no_seat_req = MotionRequestV2 {
            activity: "humanoid_seated_rest".to_string(),
            action: None,
            ..broken_arm_req
        };
        assert!(matches!(
            bundle.check_activity_capability(&no_seat_req, &human_no_seat),
            Err(MotionV2Error::CapabilityRejected {
                reason: CapabilityRejectReason::MissingRequiredAnchor { ref anchor },
                ..
            }) if anchor == "seat"
        ));
    }

    #[test]
    fn request_and_pose_frame_serde_camelcase_roundtrip_and_validation() {
        let req = MotionRequestV2 {
            actor_id: "sheep_01".to_string(),
            rig_id: "c4_wildlife_sheep".to_string(),
            profile_id: "ruminant_sheep".to_string(),
            topology: RigTopologyId::Ruminant,
            activity: "quadruped_gallop_transverse".to_string(),
            sim_ms: 2400,
            travel_mm: 6420,
            speed_mm_s: 4800,
            equipment: EquipmentView::default(),
            environment: SupportContext::default(),
            action: None,
            variant_seed: 99,
        };
        assert!(req.validate().is_ok());
        let json = match serde_json::to_string(&req) {
            Ok(s) => s,
            Err(err) => panic!("serialize request failed: {err}"),
        };
        assert!(json.contains("\"actorId\""));
        assert!(json.contains("\"travelMm\""));
        assert!(json.contains("\"speedMmS\""));
        let decoded: MotionRequestV2 = match serde_json::from_str(&json) {
            Ok(v) => v,
            Err(err) => panic!("deserialize request failed: {err}"),
        };
        assert_eq!(decoded, req);

        let frame = MotionPoseFrameV2 {
            schema_version: MOTION_V2_SCHEMA_VERSION,
            sim_ms: 2400,
            root_delta_m: [0.0, 0.04, 0.0],
            bone_names: vec!["pelvis".to_string(), "leg_FL_lower".to_string()],
            local_rotations: vec![[0.0, 0.0, 0.0, 1.0], [0.258819, 0.0, 0.0, 0.9659258]],
            contacts: vec![ContactResult {
                contact_id: "FL".to_string(),
                bone_name: "foot_FL".to_string(),
                grounded: true,
                weight: 1.0,
                target_world_m: [-0.2, 0.0, 0.35],
                solved_world_m: [-0.2, 0.0004, 0.35],
                residual_m: 0.0004,
                slip_m: 0.0002,
            }],
            events: vec![MotionEvent {
                kind: "footfall".to_string(),
                sim_ms: 2400,
                channel: "FL".to_string(),
                payload: Some("hoof_grass".to_string()),
            }],
            diagnostics: PoseDiagnostics {
                resolved_activity: "quadruped_gallop_transverse".to_string(),
                resolved_topology: RigTopologyId::Ruminant,
                active_layers: vec!["base_locomotion".to_string()],
                rom_clamped_bones: Vec::new(),
                max_contact_residual_m: 0.0004,
                inversion_detected: false,
                fk_revalidated: true,
                commit_order_verified: true,
            },
        };
        assert!(frame.validate().is_ok());
        let frame_json = match serde_json::to_string(&frame) {
            Ok(s) => s,
            Err(err) => panic!("serialize pose frame failed: {err}"),
        };
        assert!(frame_json.contains("\"rootDeltaM\""));
        assert!(frame_json.contains("\"localRotations\""));
        assert!(frame_json.contains("\"fkRevalidated\""));
        let decoded_frame: MotionPoseFrameV2 = match serde_json::from_str(&frame_json) {
            Ok(v) => v,
            Err(err) => panic!("deserialize pose frame failed: {err}"),
        };
        assert_eq!(decoded_frame, frame);

        // Non-unit quaternion must fail validation.
        let mut bad_frame = frame;
        bad_frame.local_rotations[0] = [0.0, 0.0, 0.0, 2.0];
        assert!(matches!(
            bad_frame.validate(),
            Err(MotionV2Error::InvalidQuaternion { .. })
        ));
    }
}
