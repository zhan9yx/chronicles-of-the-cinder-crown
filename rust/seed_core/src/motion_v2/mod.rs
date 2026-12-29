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

pub use evaluator::{
    CreatureSignatureClade, CreatureSignaturePoseSample, ExtendedCreaturePoseSample,
    SmoothFleeClade, SpeciesPoseSample, SpeciesSkillKind, evaluate_creature_signature_pose,
    evaluate_extended_creature_pose, evaluate_extended_creature_pose_by_name,
    evaluate_smooth_flee_pose, evaluate_species_authentic_pose,
    evaluate_species_authentic_pose_by_name, evaluate_species_skill_pose, sample_skill_vfx_event,
};
pub use types::{
    ARCHETYPE_ACTION_CATALOG, ActionTimelineView, ActivityCapabilityRule, ActivityCategory,
    ActivityMappingCatalog, ArchetypeActionCatalogEntry, BOTW_CAMP_CLIPS, BendSignLaw, BodyPlan,
    BotwCampClipId, CanonicalJointSpec, CapabilityRejectReason, CombatDeliveryKind,
    CombatMotionKey, ContactResult, CoordinateSystemSpec, CreatureArchetypeKey,
    DisallowedAnchorAlias, DominantHand, EXPANSION_SPECIES_CLIPS, EquipmentView,
    ExpansionSpeciesClipId, ExtendedCreatureClipGroup, ExtendedCreatureClipId,
    ExtendedCreatureClipSpec, ForbiddenCollapseRule, JointAliasTable, LayerBlendMode,
    LayerMaskCatalog, LayerMaskSpec, LayerStageGroup, LegacyActivityRoute, LimbChainSpec,
    LimbRole, LimbSide, MAX_CONTACT_RESIDUAL_M, MAX_CROSS_ENGINE_ANGLE_DIFF_DEG,
    MAX_REPEATED_EVAL_DRIFT_M, MAX_STANCE_SLIP_M, MOTION_V2_SCHEMA_VERSION, MotionContractBundle,
    MotionEvent, MotionPoseFrameV2, MotionRequestV2, MotionV2Error, MotionV2Units,
    PoseCommitStageId, PoseCommitStageSpec, PoseDiagnostics, QUAT_NORM_EPSILON,
    REQUIRED_CORE_LAYER_IDS, RestIntent, RigBindingSummary, RigTopologyCatalog, RigTopologyId,
    RigTopologySpec, SPECIES_AUTHENTIC_CLIPS, SpeciesActionClipRule, SpeciesAuthenticClipId,
    SpeciesAuthenticClipSpec, SpeciesPoseResolution, SupportAnchorTarget, SupportContext,
    SurfaceSupportKind, WeaponGripMode, archetype_action_catalog,
    archetype_action_catalog_by_str, downward_segment_pitch_vec, extended_clip_spec,
    lookup_extended_clip_spec, lookup_species_clip_spec, resolve_extended_action_pose,
    resolve_species_action_pose, species_clip_spec,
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

    #[test]
    fn species_authentic_17_clips_and_8_archetype_catalog_match_3engine_parity() {
        assert_eq!(SpeciesAuthenticClipId::ALL.len(), 17);
        assert_eq!(SPECIES_AUTHENTIC_CLIPS.len(), 17);
        assert_eq!(CreatureArchetypeKey::ALL.len(), 8);
        assert_eq!(ARCHETYPE_ACTION_CATALOG.len(), 8);

        for arch in CreatureArchetypeKey::ALL {
            let entry = archetype_action_catalog(arch);
            assert_eq!(entry.archetype, arch);
            assert!(!entry.locomotion.is_empty());
            assert!(!entry.combat.is_empty());
            assert!(!entry.habit_forage.is_empty());
            assert!(!entry.social_alert.is_empty());
            assert!(!entry.species_signature.is_empty());
        }
        assert_eq!(
            archetype_action_catalog_by_str("slime_elemental").archetype,
            CreatureArchetypeKey::Gel
        );
        assert_eq!(
            archetype_action_catalog_by_str("avian").archetype,
            CreatureArchetypeKey::AvianWinged
        );
        assert_eq!(
            archetype_action_catalog_by_str("arachnid").archetype,
            CreatureArchetypeKey::CrustaceanArachnid
        );

        let sample_times = [0.0_f32, 0.25, 0.5, 0.75];
        for spec in &SPECIES_AUTHENTIC_CLIPS {
            assert_eq!(SpeciesAuthenticClipId::from_str_id(spec.key), Some(spec.id));
            assert!(spec.duration_sec > 0.5 && spec.duration_sec <= 2.5);
            let target_arch = spec.archetypes[0];
            let mut samples = Vec::with_capacity(sample_times.len());
            let mut max_delta = 0.0_f32;
            for &t in &sample_times {
                let pose = evaluate_species_authentic_pose(spec.id, t, target_arch, 1.4, 1.2);
                assert!(pose.finite, "{}@{} produced non-finite pose", spec.key, t);
                assert!(pose.elbow_l_rx_rad <= 0.0 && pose.elbow_r_rx_rad <= 0.0);
                assert!(pose.leg_lower_flex_rad >= 0.0);
                assert!(pose.jaw_open_rad >= 0.0 && pose.jaw_open_rad <= 0.72 + 1e-4);
                assert!(pose.pelvis_offset_m[1] >= -0.14 * 1.4 - 1e-4);
                for sc in pose.gel_scale {
                    assert!(sc >= 0.65 && sc <= 1.48);
                }
                max_delta = max_delta.max(pose.delta_magnitude());
                samples.push(pose);
            }
            assert!(
                max_delta >= 0.20,
                "{} delta magnitude {} too small",
                spec.key,
                max_delta
            );
            let mut max_step = 0.0_f32;
            for i in 0..samples.len() {
                for j in (i + 1)..samples.len() {
                    max_step = max_step.max(samples[i].distance_to(&samples[j]));
                }
            }
            assert!(
                max_step >= 0.12,
                "{} stayed static across sample timestamps (max_step={})",
                spec.key,
                max_step
            );
        }

        // Signature biomechanical cues match JS & Godot
        let bear = evaluate_species_authentic_pose(
            SpeciesAuthenticClipId::BearRearRoar,
            0.5,
            CreatureArchetypeKey::Quadruped,
            1.3,
            2.1,
        );
        assert!(bear.pelvis_euler_rad[0] < -0.35 && bear.jaw_open_rad > 0.35);

        let slime_stretch = evaluate_species_authentic_pose(
            SpeciesAuthenticClipId::SlimeSplitPulse,
            0.35,
            CreatureArchetypeKey::Gel,
            0.65,
            0.69,
        );
        let slime_pinch = evaluate_species_authentic_pose(
            SpeciesAuthenticClipId::SlimeSplitPulse,
            0.72,
            CreatureArchetypeKey::Gel,
            0.65,
            0.69,
        );
        assert!(slime_stretch.gel_scale[0] > 1.15);
        assert!(slime_pinch.gel_scale[0] < 0.96 && slime_pinch.gel_scale[1] > 1.12);

        let ogre_lift = evaluate_species_authentic_pose(
            SpeciesAuthenticClipId::BoulderHeave,
            0.70,
            CreatureArchetypeKey::Biped,
            2.58,
            0.93,
        );
        assert!(ogre_lift.arm_l_upper_rx_rad < -1.0 && ogre_lift.arm_r_upper_rx_rad < -1.0);

        let strict_fallback = resolve_species_action_pose("bat_swoop_dive", "quadruped", true);
        assert!(strict_fallback.ok);
        assert!(!strict_fallback.compatible);
        assert!(strict_fallback.used_fallback);
        assert_eq!(strict_fallback.resolved_clip, "fly_flap");
    }

    #[test]
    fn unified_39_creature_clips_and_activity_mapping_v2_schema_enforce_strict_biomechanics() {
        let bundle = load_bundle();
        assert_eq!(bundle.activity_mapping.activities.len(), 40);
        assert_eq!(bundle.activity_mapping.species_action_clips.len(), 39);
        assert_eq!(BotwCampClipId::ALL.len(), 10);
        assert_eq!(BOTW_CAMP_CLIPS.len(), 10);
        assert_eq!(ExpansionSpeciesClipId::ALL.len(), 12);
        assert_eq!(EXPANSION_SPECIES_CLIPS.len(), 12);
        assert_eq!(ExtendedCreatureClipId::ALL.len(), 39);

        let biped_cat = archetype_action_catalog(CreatureArchetypeKey::Biped);
        assert_eq!(biped_cat.camp_life.len(), 10);
        assert!(biped_cat.species_signature.contains(&"dragonkin_flame_roar"));
        assert!(biped_cat.species_signature.contains(&"treant_root_slam"));
        assert!(biped_cat.species_signature.contains(&"vampire_cape_stalk"));

        let sample_times = [0.0_f32, 0.25, 0.5, 0.75];
        for clip in ExtendedCreatureClipId::ALL {
            let spec = extended_clip_spec(clip);
            assert_eq!(ExtendedCreatureClipId::from_str_id(spec.key), Some(clip));
            let json_rule = bundle.activity_mapping.get_species_action_clip(spec.key);
            assert!(
                json_rule.is_some(),
                "activity_mapping.json missing speciesActionClip '{}'",
                spec.key
            );
            if let Some(rule) = json_rule {
                assert_eq!(rule.group, spec.group.as_str());
                assert_eq!(rule.fallback, spec.fallback);
                assert_eq!(rule.is_loop, spec.is_loop);
                assert_eq!(rule.uses_gel_deform, spec.uses_gel_deform);
                assert!(!rule.allowed_topologies.is_empty());
            }

            let target_arch = spec.archetypes[0];
            let mut samples = Vec::with_capacity(sample_times.len());
            let mut max_delta = 0.0_f32;
            for &t in &sample_times {
                let pose = evaluate_extended_creature_pose(clip, t, target_arch, 1.8, 1.2);
                assert!(pose.finite, "{}@{} produced non-finite pose", spec.key, t);
                assert!(
                    pose.elbow_l_rx_rad <= 0.0 && pose.elbow_r_rx_rad <= 0.0,
                    "{}@{} backward elbow",
                    spec.key,
                    t
                );
                assert!(pose.leg_lower_flex_rad >= 0.0);
                assert!(pose.jaw_open_rad >= 0.0 && pose.jaw_open_rad <= 0.72 + 1e-4);
                assert!(pose.pelvis_offset_m[1] >= -0.14 * 1.8 - 1e-4);
                for sc in pose.gel_scale {
                    assert!(sc >= 0.65 && sc <= 1.48);
                }
                max_delta = max_delta.max(pose.delta_magnitude());
                samples.push(pose);
            }
            assert!(
                max_delta >= 0.20,
                "{} delta magnitude {} too small",
                spec.key,
                max_delta
            );
            let mut max_step = 0.0_f32;
            for i in 0..samples.len() {
                for j in (i + 1)..samples.len() {
                    max_step = max_step.max(samples[i].distance_to(&samples[j]));
                }
            }
            assert!(
                max_step >= 0.12,
                "{} stayed static across sample timestamps (max_step={})",
                spec.key,
                max_step
            );
        }

        // Signature biomechanical cues for Wave 11 expansion clips & BotW camp clips
        let dragon_roar = evaluate_extended_creature_pose(
            ExtendedCreatureClipId::Expansion(ExpansionSpeciesClipId::DragonkinFlameRoar),
            0.78,
            CreatureArchetypeKey::Biped,
            2.4,
            1.2,
        );
        assert!(dragon_roar.jaw_open_rad > 0.45 && dragon_roar.wing_unfold > 0.50);

        let treant_heave = evaluate_extended_creature_pose(
            ExtendedCreatureClipId::Expansion(ExpansionSpeciesClipId::TreantRootSlam),
            0.25,
            CreatureArchetypeKey::Biped,
            2.5,
            1.1,
        );
        let treant_slam = evaluate_extended_creature_pose(
            ExtendedCreatureClipId::Expansion(ExpansionSpeciesClipId::TreantRootSlam),
            0.85,
            CreatureArchetypeKey::Biped,
            2.5,
            1.1,
        );
        assert!(treant_heave.arm_l_upper_rx_rad < -1.0 && treant_slam.torso_euler_rad[0] > 0.20);

        let ghost_wail = evaluate_extended_creature_pose(
            ExtendedCreatureClipId::Expansion(ExpansionSpeciesClipId::GhostPhaseWail),
            0.45,
            CreatureArchetypeKey::FloatingEthereal,
            1.8,
            0.9,
        );
        assert!(ghost_wail.gel_scale[1] > 1.12 && ghost_wail.jaw_open_rad > 0.30);

        let strict_camp_on_quad = resolve_extended_action_pose("roast_food", "quadruped", true);
        assert!(strict_camp_on_quad.ok);
        assert!(!strict_camp_on_quad.compatible);
        assert!(strict_camp_on_quad.used_fallback);
        assert_eq!(strict_camp_on_quad.resolved_clip, "graze");

        let strict_exp_on_quad = resolve_extended_action_pose("dryad_vine_bloom", "quadruped", true);
        assert!(strict_exp_on_quad.ok);
        assert!(!strict_exp_on_quad.compatible);
        assert!(strict_exp_on_quad.used_fallback);
        assert_eq!(strict_exp_on_quad.resolved_clip, "special");
    }

    #[test]
    fn frog_vocal_sac_croak_and_tongue_lash_have_zero_torso_bloat_and_authentic_timing() {
        // Idle breathing: subtle vocal-sac pulse, tongue strictly 0, zero torso scale change
        let idle = evaluate_creature_signature_pose("idle", "pond_green_frog", 0.25, 0.14, 0.18);
        assert!(idle.finite);
        assert!(idle.throat_sac_scale >= 0.05 && idle.throat_sac_scale <= 0.15);
        assert_eq!(idle.tongue_extend, 0.0);
        assert_eq!(idle.jaw_open_rad, 0.0);
        assert_eq!(idle.gel_scale, [1.0, 1.0, 1.0]);

        // Vocal-sac croak peak (u = 0.5 on 1.2s dur -> t = 0.6s)
        let croak = evaluate_creature_signature_pose("throat_sac_croak", "pond_green_frog", 0.60, 0.14, 0.18);
        assert!(croak.finite);
        assert!(croak.throat_sac_scale >= 0.55 && croak.throat_sac_scale <= 0.65);
        assert_eq!(croak.jaw_open_rad, 0.0);
        assert_eq!(croak.tongue_extend, 0.0);
        assert!(croak.torso_euler_rad[0] < -0.10);
        assert!(croak.head_euler_rad[0] < -0.14);
        assert_eq!(croak.gel_scale, [1.0, 1.0, 1.0]);

        // Tongue-lash 5-stage curve (dur = 0.90s)
        let aim = evaluate_creature_signature_pose("tongue_lash", "pond_green_frog", 0.08 * 0.90, 0.14, 0.18);
        assert_eq!(aim.tongue_extend, 0.0);
        assert!(aim.jaw_open_rad > 0.02 && aim.jaw_open_rad < 0.30);

        let peak = evaluate_creature_signature_pose("tongue_lash", "pond_green_frog", 0.44 * 0.90, 0.14, 0.18);
        assert!(peak.jaw_open_rad >= 0.68 && peak.jaw_open_rad <= 0.80);
        assert!(peak.tongue_extend >= 0.94 && peak.tongue_extend <= 1.0);
        assert_eq!(peak.gel_scale, [1.0, 1.0, 1.0]);

        // Retraction completes BEFORE jaw closes (u = 0.72)
        let retract = evaluate_creature_signature_pose("tongue_lash", "pond_green_frog", 0.72 * 0.90, 0.14, 0.18);
        assert!(retract.tongue_extend <= 0.001, "tongue must retract before jaw closes");
        assert!(retract.jaw_open_rad > 0.15, "jaw must still be closing after tongue retracts");

        // Swallow pulse at settle (u = 0.89)
        let swallow = evaluate_creature_signature_pose("tongue_lash", "pond_green_frog", 0.89 * 0.90, 0.14, 0.18);
        assert_eq!(swallow.tongue_extend, 0.0);
        assert!(swallow.throat_sac_scale >= 0.18 && swallow.throat_sac_scale <= 0.25);
        assert_eq!(swallow.gel_scale, [1.0, 1.0, 1.0]);
    }

    #[test]
    fn bear_rear_up_lunge_swipe_and_all_clade_signature_attacks_are_distinct_and_safe() {
        // Bear rear-up peak (u = 0.32 on 1.45s dur)
        let rear = evaluate_creature_signature_pose("bear_maul", "mountain_brown_bear", 0.32 * 1.45, 1.55, 2.35);
        let combined_pitch = rear.pelvis_euler_rad[0] + rear.torso_euler_rad[0];
        assert!(combined_pitch <= -0.85, "bear rear-up combined pitch={combined_pitch}");
        assert!(rear.jaw_open_rad >= 0.55);
        assert!(rear.arm_l_upper_rx_rad <= -1.0 && rear.arm_r_upper_rx_rad <= -1.0);
        assert_eq!(rear.gel_scale, [1.0, 1.0, 1.0]);

        // Bear forward lunge + sweeping claw twist (u = 0.50)
        let lunge_r = evaluate_creature_signature_pose("attack_claw_r", "mountain_brown_bear", 0.50 * 1.45, 1.55, 2.35);
        let lunge_l = evaluate_creature_signature_pose("attack_claw_l", "mountain_brown_bear", 0.50 * 1.45, 1.55, 2.35);
        assert!(lunge_r.pelvis_offset_m[2] > 0.15);
        assert!(lunge_r.torso_euler_rad[1] * lunge_l.torso_euler_rad[1] < 0.0, "left/right claw must alternate yaw");

        // All clades produce finite poses and zero non-slime torso scale distortion
        let families = [
            ("pond_green_frog", false),
            ("mountain_brown_bear", false),
            ("snow_leopard", false),
            ("grey_wolf", false),
            ("spotted_deer", false),
            ("bighorn_ram", false),
            ("wild_boar", false),
            ("domestic_horse", false),
            ("marsh_viper_serpent", false),
            ("crimson_dragon", false),
            ("cave_spider", false),
            ("dune_scorpion", false),
            ("reef_crab", false),
            ("iron_beetle", false),
            ("golden_gryphon", false),
            ("ancient_treant", false),
            ("emerald_slime", true),
        ];
        for (fam, is_slime) in families {
            let p_wind = evaluate_creature_signature_pose("attack", fam, 0.25, 1.2, 1.4);
            let p_strike = evaluate_creature_signature_pose("attack", fam, 0.58, 1.2, 1.4);
            assert!(p_wind.finite && p_strike.finite, "non-finite pose for {fam}");
            if !is_slime {
                assert_eq!(p_wind.gel_scale, [1.0, 1.0, 1.0], "non-slime {fam} distorted gel_scale");
                assert_eq!(p_strike.gel_scale, [1.0, 1.0, 1.0], "non-slime {fam} distorted gel_scale");
            }
        }
    }

    #[test]
    fn all_10_smooth_flee_clades_pass_strict_anti_glitch_bounds() {
        let dt = 1.0_f32 / 60.0;
        let steps = 150; // 2.5 seconds at 60 FPS
        for clade in SmoothFleeClade::ALL {
            assert!(clade.max_freq_hz() <= 2.4, "{} exceeds 2.4 Hz", clade.as_str());
            let mut prev: Option<CreatureSignaturePoseSample> = None;
            let mut min_roll = f32::INFINITY;
            let mut max_roll = f32::NEG_INFINITY;
            let mut min_yaw = f32::INFINITY;
            let mut max_yaw = f32::NEG_INFINITY;
            let mut max_torso_vel = 0.0_f32;
            let mut max_head_vel = 0.0_f32;
            let mut max_limb_vel = 0.0_f32;

            for i in 0..steps {
                let t = i as f32 * dt;
                let s = evaluate_smooth_flee_pose(clade, t, 1.1, 1.3);
                assert!(s.finite, "{} flee non-finite at t={t}", clade.as_str());
                assert_eq!(s.tongue_extend, 0.0);
                assert_eq!(s.throat_sac_scale, 0.0);
                if clade != SmoothFleeClade::Slime {
                    assert_eq!(s.gel_scale, [1.0, 1.0, 1.0], "non-slime {} distorted scale", clade.as_str());
                }
                let roll = s.pelvis_euler_rad[2] + s.torso_euler_rad[2];
                let yaw = s.pelvis_euler_rad[1] + s.torso_euler_rad[1];
                min_roll = min_roll.min(roll);
                max_roll = max_roll.max(roll);
                min_yaw = min_yaw.min(yaw);
                max_yaw = max_yaw.max(yaw);

                if let Some(ref p) = prev {
                    let tv = ((s.torso_euler_rad[0] - p.torso_euler_rad[0]).powi(2)
                        + (s.torso_euler_rad[1] - p.torso_euler_rad[1]).powi(2)
                        + (s.torso_euler_rad[2] - p.torso_euler_rad[2]).powi(2))
                    .sqrt()
                        / dt;
                    let hv = ((s.head_euler_rad[0] - p.head_euler_rad[0]).powi(2)
                        + (s.head_euler_rad[1] - p.head_euler_rad[1]).powi(2)
                        + (s.head_euler_rad[2] - p.head_euler_rad[2]).powi(2))
                    .sqrt()
                        / dt;
                    let lv = (s.limb_stride_rad - p.limb_stride_rad).abs() / dt;
                    max_torso_vel = max_torso_vel.max(tv);
                    max_head_vel = max_head_vel.max(hv);
                    max_limb_vel = max_limb_vel.max(lv);
                }
                prev = Some(s);
            }
            assert!(max_roll - min_roll <= 0.30, "{} roll p2p={}", clade.as_str(), max_roll - min_roll);
            assert!(max_yaw - min_yaw <= 0.40, "{} yaw p2p={}", clade.as_str(), max_yaw - min_yaw);
            assert!(max_torso_vel <= 14.0, "{} torso_vel={}", clade.as_str(), max_torso_vel);
            assert!(max_head_vel <= 14.0, "{} head_vel={}", clade.as_str(), max_head_vel);
            assert!(max_limb_vel <= 22.0, "{} limb_vel={}", clade.as_str(), max_limb_vel);
        }
    }

    #[test]
    fn all_14_species_skills_emit_authentic_poses_vfx_hooks_and_zero_non_slime_bloat() {
        assert_eq!(SpeciesSkillKind::ALL.len(), 14);
        let clade_for = |skill: SpeciesSkillKind| -> CreatureSignatureClade {
            match skill {
                SpeciesSkillKind::VenomSting => CreatureSignatureClade::Scorpion,
                SpeciesSkillKind::VenomSpit => CreatureSignatureClade::Amphibian,
                SpeciesSkillKind::PoisonSpray => CreatureSignatureClade::Amphibian,
                SpeciesSkillKind::SilkShoot | SpeciesSkillKind::WebWeave => CreatureSignatureClade::Spider,
                SpeciesSkillKind::SniffTreasure | SpeciesSkillKind::CirclePlay | SpeciesSkillKind::PackHowl => {
                    CreatureSignatureClade::Canine
                }
                SpeciesSkillKind::StalkChase | SpeciesSkillKind::GroomStretch => CreatureSignatureClade::Feline,
                SpeciesSkillKind::FlockDart | SpeciesSkillKind::PerchPeck => CreatureSignatureClade::Avian,
                SpeciesSkillKind::BreathChannel => CreatureSignatureClade::DrakeDragon,
                SpeciesSkillKind::SporeBurst => CreatureSignatureClade::Amphibian,
            }
        };

        for skill in SpeciesSkillKind::ALL {
            assert_eq!(SpeciesSkillKind::from_str_id(skill.as_str()), Some(skill));
            let dur = skill.default_duration_sec();
            let clade = clade_for(skill);
            let mut saw_vfx = false;
            let mut peak_vfx_intensity = 0.0_f32;
            for step in 0..=20 {
                let u = step as f32 / 20.0;
                let sample = evaluate_species_skill_pose(skill, clade, u * dur, dur);
                assert!(sample.finite, "non-finite sample for {} at u={u}", skill.as_str());
                assert_eq!(sample.gel_scale, [1.0, 1.0, 1.0], "non-slime torso bloat on {}", skill.as_str());
                assert_eq!(sample.tongue_extend, 0.0, "unexpected tongue extend on {}", skill.as_str());
                assert!(sample.elbow_l_rx_rad <= 0.0 && sample.elbow_r_rx_rad <= 0.0);
                assert!(sample.leg_lower_flex_rad >= 0.0);
                if let Some(ref ev) = sample.vfx_event {
                    assert_eq!(ev, skill.as_str());
                    saw_vfx = true;
                    peak_vfx_intensity = peak_vfx_intensity.max(sample.vfx_intensity);
                }
            }
            let expects_vfx = matches!(
                skill,
                SpeciesSkillKind::VenomSting
                    | SpeciesSkillKind::VenomSpit
                    | SpeciesSkillKind::PoisonSpray
                    | SpeciesSkillKind::SilkShoot
                    | SpeciesSkillKind::WebWeave
                    | SpeciesSkillKind::BreathChannel
                    | SpeciesSkillKind::SporeBurst
            );
            assert_eq!(saw_vfx, expects_vfx, "VFX trigger mismatch for {}", skill.as_str());
            if expects_vfx {
                assert!(peak_vfx_intensity >= 0.75, "weak VFX peak for {}: {peak_vfx_intensity}", skill.as_str());
                assert!(sample_skill_vfx_event(skill.as_str(), 0.05).is_none());
                assert!(sample_skill_vfx_event(skill.as_str(), 0.95).is_none());
            }
        }

        // Key silhouette assertions
        let howl = evaluate_species_skill_pose(SpeciesSkillKind::PackHowl, CreatureSignatureClade::Canine, 0.90, 1.80);
        assert!(howl.head_euler_rad[0] <= -0.60, "pack_howl skyward pitch={}", howl.head_euler_rad[0]);
        assert!(howl.jaw_open_rad >= 0.45);

        let stretch = evaluate_species_skill_pose(SpeciesSkillKind::GroomStretch, CreatureSignatureClade::Feline, 0.60, 2.20);
        assert!(stretch.torso_euler_rad[0] >= 0.25 && stretch.pelvis_euler_rad[0] <= -0.22);

        let spit = evaluate_species_skill_pose(SpeciesSkillKind::VenomSpit, CreatureSignatureClade::Amphibian, 0.47 * 1.15, 1.15);
        assert!(spit.jaw_open_rad >= 0.65);
        assert_eq!(spit.vfx_event.as_deref(), Some("venom_spit"));

        // Bounded smoothness check on circle_play & flock_dart at 60 FPS
        let dt = 1.0_f32 / 60.0;
        for (skill, clade) in [
            (SpeciesSkillKind::CirclePlay, CreatureSignatureClade::Canine),
            (SpeciesSkillKind::FlockDart, CreatureSignatureClade::Avian),
            (SpeciesSkillKind::FlockDart, CreatureSignatureClade::Serpent),
        ] {
            let dur = skill.default_duration_sec();
            let mut prev: Option<CreatureSignaturePoseSample> = None;
            let mut max_torso_vel = 0.0_f32;
            for i in 0..90 {
                let s = evaluate_species_skill_pose(skill, clade, i as f32 * dt, dur);
                if let Some(ref p) = prev {
                    let tv = ((s.torso_euler_rad[0] - p.torso_euler_rad[0]).powi(2)
                        + (s.torso_euler_rad[1] - p.torso_euler_rad[1]).powi(2)
                        + (s.torso_euler_rad[2] - p.torso_euler_rad[2]).powi(2))
                    .sqrt()
                        / dt;
                    max_torso_vel = max_torso_vel.max(tv);
                }
                prev = Some(s);
            }
            assert!(max_torso_vel <= 12.0, "{} torso_vel={max_torso_vel}", skill.as_str());
        }
    }
}

