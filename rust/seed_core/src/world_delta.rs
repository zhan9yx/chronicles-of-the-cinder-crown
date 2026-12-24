//! Cross-region delta operation store with privacy/authority hard gates,
//! deterministic continuity anchors, strict LIFO savepoint rollback,
//! canonical chained `WorldDelta` ledger, and audience-isolated `Projection`.

use crate::event_bus::{Audience, WorldEvent};
use crate::kernel::{Reject, RejectCode};
use crate::world_assets::{SlotBindingRecord, SlotBindings};
use crc32fast::Hasher as Crc32Hasher;
use serde::{Deserialize, Serialize};
use serde_json::Value;
use std::collections::{BTreeMap, BTreeSet};
use thiserror::Error;

/// Canonical genesis hash for the first `WorldDelta` in a chained log.
pub const GENESIS_DELTA_HASH: &str = "wdelta_v1_00000000000000000000000000000000";

/// Canonical forbidden credential field identifiers (lowercased, stripped of `_` and `-`).
const FORBIDDEN_CREDENTIAL_KEYS: [&str; 8] = [
    "passportid",
    "secrettoken",
    "privatekey",
    "accesstoken",
    "refreshtoken",
    "apikey",
    "password",
    "credential",
];

/// Forbidden credential substrings scanned in string values and identifiers.
const FORBIDDEN_CREDENTIAL_SUBSTRINGS: [&str; 6] = [
    "passportid",
    "passport_id",
    "secrettoken",
    "secret_token",
    "privatekey",
    "private_key",
];

/// Errors produced by cross-region delta validation, continuity checks, and savepoints.
#[derive(Debug, Clone, PartialEq, Eq, Error)]
pub enum DeltaError {
    #[error("invalid delta field: {0}")]
    InvalidField(String),
    #[error("cross-world identity mismatch: expected '{expected_world_id}', got '{port_world_id}'")]
    CrossWorldIdentity {
        expected_world_id: String,
        port_world_id: String,
    },
    #[error("guest authority mutation rejected for op '{op_id}' (role '{actor_role}')")]
    GuestAuthorityRejected { op_id: String, actor_role: String },
    #[error("private credential leak rejected at '{field_path}' (matched '{matched_token}')")]
    PrivateCredentialLeak {
        field_path: String,
        matched_token: String,
    },
    #[error("duplicate op_id '{0}'")]
    DuplicateOpId(String),
    #[error(
        "non-monotonic sequence for region '{region_id}': got {got_seq}, last was {last_seq}"
    )]
    NonMonotonicSeq {
        region_id: String,
        got_seq: u64,
        last_seq: u64,
    },
    #[error("missing region evidence for '{region_id}'")]
    MissingRegionEvidence { region_id: String },
    #[error(
        "continuity revision mismatch for '{region_id}': expected {expected}, actual {actual}"
    )]
    RevisionMismatch {
        region_id: String,
        expected: u64,
        actual: u64,
    },
    #[error("continuity digest mismatch for '{region_id}': expected '{expected}', actual '{actual}'")]
    DigestMismatch {
        region_id: String,
        expected: String,
        actual: String,
    },
    #[error("no active savepoint available to roll back to {requested}")]
    NoActiveSavepoint { requested: usize },
    #[error(
        "strict LIFO savepoint violation: top savepoint is {expected_top}, requested {requested}"
    )]
    SavepointOrderViolation {
        expected_top: usize,
        requested: usize,
    },
}

/// Public cross-region delta operation appended to `RegionDeltaStore`.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct RegionDeltaOp {
    pub op_id: String,
    pub region_id: String,
    pub seq: u64,
    pub kind: String,
    pub entity_id: String,
    pub actor_role: String,
    pub payload: Value,
}

/// Deterministic continuity anchor for a region's delta log.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct ContinuityAnchor {
    pub region_id: String,
    pub revision: u64,
    pub digest: String,
}

/// Saved M2-10 bindings, sorted by slot key. Catalog upgrades never rewrite a pin.
#[derive(Debug, Clone, Default, PartialEq, Eq, Serialize, Deserialize)]
pub struct CatalogContinuity {
    pub catalog_generation: u32,
    pub pinned_slots: Vec<SlotBindingRecord>,
}

impl CatalogContinuity {
    pub fn from_bindings(bindings: &SlotBindings) -> Result<Self, DeltaError> {
        let mut catalog = Self {
            catalog_generation: bindings.catalog_gen(),
            pinned_slots: bindings
                .export()
                .into_iter()
                .filter(|record| record.pinned)
                .collect(),
        };
        catalog.normalize()?;
        Ok(catalog)
    }

