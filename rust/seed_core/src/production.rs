//! Deterministic production execution, 7-field completion receipts, and atomic
//! input/fuel/tool-wear rollback for M3 Wave 303 (Seat 303A).
//!
//! Enforces strict anti-exploit invariants:
//! - Rejects free recipes (zero input AND zero fuel).
//! - Rejects same-ID conflicting source records.
//! - Deducts inputs, fuel, and tool wear atomically; on any error, both
//!   `ToolState` and `InputLot` slices remain completely unchanged.

use serde::{Deserialize, Serialize};
use std::collections::{BTreeMap, BTreeSet};
use thiserror::Error;

/// Errors returned by deterministic production execution.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize, Error)]
pub enum ProductionError {
    #[error("free recipe rejected: a production job must require non-zero input or non-zero fuel")]
    FreeRecipeRejected,
    #[error("conflicting source_id detected for the same id")]
    ConflictingSourceForSameId,
    #[error("insufficient input material to complete production job")]
    InsufficientInput,
    #[error("insufficient fuel to complete production job")]
    InsufficientFuel,
    #[error("tool is broken or lacks durability for required wear")]
    ToolBroken,
    #[error("actor is currently busy and cannot complete production job")]
    ActorBusy,
    #[error("production rollback triggered; all mutations reverted")]
    RollbackTriggered,
}

/// A single material requirement for a production recipe.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct RecipeRequirement {
    pub item_id: String,
    pub qty: u64,
}

impl RecipeRequirement {
    /// Creates a new `RecipeRequirement`.
    pub fn new(item_id: impl Into<String>, qty: u64) -> Self {
        Self {
            item_id: item_id.into(),
            qty,
        }
    }
}

/// A discrete input or fuel lot supplied to a production job.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct InputLot {
    pub lot_id: String,
    pub item_id: String,
    pub source_id: String,
    pub qty: u64,
    #[serde(default)]
    pub is_fuel: bool,
}

impl InputLot {
    /// Creates a new non-fuel input lot.
    pub fn new(
        lot_id: impl Into<String>,
        item_id: impl Into<String>,
        source_id: impl Into<String>,
        qty: u64,
    ) -> Self {
        Self {
            lot_id: lot_id.into(),
            item_id: item_id.into(),
            source_id: source_id.into(),
            qty,
            is_fuel: false,
        }
    }

    /// Creates a new fuel lot.
    pub fn fuel(
        lot_id: impl Into<String>,
        item_id: impl Into<String>,
        source_id: impl Into<String>,
        qty: u64,
    ) -> Self {
        Self {
            lot_id: lot_id.into(),
            item_id: item_id.into(),
            source_id: source_id.into(),
            qty,
            is_fuel: true,
        }
    }
}

/// Mutable durability and wear state of a crafting or production tool.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct ToolState {
    pub tool_id: String,
    pub durability: u64,
    pub max_durability: u64,
    pub wear_per_use: u64,
}

impl ToolState {
    /// Creates a new `ToolState` clamping `durability` to `max_durability`.
    pub fn new(
        tool_id: impl Into<String>,
        durability: u64,
        max_durability: u64,
        wear_per_use: u64,
    ) -> Self {
        Self {
            tool_id: tool_id.into(),
            durability: durability.min(max_durability),
            max_durability,
            wear_per_use,
        }
    }

    /// Returns true if the tool has zero remaining durability.
    pub fn is_broken(&self) -> bool {
        self.durability == 0
    }

    /// Returns true if the tool is intact and can absorb `wear` durability loss.
    pub fn can_absorb_wear(&self, wear: u64) -> bool {
        !self.is_broken() && self.durability >= wear
    }
}

/// Deterministic specification of a production job to execute.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct ProductionJob {
    pub job_id: String,
    pub recipe_id: String,
    pub share_id: String,
    pub source_id: String,
    #[serde(default)]
    pub required_inputs: Vec<RecipeRequirement>,
    #[serde(default)]
    pub required_fuel: u64,
    #[serde(default)]
    pub tool_wear: u64,
    pub output_qty: u64,
    #[serde(default)]
    pub waste_qty: u64,
    #[serde(default)]
    pub actor_busy: bool,
    #[serde(default)]
    pub force_rollback: bool,
}

