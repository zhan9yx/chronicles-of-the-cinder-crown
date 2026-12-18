//! Top-level deterministic simulation session aggregating clock, RNG, statuses,
//! dining receipts, event bus, atomic world, causal trace, region deltas, fluid ledger,
//! quests, economy, dormant regions, world generation, affinity, combat, party,
//! professions, and the unified §3.1/§3.3 transaction engine (`prepare`/`commit`/`restore_candidate`).

use crate::atomic::AtomicWorld;
use crate::causal_trace::CausalTrace;
use crate::clock::WorldClock;
use crate::combat::CombatEngine;
use crate::dormant_region::DormantRegionLedger;
use crate::economy::EconomyWorld;
use crate::entity::{DiningReceipt, DiningReceiptLog, EntityId, TargetRef};
use crate::event_bus::{Audience, WorldEvent, WorldEventBus};
use crate::fluid_container::{FluidContainer, FluidLedger};
use crate::kernel::{Reject, RejectCode, Scope};
use crate::party::RaidRoster;
use crate::personality::AffinityStore;
use crate::profession::ProfessionRoster;
use crate::quest::{QuestEngine, QuestTriggerEvent, QuestTriggerKind};
use crate::rng::SeedRng;
use crate::session_tx::{Command, Prepared, Principal, Receipt, SessionLifecycle, TxOp};
use crate::status::{StatusRegistry, StatusStore};
use crate::world_delta::{
    DeltaPatch, Projection, ProjectionPage, RegionDeltaOp, RegionDeltaStore, WorldDeltaLog,
    validate_public_op,
};
use crate::world_gen::WorldGen;
use serde::{Deserialize, Serialize};
use serde_json::Value;
use std::collections::BTreeMap;
use thiserror::Error;

/// Current canonical schema version for `SeedSession` JSON snapshots.
pub const SEED_SNAPSHOT_SCHEMA_VERSION: u32 = 1;

/// Session launch mode used to enforce snapshot and initialization policies.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
pub enum LaunchMode {
    New,
    Restore,
    Room,
}

/// Errors produced by snapshot serialization, restoration, and launch policy validation.
#[derive(Debug, Clone, PartialEq, Eq, Error)]
pub enum SeedSessionError {
    #[error("incompatible snapshot schema_version: expected {expected}, got {actual}")]
    IncompatibleSchemaVersion { expected: u32, actual: u32 },
    #[error("corrupted snapshot digest: expected '{expected}', computed '{actual}'")]
    CorruptedSnapshotDigest { expected: String, actual: String },
    #[error("failed to serialize seed session snapshot: {0}")]
    Serialization(String),
    #[error("failed to deserialize seed session snapshot: {0}")]
    Deserialization(String),
    #[error("failed to restore fluid ledger container: {0}")]
    InvalidFluidState(String),
    #[error("launch policy violation for mode {mode:?}: {reason}")]
    LaunchPolicyViolation { mode: LaunchMode, reason: String },
}

/// Verified metadata produced by [`LaunchPolicyCheck::validate_snapshot_json`].
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct LaunchPolicyReport {
    pub mode: LaunchMode,
    pub schema_version: u32,
    pub digest_crc32: String,
    pub world_seed: u64,
    pub tick: u64,
}

/// Policy guard enforcing schema version compatibility and CRC32 integrity on session launch.
#[derive(Debug, Clone, Copy, Default)]
pub struct LaunchPolicyCheck;

impl LaunchPolicyCheck {
    /// Validate a launch request for `mode`. `Restore` requires a valid snapshot payload;
    /// `New` and `Room` may optionally supply a snapshot (if present, it is verified strictly).
    pub fn check_launch(
        mode: LaunchMode,
        snapshot_json: Option<&str>,
    ) -> Result<Option<LaunchPolicyReport>, SeedSessionError> {
        match (mode, snapshot_json) {
            (LaunchMode::Restore, None) => Err(SeedSessionError::LaunchPolicyViolation {
                mode,
                reason: "restore launch mode requires a non-empty snapshot".to_string(),
            }),
            (_, Some(raw)) => Self::validate_snapshot_json(mode, raw).map(Some),
            (LaunchMode::New | LaunchMode::Room, None) => Ok(None),
        }
    }

    /// Parse and strictly validate a snapshot JSON string against `SEED_SNAPSHOT_SCHEMA_VERSION`
    /// and its CRC32 payload digest.
    pub fn validate_snapshot_json(
        mode: LaunchMode,
        json: &str,
    ) -> Result<LaunchPolicyReport, SeedSessionError> {
        let envelope = parse_and_verify_envelope(json)?;
        Ok(LaunchPolicyReport {
            mode,
            schema_version: envelope.schema_version,
            digest_crc32: envelope.digest_crc32,
            world_seed: envelope.payload.world_seed,
            tick: envelope.payload.clock.tick,
        })
    }
}

/// Serializable DTO for [`FluidLedger`], preserving all registered containers and ledger totals.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct FluidLedgerSnapshot {
    pub containers: Vec<FluidContainer>,
    pub total_injected_liters: f64,
    pub overflow_liters: f64,
    pub drained_liters: f64,
    pub evaporated_liters: f64,
}

impl FluidLedgerSnapshot {
    fn from_ledger(ledger: &FluidLedger) -> Self {
        Self {
            containers: ledger.containers().values().cloned().collect(),
            total_injected_liters: ledger.total_injected_liters(),
            overflow_liters: ledger.overflow_liters(),
            drained_liters: ledger.drained_liters(),
            evaporated_liters: ledger.evaporated_liters(),
        }
    }

