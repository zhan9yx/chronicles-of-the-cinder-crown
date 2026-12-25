//! V5-09 (`Giant Retaining Walls, Foundations & Terraced Strata`) acceptance suite.
//!
//! Proves all 5 mandatory V5-09 quantitative acceptance criteria across
//! `seed_core::relief::retaining`, `seed_core::relief::foundation`, and
//! `seed_core::relief::columns::site_grading`:
//! 1. Maximum continuous unarticulated bare wall run `<= 6.0 m`.
//! 2. `100%` of exposed walls `> 3.8 m` have explicit multi-tier / arcade / terrace / infill
//!    articulation (`unarticulated_tall_walls == 0`).
//! 3. Foundation-to-terrain gap `<= 25 mm` (`<= 50 Q`).
//! 4. Doorway / passable arcade clear headroom `>= 2.2 m` (`>= 4400 Q`), with zero solid
//!    collider blocking passable apertures.
//! 5. Floating walls / unsupported overhangs `== 0`, with unified structural, grading,
//!    collision, stair, doorway, and navigation geometry + mature catalog kit reuse.

use std::path::Path;

use seed_core::relief::columns::parse_relief_site_plan_v05;
use seed_core::relief::columns::site_grading::{
    GradingConfig, ParcelConstraint, ParcelEdgeStyle, RoadPointQ, RoadSection,
    RoadTransitionProfile, TerracedStrataConfig, V5_STRATA_MAX_GAP_Q,
    V5_STRATA_MAX_UNARTICULATED_RUN_M, solve_terraced_strata_grading,
};
use seed_core::relief::foundation::{
    BearingLimits, MacroFieldSurfaceQuery, SEMI_BASEMENT_DOOR_HEIGHT_Q,
    V5_FOUNDATION_MAX_GAP_Q, V5_FOUNDATION_MAX_UNARTICULATED_RUN_M,
    V5_FOUNDATION_MIN_HEADROOM_Q, audit_plinth_articulation, audit_v07_foundation_articulation,
    recommend_foundation_kit_assets, solve_building_seat, solve_plinth_with_geometry,
};
use seed_core::relief::orography::OrographyField;
use seed_core::relief::parcels::solve_parcels;
use seed_core::relief::retaining::{
    RetainingBayKind, RetainingRunCategory, RetainingWallDetail, TallWallResolutionKind,
    V5_MAX_FOUNDATION_GAP_Q, V5_MAX_UNARTICULATED_WALL_RUN_M, V5_MIN_OPENING_HEADROOM_Q,
    V5_TALL_WALL_THRESHOLD_Q, audit_retaining_articulation_plan,
    audit_retaining_wall_articulation, build_retaining_runs_with_details,
    retaining_runs_digest, retaining_runs_preserve_underbridge_clearances,
    solve_retaining_wall_articulation,
};
use seed_core::relief::site_contract::{
    BearingEdge, BearingHit, BearingProbe, BearingSourceKind, BoundsXZ, BuildingSeat, EntrancePort,
    PointQ, SiteError, SiteSample, SiteSurface, SupportMode, SurfaceClass, SurfaceLayer,
};
use seed_core::relief::streets::solve_streets;
use seed_core::relief::{
    BoundaryMode, BuildingBindingSpec, FoundationRuleSpec, LithologyId, MacroField, MacroSample,
    PLINTH_EMBED_Q, ProtectedGeometry, ProtectedVolume, Q, ReliefMaterialId, ReliefSitePlan,
    RetainingWallRun, SolvedParcel, StreetKind, meters_to_q,
};

const REAL_PILOT_JSON: &str = include_str!("../../../godot/data/capital_relief_v05.json");

struct SlopedTestSurface {
    origin_y_m: f64,
    slope_z: f64,
}

impl SlopedTestSurface {
    fn eval_y(&self, z_m: f64) -> f64 {
        self.origin_y_m + z_m * self.slope_z
    }
}