    /// Reuse M2-10 alias resolution and reject duplicates before its merge can overwrite them.
    pub fn normalize(&mut self) -> Result<(), DeltaError> {
        self.pinned_slots = self.bindings()?.export();
        Ok(())
    }

    pub fn bindings(&self) -> Result<SlotBindings, DeltaError> {
        let mut keys = BTreeSet::new();
        for pin in &self.pinned_slots {
            if !pin.pinned
                || pin.catalog_gen > self.catalog_generation
                || !keys.insert(&pin.slot_key)
            {
                return Err(DeltaError::InvalidField(format!(
                    "pinned_slots.{}",
                    pin.slot_key
                )));
            }
        }
        let mut bindings = SlotBindings::new(self.catalog_generation);
        bindings
            .import(self.pinned_slots.clone())
            .map_err(|err| DeltaError::InvalidField(err.to_string()))?;
        Ok(bindings)
    }

    pub fn advance(&mut self, mut incoming: Self) -> Result<(), DeltaError> {
        incoming.normalize()?;
        let mut bindings = self.bindings()?;
        if incoming.catalog_generation < bindings.catalog_gen() {
            return Err(DeltaError::InvalidField("catalog_generation".into()));
        }
        for pin in &incoming.pinned_slots {
            if bindings.get(&pin.slot_key).is_some_and(|old| old != pin) {
                return Err(DeltaError::InvalidField(format!(
                    "pinned_slots.{}",
                    pin.slot_key
                )));
            }
        }
        bindings.set_catalog_gen(incoming.catalog_generation);
        bindings
            .import(incoming.pinned_slots)
            .map_err(|err| DeltaError::InvalidField(err.to_string()))?;
        *self = Self::from_bindings(&bindings)?;
        Ok(())
    }
}

/// A compact per-region index into the authoritative transaction and delta log.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct RegionCommit {
    pub revision: u64,
    pub tick: u64,
    pub world_delta_seq: u64,
    pub catalog_generation: u32,
    pub domains: BTreeSet<String>,
    #[serde(default, skip_serializing_if = "Vec::is_empty")]
    pub patch_indices: Vec<usize>,
}

/// Audience-scoped state patch recorded inside a `WorldDelta`.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct DeltaPatch {
    pub domain: String,
    pub key: String,
    pub value_json: String,
    #[serde(default)]
    pub audience: Audience,
}

/// Chained authoritative delta frame defined in Blueprint §3.1.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct WorldDelta {
    pub seq: u64,
    pub prev_hash: String,
    pub rev: u64,
    pub events: Vec<WorldEvent>,
    pub patches: Vec<DeltaPatch>,
    #[serde(default)]
    pub hash: String,
}

impl WorldDelta {
    /// Construct a new `WorldDelta` with deterministically ordered events and canonical chained hash.
    pub fn new(
        seq: u64,
        prev_hash: impl Into<String>,
        rev: u64,
        mut events: Vec<WorldEvent>,
        patches: Vec<DeltaPatch>,
    ) -> Self {
        events.sort_by(WorldEvent::cmp_deterministic);
        let prev = prev_hash.into();
        let mut delta = Self {
            seq,
            prev_hash: prev,
            rev,
            events,
            patches,
            hash: String::new(),
        };
        delta.hash = delta.compute_hash();
        delta
    }

    /// Compute the canonical chained hash for this `WorldDelta`.
    pub fn compute_hash(&self) -> String {
        compute_world_delta_hash(
            self.seq,
            &self.prev_hash,
            self.rev,
            &self.events,
            &self.patches,
        )
    }

    /// Verify that `self.hash` matches the recomputed canonical hash.
    pub fn verify_hash(&self) -> bool {
        !self.hash.is_empty() && self.hash == self.compute_hash()
    }

    /// Return a projected copy containing only events and patches belonging strictly to `who`.
    pub fn project_for(&self, who: &Audience) -> Self {
        let mut filtered_events: Vec<WorldEvent> = self
            .events
            .iter()
            .filter(|ev| who.matches_strict(&ev.audience))
            .cloned()
            .collect();
        filtered_events.sort_by(WorldEvent::cmp_deterministic);

        let filtered_patches: Vec<DeltaPatch> = self
            .patches
            .iter()
            .filter(|patch| who.matches_strict(&patch.audience))
            .cloned()
            .collect();

        Self {
            seq: self.seq,
            prev_hash: self.prev_hash.clone(),
            rev: self.rev,
            events: filtered_events,
            patches: filtered_patches,
            hash: self.hash.clone(),
        }
    }
}