    fn into_ledger(self) -> Result<FluidLedger, SeedSessionError> {
        let mut ledger = FluidLedger::new();
        for container in self.containers {
            ledger
                .register_container(container)
                .map_err(|err| SeedSessionError::InvalidFluidState(err.to_string()))?;
        }
        Ok(ledger)
    }
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
struct DedupRecord {
    actor_id: String,
    digest: String,
    receipt: Receipt,
}

fn default_running_lifecycle() -> SessionLifecycle {
    SessionLifecycle::Running
}

#[derive(Debug, Clone, Serialize, Deserialize)]
struct SeedSessionSnapshotPayload {
    world_seed: u64,
    clock: WorldClock,
    rng: SeedRng,
    status_registry: StatusRegistry,
    status_store: StatusStore,
    dining_receipts: DiningReceiptLog,
    event_bus: WorldEventBus,
    atomic_world: AtomicWorld,
    causal_trace: CausalTrace,
    region_deltas: RegionDeltaStore,
    fluid_ledger: FluidLedgerSnapshot,
    quest_engine: QuestEngine,
    economy: EconomyWorld,
    dormant_regions: DormantRegionLedger,
    world_gen: WorldGen,
    affinity_store: AffinityStore,
    combat: CombatEngine,
    raid_roster: RaidRoster,
    professions: ProfessionRoster,
    #[serde(default)]
    scope: Scope,
    #[serde(default)]
    revision: u64,
    #[serde(default = "default_running_lifecycle")]
    lifecycle: SessionLifecycle,
    #[serde(default)]
    world_deltas: WorldDeltaLog,
    #[serde(default)]
    tx_dedup: BTreeMap<String, DedupRecord>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
struct SeedSessionSnapshotEnvelope {
    schema_version: u32,
    digest_crc32: String,
    payload: SeedSessionSnapshotPayload,
}

#[derive(Debug, Deserialize)]
#[serde(tag = "cmd", rename_all = "snake_case")]
enum SessionCommand {
    Step {
        dt_ms: u32,
    },
    ApplyStatus {
        entity_id: u64,
        status_id: String,
        #[serde(default)]
        duration_ticks: Option<u64>,
        #[serde(default = "default_potency")]
        potency: f32,
    },
    RecordDining {
        command_id: String,
        serving_id: String,
        source: String,
        payload_digest: String,
        applied_dish_count: u32,
    },
    AcceptQuest {
        quest_id: String,
    },
    TriggerQuestEvent {
        kind: QuestTriggerKind,
        target: String,
    },
    LongRest {
        region_id: String,
        days: u64,
    },
    QuerySummary,
}

fn default_potency() -> f32 {
    1.0
}

/// Authoritative deterministic simulation session for Chronicles of the Cinder Crown.
#[derive(Debug, Clone)]
pub struct SeedSession {
    pub world_seed: u64,
    pub clock: WorldClock,
    pub rng: SeedRng,
    pub status_registry: StatusRegistry,
    pub status_store: StatusStore,
    pub dining_receipts: DiningReceiptLog,
    pub event_bus: WorldEventBus,
    pub atomic_world: AtomicWorld,
    pub causal_trace: CausalTrace,
    pub region_deltas: RegionDeltaStore,
    pub fluid_ledger: FluidLedger,
    pub quest_engine: QuestEngine,
    pub economy: EconomyWorld,
    pub dormant_regions: DormantRegionLedger,
    pub world_gen: WorldGen,
    pub affinity_store: AffinityStore,
    pub combat: CombatEngine,
    pub raid_roster: RaidRoster,
    pub professions: ProfessionRoster,
    pub scope: Scope,
    pub revision: u64,
    pub lifecycle: SessionLifecycle,
    pub world_deltas: WorldDeltaLog,
    tx_dedup: BTreeMap<String, DedupRecord>,
    save_in_progress: bool,
}

impl SeedSession {
    /// Initialize a fresh deterministic session from a 64-bit world seed.
    pub fn new_from_seed(seed: u64) -> Self {
        Self {
            world_seed: seed,
            clock: WorldClock::default(),
            rng: SeedRng::from_seed(seed),
            status_registry: StatusRegistry::with_builtin_rules(),
            status_store: StatusStore::new(),
            dining_receipts: DiningReceiptLog::new(),
            event_bus: WorldEventBus::new(),
            atomic_world: AtomicWorld::new(),
            causal_trace: CausalTrace::default(),
            region_deltas: RegionDeltaStore::new(),
            fluid_ledger: FluidLedger::new(),
            quest_engine: QuestEngine::with_vertical_slice_defaults(),
            economy: EconomyWorld::default(),
            dormant_regions: DormantRegionLedger::new(),
            world_gen: WorldGen::new(seed, [0, 0], 48),
            affinity_store: AffinityStore::default(),
            combat: CombatEngine::default(),
            raid_roster: RaidRoster::default(),
            professions: ProfessionRoster::default(),
            scope: Scope::new(format!("world_{seed:016x}"), 0, 0, "default_region", 1),
            revision: 0,
            lifecycle: SessionLifecycle::Running,
            world_deltas: WorldDeltaLog::new(),
            tx_dedup: BTreeMap::new(),
            save_in_progress: false,
        }
    }

    /// Enter the save-in-progress guard so reentrant `prepare`/`commit`/`restore_candidate`
    /// calls fail closed with `RejectCode::Unavailable`.
    pub fn begin_save_guard(&mut self) -> Result<(), Reject> {
        if self.save_in_progress {
            return Err(Reject::new(
                RejectCode::Unavailable,
                "session.save_in_progress",
                self.revision,
                true,
            ));
        }
        self.save_in_progress = true;
        Ok(())
    }

    /// Release the save-in-progress guard.
    pub fn end_save_guard(&mut self) {
        self.save_in_progress = false;
    }

    /// Returns `true` while a snapshot capture or restore guard is active.
    pub fn is_save_in_progress(&self) -> bool {
        self.save_in_progress
    }

    /// Transition the session lifecycle according to Blueprint §3.1 state machine rules.
    pub fn transition_lifecycle(&mut self, next: SessionLifecycle) -> Result<(), Reject> {
        if !self.lifecycle.can_transition_to(next) {
            return Err(Reject::new(
                RejectCode::Unavailable,
                "session.lifecycle",
                self.revision,
                false,
            ));
        }
        self.lifecycle = next;
        Ok(())
    }

