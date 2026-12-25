//! Pillar 3: Dual-Clock Combat Replay (`RealTime` <-> `TacticalTurns`).
//!
//! Verifies:
//! - All 8 enemy archetypes exhibit distinct tactical behaviors and preview metadata.
//! - Single-truth combat parity between `RealTime` and `TacticalTurns` for weapon damage,
//!   resource/AP costs, cooldowns, burning status, oil-to-fire chain propagation, and ledge fall.
//! - Lossless mid-encounter switching (`RealTime -> TacticalTurns -> RealTime -> TacticalTurns`)
//!   with zero lost cooldowns, statuses, in-flight projectiles, or pending windups, and zero
//!   duplicate hit resolutions.
//! - Deterministic JSON snapshot save/restore combat replay.

use seed_core::action_timeline::ActionId;
use seed_core::combat::{
    actor_target_ref, step_combat_ms, submit_action, switch_clock, CombatClock, CombatEventKind,
    CombatIntent, CombatIntentKind, CombatState, DualModeCombatant,
};
use seed_core::combat_rules::{
    compute_ledge_fall_damage, CombatEnvironment, DefenseKind, SurfacePatch, TerrainLedge,
};
use seed_core::combat_tactics::{
    archetype_behavior_profile, build_tactical_preview, choose_archetype_intent, EnemyArchetype,
};
use seed_core::encounter::{compose_full_8_archetype_showcase, default_archetype_weapons};

fn build_elemental_ledge_arena(seed: u64, clock: CombatClock) -> CombatState {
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
        "delivery_dual_clock_arena",
        clock,
        seed,
        vec![hero, foe],
        default_archetype_weapons(),
        env,
    )
}

