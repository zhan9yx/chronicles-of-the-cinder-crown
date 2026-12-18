use seed_core::action_vocab::{
    ActionChannel, ActionRejectReason, ActionVocabulary, EMERGENT_PRIMITIVES,
    EXTENDED_EMERGENT_PRIMITIVES, EyeMood, PupilShape,
};
use seed_core::combat_tactics::IntelligenceTier;
use seed_core::material::SemanticMaterialTable;
use seed_core::outfit::{
    BodyArchetype, ClothPanelSpec, GarmentLayer, HeroHeadRigSpec, OutfitError, SegmentShellSpec,
    VoxelGarmentAsset, VoxelGarmentBundle, fit_segmented_garment, validate_hero_head_spec,
};
use std::path::Path;

#[test]
fn extended_emergent_primitives_and_intelligence_gating() {
    assert_eq!(EMERGENT_PRIMITIVES.len(), 43);
    assert_eq!(EXTENDED_EMERGENT_PRIMITIVES.len(), 5);
    assert_eq!(ActionVocabulary::all_emergent_primitives().len(), 48);

    // Sapient / social camp creatures (goblin, boarfolk, werewolf) can dance & throw tantrums.
    let gob_dance = ActionVocabulary::resolve_activity_checked("goblin", "dance", None, 42, None);
    assert!(gob_dance.accepted);
    assert!(!gob_dance.fallback_applied);
    assert_eq!(gob_dance.cue.primitive, "dance");
    assert_eq!(gob_dance.cue.channel, ActionChannel::Social);

    let boar_tantrum = ActionVocabulary::resolve_activity_checked("boarfolk", "tantrum", None, 7, None);
    assert!(boar_tantrum.accepted);
    assert_eq!(boar_tantrum.cue.primitive, "tantrum");

    // Instinctual beasts & slimes cleanly reject dance/tantrum with deterministic fallback.
    let wolf_dance = ActionVocabulary::resolve_activity_checked("wolf", "dance", None, 42, None);
    assert!(!wolf_dance.accepted);
    assert!(wolf_dance.fallback_applied);
    assert_eq!(wolf_dance.cue.primitive, "huddle");
    assert_eq!(
        wolf_dance.reject_reason,
        Some(ActionRejectReason::IneligibleIntelligence {
            required: IntelligenceTier::Medium,
            actual: IntelligenceTier::Low,
        })
    );

    let slime_tantrum = ActionVocabulary::resolve_activity_checked("slime", "tantrum", None, 9, None);
    assert!(!slime_tantrum.accepted);
    assert_eq!(slime_tantrum.cue.primitive, "startle");
    assert_eq!(
        slime_tantrum.reject_reason,
        Some(ActionRejectReason::IneligibleIntelligence {
            required: IntelligenceTier::Low,
            actual: IntelligenceTier::Instinct,
        })
    );

    // Panic rout & sleep/doze work for all species without collapsing to idle/walk.
    let panic = ActionVocabulary::resolve_activity_checked("goblin", "flee_panic", None, 11, None);
    assert!(panic.accepted);
    assert_eq!(panic.cue.primitive, "flee_panic");
    assert_eq!(panic.cue.channel, ActionChannel::Locomotion);
}

#[test]
fn ai_action_transition_chaining_is_smooth_and_bridged() {
    let to_sleep = ActionVocabulary::resolve_transition("forage", "sleep");
    assert_eq!(to_sleep.bridge_primitive, Some("doze"));
    assert!(to_sleep.blend_sec >= 0.40);

    let wake_panic = ActionVocabulary::resolve_transition("sleep", "flee_panic");
    assert_eq!(wake_panic.bridge_primitive, Some("wake"));
    assert!(!wake_panic.interruptible);
    assert!(wake_panic.blend_sec < 0.25);

    let huddle_panic = ActionVocabulary::resolve_transition("huddle", "flee_panic");
    assert_eq!(huddle_panic.bridge_primitive, Some("startle"));
}