    /// Read-only transaction preflight (Blueprint §3.1 / §3.3 `204A`).
    ///
    /// Strictly validates schema, epoch, scope, revision, authority/capabilities,
    /// duplicate `command_id`, and `PayloadConflict` without mutating RNG, leases,
    /// world state, or the event bus.
    pub fn prepare(&self, principal: &Principal, cmd: &Command) -> Result<Prepared, Reject> {
        if self.save_in_progress {
            return Err(Reject::new(
                RejectCode::Unavailable,
                "session.save_in_progress",
                self.revision,
                true,
            ));
        }
        if self.lifecycle != SessionLifecycle::Running {
            return Err(Reject::new(
                RejectCode::Unavailable,
                "session.lifecycle",
                self.revision,
                true,
            ));
        }

        // 1. Schema validation
        if cmd.v != 1 {
            return Err(Reject::new(
                RejectCode::InvalidSchema,
                "command.v",
                self.revision,
                false,
            ));
        }
        if cmd.command_id.trim().is_empty() {
            return Err(Reject::new(
                RejectCode::InvalidSchema,
                "command.command_id",
                self.revision,
                false,
            ));
        }
        if cmd.kind.trim().is_empty() {
            return Err(Reject::new(
                RejectCode::InvalidSchema,
                "command.kind",
                self.revision,
                false,
            ));
        }
        if principal.actor_id.trim().is_empty() {
            return Err(Reject::new(
                RejectCode::InvalidSchema,
                "principal.actor_id",
                self.revision,
                false,
            ));
        }
        let digest = cmd.canonical_digest()?;

        // 2. Epoch fence
        if principal.session_epoch != self.scope.epoch || cmd.scope.epoch != self.scope.epoch {
            return Err(Reject::new(
                RejectCode::StaleEpoch,
                "scope.epoch",
                self.revision,
                false,
            ));
        }

        // 3. Scope fence (prevents cross-world / cross-region / cross-domain mutations)
        if cmd.scope.world != self.scope.world
            || cmd.scope.domain != self.scope.domain
            || cmd.scope.floor != self.scope.floor
            || cmd.scope.region != self.scope.region
        {
            return Err(Reject::new(
                RejectCode::ScopeMismatch,
                "command.scope",
                self.revision,
                false,
            ));
        }

        // 4. Authority and capability gate
        let is_read_only_kind = cmd.kind == "query_summary";
        if principal.is_guest() && !is_read_only_kind {
            return Err(Reject::new(
                RejectCode::NotAuthorized,
                "principal.role",
                self.revision,
                false,
            ));
        }
        if !principal.is_host() && !is_read_only_kind && !principal.has_capability(&cmd.kind) {
            return Err(Reject::new(
                RejectCode::NotAuthorized,
                "principal.capabilities",
                self.revision,
                false,
            ));
        }

        // 5. Idempotency and payload-conflict check
        if let Some(existing) = self.tx_dedup.get(&cmd.command_id) {
            if existing.actor_id != principal.actor_id {
                return Err(Reject::new(
                    RejectCode::NotAuthorized,
                    "command.command_id",
                    self.revision,
                    false,
                ));
            }
            if existing.digest != digest {
                return Err(Reject::new(
                    RejectCode::PayloadConflict,
                    "command.body",
                    self.revision,
                    false,
                ));
            }
            return Ok(Prepared {
                scope: cmd.scope.clone(),
                actor_id: principal.actor_id.clone(),
                command_id: cmd.command_id.clone(),
                digest,
                expected_rev: cmd.expected_rev,
                read_set: vec![
                    ("session.revision".to_string(), self.revision),
                    ("scope.epoch".to_string(), self.scope.epoch),
                ],
                ops: Vec::new(),
                reservations: Vec::new(),
                events: vec!["tx_replay".to_string()],
            });
        }

        // 6. Optimistic revision check for fresh commands
        if cmd.expected_rev != self.revision {
            return Err(Reject::new(
                RejectCode::StaleRevision,
                "command.expected_rev",
                self.revision,
                true,
            ));
        }

        // 7. Read-only command body validation and op staging
        let (ops, reservations, events) = self.build_prepared_ops(principal, cmd)?;

        Ok(Prepared {
            scope: cmd.scope.clone(),
            actor_id: principal.actor_id.clone(),
            command_id: cmd.command_id.clone(),
            digest,
            expected_rev: cmd.expected_rev,
            read_set: vec![
                ("session.revision".to_string(), self.revision),
                ("scope.epoch".to_string(), self.scope.epoch),
                ("clock.tick".to_string(), self.clock.tick),
            ],
            ops,
            reservations,
            events,
        })
    }

