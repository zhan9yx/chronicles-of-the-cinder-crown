//! Unified world checkpoint barrier (`barrier(tick) -> Result<WorldCheckpoint, CheckpointError>`)
//! aggregating active/dormant regions, in-transit fluid mass (integer mg), combat,
//! delayed casts, relationships, commodities, leases, RNG cursors, transfer watermarks,
//! and isolated private event lanes with canonical integrity digesting
//! (Blueprint §3.4, Seat 317A).

use crate::dormant_region::DormantRegionState;
use crate::fluid_container::{FluidLedger, FluidLedgerStateSnapshot};
use crate::region_transfer::RegionTransferLedger;
use crc32fast::Hasher as Crc32Hasher;
use serde::{Deserialize, Serialize};
use std::collections::BTreeMap;
use thiserror::Error;

/// Current canonical schema version for `WorldCheckpoint`.
pub const WORLD_CHECKPOINT_SCHEMA_VERSION: u32 = 1;

/// Structured errors returned by checkpoint barrier capture and verification.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize, Error)]
pub enum CheckpointError {
    #[error("cannot capture checkpoint while {count} cross-region transfer(s) are uncommitted")]
    UncommittedTransferInFlight { count: usize },
    #[error("incompatible checkpoint schema: expected {expected}, got {actual}")]
    IncompatibleSchema { expected: u32, actual: u32 },
    #[error("checkpoint digest mismatch: expected '{expected}', computed '{actual}'")]
    DigestMismatch { expected: String, actual: String },
    #[error("non-monotonic barrier tick: last was {last_tick}, requested {requested_tick}")]
    NonMonotonicTick { last_tick: u64, requested_tick: u64 },
    #[error("invalid checkpoint field: {0}")]
    InvalidField(&'static str),
    #[error("failed to serialize checkpoint payload: {0}")]
    Serialization(String),
}

/// Active or dormant region summary captured at a checkpoint barrier.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct RegionSnapshotEntry {
    pub region_id: String,
    pub is_active: bool,
    pub revision: u64,
    pub dormant_state: Option<DormantRegionState>,
    pub entity_ids: Vec<String>,
}

/// In-transit fluid packet conserved in integer milligrams across region boundaries.
#[derive(Debug, Clone, PartialEq, Eq, PartialOrd, Ord, Serialize, Deserialize)]
pub struct FluidInTransitEntry {
    pub channel_id: String,
    pub from_region: String,
    pub to_region: String,
    pub mass_mg: u64,
    pub arrival_tick: u64,
}

/// Delayed spell or scheduled action carried cleanly across save/load and region boundaries.
#[derive(Debug, Clone, PartialEq, Eq, PartialOrd, Ord, Serialize, Deserialize)]
pub struct DelayedCastEntry {
    pub cast_id: String,
    pub caster_id: String,
    pub spell_id: String,
    pub region_id: String,
    pub trigger_tick: u64,
    pub cancelled: bool,
}

/// Active combat encounter state captured at a barrier.
#[derive(Debug, Clone, PartialEq, Eq, PartialOrd, Ord, Serialize, Deserialize)]
pub struct CombatSnapshotEntry {
    pub encounter_id: String,
    pub region_id: String,
    pub round: u32,
    pub active: bool,
}

/// Directed actor relationship state captured at a barrier.
#[derive(Debug, Clone, PartialEq, Eq, PartialOrd, Ord, Serialize, Deserialize)]
pub struct RelationshipEntry {
    pub actor_a: String,
    pub actor_b: String,
    pub affinity: i32,
}

/// Market commodity inventory and price state (integer minor currency) captured at a barrier.
#[derive(Debug, Clone, PartialEq, Eq, PartialOrd, Ord, Serialize, Deserialize)]
pub struct CommodityEntry {
    pub region_id: String,
    pub item_id: String,
    pub stock: u64,
    pub unit_price_minor: i64,
}

/// Active port/interaction lease captured at a barrier.
#[derive(Debug, Clone, PartialEq, Eq, PartialOrd, Ord, Serialize, Deserialize)]
pub struct LeaseSnapshotEntry {
    pub lease_id: u64,
    pub port_id: String,
    pub actor_id: String,
    pub expires_tick: u64,
}

