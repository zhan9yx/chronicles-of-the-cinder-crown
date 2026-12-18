use seed_core::fluid_boundary::{
    BoundaryFaceKind, SloshParticle, extract_tile_boundary, slosh_clamp_step, sweep_thin_shell,
};
use seed_core::fluid_tiles::{
    ActivityKind, CameraFocus, FluidActivityZone, QUADRATIC_BSPLINE_HALF_WIDTH_CELLS, TileBudget,
    TileKey, TileMigrationTracker, TilePlan, TileState, WaterPresenceHint, build_active_tiles,
    cell_to_tile_coords, compute_halo_cells, split_cell_coord, world_pos_to_tile_key,
};
use std::collections::BTreeSet;

#[test]
fn negative_coordinates_half_open_zero_overlap_zero_gap() {
    let tile_cells = 16;
    assert_eq!(split_cell_coord(0, tile_cells), (0, 0));
    assert_eq!(split_cell_coord(-1, tile_cells), (-1, 15));
    assert_eq!(split_cell_coord(-16, tile_cells), (-1, 0));
    assert_eq!(split_cell_coord(-17, tile_cells), (-2, 15));

    // Build a 4x4x4 grid of tiles spanning [-2, 1] on each axis and verify every
    // cell in [-32, 32) belongs to strictly ONE tile interior (zero overlap, zero gap).
    let mut tile_bounds = Vec::new();
    for tx in -2..2 {
        for ty in -2..2 {
            for tz in -2..2 {
                let key = TileKey::new(0, 0, tx, ty, tz);
                let plan = TilePlan::new(key, TileState::Active, tile_cells, 3, 1024, 1, 1);
                tile_bounds.push(plan.interior);
            }
        }
    }

    for x in -32..32 {
        for y in [-32, -17, -16, -1, 0, 15, 16, 31] {
            for z in [-32, -1, 0, 31] {
                let cell = [x, y, z];
                let owners = tile_bounds.iter().filter(|b| b.contains_cell(cell)).count();
                assert_eq!(
                    owners, 1,
                    "cell {:?} must belong to exactly 1 tile interior, found {}",
                    cell, owners
                );
                let ([tx, ty, tz], [lx, ly, lz]) = cell_to_tile_coords(cell, tile_cells);
                assert_eq!(tx * tile_cells + lx, x);
                assert_eq!(ty * tile_cells + ly, y);
                assert_eq!(tz * tile_cells + lz, z);
                assert!((0..tile_cells).contains(&lx));
            }
        }
    }

    // Negative world-space coordinate activation via build_active_tiles.
    let camera = CameraFocus {
        position: [-3.5, -1.2, -2.1],
        forward: [0.0, 0.0, -1.0],
        active_radius_m: 8.0,
    };
    let hint = WaterPresenceHint {
        tile_x: -2,
        tile_y: -1,
        tile_z: -2,
        domain: 0,
        mass_mg: 500_000,
    };
    let budget = TileBudget::for_quality_tier("medium");
    let r1 = build_active_tiles(&camera, &[], &[hint], &budget, 0.125, 16, 0.1, &[], 1);
    let expected_key = TileKey::new(0, 0, -2, -1, -2);
    assert_eq!(r1.warming_keys, vec![expected_key]);

    let r2 = build_active_tiles(&camera, &[], &[hint], &budget, 0.125, 16, 0.1, &r1.plans, 2);
    assert_eq!(r2.active_keys, vec![expected_key]);
    assert_eq!(r2.plans[0].interior.min_cell, [-32, -16, -32]);
    assert_eq!(r2.plans[0].interior.max_cell_exclusive, [-16, 0, -16]);
}

