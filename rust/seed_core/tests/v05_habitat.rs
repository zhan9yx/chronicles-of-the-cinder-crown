//! WP-050-H verification suite for v0.5.0 multi-tier hillside forest & decoupled habitat sampler.

use std::collections::{BTreeMap, BTreeSet};

use seed_core::micro_landscape::{CapitalMaskRect, MicroLandscapeEngine};
use seed_core::relief::fixtures::{
    HillsideMacroFieldFixture, MultiLayerTestFixture, OWNER_NATURAL_TERRAIN,
    sample_hydromill_pilot_site_plan,
};
use seed_core::relief::habitat::{
    CANOPY_MAX_SLOPE_DEG, HabitatSamplerConfig, crown_radius_m,
    estimate_bounds_canopy_coverage_01, estimate_zone_canopy_coverage_01, instance_height_m,
    sample_habitat, sample_habitat_and_minerals, sample_habitat_with_config,
    sample_mineral_outcrops, view_corridor_h_clear,
};
use seed_core::relief::{
    BoundaryMode, ColumnSpans, FoundationRuleSpec, HabitatInstance, HabitatLayer, HabitatZoneSpec,
    LithologyId, MacroField, MacroSample, ParcelSpec, ProtectedGeometry, ProtectedVolume, Q,
    ReliefMaterialId, ReliefSitePlan, RoadGraphEdgeSpec, RoadGraphNodeSpec, RoadGraphPlan,
    SolidSpan, SpanFlags, SparseColumnWorld, StreetKind, SurfaceHit, SurfaceQuery,
    V05_GENERATOR_VERSION, V05_SITE_PLAN_VERSION, ViewCorridorSpec, meters_to_q,
    point_in_polygon_xz, point_to_polygon_distance_xz, point_to_segment_distance_2d,
};

// ---------------------------------------------------------------------------
// Deterministic Analytical SurfaceQuery / MacroField Fixtures for Tests
// ---------------------------------------------------------------------------

/// Continuous sloped hillside [`SurfaceQuery`] backed by any [`MacroField`], simulating
/// authoritative post-grading solid columns everywhere without finite tile truncation.
struct MacroBackedSurfaceQuery<M: MacroField> {
    macro_field: M,
    protected_volumes: Vec<ProtectedVolume>,
}

impl<M: MacroField> MacroBackedSurfaceQuery<M> {
    fn new(macro_field: M) -> Self {
        Self {
            macro_field,
            protected_volumes: Vec::new(),
        }
    }

    fn with_protected(mut self, volumes: Vec<ProtectedVolume>) -> Self {
        self.protected_volumes = volumes;
        self
    }

    fn surface_hit_at(&self, x: f64, z: f64) -> SurfaceHit {
        let s = self.macro_field.sample_macro(x, z);
        let y_q = meters_to_q(s.elevation).expect("finite elevation");
        let eps = 0.5;
        let h_l = self.macro_field.sample_macro(x - eps, z).elevation;
        let h_r = self.macro_field.sample_macro(x + eps, z).elevation;
        let h_d = self.macro_field.sample_macro(x, z - eps).elevation;
        let h_u = self.macro_field.sample_macro(x, z + eps).elevation;
        let gx = (h_r - h_l) / (2.0 * eps);
        let gz = (h_u - h_d) / (2.0 * eps);
        let len = (gx * gx + 1.0 + gz * gz).sqrt();
        let normal = [(-gx / len) as f32, (1.0 / len) as f32, (-gz / len) as f32];
        let material = if s.lithology == LithologyId::Scree {
            ReliefMaterialId::SCREE
        } else if s.cliff_mask >= 0.65 {
            ReliefMaterialId::LIMESTONE
        } else if s.wetness >= 0.60 {
            ReliefMaterialId::ALLUVIAL_SILT
        } else {
            ReliefMaterialId::FOREST_DUFF
        };
        SurfaceHit {
            y_q,
            span_index: 0,
            material,
            owner_id: OWNER_NATURAL_TERRAIN,
            flags: SpanFlags::WALKABLE | SpanFlags::NATURAL_TERRAIN,
            clearance_above_q: Q::MAX,
            normal_approx: normal,
        }
    }
}

impl<M: MacroField> SurfaceQuery for MacroBackedSurfaceQuery<M> {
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
        let hit = self.surface_hit_at(x, z);
        let sy = hit.y_m();
        if sy > y + 1e-6 || (y - sy) > max_drop_m + 1e-6 {
            return None;
        }
        Some(hit)
    }

    fn highest_walkable(&self, x: f64, z: f64) -> Option<SurfaceHit> {
        Some(self.surface_hit_at(x, z))
    }

    fn spans_at(&self, x: f64, z: f64) -> Vec<SolidSpan> {
        let hit = self.surface_hit_at(x, z);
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
        self.protected_volumes
            .iter()
            .any(|v| v.contains_point(x, y, z))
    }
}

/// Gentle continuous forested mountain hillside fixture (slope ~11 deg, rich limestone forest soil).
#[derive(Debug, Clone, Copy)]
struct GentleForestHillsideMacro {
    base_elevation_m: f64,
    slope_z: f64,
    wetness: f32,
    lithology: LithologyId,
    cliff_mask: f32,
    boundary_mode: BoundaryMode,
}

impl Default for GentleForestHillsideMacro {
    fn default() -> Self {
        Self {
            base_elevation_m: 28.0,
            slope_z: 0.16,
            wetness: 0.35,
            lithology: LithologyId::Limestone,
            cliff_mask: 0.08,
            boundary_mode: BoundaryMode::WalkableBank,
        }
    }
}

impl MacroField for GentleForestHillsideMacro {
    fn sample_macro(&self, x: f64, z: f64) -> MacroSample {
        let wave = (x * 0.03).sin() * 1.4 + (z * 0.025).cos() * 1.1;
        let elevation = self.base_elevation_m + (-z) * self.slope_z + wave;
        let dx = (x * 0.03).cos() * 1.4 * 0.03;
        let dz = -self.slope_z - (z * 0.025).sin() * 1.1 * 0.025;
        let slope = (dx * dx + dz * dz).sqrt() as f32;
        MacroSample {
            elevation,
            ridge_weight: 0.35,
            cliff_mask: self.cliff_mask,
            lithology: self.lithology,
            fault_offset: 0.0,
            strata_phase: ((elevation as f32) / 2.5).fract().abs(),
            slope_2m: slope,
            slope_6m: slope,
            wetness: self.wetness,
            boundary_mode: self.boundary_mode,
        }
    }
}

