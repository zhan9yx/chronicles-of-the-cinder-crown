use std::collections::BTreeSet;

use seed_core::relief::columns::{RoadPointQ, RoadSection, RoadTransitionProfile};
use seed_core::relief::micro_surface::{
    SurfaceBase, SurfaceCell, SurfaceField, SurfaceMasks, SurfacePatch, MAX_COSMETIC_DELTA_MM,
};
use seed_core::relief::road_detail::{DetailedRoad, RoadGrade};
use seed_core::relief::street_collision::{
    apply_protection_masks_to_sample, build_street_collision_cell, build_street_collision_patch,
    evaluate_protection_masks, ProtectionMaskKind, ProtectionMaskVolume, StreetSupportMode,
    MAX_CURB_STEP_UP_MM, MIN_CURB_STEP_UP_MM,
};
use seed_core::relief::street_section::{
    road_sample_flags, sample_road_surface, surface_kits, RoadSurfaceField, SpecialSurfaceZone,
    StreetCrossSectionProfile, SurfaceZone,
};
use seed_core::relief::{
    meters_to_q, PointQ, ReliefMaterialId as Mat, SpanFlags, AVATAR_MAX_STEP_Q, Q, Q_PER_MM,
    V07_WALKABLE_VISUAL_ERROR_MAX_Q,
};

fn straight_section(id: &str, width_m: f64, length_m: f64, y_m: f64) -> RoadSection {
    RoadSection::new_surface(
        id,
        vec![
            RoadPointQ::from_meters(0.0, y_m, 0.0).unwrap(),
            RoadPointQ::from_meters(length_m, y_m, 0.0).unwrap(),
        ],
        meters_to_q(width_m).unwrap(),
        RoadTransitionProfile::GrassSlope,
    )
}

fn grass_base(y_q: Q) -> SurfaceBase {
    SurfaceBase {
        y_q,
        material: Mat::GRASS_MEADOW,
        moisture: 200,
        masks: SurfaceMasks::default(),
    }
}