#[test]
fn same_xz_stacked_upper_and_lower_layers() {
    let camera = CameraFocus {
        position: [1.0, -1.0, 1.0],
        forward: [0.0, 0.0, -1.0],
        active_radius_m: 12.0,
    };
    // Surface river at y=0 (domain 0), underground cave pool at y=-2 (domain 0),
    // and separate container domain at same (0, 0, 0) (domain 1).
    let hints = [
        WaterPresenceHint {
            tile_x: 0,
            tile_y: 0,
            tile_z: 0,
            domain: 0,
            mass_mg: 1_000_000,
        },
        WaterPresenceHint {
            tile_x: 0,
            tile_y: -2,
            tile_z: 0,
            domain: 0,
            mass_mg: 800_000,
        },
        WaterPresenceHint {
            tile_x: 0,
            tile_y: 0,
            tile_z: 0,
            domain: 1,
            mass_mg: 250_000,
        },
    ];
    let budget = TileBudget::for_quality_tier("medium");
    let r1 = build_active_tiles(&camera, &[], &hints, &budget, 0.125, 16, 0.1, &[], 1);
    let r2 = build_active_tiles(&camera, &[], &hints, &budget, 0.125, 16, 0.1, &r1.plans, 2);

    assert_eq!(r2.active_keys.len(), 3);
    assert!(r2.active_keys.contains(&TileKey::new(0, 0, 0, 0, 0)));
    assert!(r2.active_keys.contains(&TileKey::new(0, 0, 0, -2, 0)));
    assert!(r2.active_keys.contains(&TileKey::new(1, 0, 0, 0, 0)));
}

#[test]
fn bucket_crossing_tile_seam_activates_both_sides_without_overlap() {
    let camera = CameraFocus {
        position: [0.0, 0.5, 0.5],
        forward: [1.0, 0.0, 0.0],
        active_radius_m: 10.0,
    };
    // Bucket centered right on x = 0.0 seam (straddles tile x = -1 and x = 0).
    let bucket_zone = FluidActivityZone {
        kind: ActivityKind::Container,
        position: [0.0, 0.5, 0.5],
        radius_m: 0.4,
        layer: 0,
        owner: 77,
        domain: 0,
    };
    let budget = TileBudget::for_quality_tier("medium");
    let r1 = build_active_tiles(&camera, &[bucket_zone], &[], &budget, 0.125, 16, 0.1, &[], 1);
    let r2 = build_active_tiles(
        &camera,
        &[bucket_zone],
        &[],
        &budget,
        0.125,
        16,
        0.1,
        &r1.plans,
        2,
    );

    let left = TileKey::new(0, 0, -1, 0, 0);
    let right = TileKey::new(0, 0, 0, 0, 0);
    assert!(r2.active_keys.contains(&left));
    assert!(r2.active_keys.contains(&right));

    let left_plan = r2.plans.iter().find(|p| p.key == left).expect("left tile");
    let right_plan = r2.plans.iter().find(|p| p.key == right).expect("right tile");
    assert!(!left_plan.interior.overlaps(&right_plan.interior));
    assert_eq!(left_plan.interior.max_cell_exclusive[0], right_plan.interior.min_cell[0]);
    assert_eq!(left_plan.owner, 77);
    assert_eq!(right_plan.owner, 77);
}

#[test]
fn dual_player_overlapping_zones_unique_ownership_no_duplicates() {
    let camera = CameraFocus {
        position: [1.0, 1.0, 1.0],
        forward: [0.0, 0.0, -1.0],
        active_radius_m: 10.0,
    };
    let player_a = FluidActivityZone {
        kind: ActivityKind::PlayerOverlap,
        position: [1.0, 1.0, 1.0],
        radius_m: 0.6,
        layer: 0,
        owner: 202,
        domain: 0,
    };
    let player_b = FluidActivityZone {
        kind: ActivityKind::PlayerOverlap,
        position: [1.1, 1.0, 1.0],
        radius_m: 0.6,
        layer: 0,
        owner: 101,
        domain: 0,
    };
    let budget = TileBudget::for_quality_tier("medium");
    let r1 = build_active_tiles(
        &camera,
        &[player_a, player_b],
        &[],
        &budget,
        0.125,
        16,
        0.1,
        &[],
        1,
    );
    let r2 = build_active_tiles(
        &camera,
        &[player_a, player_b],
        &[],
        &budget,
        0.125,
        16,
        0.1,
        &r1.plans,
        2,
    );

    let key = world_pos_to_tile_key([1.0, 1.0, 1.0], 0.125, 16, 0, 0);
    let matches: Vec<&TilePlan> = r2.plans.iter().filter(|p| p.key == key).collect();
    assert_eq!(matches.len(), 1, "overlapping players must not duplicate tiles");
    // Deterministic lowest non-zero owner wins (101 < 202).
    assert_eq!(matches[0].owner, 101);
}

