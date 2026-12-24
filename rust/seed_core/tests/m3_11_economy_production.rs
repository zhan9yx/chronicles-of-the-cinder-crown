use seed_core::combat::actor_target_ref;
use seed_core::economy::{RegionalEconomy, RegionalEconomyError};
use seed_core::harvest::{HarvestKind, HarvestLedger, HarvestNode, WeatherCondition};
use seed_core::loot::{regional_trophy_catalog, resolve_regional_death, BEAST_SINEW, TIERED_ORES};
use seed_core::production::regional_recipes;
use seed_core::profession::{ProfessionCatalog, ProfessionRoster};
use seed_core::relief::road_detail::RoadGrade;
use seed_core::relief::street_section::SurfaceZone;
use seed_core::settlements::{
    Corridor, CorridorKind, FacilityCount, FacilityKind, NetworkNode, NetworkNodeKind, QualityTier,
    ResourceKind, SettlementTier, SettlementWorld, TransportNetwork,
};
use seed_core::status::{StatusApplyOutcome, StatusRegistry, StatusStore};
use seed_core::trade_routes::{FreightEvent, FreightMode};
use seed_core::trophy::{TrophyKind, TrophySpecies};
use std::collections::BTreeMap;
use std::sync::OnceLock;

const ORIGIN: &str = "capital_copperanvil_ironvein";
const WORKSHOP: &str = "capital_morningstar_dawncrest";
const CROSSROADS: &str = "capital_emeraldbough_whitebirch";
const ORE: &str = "iron_ore";
const ACTOR: &str = "merchant_hunter";

fn world() -> &'static SettlementWorld {
    static WORLD: OnceLock<SettlementWorld> = OnceLock::new();
    WORLD.get_or_init(|| SettlementWorld::resolve(31415, QualityTier::Low))
}

