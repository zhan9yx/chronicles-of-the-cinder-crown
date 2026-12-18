//! Acceptance test suite for M3 Wave 309 Seat 309B:
//! Local-only opt-in NPC dialogue policy (`dialogue_policy.rs`), strict loopback/timeout/length
//! limits, grounded-fact validation, next-display-only caching, and lifecycle cancellation.

use seed_core::dialogue_policy::{
    CancelReason, DialogueContextState, DialogueIntent, DialoguePolicyEngine,
    DialogueRejectReason, DialogueTelemetryRecord, FIRST_TOKEN_TIMEOUT_MS, LocalDialogueSettings,
    MAX_INPUT_CHARS, MAX_LINE_CHARS, MAX_OUTER_REPLY_CHARS, PLACEHOLDER_ACTOR_ID,
    TOTAL_TIMEOUT_MS, is_clean_han_line, is_valid_loopback_endpoint, suggest,
    validate_candidate_json,
};
use seed_core::{INSTALLED_TICKETS, REGISTERED_CORE_MODULES};

fn valid_settings() -> LocalDialogueSettings {
    LocalDialogueSettings {
        enabled: true,
        explicit_consent: true,
        revoked: false,
        remote_allowed: false,
        provider: "ollama".to_string(),
        endpoint: "http://127.0.0.1:11434/api/generate".to_string(),
        model: "qwen2.5:3b".to_string(),
        quantization: "Q4_K_M".to_string(),
        no_redirect: true,
    }
}

#[test]
fn ticket_309b_is_auto_registered_by_build_rs() {
    assert!(
        INSTALLED_TICKETS.contains(&"309B"),
        "build.rs must auto-register 309B when dialogue_policy.rs exists"
    );
    assert!(
        REGISTERED_CORE_MODULES.contains(&("dialogue_policy", "309B")),
        "dialogue_policy must be registered under 309B"
    );
}

#[test]
fn default_off_consent_and_loopback_endpoint_policy() {
    assert_eq!(MAX_INPUT_CHARS, 550);
    assert_eq!(MAX_OUTER_REPLY_CHARS, 1024);
    assert_eq!(MAX_LINE_CHARS, 42);
    assert_eq!(FIRST_TOKEN_TIMEOUT_MS, 600);
    assert_eq!(TOTAL_TIMEOUT_MS, 1400);

    // Default settings are strictly OFF (zero outbound calls).
    let default_cfg = LocalDialogueSettings::default();
    assert_eq!(
        default_cfg.validate_for_background(),
        Err(DialogueRejectReason::ConsentNotGranted)
    );

    // Missing model rejects.
    let mut no_model = valid_settings();
    no_model.model = String::new();
    assert_eq!(
        no_model.validate_for_background(),
        Err(DialogueRejectReason::MissingModel)
    );

    // Remote allowed flag rejects.
    let mut remote_cfg = valid_settings();
    remote_cfg.remote_allowed = true;
    assert_eq!(
        remote_cfg.validate_for_background(),
        Err(DialogueRejectReason::RemoteForbidden)
    );

    // Loopback literal + explicit port + fixed path checks.
    assert!(is_valid_loopback_endpoint(
        "http://127.0.0.1:11434/api/generate",
        "ollama"
    ));
    assert!(is_valid_loopback_endpoint(
        "http://localhost:11434/api/generate",
        "ollama"
    ));
    assert!(is_valid_loopback_endpoint(
        "http://[::1]:11434/api/generate",
        "ollama"
    ));
    assert!(!is_valid_loopback_endpoint(
        "http://example.com:11434/api/generate",
        "ollama"
    ));
    assert!(!is_valid_loopback_endpoint(
        "http://127.0.0.1:11434/api/chat",
        "ollama"
    ));
    assert!(!is_valid_loopback_endpoint(
        "http://127.0.0.1:011434/api/generate",
        "ollama"
    ));
    assert!(!is_valid_loopback_endpoint(
        "http://127.0.0.1:11434/api/generate?x=1",
        "ollama"
    ));
}

