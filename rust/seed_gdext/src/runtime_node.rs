//! Godot `Node` wrapper exposing the sole authoritative `SeedSession` writer boundary:
//! lifecycle state machine (`Cold -> Checking -> Prepared -> Running -> Quiescing -> Closed`),
//! epoch fence, monotonic revision and sequence numbers, re-entrancy protection,
//! idempotent command submission, fixed 60 Hz stepping, incremental delta polling,
//! and controlled M1 backwards-compatible wrappers.

use godot::prelude::*;
use seed_core::clock::{RationalClock, Season};
use seed_core::seed_session::SeedSession;
use seed_core::serde_json::{self, Map, Value};
use std::collections::{BTreeMap, VecDeque};

const MAX_OPEN_PAYLOAD_BYTES: usize = 8 * 1024 * 1024;
const MAX_COMMAND_PAYLOAD_BYTES: usize = 256 * 1024;
const MAX_COMMAND_ID_LEN: usize = 128;
const MAX_FIXED_STEPS_PER_CALL: i32 = 6000;
const MAX_DELTA_LOG_ENTRIES: usize = 4096;

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
enum LifecycleState {
    Cold,
    Checking,
    Prepared,
    Running,
    Quiescing,
    Closed,
}

impl LifecycleState {
    fn as_str(self) -> &'static str {
        match self {
            LifecycleState::Cold => "Cold",
            LifecycleState::Checking => "Checking",
            LifecycleState::Prepared => "Prepared",
            LifecycleState::Running => "Running",
            LifecycleState::Quiescing => "Quiescing",
            LifecycleState::Closed => "Closed",
        }
    }
}

#[derive(Debug, Clone)]
struct DedupRecord {
    payload_digest: String,
    receipt_map: Map<String, Value>,
}

#[derive(Debug, Clone)]
struct DeltaEntry {
    seq: u64,
    rev: u64,
    tick: u64,
    kind: String,
    command_id: Option<String>,
    summary: Value,
}

impl DeltaEntry {
    fn to_json_value(&self) -> Value {
        let mut map = Map::new();
        map.insert("seq".to_string(), Value::from(self.seq));
        map.insert("rev".to_string(), Value::from(self.rev));
        map.insert("tick".to_string(), Value::from(self.tick));
        map.insert("kind".to_string(), Value::String(self.kind.clone()));
        if let Some(ref cid) = self.command_id {
            map.insert("commandId".to_string(), Value::String(cid.clone()));
        }
        map.insert("summary".to_string(), self.summary.clone());
        Value::Object(map)
    }
}

#[derive(GodotClass)]
#[class(base=Node)]
pub struct SeedRuntimeNode {
    base: Base<Node>,
    session: SeedSession,
    rational_clock: RationalClock,
    fixed_ms_accum_num: u64,
    lifecycle: LifecycleState,
    epoch: u64,
    rev: u64,
    seq: u64,
    world_id: String,
    paused: bool,
    reentry_locked: bool,
    dedup_receipts: BTreeMap<String, DedupRecord>,
    delta_log: VecDeque<DeltaEntry>,
}

#[godot_api]
impl INode for SeedRuntimeNode {
    fn init(base: Base<Node>) -> Self {
        Self {
            base,
            session: SeedSession::new_from_seed(1),
            rational_clock: RationalClock::new_60hz(),
            fixed_ms_accum_num: 0,
            lifecycle: LifecycleState::Cold,
            epoch: 0,
            rev: 0,
            seq: 0,
            world_id: "default".to_string(),
            paused: false,
            reentry_locked: false,
            dedup_receipts: BTreeMap::new(),
            delta_log: VecDeque::new(),
        }
    }
}

#[godot_api]
impl SeedRuntimeNode {
    // -------------------------------------------------------------------------
    // Blueprint 3.1 / 204B Authoritative Byte-Boundary Interface
    // -------------------------------------------------------------------------

    /// Open a new or restored authoritative session from UTF-8 JSON bytes
    /// (either a config object with `seed`/`world_seed`/`snapshot` or a raw
    /// versioned CRC32 snapshot). On pre-check failure, preserves the existing
    /// session untouched and returns a structured status JSON (`invalid_schema`
    /// or `stale_epoch`).
    #[func]
    pub fn open(&mut self, config_or_snapshot: PackedByteArray) -> GString {
        if self.reentry_locked {
            return open_error_json(
                "reentrancy_rejected",
                "re-entrant call to SeedRuntimeNode::open rejected",
                self.epoch,
                self.rev,
                self.seq,
                self.lifecycle,
            );
        }
        self.reentry_locked = true;
        let out = self.open_inner(config_or_snapshot.as_slice());
        self.reentry_locked = false;
        out
    }