fn fixture() -> SettlementWorld {
    let mut sites: Vec<_> = [ORIGIN, WORKSHOP, CROSSROADS]
        .into_iter()
        .map(|id| {
            world()
                .settlements
                .iter()
                .find(|site| site.id == id)
                .unwrap()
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
    let corridor = |id: &str, from: usize, to: usize, length_m, has_bridge| Corridor {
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
    let mut result = world().clone();
    result.settlements = sites;
    result.network = TransportNetwork { nodes, corridors };
    result.trade_routes.clear();
    result
}

fn with_actor(mut economy: RegionalEconomy) -> RegionalEconomy {
    let catalog = ProfessionCatalog::with_regional_economy();
    let mut roster = ProfessionRoster::new(ACTOR);
    roster.set_primary(&catalog, "blacksmith").unwrap();
    for profession in [
        "cook",
        "alchemist",
        "tailor",
        "carpenter",
        "hunter",
        "harvester",
        "merchant",
    ] {
        roster.add_secondary(&catalog, profession).unwrap();
    }
    economy.register_actor(roster, 100_000).unwrap();
    economy
}

fn stock(economy: &RegionalEconomy, site: &str, item: &str) -> u32 {
    economy.markets()[site].commodity(item).unwrap().stock
}

fn ask(economy: &RegionalEconomy, site: &str, item: &str) -> u64 {
    economy.markets()[site].commodity(item).unwrap().ask()
}

fn inv(economy: &RegionalEconomy, item: &str) -> u32 {
    economy
        .actor(ACTOR)
        .unwrap()
        .inventory()
        .get(item)
        .copied()
        .unwrap_or(0)
}

#[test]
fn loot_craft_cook_bridge_and_flood_stockout_player_and_caravan_recovery_with_save_replay() {
    let mut economy = with_actor(RegionalEconomy::from_settlements(&fixture()));
    let beetle = economy
        .claim_combat_loot(ACTOR, "beetle-1", "crystalback_burrow_beetle")
        .unwrap();
    let part = "c11_mhb_prt_burrow_beetle_amethystback";
    assert!(beetle
        .items
        .iter()
        .any(|drop| drop.item_id == part && drop.quantity == 1));
    assert_eq!(inv(&economy, part), 1);
    let weapon = economy
        .craft(ACTOR, WORKSHOP, "forge_c11_mhg_burrower_amethyst_staff")
        .unwrap();
    assert_eq!(weapon.trophy.as_ref().unwrap().kind, TrophyKind::Weapon);
    assert_eq!(inv(&economy, part), 0);
    assert_eq!(inv(&economy, &weapon.output.item_id), 1);

    economy.claim_combat_loot(ACTOR, "wolf-1", "wolf").unwrap();
    let stew = economy
        .craft(ACTOR, WORKSHOP, "recipe_hearth_stew")
        .unwrap();
    let effect = economy.consume(ACTOR, &stew.output.item_id).unwrap();
    assert!(effect.healing > 0);
    let target = actor_target_ref(ACTOR);
    let proposal = effect
        .status_proposal(target, &stew.output.item_id)
        .unwrap();
    let mut statuses = StatusStore::new();
    let registry = StatusRegistry::with_builtin_rules();
    assert!(matches!(
        statuses.apply_proposal(&registry, &proposal, 42).unwrap(),
        StatusApplyOutcome::Applied { .. }
    ));
    assert_eq!(
        statuses.instances()[0].expires_tick,
        42 + effect.warmth_ticks
    );

    let initial_price = ask(&economy, WORKSHOP, ORE);
    let purchase = economy.buy(ACTOR, ORIGIN, ORE, 4).unwrap();
    let loaded_before = stock(&economy, ORIGIN, ORE);
    let freight = economy
        .dispatch(ORIGIN, WORKSHOP, ORE, 15, FreightMode::Caravan)
        .unwrap();
    assert_eq!(stock(&economy, ORIGIN, ORE), loaded_before - 15);
    let day_one = economy.step_day(&[]).unwrap();
    assert_eq!(day_one.completed_batches[WORKSHOP]["recipe_iron_ingot"], 1);
    assert_eq!(
        economy.cargo()[&freight]
            .crossing
            .as_ref()
            .unwrap()
            .corridor_id,
        "market_bridge"
    );

    economy
        .step_day(&[
            FreightEvent::BridgeCollapsed("market_bridge".into()),
            FreightEvent::RoadFlooded {
                corridor_id: "lowland_road".into(),
                reopen_day: 20,
            },
        ])
        .unwrap();
    assert!(economy.cargo()[&freight].waiting);
    assert!(economy.cargo()[&freight].traversed.is_empty());
    let mut halted = false;
    for _ in 0..6 {
        let report = economy.step_day(&[]).unwrap();
        if report.shortages.iter().any(|shortage| {
            shortage.settlement_id == WORKSHOP
                && shortage.recipe_id == "recipe_iron_ingot"
                && shortage.item_id == ORE
        }) {
            assert!(report
                .completed_batches
                .get(WORKSHOP)
                .is_none_or(|batches| !batches.contains_key("recipe_iron_ingot")));
            halted = true;
        }
    }
    assert!(halted);
    assert_eq!(stock(&economy, WORKSHOP, ORE), 0);
    assert_eq!(economy.cargo()[&freight].units, 15);
    let spike = ask(&economy, WORKSHOP, ORE);
    assert!(spike > initial_price * 2);
    let opportunity = economy.supply_contract(WORKSHOP, ORE).unwrap();
    assert!(opportunity.quantity >= 4 && opportunity.unit_bid_copper * 4 > purchase);

    let snapshot = economy.snapshot_json().unwrap();
    let mut restored = RegionalEconomy::restore_json(&snapshot).unwrap();
    assert_eq!(restored, economy);
    assert_eq!(restored.snapshot_json().unwrap(), snapshot);
    let digest = economy.ledger_digest().unwrap();
    assert_eq!(digest.len(), 64);
    assert_eq!(digest, restored.ledger_digest().unwrap());
    let corrupt = snapshot.replacen(&digest, &"0".repeat(64), 1);
    assert!(matches!(
        RegionalEconomy::restore_json(&corrupt),
        Err(RegionalEconomyError::Save)
    ));

    for ledger in [&mut economy, &mut restored] {
        assert!(matches!(
            ledger.claim_combat_loot(ACTOR, "beetle-1", "crystalback_burrow_beetle"),
            Err(RegionalEconomyError::Claim(_))
        ));
        assert!(ledger.sell(ACTOR, WORKSHOP, ORE, 4).unwrap() > purchase);
        let resumed = ledger.step_day(&[]).unwrap();
        assert_eq!(resumed.completed_batches[WORKSHOP]["recipe_iron_ingot"], 1);
        assert!(ask(ledger, WORKSHOP, ORE) < spike);
        let repair = ledger
            .step_day(&[FreightEvent::BridgeRepaired("market_bridge".into())])
            .unwrap();
        assert!(repair.delivered.is_empty());
        let arrival = ledger.step_day(&[]).unwrap();
        assert!(arrival
            .delivered
            .iter()
            .any(|delivery| delivery.shipment_id == freight
                && delivery.units == 15
                && delivery.traversed == ["market_bridge"]));
        assert_eq!(arrival.completed_batches[WORKSHOP]["recipe_iron_ingot"], 1);
        assert!(!ledger.cargo().contains_key(&freight));
        for _ in 0..14 {
            ledger.step_day(&[]).unwrap();
        }
        assert!(ask(ledger, WORKSHOP, ORE) < spike);
    }
    assert_eq!(restored, economy);
    assert_eq!(
        restored.ledger_digest().unwrap(),
        economy.ledger_digest().unwrap()
    );
}

#[test]
fn resolved_world_markets_cover_every_tier_and_use_authored_graph_ids() {
    let world = world();
    let economy = RegionalEconomy::from_settlements(world);
    assert_eq!(economy.markets().len(), world.settlements.len());
    for required in [
        SettlementTier::Capital,
        SettlementTier::Town,
        SettlementTier::Village,
    ] {
        assert!(world.settlements.iter().any(|site| site.tier == required));
    }
    for site in &world.settlements {
        let market = &economy.markets()[&site.id];
        assert_eq!(market.market_region_id, site.supply.market_region_id);
        assert!(market.commodity("grain").unwrap().flow.consumption_per_day > 0);
        assert!(market
            .commodities()
            .values()
            .any(|stock| stock.flow.production_per_day > 0));
        assert!(market
            .commodities()
            .values()
            .all(|stock| stock.stock <= stock.flow.capacity));
    }
    for corridor in &world.network.corridors {
        let anchored = &economy.transport().corridors()[&corridor.id];
        assert_eq!(
            (&anchored.from, &anchored.to),
            (&corridor.from_id, &corridor.to_id)
        );
        assert_eq!(anchored.has_bridge, corridor.bridge_count > 0);
    }
    assert!(economy
        .transport()
        .shortest_corridors(WORKSHOP, CROSSROADS, FreightMode::Shipping, 0)
        .is_some());
    let mut economy = economy;
    for _ in 0..10 {
        economy.step_day(&[]).unwrap();
    }
    for market in economy.markets().values() {
        for item in market.commodities().values() {
            assert!(item.stock <= item.flow.capacity);
            assert!(item.ask() <= u64::from(item.base_price_copper) * 4);
        }
    }
}

#[test]
fn blocked_bridge_reroutes_cargo_by_graph_and_flood_expiry_is_independent() {
    let mut economy = RegionalEconomy::from_settlements(&fixture());
    let id = economy
        .dispatch(ORIGIN, WORKSHOP, ORE, 12, FreightMode::Caravan)
        .unwrap();
    economy
        .step_day(&[FreightEvent::BridgeCollapsed("market_bridge".into())])
        .unwrap();
    let alternate = economy
        .transport()
        .shortest_corridors(ORIGIN, WORKSHOP, FreightMode::Caravan, economy.day())
        .unwrap();
    assert_eq!(alternate, ["lowland_road", "ridge_road"]);
    economy
        .step_day(&[FreightEvent::RoadFlooded {
            corridor_id: "lowland_road".into(),
            reopen_day: 4,
        }])
        .unwrap();
    assert!(economy.cargo()[&id].waiting);
    economy.step_day(&[]).unwrap();
    assert!(economy.cargo()[&id].waiting);
    let mut delivered = Vec::new();
    for _ in 0..4 {
        delivered.extend(economy.step_day(&[]).unwrap().delivered);
    }
    let receipt = delivered
        .iter()
        .find(|delivery| delivery.shipment_id == id)
        .unwrap();
    assert_eq!(receipt.traversed, alternate);
    assert_eq!(receipt.units, 12);
}

#[test]
fn shipping_closure_delays_stock_and_invalid_event_batches_are_atomic() {
    let mut economy = RegionalEconomy::from_settlements(&fixture());
    assert!(!economy.add_shipping_lane("invalid", ORIGIN, WORKSHOP, 1));
    assert!(economy.add_shipping_lane("coastal_test_lane", WORKSHOP, CROSSROADS, 2_000));
    let id = economy
        .dispatch(WORKSHOP, CROSSROADS, "herb", 2, FreightMode::Shipping)
        .unwrap();
    let paths = economy
        .transport()
        .shortest_corridors(WORKSHOP, CROSSROADS, FreightMode::Shipping, 0)
        .unwrap();
    let before = economy.ledger_digest().unwrap();
    assert!(economy
        .step_day(&[
            FreightEvent::BridgeCollapsed("market_bridge".into()),
            FreightEvent::BridgeCollapsed("ridge_road".into()),
        ])
        .is_err());
    assert_eq!(economy.ledger_digest().unwrap(), before);
    let conditions: Vec<_> = economy
        .transport()
        .corridors()
        .values()
        .filter(|edge| edge.mode == FreightMode::Shipping)
        .map(|edge| FreightEvent::ShippingClosed {
            corridor_id: edge.id.clone(),
            reopen_day: 3,
        })
        .collect();
    economy.step_day(&conditions).unwrap();
    assert!(economy.cargo()[&id].waiting);
    economy.step_day(&[]).unwrap();
    assert!(economy.cargo()[&id].waiting);
    let arrivals = economy.step_day(&[]).unwrap().delivered;
    let receipt = arrivals
        .iter()
        .find(|delivery| delivery.shipment_id == id)
        .unwrap();
    assert_eq!(receipt.traversed, paths);
    assert_eq!(receipt.units, 2);
}

#[test]
fn catalog_drop_resolution_covers_every_species_and_authored_part() {
    #[derive(serde::Deserialize)]
    struct Catalog {
        species: BTreeMap<String, TrophySpecies>,
        aliases: BTreeMap<String, String>,
    }
    let catalog: Catalog =
        serde_json::from_str(include_str!("../../../godot/data/trophy_catalog_v1.json")).unwrap();
    for (id, species) in &catalog.species {
        let death = resolve_regional_death(1, "coverage", id).unwrap();
        for part in &species.parts {
            assert!(death
                .items
                .iter()
                .any(|drop| drop.item_id == part.item_id && drop.quantity == part.quantity));
        }
        assert!(death.items.iter().all(|drop| {
            drop.quantity > 0
                && (regional_trophy_catalog().is_material(&drop.item_id)
                    || drop.item_id == BEAST_SINEW
                    || TIERED_ORES.contains(&drop.item_id.as_str()))
        }));
    }
    for (alias, canonical) in catalog.aliases {
        assert_eq!(
            resolve_regional_death(7, "alias", &alias).unwrap(),
            resolve_regional_death(7, "alias", &canonical).unwrap()
        );
    }
    for (species, required) in [
        ("wolf", "drop_meat_raw_cut"),
        ("frostfang_tundra_wolf", "drop_meat_prime_marbled"),
        ("avalanche_sabertooth", "drop_meat_gourmet_roastcut"),
        ("miasma_bonespike_newt", "drop_gland_venom_vial"),
        ("sandstone_boa", "drop_fang_curved_pair"),
        ("crystalback_burrow_beetle", "drop_carapace_chitin_shard"),
        ("greywing_stonebeast", "silver_ore"),
    ] {
        let death = resolve_regional_death(42, "tiered", species).unwrap();
        assert!(death.items.iter().any(|drop| drop.item_id == required));
    }
}

#[test]
fn recipes_require_stock_workstations_and_active_professions_and_repeat_for_mastery() {
    let mut economy = with_actor(RegionalEconomy::from_settlements(&fixture()));
    let recipe = "recipe_healing_draught";
    let before = economy.ledger_digest().unwrap();
    assert!(matches!(
        economy.craft(ACTOR, ORIGIN, recipe),
        Err(RegionalEconomyError::NoStation(_))
    ));
    assert!(matches!(
        economy.craft(ACTOR, WORKSHOP, recipe),
        Err(RegionalEconomyError::Stock(_))
    ));
    assert_eq!(economy.ledger_digest().unwrap(), before);
    economy.buy(ACTOR, WORKSHOP, "herb", 10).unwrap();
    economy.step_day(&[]).unwrap();
    economy.buy(ACTOR, WORKSHOP, "herb", 2).unwrap();
    for _ in 0..6 {
        economy.craft(ACTOR, WORKSHOP, recipe).unwrap();
    }
    let actor = economy.actor(ACTOR).unwrap();
    assert!(actor.roster.has_recipe_mastery("alchemist", recipe));
    assert_eq!(actor.roster.get_progress("alchemist").unwrap().xp, 210);
    assert_eq!(inv(&economy, "herb"), 0);
    assert_eq!(inv(&economy, "healing_draught"), 6);
    economy
        .roster_mut(ACTOR)
        .unwrap()
        .remove_secondary("alchemist");
    assert!(matches!(
        economy.craft(ACTOR, WORKSHOP, recipe),
        Err(RegionalEconomyError::Profession { .. })
    ));
    assert!(matches!(
        economy.craft(ACTOR, WORKSHOP, "recipe_tempered_blade"),
        Err(RegionalEconomyError::Profession { rank: 1, .. })
    ));

    for roll in ["hunt-1", "hunt-2"] {
        economy.claim_combat_loot(ACTOR, roll, "wolf").unwrap();
    }
    economy.buy(ACTOR, WORKSHOP, "timber", 3).unwrap();
    economy
        .craft(ACTOR, WORKSHOP, "recipe_leather_armor")
        .unwrap();
    economy
        .craft(ACTOR, WORKSHOP, "recipe_wooden_crate")
        .unwrap();
    economy.craft(ACTOR, WORKSHOP, "recipe_snare_trap").unwrap();
    for item in ["leather_armor", "wooden_crate", "hunting_trap"] {
        assert_eq!(inv(&economy, item), 1);
    }
    economy.buy(ACTOR, WORKSHOP, "herb", 2).unwrap();
    economy
        .craft(ACTOR, WORKSHOP, "recipe_bundle_herbs")
        .unwrap();
    assert_eq!(inv(&economy, "herb_bundle"), 1);
    for _ in 0..4 {
        economy.step_day(&[]).unwrap();
    }
    economy.buy(ACTOR, WORKSHOP, "trail_ration", 4).unwrap();
    economy
        .craft(ACTOR, WORKSHOP, "recipe_pack_trade_rations")
        .unwrap();
    assert_eq!(inv(&economy, "rations"), 4);
    assert_eq!(inv(&economy, "wooden_crate"), 0);
    let catalog = ProfessionCatalog::with_regional_economy();
    for recipe in regional_recipes().values() {
        assert!(catalog
            .get(recipe.profession())
            .unwrap()
            .unlocked_recipes
            .contains(&recipe.id));
    }
}

#[test]
fn finite_harvest_enters_stock_once_and_market_trades_conserve_cash() {
    let mut economy = with_actor(RegionalEconomy::from_settlements(&fixture()));
    let mut harvest = HarvestLedger::new();
    let mut vein = HarvestNode {
        node_id: "silver_vein".into(),
        kind: HarvestKind::Mining,
        region_id: ORIGIN.into(),
        item_id: "silver_ore".into(),
        unit_weight_g: 250,
        base_yield: 3,
        stock_remaining: 3,
        shelf_life_ticks: 200,
        base_temp_c_tenths: 180,
        min_safe_temp_c_tenths: 0,
        max_safe_temp_c_tenths: 400,
        bad_weather_delay_ticks: 0,
        owner_id: ACTOR.into(),
    };
    harvest
        .execute_harvest(
            "mine-1",
            &mut vein,
            ACTOR,
            true,
            3,
            &WeatherCondition::default(),
            50,
            false,
        )
        .unwrap();
    assert_eq!(vein.stock_remaining, 0);
    assert!(economy
        .claim_harvest(ACTOR, &harvest, "mine-1", 49)
        .is_err());
    assert_eq!(
        economy
            .claim_harvest(ACTOR, &harvest, "mine-1", 50)
            .unwrap()
            .quantity,
        3
    );
    assert!(economy
        .claim_harvest(ACTOR, &harvest, "mine-1", 50)
        .is_err());
    assert_eq!(
        economy
            .actor(ACTOR)
            .unwrap()
            .roster
            .get_progress("harvester")
            .unwrap()
            .xp,
        25
    );
    let cash = economy.actor(ACTOR).unwrap().copper + economy.markets()[WORKSHOP].cash_copper;
    let proceeds = economy.sell(ACTOR, WORKSHOP, "silver_ore", 3).unwrap();
    assert_eq!(stock(&economy, WORKSHOP, "silver_ore"), 3);
    let cost = economy.buy(ACTOR, WORKSHOP, "silver_ore", 3).unwrap();
    assert!(cost > proceeds);
    assert_eq!(
        economy.actor(ACTOR).unwrap().copper + economy.markets()[WORKSHOP].cash_copper,
        cash
    );
    assert_eq!(inv(&economy, "silver_ore"), 3);
    let before = economy.ledger_digest().unwrap();
    assert!(economy.sell(ACTOR, WORKSHOP, "silver_ore", 4).is_err());
    assert!(economy.buy(ACTOR, WORKSHOP, "silver_ore", 1).is_err());
    assert_eq!(economy.ledger_digest().unwrap(), before);
}
