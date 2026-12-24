use seed_core::horizon_refinement::{
    build_feature_preserving_ring, build_three_ring_horizon, classify_caldera_rim_zone,
    evaluate_cell_refinement, landform_feature_importance, verify_cross_ring_seam,
    verify_quadtree_t_junctions, FeaturePriorityKind, HeightStencil9, HorizonRingSpec,
    LandformDescriptor, RefinementContext, CALDERA_RIM_WIDTH_MAX_FRAC, CALDERA_RIM_WIDTH_MIN_FRAC,
    MAX_HORIZON_TRIANGLES, MAX_T_JUNCTION_DELTA_M,
};
use seed_core::world_gen::landforms::{LandformCatalog, LandformFeature, LandformGenerator};

fn smoothstep(e0: f64, e1: f64, x: f64) -> f64 {
    let t = ((x - e0) / (e1 - e0)).clamp(0.0, 1.0);
    t * t * (3.0 - 2.0 * t)
}

/// Authoritative synthetic test world with:
/// - Distant stratovolcano with real inner caldera wall, 5% rim plateau, and outer flanks
/// - Steep alpine ridge spine
/// - Coastal shoreline cliff drop into ocean
/// - Valley river incision
fn authoritative_world_height(wx: f64, wz: f64) -> f64 {
    // Gentle regional piedmont slope
    let mut h = 24.0 + 14.0 * (wx * 0.0014).sin() * (wz * 0.0012).cos();

    // Southern ocean + coastal cliff around z = +420m
    if wz > 280.0 {
        let coast_t = smoothstep(320.0, 480.0, wz);
        let cliff_lip = 38.0 * (-((wz - 330.0) / 36.0).powi(2)).exp();
        h = h * (1.0 - coast_t) + (-14.0) * coast_t + cliff_lip * (1.0 - coast_t);
    }

    // Incised valley river channel along x = -380m
    let d_river = (wx + 380.0).abs();
    if d_river < 120.0 && wz < 320.0 {
        let u = d_river / 42.0;
        h -= 18.0 * (-u * u).exp();
    }

    // Major volcanic caldera at (1200, -2100), diameter = 1200m (R = 600m)
    // Inner caldera wall lip at r = 0.24 * R (144m), outer rim crest at r = 0.34 * R (204m)
    // Rim plateau width = 60m = 5% of diameter (within Blueprint 3%-8% spec).
    let vx = wx - 1200.0;
    let vz = wz + 2100.0;
    let r = vx.hypot(vz);
    let radius = 600.0;
    if r < radius {
        let rn = r / radius;
        let outer_flank = (1.0 - smoothstep(0.34, 1.0, rn)).powf(1.45) * 340.0;
        // Distinct inner caldera collapse basin dropping sharply inside r = 0.24 * R
        let caldera_drop = (1.0 - smoothstep(0.14, 0.24, rn)) * 165.0;
        // Subtle 3m basalt flow benches on outer flanks
        let bench = if rn > 0.36 && rn < 0.88 {
            let phase = (outer_flank / 3.2).fract();
            (smoothstep(0.65, 0.92, phase) - 0.5) * 2.4
        } else {
            0.0
        };
        h += outer_flank - caldera_drop + bench;
    }

    // Sharp alpine ridge crest in NW Ring 2/3 around (-950, -1350)
    let rx = wx + 950.0;
    let rz = wz + 1350.0;
    let ridge_d = (rx * 0.6 + rz * 0.8).abs();
    let ridge_along = (-rx * 0.8 + rz * 0.6).abs();
    if ridge_d < 500.0 && ridge_along < 900.0 {
        let env = (-((ridge_d / 160.0).powi(2))).exp() * (1.0 - smoothstep(450.0, 900.0, ridge_along));
        let knife_crest = 240.0 * env * (1.0 - (ridge_d / 220.0).min(1.0) * 0.45);
        h += knife_crest;
    }

    h
}

