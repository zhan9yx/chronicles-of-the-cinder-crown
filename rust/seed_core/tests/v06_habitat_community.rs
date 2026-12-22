//! WP-060-I verification suite for v0.6.0 real ecological `HabitatCommunity`,
//! true catalog AABB boulder clearance, and permanent fix for the `habitat.rs:149`
//! 9 m basalt pillar boulder-pool contamination defect.

use std::collections::BTreeSet;

use seed_core::relief::columns::parse_relief_site_plan_v05;
use seed_core::relief::composition_spec::{
    AssetCategory, CompositionSpec, HabitatCommunitySpec, RockFormationSpec, StreetFrontageSpec,
    UrbanBlockSpec, V06_MAX_DOMINANT_SHARE_01, V06_MAX_STREET_SCATTER_ROCK_SPAN_M,
    V06_MAX_WILD_FLOWER_CAP_PCT, V06_MIN_DOMINANT_SHARE_01, VisualCorridorV06Spec,
};
use seed_core::relief::habitat::habitat_community::{
    CommunityWorldContext, HabitatAssetMetricsCatalog, RockScaleClass,
    generate_all_communities_for_composition, generate_community, generate_community_in_world,
    place_geological_outcrops, visual_corridor_v06_h_clear,
};
use seed_core::relief::habitat::{
    instance_height_m, is_snow_laden_species, sample_habitat, sample_mineral_outcrops,
};
use seed_core::relief::pipeline::ReliefWorldPipeline;
use seed_core::relief::{
    BoundaryMode, HabitatLayer, HabitatZoneSpec, LithologyId, MacroField, MacroSample,
    ProtectedGeometry, ProtectedVolume, Q, ReliefMaterialId, ReliefSitePlan, RoadGraphEdgeSpec,
    RoadGraphNodeSpec, RoadGraphPlan, SolidSpan, SpanFlags, StreetKind, SurfaceHit, SurfaceQuery,
    V05_GENERATOR_VERSION, V05_SITE_PLAN_VERSION, meters_to_q, point_in_polygon_xz,
    point_to_polygon_distance_xz, point_to_segment_distance_2d,
};

const REAL_V06_METRICS_JSON: &str =
    include_str!("../../../godot/data/habitat_asset_metrics_v06.json");
const REAL_V06_COMPOSITION_JSON: &str =
    include_str!("../../../godot/data/capital_composition_v06.json");
const REAL_V05_RELIEF_JSON: &str = include_str!("../../../godot/data/capital_relief_v05.json");

// ---------------------------------------------------------------------------
// Analytical Test Surface Fixture
// ---------------------------------------------------------------------------

#[derive(Debug, Clone, Copy)]
struct TestHillsideMacro {
    base_y: f64,
    slope_z: f64,
    wetness: f32,
    lithology: LithologyId,
    cliff_mask: f32,
}

impl Default for TestHillsideMacro {
    fn default() -> Self {
        Self {
            base_y: 22.0,
            slope_z: 0.12,
            wetness: 0.35,
            lithology: LithologyId::Limestone,
            cliff_mask: 0.06,
        }
    }
}

impl MacroField for TestHillsideMacro {
    fn sample_macro(&self, x: f64, z: f64) -> MacroSample {
        let wave = (x * 0.025).sin() * 1.1 + (z * 0.02).cos() * 0.9;
        let elevation = self.base_y + (-z - 350.0).max(0.0) * self.slope_z + wave;
        let dx = (x * 0.025).cos() * 1.1 * 0.025;
        let dz = -self.slope_z - (z * 0.02).sin() * 0.9 * 0.02;
        let slope = (dx * dx + dz * dz).sqrt() as f32;
        MacroSample {
            elevation,
            ridge_weight: 0.30,
            cliff_mask: self.cliff_mask,
            lithology: self.lithology,
            fault_offset: 0.0,
            strata_phase: ((elevation as f32) / 2.5).fract().abs(),
            slope_2m: slope,
            slope_6m: slope,
            wetness: self.wetness,
            boundary_mode: BoundaryMode::WalkableBank,
        }
    }
}

struct TestSurfaceQuery {
    macro_field: TestHillsideMacro,
    protected: Vec<ProtectedVolume>,
}

impl TestSurfaceQuery {
    fn new(macro_field: TestHillsideMacro) -> Self {
        Self {
            macro_field,
            protected: Vec::new(),
        }
    }

    fn with_protected(mut self, protected: Vec<ProtectedVolume>) -> Self {
        self.protected = protected;
        self
    }

    fn hit_at(&self, x: f64, z: f64) -> SurfaceHit {
        let s = self.macro_field.sample_macro(x, z);
        let y_q = meters_to_q(s.elevation).expect("finite elevation");
        let eps = 0.5;
        let gx = (self.macro_field.sample_macro(x + eps, z).elevation
            - self.macro_field.sample_macro(x - eps, z).elevation)
            / (2.0 * eps);
        let gz = (self.macro_field.sample_macro(x, z + eps).elevation
            - self.macro_field.sample_macro(x, z - eps).elevation)
            / (2.0 * eps);
        let len = (gx * gx + 1.0 + gz * gz).sqrt();
        let material = if s.lithology == LithologyId::Scree {
            ReliefMaterialId::SCREE
        } else {
            ReliefMaterialId::FOREST_DUFF
        };
        SurfaceHit {
            y_q,
            span_index: 0,
            material,
            owner_id: 1,
            flags: SpanFlags::WALKABLE | SpanFlags::NATURAL_TERRAIN,
            clearance_above_q: Q::MAX,
            normal_approx: [(-gx / len) as f32, (1.0 / len) as f32, (-gz / len) as f32],
        }
    }
}