impl SiteSurface for SlopedTestSurface {
    fn sample(&self, _x_q: Q, z_q: Q, _layer: SurfaceLayer) -> Result<SiteSample, SiteError> {
        let y_q = meters_to_q(self.eval_y(z_q.to_meters()))?;
        let nz = -self.slope_z;
        let len = (1.0 + nz * nz).sqrt();
        Ok(SiteSample {
            natural_y_q: y_q,
            engineered_y_q: y_q,
            normal: [0.0, (1.0 / len) as f32, (nz / len) as f32],
            slope: self.slope_z.abs() as f32,
            curvature: 0.0,
            moisture: 0.2,
            material: SurfaceClass::Limestone,
            road_distance_m: 10.0,
            shore_distance_m: 100.0,
            owner_id: 1,
            revision: 509,
        })
    }

    fn bearing_below(&self, probe: BearingProbe) -> Result<BearingHit, SiteError> {
        let y_q = meters_to_q(self.eval_y(probe.z_q.to_meters()))?;
        if y_q > probe.start_y_q {
            return Err(SiteError::UnsupportedBearing {
                id: "sloped_test_surface".to_string(),
                reason: "surface above start_y_q".to_string(),
            });
        }
        if probe.start_y_q.0.saturating_sub(y_q.0) > probe.max_drop_q.0 {
            return Err(SiteError::UnsupportedBearing {
                id: "sloped_test_surface".to_string(),
                reason: "drop exceeds max_drop_q".to_string(),
            });
        }
        Ok(BearingHit {
            y_q,
            normal: [0.0, 1.0, 0.0],
            material: SurfaceClass::Limestone,
            hit_source: BearingSourceKind::EngineeredColumn,
            layer: probe.layer,
            owner_id: 1,
            span_index: 0,
            solid_thickness_q: Q(32_000),
            clearance_above_q: Q(200_000),
            revision: 509,
        })
    }
}

struct SlopeMacroField {
    origin_y_m: f64,
    slope_z: f64,
}

impl MacroField for SlopeMacroField {
    fn sample_macro(&self, _x: f64, z: f64) -> MacroSample {
        MacroSample {
            elevation: self.origin_y_m + z * self.slope_z,
            ridge_weight: 0.2,
            cliff_mask: 0.2,
            lithology: LithologyId::Limestone,
            fault_offset: 0.0,
            strata_phase: 0.25,
            slope_2m: self.slope_z.abs() as f32,
            slope_6m: self.slope_z.abs() as f32,
            wetness: 0.2,
            boundary_mode: BoundaryMode::WalkableBank,
        }
    }
}

fn make_synthetic_retaining_run(
    id: &str,
    length_m: f64,
    exposed_h_m: f64,
    category: RetainingRunCategory,
) -> (RetainingWallRun, RetainingWallDetail) {
    let segs = (length_m / 4.0).ceil().max(1.0) as usize;
    let base_ground_y = 10.0;
    let base_embed_y = base_ground_y - PLINTH_EMBED_Q.to_meters();
    let top_y = base_ground_y + exposed_h_m;

    let mut pts = Vec::with_capacity(segs + 1);
    let mut tops = Vec::with_capacity(segs + 1);
    let mut bases = Vec::with_capacity(segs + 1);
    for i in 0..=segs {
        let x = length_m * (i as f64) / (segs as f64);
        pts.push([meters_to_q(x).unwrap(), Q::ZERO]);
        tops.push(meters_to_q(top_y).unwrap());
        bases.push(meters_to_q(base_embed_y).unwrap());
    }

    let run = RetainingWallRun {
        id: id.to_string(),
        mode: BoundaryMode::RetainingWall,
        points_xz_q: pts,
        top_y_q: tops,
        base_y_q: bases,
        thickness_q: Q(2_400), // 1.2 m
        material: ReliefMaterialId::RETAINING_MASONRY,
        has_buttresses: exposed_h_m >= 2.5,
        drain_weep_interval_m: 3.0,
        owner_id: 9001,
    };
    let mut detail = RetainingWallDetail {
        run_id: id.to_string(),
        category,
        max_height_q: meters_to_q(top_y - base_embed_y).unwrap(),
        total_length_m: length_m,
        parapet: None,
        buttresses: Vec::new(),
        weep_holes: Vec::new(),
        module_hint: "mc13_coursed_masonry_retaining_wall".to_string(),
        arcade_facade: None,
        articulation: None,
    };
    detail.articulation = Some(solve_retaining_wall_articulation(&run, &detail));
    (run, detail)
}

