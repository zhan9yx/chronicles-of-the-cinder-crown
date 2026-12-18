//! Acceptance test suite for M3 Wave 308 Seat 308B:
//! Combat Tactics (`decide(senses, cooldowns, role, orders) -> TargetAndAction`),
//! 4-Squad Raid Planner, and Formation Geometry & Friendly-Fire Validation.

use seed_core::causal_trace::CausalTrace;
use seed_core::combat_tactics::{
    ActionCooldowns, ActionObservation, CombatActionKind, EnvHazardKind, EnvTrapObservation,
    IntelligenceTier, LimbAvailability, LimbRequirement, PlayerStrategyOverride, SensedSelf,
    TacticalOrders, TacticalSenses, TacticalUnit, TacticsOrder, TacticsPlanner, TargetObservation,
    decide,
};
use seed_core::formation::{
    FormationAnchor, FormationError, FormationKind, FormationMemberSpec, ObstacleCircle,
    compute_squad_formation, has_friendly_fire_on_segment,
};
use seed_core::personality::{HabitFlags, PersonalityProfile};
use seed_core::raid_planner::{
    CommanderStatus, RaidEncounterBrief, RaidPlannerError, SquadDirectiveKind, SquadState,
    commander_from_raid_seats, directive_to_tactical_orders, issue_squad_directive,
    plan_four_squad_raid,
};
use seed_core::raid_seats::{RaidPartySeats, SeatMember, reserve_slot};
use seed_core::taxonomy::{CombatRole, Rank, SubTag};
use seed_core::{INSTALLED_TICKETS, REGISTERED_CORE_MODULES};

fn make_default_actions() -> Vec<ActionObservation> {
    vec![
        ActionObservation {
            action_id: "bow_shot".to_string(),
            kind: CombatActionKind::RangedShot,
            min_range_m: 3.0,
            max_range_m: 18.0,
            requires_line_of_sight: true,
            required_limbs: LimbRequirement::TwoArms,
            causes_friendly_fire: false,
            triggers_wet_or_oil: false,
            is_fire_based: false,
        },
        ActionObservation {
            action_id: "sidearm_dagger".to_string(),
            kind: CombatActionKind::MeleeStrike,
            min_range_m: 0.0,
            max_range_m: 2.5,
            requires_line_of_sight: true,
            required_limbs: LimbRequirement::OneArm,
            causes_friendly_fire: false,
            triggers_wet_or_oil: false,
            is_fire_based: false,
        },
        ActionObservation {
            action_id: "flank_blade".to_string(),
            kind: CombatActionKind::FlankStrike,
            min_range_m: 0.0,
            max_range_m: 4.0,
            requires_line_of_sight: true,
            required_limbs: LimbRequirement::OneArmAndLegs,
            causes_friendly_fire: false,
            triggers_wet_or_oil: false,
            is_fire_based: false,
        },
        ActionObservation {
            action_id: "spark_oil_flask".to_string(),
            kind: CombatActionKind::EnvTrapTrigger,
            min_range_m: 0.0,
            max_range_m: 14.0,
            requires_line_of_sight: true,
            required_limbs: LimbRequirement::OneArm,
            causes_friendly_fire: false,
            triggers_wet_or_oil: true,
            is_fire_based: true,
        },
        ActionObservation {
            action_id: "shield_guard".to_string(),
            kind: CombatActionKind::GuardAlly,
            min_range_m: 0.0,
            max_range_m: 5.0,
            requires_line_of_sight: true,
            required_limbs: LimbRequirement::OneArm,
            causes_friendly_fire: false,
            triggers_wet_or_oil: false,
            is_fire_based: false,
        },
        ActionObservation {
            action_id: "kite_step".to_string(),
            kind: CombatActionKind::KiteMove,
            min_range_m: 0.0,
            max_range_m: 10.0,
            requires_line_of_sight: false,
            required_limbs: LimbRequirement::Legs,
            causes_friendly_fire: false,
            triggers_wet_or_oil: false,
            is_fire_based: false,
        },
        ActionObservation {
            action_id: "war_rally".to_string(),
            kind: CombatActionKind::CommanderRally,
            min_range_m: 0.0,
            max_range_m: 20.0,
            requires_line_of_sight: false,
            required_limbs: LimbRequirement::Voice,
            causes_friendly_fire: false,
            triggers_wet_or_oil: false,
            is_fire_based: false,
        },
    ]
}

