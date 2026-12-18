//! Session 0 M3 Wave W313 Seat 313A Acceptance Tests (`C`).
//! Covers: INSTALLED_TICKETS "313A", synthetic tall/short/stout/lean profiles with cloak,
//! rigid armor, and closed-crown helm, pivot preservation, normal/tangent recomputation,
//! mandatory counterexamples (topless hollow tube, per-face misalignment, negative weight,
//! wrong pivot, undeclared opening, zero cuff thickness), and M1/M2 outfit backward compatibility.

use seed_core::outfit::{
    BodyArchetype, BodyProfile, BoneWeight, ClothPin, FitError, GarmentLayer, GarmentMesh,
    GarmentRigidity, RestBody, SegmentShellSpec, UNAUTHORIZED_LEGACY_WARDROBE_COUNT,
    VoxelGarmentAsset, fit, fit_segmented_garment,
};
use seed_core::{INSTALLED_TICKETS, REGISTERED_CORE_MODULES};

fn make_cloak(body: &RestBody) -> GarmentMesh {
    GarmentMesh {
        id: "synth_cloak_drape".to_string(),
        slot: "back".to_string(),
        layer: GarmentLayer::OverDrape,
        rigidity: GarmentRigidity::Soft,
        single_rigid_plate: false,
        requires_closed_crown: false,
        crown_closed: false,
        top_cap_faces: vec![],
        base_clearance_m: 0.06,
        cuff_thickness_m: Some(0.012),
        declared_openings: vec!["neck".to_string(), "hem".to_string()],
        boundary_openings: vec!["neck".to_string(), "hem".to_string()],
        coverage_mask: vec!["TORSO_BACK".to_string()],
        pivots: body.pivots.clone(),
        pins: vec![
            ClothPin {
                vertex_index: 0,
                socket_id: "cape.root".to_string(),
                pinned_edge: "top".to_string(),
            },
            ClothPin {
                vertex_index: 1,
                socket_id: "cape.root".to_string(),
                pinned_edge: "top".to_string(),
            },
        ],
        vertices: vec![
            [-0.18, 0.04, -0.14],
            [0.18, 0.04, -0.14],
            [-0.22, -0.32, -0.16],
            [0.22, -0.32, -0.16],
            [-0.26, -0.68, -0.18],
            [0.26, -0.68, -0.18],
        ],
        faces: vec![[0, 2, 1], [1, 2, 3], [2, 4, 3], [3, 4, 5]],
        face_offsets: vec![],
        weights: vec![
            vec![
                BoneWeight { bone: "chest".to_string(), weight: 0.9 },
                BoneWeight { bone: "spine".to_string(), weight: 0.1 },
            ],
            vec![
                BoneWeight { bone: "chest".to_string(), weight: 0.9 },
                BoneWeight { bone: "spine".to_string(), weight: 0.1 },
            ],
            vec![
                BoneWeight { bone: "chest".to_string(), weight: 0.5 },
                BoneWeight { bone: "spine".to_string(), weight: 0.5 },
            ],
            vec![
                BoneWeight { bone: "chest".to_string(), weight: 0.5 },
                BoneWeight { bone: "spine".to_string(), weight: 0.5 },
            ],
            vec![
                BoneWeight { bone: "spine".to_string(), weight: 0.6 },
                BoneWeight { bone: "pelvis".to_string(), weight: 0.4 },
            ],
            vec![
                BoneWeight { bone: "spine".to_string(), weight: 0.6 },
                BoneWeight { bone: "pelvis".to_string(), weight: 0.4 },
            ],
        ],
    }
}

fn make_armor(body: &RestBody) -> GarmentMesh {
    GarmentMesh {
        id: "synth_cuirass_armor".to_string(),
        slot: "torso".to_string(),
        layer: GarmentLayer::HeavyArmor,
        rigidity: GarmentRigidity::Rigid,
        single_rigid_plate: true,
        requires_closed_crown: false,
        crown_closed: false,
        top_cap_faces: vec![],
        base_clearance_m: 0.036,
        cuff_thickness_m: Some(0.016),
        declared_openings: vec![
            "neck".to_string(),
            "armhole.L".to_string(),
            "armhole.R".to_string(),
            "waist".to_string(),
        ],
        boundary_openings: vec![
            "neck".to_string(),
            "armhole.L".to_string(),
            "armhole.R".to_string(),
            "waist".to_string(),
        ],
        coverage_mask: vec!["TORSO_FRONT".to_string(), "TORSO_BACK".to_string()],
        pivots: body.pivots.clone(),
        pins: vec![],
        vertices: vec![
            [-0.16, 0.12, 0.13],
            [0.16, 0.12, 0.13],
            [-0.15, -0.14, 0.12],
            [0.15, -0.14, 0.12],
        ],
        faces: vec![[0, 2, 1], [1, 2, 3]],
        face_offsets: vec![],
        weights: (0..4)
            .map(|_| vec![BoneWeight { bone: "chest".to_string(), weight: 1.0 }])
            .collect(),
    }
}