/// Paginated audience-filtered projection returned by `Projection::project`.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct ProjectionPage {
    pub audience: Audience,
    pub cursor: u64,
    pub next_cursor: u64,
    pub latest_rev: u64,
    pub prev_hash: String,
    pub last_hash: String,
    pub deltas: Vec<WorldDelta>,
}

/// Type alias matching Blueprint §3.1 `Projection` signature.
pub type Page = ProjectionPage;

/// Strict audience-isolated projection contract defined in Blueprint §3.1.
pub trait Projection {
    fn project(&self, who: Audience, cursor: u64) -> Result<ProjectionPage, Reject>;
}

/// Chained authoritative `WorldDelta` ledger supporting `Projection` and chain verification.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct WorldDeltaLog {
    last_seq: u64,
    min_retained_seq: u64,
    latest_rev: u64,
    last_hash: String,
    deltas: Vec<WorldDelta>,
}

impl Default for WorldDeltaLog {
    fn default() -> Self {
        Self::new()
    }
}

impl WorldDeltaLog {
    /// Create an empty `WorldDeltaLog` anchored at `GENESIS_DELTA_HASH`.
    pub fn new() -> Self {
        Self {
            last_seq: 0,
            min_retained_seq: 0,
            latest_rev: 0,
            last_hash: GENESIS_DELTA_HASH.to_string(),
            deltas: Vec::new(),
        }
    }

    /// Append a new `WorldDelta` at `rev`, enforcing public credential hygiene and hash chaining.
    pub fn append(
        &mut self,
        rev: u64,
        events: Vec<WorldEvent>,
        patches: Vec<DeltaPatch>,
    ) -> Result<WorldDelta, Reject> {
        for (idx, ev) in events.iter().enumerate() {
            if ev.audience == Audience::Public {
                if let Err(err) = scan_string_for_credentials(
                    &ev.payload_json,
                    &format!("events[{idx}].payload_json"),
                ) {
                    return Err(Reject::new(
                        RejectCode::InvalidSchema,
                        err.to_string(),
                        self.latest_rev,
                        false,
                    ));
                }
            }
        }
        for (idx, patch) in patches.iter().enumerate() {
            if patch.audience == Audience::Public {
                if let Err(err) = scan_string_for_credentials(
                    &patch.value_json,
                    &format!("patches[{idx}].value_json"),
                ) {
                    return Err(Reject::new(
                        RejectCode::InvalidSchema,
                        err.to_string(),
                        self.latest_rev,
                        false,
                    ));
                }
            }
        }

        let seq = self.last_seq.saturating_add(1);
        let delta = WorldDelta::new(seq, self.last_hash.clone(), rev, events, patches);
        self.last_seq = seq;
        self.latest_rev = rev;
        self.last_hash = delta.hash.clone();
        self.deltas.push(delta.clone());
        Ok(delta)
    }

    /// Verify that every stored `WorldDelta` links cleanly from `GENESIS_DELTA_HASH`
    /// and matches its canonical hash.
    pub fn verify_chain(&self) -> bool {
        if self.min_retained_seq > self.last_seq {
            return false;
        }
        let mut expected_prev = GENESIS_DELTA_HASH.to_string();
        let mut expected_seq = self.min_retained_seq;
        let mut last_rev = 0;
        for (idx, delta) in self.deltas.iter().enumerate() {
            if idx == 0 && self.min_retained_seq > 0 {
                expected_prev = delta.prev_hash.clone();
            }
            let Some(next_seq) = expected_seq.checked_add(1) else {
                return false;
            };
            if delta.prev_hash != expected_prev || delta.seq != next_seq || delta.rev < last_rev {
                return false;
            }
            if !delta.verify_hash() {
                return false;
            }
            expected_prev = delta.hash.clone();
            expected_seq = next_seq;
            last_rev = delta.rev;
        }
        if let Some(last) = self.deltas.last() {
            last.hash == self.last_hash && last.seq == self.last_seq && last.rev == self.latest_rev
        } else {
            self.last_seq == self.min_retained_seq
                && (self.last_seq != 0 || self.last_hash == GENESIS_DELTA_HASH)
        }
    }

    /// Compact old deltas strictly below `new_min_seq`, forcing older cursors to resync.
    pub fn compact_below(&mut self, new_min_seq: u64) {
        if new_min_seq <= self.min_retained_seq {
            return;
        }
        self.min_retained_seq = new_min_seq.min(self.last_seq);
        self.deltas.retain(|d| d.seq > self.min_retained_seq);
    }

    pub fn last_seq(&self) -> u64 {
        self.last_seq
    }

