//! Acceptance test suite for M3 Wave 309 Seat 309A:
//! Hybrid Combat Engine (`combat.rs`), Action Timeline (`action_timeline.rs`),
//! Unified Combat Rules (`combat_rules.rs`), and Encounter Barrier Coordinator (`encounter.rs`).
//!
//! Covers all Blueprint §3.4 `309A` invariants and counterexamples:
//! - `INSTALLED_TICKETS` `"309A"` and `REGISTERED_CORE_MODULES` auto-registration.
//! - `queue_action(actor, skill, aim) -> ActionId` and `Windup -> Active -> Recovery -> Done`.
//! - Active-frame mode switch across `ActivePause` / `TurnBased` / `Realtime` never double-judges.
//! - Bow projectile flight resolves strictly once at `active_at_ms + projectile_flight_ms`.
//! - Cast interruption during `Windup` cancels with zero impact; post-settlement interrupt fails.
//! - Unified checks, advantage/disadvantage, saving throws, cover, defense windows, reactions,
//!   resources, threat, impact projection, and elemental surface chains.
//! - Idempotent `end_encounter(reason)` and long rest NEVER resets unsettled receipts.

use seed_core::action_timeline::{
    ActionAim, ActionPhase, ActionTiming, TimelineError, crossed_phases, sample_timeline,
};
use seed_core::clock::{CombatClockMode, LONG_REST_SECONDS};
use seed_core::combat::{CombatEngine, CombatMode, CombatantState, SwingPhase};
use seed_core::combat_rules::{
    AttackCheckInput, CombatRuleError, CoverKind, DefenseKind, DefenseWindow, ImpactReceiptInput,
    ImpactState, MAX_ELEMENTAL_CHAIN_DEPTH, ReactionBudget, ResourcePool, RollMode,
    SavingThrowInput, SkillImpactSpec, compute_threat, defense_at, project_impact,
    resolve_elemental_multiplier_pm, resolve_surface_chain, roll_attack_check, roll_saving_throw,
};
use seed_core::encounter::{EncounterActor, EncounterController, EncounterError};
use seed_core::rng::SeedRng;
use seed_core::{INSTALLED_TICKETS, REGISTERED_CORE_MODULES};
use std::collections::BTreeMap;

#[test]
fn ticket_309a_is_auto_registered_by_build_rs() {
    assert!(
        INSTALLED_TICKETS.contains(&"309A"),
        "build.rs must auto-register 309A when action_timeline, combat_rules, and encounter exist"
    );
    assert!(REGISTERED_CORE_MODULES.contains(&("action_timeline", "309A")));
    assert!(REGISTERED_CORE_MODULES.contains(&("combat_rules", "309A")));
    assert!(REGISTERED_CORE_MODULES.contains(&("encounter", "309A")));
}

