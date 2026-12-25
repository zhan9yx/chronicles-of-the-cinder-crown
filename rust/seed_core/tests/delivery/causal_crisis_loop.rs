//! Pillar 4: Causal Multi-System Crisis Loop (Blueprint §5.5).
//!
//! Exercises the full physical -> structural -> logistical -> economic -> social -> recovery chain:
//! 1. Storm rainfall overflows a dry reservoir shell onto `lowland_road` (`FluidChemistryWorld`),
//!    flooding the road corridor with exact `0 mg` conservation error.
//! 2. Structural voxel fracture destroys the piers of `market_bridge` (`VoxelEditJournal`),
//!    triggering `CollapseReason::DisconnectedFromSupport`, `StructureStatus::Collapsed`,
//!    `RouteState::Severed`, and nav/collision dirty brick emission.
//! 3. Road flooding + bridge collapse sever freight routes in `RegionalEconomy`, stalling the
//!    in-transit ore caravan, exhausting workshop supply, halting ingot batches, and spiking
//!    workshop ask prices `> 2x`.
//! 4. Weather + price/supply shock propagate into `LivingSociety` (both `NearFineStep` and
//!    `FarDormantAggregate` in exact SHA-256 lockstep): merchant shelters from rain and shifts to
//!    `SeekSupplies` under price shock, artisan halts baking and seeks supplies, guard keeps patrol.
//! 5. Player emergency supply sale + voxel bridge reconstruction (`StructureStatus::Intact`,
//!    `RouteState::Open`) + `FreightEvent::BridgeRepaired` restore caravan delivery, normalize
//!    market prices, resume normal NPC schedules, and drain/scoop floodwater back into dry storage
//!    with `0 mg` water accounting error throughout.

use std::collections::{BTreeMap, BTreeSet};

use seed_core::daily_jobs::{
    CraftDuty, DailyActivity, DutyHours, Occupation, ShopDuty, ShopLine, SocietyWeather,
};
use seed_core::economy::RegionalEconomy;
use seed_core::fluid_container::VolumeCurvePoint;
use seed_core::fluid_exchange::{
    DryShell, FluidChemistryWorld, FluidCommand, FluidSite, FluidTransaction, TransferKind,
};
use seed_core::fracture::DamageKind;
use seed_core::kernel::Scope;
use seed_core::profession::{ProfessionCatalog, ProfessionRoster};
use seed_core::region_scheduler::{
    LivingSociety, RegionTier, RegionalGood, SocietyInput, SocietyRegion,
};
use seed_core::relief::road_detail::RoadGrade;
use seed_core::relief::street_section::SurfaceZone;
use seed_core::resident_authority::{ResidentPlace, ResidentRecord, ResidentSociety};
use seed_core::resident_protocol::ResidentPosition;
use seed_core::settlements::{
    Corridor, CorridorKind, FacilityCount, FacilityKind, NetworkNode, NetworkNodeKind, Plot,
    QualityTier, ResourceKind, SettlementWorld, TransportNetwork,
};
use seed_core::structure::{
    CollapseReason, StructureKind, StructureSpec, StructureStatus, VoxelBounds,
};
use seed_core::surface_state::WeatherInput;
use seed_core::trade_routes::{FreightEvent, FreightMode};
use seed_core::voxel_edits::{
    EditShape, JournalVoxel, RouteSpec, RouteState, VoxelEditBaseline, VoxelEditCommand,
    VoxelEditJournal,
};

const L: i64 = 1_000_000;
const STONE: u16 = 2;
const ORIGIN: &str = "capital_copperanvil_ironvein";
const WORKSHOP: &str = "capital_morningstar_dawncrest";
const CROSSROADS: &str = "capital_emeraldbough_whitebirch";
const ORE: &str = "iron_ore";
const ACTOR: &str = "crisis_responder";

fn fluid_tx(world: &mut FluidChemistryWorld, commands: Vec<FluidCommand>) {
    world
        .transact(FluidTransaction {
            causal_id: world.last_causal_id() + 1,
            commands,
        })
        .expect("fluid transaction committed");
    assert_eq!(
        world.budget().conservation_error_mg(),
        0,
        "water mass conservation error must remain strictly 0 mg"
    );
    world
        .budget()
        .validate_exact_mass()
        .expect("exact water mass ledger check");
}