impl SurfaceQuery for TestSurfaceQuery {
    fn support_below(
        &self,
        x: f64,
        y: f64,
        z: f64,
        max_drop_m: f64,
        required_clearance_m: f64,
    ) -> Option<SurfaceHit> {
        if max_drop_m < 0.0 || required_clearance_m < 0.0 {
            return None;
        }
        let hit = self.hit_at(x, z);
        let sy = hit.y_m();
        if sy > y + 1e-6 || (y - sy) > max_drop_m + 1e-6 {
            return None;
        }
        Some(hit)
    }

    fn highest_walkable(&self, x: f64, z: f64) -> Option<SurfaceHit> {
        Some(self.hit_at(x, z))
    }

    fn spans_at(&self, x: f64, z: f64) -> Vec<SolidSpan> {
        let hit = self.hit_at(x, z);
        vec![
            SolidSpan::new(
                Q(hit.y_q.0 - 20_000),
                hit.y_q,
                hit.material,
                hit.owner_id,
                hit.flags,
            )
            .expect("valid span"),
        ]
    }

    fn is_protected(&self, x: f64, y: f64, z: f64) -> bool {
        self.protected.iter().any(|p| p.contains_point(x, y, z))
    }
}

fn rect_poly(min_x: f64, min_z: f64, max_x: f64, max_z: f64) -> Vec<[f64; 2]> {
    vec![
        [min_x, min_z],
        [max_x, min_z],
        [max_x, max_z],
        [min_x, max_z],
    ]
}

// ---------------------------------------------------------------------------
// 1. Real Catalog Metrics JSON Validation & CompositionSpec Envelope Merging
// ---------------------------------------------------------------------------

#[test]
fn habitat_asset_metrics_v06_validates_real_catalog_bounds_and_merges_composition_envelopes() {
    let catalog = HabitatAssetMetricsCatalog::from_json_str(REAL_V06_METRICS_JSON)
        .expect("real godot/data/habitat_asset_metrics_v06.json must parse and validate cleanly");
    assert_eq!(&catalog, HabitatAssetMetricsCatalog::embedded_v06());
    assert!(
        catalog.assets().len() >= 40,
        "expected >= 40 measured habitat flora & rock catalog entries, got {}",
        catalog.assets().len()
    );

    // Real catalog dimensions prove the 9 m basalt pillar and 5.2 m boulder hollow are giant outcrops.
    let basalt = catalog
        .get("c8_lnd_basalt_pillar_cluster")
        .expect("basalt pillar cluster must exist in metrics catalog");
    assert!((basalt.real_bounds_m[0] - 6.27).abs() < 0.05);
    assert!((basalt.real_bounds_m[1] - 5.32).abs() < 0.05);
    assert!(basalt.footprint_radius_m >= 4.25);
    assert!(basalt.clearance_radius_m >= 5.20);
    assert_eq!(basalt.category, AssetCategory::LandmarkRock);
    assert_eq!(basalt.rock_class, Some(RockScaleClass::LandmarkRock));
    assert!(!basalt.allow_street_scatter);
    assert!(basalt.requires_rock_formation);
    assert!(!catalog.is_allowed_ordinary_boulder("c8_lnd_basalt_pillar_cluster", 1.0));

    let hollow = catalog
        .get("c8_lnd_boulder_windbreak_hollow")
        .expect("boulder windbreak hollow must exist in metrics catalog");
    assert!((hollow.real_bounds_m[0] - 5.20).abs() < 0.05);
    assert!((hollow.real_bounds_m[1] - 4.40).abs() < 0.05);
    assert_eq!(hollow.category, AssetCategory::Outcrop);
    assert_eq!(hollow.rock_class, Some(RockScaleClass::Outcrop));
    assert!(!hollow.allow_street_scatter);
    assert!(hollow.requires_rock_formation);
    assert!(!catalog.is_allowed_ordinary_boulder("c8_lnd_boulder_windbreak_hollow", 1.0));

    let small_moss = catalog
        .get("c10_alp_red_moss_boulder_pile")
        .expect("small red moss boulder pile must exist in metrics catalog");
    assert!(small_moss.real_bounds_m[0] < 0.70);
    assert_eq!(small_moss.category, AssetCategory::Boulder);
    assert!(small_moss.allow_street_scatter);
    assert!(!small_moss.requires_rock_formation);
    assert!(catalog.is_allowed_ordinary_boulder("c10_alp_red_moss_boulder_pile", 1.35));

    // Verify 100% coverage of every species/rock in real capital_composition_v06.json & capital_relief_v05.json.
    let comp = CompositionSpec::from_json_str(REAL_V06_COMPOSITION_JSON)
        .expect("real capital_composition_v06.json valid");
    let merged = catalog
        .merged_with_composition(&comp)
        .expect("merge with CompositionSpec::asset_envelopes must succeed");

    for hab in &comp.habitat_communities {
        assert!(merged.get(&hab.dominant_species).is_some(), "missing {}", hab.dominant_species);
        for id in hab
            .secondary_species
            .iter()
            .chain(hab.understory_pool.iter())
            .chain(hab.groundcover_pool.iter())
            .chain(hab.boulder_pool.iter())
            .chain(hab.riparian_species.iter())
        {
            assert!(merged.get(id).is_some(), "missing community asset '{id}'");
        }
    }
    for rf in &comp.rock_formations {
        for id in &rf.outcrop_asset_ids {
            assert!(merged.get(id).is_some(), "missing rock formation asset '{id}'");
        }
    }

    let v05_plan = parse_relief_site_plan_v05(REAL_V05_RELIEF_JSON).unwrap();
    for z in &v05_plan.habitat_zones {
        for id in z
            .species_pool
            .iter()
            .chain(z.understory_pool.iter())
            .chain(z.groundcover_pool.iter())
            .chain(z.boulder_pool.iter())
        {
            assert!(
                merged.get(id).is_some(),
                "missing v0.5 capital_relief_v05.json habitat asset '{id}'"
            );
        }
    }

    // Negative security checks: under-reporting basalt radius to 0.90 m OR enabling street scatter MUST be rejected!
    let mut bad_radius: serde_json::Value = serde_json::from_str(REAL_V06_METRICS_JSON).unwrap();
    for item in bad_radius["assets"].as_array_mut().unwrap() {
        if item["assetId"] == "c8_lnd_basalt_pillar_cluster" {
            item["footprintRadiusM"] = serde_json::json!(0.90);
        }
    }
    assert!(
        HabitatAssetMetricsCatalog::from_json_str(&bad_radius.to_string()).is_err(),
        "under-reporting 6.27 m basalt pillar radius as 0.90 m must fail validation"
    );

    let mut bad_street: serde_json::Value = serde_json::from_str(REAL_V06_METRICS_JSON).unwrap();
    for item in bad_street["assets"].as_array_mut().unwrap() {
        if item["assetId"] == "c8_lnd_boulder_windbreak_hollow" {
            item["allowStreetScatter"] = serde_json::json!(true);
        }
    }
    assert!(
        HabitatAssetMetricsCatalog::from_json_str(&bad_street.to_string()).is_err(),
        "allowing > 3 m boulder windbreak hollow in street scatter must fail validation"
    );
}