#[test]
fn teleportation_graceful_handoff_to_reclaiming_and_state_machine() {
    // Verify illegal transition rejection and legal Warming -> Reclaiming abort.
    assert!(TileState::Idle.try_transition(TileState::Active).is_err());
    assert!(TileState::Warming.try_transition(TileState::HandingOff).is_err());
    assert_eq!(
        TileState::Warming.try_transition(TileState::Reclaiming),
        Ok(TileState::Reclaiming)
    );

    let near_cam = CameraFocus {
        position: [1.0, 1.0, 1.0],
        forward: [0.0, 0.0, -1.0],
        active_radius_m: 8.0,
    };
    let far_cam = CameraFocus {
        position: [500.0, 1.0, 500.0],
        forward: [0.0, 0.0, -1.0],
        active_radius_m: 8.0,
    };
    let hint = WaterPresenceHint {
        tile_x: 0,
        tile_y: 0,
        tile_z: 0,
        domain: 0,
        mass_mg: 900_000,
    };
    let key = TileKey::new(0, 0, 0, 0, 0);
    let budget = TileBudget::for_quality_tier("medium");

    // Tick 1: Idle -> Warming; Tick 2: Warming -> Active
    let r1 = build_active_tiles(&near_cam, &[], &[hint], &budget, 0.125, 16, 0.1, &[], 1);
    assert_eq!(r1.warming_keys, vec![key]);
    let r2 = build_active_tiles(&near_cam, &[], &[hint], &budget, 0.125, 16, 0.1, &r1.plans, 2);
    assert_eq!(r2.active_keys, vec![key]);

    // Teleport away: Tick 3: Active -> HandingOff
    let r3 = build_active_tiles(&far_cam, &[], &[hint], &budget, 0.125, 16, 0.1, &r2.plans, 3);
    assert_eq!(r3.handing_off_keys, vec![key]);
    assert!(r3.active_keys.is_empty());
    assert!(r3.far_field_swe_keys.contains(&key));

    // Tick 4: HandingOff -> Reclaiming
    let r4 = build_active_tiles(&far_cam, &[], &[hint], &budget, 0.125, 16, 0.1, &r3.plans, 4);
    assert_eq!(r4.reclaiming_keys, vec![key]);

    // Tick 5: Reclaiming -> Idle (released cleanly)
    let r5 = build_active_tiles(&far_cam, &[], &[hint], &budget, 0.125, 16, 0.1, &r4.plans, 5);
    assert!(r5.plans.is_empty());
    assert!(r5.active_keys.is_empty());
}

#[test]
fn capacity_full_preserves_existing_active_domains_and_defers_overflow() {
    assert_eq!(TileBudget::for_quality_tier("low").max_active_tiles, 8);
    assert_eq!(TileBudget::for_quality_tier("medium").max_active_tiles, 16);
    assert_eq!(TileBudget::for_quality_tier("high").max_active_tiles, 32);
    assert_eq!(TileBudget::for_quality_tier("ultra").max_active_tiles, 64);

    let budget = TileBudget {
        max_active_tiles: 2,
        max_particles_per_tile: 4096,
        max_total_particles: 8192,
        quality_tier: "custom".to_string(),
    };
    let camera = CameraFocus {
        position: [1.0, 1.0, 1.0],
        forward: [0.0, 0.0, -1.0],
        active_radius_m: 20.0,
    };

    let initial_hints = [
        WaterPresenceHint {
            tile_x: 0,
            tile_y: 0,
            tile_z: 0,
            domain: 0,
            mass_mg: 500_000,
        },
        WaterPresenceHint {
            tile_x: 1,
            tile_y: 0,
            tile_z: 0,
            domain: 0,
            mass_mg: 500_000,
        },
    ];
    let r1 = build_active_tiles(&camera, &[], &initial_hints, &budget, 0.125, 16, 0.1, &[], 1);
    let r2 = build_active_tiles(
        &camera,
        &[],
        &initial_hints,
        &budget,
        0.125,
        16,
        0.1,
        &r1.plans,
        2,
    );
    assert_eq!(r2.active_keys.len(), 2);

    // Now add 3 additional water tiles while pool is already at capacity 2.
    let expanded_hints = [
        initial_hints[0],
        initial_hints[1],
        WaterPresenceHint {
            tile_x: 2,
            tile_y: 0,
            tile_z: 0,
            domain: 0,
            mass_mg: 500_000,
        },
        WaterPresenceHint {
            tile_x: -1,
            tile_y: 0,
            tile_z: 0,
            domain: 0,
            mass_mg: 500_000,
        },
        WaterPresenceHint {
            tile_x: 0,
            tile_y: 0,
            tile_z: 1,
            domain: 0,
            mass_mg: 500_000,
        },
    ];
    let r3 = build_active_tiles(
        &camera,
        &[],
        &expanded_hints,
        &budget,
        0.125,
        16,
        0.1,
        &r2.plans,
        3,
    );

    assert!(r3.pool_full);
    assert_eq!(r3.active_keys, r2.active_keys, "existing active tiles must never be overwritten");
    assert!(r3.warming_keys.is_empty());
    assert_eq!(r3.deferred_keys.len(), 3);
}

