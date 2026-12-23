use seed_core::relief::fixtures::sample_hydromill_pilot_site_plan;
use seed_core::relief::orography::{sample_ridge_system, OrographyField};
use seed_core::world_gen::atlas::{atlas, influence, sample, ATLAS_JSON};
use seed_core::world_gen::{
    evaluate_multi_noise_terrain, sample_graded_chunk_grid, CapitalGradingField, MultiBiomeId,
};
use std::collections::BTreeSet;

#[test]
fn chart_references_unique_named_sites_and_connected_routes() {
    let chart: serde_json::Value = serde_json::from_str(ATLAS_JSON).unwrap();
    assert_eq!(chart["coordinate_space"], "godot_world_m");
    let mut ids = BTreeSet::new();
    for layer in ["sites", "roads", "rivers", "belts"] {
        for feature in chart[layer].as_array().unwrap() {
            assert!(ids.insert(feature["id"].as_str().unwrap()));
            assert!(!feature["name"].as_str().unwrap().is_empty());
        }
    }
    let a = atlas();
    assert_eq!(a.sites.iter().filter(|s| s.kind == "capital").count(), 5);
    assert_eq!(a.sites.iter().filter(|s| s.kind == "town").count(), 9);
    for (id, x, z, elevation) in [
        ("pilot_port_hydro_megacity", 0.0, -520.0, 34.0),
        ("capital_morningstar_dawncrest", 4020.0, 880.0, 18.0),
        ("capital_emeraldbough_whitebirch", 4360.0, -2020.0, 52.0),
        ("capital_copperanvil_ironvein", -4370.0, -1790.0, 128.0),
        ("capital_ironthorn_frostgate", -950.0, -5440.0, 208.0),
        ("town_caravan_crossing", -1660.0, -590.0, 32.0),
        ("town_silver_claim", -3030.0, -1060.0, 76.0),
        ("town_steppe", -3200.0, -2600.0, 112.0),
        ("town_observatory", -2670.0, -4090.0, 178.0),
        ("town_mistfen", 1580.0, -515.0, 14.0),
        ("town_oak_ring", 2960.0, -1360.0, 36.0),
    ] {
        let site = a.sites.iter().find(|s| s.id == id).unwrap();
        assert_eq!([site.x, site.z, site.elevation_m], [x, z, elevation]);
    }
    for route in a.roads.iter().chain(&a.rivers) {
        assert!(route.width_m > 0.0 && route.points.len() >= 2);
        assert_eq!(route.elevations_m.len(), route.points.len());
        assert!(matches!(route.axis, 'x' | 'z'));
        let axis = usize::from(route.axis == 'z');
        let direction = (route.points[1][axis] - route.points[0][axis]).signum();
        assert!(route
            .points
            .windows(2)
            .all(|p| (p[1][axis] - p[0][axis]) * direction > 0.0));
    }
    let mut connected = vec![[a.sites[0].x, a.sites[0].z]];
    for _ in 0..a.roads.len() {
        for road in &a.roads {
            if road.points.iter().any(|p| connected.contains(p)) {
                connected.extend_from_slice(&road.points);
            }
        }
    }
    assert!(a.sites.iter().all(|s| connected.contains(&[s.x, s.z])));
}

#[test]
fn new_outer_regions_are_connected_and_playable_terrain() {
    let a = atlas();
    let [min_x, min_z, max_x, max_z] = a.bounds;
    assert!((max_x - min_x) * (max_z - min_z) > 3.0 * 10_800.0 * 8_100.0);
    for (x, z, belt_id, biome) in [
        (
            -8200.0,
            -3800.0,
            "copper_uplands",
            MultiBiomeId::TerracottaCanyon,
        ),
        (
            -1710.0,
            -9690.0,
            "white_horn_range",
            MultiBiomeId::AlpineSnowpeak,
        ),
        (
            9530.0,
            -3590.0,
            "eastmere_woods",
            MultiBiomeId::WhisperingForest,
        ),
    ] {
        let (f, s, _) = sample(42, x, z);
        assert_eq!(f.belt_id, belt_id);
        assert_eq!(s.primary_biome, biome);
        assert!(s.height_m > 10.0);
        assert_eq!(s, sample(42, x, z).1);
    }
    for p in a
        .roads
        .iter()
        .chain(&a.rivers)
        .flat_map(|route| &route.points)
        .chain(a.belts.iter().flat_map(|belt| &belt.points))
    {
        assert!(p[0] >= min_x && p[0] <= max_x && p[1] >= min_z && p[1] <= max_z);
    }
}

