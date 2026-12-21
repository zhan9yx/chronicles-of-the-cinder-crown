//! Acceptance tests for Seat 411B: rollback, ledger_reconcile, and world_branch.

use seed_core::ledger_reconcile::{
    reconcile_after_rollback, IrreversibleReceipt, ReceiptKind, ReceiptWatermark, ReconcileError,
};
use seed_core::rollback::{
    restore_to, AcceptedCommand, CommandEffect, InFlightCommand, LiveWorldSession, RngCursorState,
    RollbackError, WorldRollbackCheckpoint, WorldStateSnapshot,
};
use seed_core::world_branch::{BranchError, BranchMode, WorldBranchManager};
use std::collections::BTreeMap;

fn sample_world_state() -> WorldStateSnapshot {
    let mut economy_balances_minor = BTreeMap::new();
    economy_balances_minor.insert("treasury".to_string(), 10_000);
    economy_balances_minor.insert("caravan_north".to_string(), 2_500);

    let mut fluid_region_mass_mg = BTreeMap::new();
    fluid_region_mass_mg.insert("harbor_basin".to_string(), 500_000_000);
    fluid_region_mass_mg.insert("gorge_aqueduct".to_string(), 250_000_000);

    let mut quest_states = BTreeMap::new();
    quest_states.insert("q_sluice_repair".to_string(), "active".to_string());

    let mut stream_cursors = BTreeMap::new();
    stream_cursors.insert("weather".to_string(), 12);
    stream_cursors.insert("loot".to_string(), 4);

    WorldStateSnapshot {
        world_cells_rev: 7,
        economy_balances_minor,
        total_fluid_mass_mg: 750_000_000,
        fluid_region_mass_mg,
        quest_states,
        rng: RngCursorState {
            world_seed: 0xC1D3_0411,
            stream_cursors,
        },
        in_flight_queue: vec![InFlightCommand {
            command_id: "cmd_caravan_dispatch_01".to_string(),
            epoch: 1,
            scheduled_tick: 115,
            domain: "economy".to_string(),
            payload_digest: "aa11bb22".to_string(),
        }],
    }
}

fn sample_log(epoch: u64) -> Vec<AcceptedCommand> {
    vec![
        AcceptedCommand {
            seq: 1,
            tick: 100, // at checkpoint tick -> ignored by (checkpoint.tick, target_tick]
            epoch,
            command_id: "cmd_at_cp".to_string(),
            effect: CommandEffect::BumpWorldRev { delta: 99 },
        },
        AcceptedCommand {
            seq: 2,
            tick: 105,
            epoch,
            command_id: "cmd_fluid_shift".to_string(),
            effect: CommandEffect::ShiftFluidMass {
                from_region: "gorge_aqueduct".to_string(),
                to_region: "harbor_basin".to_string(),
                mass_mg: 50_000_000,
            },
        },
        AcceptedCommand {
            seq: 3,
            tick: 110,
            epoch,
            command_id: "cmd_pay_caravan".to_string(),
            effect: CommandEffect::TransferCurrency {
                from_account: "treasury".to_string(),
                to_account: "caravan_north".to_string(),
                amount_minor: 1_200,
            },
        },
        AcceptedCommand {
            seq: 4,
            tick: 115,
            epoch,
            command_id: "cmd_resolve_caravan".to_string(),
            effect: CommandEffect::ResolveInFlight {
                command_id: "cmd_caravan_dispatch_01".to_string(),
            },
        },
        AcceptedCommand {
            seq: 5,
            tick: 118,
            epoch,
            command_id: "cmd_rng_step".to_string(),
            effect: CommandEffect::AdvanceRng {
                stream: "weather".to_string(),
                steps: 5,
            },
        },
        AcceptedCommand {
            seq: 6,
            tick: 120,
            epoch,
            command_id: "cmd_quest_done".to_string(),
            effect: CommandEffect::AdvanceQuest {
                quest_id: "q_sluice_repair".to_string(),
                new_state: "completed".to_string(),
            },
        },
        AcceptedCommand {
            seq: 7,
            tick: 130, // beyond target_tick=120 -> excluded
            epoch,
            command_id: "cmd_after_target".to_string(),
            effect: CommandEffect::BumpWorldRev { delta: 50 },
        },
    ]
}

