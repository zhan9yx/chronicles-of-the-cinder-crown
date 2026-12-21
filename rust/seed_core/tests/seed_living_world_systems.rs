//! Comprehensive integration tests verifying all activated living-world systems
//! in `SeedSession`:
//! 1. Universal food/dining buffs (`well_fed`, `warm_broth`, `frost_resist`) + weather/thermal
//!    propagation (`wet`, `chilled`, `warm_hearth`) with duration, stacking, blocking, and decay.
//! 2. Real fire-front seeding, burning, rain/water/bucket quenching -> steam generation,
//!    per-step `water_budget` synchronization, and idempotent `apply_fracture` salvage.
//! 3. Living 7-NPC society (time-of-day schedules, needs, daily jobs, episodic memories,
//!    affinity/relationships affecting both buy & sell market pricing, and rumor propagation).
//! 4. Primary + secondary professions (`blacksmith`, `cook`, `alchemist`, `hydro_engineering`),
//!    recipe validation, XP progression, and dynamic regional market supply/demand.
//! 5. Dynamic spatial/time/weather/wound ecology AI context, orthogonal Rank x CombatRole +
//!    SubTag taxonomy, and naming-authority-gated species evolution (`grant_evolution_name`).
//! 6. Full backwards-compatible command aliases for Godot callers.
//! 7. Bit-identical F5/F9 snapshot save/restore continuity across every newly activated system.

use seed_core::ecology_ai::EcologyIntent;
use seed_core::entity::{EntityId, TargetRef};
use seed_core::seed_session::SeedSession;
use seed_core::serde_json::{self, Value, json};
use seed_core::taxonomy::{CombatRole, Rank, SubTag};

fn dispatch(session: &mut SeedSession, cmd_id: &str, body: Value) -> Value {
    let raw = session.dispatch_command_with_id(cmd_id, &body.to_string());
    serde_json::from_str(&raw).expect("command response must be valid JSON")
}

