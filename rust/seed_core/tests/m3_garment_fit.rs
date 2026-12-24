//! M3-01 4-Layer Body-Cage & Bone-Local Garment Fitter verification suite.

use std::collections::BTreeSet;
use std::f32::consts::PI;

use seed_core::character_v2::body_cage::{BodyCageCatalog, BodyProfileRequest};
use seed_core::character_v2::garment_fit::{
    classify_body_surface, evaluate_body_occlusion, evaluate_garment_fit, fit_garment, BodyCage,
    EquipmentLayer, EquippedLayers, FitFailure, GarmentBonePart, GarmentFitStatus,
    GarmentRigidity, GarmentSlot, GarmentTemplate, GarmentVoxelSample, JointPoseKind, Morphology,
    OcclusionRejectionReason, ProtectedOrganKind, SpeciesCagePreset, SurfaceMaskClass,
    MIN_INTER_LAYER_GAP_M, VOXEL_SIZE_M,
};
use seed_core::character_v2::types::BodyMaskRegion;

/// Builds a cylindrical/elliptical ring of 1 cm voxels around a reference bone segment.
fn build_shell_ring_part(
    ref_cage: &BodyCage,
    bone: &str,
    clearance_m: f32,
    y_pad_bottom_m: f32,
    y_pad_top_m: f32,
    full_360: bool,
    enclosed_tube: bool,
    declared_occludes: Vec<BodyMaskRegion>,
) -> GarmentBonePart {
    let seg = ref_cage.bone(bone).expect("reference bone exists");
    let rx = seg.radius_x_m + clearance_m;
    let rzf = seg.radius_z_front_m + clearance_m;
    let rzb = seg.radius_z_back_m + clearance_m;
    let y0 = ((seg.bounds_min_m[1] - y_pad_bottom_m).max(0.0) / VOXEL_SIZE_M).round() as i32;
    let y1 = ((seg.bounds_max_m[1] + y_pad_top_m) / VOXEL_SIZE_M).round() as i32;

    let mut voxels = Vec::new();
    let mut y = y0;
    while y <= y1 {
        let sector_steps = if full_360 { 24 } else { 12 };
        for s in 0..sector_steps {
            let theta = if full_360 {
                (s as f32 / sector_steps as f32) * 2.0 * PI
            } else {
                // Only back + sides (open front vest: leaves front sectors uncovered)
                PI * 0.5 + (s as f32 / sector_steps as f32) * PI
            };
            let cx = seg.center_m[0] + rx * theta.cos();
            let sin_t = theta.sin();
            let cz = seg.center_m[2] + (if sin_t >= 0.0 { rzf } else { rzb }) * sin_t;
            let vx = (cx / VOXEL_SIZE_M - 0.5).round() as i32;
            let vz = (cz / VOXEL_SIZE_M - 0.5).round() as i32;
            voxels.push(GarmentVoxelSample {
                x: vx,
                y,
                z: vz,
                dy: 0.0,
                bone: bone.to_string(),
                region: declared_occludes.first().copied(),
                cloth: false,
            });
        }
        y += 2;
    }

    GarmentBonePart {
        bone: bone.to_string(),
        voxels,
        shell_thickness_m: 0.015,
        enclosed_tube,
        declared_occludes,
    }
}

fn make_torso_tunic(layer: EquipmentLayer, occludes: bool) -> GarmentTemplate {
    let ref_cage = BodyCage::reference_hero_8head();
    let clr = layer.default_clearance_m();
    GarmentTemplate {
        id: format!("test_tunic_l{}", layer.rank()),
        host_slot: "upper_outfit".to_string(),
        mount_slot: GarmentSlot::Upper,
        layer,
        rigidity: GarmentRigidity::Soft,
        parts: vec![
            build_shell_ring_part(
                &ref_cage,
                "chest",
                clr,
                0.03,
                0.03,
                true,
                true,
                if occludes {
                    vec![BodyMaskRegion::Chest]
                } else {
                    vec![]
                },
            ),
            build_shell_ring_part(
                &ref_cage,
                "spine",
                clr,
                0.03,
                0.03,
                true,
                true,
                if occludes {
                    vec![BodyMaskRegion::Abdomen]
                } else {
                    vec![]
                },
            ),
            build_shell_ring_part(&ref_cage, "upperArm.L", clr, 0.01, 0.01, true, true, vec![]),
            build_shell_ring_part(&ref_cage, "upperArm.R", clr, 0.01, 0.01, true, true, vec![]),
        ],
        exclusions: BTreeSet::new(),
        accommodations: BTreeSet::new(),
        allowed_rig_profiles: Vec::new(),
        has_cloth_panel: false,
        reference_cage: Some(ref_cage),
    }
}