fn dry_shell_site(id: &str, x: f64, y: f64, liters: i64, rain_exposure: f64) -> FluidSite {
    FluidSite {
        id: id.into(),
        position: [x, y, 0.0],
        size_xz: [1.0, 1.0],
        rain_exposure,
        shell: Some(DryShell {
            capacity_mg: liters * L,
            overflow_to: "lowland_road".into(),
            volume_curve: vec![
                VolumeCurvePoint {
                    height_meters: 0.0,
                    volume_liters: 0.0,
                },
                VolumeCurvePoint {
                    height_meters: 1.0,
                    volume_liters: liters as f64,
                },
            ],
        }),
    }
}

fn build_bridge_journal() -> (VoxelEditJournal, BTreeSet<[i32; 3]>) {
    let deck: BTreeSet<[i32; 3]> = (14..=34).map(|x| [x, 3, 1]).collect();
    let mut voxels: Vec<JournalVoxel> = deck
        .iter()
        .map(|&coord| JournalVoxel {
            coord,
            palette_index: u32::from(STONE),
            material_id: STONE,
        })
        .collect();
    for x in [14, 34] {
        for y in 0..3 {
            voxels.push(JournalVoxel {
                coord: [x, y, 1],
                palette_index: u32::from(STONE),
                material_id: STONE,
            });
        }
    }
    let all_cells: BTreeSet<[i32; 3]> = voxels.iter().map(|v| v.coord).collect();
    let baseline = VoxelEditBaseline {
        scope: Scope::new("cinder_crown", 1, 0, "ford", 1),
        voxel_size_meters: 0.25,
        ground_anchor: Default::default(),
        voxels,
        structures: vec![StructureSpec {
            id: "market_bridge".into(),
            kind: StructureKind::Bridge,
            cells: all_cells.clone(),
            breach_cells: deck.clone(),
        }],
        routes: vec![RouteSpec {
            id: "trade_bridge".into(),
            structure_id: Some("market_bridge".into()),
            required_floor: deck,
            clearance: Default::default(),
        }],
    };
    (VoxelEditJournal::new(baseline).expect("bridge journal"), all_cells)
}

fn build_crisis_economy() -> RegionalEconomy {
    let base = SettlementWorld::resolve(31415, QualityTier::Low);
    let mut sites: Vec<_> = [ORIGIN, WORKSHOP, CROSSROADS]
        .into_iter()
        .map(|id| {
            base.settlements
                .iter()
                .find(|s| s.id == id)
                .expect("capital site")
                .clone()
        })
        .collect();

    sites[0].supply.produces = vec![ResourceKind::Ore, ResourceKind::Grain];
    sites[0].population = 12_000;
    sites[0].facilities.clear();

    sites[1].population = 100;
    sites[1].supply.food_demand_per_day = 100;
    sites[1].supply.produces = vec![
        ResourceKind::Peat,
        ResourceKind::Grain,
        ResourceKind::Herbs,
        ResourceKind::Game,
        ResourceKind::Timber,
        ResourceKind::Salt,
    ];
    sites[1].facilities = [
        FacilityKind::Smithy,
        FacilityKind::Dock,
        FacilityKind::Healer,
        FacilityKind::Inn,
        FacilityKind::Guildhall,
        FacilityKind::HuntingLodge,
        FacilityKind::Granary,
        FacilityKind::Market,
    ]
    .into_iter()
    .map(|kind| FacilityCount { kind, count: 1 })
    .collect();

    sites[2].supply.produces = vec![ResourceKind::Grain];
    sites[2]
        .facilities
        .retain(|facility| facility.kind == FacilityKind::Dock);
    for site in &mut sites {
        site.layout.shop_mix.clear();
    }

    let nodes = sites
        .iter()
        .enumerate()
        .map(|(index, site)| NetworkNode {
            id: site.id.clone(),
            kind: NetworkNodeKind::Settlement,
            position: site.center(),
            settlement_index: Some(index),
            road_id: None,
            s_m: None,
        })
        .collect();
    let corridor = |id: &str, from: usize, to: usize, length_m: f64, has_bridge: bool| Corridor {
        id: id.into(),
        kind: CorridorKind::Link,
        grade: RoadGrade::Post,
        surface_zone: SurfaceZone::Carriageway,
        zones: vec![SurfaceZone::Carriageway],
        width_m: 4.0,
        from,
        to,
        from_id: sites[from].id.clone(),
        to_id: sites[to].id.clone(),
        road_id: None,
        points: vec![sites[from].center(), sites[to].center()],
        length_m,
        bridge_count: u32::from(has_bridge),
        open_water_samples: 0,
        max_grade: 0.0,
    };

    let corridors = vec![
        corridor("market_bridge", 0, 1, 6_000.0, true),
        corridor("lowland_road", 0, 2, 6_000.0, false),
        corridor("ridge_road", 2, 1, 7_000.0, false),
    ];

    let mut world = base;
    world.settlements = sites;
    world.network = TransportNetwork { nodes, corridors };
    world.trade_routes.clear();

    let mut economy = RegionalEconomy::from_settlements(&world);
    let catalog = ProfessionCatalog::with_regional_economy();
    let mut roster = ProfessionRoster::new(ACTOR);
    roster.set_primary(&catalog, "blacksmith").unwrap();
    for secondary in ["merchant", "carpenter", "harvester"] {
        roster.add_secondary(&catalog, secondary).unwrap();
    }
    economy.register_actor(roster, 100_000).unwrap();
    economy
}