#[test]
fn wp_411b_restore_to_matches_independent_rerun_and_bumps_epoch_on_commit() {
    let cp = WorldRollbackCheckpoint::capture("cp_100", 100, 1, sample_world_state())
        .expect("capture checkpoint");
    let log = sample_log(1);

    let shadow_a = restore_to(&cp, 120, &log).expect("restore_to tick 120");
    let shadow_b = restore_to(&cp, 120, &log).expect("independent deterministic rerun");

    assert_eq!(shadow_a.domain_hashes, shadow_b.domain_hashes);
    assert_eq!(shadow_a.state, shadow_b.state);
    assert_eq!(shadow_a.replayed_seqs, vec![2, 3, 4, 5, 6]);
    assert_eq!(shadow_a.state.world_cells_rev, 7); // seq 1 & seq 7 excluded
    assert_eq!(shadow_a.state.total_fluid_mass_mg, 750_000_000);
    assert_eq!(shadow_a.state.in_flight_queue.len(), 0);
    assert_eq!(shadow_a.state.rng.stream_cursors.get("weather"), Some(&17));
    assert_eq!(
        shadow_a.state.quest_states.get("q_sluice_repair").map(String::as_str),
        Some("completed")
    );

    // Atomic commit increments world_epoch and rejects stale epoch-1 commands
    let mut live = LiveWorldSession::from_checkpoint(&cp).expect("init live session");
    let new_epoch = live.commit_shadow_world(shadow_a).expect("commit shadow world");
    assert_eq!(new_epoch, 2);
    assert_eq!(live.world_epoch, 2);

    let stale_cmd = AcceptedCommand {
        seq: 8,
        tick: 121,
        epoch: 1,
        command_id: "stale_epoch_1".to_string(),
        effect: CommandEffect::BumpWorldRev { delta: 1 },
    };
    let err = live.accept_live_command(&stale_cmd).expect_err("stale epoch must be rejected");
    assert_eq!(
        err,
        RollbackError::StaleEpoch {
            command_epoch: 1,
            current_epoch: 2,
        }
    );
}

#[test]
fn wp_411b_per_domain_hash_corruption_is_detected_with_zero_partial_swap() {
    let mut cp = WorldRollbackCheckpoint::capture("cp_corrupt", 100, 1, sample_world_state())
        .expect("capture checkpoint");
    cp.state.total_fluid_mass_mg += 1; // corrupt fluid domain after sealing

    let err = restore_to(&cp, 110, &[]).expect_err("corrupted fluid hash must fail");
    match err {
        RollbackError::DomainHashMismatch { domain, .. } => assert_eq!(domain, "fluid_mass_mg"),
        other => panic!("unexpected error: {other:?}"),
    }
}

#[test]
fn wp_411b_receipt_watermark_prevents_double_grant_and_checks_conservation() {
    let cp = WorldRollbackCheckpoint::capture("cp_wm", 100, 1, sample_world_state())
        .expect("capture checkpoint");
    let shadow = restore_to(&cp, 120, &sample_log(1)).expect("restore_to");

    let mut watermark = ReceiptWatermark::default();
    watermark
        .record_receipt(IrreversibleReceipt {
            receipt_id: "rcpt_001".to_string(),
            kind: ReceiptKind::PlatformAchievement,
            claim_key: "ach_first_harbor_sluice".to_string(),
            watermark_seq: 1,
            issued_at_tick: 118,
        })
        .expect("record platform achievement");
    watermark
        .record_receipt(IrreversibleReceipt {
            receipt_id: "rcpt_002".to_string(),
            kind: ReceiptKind::ExternalClaim,
            claim_key: "claim_founder_banner".to_string(),
            watermark_seq: 2,
            issued_at_tick: 119,
        })
        .expect("record external claim");

    let candidates = vec![
        "ach_first_harbor_sluice".to_string(),
        "claim_founder_banner".to_string(),
        "ach_new_unclaimed_milestone".to_string(),
    ];
    let report = reconcile_after_rollback(&cp.state, &shadow, &watermark, &candidates)
        .expect("reconcile_after_rollback");

    assert!(report.fluid_mass_conserved);
    assert!(report.currency_conserved);
    assert_eq!(
        report.suppressed_claims,
        vec![
            "ach_first_harbor_sluice".to_string(),
            "claim_founder_banner".to_string(),
        ]
    );
    assert_eq!(
        report.allowed_claims,
        vec!["ach_new_unclaimed_milestone".to_string()]
    );

    // Injecting currency conservation drift must fail loudly
    let mut drifted = shadow.clone();
    drifted
        .state
        .economy_balances_minor
        .insert("treasury".to_string(), 999_999);
    let drift_err = reconcile_after_rollback(&cp.state, &drifted, &watermark, &[])
        .expect_err("currency drift must fail");
    assert!(matches!(
        drift_err,
        ReconcileError::CurrencyConservationDrift { .. }
    ));
}

