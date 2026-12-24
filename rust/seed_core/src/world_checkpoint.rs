//! Unified world checkpoint barrier (`barrier(tick) -> Result<WorldCheckpoint, CheckpointError>`)
//! aggregating active/dormant regions, in-transit fluid mass (integer mg), combat,
//! delayed casts, relationships, commodities, leases, RNG cursors, transfer watermarks,
//! and isolated private event lanes with canonical integrity digesting
//! (Blueprint §3.4, Seat 317A).

use crate::dormant_region::DormantRegionState;
use crate::fluid_container::{FluidLedger, FluidLedgerStateSnapshot};
use crate::region_transfer::RegionTransferLedger;
use crate::save_codec::{
    decode_native, sha256_bytes, sha256_hex, NativeSaveDocument, SaveCodecError,
};
use crc32fast::Hasher as Crc32Hasher;
use serde::{Deserialize, Serialize};
use std::collections::BTreeMap;
use std::fs::{self, File, OpenOptions};
use std::io::{self, Write};
use std::path::{Path, PathBuf};
use std::sync::atomic::{AtomicU64, Ordering};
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

const RING_MAGIC: &[u8] = b"SEEDCP1";
const RING_HEADER_BYTES: usize = 39;
static NEXT_TEMP: AtomicU64 = AtomicU64::new(0);

#[derive(Debug, Clone, PartialEq, Eq)]
pub enum SaveSlot {
    Latest,
    Autosave,
    Manual(String),
}

impl SaveSlot {
    pub fn parse(name: &str) -> Result<Self, CheckpointIoError> {
        let slot = match name {
            "checkpoint_latest" => Self::Latest,
            "autosave" => Self::Autosave,
            _ => Self::Manual(name.to_owned()),
        };
        slot.file_name()?;
        Ok(slot)
    }

    fn file_name(&self) -> Result<String, CheckpointIoError> {
        match self {
            Self::Latest => Ok("checkpoint_latest.seed".into()),
            Self::Autosave => Ok("autosave.seed".into()),
            Self::Manual(name)
                if !matches!(
                    name.as_str(),
                    "checkpoint_prev" | "checkpoint_latest" | "autosave"
                ) && !name.is_empty()
                    && name.len() <= 64
                    && name.bytes().all(|byte| {
                        byte.is_ascii_alphanumeric() || matches!(byte, b'-' | b'_')
                    }) =>
            {
                Ok(format!("manual_{name}.seed"))
            }
            Self::Manual(_) => Err(CheckpointIoError::InvalidSlot),
        }
    }
}

#[derive(Debug, Error)]
pub enum CheckpointIoError {
    #[error("invalid save slot")]
    InvalidSlot,
    #[error("checkpoint sequence exhausted")]
    SequenceExhausted,
    #[error("checkpoint belongs to world seed {actual}, expected {expected}")]
    WrongWorld { expected: u64, actual: u64 },
    #[error("{0}")]
    Codec(#[from] SaveCodecError),
    #[error("{0}")]
    Io(#[from] io::Error),
}

impl CheckpointIoError {
    fn reason(&self) -> &'static str {
        match self {
            Self::Io(err) if err.kind() == io::ErrorKind::NotFound => "missing",
            Self::Io(_) => "io_error",
            Self::Codec(
                SaveCodecError::Sha256Mismatch { .. } | SaveCodecError::Fnv1aMismatch { .. },
            ) => "checksum_mismatch",
            Self::Codec(
                SaveCodecError::TruncatedInput | SaveCodecError::PayloadLengthMismatch { .. },
            ) => "truncated_or_wrong_length",
            Self::Codec(_) => "invalid_save",
            Self::WrongWorld { .. } => "wrong_world",
            Self::InvalidSlot => "invalid_slot",
            Self::SequenceExhausted => "sequence_exhausted",
        }
    }
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize)]
pub struct CheckpointReceipt {
    pub slot: String,
    pub sequence: u64,
    pub world_seed: u64,
    pub sha256: String,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize)]
pub struct CheckpointDiagnostic {
    pub slot: String,
    pub reason: &'static str,
    pub error: String,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize)]
pub struct RecoveryReport {
    pub selected: Option<CheckpointReceipt>,
    pub recovered: bool,
    pub diagnostics: Vec<CheckpointDiagnostic>,
}

#[derive(Debug)]
pub struct RecoveryResult {
    pub report: RecoveryReport,
    pub bytes: Option<Vec<u8>>,
}

struct VerifiedRecord {
    receipt: CheckpointReceipt,
    bytes: Vec<u8>,
}

/// Files in one directory belong to one world. An OS lock serializes writers
/// and keeps readers from observing a rotation in progress. The lock releases on exit.
pub struct CheckpointRing {
    directory: PathBuf,
}