#[test]
fn caldera_inner_and_outer_rims_are_both_classified_and_preserved() {
    let volcano = LandformDescriptor::volcanic_caldera(
        "volcano_cinder_spire",
        [1200.0, -2100.0],
        1200.0,
        0.24,
        0.05,
    );
    let rim_frac = volcano.rim_plateau_width_m() / volcano.diameter_m;
    assert!(
        (CALDERA_RIM_WIDTH_MIN_FRAC..=CALDERA_RIM_WIDTH_MAX_FRAC).contains(&rim_frac),
        "rim plateau fraction {rim_frac} must lie in 3%-8% of diameter"
    );

    // Inner rim at r = 0.24 * 600 = 144m east of center -> x = 1344, z = -2100
    let inner_cell = [1328.0, -2116.0, 1360.0, -2084.0];
    assert_eq!(
        classify_caldera_rim_zone(inner_cell, &volcano),
        Some(FeaturePriorityKind::VolcanicCalderaInnerRim),
        "inner caldera rim cell must be classified explicitly"
    );

    // Outer rim at r = 0.34 * 600 = 204m east of center -> x = 1404, z = -2100
    let outer_cell = [1392.0, -2116.0, 1424.0, -2084.0];
    assert_eq!(
        classify_caldera_rim_zone(outer_cell, &volcano),
        Some(FeaturePriorityKind::VolcanicCalderaOuterRim),
        "outer caldera rim cell must be classified explicitly"
    );

    // Build Ring 3 containing the distant volcano and assert BOTH inner and outer rim leaves are refined.
    let specs = HorizonRingSpec::default_three_rings();
    let ctx = RefinementContext {
        camera_pos: [0.0, 48.0, 0.0],
        ..RefinementContext::default()
    };
    let ring3 = build_feature_preserving_ring(
        &specs[2],
        &ctx,
        &[volcano.clone()],
        &authoritative_world_height,
    );

    assert!(
        ring3.caldera_inner_rim_leaves >= 8,
        "expected >= 8 refined leaves preserving inner caldera rim, got {}",
        ring3.caldera_inner_rim_leaves
    );
    assert!(
        ring3.caldera_outer_rim_leaves >= 8,
        "expected >= 8 refined leaves preserving outer caldera rim, got {}",
        ring3.caldera_outer_rim_leaves
    );

    // Verify inner and outer rim leaves reach finer subdivision than root cells (depth >= 2).
    let mut inner_max_depth = 0u8;
    let mut outer_max_depth = 0u8;
    for k in &ring3.leaves {
        let step = ring3.root_step_m / f64::from(1_u32 << k.depth);
        let x0 = ring3.anchor_xz[0] + f64::from(k.ix) * step;
        let z0 = ring3.anchor_xz[1] + f64::from(k.iz) * step;
        let bounds = [x0, z0, x0 + step, z0 + step];
        match classify_caldera_rim_zone(bounds, &volcano) {
            Some(FeaturePriorityKind::VolcanicCalderaInnerRim) => {
                inner_max_depth = inner_max_depth.max(k.depth);
            }
            Some(FeaturePriorityKind::VolcanicCalderaOuterRim) => {
                outer_max_depth = outer_max_depth.max(k.depth);
            }
            _ => {}
        }
    }
    assert!(
        inner_max_depth >= 3,
        "inner caldera rim must refine deeply (depth >= 3), got {inner_max_depth}"
    );
    assert!(
        outer_max_depth >= 3,
        "outer caldera rim must refine deeply (depth >= 3), got {outer_max_depth}"
    );
}

