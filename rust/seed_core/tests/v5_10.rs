//! Wave 5 Package V5-10 verification suite:
//! Commercial Street, Post Road & Natural Shoulder Ownership.
//!
//! Proves all V5-10 hard acceptance criteria:
//! 1. `pitch_mm = 50` and `stride = 1` preserved on both Commercial (`road_5cm`) and Post (`post_road`) bands.
//! 2. Explicit surface ownership across carriageway, gutter, curb, sidewalk, frontage, stairs,
//!    plaza, greenbelt, shoulder, and natural terrain (`unowned_cells == 0`,
//!    `unintended_base_exposure_cells == 0`) + base-slab triangle clipping (`covered_exposed_count == 0`).
//! 3. Commercial street cross-section continuity (Layer 7 carriageway -> Layer 10/11 gutter & flush grate
//!    -> Layer 12 curb 100-150 mm -> Layer 13 sidewalk -> Layer 14 frontage apron) and flush Layer 17
//!    intersection hubs with zero curbs slicing across carriageways.
//! 4. Cause-driven organic Post Road (centerline distance, terrain slope, cross-drainage direction,
//!    soil moisture, wheel ruts -25..-75 mm, clustered & partially embedded shoulder pebbles with
//!    Clark-Evans R < 0.80, encroaching grass verge, smooth blend into wilderness meadow).
//! 5. Cross-chunk height seam error <= 5 mm across both rendered patches and Jolt collision patches.
//! 6. Decorative micro-relief |cosmetic_delta_mm| <= 12 mm while real curb height stays 100-150 mm,
//!    walkable collision & cosmetic isolation hold, and all 0..23 kit indices align 100% with V5-02.

use std::path::Path;

use seed_core::relief::columns::{RoadPointQ, RoadSection, RoadTransitionProfile};
use seed_core::relief::micro_surface::{PATCH_SIDE, SurfaceBase, SurfaceField, SurfaceMasks, SurfacePatch};
use seed_core::relief::road_detail::{DetailedRoad, RoadGrade, RoadSlopeContext};
use seed_core::relief::street_collision::{
    build_street_collision_patch_with_overrides, verify_adjacent_collision_seam,
};
use seed_core::relief::street_section::{
    RoadSurfaceField, SpecialSurfaceZone, SurfaceOwnerKind, SurfaceZone, sample_road_surface,
    sample_road_surface_with_env, surface_kits,
};
use seed_core::relief::surface_layout::verify_surface_mesh_abi;
use seed_core::relief::surface_patch_render::{
    BaseSlabTriangle, INSTANCE_FLOATS, PatchBudget, PatchSeamAxis, clip_base_slab_triangles,
    measure_cross_patch_seam_error_mm, render_surface_patch,
};
use seed_core::relief::{PointQ, Q, ReliefMaterialId as Mat, StreetKind, meters_to_q};

fn make_road(
    id: &str,
    pts: &[(f64, f64, f64)],
    width_m: f64,
    grade: RoadGrade,
    traffic: u8,
    kind: StreetKind,
) -> DetailedRoad {
    let centerline = pts
        .iter()
        .map(|&(x, y, z)| RoadPointQ::from_meters(x, y, z).unwrap())
        .collect();
    let mut section = RoadSection::new_surface(
        id,
        centerline,
        meters_to_q(width_m).unwrap(),
        RoadTransitionProfile::GrassSlope,
    );
    section.kind = kind;
    DetailedRoad::new(&section, grade, traffic).unwrap()
}

fn close_up_budget() -> PatchBudget {
    PatchBudget {
        stride: 1,
        triangles: 24_000,
        grass: 192,
        gravel: 128,
        decal: true,
    }
}

fn clark_evans_r(points: &[[f32; 2]], area_m2: f32) -> f32 {
    if points.len() < 3 || area_m2 <= 0.0 {
        return 1.0;
    }
    let mut nn_sum = 0.0_f32;
    for (i, a) in points.iter().enumerate() {
        let mut best_sq = f32::INFINITY;
        for (j, b) in points.iter().enumerate() {
            if i == j {
                continue;
            }
            let dsq = (a[0] - b[0]).powi(2) + (a[1] - b[1]).powi(2);
            if dsq < best_sq {
                best_sq = dsq;
            }
        }
        nn_sum += best_sq.sqrt();
    }
    let mean_nn = nn_sum / points.len() as f32;
    let density = points.len() as f32 / area_m2;
    let expected_random = 0.5 / density.sqrt();
    mean_nn / expected_random
}

