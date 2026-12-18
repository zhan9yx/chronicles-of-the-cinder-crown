//! Session 0 M3 Wave W311 Seat 311A Acceptance Tests (`C`).
//! Covers: INSTALLED_TICKETS "311A", multi-story room graph, irregular polygon,
//! 0-door rejection, numeric floor count masquerading as elevation, glass in passage,
//! final passage blocked, seeded furnishing clearance, and 393-building census invariants.

use seed_core::room_kit::{
    BuildingStratum, ClearanceBox, ClearanceKind, EXPECTED_LEGACY_BUILDING_COUNT, FloorSlab,
    FloorSpec, LegacyBuildingConclusion, Opening, OpeningKind, PartGraph, RoomKitError,
    RoomPolygon, StairLink, Vec2, WindowInfill, sign_interior_if_enterable, survey,
    validate_legacy_census,
};
use seed_core::room_layout::{
    FurnishingCandidate, RoomLayoutError, place_seeded_furnishings, verify_passage_unblocked,
};
use seed_core::{INSTALLED_TICKETS, REGISTERED_CORE_MODULES};

fn rect_vertices(x: f64, z: f64, hx: f64, hz: f64) -> Vec<Vec2> {
    vec![
        Vec2 { x: x - hx, z: z - hz },
        Vec2 { x: x + hx, z: z - hz },
        Vec2 { x: x + hx, z: z + hz },
        Vec2 { x: x - hx, z: z + hz },
    ]
}

#[test]
fn wp_311a_registered_in_installed_tickets() {
    assert!(INSTALLED_TICKETS.contains(&"311A"));
    assert!(REGISTERED_CORE_MODULES.contains(&("room_kit", "311A")));
    assert!(REGISTERED_CORE_MODULES.contains(&("room_layout", "311A")));
}

#[test]
fn wp_311a_multi_story_and_irregular_polygon_survey_succeeds() {
    let part_graph = PartGraph {
        floors: FloorSpec::Measured(vec![
            FloorSlab {
                floor_id: 0,
                elevation_m: 0.0,
                ceiling_m: 3.0,
                thickness_m: 0.2,
            },
            FloorSlab {
                floor_id: 1,
                elevation_m: 3.25,
                ceiling_m: 2.8,
                thickness_m: 0.2,
            },
        ]),
        rooms: vec![
            RoomPolygon {
                room_id: "l_workshop".to_string(),
                floor_id: 0,
                kind: "workshop".to_string(),
                vertices: vec![
                    Vec2 { x: -4.0, z: -3.0 },
                    Vec2 { x: 4.0, z: -3.0 },
                    Vec2 { x: 4.0, z: 0.5 },
                    Vec2 { x: 0.5, z: 0.5 },
                    Vec2 { x: 0.5, z: 3.5 },
                    Vec2 { x: -4.0, z: 3.5 },
                ],
                work_surfaces: vec![ClearanceBox {
                    id: "forge_bench".to_string(),
                    floor_id: 0,
                    room_id: "l_workshop".to_string(),
                    kind: ClearanceKind::WorkSurface,
                    min_x: 1.8,
                    max_x: 3.6,
                    min_z: -2.6,
                    max_z: -1.4,
                }],
            },
            RoomPolygon {
                room_id: "upper_loft".to_string(),
                floor_id: 1,
                kind: "loft".to_string(),
                vertices: rect_vertices(0.0, 0.0, 4.0, 3.0),
                work_surfaces: vec![],
            },
        ],
        openings: vec![
            Opening {
                id: "door_south".to_string(),
                kind: OpeningKind::Door,
                floor_id: 0,
                room_a: "l_workshop".to_string(),
                room_b: None,
                is_entrance: true,
                center: Vec2 { x: -1.8, z: 3.5 },
                width_m: 1.2,
                height_m: 2.2,
                clear_samples: 4,
                total_samples: 4,
                infill: None,
                has_glass_pane: false,
                swing_inward: true,
            },
            Opening {
                id: "win_north".to_string(),
                kind: OpeningKind::Window,
                floor_id: 0,
                room_a: "l_workshop".to_string(),
                room_b: None,
                is_entrance: false,
                center: Vec2 { x: 0.0, z: -3.0 },
                width_m: 1.2,
                height_m: 1.2,
                clear_samples: 4,
                total_samples: 4,
                infill: Some(WindowInfill::Glass),
                has_glass_pane: false,
                swing_inward: false,
            },
        ],
        stairs: vec![StairLink {
            id: "stair_main".to_string(),
            from_floor_id: 0,
            to_floor_id: 1,
            from_room_id: "l_workshop".to_string(),
            to_room_id: "upper_loft".to_string(),
            landing_from: Vec2 { x: -2.0, z: -1.8 },
            landing_to: Vec2 { x: -2.0, z: -1.8 },
            width_m: 1.1,
            rise_m: 3.25,
        }],
        obstacles: vec![],
    };

    let kit = survey(&part_graph).expect("multi-story irregular polygon must survey cleanly");
    assert_eq!(kit.floors.len(), 2);
    assert_eq!(kit.support[0].vertex_count, 6);
    assert_eq!(kit.approaches.len(), 1);
    assert!(kit.revision != 0);

    let candidates = vec![
        FurnishingCandidate {
            id: "crate_a".to_string(),
            room_id: "l_workshop".to_string(),
            floor_id: 0,
            half_x: 0.35,
            half_z: 0.35,
            tag: "storage".to_string(),
        },
        FurnishingCandidate {
            id: "loft_bed".to_string(),
            room_id: "upper_loft".to_string(),
            floor_id: 1,
            half_x: 0.6,
            half_z: 0.8,
            tag: "bed".to_string(),
        },
    ];
    let layout_a = place_seeded_furnishings(&kit, &part_graph, &candidates, 31101)
        .expect("seeded furnishing placement must keep passages clear");
    let layout_b = place_seeded_furnishings(&kit, &part_graph, &candidates, 31101)
        .expect("seeded furnishing placement must be deterministic");
    assert_eq!(layout_a, layout_b);
    assert!(layout_a.passage_clear);
}

