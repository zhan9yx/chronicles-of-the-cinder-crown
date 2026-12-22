//! WP-AC11 Acceptance Tests: Humanoid & Semi-Humanoid Weapon x Physical/Magic/Hybrid
//! Layered Combat Motion Sets (`data/motion_library/v2/combat_sets.json`,
//! `motion_v2::combat`, `action_vocab`).
//!
//! Covers:
//! - Canonical catalog schema & layer-mask validation across all 14 combat sets.
//! - Full 120 Hz `ActionTimeline` lifecycle (`windup -> active -> release -> recovery
//!   -> cancel_window -> done`) + re-entry with zero drift and zero elbow/knee inversion.
//! - Guaranteed distinct shoulder/elbow/wrist/torso/FK-weapon-tip pose signatures across
//!   all 91 weapon/magic set pairs (including `magic_staff` vs `staff_melee` and
//!   alternating bilateral flurry on `dagger_dual`).
//! - Analytic 2-bone secondary grip socket IK (`<= 1 mm` FK-revalidated residual) across
//!   all 6 two-handed/bow sets and all 6 body scales (Petite, Standard, Stout, Goblin,
//!   Orc, Skeleton).
//! - Upper-body combat mask mutual exclusivity (`upper_combat_weapon` vs `upper_combat_magic`).
//! - Authoritative `ActionQueue` interruption (`Interrupted` suppresses attack events)
//!   and early cancellation (`CancelWindow`).
//! - Disarm / missing-weapon fallback to `unarmed`, broken-arm capability rejection,
//!   silenced / anti-magic rejection & clean downgrade, and `DominantHand::L` mirroring.
//! - `ActionVocabulary` humanoid/semi-humanoid combat bindings.

use std::collections::{BTreeMap, BTreeSet};

use seed_core::action_timeline::{ActionAim, ActionPhase, ActionQueue, ActionTiming, sample_timeline};
use seed_core::action_vocab::{
    ActionChannel, ActionVocabulary, CombatCapabilityReject, HUMANOID_COMBAT_MOTION_SETS,
};
use seed_core::motion_v2::combat::{
    CANONICAL_COMBAT_SETS_JSON, CombatBodyScaleId, CombatMotionPhase, CombatMotionRequest,
    CombatSetsCatalog, ELBOW_RX_MAX_RAD, ELBOW_RX_MIN_RAD, KNEE_RX_MAX_RAD, KNEE_RX_MIN_RAD,
    vec3_dist,
};
use seed_core::motion_v2::{
    ActionTimelineView, CapabilityRejectReason, CombatDeliveryKind, DominantHand, EquipmentView,
    MAX_CONTACT_RESIDUAL_M, MAX_REPEATED_EVAL_DRIFT_M, MotionContractBundle, MotionV2Error,
    RigBindingSummary, RigTopologyId, WeaponGripMode,
};

const TOPOLOGIES_JSON: &str = include_str!("../../../data/motion_library/v2/rig_topologies.json");
const ALIASES_JSON: &str = include_str!("../../../data/motion_library/v2/joint_aliases.json");
const LAYERS_JSON: &str = include_str!("../../../data/motion_library/v2/layer_masks.json");
const ACTIVITIES_JSON: &str = include_str!("../../../data/motion_library/v2/activity_mapping.json");

fn load_bundle_and_combat() -> (MotionContractBundle, CombatSetsCatalog) {
    let bundle = MotionContractBundle::from_json_strs(
        TOPOLOGIES_JSON,
        ALIASES_JSON,
        LAYERS_JSON,
        ACTIVITIES_JSON,
    )
    .expect("canonical motion_v2 bundle must parse and validate");
    let combat = CombatSetsCatalog::load_canonical(&bundle.layer_masks)
        .expect("canonical combat_sets.json must parse and validate");
    (bundle, combat)
}

fn rig_for_topology(bundle: &MotionContractBundle, topology: RigTopologyId) -> RigBindingSummary {
    let spec = bundle
        .topologies
        .get(topology)
        .expect("canonical topology must exist");
    RigBindingSummary {
        rig_id: format!("rig_{}", topology.as_str()),
        topology,
        bound_bones: spec.required_bones.iter().cloned().collect(),
        bound_anchors: spec.support_anchors.iter().cloned().collect(),
        capabilities: spec.capabilities.iter().cloned().collect(),
    }
}

