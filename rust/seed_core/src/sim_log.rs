//! Deterministic simulation event log (`SimLog`) with chained integrity hashes,
//! audience-scoped lane projection, event-time canonical ordering, and replay
//! divergence verification (Blueprint §3.4, Seat 317A).

use crate::event_bus::Audience;
use crc32fast::Hasher as Crc32Hasher;
use serde::{Deserialize, Serialize};
use thiserror::Error;

/// Canonical genesis hash for an empty simulation log.
pub const SIM_LOG_GENESIS_HASH: &str = "simlog_v1_000000000000000000000000";

/// Structured errors returned by simulation log append, chain verification, and replay checks.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize, Error)]
pub enum SimLogError {
    #[error("required log field cannot be empty: {0}")]
    EmptyField(&'static str),
    #[error("non-monotonic sequence: expected {expected}, got {actual}")]
    NonMonotonicSeq { expected: u64, actual: u64 },
    #[error("non-monotonic tick: last was {last_tick}, got {got_tick}")]
    NonMonotonicTick { last_tick: u64, got_tick: u64 },
    #[error("chained hash mismatch at seq {seq}: expected '{expected}', got '{actual}'")]
    ChainHashMismatch {
        seq: u64,
        expected: String,
        actual: String,
    },
    #[error(
        "replay length mismatch: expected {expected_len} events, replayed {actual_len} events"
    )]
    MissingEvent {
        expected_len: usize,
        actual_len: usize,
    },
    #[error(
        "replay diverged at seq {seq}: expected hash '{expected_hash}', got '{actual_hash}'"
    )]
    ReplayDivergence {
        seq: u64,
        expected_hash: String,
        actual_hash: String,
    },
}

/// Single chained simulation log entry.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct SimLogEntry {
    pub seq: u64,
    pub tick: u64,
    pub priority: u32,
    pub domain: String,
    pub entity_id: String,
    pub kind: String,
    pub audience: Audience,
    pub payload_json: String,
    pub prev_hash: String,
    pub entry_hash: String,
}

impl SimLogEntry {
    /// Deterministic event-time ordering comparator:
    /// `(tick, priority, domain, entity_id, seq)`.
    pub fn cmp_event_time(&self, other: &Self) -> std::cmp::Ordering {
        self.tick
            .cmp(&other.tick)
            .then_with(|| self.priority.cmp(&other.priority))
            .then_with(|| self.domain.cmp(&other.domain))
            .then_with(|| self.entity_id.cmp(&other.entity_id))
            .then_with(|| self.seq.cmp(&other.seq))
    }
}

/// Compute the deterministic chained hash for a single [`SimLogEntry`].
pub fn compute_entry_hash(entry: &SimLogEntry) -> String {
    let audience_tag = match &entry.audience {
        Audience::Public => "public".to_string(),
        Audience::Private(actor) => format!("private:{actor}"),
        Audience::Host => "host".to_string(),
    };
    let canonical = format!(
        "simlog:v1|{}|{}|{}|{}|{}|{}|{}|{}|{}",
        entry.seq,
        entry.tick,
        entry.priority,
        entry.domain,
        entry.entity_id,
        entry.kind,
        audience_tag,
        entry.payload_json,
        entry.prev_hash
    );
    let bytes = canonical.as_bytes();

    let mut crc = Crc32Hasher::new();
    crc.update(bytes);
    let crc32 = crc.finalize();

    let mut fnv: u64 = 0xcbf2_9ce4_8422_2325;
    for b in bytes {
        fnv ^= u64::from(*b);
        fnv = fnv.wrapping_mul(0x0000_0100_0000_01b3);
    }

    format!("simlog_v1_{crc32:08x}{fnv:016x}")
}

/// Chained deterministic simulation event log with strict audience lane projection.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct SimLog {
    entries: Vec<SimLogEntry>,
    head_hash: String,
    last_seq: u64,
    last_tick: u64,
}

impl Default for SimLog {
    fn default() -> Self {
        Self::new()
    }
}

impl SimLog {
    /// Construct a fresh empty `SimLog` anchored at [`SIM_LOG_GENESIS_HASH`].
    pub fn new() -> Self {
        Self {
            entries: Vec::new(),
            head_hash: SIM_LOG_GENESIS_HASH.to_string(),
            last_seq: 0,
            last_tick: 0,
        }
    }

    /// Append a new simulation event, advancing the monotonic sequence and hash chain.
    #[allow(clippy::too_many_arguments)]
    pub fn append(
        &mut self,
        tick: u64,
        priority: u32,
        domain: impl Into<String>,
        entity_id: impl Into<String>,
        kind: impl Into<String>,
        audience: Audience,
        payload_json: impl Into<String>,
    ) -> Result<SimLogEntry, SimLogError> {
        let domain = domain.into();
        let entity_id = entity_id.into();
        let kind = kind.into();
        let payload_json = payload_json.into();

        if domain.trim().is_empty() {
            return Err(SimLogError::EmptyField("domain"));
        }
        if kind.trim().is_empty() {
            return Err(SimLogError::EmptyField("kind"));
        }
        if !self.entries.is_empty() && tick < self.last_tick {
            return Err(SimLogError::NonMonotonicTick {
                last_tick: self.last_tick,
                got_tick: tick,
            });
        }

        let seq = self.last_seq.saturating_add(1);
        let mut entry = SimLogEntry {
            seq,
            tick,
            priority,
            domain,
            entity_id,
            kind,
            audience,
            payload_json,
            prev_hash: self.head_hash.clone(),
            entry_hash: String::new(),
        };
        entry.entry_hash = compute_entry_hash(&entry);

        self.head_hash = entry.entry_hash.clone();
        self.last_seq = seq;
        self.last_tick = tick;
        self.entries.push(entry.clone());
        Ok(entry)
    }

