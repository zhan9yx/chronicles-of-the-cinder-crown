//! Local-only opt-in NPC dialogue phrasing policy, grounded fact validation,
//! strict loopback/timeout/length enforcement, and cancellation state machine
//! (Blueprint §3.4 `309B`, A16).
//!
//! Pure deterministic Rust: zero network I/O, zero `std::time`, zero `unsafe`,
//! zero `.unwrap()` / `.expect()`.

use serde::{Deserialize, Serialize};
use serde_json::Value;
use thiserror::Error;

/// Maximum UTF-8 character count of the sanitized outbound input payload.
pub const MAX_INPUT_CHARS: usize = 550;
/// Maximum UTF-8 character count of the outer provider JSON envelope/reply.
pub const MAX_OUTER_REPLY_CHARS: usize = 1024;
/// Maximum UTF-8 character count of a legal Chinese dialogue line.
pub const MAX_LINE_CHARS: usize = 42;
/// Maximum milliseconds allowed before first content arrives.
pub const FIRST_TOKEN_TIMEOUT_MS: u32 = 600;
/// Maximum total milliseconds allowed for a local model response.
pub const TOTAL_TIMEOUT_MS: u32 = 1400;
/// Maximum grounded facts forwarded per request.
pub const MAX_ALLOWED_FACTS: usize = 4;
/// Maximum recent memories forwarded per request.
pub const MAX_RECENT_MEMORIES: usize = 2;
/// Maximum p95 frame time (ms) permitted before skipping background inference.
pub const MAX_P95_FRAME_MS: f32 = 22.0;
/// Redacted actor placeholder sent to local model so real NPC/player identity never leaves.
pub const PLACEHOLDER_ACTOR_ID: &str = "_local";
/// Fixed Ollama path permitted by policy.
pub const OLLAMA_FIXED_PATH: &str = "/api/generate";

/// Permitted conversational prefixes when grounding a candidate line against allowed facts.
pub const ALLOWED_PREFIXES: &[&str] = &["", "嗯，", "唉，", "你听，"];

/// Allowlisted local inference providers.
pub const ALLOWED_PROVIDERS: &[&str] = &["ollama", "llama.cpp", "mlx"];

/// Forbidden outer/inner envelope keys (blocks tool calls, redirects, and remote proxying).
const FORBIDDEN_ENVELOPE_KEYS: &[&str] = &[
    "error",
    "tool_calls",
    "tools",
    "function_call",
    "tool_name",
    "remote_host",
    "remote_model",
    "redirect",
    "location",
];

/// Classified conversational intent returned by the local phrasing validator.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Default, Serialize, Deserialize)]
pub enum DialogueIntent {
    Chat,
    Rumor,
    Trade,
    Gift,
    Recruit,
    Threaten,
    #[default]
    Unknown,
}

impl DialogueIntent {
    /// Parses a strict uppercase intent string matching `LocalNpcLlmAdapter`.
    pub fn from_wire_str(raw: &str) -> Option<Self> {
        match raw {
            "CHAT" => Some(Self::Chat),
            "RUMOR" => Some(Self::Rumor),
            "TRADE" => Some(Self::Trade),
            "GIFT" => Some(Self::Gift),
            "RECRUIT" => Some(Self::Recruit),
            "THREATEN" => Some(Self::Threaten),
            "UNKNOWN" => Some(Self::Unknown),
            _ => None,
        }
    }

    /// Canonical wire string.
    pub fn as_wire_str(self) -> &'static str {
        match self {
            Self::Chat => "CHAT",
            Self::Rumor => "RUMOR",
            Self::Trade => "TRADE",
            Self::Gift => "GIFT",
            Self::Recruit => "RECRUIT",
            Self::Threaten => "THREATEN",
            Self::Unknown => "UNKNOWN",
        }
    }
}

