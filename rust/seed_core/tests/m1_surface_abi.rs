use std::collections::{BTreeMap, BTreeSet};

use seed_core::relief::columns::{RoadPointQ, RoadSection, RoadTransitionProfile};
use seed_core::relief::micro_surface::{
    SurfaceBase, SurfaceField, SurfaceMasks, SurfacePatch, MAX_COSMETIC_DELTA_MM,
};
use seed_core::relief::road_detail::{DetailedRoad, RoadGrade};
use seed_core::relief::street_collision::{
    StreetSupportMode, MAX_CURB_STEP_UP_MM, MIN_CURB_STEP_UP_MM,
};
use seed_core::relief::street_section::{
    surface_kits, RoadSurfaceField, SpecialSurfaceZone, StreetCrossSectionProfile, SurfaceZone,
};
use seed_core::relief::surface_layout::{
    blend_u8_to_f32, pack_custom2, pack_uv2, pack_vertex_color, rebase_road_s_m,
    road_s_segment_origin_m, unpack_custom2, unpack_uv2, verify_surface_mesh_abi,
    COLLISION_BOX_FLOATS, NO_ROAD_GRADE_ID, ROAD_S_SEGMENT_PERIOD_M, SURFACE_LAYOUT_VERSION,
};
use seed_core::relief::surface_patch_render::{render_surface_patch, PatchBudget};
use seed_core::relief::{
    meters_to_q, ReliefMaterialId as Mat, Q, V07_WALKABLE_VISUAL_ERROR_MAX_Q,
};

fn straight_section(id: &str, width_m: f64, length_m: f64, y_m: f64) -> RoadSection {
    RoadSection::new_surface(
        id,
        vec![
            RoadPointQ::from_meters(-8.0, y_m, 0.0).unwrap(),
            RoadPointQ::from_meters(length_m, y_m, 0.0).unwrap(),
        ],
        meters_to_q(width_m).unwrap(),
        RoadTransitionProfile::GrassSlope,
    )
}

fn flat_base(y_q: Q, material: Mat) -> SurfaceBase {
    SurfaceBase {
        y_q,
        material,
        moisture: 200,
        masks: SurfaceMasks::default(),
    }
}

fn high_near_budget() -> PatchBudget {
    PatchBudget {
        stride: 1,
        triangles: 18_000,
        grass: 192,
        gravel: 128,
        decal: true,
    }
}

fn high_outer_budget() -> PatchBudget {
    PatchBudget {
        stride: 2,
        triangles: 4_750,
        grass: 72,
        gravel: 48,
        decal: false,
    }
}