#[test]
fn ticket_308b_is_auto_registered_by_build_rs() {
    assert!(
        INSTALLED_TICKETS.contains(&"308B"),
        "build.rs must auto-register 308B when raid_planner.rs and formation.rs exist"
    );
    assert!(
        REGISTERED_CORE_MODULES.contains(&("raid_planner", "308B")),
        "raid_planner must be registered under 308B"
    );
    assert!(
        REGISTERED_CORE_MODULES.contains(&("formation", "308B")),
        "formation must be registered under 308B"
    );
}

#[test]
fn combat_tactics_legacy_m1_m2_api_remains_100_percent_backward_compatible() {
    let mut trace = CausalTrace::new(8);
    let self_unit = TacticalUnit {
        unit_id: "elite_stalker".to_string(),
        team: 2,
        hp_ratio01: 1.0,
        rank: Rank::Elite,
        role: CombatRole::Warrior,
        sub_tags: vec![SubTag::Strategist],
        position: [0.0, 0.0, 0.0],
        is_wet: false,
        near_oil: false,
    };
    let enemies = vec![
        TacticalUnit {
            unit_id: "front_tank".to_string(),
            team: 1,
            hp_ratio01: 1.0,
            rank: Rank::Elite,
            role: CombatRole::Tank,
            sub_tags: vec![],
            position: [2.0, 0.0, 0.0],
            is_wet: false,
            near_oil: false,
        },
        TacticalUnit {
            unit_id: "back_healer".to_string(),
            team: 1,
            hp_ratio01: 0.9,
            rank: Rank::Elite,
            role: CombatRole::Healer,
            sub_tags: vec![],
            position: [10.0, 0.0, 0.0],
            is_wet: false,
            near_oil: false,
        },
    ];
    let high_int = PersonalityProfile::new(0.6, 0.7, 0.5, 0.7, 0.5, 0.5, 0.90);
    let decision = TacticsPlanner::plan(&self_unit, &high_int, &[], &enemies, Some(&mut trace));
    assert_eq!(decision.tier, IntelligenceTier::Mastermind);
    assert_eq!(decision.order, TacticsOrder::FocusHealer);
    assert_eq!(decision.target_unit_id.as_deref(), Some("back_healer"));
    assert_eq!(trace.len(), 1);
}

#[test]
fn blind_spot_anti_cheat_and_target_action_observation_separation() {
    let senses = TacticalSenses {
        tick: 10,
        self_unit: SensedSelf {
            actor_id: "scout_ai".to_string(),
            team: 2,
            hp_ratio01: 1.0,
            rank: Rank::Elite,
            position: [0.0, 0.0, 0.0],
            personality: PersonalityProfile::new(0.6, 0.7, 0.5, 0.7, 0.5, 0.5, 0.92),
            habits: HabitFlags::default(),
            limbs: LimbAvailability::default(),
            is_player_controlled: false,
            can_issue_commands: false,
            is_alive: true,
            is_incapacitated: false,
            kite_path_clear: true,
        },
        target_observations: vec![
            TargetObservation {
                unit_id: "hidden_healer_in_blindspot".to_string(),
                team: 1,
                hp_ratio01: 0.3,
                rank: Rank::Elite,
                role: CombatRole::Healer,
                position: [8.0, 0.0, 0.0],
                visible: true,
                in_line_of_sight: true,
                in_blind_spot: true,
                stealthed: false,
                is_wet: true,
                near_oil: true,
                reachable_path_m: Some(8.0),
                flank_path_clear: true,
                flank_path_m: Some(8.5),
                friendly_fire_risk: false,
                casting_interruptible: true,
            },
            TargetObservation {
                unit_id: "visible_warrior".to_string(),
                team: 1,
                hp_ratio01: 0.9,
                rank: Rank::Common,
                role: CombatRole::Warrior,
                position: [10.0, 0.0, 0.0],
                visible: true,
                in_line_of_sight: true,
                in_blind_spot: false,
                stealthed: false,
                is_wet: false,
                near_oil: false,
                reachable_path_m: Some(10.0),
                flank_path_clear: false,
                flank_path_m: None,
                friendly_fire_risk: false,
                casting_interruptible: false,
            },
        ],
        action_observations: make_default_actions(),
        env_traps: vec![EnvTrapObservation {
            trap_id: "oil_pool_blind".to_string(),
            position: [8.0, 0.0, 0.0],
            hazard_kind: EnvHazardKind::Oil,
            visible: true,
            in_blind_spot: false,
            trigger_path_m: Some(8.0),
            enemies_in_zone: vec!["hidden_healer_in_blindspot".to_string()],
            allies_in_zone: vec![],
        }],
    };

    let res = decide(
        &senses,
        &ActionCooldowns::default(),
        &CombatRole::Ranger,
        &TacticalOrders::default(),
    );

    assert_eq!(res.observed_targets_count, 1);
    assert_eq!(res.target_unit_id.as_deref(), Some("visible_warrior"));
    assert_ne!(
        res.target_unit_id.as_deref(),
        Some("hidden_healer_in_blindspot")
    );
    assert!(
        res.rejected_reasons
            .iter()
            .any(|r| r == "blind_spot_excluded:hidden_healer_in_blindspot")
    );
    assert!(
        res.rejected_reasons
            .iter()
            .any(|r| r == "trap_no_visible_enemy:oil_pool_blind")
    );
}

