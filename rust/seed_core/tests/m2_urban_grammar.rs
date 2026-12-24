//! Integration tests for M2-06 Systemic Urban Streetwall & Focal Plaza Grammar.

use seed_core::relief::street_section::SurfaceZone;
use seed_core::relief::PointQ;
use seed_core::urban_grammar::{
    archetype_for_district_key, capital_landmark_archetype, profile_for, solve_plaza, Corridor,
    CorridorKind, DistrictArchetype, PavingUvMode, PlazaSolveInput, SocketRole,
    StreetSectionGrammar,
};

#[test]
fn greyharbor_market_plaza_9_step_solver_composes_complete_architectural_space() {
    let center = PointQ::from_meters(57.0, -457.0).unwrap();
    // Ceremonial spine passing east of the plaza forecourt plus southern entrance
    let entrances = vec![
        Corridor::from_meters(
            "ceremonial_spine_east",
            CorridorKind::MainSpine,
            &[[68.0, -440.0], [104.0, -496.0]],
            2.2,
        ),
        Corridor::from_meters(
            "south_market_entry",
            CorridorKind::Entrance,
            &[[57.0, -441.0], [57.0, -449.0]],
            2.0,
        ),
    ];
    let input = PlazaSolveInput::rectangular(
        "greyharbor_market_plaza",
        DistrictArchetype::Market,
        20261224,
        center,
        15.0,
        14.0,
        entrances,
    );

    let plan = solve_plaza(&input);
    let report = plan.validate(input.door_clearance_m);
    assert!(
        report.ok,
        "Market Plaza validation failed: {:?}",
        report.errors
    );
    assert!(report.has_focal_landmark, "must anchor central focal landmark");
    assert!(report.stall_count >= 4, "must place perimeter stalls facing inward");
    assert!(report.seating_count >= 4, "must place concentric benches facing center");
    assert!(report.lamp_count >= 4, "must place rhythmic lamps");
    assert!(
        report.foundation_edging_count >= 4,
        "must emit building-base foundation edging sockets"
    );
    assert_eq!(report.corridor_overlaps, 0, "zero corridor overlaps");
    assert_eq!(report.door_overlaps, 0, "zero door overlaps");
    assert_eq!(report.socket_overlaps, 0, "zero socket overlaps");
    assert_eq!(
        report.event_zone_intrusions, 0,
        "open central combat/event reservation must remain unencumbered"
    );
    assert_eq!(report.misoriented_stalls, 0, "all stalls must face inward");
    assert_eq!(report.misoriented_seats, 0, "all benches must face focal center");

    // Verify polar_plaza UV medallion ring and 3-5 story colonnade frontage arcs
    assert_eq!(plan.paving_rings[0].uv_mode, PavingUvMode::PolarPlaza);
    assert!(!plan.frontage_arcs.is_empty());
    for arc in &plan.frontage_arcs {
        assert_eq!(arc.story_min, 3);
        assert_eq!(arc.story_max, 5);
        assert!(arc.has_colonnade);
    }

    // Verify resident schedule activities are bound on every socket (Step 9)
    for sock in &plan.sockets {
        assert!(
            !sock.schedule_activity.is_empty(),
            "socket {} must carry a resident schedule activity",
            sock.id
        );
    }
}

#[test]
fn focal_anchor_nudges_clear_when_carriage_corridor_bisects_center() {
    let center = PointQ::from_meters(0.0, 0.0).unwrap();
    // Carriageway slices straight through (0, 0)
    let bisecting = vec![Corridor::from_meters(
        "central_carriageway",
        CorridorKind::Carriage,
        &[[-18.0, 0.0], [18.0, 0.0]],
        2.5,
    )];
    let input = PlazaSolveInput::rectangular(
        "bisected_square",
        DistrictArchetype::InnerCity,
        42,
        center,
        16.0,
        16.0,
        bisecting,
    );
    let plan = solve_plaza(&input);
    let report = plan.validate(input.door_clearance_m);
    assert!(
        report.ok,
        "Nudged plaza plan should still satisfy all invariants: {:?}",
        report.errors
    );
    assert_ne!(
        plan.focal_anchor, center,
        "focal anchor must shift off the bisecting carriage corridor"
    );
    assert_eq!(report.corridor_overlaps, 0);
}

