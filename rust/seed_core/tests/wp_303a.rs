//! Acceptance test suite for M3 Wave 303 Seat 303A:
//! 7-Field Production Receipts, Dining Dual-Index Sessions, and
//! Profession Switch Preconditions & Monotonic High-Water XP.

use seed_core::INSTALLED_TICKETS;
use seed_core::dining::{DiningError, DiningSessionStore};
use seed_core::production::{
    CompletionReceipt, InputLot, ProductionError, ProductionJob, ProductionLedger,
    RecipeRequirement, ToolState, complete, complete_atomic,
};
use seed_core::profession::{
    ProfessionCatalog, ProfessionError, ProfessionRoster, ProfessionSwitchGate,
    merge_passports_high_water,
};
use std::collections::BTreeSet;
use std::fmt::Debug;

fn must_ok<T, E: Debug>(res: Result<T, E>, ctx: &str) -> T {
    match res {
        Ok(val) => val,
        Err(err) => panic!("{ctx}: unexpected Err({err:?})"),
    }
}

fn must_some<T>(opt: Option<T>, ctx: &str) -> T {
    match opt {
        Some(val) => val,
        None => panic!("{ctx}: expected Some, got None"),
    }
}

fn sample_smelt_job() -> ProductionJob {
    ProductionJob {
        job_id: "job_smelt_001".to_string(),
        recipe_id: "recipe_iron_ingot".to_string(),
        share_id: "share_forge_001".to_string(),
        source_id: "src_forge_station_a".to_string(),
        required_inputs: vec![RecipeRequirement::new("item_iron_ore", 3)],
        required_fuel: 2,
        tool_wear: 5,
        output_qty: 2,
        waste_qty: 1,
        actor_busy: false,
        force_rollback: false,
    }
}

fn sample_lots() -> Vec<InputLot> {
    vec![
        InputLot::new("lot_ore_01", "item_iron_ore", "src_mine_north", 5),
        InputLot::fuel("lot_coal_01", "item_charcoal", "src_kiln_east", 4),
    ]
}

#[test]
fn ticket_303a_is_registered_by_build_rs() {
    assert!(
        INSTALLED_TICKETS.contains(&"303A"),
        "build.rs must auto-register 303A when dining.rs and production.rs exist"
    );
}

#[test]
fn production_emits_exact_7_field_completion_receipt_and_deducts_atomically() {
    let job = sample_smelt_job();
    let mut lots = sample_lots();
    let mut tool = ToolState::new("tool_forge_hammer", 50, 50, 5);

    let receipt: CompletionReceipt = must_ok(
        complete_atomic(&job, &mut lots, &mut tool, "actor_smith_01", 420),
        "complete_atomic must succeed",
    );

    assert_eq!(receipt.event_id, "evt_prod_job_smelt_001_actor_smith_01_420");
    assert_eq!(receipt.job_id, "job_smelt_001");
    assert_eq!(receipt.share_id, "share_forge_001");
    assert_eq!(receipt.source_id, "src_forge_station_a");
    assert_eq!(receipt.completed_tick, 420);
    assert_eq!(receipt.output_qty, 2);
    assert_eq!(receipt.waste_qty, 1);

    // Verify exact 7 serialized keys on CompletionReceipt.
    let val = must_ok(serde_json::to_value(&receipt), "serialize CompletionReceipt");
    let obj = must_some(val.as_object(), "CompletionReceipt must serialize as object");
    let actual_keys: BTreeSet<&str> = obj.keys().map(|k| k.as_str()).collect();
    let expected_keys: BTreeSet<&str> = [
        "event_id",
        "job_id",
        "share_id",
        "source_id",
        "completed_tick",
        "output_qty",
        "waste_qty",
    ]
    .into_iter()
    .collect();
    assert_eq!(actual_keys, expected_keys);

    // Verify atomic deduction of inputs, fuel, and tool durability.
    assert_eq!(lots[0].qty, 2);
    assert_eq!(lots[1].qty, 2);
    assert_eq!(tool.durability, 45);
}

#[test]
fn production_rejects_free_recipe_without_mutating_state() {
    let mut free_job = sample_smelt_job();
    free_job.required_inputs.clear();
    free_job.required_fuel = 0;

    let lots = sample_lots();
    let mut tool = ToolState::new("tool_forge_hammer", 30, 50, 5);
    let tool_before = tool.clone();

    let err = complete(&free_job, &lots, &mut tool, "actor_smith_01", 500);
    assert_eq!(err, Err(ProductionError::FreeRecipeRejected));
    assert_eq!(tool, tool_before);
}