#[test]
fn capital_and_hydromill_remain_outside_the_external_cut_and_fill() {
    for (x, z) in [
        (-324.0, -468.0),
        (-740.0, -620.0),
        (0.0, -520.0),
        (900.0, -1400.0),
        (-290.0, -2960.0),
    ] {
        let f = influence(x, z);
        assert_eq!(f.height(123.0), 123.0);
        assert_eq!(f.wetness(0.25), 0.25);
        assert_eq!(f.scatter_scale, 1.0);
        assert_eq!(f.road_weight, 0.0);
    }
    assert_eq!(
        sample(1, 0.0, -520.0).0.site_id,
        "pilot_port_hydro_megacity"
    );
}

#[test]
fn watershed_does_not_cut_through_sites_or_override_saved_edits() {
    use seed_core::relief::columns::{build_columns, TerrainEditOp};
    use seed_core::relief::{BasinTile, SurfaceQuery};
    let plan = sample_hydromill_pilot_site_plan();
    let field = OrographyField::new(42, plan.clone());
    let town = atlas().sites.iter().find(|s| s.kind == "town").unwrap();
    let (tx, tz) = ((town.x / 8.).floor() as i32, (town.z / 8.).floor() as i32);
    let mut basin = BasinTile::new(tx.into(), tz.into(), 8, 8, 1.0).unwrap();
    basin.channel_depth_m.fill(3.0);
    let ground = |edits: &[TerrainEditOp]| {
        let tile = build_columns(
            tx,
            tz,
            1.0,
            8,
            1,
            &field,
            Some(&basin),
            None,
            None,
            edits,
            &plan,
            plan.make_revision(0, 1),
        );
        tile.highest_walkable(town.x + 0.5, town.z + 0.5)
            .unwrap()
            .y_m()
    };
    assert_eq!(ground(&[]), town.elevation_m);
    let change = TerrainEditOp::carve_aabb(
        1,
        [town.x, town.elevation_m - 2., town.z],
        [town.x + 1., town.elevation_m + 1., town.z + 1.],
    );
    assert_eq!(ground(&[change]), town.elevation_m - 2.);
}

#[test]
fn historic_site_centers_and_surveyed_pads_agree_in_all_three_samplers() {
    for seed in [42, 20261221] {
        let field = OrographyField::new(seed, sample_hydromill_pilot_site_plan());
        for site in atlas().sites.iter().skip(1) {
            for (dx, dz) in [(0., 0.), (-82., 0.), (0., 85.)] {
                if site.has_rolling_terrain() && (dx != 0.0 || dz != 0.0) {
                    continue;
                }
                let (x, z) = (site.x + dx, site.z + dz);
                let (f, s, _) = sample(seed, x, z);
                assert_eq!(f.site_id, site.id);
                assert_eq!(s.primary_biome, site.biome_id);
                assert_eq!(s.height_m as f64, site.elevation_m);
                assert_eq!(s.river_factor, 0.0);
                assert_eq!(f.scatter_scale, 0.0);
                assert_eq!(field.sample_elevation_only(x, z), site.elevation_m);
                let ridge = sample_ridge_system(x, z, seed);
                assert_eq!(ridge.elevation_m, site.elevation_m);
                if !site.has_rolling_terrain() {
                    assert_eq!(ridge.slope_gradient, 0.0);
                }
                assert_eq!(ridge.forest_canopy_coverage, 0.0);
            }
        }
    }
}