/// Deterministic rejection reasons explaining why background inference or a candidate fell back to rule text.
#[derive(Debug, Clone, PartialEq, Eq, Error, Serialize, Deserialize)]
pub enum DialogueRejectReason {
    #[error("local dialogue is disabled or lacks explicit local consent")]
    ConsentNotGranted,
    #[error("local dialogue consent has been revoked")]
    Revoked,
    #[error("remote model endpoints are strictly forbidden")]
    RemoteForbidden,
    #[error("redirect protection must remain enabled")]
    RedirectNotBlocked,
    #[error("provider {provider} is not in the local allowlist")]
    InvalidProvider { provider: String },
    #[error("provider {provider} has no verified wire parser")]
    ProviderParserUnavailable { provider: String },
    #[error("endpoint {endpoint} is not an allowed loopback literal, port, and fixed path")]
    InvalidLoopbackEndpoint { endpoint: String },
    #[error("installed quantized model name is missing or invalid")]
    MissingModel,
    #[error("background inference is disabled during combat")]
    InCombat,
    #[error("background inference is disabled inside multiplayer rooms")]
    InMultiplayerRoom,
    #[error("frame budget exceeded ({p95_tenths} tenths ms)")]
    FrameBudgetExceeded { p95_tenths: u32 },
    #[error("input payload length {chars} exceeds limit {max}")]
    InputTooLong { chars: usize, max: usize },
    #[error("outer reply length {chars} exceeds limit {max}")]
    OuterReplyTooLong { chars: usize, max: usize },
    #[error("candidate line length {chars} exceeds limit {max}")]
    LineTooLong { chars: usize, max: usize },
    #[error("candidate line contains disallowed characters or numerals")]
    InvalidLineFormat,
    #[error("candidate line is not grounded in allowed facts or fallback")]
    FabricatedFact,
    #[error("candidate epoch {actual} does not match active epoch {expected}")]
    StaleEpoch { expected: u64, actual: u64 },
    #[error("candidate request {request_id} is no longer pending")]
    RequestNotPending { request_id: u64 },
    #[error("first-token timeout exceeded ({elapsed_ms}ms > {limit_ms}ms)")]
    TimeoutFirstToken { elapsed_ms: u32, limit_ms: u32 },
    #[error("total timeout exceeded ({elapsed_ms}ms > {limit_ms}ms)")]
    TimeoutTotal { elapsed_ms: u32, limit_ms: u32 },
    #[error("forbidden key {key} detected (tool call, redirect, or remote proxy)")]
    ForbiddenEnvelopeKey { key: String },
    #[error("invalid JSON envelope or candidate schema")]
    InvalidJson,
    #[error("fallback line is not a valid deterministic Chinese sentence")]
    InvalidFallbackLine,
}

/// Lifecycle events that immediately cancel any in-flight local dialogue request and clear cached candidates.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
pub enum CancelReason {
    ConsentRevoked,
    ActorSwitched,
    EnteredCombat,
    EnteredRoom,
    EpochChanged,
    TimeoutFirstToken,
    TimeoutTotal,
    Manual,
}

impl CancelReason {
    /// Canonical snake_case identifier.
    pub fn as_str(self) -> &'static str {
        match self {
            Self::ConsentRevoked => "consent_revoked",
            Self::ActorSwitched => "actor_switched",
            Self::EnteredCombat => "entered_combat",
            Self::EnteredRoom => "entered_room",
            Self::EpochChanged => "epoch_changed",
            Self::TimeoutFirstToken => "timeout_first_token",
            Self::TimeoutTotal => "timeout_total",
            Self::Manual => "manual",
        }
    }
}

/// Explicit local-only opt-in configuration (defaults to OFF with zero network calls).
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct LocalDialogueSettings {
    #[serde(default)]
    pub enabled: bool,
    #[serde(default)]
    pub explicit_consent: bool,
    #[serde(default)]
    pub revoked: bool,
    #[serde(default)]
    pub remote_allowed: bool,
    #[serde(default = "default_provider")]
    pub provider: String,
    #[serde(default = "default_endpoint")]
    pub endpoint: String,
    #[serde(default)]
    pub model: String,
    #[serde(default)]
    pub quantization: String,
    #[serde(default = "default_true")]
    pub no_redirect: bool,
}

fn default_provider() -> String {
    "ollama".to_string()
}

fn default_endpoint() -> String {
    "http://127.0.0.1:11434/api/generate".to_string()
}

fn default_true() -> bool {
    true
}

impl Default for LocalDialogueSettings {
    fn default() -> Self {
        Self {
            enabled: false,
            explicit_consent: false,
            revoked: false,
            remote_allowed: false,
            provider: default_provider(),
            endpoint: default_endpoint(),
            model: String::new(),
            quantization: String::new(),
            no_redirect: true,
        }
    }
}

