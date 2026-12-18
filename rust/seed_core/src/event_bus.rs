//! Deterministic world event bus with monotonic sequence numbering,
//! canonical logical ordering, and audience-scoped projection filtering.

use crate::entity::EntityId;
use serde::{Deserialize, Serialize};

/// Visibility audience separating public world broadcasts, actor-private receipts,
/// and host-private audit records.
#[derive(Debug, Clone, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(tag = "kind", content = "actor_id", rename_all = "snake_case")]
pub enum Audience {
    Public,
    Private(String),
    Host,
}

impl Default for Audience {
    fn default() -> Self {
        Self::Public
    }
}

impl Audience {
    /// Returns `true` if `event_audience` belongs strictly to `self`.
    pub fn matches_strict(&self, event_audience: &Self) -> bool {
        self == event_audience
    }
}

/// Deterministic event record ordered by `(tick, priority, domain, entity_key, seq)`.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct WorldEvent {
    pub seq: u64,
    pub tick: u64,
    #[serde(default)]
    pub priority: u32,
    #[serde(default)]
    pub domain: String,
    pub kind: String,
    pub actor_id: Option<EntityId>,
    #[serde(default)]
    pub entity_key: String,
    #[serde(default)]
    pub audience: Audience,
    pub payload_json: String,
}

impl WorldEvent {
    /// Deterministic ordering comparator:
    /// logical time (`tick`) -> stable priority -> domain -> entity -> sequence number.
    pub fn cmp_deterministic(&self, other: &Self) -> std::cmp::Ordering {
        self.tick
            .cmp(&other.tick)
            .then_with(|| self.priority.cmp(&other.priority))
            .then_with(|| self.domain.cmp(&other.domain))
            .then_with(|| self.entity_key.cmp(&other.entity_key))
            .then_with(|| self.seq.cmp(&other.seq))
    }
}

#[derive(Debug, Clone, Default, Serialize, Deserialize)]
pub struct WorldEventBus {
    next_seq: u64,
    events: Vec<WorldEvent>,
}

impl WorldEventBus {
    pub fn new() -> Self {
        Self::default()
    }

    /// Append a new public event to the bus and return its monotonically increasing sequence number.
    pub fn push(
        &mut self,
        tick: u64,
        kind: impl Into<String>,
        actor_id: Option<EntityId>,
        payload_json: impl Into<String>,
    ) -> u64 {
        let entity_key = actor_id.map(|id| id.0.to_string()).unwrap_or_default();
        self.push_with_meta(
            tick,
            0,
            "",
            kind,
            actor_id,
            entity_key,
            Audience::Public,
            payload_json,
        )
    }

    /// Append a new event with explicit priority, domain, entity key, and audience.
    #[allow(clippy::too_many_arguments)]
    pub fn push_with_meta(
        &mut self,
        tick: u64,
        priority: u32,
        domain: impl Into<String>,
        kind: impl Into<String>,
        actor_id: Option<EntityId>,
        entity_key: impl Into<String>,
        audience: Audience,
        payload_json: impl Into<String>,
    ) -> u64 {
        self.next_seq = self.next_seq.saturating_add(1);
        let seq = self.next_seq;
        self.events.push(WorldEvent {
            seq,
            tick,
            priority,
            domain: domain.into(),
            kind: kind.into(),
            actor_id,
            entity_key: entity_key.into(),
            audience,
            payload_json: payload_json.into(),
        });
        seq
    }

    /// Deterministically sort buffered events in-place by
    /// `(tick, priority, domain, entity_key, seq)`.
    pub fn sort_deterministic(&mut self) {
        self.events.sort_by(WorldEvent::cmp_deterministic);
    }

    /// Return a deterministically sorted snapshot of all buffered events.
    pub fn ordered_events(&self) -> Vec<WorldEvent> {
        let mut ordered = self.events.clone();
        ordered.sort_by(WorldEvent::cmp_deterministic);
        ordered
    }

    /// Project buffered events strictly for `who` after `cursor` (`seq > cursor`),
    /// sorted deterministically. Public never sees Private or Host; Private(A)
    /// never sees Private(B) or Host; Host sees only Host records.
    pub fn project(&self, who: &Audience, cursor: u64) -> Vec<WorldEvent> {
        let mut projected: Vec<WorldEvent> = self
            .events
            .iter()
            .filter(|ev| ev.seq > cursor && who.matches_strict(&ev.audience))
            .cloned()
            .collect();
        projected.sort_by(WorldEvent::cmp_deterministic);
        projected
    }

    /// Drain all currently buffered events in FIFO order while preserving `next_seq`.
    pub fn drain(&mut self) -> Vec<WorldEvent> {
        std::mem::take(&mut self.events)
    }

    /// Drain all buffered events sorted deterministically while preserving `next_seq`.
    pub fn drain_deterministic(&mut self) -> Vec<WorldEvent> {
        let mut drained = std::mem::take(&mut self.events);
        drained.sort_by(WorldEvent::cmp_deterministic);
        drained
    }

    /// Return up to the last `limit` buffered events in chronological order.
    pub fn recent(&self, limit: usize) -> &[WorldEvent] {
        let start = self.events.len().saturating_sub(limit);
        &self.events[start..]
    }

    /// Read-only view of all buffered events.
    pub fn all_events(&self) -> &[WorldEvent] {
        &self.events
    }

    pub fn len(&self) -> usize {
        self.events.len()
    }

    pub fn is_empty(&self) -> bool {
        self.events.is_empty()
    }

    pub fn next_seq(&self) -> u64 {
        self.next_seq
    }
}
