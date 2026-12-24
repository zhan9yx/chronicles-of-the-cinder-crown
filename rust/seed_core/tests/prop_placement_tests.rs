//! Comprehensive unit & integration acceptance suite for `WP-PROP-01`
//! Deterministic Procedural Furniture, Prop & World Dressing Placement Solver.

use seed_core::prop_placement::{
    BearingSample, BuildingFacadeInput, BuildingSolveRequest, ExteriorBearingOracle,
    ExteriorDistrictRequest, ExteriorDoorInput, ExclusionVolume, FlatBearingOracle,
    HARBOR_HAUL_LANE_END_M, HARBOR_HAUL_LANE_START_M, HARBOR_WATER_SAFETY_MARGIN_M,
    HarborPierInput, LayoutDigest, NavGridConfig, NavTarget, PlacedObb, PlacedProp,
    PlacedPropSpec, PlacementLayer, PlacementRejectReason, PlazaZoneInput, PropPlacementRules,
    PropSurfaceIndex, PropSurfaceMeta, RoomSolveRequest, SlopedPlaneBearingOracle,
    StreetSegmentInput, SurfacePolicy, TreeTrunkAnchor, VignetteChildPattern,
    VignetteChildRule, VignetteTemplateRule, WallAnchorRule, WallPlacementMode,
    WildernessChunkRequest, apply_bearing_oracle, apply_bearing_sample_map,
    build_bearing_probe_batch, dequantize_pos_m, dequantize_yaw_rad, derive_child_seed,
    derive_chunk_seed, derive_room_seed, discover_surfaces, fnv1a_64, obb_2d_overlap,
    obbs_conflict, pack_surface_clutter, parse_rules_json, parse_surface_index_json,
    quantize_pos_q, quantize_yaw_centideg, solve_building_interiors, solve_exterior_district,
    solve_interior_room, solve_wilderness_chunk, splitmix64, validate_rules,
    verify_interior_invariants, verify_room_reachability, verify_surface_children,
};
use seed_core::room_kit::{
    BuildingStratum, ClearanceKind, DEFAULT_WINDOW_LIGHT_CONE_DEPTH_M,
    DEFAULT_WINDOW_SILL_Y_M, FloorSlab, FloorSpec, MIN_DOOR_SWING_RADIUS_M, Opening, OpeningKind,
    PartGraph, RoomPolygon, StairLink, Vec2, WindowInfill, extract_corner_slots,
    extract_wall_spans, extract_window_light_cones, survey,
};
use std::collections::BTreeMap;

fn rect_verts(cx: f64, cz: f64, hx: f64, hz: f64) -> Vec<Vec2> {
    vec![
        Vec2 {
            x: cx - hx,
            z: cz - hz,
        },
        Vec2 {
            x: cx + hx,
            z: cz - hz,
        },
        Vec2 {
            x: cx + hx,
            z: cz + hz,
        },
        Vec2 {
            x: cx - hx,
            z: cz + hz,
        },
    ]
}

fn make_standard_room_request(
    archetype: &str,
    hx: f64,
    hz: f64,
    world_seed: u64,
) -> RoomSolveRequest {
    RoomSolveRequest {
        world_seed,
        site_revision: 7,
        building_id: format!("bldg_{archetype}"),
        building_stratum: BuildingStratum::Enterable,
        room: RoomPolygon {
            room_id: format!("room_{archetype}"),
            floor_id: 0,
            kind: archetype.to_string(),
            vertices: rect_verts(0.0, 0.0, hx, hz),
            work_surfaces: Vec::new(),
        },
        all_rooms: Vec::new(),
        floor_slab: FloorSlab {
            floor_id: 0,
            elevation_m: 0.25,
            ceiling_m: 3.2,
            thickness_m: 0.2,
        },
        openings: vec![
            Opening {
                id: "door_south".into(),
                kind: OpeningKind::Door,
                floor_id: 0,
                room_a: format!("room_{archetype}"),
                room_b: None,
                is_entrance: true,
                center: Vec2 { x: 0.0, z: hz },
                width_m: 1.2,
                height_m: 2.2,
                clear_samples: 4,
                total_samples: 4,
                infill: None,
                has_glass_pane: false,
                swing_inward: true,
            },
            Opening {
                id: "win_north".into(),
                kind: OpeningKind::Window,
                floor_id: 0,
                room_a: format!("room_{archetype}"),
                room_b: None,
                is_entrance: false,
                center: Vec2 { x: 0.0, z: -hz },
                width_m: 1.4,
                height_m: 1.2,
                clear_samples: 4,
                total_samples: 4,
                infill: Some(WindowInfill::Glass),
                has_glass_pane: false,
                swing_inward: false,
            },
        ],
        stairs: Vec::new(),
        obstacles: Vec::new(),
        archetype_hint: Some(archetype.to_string()),
        prefer_baked: true,
    }
}

#[test]
fn determinism_hash_and_quantization_invariants() {
    // Known FNV-1a 64-bit empty & non-empty vectors
    assert_eq!(fnv1a_64(""), 0xcbf2_9ce4_8422_2325);
    assert_eq!(fnv1a_64("foobar"), 0x8594_4171_f739_67e8);
    assert_ne!(splitmix64(1), splitmix64(2));

    // Room & chunk seed isolation
    let r1 = derive_room_seed(42, 1, "bldg_a", "hall");
    let r2 = derive_room_seed(42, 1, "bldg_a", "kitchen");
    let r3 = derive_room_seed(42, 2, "bldg_a", "hall");
    assert_ne!(r1, r2);
    assert_ne!(r1, r3);

    let c1 = derive_chunk_seed(42, 1, "zone_b_market", -1, 2);
    let c2 = derive_chunk_seed(42, 1, "zone_b_market", 1, 2);
    assert_ne!(c1, c2);
    assert_ne!(derive_child_seed(r1, "port_a", 0), derive_child_seed(r1, "port_a", 1));

    // 0.5mm (Q=2000) & 0.01 deg quantization
    assert_eq!(quantize_pos_q(1.0), 2000);
    assert_eq!(quantize_pos_q(0.0005), 1);
    assert!((dequantize_pos_m(quantize_pos_q(-3.1255)) - (-3.1255)).abs() <= 0.0005);
    assert_eq!(quantize_yaw_centideg(0.0), 0);
    assert_eq!(quantize_yaw_centideg(-0.0), 0);
    assert_eq!(quantize_yaw_centideg(std::f64::consts::TAU), 0);
    assert_eq!(quantize_yaw_centideg(std::f64::consts::FRAC_PI_2), 9000);
    assert!((dequantize_yaw_rad(9000) - std::f64::consts::FRAC_PI_2).abs() < 1e-9);
}