impl CheckpointRing {
    pub fn new(directory: impl Into<PathBuf>) -> Self {
        Self {
            directory: directory.into(),
        }
    }

    fn lock(&self) -> io::Result<File> {
        fs::create_dir_all(&self.directory)?;
        let file = OpenOptions::new()
            .read(true)
            .write(true)
            .create(true)
            .truncate(false)
            .open(self.directory.join(".checkpoint.lock"))?;
        file.lock()?;
        Ok(file)
    }

    pub fn write(
        &self,
        slot: SaveSlot,
        bytes: &[u8],
    ) -> Result<CheckpointReceipt, CheckpointIoError> {
        let name = slot.file_name()?;
        let world_seed = validate_save(bytes)?;
        let _lock = self.lock()?;
        let mut last_sequence = 0;
        for entry in fs::read_dir(&self.directory)? {
            let entry = entry?;
            let filename = entry.file_name();
            let Some(existing) = filename.to_str().filter(|name| is_checkpoint_file(name)) else {
                continue;
            };
            match self.read_record(existing, Some(world_seed)) {
                Ok(record) => last_sequence = last_sequence.max(record.receipt.sequence),
                Err(CheckpointIoError::Codec(_)) => {}
                Err(err) => return Err(err),
            }
        }
        let sequence = last_sequence
            .checked_add(1)
            .ok_or(CheckpointIoError::SequenceExhausted)?;
        let record = encode_record(sequence, bytes);
        let latest = self.directory.join(&name);
        let pending = stage_file(&latest, &record)?;
        let verified = read_record(&pending.path, &name, Some(world_seed))?;
        if slot == SaveSlot::Latest {
            // Never rotate corrupt data over a healthy previous checkpoint.
            match self.read_record(&name, Some(world_seed)) {
                Ok(previous) => {
                    let backup = self.directory.join("checkpoint_prev.seed");
                    let bytes = encode_record(previous.receipt.sequence, &previous.bytes);
                    let pending = stage_file(&backup, &bytes)?;
                    read_record(&pending.path, "checkpoint_prev.seed", Some(world_seed))?;
                    pending.activate(&backup)?;
                }
                Err(CheckpointIoError::Codec(_)) => {}
                Err(CheckpointIoError::Io(err)) if err.kind() == io::ErrorKind::NotFound => {}
                Err(err) => return Err(err),
            }
        }
        pending.activate(&latest)?;
        Ok(verified.receipt)
    }

    /// Load a named manual slot exactly or recover the newest healthy rolling checkpoint.
    pub fn load(
        &self,
        slot: SaveSlot,
        expected_seed: Option<u64>,
    ) -> Result<RecoveryResult, CheckpointIoError> {
        let name = slot.file_name()?;
        let _lock = self.lock()?;
        let candidates: Vec<&str> = if slot == SaveSlot::Latest {
            vec![
                "checkpoint_latest.seed",
                "autosave.seed",
                "checkpoint_prev.seed",
            ]
        } else if slot == SaveSlot::Autosave {
            vec![
                "autosave.seed",
                "checkpoint_latest.seed",
                "checkpoint_prev.seed",
            ]
        } else {
            vec![&name]
        };
        let mut selected: Option<VerifiedRecord> = None;
        let mut diagnostics = Vec::new();
        for candidate in candidates {
            match self.read_record(candidate, expected_seed) {
                Ok(record)
                    if selected
                        .as_ref()
                        .is_none_or(|old| record.receipt.sequence > old.receipt.sequence) =>
                {
                    selected = Some(record);
                }
                Ok(_) => {}
                Err(err) => diagnostics.push(CheckpointDiagnostic {
                    slot: slot_label(candidate),
                    reason: err.reason(),
                    error: err.to_string(),
                }),
            }
        }
        let recovered = selected.is_some()
            && diagnostics
                .iter()
                .any(|failure| failure.slot == slot_label(&name));
        let (receipt, bytes) = match selected {
            Some(record) => (Some(record.receipt), Some(record.bytes)),
            None => (None, None),
        };
        Ok(RecoveryResult {
            report: RecoveryReport {
                selected: receipt,
                recovered,
                diagnostics,
            },
            bytes,
        })
    }

    fn read_record(
        &self,
        name: &str,
        expected_seed: Option<u64>,
    ) -> Result<VerifiedRecord, CheckpointIoError> {
        read_record(&self.directory.join(name), name, expected_seed)
    }
}

fn slot_label(file_name: &str) -> String {
    let stem = file_name.strip_suffix(".seed").unwrap_or(file_name);
    stem.strip_prefix("manual_").unwrap_or(stem).to_owned()
}

fn is_checkpoint_file(name: &str) -> bool {
    matches!(
        name,
        "checkpoint_latest.seed" | "checkpoint_prev.seed" | "autosave.seed"
    ) || name.starts_with("manual_") && name.ends_with(".seed")
}

