//! Work-package 406B acceptance suite: double-precision integer-cell world
//! coordinates, negative Euclidean normalization, barrier-synchronized
//! floating-origin rebase across all 6 subsystems, multi-city separation,
//! round-trip zero drift, and legacy map version mapping (Blueprint §3.5, Seat 406B).

use seed_core::origin_shift::{
    BuildingPortProxy, InterpolationEntry, LocalPointProxy, OriginShiftError, OriginShiftManager,
    PhysicsBodyProxy, RebaseTargets, DEFAULT_REBASE_THRESHOLD_CELLS, MAX_REPROJECTION_ERROR_MM,
};
use seed_core::world_space::{
    city_local_to_godot_m, godot_to_city_local_m, ContinentV2MapRegistry, WorldOrigin, WorldPos,
    WorldSpaceError, CELL_SIZE_MM,
};
use seed_core::INSTALLED_TICKETS;

#[test]
fn wp_406b_ticket_is_installed() {
    assert!(INSTALLED_TICKETS.contains(&"406B"));
}

#[test]
fn wp_406b_negative_euclidean_normalization_and_origin_crossing() {
    // Crossing 0 into negative territory by -1 mm must normalize to cell -1, offset 63_999 mm.
    let neg_one = match WorldPos::new("continent_v2", [0, 0, 0], [-1, -64_001, 64_000]) {
        Ok(p) => p,
        Err(err) => panic!("unexpected normalization error: {err}"),
    };
    assert_eq!(neg_one.cell, [-1, -2, 1]);
    assert_eq!(neg_one.offset_mm, [CELL_SIZE_MM - 1, CELL_SIZE_MM - 1, 0]);

    // Cave descent below sea level (-6.25 m) + crossing back across origin round-trips identically.
    let cave = match WorldPos::from_meters("continent_v2", [-900.125, -6.250, 1400.500]) {
        Ok(p) => p,
        Err(err) => panic!("from_meters failed: {err}"),
    };
    let origin = match WorldOrigin::new("continent_v2", [-14, -1, 21]) {
        Ok(o) => o,
        Err(err) => panic!("WorldOrigin failed: {err}"),
    };
    let local = match cave.to_local(&origin) {
        Ok(v) => v,
        Err(err) => panic!("to_local failed: {err}"),
    };
    let restored = match WorldPos::from_local(&origin, local) {
        Ok(p) => p,
        Err(err) => panic!("from_local failed: {err}"),
    };
    assert_eq!(restored, cave);

    // City-local <-> Godot axis conversion preserves East (+X) and Up (+Y) while flipping North (+Z <-> -Z).
    let godot = city_local_to_godot_m([120.5, 38.0, 640.25]);
    assert_eq!(godot, [120.5, 38.0, -640.25]);
    assert_eq!(godot_to_city_local_m(godot), [120.5, 38.0, 640.25]);
}