#[test]
fn urban_curb_gutter_and_sidewalk_escape_legacy_14mm_squash_with_matching_collision() {
    let base_y_m = 10.0_f32;
    let base_y_q = Q(20_000);
    let profile = StreetCrossSectionProfile::for_grade(RoadGrade::Ceremonial);
    let road = DetailedRoad::with_profile(
        &straight_section("grand_avenue", 6.5, 40.0, f64::from(base_y_m)),
        profile,
        180,
    )
    .unwrap();
    let surface_field = SurfaceField {
        seed: 23,
        roads: std::slice::from_ref(&road),
        ..Default::default()
    };
    let road_field = RoadSurfaceField {
        seed: 23,
        layer: 0,
        moisture: 200,
        roads: std::slice::from_ref(&road),
        special_zones: &[],
    };

    // Tile [0, 0] covers x in [0, 8), z in [0, 8):
    // carriageway (0..3.25), gutter + grate (3.25..3.60), curb (3.60..3.75),
    // sidewalk (3.75..6.15), greenbelt (6.15..7.35), frontage (7.35..8.0).
    let patch =
        SurfacePatch::generate([0, 0], &surface_field, |_| Ok(flat_base(base_y_q, Mat::GRASS_MEADOW)))
            .unwrap();
    let frame = render_surface_patch(
        &patch,
        Some(&road_field),
        23,
        high_near_budget(),
        1 << RoadGrade::Ceremonial.as_u8(),
    );

    assert_eq!(frame.material_layout_version, SURFACE_LAYOUT_VERSION);
    assert_eq!(frame.mesh.layout_version, SURFACE_LAYOUT_VERSION);
    assert_eq!(frame.stride, 1, "near Ceremonial street must keep 50 mm grid");
    assert!(frame.mesh.indices.len() / 3 <= 18_000);

    verify_surface_mesh_abi(
        frame.mesh.positions.len(),
        &frame.mesh.indices,
        &frame.mesh.colors,
        &frame.mesh.custom0,
        &frame.mesh.custom1,
        &frame.mesh.custom2,
        &frame.mesh.uv2,
    )
    .expect("urban street mesh must satisfy M1-05 v2 ABI");

    // Collect top-face rendered heights grouped by SurfaceZone.
    let mut zone_heights: BTreeMap<SurfaceZone, (f32, f32)> = BTreeMap::new();
    let mut grate_heights: Vec<f32> = Vec::new();
    let mut max_curb_riser_m = 0.0_f32;

    for tri in frame.mesh.indices.chunks_exact(3) {
        let i0 = tri[0] as usize;
        let i1 = tri[1] as usize;
        let i2 = tri[2] as usize;
        let n0 = frame.mesh.normals[i0];
        let c2 = unpack_custom2([
            frame.mesh.custom2[i0 * 4],
            frame.mesh.custom2[i0 * 4 + 1],
            frame.mesh.custom2[i0 * 4 + 2],
            frame.mesh.custom2[i0 * 4 + 3],
        ]);
        let (kit_primary, _) = unpack_uv2(frame.mesh.uv2[i0]);

        if n0[1] > 0.5 {
            for &ix in &[i0, i1, i2] {
                let y = frame.mesh.positions[ix][1];
                if c2.zone == SurfaceZone::Gutter && kit_primary == surface_kits::KIT_GUTTER_IRON_GRATE {
                    grate_heights.push(y);
                } else {
                    let entry = zone_heights
                        .entry(c2.zone)
                        .or_insert((f32::INFINITY, f32::NEG_INFINITY));
                    entry.0 = entry.0.min(y);
                    entry.1 = entry.1.max(y);
                }
            }
        } else if c2.zone == SurfaceZone::Curb {
            let y0 = frame.mesh.positions[i0][1];
            let y1 = frame.mesh.positions[i1][1];
            let y2 = frame.mesh.positions[i2][1];
            let span = y0.max(y1).max(y2) - y0.min(y1).min(y2);
            max_curb_riser_m = max_curb_riser_m.max(span);
        }
    }

    let legacy_squash_m = V07_WALKABLE_VISUAL_ERROR_MAX_Q.to_meters() as f32;
    let &(curb_min, curb_max) = zone_heights.get(&SurfaceZone::Curb).expect("Curb vertices");
    let curb_delta_m = curb_max - base_y_m;
    assert!(
        curb_delta_m > legacy_squash_m * 6.0 && (0.100..=0.165).contains(&curb_delta_m),
        "curb height delta {curb_delta_m:.4} m must preserve real 100-150 mm curb (not 1-14 mm squash!)"
    );
    assert!(
        curb_min >= base_y_m + 0.100 - 0.015,
        "curb min height {curb_min:.4} m too low"
    );

    let &(gutter_min, gutter_max) = zone_heights
        .get(&SurfaceZone::Gutter)
        .expect("Open Gutter vertices");
    let gutter_delta_m = gutter_min - base_y_m;
    assert!(
        (-0.115..=-0.045).contains(&gutter_delta_m),
        "open gutter depression {gutter_delta_m:.4} m must preserve real -50..-100 mm trench (max={gutter_max:.4})"
    );
    assert!(
        !grate_heights.is_empty(),
        "tile [0,0] must render walkable iron gutter grate cells"
    );
    for gy in &grate_heights {
        assert!(
            (*gy - base_y_m).abs() <= f32::from(MAX_COSMETIC_DELTA_MM) * 0.001 + 0.006,
            "grate visual height {gy:.4} m must sit flush on walkable grate bridge at {base_y_m:.4} m"
        );
    }

    let &(sw_min, sw_max) = zone_heights
        .get(&SurfaceZone::Sidewalk)
        .expect("Sidewalk vertices");
    assert!(
        sw_min >= base_y_m + 0.100 - 0.015 && sw_max <= base_y_m + 0.165,
        "sidewalk [{sw_min:.4}, {sw_max:.4}] must preserve real 100-150 mm elevation"
    );

    assert!(
        max_curb_riser_m >= 0.150,
        "watertight curb-to-gutter vertical riser ({max_curb_riser_m:.4} m) must close full gutter+curb drop"
    );

    // Verify frame stats & authoritative structural collision slabs match rendered geometry.
    assert!(frame.height_span_m >= 0.190, "real height span {:.4} m", frame.height_span_m);
    assert!(frame.structural_relief_span_mm >= 200);
    assert!(frame.zone_counts[SurfaceZone::Carriageway.as_u8() as usize] > 0);
    assert!(frame.zone_counts[SurfaceZone::Gutter.as_u8() as usize] > 0);
    assert!(frame.zone_counts[SurfaceZone::Curb.as_u8() as usize] > 0);
    assert!(frame.zone_counts[SurfaceZone::Sidewalk.as_u8() as usize] > 0);
    assert!(frame.zone_counts[SurfaceZone::Greenbelt.as_u8() as usize] > 0);
    assert!(frame.zone_counts[SurfaceZone::Frontage.as_u8() as usize] > 0);

    assert!(!frame.collision_slabs.is_empty());
    assert_eq!(
        frame.collision_boxes.len(),
        frame.collision_slabs.len() * COLLISION_BOX_FLOATS
    );
    assert!(frame.collision_report.cosmetic_isolated_from_collision);
    assert!(frame.collision_report.all_curb_steps_walkable);
    assert!((MIN_CURB_STEP_UP_MM..=MAX_CURB_STEP_UP_MM).contains(&frame.collision_report.max_curb_step_up_mm));
    assert!(
        frame
            .collision_slabs
            .iter()
            .any(|s| s.mode == StreetSupportMode::CurbStepUp
                && (s.hi_q.to_meters() as f32 - base_y_m) >= 0.100),
        "collision slabs must contain real >= 100 mm CurbStepUp slabs"
    );
    assert!(
        frame
            .collision_slabs
            .iter()
            .any(|s| s.mode == StreetSupportMode::GutterChannel
                && (s.hi_q.to_meters() as f32 - base_y_m) <= -0.050),
        "collision slabs must contain real <= -50 mm GutterChannel slabs"
    );
    assert!(
        frame
            .collision_slabs
            .iter()
            .any(|s| s.mode == StreetSupportMode::GutterGrateBridge
                && (s.hi_q.to_meters() as f32 - base_y_m).abs() < 0.001),
        "collision slabs must contain flush walkable GutterGrateBridge slabs"
    );
}