#[test]
fn food_dining_buffs_and_weather_thermal_propagation() {
    let mut session = SeedSession::new_from_seed(2026_1001);
    session.bootstrap_playable_world(None);
    let player = TargetRef::Entity(EntityId(1));

    // 1. Dining with hearty warm broth (2 dishes) applies stacked well_fed + warm_broth buffs.
    let dine1 = dispatch(
        &mut session,
        "dine_broth_1",
        json!({
            "cmd": "record_dining",
            "serving_id": "srv_hearth_broth_01",
            "source": "cinder_tavern_kitchen",
            "payload_digest": "digest_broth_01",
            "dish_id": "hearth_warm_broth",
            "applied_dish_count": 2,
            "duration_ticks": 40
        }),
    );
    assert_eq!(dine1["ok"], Value::Bool(true));
    assert!(session.status_store.has_status(&player, "well_fed"));
    assert!(session.status_store.has_status(&player, "warm_broth"));

    let well_fed_stacks = session
        .status_store
        .instances()
        .iter()
        .find(|i| i.target == player && i.status_id == "well_fed")
        .map(|i| i.stacks)
        .unwrap_or(0);
    assert_eq!(
        well_fed_stacks, 2,
        "applied_dish_count=2 should produce 2 stacks of well_fed"
    );

    // Idempotent replay must NOT double-stack.
    let dine1_replay = dispatch(
        &mut session,
        "dine_broth_1",
        json!({
            "cmd": "record_dining",
            "serving_id": "srv_hearth_broth_01",
            "source": "cinder_tavern_kitchen",
            "payload_digest": "digest_broth_01",
            "dish_id": "hearth_warm_broth",
            "applied_dish_count": 2,
            "duration_ticks": 40
        }),
    );
    assert_eq!(dine1_replay["ok"], Value::Bool(true));
    assert_eq!(dine1_replay["replayed"], Value::Bool(true));
    let stacks_after_replay = session
        .status_store
        .instances()
        .iter()
        .find(|i| i.target == player && i.status_id == "well_fed")
        .map(|i| i.stacks)
        .unwrap_or(0);
    assert_eq!(stacks_after_replay, 2);

    // Verify world_state_json exposes active_buffs with real stat_mods.
    let state: Value = serde_json::from_str(&session.world_state_json()).expect("world_state");
    let active_buffs = state["active_buffs"]
        .as_array()
        .expect("active_buffs array");
    assert!(
        active_buffs
            .iter()
            .any(|b| b["status_id"] == "well_fed" && !b["stat_mods"].as_array().unwrap().is_empty()),
        "active_buffs must include well_fed with stat_mods"
    );

    // 2. While warm_broth is active, snow cold cannot apply chilled (blocked by warmth tag!).
    let wx_snow = dispatch(
        &mut session,
        "wx_snow_blocked",
        json!({"cmd": "set_weather", "weather": "snow"}),
    );
    assert_eq!(wx_snow["ok"], Value::Bool(true));
    session.step(500); // 10 ticks (still < 40 tick buff duration)
    assert!(
        !session.status_store.has_status(&player, "chilled"),
        "warm_broth warmth tag must block chilled during snow"
    );

    // 3. Advance past 40 ticks -> food buffs decay and expire, then snow applies chilled!
    session.step(2000); // +40 ticks -> tick 50
    assert!(
        !session.status_store.has_status(&player, "well_fed"),
        "well_fed should expire after duration"
    );
    assert!(
        !session.status_store.has_status(&player, "warm_broth"),
        "warm_broth should expire after duration"
    );
    assert!(
        session.status_store.has_status(&player, "chilled"),
        "once warmth food buff expires in snow, ambient cold must apply chilled"
    );

    // 4. Lighting the hearth brazier propagates warm_hearth, cancelling chilled!
    let light_hearth = dispatch(
        &mut session,
        "ignite_hearth_1",
        json!({"cmd": "fire_spell", "node_id": "hearth_brazier_01", "temp_c": 480.0}),
    );
    assert_eq!(light_hearth["ok"], Value::Bool(true));
    session.step(100); // 2 ticks
    assert!(
        session.status_store.has_status(&player, "warm_hearth"),
        "lit hearth brazier must propagate warm_hearth"
    );
    assert!(
        !session.status_store.has_status(&player, "chilled"),
        "warm_hearth must cancel chilled"
    );

    // 5. Frost-resist dining buff also applies cleanly.
    let dine_frost = dispatch(
        &mut session,
        "dine_frost_1",
        json!({
            "cmd": "record_dining",
            "serving_id": "srv_spiced_cider_01",
            "source": "hearth_bar",
            "payload_digest": "digest_cider_01",
            "dish_id": "frost_spiced_cider",
            "duration_ticks": 200
        }),
    );
    assert_eq!(dine_frost["ok"], Value::Bool(true));
    assert!(session.status_store.has_status(&player, "frost_resist"));

    // 6. Rain propagates wet automatically.
    let wx_rain = dispatch(
        &mut session,
        "wx_rain_1",
        json!({"cmd": "set_weather", "weather": "rain"}),
    );
    assert_eq!(wx_rain["ok"], Value::Bool(true));
    session.step(100);
    assert!(
        session.status_store.has_status(&player, "wet"),
        "rain weather must automatically apply wet status"
    );
}