#[test]
fn caravan_has_rolling_terrain_and_room_for_vegetation_inside_its_boundary() {
    let town = atlas()
        .sites
        .iter()
        .find(|s| s.id == "town_caravan_crossing")
        .unwrap();
    let field = OrographyField::new(42, sample_hydromill_pilot_site_plan());
    let mut low = f64::INFINITY;
    let mut high = f64::NEG_INFINITY;
    let mut habitable = 0;
    for dx in (-100..=100).step_by(5) {
        for dz in (-100..=100).step_by(5) {
            if dx * dx + dz * dz >= 100 * 100 {
                continue;
            }
            let (x, z) = (town.x + f64::from(dx), town.z + f64::from(dz));
            let (f, s, _) = sample(42, x, z);
            let elevation = field.sample_elevation_only(x, z);
            assert!((elevation - f64::from(s.height_m)).abs() < 0.000_01);
            assert!((elevation - sample_ridge_system(x, z, 42).elevation_m).abs() < 0.000_01);
            assert_eq!(f.site_id, town.id);
            low = low.min(elevation);
            high = high.max(elevation);
            habitable += usize::from(f.scatter_scale > 0.5);
        }
    }
    assert!(
        high - low > 8.0,
        "the town interior is flat: {low} to {high}"
    );
    assert!(
        habitable > 600,
        "only {habitable} positions permit vegetation"
    );
    // A previous surface save at this plot was on the 32 m sheet; the
    // compatibility path must seat it on the new terrain at the same X/Z.
    assert!(field.sample_elevation_only(-1740.0, -635.0) > 38.0);
    for [u, v] in [
        [0.0, -14.0],
        [0.0, 14.0],
        [-21.0, -16.0],
        [21.0, 16.0],
        [22.0, -16.0],
        [-22.0, 17.0],
        [-43.0, -15.0],
        [44.0, 19.0],
        [0.0, 53.0],
    ] {
        let length = 450.0_f64.hypot(64.0);
        let (x, z) = (
            town.x + (-450.0 * u - 64.0 * v) / length,
            town.z + (64.0 * u - 450.0 * v) / length,
        );
        let (f, s, _) = sample(42, x, z);
        assert_eq!(f.scatter_scale, 0.0);
        assert_eq!(f64::from(s.height_m), town.elevation_m);
    }
}

#[test]
fn rivers_descend_to_sea_and_roads_stay_dry_outside_the_pilot() {
    let a = atlas();
    let field = OrographyField::new(42, sample_hydromill_pilot_site_plan());
    for river in &a.rivers {
        let mut last = f32::INFINITY;
        for pair in river.points.windows(2) {
            for t in [0.0, 0.25, 0.5, 0.75, 1.0] {
                let [x, z] = [0, 1].map(|i| pair[0][i] * (1.0 - t) + pair[1][i] * t);
                let (f, s, _) = sample(42, x, z);
                assert_eq!(f.river_id, river.id);
                assert!(f.road_id.is_empty() && f.site_id.is_empty());
                assert_eq!(s.river_factor, 1.0);
                assert!(s.water_surface_y_m <= last);
                assert!((s.water_surface_y_m - s.height_m - 3.5).abs() < 1e-4);
                assert!((field.sample_elevation_only(x, z) - f64::from(s.height_m)).abs() < 1e-4);
                assert!(
                    (sample_ridge_system(x, z, 71).elevation_m - f64::from(s.height_m)).abs()
                        < 1e-4
                );
                last = s.water_surface_y_m;
            }
        }
        assert_eq!(last, 0.0);
    }
    for road in &a.roads {
        for pair in road.points.windows(2) {
            let length = (pair[1][0] - pair[0][0]).hypot(pair[1][1] - pair[0][1]);
            let n = (length / 2.0).ceil() as u32;
            let mut previous: Option<f32> = None;
            for step in 0..=n {
                let t = f64::from(step) / f64::from(n);
                let [x, z] = [0, 1].map(|i| pair[0][i] * (1.0 - t) + pair[1][i] * t);
                if x.abs() < 1340.0 && z > -3820.0 {
                    continue;
                }
                let (f, s, _) = sample(1, x, z);
                assert!(!f.road_id.is_empty() && f.river_id.is_empty());
                assert_eq!(f.scatter_scale, 0.0);
                assert_eq!(s.river_factor, 0.0);
                assert!(s.height_m > s.water_surface_y_m);
                assert_eq!(s.height_m, sample(2, x, z).1.height_m);
                if let Some(height) = previous {
                    let grade = f64::from(s.height_m - height).abs() / (length / f64::from(n));
                    assert!(
                        grade < 0.20,
                        "{} has an unwalkable {grade:.3} grade at {x}, {z}",
                        road.id
                    );
                }
                previous = Some(s.height_m);
            }
        }
    }
}

