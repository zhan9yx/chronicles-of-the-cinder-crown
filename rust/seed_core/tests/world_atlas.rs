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
    assert_eq!(a.sites.iter().filter(|s| s.kind == "town").count(), 6);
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
fn every_remote_site_has_seed_independent_ground_in_all_three_samplers() {
    for seed in [42, 20261221] {
        let field = OrographyField::new(seed, sample_hydromill_pilot_site_plan());
        for site in atlas().sites.iter().skip(1) {
            for (dx, dz) in [(0., 0.), (-82., 0.), (0., 85.)] {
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
                assert_eq!(ridge.slope_gradient, 0.0);
                assert_eq!(ridge.forest_canopy_coverage, 0.0);
            }
        }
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
            for step in 0..=24 {
                let t = step as f64 / 24.;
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
            }
        }
    }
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
