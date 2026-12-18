//! Core entity identifiers, universal status/effect target references,
//! and idempotent dining receipt logging.

use serde::{Deserialize, Serialize};
use std::collections::BTreeMap;
use thiserror::Error;

#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
pub struct EntityId(pub u64);

#[derive(Debug, Clone, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
pub enum TargetRef {
    Entity(EntityId),
    ItemInstance(String),
    FoodServing(String),
    VoxelCell([i32; 3]),
    Region(String),
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct DiningReceipt {
    pub command_id: String,
    pub serving_id: String,
    pub source: String,
    pub payload_digest: String,
    pub recorded_tick: u64,
    pub applied_dish_count: u32,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub enum DiningReplayOutcome {
    Recorded(DiningReceipt),
    AlreadyApplied(DiningReceipt),
}

#[derive(Debug, Clone, PartialEq, Eq, Error)]
pub enum DiningReceiptError {
    #[error("dining receipt command_id must not be empty")]
    EmptyCommandId,
    #[error("dining receipt serving_id must not be empty")]
    EmptyServingId,
    #[error("dining receipt source must not be empty")]
    EmptySource,
    #[error("dining receipt payload_digest must not be empty")]
    EmptyPayloadDigest,
    #[error("dining command_id '{command_id}' payload_digest conflict: expected '{expected}', got '{actual}'")]
    PayloadDigestConflict {
        command_id: String,
        expected: String,
        actual: String,
    },
    #[error("dining command_id '{command_id}' source conflict: expected '{expected}', got '{actual}'")]
    SourceConflict {
        command_id: String,
        expected: String,
        actual: String,
    },
    #[error("dining serving_id '{serving_id}' already bound to command_id '{existing_command_id}' (received '{attempted_command_id}')")]
    ServingConflict {
        serving_id: String,
        existing_command_id: String,
        attempted_command_id: String,
    },
}

#[derive(Debug, Clone, Default, PartialEq, Eq, Serialize, Deserialize)]
pub struct DiningReceiptLog {
    receipts_by_command_id: BTreeMap<String, DiningReceipt>,
    receipts_by_serving_id: BTreeMap<String, String>,
}

impl DiningReceiptLog {
    pub fn new() -> Self {
        Self::default()
    }

    /// Record a new dining receipt or idempotently replay an identical one.
    /// Rejects any conflicting `payload_digest`, `source`, or `serving_id`.
    pub fn record_or_replay(
        &mut self,
        receipt: DiningReceipt,
    ) -> Result<DiningReplayOutcome, DiningReceiptError> {
        if receipt.command_id.trim().is_empty() {
            return Err(DiningReceiptError::EmptyCommandId);
        }
        if receipt.serving_id.trim().is_empty() {
            return Err(DiningReceiptError::EmptyServingId);
        }
        if receipt.source.trim().is_empty() {
            return Err(DiningReceiptError::EmptySource);
        }
        if receipt.payload_digest.trim().is_empty() {
            return Err(DiningReceiptError::EmptyPayloadDigest);
        }

        if let Some(existing) = self.receipts_by_command_id.get(&receipt.command_id) {
            if existing.payload_digest != receipt.payload_digest {
                return Err(DiningReceiptError::PayloadDigestConflict {
                    command_id: receipt.command_id,
                    expected: existing.payload_digest.clone(),
                    actual: receipt.payload_digest,
                });
            }
            if existing.source != receipt.source {
                return Err(DiningReceiptError::SourceConflict {
                    command_id: receipt.command_id,
                    expected: existing.source.clone(),
                    actual: receipt.source,
                });
            }
            if existing.serving_id != receipt.serving_id {
                return Err(DiningReceiptError::ServingConflict {
                    serving_id: receipt.serving_id,
                    existing_command_id: existing.command_id.clone(),
                    attempted_command_id: receipt.command_id,
                });
            }
            return Ok(DiningReplayOutcome::AlreadyApplied(existing.clone()));
        }

        if let Some(existing_command_id) = self.receipts_by_serving_id.get(&receipt.serving_id) {
            return Err(DiningReceiptError::ServingConflict {
                serving_id: receipt.serving_id,
                existing_command_id: existing_command_id.clone(),
                attempted_command_id: receipt.command_id,
            });
        }

        self.receipts_by_serving_id
            .insert(receipt.serving_id.clone(), receipt.command_id.clone());
        self.receipts_by_command_id
            .insert(receipt.command_id.clone(), receipt.clone());

        Ok(DiningReplayOutcome::Recorded(receipt))
    }

    pub fn get_by_command_id(&self, command_id: &str) -> Option<&DiningReceipt> {
        self.receipts_by_command_id.get(command_id)
    }

    pub fn get_by_serving_id(&self, serving_id: &str) -> Option<&DiningReceipt> {
        let command_id = self.receipts_by_serving_id.get(serving_id)?;
        self.receipts_by_command_id.get(command_id)
    }

    pub fn receipts_by_command_id(&self) -> &BTreeMap<String, DiningReceipt> {
        &self.receipts_by_command_id
    }

    pub fn receipts_by_serving_id(&self) -> &BTreeMap<String, String> {
        &self.receipts_by_serving_id
    }

    pub fn len(&self) -> usize {
        self.receipts_by_command_id.len()
    }

    pub fn is_empty(&self) -> bool {
        self.receipts_by_command_id.is_empty()
    }
}
