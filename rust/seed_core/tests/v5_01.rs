use seed_core::horizon_refinement::{
    build_three_ring_horizon_budgeted, verify_cross_ring_seam, verify_quadtree_t_junctions,
    AtomicHorizonCommitState, HorizonBuildFailure, HorizonRingSpec, HorizonRingTelemetry,
    LandformDescriptor, RefinementContext, DEFAULT_ANCHOR_STALE_TOLERANCE_M, MAX_HORIZON_TRIANGLES,
    MAX_T_JUNCTION_DELTA_M,
};
use seed_core::world_gen::landforms::{LandformFeature, LandformGenerator};

const VOLCANO_CENTER: [f64; 2] = [-8941.288, -7859.1];
const VOLCANO_DIAMETER_M: f64 = 1102.1535;
const MACRO_NEAR_EYE: [f64; 3] = [-8756.451, 724.7163, -7713.682];
const MACRO_FAR_EYE: [f64; 3] = [-8224.888, 914.7802, -7004.931];

fn smoothstep(e0: f64, e1: f64, x: f64) -> f64 {
    let t = ((x - e0) / (e1 - e0)).clamp(0.0, 1.0);
    t * t * (3.0 - 2.0 * t)
}

/// Authoritative volcano + surrounding mountain massif heightfield centered on the live
/// `macro_near` volcanic caldera coordinate (`-8941.288, -7859.1`).
fn volcano_world_height(wx: f64, wz: f64) -> f64 {
    // Rich alpine background relief spanning all 3 rings so budget pressure is genuinely exercised.
    let mut h = 115.0
        + 48.0 * (wx * 0.0019).sin() * (wz * 0.0017).cos()
        + 22.0 * ((wx + wz) * 0.0042).cos()
        + 11.0 * ((wx - wz) * 0.0081).sin();

    // Primary volcanic stratocone + caldera rim plateau (5% of diameter).
    let vx = wx - VOLCANO_CENTER[0];
    let vz = wz - VOLCANO_CENTER[1];
    let r = vx.hypot(vz);
    let radius = VOLCANO_DIAMETER_M * 0.5;
    if r < radius * 1.35 {
        let rn = r / radius;
        let outer_flank = (1.0 - smoothstep(0.34, 1.25, rn)).powf(1.35) * 560.0;
        let caldera_drop = (1.0 - smoothstep(0.14, 0.24, rn)) * 210.0;
        let bench = if rn > 0.35 && rn < 1.0 {
            let phase = (outer_flank / 3.2).fract();
            (smoothstep(0.65, 0.92, phase) - 0.5) * 3.0
        } else {
            0.0
        };
        h += outer_flank - caldera_drop + bench;
    }

    // Secondary surrounding alpine ridge crests in Rings 2 & 3.
    let ridge_anchors = [
        (-7400.0, -9600.0, 290.0),
        (-10900.0, -7600.0, 310.0),
        (-8600.0, -5200.0, 260.0),
    ];
    for (rx0, rz0, amp) in ridge_anchors {
        let dx = wx - rx0;
        let dz = wz - rz0;
        let ridge_d = (dx * 0.6 + dz * 0.8).abs();
        let along = (-dx * 0.8 + dz * 0.6).abs();
        if ridge_d < 650.0 && along < 1200.0 {
            let env = (-((ridge_d / 180.0).powi(2))).exp() * (1.0 - smoothstep(550.0, 1200.0, along));
            h += amp * env * (1.0 - (ridge_d / 240.0).min(1.0) * 0.45);
        }
    }

    h
}

fn volcano_landforms() -> Vec<LandformDescriptor> {
    vec![
        LandformDescriptor::volcanic_caldera(
            "landform_v1_macro_volcano",
            VOLCANO_CENTER,
            VOLCANO_DIAMETER_M,
            0.24,
            0.05,
        ),
        LandformDescriptor {
            id: "ridge_ne_massif".to_owned(),
            generator: LandformGenerator::Glacial,
            center_xz_m: [-7400.0, -9600.0],
            diameter_m: 1100.0,
            caldera_inner_radius_frac: 0.0,
            caldera_outer_radius_frac: 0.0,
            features: vec![LandformFeature::Cirque, LandformFeature::Trough],
        },
        LandformDescriptor {
            id: "ridge_west_massif".to_owned(),
            generator: LandformGenerator::Erosion,
            center_xz_m: [-10900.0, -7600.0],
            diameter_m: 980.0,
            caldera_inner_radius_frac: 0.0,
            caldera_outer_radius_frac: 0.0,
            features: vec![LandformFeature::Mesa, LandformFeature::Canyon],
        },
    ]
}