fn equipment_for_set(set_id: &str) -> EquipmentView {
    match set_id {
        "unarmed" => EquipmentView {
            weapon_class: None,
            grip: WeaponGripMode::Unarmed,
            ..EquipmentView::default()
        },
        "1h_sword" => EquipmentView {
            weapon_class: Some("1h_sword".to_string()),
            grip: WeaponGripMode::OneHand,
            ..EquipmentView::default()
        },
        "sword_shield" => EquipmentView {
            weapon_class: Some("1h_sword".to_string()),
            offhand_class: Some("kite_shield".to_string()),
            grip: WeaponGripMode::OneHand,
            has_shield: true,
            ..EquipmentView::default()
        },
        "2h_greatsword" => EquipmentView {
            weapon_class: Some("greatsword".to_string()),
            grip: WeaponGripMode::TwoHand,
            ..EquipmentView::default()
        },
        "2h_hammer" => EquipmentView {
            weapon_class: Some("warhammer".to_string()),
            grip: WeaponGripMode::TwoHand,
            ..EquipmentView::default()
        },
        "polearm_spear" => EquipmentView {
            weapon_class: Some("spear".to_string()),
            grip: WeaponGripMode::TwoHand,
            ..EquipmentView::default()
        },
        "1h_axe" => EquipmentView {
            weapon_class: Some("1h_axe".to_string()),
            grip: WeaponGripMode::OneHand,
            ..EquipmentView::default()
        },
        "dagger_dual" => EquipmentView {
            weapon_class: Some("dagger".to_string()),
            offhand_class: Some("dagger".to_string()),
            grip: WeaponGripMode::Dual,
            ..EquipmentView::default()
        },
        "bow_ranged" => EquipmentView {
            weapon_class: Some("longbow".to_string()),
            grip: WeaponGripMode::Bow,
            ..EquipmentView::default()
        },
        "magic_staff" => EquipmentView {
            weapon_class: Some("water_staff".to_string()),
            grip: WeaponGripMode::TwoHand,
            can_cast_magic: true,
            ..EquipmentView::default()
        },
        "staff_melee" => EquipmentView {
            weapon_class: Some("quarterstaff".to_string()),
            grip: WeaponGripMode::TwoHand,
            ..EquipmentView::default()
        },
        "magic_wand" => EquipmentView {
            weapon_class: Some("wand".to_string()),
            grip: WeaponGripMode::OneHand,
            can_cast_magic: true,
            ..EquipmentView::default()
        },
        "magic_hands" => EquipmentView {
            weapon_class: None,
            grip: WeaponGripMode::Unarmed,
            can_cast_magic: true,
            ..EquipmentView::default()
        },
        "hybrid_spellsword" => EquipmentView {
            weapon_class: Some("1h_sword".to_string()),
            grip: WeaponGripMode::OneHand,
            can_cast_magic: true,
            ..EquipmentView::default()
        },
        other => panic!("unexpected combat set '{other}'"),
    }
}

fn build_request(
    set_id: &str,
    rig: &RigBindingSummary,
    scale: CombatBodyScaleId,
    sim_ms: u64,
    prev_sim_ms: Option<u64>,
    timeline: ActionTimelineView,
    cancel_after_ms: Option<u64>,
) -> CombatMotionRequest {
    CombatMotionRequest {
        actor_id: format!("actor_{set_id}"),
        rig_id: rig.rig_id.clone(),
        profile_id: scale.as_str().to_string(),
        topology: rig.topology,
        requested_set: set_id.to_string(),
        technique: None,
        body_scale: scale,
        sim_ms,
        prev_sim_ms,
        equipment: equipment_for_set(set_id),
        action: Some(timeline),
        cancel_after_ms,
        active_other_layers: vec!["base_locomotion".to_string()],
        allow_approved_fallback: false,
        interrupt_started_ms: None,
    }
}

#[test]
fn canonical_combat_sets_catalog_validates_all_14_sets_and_character_hygiene() {
    assert!(
        !CANONICAL_COMBAT_SETS_JSON.contains(" \u{00b7} "),
        "combat_sets.json must contain zero spaced middle dots"
    );
    let (_bundle, combat) = load_bundle_and_combat();
    assert_eq!(combat.combat_sets.len(), 14);
    assert_eq!(HUMANOID_COMBAT_MOTION_SETS.len(), 14);
    for &id in &HUMANOID_COMBAT_MOTION_SETS {
        assert!(combat.get(id).is_some(), "missing canonical combat set '{id}'");
    }
    for scale in CombatBodyScaleId::ALL {
        assert!(
            combat.body_scale_profile(scale).is_some(),
            "missing body scale profile '{scale:?}'"
        );
    }
}