#[test]
fn active_frame_mode_switch_never_double_judges_and_barrier_honors_auth() {
    let hero = EncounterActor::new(
        "hero_1",
        100,
        ResourcePool {
            stamina: 50,
            mana: 50,
            action_points: 2,
        },
    );
    let goblin = EncounterActor::new(
        "goblin_1",
        60,
        ResourcePool {
            stamina: 30,
            mana: 0,
            action_points: 1,
        },
    );
    let mut enc = EncounterController::start("enc_barrier_01", CombatClockMode::Realtime, vec![hero, goblin]);

    // Unauthorized switch to non-Realtime mode is rejected.
    assert!(matches!(
        enc.request_mode_switch(CombatClockMode::ActivePause, false),
        Err(EncounterError::Clock(_))
    ));

    // Queue a melee swing: windup 300ms, active 150ms, recovery 250ms (active_at_ms = 300).
    let act_id = match enc.queue_action(
        "hero_1",
        "sword_slash",
        ActionAim::single_target("goblin_1"),
        ActionTiming::melee(300, 150, 250),
    ) {
        Ok(id) => id,
        Err(e) => panic!("queue_action failed: {e}"),
    };

    // Step to 250ms (still Windup).
    let s1 = match enc.step(250.0, false, 1.0) {
        Ok(r) => r,
        Err(e) => panic!("step 1 failed: {e}"),
    };
    assert!(s1.settled_actions.is_empty());
    let tl_windup = match enc.queue.get(act_id) {
        Some(t) => t.clone(),
        None => panic!("timeline missing"),
    };
    assert_eq!(tl_windup.phase, ActionPhase::Windup);

    // Request mode switch to TurnBased right before crossing active frame (300ms).
    assert!(enc
        .request_mode_switch(CombatClockMode::TurnBased, true)
        .is_ok());

    // Step 50ms -> crosses active_at_ms = 300ms under barrier-switched TurnBased mode.
    let s2 = match enc.step(50.0, false, 1.0) {
        Ok(r) => r,
        Err(e) => panic!("step 2 failed: {e}"),
    };
    assert_eq!(s2.barrier_switched_mode, Some(CombatClockMode::TurnBased));
    assert_eq!(s2.settled_actions, vec![act_id]);
    assert_eq!(enc.settled_action_count, 1);

    // Immediately switch to ActivePause and step again inside the Active window (300..450ms):
    // MUST NOT double-judge the already-settled action!
    assert!(enc
        .request_mode_switch(CombatClockMode::ActivePause, true)
        .is_ok());
    let s3 = match enc.step(1000.0, false, 1.0) {
        Ok(r) => r,
        Err(e) => panic!("step 3 failed: {e}"),
    };
    assert_eq!(s3.barrier_switched_mode, Some(CombatClockMode::ActivePause));
    assert_eq!(s3.clock_step.sim_ms, 350); // 1000 * 0.05 = 50ms
    assert!(s3.settled_actions.is_empty());
    assert_eq!(enc.settled_action_count, 1);

    // Verify crossed_phases covers Windup -> Active -> Recovery -> Done cleanly.
    let tl = match enc.queue.get(act_id) {
        Some(t) => t,
        None => panic!("timeline missing"),
    };
    assert_eq!(
        crossed_phases(tl, 0, 700),
        vec![ActionPhase::Active, ActionPhase::Recovery, ActionPhase::Done]
    );
    assert_eq!(sample_timeline(tl, 700).phase, ActionPhase::Done);
}