    /// Submit a UTF-8 JSON command envelope (`Command{v,scope,commandId,expectedRev,kind,body}`).
    /// Validates length, UTF-8, schema, epoch/world scope, expectedRev, and commandId
    /// idempotency (replaying identical payload without mutating state, rejecting
    /// same commandId with different payload as `payload_conflict`).
    /// Returns a `Receipt` or `Reject` JSON string.
    #[func]
    pub fn submit(&mut self, command_bytes: PackedByteArray) -> GString {
        if self.reentry_locked {
            return reject_json(
                "reentrancy_rejected",
                "runtime",
                self.rev,
                true,
                "re-entrant call to SeedRuntimeNode::submit rejected",
            );
        }
        self.reentry_locked = true;
        let out = self.submit_inner(command_bytes.as_slice());
        self.reentry_locked = false;
        out
    }

    /// Advance the authoritative simulation by `steps` fixed 60 Hz ticks and return
    /// the new monotonic `seq`. Does not advance when paused, closed, not Running,
    /// re-entered, or when `steps <= 0`.
    #[func]
    pub fn advance_fixed(&mut self, steps: i32) -> i64 {
        if self.reentry_locked {
            return self.seq as i64;
        }
        self.reentry_locked = true;
        let out = self.advance_fixed_inner(steps);
        self.reentry_locked = false;
        out
    }

    /// Poll incremental projection deltas strictly newer than `since_seq` as UTF-8 JSON bytes.
    #[func]
    pub fn poll_since(&self, since_seq: i64) -> PackedByteArray {
        let cursor = since_seq.max(0) as u64;
        let mut deltas = Vec::new();
        for entry in &self.delta_log {
            if entry.seq > cursor {
                deltas.push(entry.to_json_value());
            }
        }
        let mut map = Map::new();
        map.insert("ok".to_string(), Value::Bool(true));
        map.insert("epoch".to_string(), Value::from(self.epoch));
        map.insert("world_id".to_string(), Value::String(self.world_id.clone()));
        map.insert(
            "lifecycle_state".to_string(),
            Value::String(self.lifecycle.as_str().to_string()),
        );
        map.insert("rev".to_string(), Value::from(self.rev));
        map.insert("seq".to_string(), Value::from(self.seq));
        map.insert("tick".to_string(), Value::from(self.session.clock.tick));
        map.insert("since_seq".to_string(), Value::from(cursor));
        map.insert("deltas".to_string(), Value::Array(deltas));
        let json = Value::Object(map).to_string();
        PackedByteArray::from(json.as_bytes())
    }

    /// Idempotently close the active session after validating the `epoch` fence
    /// (`Quiescing -> Closed`). Pass `epoch <= 0` to close the current epoch, or
    /// the exact active `epoch` to enforce fencing.
    #[func]
    pub fn close(&mut self, epoch: i64) -> bool {
        if self.reentry_locked {
            return false;
        }
        self.reentry_locked = true;
        let out = self.close_inner(epoch);
        self.reentry_locked = false;
        out
    }

    /// Return the current monotonically increasing session epoch.
    #[func]
    pub fn get_epoch(&self) -> i64 {
        self.epoch as i64
    }

    /// Return the current authoritative world revision within the active epoch.
    #[func]
    pub fn get_revision(&self) -> i64 {
        self.rev as i64
    }

    /// Return the current monotonic projection sequence number.
    #[func]
    pub fn get_seq(&self) -> i64 {
        self.seq as i64
    }

    /// Return the current lifecycle state (`Cold`, `Checking`, `Prepared`, `Running`, `Quiescing`, `Closed`).
    #[func]
    pub fn get_lifecycle_state(&self) -> GString {
        GString::from(self.lifecycle.as_str())
    }

    /// Return the active world identifier.
    #[func]
    pub fn get_world_id(&self) -> GString {
        GString::from(self.world_id.as_str())
    }

    /// Pause or resume fixed-step simulation progression.
    #[func]
    pub fn set_paused(&mut self, paused: bool) -> bool {
        if self.reentry_locked {
            return false;
        }
        self.paused = paused;
        self.rational_clock.set_paused(paused);
        true
    }

    /// Query whether fixed-step simulation progression is paused.
    #[func]
    pub fn is_paused(&self) -> bool {
        self.paused
    }

    /// Acquire the callback re-entrancy guard before dispatching host callbacks.
    /// Returns `false` if already locked.
    #[func]
    pub fn enter_callback_guard(&mut self) -> bool {
        if self.reentry_locked {
            return false;
        }
        self.reentry_locked = true;
        true
    }

    /// Release the callback re-entrancy guard after host callbacks complete.
    #[func]
    pub fn leave_callback_guard(&mut self) {
        self.reentry_locked = false;
    }

    /// Check whether the re-entrancy guard is currently active.
    #[func]
    pub fn is_reentry_locked(&self) -> bool {
        self.reentry_locked
    }

    // -------------------------------------------------------------------------
    // M0 / M1 Backwards-Compatible Controlled Wrappers
    // -------------------------------------------------------------------------