fn make_base_test_plan(bounds_xz: [f64; 4], zones: Vec<HabitatZoneSpec>) -> ReliefSitePlan {
    let plan = ReliefSitePlan {
        schema_version: V05_SITE_PLAN_VERSION,
        generator_version: V05_GENERATOR_VERSION,
        coordinate_space: "godot_world_m".to_string(),
        base_plan: "res://data/capital_site_plan.json".to_string(),
        region_id: "v05_habitat_test_region".to_string(),
        bounds_xz,
        legacy_terrace_cuts: Vec::new(),
        protected_volumes: Vec::new(),
        ridge_splines: Vec::new(),
        watershed_outlets: Vec::new(),
        cliff_edges: Vec::new(),
        road_graph: RoadGraphPlan::default(),
        parcels: Vec::new(),
        building_bindings: Vec::new(),
        view_corridors: Vec::new(),
        habitat_zones: zones,
    };
    plan.validate().expect("valid test plan");
    plan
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
// 1. Multi-Tier Forest Canopy Coverage (55%-80%) Verification
// ---------------------------------------------------------------------------

#[test]
fn forest_zone_achieves_55_to_80_percent_canopy_coverage_and_multi_tier_strata() {
    let forest_poly = rect_poly(-64.0, -64.0, 64.0, 64.0);
    let plan = make_base_test_plan(
        [-96.0, -96.0, 96.0, 96.0],
        vec![HabitatZoneSpec {
            id: "hillside_pine_forest".to_string(),
            polygon_xz: forest_poly.clone(),
            biome: "pine_highland".to_string(),
            canopy_target_01: 0.70,
            density_scale: 1.0,
            exclude_trees: false,
            ..Default::default()
        }],
    );

    let macro_field = GentleForestHillsideMacro::default();
    let query = MacroBackedSurfaceQuery::new(macro_field);

    for seed in [20261221_u64, 424242_u64, 987654321_u64] {
        let mut all_instances: Vec<HabitatInstance> = Vec::new();
        for tz in -2..2 {
            for tx in -2..2 {
                let tile = sample_habitat(tx, tz, 32.0, &query, &macro_field, &plan, seed);
                all_instances.extend(tile.instances);
            }
        }

        let coverage = estimate_zone_canopy_coverage_01(&all_instances, &forest_poly, 0.5);
        let canopy_count = all_instances
            .iter()
            .filter(|i| i.layer == HabitatLayer::CanopyTree)
            .count();
        let trees_per_ha = (canopy_count as f64) / ((128.0 * 128.0) / 10_000.0);
        println!(
            "[WP-050-H] seed={seed} gentle hillside canopy_coverage={:.2}% trees={} ({:.1}/ha) total_instances={}",
            coverage * 100.0,
            canopy_count,
            trees_per_ha,
            all_instances.len()
        );
        assert!(
            (0.55..=0.80).contains(&coverage),
            "seed {seed}: forest canopy coverage {:.2}% must lie within 55%-80%",
            coverage * 100.0
        );

        // Verify all 6 multi-tier strata exist across the forest hillside.
        let mut by_layer: BTreeMap<HabitatLayer, usize> = BTreeMap::new();
        for inst in &all_instances {
            *by_layer.entry(inst.layer).or_insert(0) += 1;
        }
        assert!(
            *by_layer.get(&HabitatLayer::CanopyTree).unwrap_or(&0) >= 200,
            "expected dense canopy trees over 1.64 ha (180-380 trees/ha), got {:?}",
            by_layer.get(&HabitatLayer::CanopyTree)
        );
        assert!(
            *by_layer.get(&HabitatLayer::Sapling).unwrap_or(&0) >= 40,
            "expected understory saplings, got {:?}",
            by_layer.get(&HabitatLayer::Sapling)
        );
        assert!(
            *by_layer.get(&HabitatLayer::Shrub).unwrap_or(&0) >= 150,
            "expected shrub edge clusters, got {:?}",
            by_layer.get(&HabitatLayer::Shrub)
        );
        assert!(
            *by_layer.get(&HabitatLayer::GrassClump).unwrap_or(&0) >= 5_000,
            "expected dense groundcover grass carpet, got {:?}",
            by_layer.get(&HabitatLayer::GrassClump)
        );
        assert!(
            *by_layer.get(&HabitatLayer::Wildflower).unwrap_or(&0) >= 100,
            "expected wildflower patches, got {:?}",
            by_layer.get(&HabitatLayer::Wildflower)
        );
        assert!(
            *by_layer.get(&HabitatLayer::Boulder).unwrap_or(&0) >= 10,
            "expected hillside boulders, got {:?}",
            by_layer.get(&HabitatLayer::Boulder)
        );
    }

    // Also verify the canonical Hydro-Mill pilot fixture (`south_headland_pines` + `HillsideMacroFieldFixture`,
    // which includes a real natural cliff strip at z in -452..-438!).
    let pilot_plan = sample_hydromill_pilot_site_plan();
    let pilot_macro = HillsideMacroFieldFixture::default();
    let pilot_query =
        MacroBackedSurfaceQuery::new(pilot_macro).with_protected(pilot_plan.protected_volumes.clone());

    let mut pilot_instances = Vec::new();
    // Cover x in [-480, -352], z in [-480, -320] at 32m tiles (tx in -15..-11, tz in -15..-10)
    for tz in -15..-10 {
        for tx in -15..-11 {
            let tile = sample_habitat(tx, tz, 32.0, &pilot_query, &pilot_macro, &pilot_plan, 20261221);
            pilot_instances.extend(tile.instances);
        }
    }

    // Walkable forested section of `south_headland_pines` south of the cliff (`z in [-436, -355]`):
    let walkable_forest_bounds = [-455.0, -436.0, -370.0, -355.0];
    let pilot_walkable_cov =
        estimate_bounds_canopy_coverage_01(&pilot_instances, walkable_forest_bounds, 0.5);
    println!(
        "[WP-050-H] Hydro-Mill south_headland_pines walkable_canopy={:.2}%",
        pilot_walkable_cov * 100.0
    );
    assert!(
        (0.55..=0.80).contains(&pilot_walkable_cov),
        "Hydro-Mill south_headland_pines walkable canopy coverage {:.2}% must be in 55%-80%",
        pilot_walkable_cov * 100.0
    );

    // Whole `south_headland_pines` polygon (even including the 14m cliff strip!):
    let pilot_full_cov = estimate_zone_canopy_coverage_01(
        &pilot_instances,
        &pilot_plan.habitat_zones[0].polygon_xz,
        0.5,
    );
    println!(
        "[WP-050-H] Hydro-Mill south_headland_pines full_zone_canopy={:.2}%",
        pilot_full_cov * 100.0
    );
    assert!(
        (0.55..=0.80).contains(&pilot_full_cov),
        "Hydro-Mill south_headland_pines full-zone canopy coverage {:.2}% must be in 55%-80%",
        pilot_full_cov * 100.0
    );

    // Fix 3 altitude gate: ZERO winter/snow/rime/frost trees below y = 140 m!
    let low_alt_snow_trees: Vec<_> = pilot_instances
        .iter()
        .filter(|inst| {
            inst.position_q[1].to_meters() < 140.0
                && seed_core::relief::habitat::is_snow_laden_species(&inst.entry_id)
        })
        .collect();
    assert!(
        low_alt_snow_trees.is_empty(),
        "0 winter snow-laden trees allowed below y=140m (found {}: {:?})",
        low_alt_snow_trees.len(),
        low_alt_snow_trees.first().map(|i| (&i.entry_id, i.position_q[1].to_meters()))
    );
}

// ---------------------------------------------------------------------------
// 2. Zero Cross-Tile Duplicates & Tile-Size / LOD Independence
// ---------------------------------------------------------------------------

#[test]
fn zero_cross_tile_duplicates_and_exact_tile_size_invariance() {
    let plan = make_base_test_plan(
        [-128.0, -128.0, 128.0, 128.0],
        vec![HabitatZoneSpec {
            id: "cross_origin_forest".to_string(),
            polygon_xz: rect_poly(-96.0, -96.0, 96.0, 96.0),
            biome: "whispering_forest".to_string(),
            canopy_target_01: 0.72,
            density_scale: 1.0,
            exclude_trees: false,
            ..Default::default()
        }],
    );
    let macro_field = GentleForestHillsideMacro::default();
    let query = MacroBackedSurfaceQuery::new(macro_field);
    let tile_size = 32.0;
    let seed = 777_005_u64;

    // Sample all adjacent tiles straddling x = 0 and z = 0: (0,0), (1,0), (-1,0), (0,-1), (-1,-1), (1,-1).
    let coords = [(0, 0), (1, 0), (-1, 0), (0, -1), (-1, -1), (1, -1), (0, 1), (1, 1)];
    let mut seen_ids: BTreeSet<(HabitatLayer, u64)> = BTreeSet::new();
    let mut all_canopy: Vec<HabitatInstance> = Vec::new();
    let mut quad_32m_instances: Vec<HabitatInstance> = Vec::new();

    for (tx, tz) in coords {
        let tile = sample_habitat(tx, tz, tile_size, &query, &macro_field, &plan, seed);
        assert_eq!(tile.tile_x, i64::from(tx));
        assert_eq!(tile.tile_z, i64::from(tz));

        let min_x = f64::from(tx) * tile_size;
        let max_x = f64::from(tx + 1) * tile_size;
        let min_z = f64::from(tz) * tile_size;
        let max_z = f64::from(tz + 1) * tile_size;

        for inst in &tile.instances {
            let x = inst.position_q[0].to_meters();
            let z = inst.position_q[2].to_meters();
            assert!(
                x >= min_x && x < max_x && z >= min_z && z < max_z,
                "instance {} at ({x:.4}, {z:.4}) escaped tile ({tx}, {tz}) bounds [{min_x}, {max_x}) x [{min_z}, {max_z})",
                inst.instance_id
            );
            assert!(
                seen_ids.insert((inst.layer, inst.instance_id)),
                "cross-tile duplicate detected for ({:?}, {}) in tile ({tx}, {tz})",
                inst.layer,
                inst.instance_id
            );
            if inst.layer == HabitatLayer::CanopyTree {
                all_canopy.push(inst.clone());
            }
        }

        if (tx == 0 || tx == 1) && (tz == 0 || tz == 1) {
            quad_32m_instances.extend(tile.instances);
        }
    }

    assert!(
        all_canopy.len() >= 100,
        "expected substantial canopy tree sample across 8 tiles, got {}",
        all_canopy.len()
    );

    // Verify Poisson disk minimum separation holds EVEN ACROSS tile borders!
    let r_min_tree = 3.25_f64;
    for i in 0..all_canopy.len() {
        for j in (i + 1)..all_canopy.len() {
            let dx = all_canopy[i].position_q[0].to_meters() - all_canopy[j].position_q[0].to_meters();
            let dz = all_canopy[i].position_q[2].to_meters() - all_canopy[j].position_q[2].to_meters();
            let dist = (dx * dx + dz * dz).sqrt();
            assert!(
                dist >= r_min_tree - 1e-3,
                "cross-tile Poisson violation: trees {} and {} separated by {:.4}m < {:.2}m",
                all_canopy[i].instance_id,
                all_canopy[j].instance_id,
                dist,
                r_min_tree
            );
        }
    }

    // Tile-size / LOD independence: 1 x 64m tile at (0,0) MUST produce the exact same
    // set of instances (IDs, positions, species, yaw, scale) as 4 x 32m tiles (0..2, 0..2)!
    let big_64m_tile = sample_habitat(0, 0, 64.0, &query, &macro_field, &plan, seed);
    quad_32m_instances.sort_by(|a, b| a.layer.cmp(&b.layer).then_with(|| a.instance_id.cmp(&b.instance_id)));
    assert_eq!(
        big_64m_tile.instances, quad_32m_instances,
        "habitat instances must be 100% invariant to tile size / LOD chunking"
    );
}

// ---------------------------------------------------------------------------
// 3. Independent Decoupled RNG Channels & Zero Tree Density Guarantee
// ---------------------------------------------------------------------------

#[test]
fn decoupled_rng_channels_and_zero_tree_density_produces_zero_trees() {
    let plan = make_base_test_plan(
        [-64.0, -64.0, 64.0, 64.0],
        vec![HabitatZoneSpec {
            id: "decouple_test_forest".to_string(),
            polygon_xz: rect_poly(-48.0, -48.0, 48.0, 48.0),
            biome: "pine_highland".to_string(),
            canopy_target_01: 0.70,
            density_scale: 1.0,
            exclude_trees: false,
            ..Default::default()
        }],
    );
    let macro_field = GentleForestHillsideMacro {
        lithology: LithologyId::Basalt, // high ore affinity to test ore/tree isolation!
        ..Default::default()
    };
    let query = MacroBackedSurfaceQuery::new(macro_field);
    let seed = 2026_1221_u64;

    let base_cfg = HabitatSamplerConfig::default();
    let baseline = sample_habitat_and_minerals(0, 0, 32.0, &query, &macro_field, &plan, seed, &base_cfg);
    let baseline_trees: Vec<HabitatInstance> = baseline
        .habitat
        .instances
        .iter()
        .filter(|i| i.layer == HabitatLayer::CanopyTree)
        .cloned()
        .collect();
    let baseline_shrubs: Vec<HabitatInstance> = baseline
        .habitat
        .instances
        .iter()
        .filter(|i| i.layer == HabitatLayer::Shrub)
        .cloned()
        .collect();
    assert!(!baseline_trees.is_empty(), "baseline must contain canopy trees");
    assert!(!baseline_shrubs.is_empty(), "baseline must contain shrubs");
    assert!(!baseline.minerals.is_empty(), "baseline rocky highland must contain mineral outcrops");

    // Case A: Disable ore channel completely & triple shrub/boulder/grass densities -> CanopyTrees MUST be bit-for-bit identical!
    let mut cfg_a = HabitatSamplerConfig::default();
    cfg_a.enable_ore_channel = false;
    cfg_a.ore_density = 0.0;
    cfg_a.shrub_density = 2.5;
    cfg_a.boulder_density = 3.0;
    cfg_a.grass_density = 0.0;
    cfg_a.enable_grass = false;
    cfg_a.wildflower_density = 0.0;
    cfg_a.sapling_density = 0.0;

    let run_a = sample_habitat_and_minerals(0, 0, 32.0, &query, &macro_field, &plan, seed, &cfg_a);
    assert!(run_a.minerals.is_empty());
    let run_a_trees: Vec<HabitatInstance> = run_a
        .habitat
        .instances
        .iter()
        .filter(|i| i.layer == HabitatLayer::CanopyTree)
        .cloned()
        .collect();
    assert_eq!(
        baseline_trees, run_a_trees,
        "changing/disabling ore, shrub, boulder, grass, wildflower, or sapling channels must NEVER alter CanopyTree IDs or positions"
    );

    // Case B: Triple ore channel & disable shrubs -> CanopyTrees STILL bit-for-bit identical!
    let mut cfg_b = HabitatSamplerConfig::default();
    cfg_b.ore_density = 4.0;
    cfg_b.enable_shrubs = false;
    cfg_b.shrub_density = 0.0;
    let run_b = sample_habitat_and_minerals(0, 0, 32.0, &query, &macro_field, &plan, seed, &cfg_b);
    let run_b_trees: Vec<HabitatInstance> = run_b
        .habitat
        .instances
        .iter()
        .filter(|i| i.layer == HabitatLayer::CanopyTree)
        .cloned()
        .collect();
    assert_eq!(baseline_trees, run_b_trees);
    assert!(
        run_b.habitat.instances.iter().all(|i| i.layer != HabitatLayer::Shrub),
        "disabled shrub channel must emit 0 shrubs"
    );

    // Case C: tree_density = 0.0 -> STRICTLY 0 canopy trees (fixes v0.4 bug where tree_chance = 0 still spawned trees!),
    // while Shrubs and Minerals stay bit-for-bit identical!
    let mut cfg_zero_trees = HabitatSamplerConfig::default();
    cfg_zero_trees.tree_density = 0.0;
    let run_zero =
        sample_habitat_and_minerals(0, 0, 32.0, &query, &macro_field, &plan, seed, &cfg_zero_trees);
    let zero_trees = run_zero
        .habitat
        .instances
        .iter()
        .filter(|i| i.layer == HabitatLayer::CanopyTree)
        .count();
    assert_eq!(zero_trees, 0, "tree_density = 0.0 MUST produce strictly 0 canopy trees");

    let run_zero_shrubs: Vec<HabitatInstance> = run_zero
        .habitat
        .instances
        .iter()
        .filter(|i| i.layer == HabitatLayer::Shrub)
        .cloned()
        .collect();
    assert_eq!(baseline_shrubs, run_zero_shrubs);
    assert_eq!(baseline.minerals, run_zero.minerals);

    // Case D: Zone with `exclude_trees = true` or `canopy_target_01 = 0.0` also produces strictly 0 trees!
    let mut no_tree_plan = plan.clone();
    no_tree_plan.habitat_zones[0].exclude_trees = true;
    let tile_excluded = sample_habitat(0, 0, 32.0, &query, &macro_field, &no_tree_plan, seed);
    assert_eq!(
        tile_excluded
            .instances
            .iter()
            .filter(|i| i.layer == HabitatLayer::CanopyTree)
            .count(),
        0,
        "exclude_trees = true must yield 0 canopy trees"
    );

    let mut zero_target_plan = plan.clone();
    zero_target_plan.habitat_zones[0].canopy_target_01 = 0.0;
    let tile_zero_target = sample_habitat_with_config(
        0,
        0,
        32.0,
        &query,
        &macro_field,
        &zero_target_plan,
        seed,
        &HabitatSamplerConfig::default(),
    );
    assert_eq!(
        tile_zero_target
            .instances
            .iter()
            .filter(|i| i.layer == HabitatLayer::CanopyTree)
            .count(),
        0,
        "canopy_target_01 = 0.0 must yield 0 canopy trees"
    );
}

// ---------------------------------------------------------------------------
// 4. Zero Protected Volume, Street, Parcel, and Masonry Intrusion
// ---------------------------------------------------------------------------

#[test]
fn zero_protected_volume_street_and_parcel_intrusions() {
    let mut plan = make_base_test_plan(
        [-64.0, -64.0, 64.0, 64.0],
        vec![HabitatZoneSpec {
            id: "city_edge_forest".to_string(),
            polygon_xz: rect_poly(-64.0, -64.0, 64.0, 64.0),
            biome: "pine_highland".to_string(),
            canopy_target_01: 0.75,
            density_scale: 1.0,
            exclude_trees: false,
            ..Default::default()
        }],
    );

    plan.protected_volumes = vec![
        ProtectedVolume {
            id: "pv_flume_aabb".to_string(),
            kind: "hydro_flume".to_string(),
            geometry: ProtectedGeometry::aabb(4.0, 4.0, 14.0, 20.0),
            min_y: 20.0,
            max_y: 45.0,
            clearance_m: 1.0,
            locked: true,
        },
        ProtectedVolume {
            id: "pv_spawn_capsule".to_string(),
            kind: "spawn_corridor".to_string(),
            geometry: ProtectedGeometry::capsule([-18.0, 6.0], [-6.0, 18.0], 2.5),
            min_y: 20.0,
            max_y: 42.0,
            clearance_m: 0.75,
            locked: true,
        },
        ProtectedVolume {
            id: "pv_shrine_cyl".to_string(),
            kind: "shrine".to_string(),
            geometry: ProtectedGeometry::cylinder(-16.0, -16.0, 4.5),
            min_y: 22.0,
            max_y: 45.0,
            clearance_m: 0.5,
            locked: true,
        },
    ];

    plan.parcels = vec![
        ParcelSpec {
            id: "parcel_house_a".to_string(),
            polygon_xz: rect_poly(16.0, -24.0, 28.0, -10.0),
            tier: 2,
            height_range_m: [26.0, 34.0],
            frontage_edge: 0,
            foundation_rule: FoundationRuleSpec::default(),
            locked_elevation_m: None,
            setback_m: 0.75,
            min_side_gap_m: 1.25,
            block_id: Some("block_a".to_string()),
        },
    ];

    plan.road_graph = RoadGraphPlan {
        nodes: vec![
            RoadGraphNodeSpec {
                id: "road_south".to_string(),
                position_xyz: [-28.0, 25.0, 24.0],
                tier: 1,
                layer: 0,
                locked: true,
            },
            RoadGraphNodeSpec {
                id: "road_north".to_string(),
                position_xyz: [26.0, 32.0, -28.0],
                tier: 2,
                layer: 0,
                locked: true,
            },
        ],
        edges: vec![RoadGraphEdgeSpec {
            id: "climb_street_main".to_string(),
            from: "road_south".to_string(),
            to: "road_north".to_string(),
            kind: StreetKind::StairStreet,
            width_m: 6.0,
            max_grade: 0.35,
            modes: vec!["pedestrian".to_string()],
            control_points: vec![[0.0, 28.5, 0.0]],
            layer: 0,
        }],
    };
    plan.validate().expect("exclusion test plan valid");

    let macro_field = GentleForestHillsideMacro::default();
    let query =
        MacroBackedSurfaceQuery::new(macro_field).with_protected(plan.protected_volumes.clone());

    let mut total_instances = 0_usize;
    for tz in -1..=0 {
        for tx in -1..=0 {
            let tile = sample_habitat(tx, tz, 32.0, &query, &macro_field, &plan, 123456);
            total_instances += tile.instances.len();

            for inst in &tile.instances {
                let x = inst.position_q[0].to_meters();
                let y = inst.position_q[1].to_meters();
                let z = inst.position_q[2].to_meters();
                let top_y = y + instance_height_m(inst.layer, &inst.entry_id, inst.scale);

                // 1. ZERO protected volume intrusion (checked at root, midpoint, and crown top).
                assert!(!query.is_protected(x, y, z));
                assert!(!query.is_protected(x, top_y, z));
                for pv in &plan.protected_volumes {
                    assert!(
                        !pv.contains_point(x, y, z) && !pv.contains_point(x, top_y, z),
                        "instance {:?} {} at ({x:.2},{y:.2},{z:.2}) intruded protected volume {}",
                        inst.layer,
                        inst.instance_id,
                        pv.id
                    );
                }

                // 2. ZERO parcel intrusion.
                for parcel in &plan.parcels {
                    assert!(
                        !point_in_polygon_xz(x, z, &parcel.polygon_xz),
                        "instance {:?} {} at ({x:.2},{z:.2}) intruded parcel {}",
                        inst.layer,
                        inst.instance_id,
                        parcel.id
                    );
                    if inst.layer == HabitatLayer::CanopyTree {
                        assert!(
                            point_to_polygon_distance_xz(x, z, &parcel.polygon_xz) >= 0.99,
                            "tree {} too close to parcel {}",
                            inst.instance_id,
                            parcel.id
                        );
                    }
                }

                // 3. ZERO street footprint intrusion (6m wide road -> >= 3.0m half width).
                let d_seg0 = point_to_segment_distance_2d([x, z], [-28.0, 24.0], [0.0, 0.0]);
                let d_seg1 = point_to_segment_distance_2d([x, z], [0.0, 0.0], [26.0, -28.0]);
                assert!(
                    d_seg0 >= 3.0 && d_seg1 >= 3.0,
                    "instance {:?} {} at ({x:.2},{z:.2}) intruded street footprint (d0={d_seg0:.2}, d1={d_seg1:.2})",
                    inst.layer,
                    inst.instance_id
                );
            }

            // Mineral channel must also have zero protected/parcel/street intrusions.
            let minerals = sample_mineral_outcrops(tx, tz, 32.0, &query, &macro_field, &plan, 123456, 2.0);
            for ore in &minerals {
                let x = ore.position_q[0].to_meters();
                let y = ore.position_q[1].to_meters();
                let z = ore.position_q[2].to_meters();
                for pv in &plan.protected_volumes {
                    assert!(!pv.contains_point(x, y, z));
                }
                for parcel in &plan.parcels {
                    assert!(!point_in_polygon_xz(x, z, &parcel.polygon_xz));
                }
            }
        }
    }
    assert!(total_instances > 1000, "non-excluded hillside should remain richly populated");
}

// ---------------------------------------------------------------------------
// 5. Sightline View Corridor (`H_clear(s)`) Height Cap Verification
// ---------------------------------------------------------------------------

#[test]
fn sightline_corridor_blocks_tall_trees_while_allowing_low_shrubs_and_grass() {
    // Camera at (0, 31.62, 0) looking straight north (-Z) toward Citadel peak at (0, 120.0, -500.0)
    // with clearance epsilon = 2.0 m and half angle = 15 deg.
    // On a flat plateau at y = 28.0 m:
    // At s = 20 m (z = -20): H_clear(20) = 31.62 + (20/500)*(88.38) - 2.0 = 33.155 m.
    // Ground is 28.0 m -> allowed height above ground is only ~5.15 m!
    // So tall CanopyTrees (~10m tall -> top ~38m > 33.15m) MUST be blocked inside the cone,
    // while Shrubs (~1.4m -> top ~29.3m <= 33.15m) and GrassClumps (~0.5m) MUST still be allowed!
    let corridor = ViewCorridorSpec {
        id: "H3_test_citadel_axis".to_string(),
        camera: [0.0, 31.62, 0.0],
        target_id: "L18_twin_bell_spires".to_string(),
        target_peak_xyz: Some([0.0, 120.0, -500.0]),
        half_angle_deg: 15.0,
        clearance_m: 2.0,
    };

    let mut plan = make_base_test_plan(
        [-64.0, -96.0, 64.0, 32.0],
        vec![HabitatZoneSpec {
            id: "sightline_forest".to_string(),
            polygon_xz: rect_poly(-64.0, -96.0, 64.0, 16.0),
            biome: "pine_highland".to_string(),
            canopy_target_01: 0.78,
            density_scale: 1.0,
            exclude_trees: false,
            ..Default::default()
        }],
    );
    plan.view_corridors.push(corridor.clone());
    plan.validate().expect("sightline plan valid");

    let flat_macro = GentleForestHillsideMacro {
        base_elevation_m: 28.0,
        slope_z: 0.0,
        ..Default::default()
    };
    let query = MacroBackedSurfaceQuery::new(flat_macro);

    let mut inside_corridor_trees = 0_usize;
    let mut inside_corridor_low_flora = 0_usize;
    let mut flanking_trees = 0_usize;

    for tz in -2..0 {
        for tx in -1..1 {
            let tile = sample_habitat(tx, tz, 32.0, &query, &flat_macro, &plan, 555_001);
            for inst in &tile.instances {
                let x = inst.position_q[0].to_meters();
                let y = inst.position_q[1].to_meters();
                let z = inst.position_q[2].to_meters();
                let top_y = y + instance_height_m(inst.layer, &inst.entry_id, inst.scale);

                // Every instance inside the corridor cone MUST strictly respect H_clear(s)!
                let pad = if inst.layer == HabitatLayer::CanopyTree {
                    crown_radius_m(&inst.entry_id, inst.scale)
                } else {
                    0.15
                };
                if let Some(h_clear) = view_corridor_h_clear(&corridor, x, z, pad) {
                    assert!(
                        top_y <= h_clear + 1e-6,
                        "view corridor violation: {:?} {} top_y={top_y:.3} > H_clear={h_clear:.3} at ({x:.2}, {z:.2})",
                        inst.layer,
                        inst.instance_id
                    );
                }

                // Specifically inspect the near sightline core (`z in [-36, -6], |x| < 3.0`):
                // At z = -36: H_clear = 31.62 + (36/500)*88.38 - 2.0 = 35.98 m (< 28 + 8.6m shortest tree).
                if z <= -6.0 && z >= -36.0 && x.abs() <= 3.0 {
                    match inst.layer {
                        HabitatLayer::CanopyTree => inside_corridor_trees += 1,
                        HabitatLayer::Shrub
                        | HabitatLayer::GrassClump
                        | HabitatLayer::Wildflower => inside_corridor_low_flora += 1,
                        _ => {}
                    }
                } else if inst.layer == HabitatLayer::CanopyTree && x.abs() >= 18.0 {
                    flanking_trees += 1;
                }
            }
        }
    }

    assert_eq!(
        inside_corridor_trees, 0,
        "tall canopy trees must NOT poke through the near Citadel sightline corridor"
    );
    assert!(
        inside_corridor_low_flora >= 50,
        "shorter shrubs/grass/wildflowers below H_clear(s) MUST remain allowed inside the sightline corridor (got {inside_corridor_low_flora})"
    );
    assert!(
        flanking_trees >= 25,
        "forest flanks outside the central sightline cone must still grow full canopy framing trees (got {flanking_trees})"
    );
}

// ---------------------------------------------------------------------------
// 6. Zero Floating Roots on Steep Slopes & Multi-Layer Arch/Bridge Fixture
// ---------------------------------------------------------------------------

#[test]
fn zero_floating_roots_on_hillsides_and_multilayer_fixture() {
    // Part A: Continuous steep undulating hillside (`HillsideMacroFieldFixture`).
    let pilot_plan = sample_hydromill_pilot_site_plan();
    let hillside_macro = HillsideMacroFieldFixture::default();
    let hillside_query = MacroBackedSurfaceQuery::new(hillside_macro)
        .with_protected(pilot_plan.protected_volumes.clone());

    let mut checked_hillside = 0_usize;
    for tz in -15..-12 {
        for tx in -15..-12 {
            let tile = sample_habitat(tx, tz, 32.0, &hillside_query, &hillside_macro, &pilot_plan, 9001);
            for inst in &tile.instances {
                let x = inst.position_q[0].to_meters();
                let y = inst.position_q[1].to_meters();
                let z = inst.position_q[2].to_meters();
                let support = hillside_query
                    .highest_walkable(x, z)
                    .expect("authoritative support at placed (x,z)");
                let delta = support.y_m() - y;
                assert!(
                    delta >= 0.079 && delta <= 0.201,
                    "root embedment out of [0.08, 0.20]m: inst {:?} y={y:.4}, support={:.4}, embed={delta:.4}",
                    inst.layer,
                    support.y_m()
                );
                assert!(
                    (y - support.y_m()).abs() <= 0.25,
                    "floating root violation: |inst.y - support.y| = {:.4}m > 0.25m",
                    (y - support.y_m()).abs()
                );
                checked_hillside += 1;
            }
        }
    }
    assert!(checked_hillside >= 500, "expected >= 500 grounded instances on hillside");

    // Part B: Discrete multi-span `MultiLayerTestFixture` (`SparseColumnWorld` with rock arch,
    // stone bridge, 3-layer basement stack, non-walkable cap, and protected hydro flume).
    let fixture = MultiLayerTestFixture::build();
    // Raise base natural terrain in a positive-elevation test patch above sea level (`y = 4.0 m`)
    // while keeping the bridge (`[7.0, 8.25)`), arch (`floor 2.0, roof [6.0, 8.5)`), and protected flume!
    let rev = fixture.site_plan.make_revision(0, 1);
    let mut world = SparseColumnWorld::new(1.0, 32, rev).expect("valid sparse world");
    let natural_span = SolidSpan::from_meters(
        -2.0,
        6.0,
        ReliefMaterialId::FOREST_DUFF,
        OWNER_NATURAL_TERRAIN,
        SpanFlags::WALKABLE | SpanFlags::NATURAL_TERRAIN,
    )
    .expect("natural span");
    for cz in -16..16 {
        for cx in -16..16 {
            let mut col = ColumnSpans::single(natural_span).expect("col");
            // Keep bridge deck across x in -2..=5, z in 2..=5 -> habitat MUST NOT spawn on bridge masonry!
            if (-2..=5).contains(&cx) && (2..=5).contains(&cz) {
                let bridge = SolidSpan::from_meters(
                    11.0,
                    12.25,
                    ReliefMaterialId::BRIDGE_MASONRY,
                    3,
                    SpanFlags::WALKABLE | SpanFlags::BRIDGE_DECK | SpanFlags::LOAD_BEARING,
                )
                .expect("bridge");
                col.insert_overwrite(bridge).expect("insert bridge");
            }
            // Keep protected flume in x in -10..=-7, z in 4..=9 -> ZERO spawns allowed!
            if (-10..=-7).contains(&cx) && (4..=9).contains(&cz) {
                let flume = SolidSpan::from_meters(
                    -2.0,
                    6.0,
                    ReliefMaterialId::WATER_CHANNEL_STONE,
                    5,
                    SpanFlags::WALKABLE | SpanFlags::PROTECTED | SpanFlags::WATER_CHANNEL,
                )
                .expect("flume");
                col = ColumnSpans::single(flume).expect("flume col");
            }
            world.set_column_at_cell(cx, cz, col).expect("set cell");
        }
    }
    world
        .add_protected_volume(ProtectedVolume {
            id: "test_flume_vol".to_string(),
            kind: "hydro_flume".to_string(),
            geometry: ProtectedGeometry::aabb(-10.0, 4.0, -6.0, 10.0),
            min_y: 5.0,
            max_y: 12.0,
            clearance_m: 0.5,
            locked: true,
        })
        .expect("add protected");

    let local_plan = make_base_test_plan(
        [-32.0, -32.0, 32.0, 32.0],
        vec![HabitatZoneSpec {
            id: "multilayer_forest".to_string(),
            polygon_xz: rect_poly(-16.0, -16.0, 16.0, 16.0),
            biome: "whispering_forest".to_string(),
            canopy_target_01: 0.70,
            density_scale: 1.0,
            exclude_trees: false,
            ..Default::default()
        }],
    );
    let local_macro = GentleForestHillsideMacro {
        base_elevation_m: 6.0,
        slope_z: 0.0,
        ..Default::default()
    };

    let mut checked_sparse = 0_usize;
    for tz in -1..=0 {
        for tx in -1..=0 {
            let tile = sample_habitat(tx, tz, 32.0, &world, &local_macro, &local_plan, 4242);
            for inst in &tile.instances {
                let x = inst.position_q[0].to_meters();
                let y = inst.position_q[1].to_meters();
                let z = inst.position_q[2].to_meters();
                let hit = world
                    .highest_walkable(x, z)
                    .expect("sparse column walkable support");
                assert!(!hit.is_bridge_deck(), "habitat must never spawn on bridge masonry deck");
                assert!(!hit.is_protected(), "habitat must never spawn on protected flume");
                assert!(!world.is_protected(x, y, z));
                assert!(
                    (y - hit.y_m()).abs() <= 0.25 && y < hit.y_m(),
                    "sparse world root grounding mismatch: inst y={y:.4}, support={:.4}",
                    hit.y_m()
                );
                assert_ne!(inst.span_id, 0);
                checked_sparse += 1;
            }
        }
    }
    assert!(checked_sparse >= 100, "expected >= 100 grounded instances in SparseColumnWorld");
    // Ensure original MultiLayerTestFixture remains untouched and valid.
    fixture.mesher_tile.validate().expect("fixture mesher tile valid");
}

// ---------------------------------------------------------------------------
// 7. Strict Slope, Lithology (Cliff / Scree) & Riparian Fern Filtering
// ---------------------------------------------------------------------------

#[test]
fn strict_slope_lithology_and_riparian_filtering() {
    let zone = HabitatZoneSpec {
        id: "filter_test_zone".to_string(),
        polygon_xz: rect_poly(0.0, 0.0, 64.0, 64.0),
        biome: "pine_highland".to_string(),
        canopy_target_01: 0.75,
        density_scale: 1.0,
        exclude_trees: false,
        ..Default::default()
    };
    let plan = make_base_test_plan([-32.0, -32.0, 96.0, 96.0], vec![zone]);

    // A. Sheer bare cliff (> 45 deg, NaturalCliff, cliff_mask = 0.85) -> ZERO trees or saplings!
    let cliff_macro = GentleForestHillsideMacro {
        base_elevation_m: 60.0,
        slope_z: 1.15, // atan(1.15) ≈ 49.0 deg > 38 deg!
        wetness: 0.15,
        lithology: LithologyId::CoastalCliff,
        cliff_mask: 0.85,
        boundary_mode: BoundaryMode::NaturalCliff,
    };
    let cliff_query = MacroBackedSurfaceQuery::new(cliff_macro);
    let cliff_tile = sample_habitat(0, 0, 32.0, &cliff_query, &cliff_macro, &plan, 303);
    for inst in &cliff_tile.instances {
        assert_ne!(
            inst.layer,
            HabitatLayer::CanopyTree,
            "NO canopy tree may spawn on > {CANOPY_MAX_SLOPE_DEG} deg bare cliff"
        );
        assert_ne!(
            inst.layer,
            HabitatLayer::Sapling,
            "NO sapling may spawn on > {CANOPY_MAX_SLOPE_DEG} deg bare cliff"
        );
    }

    // B. Scree talus slope (LithologyId::Scree, ~30 deg) -> ZERO canopy trees, YES alpine shrubs & boulders!
    let scree_macro = GentleForestHillsideMacro {
        base_elevation_m: 45.0,
        slope_z: 0.56, // ~29.2 deg
        wetness: 0.20,
        lithology: LithologyId::Scree,
        cliff_mask: 0.45,
        boundary_mode: BoundaryMode::WalkableBank,
    };
    let scree_query = MacroBackedSurfaceQuery::new(scree_macro);
    let mut scree_trees = 0_usize;
    let mut scree_shrubs = 0_usize;
    let mut scree_boulders = 0_usize;
    for tz in 0..2 {
        for tx in 0..2 {
            let t = sample_habitat(tx, tz, 32.0, &scree_query, &scree_macro, &plan, 404);
            for inst in &t.instances {
                match inst.layer {
                    HabitatLayer::CanopyTree => scree_trees += 1,
                    HabitatLayer::Shrub => scree_shrubs += 1,
                    HabitatLayer::Boulder => scree_boulders += 1,
                    _ => {}
                }
            }
        }
    }
    assert_eq!(scree_trees, 0, "scree talus must not grow tall canopy trees");
    assert!(scree_shrubs >= 10, "alpine shrubs should cling to scree slopes (got {scree_shrubs})");
    assert!(scree_boulders >= 15, "cliff-toe boulders should populate scree slopes (got {scree_boulders})");

    // C. Moist stream bank (wetness = 0.85, Alluvium) -> moisture-loving ferns and reeds!
    let riparian_macro = GentleForestHillsideMacro {
        base_elevation_m: 14.0,
        slope_z: 0.12,
        wetness: 0.85,
        lithology: LithologyId::Alluvium,
        cliff_mask: 0.0,
        boundary_mode: BoundaryMode::WalkableBank,
    };
    let riparian_query = MacroBackedSurfaceQuery::new(riparian_macro);
    let riparian_tile = sample_habitat(0, 0, 32.0, &riparian_query, &riparian_macro, &plan, 505);
    let moisture_ferns = riparian_tile
        .instances
        .iter()
        .filter(|i| {
            i.entry_id == "c10_bir_broadleaf_wood_fern_clump"
                || i.entry_id == "c5_flr_streamside_cattail_reed_bed"
        })
        .count();
    assert!(
        moisture_ferns >= 100,
        "stream banks must spawn moisture-loving ferns/reeds (got {moisture_ferns})"
    );
}

// ---------------------------------------------------------------------------
// 8. v0.4 -> v0.5 MicroLandscapeEngine Bridge & Legacy Compatibility
// ---------------------------------------------------------------------------

#[test]
fn micro_landscape_v05_bridge_respects_diorama_clearings_and_preserves_v04() {
    let masks = vec![CapitalMaskRect::new(
        "test_cap",
        -100.0,
        100.0,
        -100.0,
        100.0,
        12.0,
    )];
    let mut engine = MicroLandscapeEngine::new();
    let dioramas = engine.generate_region(20261221, 0.0, -640.0, 900.0, masks.clone());
    assert!(dioramas.len() >= 8);

    // Pick the first placed diorama and sample a v0.5 habitat tile centered on it via the bridge!
    let target = dioramas[0].clone();
    let dx0 = f64::from(target.world_pos[0]);
    let dz0 = f64::from(target.world_pos[2]);
    let clear_r = f64::from(target.terrain_stamp.inner_radius_m + 2.5);
    let tx = (dx0 / 32.0).floor() as i32;
    let tz = (dz0 / 32.0).floor() as i32;

    let plan = make_base_test_plan(
        [dx0 - 128.0, dz0 - 128.0, dx0 + 128.0, dz0 + 128.0],
        vec![HabitatZoneSpec {
            id: "around_diorama_forest".to_string(),
            polygon_xz: rect_poly(dx0 - 64.0, dz0 - 64.0, dx0 + 64.0, dz0 + 64.0),
            biome: "whispering_forest".to_string(),
            canopy_target_01: 0.72,
            density_scale: 1.0,
            exclude_trees: false,
            ..Default::default()
        }],
    );
    let macro_field = GentleForestHillsideMacro {
        base_elevation_m: f64::from(target.world_pos[1]),
        slope_z: 0.0,
        ..Default::default()
    };
    let query = MacroBackedSurfaceQuery::new(macro_field);

    let tile = engine.sample_v05_habitat_tile(tx, tz, 32.0, &query, &macro_field, &plan, 20261221);
    for inst in &tile.instances {
        let ix = inst.position_q[0].to_meters();
        let iz = inst.position_q[2].to_meters();
        let dist = ((ix - dx0).powi(2) + (iz - dz0).powi(2)).sqrt();
        assert!(
            dist >= clear_r,
            "v0.5 habitat bridge placed {:?} {} inside diorama '{}' inner clearing (dist={dist:.2}m < {clear_r:.2}m)",
            inst.layer,
            inst.instance_id,
            target.id
        );
    }

    // Legacy v0.4 biome scatter path remains 100% functional.
    let legacy_scatter = engine.generate_biome_scatter(20261221, 0.0, -640.0, 900.0, &masks, 48);
    assert!(legacy_scatter.len() >= 16);
}