#[test]
fn fire_front_rain_water_quench_steam_water_budget_and_fracture() {
    let mut session = SeedSession::new_from_seed(2026_1002);
    session.bootstrap_playable_world(None);

    // Clear weather first so fire front burns and spreads freely.
    dispatch(
        &mut session,
        "wx_clear_1",
        json!({"cmd": "set_weather", "weather": "clear"}),
    );

    // 1. Cast fire spell -> seeds real cellular fire_front cells.
    let fire = dispatch(
        &mut session,
        "cast_fire_1",
        json!({"cmd": "fire_spell", "node_id": "hearth_brazier_01", "temp_c": 520.0}),
    );
    assert_eq!(fire["ok"], Value::Bool(true));
    assert!(
        !session.fire_front.frontier_current().is_empty(),
        "fire_spell must seed active fire_front cells"
    );

    session.step(500); // 10 ticks of dry combustion
    assert!(
        session.fire_front.ledger().total_heat_released_j > 0.0,
        "active fire_front must release combustion heat across ticks"
    );

    // 2. Switch weather to rain -> actively extinguishes fire_front and generates steam!
    let steam_before_rain = session.steam_cloud_count;
    dispatch(
        &mut session,
        "wx_rain_extinguish",
        json!({"cmd": "set_weather", "weather": "rain"}),
    );
    session.step(2000); // 40 ticks of sustained rain
    assert_eq!(
        session.fire_front.frontier_current().len(),
        0,
        "sustained rain must actively extinguish cellular fire_front cells"
    );
    assert!(
        session.steam_cloud_count > steam_before_rain,
        "rain extinguishing fire must generate steam clouds"
    );

    // 3. Re-ignite fire front under clear weather, then quench with bucket_pour -> steam!
    dispatch(
        &mut session,
        "wx_clear_2",
        json!({"cmd": "set_weather", "weather": "clear"}),
    );
    let fire2 = dispatch(
        &mut session,
        "cast_fire_2",
        json!({"cmd": "cast_spell", "element": "fire", "temp_c": 500.0}),
    );
    assert_eq!(fire2["ok"], Value::Bool(true));
    assert!(!session.fire_front.frontier_current().is_empty());

    let scoop = dispatch(
        &mut session,
        "scoop_quench",
        json!({"cmd": "bucket_scoop", "from_id": "canal_basin", "to_id": "player_bucket", "liters": 6.0}),
    );
    assert_eq!(scoop["ok"], Value::Bool(true));

    let steam_before_pour = session.steam_cloud_count;
    let pour = dispatch(
        &mut session,
        "pour_quench",
        json!({"cmd": "bucket_pour", "from_id": "player_bucket", "to_id": "quench_trough", "liters": 6.0}),
    );
    assert_eq!(pour["ok"], Value::Bool(true));
    assert!(
        pour["result"]["quenched_fire_cells"].as_u64().unwrap_or(0) > 0,
        "bucket_pour must quench active fire_front cells"
    );
    assert!(
        session.steam_cloud_count > steam_before_pour,
        "bucket_pour quenching fire must produce steam"
    );
    assert_eq!(session.fire_front.frontier_current().len(), 0);

    // 4. Water spell also quenches fire front into steam.
    dispatch(
        &mut session,
        "cast_fire_3",
        json!({"cmd": "fire_spell", "temp_c": 480.0}),
    );
    assert!(!session.fire_front.frontier_current().is_empty());
    let steam_before_wspell = session.steam_cloud_count;
    let wspell = dispatch(
        &mut session,
        "cast_water_quench",
        json!({"cmd": "water_spell", "liters": 5.0}),
    );
    assert_eq!(wspell["ok"], Value::Bool(true));
    assert!(session.steam_cloud_count > steam_before_wspell);
    assert_eq!(session.fire_front.frontier_current().len(), 0);

    // 5. Verify water_budget is strictly synchronized and conserved with fluid_ledger.
    assert_eq!(session.water_budget.conservation_error_mg(), 0);
    assert!(session.fluid_ledger.mass_conservation_error() <= 1e-12);
    let canal_l = session
        .fluid_ledger
        .get_container("canal_basin")
        .expect("canal_basin")
        .volume_liters;
    let wb_canal_mg = session
        .water_budget
        .get_store("canal_basin")
        .expect("water_budget canal_basin")
        .mass_mg;
    let expected_mg = (canal_l * 1_000_000.0).round() as i64;
    assert!(
        (wb_canal_mg - expected_mg).abs() <= 2_000,
        "water_budget canal mass ({wb_canal_mg}) must match fluid_ledger ({expected_mg})"
    );

    // 6. Verify apply_fracture + idempotent fracture_guard salvage + heavy spell fracture.
    let frac1 = dispatch(
        &mut session,
        "fracture_1",
        json!({"cmd": "apply_fracture", "edit_revision": 501}),
    );
    assert_eq!(frac1["ok"], Value::Bool(true));
    assert_eq!(frac1["result"]["conserved"], Value::Bool(true));
    assert_eq!(frac1["result"]["duplicate_suppressed"], Value::Bool(false));
    let stone_after_1 = session
        .player_inventory
        .get("stone_salvage")
        .copied()
        .unwrap_or(0);
    assert!(stone_after_1 > 0, "fracture must award stone_salvage");

    // Duplicate edit_revision must be suppressed cleanly with zero extra salvage!
    let frac1_dup = dispatch(
        &mut session,
        "fracture_1_dup",
        json!({"cmd": "apply_fracture", "edit_revision": 501}),
    );
    assert_eq!(frac1_dup["ok"], Value::Bool(true));
    assert_eq!(frac1_dup["result"]["duplicate_suppressed"], Value::Bool(true));
    assert_eq!(
        session.player_inventory.get("stone_salvage").copied().unwrap_or(0),
        stone_after_1,
        "duplicate edit_revision must never double-drop fracture salvage"
    );

    // Heavy spell triggers structural fracture too.
    let heavy = dispatch(
        &mut session,
        "cast_heavy_fracture",
        json!({
            "cmd": "cast_spell",
            "element": "ice",
            "heavy_impact": true,
            "fracture_revision": 502
        }),
    );
    assert_eq!(heavy["ok"], Value::Bool(true));
    assert_eq!(heavy["result"]["fracture"]["conserved"], Value::Bool(true));
    assert!(
        session.player_inventory.get("stone_salvage").copied().unwrap_or(0) > stone_after_1
    );
}