    pub fn latest_rev(&self) -> u64 {
        self.latest_rev
    }

    pub fn last_hash(&self) -> &str {
        &self.last_hash
    }

    pub fn len(&self) -> usize {
        self.deltas.len()
    }

    pub fn is_empty(&self) -> bool {
        self.deltas.is_empty()
    }

    pub fn deltas(&self) -> &[WorldDelta] {
        &self.deltas
    }

    fn retained_delta(&self, seq: u64) -> Option<&WorldDelta> {
        let index = seq.checked_sub(self.min_retained_seq)?.checked_sub(1)?;
        self.deltas.get(usize::try_from(index).ok()?)
    }
}

impl Projection for WorldDeltaLog {
    fn project(&self, who: Audience, cursor: u64) -> Result<ProjectionPage, Reject> {
        if (self.min_retained_seq > 0 && cursor < self.min_retained_seq) || cursor > self.last_seq {
            return Err(Reject::new(
                RejectCode::ResyncRequired,
                "world_delta.cursor",
                self.latest_rev,
                false,
            ));
        }

        let mut projected = Vec::new();
        let mut prev_hash = if cursor == 0 {
            GENESIS_DELTA_HASH.to_string()
        } else {
            self.deltas
                .iter()
                .find(|d| d.seq == cursor)
                .map(|d| d.hash.clone())
                .unwrap_or_else(|| self.last_hash.clone())
        };

        for delta in &self.deltas {
            if delta.seq > cursor {
                if projected.is_empty() {
                    prev_hash = delta.prev_hash.clone();
                }
                projected.push(delta.project_for(&who));
            }
        }

        let next_cursor = projected.last().map(|d| d.seq).unwrap_or(cursor);
        let last_hash = projected
            .last()
            .map(|d| d.hash.clone())
            .unwrap_or_else(|| prev_hash.clone());

        Ok(ProjectionPage {
            audience: who,
            cursor,
            next_cursor,
            latest_rev: self.latest_rev,
            prev_hash,
            last_hash,
            deltas: projected,
        })
    }
}

fn compute_world_delta_hash(
    seq: u64,
    prev_hash: &str,
    rev: u64,
    events: &[WorldEvent],
    patches: &[DeltaPatch],
) -> String {
    let mut canonical = String::new();
    canonical.push_str("wdelta:v1|");
    canonical.push_str(&seq.to_string());
    canonical.push('|');
    canonical.push_str(prev_hash);
    canonical.push('|');
    canonical.push_str(&rev.to_string());
    canonical.push_str("|events:[");
    for (idx, ev) in events.iter().enumerate() {
        if idx > 0 {
            canonical.push(',');
        }
        canonical.push_str(&ev.seq.to_string());
        canonical.push(':');
        canonical.push_str(&ev.tick.to_string());
        canonical.push(':');
        canonical.push_str(&ev.priority.to_string());
        canonical.push(':');
        canonical.push_str(&ev.domain);
        canonical.push(':');
        canonical.push_str(&ev.kind);
        canonical.push(':');
        canonical.push_str(&ev.entity_key);
        canonical.push(':');
        write_audience_tag(&ev.audience, &mut canonical);
        canonical.push(':');
        if let Ok(parsed) = serde_json::from_str::<Value>(&ev.payload_json) {
            write_canonical_json(&parsed, &mut canonical);
        } else {
            canonical.push_str(&ev.payload_json);
        }
    }
    canonical.push_str("]|patches:[");
    for (idx, patch) in patches.iter().enumerate() {
        if idx > 0 {
            canonical.push(',');
        }
        canonical.push_str(&patch.domain);
        canonical.push(':');
        canonical.push_str(&patch.key);
        canonical.push(':');
        write_audience_tag(&patch.audience, &mut canonical);
        canonical.push(':');
        if let Ok(parsed) = serde_json::from_str::<Value>(&patch.value_json) {
            write_canonical_json(&parsed, &mut canonical);
        } else {
            canonical.push_str(&patch.value_json);
        }
    }
    canonical.push(']');

    let bytes = canonical.as_bytes();
    let mut c1 = Crc32Hasher::new();
    c1.update(bytes);
    let crc_a = c1.finalize();

    let mut c2 = Crc32Hasher::new();
    c2.update(&seq.to_le_bytes());
    c2.update(&rev.to_le_bytes());
    c2.update(bytes);
    let crc_b = c2.finalize();

    let mut fnv: u64 = 0xcbf2_9ce4_8422_2325;
    for b in bytes {
        fnv ^= u64::from(*b);
        fnv = fnv.wrapping_mul(0x0000_0100_0000_01b3);
    }

    format!("wdelta_v1_{crc_a:08x}{crc_b:08x}{fnv:016x}")
}

