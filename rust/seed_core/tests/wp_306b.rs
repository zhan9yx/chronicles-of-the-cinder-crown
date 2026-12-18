//! Acceptance test suite for M3 Wave 306 Seat 306B:
//! Factions, Diplomacy & Truce/Civil-War Hysteresis, Warfront Supply & Conserved Pools,
//! Starvation Retreat, Double-March Idempotency, Dormant Cross-Region Zero-Duplicate
//! Capture, and Private Contribution vs Public Ownership Separation.

use seed_core::campaign::{
    CampaignEngine, CampaignRegion, CaptureClaim, RegionActivity,
};
use seed_core::factions::{
    DiplomacyStance, FactionError, FactionRegistry, HysteresisConfig, PolityState,
    TerritorialClaim,
};
use seed_core::warfront::{
    FrontOrderKind, PopulationPools, SupplyState, WarfrontLedger, WarfrontRegion,
    WarfrontTransaction, plan_front, resolve_border_claims,
};
use seed_core::world_delta::RegionDeltaStore;
use seed_core::{INSTALLED_TICKETS, REGISTERED_CORE_MODULES};

#[test]
fn ticket_306b_is_auto_registered_by_build_rs() {
    assert!(
        INSTALLED_TICKETS.contains(&"306B"),
        "build.rs must auto-register 306B when factions.rs, warfront.rs, and campaign.rs exist"
    );
    assert!(
        REGISTERED_CORE_MODULES.contains(&("factions", "306B")),
        "factions must be registered under 306B"
    );
    assert!(
        REGISTERED_CORE_MODULES.contains(&("warfront", "306B")),
        "warfront must be registered under 306B"
    );
    assert!(
        REGISTERED_CORE_MODULES.contains(&("campaign", "306B")),
        "campaign must be registered under 306B"
    );
}

#[test]
fn trade_disruption_requisition_morale_split_civil_war_and_truce_hysteresis() {
    let config = HysteresisConfig::default();
    assert!(config.validate().is_ok());

    // Invalid hysteresis (enter <= exit) must be rejected.
    let bad_config = HysteresisConfig {
        war_enter_tension_pm: 500,
        war_exit_tension_pm: 500,
        ..HysteresisConfig::default()
    };
    assert!(matches!(
        bad_config.validate(),
        Err(FactionError::InvalidHysteresisBand { .. })
    ));

    let mut polity = match PolityState::new("polity_iron_crown", 200, 1000, 100) {
        Ok(p) => p,
        Err(err) => panic!("PolityState::new failed: {err}"),
    };

    // Escalate to War via tension >= 700.
    polity.tension_pm = 720;
    let r1 = match polity.advance_cycle(&config, 10) {
        Ok(r) => r,
        Err(err) => panic!("advance_cycle 1 failed: {err}"),
    };
    assert_eq!(r1.to_stance, DiplomacyStance::War);

    // Tension drops to 550 (between exit 400 and enter 700): hysteresis keeps polity in War (zero chatter).
    polity.tension_pm = 550;
    let r2 = match polity.advance_cycle(&config, 20) {
        Ok(r) => r,
        Err(err) => panic!("advance_cycle 2 failed: {err}"),
    };
    assert_eq!(r2.to_stance, DiplomacyStance::War);

    // Exhaustion reaches truce_enter_exhaustion (800) -> enters Truce.
    polity.war_exhaustion_pm = 820;
    let r3 = match polity.advance_cycle(&config, 30) {
        Ok(r) => r,
        Err(err) => panic!("advance_cycle 3 failed: {err}"),
    };
    assert_eq!(r3.to_stance, DiplomacyStance::Truce);

    // Tension rises back to 720 while exhaustion is still > 350: truce hysteresis prevents chatter back to War.
    polity.tension_pm = 720;
    let r4 = match polity.advance_cycle(&config, 40) {
        Ok(r) => r,
        Err(err) => panic!("advance_cycle 4 failed: {err}"),
    };
    assert_eq!(r4.to_stance, DiplomacyStance::Truce);

    // Trade disruption + heavy requisition drives morale_split >= 750 -> triggers CivilWar.
    polity.apply_trade_disruption(600);
    polity.apply_requisition(700, 50);
    assert!(polity.morale_split_pm >= config.civil_war_enter_split_pm);
    let r5 = match polity.advance_cycle(&config, 50) {
        Ok(r) => r,
        Err(err) => panic!("advance_cycle 5 failed: {err}"),
    };
    assert_eq!(r5.to_stance, DiplomacyStance::CivilWar);

    // Morale split drops to 500 (still > exit 450): stays in CivilWar.
    polity.morale_split_pm = 500;
    let r6 = match polity.advance_cycle(&config, 60) {
        Ok(r) => r,
        Err(err) => panic!("advance_cycle 6 failed: {err}"),
    };
    assert_eq!(r6.to_stance, DiplomacyStance::CivilWar);

    // Morale split drops to 420 (<= exit 450) -> exits CivilWar into Truce.
    polity.morale_split_pm = 420;
    let r7 = match polity.advance_cycle(&config, 70) {
        Ok(r) => r,
        Err(err) => panic!("advance_cycle 7 failed: {err}"),
    };
    assert_eq!(r7.to_stance, DiplomacyStance::Truce);

    // Low tension & low exhaustion -> Peace restores supply and decays trade disruption.
    polity.tension_pm = 200;
    polity.war_exhaustion_pm = 200;
    let supply_before_peace = polity.supply_stock;
    let disruption_before_peace = polity.trade_disruption_pm;
    let r8 = match polity.advance_cycle(&config, 80) {
        Ok(r) => r,
        Err(err) => panic!("advance_cycle 8 failed: {err}"),
    };
    assert_eq!(r8.to_stance, DiplomacyStance::Peace);
    assert!(r8.supply_recovered > 0);
    assert!(polity.supply_stock > supply_before_peace);
    assert!(polity.trade_disruption_pm < disruption_before_peace);
}

