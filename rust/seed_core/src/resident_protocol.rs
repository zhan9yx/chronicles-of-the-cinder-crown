//! Host-authoritative resident wire protocol validation, bounded delta/snapshot
//! stream with tombstone resurrection protection and SHA-256 digest verification,
//! and resident recruitment authority with immediate cache invalidation.

use serde::{Deserialize, Serialize};
use serde_json::{Map, Value};
use std::collections::{BTreeMap, BTreeSet, VecDeque};
use thiserror::Error;

/// Capability feature identifier advertised for resident protocol v1.
pub const RESIDENT_FEATURE: &str = "resident_actions_v1";
/// Supported resident protocol wire version.
pub const RESIDENT_PROTOCOL_VERSION: u64 = 1;
/// Maximum UTF-8 byte size for a canonical resident intent payload.
pub const MAX_INTENT_BYTES: usize = 4096;
/// Maximum UTF-8 byte size for a canonical resident page payload.
pub const MAX_PAGE_BYTES: usize = 65536;
/// Maximum rows per page.
pub const MAX_PAGE_ROWS: usize = 256;
/// Maximum removed IDs per page.
pub const MAX_PAGE_REMOVED: usize = 256;
/// Maximum trade quantity for stackable items.
pub const MAX_TRADE_QUANTITY: u64 = 9999;

/// Four high-level resident interaction categories.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
pub enum ResidentInteractionKind {
    Chat,
    Trade,
    Recruit,
    Hostile,
}

impl ResidentInteractionKind {
    /// Maps a canonical wire verb to its interaction category.
    pub fn from_verb(verb: &str) -> Option<Self> {
        match verb {
            "talk" | "chat" => Some(Self::Chat),
            "trade" => Some(Self::Trade),
            "recruit" | "leave" => Some(Self::Recruit),
            "fight" | "hostile" => Some(Self::Hostile),
            _ => None,
        }
    }

    /// Returns the primary wire verb for this interaction kind.
    pub fn as_wire_verb(self) -> &'static str {
        match self {
            Self::Chat => "talk",
            Self::Trade => "trade",
            Self::Recruit => "recruit",
            Self::Hostile => "fight",
        }
    }
}

/// Validation, stream continuity, and authority errors with canonical golden reason codes.
#[derive(Debug, Clone, PartialEq, Eq, Error)]
pub enum ResidentProtocolError {
    #[error("invalid payload: {0}")]
    InvalidPayload(String),
    #[error("forbidden identity field: {0}")]
    ForbiddenIdentityField(String),
    #[error("forbidden settlement field: {0}")]
    ForbiddenSettlementField(String),
    #[error("forbidden private field: {0}")]
    ForbiddenPrivateField(String),
    #[error("unsupported protocol version: {0}")]
    UnsupportedVersion(u64),
    #[error("invalid verb: {0}")]
    InvalidVerb(String),
    #[error("invalid quantity: {0}")]
    InvalidQuantity(String),
    #[error("unknown field: {0}")]
    UnknownField(String),
    #[error("missing required field: {0}")]
    MissingField(String),
    #[error("invalid field value for {0}")]
    InvalidField(String),
    #[error("regionKey.worldId does not match scope.worldId")]
    CrossWorldRegion,
    #[error("row actions must be sorted ascending without duplicates")]
    UnsortedActions,
    #[error("sequence gap: expected base {expected}, got {actual}")]
    SequenceGap { expected: u64, actual: u64 },
    #[error("tombstone resurrection rejected for npc {0}")]
    TombstoneResurrection(String),
    #[error("digest mismatch: expected {expected}, computed {computed}")]
    DigestMismatch { expected: String, computed: String },
    #[error("scope or epoch mismatch")]
    EpochMismatch,
    #[error("out of order revision or tick")]
    OutOfOrder,
    #[error("protocol limit exceeded: {0}")]
    LimitExceeded(String),
    #[error("resident authority rejection: {0}")]
    AuthorityRejected(String),
}

impl ResidentProtocolError {
    /// Returns the exact canonical reason string aligned with golden fixtures.
    pub fn reason(&self) -> &'static str {
        match self {
            Self::InvalidPayload(_) => "invalid_payload",
            Self::ForbiddenIdentityField(_) => "forbidden_identity_field",
            Self::ForbiddenSettlementField(_) => "forbidden_settlement_field",
            Self::ForbiddenPrivateField(_) => "forbidden_private_field",
            Self::UnsupportedVersion(_) => "unsupported_version",
            Self::InvalidVerb(_) => "invalid_verb",
            Self::InvalidQuantity(_) => "invalid_quantity",
            Self::UnknownField(_) => "unknown_field",
            Self::MissingField(_) => "missing_field",
            Self::InvalidField(_) => "invalid_field",
            Self::CrossWorldRegion => "cross_world_region",
            Self::UnsortedActions => "unsorted_actions",
            Self::SequenceGap { .. } => "sequence_gap",
            Self::TombstoneResurrection(_) => "tombstone_resurrection",
            Self::DigestMismatch { .. } => "digest_mismatch",
            Self::EpochMismatch => "epoch_mismatch",
            Self::OutOfOrder => "out_of_order",
            Self::LimitExceeded(_) => "limit_exceeded",
            Self::AuthorityRejected(_) => "authority_rejected",
        }
    }
}

/// Validated canonical resident interaction intent.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct ResidentIntent {
    pub v: u64,
    pub npc_id: String,
    pub verb: String,
    pub interaction_kind: ResidentInteractionKind,
    pub expected_revision: u64,
    pub option_id: Option<String>,
    pub action: Option<String>,
    pub item_id: Option<String>,
    pub instance_id: Option<String>,
    pub side: Option<String>,
    pub quantity: Option<u64>,
    pub quote_id: Option<String>,
    pub digest: String,
    pub bytes: usize,
}

/// Spatial region coordinate key inside a resident scope.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct RegionKey {
    #[serde(rename = "domainId")]
    pub domain_id: u64,
    #[serde(rename = "floorId")]
    pub floor_id: i64,
    #[serde(rename = "regionId")]
    pub region_id: String,
    #[serde(rename = "worldId")]
    pub world_id: String,
}

/// Room and epoch scope for a resident stream or page.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct ResidentScope {
    pub epoch: String,
    #[serde(rename = "regionKey")]
    pub region_key: RegionKey,
    #[serde(rename = "roomId")]
    pub room_id: String,
    #[serde(rename = "worldId")]
    pub world_id: String,
}

/// 3D world-space position for a resident projection row.
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
pub struct ResidentPosition {
    pub x: f64,
    pub y: f64,
    pub z: f64,
}

/// Public read-only projection row for a single resident NPC.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct ResidentRow {
    pub actions: Vec<String>,
    #[serde(rename = "npcId")]
    pub npc_id: String,
    pub position: ResidentPosition,
    pub revision: u64,
    pub status: String,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub stance: Option<String>,
    #[serde(rename = "animState", skip_serializing_if = "Option::is_none")]
    pub anim_state: Option<String>,
}

/// Validated resident page wire payload (snapshot or delta).
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct ResidentPageRequest {
    pub v: u64,
    pub scope: ResidentScope,
    pub kind: String,
    pub base: u64,
    pub revision: u64,
    pub tick: u64,
    pub rows: Vec<ResidentRow>,
    pub removed: Vec<String>,
    pub digest: String,
    pub bytes: usize,
    pub claimed_digest: Option<String>,
    pub has_more: bool,
}

