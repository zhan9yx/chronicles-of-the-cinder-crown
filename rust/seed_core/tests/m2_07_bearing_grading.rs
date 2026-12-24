//! M2-07: Structural bearing graph, zero-float / zero-blocked-door building grading, and
//! Godot `NavigationServer3D` parity descriptor tests.

use std::collections::{BTreeMap, BTreeSet};

use seed_core::city_grading::{grade, grade_foundation_bearing, pilot_city_grading_plan, TerrainField};
use seed_core::complex_fit::{grade_complex_site, ComplexCell, ComplexDoorSpec, DoorFace};
use seed_core::relief::bearing_graph::*;
use seed_core::relief::{PointQ, SurfaceZone, Q};

/// Frozen parity digest shared with `godot/tests/headless_m2_07_city_navigation.gd`.
const EXPECTED_NAV_PARITY_DIGEST: &str = "f622f41b181bd4290da48b7affcb1a10be17e9702689d333e06d2b728d4fc3cd";

fn q(m: f64) -> i64 {
    (m * 2000.0).round() as i64
}

fn p(x: f64, z: f64) -> PointQ {
    PointQ::from_raw(q(x), q(z))
}

/// Street + sidewalk + frontage along `z < 9 m`; lots behind. `x < 16` rises 12 %,
/// `x >= 16` falls at `east_lot_fall` per metre.
fn site_sample(pt: PointQ, east_lot_fall: f64, cosmetic_seed: i64) -> Option<StructuralGroundSample> {
    let x = pt.x_q.0 as f64 / 2000.0;
    let z = pt.z_q.0 as f64 / 2000.0;
    if !(-1.0..=40.0).contains(&x) || !(-1.0..=20.0).contains(&z) {
        return None;
    }
    let base = 10.0 + 0.02 * x;
    let (y, zone) = if z < 4.6 {
        (base, SurfaceZone::Carriageway)
    } else if z < 4.9 {
        (base - 0.07, SurfaceZone::Gutter)
    } else if z < 5.05 {
        (base + 0.15, SurfaceZone::Curb)
    } else if z < 8.0 {
        (base + 0.15, SurfaceZone::Sidewalk)
    } else if z < 9.0 {
        (base + 0.15, SurfaceZone::Frontage)
    } else if x < 16.0 {
        (base + 0.15 + 0.12 * (z - 9.0), SurfaceZone::Natural)
    } else {
        (base + 0.15 - east_lot_fall * (z - 9.0), SurfaceZone::Natural)
    };
    let cosmetic = ((pt.x_q.0 * 31 + pt.z_q.0 * 17 + cosmetic_seed * 7919).rem_euclid(25) - 12) as i16;
    Some(StructuralGroundSample::new(Q(q(y)), zone).with_cosmetic(cosmetic))
}

fn site(cosmetic_seed: i64) -> impl StructuralGroundField {
    FnStructuralGround(move |pt| site_sample(pt, 0.25, cosmetic_seed))
}

fn rect(x0: f64, z0: f64, x1: f64, z1: f64) -> Vec<PointQ> {
    vec![p(x0, z0), p(x1, z0), p(x1, z1), p(x0, z1)]
}

fn building_a() -> BuildingBearingSpec {
    BuildingBearingSpec::single(
        "bldg_a_uphill",
        rect(3.0, 9.0, 12.0, 15.0),
        vec![DoorSpec::new("bldg_a_uphill#front", 0, p(7.5, 9.0), Q(q(1.4)))],
    )
}

fn building_b() -> BuildingBearingSpec {
    BuildingBearingSpec::single(
        "bldg_b_downhill",
        rect(19.0, 9.0, 28.0, 15.0),
        vec![DoorSpec::new("bldg_b_downhill#front", 0, p(23.5, 9.0), Q(q(1.4)))],
    )
    .with_sill_upstand(Q(q(0.6)))
}

