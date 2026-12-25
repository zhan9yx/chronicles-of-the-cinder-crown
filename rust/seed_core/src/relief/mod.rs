//! Unified v0.5.0 3D relief terrain and hillside-city spatial contracts (`seed_core::relief`).
//!
//! Wave 0 (`WP-050-A`) registers `types` and deterministic multi-layer `fixtures`.
//! Subsequent waves (`orography`, `watershed`, `parcels`, `streets`, `habitat`,
//! `density`, `columns`, `mesher`, `stitch`, `foundation`, `retaining`, `surface`,
//! `pipeline`) will be registered here by `WP-050-A` as each wave lands.

pub mod columns;
pub mod composition_spec;
pub mod density;
mod distant_surface;
pub mod foundation;
pub mod habitat;
pub mod mesher;
pub mod micro_surface;
pub mod orography;
pub mod parcels;
pub mod pipeline;
pub mod retaining;
pub mod road_detail;
pub mod site_contract;
pub mod stamp_blend;
pub mod stitch;
pub mod street_collision;
pub mod street_section;
pub mod streets;
pub mod surface;
pub mod surface_layout;
pub mod surface_patch_render;
pub mod types;
pub mod watershed;

pub use columns::site_grading;
pub use composition_spec::*;
pub use foundation::bearing_graph;
pub use habitat::habitat_community;
pub use mesher::refined_surface;
pub use parcels::urban_blocks;
pub use retaining::{
    audit_retaining_articulation_plan, audit_retaining_wall_articulation,
    solve_retaining_wall_articulation,
};
pub use site_contract::*;
pub use street_section::{RoadSurfaceField, RoadSurfaceSample, SurfaceZone, sample_road_surface};
pub use types::*;

/// Deterministic multi-span test fixtures (`SurfaceQuery`, `ColumnTile`, `MacroField`,
/// and Section 8 `ReliefSitePlan`) shared across Wave 1-2 work packages (`050-D..L`).
pub mod fixtures {
    use super::types::*;

    pub const OWNER_NATURAL_TERRAIN: u32 = 1;
    pub const OWNER_NATURAL_ARCH: u32 = 2;
    pub const OWNER_STONE_BRIDGE: u32 = 3;
    pub const OWNER_BASEMENT_HOUSE: u32 = 4;
    pub const OWNER_HYDRO_FLUME: u32 = 5;
    pub const OWNER_OVERHANG_CRAG: u32 = 6;

    /// Sample point under and above the natural rock arch (negative XZ quadrant).
    pub const ARCH_CENTER_XZ: [f64; 2] = [-8.5, -5.5];
    /// Sample point on the negative-X half of the bridge straddling `x = 0`.
    pub const BRIDGE_NEG_XZ: [f64; 2] = [-0.5, 3.5];
    /// Sample point on the positive-X half of the bridge straddling `x = 0`.
    pub const BRIDGE_POS_XZ: [f64; 2] = [2.5, 3.5];
    /// Sample point with 3 stacked walkable layers: basement (-3.5 m), ground (0.5 m), overpass (6.0 m).
    pub const BASEMENT_STACK_XZ: [f64; 2] = [3.5, -6.5];
    /// Sample point with low 1.2 m crawlspace clearance below a 4.0 m overhang roof.
    pub const CRAWLSPACE_XZ: [f64; 2] = [9.5, 3.5];
    /// Sample point inside the protected hydro-mill flume volume.
    pub const PROTECTED_FLUME_XZ: [f64; 2] = [-8.5, 6.5];
    /// Sample point with a non-walkable slab at `[0.0, 0.75)` above a walkable basement at `-3.5 m`.
    pub const NON_WALKABLE_CAP_XZ: [f64; 2] = [9.5, -6.5];

    /// Deterministic multi-layer world fixture containing a natural rock arch,
    /// cross-zero stone bridge, 3-layer basement stack, crawlspace overhang,
    /// non-walkable ceiling cap, and protected hydro volume.
    #[derive(Debug, Clone)]
    pub struct MultiLayerTestFixture {
        pub world: SparseColumnWorld,
        pub site_plan: ReliefSitePlan,
        pub mesher_tile: ColumnTile,
    }