/// Cursor presented by a guest peer when requesting the next resident stream page.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct ResidentCursor {
    pub revision: u64,
    pub digest: String,
    pub scope: ResidentScope,
    pub subscription_version: u64,
}

/// Result returned by [`ResidentStream::publish`].
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct PublishResult {
    pub changed: bool,
    pub digest: String,
    pub revision: u64,
    pub tick: u64,
}

/// Page produced by [`ResidentStream::build_page`] and consumed by [`ResidentStreamClient::apply_page`].
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct StreamPage {
    pub v: u64,
    pub scope: ResidentScope,
    pub kind: String,
    pub base: u64,
    pub revision: u64,
    pub tick: u64,
    pub rows: Vec<ResidentRow>,
    pub removed: Vec<String>,
    pub digest: String,
    pub flags: Vec<String>,
    pub has_more: bool,
}

/// Result returned by [`ResidentStreamClient::apply_page`].
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct ApplyResult {
    pub revision: u64,
    pub flags: Vec<String>,
    pub remaining_count: usize,
}

#[derive(Debug, Clone)]
struct ResidentHistoryEntry {
    revision: u64,
    changed_rows: Vec<ResidentRow>,
    removed: Vec<String>,
}

/// Host-authoritative resident stream managing revision watermarks, bounded delta
/// history, pruning, tombstones, and canonical SHA-256 state digests.
#[derive(Debug, Clone)]
pub struct ResidentStream {
    scope: ResidentScope,
    max_history: usize,
    revision: u64,
    tick: u64,
    rows: BTreeMap<String, ResidentRow>,
    tombstones: BTreeSet<String>,
    history: VecDeque<ResidentHistoryEntry>,
    pruned_before_revision: u64,
    digest: String,
}

impl ResidentStream {
    /// Creates a new resident stream for `scope` retaining at most `max_history` delta frames.
    pub fn new(scope: ResidentScope, max_history: usize) -> Result<Self, ResidentProtocolError> {
        validate_scope_struct(&scope)?;
        let capped_history = max_history.max(1);
        let initial_rows: Vec<ResidentRow> = Vec::new();
        let digest = compute_stream_state_digest(&scope, &initial_rows);
        Ok(Self {
            scope,
            max_history: capped_history,
            revision: 0,
            tick: 0,
            rows: BTreeMap::new(),
            tombstones: BTreeSet::new(),
            history: VecDeque::with_capacity(capped_history),
            pruned_before_revision: 0,
            digest,
        })
    }

    /// Returns the current stream revision.
    pub fn revision(&self) -> u64 {
        self.revision
    }

    /// Returns the current canonical state SHA-256 digest.
    pub fn digest(&self) -> &str {
        &self.digest
    }

    /// Returns the stream scope.
    pub fn scope(&self) -> &ResidentScope {
        &self.scope
    }

    /// Returns `true` if `npc_id` has been permanently tombstoned.
    pub fn is_tombstoned(&self, npc_id: &str) -> bool {
        self.tombstones.contains(npc_id)
    }

    /// Publishes an authoritative resident update frame, enforcing tombstone
    /// resurrection prevention and bounded delta history pruning.
    pub fn publish(
        &mut self,
        tick: u64,
        incoming_rows: Vec<ResidentRow>,
        removed: Vec<String>,
    ) -> Result<PublishResult, ResidentProtocolError> {
        if tick < self.tick {
            return Err(ResidentProtocolError::OutOfOrder);
        }

        // Validate every incoming row and guard against tombstone resurrection.
        for row in &incoming_rows {
            validate_row_struct(row)?;
            if self.tombstones.contains(&row.npc_id) && !is_permanent_death_status(&row.status) {
                return Err(ResidentProtocolError::TombstoneResurrection(
                    row.npc_id.clone(),
                ));
            }
        }

        let mut next_rows = self.rows.clone();
        let mut next_tombstones = self.tombstones.clone();
        let mut changed_rows = Vec::new();
        let mut applied_removed = Vec::new();

        for npc_id in removed {
            validate_token_id(&npc_id, "removed")?;
            next_rows.remove(&npc_id);
            next_tombstones.insert(npc_id.clone());
            applied_removed.push(npc_id);
        }
        applied_removed.sort();
        applied_removed.dedup();

        for row in incoming_rows {
            if is_permanent_death_status(&row.status) {
                next_rows.remove(&row.npc_id);
                next_tombstones.insert(row.npc_id.clone());
                if !applied_removed.contains(&row.npc_id) {
                    applied_removed.push(row.npc_id.clone());
                }
            } else {
                let is_changed = next_rows
                    .get(&row.npc_id)
                    .map(|prev| prev != &row)
                    .unwrap_or(true);
                if is_changed {
                    changed_rows.push(row.clone());
                }
                next_rows.insert(row.npc_id.clone(), row);
            }
        }
        applied_removed.sort();
        applied_removed.dedup();
        changed_rows.sort_by(|a, b| a.npc_id.cmp(&b.npc_id));

        let sorted_all: Vec<ResidentRow> = next_rows.values().cloned().collect();
        let next_digest = compute_stream_state_digest(&self.scope, &sorted_all);
        let changed = next_digest != self.digest || !applied_removed.is_empty() || self.revision == 0;

        if changed {
            self.revision = self.revision.saturating_add(1);
            self.tick = tick;
            self.rows = next_rows;
            self.tombstones = next_tombstones;
            self.digest = next_digest.clone();

            self.history.push_back(ResidentHistoryEntry {
                revision: self.revision,
                changed_rows,
                removed: applied_removed,
            });
            while self.history.len() > self.max_history {
                if let Some(evicted) = self.history.pop_front() {
                    self.pruned_before_revision = evicted.revision;
                }
            }
        }

        Ok(PublishResult {
            changed,
            digest: self.digest.clone(),
            revision: self.revision,
            tick: self.tick,
        })
    }