// ---------------------------------------------------------------------------
// 2. Permanent Fix for `habitat.rs:149` 9 m Basalt Boulder-Pool Contamination
// ---------------------------------------------------------------------------

#[test]
fn habitat_rs_boulder_pool_contamination_is_permanently_eliminated() {
    let metrics = HabitatAssetMetricsCatalog::embedded_v06();

    // A. Steep rocky basalt/scree slope in v0.5 `sample_habitat` MUST emit 0 giant outcrops!
    let rocky_macro = TestHillsideMacro {
        base_y: 42.0,
        slope_z: 0.45,
        wetness: 0.20,
        lithology: LithologyId::Scree,
        cliff_mask: 0.48,
    };
    let query = TestSurfaceQuery::new(rocky_macro);
    let plan = ReliefSitePlan {
        schema_version: V05_SITE_PLAN_VERSION,
        generator_version: V05_GENERATOR_VERSION,
        coordinate_space: "godot_world_m".to_string(),
        base_plan: "res://data/capital_site_plan.json".to_string(),
        region_id: "boulder_contamination_regression".to_string(),
        bounds_xz: [-96.0, -480.0, 96.0, -320.0],
        legacy_terrace_cuts: Vec::new(),
        protected_volumes: Vec::new(),
        ridge_splines: Vec::new(),
        watershed_outlets: Vec::new(),
        cliff_edges: Vec::new(),
        road_graph: RoadGraphPlan::default(),
        parcels: Vec::new(),
        building_bindings: Vec::new(),
        view_corridors: Vec::new(),
        habitat_zones: vec![HabitatZoneSpec {
            id: "scree_zone".to_string(),
            polygon_xz: rect_poly(-64.0, -448.0, 64.0, -352.0),
            biome: "coastal_bluff_pine".to_string(),
            canopy_target_01: 0.65,
            density_scale: 1.0,
            exclude_trees: false,
            // Adversarially attempt to inject BOTH giant monoliths into v0.5 zone boulder_pool!
            boulder_pool: vec![
                "c10_alp_red_moss_boulder_pile".to_string(),
                "c8_lnd_basalt_pillar_cluster".to_string(),
                "c8_lnd_boulder_windbreak_hollow".to_string(),
            ],
            ..Default::default()
        }],
    };
    plan.validate().unwrap();

    let mut boulder_count = 0_usize;
    for tz in -14..-11 {
        for tx in -2..2 {
            let tile = sample_habitat(tx, tz, 32.0, &query, &rocky_macro, &plan, 20261222);
            for inst in &tile.instances {
                if inst.layer == HabitatLayer::Boulder {
                    boulder_count += 1;
                    assert_ne!(
                        inst.entry_id, "c8_lnd_basalt_pillar_cluster",
                        "9 m basalt pillar must NEVER appear in ordinary Boulder scatter"
                    );
                    assert_ne!(
                        inst.entry_id, "c8_lnd_boulder_windbreak_hollow",
                        "5.2 m boulder hollow outcrop must NEVER appear in ordinary Boulder scatter"
                    );
                    let m = metrics.get(&inst.entry_id).expect("known boulder metric");
                    let scaled_span = m.max_horizontal_span_m() * f64::from(inst.scale);
                    assert!(
                        scaled_span <= V06_MAX_STREET_SCATTER_ROCK_SPAN_M + 1e-6,
                        "ordinary boulder '{}' scaled span {:.2}m exceeded {:.1}m cap",
                        inst.entry_id,
                        scaled_span,
                        V06_MAX_STREET_SCATTER_ROCK_SPAN_M
                    );
                }
            }
        }
    }
    assert!(
        boulder_count >= 10,
        "small legal boulders must still populate scree slopes (got {boulder_count})"
    );

    // B. Verify `instance_height_m` reports true 5.32 m height for basalt pillar (not fake 1.45 m!).
    let basalt_h = instance_height_m(HabitatLayer::Boulder, "c8_lnd_basalt_pillar_cluster", 1.0);
    assert!(
        (basalt_h - 5.32).abs() < 0.05,
        "instance_height_m for basalt pillar must be real 5.32 m, got {basalt_h:.3}"
    );

    // C. Adversarially inject giant monoliths into `HabitatCommunitySpec::boulder_pool` in `generate_community`.
    let comp = CompositionSpec::from_json_str(REAL_V06_COMPOSITION_JSON).unwrap();
    let mut poisoned_zone = comp.habitat_communities[0].clone();
    poisoned_zone
        .boulder_pool
        .push("c8_lnd_basalt_pillar_cluster".to_string());
    poisoned_zone
        .boulder_pool
        .push("c8_lnd_boulder_windbreak_hollow".to_string());

    let res = generate_community(&poisoned_zone, metrics, 20261222);
    assert!(
        res.metrics.rejected_oversized_boulders >= 2,
        "generate_community must reject both injected > 3 m outcrops (rejected={})",
        res.metrics.rejected_oversized_boulders
    );
    for inst in &res.instances {
        if inst.layer == HabitatLayer::Boulder {
            assert_ne!(inst.entry_id, "c8_lnd_basalt_pillar_cluster");
            assert_ne!(inst.entry_id, "c8_lnd_boulder_windbreak_hollow");
            assert!(
                metrics.is_allowed_ordinary_boulder(&inst.entry_id, inst.scale),
                "disallowed boulder '{}' slipped through generate_community",
                inst.entry_id
            );
        }
    }
}