#[test]
fn living_npc_society_schedules_memory_affinity_pricing_and_rumors() {
    let mut session = SeedSession::new_from_seed(2026_1003);
    session.bootstrap_playable_world(None);

    // 1. All 7 town NPCs are registered and exposed in npc_schedules.
    assert_eq!(session.npc_roster.len(), 7);
    let state0: Value = serde_json::from_str(&session.world_state_json()).expect("state0");
    assert_eq!(state0["npc_schedules"].as_array().unwrap().len(), 7);

    // 2. Verify all 4 diurnal schedules across the day.
    for (hour, expected_sched, expected_bren_act) in [
        (8.0, "morning_forge", "stoking_forge"),
        (14.0, "market_hours", "forging_orders"),
        (20.0, "evening_tavern", "tavern_hearth_chat"),
        (1.0, "night_rest", "sleeping_quarters"),
    ] {
        let adv = dispatch(
            &mut session,
            &format!("adv_h_{}", hour as u32),
            json!({"cmd": "advance_time_of_day", "target_hour": hour}),
        );
        assert_eq!(adv["ok"], Value::Bool(true));
        let bren = session
            .npc_roster
            .get("npc_blacksmith_bren")
            .expect("Bren");
        assert_eq!(bren.current_schedule, expected_sched);
        assert_eq!(bren.current_activity, expected_bren_act);
    }

    // Move to evening_tavern (20:00) so rumors actively propagate among socializing NPCs!
    dispatch(
        &mut session,
        "adv_evening_rumors",
        json!({"cmd": "advance_time_of_day", "target_hour": 20.0}),
    );
    // Run 40 ticks (2000ms) so both auto-mill ("hydro_mill_booming") and tavern rumor relays fire.
    session.step(4000);

    let state_rumors: Value = serde_json::from_str(&session.world_state_json()).expect("rumors");
    let rumors = state_rumors["npc_rumors"]
        .as_array()
        .expect("npc_rumors array");
    assert!(
        rumors.iter().any(|r| {
            r["event"] == "redsand_frilldrake_sighting" && r["hop"].as_u64().unwrap_or(0) >= 1
        }),
        "redsand_frilldrake_sighting must propagate to other town NPCs with hop >= 1"
    );

    // 3. Verify player memories & affinity measurably improve BOTH buy discounts and sell payouts!
    // Baseline buy from Bren at neutral affinity.
    let buy_low = dispatch(
        &mut session,
        "buy_bren_neutral",
        json!({
            "cmd": "trade_buy",
            "npc_id": "npc_blacksmith_bren",
            "item_id": "iron_ingot",
            "quantity": 1
        }),
    );
    assert_eq!(buy_low["ok"], Value::Bool(true));
    let unit_price_neutral = buy_low["result"]["unit_price_copper"]
        .as_u64()
        .expect("neutral buy price");

    // Build strong friendship with Bren via gifts + quest turn-in (recorded in MemoryStore & AffinityStore).
    for i in 0..3 {
        let gift = dispatch(
            &mut session,
            &format!("gift_bren_{i}"),
            json!({
                "cmd": "give_gift",
                "npc_id": "npc_blacksmith_bren",
                "item_id": "wheat_grain",
                "affinity_delta": 0.30,
                "trust_delta": 0.25
            }),
        );
        assert_eq!(gift["ok"], Value::Bool(true));
    }
    assert!(
        !session
            .npc_memories
            .entries_for_owner(&session.scope.world, "npc_blacksmith_bren")
            .is_empty(),
        "Bren must retain witnessed episodic memories of player gifts/trades"
    );
    assert!(
        session
            .relationships
            .get(&session.scope.world, "npc_blacksmith_bren", "player")
            .is_some_and(|e| e.affinity > 0.6),
        "directional RelationshipGraph must reflect improved affinity"
    );

    // Restock iron_ingot stock to isolate pure affinity pricing discount.
    if let Some(m) = session
        .economy
        .get_market_mut(seed_core::economy::DEFAULT_MARKET_REGION_ID)
    {
        if let Some(g) = m.goods.get_mut("iron_ingot") {
            g.stock = 6;
        }
    }
    let buy_high = dispatch(
        &mut session,
        "buy_bren_friendly",
        json!({
            "cmd": "trade_buy",
            "npc_id": "npc_blacksmith_bren",
            "item_id": "iron_ingot",
            "quantity": 1
        }),
    );
    assert_eq!(buy_high["ok"], Value::Bool(true));
    let unit_price_friendly = buy_high["result"]["unit_price_copper"]
        .as_u64()
        .expect("friendly buy price");
    assert!(
        unit_price_friendly < unit_price_neutral,
        "higher NPC affinity must lower buy price ({unit_price_friendly} < {unit_price_neutral})"
    );

    // Now test dynamic sell pricing with Selene: neutral vs friendly affinity!
    session
        .player_inventory
        .insert("quenched_blade".to_string(), 4);
    let sell_neutral = dispatch(
        &mut session,
        "sell_selene_neutral",
        json!({
            "cmd": "trade_sell",
            "npc_id": "npc_harbor_merchant_selene",
            "item_id": "quenched_blade",
            "quantity": 1
        }),
    );
    assert_eq!(sell_neutral["ok"], Value::Bool(true));
    let payout_neutral = sell_neutral["result"]["unit_price_copper"]
        .as_u64()
        .expect("neutral sell payout");

    for i in 0..3 {
        dispatch(
            &mut session,
            &format!("gift_selene_{i}"),
            json!({
                "cmd": "give_gift",
                "npc_id": "npc_harbor_merchant_selene",
                "affinity_delta": 0.30,
                "trust_delta": 0.20
            }),
        );
    }
    // Keep market demand/stock equal to isolate affinity payout boost.
    if let Some(m) = session
        .economy
        .get_market_mut(seed_core::economy::DEFAULT_MARKET_REGION_ID)
    {
        if let Some(g) = m.goods.get_mut("quenched_blade") {
            g.stock = 3;
            g.demand_factor = 1.15;
        }
    }
    let sell_friendly = dispatch(
        &mut session,
        "sell_selene_friendly",
        json!({
            "cmd": "trade_sell",
            "npc_id": "npc_harbor_merchant_selene",
            "item_id": "quenched_blade",
            "quantity": 1
        }),
    );
    assert_eq!(sell_friendly["ok"], Value::Bool(true));
    let payout_friendly = sell_friendly["result"]["unit_price_copper"]
        .as_u64()
        .expect("friendly sell payout");
    assert!(
        payout_friendly > payout_neutral,
        "higher NPC affinity must raise sell payout ({payout_friendly} > {payout_neutral})"
    );
}

