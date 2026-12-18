//! Single-player atomic cross-region transfer with paired outbox/inbox sequence
//! numbering, strict single ownership (zero duplication, zero loss), power-loss
//! recovery (pre-commit rollback / post-commit completion), and event-time
//! day-boundary consequence ordering (Blueprint §3.4, Seat 317A).

use serde::{Deserialize, Serialize};
use std::collections::{BTreeMap, BTreeSet};
use thiserror::Error;

/// Structured error taxonomy for atomic cross-region transfers.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize, Error)]
pub enum TransferError {
    #[error("identifier cannot be empty: {0}")]
    EmptyIdentifier(&'static str),
    #[error("source and destination region must differ: '{0}'")]
    SameRegion(String),
    #[error("unknown region '{0}'")]
    UnknownRegion(String),
    #[error("entity '{entity_id}' not found in region '{region_id}'")]
    UnknownEntity { entity_id: String, region_id: String },
    #[error("duplicate ownership detected for entity '{entity_id}'")]
    DuplicateOwnership { entity_id: String },
    #[error("duplicate item ownership detected for item '{item_id}'")]
    DuplicateItemOwnership { item_id: String },
    #[error("entity '{entity_id}' already has an in-flight transfer")]
    AlreadyInFlight { entity_id: String },
    #[error(
        "channel ({from_region} -> {to_region}) sequence mismatch: expected {expected_seq}, got {got_seq}"
    )]
    SequenceMismatch {
        from_region: String,
        to_region: String,
        expected_seq: u64,
        got_seq: u64,
    },
    #[error("transfer '{transfer_id}' was already committed")]
    DuplicateEnvelope { transfer_id: String },
    #[error("unknown transfer '{0}'")]
    UnknownTransfer(String),
    #[error("transfer '{transfer_id}' in invalid phase: expected {expected}, actual {actual}")]
    InvalidPhase {
        transfer_id: String,
        expected: &'static str,
        actual: &'static str,
    },
}

/// Indivisible item stack owned by a migrating entity.
#[derive(Debug, Clone, PartialEq, Eq, PartialOrd, Ord, Serialize, Deserialize)]
pub struct TransferItem {
    pub item_id: String,
    pub qty: u64,
    pub weight_g: u64,
}

/// Migrating entity payload preserving global identity, origin, inventory, leases,
/// and optional delayed spell/action trigger tick across region boundaries.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct TransferEntity {
    pub entity_id: String,
    pub origin_region: String,
    pub current_region: String,
    pub items: Vec<TransferItem>,
    pub active_leases: Vec<String>,
    pub delayed_cast_tick: Option<u64>,
}

/// Lifecycle phase of a cross-region transfer envelope.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub enum TransferPhase {
    /// Staged in source outbox prior to commit; pre-commit power loss rolls back to source.
    StagedOutbox,
    /// Dispatched out of source into destination inbox; post-commit power loss completes deterministically.
    InTransit,
    /// Atomically materialized in destination region and acknowledged.
    Committed,
    /// Rolled back cleanly to source region before commit.
    Aborted,
}

impl TransferPhase {
    pub fn as_str(self) -> &'static str {
        match self {
            Self::StagedOutbox => "StagedOutbox",
            Self::InTransit => "InTransit",
            Self::Committed => "Committed",
            Self::Aborted => "Aborted",
        }
    }
}

/// Paired outbox/inbox envelope carrying a single entity across a region boundary.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct TransferEnvelope {
    pub transfer_id: String,
    pub from_region: String,
    pub to_region: String,
    pub seq: u64,
    pub event_tick: u64,
    pub entity: TransferEntity,
    pub phase: TransferPhase,
}

/// Day-boundary consequence record ordered strictly by `event_tick` (not frame arrival order).
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct DayBoundaryConsequence {
    pub event_tick: u64,
    pub day_index: u64,
    pub region_id: String,
    pub entity_id: String,
    pub kind: String,
    pub seq: u64,
}

/// Audit totals proving global single ownership and exact item conservation.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct OwnershipAudit {
    pub total_entities: usize,
    pub total_items: usize,
    pub total_item_qty: u64,
    pub total_weight_g: u64,
    pub in_flight_count: usize,
}

