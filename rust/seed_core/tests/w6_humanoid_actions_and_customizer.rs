//! Integration verification suite for W6-2:
//! - 8-axis Character V2 AppearanceRecipeV2 / AppearanceDraft parity & fail-closed validation
//! - 68-action Humanoid Player & NPC Action Repertoire (zero Additive leaks)
//! - Deterministic `choreograph_npc_action` across 16 professions, 5 schedule phases,
//!   inclement rain/cold weather, player proximity greeting, dialogue, and injury fallback
//! - Refined `motion_v2` humanoid bipedal foot-roll, crouch-walk/jog cadence,
//!   3-hit melee combo timeline metadata, and life/social posture transition safety.

use std::collections::{BTreeMap, BTreeSet};

use seed_core::action_timeline::ActionPhase;
use seed_core::action_vocab::{
    ActionChannel, ActionVocabulary, HUMANOID_ACTION_IDS, HeadLookMode, HumanoidActionCategory,
    HumanoidFacialExpression, resolve_humanoid_action,
};
use seed_core::character_v2::appearance::{
    AppearanceDraft, AppearanceError, BEARD_ALLOWLIST_8, BEARD_ALLOWLIST_12,
    EAR_HORN_ATTACHMENT_ALLOWLIST_12, EYEBROW_ALLOWLIST_8, EYE_SHAPE_ALLOWLIST_6,
    FACE_ACCESSORY_ALLOWLIST_4, FACE_ACCESSORY_ALLOWLIST_6, FACE_PRESET_ALLOWLIST_8,
    FACE_PRESET_ALLOWLIST_12, HAIRSTYLE_ALLOWLIST_9, HAIRSTYLE_ALLOWLIST_15,
    MOUTH_STYLE_ALLOWLIST_6, NOSE_STYLE_ALLOWLIST_6, PaletteSetsCatalog,
    TATTOO_SCAR_ALLOWLIST_8, TATTOO_SCAR_ALLOWLIST_14, validate_eight_axis_appearance,
};
use seed_core::character_v2::{
    AppearanceRecipeV2, BodyArchetypeV2, BodyProfileRecipe, CANONICAL_RIG_VERSION_V2,
    CHARACTER_V2_SCHEMA_VERSION, DEFAULT_EYE_SHAPE_ID, DEFAULT_MOUTH_STYLE_ID,
    DEFAULT_NOSE_STYLE_ID, EyePupilStyle,
};
use seed_core::daily_jobs::{
    NpcChoreographyContext, NpcProfession, NpcSchedulePhase, NpcSocialMood, NpcStationKind,
    SocietyWeather, choreograph_npc_action,
};
use seed_core::motion_v2::combat::{
    ELBOW_RX_MAX_RAD, ELBOW_RX_MIN_RAD, KNEE_RX_MAX_RAD, KNEE_RX_MIN_RAD,
    build_action_timeline_view, humanoid_combat_action_metas, resolve_combo_chain_next,
    resolve_humanoid_combat_action_meta,
};
use seed_core::motion_v2::gait::{
    BipedalFootRollPhase, GaitProfileCatalog, GaitSampleInput, HumanoidCadencePreset,
    evaluate_bipedal_foot_roll, evaluate_humanoid_refined_gait, humanoid_cadence_profile,
};
use seed_core::motion_v2::posture::{
    HUMANOID_LIFE_POSTURE_SPECS, evaluate_humanoid_life_posture, resolve_humanoid_life_posture,
};

fn base_eight_axis_recipe() -> AppearanceRecipeV2 {
    AppearanceRecipeV2 {
        schema_version: CHARACTER_V2_SCHEMA_VERSION,
        actor_id: "hero_w6_0001".to_string(),
        race_id: "c2_rc_race_steppe_nomad_human".to_string(),
        subrace_id: None,
        rig_version: CANONICAL_RIG_VERSION_V2.to_string(),
        rig_profile_id: Some("steppe_standard".to_string()),
        body_profile: BodyProfileRecipe {
            profile_id: "standard".to_string(),
            archetype: BodyArchetypeV2::Standard,
            height_permille: 1000,
            shoulder_permille: 1000,
            waist_permille: 1000,
            hip_permille: Some(1000),
            muscle_permille: 1000,
        },
        height_scale: 1.0,
        height_cm: 176,
        face_preset_id: "steppe_heroic_01".to_string(),
        face_style: seed_core::character_v2::default_face_style(),
        eye_shape_id: None,
        nose_style_id: None,
        mouth_style_id: None,
        hairstyle_id: "short_crop_01".to_string(),
        eyebrow_id: "straight_02".to_string(),
        beard_id: None,
        face_accessory_id: None,
        ear_horn_attachment_id: Some("human_default".to_string()),
        species_attachments: Vec::new(),
        skin_tone_hex: "#dca57c".to_string(),
        hair_color_hex: "#201916".to_string(),
        eye_iris_hex: "#a16220".to_string(),
        eye_pupil_style: EyePupilStyle::Round,
        eyebrow_color_hex: "#1e1612".to_string(),
        beard_color_hex: None,
        tattoo_scar_id: None,
        marks: Vec::new(),
        palette_ids: None,
        palette_channels: BTreeMap::new(),
        cultural_wardrobe_seed: 2026122601,
        generator_version: 1,
        revision: 1,
    }
}