#[test]
fn wp_411b_world_branch_rehearsal_is_sandboxed_and_blocks_watermark_mutation() {
    let cp = WorldRollbackCheckpoint::capture("cp_branch", 100, 1, sample_world_state())
        .expect("capture checkpoint");
    let mut watermark = ReceiptWatermark::default();
    watermark
        .record_receipt(IrreversibleReceipt {
            receipt_id: "rcpt_live_1".to_string(),
            kind: ReceiptKind::ExternalClaim,
            claim_key: "claim_live_only".to_string(),
            watermark_seq: 1,
            issued_at_tick: 95,
        })
        .expect("record live watermark");

    let mut mgr = WorldBranchManager::new_with_live("main", &cp, watermark).expect("init manager");
    let forked = mgr
        .fork_branch("main", "rehearsal_warfront", BranchMode::Rehearsal)
        .expect("fork rehearsal branch");
    assert_eq!(forked.branch_epoch, 2);
    assert_eq!(forked.parent_branch_id.as_deref(), Some("main"));
    assert!(forked.parent_lineage_hash.starts_with("lin-"));

    // Rehearsal MUST reject attempting to mutate live irreversible receipt watermarks
    let illegal_receipt = IrreversibleReceipt {
        receipt_id: "rcpt_illegal".to_string(),
        kind: ReceiptKind::PlatformAchievement,
        claim_key: "ach_rehearsal_leak".to_string(),
        watermark_seq: 2,
        issued_at_tick: 110,
    };
    let wm_err = mgr
        .rehearse_branch(
            "rehearsal_warfront",
            120,
            &sample_log(2),
            Some(&illegal_receipt),
        )
        .expect_err("rehearsal watermark mutation must be forbidden");
    assert!(matches!(
        wm_err,
        BranchError::RehearsalWatermarkMutationForbidden(_)
    ));

    // Clean rehearsal runs without mutating live branch or live watermark
    let outcome = mgr
        .rehearse_branch("rehearsal_warfront", 120, &sample_log(2), None)
        .expect("clean rehearsal");
    assert_eq!(outcome.final_tick, 120);
    assert_eq!(outcome.replayed_count, 5);
    assert!(outcome.live_watermark_untouched);
    assert_eq!(mgr.active_branch().expect("active").current_tick, 100);
    assert_eq!(mgr.live_watermark.high_water_seq, 1);

    // Switching to rehearsal without explicit promotion is rejected
    let switch_err = mgr
        .switch_branch("rehearsal_warfront", false)
        .expect_err("unpromoted switch must fail");
    assert!(matches!(
        switch_err,
        BranchError::RehearsalCommitForbidden(_)
    ));

    // Explicit promotion succeeds and bumps epoch; cannot prune active branch
    let promoted = mgr
        .switch_branch("rehearsal_warfront", true)
        .expect("explicit promotion");
    assert_eq!(promoted.mode, BranchMode::Live);
    assert_eq!(promoted.branch_epoch, 3);
    assert!(matches!(
        mgr.prune_branch("rehearsal_warfront"),
        Err(BranchError::CannotPruneActiveBranch(_))
    ));
    mgr.prune_branch("main").expect("prune inactive main branch");
}
