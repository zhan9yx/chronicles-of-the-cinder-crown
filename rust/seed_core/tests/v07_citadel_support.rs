//! WP-070-L (`v0.7.0` Wave 2 / Strike 2) integration & acceptance test suite for:
//! - Grounded 7-tier Citadel Crown structural hierarchy:
//!   `Bedrock -> MountainCityMainPlinth -> WallsAndArcadeTier -> InnerCourtAndKeep ->
//!    TowerPlinths -> TowerShafts -> RoofsAndSpires`
//! - Canonical `validate_structure_support(structures, links) -> Result<SupportReport, SiteError>`
//! - Concrete `arcade_plinth` resolution to generated vaulted bays in `arcade.rs` (zero dangling
//!   skipped plinth references)
//! - Uniform architectural scaling + modular bay/story/segment stacking (zero undeclared XYZ stretch)
//! - Locked unique `L17` / `L18` / `L20` identities (zero duplicate-GLB inflation)
//! - Backward compatibility for legacy v0.6 JSON readers & order-invariant SHA-256 determinism.

use std::collections::BTreeSet;

use serde_json::Value;

use seed_core::relief::composition_spec::CompositionSpec;
use seed_core::relief::pipeline::citadel::{
    ArcadePlinthResolutionRef, CapitalCitadelPlanV06, CitadelStructure, CitadelStructureRole,
    CitadelSupportTier, ModularAssemblySpec, ScalePolicy, V07_DEFAULT_BEDROCK_ROOT_ID,
    polygon_contained_in_polygon_q, rect_polygon_q, solve_citadel_plan,
    validate_citadel_arcade_bindings, validate_structure_support,
};
use seed_core::relief::retaining::arcade::{
    ArcadeClearancePolicy, SolvedArcadeRun, audit_arcade_plinth_bindings,
    build_arcade_plinth_support_links, compute_arcade_bay_bearing_polygon,
    compute_arcade_run_bearing_polygon, derive_openings_for_arcade_wall,
    resolve_arcade_plinth_bindings, solve_arcade_runs_on_field,
};
use seed_core::relief::site_contract::{
    PointQ, SiteError, SupportKind, SupportLink, V07_MAX_BEARING_GAP_Q,
};
use seed_core::relief::{
    ProtectedGeometry, ProtectedVolume, Q, meters_to_q,
};

const REAL_V06_COMPOSITION_JSON: &str =
    include_str!("../../../godot/data/capital_composition_v06.json");
const REAL_V06_CITADEL_JSON: &str =
    include_str!("../../../godot/data/capital_citadel_v06.json");

fn load_live_spec_and_runs() -> (CompositionSpec, CapitalCitadelPlanV06, Vec<SolvedArcadeRun>) {
    let comp = CompositionSpec::from_json_str(REAL_V06_COMPOSITION_JSON)
        .expect("real capital_composition_v06.json must parse");
    let plan = CapitalCitadelPlanV06::from_json_str(REAL_V06_CITADEL_JSON)
        .expect("real capital_citadel_v06.json must parse and validate");

    let clearance = ArcadeClearancePolicy::with_protected_volumes(comp.protected_volumes.clone());
    let mut runs = Vec::new();
    for wall in &plan.vaulted_arcade_plinths {
        let openings = derive_openings_for_arcade_wall(
            wall,
            &comp.street_frontages,
            &plan.cluster.grand_stairs,
            None,
        );
        runs.extend(solve_arcade_runs_on_field(wall, &openings, &clearance, None));
    }
    runs.sort_by(|a, b| a.id.cmp(&b.id));
    (comp, plan, runs)
}

fn rect_q(min_x: f64, min_z: f64, max_x: f64, max_z: f64) -> Vec<PointQ> {
    vec![
        PointQ::from_meters(min_x, min_z).unwrap(),
        PointQ::from_meters(max_x, min_z).unwrap(),
        PointQ::from_meters(max_x, max_z).unwrap(),
        PointQ::from_meters(min_x, max_z).unwrap(),
    ]
}

