//! Wave 19 deterministic integration tests for the faction diplomacy, trade route
//! economy, and bounty board contract solver (`seed_core::faction_economy_contracts`).

use seed_core::daily_jobs::{SocietyWeather, WarAlert};
use seed_core::ecology_ai::ALL_WILD_MONSTER_SPECIES;
use seed_core::ecosystem_migration::CANONICAL_SUB_BIOMES;
use seed_core::faction_economy_contracts::{
    evaluate_polity_diplomacy, evaluate_polity_diplomacy_json, generate_bounty_board_contracts,
    generate_bounty_board_contracts_json, solve_trade_route_prices, solve_trade_route_prices_json,
    ActiveRouteEventHint, BilateralRelationSeed, BilateralTradeVolume, BilateralTreaty,
    BorderIncidentReport, BountyBoardRequest, BountyContractKind, BountyTier,
    CaravanDispatchStatus, DiplomacyTickInput, DiplomaticStance, DisruptedCorridorSignal,
    LairThreatSignal, PredatorOutbreakSignal, RouteDisruptionEvent, TradeCommodity,
    TradeRouteTickInput, CANONICAL_POLITIES, MAX_BOUNTY_CONTRACTS, MAX_CARAVAN_SAFETY_MODIFIER,
    MAX_TARIFF_MULTIPLIER, MIN_BOUNTY_CONTRACTS, MIN_CARAVAN_SAFETY_MODIFIER,
    MIN_TARIFF_MULTIPLIER,
};
use seed_core::world_event_scheduler::WorldEventKind;
use std::collections::{BTreeMap, BTreeSet};

fn find_pair<'a>(
    snapshot: &'a seed_core::faction_economy_contracts::DiplomacyMatrixSnapshot,
    a: &str,
    b: &str,
) -> &'a seed_core::faction_economy_contracts::BilateralDiplomacyState {
    let (lo, hi) = if a < b { (a, b) } else { (b, a) };
    let found = snapshot
        .relations
        .iter()
        .find(|r| r.polity_a == lo && r.polity_b == hi);
    assert!(found.is_some(), "missing bilateral pair {lo}::{hi}");
    match found {
        Some(v) => v,
        None => &snapshot.relations[0],
    }
}