    /// Builds either a full snapshot page (for initial sync, scope mismatch, or
    /// pruned cursor) or a compact incremental delta page.
    pub fn build_page(&self, cursor: Option<&ResidentCursor>) -> StreamPage {
        let all_rows: Vec<ResidentRow> = self.rows.values().cloned().collect();

        let Some(cur) = cursor else {
            return StreamPage {
                v: RESIDENT_PROTOCOL_VERSION,
                scope: self.scope.clone(),
                kind: "snapshot".to_string(),
                base: self.revision,
                revision: self.revision,
                tick: self.tick,
                rows: all_rows,
                removed: Vec::new(),
                digest: self.digest.clone(),
                flags: vec!["rebuild".to_string(), "initial".to_string()],
                has_more: false,
            };
        };

        if cur.scope != self.scope {
            return StreamPage {
                v: RESIDENT_PROTOCOL_VERSION,
                scope: self.scope.clone(),
                kind: "snapshot".to_string(),
                base: self.revision,
                revision: self.revision,
                tick: self.tick,
                rows: all_rows,
                removed: Vec::new(),
                digest: self.digest.clone(),
                flags: vec!["rebuild".to_string(), "epoch_mismatch".to_string()],
                has_more: false,
            };
        }

        if cur.revision == 0 || cur.revision < self.pruned_before_revision || cur.revision > self.revision {
            let reason_flag = if cur.revision < self.pruned_before_revision {
                "pruned"
            } else {
                "out_of_order"
            };
            return StreamPage {
                v: RESIDENT_PROTOCOL_VERSION,
                scope: self.scope.clone(),
                kind: "snapshot".to_string(),
                base: self.revision,
                revision: self.revision,
                tick: self.tick,
                rows: all_rows,
                removed: Vec::new(),
                digest: self.digest.clone(),
                flags: vec!["rebuild".to_string(), reason_flag.to_string()],
                has_more: false,
            };
        }

        let mut delta_rows: BTreeMap<String, ResidentRow> = BTreeMap::new();
        let mut delta_removed: BTreeSet<String> = BTreeSet::new();

        for entry in &self.history {
            if entry.revision > cur.revision {
                for r in &entry.changed_rows {
                    delta_rows.insert(r.npc_id.clone(), r.clone());
                }
                for rem in &entry.removed {
                    delta_rows.remove(rem);
                    delta_removed.insert(rem.clone());
                }
            }
        }

        let removed_vec: Vec<String> = delta_removed.into_iter().collect();
        let mut flags = Vec::new();
        if !removed_vec.is_empty() {
            flags.push("tombstone".to_string());
        }

        StreamPage {
            v: RESIDENT_PROTOCOL_VERSION,
            scope: self.scope.clone(),
            kind: "delta".to_string(),
            base: cur.revision,
            revision: self.revision,
            tick: self.tick,
            rows: delta_rows.into_values().collect(),
            removed: removed_vec,
            digest: self.digest.clone(),
            flags,
            has_more: false,
        }
    }
}

/// Guest-side atomic resident view that verifies page continuity, tombstone
/// monotonicity, and SHA-256 digest integrity before committing any state swap.
#[derive(Debug, Clone)]
pub struct ResidentStreamClient {
    scope: ResidentScope,
    revision: u64,
    ready: bool,
    needs_snapshot: bool,
    rows: BTreeMap<String, ResidentRow>,
    tombstones: BTreeSet<String>,
    digest: String,
}

impl ResidentStreamClient {
    /// Creates an uninitialized guest client bound to `scope`.
    pub fn new(scope: ResidentScope) -> Self {
        let digest = compute_stream_state_digest(&scope, &[]);
        Self {
            scope,
            revision: 0,
            ready: false,
            needs_snapshot: true,
            rows: BTreeMap::new(),
            tombstones: BTreeSet::new(),
            digest,
        }
    }

    /// Returns the committed revision.
    pub fn revision(&self) -> u64 {
        self.revision
    }

    /// Returns the committed canonical state digest.
    pub fn digest(&self) -> &str {
        &self.digest
    }

    /// Returns the number of active residents in the committed view.
    pub fn count(&self) -> usize {
        self.rows.len()
    }

    /// Returns `true` once a valid snapshot or synchronized page has been committed.
    pub fn is_ready(&self) -> bool {
        self.ready
    }

    /// Returns `true` if the client detected a gap or fault and requires a snapshot rebuild.
    pub fn needs_snapshot(&self) -> bool {
        self.needs_snapshot
    }

    /// Returns a cursor representing the client's current committed watermark.
    pub fn cursor(&self, subscription_version: u64) -> ResidentCursor {
        ResidentCursor {
            revision: self.revision,
            digest: self.digest.clone(),
            scope: self.scope.clone(),
            subscription_version,
        }
    }

    /// Atomically verifies and applies a [`StreamPage`]. On any error, the
    /// committed state (`rows`, `revision`, `digest`, `tombstones`) is untouched.
    pub fn apply_page(&mut self, page: &StreamPage) -> Result<ApplyResult, ResidentProtocolError> {
        if page.v != RESIDENT_PROTOCOL_VERSION {
            return Err(ResidentProtocolError::UnsupportedVersion(page.v));
        }
        if page.scope != self.scope {
            self.needs_snapshot = true;
            return Err(ResidentProtocolError::EpochMismatch);
        }

        let is_snapshot = page.kind == "snapshot";
        if !is_snapshot && page.kind != "delta" {
            return Err(ResidentProtocolError::InvalidField("kind".to_string()));
        }

        if !is_snapshot {
            if page.base > self.revision {
                self.needs_snapshot = true;
                return Err(ResidentProtocolError::SequenceGap {
                    expected: self.revision,
                    actual: page.base,
                });
            }
            if page.revision <= self.revision {
                return Err(ResidentProtocolError::OutOfOrder);
            }
        }

        // Validate rows and check tombstone resurrection against existing tombstones.
        for row in &page.rows {
            validate_row_struct(row)?;
            if self.tombstones.contains(&row.npc_id) && !is_permanent_death_status(&row.status) {
                return Err(ResidentProtocolError::TombstoneResurrection(
                    row.npc_id.clone(),
                ));
            }
        }

        // Stage candidate state without mutating committed view.
        let mut staged_rows = if is_snapshot {
            BTreeMap::new()
        } else {
            self.rows.clone()
        };
        let mut staged_tombstones = self.tombstones.clone();

        for rem in &page.removed {
            staged_rows.remove(rem);
            staged_tombstones.insert(rem.clone());
        }
        for row in &page.rows {
            if is_permanent_death_status(&row.status) {
                staged_rows.remove(&row.npc_id);
                staged_tombstones.insert(row.npc_id.clone());
            } else {
                staged_rows.insert(row.npc_id.clone(), row.clone());
            }
        }

        let sorted_staged: Vec<ResidentRow> = staged_rows.values().cloned().collect();
        let computed_digest = compute_stream_state_digest(&self.scope, &sorted_staged);
        if computed_digest != page.digest {
            return Err(ResidentProtocolError::DigestMismatch {
                expected: page.digest.clone(),
                computed: computed_digest,
            });
        }

        // Atomic swap.
        self.rows = staged_rows;
        self.tombstones = staged_tombstones;
        self.revision = page.revision;
        self.digest = computed_digest;
        self.ready = true;
        self.needs_snapshot = false;

        let mut flags = Vec::new();
        if is_snapshot {
            flags.push("rebuild".to_string());
        }
        if !page.removed.is_empty() {
            flags.push("tombstone".to_string());
        }

        Ok(ApplyResult {
            revision: self.revision,
            flags,
            remaining_count: self.rows.len(),
        })
    }
}

/// Host resident recruitment authority that immediately invalidates
/// `recruited_by_actor` caches on disconnect, lease expiration, and companion death.
#[derive(Debug, Clone, Default)]
pub struct ResidentAuthority {
    pub recruited_by_actor: BTreeMap<String, BTreeSet<String>>,
    npc_owner: BTreeMap<String, String>,
    active_sessions: BTreeMap<String, u64>,
    dead_companions: BTreeSet<String>,
}

impl ResidentAuthority {
    /// Creates an empty resident authority state.
    pub fn new() -> Self {
        Self::default()
    }

    /// Registers or refreshes a connected actor session at `tick`.
    pub fn heartbeat(&mut self, actor_id: impl Into<String>, tick: u64) {
        self.active_sessions.insert(actor_id.into(), tick);
    }