// ---------------------------------------------------------------------------
// 3. Zero Giant Boulders/Flora Invading Roads, Plazas, Staircases & H1/H2/H3
// ---------------------------------------------------------------------------

#[test]
fn zero_boulders_outcrops_or_flora_invading_roads_plazas_staircases_and_sightlines() {
    let comp = CompositionSpec::from_json_str(REAL_V06_COMPOSITION_JSON).unwrap();
    let metrics = HabitatAssetMetricsCatalog::embedded_v06()
        .merged_with_composition(&comp)
        .unwrap();

    // Create a dense stress-test slope crossed directly by a road, a climbing staircase,
    // a central plaza AABB, an urban block, a protected volume, and H1/H2/H3 sightlines.
    let zone = HabitatCommunitySpec {
        id: "hab_stress_road_plaza_stair_corridor".to_string(),
        polygon_xz: rect_poly(-100.0, -520.0, 20.0, -400.0),
        biome: "coastal_bluff_pine".to_string(),
        season_id: "evergreen_montane".to_string(),
        dominant_species: "c10_alp_cliff_welcome_pine".to_string(),
        dominant_share_01: 0.78,
        secondary_species: vec![
            "c10_alp_twin_trunk_black_pine".to_string(),
            "c10_bir_mossy_old_beech_tree".to_string(),
        ],
        understory_pool: vec!["c10_bir_hazelnut_broadleaf_shrub".to_string()],
        groundcover_pool: vec!["c10_bir_broadleaf_wood_fern_clump".to_string()],
        boulder_pool: vec![
            "c10_alp_red_moss_boulder_pile".to_string(),
            "c10_alp_wind_eroded_shale_outcrop".to_string(),
            "c8_lnd_basalt_pillar_cluster".to_string(), // must be stripped!
        ],
        riparian_species: Vec::new(),
        canopy_coverage_target: 0.70,
        flower_cap_pct: 1.5,
        is_garden: false,
        layer_densities: Default::default(),
        aabb_exclusions_xz: vec![[-60.0, -475.0, -25.0, -445.0]], // Plaza AABB
        exclude_protected_volume_ids: Vec::new(),
        exclude_corridor_ids: Vec::new(),
        max_canopy_elevation_y_m: None,
    };

    let streets = vec![
        StreetFrontageSpec {
            id: "st_stress_main_road".to_string(),
            district_id: "dist_test".to_string(),
            polyline_xz: vec![[-95.0, -425.0], [15.0, -425.0]],
            elevation_band_m: [20.0, 34.0],
            width_m: 8.0,
            kind: StreetKind::NormalStreet,
            max_grade: 0.08,
            is_ceremonial_axis: false,
            frontage_coverage_target: 0.80,
        },
        StreetFrontageSpec {
            id: "st_stress_climbing_stair".to_string(),
            district_id: "dist_test".to_string(),
            polyline_xz: vec![[-78.0, -405.0], [-78.0, -515.0]],
            elevation_band_m: [22.0, 40.0],
            width_m: 6.0,
            kind: StreetKind::StairStreet,
            max_grade: 0.42,
            is_ceremonial_axis: false,
            frontage_coverage_target: 0.78,
        },
    ];

    let urban_blocks = vec![UrbanBlockSpec {
        id: "blk_stress_plaza_corner".to_string(),
        district_id: "dist_test".to_string(),
        polygon_xz: rect_poly(-18.0, -505.0, 12.0, -465.0),
        street_edge_ids: vec!["st_stress_main_road".to_string()],
        elevation_band_m: [24.0, 38.0],
        side_gap_m: 0.0,
        is_rowhouse_block: true,
        frontage_coverage_target: 0.80,
        frontage_range_m: [10.0, 14.0],
        roof_palette: "terracotta_warm_sea".to_string(),
        wall_palette: "aldermere_warm_limestone".to_string(),
        story_range: [2, 3],
        courtyard_inset_m: 4.0,
        courtyard_ratio: 0.25,
        allowed_asset_ids: vec!["c7_town_housing_rowhouse_t2".to_string()],
        anchor_envelopes: Vec::new(),
    }];

    let protected = vec![ProtectedVolume {
        id: "pv_stress_fountain_plaza".to_string(),
        kind: "plaza_fountain".to_string(),
        geometry: ProtectedGeometry::aabb(-45.0, -505.0, -30.0, -488.0),
        min_y: 18.0,
        max_y: 48.0,
        clearance_m: 1.0,
        locked: true,
    }];

    // Low sightline corridors mimicking H1/H2/H3 directly across the stress slope!
    let corridors = vec![
        VisualCorridorV06Spec {
            id: "vc_h1_stress".to_string(),
            camera_xyz: [-42.0, 31.0, -402.0],
            look_at_xyz: [-42.0, 62.0, -640.0],
            fov_deg: 72.0,
            target_landmark_ids: vec!["L08".to_string()],
            half_angle_deg: 12.0,
            clearance_m: 2.5,
            min_visible_city_layers: 3,
            max_roof_elevation_y_m: None,
        },
        VisualCorridorV06Spec {
            id: "vc_h2_stress".to_string(),
            camera_xyz: [-90.0, 32.0, -490.0],
            look_at_xyz: [30.0, 30.0, -430.0],
            fov_deg: 72.0,
            target_landmark_ids: vec!["L05".to_string()],
            half_angle_deg: 10.0,
            clearance_m: 2.0,
            min_visible_city_layers: 2,
            max_roof_elevation_y_m: None,
        },
        VisualCorridorV06Spec {
            id: "vc_h3_stress".to_string(),
            camera_xyz: [-10.0, 34.0, -405.0],
            look_at_xyz: [-85.0, 78.0, -680.0],
            fov_deg: 72.0,
            target_landmark_ids: vec!["L18".to_string()],
            half_angle_deg: 10.0,
            clearance_m: 3.0,
            min_visible_city_layers: 4,
            max_roof_elevation_y_m: None,
        },
    ];

    let macro_field = TestHillsideMacro {
        base_y: 22.0,
        slope_z: 0.06,
        ..Default::default()
    };
    let query = TestSurfaceQuery::new(macro_field).with_protected(protected.clone());
    let world = CommunityWorldContext::new(&query, &macro_field)
        .with_streets(&streets)
        .with_urban_blocks(&urban_blocks)
        .with_protected_volumes(&protected)
        .with_visual_corridors(&corridors)
        .with_extra_aabb_exclusions(zone.aabb_exclusions_xz.clone());

    let res = generate_community_in_world(&zone, &metrics, &world, 20261222);
    assert!(!res.instances.is_empty());

    // Also test geological RockFormation placement of REAL 6.27 m basalt pillars & 5.20 m hollows
    // over the exact same road/plaza/staircase/sightline stress zone!
    let formation = RockFormationSpec {
        id: "rf_stress_basalt_crag".to_string(),
        polygon_xz: zone.polygon_xz.clone(),
        lithology: LithologyId::Basalt,
        strike_deg: 20.0,
        dip_deg: 12.0,
        bedding_interval_m: 3.2,
        joint_spacing_m: [3.5, 7.0],
        joint_azimuths_deg: [30.0, 120.0],
        cliff_massing_scale_m: [4.5, 11.0],
        block_scale_m: [0.8, 2.5],
        notch_scale_m: [0.15, 0.45],
        erosion_strength: 0.55,
        talus_angle_deg: 36.0,
        outcrop_asset_ids: vec![
            "c8_lnd_basalt_pillar_cluster".to_string(),
            "c8_lnd_boulder_windbreak_hollow".to_string(),
        ],
    };
    let outcrops = place_geological_outcrops(&formation, &metrics, &world, 20261222);
    assert!(
        !outcrops.is_empty(),
        "geological rock formation should place giant outcrops in clear terrain away from streets/plazas"
    );

    // Verify ZERO invasions across EVERY community instance AND EVERY giant geological outcrop!
    let combined: Vec<_> = res.instances.iter().chain(outcrops.iter()).collect();
    for inst in &combined {
        let x = inst.position_q[0].to_meters();
        let y = inst.position_q[1].to_meters();
        let z = inst.position_q[2].to_meters();
        let clear_r = metrics.real_clearance_radius_m(&inst.entry_id, inst.scale);
        let foot_r = metrics.real_footprint_radius_m(&inst.entry_id, inst.scale);
        let top_y = y + metrics.silhouette_height_m(&inst.entry_id, inst.scale);

        // 1. ZERO plaza AABB invasions (full clearance radius!).
        let plaza = zone.aabb_exclusions_xz[0];
        let px = x.clamp(plaza[0], plaza[2]);
        let pz = z.clamp(plaza[1], plaza[3]);
        let d_plaza = (x - px).hypot(z - pz);
        assert!(
            d_plaza >= clear_r - 1e-4,
            "instance {:?} '{}' invaded plaza AABB (d={d_plaza:.3}m < clearance_r={clear_r:.3}m)",
            inst.layer,
            inst.entry_id
        );

        // 2. ZERO road or staircase invasions (full half_width + clearance_r!).
        for st in &streets {
            let half_w = st.width_m * 0.5;
            for seg in st.polyline_xz.windows(2) {
                let d_st = point_to_segment_distance_2d([x, z], seg[0], seg[1]);
                assert!(
                    d_st >= half_w + clear_r - 1e-4,
                    "instance {:?} '{}' invaded street/stair '{}' (d={d_st:.3}m < half_w+r={:.3}m)",
                    inst.layer,
                    inst.entry_id,
                    st.id,
                    half_w + clear_r
                );
            }
        }

        // 3. ZERO urban block invasions.
        for blk in &urban_blocks {
            assert!(
                !point_in_polygon_xz(x, z, &blk.polygon_xz)
                    && point_to_polygon_distance_xz(x, z, &blk.polygon_xz) >= clear_r - 1e-4,
                "instance {:?} '{}' invaded urban block '{}'",
                inst.layer,
                inst.entry_id,
                blk.id
            );
        }

        // 4. ZERO protected volume invasions.
        for pv in &protected {
            assert!(
                !pv.contains_point(x, y, z) && !pv.contains_point(x, top_y, z),
                "instance {:?} '{}' invaded protected volume '{}'",
                inst.layer,
                inst.entry_id,
                pv.id
            );
        }

        // 5. ZERO H1/H2/H3 sightline violations using real rotated AABB pad & height!
        let corr_pad = match inst.layer {
            HabitatLayer::CanopyTree => metrics.effective_crown_radius_m(&inst.entry_id, inst.scale),
            HabitatLayer::Sapling => {
                metrics.effective_crown_radius_m(&inst.entry_id, inst.scale) * 0.65
            }
            HabitatLayer::GrassClump => foot_r * 0.5,
            _ => foot_r,
        };
        for vc in &corridors {
            if let Some(h_clear) = visual_corridor_v06_h_clear(vc, x, z, corr_pad) {
                assert!(
                    top_y <= h_clear + 1e-4,
                    "instance {:?} '{}' violated sightline '{}' (top_y={top_y:.2} > H_clear={h_clear:.2})",
                    inst.layer,
                    inst.entry_id,
                    vc.id
                );
            }
        }
    }

    // Verify pairwise real-AABB clearance `d_ij >= r_i * s_i + r_j * s_j + m` for boulders and outcrops!
    let boulders: Vec<_> = res
        .instances
        .iter()
        .filter(|i| i.layer == HabitatLayer::Boulder)
        .collect();
    for i in 0..boulders.len() {
        for j in (i + 1)..boulders.len() {
            let a = boulders[i];
            let b = boulders[j];
            let d = (a.position_q[0].to_meters() - b.position_q[0].to_meters())
                .hypot(a.position_q[2].to_meters() - b.position_q[2].to_meters());
            let min_d = metrics.pairwise_min_distance_m(
                &a.entry_id,
                a.layer,
                a.scale,
                &b.entry_id,
                b.layer,
                b.scale,
                0.50,
            );
            assert!(
                d >= min_d - 1e-3,
                "boulder pairwise AABB overlap: d={d:.3}m < min_d={min_d:.3}m"
            );
        }
    }
    for i in 0..outcrops.len() {
        for j in (i + 1)..outcrops.len() {
            let a = &outcrops[i];
            let b = &outcrops[j];
            let d = (a.position_q[0].to_meters() - b.position_q[0].to_meters())
                .hypot(a.position_q[2].to_meters() - b.position_q[2].to_meters());
            let min_d = metrics.real_clearance_radius_m(&a.entry_id, a.scale)
                + metrics.real_clearance_radius_m(&b.entry_id, b.scale)
                + 1.0;
            assert!(
                d >= min_d - 1e-3,
                "outcrop pairwise AABB overlap: d={d:.3}m < min_d={min_d:.3}m"
            );
        }
    }

    // Also verify v0.5 `sample_mineral_outcrops` uses real 5.2 m basalt clearance against streets!
    let basalt_macro = TestHillsideMacro {
        base_y: 24.0,
        slope_z: 0.35,
        lithology: LithologyId::Basalt,
        cliff_mask: 0.4,
        ..Default::default()
    };
    let y_road_l = basalt_macro.sample_macro(-96.0, -432.0).elevation;
    let y_road_r = basalt_macro.sample_macro(32.0, -432.0).elevation;
    let mineral_plan = ReliefSitePlan {
        schema_version: V05_SITE_PLAN_VERSION,
        generator_version: V05_GENERATOR_VERSION,
        coordinate_space: "godot_world_m".to_string(),
        base_plan: "res://data/capital_site_plan.json".to_string(),
        region_id: "mineral_street_clearance_test".to_string(),
        bounds_xz: [-96.0, -512.0, 32.0, -384.0],
        legacy_terrace_cuts: Vec::new(),
        protected_volumes: Vec::new(),
        ridge_splines: Vec::new(),
        watershed_outlets: Vec::new(),
        cliff_edges: Vec::new(),
        road_graph: RoadGraphPlan {
            nodes: vec![
                RoadGraphNodeSpec {
                    id: "n0".to_string(),
                    position_xyz: [-96.0, y_road_l, -432.0],
                    tier: 1,
                    layer: 0,
                    locked: true,
                },
                RoadGraphNodeSpec {
                    id: "n1".to_string(),
                    position_xyz: [32.0, y_road_r, -432.0],
                    tier: 1,
                    layer: 0,
                    locked: true,
                },
            ],
            edges: vec![RoadGraphEdgeSpec {
                id: "e0".to_string(),
                from: "n0".to_string(),
                to: "n1".to_string(),
                kind: StreetKind::NormalStreet,
                width_m: 8.0,
                max_grade: 0.08,
                modes: vec!["pedestrian".to_string()],
                control_points: Vec::new(),
                layer: 0,
            }],
        },
        parcels: Vec::new(),
        building_bindings: Vec::new(),
        view_corridors: Vec::new(),
        habitat_zones: Vec::new(),
    };
    mineral_plan.validate().unwrap();
    let basalt_q = TestSurfaceQuery::new(basalt_macro);
    let mut checked_minerals = 0_usize;
    for tz in -15..-13 {
        for tx in -3..0 {
            let mins = sample_mineral_outcrops(
                tx,
                tz,
                32.0,
                &basalt_q,
                &basalt_macro,
                &mineral_plan,
                20261222,
                3.0,
            );
            for ore in &mins {
                checked_minerals += 1;
                let x = ore.position_q[0].to_meters();
                let z = ore.position_q[2].to_meters();
                let d_road = point_to_segment_distance_2d([x, z], [-96.0, -432.0], [32.0, -432.0]);
                let clear_r = metrics.real_clearance_radius_m(&ore.entry_id, ore.scale);
                assert!(
                    d_road >= 4.0 + clear_r - 1e-4,
                    "mineral '{}' invaded street right-of-way (d={d_road:.2}m < 4.0+{clear_r:.2}m)",
                    ore.entry_id
                );
            }
        }
    }
    assert!(
        checked_minerals >= 5,
        "expected mineral outcrops placed outside street right-of-way (got {checked_minerals})"
    );
}

