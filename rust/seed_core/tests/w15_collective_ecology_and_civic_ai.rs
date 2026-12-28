//! Wave 1C collective monster pack/lair AI coordination and civic/formation/raid
//! deterministic verification suite.

use seed_core::daily_jobs::{
    choreograph_npc_action, daily_activity, DailyActivity, DutyHours, NpcChoreographyContext,
    NpcProfession, NpcSchedulePhase, NpcSocialMood, NpcStationKind, Occupation, ScheduleConditions,
    SocietyWeather, WarAlert,
};
use seed_core::ecology_ai::{
    decide_collective_camp_behavior, CampMemberSnapshot, CampRole, CampState, CollectiveCampInput,
    EcologyIntent,
};
use seed_core::formation::{
    compute_squad_formation, FormationAnchor, FormationKind, FormationMemberSpec, ObstacleCircle,
};
use seed_core::raid_planner::{
    plan_four_squad_raid, CommanderStatus, RaidEncounterBrief, SquadDirectiveKind, SquadState,
};
use seed_core::taxonomy::CombatRole;
use std::collections::BTreeMap;

fn member(
    actor_id: &str,
    species_id: &str,
    role: CampRole,
    hp_ratio: f32,
    pos: [f32; 3],
    has_weapon: bool,
) -> CampMemberSnapshot {
    CampMemberSnapshot {
        actor_id: actor_id.to_string(),
        species_id: species_id.to_string(),
        role,
        hp_ratio,
        pos,
        has_weapon,
    }
}

#[test]
fn unarmed_armed_roles_grab_weapon_rack_in_calm_and_alert_states() {
    let rack_pos = [12.0, 2.0, -8.0];
    let calm_input = CollectiveCampInput {
        camp_id: "camp_rack_calm".to_string(),
        camp_species_id: "goblin".to_string(),
        lair_tier: 1,
        camp_state: CampState::CalmRoutine,
        members: vec![
            member("gob_unarmed", "goblin", CampRole::Grunt, 1.0, [0.0, 0.0, 0.0], false),
            member("gob_armed", "goblin", CampRole::Grunt, 1.0, [2.0, 0.0, 0.0], true),
        ],
        weapon_rack_pos: rack_pos,
        burrow_entry_pos: [-10.0, 0.0, -10.0],
        time_of_day_h: 13.0,
        ..CollectiveCampInput::default()
    };

    let calm_dec = decide_collective_camp_behavior(&calm_input);
    let unarmed_calm = calm_dec
        .member_orders
        .iter()
        .find(|o| o.actor_id == "gob_unarmed");
    assert!(unarmed_calm.is_some());
    if let Some(order) = unarmed_calm {
        assert_eq!(order.intent, EcologyIntent::GrabWeaponRack);
        assert_eq!(order.order_kind, "grab_weapon_rack");
        assert_eq!(order.target_pos, rack_pos);
    }
    let armed_calm = calm_dec
        .member_orders
        .iter()
        .find(|o| o.actor_id == "gob_armed");
    assert!(armed_calm.is_some());
    if let Some(order) = armed_calm {
        assert_ne!(order.intent, EcologyIntent::GrabWeaponRack);
    }

    let alert_input = CollectiveCampInput {
        camp_state: CampState::CoordinatedEngage,
        intruder_pos: Some([0.0, 0.0, 18.0]),
        members: vec![
            member("gob_unarmed", "goblin", CampRole::Grunt, 1.0, [0.0, 0.0, 0.0], false),
            member("gob_shaman", "goblin", CampRole::Shaman, 1.0, [-3.0, 0.0, -2.0], false),
        ],
        ..calm_input
    };
    let alert_dec = decide_collective_camp_behavior(&alert_input);
    if let Some(grunt_ord) = alert_dec
        .member_orders
        .iter()
        .find(|o| o.actor_id == "gob_unarmed")
    {
        assert_eq!(grunt_ord.intent, EcologyIntent::GrabWeaponRack);
        assert_eq!(grunt_ord.target_pos, rack_pos);
    } else {
        panic!("missing unarmed grunt order");
    }
    if let Some(shaman_ord) = alert_dec
        .member_orders
        .iter()
        .find(|o| o.actor_id == "gob_shaman")
    {
        assert_ne!(shaman_ord.intent, EcologyIntent::GrabWeaponRack);
    } else {
        panic!("missing shaman order");
    }
}