#[test]
fn curvature_and_seven_family_features_outrank_smooth_slopes() {
    let ctx = RefinementContext {
        camera_pos: [0.0, 45.0, 0.0],
        fov_y_deg: 72.0,
        screen_height_px: 1080.0,
        error_threshold_px: 1.85,
        min_step_m: 12.0,
        base_step_m: 48.0,
    };
    let bounds = [1400.0, -1400.0, 1496.0, -1304.0];

    let smooth_slope = HeightStencil9 {
        h00: 100.0,
        h10: 112.0,
        h11: 118.0,
        h01: 106.0,
        hc: 109.0,
        hn: 106.0,
        hs: 112.0,
        hw: 103.0,
        he: 115.0,
    };
    let sharp_ridge = HeightStencil9 {
        h00: 180.0,
        h10: 182.0,
        h11: 184.0,
        h01: 181.0,
        hc: 238.0,
        hn: 226.0,
        hs: 224.0,
        hw: 184.0,
        he: 186.0,
    };
    let shoreline_cliff = HeightStencil9 {
        h00: -4.0,
        h10: -3.0,
        h11: 42.0,
        h01: 38.0,
        hc: 16.0,
        hn: -3.5,
        hs: 40.0,
        hw: 12.0,
        he: 18.0,
    };

    let s_smooth = evaluate_cell_refinement(bounds, 96.0, 1, 5, &smooth_slope, &ctx, &[], false);
    let s_ridge = evaluate_cell_refinement(bounds, 96.0, 1, 5, &sharp_ridge, &ctx, &[], false);
    let s_shore = evaluate_cell_refinement(bounds, 96.0, 1, 5, &shoreline_cliff, &ctx, &[], false);
    let s_river = evaluate_cell_refinement(bounds, 96.0, 1, 5, &smooth_slope, &ctx, &[], true);

    assert!(
        s_ridge.combined_priority > s_smooth.combined_priority * 4.0,
        "sharp ridge curvature priority ({}) must strongly exceed smooth slope ({})",
        s_ridge.combined_priority,
        s_smooth.combined_priority
    );
    assert!(
        s_shore.combined_priority > s_smooth.combined_priority * 3.0,
        "shoreline cliff priority ({}) must strongly exceed smooth slope ({})",
        s_shore.combined_priority,
        s_smooth.combined_priority
    );
    assert!(
        s_river.combined_priority > s_smooth.combined_priority,
        "riverbank cells must prioritize above flat background"
    );

    // Every one of the 7 geological landform families must carry a distinct > 1.0 importance weight.
    let all_families = [
        (LandformGenerator::Volcanic, vec![LandformFeature::Caldera]),
        (LandformGenerator::Impact, vec![LandformFeature::RaisedRim]),
        (LandformGenerator::Erosion, vec![LandformFeature::Mesa]),
        (LandformGenerator::Karst, vec![LandformFeature::Towers]),
        (LandformGenerator::Glacial, vec![LandformFeature::Cirque]),
        (LandformGenerator::Coastal, vec![LandformFeature::SeaCliffs]),
        (LandformGenerator::Hydrothermal, vec![LandformFeature::Terraces]),
    ];
    for (gen, feats) in &all_families {
        let w = landform_feature_importance(*gen, feats);
        assert!(
            w >= 1.80,
            "landform family {:?} must receive elevated refinement weight >= 1.80, got {w}",
            gen
        );
    }

    // Verify seamless LandformDescriptor construction from real authored LandformCatalog recipes.
    let catalog = LandformCatalog::repository().expect("load authored landform catalog");
    let first_recipe = catalog.recipes().next().expect("catalog has recipes");
    let inst = first_recipe
        .instantiate(202604, [1500.0, -1800.0])
        .expect("instantiate landform");
    let desc = LandformDescriptor::from_instance(&inst);
    assert_eq!(desc.id, inst.id());
    assert_eq!(desc.generator, inst.generator());
    assert!((desc.diameter_m - inst.diameter_m()).abs() < 1e-6);
}