#[test]
fn broken_arm_archer_switches_move_to_one_arm_sidearm() {
    let senses = TacticalSenses {
        tick: 20,
        self_unit: SensedSelf {
            actor_id: "archer_injured".to_string(),
            team: 1,
            hp_ratio01: 0.85,
            rank: Rank::Elite,
            position: [0.0, 0.0, 0.0],
            personality: PersonalityProfile::new(0.6, 0.5, 0.5, 0.7, 0.4, 0.6, 0.80),
            habits: HabitFlags::default(),
            limbs: LimbAvailability {
                left_arm_intact: false,
                right_arm_intact: true,
                legs_intact: true,
                voice_intact: true,
            },
            is_player_controlled: false,
            can_issue_commands: false,
            is_alive: true,
            is_incapacitated: false,
            kite_path_clear: false,
        },
        target_observations: vec![TargetObservation {
            unit_id: "raider_close".to_string(),
            team: 2,
            hp_ratio01: 0.7,
            rank: Rank::Common,
            role: CombatRole::Warrior,
            position: [2.0, 0.0, 0.0],
            visible: true,
            in_line_of_sight: true,
            in_blind_spot: false,
            stealthed: false,
            is_wet: false,
            near_oil: false,
            reachable_path_m: Some(2.0),
            flank_path_clear: false,
            flank_path_m: None,
            friendly_fire_risk: false,
            casting_interruptible: false,
        }],
        action_observations: make_default_actions(),
        env_traps: vec![],
    };

    let res = decide(
        &senses,
        &ActionCooldowns::default(),
        &CombatRole::Ranger,
        &TacticalOrders::default(),
    );

    assert!(res.limb_fallback_triggered);
    assert_eq!(res.action_id, "sidearm_dagger");
    assert_eq!(res.action_kind, CombatActionKind::MeleeStrike);
    assert!(
        res.rejected_reasons
            .iter()
            .any(|r| r == "limb_blocked:bow_shot")
    );
}

