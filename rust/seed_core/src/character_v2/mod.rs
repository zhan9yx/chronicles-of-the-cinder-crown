//! Modular Character Identity & Composable Wardrobe Contract (`character_v2`, WP-AC02).
//!
//! Provides deterministic, fail-closed validation and resolution helpers across
//! `AppearanceRecipeV2`, `EquipmentLoadout`, `GarmentDescriptorV2`, `FitReport`,
//! and `PreparedLoadout`, preserving 100% compatibility with all 7 live Wave-8B
//! `hostSlot`s, 4 Opt tiers, 20+5 bones, 18 `bodyMask` regions, 9 base sockets +
//! 8 extension anchors, and dedicated hair-vs-headwear separation.

pub mod appearance;
pub mod body_cage;
pub mod clearance;
pub mod diversity;
pub mod fit;
pub mod garment_fit;
pub mod generator;
pub mod hero_fit;
pub mod identity_store;
pub mod loadout;
pub mod migration;
pub mod transactions;
pub mod types;

pub use garment_fit::{
    evaluate_body_occlusion, evaluate_garment_fit, fit_garment, AnatomicalLandmarks,
    BodyCage as GarmentBodyCage, BodyOcclusionReport, BoneCageSegment, BoneLocalTransform,
    EquipmentLayer, EquippedLayerEnvelope, EquippedLayers, FitFailure, FittedGarment,
    GarmentBonePart, GarmentFitStatus, GarmentFitVerdict, GarmentRigidity, GarmentSlot,
    GarmentTemplate, GarmentVoxelSample, JointPoseKind, LayeredFitProof, Morphology,
    OcclusionRejectionReason, ProtectedOrganKind, ProtectedOrganRegion, RawIntersectionDiagnostic,
    RegionOcclusionProof, SpeciesCagePreset, SurfaceMaskClass, SurfaceRegionClassification,
};
pub use types::*;

use std::collections::{BTreeMap, BTreeSet};

const ALLOWED_EXTENSION_AND_MARK_ANCHORS: [&str; 13] = [
    "head.scalp",
    "head.beard",
    "head.ear.L",
    "head.ear.R",
    "head.horn.L",
    "head.horn.R",
    "face.cheek.L",
    "face.cheek.R",
    "head.crown",
    "head.face",
    "back.high",
    "back.low",
    "pelvis",
];

/// Returns `true` when `value` matches the canonical slug pattern `^[a-z0-9][a-z0-9_.:-]{1,95}$`.
pub fn is_valid_slug(value: &str) -> bool {
    let bytes = value.as_bytes();
    if bytes.len() < 2 || bytes.len() > 96 {
        return false;
    }
    let first = bytes[0];
    if !(first.is_ascii_lowercase() || first.is_ascii_digit()) {
        return false;
    }
    bytes.iter().all(|&b| {
        b.is_ascii_lowercase()
            || b.is_ascii_digit()
            || matches!(b, b'_' | b'.' | b':' | b'-')
    })
}

/// Returns `true` when `value` is a strict 7-character `#rrggbb` hex color.
pub fn is_valid_hex_color(value: &str) -> bool {
    let bytes = value.as_bytes();
    bytes.len() == 7
        && bytes[0] == b'#'
        && bytes[1..].iter().all(|b| b.is_ascii_hexdigit())
}

/// Checks text hygiene: rejects spaced middle dot (`' \u00b7 '` / `'\u00b7 '`) and emoji ranges.
pub fn contains_forbidden_text_hygiene(value: &str) -> bool {
    let chars: Vec<char> = value.chars().collect();
    for (idx, &ch) in chars.iter().enumerate() {
        if ch == '\u{00B7}' {
            let prev_ws = idx > 0 && chars[idx - 1].is_whitespace();
            let next_ws = idx + 1 < chars.len() && chars[idx + 1].is_whitespace();
            if prev_ws || next_ws {
                return true;
            }
        }
        let cp = ch as u32;
        let is_emoji = matches!(
            cp,
            0x1F300..=0x1FAFF
                | 0x2600..=0x27BF
                | 0xFE0F
                | 0x20E3
                | 0x1F1E6..=0x1F1FF
        );
        if is_emoji {
            return true;
        }
    }
    false
}

/// Returns `true` if `bone` is one of the 20+5 canonical humanoid bones
/// (plus `skirt_F` / `skirt_B` when `allow_opt2_skirt` is `true`).
pub fn is_canonical_bone(bone: &str, allow_opt2_skirt: bool) -> bool {
    if CANONICAL_HUMANOID_BONES_25.contains(&bone) {
        return true;
    }
    allow_opt2_skirt && OPT2_SPLIT_SKIRT_BONES.contains(&bone)
}

/// Returns `true` if `socket` is one of the 9 base sockets, 8 extension anchors,
/// or cloth spine anchors (`pelvis` / `neck`).
pub fn is_canonical_socket_or_extension(socket: &str) -> bool {
    CANONICAL_BASE_SOCKETS_9.contains(&socket)
        || CANONICAL_EXTENSION_ANCHORS_8.contains(&socket)
        || ALLOWED_CLOTH_SOCKETS_V2.contains(&socket)
}

/// Returns `true` if `garment_id` is one of the 16 Wave-8B hairstyles carrying
/// legacy `hostSlot = "headwear_hat"`.
pub fn is_wave8b_misfiled_hair(garment_id: &str) -> bool {
    WAVE8B_MISFILED_HAIR_IDS_16.contains(&garment_id)
}

/// Resolves the physical assembly `MountSlot`s for a garment, enforcing `hostSlot`
/// compatibility and routing the 16 misfiled Wave-8B hairstyles onto `MountSlot::Hair`
/// without mutating their catalog `hostSlot = HostSlot::HeadwearHat`.
pub fn resolve_effective_mount_slots(
    garment_id: &str,
    host_slot: HostSlot,
    declared_mount_slots: &[MountSlot],
) -> Result<Vec<MountSlot>, CharacterContractError> {
    if declared_mount_slots.is_empty() {
        return Err(CharacterContractError::EmptyCollection {
            path: "mountSlots".to_string(),
        });
    }

    let allowed = host_slot.allowed_mount_slots();
    let mut seen = BTreeSet::new();
    let mut resolved = Vec::with_capacity(declared_mount_slots.len());

    for &slot in declared_mount_slots {
        if !seen.insert(slot) {
            return Err(CharacterContractError::DuplicateEntry {
                path: "mountSlots".to_string(),
                value: slot.as_str().to_string(),
            });
        }
        if !allowed.contains(&slot) {
            return Err(CharacterContractError::IncompatibleHostMountSlot {
                host_slot: host_slot.as_str().to_string(),
                mount_slot: slot.as_str().to_string(),
            });
        }
        if is_wave8b_misfiled_hair(garment_id) && slot != MountSlot::Hair {
            return Err(CharacterContractError::MisfiledHairNotRoutedToHairSlot {
                garment_id: garment_id.to_string(),
                mount_slot: slot.as_str().to_string(),
            });
        }
        resolved.push(slot);
    }

    Ok(resolved)
}

fn check_slug(path: &str, value: &str, errors: &mut Vec<CharacterContractError>) {
    if contains_forbidden_text_hygiene(value) {
        errors.push(CharacterContractError::ForbiddenTextHygiene {
            path: path.to_string(),
        });
    }
    if !is_valid_slug(value) {
        errors.push(CharacterContractError::InvalidSlug {
            path: path.to_string(),
            value: value.to_string(),
        });
    }
}

fn check_hex(path: &str, value: &str, errors: &mut Vec<CharacterContractError>) {
    if !is_valid_hex_color(value) {
        errors.push(CharacterContractError::InvalidHexColor {
            path: path.to_string(),
            value: value.to_string(),
        });
    }
}