#[test]
fn v5_09_retaining_wall_height_and_span_sweep_enforces_all_five_hard_gates() {
    let cases = [
        ("rw_low_short", 4.5, 1.2, RetainingRunCategory::ParcelToStreetStep),
        ("rw_mid_long", 28.0, 3.2, RetainingRunCategory::ClimbingStreetWall),
        ("rw_tall_short", 8.0, 4.5, RetainingRunCategory::ParcelToParcelStep),
        ("rw_tall_mid", 16.0, 8.4, RetainingRunCategory::ExplicitCliffWall),
        ("rw_colossal", 48.0, 15.6, RetainingRunCategory::ExplicitCliffWall),
        ("rw_mega_cliff", 96.0, 28.0, RetainingRunCategory::ExplicitCliffWall),
        ("rw_bridge_abut", 12.0, 6.2, RetainingRunCategory::BridgeAbutment),
    ];

    for (id, len_m, exp_h_m, cat) in cases {
        let (run, detail) = make_synthetic_retaining_run(id, len_m, exp_h_m, cat);
        let plan = detail.articulation.as_ref().expect("articulation populated");
        let audit = audit_retaining_wall_articulation(&run, &detail);

        assert!(
            audit.ok,
            "retaining '{id}' (len={len_m}m, h={exp_h_m}m) failed V5-09 audit: {:?}",
            audit.failures
        );
        assert!(
            audit.max_unarticulated_run_m <= V5_MAX_UNARTICULATED_WALL_RUN_M + 1e-6,
            "retaining '{id}' bare run {:.2}m > 6.0m",
            audit.max_unarticulated_run_m
        );
        assert_eq!(audit.unarticulated_tall_walls, 0, "retaining '{id}' unarticulated tall wall");
        assert!(audit.max_gap_q <= V5_MAX_FOUNDATION_GAP_Q, "retaining '{id}' gap > 25mm");
        assert_eq!(audit.floating_wall_count, 0, "retaining '{id}' floating walls");
        assert_eq!(audit.unsupported_overhang_count, 0, "retaining '{id}' unsupported overhangs");
        assert_eq!(audit.blocked_opening_count, 0, "retaining '{id}' blocked passable openings");
        assert!(audit.collision_matches_geometry, "retaining '{id}' collision mismatch");
        assert!(plan.dry_drainage_verified, "retaining '{id}' must keep drainage dry");

        if exp_h_m > 3.8 {
            assert!(
                plan.tiers.len() >= 2,
                "tall wall '{id}' ({exp_h_m}m) must resolve into >= 2 tiers, got {}",
                plan.tiers.len()
            );
            assert!(
                plan.tall_wall_resolutions
                    .contains(&TallWallResolutionKind::MultiTierTerrace),
                "tall wall '{id}' missing MultiTierTerrace resolution"
            );
            assert!(
                plan.tiers.iter().all(|t| t.supported_by_lower_tier),
                "tall wall '{id}' has unsupported tier"
            );
            // Verify passable arcades have >= 2.2m headroom and non-blocking split collision!
            let passable_bays: Vec<_> = plan.bays.iter().filter(|b| b.passable).collect();
            if !passable_bays.is_empty() {
                assert!(
                    audit.min_opening_headroom_q >= V5_MIN_OPENING_HEADROOM_Q,
                    "tall wall '{id}' arcade headroom {:.2}m < 2.20m",
                    audit.min_opening_headroom_q.to_meters()
                );
            }
            assert!(
                plan.bays.iter().any(|b| matches!(
                    b.kind,
                    RetainingBayKind::PassableArcade
                        | RetainingBayKind::StreetfrontInfillBay
                        | RetainingBayKind::PlanterTerraceBay
                )),
                "tall wall '{id}' lacks architectural bay articulation"
            );
        }

        if len_m >= 10.0 && exp_h_m >= 1.8 {
            assert!(
                !plan.stairs.is_empty(),
                "long wall '{id}' ({len_m}m) should include integrated masonry stair flight"
            );
            assert_eq!(plan.stairs[0].riser_q, Q(375), "stair riser must be 0.1875m");
            assert_eq!(plan.stairs[0].tread_q, Q(750), "stair tread must be 0.375m");
            assert!(
                plan.nav_surfaces
                    .iter()
                    .any(|n| n.kind == "integrated_stair_flight" && n.walkable),
                "integrated stair missing walkable nav surface"
            );
        }

        assert!(
            plan.kit_asset_ids
                .iter()
                .any(|k| k.starts_with("fnd_edge_") || k.starts_with("sw_conn_") || k.starts_with("u_sec_")),
            "retaining '{id}' must bind verified catalog kit assets"
        );
    }
}