#[test]
fn bow_projectile_flight_cast_interrupt_long_rest_and_idempotent_end_encounter() {
    let archer = EncounterActor::new(
        "archer_1",
        80,
        ResourcePool {
            stamina: 40,
            mana: 20,
            action_points: 2,
        },
    );
    let mage = EncounterActor::new(
        "mage_1",
        70,
        ResourcePool {
            stamina: 20,
            mana: 80,
            action_points: 2,
        },
    );
    let mut enc = EncounterController::start(
        "enc_proj_rest_01",
        CombatClockMode::Realtime,
        vec![archer, mage],
    );

    // 1. Bow arrow projectile: windup 200ms, active 50ms, recovery 150ms, flight 400ms -> impact_at_ms = 600ms.
    let arrow_id = match enc.queue_action(
        "archer_1",
        "longbow_shot",
        ActionAim::point(vec!["mage_1".to_string()], [12.0, 1.5, 0.0]),
        ActionTiming::projectile(200, 50, 150, 400),
    ) {
        Ok(id) => id,
        Err(e) => panic!("bow queue failed: {e}"),
    };

    // 2. Mage spell cast: windup 500ms, active 100ms, recovery 200ms (interruptible during windup).
    let spell_id = match enc.queue_action(
        "mage_1",
        "cinder_bolt",
        ActionAim::single_target("archer_1"),
        ActionTiming::melee(500, 100, 200),
    ) {
        Ok(id) => id,
        Err(e) => panic!("spell queue failed: {e}"),
    };

    // Advance 300ms: arrow is released and in flight (200 <= 300 < 600); spell is still in Windup.
    let s1 = match enc.step(300.0, false, 1.0) {
        Ok(r) => r,
        Err(e) => panic!("step 1 failed: {e}"),
    };
    assert!(s1.settled_actions.is_empty());
    assert_eq!(s1.in_flight_projectiles, vec![arrow_id]);

    // Interrupt mage's spell at 300ms during Windup -> Cancelled with zero impact!
    let cancelled = match enc.interrupt_cast(spell_id, "stun_hit") {
        Ok(c) => c,
        Err(e) => panic!("interrupt_cast failed: {e}"),
    };
    assert_eq!(cancelled.phase, ActionPhase::Cancelled);

    // Advance another 350ms to sim_ms = 650ms:
    // - Arrow impacts strictly once at 600ms and emits an unsettled receipt.
    // - Cancelled spell produces ZERO impact and ZERO receipt.
    let s2 = match enc.step(350.0, false, 1.0) {
        Ok(r) => r,
        Err(e) => panic!("step 2 failed: {e}"),
    };
    assert_eq!(s2.settled_actions, vec![arrow_id]);
    assert!(s2.in_flight_projectiles.is_empty());
    assert_eq!(enc.unsettled_receipts.len(), 1);

    // Interrupting already-settled arrow fails closed.
    assert!(matches!(
        enc.interrupt_cast(arrow_id, "too_late"),
        Err(EncounterError::Timeline(TimelineError::AlreadySettled(_)))
    ));

    // Damage archer and apply a full Long Rest (8 hours = LONG_REST_SECONDS):
    // HP/resources restore, but unsettled receipts MUST NOT be reset or cleared!
    if let Some(a) = enc.actors.get_mut("archer_1") {
        a.hp = 15;
    }
    let rest = enc.apply_long_rest(LONG_REST_SECONDS);
    assert!(rest.is_full_long_rest);
    assert_eq!(rest.restored_actor_count, 2);
    assert_eq!(rest.preserved_unsettled_receipt_count, 1);
    assert_eq!(enc.unsettled_receipts.len(), 1);
    assert_eq!(enc.actors.get("archer_1").map(|a| a.hp), Some(80));

    // Idempotent end_encounter(reason): second call returns cached receipt with original reason.
    let end1 = enc.end_encounter("victory");
    let end2 = enc.end_encounter("flee_override_ignored");
    assert!(!end1.was_already_ended);
    assert!(end2.was_already_ended);
    assert_eq!(end1.reason, "victory");
    assert_eq!(end2.reason, "victory");
    assert_eq!(end1.ended_sim_ms, end2.ended_sim_ms);
    assert_eq!(end2.unsettled_receipt_count, 1);
}