#[test]
fn eight_axis_appearance_allowlists_validation_and_legacy_serde_compat() {
    assert_eq!(FACE_PRESET_ALLOWLIST_8.len(), 8);
    assert_eq!(EYE_SHAPE_ALLOWLIST_6.len(), 6);
    assert_eq!(NOSE_STYLE_ALLOWLIST_6.len(), 6);
    assert_eq!(MOUTH_STYLE_ALLOWLIST_6.len(), 6);
    assert_eq!(HAIRSTYLE_ALLOWLIST_9.len(), 9);
    assert_eq!(BEARD_ALLOWLIST_8.len(), 8);
    assert_eq!(TATTOO_SCAR_ALLOWLIST_8.len(), 8);
    assert_eq!(FACE_ACCESSORY_ALLOWLIST_4.len(), 4);
    assert_eq!(EAR_HORN_ATTACHMENT_ALLOWLIST_12.len(), 12);

    let legacy = base_eight_axis_recipe();
    // Omitted optional axes serialize away cleanly and resolve to canonical defaults.
    let serialized = serde_json::to_string(&legacy).expect("serialize legacy recipe");
    assert!(!serialized.contains("eyeShapeId"));
    assert!(!serialized.contains("noseStyleId"));
    assert!(!serialized.contains("mouthStyleId"));
    assert!(!serialized.contains("faceAccessoryId"));

    let decoded: AppearanceRecipeV2 =
        serde_json::from_str(&serialized).expect("deserialize legacy recipe");
    assert_eq!(decoded.effective_eye_shape_id(), DEFAULT_EYE_SHAPE_ID);
    assert_eq!(decoded.effective_nose_style_id(), DEFAULT_NOSE_STYLE_ID);
    assert_eq!(decoded.effective_mouth_style_id(), DEFAULT_MOUTH_STYLE_ID);
    assert_eq!(decoded.effective_face_accessory_id(), None);
    validate_eight_axis_appearance(&decoded).expect("legacy defaults must pass 8-axis check");

    // Exhaustively validate every single allowed ID across all 8 axes.
    for id in FACE_PRESET_ALLOWLIST_8 {
        let mut r = base_eight_axis_recipe();
        r.face_preset_id = id.to_string();
        assert!(validate_eight_axis_appearance(&r).is_ok(), "face {id}");
    }
    for id in EYE_SHAPE_ALLOWLIST_6 {
        let mut r = base_eight_axis_recipe();
        r.eye_shape_id = Some(id.to_string());
        assert!(validate_eight_axis_appearance(&r).is_ok(), "eye {id}");
    }
    for id in NOSE_STYLE_ALLOWLIST_6 {
        let mut r = base_eight_axis_recipe();
        r.nose_style_id = Some(id.to_string());
        assert!(validate_eight_axis_appearance(&r).is_ok(), "nose {id}");
    }
    for id in MOUTH_STYLE_ALLOWLIST_6 {
        let mut r = base_eight_axis_recipe();
        r.mouth_style_id = Some(id.to_string());
        assert!(validate_eight_axis_appearance(&r).is_ok(), "mouth {id}");
    }
    for id in HAIRSTYLE_ALLOWLIST_9 {
        let mut r = base_eight_axis_recipe();
        r.hairstyle_id = id.to_string();
        assert!(validate_eight_axis_appearance(&r).is_ok(), "hair {id}");
    }
    for id in BEARD_ALLOWLIST_8 {
        let mut r = base_eight_axis_recipe();
        r.beard_id = Some(id.to_string());
        assert!(validate_eight_axis_appearance(&r).is_ok(), "beard {id}");
    }
    for id in TATTOO_SCAR_ALLOWLIST_8 {
        let mut r = base_eight_axis_recipe();
        r.tattoo_scar_id = Some(id.to_string());
        assert!(validate_eight_axis_appearance(&r).is_ok(), "mark {id}");
    }
    for id in FACE_ACCESSORY_ALLOWLIST_4 {
        let mut r = base_eight_axis_recipe();
        r.face_accessory_id = Some(id.to_string());
        assert!(validate_eight_axis_appearance(&r).is_ok(), "acc {id}");
    }
    for id in EAR_HORN_ATTACHMENT_ALLOWLIST_12 {
        let mut r = base_eight_axis_recipe();
        r.ear_horn_attachment_id = Some(id.to_string());
        assert!(validate_eight_axis_appearance(&r).is_ok(), "ear/horn {id}");
    }

    // Fail-closed rejection checks for every axis.
    let mut bad = base_eight_axis_recipe();
    bad.face_preset_id = "bogus_face_99".to_string();
    assert_eq!(
        validate_eight_axis_appearance(&bad),
        Err(AppearanceError::UnknownFacePreset("bogus_face_99".into()))
    );

    bad = base_eight_axis_recipe();
    bad.eye_shape_id = Some("laser_eyes_99".to_string());
    assert_eq!(
        validate_eight_axis_appearance(&bad),
        Err(AppearanceError::UnknownEyeShape("laser_eyes_99".into()))
    );

    bad = base_eight_axis_recipe();
    bad.nose_style_id = Some("clown_nose_99".to_string());
    assert_eq!(
        validate_eight_axis_appearance(&bad),
        Err(AppearanceError::UnknownNoseStyle("clown_nose_99".into()))
    );

    bad = base_eight_axis_recipe();
    bad.mouth_style_id = Some("zipper_mouth_99".to_string());
    assert_eq!(
        validate_eight_axis_appearance(&bad),
        Err(AppearanceError::UnknownMouthStyle("zipper_mouth_99".into()))
    );

    bad = base_eight_axis_recipe();
    bad.hairstyle_id = "neon_mullet_99".to_string();
    assert_eq!(
        validate_eight_axis_appearance(&bad),
        Err(AppearanceError::UnknownHairstyle("neon_mullet_99".into()))
    );

    bad = base_eight_axis_recipe();
    bad.beard_id = Some("wire_beard_99".to_string());
    assert_eq!(
        validate_eight_axis_appearance(&bad),
        Err(AppearanceError::UnknownBeard("wire_beard_99".into()))
    );

    bad = base_eight_axis_recipe();
    bad.tattoo_scar_id = Some("barcode_99".to_string());
    assert_eq!(
        validate_eight_axis_appearance(&bad),
        Err(AppearanceError::UnknownTattooScar("barcode_99".into()))
    );

    bad = base_eight_axis_recipe();
    bad.face_accessory_id = Some("vr_headset_99".to_string());
    assert_eq!(
        validate_eight_axis_appearance(&bad),
        Err(AppearanceError::UnknownFaceAccessory("vr_headset_99".into()))
    );

    bad = base_eight_axis_recipe();
    bad.ear_horn_attachment_id = Some("antenna_99".to_string());
    assert_eq!(
        validate_eight_axis_appearance(&bad),
        Err(AppearanceError::UnknownEarHornAttachment("antenna_99".into()))
    );

    // AppearanceDraft supports mutating and validating all 8 axes cleanly.
    let mut draft = AppearanceDraft::begin(base_eight_axis_recipe());
    draft.set_face_preset("noble_chiseled_08");
    draft.set_eye_shape(Some("phoenix_upturned_02".to_string()));
    draft.set_nose_style(Some("aquiline_bridge_02".to_string()));
    draft.set_mouth_style(Some("slight_smirk_04".to_string()));
    draft.set_hairstyle("braided_crown_09");
    draft.set_beard(Some("sea_captain_fork_06".to_string()));
    draft.set_tattoo_scar(Some("tattoo_rune_temple_02".to_string()));
    draft.set_face_accessory(Some("acc_monocle_brass_01".to_string()));
    draft.set_ear_horn_attachment(Some("aasimar_halo_01".to_string()));
    draft.validate_eight_axes().expect("draft 8 axes valid");
    let committed = draft.commit().expect("draft commit passes contract");
    assert_eq!(committed.revision, 2);
    assert_eq!(committed.effective_eye_shape_id(), "phoenix_upturned_02");
    assert_eq!(committed.effective_face_accessory_id(), Some("acc_monocle_brass_01"));

    // PaletteSetsCatalog safely accepts optional unknown/future keys (parallel W6-1 safety).
    let future_json = r#"{
      "schemaVersion": 2,
      "catalogVersion": "2026.12.26-w6",
      "eyeShapes": [{"id": "almond_neutral_01", "weight": 10}],
      "faceAccessories": [{"id": "acc_monocle_brass_01", "weight": 5}]
    }"#;
    let parsed = PaletteSetsCatalog::from_json_str(future_json)
        .expect("PaletteSetsCatalog must tolerate optional future fields");
    assert_eq!(parsed.schema_version, 2);
}