fn check_permille(
    path: &str,
    value: u16,
    min: u16,
    max: u16,
    errors: &mut Vec<CharacterContractError>,
) {
    if value < min || value > max {
        errors.push(CharacterContractError::OutOfRange {
            path: path.to_string(),
            value: f64::from(value),
            min: f64::from(min),
            max: f64::from(max),
        });
    }
}

/// Fail-closed validation of `AppearanceRecipeV2`.
pub fn validate_appearance_recipe(
    recipe: &AppearanceRecipeV2,
) -> Result<(), Vec<CharacterContractError>> {
    let mut errors = Vec::new();

    if recipe.schema_version != CHARACTER_V2_SCHEMA_VERSION {
        errors.push(CharacterContractError::UnsupportedSchemaVersion {
            found: recipe.schema_version,
            expected: CHARACTER_V2_SCHEMA_VERSION,
        });
    }
    if recipe.rig_version != CANONICAL_RIG_VERSION_V2 {
        errors.push(CharacterContractError::UnsupportedRigVersion {
            found: recipe.rig_version.clone(),
            expected: CANONICAL_RIG_VERSION_V2.to_string(),
        });
    }

    check_slug("actorId", &recipe.actor_id, &mut errors);
    check_slug("raceId", &recipe.race_id, &mut errors);
    if let Some(subrace) = &recipe.subrace_id {
        check_slug("subraceId", subrace, &mut errors);
    }
    if let Some(profile) = &recipe.rig_profile_id {
        check_slug("rigProfileId", profile, &mut errors);
    }

    check_slug(
        "bodyProfile.profileId",
        &recipe.body_profile.profile_id,
        &mut errors,
    );
    check_permille(
        "bodyProfile.heightPermille",
        recipe.body_profile.height_permille,
        HEIGHT_PERMILLE_MIN,
        HEIGHT_PERMILLE_MAX,
        &mut errors,
    );
    check_permille(
        "bodyProfile.shoulderPermille",
        recipe.body_profile.shoulder_permille,
        BODY_MORPH_PERMILLE_MIN,
        BODY_MORPH_PERMILLE_MAX,
        &mut errors,
    );
    check_permille(
        "bodyProfile.waistPermille",
        recipe.body_profile.waist_permille,
        BODY_MORPH_PERMILLE_MIN,
        BODY_MORPH_PERMILLE_MAX,
        &mut errors,
    );
    if let Some(hip) = recipe.body_profile.hip_permille {
        check_permille(
            "bodyProfile.hipPermille",
            hip,
            BODY_MORPH_PERMILLE_MIN,
            BODY_MORPH_PERMILLE_MAX,
            &mut errors,
        );
    }
    check_permille(
        "bodyProfile.musclePermille",
        recipe.body_profile.muscle_permille,
        BODY_MORPH_PERMILLE_MIN,
        BODY_MORPH_PERMILLE_MAX,
        &mut errors,
    );

    if !recipe.height_scale.is_finite()
        || recipe.height_scale < 0.88
        || recipe.height_scale > 1.14
    {
        errors.push(CharacterContractError::OutOfRange {
            path: "heightScale".to_string(),
            value: f64::from(recipe.height_scale),
            min: 0.88,
            max: 1.14,
        });
    } else {
        let from_permille = f32::from(recipe.body_profile.height_permille) / 1000.0;
        if (recipe.height_scale - from_permille).abs() > 0.005 {
            errors.push(CharacterContractError::InconsistentHeightScale {
                height_scale: recipe.height_scale,
                height_permille: recipe.body_profile.height_permille,
            });
        }
    }

    if recipe.height_cm < HEIGHT_CM_MIN || recipe.height_cm > HEIGHT_CM_MAX {
        errors.push(CharacterContractError::OutOfRange {
            path: "heightCm".to_string(),
            value: f64::from(recipe.height_cm),
            min: f64::from(HEIGHT_CM_MIN),
            max: f64::from(HEIGHT_CM_MAX),
        });
    }

    check_slug("facePresetId", &recipe.face_preset_id, &mut errors);
    if !FACE_STYLE_ALLOWLIST_2.contains(&recipe.face_style.as_str()) {
        errors.push(CharacterContractError::InvalidFaceStyle {
            found: recipe.face_style.clone(),
        });
    }
    check_slug("hairstyleId", &recipe.hairstyle_id, &mut errors);
    check_slug("eyebrowId", &recipe.eyebrow_id, &mut errors);
    if let Some(beard) = &recipe.beard_id {
        check_slug("beardId", beard, &mut errors);
    }
    if let Some(ear_horn) = &recipe.ear_horn_attachment_id {
        check_slug("earHornAttachmentId", ear_horn, &mut errors);
    }
    if let Some(mark) = &recipe.tattoo_scar_id {
        check_slug("tattooScarId", mark, &mut errors);
    }

    check_hex("skinToneHex", &recipe.skin_tone_hex, &mut errors);
    check_hex("hairColorHex", &recipe.hair_color_hex, &mut errors);
    check_hex("eyeIrisHex", &recipe.eye_iris_hex, &mut errors);
    check_hex("eyebrowColorHex", &recipe.eyebrow_color_hex, &mut errors);
    if let Some(beard_hex) = &recipe.beard_color_hex {
        check_hex("beardColorHex", beard_hex, &mut errors);
    }

    for (idx, att) in recipe.species_attachments.iter().enumerate() {
        check_slug(&format!("speciesAttachments[{idx}].id"), &att.id, &mut errors);
        if !ALLOWED_EXTENSION_AND_MARK_ANCHORS.contains(&att.anchor.as_str()) {
            errors.push(CharacterContractError::UnknownExtensionAnchor {
                path: format!("speciesAttachments[{idx}].anchor"),
                anchor: att.anchor.clone(),
            });
        }
        if let Some(hex) = &att.color_hex {
            check_hex(&format!("speciesAttachments[{idx}].colorHex"), hex, &mut errors);
        }
    }

    for (idx, mark) in recipe.marks.iter().enumerate() {
        check_slug(&format!("marks[{idx}].id"), &mark.id, &mut errors);
        check_slug(&format!("marks[{idx}].colorId"), &mark.color_id, &mut errors);
        if !ALLOWED_EXTENSION_AND_MARK_ANCHORS.contains(&mark.anchor.as_str()) {
            errors.push(CharacterContractError::UnknownExtensionAnchor {
                path: format!("marks[{idx}].anchor"),
                anchor: mark.anchor.clone(),
            });
        }
        if let Some(hex) = &mark.color_hex {
            check_hex(&format!("marks[{idx}].colorHex"), hex, &mut errors);
        }
    }

    if let Some(bundle) = &recipe.palette_ids {
        check_slug("paletteIds.skin", &bundle.skin, &mut errors);
        check_slug("paletteIds.hair", &bundle.hair, &mut errors);
        check_slug("paletteIds.iris", &bundle.iris, &mut errors);
        check_slug("paletteIds.brow", &bundle.brow, &mut errors);
    }

    for (channel, hex) in &recipe.palette_channels {
        if !CANONICAL_PALETTE_CHANNELS_15.contains(&channel.as_str()) {
            errors.push(CharacterContractError::UnknownPaletteChannel {
                channel: channel.clone(),
            });
        }
        check_hex(&format!("paletteChannels.{channel}"), hex, &mut errors);
    }

    if recipe.cultural_wardrobe_seed > MAX_SAFE_SEED_INTEGER {
        errors.push(CharacterContractError::OutOfRange {
            path: "culturalWardrobeSeed".to_string(),
            value: recipe.cultural_wardrobe_seed as f64,
            min: 0.0,
            max: MAX_SAFE_SEED_INTEGER as f64,
        });
    }
    if recipe.generator_version < 1 {
        errors.push(CharacterContractError::OutOfRange {
            path: "generatorVersion".to_string(),
            value: f64::from(recipe.generator_version),
            min: 1.0,
            max: f64::from(u32::MAX),
        });
    }

    if errors.is_empty() {
        Ok(())
    } else {
        Err(errors)
    }
}