    /// Re-verify the entire hash chain from genesis, catching any tampered payload,
    /// broken link, deleted entry, or non-monotonic sequence.
    pub fn verify_chain(&self) -> Result<String, SimLogError> {
        let mut expected_prev = SIM_LOG_GENESIS_HASH.to_string();
        let mut expected_seq = 1u64;
        let mut prev_tick = 0u64;

        for (idx, entry) in self.entries.iter().enumerate() {
            if entry.seq != expected_seq {
                return Err(SimLogError::NonMonotonicSeq {
                    expected: expected_seq,
                    actual: entry.seq,
                });
            }
            if idx > 0 && entry.tick < prev_tick {
                return Err(SimLogError::NonMonotonicTick {
                    last_tick: prev_tick,
                    got_tick: entry.tick,
                });
            }
            if entry.prev_hash != expected_prev {
                return Err(SimLogError::ChainHashMismatch {
                    seq: entry.seq,
                    expected: expected_prev,
                    actual: entry.prev_hash.clone(),
                });
            }
            let recomputed = compute_entry_hash(entry);
            if entry.entry_hash != recomputed {
                return Err(SimLogError::ChainHashMismatch {
                    seq: entry.seq,
                    expected: recomputed,
                    actual: entry.entry_hash.clone(),
                });
            }
            expected_prev = entry.entry_hash.clone();
            expected_seq = expected_seq.saturating_add(1);
            prev_tick = entry.tick;
        }

        if self.head_hash != expected_prev {
            return Err(SimLogError::ChainHashMismatch {
                seq: self.last_seq,
                expected: expected_prev,
                actual: self.head_hash.clone(),
            });
        }
        Ok(expected_prev)
    }

    /// Project log entries for a viewer: `Public` entries plus entries addressed
    /// strictly to `audience` (zero cross-actor private leakage, no Host leakage).
    pub fn entries_for_audience(&self, audience: &Audience) -> Vec<&SimLogEntry> {
        self.entries
            .iter()
            .filter(|entry| {
                entry.audience == Audience::Public || entry.audience.matches_strict(audience)
            })
            .collect()
    }

    /// Return a cloned list of entries sorted strictly by event time
    /// `(tick, priority, domain, entity_id, seq)`.
    pub fn entries_in_canonical_order(&self) -> Vec<SimLogEntry> {
        let mut sorted = self.entries.clone();
        sorted.sort_by(SimLogEntry::cmp_event_time);
        sorted
    }

    /// Read-only slice of all entries in append order.
    pub fn entries(&self) -> &[SimLogEntry] {
        &self.entries
    }

    /// Return up to the last `limit` recorded entries in chronological order.
    pub fn recent(&self, limit: usize) -> Vec<SimLogEntry> {
        let start = self.entries.len().saturating_sub(limit);
        self.entries[start..].to_vec()
    }

    /// Return all recorded entries matching `tick` in canonical order.
    pub fn entries_for_tick(&self, tick: u64) -> Vec<SimLogEntry> {
        let mut matched: Vec<SimLogEntry> = self
            .entries
            .iter()
            .filter(|e| e.tick == tick)
            .cloned()
            .collect();
        matched.sort_by(SimLogEntry::cmp_event_time);
        matched
    }

    /// Current chain head hash.
    pub fn head_hash(&self) -> &str {
        &self.head_hash
    }

    /// Number of recorded log entries.
    pub fn len(&self) -> usize {
        self.entries.len()
    }

    /// Returns `true` when zero entries have been recorded.
    pub fn is_empty(&self) -> bool {
        self.entries.is_empty()
    }

    /// Mutable access to entries strictly for negative tamper testing in callers.
    pub fn entries_mut(&mut self) -> &mut Vec<SimLogEntry> {
        &mut self.entries
    }
}

/// Verify that `replayed` reproduces `expected` bit-identically with zero missing
/// or diverging events, returning the verified head hash.
pub fn verify_replay(expected: &SimLog, replayed: &SimLog) -> Result<String, SimLogError> {
    let expected_head = expected.verify_chain()?;

    // Compare against the authoritative log first so a truncated replay reports the
    // missing events rather than its own (necessarily stale) chain head.
    let min_len = expected.len().min(replayed.len());
    for i in 0..min_len {
        let exp = &expected.entries()[i];
        let act = &replayed.entries()[i];
        if exp.entry_hash != act.entry_hash {
            return Err(SimLogError::ReplayDivergence {
                seq: exp.seq,
                expected_hash: exp.entry_hash.clone(),
                actual_hash: act.entry_hash.clone(),
            });
        }
    }

    if expected.len() != replayed.len() {
        return Err(SimLogError::MissingEvent {
            expected_len: expected.len(),
            actual_len: replayed.len(),
        });
    }

    let _ = replayed.verify_chain()?;
    Ok(expected_head)
}