#[test]
fn post_and_rural_wheel_ruts_and_stepped_shoulders_preserve_real_depth() {
    let base_y_m = 6.0_f32;
    let base_y_q = Q(12_000);

    for grade in [RoadGrade::Post, RoadGrade::Rural] {
        let profile = StreetCrossSectionProfile::for_grade(grade);
        let road = DetailedRoad::with_profile(
            &straight_section("post_highway", profile.carriageway_half_width_m * 2.0, 40.0, f64::from(base_y_m)),
            profile,
            240,
        )
        .unwrap();
        let surface_field = SurfaceField {
            seed: 13,
            roads: std::slice::from_ref(&road),
            ..Default::default()
        };
        let road_field = RoadSurfaceField {
            seed: 13,
            layer: 0,
            moisture: 220,
            roads: std::slice::from_ref(&road),
            special_zones: &[],
        };

        let patch = SurfacePatch::generate([0, 0], &surface_field, |_| {
            Ok(SurfaceBase {
                y_q: base_y_q,
                material: Mat::GRASS_MEADOW,
                moisture: 220,
                masks: SurfaceMasks::default(),
            })
        })
        .unwrap();
        let frame = render_surface_patch(
            &patch,
            Some(&road_field),
            13,
            high_near_budget(),
            1 << grade.as_u8(),
        );

        assert_eq!(frame.stride, 1, "{grade:?} must render at 50 mm grid");
        assert!(frame.mesh.indices.len() / 3 <= 18_000);
        verify_surface_mesh_abi(
            frame.mesh.positions.len(),
            &frame.mesh.indices,
            &frame.mesh.colors,
            &frame.mesh.custom0,
            &frame.mesh.custom1,
            &frame.mesh.custom2,
            &frame.mesh.uv2,
        )
        .expect("rural/post road ABI valid");

        let rut_d = 0.70_f32.min((profile.carriageway_half_width_m * 0.53) as f32);
        let mut crown_max = f32::NEG_INFINITY;
        let mut rut_min = f32::INFINITY;
        let mut shoulder_max = f32::NEG_INFINITY;
        let mut observed_kits = BTreeSet::new();
        let mut observed_blends = Vec::new();

        for (i, pos) in frame.mesh.positions.iter().enumerate() {
            if frame.mesh.normals[i][1] < 0.5 {
                continue;
            }
            let c2 = unpack_custom2([
                frame.mesh.custom2[i * 4],
                frame.mesh.custom2[i * 4 + 1],
                frame.mesh.custom2[i * 4 + 2],
                frame.mesh.custom2[i * 4 + 3],
            ]);
            let (kp, ks) = unpack_uv2(frame.mesh.uv2[i]);
            observed_kits.insert(kp);
            observed_kits.insert(ks);
            observed_blends.push(frame.mesh.colors[i][3]);

            if c2.zone == SurfaceZone::Carriageway {
                assert_eq!(c2.grade, Some(grade));
                if c2.road_d_m.abs() <= 0.15 {
                    crown_max = crown_max.max(pos[1]);
                }
                if (c2.road_d_m.abs() - rut_d).abs() <= 0.12 {
                    rut_min = rut_min.min(pos[1]);
                }
            } else if c2.zone == SurfaceZone::Shoulder {
                shoulder_max = shoulder_max.max(pos[1]);
            }
        }

        let measured_rut_drop_m = crown_max - rut_min;
        assert!(
            measured_rut_drop_m >= 0.045,
            "{grade:?} rendered wheel rut drop ({measured_rut_drop_m:.4} m = crown {crown_max:.4} - rut {rut_min:.4}) must preserve real 25-75 mm rut depth, NOT 1-14 mm squash!"
        );
        let shoulder_rise_m = shoulder_max - base_y_m;
        assert!(
            shoulder_rise_m >= 0.050,
            "{grade:?} shoulder rise ({shoulder_rise_m:.4} m) must preserve real 50-150 mm banked shoulder"
        );
        assert!(
            observed_kits.contains(&surface_kits::KIT_RUTTED_EARTH_TRACK)
                || observed_kits.contains(&surface_kits::KIT_COBBLE_POST_ROAD),
            "{grade:?} must emit deterministic surface_kits IDs in UV2 (got {observed_kits:?})"
        );
        let min_blend = observed_blends.iter().copied().fold(f32::INFINITY, f32::min);
        let max_blend = observed_blends
            .iter()
            .copied()
            .fold(f32::NEG_INFINITY, f32::max);
        assert!(
            max_blend > min_blend + 0.05,
            "{grade:?} COLOR.a secondary blend must vary cleanly (min={min_blend:.3}, max={max_blend:.3})"
        );
    }
}