/// Fail-closed validation of `GarmentDescriptorV2`.
pub fn validate_garment_descriptor(
    garment: &GarmentDescriptorV2,
) -> Result<(), Vec<CharacterContractError>> {
    let mut errors = Vec::new();

    if garment.schema_version != CHARACTER_V2_SCHEMA_VERSION {
        errors.push(CharacterContractError::UnsupportedSchemaVersion {
            found: garment.schema_version,
            expected: CHARACTER_V2_SCHEMA_VERSION,
        });
    }

    check_slug("id", &garment.id, &mut errors);
    if let Some(entry_id) = &garment.entry_id {
        check_slug("entryId", entry_id, &mut errors);
        if entry_id != &garment.id {
            errors.push(CharacterContractError::MismatchedEntryId {
                id: garment.id.clone(),
                entry_id: entry_id.clone(),
            });
        }
    }

    if let Err(err) =
        resolve_effective_mount_slots(&garment.id, garment.host_slot, &garment.mount_slots)
    {
        errors.push(err);
    }

    let (min_m, max_m) = garment.layer.clearance_band_m();
    if !garment.shell_offset_meters.is_finite()
        || garment.shell_offset_meters < min_m - 1e-6
        || garment.shell_offset_meters > max_m + 1e-6
    {
        errors.push(CharacterContractError::ClearanceOutOfLayerBand {
            path: "shellOffsetMeters".to_string(),
            layer: garment.layer.as_u8(),
            clearance_m: garment.shell_offset_meters,
            min_m,
            max_m,
        });
    }

    if let Some(vs) = garment.voxel_size_meters {
        if !vs.is_finite() || vs < MIN_GARMENT_VOXEL_SIZE_M || vs > MAX_GARMENT_VOXEL_SIZE_M + 1e-6
        {
            errors.push(CharacterContractError::OutOfRange {
                path: "voxelSizeMeters".to_string(),
                value: f64::from(vs),
                min: f64::from(MIN_GARMENT_VOXEL_SIZE_M),
                max: f64::from(MAX_GARMENT_VOXEL_SIZE_M),
            });
        }
    }

    let allow_skirt_bones = garment.opt_tier.has_split_skirt();
    if garment.required_bones.is_empty() {
        errors.push(CharacterContractError::EmptyCollection {
            path: "requiredBones".to_string(),
        });
    } else {
        let mut seen_bones = BTreeSet::new();
        for (idx, bone) in garment.required_bones.iter().enumerate() {
            if !seen_bones.insert(bone.as_str()) {
                errors.push(CharacterContractError::DuplicateEntry {
                    path: "requiredBones".to_string(),
                    value: bone.clone(),
                });
            }
            if !is_canonical_bone(bone, allow_skirt_bones) {
                errors.push(CharacterContractError::UnknownBone {
                    path: format!("requiredBones[{idx}]"),
                    bone: bone.clone(),
                });
            }
        }
        if allow_skirt_bones {
            for req in ["pelvis", "skirt_F", "skirt_B"] {
                if !seen_bones.contains(req) {
                    errors.push(CharacterContractError::MissingSplitSkirtBone {
                        opt_tier: garment.opt_tier.as_str().to_string(),
                        bone: req.to_string(),
                    });
                }
            }
        }
    }

    let mut seen_sockets = BTreeSet::new();
    for (idx, sock) in garment.required_sockets.iter().enumerate() {
        if !seen_sockets.insert(sock.as_str()) {
            errors.push(CharacterContractError::DuplicateEntry {
                path: "requiredSockets".to_string(),
                value: sock.clone(),
            });
        }
        if !is_canonical_socket_or_extension(sock) {
            errors.push(CharacterContractError::UnknownSocket {
                path: format!("requiredSockets[{idx}]"),
                socket: sock.clone(),
            });
        }
    }

    let mut seen_coverage = BTreeSet::new();
    for &region in &garment.coverage_mask {
        if !seen_coverage.insert(region) {
            errors.push(CharacterContractError::DuplicateEntry {
                path: "coverageMask".to_string(),
                value: region.as_str().to_string(),
            });
        }
        if region.is_protected() {
            errors.push(CharacterContractError::ForbiddenProtectedRegionCull {
                region: region.as_str().to_string(),
            });
        }
    }

    let mut seen_preserve = BTreeSet::new();
    for &region in &garment.preserve_mask {
        if !seen_preserve.insert(region) {
            errors.push(CharacterContractError::DuplicateEntry {
                path: "preserveMask".to_string(),
                value: region.as_str().to_string(),
            });
        }
    }

    for (&region, &clearance) in &garment.clearance_by_region_m {
        if !clearance.is_finite() || clearance < min_m - 1e-6 || clearance > max_m + 1e-6 {
            errors.push(CharacterContractError::ClearanceOutOfLayerBand {
                path: format!("clearanceByRegionM.{}", region.as_str()),
                layer: garment.layer.as_u8(),
                clearance_m: clearance,
                min_m,
                max_m,
            });
        }
    }

    if garment.compatible_rig_profiles.is_empty() {
        errors.push(CharacterContractError::EmptyCollection {
            path: "compatibleRigProfiles".to_string(),
        });
    } else {
        let mut seen = BTreeSet::new();
        for (idx, prof) in garment.compatible_rig_profiles.iter().enumerate() {
            if !seen.insert(prof.as_str()) {
                errors.push(CharacterContractError::DuplicateEntry {
                    path: "compatibleRigProfiles".to_string(),
                    value: prof.clone(),
                });
            }
            check_slug(&format!("compatibleRigProfiles[{idx}]"), prof, &mut errors);
        }
    }

    for (idx, trait_id) in garment.excluded_traits.iter().enumerate() {
        check_slug(&format!("excludedTraits[{idx}]"), trait_id, &mut errors);
    }
    for (idx, acc_id) in garment.accommodation_ids.iter().enumerate() {
        check_slug(&format!("accommodationIds[{idx}]"), acc_id, &mut errors);
    }
    for (idx, slot) in garment.palette_slots.iter().enumerate() {
        check_slug(&format!("paletteSlots[{idx}]"), slot, &mut errors);
    }

    if let Some(flag) = garment.has_split_skirt {
        if flag != garment.opt_tier.has_split_skirt() {
            errors.push(CharacterContractError::InconsistentOptTierFlag {
                opt_tier: garment.opt_tier.as_str().to_string(),
                flag: "hasSplitSkirt".to_string(),
            });
        }
    }
    if let Some(flag) = garment.has_dynamic_cloth {
        if flag != garment.opt_tier.has_dynamic_cloth() {
            errors.push(CharacterContractError::InconsistentOptTierFlag {
                opt_tier: garment.opt_tier.as_str().to_string(),
                flag: "hasDynamicCloth".to_string(),
            });
        }
    }

    for (idx, part) in garment.garment_parts.iter().enumerate() {
        let pfx = format!("garmentParts[{idx}]");
        check_slug(&format!("{pfx}.partId"), &part.part_id, &mut errors);
        if !is_canonical_bone(&part.bone, allow_skirt_bones) {
            errors.push(CharacterContractError::UnknownBone {
                path: format!("{pfx}.bone"),
                bone: part.bone.clone(),
            });
        }
        let (p_min, p_max) = part.layer.clearance_band_m();
        if !part.clearance_m.is_finite()
            || part.clearance_m < p_min - 1e-6
            || part.clearance_m > p_max + 1e-6
        {
            errors.push(CharacterContractError::ClearanceOutOfLayerBand {
                path: format!("{pfx}.clearanceM"),
                layer: part.layer.as_u8(),
                clearance_m: part.clearance_m,
                min_m: p_min,
                max_m: p_max,
            });
        }
        if !part.voxel_size_meters.is_finite()
            || part.voxel_size_meters < MIN_GARMENT_VOXEL_SIZE_M
            || part.voxel_size_meters > MAX_GARMENT_VOXEL_SIZE_M + 1e-6
        {
            errors.push(CharacterContractError::OutOfRange {
                path: format!("{pfx}.voxelSizeMeters"),
                value: f64::from(part.voxel_size_meters),
                min: f64::from(MIN_GARMENT_VOXEL_SIZE_M),
                max: f64::from(MAX_GARMENT_VOXEL_SIZE_M),
            });
        }
        if !ALLOWED_GARMENT_MATERIAL_KEYS.contains(&part.material_id.as_str()) {
            errors.push(CharacterContractError::InvalidSemanticMaterial {
                path: format!("{pfx}.materialId"),
                material_id: part.material_id.clone(),
            });
        }
        if let Some(cuff) = part.cuff_thickness_m {
            if !cuff.is_finite() || cuff < MIN_CUFF_THICKNESS_M {
                errors.push(CharacterContractError::OutOfRange {
                    path: format!("{pfx}.cuffThicknessM"),
                    value: f64::from(cuff),
                    min: f64::from(MIN_CUFF_THICKNESS_M),
                    max: 0.08,
                });
            }
        }
    }

    if garment.opt_tier.has_dynamic_cloth() && garment.cloth_parts.is_empty() {
        errors.push(CharacterContractError::MissingRequiredClothParts {
            opt_tier: garment.opt_tier.as_str().to_string(),
        });
    }

    for (idx, panel) in garment.cloth_parts.iter().enumerate() {
        validate_cloth_panel(idx, panel, allow_skirt_bones, &mut errors);
    }

    if let Some(meta) = &garment.wave8b_meta {
        if let Some(mat) = &meta.material_id {
            if !ALLOWED_GARMENT_MATERIAL_KEYS.contains(&mat.as_str()) {
                errors.push(CharacterContractError::InvalidSemanticMaterial {
                    path: "wave8bMeta.materialId".to_string(),
                    material_id: mat.clone(),
                });
            }
        }
        if let Some(cue) = &meta.silhouette_cue {
            if contains_forbidden_text_hygiene(cue) {
                errors.push(CharacterContractError::ForbiddenTextHygiene {
                    path: "wave8bMeta.silhouetteCue".to_string(),
                });
            }
        }
    }

    if errors.is_empty() {
        Ok(())
    } else {
        Err(errors)
    }
}

