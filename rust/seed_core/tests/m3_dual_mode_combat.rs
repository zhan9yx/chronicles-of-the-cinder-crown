//! Acceptance test suite for M3-07: Unified Real-Time + Tactical Turn-Based Combat Engine.
//!
//! Verifies all Astra §5.2 requirements:
//! - Single-truth pipeline (`CombatClock::{RealTime, TacticalTurns}`, `submit_action`).
//! - Identical weapon range, resource/AP conversion, damage, status, knockback, and
//!   environmental math across RealTime and TacticalTurns.
//! - Lossless mid-combat `RealTime -> TacticalTurns -> RealTime` switching preserving
//!   cooldowns, in-flight projectiles, active DOTs, partial windups, and settled hits.
//! - All 8 Astra §5.2 enemy archetypes and tactical UI preview metadata.
//! - Shared environmental interactions (elevation advantage, cover/LoS, destructible cover,
//!   ledge push-off, elemental surface chain reactions, death/loot).
//! - Deterministic JSON save/restore replay parity.

use seed_core::action_timeline::ActionId;
use seed_core::combat::{
    CombatClock, CombatError, CombatEventKind, CombatIntent, CombatIntentKind, CombatState,
    DualModeCombatant, actor_target_ref, step_combat_ms, submit_action, switch_clock,
};
use seed_core::combat_rules::{
    CombatEnvironment, CoverKind, CoverObstacle, DefenseKind, SurfacePatch, TerrainLedge,
    compute_ledge_fall_damage, compute_movement_ap_cost,
};
use seed_core::combat_tactics::{
    EnemyArchetype, archetype_behavior_profile, build_tactical_preview, choose_archetype_intent,
};
use seed_core::encounter::{
    ArchetypeEncounterSpec, compose_dual_mode_encounter, compose_full_8_archetype_showcase,
    default_archetype_weapons,
};

fn build_parity_arena(seed: u64, clock: CombatClock) -> CombatState {
    let mut hero = DualModeCombatant::new("hero", 0, 200.0, [0.0, 2.0, 0.0]);
    hero.attack_power = 26.0;
    hero.defense = 10.0;
    hero.crit_chance01 = 0.25;

    let mut foe = DualModeCombatant::new("foe_1", 1, 160.0, [2.4, 2.0, 0.0]);
    foe.attack_power = 18.0;
    foe.defense = 8.0;
    foe.crit_chance01 = 0.10;
    foe.loot_table = vec!["cinder_shard".to_string()];

    let mut env = CombatEnvironment::new();
    env.add_ledge(TerrainLedge {
        id: "cliff_edge".to_string(),
        min_xz: [-2.0, -3.0],
        max_xz: [3.2, 3.0],
        top_y: 2.0,
        drop_y: -3.0,
    });
    env.add_surface(SurfacePatch {
        id: "oil_a".to_string(),
        center: [2.4, 2.0, 0.0],
        radius_m: 1.5,
        element: "oil".to_string(),
        neighbors: vec!["oil_b".to_string()],
    });
    env.add_surface(SurfacePatch {
        id: "oil_b".to_string(),
        center: [4.5, 2.0, 0.0],
        radius_m: 1.5,
        element: "oil".to_string(),
        neighbors: vec!["oil_a".to_string()],
    });

    CombatState::new(
        "parity_arena",
        clock,
        seed,
        vec![hero, foe],
        default_archetype_weapons(),
        env,
    )
}