/// Result of deterministic power-loss recovery.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct RecoverySummary {
    pub rolled_back_pre_commit: usize,
    pub completed_post_commit: usize,
}

/// Authoritative single-player cross-region transfer ledger with paired `(from, to, seq)`
/// outbox/inbox channels and zero-duplication single ownership.
#[derive(Debug, Clone, PartialEq, Eq, Default, Serialize, Deserialize)]
pub struct RegionTransferLedger {
    regions: BTreeMap<String, BTreeMap<String, TransferEntity>>,
    outbox: BTreeMap<String, TransferEnvelope>,
    inbox: BTreeMap<String, TransferEnvelope>,
    channel_outbox_seq: BTreeMap<(String, String), u64>,
    channel_inbox_seq: BTreeMap<(String, String), u64>,
    committed_ids: BTreeSet<String>,
    day_consequences: Vec<DayBoundaryConsequence>,
}

impl RegionTransferLedger {
    /// Create an empty transfer ledger.
    pub fn new() -> Self {
        Self::default()
    }

    /// Register a region slot in the transfer ledger.
    pub fn register_region(&mut self, region_id: impl Into<String>) -> Result<(), TransferError> {
        let id = region_id.into();
        if id.trim().is_empty() {
            return Err(TransferError::EmptyIdentifier("region_id"));
        }
        self.regions.entry(id).or_default();
        Ok(())
    }

    /// Place an entity into `region_id`, enforcing global single ownership across all regions
    /// and in-flight envelopes.
    pub fn place_entity(
        &mut self,
        region_id: &str,
        mut entity: TransferEntity,
    ) -> Result<(), TransferError> {
        if entity.entity_id.trim().is_empty() {
            return Err(TransferError::EmptyIdentifier("entity_id"));
        }
        if !self.regions.contains_key(region_id) {
            return Err(TransferError::UnknownRegion(region_id.to_string()));
        }
        if self.entity_exists_anywhere(&entity.entity_id) {
            return Err(TransferError::DuplicateOwnership {
                entity_id: entity.entity_id,
            });
        }
        entity.current_region = region_id.to_string();
        if let Some(map) = self.regions.get_mut(region_id) {
            map.insert(entity.entity_id.clone(), entity);
        }
        Ok(())
    }

    /// Locate which region currently owns `entity_id` (if not currently in transit).
    pub fn locate_entity(&self, entity_id: &str) -> Option<&str> {
        for (region_id, entities) in &self.regions {
            if entities.contains_key(entity_id) {
                return Some(region_id.as_str());
            }
        }
        None
    }

    /// Read an entity inside `region_id`.
    pub fn get_entity(&self, region_id: &str, entity_id: &str) -> Option<&TransferEntity> {
        self.regions.get(region_id).and_then(|m| m.get(entity_id))
    }

    /// Phase 1 (pre-commit): stage an entity transfer in the source outbox with a paired
    /// monotonic sequence number. The entity remains owned by `from_region` until Phase 2
    /// so pre-commit power loss rolls back cleanly with zero loss.
    pub fn stage_outbox(
        &mut self,
        entity_id: &str,
        from_region: &str,
        to_region: &str,
        event_tick: u64,
    ) -> Result<TransferEnvelope, TransferError> {
        if entity_id.trim().is_empty() {
            return Err(TransferError::EmptyIdentifier("entity_id"));
        }
        if from_region == to_region {
            return Err(TransferError::SameRegion(from_region.to_string()));
        }
        if !self.regions.contains_key(from_region) {
            return Err(TransferError::UnknownRegion(from_region.to_string()));
        }
        if !self.regions.contains_key(to_region) {
            return Err(TransferError::UnknownRegion(to_region.to_string()));
        }
        if self.is_entity_in_flight(entity_id) {
            return Err(TransferError::AlreadyInFlight {
                entity_id: entity_id.to_string(),
            });
        }

        let Some(entity) = self
            .regions
            .get(from_region)
            .and_then(|m| m.get(entity_id))
            .cloned()
        else {
            return Err(TransferError::UnknownEntity {
                entity_id: entity_id.to_string(),
                region_id: from_region.to_string(),
            });
        };

        let chan = (from_region.to_string(), to_region.to_string());
        let next_seq = self
            .channel_outbox_seq
            .get(&chan)
            .copied()
            .unwrap_or(0)
            .saturating_add(1);
        let transfer_id = format!("xfer:{from_region}->{to_region}:{next_seq}:{entity_id}");
        if self.committed_ids.contains(&transfer_id) {
            return Err(TransferError::DuplicateEnvelope { transfer_id });
        }

        self.channel_outbox_seq.insert(chan, next_seq);

        let envelope = TransferEnvelope {
            transfer_id: transfer_id.clone(),
            from_region: from_region.to_string(),
            to_region: to_region.to_string(),
            seq: next_seq,
            event_tick,
            entity,
            phase: TransferPhase::StagedOutbox,
        };
        self.outbox.insert(transfer_id, envelope.clone());
        Ok(envelope)
    }