#[test]
fn v5_10_commercial_street_cross_section_continuity_and_ownership() {
    // 7.0 m commercial carriageway centered along z = 0.0 so tile [0, 0] (`z in [0, 8]`)
    // captures the full half cross-section: carriageway -> gutter & grate -> curb -> sidewalk -> frontage.
    let road = make_road(
        "v5_10_commercial_main",
        &[(-12.0, 12.0, 0.0), (24.0, 12.0, 0.0)],
        7.0,
        RoadGrade::Commercial,
        224,
        StreetKind::NormalStreet,
    );
    let roads = [road];
    let field = SurfaceField {
        seed: 4201,
        roads: &roads,
        ..Default::default()
    };
    let patch = SurfacePatch::generate([0, 0], &field, |_| {
        Ok(SurfaceBase {
            y_q: Q(24_000), // 12.0 m
            // Intentionally feed dark-green meadow beneath the street to prove zero bleed-through!
            material: Mat::GRASS_MEADOW,
            moisture: 180,
            masks: SurfaceMasks::default(),
        })
    })
    .unwrap();
    let road_field = RoadSurfaceField {
        seed: 4201,
        layer: 0,
        moisture: 180,
        roads: &roads,
        special_zones: &[],
    };
    let frame = render_surface_patch(
        &patch,
        Some(&road_field),
        4201,
        close_up_budget(),
        1 << RoadGrade::Commercial as u8,
    );

    assert_eq!(frame.pitch_mm, 50, "road_5cm must preserve 50 mm pitch");
    assert_eq!(frame.stride, 1, "road_5cm close-up band must preserve stride = 1");
    assert_eq!(frame.ownership_report.total_cells, (PATCH_SIDE * PATCH_SIDE) as usize);
    assert_eq!(frame.ownership_report.owned_cells, frame.ownership_report.total_cells);
    assert_eq!(frame.ownership_report.unowned_cells, 0, "unowned surface area must be 0");
    assert_eq!(
        frame.ownership_report.unintended_base_exposure_cells, 0,
        "unintended dark-green base exposure must be 0 on commercial street"
    );
    assert!(
        frame.ownership_report.max_cosmetic_delta_mm <= 12,
        "cosmetic micro-relief must stay <= 12 mm (got {})",
        frame.ownership_report.max_cosmetic_delta_mm
    );
    assert!(
        frame.gravel.is_empty(),
        "commercial street must emit ZERO loose gravel cubes (got {})",
        frame.gravel.len() / INSTANCE_FLOATS
    );

    // Verify all commercial cross-section bands exist cleanly in zone_counts.
    assert!(frame.zone_counts[SurfaceZone::Carriageway.as_u8() as usize] > 0);
    assert!(frame.zone_counts[SurfaceZone::Gutter.as_u8() as usize] > 0);
    assert!(frame.zone_counts[SurfaceZone::Curb.as_u8() as usize] > 0);
    assert!(frame.zone_counts[SurfaceZone::Sidewalk.as_u8() as usize] > 0);
    assert!(frame.zone_counts[SurfaceZone::Frontage.as_u8() as usize] > 0);

    // Verify cross-section profile continuity & physical elevations directly via sample_road_surface:
    // d = 0.0 (carriageway crown), d = 3.65 (gutter channel), d = 3.88 (curb), d = 4.50 (sidewalk), d = 5.50 (frontage)
    let p_cw = sample_road_surface(&road_field, PointQ::from_meters(4.0, 0.25).unwrap()).unwrap();
    assert_eq!(p_cw.zone, SurfaceZone::Carriageway);
    assert_eq!(p_cw.kit_primary, surface_kits::KIT_COBBLE_COMMERCIAL);
    assert!(p_cw.cosmetic_delta_mm.abs() <= 12);

    // Gutter trough (-50..-100 mm) and periodic flush iron grate (Layer 11) along s
    // (skipping periodic pedestrian crossing ramps where the gutter intentionally bridges flush).
    let mut saw_channel_stone = false;
    let mut saw_iron_grate = false;
    for s_step in 0..160 {
        let s_m = 0.5 + s_step as f64 * 0.1;
        let g = sample_road_surface(&road_field, PointQ::from_meters(s_m, 3.65).unwrap()).unwrap();
        if g.zone == SurfaceZone::Crossing {
            continue;
        }
        assert_eq!(g.zone, SurfaceZone::Gutter);
        assert!(
            (-100..=-50).contains(&g.structural_delta_mm),
            "gutter structural depth must stay in -50..-100 mm, got {}",
            g.structural_delta_mm
        );
        if g.kit_primary == surface_kits::KIT_GUTTER_CHANNEL_STONE {
            saw_channel_stone = true;
        }
        if g.kit_primary == surface_kits::KIT_GUTTER_IRON_GRATE {
            saw_iron_grate = true;
        }
    }
    assert!(saw_channel_stone, "gutter must include stone channel Layer 10");
    assert!(saw_iron_grate, "gutter must include flush iron storm grate Layer 11");

    let p_curb = sample_road_surface(&road_field, PointQ::from_meters(4.0, 3.88).unwrap()).unwrap();
    assert_eq!(p_curb.zone, SurfaceZone::Curb);
    assert_eq!(p_curb.kit_primary, surface_kits::KIT_CURB_DRESSED_STONE);
    assert!(
        (100..=150).contains(&p_curb.structural_delta_mm),
        "curb height must stay in 100..=150 mm, got {}",
        p_curb.structural_delta_mm
    );
    assert!(p_curb.cosmetic_delta_mm.abs() <= 12);

    let profile = roads[0].profile();
    let sw_mid = 0.5 * (profile.curb_end_m() + profile.sidewalk_end_m());
    let p_sw = sample_road_surface(&road_field, PointQ::from_meters(4.0, sw_mid).unwrap()).unwrap();
    assert_eq!(p_sw.zone, SurfaceZone::Sidewalk);
    assert_eq!(p_sw.kit_primary, surface_kits::KIT_SIDEWALK_FLAGSTONE);
    assert!((100..=150).contains(&p_sw.structural_delta_mm));

    // Sidewalk -> frontage apron seam must be flush (<= 10 mm step) and blend strongest at seam
    let fr_start = profile.greenbelt_end_m();
    let fr_end = profile.frontage_end_m();
    let p_fr_seam =
        sample_road_surface(&road_field, PointQ::from_meters(4.0, fr_start + 0.08).unwrap())
            .unwrap();
    let p_fr_outer =
        sample_road_surface(&road_field, PointQ::from_meters(4.0, fr_end - 0.10).unwrap()).unwrap();
    assert_eq!(p_fr_seam.zone, SurfaceZone::Frontage);
    assert_eq!(p_fr_seam.kit_primary, surface_kits::KIT_FRONTAGE_APRON_TILE);
    assert_eq!(p_fr_seam.kit_secondary, surface_kits::KIT_SIDEWALK_FLAGSTONE);
    assert!(
        p_fr_seam.blend > p_fr_outer.blend,
        "frontage apron must blend strongest at sidewalk seam ({} > {})",
        p_fr_seam.blend,
        p_fr_outer.blend
    );
    assert!(
        (p_fr_seam.structural_delta_mm - p_sw.structural_delta_mm).abs() <= 10,
        "sidewalk-to-frontage seam must stay smooth"
    );

    // Every emitted vertex in urban hardscape must have valid 0..23 kit ID and ZERO Layer 0 meadow
    verify_surface_mesh_abi(
        frame.mesh.positions.len(),
        &frame.mesh.indices,
        &frame.mesh.colors,
        &frame.mesh.custom0,
        &frame.mesh.custom1,
        &frame.mesh.custom2,
        &frame.mesh.uv2,
    )
    .expect("commercial mesh v2 ABI valid");
    for (c2, uv2) in frame.mesh.custom2.chunks_exact(4).zip(&frame.mesh.uv2) {
        let zone_u8 = c2[2].round() as u8;
        let kit_p = uv2[0].round() as u16;
        let kit_s = uv2[1].round() as u16;
        assert!(kit_p < surface_kits::KIT_COUNT);
        assert!(kit_s < surface_kits::KIT_COUNT);
        if matches!(zone_u8, 1 | 2 | 3 | 4 | 7 | 8 | 12) {
            assert_ne!(
                kit_p,
                surface_kits::KIT_NATURAL_MEADOW,
                "urban hardscape zone {} must never render Layer 0 natural meadow",
                zone_u8
            );
        }
    }

    // Authoritative collision contract checks
    assert!(frame.collision_report.all_curb_steps_walkable);
    assert!(frame.collision_report.all_paved_no_grass);
    assert!(frame.collision_report.cosmetic_isolated_from_collision);
    assert!((100..=150).contains(&frame.collision_report.max_curb_step_up_mm));
}