#[test]
fn all_68_humanoid_actions_have_zero_additive_leaks_and_valid_metadata() {
    assert_eq!(HUMANOID_ACTION_IDS.len(), 68);
    assert_eq!(ActionVocabulary::humanoid_action_ids().len(), 68);

    let mut seen = BTreeSet::new();
    let mut traversal = 0usize;
    let mut combat = 0usize;
    let mut everyday = 0usize;
    let mut social = 0usize;
    for id in HUMANOID_ACTION_IDS {
        assert!(seen.insert(id), "duplicate humanoid action ID '{id}'");
        let spec = resolve_humanoid_action(id)
            .unwrap_or_else(|| panic!("missing HumanoidActionSpec for '{id}'"));
        assert_eq!(spec.action_id, id);
        assert_ne!(
            spec.primary_channel,
            ActionChannel::Additive,
            "humanoid action '{id}' leaked to ActionChannel::Additive"
        );
        assert!(!spec.default_facial_expression.as_str().is_empty());
        assert!(spec.blend_in_ms >= 50 && spec.blend_in_ms <= 800, "blend_in_ms out of range for '{id}'");
        assert!(spec.blend_out_ms <= 800, "blend_out_ms out of range for '{id}'");
        assert!(spec.locomotion_speed_cap_mps.is_finite() && spec.locomotion_speed_cap_mps >= 0.0);
        assert!(matches!(spec.loop_mode, "loop" | "hold" | "once"));

        // Verify resolve_activity also resolves cleanly without Additive leaks.
        let cue = ActionVocabulary::resolve_activity("human", id, 42);
        assert_ne!(
            cue.channel,
            ActionChannel::Additive,
            "ActionVocabulary::resolve_activity('human', '{id}') leaked to Additive"
        );
        match spec.category {
            HumanoidActionCategory::Traversal => traversal += 1,
            HumanoidActionCategory::Combat => combat += 1,
            HumanoidActionCategory::EverydayLife => everyday += 1,
            HumanoidActionCategory::Social => social += 1,
        }
    }

    assert_eq!(traversal, 15);
    assert_eq!(combat, 18);
    assert_eq!(everyday, 21);
    assert_eq!(social, 14);

    // Verify overlay compatibility flags for key postures & gestures.
    assert!(resolve_humanoid_action("sit_chair").unwrap().allows_upper_overlay);
    assert!(resolve_humanoid_action("lean_wall").unwrap().allows_upper_overlay);
    assert!(resolve_humanoid_action("walk").unwrap().allows_upper_overlay);
    assert!(!resolve_humanoid_action("death").unwrap().allows_upper_overlay);
    assert!(!resolve_humanoid_action("sleep_bed").unwrap().allows_upper_overlay);
}