#[test]
fn cross_lair_alarm_relay_fires_for_t2_and_t3_within_range_only() {
    let mut dists = BTreeMap::new();
    dists.insert("camp_near".to_string(), 62.0);
    dists.insert("camp_mid".to_string(), 110.0);
    dists.insert("camp_far".to_string(), 185.0);

    let base = CollectiveCampInput {
        camp_id: "camp_origin".to_string(),
        camp_species_id: "goblin".to_string(),
        camp_state: CampState::HornAlarmRally,
        members: vec![
            member("horn_1", "goblin", CampRole::HornBlower, 1.0, [0.0, 0.0, 0.0], true),
            member("grunt_1", "goblin", CampRole::Grunt, 1.0, [2.0, 0.0, 0.0], true),
        ],
        intruder_pos: Some([0.0, 0.0, 20.0]),
        nearby_camp_ids: vec![
            "camp_origin".to_string(),
            "camp_far".to_string(),
            "camp_mid".to_string(),
            "camp_near".to_string(),
            "camp_near".to_string(),
        ],
        nearby_camp_distances_m: dists,
        elapsed_alarm_s: 0.6,
        ..CollectiveCampInput::default()
    };

    // T1 never relays across lairs.
    let t1_dec = decide_collective_camp_behavior(&CollectiveCampInput {
        lair_tier: 1,
        ..base.clone()
    });
    assert!(t1_dec.relay_alarm_to_camps.is_empty());

    // T2 default relay range is 90m -> only camp_near.
    let t2_dec = decide_collective_camp_behavior(&CollectiveCampInput {
        lair_tier: 2,
        ..base.clone()
    });
    assert_eq!(t2_dec.relay_alarm_to_camps, vec!["camp_near".to_string()]);

    // T3 default relay range is 130m -> camp_mid and camp_near (sorted, deduplicated, no self).
    let t3_dec = decide_collective_camp_behavior(&CollectiveCampInput {
        lair_tier: 3,
        ..base
    });
    assert_eq!(
        t3_dec.relay_alarm_to_camps,
        vec!["camp_mid".to_string(), "camp_near".to_string()]
    );
}

#[test]
fn coordinated_engage_assigns_pincer_wedge_kite_shaman_and_drummer_roles() {
    let intruder = [0.0, 0.0, 24.0];
    let t2_input = CollectiveCampInput {
        camp_id: "camp_pack_t2".to_string(),
        camp_species_id: "orc".to_string(),
        lair_tier: 2,
        camp_state: CampState::CoordinatedEngage,
        members: vec![
            member("chief_1", "orc", CampRole::Chief, 0.80, [0.0, 0.0, 10.0], true),
            member("grunt_a", "orc", CampRole::Grunt, 0.42, [-2.0, 0.0, 9.0], true),
            member("grunt_b", "orc", CampRole::Grunt, 0.58, [2.0, 0.0, 9.0], true),
            member("bomber_1", "orc", CampRole::FireBomber, 1.0, [-3.0, 0.0, 3.0], true),
            member("lookout_1", "orc", CampRole::Lookout, 1.0, [3.0, 0.0, 3.0], true),
            member("shaman_1", "orc", CampRole::Shaman, 1.0, [0.0, 0.0, 2.0], true),
            member("drummer_1", "orc", CampRole::Drummer, 1.0, [-1.0, 0.0, 6.0], true),
        ],
        intruder_pos: Some(intruder),
        alpha_alive: true,
        elapsed_alarm_s: 3.0,
        ..CollectiveCampInput::default()
    };

    let d1 = decide_collective_camp_behavior(&t2_input);
    let d2 = decide_collective_camp_behavior(&t2_input);
    assert_eq!(d1, d2, "collective camp AI must be strictly deterministic");
    assert_eq!(d1.formation_kind, "flank_pincer");

    let grunt_a = d1.member_orders.iter().find(|o| o.actor_id == "grunt_a");
    let bomber = d1.member_orders.iter().find(|o| o.actor_id == "bomber_1");
    let shaman = d1.member_orders.iter().find(|o| o.actor_id == "shaman_1");
    let drummer = d1.member_orders.iter().find(|o| o.actor_id == "drummer_1");
    assert!(grunt_a.is_some() && bomber.is_some() && shaman.is_some() && drummer.is_some());

    if let (Some(g), Some(b), Some(s), Some(dr)) = (grunt_a, bomber, shaman, drummer) {
        assert_eq!(g.order_kind, "flank_pincer_slot");
        assert!(g.formation_slot_index.is_some());

        assert_eq!(b.order_kind, "kite_stagger_backline");
        assert!(b.formation_slot_index.is_some());
        let g_dist_z = (intruder[2] - g.target_pos[2]).abs();
        let b_dist_z = (intruder[2] - b.target_pos[2]).abs();
        assert!(
            b_dist_z > g_dist_z,
            "ranged backline must sit farther from intruder than melee pincer"
        );

        assert_eq!(s.order_kind, "shaman_heal_tether");
        assert_eq!(s.support_target_actor_id.as_deref(), Some("grunt_a"));

        assert_eq!(dr.order_kind, "drummer_cadence_aura");
        assert_eq!(dr.support_target_actor_id.as_deref(), Some("chief_1"));
    }

    // T3 stronghold with chief and >6 melee members batches cleanly into Wedge formation.
    let mut t3_members = vec![member("chief_w", "orc", CampRole::Chief, 1.0, [0.0, 0.0, 10.0], true)];
    for i in 0..7 {
        t3_members.push(member(
            &format!("brute_{i}"),
            "orc",
            CampRole::Grunt,
            1.0,
            [(i as f32) - 3.0, 0.0, 8.0],
            true,
        ));
    }
    let t3_dec = decide_collective_camp_behavior(&CollectiveCampInput {
        camp_id: "stronghold_t3".to_string(),
        lair_tier: 3,
        members: t3_members,
        ..t2_input
    });
    assert_eq!(t3_dec.formation_kind, "wedge");
    assert_eq!(t3_dec.member_orders.len(), 8);
    assert!(t3_dec
        .member_orders
        .iter()
        .all(|o| o.order_kind == "wedge_charge_slot" && o.formation_slot_index.is_some()));
}

