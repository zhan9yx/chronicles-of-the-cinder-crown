use seed_core::character_v2::hero_fit::{
    audit_hero_pose, fit_hero_outfit, mesh_fitted_hero, HeroCage, HeroClothPanel, HeroFitInput,
    HeroGarment, HeroPose, HeroSocketFit, HeroVoxel, HeroWearablePart, HERO_CAGE_ID,
};

const IDENTITY: [f64; 16] = [
    1.0, 0.0, 0.0, 0.0, 0.0, 1.0, 0.0, 0.0, 0.0, 0.0, 1.0, 0.0, 0.0, 0.0, 0.0, 1.0,
];

fn cage() -> HeroCage {
    serde_json::from_str(include_str!(
        "../../../data/characters/body_cage_8head_v1.json"
    ))
    .unwrap()
}

fn voxel(x: i32, y: i32, z: i32, bone: &str, region: &str) -> HeroVoxel {
    HeroVoxel {
        x,
        y,
        z,
        dy: 0.0,
        bone: bone.into(),
        region: region.into(),
        color: 0x12_3456,
        material: "fabric".into(),
        cloth: false,
        hair: false,
    }
}

fn garment(id: &str, slot: &str, layer: usize, voxels: Vec<HeroVoxel>) -> HeroGarment {
    HeroGarment {
        id: id.into(),
        name: None,
        rig_schema: "voxel_v3_wearable".into(),
        cage_id: HERO_CAGE_ID.into(),
        host_slot: None,
        mount_slot: slot.into(),
        layer,
        voxel_size_meters: None,
        occludes_body_regions: Vec::new(),
        cloth_panel: None,
        fit: None,
        exclusions: Vec::new(),
        accommodations: Vec::new(),
        wearable_parts: vec![HeroWearablePart {
            bone: voxels[0].bone.clone(),
            voxels,
        }],
    }
}

fn input(body: Vec<HeroVoxel>, garments: Vec<HeroGarment>) -> HeroFitInput {
    HeroFitInput {
        body,
        garments,
        race_traits: Vec::new(),
    }
}

fn neutral(cage: &HeroCage) -> HeroPose {
    cage.bones
        .iter()
        .map(|bone| (bone.id.clone(), IDENTITY))
        .collect()
}

#[test]
fn occupancy_and_visible_mesh_come_from_the_same_cells() {
    let fit = fit_hero_outfit(
        &cage(),
        &input(
            vec![
                voxel(0, 100, 0, "chest", "CHEST"),
                voxel(1, 100, 0, "chest", "CHEST"),
            ],
            vec![],
        ),
    )
    .unwrap();
    assert_eq!(fit.occupancy_hash(), "4e975618");
    let parts = mesh_fitted_hero(&fit, 0.01);
    assert_eq!(parts.len(), 1);
    assert_eq!(parts[0].positions.len(), 40);
    assert_eq!(parts[0].indices.len(), 60);
    assert!(parts[0]
        .positions
        .iter()
        .any(|p| p[0] == 0.02 && p[1] == 1.01));
}

#[test]
fn bind_audit_distinguishes_fractional_body_layer_and_self_conflicts() {
    let mut chin = voxel(0, 156, 0, "jaw", "HEAD");
    chin.dy = 0.5;
    let inner = garment(
        "inner",
        "hair",
        1,
        vec![
            voxel(0, 157, 0, "head", "HEAD"),
            voxel(1, 179, 0, "head", "HEAD"),
            voxel(1, 179, 0, "head", "HEAD"),
        ],
    );
    let outer = garment(
        "outer",
        "crown",
        2,
        vec![
            voxel(1, 179, 0, "head", "HEAD"),
            voxel(2, 179, 0, "head", "HEAD"),
        ],
    );
    let fit = fit_hero_outfit(&cage(), &input(vec![chin], vec![outer, inner])).unwrap();
    assert!(!fit.report.passed);
    assert_eq!(fit.report.bind_body_conflicts, 1);
    assert_eq!(fit.report.bind_layer_conflicts, 1);
    assert_eq!(fit.report.bind_self_conflicts, 1);
    assert_eq!(fit.voxels[1].garment_id, "inner");
    assert_eq!(fit.voxels[2].garment_id, "outer");
}