#[test]
fn unified_combat_rules_cover_checks_saves_defense_impact_surface_and_legacy_compat() {
    let mut rng = SeedRng::from_seed(0x309A_0001);

    // Advantage + Disadvantage cancel to Normal.
    assert_eq!(RollMode::combine(true, true), RollMode::Normal);
    assert_eq!(RollMode::combine(true, false), RollMode::Advantage);
    assert_eq!(RollMode::combine(false, true), RollMode::Disadvantage);

    // Full cover blocks direct attack targeting.
    assert!(matches!(
        roll_attack_check(
            AttackCheckInput {
                attack_bonus: 5,
                target_ac: 14,
                cover: CoverKind::Full,
                roll_mode: RollMode::Advantage,
            },
            &mut rng,
        ),
        Err(CombatRuleError::BlockedByFullCover)
    ));

    // Half cover adds +2 AC; saving throw respects cover & half damage.
    let atk = match roll_attack_check(
        AttackCheckInput {
            attack_bonus: 6,
            target_ac: 12,
            cover: CoverKind::Half,
            roll_mode: RollMode::Advantage,
        },
        &mut rng,
    ) {
        Ok(o) => o,
        Err(e) => panic!("attack check failed: {e}"),
    };
    assert_eq!(atk.effective_ac, 14);
    assert!(atk.roll_b.is_some());

    let save = roll_saving_throw(
        SavingThrowInput {
            save_bonus: 3,
            difficulty_class: 15,
            cover: CoverKind::ThreeQuarters,
            roll_mode: RollMode::Normal,
            half_damage_on_save: true,
        },
        &mut rng,
    );
    assert!(save.damage_multiplier_pm == 500 || save.damage_multiplier_pm == 1_000);

    // Defense windows match CombatImpact.js::defenseAt verbatim.
    let guard = DefenseWindow {
        kind: DefenseKind::Guard,
        start_ms: 1000,
        end_ms: None,
    };
    assert_eq!(defense_at(Some(&guard), 1100), DefenseKind::Parry);
    assert_eq!(defense_at(Some(&guard), 1180), DefenseKind::Guard);
    let dodge = DefenseWindow {
        kind: DefenseKind::Dodge,
        start_ms: 2000,
        end_ms: None,
    };
    assert_eq!(defense_at(Some(&dodge), 2279), DefenseKind::Dodge);
    assert_eq!(defense_at(Some(&dodge), 2280), DefenseKind::None);

    // Impact projection matches CombatImpact.js::projectImpact verbatim.
    let mut parts = BTreeMap::new();
    parts.insert("horn".to_string(), 30);
    let state = ImpactState {
        actor_id: "boss_1".to_string(),
        poise: 25,
        link: 90,
        parts,
        broken_parts: Vec::new(),
    };
    let proj = project_impact(
        &state,
        &ImpactReceiptInput {
            ok: true,
            hit: true,
            total_damage: 45,
            part_id: Some("horn".to_string()),
        },
        &SkillImpactSpec {
            poise: 30,
            part: 35,
            link: 15,
            part_id: None,
        },
    );
    assert!(proj.staggered);
    assert_eq!(proj.broken_parts, vec!["horn".to_string()]);
    assert_eq!(proj.state.link, 100);
    assert_eq!(proj.link_delta, 10);

    // Surface chain BFS matches CombatImpact.js::resolveSurfaceChain.
    let mut adj = BTreeMap::new();
    adj.insert("tile_a".to_string(), vec!["tile_b".to_string(), "tile_c".to_string()]);
    adj.insert("tile_b".to_string(), vec!["tile_d".to_string()]);
    let chain = resolve_surface_chain("tile_a", &adj, MAX_ELEMENTAL_CHAIN_DEPTH);
    assert_eq!(chain, vec!["tile_b", "tile_c", "tile_d"]);

    // Reaction budget, elemental multiplier, threat.
    let mut rx = ReactionBudget::ready();
    assert!(rx.spend("hero_1").is_ok());
    assert!(matches!(
        rx.spend("hero_1"),
        Err(CombatRuleError::ReactionBlocked { .. })
    ));
    assert_eq!(
        resolve_elemental_multiplier_pm("lightning", true, false, false, false),
        (1_500, Some("electro_charged"))
    );
    assert_eq!(compute_threat(40, 20, 10), 60);

    // Legacy CombatEngine compatibility + new queue_action & end_encounter_idempotent.
    let mut legacy = CombatEngine::new();
    let unit = |id: &str, team: u8| CombatantState {
        actor_id: id.to_string(),
        team,
        hp: 100.0,
        max_hp: 100.0,
        stamina: 50.0,
        max_stamina: 50.0,
        mana: 50.0,
        max_mana: 50.0,
        poise: 40.0,
        max_poise: 40.0,
        attack_power: 15.0,
        defense: 5.0,
        crit_chance01: 0.0,
        position: [0.0, 0.0, 0.0],
        cooldowns: BTreeMap::new(),
        threat_table: BTreeMap::new(),
        swing_phase: SwingPhase::Idle,
        swing_ticks_remaining: 0,
        alive: true,
    };
    legacy.start_encounter(
        "enc_legacy".to_string(),
        CombatMode::Realtime,
        vec![unit("p1", 0), unit("e1", 1)],
        10,
    );
    let qid = match legacy.queue_action("p1", "slash", "e1", 10) {
        Ok(id) => id,
        Err(e) => panic!("legacy queue_action failed: {e}"),
    };
    assert_eq!(qid, 1);
    assert!(legacy.queued_action(qid).is_some());
    let s1 = legacy.end_encounter_idempotent("victory", 20);
    let s2 = legacy.end_encounter_idempotent("duplicate", 21);
    assert!(s1.is_some());
    assert_eq!(s1, s2);
}