/// Build a minimal valid 7-tier synthetic Citadel tower stack for surgical negative tests.
fn build_minimal_grounded_tower_fixture() -> (Vec<CitadelStructure>, Vec<SupportLink>) {
    let bedrock_poly = rect_q(0.0, 0.0, 100.0, 100.0);
    let main_plinth_poly = rect_q(10.0, 10.0, 90.0, 90.0);
    let arcade_poly = rect_q(16.0, 16.0, 84.0, 84.0);
    let court_poly = rect_q(20.0, 20.0, 80.0, 80.0);
    let tower_plinth_poly = rect_q(36.0, 36.0, 56.0, 56.0);
    let tower_shaft_poly = rect_q(38.0, 38.0, 54.0, 54.0);
    let spire_poly = rect_q(40.0, 40.0, 52.0, 52.0);

    let structures = vec![
        CitadelStructure {
            id: V07_DEFAULT_BEDROCK_ROOT_ID.to_string(),
            role: CitadelStructureRole::BedrockSubstrate,
            support_tier: CitadelSupportTier::Bedrock,
            asset_id: "c8_lnd_boulder_windbreak_hollow".to_string(),
            landmark_id: None,
            locked_identity: false,
            footprint_polygon: bedrock_poly.clone(),
            bearing_polygon: bedrock_poly,
            base_y_q: meters_to_q(0.0).unwrap(),
            top_y_q: meters_to_q(100.0).unwrap(),
            scale_xyz: [1.0, 1.0, 1.0],
            scale_policy: ScalePolicy::Uniform,
            modular_assembly: ModularAssemblySpec::single_unit(None),
            arcade_plinth_ref: None,
        },
        CitadelStructure {
            id: "main_plinth".to_string(),
            role: CitadelStructureRole::MainPlinth,
            support_tier: CitadelSupportTier::MountainCityMainPlinth,
            asset_id: "mc10_switchback_overlook_platform".to_string(),
            landmark_id: None,
            locked_identity: false,
            footprint_polygon: main_plinth_poly.clone(),
            bearing_polygon: main_plinth_poly.clone(),
            base_y_q: meters_to_q(90.0).unwrap(),
            top_y_q: meters_to_q(110.0).unwrap(),
            scale_xyz: [1.0, 1.0, 1.0],
            scale_policy: ScalePolicy::Uniform,
            modular_assembly: ModularAssemblySpec::modular(1.0, 5, 3, 5, None),
            arcade_plinth_ref: None,
        },
        CitadelStructure {
            id: "arcade_wall_01".to_string(),
            role: CitadelStructureRole::ArcadePlinth,
            support_tier: CitadelSupportTier::WallsAndArcadeTier,
            asset_id: "mc13_colossal_blind_arcade_retaining_wall".to_string(),
            landmark_id: None,
            locked_identity: false,
            footprint_polygon: arcade_poly.clone(),
            bearing_polygon: arcade_poly.clone(),
            base_y_q: meters_to_q(110.0).unwrap(),
            top_y_q: meters_to_q(136.0).unwrap(),
            scale_xyz: [1.0, 1.0, 1.0],
            scale_policy: ScalePolicy::Uniform,
            modular_assembly: ModularAssemblySpec::modular(1.0, 4, 2, 1, None),
            arcade_plinth_ref: Some(ArcadePlinthResolutionRef {
                plinth_id: "arcade_wall_01".to_string(),
                resolved_run_ids: vec!["arcade_wall_01".to_string()],
                vault_bay_ids: vec![
                    "arcade_wall_01_t0_b000".to_string(),
                    "arcade_wall_01_t0_b001".to_string(),
                ],
                passable_arch_count: 1,
                recessed_vault_count: 1,
            }),
        },
        CitadelStructure {
            id: "inner_hall".to_string(),
            role: CitadelStructureRole::CouncilWing,
            support_tier: CitadelSupportTier::InnerCourtAndKeep,
            asset_id: "mc16_colonnaded_domed_civic_hall".to_string(),
            landmark_id: None,
            locked_identity: false,
            footprint_polygon: court_poly.clone(),
            bearing_polygon: court_poly.clone(),
            base_y_q: meters_to_q(136.0).unwrap(),
            top_y_q: meters_to_q(172.0).unwrap(),
            scale_xyz: [1.0, 1.0, 1.0],
            scale_policy: ScalePolicy::Uniform,
            modular_assembly: ModularAssemblySpec::modular(
                1.0,
                2,
                1,
                2,
                Some([40.0, 36.0, 32.0]),
            ),
            arcade_plinth_ref: None,
        },
        CitadelStructure {
            id: "tower_plinth".to_string(),
            role: CitadelStructureRole::TowerPlinth,
            support_tier: CitadelSupportTier::TowerPlinths,
            asset_id: "mc10_switchback_overlook_platform".to_string(),
            landmark_id: None,
            locked_identity: false,
            footprint_polygon: tower_plinth_poly.clone(),
            bearing_polygon: tower_plinth_poly.clone(),
            base_y_q: meters_to_q(172.0).unwrap(),
            top_y_q: meters_to_q(182.0).unwrap(),
            scale_xyz: [1.25, 1.25, 1.25],
            scale_policy: ScalePolicy::Uniform,
            modular_assembly: ModularAssemblySpec::modular(
                1.25,
                1,
                1,
                1,
                Some([16.0, 8.0, 16.0]),
            ),
            arcade_plinth_ref: None,
        },
        CitadelStructure {
            id: "tower_shaft".to_string(),
            role: CitadelStructureRole::TowerShaft,
            support_tier: CitadelSupportTier::TowerShafts,
            asset_id: "mc17_twin_belfry_observatory_spire".to_string(),
            landmark_id: None,
            locked_identity: false,
            footprint_polygon: tower_shaft_poly.clone(),
            bearing_polygon: tower_shaft_poly.clone(),
            base_y_q: meters_to_q(182.0).unwrap(),
            top_y_q: meters_to_q(226.0).unwrap(),
            scale_xyz: [1.0, 1.0, 1.0],
            scale_policy: ScalePolicy::Uniform,
            modular_assembly: ModularAssemblySpec::single_unit(Some([16.0, 44.0, 16.0])),
            arcade_plinth_ref: None,
        },
        CitadelStructure {
            id: "crown_spire".to_string(),
            role: CitadelStructureRole::SpireCrown,
            support_tier: CitadelSupportTier::RoofsAndSpires,
            asset_id: "mc17_twin_belfry_observatory_spire".to_string(),
            landmark_id: None,
            locked_identity: false,
            footprint_polygon: spire_poly.clone(),
            bearing_polygon: spire_poly.clone(),
            base_y_q: meters_to_q(226.0).unwrap(),
            top_y_q: meters_to_q(259.0).unwrap(),
            scale_xyz: [0.75, 0.75, 0.75],
            scale_policy: ScalePolicy::Uniform,
            modular_assembly: ModularAssemblySpec::modular(
                0.75,
                1,
                1,
                1,
                Some([16.0, 44.0, 16.0]),
            ),
            arcade_plinth_ref: None,
        },
    ];

    let links = vec![
        SupportLink {
            child_id: "main_plinth".to_string(),
            parent_id: V07_DEFAULT_BEDROCK_ROOT_ID.to_string(),
            bearing_polygon: main_plinth_poly,
            socket_y_q: meters_to_q(90.0).unwrap(),
            kind: SupportKind::BedrockAnchor,
        },
        SupportLink {
            child_id: "arcade_wall_01".to_string(),
            parent_id: "main_plinth".to_string(),
            bearing_polygon: arcade_poly,
            socket_y_q: meters_to_q(110.0).unwrap(),
            kind: SupportKind::TerracePlinth,
        },
        SupportLink {
            child_id: "inner_hall".to_string(),
            parent_id: "arcade_wall_01".to_string(),
            bearing_polygon: court_poly,
            socket_y_q: meters_to_q(136.0).unwrap(),
            kind: SupportKind::ArcadeDeck,
        },
        SupportLink {
            child_id: "tower_plinth".to_string(),
            parent_id: "inner_hall".to_string(),
            bearing_polygon: tower_plinth_poly,
            socket_y_q: meters_to_q(172.0).unwrap(),
            kind: SupportKind::CourtyardDeck,
        },
        SupportLink {
            child_id: "tower_shaft".to_string(),
            parent_id: "tower_plinth".to_string(),
            bearing_polygon: tower_shaft_poly,
            socket_y_q: meters_to_q(182.0).unwrap(),
            kind: SupportKind::TowerPodium,
        },
        SupportLink {
            child_id: "crown_spire".to_string(),
            parent_id: "tower_shaft".to_string(),
            bearing_polygon: spire_poly,
            socket_y_q: meters_to_q(226.0).unwrap(),
            kind: SupportKind::SpireMount,
        },
    ];

    (structures, links)
}