#[test]
fn determinism_produces_byte_identical_json_and_permutation_invariance() {
    let mut threat_map = BTreeMap::new();
    threat_map.insert("commonwealth_copperanvil".to_string(), 0.72);
    threat_map.insert("marches_ironthorn".to_string(), 0.65);

    let dip_a = DiplomacyTickInput {
        world_seed: 20261227,
        day_index: 14,
        prior_relations: vec![
            BilateralRelationSeed {
                polity_a: "kingdom_morningstar".to_string(),
                polity_b: "kingdom_greyharbor_south".to_string(),
                relation_score: 0.15,
            },
            BilateralRelationSeed {
                polity_a: "commonwealth_copperanvil".to_string(),
                polity_b: "concord_emerald_bough".to_string(),
                relation_score: -0.30,
            },
        ],
        border_incidents: vec![
            BorderIncidentReport {
                polity_a: "marches_ironthorn".to_string(),
                polity_b: "kingdom_morningstar".to_string(),
                severity_01: 0.55,
                incident_count: 2,
            },
            BorderIncidentReport {
                polity_a: "concord_emerald_bough".to_string(),
                polity_b: "commonwealth_copperanvil".to_string(),
                severity_01: 0.40,
                incident_count: 1,
            },
        ],
        trade_volumes: vec![
            BilateralTradeVolume {
                polity_a: "kingdom_greyharbor_south".to_string(),
                polity_b: "concord_emerald_bough".to_string(),
                completed_caravans: 6,
                gold_volume: 1400.0,
            },
            BilateralTradeVolume {
                polity_a: "kingdom_morningstar".to_string(),
                polity_b: "concord_emerald_bough".to_string(),
                completed_caravans: 4,
                gold_volume: 900.0,
            },
        ],
        shared_monster_threat_01: threat_map.clone(),
        active_treaties: vec![BilateralTreaty {
            polity_a: "commonwealth_copperanvil".to_string(),
            polity_b: "marches_ironthorn".to_string(),
            treaty_bonus_01: 0.5,
        }],
    };

    let mut dip_b = dip_a.clone();
    dip_b.prior_relations.reverse();
    dip_b.border_incidents.reverse();
    dip_b.trade_volumes.reverse();
    dip_b.border_incidents[0].polity_a = "commonwealth_copperanvil".to_string();
    dip_b.border_incidents[0].polity_b = "concord_emerald_bough".to_string();

    let json_a = evaluate_polity_diplomacy_json(&serde_json::to_string(&dip_a).unwrap_or_default());
    let json_b = evaluate_polity_diplomacy_json(&serde_json::to_string(&dip_b).unwrap_or_default());
    assert!(json_a.is_ok());
    assert_eq!(json_a, json_b);

    let market_in = TradeRouteTickInput {
        world_seed: 20261227,
        day_index: 14,
        weather: SocietyWeather::Rain,
        is_ashfall: false,
        is_foggy: true,
        diplomacy: Some(evaluate_polity_diplomacy(&dip_a)),
        local_stock_ratios: BTreeMap::new(),
        local_demand_multipliers: BTreeMap::new(),
        route_disruptions: vec![RouteDisruptionEvent {
            corridor_id: "west_trade".to_string(),
            severity_01: 0.5,
            active_event: Some(WorldEventKind::CaravanAmbush),
        }],
        active_world_events: vec![ActiveRouteEventHint {
            sub_biome_id: "birch_sunlit_grove".to_string(),
            kind: WorldEventKind::WarbandRaidMarch,
            severity_01: 0.6,
        }],
    };
    let market_json_1 =
        solve_trade_route_prices_json(&serde_json::to_string(&market_in).unwrap_or_default());
    let market_json_2 =
        solve_trade_route_prices_json(&serde_json::to_string(&market_in).unwrap_or_default());
    assert!(market_json_1.is_ok());
    assert_eq!(market_json_1, market_json_2);

    let bounty_in = BountyBoardRequest {
        world_seed: 20261227,
        day_index: 14,
        polity_id: "hub_grand_freeport".to_string(),
        region_sub_biome_id: "coastal_saltmarsh_harbor".to_string(),
        danger_tier: 3,
        desired_count: Some(5),
        active_lair_threats: vec![LairThreatSignal {
            sub_biome_id: "mistfen_willow_mire".to_string(),
            family_id: "ghoul".to_string(),
            lair_tier: 3,
            raid_pressure_01: 0.78,
        }],
        predator_outbreaks: vec![PredatorOutbreakSignal {
            sub_biome_id: "ancient_dense_pinewood".to_string(),
            family_id: "wolf".to_string(),
            headcount: 14,
            threat_pressure_01: 0.70,
        }],
        disrupted_corridors: vec![DisruptedCorridorSignal {
            corridor_id: "west_trade".to_string(),
            sub_biome_id: "amber_canyon_badlands".to_string(),
            severity_01: 0.64,
            active_event: Some(WorldEventKind::CaravanAmbush),
        }],
        scarce_commodities: vec![TradeCommodity::MithrilIngot],
        active_world_events: vec![WorldEventKind::SideWellDeepBreach],
    };
    let bounty_json_1 =
        generate_bounty_board_contracts_json(&serde_json::to_string(&bounty_in).unwrap_or_default());
    let bounty_json_2 =
        generate_bounty_board_contracts_json(&serde_json::to_string(&bounty_in).unwrap_or_default());
    assert!(bounty_json_1.is_ok());
    assert_eq!(bounty_json_1, bounty_json_2);
}