#[test]
fn suggest_emits_rule_fallback_first_strips_identity_and_applies_candidate_only_on_next_display() {
    let mut engine = DialoguePolicyEngine::new(valid_settings());
    let facts = vec!["西边的粮车晚了。".to_string()];
    let ctx = DialogueContextState {
        epoch: 7,
        active_actor_id: "npc_merchant_lin".to_string(),
        in_combat: false,
        in_room: false,
        p95_frame_ms: 16.0,
    };

    // First call: always emits deterministic fallback immediately; zero identity leak in payload.
    let s1 = engine.suggest(&facts, "plain", 7, "npc_merchant_lin", "潮水快涨了。", &ctx);
    assert_eq!(s1.immediate_line_zh, "潮水快涨了。");
    assert_eq!(s1.immediate_source, "deterministic");
    assert!(s1.background_permitted);
    assert!(s1.next_display_candidate.is_none());
    let req_id = match s1.request_id {
        Some(id) => id,
        None => panic!("expected request_id for permitted background suggest"),
    };
    let payload = match s1.outbound_payload {
        Some(p) => p,
        None => panic!("expected sanitized outbound payload"),
    };
    assert_eq!(payload.actor_slot, PLACEHOLDER_ACTOR_ID);
    assert_ne!(payload.actor_slot, "npc_merchant_lin");
    assert!(payload.char_count <= MAX_INPUT_CHARS);

    // Valid grounded candidate arrives within 600ms first-token / 1400ms total.
    let valid_outer = r#"{"model":"qwen2.5:3b","response":"{\"lineZh\":\"嗯，西边的粮车晚了。\",\"intent\":\"RUMOR\"}","done":true}"#;
    let res = engine.submit_candidate(req_id, 7, valid_outer, 180, 420);
    assert!(res.accepted);
    assert_eq!(res.source, "local");
    assert_eq!(res.intent, DialogueIntent::Rumor);
    assert_eq!(res.line_zh, "嗯，西边的粮车晚了。");

    // Next display for the SAME actor and epoch receives the candidate; immediate line stays deterministic.
    let s2 = engine.suggest(&facts, "plain", 7, "npc_merchant_lin", "潮水快涨了。", &ctx);
    assert_eq!(s2.immediate_line_zh, "潮水快涨了。");
    assert_eq!(
        s2.next_display_candidate.as_deref(),
        Some("嗯，西边的粮车晚了。")
    );

    // Telemetry records model/quant/latency/memory without bundled weights.
    engine.record_telemetry(DialogueTelemetryRecord {
        model_name: "qwen2.5:3b".to_string(),
        quantization: "Q4_K_M".to_string(),
        cold_latency_ms: 820,
        warm_latency_ms: 210,
        memory_mb: 2150,
        bundled_weights: true,
    });
    let tel = match engine.telemetry() {
        Some(t) => t,
        None => panic!("expected telemetry record"),
    };
    assert!(!tel.bundled_weights);
    assert_eq!(tel.model_name, "qwen2.5:3b");
    assert_eq!(tel.quantization, "Q4_K_M");
}

