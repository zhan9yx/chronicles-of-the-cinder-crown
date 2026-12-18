//! Godot `Node` bridge exposing `seed_core::dialogue_policy::DialoguePolicyEngine`
//! for M3 Wave 309 Seat 309B (`local_dialogue_node`).
//!
//! Auto-registered by `rust/seed_gdext/build.rs` under ticket `"309B"`.
//! Zero `.unwrap()`, zero `.expect()`, zero `unsafe`, zero `std::time`.

use godot::prelude::*;
use seed_core::dialogue_policy::{
    CancelReason, DialogueContextState, DialoguePolicyEngine, DialogueTelemetryRecord,
    FIRST_TOKEN_TIMEOUT_MS, LocalDialogueSettings, MAX_INPUT_CHARS, MAX_LINE_CHARS,
    MAX_OUTER_REPLY_CHARS, PLACEHOLDER_ACTOR_ID, TOTAL_TIMEOUT_MS, is_valid_loopback_endpoint,
};
use seed_core::serde_json::{self, json};

fn encode_json(value: serde_json::Value) -> GString {
    match serde_json::to_string(&value) {
        Ok(text) => GString::from(&text),
        Err(_) => GString::from("{\"ok\":false,\"code\":\"encode_error\"}"),
    }
}

fn parse_cancel_reason(raw: &str) -> CancelReason {
    match raw {
        "consent_revoked" => CancelReason::ConsentRevoked,
        "actor_switched" => CancelReason::ActorSwitched,
        "entered_combat" => CancelReason::EnteredCombat,
        "entered_room" => CancelReason::EnteredRoom,
        "epoch_changed" => CancelReason::EpochChanged,
        "timeout_first_token" => CancelReason::TimeoutFirstToken,
        "timeout_total" => CancelReason::TimeoutTotal,
        _ => CancelReason::Manual,
    }
}

#[derive(GodotClass)]
#[class(base=Node)]
pub struct SeedLocalDialogueNode {
    base: Base<Node>,
    engine: DialoguePolicyEngine,
}

#[godot_api]
impl INode for SeedLocalDialogueNode {
    fn init(base: Base<Node>) -> Self {
        Self {
            base,
            engine: DialoguePolicyEngine::new(LocalDialogueSettings::default()),
        }
    }
}

#[godot_api]
impl SeedLocalDialogueNode {
    /// Updates local-only dialogue consent and endpoint settings (defaults OFF).
    #[func]
    #[allow(clippy::too_many_arguments)]
    pub fn configure_local_dialogue(
        &mut self,
        enabled: bool,
        explicit_consent: bool,
        revoked: bool,
        remote_allowed: bool,
        provider: GString,
        endpoint: GString,
        model: GString,
        quantization: GString,
        no_redirect: bool,
    ) -> GString {
        let settings = LocalDialogueSettings {
            enabled,
            explicit_consent,
            revoked,
            remote_allowed,
            provider: provider.to_string(),
            endpoint: endpoint.to_string(),
            model: model.to_string(),
            quantization: quantization.to_string(),
            no_redirect,
        };
        let valid = settings.validate_for_background();
        self.engine.update_settings(settings);
        match valid {
            Ok(()) => encode_json(json!({
                "ok": true,
                "background_permitted": true
            })),
            Err(reason) => encode_json(json!({
                "ok": false,
                "background_permitted": false,
                "reason": reason
            })),
        }
    }

    /// Evaluates `suggest(allowedFacts, style, epoch)` synchronously.
    /// Always returns the deterministic rule line first and never mutates world state.
    #[func]
    #[allow(clippy::too_many_arguments)]
    pub fn suggest(
        &mut self,
        allowed_facts_json: GString,
        style: GString,
        epoch: i64,
        actor_id: GString,
        fallback_zh: GString,
        in_combat: bool,
        in_room: bool,
        p95_frame_ms: f32,
    ) -> GString {
        let facts: Vec<String> = serde_json::from_str(&allowed_facts_json.to_string())
            .unwrap_or_default();
        let safe_epoch = if epoch >= 0 { epoch as u64 } else { 0 };
        let actor_str = actor_id.to_string();
        let ctx = DialogueContextState {
            epoch: safe_epoch,
            active_actor_id: actor_str.clone(),
            in_combat,
            in_room,
            p95_frame_ms,
        };
        let out = self.engine.suggest(
            &facts,
            &style.to_string(),
            safe_epoch,
            &actor_str,
            &fallback_zh.to_string(),
            &ctx,
        );
        encode_json(json!({
            "ok": true,
            "suggestion": out
        }))
    }