#[test]
fn pillar3_all_8_enemy_archetypes_and_elemental_terrain_parity() {
    assert_eq!(EnemyArchetype::all().len(), 8);
    for archetype in EnemyArchetype::all() {
        let profile = archetype_behavior_profile(*archetype);
        assert!(!profile.primary_weapon_id.is_empty());
        assert_eq!(EnemyArchetype::from_label(archetype.as_str()), Some(*archetype));
    }

    // Exercise all 8 enemy archetypes in the live showcase encounter.
    let mut showcase = compose_full_8_archetype_showcase(0xD311_4043, CombatClock::TacticalTurns);
    assert!(matches!(
        choose_archetype_intent(&showcase, "bruiser_1").map(|i| i.kind),
        Some(CombatIntentKind::UseWeapon { ref weapon_id, .. }) if weapon_id == "iron_shove"
    ));

    showcase.combatants.get_mut("warden_1").unwrap().hp *= 0.50;
    assert!(matches!(
        choose_archetype_intent(&showcase, "warden_1").map(|i| i.kind),
        Some(CombatIntentKind::Defend { defense_kind: DefenseKind::Guard, .. })
    ));

    assert!(matches!(
        choose_archetype_intent(&showcase, "archer_1").map(|i| i.kind),
        Some(CombatIntentKind::UseWeapon { ref weapon_id, .. }) if weapon_id == "longbow_shot"
    ));

    showcase.combatants.get_mut("hero").unwrap().position = [8.0, 0.0, -2.0];
    assert!(matches!(
        choose_archetype_intent(&showcase, "caster_1").map(|i| i.kind),
        Some(CombatIntentKind::UseWeapon { ref weapon_id, .. }) if weapon_id == "storm_arc"
    ));
    showcase.combatants.get_mut("hero").unwrap().position = [0.0, 2.0, 0.0];

    showcase.combatants.get_mut("skirmisher_1").unwrap().hp *= 0.20;
    assert!(matches!(
        choose_archetype_intent(&showcase, "skirmisher_1").map(|i| i.kind),
        Some(CombatIntentKind::MoveTo { .. })
    ));

    let mut windup = CombatIntent::use_weapon("hero", "cinder_bolt", "controller_1");
    windup.resolve_immediately_in_turn = false;
    let queued = submit_action(&mut showcase, windup, CombatClock::TacticalTurns)
        .expect("queue windup for controller interrupt");
    assert!(matches!(
        choose_archetype_intent(&showcase, "controller_1").map(|i| i.kind),
        Some(CombatIntentKind::InterruptTarget { target_action_id, .. })
            if Some(target_action_id) == queued.action_id
    ));

    assert!(matches!(
        choose_archetype_intent(&showcase, "swarm_1").map(|i| i.kind),
        Some(CombatIntentKind::UseWeapon { ref weapon_id, .. }) if weapon_id == "pack_bite"
    ));

    for (phase, expected_weapon) in [
        (1u8, "boss_halberd_sweep"),
        (2u8, "boss_cataclysm_slam"),
        (3u8, "boss_cinder_nova"),
    ] {
        let boss = showcase.combatants.get_mut("apex_boss_1").unwrap();
        boss.position = [3.5, 2.0, 0.0];
        boss.boss_phase = phase;
        assert!(matches!(
            choose_archetype_intent(&showcase, "apex_boss_1").map(|i| i.kind),
            Some(CombatIntentKind::UseWeapon { ref weapon_id, .. }) if weapon_id == expected_weapon
        ));
    }

    // Tactical preview surfaces wet-shock chain and ledge hazard accurately.
    let preview_world = compose_full_8_archetype_showcase(0xD311_4044, CombatClock::TacticalTurns);
    let storm_preview = build_tactical_preview(
        &preview_world,
        "hero",
        Some("storm_arc"),
        Some("caster_1"),
        Some([2.0, 2.0, 0.0]),
    );
    assert!(storm_preview.can_execute && storm_preview.has_high_ground);
    assert_eq!(storm_preview.surface_chain_preview, vec!["puddle_a", "puddle_b"]);

    // Single-truth elemental + ledge fall parity across RealTime vs TacticalTurns.
    let mut rt = build_elemental_ledge_arena(0xA57A_4040, CombatClock::RealTime);
    let mut tb = build_elemental_ledge_arena(0xA57A_4040, CombatClock::TacticalTurns);

    let rt_rcpt = submit_action(
        &mut rt,
        CombatIntent::use_weapon("hero", "cinder_blade", "foe_1"),
        CombatClock::RealTime,
    )
    .expect("RT cinder_blade");
    let rt_events = step_combat_ms(&mut rt, rt_rcpt.impact_at_ms.expect("impact_at_ms"));

    let tb_rcpt = submit_action(
        &mut tb,
        CombatIntent::use_weapon("hero", "cinder_blade", "foe_1"),
        CombatClock::TacticalTurns,
    )
    .expect("TB cinder_blade");

    assert_eq!(rt.sim_ms, tb.sim_ms);
    assert_eq!(rt_rcpt.stamina_spent, tb_rcpt.stamina_spent);
    assert_eq!(rt.combatants["hero"].cooldowns_ms, tb.combatants["hero"].cooldowns_ms);
    assert_eq!(rt.combatants["foe_1"].hp, tb.combatants["foe_1"].hp);
    assert_eq!(rt.combatants["foe_1"].position, tb.combatants["foe_1"].position);
    assert_eq!(rt.environment.surfaces["oil_b"].element, "fire");
    assert_eq!(tb.environment.surfaces["oil_b"].element, "fire");
    assert!(rt.status_store.has_status(&actor_target_ref("foe_1"), "burning"));
    assert!(tb.status_store.has_status(&actor_target_ref("foe_1"), "burning"));
    let expected_fall = compute_ledge_fall_damage(5.0);
    assert_eq!(tb_rcpt.ledge_fall_damage, expected_fall);
    assert!(rt_events.iter().any(|ev| matches!(
        ev.kind,
        CombatEventKind::LedgeFall { fall_damage, .. } if (fall_damage - expected_fall).abs() < 1e-4
    )));
}