fn validate_cloth_panel(
    idx: usize,
    panel: &ClothPanelDescriptorV2,
    allow_skirt_bones: bool,
    errors: &mut Vec<CharacterContractError>,
) {
    let pfx = format!("clothParts[{idx}]");
    check_slug(&format!("{pfx}.id"), &panel.id, errors);

    if !ALLOWED_CLOTH_SOCKETS_V2.contains(&panel.socket_id.as_str()) {
        errors.push(CharacterContractError::InvalidClothPanel {
            panel_id: panel.id.clone(),
            reason: format!("unsupported cloth socketId '{}'", panel.socket_id),
        });
    }
    if panel.anchor_bones.is_empty() {
        errors.push(CharacterContractError::InvalidClothPanel {
            panel_id: panel.id.clone(),
            reason: "anchorBones must be non-empty".to_string(),
        });
    } else {
        for bone in &panel.anchor_bones {
            if !is_canonical_bone(bone, allow_skirt_bones) {
                errors.push(CharacterContractError::UnknownBone {
                    path: format!("{pfx}.anchorBones"),
                    bone: bone.clone(),
                });
            }
        }
    }
    if !panel.anchor_offset.iter().all(|v| v.is_finite()) {
        errors.push(CharacterContractError::InvalidClothPanel {
            panel_id: panel.id.clone(),
            reason: "anchorOffset must contain finite numbers".to_string(),
        });
    }
    if !panel.width_m.is_finite() || panel.width_m <= 0.0 || panel.width_m > 2.5 {
        errors.push(CharacterContractError::InvalidClothPanel {
            panel_id: panel.id.clone(),
            reason: format!("widthM {} must be in (0, 2.5]", panel.width_m),
        });
    }
    if !panel.height_m.is_finite() || panel.height_m <= 0.0 || panel.height_m > 2.5 {
        errors.push(CharacterContractError::InvalidClothPanel {
            panel_id: panel.id.clone(),
            reason: format!("heightM {} must be in (0, 2.5]", panel.height_m),
        });
    }
    if panel.pinned_edge != "top" {
        errors.push(CharacterContractError::InvalidClothPanel {
            panel_id: panel.id.clone(),
            reason: format!("pinnedEdge '{}' must equal 'top'", panel.pinned_edge),
        });
    }
    if !(6..=10).contains(&panel.grid_size[0]) || !(8..=12).contains(&panel.grid_size[1]) {
        errors.push(CharacterContractError::InvalidClothPanel {
            panel_id: panel.id.clone(),
            reason: format!(
                "gridSize [{}, {}] outside allowed [6..=10, 8..=12]",
                panel.grid_size[0], panel.grid_size[1]
            ),
        });
    }
    if !panel.thickness_m.is_finite() || panel.thickness_m < 0.004 || panel.thickness_m > 0.030 {
        errors.push(CharacterContractError::InvalidClothPanel {
            panel_id: panel.id.clone(),
            reason: format!("thicknessM {} outside [0.004, 0.030]", panel.thickness_m),
        });
    }
    if !panel.min_clearance_m.is_finite() || panel.min_clearance_m < MIN_CLOTH_CLEARANCE_M {
        errors.push(CharacterContractError::InvalidClothPanel {
            panel_id: panel.id.clone(),
            reason: format!(
                "minClearanceM {} below hard floor {}m",
                panel.min_clearance_m, MIN_CLOTH_CLEARANCE_M
            ),
        });
    }
    if !panel.max_backward_penetration_m.is_finite() || panel.max_backward_penetration_m != 0.0 {
        errors.push(CharacterContractError::InvalidClothPanel {
            panel_id: panel.id.clone(),
            reason: format!(
                "maxBackwardPenetrationM {} must equal 0.0",
                panel.max_backward_penetration_m
            ),
        });
    }
    if panel.collision_capsules.is_empty() {
        errors.push(CharacterContractError::InvalidClothPanel {
            panel_id: panel.id.clone(),
            reason: "collisionCapsules must be non-empty".to_string(),
        });
    }
    if !panel.stiffness.is_finite() || !(0.0..=1.0).contains(&panel.stiffness) {
        errors.push(CharacterContractError::InvalidClothPanel {
            panel_id: panel.id.clone(),
            reason: format!("stiffness {} outside [0.0, 1.0]", panel.stiffness),
        });
    }
    if !panel.damping.is_finite() || !(0.0..=1.0).contains(&panel.damping) {
        errors.push(CharacterContractError::InvalidClothPanel {
            panel_id: panel.id.clone(),
            reason: format!("damping {} outside [0.0, 1.0]", panel.damping),
        });
    }
    if !panel.wind_drag.is_finite() || !(0.0..=2.0).contains(&panel.wind_drag) {
        errors.push(CharacterContractError::InvalidClothPanel {
            panel_id: panel.id.clone(),
            reason: format!("windDrag {} outside [0.0, 2.0]", panel.wind_drag),
        });
    }
    if !ALLOWED_CLOTH_MATERIAL_KEYS.contains(&panel.material_id.as_str()) {
        errors.push(CharacterContractError::InvalidSemanticMaterial {
            path: format!("{pfx}.materialId"),
            material_id: panel.material_id.clone(),
        });
    }
    if let Some(hex) = &panel.primary_hex {
        check_hex(&format!("{pfx}.primaryHex"), hex, errors);
    }
    if let Some(hex) = &panel.trim_hex {
        check_hex(&format!("{pfx}.trimHex"), hex, errors);
    }
}