    /// Reset and initialize the authoritative deterministic session from a 64-bit seed.
    #[func]
    pub fn init_seed(&mut self, seed: i64) -> bool {
        if self.reentry_locked {
            return false;
        }
        self.reentry_locked = true;
        let world_seed = seed as u64;
        let next_session = SeedSession::new_from_seed(world_seed);
        let world_id = format!("world_{world_seed}");
        self.commit_opened_session(next_session, world_id);
        self.reentry_locked = false;
        true
    }

    /// Advance the deterministic simulation by `dt_ms` milliseconds.
    #[func]
    pub fn step_ms(&mut self, dt_ms: i32) {
        if self.reentry_locked || dt_ms <= 0 || self.paused {
            return;
        }
        if matches!(
            self.lifecycle,
            LifecycleState::Quiescing | LifecycleState::Closed
        ) {
            return;
        }
        self.reentry_locked = true;
        if self.lifecycle == LifecycleState::Cold {
            self.epoch = self.epoch.saturating_add(1);
            self.lifecycle = LifecycleState::Running;
        }
        self.session.step(dt_ms as u32);
        self.rev = self.rev.saturating_add(1);
        self.seq = self.seq.saturating_add(1);
        let mut summary = Map::new();
        summary.insert("dt_ms".to_string(), Value::from(dt_ms));
        summary.insert("tick".to_string(), Value::from(self.session.clock.tick));
        self.push_delta("step_ms", None, Value::Object(summary));
        self.reentry_locked = false;
    }

    /// Return the current deterministic simulation tick.
    #[func]
    pub fn get_tick(&self) -> i64 {
        self.session.clock.tick as i64
    }

    /// Dispatch a JSON-encoded session command and return the JSON response envelope.
    #[func]
    pub fn dispatch_command_json(&mut self, cmd_json: GString) -> GString {
        if self.reentry_locked {
            return reject_json(
                "reentrancy_rejected",
                "runtime",
                self.rev,
                true,
                "re-entrant call to dispatch_command_json rejected",
            );
        }
        if matches!(
            self.lifecycle,
            LifecycleState::Quiescing | LifecycleState::Closed
        ) {
            return reject_json(
                "unavailable",
                "lifecycle",
                self.rev,
                false,
                "runtime session is closed",
            );
        }
        self.reentry_locked = true;
        if self.lifecycle == LifecycleState::Cold {
            self.epoch = self.epoch.saturating_add(1);
            self.lifecycle = LifecycleState::Running;
        }
        let reply = self.session.dispatch_command_json(&cmd_json.to_string());
        if let Ok(Value::Object(ref map)) = serde_json::from_str::<Value>(&reply) {
            if map.get("ok").and_then(Value::as_bool).unwrap_or(false) {
                self.rev = self.rev.saturating_add(1);
                self.seq = self.seq.saturating_add(1);
                self.push_delta("legacy_command", None, Value::Object(map.clone()));
            }
        }
        self.reentry_locked = false;
        GString::from(reply.as_str())
    }

    /// Serialize the full session state into a versioned CRC32-verified JSON snapshot.
    #[func]
    pub fn snapshot_json(&self) -> GString {
        match self.session.snapshot_json() {
            Ok(json) => GString::from(json.as_str()),
            Err(err) => {
                godot_error!("SeedRuntimeNode::snapshot_json failed: {}", err);
                let mut map = Map::new();
                map.insert("ok".to_string(), Value::Bool(false));
                map.insert("error".to_string(), Value::String(err.to_string()));
                let fallback = Value::Object(map).to_string();
                GString::from(fallback.as_str())
            }
        }
    }

    /// Restore the session from a versioned CRC32-verified JSON snapshot.
    /// Preserves the existing session untouched if validation fails.
    #[func]
    pub fn restore_snapshot_json(&mut self, snapshot: GString) -> bool {
        if self.reentry_locked {
            return false;
        }
        self.reentry_locked = true;
        let raw = snapshot.to_string();
        let prev_lifecycle = self.lifecycle;
        self.lifecycle = LifecycleState::Checking;
        let ok = match SeedSession::restore_snapshot_json(&raw) {
            Ok(restored) => {
                self.lifecycle = LifecycleState::Prepared;
                let world_id = format!("world_{}", restored.world_seed);
                self.commit_opened_session(restored, world_id);
                true
            }
            Err(err) => {
                self.lifecycle = prev_lifecycle;
                godot_error!("SeedRuntimeNode::restore_snapshot_json failed: {}", err);
                false
            }
        };
        self.reentry_locked = false;
        ok
    }