#[test]
fn identical_weapon_damage_status_knockback_and_environment_across_both_clocks() {
    let mut rt = build_parity_arena(0xA57A_0001, CombatClock::RealTime);
    let mut tb = build_parity_arena(0xA57A_0001, CombatClock::TacticalTurns);

    // Execute identical fire blade attack on oil-soaked foe near a cliff edge.
    let rt_receipt = match submit_action(
        &mut rt,
        CombatIntent::use_weapon("hero", "cinder_blade", "foe_1"),
        CombatClock::RealTime,
    ) {
        Ok(r) => r,
        Err(e) => panic!("RT submit_action failed: {e}"),
    };
    assert!(!rt_receipt.settled_immediately);
    let impact_at = match rt_receipt.impact_at_ms {
        Some(ms) => ms,
        None => panic!("expected impact_at_ms for RT melee windup"),
    };
    let rt_step_events = step_combat_ms(&mut rt, impact_at);

    let tb_receipt = match submit_action(
        &mut tb,
        CombatIntent::use_weapon("hero", "cinder_blade", "foe_1"),
        CombatClock::TacticalTurns,
    ) {
        Ok(r) => r,
        Err(e) => panic!("TB submit_action failed: {e}"),
    };
    assert!(tb_receipt.settled_immediately);
    assert!(tb_receipt.ap_spent >= 1);

    // Same weapon shares identical stamina/mana cost, cooldown, sim_ms, HP, position, status, and oil chain!
    assert_eq!(rt.sim_ms, tb.sim_ms);
    assert_eq!(rt_receipt.stamina_spent, tb_receipt.stamina_spent);
    assert_eq!(rt_receipt.mana_spent, tb_receipt.mana_spent);
    assert_eq!(rt.combatants["hero"].stamina, tb.combatants["hero"].stamina);
    assert_eq!(
        rt.combatants["hero"].cooldowns_ms,
        tb.combatants["hero"].cooldowns_ms
    );
    assert_eq!(rt.combatants["foe_1"].hp, tb.combatants["foe_1"].hp);
    assert_eq!(rt.combatants["foe_1"].poise, tb.combatants["foe_1"].poise);
    assert_eq!(
        rt.combatants["foe_1"].position,
        tb.combatants["foe_1"].position
    );
    assert_eq!(
        rt.environment.surfaces["oil_a"].element,
        tb.environment.surfaces["oil_a"].element
    );
    assert_eq!(
        rt.environment.surfaces["oil_b"].element,
        tb.environment.surfaces["oil_b"].element
    );
    assert_eq!(rt.environment.surfaces["oil_b"].element, "fire");
    assert!(rt.status_store.has_status(&actor_target_ref("foe_1"), "burning"));
    assert!(tb.status_store.has_status(&actor_target_ref("foe_1"), "burning"));

    // Verify ledge fall damage fired identically in both modes (pushed off cliff_edge: 2.0 -> -3.0).
    let expected_fall = compute_ledge_fall_damage(5.0);
    assert_eq!(tb_receipt.ledge_fall_damage, expected_fall);
    assert!(rt_step_events.iter().any(|ev| matches!(
        ev.kind,
        CombatEventKind::LedgeFall { fall_damage, .. } if (fall_damage - expected_fall).abs() < 1e-4
    )));

    // Verify RealTime feedback state recorded hitstop and target lock.
    assert!(rt.realtime_feedback.hitstop_remaining_ms > 0);
    assert_eq!(
        rt.realtime_feedback.locked_target_id.as_deref(),
        Some("foe_1")
    );
}