#[test]
fn intelligence_tier_and_habits_are_independent_and_env_trap_checks_friendly_fire() {
    let base_self = SensedSelf {
        actor_id: "tactician_wolf".to_string(),
        team: 1,
        hp_ratio01: 1.0,
        rank: Rank::Elite,
        position: [0.0, 0.0, 0.0],
        personality: PersonalityProfile::new(0.6, 0.8, 0.5, 0.7, 0.4, 0.6, 0.90),
        habits: HabitFlags {
            fire_fearing: false,
            ..HabitFlags::default()
        },
        limbs: LimbAvailability::default(),
        is_player_controlled: false,
        can_issue_commands: false,
        is_alive: true,
        is_incapacitated: false,
        kite_path_clear: true,
    };

    let targets = vec![TargetObservation {
        unit_id: "oiled_brute".to_string(),
        team: 2,
        hp_ratio01: 0.9,
        rank: Rank::Common,
        role: CombatRole::Warrior,
        position: [8.0, 0.0, 0.0],
        visible: true,
        in_line_of_sight: true,
        in_blind_spot: false,
        stealthed: false,
        is_wet: false,
        near_oil: true,
        reachable_path_m: Some(8.0),
        flank_path_clear: false,
        flank_path_m: None,
        friendly_fire_risk: false,
        casting_interruptible: false,
    }];

    // Case A: Safe oil trap + non-fire-fearing Mastermind -> triggers oil trap.
    let senses_safe = TacticalSenses {
        tick: 30,
        self_unit: base_self.clone(),
        target_observations: targets.clone(),
        action_observations: make_default_actions(),
        env_traps: vec![EnvTrapObservation {
            trap_id: "oil_barrel_01".to_string(),
            position: [8.0, 0.0, 0.0],
            hazard_kind: EnvHazardKind::Oil,
            visible: true,
            in_blind_spot: false,
            trigger_path_m: Some(8.0),
            enemies_in_zone: vec!["oiled_brute".to_string()],
            allies_in_zone: vec![],
        }],
    };
    let d_trigger = decide(
        &senses_safe,
        &ActionCooldowns::default(),
        &CombatRole::Ranger,
        &TacticalOrders::default(),
    );
    assert_eq!(d_trigger.intelligence_tier, IntelligenceTier::Mastermind);
    assert_eq!(d_trigger.order, TacticsOrder::TriggerEnvTrap);
    assert_eq!(d_trigger.action_id, "spark_oil_flask");

    // Case B: Same Mastermind intelligence, but fire_fearing habit = true -> still Mastermind, avoids oil trap.
    let mut self_fear = base_self.clone();
    self_fear.habits.fire_fearing = true;
    let senses_fear = TacticalSenses {
        self_unit: self_fear,
        ..senses_safe.clone()
    };
    let d_fear = decide(
        &senses_fear,
        &ActionCooldowns::default(),
        &CombatRole::Ranger,
        &TacticalOrders::default(),
    );
    assert_eq!(d_fear.intelligence_tier, IntelligenceTier::Mastermind);
    assert!(d_fear.habits.fire_fearing);
    assert_ne!(d_fear.order, TacticsOrder::TriggerEnvTrap);
    assert_eq!(d_fear.action_id, "bow_shot");

    // Case C: Ally inside oil trap zone -> friendly fire check blocks trap.
    let mut senses_ff = senses_safe;
    senses_ff.env_traps[0].allies_in_zone = vec!["ally_vanguard".to_string()];
    let d_ff = decide(
        &senses_ff,
        &ActionCooldowns::default(),
        &CombatRole::Ranger,
        &TacticalOrders::default(),
    );
    assert_ne!(d_ff.order, TacticsOrder::TriggerEnvTrap);
    assert!(
        d_ff.rejected_reasons
            .iter()
            .any(|r| r == "trap_friendly_fire:oil_barrel_01")
    );
}

