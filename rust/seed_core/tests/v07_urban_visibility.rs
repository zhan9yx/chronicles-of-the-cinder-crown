//! WP-070-K (`v0.7.0` Wave 2 / Strike 2) integration & acceptance test suite for:
//! 1. True 4x4 3D perspective projection + CPU semantic depth-buffer visibility solver
//!    (`urban_visibility.rs`): strictly excludes occluded buildings and cleanly separates
//!    center-ROI (`[0.15..0.85, 0.15..0.85]`) `roof_area_pct` vs full-screen
//!    `building_and_citadel_pct`.
//! 2. H3 primary camera (`(-184, 60.12, -584)` -> `(250, 155, -1150)`, `FOV=72`) meeting ALL
//!    v0.7 hard visual targets at `640x360` verification resolution:
//!    - `roof_area_pct >= 15.0%` (center ROI)
//!    - `building_and_citadel_pct >= 30.0%` (full frame)
//!    - `citadel_screen_height_pct in [18.0%, 30.0%]`
//!    - `max_contiguous_blank_wall_pct <= 8.0%`
//!    - `true_building_roof_depth_layers >= 4`
//!    - `l18_l20_crown_visibility_pct >= 75.0%`
//! 3. H3 walking observation neighborhood (origin, +/-2m & +/-5m lateral, +/-3m & +/-6m fore/aft,
//!    eye-height range, plus Market -> H3 climbing approach): `>= 80%` of viewpoints reach
//!    `>= 80%` of primary targets.
//! 4. Legitimate `15-80 m` foreground terrain occlusion diagnosis & architectural terrace/wall
//!    mitigation (NEVER carving an artificial frustum trench).
//! 5. Tightened row-house street frontage in `godot/data/capital_blocks_v06.json` (`0.5-3.0 m`
//!    clear spacing with explicit alleyways & courtyards, key street continuous frontage `>= 70%`,
//!    full v0.6 backward compatibility).
//! 6. Signed cut/fill preservation (`+` fill vs `-` cut, zero `abs()` collapse) and real terrain
//!    sampling in `solve_urban_blocks` (eliminating `terrain = None`).

use seed_core::relief::composition_spec::{
    BuildingEnvelopeSpec, CompositionSpec, StreetFrontageSpec, UrbanBlockSpec,
    V06_GENERATOR_VERSION,
};
use seed_core::relief::parcels::urban_blocks::{
    BlankRetainingWallSegment, BuildingTypology, CapitalCorridorSiteSurface, ForegroundHillMound,
    RoofForm, SolvedBuildingEnvelope, UrbanBlocksPlan, UrbanObjectiveWeights,
    V07_H3_BUILDING_AND_CITADEL_MIN_PCT, V07_H3_CITADEL_HEIGHT_MAX_PCT,
    V07_H3_CITADEL_HEIGHT_MIN_PCT, V07_H3_CROWN_VISIBILITY_MIN_PCT, V07_H3_MAX_BLANK_WALL_PCT,
    V07_H3_MIN_DEPTH_LAYERS, V07_H3_ROOF_AREA_MIN_PCT, V07_KEY_STREET_FRONTAGE_MIN_01,
    V07_NEIGHBORHOOD_PASS_RATE_MIN_01, V07_ROWHOUSE_CLEAR_SPACING_MAX_M,
    V07_ROWHOUSE_CLEAR_SPACING_MIN_M, ViewConstraint, VisibilityMitigationKind,
    VisibilityResolution, VisibilitySceneContext, VisibilityTargets,
    build_h3_observation_neighborhood, diagnose_foreground_occlusion, evaluate_camera_visibility,
    optimize_visible_blocks, solve_urban_blocks, solve_urban_blocks_with_surface,
};
use seed_core::relief::site_contract::{
    BearingHit, BearingProbe, BearingSourceKind, SiteError, SiteSample, SiteSurface, SupportMode,
    SurfaceClass, SurfaceLayer,
};
use seed_core::relief::streets::waterfront::CapitalCorridorMacroField;
use seed_core::relief::{MacroField, Q, StreetKind, meters_to_q, q_to_meters};

const REAL_V06_COMPOSITION_JSON: &str =
    include_str!("../../../godot/data/capital_composition_v06.json");
const REAL_V06_BLOCKS_JSON: &str = include_str!("../../../godot/data/capital_blocks_v06.json");

struct FlatTestSurface {
    elevation_m: f64,
}

impl SiteSurface for FlatTestSurface {
    fn sample(&self, _x_q: Q, _z_q: Q, _layer: SurfaceLayer) -> Result<SiteSample, SiteError> {
        let y_q = meters_to_q(self.elevation_m)?;
        Ok(SiteSample {
            natural_y_q: y_q,
            engineered_y_q: y_q,
            normal: [0.0, 1.0, 0.0],
            slope: 0.0,
            curvature: 0.0,
            moisture: 0.2,
            road_distance_m: 10.0,
            shore_distance_m: self.elevation_m as f32,
            material: SurfaceClass::Limestone,
            owner_id: 1,
            revision: 1,
        })
    }

