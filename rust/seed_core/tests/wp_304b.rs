//! Acceptance test suite for M3 Wave 304 Seat 304B:
//! Ecology Daily AI, Actor Needs, Daily Jobs Interrupt Stack & Zero-Side-Effect Causal Trace.

use seed_core::INSTALLED_TICKETS;
use seed_core::acoustics::{
    AcousticMedium, AcousticRoom, FreqBands, Listener, PortalGraph, SoundEvent, propagate,
};
use seed_core::action_vocab::{ActionChannel, ActionVocabulary, CreatureClade};
use seed_core::causal_trace::{CausalTrace, CausalTraceRecorder};
use seed_core::daily_jobs::{
    INTERRUPT_ALARM, INTERRUPT_ANY_EMERGENCY, InterruptStack, JobOffer, SavedJobOrder,
};
use seed_core::ecology_ai::{
    EcologyContext, EcologyIntent, EcologyPlanner, PerceptionSnapshot, PlannerActor, VisibleEntity,
    plan, plan_with_interrupt_stack,
};
use seed_core::leases::LeaseTable;
use seed_core::needs::{ActorNeeds, NeedsStepInput};
use seed_core::personality::{HabitFlags, PersonalityProfile};

#[test]
fn ticket_304b_is_registered_by_build_rs() {
    assert!(
        INSTALLED_TICKETS.contains(&"304B"),
        "build.rs must auto-register 304B when needs.rs and daily_jobs.rs exist"
    );
}

#[test]
fn existing_m1_m2_ecology_and_causal_trace_apis_remain_intact() {
    let mut legacy_trace = CausalTrace::new(16);
    let ctx = EcologyContext {
        tick: 42,
        day_phase01: 0.5,
        hunger01: 0.85,
        nearby_food: true,
        ..EcologyContext::default()
    };
    let decision = EcologyPlanner::decide(
        "fox_legacy",
        &PersonalityProfile::default(),
        &HabitFlags {
            diurnal: true,
            forager: true,
            ..HabitFlags::default()
        },
        &ctx,
        Some(&mut legacy_trace),
    );
    assert_eq!(decision.intent, EcologyIntent::Forage);
    assert_eq!(legacy_trace.len(), 1);
    assert!(legacy_trace.to_json_string().is_ok());
}