#[test]
fn deterministic_replay_across_all_six_primary_and_outskirts_archetypes() {
    for archetype in DistrictArchetype::ALL {
        let center = PointQ::from_meters(120.0, -340.0).unwrap();
        let entrances = vec![Corridor::from_meters(
            "north_approach",
            CorridorKind::Entrance,
            &[[120.0, -356.0], [120.0, -349.0]],
            2.0,
        )];
        let input = PlazaSolveInput::rectangular(
            format!("plaza_{}", archetype.as_str()),
            archetype,
            9901,
            center,
            15.0,
            15.0,
            entrances,
        );
        let plan_a = solve_plaza(&input);
        let plan_b = solve_plaza(&input);
        assert_eq!(
            plan_a, plan_b,
            "plaza solver must be bit-for-bit deterministic for {}",
            archetype
        );
        let report = plan_a.validate(input.door_clearance_m);
        assert!(
            report.ok,
            "archetype {} failed validation: {:?}",
            archetype, report.errors
        );
        assert!(report.has_focal_landmark);
        assert!(report.stall_count > 0, "archetype {} needs perimeter bays", archetype);
        assert!(report.seating_count > 0, "archetype {} needs seating ring", archetype);
        assert!(report.lamp_count > 0, "archetype {} needs rhythmic lamps", archetype);
        assert!(
            report.foundation_edging_count > 0,
            "archetype {} needs foundation edging",
            archetype
        );
    }
}

#[test]
fn street_section_grammar_matches_m1_04_surface_zones_and_emits_clear_sockets() {
    let market_street = StreetSectionGrammar::for_archetype(DistrictArchetype::Market);
    assert!(market_street.has_band(SurfaceZone::Carriageway));
    assert!(market_street.has_band(SurfaceZone::Gutter));
    assert!(market_street.has_band(SurfaceZone::Curb));
    assert!(market_street.has_band(SurfaceZone::Sidewalk));
    assert!(market_street.has_band(SurfaceZone::Greenbelt));
    assert!(market_street.has_band(SurfaceZone::Frontage));

    // Verify band ordering from centerline outward
    assert_eq!(market_street.band_at_offset(0.0), SurfaceZone::Carriageway);
    assert_eq!(
        market_street.band_at_offset(market_street.profile.carriageway_end_m() + 0.1),
        SurfaceZone::Gutter
    );
    assert_eq!(
        market_street.band_at_offset(market_street.profile.gutter_end_m() + 0.05),
        SurfaceZone::Curb
    );
    assert_eq!(
        market_street.band_at_offset(market_street.profile.curb_end_m() + 0.5),
        SurfaceZone::Sidewalk
    );
    assert_eq!(
        market_street.band_at_offset(market_street.profile.sidewalk_end_m() + 0.5),
        SurfaceZone::Greenbelt
    );
    assert_eq!(
        market_street.band_at_offset(market_street.profile.greenbelt_end_m() + 0.5),
        SurfaceZone::Frontage
    );

    // Emit sockets along a 32 m market street with a surveyed doorway and ensure zero carriageway/door hits
    let start = PointQ::from_meters(0.0, 0.0).unwrap();
    let end = PointQ::from_meters(32.0, 0.0).unwrap();
    let door = PointQ::from_meters(16.0, market_street.profile.frontage_end_m()).unwrap();
    let sockets = market_street.emit_segment_sockets("market_high_st", start, end, &[door], 7);
    assert!(!sockets.is_empty());
    let [dx, dz] = door.to_meters();
    for sock in &sockets {
        let [sx, sz] = sock.position.to_meters();
        // Never inside carriageway
        assert!(
            sz.abs() > market_street.profile.carriageway_end_m(),
            "street socket {} intruded into carriageway (z={:.2})",
            sock.id,
            sz
        );
        // Never blocking doorway apron
        let dist_door = (sx - dx).hypot(sz - dz);
        assert!(
            dist_door >= sock.clearance_radius_m + 1.6 - 1e-4,
            "street socket {} blocked doorway ({:.2}m)",
            sock.id,
            dist_door
        );
    }
    assert!(
        sockets.iter().any(|s| s.role == SocketRole::FoundationEdging),
        "street segment must emit foundation edging"
    );
    assert!(
        sockets.iter().any(|s| s.role == SocketRole::Lamp),
        "street segment must emit rhythmic lamps"
    );
}

#[test]
fn l01_to_l20_districts_and_profiles_cover_entire_capital_and_towns() {
    for n in 1..=20 {
        let code = format!("L{:02}", n);
        let arch = capital_landmark_archetype(&code)
            .unwrap_or_else(|| panic!("missing archetype mapping for {}", code));
        let profile = profile_for(arch);
        assert!(!profile.zone_tag.is_empty());
        assert!(profile.facade_story_range[0] <= profile.facade_story_range[1]);
        assert!(profile.combat_event_radius_m >= 4.0);
    }
    assert_eq!(archetype_for_district_key("market_plaza"), DistrictArchetype::Market);
    assert_eq!(archetype_for_district_key("harbor_quay"), DistrictArchetype::Harbor);
    assert_eq!(archetype_for_district_key("sea_gate"), DistrictArchetype::Harbor);
    assert_eq!(archetype_for_district_key("inner_gate"), DistrictArchetype::InnerCity);
    assert_eq!(archetype_for_district_key("west_gate"), DistrictArchetype::Outskirts);
    assert_eq!(
        archetype_for_district_key("town_caravan_crossing"),
        DistrictArchetype::Village
    );
}