#[test]
fn room_kit_additive_wall_spans_corners_windows_and_125cm_door_sweep() {
    let room = RoomPolygon {
        room_id: "l_hall".into(),
        floor_id: 0,
        kind: "tavern".into(),
        vertices: vec![
            Vec2 { x: -4.0, z: -3.0 },
            Vec2 { x: 4.0, z: -3.0 },
            Vec2 { x: 4.0, z: 0.5 },
            Vec2 { x: 0.5, z: 0.5 },
            Vec2 { x: 0.5, z: 3.5 },
            Vec2 { x: -4.0, z: 3.5 },
        ],
        work_surfaces: Vec::new(),
    };
    let openings = vec![
        Opening {
            id: "door_main".into(),
            kind: OpeningKind::Door,
            floor_id: 0,
            room_a: "l_hall".into(),
            room_b: None,
            is_entrance: true,
            center: Vec2 { x: -1.8, z: 3.5 },
            width_m: 1.1,
            height_m: 2.2,
            clear_samples: 4,
            total_samples: 4,
            infill: None,
            has_glass_pane: false,
            swing_inward: true,
        },
        Opening {
            id: "win_north".into(),
            kind: OpeningKind::Window,
            floor_id: 0,
            room_a: "l_hall".into(),
            room_b: None,
            is_entrance: false,
            center: Vec2 { x: 0.0, z: -3.0 },
            width_m: 1.4,
            height_m: 1.2,
            clear_samples: 4,
            total_samples: 4,
            infill: Some(WindowInfill::Glass),
            has_glass_pane: false,
            swing_inward: false,
        },
    ];
    let pg = PartGraph {
        floors: FloorSpec::Measured(vec![FloorSlab {
            floor_id: 0,
            elevation_m: 0.0,
            ceiling_m: 3.0,
            thickness_m: 0.2,
        }]),
        rooms: vec![room.clone()],
        openings: openings.clone(),
        stairs: Vec::new(),
        obstacles: Vec::new(),
    };

    let kit = survey(&pg).expect("L-shaped room must survey");
    // Verify DoorSwingSweep radius >= 1.25m (2.5m full width!)
    let swing = kit
        .clearance
        .iter()
        .find(|c| c.kind == ClearanceKind::DoorSwingSweep)
        .expect("must have DoorSwingSweep");
    assert!(
        (swing.max_x - swing.min_x) >= MIN_DOOR_SWING_RADIUS_M * 2.0 - 1e-6,
        "door swing clearance width must be >= 2.50m"
    );
    assert!(
        kit.clearance
            .iter()
            .any(|c| c.kind == ClearanceKind::WindowLightCone),
        "survey must emit WindowLightCone clearance"
    );

    let spans = extract_wall_spans(&room, &[room.clone()], &openings);
    assert!(spans.len() >= 6, "L-room with door & window must split into >= 6 spans");
    assert!(spans.iter().any(|s| s.has_window_overlap && s.window_sill_y_m == Some(0.95)));
    assert!(spans.iter().any(|s| !s.has_window_overlap && s.is_exterior));

    let corners = extract_corner_slots(&room, &[room.clone()], &openings);
    // L-shaped polygon has 5 convex 90-deg corners and 1 concave 270-deg notch (excluded!)
    assert!(corners.len() >= 4 && corners.len() <= 5);
    assert!(corners.iter().any(|c| c.is_deep_corner));
    assert!(corners.iter().any(|c| c.is_entry_corner));

    let cones = extract_window_light_cones(
        &room,
        &openings,
        DEFAULT_WINDOW_LIGHT_CONE_DEPTH_M,
        DEFAULT_WINDOW_SILL_Y_M,
    );
    assert_eq!(cones.len(), 1);
    assert!((cones[0].sill_y_m - 0.95).abs() < 1e-6);
    assert!((cones[0].depth_m - 1.50).abs() < 1e-6);
}

#[test]
fn obb_4axis_sat_and_exemptions_work_accurately() {
    let a = PlacedObb::from_transform_and_bounds(
        "table",
        [0.0, 0.0, 0.0],
        std::f64::consts::FRAC_PI_4,
        [-1.0, 0.0, -0.4],
        [1.0, 0.85, 0.4],
        PlacementLayer::Layer2VignetteRoot,
        None,
        false,
        false,
        true,
    );
    // Diagonal corner-separated box along `a.axis_z()`: AABBs overlap ([0.18..0.99]),
    // but along `a.axis_z()` distance is 0.849m > (0.40 + 0.30 = 0.70m), so 45-deg SAT separates!
    let b_separated = PlacedObb::from_transform_and_bounds(
        "near_diag",
        [0.60, 0.0, 0.60],
        std::f64::consts::FRAC_PI_4,
        [-0.3, 0.0, -0.3],
        [0.3, 0.85, 0.3],
        PlacementLayer::Layer2VignetteChild,
        None,
        false,
        false,
        true,
    );
    assert!(
        !obb_2d_overlap(&a, &b_separated, 0.0),
        "45-deg rotated SAT must separate non-overlapping diagonal boxes"
    );

    // Overlapping box at table center
    let b_hit = PlacedObb::from_transform_and_bounds(
        "hit",
        [0.1, 0.0, 0.1],
        0.0,
        [-0.3, 0.0, -0.3],
        [0.3, 0.85, 0.3],
        PlacementLayer::Layer1WallAnchor,
        None,
        false,
        false,
        true,
    );
    assert!(obbs_conflict(&a, &b_hit, 0.0));

    // Layer 3 child on its own parent host is exempt!
    let child_on_table = PlacedObb::from_transform_and_bounds(
        "plate_1",
        [0.0, 0.85, 0.0],
        0.0,
        [-0.14, 0.0, -0.14],
        [0.14, 0.12, 0.14],
        PlacementLayer::Layer3SurfaceClutter,
        Some("table".into()),
        false,
        false,
        true,
    );
    assert!(!obbs_conflict(&a, &child_on_table, 0.0));

    // Vertical Y-interval separation: wall sconce at y=[1.60, 1.95] over low bench y=[0.0, 0.52]
    let bench = PlacedObb::from_transform_and_bounds(
        "bench",
        [0.0, 0.0, 0.0],
        0.0,
        [-0.6, 0.0, -0.3],
        [0.6, 0.52, 0.3],
        PlacementLayer::Layer1WallAnchor,
        None,
        false,
        false,
        true,
    );
    let sconce = PlacedObb::from_transform_and_bounds(
        "sconce",
        [0.0, 1.60, 0.0],
        0.0,
        [-0.2, 0.0, -0.2],
        [0.2, 0.35, 0.2],
        PlacementLayer::Layer4WallDecor,
        None,
        false,
        true,
        false,
    );
    assert!(!obbs_conflict(&bench, &sconce, 0.0));

    // Flat rug under table is exempt; two overlapping rugs DO conflict!
    let rug_a = PlacedObb::from_transform_and_bounds(
        "rug_a",
        [0.0, 0.005, 0.0],
        0.0,
        [-1.1, 0.0, -0.8],
        [1.1, 0.02, 0.8],
        PlacementLayer::Layer4FloorRug,
        None,
        true,
        false,
        false,
    );
    let rug_b = PlacedObb::from_transform_and_bounds(
        "rug_b",
        [0.2, 0.005, 0.0],
        0.0,
        [-1.1, 0.0, -0.8],
        [1.1, 0.02, 0.8],
        PlacementLayer::Layer4FloorRug,
        None,
        true,
        false,
        false,
    );
    assert!(!obbs_conflict(&a, &rug_a, 0.0));
    assert!(obbs_conflict(&rug_a, &rug_b, 0.0));
}

#[test]
fn all_14_room_archetypes_solve_cleanly_with_zero_violations() {
    let rules = PropPlacementRules::canonical_default();
    let index = PropSurfaceIndex::canonical_default();

    let all_14 = [
        "tavern_inn",
        "blacksmith_forge",
        "alchemist_apothecary",
        "library_study",
        "noble_hall",
        "peasant_home",
        "kitchen_bakery",
        "shop_market_interior",
        "temple_shrine",
        "guardhouse_barracks",
        "warehouse_cellar",
        "bathhouse_courtyard",
        "guild_hall",
        "harbor_customs_dock",
    ];
    assert_eq!(rules.room_archetypes.len(), 14);

    for (i, arch) in all_14.iter().enumerate() {
        let req = make_standard_room_request(arch, 4.5, 4.0, 2026_000 + i as u64);
        let res = solve_interior_room(&req, &rules, &index);
        assert_eq!(res.archetype_id, *arch);
        assert!(
            !res.placements.is_empty(),
            "archetype '{arch}' must produce placements"
        );
        assert!(
            res.invariants.passed,
            "archetype '{arch}' failed invariants: {:?}",
            res.invariants.violations
        );
        assert_eq!(res.invariants.obb_overlap_count, 0, "arch={arch}");
        assert_eq!(res.invariants.doorway_violations, 0, "arch={arch}");
        assert_eq!(res.invariants.window_cone_violations, 0, "arch={arch}");
        assert!(res.invariants.nav_reachable, "arch={arch}");
        assert_eq!(res.invariants.surface_overhang_count, 0, "arch={arch}");
        assert_eq!(res.invariants.surface_overlap_count, 0, "arch={arch}");
        assert_eq!(res.invariants.dry_fluid_violations, 0, "arch={arch}");
        assert_eq!(res.layout_digest_sha256.len(), 64);

        // Verify flammable-rug prohibition in forge & bakery
        if *arch == "blacksmith_forge" || *arch == "kitchen_bakery" {
            assert!(
                res.placements.iter().all(|p| !p.is_flat_rug),
                "{arch} must forbid flammable floor rugs"
            );
        }
    }
}