    /// Authoritative single commit point (Blueprint §3.1 / §3.3 `204A`).
    ///
    /// Re-verifies the entire `read_set`, epoch, scope, and revision. Duplicate commands
    /// with the same `(actor_id, command_id, digest)` return the original private receipt
    /// without mutating state; same `command_id` with a different digest is rejected with
    /// `PayloadConflict`. Any failure leaves RNG, leases, world state, and event bus untouched.
    pub fn commit(&mut self, prepared: Prepared) -> Result<Receipt, Reject> {
        if self.save_in_progress {
            return Err(Reject::new(
                RejectCode::Unavailable,
                "session.save_in_progress",
                self.revision,
                true,
            ));
        }
        if self.lifecycle != SessionLifecycle::Running {
            return Err(Reject::new(
                RejectCode::Unavailable,
                "session.lifecycle",
                self.revision,
                true,
            ));
        }
        if prepared.scope.epoch != self.scope.epoch {
            return Err(Reject::new(
                RejectCode::StaleEpoch,
                "prepared.scope.epoch",
                self.revision,
                false,
            ));
        }
        if prepared.scope != self.scope {
            return Err(Reject::new(
                RejectCode::ScopeMismatch,
                "prepared.scope",
                self.revision,
                false,
            ));
        }

        // Idempotent replay / payload-conflict check
        if let Some(existing) = self.tx_dedup.get(&prepared.command_id) {
            if existing.actor_id != prepared.actor_id {
                return Err(Reject::new(
                    RejectCode::NotAuthorized,
                    "prepared.command_id",
                    self.revision,
                    false,
                ));
            }
            if existing.digest != prepared.digest {
                return Err(Reject::new(
                    RejectCode::PayloadConflict,
                    "prepared.digest",
                    self.revision,
                    false,
                ));
            }
            return Ok(existing.receipt.clone());
        }

        // Re-verify revision and full read_set before applying any op
        if prepared.expected_rev != self.revision {
            return Err(Reject::new(
                RejectCode::StaleRevision,
                "prepared.expected_rev",
                self.revision,
                true,
            ));
        }
        for (key, expected_val) in &prepared.read_set {
            match key.as_str() {
                "session.revision" if *expected_val != self.revision => {
                    return Err(Reject::new(
                        RejectCode::StaleRevision,
                        "read_set.session.revision",
                        self.revision,
                        true,
                    ));
                }
                "scope.epoch" if *expected_val != self.scope.epoch => {
                    return Err(Reject::new(
                        RejectCode::StaleEpoch,
                        "read_set.scope.epoch",
                        self.revision,
                        false,
                    ));
                }
                "clock.tick" if *expected_val != self.clock.tick => {
                    return Err(Reject::new(
                        RejectCode::StaleRevision,
                        "read_set.clock.tick",
                        self.revision,
                        true,
                    ));
                }
                _ => {}
            }
        }

        // Stage into an isolated clone so any mid-transaction failure leaves `self` untouched.
        let before_rev = self.revision;
        let mut staged = self.clone();
        let mut op_results: Vec<Value> = Vec::with_capacity(prepared.ops.len());
        let mut patches: Vec<DeltaPatch> = Vec::new();

        for op in &prepared.ops {
            let (result_val, patch_opt) = staged.apply_tx_op(op, before_rev)?;
            op_results.push(result_val);
            if let Some(patch) = patch_opt {
                patches.push(patch);
            }
        }

        let after_rev = before_rev.saturating_add(1);
        staged.revision = after_rev;
        let now_tick = staged.clock.tick;

        let private_payload = Some(serde_json::json!({
            "command_id": prepared.command_id,
            "actor_id": prepared.actor_id,
            "before_rev": before_rev,
            "after_rev": after_rev,
            "results": op_results,
        }));

        // Emit audience-separated events: Public, Private(actor), and Host
        let public_payload = serde_json::json!({
            "command_id": prepared.command_id,
            "rev": after_rev,
            "events": prepared.events,
        })
        .to_string();
        let public_seq = staged.event_bus.push_with_meta(
            now_tick,
            10,
            "session_tx",
            "tx_committed",
            None,
            format!("rev:{after_rev}"),
            Audience::Public,
            public_payload.clone(),
        );

        let private_payload_str = private_payload
            .as_ref()
            .and_then(|v| serde_json::to_string(v).ok())
            .unwrap_or_else(|| "{}".to_string());
        let private_seq = staged.event_bus.push_with_meta(
            now_tick,
            20,
            "session_tx",
            "tx_receipt",
            None,
            prepared.actor_id.clone(),
            Audience::Private(prepared.actor_id.clone()),
            private_payload_str.clone(),
        );

        let host_payload_str = serde_json::json!({
            "command_id": prepared.command_id,
            "actor_id": prepared.actor_id,
            "digest": prepared.digest,
            "before_rev": before_rev,
            "after_rev": after_rev,
        })
        .to_string();
        let host_seq = staged.event_bus.push_with_meta(
            now_tick,
            30,
            "session_tx",
            "tx_audit",
            None,
            prepared.command_id.clone(),
            Audience::Host,
            host_payload_str.clone(),
        );

        let delta_events = vec![
            WorldEvent {
                seq: public_seq,
                tick: now_tick,
                priority: 10,
                domain: "session_tx".to_string(),
                kind: "tx_committed".to_string(),
                actor_id: None,
                entity_key: format!("rev:{after_rev}"),
                audience: Audience::Public,
                payload_json: public_payload,
            },
            WorldEvent {
                seq: private_seq,
                tick: now_tick,
                priority: 20,
                domain: "session_tx".to_string(),
                kind: "tx_receipt".to_string(),
                actor_id: None,
                entity_key: prepared.actor_id.clone(),
                audience: Audience::Private(prepared.actor_id.clone()),
                payload_json: private_payload_str.clone(),
            },
            WorldEvent {
                seq: host_seq,
                tick: now_tick,
                priority: 30,
                domain: "session_tx".to_string(),
                kind: "tx_audit".to_string(),
                actor_id: None,
                entity_key: prepared.command_id.clone(),
                audience: Audience::Host,
                payload_json: host_payload_str.clone(),
            },
        ];

        patches.push(DeltaPatch {
            domain: "session_tx".to_string(),
            key: format!("receipt:{}", prepared.command_id),
            value_json: private_payload_str,
            audience: Audience::Private(prepared.actor_id.clone()),
        });
        patches.push(DeltaPatch {
            domain: "session_tx".to_string(),
            key: format!("audit:{}", prepared.command_id),
            value_json: host_payload_str,
            audience: Audience::Host,
        });

        let delta = staged
            .world_deltas
            .append(after_rev, delta_events, patches)?;

        let receipt = Receipt {
            id: prepared.command_id.clone(),
            epoch: staged.scope.epoch,
            before_rev,
            after_rev,
            code: "ok".to_string(),
            public_seq: delta.seq,
            private_payload,
        };

        staged.tx_dedup.insert(
            prepared.command_id,
            DedupRecord {
                actor_id: prepared.actor_id,
                digest: prepared.digest,
                receipt: receipt.clone(),
            },
        );

        *self = staged;
        Ok(receipt)
    }

    /// Validate and construct a candidate `SeedSession` from `raw_json` without
    /// mutating the currently live `self` session. If validation fails, `self`
    /// remains completely intact.
    pub fn restore_candidate(&self, raw_json: &str) -> Result<SeedSession, Reject> {
        if self.save_in_progress {
            return Err(Reject::new(
                RejectCode::Unavailable,
                "session.save_in_progress",
                self.revision,
                true,
            ));
        }

        let candidate = Self::restore_snapshot_json(raw_json).map_err(|err| {
            let path = match err {
                SeedSessionError::IncompatibleSchemaVersion { .. } => "snapshot.schema_version",
                SeedSessionError::CorruptedSnapshotDigest { .. } => "snapshot.digest_crc32",
                SeedSessionError::InvalidFluidState(_) => "snapshot.fluid_ledger",
                SeedSessionError::Deserialization(_) => "snapshot.json",
                SeedSessionError::Serialization(_) => "snapshot.serialization",
                SeedSessionError::LaunchPolicyViolation { .. } => "snapshot.launch_policy",
            };
            Reject::new(RejectCode::InvalidSchema, path, self.revision, false)
        })?;

        if !candidate.world_deltas.verify_chain() {
            return Err(Reject::new(
                RejectCode::InvalidSchema,
                "snapshot.world_deltas",
                self.revision,
                false,
            ));
        }

        Ok(candidate)
    }

