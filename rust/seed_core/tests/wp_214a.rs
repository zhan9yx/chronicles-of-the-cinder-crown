use seed_core::cloth::{
    ClothAsset, ClothCollider, ClothLodMode, ClothPose, ClothSoftZone, ClothState, advance,
    set_lod_mode, teleport_reset,
};
use seed_core::outfit::ClothPanelSpec;

#[test]
fn wp_214a_benchmark_flag_invariants() {
    let asset = ClothAsset::flag();
    let pose = ClothPose::identity();
    let mut state = ClothState::from_asset(&asset, &pose);
    let pole = [ClothCollider::Capsule {
        a: [-0.08, 0.0, 0.0],
        b: [-0.08, 3.2, 0.0],
        radius: 0.05,
    }];

    let mut last_diag = None;
    for step in 0..90 {
        let gust = 5.5 + 1.5 * (step as f32 * 0.12).sin();
        let diag = advance(&mut state, &asset, &pose, [gust, 0.2, 1.2], &pole, 0.0, 0.0, 1.0 / 60.0);
        assert_eq!(diag.pin_drift_m, 0.0, "flag pin drift must be strictly 0.0");
        assert_eq!(diag.wall_penetrations, 0, "flag must not penetrate flagpole");
        assert!(
            diag.max_stretch_ratio <= 1.15,
            "flag over-stretched: {}",
            diag.max_stretch_ratio
        );
        assert_eq!(diag.negative_area_triangles, 0, "flag had negative-area triangles");
        last_diag = Some(diag);
    }

    assert!(last_diag.is_some());
    // Unpinned right tip should deflect along wind +z.
    let tip = state.positions[8];
    assert!(tip[2].abs() > 0.01 || tip[1] < asset.rest_positions[8][1]);
}

#[test]
fn wp_214a_benchmark_door_curtain_invariants() {
    let asset = ClothAsset::door_curtain();
    let pose = ClothPose::identity();
    let mut state = ClothState::from_asset(&asset, &pose);
    let colliders = [
        ClothCollider::EquipmentSdfBox {
            center: [-0.72, 1.05, 0.0],
            half_extents: [0.12, 1.10, 0.15],
        },
        ClothCollider::EquipmentSdfBox {
            center: [0.72, 1.05, 0.0],
            half_extents: [0.12, 1.10, 0.15],
        },
        ClothCollider::Capsule {
            a: [0.0, 0.3, 0.22],
            b: [0.0, 1.5, 0.22],
            radius: 0.18,
        },
    ];

    for _ in 0..75 {
        let diag = advance(
            &mut state,
            &asset,
            &pose,
            [0.4, 0.0, 3.8],
            &colliders,
            0.0,
            0.0,
            1.0 / 60.0,
        );
        assert_eq!(diag.pin_drift_m, 0.0);
        assert_eq!(diag.wall_penetrations, 0);
        assert!(
            diag.max_stretch_ratio <= 1.15,
            "door_curtain stretch={}",
            diag.max_stretch_ratio
        );
        assert_eq!(diag.negative_area_triangles, 0);
    }
}

#[test]
fn wp_214a_benchmark_cape_neck_keepout_and_movement() {
    let asset = ClothAsset::cape();
    let mut pose = ClothPose::identity();
    let mut state = ClothState::from_asset(&asset, &pose);

    for step in 0..90 {
        let t = step as f32 / 60.0;
        pose = ClothPose::from_position_yaw([t * 1.4, 0.0, t * 0.8], t * 0.5);
        let neck_center = pose.transform_point([0.0, 1.46, 0.02]);
        let torso_a = pose.transform_point([0.0, 0.72, 0.0]);
        let torso_b = pose.transform_point([0.0, 1.32, 0.0]);
        let scabbard = pose.transform_point([0.24, 0.95, -0.04]);

        let colliders = [
            ClothCollider::Capsule {
                a: torso_a,
                b: torso_b,
                radius: 0.15,
            },
            ClothCollider::EquipmentSdfBox {
                center: scabbard,
                half_extents: [0.05, 0.24, 0.05],
            },
            ClothCollider::NeckKeepout {
                center: neck_center,
                radius: 0.11,
            },
        ];

        // Forward wind pushes cape toward back/neck to stress anti-penetration.
        let diag = advance(
            &mut state,
            &asset,
            &pose,
            [0.8, 0.5, 4.5],
            &colliders,
            0.0,
            0.0,
            1.0 / 60.0,
        );
        assert_eq!(diag.pin_drift_m, 0.0, "cape pin drifted at step {step}");
        assert_eq!(diag.neck_penetrations, 0, "cape penetrated neck at step {step}");
        assert_eq!(diag.wall_penetrations, 0, "cape penetrated body/equipment at step {step}");
        assert!(
            diag.max_stretch_ratio <= 1.15,
            "cape over-stretched at step {step}: {}",
            diag.max_stretch_ratio
        );
        assert_eq!(diag.negative_area_triangles, 0);
    }
}