#[test]
fn lossless_mid_combat_clock_switching_preserves_cooldowns_projectiles_windups_dots_and_settled_hits() {
    let mut state = compose_full_8_archetype_showcase(0x5017_0002, CombatClock::RealTime);

    // 1. Hero hits bruiser_1 with cinder_blade -> sets cooldown + burning DOT + settles at 200ms.
    let blade_rcpt = match submit_action(
        &mut state,
        CombatIntent::use_weapon("hero", "cinder_blade", "bruiser_1"),
        CombatClock::RealTime,
    ) {
        Ok(r) => r,
        Err(e) => panic!("cinder_blade failed: {e}"),
    };
    let blade_id = match blade_rcpt.action_id {
        Some(id) => ActionId(id),
        None => panic!("expected blade action_id"),
    };

    // 2. Archer fires longbow_shot at hero -> windup 220ms + flight 400ms -> impact at 620ms.
    let arrow_rcpt = match submit_action(
        &mut state,
        CombatIntent::use_weapon("archer_1", "longbow_shot", "hero"),
        CombatClock::RealTime,
    ) {
        Ok(r) => r,
        Err(e) => panic!("longbow_shot failed: {e}"),
    };
    let arrow_id = match arrow_rcpt.action_id {
        Some(id) => ActionId(id),
        None => panic!("expected arrow action_id"),
    };

    // 3. Step to 250ms:
    //    - hero's cinder_blade has ALREADY settled at 200ms (cooldown remaining = 550ms, burning active).
    //    - archer_1's arrow is released at 220ms and IN FLIGHT (impact at 620ms).
    let _ = step_combat_ms(&mut state, 250);
    assert!(state.timeline.is_settled(blade_id));
    assert!(!state.timeline.is_settled(arrow_id));
    assert_eq!(state.timeline.in_flight_projectiles(state.sim_ms), vec![arrow_id]);
    assert!(state.status_store.has_status(&actor_target_ref("bruiser_1"), "burning"));

    // 4. Caster starts storm_arc at 250ms -> windup 360ms (in Windup until 610ms, impact at 910ms).
    let spell_rcpt = match submit_action(
        &mut state,
        CombatIntent::use_weapon("caster_1", "storm_arc", "hero"),
        CombatClock::RealTime,
    ) {
        Ok(r) => r,
        Err(e) => panic!("storm_arc failed: {e}"),
    };
    let spell_id = match spell_rcpt.action_id {
        Some(id) => ActionId(id),
        None => panic!("expected spell action_id"),
    };
    assert_eq!(state.timeline.pending_windup_actions(state.sim_ms), vec![spell_id]);

    let hero_cd_before = state.combatants["hero"].cooldowns_ms.clone();
    let bruiser_hp_before = state.combatants["bruiser_1"].hp;
    let hero_hp_before = state.combatants["hero"].hp;

    // 5. Switch RealTime -> TacticalTurns mid-fight!
    let sw1 = switch_clock(&mut state, CombatClock::TacticalTurns);
    assert!(sw1.switched);
    assert_eq!(sw1.from, CombatClock::RealTime);
    assert_eq!(sw1.to, CombatClock::TacticalTurns);
    assert_eq!(sw1.sim_ms, 250);
    assert!(sw1.preserved_cooldowns >= 3);
    assert_eq!(sw1.preserved_projectiles, 1);
    assert_eq!(sw1.preserved_windups, 1);
    assert!(sw1.preserved_statuses >= 1);
    assert_eq!(sw1.settled_actions_count, 1);

    // Cooldowns, HP, in-flight arrow, pending spell windup, and burning DOT are 100% untouched.
    assert_eq!(state.combatants["hero"].cooldowns_ms, hero_cd_before);
    assert_eq!(state.combatants["bruiser_1"].hp, bruiser_hp_before);
    assert_eq!(state.combatants["hero"].hp, hero_hp_before);
    assert_eq!(state.timeline.in_flight_projectiles(state.sim_ms), vec![arrow_id]);
    assert_eq!(state.timeline.pending_windup_actions(state.sim_ms), vec![spell_id]);
    assert!(state.status_store.has_status(&actor_target_ref("bruiser_1"), "burning"));

    // 6. Advance 400ms in TacticalTurns (to sim_ms = 650ms):
    //    - Arrow impacts strictly ONCE at 620ms!
    //    - Already-settled cinder_blade does NOT re-fire!
    //    - Spell finishes windup at 610ms and is now an in-flight projectile (impact 910ms)!
    let tb_events = step_combat_ms(&mut state, 400);
    assert!(state.timeline.is_settled(arrow_id));
    assert_eq!(state.timeline.settled_count(), 2);
    assert!(state.combatants["hero"].hp < hero_hp_before);
    let blade_resolutions = state
        .event_log
        .iter()
        .filter(|e| matches!(e.kind, CombatEventKind::ActionResolved { action_id, .. } if action_id == blade_id.0))
        .count();
    assert_eq!(blade_resolutions, 1, "already-resolved hit must never duplicate");
    assert_eq!(state.timeline.in_flight_projectiles(state.sim_ms), vec![spell_id]);
    assert!(tb_events.iter().any(|e| matches!(
        e.kind,
        CombatEventKind::ActionResolved { action_id, .. } if action_id == arrow_id.0
    )));

    // 7. Switch TacticalTurns -> RealTime mid-fight and advance 700ms (to sim_ms = 1350ms):
    //    - Spell impacts strictly ONCE at 910ms!
    //    - Burning DOT ticks cleanly on bruiser_1 (applied at tick 4 = 200ms, interval 20 ticks = 1000ms -> fires at tick 24 = 1200ms)!
    let sw2 = switch_clock(&mut state, CombatClock::RealTime);
    assert!(sw2.switched);
    assert_eq!(sw2.preserved_projectiles, 1);
    assert_eq!(state.mode_switches, 2);

    let rt_events = step_combat_ms(&mut state, 700);
    assert!(state.timeline.is_settled(spell_id));
    assert_eq!(state.timeline.settled_count(), 3);
    assert!(rt_events.iter().any(|e| matches!(
        e.kind,
        CombatEventKind::ActionResolved { action_id, .. } if action_id == spell_id.0
    )));
    assert!(
        rt_events.iter().any(|e| matches!(
            e.kind,
            CombatEventKind::StatusTick { ref actor_id, ref status_id, .. }
                if actor_id == "bruiser_1" && status_id == "burning"
        )),
        "burning DOT must tick continuously across RealTime -> TacticalTurns -> RealTime"
    );
    assert!(state.combatants["bruiser_1"].hp < bruiser_hp_before);
}