    /// Phase 2 (dispatch): atomically remove the entity from `from_region` and place the
    /// envelope into `to_region`'s inbox in `InTransit` state after validating the paired seq.
    pub fn dispatch_to_inbox(
        &mut self,
        transfer_id: &str,
    ) -> Result<TransferEnvelope, TransferError> {
        let Some(existing) = self.outbox.get(transfer_id) else {
            return Err(TransferError::UnknownTransfer(transfer_id.to_string()));
        };
        if existing.phase != TransferPhase::StagedOutbox {
            return Err(TransferError::InvalidPhase {
                transfer_id: transfer_id.to_string(),
                expected: TransferPhase::StagedOutbox.as_str(),
                actual: existing.phase.as_str(),
            });
        }

        let chan = (existing.from_region.clone(), existing.to_region.clone());
        // Dispatch order follows the committed watermark plus any envelopes already in transit
        // on this channel; commit order is enforced separately in `commit_inbox`.
        let in_transit_max = self
            .inbox
            .values()
            .filter(|env| env.from_region == chan.0 && env.to_region == chan.1)
            .map(|env| env.seq)
            .max()
            .unwrap_or(0);
        let expected_seq = self
            .channel_inbox_seq
            .get(&chan)
            .copied()
            .unwrap_or(0)
            .max(in_transit_max)
            .saturating_add(1);
        if existing.seq != expected_seq {
            return Err(TransferError::SequenceMismatch {
                from_region: existing.from_region.clone(),
                to_region: existing.to_region.clone(),
                expected_seq,
                got_seq: existing.seq,
            });
        }

        let Some(mut env) = self.outbox.remove(transfer_id) else {
            return Err(TransferError::UnknownTransfer(transfer_id.to_string()));
        };

        // Remove single ownership from source region before inserting into inbox.
        let removed = self
            .regions
            .get_mut(&env.from_region)
            .and_then(|m| m.remove(&env.entity.entity_id));
        if removed.is_none() {
            // Restore outbox if source disappeared unexpectedly.
            self.outbox.insert(transfer_id.to_string(), env);
            return Err(TransferError::UnknownEntity {
                entity_id: transfer_id.to_string(),
                region_id: chan.0,
            });
        }

        env.phase = TransferPhase::InTransit;
        self.inbox.insert(transfer_id.to_string(), env.clone());
        Ok(env)
    }