    impl MultiLayerTestFixture {
        /// Build the canonical Wave 0/1/2 multi-layer fixture (deterministic, zero RNG).
        pub fn build() -> Self {
            let site_plan = sample_hydromill_pilot_site_plan();
            let revision = site_plan.make_revision(0, 1);
            let mut world = SparseColumnWorld::new(1.0, DEFAULT_TILE_CELLS, revision)
                .expect("valid default SparseColumnWorld");

            // Base natural terrain across x in -16..16, z in -16..16 (all 4 tiles around origin).
            let base_span = SolidSpan::from_meters(
                -6.0,
                0.0,
                ReliefMaterialId::LIMESTONE,
                OWNER_NATURAL_TERRAIN,
                SpanFlags::WALKABLE | SpanFlags::NATURAL_TERRAIN,
            )
            .expect("valid base terrain span");
            for cz in -16..16 {
                for cx in -16..16 {
                    let col = ColumnSpans::single(base_span).expect("single span");
                    world
                        .set_column_at_cell(cx, cz, col)
                        .expect("set base column");
                }
            }

            // 1. Natural rock arch in negative quadrant: x in -13..=-4, z in -8..=-3.
            //    Pillars at x = -13 and x = -4; open tunnel x in -12..=-5:
            //    floor [-6.0, 0.0), open air [0.0, 4.0) (4.0 m >= 3.0 m), roof [4.0, 6.5) (2.5 m >= 2.0 m).
            let arch_pillar = SolidSpan::from_meters(
                -6.0,
                6.5,
                ReliefMaterialId::LIMESTONE,
                OWNER_NATURAL_ARCH,
                SpanFlags::WALKABLE | SpanFlags::ARCH_PILLAR | SpanFlags::LOAD_BEARING,
            )
            .expect("arch pillar");
            let arch_floor = SolidSpan::from_meters(
                -6.0,
                0.0,
                ReliefMaterialId::LIMESTONE,
                OWNER_NATURAL_ARCH,
                SpanFlags::WALKABLE | SpanFlags::CAVE_FLOOR | SpanFlags::NATURAL_TERRAIN,
            )
            .expect("arch floor");
            let arch_roof = SolidSpan::from_meters(
                4.0,
                6.5,
                ReliefMaterialId::LIMESTONE,
                OWNER_NATURAL_ARCH,
                SpanFlags::WALKABLE | SpanFlags::OVERHANG_ROOF | SpanFlags::NATURAL_TERRAIN,
            )
            .expect("arch roof");

            for cz in -8..=-3 {
                for cx in -13..=-4 {
                    let col = if cx == -13 || cx == -4 {
                        ColumnSpans::single(arch_pillar).expect("pillar col")
                    } else {
                        ColumnSpans::from_sorted_validated(vec![arch_floor, arch_roof])
                            .expect("arch span col")
                    };
                    world.set_column_at_cell(cx, cz, col).expect("set arch");
                }
            }

            // 2. Stone bridge straddling x = 0: x in -3..=6, z in 2..=5.
            //    Abutments at x = -3 and x = 6; open ravine span x in -2..=5:
            //    ravine floor [-6.0, 2.0), air [2.0, 7.0) (5.0 m clearance), deck [7.0, 8.25).
            let bridge_abutment = SolidSpan::from_meters(
                -6.0,
                8.25,
                ReliefMaterialId::BRIDGE_MASONRY,
                OWNER_STONE_BRIDGE,
                SpanFlags::WALKABLE | SpanFlags::MASONRY_PLINTH | SpanFlags::LOAD_BEARING,
            )
            .expect("bridge abutment");
            let ravine_floor = SolidSpan::from_meters(
                -6.0,
                2.0,
                ReliefMaterialId::ALLUVIAL_SILT,
                OWNER_NATURAL_TERRAIN,
                SpanFlags::WALKABLE | SpanFlags::NATURAL_TERRAIN,
            )
            .expect("ravine floor");
            let bridge_deck = SolidSpan::from_meters(
                7.0,
                8.25,
                ReliefMaterialId::BRIDGE_MASONRY,
                OWNER_STONE_BRIDGE,
                SpanFlags::WALKABLE | SpanFlags::BRIDGE_DECK | SpanFlags::LOAD_BEARING,
            )
            .expect("bridge deck");

            for cz in 2..=5 {
                for cx in -3..=6 {
                    let col = if cx == -3 || cx == 6 {
                        ColumnSpans::single(bridge_abutment).expect("abutment col")
                    } else {
                        ColumnSpans::from_sorted_validated(vec![ravine_floor, bridge_deck])
                            .expect("bridge col")
                    };
                    world.set_column_at_cell(cx, cz, col).expect("set bridge");
                }
            }

            // 3. 3-Layer basement + ground terrace + upper overpass: x in 2..=5, z in -8..=-5.
            let basement_floor = SolidSpan::from_meters(
                -6.0,
                -3.5,
                ReliefMaterialId::PLINTH_MASONRY,
                OWNER_BASEMENT_HOUSE,
                SpanFlags::WALKABLE | SpanFlags::BASEMENT_FLOOR | SpanFlags::MASONRY_PLINTH,
            )
            .expect("basement floor");
            let ground_terrace = SolidSpan::from_meters(
                0.0,
                0.5,
                ReliefMaterialId::ASHLAR,
                OWNER_BASEMENT_HOUSE,
                SpanFlags::WALKABLE | SpanFlags::PARCEL_PAD | SpanFlags::MASONRY_PLINTH,
            )
            .expect("ground terrace");
            let upper_overpass = SolidSpan::from_meters(
                5.0,
                6.0,
                ReliefMaterialId::BRIDGE_MASONRY,
                OWNER_STONE_BRIDGE,
                SpanFlags::WALKABLE | SpanFlags::BRIDGE_DECK | SpanFlags::STREET_DECK,
            )
            .expect("upper overpass");

            for cz in -8..=-5 {
                for cx in 2..=5 {
                    let col = ColumnSpans::from_sorted_validated(vec![
                        basement_floor,
                        ground_terrace,
                        upper_overpass,
                    ])
                    .expect("3-layer stack");
                    world
                        .set_column_at_cell(cx, cz, col)
                        .expect("set basement stack");
                }
            }

            // 4. Low-clearance crawlspace under overhang: x in 8..=10, z in 2..=4.
            //    Floor [-6.0, 1.0), air [1.0, 2.2) (1.2 m < 2.0 m), overhang roof [2.2, 4.0).
            let crawl_floor = SolidSpan::from_meters(
                -6.0,
                1.0,
                ReliefMaterialId::STONE,
                OWNER_OVERHANG_CRAG,
                SpanFlags::WALKABLE | SpanFlags::NATURAL_TERRAIN,
            )
            .expect("crawl floor");
            let crawl_roof = SolidSpan::from_meters(
                2.2,
                4.0,
                ReliefMaterialId::LIMESTONE,
                OWNER_OVERHANG_CRAG,
                SpanFlags::WALKABLE | SpanFlags::OVERHANG_ROOF | SpanFlags::NATURAL_TERRAIN,
            )
            .expect("crawl roof");
            for cz in 2..=4 {
                for cx in 8..=10 {
                    let col = ColumnSpans::from_sorted_validated(vec![crawl_floor, crawl_roof])
                        .expect("crawlspace col");
                    world
                        .set_column_at_cell(cx, cz, col)
                        .expect("set crawlspace");
                }
            }

            // 5. Non-walkable slab above walkable basement: x in 8..=10, z in -8..=-6.
            let non_walkable_cap = SolidSpan::from_meters(
                0.0,
                0.75,
                ReliefMaterialId::BASALT,
                OWNER_OVERHANG_CRAG,
                SpanFlags::OVERHANG_ROOF, // deliberately NOT walkable
            )
            .expect("non-walkable cap");
            for cz in -8..=-6 {
                for cx in 8..=10 {
                    let col =
                        ColumnSpans::from_sorted_validated(vec![basement_floor, non_walkable_cap])
                            .expect("non-walkable cap col");
                    world
                        .set_column_at_cell(cx, cz, col)
                        .expect("set non-walkable cap");
                }
            }

            // 6. Protected hydro-mill flume channel: x in -10..=-7, z in 4..=9.
            let flume_bed = SolidSpan::from_meters(
                -6.0,
                2.0,
                ReliefMaterialId::WATER_CHANNEL_STONE,
                OWNER_HYDRO_FLUME,
                SpanFlags::WALKABLE
                    | SpanFlags::PROTECTED
                    | SpanFlags::WATER_CHANNEL
                    | SpanFlags::LOAD_BEARING,
            )
            .expect("flume bed");
            for cz in 4..=9 {
                for cx in -10..=-7 {
                    let col = ColumnSpans::single(flume_bed).expect("flume col");
                    world.set_column_at_cell(cx, cz, col).expect("set flume");
                }
            }

            world
                .add_protected_volume(ProtectedVolume {
                    id: "fixture_hydro_flume".to_string(),
                    kind: "hydro_flume".to_string(),
                    geometry: ProtectedGeometry::aabb(-10.0, 4.0, -6.0, 10.0),
                    min_y: 2.0,
                    max_y: 6.5,
                    clearance_m: 0.5,
                    locked: true,
                })
                .expect("valid protected flume volume");

            let mesher_tile = single_tile_mesher_fixture(revision);

            Self {
                world,
                site_plan,
                mesher_tile,
            }
        }
    }