#[test]
fn diplomacy_covers_all_canonical_polities_and_is_monotonic_under_raids_and_treaties() {
    let base = evaluate_polity_diplomacy(&DiplomacyTickInput {
        world_seed: 77,
        day_index: 5,
        ..DiplomacyTickInput::default()
    });
    assert_eq!(base.polities.len(), CANONICAL_POLITIES.len());
    assert_eq!(base.relations.len(), 15);
    assert!(base.most_hostile_pair.is_some());
    assert!(base.strongest_ally_pair.is_some());

    for rel in &base.relations {
        assert!(
            rel.tariff_multiplier >= MIN_TARIFF_MULTIPLIER
                && rel.tariff_multiplier <= MAX_TARIFF_MULTIPLIER,
            "tariff out of bounds: {}",
            rel.tariff_multiplier
        );
        assert!(
            rel.caravan_safety_modifier >= MIN_CARAVAN_SAFETY_MODIFIER
                && rel.caravan_safety_modifier <= MAX_CARAVAN_SAFETY_MODIFIER,
            "safety out of bounds: {}",
            rel.caravan_safety_modifier
        );
        assert_eq!(rel.embargo_active, rel.stance.is_embargo_active());
    }

    // Monotonicity sweep: escalating border raids strictly worsen relations and never reduce tariffs.
    let mut prev_score = f32::INFINITY;
    let mut prev_tariff = 0.0f32;
    let mut prev_safety = f32::INFINITY;
    for incidents in [0u32, 1, 2, 4, 8] {
        let mut inc_vec = Vec::new();
        if incidents > 0 {
            inc_vec.push(BorderIncidentReport {
                polity_a: "commonwealth_copperanvil".to_string(),
                polity_b: "concord_emerald_bough".to_string(),
                severity_01: 0.80,
                incident_count: incidents,
            });
        }
        let snap = evaluate_polity_diplomacy(&DiplomacyTickInput {
            world_seed: 77,
            day_index: 5,
            border_incidents: inc_vec,
            ..DiplomacyTickInput::default()
        });
        let pair = find_pair(&snap, "commonwealth_copperanvil", "concord_emerald_bough");
        assert!(pair.relation_score <= prev_score);
        assert!(pair.tariff_multiplier >= prev_tariff);
        assert!(pair.caravan_safety_modifier <= prev_safety);
        prev_score = pair.relation_score;
        prev_tariff = pair.tariff_multiplier;
        prev_safety = pair.caravan_safety_modifier;
    }

    let raided_snap = evaluate_polity_diplomacy(&DiplomacyTickInput {
        world_seed: 77,
        day_index: 5,
        border_incidents: vec![BorderIncidentReport {
            polity_a: "commonwealth_copperanvil".to_string(),
            polity_b: "concord_emerald_bough".to_string(),
            severity_01: 0.95,
            incident_count: 6,
        }],
        ..DiplomacyTickInput::default()
    });
    let raided_pair = find_pair(&raided_snap, "commonwealth_copperanvil", "concord_emerald_bough");
    assert!(matches!(
        raided_pair.stance,
        DiplomaticStance::Embargoed | DiplomaticStance::AtWar
    ));
    assert!(raided_pair.embargo_active);
    assert!(matches!(
        raided_pair.war_alert_hint,
        WarAlert::Alert | WarAlert::Raid
    ));

    // Trade treaty + fulfilled caravans + shared monster threat improve relations and lower tariffs.
    let mut threats = BTreeMap::new();
    threats.insert("commonwealth_copperanvil".to_string(), 0.80);
    threats.insert("marches_ironthorn".to_string(), 0.80);
    let treaty_snap = evaluate_polity_diplomacy(&DiplomacyTickInput {
        world_seed: 77,
        day_index: 5,
        trade_volumes: vec![BilateralTradeVolume {
            polity_a: "commonwealth_copperanvil".to_string(),
            polity_b: "marches_ironthorn".to_string(),
            completed_caravans: 12,
            gold_volume: 4200.0,
        }],
        shared_monster_threat_01: threats,
        active_treaties: vec![BilateralTreaty {
            polity_a: "commonwealth_copperanvil".to_string(),
            polity_b: "marches_ironthorn".to_string(),
            treaty_bonus_01: 0.90,
        }],
        ..DiplomacyTickInput::default()
    });
    let base_ally = find_pair(&base, "commonwealth_copperanvil", "marches_ironthorn");
    let boosted_ally = find_pair(&treaty_snap, "commonwealth_copperanvil", "marches_ironthorn");
    assert_eq!(boosted_ally.stance, DiplomaticStance::Allied);
    assert!(boosted_ally.relation_score > base_ally.relation_score);
    assert!(boosted_ally.tariff_multiplier < base_ally.tariff_multiplier);
    assert!(boosted_ally.caravan_safety_modifier > base_ally.caravan_safety_modifier);
    assert!(boosted_ally.shared_threat_bonus > 0.0);
    assert!(boosted_ally.trade_trust_bonus > 0.0);
}