fn make_trousers(layer: EquipmentLayer) -> GarmentTemplate {
    let ref_cage = BodyCage::reference_hero_8head();
    let clr = layer.default_clearance_m();
    GarmentTemplate {
        id: "test_trousers".to_string(),
        host_slot: "lower_outfit".to_string(),
        mount_slot: GarmentSlot::Lower,
        layer,
        rigidity: GarmentRigidity::Soft,
        parts: vec![
            build_shell_ring_part(&ref_cage, "pelvis", clr, 0.02, 0.02, true, true, vec![]),
            build_shell_ring_part(&ref_cage, "thigh.L", clr, 0.02, 0.02, true, true, vec![]),
            build_shell_ring_part(&ref_cage, "thigh.R", clr, 0.02, 0.02, true, true, vec![]),
        ],
        exclusions: BTreeSet::new(),
        accommodations: BTreeSet::new(),
        allowed_rig_profiles: Vec::new(),
        has_cloth_panel: false,
        reference_cage: Some(ref_cage),
    }
}

fn make_boots() -> GarmentTemplate {
    let ref_cage = BodyCage::reference_hero_8head();
    let clr = EquipmentLayer::Mid.default_clearance_m();
    GarmentTemplate {
        id: "test_leather_boots".to_string(),
        host_slot: "footwear_shoes".to_string(),
        mount_slot: GarmentSlot::Footwear,
        layer: EquipmentLayer::Mid,
        rigidity: GarmentRigidity::SemiRigid,
        parts: vec![
            build_shell_ring_part(&ref_cage, "foot.L", clr, 0.0, 0.02, true, true, vec![]),
            build_shell_ring_part(&ref_cage, "foot.R", clr, 0.0, 0.02, true, true, vec![]),
            build_shell_ring_part(&ref_cage, "shin.L", clr, 0.0, 0.01, true, true, vec![]),
            build_shell_ring_part(&ref_cage, "shin.R", clr, 0.0, 0.01, true, true, vec![]),
        ],
        exclusions: BTreeSet::new(),
        accommodations: BTreeSet::new(),
        allowed_rig_profiles: Vec::new(),
        has_cloth_panel: false,
        reference_cage: Some(ref_cage),
    }
}

fn make_belt() -> GarmentTemplate {
    let ref_cage = BodyCage::reference_hero_8head();
    let clr = EquipmentLayer::Outer.default_clearance_m();
    GarmentTemplate {
        id: "test_utility_belt".to_string(),
        host_slot: "waist_ornament".to_string(),
        mount_slot: GarmentSlot::Belt,
        layer: EquipmentLayer::Outer,
        rigidity: GarmentRigidity::SemiRigid,
        parts: vec![build_shell_ring_part(
            &ref_cage,
            "pelvis",
            clr,
            0.0,
            0.0,
            true,
            false,
            vec![],
        )],
        exclusions: BTreeSet::new(),
        accommodations: BTreeSet::new(),
        allowed_rig_profiles: Vec::new(),
        has_cloth_panel: false,
        reference_cage: Some(ref_cage),
    }
}