#[test]
fn empty_space_zero_water_returns_zero_active_tiles() {
    let camera = CameraFocus {
        position: [0.0, 1.6, 0.0],
        forward: [0.0, 0.0, -1.0],
        active_radius_m: 15.0,
    };
    let passive_cam_zone = FluidActivityZone {
        kind: ActivityKind::NearCamera,
        position: [0.0, 1.6, 0.0],
        radius_m: 10.0,
        layer: 0,
        owner: 1,
        domain: 0,
    };
    let dry_hint = WaterPresenceHint {
        tile_x: 0,
        tile_y: 0,
        tile_z: 0,
        domain: 0,
        mass_mg: 0,
    };
    let budget = TileBudget::for_quality_tier("ultra");
    let res = build_active_tiles(
        &camera,
        &[passive_cam_zone],
        &[dry_hint],
        &budget,
        0.125,
        16,
        0.1,
        &[],
        1,
    );
    assert!(res.plans.is_empty());
    assert!(res.active_keys.is_empty());
    assert!(res.warming_keys.is_empty());
    assert!(!res.pool_full);

    // Also verify halo_cells formula: quadratic B-spline (2) + ceil(max_disp / cell_size).
    assert_eq!(compute_halo_cells(0.0, 0.125), QUADRATIC_BSPLINE_HALF_WIDTH_CELLS);
    assert_eq!(compute_halo_cells(0.125, 0.125), 3);
    assert_eq!(compute_halo_cells(0.30, 0.125), 5);
}

#[test]
fn thin_shell_swept_collision_prevents_tunneling() {
    // Thin 2 cm wall at x = 0.0 with normal +X.
    let plane_pt = [0.0, 0.0, 0.0];
    let plane_n = [1.0, 0.0, 0.0];
    let thickness = 0.02;

    // Fast particle traveling 2.0 m in one step from +0.5 to -1.5 (100x wall thickness).
    let hit_pos = sweep_thin_shell([0.5, 0.2, 0.0], [-1.5, 0.2, 0.0], plane_pt, plane_n, thickness)
        .expect("must catch fast particle crossing from +X");
    assert!(hit_pos.toi > 0.0 && hit_pos.toi < 0.5);
    assert!(
        hit_pos.resolved_position[0] > thickness * 0.5,
        "resolved position must stay on +X side of thin shell"
    );

    // Fast particle traveling from -X side through wall to +X side.
    let hit_neg = sweep_thin_shell([-0.5, 0.2, 0.0], [1.5, 0.2, 0.0], plane_pt, plane_n, thickness)
        .expect("must catch fast particle crossing from -X");
    assert!(hit_neg.toi > 0.0 && hit_neg.toi < 0.5);
    assert!(
        hit_neg.resolved_position[0] < -thickness * 0.5,
        "resolved position must stay on -X side of thin shell"
    );

    // Non-intersecting motion strictly on +X side returns None.
    assert!(sweep_thin_shell([0.5, 0.0, 0.0], [0.8, 0.3, 0.0], plane_pt, plane_n, thickness).is_none());
}