#[test]
fn surface_zone_contract_covers_all_15_frozen_variants() {
    assert_eq!(SurfaceZone::COUNT, 15);
    assert_eq!(SurfaceZone::ALL.len(), 15);

    let expected = [
        (0_u8, SurfaceZone::Natural),
        (1, SurfaceZone::Carriageway),
        (2, SurfaceZone::Gutter),
        (3, SurfaceZone::Curb),
        (4, SurfaceZone::Sidewalk),
        (5, SurfaceZone::Greenbelt),
        (6, SurfaceZone::TreePit),
        (7, SurfaceZone::Frontage),
        (8, SurfaceZone::Plaza),
        (9, SurfaceZone::Quay),
        (10, SurfaceZone::Trail),
        (11, SurfaceZone::Shoulder),
        (12, SurfaceZone::Crossing),
        (13, SurfaceZone::Stairs),
        (14, SurfaceZone::Bridge),
    ];

    for (raw, zone) in expected {
        assert_eq!(zone.as_u8(), raw);
        assert_eq!(SurfaceZone::from_u8(raw), Some(zone));
    }
    assert_eq!(SurfaceZone::from_u8(15), None);
    assert_eq!(SurfaceZone::from_u8(255), None);

    // Exercise real geometric evaluation to produce EVERY ONE of the 15 zones.
    let ceremonial = DetailedRoad::with_profile(
        &straight_section("grand_axis", 6.5, 80.0, 10.0),
        StreetCrossSectionProfile::for_grade(RoadGrade::Ceremonial),
        200,
    )
    .unwrap();
    let trail = DetailedRoad::new(
        &RoadSection::new_surface(
            "forest_trail",
            vec![
                RoadPointQ::from_meters(0.0, 10.0, 30.0).unwrap(),
                RoadPointQ::from_meters(40.0, 10.0, 30.0).unwrap(),
            ],
            meters_to_q(1.4).unwrap(),
            RoadTransitionProfile::GrassSlope,
        ),
        RoadGrade::Trail,
        120,
    )
    .unwrap();
    let stairs = DetailedRoad::new(
        &RoadSection::new_stairs(
            "hill_stairs",
            vec![
                RoadPointQ::from_meters(0.0, 10.0, 45.0).unwrap(),
                RoadPointQ::from_meters(20.0, 15.0, 45.0).unwrap(),
            ],
            meters_to_q(4.0).unwrap(),
            meters_to_q(1.0).unwrap(),
        ),
        RoadGrade::Ceremonial,
        100,
    )
    .unwrap();
    let bridge = DetailedRoad::new(
        &RoadSection::new_bridge(
            "stone_bridge",
            vec![
                RoadPointQ::from_meters(0.0, 16.0, 60.0).unwrap(),
                RoadPointQ::from_meters(24.0, 16.0, 60.0).unwrap(),
            ],
            meters_to_q(6.0).unwrap(),
            meters_to_q(1.0).unwrap(),
            meters_to_q(4.0).unwrap(),
        ),
        RoadGrade::Commercial,
        180,
    )
    .unwrap();

    let plaza = SpecialSurfaceZone::plaza(
        "civic_square",
        [50.0, 30.0],
        [1.0, 0.0],
        [6.0, 6.0],
        Q(20_000),
    );
    let quay = SpecialSurfaceZone::quay(
        "harbor_quay",
        [70.0, 30.0],
        [0.0, 1.0],
        [5.0, 4.0],
        Q(4_000),
    );

    let roads = [ceremonial, trail, stairs, bridge];
    let special_zones = [plaza, quay];
    let field_l0 = RoadSurfaceField {
        seed: 42,
        layer: 0,
        moisture: 180,
        roads: &roads,
        special_zones: &special_zones,
    };
    let field_l1 = RoadSurfaceField {
        layer: 1,
        ..field_l0
    };

    let mut observed = BTreeSet::new();
    // Natural (outside all roads & zones -> None)
    assert!(sample_road_surface(&field_l0, PointQ::from_meters(20.0, -25.0).unwrap()).is_none());
    observed.insert(SurfaceZone::Natural);

    // Ceremonial cross-section bands at s = 5.0 (inside tree pit station at phase 5.0 of 10.0)
    // and s = 14.0 (crossing station at phase 14.0 of 28.0) and s = 2.0 (plain greenbelt)
    let probes_l0 = [
        (2.0, 0.0, SurfaceZone::Carriageway),
        (2.0, 3.40, SurfaceZone::Gutter),
        (2.0, 3.68, SurfaceZone::Curb),
        (2.0, 4.80, SurfaceZone::Sidewalk),
        (2.0, 6.60, SurfaceZone::Greenbelt),
        (5.0, 6.75, SurfaceZone::TreePit),
        (2.0, 8.00, SurfaceZone::Frontage),
        (14.0, 0.0, SurfaceZone::Crossing),
        (50.0, 30.0, SurfaceZone::Plaza),
        (70.0, 30.0, SurfaceZone::Quay),
        (10.0, 30.0, SurfaceZone::Trail),
        (10.0, 31.30, SurfaceZone::Shoulder),
        (10.0, 45.0, SurfaceZone::Stairs),
    ];
    for (x, z, expected_zone) in probes_l0 {
        let sample = sample_road_surface(&field_l0, PointQ::from_meters(x, z).unwrap())
            .unwrap_or_else(|| panic!("expected sample for {expected_zone:?} at ({x}, {z})"));
        assert_eq!(sample.zone, expected_zone, "at ({x}, {z})");
        assert!(sample.kit_primary < surface_kits::KIT_COUNT);
        assert!(sample.kit_secondary < surface_kits::KIT_COUNT);
        observed.insert(sample.zone);
    }

    // Bridge on layer 1
    let bridge_sample =
        sample_road_surface(&field_l1, PointQ::from_meters(12.0, 60.0).unwrap()).unwrap();
    assert_eq!(bridge_sample.zone, SurfaceZone::Bridge);
    assert!(bridge_sample.has_flag(road_sample_flags::BRIDGE_DECK));
    assert!(bridge_sample.has_flag(road_sample_flags::PROTECTED));
    observed.insert(bridge_sample.zone);

    assert_eq!(observed.len(), 15, "all 15 SurfaceZone variants must be produced");
}