    fn bearing_below(&self, probe: BearingProbe) -> Result<BearingHit, SiteError> {
        probe.validate()?;
        let y_q = meters_to_q(self.elevation_m)?;
        Ok(BearingHit {
            y_q,
            normal: [0.0, 1.0, 0.0],
            material: SurfaceClass::Limestone,
            hit_source: BearingSourceKind::EngineeredColumn,
            layer: probe.layer,
            owner_id: 1,
            span_index: 0,
            solid_thickness_q: Q(12_000),
            clearance_above_q: Q::MAX,
            revision: 1,
        })
    }
}

fn make_synthetic_building(
    id: &str,
    cx: f64,
    cz: f64,
    width_x: f64,
    depth_z: f64,
    floor_y: f64,
    height: f64,
) -> SolvedBuildingEnvelope {
    let hx = 0.5 * width_x;
    let hz = 0.5 * depth_z;
    let eave_y = floor_y + 0.62 * height;
    let ridge_y = floor_y + height;
    SolvedBuildingEnvelope {
        envelope: BuildingEnvelopeSpec {
            placement_id: id.to_string(),
            block_id: "blk_syn".to_string(),
            footprint_xz: vec![
                [cx - hx, cz + hz],
                [cx + hx, cz + hz],
                [cx + hx, cz - hz],
                [cx - hx, cz - hz],
            ],
            floor_y_m: floor_y,
            eave_y_m: eave_y,
            ridge_y_m: ridge_y,
            entrance_xyz: [cx, floor_y, cz + hz],
            street_edge_id: "st_syn".to_string(),
            entry_id: "c7_town_housing_rowhouse_t2".to_string(),
            lod_group: 2,
        },
        district_id: "dist_syn".to_string(),
        typology: BuildingTypology::Rowhouse,
        roof_form: RoofForm::PitchedContourAligned,
        yaw_deg: 0.0,
        ridge_direction_xz: [1.0, 0.0],
        catalog_bounds_m: [width_x, height, depth_z],
        uniform_scale: 1.0,
        facade_width_m: width_x,
        depth_m: depth_z,
        storeys: 3,
        terrace_step_index: 0,
        street_side: 1,
        entrance_to_street_m: 1.0,
        foundation_depth_m: 0.0,
        signed_cut_fill_m: 0.0,
        fill_depth_m: 0.0,
        cut_depth_m: 0.0,
        support_mode: SupportMode::EmbeddedFooting,
        roof_palette: "terracotta_warm_sea".to_string(),
        wall_palette: "aldermere_warm_limestone".to_string(),
    }
}

// ---------------------------------------------------------------------------
// 1. True Depth-Buffer Rasterizer Excludes Occluded Buildings & Splits ROI vs Full-Frame
// ---------------------------------------------------------------------------