#[test]
fn all_14_combat_sets_sample_120hz_full_lifecycle_impact_window_and_reentry() {
    let (bundle, combat) = load_bundle_and_combat();
    let human_rig = rig_for_topology(&bundle, RigTopologyId::Humanoid);

    for &set_id in &HUMANOID_COMBAT_MOTION_SETS {
        let spec = combat.get(set_id).expect("set exists");
        let mut queue = ActionQueue::new();
        let timing = ActionTiming {
            windup_ms: spec.timing_defaults_ms.windup_ms,
            active_ms: spec.timing_defaults_ms.active_ms,
            recovery_ms: spec.timing_defaults_ms.recovery_ms,
            cancel_after_ms: spec.timing_defaults_ms.cancel_after_ms,
            is_projectile: matches!(set_id, "bow_ranged" | "magic_wand"),
            projectile_flight_ms: 0,
            interruptible_during_windup: true,
        };
        let start_ms = 1000_u64;
        let action_id = queue
            .queue_action("hero_01", set_id, ActionAim::single_target("dummy"), timing, start_ms)
            .expect("queue action");
        let base_tl = queue.get(action_id).expect("queued timeline").clone();

        // Sweep at 120 Hz (8 ms step) from start_ms through end_ms + 16 ms.
        let mut seen_phases = BTreeSet::new();
        let mut saw_impact_tick = false;
        let mut prev_ms: Option<u64> = None;
        let mut sim_ms = start_ms;
        while sim_ms <= base_tl.end_ms + 16 {
            let sampled_tl = sample_timeline(&base_tl, sim_ms);
            let tl_view = ActionTimelineView::from(&sampled_tl);
            let req = build_request(
                set_id,
                &human_rig,
                CombatBodyScaleId::Standard,
                sim_ms,
                prev_ms,
                tl_view,
                Some(timing.cancel_after_ms),
            );
            let res = combat
                .evaluate_combat_motion(&req, &human_rig, &bundle.layer_masks)
                .unwrap_or_else(|e| panic!("set '{set_id}' failed at {sim_ms}ms: {e}"));

            assert!(res.pose_frame.diagnostics.fk_revalidated);
            assert!(
                !res.pose_frame.diagnostics.inversion_detected,
                "joint inversion detected on '{set_id}' at {sim_ms}ms"
            );
            for elbow in ["forearm.L", "forearm.R"] {
                let rx = res.bone_euler_rad[elbow][0];
                assert!(
                    (ELBOW_RX_MIN_RAD - 1e-3..=ELBOW_RX_MAX_RAD + 1e-3).contains(&rx),
                    "elbow '{elbow}' out of ROM on '{set_id}': rx={rx}"
                );
            }
            for knee in ["shin.L", "shin.R"] {
                let rx = res.bone_euler_rad[knee][0];
                assert!(
                    (KNEE_RX_MIN_RAD - 1e-3..=KNEE_RX_MAX_RAD + 1e-3).contains(&rx),
                    "knee '{knee}' out of ROM on '{set_id}': rx={rx}"
                );
            }
            // Upper-body combat sets must NEVER mutate pelvis or leg bones.
            if spec.layer_id == "upper_combat_weapon" || spec.layer_id == "upper_combat_magic" {
                for lower in ["pelvis", "thigh.L", "thigh.R", "shin.L", "shin.R", "foot.L", "foot.R"]
                {
                    let idx = res
                        .pose_frame
                        .bone_names
                        .iter()
                        .position(|b| b == lower)
                        .expect("bone present");
                    let q = res.pose_frame.local_rotations[idx];
                    assert!(
                        (q[0].abs() + q[1].abs() + q[2].abs()) < 1e-5 && (q[3] - 1.0).abs() < 1e-5,
                        "upper layer '{}' illegally mutated lower bone '{}' on '{}'",
                        spec.layer_id,
                        lower,
                        set_id
                    );
                }
            }

            if !res.done {
                seen_phases.insert(res.phase);
            }
            if res.impact_window_active {
                saw_impact_tick = true;
            }
            prev_ms = Some(sim_ms);
            sim_ms += 8;
        }

        // Every non-interrupted full cycle must pass through all 5 active phases + authoritative impact tick.
        for req_phase in [
            CombatMotionPhase::Windup,
            CombatMotionPhase::Active,
            CombatMotionPhase::Release,
            CombatMotionPhase::Recovery,
            CombatMotionPhase::CancelWindow,
        ] {
            assert!(
                seen_phases.contains(&req_phase),
                "set '{set_id}' never entered phase '{req_phase:?}'"
            );
        }
        assert!(
            saw_impact_tick,
            "set '{set_id}' never matched authoritative impact tick"
        );

        // Verify re-entry determinism (zero cumulative drift <= 0.1 mm).
        let re_start = base_tl.end_ms + 50;
        let second_id = queue
            .queue_action("hero_01", set_id, ActionAim::single_target("dummy"), timing, re_start)
            .expect("queue second action for re-entry");
        let second_tl = queue.get(second_id).expect("second timeline").clone();
        let probe_offset = timing.windup_ms + timing.active_ms / 4;
        let first_probe = combat
            .evaluate_combat_motion(
                &build_request(
                    set_id,
                    &human_rig,
                    CombatBodyScaleId::Standard,
                    start_ms + probe_offset,
                    None,
                    ActionTimelineView::from(&sample_timeline(&base_tl, start_ms + probe_offset)),
                    Some(timing.cancel_after_ms),
                ),
                &human_rig,
                &bundle.layer_masks,
            )
            .expect("first probe");
        let second_probe = combat
            .evaluate_combat_motion(
                &build_request(
                    set_id,
                    &human_rig,
                    CombatBodyScaleId::Standard,
                    re_start + probe_offset,
                    None,
                    ActionTimelineView::from(&sample_timeline(&second_tl, re_start + probe_offset)),
                    Some(timing.cancel_after_ms),
                ),
                &human_rig,
                &bundle.layer_masks,
            )
            .expect("second probe");
        let drift = vec3_dist(first_probe.weapon_tip_world_m, second_probe.weapon_tip_world_m);
        assert!(
            drift <= MAX_REPEATED_EVAL_DRIFT_M,
            "re-entry drift {:.6}m exceeded 0.1 mm on '{set_id}'",
            drift
        );
    }
}