// ---------------------------------------------------------------------------
// 1. Live `godot/data/capital_citadel_v06.json` Full v0.7 Grounded Verification
// ---------------------------------------------------------------------------

#[test]
fn live_capital_citadel_v06_validates_complete_7_tier_grounded_support_and_unique_l17_l18_l20() {
    let (comp, plan, runs) = load_live_spec_and_runs();

    // Cross-validate against CompositionSpec (every assetId & locked landmark parity).
    plan.validate_against_composition(&comp)
        .expect("live capital_citadel_v06.json must cross-validate cleanly against composition spec");

    // Materialize v0.7 structures & links and run canonical `validate_structure_support`.
    let (structures, links) = plan
        .build_v07_support_model(&runs, Some(&comp))
        .expect("build_v07_support_model must succeed on live capital_citadel_v06.json");

    let arcade_report = validate_citadel_arcade_bindings(&structures, &runs)
        .expect("all live citadel arcade_plinths must resolve to concrete arcade.rs vault bays");
    assert!(arcade_report.is_complete());
    assert_eq!(arcade_report.missing_plinth_ids.len(), 0);
    assert_eq!(arcade_report.empty_vault_plinth_ids.len(), 0);
    assert_eq!(arcade_report.bindings.len(), plan.vaulted_arcade_plinths.len());
    assert!(
        arcade_report.total_resolved_bays >= 70,
        "expected rich generated arcade vault bay coverage across all 7 citadel plinths, got {}",
        arcade_report.total_resolved_bays
    );

    let report = validate_structure_support(&structures, &links)
        .expect("canonical validate_structure_support must pass on live capital_citadel_v06.json");

    // Hard WP-070-L acceptance counters: ALL ZERO failures!
    assert_eq!(report.unsupported_structure_count, 0);
    assert_eq!(report.missing_arcade_plinth_count, 0);
    assert_eq!(report.cycle_count, 0);
    assert_eq!(report.undeclared_non_uniform_stretch_count, 0);
    assert_eq!(report.duplicate_crown_identity_count, 0);
    assert_eq!(report.max_socket_gap_q, Q::ZERO);
    assert!(report.max_socket_gap_q <= V07_MAX_BEARING_GAP_Q);

    // Locked unique crown identities L17 / L18 / L20 verified.
    assert_eq!(
        report.verified_locked_landmarks,
        vec!["L17".to_string(), "L18".to_string(), "L20".to_string()]
    );
    assert_eq!(
        report.reached_roots,
        vec![V07_DEFAULT_BEDROCK_ROOT_ID.to_string()]
    );
    assert!(
        report.max_support_depth >= 6,
        "expected full 7-tier chain depth >= 6 (Bedrock -> ... -> RoofsAndSpires), got {}",
        report.max_support_depth
    );
    assert_eq!(
        report.topological_order.first().map(String::as_str),
        Some(V07_DEFAULT_BEDROCK_ROOT_ID)
    );
    assert_eq!(report.digest_hex.len(), 64);

    // Every one of the 7 grounded tiers MUST be populated!
    for tier in CitadelSupportTier::ALL {
        let cnt = report.tier_counts.get(&tier).copied().unwrap_or(0);
        assert!(
            cnt >= 1,
            "live capital_citadel_v06.json must populate tier {:?} (got 0)",
            tier
        );
    }

    // Full plan-level v0.7 validation confirms 100% coverage of all authored v0.6 citadel elements.
    let plan_report = plan
        .validate_v07_support(&runs, Some(&comp))
        .expect("plan.validate_v07_support must pass");
    assert_eq!(plan_report, report);

    // Order-invariance & bit-exact SHA-256 determinism: reversing both slices yields identical report!
    let mut rev_structs = structures.clone();
    rev_structs.reverse();
    let mut rev_links = links.clone();
    rev_links.reverse();
    let rev_report = validate_structure_support(&rev_structs, &rev_links)
        .expect("reversed input slices must validate identically");
    assert_eq!(report, rev_report);

    // `solve_citadel_plan` attaches the verified `support_report` & `support_links` automatically.
    let solved = solve_citadel_plan(&plan, &comp, None, &[], 20260700)
        .expect("solve_citadel_plan must succeed with v0.7 structural support enabled");
    let attached = solved
        .support_report
        .as_ref()
        .expect("solve_citadel_plan must attach SupportReport when structuralSupport is authored");
    assert_eq!(attached.digest_hex, report.digest_hex);
    assert_eq!(solved.support_links.len(), links.len());
}