#[test]
fn campfire_meal_interrupted_by_alarm_saves_job_releases_seat_lease_and_resumes() {
    let mut leases = LeaseTable::new();
    let seat_lease = leases
        .reserve("port:campfire_seat_01", "villager_mara", 1, 500, 100)
        .expect("reserve campfire seat lease");
    assert_eq!(leases.active_count(), 1);

    let mut stack = InterruptStack::new();
    stack.begin_job(SavedJobOrder {
        offer_id: "meal_campfire_stew".to_string(),
        activity_id: "feed".to_string(),
        target_id: "port:campfire_seat_01".to_string(),
        port_id: Some("port:campfire_seat_01".to_string()),
        port_lease_id: Some(seat_lease.lease_id),
        interrupt_mask: INTERRUPT_ANY_EMERGENCY,
        started_tick: 100,
        suspended_tick: None,
        remaining_ticks: 240,
        released_lease_id: None,
    });

    // Propagate a real Wave 214B acoustic alarm bell event to the villager.
    let mut graph = PortalGraph::new();
    graph.add_room(AcousticRoom::new(1, 0, 0.15, AcousticMedium::Air));
    let alarm_event = SoundEvent {
        event_id: 9001,
        source_id: 77,
        position: [6.0, 0.0, 0.0],
        room_id: 1,
        medium: AcousticMedium::Air,
        level_db: 86.0,
        spectrum: FreqBands::flat(86.0),
        priority: 10,
        tick: 160,
    };
    let listener = Listener {
        listener_id: 101,
        position: [0.0, 0.0, 0.0],
        forward: [1.0, 0.0, 0.0],
        right: [0.0, 0.0, 1.0],
        room_id: 1,
        medium: AcousticMedium::Air,
        is_ai: true,
        hearing_threshold_db: 25.0,
    };
    let heard = propagate(&alarm_event, &graph, &[listener]);
    assert_eq!(heard.len(), 1);
    assert!(heard[0].alert_triggered);

    let mut actor = PlannerActor::new("villager_mara", "human_villager");
    let needs = ActorNeeds {
        hunger_01: 0.75,
        warmth_01: 0.85,
        ambient_temp_c: 14.0,
        ..ActorNeeds::default()
    };
    let meal_offer = JobOffer {
        offer_id: "meal_campfire_stew".to_string(),
        activity_id: "feed".to_string(),
        target_id: "port:campfire_seat_01".to_string(),
        port_lease_id: Some(seat_lease.lease_id),
        utility: 0.65,
        cost: 0.05,
        risk: 0.0,
        deadline_tick: Some(500),
        interrupt_mask: INTERRUPT_ALARM,
        required_limb_intact: false,
    };
    let perception = PerceptionSnapshot {
        tick: 160,
        visible_entities: vec![],
        heard_events: heard,
    };

    let mut recorder = CausalTraceRecorder::new(16);
    let intent = plan_with_interrupt_stack(
        &mut actor,
        &perception,
        &needs,
        &[meal_offer],
        &mut stack,
        &mut leases,
        Some(&mut recorder),
    );

    assert_eq!(intent.activity_id, "alert");
    assert_eq!(intent.reason, "acoustic_alarm_interrupt");
    assert_eq!(intent.interrupted_job.as_deref(), Some("meal_campfire_stew"));
    assert_eq!(intent.released_lease_id, Some(seat_lease.lease_id));
    assert!(intent.evidence_ids.contains(&"sound:9001".to_string()));

    // Seat lease must be released so another actor is not deadlocked!
    assert_eq!(leases.active_count(), 0);
    assert!(leases.active_lease_for_port("port:campfire_seat_01", 160).is_none());
    assert_eq!(stack.depth(), 1);
    assert!(stack.active_job().is_none());
    assert_eq!(stack.suspended_jobs()[0].remaining_ticks, 180);

    // After the alarm clears, the villager resumes the saved meal and re-acquires the seat lease.
    let resumed = stack
        .resume_top(260, Some(&mut leases), "villager_mara", 2, 200)
        .expect("resume campfire meal")
        .expect("saved job must exist");
    assert_eq!(resumed.offer_id, "meal_campfire_stew");
    assert_eq!(resumed.remaining_ticks, 180);
    assert!(resumed.port_lease_id.is_some());
    assert_ne!(resumed.port_lease_id, Some(seat_lease.lease_id));
    assert_eq!(leases.active_count(), 1);
}

#[test]
fn severed_limb_triggers_immediate_retreat_and_disqualifies_limb_requiring_jobs() {
    let actor = PlannerActor::new("scout_bram", "human_villager");
    let needs = ActorNeeds {
        hunger_01: 0.90,
        safety_01: 0.60,
        limb_intact: false,
        ambient_temp_c: 16.0,
        ..ActorNeeds::default()
    };
    assert!(needs.injury_retreat_urgency() >= 0.82);

    let offers = vec![
        JobOffer {
            offer_id: "haul_timber".to_string(),
            activity_id: "haul".to_string(),
            target_id: "mill_yard".to_string(),
            port_lease_id: None,
            utility: 0.95,
            cost: 0.05,
            risk: 0.0,
            deadline_tick: Some(900),
            interrupt_mask: INTERRUPT_ANY_EMERGENCY,
            required_limb_intact: true,
        },
        JobOffer {
            offer_id: "eat_ration".to_string(),
            activity_id: "feed".to_string(),
            target_id: "pack_ration".to_string(),
            port_lease_id: None,
            utility: 0.70,
            cost: 0.0,
            risk: 0.0,
            deadline_tick: Some(900),
            interrupt_mask: INTERRUPT_ANY_EMERGENCY,
            required_limb_intact: false,
        },
    ];
    let perception = PerceptionSnapshot {
        tick: 300,
        visible_entities: vec![VisibleEntity {
            entity_id: "infirmary_tent".to_string(),
            kind: "shelter".to_string(),
            distance_m: 12.0,
            threat_level_01: 0.0,
            line_of_sight: true,
            port_id: None,
        }],
        heard_events: vec![],
    };

    let mut recorder = CausalTraceRecorder::new(8);
    let intent = plan(&actor, &perception, &needs, &offers, Some(&mut recorder));
    assert_eq!(intent.activity_id, "retreat");
    assert_eq!(intent.reason, "severed_limb_retreat");
    assert_eq!(intent.target, "infirmary_tent");
    assert_eq!(intent.action_cue.primitive, "flee_panic");
    assert!(intent.evidence_ids.contains(&"need:limb_severed".to_string()));

    let rec = recorder.last().expect("trace recorded");
    assert!(rec.candidates.iter().any(|c| {
        c.candidate_id == "job:haul_timber"
            && c.rejected_reason.as_deref() == Some("limb_not_intact")
    }));
}