#[test]
fn production_rejects_same_id_conflicting_source_in_lots_and_ledger() {
    let job = sample_smelt_job();
    let conflicting_lots = vec![
        InputLot::new("lot_dup_01", "item_iron_ore", "src_mine_north", 2),
        InputLot::new("lot_dup_01", "item_iron_ore", "src_mine_south", 2),
        InputLot::fuel("lot_coal_01", "item_charcoal", "src_kiln_east", 4),
    ];
    let mut tool = ToolState::new("tool_forge_hammer", 40, 50, 5);
    let tool_before = tool.clone();

    let err = complete(&job, &conflicting_lots, &mut tool, "actor_smith_01", 510);
    assert_eq!(err, Err(ProductionError::ConflictingSourceForSameId));
    assert_eq!(tool, tool_before);

    // Cross-job same job_id with conflicting source_id in ProductionLedger.
    let mut ledger = ProductionLedger::new();
    let mut lots = sample_lots();
    let first = must_ok(
        ledger.complete_job(&job, &mut lots, &mut tool, "actor_smith_01", 520),
        "first ledger job must succeed",
    );
    assert_eq!(first.source_id, "src_forge_station_a");

    let mut conflicting_job = sample_smelt_job();
    conflicting_job.source_id = "src_forge_station_rogue".to_string();
    let lots_before = lots.clone();
    let tool_after_first = tool.clone();
    let err2 = ledger.complete_job(
        &conflicting_job,
        &mut lots,
        &mut tool,
        "actor_smith_01",
        525,
    );
    assert_eq!(err2, Err(ProductionError::ConflictingSourceForSameId));
    assert_eq!(lots, lots_before);
    assert_eq!(tool, tool_after_first);
}

#[test]
fn production_rolls_back_all_mutations_on_any_error() {
    // 1. InsufficientFuel must roll back input deduction and tool wear.
    let job = sample_smelt_job();
    let mut lots = vec![
        InputLot::new("lot_ore_01", "item_iron_ore", "src_mine_north", 5),
        InputLot::fuel("lot_coal_01", "item_charcoal", "src_kiln_east", 1),
    ];
    let lots_before = lots.clone();
    let mut tool = ToolState::new("tool_forge_hammer", 50, 50, 5);
    let tool_before = tool.clone();

    let err = complete_atomic(&job, &mut lots, &mut tool, "actor_smith_01", 600);
    assert_eq!(err, Err(ProductionError::InsufficientFuel));
    assert_eq!(lots, lots_before);
    assert_eq!(tool, tool_before);

    // 2. ToolBroken must leave lots and tool unchanged.
    let mut broken_tool = ToolState::new("tool_forge_hammer", 3, 50, 5);
    let broken_before = broken_tool.clone();
    let mut full_lots = sample_lots();
    let full_lots_before = full_lots.clone();
    let err_tool = complete_atomic(&job, &mut full_lots, &mut broken_tool, "actor_smith_01", 601);
    assert_eq!(err_tool, Err(ProductionError::ToolBroken));
    assert_eq!(full_lots, full_lots_before);
    assert_eq!(broken_tool, broken_before);

    // 3. ActorBusy must leave lots and tool unchanged.
    let mut busy_job = sample_smelt_job();
    busy_job.actor_busy = true;
    let err_busy = complete_atomic(&busy_job, &mut full_lots, &mut tool, "actor_smith_01", 602);
    assert_eq!(err_busy, Err(ProductionError::ActorBusy));
    assert_eq!(full_lots, full_lots_before);
    assert_eq!(tool, tool_before);

    // 4. Explicit RollbackTriggered after staging all deductions leaves everything intact.
    let mut rb_job = sample_smelt_job();
    rb_job.force_rollback = true;
    let err_rb = complete_atomic(&rb_job, &mut full_lots, &mut tool, "actor_smith_01", 603);
    assert_eq!(err_rb, Err(ProductionError::RollbackTriggered));
    assert_eq!(full_lots, full_lots_before);
    assert_eq!(tool, tool_before);
}