    /// Return a compact JSON summary for Godot HUD display.
    #[func]
    pub fn get_hud_summary_json(&self) -> GString {
        let season_str = match self.session.clock.season {
            Season::Spring => "spring",
            Season::Summer => "summer",
            Season::Autumn => "autumn",
            Season::Winter => "winter",
        };
        let mut map = Map::new();
        map.insert("ok".to_string(), Value::Bool(true));
        map.insert("epoch".to_string(), Value::from(self.epoch));
        map.insert("rev".to_string(), Value::from(self.rev));
        map.insert("seq".to_string(), Value::from(self.seq));
        map.insert(
            "lifecycle_state".to_string(),
            Value::String(self.lifecycle.as_str().to_string()),
        );
        map.insert("world_id".to_string(), Value::String(self.world_id.clone()));
        map.insert("world_seed".to_string(), Value::from(self.session.world_seed));
        map.insert("tick".to_string(), Value::from(self.session.clock.tick));
        map.insert("day".to_string(), Value::from(self.session.clock.day));
        map.insert(
            "season".to_string(),
            Value::String(season_str.to_string()),
        );
        map.insert(
            "active_statuses".to_string(),
            Value::from(self.session.status_store.len() as u64),
        );
        map.insert(
            "dining_receipts".to_string(),
            Value::from(self.session.dining_receipts.len() as u64),
        );
        map.insert(
            "active_quests".to_string(),
            Value::from(self.session.quest_engine.active_quests().len() as u64),
        );
        map.insert(
            "event_count".to_string(),
            Value::from(self.session.event_bus.len() as u64),
        );
        map.insert(
            "combat_active".to_string(),
            Value::Bool(self.session.combat.is_active()),
        );
        let json = Value::Object(map).to_string();
        GString::from(json.as_str())
    }
}

