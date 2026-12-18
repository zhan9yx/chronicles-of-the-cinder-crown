//! Ticket 311B Acceptance Tests (`C`):
//! - `INSTALLED_TICKETS` registration for `"311B"`
//! - `action_vocab.rs` backward compatibility (43 emergent primitives, 127 ActivityMatrix activities, 17 clades, 16 attack styles)
//! - `compile_motion(family, rig, proof) -> MotionSet` & `resolve(activity, context) -> Cue/Gap`
//! - 86 vocabulary keys / 14 body channels / 43 primitives / 49 family cards contract
//! - Bilateral chain separation & appendage root separation (plus cycle/side-mismatch rejection)
//! - Turn 25 `motionProfile.{anatomicalPreset, bendSign, wingBind, attackStyle}` and `motionFit` parsing
//! - Private legacy wrappers export ONLY proven semantics
//! - All 5 explicit rejection reasons: MissingChain, LimbBroken, MissingJaw, MissingAnchor, MissingSkill
//! - Serpentine does NOT get `swim` by default; ethereal/floating does NOT get `charge`/`attack_charge` by default.

use std::collections::BTreeMap;

use seed_core::action_vocab::{
    ActionVocabulary, AttackStyle, BODY_CHANNEL_COUNT, CreatureClade, EMERGENT_PRIMITIVES,
    FAMILY_CARD_COUNT, VOCABULARY_ENTRY_COUNT,
};
use seed_core::body_capability::{
    AnatomicalPreset, AppendageChain, BODY_CHANNEL_COUNT as CAP_CHANNEL_COUNT, BodyChannel,
    BodyPosture, ChainSide, EMERGENT_PRIMITIVE_COUNT, FAMILY_CARD_COUNT as CAP_FAMILY_COUNT,
    FamilyCard, LEGACY_WRAPPER_KEYS, MotionFitContract, MotionGapReason, MotionProfileContract,
    MotionProof, MotionResolution, ResolveContext, RigBone, RigDescriptor, SurfaceKind,
    VOCABULARY_KEY_COUNT, WingBind, compile_motion, resolve, separate_bilateral_and_appendage_chains,
};
use seed_core::INSTALLED_TICKETS;

fn sample_goblin_card() -> FamilyCard {
    FamilyCard {
        family_id: "goblin".to_string(),
        archetype: "biped".to_string(),
        model_id: "cfam_goblin_camp_scavenger".to_string(),
        weapon_classes: vec!["dagger".to_string(), "bow".to_string()],
        hearing_habit: None,
        oriented_torso: false,
        activities: vec![
            "patrol".to_string(),
            "draw_bow".to_string(),
            "guard_shield".to_string(),
            "speak".to_string(),
            "sip".to_string(),
        ],
        motion_profile: Some(MotionProfileContract {
            archetype: "biped".to_string(),
            anatomical_preset: Some(AnatomicalPreset::Humanoid),
            bend_sign: Some(1),
            wing_bind: Some(WingBind::Spread),
            attack_style: Some("nimble_stab".to_string()),
            idle: Some("alert".to_string()),
            mass_scale: 0.92,
        }),
        motion_fit: Some(MotionFitContract {
            version: 1,
            preset: Some(AnatomicalPreset::Humanoid),
            bend_sign: Some(1),
            contact_ids: vec!["L".to_string(), "R".to_string()],
            anchors: vec!["muzzle".to_string(), "seat".to_string()],
        }),
    }
}

fn sample_goblin_rig() -> RigDescriptor {
    let mut chains = BTreeMap::new();
    chains.insert("head".to_string(), vec!["head".to_string()]);
    chains.insert("jaw".to_string(), vec!["jaw".to_string()]);
    chains.insert("torso".to_string(), vec!["pelvis".to_string(), "torso".to_string()]);
    chains.insert("arm_L".to_string(), vec!["arm_L_upper".to_string(), "arm_L_lower".to_string()]);
    chains.insert("arm_R".to_string(), vec!["arm_R_upper".to_string(), "arm_R_lower".to_string()]);
    chains.insert("leg_L".to_string(), vec!["leg_L_upper".to_string(), "leg_L_lower".to_string()]);
    chains.insert("leg_R".to_string(), vec!["leg_R_upper".to_string(), "leg_R_lower".to_string()]);
    RigDescriptor {
        archetype: "biped".to_string(),
        bones: vec![
            RigBone { name: "pelvis".to_string(), parent: None, side: ChainSide::Center },
            RigBone { name: "torso".to_string(), parent: Some("pelvis".to_string()), side: ChainSide::Center },
            RigBone { name: "head".to_string(), parent: Some("torso".to_string()), side: ChainSide::Center },
            RigBone { name: "jaw".to_string(), parent: Some("head".to_string()), side: ChainSide::Center },
        ],
        chains,
        appendage_chains: Vec::new(),
        anchors: vec!["muzzle".to_string(), "seat".to_string()],
        sockets: vec!["bow".to_string(), "shield".to_string(), "hand.L".to_string(), "hand.R".to_string()],
        motion_profile: None,
        motion_fit: None,
    }
}