    /// Build a self-contained single `32 x 32` `ColumnTile` at `(0, 0)` containing a stepped
    /// coastal cliff, natural rock arch, bridge deck, basement room, and protected flume so
    /// `WP-050-J` (`mesh_tile`) can test greedy merging, exposed face diffs, and collision directly.
    pub fn single_tile_mesher_fixture(revision: TerrainRevision) -> ColumnTile {
        let mut tile =
            ColumnTile::new(0, 0, DEFAULT_TILE_CELLS, 1.0, 0, revision).expect("valid tile");

        for lz in 0..DEFAULT_TILE_CELLS {
            for lx in 0..DEFAULT_TILE_CELLS {
                // Stepped hillside rising from z = 0..31 with a sharp cliff ledge at z = 12.
                let base_top = if lz < 12 {
                    2.0
                } else if lz < 20 {
                    8.0
                } else {
                    12.0
                };
                let mut col = ColumnSpans::single(
                    SolidSpan::from_meters(
                        -4.0,
                        base_top,
                        if lz >= 12 && lz < 20 {
                            ReliefMaterialId::LIMESTONE
                        } else {
                            ReliefMaterialId::GRASS_MEADOW
                        },
                        OWNER_NATURAL_TERRAIN,
                        SpanFlags::WALKABLE | SpanFlags::NATURAL_TERRAIN,
                    )
                    .expect("base span"),
                )
                .expect("base col");

                // Natural rock arch carved through the cliff at lx in 6..12, lz in 12..18.
                if (6..12).contains(&lx) && (12..18).contains(&lz) {
                    col.carve(meters_to_q(2.0).unwrap(), meters_to_q(5.5).unwrap())
                        .expect("carve arch opening");
                }

                // Stone bridge spanning lz in 4..8 across lx in 16..24.
                if (16..24).contains(&lx) && (4..8).contains(&lz) {
                    let deck = SolidSpan::from_meters(
                        6.5,
                        7.75,
                        ReliefMaterialId::BRIDGE_MASONRY,
                        OWNER_STONE_BRIDGE,
                        SpanFlags::WALKABLE | SpanFlags::BRIDGE_DECK | SpanFlags::LOAD_BEARING,
                    )
                    .expect("bridge deck");
                    col.insert_overwrite(deck).expect("insert bridge");
                }

                // Basement carved under upper terrace at lx in 20..26, lz in 22..28.
                if (20..26).contains(&lx) && (22..28).contains(&lz) {
                    col.carve(meters_to_q(7.5).unwrap(), meters_to_q(11.0).unwrap())
                        .expect("carve basement");
                }

                // Protected flume trough along lx in 2..5, lz in 20..30.
                if (2..5).contains(&lx) && (20..30).contains(&lz) {
                    let flume = SolidSpan::from_meters(
                        11.0,
                        12.0,
                        ReliefMaterialId::WATER_CHANNEL_STONE,
                        OWNER_HYDRO_FLUME,
                        SpanFlags::WALKABLE | SpanFlags::PROTECTED | SpanFlags::WATER_CHANNEL,
                    )
                    .expect("flume");
                    col.insert_overwrite(flume).expect("insert flume");
                }

                tile.set_column(lx, lz, col).expect("set tile col");
            }
        }
        tile
    }