#[test]
fn wp_214a_benchmark_blanket_drape_over_sphere() {
    let asset = ClothAsset::blanket();
    let pose = ClothPose::identity();
    let mut state = ClothState::from_asset(&asset, &pose);
    let colliders = [ClothCollider::Sphere {
        center: [0.0, 0.62, 0.0],
        radius: 0.32,
    }];

    for _ in 0..80 {
        let diag = advance(
            &mut state,
            &asset,
            &pose,
            [0.2, 0.0, 0.2],
            &colliders,
            0.0,
            0.0,
            1.0 / 60.0,
        );
        assert_eq!(diag.pin_drift_m, 0.0);
        assert_eq!(diag.wall_penetrations, 0);
        assert!(
            diag.max_stretch_ratio <= 1.15,
            "blanket stretch={}",
            diag.max_stretch_ratio
        );
        assert_eq!(diag.negative_area_triangles, 0);
    }
}

#[test]
fn wp_214a_wetness_and_frozen_physical_response() {
    let asset = ClothAsset::cape();
    let pose = ClothPose::identity();

    let mut dry_state = ClothState::from_asset(&asset, &pose);
    let mut wet_state = ClothState::from_asset(&asset, &pose);
    let mut frozen_state = ClothState::from_asset(&asset, &pose);

    let wind = [0.0, 0.0, -7.5];
    let mut dry_diag = None;
    let mut wet_diag = None;
    let mut frozen_diag = None;

    for _ in 0..60 {
        dry_diag = Some(advance(&mut dry_state, &asset, &pose, wind, &[], 0.0, 0.0, 1.0 / 60.0));
        wet_diag = Some(advance(&mut wet_state, &asset, &pose, wind, &[], 1.0, 0.0, 1.0 / 60.0));
        frozen_diag = Some(advance(&mut frozen_state, &asset, &pose, wind, &[], 0.0, 1.0, 1.0 / 60.0));
    }

    let d_diag = dry_diag.unwrap();
    let w_diag = wet_diag.unwrap();
    let f_diag = frozen_diag.unwrap();

    assert!(w_diag.effective_mass_factor > d_diag.effective_mass_factor);
    assert!(f_diag.effective_stiffness_factor > d_diag.effective_stiffness_factor);

    // Measure average bottom-hem wind deflection from rest pose.
    let bottom_start = asset.rest_positions.len() - 7;
    let avg_disp = |s: &ClothState| -> f32 {
        let mut sum = 0.0_f32;
        for i in bottom_start..asset.rest_positions.len() {
            let dx = s.positions[i][0] - asset.rest_positions[i][0];
            let dy = s.positions[i][1] - asset.rest_positions[i][1];
            let dz = s.positions[i][2] - asset.rest_positions[i][2];
            sum += (dx * dx + dy * dy + dz * dz).sqrt();
        }
        sum / 7.0
    };

    let dry_disp = avg_disp(&dry_state);
    let wet_disp = avg_disp(&wet_state);
    let frozen_disp = avg_disp(&frozen_state);

    assert!(
        wet_disp < dry_disp,
        "wet cloth should hang heavier and deflect less in wind (wet={wet_disp}, dry={dry_disp})"
    );
    assert!(
        frozen_disp < dry_disp * 0.75,
        "frozen cloth should be significantly stiffer than dry cloth (frozen={frozen_disp}, dry={dry_disp})"
    );
}