fn make_closed_helmet(accommodations: &[&str]) -> GarmentTemplate {
    let ref_cage = BodyCage::reference_hero_8head();
    let head = ref_cage.bone("head").expect("head bone exists");
    let mut voxels = Vec::new();
    // Build a full enclosed helmet dome (walls + closed crown cap) over horns, ears, and brow.
    for dy_cm in 0..26 {
        let y = (head.bounds_min_m[1] / VOXEL_SIZE_M).round() as i32 + dy_cm;
        for s in 0..24 {
            let theta = (s as f32 / 24.0) * 2.0 * PI;
            let cx = (head.radius_x_m + 0.025) * theta.cos();
            let cz = head.center_m[2] + (head.radius_z_front_m + 0.025) * theta.sin();
            voxels.push(GarmentVoxelSample {
                x: (cx / VOXEL_SIZE_M - 0.5).round() as i32,
                y,
                z: (cz / VOXEL_SIZE_M - 0.5).round() as i32,
                dy: 0.0,
                bone: "head".to_string(),
                region: Some(BodyMaskRegion::Head),
                cloth: false,
            });
        }
    }
    // Closed top dome cap sitting cleanly above the skull crown where horns emerge.
    let crown_y = (head.bounds_max_m[1] / VOXEL_SIZE_M).round() as i32;
    for y in (crown_y + 2)..=(crown_y + 4) {
        for x in -11..=11 {
            for z in -12..=10 {
                if x * x + z * z <= 125 {
                    voxels.push(GarmentVoxelSample {
                        x,
                        y,
                        z,
                        dy: 0.0,
                        bone: "head".to_string(),
                        region: Some(BodyMaskRegion::Head),
                        cloth: false,
                    });
                }
            }
        }
    }
    GarmentTemplate {
        id: "test_closed_helm".to_string(),
        host_slot: "headwear_hat".to_string(),
        mount_slot: GarmentSlot::Helmet,
        layer: EquipmentLayer::Outer,
        rigidity: GarmentRigidity::Rigid,
        parts: vec![GarmentBonePart {
            bone: "head".to_string(),
            voxels,
            shell_thickness_m: 0.015,
            enclosed_tube: true,
            declared_occludes: Vec::new(),
        }],
        exclusions: BTreeSet::new(),
        accommodations: accommodations.iter().map(|s| s.to_string()).collect(),
        allowed_rig_profiles: Vec::new(),
        has_cloth_panel: false,
        reference_cage: Some(ref_cage),
    }
}

fn make_full_face_mask(accommodations: &[&str]) -> GarmentTemplate {
    let ref_cage = BodyCage::reference_hero_8head();
    let head = ref_cage.bone("head").expect("head bone exists");
    let mut voxels = Vec::new();
    // Rigid mask sitting across front of face (+Z = head front + 2.5 cm)
    for dy_cm in 4..15 {
        let y = (head.bounds_min_m[1] / VOXEL_SIZE_M).round() as i32 + dy_cm;
        for x_cm in -8..=8 {
            let z = ((head.center_m[2] + head.radius_z_front_m + 0.025) / VOXEL_SIZE_M).round()
                as i32;
            voxels.push(GarmentVoxelSample {
                x: x_cm,
                y,
                z,
                dy: 0.0,
                bone: "head".to_string(),
                region: Some(BodyMaskRegion::Head),
                cloth: false,
            });
        }
    }
    GarmentTemplate {
        id: "test_full_mask".to_string(),
        host_slot: "face_accessory".to_string(),
        mount_slot: GarmentSlot::Mask,
        layer: EquipmentLayer::Mid,
        rigidity: GarmentRigidity::Rigid,
        parts: vec![GarmentBonePart {
            bone: "head".to_string(),
            voxels,
            shell_thickness_m: 0.01,
            enclosed_tube: false,
            declared_occludes: Vec::new(),
        }],
        exclusions: BTreeSet::new(),
        accommodations: accommodations.iter().map(|s| s.to_string()).collect(),
        allowed_rig_profiles: Vec::new(),
        has_cloth_panel: false,
        reference_cage: Some(ref_cage),
    }
}