#[test]
fn custom2_uv2_color_packers_curved_sd_continuity_and_zone_seam_vertex_splitting() {
    // 1. Unit roundtrip of packers & long-road segment origin rebasing.
    let c2_road = pack_custom2(12.375, -1.625, SurfaceZone::Curb, Some(RoadGrade::Commercial));
    let d2_road = unpack_custom2(c2_road);
    assert_eq!(d2_road.road_s_m, 12.375);
    assert_eq!(d2_road.road_d_m, -1.625);
    assert_eq!(d2_road.zone, SurfaceZone::Curb);
    assert_eq!(d2_road.grade, Some(RoadGrade::Commercial));

    let c2_nat = pack_custom2(0.0, 0.0, SurfaceZone::Natural, None);
    assert_eq!(c2_nat[3], f32::from(NO_ROAD_GRADE_ID));
    assert_eq!(unpack_custom2(c2_nat).grade, None);

    let uv = pack_uv2(
        surface_kits::KIT_CURB_DRESSED_STONE,
        surface_kits::KIT_SIDEWALK_FLAGSTONE,
    );
    assert_eq!(
        unpack_uv2(uv),
        (
            surface_kits::KIT_CURB_DRESSED_STONE,
            surface_kits::KIT_SIDEWALK_FLAGSTONE
        )
    );

    let col = pack_vertex_color([0.6, 0.55, 0.5], 128);
    assert!((col[3] - blend_u8_to_f32(128)).abs() < 1e-6);

    assert_eq!(road_s_segment_origin_m(250.0), 0.0);
    assert_eq!(
        road_s_segment_origin_m(ROAD_S_SEGMENT_PERIOD_M * 4.0 + 37.5),
        ROAD_S_SEGMENT_PERIOD_M * 4.0
    );
    assert!(
        (rebase_road_s_m(
            ROAD_S_SEGMENT_PERIOD_M * 4.0 + 37.5,
            road_s_segment_origin_m(ROAD_S_SEGMENT_PERIOD_M * 4.0 + 37.5)
        ) - 37.5)
            .abs()
            < 1e-5
    );

    // 2. Curved quarter-circle Commercial street + civic Plaza special zone on tile [0, 0].
    let steps = 10usize;
    let radius = 14.0_f64;
    let mut centerline = Vec::with_capacity(steps + 1);
    for i in 0..=steps {
        let theta = (i as f64 / steps as f64) * std::f64::consts::FRAC_PI_2;
        let x = -2.0 + radius * theta.sin();
        let z = radius * (1.0 - theta.cos());
        centerline.push(RoadPointQ::from_meters(x, 12.0, z).unwrap());
    }
    let section = RoadSection::new_surface(
        "curved_market_way",
        centerline,
        meters_to_q(5.2).unwrap(),
        RoadTransitionProfile::GrassSlope,
    );
    let curved = DetailedRoad::new(&section, RoadGrade::Commercial, 190).unwrap();
    let plaza = SpecialSurfaceZone::plaza("corner_plaza", [1.5, 6.5], [1.0, 0.0], [1.2, 1.2], Q(24_000));

    let surface_field = SurfaceField {
        seed: 99,
        roads: std::slice::from_ref(&curved),
        ..Default::default()
    };
    let road_field = RoadSurfaceField {
        seed: 99,
        layer: 0,
        moisture: 140,
        roads: std::slice::from_ref(&curved),
        special_zones: std::slice::from_ref(&plaza),
    };
    let patch =
        SurfacePatch::generate([0, 0], &surface_field, |_| Ok(flat_base(Q(24_000), Mat::GRASS_MEADOW)))
            .unwrap();
    let frame = render_surface_patch(
        &patch,
        Some(&road_field),
        99,
        high_near_budget(),
        1 << RoadGrade::Commercial.as_u8(),
    );

    verify_surface_mesh_abi(
        frame.mesh.positions.len(),
        &frame.mesh.indices,
        &frame.mesh.colors,
        &frame.mesh.custom0,
        &frame.mesh.custom1,
        &frame.mesh.custom2,
        &frame.mesh.uv2,
    )
    .expect("curved road + plaza mesh must satisfy M1-05 v2 ABI");

    // Verify continuous (s_m, d_m) variation within curved carriageway quads (NOT flat per quad!)
    // and strict vertex splitting across zone boundaries!
    let mut continuous_quads = 0usize;
    let mut pos_to_zones: BTreeMap<(i32, i32), BTreeSet<(SurfaceZone, usize)>> = BTreeMap::new();
    let mut saw_plaza = false;

    for (q_idx, tri_pair) in frame.mesh.indices.chunks_exact(6).enumerate() {
        let verts = [
            tri_pair[0] as usize,
            tri_pair[1] as usize,
            tri_pair[2] as usize,
            tri_pair[5] as usize,
        ];
        if frame.mesh.normals[verts[0]][1] < 0.5 {
            continue;
        }
        let d0 = unpack_custom2([
            frame.mesh.custom2[verts[0] * 4],
            frame.mesh.custom2[verts[0] * 4 + 1],
            frame.mesh.custom2[verts[0] * 4 + 2],
            frame.mesh.custom2[verts[0] * 4 + 3],
        ]);
        if d0.zone == SurfaceZone::Plaza {
            saw_plaza = true;
        }
        let mut s_min = f32::INFINITY;
        let mut s_max = f32::NEG_INFINITY;
        let mut d_min = f32::INFINITY;
        let mut d_max = f32::NEG_INFINITY;
        for &v in &verts {
            let dec = unpack_custom2([
                frame.mesh.custom2[v * 4],
                frame.mesh.custom2[v * 4 + 1],
                frame.mesh.custom2[v * 4 + 2],
                frame.mesh.custom2[v * 4 + 3],
            ]);
            assert_eq!(dec.zone, d0.zone, "quad {q_idx} must never mix zones");
            assert_eq!(dec.grade, d0.grade, "quad {q_idx} must never mix grades");
            s_min = s_min.min(dec.road_s_m);
            s_max = s_max.max(dec.road_s_m);
            d_min = d_min.min(dec.road_d_m);
            d_max = d_max.max(dec.road_d_m);
            let p = frame.mesh.positions[v];
            let qx = (p[0] * 20.0).round() as i32;
            let qz = (p[2] * 20.0).round() as i32;
            pos_to_zones.entry((qx, qz)).or_default().insert((dec.zone, v));

            // Paved / hardscape zones must maintain zero grass weight in preserved CUSTOM1[0].
            if dec.zone.is_hardscape() {
                assert_eq!(
                    frame.mesh.custom1[v * 4],
                    0.0,
                    "hardscape zone {:?} must keep CUSTOM1.x grassWeight == 0.0",
                    dec.zone
                );
            }
            let c1_sum = frame.mesh.custom1[v * 4]
                + frame.mesh.custom1[v * 4 + 1]
                + frame.mesh.custom1[v * 4 + 2]
                + frame.mesh.custom1[v * 4 + 3];
            assert!((c1_sum - 1.0).abs() < 1e-4, "CUSTOM1 weights must remain normalized");
        }
        if d0.zone == SurfaceZone::Carriageway && (s_max - s_min) > 0.02 && (d_max - d_min) > 0.02 {
            continuous_quads += 1;
        }
    }

    assert!(saw_plaza, "SpecialSurfaceZone::Plaza must appear in CUSTOM2.z");
    assert!(
        continuous_quads > 10,
        "curved carriageway quads must interpolate continuous (s_m, d_m) across corners (got {continuous_quads})"
    );

    // At every seam position touched by >= 2 distinct zones, verify distinct vertex indices!
    let mut seam_positions = 0usize;
    for ((qx, qz), entries) in &pos_to_zones {
        let zones: BTreeSet<SurfaceZone> = entries.iter().map(|(z, _)| *z).collect();
        if zones.len() >= 2 {
            seam_positions += 1;
            let mut idx_to_zone: BTreeMap<usize, SurfaceZone> = BTreeMap::new();
            for &(zone, v_idx) in entries {
                if let Some(&prev_zone) = idx_to_zone.get(&v_idx) {
                    assert_eq!(
                        prev_zone, zone,
                        "vertex {v_idx} at seam ({qx}, {qz}) shared across {prev_zone:?} and {zone:?}!"
                    );
                }
                idx_to_zone.insert(v_idx, zone);
            }
        }
    }
    assert!(
        seam_positions > 20,
        "expected many split zone-boundary seam vertices (got {seam_positions})"
    );
}

