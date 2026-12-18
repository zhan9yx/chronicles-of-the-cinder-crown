use seed_core::action_vocab::{
    ACTIVITY_MATRIX_ACTIVITIES, ActionChannel, ActionRejectReason, ActionVocabulary, AttackStyle,
    CLADE_LIFE_CUES, CreatureClade, EMERGENT_PRIMITIVES, EXTENDED_EMERGENT_PRIMITIVES, EyeMood,
    PupilShape,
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

#[test]
fn all_127_activity_matrix_activities_resolve_deterministically_without_additive_leak() {
    assert_eq!(ACTIVITY_MATRIX_ACTIVITIES.len(), 127);
    assert_eq!(ActionVocabulary::activity_matrix_activities().len(), 127);

    let mut leaked = Vec::new();
    for (idx, act) in ACTIVITY_MATRIX_ACTIVITIES.iter().enumerate() {
        let cue = ActionVocabulary::resolve_activity("wolf", act, (idx as u64) + 101);
        assert!(
            !cue.primitive.is_empty() && cue.primitive != "idle" && cue.primitive != "walk",
            "activity '{act}' collapsed to '{}'",
            cue.primitive
        );
        if cue.channel == ActionChannel::Additive {
            leaked.push(*act);
        }
        // Determinism check
        let cue_repeat = ActionVocabulary::resolve_activity("wolf", act, (idx as u64) + 101);
        assert_eq!(cue, cue_repeat, "non-deterministic cue for '{act}'");
    }
    assert!(
        leaked.is_empty(),
        "ActivityMatrix activities leaked to generic ActionChannel::Additive: {:?}",
        leaked
    );

    // All 25 clade life cues also resolve without leaking to Additive
    assert_eq!(CLADE_LIFE_CUES.len(), 25);
    for (idx, cue_key) in CLADE_LIFE_CUES.iter().enumerate() {
        let cue = ActionVocabulary::resolve_activity("goblin", cue_key, idx as u64 + 7);
        assert_ne!(
            cue.channel,
            ActionChannel::Additive,
            "clade life cue '{cue_key}' leaked to generic Additive"
        );
    }
}

#[test]
fn family_intelligence_tier_aligns_with_bindings_and_excludes_dragonfly() {
    // High sapient & dragons (excluding dragonfly / drake / wyvern)
    for fam in ["bandit", "human", "elf", "dwarf", "vampire", "dryad", "dragonkin", "dragon"] {
        assert_eq!(
            ActionVocabulary::family_intelligence_tier(fam),
            IntelligenceTier::High,
            "expected High tier for '{fam}'"
        );
    }

    // Medium tribal/camp species previously drifted to Instinct/Low
    for fam in [
        "troll",
        "catfolk",
        "goatman",
        "minotaur",
        "satyr",
        "goblin",
        "kobold",
        "orc",
        "boarfolk",
        "lizardfolk",
        "werewolf",
        "antfolk",
        "ogre",
        "harpy",
        "treant",
    ] {
        assert_eq!(
            ActionVocabulary::family_intelligence_tier(fam),
            IntelligenceTier::Medium,
            "expected Medium tier for '{fam}'"
        );
    }

    // Low warm-blooded / avian / amphibian / livestock beasts
    for fam in [
        "chicken",
        "duck",
        "sparrow",
        "sheep",
        "pig",
        "cattle",
        "frog",
        "wolf",
        "bear",
        "deer",
        "cat",
        "horse",
        "giant_bat",
        "giant_rat",
        "wyvern",
        "drake",
    ] {
        assert_eq!(
            ActionVocabulary::family_intelligence_tier(fam),
            IntelligenceTier::Low,
            "expected Low tier for '{fam}'"
        );
    }

    // Instinct overrides: dragonfly explicitly excluded from dragon!
    for fam in [
        "dragonfly",
        "azure_dragonfly",
        "slime",
        "skeleton",
        "zombie",
        "ghoul",
        "ghost",
        "cave_spider",
        "sand_crab",
        "brook_fish",
        "fire_elemental",
        "ice_elemental",
        "man_eating_plant",
    ] {
        assert_eq!(
            ActionVocabulary::family_intelligence_tier(fam),
            IntelligenceTier::Instinct,
            "expected Instinct tier for '{fam}'"
        );
    }
}

#[test]
fn mass_scaled_attack_windup_and_height_normalized_lunge_prevent_sink_and_collapse() {
    let goblin = ActionVocabulary::clade_profile("goblin");
    let ogre = ActionVocabulary::clade_profile("ogre");
    let frog = ActionVocabulary::clade_profile("frog");

    assert!(
        ogre.windup_sec >= goblin.windup_sec * 1.45,
        "expected ogre windup ({:.3}s) >= 1.45x goblin ({:.3}s)",
        ogre.windup_sec,
        goblin.windup_sec
    );
    assert!(ogre.mass_scale > goblin.mass_scale * 1.45);
    assert!(
        (0.5..=2.2).contains(&goblin.mass_scale)
            && (0.5..=2.2).contains(&ogre.mass_scale)
            && (0.5..=2.2).contains(&frog.mass_scale)
    );

    // Frog is tiny (~0.12m); windup drop must be height-normalized (zero underground sink)
    assert!(
        frog.max_windup_drop_frac <= 0.16,
        "frog drop fraction {:.3} exceeds safe 0.16*H ceiling",
        frog.max_windup_drop_frac
    );
    assert!(
        frog.max_windup_drop_m <= frog.body_height_m * 0.20,
        "frog windup drop {:.4}m would sink underground relative to height {:.3}m",
        frog.max_windup_drop_m,
        frog.body_height_m
    );
    assert!(
        frog.lunge_m <= frog.body_length_m * 0.55,
        "frog lunge {:.4}m overflows body length {:.3}m",
        frog.lunge_m,
        frog.body_length_m
    );
    assert!((0.28..=0.55).contains(&goblin.breath_hz));
    assert!((0.28..=0.55).contains(&ogre.breath_hz));
    assert!((0.28..=0.55).contains(&frog.breath_hz));
}

#[test]
fn seventeen_clade_repertoire_separates_life_cues_and_morphological_attack_styles() {
    assert_eq!(CreatureClade::ALL.len(), 17);
    assert_eq!(AttackStyle::ALL.len(), 16);

    // Bird (sparrow/chicken): preen + BeakPeckSpur + backward avian bend sign (-1)
    let sparrow = ActionVocabulary::clade_profile("sparrow");
    assert_eq!(sparrow.clade, CreatureClade::AvianGround);
    assert_eq!(sparrow.attack_style, AttackStyle::BeakPeckSpur);
    assert_eq!(sparrow.leg_bend_sign, -1);
    assert!(sparrow.has_life_cue("preen"));
    let bird_preen = ActionVocabulary::resolve_activity_checked("sparrow", "preen", None, 11, None);
    assert!(bird_preen.accepted);
    assert_eq!(bird_preen.cue.primitive, "preen");
    assert_eq!(bird_preen.cue.channel, ActionChannel::Wing);

    // Cow / cattle: ruminate_cud + HornButt, NEVER BearMaul!
    let cow = ActionVocabulary::clade_profile("cattle");
    assert_eq!(cow.clade, CreatureClade::BovidCaprine);
    assert_eq!(cow.attack_style, AttackStyle::HornButt);
    assert!(cow.has_life_cue("ruminate_cud"));
    assert!(!ActionVocabulary::is_attack_style_valid_for_family("cattle", AttackStyle::BearMaul));
    assert!(ActionVocabulary::is_attack_style_valid_for_family("cattle", AttackStyle::HornButt));
    let cow_cud = ActionVocabulary::resolve_activity_checked("cattle", "ruminate_cud", None, 12, None);
    assert!(cow_cud.accepted);
    let cow_maul = ActionVocabulary::resolve_activity_checked("cattle", "attack_bear_maul", None, 12, None);
    assert!(!cow_maul.accepted);
    assert!(matches!(cow_maul.reject_reason, Some(ActionRejectReason::UnsupportedAnatomy { .. })));
    assert_eq!(cow_maul.cue.primitive, "attack_horn_butt");

    // Wolf: pack_howl + play_bow + CanidLungeBite, rejects avian preen
    let wolf = ActionVocabulary::clade_profile("wolf");
    assert_eq!(wolf.clade, CreatureClade::Canid);
    assert_eq!(wolf.attack_style, AttackStyle::CanidLungeBite);
    assert!(wolf.has_life_cue("pack_howl"));
    assert!(wolf.has_life_cue("play_bow"));
    let wolf_howl = ActionVocabulary::resolve_activity_checked("wolf", "pack_howl", None, 13, None);
    assert!(wolf_howl.accepted);
    assert_eq!(wolf_howl.cue.primitive, "pack_howl");
    let wolf_preen = ActionVocabulary::resolve_activity_checked("wolf", "preen", None, 13, None);
    assert!(!wolf_preen.accepted);
    assert!(matches!(
        wolf_preen.reject_reason,
        Some(ActionRejectReason::UnsupportedAnatomy { ref missing_part }) if missing_part == "wings"
    ));

    // Goblin: bicker_quarrel + dance + NimbleStab
    let goblin = ActionVocabulary::clade_profile("goblin");
    assert_eq!(goblin.clade, CreatureClade::TribalHumanoid);
    assert_eq!(goblin.attack_style, AttackStyle::NimbleStab);
    assert!(goblin.has_life_cue("bicker_quarrel"));
    assert!(goblin.has_life_cue("dance"));
    let gob_bicker = ActionVocabulary::resolve_activity_checked("goblin", "bicker_quarrel", None, 14, None);
    assert!(gob_bicker.accepted);
    let gob_atk = ActionVocabulary::resolve_clade_attack("goblin", 14);
    assert_eq!(gob_atk.primitive, "attack_nimble_stab");
    assert_eq!(gob_atk.channel, ActionChannel::Combat);

    // Additional clade spot checks spanning all 16 AttackStyle variants
    let expected_styles = [
        ("deer", AttackStyle::AntlerGore, "antler_display"),
        ("cattle", AttackStyle::HornButt, "ruminate_cud"),
        ("horse", AttackStyle::HoofKick, "hoof_paw_ground"),
        ("bear", AttackStyle::BearMaul, "bipedal_stand_roar"),
        ("wolf", AttackStyle::CanidLungeBite, "pack_howl"),
        ("cat", AttackStyle::FelinePounceRake, "hiss_arch_back"),
        ("wild_boar", AttackStyle::TuskGore, "snout_root_soil"),
        ("chicken", AttackStyle::BeakPeckSpur, "rooster_crow"),
        ("eagle", AttackStyle::RaptorTalonDive, "preen"),
        ("cave_spider", AttackStyle::SpiderFangStab, "web_weave"),
        ("frog", AttackStyle::TongueSnap, "throat_sac_croak"),
        ("slime", AttackStyle::SlimeBodySlam, "doze"),
        ("brook_fish", AttackStyle::TailWhip, "tail_swish"),
        ("ogre", AttackStyle::ClubOverhead, "chest_beat_roar"),
        ("goblin", AttackStyle::NimbleStab, "bicker_quarrel"),
        ("skeleton", AttackStyle::ShieldBash, "bone_rattle_idle"),
    ];
    for (fam, style, cue_key) in expected_styles {
        let p = ActionVocabulary::clade_profile(fam);
        assert_eq!(p.attack_style, style, "wrong AttackStyle for '{fam}'");
        let checked = ActionVocabulary::resolve_activity_checked(fam, cue_key, None, 99, None);
        assert!(checked.accepted, "expected '{fam}' to accept clade cue '{cue_key}'");
    }
}