fn write_audience_tag(audience: &Audience, out: &mut String) {
    match audience {
        Audience::Public => out.push_str("public"),
        Audience::Private(actor) => {
            out.push_str("private:");
            out.push_str(actor);
        }
        Audience::Host => out.push_str("host"),
    }
}

/// Validates that a region port belongs to the expected world identity.
pub fn validate_region_port_world(
    expected_world_id: &str,
    port_world_id: &str,
) -> Result<(), DeltaError> {
    if expected_world_id.trim().is_empty() || port_world_id.trim().is_empty() {
        return Err(DeltaError::InvalidField(
            "world_id must be non-empty".to_string(),
        ));
    }
    if expected_world_id != port_world_id {
        return Err(DeltaError::CrossWorldIdentity {
            expected_world_id: expected_world_id.to_string(),
            port_world_id: port_world_id.to_string(),
        });
    }
    Ok(())
}

/// Hard privacy and authority gate for public cross-region delta operations.
///
/// Rejects:
/// - `guest` authority write attempts (`GUEST_AUTHORITY_REJECTED`)
/// - empty required identifiers
/// - any occurrence of private credential markers (`passportId`, `passport_id`,
///   `secretToken`, `privateKey`, etc.) in `op_id`, `entity_id`, or recursively
///   inside `payload` keys and string values.
pub fn validate_public_op(op: &RegionDeltaOp) -> Result<(), DeltaError> {
    if op.op_id.trim().is_empty() {
        return Err(DeltaError::InvalidField("op_id cannot be empty".to_string()));
    }
    if op.region_id.trim().is_empty() {
        return Err(DeltaError::InvalidField(
            "region_id cannot be empty".to_string(),
        ));
    }
    if op.kind.trim().is_empty() {
        return Err(DeltaError::InvalidField("kind cannot be empty".to_string()));
    }
    if op.entity_id.trim().is_empty() {
        return Err(DeltaError::InvalidField(
            "entity_id cannot be empty".to_string(),
        ));
    }
    if op.actor_role.trim().eq_ignore_ascii_case("guest") {
        return Err(DeltaError::GuestAuthorityRejected {
            op_id: op.op_id.clone(),
            actor_role: op.actor_role.clone(),
        });
    }

    scan_string_for_credentials(&op.op_id, "op_id")?;
    scan_string_for_credentials(&op.entity_id, "entity_id")?;
    scan_value_for_credentials(&op.payload, "payload")?;
    Ok(())
}

fn normalize_key(key: &str) -> String {
    key.chars()
        .filter(|c| *c != '_' && *c != '-' && !c.is_whitespace())
        .map(|c| c.to_ascii_lowercase())
        .collect()
}

fn scan_key_for_credentials(key: &str, path: &str) -> Result<(), DeltaError> {
    let normalized = normalize_key(key);
    for forbidden in FORBIDDEN_CREDENTIAL_KEYS {
        if normalized == forbidden || normalized.contains(forbidden) {
            return Err(DeltaError::PrivateCredentialLeak {
                field_path: path.to_string(),
                matched_token: key.to_string(),
            });
        }
    }
    Ok(())
}

fn scan_string_for_credentials(text: &str, path: &str) -> Result<(), DeltaError> {
    let lower = text.to_ascii_lowercase();
    for forbidden in FORBIDDEN_CREDENTIAL_SUBSTRINGS {
        if lower.contains(forbidden) {
            return Err(DeltaError::PrivateCredentialLeak {
                field_path: path.to_string(),
                matched_token: forbidden.to_string(),
            });
        }
    }
    Ok(())
}