#[test]
fn deer_ears_perk_up_on_acoustic_heard_alert_via_action_vocab() {
    let mut graph = PortalGraph::new();
    graph.add_room(AcousticRoom::new(10, 0, 0.08, AcousticMedium::Air));
    let twig_snap = SoundEvent {
        event_id: 4040,
        source_id: 88,
        position: [9.0, 0.0, 2.0],
        room_id: 10,
        medium: AcousticMedium::Air,
        level_db: 68.0,
        spectrum: FreqBands::flat(68.0),
        priority: 5,
        tick: 500,
    };
    let deer_listener = Listener {
        listener_id: 202,
        position: [0.0, 0.0, 0.0],
        forward: [1.0, 0.0, 0.0],
        right: [0.0, 0.0, 1.0],
        room_id: 10,
        medium: AcousticMedium::Air,
        is_ai: true,
        hearing_threshold_db: 22.0,
    };
    let heard = propagate(&twig_snap, &graph, &[deer_listener]);
    assert!(heard[0].alert_triggered);

    let deer = PlannerActor::new("forest_deer_01", "deer");
    assert_eq!(deer.clade, CreatureClade::Cervid);

    let graze_offer = JobOffer {
        offer_id: "graze_meadow".to_string(),
        activity_id: "graze".to_string(),
        target_id: "meadow_patch_3".to_string(),
        port_lease_id: None,
        utility: 0.60,
        cost: 0.05,
        risk: 0.0,
        deadline_tick: Some(900),
        interrupt_mask: INTERRUPT_ANY_EMERGENCY,
        required_limb_intact: false,
    };
    let perception = PerceptionSnapshot {
        tick: 500,
        visible_entities: vec![],
        heard_events: heard,
    };

    let intent = plan(&deer, &perception, &ActorNeeds::default(), &[graze_offer], None);
    assert_eq!(intent.activity_id, "investigate_sound");
    assert_eq!(intent.reason, "acoustic_alert_ear_perk");
    assert_eq!(intent.target, "sound:4040");
    assert_eq!(intent.action_cue.channel, ActionChannel::Ear);
    assert_eq!(intent.action_cue.primitive, "glance");
    assert!(ActionVocabulary::activity_matrix_activities().contains(&intent.activity_id.as_str()));
}

#[test]
fn frost_night_warmth_seeking_outranks_normal_forage() {
    let actor = PlannerActor::new("wolf_frost_01", "wolf");
    let mut needs = ActorNeeds {
        hunger_01: 0.45,
        warmth_01: 0.25,
        ambient_temp_c: -10.0,
        ..ActorNeeds::default()
    };
    needs.step(&NeedsStepInput {
        dt_hours: 1.0,
        near_heat_source: false,
        ..NeedsStepInput::default()
    });
    assert!(needs.warmth_01 < 0.25, "frost exposure must decay warmth");
    assert!(needs.frost_night_warmth_urgency() > 0.85);

    let forage_offer = JobOffer {
        offer_id: "forage_berries".to_string(),
        activity_id: "forage".to_string(),
        target_id: "bush_01".to_string(),
        port_lease_id: None,
        utility: 0.65,
        cost: 0.10,
        risk: 0.05,
        deadline_tick: Some(1200),
        interrupt_mask: INTERRUPT_ANY_EMERGENCY,
        required_limb_intact: false,
    };
    let perception = PerceptionSnapshot {
        tick: 700,
        visible_entities: vec![VisibleEntity {
            entity_id: "campfire_north".to_string(),
            kind: "campfire".to_string(),
            distance_m: 8.5,
            threat_level_01: 0.0,
            line_of_sight: true,
            port_id: Some("port:campfire_north".to_string()),
        }],
        heard_events: vec![],
    };

    let intent = plan(&actor, &perception, &needs, &[forage_offer], None);
    assert_eq!(intent.activity_id, "shelter");
    assert_eq!(intent.reason, "frost_night_warmth_seeking");
    assert_eq!(intent.target, "campfire_north");
    assert_eq!(intent.action_cue.primitive, "huddle");
    assert!(intent.evidence_ids.contains(&"need:frost_warmth".to_string()));
    assert!(intent.evidence_ids.contains(&"vis:campfire_north".to_string()));
}