/// Deterministic RNG state captured at a barrier.
#[derive(Debug, Clone, PartialEq, Eq, Default, Serialize, Deserialize)]
pub struct RngCheckpointState {
    pub world_seed: u64,
    pub stream_cursors: BTreeMap<String, u64>,
}

/// Actor-scoped private event entry restored strictly into its owning actor's lane.
#[derive(Debug, Clone, PartialEq, Eq, PartialOrd, Ord, Serialize, Deserialize)]
pub struct PrivateEventStreamEntry {
    pub actor_id: String,
    pub seq: u64,
    pub tick: u64,
    pub event_kind: String,
    pub payload_digest: String,
}

/// Live world state aggregate handed to [`barrier`] to produce an atomic [`WorldCheckpoint`].
#[derive(Debug, Clone, Default)]
pub struct WorldBarrierState {
    pub epoch: u64,
    pub last_barrier_tick: u64,
    pub regions: Vec<RegionSnapshotEntry>,
    pub fluid_in_transit: Vec<FluidInTransitEntry>,
    pub delayed_casts: Vec<DelayedCastEntry>,
    pub combats: Vec<CombatSnapshotEntry>,
    pub relationships: Vec<RelationshipEntry>,
    pub commodities: Vec<CommodityEntry>,
    pub leases: Vec<LeaseSnapshotEntry>,
    pub rng: RngCheckpointState,
    pub transfer_ledger: RegionTransferLedger,
    pub private_lanes: BTreeMap<String, Vec<PrivateEventStreamEntry>>,
}

/// Canonical, digest-verified world checkpoint guaranteed to contain zero half-transactions.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct WorldCheckpoint {
    pub schema_version: u32,
    pub tick: u64,
    pub epoch: u64,
    pub digest: String,
    pub regions: Vec<RegionSnapshotEntry>,
    pub fluid_in_transit: Vec<FluidInTransitEntry>,
    pub delayed_casts: Vec<DelayedCastEntry>,
    pub combats: Vec<CombatSnapshotEntry>,
    pub relationships: Vec<RelationshipEntry>,
    pub commodities: Vec<CommodityEntry>,
    pub leases: Vec<LeaseSnapshotEntry>,
    pub rng: RngCheckpointState,
    pub channel_watermarks: BTreeMap<String, u64>,
    pub private_lanes: BTreeMap<String, Vec<PrivateEventStreamEntry>>,
    pub total_fluid_mg: u64,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub fluid_ledger: Option<FluidLedgerStateSnapshot>,
}

/// Capture an atomic, canonical [`WorldCheckpoint`] at `tick`.
///
/// Enforces:
/// - Zero uncommitted cross-region transfers in flight (`UncommittedTransferInFlight`).
/// - Monotonic barrier ticks (`NonMonotonicTick`).
/// - Deterministic canonical ordering across all domain slices.
/// - Exact integer milligram fluid conservation summary (`total_fluid_mg`).
/// - Tamper-evident canonical digest (`digest`).
pub fn barrier(state: &WorldBarrierState, tick: u64) -> Result<WorldCheckpoint, CheckpointError> {
    if state.transfer_ledger.has_in_flight_transfers() {
        return Err(CheckpointError::UncommittedTransferInFlight {
            count: state.transfer_ledger.in_flight_count(),
        });
    }
    if tick < state.last_barrier_tick {
        return Err(CheckpointError::NonMonotonicTick {
            last_tick: state.last_barrier_tick,
            requested_tick: tick,
        });
    }

    let mut regions = state.regions.clone();
    for r in &mut regions {
        r.entity_ids.sort();
        r.entity_ids.dedup();
    }
    regions.sort_by(|a, b| a.region_id.cmp(&b.region_id));

    let mut fluid_in_transit = state.fluid_in_transit.clone();
    fluid_in_transit.sort();
    let total_fluid_mg = fluid_in_transit
        .iter()
        .fold(0u64, |acc, f| acc.saturating_add(f.mass_mg));

    let mut delayed_casts = state.delayed_casts.clone();
    delayed_casts.sort();

    let mut combats = state.combats.clone();
    combats.sort();

    let mut relationships = state.relationships.clone();
    relationships.sort();

    let mut commodities = state.commodities.clone();
    commodities.sort();

    let mut leases = state.leases.clone();
    leases.sort();

    let mut private_lanes = BTreeMap::new();
    for (actor_id, entries) in &state.private_lanes {
        if actor_id.trim().is_empty() {
            return Err(CheckpointError::InvalidField("private_lanes.actor_id"));
        }
        let mut sorted = entries.clone();
        sorted.sort_by(|a, b| a.tick.cmp(&b.tick).then_with(|| a.seq.cmp(&b.seq)));
        private_lanes.insert(actor_id.clone(), sorted);
    }

    let mut checkpoint = WorldCheckpoint {
        schema_version: WORLD_CHECKPOINT_SCHEMA_VERSION,
        tick,
        epoch: state.epoch,
        digest: String::new(),
        regions,
        fluid_in_transit,
        delayed_casts,
        combats,
        relationships,
        commodities,
        leases,
        rng: state.rng.clone(),
        channel_watermarks: state.transfer_ledger.channel_watermarks(),
        private_lanes,
        total_fluid_mg,
        fluid_ledger: None,
    };
    checkpoint.digest = compute_checkpoint_digest(&checkpoint)?;
    Ok(checkpoint)
}