#[test]
fn absent_commander_never_issues_orders_and_player_can_override_own_strategy() {
    let mut seats = RaidPartySeats::new("raid_cinder_308b");
    seats.set_current_tick(100);
    let t = match reserve_slot(&mut seats, SeatMember::player("cmd_aria", Some(0)), 50) {
        Ok(ticket) => ticket,
        Err(err) => panic!("reserve_slot failed: {err}"),
    };
    if let Err(err) = seats.accept_invite(&t.ticket_id, true, false, 101) {
        panic!("accept_invite failed: {err}");
    }
    if let Err(err) = seats.authorize_commander("cmd_aria") {
        panic!("authorize_commander failed: {err}");
    }

    // Commander is authorized in roster, but absent from the encounter.
    let absent_cmd = match commander_from_raid_seats(&seats, false) {
        Some(c) => c,
        None => panic!("expected commander status from raid seats"),
    };
    assert!(!absent_cmd.is_valid_to_command());
    assert_eq!(
        issue_squad_directive(
            &absent_cmd,
            0,
            SquadDirectiveKind::FocusTarget,
            Some("boss_01".to_string()),
            None,
        ),
        Err(RaidPlannerError::CommanderAbsent {
            commander_id: "cmd_aria".to_string()
        })
    );

    let squads = vec![
        SquadState {
            squad_index: 0,
            member_ids: vec!["s0_tank".to_string()],
            living_count: 1,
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
            member_ids: vec!["s1_scout".to_string()],
            living_count: 1,
            has_healer: false,
            has_tank: false,
            avg_hp_ratio01: 0.9,
            reachable_to_primary: true,
            flank_corridor_open: true,
            trap_hazard_available: false,
            friendly_fire_safe: true,
        },
        SquadState {
            squad_index: 2,
            member_ids: vec!["s2_sapper".to_string()],
            living_count: 1,
            has_healer: false,
            has_tank: false,
            avg_hp_ratio01: 0.85,
            reachable_to_primary: true,
            flank_corridor_open: false,
            trap_hazard_available: true,
            friendly_fire_safe: true,
        },
        SquadState {
            squad_index: 3,
            member_ids: vec!["s3_wounded".to_string()],
            living_count: 1,
            has_healer: true,
            has_tank: false,
            avg_hp_ratio01: 0.35,
            reachable_to_primary: true,
            flank_corridor_open: false,
            trap_hazard_available: false,
            friendly_fire_safe: true,
        },
    ];

    let brief_absent = RaidEncounterBrief {
        encounter_id: "enc_four_squads".to_string(),
        tick: 110,
        primary_target_id: Some("boss_drake".to_string()),
        enemy_healer_id: Some("cult_priest".to_string()),
        vip_ally_id: Some("vip_sage".to_string()),
        trap_target_id: Some("oil_choke".to_string()),
        commander: Some(absent_cmd),
        squads: squads.clone(),
    };
    let plan_absent = plan_four_squad_raid(&brief_absent);
    assert!(!plan_absent.commander_active);
    assert!(
        plan_absent
            .squad_directives
            .iter()
            .all(|d| d.issued_by_commander.is_none() && d.directive == SquadDirectiveKind::Autonomous)
    );

    // Present, alive, authorized commander coordinates all 4 squads distinctly.
    let present_cmd = CommanderStatus {
        commander_id: "cmd_aria".to_string(),
        present_in_encounter: true,
        alive: true,
        authorized: true,
        squad_index: 0,
    };
    let brief_present = RaidEncounterBrief {
        commander: Some(present_cmd),
        ..brief_absent
    };
    let plan_present = plan_four_squad_raid(&brief_present);
    assert!(plan_present.commander_active);
    assert_eq!(plan_present.squad_directives.len(), 4);
    assert_eq!(
        plan_present.squad_directives[0].directive,
        SquadDirectiveKind::ProtectVip
    );
    assert_eq!(
        plan_present.squad_directives[1].directive,
        SquadDirectiveKind::FlankManeuver
    );
    assert_eq!(
        plan_present.squad_directives[2].directive,
        SquadDirectiveKind::EnvTrapSetup
    );
    assert_eq!(
        plan_present.squad_directives[3].directive,
        SquadDirectiveKind::RallyRegroup
    );

    // Player overrides their own auto strategy while NPC ignores player_override.
    let player_override = Some(PlayerStrategyOverride {
        action_id: "kite_step".to_string(),
        target_unit_id: None,
        order: Some(TacticsOrder::KiteBack),
    });
    let orders = directive_to_tactical_orders(&plan_present, 1, player_override);

    let player_senses = TacticalSenses {
        tick: 112,
        self_unit: SensedSelf {
            actor_id: "player_hero".to_string(),
            team: 1,
            hp_ratio01: 1.0,
            rank: Rank::Elite,
            position: [0.0, 0.0, 0.0],
            personality: PersonalityProfile::new(0.7, 0.6, 0.5, 0.8, 0.4, 0.7, 0.85),
            habits: HabitFlags::default(),
            limbs: LimbAvailability::default(),
            is_player_controlled: true,
            can_issue_commands: false,
            is_alive: true,
            is_incapacitated: false,
            kite_path_clear: true,
        },
        target_observations: vec![TargetObservation {
            unit_id: "cult_priest".to_string(),
            team: 2,
            hp_ratio01: 0.8,
            rank: Rank::Elite,
            role: CombatRole::Healer,
            position: [8.0, 0.0, 0.0],
            visible: true,
            in_line_of_sight: true,
            in_blind_spot: false,
            stealthed: false,
            is_wet: false,
            near_oil: false,
            reachable_path_m: Some(8.0),
            flank_path_clear: true,
            flank_path_m: Some(8.0),
            friendly_fire_risk: false,
            casting_interruptible: false,
        }],
        action_observations: make_default_actions(),
        env_traps: vec![],
    };

    let d_player = decide(
        &player_senses,
        &ActionCooldowns::default(),
        &CombatRole::Ranger,
        &orders,
    );
    assert!(d_player.override_applied);
    assert_eq!(d_player.action_id, "kite_step");
    assert_eq!(d_player.order, TacticsOrder::KiteBack);

    let mut npc_senses = player_senses;
    npc_senses.self_unit.actor_id = "npc_companion".to_string();
    npc_senses.self_unit.is_player_controlled = false;
    let d_npc = decide(
        &npc_senses,
        &ActionCooldowns::default(),
        &CombatRole::Ranger,
        &orders,
    );
    assert!(!d_npc.override_applied);
    assert!(d_npc.commander_order_honored);
    assert_eq!(d_npc.action_id, "bow_shot");
    assert_eq!(d_npc.target_unit_id.as_deref(), Some("cult_priest"));
}