#[test]
fn depth_buffer_excludes_occluded_buildings_and_separates_roi_vs_fullscreen() {
    let surface = FlatTestSurface { elevation_m: 0.0 };
    let cam = ViewConstraint {
        id: "syn_cam".to_string(),
        camera_xyz: [0.0, 12.0, 0.0],
        look_at_xyz: [0.0, 12.0, -200.0],
        fov_y_deg: 60.0,
        aspect: 16.0 / 9.0,
        near_m: 1.0,
        far_m: 1000.0,
        clearance_m: 2.0,
        half_angle_deg: 20.0,
        roi_uv: [0.15, 0.15, 0.85, 0.85],
        targets: VisibilityTargets::v07_h3(),
        is_primary: true,
        weight: 1.0,
        target_landmark_ids: Vec::new(),
    };

    // 4 ascending terraced rows receding along -Z (at 40m, 95m, 175m, 290m), sized like real
    // urban street rows so each unoccluded tier exceeds the 0.20% screen-area band floor.
    let b_near = make_synthetic_building("b_tier_1", 0.0, -40.0, 20.0, 10.0, 0.0, 10.0);
    let b_mid1 = make_synthetic_building("b_tier_2", 0.0, -95.0, 42.0, 10.0, 12.0, 14.0);
    let b_mid2 = make_synthetic_building("b_tier_3", 0.0, -175.0, 74.0, 12.0, 28.0, 18.0);
    let b_far = make_synthetic_building("b_tier_4", 0.0, -290.0, 120.0, 14.0, 52.0, 24.0);

    // Tall occluder slab standing right in front of the camera at z = -15 m, completely blocking
    // `b_tier_1..4`! An approximate FOV heuristic would STILL count all 4 tiers; a true depth
    // buffer MUST exclude every occluded building!
    let giant_occluder = make_synthetic_building("b_front_wall", 0.0, -15.0, 80.0, 4.0, 0.0, 45.0);

    let mut ctx = VisibilitySceneContext::default();
    ctx.arcade_walls.clear();
    ctx.citadel_volumes.clear();

    // Case A: Without occluder -> all 4 receding tiers are genuinely visible.
    let unoccluded = vec![
        b_near.clone(),
        b_mid1.clone(),
        b_mid2.clone(),
        b_far.clone(),
    ];
    let m_clear = evaluate_camera_visibility(
        &unoccluded,
        &surface,
        &cam,
        &ctx,
        VisibilityResolution::Prototype320x180,
    )
    .expect("unoccluded eval succeeds");
    assert_eq!(
        m_clear.visible_building_count, 4,
        "all 4 unoccluded tiered buildings must be visible (got {})",
        m_clear.visible_building_count
    );
    assert!(
        m_clear.true_building_roof_depth_layers >= 4,
        "unoccluded 4-tier stack must register >= 4 visible depth layers (got {}, bands={:?})",
        m_clear.true_building_roof_depth_layers,
        m_clear.true_building_depth_bands_m
    );

    // Case B: With foreground giant occluder -> b_tier_1..4 are 100% occluded and excluded!
    let occluded = vec![giant_occluder, b_near, b_mid1, b_mid2, b_far];
    let m_occ = evaluate_camera_visibility(
        &occluded,
        &surface,
        &cam,
        &ctx,
        VisibilityResolution::Prototype320x180,
    )
    .expect("occluded eval succeeds");
    assert_eq!(
        m_occ.visible_building_count, 1,
        "only the front occluder may be visible (got {:?})",
        m_occ.visible_building_ids
    );
    assert_eq!(m_occ.visible_building_ids, vec!["b_front_wall".to_string()]);
    assert_eq!(m_occ.occluded_building_count, 4);
    assert_eq!(
        m_occ.true_building_roof_depth_layers, 1,
        "occluded buildings must NEVER be counted as visible depth layers (got {})",
        m_occ.true_building_roof_depth_layers
    );

    // Case C: Edge-only building outside center ROI [0.15..0.85, 0.15..0.85] -> proves ROI
    // `roof_area_pct` and full-frame `full_frame_roof_area_pct` / `building_and_citadel_pct`
    // use distinct denominators!
    // At z = -30 m, half-width at ndc_x = 1.0 is 30 * tan(30 deg) * 16/9 = 30.79 m.
    // Center ROI ends at ndc_x = 0.70 -> x = 21.55 m. Placing a house at x = +26.5 m puts it
    // cleanly inside full-frame X while strictly outside center ROI!
    let edge_house = make_synthetic_building("b_edge_only", 26.5, -30.0, 6.0, 6.0, 2.0, 10.0);
    let m_edge = evaluate_camera_visibility(
        &[edge_house],
        &surface,
        &cam,
        &ctx,
        VisibilityResolution::Prototype320x180,
    )
    .expect("edge eval succeeds");
    assert!(
        m_edge.full_frame_roof_area_pct > 0.0 && m_edge.building_and_citadel_pct > 0.0,
        "edge building must register in full-frame metrics (roof={:.2}%, bldg={:.2}%)",
        m_edge.full_frame_roof_area_pct,
        m_edge.building_and_citadel_pct
    );
    assert_eq!(
        m_edge.roof_area_pct, 0.0,
        "edge-only building outside [0.15..0.85] ROI must report 0.0% center-ROI roof_area_pct (got {:.2}%)",
        m_edge.roof_area_pct
    );

    // Case D: Unarticulated huge blank retaining wall -> MUST register > 8% contiguous blank wall
    // and NEVER inflate `true_building_roof_depth_layers`!
    let mut ctx_blank = ctx.clone();
    ctx_blank.blank_walls.push(BlankRetainingWallSegment {
        id: "huge_blank_slab".to_string(),
        start_xz: [-30.0, -25.0],
        end_xz: [30.0, -25.0],
        base_y_m: 0.0,
        top_y_m: 18.0,
        thickness_m: 2.0,
    });
    let m_blank = evaluate_camera_visibility(
        &[],
        &surface,
        &cam,
        &ctx_blank,
        VisibilityResolution::Prototype320x180,
    )
    .expect("blank wall eval succeeds");
    assert!(
        m_blank.max_contiguous_blank_wall_pct > V07_H3_MAX_BLANK_WALL_PCT,
        "large blank wall must exceed 8% blank-wall threshold (got {:.2}%)",
        m_blank.max_contiguous_blank_wall_pct
    );
    assert_eq!(
        m_blank.true_building_roof_depth_layers, 0,
        "blank walls must NEVER be counted as building depth layers"
    );
    assert!(!m_blank.passes_primary_targets);
}

// ---------------------------------------------------------------------------
// 2. H3 Primary Camera & Walking Observation Neighborhood Meet ALL v0.7 Hard Targets
// ---------------------------------------------------------------------------

