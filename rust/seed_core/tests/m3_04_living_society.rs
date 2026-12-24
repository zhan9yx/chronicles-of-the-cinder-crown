use seed_core::daily_jobs::{
    CraftDuty, DailyActivity, DutyHours, Occupation, ShopDuty, ShopLine, SocietyWeather, WarAlert,
};
use seed_core::dormant_region::{DormantRegionState, SocietyEventKind};
use seed_core::quest_graph::{QuestGraphRuntime, StoryAssetRegistry, StoryTopology, compile_story};
use seed_core::region_scheduler::{
    LivingSociety, RegionEventKind, RegionScheduler, RegionTier, RegionalGood, SocietyInput,
    SocietyRegion,
};
use seed_core::resident_authority::{ResidentPlace, ResidentRecord, ResidentSociety};
use seed_core::resident_protocol::ResidentPosition;
use seed_core::settlements::Plot;
use std::collections::BTreeMap;

const DAY: u64 = 1_440;

fn empty_quest_graph() -> QuestGraphRuntime {
    let topology: StoryTopology = serde_json::from_str(r#"{"quests":[]}"#).unwrap();
    QuestGraphRuntime::new(compile_story(&topology, &StoryAssetRegistry::default()).unwrap())
}

fn place(id: &str, x: f64) -> ResidentPlace {
    ResidentPlace {
        id: id.into(),
        position: ResidentPosition { x, y: 2.0, z: 0.0 },
    }
}

fn good(stock: u64, daily_supply: u64) -> RegionalGood {
    RegionalGood {
        stock,
        daily_supply,
        demand: 8,
        base_price_cp: 30,
        price_adjustment_bps: 0,
    }
}

fn region(neighbor: &str, x: f64) -> SocietyRegion {
    let mut region = SocietyRegion::new(
        place("shelter", x),
        place("market", x + 1.0),
        place("inn", x + 2.0),
        place("muster", x + 3.0),
    );
    region.neighbors.insert(neighbor.into());
    region.goods.extend([
        ("salt".into(), good(12, 5)),
        ("grain".into(), good(20, 4)),
        ("bread".into(), good(0, 0)),
    ]);
    region.staple_item = Some("grain".into());
    region.factions.insert("guild".into(), 12);
    region
}

fn fixture(tier: RegionTier) -> LivingSociety {
    let mut society = LivingSociety::default();
    society
        .register_region("harbor".into(), tier, region("hills", 0.0))
        .unwrap();
    society
        .register_region(
            "hills".into(),
            RegionTier::MidCoarseStep,
            region("harbor", 100.0),
        )
        .unwrap();
    for (id, occupation) in [
        ("baker", Occupation::Artisan),
        ("guard", Occupation::Guard),
        ("peddler", Occupation::Merchant),
        ("resident", Occupation::Townsfolk),
        ("visitor", Occupation::Traveler),
    ] {
        let dwelling = Plot {
            id: format!("{id}/lot"),
            kind: "cottage",
            position: [2.0, 3.0],
            half_extent: [4.0, 4.0],
            yaw_deg: 0.0,
        };
        let station = Plot {
            id: format!("{id}/station"),
            kind: "stall",
            position: [8.0, 3.0],
            ..dwelling.clone()
        };
        let home = ResidentPlace::from_plot(&dwelling, 2.0);
        let work = ResidentPlace::from_plot(&station, 2.0);
        let mut plan = ResidentSociety::new(17, id, "harbor", home.clone(), work, occupation, id);
        plan.relationships.insert("guard".into(), 25);
        plan.quest_duties
            .insert("deliver_letters".into(), place("guildhall", 20.0));
        if occupation == Occupation::Merchant {
            plan.shop = Some(ShopDuty {
                hours: DutyHours {
                    opens: 9,
                    closes: 16,
                },
                restock_every_hours: 3,
                lines: BTreeMap::from([(
                    "salt".into(),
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
                inputs: BTreeMap::from([("grain".into(), 2)]),
                output_item: "bread".into(),
                output_quantity: 3,
            });
        }
        society
            .register_resident(ResidentRecord::new(id, "guild", home.position).with_society(plan))
            .unwrap();
    }
    society
}

fn apply_inputs(society: &mut LivingSociety) {
    for (time, event) in [
        (
            530,
            SocietyInput::Weather {
                region: "harbor".into(),
                weather: SocietyWeather::Snow,
            },
        ),
        (
            615,
            SocietyInput::Weather {
                region: "harbor".into(),
                weather: SocietyWeather::Clear,
            },
        ),
        (
            775,
            SocietyInput::Rumor {
                region: "harbor".into(),
                id: "old_bridge".into(),
                confidence_bps: 9_600,
            },
        ),
        (
            DAY + 14,
            SocietyInput::Warfront {
                region: "harbor".into(),
                alert: WarAlert::Raid,
            },
        ),
        (
            DAY * 2 + 10,
            SocietyInput::PriceShock {
                region: "harbor".into(),
                item: "salt".into(),
                market: good(0, 2),
            },
        ),
        (
            DAY * 3 + 17,
            SocietyInput::Warfront {
                region: "harbor".into(),
                alert: WarAlert::Peace,
            },
        ),
    ] {
        society
            .queue_input(time, format!("event/{time}"), event)
            .unwrap();
    }
}

fn person<'a>(society: &'a LivingSociety, id: &str) -> &'a ResidentSociety {
    society
        .authority()
        .resident(id)
        .unwrap()
        .society
        .as_ref()
        .unwrap()
}

#[test]
fn active_minutes_and_dormant_chunks_have_identical_bytes_and_sha256() {
    let mut active = fixture(RegionTier::NearFineStep);
    let mut offline = fixture(RegionTier::FarDormantAggregate);
    apply_inputs(&mut active);
    apply_inputs(&mut offline);
    let end = DAY * 5 + 71;
    for minute in 1..=end {
        active.advance_until(minute);
    }
    for target in [527, 530, 591, DAY + 14, DAY * 3 + 1, end] {
        offline.advance_until(target);
    }
    assert_eq!(
        active.canonical_bytes().unwrap(),
        offline.canonical_bytes().unwrap()
    );
    assert_eq!(
        active.state_digest().unwrap(),
        offline.state_digest().unwrap()
    );
    let journal = &offline.region("harbor").unwrap().journal;
    for event in [
        SocietyEventKind::Restock,
        SocietyEventKind::Production,
        SocietyEventKind::Rumor,
        SocietyEventKind::FactionDrift,
        SocietyEventKind::Departure,
        SocietyEventKind::Arrival,
    ] {
        assert!(journal.totals[&event] > 0, "{event:?}");
    }
}

#[test]
fn checkpoint_roundtrip_keeps_future_events_and_chunk_invariance() {
    let mut live = fixture(RegionTier::FarDormantAggregate);
    apply_inputs(&mut live);
    live.advance_until(DAY * 2 + 7);
    let snapshot = serde_json::to_vec(&live).unwrap();
    let mut loaded: LivingSociety = serde_json::from_slice(&snapshot).unwrap();
    assert_eq!(snapshot, serde_json::to_vec(&loaded).unwrap());
    loaded.advance_until(DAY * 2 + 10);
    loaded.advance_until(DAY * 3 + 17);
    loaded.advance_until(DAY * 4 + 3);
    live.advance_until(DAY * 4 + 3);
    assert_eq!(
        serde_json::to_vec(&live).unwrap(),
        serde_json::to_vec(&loaded).unwrap()
    );
    assert_eq!(live.state_digest().unwrap(), loaded.state_digest().unwrap());
}

#[test]
fn shop_observes_operating_hours_regional_prices_and_finite_stock() {
    let mut society = fixture(RegionTier::NearFineStep);
    let mut wallet = 500;
    let mut bag = BTreeMap::new();
    society.advance_until(539);
    assert!(
        society
            .buy_at_stall("peddler", "salt", 1, &mut wallet, &mut bag)
            .is_err()
    );
    society.advance_until(540);
    let merchant = society.authority().resident("peddler").unwrap();
    assert!(merchant.shop_is_open());
    assert_eq!(merchant.inventory["salt"], 5);
    assert_eq!(society.region("harbor").unwrap().goods["salt"].stock, 7);
    let price = merchant.prices_cp["salt"];
    assert_eq!(
        society
            .buy_at_stall("peddler", "salt", 5, &mut wallet, &mut bag)
            .unwrap(),
        price * 5
    );
    assert_eq!(bag["salt"], 5);
    assert_eq!(wallet, 500 - price * 5);
    assert!(
        society
            .buy_at_stall("peddler", "salt", 1, &mut wallet, &mut bag)
            .is_err()
    );
    society
        .queue_input(
            700,
            "cost".into(),
            SocietyInput::PriceShock {
                region: "harbor".into(),
                item: "salt".into(),
                market: RegionalGood {
                    price_adjustment_bps: 30_000,
                    ..good(20, 0)
                },
            },
        )
        .unwrap();
    society.advance_until(720);
    assert_eq!(
        person(&society, "peddler").activity,
        DailyActivity::SeekSupplies
    );
    assert_eq!(society.region("harbor").unwrap().goods["salt"].stock, 20);
    society.advance_until(960);
    assert_eq!(
        person(&society, "peddler").activity,
        DailyActivity::CommuteHome
    );
}

#[test]
fn crafted_goods_and_inputs_are_conserved_across_market_delivery() {
    let mut society = fixture(RegionTier::NearFineStep);
    society.advance_until(480);
    let baker = society.authority().resident("baker").unwrap();
    assert_eq!(baker.inventory["bread"], 3);
    assert_eq!(society.region("harbor").unwrap().goods["grain"].stock, 18);
    assert_eq!(society.region("harbor").unwrap().goods["bread"].stock, 0);
    assert!(!society.deliver_craft_output("baker", 4));
    assert!(society.deliver_craft_output("baker", 2));
    assert_eq!(
        society.authority().resident("baker").unwrap().inventory["bread"],
        1
    );
    assert_eq!(society.region("harbor").unwrap().goods["bread"].stock, 2);
    society
        .queue_input(
            610,
            "crop_failure".into(),
            SocietyInput::PriceShock {
                region: "harbor".into(),
                item: "grain".into(),
                market: good(1, 0),
            },
        )
        .unwrap();
    society.advance_until(720);
    assert_eq!(
        person(&society, "baker").activity,
        DailyActivity::SeekSupplies
    );
    assert_eq!(society.region("harbor").unwrap().goods["grain"].stock, 1);
    assert_eq!(
        society.authority().resident("baker").unwrap().inventory["bread"],
        1
    );
}

#[test]
fn schedule_handles_roles_weather_and_quest_graph_flags() {
    let mut society = fixture(RegionTier::NearFineStep);
    let mut quest = empty_quest_graph();
    assert_eq!(person(&society, "resident").activity, DailyActivity::Sleep);
    society.advance_until(360);
    assert_eq!(
        person(&society, "resident").activity,
        DailyActivity::CommuteOut
    );
    society.advance_until(480);
    assert_eq!(person(&society, "resident").activity, DailyActivity::Work);
    assert_eq!(person(&society, "guard").activity, DailyActivity::Patrol);
    assert_eq!(person(&society, "visitor").activity, DailyActivity::Travel);
    society
        .queue_input(
            481,
            "rain".into(),
            SocietyInput::Weather {
                region: "harbor".into(),
                weather: SocietyWeather::Rain,
            },
        )
        .unwrap();
    society.advance_until(481);
    assert_eq!(
        person(&society, "resident").activity,
        DailyActivity::Shelter
    );
    assert_eq!(person(&society, "guard").activity, DailyActivity::Patrol);
    quest.record_consequence_hooks(None, Some("deliver_letters"));
    society.queue_quest_flags(483, &quest).unwrap();
    society.queue_quest_flags(483, &quest).unwrap();
    society
        .queue_input(
            482,
            "clear".into(),
            SocietyInput::Weather {
                region: "harbor".into(),
                weather: SocietyWeather::Clear,
            },
        )
        .unwrap();
    society.advance_until(483);
    assert_eq!(
        person(&society, "resident").activity,
        DailyActivity::QuestDuty
    );
    assert_eq!(person(&society, "resident").destination.id, "guildhall");
    society
        .queue_quest_flags(500, &empty_quest_graph())
        .unwrap();
    society.advance_until(1_200);
    assert_eq!(person(&society, "resident").activity, DailyActivity::Social);
    society.advance_until(1_320);
    assert_eq!(person(&society, "resident").activity, DailyActivity::Sleep);
}

#[test]
fn storm_displacement_and_raid_preserve_identity_home_and_wardrobe() {
    let mut society = fixture(RegionTier::FarDormantAggregate);
    let original = person(&society, "peddler").clone();
    society.advance_until(540);
    let stock = society
        .authority()
        .resident("peddler")
        .unwrap()
        .inventory
        .clone();
    society
        .queue_input(
            999,
            "raid".into(),
            SocietyInput::Warfront {
                region: "harbor".into(),
                alert: WarAlert::Raid,
            },
        )
        .unwrap();
    society
        .queue_input(
            DAY + 1,
            "storm".into(),
            SocietyInput::Weather {
                region: "harbor".into(),
                weather: SocietyWeather::Storm,
            },
        )
        .unwrap();
    society
        .queue_input(
            DAY + 2,
            "peace".into(),
            SocietyInput::Warfront {
                region: "harbor".into(),
                alert: WarAlert::Peace,
            },
        )
        .unwrap();
    society
        .queue_input(
            DAY * 2 + 2,
            "clear".into(),
            SocietyInput::Weather {
                region: "harbor".into(),
                weather: SocietyWeather::Clear,
            },
        )
        .unwrap();
    society.advance_until(DAY + 10);
    assert_eq!(society.scheduler().entity_region("peddler"), Some("hills"));
    assert_eq!(
        person(&society, "peddler").activity,
        DailyActivity::Evacuate
    );
    assert_eq!(
        society.authority().resident("peddler").unwrap().inventory,
        stock
    );
    assert_eq!(society.scheduler().entity_region("guard"), Some("harbor"));
    society.advance_until(DAY * 2);
    assert_eq!(society.scheduler().entity_region("peddler"), Some("hills"));
    society.advance_until(DAY * 3);
    assert!(society.set_region_tier("harbor", RegionTier::NearFineStep));
    assert_eq!(society.scheduler().entity_region("peddler"), Some("harbor"));
    assert!(society.scheduler().verify_single_identity_invariant());
    let returned = person(&society, "peddler");
    assert_eq!(returned.home, original.home);
    assert_eq!(returned.workplace, original.workplace);
    assert_eq!(returned.wardrobe_seed, original.wardrobe_seed);
    assert_eq!(returned.profession, original.profession);
    assert_eq!(returned.relationships, original.relationships);
}

#[test]
fn causal_budget_and_conflicting_inputs_do_not_duplicate_work() {
    let mut society = fixture(RegionTier::FarDormantAggregate);
    let input = SocietyInput::QuestFlag {
        flag: "deliver_letters".into(),
        enabled: true,
    };
    society
        .queue_input(16, "quest".into(), input.clone())
        .unwrap();
    society
        .queue_input(16, "quest".into(), input.clone())
        .unwrap();
    assert!(
        society
            .queue_input(
                16,
                "quest".into(),
                SocietyInput::QuestFlag {
                    flag: "deliver_letters".into(),
                    enabled: false,
                }
            )
            .is_err()
    );
    assert_eq!(society.advance_until(8 * DAY), 7 * DAY);
    assert_eq!(society.advance_until(8 * DAY), 8 * DAY);
    assert!(society.queue_input(16, "quest".into(), input).is_err());
    let state = society.state_digest().unwrap();
    society.advance_until(8 * DAY);
    society.advance_until(0);
    assert_eq!(state, society.state_digest().unwrap());
    assert_eq!(
        society.region("harbor").unwrap().journal.totals[&SocietyEventKind::WorldInput],
        1
    );
}

#[test]
fn coarse_region_steps_on_calendar_grid_and_tracks_partial_watermarks() {
    let mut scheduler = RegionScheduler::new(100, 50);
    scheduler.register_region("town", RegionTier::MidCoarseStep, 0);
    assert!(scheduler.advance_until(7).is_empty());
    assert_eq!(scheduler.watermark("town").unwrap().tick, 7);
    let emitted = scheduler.advance_until(54);
    assert_eq!(
        emitted
            .iter()
            .filter(|e| e.kind == RegionEventKind::CoarseStep)
            .map(|e| e.tick)
            .collect::<Vec<_>>(),
        [8, 16, 24, 32, 40, 48]
    );
    assert!(
        emitted
            .iter()
            .any(|e| e.kind == RegionEventKind::EconomicBoundary && e.tick == 50)
    );
    assert_eq!(scheduler.watermark("town").unwrap().tick, 54);
}

#[test]
fn old_resident_save_and_dormant_metric_rounding_remain_compatible() {
    let old = ResidentRecord::new("legacy", "guild", place("home", 0.0).position)
        .with_stock("salt", 7, 30);
    let bytes = serde_json::to_vec(&old).unwrap();
    let loaded: ResidentRecord = serde_json::from_slice(&bytes).unwrap();
    assert_eq!(bytes, serde_json::to_vec(&loaded).unwrap());
    assert_eq!(old.wardrobe_seed(), loaded.wardrobe_seed());
    assert!(loaded.shop_is_open());
    let mut each = DormantRegionState::new("harbor", 0);
    let mut bulk = each.clone();
    for _ in 0..7 {
        each.advance_dormant(DAY, DAY);
    }
    bulk.advance_dormant(7 * DAY, DAY);
    assert_eq!(
        serde_json::to_vec(&each).unwrap(),
        serde_json::to_vec(&bulk).unwrap()
    );
}

#[test]
fn wide_world_settlement_layouts_keep_connected_trade_neighbors() {
    use seed_core::settlements::{QualityTier, SettlementWorld};
    let world = SettlementWorld::resolve(17, QualityTier::from_code(0));
    let mut society = LivingSociety::default();
    society
        .register_settlement_world(&world, RegionTier::FarDormantAggregate)
        .unwrap();
    assert!(world.settlements.len() > 14);
    for settlement in &world.settlements {
        let regional = society.region(&settlement.id).unwrap();
        assert_eq!(
            society.scheduler().region_tier(&settlement.id),
            Some(RegionTier::FarDormantAggregate)
        );
        for produced in &settlement.supply.produces {
            assert_eq!(
                regional.goods[produced.as_str()].stock,
                u64::from(settlement.supply.storage_capacity)
            );
        }
    }
    for route in world.trade_routes.iter().filter(|route| route.connected) {
        assert!(
            society
                .region(&route.from_id)
                .unwrap()
                .neighbors
                .contains(&route.to_id)
        );
    }
    let bytes = society.canonical_bytes().unwrap();
    assert!(
        society
            .register_settlement_world(&world, RegionTier::NearFineStep)
            .is_err()
    );
    assert_eq!(bytes, society.canonical_bytes().unwrap());
}