impl SeedRuntimeNode {
    fn open_inner(&mut self, bytes: &[u8]) -> GString {
        if bytes.is_empty() || bytes.len() > MAX_OPEN_PAYLOAD_BYTES {
            return open_error_json(
                "invalid_schema",
                "open payload length out of bounds",
                self.epoch,
                self.rev,
                self.seq,
                self.lifecycle,
            );
        }
        let raw_str = match std::str::from_utf8(bytes) {
            Ok(s) => s,
            Err(_) => {
                return open_error_json(
                    "invalid_schema",
                    "open payload is not valid UTF-8",
                    self.epoch,
                    self.rev,
                    self.seq,
                    self.lifecycle,
                );
            }
        };
        let parsed: Value = match serde_json::from_str(raw_str) {
            Ok(v) => v,
            Err(err) => {
                return open_error_json(
                    "invalid_schema",
                    &format!("open payload JSON parse failed: {err}"),
                    self.epoch,
                    self.rev,
                    self.seq,
                    self.lifecycle,
                );
            }
        };
        let obj = match parsed.as_object() {
            Some(m) => m,
            None => {
                return open_error_json(
                    "invalid_schema",
                    "open payload must be a JSON object",
                    self.epoch,
                    self.rev,
                    self.seq,
                    self.lifecycle,
                );
            }
        };

        let prev_lifecycle = self.lifecycle;
        self.lifecycle = LifecycleState::Checking;

        // Enforce optional expectedEpoch / expected_epoch fence before mutating anything.
        let expected_epoch_val = obj
            .get("expectedEpoch")
            .or_else(|| obj.get("expected_epoch"));
        if let Some(ev) = expected_epoch_val {
            match parse_non_negative_u64(ev) {
                Some(expected_epoch) => {
                    if expected_epoch != self.epoch {
                        self.lifecycle = prev_lifecycle;
                        return open_error_json(
                            "stale_epoch",
                            &format!(
                                "expected epoch {expected_epoch}, active epoch is {}",
                                self.epoch
                            ),
                            self.epoch,
                            self.rev,
                            self.seq,
                            self.lifecycle,
                        );
                    }
                }
                None => {
                    self.lifecycle = prev_lifecycle;
                    return open_error_json(
                        "invalid_schema",
                        "expectedEpoch must be a non-negative integer",
                        self.epoch,
                        self.rev,
                        self.seq,
                        self.lifecycle,
                    );
                }
            }
        }

        // Optional world_id / world validation.
        let explicit_world_id = match obj.get("world_id").or_else(|| obj.get("world")) {
            Some(Value::String(s)) => {
                let trimmed = s.trim();
                if trimmed.is_empty() || trimmed.len() > 128 {
                    self.lifecycle = prev_lifecycle;
                    return open_error_json(
                        "invalid_schema",
                        "world_id must be a non-empty string up to 128 chars",
                        self.epoch,
                        self.rev,
                        self.seq,
                        self.lifecycle,
                    );
                }
                Some(trimmed.to_string())
            }
            Some(_) => {
                self.lifecycle = prev_lifecycle;
                return open_error_json(
                    "invalid_schema",
                    "world_id must be a string",
                    self.epoch,
                    self.rev,
                    self.seq,
                    self.lifecycle,
                );
            }
            None => None,
        };

        // Branch 1: Direct versioned SeedSession snapshot envelope.
        let staged_session = if obj.contains_key("schema_version")
            || obj.contains_key("digest_crc32")
            || obj.contains_key("payload")
        {
            match SeedSession::restore_snapshot_json(raw_str) {
                Ok(restored) => restored,
                Err(err) => {
                    self.lifecycle = prev_lifecycle;
                    return open_error_json(
                        "invalid_schema",
                        &format!("snapshot pre-check failed: {err}"),
                        self.epoch,
                        self.rev,
                        self.seq,
                        self.lifecycle,
                    );
                }
            }
        } else if let Some(snap_val) = obj.get("snapshot") {
            // Branch 2: Config envelope carrying an embedded snapshot string or object.
            let snap_str = match snap_val {
                Value::String(s) => s.clone(),
                Value::Object(_) => snap_val.to_string(),
                _ => {
                    self.lifecycle = prev_lifecycle;
                    return open_error_json(
                        "invalid_schema",
                        "snapshot field must be a JSON string or object",
                        self.epoch,
                        self.rev,
                        self.seq,
                        self.lifecycle,
                    );
                }
            };
            match SeedSession::restore_snapshot_json(&snap_str) {
                Ok(restored) => restored,
                Err(err) => {
                    self.lifecycle = prev_lifecycle;
                    return open_error_json(
                        "invalid_schema",
                        &format!("embedded snapshot pre-check failed: {err}"),
                        self.epoch,
                        self.rev,
                        self.seq,
                        self.lifecycle,
                    );
                }
            }
        } else if let Some(seed_val) = obj.get("seed").or_else(|| obj.get("world_seed")) {
            // Branch 3: Fresh session config with seed.
            let mode_str = obj
                .get("mode")
                .and_then(Value::as_str)
                .unwrap_or("new");
            if mode_str == "restore" {
                self.lifecycle = prev_lifecycle;
                return open_error_json(
                    "invalid_schema",
                    "restore mode requires a valid snapshot payload",
                    self.epoch,
                    self.rev,
                    self.seq,
                    self.lifecycle,
                );
            }
            match parse_non_negative_u64(seed_val) {
                Some(seed) => SeedSession::new_from_seed(seed),
                None => {
                    self.lifecycle = prev_lifecycle;
                    return open_error_json(
                        "invalid_schema",
                        "seed must be a non-negative u64 integer",
                        self.epoch,
                        self.rev,
                        self.seq,
                        self.lifecycle,
                    );
                }
            }
        } else {
            self.lifecycle = prev_lifecycle;
            return open_error_json(
                "invalid_schema",
                "open payload requires seed, world_seed, or valid snapshot",
                self.epoch,
                self.rev,
                self.seq,
                self.lifecycle,
            );
        };

        self.lifecycle = LifecycleState::Prepared;
        let world_id = explicit_world_id
            .unwrap_or_else(|| format!("world_{}", staged_session.world_seed));
        self.commit_opened_session(staged_session, world_id);

        let mut map = Map::new();
        map.insert("ok".to_string(), Value::Bool(true));
        map.insert("code".to_string(), Value::String("ok".to_string()));
        map.insert("epoch".to_string(), Value::from(self.epoch));
        map.insert("rev".to_string(), Value::from(self.rev));
        map.insert("seq".to_string(), Value::from(self.seq));
        map.insert("world_id".to_string(), Value::String(self.world_id.clone()));
        map.insert("world_seed".to_string(), Value::from(self.session.world_seed));
        map.insert("tick".to_string(), Value::from(self.session.clock.tick));
        map.insert(
            "lifecycle_state".to_string(),
            Value::String(self.lifecycle.as_str().to_string()),
        );
        let json = Value::Object(map).to_string();
        GString::from(json.as_str())
    }

    fn commit_opened_session(&mut self, next_session: SeedSession, world_id: String) {
        self.epoch = self.epoch.saturating_add(1);
        self.session = next_session;
        self.rational_clock = RationalClock::new_60hz();
        self.fixed_ms_accum_num = 0;
        self.paused = false;
        self.world_id = world_id;
        self.rev = 1;
        self.seq = 1;
        self.dedup_receipts.clear();
        self.delta_log.clear();
        self.lifecycle = LifecycleState::Running;

        let mut summary = Map::new();
        summary.insert("world_id".to_string(), Value::String(self.world_id.clone()));
        summary.insert("world_seed".to_string(), Value::from(self.session.world_seed));
        summary.insert("epoch".to_string(), Value::from(self.epoch));
        self.push_delta("session_opened", None, Value::Object(summary));
    }