fn scan_value_for_credentials(value: &Value, path: &str) -> Result<(), DeltaError> {
    match value {
        Value::Null | Value::Bool(_) | Value::Number(_) => Ok(()),
        Value::String(s) => scan_string_for_credentials(s, path),
        Value::Array(items) => {
            for (idx, item) in items.iter().enumerate() {
                let child_path = format!("{path}[{idx}]");
                scan_value_for_credentials(item, &child_path)?;
            }
            Ok(())
        }
        Value::Object(map) => {
            for (k, v) in map {
                let child_path = format!("{path}.{k}");
                scan_key_for_credentials(k, &child_path)?;
                scan_value_for_credentials(v, &child_path)?;
            }
            Ok(())
        }
    }
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
struct RegionLedger {
    ops: Vec<RegionDeltaOp>,
    anchor: ContinuityAnchor,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
struct StoreSnapshot {
    regions: BTreeMap<String, RegionLedger>,
    seen_op_ids: BTreeSet<String>,
    #[serde(default, skip_serializing_if = "BTreeMap::is_empty")]
    commits: BTreeMap<String, Vec<RegionCommit>>,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
struct SavepointRecord {
    id: usize,
    snapshot: StoreSnapshot,
}

/// Cross-region delta operation store with continuity anchors and LIFO savepoints.
#[derive(Debug, Clone, Default, PartialEq, Serialize, Deserialize)]
pub struct RegionDeltaStore {
    regions: BTreeMap<String, RegionLedger>,
    seen_op_ids: BTreeSet<String>,
    next_savepoint_id: usize,
    savepoints: Vec<SavepointRecord>,
    #[serde(default, skip_serializing_if = "BTreeMap::is_empty")]
    commits: BTreeMap<String, Vec<RegionCommit>>,
}

impl RegionDeltaStore {
    /// Creates an empty `RegionDeltaStore`.
    pub fn new() -> Self {
        Self {
            regions: BTreeMap::new(),
            seen_op_ids: BTreeSet::new(),
            next_savepoint_id: 1,
            savepoints: Vec::new(),
            commits: BTreeMap::new(),
        }
    }

    /// Apply an unordered set of independent region operations in canonical region/sequence order.
    pub fn append_ops(
        &mut self,
        mut ops: Vec<RegionDeltaOp>,
    ) -> Result<Vec<ContinuityAnchor>, DeltaError> {
        ops.sort_by(|a, b| (&a.region_id, a.seq, &a.op_id).cmp(&(&b.region_id, b.seq, &b.op_id)));
        let mut staged = self.clone();
        let mut anchors = BTreeMap::new();
        for op in ops {
            let anchor = staged.append_op(op)?;
            anchors.insert(anchor.region_id.clone(), anchor);
        }
        *self = staged;
        Ok(anchors.into_values().collect())
    }

    pub(crate) fn record_commit(&mut self, region: &str, commit: RegionCommit) {
        self.commits
            .entry(region.to_owned())
            .or_default()
            .push(commit);
    }

    /// Locate transaction deltas committed since the region's acknowledged revision.
    pub fn commits_since(&self, region: &str, revision: u64) -> &[RegionCommit] {
        let entries = self
            .commits
            .get(region)
            .map(Vec::as_slice)
            .unwrap_or_default();
        &entries[entries.partition_point(|entry| entry.revision <= revision)..]
    }

    /// Reconcile an unloaded region from the retained, audience-filtered patch stream.
    /// A compacted cursor requires the caller to install a fresh world snapshot.
    pub fn reconcile(
        &self,
        log: &WorldDeltaLog,
        region: &str,
        revision: u64,
        who: &Audience,
    ) -> Result<Vec<(RegionCommit, Vec<DeltaPatch>)>, Reject> {
        self.commits_since(region, revision)
            .iter()
            .map(|entry| {
                let delta = log.retained_delta(entry.world_delta_seq).ok_or_else(|| {
                    Reject::new(
                        RejectCode::ResyncRequired,
                        "region.checkpoint_required",
                        log.latest_rev(),
                        false,
                    )
                })?;
                let patches = entry
                    .patch_indices
                    .iter()
                    .filter_map(|index| delta.patches.get(*index))
                    .filter(|patch| &patch.audience == who || patch.audience == Audience::Public)
                    .cloned()
                    .collect();
                let mut public_entry = entry.clone();
                public_entry.patch_indices.clear();
                Ok((public_entry, patches))
            })
            .collect()
    }

    pub(crate) fn verify(&self, log: &WorldDeltaLog) -> bool {
        let mut seen = BTreeSet::new();
        for (region, ledger) in &self.regions {
            let mut digest = initial_region_digest(region);
            let mut last_seq = None;
            for (index, op) in ledger.ops.iter().enumerate() {
                if &op.region_id != region
                    || !seen.insert(op.op_id.clone())
                    || last_seq.is_some_and(|seq| seq >= op.seq)
                    || validate_public_op(op).is_err()
                {
                    return false;
                }
                last_seq = Some(op.seq);
                digest = compute_next_digest(&digest, index as u64 + 1, op);
            }
            if last_seq.is_none()
                || &ledger.anchor.region_id != region
                || ledger.anchor.revision != ledger.ops.len() as u64
                || ledger.anchor.digest != digest
            {
                return false;
            }
        }
        seen == self.seen_op_ids
            && self.commits.iter().all(|(region, entries)| {
                !region.is_empty()
                    && entries.windows(2).all(|pair| {
                        pair[0].revision < pair[1].revision
                            && pair[0].world_delta_seq < pair[1].world_delta_seq
                    })
                    && entries.iter().all(|entry| {
                        entry.world_delta_seq > 0
                            && entry.world_delta_seq <= log.last_seq()
                            && (entry.world_delta_seq <= log.min_retained_seq
                                || log
                                    .retained_delta(entry.world_delta_seq)
                                    .is_some_and(|delta| {
                                        delta.rev == entry.revision
                                            && entry
                                                .patch_indices
                                                .iter()
                                                .all(|index| *index < delta.patches.len())
                                    }))
                    })
            })
    }

    /// Validates and appends a public delta operation, returning the updated
    /// `ContinuityAnchor` for `op.region_id`.
    pub fn append_op(&mut self, op: RegionDeltaOp) -> Result<ContinuityAnchor, DeltaError> {
        validate_public_op(&op)?;

        if self.seen_op_ids.contains(&op.op_id) {
            return Err(DeltaError::DuplicateOpId(op.op_id));
        }

        let prev_digest = match self.regions.get(&op.region_id) {
            Some(ledger) => {
                if let Some(last) = ledger.ops.last() {
                    if op.seq <= last.seq {
                        return Err(DeltaError::NonMonotonicSeq {
                            region_id: op.region_id.clone(),
                            got_seq: op.seq,
                            last_seq: last.seq,
                        });
                    }
                }
                ledger.anchor.digest.clone()
            }
            None => initial_region_digest(&op.region_id),
        };

        let next_revision = self
            .regions
            .get(&op.region_id)
            .map(|l| l.anchor.revision.saturating_add(1))
            .unwrap_or(1);
        let next_digest = compute_next_digest(&prev_digest, next_revision, &op);

        let anchor = ContinuityAnchor {
            region_id: op.region_id.clone(),
            revision: next_revision,
            digest: next_digest,
        };

        self.seen_op_ids.insert(op.op_id.clone());
        let ledger = self
            .regions
            .entry(op.region_id.clone())
            .or_insert_with(|| RegionLedger {
                ops: Vec::new(),
                anchor: anchor.clone(),
            });
        ledger.ops.push(op);
        ledger.anchor = anchor.clone();

        Ok(anchor)
    }

    /// Reads the current `ContinuityAnchor` for `region_id`, if any ops exist.
    pub fn read_continuity(&self, region_id: &str) -> Option<ContinuityAnchor> {
        self.regions.get(region_id).map(|l| l.anchor.clone())
    }

    /// Verifies that `region_id` has continuity evidence matching both
    /// `expected_revision` and `expected_digest`.
    pub fn verify_continuity(
        &self,
        region_id: &str,
        expected_revision: u64,
        expected_digest: &str,
    ) -> Result<ContinuityAnchor, DeltaError> {
        let Some(anchor) = self.read_continuity(region_id) else {
            return Err(DeltaError::MissingRegionEvidence {
                region_id: region_id.to_string(),
            });
        };
        if anchor.revision != expected_revision {
            return Err(DeltaError::RevisionMismatch {
                region_id: region_id.to_string(),
                expected: expected_revision,
                actual: anchor.revision,
            });
        }
        if anchor.digest != expected_digest {
            return Err(DeltaError::DigestMismatch {
                region_id: region_id.to_string(),
                expected: expected_digest.to_string(),
                actual: anchor.digest,
            });
        }
        Ok(anchor)
    }

    /// Returns the applied delta operations for `region_id`.
    pub fn region_ops(&self, region_id: &str) -> &[RegionDeltaOp] {
        self.regions
            .get(region_id)
            .map(|l| l.ops.as_slice())
            .unwrap_or(&[])
    }

    /// Captures a lossless savepoint on the LIFO stack and returns its handle.
    pub fn create_savepoint(&mut self) -> usize {
        if self.next_savepoint_id == 0 {
            self.next_savepoint_id = 1;
        }
        let id = self.next_savepoint_id;
        self.next_savepoint_id = self.next_savepoint_id.saturating_add(1);
        let snapshot = StoreSnapshot {
            regions: self.regions.clone(),
            seen_op_ids: self.seen_op_ids.clone(),
            commits: self.commits.clone(),
        };
        self.savepoints.push(SavepointRecord { id, snapshot });
        id
    }

    /// Strictly rolls back to the top-most LIFO savepoint `sp`.
    /// Fails closed without mutating store state if no savepoint exists or if
    /// `sp` is not the top savepoint on the stack.
    pub fn rollback_to_savepoint(&mut self, sp: usize) -> Result<(), DeltaError> {
        let Some(top) = self.savepoints.last() else {
            return Err(DeltaError::NoActiveSavepoint { requested: sp });
        };
        if top.id != sp {
            return Err(DeltaError::SavepointOrderViolation {
                expected_top: top.id,
                requested: sp,
            });
        }
        let Some(record) = self.savepoints.pop() else {
            return Err(DeltaError::NoActiveSavepoint { requested: sp });
        };
        self.regions = record.snapshot.regions;
        self.seen_op_ids = record.snapshot.seen_op_ids;
        self.commits = record.snapshot.commits;
        Ok(())
    }

    /// Commits (discards) the top-most LIFO savepoint without rolling back.
    pub fn commit_savepoint(&mut self, sp: usize) -> Result<(), DeltaError> {
        let Some(top) = self.savepoints.last() else {
            return Err(DeltaError::NoActiveSavepoint { requested: sp });
        };
        if top.id != sp {
            return Err(DeltaError::SavepointOrderViolation {
                expected_top: top.id,
                requested: sp,
            });
        }
        self.savepoints.pop();
        Ok(())
    }

    /// Returns the number of currently active savepoints.
    pub fn active_savepoint_count(&self) -> usize {
        self.savepoints.len()
    }
}

fn initial_region_digest(region_id: &str) -> String {
    let mut c1 = Crc32Hasher::new();
    c1.update(b"seed_core:region_init:v1:");
    c1.update(region_id.as_bytes());
    let h1 = c1.finalize();

    let mut fnv: u64 = 0xcbf2_9ce4_8422_2325;
    for b in b"seed_core:region_init:v1:"
        .iter()
        .chain(region_id.as_bytes().iter())
    {
        fnv ^= u64::from(*b);
        fnv = fnv.wrapping_mul(0x0000_0100_0000_01b3);
    }
    format!("rhash_v1_{h1:08x}{fnv:016x}")
}

fn compute_next_digest(prev_digest: &str, revision: u64, op: &RegionDeltaOp) -> String {
    let mut canonical = String::new();
    canonical.push_str(prev_digest);
    canonical.push('|');
    canonical.push_str(&revision.to_string());
    canonical.push('|');
    canonical.push_str(&op.op_id);
    canonical.push('|');
    canonical.push_str(&op.region_id);
    canonical.push('|');
    canonical.push_str(&op.seq.to_string());
    canonical.push('|');
    canonical.push_str(&op.kind);
    canonical.push('|');
    canonical.push_str(&op.entity_id);
    canonical.push('|');
    canonical.push_str(&op.actor_role);
    canonical.push('|');
    write_canonical_json(&op.payload, &mut canonical);

    let bytes = canonical.as_bytes();
    let mut c1 = Crc32Hasher::new();
    c1.update(bytes);
    let crc_a = c1.finalize();

    let mut c2 = Crc32Hasher::new();
    c2.update(b"rev:");
    c2.update(&revision.to_le_bytes());
    c2.update(bytes);
    let crc_b = c2.finalize();

    let mut fnv: u64 = 0xcbf2_9ce4_8422_2325;
    for b in bytes {
        fnv ^= u64::from(*b);
        fnv = fnv.wrapping_mul(0x0000_0100_0000_01b3);
    }

    format!("rhash_v1_{crc_a:08x}{crc_b:08x}{fnv:016x}")
}

fn write_canonical_json(value: &Value, out: &mut String) {
    match value {
        Value::Null => out.push_str("null"),
        Value::Bool(b) => out.push_str(if *b { "true" } else { "false" }),
        Value::Number(n) => out.push_str(&n.to_string()),
        Value::String(s) => {
            if let Ok(encoded) = serde_json::to_string(s) {
                out.push_str(&encoded);
            } else {
                out.push('"');
                out.push_str(s);
                out.push('"');
            }
        }
        Value::Array(items) => {
            out.push('[');
            for (idx, item) in items.iter().enumerate() {
                if idx > 0 {
                    out.push(',');
                }
                write_canonical_json(item, out);
            }
            out.push(']');
        }
        Value::Object(map) => {
            out.push('{');
            let mut keys: Vec<&String> = map.keys().collect();
            keys.sort();
            for (idx, k) in keys.iter().enumerate() {
                if idx > 0 {
                    out.push(',');
                }
                if let Ok(encoded_k) = serde_json::to_string(*k) {
                    out.push_str(&encoded_k);
                } else {
                    out.push('"');
                    out.push_str(k);
                    out.push('"');
                }
                out.push(':');
                if let Some(v) = map.get(*k) {
                    write_canonical_json(v, out);
                }
            }
            out.push('}');
        }
    }
}