#[test]
fn layer1_body_cage_measures_all_17_live_races_and_protected_organs() {
    let catalog = BodyCageCatalog::from_bundled().expect("bundled character catalog loads");
    let race_ids = catalog.playable_race_ids();
    assert_eq!(race_ids.len(), 17, "expected all 17 playable races");

    for race_id in race_ids {
        let v2_cage = catalog
            .build_body_cage(&BodyProfileRequest::for_race_and_scale(race_id, 1.0))
            .expect("v2 cage builds");
        let cage = BodyCage::from_v2_body_cage(&v2_cage);
        assert!(cage.landmarks.shoulder_acromion_width_m > 0.18);
        assert!(cage.landmarks.chest_bust_circumference_m > 0.50);
        assert!(cage.landmarks.waist_circumference_m > 0.40);
        assert!(cage.landmarks.hip_pelvis_circumference_m > 0.45);
        assert!(cage.landmarks.ankle_circumference_m > 0.10);
        assert!(cage.landmarks.foot_length_m > 0.12);
        assert!(cage.bone("pelvis").is_some());
        assert!(cage.bone("chest").is_some());
        assert!(cage.bone("head").is_some());
        assert!(cage.bone("foot.L").is_some());
    }

    // Verify protected organs across species presets
    let tiefling = BodyCage::preset(SpeciesCagePreset::CinderTiefling);
    assert!(tiefling
        .protected_organs
        .iter()
        .any(|o| o.kind == ProtectedOrganKind::Horns));
    assert!(tiefling
        .protected_organs
        .iter()
        .any(|o| o.kind == ProtectedOrganKind::Tail));

    let dragonborn = BodyCage::preset(SpeciesCagePreset::AncientDragonborn);
    assert!(dragonborn
        .protected_organs
        .iter()
        .any(|o| o.kind == ProtectedOrganKind::Snout));
    assert!(dragonborn
        .protected_organs
        .iter()
        .any(|o| o.kind == ProtectedOrganKind::Horns));

    let catfolk = BodyCage::preset(SpeciesCagePreset::FelidCatfolk);
    assert!(catfolk
        .protected_organs
        .iter()
        .any(|o| o.kind == ProtectedOrganKind::LongEars));
    assert!(catfolk
        .protected_organs
        .iter()
        .any(|o| o.kind == ProtectedOrganKind::Tail));

    let myconid = BodyCage::preset(SpeciesCagePreset::SporelightMyconid);
    assert!(myconid
        .protected_organs
        .iter()
        .any(|o| o.kind == ProtectedOrganKind::FungalCap));

    let seraph = BodyCage::preset(SpeciesCagePreset::WingedSeraph);
    assert!(seraph
        .protected_organs
        .iter()
        .any(|o| o.kind == ProtectedOrganKind::Wings));
}

#[test]
fn layer2_bone_local_fit_resolves_torso_lower_boots_belt_across_species_without_uniform_scaling() {
    let presets = [
        SpeciesCagePreset::PetiteElf,
        SpeciesCagePreset::StandardHuman,
        SpeciesCagePreset::StoutDwarf,
        SpeciesCagePreset::CinderTiefling,
        SpeciesCagePreset::AncientDragonborn,
        SpeciesCagePreset::FelidCatfolk,
    ];
    let tunic = make_torso_tunic(EquipmentLayer::Mid, false);
    let trousers = make_trousers(EquipmentLayer::Mid);
    let boots = make_boots();
    let belt = make_belt();

    for preset in presets {
        let cage = BodyCage::preset(preset);
        let morph = Morphology::standard();
        let layers = EquippedLayers::new();

        for garment in [&tunic, &trousers, &boots, &belt] {
            let fitted = fit_garment(garment, &cage, &morph, &layers)
                .unwrap_or_else(|e| panic!("expected {} to fit {:?}: {}", garment.id, preset, e));
            assert_eq!(fitted.post_fit_overlap_cells, 0);
            assert_eq!(fitted.post_fit_below_sole_cells, 0);
            assert!(fitted.shell_thickness_preserved);
            assert!(fitted.post_fit_min_clearance_m >= garment.layer.min_clearance_m() - 1e-3);
        }
    }

    // Prove Stout Dwarf uses genuine per-bone non-uniform scaling (NOT uniform whole-garment scaling!)
    let dwarf = BodyCage::preset(SpeciesCagePreset::StoutDwarf);
    let fitted_dwarf_trousers =
        fit_garment(&trousers, &dwarf, &Morphology::standard(), &EquippedLayers::new())
            .expect("trousers fit stout dwarf");
    let pelvis_xf = fitted_dwarf_trousers
        .bone_transforms
        .get("pelvis")
        .expect("pelvis transform");
    let thigh_xf = fitted_dwarf_trousers
        .bone_transforms
        .get("thigh.L")
        .expect("thigh transform");
    assert!(
        (pelvis_xf.radial_scale_x - thigh_xf.longitudinal_scale).abs() > 0.40,
        "expected wide radial pelvis ({:.3}) vs short longitudinal thigh ({:.3})",
        pelvis_xf.radial_scale_x,
        thigh_xf.longitudinal_scale
    );
    // Raw pre-fit intersections MUST still be recorded honestly!
    assert!(
        fitted_dwarf_trousers.raw_diagnostic.raw_overlap_cells > 0,
        "raw pre-fit intersection on stout dwarf must remain recorded"
    );
}

