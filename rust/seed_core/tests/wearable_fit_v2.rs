//! Comprehensive integration test suite for `WP-AC17`:
//! Rust `WearableFitterV2`, parametric `BodyCage`, true geometric clearance,
//! multi-layer `L1+L2+L3+L4` collision validation, rigid hardware non-distortion,
//! split-skirt gait ROM sweeps, special head shapes + hair coexistence, fail-closed
//! negative rejections, and legacy `outfit::fit()` backward compatibility.

use std::collections::{BTreeMap, BTreeSet};

use seed_core::character_v2::body_cage::{
    BodyBuildPreset, BodyCage, BodyCageCatalog, BodyProfileRequest, DEFAULT_REFERENCE_RACE_ID,
    HERO_SCALE_TIERS,
};
use seed_core::character_v2::clearance::{SkinWeight, MAX_RIGID_EDGE_DISTORTION_RATIO};
use seed_core::character_v2::fit::{
    prepare_loadout, validate_fit, EquipFitRequest, FitV2Error, GarmentFitInput,
    GarmentPartGeometry, RigidAnchorMode, WearableFitCatalog, WearableFitterV2,
};
use seed_core::character_v2::{
    resolve_hair_coexistence, validate_fit_report, AppearanceRecipeV2, BodyMaskRegion,
    BodyProfileRecipe, ClothPanelDescriptorV2, CompatibilityStatus, EquipTransactionState,
    EquipmentLoadout, EquippedItemRef, EyePupilStyle, FitEvidenceLevel, GarmentDescriptorV2,
    GarmentPartRigidity, GarmentPartSpec, HairCoexistenceState, HairInteractionSpec,
    HairRenderVariant, HostSlot, MountSlot, OptTier, ShellLayer, SplitSkirtSide, WornLayerMap,
    CANONICAL_RIG_VERSION_V2, CHARACTER_V2_SCHEMA_VERSION,
};
use seed_core::motion_v2::{
    MotionPoseFrameV2, PoseDiagnostics, RigTopologyId, MOTION_V2_SCHEMA_VERSION,
};
use seed_core::outfit::{
    fit as legacy_fit, fit_legacy_mesh_via_v2, fit_segmented_garment, fit_v2, BodyArchetype,
    BodyProfile, BoneWeight, GarmentLayer, GarmentMesh, GarmentRigidity, RestBody,
    SegmentShellSpec, VoxelGarmentAsset, VoxelGarmentBundle,
};

// ============================================================================
// Procedural 3D Test Garment Builders (Authored on Canonical Standard 1.00 Cage)
// ============================================================================

/// Builds a true 3D offset shell patch directly from the canonical reference body cage's
/// surface triangles matching `regions`, offset outward along true surface normals by `clearance_m`.
fn build_cage_offset_part(
    ref_cage: &BodyCage,
    part_id: &str,
    primary_bone: &str,
    regions: &[BodyMaskRegion],
    layer: ShellLayer,
    clearance_m: f32,
    rigidity: GarmentPartRigidity,
    y_filter: Option<(f32, f32)>,
) -> GarmentPartGeometry {
    let region_set: BTreeSet<BodyMaskRegion> = regions.iter().copied().collect();
    let mut index_remap: BTreeMap<usize, usize> = BTreeMap::new();
    let mut vertices: Vec<[f32; 3]> = Vec::new();
    let mut weights: Vec<Vec<SkinWeight>> = Vec::new();
    let mut triangles: Vec<[usize; 3]> = Vec::new();

    for &[ia, ib, ic] in &ref_cage.surface_mesh.triangles {
        let va = ref_cage.surface_mesh.vertices[ia];
        let vb = ref_cage.surface_mesh.vertices[ib];
        let vc = ref_cage.surface_mesh.vertices[ic];
        if !region_set.contains(&va.region)
            || !region_set.contains(&vb.region)
            || !region_set.contains(&vc.region)
        {
            continue;
        }
        if let Some((ymin, ymax)) = y_filter {
            if va.position[1] < ymin
                || va.position[1] > ymax
                || vb.position[1] < ymin
                || vb.position[1] > ymax
                || vc.position[1] < ymin
                || vc.position[1] > ymax
            {
                continue;
            }
        }
        // For valid positive-clearance shells, carve natural anatomical armholes/inseams by
        // excluding vertices whose outward offset intersects an adjacent body component.
        if clearance_m > 0.0 {
            let tri_ok = [va, vb, vc].iter().all(|cv| {
                let offset_pos = [
                    cv.position[0] + cv.normal[0] * clearance_m,
                    cv.position[1] + cv.normal[1] * clearance_m,
                    cv.position[2] + cv.normal[2] * clearance_m,
                ];
                let bind = ref_cage.closest_surface_binding(offset_pos);
                let clearance_ok = bind.signed_clearance_m >= (clearance_m * 0.72).max(0.006);
                // Keep extra lateral margin around upper-torso armholes for stout biceps
                let in_armhole_zone = matches!(
                    cv.region,
                    BodyMaskRegion::Chest | BodyMaskRegion::Back | BodyMaskRegion::Abdomen
                ) && cv.position[1] > 1.05
                    && offset_pos[0].abs() > 0.165;
                clearance_ok && !in_armhole_zone
            });
            if !tri_ok {
                continue;
            }
        }
        let mut tri = [0usize; 3];
        for (slot, orig_idx) in tri.iter_mut().zip([ia, ib, ic]) {
            if let Some(&mapped) = index_remap.get(&orig_idx) {
                *slot = mapped;
            } else {
                let cv = ref_cage.surface_mesh.vertices[orig_idx];
                let offset_pos = [
                    cv.position[0] + cv.normal[0] * clearance_m,
                    cv.position[1] + cv.normal[1] * clearance_m,
                    cv.position[2] + cv.normal[2] * clearance_m,
                ];
                let new_idx = vertices.len();
                vertices.push(offset_pos);
                let bone_name = match cv.region {
                    BodyMaskRegion::Pelvis => "pelvis",
                    BodyMaskRegion::Abdomen => "spine",
                    BodyMaskRegion::Chest | BodyMaskRegion::Back => "chest",
                    BodyMaskRegion::UpperArmL => "upperArm.L",
                    BodyMaskRegion::UpperArmR => "upperArm.R",
                    BodyMaskRegion::ForearmL => "forearm.L",
                    BodyMaskRegion::ForearmR => "forearm.R",
                    BodyMaskRegion::ThighL => "thigh.L",
                    BodyMaskRegion::ThighR => "thigh.R",
                    BodyMaskRegion::ShinL => "shin.L",
                    BodyMaskRegion::ShinR => "shin.R",
                    BodyMaskRegion::Head => "head",
                    _ => primary_bone,
                };
                let w = if rigidity == GarmentPartRigidity::Rigid {
                    vec![SkinWeight {
                        bone: primary_bone.to_string(),
                        weight: 1.0,
                    }]
                } else if bone_name == primary_bone {
                    vec![SkinWeight {
                        bone: primary_bone.to_string(),
                        weight: 1.0,
                    }]
                } else {
                    // Smooth cross-bone transition (max delta across boundary <= 0.50 < 0.65)
                    vec![
                        SkinWeight {
                            bone: bone_name.to_string(),
                            weight: 0.6,
                        },
                        SkinWeight {
                            bone: primary_bone.to_string(),
                            weight: 0.4,
                        },
                    ]
                };
                weights.push(w);
                index_remap.insert(orig_idx, new_idx);
                *slot = new_idx;
            }
        }
        triangles.push(tri);
    }

    GarmentPartGeometry {
        part_id: part_id.to_string(),
        primary_bone: primary_bone.to_string(),
        rigidity,
        rigid_anchor_mode: None,
        layer,
        vertices,
        triangles,
        weights,
        cuff_thickness_m: Some(0.008),
        requires_closed_crown: false,
        crown_closed: false,
        declared_openings: vec!["neck_opening".to_string(), "bottom_hem".to_string()],
        boundary_openings: vec!["neck_opening".to_string(), "bottom_hem".to_string()],
        split_skirt_side: None,
    }
}