    fn build_prepared_ops(
        &self,
        principal: &Principal,
        cmd: &Command,
    ) -> Result<(Vec<TxOp>, Vec<String>, Vec<String>), Reject> {
        match cmd.kind.as_str() {
            "apply_status" => {
                let entity_id = cmd
                    .body
                    .get("entity_id")
                    .and_then(|v| v.as_u64())
                    .ok_or_else(|| {
                        Reject::new(
                            RejectCode::InvalidSchema,
                            "body.entity_id",
                            self.revision,
                            false,
                        )
                    })?;
                let status_id = cmd
                    .body
                    .get("status_id")
                    .and_then(|v| v.as_str())
                    .filter(|s| !s.trim().is_empty())
                    .ok_or_else(|| {
                        Reject::new(
                            RejectCode::InvalidSchema,
                            "body.status_id",
                            self.revision,
                            false,
                        )
                    })?;
                if !self.status_registry.contains(status_id) {
                    return Err(Reject::new(
                        RejectCode::InvalidSchema,
                        "body.status_id",
                        self.revision,
                        false,
                    ));
                }
                if let Some(p) = cmd.body.get("potency") {
                    let Some(pf) = p.as_f64() else {
                        return Err(Reject::new(
                            RejectCode::InvalidSchema,
                            "body.potency",
                            self.revision,
                            false,
                        ));
                    };
                    if !pf.is_finite() || pf < 0.0 {
                        return Err(Reject::new(
                            RejectCode::InvalidSchema,
                            "body.potency",
                            self.revision,
                            false,
                        ));
                    }
                }
                Ok((
                    vec![TxOp {
                        slice: "status".to_string(),
                        kind: "apply_status".to_string(),
                        payload: cmd.body.clone(),
                    }],
                    vec![format!("status:entity:{entity_id}")],
                    vec!["status_applied".to_string()],
                ))
            }
            "step" => {
                let dt_ms = cmd
                    .body
                    .get("dt_ms")
                    .and_then(|v| v.as_u64())
                    .and_then(|v| u32::try_from(v).ok())
                    .filter(|v| *v > 0)
                    .ok_or_else(|| {
                        Reject::new(RejectCode::InvalidSchema, "body.dt_ms", self.revision, false)
                    })?;
                Ok((
                    vec![TxOp {
                        slice: "clock".to_string(),
                        kind: "step".to_string(),
                        payload: serde_json::json!({ "dt_ms": dt_ms }),
                    }],
                    Vec::new(),
                    vec!["clock_stepped".to_string()],
                ))
            }
            "record_dining" => {
                let serving_id = cmd
                    .body
                    .get("serving_id")
                    .and_then(|v| v.as_str())
                    .filter(|s| !s.trim().is_empty())
                    .ok_or_else(|| {
                        Reject::new(
                            RejectCode::InvalidSchema,
                            "body.serving_id",
                            self.revision,
                            false,
                        )
                    })?;
                let _ = cmd
                    .body
                    .get("source")
                    .and_then(|v| v.as_str())
                    .filter(|s| !s.trim().is_empty())
                    .ok_or_else(|| {
                        Reject::new(
                            RejectCode::InvalidSchema,
                            "body.source",
                            self.revision,
                            false,
                        )
                    })?;
                let _ = cmd
                    .body
                    .get("payload_digest")
                    .and_then(|v| v.as_str())
                    .filter(|s| !s.trim().is_empty())
                    .ok_or_else(|| {
                        Reject::new(
                            RejectCode::InvalidSchema,
                            "body.payload_digest",
                            self.revision,
                            false,
                        )
                    })?;
                Ok((
                    vec![TxOp {
                        slice: "dining".to_string(),
                        kind: "record_dining".to_string(),
                        payload: serde_json::json!({
                            "command_id": cmd.command_id,
                            "serving_id": serving_id,
                            "source": cmd.body.get("source").cloned().unwrap_or(Value::Null),
                            "payload_digest": cmd.body.get("payload_digest").cloned().unwrap_or(Value::Null),
                            "applied_dish_count": cmd.body.get("applied_dish_count").and_then(|v| v.as_u64()).unwrap_or(1),
                        }),
                    }],
                    vec![format!("dining:{serving_id}")],
                    vec!["dining_recorded".to_string()],
                ))
            }
            "accept_quest" => {
                let quest_id = cmd
                    .body
                    .get("quest_id")
                    .and_then(|v| v.as_str())
                    .filter(|s| !s.trim().is_empty())
                    .ok_or_else(|| {
                        Reject::new(
                            RejectCode::InvalidSchema,
                            "body.quest_id",
                            self.revision,
                            false,
                        )
                    })?;
                Ok((
                    vec![TxOp {
                        slice: "quest".to_string(),
                        kind: "accept_quest".to_string(),
                        payload: serde_json::json!({ "quest_id": quest_id }),
                    }],
                    vec![format!("quest:{quest_id}")],
                    vec!["quest_accepted".to_string()],
                ))
            }
            "append_delta" => {
                let op: RegionDeltaOp = serde_json::from_value(cmd.body.clone()).map_err(|_| {
                    Reject::new(
                        RejectCode::InvalidSchema,
                        "body.region_delta_op",
                        self.revision,
                        false,
                    )
                })?;
                if let Err(err) = validate_public_op(&op) {
                    let code = match err {
                        crate::world_delta::DeltaError::GuestAuthorityRejected { .. } => {
                            RejectCode::NotAuthorized
                        }
                        _ => RejectCode::InvalidSchema,
                    };
                    return Err(Reject::new(
                        code,
                        "body.region_delta_op",
                        self.revision,
                        false,
                    ));
                }
                Ok((
                    vec![TxOp {
                        slice: "world_delta".to_string(),
                        kind: "append_delta".to_string(),
                        payload: cmd.body.clone(),
                    }],
                    vec![format!("region:{}", op.region_id)],
                    vec!["region_delta_appended".to_string()],
                ))
            }
            "long_rest" => {
                let region_id = cmd
                    .body
                    .get("region_id")
                    .and_then(|v| v.as_str())
                    .filter(|s| !s.trim().is_empty())
                    .ok_or_else(|| {
                        Reject::new(
                            RejectCode::InvalidSchema,
                            "body.region_id",
                            self.revision,
                            false,
                        )
                    })?;
                let days = cmd
                    .body
                    .get("days")
                    .and_then(|v| v.as_u64())
                    .ok_or_else(|| {
                        Reject::new(RejectCode::InvalidSchema, "body.days", self.revision, false)
                    })?;
                Ok((
                    vec![TxOp {
                        slice: "dormant".to_string(),
                        kind: "long_rest".to_string(),
                        payload: serde_json::json!({ "region_id": region_id, "days": days }),
                    }],
                    vec![format!("region:{region_id}")],
                    vec!["long_rest_applied".to_string()],
                ))
            }
            "query_summary" => Ok((
                vec![TxOp {
                    slice: "session".to_string(),
                    kind: "query_summary".to_string(),
                    payload: serde_json::json!({ "actor_id": principal.actor_id }),
                }],
                Vec::new(),
                vec!["summary_queried".to_string()],
            )),
            "atomic_multi_step_test" => {
                let fail_after = cmd
                    .body
                    .get("fail_after_status")
                    .and_then(|v| v.as_bool())
                    .unwrap_or(false);
                let mut ops = vec![TxOp {
                    slice: "status".to_string(),
                    kind: "apply_status".to_string(),
                    payload: cmd.body.clone(),
                }];
                if fail_after {
                    ops.push(TxOp {
                        slice: "test".to_string(),
                        kind: "inject_failure".to_string(),
                        payload: Value::Null,
                    });
                }
                Ok((ops, Vec::new(), vec!["multi_step".to_string()]))
            }
            _ => Err(Reject::new(
                RejectCode::InvalidSchema,
                "command.kind",
                self.revision,
                false,
            )),
        }
    }