#[test]
fn wp_214a_teleport_reset_zero_explosion() {
    let asset = ClothAsset::cape();
    let pose_a = ClothPose::from_position([0.0, 0.0, 0.0]);
    let mut state = ClothState::from_asset(&asset, &pose_a);

    for _ in 0..30 {
        advance(&mut state, &asset, &pose_a, [2.0, 0.0, -3.0], &[], 0.0, 0.0, 1.0 / 60.0);
    }

    // Instantaneous 500m teleport + yaw turn.
    let pose_b = ClothPose::from_position_yaw([500.0, 42.0, -320.0], 1.57);
    teleport_reset(&mut state, &asset, &pose_b);

    for v in &state.velocities {
        assert_eq!(*v, [0.0, 0.0, 0.0], "teleport_reset must zero all velocities");
    }

    let diag = advance(&mut state, &asset, &pose_b, [1.0, 0.0, 0.0], &[], 0.0, 0.0, 1.0 / 60.0);
    assert_eq!(diag.pin_drift_m, 0.0);
    assert!(
        diag.max_vertex_speed_mps < 5.0,
        "teleport_reset must prevent velocity explosion, got {}",
        diag.max_vertex_speed_mps
    );
    assert!(diag.max_stretch_ratio <= 1.15);
    assert_eq!(diag.negative_area_triangles, 0);
}

#[test]
fn wp_214a_near_far_lod_switch_and_outfit_soft_zones_zero_pin_drift() {
    let zones = [
        ("hero_cape", "cape.root", ClothSoftZone::Cape),
        ("travel_cloak", "cape.root", ClothSoftZone::Cloak),
        ("battle_skirt", "pelvis", ClothSoftZone::Skirt),
        ("waist_ribbon", "back.high", ClothSoftZone::Ribbon),
        ("frost_scarf", "neck", ClothSoftZone::Scarf),
    ];

    for (zone_id, socket_id, expected_zone) in zones {
        let panel = ClothPanelSpec {
            zone_id: zone_id.to_string(),
            socket_id: socket_id.to_string(),
            pinned_edge: "top".to_string(),
            grid_cols: 6,
            grid_rows: 8,
        };
        let asset = ClothAsset::from_outfit_panel(&panel);
        assert_eq!(asset.soft_zone, expected_zone);

        let mut pose = ClothPose::from_position([1.0, 0.0, -2.0]);
        let mut state_a = ClothState::from_asset(&asset, &pose);
        let mut state_b = ClothState::from_asset(&asset, &pose);

        for step in 0..40 {
            pose = ClothPose::from_position_yaw([1.0 + step as f32 * 0.04, 0.0, -2.0], step as f32 * 0.02);
            if step == 12 {
                set_lod_mode(&mut state_a, &asset, &pose, ClothLodMode::FarBoneWind);
                set_lod_mode(&mut state_b, &asset, &pose, ClothLodMode::FarBoneWind);
            } else if step == 26 {
                set_lod_mode(&mut state_a, &asset, &pose, ClothLodMode::NearXpbd);
                set_lod_mode(&mut state_b, &asset, &pose, ClothLodMode::NearXpbd);
            }

            let diag_a = advance(&mut state_a, &asset, &pose, [2.5, 0.0, -2.0], &[], 0.2, 0.1, 1.0 / 60.0);
            let diag_b = advance(&mut state_b, &asset, &pose, [2.5, 0.0, -2.0], &[], 0.2, 0.1, 1.0 / 60.0);

            assert_eq!(diag_a.pin_drift_m, 0.0, "zone {zone_id} drifted on LOD step {step}");
            assert!(diag_a.max_stretch_ratio <= 1.15);
            assert_eq!(diag_a.negative_area_triangles, 0);
            // Bit-identical determinism check across independent runs.
            assert_eq!(state_a.positions, state_b.positions);
            assert_eq!(diag_a, diag_b);
        }
    }
}