    /// Phase 3 (commit): atomically materialize the `InTransit` envelope into `to_region`,
    /// advance the paired inbox sequence watermark, and record day-boundary consequences
    /// indexed by `event_tick` (not current frame order).
    pub fn commit_inbox(
        &mut self,
        transfer_id: &str,
        ticks_per_day: u64,
    ) -> Result<TransferEnvelope, TransferError> {
        if self.committed_ids.contains(transfer_id) {
            return Err(TransferError::DuplicateEnvelope {
                transfer_id: transfer_id.to_string(),
            });
        }
        let Some(existing) = self.inbox.get(transfer_id) else {
            return Err(TransferError::UnknownTransfer(transfer_id.to_string()));
        };
        if existing.phase != TransferPhase::InTransit {
            return Err(TransferError::InvalidPhase {
                transfer_id: transfer_id.to_string(),
                expected: TransferPhase::InTransit.as_str(),
                actual: existing.phase.as_str(),
            });
        }

        let chan = (existing.from_region.clone(), existing.to_region.clone());
        let expected_seq = self
            .channel_inbox_seq
            .get(&chan)
            .copied()
            .unwrap_or(0)
            .saturating_add(1);
        if existing.seq != expected_seq {
            return Err(TransferError::SequenceMismatch {
                from_region: existing.from_region.clone(),
                to_region: existing.to_region.clone(),
                expected_seq,
                got_seq: existing.seq,
            });
        }

        let Some(mut env) = self.inbox.remove(transfer_id) else {
            return Err(TransferError::UnknownTransfer(transfer_id.to_string()));
        };

        env.entity.current_region = env.to_region.clone();
        env.phase = TransferPhase::Committed;

        if let Some(dest) = self.regions.get_mut(&env.to_region) {
            dest.insert(env.entity.entity_id.clone(), env.entity.clone());
        }
        self.channel_inbox_seq.insert(chan, env.seq);
        self.committed_ids.insert(transfer_id.to_string());

        let tpd = ticks_per_day.max(1);
        let day_index = env.event_tick / tpd;
        self.day_consequences.push(DayBoundaryConsequence {
            event_tick: env.event_tick,
            day_index,
            region_id: env.to_region.clone(),
            entity_id: env.entity.entity_id.clone(),
            kind: "region_transfer_settled".to_string(),
            seq: env.seq,
        });
        if let Some(cast_tick) = env.entity.delayed_cast_tick {
            self.day_consequences.push(DayBoundaryConsequence {
                event_tick: cast_tick,
                day_index: cast_tick / tpd,
                region_id: env.to_region.clone(),
                entity_id: env.entity.entity_id.clone(),
                kind: "delayed_cast_resolved".to_string(),
                seq: env.seq,
            });
        }

        Ok(env)
    }

    /// Abort a pre-commit `StagedOutbox` envelope cleanly (entity remains in source region).
    pub fn abort_staged(&mut self, transfer_id: &str) -> Result<(), TransferError> {
        let Some(env) = self.outbox.remove(transfer_id) else {
            return Err(TransferError::UnknownTransfer(transfer_id.to_string()));
        };
        if env.phase != TransferPhase::StagedOutbox {
            return Err(TransferError::InvalidPhase {
                transfer_id: transfer_id.to_string(),
                expected: TransferPhase::StagedOutbox.as_str(),
                actual: env.phase.as_str(),
            });
        }
        // Rewind channel outbox sequence if this was the latest staged envelope on the channel.
        let chan = (env.from_region, env.to_region);
        if self.channel_outbox_seq.get(&chan).copied() == Some(env.seq) {
            self.channel_outbox_seq
                .insert(chan, env.seq.saturating_sub(1));
        }
        Ok(())
    }

    /// Deterministic power-loss recovery:
    /// - Any pre-commit `StagedOutbox` envelope is rolled back cleanly (entity stays in source).
    /// - Any post-commit `InTransit` envelope in `inbox` is completed in paired sequence order.
    pub fn recover_after_power_loss(&mut self, ticks_per_day: u64) -> RecoverySummary {
        let staged_ids: Vec<String> = self.outbox.keys().cloned().collect();
        let mut rolled_back_pre_commit = 0usize;
        for id in staged_ids {
            if self.abort_staged(&id).is_ok() {
                rolled_back_pre_commit = rolled_back_pre_commit.saturating_add(1);
            }
        }

        let mut in_transit: Vec<(u64, String)> = self
            .inbox
            .iter()
            .map(|(id, env)| (env.seq, id.clone()))
            .collect();
        in_transit.sort();

        let mut completed_post_commit = 0usize;
        for (_, id) in in_transit {
            if self.commit_inbox(&id, ticks_per_day).is_ok() {
                completed_post_commit = completed_post_commit.saturating_add(1);
            }
        }

        RecoverySummary {
            rolled_back_pre_commit,
            completed_post_commit,
        }
    }