/// Builds a rigid localized hardware box/plate (buckle, pauldron, quiver) centered at `center`.
fn build_rigid_box_part(
    part_id: &str,
    primary_bone: &str,
    anchor_mode: RigidAnchorMode,
    layer: ShellLayer,
    center: [f32; 3],
    half_extents: [f32; 3],
) -> GarmentPartGeometry {
    let [cx, cy, cz] = center;
    let [hx, hy, hz] = half_extents;
    let vertices = vec![
        [cx - hx, cy - hy, cz + hz],
        [cx + hx, cy - hy, cz + hz],
        [cx + hx, cy + hy, cz + hz],
        [cx - hx, cy + hy, cz + hz],
        [cx - hx, cy - hy, cz - hz],
        [cx + hx, cy - hy, cz - hz],
        [cx + hx, cy + hy, cz - hz],
        [cx - hx, cy + hy, cz - hz],
    ];
    let triangles = vec![
        [0, 1, 2],
        [0, 2, 3],
        [5, 4, 7],
        [5, 7, 6],
        [4, 0, 3],
        [4, 3, 7],
        [1, 5, 6],
        [1, 6, 2],
        [3, 2, 6],
        [3, 6, 7],
        [4, 5, 1],
        [4, 1, 0],
    ];
    let weights = (0..vertices.len())
        .map(|_| {
            vec![SkinWeight {
                bone: primary_bone.to_string(),
                weight: 1.0,
            }]
        })
        .collect();

    GarmentPartGeometry {
        part_id: part_id.to_string(),
        primary_bone: primary_bone.to_string(),
        rigidity: GarmentPartRigidity::Rigid,
        rigid_anchor_mode: Some(anchor_mode),
        layer,
        vertices,
        triangles,
        weights,
        cuff_thickness_m: Some(0.010),
        requires_closed_crown: false,
        crown_closed: false,
        declared_openings: vec![],
        boundary_openings: vec![],
        split_skirt_side: None,
    }
}

/// Builds a closed rigid helmet/hat dome on the reference cage with configurable brim height `y_min`.
fn build_headwear_dome_part(
    ref_cage: &BodyCage,
    part_id: &str,
    layer: ShellLayer,
    clearance_m: f32,
    y_min_m: f32,
    crown_closed: bool,
    openings: Vec<String>,
) -> GarmentPartGeometry {
    let mut part = build_cage_offset_part(
        ref_cage,
        part_id,
        "head",
        &[BodyMaskRegion::Head],
        layer,
        clearance_m,
        GarmentPartRigidity::Rigid,
        Some((y_min_m, 2.0)),
    );
    part.rigid_anchor_mode = Some(RigidAnchorMode::BoneSocket {
        socket_or_bone: "head.crown".to_string(),
    });
    part.requires_closed_crown = true;
    part.crown_closed = crown_closed;
    part.declared_openings = openings.clone();
    part.boundary_openings = openings;
    part
}

/// Builds a genuine `G-OPT12` split-skirt with separate front (`skirt_F`) and back (`skirt_B`)
/// panels leaving open lateral slits and smooth `pelvis -> skirt_F/B` skin weights.
fn build_split_skirt_input(ref_cage: &BodyCage) -> GarmentFitInput {
    let hip_y = ref_cage.landmarks.pelvis_y;
    let hem_y = ref_cage.landmarks.knee_y + 0.04;
    let rows = 5usize;
    let cols = 5usize;

    let make_panel = |side: SplitSkirtSide| -> GarmentPartGeometry {
        let is_front = side == SplitSkirtSide::Front;
        let skirt_bone = if is_front { "skirt_F" } else { "skirt_B" };
        let z_sign = if is_front { 1.0_f32 } else { -1.0_f32 };
        let mut verts = Vec::with_capacity(rows * cols);
        let mut weights = Vec::with_capacity(rows * cols);
        let mut tris = Vec::new();

        for r in 0..rows {
            let t = r as f32 / (rows - 1) as f32;
            let y = hip_y + (hem_y - hip_y) * t;
            // Gently flared A-line panel clearing both front pelvis and sculpted rear glutes
            let base_z = if is_front { 0.168 } else { 0.194 };
            let z_rad = base_z + t * 0.044;
            let half_w = 0.138 + t * 0.024;
            let w_skirt = match r {
                0 => 0.45,
                1 => 0.90,
                _ => 1.0,
            };
            let w_pelvis = 1.0 - w_skirt;

            for c in 0..cols {
                let u = c as f32 / (cols - 1) as f32;
                let angle = (-0.50 + u * 1.00) * std::f32::consts::FRAC_PI_2;
                let x = half_w * angle.sin();
                let z = z_sign * z_rad * angle.cos().max(0.82);
                verts.push([x, y, z]);
                if w_pelvis > 1e-4 {
                    weights.push(vec![
                        SkinWeight {
                            bone: skirt_bone.to_string(),
                            weight: w_skirt,
                        },
                        SkinWeight {
                            bone: "pelvis".to_string(),
                            weight: w_pelvis,
                        },
                    ]);
                } else {
                    weights.push(vec![SkinWeight {
                        bone: skirt_bone.to_string(),
                        weight: 1.0,
                    }]);
                }
            }
        }
        for r in 0..(rows - 1) {
            for c in 0..(cols - 1) {
                let v00 = r * cols + c;
                let v01 = v00 + 1;
                let v10 = (r + 1) * cols + c;
                let v11 = v10 + 1;
                if is_front {
                    tris.push([v00, v10, v01]);
                    tris.push([v01, v10, v11]);
                } else {
                    tris.push([v00, v01, v10]);
                    tris.push([v01, v11, v10]);
                }
            }
        }

        GarmentPartGeometry {
            part_id: if is_front {
                "steppe_skirt_front".to_string()
            } else {
                "steppe_skirt_back".to_string()
            },
            primary_bone: skirt_bone.to_string(),
            rigidity: GarmentPartRigidity::Soft,
            rigid_anchor_mode: None,
            layer: ShellLayer::L2,
            vertices: verts,
            triangles: tris,
            weights,
            cuff_thickness_m: Some(0.008),
            requires_closed_crown: false,
            crown_closed: false,
            declared_openings: vec!["waist_top".to_string(), "lateral_slit".to_string(), "bottom_hem".to_string()],
            boundary_openings: vec!["waist_top".to_string(), "lateral_slit".to_string(), "bottom_hem".to_string()],
            split_skirt_side: Some(side),
        }
    };

    let front = make_panel(SplitSkirtSide::Front);
    let back = make_panel(SplitSkirtSide::Back);

    let descriptor = GarmentDescriptorV2 {
        schema_version: CHARACTER_V2_SCHEMA_VERSION,
        id: "c2_ward_skirt_steppe_riding_split".to_string(),
        entry_id: None,
        host_slot: HostSlot::LowerOutfit,
        mount_slots: vec![MountSlot::Skirt],
        layer: ShellLayer::L2,
        opt_tier: OptTier::GOpt12,
        voxel_size_meters: Some(0.010),
        required_bones: vec![
            "pelvis".to_string(),
            "skirt_F".to_string(),
            "skirt_B".to_string(),
        ],
        required_sockets: vec!["pelvis".to_string()],
        coverage_mask: vec![BodyMaskRegion::Pelvis],
        preserve_mask: BodyMaskRegion::PROTECTED_4.to_vec(),
        clearance_by_region_m: BTreeMap::from([(BodyMaskRegion::Pelvis, 0.024)]),
        shell_offset_meters: 0.024,
        compatible_rig_profiles: vec!["steppe_standard".to_string()],
        excluded_traits: vec![],
        accommodation_ids: vec![],
        garment_parts: vec![
            GarmentPartSpec {
                part_id: "steppe_skirt_front".to_string(),
                bone: "skirt_F".to_string(),
                rigidity: GarmentPartRigidity::Soft,
                layer: ShellLayer::L2,
                clearance_m: 0.024,
                voxel_size_meters: 0.010,
                material_id: "fabric".to_string(),
                cuff_thickness_m: Some(0.008),
                requires_closed_crown: false,
                declared_openings: vec!["lateral_slit".to_string()],
                split_skirt_side: Some(SplitSkirtSide::Front),
                first_person_visible: false,
            },
            GarmentPartSpec {
                part_id: "steppe_skirt_back".to_string(),
                bone: "skirt_B".to_string(),
                rigidity: GarmentPartRigidity::Soft,
                layer: ShellLayer::L2,
                clearance_m: 0.024,
                voxel_size_meters: 0.010,
                material_id: "fabric".to_string(),
                cuff_thickness_m: Some(0.008),
                requires_closed_crown: false,
                declared_openings: vec!["lateral_slit".to_string()],
                split_skirt_side: Some(SplitSkirtSide::Back),
                first_person_visible: false,
            },
        ],
        cloth_parts: vec![],
        palette_slots: vec!["fabric_primary".to_string()],
        hair_interaction: None,
        glove_style: None,
        first_person_viewmodel: None,
        has_split_skirt: Some(true),
        has_dynamic_cloth: Some(false),
        wave8b_meta: None,
    };

    GarmentFitInput {
        descriptor,
        parts: vec![front, back],
        authored_pivots: ref_cage.protected_pivots(),
        target_skeleton_bones: None,
    }
}