impl ProductionJob {
    /// Total required input quantity summed across `required_inputs`.
    pub fn total_required_input_qty(&self) -> u64 {
        self.required_inputs
            .iter()
            .fold(0u64, |acc, req| acc.saturating_add(req.qty))
    }

    /// Returns true when the job specifies zero input AND zero fuel.
    pub fn is_free_recipe(&self) -> bool {
        self.total_required_input_qty() == 0 && self.required_fuel == 0
    }
}

/// Canonical 7-field completion receipt emitted by Blueprint §3.4 `303A`.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct CompletionReceipt {
    pub event_id: String,
    pub job_id: String,
    pub share_id: String,
    pub source_id: String,
    pub completed_tick: u64,
    pub output_qty: u64,
    pub waste_qty: u64,
}

/// Validates that no two lots share the same `lot_id` with conflicting `source_id`
/// or `item_id`, and that no lot with `lot_id == job.job_id` contradicts `job.source_id`.
fn validate_source_consistency(
    job: &ProductionJob,
    input_lots: &[InputLot],
) -> Result<(), ProductionError> {
    let mut seen_lots: BTreeMap<&str, (&str, &str)> = BTreeMap::new();
    for lot in input_lots {
        if lot.lot_id == job.job_id
            && !job.source_id.is_empty()
            && !lot.source_id.is_empty()
            && lot.source_id != job.source_id
        {
            return Err(ProductionError::ConflictingSourceForSameId);
        }
        if let Some(&(prev_source, prev_item)) = seen_lots.get(lot.lot_id.as_str()) {
            if prev_source != lot.source_id.as_str() || prev_item != lot.item_id.as_str() {
                return Err(ProductionError::ConflictingSourceForSameId);
            }
        } else {
            seen_lots.insert(
                lot.lot_id.as_str(),
                (lot.source_id.as_str(), lot.item_id.as_str()),
            );
        }
    }
    Ok(())
}

/// Stages all deductions on cloned `lots` and `tool` so that any error leaves
/// caller state completely untouched.
fn stage_completion(
    job: &ProductionJob,
    input_lots: &[InputLot],
    tool: &ToolState,
    actor_id: &str,
    tick: u64,
) -> Result<(Vec<InputLot>, ToolState, CompletionReceipt), ProductionError> {
    if job.is_free_recipe() {
        return Err(ProductionError::FreeRecipeRejected);
    }

    if job.actor_busy || actor_id.trim().is_empty() {
        return Err(ProductionError::ActorBusy);
    }

    validate_source_consistency(job, input_lots)?;

    let effective_wear = if job.tool_wear > 0 {
        job.tool_wear
    } else {
        tool.wear_per_use
    };
    if !tool.can_absorb_wear(effective_wear) {
        return Err(ProductionError::ToolBroken);
    }

    let mut staged_lots = input_lots.to_vec();
    let mut staged_tool = tool.clone();

    // Deduct required non-fuel inputs deterministically in slice order.
    for req in &job.required_inputs {
        let mut remaining = req.qty;
        for lot in &mut staged_lots {
            if remaining == 0 {
                break;
            }
            if !lot.is_fuel && lot.item_id == req.item_id && lot.qty > 0 {
                let take = lot.qty.min(remaining);
                lot.qty -= take;
                remaining -= take;
            }
        }
        if remaining > 0 {
            return Err(ProductionError::InsufficientInput);
        }
    }

    // Deduct required fuel deterministically from fuel lots in slice order.
    if job.required_fuel > 0 {
        let mut remaining_fuel = job.required_fuel;
        for lot in &mut staged_lots {
            if remaining_fuel == 0 {
                break;
            }
            if lot.is_fuel && lot.qty > 0 {
                let take = lot.qty.min(remaining_fuel);
                lot.qty -= take;
                remaining_fuel -= take;
            }
        }
        if remaining_fuel > 0 {
            return Err(ProductionError::InsufficientFuel);
        }
    }

    // Apply tool wear on staged tool.
    staged_tool.durability = staged_tool.durability.saturating_sub(effective_wear);

    // Explicit rollback hook verifies full zero-mutation rollback on commit failure.
    if job.force_rollback {
        return Err(ProductionError::RollbackTriggered);
    }

    let receipt = CompletionReceipt {
        event_id: format!("evt_prod_{}_{}_{}", job.job_id, actor_id, tick),
        job_id: job.job_id.clone(),
        share_id: job.share_id.clone(),
        source_id: job.source_id.clone(),
        completed_tick: tick,
        output_qty: job.output_qty,
        waste_qty: job.waste_qty,
    };

    Ok((staged_lots, staged_tool, receipt))
}