#[test]
fn interior_determinism_order_invariance_and_seed_variation() {
    let rules = PropPlacementRules::canonical_default();
    let index = PropSurfaceIndex::canonical_default();

    let req_a = make_standard_room_request("tavern_inn", 4.8, 4.2, 9001);
    let res_a1 = solve_interior_room(&req_a, &rules, &index);
    let res_a2 = solve_interior_room(&req_a, &rules, &index);
    assert_eq!(res_a1.layout_digest_sha256, res_a2.layout_digest_sha256);
    assert_eq!(res_a1.placements, res_a2.placements);

    // Reverse & rotate room vertices AND reverse openings order -> bit-exact identical digest!
    let mut req_shuffled = req_a.clone();
    req_shuffled.room.vertices.reverse();
    req_shuffled.room.vertices.rotate_left(2);
    req_shuffled.openings.reverse();
    let res_shuf = solve_interior_room(&req_shuffled, &rules, &index);
    assert_eq!(
        res_a1.layout_digest_sha256, res_shuf.layout_digest_sha256,
        "rotated/reversed polygon vertices and shuffled openings must yield bit-exact identical digest"
    );

    // Different seed -> distinct valid layout!
    let req_b = make_standard_room_request("tavern_inn", 4.8, 4.2, 999999);
    let res_b = solve_interior_room(&req_b, &rules, &index);
    assert!(res_b.invariants.passed);
    assert_ne!(res_a1.layout_digest_sha256, res_b.layout_digest_sha256);
}

#[test]
fn building_stratum_shell_refused_and_multi_story_enterable_order_invariant() {
    let rules = PropPlacementRules::canonical_default();
    let index = PropSurfaceIndex::canonical_default();

    let pg = PartGraph {
        floors: FloorSpec::Measured(vec![
            FloorSlab {
                floor_id: 0,
                elevation_m: 0.0,
                ceiling_m: 3.2,
                thickness_m: 0.2,
            },
            FloorSlab {
                floor_id: 1,
                elevation_m: 3.4,
                ceiling_m: 3.0,
                thickness_m: 0.2,
            },
        ]),
        rooms: vec![
            RoomPolygon {
                room_id: "ground_tavern".into(),
                floor_id: 0,
                kind: "tavern".into(),
                vertices: rect_verts(0.0, 0.0, 4.5, 4.0),
                work_surfaces: Vec::new(),
            },
            RoomPolygon {
                room_id: "upper_bedroom".into(),
                floor_id: 1,
                kind: "bedroom".into(),
                vertices: rect_verts(0.0, 0.0, 4.0, 3.5),
                work_surfaces: Vec::new(),
            },
        ],
        openings: vec![Opening {
            id: "front_door".into(),
            kind: OpeningKind::Door,
            floor_id: 0,
            room_a: "ground_tavern".into(),
            room_b: None,
            is_entrance: true,
            center: Vec2 { x: 0.0, z: 4.0 },
            width_m: 1.2,
            height_m: 2.2,
            clear_samples: 4,
            total_samples: 4,
            infill: None,
            has_glass_pane: false,
            swing_inward: true,
        }],
        stairs: vec![StairLink {
            id: "stair_up".into(),
            from_floor_id: 0,
            to_floor_id: 1,
            from_room_id: "ground_tavern".into(),
            to_room_id: "upper_bedroom".into(),
            landing_from: Vec2 { x: -3.0, z: -2.5 },
            landing_to: Vec2 { x: -3.0, z: -2.5 },
            width_m: 1.1,
            rise_m: 3.4,
        }],
        obstacles: Vec::new(),
    };

    // Counterexample: Shell building refused cleanly with 0 interior rooms
    let shell_req = BuildingSolveRequest {
        world_seed: 77,
        site_revision: 1,
        building_id: "shell_manor".into(),
        building_stratum: BuildingStratum::Shell,
        part_graph: pg.clone(),
        room_archetype_overrides: BTreeMap::new(),
        prefer_baked: true,
    };
    let shell_res = solve_building_interiors(&shell_req, &rules, &index);
    assert!(shell_res.rooms.is_empty());
    assert_eq!(
        shell_res.rejected_building_reason,
        Some(PlacementRejectReason::NonEnterableBuilding)
    );

    // Enterable multi-story solves both floors & is invariant to reversed room list
    let ent_req = BuildingSolveRequest {
        world_seed: 77,
        site_revision: 1,
        building_id: "canal_tavern".into(),
        building_stratum: BuildingStratum::Enterable,
        part_graph: pg.clone(),
        room_archetype_overrides: BTreeMap::new(),
        prefer_baked: true,
    };
    let ent_res_a = solve_building_interiors(&ent_req, &rules, &index);
    assert_eq!(ent_res_a.rooms.len(), 2);
    assert!(ent_res_a.rooms.iter().all(|r| r.invariants.passed));

    let mut pg_rev = pg;
    pg_rev.rooms.reverse();
    let ent_req_rev = BuildingSolveRequest {
        part_graph: pg_rev,
        ..ent_req
    };
    let ent_res_b = solve_building_interiors(&ent_req_rev, &rules, &index);
    assert_eq!(
        ent_res_a.layout_digest_sha256, ent_res_b.layout_digest_sha256,
        "multi-room building digest must be invariant to room order"
    );
}