fn sample_recipe(race_id: &str, rig_profile_id: &str, build: BodyBuildPreset) -> AppearanceRecipeV2 {
    AppearanceRecipeV2 {
        schema_version: CHARACTER_V2_SCHEMA_VERSION,
        actor_id: "hero_tester_0001".to_string(),
        race_id: race_id.to_string(),
        subrace_id: None,
        rig_version: CANONICAL_RIG_VERSION_V2.to_string(),
        rig_profile_id: Some(rig_profile_id.to_string()),
        body_profile: BodyProfileRecipe {
            profile_id: build.as_str().to_string(),
            archetype: build.archetype(),
            height_permille: build.height_permille(),
            shoulder_permille: build.shoulder_permille(),
            waist_permille: build.waist_permille(),
            hip_permille: Some(build.hip_permille()),
            muscle_permille: build.muscle_permille(),
        },
        height_scale: build.height_scale(),
        height_cm: (176.0 * build.height_scale()).round() as u16,
        face_preset_id: "steppe_heroic_01".to_string(),
        face_style: seed_core::character_v2::default_face_style(),
        eye_shape_id: None,
        nose_style_id: None,
        mouth_style_id: None,
        hairstyle_id: "c6_rc_hair_twin_braids".to_string(),
        eyebrow_id: "straight_02".to_string(),
        beard_id: None,
        face_accessory_id: None,
        ear_horn_attachment_id: None,
        species_attachments: vec![],
        skin_tone_hex: "#dca57c".to_string(),
        hair_color_hex: "#201916".to_string(),
        eye_iris_hex: "#a16220".to_string(),
        eye_pupil_style: EyePupilStyle::Round,
        eyebrow_color_hex: "#1e1612".to_string(),
        beard_color_hex: None,
        tattoo_scar_id: None,
        marks: vec![],
        palette_ids: None,
        palette_channels: BTreeMap::new(),
        cultural_wardrobe_seed: 2026122209,
        generator_version: 1,
        revision: 4,
    }
}

fn make_torso_layer_input(
    ref_cage: &BodyCage,
    id: &str,
    host_slot: HostSlot,
    mount_slot: MountSlot,
    layer: ShellLayer,
    clearance_m: f32,
    with_cloth: bool,
) -> GarmentFitInput {
    let torso_part = build_cage_offset_part(
        ref_cage,
        &format!("{id}_body"),
        "chest",
        &[BodyMaskRegion::Chest, BodyMaskRegion::Back, BodyMaskRegion::Abdomen],
        layer,
        clearance_m,
        GarmentPartRigidity::Soft,
        None,
    );

    let cloth_parts = if with_cloth {
        vec![ClothPanelDescriptorV2 {
            id: format!("{id}_cape_panel"),
            socket_id: "cape.root".to_string(),
            anchor_bones: vec!["chest".to_string()],
            anchor_offset: [0.0, 0.0, -0.055],
            width_m: 0.44,
            height_m: 0.92,
            pinned_edge: "top".to_string(),
            grid_size: [8, 10],
            thickness_m: 0.008,
            min_clearance_m: 0.032,
            max_backward_penetration_m: 0.0,
            collision_capsules: vec![
                "chest".to_string(),
                "upper_back".to_string(),
                "pelvis".to_string(),
            ],
            stiffness: 0.72,
            damping: 0.18,
            wind_drag: 0.45,
            material_id: "fabric".to_string(),
            primary_hex: Some("#2c4a5e".to_string()),
            trim_hex: Some("#d6a94e".to_string()),
        }]
    } else {
        vec![]
    };

    let (min_b, max_b) = layer.clearance_band_m();
    let offset_in_band = clearance_m.clamp(min_b, max_b);

    let descriptor = GarmentDescriptorV2 {
        schema_version: CHARACTER_V2_SCHEMA_VERSION,
        id: id.to_string(),
        entry_id: Some(id.to_string()),
        host_slot,
        mount_slots: vec![mount_slot],
        layer,
        opt_tier: if with_cloth { OptTier::GOpt13 } else { OptTier::GOpt1 },
        voxel_size_meters: Some(0.010),
        required_bones: vec!["chest".to_string(), "spine".to_string()],
        required_sockets: if with_cloth {
            vec!["cape.root".to_string()]
        } else {
            vec![]
        },
        coverage_mask: vec![BodyMaskRegion::Chest, BodyMaskRegion::Back],
        preserve_mask: BodyMaskRegion::PROTECTED_4.to_vec(),
        clearance_by_region_m: BTreeMap::from([(BodyMaskRegion::Chest, offset_in_band)]),
        shell_offset_meters: offset_in_band,
        compatible_rig_profiles: vec!["steppe_standard".to_string()],
        excluded_traits: vec![],
        accommodation_ids: vec![],
        garment_parts: vec![GarmentPartSpec {
            part_id: format!("{id}_body"),
            bone: "chest".to_string(),
            rigidity: GarmentPartRigidity::Soft,
            layer,
            clearance_m: offset_in_band,
            voxel_size_meters: 0.010,
            material_id: if layer == ShellLayer::L3 {
                "forged_metal".to_string()
            } else {
                "fabric".to_string()
            },
            cuff_thickness_m: Some(0.008),
            requires_closed_crown: false,
            declared_openings: vec!["neck_opening".to_string(), "bottom_hem".to_string()],
            split_skirt_side: None,
            first_person_visible: true,
        }],
        cloth_parts,
        palette_slots: vec!["fabric_primary".to_string()],
        hair_interaction: None,
        glove_style: None,
        first_person_viewmodel: None,
        has_split_skirt: Some(false),
        has_dynamic_cloth: Some(with_cloth),
        wave8b_meta: None,
    };

    GarmentFitInput {
        descriptor,
        parts: vec![torso_part],
        authored_pivots: ref_cage.protected_pivots(),
        target_skeleton_bones: None,
    }
}

// ============================================================================
// 1. BodyCage Catalog, 17 Races, 4 Builds, 3 Hero Scale Tiers & 4 Shell Bands
// ============================================================================

#[test]
fn catalog_covers_all_17_races_4_builds_3_hero_scales_25_bones_and_4_shell_layers() {
    let catalog = BodyCageCatalog::from_bundled().expect("load bundled body cage catalog");
    assert_eq!(catalog.race_count(), 17);
    assert_eq!(catalog.build_count(), 4);

    // Every playable race builds a valid cage across all 3 hero scale tiers (0.88, 1.00, 1.14)
    let race_ids: Vec<String> = catalog
        .playable_race_ids()
        .into_iter()
        .map(str::to_string)
        .collect();
    assert_eq!(race_ids.len(), 17);

    let ref_cage = catalog.build_reference_cage().expect("standard reference cage");
    assert!((ref_cage.landmarks.sole_y - 0.0).abs() < 1e-6);
    assert!((ref_cage.landmarks.crotch_y - 0.835).abs() < 1e-4);
    assert!((ref_cage.landmarks.clavicle_y - 1.434).abs() < 1e-4);
    assert!((ref_cage.landmarks.chin_y - 1.498).abs() < 1e-4);
    assert!((ref_cage.landmarks.head_crown_y - 1.738).abs() < 1e-4);

    for race_id in &race_ids {
        for &scale in &HERO_SCALE_TIERS {
            let cage = catalog
                .build_body_cage(&BodyProfileRequest::for_race_and_scale(race_id, scale))
                .expect("race + hero scale cage");
            assert_eq!(cage.rig_version, CANONICAL_RIG_VERSION_V2);
            assert_eq!(cage.body_mask.len(), 18);
            assert_eq!(cage.available_bone_set(false).len(), 25);
            assert_eq!(cage.base_sockets.len(), 9);
            assert_eq!(cage.extension_anchors.len(), 8);
            assert_eq!(
                cage.surface_mesh.triangles.len(),
                ref_cage.surface_mesh.triangles.len()
            );
        }
    }

    // Continuous scaling + out-of-range rejection
    let mid_cage = catalog
        .build_body_cage(&BodyProfileRequest::for_race_and_scale(
            DEFAULT_REFERENCE_RACE_ID,
            1.07,
        ))
        .expect("continuous scale 1.07");
    assert_eq!(mid_cage.profile.height_permille, 1070);
    assert!(catalog
        .build_body_cage(&BodyProfileRequest::for_race_and_scale(
            DEFAULT_REFERENCE_RACE_ID,
            0.80,
        ))
        .is_err());
    assert!(catalog
        .build_body_cage(&BodyProfileRequest::for_race_and_scale(
            DEFAULT_REFERENCE_RACE_ID,
            1.22,
        ))
        .is_err());

    // Exact 4 concentric shell clearance bands (L1: 8-15mm, L2: 18-30mm, L3: 32-50mm, L4: 52-90mm)
    assert_eq!(ShellLayer::L1.clearance_band_m(), (0.008, 0.015));
    assert_eq!(ShellLayer::L2.clearance_band_m(), (0.018, 0.030));
    assert_eq!(ShellLayer::L3.clearance_band_m(), (0.032, 0.050));
    assert_eq!(ShellLayer::L4.clearance_band_m(), (0.052, 0.090));
}

// ============================================================================
// 2. Soft-Weighted Sleeved Tunic & Trousers Across 0.88 / 1.00 / Stout / 1.14
// ============================================================================

