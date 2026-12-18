//! Dual-index transactional dining session store for M3 Wave 303 (Seat 303A).
//!
//! Fixes the legacy JavaScript `DiningSessionCoordinator` cold-reload defects
//! where `_receiptsByCommandId` and `_receiptsByServingId` were cleared during
//! `restore()` instead of being serialized and restored atomically together.
//!
//! `DiningSessionStore` persists BOTH `command_index` and `serving_index` in
//! the same transaction and serialized snapshot, enforcing:
//! - Cold-reload duplicate feast rejection (`DuplicateCommandId` / `DuplicateServingId`)
//! - Already-consumed share rejection (`ShareAlreadyConsumed`)
//! - Cross-load conflicting serving rejection (`CrossLoadConflict`)
//! - Exact round-trip `export_snapshot()` / `import_snapshot()` parity.

use serde::{Deserialize, Serialize};
use std::collections::BTreeMap;
use thiserror::Error;

/// Errors returned by `DiningSessionStore` operations.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize, Error)]
pub enum DiningError {
    #[error("invalid dining input: {0}")]
    InvalidInput(String),
    #[error("duplicate command_id rejected: '{0}'")]
    DuplicateCommandId(String),
    #[error("duplicate serving_id rejected: '{0}'")]
    DuplicateServingId(String),
    #[error("unknown serving_id: '{0}'")]
    UnknownServingId(String),
    #[error("invalid share_index {share_index} for serving '{serving_id}' (total shares: {total_shares})")]
    InvalidShareIndex {
        serving_id: String,
        share_index: u32,
        total_shares: u32,
    },
    #[error("share {share_index} of serving '{serving_id}' has already been consumed")]
    ShareAlreadyConsumed {
        serving_id: String,
        share_index: u32,
    },
    #[error("cross-load conflict detected: {0}")]
    CrossLoadConflict(String),
    #[error("snapshot serialization/deserialization error: {0}")]
    SnapshotCorrupt(String),
}

/// Receipt recorded in `command_index` when a feast is served.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct DiningReceipt {
    pub command_id: String,
    pub serving_id: String,
    pub actor_id: String,
    pub shares: u32,
    pub served_tick: u64,
}

/// Immutable consumption record for one share of a served feast.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct ShareConsumption {
    pub serving_id: String,
    pub share_index: u32,
    pub consumer_actor_id: String,
    pub consumed_tick: u64,
}

/// Authoritative serving record stored in `serving_index`.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct ServingRecord {
    pub serving_id: String,
    pub command_id: String,
    pub host_actor_id: String,
    pub total_shares: u32,
    pub served_tick: u64,
    #[serde(default)]
    pub consumed_shares: BTreeMap<u32, ShareConsumption>,
}

impl ServingRecord {
    /// Returns the number of unconsumed shares remaining on this serving.
    pub fn remaining_shares(&self) -> u32 {
        let consumed = u32::try_from(self.consumed_shares.len()).unwrap_or(u32::MAX);
        self.total_shares.saturating_sub(consumed)
    }

    /// Returns true when `share_index` has already been consumed.
    pub fn is_share_consumed(&self, share_index: u32) -> bool {
        self.consumed_shares.contains_key(&share_index)
    }
}

/// Versioned serialized snapshot carrying both dual indices atomically.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct DiningSnapshot {
    pub schema_version: u32,
    pub tx_rev: u64,
    pub command_index: BTreeMap<String, DiningReceipt>,
    pub serving_index: BTreeMap<String, ServingRecord>,
}

/// Dual-index dining store persisting `command_index` and `serving_index`
/// atomically across transactions and cold reloads.
#[derive(Debug, Clone, Default, PartialEq, Eq, Serialize, Deserialize)]
pub struct DiningSessionStore {
    pub tx_rev: u64,
    pub command_index: BTreeMap<String, DiningReceipt>,
    pub serving_index: BTreeMap<String, ServingRecord>,
}

impl DiningSessionStore {
    /// Creates an empty `DiningSessionStore`.
    pub fn new() -> Self {
        Self::default()
    }