#[test]
fn counterexample_window_light_cone_rejects_tall_and_allows_low_bench() {
    let mut rules = PropPlacementRules::canonical_default();
    let index = PropSurfaceIndex::canonical_default();

    // Room with wide windows covering ALL 4 walls except tiny corners -> ONLY under-window low bench fits!
    let mut room_req = RoomSolveRequest {
        world_seed: 555,
        site_revision: 1,
        building_id: "sunroom".into(),
        building_stratum: BuildingStratum::Enterable,
        room: RoomPolygon {
            room_id: "sun_parlor".into(),
            floor_id: 0,
            kind: "window_test".into(),
            vertices: rect_verts(0.0, 0.0, 2.6, 2.2),
            work_surfaces: Vec::new(),
        },
        all_rooms: Vec::new(),
        floor_slab: FloorSlab {
            floor_id: 0,
            elevation_m: 0.0,
            ceiling_m: 3.0,
            thickness_m: 0.2,
        },
        openings: vec![
            Opening {
                id: "door_s".into(),
                kind: OpeningKind::Door,
                floor_id: 0,
                room_a: "sun_parlor".into(),
                room_b: None,
                is_entrance: true,
                center: Vec2 { x: 0.0, z: 2.2 },
                width_m: 1.2,
                height_m: 2.2,
                clear_samples: 4,
                total_samples: 4,
                infill: None,
                has_glass_pane: false,
                swing_inward: true,
            },
            Opening {
                id: "win_n".into(),
                kind: OpeningKind::Window,
                floor_id: 0,
                room_a: "sun_parlor".into(),
                room_b: None,
                is_entrance: false,
                center: Vec2 { x: 0.0, z: -2.2 },
                width_m: 4.4,
                height_m: 1.4,
                clear_samples: 4,
                total_samples: 4,
                infill: Some(WindowInfill::Glass),
                has_glass_pane: false,
                swing_inward: false,
            },
            Opening {
                id: "win_e".into(),
                kind: OpeningKind::Window,
                floor_id: 0,
                room_a: "sun_parlor".into(),
                room_b: None,
                is_entrance: false,
                center: Vec2 { x: 2.6, z: 0.0 },
                width_m: 3.6,
                height_m: 1.4,
                clear_samples: 4,
                total_samples: 4,
                infill: Some(WindowInfill::Glass),
                has_glass_pane: false,
                swing_inward: false,
            },
            Opening {
                id: "win_w".into(),
                kind: OpeningKind::Window,
                floor_id: 0,
                room_a: "sun_parlor".into(),
                room_b: None,
                is_entrance: false,
                center: Vec2 { x: -2.6, z: 0.0 },
                width_m: 3.6,
                height_m: 1.4,
                clear_samples: 4,
                total_samples: 4,
                infill: Some(WindowInfill::Glass),
                has_glass_pane: false,
                swing_inward: false,
            },
        ],
        stairs: Vec::new(),
        obstacles: Vec::new(),
        archetype_hint: Some("window_test".into()),
        prefer_baked: true,
    };

    // Custom test archetype asking for 1 tall bookcase (2.10m > 0.95m sill) + 1 low bench (0.52m <= 0.95m sill)
    let mut arch = rules.room_archetypes["library_study"].clone();
    arch.layer1_wall_anchors = vec![
        WallAnchorRule {
            role: "bookcase".into(),
            placement_mode: WallPlacementMode::UnderWindowOk,
            count_range: [1, 1],
            front_apron_m: 0.0,
            required: true,
            surface_clutter_profile: None,
        },
        WallAnchorRule {
            role: "low_bench".into(),
            placement_mode: WallPlacementMode::UnderWindowOk,
            count_range: [1, 1],
            front_apron_m: 0.0,
            required: true,
            surface_clutter_profile: None,
        },
    ];
    arch.layer2_vignettes.clear();
    arch.layer4_decor.wall_hanging_roles.clear();
    arch.layer4_decor.corner_clutter_roles.clear();
    arch.layer4_decor.rug_role = None;
    rules
        .room_archetypes
        .insert("window_test".to_string(), arch);
    rules
        .role_pools
        .insert("low_bench".into(), vec!["c10_urb_stoneslab_alley_bench".into()]);

    let res = solve_interior_room(&room_req, &rules, &index);
    assert!(res.invariants.passed);
    assert_eq!(res.invariants.window_cone_violations, 0);
    // Tall bookcase must NOT be placed inside window cones!
    assert!(
        res.placements.iter().all(|p| p.role != "bookcase"),
        "tall bookcase (>0.95m) must be rejected in WindowLightCone"
    );
    // Low bench (0.52m <= 0.95m) MUST be accepted under window!
    assert!(
        res.placements.iter().any(|p| p.role == "low_bench"),
        "low bench (<=0.95m) must be accepted under window"
    );

    // Direct invariant counterexample check: force a tall bookcase into north window cone
    let tall_meta = index.get_or_fallback("c5_furn_scholar_bookcase_scattered_scrolls");
    let illegal_tall = PlacedProp::from_spec(PlacedPropSpec {
        placement_id: "illegal_tall".into(),
        role: "bookcase".into(),
        layer: PlacementLayer::Layer1WallAnchor,
        world_pos: [0.0, 0.0, -1.85],
        yaw_rad: 0.0,
        meta: &tall_meta,
        parent_placement_id: None,
        atomic_port_id: None,
        vignette_id: None,
        room_id: Some("sun_parlor".into()),
        floor_id: Some(0),
        district_id: None,
        is_flat_rug: false,
        is_wall_decor: false,
        small_prop_cutoff_m: 1.5,
        priority_rank: 1,
    });
    room_req.archetype_hint = Some("library_study".into());
    let inv = verify_interior_invariants(&room_req, &[illegal_tall], &rules, &index);
    assert!(!inv.passed);
    assert!(inv.window_cone_violations >= 1);
}

#[test]
fn vignette_integrated_seating_guard_and_size_degradation_l_m_s() {
    let mut rules = PropPlacementRules::canonical_default();
    let index = PropSurfaceIndex::canonical_default();

    // 1. Test integrated_seating=true prevents child chair spawning!
    rules.role_pools.insert(
        "integrated_bench_table_only".into(),
        vec!["c3_it_furn_ironbound_pine_feast_bench_table".into()],
    );
    rules.vignette_templates.insert(
        "integrated_only_vig".into(),
        VignetteTemplateRule {
            root_role: "integrated_bench_table_only".into(),
            min_room_area_m2: 6.0,
            degrade_to: None,
            align_to_wall_offset_m: None,
            under_rug_role: None,
            surface_clutter_profile: Some("tavern_feast_table".into()),
            children: vec![VignetteChildRule {
                slot_id: "seat_ring".into(),
                role: "dining_seat".into(),
                pattern: VignetteChildPattern::PerimeterInward,
                offset_xz: None,
                yaw_offset_deg: None,
                count_range: Some([4, 4]),
                spacing_m: Some(0.68),
                radius_range_m: None,
                slide_out_range_m: Some([0.0, 0.15]),
                yaw_jitter_deg: Some(10.0),
                skip_if_root_integrated_seating: true,
                optional_drop_on_collision: true,
            }],
        },
    );
    let mut arch = rules.room_archetypes["tavern_inn"].clone();
    arch.layer1_wall_anchors.clear();
    arch.layer2_vignettes = vec![seed_core::prop_placement::VignetteAssignmentRule {
        template_id: "integrated_only_vig".into(),
        count_range: [1, 1],
        required: true,
    }];
    rules
        .room_archetypes
        .insert("integrated_test".into(), arch);

    let req_int = make_standard_room_request("integrated_test", 4.0, 3.5, 42);
    let res_int = solve_interior_room(&req_int, &rules, &index);
    assert!(res_int.invariants.passed);
    assert!(res_int
        .placements
        .iter()
        .any(|p| p.entry_id == "c3_it_furn_ironbound_pine_feast_bench_table"));
    assert_eq!(
        res_int
            .placements
            .iter()
            .filter(|p| p.layer == PlacementLayer::Layer2VignetteChild)
            .count(),
        0,
        "integrated_seating=true root must skip spawning extra chairs!"
    );

    // 2. Test L -> M -> S size degradation in a small 10.2 m^2 cottage room (`dining_feast_cluster` min 18m^2 -> degrades to `tea_nook_cluster`!)
    let mut small_req = make_standard_room_request("tavern_inn", 1.85, 1.85, 101);
    small_req.archetype_hint = Some("tavern_inn".into());
    let small_res = solve_interior_room(&small_req, &PropPlacementRules::canonical_default(), &index);
    assert!(small_res.invariants.passed);
    // In a 13.7 m^2 room, dining_feast_cluster (18 m^2) must NOT place the giant banquet table
    assert!(
        small_res
            .placements
            .iter()
            .all(|p| p.entry_id != "c8_fest_autumn_tasting_banquet_table"),
        "small room must degrade L -> M/S rather than cramming banquet table"
    );
}