#[test]
fn fits_soft_sleeved_tunic_and_trousers_across_all_stature_tiers_and_stout() {
    let fitter = WearableFitterV2::from_bundled().expect("fitter");
    let ref_cage = fitter.reference_cage().clone();

    let torso = build_cage_offset_part(
        &ref_cage,
        "tunic_torso",
        "chest",
        &[BodyMaskRegion::Chest, BodyMaskRegion::Back, BodyMaskRegion::Abdomen],
        ShellLayer::L2,
        0.022,
        GarmentPartRigidity::Soft,
        None,
    );
    let sleeve_l = build_cage_offset_part(
        &ref_cage,
        "tunic_sleeve_l",
        "upperArm.L",
        &[BodyMaskRegion::UpperArmL, BodyMaskRegion::ForearmL],
        ShellLayer::L2,
        0.022,
        GarmentPartRigidity::Soft,
        None,
    );
    let sleeve_r = build_cage_offset_part(
        &ref_cage,
        "tunic_sleeve_r",
        "upperArm.R",
        &[BodyMaskRegion::UpperArmR, BodyMaskRegion::ForearmR],
        ShellLayer::L2,
        0.022,
        GarmentPartRigidity::Soft,
        None,
    );

    let tunic_input = GarmentFitInput {
        descriptor: GarmentDescriptorV2 {
            schema_version: CHARACTER_V2_SCHEMA_VERSION,
            id: "c2_ward_tunic_steppe_sleeved".to_string(),
            entry_id: None,
            host_slot: HostSlot::UpperOutfit,
            mount_slots: vec![MountSlot::OuterTop],
            layer: ShellLayer::L2,
            opt_tier: OptTier::GOpt1,
            voxel_size_meters: Some(0.010),
            required_bones: vec![
                "spine".to_string(),
                "chest".to_string(),
                "upperArm.L".to_string(),
                "forearm.L".to_string(),
                "upperArm.R".to_string(),
                "forearm.R".to_string(),
            ],
            required_sockets: vec![],
            coverage_mask: vec![
                BodyMaskRegion::Chest,
                BodyMaskRegion::Back,
                BodyMaskRegion::Abdomen,
                BodyMaskRegion::UpperArmL,
                BodyMaskRegion::UpperArmR,
            ],
            preserve_mask: BodyMaskRegion::PROTECTED_4.to_vec(),
            clearance_by_region_m: BTreeMap::from([(BodyMaskRegion::Chest, 0.022)]),
            shell_offset_meters: 0.022,
            compatible_rig_profiles: vec!["steppe_standard".to_string()],
            excluded_traits: vec![],
            accommodation_ids: vec![],
            garment_parts: vec![],
            cloth_parts: vec![],
            palette_slots: vec!["fabric_primary".to_string()],
            hair_interaction: None,
            glove_style: None,
            first_person_viewmodel: None,
            has_split_skirt: Some(false),
            has_dynamic_cloth: Some(false),
            wave8b_meta: None,
        },
        parts: vec![torso, sleeve_l, sleeve_r],
        authored_pivots: ref_cage.protected_pivots(),
        target_skeleton_bones: None,
    };

    let leg_l = build_cage_offset_part(
        &ref_cage,
        "trouser_leg_l",
        "thigh.L",
        &[BodyMaskRegion::ThighL, BodyMaskRegion::ShinL],
        ShellLayer::L2,
        0.021,
        GarmentPartRigidity::Soft,
        None,
    );
    let leg_r = build_cage_offset_part(
        &ref_cage,
        "trouser_leg_r",
        "thigh.R",
        &[BodyMaskRegion::ThighR, BodyMaskRegion::ShinR],
        ShellLayer::L2,
        0.021,
        GarmentPartRigidity::Soft,
        None,
    );
    let trousers_input = GarmentFitInput {
        descriptor: GarmentDescriptorV2 {
            schema_version: CHARACTER_V2_SCHEMA_VERSION,
            id: "c2_ward_trousers_steppe_wool".to_string(),
            entry_id: None,
            host_slot: HostSlot::LowerOutfit,
            mount_slots: vec![MountSlot::OuterBottom],
            layer: ShellLayer::L2,
            opt_tier: OptTier::GOpt1,
            voxel_size_meters: Some(0.010),
            required_bones: vec![
                "pelvis".to_string(),
                "thigh.L".to_string(),
                "shin.L".to_string(),
                "thigh.R".to_string(),
                "shin.R".to_string(),
            ],
            required_sockets: vec![],
            coverage_mask: vec![
                BodyMaskRegion::Pelvis,
                BodyMaskRegion::ThighL,
                BodyMaskRegion::ThighR,
            ],
            preserve_mask: BodyMaskRegion::PROTECTED_4.to_vec(),
            clearance_by_region_m: BTreeMap::from([(BodyMaskRegion::ThighL, 0.021)]),
            shell_offset_meters: 0.021,
            compatible_rig_profiles: vec!["steppe_standard".to_string()],
            excluded_traits: vec![],
            accommodation_ids: vec![],
            garment_parts: vec![],
            cloth_parts: vec![],
            palette_slots: vec!["fabric_primary".to_string()],
            hair_interaction: None,
            glove_style: None,
            first_person_viewmodel: None,
            has_split_skirt: Some(false),
            has_dynamic_cloth: Some(false),
            wave8b_meta: None,
        },
        parts: vec![leg_l, leg_r],
        authored_pivots: ref_cage.protected_pivots(),
        target_skeleton_bones: None,
    };

    // Test all 4 presets: petite (0.88), standard (1.00), stout, tall (1.14)
    for build in BodyBuildPreset::ALL {
        let target_cage = fitter
            .build_target_cage(&BodyProfileRequest::for_build(build))
            .expect("target cage");
        for garment_in in [&tunic_input, &trousers_input] {
            let plan = fitter
                .fit_garment(&target_cage, garment_in, &[])
                .expect("soft garment must fit all stature tiers and stout");
            assert!(plan.reuses_body_skeleton);
            assert!(plan.fit_report.passed);
            assert!(validate_fit_report(&plan.fit_report).is_ok());
            assert!(plan.fit_report.measured_min_clearance_m > 0.010);
            assert_eq!(plan.fit_report.measured_max_penetration_m, 0.0);
            assert!(plan.fit_report.max_pivot_drift_m <= 1e-4);
            assert!(plan.fit_report.max_weight_sum_error <= 1e-4);
            assert!(plan.fit_report.max_soft_weight_step <= 0.65);
            assert_eq!(plan.preserved_pivots, target_cage.protected_pivots());

            // Independent post-fit revalidation via Astra Section 16.2 `validate_fit`
            let recheck = validate_fit(&target_cage, &plan, &[]).expect("validate_fit");
            assert!(recheck.passed);
            assert!(recheck.violations.is_empty());
        }
    }
}

// ============================================================================
// 3. Soft Weight Continuity & Normalization Negative Rejections
// ============================================================================

#[test]
fn rejects_discontinuous_soft_weights_and_unnormalized_weights_fail_closed() {
    let fitter = WearableFitterV2::from_bundled().expect("fitter");
    let ref_cage = fitter.reference_cage().clone();
    let mut bad = make_torso_layer_input(
        &ref_cage,
        "c2_ward_bad_weights_tunic",
        HostSlot::UpperOutfit,
        MountSlot::OuterTop,
        ShellLayer::L2,
        0.022,
        false,
    );

    // Inject abrupt same-bone jump across first triangle edge (1.0 chest -> 0.0 chest / 1.0 spine)
    let [v0, v1, _] = bad.parts[0].triangles[0];
    bad.parts[0].weights[v0] = vec![SkinWeight {
        bone: "chest".to_string(),
        weight: 1.0,
    }];
    bad.parts[0].weights[v1] = vec![SkinWeight {
        bone: "spine".to_string(),
        weight: 1.0,
    }];
    assert!(matches!(
        fitter.fit_garment(&ref_cage, &bad, &[]),
        Err(FitV2Error::WeightValidationFailed { .. })
    ));

    // Unnormalized weight sum != 1.0
    bad.parts[0].weights[v1] = vec![SkinWeight {
        bone: "chest".to_string(),
        weight: 0.72,
    }];
    assert!(matches!(
        fitter.fit_garment(&ref_cage, &bad, &[]),
        Err(FitV2Error::WeightValidationFailed { .. })
    ));
}

// ============================================================================
// 4. Rigid Hardware Non-Distortion Across 0.88 / 1.00 / Stout / 1.14
// ============================================================================