#[test]
fn atlas_ecotones_mix_material_and_habitat_continuously() {
    fn weight_delta(a: [f32; 8], b: [f32; 8]) -> f32 {
        a.iter()
            .zip(b)
            .map(|(a, b)| (*a - b).abs())
            .fold(0.0, f32::max)
    }

    let (meadow, forest) = (
        MultiBiomeId::WildflowerMeadow,
        MultiBiomeId::WhisperingForest,
    );
    let x = 7160.0;
    let mut previous: Option<([f32; 8], f64, f64, bool)> = None;
    let mut mixed = 0;
    let mut endpoints = Vec::new();
    for quarter_m in -12400..=-4800 {
        let z = f64::from(quarter_m) * 0.25;
        let (f, s, _) = sample(42, x, z);
        let weights = s.biome_weights;
        let wetness = f.wetness(0.5);
        assert!((weights.iter().sum::<f32>() - 1.0).abs() < 1e-5);
        assert!(weights.iter().all(|w| w.is_finite() && *w >= 0.0));
        if weights[meadow.code() as usize] > 0.2 && weights[forest.code() as usize] > 0.2 {
            mixed += 1;
        }
        // The graded road crosses this transect. Its short verge is a distinct
        // feature from the gradual climate transition between the two belts.
        let on_road = f.road_weight > 0.0;
        if let Some((prior_weights, prior_wetness, prior_density, prior_on_road)) = previous {
            if weight_delta(weights, prior_weights) > 0.05 {
                // The legacy terrain occasionally changes steeply along a ravine.
                // Resample to distinguish that slope from a hard biome switch.
                let mut last = prior_weights;
                for probe in 1..=25 {
                    let next = sample(42, x, z - 0.25 + f64::from(probe) * 0.01)
                        .1
                        .biome_weights;
                    assert!(
                        weight_delta(last, next) < 0.02,
                        "biome weights jump at {x}, {z}"
                    );
                    last = next;
                }
            }
            if !on_road && !prior_on_road {
                assert!((wetness - prior_wetness).abs() < 0.05);
                assert!((f.scatter_scale - prior_density).abs() < 0.08);
            }
        }
        if z == -3100.0 || z == -1200.0 {
            endpoints.push(s.primary_biome);
        }
        previous = Some((weights, wetness, f.scatter_scale, on_road));
    }
    assert_eq!(endpoints, [forest, meadow]);
    // Both species remain viable across at least two 32 m terrain tiles.
    assert!(
        mixed >= 256,
        "sampled mixture covers only {} m",
        f64::from(mixed) * 0.25
    );
}

#[test]
fn belts_shape_ecology_while_seeded_wilderness_and_shared_tile_halos_are_repeatable() {
    for (x, z, id) in [
        (3980., -2390., MultiBiomeId::WhisperingForest),
        (-3760., -2850., MultiBiomeId::HighlandSteppe),
    ] {
        let (f, s, region) = sample(42, x, z);
        assert_eq!(s.primary_biome, id);
        assert_eq!(s, evaluate_multi_noise_terrain(42, x, z));
        assert!(!f.belt_id.is_empty());
        assert_eq!(f.scatter_scale > 1.0, id == MultiBiomeId::WhisperingForest);
        assert_ne!(s.height_m, sample(43, x, z).1.height_m);
        assert_ne!(region, sample(42, x + 64.0, z).2);
        assert_ne!(region, sample(43, x, z).2);
    }
    let grading = CapitalGradingField::from_pilot_defaults();
    for (cx, cz) in [(-82, -29), (-98, -6), (104, -47)] {
        let tile = |tx| sample_graded_chunk_grid(42, &grading, tx, cz, 16, 2.0, &[]);
        let right = tile(cx + 1);
        let left = tile(cx);
        assert_eq!(right, tile(cx + 1));
        let stride = left.padded_stride;
        for row in 1..=16 {
            for col in 0..2 {
                let i = row * stride + col;
                assert_eq!(left.padded_heights[i + 16], right.padded_heights[i]);
                assert_eq!(left.padded_biome_ids[i + 16], right.padded_biome_ids[i]);
                assert_eq!(
                    left.padded_road_weights[i + 16],
                    right.padded_road_weights[i]
                );
            }
        }
    }
}