#[test]
fn urban_cross_sections_preserve_real_crown_gutter_curb_sidewalk_tree_pit_and_frontage() {
    for grade in [RoadGrade::Ceremonial, RoadGrade::Commercial] {
        let profile = StreetCrossSectionProfile::for_grade(grade);
        assert!(
            (4.5..=7.0).contains(&(profile.carriageway_half_width_m * 2.0)),
            "{grade:?} carriageway width"
        );
        assert!(
            (0.015..=0.025).contains(&profile.crown_slope),
            "{grade:?} crown slope"
        );
        assert!(
            (0.30..=0.55).contains(&(profile.gutter_width_m + profile.curb_width_m)),
            "{grade:?} combined curb+gutter width"
        );
        assert!(
            (1.8..=3.0).contains(&profile.sidewalk_width_m),
            "{grade:?} sidewalk width"
        );
        assert!(
            (1.0..=2.0).contains(&profile.frontage_width_m),
            "{grade:?} frontage width"
        );

        let road = DetailedRoad::with_profile(
            &straight_section("urban_street", profile.carriageway_half_width_m * 2.0, 60.0, 12.0),
            profile,
            180,
        )
        .unwrap();
        let field = RoadSurfaceField {
            seed: 7,
            layer: 0,
            moisture: 120,
            roads: std::slice::from_ref(&road),
            special_zones: &[],
        };

        // Sample outside crossing bands (s = 2.0 m)
        let center = sample_road_surface(&field, PointQ::from_meters(2.0, 0.0).unwrap()).unwrap();
        let mid_cw = sample_road_surface(
            &field,
            PointQ::from_meters(2.0, profile.carriageway_half_width_m * 0.5).unwrap(),
        )
        .unwrap();
        let cw_edge = sample_road_surface(
            &field,
            PointQ::from_meters(2.0, profile.carriageway_half_width_m - 0.05).unwrap(),
        )
        .unwrap();
        let gutter = sample_road_surface(
            &field,
            PointQ::from_meters(2.0, profile.carriageway_end_m() + profile.gutter_width_m * 0.5)
                .unwrap(),
        )
        .unwrap();
        let curb = sample_road_surface(
            &field,
            PointQ::from_meters(2.0, profile.gutter_end_m() + profile.curb_width_m * 0.5).unwrap(),
        )
        .unwrap();
        let sidewalk = sample_road_surface(
            &field,
            PointQ::from_meters(2.0, profile.curb_end_m() + profile.sidewalk_width_m * 0.7).unwrap(),
        )
        .unwrap();
        let frontage = sample_road_surface(
            &field,
            PointQ::from_meters(2.0, profile.greenbelt_end_m() + profile.frontage_width_m * 0.5)
                .unwrap(),
        )
        .unwrap();

        // Parabolic crown (1.5-2.5%): center > mid > edge, crown ratio in 1.5-2.5%
        assert_eq!(center.zone, SurfaceZone::Carriageway);
        assert!(center.structural_delta_mm > mid_cw.structural_delta_mm);
        assert!(mid_cw.structural_delta_mm > cw_edge.structural_delta_mm);
        let measured_crown_slope =
            f64::from(center.structural_delta_mm) / (profile.carriageway_half_width_m * 1000.0);
        assert!(
            (0.015..=0.025).contains(&measured_crown_slope),
            "{grade:?} measured crown slope = {measured_crown_slope}"
        );

        // Sunken drainage gutter (-50..-100 mm)
        assert_eq!(gutter.zone, SurfaceZone::Gutter);
        assert!(
            (-100..=-50).contains(&gutter.structural_delta_mm),
            "{grade:?} gutter = {} mm",
            gutter.structural_delta_mm
        );

        // Raised stone curb (+100..+150 mm)
        assert_eq!(curb.zone, SurfaceZone::Curb);
        assert!(
            (MIN_CURB_STEP_UP_MM..=MAX_CURB_STEP_UP_MM).contains(&curb.structural_delta_mm),
            "{grade:?} curb = {} mm",
            curb.structural_delta_mm
        );
        assert!(curb.has_flag(road_sample_flags::CURB_EDGE));

        // Raised sidewalk (+100..+150 mm)
        assert_eq!(sidewalk.zone, SurfaceZone::Sidewalk);
        assert!(
            (100..=150).contains(&sidewalk.structural_delta_mm),
            "{grade:?} sidewalk = {} mm",
            sidewalk.structural_delta_mm
        );

        // Frontage apron
        assert_eq!(frontage.zone, SurfaceZone::Frontage);
        assert!((100..=150).contains(&frontage.structural_delta_mm));

        // Cosmetic micro-detail strictly bounded within ±12 mm
        for s in [center, mid_cw, cw_edge, gutter, curb, sidewalk, frontage] {
            assert!(
                s.cosmetic_delta_mm.abs() <= MAX_COSMETIC_DELTA_MM,
                "cosmetic delta {} exceeds ±{}",
                s.cosmetic_delta_mm,
                MAX_COSMETIC_DELTA_MM
            );
        }
    }

    // Verify Ceremonial greenbelt (0.8-1.5 m) & tree pit (recessed soil bed + raised stone rim)
    let ceremonial_profile = StreetCrossSectionProfile::for_grade(RoadGrade::Ceremonial);
    assert!((0.8..=1.5).contains(&ceremonial_profile.greenbelt_width_m));
    let ceremonial = DetailedRoad::with_profile(
        &straight_section("boulevard", 6.5, 40.0, 10.0),
        ceremonial_profile,
        160,
    )
    .unwrap();
    let field = RoadSurfaceField {
        seed: 19,
        layer: 0,
        moisture: 120,
        roads: std::slice::from_ref(&ceremonial),
        special_zones: &[],
    };

    let pit_d = ceremonial_profile.sidewalk_end_m() + ceremonial_profile.greenbelt_width_m * 0.5;
    let pit_center = sample_road_surface(&field, PointQ::from_meters(5.0, pit_d).unwrap()).unwrap();
    let pit_rim =
        sample_road_surface(&field, PointQ::from_meters(5.0 + 0.56, pit_d).unwrap()).unwrap();
    let sidewalk_ref = sample_road_surface(
        &field,
        PointQ::from_meters(5.0, ceremonial_profile.sidewalk_end_m() - 0.10).unwrap(),
    )
    .unwrap();
    assert_eq!(pit_center.zone, SurfaceZone::TreePit);
    assert_eq!(pit_rim.zone, SurfaceZone::TreePit);
    assert!(pit_rim.has_flag(road_sample_flags::TREE_PIT_RIM));
    assert!(
        pit_center.structural_delta_mm < sidewalk_ref.structural_delta_mm,
        "tree pit soil bed ({}) must be recessed below sidewalk ({})",
        pit_center.structural_delta_mm,
        sidewalk_ref.structural_delta_mm
    );
    assert!(
        pit_rim.structural_delta_mm > sidewalk_ref.structural_delta_mm,
        "tree pit stone rim ({}) must be raised above sidewalk ({})",
        pit_rim.structural_delta_mm,
        sidewalk_ref.structural_delta_mm
    );
}