#[test]
fn v5_09_real_capital_pilot_retaining_walls_zero_bare_tall_walls_and_deterministic() {
    let plan: ReliefSitePlan =
        parse_relief_site_plan_v05(REAL_PILOT_JSON).expect("parse capital_relief_v05.json");
    let field = OrographyField::new(509, plan.clone());
    let streets = solve_streets(&plan, &field);
    let parcels = solve_parcels(&plan, &field, &streets);

    let pairs = build_retaining_runs_with_details(&plan, &parcels, &streets, &field);
    assert!(!pairs.is_empty(), "pilot site plan must emit retaining runs");

    let runs_only: Vec<_> = pairs.iter().map(|(r, _)| r.clone()).collect();
    assert!(
        retaining_runs_preserve_underbridge_clearances(&runs_only, &streets, &field),
        "retaining runs must preserve all underbridge clearances"
    );

    let mut tall_count = 0usize;
    let mut max_unart_run = 0.0_f64;
    let mut min_headroom_q = Q::MAX;

    for (run, detail) in &pairs {
        let art = detail
            .articulation
            .as_ref()
            .expect("every emitted retaining run must carry V5-09 articulation");
        let audit = audit_retaining_wall_articulation(run, detail);
        assert!(
            audit.ok,
            "capital pilot retaining run '{}' failed V5-09 audit: {:?}",
            run.id, audit.failures
        );
        max_unart_run = max_unart_run.max(audit.max_unarticulated_run_m);
        assert_eq!(audit.unarticulated_tall_walls, 0);
        assert!(audit.max_gap_q <= V5_MAX_FOUNDATION_GAP_Q);
        assert_eq!(audit.floating_wall_count, 0);
        assert_eq!(audit.unsupported_overhang_count, 0);
        assert_eq!(audit.blocked_opening_count, 0);
        if art.max_exposed_height_q > V5_TALL_WALL_THRESHOLD_Q {
            tall_count += 1;
            assert!(art.tiers.len() >= 2);
        }
        if audit.min_opening_headroom_q > Q::ZERO {
            min_headroom_q = min_headroom_q.min(audit.min_opening_headroom_q);
            assert!(audit.min_opening_headroom_q >= V5_MIN_OPENING_HEADROOM_Q);
        }
    }

    assert!(
        max_unart_run <= V5_MAX_UNARTICULATED_WALL_RUN_M + 1e-6,
        "pilot max bare run {:.2}m > 6.0m",
        max_unart_run
    );
    assert!(tall_count > 0, "pilot must exercise tall (> 3.8m) retaining walls");

    // Reversed parcel input order produces bit-identical retaining digest.
    let mut rev_parcels = parcels.clone();
    rev_parcels.parcels.reverse();
    let pairs_rev = build_retaining_runs_with_details(&plan, &rev_parcels, &streets, &field);
    let runs_rev: Vec<_> = pairs_rev.iter().map(|(r, _)| r.clone()).collect();
    assert_eq!(retaining_runs_digest(&runs_only), retaining_runs_digest(&runs_rev));
    assert_eq!(pairs.len(), pairs_rev.len());
    let _ = Path::new("godot/data/capital_relief_v05.json");
}

