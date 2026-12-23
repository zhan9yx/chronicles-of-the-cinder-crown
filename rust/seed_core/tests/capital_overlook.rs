//! Observe the actual v7 capital solution, including the deck and the lane beneath it.
use seed_core::relief::{
    meters_to_q,
    parcels::urban_blocks::{
        V07_H3_BUILDING_AND_CITADEL_MIN_PCT, V07_H3_MIN_DEPTH_LAYERS, V07_H3_ROOF_AREA_MIN_PCT,
    },
    pipeline::{parse_relief_site_plan_json, ReliefWorldPipeline, SiteOptions},
    streets::{find_route, validate_street_graph, TravelMode},
    BearingProbe, CompositionSpec, SiteSurface, SurfaceLayer,
};

#[test]
fn freeport_addresses_survive_new_world_seeds() {
    let plan =
        parse_relief_site_plan_json(include_str!("../../../godot/data/capital_relief_v05.json"))
            .unwrap();
    let spec = CompositionSpec::from_json_str(include_str!(
        "../../../godot/data/capital_composition_v06.json"
    ))
    .unwrap();
    let mut survey: Option<Vec<_>> = None;
    for seed in [20261221, 17, 987654321] {
        let pipeline = ReliefWorldPipeline::new(seed, plan.clone()).unwrap();
        let site = pipeline
            .solve_site_v7(
                &spec,
                &SiteOptions {
                    strict_all_building_seats: true,
                    ..Default::default()
                },
            )
            .unwrap();
        assert_eq!(site.revision.seed, seed);
        assert_eq!(site.urban_blocks.world_seed, seed);
        assert_eq!(site.foundation_plans.len(), 308);
        assert!(site.summary.h3_visibility_all_gates_passed);
        let lots: Vec<_> = site
            .urban_blocks
            .buildings
            .iter()
            .map(|b| {
                let e = &b.envelope;
                (
                    e.placement_id.clone(),
                    e.entry_id.clone(),
                    e.footprint_xz.clone(),
                    e.floor_y_m,
                    b.yaw_deg,
                    e.entrance_xyz,
                )
            })
            .collect();
        if let Some(previous) = &survey {
            for (i, lot) in lots.iter().enumerate() {
                assert_eq!(lot, &previous[i], "different address at seed {seed}");
            }
        }
        survey = Some(lots);
    }
}

#[test]
fn guild_balcony_has_a_separate_lower_street_and_walkable_stair() {
    let plan =
        parse_relief_site_plan_json(include_str!("../../../godot/data/capital_relief_v05.json"))
            .unwrap();
    let spec = CompositionSpec::from_json_str(include_str!(
        "../../../godot/data/capital_composition_v06.json"
    ))
    .unwrap();
    let site = ReliefWorldPipeline::new(20261221, plan)
        .unwrap()
        .solve_site_v7(&spec, &SiteOptions::default())
        .unwrap();
    // SHA-256 of newline-delimited, sorted placement IDs in the original
    // 20261221 capital survey. A different 302-house layout must not pass.
    let mut addresses = seed_core::relief::Sha256::new();
    for building in &site.urban_blocks.buildings {
        let [w, _, d] = building.catalog_bounds_m;
        let (sin, cos) = building.yaw_deg.to_radians().sin_cos();
        let footprint = &building.envelope.footprint_xz;
        let dx = (footprint[0][0] - footprint[2][0]).abs();
        let dz = (footprint[0][1] - footprint[2][1]).abs();
        assert!(
            (dx - (cos.abs() * w + sin.abs() * d)).abs() < 0.05
                && (dz - (sin.abs() * w + cos.abs() * d)).abs() < 0.05,
            "catalog body extends outside its plot: {}",
            building.envelope.placement_id
        );
        if building.envelope.placement_id.starts_with("parade_") {
            continue;
        }
        addresses.update(building.envelope.placement_id.as_bytes());
        addresses.update(b"\n");
    }
    assert_eq!(site.urban_blocks.buildings.len(), 308);
    assert_eq!(
        seed_core::relief::digest_to_hex(&addresses.finalize()),
        "604b8447ae52315a9529076f15f16b8f9f0c7e2c4bb3896f023c4ba25d70a3c9"
    );
    let q = |m| meters_to_q(m).unwrap();
    let balcony = site
        .grading_plan
        .bearing_below(
            BearingProbe::new(
                q(-184.),
                q(-584.),
                q(60.12),
                q(3.),
                q(2.),
                SurfaceLayer::Bearing,
                0,
            )
            .with_expected_revision(site.combined_revision_u64()),
        )
        .unwrap();
    assert_eq!(balcony.y_q, q(58.));
    let spans = site
        .grading_plan
        .column_spans_at_xz_q(q(-190.), q(-581.), SurfaceLayer::Bearing)
        .unwrap();
    let deck = spans
        .as_slice()
        .iter()
        .find(|span| span.hi_q == q(58.))
        .unwrap();
    assert!(spans.as_slice().iter().any(|lane| lane.is_walkable()
        && lane.hi_q < deck.lo_q
        && deck.lo_q.0 - lane.hi_q.0 >= q(2.8).0));

    let graph = &site.climbing_streets;
    validate_street_graph(graph).unwrap();
    let edge = |id: &str| graph.edges.iter().find(|e| e.id == id).unwrap();
    let stair = edge("e_guild_overlook_steps");
    let balcony = edge("e_guild_overlook_walk");
    assert_eq!(stair.to_node, balcony.from_node);
    assert_eq!(
        stair.from_node,
        edge("e_sw06_guild_h3_to_crescent_west").from_node
    );
    assert!(
        find_route(
            graph,
            &stair.from_node,
            &balcony.to_node,
            TravelMode::Pedestrian
        )
        .unwrap()
        .uses_stairs
    );
    assert!(find_route(graph, &stair.from_node, &balcony.to_node, TravelMode::Cart).is_err());
    let west_lane = edge("st_guild_west_lane");
    assert_eq!(
        west_lane.from_node,
        edge("st_guild_south_boulevard").from_node
    );
    assert!(find_route(
        graph,
        &balcony.to_node,
        &west_lane.to_node,
        TravelMode::Pedestrian
    )
    .is_ok());
    for approach in &site.entrance_approaches {
        let path = edge(&format!("approach/{}", approach.placement_id));
        assert!(
            graph
                .edges
                .iter()
                .any(|e| e.id.starts_with(&approach.street_id)
                    && (e.from_node == path.to_node || e.to_node == path.to_node)),
            "orphan door {}",
            approach.placement_id
        );
    }
    assert_eq!(site.urban_blocks.metrics.building_overlap_count, 0);
    assert_eq!(site.urban_blocks.metrics.road_encroachment_count, 0);
    let m = &site.summary;
    assert!(
        m.h3_roof_area_pct >= V07_H3_ROOF_AREA_MIN_PCT,
        "{}",
        m.h3_roof_area_pct
    );
    assert!(
        m.h3_building_and_citadel_pct >= V07_H3_BUILDING_AND_CITADEL_MIN_PCT,
        "{}",
        m.h3_building_and_citadel_pct
    );
    assert!(m.h3_visible_roof_depth_layers >= V07_H3_MIN_DEPTH_LAYERS);
}