#[test]
fn wp_406b_barrier_rebase_syncs_six_subsystems_with_sub_mm_accuracy_and_round_trip() {
    let origin0 = match WorldOrigin::new("continent_v2", [0, 0, 0]) {
        Ok(o) => o,
        Err(err) => panic!("origin0 failed: {err}"),
    };
    let mut mgr = OriginShiftManager::new(origin0.clone(), DEFAULT_REBASE_THRESHOLD_CELLS);

    // Far-away city anchor (~640 km east, ~320 km north) to stress precision.
    let far_city_hero = match WorldPos::new("continent_v2", [10_000, 3, -5_000], [12_345, 500, 54_321])
    {
        Ok(p) => p,
        Err(err) => panic!("far_city_hero failed: {err}"),
    };
    let far_port_pos = match WorldPos::new("continent_v2", [10_000, 3, -5_000], [20_000, 0, 50_000])
    {
        Ok(p) => p,
        Err(err) => panic!("far_port_pos failed: {err}"),
    };

    let hero_local0 = match far_city_hero.to_local(&origin0) {
        Ok(v) => v,
        Err(err) => panic!("hero_local0 failed: {err}"),
    };
    let port_local0 = match far_port_pos.to_local(&origin0) {
        Ok(v) => v,
        Err(err) => panic!("port_local0 failed: {err}"),
    };

    let mut targets = RebaseTargets {
        physics: vec![PhysicsBodyProxy {
            entity_id: "hero_01".to_string(),
            world_pos: far_city_hero.clone(),
            local_pos_m: hero_local0,
            velocity_m_s: [4.25, -0.5, 1.75],
        }],
        cameras: vec![LocalPointProxy {
            id: "main_cam".to_string(),
            local_pos_m: [hero_local0[0], hero_local0[1] + 2.0, hero_local0[2] + 5.0],
        }],
        particles: vec![LocalPointProxy {
            id: "lantern_sparks".to_string(),
            local_pos_m: hero_local0,
        }],
        audio_sources: vec![LocalPointProxy {
            id: "harbor_bell".to_string(),
            local_pos_m: port_local0,
        }],
        navigation_points: vec![LocalPointProxy {
            id: "nav_gate_01".to_string(),
            local_pos_m: port_local0,
        }],
        building_ports: vec![BuildingPortProxy {
            port_id: "sea_gate_arch_west".to_string(),
            building_id: "twin_arch_sea_gate".to_string(),
            world_pos: far_port_pos.clone(),
            local_pos_m: port_local0,
        }],
        interpolation_cache: vec![InterpolationEntry {
            id: "hero_render".to_string(),
            prev_local_m: [hero_local0[0] - 0.1, hero_local0[1], hero_local0[2]],
            curr_local_m: hero_local0,
        }],
    };

    // Negative test: rebase outside simulation barrier MUST fail without mutating origin.
    let non_barrier = mgr.rebase(&far_city_hero, false, 100, &mut targets);
    assert!(matches!(non_barrier, Err(OriginShiftError::NotAtBarrier)));
    assert_eq!(mgr.origin().cell, [0, 0, 0]);

    // Forward rebase to far city at barrier.
    let receipt_fwd = match mgr.rebase(&far_city_hero, true, 100, &mut targets) {
        Ok(r) => r,
        Err(err) => panic!("forward rebase failed: {err}"),
    };
    assert_eq!(receipt_fwd.new_origin.cell, [10_000, 3, -5_000]);
    assert!(receipt_fwd.max_reprojection_error_mm <= MAX_REPROJECTION_ERROR_MM);
    assert_eq!(receipt_fwd.synced_subsystems.len(), 6);

    // Absolute entity ID, velocity, and building port ID/world_pos remain invariant.
    assert_eq!(targets.physics[0].entity_id, "hero_01");
    assert_eq!(targets.physics[0].velocity_m_s, [4.25, -0.5, 1.75]);
    assert_eq!(targets.building_ports[0].port_id, "sea_gate_arch_west");
    assert_eq!(targets.building_ports[0].world_pos, far_port_pos);

    // Interpolation delta (curr - prev) preserved identically so zero frame jitter occurs.
    let interp_dx = targets.interpolation_cache[0].curr_local_m[0]
        - targets.interpolation_cache[0].prev_local_m[0];
    assert!((interp_dx - 0.1).abs() < 1e-6);

    // Round-trip rebase back to origin [0, 0, 0] -> zero drift.
    let home_focus = match WorldPos::new("continent_v2", [0, 0, 0], [0, 0, 0]) {
        Ok(p) => p,
        Err(err) => panic!("home_focus failed: {err}"),
    };
    let receipt_back = match mgr.rebase(&home_focus, true, 101, &mut targets) {
        Ok(r) => r,
        Err(err) => panic!("return rebase failed: {err}"),
    };
    assert_eq!(receipt_back.new_origin.cell, [0, 0, 0]);
    assert!(receipt_back.max_reprojection_error_mm <= MAX_REPROJECTION_ERROR_MM);
    assert_eq!(targets.physics[0].local_pos_m, hero_local0);
    assert_eq!(targets.building_ports[0].local_pos_m, port_local0);
}

#[test]
fn wp_406b_legacy_map_version_mapping_and_negative_guards() {
    let mut reg = ContinentV2MapRegistry::new();
    let harbor_anchor = match WorldPos::from_meters("continent_v2", [1280.0, 0.0, 2560.0]) {
        Ok(p) => p,
        Err(err) => panic!("harbor_anchor failed: {err}"),
    };
    assert!(reg
        .register_legacy_mapping("legacy_ashford_port", 1, harbor_anchor)
        .is_ok());

    let mapped = match reg.map_legacy_entry("legacy_ashford_port", 1, [-10.5, 12.0, 4.25]) {
        Ok(p) => p,
        Err(err) => panic!("map_legacy_entry failed: {err}"),
    };
    let expected = match WorldPos::from_meters("continent_v2", [1269.5, 12.0, 2564.25]) {
        Ok(p) => p,
        Err(err) => panic!("expected pos failed: {err}"),
    };
    assert_eq!(mapped, expected);

    // Negative guards: unknown legacy version, NaN coordinates, map mismatch.
    assert!(matches!(
        reg.map_legacy_entry("legacy_ashford_port", 99, [0.0, 0.0, 0.0]),
        Err(WorldSpaceError::UnknownLegacyMapping { .. })
    ));
    assert!(matches!(
        WorldPos::from_meters("continent_v2", [f64::NAN, 0.0, 0.0]),
        Err(WorldSpaceError::NonFiniteCoordinate { axis }) if axis == "x"
    ));
    let other_origin = match WorldOrigin::new("deepwell_subterranean", [0, 0, 0]) {
        Ok(o) => o,
        Err(err) => panic!("other_origin failed: {err}"),
    };
    assert!(matches!(
        mapped.to_local(&other_origin),
        Err(WorldSpaceError::MapMismatch { .. })
    ));
}
