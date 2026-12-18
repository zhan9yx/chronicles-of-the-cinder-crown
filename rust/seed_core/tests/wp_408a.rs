use seed_core::city_routes::{ActorProfile, CityRouteGraph, RouteError, TravelMode};
use seed_core::urban_services::{
    DistrictDemand, ServiceKind, ShiftPeriod, UrbanServiceScheduler,
};

#[test]
fn harbor_to_acropolis_round_trip_and_modes() {
    let g = CityRouteGraph::pilot_port_hydro_graph();
    let ped = ActorProfile::pedestrian("npc_courier", false);

    let up = g
        .route(&ped, "L04", "L20", TravelMode::Pedestrian, g.rev, false)
        .expect("pedestrian route up to keep");
    assert_eq!(up.node_ids.first().map(String::as_str), Some("L04"));
    assert_eq!(up.node_ids.last().map(String::as_str), Some("L20"));
    assert!(up.total_length_mm > 0);

    let down = g
        .route(&ped, "L20", "L04", TravelMode::Pedestrian, g.rev, false)
        .expect("pedestrian route back to wharf");
    assert_eq!(down.total_length_mm, up.total_length_mm);

    // Accessible mode must avoid stairs and take ring road + elevator
    let acc = ActorProfile::accessible("npc_elder", false);
    let acc_route = g
        .route(&acc, "L04", "L17", TravelMode::Accessible, g.rev, false)
        .expect("accessible route to civic hall");
    assert!(acc_route.edge_ids.iter().all(|e| !e.starts_with("s_")));
    assert!(acc_route.edge_ids.iter().any(|e| e == "e_acropolis_lift"));

    // Boat mode: respects 8.5m bridge clearance (rejects 10m mast, allows 7m mast)
    let tall_ship = ActorProfile::boat("galleon", 10_000, 3_000);
    assert!(g
        .route(&tall_ship, "L01", "L02", TravelMode::Boat, g.rev, false)
        .is_err());

    let barge = ActorProfile::boat("canal_barge", 7_000, 2_500);
    let boat_route = g
        .route(&barge, "L01", "L02", TravelMode::Boat, g.rev, false)
        .expect("barge route through sea gate and locks");
    assert_eq!(boat_route.node_ids, vec!["L01", "L04", "L02"]);
}

#[test]
fn bridge_closure_triggers_local_replan_and_detour_ratio() {
    let mut g = CityRouteGraph::pilot_port_hydro_graph();
    let cart = ActorProfile::cart("freight_wagon", false);

    let base = g
        .route(&cart, "L04", "L07", TravelMode::Cart, g.rev, false)
        .expect("baseline cart route over harbor bridge");
    assert!(base.edge_ids.iter().any(|e| e == "r_harbor_bridge"));

    let replanned = g
        .replan_on_blockage(
            "r_harbor_bridge",
            &cart,
            "L04",
            "L07",
            TravelMode::Cart,
            false,
            base.total_length_mm,
        )
        .expect("local replan via east quay bypass");
    assert!(replanned.replanned);
    assert!(replanned.edge_ids.iter().any(|e| e == "t_east_quay_bypass"));
    assert!(replanned.detour_ratio_x100 > 100);
}

#[test]
fn night_curfew_and_sealed_layer_anti_teleport() {
    let mut g = CityRouteGraph::pilot_port_hydro_graph();
    let civilian = ActorProfile::pedestrian("citizen", false);
    let guard = ActorProfile::pedestrian("watch_captain", true);

    // Night curfew blocks civilian at L15 inner gate portal, allows exempt guard
    assert!(g
        .route(&civilian, "L07", "L17", TravelMode::Pedestrian, g.rev, true)
        .is_err());
    assert!(g
        .route(&guard, "L07", "L17", TravelMode::Pedestrian, g.rev, true)
        .is_ok());

    // Seal Tier 3 -> route blocked AND NPC teleport across sealed layer explicitly rejected
    g.set_tier_sealed(3, true);
    assert!(g
        .route(&guard, "L12", "L17", TravelMode::Pedestrian, g.rev, false)
        .is_err());
    let tp_res = g.verify_no_layer_teleport("L12", "L17", &[]);
    assert!(matches!(
        tp_res,
        Err(RouteError::TeleportAcrossSealedLayerRejected {
            from_tier: 2,
            to_tier: 4
        })
    ));
}

#[test]
fn urban_services_schedule_unloading_curfew_and_evacuation() {
    let mut sched = UrbanServiceScheduler::pilot_default();
    let demands = vec![
        DistrictDemand {
            zone_id: "Zone B".into(),
            population: 400,
            freight_tonnes: 80,
            emergency_evac_needed: false,
        },
        DistrictDemand {
            zone_id: "Zone C".into(),
            population: 250,
            freight_tonnes: 40,
            emergency_evac_needed: true,
        },
    ];

    let day_orders = sched.schedule_shifts(ShiftPeriod::Day, &demands);
    assert!(day_orders.iter().any(|o| o.kind == ServiceKind::MarketSupply));
    assert!(day_orders.iter().any(|o| o.kind == ServiceKind::EvacuationShelter));

    // Night curfew suspends market freight unloading while keeping security & evacuation active
    let night_orders = sched.schedule_shifts(ShiftPeriod::NightCurfew, &demands);
    assert!(night_orders.iter().all(|o| o.kind != ServiceKind::MarketSupply));
    assert!(night_orders.iter().any(|o| o.kind == ServiceKind::SecurityWatch));

    // Evacuation capacity check
    let mut fresh = UrbanServiceScheduler::pilot_default();
    let evac = fresh
        .plan_evacuation("Zone A", 450, ShiftPeriod::Dusk)
        .expect("evacuation within shelter capacity");
    assert!(!evac.is_empty());
    assert!(fresh
        .plan_evacuation("Zone A", 5000, ShiftPeriod::Dusk)
        .is_err());
}