#[test]
fn v5_09_foundation_articulation_headroom_gap_and_collision_unity() {
    assert!(
        SEMI_BASEMENT_DOOR_HEIGHT_Q >= V5_FOUNDATION_MIN_HEADROOM_Q,
        "SEMI_BASEMENT_DOOR_HEIGHT_Q ({}) must be >= 2.2m (4400 Q)",
        SEMI_BASEMENT_DOOR_HEIGHT_Q.0
    );

    let limits = BearingLimits::default();

    let std_edges = vec![
        BearingEdge::standard(0, 1),
        BearingEdge::standard(1, 2),
        BearingEdge::standard(2, 3),
        BearingEdge::standard(3, 0),
    ];

    // 1. Long LowPlinth (14m span, 0.8m fill) must get rhythmic pilasters <= 6.0m!
    let low_surf = SlopedTestSurface { origin_y_m: 10.0, slope_z: -0.05 };
    let low_seat = BuildingSeat {
        placement_id: "v5_09_long_low_plinth".to_string(),
        footprint: vec![
            PointQ::from_meters(-7.0, -4.0).unwrap(),
            PointQ::from_meters(7.0, -4.0).unwrap(),
            PointQ::from_meters(7.0, 4.0).unwrap(),
            PointQ::from_meters(-7.0, 4.0).unwrap(),
        ],
        bearing_edges: std_edges.clone(),
        floor_y_q: meters_to_q(10.6).unwrap(),
        support_mode: SupportMode::Adaptive,
        entrances: vec![EntrancePort {
            id: "door_0".to_string(),
            position_xz: PointQ::from_meters(0.0, 4.0).unwrap(),
            threshold_y_q: meters_to_q(10.6).unwrap(),
            outward_dir_xz: [0.0, 1.0],
            width_q: Q(3_200),
            clear_height_q: Q(4_400),
            required_landing_depth_q: Q(2_400),
            required: true,
        }],
        protected_openings: Vec::new(),
    };
    let low_plan = solve_building_seat(&low_seat, &low_surf, &limits).expect("solve long low plinth");
    let low_audit = audit_v07_foundation_articulation(&low_plan);
    assert!(low_audit.ok, "long low plinth failed V5-09 audit: {:?}", low_audit.failures);
    assert!(low_audit.max_unarticulated_run_m <= V5_FOUNDATION_MAX_UNARTICULATED_RUN_M + 1e-6);
    assert!(low_audit.max_gap_q <= V5_FOUNDATION_MAX_GAP_Q);
    assert!(low_audit.collision_matches_walls);

    // 2. SemiBasement (> 3.8m downhill exposure) must have doorway headroom >= 2.20m + segmentation!
    let sb_surf = SlopedTestSurface { origin_y_m: 18.0, slope_z: -0.45 };
    let sb_seat = BuildingSeat {
        placement_id: "v5_09_semi_basement".to_string(),
        footprint: vec![
            PointQ::from_meters(-6.0, -4.0).unwrap(),
            PointQ::from_meters(6.0, -4.0).unwrap(),
            PointQ::from_meters(6.0, 4.0).unwrap(),
            PointQ::from_meters(-6.0, 4.0).unwrap(),
        ],
        bearing_edges: std_edges.clone(),
        floor_y_q: meters_to_q(20.2).unwrap(),
        support_mode: SupportMode::Adaptive,
        entrances: vec![EntrancePort {
            id: "door_sb".to_string(),
            position_xz: PointQ::from_meters(0.0, -4.0).unwrap(),
            threshold_y_q: meters_to_q(20.2).unwrap(),
            outward_dir_xz: [0.0, -1.0],
            width_q: Q(3_200),
            clear_height_q: Q(4_400),
            required_landing_depth_q: Q(2_400),
            required: true,
        }],
        protected_openings: Vec::new(),
    };
    let sb_plan = solve_building_seat(&sb_seat, &sb_surf, &limits).expect("solve semi_basement");
    let sb_audit = audit_v07_foundation_articulation(&sb_plan);
    assert!(sb_audit.ok, "semi_basement failed V5-09 audit: {:?}", sb_audit.failures);
    assert_eq!(sb_audit.unarticulated_tall_walls, 0);
    assert!(
        sb_audit.min_opening_headroom_q >= V5_FOUNDATION_MIN_HEADROOM_Q,
        "semi_basement doorway headroom {:.2}m < 2.20m",
        sb_audit.min_opening_headroom_q.to_meters()
    );
    assert!(sb_audit.max_gap_q <= V5_FOUNDATION_MAX_GAP_Q);
    assert!(sb_audit.collision_matches_walls);

    // 3. VaultedArcade (> 6.0m downhill exposure) must have passable vault headroom >= 2.20m!
    let va_surf = SlopedTestSurface { origin_y_m: 16.0, slope_z: -0.75 };
    let va_seat = BuildingSeat {
        placement_id: "v5_09_vaulted_arcade".to_string(),
        footprint: vec![
            PointQ::from_meters(-8.0, -4.0).unwrap(),
            PointQ::from_meters(8.0, -4.0).unwrap(),
            PointQ::from_meters(8.0, 4.0).unwrap(),
            PointQ::from_meters(-8.0, 4.0).unwrap(),
        ],
        bearing_edges: std_edges,
        floor_y_q: meters_to_q(20.5).unwrap(),
        support_mode: SupportMode::VaultedArcade,
        entrances: vec![EntrancePort {
            id: "door_va".to_string(),
            position_xz: PointQ::from_meters(0.0, -4.0).unwrap(),
            threshold_y_q: meters_to_q(20.5).unwrap(),
            outward_dir_xz: [0.0, -1.0],
            width_q: Q(3_200),
            clear_height_q: Q(4_400),
            required_landing_depth_q: Q(2_400),
            required: true,
        }],
        protected_openings: Vec::new(),
    };
    let va_plan = solve_building_seat(&va_seat, &va_surf, &limits).expect("solve vaulted arcade");
    let va_audit = audit_v07_foundation_articulation(&va_plan);
    assert!(va_audit.ok, "vaulted_arcade failed V5-09 audit: {:?}", va_audit.failures);
    assert_eq!(va_audit.unarticulated_tall_walls, 0);
    assert!(va_audit.min_opening_headroom_q >= V5_FOUNDATION_MIN_HEADROOM_Q);
    assert!(va_audit.max_unarticulated_run_m <= V5_FOUNDATION_MAX_UNARTICULATED_RUN_M + 1e-6);
    assert!(va_audit.max_gap_q <= V5_FOUNDATION_MAX_GAP_Q);
    assert!(va_audit.collision_matches_walls);

    // 4. Legacy v0.5 solve_plinth_with_geometry also enforces >= 2.2m doorway headroom & zero gap!
    let macro_f = SlopeMacroField { origin_y_m: 18.0, slope_z: -0.40 };
    let query = MacroFieldSurfaceQuery::new(&macro_f);
    let plan_stub: ReliefSitePlan = parse_relief_site_plan_v05(REAL_PILOT_JSON).unwrap();
    let parcel_v5 = SolvedParcel {
        parcel_id: "p_v5_sb".to_string(),
        polygon_xz: vec![[-6.0, -4.0], [6.0, -4.0], [6.0, 4.0], [-6.0, 4.0]],
        elevation_q: meters_to_q(20.0).unwrap(),
        terrace_tier: 2,
        frontage_edge: 0,
        foundation_rule: FoundationRuleSpec::default(),
        cut_fill_m3: 0.0,
        cut_m3: 0.0,
        fill_m3: 0.0,
        entrance_xyz_q: [Q::ZERO, meters_to_q(20.0).unwrap(), meters_to_q(-4.0).unwrap()],
        locked: false,
        owner_id: 71004,
    };
    let binding_v5 = BuildingBindingSpec {
        placement_id: "v5_09_legacy_sb".to_string(),
        entry_id: "test_house".to_string(),
        parcel_id: "p_v5_sb".to_string(),
        entrance_socket: "back".to_string(),
        rotation_deg: 0.0,
        locked: false,
        footprint_xz_m: Some([12.0, 8.0]),
    };
    let (sol, geom) =
        solve_plinth_with_geometry(&binding_v5, &parcel_v5, [12.0, 8.0], &query, &macro_f, &plan_stub, None);
    let leg_audit = audit_plinth_articulation(&sol, &geom);
    assert!(leg_audit.ok, "legacy semi_basement plinth failed V5-09 audit: {:?}", leg_audit.failures);
    assert!(leg_audit.min_opening_headroom_q >= V5_FOUNDATION_MIN_HEADROOM_Q);

    let kits = recommend_foundation_kit_assets(SupportMode::VaultedArcade, Q(12_000));
    assert!(kits.iter().any(|(p, _)| *p == "pack_foundation_edge_kit"));
    assert!(kits.iter().any(|(p, _)| *p == "pack_streetwall_connectors"));
    assert!(kits.iter().any(|(p, _)| *p == "pack_urban_section_kit"));
}

