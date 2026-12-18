use seed_core::combat::{
    actor_target_ref, CombatEngine, CombatError, CombatMode, CombatantState, SkillDef, SwingPhase,
    WeaponSwingArchetype,
};
use seed_core::party::{
    PartyError, RaidRoster, ResidentPartyPort, SeatState, MAX_RAID_SEATS, MAX_RAID_TEAMS,
    MAX_SEATS_PER_TEAM,
};
use seed_core::rng::SeedRng;
use seed_core::status::{StatusRegistry, StatusStore};
use std::collections::BTreeMap;

fn make_combatant(actor_id: &str, team: u8, pos: [f32; 3], crit_chance01: f32) -> CombatantState {
    CombatantState {
        actor_id: actor_id.to_string(),
        team,
        hp: 200.0,
        max_hp: 200.0,
        stamina: 100.0,
        max_stamina: 100.0,
        mana: 100.0,
        max_mana: 100.0,
        poise: 50.0,
        max_poise: 50.0,
        attack_power: 20.0,
        defense: 10.0,
        crit_chance01,
        position: pos,
        cooldowns: BTreeMap::new(),
        threat_table: BTreeMap::new(),
        swing_phase: SwingPhase::Idle,
        swing_ticks_remaining: 0,
        alive: true,
    }
}

fn make_skill(
    skill_id: &str,
    element: &str,
    base_damage: f32,
    poise_damage: f32,
    archetype: WeaponSwingArchetype,
    windup_ticks: u64,
    active_ticks: u64,
    recovery_ticks: u64,
    cooldown_ticks: u64,
) -> SkillDef {
    SkillDef {
        skill_id: skill_id.to_string(),
        name: skill_id.to_string(),
        stamina_cost: 10.0,
        mana_cost: 15.0,
        cooldown_ticks,
        base_damage,
        poise_damage,
        element: element.to_string(),
        swing_archetype: archetype,
        windup_ticks,
        active_ticks,
        recovery_ticks,
        range_m: 10.0,
    }
}

#[test]
fn realtime_turn_based_toggle_preserves_full_combat_state() {
    let mut engine = CombatEngine::new();
    let registry = StatusRegistry::with_builtin_rules();
    let mut status_store = StatusStore::new();
    let mut rng = SeedRng::from_seed(0x5EED_0001);

    let hero = make_combatant("hero_1", 0, [1.5, 0.0, 2.0], 0.0);
    let boss = make_combatant("boss_1", 1, [3.0, 0.0, 2.0], 0.0);
    engine.start_encounter(
        "enc_mode_switch".to_string(),
        CombatMode::Realtime,
        vec![hero, boss],
        10,
    );

    let flame_slash = make_skill(
        "flame_slash",
        "fire",
        30.0,
        20.0,
        WeaponSwingArchetype::SwordSlash,
        2,
        1,
        2,
        12,
    );

    let outcome = match engine.execute_skill(
        "hero_1",
        "boss_1",
        &flame_slash,
        &mut status_store,
        &registry,
        &mut rng,
        10,
    ) {
        Ok(val) => val,
        Err(err) => panic!("execute_skill failed: {err}"),
    };

    assert_eq!(outcome.applied_status_id.as_deref(), Some("burning"));
    assert!(status_store.has_status(&actor_target_ref("boss_1"), "burning"));

    let hero_before = match engine.combatant("hero_1") {
        Some(c) => c.clone(),
        None => panic!("hero_1 missing"),
    };
    let boss_before = match engine.combatant("boss_1") {
        Some(c) => c.clone(),
        None => panic!("boss_1 missing"),
    };
    let turn_order_before = engine.turn_order().to_vec();

    // Seamlessly switch Realtime -> TurnBased -> Realtime.
    assert_eq!(engine.toggle_mode(), CombatMode::TurnBased);
    assert_eq!(engine.mode(), CombatMode::TurnBased);
    assert_eq!(engine.mode_switches(), 1);
    assert_eq!(engine.combatant("hero_1"), Some(&hero_before));
    assert_eq!(engine.combatant("boss_1"), Some(&boss_before));
    assert_eq!(engine.turn_order(), turn_order_before.as_slice());
    assert_eq!(engine.current_turn_actor(), Some("hero_1"));
    assert!(status_store.has_status(&actor_target_ref("boss_1"), "burning"));

    // Advance turn in TurnBased mode and switch back to Realtime.
    assert_eq!(engine.advance_turn(), Some("boss_1"));
    engine.set_mode(CombatMode::Realtime);
    assert_eq!(engine.mode(), CombatMode::Realtime);
    assert_eq!(engine.mode_switches(), 2);
    assert_eq!(engine.current_turn_actor(), Some("boss_1"));
    assert_eq!(engine.combatant("hero_1"), Some(&hero_before));
    assert_eq!(engine.combatant("boss_1"), Some(&boss_before));

    let serialized = match engine.state_json() {
        Ok(json) => json,
        Err(err) => panic!("state_json failed: {err}"),
    };
    assert!(serialized.contains("enc_mode_switch"));
    assert!(serialized.contains("boss_1"));
}