#[test]
fn dining_dual_index_cold_reload_rejects_duplicate_feast_and_consumed_share() {
    let mut store = DiningSessionStore::new();
    let receipt = must_ok(
        store.serve_feast("cmd_feast_01", "srv_feast_01", "actor_chef_01", 3, 100),
        "serve_feast must succeed",
    );
    assert_eq!(receipt.command_id, "cmd_feast_01");
    assert_eq!(receipt.serving_id, "srv_feast_01");
    assert_eq!(receipt.shares, 3);

    // Consume share 0 before cold reload.
    let c0 = must_ok(
        store.consume_share("srv_feast_01", 0, "actor_guest_a", 105),
        "consume share 0 must succeed",
    );
    assert_eq!(c0.share_index, 0);

    // Cold-reload round-trip via export_snapshot() -> import_snapshot().
    let snap_json = must_ok(store.export_snapshot(), "export_snapshot must succeed");
    let mut reloaded = must_ok(
        DiningSessionStore::import_snapshot(&snap_json),
        "import_snapshot must succeed",
    );
    assert_eq!(reloaded, store);
    assert_eq!(reloaded.command_index, store.command_index);
    assert_eq!(reloaded.serving_index, store.serving_index);

    // Duplicate feast replay after cold reload is rejected by command_index.
    let dup_cmd = reloaded.serve_feast("cmd_feast_01", "srv_feast_01", "actor_chef_01", 3, 200);
    assert_eq!(
        dup_cmd,
        Err(DiningError::DuplicateCommandId("cmd_feast_01".to_string()))
    );

    // Already-consumed share 0 is rejected after cold reload.
    let dup_share = reloaded.consume_share("srv_feast_01", 0, "actor_guest_b", 205);
    assert_eq!(
        dup_share,
        Err(DiningError::ShareAlreadyConsumed {
            serving_id: "srv_feast_01".to_string(),
            share_index: 0,
        })
    );

    // Unconsumed share 1 still succeeds after cold reload.
    let c1 = must_ok(
        reloaded.consume_share("srv_feast_01", 1, "actor_guest_b", 210),
        "consume share 1 must succeed after reload",
    );
    assert_eq!(c1.share_index, 1);
    let serving = must_some(reloaded.get_serving("srv_feast_01"), "serving must exist");
    assert_eq!(serving.remaining_shares(), 1);
}

#[test]
fn dining_rejects_cross_load_conflicting_serving_and_tampered_snapshot() {
    let mut store = DiningSessionStore::new();
    must_ok(
        store.serve_feast("cmd_feast_02", "srv_feast_02", "actor_chef_01", 4, 300),
        "initial serve_feast must succeed",
    );

    let snap = must_ok(store.export_snapshot(), "export_snapshot");
    let mut reloaded = must_ok(DiningSessionStore::import_snapshot(&snap), "import_snapshot");

    // Same command_id bound to a different serving_id after reload -> CrossLoadConflict.
    let conflict_cmd = reloaded.serve_feast("cmd_feast_02", "srv_feast_99", "actor_chef_01", 4, 310);
    assert!(matches!(conflict_cmd, Err(DiningError::CrossLoadConflict(_))));

    // Different command_id bound to an existing serving_id after reload -> CrossLoadConflict.
    let conflict_srv = reloaded.serve_feast("cmd_feast_99", "srv_feast_02", "actor_chef_01", 4, 311);
    assert!(matches!(conflict_srv, Err(DiningError::CrossLoadConflict(_))));

    // Cross-load merge with conflicting share consumer -> CrossLoadConflict & zero mutation.
    let mut branch_a = reloaded.clone();
    let mut branch_b = reloaded.clone();
    must_ok(
        branch_a.consume_share("srv_feast_02", 0, "actor_alice", 320),
        "branch_a consume share 0",
    );
    must_ok(
        branch_b.consume_share("srv_feast_02", 0, "actor_bob", 321),
        "branch_b consume share 0",
    );
    let branch_a_before = branch_a.clone();
    let merge_err = branch_a.merge_cross_load(&branch_b);
    assert!(matches!(merge_err, Err(DiningError::CrossLoadConflict(_))));
    assert_eq!(branch_a, branch_a_before);

    // Tampered snapshot where command_index exists without matching serving_index -> CrossLoadConflict.
    let mut tampered = store.clone();
    tampered.serving_index.clear();
    let tampered_json = must_ok(tampered.export_snapshot(), "export tampered");
    let import_err = DiningSessionStore::import_snapshot(&tampered_json);
    assert!(matches!(import_err, Err(DiningError::CrossLoadConflict(_))));
}