    /// Serves a feast and persists both `command_index` and `serving_index`
    /// entries atomically in the same transaction.
    ///
    /// - Replaying an identical `command_id` returns `DuplicateCommandId`.
    /// - Replaying an identical `serving_id` returns `DuplicateServingId`.
    /// - Reusing an existing `command_id` or `serving_id` with conflicting
    ///   binding fields (`serving_id`, `command_id`, `actor_id`, or `shares`)
    ///   returns `CrossLoadConflict`.
    pub fn serve_feast(
        &mut self,
        command_id: &str,
        serving_id: &str,
        actor_id: &str,
        shares: u32,
        tick: u64,
    ) -> Result<DiningReceipt, DiningError> {
        if command_id.trim().is_empty() {
            return Err(DiningError::InvalidInput(
                "command_id must not be empty".to_string(),
            ));
        }
        if serving_id.trim().is_empty() {
            return Err(DiningError::InvalidInput(
                "serving_id must not be empty".to_string(),
            ));
        }
        if actor_id.trim().is_empty() {
            return Err(DiningError::InvalidInput(
                "actor_id must not be empty".to_string(),
            ));
        }
        if shares == 0 {
            return Err(DiningError::InvalidInput(
                "shares must be greater than zero".to_string(),
            ));
        }

        if let Some(existing) = self.command_index.get(command_id) {
            if existing.serving_id != serving_id
                || existing.actor_id != actor_id
                || existing.shares != shares
            {
                return Err(DiningError::CrossLoadConflict(format!(
                    "command_id '{}' already bound to serving '{}' (actor '{}', shares {}), conflicting with serving '{}' (actor '{}', shares {})",
                    command_id,
                    existing.serving_id,
                    existing.actor_id,
                    existing.shares,
                    serving_id,
                    actor_id,
                    shares
                )));
            }
            return Err(DiningError::DuplicateCommandId(command_id.to_string()));
        }

        if let Some(existing) = self.serving_index.get(serving_id) {
            if existing.command_id != command_id
                || existing.host_actor_id != actor_id
                || existing.total_shares != shares
            {
                return Err(DiningError::CrossLoadConflict(format!(
                    "serving_id '{}' already bound to command '{}' (host '{}', shares {}), conflicting with command '{}' (host '{}', shares {})",
                    serving_id,
                    existing.command_id,
                    existing.host_actor_id,
                    existing.total_shares,
                    command_id,
                    actor_id,
                    shares
                )));
            }
            return Err(DiningError::DuplicateServingId(serving_id.to_string()));
        }

        let receipt = DiningReceipt {
            command_id: command_id.to_string(),
            serving_id: serving_id.to_string(),
            actor_id: actor_id.to_string(),
            shares,
            served_tick: tick,
        };
        let record = ServingRecord {
            serving_id: serving_id.to_string(),
            command_id: command_id.to_string(),
            host_actor_id: actor_id.to_string(),
            total_shares: shares,
            served_tick: tick,
            consumed_shares: BTreeMap::new(),
        };

        // Atomic dual-index insertion.
        self.command_index
            .insert(command_id.to_string(), receipt.clone());
        self.serving_index.insert(serving_id.to_string(), record);
        self.tx_rev = self.tx_rev.saturating_add(1);

        Ok(receipt)
    }

    /// Consumes a single share (`0..total_shares`) from `serving_id`.
    ///
    /// Rejects unknown servings, out-of-range indices, and already-consumed shares
    /// without mutating store state.
    pub fn consume_share(
        &mut self,
        serving_id: &str,
        share_index: u32,
        actor_id: &str,
        tick: u64,
    ) -> Result<ShareConsumption, DiningError> {
        if serving_id.trim().is_empty() {
            return Err(DiningError::InvalidInput(
                "serving_id must not be empty".to_string(),
            ));
        }
        if actor_id.trim().is_empty() {
            return Err(DiningError::InvalidInput(
                "actor_id must not be empty".to_string(),
            ));
        }

        let Some(record) = self.serving_index.get_mut(serving_id) else {
            return Err(DiningError::UnknownServingId(serving_id.to_string()));
        };

        if share_index >= record.total_shares {
            return Err(DiningError::InvalidShareIndex {
                serving_id: serving_id.to_string(),
                share_index,
                total_shares: record.total_shares,
            });
        }

        if record.consumed_shares.contains_key(&share_index) {
            return Err(DiningError::ShareAlreadyConsumed {
                serving_id: serving_id.to_string(),
                share_index,
            });
        }

        let consumption = ShareConsumption {
            serving_id: serving_id.to_string(),
            share_index,
            consumer_actor_id: actor_id.to_string(),
            consumed_tick: tick,
        };
        record
            .consumed_shares
            .insert(share_index, consumption.clone());
        self.tx_rev = self.tx_rev.saturating_add(1);

        Ok(consumption)
    }

    /// Looks up a dining receipt by `command_id`.
    pub fn get_by_command(&self, command_id: &str) -> Option<&DiningReceipt> {
        self.command_index.get(command_id)
    }

    /// Looks up a serving record by `serving_id`.
    pub fn get_serving(&self, serving_id: &str) -> Option<&ServingRecord> {
        self.serving_index.get(serving_id)
    }

    /// Exports both `command_index` and `serving_index` atomically into a
    /// deterministic JSON snapshot string.
    pub fn export_snapshot(&self) -> Result<String, DiningError> {
        let snapshot = DiningSnapshot {
            schema_version: 1,
            tx_rev: self.tx_rev,
            command_index: self.command_index.clone(),
            serving_index: self.serving_index.clone(),
        };
        serde_json::to_string(&snapshot)
            .map_err(|err| DiningError::SnapshotCorrupt(err.to_string()))
    }

