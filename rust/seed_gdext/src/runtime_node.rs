//! Godot `Node` wrapper exposing the sole authoritative `SeedSession` writer boundary:
//! lifecycle state machine (`Cold -> Checking -> Prepared -> Running -> Quiescing -> Closed`),
//! epoch fence, single authoritative monotonic `revision` and `tick` from `SeedSession`,
//! unified exact logical clock stepping (`advance_fixed`, `step_ms`, `step_sim_ms`),
//! re-entrancy protection, idempotent command submission (`submit`, `submit_command_with_id`,
//! `dispatch_command_json`), incremental delta polling (`poll_since`), continuity-safe
//! full snapshot save/restore (`capture_full_snapshot_json`, `restore_full_snapshot_json`),
//! causal journal inspection (`explain_last_ticks`), and 100% backwards-compatible M0/M1/204B APIs.

use godot::prelude::*;
use seed_core::clock::{RationalClock, Season};
use seed_core::mill_vertical_slice::{
    HydroMillVerticalSlice, MILL_QUEST_ID, MillStepTelemetry,
};
use seed_core::rule_pack::RulePack;
use seed_core::seed_session::{SeedSession, SessionStepReport};
use seed_core::serde_json::{self, Map, Value};
use seed_core::session_tx::{Command, Principal};
use std::collections::VecDeque;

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

struct CachedQuietStepDict {
    epoch: u64,
    revision: u64,
    tick: u64,
    seq: u64,
    dict: VarDictionary,
}

#[derive(GodotClass)]
#[class(base=Node)]
pub struct SeedRuntimeNode {
    base: Base<Node>,
    /// Sole authoritative simulation state, logical clock, revision counter, and dedup ledger.
    session: SeedSession,
    /// Authoritative V03-N hydro-mill vertical-slice state machine (sluice, wheel, PowerLedger, fluid, quest).
    mill_slice: HydroMillVerticalSlice,
    rational_clock: RationalClock,
    lifecycle: LifecycleState,
    epoch: u64,
    seq: u64,
    world_id: String,
    paused: bool,
    reentry_locked: bool,
    delta_log: VecDeque<DeltaEntry>,
    cached_quiet_step_dict: Option<CachedQuietStepDict>,
    cached_living_entries: Option<(u64, Vec<(GString, Variant)>)>,
    quiet_step_fast_path_hits: u64,
    quiet_delta_skips: u64,
    living_cache_reuses: u64,
    living_cache_rebuilds: u64,
}

#[godot_api]
impl INode for SeedRuntimeNode {
    fn init(base: Base<Node>) -> Self {
        Self {
            base,
            session: SeedSession::new_from_seed(1),
            mill_slice: HydroMillVerticalSlice::new(),
            rational_clock: RationalClock::new_60hz(),
            lifecycle: LifecycleState::Cold,
            epoch: 0,
            seq: 0,
            world_id: "default".to_string(),
            paused: false,
            reentry_locked: false,
            delta_log: VecDeque::new(),
            cached_quiet_step_dict: None,
            cached_living_entries: None,
            quiet_step_fast_path_hits: 0,
            quiet_delta_skips: 0,
            living_cache_reuses: 0,
            living_cache_rebuilds: 0,
        }
    }
}

#[godot_api]
impl SeedRuntimeNode {
    // -------------------------------------------------------------------------
    // Unified Playable Desktop World Contract (Authoritative SeedSession Bridge)
    // -------------------------------------------------------------------------

    /// Open a playable authoritative world from `seed_id` and optional JSON config
    /// (`world_id`, `dt_ms`, `ticks_per_day`, `bootstrap_playable`, `rule_packs`, or `snapshot`).
    #[func]
    pub fn open_world(&mut self, seed_id: i64, config_json: GString) -> bool {
        if self.reentry_locked {
            return false;
        }
        self.reentry_locked = true;
        let ok = self.open_world_inner(seed_id, &config_json.to_string());
        self.reentry_locked = false;
        ok
    }

    /// Advance the authoritative simulation by `delta_ms` milliseconds through the SINGLE
    /// exact logical clock accumulator and return a structured Godot `Dictionary` with live
    /// simulation telemetry (`ok`, `tick`, `revision`, `sim_time_s`, `waterwheel_joules`,
    /// `mill_output_count`, `fluid_total_liters`, `weather`, `time_of_day_hours`,
    /// `player_coins`, `active_quest_count`, `creature_count`, `last_events`,
    /// `active_buffs`, `npc_schedules`, `npc_rumors`, `ecology_states`,
    /// `evolution_candidates`, `professions`, `active_fire_cells`, `ambient_temp_c`).
    #[func]
    pub fn step_sim_ms(&mut self, delta_ms: f64) -> VarDictionary {
        if self.reentry_locked {
            return self.build_step_dict(false, None, Some("reentrancy_rejected"), true);
        }
        if matches!(
            self.lifecycle,
            LifecycleState::Quiescing | LifecycleState::Closed
        ) {
            return self.build_step_dict(false, None, Some("session_closed"), true);
        }
        if self.paused {
            return self.fast_quiet_step_dict();
        }
        if !delta_ms.is_finite() || delta_ms < 0.0 {
            return self.build_step_dict(false, None, Some("invalid_delta_ms"), true);
        }

        self.reentry_locked = true;
        self.ensure_running_if_cold();
        let prev_tick = self.session.clock.tick;
        let prev_status_len = self.session.status_store.len();
        let prev_mill_output = self.session.mill_output_count;
        let prev_coins = self.session.player_coins;
        let res = self.session.try_step_f64_ms(delta_ms);
        let out = match res {
            Ok(report) => {
                if report.ticks_advanced == 0 {
                    self.fast_quiet_step_dict()
                } else {
                    self.seq = self.seq.saturating_add(report.ticks_advanced);
                    self.cached_quiet_step_dict = None;
                    let has_events = !report.emitted_events.is_empty()
                        || report.accepted_rule_count > 0
                        || report.rejected_rule_count > 0;
                    if has_events {
                        let mut summary = Map::new();
                        summary.insert("delta_ms".to_string(), Value::from(delta_ms));
                        summary.insert(
                            "ticks_advanced".to_string(),
                            Value::from(report.ticks_advanced),
                        );
                        summary.insert("tick".to_string(), Value::from(report.tick));
                        summary.insert("revision".to_string(), Value::from(report.revision));
                        self.push_delta("step_sim_ms", None, Value::Object(summary));
                    } else {
                        self.quiet_delta_skips = self.quiet_delta_skips.saturating_add(1);
                    }
                    let living_dirty = has_events
                        || (prev_tick / 10 != report.tick / 10)
                        || !self.session.fire_front.frontier_current().is_empty()
                        || self.session.status_store.len() != prev_status_len
                        || self.session.mill_output_count != prev_mill_output
                        || self.session.player_coins != prev_coins
                        || self
                            .cached_living_entries
                            .as_ref()
                            .is_none_or(|(ep, _)| *ep != self.epoch);
                    let dict = self.build_step_dict(true, Some(&report), None, !living_dirty);
                    let mut quiet_copy = dict.duplicate_shallow();
                    quiet_copy.set("ticks_advanced", 0_i64);
                    if !report.emitted_events.is_empty() {
                        let empty_events = Array::<GString>::new();
                        quiet_copy.set("last_events", &empty_events);
                    }
                    self.cached_quiet_step_dict = Some(CachedQuietStepDict {
                        epoch: self.epoch,
                        revision: self.session.revision,
                        tick: self.session.clock.tick,
                        seq: self.seq,
                        dict: quiet_copy,
                    });
                    dict
                }
            }
            Err(rej) => self.build_step_dict(false, None, Some(rej.code.as_str()), true),
        };
        self.reentry_locked = false;
        out
    }