impl LocalDialogueSettings {
    /// Validates whether background local-loopback inference is legally permitted.
    pub fn validate_for_background(&self) -> Result<(), DialogueRejectReason> {
        if self.revoked {
            return Err(DialogueRejectReason::Revoked);
        }
        if !self.enabled || !self.explicit_consent {
            return Err(DialogueRejectReason::ConsentNotGranted);
        }
        if self.remote_allowed {
            return Err(DialogueRejectReason::RemoteForbidden);
        }
        if !self.no_redirect {
            return Err(DialogueRejectReason::RedirectNotBlocked);
        }
        let provider_lc = self.provider.trim().to_ascii_lowercase();
        if !ALLOWED_PROVIDERS.contains(&provider_lc.as_str()) {
            return Err(DialogueRejectReason::InvalidProvider {
                provider: self.provider.clone(),
            });
        }
        if provider_lc != "ollama" {
            return Err(DialogueRejectReason::ProviderParserUnavailable {
                provider: self.provider.clone(),
            });
        }
        if !is_valid_loopback_endpoint(&self.endpoint, &provider_lc) {
            return Err(DialogueRejectReason::InvalidLoopbackEndpoint {
                endpoint: self.endpoint.clone(),
            });
        }
        if !is_valid_model_name(&self.model) {
            return Err(DialogueRejectReason::MissingModel);
        }
        Ok(())
    }
}

/// Runtime context checked before scheduling background inference.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct DialogueContextState {
    pub epoch: u64,
    pub active_actor_id: String,
    #[serde(default)]
    pub in_combat: bool,
    #[serde(default)]
    pub in_room: bool,
    #[serde(default = "default_frame_ms")]
    pub p95_frame_ms: f32,
}

fn default_frame_ms() -> f32 {
    16.0
}

impl Default for DialogueContextState {
    fn default() -> Self {
        Self {
            epoch: 1,
            active_actor_id: String::new(),
            in_combat: false,
            in_room: false,
            p95_frame_ms: 16.0,
        }
    }
}

/// Recorded local model measurement metadata (never bundles unauthorized model weights).
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct DialogueTelemetryRecord {
    pub model_name: String,
    pub quantization: String,
    pub cold_latency_ms: u32,
    pub warm_latency_ms: u32,
    pub memory_mb: u32,
    pub bundled_weights: bool,
}

/// Sanitized outbound payload sent to local loopback inference.
///
/// Guarantees zero raw player text and zero real NPC/player identity exfiltration
/// (`actor_slot` is always `PLACEHOLDER_ACTOR_ID`).
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct OutboundPromptPayload {
    pub actor_slot: String,
    pub style_tag: String,
    pub allowed_facts: Vec<String>,
    pub fallback_zh: String,
    pub char_count: usize,
}

/// Immediate result of `suggest(allowed_facts, style, epoch, ...)`.
///
/// Always emits the deterministic rule sentence first (`immediate_line_zh`),
/// optionally exposing a previously validated candidate for the NEXT display
/// and a sanitized background request when permitted.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct DialogueSuggestion {
    pub immediate_line_zh: String,
    pub immediate_source: String,
    pub epoch: u64,
    pub actor_id: String,
    pub request_id: Option<u64>,
    pub background_permitted: bool,
    pub deny_reason: Option<DialogueRejectReason>,
    pub outbound_payload: Option<OutboundPromptPayload>,
    pub next_display_candidate: Option<String>,
}

/// Result of submitting a background model response to the policy engine.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct CandidateResolution {
    pub accepted: bool,
    pub line_zh: String,
    pub intent: DialogueIntent,
    pub source: String,
    pub reject_reason: Option<DialogueRejectReason>,
}

/// Active background request tracked by [`DialoguePolicyEngine`].
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
struct PendingRequest {
    request_id: u64,
    epoch: u64,
    actor_id: String,
    allowed_facts: Vec<String>,
    fallback_zh: String,
}

/// Cached validated candidate that ONLY affects the next display for matching `(actor_id, epoch)`.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
struct CachedNextCandidate {
    epoch: u64,
    actor_id: String,
    line_zh: String,
    intent: DialogueIntent,
}