#[test]
fn all_8_enemy_archetypes_exhibit_distinct_behaviors_and_tactical_preview_metadata() {
    assert_eq!(EnemyArchetype::all().len(), 8);
    let expected_ids = [
        "melee_bruiser",
        "shield_warden",
        "ranged_archer",
        "elemental_caster",
        "skirmisher_mobile",
        "crowd_controller",
        "pack_ecology_swarm",
        "apex_boss",
    ];
    for id in expected_ids {
        let parsed = match EnemyArchetype::from_label(id) {
            Some(a) => a,
            None => panic!("missing archetype '{id}'"),
        };
        assert_eq!(parsed.as_str(), id);
        let profile = archetype_behavior_profile(parsed);
        assert!(!profile.primary_weapon_id.is_empty());
    }

    let mut state = compose_full_8_archetype_showcase(0x8888_0003, CombatClock::TacticalTurns);

    // 1. MeleeBruiser: sees hero on watch_ledge within shove range -> chooses iron_shove.
    let bruiser_intent = match choose_archetype_intent(&state, "bruiser_1") {
        Some(i) => i,
        None => panic!("bruiser_1 produced no intent"),
    };
    assert!(matches!(
        bruiser_intent.kind,
        CombatIntentKind::UseWeapon { ref weapon_id, .. } if weapon_id == "iron_shove"
    ));

    // 2. ShieldWarden: when wounded below 65%, raises Guard stance.
    if let Some(w) = state.combatants.get_mut("warden_1") {
        w.hp = w.max_hp * 0.50;
    }
    let warden_intent = match choose_archetype_intent(&state, "warden_1") {
        Some(i) => i,
        None => panic!("warden_1 produced no intent"),
    };
    assert!(matches!(
        warden_intent.kind,
        CombatIntentKind::Defend {
            defense_kind: DefenseKind::Guard,
            ..
        }
    ));

    // 3. RangedArcher: fires longbow_shot at range; kites back when enemy is close (< 4m).
    let archer_far = match choose_archetype_intent(&state, "archer_1") {
        Some(i) => i,
        None => panic!("archer_1 far intent missing"),
    };
    assert!(matches!(
        archer_far.kind,
        CombatIntentKind::UseWeapon { ref weapon_id, .. } if weapon_id == "longbow_shot"
    ));
    if let Some(a) = state.combatants.get_mut("archer_1") {
        a.position = [2.0, 2.0, 0.0];
    }
    let archer_close = match choose_archetype_intent(&state, "archer_1") {
        Some(i) => i,
        None => panic!("archer_1 close intent missing"),
    };
    assert!(matches!(archer_close.kind, CombatIntentKind::MoveTo { .. }));

    // 4. ElementalCaster: exploits wet surface with storm_arc when hero stands in puddle_a.
    if let Some(h) = state.combatants.get_mut("hero") {
        h.position = [8.0, 0.0, -2.0];
    }
    let caster_intent = match choose_archetype_intent(&state, "caster_1") {
        Some(i) => i,
        None => panic!("caster_1 intent missing"),
    };
    assert!(matches!(
        caster_intent.kind,
        CombatIntentKind::UseWeapon { ref weapon_id, .. } if weapon_id == "storm_arc"
    ));

    // Restore hero to watch_ledge for remaining archetype checks.
    if let Some(h) = state.combatants.get_mut("hero") {
        h.position = [0.0, 2.0, 0.0];
    }

    // 5. SkirmisherMobile: disengages when critically low HP.
    if let Some(s) = state.combatants.get_mut("skirmisher_1") {
        s.hp = s.max_hp * 0.20;
    }
    let skirm_intent = match choose_archetype_intent(&state, "skirmisher_1") {
        Some(i) => i,
        None => panic!("skirmisher_1 intent missing"),
    };
    assert!(matches!(skirm_intent.kind, CombatIntentKind::MoveTo { .. }));

    // 6. CrowdController: interrupts hero's winding-up action!
    let mut windup_intent = CombatIntent::use_weapon("hero", "cinder_bolt", "controller_1");
    windup_intent.resolve_immediately_in_turn = false;
    let queued = match submit_action(&mut state, windup_intent, CombatClock::TacticalTurns) {
        Ok(r) => r,
        Err(e) => panic!("hero windup queue failed: {e}"),
    };
    let cc_intent = match choose_archetype_intent(&state, "controller_1") {
        Some(i) => i,
        None => panic!("controller_1 intent missing"),
    };
    assert!(matches!(
        cc_intent.kind,
        CombatIntentKind::InterruptTarget { target_action_id, .. }
            if Some(target_action_id) == queued.action_id
    ));

    // 7. PackEcologySwarm: attacks living prey with pack_bite.
    let swarm_intent = match choose_archetype_intent(&state, "swarm_1") {
        Some(i) => i,
        None => panic!("swarm_1 intent missing"),
    };
    assert!(matches!(
        swarm_intent.kind,
        CombatIntentKind::UseWeapon { ref weapon_id, .. } if weapon_id == "pack_bite"
    ));

    // 8. ApexBoss: escalates weapon across phases 1 -> 2 -> 3.
    if let Some(b) = state.combatants.get_mut("apex_boss_1") {
        b.position = [3.5, 2.0, 0.0];
        b.boss_phase = 1;
    }
    let boss_p1 = choose_archetype_intent(&state, "apex_boss_1");
    assert!(matches!(
        boss_p1.map(|i| i.kind),
        Some(CombatIntentKind::UseWeapon { ref weapon_id, .. }) if weapon_id == "boss_halberd_sweep"
    ));
    if let Some(b) = state.combatants.get_mut("apex_boss_1") {
        b.boss_phase = 2;
    }
    let boss_p2 = choose_archetype_intent(&state, "apex_boss_1");
    assert!(matches!(
        boss_p2.map(|i| i.kind),
        Some(CombatIntentKind::UseWeapon { ref weapon_id, .. }) if weapon_id == "boss_cataclysm_slam"
    ));
    if let Some(b) = state.combatants.get_mut("apex_boss_1") {
        b.boss_phase = 3;
    }
    let boss_p3 = choose_archetype_intent(&state, "apex_boss_1");
    assert!(matches!(
        boss_p3.map(|i| i.kind),
        Some(CombatIntentKind::UseWeapon { ref weapon_id, .. }) if weapon_id == "boss_cinder_nova"
    ));

    // Verify Tactical UI Preview metadata (movement path cost, AP/resource cost, hit/crit,
    // high ground, elemental chain, ledge hazard, destructible cover).
    let preview_state = compose_full_8_archetype_showcase(0x9999_0004, CombatClock::TacticalTurns);
    let preview_chain = build_tactical_preview(
        &preview_state,
        "hero",
        Some("storm_arc"),
        Some("caster_1"),
        Some([2.0, 2.0, 0.0]),
    );
    assert!(preview_chain.can_execute);
    assert_eq!(preview_chain.path_waypoints.len(), 3);
    assert_eq!(
        preview_chain.movement_ap_cost,
        compute_movement_ap_cost(preview_chain.movement_distance_m)
    );
    assert_eq!(
        preview_chain.total_ap_cost,
        preview_chain.movement_ap_cost + preview_chain.action_ap_cost
    );
    assert!(preview_chain.has_high_ground);
    assert!(preview_chain.expected_hit_chance01 > 0.85);
    assert!(preview_chain.expected_damage_max >= preview_chain.expected_damage_min);
    assert_eq!(
        preview_chain.surface_chain_preview,
        vec!["puddle_a".to_string(), "puddle_b".to_string()]
    );

    let preview_ledge = build_tactical_preview(
        &preview_state,
        "hero",
        Some("iron_shove"),
        Some("bruiser_1"),
        None,
    );
    assert!(preview_ledge.can_execute);
    assert!(preview_ledge.ledge_hazard_preview);
    assert!(preview_ledge.predicted_fall_damage > 0.0);
}