#[test]
fn residential_and_wilderness_cross_sections_have_real_ruts_and_stepped_shoulders() {
    // 1. Residential: narrower carriageway + subtle curb + doorstep apron
    let res_profile = StreetCrossSectionProfile::for_grade(RoadGrade::Residential);
    let com_profile = StreetCrossSectionProfile::for_grade(RoadGrade::Commercial);
    assert!(res_profile.carriageway_half_width_m < com_profile.carriageway_half_width_m);
    assert!(res_profile.curb_height_mm < com_profile.curb_height_mm);
    let res = DetailedRoad::with_profile(
        &straight_section("lane", 4.0, 40.0, 8.0),
        res_profile,
        140,
    )
    .unwrap();
    let res_field = RoadSurfaceField {
        seed: 5,
        layer: 0,
        moisture: 150,
        roads: std::slice::from_ref(&res),
        special_zones: &[],
    };
    let res_curb = sample_road_surface(
        &res_field,
        PointQ::from_meters(4.0, res_profile.gutter_end_m() + 0.08).unwrap(),
    )
    .unwrap();
    let res_front = sample_road_surface(
        &res_field,
        PointQ::from_meters(4.0, res_profile.greenbelt_end_m() + 0.40).unwrap(),
    )
    .unwrap();
    assert_eq!(res_curb.zone, SurfaceZone::Curb);
    assert!((100..=120).contains(&res_curb.structural_delta_mm));
    assert_eq!(res_front.zone, SurfaceZone::Frontage);

    // 2. Post & Rural: real sunken dual-Gaussian wheel ruts (25-75 mm) + stepped shoulder (50-150 mm)
    for grade in [RoadGrade::Post, RoadGrade::Rural] {
        let profile = StreetCrossSectionProfile::for_grade(grade);
        let busy = DetailedRoad::with_profile(
            &straight_section("highway", 4.0, 60.0, 5.0),
            profile,
            240,
        )
        .unwrap();
        let idle = DetailedRoad::with_profile(
            &straight_section("highway", 4.0, 60.0, 5.0),
            profile,
            0,
        )
        .unwrap();
        let busy_field = RoadSurfaceField {
            seed: 13,
            layer: 0,
            moisture: 220,
            roads: std::slice::from_ref(&busy),
            special_zones: &[],
        };
        let idle_field = RoadSurfaceField {
            seed: 13,
            layer: 0,
            moisture: 220,
            roads: std::slice::from_ref(&idle),
            special_zones: &[],
        };

        let b = 0.70_f64.min(profile.carriageway_half_width_m * 0.53);
        let center = sample_road_surface(&busy_field, PointQ::from_meters(15.0, 0.0).unwrap()).unwrap();
        for sign in [-1.0, 1.0] {
            let rut = sample_road_surface(&busy_field, PointQ::from_meters(15.0, sign * b).unwrap())
                .unwrap();
            let no_traffic =
                sample_road_surface(&idle_field, PointQ::from_meters(15.0, sign * b).unwrap())
                    .unwrap();
            let rut_depth_mm = no_traffic.structural_delta_mm - rut.structural_delta_mm;
            assert!(
                (25..=75).contains(&rut_depth_mm),
                "{grade:?} rut depth {rut_depth_mm} mm must be within 25..=75 mm"
            );
            assert!(rut.structural_delta_mm < center.structural_delta_mm);
            assert!(rut.has_flag(road_sample_flags::WHEEL_RUT));
        }

        // Shoulder bank peaks in 50-150 mm and feathers out smoothly.
        let shoulder_mid_d = profile.carriageway_half_width_m + profile.shoulder_width_m * 0.5;
        let shoulder_far_d = profile.carriageway_half_width_m + profile.shoulder_width_m * 0.90;
        let shoulder_mid =
            sample_road_surface(&busy_field, PointQ::from_meters(15.0, shoulder_mid_d).unwrap())
                .unwrap();
        let shoulder_far =
            sample_road_surface(&busy_field, PointQ::from_meters(15.0, shoulder_far_d).unwrap())
                .unwrap();
        assert_eq!(shoulder_mid.zone, SurfaceZone::Shoulder);
        assert!(
            (50..=150).contains(&shoulder_mid.structural_delta_mm),
            "{grade:?} shoulder mid = {} mm",
            shoulder_mid.structural_delta_mm
        );
        assert!(shoulder_far.structural_delta_mm < shoulder_mid.structural_delta_mm);
    }

    // 3. Trail: footpath trough + banked verge
    let trail_profile = StreetCrossSectionProfile::for_grade(RoadGrade::Trail);
    let trail = DetailedRoad::with_profile(
        &straight_section("trail", 1.4, 30.0, 2.0),
        trail_profile,
        150,
    )
    .unwrap();
    let trail_field = RoadSurfaceField {
        seed: 29,
        layer: 0,
        moisture: 180,
        roads: std::slice::from_ref(&trail),
        special_zones: &[],
    };
    let tread = sample_road_surface(&trail_field, PointQ::from_meters(10.0, 0.0).unwrap()).unwrap();
    let bank = sample_road_surface(&trail_field, PointQ::from_meters(10.0, 1.40).unwrap()).unwrap();
    assert_eq!(tread.zone, SurfaceZone::Trail);
    assert!(tread.structural_delta_mm < 0);
    assert_eq!(bank.zone, SurfaceZone::Shoulder);
    assert!((50..=150).contains(&bank.structural_delta_mm));
}