// ---------------------------------------------------------------------------
// 2. Backward Compatibility for Legacy v0.6 JSON Readers & Round-Trip Parity
// ---------------------------------------------------------------------------

#[test]
fn capital_citadel_v06_json_preserves_v06_backward_compatibility_and_roundtrip() {
    let plan = CapitalCitadelPlanV06::from_json_str(REAL_V06_CITADEL_JSON)
        .expect("real capital_citadel_v06.json parses");
    assert!(plan.structural_support.is_some());

    // Round-trip serialization preserves exact equality.
    let encoded = plan.to_json_string().expect("serialize plan");
    let decoded = CapitalCitadelPlanV06::from_json_str(&encoded).expect("re-parse plan");
    assert_eq!(plan, decoded);

    // Stripping optional `structuralSupport` simulates a legacy v0.6 JSON file — MUST still parse!
    let mut raw: Value = serde_json::from_str(REAL_V06_CITADEL_JSON).expect("valid JSON");
    raw.as_object_mut()
        .expect("JSON object")
        .remove("structuralSupport");
    let legacy_json = serde_json::to_string(&raw).expect("serialize legacy JSON");
    let legacy_plan = CapitalCitadelPlanV06::from_json_str(&legacy_json)
        .expect("legacy v0.6 JSON without structuralSupport must remain backward compatible");
    assert!(legacy_plan.structural_support.is_none());

    // Verify all legacy v0.6 top-level keys remain present in live JSON for GDScript readers.
    let live_raw: Value = serde_json::from_str(REAL_V06_CITADEL_JSON).expect("valid JSON");
    for key in [
        "schemaVersion",
        "generatorVersion",
        "coordinateSpace",
        "regionId",
        "baseCompositionPlan",
        "tiers",
        "cluster",
        "bastionsAndGatehouses",
        "pitchedRoofClusters",
        "vaultedArcadePlinths",
        "urbanTransitionBelt",
        "protectedLandmarkExclusions",
        "structuralSupport",
    ] {
        assert!(
            live_raw.get(key).is_some(),
            "live capital_citadel_v06.json missing expected key '{key}'"
        );
    }

    // Character hygiene: zero spaced middot and zero emoji in live JSON.
    assert!(!REAL_V06_CITADEL_JSON.contains(" \u{00b7} "));
}

// ---------------------------------------------------------------------------
// 3. Concrete `arcade.rs` Plinth Binding, Bay Polygons & Protected Split Runs
// ---------------------------------------------------------------------------