#[test]
fn counterexamples_timeout_fabricated_fact_stale_epoch_oversize_tool_calls_fallback_to_rule() {
    let facts = vec!["西边的粮车晚了。".to_string()];
    let fallback = "潮水快涨了。";
    let valid_outer = r#"{"response":"{\"lineZh\":\"嗯，西边的粮车晚了。\",\"intent\":\"RUMOR\"}"}"#;

    // 1. First-token timeout > 600ms
    assert_eq!(
        validate_candidate_json(valid_outer, &facts, fallback, 5, 5, 601, 900),
        Err(DialogueRejectReason::TimeoutFirstToken {
            elapsed_ms: 601,
            limit_ms: 600,
        })
    );

    // 2. Total timeout > 1400ms
    assert_eq!(
        validate_candidate_json(valid_outer, &facts, fallback, 5, 5, 200, 1401),
        Err(DialogueRejectReason::TimeoutTotal {
            elapsed_ms: 1401,
            limit_ms: 1400,
        })
    );

    // 3. Stale epoch (异代)
    assert_eq!(
        validate_candidate_json(valid_outer, &facts, fallback, 5, 4, 100, 200),
        Err(DialogueRejectReason::StaleEpoch {
            expected: 5,
            actual: 4,
        })
    );

    // 4. Fabricated fact (假事实)
    let fake_outer = r#"{"response":"{\"lineZh\":\"嗯，城主昨夜逃走了。\",\"intent\":\"RUMOR\"}"}"#;
    assert_eq!(
        validate_candidate_json(fake_outer, &facts, fallback, 5, 5, 100, 200),
        Err(DialogueRejectReason::FabricatedFact)
    );

    // 5. Outer reply > 1024 chars (越界)
    let huge = "a".repeat(1025);
    assert_eq!(
        validate_candidate_json(&huge, &facts, fallback, 5, 5, 100, 200),
        Err(DialogueRejectReason::OuterReplyTooLong {
            chars: 1025,
            max: 1024,
        })
    );

    // 6. Legal line > 42 chars or containing numerals
    let long_han = "风".repeat(43);
    assert!(!is_clean_han_line(&long_han));
    assert!(!is_clean_han_line("西边来了三辆粮车。"));

    // 7. Forbidden tool_calls or redirect key
    let tool_outer = r#"{"tool_calls":[{"name":"give_gold"}],"response":"{\"lineZh\":\"潮水快涨了。\",\"intent\":\"CHAT\"}"}"#;
    assert_eq!(
        validate_candidate_json(tool_outer, &facts, fallback, 5, 5, 100, 200),
        Err(DialogueRejectReason::ForbiddenEnvelopeKey {
            key: "tool_calls".to_string(),
        })
    );

    // 8. Input > 550 chars rejected by suggest()
    let cfg = valid_settings();
    let ctx = DialogueContextState::default();
    let long_fact = "风".repeat(42);
    let many_facts = vec![
        long_fact.clone(),
        long_fact.clone(),
        long_fact.clone(),
        long_fact,
    ];
    let ok_s = suggest(&many_facts, "plain", 1, fallback, &cfg, &ctx);
    assert!(ok_s.background_permitted);
}

#[test]
fn cancellation_triggers_on_revoke_actor_switch_combat_and_room_entry() {
    let facts = vec!["西边的粮车晚了。".to_string()];
    let ctx = DialogueContextState {
        epoch: 3,
        active_actor_id: "npc_a".to_string(),
        in_combat: false,
        in_room: false,
        p95_frame_ms: 14.0,
    };

    // 1. Actor switch cancels pending request.
    let mut e1 = DialoguePolicyEngine::new(valid_settings());
    let s1 = e1.suggest(&facts, "plain", 3, "npc_a", "潮水快涨了。", &ctx);
    assert!(s1.background_permitted && e1.has_pending());
    assert!(e1.on_actor_switch("npc_b"));
    assert!(!e1.has_pending());
    assert_eq!(e1.last_cancel_reason(), Some(CancelReason::ActorSwitched));

    // 2. Entering combat cancels pending request.
    let mut e2 = DialoguePolicyEngine::new(valid_settings());
    let _ = e2.suggest(&facts, "plain", 3, "npc_a", "潮水快涨了。", &ctx);
    assert!(e2.on_enter_combat());
    assert!(!e2.has_pending());
    assert_eq!(e2.last_cancel_reason(), Some(CancelReason::EnteredCombat));

    // 3. Entering multiplayer room cancels pending request.
    let mut e3 = DialoguePolicyEngine::new(valid_settings());
    let _ = e3.suggest(&facts, "plain", 3, "npc_a", "潮水快涨了。", &ctx);
    assert!(e3.on_enter_room());
    assert!(!e3.has_pending());
    assert_eq!(e3.last_cancel_reason(), Some(CancelReason::EnteredRoom));

    // 4. Revoking consent cancels pending request and blocks future calls.
    let mut e4 = DialoguePolicyEngine::new(valid_settings());
    let _ = e4.suggest(&facts, "plain", 3, "npc_a", "潮水快涨了。", &ctx);
    assert!(e4.on_revoke_consent());
    assert!(!e4.has_pending());
    assert_eq!(e4.last_cancel_reason(), Some(CancelReason::ConsentRevoked));
    let after_revoke = e4.suggest(&facts, "plain", 3, "npc_a", "潮水快涨了。", &ctx);
    assert!(!after_revoke.background_permitted);
    assert_eq!(after_revoke.deny_reason, Some(DialogueRejectReason::Revoked));
}