/// Stateful deterministic dialogue policy engine governing consent, epochs,
/// background request tracking, next-display candidate caching, and cancellation.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct DialoguePolicyEngine {
    settings: LocalDialogueSettings,
    active_epoch: u64,
    active_actor_id: String,
    next_request_id: u64,
    pending: Option<PendingRequest>,
    next_display_cache: Option<CachedNextCandidate>,
    last_cancel_reason: Option<CancelReason>,
    cancelled_count: u64,
    telemetry: Option<DialogueTelemetryRecord>,
}

impl DialoguePolicyEngine {
    /// Creates a new policy engine with the supplied settings (default-off if using `Default`).
    pub fn new(settings: LocalDialogueSettings) -> Self {
        Self {
            settings,
            active_epoch: 1,
            active_actor_id: String::new(),
            next_request_id: 1,
            pending: None,
            next_display_cache: None,
            last_cancel_reason: None,
            cancelled_count: 0,
            telemetry: None,
        }
    }

    /// Returns current settings.
    pub fn settings(&self) -> &LocalDialogueSettings {
        &self.settings
    }

    /// Updates local dialogue settings; revoking or disabling cancels any pending request immediately.
    pub fn update_settings(&mut self, settings: LocalDialogueSettings) {
        let should_cancel = settings.revoked || !settings.enabled || !settings.explicit_consent;
        self.settings = settings;
        if should_cancel {
            self.cancel_pending(CancelReason::ConsentRevoked);
        }
    }

    /// Returns whether a background request is currently pending.
    pub fn has_pending(&self) -> bool {
        self.pending.is_some()
    }

    /// Returns the total number of cancellations triggered.
    pub fn cancelled_count(&self) -> u64 {
        self.cancelled_count
    }

    /// Returns the most recent cancellation reason, if any.
    pub fn last_cancel_reason(&self) -> Option<CancelReason> {
        self.last_cancel_reason
    }

    /// Records measured local model telemetry while enforcing `bundled_weights == false`.
    pub fn record_telemetry(&mut self, mut record: DialogueTelemetryRecord) {
        record.bundled_weights = false;
        self.telemetry = Some(record);
    }

    /// Returns recorded telemetry, if any.
    pub fn telemetry(&self) -> Option<&DialogueTelemetryRecord> {
        self.telemetry.as_ref()
    }

    /// Cancels any pending background request and drops any cached next-display candidate.
    pub fn cancel_pending(&mut self, reason: CancelReason) -> bool {
        let had_work = self.pending.is_some() || self.next_display_cache.is_some();
        self.pending = None;
        self.next_display_cache = None;
        if had_work {
            self.cancelled_count = self.cancelled_count.saturating_add(1);
            self.last_cancel_reason = Some(reason);
        }
        had_work
    }

    /// Revokes explicit local consent and cancels all pending work immediately.
    pub fn on_revoke_consent(&mut self) -> bool {
        self.settings.revoked = true;
        self.settings.enabled = false;
        self.cancel_pending(CancelReason::ConsentRevoked)
    }

    /// Handles NPC/actor switch: cancels pending work and clears stale cached candidates.
    pub fn on_actor_switch(&mut self, new_actor_id: &str) -> bool {
        let changed = self.active_actor_id != new_actor_id;
        self.active_actor_id = new_actor_id.to_string();
        if changed {
            self.cancel_pending(CancelReason::ActorSwitched)
        } else {
            false
        }
    }

    /// Handles entering combat: cancels all pending local dialogue work.
    pub fn on_enter_combat(&mut self) -> bool {
        self.cancel_pending(CancelReason::EnteredCombat)
    }

    /// Handles entering a multiplayer room: cancels all pending local dialogue work.
    pub fn on_enter_room(&mut self) -> bool {
        self.cancel_pending(CancelReason::EnteredRoom)
    }