fn build_society(tier: RegionTier) -> LivingSociety {
    let place = |id: &str, x: f64| ResidentPlace {
        id: id.into(),
        position: ResidentPosition { x, y: 2.0, z: 0.0 },
    };
    let good = |stock: u64, daily_supply: u64| RegionalGood {
        stock,
        daily_supply,
        demand: 8,
        base_price_cp: 30,
        price_adjustment_bps: 0,
    };
    let mut region = SocietyRegion::new(
        place("shelter", 0.0),
        place("market", 1.0),
        place("inn", 2.0),
        place("muster", 3.0),
    );
    region.goods.extend([
        (ORE.into(), good(16, 4)),
        ("grain".into(), good(20, 4)),
        ("ingot".into(), good(0, 0)),
    ]);
    region.staple_item = Some("grain".into());
    region.factions.insert("guild".into(), 12);

    let mut society = LivingSociety::default();
    society
        .register_region(WORKSHOP.into(), tier, region)
        .expect("register workshop region");

    for (id, occupation) in [
        ("smith", Occupation::Artisan),
        ("broker", Occupation::Merchant),
        ("guard", Occupation::Guard),
    ] {
        let home_plot = Plot {
            id: format!("{id}/home"),
            kind: "cottage",
            position: [2.0, 3.0],
            half_extent: [4.0, 4.0],
            yaw_deg: 0.0,
        };
        let work_plot = Plot {
            id: format!("{id}/station"),
            kind: "stall",
            position: [8.0, 3.0],
            ..home_plot.clone()
        };
        let home = ResidentPlace::from_plot(&home_plot, 2.0);
        let work = ResidentPlace::from_plot(&work_plot, 2.0);
        let mut plan = ResidentSociety::new(404, id, WORKSHOP, home.clone(), work, occupation, id);
        if occupation == Occupation::Merchant {
            plan.shop = Some(ShopDuty {
                hours: DutyHours {
                    opens: 9,
                    closes: 16,
                },
                restock_every_hours: 3,
                lines: BTreeMap::from([(
                    ORE.into(),
                    ShopLine {
                        desired_stock: 5,
                        max_wholesale_cp: 80,
                    },
                )]),
            });
        }
        if occupation == Occupation::Artisan {
            plan.craft = Some(CraftDuty {
                hours: DutyHours::default(),
                batch_every_hours: 4,
                inputs: BTreeMap::from([(ORE.into(), 2)]),
                output_item: "ingot".into(),
                output_quantity: 2,
            });
        }
        society
            .register_resident(ResidentRecord::new(id, "guild", home.position).with_society(plan))
            .expect("register resident");
    }
    society
}