#[test]
fn choreograph_npc_action_covers_professions_phases_weather_dialogue_greeting_and_injury() {
    let mut distinct_work_actions = BTreeSet::new();
    for profession in NpcProfession::ALL {
        let mut saw_sleep_or_watch = false;
        for phase in NpcSchedulePhase::ALL {
            let ctx = NpcChoreographyContext {
                profession,
                schedule_phase: phase,
                weather: SocietyWeather::Clear,
                ..NpcChoreographyContext::default()
            };
            let plan = choreograph_npc_action(&ctx);
            let spec = resolve_humanoid_action(plan.primary_action)
                .unwrap_or_else(|| panic!("invalid primary_action '{}'", plan.primary_action));
            assert_ne!(spec.primary_channel, ActionChannel::Additive);
            if let Some(ov) = plan.upper_overlay {
                assert!(spec.allows_upper_overlay, "{} must allow overlay {}", plan.primary_action, ov);
                let ov_spec = resolve_humanoid_action(ov)
                    .unwrap_or_else(|| panic!("invalid upper_overlay '{ov}'"));
                assert_ne!(ov_spec.primary_channel, ActionChannel::Additive);
            }
            assert!(plan.transition_blend_ms >= 150 && plan.transition_blend_ms <= 600);

            if phase == NpcSchedulePhase::Morning {
                distinct_work_actions.insert(plan.primary_action);
            }
            if phase == NpcSchedulePhase::Night {
                saw_sleep_or_watch = matches!(
                    plan.primary_action,
                    "sleep_bed" | "walk" | "lean_wall" | "salute_guard"
                );
            }
        }
        assert!(saw_sleep_or_watch, "missing night rest/watch for {:?}", profession);
    }
    assert!(
        distinct_work_actions.len() >= 11,
        "expected rich profession variety, got {distinct_work_actions:?}"
    );

    // Rain / cold weather responses.
    let rain_plan = choreograph_npc_action(&NpcChoreographyContext {
        profession: NpcProfession::Merchant,
        schedule_phase: NpcSchedulePhase::Midday,
        weather: SocietyWeather::Rain,
        ..NpcChoreographyContext::default()
    });
    assert_eq!(rain_plan.primary_action, "cower_rain");
    assert_eq!(rain_plan.head_look_mode, HeadLookMode::Downcast);

    let cold_plan = choreograph_npc_action(&NpcChoreographyContext {
        profession: NpcProfession::Woodcutter,
        schedule_phase: NpcSchedulePhase::Evening,
        weather: SocietyWeather::Snow,
        is_cold: true,
        ..NpcChoreographyContext::default()
    });
    assert_eq!(cold_plan.primary_action, "warm_hands_fire");
    assert_eq!(cold_plan.facial_expression, HumanoidFacialExpression::Calm);

    // Player proximity greeting.
    let guard_greet = choreograph_npc_action(&NpcChoreographyContext {
        profession: NpcProfession::Guard,
        schedule_phase: NpcSchedulePhase::Morning,
        near_player: true,
        ..NpcChoreographyContext::default()
    });
    assert_eq!(guard_greet.primary_action, "salute_guard");
    assert_eq!(guard_greet.head_look_mode, HeadLookMode::TrackPlayer);

    let scholar_greet = choreograph_npc_action(&NpcChoreographyContext {
        profession: NpcProfession::Scholar,
        schedule_phase: NpcSchedulePhase::Midday,
        near_player: true,
        ..NpcChoreographyContext::default()
    });
    assert_eq!(scholar_greet.primary_action, "bow_courtesy");

    // In-dialogue expressive overlay while seated.
    let dlg_plan = choreograph_npc_action(&NpcChoreographyContext {
        profession: NpcProfession::Innkeeper,
        schedule_phase: NpcSchedulePhase::Evening,
        station_kind: NpcStationKind::Chair,
        in_dialogue: true,
        social_mood: NpcSocialMood::Cheerful,
        variant_seed: 0,
        ..NpcChoreographyContext::default()
    });
    assert_eq!(dlg_plan.primary_action, "sit_chair");
    assert_eq!(dlg_plan.upper_overlay, Some("laugh_hearty"));
    assert_eq!(dlg_plan.head_look_mode, HeadLookMode::TrackPlayer);

    // Injured fallback overrides work/weather/dialogue safely.
    let injured_plan = choreograph_npc_action(&NpcChoreographyContext {
        profession: NpcProfession::Blacksmith,
        schedule_phase: NpcSchedulePhase::Morning,
        station_kind: NpcStationKind::Anvil,
        injured: true,
        ..NpcChoreographyContext::default()
    });
    assert_eq!(injured_plan.primary_action, "sit_ground");
    assert_eq!(injured_plan.facial_expression, HumanoidFacialExpression::Pain);

    // Determinism check.
    let det_ctx = NpcChoreographyContext {
        profession: NpcProfession::Townsfolk,
        schedule_phase: NpcSchedulePhase::Evening,
        variant_seed: 17,
        ..NpcChoreographyContext::default()
    };
    assert_eq!(choreograph_npc_action(&det_ctx), choreograph_npc_action(&det_ctx));
}

