//! Unified session transaction engine, frozen cross-wave contracts
//! (`Principal`, `Command`, `Prepared`, `Receipt`, `SessionLifecycle`,
//! `Slice`, `TxCoordinator`, `EditSet`, `CompanionSeatPort`), and canonical
//! command digesting (Blueprint §3.1, §3.3 `204A`, §3.4).

use crate::kernel::{Reject, RejectCode, Scope};
use crc32fast::Hasher as Crc32Hasher;
use serde::{Deserialize, Serialize};
use serde_json::Value;
use std::collections::BTreeMap;

/// Authenticated caller identity attached to every `Command` entering `SeedSession::prepare`.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct Principal {
    pub actor_id: String,
    pub role: String,
    pub session_epoch: u64,
    pub capabilities: Vec<String>,
}

impl Principal {
    /// Construct a new `Principal`.
    pub fn new(
        actor_id: impl Into<String>,
        role: impl Into<String>,
        session_epoch: u64,
        capabilities: Vec<String>,
    ) -> Self {
        Self {
            actor_id: actor_id.into(),
            role: role.into(),
            session_epoch,
            capabilities,
        }
    }

    /// Returns `true` if the principal has the `guest` role (case-insensitive).
    pub fn is_guest(&self) -> bool {
        self.role.trim().eq_ignore_ascii_case("guest")
    }

    /// Returns `true` if the principal has the `host` role (case-insensitive).
    pub fn is_host(&self) -> bool {
        self.role.trim().eq_ignore_ascii_case("host")
    }

    /// Returns `true` if `capabilities` grants `cap` or wildcard `"*"`.
    pub fn has_capability(&self, cap: &str) -> bool {
        self.capabilities.iter().any(|c| c == "*" || c == cap)
    }
}

/// Authoritative versioned command envelope defined in Blueprint §3.1.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct Command {
    pub v: u32,
    pub scope: Scope,
    pub command_id: String,
    pub expected_rev: u64,
    pub kind: String,
    pub body: Value,
}

impl Command {
    /// Compute a canonical, key-order-independent digest over command schema,
    /// scope, kind, and body for idempotency and payload-conflict checks.
    pub fn canonical_digest(&self) -> Result<String, Reject> {
        canonical_command_digest(self)
    }

    pub(crate) fn digest_at_scope(&self, scope: &Scope) -> Result<String, Reject> {
        canonical_command_digest_at_scope(self, scope)
    }
}

/// Atomic state operation staged inside a `Prepared` transaction plan.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct TxOp {
    pub slice: String,
    pub kind: String,
    pub payload: Value,
}

/// A member of a `world_transaction`. The parent command owns authority,
/// scope, revision and the idempotency key for the entire ordered batch.
#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct TransactionCommand {
    pub kind: String,
    pub body: Value,
}

/// Run all fallible work before handing the draft to the publish step.
pub(crate) fn commit_shadow<T, R>(
    live: &mut T,
    apply: impl FnOnce(&mut T) -> Result<R, Reject>,
    publish: impl FnOnce(&mut T, &mut T),
) -> Result<R, Reject>
where
    T: Clone,
{
    let mut staged = live.clone();
    let result = apply(&mut staged)?;
    publish(live, &mut staged);
    *live = staged;
    Ok(result)
}

/// Read-only prepared transaction plan emitted by `SeedSession::prepare`.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct Prepared {
    pub scope: Scope,
    pub actor_id: String,
    pub command_id: String,
    pub digest: String,
    pub expected_rev: u64,
    pub read_set: Vec<(String, u64)>,
    pub ops: Vec<TxOp>,
    pub reservations: Vec<String>,
    pub events: Vec<String>,
}

/// Authoritative transaction receipt returned by `SeedSession::commit`.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct Receipt {
    pub id: String,
    pub epoch: u64,
    pub before_rev: u64,
    pub after_rev: u64,
    pub code: String,
    pub public_seq: u64,
    pub private_payload: Option<Value>,
}

/// Session lifecycle state machine frozen in Blueprint §3.1.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
pub enum SessionLifecycle {
    Cold,
    Checking,
    Prepared,
    Running,
    Quiescing,
    Closed,
}

impl Default for SessionLifecycle {
    fn default() -> Self {
        Self::Cold
    }
}