#[test]
fn v5_10_commercial_intersection_ownership_and_base_slab_clipping() {
    // Two intersecting urban streets at (4, 4) inside tile [0, 0] + civic plaza + protected stairs band.
    let ew_main = make_road(
        "ew_ceremonial_axis",
        &[(-12.0, 12.0, 4.0), (20.0, 12.0, 4.0)],
        6.0,
        RoadGrade::Ceremonial,
        220,
        StreetKind::MainAxis,
    );
    let ns_comm = make_road(
        "ns_commercial_lane",
        &[(4.0, 12.0, -12.0), (4.0, 12.0, 20.0)],
        5.5,
        RoadGrade::Commercial,
        220,
        StreetKind::NormalStreet,
    );
    let roads = [ew_main, ns_comm];
    let plaza = SpecialSurfaceZone::plaza(
        "market_corner_plaza",
        [0.8, 0.8],
        [1.0, 0.0],
        [0.7, 0.7],
        Q(24_000),
    );
    let special_zones = [plaza];

    let field = SurfaceField {
        seed: 4202,
        roads: &roads,
        ..Default::default()
    };
    let patch = SurfacePatch::generate([0, 0], &field, |p| {
        let [x, z] = p.to_meters();
        Ok(SurfaceBase {
            y_q: Q(24_000),
            material: Mat::GRASS_MEADOW,
            moisture: 170,
            masks: SurfaceMasks {
                stairs: x >= 7.4 && z >= 7.4,
                ..Default::default()
            },
        })
    })
    .unwrap();
    let road_field = RoadSurfaceField {
        seed: 4202,
        layer: 0,
        moisture: 170,
        roads: &roads,
        special_zones: &special_zones,
    };

    let frame = render_surface_patch(
        &patch,
        Some(&road_field),
        4202,
        close_up_budget(),
        (1 << RoadGrade::Ceremonial as u8) | (1 << RoadGrade::Commercial as u8),
    );

    assert_eq!(frame.ownership_report.unowned_cells, 0);
    assert_eq!(frame.ownership_report.unintended_base_exposure_cells, 0);
    assert!(
        frame.ownership_report.junction_hub_cells > 200,
        "intersecting urban streets must form a flush Crossing junction hub (got {} cells)",
        frame.ownership_report.junction_hub_cells
    );
    assert!(
        frame.ownership_report.owner_kind_counts[SurfaceOwnerKind::UrbanRoadCorridor.as_u8() as usize] > 0
    );
    assert!(
        frame.ownership_report.owner_kind_counts[SurfaceOwnerKind::CivicPlaza.as_u8() as usize] > 0
    );
    assert!(
        frame.ownership_report.owner_kind_counts[SurfaceOwnerKind::ProtectedStructure.as_u8() as usize] > 0
    );

    // Check that where NS commercial carriageway crosses EW ceremonial sidewalk/curb (x=4.0, z=-0.5),
    // the active NS carriageway beats EW's raised curb/sidewalk -> NO curb wall slicing the road!
    let cross_sidewalk_pt = PointQ::from_meters(4.0, -0.5).unwrap();
    let sample_at_throat = sample_road_surface(&road_field, cross_sidewalk_pt).unwrap();
    assert!(
        matches!(
            sample_at_throat.zone,
            SurfaceZone::Carriageway | SurfaceZone::Crossing
        ),
        "active intersecting carriageway must beat perpendicular street's curb/sidewalk (got {:?})",
        sample_at_throat.zone
    );
    assert!(
        sample_at_throat.structural_delta_mm < 90,
        "carriageway throat must stay flush, not raised to curb height ({} mm)",
        sample_at_throat.structural_delta_mm
    );

    // Center of intersection (4.0, 4.0) must be a flush Crossing hub with Layer 17 sett paving
    let hub = sample_road_surface(&road_field, PointQ::from_meters(4.0, 4.0).unwrap()).unwrap();
    assert_eq!(hub.zone, SurfaceZone::Crossing);
    assert_eq!(hub.kit_primary, surface_kits::KIT_CROSSING_SETT);

    // Verify coarse base-slab clipping against the owner mask:
    // Create a grid of coarse 1 m x 1 m base terrain triangles at y = 12.0 m covering [0..8, 0..8],
    // plus an elevated bridge overpass triangle at y = 16.5 m and a vertical retaining face.
    let mut base_tris = Vec::new();
    for iz in 0..8 {
        for ix in 0..8 {
            let x0 = ix as f32;
            let z0 = iz as f32;
            let y = 12.0_f32;
            base_tris.push(BaseSlabTriangle {
                positions: [[x0, y, z0], [x0 + 1.0, y, z0], [x0 + 1.0, y, z0 + 1.0]],
                normal: [0.0, 1.0, 0.0],
            });
            base_tris.push(BaseSlabTriangle {
                positions: [[x0, y, z0], [x0 + 1.0, y, z0 + 1.0], [x0, y, z0 + 1.0]],
                normal: [0.0, 1.0, 0.0],
            });
        }
    }
    // Overpass deck 4.5 m above street -> MUST be preserved!
    let overpass_tri = BaseSlabTriangle {
        positions: [[3.0, 16.5, 3.0], [5.0, 16.5, 3.0], [4.0, 16.5, 5.0]],
        normal: [0.0, 1.0, 0.0],
    };
    // Vertical cliff wall -> MUST be preserved!
    let cliff_tri = BaseSlabTriangle {
        positions: [[2.0, 11.0, 2.0], [3.0, 11.0, 2.0], [2.5, 12.5, 2.0]],
        normal: [0.0, 0.0, 1.0],
    };
    base_tris.push(overpass_tri);
    base_tris.push(cliff_tri);

    let clip_res = clip_base_slab_triangles(
        patch.origin_mm,
        &frame.base_slab_clip_mask,
        &frame.resolved_render_heights_m,
        &base_tris,
    );
    assert!(
        clip_res.clipped_count >= 120,
        "covered ground base terrain triangles must be clipped (got {})",
        clip_res.clipped_count
    );
    assert_eq!(
        clip_res.covered_exposed_count, 0,
        "zero covered base terrain triangles may survive clipping"
    );
    assert!(
        clip_res.kept_triangles.contains(&overpass_tri),
        "elevated multi-span overpass outside vertical band must be preserved"
    );
    assert!(
        clip_res.kept_triangles.contains(&cliff_tri),
        "vertical retaining/cliff wall must be preserved"
    );
}

