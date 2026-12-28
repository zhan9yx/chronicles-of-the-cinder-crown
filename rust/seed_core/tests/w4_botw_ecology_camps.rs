//! Wave 4 BotW emergent monster camp ecology, alarm propagation, shift dozing,
//! improvised reactions, and zero-Additive action_vocab parity tests.

use seed_core::action_vocab::{ActionChannel, ActionVocabulary, BOTW_CAMP_PRIMITIVES};
use seed_core::causal_trace::CausalTrace;
use seed_core::ecology_ai::{
    CampLifeContext, CampRole, CampState, EcologyContext, EcologyIntent, EcologyPlanner,
};
use seed_core::personality::{HabitFlags, PersonalityProfile};

fn goblin_habits() -> HabitFlags {
    HabitFlags {
        diurnal: true,
        pack_social: true,
        scavenger: true,
        territorial: true,
        ..HabitFlags::default()
    }
}

#[test]
fn all_10_botw_camp_primitives_and_14_intents_resolve_without_additive_leaks() {
    assert_eq!(BOTW_CAMP_PRIMITIVES.len(), 10);
    assert_eq!(ActionVocabulary::botw_camp_primitives().len(), 10);

    for prim in ActionVocabulary::botw_camp_primitives() {
        let cue = ActionVocabulary::resolve_activity("goblin", prim, 42);
        assert_eq!(cue.primitive, *prim, "primitive {prim} must resolve to itself");
        assert_ne!(
            cue.channel,
            ActionChannel::Additive,
            "BotW primitive {prim} must never leak to ActionChannel::Additive"
        );
    }

    let intents = [
        EcologyIntent::RoastFoodAtFire,
        EcologyIntent::WarmHandsAtFire,
        EcologyIntent::CampfireBanter,
        EcologyIntent::InspectBaitFood,
        EcologyIntent::SentryLookoutScan,
        EcologyIntent::SentryDozeNod,
        EcologyIntent::BlowAlarmHorn,
        EcologyIntent::GrabWeaponRack,
        EcologyIntent::PointAndTaunt,
        EcologyIntent::ImprovisedRockToss,
        EcologyIntent::CowerInRainShelter,
        EcologyIntent::PanicFireScatter,
        EcologyIntent::CelebrateChestBeat,
        EcologyIntent::RetreatToBurrow,
    ];
    for intent in intents {
        assert!(intent.is_camp_life_intent());
        let cue = ActionVocabulary::resolve_activity("goblin", intent.as_str(), 7);
        assert_ne!(
            cue.channel,
            ActionChannel::Additive,
            "intent {} must not leak to ActionChannel::Additive",
            intent.as_str()
        );
        assert_ne!(cue.primitive, "idle", "intent {} collapsed to idle", intent.as_str());
    }
}

#[test]
fn campfire_roast_warm_banter_and_bait_food_selection() {
    let p = PersonalityProfile::default();
    let h = goblin_habits();

    // 1. Evening near fire with food -> RoastFoodAtFire
    let roast_ctx = CampLifeContext {
        base: EcologyContext {
            tick: 10,
            day_phase01: 0.78,
            nearby_fire: true,
            nearby_food: true,
            hunger01: 0.75,
            nearby_allies: 2,
            ..EcologyContext::default()
        },
        ..CampLifeContext::default()
    };
    let d_roast = EcologyPlanner::decide_camp_life("gob_cook", &p, &h, &roast_ctx, None);
    assert_eq!(d_roast.intent, EcologyIntent::RoastFoodAtFire);
    assert_eq!(d_roast.action_cue.primitive, "roast_food");

    // 2. Cold solo goblin by fire -> WarmHandsAtFire
    let warm_ctx = CampLifeContext {
        base: EcologyContext {
            tick: 11,
            day_phase01: 0.90,
            nearby_fire: true,
            nearby_food: false,
            nearby_allies: 0,
            ..EcologyContext::default()
        },
        is_cold: true,
        ..CampLifeContext::default()
    };
    let d_warm = EcologyPlanner::decide_camp_life("gob_shiver", &p, &h, &warm_ctx, None);
    assert_eq!(d_warm.intent, EcologyIntent::WarmHandsAtFire);
    assert_eq!(d_warm.action_cue.primitive, "warm_fire");

    // 3. Sociable group by fire with no food and warm air -> CampfireBanter
    let banter_p = PersonalityProfile::new(0.2, 0.3, 0.9, 0.3, 0.3, 0.5, 0.5);
    let banter_ctx = CampLifeContext {
        base: EcologyContext {
            tick: 12,
            day_phase01: 0.76,
            nearby_fire: true,
            nearby_food: false,
            nearby_allies: 3,
            ..EcologyContext::default()
        },
        is_cold: false,
        ..CampLifeContext::default()
    };
    let d_banter = EcologyPlanner::decide_camp_life("gob_talk", &banter_p, &h, &banter_ctx, None);
    assert_eq!(d_banter.intent, EcologyIntent::CampfireBanter);
    assert_eq!(d_banter.action_cue.primitive, "campfire_banter");

    // 4. Dropped bait food lures calm hungry goblin -> InspectBaitFood
    let bait_ctx = CampLifeContext {
        base: EcologyContext {
            tick: 13,
            day_phase01: 0.50,
            hunger01: 0.80,
            threat_level01: 0.05,
            ..EcologyContext::default()
        },
        bait_food_nearby: true,
        ..CampLifeContext::default()
    };
    let d_bait = EcologyPlanner::decide_camp_life("gob_sniff", &p, &h, &bait_ctx, None);
    assert_eq!(d_bait.intent, EcologyIntent::InspectBaitFood);
    assert_eq!(d_bait.camp_alert_emission, 1);
}