#[test]
fn pillar4_full_causal_crisis_flood_bridge_collapse_shortage_npc_adaptation_and_recovery() {
    // ---------------------------------------------------------------------
    // Stage 1: Flood impacts lowland road with exact 0 mg water conservation
    // ---------------------------------------------------------------------
    let mut fluid = FluidChemistryWorld::default();
    fluid_tx(
        &mut fluid,
        vec![
            FluidCommand::RegisterSite {
                site: FluidSite {
                    id: "lowland_road".into(),
                    position: [10.0, 0.0, 0.0],
                    size_xz: [1.0, 1.0],
                    rain_exposure: 0.0,
                    shell: None,
                },
            },
            FluidCommand::RegisterSite {
                site: dry_shell_site("reservoir", 0.0, 0.0, 20, 1.0),
            },
            FluidCommand::RegisterSite {
                site: dry_shell_site("drain_cistern", 20.0, 0.0, 150, 0.0),
            },
        ],
    );
    assert!(fluid.site_samples().all(|s| s.liquid_mg == 0 && s.depth_m == 0.0));

    fluid_tx(
        &mut fluid,
        vec![FluidCommand::Advance {
            dt_s: 1.0,
            weather: WeatherInput {
                rain_rate_m_s: 0.125,
                ..Default::default()
            },
        }],
    );
    assert_eq!(fluid.site_sample("reservoir").unwrap().liquid_mg, 20 * L);
    assert_eq!(fluid.site_sample("lowland_road").unwrap().liquid_mg, 105 * L);
    let lowland_corridor = [[0.0, 0.0, 0.0], [20.0, 0.0, 0.0]];
    let flood_probe = fluid
        .flood_corridor(&lowland_corridor, 0.25, 0.1)
        .expect("flood probe");
    assert!(flood_probe.flooded, "storm runoff must flood lowland_road");

    // ---------------------------------------------------------------------
    // Stage 2: Voxel fracture collapses bridge piers -> route severance
    // ---------------------------------------------------------------------
    let (mut journal, _bridge_cells) = build_bridge_journal();
    let collapse = journal
        .apply(
            0,
            VoxelEditCommand::Damage {
                bounds: VoxelBounds {
                    min: [14, 1, 1],
                    max: [34, 1, 1],
                },
                shape: EditShape::Box,
                damage_kind: DamageKind::Explosive,
                intensity: 2500,
            },
        )
        .expect("bridge collapse receipt");
    assert_eq!(collapse.clusters.len(), 1);
    assert_eq!(collapse.clusters[0].reason, CollapseReason::DisconnectedFromSupport);
    assert_eq!(collapse.structure_events[0].status, StructureStatus::Collapsed);
    assert_eq!(collapse.route_disruptions[0].status, RouteState::Severed);
    assert!(!collapse.nav_dirty.is_empty());
    assert!(!collapse.collision_dirty.is_empty());
    assert_eq!(journal.route_status("trade_bridge"), Some(RouteState::Severed));

    // ---------------------------------------------------------------------
    // Stage 3: Route severance -> workshop shortage -> market price spike
    // ---------------------------------------------------------------------
    let mut economy = build_crisis_economy();
    let initial_ore_ask = economy.markets()[WORKSHOP].commodity(ORE).unwrap().ask();
    let emergency_buy_cost = economy.buy(ACTOR, ORIGIN, ORE, 4).expect("actor buys emergency ore");
    let shipment = economy
        .dispatch(ORIGIN, WORKSHOP, ORE, 15, FreightMode::Caravan)
        .expect("dispatch ore caravan");
    let day1 = economy.step_day(&[]).expect("day 1");
    assert_eq!(day1.completed_batches[WORKSHOP]["recipe_iron_ingot"], 1);

    // Propagate exact physical causes into regional freight network.
    economy
        .step_day(&[
            FreightEvent::BridgeCollapsed("market_bridge".into()),
            FreightEvent::RoadFlooded {
                corridor_id: "lowland_road".into(),
                reopen_day: 20,
            },
        ])
        .expect("apply flood + bridge severance");
    assert!(economy.cargo()[&shipment].waiting);

    let mut workshop_shortage_observed = false;
    for _ in 0..6 {
        let rep = economy.step_day(&[]).expect("advance shortage day");
        if rep.shortages.iter().any(|s| {
            s.settlement_id == WORKSHOP
                && s.recipe_id == "recipe_iron_ingot"
                && s.item_id == ORE
        }) {
            workshop_shortage_observed = true;
        }
    }
    assert!(workshop_shortage_observed, "workshop must suffer iron ore shortage");
    assert_eq!(economy.markets()[WORKSHOP].commodity(ORE).unwrap().stock, 0);
    let spiked_ask = economy.markets()[WORKSHOP].commodity(ORE).unwrap().ask();
    assert!(
        spiked_ask > initial_ore_ask * 2,
        "ore price must spike > 2x during severance (initial={initial_ore_ask}, spike={spiked_ask})"
    );
    let contract = economy
        .supply_contract(WORKSHOP, ORE)
        .expect("emergency supply contract");
    assert!(contract.unit_bid_copper * 4 > emergency_buy_cost);

    // ---------------------------------------------------------------------
    // Stage 4: Living NPC society reacts (Active & Dormant SHA-256 parity)
    // ---------------------------------------------------------------------
    let mut active_soc = build_society(RegionTier::NearFineStep);
    let mut dormant_soc = build_society(RegionTier::FarDormantAggregate);
    for soc in [&mut active_soc, &mut dormant_soc] {
        soc.queue_input(
            490,
            "storm_rain".into(),
            SocietyInput::Weather {
                region: WORKSHOP.into(),
                weather: SocietyWeather::Rain,
            },
        )
        .unwrap();
        soc.queue_input(
            620,
            "storm_clears".into(),
            SocietyInput::Weather {
                region: WORKSHOP.into(),
                weather: SocietyWeather::Clear,
            },
        )
        .unwrap();
        soc.queue_input(
            650,
            "ore_spike".into(),
            SocietyInput::PriceShock {
                region: WORKSHOP.into(),
                item: ORE.into(),
                market: RegionalGood {
                    stock: 0,
                    daily_supply: 0,
                    demand: 8,
                    base_price_cp: 30,
                    price_adjustment_bps: 30_000,
                },
            },
        )
        .unwrap();
        soc.queue_input(
            820,
            "ore_restored".into(),
            SocietyInput::PriceShock {
                region: WORKSHOP.into(),
                item: ORE.into(),
                market: RegionalGood {
                    stock: 20,
                    daily_supply: 6,
                    demand: 8,
                    base_price_cp: 30,
                    price_adjustment_bps: 0,
                },
            },
        )
        .unwrap();
    }

    // Advance active minute-by-minute and dormant in jumps to check both crisis reactions and parity.
    for m in 1..=540 {
        active_soc.advance_until(m);
    }
    dormant_soc.advance_until(540);
    assert_eq!(
        active_soc.authority().resident("broker").unwrap().society.as_ref().unwrap().activity,
        DailyActivity::Shelter
    );
    assert_eq!(
        active_soc.authority().resident("guard").unwrap().society.as_ref().unwrap().activity,
        DailyActivity::Patrol
    );
    assert_eq!(active_soc.state_digest().unwrap(), dormant_soc.state_digest().unwrap());

    for m in 541..=720 {
        active_soc.advance_until(m);
    }
    dormant_soc.advance_until(720);
    assert_eq!(
        active_soc.authority().resident("broker").unwrap().society.as_ref().unwrap().activity,
        DailyActivity::SeekSupplies
    );
    assert_eq!(
        active_soc.authority().resident("smith").unwrap().society.as_ref().unwrap().activity,
        DailyActivity::SeekSupplies
    );
    assert_eq!(active_soc.canonical_bytes().unwrap(), dormant_soc.canonical_bytes().unwrap());

    // ---------------------------------------------------------------------
    // Stage 5: Supply replenishment, bridge repair, recovery & water conservation
    // ---------------------------------------------------------------------
    let sale_revenue = economy.sell(ACTOR, WORKSHOP, ORE, 4).expect("emergency ore delivery");
    assert!(sale_revenue > emergency_buy_cost);
    let resumed = economy.step_day(&[]).expect("workshop resumes");
    assert_eq!(resumed.completed_batches[WORKSHOP]["recipe_iron_ingot"], 1);
    assert!(economy.markets()[WORKSHOP].commodity(ORE).unwrap().ask() < spiked_ask);

    // Rebuild the stone bridge from the ground up: both piers first, then the deck span
    // anchored simultaneously onto both abutments so the support graph stays stable -> Intact + Route Open.
    for bounds in [
        VoxelBounds {
            min: [14, 1, 1],
            max: [14, 2, 1],
        },
        VoxelBounds {
            min: [34, 1, 1],
            max: [34, 2, 1],
        },
        VoxelBounds {
            min: [14, 3, 1],
            max: [34, 3, 1],
        },
    ] {
        let rev = journal.revision();
        journal
            .apply(
                rev,
                VoxelEditCommand::Place {
                    bounds,
                    palette_index: u32::from(STONE),
                    material_id: STONE,
                },
            )
            .expect("rebuild bridge stone section");
    }
    assert_eq!(
        journal.structure_status("market_bridge").unwrap().status,
        StructureStatus::Intact
    );
    assert_eq!(journal.route_status("trade_bridge"), Some(RouteState::Open));

    // Propagate bridge repair into freight economy -> caravan arrives & prices normalize.
    economy
        .step_day(&[FreightEvent::BridgeRepaired("market_bridge".into())])
        .expect("bridge repaired event");
    let arrival = economy.step_day(&[]).expect("caravan arrival");
    assert!(arrival
        .delivered
        .iter()
        .any(|d| d.shipment_id == shipment && d.units == 15 && d.traversed == ["market_bridge"]));
    for _ in 0..8 {
        economy.step_day(&[]).expect("economic normalization");
    }
    let recovered_ask = economy.markets()[WORKSHOP].commodity(ORE).unwrap().ask();
    assert!(recovered_ask < spiked_ask);

    // Living NPC society resumes shop/work shifts after ore supply normalizes, maintaining active/dormant parity.
    for m in 721..=900 {
        active_soc.advance_until(m);
    }
    dormant_soc.advance_until(900);
    assert_eq!(
        active_soc.authority().resident("broker").unwrap().society.as_ref().unwrap().activity,
        DailyActivity::Shop
    );
    assert!(active_soc.authority().resident("broker").unwrap().shop_is_open());
    assert_eq!(
        active_soc.authority().resident("smith").unwrap().society.as_ref().unwrap().activity,
        DailyActivity::Craft
    );
    assert_eq!(active_soc.canonical_bytes().unwrap(), dormant_soc.canonical_bytes().unwrap());
    assert_eq!(active_soc.state_digest().unwrap(), dormant_soc.state_digest().unwrap());

    // Drain/scoop floodwater from lowland_road into drain_cistern and assert 0 mg accounting error.
    fluid_tx(
        &mut fluid,
        vec![FluidCommand::Transfer {
            from: "lowland_road".into(),
            to: "drain_cistern".into(),
            amount_mg: 105 * L,
            kind: TransferKind::Drain,
        }],
    );
    assert_eq!(fluid.site_sample("lowland_road").unwrap().liquid_mg, 0);
    assert_eq!(fluid.site_sample("drain_cistern").unwrap().liquid_mg, 105 * L);
    assert!(!fluid.flood_corridor(&lowland_corridor, 0.25, 0.1).unwrap().flooded);
    assert_eq!(fluid.budget().conservation_error_mg(), 0);
    assert_eq!(fluid.budget().external_source_mg(), 125 * L);
    assert_eq!(fluid.budget().drained_sink_mg(), 0);
}