#[test]
fn high_tier_nine_tile_window_stays_within_56000_triangle_cap() {
    let base_y_q = Q(20_000);
    let ceremonial = DetailedRoad::with_profile(
        &RoadSection::new_surface(
            "ns_avenue",
            vec![
                RoadPointQ::from_meters(-20.0, 10.0, 2.0).unwrap(),
                RoadPointQ::from_meters(30.0, 10.0, 2.0).unwrap(),
            ],
            meters_to_q(6.5).unwrap(),
            RoadTransitionProfile::GrassSlope,
        ),
        StreetCrossSectionProfile::for_grade(RoadGrade::Ceremonial),
        200,
    )
    .unwrap();
    let commercial = DetailedRoad::with_profile(
        &RoadSection::new_surface(
            "ew_market",
            vec![
                RoadPointQ::from_meters(4.0, 10.0, -20.0).unwrap(),
                RoadPointQ::from_meters(4.0, 10.0, 30.0).unwrap(),
            ],
            meters_to_q(5.2).unwrap(),
            RoadTransitionProfile::GrassSlope,
        ),
        StreetCrossSectionProfile::for_grade(RoadGrade::Commercial),
        210,
    )
    .unwrap();
    let roads = [ceremonial, commercial];
    let surface_field = SurfaceField {
        seed: 314159,
        roads: &roads,
        ..Default::default()
    };
    let road_field = RoadSurfaceField {
        seed: 314159,
        layer: 0,
        moisture: 180,
        roads: &roads,
        special_zones: &[],
    };

    let mut total_triangles = 0usize;
    let mut observed_real_curb = false;

    for dz in -1_i64..=1 {
        for dx in -1_i64..=1 {
            let is_center = dx == 0 && dz == 0;
            let budget = if is_center {
                high_near_budget()
            } else {
                high_outer_budget()
            };
            let patch = SurfacePatch::generate([dx, dz], &surface_field, |_| {
                Ok(flat_base(base_y_q, Mat::GRASS_MEADOW))
            })
            .unwrap();
            let frame = render_surface_patch(
                &patch,
                Some(&road_field),
                314159,
                budget,
                (1 << RoadGrade::Ceremonial.as_u8()) | (1 << RoadGrade::Commercial.as_u8()),
            );

            let tris = frame.mesh.indices.len() / 3;
            assert!(tris > 0, "tile ({dx}, {dz}) must produce non-empty geometry");
            assert!(
                tris <= budget.triangles,
                "tile ({dx}, {dz}) tris {tris} exceeded budget {}",
                budget.triangles
            );
            if is_center {
                assert_eq!(frame.stride, 1, "center focus tile must retain 50 mm grid");
            }
            if frame.collision_report.max_curb_step_up_mm >= MIN_CURB_STEP_UP_MM {
                observed_real_curb = true;
            }
            verify_surface_mesh_abi(
                frame.mesh.positions.len(),
                &frame.mesh.indices,
                &frame.mesh.colors,
                &frame.mesh.custom0,
                &frame.mesh.custom1,
                &frame.mesh.custom2,
                &frame.mesh.uv2,
            )
            .unwrap_or_else(|e| panic!("tile ({dx}, {dz}) ABI check failed: {e}"));
            total_triangles += tris;
        }
    }

    assert!(observed_real_curb, "9-tile urban window must include real >= 100 mm curbs");
    assert!(
        total_triangles <= 56_000,
        "High-tier 9-tile triangle total {total_triangles} exceeded 56,000 cap"
    );
}