#[test]
fn plan_front_starvation_retreat_hysteresis_and_deterministic_border_claims() {
    let mut polity = match PolityState::new("polity_ember_league", 500, 1000, 100) {
        Ok(p) => p,
        Err(err) => panic!("PolityState::new failed: {err}"),
    };
    polity.stance = DiplomacyStance::War;

    let initial_pools = PopulationPools::new(120, 40, 30, 10);
    let total_pop = initial_pools.total();
    assert_eq!(total_pop, 200);

    let region = WarfrontRegion {
        region_id: "region_ash_pass".to_string(),
        cycle_id: 7,
        fallback_tile_id: "tile_ash_keep".to_string(),
        contested_tiles: vec!["tile_bridge_east".to_string(), "tile_ford_north".to_string()],
        pools: initial_pools,
    };

    // 1. Starvation retreat when effective supply drops below critical_retreat_threshold.
    let starving_supply = SupplyState {
        available_supply: 20,
        caravan_in_transit: 10,
        critical_retreat_threshold: 50,
        advance_min_supply: 160,
        consumption_per_garrison: 1,
    };
    let retreat_orders = plan_front(&polity, &region, &starving_supply, &[]);
    assert!(retreat_orders.starvation_retreat_triggered);
    assert_eq!(retreat_orders.settled_supply, 30);
    assert_eq!(
        retreat_orders.orders[0].kind,
        FrontOrderKind::SettleCaravanSupply
    );
    assert_eq!(
        retreat_orders.orders[1].kind,
        FrontOrderKind::StarvationRetreat
    );
    assert_eq!(retreat_orders.projected_pools.total(), total_pop);
    assert_eq!(retreat_orders.projected_pools.garrison, 60);
    assert_eq!(retreat_orders.projected_pools.refugee, 90);

    // 2. Hysteresis hold zone (supply >= critical_retreat_threshold but < advance_min_supply).
    let hold_supply = SupplyState {
        available_supply: 80,
        caravan_in_transit: 20,
        critical_retreat_threshold: 50,
        advance_min_supply: 160,
        consumption_per_garrison: 1,
    };
    let hold_orders = plan_front(&polity, &region, &hold_supply, &[]);
    assert!(!hold_orders.starvation_retreat_triggered);
    assert!(hold_orders
        .orders
        .iter()
        .any(|o| o.kind == FrontOrderKind::HoldLine));
    assert_eq!(hold_orders.projected_pools.total(), total_pop);

    // 3. Offensive march with deterministic border claim ordering (order-independent).
    let march_supply = SupplyState {
        available_supply: 200,
        caravan_in_transit: 60,
        critical_retreat_threshold: 50,
        advance_min_supply: 160,
        consumption_per_garrison: 1,
    };
    let claim_a = TerritorialClaim {
        claim_id: "clm_01".to_string(),
        claimant_polity_id: "polity_ember_league".to_string(),
        region_id: "region_ash_pass".to_string(),
        tile_id: "tile_bridge_east".to_string(),
        priority: 80,
        issued_tick: 100,
    };
    let claim_b = TerritorialClaim {
        claim_id: "clm_02".to_string(),
        claimant_polity_id: "polity_rival".to_string(),
        region_id: "region_ash_pass".to_string(),
        tile_id: "tile_bridge_east".to_string(),
        priority: 80,
        issued_tick: 105,
    };
    let claim_c = TerritorialClaim {
        claim_id: "clm_03".to_string(),
        claimant_polity_id: "polity_ember_league".to_string(),
        region_id: "region_ash_pass".to_string(),
        tile_id: "tile_ford_north".to_string(),
        priority: 90,
        issued_tick: 110,
    };

    let forward_orders = plan_front(
        &polity,
        &region,
        &march_supply,
        &[claim_a.clone(), claim_b.clone(), claim_c.clone()],
    );
    let reversed_orders = plan_front(&polity, &region, &march_supply, &[claim_c, claim_b, claim_a]);
    assert_eq!(forward_orders, reversed_orders);

    let march_count = forward_orders
        .orders
        .iter()
        .filter(|o| o.kind == FrontOrderKind::MarchCapture)
        .count();
    assert_eq!(march_count, 2);
    assert_eq!(forward_orders.projected_pools.total(), total_pop);
}