    /// Evaluates `suggest(allowed_facts, style, epoch)` synchronously:
    /// - Always returns the deterministic rule line immediately.
    /// - Consumes any previously validated candidate for the NEXT display only if `(actor_id, epoch)` match.
    /// - Schedules a sanitized background payload ONLY when consent, loopback, model, context,
    ///   and 550-char input bounds all pass.
    pub fn suggest(
        &mut self,
        allowed_facts: &[String],
        style: &str,
        epoch: u64,
        actor_id: &str,
        fallback_zh: &str,
        ctx: &DialogueContextState,
    ) -> DialogueSuggestion {
        if epoch != self.active_epoch {
            self.cancel_pending(CancelReason::EpochChanged);
            self.active_epoch = epoch;
        }
        if !self.active_actor_id.is_empty() && self.active_actor_id != actor_id {
            self.cancel_pending(CancelReason::ActorSwitched);
        }
        self.active_actor_id = actor_id.to_string();

        if ctx.in_combat {
            self.cancel_pending(CancelReason::EnteredCombat);
        }
        if ctx.in_room {
            self.cancel_pending(CancelReason::EnteredRoom);
        }

        // Pull any previously validated candidate destined for THIS next display.
        let next_display_candidate = match &self.next_display_cache {
            Some(cached) if cached.epoch == epoch && cached.actor_id == actor_id => {
                let line = cached.line_zh.clone();
                self.next_display_cache = None;
                Some(line)
            }
            _ => {
                self.next_display_cache = None;
                None
            }
        };

        let mut base = suggest(allowed_facts, style, epoch, fallback_zh, &self.settings, ctx);
        base.actor_id = actor_id.to_string();
        base.next_display_candidate = next_display_candidate;

        if base.background_permitted {
            if let Some(payload) = &base.outbound_payload {
                let req_id = self.next_request_id;
                self.next_request_id = self.next_request_id.saturating_add(1);
                self.pending = Some(PendingRequest {
                    request_id: req_id,
                    epoch,
                    actor_id: actor_id.to_string(),
                    allowed_facts: payload.allowed_facts.clone(),
                    fallback_zh: payload.fallback_zh.clone(),
                });
                base.request_id = Some(req_id);
            }
        }

        base
    }

    /// Validates an asynchronous local model reply against the active pending request.
    ///
    /// On success, stores the candidate ONLY for the next display (never mutating
    /// already-displayed rule text). On any failure (timeout, stale epoch, fabricated
    /// fact, oversized outer reply, forbidden tool call/redirect), falls back cleanly
    /// to the deterministic rule line.
    pub fn submit_candidate(
        &mut self,
        request_id: u64,
        candidate_epoch: u64,
        raw_outer_json: &str,
        elapsed_first_token_ms: u32,
        elapsed_total_ms: u32,
    ) -> CandidateResolution {
        let Some(pending) = self.pending.clone() else {
            return CandidateResolution {
                accepted: false,
                line_zh: String::new(),
                intent: DialogueIntent::Unknown,
                source: "deterministic".to_string(),
                reject_reason: Some(DialogueRejectReason::RequestNotPending { request_id }),
            };
        };

        if pending.request_id != request_id {
            return CandidateResolution {
                accepted: false,
                line_zh: pending.fallback_zh,
                intent: DialogueIntent::Unknown,
                source: "deterministic".to_string(),
                reject_reason: Some(DialogueRejectReason::RequestNotPending { request_id }),
            };
        }

        // Consume pending request once settled.
        self.pending = None;

        match validate_candidate_json(
            raw_outer_json,
            &pending.allowed_facts,
            &pending.fallback_zh,
            pending.epoch,
            candidate_epoch,
            elapsed_first_token_ms,
            elapsed_total_ms,
        ) {
            Ok((line_zh, intent)) => {
                self.next_display_cache = Some(CachedNextCandidate {
                    epoch: pending.epoch,
                    actor_id: pending.actor_id,
                    line_zh: line_zh.clone(),
                    intent,
                });
                CandidateResolution {
                    accepted: true,
                    line_zh,
                    intent,
                    source: "local".to_string(),
                    reject_reason: None,
                }
            }
            Err(reason) => {
                if matches!(reason, DialogueRejectReason::TimeoutFirstToken { .. }) {
                    self.last_cancel_reason = Some(CancelReason::TimeoutFirstToken);
                } else if matches!(reason, DialogueRejectReason::TimeoutTotal { .. }) {
                    self.last_cancel_reason = Some(CancelReason::TimeoutTotal);
                }
                CandidateResolution {
                    accepted: false,
                    line_zh: pending.fallback_zh,
                    intent: DialogueIntent::Unknown,
                    source: "deterministic".to_string(),
                    reject_reason: Some(reason),
                }
            }
        }
    }
}