fn street_obstacles() -> Vec<ClearanceObstacle> {
    vec![
        ClearanceObstacle::disk("lamp_a", ClearanceKind::Lamp, p(5.0, 6.0), Q(q(0.15)), Q(q(4.5))),
        ClearanceObstacle::disk("bollard_a1", ClearanceKind::Bollard, p(6.2, 7.5), Q(q(0.12)), Q(q(0.9))),
        ClearanceObstacle::disk("bollard_a2", ClearanceKind::Bollard, p(8.8, 7.5), Q(q(0.12)), Q(q(0.9))),
        ClearanceObstacle::disk("pillar_a_w", ClearanceKind::Pillar, p(4.0, 8.6), Q(q(0.2)), Q(q(3.5))),
        ClearanceObstacle::disk("pillar_a_e", ClearanceKind::Pillar, p(11.0, 8.6), Q(q(0.2)), Q(q(3.5))),
        ClearanceObstacle::disk("tree_b", ClearanceKind::Tree, p(25.5, 6.5), Q(q(0.4)), Q(q(6.0))),
    ]
}

fn assert_zero_defects(sol: &BuildingBearingSolution, audit: &BearingGradingAudit, policy: &BuildingGradingPolicy) {
    assert!(audit.ok, "audit failed for {}: {audit:?}", sol.building_id);
    assert!(audit.floating_corners.is_empty());
    assert_eq!(audit.floating_contacts, 0);
    assert!(audit.blocked_doors.is_empty());
    assert!(audit.overlaps.is_empty());
    assert!(audit.giant_plinths.is_empty());
    assert_eq!(sol.floating_corner_count + sol.blocked_door_count + sol.overlap_count, 0);
    assert_eq!(sol.corners().count(), 4);
    for c in &sol.contacts {
        assert!(c.footing_bottom_q <= c.ground_q, "footing above ground at {:?}", c.point);
        match c.footing {
            FootingKind::Flush => assert!(c.exposed_q.0.abs() <= policy.max_air_gap_q.0),
            FootingKind::Plinth => assert!(c.exposed_q <= policy.max_exposed_plinth_q),
            FootingKind::SteppedRetaining => {
                assert!(c.terrace_tiers >= 2);
                assert!(c.exposed_q <= policy.max_retaining_depth_q);
            }
            FootingKind::Embedded => assert!(-c.exposed_q.0 <= policy.max_exposed_plinth_q.0),
            FootingKind::CutRetaining => assert!(c.terrace_tiers >= 2),
        }
    }
    assert!(sol.max_exposed_face_q.0 <= policy.max_exposed_plinth_q.0.max(policy.max_terrace_rise_q.0));
    for t in &sol.terraces {
        assert!(t.tier_rise_q <= policy.max_terrace_rise_q);
        assert!(!t.tiers.is_empty());
    }
}

#[test]
fn gentle_uphill_building_seats_flush_door_with_zero_float() {
    let policy = BuildingGradingPolicy::default();
    let ground = site(0);
    let obstacles = street_obstacles();
    let sol = solve_building_bearing(&building_a(), &ground, &obstacles, &policy).expect("A solves");
    let audit = audit_building_bearing(&sol, &ground, &obstacles, &policy);
    assert_zero_defects(&sol, &audit, &policy);

    let door = &sol.doors[0];
    assert_eq!(sol.pad_y_q, door.street_y_q, "flush entry sits on the sidewalk structural level");
    assert_eq!(door.stoop, StoopKind::Flush);
    assert_eq!(door.outward_permille, [0, -1000]);
    assert!(is_circulation_zone(door.landing_zone));
    assert_eq!(door.apron_depth_q, policy.min_apron_depth_q);
    assert!(sol.terraces.iter().any(|t| t.side == TerraceSide::Cut), "uphill back edge is retained");
    assert!(sol.terraces.iter().all(|t| t.side == TerraceSide::Cut));
    assert!(sol.contacts.iter().any(|c| c.footing == FootingKind::Plinth));
}