/// Fail-closed validation of `EquipmentLoadout` against its owning `AppearanceRecipeV2`.
pub fn validate_equipment_loadout(
    loadout: &EquipmentLoadout,
    recipe: &AppearanceRecipeV2,
) -> Result<(), Vec<CharacterContractError>> {
    let mut errors = Vec::new();

    if loadout.schema_version != CHARACTER_V2_SCHEMA_VERSION {
        errors.push(CharacterContractError::UnsupportedSchemaVersion {
            found: loadout.schema_version,
            expected: CHARACTER_V2_SCHEMA_VERSION,
        });
    }
    if loadout.actor_id != recipe.actor_id {
        errors.push(CharacterContractError::ActorIdMismatch {
            loadout_actor: loadout.actor_id.clone(),
            recipe_actor: recipe.actor_id.clone(),
        });
    }
    if loadout.hair_state.active_hairstyle_id != recipe.hairstyle_id {
        errors.push(CharacterContractError::HairstyleMutationViolation {
            loadout_hair: loadout.hair_state.active_hairstyle_id.clone(),
            recipe_hair: recipe.hairstyle_id.clone(),
        });
    }

    let mut occupied_headwear_crown_instances = BTreeSet::new();
    for (bucket_layer, mount_slot, item_ref) in loadout.worn_layers.iter_all() {
        if item_ref.layer != bucket_layer {
            errors.push(CharacterContractError::LayerPlacementMismatch {
                garment_id: item_ref.garment_id.clone(),
                bucket_layer: bucket_layer.as_u8(),
                item_layer: item_ref.layer.as_u8(),
            });
        }
        if let Err(err) = resolve_effective_mount_slots(
            &item_ref.garment_id,
            item_ref.host_slot,
            &item_ref.mount_slots,
        ) {
            errors.push(err);
        }
        if !item_ref.mount_slots.contains(&mount_slot) {
            errors.push(CharacterContractError::IncompatibleHostMountSlot {
                host_slot: item_ref.host_slot.as_str().to_string(),
                mount_slot: mount_slot.as_str().to_string(),
            });
        }
        if mount_slot.is_headwear_crown_slot() {
            occupied_headwear_crown_instances.insert(item_ref.item_instance_id.as_str());
        }
        for (k, hex) in &item_ref.dye_channels {
            check_hex(&format!("wornLayers.dyeChannels.{k}"), hex, &mut errors);
        }
    }

    if occupied_headwear_crown_instances.len() > 1 {
        errors.push(CharacterContractError::ConflictingHeadwearSlots);
    }

    if errors.is_empty() {
        Ok(())
    } else {
        Err(errors)
    }
}

/// Fail-closed validation of a `FitReport` ensuring measured invariants cannot be faked.
pub fn validate_fit_report(report: &FitReport) -> Result<(), Vec<CharacterContractError>> {
    let mut errors = Vec::new();

    if report.schema_version != CHARACTER_V2_SCHEMA_VERSION {
        errors.push(CharacterContractError::UnsupportedSchemaVersion {
            found: report.schema_version,
            expected: CHARACTER_V2_SCHEMA_VERSION,
        });
    }
    check_slug("garmentId", &report.garment_id, &mut errors);
    check_slug("raceId", &report.race_id, &mut errors);
    check_slug("rigProfileId", &report.rig_profile_id, &mut errors);
    check_permille(
        "heightPermille",
        report.height_permille,
        HEIGHT_PERMILLE_MIN,
        HEIGHT_PERMILLE_MAX,
        &mut errors,
    );

    if report.passed {
        if !report.violations.is_empty() {
            errors.push(CharacterContractError::InvalidPassingFitReport {
                garment_id: report.garment_id.clone(),
                reason: "violations list is non-empty".to_string(),
            });
        }
        if matches!(
            report.compatibility_status,
            CompatibilityStatus::Unverified | CompatibilityStatus::IncompatibleAnatomy
        ) {
            errors.push(CharacterContractError::InvalidPassingFitReport {
                garment_id: report.garment_id.clone(),
                reason: format!("incompatible status {:?}", report.compatibility_status),
            });
        }
        if report.evidence_level == FitEvidenceLevel::Unverified {
            errors.push(CharacterContractError::InvalidPassingFitReport {
                garment_id: report.garment_id.clone(),
                reason: "evidenceLevel is unverified".to_string(),
            });
        }
        if !report.protected_regions_intact {
            errors.push(CharacterContractError::InvalidPassingFitReport {
                garment_id: report.garment_id.clone(),
                reason: "protected body regions were compromised".to_string(),
            });
        }
        if !report.measured_max_penetration_m.is_finite()
            || report.measured_max_penetration_m > MAX_STATIC_PENETRATION_M
        {
            errors.push(CharacterContractError::InvalidPassingFitReport {
                garment_id: report.garment_id.clone(),
                reason: format!(
                    "measuredMaxPenetrationM {} exceeds {}m",
                    report.measured_max_penetration_m, MAX_STATIC_PENETRATION_M
                ),
            });
        }
        if !report.max_pivot_drift_m.is_finite() || report.max_pivot_drift_m > MAX_PIVOT_DRIFT_M {
            errors.push(CharacterContractError::InvalidPassingFitReport {
                garment_id: report.garment_id.clone(),
                reason: format!(
                    "maxPivotDriftM {} exceeds {}m",
                    report.max_pivot_drift_m, MAX_PIVOT_DRIFT_M
                ),
            });
        }
        if !report.max_weight_sum_error.is_finite()
            || report.max_weight_sum_error > MAX_WEIGHT_SUM_ERROR
        {
            errors.push(CharacterContractError::InvalidPassingFitReport {
                garment_id: report.garment_id.clone(),
                reason: format!(
                    "maxWeightSumError {} exceeds {}",
                    report.max_weight_sum_error, MAX_WEIGHT_SUM_ERROR
                ),
            });
        }
        if !report.max_soft_weight_step.is_finite()
            || report.max_soft_weight_step > MAX_SOFT_WEIGHT_STEP
        {
            errors.push(CharacterContractError::InvalidPassingFitReport {
                garment_id: report.garment_id.clone(),
                reason: format!(
                    "maxSoftWeightStep {} exceeds {}",
                    report.max_soft_weight_step, MAX_SOFT_WEIGHT_STEP
                ),
            });
        }
        if let Some(cuff) = report.min_cuff_thickness_m {
            if !cuff.is_finite() || cuff < MIN_CUFF_THICKNESS_M {
                errors.push(CharacterContractError::InvalidPassingFitReport {
                    garment_id: report.garment_id.clone(),
                    reason: format!(
                        "minCuffThicknessM {cuff} below {MIN_CUFF_THICKNESS_M}m"
                    ),
                });
            }
        }
        if report.inter_layer_collisions > 0 {
            errors.push(CharacterContractError::InvalidPassingFitReport {
                garment_id: report.garment_id.clone(),
                reason: format!(
                    "interLayerCollisions {} > 0",
                    report.inter_layer_collisions
                ),
            });
        }
    }

    if errors.is_empty() {
        Ok(())
    } else {
        Err(errors)
    }
}