/// Stateless Blueprint §3.4 `309B` entry point:
/// `suggest(allowed_facts, style, epoch, fallback_zh, settings, ctx) -> DialogueSuggestion`.
///
/// Always emits the deterministic rule fallback immediately and constructs a
/// sanitized outbound payload (with zero identity or raw player text) ONLY if
/// all local consent, loopback, model, runtime context, and 550-char limits pass.
pub fn suggest(
    allowed_facts: &[String],
    style: &str,
    epoch: u64,
    fallback_zh: &str,
    settings: &LocalDialogueSettings,
    ctx: &DialogueContextState,
) -> DialogueSuggestion {
    let deny = |reason: DialogueRejectReason| DialogueSuggestion {
        immediate_line_zh: fallback_zh.to_string(),
        immediate_source: "deterministic".to_string(),
        epoch,
        actor_id: ctx.active_actor_id.clone(),
        request_id: None,
        background_permitted: false,
        deny_reason: Some(reason),
        outbound_payload: None,
        next_display_candidate: None,
    };

    if let Err(reason) = settings.validate_for_background() {
        return deny(reason);
    }
    if ctx.in_combat {
        return deny(DialogueRejectReason::InCombat);
    }
    if ctx.in_room {
        return deny(DialogueRejectReason::InMultiplayerRoom);
    }
    if !ctx.p95_frame_ms.is_finite() || ctx.p95_frame_ms > MAX_P95_FRAME_MS {
        let p95_tenths = if ctx.p95_frame_ms.is_finite() && ctx.p95_frame_ms >= 0.0 {
            (ctx.p95_frame_ms * 10.0).round() as u32
        } else {
            u32::MAX
        };
        return deny(DialogueRejectReason::FrameBudgetExceeded { p95_tenths });
    }
    if !is_clean_han_line(fallback_zh) {
        return deny(DialogueRejectReason::InvalidFallbackLine);
    }

    let style_tag = sanitize_style_tag(style);
    let clean_facts: Vec<String> = allowed_facts
        .iter()
        .filter(|f| is_clean_han_line(f))
        .take(MAX_ALLOWED_FACTS)
        .cloned()
        .collect();

    // Serialize sanitized body with redacted actor placeholder (zero identity / raw text exfiltration).
    let serialized = serde_json::json!({
        "actorId": PLACEHOLDER_ACTOR_ID,
        "styleTag": style_tag,
        "allowedFacts": clean_facts,
        "fallbackZh": fallback_zh,
    })
    .to_string();
    let char_count = serialized.chars().count();
    if char_count > MAX_INPUT_CHARS {
        return deny(DialogueRejectReason::InputTooLong {
            chars: char_count,
            max: MAX_INPUT_CHARS,
        });
    }

    DialogueSuggestion {
        immediate_line_zh: fallback_zh.to_string(),
        immediate_source: "deterministic".to_string(),
        epoch,
        actor_id: ctx.active_actor_id.clone(),
        request_id: None,
        background_permitted: true,
        deny_reason: None,
        outbound_payload: Some(OutboundPromptPayload {
            actor_slot: PLACEHOLDER_ACTOR_ID.to_string(),
            style_tag,
            allowed_facts: clean_facts,
            fallback_zh: fallback_zh.to_string(),
            char_count,
        }),
        next_display_candidate: None,
    }
}

/// Validates that `endpoint` uses an exact lowercase loopback literal (`127.0.0.1`,
/// `localhost`, or `[::1]`), an explicit port (`1..=65535`, no leading zero),
/// no userinfo/query/fragment/`..`/`//`, and the fixed provider path.
pub fn is_valid_loopback_endpoint(endpoint: &str, provider: &str) -> bool {
    if endpoint.is_empty() || endpoint.len() > 256 {
        return false;
    }
    if endpoint.contains('?') || endpoint.contains('#') || endpoint.contains('@') {
        return false;
    }
    let rest = if let Some(r) = endpoint.strip_prefix("http://") {
        r
    } else if let Some(r) = endpoint.strip_prefix("https://") {
        r
    } else {
        return false;
    };

    let after_host = if let Some(r) = rest.strip_prefix("127.0.0.1:") {
        r
    } else if let Some(r) = rest.strip_prefix("localhost:") {
        r
    } else if let Some(r) = rest.strip_prefix("[::1]:") {
        r
    } else {
        return false;
    };

    let (port_str, path_str) = match after_host.find('/') {
        Some(idx) => (&after_host[..idx], &after_host[idx..]),
        None => (after_host, ""),
    };

    if port_str.is_empty() || port_str.starts_with('0') || !port_str.bytes().all(|b| b.is_ascii_digit()) {
        return false;
    }
    let Ok(port) = port_str.parse::<u32>() else {
        return false;
    };
    if port == 0 || port > 65535 {
        return false;
    }

    if path_str.contains("..") || path_str.contains("//") {
        return false;
    }

    match provider.to_ascii_lowercase().as_str() {
        "ollama" => path_str == OLLAMA_FIXED_PATH,
        _ => false,
    }
}