#[test]
fn conserved_pools_and_double_march_same_tile_settles_once() {
    let mut pools = PopulationPools::new(100, 50, 25, 0);
    let expected_total = pools.total();
    assert_eq!(expected_total, 175);

    assert!(pools.transfer_garrison_to_caravan(10).is_ok());
    assert!(pools.transfer_caravan_to_refugee(15).is_ok());
    assert!(pools.transfer_refugee_to_caravan(5).is_ok());
    assert!(pools.verify_conservation(expected_total).is_ok());
    assert_eq!(pools, PopulationPools::new(90, 50, 35, 0));

    let mut ledger = WarfrontLedger::new();
    let tx1 = WarfrontTransaction {
        tx_id: "tx_march_01".to_string(),
        cycle_id: 12,
        region_id: "region_ash_pass".to_string(),
        tile_id: "tile_bridge_east".to_string(),
        polity_id: "polity_ember_league".to_string(),
        committed_garrison: 40,
        casualties: 8,
        displaced_refugees: 12,
    };
    let tx2_dup = WarfrontTransaction {
        tx_id: "tx_march_02_dup".to_string(),
        ..tx1.clone()
    };

    let first = match ledger.settle_march(&tx1, &mut pools) {
        Ok(s) => s,
        Err(err) => panic!("first settle_march failed: {err}"),
    };
    assert!(first.settled);
    assert!(!first.was_duplicate);
    assert_eq!(first.applied_casualties, 8);
    assert_eq!(first.applied_refugees, 12);
    assert_eq!(pools, PopulationPools::new(70, 50, 47, 8));
    assert!(pools.verify_conservation(expected_total).is_ok());

    // Second march on exact same (cycle_id, tile_id) MUST be a strict no-op.
    let second = match ledger.settle_march(&tx2_dup, &mut pools) {
        Ok(s) => s,
        Err(err) => panic!("second settle_march failed: {err}"),
    };
    assert!(!second.settled);
    assert!(second.was_duplicate);
    assert_eq!(second.applied_casualties, 0);
    assert_eq!(second.applied_refugees, 0);
    assert_eq!(pools, PopulationPools::new(70, 50, 47, 8));
    assert_eq!(ledger.settled_count(), 1);
    assert!(pools.verify_conservation(expected_total).is_ok());
}