    /// Return quiet-tick fast-path cache counters for performance diagnostics & tests.
    #[func]
    pub fn get_step_cache_stats(&self) -> VarDictionary {
        let mut d = VarDictionary::new();
        d.set("quiet_fast_path_hits", self.quiet_step_fast_path_hits as i64);
        d.set("quiet_delta_skips", self.quiet_delta_skips as i64);
        d.set("living_cache_reuses", self.living_cache_reuses as i64);
        d.set("living_cache_rebuilds", self.living_cache_rebuilds as i64);
        d.set("delta_log_len", self.delta_log.len() as i64);
        d
    }

    /// Execute an idempotent command identified by `cmd_id` and JSON body `cmd_json`
    /// through the single authoritative `SeedSession` transaction pipeline.
    /// Supports bucket scoop/pour, hydro/fire/ice spell cast, melee/turn combat,
    /// quest accept/turn-in, trade/craft, waterwheel/mill sync, weather/buff trigger,
    /// and door/chest interaction.
    #[func]
    pub fn submit_command_with_id(&mut self, cmd_id: GString, cmd_json: GString) -> VarDictionary {
        let mut dict = VarDictionary::new();
        if self.reentry_locked {
            dict.set("ok", false);
            dict.set("code", "reentrancy_rejected");
            dict.set("reason", "reentrancy_rejected");
            dict.set("revision", self.session.revision as i64);
            dict.set("error", "re-entrant call rejected");
            return dict;
        }
        if matches!(
            self.lifecycle,
            LifecycleState::Quiescing | LifecycleState::Closed
        ) {
            dict.set("ok", false);
            dict.set("code", "unavailable");
            dict.set("reason", "session_closed");
            dict.set("revision", self.session.revision as i64);
            dict.set("error", "runtime session is closed");
            return dict;
        }

        let cid = cmd_id.to_string();
        let raw_cmd = cmd_json.to_string();
        if cid.trim().is_empty() || cid.trim().len() > MAX_COMMAND_ID_LEN {
            dict.set("ok", false);
            dict.set("code", "invalid_schema");
            dict.set("reason", "invalid_command_id");
            dict.set("revision", self.session.revision as i64);
            dict.set("error", "cmd_id must be 1..=128 non-empty chars");
            return dict;
        }
        if raw_cmd.len() > MAX_COMMAND_PAYLOAD_BYTES {
            dict.set("ok", false);
            dict.set("code", "invalid_schema");
            dict.set("reason", "payload_too_large");
            dict.set("revision", self.session.revision as i64);
            dict.set("error", "cmd_json exceeds size limit");
            return dict;
        }

        self.reentry_locked = true;
        self.ensure_running_if_cold();

        if let Some(mill_dict) = self.try_dispatch_mill_command(cid.trim(), &raw_cmd) {
            self.reentry_locked = false;
            return mill_dict;
        }

        let reply_str = self
            .session
            .dispatch_command_with_id(cid.trim(), &raw_cmd);

        if let Ok(Value::Object(ref map)) = serde_json::from_str::<Value>(&reply_str) {
            let ok = map.get("ok").and_then(Value::as_bool).unwrap_or(false);
            let replayed = map
                .get("replayed")
                .and_then(Value::as_bool)
                .unwrap_or(false);
            if ok && !replayed {
                self.seq = self.seq.saturating_add(1);
                self.invalidate_step_caches();
                self.push_delta(
                    "command_committed",
                    Some(cid.trim().to_string()),
                    Value::Object(map.clone()),
                );
            }
            for (k, v) in map {
                let gv = json_to_variant(v);
                dict.set(k.as_str(), &gv);
            }
            if !ok {
                if !map.contains_key("reason") {
                    let reason = map
                        .get("code")
                        .and_then(Value::as_str)
                        .unwrap_or("command_rejected");
                    dict.set("reason", reason);
                }
                if !map.contains_key("error") {
                    let err_msg = map
                        .get("code")
                        .and_then(Value::as_str)
                        .unwrap_or("command rejected");
                    dict.set("error", err_msg);
                }
            }
            dict.set("seq", self.seq as i64);
            dict.set("raw_json", reply_str.as_str());
        } else {
            dict.set("ok", false);
            dict.set("code", "internal_error");
            dict.set("reason", "internal_error");
            dict.set("error", "malformed runtime command reply");
            dict.set("revision", self.session.revision as i64);
            dict.set("raw_json", reply_str.as_str());
        }

        self.reentry_locked = false;
        dict
    }

    /// Return the full structured JSON world state for HUD, quests, inventory,
    /// ecology creatures, fluid basins, waterwheel/mill progress, weather/buffs,
    /// interactables, active rules, and causal trace tail.
    #[func]
    pub fn get_world_state_json(&self) -> GString {
        let json = self.session.world_state_json();
        GString::from(json.as_str())
    }

    /// Capture a continuity-safe, save-guarded, CRC32-verified full JSON snapshot
    /// (including logical clock sub-tick remainder, fluid sources/sinks/port bindings/totals,
    /// single-spend power ledger, active rule packs, dedup receipts, and causal journal).
    #[func]
    pub fn capture_full_snapshot_json(&mut self) -> GString {
        if self.reentry_locked {
            return GString::from("{\"ok\":false,\"code\":\"reentrancy_rejected\"}");
        }
        self.reentry_locked = true;
        let guard_entered = self.session.begin_save_guard().is_ok();
        let out = match self.session.snapshot_json() {
            Ok(json) => GString::from(json.as_str()),
            Err(err) => {
                godot_error!("SeedRuntimeNode::capture_full_snapshot_json failed: {}", err);
                let mut map = Map::new();
                map.insert("ok".to_string(), Value::Bool(false));
                map.insert("error".to_string(), Value::String(err.to_string()));
                GString::from(Value::Object(map).to_string().as_str())
            }
        };
        if guard_entered {
            self.session.end_save_guard();
        }
        self.reentry_locked = false;
        out
    }

    /// Validate and atomically restore a full continuity-safe snapshot JSON without
    /// mutating the live session if verification fails.
    #[func]
    pub fn restore_full_snapshot_json(&mut self, snapshot_json: GString) -> bool {
        if self.reentry_locked {
            return false;
        }
        self.reentry_locked = true;
        let raw = snapshot_json.to_string();
        let prev_lifecycle = self.lifecycle;
        self.lifecycle = LifecycleState::Checking;
        let ok = match self.session.restore_candidate(&raw) {
            Ok(restored) => {
                self.lifecycle = LifecycleState::Prepared;
                let world_id = if !restored.scope.world.trim().is_empty() {
                    restored.scope.world.clone()
                } else {
                    format!("world_{}", restored.world_seed)
                };
                self.commit_opened_session(restored, world_id);
                true
            }
            Err(err) => {
                self.lifecycle = prev_lifecycle;
                godot_error!("SeedRuntimeNode::restore_full_snapshot_json failed: {}", err);
                false
            }
        };
        self.reentry_locked = false;
        ok
    }

    // -------------------------------------------------------------------------
    // V03-N Authoritative Hydro-Mill Mechanical Work, Power Ledger & Quest API
    // -------------------------------------------------------------------------

    /// Set the authoritative sluice gate aperture in `[0.0, 1.0]`.
    /// Rejects out-of-range or non-finite values fail-closed (`ok: false`).
    #[func]
    pub fn mill_set_sluice(&mut self, aperture: f32) -> VarDictionary {
        if let Some(err_dict) = self.check_mill_guard() {
            return err_dict;
        }
        self.reentry_locked = true;
        self.ensure_running_if_cold();
        let dict = self.mill_set_sluice_inner(aperture);
        self.reentry_locked = false;
        dict
    }