#[test]
fn elevation_cover_destruction_elemental_chains_boss_phases_and_loot() {
    let mut env = CombatEnvironment::new();
    env.add_cover(CoverObstacle {
        id: "timber_wall".to_string(),
        center: [3.0, 0.0, 0.0],
        radius_m: 1.0,
        cover: CoverKind::Full,
        hp: 30.0,
        max_hp: 30.0,
        destructible: true,
    });
    env.add_surface(SurfacePatch {
        id: "water_1".to_string(),
        center: [6.0, 0.0, 0.0],
        radius_m: 2.0,
        element: "water".to_string(),
        neighbors: vec!["water_2".to_string()],
    });
    env.add_surface(SurfacePatch {
        id: "water_2".to_string(),
        center: [8.5, 0.0, 0.0],
        radius_m: 2.0,
        element: "water".to_string(),
        neighbors: vec!["water_1".to_string()],
    });

    let mut hero = DualModeCombatant::new("hero", 0, 220.0, [0.0, 0.0, 0.0]);
    hero.attack_power = 40.0;
    hero.crit_chance01 = 0.0;

    let mut state = compose_dual_mode_encounter(ArchetypeEncounterSpec {
        encounter_id: "env_interaction_test".to_string(),
        seed: 0xE470_0005,
        initial_clock: CombatClock::TacticalTurns,
        player_party: vec![hero],
        archetype_slots: vec![
            ("target_a".to_string(), EnemyArchetype::PackEcologySwarm, [6.0, 0.0, 0.0]),
            ("target_b".to_string(), EnemyArchetype::PackEcologySwarm, [8.5, 0.0, 0.0]),
            ("boss".to_string(), EnemyArchetype::ApexBoss, [3.2, 0.0, 0.0]),
        ],
        environment: env,
    });

    // 1. Full cover blocks direct longbow shot to target_a.
    let blocked = submit_action(
        &mut state,
        CombatIntent::use_weapon("hero", "longbow_shot", "target_a"),
        CombatClock::TacticalTurns,
    );
    assert!(matches!(blocked, Err(CombatError::BlockedByFullCover { .. })));

    // 2. Hero uses cover-shattering boss_cataclysm_slam (or bruiser_cleave on timber_wall near boss)
    //    destroying timber_wall -> opens LoS!
    let smash_rcpt = match submit_action(
        &mut state,
        CombatIntent::use_weapon("hero", "boss_cataclysm_slam", "boss"),
        CombatClock::TacticalTurns,
    ) {
        Ok(r) => r,
        Err(e) => panic!("smash failed: {e}"),
    };
    assert!(smash_rcpt.destroyed_covers.contains(&"timber_wall".to_string()));
    assert!(!state.environment.covers["timber_wall"].is_intact());

    // Finish smash recovery and refresh hero AP for next demonstration action.
    let _ = step_combat_ms(&mut state, 600);
    if let Some(h) = state.combatants.get_mut("hero") {
        h.action_points = 4;
    }

    // 3. Now LoS is clear! Hero casts storm_arc on target_a standing on water_1:
    //    chains to water_2, shocking and damaging target_b as well, and defeating target_a with loot drop!
    let chain_rcpt = match submit_action(
        &mut state,
        CombatIntent::use_weapon("hero", "storm_arc", "target_a"),
        CombatClock::TacticalTurns,
    ) {
        Ok(r) => r,
        Err(e) => panic!("storm_arc after cover smash failed: {e}"),
    };
    assert_eq!(
        chain_rcpt.surface_chain_patches,
        vec!["water_1".to_string(), "water_2".to_string()]
    );
    assert!(chain_rcpt.target_defeated);
    assert!(chain_rcpt.loot_dropped.contains(&"ember_wolf_fang".to_string()));
    assert!(!state.loot_drops.is_empty());
    assert!(
        state.combatants["target_b"].hp < state.combatants["target_b"].max_hp,
        "chained water_2 patch must damage secondary combatant target_b"
    );
    assert!(state.status_store.has_status(&actor_target_ref("target_b"), "shocked"));

    // 4. Verify ApexBoss phase escalation when pushed below 66% HP.
    if let Some(h) = state.combatants.get_mut("hero") {
        h.action_points = 4;
        h.attack_power = 160.0;
        h.cooldowns_ms.clear();
    }
    let _ = step_combat_ms(&mut state, 1_500);
    let phase_hit = submit_action(
        &mut state,
        CombatIntent::use_weapon("hero", "cinder_bolt", "boss"),
        CombatClock::TacticalTurns,
    );
    assert!(phase_hit.is_ok(), "phase_hit failed: {phase_hit:?}");
    assert!(state.combatants["boss"].boss_phase >= 2);
    assert!(state
        .event_log
        .iter()
        .any(|e| matches!(e.kind, CombatEventKind::BossPhaseChanged { new_phase, .. } if new_phase >= 2)));
}