#[test]
fn macro_near_macro_far_and_eight_volcano_azimuths_build_three_valid_rings_within_budget() {
    let specs = HorizonRingSpec::default_three_rings();
    let landforms = volcano_landforms();
    let mut viewpoints: Vec<(String, [f64; 3])> = vec![
        ("macro_near".to_owned(), MACRO_NEAR_EYE),
        ("macro_far".to_owned(), MACRO_FAR_EYE),
    ];
    for i in 0..8 {
        let ang = (i as f64) * std::f64::consts::TAU / 8.0;
        let dist = if i % 2 == 0 { 190.0 } else { 640.0 };
        let wx = VOLCANO_CENTER[0] + ang.cos() * dist;
        let wz = VOLCANO_CENTER[1] + ang.sin() * dist;
        let wy = volcano_world_height(wx, wz) + 85.0;
        viewpoints.push((format!("azimuth_{}", i * 45), [wx, wy, wz]));
    }
    assert_eq!(viewpoints.len(), 10);

    let mut commit_state = AtomicHorizonCommitState::new(DEFAULT_ANCHOR_STALE_TOLERANCE_M);
    for (idx, (label, eye)) in viewpoints.iter().enumerate() {
        let ctx = RefinementContext {
            camera_pos: *eye,
            fov_y_deg: 59.0,
            screen_height_px: 1080.0,
            ..RefinementContext::default()
        };
        let outcome = commit_state.commit_attempt(
            &specs,
            &ctx,
            &landforms,
            MAX_HORIZON_TRIANGLES,
            &volcano_world_height,
        );
        assert!(
            outcome.ok && outcome.ready,
            "{label} failed atomic commit: {:?}",
            outcome
        );
        assert_eq!(outcome.ring_count, 3, "{label} must commit 3 rings");
        assert!(
            outcome.total_triangles >= 1 && outcome.total_triangles <= MAX_HORIZON_TRIANGLES,
            "{label} total triangles {} outside 1..={MAX_HORIZON_TRIANGLES}",
            outcome.total_triangles
        );
        assert!(outcome.failure_reason.is_empty());
        assert_eq!(outcome.generation, (idx as u64) + 1);
        assert_eq!(outcome.committed_generation, outcome.generation);
        assert!(outcome.anchor_matches_requested);
        assert!(commit_state.is_ready_for_anchor(*eye));

        let bundle = commit_state.live_bundle().expect("live bundle present");
        for r in 0..3 {
            let t = &outcome.ring_telemetry[r];
            assert_eq!(t.ring_index, (r + 1) as u8);
            assert!(t.requested_budget > 0, "{label} ring {} requested_budget > 0", r + 1);
            assert!(t.returned_triangles > 0, "{label} ring {} returned_triangles > 0", r + 1);
            assert!(t.failure_reason.is_empty());
            assert_eq!(t.generation, outcome.generation);
            assert_eq!(t.anchor, *eye);

            let tj = verify_quadtree_t_junctions(&bundle.rings[r]);
            assert!(
                tj.ok && tj.max_vertical_delta_m <= MAX_T_JUNCTION_DELTA_M,
                "{label} ring {} T-junction audit failed: {:?}",
                r + 1,
                tj
            );
        }

        let s12 = verify_cross_ring_seam(&bundle.rings[0], &bundle.rings[1], &volcano_world_height, 72);
        let s23 = verify_cross_ring_seam(&bundle.rings[1], &bundle.rings[2], &volcano_world_height, 72);
        assert!(
            s12.ok && s12.max_authoritative_height_delta_m <= MAX_T_JUNCTION_DELTA_M,
            "{label} Ring 1->2 seam failed: {:?}",
            s12
        );
        assert!(
            s23.ok && s23.max_authoritative_height_delta_m <= MAX_T_JUNCTION_DELTA_M,
            "{label} Ring 2->3 seam failed: {:?}",
            s23
        );
    }
}