    fn apply_tx_op(
        &mut self,
        op: &TxOp,
        before_rev: u64,
    ) -> Result<(Value, Option<DeltaPatch>), Reject> {
        match (op.slice.as_str(), op.kind.as_str()) {
            ("status", "apply_status") => {
                let entity_id = op
                    .payload
                    .get("entity_id")
                    .and_then(|v| v.as_u64())
                    .ok_or_else(|| {
                        Reject::new(
                            RejectCode::InvalidSchema,
                            "op.payload.entity_id",
                            before_rev,
                            false,
                        )
                    })?;
                let status_id = op
                    .payload
                    .get("status_id")
                    .and_then(|v| v.as_str())
                    .ok_or_else(|| {
                        Reject::new(
                            RejectCode::InvalidSchema,
                            "op.payload.status_id",
                            before_rev,
                            false,
                        )
                    })?;
                let duration_ticks = op.payload.get("duration_ticks").and_then(|v| v.as_u64());
                let potency = op
                    .payload
                    .get("potency")
                    .and_then(|v| v.as_f64())
                    .map(|v| v as f32)
                    .unwrap_or(1.0);
                let source_key = op
                    .payload
                    .get("source_key")
                    .and_then(|v| v.as_str())
                    .map(|s| s.to_string());
                let target = TargetRef::Entity(EntityId(entity_id));
                let outcome = self
                    .status_store
                    .apply_with_source(
                        &self.status_registry,
                        target,
                        status_id,
                        self.clock.tick,
                        duration_ticks,
                        potency,
                        None,
                        source_key,
                    )
                    .map_err(|_| {
                        Reject::new(
                            RejectCode::InvalidSchema,
                            "op.payload.status_id",
                            before_rev,
                            false,
                        )
                    })?;
                let outcome_val = serde_json::to_value(&outcome).unwrap_or(Value::Null);
                let patch = DeltaPatch {
                    domain: "status".to_string(),
                    key: format!("entity:{entity_id}:{status_id}"),
                    value_json: outcome_val.to_string(),
                    audience: Audience::Public,
                };
                Ok((outcome_val, Some(patch)))
            }
            ("clock", "step") => {
                let dt_ms = op
                    .payload
                    .get("dt_ms")
                    .and_then(|v| v.as_u64())
                    .and_then(|v| u32::try_from(v).ok())
                    .ok_or_else(|| {
                        Reject::new(
                            RejectCode::InvalidSchema,
                            "op.payload.dt_ms",
                            before_rev,
                            false,
                        )
                    })?;
                self.step(dt_ms);
                let val = serde_json::json!({
                    "tick": self.clock.tick,
                    "day": self.clock.day,
                });
                let patch = DeltaPatch {
                    domain: "clock".to_string(),
                    key: "tick".to_string(),
                    value_json: val.to_string(),
                    audience: Audience::Public,
                };
                Ok((val, Some(patch)))
            }
            ("dining", "record_dining") => {
                let receipt = DiningReceipt {
                    command_id: op
                        .payload
                        .get("command_id")
                        .and_then(|v| v.as_str())
                        .unwrap_or_default()
                        .to_string(),
                    serving_id: op
                        .payload
                        .get("serving_id")
                        .and_then(|v| v.as_str())
                        .unwrap_or_default()
                        .to_string(),
                    source: op
                        .payload
                        .get("source")
                        .and_then(|v| v.as_str())
                        .unwrap_or_default()
                        .to_string(),
                    payload_digest: op
                        .payload
                        .get("payload_digest")
                        .and_then(|v| v.as_str())
                        .unwrap_or_default()
                        .to_string(),
                    recorded_tick: self.clock.tick,
                    applied_dish_count: op
                        .payload
                        .get("applied_dish_count")
                        .and_then(|v| v.as_u64())
                        .and_then(|v| u32::try_from(v).ok())
                        .unwrap_or(1),
                };
                let outcome = self
                    .dining_receipts
                    .record_or_replay(receipt)
                    .map_err(|_| {
                        Reject::new(
                            RejectCode::PayloadConflict,
                            "dining.receipt",
                            before_rev,
                            false,
                        )
                    })?;
                let val = serde_json::to_value(&outcome).unwrap_or(Value::Null);
                Ok((val, None))
            }
            ("quest", "accept_quest") => {
                let quest_id = op
                    .payload
                    .get("quest_id")
                    .and_then(|v| v.as_str())
                    .ok_or_else(|| {
                        Reject::new(
                            RejectCode::InvalidSchema,
                            "op.payload.quest_id",
                            before_rev,
                            false,
                        )
                    })?;
                let node = self.quest_engine.accept_quest(quest_id).map_err(|_| {
                    Reject::new(
                        RejectCode::Unavailable,
                        "quest.accept_quest",
                        before_rev,
                        false,
                    )
                })?;
                let val = serde_json::to_value(&node).unwrap_or(Value::Null);
                let patch = DeltaPatch {
                    domain: "quest".to_string(),
                    key: quest_id.to_string(),
                    value_json: val.to_string(),
                    audience: Audience::Public,
                };
                Ok((val, Some(patch)))
            }
            ("world_delta", "append_delta") => {
                let delta_op: RegionDeltaOp =
                    serde_json::from_value(op.payload.clone()).map_err(|_| {
                        Reject::new(
                            RejectCode::InvalidSchema,
                            "op.payload.region_delta_op",
                            before_rev,
                            false,
                        )
                    })?;
                let anchor = self.region_deltas.append_op(delta_op).map_err(|_| {
                    Reject::new(
                        RejectCode::PayloadConflict,
                        "world_delta.append_op",
                        before_rev,
                        false,
                    )
                })?;
                let val = serde_json::to_value(&anchor).unwrap_or(Value::Null);
                let patch = DeltaPatch {
                    domain: "world_delta".to_string(),
                    key: anchor.region_id.clone(),
                    value_json: val.to_string(),
                    audience: Audience::Public,
                };
                Ok((val, Some(patch)))
            }
            ("dormant", "long_rest") => {
                let region_id = op
                    .payload
                    .get("region_id")
                    .and_then(|v| v.as_str())
                    .unwrap_or_default();
                let days = op.payload.get("days").and_then(|v| v.as_u64()).unwrap_or(0);
                let state = self.dormant_regions.on_long_rest(region_id, days).cloned();
                let val = serde_json::to_value(&state).unwrap_or(Value::Null);
                Ok((val, None))
            }
            ("session", "query_summary") => {
                let val = serde_json::json!({
                    "world_seed": self.world_seed,
                    "tick": self.clock.tick,
                    "revision": self.revision,
                    "active_statuses": self.status_store.len(),
                });
                Ok((val, None))
            }
            ("test", "inject_failure") => Err(Reject::new(
                RejectCode::Unavailable,
                "tx.injected_failure",
                before_rev,
                true,
            )),
            _ => Err(Reject::new(
                RejectCode::InvalidSchema,
                "op.kind",
                before_rev,
                false,
            )),
        }
    }