#[test]
fn curved_polyline_preserves_continuous_s_d_and_interpolated_elevation() {
    // Smooth quarter-circle polyline (R = 20 m, 8 segments, rising from 10 m to 14 m).
    let steps = 8usize;
    let radius = 20.0_f64;
    let mut centerline = Vec::with_capacity(steps + 1);
    for i in 0..=steps {
        let theta = (i as f64 / steps as f64) * std::f64::consts::FRAC_PI_2;
        let x = radius * theta.sin();
        let z = radius * (1.0 - theta.cos());
        let y = 10.0 + 4.0 * (i as f64 / steps as f64);
        centerline.push(RoadPointQ::from_meters(x, y, z).unwrap());
    }
    let section = RoadSection::new_surface(
        "curved_avenue",
        centerline,
        meters_to_q(6.0).unwrap(),
        RoadTransitionProfile::GrassSlope,
    );
    let road = DetailedRoad::new(&section, RoadGrade::Commercial, 180).unwrap();
    let field = RoadSurfaceField {
        seed: 101,
        layer: 0,
        moisture: 128,
        roads: std::slice::from_ref(&road),
        special_zones: &[],
    };

    // Walk along the outer side of the curve at constant offset +1.5 m from arc centerline.
    let offset_r = radius + 1.5;
    let mut prev_s = -1_i64;
    let mut prev_y = Q::MIN;
    let mut prev_d: Option<i32> = None;

    for i in 1..40 {
        let theta = (i as f64 / 40.0) * std::f64::consts::FRAC_PI_2;
        let px = offset_r * theta.sin();
        let pz = radius - offset_r * theta.cos();
        let sample = sample_road_surface(&field, PointQ::from_meters(px, pz).unwrap())
            .unwrap_or_else(|| panic!("missing sample at step {i}"));
        assert!(
            sample.s_mm >= prev_s,
            "s_mm regressed at step {i}: {} < {prev_s}",
            sample.s_mm
        );
        assert!(
            sample.base_height_q >= prev_y,
            "base_height_q regressed at step {i}"
        );
        // Must stay on the exact same signed side of the curve with continuous d_mm (no sign flip!).
        if let Some(pd) = prev_d {
            assert_eq!(
                sample.d_mm.signum(),
                pd.signum(),
                "d_mm sign flipped across bend at step {i}: {pd} -> {}",
                sample.d_mm
            );
            assert!(
                (sample.d_mm - pd).abs() < 250,
                "d_mm jumped discontinuously at step {i}: {pd} -> {}",
                sample.d_mm
            );
        }
        assert!(
            (sample.d_mm.abs() - 1500).abs() <= 250,
            "d_mm = {} should stay near 1500 mm offset",
            sample.d_mm
        );
        prev_s = sample.s_mm;
        prev_y = sample.base_height_q;
        prev_d = Some(sample.d_mm);
    }
    assert!(prev_s > 25_000, "arc length should exceed 25 m (got {prev_s} mm)");
}