#[test]
fn downhill_raised_entry_generates_stepped_terraces_and_stoop() {
    let policy = BuildingGradingPolicy::default();
    let ground = site(0);
    let obstacles = street_obstacles();
    let sol = solve_building_bearing(&building_b(), &ground, &obstacles, &policy).expect("B solves");
    let audit = audit_building_bearing(&sol, &ground, &obstacles, &policy);
    assert_zero_defects(&sol, &audit, &policy);

    let door = &sol.doors[0];
    assert_eq!(sol.pad_y_q.0, door.street_y_q.0 + q(0.6));
    assert_eq!(door.stoop, StoopKind::Steps);
    assert_eq!(door.riser_count, 4);
    assert!(door.riser_q <= policy.max_riser_q);
    assert_eq!(door.treads.len(), 3);
    for (k, t) in door.treads.iter().enumerate() {
        let expected = sol.pad_y_q.0 - (q(0.6) * (k as i64 + 1) + 2) / 4;
        assert_eq!(t.y_q.0, expected, "tread {k}");
        assert!(t.vertices.iter().all(|v| v[1] == t.y_q.0));
    }
    assert_eq!(door.stoop_run_q.0, 3 * policy.tread_q.0);
    assert_eq!(door.apron_depth_q.0, door.stoop_run_q.0 + policy.landing_depth_q.0);
    assert!(sol.max_fill_q > policy.max_exposed_plinth_q, "fixture exercises deep fill");
    let fills: Vec<&RetainingTerrace> = sol.terraces.iter().filter(|t| t.side == TerraceSide::Fill).collect();
    assert!(fills.len() >= 3, "front, sides, and back are terraced");
    let front = fills.iter().find(|t| t.edge_index == 0).expect("front terrace");
    assert_eq!(front.strips.len(), 2, "front terrace splits around the stoop");
    for strip in &front.strips {
        assert!(!polygons_overlap_q(strip, &door.apron_polygon));
    }
    let back = fills.iter().find(|t| t.edge_index == 2).expect("back terrace");
    assert!(back.tiers.len() + 1 >= 4);
    assert!(sol
        .contacts
        .iter()
        .filter(|c| c.exposed_q > policy.max_exposed_plinth_q)
        .all(|c| c.footing == FootingKind::SteppedRetaining));
}

#[test]
fn cosmetic_relief_never_changes_pad_or_digest() {
    let policy = BuildingGradingPolicy::default();
    let obstacles = street_obstacles();
    for spec in [building_a(), building_b()] {
        let a = solve_building_bearing(&spec, &site(0), &obstacles, &policy).unwrap();
        let b = solve_building_bearing(&spec, &site(12_345), &obstacles, &policy).unwrap();
        assert_eq!(a, b, "cosmetic +-12 mm relief leaked into {}", spec.building_id);
        let sample0 = site(0).sample_structural(p(7.3, 6.1)).unwrap();
        let sample1 = site(12_345).sample_structural(p(7.3, 6.1)).unwrap();
        assert_eq!(sample0.structural_q, sample1.structural_q);
        assert_ne!(sample0.render_height_q(), sample1.render_height_q());
        assert!((sample0.render_height_q().0 - sample0.structural_q.0).abs() <= 24);
    }
}

#[test]
fn deterministic_under_door_and_obstacle_permutations() {
    let policy = BuildingGradingPolicy::default();
    let mut spec = building_a();
    spec.doors.push(DoorSpec::new("bldg_a_uphill#side", 0, p(3.0, 10.5), Q(q(1.0))));
    let ground = FnStructuralGround(|pt: PointQ| {
        let mut s = site_sample(pt, 0.25, 0)?;
        let x = pt.x_q.0 as f64 / 2000.0;
        let z = pt.z_q.0 as f64 / 2000.0;
        if x < 3.0 && z >= 9.0 && z < 12.0 {
            s.zone = SurfaceZone::Plaza;
        }
        Some(s)
    });
    let mut obstacles = street_obstacles();
    let first = solve_building_bearing(&spec, &ground, &obstacles, &policy);
    spec.doors.reverse();
    obstacles.reverse();
    let second = solve_building_bearing(&spec, &ground, &obstacles, &policy);
    assert_eq!(first, second);
}