#[test]
fn h3_primary_and_walking_neighborhood_meet_all_v07_hard_targets() {
    let plan = UrbanBlocksPlan::from_json_str(REAL_V06_BLOCKS_JSON)
        .expect("real capital_blocks_v06.json must parse cleanly");
    let surface = CapitalCorridorSiteSurface::for_plan(&plan, &plan.street_frontages);
    let h3 = ViewConstraint::h3_canonical();

    let sol = optimize_visible_blocks(&plan, &surface, &[h3.clone()])
        .expect("optimize_visible_blocks must succeed on real capital_blocks_v06.json");

    let report = sol
        .visibility_report
        .as_ref()
        .expect("optimize_visible_blocks must populate visibility_report");
    let h3_rep = &report.camera_reports[0];
    let p640 = &h3_rep.primary_metrics_verify;
    let p320 = &h3_rep.primary_metrics_proto;

    println!(
        "WP-070-K H3 VERIFY (640x360): roof_roi={:.2}% (full={:.2}%) bldg+cit={:.2}% cit_h={:.2}% blank={:.2}% layers={} (bands={:?}) L18={:.1}% L20={:.1}% vis_bldg={}/{} proto_delta={:.2}pp",
        p640.roof_area_pct,
        p640.full_frame_roof_area_pct,
        p640.building_and_citadel_pct,
        p640.citadel_screen_height_pct,
        p640.max_contiguous_blank_wall_pct,
        p640.true_building_roof_depth_layers,
        p640.true_building_depth_bands_m,
        p640.l18_crown_visibility_pct,
        p640.l20_crown_visibility_pct,
        p640.visible_building_count,
        sol.buildings.len(),
        h3_rep.proto_verify_roof_delta_pp,
    );
    println!(
        "WP-070-K H3 NEIGHBORHOOD: pass={}/{} ({:.1}%) row_gap_med={:?} in_0.5_3.0_ratio={:.1}% alleys={} key_st_min={:.1}% key_st_mean={:.1}%",
        h3_rep.neighborhood_passing_count,
        h3_rep.neighborhood_total_count,
        h3_rep.neighborhood_pass_rate_01 * 100.0,
        report.rowhouse_clear_spacing_median_m,
        report.rowhouse_clear_spacing_in_band_ratio_01 * 100.0,
        report.explicit_alleyway_count,
        report.key_street_min_frontage_01 * 100.0,
        report.key_street_mean_frontage_01 * 100.0,
    );
    for nb in &h3_rep.neighborhood_cameras {
        println!(
            "  NB {:32} roof_roi={:5.2}% bldg+cit={:5.2}% cit_h={:5.2}% blank={:4.2}% layers={} crown={:5.1}% pass_nb={}",
            nb.camera_id,
            nb.roof_area_pct,
            nb.building_and_citadel_pct,
            nb.citadel_screen_height_pct,
            nb.max_contiguous_blank_wall_pct,
            nb.true_building_roof_depth_layers,
            nb.l18_l20_crown_visibility_pct,
            nb.passes_neighborhood_targets,
        );
    }

    // Verify 320x180 prototype & 640x360 verification resolutions used and consistent (<= 5 pp delta).
    assert_eq!((p320.width, p320.height), (320, 180));
    assert_eq!((p640.width, p640.height), (640, 360));
    assert!(
        h3_rep.proto_verify_roof_delta_pp <= 5.0,
        "320x180 prototype vs 640x360 verification roof prediction delta {:.2}pp exceeded 5.0pp",
        h3_rep.proto_verify_roof_delta_pp
    );

    // Primary H3 hard gates (NEVER relaxed!)
    assert!(
        p640.roof_area_pct >= V07_H3_ROOF_AREA_MIN_PCT,
        "H3 center-ROI roof_area_pct {:.2}% < {:.1}%",
        p640.roof_area_pct,
        V07_H3_ROOF_AREA_MIN_PCT
    );
    assert!(
        p640.building_and_citadel_pct >= V07_H3_BUILDING_AND_CITADEL_MIN_PCT,
        "H3 full-screen building_and_citadel_pct {:.2}% < {:.1}%",
        p640.building_and_citadel_pct,
        V07_H3_BUILDING_AND_CITADEL_MIN_PCT
    );
    assert!(
        (V07_H3_CITADEL_HEIGHT_MIN_PCT..=V07_H3_CITADEL_HEIGHT_MAX_PCT)
            .contains(&p640.citadel_screen_height_pct),
        "H3 citadel_screen_height_pct {:.2}% outside [{:.1}%, {:.1}%]",
        p640.citadel_screen_height_pct,
        V07_H3_CITADEL_HEIGHT_MIN_PCT,
        V07_H3_CITADEL_HEIGHT_MAX_PCT
    );
    assert!(
        p640.max_contiguous_blank_wall_pct <= V07_H3_MAX_BLANK_WALL_PCT,
        "H3 max_contiguous_blank_wall_pct {:.2}% > {:.1}%",
        p640.max_contiguous_blank_wall_pct,
        V07_H3_MAX_BLANK_WALL_PCT
    );
    assert!(
        p640.true_building_roof_depth_layers >= V07_H3_MIN_DEPTH_LAYERS,
        "H3 true_building_roof_depth_layers {} < {}",
        p640.true_building_roof_depth_layers,
        V07_H3_MIN_DEPTH_LAYERS
    );
    assert!(
        p640.l18_l20_crown_visibility_pct >= V07_H3_CROWN_VISIBILITY_MIN_PCT,
        "H3 l18_l20_crown_visibility_pct {:.2}% < {:.1}%",
        p640.l18_l20_crown_visibility_pct,
        V07_H3_CROWN_VISIBILITY_MIN_PCT
    );
    assert!(p640.passes_primary_targets);

    // Walking observation neighborhood rule: >= 80% of neighborhood cameras hit >= 80% of target!
    let expected_nb = build_h3_observation_neighborhood(&h3);
    assert!(expected_nb.len() >= 15, "neighborhood must cover origin, lateral, fore/aft, eye-height, and Market->H3 walk");
    assert_eq!(h3_rep.neighborhood_total_count, expected_nb.len());
    assert!(
        h3_rep.neighborhood_pass_rate_01 >= V07_NEIGHBORHOOD_PASS_RATE_MIN_01,
        "H3 walking neighborhood pass rate {:.1}% fell below 80.0% ({}/{})",
        h3_rep.neighborhood_pass_rate_01 * 100.0,
        h3_rep.neighborhood_passing_count,
        h3_rep.neighborhood_total_count
    );
    assert!(h3_rep.neighborhood_gate_passed);

    // Zero structural/geometric violations
    assert_eq!(sol.metrics.building_overlap_count, 0);
    assert_eq!(sol.metrics.road_encroachment_count, 0);
    assert_eq!(sol.metrics.sightline_encroachment_count, 0);
    assert_eq!(sol.metrics.protected_volume_encroachment_count, 0);
    assert_eq!(sol.metrics.non_uniform_scale_violations, 0);
    assert_eq!(sol.metrics.unmatched_catalog_violations, 0);
    assert!(sol.metrics.stacked_roof_depth_tiers >= V07_H3_MIN_DEPTH_LAYERS);
    assert!(report.all_hard_gates_passed);
}