#[test]
fn sentry_lookout_doze_startled_wake_and_horn_alarm_rally() {
    let p = PersonalityProfile::new(0.6, 0.5, 0.5, 0.5, 0.3, 0.8, 0.5);
    let h = goblin_habits();

    // Active daytime lookout scans horizon
    let scan_ctx = CampLifeContext {
        base: EcologyContext {
            tick: 20,
            day_phase01: 0.45,
            ..EcologyContext::default()
        },
        role: CampRole::Lookout,
        has_lookout_post: true,
        has_horn: true,
        fatigue01: 0.25,
        ..CampLifeContext::default()
    };
    let d_scan = EcologyPlanner::decide_camp_life("gob_lookout", &p, &h, &scan_ctx, None);
    assert_eq!(d_scan.intent, EcologyIntent::SentryLookoutScan);
    assert_eq!(d_scan.action_cue.primitive, "scan");

    // Late night fatigued sentry nods off
    let doze_ctx = CampLifeContext {
        base: EcologyContext {
            tick: 21,
            day_phase01: 0.10,
            threat_level01: 0.0,
            ..EcologyContext::default()
        },
        role: CampRole::HornBlower,
        has_lookout_post: true,
        has_horn: true,
        fatigue01: 0.85,
        ..CampLifeContext::default()
    };
    let d_doze = EcologyPlanner::decide_camp_life("gob_horn", &p, &h, &doze_ctx, None);
    assert_eq!(d_doze.intent, EcologyIntent::SentryDozeNod);
    assert_eq!(d_doze.action_cue.primitive, "doze_nod");
    assert!(!d_doze.startled_wake);

    // Intruder sighted while dozing -> instant startled wake + BlowAlarmHorn + alert emission 2
    let wake_ctx = CampLifeContext {
        base: EcologyContext {
            tick: 22,
            day_phase01: 0.10,
            threat_level01: 0.65,
            ..EcologyContext::default()
        },
        role: CampRole::HornBlower,
        has_horn: true,
        is_dozing: true,
        camp_alert_level: 0,
        ..CampLifeContext::default()
    };
    let d_off = EcologyPlanner::decide_camp_life("gob_horn", &p, &h, &wake_ctx, None);
    let mut trace = CausalTrace::new(8);
    let d_on = EcologyPlanner::decide_camp_life("gob_horn", &p, &h, &wake_ctx, Some(&mut trace));
    assert_eq!(d_off, d_on, "causal trace must have zero side effects");
    assert_eq!(trace.len(), 1);
    assert_eq!(d_off.intent, EcologyIntent::BlowAlarmHorn);
    assert_eq!(d_off.action_cue.primitive, "blow_alarm_horn");
    assert_eq!(d_off.camp_alert_emission, 2);
    assert!(d_off.startled_wake);
    assert!(d_off.reason_tags.contains(&"startled_wake".to_string()));
}