#[test]
fn ticket_311b_registered_and_action_vocab_backward_compatible() {
    assert!(
        INSTALLED_TICKETS.contains(&"311B"),
        "311B must be registered in INSTALLED_TICKETS"
    );
    assert_eq!(VOCABULARY_ENTRY_COUNT, 86);
    assert_eq!(VOCABULARY_KEY_COUNT, 86);
    assert_eq!(BODY_CHANNEL_COUNT, 14);
    assert_eq!(CAP_CHANNEL_COUNT, 14);
    assert_eq!(BodyChannel::ALL.len(), 14);
    assert_eq!(EMERGENT_PRIMITIVES.len(), 43);
    assert_eq!(EMERGENT_PRIMITIVE_COUNT, 43);
    assert_eq!(FAMILY_CARD_COUNT, 49);
    assert_eq!(CAP_FAMILY_COUNT, 49);
    assert_eq!(LEGACY_WRAPPER_KEYS.len(), 7);
    assert_eq!(CreatureClade::ALL.len(), 17);
    assert_eq!(AttackStyle::ALL.len(), 16);
    assert_eq!(ActionVocabulary::activity_matrix_activities().len(), 127);
    assert_eq!(ActionVocabulary::parse_attack_style("horn_butt"), Some(AttackStyle::HornButt));
    assert_eq!(ActionVocabulary::parse_attack_style("raptorTalonDive"), Some(AttackStyle::RaptorTalonDive));
}

#[test]
fn compile_motion_parses_turn25_motion_profile_and_motion_fit() {
    let avian_card = FamilyCard {
        family_id: "sparrow".to_string(),
        archetype: "avian_winged".to_string(),
        model_id: "c2_fauna_tree_sparrow".to_string(),
        weapon_classes: vec!["beak".to_string()],
        hearing_habit: None,
        oriented_torso: false,
        activities: vec!["preen".to_string(), "peck".to_string(), "roost".to_string()],
        motion_profile: Some(MotionProfileContract {
            archetype: "avian_winged".to_string(),
            anatomical_preset: Some(AnatomicalPreset::Avian),
            bend_sign: Some(-1),
            wing_bind: Some(WingBind::Folded),
            attack_style: Some("beak_peck_spur".to_string()),
            idle: Some("perch".to_string()),
            mass_scale: 0.54,
        }),
        motion_fit: Some(MotionFitContract {
            version: 1,
            preset: Some(AnatomicalPreset::Avian),
            bend_sign: Some(-1),
            contact_ids: vec!["L".to_string(), "R".to_string()],
            anchors: vec!["beak_tip".to_string(), "perch".to_string()],
        }),
    };

    let mut chains = BTreeMap::new();
    chains.insert("head".to_string(), vec!["head".to_string()]);
    chains.insert("jaw".to_string(), vec!["beak_lower".to_string()]);
    chains.insert("wing_L".to_string(), vec!["wing_L_shoulder".to_string(), "wing_L_wrist".to_string()]);
    chains.insert("wing_R".to_string(), vec!["wing_R_shoulder".to_string(), "wing_R_wrist".to_string()]);
    chains.insert("leg_L".to_string(), vec!["leg_L_upper".to_string(), "leg_L_lower".to_string()]);
    chains.insert("leg_R".to_string(), vec!["leg_R_upper".to_string(), "leg_R_lower".to_string()]);

    let rig = RigDescriptor {
        archetype: "avian_winged".to_string(),
        chains,
        ..Default::default()
    };

    let set = ActionVocabulary::compile_family_motion(&avian_card, &rig, &MotionProof::default());
    assert_eq!(set.capability.anatomical_preset, AnatomicalPreset::Avian);
    assert_eq!(set.capability.bend_sign, -1);
    assert_eq!(set.capability.wing_bind, WingBind::Folded);
    assert_eq!(set.capability.attack_style, "beak_peck_spur");
    assert!(set.capability.anchors.contains(&"muzzle".to_string()));
    assert!(set.capability.anchors.contains(&"perch".to_string()));

    let preen_res = ActionVocabulary::resolve_with_capabilities(
        &set,
        "preen",
        &ResolveContext {
            posture: BodyPosture::Perched,
            surface: SurfaceKind::Perch,
            ..Default::default()
        },
    );
    match preen_res {
        MotionResolution::Cue(cue) => {
            assert_eq!(cue.primitive, "preen");
            assert_eq!(cue.bend_sign, -1);
            assert_eq!(cue.wing_bind, WingBind::Folded);
        }
        MotionResolution::Gap(gap) => panic!("expected preen cue, got gap {:?}", gap),
    }
}