#[test]
fn v5_09_terraced_strata_site_grading_unifies_cut_fill_and_retaining_walls() {
    let natural = SlopedTestSurface { origin_y_m: 12.0, slope_z: -0.05 };
    let bounds = BoundsXZ::from_meters(-30.0, -30.0, 30.0, 30.0).unwrap();

    // Raised terrace parcel creating a 10.0m vertical retaining transition (> 3.8m!) over a 10.0m shoulder.
    let parcel = ParcelConstraint {
        id: "terrace/high_market_deck".to_string(),
        footprint: vec![
            PointQ::from_meters(-10.0, -10.0).unwrap(),
            PointQ::from_meters(10.0, -10.0).unwrap(),
            PointQ::from_meters(10.0, 10.0).unwrap(),
            PointQ::from_meters(-10.0, 10.0).unwrap(),
        ],
        target_y_q: meters_to_q(22.0).unwrap(),
        transition_width_q: meters_to_q(10.0).unwrap(),
        edge_style: ParcelEdgeStyle::RetainingWall,
        surface_class: SurfaceClass::AshlarMasonry,
        max_geologic_slope: 0.75,
        max_cut_depth_q: None,
        conflict_policy: Default::default(),
        locked: true,
        owner_id: 8001,
    };

    let road = RoadSection {
        id: "st_lower_quay".to_string(),
        kind: StreetKind::NormalStreet,
        centerline: vec![
            RoadPointQ::from_meters(-26.0, 11.0, 24.0).unwrap(),
            RoadPointQ::from_meters(26.0, 11.0, 24.0).unwrap(),
        ],
        width_q: meters_to_q(4.0).unwrap(),
        transition_width_q: meters_to_q(2.0).unwrap(),
        profile: RoadTransitionProfile::GrassSlope,
        layer: 0,
        surface_class: SurfaceClass::CobblePaving,
        max_geologic_slope: 0.65,
        max_walkable_step_q: Q(750),
        deck_thickness_q: Q(1_000),
        min_under_clearance_q: Q(4_800),
        conflict_policy: Default::default(),
        owner_id: 8002,
    };

    let pv = ProtectedVolume {
        id: "pv_sacred_spring".to_string(),
        kind: "spring_sanctuary".to_string(),
        geometry: ProtectedGeometry::BoxBounds([-26.0, -26.0, -18.0, -18.0]),
        min_y: 0.0,
        max_y: 30.0,
        clearance_m: 1.0,
        locked: true,
    };

    let g_cfg = GradingConfig::default();
    let s_cfg = TerracedStrataConfig::default();
    let (graded, report) = solve_terraced_strata_grading(
        &natural,
        bounds,
        &[road.clone()],
        &[parcel.clone()],
        &[pv.clone()],
        &g_cfg,
        &s_cfg,
    )
    .expect("terraced strata grading succeeds");

    assert!(report.ok, "terraced strata grading report must pass");
    assert!(report.tall_transitions_detected >= 1);
    assert_eq!(report.tall_transitions_terraced, report.tall_transitions_detected);
    assert_eq!(report.unarticulated_tall_walls, 0);
    assert!(report.modified_column_count > 0, "must bake terraced benches into GradingPlan columns");
    assert!(report.max_unarticulated_run_m <= V5_STRATA_MAX_UNARTICULATED_RUN_M + 1e-6);
    assert!(report.max_terrain_gap_q <= V5_STRATA_MAX_GAP_Q);
    assert_eq!(report.floating_wall_count, 0);
    assert_eq!(report.unsupported_overhang_count, 0);
    assert!(!report.wall_spans.is_empty());

    for ws in &report.wall_spans {
        assert!(ws.tier_count >= 3, "10m drop must terrace into >= 3 tiers, got {}", ws.tier_count);
        assert!(ws.max_unarticulated_run_m <= 6.0 + 1e-6);
        assert!(ws.collision_aligned && ws.nav_aligned);
        for b in &ws.benches {
            assert!(b.drop_q <= Q(7_600), "bench drop {:.2}m > 3.8m", b.drop_q.to_meters());
            assert!(b.setback_width_m >= 1.5 - 1e-6);
            assert!(b.walkable_nav_strip);
        }
    }

    // Protected volume must remain 100% verbatim unmodified!
    let pv_sample = graded
        .sample(meters_to_q(-22.0).unwrap(), meters_to_q(-22.0).unwrap(), SurfaceLayer::Engineered)
        .unwrap();
    assert_eq!(pv_sample.engineered_y_q, pv_sample.natural_y_q);
    assert!(graded.nodes.iter().any(|n| n.protected));

    // Determinism proof
    let (_graded2, report2) = solve_terraced_strata_grading(
        &natural,
        bounds,
        &[road],
        &[parcel],
        &[pv],
        &g_cfg,
        &s_cfg,
    )
    .expect("repeat terraced strata grading");
    assert_eq!(report.digest, report2.digest);
}

