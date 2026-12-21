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

    /// Returns up to the most recent `limit` entries in chronological order.
    pub fn recent(&self, limit: usize) -> Vec<CausalEntry> {
        let len = self.buffer.len();
        let skip = len.saturating_sub(limit);
        self.buffer.iter().skip(skip).cloned().collect()
    }

    /// Returns all retained entries recorded at `tick` in chronological order.
    pub fn entries_for_tick(&self, tick: u64) -> Vec<CausalEntry> {
        self.buffer
            .iter()
            .filter(|e| e.tick == tick)
            .cloned()
            .collect()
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

// ============================================================================
// Wave 304B: Zero-Side-Effect Causal Trace Recorder for Ecology AI Planning
// ============================================================================

/// Candidate evaluation snapshot recorded for causal debugging without affecting planning.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct CausalTraceCandidate {
    pub candidate_id: String,
    pub activity_id: String,
    pub target_id: String,
    pub quantized_score: i64,
    pub rejected_reason: Option<String>,
}

/// Deterministic causal audit record emitted by [`CausalTraceRecorder`].
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct CausalTraceRecord {
    pub seq: u64,
    pub tick: u64,
    pub actor_id: String,
    pub chosen_activity_id: String,
    pub chosen_target: String,
    pub quantized_score: i64,
    pub reason: String,
    pub evidence_ids: Vec<String>,
    pub interrupted_job: Option<String>,
    pub candidates: Vec<CausalTraceCandidate>,
}

/// Write-only optional tracing sink for M3 Wave 304 ecology planning.
///
/// **Hard Invariant**: Passing `None` vs `Some(&mut CausalTraceRecorder)` to
/// `ecology_ai::plan(...)` MUST produce 100% bit-identical `PlannedIntent` and
/// simulation state. The planner only appends to this sink after finalizing its
/// decision and never reads back from it.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct CausalTraceRecorder {
    capacity: usize,
    next_seq: u64,
    records: VecDeque<CausalTraceRecord>,
}

impl Default for CausalTraceRecorder {
    fn default() -> Self {
        Self::new(DEFAULT_CAUSAL_TRACE_CAPACITY)
    }
}

impl CausalTraceRecorder {
    /// Creates a recorder with fixed ring capacity (minimum 1).
    pub fn new(capacity: usize) -> Self {
        let cap = capacity.max(1);
        Self {
            capacity: cap,
            next_seq: 1,
            records: VecDeque::with_capacity(cap),
        }
    }

    /// Records a finalized planning decision without feeding anything back into the planner.
    #[allow(clippy::too_many_arguments)]
    pub fn record_plan(
        &mut self,
        tick: u64,
        actor_id: impl Into<String>,
        chosen_activity_id: impl Into<String>,
        chosen_target: impl Into<String>,
        quantized_score: i64,
        reason: impl Into<String>,
        evidence_ids: Vec<String>,
        interrupted_job: Option<String>,
        candidates: Vec<CausalTraceCandidate>,
    ) -> CausalTraceRecord {
        let seq = self.next_seq;
        self.next_seq = self.next_seq.saturating_add(1);
        let record = CausalTraceRecord {
            seq,
            tick,
            actor_id: actor_id.into(),
            chosen_activity_id: chosen_activity_id.into(),
            chosen_target: chosen_target.into(),
            quantized_score,
            reason: reason.into(),
            evidence_ids,
            interrupted_job,
            candidates,
        };
        if self.records.len() >= self.capacity {
            self.records.pop_front();
        }
        self.records.push_back(record.clone());
        record
    }

    /// Returns all retained records in oldest-to-newest order.
    pub fn records(&self) -> Vec<CausalTraceRecord> {
        self.records.iter().cloned().collect()
    }

    /// Returns the most recently recorded entry, if any.
    pub fn last(&self) -> Option<&CausalTraceRecord> {
        self.records.back()
    }

    /// Serializes retained records to a deterministic JSON array string.
    pub fn to_json_string(&self) -> Result<String, CausalTraceError> {
        serde_json::to_string(&self.records)
            .map_err(|err| CausalTraceError::Serialization(err.to_string()))
    }

    /// Clears all buffered records and resets sequence numbering to 1.
    pub fn clear(&mut self) {
        self.records.clear();
        self.next_seq = 1;
    }

    /// Returns the fixed maximum number of records retained.
    pub fn capacity(&self) -> usize {
        self.capacity
    }

    /// Returns the number of records currently buffered.
    pub fn len(&self) -> usize {
        self.records.len()
    }

    /// Returns `true` if no records are currently buffered.
    pub fn is_empty(&self) -> bool {
        self.records.is_empty()
    }
}

/// Unified causal explanation record returned by `SeedSession::explain()` and
/// `SeedRuntimeNode::explain_last_ticks()`, linking events, rule provenance,
/// arbitration outcomes, and chained `SimLog` integrity hashes.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct ExplainRecord {
    pub tick: u64,
    pub seq: u64,
    pub source: String,
    pub domain: String,
    pub actor_id: String,
    pub kind: String,
    pub outcome: String,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub rule_id: Option<String>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub bundle_digest: Option<String>,
    #[serde(default)]
    pub reason_tags: Vec<String>,
    pub detail_json: String,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub entry_hash: Option<String>,
}