#[test]
fn all_14_combat_sets_produce_distinct_fk_and_joint_pose_signatures() {
    let (bundle, combat) = load_bundle_and_combat();
    let human_rig = rig_for_topology(&bundle, RigTopologyId::Humanoid);

    // Sample windup(0.9), active(0.9), and release(0.9) for every combat set and compare
    // shoulder/elbow/wrist/torso Euler trajectories AND FK weapon-tip/hand world positions.
    let mut signatures: BTreeMap<&str, Vec<f32>> = BTreeMap::new();
    let mut active_tips: BTreeMap<&str, [f32; 3]> = BTreeMap::new();

    for &set_id in &HUMANOID_COMBAT_MOTION_SETS {
        let mut sig = Vec::new();
        let tl = ActionTimelineView {
            action_id: 1,
            skill_id: set_id.to_string(),
            phase: ActionPhase::Windup,
            start_ms: 0,
            active_at_ms: 300,
            recover_at_ms: 600,
            end_ms: 900,
            impact_at_ms: 300,
            elapsed_ms: 0,
            is_projectile: false,
            cancelled: false,
        };
        for sample_ms in [270_u64, 435, 585] {
            let mut req = build_request(
                set_id,
                &human_rig,
                CombatBodyScaleId::Standard,
                sample_ms,
                None,
                tl.clone(),
                Some(780),
            );
            req.sim_ms = sample_ms;
            let res = combat
                .evaluate_combat_motion(&req, &human_rig, &bundle.layer_masks)
                .expect("evaluate set");
            for bone in [
                "chest",
                "upperArm.R",
                "forearm.R",
                "hand.R",
                "upperArm.L",
                "forearm.L",
                "hand.L",
            ] {
                let e = res.bone_euler_rad[bone];
                sig.extend_from_slice(&e);
            }
            sig.extend_from_slice(&res.weapon_tip_world_m);
            sig.extend_from_slice(&res.primary_grip_world_m);
            if sample_ms == 435 {
                active_tips.insert(set_id, res.weapon_tip_world_m);
            }
        }
        signatures.insert(set_id, sig);
    }

    // Every single pair out of all 91 pairs must differ substantially (L2 distance >= 0.65).
    for i in 0..HUMANOID_COMBAT_MOTION_SETS.len() {
        for j in (i + 1)..HUMANOID_COMBAT_MOTION_SETS.len() {
            let a_id = HUMANOID_COMBAT_MOTION_SETS[i];
            let b_id = HUMANOID_COMBAT_MOTION_SETS[j];
            let a = &signatures[a_id];
            let b = &signatures[b_id];
            let l2: f32 = a
                .iter()
                .zip(b.iter())
                .map(|(x, y)| (x - y) * (x - y))
                .sum::<f32>()
                .sqrt();
            assert!(
                l2 >= 0.65,
                "combat sets '{a_id}' and '{b_id}' collapsed too closely (L2={l2:.4})"
            );
        }
    }

    // Specific critical contrasts explicitly mandated by WP-AC11:
    // 1. magic_staff (channel raise) vs staff_melee (physical bonk)
    let staff_magic_tip = active_tips["magic_staff"];
    let staff_melee_tip = active_tips["staff_melee"];
    assert!(
        vec3_dist(staff_magic_tip, staff_melee_tip) > 0.35,
        "magic_staff tip {:?} must clearly separate from physical staff_melee tip {:?}",
        staff_magic_tip,
        staff_melee_tip
    );

    // 2. 1h_sword vs polearm_spear vs 2h_hammer vs bow_ranged vs magic_hands
    for (a, b) in [
        ("1h_sword", "polearm_spear"),
        ("1h_sword", "2h_hammer"),
        ("polearm_spear", "2h_hammer"),
        ("bow_ranged", "1h_sword"),
        ("magic_staff", "magic_hands"),
        ("magic_wand", "magic_hands"),
        ("1h_sword", "1h_axe"),
        ("sword_shield", "hybrid_spellsword"),
    ] {
        let tip_dist = vec3_dist(active_tips[a], active_tips[b]);
        assert!(
            tip_dist > 0.20,
            "FK weapon tip distance between '{a}' and '{b}' too small ({tip_dist:.3}m)"
        );
    }

    // 3. dagger_dual alternates right-arm extension in Active vs left-arm extension in Release.
    let tl_dual = ActionTimelineView {
        action_id: 9,
        skill_id: "dagger_dual".to_string(),
        phase: ActionPhase::Active,
        start_ms: 0,
        active_at_ms: 120,
        recover_at_ms: 300,
        end_ms: 460,
        impact_at_ms: 120,
        elapsed_ms: 180,
        is_projectile: false,
        cancelled: false,
    };
    let dual_active = combat
        .evaluate_combat_motion(
            &build_request("dagger_dual", &human_rig, CombatBodyScaleId::Standard, 200, None, tl_dual.clone(), None),
            &human_rig,
            &bundle.layer_masks,
        )
        .expect("dagger_dual active");
    let dual_release = combat
        .evaluate_combat_motion(
            &build_request("dagger_dual", &human_rig, CombatBodyScaleId::Standard, 290, None, tl_dual, None),
            &human_rig,
            &bundle.layer_masks,
        )
        .expect("dagger_dual release");
    assert!(
        dual_active.bone_world_positions["hand.R"][2] > dual_active.bone_world_positions["hand.L"][2] + 0.15,
        "dagger_dual Active must thrust right hand forward ahead of left"
    );
    assert!(
        dual_release.bone_world_positions["hand.L"][2] > dual_release.bone_world_positions["hand.R"][2] + 0.15,
        "dagger_dual Release must alternate and thrust left hand forward ahead of right"
    );
}