    /// Advance coupled hydro-mill physics (sluice weir discharge -> waterwheel torque & RPM ->
    /// single-spend PowerLedger -> authoritative 36 J/sack mill grinding orders).
    #[func]
    pub fn mill_step_physics(&mut self, dt_sec: f32) -> VarDictionary {
        if let Some(err_dict) = self.check_mill_guard() {
            return err_dict;
        }
        if self.paused {
            let mut dict = self.mill_telemetry_dict(&self.mill_slice.telemetry(0.0, 0));
            dict.set("paused", true);
            return dict;
        }
        self.reentry_locked = true;
        self.ensure_running_if_cold();
        let dict = self.mill_step_physics_inner(dt_sec);
        self.reentry_locked = false;
        dict
    }

    /// Lock or unlock the waterwheel drive shaft for physical zero-work reaction verification.
    #[func]
    pub fn mill_set_shaft_locked(&mut self, locked: bool) -> VarDictionary {
        if let Some(err_dict) = self.check_mill_guard() {
            return err_dict;
        }
        self.reentry_locked = true;
        self.ensure_running_if_cold();
        let telemetry = self.mill_slice.set_shaft_locked(locked);
        self.seq = self.seq.saturating_add(1);
        self.invalidate_step_caches();
        let dict = self.mill_telemetry_dict(&telemetry);
        self.reentry_locked = false;
        dict
    }

    /// Scoop conserved water from the canal plunge pool into the wooden bucket.
    #[func]
    pub fn mill_bucket_scoop(&mut self, liters: f32) -> VarDictionary {
        if let Some(err_dict) = self.check_mill_guard() {
            return err_dict;
        }
        self.reentry_locked = true;
        self.ensure_running_if_cold();
        let dict = self.mill_bucket_scoop_inner(liters);
        self.reentry_locked = false;
        dict
    }

    /// Pour conserved water from the wooden bucket into the blue-stone mill trough.
    #[func]
    pub fn mill_bucket_pour_trough(&mut self, liters: f32) -> VarDictionary {
        if let Some(err_dict) = self.check_mill_guard() {
            return err_dict;
        }
        self.reentry_locked = true;
        self.ensure_running_if_cold();
        let dict = self.mill_bucket_pour_trough_inner(liters);
        self.reentry_locked = false;
        dict
    }

    /// Accept the `q_hydro_mill` contract from Tomas (Stage 0 -> Stage 1/2).
    #[func]
    pub fn mill_accept_contract(&mut self) -> VarDictionary {
        if let Some(err_dict) = self.check_mill_guard() {
            return err_dict;
        }
        self.reentry_locked = true;
        self.ensure_running_if_cold();
        let dict = self.mill_accept_contract_inner();
        self.reentry_locked = false;
        dict
    }

    /// Atomically settle `q_hydro_mill` once real flour (`>= 2` sacks via PowerLedger) and
    /// conserved trough water (`>= 10.0 L` via bucket pour) are verified. Strictly idempotent;
    /// second claim always rejects with `ok: false, reason: "already_settled"`.
    #[func]
    pub fn mill_settle_contract(&mut self) -> VarDictionary {
        if let Some(err_dict) = self.check_mill_guard() {
            return err_dict;
        }
        self.reentry_locked = true;
        self.ensure_running_if_cold();
        let dict = self.mill_settle_contract_inner();
        self.reentry_locked = false;
        dict
    }

    /// Query live authoritative hydro-mill telemetry without mutating state.
    #[func]
    pub fn mill_query_state(&self) -> VarDictionary {
        self.mill_telemetry_dict(&self.mill_slice.telemetry(0.0, 0))
    }

    /// Capture a bit-exact, SHA-256 signed JSON snapshot of the hydro-mill vertical slice.
    #[func]
    pub fn mill_get_state_json(&self) -> GString {
        match self.mill_slice.to_snapshot_json() {
            Ok(json) => GString::from(json.as_str()),
            Err(err) => {
                let mut map = Map::new();
                map.insert("ok".to_string(), Value::Bool(false));
                map.insert("code".to_string(), Value::String(err.code().to_string()));
                map.insert("reason".to_string(), Value::String(err.code().to_string()));
                map.insert("error".to_string(), Value::String(err.to_string()));
                GString::from(Value::Object(map).to_string().as_str())
            }
        }
    }

    /// Verify and atomically restore a signed hydro-mill JSON snapshot (F5/F9 cold restore).
    /// Returns `false` and leaves live state untouched on any digest or invariant mismatch.
    #[func]
    pub fn mill_restore_state_json(&mut self, json: GString) -> bool {
        if self.reentry_locked
            || matches!(
                self.lifecycle,
                LifecycleState::Quiescing | LifecycleState::Closed
            )
        {
            return false;
        }
        self.reentry_locked = true;
        let ok = match HydroMillVerticalSlice::from_snapshot_json(&json.to_string()) {
            Ok(restored) => {
                self.mill_slice = restored;
                self.seq = self.seq.saturating_add(1);
                self.invalidate_step_caches();
                true
            }
            Err(_) => false,
        };
        self.reentry_locked = false;
        ok
    }

    /// Return the 64-character lowercase FIPS 180-4 SHA-256 hex digest of the live hydro-mill state.
    #[func]
    pub fn mill_get_digest(&self) -> GString {
        let digest = self.mill_slice.state_digest_sha256();
        GString::from(digest.as_str())
    }

    /// Return the most recent `limit` causal journal / `explain()` records as JSON
    /// for debugging and HUD inspection.
    #[func]
    pub fn explain_last_ticks(&self, limit: i32) -> GString {
        let clamped = limit.clamp(1, 512) as usize;
        let json = self.session.explain_json(clamped);
        GString::from(json.as_str())
    }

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
                self.session.revision,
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
    /// Routes directly through the single authoritative `SeedSession` transaction pipeline,
    /// preserving exact 204B camelCase Receipt/Reject JSON fields and idempotency semantics.
    #[func]
    pub fn submit(&mut self, command_bytes: PackedByteArray) -> GString {
        if self.reentry_locked {
            return reject_json(
                "reentrancy_rejected",
                "runtime",
                self.session.revision,
                true,
                "re-entrant call to SeedRuntimeNode::submit rejected",
            );
        }
        self.reentry_locked = true;
        let out = self.submit_inner(command_bytes.as_slice());
        self.reentry_locked = false;
        out
    }

    /// Advance the authoritative simulation by `steps` fixed 60 Hz steps through the SAME
    /// exact logical clock accumulator as `step_ms` and `step_sim_ms`, returning the
    /// updated monotonic projection `seq`.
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
        map.insert("rev".to_string(), Value::from(self.session.revision));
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

    /// Return the single authoritative monotonic world revision directly from `SeedSession`.
    #[func]
    pub fn get_revision(&self) -> i64 {
        self.session.revision as i64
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

    /// Advance the deterministic simulation by `dt_ms` milliseconds through the exact
    /// unified logical clock accumulator (identical to `advance_fixed` & `step_sim_ms`).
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
        self.ensure_running_if_cold();
        if let Ok(report) = self.session.try_step(dt_ms as u32) {
            if report.ticks_advanced > 0 {
                self.seq = self.seq.saturating_add(report.ticks_advanced);
                self.invalidate_step_caches();
                let mut summary = Map::new();
                summary.insert("dt_ms".to_string(), Value::from(dt_ms));
                summary.insert("ticks_advanced".to_string(), Value::from(report.ticks_advanced));
                summary.insert("tick".to_string(), Value::from(report.tick));
                summary.insert("revision".to_string(), Value::from(report.revision));
                self.push_delta("step_ms", None, Value::Object(summary));
            }
        }
        self.reentry_locked = false;
    }

    /// Return the current deterministic simulation tick directly from `SeedSession`.
    #[func]
    pub fn get_tick(&self) -> i64 {
        self.session.clock.tick as i64
    }