/// Executes a production job against immutable `input_lots` and mutable `tool`,
/// returning the canonical 7-field [`CompletionReceipt`].
///
/// Rejects free recipes, same-ID conflicting sources, busy actors, broken tools,
/// insufficient inputs/fuel, and rollback triggers. On any error, `tool` is left
/// completely unchanged.
pub fn complete(
    job: &ProductionJob,
    input_lots: &[InputLot],
    tool: &mut ToolState,
    actor_id: &str,
    tick: u64,
) -> Result<CompletionReceipt, ProductionError> {
    let (_staged_lots, staged_tool, receipt) =
        stage_completion(job, input_lots, tool, actor_id, tick)?;
    *tool = staged_tool;
    Ok(receipt)
}

/// Executes a production job and commits deductions to BOTH `input_lots` and `tool`
/// atomically. On any error, neither `input_lots` nor `tool` is modified.
pub fn complete_atomic(
    job: &ProductionJob,
    input_lots: &mut [InputLot],
    tool: &mut ToolState,
    actor_id: &str,
    tick: u64,
) -> Result<CompletionReceipt, ProductionError> {
    let (staged_lots, staged_tool, receipt) =
        stage_completion(job, input_lots, tool, actor_id, tick)?;
    for (dst, src) in input_lots.iter_mut().zip(staged_lots.into_iter()) {
        *dst = src;
    }
    *tool = staged_tool;
    Ok(receipt)
}

/// Stateful production ledger tracking completed jobs and busy actors to enforce
/// cross-job same-ID source consistency and actor exclusivity.
#[derive(Debug, Clone, Default, PartialEq, Eq, Serialize, Deserialize)]
pub struct ProductionLedger {
    pub receipts_by_job_id: BTreeMap<String, CompletionReceipt>,
    pub busy_actors: BTreeSet<String>,
}

impl ProductionLedger {
    /// Creates an empty `ProductionLedger`.
    pub fn new() -> Self {
        Self::default()
    }

    /// Marks an actor as busy or idle.
    pub fn set_actor_busy(&mut self, actor_id: impl Into<String>, busy: bool) {
        let id = actor_id.into();
        if busy {
            self.busy_actors.insert(id);
        } else {
            self.busy_actors.remove(&id);
        }
    }

    /// Looks up a previously emitted receipt by `job_id`.
    pub fn get_receipt(&self, job_id: &str) -> Option<&CompletionReceipt> {
        self.receipts_by_job_id.get(job_id)
    }

    /// Completes a production job atomically with ledger-level same-ID source conflict
    /// detection and actor-busy gating.
    ///
    /// On any error, `input_lots`, `tool`, and `self` remain completely unchanged.
    pub fn complete_job(
        &mut self,
        job: &ProductionJob,
        input_lots: &mut [InputLot],
        tool: &mut ToolState,
        actor_id: &str,
        tick: u64,
    ) -> Result<CompletionReceipt, ProductionError> {
        if self.busy_actors.contains(actor_id) {
            return Err(ProductionError::ActorBusy);
        }

        if let Some(existing) = self.receipts_by_job_id.get(&job.job_id) {
            if existing.source_id != job.source_id {
                return Err(ProductionError::ConflictingSourceForSameId);
            }
            return Ok(existing.clone());
        }

        let receipt = complete_atomic(job, input_lots, tool, actor_id, tick)?;
        self.receipts_by_job_id
            .insert(job.job_id.clone(), receipt.clone());
        Ok(receipt)
    }
}