    /// Recruits `npc_id` under `actor_id` if the NPC is alive and not owned by another actor.
    pub fn recruit(
        &mut self,
        actor_id: &str,
        npc_id: &str,
        tick: u64,
    ) -> Result<(), ResidentProtocolError> {
        validate_token_id(actor_id, "actor_id")?;
        validate_token_id(npc_id, "npc_id")?;

        if self.dead_companions.contains(npc_id) {
            return Err(ResidentProtocolError::AuthorityRejected(
                "companion_dead".to_string(),
            ));
        }
        if let Some(existing_owner) = self.npc_owner.get(npc_id) {
            if existing_owner != actor_id {
                return Err(ResidentProtocolError::AuthorityRejected(
                    "already_recruited".to_string(),
                ));
            }
        }

        self.active_sessions.insert(actor_id.to_string(), tick);
        self.recruited_by_actor
            .entry(actor_id.to_string())
            .or_default()
            .insert(npc_id.to_string());
        self.npc_owner
            .insert(npc_id.to_string(), actor_id.to_string());
        Ok(())
    }

    /// Returns the sorted list of NPC IDs currently cached as recruited by `actor_id`.
    pub fn recruited_for_actor(&self, actor_id: &str) -> Vec<String> {
        self.recruited_by_actor
            .get(actor_id)
            .map(|set| set.iter().cloned().collect())
            .unwrap_or_default()
    }

    /// Returns the current owner actor ID of `npc_id`, if recruited.
    pub fn owner_of(&self, npc_id: &str) -> Option<&str> {
        self.npc_owner.get(npc_id).map(String::as_str)
    }

    /// Disconnects `actor_id` and immediately invalidates all `recruited_by_actor`
    /// and `npc_owner` cache entries for that actor.
    pub fn disconnect(&mut self, actor_id: &str) -> Vec<String> {
        self.active_sessions.remove(actor_id);
        let released = self
            .recruited_by_actor
            .remove(actor_id)
            .map(|set| set.into_iter().collect::<Vec<_>>())
            .unwrap_or_default();
        for npc_id in &released {
            self.npc_owner.remove(npc_id);
        }
        released
    }

    /// Sweeps all sessions whose last heartbeat is at least `timeout_ticks` behind
    /// `current_tick`, immediately invalidating their `recruited_by_actor` caches.
    pub fn sweep_expired(&mut self, current_tick: u64, timeout_ticks: u64) -> Vec<String> {
        let expired_actors: Vec<String> = self
            .active_sessions
            .iter()
            .filter_map(|(actor_id, last_tick)| {
                if current_tick.saturating_sub(*last_tick) >= timeout_ticks {
                    Some(actor_id.clone())
                } else {
                    None
                }
            })
            .collect();

        let mut released_all = Vec::new();
        for actor_id in expired_actors {
            released_all.extend(self.disconnect(&actor_id));
        }
        released_all.sort();
        released_all.dedup();
        released_all
    }

    /// Marks `npc_id` as permanently dead and immediately removes it from
    /// `recruited_by_actor` and `npc_owner` caches.
    pub fn mark_companion_dead(&mut self, npc_id: &str) -> Option<String> {
        self.dead_companions.insert(npc_id.to_string());
        let former_owner = self.npc_owner.remove(npc_id);
        if let Some(owner_id) = &former_owner {
            if let Some(set) = self.recruited_by_actor.get_mut(owner_id) {
                set.remove(npc_id);
                if set.is_empty() {
                    self.recruited_by_actor.remove(owner_id);
                }
            }
        }
        former_owner
    }
}

/// Validates and canonicalizes a raw JSON resident interaction intent payload.
pub fn read_resident_intent(raw: &Value) -> Result<ResidentIntent, ResidentProtocolError> {
    let obj = raw
        .as_object()
        .ok_or_else(|| ResidentProtocolError::InvalidPayload("intent must be an object".to_string()))?;

    if obj.len() > 16 {
        return Err(ResidentProtocolError::LimitExceeded("too_many_intent_keys".to_string()));
    }

    // 1. Reject dangerous, forbidden identity, and forbidden settlement keys first.
    for key in obj.keys() {
        if is_dangerous_key(key) {
            return Err(ResidentProtocolError::InvalidField(key.clone()));
        }
        if is_forbidden_identity_key(key) {
            return Err(ResidentProtocolError::ForbiddenIdentityField(key.clone()));
        }
        if is_forbidden_settlement_key(key) {
            return Err(ResidentProtocolError::ForbiddenSettlementField(key.clone()));
        }
    }

    // 2. Protocol version check.
    let v = read_u64_field(obj, "v")?;
    if v != RESIDENT_PROTOCOL_VERSION {
        return Err(ResidentProtocolError::UnsupportedVersion(v));
    }

    // 3. Base required fields.
    let npc_id = read_string_field(obj, "npcId")?;
    validate_npc_id(&npc_id)?;

    let expected_revision = read_u64_field(obj, "expectedRevision")?;
    let verb = read_string_field(obj, "verb")?;
    let interaction_kind = match verb.as_str() {
        "talk" => ResidentInteractionKind::Chat,
        "trade" => ResidentInteractionKind::Trade,
        "recruit" | "leave" => ResidentInteractionKind::Recruit,
        "fight" => ResidentInteractionKind::Hostile,
        _ => return Err(ResidentProtocolError::InvalidVerb(verb)),
    };

    let mut option_id: Option<String> = None;
    let mut action: Option<String> = None;
    let mut item_id: Option<String> = None;
    let mut instance_id: Option<String> = None;
    let mut side: Option<String> = None;
    let mut quantity: Option<u64> = None;
    let mut quote_id: Option<String> = None;

    match verb.as_str() {
        "talk" => {
            check_allowed_keys(obj, &["v", "npcId", "verb", "expectedRevision", "optionId"])?;
            if obj.contains_key("optionId") {
                let opt = read_string_field(obj, "optionId")?;
                validate_token_id(&opt, "optionId")?;
                option_id = Some(opt);
            }
        }
        "trade" => {
            let act = read_string_field(obj, "action")?;
            match act.as_str() {
                "quote" => {
                    check_allowed_keys(
                        obj,
                        &[
                            "v",
                            "npcId",
                            "verb",
                            "expectedRevision",
                            "action",
                            "itemId",
                            "instanceId",
                            "side",
                            "quantity",
                        ],
                    )?;
                    let item = read_string_field(obj, "itemId")?;
                    validate_token_id(&item, "itemId")?;
                    let sd = read_string_field(obj, "side")?;
                    if sd != "buy" && sd != "sell" {
                        return Err(ResidentProtocolError::InvalidField("side".to_string()));
                    }
                    let qty = read_u64_field(obj, "quantity")?;
                    if qty == 0 || qty > MAX_TRADE_QUANTITY {
                        return Err(ResidentProtocolError::InvalidQuantity(qty.to_string()));
                    }
                    if obj.contains_key("instanceId") {
                        let inst = read_string_field(obj, "instanceId")?;
                        validate_token_id(&inst, "instanceId")?;
                        if qty != 1 {
                            return Err(ResidentProtocolError::InvalidQuantity(
                                "instanceId requires quantity 1".to_string(),
                            ));
                        }
                        instance_id = Some(inst);
                    }
                    action = Some(act);
                    item_id = Some(item);
                    side = Some(sd);
                    quantity = Some(qty);
                }
                "accept" => {
                    check_allowed_keys(
                        obj,
                        &["v", "npcId", "verb", "expectedRevision", "action", "quoteId"],
                    )?;
                    let qid = read_string_field(obj, "quoteId")?;
                    validate_token_id(&qid, "quoteId")?;
                    action = Some(act);
                    quote_id = Some(qid);
                }
                _ => return Err(ResidentProtocolError::InvalidField("action".to_string())),
            }
        }
        "recruit" | "leave" | "fight" => {
            check_allowed_keys(obj, &["v", "npcId", "verb", "expectedRevision"])?;
        }
        _ => return Err(ResidentProtocolError::InvalidVerb(verb)),
    }

    // Build canonical JSON map in sorted key order to compute exact SHA-256 digest & bytes.
    let mut canon_map = Map::new();
    if let Some(ref act) = action {
        canon_map.insert("action".to_string(), Value::String(act.clone()));
    }
    canon_map.insert("expectedRevision".to_string(), Value::from(expected_revision));
    if let Some(ref inst) = instance_id {
        canon_map.insert("instanceId".to_string(), Value::String(inst.clone()));
    }
    if let Some(ref item) = item_id {
        canon_map.insert("itemId".to_string(), Value::String(item.clone()));
    }
    canon_map.insert("npcId".to_string(), Value::String(npc_id.clone()));
    if let Some(ref opt) = option_id {
        canon_map.insert("optionId".to_string(), Value::String(opt.clone()));
    }
    if let Some(qty) = quantity {
        canon_map.insert("quantity".to_string(), Value::from(qty));
    }
    if let Some(ref qid) = quote_id {
        canon_map.insert("quoteId".to_string(), Value::String(qid.clone()));
    }
    if let Some(ref sd) = side {
        canon_map.insert("side".to_string(), Value::String(sd.clone()));
    }
    canon_map.insert("v".to_string(), Value::from(v));
    canon_map.insert("verb".to_string(), Value::String(verb.clone()));

    let canonical = canonical_json(&Value::Object(canon_map));
    let bytes = canonical.len();
    if bytes > MAX_INTENT_BYTES {
        return Err(ResidentProtocolError::LimitExceeded("intent_bytes".to_string()));
    }
    let digest = sha256_hex(canonical.as_bytes());

    Ok(ResidentIntent {
        v,
        npc_id,
        verb,
        interaction_kind,
        expected_revision,
        option_id,
        action,
        item_id,
        instance_id,
        side,
        quantity,
        quote_id,
        digest,
        bytes,
    })
}