#[test]
fn mask_needs_a_complete_shell_and_protected_regions_are_rejected() {
    let body = vec![voxel(0, 100, 0, "chest", "CHEST")];
    let shell = [
        [1, 0, 0],
        [-1, 0, 0],
        [0, 1, 0],
        [0, -1, 0],
        [0, 0, 1],
        [0, 0, -1],
    ]
    .map(|[x, y, z]| voxel(x, y + 100, z, "chest", "CHEST"));
    let mut coat = garment("coat", "outer_top", 2, shell.to_vec());
    coat.occludes_body_regions = vec!["CHEST".into()];
    let fit = fit_hero_outfit(&cage(), &input(body.clone(), vec![coat.clone()])).unwrap();
    assert!(fit.report.passed);
    assert_eq!(fit.report.occluded_body_cells, 1);

    let mut point_cover = coat.clone();
    for cell in &mut point_cover.wearable_parts[0].voxels {
        cell.x *= 2;
        cell.y = 100 + 2 * (cell.y - 100);
        cell.z *= 2;
    }
    let leaky = fit_hero_outfit(&cage(), &input(body.clone(), vec![point_cover])).unwrap();
    assert_eq!(leaky.report.retained_body_cells, 1);
    assert_eq!(leaky.report.failed_occlusions.len(), 1);

    coat.wearable_parts[0].voxels.pop();
    let open = fit_hero_outfit(&cage(), &input(body.clone(), vec![coat.clone()])).unwrap();
    assert_eq!(open.report.retained_body_cells, 1);
    assert_eq!(open.report.failed_occlusions.len(), 1);

    coat.occludes_body_regions = vec!["HEAD".into()];
    assert!(fit_hero_outfit(&cage(), &input(body, vec![coat])).is_err());
}

#[test]
fn socket_transform_resamples_into_target_bind_space() {
    let cage = cage();
    let socket = cage
        .sockets
        .iter()
        .find(|socket| socket.id == "head.crown")
        .unwrap();
    let mut reference = socket.position;
    reference[0] -= 0.01;
    let mut crown = garment("crown", "crown", 2, vec![voxel(1, 179, 0, "head", "HEAD")]);
    crown.fit = Some(HeroSocketFit {
        socket_id: socket.id.clone(),
        reference_position_m: reference,
        reference_height_m: cage.height_m,
    });
    let fit = fit_hero_outfit(
        &cage,
        &input(vec![voxel(0, 100, 0, "chest", "CHEST")], vec![crown]),
    )
    .unwrap();
    assert_eq!(fit.voxels[1].voxel.x, 2);
    assert_eq!(fit.report.resampled_garment_cells, 1);
}

#[test]
fn posed_intersection_fails_when_a_distinct_segment_moves_into_body() {
    let cage = cage();
    let crown = garment("crown", "crown", 2, vec![voxel(0, 100, 2, "head", "HEAD")]);
    let fit = fit_hero_outfit(
        &cage,
        &input(vec![voxel(0, 100, 0, "chest", "CHEST")], vec![crown]),
    )
    .unwrap();
    let mut pose = neutral(&cage);
    assert!(audit_hero_pose(&fit, &pose, 0.01).unwrap().passed);
    pose.get_mut("head").unwrap()[14] = -0.018;
    let audit = audit_hero_pose(&fit, &pose, 0.01).unwrap();
    assert!(!audit.passed);
    assert_eq!(audit.visible_body_intersections, 1);
    assert!((audit.max_penetration_m - 0.008).abs() < 1e-8);
}

#[test]
fn cape_shears_only_below_pin_to_clear_the_posed_obstacle() {
    let cage = cage();
    let cloth = [(0, 14), (1, 14), (0, 10)].map(|(x, y)| HeroVoxel {
        cloth: true,
        ..voxel(x, y, -4, "chest", "BACK")
    });
    let mut cape = garment("cape", "cape", 4, cloth.to_vec());
    cape.cloth_panel = Some(HeroClothPanel {
        pinned_edge: "top".into(),
        min_clearance_m: 0.025,
    });
    let fit = fit_hero_outfit(
        &cage,
        &input(vec![voxel(0, 10, 0, "spine", "ABDOMEN")], vec![cape]),
    )
    .unwrap();
    let mut pose = neutral(&cage);
    let at_rest = audit_hero_pose(&fit, &pose, 0.01).unwrap();
    assert!(at_rest.passed);
    assert_eq!(at_rest.drape["cape"].travel_m, 0.0);
    pose.get_mut("spine").unwrap()[14] = -0.012;
    let posed = audit_hero_pose(&fit, &pose, 0.01).unwrap();
    let panel = &posed.drape["cape"];
    assert!(posed.passed);
    assert!((panel.travel_m - 0.00875).abs() < 1e-8);
    assert_eq!(panel.rearward_offset(panel.panel.pin_ym), 0.0);
    assert!((panel.rearward_offset(panel.panel.hem_ym) - panel.travel_m).abs() < 1e-8);
    assert!((posed.cloth_clearance_m.unwrap() - 0.025).abs() < 1e-8);

    let mut gait = neutral(&cage);
    let (sine, cosine) = (std::f64::consts::PI / 6.0).sin_cos();
    let thigh = gait.get_mut("thigh.R").unwrap();
    thigh[5] = cosine;
    thigh[6] = sine;
    thigh[9] = -sine;
    thigh[10] = cosine;
    let stepping = audit_hero_pose(&fit, &gait, 0.01).unwrap();
    assert!(stepping.passed);
    let driven = &stepping.drape["cape"];
    assert_eq!(driven.required_travel_m, 0.0);
    assert!((driven.drive_travel_m - 0.0125).abs() < 1e-8);
    assert_eq!(driven.travel_m, driven.drive_travel_m);
    assert_eq!(driven.rearward_offset(driven.panel.pin_ym), 0.0);
}