#[test]
fn two_handed_and_bow_secondary_grip_ik_binds_within_1mm_across_all_6_body_scales() {
    let (bundle, combat) = load_bundle_and_combat();
    let human_rig = rig_for_topology(&bundle, RigTopologyId::Humanoid);
    let two_hand_sets = [
        "2h_greatsword",
        "2h_hammer",
        "polearm_spear",
        "bow_ranged",
        "magic_staff",
        "staff_melee",
    ];

    for scale in CombatBodyScaleId::ALL {
        for &set_id in &two_hand_sets {
            let tl = ActionTimelineView {
                action_id: 20,
                skill_id: set_id.to_string(),
                phase: ActionPhase::Windup,
                start_ms: 0,
                active_at_ms: 320,
                recover_at_ms: 560,
                end_ms: 880,
                impact_at_ms: 320,
                elapsed_ms: 0,
                is_projectile: set_id == "bow_ranged",
                cancelled: false,
            };
            // Sample across all phases at 120 Hz (16 ms stride for full coverage).
            let mut sim_ms = 0_u64;
            while sim_ms < tl.end_ms {
                let req = build_request(set_id, &human_rig, scale, sim_ms, None, tl.clone(), None);
                let res = combat
                    .evaluate_combat_motion(&req, &human_rig, &bundle.layer_masks)
                    .unwrap_or_else(|e| panic!("{scale:?}/{set_id} failed at {sim_ms}ms: {e}"));
                assert!(
                    res.secondary_grip_target_world_m.is_some()
                        && res.secondary_grip_solved_world_m.is_some(),
                    "{scale:?}/{set_id} missing secondary grip IK result at {sim_ms}ms"
                );
                assert!(
                    res.secondary_grip_residual_m <= MAX_CONTACT_RESIDUAL_M,
                    "{scale:?}/{set_id} secondary grip residual {:.4}mm > 1.0mm at {sim_ms}ms",
                    res.secondary_grip_residual_m * 1000.0
                );
                assert!(
                    !res.pose_frame.diagnostics.inversion_detected,
                    "{scale:?}/{set_id} elbow inversion at {sim_ms}ms"
                );
                sim_ms += 16;
            }
        }
    }

    // Verify rig scale ordering in world FK space: goblin < petite < standard < stout < orc.
    let tl_ref = ActionTimelineView {
        action_id: 21,
        skill_id: "1h_sword".to_string(),
        phase: ActionPhase::Active,
        start_ms: 0,
        active_at_ms: 200,
        recover_at_ms: 400,
        end_ms: 600,
        impact_at_ms: 200,
        elapsed_ms: 250,
        is_projectile: false,
        cancelled: false,
    };
    let head_y = |scale: CombatBodyScaleId| -> f32 {
        combat
            .evaluate_combat_motion(
                &build_request("1h_sword", &human_rig, scale, 250, None, tl_ref.clone(), None),
                &human_rig,
                &bundle.layer_masks,
            )
            .expect("scale eval")
            .bone_world_positions["head"][1]
    };
    assert!(head_y(CombatBodyScaleId::Goblin) < head_y(CombatBodyScaleId::Petite));
    assert!(head_y(CombatBodyScaleId::Petite) < head_y(CombatBodyScaleId::Standard));
    assert!(head_y(CombatBodyScaleId::Standard) < head_y(CombatBodyScaleId::Stout));
    assert!(head_y(CombatBodyScaleId::Stout) < head_y(CombatBodyScaleId::Orc));
    assert!(
        (head_y(CombatBodyScaleId::Skeleton) - head_y(CombatBodyScaleId::Standard)).abs() < 0.08
    );
}