impl SessionLifecycle {
    /// Verify whether transitioning from `self` to `next` obeys the lifecycle state machine:
    /// `Cold -> Checking -> Prepared -> Running -> Quiescing -> Closed`,
    /// with abort paths `Checking -> Cold | Closed` and `Prepared -> Cold | Closed`.
    pub fn can_transition_to(self, next: Self) -> bool {
        matches!(
            (self, next),
            (Self::Cold, Self::Checking)
                | (Self::Checking, Self::Prepared | Self::Cold | Self::Closed)
                | (Self::Prepared, Self::Running | Self::Cold | Self::Closed)
                | (Self::Running, Self::Quiescing)
                | (Self::Quiescing, Self::Closed)
        )
    }
}

/// Reversible staged payload returned by `Slice::stage`.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct StagedSlice {
    pub slice_name: String,
    pub version: u32,
    pub raw: Vec<u8>,
}

/// Transactional state slice contract managed by `TxCoordinator`.
///
/// Any failure during `validate`/`stage` triggers `abort` in strict reverse order
/// across all previously staged slices. Any failure during `apply` triggers
/// `rollback` in strict reverse order across all previously applied slices and
/// `abort` in strict reverse order across all remaining unapplied slices.
pub trait Slice {
    /// Stable slice identifier (for example `"status"`, `"world_delta"`, `"economy"`).
    fn name(&self) -> &'static str;

    /// Monotonic schema version of this slice.
    fn version(&self) -> u32 {
        1
    }

    /// Capture live slice state into canonical bytes.
    fn capture(&self) -> Result<Vec<u8>, Reject>;

    /// Validate candidate bytes without mutating live state.
    fn validate(&self, raw: &[u8], versions: &BTreeMap<String, u32>) -> Result<(), Reject>;

    /// Stage candidate bytes into a reversible buffer without mutating live state.
    fn stage(&mut self, raw: &[u8], versions: &BTreeMap<String, u32>) -> Result<StagedSlice, Reject>;

    /// Release any staged resources before `apply` has completed.
    fn abort(&mut self) -> Result<(), Reject>;

    /// Apply the previously staged payload into live state.
    fn apply(&mut self) -> Result<(), Reject>;

    /// Roll back an already-applied change in strict reverse order.
    fn rollback(&mut self) -> Result<(), Reject>;
}

/// Deterministic two-phase slice transaction coordinator with reentrancy guard
/// and strict reverse-order rollback/abort semantics.
#[derive(Debug, Clone, Default)]
pub struct TxCoordinator {
    busy: bool,
    last_committed_rev: u64,
}

impl TxCoordinator {
    /// Create a new idle `TxCoordinator`.
    pub fn new() -> Self {
        Self::default()
    }

    /// Returns `true` if a transaction or snapshot operation is currently active.
    pub fn is_busy(&self) -> bool {
        self.busy
    }

    /// Manually enter the busy guard (used to prevent reentrancy during save/restore).
    pub fn enter_guard(&mut self) -> Result<(), Reject> {
        if self.busy {
            return Err(Reject::new(
                RejectCode::Unavailable,
                "tx_coordinator.busy",
                self.last_committed_rev,
                true,
            ));
        }
        self.busy = true;
        Ok(())
    }

    /// Release the busy guard.
    pub fn leave_guard(&mut self) {
        self.busy = false;
    }

    /// Capture canonical bytes from every registered slice in order.
    pub fn capture_all(&mut self, slices: &[&dyn Slice]) -> Result<BTreeMap<String, Vec<u8>>, Reject> {
        self.enter_guard()?;
        let mut out = BTreeMap::new();
        for slice in slices {
            match slice.capture() {
                Ok(bytes) => {
                    out.insert(slice.name().to_string(), bytes);
                }
                Err(err) => {
                    self.leave_guard();
                    return Err(err);
                }
            }
        }
        self.leave_guard();
        Ok(out)
    }