/// Validates and canonicalizes a raw JSON resident page wire payload.
pub fn read_resident_page(raw: &Value) -> Result<ResidentPageRequest, ResidentProtocolError> {
    let obj = raw
        .as_object()
        .ok_or_else(|| ResidentProtocolError::InvalidPayload("page must be an object".to_string()))?;

    if obj.len() > 24 {
        return Err(ResidentProtocolError::LimitExceeded("too_many_page_keys".to_string()));
    }

    for key in obj.keys() {
        if is_dangerous_key(key) {
            return Err(ResidentProtocolError::InvalidField(key.clone()));
        }
        if is_forbidden_page_private_key(key) {
            return Err(ResidentProtocolError::ForbiddenPrivateField(key.clone()));
        }
    }

    check_allowed_keys(
        obj,
        &[
            "v",
            "scope",
            "kind",
            "base",
            "revision",
            "tick",
            "rows",
            "removed",
            "digest",
            "chunk",
            "baseDigest",
            "hasMore",
        ],
    )?;

    let v = read_u64_field(obj, "v")?;
    if v != RESIDENT_PROTOCOL_VERSION {
        return Err(ResidentProtocolError::UnsupportedVersion(v));
    }

    let scope = parse_scope(
        obj.get("scope")
            .ok_or_else(|| ResidentProtocolError::MissingField("scope".to_string()))?,
    )?;

    let kind = read_string_field(obj, "kind")?;
    if kind != "snapshot" && kind != "delta" {
        return Err(ResidentProtocolError::InvalidField("kind".to_string()));
    }

    let base = read_u64_field(obj, "base")?;
    let revision = read_u64_field(obj, "revision")?;
    let tick = read_u64_field(obj, "tick")?;

    let rows_val = obj
        .get("rows")
        .and_then(Value::as_array)
        .ok_or_else(|| ResidentProtocolError::InvalidField("rows".to_string()))?;
    if rows_val.len() > MAX_PAGE_ROWS {
        return Err(ResidentProtocolError::LimitExceeded("max_rows".to_string()));
    }

    let mut rows = Vec::with_capacity(rows_val.len());
    for rv in rows_val {
        rows.push(parse_row(rv)?);
    }

    let removed_val = obj
        .get("removed")
        .and_then(Value::as_array)
        .ok_or_else(|| ResidentProtocolError::InvalidField("removed".to_string()))?;
    if removed_val.len() > MAX_PAGE_REMOVED {
        return Err(ResidentProtocolError::LimitExceeded("max_removed".to_string()));
    }
    let mut removed = Vec::with_capacity(removed_val.len());
    for item in removed_val {
        let s = item
            .as_str()
            .ok_or_else(|| ResidentProtocolError::InvalidField("removed".to_string()))?;
        validate_token_id(s, "removed")?;
        removed.push(s.to_string());
    }

    let claimed_digest = match obj.get("digest") {
        Some(val) => {
            let s = val
                .as_str()
                .ok_or_else(|| ResidentProtocolError::InvalidField("digest".to_string()))?;
            if s.len() != 64 || !s.bytes().all(|b| b.is_ascii_hexdigit()) {
                return Err(ResidentProtocolError::InvalidField("digest".to_string()));
            }
            Some(s.to_string())
        }
        None => None,
    };

    let has_more = match obj.get("hasMore") {
        Some(val) => val
            .as_bool()
            .ok_or_else(|| ResidentProtocolError::InvalidField("hasMore".to_string()))?,
        None => false,
    };

    let canonical = canonical_json(raw);
    let bytes = canonical.len();
    if bytes > MAX_PAGE_BYTES {
        return Err(ResidentProtocolError::LimitExceeded("max_bytes".to_string()));
    }
    let digest = sha256_hex(canonical.as_bytes());

    Ok(ResidentPageRequest {
        v,
        scope,
        kind,
        base,
        revision,
        tick,
        rows,
        removed,
        digest,
        bytes,
        claimed_digest,
        has_more,
    })
}

fn parse_scope(val: &Value) -> Result<ResidentScope, ResidentProtocolError> {
    let obj = val
        .as_object()
        .ok_or_else(|| ResidentProtocolError::InvalidField("scope".to_string()))?;
    for key in obj.keys() {
        if is_scope_forbidden_identity_key(key) {
            return Err(ResidentProtocolError::ForbiddenIdentityField(key.clone()));
        }
    }
    check_allowed_keys(obj, &["worldId", "roomId", "epoch", "regionKey"])?;

    let world_id = read_string_field(obj, "worldId")?;
    let room_id = read_string_field(obj, "roomId")?;
    let epoch = read_string_field(obj, "epoch")?;
    let rk_obj = obj
        .get("regionKey")
        .and_then(Value::as_object)
        .ok_or_else(|| ResidentProtocolError::InvalidField("regionKey".to_string()))?;
    for key in rk_obj.keys() {
        if is_scope_forbidden_identity_key(key) {
            return Err(ResidentProtocolError::ForbiddenIdentityField(key.clone()));
        }
    }
    check_allowed_keys(rk_obj, &["worldId", "domainId", "floorId", "regionId"])?;

    let rk_world_id = read_string_field(rk_obj, "worldId")?;
    let domain_id = read_u64_field(rk_obj, "domainId")?;
    let floor_id = read_i64_field(rk_obj, "floorId")?;
    let region_id = read_string_field(rk_obj, "regionId")?;

    let scope = ResidentScope {
        epoch,
        region_key: RegionKey {
            domain_id,
            floor_id,
            region_id,
            world_id: rk_world_id,
        },
        room_id,
        world_id,
    };
    validate_scope_struct(&scope)?;
    Ok(scope)
}