#[test]
fn v5_10_organic_post_road_slope_moisture_drainage_and_clustered_pebbles() {
    // 4.0 m Post road running along z = 4.0 across tile [0, 0] (`x in [0, 8], z in [0, 8]`)
    // on gently cross-sloped meadow terrain (`dh/dz = -0.09` -> terrain rises toward -z / drains toward +z!).
    let post = make_road(
        "post_road_west",
        &[(-12.0, 32.0, 4.0), (24.0, 32.0, 4.0)],
        4.0,
        RoadGrade::Post,
        202,
        StreetKind::NormalStreet,
    );
    let roads = [post.clone()];
    let field = SurfaceField {
        seed: 4203,
        roads: &roads,
        ..Default::default()
    };
    let patch = SurfacePatch::generate([0, 0], &field, |p| {
        let [_x, z] = p.to_meters();
        // Smooth 9% lateral cross-slope draining toward +z (+d side).
        let y_m = 32.0 - 0.09 * (z - 4.0);
        Ok(SurfaceBase {
            y_q: meters_to_q(y_m).unwrap(),
            material: Mat::GRASS_MEADOW,
            moisture: 185,
            masks: SurfaceMasks::default(),
        })
    })
    .unwrap();
    let road_field = RoadSurfaceField {
        seed: 4203,
        layer: 0,
        moisture: 185,
        roads: &roads,
        special_zones: &[],
    };
    let frame = render_surface_patch(
        &patch,
        Some(&road_field),
        4203,
        close_up_budget(),
        1 << RoadGrade::Post as u8,
    );

    assert_eq!(frame.pitch_mm, 50, "post_road must preserve 50 mm pitch");
    assert_eq!(frame.stride, 1, "post_road close-up band must preserve stride = 1");
    assert_eq!(frame.ownership_report.unowned_cells, 0);
    assert_eq!(frame.ownership_report.unintended_base_exposure_cells, 0);
    assert!(frame.ownership_report.max_cosmetic_delta_mm <= 12);

    // 1. Verify wheel ruts (-25..-75 mm relative to crown) and smooth outer grass verge transition.
    let crown_center_mm = sample_road_surface(&road_field, PointQ::from_meters(4.0, 4.0).unwrap())
        .unwrap()
        .structural_delta_mm;
    let mut min_rut_mm = i16::MAX;
    let mut saw_outer_verge_meadow = false;
    for iz in 0..80 {
        let z_m = 4.0 + iz as f64 * 0.05;
        let pt = PointQ::from_meters(4.0, z_m).unwrap();
        if let Some(s) = sample_road_surface(&road_field, pt) {
            if s.zone == SurfaceZone::Carriageway {
                min_rut_mm = min_rut_mm.min(s.structural_delta_mm);
            }
            if s.zone == SurfaceZone::Shoulder && s.kit_primary == surface_kits::KIT_NATURAL_MEADOW
            {
                saw_outer_verge_meadow = true;
            }
        }
    }
    let rut_trough_depth_mm = crown_center_mm - min_rut_mm;
    assert!(
        min_rut_mm < 0 && (25..=75).contains(&rut_trough_depth_mm),
        "post road must carve real wheel ruts in 25..=75 mm below crown (crown={} mm, min={} mm, trough={} mm)",
        crown_center_mm,
        min_rut_mm,
        rut_trough_depth_mm
    );
    assert!(
        saw_outer_verge_meadow,
        "post road outer shoulder must transition smoothly into encroaching natural grass verge (Layer 0)"
    );

    // 2. Verify cause-driven environmental response:
    //    (a) Cross-drainage direction shifts downhill vs uphill gravel wash reach.
    let ctx_downhill_pos = RoadSlopeContext {
        longitudinal_slope: 0.06,
        lateral_slope: -0.11,
        drainage_dir: 0.85, // drains toward +d
    };
    let ctx_downhill_neg = RoadSlopeContext {
        longitudinal_slope: 0.06,
        lateral_slope: 0.11,
        drainage_dir: -0.85, // drains toward -d
    };
    let mut gravel_pos_when_drain_pos = 0usize;
    let mut gravel_pos_when_drain_neg = 0usize;
    for ix in 0..80 {
        let s_m = 1.0 + ix as f64 * 0.15;
        let pt = PointQ::from_meters(s_m, 4.0 + 2.55).unwrap(); // mid-shoulder on +d side
        if let Some(a) = sample_road_surface_with_env(&road_field, pt, Some(ctx_downhill_pos)) {
            if a.kit_primary == surface_kits::KIT_GRAVEL_SHOULDER {
                gravel_pos_when_drain_pos += 1;
            }
        }
        if let Some(b) = sample_road_surface_with_env(&road_field, pt, Some(ctx_downhill_neg)) {
            if b.kit_primary == surface_kits::KIT_GRAVEL_SHOULDER {
                gravel_pos_when_drain_neg += 1;
            }
        }
    }
    assert!(
        gravel_pos_when_drain_pos > gravel_pos_when_drain_neg,
        "downhill runoff side must accumulate wider shoulder gravel wash ({} > {})",
        gravel_pos_when_drain_pos,
        gravel_pos_when_drain_neg
    );

    //    (b) Soil moisture shifts rut scour depth and outer grass verge reach.
    let dry_field = RoadSurfaceField {
        moisture: 25,
        ..road_field
    };
    let wet_field = RoadSurfaceField {
        moisture: 245,
        ..road_field
    };
    let rut_pt = PointQ::from_meters(4.0, 4.70).unwrap();
    let dry_rut = sample_road_surface(&dry_field, rut_pt).unwrap().structural_delta_mm;
    let wet_rut = sample_road_surface(&wet_field, rut_pt).unwrap().structural_delta_mm;
    assert!(
        wet_rut < dry_rut,
        "wet post road must scour deeper wheel ruts than dry post road (wet={} mm < dry={} mm)",
        wet_rut,
        dry_rut
    );

    //    (c) Longitudinal slope shifts uphill/steep cobble exposure vs flat road.
    let flat_ctx = RoadSlopeContext {
        longitudinal_slope: 0.0,
        lateral_slope: 0.0,
        drainage_dir: 0.0,
    };
    let steep_ctx = RoadSlopeContext {
        longitudinal_slope: 0.14,
        lateral_slope: 0.0,
        drainage_dir: 0.0,
    };
    let mut flat_gravel_reach = 0usize;
    let mut steep_gravel_reach = 0usize;
    for ix in 0..80 {
        let pt = PointQ::from_meters(1.0 + ix as f64 * 0.15, 4.0 + 2.60).unwrap();
        if sample_road_surface_with_env(&road_field, pt, Some(flat_ctx))
            .is_some_and(|s| s.kit_primary == surface_kits::KIT_GRAVEL_SHOULDER)
        {
            flat_gravel_reach += 1;
        }
        if sample_road_surface_with_env(&road_field, pt, Some(steep_ctx))
            .is_some_and(|s| s.kit_primary == surface_kits::KIT_GRAVEL_SHOULDER)
        {
            steep_gravel_reach += 1;
        }
    }
    assert!(
        steep_gravel_reach > flat_gravel_reach,
        "steeper longitudinal grade must widen alluvial shoulder gravel wash ({} > {})",
        steep_gravel_reach,
        flat_gravel_reach
    );

    // 3. Verify clustered, flattened, partially embedded shoulder pebbles (ZERO uniform grid cubes!)
    let pebble_count = frame.gravel.len() / INSTANCE_FLOATS;
    assert!(
        pebble_count >= 12,
        "post road shoulder must spawn clustered wash-pocket pebbles (got {})",
        pebble_count
    );
    let mut pebble_xz = Vec::with_capacity(pebble_count);
    let side = PATCH_SIDE as usize;
    for inst in frame.gravel.chunks_exact(INSTANCE_FLOATS) {
        // Columns of 3x3 basis are (m00,m10,m20), (m01,m11,m21), (m02,m12,m22).
        let sx = (inst[0] * inst[0] + inst[4] * inst[4] + inst[8] * inst[8]).sqrt();
        let sy = (inst[1] * inst[1] + inst[5] * inst[5] + inst[9] * inst[9]).sqrt();
        let sz = (inst[2] * inst[2] + inst[6] * inst[6] + inst[10] * inst[10]).sqrt();
        let aspect = sy / sx.min(sz).max(1e-5);
        assert!(
            aspect <= 0.55,
            "pebble must be flattened stone, not cube (sy/min(sx,sz) = {:.3})",
            aspect
        );

        let lx = inst[3];
        let center_y = inst[7];
        let lz = inst[11];
        pebble_xz.push([lx, lz]);

        let gx = ((lx / 0.05).floor() as usize).min(side - 1);
        let gz = ((lz / 0.05).floor() as usize).min(side - 1);
        let ground_y = frame.resolved_render_heights_m[gz * side + gx];
        assert!(ground_y.is_finite());
        let bottom_y = center_y - 0.5 * sy;
        assert!(
            bottom_y < ground_y - 0.001,
            "pebble must be partially embedded below ground (bottom={:.4}, ground={:.4})",
            bottom_y,
            ground_y
        );
        assert!(
            center_y > ground_y && center_y < ground_y + 0.35 * sy,
            "pebble must sit grounded on shoulder (center={:.4}, ground={:.4}, sy={:.4})",
            center_y,
            ground_y,
            sy
        );
    }
    let r_index = clark_evans_r(&pebble_xz, 64.0);
    assert!(
        r_index < 0.80,
        "shoulder gravel must be spatially clustered (Clark-Evans R = {:.3} < 0.80, not uniform grid scatter)",
        r_index
    );

    // 4. Encroaching grass tufts on outer verge / meadow (zero on paved cobble)
    let grass_count = frame.grass.len() / INSTANCE_FLOATS;
    assert!(
        grass_count > 10,
        "post road verge must carry natural grass encroachment tufts (got {})",
        grass_count
    );
}