#[test]
fn dormant_cross_region_zero_duplicate_capture_and_private_public_split() {
    let mut factions = match FactionRegistry::new(HysteresisConfig::default()) {
        Ok(f) => f,
        Err(err) => panic!("FactionRegistry::new failed: {err}"),
    };

    let mut ember = match PolityState::new("polity_ember_league", 300, 1000, 120) {
        Ok(p) => p,
        Err(err) => panic!("polity_ember_league failed: {err}"),
    };
    ember.stance = DiplomacyStance::War;
    ember.tension_pm = 200;
    ember.war_exhaustion_pm = 200;
    ember.owned_tiles.insert("tile_ember_capital".to_string());

    let mut frost = match PolityState::new("polity_frost_march", 300, 1000, 120) {
        Ok(p) => p,
        Err(err) => panic!("polity_frost_march failed: {err}"),
    };
    frost.stance = DiplomacyStance::War;
    frost.tension_pm = 200;
    frost.war_exhaustion_pm = 200;
    frost.owned_tiles.insert("tile_dormant_keep".to_string());

    assert!(factions.register_polity(ember).is_ok());
    assert!(factions.register_polity(frost).is_ok());

    let mut campaign = CampaignEngine::new();
    assert!(campaign
        .register_region(CampaignRegion::active(
            "region_active_front",
            vec!["tile_border_gate".to_string()],
        ))
        .is_ok());
    assert!(campaign
        .register_region(CampaignRegion::dormant(
            "region_dormant_north",
            vec!["tile_dormant_keep".to_string()],
            100,
        ))
        .is_ok());

    let mut delta_store = RegionDeltaStore::new();
    let claims = vec![
        CaptureClaim {
            campaign_id: "camp_cinder_01".to_string(),
            cycle_id: 5,
            claim: TerritorialClaim {
                claim_id: "clm_active".to_string(),
                claimant_polity_id: "polity_ember_league".to_string(),
                region_id: "region_active_front".to_string(),
                tile_id: "tile_border_gate".to_string(),
                priority: 90,
                issued_tick: 500,
            },
            contributor_id: Some("player_warden".to_string()),
            contribution_credit: 250,
        },
        CaptureClaim {
            campaign_id: "camp_cinder_01".to_string(),
            cycle_id: 5,
            claim: TerritorialClaim {
                claim_id: "clm_dormant".to_string(),
                claimant_polity_id: "polity_ember_league".to_string(),
                region_id: "region_dormant_north".to_string(),
                tile_id: "tile_dormant_keep".to_string(),
                priority: 95,
                issued_tick: 505,
            },
            contributor_id: Some("player_warden".to_string()),
            contribution_credit: 400,
        },
    ];

    // Pass 1: resolves both active and dormant regions once.
    let pass1 = match campaign.resolve_cross_region_captures(
        "camp_cinder_01",
        5,
        510,
        &claims,
        &mut factions,
        &mut delta_store,
    ) {
        Ok(r) => r,
        Err(err) => panic!("pass 1 failed: {err}"),
    };
    assert_eq!(pass1.newly_annexed.len(), 2);
    assert_eq!(pass1.duplicate_captures_skipped, 0);
    assert_eq!(pass1.private_credits_recorded, 650);
    assert_eq!(campaign.settled_capture_count(), 2);

    // Wake dormant region after 3 days and replay the exact same claims -> ZERO duplicate capture!
    let was_dormant = match campaign.wake_dormant_region("region_dormant_north", 3) {
        Ok(w) => w,
        Err(err) => panic!("wake_dormant_region failed: {err}"),
    };
    assert!(was_dormant);
    assert_eq!(
        campaign
            .regions
            .get("region_dormant_north")
            .map(|r| r.activity),
        Some(RegionActivity::Active)
    );

    let pass2 = match campaign.resolve_cross_region_captures(
        "camp_cinder_01",
        5,
        520,
        &claims,
        &mut factions,
        &mut delta_store,
    ) {
        Ok(r) => r,
        Err(err) => panic!("pass 2 failed: {err}"),
    };
    assert!(pass2.newly_annexed.is_empty());
    assert_eq!(pass2.duplicate_captures_skipped, 2);
    assert_eq!(pass2.private_credits_recorded, 0);
    assert_eq!(campaign.settled_capture_count(), 2);

    // Verify public territory ownership belongs strictly to polities, never to player_warden.
    assert_eq!(
        factions.public_territory.owner_of("tile_dormant_keep"),
        Some("polity_ember_league")
    );
    assert_eq!(
        factions.public_territory.owner_of("tile_border_gate"),
        Some("polity_ember_league")
    );
    assert_eq!(
        factions
            .private_contributions
            .contributor_credit("player_warden", "polity_ember_league"),
        650
    );
    assert!(factions
        .transfer_public_tile("tile_border_gate", "player_warden")
        .is_err());

    // Reconcile truce/annexation: separation verified + supply restored on truce/peace.
    let reconciled = match campaign.reconcile_truce_and_annexation(
        "camp_cinder_01",
        530,
        &mut factions,
    ) {
        Ok(r) => r,
        Err(err) => panic!("reconcile failed: {err}"),
    };
    assert!(reconciled.private_public_separation_verified);
    assert_eq!(
        reconciled
            .public_tiles_by_polity
            .get("polity_ember_league"),
        Some(&3)
    );
    assert_eq!(
        reconciled
            .private_credits_by_contributor
            .get("player_warden"),
        Some(&650)
    );
    assert_eq!(reconciled.peace_supply_restored_polities.len(), 2);

    // RegionDeltaStore continuity anchor exists for both active and dormant regions.
    assert!(delta_store.read_continuity("region_active_front").is_some());
    assert!(delta_store.read_continuity("region_dormant_north").is_some());

    // Verify deterministic claim resolution directly on tie-break order.
    let winners = resolve_border_claims(&[claims[0].claim.clone(), claims[1].claim.clone()]);
    assert_eq!(winners.len(), 2);
}