#[test]
fn three_ring_horizon_has_zero_t_junctions_zero_cross_ring_cracks_and_respects_120k_budget() {
    let specs = HorizonRingSpec::default_three_rings();
    let ctx = RefinementContext {
        camera_pos: [0.0, 48.0, 0.0],
        fov_y_deg: 72.0,
        screen_height_px: 1080.0,
        error_threshold_px: 1.85,
        min_step_m: 12.0,
        base_step_m: 48.0,
    };
    let landforms = vec![
        LandformDescriptor::volcanic_caldera(
            "volcano_cinder_spire",
            [1200.0, -2100.0],
            1200.0,
            0.24,
            0.05,
        ),
        LandformDescriptor {
            id: "glacial_nw_cirque".to_owned(),
            generator: LandformGenerator::Glacial,
            center_xz_m: [-950.0, -1350.0],
            diameter_m: 900.0,
            caldera_inner_radius_frac: 0.0,
            caldera_outer_radius_frac: 0.0,
            features: vec![LandformFeature::Cirque, LandformFeature::Trough],
        },
        LandformDescriptor {
            id: "coastal_south_headland".to_owned(),
            generator: LandformGenerator::Coastal,
            center_xz_m: [180.0, 380.0],
            diameter_m: 420.0,
            caldera_inner_radius_frac: 0.0,
            caldera_outer_radius_frac: 0.0,
            features: vec![LandformFeature::SeaCliffs, LandformFeature::Headlands],
        },
    ];

    let rings = build_three_ring_horizon(&specs, &ctx, &landforms, &authoritative_world_height);
    let total_tris: usize = rings.iter().map(|r| r.total_triangle_count).sum();
    assert!(
        total_tris > 1_000 && total_tris <= MAX_HORIZON_TRIANGLES,
        "3-ring distant triangle total {total_tris} must be within 1..={MAX_HORIZON_TRIANGLES}"
    );

    let mut total_checked_edges = 0usize;
    for (ring, spec) in rings.iter().zip(specs.iter()) {
        assert!(
            ring.total_triangle_count <= spec.max_triangles,
            "Ring {} exceeded per-ring cap: {} > {}",
            ring.ring_index,
            ring.total_triangle_count,
            spec.max_triangles
        );
        let tj = verify_quadtree_t_junctions(ring);
        total_checked_edges += tj.checked_edges;
        assert!(
            tj.ok,
            "Ring {} failed T-junction/2:1 balance audit: {:?}",
            ring.ring_index, tj
        );
        assert_eq!(tj.balance_violations, 0);
        assert_eq!(tj.missing_midpoint_edges, 0);
        assert!(
            tj.max_vertical_delta_m <= MAX_T_JUNCTION_DELTA_M,
            "Ring {} max T-junction delta {}m > {}m",
            ring.ring_index,
            tj.max_vertical_delta_m,
            MAX_T_JUNCTION_DELTA_M
        );
    }
    assert!(
        total_checked_edges > 0,
        "adaptive multi-resolution quadtree must contain multi-level shared edges to audit"
    );

    // Verify cross-ring continuity across Ring 1 -> Ring 2 and Ring 2 -> Ring 3 boundaries.
    let seam_12 = verify_cross_ring_seam(&rings[0], &rings[1], &authoritative_world_height, 96);
    assert!(
        seam_12.ok,
        "Ring 1 -> Ring 2 cross-ring seam failed: {:?}",
        seam_12
    );
    assert_eq!(seam_12.uncovered_gap_count, 0);

    let seam_23 = verify_cross_ring_seam(&rings[1], &rings[2], &authoritative_world_height, 96);
    assert!(
        seam_23.ok,
        "Ring 2 -> Ring 3 cross-ring seam failed: {:?}",
        seam_23
    );
    assert_eq!(seam_23.uncovered_gap_count, 0);

    // Verify off-origin camera where Ring 1 (32m), Ring 2 (128m), and Ring 3 (384m) snapped
    // anchors diverge maximally still achieves 0 cross-ring cracks and <= 120k tris.
    let off_ctx = RefinementContext {
        camera_pos: [-204.0, 44.0, -548.0],
        ..ctx
    };
    let off_rings = build_three_ring_horizon(&specs, &off_ctx, &landforms, &authoritative_world_height);
    let off_total: usize = off_rings.iter().map(|r| r.total_triangle_count).sum();
    assert!(off_total <= MAX_HORIZON_TRIANGLES);
    let off_s12 = verify_cross_ring_seam(&off_rings[0], &off_rings[1], &authoritative_world_height, 96);
    let off_s23 = verify_cross_ring_seam(&off_rings[1], &off_rings[2], &authoritative_world_height, 96);
    assert!(off_s12.ok && off_s12.uncovered_gap_count == 0, "off-origin Ring 1->2 seam failed: {:?}", off_s12);
    assert!(off_s23.ok && off_s23.uncovered_gap_count == 0, "off-origin Ring 2->3 seam failed: {:?}", off_s23);
}