#[test]
fn upper_body_weapon_and_magic_layers_are_mutually_exclusive_and_mirroring_works() {
    let (bundle, combat) = load_bundle_and_combat();
    let human_rig = rig_for_topology(&bundle, RigTopologyId::Humanoid);
    let tl = ActionTimelineView {
        action_id: 30,
        skill_id: "1h_sword".to_string(),
        phase: ActionPhase::Active,
        start_ms: 0,
        active_at_ms: 200,
        recover_at_ms: 400,
        end_ms: 650,
        impact_at_ms: 200,
        elapsed_ms: 250,
        is_projectile: false,
        cancelled: false,
    };

    // Attempting upper_combat_weapon while upper_combat_magic is already active must reject.
    let mut conflict_req = build_request("1h_sword", &human_rig, CombatBodyScaleId::Standard, 250, None, tl.clone(), None);
    conflict_req.active_other_layers = vec!["base_locomotion".to_string(), "upper_combat_magic".to_string()];
    assert!(matches!(
        combat.evaluate_combat_motion(&conflict_req, &human_rig, &bundle.layer_masks),
        Err(MotionV2Error::LayerPriorityConflict { priority: 40, .. })
    ));

    // Attempting upper_combat_magic while upper_combat_weapon is already active must reject.
    let mut magic_conflict = build_request("magic_staff", &human_rig, CombatBodyScaleId::Standard, 250, None, tl.clone(), None);
    magic_conflict.active_other_layers = vec!["base_locomotion".to_string(), "upper_combat_weapon".to_string()];
    assert!(matches!(
        combat.evaluate_combat_motion(&magic_conflict, &human_rig, &bundle.layer_masks),
        Err(MotionV2Error::LayerPriorityConflict { priority: 40, .. })
    ));

    // DominantHand::L cleanly mirrors primary grip socket and lateral world X coordinates.
    let right_req = build_request("1h_sword", &human_rig, CombatBodyScaleId::Standard, 250, None, tl.clone(), None);
    let mut left_req = right_req.clone();
    left_req.equipment.dominant_hand = DominantHand::L;
    let right_res = combat
        .evaluate_combat_motion(&right_req, &human_rig, &bundle.layer_masks)
        .expect("right-hand sword");
    let left_res = combat
        .evaluate_combat_motion(&left_req, &human_rig, &bundle.layer_masks)
        .expect("left-hand sword");
    assert_eq!(right_res.primary_grip_socket, "grip.R");
    assert_eq!(left_res.primary_grip_socket, "grip.L");
    assert!(
        (right_res.primary_grip_world_m[0] + left_res.primary_grip_world_m[0]).abs() < 1e-3,
        "left-handed grip X must mirror right-handed grip X"
    );
}

#[test]
fn interruption_and_early_cancel_suppress_pending_events_and_recover_cleanly() {
    let (bundle, combat) = load_bundle_and_combat();
    let human_rig = rig_for_topology(&bundle, RigTopologyId::Humanoid);

    let mut queue = ActionQueue::new();
    let timing = ActionTiming::melee(300, 200, 300);
    let id = queue
        .queue_action("knight_01", "2h_hammer", ActionAim::single_target("orc_01"), timing, 1000)
        .expect("queue hammer");

    // Interrupt during Windup at 1180 ms.
    let interrupted_tl = queue
        .interrupt_action(id, 1180, "stagger_hit")
        .expect("interrupt during windup");
    assert_eq!(interrupted_tl.phase, ActionPhase::Cancelled);

    let mut req = build_request(
        "2h_hammer",
        &human_rig,
        CombatBodyScaleId::Standard,
        1210,
        Some(1180),
        ActionTimelineView::from(&interrupted_tl),
        Some(timing.cancel_after_ms),
    );
    req.interrupt_started_ms = Some(1180);

    let res = combat
        .evaluate_combat_motion(&req, &human_rig, &bundle.layer_masks)
        .expect("evaluate interrupted pose");
    assert_eq!(res.phase, CombatMotionPhase::Interrupted);
    assert!(res.interrupted);
    assert!(!res.impact_window_active);
    assert!(
        res.pose_frame.events.iter().all(|e| e.kind == "action_interrupted"),
        "interrupted attack must suppress all impact/whoosh/shockwave events: {:?}",
        res.pose_frame.events
    );
    assert!(!res.pose_frame.events.is_empty());

    // After 180 ms interrupt recovery window, pose completes cleanly back to bind pose.
    req.sim_ms = 1400;
    let finished_int = combat
        .evaluate_combat_motion(&req, &human_rig, &bundle.layer_masks)
        .expect("post-interrupt completion");
    assert!(finished_int.done);

    // Voluntary early cancel after cancel_after_ms.
    let id2 = queue
        .queue_action("knight_01", "1h_sword", ActionAim::single_target("orc_01"), ActionTiming::melee(200, 180, 260), 2000)
        .expect("queue sword");
    let tl2 = queue.get(id2).expect("sword tl").clone();
    let cw_req = build_request(
        "1h_sword",
        &human_rig,
        CombatBodyScaleId::Standard,
        2580,
        Some(2500),
        ActionTimelineView::from(&sample_timeline(&tl2, 2580)),
        Some(520),
    );
    let cw_res = combat
        .evaluate_combat_motion(&cw_req, &human_rig, &bundle.layer_masks)
        .expect("cancel window pose");
    assert_eq!(cw_res.phase, CombatMotionPhase::CancelWindow);
    let cancelled = queue
        .cancel_action(id2, 2580, "dodge_cancel")
        .expect("cancel during cancel window");
    assert_eq!(cancelled.phase, ActionPhase::Cancelled);
}