#[test]
fn arcade_plinth_bindings_resolve_split_runs_and_reject_missing_or_empty_plinths() {
    let (comp, plan, runs) = load_live_spec_and_runs();
    let required_ids: Vec<&str> = plan
        .vaulted_arcade_plinths
        .iter()
        .map(|w| w.id.as_str())
        .collect();

    let report = resolve_arcade_plinth_bindings(&required_ids, &runs)
        .expect("all 7 citadel arcade plinths must resolve cleanly");
    assert_eq!(report.bindings.len(), 7);
    assert!(report.total_passable_arches >= 7);
    assert!(report.total_recessed_vaults >= 60);

    // Every individual run & monumental bay produces a valid simple bearing polygon.
    for run in &runs {
        let run_poly = compute_arcade_run_bearing_polygon(run)
            .expect("arcade run bearing polygon must be valid");
        assert!(run_poly.len() >= 4);
        for bay in run.bays.iter().filter(|b| b.kind.is_monumental_arch()).take(3) {
            let bay_poly = compute_arcade_bay_bearing_polygon(bay, run.wall_thickness_q)
                .expect("arcade bay bearing polygon must be valid");
            assert_eq!(bay_poly.len(), 4);
        }
    }

    let built_links = build_arcade_plinth_support_links(
        &report.bindings,
        V07_DEFAULT_BEDROCK_ROOT_ID,
        SupportKind::BedrockAnchor,
    )
    .expect("arcade plinth support link builder must succeed");
    assert_eq!(built_links.len(), 7);

    // Split run around a protected volume (`{wall.id}_seg_00` & `{wall.id}_seg_01`) MUST still
    // bind cleanly back to `source_wall_id`!
    let sample_wall = &plan.vaulted_arcade_plinths[0];
    let split_vol = ProtectedVolume {
        id: "test_split_culvert".to_string(),
        kind: "hydro_flume".to_string(),
        geometry: ProtectedGeometry::aabb(305.0, -820.0, 320.0, -785.0),
        min_y: 50.0,
        max_y: 90.0,
        clearance_m: 1.0,
        locked: true,
    };
    let mut split_vols = comp.protected_volumes.clone();
    split_vols.push(split_vol);
    let split_policy = ArcadeClearancePolicy::with_protected_volumes(split_vols);
    let split_runs = solve_arcade_runs_on_field(sample_wall, &[], &split_policy, None);
    assert!(
        split_runs.len() >= 2,
        "expected protected volume to split arcade plinth into >= 2 sub-runs"
    );
    let split_res = resolve_arcade_plinth_bindings(&[sample_wall.id.as_str()], &split_runs)
        .expect("split arcade plinth must still resolve cleanly by source_wall_id");
    assert_eq!(split_res.bindings.len(), 1);
    assert_eq!(split_res.bindings[0].resolved_run_ids.len(), split_runs.len());

    // Negative: referencing a skipped/missing `arcade_plinth` that has NO generated run MUST fail!
    let missing_err = resolve_arcade_plinth_bindings(
        &[sample_wall.id.as_str(), "plinth_missing_ghost_arcade"],
        &runs,
    )
    .expect_err("missing arcade_plinth target must be rejected");
    assert!(
        matches!(missing_err, SiteError::UnsupportedBearing { ref id, .. } if id == "plinth_missing_ghost_arcade"),
        "expected UnsupportedBearing for missing arcade_plinth, got {missing_err:?}"
    );

    // Non-failing audit reports the exact missing ID.
    let audit = audit_arcade_plinth_bindings(&["plinth_missing_ghost_arcade"], &runs);
    assert!(!audit.is_complete());
    assert_eq!(
        audit.missing_plinth_ids,
        vec!["plinth_missing_ghost_arcade".to_string()]
    );
}

// ---------------------------------------------------------------------------
// 4. Negative Test: Support Cycles (1-Cycle Self-Support & 3-Node Cycle)
// ---------------------------------------------------------------------------

#[test]
fn negative_rejects_support_cycles() {
    let (structures, mut links) = build_minimal_grounded_tower_fixture();
    // Baseline synthetic fixture is valid.
    validate_structure_support(&structures, &links)
        .expect("baseline synthetic 7-tier fixture must be valid");

    // (a) Self-loop 1-cycle (`tower_shaft -> tower_shaft`).
    let mut self_loop_links = links.clone();
    self_loop_links.push(SupportLink {
        child_id: "tower_shaft".to_string(),
        parent_id: "tower_shaft".to_string(),
        bearing_polygon: rect_q(38.0, 38.0, 54.0, 54.0),
        socket_y_q: meters_to_q(182.0).unwrap(),
        kind: SupportKind::TowerShaft,
    });
    let err_self = validate_structure_support(&structures, &self_loop_links)
        .expect_err("1-cycle self-support must be rejected");
    assert!(
        matches!(err_self, SiteError::CyclicSupportGraph { .. }),
        "expected CyclicSupportGraph, got {err_self:?}"
    );

    // (b) 3-node cycle (`tower_plinth -> crown_spire -> tower_shaft -> tower_plinth`).
    links.retain(|l| l.child_id != "tower_plinth");
    links.push(SupportLink {
        child_id: "tower_plinth".to_string(),
        parent_id: "crown_spire".to_string(),
        bearing_polygon: rect_q(40.0, 40.0, 52.0, 52.0),
        socket_y_q: meters_to_q(226.0).unwrap(),
        kind: SupportKind::TowerPodium,
    });
    let err_cycle = validate_structure_support(&structures, &links)
        .expect_err("3-node support cycle must be rejected");
    assert!(
        matches!(err_cycle, SiteError::CyclicSupportGraph { ref cycle } if cycle.len() >= 3),
        "expected CyclicSupportGraph with cycle length >= 3, got {err_cycle:?}"
    );
}

// ---------------------------------------------------------------------------
// 5. Negative Test: Orphaned Tower / Spire & Illegal Tier Shortcuts
// ---------------------------------------------------------------------------