    /// Advance the deterministic simulation by `dt_ms` milliseconds.
    pub fn step(&mut self, dt_ms: u32) {
        if dt_ms == 0 {
            return;
        }
        let step_ms = self.clock.dt_ms.max(1);
        let tick_steps = u64::from(dt_ms).div_ceil(u64::from(step_ms)).max(1);
        self.clock.advance(tick_steps);
        let now_tick = self.clock.tick;

        let tick_outputs = self.status_store.step(&self.status_registry, now_tick);
        for output in tick_outputs {
            let payload = serde_json::to_string(&output).unwrap_or_else(|_| "{}".to_string());
            self.event_bus
                .push(now_tick, "status_tick", None, payload);
        }

        let expired_leases = self.atomic_world.sweep_expired_leases(now_tick);
        for lease in expired_leases {
            let payload = serde_json::to_string(&lease).unwrap_or_else(|_| "{}".to_string());
            self.event_bus
                .push(now_tick, "lease_expired", None, payload);
        }

        let quest_timeouts = self.quest_engine.step_deadlines(now_tick);
        for timeout in quest_timeouts {
            let payload = serde_json::to_string(&timeout).unwrap_or_else(|_| "{}".to_string());
            self.event_bus
                .push(now_tick, "quest_expired", None, payload);
        }

        let restocked_units = self.economy.step_all_restocks(now_tick);
        if restocked_units > 0 {
            let payload = serde_json::json!({
                "restocked_units": restocked_units,
                "tick": now_tick,
            })
            .to_string();
            self.event_bus
                .push(now_tick, "economy_caravan_restock", None, payload);
        }

        let dt_seconds = f64::from(dt_ms) / 1000.0;
        let _ = self.fluid_ledger.step_sources_and_overflow(dt_seconds);
    }

    /// Dispatch a JSON-encoded command into the session and return a JSON response envelope.
    pub fn dispatch_command_json(&mut self, cmd_json: &str) -> String {
        let parsed: Result<SessionCommand, _> = serde_json::from_str(cmd_json);
        let command = match parsed {
            Ok(cmd) => cmd,
            Err(err) => {
                return json_err("invalid_command_json", &err.to_string());
            }
        };

        match command {
            SessionCommand::Step { dt_ms } => {
                self.step(dt_ms);
                serde_json::json!({
                    "ok": true,
                    "tick": self.clock.tick,
                    "day": self.clock.day,
                })
                .to_string()
            }
            SessionCommand::ApplyStatus {
                entity_id,
                status_id,
                duration_ticks,
                potency,
            } => {
                let target = TargetRef::Entity(EntityId(entity_id));
                let now_tick = self.clock.tick;
                match self.status_store.apply(
                    &self.status_registry,
                    target,
                    &status_id,
                    now_tick,
                    duration_ticks,
                    potency,
                    None,
                ) {
                    Ok(outcome) => serde_json::json!({
                        "ok": true,
                        "outcome": outcome,
                    })
                    .to_string(),
                    Err(err) => json_err("apply_status_failed", &err.to_string()),
                }
            }
            SessionCommand::RecordDining {
                command_id,
                serving_id,
                source,
                payload_digest,
                applied_dish_count,
            } => {
                let receipt = DiningReceipt {
                    command_id,
                    serving_id,
                    source,
                    payload_digest,
                    recorded_tick: self.clock.tick,
                    applied_dish_count,
                };
                match self.dining_receipts.record_or_replay(receipt) {
                    Ok(outcome) => serde_json::json!({
                        "ok": true,
                        "outcome": outcome,
                    })
                    .to_string(),
                    Err(err) => json_err("dining_receipt_failed", &err.to_string()),
                }
            }
            SessionCommand::AcceptQuest { quest_id } => {
                match self.quest_engine.accept_quest(&quest_id) {
                    Ok(node) => serde_json::json!({
                        "ok": true,
                        "quest": node,
                    })
                    .to_string(),
                    Err(err) => json_err("accept_quest_failed", &err.to_string()),
                }
            }
            SessionCommand::TriggerQuestEvent { kind, target } => {
                let event = QuestTriggerEvent {
                    kind,
                    target,
                    tick: self.clock.tick,
                };
                let completed = self.quest_engine.consume_event(&event);
                serde_json::json!({
                    "ok": true,
                    "completed_quests": completed,
                })
                .to_string()
            }
            SessionCommand::LongRest { region_id, days } => {
                let state = self.dormant_regions.on_long_rest(&region_id, days).cloned();
                serde_json::json!({
                    "ok": true,
                    "region_state": state,
                })
                .to_string()
            }
            SessionCommand::QuerySummary => serde_json::json!({
                "ok": true,
                "world_seed": self.world_seed,
                "tick": self.clock.tick,
                "day": self.clock.day,
                "active_statuses": self.status_store.len(),
                "dining_receipts": self.dining_receipts.len(),
                "active_quests": self.quest_engine.active_quests().len(),
                "event_count": self.event_bus.len(),
            })
            .to_string(),
        }
    }