#[test]
fn violent_sloshing_conserves_exact_mass_and_extracts_boundaries() {
    let min_b = [0.0, 0.0, 0.0];
    let max_b = [1.0, 1.0, 1.0];
    let wall_t = 0.02;
    let mut particles = Vec::new();
    for i in 0..100u64 {
        let f = (i as f32) * 0.007;
        particles.push(SloshParticle {
            id: i + 1,
            position_m: [0.2 + f, 0.3 + f * 0.5, 0.2 + f],
            velocity_m_s: [
                if i % 2 == 0 { 45.0 } else { -45.0 },
                if i % 3 == 0 { 35.0 } else { -35.0 },
                if i % 5 == 0 { 40.0 } else { -40.0 },
            ],
            mass_mg: 12_500,
        });
    }
    let expected_mass: i64 = 100 * 12_500;
    let mut total_impacts = 0usize;
    for _ in 0..25 {
        let rep = slosh_clamp_step(&mut particles, min_b, max_b, wall_t, 0.05, 0.4, None);
        assert_eq!(rep.mass_error_mg, 0);
        assert_eq!(rep.retained_mass_mg, expected_mass);
        assert_eq!(rep.overflow_mass_mg, 0);
        total_impacts += rep.wall_impacts;
        for p in &particles {
            assert!(p.position_m[0] > min_b[0] && p.position_m[0] < max_b[0]);
            assert!(p.position_m[1] > min_b[1] && p.position_m[1] < max_b[1]);
            assert!(p.position_m[2] > min_b[2] && p.position_m[2] < max_b[2]);
        }
    }
    assert!(total_impacts > 0);

    // Boundary map extraction: floor solid wall, top overflow weir, +X open neighbor,
    // and SWE flux inlets/outlets on remaining inactive faces.
    let key = TileKey::new(0, 0, 0, 0, 0);
    let plan = TilePlan::new(key, TileState::Active, 4, 2, 1024, 1, 1);
    let mut active_neighbors = BTreeSet::new();
    active_neighbors.insert(key.neighbor(1, 0, 0));

    let sdf = |c: [i32; 3]| -> (f32, [f32; 3]) {
        if c[1] == 0 {
            (-0.05, [0.0, 1.0, 0.0])
        } else {
            (0.25, [0.0, 1.0, 0.0])
        }
    };
    let bmap = extract_tile_boundary(&plan, &sdf, Some(3), &active_neighbors);
    assert!(bmap.solid_wall_count > 0);
    assert!(bmap.overflow_weir_count > 0);
    assert!(bmap.open_neighbor_count > 0);
    assert!(bmap.flux_inlet_count > 0);
    assert!(bmap.flux_outlet_count > 0);
    assert!(bmap.cells.iter().any(|c| c.face_kind == BoundaryFaceKind::OpenNeighbor
        && c.neighbor_tile == Some(key.neighbor(1, 0, 0))));
}

#[test]
fn repeated_migration_zero_duplicates_zero_lost_mass_zero_invisible_wall() {
    let tile_cells = 16;
    let left = TileKey::new(0, 0, -1, 0, 0);
    let right = TileKey::new(0, 0, 0, 0, 0);
    let mut active_tiles = BTreeSet::new();
    active_tiles.insert(left);
    active_tiles.insert(right);

    let mut tracker = TileMigrationTracker::new();
    for i in 0..64u64 {
        let cell = if i < 32 {
            [-1, (i % 16) as i32, 4]
        } else {
            [0, (i % 16) as i32, 4]
        };
        let tile = if i < 32 { left } else { right };
        assert!(tracker.register_particle(i + 1, tile, cell, 10_000, tile_cells).is_ok());
    }

    // Migrate every particle repeatedly back and forth across the x = -1 <-> 0 seam.
    for round in 0..50 {
        for i in 0..64u64 {
            let target_x = if (round + i as i32) % 2 == 0 { 0 } else { -1 };
            let target_cell = [target_x, (i % 16) as i32, 4];
            let res = tracker.step_particle_to_cell(i + 1, target_cell, tile_cells, &active_tiles);
            assert!(res.is_ok(), "seam crossing must not hit an invisible wall");
        }
    }

    // Also test full tile ownership handoff from left to right.
    let handed = tracker.handoff_tile_ownership(left, right);
    assert!(handed > 0);
    assert_eq!(tracker.tile_particle_count(left), 0);
    assert_eq!(tracker.tile_particle_count(right), 64);

    let audit = tracker.verify_invariants();
    assert!(audit.is_clean());
    assert_eq!(audit.total_particles, 64);
    assert_eq!(audit.duplicate_id_count, 0);
    assert_eq!(audit.unindexed_count, 0);
    assert_eq!(audit.mass_error_mg, 0);
    assert_eq!(audit.blocked_seam_attempts, 0);
    assert!(audit.seam_crossings >= 64 * 25);
}