#[test]
fn accessible_ramp_variant_respects_grade_limit() {
    let policy = BuildingGradingPolicy {
        prefer_ramp: true,
        ..BuildingGradingPolicy::default()
    };
    let ground = site(0);
    let obstacles = street_obstacles();
    let spec = building_a().with_sill_upstand(Q(q(0.2)));
    let sol = solve_building_bearing(&spec, &ground, &obstacles, &policy).expect("ramp solves");
    let door = &sol.doors[0];
    assert_eq!(door.stoop, StoopKind::Ramp);
    assert!(door.ramp_grade_permille <= policy.max_ramp_grade_permille);
    assert_eq!(door.treads.len(), 1);
    let ys: BTreeSet<i64> = door.treads[0].vertices.iter().map(|v| v[1]).collect();
    assert_eq!(ys, BTreeSet::from([door.street_y_q.0, sol.pad_y_q.0]));
    let audit = audit_building_bearing(&sol, &ground, &obstacles, &policy);
    assert_zero_defects(&sol, &audit, &policy);
}

#[test]
fn giant_plinth_is_rejected_when_terraces_cannot_absorb_fill() {
    let policy = BuildingGradingPolicy::default();
    let cliff = FnStructuralGround(|pt| site_sample(pt, 0.8, 0));
    let err = solve_building_bearing(&building_b(), &cliff, &street_obstacles(), &policy).unwrap_err();
    match err {
        BearingGradingError::GiantPlinth { fill_q, limit_q, .. } => assert!(fill_q > limit_q),
        other => panic!("expected GiantPlinth, got {other:?}"),
    }
}

#[test]
fn doors_blocked_by_props_pillars_or_missing_sidewalk_are_rejected() {
    let policy = BuildingGradingPolicy::default();
    let ground = site(0);

    let mut obstacles = street_obstacles();
    obstacles.push(ClearanceObstacle::disk("bollard_in_apron", ClearanceKind::Bollard, p(7.5, 8.4), Q(q(0.12)), Q(q(0.9))));
    match solve_building_bearing(&building_a(), &ground, &obstacles, &policy).unwrap_err() {
        BearingGradingError::DoorBlocked { reason, detail, .. } => {
            assert_eq!(reason, DoorBlockReason::ObstacleOverlap);
            assert!(detail.contains("bollard_in_apron"));
        }
        other => panic!("expected DoorBlocked, got {other:?}"),
    }

    let mut obstacles = street_obstacles();
    obstacles.push(ClearanceObstacle::disk("jamb_pillar", ClearanceKind::Pillar, p(8.2, 8.8), Q(q(0.25)), Q(q(3.5))));
    assert!(matches!(
        solve_building_bearing(&building_a(), &ground, &obstacles, &policy),
        Err(BearingGradingError::DoorBlocked { reason: DoorBlockReason::ObstacleOverlap, .. })
    ));

    let no_sidewalk = FnStructuralGround(|pt: PointQ| {
        let mut s = site_sample(pt, 0.25, 0)?;
        if pt.z_q.0 < q(9.0) {
            s.zone = SurfaceZone::Carriageway;
        }
        Some(s)
    });
    assert!(matches!(
        solve_building_bearing(&building_a(), &no_sidewalk, &[], &policy),
        Err(BearingGradingError::DoorBlocked { reason: DoorBlockReason::NoCirculation, .. })
    ));

    let mut stray = building_a();
    stray.doors[0].sill_xz = p(7.5, 9.5);
    assert!(matches!(
        solve_building_bearing(&stray, &ground, &[], &policy),
        Err(BearingGradingError::DoorNotOnFootprint { .. })
    ));

    let mut terrace_blocker = street_obstacles();
    terrace_blocker.push(ClearanceObstacle::disk("bench_b", ClearanceKind::Bench, p(20.5, 8.8), Q(q(0.3)), Q(q(0.5))));
    assert!(matches!(
        solve_building_bearing(&building_b(), &ground, &terrace_blocker, &policy),
        Err(BearingGradingError::TerraceObstructed { .. })
    ));
}