#[test]
fn layer2_stacked_equipment_layers_clear_inner_envelopes() {
    let cage = BodyCage::preset(SpeciesCagePreset::StandardHuman);
    let morph = Morphology::standard();
    let mut layers = EquippedLayers::new();

    let base_shirt = make_torso_tunic(EquipmentLayer::Base, false);
    let fitted_base = fit_garment(&base_shirt, &cage, &morph, &layers).expect("base fits");
    layers.record_fitted(&fitted_base);

    let mid_tunic = make_torso_tunic(EquipmentLayer::Mid, false);
    let fitted_mid = fit_garment(&mid_tunic, &cage, &morph, &layers).expect("mid fits over base");
    assert!(
        fitted_mid.min_inter_layer_gap_m.unwrap_or(0.0) >= MIN_INTER_LAYER_GAP_M - 1e-4,
        "mid layer must clear base layer by >= 6mm"
    );
    layers.record_fitted(&fitted_mid);

    let outer_coat = make_torso_tunic(EquipmentLayer::Outer, false);
    let fitted_outer =
        fit_garment(&outer_coat, &cage, &morph, &layers).expect("outer fits over base+mid");
    assert!(
        fitted_outer.min_inter_layer_gap_m.unwrap_or(0.0) >= MIN_INTER_LAYER_GAP_M - 1e-4,
        "outer layer must clear mid layer by >= 6mm"
    );

    let verdict = evaluate_garment_fit(&outer_coat, &cage, &morph, &layers);
    assert_eq!(verdict.status, GarmentFitStatus::VerifiedLayeredFit);
    assert_eq!(
        verdict
            .layered_verification
            .as_ref()
            .expect("layered proof present")
            .inter_layer_collisions,
        0
    );
}

