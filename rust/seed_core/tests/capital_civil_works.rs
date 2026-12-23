//! Exercise the actual capital seed against the final graded columns, including the
//! underside of the guild overlook. A count of generated envelopes is not sufficient.
use seed_core::relief::{
    composition_spec::CompositionSpec,
    foundation::{solve_building_seat, BearingLimits},
    pipeline::{parse_relief_site_plan_json, ReliefWorldPipeline, SiteOptions},
    site_contract::{SiteError, SupportMode, SurfaceLayer},
    types::{digest_to_hex, meters_to_q, Sha256, SpanFlags, Q},
};
use std::collections::{BTreeMap, BTreeSet};

#[test]
fn capital_foundations_match_the_survey_and_reject_broken_geometry() {
    let plan =
        parse_relief_site_plan_json(include_str!("../../../godot/data/capital_relief_v05.json"))
            .unwrap();
    let spec = CompositionSpec::from_json_str(include_str!(
        "../../../godot/data/capital_composition_v06.json"
    ))
    .unwrap();
    let pipe = ReliefWorldPipeline::new(20261221, plan).unwrap();
    let opts = SiteOptions {
        strict_all_building_seats: true,
        ..Default::default()
    };
    let site = pipe.solve_site_v7(&spec, &opts).unwrap();
    let n = site.urban_blocks.buildings.len();
    let m = &site.urban_blocks.metrics;
    println!(
        "{} foundations for {} buildings, {} approaches, {} links, gap {}m, overlap {}, protected {}, sightline {}, failed segmentation {}",
        site.foundation_plans.len(), n, site.entrance_approaches.len(),
        site.bearing_graph.links.len(), site.summary.max_foundation_air_gap_m,
        m.building_overlap_count, m.protected_volume_encroachment_count, m.sightline_encroachment_count,
        site.foundation_plans.iter().filter(|p| !p.segmentation.is_properly_segmented).count()
    );
    assert_eq!(n, 308);
    assert!(
        site.summary.h3_visibility_all_gates_passed,
        "minimum street coverage {}",
        site.visibility_report.key_street_min_frontage_01
    );
    assert_eq!(m.sightline_encroachment_count, 0);
    assert_eq!(m.protected_volume_encroachment_count, 0);
    assert_eq!(m.unmatched_catalog_violations, 0);
    assert_eq!(m.non_uniform_scale_violations, 0);
    // Freeze addresses and asset bindings from a1cd4835, independently of terrain
    // height and the final door orientation. Count equality alone misses substitutions.
    let mut bindings = Sha256::new();
    let mut infill = 0;
    for b in &site.urban_blocks.buildings {
        let e = &b.envelope;
        if e.placement_id.starts_with("parade_") {
            infill += 1;
            assert_eq!(e.street_edge_id, "st_acropolis_crown_parade");
            continue;
        }
        bindings.update(format!("{} {}\n", e.placement_id, e.entry_id).as_bytes());
    }
    assert_eq!(infill, 6);
    assert_eq!(n - infill, 302);
    assert_eq!(
        digest_to_hex(&bindings.finalize()),
        "58218dbaf41f49363493b38e64b42b373074a2951282c4ffcb8d9e222d2512ca"
    );
    assert_eq!(site.foundation_plans.len(), n);
    assert_eq!(site.building_seats.len(), n);
    assert!(site.rejected_building_seats.is_empty());
    assert!(site.bearing_graph_report.all_sources_authoritative);
    let access: BTreeMap<_, _> = site
        .entrance_approaches
        .iter()
        .map(|a| (a.placement_id.as_str(), a))
        .collect();
    assert_eq!(access.len(), n);
    let roads: BTreeMap<_, _> = site
        .grading_plan
        .roads
        .iter()
        .map(|r| (r.id.as_str(), r))
        .collect();
    let q = |m| meters_to_q(m).unwrap();
    let mut seen = BTreeSet::new();
    let mut samples = 0;
    let mut vaults = 0;
    for ((seat, p), b) in site
        .building_seats
        .iter()
        .zip(&site.foundation_plans)
        .zip(&site.urban_blocks.buildings)
    {
        assert_eq!(p.placement_id, b.envelope.placement_id);
        assert_eq!(p.placement_id, seat.placement_id);
        assert!(seen.insert(&p.placement_id));
        assert!(site.bearing_graph.links.contains(&p.ground_support_link));
        assert_eq!(p.floor_y_q, q(b.envelope.floor_y_m));
        assert_eq!(p.resolved_mode, b.support_mode);
        if p.resolved_mode == SupportMode::VaultedArcade {
            vaults += 1;
        }
        assert!(p.all_sources_authoritative && !p.used_macro_fallback);
        assert!(
            p.segmentation.is_properly_segmented,
            "{} {:?}",
            p.placement_id, p.segmentation
        );
        assert!(p.signed_deltas.max_fill_depth_q <= opts.bearing_limits.arcade_max_drop_q);
        assert!(p.signed_deltas.max_cut_depth_q <= opts.bearing_limits.max_cut_depth_q);
        assert!(p.max_air_gap_q <= opts.bearing_limits.max_air_gap_q);
        assert!(!p.edges.is_empty() && !p.interior_columns.is_empty());
        for sample in p.edges.iter().flat_map(|e| &e.samples) {
            let spans = site
                .grading_plan
                .column_spans_at_xz_q(
                    sample.point_xz.x_q,
                    sample.point_xz.z_q,
                    SurfaceLayer::Bearing,
                )
                .unwrap();
            assert_ne!(sample.owner_id, seat.owner_id());
            assert!(spans
                .as_slice()
                .iter()
                .any(|s| s.hi_q == sample.bearing_y_q && s.flags & SpanFlags::LOAD_BEARING != 0));
            assert!(sample.footing_base_y_q <= sample.bearing_y_q);
            samples += 1;
        }
        let a = access[p.placement_id.as_str()];
        let road = roads[format!("approach/{}", p.placement_id).as_str()];
        assert_eq!(a.street_id, b.envelope.street_edge_id);
        assert!(roads.contains_key(a.street_id.as_str()));
        let ent = &p.entrance_connections[0];
        assert!(ent.connected);
        assert_eq!(road.centerline[0].xz(), ent.threshold_xz);
        assert_eq!(road.centerline[0].y_q, ent.threshold_y_q);
        assert_eq!(road.centerline[1].xz(), ent.landing_xz);
        assert!(ent.signed_drop_q <= opts.bearing_limits.max_entrance_stair_drop_q);
        assert!(ent.signed_drop_q.0 >= -opts.bearing_limits.max_entrance_burial_q.0);
        let landing = site
            .grading_plan
            .column_spans_at_xz_q(
                ent.landing_xz.x_q,
                ent.landing_xz.z_q,
                SurfaceLayer::Bearing,
            )
            .unwrap();
        assert!(landing
            .as_slice()
            .iter()
            .any(|s| s.hi_q == ent.landing_y_q && s.flags & SpanFlags::STREET_DECK != 0));
    }
    println!("Verified {samples} edge probes and {vaults} vaulted structures");
    let anchor = site
        .building_seats
        .iter()
        .find(|s| s.placement_id == "env_guild_sw_corner_anchor")
        .unwrap();
    assert_eq!(anchor.floor_y_q, q(42.));
    assert_eq!(anchor.entrances[0].position_xz.to_meters(), [-186., -574.]);
    let limits = BearingLimits {
        expected_revision: site.combined_revision_u64(),
        ..Default::default()
    };
    let mut broken = anchor.clone();
    broken.floor_y_q += q(16.);
    broken.entrances[0].threshold_y_q += q(16.);
    assert!(matches!(
        solve_building_seat(&broken, &site.grading_plan, &limits),
        Err(SiteError::ReplanParcel { .. })
    ));
    let rigid = BearingLimits {
        rigid_skirt_reach_q: Some(Q::ZERO),
        ..limits
    };
    assert!(solve_building_seat(anchor, &site.grading_plan, &rigid).is_err());
}