    /// Serialize the complete session state into a versioned, CRC32-verified JSON snapshot.
    pub fn snapshot_json(&self) -> Result<String, SeedSessionError> {
        let payload = SeedSessionSnapshotPayload {
            world_seed: self.world_seed,
            clock: self.clock.clone(),
            rng: self.rng.clone(),
            status_registry: self.status_registry.clone(),
            status_store: self.status_store.clone(),
            dining_receipts: self.dining_receipts.clone(),
            event_bus: self.event_bus.clone(),
            atomic_world: self.atomic_world.clone(),
            causal_trace: self.causal_trace.clone(),
            region_deltas: self.region_deltas.clone(),
            fluid_ledger: FluidLedgerSnapshot::from_ledger(&self.fluid_ledger),
            quest_engine: self.quest_engine.clone(),
            economy: self.economy.clone(),
            dormant_regions: self.dormant_regions.clone(),
            world_gen: self.world_gen.clone(),
            affinity_store: self.affinity_store.clone(),
            combat: self.combat.clone(),
            raid_roster: self.raid_roster.clone(),
            professions: self.professions.clone(),
            scope: self.scope.clone(),
            revision: self.revision,
            lifecycle: self.lifecycle,
            world_deltas: self.world_deltas.clone(),
            tx_dedup: self.tx_dedup.clone(),
        };

        let digest_crc32 = compute_payload_crc32(&payload)?;
        let envelope = SeedSessionSnapshotEnvelope {
            schema_version: SEED_SNAPSHOT_SCHEMA_VERSION,
            digest_crc32,
            payload,
        };

        serde_json::to_string(&envelope)
            .map_err(|err| SeedSessionError::Serialization(err.to_string()))
    }

    /// Restore a full [`SeedSession`] from a versioned JSON snapshot, strictly rejecting
    /// incompatible `schema_version` values or corrupted payload digests.
    pub fn restore_snapshot_json(json: &str) -> Result<Self, SeedSessionError> {
        let envelope = parse_and_verify_envelope(json)?;
        let p = envelope.payload;
        let fluid_ledger = p.fluid_ledger.into_ledger()?;
        let scope = if p.scope.world.is_empty() && p.scope.epoch == 0 {
            Scope::new(format!("world_{:016x}", p.world_seed), 0, 0, "default_region", 1)
        } else {
            p.scope
        };

        Ok(Self {
            world_seed: p.world_seed,
            clock: p.clock,
            rng: p.rng,
            status_registry: p.status_registry,
            status_store: p.status_store,
            dining_receipts: p.dining_receipts,
            event_bus: p.event_bus,
            atomic_world: p.atomic_world,
            causal_trace: p.causal_trace,
            region_deltas: p.region_deltas,
            fluid_ledger,
            quest_engine: p.quest_engine,
            economy: p.economy,
            dormant_regions: p.dormant_regions,
            world_gen: p.world_gen,
            affinity_store: p.affinity_store,
            combat: p.combat,
            raid_roster: p.raid_roster,
            professions: p.professions,
            scope,
            revision: p.revision,
            lifecycle: p.lifecycle,
            world_deltas: p.world_deltas,
            tx_dedup: p.tx_dedup,
            save_in_progress: false,
        })
    }
}

impl Projection for SeedSession {
    fn project(&self, who: Audience, cursor: u64) -> Result<ProjectionPage, Reject> {
        self.world_deltas.project(who, cursor)
    }
}

fn compute_payload_crc32(
    payload: &SeedSessionSnapshotPayload,
) -> Result<String, SeedSessionError> {
    let bytes = serde_json::to_vec(payload)
        .map_err(|err| SeedSessionError::Serialization(err.to_string()))?;
    let crc = crc32fast::hash(&bytes);
    Ok(format!("{crc:08x}"))
}

fn parse_and_verify_envelope(
    json: &str,
) -> Result<SeedSessionSnapshotEnvelope, SeedSessionError> {
    let raw_value: Value = serde_json::from_str(json)
        .map_err(|err| SeedSessionError::Deserialization(err.to_string()))?;

    let version_u64 = raw_value
        .get("schema_version")
        .and_then(|v| v.as_u64())
        .ok_or_else(|| {
            SeedSessionError::Deserialization("missing integer field 'schema_version'".to_string())
        })?;
    let version = u32::try_from(version_u64).map_err(|_| {
        SeedSessionError::Deserialization("schema_version exceeds u32 range".to_string())
    })?;
    if version != SEED_SNAPSHOT_SCHEMA_VERSION {
        return Err(SeedSessionError::IncompatibleSchemaVersion {
            expected: SEED_SNAPSHOT_SCHEMA_VERSION,
            actual: version,
        });
    }

    let envelope: SeedSessionSnapshotEnvelope = serde_json::from_value(raw_value)
        .map_err(|err| SeedSessionError::Deserialization(err.to_string()))?;

    let computed = compute_payload_crc32(&envelope.payload)?;
    if envelope.digest_crc32 != computed {
        return Err(SeedSessionError::CorruptedSnapshotDigest {
            expected: envelope.digest_crc32,
            actual: computed,
        });
    }

    Ok(envelope)
}

fn json_err(code: &str, message: &str) -> String {
    serde_json::json!({
        "ok": false,
        "code": code,
        "error": message,
    })
    .to_string()
}