// ---------------------------------------------------------------------------
// 4. Strict Species-Zone Membership, 70%-85% Dominant Share & <= 3% Flowers
// ---------------------------------------------------------------------------

#[test]
fn strict_species_zone_membership_70_to_85_dominant_share_and_wildflower_cap() {
    let comp = CompositionSpec::from_json_str(REAL_V06_COMPOSITION_JSON).unwrap();
    let metrics = HabitatAssetMetricsCatalog::embedded_v06()
        .merged_with_composition(&comp)
        .unwrap();

    for seed in [20261222_u64, 424242_u64, 987654321_u64] {
        for zone in &comp.habitat_communities {
            let res = generate_community(zone, &metrics, seed);

            // Build the exact set of authorized species IDs for this zone.
            let mut allowed_ids: BTreeSet<&str> = BTreeSet::new();
            allowed_ids.insert(zone.dominant_species.as_str());
            for id in zone
                .secondary_species
                .iter()
                .chain(zone.understory_pool.iter())
                .chain(zone.groundcover_pool.iter())
                .chain(zone.boulder_pool.iter())
                .chain(zone.riparian_species.iter())
            {
                allowed_ids.insert(id.as_str());
            }

            // 1. ZERO out-of-zone species & ZERO winter/snow/desert aliens!
            for inst in &res.instances {
                assert!(
                    allowed_ids.contains(inst.entry_id.as_str()),
                    "zone '{}' emitted unauthorized out-of-zone species '{}'",
                    zone.id,
                    inst.entry_id
                );
                assert!(
                    !is_snow_laden_species(&inst.entry_id),
                    "zone '{}' emitted winter snow-laden species '{}' below 140 m",
                    zone.id,
                    inst.entry_id
                );
                assert!(
                    !inst.entry_id.contains("_dsv_"),
                    "zone '{}' emitted alien desert species '{}'",
                    zone.id,
                    inst.entry_id
                );
                if !zone.is_garden && matches!(inst.layer, HabitatLayer::Shrub | HabitatLayer::GrassClump)
                {
                    assert!(
                        !metrics.is_high_saturation_flower(&inst.entry_id),
                        "natural zone '{}' leaked high-saturation flower '{}' into {:?} layer",
                        zone.id,
                        inst.entry_id,
                        inst.layer
                    );
                }
            }

            // 2. Dominant canopy species share strictly in 70%..=85% for natural communities!
            assert!(
                res.metrics.canopy_tree_count >= 10,
                "zone '{}' seed={seed} generated too few trees: {}",
                zone.id,
                res.metrics.canopy_tree_count
            );
            assert!(
                (f64::from(V06_MIN_DOMINANT_SHARE_01)..=f64::from(V06_MAX_DOMINANT_SHARE_01))
                    .contains(&res.metrics.dominant_species_share_01),
                "zone '{}' seed={seed} dominant share {:.2}% outside 70%..=85% ({}/{})",
                zone.id,
                res.metrics.dominant_species_share_01 * 100.0,
                res.metrics.dominant_tree_count,
                res.metrics.canopy_tree_count
            );

            // 3. Wild saturated flowers strictly <= 3.0% outside explicit garden zones!
            if !zone.is_garden {
                assert!(
                    res.metrics.wildflower_area_cover_pct <= f64::from(V06_MAX_WILD_FLOWER_CAP_PCT) + 1e-6,
                    "natural zone '{}' wildflower area {:.2}% exceeded 3.0% cap",
                    zone.id,
                    res.metrics.wildflower_area_cover_pct
                );
                assert!(
                    res.metrics.wildflower_ground_share_pct <= f64::from(V06_MAX_WILD_FLOWER_CAP_PCT) + 1e-6,
                    "natural zone '{}' wildflower ground share {:.2}% exceeded 3.0% cap",
                    zone.id,
                    res.metrics.wildflower_ground_share_pct
                );
            } else {
                // Explicit garden (`hab_v06_guild_courtyard_garden`) IS exempted and blooms richly!
                assert!(
                    res.metrics.wildflower_count >= 15,
                    "garden zone '{}' should bloom with intentional flowers (got {})",
                    zone.id,
                    res.metrics.wildflower_count
                );
                assert!(
                    res.metrics.wildflower_area_cover_pct <= f64::from(zone.flower_cap_pct) + 1e-6,
                    "garden zone '{}' exceeded its own flowerCapPct {:.1}%",
                    zone.id,
                    zone.flower_cap_pct
                );
            }
        }
    }

    // 4. Adversarial out-of-zone winter / desert / autumn / hydrangea injection test on coastal bluff!
    let mut adversarial_coastal = comp.habitat_communities[0].clone();
    adversarial_coastal
        .secondary_species
        .push("c5_flr_winter_rime_snow_spruce".to_string());
    adversarial_coastal
        .secondary_species
        .push("c10_dsv_fruiting_date_palm_clump".to_string());
    adversarial_coastal
        .secondary_species
        .push("c5_flr_autumn_crimson_maple_tree".to_string());
    adversarial_coastal
        .understory_pool
        .push("c10_bir_hydrangea_bloom_shrub".to_string());
    adversarial_coastal
        .groundcover_pool
        .push("c10_bir_bluebell_meadow_tuft".to_string());
    adversarial_coastal.is_garden = false;
    adversarial_coastal.flower_cap_pct = 2.0;

    let adv_res = generate_community(&adversarial_coastal, &metrics, 777_060);
    assert!(
        adv_res.metrics.rejected_out_of_zone_species >= 3,
        "must reject all 3 out-of-zone winter/desert/autumn species (got {})",
        adv_res.metrics.rejected_out_of_zone_species
    );
    for inst in &adv_res.instances {
        assert_ne!(inst.entry_id, "c5_flr_winter_rime_snow_spruce");
        assert_ne!(inst.entry_id, "c10_dsv_fruiting_date_palm_clump");
        assert_ne!(inst.entry_id, "c5_flr_autumn_crimson_maple_tree");
        if matches!(inst.layer, HabitatLayer::Shrub | HabitatLayer::GrassClump) {
            assert_ne!(inst.entry_id, "c10_bir_hydrangea_bloom_shrub");
            assert_ne!(inst.entry_id, "c10_bir_bluebell_meadow_tuft");
        }
    }
    assert!(
        adv_res.metrics.wildflower_area_cover_pct <= 2.0 + 1e-6,
        "wildflower area {:.2}% must honor 2.0% <= 3.0% natural slope cap",
        adv_res.metrics.wildflower_area_cover_pct
    );
    assert!(
        adv_res.metrics.wildflower_ground_share_pct <= 2.0 + 1e-6,
        "wildflower ground share {:.2}% must honor 2.0% <= 3.0% natural slope cap",
        adv_res.metrics.wildflower_ground_share_pct
    );
}