#[test]
fn alpha_fall_morale_break_routs_living_species_but_not_undead_or_elementals() {
    let burrow = [-25.0, 1.0, -30.0];
    let goblin_rout = decide_collective_camp_behavior(&CollectiveCampInput {
        camp_id: "camp_gob_rout".to_string(),
        camp_species_id: "goblin".to_string(),
        lair_tier: 2,
        camp_state: CampState::CoordinatedEngage,
        alpha_alive: false,
        initial_member_count: 6,
        members: vec![
            member("g1", "goblin", CampRole::Grunt, 0.6, [0.0, 0.0, 0.0], true),
            member("g2", "goblin", CampRole::Scout, 0.5, [1.0, 0.0, 0.0], true),
        ],
        burrow_entry_pos: burrow,
        intruder_pos: Some([0.0, 0.0, 15.0]),
        elapsed_alarm_s: 9.0,
        ..CollectiveCampInput::default()
    });
    assert_eq!(goblin_rout.camp_state, CampState::RetreatBurrow);
    assert_eq!(goblin_rout.spawn_burrow_reinforcements, 0);
    assert!(goblin_rout.raid_pressure_delta < 0.0);
    assert!(goblin_rout
        .member_orders
        .iter()
        .all(|o| o.intent == EcologyIntent::RetreatToBurrow && o.target_pos == burrow));

    // Dead members kept inside Vec with hp_ratio == 0.0 also trigger rout ratio < 0.45.
    let wolf_rout = decide_collective_camp_behavior(&CollectiveCampInput {
        camp_id: "wolf_den".to_string(),
        camp_species_id: "wolf".to_string(),
        lair_tier: 1,
        camp_state: CampState::CoordinatedEngage,
        alpha_alive: false,
        members: vec![
            member("w_dead1", "wolf", CampRole::Alpha, 0.0, [0.0, 0.0, 0.0], true),
            member("w_dead2", "wolf", CampRole::Grunt, 0.0, [1.0, 0.0, 0.0], true),
            member("w_dead3", "wolf", CampRole::Grunt, 0.0, [2.0, 0.0, 0.0], true),
            member("w_alive", "wolf", CampRole::Grunt, 0.7, [3.0, 0.0, 0.0], true),
        ],
        burrow_entry_pos: burrow,
        intruder_pos: Some([0.0, 0.0, 12.0]),
        ..CollectiveCampInput::default()
    });
    assert_eq!(wolf_rout.camp_state, CampState::RetreatBurrow);
    assert_eq!(wolf_rout.member_orders.len(), 1);

    // Undead and elemental species stay fearless and never rout.
    for immune_sp in ["skeleton", "zombie", "fire_elemental"] {
        let hold = decide_collective_camp_behavior(&CollectiveCampInput {
            camp_id: format!("crypt_{immune_sp}"),
            camp_species_id: immune_sp.to_string(),
            lair_tier: 2,
            camp_state: CampState::CoordinatedEngage,
            alpha_alive: false,
            initial_member_count: 6,
            members: vec![member(
                "u1",
                immune_sp,
                CampRole::Grunt,
                0.8,
                [0.0, 0.0, 0.0],
                true,
            )],
            burrow_entry_pos: burrow,
            intruder_pos: Some([0.0, 0.0, 10.0]),
            ..CollectiveCampInput::default()
        });
        assert_eq!(
            hold.camp_state,
            CampState::CoordinatedEngage,
            "{immune_sp} must remain fearless on alpha fall"
        );
    }
}