#[test]
fn tight_budget_degrades_outer_ring_non_feature_first_while_preserving_caldera_and_ridges() {
    let specs = HorizonRingSpec::default_three_rings();
    let landforms = volcano_landforms();
    // Stand far enough from the volcano that the caldera sits inside Ring 2 / Ring 3 boundary
    // while Ring 3 covers broad background + distant ridges.
    let ctx = RefinementContext {
        camera_pos: [-7900.0, 260.0, -6800.0],
        fov_y_deg: 65.0,
        screen_height_px: 1080.0,
        error_threshold_px: 1.4,
        ..RefinementContext::default()
    };

    let full = build_three_ring_horizon_budgeted(
        &specs,
        &ctx,
        &landforms,
        MAX_HORIZON_TRIANGLES,
        1,
        &volcano_world_height,
    )
    .expect("full budget build succeeds");

    // Choose a tight budget strictly below the unconstrained build so degradation MUST activate.
    let tight_budget = (full.total_triangles * 65 / 100).max(16_000).min(55_000);
    let tight = build_three_ring_horizon_budgeted(
        &specs,
        &ctx,
        &landforms,
        tight_budget,
        2,
        &volcano_world_height,
    )
    .expect("tight budget build must succeed via outer-first non-feature degradation");

    assert!(
        tight.total_triangles >= 1 && tight.total_triangles <= tight_budget,
        "tight total {} must fit within {tight_budget}",
        tight.total_triangles
    );
    assert!(
        tight.degradation_passes > 0,
        "tight budget must trigger degradation passes"
    );
    assert_eq!(
        tight.outer_first_degraded_rings.first().copied(),
        Some(3),
        "Ring 3 (outermost) must degrade FIRST before inner rings (got {:?})",
        tight.outer_first_degraded_rings
    );

    // Every ring must remain non-empty, crack-free, and preserve caldera rim & ridge features.
    let mut total_inner_rim = 0usize;
    let mut total_outer_rim = 0usize;
    let mut total_ridges = 0usize;
    for r in 0..3 {
        assert!(
            tight.rings[r].total_triangle_count > 0,
            "ring {} must never be silently dropped to 0 triangles",
            r + 1
        );
        assert_eq!(
            tight.ring_telemetry[r].returned_triangles,
            tight.rings[r].total_triangle_count
        );
        assert!(tight.ring_telemetry[r].failure_reason.is_empty());
        total_inner_rim += tight.ring_telemetry[r].caldera_inner_rim_leaves;
        total_outer_rim += tight.ring_telemetry[r].caldera_outer_rim_leaves;
        total_ridges += tight.ring_telemetry[r].ridge_crest_leaves;

        let tj = verify_quadtree_t_junctions(&tight.rings[r]);
        assert!(
            tj.ok && tj.balance_violations == 0 && tj.missing_midpoint_edges == 0,
            "tight ring {} broke 2:1 balance or T-junctions: {:?}",
            r + 1,
            tj
        );
    }
    assert!(
        total_inner_rim >= 4 && total_outer_rim >= 4,
        "volcanic caldera inner ({total_inner_rim}) & outer ({total_outer_rim}) rim leaves must be preserved under tight budget"
    );
    assert!(
        total_ridges >= 1,
        "ridge/cliff silhouette leaves must remain preserved under tight budget"
    );
}