#[test]
fn creature_eye_state_covers_blink_nocturnal_dilation_mood_and_catchlight() {
    // Daytime calm cat vs nighttime dilated cat with nocturnal tapetum glow
    let day_cat = ActionVocabulary::sample_eye_state("cat", "sit", 0.90, 0.15, 0.5, 100);
    let night_cat = ActionVocabulary::sample_eye_state("cat", "sit", 0.08, 0.25, 0.5, 100);
    assert_eq!(day_cat.pupil_shape, PupilShape::VerticalSlit);
    assert_eq!(day_cat.mood, EyeMood::Calm);
    assert_eq!(night_cat.mood, EyeMood::Nocturnal);
    assert!(night_cat.pupil_dilation > day_cat.pupil_dilation + 0.35);
    assert!(night_cat.night_glow > 0.30);
    assert!(day_cat.catchlight_gain > 0.80);

    // Vampire / hostile crimson shift
    let enraged = ActionVocabulary::sample_eye_state("goblin", "tantrum", 0.50, 0.95, 1.0, 12);
    assert_eq!(enraged.mood, EyeMood::HostileCrimson);
    assert!(enraged.iris_tint_rgb[0] > 0.90 && enraged.iris_tint_rgb[1] < 0.30);

    // Sleep closes eyelids completely and zeroes cornea catchlight/glow; doze half-closes eyelids
    let asleep = ActionVocabulary::sample_eye_state("wolf", "sleep", 0.10, 0.0, 2.0, 55);
    assert_eq!(asleep.mood, EyeMood::Sleeping);
    assert_eq!(asleep.blink_closed, 1.0);
    assert_eq!(asleep.catchlight_gain, 0.0);
    assert_eq!(asleep.night_glow, 0.0);

    let dozing = ActionVocabulary::sample_eye_state("wolf", "doze", 0.50, 0.1, 2.0, 55);
    assert_eq!(dozing.mood, EyeMood::Drowsy);
    assert!(dozing.blink_closed >= 0.55 && dozing.blink_closed <= 0.95);

    // Deterministic natural blink occurs within one 6-second sweep
    let mut saw_blink = false;
    for step in 0..120 {
        let st = ActionVocabulary::sample_eye_state("wolf", "scan", 0.80, 0.2, step as f32 * 0.05, 77);
        if st.blink_closed > 0.5 {
            saw_blink = true;
            break;
        }
    }
    assert!(saw_blink, "expected deterministic natural blink within 6 seconds");
}

#[test]
fn segmented_voxel_garments_reuse_body_bones_across_three_archetypes() {
    let pants = VoxelGarmentAsset {
        id: "ranger_wool_trousers".to_string(),
        layer: GarmentLayer::OuterGarment,
        segments: VoxelGarmentBundle::Pants
            .required_bones()
            .iter()
            .map(|b| SegmentShellSpec {
                bone_name: (*b).to_string(),
                voxel_size_m: 0.010,
                clearance_m: 0.020,
                voxel_count: 420,
            })
            .collect(),
        coverage_mask: vec!["PELVIS".to_string(), "THIGH_L".to_string(), "THIGH_R".to_string()],
        cloth_panels: vec![],
    };

    for arch in [BodyArchetype::Petite, BodyArchetype::Standard, BodyArchetype::Stout] {
        let plan = fit_segmented_garment(arch, &pants).expect("pants should fit all 3 archetypes");
        assert!(plan.reuses_body_skeleton);
        assert_eq!(plan.bone_bindings.len(), 5);
        assert!(plan.bone_bindings.contains_key("thigh.L"));
        assert!(plan.bone_bindings.contains_key("shin.R"));
    }

    // Reject culling protected HEAD/NECK/HAND regions
    let mut bad_cull = pants.clone();
    bad_cull.coverage_mask.push("HAND_L".to_string());
    assert_eq!(
        fit_segmented_garment(BodyArchetype::Standard, &bad_cull),
        Err(OutfitError::ForbiddenPreserveMaskCull {
            region: "HAND_L".to_string()
        })
    );

    // Reject cloth panel bound to unsupported socket
    let mut bad_cloth = pants.clone();
    bad_cloth.cloth_panels.push(ClothPanelSpec {
        zone_id: "weird_foot_cloth".to_string(),
        socket_id: "foot.L".to_string(),
        pinned_edge: "top".to_string(),
        grid_cols: 8,
        grid_rows: 10,
    });
    assert!(matches!(
        fit_segmented_garment(BodyArchetype::Standard, &bad_cloth),
        Err(OutfitError::UnsupportedClothSocket { .. })
    ));
}

#[test]
fn hero_head_spec_rejects_coarse_cube_heads_and_validates_semantic_materials() {
    let table_path = Path::new(env!("CARGO_MANIFEST_DIR"))
        .join("../../docs/architecture_research/semantic_material_table.json");
    let table = SemanticMaterialTable::from_file(&table_path).expect("load semantic material table");
    assert_eq!(table.get_by_id(30).expect("eye_cornea").key, "eye_cornea");
    assert_eq!(table.get_by_id(31).expect("eyelid_skin").key, "eyelid_skin");
    assert_eq!(table.get_by_id(32).expect("skin_living").key, "skin_living");

    let good_head = HeroHeadRigSpec {
        race_id: "human".to_string(),
        voxel_size_m: 0.018,
        has_recessed_eye_sockets: true,
        eye_material_id: 30,
        eyelid_material_id: 31,
        skin_material_id: 32,
        articulated_parts: vec![
            "eyelid_L".to_string(),
            "eyelid_R".to_string(),
            "brow_L".to_string(),
            "brow_R".to_string(),
            "jaw".to_string(),
        ],
    };
    validate_hero_head_spec(&good_head).expect("sculpted hero head passes");

    let mut cube_head = good_head.clone();
    cube_head.voxel_size_m = 0.036;
    assert!(matches!(
        validate_hero_head_spec(&cube_head),
        Err(OutfitError::CoarseHeroHead { .. })
    ));
}