#[test]
fn audit_detects_floating_corners_and_late_blockers() {
    let policy = BuildingGradingPolicy::default();
    let obstacles = street_obstacles();
    let sol = solve_building_bearing(&building_a(), &site(0), &obstacles, &policy).unwrap();
    let sunk = FnStructuralGround(|pt: PointQ| {
        let mut s = site_sample(pt, 0.25, 0)?;
        if pt.x_q.0 <= q(3.0) && pt.z_q.0 <= q(9.0) {
            s.structural_q = Q(s.structural_q.0 - q(0.6));
        }
        Some(s)
    });
    let audit = audit_building_bearing(&sol, &sunk, &obstacles, &policy);
    assert!(!audit.ok);
    assert_eq!(audit.floating_corners, vec![p(3.0, 9.0)]);

    let mut late = obstacles.clone();
    late.push(ClearanceObstacle::disk("late_cart", ClearanceKind::StreetProp, p(7.0, 8.2), Q(q(0.3)), Q(q(1.2))));
    let audit = audit_building_bearing(&sol, &site(0), &late, &policy);
    assert_eq!(audit.blocked_doors, vec!["bldg_a_uphill#front".to_string()]);
    assert!(audit.overlaps.iter().any(|o| o.contains("late_cart")));
}

#[test]
fn support_graph_export_validates_in_structural_dag() {
    let policy = BuildingGradingPolicy::default();
    for spec in [building_a(), building_b()] {
        let sol = solve_building_bearing(&spec, &site(0), &street_obstacles(), &policy).unwrap();
        let (nodes, links) = sol.support_graph();
        let report = solve_bearing_graph(&nodes, &links, None, &BearingGraphPolicy::default())
            .expect("bearing DAG accepts M2-07 pads");
        assert_eq!(report.max_air_gap_q, Q::ZERO);
        assert!(report.all_sources_authoritative);
        assert_eq!(report.root_chains.len(), 1);
    }
}

fn nav_descriptor() -> (BearingNavDescriptor, Vec<BuildingBearingSolution>) {
    let policy = BuildingGradingPolicy::default();
    let ground = site(0);
    let obstacles = street_obstacles();
    let sols: Vec<BuildingBearingSolution> = [building_a(), building_b()]
        .iter()
        .map(|s| solve_building_bearing(s, &ground, &obstacles, &policy).unwrap())
        .collect();
    let grid = NavGridSpec {
        origin: PointQ::from_raw(0, 0),
        cell_q: Q(q(0.5)),
        nx_cells: 64,
        nz_cells: 34,
    };
    let desc = build_bearing_nav_descriptor(&sols, &ground, &obstacles, grid).unwrap();
    (desc, sols)
}

#[test]
fn nav_descriptor_matches_bearing_graph_with_frozen_parity_digest() {
    let (desc, sols) = nav_descriptor();
    verify_bearing_nav_parity(&desc, &sols).expect("descriptor parity");
    assert_eq!(desc.nx, 65);
    assert_eq!(desc.nz, 35);
    assert_eq!(desc.heights_q.len(), 65 * 35);
    assert_eq!(desc.walkable_cells.len(), 64 * 34);
    assert_eq!(desc.pads.len(), 2);
    assert_eq!(desc.doors.len(), 2);
    assert_eq!(desc.treads.iter().filter(|t| t.kind == "tread").count(), 3);
    assert_eq!(desc.treads.iter().filter(|t| t.kind == "landing").count(), 1);
    assert!(desc.walls.len() >= 9, "4 walls per building, front walls split at doors");
    let kinds: BTreeMap<&str, usize> = desc.obstacles.iter().fold(BTreeMap::new(), |mut m, o| {
        *m.entry(o.kind.as_str()).or_default() += 1;
        m
    });
    assert_eq!(kinds.get("bollard"), Some(&2));
    assert!(kinds.get("terrace").copied().unwrap_or(0) >= 4);
    let masked = desc.walkable_cells.chars().filter(|&c| c == '0').count();
    assert_eq!(masked, 2 * 18 * 12 + 4 * 2, "footprints plus B stoop cells");
    let json = serde_json::to_string(&desc).unwrap();
    assert!(!json.contains(" \u{00b7} "));
    if let Ok(path) = std::env::var("M2_07_DUMP_DESCRIPTOR") {
        std::fs::write(path, &json).unwrap();
    }
    let round: BearingNavDescriptor = serde_json::from_str(&json).unwrap();
    assert_eq!(bearing_nav_parity_digest(&round), desc.parity_digest);
    assert_eq!(desc.parity_digest, EXPECTED_NAV_PARITY_DIGEST, "Godot parity digest drifted");
}