// ---------------------------------------------------------------------------
// 3. Foreground 15-80 m Occlusion Mitigated Architecturally (ZERO Frustum Trench!)
// ---------------------------------------------------------------------------

#[test]
fn foreground_15_to_80m_occlusion_mitigated_without_frustum_trench() {
    let plan = UrbanBlocksPlan::from_json_str(REAL_V06_BLOCKS_JSON).unwrap();
    let h3 = ViewConstraint::h3_canonical();

    // Inject a realistic 20 m tall natural hillside hump right at s = 38 m ahead of H3
    // ((-184, -584) + 38 * (+0.6085, -0.7936) = (-160.9, -614.2)).
    let occluded_surface = CapitalCorridorSiteSurface::for_plan(&plan, &plan.street_frontages)
        .with_foreground_mound(ForegroundHillMound {
            center_xz: [-161.0, -614.0],
            radius_m: 24.0,
            height_m: 20.0,
        });

    let raw_diag = diagnose_foreground_occlusion(&h3, &occluded_surface, &[], &plan)
        .expect("occlusion diagnosis must succeed");
    assert!(
        raw_diag.max_foreground_occlusion_m > 5.0,
        "expected strong 15-80 m foreground terrain occlusion on mounded surface (got {:.2} m)",
        raw_diag.max_foreground_occlusion_m
    );
    assert!(raw_diag.frustum_trench_forbidden);
    assert!(
        raw_diag
            .recommended_mitigations
            .iter()
            .any(|m| m.kind == VisibilityMitigationKind::LocalTerraceGrading
                && m.is_architectural_terrace
                && m.transition_shoulder_m >= 4.0),
        "must recommend legitimate architectural terrace grading with smooth transition shoulder"
    );
    assert!(
        raw_diag
            .recommended_mitigations
            .iter()
            .any(|m| m.kind == VisibilityMitigationKind::StreetFacingRetainingWall
                && m.is_architectural_terrace),
        "must convert steep convex slope face into street-facing articulated retaining wall"
    );

    // Run optimizer on the occluded surface: it applies architectural terrace grading (S1 only,
    // leaving S0 immutable!) and recovers H3's visibility targets without trenching!
    let sol = optimize_visible_blocks(&plan, &occluded_surface, &[h3])
        .expect("optimizer must legitimately mitigate 15-80 m mound");
    let report = sol.visibility_report.as_ref().unwrap();
    assert!(!report.applied_mitigations.is_empty());
    assert!(
        report
            .applied_mitigations
            .iter()
            .all(|m| m.is_architectural_terrace && m.transition_shoulder_m >= 4.0)
    );
    let p640 = &report.camera_reports[0].primary_metrics_verify;
    assert!(
        p640.roof_area_pct >= V07_H3_ROOF_AREA_MIN_PCT,
        "mitigated H3 roof_area_pct {:.2}% < 15.0%",
        p640.roof_area_pct
    );
    assert!(
        p640.building_and_citadel_pct >= V07_H3_BUILDING_AND_CITADEL_MIN_PCT,
        "mitigated H3 building_and_citadel_pct {:.2}% < 30.0%",
        p640.building_and_citadel_pct
    );
    assert!(
        p640.l18_l20_crown_visibility_pct >= V07_H3_CROWN_VISIBILITY_MIN_PCT,
        "mitigated H3 crown visibility {:.2}% < 75.0%",
        p640.l18_l20_crown_visibility_pct
    );
    assert!(report.camera_reports[0].neighborhood_gate_passed);
}

// ---------------------------------------------------------------------------
// 4. Row-House Clear Spacing (0.5-3.0 m) & Continuous Street Frontage (>= 70%)
// ---------------------------------------------------------------------------