// ---------------------------------------------------------------------------
// 5. 55%-80% Natural Forest Canopy Cover, Zero Floating Roots & Determinism
// ---------------------------------------------------------------------------

#[test]
fn natural_forest_55_to_80_canopy_cover_zero_floating_roots_and_same_seed_determinism() {
    let comp = CompositionSpec::from_json_str(REAL_V06_COMPOSITION_JSON).unwrap();
    let metrics = HabitatAssetMetricsCatalog::embedded_v06()
        .merged_with_composition(&comp)
        .unwrap();

    // A. Standalone natural forest communities maintain 55%-80% canopy coverage & bit-exact determinism.
    for zone in &comp.habitat_communities {
        let run_a = generate_community(zone, &metrics, 20261222);
        let run_b = generate_community(zone, &metrics, 20261222);
        assert_eq!(
            run_a, run_b,
            "same-seed generate_community for '{}' must be 100% bit-for-bit deterministic",
            zone.id
        );

        let run_other_seed = generate_community(zone, &metrics, 999_888_777);
        assert_ne!(
            run_a.instances, run_other_seed.instances,
            "different seeds must produce distinct layouts for '{}'",
            zone.id
        );

        if !zone.is_garden && (0.55..=0.80).contains(&zone.canopy_coverage_target) {
            assert!(
                (0.55..=0.80).contains(&run_a.metrics.canopy_coverage_01),
                "natural forest '{}' canopy coverage {:.2}% must lie within 55%..=80% (trees={})",
                zone.id,
                run_a.metrics.canopy_coverage_01 * 100.0,
                run_a.metrics.canopy_tree_count
            );
        }
    }

    // B. Full real `ReliefWorldPipeline` (`capital_relief_v05.json`) + `capital_composition_v06.json`
    // grounding verification: ZERO floating roots (every root embedded 0.08..=0.20 m below support)!
    let pipeline = ReliefWorldPipeline::from_json(20261222, REAL_V05_RELIEF_JSON)
        .expect("real v0.5 ReliefWorldPipeline init");
    let v05_plan = pipeline.plan();

    let world_results = generate_all_communities_for_composition(
        &comp,
        Some(v05_plan),
        &metrics,
        &pipeline,
        pipeline.field(),
        20261222,
    );
    assert_eq!(world_results.len(), comp.habitat_communities.len());

    let world_results_repeat = generate_all_communities_for_composition(
        &comp,
        Some(v05_plan),
        &metrics,
        &pipeline,
        pipeline.field(),
        20261222,
    );
    assert_eq!(
        world_results, world_results_repeat,
        "full-world generate_all_communities_for_composition must be 100% deterministic"
    );

    let mut total_grounded_checked = 0_usize;
    for res in &world_results {
        println!(
            "[WP-060-I] community={} trees={} dom={:.1}% cov={:.1}% shrubs={} ground={} boulders={} wf={} ({:.2}% area)",
            res.community_id,
            res.metrics.canopy_tree_count,
            res.metrics.dominant_species_share_01 * 100.0,
            res.metrics.canopy_coverage_01 * 100.0,
            res.metrics.shrub_count,
            res.metrics.groundcover_count,
            res.metrics.boulder_count,
            res.metrics.wildflower_count,
            res.metrics.wildflower_area_cover_pct
        );

        // Verify zero floating / root-airborne placements against live ReliefWorldPipeline SurfaceQuery!
        for inst in &res.instances {
            let x = inst.position_q[0].to_meters();
            let y = inst.position_q[1].to_meters();
            let z = inst.position_q[2].to_meters();
            let support = pipeline
                .support_below(x, y + 1.5, z, 3.0, 0.5)
                .or_else(|| pipeline.highest_walkable(x, z))
                .expect("authoritative support below placed habitat instance");
            let embed = support.y_m() - y;
            assert!(
                (0.079..=0.201).contains(&embed),
                "floating/over-buried root in '{}': {:?} '{}' y={y:.4}, support={:.4}, embed={embed:.4}",
                res.community_id,
                inst.layer,
                inst.entry_id,
                support.y_m()
            );
            total_grounded_checked += 1;
        }

        // Primary South-West Bluff natural forest inside pilot relief bounds must hit 55%-80% canopy cover!
        if res.community_id == "hab_v06_south_west_bluff_pines" {
            assert!(
                (0.55..=0.80).contains(&res.metrics.canopy_coverage_01),
                "live-terrain hab_v06_south_west_bluff_pines canopy {:.2}% must lie in 55%-80%",
                res.metrics.canopy_coverage_01 * 100.0
            );
            assert!(
                (0.70..=0.85).contains(&res.metrics.dominant_species_share_01),
                "live-terrain hab_v06_south_west_bluff_pines dominant share {:.2}% must lie in 70%-85%",
                res.metrics.dominant_species_share_01 * 100.0
            );
        }
    }
    assert!(
        total_grounded_checked >= 2_000,
        "expected rich live-terrain grounding coverage across communities, got {total_grounded_checked}"
    );
}