    /// Imports a serialized JSON snapshot, verifying strict 1-to-1 dual-index
    /// consistency between `command_index` and `serving_index`.
    pub fn import_snapshot(json: &str) -> Result<Self, DiningError> {
        let snapshot: DiningSnapshot = serde_json::from_str(json)
            .map_err(|err| DiningError::SnapshotCorrupt(err.to_string()))?;

        if snapshot.schema_version != 1 {
            return Err(DiningError::SnapshotCorrupt(format!(
                "unsupported schema_version {}",
                snapshot.schema_version
            )));
        }

        // Verify strict bijection and field agreement between both indices.
        for (cmd_key, receipt) in &snapshot.command_index {
            if cmd_key != &receipt.command_id {
                return Err(DiningError::CrossLoadConflict(format!(
                    "command_index key '{}' does not match receipt.command_id '{}'",
                    cmd_key, receipt.command_id
                )));
            }
            let Some(serving) = snapshot.serving_index.get(&receipt.serving_id) else {
                return Err(DiningError::CrossLoadConflict(format!(
                    "command '{}' references missing serving '{}'",
                    cmd_key, receipt.serving_id
                )));
            };
            if serving.command_id != receipt.command_id
                || serving.host_actor_id != receipt.actor_id
                || serving.total_shares != receipt.shares
                || serving.served_tick != receipt.served_tick
            {
                return Err(DiningError::CrossLoadConflict(format!(
                    "dual-index mismatch between command '{}' and serving '{}'",
                    cmd_key, receipt.serving_id
                )));
            }
        }

        for (srv_key, serving) in &snapshot.serving_index {
            if srv_key != &serving.serving_id {
                return Err(DiningError::CrossLoadConflict(format!(
                    "serving_index key '{}' does not match record.serving_id '{}'",
                    srv_key, serving.serving_id
                )));
            }
            if !snapshot.command_index.contains_key(&serving.command_id) {
                return Err(DiningError::CrossLoadConflict(format!(
                    "serving '{}' references missing command '{}'",
                    srv_key, serving.command_id
                )));
            }
            for (&share_idx, consumption) in &serving.consumed_shares {
                if share_idx >= serving.total_shares
                    || consumption.share_index != share_idx
                    || consumption.serving_id != serving.serving_id
                {
                    return Err(DiningError::CrossLoadConflict(format!(
                        "corrupt share consumption {} on serving '{}'",
                        share_idx, srv_key
                    )));
                }
            }
        }

        Ok(Self {
            tx_rev: snapshot.tx_rev,
            command_index: snapshot.command_index,
            serving_index: snapshot.serving_index,
        })
    }

    /// Merges an incoming reloaded store into `self` atomically.
    ///
    /// Rejects any cross-load conflict (divergent command-to-serving mapping,
    /// divergent serving metadata, or divergent share consumer) without mutating `self`.
    pub fn merge_cross_load(&mut self, incoming: &DiningSessionStore) -> Result<(), DiningError> {
        let mut staged_commands = self.command_index.clone();
        let mut staged_servings = self.serving_index.clone();

        for (cmd_id, inc_receipt) in &incoming.command_index {
            if let Some(cur) = staged_commands.get(cmd_id) {
                if cur != inc_receipt {
                    return Err(DiningError::CrossLoadConflict(format!(
                        "cross-load command '{}' differs between stores",
                        cmd_id
                    )));
                }
            } else {
                staged_commands.insert(cmd_id.clone(), inc_receipt.clone());
            }
        }

        for (srv_id, inc_serving) in &incoming.serving_index {
            if let Some(cur) = staged_servings.get_mut(srv_id) {
                if cur.command_id != inc_serving.command_id
                    || cur.host_actor_id != inc_serving.host_actor_id
                    || cur.total_shares != inc_serving.total_shares
                    || cur.served_tick != inc_serving.served_tick
                {
                    return Err(DiningError::CrossLoadConflict(format!(
                        "cross-load serving '{}' metadata differs between stores",
                        srv_id
                    )));
                }
                for (&share_idx, inc_cons) in &inc_serving.consumed_shares {
                    if let Some(cur_cons) = cur.consumed_shares.get(&share_idx) {
                        if cur_cons != inc_cons {
                            return Err(DiningError::CrossLoadConflict(format!(
                                "cross-load share {} on serving '{}' has conflicting consumption",
                                share_idx, srv_id
                            )));
                        }
                    } else {
                        cur.consumed_shares.insert(share_idx, inc_cons.clone());
                    }
                }
            } else {
                staged_servings.insert(srv_id.clone(), inc_serving.clone());
            }
        }

        self.command_index = staged_commands;
        self.serving_index = staged_servings;
        self.tx_rev = self.tx_rev.max(incoming.tx_rev).saturating_add(1);
        Ok(())
    }
}