#[test]
fn layer3_surface_packing_atomic_ports_fallback_and_zero_overhang() {
    let rules = PropPlacementRules::canonical_default();
    let index = PropSurfaceIndex::canonical_default();

    // Tier A: AtomicPorts table
    let table_meta = index.get_or_fallback("c1_furn_trestle_feast_dining_table");
    let parent_table = PlacedProp::from_spec(PlacedPropSpec {
        placement_id: "tbl_01".into(),
        role: "dining_table_medium".into(),
        layer: PlacementLayer::Layer2VignetteRoot,
        world_pos: [2.0, 0.0, -1.5],
        yaw_rad: 0.35,
        meta: &table_meta,
        parent_placement_id: None,
        atomic_port_id: None,
        vignette_id: Some("v1".into()),
        room_id: Some("hall".into()),
        floor_id: Some(0),
        district_id: None,
        is_flat_rug: false,
        is_wall_decor: false,
        small_prop_cutoff_m: 1.5,
        priority_rank: 50,
    });
    let profile = &rules.surface_clutter_profiles["tavern_feast_table"];
    let (items, _rejs) = pack_surface_clutter(
        &parent_table,
        &table_meta,
        profile,
        &rules,
        &index,
        3.2,
        12345,
        true,
        200,
    );
    assert!(!items.is_empty(), "Tier A atomic ports must populate tabletop clutter");
    assert!(items
        .iter()
        .all(|it| it.parent_placement_id.as_deref() == Some("tbl_01")
            && it.atomic_port_id.as_deref().is_some_and(|p| p.starts_with("surface_place_"))));

    let refs: Vec<&PlacedProp> = items.iter().collect();
    let (overhangs, overlaps) =
        verify_surface_children(&parent_table, &table_meta, &refs, 3.2, 0.08, 0.04);
    assert_eq!(overhangs, 0, "Tier A tabletop clutter must have 0 overhang");
    assert_eq!(overlaps, 0, "Tier A tabletop clutter must have 0 overlap");

    // Tier B: FlatTopFallback desk
    let desk_meta = index.get_or_fallback("c3_ms_furn_royal_seal_oak_high_desk");
    let surfs = discover_surfaces(0.0, &desk_meta, 3.0, 0.08);
    assert_eq!(surfs.len(), 1);
    assert!(surfs[0].is_fallback);
    assert_eq!(surfs[0].port_id, "flat_top_fallback");

    // SurfacePolicy::None (hearth) must synthesize ZERO surfaces!
    let hearth_meta = index.get_or_fallback("c1_furn_roasting_spit_tavern_hearth");
    assert!(discover_surfaces(0.0, &hearth_meta, 3.0, 0.08).is_empty());

    // Low ceiling clearance height-cap rejection check
    let mut low_ceil_meta = desk_meta.clone();
    low_ceil_meta.surface_policy = SurfacePolicy::FlatTopFallback;
    let low_surfs = discover_surfaces(0.0, &low_ceil_meta, 0.96, 0.08); // only 0.14m above 0.82m desk!
    assert_eq!(low_surfs.len(), 1);
    assert!((low_surfs[0].clearance_h - 0.14).abs() < 1e-6);
}

#[test]
fn counterexample_astar_detects_blocked_corridor_and_trapped_socket() {
    let corridor_verts = rect_verts(0.0, 0.0, 3.0, 1.5);
    let door_w = Vec2 { x: -3.0, z: 0.0 };
    let door_e = Vec2 { x: 3.0, z: 0.0 };
    let targets = vec![NavTarget {
        id: "door_e".into(),
        pos: door_e,
        is_portal: true,
        owner_placement_id: None,
        owner_vignette_id: None,
    }];

    // Empty corridor is reachable
    let clear_rep = verify_room_reachability(
        &corridor_verts,
        0.0,
        door_w,
        &targets,
        &[],
        &BTreeMap::new(),
        NavGridConfig::default(),
    );
    assert!(clear_rep.all_reachable);

    // Full-width barrier blocks final corridor!
    let wall_blocker = PlacedObb::from_aabb_xz(
        "barrier",
        -0.4,
        0.4,
        -1.45,
        1.45,
        0.0,
        2.0,
        PlacementLayer::Layer1WallAnchor,
    );
    let blocked_rep = verify_room_reachability(
        &corridor_verts,
        0.0,
        door_w,
        &targets,
        &[wall_blocker],
        &BTreeMap::new(),
        NavGridConfig::default(),
    );
    assert!(!blocked_rep.all_reachable);
    assert!(blocked_rep.unreachable_targets.contains(&"door_e".to_string()));
}