#[test]
fn deterministic_save_restore_replay_across_mid_combat_switch_and_settlement() {
    let mut original = compose_full_8_archetype_showcase(0x5A7E_0006, CombatClock::RealTime);

    // Queue a melee hit + projectile + windup, step to 250ms, then switch to TacticalTurns.
    assert!(submit_action(
        &mut original,
        CombatIntent::use_weapon("hero", "cinder_blade", "bruiser_1"),
        CombatClock::RealTime,
    )
    .is_ok());
    assert!(submit_action(
        &mut original,
        CombatIntent::use_weapon("archer_1", "longbow_shot", "hero"),
        CombatClock::RealTime,
    )
    .is_ok());
    let _ = step_combat_ms(&mut original, 250);
    let _ = switch_clock(&mut original, CombatClock::TacticalTurns);

    // Capture deterministic JSON snapshot mid-combat.
    let snapshot_json = match original.to_json() {
        Ok(j) => j,
        Err(e) => panic!("to_json failed: {e}"),
    };
    let mut restored = match CombatState::from_json(&snapshot_json) {
        Ok(s) => s,
        Err(e) => panic!("from_json failed: {e}"),
    };

    // Advance both states identically through TacticalTurns -> EndTurn -> RealTime -> settlement.
    let run_tail = |st: &mut CombatState| {
        let _ = step_combat_ms(st, 400);
        let _ = submit_action(st, CombatIntent::end_turn("hero"), CombatClock::TacticalTurns);
        let _ = switch_clock(st, CombatClock::RealTime);
        let _ = step_combat_ms(st, 850);
    };
    run_tail(&mut original);
    run_tail(&mut restored);

    let orig_final = match original.to_json() {
        Ok(j) => j,
        Err(e) => panic!("original final to_json failed: {e}"),
    };
    let rest_final = match restored.to_json() {
        Ok(j) => j,
        Err(e) => panic!("restored final to_json failed: {e}"),
    };
    assert_eq!(
        orig_final, rest_final,
        "restored combat state must replay bit-identically to original"
    );
}