#[test]
fn wp_311a_counterexamples_rejected() {
    // 1. Numeric floor count masquerading as elevation
    let numeric_graph = PartGraph {
        floors: FloorSpec::NumericCountOnly(2),
        rooms: vec![RoomPolygon {
            room_id: "r0".to_string(),
            floor_id: 0,
            kind: "hall".to_string(),
            vertices: rect_vertices(0.0, 0.0, 3.0, 3.0),
            work_surfaces: vec![],
        }],
        openings: vec![],
        stairs: vec![],
        obstacles: vec![],
    };
    assert!(matches!(
        survey(&numeric_graph),
        Err(RoomKitError::NumericFloorCountMasquerade { count: 2 })
    ));

    // 2. Zero-door building
    let zero_door_graph = PartGraph {
        floors: FloorSpec::Measured(vec![FloorSlab {
            floor_id: 0,
            elevation_m: 0.0,
            ceiling_m: 2.8,
            thickness_m: 0.2,
        }]),
        rooms: vec![RoomPolygon {
            room_id: "sealed".to_string(),
            floor_id: 0,
            kind: "vault".to_string(),
            vertices: rect_vertices(0.0, 0.0, 3.0, 3.0),
            work_surfaces: vec![],
        }],
        openings: vec![Opening {
            id: "win_only".to_string(),
            kind: OpeningKind::Window,
            floor_id: 0,
            room_a: "sealed".to_string(),
            room_b: None,
            is_entrance: false,
            center: Vec2 { x: 0.0, z: 3.0 },
            width_m: 1.0,
            height_m: 1.0,
            clear_samples: 4,
            total_samples: 4,
            infill: Some(WindowInfill::Glass),
            has_glass_pane: false,
            swing_inward: false,
        }],
        stairs: vec![],
        obstacles: vec![],
    };
    assert!(matches!(survey(&zero_door_graph), Err(RoomKitError::ZeroDoors)));

    // 3. Glass in passage
    let glass_graph = PartGraph {
        floors: FloorSpec::Measured(vec![FloorSlab {
            floor_id: 0,
            elevation_m: 0.0,
            ceiling_m: 2.8,
            thickness_m: 0.2,
        }]),
        rooms: vec![RoomPolygon {
            room_id: "hall".to_string(),
            floor_id: 0,
            kind: "hall".to_string(),
            vertices: rect_vertices(0.0, 0.0, 3.0, 3.0),
            work_surfaces: vec![],
        }],
        openings: vec![Opening {
            id: "door_glass".to_string(),
            kind: OpeningKind::Door,
            floor_id: 0,
            room_a: "hall".to_string(),
            room_b: None,
            is_entrance: true,
            center: Vec2 { x: 0.0, z: 3.0 },
            width_m: 1.2,
            height_m: 2.2,
            clear_samples: 4,
            total_samples: 4,
            infill: None,
            has_glass_pane: true,
            swing_inward: true,
        }],
        stairs: vec![],
        obstacles: vec![],
    };
    assert!(matches!(
        survey(&glass_graph),
        Err(RoomKitError::GlassInPassage { .. })
    ));

    // 4. Final passage blocked
    let corridor_graph = PartGraph {
        floors: FloorSpec::Measured(vec![FloorSlab {
            floor_id: 0,
            elevation_m: 0.0,
            ceiling_m: 2.8,
            thickness_m: 0.2,
        }]),
        rooms: vec![RoomPolygon {
            room_id: "corridor".to_string(),
            floor_id: 0,
            kind: "corridor".to_string(),
            vertices: rect_vertices(0.0, 0.0, 3.0, 1.5),
            work_surfaces: vec![],
        }],
        openings: vec![
            Opening {
                id: "door_w".to_string(),
                kind: OpeningKind::Door,
                floor_id: 0,
                room_a: "corridor".to_string(),
                room_b: None,
                is_entrance: true,
                center: Vec2 { x: -3.0, z: 0.0 },
                width_m: 1.1,
                height_m: 2.2,
                clear_samples: 4,
                total_samples: 4,
                infill: None,
                has_glass_pane: false,
                swing_inward: true,
            },
            Opening {
                id: "door_e".to_string(),
                kind: OpeningKind::Door,
                floor_id: 0,
                room_a: "corridor".to_string(),
                room_b: None,
                is_entrance: true,
                center: Vec2 { x: 3.0, z: 0.0 },
                width_m: 1.1,
                height_m: 2.2,
                clear_samples: 4,
                total_samples: 4,
                infill: None,
                has_glass_pane: false,
                swing_inward: true,
            },
        ],
        stairs: vec![],
        obstacles: vec![],
    };
    let kit = survey(&corridor_graph).expect("empty corridor must pass survey");
    let blocker = vec![ClearanceBox {
        id: "wall_block".to_string(),
        floor_id: 0,
        room_id: "corridor".to_string(),
        kind: ClearanceKind::Obstacle,
        min_x: -0.5,
        max_x: 0.5,
        min_z: -1.6,
        max_z: 1.6,
    }];
    assert!(matches!(
        verify_passage_unblocked(&kit, &corridor_graph, &blocker),
        Err(RoomLayoutError::FinalPassageBlocked { .. })
    ));
}