#[test]
fn exterior_all_5_zones_solve_cleanly_with_determinism_and_dry_fluids() {
    let rules = PropPlacementRules::canonical_default();
    let index = PropSurfaceIndex::canonical_default();

    let req = ExteriorDistrictRequest {
        world_seed: 20261222,
        site_revision: 11,
        district_id: "zone_b_market".into(),
        chunk_x: 0,
        chunk_z: 0,
        streets: vec![
            StreetSegmentInput {
                id: "main_avenue".into(),
                pts: vec![[-40.0, 2.0, -35.0], [40.0, 2.0, -35.0]],
                width_m: 8.0,
                kind: "avenue".into(),
                grade: 0.02,
                layer: 0,
            },
            // Elevated switchback bridge MUST be skipped!
            StreetSegmentInput {
                id: "bridge_skip".into(),
                pts: vec![[-30.0, 12.0, -50.0], [30.0, 12.0, -50.0]],
                width_m: 6.0,
                kind: "switchback_bridge".into(),
                grade: 0.08,
                layer: 1,
            },
        ],
        buildings: vec![BuildingFacadeInput {
            building_id: "market_tavern_01".into(),
            center_xz: [-25.0, -20.0],
            half_extents_xz: [5.0, 4.0],
            yaw_rad: 0.0,
            floor_y_m: 2.0,
            role: "tavern".into(),
            exterior_doors: vec![ExteriorDoorInput {
                pos_xz: [-25.0, -16.0],
                width_m: 1.3,
                outward_normal_xz: [0.0, 1.0],
            }],
        }],
        plazas: vec![PlazaZoneInput {
            plaza_id: "grand_market_square".into(),
            center_xz: [15.0, 10.0],
            radius_m: 18.0,
            elevation_y_m: 2.0,
            incoming_street_angles_rad: vec![0.0, std::f64::consts::PI],
            tavern_bakery_angles_rad: vec![std::f64::consts::FRAC_PI_2],
        }],
        harbor_piers: vec![
            HarborPierInput {
                pier_id: "north_quay".into(),
                edge_start_xz: [-40.0, 45.0],
                edge_end_xz: [10.0, 45.0],
                inland_normal_xz: [0.0, 1.0],
                deck_depth_m: 9.0,
                deck_y_m: 2.0,
                water_level_y_m: 0.5, // +1.5m >= +0.35m safe!
                is_industrial: false,
            },
            // Submerged pier MUST be rejected!
            HarborPierInput {
                pier_id: "flooded_dock".into(),
                edge_start_xz: [20.0, 45.0],
                edge_end_xz: [40.0, 45.0],
                inland_normal_xz: [0.0, 1.0],
                deck_depth_m: 8.0,
                deck_y_m: 0.70,
                water_level_y_m: 0.50, // only +0.20m < +0.35m!
                is_industrial: false,
            },
        ],
        exclusions: vec![ExclusionVolume {
            id: "underpass_01".into(),
            kind: "underpass".into(),
            min_x: -5.0,
            max_x: 5.0,
            min_z: -45.0,
            max_z: -25.0,
            min_y: 0.0,
            max_y: 10.0,
        }],
        prefer_baked: true,
    };

    let flat_oracle = FlatBearingOracle { elevation_y_m: 2.0 };
    let res_a = solve_exterior_district(&req, &rules, &index, Some(&flat_oracle));
    assert!(
        res_a.invariants.passed,
        "exterior invariants failed: {:?}",
        res_a.invariants.violations
    );
    assert_eq!(res_a.invariants.obb_overlap_count, 0);
    assert_eq!(res_a.invariants.doorway_violations, 0);
    assert_eq!(res_a.invariants.carriageway_violations, 0);
    assert_eq!(res_a.invariants.dry_fluid_violations, 0);

    // Check every zone contributed placements
    assert!(res_a.placements.iter().any(|p| p.layer == PlacementLayer::ExteriorCurb));
    assert!(res_a.placements.iter().any(|p| p.layer == PlacementLayer::ExteriorFacade));
    assert!(res_a.placements.iter().any(|p| p.layer == PlacementLayer::ExteriorPlaza));
    assert!(res_a.placements.iter().any(|p| p.layer == PlacementLayer::ExteriorHarbor));
    // Plaza stalls must also produce Layer 3 tabletop wares!
    assert!(res_a
        .placements
        .iter()
        .any(|p| p.layer == PlacementLayer::Layer3SurfaceClutter));
    // Submerged dock must be rejected with WaterSafetyLevelViolation
    assert!(res_a
        .rejected
        .iter()
        .any(|r| r.reason == PlacementRejectReason::WaterSafetyLevelViolation));
    // Dry fluid container compliance on plaza fountain / basin
    for p in &res_a.placements {
        if p.dry_fluid_container {
            assert_eq!(p.initial_volume_liters, 0.0);
            assert!(p.closed_shell);
        }
    }
    // Verify harbor haul lane [1.8m, 4.8m] has ZERO placements
    for p in res_a
        .placements
        .iter()
        .filter(|p| p.layer == PlacementLayer::ExteriorHarbor)
    {
        assert!(p.pos_m[1] >= 0.5 + HARBOR_WATER_SAFETY_MARGIN_M - 0.01);
        let inland = p.pos_m[2] - 45.0;
        assert!(
            inland < HARBOR_HAUL_LANE_START_M || inland > HARBOR_HAUL_LANE_END_M,
            "harbor prop {} at inland {:.2}m encroaches 3.0m haul lane!",
            p.placement_id,
            inland
        );
    }

    // Order-invariance across shuffled streets/piers
    let mut req_shuf = req.clone();
    req_shuf.streets.reverse();
    req_shuf.harbor_piers.reverse();
    let res_b = solve_exterior_district(&req_shuf, &rules, &index, Some(&flat_oracle));
    assert_eq!(res_a.layout_digest_sha256, res_b.layout_digest_sha256);

    // Zone 5: Wilderness camps, trail forks, and woodland trunk rings outside Capital mask
    let wild_req = WildernessChunkRequest {
        world_seed: 20261222,
        site_revision: 11,
        region_id: "whispering_wilds".into(),
        chunk_x: 3,
        chunk_z: -2,
        chunk_size_m: 128.0,
        biome: "emerald_forest".into(),
        trail_polylines: vec![vec![[180.0, 5.0, 120.0], [220.0, 5.0, 120.0]]],
        trail_forks: vec![
            [160.0, 5.0, 100.0], // Valid wilds fork
            [5.0, 2.0, 5.0],     // Inside Capital mask -> MUST be rejected!
        ],
        mature_tree_trunks: vec![TreeTrunkAnchor {
            id: "oak_01".into(),
            pos: [210.0, 5.0, 160.0],
            trunk_radius_m: 0.45,
            slope_deg: 8.0,
        }],
        capital_mask_rects: vec![[-60.0, 60.0, -60.0, 60.0]],
        diorama_clearings: Vec::new(),
        prefer_baked: true,
    };
    let wild_oracle = FlatBearingOracle { elevation_y_m: 5.0 };
    let wild_res = solve_wilderness_chunk(&wild_req, &rules, &index, Some(&wild_oracle));
    assert!(wild_res.invariants.passed);
    assert!(!wild_res.placements.is_empty());
    // No wilderness prop may lie inside expanded Capital mask [-74..74, -74..74]
    for p in &wild_res.placements {
        let inside_expanded_cap =
            p.pos_m[0] > -74.0 && p.pos_m[0] < 74.0 && p.pos_m[2] > -74.0 && p.pos_m[2] < 74.0;
        assert!(
            !inside_expanded_cap,
            "wilderness prop {} entered 14m Capital exclusion margin!",
            p.placement_id
        );
    }
    assert!(wild_res
        .rejected
        .iter()
        .any(|r| r.reason == PlacementRejectReason::ProtectedVolumeExcluded));
}

#[test]
fn bearing_v7_5point_grounding_rejects_macro_fallback_and_steep_slopes() {
    let rules = PropPlacementRules::canonical_default();
    let index = PropSurfaceIndex::canonical_default();

    let req = ExteriorDistrictRequest {
        world_seed: 31415,
        site_revision: 3,
        district_id: "zone_b_market".into(),
        chunk_x: 0,
        chunk_z: 0,
        streets: Vec::new(),
        buildings: Vec::new(),
        plazas: vec![PlazaZoneInput {
            plaza_id: "slope_plaza".into(),
            center_xz: [0.0, 0.0],
            radius_m: 15.0,
            elevation_y_m: 10.0,
            incoming_street_angles_rad: vec![0.0],
            tavern_bakery_angles_rad: Vec::new(),
        }],
        harbor_piers: Vec::new(),
        exclusions: Vec::new(),
        prefer_baked: true,
    };

    // 1. Mild slope (0.04 m/m -> across 2.7m fountain delta ~0.09m <= 0.18m): snapped cleanly to min_corner_y
    let mild = SlopedPlaneBearingOracle {
        base_y_m: 10.0,
        slope_x: 0.04,
        slope_z: 0.0,
    };
    let mut res_mild = solve_exterior_district(&req, &rules, &index, None);
    let initial_count = res_mild.placements.len();
    assert!(initial_count > 5);
    apply_bearing_oracle(&mut res_mild, &rules, &index, &mild);
    assert_eq!(res_mild.placements.len(), initial_count);

    // 2. Steep cliff slope (0.50 m/m -> delta > 0.50m >> 0.18m formal limit): formal plaza props rejected!
    let steep = SlopedPlaneBearingOracle {
        base_y_m: 10.0,
        slope_x: 0.50,
        slope_z: 0.0,
    };
    let mut res_steep = solve_exterior_district(&req, &rules, &index, None);
    apply_bearing_oracle(&mut res_steep, &rules, &index, &steep);
    assert!(res_steep
        .rejected
        .iter()
        .any(|r| r.reason == PlacementRejectReason::SlopeExceeded));
    assert!(res_steep.placements.len() < initial_count);

    // 3. MacroFallback / Visual bearing MUST be rejected with UnverifiedBearing!
    struct FakeMacroFallbackOracle;
    impl ExteriorBearingOracle for FakeMacroFallbackOracle {
        fn sample_bearing(&self, _x: f64, _z: f64, _hint_y: f64) -> BearingSample {
            BearingSample::unverified(10.0, "macro_fallback", true)
        }
    }
    let mut res_unver = solve_exterior_district(&req, &rules, &index, None);
    let pre_count = res_unver
        .placements
        .iter()
        .filter(|p| p.layer != PlacementLayer::Layer3SurfaceClutter)
        .count();
    let pre_rej = res_unver.rejected.len();
    apply_bearing_oracle(&mut res_unver, &rules, &index, &FakeMacroFallbackOracle);
    assert!(res_unver.placements.is_empty());
    assert_eq!(
        res_unver.rejected[pre_rej..].len(),
        pre_count,
        "every exterior prop must emit an UnverifiedBearing rejection"
    );
    assert!(res_unver.rejected[pre_rej..]
        .iter()
        .all(|r| r.reason == PlacementRejectReason::UnverifiedBearing));

    // 4. Batched probe map workflow matching SeedWorldGenNode.query_bearing_v7
    let mut res_batch = solve_exterior_district(&req, &rules, &index, None);
    let probes = build_bearing_probe_batch(&res_batch.placements, &index);
    assert!(!probes.is_empty());
    assert_eq!(probes.len() % 5, 0, "must emit exactly 5 probes per exterior prop");
    let mut map = BTreeMap::new();
    for pr in &probes {
        map.insert(pr.probe_id.clone(), BearingSample::verified(12.5, "relief_columns"));
    }
    apply_bearing_sample_map(&mut res_batch, &rules, &index, &map);
    assert!(!res_batch.placements.is_empty());
    for p in res_batch
        .placements
        .iter()
        .filter(|p| p.layer != PlacementLayer::Layer3SurfaceClutter)
    {
        assert!(
            (p.pos_m[1] - 12.5).abs() <= 0.001,
            "prop {} expected snapped y=12.5, got {}",
            p.placement_id,
            p.pos_m[1]
        );
    }
    assert_eq!(
        res_batch.layout_digest_sha256,
        LayoutDigest::compute_sha256(&res_batch.placements)
    );
}