#[test]
fn trade_routes_raise_prices_and_escorts_under_disruption_and_suspend_on_embargo() {
    let calm = solve_trade_route_prices(&TradeRouteTickInput {
        world_seed: 42,
        day_index: 3,
        weather: SocietyWeather::Clear,
        ..TradeRouteTickInput::default()
    });
    assert_eq!(calm.markets.len(), 6);
    assert_eq!(calm.corridor_statuses.len(), 8);
    assert_eq!(calm.caravans.len(), 8);
    for m in &calm.markets {
        assert_eq!(m.prices.len(), TradeCommodity::ALL.len());
        for p in &m.prices {
            assert!(p.unit_price_gold >= 1.0 && p.unit_price_gold.is_finite());
        }
    }

    let mut scarce_stocks = BTreeMap::new();
    let mut copper_stocks = BTreeMap::new();
    copper_stocks.insert(TradeCommodity::SaltedCod, 0.30);
    scarce_stocks.insert("commonwealth_copperanvil".to_string(), copper_stocks);

    let disrupted = solve_trade_route_prices(&TradeRouteTickInput {
        world_seed: 42,
        day_index: 3,
        weather: SocietyWeather::Storm,
        is_ashfall: true,
        is_foggy: false,
        local_stock_ratios: scarce_stocks,
        route_disruptions: vec![RouteDisruptionEvent {
            corridor_id: "west_trade".to_string(),
            severity_01: 0.72,
            active_event: Some(WorldEventKind::WarbandRaidMarch),
        }],
        active_world_events: vec![ActiveRouteEventHint {
            sub_biome_id: "amber_canyon_badlands".to_string(),
            kind: WorldEventKind::CaravanAmbush,
            severity_01: 0.85,
        }],
        ..TradeRouteTickInput::default()
    });

    assert!(disrupted.average_route_hazard_01 > calm.average_route_hazard_01);
    assert!(disrupted.disrupted_corridor_count >= 1);

    let calm_west = calm
        .corridor_statuses
        .iter()
        .find(|c| c.corridor_id == "west_trade");
    let bad_west = disrupted
        .corridor_statuses
        .iter()
        .find(|c| c.corridor_id == "west_trade");
    assert!(calm_west.is_some() && bad_west.is_some());
    if let (Some(cw), Some(bw)) = (calm_west, bad_west) {
        assert!(bw.effective_hazard_01 > cw.effective_hazard_01);
        assert!(bw.disruption_01 > cw.disruption_01);
    }

    let calm_cod = calm
        .markets
        .iter()
        .find(|m| m.polity_id == "commonwealth_copperanvil")
        .and_then(|m| m.prices.iter().find(|p| p.commodity == TradeCommodity::SaltedCod))
        .map(|p| p.unit_price_gold)
        .unwrap_or(0.0);
    let bad_cod = disrupted
        .markets
        .iter()
        .find(|m| m.polity_id == "commonwealth_copperanvil")
        .and_then(|m| m.prices.iter().find(|p| p.commodity == TradeCommodity::SaltedCod))
        .map(|p| p.unit_price_gold)
        .unwrap_or(0.0);
    assert!(bad_cod > calm_cod, "expected scarcity+disruption to lift salted_cod: {bad_cod} vs {calm_cod}");

    // Embargoed diplomacy suspends affected caravan corridor with empty manifest and zero escorts.
    let embargo_dip = evaluate_polity_diplomacy(&DiplomacyTickInput {
        world_seed: 42,
        day_index: 3,
        border_incidents: vec![BorderIncidentReport {
            polity_a: "commonwealth_copperanvil".to_string(),
            polity_b: "kingdom_greyharbor_south".to_string(),
            severity_01: 1.0,
            incident_count: 8,
        }],
        ..DiplomacyTickInput::default()
    });
    let embargo_market = solve_trade_route_prices(&TradeRouteTickInput {
        world_seed: 42,
        day_index: 3,
        diplomacy: Some(embargo_dip),
        ..TradeRouteTickInput::default()
    });
    let suspended_caravan = embargo_market
        .caravans
        .iter()
        .find(|c| c.corridor_id == "west_trade");
    assert!(suspended_caravan.is_some());
    if let Some(sc) = suspended_caravan {
        assert_eq!(sc.status, CaravanDispatchStatus::Suspended);
        assert_eq!(sc.escort_strength, 0);
        assert!(sc.cargo_manifest.is_empty());
    }
}