/// Validates an installed quantized model identifier (alphanumeric + `._:/-`, 1..=128 chars).
pub fn is_valid_model_name(model: &str) -> bool {
    if model.is_empty() || model.len() > 128 {
        return false;
    }
    let mut chars = model.chars();
    let Some(first) = chars.next() else {
        return false;
    };
    if !first.is_ascii_alphanumeric() {
        return false;
    }
    chars.all(|c| c.is_ascii_alphanumeric() || matches!(c, '.' | '_' | ':' | '/' | '-'))
}

/// Checks whether `text` is a clean Chinese dialogue line (`1..=42` chars, Han + Chinese
/// punctuation only, zero Arabic or Chinese numerals, zero spaced middle dot or control chars).
pub fn is_clean_han_line(text: &str) -> bool {
    let count = text.chars().count();
    if count == 0 || count > MAX_LINE_CHARS {
        return false;
    }
    if text.contains(" \u{00b7} ") {
        return false;
    }
    for ch in text.chars() {
        if is_chinese_numeral(ch) || ch.is_ascii_digit() {
            return false;
        }
        if !is_han_or_zh_punct(ch) {
            return false;
        }
    }
    true
}

/// Validates a raw provider outer JSON reply against all 309B bounds:
/// - Epoch match (`expected_epoch == actual_epoch`)
/// - First-token timeout (`<= 600 ms`) & total timeout (`<= 1400 ms`)
/// - Outer JSON length (`<= 1024` chars)
/// - Zero forbidden keys (`tool_calls`, `tools`, `function_call`, `redirect`, `location`, `remote_host`, `error`)
/// - Strict `{lineZh, intent}` schema
/// - Legal Chinese line (`<= 42` chars, no numerals)
/// - Grounded fact invariant: `lineZh` must equal `prefix + clause` for a prefix in `ALLOWED_PREFIXES`
///   and a clause in `allowed_facts` or `fallback_zh` (rejects fabricated facts).
pub fn validate_candidate_json(
    raw_outer_json: &str,
    allowed_facts: &[String],
    fallback_zh: &str,
    expected_epoch: u64,
    actual_epoch: u64,
    elapsed_first_token_ms: u32,
    elapsed_total_ms: u32,
) -> Result<(String, DialogueIntent), DialogueRejectReason> {
    if actual_epoch != expected_epoch {
        return Err(DialogueRejectReason::StaleEpoch {
            expected: expected_epoch,
            actual: actual_epoch,
        });
    }
    if elapsed_first_token_ms > FIRST_TOKEN_TIMEOUT_MS {
        return Err(DialogueRejectReason::TimeoutFirstToken {
            elapsed_ms: elapsed_first_token_ms,
            limit_ms: FIRST_TOKEN_TIMEOUT_MS,
        });
    }
    if elapsed_total_ms > TOTAL_TIMEOUT_MS {
        return Err(DialogueRejectReason::TimeoutTotal {
            elapsed_ms: elapsed_total_ms,
            limit_ms: TOTAL_TIMEOUT_MS,
        });
    }
    let outer_chars = raw_outer_json.chars().count();
    if outer_chars > MAX_OUTER_REPLY_CHARS {
        return Err(DialogueRejectReason::OuterReplyTooLong {
            chars: outer_chars,
            max: MAX_OUTER_REPLY_CHARS,
        });
    }

    let parsed_outer: Value =
        serde_json::from_str(raw_outer_json).map_err(|_| DialogueRejectReason::InvalidJson)?;
    let Some(outer_obj) = parsed_outer.as_object() else {
        return Err(DialogueRejectReason::InvalidJson);
    };

    for &forbidden in FORBIDDEN_ENVELOPE_KEYS {
        if outer_obj.contains_key(forbidden) {
            return Err(DialogueRejectReason::ForbiddenEnvelopeKey {
                key: forbidden.to_string(),
            });
        }
    }

    // Support either Ollama envelope `{"response": "{...}", "done": true}` or direct `{"lineZh": ..., "intent": ...}`.
    let inner_val: Value = if let Some(resp_val) = outer_obj.get("response") {
        let Some(resp_str) = resp_val.as_str() else {
            return Err(DialogueRejectReason::InvalidJson);
        };
        serde_json::from_str(resp_str).map_err(|_| DialogueRejectReason::InvalidJson)?
    } else {
        parsed_outer
    };

    let Some(inner_obj) = inner_val.as_object() else {
        return Err(DialogueRejectReason::InvalidJson);
    };

    // Reject unknown keys or tool/redirect keys inside inner object.
    for key in inner_obj.keys() {
        if FORBIDDEN_ENVELOPE_KEYS.contains(&key.as_str()) {
            return Err(DialogueRejectReason::ForbiddenEnvelopeKey { key: key.clone() });
        }
        if key != "lineZh" && key != "intent" {
            return Err(DialogueRejectReason::InvalidJson);
        }
    }

    let intent_str = inner_obj
        .get("intent")
        .and_then(Value::as_str)
        .unwrap_or("UNKNOWN");
    let Some(intent) = DialogueIntent::from_wire_str(intent_str) else {
        return Err(DialogueRejectReason::InvalidJson);
    };

    let Some(line_zh) = inner_obj.get("lineZh").and_then(Value::as_str) else {
        return Err(DialogueRejectReason::InvalidJson);
    };

    let line_chars = line_zh.chars().count();
    if line_chars > MAX_LINE_CHARS {
        return Err(DialogueRejectReason::LineTooLong {
            chars: line_chars,
            max: MAX_LINE_CHARS,
        });
    }
    if !is_clean_han_line(line_zh) {
        return Err(DialogueRejectReason::InvalidLineFormat);
    }

    // Grounded fact check: reject fabricated facts that do not match fallback_zh or allowed_facts.
    let mut grounded = false;
    for clause in std::iter::once(fallback_zh).chain(allowed_facts.iter().map(String::as_str)) {
        if !is_clean_han_line(clause) {
            continue;
        }
        for &prefix in ALLOWED_PREFIXES {
            if line_zh.strip_prefix(prefix) == Some(clause) {
                grounded = true;
                break;
            }
        }
        if grounded {
            break;
        }
    }
    if !grounded {
        return Err(DialogueRejectReason::FabricatedFact);
    }

    Ok((line_zh.to_string(), intent))
}