#[test]
fn preserves_rigid_hardware_geometry_without_distortion_across_all_builds() {
    let fitter = WearableFitterV2::from_bundled().expect("fitter");
    let ref_cage = fitter.reference_cage().clone();

    let buckle = build_rigid_box_part(
        "brass_belt_buckle",
        "pelvis",
        RigidAnchorMode::CagePatchCentroid {
            region: BodyMaskRegion::Pelvis,
        },
        ShellLayer::L3,
        [0.0, ref_cage.landmarks.pelvis_y, 0.165],
        [0.032, 0.024, 0.012],
    );
    let pauldron = build_rigid_box_part(
        "iron_pauldron_l",
        "shoulder.L",
        RigidAnchorMode::BoneSocket {
            socket_or_bone: "shoulder.L".to_string(),
        },
        ShellLayer::L3,
        [-0.275, ref_cage.landmarks.shoulder_y + 0.045, -0.008],
        [0.032, 0.028, 0.042],
    );
    let quiver = build_rigid_box_part(
        "leather_back_quiver",
        "chest",
        RigidAnchorMode::BoneSocket {
            socket_or_bone: "back.high".to_string(),
        },
        ShellLayer::L4,
        [0.055, ref_cage.landmarks.chest_peak_y, -0.225],
        [0.035, 0.145, 0.035],
    );
    let hat_crown = build_headwear_dome_part(
        &ref_cage,
        "felt_hat_crown",
        ShellLayer::L2,
        0.026,
        1.675,
        true,
        vec!["head_entry".to_string()],
    );

    let fixtures = [
        ("c2_ward_belt_brass_buckle", HostSlot::WaistOrnament, MountSlot::Belt, ShellLayer::L3, buckle, vec!["pelvis"]),
        ("c2_ward_pauldron_iron_l", HostSlot::UpperOutfit, MountSlot::ArmorChest, ShellLayer::L3, pauldron, vec!["shoulder.L"]),
        ("c2_ward_quiver_ranger", HostSlot::CloakBackpiece, MountSlot::BackAccessory, ShellLayer::L4, quiver, vec!["chest"]),
        ("c2_ward_hat_felt_crown", HostSlot::HeadwearHat, MountSlot::Hat, ShellLayer::L2, hat_crown, vec!["head"]),
    ];

    for (id, host_slot, mount_slot, layer, part, req_bones) in fixtures {
        let input = GarmentFitInput {
            descriptor: GarmentDescriptorV2 {
                schema_version: CHARACTER_V2_SCHEMA_VERSION,
                id: id.to_string(),
                entry_id: None,
                host_slot,
                mount_slots: vec![mount_slot],
                layer,
                opt_tier: OptTier::GOpt1,
                voxel_size_meters: Some(0.010),
                required_bones: req_bones.into_iter().map(str::to_string).collect(),
                required_sockets: vec![],
                coverage_mask: vec![],
                preserve_mask: BodyMaskRegion::PROTECTED_4.to_vec(),
                clearance_by_region_m: BTreeMap::new(),
                shell_offset_meters: layer.default_clearance_m(),
                compatible_rig_profiles: vec!["steppe_standard".to_string()],
                excluded_traits: vec![],
                accommodation_ids: vec![],
                garment_parts: vec![],
                cloth_parts: vec![],
                palette_slots: vec!["metal".to_string()],
                hair_interaction: None,
                glove_style: None,
                first_person_viewmodel: None,
                has_split_skirt: Some(false),
                has_dynamic_cloth: Some(false),
                wave8b_meta: None,
            },
            parts: vec![part],
            authored_pivots: ref_cage.protected_pivots(),
            target_skeleton_bones: None,
        };

        for build in BodyBuildPreset::ALL {
            let target_cage = fitter
                .build_target_cage(&BodyProfileRequest::for_build(build))
                .expect("target cage");
            let plan = fitter
                .fit_garment(&target_cage, &input, &[])
                .expect("rigid hardware must fit without distortion");
            assert_eq!(plan.fitted_parts.len(), 1);
            let fp = &plan.fitted_parts[0];
            assert!(
                fp.max_edge_distortion_ratio <= MAX_RIGID_EDGE_DISTORTION_RATIO,
                "rigid part '{}' distorted on {:?}: {}",
                fp.part_id,
                build,
                fp.max_edge_distortion_ratio
            );
            let rt = fp.rigid_transform.as_ref().expect("rigid transform recorded");
            assert_eq!(rt.uniform_scale, 1.0);
            assert!(
                fp.measured_min_clearance_m > 0.0,
                "rigid part '{}' had non-positive clearance on {:?}: {}",
                fp.part_id,
                build,
                fp.measured_min_clearance_m
            );
            assert_eq!(fp.measured_max_penetration_m, 0.0);
        }
    }
}

// ============================================================================
// 5. Permanent Protected Zones Fail-Closed Rejection (HEAD/NECK/HAND_L/HAND_R)
// ============================================================================

#[test]
fn rejects_protected_body_mask_regions_fail_closed() {
    let fitter = WearableFitterV2::from_bundled().expect("fitter");
    let ref_cage = fitter.reference_cage().clone();

    for protected in BodyMaskRegion::PROTECTED_4 {
        let mut input = make_torso_layer_input(
            &ref_cage,
            "c2_ward_illegal_cull_tunic",
            HostSlot::UpperOutfit,
            MountSlot::OuterTop,
            ShellLayer::L2,
            0.022,
            false,
        );
        input.descriptor.coverage_mask.push(protected);
        let err = fitter
            .fit_garment(&ref_cage, &input, &[])
            .expect_err("protected region mask must be rejected fail-closed");
        assert!(
            matches!(
                err,
                FitV2Error::ForbiddenProtectedRegionMask { ref regions, .. }
                if regions.contains(&protected)
            ),
            "unexpected error for protected region {:?}: {:?}",
            protected,
            err
        );
    }
}

// ============================================================================
// 6. Split-Skirt Gait Clearance & Welded Cylinder Negative Rejection
// ============================================================================

#[test]
fn validates_split_skirt_gait_clearance_and_rejects_welded_cylinder() {
    let fitter = WearableFitterV2::from_bundled().expect("fitter");
    let ref_cage = fitter.reference_cage().clone();
    let skirt = build_split_skirt_input(&ref_cage);

    // Custom evaluated MotionPoseFrameV2 stride frame (left thigh forward 48 deg)
    let half_fwd = -0.42_f32;
    let half_back = 0.25_f32;
    let custom_pose = MotionPoseFrameV2 {
        schema_version: MOTION_V2_SCHEMA_VERSION,
        sim_ms: 450,
        root_delta_m: [0.0, 0.0, 0.25],
        bone_names: vec!["thigh.L".to_string(), "thigh.R".to_string()],
        local_rotations: vec![
            [half_fwd.sin(), 0.0, 0.0, half_fwd.cos()],
            [half_back.sin(), 0.0, 0.0, half_back.cos()],
        ],
        contacts: vec![],
        events: vec![],
        diagnostics: PoseDiagnostics {
            resolved_activity: "sprint".to_string(),
            resolved_topology: RigTopologyId::Humanoid,
            active_layers: vec!["base_locomotion".to_string()],
            rom_clamped_bones: vec![],
            max_contact_residual_m: 0.0,
            inversion_detected: false,
            fk_revalidated: true,
            commit_order_verified: true,
        },
    };

    for build in BodyBuildPreset::ALL {
        let target_cage = fitter
            .build_target_cage(&BodyProfileRequest::for_build(build))
            .expect("target cage");
        let plan = fitter
            .fit_garment(&target_cage, &skirt, std::slice::from_ref(&custom_pose))
            .expect("valid split skirt must clear all gait ROM poses across builds");
        assert_eq!(
            plan.fit_report.evidence_level,
            FitEvidenceLevel::PosedDynamicIntersection
        );
        assert!(plan.fit_report.evaluated_poses.contains(&"sprint_stride".to_string()));
        assert!(plan.fit_report.evaluated_poses.contains(&"crouch".to_string()));
        assert!(plan.fit_report.evaluated_poses.contains(&"mount_ride".to_string()));
        assert!(plan
            .fit_report
            .evaluated_poses
            .iter()
            .any(|p| p.contains("pose_frame_0_450ms")));
    }

    // Negative 1: Welded rigid cylinder bridging front & back panels below crotch with
    // smooth blended seam weights (passes weight continuity, caught as welded cylinder!)
    let mut welded = skirt.clone();
    let front_v_count = welded.parts[0].vertices.len();
    let back_verts = welded.parts[1].vertices.clone();
    let back_weights = welded.parts[1].weights.clone();
    let back_tris: Vec<[usize; 3]> = welded.parts[1]
        .triangles
        .iter()
        .map(|&[a, b, c]| [a + front_v_count, b + front_v_count, c + front_v_count])
        .collect();
    welded.parts[0].vertices.extend(back_verts);
    welded.parts[0].weights.extend(back_weights);
    welded.parts[0].triangles.extend(back_tris);
    let seam_v = welded.parts[0].vertices.len();
    welded.parts[0].vertices.push([0.19, ref_cage.landmarks.knee_y + 0.06, 0.0]);
    welded.parts[0].weights.push(vec![
        SkinWeight { bone: "skirt_F".to_string(), weight: 0.5 },
        SkinWeight { bone: "skirt_B".to_string(), weight: 0.5 },
    ]);
    // Stitch front hem -> welded lateral seam -> back hem below crotch slit
    welded.parts[0].triangles.push([front_v_count - 1, seam_v, front_v_count - 2]);
    welded.parts[0].triangles.push([
        seam_v,
        front_v_count + front_v_count - 1,
        front_v_count + front_v_count - 2,
    ]);
    welded.parts.truncate(1);

    assert!(matches!(
        fitter.fit_garment(&ref_cage, &welded, &[]),
        Err(FitV2Error::SplitSkirtCollision { .. })
    ));

    // Negative 2: Static pelvis-bound hem (zero skirt_F swing) collides with thighs in sprint/crouch
    let mut static_hem = skirt.clone();
    for wlist in &mut static_hem.parts[0].weights {
        *wlist = vec![SkinWeight {
            bone: "pelvis".to_string(),
            weight: 1.0,
        }];
    }
    assert!(matches!(
        fitter.fit_garment(&ref_cage, &static_hem, &[]),
        Err(FitV2Error::SplitSkirtCollision { .. })
    ));
}