#[test]
fn bounty_board_grounds_biomes_species_tiers_and_rewards() {
    let valid_biomes: BTreeSet<&str> = CANONICAL_SUB_BIOMES.iter().copied().collect();
    let valid_species: BTreeSet<&str> = ALL_WILD_MONSTER_SPECIES.iter().map(|s| s.as_str()).collect();

    let rich = generate_bounty_board_contracts(&BountyBoardRequest {
        world_seed: 9001,
        day_index: 21,
        polity_id: "capital_ironthorn_frostgate".to_string(),
        region_sub_biome_id: "alpine_frost_ridge".to_string(),
        danger_tier: 4,
        desired_count: Some(6),
        active_lair_threats: vec![LairThreatSignal {
            sub_biome_id: "alpine_frost_ridge".to_string(),
            family_id: "troll".to_string(),
            lair_tier: 4,
            raid_pressure_01: 0.92,
        }],
        predator_outbreaks: vec![PredatorOutbreakSignal {
            sub_biome_id: "highland_windswept_larch".to_string(),
            family_id: "griffin".to_string(),
            headcount: 4,
            threat_pressure_01: 0.84,
        }],
        disrupted_corridors: vec![DisruptedCorridorSignal {
            corridor_id: "north_pass".to_string(),
            sub_biome_id: "steppe_windgrass_plateau".to_string(),
            severity_01: 0.72,
            active_event: Some(WorldEventKind::CaravanAmbush),
        }],
        scarce_commodities: vec![TradeCommodity::ArcaneCrystal, TradeCommodity::Timber],
        active_world_events: vec![WorldEventKind::ApexBeastTerritoryHunt],
    });

    assert_eq!(rich.polity_id, "marches_ironthorn");
    assert_eq!(rich.refresh_day, 22);
    assert!(
        rich.contracts.len() >= MIN_BOUNTY_CONTRACTS
            && rich.contracts.len() <= MAX_BOUNTY_CONTRACTS
    );
    assert_eq!(rich.highest_tier, BountyTier::Boss);

    let mut kinds = BTreeSet::new();
    for c in &rich.contracts {
        assert!(
            valid_biomes.contains(c.target_biome_id.as_str()),
            "invalid biome {}",
            c.target_biome_id
        );
        assert!(
            valid_species.contains(c.target_family_id.as_str()),
            "invalid species {}",
            c.target_family_id
        );
        assert!(c.reward_gold > 0);
        assert!(c.reputation_delta > 0);
        assert!(c.expires_day > 21);
        assert!(
            !c.title.contains(" \u{00b7} "),
            "forbidden spaced middot in {}",
            c.title
        );
        assert!(c.target_count >= 1);
        kinds.insert(c.kind);

        match c.tier {
            BountyTier::T1 => assert!((35..=80).contains(&c.reward_gold)),
            BountyTier::T2 => assert!((95..=170).contains(&c.reward_gold)),
            BountyTier::T3 => assert!((200..=340).contains(&c.reward_gold)),
            BountyTier::Boss => assert!((420..=750).contains(&c.reward_gold)),
        }
    }
    assert!(kinds.contains(&BountyContractKind::MonsterLairCull));
    assert!(kinds.contains(&BountyContractKind::BeastHunt));

    // Minimal empty request still clamps cleanly into 3..=6 valid ambient contracts.
    let minimal = generate_bounty_board_contracts(&BountyBoardRequest {
        desired_count: Some(1),
        region_sub_biome_id: "nonexistent_biome".to_string(),
        ..BountyBoardRequest::default()
    });
    assert_eq!(minimal.contracts.len(), MIN_BOUNTY_CONTRACTS);
    for c in &minimal.contracts {
        assert!(valid_biomes.contains(c.target_biome_id.as_str()));
        assert!(valid_species.contains(c.target_family_id.as_str()));
    }

    let capped = generate_bounty_board_contracts(&BountyBoardRequest {
        desired_count: Some(99),
        ..BountyBoardRequest::default()
    });
    assert_eq!(capped.contracts.len(), MAX_BOUNTY_CONTRACTS);
}

#[test]
fn json_wrappers_reject_malformed_and_empty_payloads_gracefully() {
    for bad in ["", "   ", "{not valid json", "[]", "{\"world_seed\":\"oops\"}"] {
        assert!(evaluate_polity_diplomacy_json(bad).is_err());
        assert!(solve_trade_route_prices_json(bad).is_err());
        assert!(generate_bounty_board_contracts_json(bad).is_err());
    }
}