fn sanitize_style_tag(raw: &str) -> String {
    let trimmed = raw.trim();
    if !trimmed.is_empty()
        && trimmed.len() <= 40
        && trimmed
            .bytes()
            .all(|b| b.is_ascii_lowercase() || b == b'_')
    {
        trimmed.to_string()
    } else {
        "plain".to_string()
    }
}

fn is_chinese_numeral(ch: char) -> bool {
    matches!(
        ch,
        '零' | '〇'
            | '一'
            | '二'
            | '三'
            | '四'
            | '五'
            | '六'
            | '七'
            | '八'
            | '九'
            | '十'
            | '百'
            | '千'
            | '万'
            | '亿'
            | '两'
            | '壹'
            | '贰'
            | '叁'
            | '肆'
            | '伍'
            | '陆'
            | '柒'
            | '捌'
            | '玖'
            | '拾'
            | '佰'
            | '仟'
    )
}

fn is_han_or_zh_punct(ch: char) -> bool {
    let cp = ch as u32;
    let is_han = (0x4E00..=0x9FFF).contains(&cp) || (0x3400..=0x4DBF).contains(&cp);
    let is_punct = matches!(
        ch,
        '，' | '。' | '！' | '？' | '、' | '…' | '“' | '”' | '‘' | '’' | '：'
    );
    is_han || is_punct
}