#[test]
fn five_explicit_rejection_reasons_and_occupied_hand() {
    let card = sample_goblin_card();
    let rig = sample_goblin_rig();

    // 1. MissingChain: goblin has no wings -> preen rejected with MissingChain
    let set = compile_motion(&card, &rig, &MotionProof::default());
    let r_missing_chain = resolve(&set, "preen", &ResolveContext::default());
    assert!(matches!(
        r_missing_chain,
        MotionResolution::Gap(ref g) if matches!(g.reason, MotionGapReason::MissingChain { .. }) && g.reason_code == "missing_chain"
    ));

    // 2. LimbBroken: arm_L severed -> draw_bow rejected with LimbBroken
    let mut proof_bow = MotionProof::default();
    proof_bow.authorized_skills.push("bow_projectile".to_string());
    let set_bow = compile_motion(&card, &rig, &proof_bow);
    let r_broken = resolve(
        &set_bow,
        "draw_bow",
        &ResolveContext {
            broken_parts: vec!["arm_L".to_string()],
            authorized_skills: vec!["bow_projectile".to_string()],
            ..Default::default()
        },
    );
    assert!(matches!(
        r_broken,
        MotionResolution::Gap(ref g) if matches!(g.reason, MotionGapReason::LimbBroken { .. }) && g.reason_code == "limb_broken"
    ));

    // 3. MissingJaw: rig without jaw -> speak rejected with MissingJaw
    let mut no_jaw_rig = sample_goblin_rig();
    no_jaw_rig.chains.remove("jaw");
    no_jaw_rig.bones.retain(|b| b.name != "jaw");
    let set_no_jaw = compile_motion(&card, &no_jaw_rig, &MotionProof::default());
    let r_no_jaw = resolve(&set_no_jaw, "speak", &ResolveContext::default());
    assert!(matches!(
        r_no_jaw,
        MotionResolution::Gap(ref g) if g.reason == MotionGapReason::MissingJaw && g.reason_code == "missing_jaw"
    ));

    // 4. MissingAnchor: rig & card without muzzle anchor -> sip rejected with MissingAnchor
    let mut no_anchor_card = sample_goblin_card();
    no_anchor_card.motion_fit = None;
    let mut no_anchor_rig = sample_goblin_rig();
    no_anchor_rig.anchors.clear();
    let set_no_anchor = compile_motion(&no_anchor_card, &no_anchor_rig, &MotionProof::default());
    let r_no_anchor = resolve(&set_no_anchor, "sip", &ResolveContext::default());
    assert!(matches!(
        r_no_anchor,
        MotionResolution::Gap(ref g) if matches!(g.reason, MotionGapReason::MissingAnchor { .. }) && g.reason_code == "missing_anchor"
    ));

    // 5. MissingSkill: draw_bow without bow_projectile skill -> rejected with MissingSkill
    let r_no_skill = resolve(&set, "draw_bow", &ResolveContext::default());
    assert!(matches!(
        r_no_skill,
        MotionResolution::Gap(ref g) if matches!(g.reason, MotionGapReason::MissingSkill { .. }) && g.reason_code == "missing_skill"
    ));

    // OccupiedHand: holding torch in arm_L blocks draw_bow
    let r_occupied = resolve(
        &set_bow,
        "draw_bow",
        &ResolveContext {
            occupied_hands: vec!["arm_L:torch".to_string()],
            authorized_skills: vec!["bow_projectile".to_string()],
            ..Default::default()
        },
    );
    assert!(matches!(
        r_occupied,
        MotionResolution::Gap(ref g) if matches!(g.reason, MotionGapReason::OccupiedHand { .. }) && g.reason_code == "occupied_hand"
    ));
}