#[test]
fn v5_10_cross_chunk_height_seam_under_5mm_commercial_and_post() {
    // 1. Commercial street crossing an East-West chunk boundary ([0, 0] -> [1, 0])
    let comm = make_road(
        "comm_seam_ew",
        &[(-8.0, 12.0, 4.0), (24.0, 12.0, 4.0)],
        7.0,
        RoadGrade::Commercial,
        224,
        StreetKind::NormalStreet,
    );
    let comm_roads = [comm];
    let comm_field = SurfaceField {
        seed: 5101,
        roads: &comm_roads,
        ..Default::default()
    };
    let comm_rf = RoadSurfaceField {
        seed: 5101,
        layer: 0,
        moisture: 180,
        roads: &comm_roads,
        special_zones: &[],
    };
    let patch_w = SurfacePatch::generate([0, 0], &comm_field, |_| {
        Ok(SurfaceBase {
            y_q: Q(24_000),
            material: Mat::GRASS_MEADOW,
            moisture: 180,
            masks: SurfaceMasks::default(),
        })
    })
    .unwrap();
    let patch_e = SurfacePatch::generate([1, 0], &comm_field, |_| {
        Ok(SurfaceBase {
            y_q: Q(24_000),
            material: Mat::GRASS_MEADOW,
            moisture: 180,
            masks: SurfaceMasks::default(),
        })
    })
    .unwrap();

    // Test both matched high-res (1, 1) and cross-tier near/outer budget seam!
    let frame_w = render_surface_patch(&patch_w, Some(&comm_rf), 5101, close_up_budget(), 1 << RoadGrade::Commercial as u8);
    let frame_e = render_surface_patch(
        &patch_e,
        Some(&comm_rf),
        5101,
        PatchBudget {
            stride: 1,
            triangles: 14_000,
            grass: 120,
            gravel: 64,
            decal: false,
        },
        1 << RoadGrade::Commercial as u8,
    );
    let comm_seam_mm = measure_cross_patch_seam_error_mm(&frame_w, &frame_e, PatchSeamAxis::EastWest);
    assert!(
        comm_seam_mm <= 5.0,
        "commercial cross-chunk rendered height seam must be <= 5 mm (got {:.2} mm)",
        comm_seam_mm
    );
    let col_w = build_street_collision_patch_with_overrides(&patch_w, None, 100).unwrap();
    let col_e = build_street_collision_patch_with_overrides(&patch_e, None, 100).unwrap();
    let col_seam = verify_adjacent_collision_seam(&col_w, &col_e, true);
    assert!(
        col_seam.within_5mm_contract,
        "commercial collision cross-chunk seam must be <= 5 mm (got {} mm)",
        col_seam.max_height_seam_mm
    );

    // 2. Sloped Post road crossing a North-South chunk boundary ([0, 0] -> [0, 1])
    let post_ns = make_road(
        "post_seam_ns",
        &[(4.0, 20.0, -8.0), (4.0, 20.96, 24.0)], // 3% longitudinal grade
        4.0,
        RoadGrade::Post,
        202,
        StreetKind::NormalStreet,
    );
    let post_roads = [post_ns];
    let post_field = SurfaceField {
        seed: 5102,
        roads: &post_roads,
        ..Default::default()
    };
    let post_rf = RoadSurfaceField {
        seed: 5102,
        layer: 0,
        moisture: 185,
        roads: &post_roads,
        special_zones: &[],
    };
    let sample_sloped_meadow = |p: PointQ| {
        let [x, z] = p.to_meters();
        // Smooth 3% longitudinal + 4% cross-slope terrain
        let y = 20.0 + 0.03 * (z + 8.0) + 0.04 * (x - 4.0);
        Ok(SurfaceBase {
            y_q: meters_to_q(y).unwrap(),
            material: Mat::GRASS_MEADOW,
            moisture: 185,
            masks: SurfaceMasks::default(),
        })
    };
    let patch_n = SurfacePatch::generate([0, 0], &post_field, sample_sloped_meadow).unwrap();
    let patch_s = SurfacePatch::generate([0, 1], &post_field, sample_sloped_meadow).unwrap();
    let frame_n = render_surface_patch(&patch_n, Some(&post_rf), 5102, close_up_budget(), 1 << RoadGrade::Post as u8);
    let frame_s = render_surface_patch(&patch_s, Some(&post_rf), 5102, close_up_budget(), 1 << RoadGrade::Post as u8);
    let post_seam_mm = measure_cross_patch_seam_error_mm(&frame_n, &frame_s, PatchSeamAxis::NorthSouth);
    assert!(
        post_seam_mm <= 5.0,
        "post road cross-chunk rendered height seam must be <= 5 mm (got {:.2} mm)",
        post_seam_mm
    );
    // Also verify direct cell-to-cell longitudinal continuity along the active Post road carriageway!
    let side = PATCH_SIDE as usize;
    let mut max_cw_step_mm = 0.0_f32;
    for x in 42..118 {
        let yn = frame_n.resolved_render_heights_m[(side - 1) * side + x];
        let ys = frame_s.resolved_render_heights_m[x];
        if yn.is_finite() && ys.is_finite() {
            max_cw_step_mm = max_cw_step_mm.max((yn - ys).abs() * 1000.0);
        }
    }
    assert!(
        max_cw_step_mm <= 5.0,
        "active sloped post carriageway adjacent-cell longitudinal step must be <= 5 mm (got {:.2} mm)",
        max_cw_step_mm
    );
    let col_n = build_street_collision_patch_with_overrides(&patch_n, None, 101).unwrap();
    let col_s = build_street_collision_patch_with_overrides(&patch_s, None, 101).unwrap();
    let col_ns = verify_adjacent_collision_seam(&col_n, &col_s, false);
    assert!(
        col_ns.within_5mm_contract,
        "post road collision cross-chunk seam must be <= 5 mm (got {} mm)",
        col_ns.max_height_seam_mm
    );
}