#[test]
fn disarm_broken_arm_silenced_and_non_humanoid_reject_or_fallback_cleanly() {
    let (bundle, combat) = load_bundle_and_combat();
    let human_rig = rig_for_topology(&bundle, RigTopologyId::Humanoid);
    let avian_rig = rig_for_topology(&bundle, RigTopologyId::Avian);

    let tl = ActionTimelineView {
        action_id: 50,
        skill_id: "combat_test".to_string(),
        phase: ActionPhase::Active,
        start_ms: 0,
        active_at_ms: 200,
        recover_at_ms: 400,
        end_ms: 650,
        impact_at_ms: 200,
        elapsed_ms: 240,
        is_projectile: false,
        cancelled: false,
    };

    // 1. Disarmed physical weapons reject with MissingWeapon -> approved_fallback "unarmed",
    //    and gracefully fall back to unarmed when allow_approved_fallback == true.
    for weapon_set in ["1h_sword", "2h_greatsword", "2h_hammer", "polearm_spear", "1h_axe", "dagger_dual", "bow_ranged"] {
        let mut disarmed = build_request(weapon_set, &human_rig, CombatBodyScaleId::Standard, 240, None, tl.clone(), None);
        disarmed.equipment = EquipmentView::default();
        assert!(matches!(
            combat.evaluate_combat_motion(&disarmed, &human_rig, &bundle.layer_masks),
            Err(MotionV2Error::CapabilityRejected {
                reason: CapabilityRejectReason::MissingWeapon { .. },
                approved_fallback: Some(ref fb),
                ..
            }) if fb == "unarmed"
        ));

        disarmed.allow_approved_fallback = true;
        let fb_res = combat
            .evaluate_combat_motion(&disarmed, &human_rig, &bundle.layer_masks)
            .expect("disarmed fallback to unarmed");
        assert_eq!(fb_res.set_id, "unarmed");
        assert!(fb_res.fallback_applied);
        assert!(matches!(
            fb_res.fallback_reason,
            Some(CapabilityRejectReason::MissingWeapon { .. })
        ));
    }

    // 2. Broken dominant arm rejects strictly even with allow_approved_fallback == true.
    let mut broken_dom = build_request("1h_sword", &human_rig, CombatBodyScaleId::Standard, 240, None, tl.clone(), None);
    broken_dom.equipment.arm_r_intact = false;
    broken_dom.allow_approved_fallback = true;
    assert!(matches!(
        combat.evaluate_combat_motion(&broken_dom, &human_rig, &bundle.layer_masks),
        Err(MotionV2Error::CapabilityRejected {
            reason: CapabilityRejectReason::BrokenOrMissingLimb { ref limb },
            ..
        }) if limb == "dominant_arm"
    ));

    // 3. Broken offhand arm rejects two-handed / dual / bow / shield sets, while 1h_sword still works.
    for offhand_set in ["2h_greatsword", "2h_hammer", "polearm_spear", "dagger_dual", "bow_ranged", "sword_shield", "staff_melee"] {
        let mut broken_off = build_request(offhand_set, &human_rig, CombatBodyScaleId::Standard, 240, None, tl.clone(), None);
        broken_off.equipment.arm_l_intact = false;
        assert!(matches!(
            combat.evaluate_combat_motion(&broken_off, &human_rig, &bundle.layer_masks),
            Err(MotionV2Error::CapabilityRejected {
                reason: CapabilityRejectReason::BrokenOrMissingLimb { ref limb },
                ..
            }) if limb == "offhand_arm"
        ));
    }
    let mut one_hand_ok = build_request("1h_sword", &human_rig, CombatBodyScaleId::Standard, 240, None, tl.clone(), None);
    one_hand_ok.equipment.arm_l_intact = false;
    assert!(combat.evaluate_combat_motion(&one_hand_ok, &human_rig, &bundle.layer_masks).is_ok());

    // 4. Silenced mage on magic_staff rejects with Silenced and cleanly downgrades to staff_melee
    //    (switching from upper_combat_magic to upper_combat_weapon!).
    let mut silenced_staff = build_request("magic_staff", &human_rig, CombatBodyScaleId::Standard, 240, None, tl.clone(), None);
    silenced_staff.equipment.silenced = true;
    assert!(matches!(
        combat.evaluate_combat_motion(&silenced_staff, &human_rig, &bundle.layer_masks),
        Err(MotionV2Error::CapabilityRejected {
            reason: CapabilityRejectReason::Silenced,
            approved_fallback: Some(ref fb),
            ..
        }) if fb == "staff_melee"
    ));
    silenced_staff.allow_approved_fallback = true;
    let staff_fb = combat
        .evaluate_combat_motion(&silenced_staff, &human_rig, &bundle.layer_masks)
        .expect("silenced staff downgrades to physical staff_melee");
    assert_eq!(staff_fb.set_id, "staff_melee");
    assert_eq!(staff_fb.delivery, CombatDeliveryKind::Physical);
    assert_eq!(staff_fb.layer_id, "upper_combat_weapon");
    assert!(staff_fb.fallback_applied);

    // 5. Silenced hybrid_spellsword downgrades cleanly to physical 1h_sword.
    let mut silenced_hybrid = build_request("hybrid_spellsword", &human_rig, CombatBodyScaleId::Standard, 240, None, tl.clone(), None);
    silenced_hybrid.equipment.silenced = true;
    assert!(matches!(
        combat.evaluate_combat_motion(&silenced_hybrid, &human_rig, &bundle.layer_masks),
        Err(MotionV2Error::CapabilityRejected {
            reason: CapabilityRejectReason::Silenced,
            approved_fallback: Some(ref fb),
            ..
        }) if fb == "1h_sword"
    ));
    silenced_hybrid.allow_approved_fallback = true;
    let hybrid_fb = combat
        .evaluate_combat_motion(&silenced_hybrid, &human_rig, &bundle.layer_masks)
        .expect("silenced spellsword downgrades to 1h_sword");
    assert_eq!(hybrid_fb.set_id, "1h_sword");
    assert_eq!(hybrid_fb.layer_id, "upper_combat_weapon");

    // 6. Non-magical actor (can_cast_magic == false) on magic_hands rejects with CannotCastMagic -> unarmed.
    let mut no_magic = build_request("magic_hands", &human_rig, CombatBodyScaleId::Standard, 240, None, tl.clone(), None);
    no_magic.equipment.can_cast_magic = false;
    assert!(matches!(
        combat.evaluate_combat_motion(&no_magic, &human_rig, &bundle.layer_masks),
        Err(MotionV2Error::CapabilityRejected {
            reason: CapabilityRejectReason::CannotCastMagic,
            approved_fallback: Some(ref fb),
            ..
        }) if fb == "unarmed"
    ));

    // 7. Non-humanoid topology (Avian goose) strictly rejected from humanoid weapon sets.
    let goose_req = build_request("1h_sword", &avian_rig, CombatBodyScaleId::Standard, 240, None, tl, None);
    assert!(matches!(
        combat.evaluate_combat_motion(&goose_req, &avian_rig, &bundle.layer_masks),
        Err(MotionV2Error::CapabilityRejected {
            reason: CapabilityRejectReason::TopologyExplicitlyForbidden,
            ..
        })
    ));
}

