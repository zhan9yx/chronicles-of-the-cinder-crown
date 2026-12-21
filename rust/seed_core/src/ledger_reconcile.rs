//! Post-rollback ledger reconciliation and irreversible receipt watermark isolation
//! (Blueprint §3.5, Seat 411B).
//!
//! Guarantees:
//! - External claims and platform achievements past [`ReceiptWatermark`] are NEVER double-granted
//!   after rolling back the world to an earlier tick.
//! - Integer-milligram fluid mass and integer minor-currency conservation invariants are verified
//!   across every rollback reconciliation.

use crate::rollback::{ShadowWorld, WorldStateSnapshot};
use serde::{Deserialize, Serialize};
use std::collections::{BTreeMap, BTreeSet};
use thiserror::Error;

/// Category of an irreversible external receipt that survives world rollbacks.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub enum ReceiptKind {
    ExternalClaim,
    PlatformAchievement,
}

/// Immutable receipt record anchored past the irreversible watermark.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct IrreversibleReceipt {
    pub receipt_id: String,
    pub kind: ReceiptKind,
    pub claim_key: String,
    pub watermark_seq: u64,
    pub issued_at_tick: u64,
}

/// Monotonic watermark isolating irreversible external claims and platform achievements
/// from world state rollbacks.
#[derive(Debug, Clone, PartialEq, Eq, Default, Serialize, Deserialize)]
pub struct ReceiptWatermark {
    pub high_water_seq: u64,
    pub committed_keys: BTreeSet<String>,
    pub receipts: BTreeMap<String, IrreversibleReceipt>,
}

/// Exact integer conservation totals checked before and after rollback.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct ConservationTotals {
    pub total_fluid_mass_mg: u64,
    pub total_economy_minor: i128,
}

/// Structured outcome returned by [`reconcile_after_rollback`].
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct ReconcileReport {
    pub suppressed_claims: Vec<String>,
    pub allowed_claims: Vec<String>,
    pub high_water_seq: u64,
    pub fluid_mass_conserved: bool,
    pub currency_conserved: bool,
}

/// Structured errors returned by watermark recording and post-rollback reconciliation.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize, Error)]
pub enum ReconcileError {
    #[error("claim or achievement '{claim_key}' was already granted past irreversible watermark")]
    AlreadyGranted { claim_key: String },
    #[error("watermark sequence regression: current {current}, attempted {attempted}")]
    WatermarkRegression { current: u64, attempted: u64 },
    #[error("fluid mass conservation drift across rollback: expected {expected_mg} mg, got {actual_mg} mg")]
    FluidMassConservationDrift { expected_mg: u64, actual_mg: u64 },
    #[error("currency conservation drift across rollback: expected {expected_minor}, got {actual_minor}")]
    CurrencyConservationDrift {
        expected_minor: i128,
        actual_minor: i128,
    },
}

impl ReceiptWatermark {
    /// Records an irreversible external claim or platform achievement receipt.
    /// Rejects duplicate claim keys and non-monotonic watermark sequences.
    pub fn record_receipt(&mut self, receipt: IrreversibleReceipt) -> Result<(), ReconcileError> {
        if self.committed_keys.contains(&receipt.claim_key) {
            return Err(ReconcileError::AlreadyGranted {
                claim_key: receipt.claim_key,
            });
        }
        if receipt.watermark_seq <= self.high_water_seq {
            return Err(ReconcileError::WatermarkRegression {
                current: self.high_water_seq,
                attempted: receipt.watermark_seq,
            });
        }
        self.high_water_seq = receipt.watermark_seq;
        self.committed_keys.insert(receipt.claim_key.clone());
        self.receipts.insert(receipt.receipt_id.clone(), receipt);
        Ok(())
    }

    /// Returns `true` if `claim_key` is already committed past the irreversible watermark.
    pub fn is_already_granted(&self, claim_key: &str) -> bool {
        self.committed_keys.contains(claim_key)
    }
}

/// Computes exact integer conservation totals for fluid mass (mg) and currency (minor units).
pub fn compute_conservation_totals(state: &WorldStateSnapshot) -> ConservationTotals {
    let total_economy_minor: i128 = state
        .economy_balances_minor
        .values()
        .map(|&v| i128::from(v))
        .sum();
    ConservationTotals {
        total_fluid_mass_mg: state.total_fluid_mass_mg,
        total_economy_minor,
    }
}

/// Reconciles candidate external claims/achievements and verifies integer fluid-mass (mg)
/// and minor-currency conservation invariants across a rollback.
pub fn reconcile_after_rollback(
    pre_rollback: &WorldStateSnapshot,
    post_rollback: &ShadowWorld,
    watermark: &ReceiptWatermark,
    candidate_claims: &[String],
) -> Result<ReconcileReport, ReconcileError> {
    let before = compute_conservation_totals(pre_rollback);
    let after = compute_conservation_totals(&post_rollback.state);

    if before.total_fluid_mass_mg != after.total_fluid_mass_mg {
        return Err(ReconcileError::FluidMassConservationDrift {
            expected_mg: before.total_fluid_mass_mg,
            actual_mg: after.total_fluid_mass_mg,
        });
    }
    if before.total_economy_minor != after.total_economy_minor {
        return Err(ReconcileError::CurrencyConservationDrift {
            expected_minor: before.total_economy_minor,
            actual_minor: after.total_economy_minor,
        });
    }

    let mut suppressed_claims = Vec::new();
    let mut allowed_claims = Vec::new();
    for claim_key in candidate_claims {
        if watermark.is_already_granted(claim_key) {
            suppressed_claims.push(claim_key.clone());
        } else {
            allowed_claims.push(claim_key.clone());
        }
    }

    Ok(ReconcileReport {
        suppressed_claims,
        allowed_claims,
        high_water_seq: watermark.high_water_seq,
        fluid_mass_conserved: true,
        currency_conserved: true,
    })
}
