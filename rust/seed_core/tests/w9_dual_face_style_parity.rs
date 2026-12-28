//! Integration verification suite for Wave 9-2:
//! Dual Face Style (`faceStyle: "sculpted_c3" | "planar_noir"`) parity in `seed_core`.
//!
//! Verifies:
//! - Legacy JSON recipes without `faceStyle` deserialize cleanly to `"sculpted_c3"`
//! - Explicit `"sculpted_c3"` and `"planar_noir"` round-trip through serde, `validate_appearance_recipe`,
//!   `validate_eight_axis_appearance`, `AppearanceDraft`, and `CharacterIdentityStore`
//! - Fail-closed deterministic rejection of unknown/empty/uppercase face styles
//! - `AppearanceDraft::set_face_style` commit/cancel rollback semantics

use std::collections::BTreeMap;

use serde_json::json;

use seed_core::character_v2::appearance::{
    AppearanceDraft, AppearanceError, validate_eight_axis_appearance,
};
use seed_core::character_v2::transactions::{AppearanceEditOp, AppearancePatch};
use seed_core::character_v2::{
    AppearanceRecipeV2, BodyArchetypeV2, BodyProfileRecipe, CANONICAL_RIG_VERSION_V2,
    CHARACTER_V2_SCHEMA_VERSION, CharacterContractError, DEFAULT_FACE_STYLE, EyePupilStyle,
    FACE_STYLE_ALLOWLIST_2, default_face_style, validate_appearance_recipe,
};
use seed_core::seed_subsystem_bridge::SeedSubsystemHub;

fn sample_recipe(face_style: &str) -> AppearanceRecipeV2 {
    AppearanceRecipeV2 {
        schema_version: CHARACTER_V2_SCHEMA_VERSION,
        actor_id: "hero_w9_dual_face".to_string(),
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
        face_style: face_style.to_string(),
        eye_shape_id: Some("phoenix_upturned_02".to_string()),
        nose_style_id: Some("aquiline_bridge_02".to_string()),
        mouth_style_id: Some("slight_smirk_04".to_string()),
        hairstyle_id: "short_crop_01".to_string(),
        eyebrow_id: "straight_02".to_string(),
        beard_id: None,
        face_accessory_id: Some("acc_monocle_brass_01".to_string()),
        ear_horn_attachment_id: Some("human_default".to_string()),
        species_attachments: Vec::new(),
        skin_tone_hex: "#dca57c".to_string(),
        hair_color_hex: "#201916".to_string(),
        eye_iris_hex: "#3b80b8".to_string(),
        eye_pupil_style: EyePupilStyle::Round,
        eyebrow_color_hex: "#1e1612".to_string(),
        beard_color_hex: None,
        tattoo_scar_id: None,
        marks: Vec::new(),
        palette_ids: None,
        palette_channels: BTreeMap::new(),
        cultural_wardrobe_seed: 2026122609,
        generator_version: 1,
        revision: 1,
    }
}

#[test]
fn legacy_recipe_without_face_style_defaults_to_sculpted_c3() {
    assert_eq!(DEFAULT_FACE_STYLE, "sculpted_c3");
    assert_eq!(default_face_style(), "sculpted_c3");
    assert_eq!(FACE_STYLE_ALLOWLIST_2, ["sculpted_c3", "planar_noir"]);

    let legacy_json = json!({
        "schemaVersion": 2,
        "actorId": "legacy_hero_001",
        "raceId": "c2_rc_race_morningstar_human",
        "rigVersion": CANONICAL_RIG_VERSION_V2,
        "bodyProfile": {
            "profileId": "standard",
            "archetype": "standard",
            "heightPermille": 1000,
            "shoulderPermille": 1000,
            "waistPermille": 1000,
            "hipPermille": 1000,
            "musclePermille": 1000
        },
        "heightScale": 1.0,
        "heightCm": 176,
        "facePresetId": "heartland_oval_03",
        "hairstyleId": "short_crop_01",
        "eyebrowId": "straight_02",
        "beardId": null,
        "earHornAttachmentId": "human_default",
        "skinToneHex": "#ebc29e",
        "hairColorHex": "#4b3324",
        "eyeIrisHex": "#3b80b8",
        "eyePupilStyle": "round",
        "eyebrowColorHex": "#3a2518",
        "tattooScarId": null,
        "culturalWardrobeSeed": 123456,
        "generatorVersion": 1,
        "revision": 3
    });

    let decoded: AppearanceRecipeV2 =
        serde_json::from_value(legacy_json).expect("legacy recipe must deserialize");
    assert_eq!(decoded.face_style, "sculpted_c3");
    assert_eq!(decoded.effective_face_style(), "sculpted_c3");
    validate_appearance_recipe(&decoded).expect("legacy default passes contract");
    validate_eight_axis_appearance(&decoded).expect("legacy default passes 8-axis check");
}