    /// Execute a full two-phase transaction across `slices`:
    /// 1. Validate and stage all slices in forward order (`0..N`). If slice `k` fails,
    ///    `abort()` is called in strict reverse order (`k-1..=0`) so no staged resource leaks.
    /// 2. Apply all slices in forward order (`0..N`). If slice `k` fails,
    ///    `rollback()` is called in strict reverse order (`k-1..=0`) across already-applied
    ///    slices, and `abort()` is called in strict reverse order (`N-1..=k`) across
    ///    the failed and remaining unapplied slices, restoring exact pre-transaction state.
    pub fn execute_slices(
        &mut self,
        slices: &mut [&mut dyn Slice],
        payloads: &BTreeMap<String, Vec<u8>>,
        versions: &BTreeMap<String, u32>,
    ) -> Result<u64, Reject> {
        self.enter_guard()?;

        // Phase 1: validate + stage
        let mut staged_indices: Vec<usize> = Vec::with_capacity(slices.len());
        for idx in 0..slices.len() {
            let name = slices[idx].name();
            let Some(raw) = payloads.get(name) else {
                for prev in staged_indices.into_iter().rev() {
                    let _ = slices[prev].abort();
                }
                self.leave_guard();
                return Err(Reject::new(
                    RejectCode::InvalidSchema,
                    format!("slice.{name}.missing_payload"),
                    self.last_committed_rev,
                    false,
                ));
            };

            if let Err(err) = slices[idx].validate(raw, versions) {
                for prev in staged_indices.into_iter().rev() {
                    let _ = slices[prev].abort();
                }
                self.leave_guard();
                return Err(err);
            }

            if let Err(err) = slices[idx].stage(raw, versions) {
                let _ = slices[idx].abort();
                for prev in staged_indices.into_iter().rev() {
                    let _ = slices[prev].abort();
                }
                self.leave_guard();
                return Err(err);
            }

            staged_indices.push(idx);
        }

        // Phase 2: apply
        let mut applied_indices: Vec<usize> = Vec::with_capacity(slices.len());
        for idx in 0..slices.len() {
            if let Err(err) = slices[idx].apply() {
                // Roll back already-applied slices in strict reverse order (N-1 ..= 0).
                for prev in applied_indices.into_iter().rev() {
                    let _ = slices[prev].rollback();
                }
                // Abort failed + remaining unapplied slices in strict reverse order.
                for remaining in (idx..slices.len()).rev() {
                    let _ = slices[remaining].abort();
                }
                self.leave_guard();
                return Err(err);
            }
            applied_indices.push(idx);
        }

        self.last_committed_rev = self.last_committed_rev.saturating_add(1);
        let rev = self.last_committed_rev;
        self.leave_guard();
        Ok(rev)
    }
}

/// Pre-frozen brick edit entry for `EditSet` (Blueprint §3.3 `204A` / `211A` / `211B`).
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct EditBrick {
    pub coord: [i32; 3],
    pub revision: u64,
    pub dirty_mask: u64,
}

/// Pre-frozen collider swap entry for `EditSet`.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct ColliderChange {
    pub brick: [i32; 3],
    pub change_kind: String,
    pub box_count: u32,
}

/// Pre-frozen acoustic/navigation portal change entry for `EditSet`.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct PortalChange {
    pub portal_id: String,
    pub open_state: bool,
    pub room_a: String,
    pub room_b: String,
}

/// Frozen cross-wave terrain/structure edit protocol (Blueprint §3.3).
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct EditSet {
    pub scope: Scope,
    pub base_rev: u64,
    pub rev: u64,
    pub bricks: Vec<EditBrick>,
    pub collider_changes: Vec<ColliderChange>,
    pub portal_changes: Vec<PortalChange>,
    pub water_revision: u64,
}

impl EditSet {
    /// Validate monotonic revision and non-empty world scope.
    pub fn validate(&self) -> Result<(), Reject> {
        if self.scope.world.trim().is_empty() {
            return Err(Reject::new(
                RejectCode::InvalidSchema,
                "edit_set.scope.world",
                self.base_rev,
                false,
            ));
        }
        if self.rev <= self.base_rev {
            return Err(Reject::new(
                RejectCode::StaleRevision,
                "edit_set.rev",
                self.base_rev,
                true,
            ));
        }
        Ok(())
    }
}

/// Reservation token returned by `CompanionSeatPort::reserve`.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct CompanionSeatReservation {
    pub reservation_id: String,
    pub party_id: String,
    pub companion_id: String,
    pub seat_index: u32,
    pub epoch: u64,
    pub expires_tick: u64,
}