#[test]
fn weapon_swing_phase_state_machine_and_cooldown_recovery() {
    let mut engine = CombatEngine::new();
    let registry = StatusRegistry::with_builtin_rules();
    let mut status_store = StatusStore::new();
    let mut rng = SeedRng::from_seed(0x5EED_0002);

    engine.start_encounter(
        "enc_swing".to_string(),
        CombatMode::Realtime,
        vec![
            make_combatant("knight", 0, [0.0, 0.0, 0.0], 0.0),
            make_combatant("dummy", 1, [2.0, 0.0, 0.0], 0.0),
        ],
        100,
    );

    let hammer_slam = make_skill(
        "hammer_slam",
        "physical",
        25.0,
        35.0,
        WeaponSwingArchetype::HammerSlam,
        2,
        1,
        2,
        6,
    );

    let outcome = match engine.execute_skill(
        "knight",
        "dummy",
        &hammer_slam,
        &mut status_store,
        &registry,
        &mut rng,
        100,
    ) {
        Ok(val) => val,
        Err(err) => panic!("execute_skill failed: {err}"),
    };
    assert_eq!(outcome.caster_swing_phase, SwingPhase::Windup);
    assert_eq!(
        engine.active_swing_archetype("knight"),
        Some(&WeaponSwingArchetype::HammerSlam)
    );

    // Attempting to cast while in Windup must fail with CasterBusy.
    let busy_err = engine.execute_skill(
        "knight",
        "dummy",
        &hammer_slam,
        &mut status_store,
        &registry,
        &mut rng,
        100,
    );
    assert!(matches!(
        busy_err,
        Err(CombatError::CasterBusy {
            phase: SwingPhase::Windup,
            ..
        })
    ));

    // Tick 101: still Windup (1 tick remaining).
    engine.step_tick(101);
    let knight = match engine.combatant("knight") {
        Some(c) => c,
        None => panic!("knight missing"),
    };
    assert_eq!(knight.swing_phase, SwingPhase::Windup);
    assert_eq!(knight.swing_ticks_remaining, 1);

    // Tick 102: transitions Windup -> Active (1 tick remaining).
    engine.step_tick(102);
    let knight = match engine.combatant("knight") {
        Some(c) => c,
        None => panic!("knight missing"),
    };
    assert_eq!(knight.swing_phase, SwingPhase::Active);
    assert_eq!(knight.swing_ticks_remaining, 1);

    // Tick 103: transitions Active -> Recovery (2 ticks remaining).
    engine.step_tick(103);
    let knight = match engine.combatant("knight") {
        Some(c) => c,
        None => panic!("knight missing"),
    };
    assert_eq!(knight.swing_phase, SwingPhase::Recovery);
    assert_eq!(knight.swing_ticks_remaining, 2);

    // Tick 105: transitions Recovery -> Idle; cooldown still has 1 tick left (6 - 5 = 1).
    engine.step_tick(105);
    let knight = match engine.combatant("knight") {
        Some(c) => c,
        None => panic!("knight missing"),
    };
    assert_eq!(knight.swing_phase, SwingPhase::Idle);
    assert_eq!(knight.swing_ticks_remaining, 0);
    assert_eq!(knight.cooldowns.get("hammer_slam").copied(), Some(1));
    assert_eq!(engine.active_swing_archetype("knight"), None);

    // Skill is still on cooldown at tick 105.
    let cd_err = engine.execute_skill(
        "knight",
        "dummy",
        &hammer_slam,
        &mut status_store,
        &registry,
        &mut rng,
        105,
    );
    assert!(matches!(
        cd_err,
        Err(CombatError::SkillOnCooldown {
            remaining_ticks: 1,
            ..
        })
    ));

    // Tick 106: cooldown clears completely.
    engine.step_tick(106);
    let knight = match engine.combatant("knight") {
        Some(c) => c,
        None => panic!("knight missing"),
    };
    assert!(knight.cooldowns.is_empty());
}