#[test]
fn professions_recipe_validation_and_dynamic_economy() {
    let mut session = SeedSession::new_from_seed(2026_1004);
    session.bootstrap_playable_world(None);

    // 1. Primary + secondary professions active.
    assert_eq!(
        session.professions.primary_profession.as_deref(),
        Some("blacksmith")
    );
    assert!(session.professions.has_profession("cook"));
    assert!(session.professions.has_profession("alchemist"));
    assert!(session.professions.has_profession("hydro_engineering"));

    // 2. Crafting unlocked recipes across all 4 active professions succeeds & grants XP.
    for (cmd_id, recipe, expected_out, expected_prof) in [
        ("craft_bs", "recipe_iron_ingot", "iron_ingot", "blacksmith"),
        ("craft_ck", "hearth_bread", "hearth_bread", "cook"),
        ("craft_al", "recipe_healing_draught", "healing_draught", "alchemist"),
        ("craft_he", "recipe_brass_gear", "brass_gear", "hydro_engineering"),
    ] {
        let res = dispatch(
            &mut session,
            cmd_id,
            json!({"cmd": "craft_item", "recipe_id": recipe}),
        );
        assert_eq!(res["ok"], Value::Bool(true), "recipe {recipe} should craft");
        assert_eq!(res["result"]["output_item"], expected_out);
        assert_eq!(res["result"]["profession_id"], expected_prof);
        assert!(res["result"]["profession_xp"].as_u64().unwrap_or(0) > 0);
    }
    assert!(session.professions.high_water_xp() >= 135);

    // 3. Locked recipe (`recipe_survey_scroll`, requires `cartographer`) is rejected cleanly!
    let wheat_before = session
        .player_inventory
        .get("wheat_grain")
        .copied()
        .unwrap_or(0);
    let locked = dispatch(
        &mut session,
        "craft_locked_scroll",
        json!({"cmd": "craft_item", "recipe_id": "recipe_survey_scroll"}),
    );
    assert_eq!(locked["ok"], Value::Bool(false));
    assert_eq!(locked["code"], "not_authorized");
    assert_eq!(locked["path"], "craft.profession_recipe_locked");
    assert_eq!(
        session
            .player_inventory
            .get("wheat_grain")
            .copied()
            .unwrap_or(0),
        wheat_before,
        "rejected locked craft must not consume ingredients"
    );

    // 4. Learn `cartographer` secondary profession -> now `recipe_survey_scroll` succeeds!
    let learn = dispatch(
        &mut session,
        "learn_carto",
        json!({"cmd": "learn_profession", "profession_id": "cartographer", "slot": "secondary"}),
    );
    assert_eq!(learn["ok"], Value::Bool(true));
    let unlocked_craft = dispatch(
        &mut session,
        "craft_unlocked_scroll",
        json!({"cmd": "craft_item", "recipe_id": "recipe_survey_scroll"}),
    );
    assert_eq!(unlocked_craft["ok"], Value::Bool(true));
    assert_eq!(unlocked_craft["result"]["output_item"], "survey_scroll");
}