    /// Simple deterministic hillside + cliff [`MacroField`] implementation for Wave 1 tests.
    #[derive(Debug, Clone, Copy)]
    pub struct HillsideMacroFieldFixture {
        pub base_elevation_m: f64,
        pub north_slope: f64,
        pub cliff_z: f64,
        pub cliff_drop_m: f64,
    }

    impl Default for HillsideMacroFieldFixture {
        fn default() -> Self {
            Self {
                base_elevation_m: 12.0,
                north_slope: 0.14,
                cliff_z: -440.0,
                cliff_drop_m: 22.0,
            }
        }
    }

    impl MacroField for HillsideMacroFieldFixture {
        fn sample_macro(&self, x: f64, z: f64) -> MacroSample {
            // Godot -Z is North: elevation rises as z becomes more negative.
            let dist_from_cliff = self.cliff_z - z;
            let cliff_t = (dist_from_cliff / 10.0).clamp(0.0, 1.0);
            let smooth_t = cliff_t * cliff_t * (3.0 - 2.0 * cliff_t);
            let ridge_wave = ((x * 0.025).sin() * 2.5) + ((z * 0.02).cos() * 1.5);
            let elevation = self.base_elevation_m
                + (-z - 330.0).max(0.0) * self.north_slope
                + smooth_t * self.cliff_drop_m
                + ridge_wave;
            let on_cliff = dist_from_cliff > -2.0 && dist_from_cliff < 12.0;
            MacroSample {
                elevation,
                ridge_weight: ((x * 0.015).cos().abs() as f32).clamp(0.0, 1.0),
                cliff_mask: if on_cliff { 0.85 } else { 0.10 },
                lithology: if on_cliff {
                    LithologyId::CoastalCliff
                } else {
                    LithologyId::Limestone
                },
                fault_offset: if on_cliff { 4.0 } else { 0.0 },
                strata_phase: ((elevation as f32) / 2.5).fract().abs(),
                slope_2m: if on_cliff { 1.18 } else { 0.18 },
                slope_6m: if on_cliff { 1.05 } else { 0.16 },
                wetness: if elevation < 6.0 { 0.8 } else { 0.25 },
                boundary_mode: if on_cliff {
                    BoundaryMode::NaturalCliff
                } else {
                    BoundaryMode::WalkableBank
                },
            }
        }
    }