    /// Returns `true` if any transfer is staged in `outbox` or `InTransit` in `inbox`.
    pub fn has_in_flight_transfers(&self) -> bool {
        !self.outbox.is_empty() || !self.inbox.is_empty()
    }

    /// Total count of staged + in-transit transfer envelopes.
    pub fn in_flight_count(&self) -> usize {
        self.outbox.len().saturating_add(self.inbox.len())
    }

    /// Export paired channel sequence watermarks (`"from->to" => committed_inbox_seq`).
    pub fn channel_watermarks(&self) -> BTreeMap<String, u64> {
        let mut out = BTreeMap::new();
        for ((from, to), &seq) in &self.channel_inbox_seq {
            out.insert(format!("{from}->{to}"), seq);
        }
        out
    }

    /// Return all recorded day-boundary consequences sorted strictly by event time
    /// `(event_tick, day_index, seq, region_id, entity_id)` regardless of frame arrival order.
    pub fn ordered_day_consequences(&self) -> Vec<DayBoundaryConsequence> {
        let mut sorted = self.day_consequences.clone();
        sorted.sort_by(|a, b| {
            a.event_tick
                .cmp(&b.event_tick)
                .then_with(|| a.day_index.cmp(&b.day_index))
                .then_with(|| a.seq.cmp(&b.seq))
                .then_with(|| a.region_id.cmp(&b.region_id))
                .then_with(|| a.entity_id.cmp(&b.entity_id))
                .then_with(|| a.kind.cmp(&b.kind))
        });
        sorted
    }

    /// Verify strict single ownership of every entity and every item across all regions
    /// and in-transit envelopes.
    pub fn verify_single_ownership(&self) -> Result<OwnershipAudit, TransferError> {
        let mut seen_entities: BTreeSet<&str> = BTreeSet::new();
        let mut seen_items: BTreeSet<&str> = BTreeSet::new();
        let mut total_item_qty = 0u64;
        let mut total_weight_g = 0u64;

        for entities in self.regions.values() {
            for entity in entities.values() {
                if !seen_entities.insert(entity.entity_id.as_str()) {
                    return Err(TransferError::DuplicateOwnership {
                        entity_id: entity.entity_id.clone(),
                    });
                }
                for item in &entity.items {
                    if !seen_items.insert(item.item_id.as_str()) {
                        return Err(TransferError::DuplicateItemOwnership {
                            item_id: item.item_id.clone(),
                        });
                    }
                    total_item_qty = total_item_qty.saturating_add(item.qty);
                    total_weight_g = total_weight_g.saturating_add(item.weight_g);
                }
            }
        }

        // InTransit entities live exclusively in `inbox` (removed from source region).
        for env in self.inbox.values() {
            if !seen_entities.insert(env.entity.entity_id.as_str()) {
                return Err(TransferError::DuplicateOwnership {
                    entity_id: env.entity.entity_id.clone(),
                });
            }
            for item in &env.entity.items {
                if !seen_items.insert(item.item_id.as_str()) {
                    return Err(TransferError::DuplicateItemOwnership {
                        item_id: item.item_id.clone(),
                    });
                }
                total_item_qty = total_item_qty.saturating_add(item.qty);
                total_weight_g = total_weight_g.saturating_add(item.weight_g);
            }
        }

        Ok(OwnershipAudit {
            total_entities: seen_entities.len(),
            total_items: seen_items.len(),
            total_item_qty,
            total_weight_g,
            in_flight_count: self.in_flight_count(),
        })
    }

    fn entity_exists_anywhere(&self, entity_id: &str) -> bool {
        self.locate_entity(entity_id).is_some()
            || self
                .inbox
                .values()
                .any(|env| env.entity.entity_id == entity_id)
    }

    fn is_entity_in_flight(&self, entity_id: &str) -> bool {
        self.outbox
            .values()
            .any(|env| env.entity.entity_id == entity_id)
            || self
                .inbox
                .values()
                .any(|env| env.entity.entity_id == entity_id)
    }
}