#[test]
fn rules_codec_json_roundtrip_and_invalid_constraints_rejected() {
    let rules = PropPlacementRules::canonical_default();
    validate_rules(&rules).expect("canonical default rules must validate");

    let json = serde_json::to_string(&rules).expect("serialize rules");
    let reparsed = parse_rules_json(&json).expect("reparse canonical rules");
    assert_eq!(rules, reparsed);

    let index = PropSurfaceIndex::canonical_default();
    let idx_json = serde_json::to_string(&index).expect("serialize surface index");
    let reparsed_idx = parse_surface_index_json(&idx_json).expect("reparse surface index");
    assert_eq!(index, reparsed_idx);

    // Reject door clearance < 1.25m
    let mut bad_door = rules.clone();
    bad_door.global_constraints.door_swing_clearance_radius_m = 0.80;
    assert!(validate_rules(&bad_door).is_err());

    // Reject road clearance < 0.80m
    let mut bad_road = rules.clone();
    bad_road.global_constraints.road_carriageway_clearance_m = 0.50;
    assert!(validate_rules(&bad_road).is_err());

    // Reject draw calls > 5
    let mut bad_dc = rules.clone();
    bad_dc.global_constraints.max_static_draw_calls_per_district = 8;
    assert!(validate_rules(&bad_dc).is_err());

    // Reject cyclic degrade_to chain
    let mut bad_cycle = rules.clone();
    if let Some(t) = bad_cycle.vignette_templates.get_mut("tea_nook_cluster") {
        t.degrade_to = Some("dining_feast_cluster".into());
    }
    assert!(validate_rules(&bad_cycle).is_err());

    // Ensure PropSurfaceMeta fallback works cleanly for unknown IDs
    let fb: PropSurfaceMeta = index.get_or_fallback("pi_item_unknown_test");
    assert_eq!(fb.entry_id, "pi_item_unknown_test");
    assert!(!fb.is_baked && !fb.supports_placement());
}

#[test]
fn logical_pool_requires_indexed_geometry_and_a_safe_world_resource() {
    let mut rules = PropPlacementRules::canonical_default();
    let mut index = PropSurfaceIndex::canonical_default();
    let mut valid = index
        .get("c1_furn_trestle_feast_dining_table")
        .unwrap()
        .clone();
    valid.is_baked = false;
    let mut pool = vec!["missing".to_owned()];
    for id in ["unbaked", "flat", "wet", "water", "fx", "baked"] {
        let mut meta = valid.clone();
        meta.entry_id = id.into();
        match id {
            "flat" => meta.bounds_max[2] = meta.bounds_min[2],
            "wet" => {
                meta.has_fluid_containers = true;
                meta.dry_fluid_only = false;
            }
            "water" => meta.stripped_static_water_voxels = 1,
            "fx" => meta.world_bake_route = "weather_fx".into(),
            "baked" => meta.is_baked = true,
            _ => {}
        }
        index.entries.insert(id.into(), meta);
        pool.push(id.to_owned());
    }
    rules.role_pools.insert("probe".into(), pool);
    for preference in [false, true] {
        assert_eq!(
            rules.resolve_role_candidates("probe", &index, preference),
            ["unbaked", "baked"]
        );
    }
}

#[test]
fn interior_wall_standoff_rug_lift_wall_decor_band_and_hearth_rug_safety() {
    let rules = PropPlacementRules::canonical_default();
    let index = PropSurfaceIndex::canonical_default();

    // Large tavern room: check Layer 1 flush standoff, Layer 2 chair organic jitter,
    // Layer 4 rug +0.005m anti-z-fighting lift & wall decor height band [1.50, 2.20]m!
    let req = make_standard_room_request("tavern_inn", 5.5, 5.0, 2026);
    let res = solve_interior_room(&req, &rules, &index);
    assert!(res.invariants.passed, "violations: {:?}", res.invariants.violations);

    // Layer 1 wall anchors must sit flush within ~0.03m of room walls
    let l1_props: Vec<&PlacedProp> = res
        .placements
        .iter()
        .filter(|p| p.layer == PlacementLayer::Layer1WallAnchor)
        .collect();
    assert!(!l1_props.is_empty(), "tavern must have Layer 1 wall anchors");
    for p in &l1_props {
        let obb = PlacedObb::from_placed_prop(p);
        let (min_x, max_x, min_z, max_z) = obb.aabb_xz();
        let min_wall_gap = (min_x - (-5.5))
            .abs()
            .min((5.5 - max_x).abs())
            .min((min_z - (-5.0)).abs())
            .min((5.0 - max_z).abs());
        assert!(
            min_wall_gap <= 0.04,
            "Layer 1 anchor {} should hug wall (~0.02m standoff), gap={:.3}m",
            p.placement_id,
            min_wall_gap
        );
    }

    // Layer 4 floor rugs must sit at floor_y + 0.005m with collision=false & cast_shadow=false
    for rug in res.placements.iter().filter(|p| p.is_flat_rug) {
        assert!((rug.pos_m[1] - (0.25 + 0.005)).abs() <= 0.001);
        assert!(!rug.collision_enabled);
        assert!(!rug.cast_shadow_default);
    }

    // Layer 4 wall decor must sit within [floor_y + 1.50, floor_y + 2.20]
    for wd in res.placements.iter().filter(|p| p.is_wall_decor) {
        assert!(
            wd.pos_m[1] >= 0.25 + 1.50 - 0.01 && wd.pos_m[1] <= 0.25 + 2.20 + 0.01,
            "wall decor {} mounted at y={:.3}m outside [1.75, 2.45]",
            wd.placement_id,
            wd.pos_m[1]
        );
        assert!(!wd.collision_enabled);
    }

    // Compact cottage with hearth right near center: flammable rug within 0.85m MUST be rejected!
    let tiny_hearth_req = make_standard_room_request("tavern_inn", 1.75, 1.75, 777);
    let tiny_res = solve_interior_room(&tiny_hearth_req, &rules, &index);
    assert!(
        tiny_res.invariants.passed,
        "tiny room violations: {:?}",
        tiny_res.invariants.violations
    );
    if tiny_res.placements.iter().any(|p| p.role == "tavern_hearth") {
        assert!(
            tiny_res.placements.iter().all(|p| !p.is_flat_rug)
                || tiny_res
                    .rejected
                    .iter()
                    .any(|r| r.reason == PlacementRejectReason::FlammableRugNearHearth),
            "rug cannot sit within 0.85m of hearth in tight room"
        );
    }
}