    fn submit_inner(&mut self, bytes: &[u8]) -> GString {
        if self.lifecycle != LifecycleState::Running {
            return reject_json(
                "unavailable",
                "lifecycle",
                self.rev,
                false,
                &format!(
                    "cannot submit command in lifecycle state {}",
                    self.lifecycle.as_str()
                ),
            );
        }
        if bytes.is_empty() || bytes.len() > MAX_COMMAND_PAYLOAD_BYTES {
            return reject_json(
                "invalid_schema",
                "command",
                self.rev,
                false,
                "command payload length out of bounds",
            );
        }
        let raw_str = match std::str::from_utf8(bytes) {
            Ok(s) => s,
            Err(_) => {
                return reject_json(
                    "invalid_schema",
                    "command",
                    self.rev,
                    false,
                    "command payload is not valid UTF-8",
                );
            }
        };
        let parsed: Value = match serde_json::from_str(raw_str) {
            Ok(v) => v,
            Err(err) => {
                return reject_json(
                    "invalid_schema",
                    "command",
                    self.rev,
                    false,
                    &format!("command JSON parse failed: {err}"),
                );
            }
        };
        let obj = match parsed.as_object() {
            Some(m) => m,
            None => {
                return reject_json(
                    "invalid_schema",
                    "command",
                    self.rev,
                    false,
                    "command payload must be a JSON object",
                );
            }
        };

        // Required commandId (or command_id).
        let command_id = match obj
            .get("commandId")
            .or_else(|| obj.get("command_id"))
            .and_then(Value::as_str)
        {
            Some(s) => {
                let trimmed = s.trim();
                if trimmed.is_empty() || trimmed.len() > MAX_COMMAND_ID_LEN {
                    return reject_json(
                        "invalid_schema",
                        "commandId",
                        self.rev,
                        false,
                        "commandId must be 1..=128 non-empty chars",
                    );
                }
                trimmed.to_string()
            }
            None => {
                return reject_json(
                    "invalid_schema",
                    "commandId",
                    self.rev,
                    false,
                    "missing required string field commandId",
                );
            }
        };

        // Optional scope validation (epoch / world).
        if let Some(scope_val) = obj.get("scope") {
            let scope_obj = match scope_val.as_object() {
                Some(m) => m,
                None => {
                    return reject_json(
                        "invalid_schema",
                        "scope",
                        self.rev,
                        false,
                        "scope must be a JSON object",
                    );
                }
            };
            if let Some(epoch_val) = scope_obj.get("epoch") {
                match parse_non_negative_u64(epoch_val) {
                    Some(cmd_epoch) => {
                        if cmd_epoch != self.epoch {
                            return reject_json(
                                "stale_epoch",
                                "scope.epoch",
                                self.rev,
                                false,
                                &format!(
                                    "command epoch {cmd_epoch} does not match active epoch {}",
                                    self.epoch
                                ),
                            );
                        }
                    }
                    None => {
                        return reject_json(
                            "invalid_schema",
                            "scope.epoch",
                            self.rev,
                            false,
                            "scope.epoch must be a non-negative integer",
                        );
                    }
                }
            }
            if let Some(world_val) = scope_obj.get("world") {
                match world_val.as_str() {
                    Some(w) if w == self.world_id => {}
                    Some(_) => {
                        return reject_json(
                            "scope_mismatch",
                            "scope.world",
                            self.rev,
                            false,
                            "command scope.world does not match active world",
                        );
                    }
                    None => {
                        return reject_json(
                            "invalid_schema",
                            "scope.world",
                            self.rev,
                            false,
                            "scope.world must be a string",
                        );
                    }
                }
            }
        }

        // Required kind (or cmd).
        let kind = match obj
            .get("kind")
            .or_else(|| obj.get("cmd"))
            .and_then(Value::as_str)
        {
            Some(k) if !k.trim().is_empty() => k.trim().to_string(),
            _ => {
                return reject_json(
                    "invalid_schema",
                    "kind",
                    self.rev,
                    false,
                    "missing required string field kind",
                );
            }
        };

        let body = obj
            .get("body")
            .cloned()
            .unwrap_or_else(|| Value::Object(Map::new()));

        // Compute canonical payload digest over (kind, body) for idempotency / conflict check.
        let payload_digest = canonical_command_digest(&kind, &body);

        // Idempotency / same-ID-different-payload check BEFORE expectedRev or mutation.
        if let Some(existing) = self.dedup_receipts.get(&command_id) {
            if existing.payload_digest == payload_digest {
                let mut replay = existing.receipt_map.clone();
                replay.insert("replayed".to_string(), Value::Bool(true));
                let json = Value::Object(replay).to_string();
                return GString::from(json.as_str());
            }
            return reject_json(
                "payload_conflict",
                "commandId",
                self.rev,
                false,
                "commandId already committed with a different payload digest",
            );
        }

        // Optional expectedRev (or expected_rev) check.
        if let Some(rev_val) = obj
            .get("expectedRev")
            .or_else(|| obj.get("expected_rev"))
        {
            match parse_non_negative_u64(rev_val) {
                Some(expected_rev) => {
                    if expected_rev != self.rev {
                        return reject_json(
                            "stale_revision",
                            "expectedRev",
                            self.rev,
                            true,
                            &format!(
                                "expectedRev {expected_rev} does not match active rev {}",
                                self.rev
                            ),
                        );
                    }
                }
                None => {
                    return reject_json(
                        "invalid_schema",
                        "expectedRev",
                        self.rev,
                        false,
                        "expectedRev must be a non-negative integer",
                    );
                }
            }
        }

        // Execute against the sole authoritative SeedSession.
        let private_payload = match self.execute_authoritative_command(&kind, &body) {
            Ok(v) => v,
            Err((code, path, detail)) => {
                return reject_json(code, path, self.rev, false, &detail);
            }
        };

        let before_rev = self.rev;
        self.rev = self.rev.saturating_add(1);
        let after_rev = self.rev;
        self.seq = self.seq.saturating_add(1);
        let public_seq = self.seq;

        let mut delta_summary = Map::new();
        delta_summary.insert("kind".to_string(), Value::String(kind.clone()));
        delta_summary.insert("beforeRev".to_string(), Value::from(before_rev));
        delta_summary.insert("afterRev".to_string(), Value::from(after_rev));
        self.push_delta("command_committed", Some(command_id.clone()), Value::Object(delta_summary));

        let mut receipt = Map::new();
        receipt.insert("ok".to_string(), Value::Bool(true));
        receipt.insert("id".to_string(), Value::String(command_id.clone()));
        receipt.insert("epoch".to_string(), Value::from(self.epoch));
        receipt.insert("beforeRev".to_string(), Value::from(before_rev));
        receipt.insert("afterRev".to_string(), Value::from(after_rev));
        receipt.insert("code".to_string(), Value::String("ok".to_string()));
        receipt.insert("publicSeq".to_string(), Value::from(public_seq));
        receipt.insert("replayed".to_string(), Value::Bool(false));
        receipt.insert("privatePayload".to_string(), private_payload);

        self.dedup_receipts.insert(
            command_id,
            DedupRecord {
                payload_digest,
                receipt_map: receipt.clone(),
            },
        );

        let json = Value::Object(receipt).to_string();
        GString::from(json.as_str())
    }