// ============================================================================
// 7. Special Head Shapes (Elf / Tiefling / Dragonborn / Beastkin / Orc) & Hair
// ============================================================================

#[test]
fn validates_special_head_shapes_and_hair_coexistence_without_mutating_hairstyle_id() {
    let fitter = WearableFitterV2::from_bundled().expect("fitter");
    let ref_cage = fitter.reference_cage().clone();

    // Full closed helmet covering ears, horns, and brow (y_min = 1.56)
    let make_helm = |id: &str, accommodations: Vec<&str>, excluded: Vec<&str>| -> GarmentFitInput {
        let dome = build_headwear_dome_part(
            &ref_cage,
            "full_helm_shell",
            ShellLayer::L3,
            0.036,
            1.56,
            true,
            vec!["neck_entry".to_string()],
        );
        GarmentFitInput {
            descriptor: GarmentDescriptorV2 {
                schema_version: CHARACTER_V2_SCHEMA_VERSION,
                id: id.to_string(),
                entry_id: None,
                host_slot: HostSlot::HeadwearHat,
                mount_slots: vec![MountSlot::Helmet],
                layer: ShellLayer::L3,
                opt_tier: OptTier::GOpt1,
                voxel_size_meters: Some(0.010),
                required_bones: vec!["head".to_string()],
                required_sockets: vec!["head.crown".to_string()],
                coverage_mask: vec![],
                preserve_mask: BodyMaskRegion::PROTECTED_4.to_vec(),
                clearance_by_region_m: BTreeMap::from([(BodyMaskRegion::Head, 0.036)]),
                shell_offset_meters: 0.036,
                compatible_rig_profiles: vec!["steppe_standard".to_string()],
                excluded_traits: excluded.into_iter().map(str::to_string).collect(),
                accommodation_ids: accommodations.into_iter().map(str::to_string).collect(),
                garment_parts: vec![],
                cloth_parts: vec![],
                palette_slots: vec!["metal".to_string()],
                hair_interaction: Some(HairInteractionSpec {
                    mode: HairRenderVariant::UnderHelmet,
                    hidden_regions: vec!["scalp_crown".to_string(), "temple_fringe".to_string()],
                    hat_brim_y_m: Some(1.66),
                }),
                glove_style: None,
                first_person_viewmodel: None,
                has_split_skirt: Some(false),
                has_dynamic_cloth: Some(false),
                wave8b_meta: None,
            },
            parts: vec![dome],
            authored_pivots: ref_cage.protected_pivots(),
            target_skeleton_bones: None,
        }
    };

    // 7a. Elf pointed ears: rejected without ear_slit_hood_or_helm, passes with accommodation
    let elf_cage = fitter
        .build_target_cage(&BodyProfileRequest::for_race_and_scale(
            "c2_rc_race_wood_elf",
            1.0,
        ))
        .expect("wood elf cage");
    let plain_helm = make_helm("c2_ward_helm_plain_iron", vec![], vec![]);
    assert!(matches!(
        fitter.fit_garment(&elf_cage, &plain_helm, &[]),
        Err(FitV2Error::HeadFeatureCollision {
            ref required_accommodation,
            ..
        }) if required_accommodation == "ear_slit_hood_or_helm"
    ));

    let elf_helm = make_helm("c2_ward_helm_elf_slit", vec!["ear_slit_hood_or_helm"], vec![]);
    let elf_plan = fitter
        .fit_garment_with_hair(&elf_cage, &elf_helm, &[], Some("c6_rc_hair_twin_braids"))
        .expect("accommodated elf helmet passes");
    assert_eq!(
        elf_plan.fit_report.compatibility_status,
        CompatibilityStatus::RequiresAccommodation
    );
    assert_eq!(
        elf_plan.fit_report.accommodation_used_id.as_deref(),
        Some("ear_slit_hood_or_helm")
    );
    let hair_coex = elf_plan.hair_coexistence.as_ref().expect("hair coexistence");
    assert_eq!(hair_coex.active_hairstyle_id, "c6_rc_hair_twin_braids");
    assert_eq!(hair_coex.render_variant, HairRenderVariant::UnderHelmet);

    // 7b. Tiefling swept horns: rejected without horn_cutout_helm, passes with horn+ear accommodations
    let tiefling_cage = fitter
        .build_target_cage(&BodyProfileRequest::for_race_and_scale(
            "c2_rc_race_cinder_tiefling",
            1.0,
        ))
        .expect("tiefling cage");
    assert!(matches!(
        fitter.fit_garment(&tiefling_cage, &plain_helm, &[]),
        Err(FitV2Error::HeadFeatureCollision { .. })
    ));
    let tiefling_helm = make_helm(
        "c2_ward_helm_horn_cutout",
        vec!["horn_cutout_helm", "ear_slit_hood_or_helm"],
        vec![],
    );
    let tf_plan = fitter
        .fit_garment(&tiefling_cage, &tiefling_helm, &[])
        .expect("accommodated tiefling helmet passes");
    assert_eq!(
        tf_plan.fit_report.compatibility_status,
        CompatibilityStatus::RequiresAccommodation
    );

    // Excluded anatomical trait fails closed with IncompatibleAnatomy
    let excluded_helm = make_helm(
        "c2_ward_helm_no_horns",
        vec![],
        vec!["tiefling_swept_horns"],
    );
    assert!(matches!(
        fitter.fit_garment(&tiefling_cage, &excluded_helm, &[]),
        Err(FitV2Error::IncompatibleAnatomy { ref excluded_trait, .. })
        if excluded_trait == "tiefling_swept_horns"
    ));

    // 7c. Beastkin feline & vulpine ears on upper cranium
    for ear_att in ["beastkin_cat_ear_01", "beastkin_fox_ear_01"] {
        let mut req = BodyProfileRequest::standard();
        req.ear_horn_attachment_id = Some(ear_att.to_string());
        let beast_cage = fitter.build_target_cage(&req).expect("beastkin cage");
        assert!(matches!(
            fitter.fit_garment(&beast_cage, &plain_helm, &[]),
            Err(FitV2Error::HeadFeatureCollision {
                ref required_accommodation,
                ..
            }) if required_accommodation == "ear_slit_hood_or_helm"
        ));
        let ok_plan = fitter
            .fit_garment_with_hair(&beast_cage, &elf_helm, &[], Some("c6_rc_hair_wavy_short"))
            .expect("beastkin ear slit helm passes");
        assert_eq!(
            ok_plan
                .hair_coexistence
                .as_ref()
                .map(|h| h.active_hairstyle_id.as_str()),
            Some("c6_rc_hair_wavy_short")
        );
    }

    // 7d. Orc tusks against lower-face visor/mask
    let orc_cage = fitter
        .build_target_cage(&BodyProfileRequest::for_race_and_scale(
            "c2_rc_race_ironthorn_half_orc",
            1.0,
        ))
        .expect("half-orc cage");
    let make_lower_mask = |accommodations: Vec<&str>| -> GarmentFitInput {
        let mask_box = build_rigid_box_part(
            "lower_face_mask",
            "head",
            RigidAnchorMode::BoneSocket {
                socket_or_bone: "head.face".to_string(),
            },
            ShellLayer::L2,
            [0.0, 1.56, 0.118],
            [0.068, 0.036, 0.014],
        );
        GarmentFitInput {
            descriptor: GarmentDescriptorV2 {
                schema_version: CHARACTER_V2_SCHEMA_VERSION,
                id: "c2_ward_mask_iron_jaw".to_string(),
                entry_id: None,
                host_slot: HostSlot::FaceAccessory,
                mount_slots: vec![MountSlot::Mask],
                layer: ShellLayer::L2,
                opt_tier: OptTier::GOpt1,
                voxel_size_meters: Some(0.010),
                required_bones: vec!["head".to_string()],
                required_sockets: vec!["head.face".to_string()],
                coverage_mask: vec![],
                preserve_mask: BodyMaskRegion::PROTECTED_4.to_vec(),
                clearance_by_region_m: BTreeMap::from([(BodyMaskRegion::Head, 0.020)]),
                shell_offset_meters: 0.020,
                compatible_rig_profiles: vec!["half_orc_ironthorn".to_string()],
                excluded_traits: vec![],
                accommodation_ids: accommodations.into_iter().map(str::to_string).collect(),
                garment_parts: vec![],
                cloth_parts: vec![],
                palette_slots: vec!["metal".to_string()],
                hair_interaction: None,
                glove_style: None,
                first_person_viewmodel: None,
                has_split_skirt: Some(false),
                has_dynamic_cloth: Some(false),
                wave8b_meta: None,
            },
            parts: vec![mask_box],
            authored_pivots: ref_cage.protected_pivots(),
            target_skeleton_bones: None,
        }
    };
    assert!(matches!(
        fitter.fit_garment(&orc_cage, &make_lower_mask(vec![]), &[]),
        Err(FitV2Error::HeadFeatureCollision {
            ref required_accommodation,
            ..
        }) if required_accommodation == "jaw_tusk_mask_clearance"
    ));
    assert!(fitter
        .fit_garment(&orc_cage, &make_lower_mask(vec!["jaw_tusk_mask_clearance"]), &[])
        .is_ok());

    // 7e. Unequipping hat restores hair.default while preserving saved hairstyleId
    let restored = resolve_hair_coexistence("c6_rc_hair_twin_braids", None);
    assert_eq!(restored.active_hairstyle_id, "c6_rc_hair_twin_braids");
    assert_eq!(restored.render_variant, HairRenderVariant::Default);
    assert!(restored.active_headwear_item_id.is_none());
}