#[test]
fn layer2_rejects_protected_organs_and_excessive_distortion_and_missing_bones_honestly() {
    let morph = Morphology::standard();
    let layers = EquippedLayers::new();

    // 1. Tiefling horns reject closed helmet without horn_cutout_helm
    let tiefling = BodyCage::preset(SpeciesCagePreset::CinderTiefling);
    let closed_helm = make_closed_helmet(&[]);
    let err = fit_garment(&closed_helm, &tiefling, &morph, &layers)
        .expect_err("closed helm must collide with tiefling horns");
    assert!(matches!(
        err,
        FitFailure::OrganCollision {
            kind: ProtectedOrganKind::Horns,
            intentional_exclusion: false,
            ..
        }
    ));
    let verdict_req = evaluate_garment_fit(&closed_helm, &tiefling, &morph, &layers);
    assert_eq!(verdict_req.status, GarmentFitStatus::RequiresSculpt);

    // Adding horn_cutout_helm accommodation allows the sculpted helm to fit cleanly!
    let cutout_helm = make_closed_helmet(&["horn_cutout_helm"]);
    let fitted_cutout =
        fit_garment(&cutout_helm, &tiefling, &morph, &layers).expect("horn cutout helm fits");
    assert_eq!(fitted_cutout.post_fit_overlap_cells, 0);

    // 2. Dragonborn snout rejects full face mask without snout_open_visor
    let dragonborn = BodyCage::preset(SpeciesCagePreset::AncientDragonborn);
    let full_mask = make_full_face_mask(&[]);
    let err_snout = fit_garment(&full_mask, &dragonborn, &morph, &layers)
        .expect_err("full mask must collide with dragonborn snout");
    assert!(matches!(
        err_snout,
        FitFailure::OrganCollision {
            kind: ProtectedOrganKind::Snout,
            ..
        }
    ));

    // 3. Myconid fungal cap rejects standard hair as IntentionalExclusion
    let myconid = BodyCage::preset(SpeciesCagePreset::SporelightMyconid);
    let mut hair = make_closed_helmet(&[]);
    hair.id = "test_human_hair".to_string();
    hair.mount_slot = GarmentSlot::Hair;
    hair.layer = EquipmentLayer::Base;
    let verdict_excl = evaluate_garment_fit(&hair, &myconid, &morph, &layers);
    assert_eq!(verdict_excl.status, GarmentFitStatus::IntentionalExclusion);

    // 4. Excessive distortion rejected honestly when morphology exceeds legal bounds
    let extreme_morph = Morphology {
        chest_scale: 2.2,
        shoulder_scale: 2.2,
        ..Morphology::standard()
    };
    let tunic = make_torso_tunic(EquipmentLayer::Mid, false);
    let err_dist = fit_garment(
        &tunic,
        &BodyCage::preset(SpeciesCagePreset::StandardHuman),
        &extreme_morph,
        &layers,
    )
    .expect_err("extreme 2.2x chest scale must fail ExcessiveDistortion");
    assert!(matches!(err_dist, FitFailure::ExcessiveDistortion { .. }));

    // 5. Missing bone anchor rejected honestly
    let mut headless_cage = BodyCage::preset(SpeciesCagePreset::StandardHuman);
    headless_cage.bones.remove("head");
    let err_bone = fit_garment(&closed_helm, &headless_cage, &morph, &layers)
        .expect_err("missing head bone must fail MissingBoneAnchor");
    assert!(matches!(err_bone, FitFailure::MissingBoneAnchor { ref bone } if bone == "head"));

    // 6. Invalid slot binding rejected honestly
    let mut invalid = make_belt();
    invalid.parts[0].bone = "head".to_string();
    let err_slot = fit_garment(
        &invalid,
        &BodyCage::preset(SpeciesCagePreset::StandardHuman),
        &morph,
        &layers,
    )
    .expect_err("belt bound to head must fail InvalidSlot");
    assert!(matches!(err_slot, FitFailure::InvalidSlot { .. }));
}

#[test]
fn layer3_body_occlusion_enforces_4_masks_and_zero_seam_hole_proof() {
    let standard = BodyCage::preset(SpeciesCagePreset::StandardHuman);
    let tiefling = BodyCage::preset(SpeciesCagePreset::CinderTiefling);
    let morph = Morphology::standard();
    let layers = EquippedLayers::new();

    // Verify 4 explicit masks are represented
    let masks = classify_body_surface(&tiefling, &morph);
    assert_eq!(masks[&BodyMaskRegion::Head].mask_class, SurfaceMaskClass::AlwaysVisible);
    assert_eq!(masks[&BodyMaskRegion::HandL].mask_class, SurfaceMaskClass::AlwaysVisible);
    assert_eq!(
        masks[&BodyMaskRegion::Chest].mask_class,
        SurfaceMaskClass::CoverableUnderGarment
    );
    assert_eq!(
        masks[&BodyMaskRegion::Pelvis].mask_class,
        SurfaceMaskClass::SpeciesFeatureGuard
    );

    // 1. Fully enclosed 360-degree tunic spanning chest+spine proves CHEST & ABDOMEN occlusion with 0 seam holes
    let closed_tunic = make_torso_tunic(EquipmentLayer::Mid, true);
    let fitted = fit_garment(&closed_tunic, &standard, &morph, &layers).expect("closed tunic fits");
    let report =
        evaluate_body_occlusion(&closed_tunic, &fitted, &standard, &morph, &JointPoseKind::ALL_10);
    assert!(report.zero_seam_holes_proved);
    assert_eq!(report.total_exposed_seam_holes, 0);
    assert!(report.proved_hidden_regions.contains(&BodyMaskRegion::Chest));
    assert!(report.proved_hidden_regions.contains(&BodyMaskRegion::Abdomen));
    assert_eq!(report.verified_poses.len(), 10);

    // 2. AlwaysVisible region (HEAD) is NEVER hidden even if requested
    let mut bad_head_occluder = make_closed_helmet(&[]);
    bad_head_occluder.parts[0].declared_occludes = vec![BodyMaskRegion::Head];
    let fitted_helm = fit_garment(&bad_head_occluder, &standard, &morph, &layers).expect("helm fits");
    let head_report = evaluate_body_occlusion(
        &bad_head_occluder,
        &fitted_helm,
        &standard,
        &morph,
        &JointPoseKind::ALL_10,
    );
    assert!(!head_report.proved_hidden_regions.contains(&BodyMaskRegion::Head));
    assert_eq!(
        head_report.rejected_occlusion_regions.get(&BodyMaskRegion::Head),
        Some(&OcclusionRejectionReason::AlwaysVisibleProtected)
    );

    // 3. Open-front vest (only 180-degree coverage) MUST NOT hide CHEST!
    let ref_cage = BodyCage::reference_hero_8head();
    let open_vest = GarmentTemplate {
        id: "test_open_vest".to_string(),
        host_slot: "upper_outfit".to_string(),
        mount_slot: GarmentSlot::Upper,
        layer: EquipmentLayer::Mid,
        rigidity: GarmentRigidity::Soft,
        parts: vec![build_shell_ring_part(
            &ref_cage,
            "chest",
            0.023,
            0.02,
            0.02,
            false, // open front!
            false,
            vec![BodyMaskRegion::Chest],
        )],
        exclusions: BTreeSet::new(),
        accommodations: BTreeSet::new(),
        allowed_rig_profiles: Vec::new(),
        has_cloth_panel: false,
        reference_cage: Some(ref_cage),
    };
    let fitted_vest = fit_garment(&open_vest, &standard, &morph, &layers).expect("open vest fits");
    let vest_report =
        evaluate_body_occlusion(&open_vest, &fitted_vest, &standard, &morph, &JointPoseKind::ALL_10);
    assert!(!vest_report.zero_seam_holes_proved);
    assert!(!vest_report.proved_hidden_regions.contains(&BodyMaskRegion::Chest));
    assert_eq!(
        vest_report.rejected_occlusion_regions.get(&BodyMaskRegion::Chest),
        Some(&OcclusionRejectionReason::IncompleteAngularEnclosure)
    );
}