#[test]
fn motion_v2_humanoid_foot_roll_combo_timeline_and_life_postures_are_anatomically_safe() {
    let catalog = GaitProfileCatalog::load_canonical().expect("load gait catalog");
    let humanoid = catalog.resolve_species("humanoid").expect("humanoid profile");

    // 1. Bipedal foot-roll cycles cleanly across heel-strike, midstance, toe-off, and swing.
    let mut saw_phases = BTreeSet::new();
    for i in 0..64 {
        let local_phase = (i as f64) / 64.0;
        let roll = evaluate_bipedal_foot_roll(local_phase, 0.62, HumanoidCadencePreset::Walk);
        assert!(roll.ankle_pitch_rad.is_finite() && (-0.85..=0.85).contains(&roll.ankle_pitch_rad));
        assert!(roll.knee_flex_bias_rad >= 0.0);
        if roll.phase_kind == BipedalFootRollPhase::Swing {
            assert_eq!(roll.heel_contact_weight, 0.0);
            assert_eq!(roll.ball_contact_weight, 0.0);
            assert_eq!(roll.toe_contact_weight, 0.0);
        }
        saw_phases.insert(format!("{:?}", roll.phase_kind));
    }
    assert_eq!(saw_phases.len(), 4, "must traverse all 4 foot-roll phases");

    // Crouch-walk drops pelvis and keeps knees strictly >= 0 (bendSign = +1).
    let crouch = humanoid_cadence_profile(HumanoidCadencePreset::CrouchWalk);
    let jog = humanoid_cadence_profile(HumanoidCadencePreset::Jog);
    assert!(crouch.crouch_pelvis_drop_m > jog.crouch_pelvis_drop_m);
    assert!(jog.nominal_speed_mps > crouch.nominal_speed_mps);

    let (crouch_sample, crouch_rolls) = evaluate_humanoid_refined_gait(
        humanoid,
        &GaitSampleInput {
            phase: 0.25,
            speed_mps: crouch.nominal_speed_mps,
            ..GaitSampleInput::default()
        },
        HumanoidCadencePreset::CrouchWalk,
    )
    .expect("crouch walk evaluation");
    assert!(crouch_sample.pelvis_delta_m[1] < -0.15);
    assert_eq!(crouch_rolls.len(), 2);
    for side in ["shin.L", "shin.R"] {
        let rx = crouch_sample.rotations_euler_rad[side][0];
        assert!(rx >= 0.0 && rx <= KNEE_RX_MAX_RAD as f64, "{side} knee rx={rx}");
    }

    // 2. 3-hit melee combo chaining, heavy_cleave, draw/sheathe, potion, knockdown/get_up.
    assert_eq!(humanoid_combat_action_metas().len(), 9);
    assert_eq!(resolve_combo_chain_next("combo_slash_1", 320), Some("combo_slash_2"));
    assert_eq!(resolve_combo_chain_next("combo_slash_1", 100), None);
    assert_eq!(resolve_combo_chain_next("combo_slash_2", 340), Some("combo_slash_3"));
    assert_eq!(resolve_combo_chain_next("combo_slash_3", 400), None);
    assert_eq!(resolve_combo_chain_next("knockdown", 760), Some("get_up"));

    for meta in humanoid_combat_action_metas() {
        assert!(meta.peak_elbow_rx_rad >= ELBOW_RX_MIN_RAD && meta.peak_elbow_rx_rad <= ELBOW_RX_MAX_RAD);
        assert!(meta.peak_knee_rx_rad >= KNEE_RX_MIN_RAD && meta.peak_knee_rx_rad <= KNEE_RX_MAX_RAD);
        assert!(meta.windup_ms > 0 && meta.active_ms > 0 && meta.recovery_ms > 0);
        let tl_active = build_action_timeline_view(meta, 7, 1000, 1000 + meta.windup_ms + 10);
        assert_eq!(tl_active.phase, ActionPhase::Active);
        assert!(tl_active.validate().is_ok());
    }
    let heavy = resolve_humanoid_combat_action_meta("heavy_cleave").expect("heavy_cleave");
    assert!(heavy.damage_multiplier > 1.5);

    // 3. Life/social posture transition specs evaluate safely with zero NaN and valid ROM.
    assert_eq!(HUMANOID_LIFE_POSTURE_SPECS.len(), 8);
    for spec in HUMANOID_LIFE_POSTURE_SPECS {
        assert!(resolve_humanoid_life_posture(spec.action_id).is_some());
        assert!(spec.blend_in_ms >= 200 && spec.blend_out_ms >= 200);
        assert!(spec.knee_rx_rad >= KNEE_RX_MIN_RAD && spec.knee_rx_rad <= KNEE_RX_MAX_RAD);
        assert!(spec.elbow_l_rx_rad >= ELBOW_RX_MIN_RAD && spec.elbow_l_rx_rad <= ELBOW_RX_MAX_RAD);
        assert!(spec.elbow_r_rx_rad >= ELBOW_RX_MIN_RAD && spec.elbow_r_rx_rad <= ELBOW_RX_MAX_RAD);

        let mid_frame = evaluate_humanoid_life_posture(spec.action_id, 180, 0.0, Some(0.48))
            .expect("mid transition pose frame");
        assert!(mid_frame.validate().is_ok());
        let settled_frame = evaluate_humanoid_life_posture(
            spec.action_id,
            u64::from(spec.blend_in_ms) + 250,
            0.0,
            Some(0.48),
        )
        .expect("settled pose frame");
        assert!(settled_frame.validate().is_ok());
        assert!(settled_frame.diagnostics.max_contact_residual_m <= 0.001);
    }
}