fn validate_scope_struct(scope: &ResidentScope) -> Result<(), ResidentProtocolError> {
    validate_token_id(&scope.world_id, "worldId")?;
    validate_token_id(&scope.room_id, "roomId")?;
    validate_token_id(&scope.epoch, "epoch")?;
    validate_token_id(&scope.region_key.world_id, "regionKey.worldId")?;
    validate_token_id(&scope.region_key.region_id, "regionKey.regionId")?;
    if scope.region_key.world_id != scope.world_id {
        return Err(ResidentProtocolError::CrossWorldRegion);
    }
    Ok(())
}

fn parse_row(val: &Value) -> Result<ResidentRow, ResidentProtocolError> {
    let obj = val
        .as_object()
        .ok_or_else(|| ResidentProtocolError::InvalidField("row".to_string()))?;

    for key in obj.keys() {
        if is_dangerous_key(key) {
            return Err(ResidentProtocolError::InvalidField(key.clone()));
        }
        if is_forbidden_row_private_key(key) {
            return Err(ResidentProtocolError::ForbiddenPrivateField(key.clone()));
        }
    }

    check_allowed_keys(
        obj,
        &[
            "npcId",
            "status",
            "position",
            "actions",
            "revision",
            "stance",
            "animState",
        ],
    )?;

    let npc_id = read_string_field(obj, "npcId")?;
    let status = read_string_field(obj, "status")?;
    let revision = read_u64_field(obj, "revision")?;

    let pos_obj = obj
        .get("position")
        .and_then(Value::as_object)
        .ok_or_else(|| ResidentProtocolError::InvalidField("position".to_string()))?;
    check_allowed_keys(pos_obj, &["x", "y", "z"])?;
    let x = read_f64_field(pos_obj, "x")?;
    let y = read_f64_field(pos_obj, "y")?;
    let z = read_f64_field(pos_obj, "z")?;

    let actions_arr = obj
        .get("actions")
        .and_then(Value::as_array)
        .ok_or_else(|| ResidentProtocolError::InvalidField("actions".to_string()))?;
    let mut actions = Vec::with_capacity(actions_arr.len());
    for a in actions_arr {
        let s = a
            .as_str()
            .ok_or_else(|| ResidentProtocolError::InvalidField("actions".to_string()))?;
        actions.push(s.to_string());
    }

    let stance = match obj.get("stance") {
        Some(v) => Some(
            v.as_str()
                .ok_or_else(|| ResidentProtocolError::InvalidField("stance".to_string()))?
                .to_string(),
        ),
        None => None,
    };
    let anim_state = match obj.get("animState") {
        Some(v) => Some(
            v.as_str()
                .ok_or_else(|| ResidentProtocolError::InvalidField("animState".to_string()))?
                .to_string(),
        ),
        None => None,
    };

    let row = ResidentRow {
        actions,
        npc_id,
        position: ResidentPosition { x, y, z },
        revision,
        status,
        stance,
        anim_state,
    };
    validate_row_struct(&row)?;
    Ok(row)
}

fn validate_row_struct(row: &ResidentRow) -> Result<(), ResidentProtocolError> {
    validate_npc_id(&row.npc_id)?;
    if !is_valid_status(&row.status) {
        return Err(ResidentProtocolError::InvalidField("status".to_string()));
    }
    if !row.position.x.is_finite() || !row.position.y.is_finite() || !row.position.z.is_finite() {
        return Err(ResidentProtocolError::InvalidField("position".to_string()));
    }
    for pair in row.actions.windows(2) {
        if pair[0] >= pair[1] {
            return Err(ResidentProtocolError::UnsortedActions);
        }
    }
    for action in &row.actions {
        if !matches!(action.as_str(), "fight" | "leave" | "recruit" | "talk" | "trade") {
            return Err(ResidentProtocolError::InvalidField("actions".to_string()));
        }
    }
    Ok(())
}

fn check_allowed_keys(
    obj: &Map<String, Value>,
    allowed: &[&str],
) -> Result<(), ResidentProtocolError> {
    for key in obj.keys() {
        if !allowed.iter().any(|a| a == key) {
            return Err(ResidentProtocolError::UnknownField(key.clone()));
        }
    }
    Ok(())
}

fn read_string_field(obj: &Map<String, Value>, key: &str) -> Result<String, ResidentProtocolError> {
    let val = obj
        .get(key)
        .ok_or_else(|| ResidentProtocolError::MissingField(key.to_string()))?;
    val.as_str()
        .map(ToString::to_string)
        .ok_or_else(|| ResidentProtocolError::InvalidField(key.to_string()))
}

fn read_u64_field(obj: &Map<String, Value>, key: &str) -> Result<u64, ResidentProtocolError> {
    let val = obj
        .get(key)
        .ok_or_else(|| ResidentProtocolError::MissingField(key.to_string()))?;
    val.as_u64()
        .ok_or_else(|| ResidentProtocolError::InvalidField(key.to_string()))
}

fn read_i64_field(obj: &Map<String, Value>, key: &str) -> Result<i64, ResidentProtocolError> {
    let val = obj
        .get(key)
        .ok_or_else(|| ResidentProtocolError::MissingField(key.to_string()))?;
    val.as_i64()
        .ok_or_else(|| ResidentProtocolError::InvalidField(key.to_string()))
}

fn read_f64_field(obj: &Map<String, Value>, key: &str) -> Result<f64, ResidentProtocolError> {
    let val = obj
        .get(key)
        .ok_or_else(|| ResidentProtocolError::MissingField(key.to_string()))?;
    let n = val
        .as_f64()
        .ok_or_else(|| ResidentProtocolError::InvalidField(key.to_string()))?;
    if !n.is_finite() {
        return Err(ResidentProtocolError::InvalidField(key.to_string()));
    }
    Ok(n)
}

fn validate_token_id(token: &str, field: &str) -> Result<(), ResidentProtocolError> {
    if token.is_empty() || token.len() > 256 {
        return Err(ResidentProtocolError::InvalidField(field.to_string()));
    }
    if token.chars().any(|c| c.is_whitespace() || c.is_control()) {
        return Err(ResidentProtocolError::InvalidField(field.to_string()));
    }
    Ok(())
}

fn validate_npc_id(npc_id: &str) -> Result<(), ResidentProtocolError> {
    validate_token_id(npc_id, "npcId")?;
    if npc_id.starts_with("pass_") || npc_id.starts_with("prof_") || npc_id.starts_with("peer_") {
        return Err(ResidentProtocolError::ForbiddenIdentityField("npcId".to_string()));
    }
    Ok(())
}

fn is_valid_status(status: &str) -> bool {
    matches!(
        status,
        "active"
            | "busy"
            | "down"
            | "dead"
            | "replaced"
            | "recruited"
            | "in_combat"
            | "missing"
            | "deceased"
            | "traveling"
            | "imprisoned"
            | "incapacitated"
    )
}