    fn execute_authoritative_command(
        &mut self,
        kind: &str,
        body: &Value,
    ) -> Result<Value, (&'static str, &'static str, String)> {
        match kind {
            "query_summary"
            | "step"
            | "apply_status"
            | "record_dining"
            | "accept_quest"
            | "trigger_quest_event"
            | "long_rest" => {
                let mut cmd_map = match body {
                    Value::Object(m) => m.clone(),
                    Value::Null => Map::new(),
                    _ => {
                        return Err((
                            "invalid_schema",
                            "body",
                            "command body must be a JSON object".to_string(),
                        ));
                    }
                };
                cmd_map.insert("cmd".to_string(), Value::String(kind.to_string()));
                let inner_json = Value::Object(cmd_map).to_string();
                let reply_str = self.session.dispatch_command_json(&inner_json);
                let reply_val: Value = serde_json::from_str(&reply_str).map_err(|err| {
                    (
                        "unavailable",
                        "session",
                        format!("failed to parse session reply: {err}"),
                    )
                })?;
                let ok = reply_val
                    .get("ok")
                    .and_then(Value::as_bool)
                    .unwrap_or(false);
                if !ok {
                    let msg = reply_val
                        .get("error")
                        .and_then(Value::as_str)
                        .unwrap_or("session command rejected")
                        .to_string();
                    return Err(("invalid_schema", "body", msg));
                }
                Ok(reply_val)
            }
            "combat_action" | "npc_intent" | "world_gen_query" | "world_patch" | "noop" => {
                let payload_str = body.to_string();
                let bus_seq = self.session.event_bus.push(
                    self.session.clock.tick,
                    kind,
                    None,
                    payload_str,
                );
                let mut out = Map::new();
                out.insert("ok".to_string(), Value::Bool(true));
                out.insert("kind".to_string(), Value::String(kind.to_string()));
                out.insert("event_bus_seq".to_string(), Value::from(bus_seq));
                out.insert("tick".to_string(), Value::from(self.session.clock.tick));
                Ok(Value::Object(out))
            }
            _ => Err((
                "invalid_schema",
                "kind",
                format!("unsupported command kind '{kind}'"),
            )),
        }
    }