fn validate_save(bytes: &[u8]) -> Result<u64, SaveCodecError> {
    let document = decode_native(bytes)?;
    verify_save_document(&document)
}

/// Validate a SEED4 document before it can become a checkpoint candidate.
pub fn verify_save_document(document: &NativeSaveDocument) -> Result<u64, SaveCodecError> {
    let continuity = document
        .continuity()?
        .ok_or(SaveCodecError::MissingField("continuity"))?;
    if document.source_magic == "seed_session_json" || document.session_snapshot_json().is_some() {
        document.restore_session()?;
    }
    Ok(continuity.world_seed)
}

fn encode_record(sequence: u64, bytes: &[u8]) -> Vec<u8> {
    let mut body = Vec::with_capacity(8 + bytes.len());
    body.extend_from_slice(&sequence.to_be_bytes());
    body.extend_from_slice(bytes);
    let mut record = Vec::with_capacity(RING_HEADER_BYTES + body.len());
    record.extend_from_slice(RING_MAGIC);
    record.extend_from_slice(&sha256_bytes(&body));
    record.extend_from_slice(&body);
    record
}

fn read_record(
    path: &Path,
    name: &str,
    expected_seed: Option<u64>,
) -> Result<VerifiedRecord, CheckpointIoError> {
    let raw = fs::read(path)?;
    if raw.len() < RING_HEADER_BYTES + 8 {
        return Err(SaveCodecError::TruncatedInput.into());
    }
    if !raw.starts_with(RING_MAGIC) {
        return Err(SaveCodecError::UnknownMagic("checkpoint record".into()).into());
    }
    let digest = &raw[RING_MAGIC.len()..RING_HEADER_BYTES];
    let body = &raw[RING_HEADER_BYTES..];
    let actual = sha256_bytes(body);
    if digest != actual {
        return Err(SaveCodecError::Sha256Mismatch {
            expected: digest.iter().map(|byte| format!("{byte:02x}")).collect(),
            actual: sha256_hex(body),
        }
        .into());
    }
    let (sequence, bytes) = body.split_first_chunk::<8>().expect("length checked");
    let sequence = u64::from_be_bytes(*sequence);
    if sequence == 0 {
        return Err(SaveCodecError::InvalidState("checkpoint sequence".into()).into());
    }
    let world_seed = validate_save(bytes)?;
    if let Some(expected) = expected_seed {
        if expected != world_seed {
            return Err(CheckpointIoError::WrongWorld {
                expected,
                actual: world_seed,
            });
        }
    }
    Ok(VerifiedRecord {
        receipt: CheckpointReceipt {
            slot: slot_label(name),
            sequence,
            world_seed,
            sha256: sha256_hex(bytes),
        },
        bytes: bytes.to_vec(),
    })
}

struct PendingFile {
    path: PathBuf,
}

impl PendingFile {
    fn activate(self, destination: &Path) -> io::Result<()> {
        fs::rename(&self.path, destination)?;
        // Persist the directory entry after the file contents have reached storage.
        #[cfg(unix)]
        File::open(parent_dir(destination)?)?.sync_all()?;
        Ok(())
    }
}

impl Drop for PendingFile {
    fn drop(&mut self) {
        let _ = fs::remove_file(&self.path);
    }
}

fn parent_dir(path: &Path) -> io::Result<&Path> {
    path.parent()
        .filter(|dir| !dir.as_os_str().is_empty())
        .ok_or(io::ErrorKind::InvalidInput.into())
}

fn stage_file(destination: &Path, data: &[u8]) -> io::Result<PendingFile> {
    let parent = parent_dir(destination)?;
    fs::create_dir_all(parent)?;
    let name = destination.file_name().ok_or(io::ErrorKind::InvalidInput)?;
    loop {
        let mut temporary = name.to_os_string();
        let nonce = NEXT_TEMP.fetch_add(1, Ordering::Relaxed);
        temporary.push(format!(".{}.{nonce}.tmp", std::process::id()));
        let path = parent.join(temporary);
        let mut file = match OpenOptions::new().create_new(true).write(true).open(&path) {
            Ok(file) => file,
            Err(err) if err.kind() == io::ErrorKind::AlreadyExists => continue,
            Err(err) => return Err(err),
        };
        let pending = PendingFile { path };
        let result = file.write_all(data).and_then(|()| file.sync_all());
        drop(file);
        result?;
        return Ok(pending);
    }
}

/// Backward-compatible raw JSON save replacement with exact temp-file readback.
pub fn write_verified_bytes(path: &Path, bytes: &[u8]) -> io::Result<()> {
    let pending = stage_file(path, bytes)?;
    if fs::read(&pending.path)? != bytes {
        return Err(io::Error::new(
            io::ErrorKind::InvalidData,
            "temporary save readback mismatch",
        ));
    }
    pending.activate(path)
}
