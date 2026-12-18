//! Fixed-capacity causal trace ring buffer for deterministic decision auditing
//! and JSON export.

use serde::{Deserialize, Serialize};
use std::collections::{BTreeMap, VecDeque};
use thiserror::Error;

/// Default maximum number of causal entries retained in the ring buffer.
pub const DEFAULT_CAUSAL_TRACE_CAPACITY: usize = 1024;

/// Errors returned by causal trace serialization.
#[derive(Debug, Clone, PartialEq, Eq, Error)]
pub enum CausalTraceError {
    #[error("failed to serialize causal trace to json: {0}")]
    Serialization(String),
}

/// Single deterministic decision or interaction record in a causal chain.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct CausalEntry {
    pub seq: u64,
    pub tick: u64,
    pub actor_id: String,
    pub system: String,
    pub intent: String,
    pub score_breakdown: BTreeMap<String, f32>,
    pub reason_tags: Vec<String>,
    pub outcome: String,
}

/// Fixed-capacity ring buffer storing the most recent `CausalEntry` records.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct CausalTrace {
    capacity: usize,
    next_seq: u64,
    buffer: VecDeque<CausalEntry>,
}

impl Default for CausalTrace {
    fn default() -> Self {
        Self::new(DEFAULT_CAUSAL_TRACE_CAPACITY)
    }
}

impl CausalTrace {
    /// Creates a ring buffer with the requested capacity (minimum 1).
    pub fn new(capacity: usize) -> Self {
        let cap = capacity.max(1);
        Self {
            capacity: cap,
            next_seq: 1,
            buffer: VecDeque::with_capacity(cap),
        }
    }

    /// Appends a new causal entry, evicting the oldest entry if at capacity.
    /// Returns a copy of the recorded entry with its assigned monotonic `seq`.
    #[allow(clippy::too_many_arguments)]
    pub fn record(
        &mut self,
        tick: u64,
        actor_id: impl Into<String>,
        system: impl Into<String>,
        intent: impl Into<String>,
        score_breakdown: BTreeMap<String, f32>,
        reason_tags: Vec<String>,
        outcome: impl Into<String>,
    ) -> CausalEntry {
        let seq = self.next_seq;
        self.next_seq = self.next_seq.saturating_add(1);
        let entry = CausalEntry {
            seq,
            tick,
            actor_id: actor_id.into(),
            system: system.into(),
            intent: intent.into(),
            score_breakdown,
            reason_tags,
            outcome: outcome.into(),
        };
        if self.buffer.len() >= self.capacity {
            self.buffer.pop_front();
        }
        self.buffer.push_back(entry.clone());
        entry
    }

    /// Returns a snapshot vector of all currently retained entries in oldest-to-newest order.
    pub fn entries(&self) -> Vec<CausalEntry> {
        self.buffer.iter().cloned().collect()
    }

    /// Serializes all retained entries to a deterministic JSON array string.
    pub fn to_json_string(&self) -> Result<String, CausalTraceError> {
        serde_json::to_string(&self.buffer)
            .map_err(|err| CausalTraceError::Serialization(err.to_string()))
    }

    /// Clears all buffered entries and resets sequence numbering to 1.
    pub fn clear(&mut self) {
        self.buffer.clear();
        self.next_seq = 1;
    }

    /// Returns the fixed maximum number of entries retained.
    pub fn capacity(&self) -> usize {
        self.capacity
    }

    /// Returns the number of entries currently in the buffer.
    pub fn len(&self) -> usize {
        self.buffer.len()
    }

    /// Returns true if no entries are currently buffered.
    pub fn is_empty(&self) -> bool {
        self.buffer.is_empty()
    }
}