#[test]
fn rowhouse_clear_spacing_and_continuous_frontage_verified_on_capital_blocks_v06() {
    let comp = CompositionSpec::from_json_str(REAL_V06_COMPOSITION_JSON).unwrap();
    let plan = UrbanBlocksPlan::from_json_str(REAL_V06_BLOCKS_JSON).unwrap();
    let surface = CapitalCorridorSiteSurface::for_plan(&plan, &plan.street_frontages);

    // A. v0.7 visibility-optimized spacing: ordinary row-house clear spacing in 0.5-3.0 m,
    //    explicit alleyways & courtyards preserved, EVERY key street continuous frontage >= 70%!
    let sol_v07 = optimize_visible_blocks(&plan, &surface, &[ViewConstraint::h3_canonical()])
        .expect("v0.7 optimize_visible_blocks succeeds");
    let rep = sol_v07.visibility_report.as_ref().unwrap();

    let spacing_med = rep
        .rowhouse_clear_spacing_median_m
        .expect("rowhouse clear spacing median must be computed");
    assert!(
        (V07_ROWHOUSE_CLEAR_SPACING_MIN_M..=V07_ROWHOUSE_CLEAR_SPACING_MAX_M)
            .contains(&spacing_med),
        "v0.7 rowhouse clear spacing median {:.3} m outside [0.5, 3.0] m",
        spacing_med
    );
    assert!(
        rep.rowhouse_clear_spacing_in_band_ratio_01 >= 0.75,
        "expected >= 75% of ordinary rowhouse gaps in 0.5-3.0 m, got {:.1}%",
        rep.rowhouse_clear_spacing_in_band_ratio_01 * 100.0
    );
    assert!(
        rep.explicit_alleyway_count >= 4,
        "explicit pedestrian alleyways must be preserved (got {})",
        rep.explicit_alleyway_count
    );
    let courtyard_blocks = sol_v07
        .blocks
        .iter()
        .filter(|b| b.courtyard_polygon_xz.is_some())
        .count();
    assert!(
        courtyard_blocks >= 4,
        "explicit planned block courtyards must be preserved (got {})",
        courtyard_blocks
    );

    assert!(
        rep.key_street_min_frontage_01 >= V07_KEY_STREET_FRONTAGE_MIN_01,
        "every key street continuous frontage must be >= 70% (min={:.1}%)",
        rep.key_street_min_frontage_01 * 100.0
    );
    assert!(
        sol_v07.metrics.core_street_frontage_coverage_01 >= V07_KEY_STREET_FRONTAGE_MIN_01,
        "core street frontage {:.1}% < 70%",
        sol_v07.metrics.core_street_frontage_coverage_01 * 100.0
    );
    assert_eq!(sol_v07.metrics.empty_street_sides, 0);

    // B. Backward compatibility: v0.6 `solve_urban_blocks` on the EXACT same JSON file still
    //    passes all v0.6 constraints (`26` blocks, `240-360` buildings, `72-88%` coverage)!
    let sol_v06 = solve_urban_blocks(&plan, &plan.street_frontages, &comp.asset_envelopes)
        .expect("v0.6 solve_urban_blocks backward compatibility");
    assert_eq!(sol_v06.metrics.block_count, 26);
    assert!((240..=360).contains(&sol_v06.metrics.building_count));
    assert!((0.72..=0.88).contains(&sol_v06.metrics.core_street_frontage_coverage_01));
    assert_eq!(sol_v06.metrics.empty_street_sides, 0);
    assert_eq!(sol_v06.metrics.building_overlap_count, 0);
    assert_eq!(sol_v06.metrics.road_encroachment_count, 0);
    assert_eq!(sol_v06.metrics.sightline_encroachment_count, 0);
}

// ---------------------------------------------------------------------------
// 5. Signed Cut/Fill Preserved (`+` Fill vs `-` Cut) & Real Terrain in `solve_urban_blocks`
// ---------------------------------------------------------------------------