#[test]
fn post_road_has_zero_50_50_camo_checkerboard_and_high_spatial_coherence() {
    let road = DetailedRoad::new(
        &straight_section("kings_post_road", 4.0, 90.0, 12.0),
        RoadGrade::Post,
        200,
    )
    .unwrap();
    let field = SurfaceField {
        seed: 77,
        roads: std::slice::from_ref(&road),
        ..Default::default()
    };

    // Sample along 140 consecutive 0.45 m stone-length steps across 5 lateral lanes.
    // The old 50/50 per-stone coin-flip hash produced ~50% adjacent flips (~350 flips / 695 pairs).
    // Macro-coherent wear must produce < 12% flips and multi-meter contiguous runs.
    let mut transitions = 0usize;
    let mut pairs = 0usize;
    let mut runs = 0usize;
    let mut total_samples = 0usize;

    for lane in -2..=2 {
        let d_m = lane as f64 * 0.45;
        let mut prev_paved: Option<bool> = None;
        for step in 0..140 {
            let s_m = 5.0 + step as f64 * 0.45;
            let cell = field.sample(PointQ::from_meters(s_m, d_m).unwrap(), grass_base(Q(24_000)));
            let paved = cell.flags & SurfaceCell::PAVED != 0;
            if let Some(prev) = prev_paved {
                pairs += 1;
                if prev != paved {
                    transitions += 1;
                    runs += 1;
                }
            } else {
                runs += 1;
            }
            prev_paved = Some(paved);
            total_samples += 1;
        }
    }

    let flip_rate = transitions as f64 / pairs as f64;
    let mean_run_m = (total_samples as f64 / runs as f64) * 0.45;
    assert!(
        flip_rate < 0.12,
        "Post road flip rate {flip_rate:.3} too high (indicates 50/50 camo checkerboard!)"
    );
    assert!(
        mean_run_m >= 3.0,
        "Post road mean coherent run {mean_run_m:.2} m too short (expected >= 3.0 m)"
    );
}