#[test]
fn water_plus_lightning_reaction_deals_1_5x_damage_and_applies_shocked() {
    let mut engine = CombatEngine::new();
    let registry = StatusRegistry::with_builtin_rules();
    let mut status_store = StatusStore::new();
    let mut rng = SeedRng::from_seed(0x5EED_0003);

    engine.start_encounter(
        "enc_elemental".to_string(),
        CombatMode::Realtime,
        vec![
            make_combatant("mage", 0, [0.0, 0.0, 0.0], 0.0),
            make_combatant("dry_target", 1, [3.0, 0.0, 0.0], 0.0),
            make_combatant("wet_target", 1, [3.0, 0.0, 1.0], 0.0),
        ],
        10,
    );

    let water_splash = make_skill(
        "water_splash",
        "water",
        10.0,
        5.0,
        WeaponSwingArchetype::StaffCast,
        0,
        0,
        0,
        0,
    );
    let lightning_bolt = make_skill(
        "lightning_bolt",
        "lightning",
        40.0,
        10.0,
        WeaponSwingArchetype::StaffCast,
        0,
        0,
        0,
        0,
    );

    // Baseline lightning on dry target (no reaction, 1.0x multiplier).
    let dry_outcome = match engine.execute_skill(
        "mage",
        "dry_target",
        &lightning_bolt,
        &mut status_store,
        &registry,
        &mut rng,
        10,
    ) {
        Ok(val) => val,
        Err(err) => panic!("dry lightning failed: {err}"),
    };
    assert!((dry_outcome.element_multiplier - 1.0).abs() < 1e-6);
    assert_eq!(dry_outcome.elemental_reaction, None);

    // Apply wet to wet_target, then hit with lightning -> 1.5x damage + shocked.
    let wet_outcome = match engine.execute_skill(
        "mage",
        "wet_target",
        &water_splash,
        &mut status_store,
        &registry,
        &mut rng,
        11,
    ) {
        Ok(val) => val,
        Err(err) => panic!("water splash failed: {err}"),
    };
    assert_eq!(wet_outcome.applied_status_id.as_deref(), Some("wet"));
    assert!(status_store.has_status(&actor_target_ref("wet_target"), "wet"));

    let shocked_outcome = match engine.execute_skill(
        "mage",
        "wet_target",
        &lightning_bolt,
        &mut status_store,
        &registry,
        &mut rng,
        12,
    ) {
        Ok(val) => val,
        Err(err) => panic!("wet lightning failed: {err}"),
    };
    assert!((shocked_outcome.element_multiplier - 1.5).abs() < 1e-6);
    assert_eq!(
        shocked_outcome.elemental_reaction.as_deref(),
        Some("electro_charged")
    );
    assert_eq!(shocked_outcome.applied_status_id.as_deref(), Some("shocked"));
    assert!(status_store.has_status(&actor_target_ref("wet_target"), "shocked"));
    assert!((shocked_outcome.damage_dealt - dry_outcome.damage_dealt * 1.5).abs() < 1e-5);
}