    /// Valid Section 8 `ReliefSitePlan` fixture anchored to the Hydro-Mill pilot bounds
    /// (`x = -460..-200, z = -610..-330`) and frozen Section 7.1 hydro coordinates.
    pub fn sample_hydromill_pilot_site_plan() -> ReliefSitePlan {
        let plan = ReliefSitePlan {
            schema_version: V05_SITE_PLAN_VERSION,
            generator_version: V05_GENERATOR_VERSION,
            coordinate_space: "godot_world_m".to_string(),
            base_plan: "res://data/capital_site_plan.json".to_string(),
            region_id: "hydromill_mountain_pilot".to_string(),
            bounds_xz: [-460.0, -610.0, -200.0, -330.0],
            legacy_terrace_cuts: vec![LegacyTerraceCut {
                terrace_id: "mill_west_terrace_v1".to_string(),
                polygon_xz: vec![
                    [-450.0, -600.0],
                    [-210.0, -600.0],
                    [-210.0, -340.0],
                    [-450.0, -340.0],
                ],
                replacement_owner: "relief_v05_hydromill".to_string(),
                remove_collision: true,
                remove_scatter: true,
            }],
            protected_volumes: vec![
                ProtectedVolume {
                    id: "hydro_main_flume".to_string(),
                    kind: "hydro_flume".to_string(),
                    geometry: ProtectedGeometry::aabb(-336.0, -544.0, -318.0, -496.0),
                    min_y: 30.5,
                    max_y: 38.0,
                    clearance_m: 1.0,
                    locked: true,
                },
                ProtectedVolume {
                    id: "player_spawn_corridor".to_string(),
                    kind: "spawn_corridor".to_string(),
                    geometry: ProtectedGeometry::capsule([-324.0, -468.0], [-311.0, -484.0], 2.5),
                    min_y: 33.5,
                    max_y: 38.0,
                    clearance_m: 0.75,
                    locked: true,
                },
            ],
            ridge_splines: vec![RidgeSpline {
                id: "south_headland_ridge".to_string(),
                points_xyz: vec![
                    [-440.0, 42.0, -445.0],
                    [-365.0, 38.0, -430.0],
                    [-260.0, 32.0, -415.0],
                ],
                flank_widths_m: [40.0, 110.0],
                amplitude_m: 26.0,
                lithology: LithologyId::CoastalCliff,
                wavelength_m: Some(140.0),
                fault_step_m: Some(6.0),
            }],
            watershed_outlets: vec![WatershedOutlet {
                id: "west_gorge_harbor_outlet".to_string(),
                position_xyz: [-327.0, 0.0, -330.0],
                headwater_xyz: Some([-327.0, 44.0, -610.0]),
                target_elevation_m: Some(0.0),
                channel_width_m: 10.0,
                max_incision_m: 20.0,
                is_artificial_hydro: false,
            }],
            cliff_edges: vec![CliffEdgeSpec {
                id: "south_coast_cliff_west".to_string(),
                polyline_xz: vec![[-450.0, -430.0], [-390.0, -425.0], [-345.0, -418.0]],
                mode: BoundaryMode::NaturalCliff,
                top_profile: CliffProfileSpec {
                    elevation_m: Some(34.0),
                    influence_width_m: 6.0,
                    slope_deg: 76.0,
                    overhang_depth_m: 2.5,
                    strata_strength: 0.85,
                    preset: Some("sharp_rim".to_string()),
                },
                toe_profile: CliffProfileSpec {
                    elevation_m: Some(6.0),
                    influence_width_m: 8.0,
                    slope_deg: 38.0,
                    overhang_depth_m: 0.0,
                    strata_strength: 0.45,
                    preset: Some("talus_toe".to_string()),
                },
                material: "coastal_limestone".to_string(),
            }],
            road_graph: RoadGraphPlan {
                nodes: vec![
                    RoadGraphNodeSpec {
                        id: "market_climb_start".to_string(),
                        position_xyz: [-215.0, 12.0, -370.0],
                        tier: 1,
                        layer: 0,
                        locked: true,
                    },
                    RoadGraphNodeSpec {
                        id: "mill_approach_landing".to_string(),
                        position_xyz: [-270.0, 34.0, -460.0],
                        tier: 2,
                        layer: 0,
                        locked: true,
                    },
                ],
                edges: vec![RoadGraphEdgeSpec {
                    id: "market_to_mill_stairs".to_string(),
                    from: "market_climb_start".to_string(),
                    to: "mill_approach_landing".to_string(),
                    kind: StreetKind::StairStreet,
                    width_m: 6.0,
                    max_grade: 0.50,
                    modes: vec!["pedestrian".to_string()],
                    control_points: vec![[-242.0, 23.0, -415.0]],
                    layer: 0,
                }],
            },
            parcels: vec![ParcelSpec {
                id: "mill_north_step_01".to_string(),
                polygon_xz: vec![
                    [-300.0, -560.0],
                    [-288.0, -560.0],
                    [-288.0, -544.0],
                    [-300.0, -544.0],
                ],
                tier: 2,
                height_range_m: [34.0, 42.0],
                frontage_edge: 2,
                foundation_rule: FoundationRuleSpec::default(),
                locked_elevation_m: None,
                setback_m: 0.75,
                min_side_gap_m: 1.25,
                block_id: Some("mill_upper_lane".to_string()),
            }],
            building_bindings: vec![BuildingBindingSpec {
                placement_id: "mill_cottage_step_01".to_string(),
                entry_id: "c6_homeland_human_postroad_stable".to_string(),
                parcel_id: "mill_north_step_01".to_string(),
                entrance_socket: "front_door".to_string(),
                rotation_deg: 180.0,
                locked: false,
                footprint_xz_m: Some([10.0, 14.0]),
            }],
            view_corridors: vec![ViewCorridorSpec {
                id: "H3_citadel_twin_spires".to_string(),
                camera: [-285.0, 41.62, -555.0],
                target_id: "L18_twin_bell_spires".to_string(),
                target_peak_xyz: Some([192.0, 180.0, -1144.0]),
                half_angle_deg: 12.0,
                clearance_m: 2.5,
            }],
            habitat_zones: vec![HabitatZoneSpec {
                id: "south_headland_pines".to_string(),
                polygon_xz: vec![
                    [-455.0, -455.0],
                    [-370.0, -455.0],
                    [-370.0, -355.0],
                    [-455.0, -355.0],
                ],
                biome: "pine_highland".to_string(),
                canopy_target_01: 0.70,
                density_scale: 1.0,
                exclude_trees: false,
                ..Default::default()
            }],
        };
        plan.validate().expect("sample hydromill pilot plan valid");
        plan
    }
}