#[test]
fn protection_masks_lock_doorways_bridges_and_stairs_and_forbid_grass_on_paving() {
    let profile = StreetCrossSectionProfile::for_grade(RoadGrade::Ceremonial);
    let road = DetailedRoad::with_profile(
        &straight_section("palace_approach", 6.5, 50.0, 10.0),
        profile,
        200,
    )
    .unwrap();
    let base_y = Q(20_000);

    // 1. Volume-based protection masks for doorway, bridge, and stairs
    let masks_volumes = [
        ProtectionMaskVolume::doorway_threshold(
            "inn_door",
            [10.0, 6.0],
            [10.0, 9.0],
            1.0,
            base_y,
            Q(700),
        ),
        ProtectionMaskVolume::corridor(
            "canal_bridge",
            ProtectionMaskKind::Bridge,
            [20.0, -4.0],
            [20.0, 4.0],
            1.5,
            base_y.saturating_sub(Q(500)),
            base_y.saturating_add(Q(500)),
        ),
        ProtectionMaskVolume::corridor(
            "terrace_stairs",
            ProtectionMaskKind::Stairs,
            [30.0, -4.0],
            [30.0, 4.0],
            1.5,
            base_y.saturating_sub(Q(500)),
            base_y.saturating_add(Q(500)),
        ),
    ];

    let road_field = RoadSurfaceField {
        seed: 11,
        layer: 0,
        moisture: 180,
        roads: std::slice::from_ref(&road),
        special_zones: &[],
    };
    let surface_field = SurfaceField {
        seed: 11,
        roads: std::slice::from_ref(&road),
        ..Default::default()
    };

    for (pt, expected_flag, expected_zone) in [
        (
            PointQ::from_meters(10.0, 8.0).unwrap(),
            road_sample_flags::DOORWAY_MASK,
            SurfaceZone::Frontage,
        ),
        (
            PointQ::from_meters(20.0, 0.0).unwrap(),
            road_sample_flags::BRIDGE_DECK,
            SurfaceZone::Bridge,
        ),
        (
            PointQ::from_meters(30.0, 0.0).unwrap(),
            road_sample_flags::STAIR_FLIGHT,
            SurfaceZone::Stairs,
        ),
    ] {
        let eval_masks = evaluate_protection_masks(pt, base_y, &masks_volumes);
        assert!(eval_masks.locked());

        // RoadSurfaceSample protection mask lock
        let mut sample = sample_road_surface(&road_field, pt).unwrap();
        apply_protection_masks_to_sample(&mut sample, eval_masks);
        assert_eq!(sample.structural_delta_mm, 0);
        assert_eq!(sample.cosmetic_delta_mm, 0);
        assert_eq!(sample.relief_mm, 0);
        assert!(sample.has_flag(road_sample_flags::PROTECTED));
        assert!(sample.has_flag(expected_flag));
        assert!(!sample.grass_allowed());
        assert_eq!(sample.zone, expected_zone);

        // SurfaceField protection mask lock
        let cell = surface_field.sample(
            pt,
            SurfaceBase {
                masks: eval_masks,
                ..grass_base(base_y)
            },
        );
        assert_eq!(cell.structural_delta_mm, 0);
        assert_eq!(cell.cosmetic_delta_mm, 0);
        assert_eq!(cell.structural_height_q(), base_y);
        assert_eq!(cell.render_height_q(), base_y);
        assert!(!cell.grass_allowed());
        assert_eq!(cell.channels([0.0, 1.0, 0.0], 0.0).custom1[0], 0.0);
    }

    // 2. Paved no-grass guarantee across entire cross-section, while Greenbelt allows grass.
    let mut saw_greenbelt_grass = false;
    for iz in -180..=180 {
        let z_m = iz as f64 * 0.05;
        let cell =
            surface_field.sample(PointQ::from_meters(2.0, z_m).unwrap(), grass_base(base_y));
        if cell.flags & SurfaceCell::PAVED != 0 || cell.zone.is_hardscape() {
            assert!(
                !cell.grass_allowed(),
                "paved/hardscape cell at z={z_m} zone={:?} must forbid grass",
                cell.zone
            );
            assert_eq!(cell.channels([0.0, 1.0, 0.0], 0.0).custom1[0], 0.0);
        }
        if cell.zone == SurfaceZone::Greenbelt && cell.grass_allowed() {
            saw_greenbelt_grass = true;
        }
    }
    assert!(saw_greenbelt_grass, "Greenbelt must allow grass planting");
}

