//! M3-03 wearable garment cloth: XPBD panel, body-capsule collisions, runtime rig and the
//! deterministic 10-pose clearance sweep (1:1 parity with `check-wardrobe-motion.mjs`).

use seed_core::character_v2::garment_fit::BodyCage;
use seed_core::cloth::{
    advance, evaluate_10_pose_clearance, evaluate_wearable_pose_sweep, wearable_euler_matrix,
    wearable_pose_library, wearable_pose_rig, wearable_rest_baseline, wearable_root_offset,
    ClothAsset, ClothPose, ClothState, WearableBodyCage, WearableBodyRig, WearableCell,
    WearableClothLod, WearableClothPanel, WearableClothRig, WEARABLE_BONE_ORDER,
};
use serde::Deserialize;

const FIXTURE_JSON: &str =
    include_str!("../../../godot/scripts/wardrobe_motion/cloth_motion_parity_fixture_v1.json");

#[derive(Deserialize)]
struct Fixture {
    schema: String,
    cases: Vec<FixtureCase>,
}

#[derive(Deserialize)]
struct FixtureCase {
    item_id: String,
    race_id: String,
    pin_top_edge: bool,
    cage: WearableBodyCage,
    bone_names: Vec<String>,
    cells: Vec<[f64; 5]>,
    expected: FixtureExpected,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct FixtureStats {
    particles: usize,
    pins: usize,
    stretch_constraints: usize,
    shear_constraints: usize,
    bend_constraints: usize,
    triangles: usize,
    rigid_samples: usize,
}

#[derive(Deserialize)]
struct FixtureExpected {
    panel_stats: FixtureStats,
    report: FixtureReport,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct FixtureReport {
    passed: bool,
    failed_poses: Vec<String>,
    rest_cage_intersection_mm: f64,
    poses: Vec<FixturePose>,
}

#[derive(Deserialize)]
struct FixturePose {
    pose: String,
    max_penetration_mm: f64,
    cloth_penetration_mm: f64,
    rigid_penetration_mm: f64,
    pin_stretch_ratio: f64,
    self_fold_ratio: f64,
    passed: bool,
    failure_reason: Option<String>,
}

fn fixture() -> Fixture {
    let f: Fixture = serde_json::from_str(FIXTURE_JSON).expect("parity fixture parses");
    assert_eq!(f.schema, "cloth_motion_parity_fixture_v1");
    f
}

fn case_panel(case: &FixtureCase) -> (WearableBodyRig, WearableClothPanel) {
    let rig = WearableBodyRig::from_cage(&case.cage).expect("fixture cage drives the rig");
    let cells: Vec<WearableCell> = case
        .cells
        .iter()
        .map(|c| WearableCell {
            x: c[0],
            y: c[1],
            z: c[2],
            cloth: c[3] == 1.0,
            bone: case.bone_names[c[4] as usize].clone(),
        })
        .collect();
    let panel = WearableClothPanel::from_cells(&cells, &rig, case.pin_top_edge, &case.item_id);
    (rig, panel)
}

/// Procedural cylindrical cape (1 cm cells) behind the M3-01 reference hero torso.
fn reference_cape_cells(rig: &WearableBodyRig, rigid_front_plate: bool) -> Vec<WearableCell> {
    let chest = &rig.bones["chest"];
    let zc = rig.chest_center_z;
    let r = chest.rz_back.max(chest.rx) + 0.03;
    let top = (chest.y_max / 0.01).floor() as i32;
    let bottom = top - 70;
    let mut cells = Vec::new();
    for y in bottom..=top {
        for k in 0..=40 {
            // Back half-cylinder from the left side (-X) around the back to the right side (+X).
            let a = std::f64::consts::PI * (k as f64 / 40.0);
            let x = -r * a.cos();
            let z = zc - r * a.sin();
            cells.push(WearableCell {
                x: (x / 0.01).floor(),
                y: y as f64,
                z: (z / 0.01).floor(),
                cloth: true,
                bone: "chest".into(),
            });
        }
    }
    if rigid_front_plate {
        // A stiff apron plate skinned to the chest that hangs in front of the thighs.
        let thigh = &rig.bones["thigh.L"];
        let y0 = (thigh.end[1] / 0.01) as i32 + 6;
        let z = ((thigh.origin[2] + thigh.rz_front.max(0.06) + 0.03) / 0.01).floor();
        for y in y0..y0 + 18 {
            for x in -14..=14 {
                cells.push(WearableCell { x: x as f64, y: y as f64, z, cloth: false, bone: "chest".into() });
            }
        }
    }
    cells
}

#[test]
fn m3_03_pose_library_is_frozen_10_pose_sweep() {
    let lib = wearable_pose_library();
    assert_eq!(
        lib.pose_ids(),
        vec![
            "idle", "walk_stride", "sprint_lean", "crouch_stealth", "jump_apex",
            "two_hand_overhead_swing", "bow_draw_twist", "shield_block_brace", "sit_bench",
            "wind_gust_back"
        ]
    );
    assert_eq!(lib.bone_parents.len(), WEARABLE_BONE_ORDER.len());
    assert_eq!(lib.pin_bones, vec!["chest", "shoulder.L", "shoulder.R"]);
    assert!(lib.solver.substeps >= 1 && lib.solver.constraint_iterations >= 1);
    assert!(lib.thresholds.max_penetration_mm > 0.0 && lib.thresholds.max_penetration_mm <= 5.0);
    assert!(lib.pose("sit_bench").unwrap().bench);
    assert!(!lib.pose("jump_apex").unwrap().grounded);
    assert!(lib.pose("wind_gust_back").unwrap().wind_mps.is_some());
}

#[test]
fn m3_03_euler_convention_swings_limbs_backward_on_positive_rx() {
    let r = wearable_euler_matrix(30.0, 0.0, 0.0);
    // Downward limb (0,-1,0) -> R * v; backward is -Z.
    let v = [r[1] * -1.0, r[4] * -1.0, r[7] * -1.0];
    assert!(v[2] < -0.45, "positive rx must swing a hanging limb backward: {v:?}");
    let id = wearable_euler_matrix(0.0, 0.0, 0.0);
    assert_eq!(id, [1.0, 0.0, 0.0, 0.0, 1.0, 0.0, 0.0, 0.0, 1.0]);
}

#[test]
fn m3_03_cloth_motion_parity_with_js_gate_fixture() {
    let f = fixture();
    assert_eq!(f.cases.len(), 2);
    for case in &f.cases {
        let (rig, panel) = case_panel(case);
        let s = &case.expected.panel_stats;
        assert_eq!(panel.stats.particles, s.particles, "{} particles", case.item_id);
        assert_eq!(panel.stats.pins, s.pins, "{} pins", case.item_id);
        assert_eq!(panel.stats.stretch_constraints, s.stretch_constraints);
        assert_eq!(panel.stats.shear_constraints, s.shear_constraints);
        assert_eq!(panel.stats.bend_constraints, s.bend_constraints);
        assert_eq!(panel.stats.triangles, s.triangles);
        assert_eq!(panel.stats.rigid_samples, s.rigid_samples);
        let report = evaluate_10_pose_clearance(&panel, &rig);
        let exp = &case.expected.report;
        assert!((report.rest_cage_intersection_mm - exp.rest_cage_intersection_mm).abs() <= 0.002);
        assert_eq!(report.poses.len(), 10);
        for (got, want) in report.poses.iter().zip(&exp.poses) {
            let ctx = format!("{}/{}/{}", case.item_id, case.race_id, want.pose);
            assert_eq!(got.pose, want.pose);
            assert!((got.max_penetration_mm - want.max_penetration_mm).abs() <= 0.05, "{ctx} max pen {} vs {}", got.max_penetration_mm, want.max_penetration_mm);
            assert!((got.cloth_penetration_mm - want.cloth_penetration_mm).abs() <= 0.05, "{ctx} cloth pen");
            assert!((got.rigid_penetration_mm - want.rigid_penetration_mm).abs() <= 0.05, "{ctx} rigid pen");
            assert!((got.pin_stretch_ratio - want.pin_stretch_ratio).abs() <= 0.002, "{ctx} pin stretch");
            assert!((got.self_fold_ratio - want.self_fold_ratio).abs() <= 0.002, "{ctx} self fold");
            assert_eq!(got.passed, want.passed, "{ctx} verdict");
            assert_eq!(got.failure_reason, want.failure_reason, "{ctx} failure reason");
        }
        assert_eq!(report.passed, exp.passed);
        assert_eq!(report.failed_poses, exp.failed_poses);
    }
}

#[test]
fn m3_03_cloth_motion_fixture_keeps_one_pass_and_one_honest_clip_failure() {
    let f = fixture();
    let pass = &f.cases[0];
    let fail = &f.cases[1];
    assert!(pass.expected.report.passed, "{} must pass all 10 poses", pass.item_id);
    assert!(!fail.expected.report.passed, "{} must expose real clips", fail.item_id);
    let (rig, panel) = case_panel(fail);
    let report = evaluate_10_pose_clearance(&panel, &rig);
    assert!(!report.failed_poses.is_empty());
    for p in report.poses.iter().filter(|p| !p.passed) {
        assert!(p.max_penetration_mm > wearable_pose_library().thresholds.max_penetration_mm
            || p.pin_stretch_ratio > wearable_pose_library().thresholds.max_pin_stretch_ratio
            || p.self_fold_ratio > wearable_pose_library().thresholds.max_self_fold_ratio);
    }
}

#[test]
fn m3_03_cloth_motion_sweep_is_bit_deterministic() {
    let f = fixture();
    let (rig, panel) = case_panel(&f.cases[1]);
    let a = evaluate_10_pose_clearance(&panel, &rig);
    let b = evaluate_10_pose_clearance(&panel, &rig);
    assert_eq!(a, b);
    let (rig2, panel2) = case_panel(&f.cases[1]);
    assert_eq!(panel, panel2);
    assert_eq!(rig, rig2);
}

#[test]
fn m3_03_reference_hero_cape_clears_idle_and_rigid_apron_clips_in_crouch() {
    let rig = WearableBodyRig::from_body_cage(&BodyCage::reference_hero_8head()).expect("reference rig");
    let lib = wearable_pose_library();
    let cape = WearableClothPanel::from_cells(&reference_cape_cells(&rig, false), &rig, true, "ref_cape");
    assert!(cape.stats.particles > 60 && cape.stats.pins > 0);
    assert!(cape.tether_pin.iter().zip(&cape.pinned).all(|(t, &p)| p == t.is_none()));
    let base = wearable_rest_baseline(&cape, &rig);
    let idle = evaluate_wearable_pose_sweep(&cape, &rig, lib.pose("idle").unwrap(), &base);
    assert!(idle.passed, "plain cape must clear idle: {idle:?}");

    let apron = WearableClothPanel::from_cells(&reference_cape_cells(&rig, true), &rig, true, "ref_apron");
    assert!(apron.stats.rigid_samples > 0);
    let base = wearable_rest_baseline(&apron, &rig);
    let crouch = evaluate_wearable_pose_sweep(&apron, &rig, lib.pose("crouch_stealth").unwrap(), &base);
    assert!(!crouch.passed, "chest-skinned rigid apron must clip the flexed thighs: {crouch:?}");
    assert!(crouch.rigid_penetration_mm > lib.thresholds.max_penetration_mm);
    assert!(crouch.failure_reason.as_deref().unwrap().starts_with("rigid_part_clip:thigh"), "{crouch:?}");
}

#[test]
fn m3_03_runtime_wearable_rig_exact_pins_lod_and_reset() {
    let rig = WearableBodyRig::from_body_cage(&BodyCage::reference_hero_8head()).expect("reference rig");
    let lib = wearable_pose_library();
    let panel = WearableClothPanel::from_cells(&reference_cape_cells(&rig, false), &rig, true, "ref_cape");
    let sprint = lib.pose("sprint_lean").unwrap();
    let posed0 = wearable_pose_rig(&rig, sprint, 0.0, wearable_root_offset(&rig, sprint, 0.0, 0.0));
    let mut cloth = WearableClothRig::new(panel, &rig, &posed0);
    let dt = lib.solver.frame_dt_s;
    for f in 1..=60 {
        let t = f as f64 * dt;
        let s = (t / sprint.blend_s).min(1.0);
        let posed = wearable_pose_rig(&rig, sprint, s, wearable_root_offset(&rig, sprint, s, t));
        let distance = if f < 20 { 3.0 } else if f < 40 { 20.0 } else { 80.0 };
        let stats = cloth.step(&rig, &posed, [0.0, 0.0, -6.0], dt, distance);
        assert!(stats.finite);
        assert_eq!(stats.max_pin_drift_m, 0.0, "pins must ride their bones exactly (frame {f})");
        let expect = if f < 20 { WearableClothLod::Near } else if f < 40 { WearableClothLod::Mid } else { WearableClothLod::Far };
        assert_eq!(stats.lod, expect);
    }
    assert_eq!(WearableClothLod::for_distance(f64::NAN), WearableClothLod::Far);
    assert_eq!(cloth.step_count, 60);
    // Teleport: reset onto the bind pose, all velocities cleared.
    let idle = lib.pose("idle").unwrap();
    let bind = wearable_pose_rig(&rig, idle, 0.0, [0.0; 3]);
    cloth.reset_to_pose(&bind);
    assert!(cloth.v.iter().all(|v| *v == 0.0));
    assert_eq!(cloth.max_pin_drift_m(&bind), 0.0);
}

#[test]
fn m3_03_existing_flag_cloth_rig_api_is_preserved() {
    let asset = ClothAsset::flag();
    let pose = ClothPose::identity();
    let mut state = ClothState::from_asset(&asset, &pose);
    let mut diag = None;
    for _ in 0..30 {
        diag = Some(advance(&mut state, &asset, &pose, [4.0, 0.0, 0.0], &[], 0.0, 0.0, 1.0 / 60.0));
    }
    let diag = diag.unwrap();
    assert_eq!(diag.pin_drift_m, 0.0);
}