#[test]
fn private_wrappers_serpentine_swim_and_ethereal_charge_invariants() {
    let card = sample_goblin_card();
    let rig = sample_goblin_rig();
    let mut proof = MotionProof::default();
    proof.proven_wrappers.insert("dash".to_string(), "gallop".to_string());
    let set = compile_motion(&card, &rig, &proof);

    // Proven wrapper exports its proven target
    let dash_res = set.resolve("dash", &ResolveContext::default());
    assert!(matches!(
        dash_res,
        MotionResolution::Cue(ref c) if c.proven_wrapper.as_deref() == Some("dash") && c.primitive == "gallop"
    ));

    // Unproven wrapper is rejected explicitly
    let rest_res = set.resolve("rest", &ResolveContext::default());
    assert!(matches!(
        rest_res,
        MotionResolution::Gap(ref g) if matches!(g.reason, MotionGapReason::UnprovenWrapper { .. }) && g.reason_code == "unproven_wrapper"
    ));

    // Serpentine does NOT get swim by default
    let serp_card = FamilyCard {
        family_id: "cinder_viper".to_string(),
        archetype: "serpentine".to_string(),
        model_id: "cfam_serpentine_viper".to_string(),
        activities: vec!["coil".to_string(), "swim".to_string()],
        ..Default::default()
    };
    let mut serp_chains = BTreeMap::new();
    serp_chains.insert("torso".to_string(), vec!["spine_0".to_string(), "spine_1".to_string()]);
    let serp_rig = RigDescriptor {
        archetype: "serpentine".to_string(),
        chains: serp_chains,
        ..Default::default()
    };
    let serp_set = compile_motion(&serp_card, &serp_rig, &MotionProof::default());
    assert!(!serp_set.supported_keys.contains(&"swim".to_string()));
    let serp_swim = resolve(
        &serp_set,
        "swim",
        &ResolveContext {
            surface: SurfaceKind::Water,
            ..Default::default()
        },
    );
    assert!(matches!(
        serp_swim,
        MotionResolution::Gap(ref g) if g.reason == MotionGapReason::SerpentineSwimDenied
    ));

    // Ethereal does NOT get charge or attack_charge by default
    let ghost_card = FamilyCard {
        family_id: "ghost".to_string(),
        archetype: "floating_ethereal".to_string(),
        model_id: "cfam_ghost_wisp".to_string(),
        activities: vec!["drift".to_string(), "attack_charge".to_string()],
        ..Default::default()
    };
    let mut ghost_chains = BTreeMap::new();
    ghost_chains.insert("core".to_string(), vec!["core_0".to_string()]);
    let ghost_rig = RigDescriptor {
        archetype: "floating_ethereal".to_string(),
        chains: ghost_chains,
        ..Default::default()
    };
    let ghost_set = compile_motion(&ghost_card, &ghost_rig, &MotionProof::default());
    assert!(!ghost_set.supported_keys.contains(&"attack_charge".to_string()));
    let ghost_charge = resolve(&ghost_set, "attack_charge", &ResolveContext::default());
    assert!(matches!(
        ghost_charge,
        MotionResolution::Gap(ref g) if g.reason == MotionGapReason::EtherealChargeDenied
    ));
}

#[test]
fn bilateral_chains_and_appendages_separated_by_root() {
    let mut chains = BTreeMap::new();
    chains.insert("arm_L".to_string(), vec!["arm_L_upper".to_string(), "arm_L_lower".to_string()]);
    chains.insert("arm_R".to_string(), vec!["arm_R_upper".to_string(), "arm_R_lower".to_string()]);
    chains.insert("leg_L".to_string(), vec!["leg_L_upper".to_string(), "leg_R_lower".to_string()]); // intentional side mismatch

    let rig = RigDescriptor {
        archetype: "crustacean_arachnid".to_string(),
        bones: vec![
            RigBone { name: "torso".to_string(), parent: None, side: ChainSide::Center },
            RigBone { name: "pincer_L_0".to_string(), parent: Some("torso".to_string()), side: ChainSide::Left },
            RigBone { name: "pincer_L_1".to_string(), parent: Some("pincer_L_0".to_string()), side: ChainSide::Left },
            RigBone { name: "pincer_R_0".to_string(), parent: Some("torso".to_string()), side: ChainSide::Right },
            RigBone { name: "pincer_R_1".to_string(), parent: Some("pincer_R_0".to_string()), side: ChainSide::Right },
        ],
        chains,
        appendage_chains: vec![
            AppendageChain {
                root_bone: "pincer_L_0".to_string(),
                side: ChainSide::Left,
                bones: vec!["pincer_L_0".to_string(), "pincer_L_1".to_string()],
            },
            AppendageChain {
                root_bone: "pincer_R_0".to_string(),
                side: ChainSide::Right,
                bones: vec!["pincer_R_0".to_string(), "pincer_R_1".to_string()],
            },
        ],
        ..Default::default()
    };

    let (left, right, valid_app, gaps) = separate_bilateral_and_appendage_chains(&rig);
    assert_eq!(left, vec!["arm_L".to_string()]);
    assert_eq!(right, vec!["arm_R".to_string()]);
    assert_eq!(valid_app.len(), 2);
    assert_eq!(gaps.len(), 1);
    assert_eq!(gaps[0].reason_code, "invalid_appendage_chain");
}