#[test]
fn t2_and_t3_spawn_bounded_burrow_reinforcements_under_sustained_alarm() {
    let base = CollectiveCampInput {
        camp_id: "stronghold".to_string(),
        camp_species_id: "kobold".to_string(),
        camp_state: CampState::CoordinatedEngage,
        members: vec![
            member("k1", "kobold", CampRole::Grunt, 1.0, [0.0, 0.0, 0.0], true),
            member("k2", "kobold", CampRole::Lookout, 1.0, [1.0, 0.0, 2.0], true),
        ],
        intruder_pos: Some([0.0, 0.0, 18.0]),
        alpha_alive: true,
        ..CollectiveCampInput::default()
    };

    assert_eq!(
        decide_collective_camp_behavior(&CollectiveCampInput {
            lair_tier: 1,
            elapsed_alarm_s: 12.0,
            ..base.clone()
        })
        .spawn_burrow_reinforcements,
        0
    );
    assert_eq!(
        decide_collective_camp_behavior(&CollectiveCampInput {
            lair_tier: 2,
            elapsed_alarm_s: 5.9,
            ..base.clone()
        })
        .spawn_burrow_reinforcements,
        0
    );
    assert_eq!(
        decide_collective_camp_behavior(&CollectiveCampInput {
            lair_tier: 2,
            elapsed_alarm_s: 6.0,
            ..base.clone()
        })
        .spawn_burrow_reinforcements,
        1
    );
    assert_eq!(
        decide_collective_camp_behavior(&CollectiveCampInput {
            lair_tier: 3,
            elapsed_alarm_s: 8.5,
            ..base
        })
        .spawn_burrow_reinforcements,
        2
    );
}

#[test]
fn daily_jobs_choreography_and_war_alert_priorities_are_deterministic() {
    for prof in NpcProfession::ALL {
        let ctx = NpcChoreographyContext {
            profession: prof,
            schedule_phase: NpcSchedulePhase::Morning,
            weather: SocietyWeather::Clear,
            is_cold: false,
            station_kind: NpcStationKind::None,
            near_player: false,
            in_dialogue: false,
            social_mood: NpcSocialMood::Neutral,
            injured: false,
            variant_seed: 1,
        };
        let plan_a = choreograph_npc_action(&ctx);
        let plan_b = choreograph_npc_action(&ctx);
        assert_eq!(plan_a, plan_b);
        assert!(!plan_a.primary_action.is_empty());
        assert_ne!(plan_a.primary_action, "idle");
    }

    let raid_cond = ScheduleConditions {
        weather: SocietyWeather::Clear,
        alert: WarAlert::Raid,
        displaced: false,
        supply_blocked: false,
        quest_duty: false,
    };
    assert_eq!(
        daily_activity(10, Occupation::Guard, DutyHours::default(), raid_cond),
        DailyActivity::RespondToAlert
    );
    assert_eq!(
        daily_activity(10, Occupation::Merchant, DutyHours::default(), raid_cond),
        DailyActivity::Evacuate
    );
}