#[test]
fn signed_cut_fill_preserved_and_default_solve_uses_real_terrain() {
    let comp = CompositionSpec::from_json_str(REAL_V06_COMPOSITION_JSON).unwrap();

    // Custom sloped surface where z = -560 has natural terrain = 50.0 m (higher than south block
    // floor ~44 m -> NEGATIVE CUT!) while z = -520 has natural terrain = 38.0 m (lower than north
    // block floor ~44 m -> POSITIVE FILL!).
    struct SplitSlopeSurface;
    impl SiteSurface for SplitSlopeSurface {
        fn sample(&self, _x_q: Q, z_q: Q, _layer: SurfaceLayer) -> Result<SiteSample, SiteError> {
            let z = q_to_meters(z_q);
            // Natural elevation drops sharply from 49.0 m at z = -560 to 39.0 m at z = -520.
            let t = ((z - (-560.0)) / 40.0).clamp(0.0, 1.0);
            let nat_y = 49.0 - 10.0 * t;
            let eng_y = 44.0; // engineered street/terrace pad at 44.0 m
            Ok(SiteSample {
                natural_y_q: meters_to_q(nat_y)?,
                engineered_y_q: meters_to_q(eng_y)?,
                normal: [0.0, 1.0, 0.0],
                slope: 0.25,
                curvature: 0.0,
                moisture: 0.2,
                road_distance_m: 2.0,
                shore_distance_m: nat_y as f32,
                material: SurfaceClass::Limestone,
                owner_id: 1,
                revision: 1,
            })
        }

        fn bearing_below(&self, probe: BearingProbe) -> Result<BearingHit, SiteError> {
            probe.validate()?;
            let s = self.sample(probe.x_q, probe.z_q, probe.layer)?;
            Ok(BearingHit {
                y_q: s.engineered_y_q,
                normal: s.normal,
                material: s.material,
                hit_source: BearingSourceKind::EngineeredColumn,
                layer: probe.layer,
                owner_id: 1,
                span_index: 0,
                solid_thickness_q: Q(12_000),
                clearance_above_q: Q::MAX,
                revision: 1,
            })
        }
    }

    let street = StreetFrontageSpec {
        id: "st_cut_fill_test".to_string(),
        district_id: "dist_guild_lower_quarter".to_string(),
        polyline_xz: vec![[-160.0, -540.0], [-100.0, -540.0]],
        elevation_band_m: [44.0, 44.0],
        width_m: 7.0,
        kind: StreetKind::NormalStreet,
        max_grade: 0.05,
        is_ceremonial_axis: false,
        frontage_coverage_target: 0.80,
    };

    // North block sits where natural terrain is ~48.5 m and floor is ~44.25 m -> NEGATIVE CUT (~-4.25 m)!
    let cut_block = UrbanBlockSpec {
        id: "blk_cut_side".to_string(),
        district_id: "dist_guild_lower_quarter".to_string(),
        polygon_xz: vec![
            [-160.0, -568.0],
            [-100.0, -568.0],
            [-100.0, -544.0],
            [-160.0, -544.0],
        ],
        street_edge_ids: vec!["st_cut_fill_test".to_string()],
        elevation_band_m: [43.5, 45.0],
        side_gap_m: 0.0,
        is_rowhouse_block: true,
        frontage_coverage_target: 0.80,
        frontage_range_m: [9.0, 14.0],
        roof_palette: "terracotta_warm_sea".to_string(),
        wall_palette: "aldermere_warm_limestone".to_string(),
        story_range: [2, 3],
        courtyard_inset_m: 3.0,
        courtyard_ratio: 0.15,
        allowed_asset_ids: vec![
            "c7_town_housing_rowhouse_t2".to_string(),
            "mc11_lower_town_arcaded_shophouse".to_string(),
        ],
        anchor_envelopes: Vec::new(),
    };

    // South block sits where natural terrain is ~39.5 m and floor is ~44.25 m -> POSITIVE FILL (~+4.75 m)!
    let fill_block = UrbanBlockSpec {
        id: "blk_fill_side".to_string(),
        district_id: "dist_guild_lower_quarter".to_string(),
        polygon_xz: vec![
            [-160.0, -536.0],
            [-100.0, -536.0],
            [-100.0, -512.0],
            [-160.0, -512.0],
        ],
        street_edge_ids: vec!["st_cut_fill_test".to_string()],
        elevation_band_m: [43.5, 45.0],
        side_gap_m: 0.0,
        is_rowhouse_block: true,
        frontage_coverage_target: 0.80,
        frontage_range_m: [9.0, 14.0],
        roof_palette: "terracotta_warm_sea".to_string(),
        wall_palette: "aldermere_warm_limestone".to_string(),
        story_range: [2, 3],
        courtyard_inset_m: 3.0,
        courtyard_ratio: 0.15,
        allowed_asset_ids: vec![
            "c7_town_housing_rowhouse_t2".to_string(),
            "mc11_lower_town_arcaded_shophouse".to_string(),
        ],
        anchor_envelopes: Vec::new(),
    };

    let plan = UrbanBlocksPlan {
        schema_version: 1,
        generator_version: V06_GENERATOR_VERSION,
        coordinate_space: "godot_world_m".to_string(),
        region_id: "signed_cut_fill_region".to_string(),
        world_seed: 7070,
        base_composition_plan: "res://data/capital_composition_v06.json".to_string(),
        corridor_bounds_xz: [-180.0, -580.0, -80.0, -500.0],
        objective_weights: UrbanObjectiveWeights::default(),
        street_frontages: vec![street.clone()],
        urban_blocks: vec![cut_block, fill_block],
        visual_corridors: Vec::new(),
        protected_volumes: Vec::new(),
    };

    let sol = solve_urban_blocks_with_surface(
        &plan,
        &[street],
        &comp.asset_envelopes,
        &SplitSlopeSurface,
    )
    .expect("solve_urban_blocks_with_surface succeeds");

    let cut_bldgs: Vec<&SolvedBuildingEnvelope> = sol
        .buildings
        .iter()
        .filter(|b| b.envelope.block_id == "blk_cut_side")
        .collect();
    let fill_bldgs: Vec<&SolvedBuildingEnvelope> = sol
        .buildings
        .iter()
        .filter(|b| b.envelope.block_id == "blk_fill_side")
        .collect();
    assert!(!cut_bldgs.is_empty(), "cut block must place buildings");
    assert!(!fill_bldgs.is_empty(), "fill block must place buildings");

    for b in &cut_bldgs {
        assert!(
            b.foundation_depth_m < -1.0 && b.signed_cut_fill_m < -1.0,
            "cut building '{}' must preserve NEGATIVE signed cut delta (got foundation_depth_m={:.2}, signed={:.2})",
            b.envelope.placement_id,
            b.foundation_depth_m,
            b.signed_cut_fill_m
        );
        assert!(b.cut_depth_m > 1.0 && b.fill_depth_m == 0.0);
        assert_eq!(b.foundation_depth_m, b.signed_cut_fill_m);
    }
    for b in &fill_bldgs {
        assert!(
            b.foundation_depth_m > 1.0 && b.signed_cut_fill_m > 1.0,
            "fill building '{}' must preserve POSITIVE signed fill delta (got foundation_depth_m={:.2}, signed={:.2})",
            b.envelope.placement_id,
            b.foundation_depth_m,
            b.signed_cut_fill_m
        );
        assert!(b.fill_depth_m > 1.0 && b.cut_depth_m == 0.0);
        assert_eq!(b.foundation_depth_m, b.signed_cut_fill_m);
    }

    // Verify default `solve_urban_blocks` (formerly passing `terrain = None` at `:491`!) now
    // samples real `CapitalCorridorMacroField` terrain and preserves BOTH negative cuts and
    // positive fills on `capital_blocks_v06.json`!
    let real_plan = UrbanBlocksPlan::from_json_str(REAL_V06_BLOCKS_JSON).unwrap();
    let real_sol = solve_urban_blocks(
        &real_plan,
        &real_plan.street_frontages,
        &comp.asset_envelopes,
    )
    .expect("default solve_urban_blocks succeeds with real terrain");
    let neg_count = real_sol
        .buildings
        .iter()
        .filter(|b| b.signed_cut_fill_m < -0.25)
        .count();
    let pos_count = real_sol
        .buildings
        .iter()
        .filter(|b| b.signed_cut_fill_m > 0.25)
        .count();
    assert!(
        neg_count > 0 && pos_count > 0,
        "real terrain solve must distinguish both hillside cuts ({neg_count}) and fills ({pos_count})"
    );
    // Spot-check that `signed_cut_fill_m` matches `floor_y_m - CapitalCorridorMacroField::elevation`!
    for b in real_sol.buildings.iter().take(25) {
        let cx = b.envelope.footprint_xz.iter().map(|p| p[0]).sum::<f64>()
            / (b.envelope.footprint_xz.len() as f64);
        let cz = b.envelope.footprint_xz.iter().map(|p| p[1]).sum::<f64>()
            / (b.envelope.footprint_xz.len() as f64);
        let real_nat = CapitalCorridorMacroField.sample_macro(cx, cz).elevation;
        let expected_signed = b.envelope.floor_y_m - real_nat;
        assert!(
            (b.signed_cut_fill_m - expected_signed).abs() < 0.05,
            "building '{}' signed_cut_fill_m {:.3} must match real terrain delta {:.3}",
            b.envelope.placement_id,
            b.signed_cut_fill_m,
            expected_signed
        );
    }
}