/// Capture an atomic [`WorldCheckpoint`] that also embeds a complete lossless
/// [`FluidLedgerStateSnapshot`] (containers, sources, sinks, port bindings, and
/// cumulative inflow/outflow/overflow/evaporation accounts) into the signed digest.
pub fn barrier_with_fluid_ledger(
    state: &WorldBarrierState,
    fluid_ledger: &FluidLedger,
    tick: u64,
) -> Result<WorldCheckpoint, CheckpointError> {
    let mut checkpoint = barrier(state, tick)?;
    checkpoint.fluid_ledger = Some(fluid_ledger.to_state_snapshot());
    checkpoint.digest = compute_checkpoint_digest(&checkpoint)?;
    Ok(checkpoint)
}

/// Verify `cp` and restore its embedded [`FluidLedger`] if present.
pub fn restore_fluid_ledger(cp: &WorldCheckpoint) -> Result<Option<FluidLedger>, CheckpointError> {
    verify_checkpoint(cp)?;
    match &cp.fluid_ledger {
        Some(snap) => FluidLedger::from_state_snapshot(snap.clone())
            .map(Some)
            .map_err(|err| CheckpointError::Serialization(err.to_string())),
        None => Ok(None),
    }
}

/// Compute a deterministic canonical digest over all fields of `cp` except `cp.digest`.
pub fn compute_checkpoint_digest(cp: &WorldCheckpoint) -> Result<String, CheckpointError> {
    let mut normalized = cp.clone();
    normalized.digest = String::new();
    let bytes = serde_json::to_vec(&normalized)
        .map_err(|err| CheckpointError::Serialization(err.to_string()))?;

    let mut crc = Crc32Hasher::new();
    crc.update(&bytes);
    let crc32 = crc.finalize();

    let mut fnv: u64 = 0xcbf2_9ce4_8422_2325;
    for b in &bytes {
        fnv ^= u64::from(*b);
        fnv = fnv.wrapping_mul(0x0000_0100_0000_01b3);
    }

    Ok(format!("wcp_v1_{crc32:08x}{fnv:016x}"))
}

/// Strictly verify checkpoint schema version and canonical digest integrity.
pub fn verify_checkpoint(cp: &WorldCheckpoint) -> Result<(), CheckpointError> {
    if cp.schema_version != WORLD_CHECKPOINT_SCHEMA_VERSION {
        return Err(CheckpointError::IncompatibleSchema {
            expected: WORLD_CHECKPOINT_SCHEMA_VERSION,
            actual: cp.schema_version,
        });
    }
    let expected = compute_checkpoint_digest(cp)?;
    if cp.digest != expected {
        return Err(CheckpointError::DigestMismatch {
            expected,
            actual: cp.digest.clone(),
        });
    }
    Ok(())
}

/// Restore strictly `actor_id`'s isolated private event lane from a verified checkpoint.
/// Guarantees zero cross-actor private event leakage.
pub fn restore_private_lane(
    cp: &WorldCheckpoint,
    actor_id: &str,
) -> Result<Vec<PrivateEventStreamEntry>, CheckpointError> {
    verify_checkpoint(cp)?;
    let mut lane = cp
        .private_lanes
        .get(actor_id)
        .cloned()
        .unwrap_or_default();
    lane.retain(|entry| entry.actor_id == actor_id);
    Ok(lane)
}