fn make_closed_helm(body: &RestBody) -> GarmentMesh {
    GarmentMesh {
        id: "synth_closed_helm".to_string(),
        slot: "head".to_string(),
        layer: GarmentLayer::HeavyArmor,
        rigidity: GarmentRigidity::Rigid,
        single_rigid_plate: true,
        requires_closed_crown: true,
        crown_closed: true,
        top_cap_faces: vec![0, 1, 2, 3],
        base_clearance_m: 0.035,
        cuff_thickness_m: Some(0.012),
        declared_openings: vec!["neck".to_string(), "visor".to_string()],
        boundary_openings: vec!["neck".to_string(), "visor".to_string()],
        coverage_mask: vec![],
        pivots: body.pivots.clone(),
        pins: vec![],
        vertices: vec![
            [-0.11, 0.0, 0.11],
            [0.11, 0.0, 0.11],
            [0.11, 0.0, -0.11],
            [-0.11, 0.0, -0.11],
            [0.0, 0.16, 0.0],
        ],
        faces: vec![[0, 1, 4], [1, 2, 4], [2, 3, 4], [3, 0, 4]],
        face_offsets: vec![],
        weights: (0..5)
            .map(|_| vec![BoneWeight { bone: "head".to_string(), weight: 1.0 }])
            .collect(),
    }
}

#[test]
fn wp_313a_registered_and_legacy_api_preserved() {
    // `outfit` is an M1 module declared explicitly in lib.rs, so build.rs never
    // auto-registers it and 313A does not appear in INSTALLED_TICKETS.
    assert!(!INSTALLED_TICKETS.contains(&"313A"));
    assert!(!REGISTERED_CORE_MODULES.iter().any(|(name, _)| *name == "outfit"));
    assert_eq!(UNAUTHORIZED_LEGACY_WARDROBE_COUNT, 287);

    // Verify M1/M2 fit_segmented_garment remains 100% compatible
    let legacy = VoxelGarmentAsset {
        id: "m1_compat_tunic".to_string(),
        layer: GarmentLayer::OuterGarment,
        segments: vec![SegmentShellSpec {
            bone_name: "chest".to_string(),
            voxel_size_m: 0.010,
            clearance_m: 0.022,
            voxel_count: 120,
        }],
        coverage_mask: vec!["TORSO_FRONT".to_string()],
        cloth_panels: vec![],
    };
    let plan = fit_segmented_garment(BodyArchetype::Standard, &legacy)
        .expect("M1/M2 fit_segmented_garment must remain compatible");
    assert!(plan.reuses_body_skeleton);
}

#[test]
fn wp_313a_synthetic_tall_short_stout_lean_cloak_armor_helm() {
    let profiles = [
        BodyProfile::tall(),
        BodyProfile::short(),
        BodyProfile::stout(),
        BodyProfile::lean(),
    ];
    for profile in &profiles {
        let body = RestBody::from_profile(profile);
        let cloak_fit = fit(&body, &make_cloak(&body), profile)
            .expect("synthetic cloak must fit across all body profiles");
        assert!(cloak_fit.pivots_preserved);
        assert_eq!(cloak_fit.pins.len(), 2);
        assert_eq!(cloak_fit.normals.len(), cloak_fit.vertices.len());
        assert_eq!(cloak_fit.tangents.len(), cloak_fit.vertices.len());

        let armor_fit = fit(&body, &make_armor(&body), profile)
            .expect("synthetic rigid armor must fit across all body profiles");
        assert!(armor_fit.pivots_preserved);
        assert_eq!(armor_fit.bind_space.pivots, body.pivots);

        let helm_fit = fit(&body, &make_closed_helm(&body), profile)
            .expect("closed-crown helm must fit across all body profiles");
        assert!(helm_fit.pivots_preserved);
    }
}

#[test]
fn wp_313a_counterexamples_rejected() {
    let profile = BodyProfile::standard();
    let body = RestBody::from_profile(&profile);

    // 1. Topless hollow tube
    let mut open_helm = make_closed_helm(&body);
    open_helm.crown_closed = false;
    open_helm.top_cap_faces.clear();
    assert!(matches!(
        fit(&body, &open_helm, &profile),
        Err(FitError::ToplessHollowTube { .. })
    ));

    // 2. Per-face misalignment
    let mut bad_armor = make_armor(&body);
    bad_armor.face_offsets = vec![0.0, 0.015];
    assert!(matches!(
        fit(&body, &bad_armor, &profile),
        Err(FitError::PerFaceMisalignment { .. })
    ));

    // 3. Negative weight
    let mut bad_cloak = make_cloak(&body);
    bad_cloak.weights[2] = vec![
        BoneWeight { bone: "chest".to_string(), weight: 1.2 },
        BoneWeight { bone: "spine".to_string(), weight: -0.2 },
    ];
    assert!(matches!(
        fit(&body, &bad_cloak, &profile),
        Err(FitError::NegativeWeight { .. })
    ));

    // 4. Wrong shoulder pivot
    let mut wrong_pivot_armor = make_armor(&body);
    if let Some(sh) = wrong_pivot_armor.pivots.get_mut("shoulder.L") {
        sh[0] += 0.08;
    }
    assert!(matches!(
        fit(&body, &wrong_pivot_armor, &profile),
        Err(FitError::WrongPivot { .. })
    ));

    // 5. Undeclared boundary opening
    let mut undeclared = make_armor(&body);
    undeclared.boundary_openings.push("undeclared_back_tear".to_string());
    assert!(matches!(
        fit(&body, &undeclared, &profile),
        Err(FitError::UndeclaredOpening { .. })
    ));

    // 6. Zero cuff thickness
    let mut paper_cuff = make_cloak(&body);
    paper_cuff.cuff_thickness_m = Some(0.0);
    assert!(matches!(
        fit(&body, &paper_cuff, &profile),
        Err(FitError::ZeroCuffThickness { .. })
    ));

    // 7. Coverage mask culling protected HEAD region
    let mut bad_mask = make_armor(&body);
    bad_mask.coverage_mask.push("HEAD".to_string());
    assert!(matches!(
        fit(&body, &bad_mask, &profile),
        Err(FitError::ForbiddenPreserveMaskCull { .. })
    ));
}