#[test]
fn end_encounter_cleans_state_and_returns_summary() {
    let mut engine = CombatEngine::new();
    let registry = StatusRegistry::with_builtin_rules();
    let mut status_store = StatusStore::new();
    let mut rng = SeedRng::from_seed(0x5EED_0004);

    let mut slime = make_combatant("slime", 1, [1.0, 0.0, 0.0], 0.0);
    slime.hp = 20.0;
    slime.max_hp = 20.0;
    engine.start_encounter(
        "enc_cleanup".to_string(),
        CombatMode::Realtime,
        vec![make_combatant("hero", 0, [0.0, 0.0, 0.0], 0.0), slime],
        50,
    );

    let cleave = make_skill(
        "cleave",
        "physical",
        40.0,
        15.0,
        WeaponSwingArchetype::SwordCleave,
        0,
        0,
        0,
        0,
    );
    let hit = match engine.execute_skill(
        "hero",
        "slime",
        &cleave,
        &mut status_store,
        &registry,
        &mut rng,
        55,
    ) {
        Ok(val) => val,
        Err(err) => panic!("cleave failed: {err}"),
    };
    assert!(!hit.target_alive);

    let summary = match engine.end_encounter("victory", 60) {
        Some(s) => s,
        None => panic!("expected encounter summary"),
    };
    assert_eq!(summary.encounter_id, "enc_cleanup");
    assert_eq!(summary.reason, "victory");
    assert_eq!(summary.started_tick, 50);
    assert_eq!(summary.ended_tick, 60);
    assert_eq!(summary.duration_ticks, 10);
    assert_eq!(summary.total_actions, 1);
    assert_eq!(summary.survivors, vec!["hero".to_string()]);
    assert_eq!(summary.defeated, vec!["slime".to_string()]);

    // Engine is fully cleaned after end_encounter.
    assert!(!engine.is_active());
    assert!(engine.combatants().is_empty());
    assert!(engine.turn_order().is_empty());
    assert_eq!(engine.end_encounter("duplicate", 61), None);

    let after_end = engine.execute_skill(
        "hero",
        "slime",
        &cleave,
        &mut status_store,
        &registry,
        &mut rng,
        62,
    );
    assert_eq!(after_end, Err(CombatError::NoActiveEncounter));
}

#[test]
fn raid_roster_24_seats_4_teams_full_and_rejects_25th_member() {
    assert_eq!(MAX_RAID_TEAMS, 4);
    assert_eq!(MAX_SEATS_PER_TEAM, 6);
    assert_eq!(MAX_RAID_SEATS, 24);

    let mut roster = RaidRoster::new();
    assert_eq!(roster.empty_count(), 24);

    for team_idx in 0..MAX_RAID_TEAMS {
        for slot_in_team in 0..MAX_SEATS_PER_TEAM {
            let global_num = team_idx * MAX_SEATS_PER_TEAM + slot_in_team;
            let member_id = format!("member_{global_num:02}");
            let seat_idx = match roster.reserve_seat(team_idx, &member_id, 100, 30) {
                Ok(idx) => idx,
                Err(err) => panic!("reserve_seat failed for {member_id}: {err}"),
            };
            assert_eq!(seat_idx, global_num);
            let is_npc = slot_in_team == 5;
            if let Err(err) = roster.confirm_seat(seat_idx, &member_id, is_npc, 105) {
                panic!("confirm_seat failed for {member_id}: {err}");
            }
        }
    }

    assert_eq!(roster.occupied_count(), 24);
    assert_eq!(roster.empty_count(), 0);

    // 25th member must be rejected with RaidFull on any team.
    let overflow = roster.reserve_seat(0, "member_24_overflow", 110, 30);
    assert_eq!(overflow, Err(PartyError::RaidFull));
}

#[test]
fn seat_reservation_timeout_and_sweep_release() {
    let mut roster = RaidRoster::new();
    let seat_idx = match roster.reserve_seat(1, "scout_a", 10, 20) {
        Ok(idx) => idx,
        Err(err) => panic!("reserve_seat failed: {err}"),
    };
    assert_eq!(seat_idx, MAX_SEATS_PER_TEAM);
    assert_eq!(roster.reserved_count(), 1);

    // Before expiry, sweep releases nothing.
    assert!(roster.sweep_expired(29).is_empty());

    // At expiry tick (10 + 20 = 30), sweep releases the seat.
    let released = roster.sweep_expired(30);
    assert_eq!(released, vec![seat_idx]);
    assert_eq!(roster.seat(seat_idx), Some(&SeatState::Empty));
    assert_eq!(roster.reserved_count(), 0);

    // Confirming after expiry returns ReservationExpired if not yet swept.
    let seat_b = match roster.reserve_seat(1, "scout_b", 40, 10) {
        Ok(idx) => idx,
        Err(err) => panic!("reserve_seat scout_b failed: {err}"),
    };
    let expired_err = roster.confirm_seat(seat_b, "scout_b", false, 50);
    assert_eq!(
        expired_err,
        Err(PartyError::ReservationExpired {
            seat_idx: seat_b,
            expires_tick: 50,
            now_tick: 50,
        })
    );
    assert_eq!(roster.seat(seat_b), Some(&SeatState::Empty));
}