#[test]
fn dual_face_styles_round_trip_and_reject_invalid_values_fail_closed() {
    for style in FACE_STYLE_ALLOWLIST_2 {
        let recipe = sample_recipe(style);
        validate_appearance_recipe(&recipe).unwrap_or_else(|e| panic!("style {style} failed: {e:?}"));
        validate_eight_axis_appearance(&recipe).unwrap_or_else(|e| panic!("8-axis {style} failed: {e:?}"));

        let encoded = serde_json::to_string(&recipe).expect("serialize recipe");
        assert!(
            encoded.contains(&format!("\"faceStyle\":\"{style}\"")),
            "camelCase faceStyle missing from serialized JSON"
        );
        let decoded: AppearanceRecipeV2 = serde_json::from_str(&encoded).expect("deserialize recipe");
        assert_eq!(decoded, recipe);
        assert_eq!(decoded.effective_face_style(), style);
    }

    for invalid in ["", "planar", "SCULPTED_C3", "option_a", "anime_face_99"] {
        let bad = sample_recipe(invalid);
        let contract_errs = validate_appearance_recipe(&bad)
            .expect_err(&format!("expected invalid faceStyle '{invalid}' to fail contract"));
        assert!(
            contract_errs
                .iter()
                .any(|e| matches!(e, CharacterContractError::InvalidFaceStyle { found } if found == invalid)),
            "missing InvalidFaceStyle error for '{invalid}': {contract_errs:?}"
        );
        assert_eq!(
            validate_eight_axis_appearance(&bad),
            Err(AppearanceError::UnknownFaceStyle(invalid.to_string()))
        );
    }
}

#[test]
fn appearance_draft_supports_live_face_style_toggle_commit_and_cancel() {
    let original = sample_recipe("sculpted_c3");

    // Cancel discards planar_noir toggle without mutating original
    let mut cancelled_draft = AppearanceDraft::begin(original.clone());
    cancelled_draft.set_face_style("planar_noir");
    assert!(cancelled_draft.is_dirty());
    assert_eq!(cancelled_draft.working().effective_face_style(), "planar_noir");
    let restored = cancelled_draft.cancel();
    assert_eq!(restored.face_style, "sculpted_c3");
    assert_eq!(restored.revision, original.revision);

    // Commit persists planar_noir cleanly and bumps revision
    let mut commit_draft = AppearanceDraft::begin(original.clone());
    commit_draft.set_face_style("planar_noir");
    commit_draft.validate_eight_axes().expect("planar_noir draft valid");
    let committed = commit_draft.commit().expect("planar_noir commit succeeds");
    assert_eq!(committed.face_style, "planar_noir");
    assert_eq!(committed.revision, original.revision + 1);
    assert_eq!(committed.effective_eye_shape_id(), "phoenix_upturned_02");
    assert_eq!(committed.effective_nose_style_id(), "aquiline_bridge_02");
    assert_eq!(committed.effective_mouth_style_id(), "slight_smirk_04");
    assert_eq!(committed.effective_face_accessory_id(), Some("acc_monocle_brass_01"));

    // Invalid faceStyle blocks commit fail-closed
    let mut bad_draft = AppearanceDraft::begin(committed.clone());
    bad_draft.set_face_style("bogus_style");
    assert!(bad_draft.validate_eight_axes().is_err());
    assert!(bad_draft.commit().is_err());
}