#[test]
fn v5_10_surface_kit_indices_match_v5_02_contract() {
    let repo_root = Path::new(env!("CARGO_MANIFEST_DIR"))
        .parent()
        .unwrap()
        .parent()
        .unwrap();
    let binding_path = repo_root.join("data/asset_standards/surface_binding.v2.json");
    let raw = std::fs::read_to_string(&binding_path)
        .expect("data/asset_standards/surface_binding.v2.json must exist");
    let json: serde_json::Value = serde_json::from_str(&raw).expect("valid JSON");
    let layers = json["layers"].as_array().expect("layers array");
    assert_eq!(layers.len(), usize::from(surface_kits::KIT_COUNT));

    let expected = [
        (surface_kits::KIT_NATURAL_MEADOW, "natural_meadow"),
        (surface_kits::KIT_NATURAL_SOIL, "natural_soil"),
        (surface_kits::KIT_NATURAL_SCREE, "natural_scree"),
        (surface_kits::KIT_NATURAL_ROCK, "natural_rock"),
        (surface_kits::KIT_NATURAL_FOREST_DUFF, "natural_forest_duff"),
        (surface_kits::KIT_NATURAL_SAND, "natural_sand"),
        (surface_kits::KIT_ASHLAR_CEREMONIAL, "ashlar_ceremonial"),
        (surface_kits::KIT_COBBLE_COMMERCIAL, "cobble_commercial"),
        (surface_kits::KIT_COBBLE_RESIDENTIAL, "cobble_residential"),
        (surface_kits::KIT_COBBLE_POST_ROAD, "cobble_post_road"),
        (surface_kits::KIT_GUTTER_CHANNEL_STONE, "gutter_channel_stone"),
        (surface_kits::KIT_GUTTER_IRON_GRATE, "gutter_iron_grate"),
        (surface_kits::KIT_CURB_DRESSED_STONE, "curb_dressed_stone"),
        (surface_kits::KIT_SIDEWALK_FLAGSTONE, "sidewalk_flagstone"),
        (surface_kits::KIT_FRONTAGE_APRON_TILE, "frontage_apron_tile"),
        (surface_kits::KIT_PLAZA_MOSAIC_ASHLAR, "plaza_mosaic_ashlar"),
        (surface_kits::KIT_QUAY_HARBOR_SLAB, "quay_harbor_slab"),
        (surface_kits::KIT_CROSSING_SETT, "crossing_sett"),
        (surface_kits::KIT_STAIR_TREAD_STONE, "stair_tread_stone"),
        (surface_kits::KIT_BRIDGE_DECK_MASONRY, "bridge_deck_masonry"),
        (surface_kits::KIT_RUTTED_EARTH_TRACK, "rutted_earth_track"),
        (surface_kits::KIT_GRAVEL_SHOULDER, "gravel_shoulder"),
        (surface_kits::KIT_TRAIL_COMPACTED_DUFF, "trail_compacted_duff"),
        (surface_kits::KIT_TREE_PIT_MULCH_SOIL, "tree_pit_mulch_soil"),
    ];
    for (idx, name) in expected {
        let entry = &layers[usize::from(idx)];
        assert_eq!(entry["layerIndex"].as_u64(), Some(u64::from(idx)));
        assert_eq!(entry["kitId"].as_str(), Some(name));
    }
}