#[test]
fn unseen_threat_and_unseen_offer_never_grant_omniscience() {
    let actor = PlannerActor::new("guard_orin", "human_villager");
    let needs = ActorNeeds {
        hunger_01: 0.50,
        ambient_temp_c: 18.0,
        ..ActorNeeds::default()
    };
    let perception = PerceptionSnapshot {
        tick: 800,
        visible_entities: vec![
            VisibleEntity {
                entity_id: "ambush_stalker_behind_wall".to_string(),
                kind: "threat".to_string(),
                distance_m: 4.0,
                threat_level_01: 1.0,
                line_of_sight: false, // occluded behind solid wall!
                port_id: None,
            },
            VisibleEntity {
                entity_id: "hidden_chest".to_string(),
                kind: "food".to_string(),
                distance_m: 3.0,
                threat_level_01: 0.0,
                line_of_sight: false,
                port_id: None,
            },
        ],
        heard_events: vec![],
    };
    let offers = vec![
        JobOffer {
            offer_id: "loot_hidden_chest".to_string(),
            activity_id: "forage".to_string(),
            target_id: "hidden_chest".to_string(),
            port_lease_id: None,
            utility: 0.99,
            cost: 0.0,
            risk: 0.0,
            deadline_tick: Some(1200),
            interrupt_mask: INTERRUPT_ANY_EMERGENCY,
            required_limb_intact: false,
        },
        JobOffer {
            offer_id: "patrol_gate".to_string(),
            activity_id: "patrol".to_string(),
            target_id: "south_gate".to_string(),
            port_lease_id: None,
            utility: 0.50,
            cost: 0.05,
            risk: 0.0,
            deadline_tick: Some(1200),
            interrupt_mask: INTERRUPT_ANY_EMERGENCY,
            required_limb_intact: false,
        },
    ];

    let intent = plan(&actor, &perception, &needs, &offers, None);
    assert_eq!(intent.activity_id, "patrol");
    assert_eq!(intent.target, "south_gate");
    assert!(!intent.evidence_ids.iter().any(|e| e.contains("ambush_stalker")));
    assert!(!intent.evidence_ids.iter().any(|e| e.contains("hidden_chest")));
}

#[test]
fn hysteresis_prevents_oscillation_and_causal_trace_off_vs_on_is_bit_identical() {
    let mut actor = PlannerActor::new("worker_talia", "human_villager");
    actor.current_activity_id = Some("patrol".to_string());
    actor.current_target_id = Some("north_wall".to_string());

    let needs = ActorNeeds::default();
    let offers = vec![
        JobOffer {
            offer_id: "job_a_patrol".to_string(),
            activity_id: "patrol".to_string(),
            target_id: "north_wall".to_string(),
            port_lease_id: None,
            utility: 0.60,
            cost: 0.05,
            risk: 0.0,
            deadline_tick: Some(2000),
            interrupt_mask: INTERRUPT_ANY_EMERGENCY,
            required_limb_intact: false,
        },
        JobOffer {
            offer_id: "job_b_gather".to_string(),
            activity_id: "gather".to_string(),
            target_id: "wood_pile".to_string(),
            port_lease_id: None,
            utility: 0.63, // Only +0.03 ahead (< 0.06 hysteresis margin)
            cost: 0.05,
            risk: 0.0,
            deadline_tick: Some(2000),
            interrupt_mask: INTERRUPT_ANY_EMERGENCY,
            required_limb_intact: false,
        },
    ];
    let perception = PerceptionSnapshot {
        tick: 950,
        visible_entities: vec![],
        heard_events: vec![],
    };

    // Trace OFF vs Trace ON must be 100% bit-identical.
    let intent_off = plan(&actor, &perception, &needs, &offers, None);
    let mut recorder = CausalTraceRecorder::new(16);
    let intent_on = plan(&actor, &perception, &needs, &offers, Some(&mut recorder));

    assert_eq!(intent_off, intent_on);
    let bytes_off = serde_json::to_string(&intent_off).expect("serialize off");
    let bytes_on = serde_json::to_string(&intent_on).expect("serialize on");
    assert_eq!(bytes_off, bytes_on, "trace OFF vs ON must be bit-identical");

    // Hysteresis keeps incumbent patrol instead of oscillating to +0.03 challenger.
    assert_eq!(intent_off.activity_id, "patrol");
    assert_eq!(intent_off.target, "north_wall");
    assert_eq!(recorder.len(), 1);
    assert!(recorder.to_json_string().is_ok());
}