// ============================================================================
// 8. Multi-Layer L1+L2+L3+L4 Zero Interpenetration & Cross-Layer Rejection
// ============================================================================

#[test]
fn enforces_four_layer_concentric_nesting_and_rejects_cross_layer_collision() {
    let fitter = WearableFitterV2::from_bundled().expect("fitter");
    let ref_cage = fitter.reference_cage().clone();

    let l1_linen = make_torso_layer_input(
        &ref_cage,
        "c2_ward_l1_linen_shirt",
        HostSlot::UpperOutfit,
        MountSlot::UnderTop,
        ShellLayer::L1,
        0.011,
        false,
    );
    let l2_tunic = make_torso_layer_input(
        &ref_cage,
        "c2_ward_l2_wool_tunic",
        HostSlot::UpperOutfit,
        MountSlot::OuterTop,
        ShellLayer::L2,
        0.023,
        false,
    );
    let l3_armor = make_torso_layer_input(
        &ref_cage,
        "c2_ward_l3_lamellar_vest",
        HostSlot::UpperOutfit,
        MountSlot::ArmorChest,
        ShellLayer::L3,
        0.040,
        false,
    );
    let l4_cloak = make_torso_layer_input(
        &ref_cage,
        "c2_ward_l4_travel_cloak",
        HostSlot::CloakBackpiece,
        MountSlot::Cape,
        ShellLayer::L4,
        0.064,
        true,
    );

    // Full 4-layer stack passes across all 4 builds (0.88, 1.00, stout, 1.14) with 0 collisions
    for build in BodyBuildPreset::ALL {
        let target_cage = fitter
            .build_target_cage(&BodyProfileRequest::for_build(build))
            .expect("target cage");
        let recipe = sample_recipe(DEFAULT_REFERENCE_RACE_ID, "steppe_standard", build);
        let loadout_plan = fitter
            .fit_loadout(
                &target_cage,
                &recipe,
                "cmd_equip_four_layers",
                recipe.revision,
                &[
                    ("inst_l1", &l1_linen),
                    ("inst_l2", &l2_tunic),
                    ("inst_l3", &l3_armor),
                    ("inst_l4", &l4_cloak),
                ],
                vec![],
                &[],
            )
            .expect("strictly concentric L1+L2+L3+L4 stack must pass");

        assert!(loadout_plan.multi_layer_report.passed);
        assert_eq!(loadout_plan.multi_layer_report.collision_count, 0);
        assert!(loadout_plan.multi_layer_report.monotonic_layers);
        assert!(loadout_plan.prepared_loadout.all_fits_passed);
        assert_eq!(
            loadout_plan.prepared_loadout.transaction_state,
            EquipTransactionState::Prepared
        );
        assert_eq!(
            loadout_plan.prepared_loadout.hair_state.active_hairstyle_id,
            recipe.hairstyle_id
        );
        for protected in BodyMaskRegion::PROTECTED_4 {
            assert!(!loadout_plan
                .prepared_loadout
                .hidden_body_regions
                .contains(&protected));
        }

        // Verify L1 < L2 < L3 < L4 measured radial bounds strictly increase
        let b = &loadout_plan.multi_layer_report.per_layer_measured_bands_m;
        assert!(b[&ShellLayer::L1].1 < b[&ShellLayer::L2].0);
        assert!(b[&ShellLayer::L2].1 < b[&ShellLayer::L3].0);
        assert!(b[&ShellLayer::L3].1 < b[&ShellLayer::L4].0);

        // Verify XPBD cloth anchor was validated and scaled on L4 cloak
        let l4_fitted = &loadout_plan.fitted_garments[3];
        assert_eq!(l4_fitted.cloth_anchors.len(), 1);
        assert!(l4_fitted.cloth_anchors[0].measured_anchor_clearance_m >= 0.025);
    }

    // Exercise Astra Section 16.2 `prepare_loadout` adding L3 armor over existing L1 + L2 loadout
    let mut catalog = WearableFitCatalog::new();
    catalog.insert(l1_linen.clone());
    catalog.insert(l2_tunic.clone());
    catalog.insert(l3_armor.clone());
    let recipe = sample_recipe(
        DEFAULT_REFERENCE_RACE_ID,
        "steppe_standard",
        BodyBuildPreset::Standard,
    );
    let mut worn = WornLayerMap::default();
    worn.l1.insert(
        MountSlot::UnderTop,
        EquippedItemRef {
            item_instance_id: "inst_l1".to_string(),
            garment_id: l1_linen.descriptor.id.clone(),
            host_slot: HostSlot::UpperOutfit,
            mount_slots: vec![MountSlot::UnderTop],
            layer: ShellLayer::L1,
            dye_channels: BTreeMap::new(),
            hidden_by_override: false,
        },
    );
    worn.l2.insert(
        MountSlot::OuterTop,
        EquippedItemRef {
            item_instance_id: "inst_l2".to_string(),
            garment_id: l2_tunic.descriptor.id.clone(),
            host_slot: HostSlot::UpperOutfit,
            mount_slots: vec![MountSlot::OuterTop],
            layer: ShellLayer::L2,
            dye_channels: BTreeMap::new(),
            hidden_by_override: false,
        },
    );
    let current_loadout = EquipmentLoadout {
        schema_version: CHARACTER_V2_SCHEMA_VERSION,
        actor_id: recipe.actor_id.clone(),
        revision: recipe.revision,
        inventory_slots: BTreeMap::new(),
        worn_layers: worn,
        hair_state: HairCoexistenceState {
            active_hairstyle_id: recipe.hairstyle_id.clone(),
            render_variant: HairRenderVariant::Default,
            hidden_regions: vec![],
            active_headwear_item_id: None,
        },
        cosmetic_overrides: BTreeMap::new(),
    };
    let prepared = prepare_loadout(
        &ref_cage,
        &recipe,
        &current_loadout,
        &EquipFitRequest {
            command_id: "cmd_add_l3_armor".to_string(),
            expected_revision: recipe.revision,
            item_instance_id: "inst_l3".to_string(),
            garment_id: l3_armor.descriptor.id.clone(),
            poses: vec![],
        },
        &catalog,
    )
    .expect("prepare_loadout adds L3 over L1+L2");
    assert_eq!(prepared.active_garments.len(), 3);
    assert!(prepared.all_fits_passed);

    // Negative: L1 inner shirt deliberately inflated to 28mm pokes through L2 tunic (23mm)!
    let colliding_l1 = make_torso_layer_input(
        &ref_cage,
        "c2_ward_l1_poking_shirt",
        HostSlot::UpperOutfit,
        MountSlot::UnderTop,
        ShellLayer::L1,
        0.028,
        false,
    );
    let err = fitter
        .fit_loadout(
            &ref_cage,
            &recipe,
            "cmd_collide_l1_l2",
            recipe.revision,
            &[("inst_bad_l1", &colliding_l1), ("inst_l2", &l2_tunic)],
            vec![],
            &[],
        )
        .expect_err("inner layer poking through outer layer must fail closed");
    assert!(matches!(
        err,
        FitV2Error::CrossLayerCollision { count, ref collisions }
        if count >= 1 && collisions.iter().any(|c| c.inner_layer == ShellLayer::L1 && c.outer_layer == ShellLayer::L2)
    ));
}