#[test]
fn action_vocab_humanoid_combat_bindings_cover_all_14_sets_and_semi_humanoids() {
    assert_eq!(ActionVocabulary::humanoid_combat_sets().len(), 14);

    for family in ["human", "elf", "goblin", "orc", "skeleton"] {
        assert!(
            ActionVocabulary::is_humanoid_combat_family(family),
            "expected '{family}' to be eligible for humanoid/semi-humanoid combat sets"
        );
        for &set_id in &HUMANOID_COMBAT_MOTION_SETS {
            let eq = equipment_for_set(set_id);
            let binding = ActionVocabulary::resolve_humanoid_combat(family, set_id, &eq, false)
                .unwrap_or_else(|e| panic!("{family}/{set_id} rejected unexpectedly: {e:?}"));
            assert_eq!(binding.set_id, set_id);
            assert!(!binding.fallback_applied);
            let cue = ActionVocabulary::resolve_combat_activity_cue(family, set_id, &eq, false, 42)
                .expect("combat cue");
            assert_eq!(cue.channel, ActionChannel::Combat);
        }
    }

    // Beasts/birds/slimes rejected with NonHumanoidClade.
    for beast in ["wolf", "sheep", "goose", "horse", "slime"] {
        assert!(!ActionVocabulary::is_humanoid_combat_family(beast));
        assert!(matches!(
            ActionVocabulary::resolve_humanoid_combat(beast, "1h_sword", &equipment_for_set("1h_sword"), true),
            Err(CombatCapabilityReject::NonHumanoidClade { .. })
        ));
    }

    // Disarm, silenced, and broken arm checks on ActionVocabulary::resolve_humanoid_combat.
    let disarmed_fb = ActionVocabulary::resolve_humanoid_combat(
        "goblin",
        "2h_greatsword",
        &EquipmentView::default(),
        true,
    )
    .expect("disarmed goblin falls back to unarmed");
    assert_eq!(disarmed_fb.set_id, "unarmed");
    assert!(disarmed_fb.fallback_applied);

    let mut silenced_mage = equipment_for_set("magic_staff");
    silenced_mage.silenced = true;
    let staff_fb = ActionVocabulary::resolve_humanoid_combat(
        "human",
        "magic_staff",
        &silenced_mage,
        true,
    )
    .expect("silenced mage falls back to physical staff_melee");
    assert_eq!(staff_fb.set_id, "staff_melee");
    assert!(staff_fb.fallback_applied);

    let mut broken_orc = equipment_for_set("2h_hammer");
    broken_orc.arm_r_intact = false;
    assert_eq!(
        ActionVocabulary::resolve_humanoid_combat("orc", "2h_hammer", &broken_orc, true),
        Err(CombatCapabilityReject::BrokenDominantArm)
    );
}