/// Resolves hair coexistence state for any active headwear item while guaranteeing
/// the character's persistent `recipe_hairstyle_id` is never mutated.
pub fn resolve_hair_coexistence(
    recipe_hairstyle_id: &str,
    active_headwear: Option<(&str, &GarmentDescriptorV2)>,
) -> HairCoexistenceState {
    match active_headwear {
        None => HairCoexistenceState {
            active_hairstyle_id: recipe_hairstyle_id.to_string(),
            render_variant: HairRenderVariant::Default,
            hidden_regions: Vec::new(),
            active_headwear_item_id: None,
        },
        Some((item_instance_id, garment)) => {
            if let Some(interaction) = &garment.hair_interaction {
                HairCoexistenceState {
                    active_hairstyle_id: recipe_hairstyle_id.to_string(),
                    render_variant: interaction.mode,
                    hidden_regions: interaction.hidden_regions.clone(),
                    active_headwear_item_id: Some(item_instance_id.to_string()),
                }
            } else {
                let variant = if garment.mount_slots.contains(&MountSlot::Helmet) {
                    HairRenderVariant::UnderHelmet
                } else if garment.mount_slots.contains(&MountSlot::Hat) {
                    HairRenderVariant::UnderHat
                } else {
                    HairRenderVariant::Default
                };
                HairCoexistenceState {
                    active_hairstyle_id: recipe_hairstyle_id.to_string(),
                    render_variant: variant,
                    hidden_regions: Vec::new(),
                    active_headwear_item_id: Some(item_instance_id.to_string()),
                }
            }
        }
    }
}

/// Computes reference-counted hidden body mask regions across all equipped garments,
/// rejecting any protected region (`HEAD`, `NECK`, `HAND_L`, `HAND_R`).
pub fn compute_body_mask_ref_counts(
    garments: &[&GarmentDescriptorV2],
) -> Result<(BTreeSet<BodyMaskRegion>, BTreeMap<BodyMaskRegion, u32>), CharacterContractError> {
    let mut hidden = BTreeSet::new();
    let mut counts: BTreeMap<BodyMaskRegion, u32> = BTreeMap::new();

    for garment in garments {
        for &region in &garment.coverage_mask {
            if region.is_protected() {
                return Err(CharacterContractError::ForbiddenProtectedRegionCull {
                    region: region.as_str().to_string(),
                });
            }
            hidden.insert(region);
            *counts.entry(region).or_insert(0) += 1;
        }
    }

    Ok((hidden, counts))
}

/// Verifies strict monotonic concentric shell clearance across active garment layers:
/// `max_offset(L_a) < min_offset(L_b)` for every occupied `L_a < L_b`.
pub fn validate_monotonic_layer_offsets(
    mounts: &[PreparedGarmentMount],
) -> Result<(), CharacterContractError> {
    let mut by_layer: BTreeMap<ShellLayer, (f32, f32)> = BTreeMap::new();
    for m in mounts {
        by_layer
            .entry(m.layer)
            .and_modify(|(lo, hi)| {
                if m.shell_offset_meters < *lo {
                    *lo = m.shell_offset_meters;
                }
                if m.shell_offset_meters > *hi {
                    *hi = m.shell_offset_meters;
                }
            })
            .or_insert((m.shell_offset_meters, m.shell_offset_meters));
    }

    let mut prev: Option<(ShellLayer, f32)> = None;
    for (layer, (min_offset, max_offset)) in by_layer {
        if let Some((prev_layer, prev_max)) = prev {
            if !(prev_max < min_offset) {
                return Err(CharacterContractError::NonMonotonicLayerOffsets {
                    lower_layer: prev_layer.as_u8(),
                    lower_m: prev_max,
                    upper_layer: layer.as_u8(),
                    upper_m: min_offset,
                });
            }
        }
        prev = Some((layer, max_offset));
    }
    Ok(())
}