// ============================================================================
// 9. Missing Bones, Invalid hostSlot, True Penetration & Bad XPBD Rejections
// ============================================================================

#[test]
fn rejects_missing_bones_invalid_host_slot_surface_penetration_and_bad_xpbd_cloth() {
    let fitter = WearableFitterV2::from_bundled().expect("fitter");
    let ref_cage = fitter.reference_cage().clone();

    // 9a. Missing required skeleton bone
    let mut missing_bone = make_torso_layer_input(
        &ref_cage,
        "c2_ward_missing_bone_tunic",
        HostSlot::UpperOutfit,
        MountSlot::OuterTop,
        ShellLayer::L2,
        0.022,
        false,
    );
    let mut reduced_bones = ref_cage.available_bone_set(false);
    reduced_bones.remove("spine");
    missing_bone.target_skeleton_bones = Some(reduced_bones);
    assert!(matches!(
        fitter.fit_garment(&ref_cage, &missing_bone, &[]),
        Err(FitV2Error::MissingRequiredBones { ref missing_bones, .. })
        if missing_bones.iter().any(|b| b == "spine")
    ));

    // 9b. Invalid hostSlot -> mountSlot combination
    let mut bad_slot = make_torso_layer_input(
        &ref_cage,
        "c2_ward_bad_slot_boot_hat",
        HostSlot::FootwearShoes,
        MountSlot::Hat,
        ShellLayer::L2,
        0.022,
        false,
    );
    bad_slot.descriptor.host_slot = HostSlot::FootwearShoes;
    bad_slot.descriptor.mount_slots = vec![MountSlot::Hat];
    assert!(matches!(
        fitter.fit_garment(&ref_cage, &bad_slot, &[]),
        Err(FitV2Error::InvalidHostSlot { .. })
    ));

    // 9c. Misfiled Wave-8B hairstyle routed to Hat instead of Hair rejected fail-closed
    let mut misfiled_hair = make_torso_layer_input(
        &ref_cage,
        "c6_rc_hair_twin_braids",
        HostSlot::HeadwearHat,
        MountSlot::Hat,
        ShellLayer::L2,
        0.022,
        false,
    );
    misfiled_hair.descriptor.entry_id = Some("c6_rc_hair_twin_braids".to_string());
    assert!(matches!(
        fitter.fit_garment(&ref_cage, &misfiled_hair, &[]),
        Err(FitV2Error::InvalidHostSlot { .. })
    ));

    // 9d. True geometric penetration (-8mm inside chest skin) is NEVER clamped; rejected fail-closed
    let penetrating = make_torso_layer_input(
        &ref_cage,
        "c2_ward_penetrating_shirt",
        HostSlot::UpperOutfit,
        MountSlot::UnderTop,
        ShellLayer::L1,
        -0.008,
        false,
    );
    let pen_err = fitter
        .fit_garment(&ref_cage, &penetrating, &[])
        .expect_err("skin-penetrating garment must fail closed");
    assert!(matches!(
        pen_err,
        FitV2Error::SurfacePenetration {
            measured_min_clearance_m,
            max_penetration_m,
            penetration_count,
            ..
        } if measured_min_clearance_m < -0.004 && max_penetration_m > 0.004 && penetration_count > 0
    ));

    // 9e. Drifted protected shoulder pivot (> 0.1 mm) rejected fail-closed
    let mut drifted_pivot = make_torso_layer_input(
        &ref_cage,
        "c2_ward_drifted_pivot",
        HostSlot::UpperOutfit,
        MountSlot::OuterTop,
        ShellLayer::L2,
        0.022,
        false,
    );
    if let Some(sh) = drifted_pivot.authored_pivots.get_mut("shoulder.L") {
        sh[0] -= 0.015;
    }
    assert!(matches!(
        fitter.fit_garment(&ref_cage, &drifted_pivot, &[]),
        Err(FitV2Error::PivotDriftExceeded { ref bone_name, .. }) if bone_name == "shoulder.L"
    ));

    // 9f. Invalid XPBD cloth panel (anchor deeply buried inside torso) rejected fail-closed
    let mut bad_cloth = make_torso_layer_input(
        &ref_cage,
        "c2_ward_bad_cloth_anchor",
        HostSlot::CloakBackpiece,
        MountSlot::Cape,
        ShellLayer::L4,
        0.064,
        true,
    );
    bad_cloth.descriptor.cloth_parts[0].anchor_offset = [0.0, -0.10, 0.12];
    assert!(matches!(
        fitter.fit_garment(&ref_cage, &bad_cloth, &[]),
        Err(FitV2Error::ClothAnchorValidationFailed { .. })
    ));
}

// ============================================================================
// 10. Legacy `outfit::fit()` & `fit_segmented_garment()` Backward Compatibility
// ============================================================================

#[test]
fn preserves_legacy_outfit_fit_backward_compatibility_and_v2_adapter() {
    // 10a. Legacy segmented garment fit across all 3 archetypes
    let legacy_pants = VoxelGarmentAsset {
        id: "legacy_compat_pants".to_string(),
        layer: GarmentLayer::OuterGarment,
        segments: VoxelGarmentBundle::Pants
            .required_bones()
            .iter()
            .map(|b| SegmentShellSpec {
                bone_name: (*b).to_string(),
                voxel_size_m: 0.010,
                clearance_m: 0.022,
                voxel_count: 300,
            })
            .collect(),
        coverage_mask: vec!["PELVIS".to_string(), "THIGH_L".to_string(), "THIGH_R".to_string()],
        cloth_panels: vec![],
    };
    for arch in [BodyArchetype::Petite, BodyArchetype::Standard, BodyArchetype::Stout] {
        let plan = fit_segmented_garment(arch, &legacy_pants).expect("legacy segmented fit");
        assert!(plan.reuses_body_skeleton);
        assert_eq!(plan.bone_bindings.len(), 5);
    }

    // 10b. Legacy `outfit::fit()` across short/standard/stout/tall/lean + V2 adapter bridge
    for profile in [
        BodyProfile::short(),
        BodyProfile::standard(),
        BodyProfile::stout(),
        BodyProfile::tall(),
        BodyProfile::lean(),
    ] {
        let body = RestBody::from_profile(&profile);
        let armor = GarmentMesh {
            id: "legacy_cuirass_v2_bridge".to_string(),
            slot: "torso".to_string(),
            layer: GarmentLayer::HeavyArmor,
            rigidity: GarmentRigidity::Rigid,
            single_rigid_plate: true,
            requires_closed_crown: false,
            crown_closed: false,
            top_cap_faces: vec![],
            base_clearance_m: 0.040,
            cuff_thickness_m: Some(0.012),
            declared_openings: vec!["neck".to_string(), "waist".to_string()],
            boundary_openings: vec!["neck".to_string(), "waist".to_string()],
            coverage_mask: vec!["TORSO_FRONT".to_string()],
            pivots: body.pivots.clone(),
            pins: vec![],
            vertices: vec![
                [-0.14, 0.08, 0.14],
                [0.14, 0.08, 0.14],
                [-0.13, -0.10, 0.13],
                [0.13, -0.10, 0.13],
            ],
            faces: vec![[0, 2, 1], [1, 2, 3]],
            face_offsets: vec![],
            weights: (0..4)
                .map(|_| {
                    vec![BoneWeight {
                        bone: "chest".to_string(),
                        weight: 1.0,
                    }]
                })
                .collect(),
        };

        let legacy_res = legacy_fit(&body, &armor, &profile).expect("legacy outfit::fit passes");
        assert!(legacy_res.pivots_preserved);
        assert_eq!(legacy_res.vertices.len(), 4);

        let v2_res =
            fit_legacy_mesh_via_v2(&profile, &armor).expect("v2 bridge fits legacy cuirass");
        assert!(v2_res.fit_report.passed);
        assert_eq!(v2_res.fitted_parts[0].max_edge_distortion_ratio, 0.0);
        assert!(v2_res.fit_report.measured_min_clearance_m > 0.0);
    }

    // 10c. Direct `outfit::fit_v2` bridge also passes cleanly
    let fitter = WearableFitterV2::from_bundled().expect("fitter");
    let ref_cage = fitter.reference_cage().clone();
    let tunic = make_torso_layer_input(
        &ref_cage,
        "c2_ward_outfit_bridge_tunic",
        HostSlot::UpperOutfit,
        MountSlot::OuterTop,
        ShellLayer::L2,
        0.022,
        false,
    );
    let via_outfit = fit_v2(&ref_cage, &tunic, &[]).expect("outfit::fit_v2 succeeds");
    assert!(via_outfit.fit_report.passed);
}