#[test]
fn pillar3_lossless_mid_encounter_clock_switching_and_deterministic_replay() {
    let mut state = compose_full_8_archetype_showcase(0x5017_4045, CombatClock::RealTime);

    let blade_id = ActionId(
        submit_action(
            &mut state,
            CombatIntent::use_weapon("hero", "cinder_blade", "bruiser_1"),
            CombatClock::RealTime,
        )
        .expect("blade")
        .action_id
        .expect("blade id"),
    );
    let arrow_id = ActionId(
        submit_action(
            &mut state,
            CombatIntent::use_weapon("archer_1", "longbow_shot", "hero"),
            CombatClock::RealTime,
        )
        .expect("arrow")
        .action_id
        .expect("arrow id"),
    );

    // Advance 250ms: blade settled (cooldown + burning active), arrow in flight.
    let _ = step_combat_ms(&mut state, 250);
    assert!(state.timeline.is_settled(blade_id));
    assert_eq!(state.timeline.in_flight_projectiles(state.sim_ms), vec![arrow_id]);
    assert!(state.status_store.has_status(&actor_target_ref("bruiser_1"), "burning"));

    let spell_id = ActionId(
        submit_action(
            &mut state,
            CombatIntent::use_weapon("caster_1", "storm_arc", "hero"),
            CombatClock::RealTime,
        )
        .expect("spell")
        .action_id
        .expect("spell id"),
    );
    assert_eq!(state.timeline.pending_windup_actions(state.sim_ms), vec![spell_id]);

    let cd_before = state.combatants["hero"].cooldowns_ms.clone();
    let bruiser_hp_before = state.combatants["bruiser_1"].hp;
    let hero_hp_before = state.combatants["hero"].hp;

    // Switch 1: RealTime -> TacticalTurns mid-encounter.
    let sw1 = switch_clock(&mut state, CombatClock::TacticalTurns);
    assert!(sw1.switched && sw1.from == CombatClock::RealTime && sw1.to == CombatClock::TacticalTurns);
    assert!(sw1.preserved_cooldowns >= 3);
    assert_eq!(sw1.preserved_projectiles, 1);
    assert_eq!(sw1.preserved_windups, 1);
    assert!(sw1.preserved_statuses >= 1);
    assert_eq!(state.combatants["hero"].cooldowns_ms, cd_before);

    // Snapshot right after clock switch so we can replay identically from JSON.
    let mid_snapshot = serde_json::to_string(&state).expect("serialize mid-combat state");
    let mut replayed: CombatState =
        serde_json::from_str(&mid_snapshot).expect("deserialize mid-combat state");

    for world in [&mut state, &mut replayed] {
        // Step 400ms in TacticalTurns: arrow resolves strictly once, spell enters flight.
        let tb_ev = step_combat_ms(world, 400);
        assert!(world.timeline.is_settled(arrow_id));
        assert!(world.combatants["hero"].hp < hero_hp_before);
        assert_eq!(world.timeline.in_flight_projectiles(world.sim_ms), vec![spell_id]);
        assert!(tb_ev.iter().any(|e| matches!(
            e.kind,
            CombatEventKind::ActionResolved { action_id, .. } if action_id == arrow_id.0
        )));

        // Switch 2: TacticalTurns -> RealTime; spell resolves & burning DOT ticks continuously.
        let sw2 = switch_clock(world, CombatClock::RealTime);
        assert!(sw2.switched && sw2.preserved_projectiles == 1);
        let rt_ev = step_combat_ms(world, 700);
        assert!(world.timeline.is_settled(spell_id));
        assert_eq!(world.timeline.settled_count(), 3);
        assert!(rt_ev.iter().any(|e| matches!(
            e.kind,
            CombatEventKind::StatusTick { ref actor_id, ref status_id, .. }
                if actor_id == "bruiser_1" && status_id == "burning"
        )));
        assert!(world.combatants["bruiser_1"].hp < bruiser_hp_before);

        // Switch 3: RealTime -> TacticalTurns verifies clean round-trip count & zero duplicate hits.
        let sw3 = switch_clock(world, CombatClock::TacticalTurns);
        assert!(sw3.switched && world.mode_switches == 3);
        let blade_hits = world
            .event_log
            .iter()
            .filter(|e| matches!(e.kind, CombatEventKind::ActionResolved { action_id, .. } if action_id == blade_id.0))
            .count();
        assert_eq!(blade_hits, 1, "settled blade hit must never duplicate across clock switches");
    }

    assert_eq!(
        serde_json::to_string(&state).expect("serialize final state"),
        serde_json::to_string(&replayed).expect("serialize replayed state"),
        "post-switch JSON combat replay must be byte-identical"
    );
}