    /// Dispatch a JSON-encoded session command through the single authoritative
    /// `SeedSession` transaction pipeline and return the JSON response envelope.
    #[func]
    pub fn dispatch_command_json(&mut self, cmd_json: GString) -> GString {
        if self.reentry_locked {
            return reject_json(
                "reentrancy_rejected",
                "runtime",
                self.session.revision,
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
                self.session.revision,
                false,
                "runtime session is closed",
            );
        }
        self.reentry_locked = true;
        self.ensure_running_if_cold();
        let reply = self.session.dispatch_command_json(&cmd_json.to_string());
        if let Ok(Value::Object(ref map)) = serde_json::from_str::<Value>(&reply) {
            let ok = map.get("ok").and_then(Value::as_bool).unwrap_or(false);
            let replayed = map
                .get("replayed")
                .and_then(Value::as_bool)
                .unwrap_or(false);
            if ok && !replayed {
                self.seq = self.seq.saturating_add(1);
                self.invalidate_step_caches();
                let cmd_id = map
                    .get("command_id")
                    .and_then(Value::as_str)
                    .map(str::to_string);
                self.push_delta("legacy_command", cmd_id, Value::Object(map.clone()));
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
        self.restore_full_snapshot_json(snapshot)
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
        map.insert("rev".to_string(), Value::from(self.session.revision));
        map.insert("revision".to_string(), Value::from(self.session.revision));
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
            "sim_time_s".to_string(),
            Value::from(self.session.clock.total_sim_seconds()),
        );
        map.insert(
            "time_of_day_hours".to_string(),
            Value::from(self.session.clock.time_of_day_hours()),
        );
        map.insert(
            "weather".to_string(),
            Value::String(self.session.current_weather_label()),
        );
        map.insert(
            "waterwheel_joules".to_string(),
            Value::from(self.session.fluid_exchange.cumulative_load_work_j),
        );
        map.insert(
            "mill_output_count".to_string(),
            Value::from(self.session.mill_output_count),
        );
        map.insert(
            "fluid_total_liters".to_string(),
            Value::from(
                self.session.fluid_ledger.total_liquid_liters()
                    + self.session.fluid_ledger.total_frozen_liters(),
            ),
        );
        map.insert(
            "player_coins".to_string(),
            Value::from(self.session.player_coins),
        );
        map.insert(
            "creature_count".to_string(),
            Value::from(self.session.ecology_creatures.len() as u64),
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

    /// Return the compile-time Cargo `OPT_LEVEL` (`"0"`, `"1"`, `"2"`, `"3"`, `"s"`, `"z"`).
    #[func]
    pub fn get_build_opt_level(&self) -> GString {
        GString::from(crate::SEED_BUILD_OPT_LEVEL)
    }

    /// Return the compile-time Cargo `PROFILE` (`"release"`, `"debug"`, `"release-lowram"`, etc.).
    #[func]
    pub fn get_build_profile(&self) -> GString {
        GString::from(crate::SEED_BUILD_PROFILE)
    }

    /// Return `true` iff `seed_gdext` was compiled with compiler optimizations enabled (`OPT_LEVEL != "0"`).
    #[func]
    pub fn is_optimized_build(&self) -> bool {
        crate::SEED_IS_OPTIMIZED_BUILD
    }

    /// Return structured compile-time build profile metadata for boot diagnostics & opt-level guards.
    #[func]
    pub fn get_build_info(&self) -> VarDictionary {
        let mut d = VarDictionary::new();
        d.set("opt_level", &GString::from(crate::SEED_BUILD_OPT_LEVEL));
        d.set("profile", &GString::from(crate::SEED_BUILD_PROFILE));
        d.set("is_optimized", crate::SEED_IS_OPTIMIZED_BUILD);
        d.set("target_os", &GString::from(crate::SEED_BUILD_TARGET_OS));
        d.set("target_arch", &GString::from(crate::SEED_BUILD_TARGET_ARCH));
        d
    }
}

impl SeedRuntimeNode {
    fn ensure_running_if_cold(&mut self) {
        if self.lifecycle == LifecycleState::Cold {
            self.epoch = self.epoch.saturating_add(1);
            self.session.scope.epoch = self.epoch;
            self.session.scope.world = self.world_id.clone();
            self.lifecycle = LifecycleState::Running;
        }
    }

    fn open_world_inner(&mut self, seed_id: i64, config_str: &str) -> bool {
        if config_str.len() > MAX_OPEN_PAYLOAD_BYTES {
            return false;
        }
        let cfg_obj = if config_str.trim().is_empty() {
            Map::new()
        } else {
            match serde_json::from_str::<Value>(config_str) {
                Ok(Value::Object(m)) => m,
                _ => return false,
            }
        };

        let prev_lifecycle = self.lifecycle;
        self.lifecycle = LifecycleState::Checking;

        let explicit_world_id = cfg_obj
            .get("world_id")
            .or_else(|| cfg_obj.get("world"))
            .and_then(Value::as_str)
            .map(str::trim)
            .filter(|s| !s.is_empty() && s.len() <= 128)
            .map(str::to_string);

        let mut next_session = if let Some(snap_val) = cfg_obj.get("snapshot") {
            let snap_str = match snap_val {
                Value::String(s) => s.clone(),
                Value::Object(_) => snap_val.to_string(),
                _ => {
                    self.lifecycle = prev_lifecycle;
                    return false;
                }
            };
            match SeedSession::restore_snapshot_json(&snap_str) {
                Ok(restored) => restored,
                Err(_) => {
                    self.lifecycle = prev_lifecycle;
                    return false;
                }
            }
        } else {
            let mut s = SeedSession::new_from_seed(seed_id as u64);
            if let Some(dt_ms) = cfg_obj
                .get("dt_ms")
                .and_then(parse_non_negative_u64)
                .filter(|&v| v > 0 && v <= 1000)
            {
                s.clock.dt_ms = dt_ms as u32;
            }
            if let Some(tpd) = cfg_obj
                .get("ticks_per_day")
                .and_then(parse_non_negative_u64)
                .filter(|&v| v > 0)
            {
                s.clock.ticks_per_day = tpd;
            }
            let should_bootstrap = cfg_obj
                .get("bootstrap_playable")
                .and_then(Value::as_bool)
                .unwrap_or(true);
            if should_bootstrap {
                let cfg_val = Value::Object(cfg_obj.clone());
                s.bootstrap_playable_world(Some(&cfg_val));
            }
            s
        };

        if let Some(packs_val) = cfg_obj.get("rule_packs") {
            let packs: Vec<RulePack> = match serde_json::from_value(packs_val.clone()) {
                Ok(p) => p,
                Err(_) => {
                    self.lifecycle = prev_lifecycle;
                    return false;
                }
            };
            if next_session.install_rule_packs(&packs).is_err() {
                self.lifecycle = prev_lifecycle;
                return false;
            }
        }

        self.lifecycle = LifecycleState::Prepared;
        let world_id = explicit_world_id
            .or_else(|| {
                if !next_session.scope.world.trim().is_empty() {
                    Some(next_session.scope.world.clone())
                } else {
                    None
                }
            })
            .unwrap_or_else(|| format!("world_{}", next_session.world_seed));
        self.commit_opened_session(next_session, world_id);
        true
    }

    fn invalidate_step_caches(&mut self) {
        self.cached_quiet_step_dict = None;
        self.cached_living_entries = None;
    }

    fn fast_quiet_step_dict(&mut self) -> VarDictionary {
        let key = (
            self.epoch,
            self.session.revision,
            self.session.clock.tick,
            self.seq,
        );
        if let Some(ref cached) = self.cached_quiet_step_dict {
            if (cached.epoch, cached.revision, cached.tick, cached.seq) == key {
                self.quiet_step_fast_path_hits = self.quiet_step_fast_path_hits.saturating_add(1);
                return cached.dict.duplicate_shallow();
            }
        }
        let dict = self.build_step_dict(true, None, None, true);
        self.cached_quiet_step_dict = Some(CachedQuietStepDict {
            epoch: key.0,
            revision: key.1,
            tick: key.2,
            seq: key.3,
            dict: dict.duplicate_shallow(),
        });
        dict
    }

    fn build_step_dict(
        &mut self,
        ok: bool,
        report: Option<&SessionStepReport>,
        err: Option<&str>,
        reuse_living_cache: bool,
    ) -> VarDictionary {
        let mut dict = VarDictionary::new();
        dict.set("ok", ok);
        dict.set("tick", self.session.clock.tick as i64);
        dict.set("revision", self.session.revision as i64);
        dict.set("sim_time_s", self.session.clock.total_sim_seconds());
        dict.set(
            "waterwheel_joules",
            self.session.fluid_exchange.cumulative_load_work_j,
        );
        dict.set("mill_output_count", self.session.mill_output_count as i64);
        dict.set(
            "fluid_total_liters",
            self.session.fluid_ledger.total_liquid_liters()
                + self.session.fluid_ledger.total_frozen_liters(),
        );
        let weather_label = self.session.current_weather_label();
        dict.set("weather", weather_label.as_str());
        dict.set("time_of_day_hours", self.session.clock.time_of_day_hours());
        dict.set("player_coins", self.session.player_coins as i64);
        dict.set(
            "active_quest_count",
            self.session.quest_engine.active_quests().len() as i64,
        );
        dict.set(
            "creature_count",
            self.session.ecology_creatures.len() as i64,
        );

        let mut events_arr = Array::<GString>::new();
        if let Some(rep) = report {
            for ev in &rep.emitted_events {
                let gs = GString::from(ev.as_str());
                events_arr.push(&gs);
            }
            dict.set("ticks_advanced", rep.ticks_advanced as i64);
        } else {
            dict.set("ticks_advanced", 0_i64);
        }
        dict.set("last_events", &events_arr);
        dict.set("seq", self.seq as i64);
        dict.set("day", self.session.clock.day as i64);
        dict.set(
            "ambient_temp_c",
            self.session
                .last_weather
                .as_ref()
                .map(|w| f64::from(w.temperature_c))
                .unwrap_or_else(|| f64::from(self.session.clock.ambient_temp_c())),
        );
        dict.set(
            "available_power_j",
            self.session.power_ledger.available_j() as f64,
        );
        // Enrich step telemetry with live living-world domain state for HUD & NPC/ecology runtimes.
        // Reuse cached Variant entries on quiet ticks to skip allocating serde_json::Map every frame.
        let can_reuse = reuse_living_cache
            && self
                .cached_living_entries
                .as_ref()
                .is_some_and(|(ep, _)| *ep == self.epoch);
        if can_reuse {
            self.living_cache_reuses = self.living_cache_reuses.saturating_add(1);
            if let Some((_, ref entries)) = self.cached_living_entries {
                for (k, gv) in entries {
                    dict.set(k, gv);
                }
            }
        } else {
            self.living_cache_rebuilds = self.living_cache_rebuilds.saturating_add(1);
            let living_map = self.session.living_world_telemetry_map();
            let mut entries: Vec<(GString, Variant)> = Vec::with_capacity(living_map.len());
            for (k, v) in &living_map {
                if k == "ambient_temp_c" {
                    continue;
                }
                let gk = GString::from(k.as_str());
                let gv = json_to_variant(v);
                dict.set(&gk, &gv);
                entries.push((gk, gv));
            }
            self.cached_living_entries = Some((self.epoch, entries));
        }
        if let Some(msg) = err {
            dict.set("error", msg);
        }
        dict
    }

    fn open_inner(&mut self, bytes: &[u8]) -> GString {
        let rev_now = self.session.revision;
        if bytes.is_empty() || bytes.len() > MAX_OPEN_PAYLOAD_BYTES {
            return open_error_json(
                "invalid_schema",
                "open payload length out of bounds",
                self.epoch,
                rev_now,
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
                    rev_now,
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
                    rev_now,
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
                    rev_now,
                    self.seq,
                    self.lifecycle,
                );
            }
        };

        let prev_lifecycle = self.lifecycle;
        self.lifecycle = LifecycleState::Checking;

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
                            rev_now,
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
                        rev_now,
                        self.seq,
                        self.lifecycle,
                    );
                }
            }
        }

        let explicit_world_id = match obj.get("world_id").or_else(|| obj.get("world")) {
            Some(Value::String(s)) => {
                let trimmed = s.trim();
                if trimmed.is_empty() || trimmed.len() > 128 {
                    self.lifecycle = prev_lifecycle;
                    return open_error_json(
                        "invalid_schema",
                        "world_id must be a non-empty string up to 128 chars",
                        self.epoch,
                        rev_now,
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
                    rev_now,
                    self.seq,
                    self.lifecycle,
                );
            }
            None => None,
        };

        let staged_session = if obj.contains_key("schema_version")
            || obj.contains_key("digest_crc32")
            || obj.contains_key("payload")
        {
            match self.session.restore_candidate(raw_str) {
                Ok(restored) => restored,
                Err(err) => {
                    self.lifecycle = prev_lifecycle;
                    return open_error_json(
                        "invalid_schema",
                        &format!("snapshot pre-check failed: {err}"),
                        self.epoch,
                        rev_now,
                        self.seq,
                        self.lifecycle,
                    );
                }
            }
        } else if let Some(snap_val) = obj.get("snapshot") {
            let snap_str = match snap_val {
                Value::String(s) => s.clone(),
                Value::Object(_) => snap_val.to_string(),
                _ => {
                    self.lifecycle = prev_lifecycle;
                    return open_error_json(
                        "invalid_schema",
                        "snapshot field must be a JSON string or object",
                        self.epoch,
                        rev_now,
                        self.seq,
                        self.lifecycle,
                    );
                }
            };
            match self.session.restore_candidate(&snap_str) {
                Ok(restored) => restored,
                Err(err) => {
                    self.lifecycle = prev_lifecycle;
                    return open_error_json(
                        "invalid_schema",
                        &format!("embedded snapshot pre-check failed: {err}"),
                        self.epoch,
                        rev_now,
                        self.seq,
                        self.lifecycle,
                    );
                }
            }
        } else if let Some(seed_val) = obj.get("seed").or_else(|| obj.get("world_seed")) {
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
                    rev_now,
                    self.seq,
                    self.lifecycle,
                );
            }
            match parse_non_negative_u64(seed_val) {
                Some(seed) => {
                    let mut s = SeedSession::new_from_seed(seed);
                    if obj
                        .get("bootstrap_playable")
                        .and_then(Value::as_bool)
                        .unwrap_or(false)
                    {
                        s.bootstrap_playable_world(Some(&parsed));
                    }
                    s
                }
                None => {
                    self.lifecycle = prev_lifecycle;
                    return open_error_json(
                        "invalid_schema",
                        "seed must be a non-negative u64 integer",
                        self.epoch,
                        rev_now,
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
                rev_now,
                self.seq,
                self.lifecycle,
            );
        };

        self.lifecycle = LifecycleState::Prepared;
        let world_id = explicit_world_id
            .or_else(|| {
                if !staged_session.scope.world.trim().is_empty() {
                    Some(staged_session.scope.world.clone())
                } else {
                    None
                }
            })
            .unwrap_or_else(|| format!("world_{}", staged_session.world_seed));
        self.commit_opened_session(staged_session, world_id);

        let mut map = Map::new();
        map.insert("ok".to_string(), Value::Bool(true));
        map.insert("code".to_string(), Value::String("ok".to_string()));
        map.insert("epoch".to_string(), Value::from(self.epoch));
        map.insert("rev".to_string(), Value::from(self.session.revision));
        map.insert("revision".to_string(), Value::from(self.session.revision));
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

    fn commit_opened_session(&mut self, mut next_session: SeedSession, world_id: String) {
        self.epoch = self.epoch.saturating_add(1);
        next_session.scope.epoch = self.epoch;
        next_session.scope.world = world_id.clone();
        self.session = next_session;
        self.mill_slice = HydroMillVerticalSlice::new();
        self.rational_clock = RationalClock::new_60hz();
        self.paused = false;
        self.world_id = world_id;
        self.seq = 1;
        self.delta_log.clear();
        self.invalidate_step_caches();
        self.lifecycle = LifecycleState::Running;

        let mut summary = Map::new();
        summary.insert("world_id".to_string(), Value::String(self.world_id.clone()));
        summary.insert("world_seed".to_string(), Value::from(self.session.world_seed));
        summary.insert("epoch".to_string(), Value::from(self.epoch));
        summary.insert("rev".to_string(), Value::from(self.session.revision));
        self.push_delta("session_opened", None, Value::Object(summary));
    }

    fn submit_inner(&mut self, bytes: &[u8]) -> GString {
        let rev_now = self.session.revision;
        if self.lifecycle != LifecycleState::Running {
            return reject_json(
                "unavailable",
                "lifecycle",
                rev_now,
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
                rev_now,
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
                    rev_now,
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
                    rev_now,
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
                    rev_now,
                    false,
                    "command payload must be a JSON object",
                );
            }
        };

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
                        rev_now,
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
                    rev_now,
                    false,
                    "missing required string field commandId",
                );
            }
        };

        if let Some(scope_val) = obj.get("scope") {
            let scope_obj = match scope_val.as_object() {
                Some(m) => m,
                None => {
                    return reject_json(
                        "invalid_schema",
                        "scope",
                        rev_now,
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
                                rev_now,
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
                            rev_now,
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
                            rev_now,
                            false,
                            "command scope.world does not match active world",
                        );
                    }
                    None => {
                        return reject_json(
                            "invalid_schema",
                            "scope.world",
                            rev_now,
                            false,
                            "scope.world must be a string",
                        );
                    }
                }
            }
        }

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
                    rev_now,
                    false,
                    "missing required string field kind",
                );
            }
        };

        let body = obj
            .get("body")
            .cloned()
            .unwrap_or_else(|| Value::Object(Map::new()));

        let expected_rev = match obj
            .get("expectedRev")
            .or_else(|| obj.get("expected_rev"))
        {
            Some(rev_val) => match parse_non_negative_u64(rev_val) {
                Some(r) => r,
                None => {
                    return reject_json(
                        "invalid_schema",
                        "expectedRev",
                        rev_now,
                        false,
                        "expectedRev must be a non-negative integer",
                    );
                }
            },
            None => rev_now,
        };

        let actor_id = obj
            .get("actorId")
            .or_else(|| obj.get("actor_id"))
            .and_then(Value::as_str)
            .map(str::trim)
            .filter(|s| !s.is_empty())
            .unwrap_or("host")
            .to_string();
        let role = obj
            .get("role")
            .and_then(Value::as_str)
            .unwrap_or("host")
            .to_string();

        // Sync scope before executing through the SINGLE authoritative SeedSession tx pipeline.
        self.session.scope.epoch = self.epoch;
        self.session.scope.world = self.world_id.clone();

        let principal = Principal::new(actor_id, role, self.epoch, vec!["*".to_string()]);
        let cmd = Command {
            v: 1,
            scope: self.session.scope.clone(),
            command_id: command_id.clone(),
            expected_rev,
            kind: kind.clone(),
            body,
        };

        let prepared = match self.session.prepare(&principal, &cmd) {
            Ok(p) => p,
            Err(rej) => {
                return reject_json(
                    rej.code.as_str(),
                    &rej.path,
                    rej.scope_rev,
                    rej.retryable,
                    &rej.to_string(),
                );
            }
        };
        let was_replay = prepared.events.iter().any(|e| e == "tx_replay");

        let committed = match self.session.commit(prepared) {
            Ok(r) => r,
            Err(rej) => {
                return reject_json(
                    rej.code.as_str(),
                    &rej.path,
                    rej.scope_rev,
                    rej.retryable,
                    &rej.to_string(),
                );
            }
        };

        if !was_replay {
            self.seq = self.seq.saturating_add(1);
            self.invalidate_step_caches();
            let mut delta_summary = Map::new();
            delta_summary.insert("kind".to_string(), Value::String(kind));
            delta_summary.insert("beforeRev".to_string(), Value::from(committed.before_rev));
            delta_summary.insert("afterRev".to_string(), Value::from(committed.after_rev));
            self.push_delta(
                "command_committed",
                Some(command_id),
                Value::Object(delta_summary),
            );
        }

        let mut receipt = Map::new();
        receipt.insert("ok".to_string(), Value::Bool(true));
        receipt.insert("id".to_string(), Value::String(committed.id));
        receipt.insert("epoch".to_string(), Value::from(committed.epoch));
        receipt.insert("beforeRev".to_string(), Value::from(committed.before_rev));
        receipt.insert("afterRev".to_string(), Value::from(committed.after_rev));
        receipt.insert("code".to_string(), Value::String(committed.code));
        receipt.insert("publicSeq".to_string(), Value::from(committed.public_seq));
        receipt.insert("replayed".to_string(), Value::Bool(was_replay));
        receipt.insert(
            "privatePayload".to_string(),
            committed
                .private_payload
                .unwrap_or_else(|| Value::Object(Map::new())),
        );

        let json = Value::Object(receipt).to_string();
        GString::from(json.as_str())
    }

    fn advance_fixed_inner(&mut self, steps: i32) -> i64 {
        if self.lifecycle != LifecycleState::Running || self.paused || steps <= 0 {
            return self.seq as i64;
        }
        let clamped_steps = steps.min(MAX_FIXED_STEPS_PER_CALL) as u64;
        let _ = self.rational_clock.advance_steps(clamped_steps);

        if let Ok(report) = self.session.try_step_fixed_60hz(clamped_steps) {
            if report.ticks_advanced > 0 {
                self.seq = self.seq.saturating_add(report.ticks_advanced);
                self.invalidate_step_caches();
                let mut summary = Map::new();
                summary.insert("steps".to_string(), Value::from(clamped_steps));
                summary.insert("ticks_advanced".to_string(), Value::from(report.ticks_advanced));
                summary.insert("tick".to_string(), Value::from(report.tick));
                summary.insert("revision".to_string(), Value::from(report.revision));
                summary.insert("day".to_string(), Value::from(self.session.clock.day));
                self.push_delta("fixed_step", None, Value::Object(summary));
            }
        }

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
        self.delta_log.clear();
        self.invalidate_step_caches();
        self.lifecycle = LifecycleState::Closed;
        true
    }

    fn push_delta(&mut self, kind: &str, command_id: Option<String>, summary: Value) {
        if self.delta_log.len() >= MAX_DELTA_LOG_ENTRIES {
            let _ = self.delta_log.pop_front();
        }
        self.delta_log.push_back(DeltaEntry {
            seq: self.seq,
            rev: self.session.revision,
            tick: self.session.clock.tick,
            kind: kind.to_string(),
            command_id,
            summary,
        });
    }

    fn check_mill_guard(&self) -> Option<VarDictionary> {
        if self.reentry_locked {
            return Some(self.mill_error_dict(
                "reentrancy_rejected",
                "re-entrant call rejected",
            ));
        }
        if matches!(
            self.lifecycle,
            LifecycleState::Quiescing | LifecycleState::Closed
        ) {
            return Some(self.mill_error_dict(
                "session_closed",
                "runtime session is closed",
            ));
        }
        None
    }

    fn mill_error_dict(&self, reason: &str, error_msg: &str) -> VarDictionary {
        let mut dict = VarDictionary::new();
        dict.set("ok", false);
        dict.set("code", reason);
        dict.set("reason", reason);
        dict.set("error", error_msg);
        dict.set("quest_id", MILL_QUEST_ID);
        dict.set("quest_stage", self.mill_slice.quest_stage.as_u8() as i64);
        dict.set("quest_stage_name", self.mill_slice.quest_stage.as_str());
        dict.set("flour_sacks", self.mill_slice.flour_sacks as i64);
        dict.set("trough_liters", self.mill_slice.trough_liters());
        dict.set("ready_to_settle", self.mill_slice.ready_to_settle());
        dict.set("revision", self.session.revision as i64);
        dict.set("seq", self.seq as i64);
        dict
    }

    fn mill_telemetry_dict(&self, t: &MillStepTelemetry) -> VarDictionary {
        let mut dict = VarDictionary::new();
        dict.set("ok", true);
        dict.set("dt_sec", t.dt_sec);
        dict.set("sluice_aperture", t.sluice_aperture);
        dict.set("discharge_m3s", t.discharge_m3s);
        dict.set("wheel_rpm", t.wheel_rpm);
        dict.set("wheel_omega_rad_s", t.wheel_omega_rad_s);
        dict.set("wheel_angle_rad", t.wheel_angle_rad);
        dict.set("fluid_torque_nm", t.fluid_torque_nm);
        dict.set("reaction_torque_nm", t.reaction_torque_nm);
        dict.set("mechanical_power_w", t.mechanical_power_w);
        dict.set("load_power_w", t.load_power_w);
        dict.set("accumulated_j", t.accumulated_j);
        dict.set("available_power_j", t.available_power_j);
        dict.set("consumed_power_j", t.consumed_power_j);
        dict.set(
            "required_power_per_sack_j",
            t.required_power_per_sack_j as i64,
        );
        dict.set(
            "power_conservation_error_j",
            t.power_conservation_error_j as i64,
        );
        dict.set("flour_sacks", t.flour_sacks as i64);
        dict.set("total_flour_produced", t.total_flour_produced as i64);
        dict.set("delivered_flour_sacks", t.delivered_flour_sacks as i64);
        dict.set("step_flour_produced", t.step_flour_produced as i64);
        dict.set("grain_remaining", t.grain_remaining as i64);
        dict.set("bucket_liters", t.bucket_liters);
        dict.set("trough_liters", t.trough_liters);
        dict.set("canal_liters", t.canal_liters);
        dict.set("mass_conservation_error_l", t.mass_conservation_error_l);
        dict.set("quest_id", MILL_QUEST_ID);
        dict.set("quest_stage", t.quest_stage.as_u8() as i64);
        dict.set("quest_stage_name", t.quest_stage.as_str());
        dict.set("ready_to_settle", t.ready_to_settle);
        dict.set("step_count", t.step_count as i64);
        dict.set("sim_time_s", t.sim_time_s);
        dict.set("shaft_locked", t.shaft_locked);
        dict.set("player_coins", self.mill_slice.player_coins as i64);
        dict.set("player_xp", self.mill_slice.player_xp as i64);
        dict.set("guild_reputation", self.mill_slice.guild_reputation as i64);
        dict.set("seq", self.seq as i64);
        dict
    }

    fn mill_set_sluice_inner(&mut self, aperture: f32) -> VarDictionary {
        match self.mill_slice.set_sluice_aperture(aperture) {
            Ok(out) => {
                self.seq = self.seq.saturating_add(1);
                self.invalidate_step_caches();
                let mut summary = Map::new();
                summary.insert("aperture".to_string(), Value::from(out.sluice_aperture));
                summary.insert("discharge_m3s".to_string(), Value::from(out.discharge_m3s));
                self.push_delta("mill_set_sluice", None, Value::Object(summary));

                let mut dict = VarDictionary::new();
                dict.set("ok", true);
                dict.set("sluice_aperture", out.sluice_aperture);
                dict.set("gate_flow_factor", out.gate_flow_factor);
                dict.set("discharge_m3s", out.discharge_m3s);
                dict.set("stream_connected", out.stream_connected);
                dict.set("wheel_rpm", out.wheel_rpm);
                dict.set("quest_id", MILL_QUEST_ID);
                dict.set("quest_stage", out.quest_stage.as_u8() as i64);
                dict.set("quest_stage_name", out.quest_stage.as_str());
                dict.set("ready_to_settle", out.ready_to_settle);
                dict.set("seq", self.seq as i64);
                dict
            }
            Err(err) => self.mill_error_dict(err.code(), &err.to_string()),
        }
    }

    fn mill_step_physics_inner(&mut self, dt_sec: f32) -> VarDictionary {
        match self.mill_slice.step_physics(dt_sec) {
            Ok(telemetry) => {
                if dt_sec > 0.0 {
                    self.seq = self.seq.saturating_add(1);
                }
                self.mill_telemetry_dict(&telemetry)
            }
            Err(err) => self.mill_error_dict(err.code(), &err.to_string()),
        }
    }

    fn mill_bucket_scoop_inner(&mut self, liters: f32) -> VarDictionary {
        match self.mill_slice.bucket_scoop(liters) {
            Ok(out) => {
                self.seq = self.seq.saturating_add(1);
                self.invalidate_step_caches();
                let mut summary = Map::new();
                summary.insert("scooped_liters".to_string(), Value::from(out.scooped_liters));
                summary.insert("bucket_liters".to_string(), Value::from(out.bucket_liters));
                self.push_delta("mill_bucket_scoop", None, Value::Object(summary));

                let mut dict = VarDictionary::new();
                dict.set("ok", true);
                dict.set("requested_liters", out.requested_liters);
                dict.set("scooped_liters", out.scooped_liters);
                dict.set("bucket_liters", out.bucket_liters);
                dict.set("bucket_capacity_liters", out.bucket_capacity_liters);
                dict.set("canal_liters", out.canal_liters);
                dict.set("trough_liters", out.trough_liters);
                dict.set("mass_conservation_error_l", out.mass_conservation_error_l);
                dict.set("quest_id", MILL_QUEST_ID);
                dict.set("quest_stage", out.quest_stage.as_u8() as i64);
                dict.set("quest_stage_name", out.quest_stage.as_str());
                dict.set("ready_to_settle", out.ready_to_settle);
                dict.set("seq", self.seq as i64);
                dict
            }
            Err(err) => self.mill_error_dict(err.code(), &err.to_string()),
        }
    }

    fn mill_bucket_pour_trough_inner(&mut self, liters: f32) -> VarDictionary {
        match self.mill_slice.bucket_pour_trough(liters) {
            Ok(out) => {
                self.seq = self.seq.saturating_add(1);
                self.invalidate_step_caches();
                let mut summary = Map::new();
                summary.insert("poured_liters".to_string(), Value::from(out.poured_liters));
                summary.insert("trough_liters".to_string(), Value::from(out.trough_liters));
                self.push_delta("mill_bucket_pour_trough", None, Value::Object(summary));

                let mut dict = VarDictionary::new();
                dict.set("ok", true);
                dict.set("requested_liters", out.requested_liters);
                dict.set("poured_liters", out.poured_liters);
                dict.set("accepted_liters", out.accepted_liters);
                dict.set("overflow_liters", out.overflow_liters);
                dict.set("bucket_liters", out.bucket_liters);
                dict.set("trough_liters", out.trough_liters);
                dict.set("trough_target_liters", out.trough_target_liters);
                dict.set("trough_satisfied", out.trough_satisfied);
                dict.set("mass_conservation_error_l", out.mass_conservation_error_l);
                dict.set("quest_id", MILL_QUEST_ID);
                dict.set("quest_stage", out.quest_stage.as_u8() as i64);
                dict.set("quest_stage_name", out.quest_stage.as_str());
                dict.set("ready_to_settle", out.ready_to_settle);
                dict.set("seq", self.seq as i64);
                dict
            }
            Err(err) => self.mill_error_dict(err.code(), &err.to_string()),
        }
    }

    fn mill_accept_contract_inner(&mut self) -> VarDictionary {
        match self.mill_slice.accept_contract() {
            Ok(out) => {
                self.seq = self.seq.saturating_add(1);
                self.invalidate_step_caches();
                let mut summary = Map::new();
                summary.insert("quest_id".to_string(), Value::String(out.quest_id.clone()));
                summary.insert(
                    "quest_stage".to_string(),
                    Value::from(out.quest_stage.as_u8()),
                );
                self.push_delta("mill_accept_contract", None, Value::Object(summary));

                let mut dict = VarDictionary::new();
                dict.set("ok", true);
                dict.set("quest_id", out.quest_id.as_str());
                dict.set("overseer_npc_id", out.overseer_npc_id.as_str());
                dict.set("quest_stage", out.quest_stage.as_u8() as i64);
                dict.set("quest_stage_name", out.quest_stage.as_str());
                dict.set("required_flour_sacks", out.required_flour_sacks as i64);
                dict.set(
                    "required_power_per_sack_j",
                    out.required_power_per_sack_j as i64,
                );
                dict.set("required_trough_liters", out.required_trough_liters);
                dict.set("flour_sacks", out.flour_sacks as i64);
                dict.set("trough_liters", out.trough_liters);
                dict.set("ready_to_settle", out.ready_to_settle);
                dict.set("seq", self.seq as i64);
                dict
            }
            Err(err) => self.mill_error_dict(err.code(), &err.to_string()),
        }
    }

    fn mill_settle_contract_inner(&mut self) -> VarDictionary {
        match self.mill_slice.settle_contract() {
            Ok(receipt) => {
                self.session.player_coins = self
                    .session
                    .player_coins
                    .saturating_add(receipt.coins_awarded);
                self.seq = self.seq.saturating_add(1);
                self.invalidate_step_caches();
                let mut summary = Map::new();
                summary.insert(
                    "receipt_id".to_string(),
                    Value::String(receipt.receipt_id.clone()),
                );
                summary.insert(
                    "coins_awarded".to_string(),
                    Value::from(receipt.coins_awarded),
                );
                summary.insert("xp_awarded".to_string(), Value::from(receipt.xp_awarded));
                summary.insert(
                    "reputation_awarded".to_string(),
                    Value::from(receipt.reputation_awarded),
                );
                self.push_delta("mill_contract_settled", None, Value::Object(summary));

                let mut dict = VarDictionary::new();
                dict.set("ok", true);
                dict.set("quest_id", receipt.quest_id.as_str());
                dict.set("overseer_npc_id", receipt.overseer_npc_id.as_str());
                dict.set("worksite_id", receipt.worksite_id.as_str());
                dict.set("faction_id", receipt.faction_id.as_str());
                dict.set("quest_stage", self.mill_slice.quest_stage.as_u8() as i64);
                dict.set("quest_stage_name", self.mill_slice.quest_stage.as_str());
                dict.set("ready_to_settle", false);
                dict.set("receipt_id", receipt.receipt_id.as_str());
                dict.set(
                    "receipt_digest_sha256",
                    receipt.receipt_digest_sha256.as_str(),
                );
                dict.set(
                    "flour_sacks_delivered",
                    receipt.flour_sacks_delivered as i64,
                );
                dict.set("flour_sacks_remaining", self.mill_slice.flour_sacks as i64);
                dict.set("power_consumed_j", receipt.power_consumed_j as i64);
                dict.set("trough_liters_verified", receipt.trough_liters_verified);
                dict.set("coins_awarded", receipt.coins_awarded as i64);
                dict.set("xp_awarded", receipt.xp_awarded as i64);
                dict.set("reputation_awarded", receipt.reputation_awarded as i64);
                dict.set("player_coins", self.mill_slice.player_coins as i64);
                dict.set("player_xp", self.mill_slice.player_xp as i64);
                dict.set("guild_reputation", self.mill_slice.guild_reputation as i64);
                dict.set("work_order_count", receipt.work_order_ids.len() as i64);
                dict.set("seq", self.seq as i64);
                dict
            }
            Err(err) => self.mill_error_dict(err.code(), &err.to_string()),
        }
    }

    fn try_dispatch_mill_command(&mut self, cmd_id: &str, raw_cmd: &str) -> Option<VarDictionary> {
        let parsed: Value = serde_json::from_str(raw_cmd).ok()?;
        let obj = parsed.as_object()?;
        let kind = obj
            .get("kind")
            .or_else(|| obj.get("cmd"))
            .and_then(Value::as_str)?
            .trim();
        let body = obj
            .get("body")
            .and_then(Value::as_object)
            .unwrap_or(obj);

        let mut dict = match kind {
            "mill_set_sluice" => match body
                .get("aperture")
                .or_else(|| body.get("opening01"))
                .and_then(Value::as_f64)
            {
                Some(a) => self.mill_set_sluice_inner(a as f32),
                None => self.mill_error_dict(
                    "invalid_schema",
                    "mill_set_sluice requires numeric field aperture",
                ),
            },
            "mill_step_physics" => match body
                .get("dt_sec")
                .or_else(|| body.get("dt"))
                .and_then(Value::as_f64)
            {
                Some(dt) => self.mill_step_physics_inner(dt as f32),
                None => self.mill_error_dict(
                    "invalid_schema",
                    "mill_step_physics requires numeric field dt_sec",
                ),
            },
            "mill_bucket_scoop" => match body.get("liters").and_then(Value::as_f64) {
                Some(l) => self.mill_bucket_scoop_inner(l as f32),
                None => self.mill_error_dict(
                    "invalid_schema",
                    "mill_bucket_scoop requires numeric field liters",
                ),
            },
            "mill_bucket_pour_trough" => match body.get("liters").and_then(Value::as_f64) {
                Some(l) => self.mill_bucket_pour_trough_inner(l as f32),
                None => self.mill_error_dict(
                    "invalid_schema",
                    "mill_bucket_pour_trough requires numeric field liters",
                ),
            },
            "mill_accept_contract" => self.mill_accept_contract_inner(),
            "mill_settle_contract" | "deliver_mill_order" => self.mill_settle_contract_inner(),
            "mill_set_shaft_locked" => match body.get("locked").and_then(Value::as_bool) {
                Some(locked) => {
                    let t = self.mill_slice.set_shaft_locked(locked);
                    self.seq = self.seq.saturating_add(1);
                    self.mill_telemetry_dict(&t)
                }
                None => self.mill_error_dict(
                    "invalid_schema",
                    "mill_set_shaft_locked requires boolean field locked",
                ),
            },
            "query_mill_state" => self.mill_telemetry_dict(&self.mill_slice.telemetry(0.0, 0)),
            _ => return None,
        };
        dict.set("command_id", cmd_id);
        dict.set("kind", kind);
        Some(dict)
    }
}

fn json_to_variant(val: &Value) -> Variant {
    match val {
        Value::Null => Variant::nil(),
        Value::Bool(b) => b.to_variant(),
        Value::Number(n) => {
            if let Some(i) = n.as_i64() {
                i.to_variant()
            } else if let Some(u) = n.as_u64() {
                (u as i64).to_variant()
            } else if let Some(f) = n.as_f64() {
                f.to_variant()
            } else {
                Variant::nil()
            }
        }
        Value::String(s) => GString::from(s.as_str()).to_variant(),
        Value::Array(items) => {
            let mut arr = VarArray::new();
            for item in items {
                let v = json_to_variant(item);
                arr.push(&v);
            }
            arr.to_variant()
        }
        Value::Object(map) => {
            let mut dict = VarDictionary::new();
            for (k, v) in map {
                let gv = json_to_variant(v);
                dict.set(k.as_str(), &gv);
            }
            dict.to_variant()
        }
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