#[test]
fn wp_311a_legacy_393_census_and_non_enterable_sign_guard() {
    let shell_rec = LegacyBuildingConclusion {
        legacy_id: "legacy_shell_001".to_string(),
        canonical_id: "legacy_shell_001".to_string(),
        pack_id: "pack_c1_buildings_rural_massing".to_string(),
        stratum: BuildingStratum::Shell,
        signed_interior: false,
        reason: "shell_only_no_room_kit".to_string(),
    };
    assert!(matches!(
        sign_interior_if_enterable(&shell_rec),
        Err(RoomKitError::NonEnterableInteriorSignRejected { .. })
    ));

    let mut records = Vec::with_capacity(EXPECTED_LEGACY_BUILDING_COUNT);
    for i in 0..EXPECTED_LEGACY_BUILDING_COUNT {
        let stratum = if i < 10 {
            BuildingStratum::Ruin
        } else {
            BuildingStratum::Shell
        };
        records.push(LegacyBuildingConclusion {
            legacy_id: format!("legacy_bldg_{:03}", i),
            canonical_id: format!("legacy_bldg_{:03}", i),
            pack_id: "pack_c1_buildings_rural_massing".to_string(),
            stratum,
            signed_interior: false,
            reason: "surveyed".to_string(),
        });
    }
    let counts = validate_legacy_census(&records, EXPECTED_LEGACY_BUILDING_COUNT)
        .expect("393 valid conclusions must pass");
    assert_eq!(counts.get(&BuildingStratum::Ruin), Some(&10));
    assert_eq!(counts.get(&BuildingStratum::Shell), Some(&383));

    // Tamper: signing a shell building as interior must be rejected
    records[12].signed_interior = true;
    assert!(matches!(
        validate_legacy_census(&records, EXPECTED_LEGACY_BUILDING_COUNT),
        Err(RoomKitError::NonEnterableInteriorSignRejected { .. })
    ));
}