    /// Validates an async local model response; accepted candidates affect NEXT display only.
    #[func]
    pub fn submit_candidate(
        &mut self,
        request_id: i64,
        candidate_epoch: i64,
        raw_outer_json: GString,
        elapsed_first_token_ms: i32,
        elapsed_total_ms: i32,
    ) -> GString {
        let req_id = if request_id > 0 {
            request_id as u64
        } else {
            0
        };
        let epoch = if candidate_epoch >= 0 {
            candidate_epoch as u64
        } else {
            0
        };
        let first_ms = if elapsed_first_token_ms >= 0 {
            elapsed_first_token_ms as u32
        } else {
            u32::MAX
        };
        let total_ms = if elapsed_total_ms >= 0 {
            elapsed_total_ms as u32
        } else {
            u32::MAX
        };
        let res = self.engine.submit_candidate(
            req_id,
            epoch,
            &raw_outer_json.to_string(),
            first_ms,
            total_ms,
        );
        encode_json(json!({
            "ok": res.accepted,
            "resolution": res
        }))
    }

    /// Cancels any pending background request and clears cached next-display candidates.
    #[func]
    pub fn cancel_pending(&mut self, reason: GString) -> bool {
        let parsed = parse_cancel_reason(&reason.to_string());
        self.engine.cancel_pending(parsed)
    }

    /// Revokes explicit local consent and cancels pending work immediately.
    #[func]
    pub fn on_revoke_consent(&mut self) -> bool {
        self.engine.on_revoke_consent()
    }

    /// Notifies actor switch and cancels any pending work for the previous actor.
    #[func]
    pub fn on_actor_switch(&mut self, new_actor_id: GString) -> bool {
        self.engine.on_actor_switch(&new_actor_id.to_string())
    }

    /// Notifies entering combat and cancels pending background work.
    #[func]
    pub fn on_enter_combat(&mut self) -> bool {
        self.engine.on_enter_combat()
    }

    /// Notifies entering a multiplayer room and cancels pending background work.
    #[func]
    pub fn on_enter_room(&mut self) -> bool {
        self.engine.on_enter_room()
    }

    /// Validates a loopback endpoint literal, explicit port, and fixed provider path.
    #[func]
    pub fn validate_endpoint(&self, endpoint: GString, provider: GString) -> bool {
        is_valid_loopback_endpoint(&endpoint.to_string(), &provider.to_string())
    }

    /// Records measured local model telemetry (model name, quantization, latency, RAM; never bundled weights).
    #[func]
    pub fn record_telemetry(
        &mut self,
        model_name: GString,
        quantization: GString,
        cold_latency_ms: i32,
        warm_latency_ms: i32,
        memory_mb: i32,
    ) -> GString {
        let rec = DialogueTelemetryRecord {
            model_name: model_name.to_string(),
            quantization: quantization.to_string(),
            cold_latency_ms: cold_latency_ms.max(0) as u32,
            warm_latency_ms: warm_latency_ms.max(0) as u32,
            memory_mb: memory_mb.max(0) as u32,
            bundled_weights: false,
        };
        self.engine.record_telemetry(rec.clone());
        encode_json(json!({
            "ok": true,
            "telemetry": rec
        }))
    }

    /// Returns static 309B policy bounds as JSON.
    #[func]
    pub fn get_policy_limits(&self) -> GString {
        encode_json(json!({
            "max_input_chars": MAX_INPUT_CHARS,
            "max_outer_reply_chars": MAX_OUTER_REPLY_CHARS,
            "max_line_chars": MAX_LINE_CHARS,
            "first_token_timeout_ms": FIRST_TOKEN_TIMEOUT_MS,
            "total_timeout_ms": TOTAL_TIMEOUT_MS,
            "placeholder_actor_id": PLACEHOLDER_ACTOR_ID
        }))
    }
}
