//! Deterministic world branch manager with strictly sandboxed rehearsal isolation
//! (Blueprint §3.5, Seat 411B).
//!
//! Guarantees:
//! - Every branch carries its own `branch_epoch` and deterministic `parent_lineage_hash`.
//! - Rehearsal branches are strictly sandboxed: they CANNOT mutate live irreversible
//!   [`ReceiptWatermark`]s or overwrite the live branch without explicit promotion.

use crate::ledger_reconcile::{IrreversibleReceipt, ReceiptWatermark};
use crate::rollback::{
    restore_to, AcceptedCommand, DomainHashes, RollbackError, WorldRollbackCheckpoint,
    WorldStateSnapshot,
};
use crc32fast::Hasher as Crc32Hasher;
use serde::{Deserialize, Serialize};
use std::collections::BTreeMap;
use thiserror::Error;

/// Execution mode for a world branch.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub enum BranchMode {
    Live,
    Rehearsal,
}

/// Deterministic world branch carrying isolated state, epoch, and lineage provenance.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct WorldBranch {
    pub branch_id: String,
    pub parent_branch_id: Option<String>,
    pub parent_lineage_hash: String,
    pub branch_epoch: u64,
    pub mode: BranchMode,
    pub base_checkpoint_id: String,
    pub current_tick: u64,
    pub state: WorldStateSnapshot,
    pub domain_hashes: DomainHashes,
}

/// Result summary of a sandboxed branch rehearsal run.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct BranchRehearsalOutcome {
    pub branch_id: String,
    pub final_tick: u64,
    pub replayed_count: usize,
    pub domain_hashes: DomainHashes,
    pub live_watermark_untouched: bool,
}

/// Structured errors returned by branch fork, rehearsal, switch, and prune operations.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize, Error)]
pub enum BranchError {
    #[error("branch already exists: '{0}'")]
    BranchAlreadyExists(String),
    #[error("branch not found: '{0}'")]
    BranchNotFound(String),
    #[error("cannot prune currently active branch: '{0}'")]
    CannotPruneActiveBranch(String),
    #[error("rehearsal branch '{0}' cannot replace live branch without explicit promotion")]
    RehearsalCommitForbidden(String),
    #[error("rehearsal branch '{0}' is prohibited from mutating live irreversible receipt watermarks")]
    RehearsalWatermarkMutationForbidden(String),
    #[error(transparent)]
    Rollback(#[from] RollbackError),
}

/// Deterministic manager coordinating live and rehearsal world branches alongside
/// the isolated live [`ReceiptWatermark`].
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct WorldBranchManager {
    pub active_branch_id: String,
    pub branches: BTreeMap<String, WorldBranch>,
    pub live_watermark: ReceiptWatermark,
}

fn compute_lineage_hash(parent: &WorldBranch) -> String {
    let mut hasher = Crc32Hasher::new();
    hasher.update(parent.branch_id.as_bytes());
    hasher.update(&parent.branch_epoch.to_le_bytes());
    hasher.update(parent.domain_hashes.world.as_bytes());
    hasher.update(parent.domain_hashes.economy.as_bytes());
    hasher.update(parent.domain_hashes.fluid_mass_mg.as_bytes());
    hasher.update(parent.domain_hashes.quests.as_bytes());
    hasher.update(parent.domain_hashes.rng_state.as_bytes());
    format!("lin-{:08x}-e{}", hasher.finalize(), parent.branch_epoch)
}

impl WorldBranchManager {
    /// Creates a new branch manager rooted at a verified live checkpoint.
    pub fn new_with_live(
        branch_id: impl Into<String>,
        checkpoint: &WorldRollbackCheckpoint,
        live_watermark: ReceiptWatermark,
    ) -> Result<Self, BranchError> {
        checkpoint.verify_integrity()?;
        let id = branch_id.into();
        let root_branch = WorldBranch {
            branch_id: id.clone(),
            parent_branch_id: None,
            parent_lineage_hash: format!("root-{}", checkpoint.checkpoint_id),
            branch_epoch: checkpoint.world_epoch,
            mode: BranchMode::Live,
            base_checkpoint_id: checkpoint.checkpoint_id.clone(),
            current_tick: checkpoint.tick,
            state: checkpoint.state.clone(),
            domain_hashes: checkpoint.domain_hashes.clone(),
        };
        let mut branches = BTreeMap::new();
        branches.insert(id.clone(), root_branch);
        Ok(Self {
            active_branch_id: id,
            branches,
            live_watermark,
        })
    }