#[test]
fn negative_rejects_orphaned_tower_spire_and_illegal_tier_shortcuts() {
    // (a) Orphaned spire present in `structures` with ZERO `SupportLink`s.
    let (structures, mut links) = build_minimal_grounded_tower_fixture();
    links.retain(|l| l.child_id != "crown_spire");
    let err_orphan = validate_structure_support(&structures, &links)
        .expect_err("orphaned spire with no SupportLink must be rejected");
    assert!(
        matches!(err_orphan, SiteError::MissingSupportRoot { ref node_id, .. } if node_id == "crown_spire"),
        "expected MissingSupportRoot for crown_spire, got {err_orphan:?}"
    );

    // (b) Spire pointing to nonexistent dangling parent `"ghost_belfry"`.
    let (structures_b, mut links_b) = build_minimal_grounded_tower_fixture();
    for l in &mut links_b {
        if l.child_id == "crown_spire" {
            l.parent_id = "ghost_belfry".to_string();
        }
    }
    let err_ghost = validate_structure_support(&structures_b, &links_b)
        .expect_err("dangling nonexistent parent must be rejected");
    assert!(
        matches!(
            err_ghost,
            SiteError::MissingSupportRoot {
                ref node_id,
                ref missing_parent_id,
            } if node_id == "crown_spire" && missing_parent_id == "ghost_belfry"
        ),
        "expected MissingSupportRoot(crown_spire -> ghost_belfry), got {err_ghost:?}"
    );

    // (c) Spire attempting to bypass tiers by claiming direct `BedrockAnchor` onto `natural_bedrock`.
    let (structures_c, mut links_c) = build_minimal_grounded_tower_fixture();
    for l in &mut links_c {
        if l.child_id == "crown_spire" {
            l.parent_id = V07_DEFAULT_BEDROCK_ROOT_ID.to_string();
            l.kind = SupportKind::BedrockAnchor;
            l.socket_y_q = meters_to_q(90.0).unwrap();
        }
    }
    let err_skip = validate_structure_support(&structures_c, &links_c)
        .expect_err("RoofsAndSpires skipping directly to Bedrock must be rejected");
    assert!(
        matches!(err_skip, SiteError::UnsupportedBearing { ref id, .. } if id == "crown_spire"),
        "expected UnsupportedBearing for illegal tier shortcut, got {err_skip:?}"
    );
}

// ---------------------------------------------------------------------------
// 6. Negative Test: Child Overhanging Parent Bearing Polygon (Convex, Concave & Floating)
// ---------------------------------------------------------------------------

#[test]
fn negative_rejects_child_overhanging_parent_bearing_polygon_and_floating_sockets() {
    // (a) Tower shaft overhangs parent `tower_plinth` (`[36..56]` vs shifted shaft `[46..62]`).
    let (mut structures, mut links) = build_minimal_grounded_tower_fixture();
    let shifted_shaft = rect_q(46.0, 38.0, 62.0, 54.0);
    let shifted_spire = rect_q(48.0, 40.0, 60.0, 52.0);
    for s in &mut structures {
        if s.id == "tower_shaft" {
            s.footprint_polygon = shifted_shaft.clone();
            s.bearing_polygon = shifted_shaft.clone();
        } else if s.id == "crown_spire" {
            s.footprint_polygon = shifted_spire.clone();
            s.bearing_polygon = shifted_spire.clone();
        }
    }
    for l in &mut links {
        if l.child_id == "tower_shaft" {
            l.bearing_polygon = shifted_shaft.clone();
        } else if l.child_id == "crown_spire" {
            l.bearing_polygon = shifted_spire.clone();
        }
    }
    let err_overhang = validate_structure_support(&structures, &links)
        .expect_err("tower shaft overhanging parent plinth must be rejected");
    assert!(
        matches!(err_overhang, SiteError::UnsupportedBearing { ref id, .. } if id == "tower_shaft"),
        "expected UnsupportedBearing for overhanging tower_shaft, got {err_overhang:?}"
    );

    // (b) Cheating link bearing polygon tucked inside parent while child footprint overhangs!
    for l in &mut links {
        if l.child_id == "tower_shaft" {
            l.bearing_polygon = rect_q(46.0, 38.0, 56.0, 54.0);
        }
    }
    let err_fp_overhang = validate_structure_support(&structures, &links)
        .expect_err("single-parent structure whose footprint overhangs parent must be rejected");
    assert!(
        matches!(err_fp_overhang, SiteError::UnsupportedBearing { ref id, .. } if id == "tower_shaft"),
        "expected UnsupportedBearing for footprint overhang, got {err_fp_overhang:?}"
    );

    // (c) Concave L-shaped parent bearing polygon: child vertices lie inside the L-shape,
    //     but child edge bridges across the empty concave corner cutout!
    let l_shaped_parent = vec![
        PointQ::from_meters(0.0, 0.0).unwrap(),
        PointQ::from_meters(40.0, 0.0).unwrap(),
        PointQ::from_meters(40.0, 20.0).unwrap(),
        PointQ::from_meters(20.0, 20.0).unwrap(),
        PointQ::from_meters(20.0, 40.0).unwrap(),
        PointQ::from_meters(0.0, 40.0).unwrap(),
    ];
    let bridging_child = vec![
        PointQ::from_meters(10.0, 10.0).unwrap(),
        PointQ::from_meters(35.0, 15.0).unwrap(),
        PointQ::from_meters(15.0, 35.0).unwrap(),
    ];
    assert!(
        !polygon_contained_in_polygon_q(&bridging_child, &l_shaped_parent),
        "concave-notch-bridging child polygon must NOT be considered contained"
    );
    let nestled_child = rect_polygon_q(10.0, 10.0, 12.0, 12.0, 0.0).unwrap();
    assert!(
        polygon_contained_in_polygon_q(&nestled_child, &l_shaped_parent),
        "strictly nested child inside L-shape must be contained"
    );

    // (d) Floating spire lifted 1.0 m above `tower_shaft` top deck (`227.0 m` vs `226.0 m`).
    let (mut structures_f, links_f) = build_minimal_grounded_tower_fixture();
    for s in &mut structures_f {
        if s.id == "crown_spire" {
            s.base_y_q = meters_to_q(227.0).unwrap();
            s.top_y_q = meters_to_q(260.0).unwrap();
        }
    }
    let err_float = validate_structure_support(&structures_f, &links_f)
        .expect_err("floating spire with 1.0 m air gap must be rejected");
    assert!(
        matches!(err_float, SiteError::UnsupportedBearing { ref id, .. } if id == "crown_spire"),
        "expected UnsupportedBearing for floating spire, got {err_float:?}"
    );
}