/// Builds a validated `PreparedLoadout` contract envelope from verified garment descriptors
/// and their measured `FitReport`s.
pub fn build_prepared_loadout(
    command_id: &str,
    recipe: &AppearanceRecipeV2,
    rig_profile_id: &str,
    expected_revision: u64,
    entries: &[(&str, &GarmentDescriptorV2, FitReport)],
    replaced_item_instance_ids: Vec<String>,
) -> Result<PreparedLoadout, Vec<CharacterContractError>> {
    validate_appearance_recipe(recipe)?;

    let mut errors = Vec::new();
    check_slug("commandId", command_id, &mut errors);
    check_slug("rigProfileId", rig_profile_id, &mut errors);

    let mut garments_only = Vec::with_capacity(entries.len());
    let mut active_garments = Vec::with_capacity(entries.len());
    let mut fit_reports = Vec::with_capacity(entries.len());
    let mut active_headwear: Option<(&str, &GarmentDescriptorV2)> = None;
    let mut torso_item_id = None;
    let mut cloak_item_id = None;
    let mut bracer_item_id = None;
    let mut glove_item_id = None;
    let mut glove_style = GloveStyle::None;
    let mut all_fits_passed = true;

    for &(item_instance_id, garment, ref report) in entries {
        if let Err(mut g_errs) = validate_garment_descriptor(garment) {
            errors.append(&mut g_errs);
        }
        if let Err(mut f_errs) = validate_fit_report(report) {
            errors.append(&mut f_errs);
        }
        if !report.passed {
            all_fits_passed = false;
        }
        garments_only.push(garment);

        let effective_mounts = resolve_effective_mount_slots(
            &garment.id,
            garment.host_slot,
            &garment.mount_slots,
        )
        .unwrap_or_else(|_| garment.mount_slots.clone());

        if effective_mounts.iter().any(|m| m.is_headwear_crown_slot()) {
            if active_headwear.is_some() {
                errors.push(CharacterContractError::ConflictingHeadwearSlots);
            } else {
                active_headwear = Some((item_instance_id, garment));
            }
        }

        if effective_mounts.iter().any(|m| {
            matches!(
                m,
                MountSlot::UnderTop | MountSlot::OuterTop | MountSlot::ArmorChest
            )
        }) {
            torso_item_id = Some(item_instance_id.to_string());
        }
        if effective_mounts
            .iter()
            .any(|m| matches!(m, MountSlot::Cape | MountSlot::Shawl))
        {
            cloak_item_id = Some(item_instance_id.to_string());
        }
        if effective_mounts
            .iter()
            .any(|m| matches!(m, MountSlot::BracerL | MountSlot::BracerR))
        {
            bracer_item_id = Some(item_instance_id.to_string());
        }
        if effective_mounts
            .iter()
            .any(|m| matches!(m, MountSlot::GloveL | MountSlot::GloveR))
        {
            glove_item_id = Some(item_instance_id.to_string());
            if let Some(style) = garment.glove_style {
                glove_style = style;
            }
        }

        let mut bone_bindings = BTreeMap::new();
        for bone in &garment.required_bones {
            bone_bindings.insert(bone.clone(), garment.shell_offset_meters);
        }
        let active_cloth_zones = garment.cloth_parts.iter().map(|p| p.id.clone()).collect();

        active_garments.push(PreparedGarmentMount {
            item_instance_id: item_instance_id.to_string(),
            garment_id: garment.id.clone(),
            host_slot: garment.host_slot,
            mount_slots: effective_mounts,
            layer: garment.layer,
            opt_tier: garment.opt_tier,
            shell_offset_meters: garment.shell_offset_meters,
            bone_bindings,
            active_cloth_zones,
            fit_report: report.clone(),
        });
        fit_reports.push(report.clone());
    }

    if let Err(err) = validate_monotonic_layer_offsets(&active_garments) {
        errors.push(err);
    }

    let (hidden_body_regions, body_mask_ref_counts) =
        match compute_body_mask_ref_counts(&garments_only) {
            Ok(pair) => pair,
            Err(err) => {
                errors.push(err);
                (BTreeSet::new(), BTreeMap::new())
            }
        };

    if !errors.is_empty() {
        return Err(errors);
    }

    let hair_state = resolve_hair_coexistence(&recipe.hairstyle_id, active_headwear);
    let transaction_state = if all_fits_passed {
        EquipTransactionState::Prepared
    } else {
        EquipTransactionState::Rejected
    };

    Ok(PreparedLoadout {
        schema_version: CHARACTER_V2_SCHEMA_VERSION,
        command_id: command_id.to_string(),
        actor_id: recipe.actor_id.clone(),
        expected_revision,
        target_revision: expected_revision + 1,
        transaction_state,
        rig_version: CANONICAL_RIG_VERSION_V2.to_string(),
        rig_profile_id: rig_profile_id.to_string(),
        active_garments,
        hidden_body_regions,
        body_mask_ref_counts,
        hair_state,
        first_person_sync: FirstPersonSyncPlan {
            torso_item_id,
            cloak_item_id,
            bracer_item_id,
            glove_item_id,
            glove_style,
            sleeve_primary_hex: None,
            sleeve_trim_hex: None,
        },
        replaced_item_instance_ids,
        fit_reports,
        all_fits_passed,
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    fn sample_steppe_recipe() -> AppearanceRecipeV2 {
        AppearanceRecipeV2 {
            schema_version: 2,
            actor_id: "npc_steppe_0042".to_string(),
            race_id: "c2_rc_race_steppe_nomad_human".to_string(),
            subrace_id: Some("sub_steppe_eagle_hunter".to_string()),
            rig_version: CANONICAL_RIG_VERSION_V2.to_string(),
            rig_profile_id: Some("steppe_standard".to_string()),
            body_profile: BodyProfileRecipe {
                profile_id: "steppe_standard".to_string(),
                archetype: BodyArchetypeV2::Standard,
                height_permille: 1000,
                shoulder_permille: 1030,
                waist_permille: 960,
                hip_permille: Some(1000),
                muscle_permille: 1080,
            },
            height_scale: 1.0,
            height_cm: 176,
            face_preset_id: "steppe_face_02".to_string(),
            face_style: default_face_style(),
            eye_shape_id: None,
            nose_style_id: None,
            mouth_style_id: None,
            hairstyle_id: "c6_rc_hair_twin_braids".to_string(),
            eyebrow_id: "straight_02".to_string(),
            beard_id: None,
            face_accessory_id: None,
            ear_horn_attachment_id: Some("human_default".to_string()),
            species_attachments: vec![],
            skin_tone_hex: "#dca57c".to_string(),
            hair_color_hex: "#201916".to_string(),
            eye_iris_hex: "#a16220".to_string(),
            eye_pupil_style: EyePupilStyle::Round,
            eyebrow_color_hex: "#1e1612".to_string(),
            beard_color_hex: None,
            tattoo_scar_id: Some("scar_left_cheek_02".to_string()),
            marks: vec![SurfaceMarkSpec {
                id: "scar_left_cheek_02".to_string(),
                kind: SurfaceMarkKind::Scar,
                anchor: "face.cheek.L".to_string(),
                color_id: "scar_healed_01".to_string(),
                color_hex: Some("#b17752".to_string()),
            }],
            palette_ids: Some(PaletteIdBundle {
                skin: "skin_warm_04".to_string(),
                hair: "hair_umber_02".to_string(),
                iris: "iris_amber_03".to_string(),
                brow: "hair_umber_02".to_string(),
            }),
            palette_channels: BTreeMap::from([
                ("skin_base".to_string(), "#dca57c".to_string()),
                ("hair_base".to_string(), "#201916".to_string()),
                ("iris_bright".to_string(), "#d48532".to_string()),
            ]),
            cultural_wardrobe_seed: 2026122201,
            generator_version: 1,
            revision: 12,
        }
    }

    fn sample_opt123_garment() -> GarmentDescriptorV2 {
        let mut clearance = BTreeMap::new();
        clearance.insert(BodyMaskRegion::Pelvis, 0.036);
        clearance.insert(BodyMaskRegion::Abdomen, 0.034);
        GarmentDescriptorV2 {
            schema_version: 2,
            id: "c4_mf_garment_herb_pouch_sash_apron".to_string(),
            entry_id: Some("c4_mf_garment_herb_pouch_sash_apron".to_string()),
            host_slot: HostSlot::WaistOrnament,
            mount_slots: vec![MountSlot::Belt, MountSlot::Apron],
            layer: ShellLayer::L3,
            opt_tier: OptTier::GOpt123,
            voxel_size_meters: Some(0.010),
            required_bones: vec![
                "pelvis".to_string(),
                "skirt_F".to_string(),
                "skirt_B".to_string(),
            ],
            required_sockets: vec!["belt.L".to_string(), "belt.R".to_string()],
            coverage_mask: vec![BodyMaskRegion::Pelvis],
            preserve_mask: vec![
                BodyMaskRegion::Head,
                BodyMaskRegion::Neck,
                BodyMaskRegion::HandL,
                BodyMaskRegion::HandR,
            ],
            clearance_by_region_m: clearance,
            shell_offset_meters: 0.036,
            compatible_rig_profiles: vec!["steppe_standard".to_string()],
            excluded_traits: vec![],
            accommodation_ids: vec![],
            garment_parts: vec![GarmentPartSpec {
                part_id: "waist_gourd_belt".to_string(),
                bone: "pelvis".to_string(),
                rigidity: GarmentPartRigidity::Rigid,
                layer: ShellLayer::L3,
                clearance_m: 0.036,
                voxel_size_meters: 0.010,
                material_id: "leather".to_string(),
                cuff_thickness_m: Some(0.008),
                requires_closed_crown: false,
                declared_openings: vec!["waist_bottom".to_string()],
                split_skirt_side: None,
                first_person_visible: false,
            }],
            cloth_parts: vec![ClothPanelDescriptorV2 {
                id: "apron_sash_streamer".to_string(),
                socket_id: "pelvis".to_string(),
                anchor_bones: vec!["pelvis".to_string(), "skirt_F".to_string()],
                anchor_offset: [0.0, -0.02, 0.11],
                width_m: 0.34,
                height_m: 0.56,
                pinned_edge: "top".to_string(),
                grid_size: [8, 10],
                thickness_m: 0.008,
                min_clearance_m: 0.028,
                max_backward_penetration_m: 0.0,
                collision_capsules: vec!["pelvis".to_string(), "thigh.L".to_string(), "thigh.R".to_string()],
                stiffness: 0.78,
                damping: 0.16,
                wind_drag: 0.42,
                material_id: "fabric".to_string(),
                primary_hex: Some("#2c5364".to_string()),
                trim_hex: Some("#d9a441".to_string()),
            }],
            palette_slots: vec!["fabric_primary".to_string(), "leather".to_string()],
            hair_interaction: None,
            glove_style: None,
            first_person_viewmodel: None,
            has_split_skirt: Some(true),
            has_dynamic_cloth: Some(true),
            wave8b_meta: Some(Wave8bGarmentMeta {
                pack_id: Some("pack_c4_culture_mistfen_spore_alchemists_market".to_string()),
                archetype_key: Some("A05_WAIST_BELT_SASH_APRON".to_string()),
                silhouette_cue: Some("waist-apron".to_string()),
                material_id: Some("fabric".to_string()),
            }),
        }
    }

    fn passing_fit_report(garment_id: &str, layer: ShellLayer) -> FitReport {
        FitReport {
            schema_version: 2,
            garment_id: garment_id.to_string(),
            race_id: "c2_rc_race_steppe_nomad_human".to_string(),
            rig_profile_id: "steppe_standard".to_string(),
            archetype: BodyArchetypeV2::Standard,
            height_permille: 1000,
            layer,
            compatibility_status: CompatibilityStatus::NativeFit,
            evidence_level: FitEvidenceLevel::StaticCageClearance,
            measured_min_clearance_m: layer.default_clearance_m(),
            measured_max_penetration_m: 0.0,
            max_pivot_drift_m: 0.0,
            max_weight_sum_error: 0.0,
            max_soft_weight_step: 0.25,
            min_cuff_thickness_m: Some(0.008),
            protected_regions_intact: true,
            inter_layer_collisions: 0,
            evaluated_poses: vec!["idle".to_string(), "crouch".to_string()],
            accommodation_used_id: None,
            violations: vec![],
            passed: true,
        }
    }

    #[test]
    fn canonical_counts_match_wave8b_and_rig_contracts() {
        assert_eq!(CANONICAL_BODY_BONES_20.len(), 20);
        assert_eq!(CANONICAL_FACIAL_BONES_5.len(), 5);
        assert_eq!(CANONICAL_HUMANOID_BONES_25.len(), 25);
        assert_eq!(CANONICAL_BASE_SOCKETS_9.len(), 9);
        assert_eq!(CANONICAL_EXTENSION_ANCHORS_8.len(), 8);
        assert_eq!(CANONICAL_BODY_MASK_REGIONS_18.len(), 18);
        assert_eq!(PROTECTED_BODY_MASK_REGIONS_4.len(), 4);
        assert_eq!(WAVE8B_MISFILED_HAIR_IDS_16.len(), 16);

        let host_sum: usize = HostSlot::LIVE_WAVE8B_7
            .iter()
            .map(|s| s.wave8b_expected_count())
            .sum();
        assert_eq!(host_sum, WAVE8B_TOTAL_GARMENTS);

        let opt_sum: usize = OptTier::ALL.iter().map(|t| t.wave8b_expected_count()).sum();
        assert_eq!(opt_sum, WAVE8B_TOTAL_GARMENTS);
        assert_eq!(
            OptTier::GOpt12.wave8b_expected_count() + OptTier::GOpt123.wave8b_expected_count(),
            72
        );
        assert_eq!(
            OptTier::GOpt13.wave8b_expected_count() + OptTier::GOpt123.wave8b_expected_count(),
            83
        );
        assert_eq!(
            WAVE8B_TOTAL_GARMENTS * PLAYABLE_RACE_COUNT,
            BASE_COMPATIBILITY_MATRIX_SIZE
        );
        assert_eq!(
            WAVE8B_TOTAL_GARMENTS * PLAYABLE_RACE_COUNT * STATURE_TIER_COUNT,
            FULL_STATURE_COMPATIBILITY_MATRIX_SIZE
        );
    }

    #[test]
    fn validates_steppe_appearance_and_opt123_garment_roundtrip() {
        let recipe = sample_steppe_recipe();
        assert!(validate_appearance_recipe(&recipe).is_ok());
        let recipe_json = serde_json::to_string(&recipe).expect("serialize recipe");
        let parsed_recipe: AppearanceRecipeV2 =
            serde_json::from_str(&recipe_json).expect("deserialize recipe");
        assert_eq!(parsed_recipe, recipe);

        let garment = sample_opt123_garment();
        assert!(validate_garment_descriptor(&garment).is_ok());
        let garment_json = serde_json::to_string(&garment).expect("serialize garment");
        let parsed_garment: GarmentDescriptorV2 =
            serde_json::from_str(&garment_json).expect("deserialize garment");
        assert_eq!(parsed_garment, garment);
    }

    #[test]
    fn enforces_protected_body_mask_and_misfiled_hair_separation() {
        let mut bad_garment = sample_opt123_garment();
        bad_garment.coverage_mask.push(BodyMaskRegion::Head);
        let errs = validate_garment_descriptor(&bad_garment).unwrap_err();
        assert!(errs.iter().any(|e| matches!(
            e,
            CharacterContractError::ForbiddenProtectedRegionCull { region } if region == "HEAD"
        )));

        assert!(resolve_effective_mount_slots(
            "c6_rc_hair_twin_braids",
            HostSlot::HeadwearHat,
            &[MountSlot::Hair],
        )
        .is_ok());

        let hair_err = resolve_effective_mount_slots(
            "c6_rc_hair_twin_braids",
            HostSlot::HeadwearHat,
            &[MountSlot::Hat],
        )
        .unwrap_err();
        assert!(matches!(
            hair_err,
            CharacterContractError::MisfiledHairNotRoutedToHairSlot { .. }
        ));
    }

    #[test]
    fn prepares_loadout_with_hat_hair_coexistence_and_ref_counts() {
        let recipe = sample_steppe_recipe();
        let apron = sample_opt123_garment();
        let mut hat = GarmentDescriptorV2 {
            schema_version: 2,
            id: "c2_ward_hat_morningstar_plumed_beret".to_string(),
            entry_id: None,
            host_slot: HostSlot::HeadwearHat,
            mount_slots: vec![MountSlot::Hat],
            layer: ShellLayer::L2,
            opt_tier: OptTier::GOpt1,
            voxel_size_meters: Some(0.010),
            required_bones: vec!["head".to_string()],
            required_sockets: vec!["head.crown".to_string()],
            coverage_mask: vec![],
            preserve_mask: vec![BodyMaskRegion::Head, BodyMaskRegion::Neck],
            clearance_by_region_m: BTreeMap::from([(BodyMaskRegion::Head, 0.022)]),
            shell_offset_meters: 0.022,
            compatible_rig_profiles: vec!["steppe_standard".to_string()],
            excluded_traits: vec![],
            accommodation_ids: vec![],
            garment_parts: vec![GarmentPartSpec {
                part_id: "beret_crown".to_string(),
                bone: "head".to_string(),
                rigidity: GarmentPartRigidity::Rigid,
                layer: ShellLayer::L2,
                clearance_m: 0.022,
                voxel_size_meters: 0.010,
                material_id: "fabric".to_string(),
                cuff_thickness_m: None,
                requires_closed_crown: true,
                declared_openings: vec!["head_entry".to_string()],
                split_skirt_side: None,
                first_person_visible: false,
            }],
            cloth_parts: vec![],
            palette_slots: vec!["fabric_primary".to_string()],
            hair_interaction: Some(HairInteractionSpec {
                mode: HairRenderVariant::UnderHat,
                hidden_regions: vec!["scalp_crown".to_string()],
                hat_brim_y_m: Some(1.678),
            }),
            glove_style: None,
            first_person_viewmodel: None,
            has_split_skirt: Some(false),
            has_dynamic_cloth: Some(false),
            wave8b_meta: None,
        };

        let fit_hat = passing_fit_report(&hat.id, hat.layer);
        let fit_apron = passing_fit_report(&apron.id, apron.layer);
        let prepared = build_prepared_loadout(
            "cmd_equip_001",
            &recipe,
            "steppe_standard",
            12,
            &[
                ("inst_hat_01", &hat, fit_hat),
                ("inst_apron_01", &apron, fit_apron),
            ],
            vec![],
        )
        .expect("prepared loadout");

        assert!(prepared.all_fits_passed);
        assert_eq!(prepared.transaction_state, EquipTransactionState::Prepared);
        assert_eq!(prepared.hair_state.active_hairstyle_id, recipe.hairstyle_id);
        assert_eq!(prepared.hair_state.render_variant, HairRenderVariant::UnderHat);
        assert_eq!(
            prepared.hair_state.active_headwear_item_id.as_deref(),
            Some("inst_hat_01")
        );
        assert_eq!(
            prepared.body_mask_ref_counts.get(&BodyMaskRegion::Pelvis),
            Some(&1)
        );
        assert!(!prepared.hidden_body_regions.contains(&BodyMaskRegion::Head));

        // Unequipping hat restores hair.default without mutating recipe.hairstyle_id.
        let restored = resolve_hair_coexistence(&recipe.hairstyle_id, None);
        assert_eq!(restored.active_hairstyle_id, recipe.hairstyle_id);
        assert_eq!(restored.render_variant, HairRenderVariant::Default);
        assert!(restored.active_headwear_item_id.is_none());

        // Reject invalid passing fit report with penetration > 3mm.
        hat.id = "c2_ward_hat_morningstar_plumed_beret".to_string();
        let mut bad_fit = passing_fit_report(&hat.id, hat.layer);
        bad_fit.measured_max_penetration_m = 0.004;
        assert!(validate_fit_report(&bad_fit).is_err());
    }
}