    /// Forks a deterministic child branch (`Live` or sandboxed `Rehearsal`) from `parent_id`.
    pub fn fork_branch(
        &mut self,
        parent_id: &str,
        new_branch_id: impl Into<String>,
        mode: BranchMode,
    ) -> Result<WorldBranch, BranchError> {
        let new_id = new_branch_id.into();
        if self.branches.contains_key(&new_id) {
            return Err(BranchError::BranchAlreadyExists(new_id));
        }
        let parent = self
            .branches
            .get(parent_id)
            .ok_or_else(|| BranchError::BranchNotFound(parent_id.to_string()))?;

        let lineage_hash = compute_lineage_hash(parent);
        let child = WorldBranch {
            branch_id: new_id.clone(),
            parent_branch_id: Some(parent.branch_id.clone()),
            parent_lineage_hash: lineage_hash,
            branch_epoch: parent.branch_epoch.saturating_add(1),
            mode,
            base_checkpoint_id: parent.base_checkpoint_id.clone(),
            current_tick: parent.current_tick,
            state: parent.state.clone(),
            domain_hashes: parent.domain_hashes.clone(),
        };
        self.branches.insert(new_id, child.clone());
        Ok(child)
    }

    /// Executes a sandboxed replay rehearsal on `branch_id` without touching the active live branch
    /// or `live_watermark`. Passing `attempted_receipt = Some(_)` on a rehearsal branch is rejected.
    pub fn rehearse_branch(
        &mut self,
        branch_id: &str,
        target_tick: u64,
        accepted_log: &[AcceptedCommand],
        attempted_receipt: Option<&IrreversibleReceipt>,
    ) -> Result<BranchRehearsalOutcome, BranchError> {
        let branch = self
            .branches
            .get_mut(branch_id)
            .ok_or_else(|| BranchError::BranchNotFound(branch_id.to_string()))?;

        if branch.mode == BranchMode::Rehearsal && attempted_receipt.is_some() {
            return Err(BranchError::RehearsalWatermarkMutationForbidden(
                branch_id.to_string(),
            ));
        }

        let cp = WorldRollbackCheckpoint {
            checkpoint_id: format!("{}_rehearsal_cp", branch.branch_id),
            tick: branch.current_tick,
            world_epoch: branch.branch_epoch,
            state: branch.state.clone(),
            domain_hashes: branch.domain_hashes.clone(),
        };
        let shadow = restore_to(&cp, target_tick, accepted_log)?;

        branch.current_tick = shadow.current_tick;
        branch.state = shadow.state;
        branch.domain_hashes = shadow.domain_hashes.clone();

        Ok(BranchRehearsalOutcome {
            branch_id: branch.branch_id.clone(),
            final_tick: branch.current_tick,
            replayed_count: shadow.replayed_seqs.len(),
            domain_hashes: shadow.domain_hashes,
            live_watermark_untouched: true,
        })
    }

    /// Switches the active branch. Promoting a `Rehearsal` branch requires `allow_rehearsal_promotion = true`.
    pub fn switch_branch(
        &mut self,
        branch_id: &str,
        allow_rehearsal_promotion: bool,
    ) -> Result<&WorldBranch, BranchError> {
        let is_rehearsal = {
            let b = self
                .branches
                .get(branch_id)
                .ok_or_else(|| BranchError::BranchNotFound(branch_id.to_string()))?;
            b.mode == BranchMode::Rehearsal
        };

        if is_rehearsal && !allow_rehearsal_promotion {
            return Err(BranchError::RehearsalCommitForbidden(branch_id.to_string()));
        }

        if let Some(b) = self.branches.get_mut(branch_id) {
            if b.mode == BranchMode::Rehearsal {
                b.mode = BranchMode::Live;
                b.branch_epoch = b.branch_epoch.saturating_add(1);
            }
        }
        self.active_branch_id = branch_id.to_string();
        self.branches
            .get(branch_id)
            .ok_or_else(|| BranchError::BranchNotFound(branch_id.to_string()))
    }

    /// Removes a non-active branch from the manager.
    pub fn prune_branch(&mut self, branch_id: &str) -> Result<(), BranchError> {
        if self.active_branch_id == branch_id {
            return Err(BranchError::CannotPruneActiveBranch(branch_id.to_string()));
        }
        if self.branches.remove(branch_id).is_none() {
            return Err(BranchError::BranchNotFound(branch_id.to_string()));
        }
        Ok(())
    }

    /// Returns a read-only reference to the currently active branch.
    pub fn active_branch(&self) -> Result<&WorldBranch, BranchError> {
        self.branches
            .get(&self.active_branch_id)
            .ok_or_else(|| BranchError::BranchNotFound(self.active_branch_id.clone()))
    }
}