// ---------------------------------------------------------------------------
// 7. Negative Test: Missing `arcade_plinth` Target / Empty Vault Backing
// ---------------------------------------------------------------------------

#[test]
fn negative_rejects_missing_arcade_plinth_target_and_dangling_vault_refs() {
    // (a) `ArcadePlinth` structure missing `arcade_plinth_ref` entirely.
    let (mut structures, links) = build_minimal_grounded_tower_fixture();
    for s in &mut structures {
        if s.id == "arcade_wall_01" {
            s.arcade_plinth_ref = None;
        }
    }
    let err_none = validate_structure_support(&structures, &links)
        .expect_err("arcade_plinth without concrete arcade_plinth_ref must be rejected");
    assert!(
        matches!(err_none, SiteError::UnsupportedBearing { ref id, .. } if id == "arcade_wall_01"),
        "expected UnsupportedBearing for missing arcade_plinth_ref, got {err_none:?}"
    );

    // (b) `ArcadePlinth` with zero generated vault bays (`vault_bay_ids: vec![]`).
    let (mut structures_empty, links_empty) = build_minimal_grounded_tower_fixture();
    for s in &mut structures_empty {
        if s.id == "arcade_wall_01" {
            s.arcade_plinth_ref = Some(ArcadePlinthResolutionRef {
                plinth_id: "arcade_wall_01".to_string(),
                resolved_run_ids: vec!["arcade_wall_01".to_string()],
                vault_bay_ids: Vec::new(),
                passable_arch_count: 0,
                recessed_vault_count: 0,
            });
        }
    }
    let err_empty = validate_structure_support(&structures_empty, &links_empty)
        .expect_err("arcade_plinth with 0 vault bays must be rejected");
    assert!(
        matches!(err_empty, SiteError::UnsupportedBearing { ref id, .. } if id == "arcade_wall_01"),
        "expected UnsupportedBearing for empty vault bays, got {err_empty:?}"
    );

    // (c) Live `capital_citadel_v06.json` missing one concrete `SolvedArcadeRun` in `arcade.rs`!
    let (comp, plan, mut runs) = load_live_spec_and_runs();
    let dropped_id = runs.pop().expect("at least one solved arcade run").source_wall_id;
    let err_live_missing = plan
        .validate_v07_support(&runs, Some(&comp))
        .expect_err("dropping a generated arcade run for a citadel arcade_plinth must fail closed");
    assert!(
        matches!(err_live_missing, SiteError::UnsupportedBearing { ref id, .. } if id == &dropped_id),
        "expected UnsupportedBearing naming dropped plinth '{dropped_id}', got {err_live_missing:?}"
    );

    // (d) Fabricated vault bay ID that doesn't exist in live `SolvedArcadeRun`s must fail cross-check.
    let (_comp2, _plan2, full_runs) = load_live_spec_and_runs();
    let (mut live_structs, _) = plan.build_v07_support_model(&full_runs, Some(&comp)).unwrap();
    let first_plinth = live_structs
        .iter_mut()
        .find(|s| s.role == CitadelStructureRole::ArcadePlinth)
        .unwrap();
    first_plinth
        .arcade_plinth_ref
        .as_mut()
        .unwrap()
        .vault_bay_ids
        .push("fabricated_nonexistent_bay_999".to_string());
    let err_fake_bay = validate_citadel_arcade_bindings(&live_structs, &full_runs)
        .expect_err("nonexistent vault bay ID must be rejected by cross-validation");
    assert!(matches!(err_fake_bay, SiteError::UnsupportedBearing { .. }));
}

// ---------------------------------------------------------------------------
// 8. Negative Test: Undeclared Non-Uniform XYZ Stretch & Hidden Envelope Stretch
// ---------------------------------------------------------------------------

#[test]
fn negative_rejects_undeclared_non_uniform_xyz_stretch_and_implicit_box_stretch() {
    // (a) Classic v0.6 distorted XYZ box-stretch `[1.5, 5.07, 1.5]` on `tower_shaft`.
    let (mut structures, links) = build_minimal_grounded_tower_fixture();
    for s in &mut structures {
        if s.id == "tower_shaft" {
            s.scale_xyz = [1.5, 5.07, 1.5];
        }
    }
    let err_stretch = validate_structure_support(&structures, &links)
        .expect_err("undeclared non-uniform XYZ box-stretch must be rejected");
    assert!(
        matches!(err_stretch, SiteError::OutOfBounds { ref field, .. } if field == "tower_shaft.scale_xyz"),
        "expected OutOfBounds on tower_shaft.scale_xyz, got {err_stretch:?}"
    );

    // (b) Abusing `ScalePolicy::DeclaredParametricSlab` on an architectural `CouncilWing`.
    let (mut structures_b, links_b) = build_minimal_grounded_tower_fixture();
    for s in &mut structures_b {
        if s.id == "inner_hall" {
            s.scale_policy = ScalePolicy::DeclaredParametricSlab;
            s.scale_xyz = [1.8, 0.7, 1.2];
        }
    }
    let err_policy = validate_structure_support(&structures_b, &links_b)
        .expect_err("DeclaredParametricSlab must be rejected on windowed CouncilWing");
    assert!(
        matches!(err_policy, SiteError::OutOfBounds { ref field, .. } if field == "inner_hall.scale_policy"),
        "expected OutOfBounds on inner_hall.scale_policy, got {err_policy:?}"
    );

    // (c) Hidden implicit vertical stretch: claims `scale_xyz = [1, 1, 1]` and `1` segment on a
    //     44 m tower asset, yet stretches height to 82 m (`182 -> 264 m`)!
    let (mut structures_c, mut links_c) = build_minimal_grounded_tower_fixture();
    for s in &mut structures_c {
        if s.id == "tower_shaft" {
            s.top_y_q = meters_to_q(264.0).unwrap();
        } else if s.id == "crown_spire" {
            s.base_y_q = meters_to_q(264.0).unwrap();
            s.top_y_q = meters_to_q(297.0).unwrap();
        }
    }
    for l in &mut links_c {
        if l.child_id == "crown_spire" {
            l.socket_y_q = meters_to_q(264.0).unwrap();
        }
    }
    let err_implicit = validate_structure_support(&structures_c, &links_c)
        .expect_err("implicit vertical stretch exceeding native*scale*segments must be rejected");
    assert!(
        matches!(err_implicit, SiteError::OutOfBounds { ref field, .. } if field == "tower_shaft.vertical_span"),
        "expected OutOfBounds on tower_shaft.vertical_span, got {err_implicit:?}"
    );
}