#[test]
fn disconnect_grace_window_preserves_seat_and_expires_after_deadline() {
    let mut roster = RaidRoster::new();
    let seat_a = match roster.reserve_seat(2, "healer_a", 100, 10) {
        Ok(idx) => idx,
        Err(err) => panic!("reserve healer_a failed: {err}"),
    };
    if let Err(err) = roster.confirm_seat(seat_a, "healer_a", false, 101) {
        panic!("confirm healer_a failed: {err}");
    }

    let seat_b = match roster.reserve_seat(2, "tank_b", 100, 10) {
        Ok(idx) => idx,
        Err(err) => panic!("reserve tank_b failed: {err}"),
    };
    if let Err(err) = roster.confirm_seat(seat_b, "tank_b", false, 101) {
        panic!("confirm tank_b failed: {err}");
    }

    // Both disconnect with a 50-tick grace window (until tick 170).
    if let Err(err) = roster.mark_disconnected("healer_a", 120, 50) {
        panic!("mark_disconnected healer_a failed: {err}");
    }
    if let Err(err) = roster.mark_disconnected("tank_b", 120, 50) {
        panic!("mark_disconnected tank_b failed: {err}");
    }

    // healer_a reconnects inside the window at tick 160 -> keeps exact original seat.
    let restored_seat = match roster.reconnect_member("healer_a", 160) {
        Ok(idx) => idx,
        Err(err) => panic!("reconnect healer_a failed: {err}"),
    };
    assert_eq!(restored_seat, seat_a);
    assert_eq!(
        roster.seat(seat_a),
        Some(&SeatState::Occupied {
            member_id: "healer_a".to_string(),
            is_npc: false,
            disconnected_until_tick: None,
        })
    );

    // tank_b misses the deadline -> swept at tick 170 and seat released.
    let swept = roster.sweep_expired(170);
    assert_eq!(swept, vec![seat_b]);
    assert_eq!(roster.seat(seat_b), Some(&SeatState::Empty));
    assert_eq!(roster.find_member_seat("healer_a"), Some(seat_a));
    assert_eq!(roster.find_member_seat("tank_b"), None);
}

#[test]
fn settle_raid_once_prevents_double_settlement_via_port_trait() {
    let mut roster = RaidRoster::new();
    let port: &mut dyn ResidentPartyPort = &mut roster;

    let seat_0 = match port.reserve_seat(0, "lead_1", 10, 20) {
        Ok(idx) => idx,
        Err(err) => panic!("reserve lead_1 failed: {err}"),
    };
    if let Err(err) = port.confirm_seat(seat_0, "lead_1", false, 12) {
        panic!("confirm lead_1 failed: {err}");
    }

    let seat_1 = match port.reserve_seat(0, "npc_ally", 10, 20) {
        Ok(idx) => idx,
        Err(err) => panic!("reserve npc_ally failed: {err}"),
    };
    if let Err(err) = port.confirm_seat(seat_1, "npc_ally", true, 12) {
        panic!("confirm npc_ally failed: {err}");
    }

    let receipt = match port.settle_raid_once("raid_cinder_001", 200) {
        Ok(r) => r,
        Err(err) => panic!("first settle_raid_once failed: {err}"),
    };
    assert_eq!(receipt.settlement_id, "raid_cinder_001");
    assert_eq!(receipt.settled_tick, 200);
    assert_eq!(
        receipt.participant_ids,
        vec!["lead_1".to_string(), "npc_ally".to_string()]
    );
    assert_eq!(receipt.active_count, 2);
    assert_eq!(receipt.disconnected_count, 0);
    assert_eq!(receipt.npc_count, 1);

    // Repeating settlement with the same settlement_id must fail with AlreadySettled.
    let dup = port.settle_raid_once("raid_cinder_001", 205);
    assert_eq!(
        dup,
        Err(PartyError::AlreadySettled("raid_cinder_001".to_string()))
    );

    let json = match roster.state_json() {
        Ok(s) => s,
        Err(err) => panic!("party state_json failed: {err}"),
    };
    assert!(json.contains("raid_cinder_001"));
}