#[test]
fn dynamic_ecology_context_taxonomy_and_evolution_naming_gate() {
    let mut session = SeedSession::new_from_seed(2026_1005);
    session.bootstrap_playable_world(None);

    // 1. Verify orthogonal Rank x CombatRole + SubTag coverage across spawned wilds encounters.
    let tactician = session
        .ecology_creatures
        .get("creature_goblin_tactician_01")
        .expect("goblin tactician");
    assert_eq!(tactician.taxonomy.rank, Rank::Elite);
    assert_eq!(tactician.taxonomy.role, CombatRole::Ranger);
    assert!(tactician.taxonomy.has_sub_tag(&SubTag::Strategist));

    let drake = session
        .ecology_creatures
        .get("creature_redsand_drake_01")
        .expect("redsand drake");
    assert_eq!(drake.taxonomy.rank, Rank::Boss);
    assert_eq!(drake.taxonomy.role, CombatRole::Mage);
    assert!(drake.taxonomy.has_sub_tag(&SubTag::Commander));

    let heron = session
        .ecology_creatures
        .get("creature_canal_heron_01")
        .expect("canal heron");
    assert_eq!(heron.taxonomy.rank, Rank::Minion);
    assert_eq!(heron.taxonomy.role, CombatRole::None);

    // 2. Nocturnal predator rests by day (12:00) and patrols/hunts by night (01:00).
    dispatch(
        &mut session,
        "wx_clear_eco",
        json!({"cmd": "set_weather", "weather": "clear"}),
    );
    dispatch(
        &mut session,
        "time_noon",
        json!({"cmd": "advance_time_of_day", "target_hour": 12.0}),
    );
    session.step(500); // 10 ticks -> fires ecology tick at noon
    let wolf_day_intent = session
        .ecology_creatures
        .get("creature_ash_wolf_01")
        .expect("wolf")
        .last_intent;
    assert_eq!(
        wolf_day_intent,
        EcologyIntent::SleepRest,
        "nocturnal ash wolf must sleep/rest during clear midday"
    );

    dispatch(
        &mut session,
        "time_midnight",
        json!({"cmd": "advance_time_of_day", "target_hour": 1.0}),
    );
    session.step(500); // 10 ticks -> fires ecology tick at night
    let wolf_night_intent = session
        .ecology_creatures
        .get("creature_ash_wolf_01")
        .expect("wolf")
        .last_intent;
    assert_ne!(
        wolf_night_intent,
        EcologyIntent::SleepRest,
        "nocturnal ash wolf must awaken and hunt/patrol/rally at night"
    );

    // 3. Rain -> non-aquatic creature seeks shelter while aquatic heron does NOT.
    dispatch(
        &mut session,
        "wx_rain_eco",
        json!({"cmd": "set_weather", "weather": "rain"}),
    );
    session.step(500);
    let bear_rain_intent = session
        .ecology_creatures
        .get("creature_mossback_bear_01")
        .expect("bear")
        .last_intent;
    assert_eq!(
        bear_rain_intent,
        EcologyIntent::SeekShelterRain,
        "non-aquatic bear must seek shelter during rain"
    );
    let heron_rain_intent = session
        .ecology_creatures
        .get("creature_canal_heron_01")
        .expect("heron")
        .last_intent;
    assert_ne!(
        heron_rain_intent,
        EcologyIntent::SeekShelterRain,
        "aquatic canal heron must not seek rain shelter"
    );

    // 4. Wounded creature flees!
    dispatch(
        &mut session,
        "wx_clear_wound",
        json!({"cmd": "set_weather", "weather": "clear"}),
    );
    let wound = dispatch(
        &mut session,
        "wound_wolf",
        json!({"cmd": "set_creature_hp", "actor_id": "creature_ash_wolf_01", "hp01": 0.20}),
    );
    assert_eq!(wound["ok"], Value::Bool(true));
    session.step(500);
    assert_eq!(
        session
            .ecology_creatures
            .get("creature_ash_wolf_01")
            .expect("wolf")
            .last_intent,
        EcologyIntent::Flee,
        "critically wounded creature must flee"
    );

    // 5. Healthy pack wolves rally with SoundAlarmHowl when combat threat erupts!
    dispatch(
        &mut session,
        "heal_wolf",
        json!({"cmd": "set_creature_hp", "actor_id": "creature_ash_wolf_01", "hp01": 1.0}),
    );
    dispatch(
        &mut session,
        "combat_rally_start",
        json!({"cmd": "combat_start", "mode": "realtime"}),
    );
    session.step(500);
    assert_eq!(
        session
            .ecology_creatures
            .get("creature_ash_wolf_01")
            .expect("wolf")
            .last_intent,
        EcologyIntent::SoundAlarmHowl,
        "healthy pack wolf with nearby packmate under threat must sound alarm howl"
    );

    // 6. Naming-authority-gated species evolution (`grant_evolution_name`).
    let denied = dispatch(
        &mut session,
        "evo_denied",
        json!({
            "cmd": "grant_evolution_name",
            "actor_id": "creature_ash_wolf_01",
            "to_species": "dire_ash_wolf",
            "assigned_name": "Cinderfang",
            "namer_id": "unprivileged_peasant"
        }),
    );
    assert_eq!(denied["ok"], Value::Bool(false));
    assert_eq!(denied["code"], "not_authorized");
    assert_eq!(
        session
            .ecology_creatures
            .get("creature_ash_wolf_01")
            .expect("wolf")
            .taxonomy
            .species_id,
        "ash_wolf",
        "unauthorized naming must leave creature species unchanged"
    );

    let granted = dispatch(
        &mut session,
        "evo_granted",
        json!({
            "cmd": "grant_evolution_name",
            "actor_id": "creature_ash_wolf_01",
            "to_species": "dire_ash_wolf",
            "assigned_name": "Cinderfang",
            "namer_id": "sovereign_namer"
        }),
    );
    assert_eq!(granted["ok"], Value::Bool(true));
    let evolved = session
        .ecology_creatures
        .get("creature_ash_wolf_01")
        .expect("evolved wolf");
    assert_eq!(evolved.taxonomy.species_id, "dire_ash_wolf");
    assert_eq!(evolved.given_name.as_deref(), Some("Cinderfang"));
    assert_eq!(evolved.taxonomy.rank, Rank::Elite);
}