#[test]
fn structural_collision_preserves_real_curbs_grate_bridges_and_isolates_cosmetic_detail() {
    let profile = StreetCrossSectionProfile::for_grade(RoadGrade::Ceremonial);
    let road = DetailedRoad::with_profile(
        &straight_section("main_avenue", 6.5, 40.0, 10.0),
        profile,
        180,
    )
    .unwrap();
    let field = SurfaceField {
        seed: 23,
        roads: std::slice::from_ref(&road),
        ..Default::default()
    };
    let base_y = Q(20_000);

    // Tile [0, 0] spans x in [0, 8), z in [0, 8), capturing carriageway (0..3.25),
    // gutter (3.25..3.60) WITH drainage grate at s=4.0 (phase 4.0 of 8.0!),
    // curb (3.60..3.75), sidewalk (3.75..6.15), greenbelt (6.15..7.35), and frontage (7.35..8.0)!
    let patch = SurfacePatch::generate([0, 0], &field, |_| Ok(grass_base(base_y))).unwrap();
    let collision = build_street_collision_patch(&patch, 700).unwrap();

    assert!(collision.report.curb_cells > 0);
    assert!(collision.report.gutter_cells > 0);
    assert!(
        collision.report.gutter_grate_cells > 0,
        "tile [0,0] must include walkable drainage grate cells at s=4.0 m"
    );
    assert!(collision.report.all_curb_steps_walkable);
    assert!(collision.report.all_paved_no_grass);
    assert!(collision.report.cosmetic_isolated_from_collision);
    assert!(
        (MIN_CURB_STEP_UP_MM..=MAX_CURB_STEP_UP_MM).contains(&collision.report.max_curb_step_up_mm),
        "max curb step = {} mm (must NOT be squashed to 1-14 mm!)",
        collision.report.max_curb_step_up_mm
    );
    assert!(
        collision.report.merged_collider_count < collision.report.owned_cells,
        "greedy merge must compact collision boxes"
    );

    // Verify curb step-up elevation is real (+140 mm = +280 Q), NOT squashed to 1-14 mm (<= 32 Q)!
    let curb_x = 40_i64; // x = 2.025 m (outside grate & crossing)
    let cw_edge_z = 63_i64; // z = 3.175 m (carriageway edge)
    let curb_z = 73_i64; // z = 3.675 m (curb top)
    let sw_z = 90_i64; // z = 4.525 m (sidewalk)

    let curb_cell = patch.cell(curb_x, curb_z).unwrap();
    assert_eq!(curb_cell.zone, SurfaceZone::Curb);
    assert_eq!(curb_cell.structural_delta_mm, 140);
    assert!(curb_cell.cosmetic_delta_mm.abs() <= MAX_COSMETIC_DELTA_MM);
    assert!(
        curb_cell.structural_height_q().abs_diff(base_y) > V07_WALKABLE_VISUAL_ERROR_MAX_Q.0 as u64,
        "structural curb height must escape the 1-14 mm legacy squash!"
    );
    assert_eq!(
        collision.support_at_local(curb_x, curb_z),
        Some(curb_cell.structural_height_q())
    );
    assert_eq!(
        collision.mode_at_local(curb_x, curb_z),
        Some(StreetSupportMode::CurbStepUp)
    );

    // Step clearance from carriageway edge to curb must be real (+130..+150 mm) and avatar-walkable.
    let step = collision
        .step_clearance_between([curb_x, cw_edge_z], [curb_x, curb_z])
        .unwrap();
    assert!(step.is_curb_transition);
    assert!(step.walkable_by_avatar);
    assert!(step.delta_q.unsigned_abs() <= AVATAR_MAX_STEP_Q.0 as u64);
    assert!((120..=150).contains(&step.delta_mm), "step = {} mm", step.delta_mm);

    // Sidewalk collision support equals structural_height_q(), unaffected by cosmetic_delta_mm.
    let sw_cell = patch.cell(curb_x, sw_z).unwrap();
    assert_eq!(sw_cell.zone, SurfaceZone::Sidewalk);
    assert_eq!(
        collision.support_at_local(curb_x, sw_z),
        Some(sw_cell.structural_height_q())
    );

    // Covered gutter grate cell at s = 4.025 m (x = 80), z = 3.425 m (z = 68) must produce a
    // valid two-span ColumnSpans: sunken WATER_CHANNEL bed + upper walkable bridge grate at base_y!
    let grate_x = 80_i64;
    let gutter_z = 68_i64;
    let grate_cell = patch.cell(grate_x, gutter_z).unwrap();
    assert_eq!(grate_cell.zone, SurfaceZone::Gutter);
    assert_ne!(grate_cell.flags & SurfaceCell::GUTTER_GRATE, 0);
    assert!(grate_cell.structural_delta_mm <= -50);

    let grate_col = build_street_collision_cell(grate_cell, None, 700).unwrap();
    assert_eq!(grate_col.mode, StreetSupportMode::GutterGrateBridge);
    assert_eq!(grate_col.walkable_top_q, base_y);
    assert_eq!(grate_col.spans.len(), 2);
    let bed_span = grate_col.spans.spans()[0];
    let grate_span = grate_col.spans.spans()[1];
    assert!(SpanFlags::has(bed_span.flags, SpanFlags::WATER_CHANNEL));
    assert!(SpanFlags::has(grate_span.flags, SpanFlags::WALKABLE));
    assert!(SpanFlags::has(grate_span.flags, SpanFlags::STREET_DECK));
    assert!(
        bed_span.hi_q < grate_span.lo_q,
        "water channel bed ({:?}) must leave open drainage gap beneath walkable grate ({:?})",
        bed_span.hi_q,
        grate_span.lo_q
    );
    assert_eq!(grate_span.hi_q, base_y);
    assert!(grate_col.grass_forbidden);

    // Uncovered open gutter cell at s = 2.025 m (x = 40), z = 3.425 m (z = 68) sits at sunken bed.
    let open_gutter_cell = patch.cell(curb_x, gutter_z).unwrap();
    assert_eq!(open_gutter_cell.zone, SurfaceZone::Gutter);
    assert_eq!(open_gutter_cell.flags & SurfaceCell::GUTTER_GRATE, 0);
    let open_gutter_col = build_street_collision_cell(open_gutter_cell, None, 700).unwrap();
    assert_eq!(open_gutter_col.mode, StreetSupportMode::GutterChannel);
    assert_eq!(open_gutter_col.spans.len(), 1);
    assert_eq!(
        open_gutter_col.walkable_top_q,
        open_gutter_cell.structural_height_q()
    );
    assert!(
        (base_y.0 - open_gutter_col.walkable_top_q.0) >= 50 * Q_PER_MM,
        "open gutter depth must be at least 50 mm below carriageway edge"
    );
}