#[test]
fn appearance_patch_supports_dual_face_style_and_facial_axes_via_hub() {
    let mut hub = SeedSubsystemHub::new_from_seed(20261227);
    let initial = sample_recipe("sculpted_c3");
    hub.register_character_v2(initial.clone())
        .expect("register hero for patch parity test");

    // 1. Patch faceStyle sculpted_c3 -> planar_noir plus all 4 facial axes via hub.
    let patch_to_planar: AppearancePatch = serde_json::from_value(json!({
        "faceStyle": "planar_noir",
        "eyeShapeId": "deep_hooded_03",
        "noseStyleId": "broad_hearth_03",
        "mouthStyleId": "firm_stern_03",
        "faceAccessoryId": "acc_eyepatch_left_01"
    }))
    .expect("deserialize camelCase AppearancePatch");

    let (rcpt1, replay1) = hub
        .update_character_appearance(
            "cmd_hub_patch_planar_01",
            &initial.actor_id,
            Some(1),
            AppearanceEditOp::Patch(patch_to_planar),
        )
        .expect("hub patch planar_noir succeeds");
    assert!(!replay1);
    assert_eq!(rcpt1.committed_revision, 2);

    let view1 = hub
        .get_character_appearance(&initial.actor_id)
        .expect("query hero after patch");
    assert_eq!(view1.recipe.face_style, "planar_noir");
    assert_eq!(view1.recipe.effective_eye_shape_id(), "deep_hooded_03");
    assert_eq!(view1.recipe.effective_nose_style_id(), "broad_hearth_03");
    assert_eq!(view1.recipe.effective_mouth_style_id(), "firm_stern_03");
    assert_eq!(
        view1.recipe.effective_face_accessory_id(),
        Some("acc_eyepatch_left_01")
    );
    validate_eight_axis_appearance(&view1.recipe).expect("patched recipe passes 8-axis validation");

    // 2. Patch faceStyle planar_noir -> sculpted_c3 and clear faceAccessoryId via JSON null.
    let patch_to_c3: AppearancePatch = serde_json::from_value(json!({
        "faceStyle": "sculpted_c3",
        "faceAccessoryId": null
    }))
    .expect("deserialize clear AppearancePatch");
    let (rcpt2, _) = hub
        .update_character_appearance(
            "cmd_hub_patch_c3_02",
            &initial.actor_id,
            Some(2),
            AppearanceEditOp::Patch(patch_to_c3),
        )
        .expect("hub patch back to sculpted_c3 succeeds");
    assert_eq!(rcpt2.committed_revision, 3);

    let view2 = hub
        .get_character_appearance(&initial.actor_id)
        .expect("query hero after second patch");
    assert_eq!(view2.recipe.face_style, "sculpted_c3");
    assert_eq!(view2.recipe.effective_face_accessory_id(), None);
    assert_eq!(view2.recipe.effective_eye_shape_id(), "deep_hooded_03");

    // 3. Invalid faceStyle patch fails closed with zero state mutation.
    let digest_before = view2.record_digest.clone();
    let bad_err = hub
        .update_character_appearance(
            "cmd_hub_patch_bad_style_03",
            &initial.actor_id,
            Some(3),
            AppearanceEditOp::Patch(AppearancePatch {
                face_style: Some("unsupported_style_99".to_string()),
                ..Default::default()
            }),
        )
        .expect_err("invalid faceStyle patch must fail closed");
    assert_eq!(bad_err.error_code(), "appearance_contract_violation");

    let view_after = hub
        .get_character_appearance(&initial.actor_id)
        .expect("query hero after rejected patch");
    assert_eq!(view_after.appearance_revision, 3);
    assert_eq!(view_after.record_digest, digest_before);
    assert_eq!(view_after.recipe.face_style, "sculpted_c3");
}