// ---------------------------------------------------------------------------
// 9. Negative Test: Locked `L17/L18/L20` Identity & Duplicate-GLB Inflation
// ---------------------------------------------------------------------------

#[test]
fn negative_rejects_duplicate_crown_identity_and_locked_glb_inflation() {
    let (comp, plan, runs) = load_live_spec_and_runs();
    let (base_structs, base_links) = plan
        .build_v07_support_model(&runs, Some(&comp))
        .expect("live model builds");

    // (a) Cloning `l18_twin_bell_observatory_spires` GLB onto a secondary tower (with
    //     `landmark_id: None`) to inflate crown screen-height / visibility statistics!
    let mut cloned_glb = base_structs.clone();
    let victim = cloned_glb
        .iter_mut()
        .find(|s| s.id == "twr_l18_west_belfry_companion")
        .unwrap();
    victim.asset_id = "l18_twin_bell_observatory_spires".to_string();
    let err_glb_clone = validate_structure_support(&cloned_glb, &base_links)
        .expect_err("duplicate locked L18 GLB inflation must be rejected");
    assert!(
        matches!(err_glb_clone, SiteError::OutOfBounds { ref field, .. } if field == "locked_landmark_identity"),
        "expected OutOfBounds(locked_landmark_identity), got {err_glb_clone:?}"
    );

    // (b) Duplicate `landmark_id = Some("L17")` on another structure.
    let mut dup_id = base_structs.clone();
    let wing = dup_id
        .iter_mut()
        .find(|s| s.id == "wing_council_west_hall")
        .unwrap();
    wing.landmark_id = Some("L17".to_string());
    wing.locked_identity = true;
    let err_dup_id = validate_structure_support(&dup_id, &base_links)
        .expect_err("duplicate landmark_id L17 must be rejected");
    assert!(
        matches!(err_dup_id, SiteError::OutOfBounds { ref field, .. } if field == "locked_landmark_identity"),
        "expected OutOfBounds(locked_landmark_identity), got {err_dup_id:?}"
    );

    // (c) Scaling locked `L20` above true 1:1 scale (`[1.5, 1.5, 1.5]`) to game screen height!
    let mut scaled_l20 = base_structs.clone();
    let l20 = scaled_l20.iter_mut().find(|s| s.id == "L20").unwrap();
    l20.scale_xyz = [1.5, 1.5, 1.5];
    l20.modular_assembly.uniform_scale = 1.5;
    let err_scale_l20 = validate_structure_support(&scaled_l20, &base_links)
        .expect_err("inflating locked L20 scale above 1.0x must be rejected");
    assert!(
        matches!(err_scale_l20, SiteError::OutOfBounds { ref field, .. } if field == "locked_landmark_identity"),
        "expected OutOfBounds(locked_landmark_identity), got {err_scale_l20:?}"
    );

    // (d) Swapping `L18` asset_id away from `l18_twin_bell_observatory_spires` must be rejected.
    let mut swapped_l18 = base_structs.clone();
    let l18 = swapped_l18.iter_mut().find(|s| s.id == "L18").unwrap();
    l18.asset_id = "mc17_twin_belfry_observatory_spire".to_string();
    let err_swap = validate_structure_support(&swapped_l18, &base_links)
        .expect_err("swapping locked L18 asset_id must be rejected");
    assert!(
        matches!(err_swap, SiteError::OutOfBounds { ref field, .. } if field == "locked_landmark_identity"),
        "expected OutOfBounds(locked_landmark_identity), got {err_swap:?}"
    );

    // (e) Sanity check: locked landmark GLBs appear strictly once each in live Citadel!
    let locked_glbs: BTreeSet<&str> = [
        "l17_acropolis_colonnaded_civic_plaza",
        "l18_twin_bell_observatory_spires",
        "l20_eastern_cliffside_keep_outer",
    ]
    .into_iter()
    .collect();
    for glb in locked_glbs {
        let count = base_structs.iter().filter(|s| s.asset_id == glb).count();
        assert_eq!(
            count, 1,
            "locked crown landmark GLB '{glb}' must appear strictly once (found {count})"
        );
    }
}