#[test]
fn real_wp_prop_02_rules_and_surface_index_load_and_solve_end_to_end() {
    let repo_root = std::path::Path::new(env!("CARGO_MANIFEST_DIR"))
        .parent()
        .expect("rust/ parent")
        .parent()
        .expect("repo root");
    let rules_path = repo_root.join("godot/data/prop_placement_rules.json");
    let index_path = repo_root.join("godot/data/prop_surface_index.json");

    let rules_raw = std::fs::read_to_string(&rules_path)
        .unwrap_or_else(|e| panic!("failed reading {}: {e}", rules_path.display()));
    let index_raw = std::fs::read_to_string(&index_path)
        .unwrap_or_else(|e| panic!("failed reading {}: {e}", index_path.display()));

    let rules = parse_rules_json(&rules_raw).expect("real prop_placement_rules.json must parse");
    let index =
        parse_surface_index_json(&index_raw).expect("real prop_surface_index.json must parse");

    assert_eq!(rules.schema_version, 1);
    assert_eq!(
        rules.room_archetypes.len(),
        14,
        "expected all 14 archetypes loaded from real rules JSON"
    );
    assert!(
        rules.vignette_templates.len() >= 13,
        "expected >= 13 vignette templates loaded, found {}",
        rules.vignette_templates.len()
    );
    let registry: seed_core::serde_json::Value = seed_core::serde_json::from_slice(
        &std::fs::read(repo_root.join("godot/data/full_catalog_registry.json")).unwrap(),
    )
    .unwrap();
    let entries = registry["entries"].as_array().unwrap();
    assert_eq!(registry["totalEntries"].as_u64(), Some(entries.len() as u64));
    let expected: std::collections::BTreeSet<_> = entries
        .iter()
        .map(|row| row["id"].as_str().unwrap())
        .collect();
    assert_eq!(expected.len(), entries.len(), "duplicate catalog ID");
    assert_eq!(
        index.entries.keys().map(String::as_str).collect::<std::collections::BTreeSet<_>>(),
        expected,
        "surface index must cover exactly the registered assets"
    );

    // A partial rendering install cannot change authoritative role membership or order.
    let mut partial = index.clone();
    for (i, meta) in partial.entries.values_mut().enumerate() {
        meta.is_baked = i % 2 == 0;
    }
    for (role, pool) in &rules.role_pools {
        assert_eq!(&rules.resolve_role_candidates(role, &index, true), pool);
        assert_eq!(&rules.resolve_role_candidates(role, &partial, true), pool);
    }

    // Every single one of the 14 room archetypes must solve cleanly with 0 OBB overlaps,
    // full reachability, and real tabletop Layer 3 clutter across surface-bearing rooms!
    let mut total_layer3 = 0usize;
    for arch_id in rules.room_archetypes.keys() {
        let req = make_standard_room_request(arch_id, 5.5, 5.0, 20261222);
        let res = solve_interior_room(&req, &rules, &index);
        assert_eq!(
            res.layout_digest_sha256,
            solve_interior_room(&req, &rules, &partial).layout_digest_sha256,
            "local bake state changed layout for {arch_id}"
        );
        assert_eq!(res.archetype_id, *arch_id);
        assert!(
            !res.placements.is_empty(),
            "real rules archetype '{arch_id}' emitted 0 placements"
        );
        assert!(
            res.invariants.passed,
            "real rules archetype '{arch_id}' invariants failed: {:?}",
            res.invariants.violations
        );
        assert_eq!(res.invariants.obb_overlap_count, 0);
        assert!(res.invariants.nav_reachable);
        assert_eq!(res.invariants.dry_fluid_violations, 0);
        total_layer3 += res
            .placements
            .iter()
            .filter(|p| p.layer == PlacementLayer::Layer3SurfaceClutter)
            .count();
    }
    assert!(
        total_layer3 > 0,
        "real rules + surface index must emit Layer 3 surface clutter across the 14 archetypes"
    );

    // Verify all 4 urban exterior zones + stall Layer 3 clutter with real rules + real index
    let ext_req = ExteriorDistrictRequest {
        world_seed: 20261222,
        site_revision: 1,
        district_id: "zone_b_market".into(),
        chunk_x: 0,
        chunk_z: 0,
        streets: vec![StreetSegmentInput {
            id: "market_ave".into(),
            pts: vec![[-40.0, 0.0, 22.0], [40.0, 0.0, 22.0]],
            width_m: 6.0,
            kind: "main_avenue".into(),
            grade: 0.0,
            layer: 0,
        }],
        buildings: vec![BuildingFacadeInput {
            building_id: "b_tavern_1".into(),
            center_xz: [-12.0, 32.0],
            half_extents_xz: [5.0, 4.0],
            yaw_rad: std::f64::consts::PI,
            floor_y_m: 0.0,
            role: "tavern".into(),
            exterior_doors: vec![ExteriorDoorInput {
                pos_xz: [-12.0, 28.0],
                width_m: 1.2,
                outward_normal_xz: [0.0, -1.0],
            }],
        }],
        plazas: vec![PlazaZoneInput {
            plaza_id: "plaza_main".into(),
            center_xz: [0.0, 0.0],
            radius_m: 16.0,
            elevation_y_m: 0.0,
            incoming_street_angles_rad: vec![0.0, std::f64::consts::PI],
            tavern_bakery_angles_rad: vec![std::f64::consts::FRAC_PI_2],
        }],
        harbor_piers: vec![HarborPierInput {
            pier_id: "pier_south".into(),
            edge_start_xz: [-20.0, -35.0],
            edge_end_xz: [20.0, -35.0],
            inland_normal_xz: [0.0, 1.0],
            deck_depth_m: 10.0,
            deck_y_m: 2.0,
            water_level_y_m: 0.0,
            is_industrial: false,
        }],
        exclusions: Vec::new(),
        prefer_baked: true,
    };
    let flat = FlatBearingOracle { elevation_y_m: 2.0 };
    let ext_res = solve_exterior_district(&ext_req, &rules, &index, Some(&flat));
    assert!(
        ext_res.invariants.passed,
        "real exterior invariants failed: {:?}",
        ext_res.invariants.violations
    );
    assert!(
        ext_res
            .placements
            .iter()
            .any(|p| p.layer == PlacementLayer::ExteriorCurb),
        "real rules must populate ExteriorCurb"
    );
    assert!(
        ext_res
            .placements
            .iter()
            .any(|p| p.layer == PlacementLayer::ExteriorFacade),
        "real rules must populate ExteriorFacade"
    );
    assert!(
        ext_res
            .placements
            .iter()
            .any(|p| p.layer == PlacementLayer::ExteriorPlaza),
        "real rules must populate ExteriorPlaza"
    );
    assert!(
        ext_res
            .placements
            .iter()
            .any(|p| p.layer == PlacementLayer::ExteriorHarbor),
        "real rules must populate ExteriorHarbor"
    );

    // Verify Zone 5 Wilderness chunk with real rules + real index
    let wild_req = WildernessChunkRequest {
        world_seed: 20261222,
        site_revision: 1,
        region_id: "highland_wilds".into(),
        chunk_x: 3,
        chunk_z: -2,
        chunk_size_m: 64.0,
        biome: "birch_woodland".into(),
        trail_polylines: vec![vec![[100.0, 0.0, 100.0], [140.0, 0.0, 100.0]]],
        trail_forks: vec![[120.0, 0.0, 100.0]],
        mature_tree_trunks: vec![TreeTrunkAnchor {
            id: "tree_1".into(),
            pos: [130.0, 0.0, 125.0],
            trunk_radius_m: 0.4,
            slope_deg: 4.0,
        }],
        capital_mask_rects: vec![[-50.0, 50.0, -50.0, 50.0]],
        diorama_clearings: Vec::new(),
        prefer_baked: true,
    };
    let wild_res = solve_wilderness_chunk(&wild_req, &rules, &index, Some(&flat));
    assert!(
        wild_res.invariants.passed,
        "real wilderness invariants failed: {:?}",
        wild_res.invariants.violations
    );
    assert!(
        wild_res
            .placements
            .iter()
            .any(|p| p.layer == PlacementLayer::ExteriorWilderness),
        "real rules must populate ExteriorWilderness"
    );
}