#[test]
fn backwards_compatible_command_aliases_all_succeed() {
    let mut session = SeedSession::new_from_seed(2026_1006);
    session.bootstrap_playable_world(None);

    let commands: Vec<(&str, Value)> = vec![
        ("al_sluice_close", json!({"cmd": "set_sluice", "open": false})),
        ("al_sluice_open", json!({"cmd": "set_sluice", "open": true})),
        ("al_combat_mode", json!({"cmd": "toggle_combat_mode", "turn_based": true})),
        ("al_craft", json!({"cmd": "craft", "recipe": "hearth_bread"})),
        ("al_attack", json!({"cmd": "player_attack", "weapon": "longsword", "damage": 24.0, "hit": true})),
        ("al_guard", json!({"cmd": "player_guard", "slot": 1})),
        ("al_mill_work", json!({"cmd": "hydro_mill_work", "work_j": 120.0, "omega": 3.4, "revolutions": 2.0})),
        ("al_npc", json!({"cmd": "npc_interact", "npc_id": "npc_blacksmith_bren", "role": "blacksmith"})),
        ("al_water", json!({"cmd": "collect_water", "source": "guild_quench_trough", "liters": 4.0})),
        ("al_flour", json!({"cmd": "trade_flour", "earned_copper": 25})),
        ("al_travel", json!({"cmd": "fast_travel", "district": "harbor_market"})),
        (
            "al_evo",
            json!({
                "cmd": "grant_evolution_name",
                "actor_id": "creature_goblin_tactician_01",
                "to_species": "hobgoblin_tactician",
                "assigned_name": "Krag the Strategist",
                "namer_id": "sovereign_namer"
            }),
        ),
        ("al_fracture", json!({"cmd": "apply_fracture", "edit_revision": 777})),
        (
            "al_godot_status",
            json!({"cmd": "apply_status", "target": "creature_ash_wolf_01", "status": "steamed", "duration_ticks": 300}),
        ),
    ];

    for (cid, body) in commands {
        let res = dispatch(&mut session, cid, body);
        assert_eq!(
            res["ok"],
            Value::Bool(true),
            "alias command {cid} must succeed, got: {res}"
        );
    }

    assert_eq!(
        session.world_tags.get("active_district").map(String::as_str),
        Some("harbor_market")
    );
    assert!(session.player_inventory.get("hearth_bread").copied().unwrap_or(0) >= 1);
    assert_eq!(
        session
            .ecology_creatures
            .get("creature_goblin_tactician_01")
            .expect("goblin")
            .taxonomy
            .species_id,
        "hobgoblin_tactician"
    );
}