fn is_permanent_death_status(status: &str) -> bool {
    matches!(status, "dead" | "deceased")
}

fn is_dangerous_key(key: &str) -> bool {
    matches!(key, "__proto__" | "constructor" | "prototype")
}

fn is_scope_forbidden_identity_key(key: &str) -> bool {
    matches!(
        key,
        "actorId"
            | "peerId"
            | "clientId"
            | "senderId"
            | "passportId"
            | "passport"
            | "profileId"
            | "accountId"
            | "userId"
            | "ownerId"
            | "subscriptionId"
            | "token"
            | "authToken"
            | "sessionToken"
            | "credentials"
    )
}

fn is_forbidden_identity_key(key: &str) -> bool {
    matches!(
        key,
        "actorId"
            | "peerId"
            | "clientId"
            | "senderId"
            | "passportId"
            | "passport"
            | "profileId"
            | "accountId"
            | "userId"
            | "ownerId"
            | "sessionId"
            | "worldId"
            | "roomId"
            | "epoch"
            | "commandId"
            | "clientSeq"
            | "sequence"
            | "buyerId"
            | "sellerId"
            | "merchantId"
            | "recipientId"
            | "recipientActorId"
            | "fromActorId"
            | "toActorId"
            | "sourceId"
            | "companionId"
            | "joinedBy"
            | "partyId"
            | "squadId"
            | "subscriptionId"
            | "token"
            | "authToken"
            | "sessionToken"
            | "accessToken"
            | "refreshToken"
            | "credentials"
            | "credential"
            | "signature"
    )
}

fn is_forbidden_settlement_key(key: &str) -> bool {
    matches!(
        key,
        "price"
            | "priceCp"
            | "priceGp"
            | "unitPrice"
            | "unitPriceCp"
            | "unitPriceGp"
            | "totalPrice"
            | "totalCost"
            | "totalCostCp"
            | "cost"
            | "amount"
            | "currency"
            | "gold"
            | "money"
            | "balance"
            | "balanceCp"
            | "cp"
            | "gp"
            | "hit"
            | "hits"
            | "damage"
            | "heal"
            | "hp"
            | "maxHp"
            | "critical"
            | "crit"
            | "affinity"
            | "disposition"
            | "trust"
            | "bond"
            | "friendship"
            | "stance"
            | "relationship"
            | "relationships"
            | "quest"
            | "questId"
            | "questResult"
            | "questState"
            | "reward"
            | "rewards"
            | "xp"
            | "level"
            | "authorized"
            | "authoritative"
            | "authority"
            | "approved"
            | "verified"
            | "trusted"
            | "isHost"
            | "admin"
            | "grant"
            | "allow"
            | "bypass"
            | "ok"
    )
}

fn is_forbidden_page_private_key(key: &str) -> bool {
    matches!(
        key,
        "private"
            | "privateStash"
            | "privateWarehouse"
            | "heirloomStash"
            | "homeStash"
            | "hiddenFortune"
            | "hiddenFortuneVector"
            | "omenSeedSalt"
            | "rawSeed"
            | "worldSeed"
            | "secret"
            | "secrets"
            | "receipt"
            | "receipts"
            | "quote"
            | "quotes"
            | "events"
            | "facts"
            | "worldFacts"
            | "authoritative"
            | "trusted"
            | "verified"
            | "memory"
            | "memories"
            | "log"
            | "logs"
            | "journal"
            | "history"
    )
}

fn is_forbidden_row_private_key(key: &str) -> bool {
    matches!(
        key,
        "passport"
            | "passportId"
            | "profileId"
            | "peerId"
            | "actorId"
            | "clientId"
            | "senderId"
            | "accountId"
            | "userId"
            | "ownerId"
            | "joinedBy"
            | "affinity"
            | "relationship"
            | "relationships"
            | "hiddenRelationship"
            | "hiddenRelationships"
            | "bond"
            | "trust"
            | "disposition"
            | "friendship"
            | "gifts"
            | "giftCount"
            | "inventory"
            | "items"
            | "stock"
            | "offer"
            | "offers"
            | "quote"
            | "quotes"
            | "price"
            | "priceCp"
            | "memory"
            | "memories"
            | "facts"
            | "knownFacts"
            | "rumors"
            | "hearsay"
            | "log"
            | "logs"
            | "journal"
            | "history"
            | "reports"
            | "cases"
            | "bounties"
            | "witness"
            | "secret"
            | "secrets"
            | "private"
            | "privateStash"
            | "hiddenFortune"
            | "rawSeed"
    )
}

/// Computes the canonical stream state SHA-256 digest matching `resident_stream.json`
/// (`{"rows":[...],"scope":{...},"v":1}`).
pub fn compute_stream_state_digest(scope: &ResidentScope, rows: &[ResidentRow]) -> String {
    let rows_val = serde_json::to_value(rows).unwrap_or_else(|_| Value::Array(Vec::new()));
    let scope_val = serde_json::to_value(scope).unwrap_or(Value::Null);
    let mut map = Map::new();
    map.insert("rows".to_string(), rows_val);
    map.insert("scope".to_string(), scope_val);
    map.insert("v".to_string(), Value::from(RESIDENT_PROTOCOL_VERSION));
    let canon = canonical_json(&Value::Object(map));
    sha256_hex(canon.as_bytes())
}

/// Deterministic compact JSON serializer with lexicographically sorted object keys
/// and JS-compatible whole-number float formatting (`0.0` -> `0`).
pub fn canonical_json(value: &Value) -> String {
    let mut out = String::new();
    write_canonical_json(value, &mut out);
    out
}