#[test]
fn formation_all_kinds_and_four_squad_raid_planner_commander_authority() {
    let anchor = FormationAnchor {
        origin: [10.0, 0.0, 10.0],
        facing_xz: [0.0, 1.0],
        spacing_m: 2.5,
    };
    let members = vec![
        FormationMemberSpec {
            member_id: "g_tank".to_string(),
            role: CombatRole::Tank,
            alive: true,
            legs_intact: true,
        },
        FormationMemberSpec {
            member_id: "g_war".to_string(),
            role: CombatRole::Warrior,
            alive: true,
            legs_intact: true,
        },
        FormationMemberSpec {
            member_id: "g_rng".to_string(),
            role: CombatRole::Ranger,
            alive: true,
            legs_intact: true,
        },
    ];
    for kind in [
        FormationKind::Phalanx,
        FormationKind::Wedge,
        FormationKind::SkirmishLine,
        FormationKind::ProtectiveRing,
        FormationKind::FlankPincer,
        FormationKind::KiteStagger,
    ] {
        match compute_squad_formation(kind, 0, &anchor, &members, &[], Some([10.0, 0.0, 26.0])) {
            Ok(layout) => {
                assert_eq!(layout.kind, kind);
                assert_eq!(layout.slots.len(), 3);
                assert!(layout.blocked_slots.is_empty());
            }
            Err(err) => panic!("formation {kind:?} failed: {err}"),
        }
    }

    // Obstacle on frontline center slot marks slot blocked.
    let obstacle = ObstacleCircle {
        center: [10.0, 0.0, 12.5],
        radius_m: 1.0,
    };
    match compute_squad_formation(
        FormationKind::Phalanx,
        0,
        &anchor,
        &members,
        &[obstacle],
        None,
    ) {
        Ok(layout) => assert!(!layout.blocked_slots.is_empty()),
        Err(err) => panic!("obstacle formation check failed: {err}"),
    }

    let squads = vec![
        SquadState {
            squad_index: 0,
            member_ids: vec!["g1".to_string(), "g2".to_string()],
            living_count: 2,
            has_healer: false,
            has_tank: true,
            avg_hp_ratio01: 0.9,
            reachable_to_primary: true,
            flank_corridor_open: false,
            trap_hazard_available: false,
            friendly_fire_safe: true,
        },
        SquadState {
            squad_index: 1,
            member_ids: vec!["g3".to_string(), "g4".to_string()],
            living_count: 2,
            has_healer: false,
            has_tank: false,
            avg_hp_ratio01: 0.85,
            reachable_to_primary: true,
            flank_corridor_open: true,
            trap_hazard_available: false,
            friendly_fire_safe: true,
        },
        SquadState {
            squad_index: 2,
            member_ids: vec!["g5".to_string()],
            living_count: 1,
            has_healer: true,
            has_tank: false,
            avg_hp_ratio01: 0.30,
            reachable_to_primary: true,
            flank_corridor_open: false,
            trap_hazard_available: false,
            friendly_fire_safe: true,
        },
        SquadState {
            squad_index: 3,
            member_ids: vec!["g6".to_string()],
            living_count: 1,
            has_healer: false,
            has_tank: false,
            avg_hp_ratio01: 0.95,
            reachable_to_primary: true,
            flank_corridor_open: false,
            trap_hazard_available: false,
            friendly_fire_safe: true,
        },
    ];

    let active_plan = plan_four_squad_raid(&RaidEncounterBrief {
        encounter_id: "gate_defense".to_string(),
        tick: 42,
        primary_target_id: Some("orc_chief".to_string()),
        enemy_healer_id: Some("orc_shaman".to_string()),
        vip_ally_id: Some("merchant_vip".to_string()),
        trap_target_id: None,
        commander: Some(CommanderStatus {
            commander_id: "warden_01".to_string(),
            present_in_encounter: true,
            alive: true,
            authorized: true,
            squad_index: 0,
        }),
        squads: squads.clone(),
    });
    assert!(active_plan.commander_active);
    assert_eq!(active_plan.squad_directives.len(), 4);
    assert_eq!(
        active_plan.squad_directives[0].directive,
        SquadDirectiveKind::ProtectVip
    );
    assert_eq!(
        active_plan.squad_directives[1].directive,
        SquadDirectiveKind::FlankManeuver
    );
    assert_eq!(
        active_plan.squad_directives[2].directive,
        SquadDirectiveKind::RallyRegroup
    );
    assert_eq!(
        active_plan.squad_directives[3].directive,
        SquadDirectiveKind::FocusTarget
    );

    let dead_cmd_plan = plan_four_squad_raid(&RaidEncounterBrief {
        encounter_id: "gate_defense_no_cmd".to_string(),
        tick: 43,
        primary_target_id: Some("orc_chief".to_string()),
        enemy_healer_id: Some("orc_shaman".to_string()),
        vip_ally_id: Some("merchant_vip".to_string()),
        trap_target_id: None,
        commander: Some(CommanderStatus {
            commander_id: "warden_01".to_string(),
            present_in_encounter: true,
            alive: false,
            authorized: true,
            squad_index: 0,
        }),
        squads,
    });
    assert!(!dead_cmd_plan.commander_active);
    assert!(dead_cmd_plan
        .squad_directives
        .iter()
        .all(|d| d.directive == SquadDirectiveKind::Autonomous && d.issued_by_commander.is_none()));
}