#[test]
fn weapon_rack_rock_toss_taunt_rain_fire_celebrate_and_burrow_retreat() {
    let p = PersonalityProfile::new(0.75, 0.70, 0.5, 0.4, 0.5, 0.6, 0.6);
    let h = goblin_habits();

    // Unarmed + rack nearby -> GrabWeaponRack
    let rack_ctx = CampLifeContext {
        base: EcologyContext {
            tick: 30,
            threat_level01: 0.60,
            ..EcologyContext::default()
        },
        is_unarmed: true,
        has_weapon_rack_nearby: true,
        camp_alert_level: 2,
        ..CampLifeContext::default()
    };
    assert_eq!(
        EcologyPlanner::decide_camp_life("gob_1", &p, &h, &rack_ctx, None).intent,
        EcologyIntent::GrabWeaponRack
    );

    // Unarmed + NO rack + rocks -> ImprovisedRockToss
    let rock_ctx = CampLifeContext {
        has_weapon_rack_nearby: false,
        has_thrown_rock_ammo: true,
        ..rack_ctx.clone()
    };
    assert_eq!(
        EcologyPlanner::decide_camp_life("gob_2", &p, &h, &rock_ctx, None).intent,
        EcologyIntent::ImprovisedRockToss
    );

    // Armed under threat in alerted camp -> PointAndTaunt
    let taunt_ctx = CampLifeContext {
        is_unarmed: false,
        camp_alert_level: 2,
        base: EcologyContext {
            tick: 31,
            threat_level01: 0.72,
            ..EcologyContext::default()
        },
        ..CampLifeContext::default()
    };
    assert_eq!(
        EcologyPlanner::decide_camp_life("gob_3", &p, &h, &taunt_ctx, None).intent,
        EcologyIntent::PointAndTaunt
    );

    // Exposed in rain -> CowerInRainShelter (but aquatic creatures do not cower!)
    let rain_ctx = CampLifeContext {
        base: EcologyContext {
            tick: 32,
            is_raining: true,
            threat_level01: 0.0,
            ..EcologyContext::default()
        },
        is_rain_exposed: true,
        ..CampLifeContext::default()
    };
    assert_eq!(
        EcologyPlanner::decide_camp_life("gob_4", &p, &h, &rain_ctx, None).intent,
        EcologyIntent::CowerInRainShelter
    );
    let aquatic_habits = HabitFlags {
        aquatic: true,
        ..HabitFlags::default()
    };
    assert_ne!(
        EcologyPlanner::decide_camp_life("crab_1", &p, &aquatic_habits, &rain_ctx, None).intent,
        EcologyIntent::CowerInRainShelter
    );

    // Startled by fire -> PanicFireScatter
    let fire_ctx = CampLifeContext {
        startled_by_fire: true,
        base: EcologyContext {
            tick: 33,
            nearby_fire: true,
            ..EcologyContext::default()
        },
        ..CampLifeContext::default()
    };
    assert_eq!(
        EcologyPlanner::decide_camp_life("gob_5", &p, &h, &fire_ctx, None).intent,
        EcologyIntent::PanicFireScatter
    );

    // Victory cleared -> CelebrateChestBeat
    let win_ctx = CampLifeContext {
        victory_achieved: true,
        family_id: "orc".to_string(),
        base: EcologyContext {
            tick: 34,
            threat_level01: 0.0,
            ..EcologyContext::default()
        },
        ..CampLifeContext::default()
    };
    let d_win = EcologyPlanner::decide_camp_life("orc_chief", &p, &h, &win_ctx, None);
    assert_eq!(d_win.intent, EcologyIntent::CelebrateChestBeat);
    assert_eq!(d_win.action_cue.primitive, "celebrate_beat");

    // Nocturnal kobold during daytime near burrow -> RetreatToBurrow
    let burrow_ctx = CampLifeContext {
        family_id: "kobold".to_string(),
        has_burrow_nearby: true,
        is_nocturnal_species: true,
        base: EcologyContext {
            tick: 35,
            day_phase01: 0.50,
            threat_level01: 0.05,
            ..EcologyContext::default()
        },
        ..CampLifeContext::default()
    };
    assert_eq!(
        EcologyPlanner::decide_camp_life("kob_1", &p, &h, &burrow_ctx, None).intent,
        EcologyIntent::RetreatToBurrow
    );

    // Low HP retreats to burrow even during combat
    let low_hp_ctx = CampLifeContext {
        has_burrow_nearby: true,
        health_ratio01: 0.22,
        base: EcologyContext {
            tick: 36,
            threat_level01: 0.85,
            ..EcologyContext::default()
        },
        ..CampLifeContext::default()
    };
    assert_eq!(
        EcologyPlanner::decide_camp_life("kob_2", &p, &h, &low_hp_ctx, None).intent,
        EcologyIntent::RetreatToBurrow
    );
}

#[test]
fn camp_state_machine_transitions_deterministically() {
    let mut s = CampState::CalmRoutine;
    s = s.next_state(0.35, false, false, true, false, false, false);
    assert_eq!(s, CampState::CuriousInvestigate);
    s = s.next_state(0.65, true, false, false, false, false, false);
    assert_eq!(s, CampState::HornAlarmRally);
    assert_eq!(s.alert_level(), 2);
    s = s.next_state(0.85, false, true, false, false, false, false);
    assert_eq!(s, CampState::CoordinatedEngage);
    assert_eq!(s.alert_level(), 3);
    let cel = s.next_state(0.0, false, false, false, false, true, false);
    assert_eq!(cel, CampState::VictoryCelebrate);
    let ret = s.next_state(0.7, false, false, false, true, false, false);
    assert_eq!(ret, CampState::RetreatBurrow);
    let calm = cel.next_state(0.0, false, false, false, false, false, true);
    assert_eq!(calm, CampState::CalmRoutine);
}