/// Committed receipt returned by `CompanionSeatPort::commit`.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct CompanionSeatReceipt {
    pub reservation_id: String,
    pub party_id: String,
    pub companion_id: String,
    pub seat_index: u32,
    pub committed_rev: u64,
}

/// Pre-frozen companion party seat port signature (Blueprint §3.4: called by `305A`,
/// implemented by `305B`), strictly separate from onsite furniture seat leases in `atomic.rs`.
pub trait CompanionSeatPort {
    fn reserve(
        &mut self,
        party_id: &str,
        companion_id: &str,
        seat_index: u32,
        epoch: u64,
        now_tick: u64,
        ttl_ticks: u64,
    ) -> Result<CompanionSeatReservation, Reject>;

    fn commit(
        &mut self,
        reservation_id: &str,
        expected_rev: u64,
    ) -> Result<CompanionSeatReceipt, Reject>;

    fn release(&mut self, reservation_id: &str) -> Result<(), Reject>;
}

/// Compute a canonical deterministic digest for a `Command` (sorted object keys,
/// rejecting non-finite numbers if any appear).
pub fn canonical_command_digest(cmd: &Command) -> Result<String, Reject> {
    canonical_command_digest_at_scope(cmd, &cmd.scope)
}

fn canonical_command_digest_at_scope(cmd: &Command, scope: &Scope) -> Result<String, Reject> {
    let mut canonical = String::new();
    canonical.push_str("cmd:v1|");
    canonical.push_str(&cmd.v.to_string());
    canonical.push('|');
    canonical.push_str(&scope.world);
    canonical.push(':');
    canonical.push_str(&scope.domain.to_string());
    canonical.push(':');
    canonical.push_str(&scope.floor.to_string());
    canonical.push(':');
    canonical.push_str(&scope.region);
    canonical.push(':');
    canonical.push_str(&scope.epoch.to_string());
    canonical.push('|');
    canonical.push_str(&cmd.kind);
    canonical.push('|');
    write_canonical_value(&cmd.body, &mut canonical, cmd.expected_rev)?;

    let bytes = canonical.as_bytes();
    let mut c1 = Crc32Hasher::new();
    c1.update(bytes);
    let crc_a = c1.finalize();

    let mut fnv: u64 = 0xcbf2_9ce4_8422_2325;
    for b in bytes {
        fnv ^= u64::from(*b);
        fnv = fnv.wrapping_mul(0x0000_0100_0000_01b3);
    }

    Ok(format!("cmd_v1_{crc_a:08x}{fnv:016x}"))
}

fn write_canonical_value(value: &Value, out: &mut String, rev: u64) -> Result<(), Reject> {
    match value {
        Value::Null => out.push_str("null"),
        Value::Bool(b) => out.push_str(if *b { "true" } else { "false" }),
        Value::Number(n) => {
            if let Some(f) = n.as_f64() {
                if !f.is_finite() {
                    return Err(Reject::new(
                        RejectCode::InvalidSchema,
                        "command.body.number",
                        rev,
                        false,
                    ));
                }
            }
            out.push_str(&n.to_string());
        }
        Value::String(s) => {
            let encoded = serde_json::to_string(s).map_err(|_| {
                Reject::new(RejectCode::InvalidSchema, "command.body.string", rev, false)
            })?;
            out.push_str(&encoded);
        }
        Value::Array(items) => {
            out.push('[');
            for (idx, item) in items.iter().enumerate() {
                if idx > 0 {
                    out.push(',');
                }
                write_canonical_value(item, out, rev)?;
            }
            out.push(']');
        }
        Value::Object(map) => {
            out.push('{');
            let mut keys: Vec<&String> = map.keys().collect();
            keys.sort();
            for (idx, key) in keys.iter().enumerate() {
                if idx > 0 {
                    out.push(',');
                }
                let encoded_key = serde_json::to_string(*key).map_err(|_| {
                    Reject::new(RejectCode::InvalidSchema, "command.body.key", rev, false)
                })?;
                out.push_str(&encoded_key);
                out.push(':');
                if let Some(v) = map.get(*key) {
                    write_canonical_value(v, out, rev)?;
                }
            }
            out.push('}');
        }
    }
    Ok(())
}