#[test]
fn layer4_frozen_6_state_verdicts_and_deterministic_replay() {
    let expected_strings = [
        "native_fit",
        "adapted_fit",
        "verified_layered_fit",
        "requires_sculpt",
        "intentional_exclusion",
        "unverified",
    ];
    let actual_strings: Vec<&str> = GarmentFitStatus::ALL_6.iter().map(|s| s.as_str()).collect();
    assert_eq!(actual_strings, expected_strings);
    for (status, expected) in GarmentFitStatus::ALL_6.iter().zip(expected_strings.iter()) {
        let json = serde_json::to_string(status).expect("serialize status");
        assert_eq!(json, format!("\"{expected}\""));
    }

    // NativeFit on exact reference hero cage with zero overlap and identity bone transform
    let ref_cage = BodyCage::reference_hero_8head();
    let tunic = make_torso_tunic(EquipmentLayer::Mid, false);
    let morph = Morphology::standard();
    let layers = EquippedLayers::new();

    let v_native_1 = evaluate_garment_fit(&tunic, &ref_cage, &morph, &layers);
    let v_native_2 = evaluate_garment_fit(&tunic, &ref_cage, &morph, &layers);
    assert_eq!(v_native_1.status, GarmentFitStatus::NativeFit);
    assert_eq!(v_native_1, v_native_2, "deterministic replay must be bit-identical");
    assert_eq!(v_native_1.deterministic_digest, v_native_2.deterministic_digest);

    // AdaptedFit on Petite Elf
    let elf = BodyCage::preset(SpeciesCagePreset::PetiteElf);
    let v_adapted = evaluate_garment_fit(&tunic, &elf, &morph, &layers);
    assert_eq!(v_adapted.status, GarmentFitStatus::AdaptedFit);
    assert!(!v_adapted.bone_transforms.is_empty());

    // Unverified on empty/invalid garment template
    let mut empty = tunic.clone();
    empty.parts.clear();
    let v_unverified = evaluate_garment_fit(&empty, &elf, &morph, &layers);
    assert_eq!(v_unverified.status, GarmentFitStatus::Unverified);
}