#[test]
fn formation_geometry_obstacle_clearance_and_friendly_fire_corridor() {
    let anchor = FormationAnchor {
        origin: [0.0, 0.0, 0.0],
        facing_xz: [0.0, 1.0],
        spacing_m: 2.0,
    };
    let members = vec![
        FormationMemberSpec {
            member_id: "healer_01".to_string(),
            role: CombatRole::Healer,
            alive: true,
            legs_intact: true,
        },
        FormationMemberSpec {
            member_id: "tank_01".to_string(),
            role: CombatRole::Tank,
            alive: true,
            legs_intact: true,
        },
        FormationMemberSpec {
            member_id: "ranger_01".to_string(),
            role: CombatRole::Ranger,
            alive: true,
            legs_intact: true,
        },
    ];
    // Godot frame is right-handed Y-up, so a squad facing +Z has its left flank
    // (local_right = -1) on +X.
    let obstacles = vec![ObstacleCircle {
        center: [2.0, 0.0, 2.0],
        radius_m: 0.6,
    }];

    let layout = match compute_squad_formation(
        FormationKind::Phalanx,
        0,
        &anchor,
        &members,
        &obstacles,
        Some([0.0, 0.0, 12.0]),
    ) {
        Ok(l) => l,
        Err(err) => panic!("compute_squad_formation failed: {err}"),
    };

    assert_eq!(layout.slots.len(), 3);
    assert_eq!(layout.slots[0].member_id, "tank_01");
    assert!(layout.slots[0].is_frontline);
    // Slot 1 (2.0, 0.0, 2.0) sits inside the obstacle circle.
    assert_eq!(layout.blocked_slots, vec![1]);

    // Direct segment friendly-fire test: ally directly between shooter and target.
    let blockers = has_friendly_fire_on_segment(
        [0.0, 0.0, 0.0],
        [0.0, 0.0, 10.0],
        &[
            ("ally_in_line".to_string(), [0.2, 0.0, 5.0]),
            ("ally_safe_side".to_string(), [3.0, 0.0, 5.0]),
        ],
        0.75,
    );
    assert_eq!(blockers, vec!["ally_in_line".to_string()]);

    assert_eq!(
        compute_squad_formation(FormationKind::Wedge, 4, &anchor, &members, &[], None),
        Err(FormationError::InvalidSquadIndex {
            squad_index: 4,
            max_squads: 4,
        })
    );
}