#[test]
fn city_grading_reseats_pilot_foundations_on_structural_pads() {
    let plan = pilot_city_grading_plan();
    let terrain = TerrainField::default();
    let bands = grade(&plan, &terrain).expect("pilot plan grades");
    let policy = BuildingGradingPolicy::default();
    let result = grade_foundation_bearing(&bands, &terrain, &[], &policy);
    assert_eq!(result.floating_corner_count, 0);
    assert_eq!(result.blocked_door_count, 0);
    assert_eq!(result.overlap_count, 0);
    let customs = result
        .graded_foundations
        .iter()
        .find(|f| f.plot_id == "L06_customs_arcade")
        .expect("customs arcade seats");
    assert_eq!(customs.floor_y_mm, 12_000, "pad on tier_1 structural datum, not legacy +150 mm");
    let sol = result.solutions.iter().find(|s| s.building_id == "L06_customs_arcade").unwrap();
    assert!(sol.contacts.iter().all(|c| c.footing == FootingKind::Flush));
    assert_eq!(sol.doors[0].stoop, StoopKind::Flush);
    assert!(result.audits.iter().all(|a| a.ok));
    for r in &result.rejected {
        assert!(
            matches!(r.error, BearingGradingError::ExcessiveCut { .. } | BearingGradingError::GiantPlinth { .. }),
            "{}: {:?}",
            r.plot_id,
            r.error
        );
    }
    assert_eq!(result.solutions.len() + result.rejected.len(), plan.foundations.len());
}

fn cell(id: &str, x_mm: i64, y_mm: i64, floor: u32) -> ComplexCell {
    ComplexCell {
        id: id.to_string(),
        prototype_id: "townhouse_bay".to_string(),
        plan_id: "m2_07_row".to_string(),
        position_mm: [x_mm, y_mm, 12_000],
        size_mm: [4_500, 3_500, 6_000],
        floor_index: floor,
        rot_y_deg: 0,
        repeat_params: BTreeMap::new(),
        rotor_sweep_mm: None,
        water_ports: Vec::new(),
    }
}

#[test]
fn complex_site_seats_every_module_on_one_structural_pad() {
    let policy = BuildingGradingPolicy::default();
    let ground = site(0);
    let cells = vec![
        cell("m0", 5_250, 0, 0),
        cell("m1", 9_750, 0, 0),
        cell("m0_up", 5_250, 3_500, 1),
    ];
    let doors = vec![ComplexDoorSpec {
        door_id: "row#m0".to_string(),
        cell_id: "m0".to_string(),
        face: DoorFace::NegZ,
        offset_mm: 0,
        width_mm: 1_400,
    }];
    let graded = grade_complex_site("m2_07_row", &cells, &doors, &ground, &[], &policy, &BTreeSet::new(), None)
        .expect("complex grades");
    assert!(graded.audit.ok, "{:?}", graded.audit);
    assert!(graded.fit.ok);
    assert_eq!(graded.bearing.footprints.len(), 2);
    assert_eq!(graded.bearing.corners().count(), 8);
    for c in graded.cells.iter().filter(|c| c.floor_index == 0) {
        assert_eq!(c.position_mm[1], graded.pad_y_mm);
    }
    let up = graded.cells.iter().find(|c| c.id == "m0_up").unwrap();
    assert_eq!(up.position_mm[1], graded.pad_y_mm + 3_500);
    assert!(graded.bearing.terraces.iter().all(|t| {
        // Internal shared face (m0 +X / m1 -X) never grows an exposed terrace strip.
        let internal = (t.footprint_index == 0 && t.edge_index == 1) || (t.footprint_index == 1 && t.edge_index == 3);
        !internal || t.strips.is_empty()
    }));
    assert!(graded.bearing.terraces.iter().any(|t| !t.strips.is_empty()));

    let internal = vec![ComplexDoorSpec {
        door_id: "row#internal".to_string(),
        cell_id: "m0".to_string(),
        face: DoorFace::PosX,
        offset_mm: 0,
        width_mm: 1_000,
    }];
    assert!(matches!(
        grade_complex_site("m2_07_row", &cells, &internal, &ground, &[], &policy, &BTreeSet::new(), None),
        Err(BearingGradingError::DoorBlocked { reason: DoorBlockReason::IntoOwnFootprint, .. })
    ));
}