#[test]
fn atomic_commit_retains_previous_rings_blocks_empty_and_rejects_stale_anchor() {
    let specs = HorizonRingSpec::default_three_rings();
    let landforms = volcano_landforms();
    let mut state = AtomicHorizonCommitState::new(DEFAULT_ANCHOR_STALE_TOLERANCE_M);

    // 1. Empty initial state can NEVER report ready == true.
    assert!(!state.is_ready());
    assert!(!state.is_ready_for_anchor(MACRO_FAR_EYE));
    assert!(!state.last_failure_reason().is_empty());

    // 2. Commit valid 3-ring set at macro_far.
    let far_ctx = RefinementContext {
        camera_pos: MACRO_FAR_EYE,
        ..RefinementContext::default()
    };
    let ok_far = state.commit_attempt(
        &specs,
        &far_ctx,
        &landforms,
        MAX_HORIZON_TRIANGLES,
        &volcano_world_height,
    );
    assert!(ok_far.ok && ok_far.ready);
    assert_eq!(ok_far.ring_count, 3);
    assert!(state.is_ready_for_anchor(MACRO_FAR_EYE));
    let committed_gen_1 = state.committed_generation();
    let committed_tris_1 = state.live_bundle().unwrap().total_triangles;

    // 3. Stale-anchor guard: previous rings at macro_far MUST NOT pass as ready for macro_near!
    assert!(
        !state.is_ready_for_anchor(MACRO_NEAR_EYE),
        "stale-anchor rings from macro_far must NEVER report ready for macro_near"
    );

    // 4. Inject a Ring 3 failure at macro_near:
    //    - Previous valid 3-ring set at macro_far MUST be retained unchanged
    //    - ready MUST become false with non-empty failure_reason
    //    - committed_anchor MUST remain macro_far (NOT overwritten with macro_near!)
    let injected_fail = HorizonBuildFailure {
        failure_reason: "injected_ring3_failure".to_owned(),
        failed_rings: vec![3],
        ring_telemetry: [
            HorizonRingTelemetry::failed(1, 24_000, "", 2, MACRO_NEAR_EYE),
            HorizonRingTelemetry::failed(2, 34_000, "", 2, MACRO_NEAR_EYE),
            HorizonRingTelemetry::failed(3, 62_000, "injected_ring3_failure", 2, MACRO_NEAR_EYE),
        ],
        generation: 2,
        anchor: MACRO_NEAR_EYE,
    };
    let fail_out = state.commit_bundle_result(MACRO_NEAR_EYE, Err(injected_fail));
    assert!(!fail_out.ok);
    assert!(!fail_out.ready);
    assert_eq!(fail_out.failure_reason, "injected_ring3_failure");
    assert_eq!(fail_out.ring_count, 0);
    assert_eq!(fail_out.total_triangles, 0);
    assert!(fail_out.retained_previous_rings);
    assert!(!fail_out.anchor_matches_requested);
    assert_eq!(fail_out.committed_generation, committed_gen_1);
    assert_eq!(fail_out.committed_anchor, Some(MACRO_FAR_EYE));
    assert_eq!(fail_out.ring_telemetry[2].failure_reason, "injected_ring3_failure");
    assert!(!state.is_ready());
    assert!(!state.is_ready_for_anchor(MACRO_NEAR_EYE));
    assert!(!state.is_ready_for_anchor(MACRO_FAR_EYE));
    assert_eq!(
        state.live_bundle().expect("previous bundle retained").total_triangles,
        committed_tris_1
    );

    // 5. Inject a poisoned bundle where Ring 2 has 0 triangles -> MUST be rejected (never empty success!).
    let mut poisoned = build_three_ring_horizon_budgeted(
        &specs,
        &far_ctx,
        &landforms,
        MAX_HORIZON_TRIANGLES,
        3,
        &volcano_world_height,
    )
    .expect("base build succeeds");
    poisoned.rings[1].total_triangle_count = 0;
    poisoned.rings[1].indices.clear();
    let empty_ring_out = state.commit_bundle_result(MACRO_NEAR_EYE, Ok(poisoned));
    assert!(!empty_ring_out.ok && !empty_ring_out.ready);
    assert!(empty_ring_out.failure_reason.contains("empty_ring_2"));
    assert!(empty_ring_out.retained_previous_rings);
    assert_eq!(state.committed_generation(), committed_gen_1);

    // 6. Non-finite height sample and impossible budget must fail cleanly and retain previous rings.
    let nan_out = state.commit_attempt(
        &specs,
        &RefinementContext {
            camera_pos: MACRO_NEAR_EYE,
            ..RefinementContext::default()
        },
        &landforms,
        MAX_HORIZON_TRIANGLES,
        &|_x, _z| f64::NAN,
    );
    assert!(!nan_out.ok && !nan_out.ready);
    assert_eq!(nan_out.failure_reason, "non_finite_height_sample");
    assert!(nan_out.retained_previous_rings);

    let tiny_out = state.commit_attempt(
        &specs,
        &RefinementContext {
            camera_pos: MACRO_NEAR_EYE,
            ..RefinementContext::default()
        },
        &landforms,
        10,
        &volcano_world_height,
    );
    assert!(!tiny_out.ok && !tiny_out.ready);
    assert!(!tiny_out.failure_reason.is_empty());
    assert!(tiny_out.retained_previous_rings);

    // 7. Subsequent valid commit at macro_near recovers cleanly and advances committed_anchor.
    let near_ctx = RefinementContext {
        camera_pos: MACRO_NEAR_EYE,
        ..RefinementContext::default()
    };
    let recover = state.commit_attempt(
        &specs,
        &near_ctx,
        &landforms,
        MAX_HORIZON_TRIANGLES,
        &volcano_world_height,
    );
    assert!(recover.ok && recover.ready);
    assert_eq!(recover.ring_count, 3);
    assert!(recover.anchor_matches_requested);
    assert_eq!(state.committed_anchor(), Some(MACRO_NEAR_EYE));
    assert!(state.is_ready_for_anchor(MACRO_NEAR_EYE));
    assert!(!state.is_ready_for_anchor(MACRO_FAR_EYE));
}