#[test]
fn f5_f9_snapshot_restore_bit_identical_across_all_living_world_systems() {
    let mut continuous = SeedSession::new_from_seed(2026_1007);
    continuous.bootstrap_playable_world(None);

    // Exercise every newly activated domain before F5 capture.
    dispatch(
        &mut continuous,
        "snap_dine",
        json!({
            "cmd": "record_dining",
            "serving_id": "srv_f5_stew",
            "source": "tavern",
            "payload_digest": "sha_f5_stew",
            "dish_id": "warm_broth",
            "applied_dish_count": 2
        }),
    );
    dispatch(
        &mut continuous,
        "snap_fire",
        json!({"cmd": "fire_spell", "node_id": "hearth_brazier_01", "temp_c": 480.0}),
    );
    dispatch(
        &mut continuous,
        "snap_gift",
        json!({"cmd": "give_gift", "npc_id": "npc_blacksmith_bren", "affinity_delta": 0.25}),
    );
    dispatch(
        &mut continuous,
        "snap_craft",
        json!({"cmd": "craft", "recipe": "recipe_brass_gear"}),
    );
    dispatch(
        &mut continuous,
        "snap_frac",
        json!({"cmd": "apply_fracture", "edit_revision": 909}),
    );
    dispatch(
        &mut continuous,
        "snap_evo",
        json!({
            "cmd": "grant_evolution_name",
            "actor_id": "creature_ash_wolf_01",
            "to_species": "dire_ash_wolf",
            "assigned_name": "Emberclaw",
            "namer_id": "sovereign_namer"
        }),
    );
    dispatch(
        &mut continuous,
        "snap_time",
        json!({"cmd": "advance_time_of_day", "target_hour": 19.5}),
    );
    dispatch(
        &mut continuous,
        "snap_wx",
        json!({"cmd": "set_weather", "weather": "rain"}),
    );
    continuous.step(1000);

    // F5 save -> F9 restore
    let f5 = continuous.snapshot_json().expect("F5 snapshot");
    let mut restored = SeedSession::restore_snapshot_json(&f5).expect("F9 restore");

    // Verify immediate state equality.
    assert_eq!(
        restored.snapshot_json().expect("restored immediate"),
        f5,
        "immediate post-restore snapshot must be bit-identical"
    );

    // Advance both continuous and restored sessions for 40 more ticks (2000ms).
    continuous.step(2000);
    restored.step(2000);

    assert_eq!(
        restored.snapshot_json().expect("restored after step"),
        continuous.snapshot_json().expect("continuous after step"),
        "post-restore continuation across all living-world systems must be bit-identical"
    );
    assert_eq!(
        restored.world_state_json(),
        continuous.world_state_json(),
        "world_state_json must be bit-identical after F5/F9 restore and continuation"
    );
    assert_eq!(restored.water_budget.conservation_error_mg(), 0);
    assert!(restored.fluid_ledger.mass_conservation_error() <= 1e-12);
    assert_eq!(restored.power_ledger.conservation_error_j(), 0);
}