#[test]
fn profession_switch_gate_and_monotonic_high_water_xp() {
    let catalog = ProfessionCatalog::with_builtins();
    let mut roster = ProfessionRoster::new("player_aria");
    roster.set_passport_token("passport_tok_aria_v1");
    must_ok(roster.set_primary(&catalog, "blacksmith"), "set primary blacksmith");
    must_ok(roster.add_xp("blacksmith", 450, 100), "add blacksmith xp");
    assert_eq!(roster.high_water_xp(), 450);

    // 1. Reject when not in safe zone.
    let before = roster.clone();
    let err_zone = roster.switch_profession_checked(
        &catalog,
        "cook",
        &ProfessionSwitchGate {
            in_safe_zone: false,
            has_active_production: false,
            eligible: true,
            passport_token: "passport_tok_aria_v1".to_string(),
        },
    );
    assert_eq!(err_zone, Err(ProfessionError::NotInSafeZone));
    assert_eq!(roster, before);

    // 2. Reject when active production is in progress.
    let err_prod = roster.switch_profession_checked(
        &catalog,
        "cook",
        &ProfessionSwitchGate {
            in_safe_zone: true,
            has_active_production: true,
            eligible: true,
            passport_token: "passport_tok_aria_v1".to_string(),
        },
    );
    assert_eq!(err_prod, Err(ProfessionError::ActiveProductionInProgress));
    assert_eq!(roster, before);

    // 3. Reject when not eligible.
    let err_elig = roster.switch_profession_checked(
        &catalog,
        "cook",
        &ProfessionSwitchGate {
            in_safe_zone: true,
            has_active_production: false,
            eligible: false,
            passport_token: "passport_tok_aria_v1".to_string(),
        },
    );
    assert_eq!(err_elig, Err(ProfessionError::NotEligible("cook".to_string())));
    assert_eq!(roster, before);

    // 4. Reject on passport_token mismatch.
    let err_tok = roster.switch_profession_checked(
        &catalog,
        "cook",
        &ProfessionSwitchGate {
            in_safe_zone: true,
            has_active_production: false,
            eligible: true,
            passport_token: "forged_token".to_string(),
        },
    );
    assert_eq!(err_tok, Err(ProfessionError::PassportTokenMismatch));
    assert_eq!(roster, before);

    // 5. Valid switch succeeds and preserves monotonic high_water_xp.
    must_ok(
        roster.switch_profession_checked(
            &catalog,
            "cook",
            &ProfessionSwitchGate {
                in_safe_zone: true,
                has_active_production: false,
                eligible: true,
                passport_token: "passport_tok_aria_v1".to_string(),
            },
        ),
        "valid switch to cook must succeed",
    );
    assert_eq!(roster.primary_profession.as_deref(), Some("cook"));
    assert_eq!(roster.high_water_xp(), 450);

    must_ok(roster.add_xp("cook", 200, 100), "add cook xp");
    assert_eq!(roster.high_water_xp(), 650);

    // 6. Reloading a stale snapshot with lower XP never decreases high_water_xp.
    let mut stale_snapshot = ProfessionRoster::new("player_aria");
    stale_snapshot.set_passport_token("passport_tok_aria_v1");
    must_ok(stale_snapshot.set_primary(&catalog, "blacksmith"), "stale primary");
    must_ok(stale_snapshot.add_xp("blacksmith", 100, 100), "stale xp");
    assert_eq!(stale_snapshot.high_water_xp(), 100);

    roster.reload_preserving_high_water(&stale_snapshot);
    assert!(roster.high_water_xp() >= 650);
    assert_eq!(roster.high_water_xp(), 650);

    let merged = merge_passports_high_water(&[stale_snapshot, roster.clone()]);
    assert_eq!(merged.high_water_xp(), 650);
    assert_eq!(
        must_some(merged.get_progress("blacksmith"), "bs progress").xp,
        450
    );
    assert_eq!(
        must_some(merged.get_progress("cook"), "cook progress").xp,
        200
    );
}