// ---------------------------------------------------------------------------
// 6. Determinism, Order Invariance, and Fail-Closed Validation
// ---------------------------------------------------------------------------

#[test]
fn determinism_order_invariance_and_fail_closed_validation() {
    let plan = UrbanBlocksPlan::from_json_str(REAL_V06_BLOCKS_JSON).unwrap();
    let surface = CapitalCorridorSiteSurface::for_plan(&plan, &plan.street_frontages);
    let h3 = ViewConstraint::h3_canonical();

    let sol_a = optimize_visible_blocks(&plan, &surface, &[h3.clone()]).unwrap();
    let mut perm = plan.clone();
    perm.urban_blocks.reverse();
    perm.street_frontages.reverse();
    perm.visual_corridors.reverse();
    let sol_b = optimize_visible_blocks(&perm, &surface, &[h3.clone()]).unwrap();

    assert_eq!(sol_a.digest, sol_b.digest);
    assert_eq!(sol_a.visibility_report, sol_b.visibility_report);

    // Fail-closed checks: empty cameras, NaN camera coord, degenerate camera==lookAt, invalid FOV.
    assert!(optimize_visible_blocks(&plan, &surface, &[]).is_err());

    let mut bad_nan = h3.clone();
    bad_nan.camera_xyz[0] = f64::NAN;
    assert!(matches!(
        optimize_visible_blocks(&plan, &surface, &[bad_nan]),
        Err(SiteError::NonFiniteValue { .. })
    ));

    let mut bad_same = h3.clone();
    bad_same.look_at_xyz = bad_same.camera_xyz;
    assert!(matches!(
        optimize_visible_blocks(&plan, &surface, &[bad_same]),
        Err(SiteError::OutOfBounds { .. })
    ));

    let mut bad_fov = h3.clone();
    bad_fov.fov_y_deg = 175.0;
    assert!(matches!(
        optimize_visible_blocks(&plan, &surface, &[bad_fov]),
        Err(SiteError::OutOfBounds { .. })
    ));

    let mut bad_roi = h3;
    bad_roi.roi_uv = [0.9, 0.1, 0.2, 0.8];
    assert!(matches!(
        optimize_visible_blocks(&plan, &surface, &[bad_roi]),
        Err(SiteError::OutOfBounds { .. })
    ));
}