    fn advance_fixed_inner(&mut self, steps: i32) -> i64 {
        if self.lifecycle != LifecycleState::Running || self.paused || steps <= 0 {
            return self.seq as i64;
        }
        let clamped_steps = steps.min(MAX_FIXED_STEPS_PER_CALL) as u64;
        let _ = self.rational_clock.advance_steps(clamped_steps);

        for _ in 0..clamped_steps {
            self.fixed_ms_accum_num = self.fixed_ms_accum_num.saturating_add(1000);
            let step_ms = (self.fixed_ms_accum_num / 60) as u32;
            self.fixed_ms_accum_num %= 60;
            if step_ms > 0 {
                self.session.step(step_ms);
            }
        }

        self.rev = self.rev.saturating_add(1);
        self.seq = self.seq.saturating_add(clamped_steps);

        let mut summary = Map::new();
        summary.insert("steps".to_string(), Value::from(clamped_steps));
        summary.insert("tick".to_string(), Value::from(self.session.clock.tick));
        summary.insert("day".to_string(), Value::from(self.session.clock.day));
        self.push_delta("fixed_step", None, Value::Object(summary));

        self.seq as i64
    }

    fn close_inner(&mut self, epoch: i64) -> bool {
        if self.lifecycle == LifecycleState::Closed {
            return epoch <= 0 || (epoch as u64) == self.epoch;
        }
        if self.lifecycle == LifecycleState::Cold {
            self.lifecycle = LifecycleState::Closed;
            self.paused = true;
            self.rational_clock.set_paused(true);
            return true;
        }
        if epoch > 0 && (epoch as u64) != self.epoch {
            return false;
        }
        self.lifecycle = LifecycleState::Quiescing;
        self.paused = true;
        self.rational_clock.set_paused(true);
        self.dedup_receipts.clear();
        self.delta_log.clear();
        self.lifecycle = LifecycleState::Closed;
        true
    }

    fn push_delta(&mut self, kind: &str, command_id: Option<String>, summary: Value) {
        if self.delta_log.len() >= MAX_DELTA_LOG_ENTRIES {
            let _ = self.delta_log.pop_front();
        }
        self.delta_log.push_back(DeltaEntry {
            seq: self.seq,
            rev: self.rev,
            tick: self.session.clock.tick,
            kind: kind.to_string(),
            command_id,
            summary,
        });
    }
}

fn parse_non_negative_u64(val: &Value) -> Option<u64> {
    if let Some(n) = val.as_u64() {
        return Some(n);
    }
    if let Some(s) = val.as_str() {
        return s.trim().parse::<u64>().ok();
    }
    None
}

fn canonical_command_digest(kind: &str, body: &Value) -> String {
    let mut normalized = String::new();
    normalized.push_str(kind);
    normalized.push('|');
    append_canonical_json(body, &mut normalized);
    let mut hash: u64 = 0xcbf2_9ce4_8422_2325;
    for byte in normalized.as_bytes() {
        hash ^= u64::from(*byte);
        hash = hash.wrapping_mul(0x0000_0100_0000_01b3);
    }
    format!("{hash:016x}")
}

fn append_canonical_json(val: &Value, out: &mut String) {
    match val {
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
                append_canonical_json(item, out);
            }
            out.push(']');
        }
        Value::Object(map) => {
            let mut sorted: BTreeMap<&str, &Value> = BTreeMap::new();
            for (k, v) in map {
                sorted.insert(k.as_str(), v);
            }
            out.push('{');
            for (idx, (k, v)) in sorted.iter().enumerate() {
                if idx > 0 {
                    out.push(',');
                }
                if let Ok(encoded_k) = serde_json::to_string(k) {
                    out.push_str(&encoded_k);
                } else {
                    out.push('"');
                    out.push_str(k);
                    out.push('"');
                }
                out.push(':');
                append_canonical_json(v, out);
            }
            out.push('}');
        }
    }
}

fn open_error_json(
    code: &str,
    detail: &str,
    epoch: u64,
    rev: u64,
    seq: u64,
    lifecycle: LifecycleState,
) -> GString {
    let mut map = Map::new();
    map.insert("ok".to_string(), Value::Bool(false));
    map.insert("code".to_string(), Value::String(code.to_string()));
    map.insert("error".to_string(), Value::String(detail.to_string()));
    map.insert("epoch".to_string(), Value::from(epoch));
    map.insert("rev".to_string(), Value::from(rev));
    map.insert("seq".to_string(), Value::from(seq));
    map.insert(
        "lifecycle_state".to_string(),
        Value::String(lifecycle.as_str().to_string()),
    );
    let json = Value::Object(map).to_string();
    GString::from(json.as_str())
}

fn reject_json(code: &str, path: &str, scope_rev: u64, retryable: bool, detail: &str) -> GString {
    let mut map = Map::new();
    map.insert("ok".to_string(), Value::Bool(false));
    map.insert("code".to_string(), Value::String(code.to_string()));
    map.insert("path".to_string(), Value::String(path.to_string()));
    map.insert("scopeRev".to_string(), Value::from(scope_rev));
    map.insert("retryable".to_string(), Value::Bool(retryable));
    map.insert("error".to_string(), Value::String(detail.to_string()));
    let json = Value::Object(map).to_string();
    GString::from(json.as_str())
}