#[test]
fn v5_09_negative_fault_injection_auditors_reject_every_violation() {
    let (_run, detail) =
        make_synthetic_retaining_run("rw_neg_base", 16.0, 8.0, RetainingRunCategory::ExplicitCliffWall);
    let base_plan = detail.articulation.unwrap();
    assert!(audit_retaining_articulation_plan(&base_plan).ok);

    // 1. Bare wall run > 6.0 m -> REJECTED
    let mut bad_span = base_plan.clone();
    bad_span.max_unarticulated_run_m = 8.5;
    bad_span.bays[0].span_m = 8.5;
    assert!(!audit_retaining_articulation_plan(&bad_span).ok);

    // 2. Unarticulated tall wall > 3.8 m -> REJECTED
    let mut bad_tall = base_plan.clone();
    bad_tall.tall_wall_resolutions.clear();
    bad_tall.tiers.truncate(1);
    for b in &mut bad_tall.bays {
        b.kind = RetainingBayKind::ButtressedShaft;
        b.passable = false;
    }
    let tall_audit = audit_retaining_articulation_plan(&bad_tall);
    assert!(!tall_audit.ok);
    assert_eq!(tall_audit.unarticulated_tall_walls, 1);

    // 3. Foundation-to-terrain gap > 25 mm -> REJECTED
    let mut bad_gap = base_plan.clone();
    bad_gap.max_gap_q = Q(120); // 60 mm
    let gap_audit = audit_retaining_articulation_plan(&bad_gap);
    assert!(!gap_audit.ok);
    assert!(gap_audit.floating_wall_count >= 1);

    // 4. Passable arcade headroom < 2.2 m -> REJECTED
    let mut bad_head = base_plan.clone();
    let pass_bay = bad_head.bays.iter_mut().find(|b| b.passable).expect("has passable bay");
    pass_bay.clear_height_q = Q(3_700); // 1.85 m < 2.20 m
    assert!(!audit_retaining_articulation_plan(&bad_head).ok);

    // 5. Unsupported overhang -> REJECTED
    let mut bad_overhang = base_plan.clone();
    bad_overhang.tiers[1].supported_by_lower_tier = false;
    let ov_audit = audit_retaining_articulation_plan(&bad_overhang);
    assert!(!ov_audit.ok);
    assert!(ov_audit.unsupported_overhang_count >= 1);

    // 6. Solid collider blocking a passable arcade -> REJECTED
    let mut bad_blocker = base_plan.clone();
    let pb = bad_blocker.bays.iter().find(|b| b.passable).unwrap().clone();
    bad_blocker.collision_volumes.push(seed_core::relief::retaining::RetainingCollisionVolume {
        id: format!("{}_blocking_slab", pb.bay_id),
        kind: "bad_blocker".to_string(),
        start_xz_q: pb.start_xz_q,
        end_xz_q: pb.end_xz_q,
        lo_y_q: pb.base_y_q,
        hi_y_q: pb.top_y_q,
        thickness_q: Q(2_000),
        walkable_top: false,
    });
    let blk_audit = audit_retaining_articulation_plan(&bad_blocker);
    assert!(!blk_audit.ok);
    assert!(blk_audit.blocked_opening_count >= 1);
}