#[test]
fn expanded_wave5b1_allowlists_accept_all_canonical_ids_and_reject_invalid_ids_fail_closed() {
    assert_eq!(FACE_PRESET_ALLOWLIST_12.len(), 12);
    assert_eq!(HAIRSTYLE_ALLOWLIST_15.len(), 15);
    assert_eq!(BEARD_ALLOWLIST_12.len(), 12);
    assert_eq!(EYEBROW_ALLOWLIST_8.len(), 8);
    assert_eq!(TATTOO_SCAR_ALLOWLIST_14.len(), 14);
    assert_eq!(FACE_ACCESSORY_ALLOWLIST_6.len(), 6);

    // Every canonical ID in all 6 expanded allowlists is unique and non-empty.
    for (name, slice) in [
        ("FACE_PRESET_ALLOWLIST_12", FACE_PRESET_ALLOWLIST_12.as_slice()),
        ("HAIRSTYLE_ALLOWLIST_15", HAIRSTYLE_ALLOWLIST_15.as_slice()),
        ("BEARD_ALLOWLIST_12", BEARD_ALLOWLIST_12.as_slice()),
        ("EYEBROW_ALLOWLIST_8", EYEBROW_ALLOWLIST_8.as_slice()),
        ("TATTOO_SCAR_ALLOWLIST_14", TATTOO_SCAR_ALLOWLIST_14.as_slice()),
        ("FACE_ACCESSORY_ALLOWLIST_6", FACE_ACCESSORY_ALLOWLIST_6.as_slice()),
    ] {
        let mut unique = BTreeSet::new();
        for id in slice {
            assert!(!id.is_empty(), "{name} contains empty ID");
            assert!(unique.insert(*id), "{name} contains duplicate ID '{id}'");
        }
    }

    // All 12 face presets accepted (including 4 Wave 5B-1 presets).
    for id in FACE_PRESET_ALLOWLIST_12 {
        let mut r = base_eight_axis_recipe();
        r.face_preset_id = id.to_string();
        assert_eq!(validate_eight_axis_appearance(&r), Ok(()), "face preset {id}");
    }
    let mut bad_face = base_eight_axis_recipe();
    bad_face.face_preset_id = "invalid_face_preset_99".to_string();
    assert_eq!(
        validate_eight_axis_appearance(&bad_face),
        Err(AppearanceError::UnknownFacePreset("invalid_face_preset_99".into()))
    );

    // All 15 hairstyles accepted, invalid hairstyle rejected fail-closed.
    for id in HAIRSTYLE_ALLOWLIST_15 {
        let mut r = base_eight_axis_recipe();
        r.hairstyle_id = id.to_string();
        assert_eq!(validate_eight_axis_appearance(&r), Ok(()), "hairstyle {id}");
    }
    let mut bad_hair = base_eight_axis_recipe();
    bad_hair.hairstyle_id = "invalid_hairstyle_99".to_string();
    assert_eq!(
        validate_eight_axis_appearance(&bad_hair),
        Err(AppearanceError::UnknownHairstyle("invalid_hairstyle_99".into()))
    );

    // All 12 beards accepted, invalid beard rejected fail-closed.
    for id in BEARD_ALLOWLIST_12 {
        let mut r = base_eight_axis_recipe();
        r.beard_id = Some(id.to_string());
        assert_eq!(validate_eight_axis_appearance(&r), Ok(()), "beard {id}");
    }
    let mut bad_beard = base_eight_axis_recipe();
    bad_beard.beard_id = Some("invalid_beard_99".to_string());
    assert_eq!(
        validate_eight_axis_appearance(&bad_beard),
        Err(AppearanceError::UnknownBeard("invalid_beard_99".into()))
    );

    // All 8 eyebrows are present in EYEBROW_ALLOWLIST_8 and accepted on recipes;
    // validate membership fail-closed against the exported allowlist constant.
    for id in EYEBROW_ALLOWLIST_8 {
        let mut r = base_eight_axis_recipe();
        r.eyebrow_id = id.to_string();
        assert_eq!(validate_eight_axis_appearance(&r), Ok(()), "eyebrow {id}");
    }
    assert!(!EYEBROW_ALLOWLIST_8.contains(&"invalid_eyebrow_99"));

    // All 14 somatic/facial marks accepted, invalid mark rejected fail-closed.
    for id in TATTOO_SCAR_ALLOWLIST_14 {
        let mut r = base_eight_axis_recipe();
        r.tattoo_scar_id = Some(id.to_string());
        assert_eq!(validate_eight_axis_appearance(&r), Ok(()), "tattoo/scar {id}");
    }
    let mut bad_mark = base_eight_axis_recipe();
    bad_mark.tattoo_scar_id = Some("invalid_mark_99".to_string());
    assert_eq!(
        validate_eight_axis_appearance(&bad_mark),
        Err(AppearanceError::UnknownTattooScar("invalid_mark_99".into()))
    );

    // All 6 face accessories accepted (including acc_iron_halfmask_01 and acc_scholar_spectacles_01).
    for id in FACE_ACCESSORY_ALLOWLIST_6 {
        let mut r = base_eight_axis_recipe();
        r.face_accessory_id = Some(id.to_string());
        assert_eq!(validate_eight_axis_appearance(&r), Ok(()), "face accessory {id}");
    }
    let mut bad_acc = base_eight_axis_recipe();
    bad_acc.face_accessory_id = Some("invalid_accessory_99".to_string());
    assert_eq!(
        validate_eight_axis_appearance(&bad_acc),
        Err(AppearanceError::UnknownFaceAccessory("invalid_accessory_99".into()))
    );

    // Verify AppearanceDraft commits new Wave 5B-1 / Wave 1D selections cleanly.
    let mut draft = AppearanceDraft::begin(base_eight_axis_recipe());
    draft.set_face_preset("veteran_weathered_09");
    draft.set_hairstyle("elder_receding_15");
    draft.set_beard(Some("alpine_hermit_11".to_string()));
    draft.set_tattoo_scar(Some("mark_astral_starchart_01".to_string()));
    draft.set_face_accessory(Some("acc_iron_halfmask_01".to_string()));
    assert_eq!(draft.validate_eight_axes(), Ok(()));
    let committed = match draft.commit() {
        Ok(recipe) => recipe,
        Err(err) => panic!("expanded Wave 5B-1 draft commit failed: {err:?}"),
    };
    assert_eq!(committed.face_preset_id, "veteran_weathered_09");
    assert_eq!(committed.hairstyle_id, "elder_receding_15");
    assert_eq!(committed.beard_id.as_deref(), Some("alpine_hermit_11"));
    assert_eq!(committed.tattoo_scar_id.as_deref(), Some("mark_astral_starchart_01"));
    assert_eq!(committed.effective_face_accessory_id(), Some("acc_iron_halfmask_01"));

    // Confirm acc_scholar_spectacles_01 also commits via AppearanceDraft.
    let mut scholar_draft = AppearanceDraft::begin(committed);
    scholar_draft.set_face_preset("ethereal_serene_12");
    scholar_draft.set_face_accessory(Some("acc_scholar_spectacles_01".to_string()));
    let scholar = match scholar_draft.commit() {
        Ok(recipe) => recipe,
        Err(err) => panic!("scholar spectacles draft commit failed: {err:?}"),
    };
    assert_eq!(scholar.face_preset_id, "ethereal_serene_12");
    assert_eq!(scholar.effective_face_accessory_id(), Some("acc_scholar_spectacles_01"));
}
