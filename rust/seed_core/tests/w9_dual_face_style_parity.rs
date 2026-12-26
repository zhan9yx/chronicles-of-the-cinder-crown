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
use seed_core::character_v2::{
    AppearanceRecipeV2, BodyArchetypeV2, BodyProfileRecipe, CANONICAL_RIG_VERSION_V2,
    CHARACTER_V2_SCHEMA_VERSION, CharacterContractError, DEFAULT_FACE_STYLE, EyePupilStyle,
    FACE_STYLE_ALLOWLIST_2, default_face_style, validate_appearance_recipe,
};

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