fn write_canonical_json(value: &Value, out: &mut String) {
    match value {
        Value::Null => out.push_str("null"),
        Value::Bool(b) => out.push_str(if *b { "true" } else { "false" }),
        Value::Number(n) => {
            if let Some(i) = n.as_i64() {
                out.push_str(&i.to_string());
            } else if let Some(u) = n.as_u64() {
                out.push_str(&u.to_string());
            } else if let Some(f) = n.as_f64() {
                if f.is_finite() && f.fract() == 0.0 && f.abs() <= 9_007_199_254_740_991.0 {
                    let i = if f == 0.0 { 0i64 } else { f as i64 };
                    out.push_str(&i.to_string());
                } else {
                    out.push_str(&n.to_string());
                }
            } else {
                out.push_str(&n.to_string());
            }
        }
        Value::String(s) => {
            if let Ok(encoded) = serde_json::to_string(s) {
                out.push_str(&encoded);
            } else {
                out.push_str("\"\"");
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
            for (idx, key) in keys.into_iter().enumerate() {
                if idx > 0 {
                    out.push(',');
                }
                if let Ok(encoded_key) = serde_json::to_string(key) {
                    out.push_str(&encoded_key);
                } else {
                    out.push_str("\"\"");
                }
                out.push(':');
                if let Some(val) = map.get(key) {
                    write_canonical_json(val, out);
                } else {
                    out.push_str("null");
                }
            }
            out.push('}');
        }
    }
}

/// Pure-Rust FIPS 180-4 SHA-256 hex digest (zero external crates, zero `unsafe`).
pub fn sha256_hex(data: &[u8]) -> String {
    const K: [u32; 64] = [
        0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
        0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
        0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
        0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
        0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
        0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
        0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
        0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
    ];

    let mut h: [u32; 8] = [
        0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
        0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19,
    ];

    let bit_len = (data.len() as u64).wrapping_mul(8);
    let mut padded = Vec::with_capacity(data.len() + 72);
    padded.extend_from_slice(data);
    padded.push(0x80);
    while (padded.len() % 64) != 56 {
        padded.push(0x00);
    }
    padded.extend_from_slice(&bit_len.to_be_bytes());

    for chunk in padded.chunks_exact(64) {
        let mut w = [0u32; 64];
        for i in 0..16 {
            let base = i * 4;
            w[i] = u32::from_be_bytes([
                chunk[base],
                chunk[base + 1],
                chunk[base + 2],
                chunk[base + 3],
            ]);
        }
        for i in 16..64 {
            let s0 = w[i - 15].rotate_right(7) ^ w[i - 15].rotate_right(18) ^ (w[i - 15] >> 3);
            let s1 = w[i - 2].rotate_right(17) ^ w[i - 2].rotate_right(19) ^ (w[i - 2] >> 10);
            w[i] = w[i - 16]
                .wrapping_add(s0)
                .wrapping_add(w[i - 7])
                .wrapping_add(s1);
        }

        let mut a = h[0];
        let mut b = h[1];
        let mut c = h[2];
        let mut d = h[3];
        let mut e = h[4];
        let mut f = h[5];
        let mut g = h[6];
        let mut hh = h[7];

        for i in 0..64 {
            let s1 = e.rotate_right(6) ^ e.rotate_right(11) ^ e.rotate_right(25);
            let ch = (e & f) ^ ((!e) & g);
            let temp1 = hh
                .wrapping_add(s1)
                .wrapping_add(ch)
                .wrapping_add(K[i])
                .wrapping_add(w[i]);
            let s0 = a.rotate_right(2) ^ a.rotate_right(13) ^ a.rotate_right(22);
            let maj = (a & b) ^ (a & c) ^ (b & c);
            let temp2 = s0.wrapping_add(maj);

            hh = g;
            g = f;
            f = e;
            e = d.wrapping_add(temp1);
            d = c;
            c = b;
            b = a;
            a = temp1.wrapping_add(temp2);
        }

        h[0] = h[0].wrapping_add(a);
        h[1] = h[1].wrapping_add(b);
        h[2] = h[2].wrapping_add(c);
        h[3] = h[3].wrapping_add(d);
        h[4] = h[4].wrapping_add(e);
        h[5] = h[5].wrapping_add(f);
        h[6] = h[6].wrapping_add(g);
        h[7] = h[7].wrapping_add(hh);
    }

    let mut hex = String::with_capacity(64);
    for word in h {
        let bytes = word.to_be_bytes();
        for b in bytes {
            const HEX_DIGITS: &[u8; 16] = b"0123456789abcdef";
            hex.push(HEX_DIGITS[(b >> 4) as usize] as char);
            hex.push(HEX_DIGITS[(b & 0x0f) as usize] as char);
        }
    }
    hex
}

/// Authenticated peer context supplied by the host or local session boundary for `admit`.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct AuthenticatedPeer {
    pub peer_id: String,
    pub actor_id: String,
    #[serde(default)]
    pub authenticated: bool,
    #[serde(default)]
    pub last_accepted_nonce: u64,
}

impl AuthenticatedPeer {
    /// Creates an authenticated peer identity with an initial monotonic nonce watermark.
    pub fn new(
        peer_id: impl Into<String>,
        actor_id: impl Into<String>,
        last_accepted_nonce: u64,
    ) -> Self {
        Self {
            peer_id: peer_id.into(),
            actor_id: actor_id.into(),
            authenticated: true,
            last_accepted_nonce,
        }
    }
}

/// Envelope wrapping a raw resident intent payload with claimed actor identity,
/// monotonic nonce/sequence, current tick, and optional quote expiry tick.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct ResidentEnvelope {
    pub claimed_actor_id: String,
    pub nonce: u64,
    pub now_tick: u64,
    #[serde(default)]
    pub quote_expires_at_tick: Option<u64>,
    pub payload: Value,
}

/// Admission error returned by [`admit`] when rejecting spoofed identities,
/// non-monotonic nonces, expired quotes, or invalid wire payloads.
#[derive(Debug, Clone, PartialEq, Eq, Error)]
pub enum AdmissionError {
    #[error("peer is not authenticated: {0}")]
    UnauthenticatedPeer(String),
    #[error("spoofed identity: authenticated actor '{authenticated}' does not match claimed '{claimed}'")]
    SpoofedIdentity {
        authenticated: String,
        claimed: String,
    },
    #[error("non-monotonic nonce: last accepted {last_accepted}, received {received}")]
    NonMonotonicNonce { last_accepted: u64, received: u64 },
    #[error("quote expired at tick {expires_at_tick} (now_tick {now_tick})")]
    QuoteExpired { expires_at_tick: u64, now_tick: u64 },
    #[error("protocol validation failed: {0}")]
    Protocol(#[from] ResidentProtocolError),
}

impl AdmissionError {
    /// Returns a stable canonical rejection reason code.
    pub fn reason(&self) -> &'static str {
        match self {
            Self::UnauthenticatedPeer(_) => "unauthenticated_peer",
            Self::SpoofedIdentity { .. } => "spoofed_identity",
            Self::NonMonotonicNonce { .. } => "non_monotonic_nonce",
            Self::QuoteExpired { .. } => "quote_expired",
            Self::Protocol(err) => err.reason(),
        }
    }
}

/// Admits a resident envelope by validating authenticated peer identity against the
/// envelope's claimed actor identity, verifying monotonic nonce progression, checking
/// quote expiry ticks, and validating the inner wire payload via [`read_resident_intent`].
pub fn admit(
    peer: &AuthenticatedPeer,
    envelope: &ResidentEnvelope,
) -> Result<ResidentIntent, AdmissionError> {
    if !peer.authenticated
        || validate_token_id(&peer.peer_id, "peer_id").is_err()
        || validate_token_id(&peer.actor_id, "actor_id").is_err()
    {
        return Err(AdmissionError::UnauthenticatedPeer(peer.peer_id.clone()));
    }

    if envelope.claimed_actor_id != peer.actor_id {
        return Err(AdmissionError::SpoofedIdentity {
            authenticated: peer.actor_id.clone(),
            claimed: envelope.claimed_actor_id.clone(),
        });
    }

    if envelope.nonce <= peer.last_accepted_nonce {
        return Err(AdmissionError::NonMonotonicNonce {
            last_accepted: peer.last_accepted_nonce,
            received: envelope.nonce,
        });
    }

    if let Some(expires_at_tick) = envelope.quote_expires_at_tick {
        if envelope.now_tick >= expires_at_tick {
            return Err(AdmissionError::QuoteExpired {
                expires_at_tick,
                now_tick: envelope.now_tick,
            });
        }
    }

    let intent = read_resident_intent(&envelope.payload)?;
    Ok(intent)
}

/// Admits a resident envelope via [`admit`] and advances `peer.last_accepted_nonce`
/// only when admission succeeds.
pub fn admit_and_advance(
    peer: &mut AuthenticatedPeer,
    envelope: &ResidentEnvelope,
) -> Result<ResidentIntent, AdmissionError> {
    let intent = admit(peer, envelope)?;
    peer.last_accepted_nonce = envelope.nonce;
    Ok(intent)
}
