//! Launch gate, play-control frame transitions, and one-shot session frame commit
//! for Chronicles of the Cinder Crown (Blueprint §3.4, Seat 301A).
//!
//! Enforces:
//! - Default-off feature gates (`multiplayer_enabled`, `local_model_enabled`,
//!   `experimental_enabled` all default `false`) requiring explicit opt-in AND
//!   matching runtime capabilities.
//! - Read-only `prepare_launch` preflight leaving the active `SessionFrameState`
//!   completely untouched on any rejection.
//! - Pending input cancellation in `bind` before issuing a `ScopeLease`.
//! - One-shot `finish(frame_id, epoch)` commit rejecting stale frames, wrong
//!   epochs, and double commits while preserving the old session on failure.
//! - Visual-only RTX 30 `QualityTier` (`Low`, `Medium`, `High`, `Ultra`).

use crate::kernel::Scope;
use serde::{Deserialize, Serialize};
use thiserror::Error;

/// Highest save header schema version accepted by launch preflight.
pub const SUPPORTED_SAVE_SCHEMA_VERSION: u32 = 1;

/// Launch and session navigation modes managed by the launch gate.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Default, Serialize, Deserialize)]
pub enum LaunchMode {
    #[default]
    Title,
    Settings,
    CharacterSelect,
    NewGame,
    LoadGame,
    Multiplayer,
    Pause,
    EnterDungeon,
    ExitToTitle,
}

impl LaunchMode {
    /// Canonical string identifier for telemetry and fixtures.
    pub fn as_str(self) -> &'static str {
        match self {
            Self::Title => "Title",
            Self::Settings => "Settings",
            Self::CharacterSelect => "CharacterSelect",
            Self::NewGame => "NewGame",
            Self::LoadGame => "LoadGame",
            Self::Multiplayer => "Multiplayer",
            Self::Pause => "Pause",
            Self::EnterDungeon => "EnterDungeon",
            Self::ExitToTitle => "ExitToTitle",
        }
    }

    /// Returns `true` when gameplay simulation is actively running in this mode.
    pub fn is_gameplay_active(self) -> bool {
        matches!(
            self,
            Self::NewGame | Self::LoadGame | Self::Multiplayer | Self::EnterDungeon
        )
    }

    /// Returns `true` if transitioning directly from `self` to `next` is permitted.
    pub fn can_transition_to(self, next: Self) -> bool {
        match self {
            Self::Title => matches!(
                next,
                Self::Settings
                    | Self::CharacterSelect
                    | Self::NewGame
                    | Self::LoadGame
                    | Self::Multiplayer
                    | Self::ExitToTitle
            ),
            Self::Settings => matches!(
                next,
                Self::Title | Self::Pause | Self::CharacterSelect | Self::ExitToTitle
            ),
            Self::CharacterSelect => matches!(
                next,
                Self::Title
                    | Self::Settings
                    | Self::NewGame
                    | Self::LoadGame
                    | Self::Multiplayer
                    | Self::ExitToTitle
            ),
            Self::NewGame => matches!(
                next,
                Self::Pause
                    | Self::Settings
                    | Self::EnterDungeon
                    | Self::ExitToTitle
                    | Self::LoadGame
                    | Self::Multiplayer
            ),
            Self::LoadGame => matches!(
                next,
                Self::Pause
                    | Self::Settings
                    | Self::EnterDungeon
                    | Self::ExitToTitle
                    | Self::NewGame
                    | Self::Multiplayer
            ),
            Self::Multiplayer => matches!(
                next,
                Self::Pause | Self::Settings | Self::EnterDungeon | Self::ExitToTitle | Self::LoadGame
            ),
            Self::Pause => matches!(
                next,
                Self::NewGame
                    | Self::LoadGame
                    | Self::Multiplayer
                    | Self::Settings
                    | Self::EnterDungeon
                    | Self::ExitToTitle
                    | Self::Title
            ),
            Self::EnterDungeon => matches!(
                next,
                Self::Pause | Self::Settings | Self::NewGame | Self::LoadGame | Self::ExitToTitle
            ),
            Self::ExitToTitle => matches!(
                next,
                Self::Title
                    | Self::Settings
                    | Self::CharacterSelect
                    | Self::NewGame
                    | Self::LoadGame
                    | Self::Multiplayer
            ),
        }
    }
}

/// RTX 30 desktop baseline visual quality tiers.
/// Purely visual: changing this tier must never alter world simulation rules.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Default, Serialize, Deserialize)]
pub enum QualityTier {
    Low,
    Medium,
    #[default]
    High,
    Ultra,
}

impl QualityTier {
    /// Canonical display string matching Godot `physics_yard.gd` conventions.
    pub fn as_str(self) -> &'static str {
        match self {
            Self::Low => "Low",
            Self::Medium => "Medium",
            Self::High => "High",
            Self::Ultra => "Ultra",
        }
    }

    /// Parse a case-insensitive quality tier string.
    pub fn parse_tier(raw: &str) -> Option<Self> {
        match raw.trim().to_ascii_lowercase().as_str() {
            "low" => Some(Self::Low),
            "medium" => Some(Self::Medium),
            "high" => Some(Self::High),
            "ultra" => Some(Self::Ultra),
            _ => None,
        }
    }
}

/// User-selected launch configuration. All high-risk/optional features default `false`.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct LaunchOptions {
    pub multiplayer_enabled: bool,
    pub local_model_enabled: bool,
    pub experimental_enabled: bool,
    pub quality_tier: QualityTier,
    pub selected_character_id: Option<String>,
    pub world_seed: u64,
}

impl Default for LaunchOptions {
    fn default() -> Self {
        Self {
            multiplayer_enabled: false,
            local_model_enabled: false,
            experimental_enabled: false,
            quality_tier: QualityTier::High,
            selected_character_id: None,
            world_seed: 0,
        }
    }
}

/// Save file header validated during `LoadGame` or restore preflight.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct SaveHeader {
    pub save_id: String,
    pub world_id: String,
    pub schema_version: u32,
    pub character_id: Option<String>,
    pub content_digest: String,
    pub required_capabilities: Vec<String>,
    pub epoch: u64,
}

/// Structured rejection reasons for launch preflight, binding, and commit.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize, Error)]
pub enum LaunchRejectReason {
    #[error("required runtime capability is missing")]
    MissingCapability,
    #[error("requested feature is disabled by default and not opted in")]
    DisabledFeature,
    #[error("selected character is required for this launch mode")]
    MissingCharacter,
    #[error("frame_id or epoch does not match the active bound candidate")]
    StaleFrame,
    #[error("duplicate or non-monotonic input sequence")]
    DuplicateInput,
    #[error("launch preflight validation failed")]
    PreflightFailed,
    #[error("mode transition is not permitted from the current launch mode")]
    InvalidTransition,
    #[error("session frame transition has already been finished")]
    AlreadyFinished,
}

impl LaunchRejectReason {
    /// Canonical string identifier for fixtures and telemetry.
    pub fn as_str(self) -> &'static str {
        match self {
            Self::MissingCapability => "MissingCapability",
            Self::DisabledFeature => "DisabledFeature",
            Self::MissingCharacter => "MissingCharacter",
            Self::StaleFrame => "StaleFrame",
            Self::DuplicateInput => "DuplicateInput",
            Self::PreflightFailed => "PreflightFailed",
            Self::InvalidTransition => "InvalidTransition",
            Self::AlreadyFinished => "AlreadyFinished",
        }
    }
}

/// Read-only validated launch plan produced by [`prepare_launch`].
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct LaunchCandidate {
    pub frame_id: u64,
    pub epoch: u64,
    pub target_mode: LaunchMode,
    pub options: LaunchOptions,
    pub character_id: Option<String>,
    pub world_id: String,
    pub save_id: Option<String>,
    pub input_seq: u64,
    pub required_capabilities: Vec<String>,
    pub granted_capabilities: Vec<String>,
}

/// Scoped frame lease issued by [`bind`] after cancelling prior pending inputs.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct ScopeLease {
    pub scope_id: String,
    pub scope: Scope,
    pub frame_id: u64,
    pub epoch: u64,
    pub mode: LaunchMode,
    pub cancelled_pending_inputs: usize,
}

/// Authoritative session frame state tracking the live mode, epoch fence,
/// visual quality tier, default-off flags, and in-flight transition candidate.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct SessionFrameState {
    pub mode: LaunchMode,
    pub frame_id: u64,
    pub epoch: u64,
    pub scope: Scope,
    pub active_scope_id: Option<String>,
    pub quality_tier: QualityTier,
    pub active_character_id: Option<String>,
    pub active_world_id: Option<String>,
    pub active_save_id: Option<String>,
    pub multiplayer_enabled: bool,
    pub local_model_enabled: bool,
    pub experimental_enabled: bool,
    pub last_input_seq: u64,
    pub pending_inputs: Vec<u64>,
    pub pending_candidate: Option<LaunchCandidate>,
    pub active_lease: Option<ScopeLease>,
    pub finished: bool,
}

impl Default for SessionFrameState {
    fn default() -> Self {
        Self::new()
    }
}

impl SessionFrameState {
    /// Construct a fresh title-screen `SessionFrameState` with all optional features off.
    pub fn new() -> Self {
        Self {
            mode: LaunchMode::Title,
            frame_id: 0,
            epoch: 1,
            scope: Scope::new("title_world", 0, 0, "title_menu", 1),
            active_scope_id: None,
            quality_tier: QualityTier::High,
            active_character_id: None,
            active_world_id: None,
            active_save_id: None,
            multiplayer_enabled: false,
            local_model_enabled: false,
            experimental_enabled: false,
            last_input_seq: 0,
            pending_inputs: Vec::new(),
            pending_candidate: None,
            active_lease: None,
            finished: false,
        }
    }

    /// Switch the visual RTX 30 quality tier without altering any simulation state.
    pub fn set_quality_tier(&mut self, tier: QualityTier) {
        self.quality_tier = tier;
    }

    /// Record a pending input sequence on the active frame, rejecting duplicates.
    pub fn enqueue_pending_input(&mut self, input_seq: u64) -> Result<(), LaunchRejectReason> {
        if input_seq == 0
            || input_seq <= self.last_input_seq
            || self.pending_inputs.contains(&input_seq)
        {
            return Err(LaunchRejectReason::DuplicateInput);
        }
        self.pending_inputs.push(input_seq);
        Ok(())
    }

    /// Cancel and clear all pending inputs queued on the current frame.
    pub fn cancel_pending_inputs(&mut self) -> usize {
        let count = self.pending_inputs.len();
        self.pending_inputs.clear();
        count
    }
}

fn normalize_non_empty(value: Option<&String>) -> Option<String> {
    value.and_then(|raw| {
        let trimmed = raw.trim();
        if trimmed.is_empty() {
            None
        } else {
            Some(trimmed.to_string())
        }
    })
}

fn has_capability(available: &[String], required: &str) -> bool {
    let req_lc = required.trim().to_ascii_lowercase();
    if req_lc.is_empty() {
        return true;
    }
    available.iter().any(|cap| {
        let cap_lc = cap.trim().to_ascii_lowercase();
        cap_lc == "*"
            || cap_lc == req_lc
            || (req_lc == "multiplayer" && cap_lc == "seed.multiplayer")
            || (req_lc == "seed.multiplayer" && cap_lc == "multiplayer")
            || (req_lc == "local_model" && cap_lc == "seed.local_model")
            || (req_lc == "seed.local_model" && cap_lc == "local_model")
            || (req_lc == "experimental" && cap_lc == "seed.experimental")
            || (req_lc == "seed.experimental" && cap_lc == "experimental")
    })
}

fn feature_gate_for_capability(cap: &str) -> Option<&'static str> {
    match cap.trim().to_ascii_lowercase().as_str() {
        "multiplayer" | "seed.multiplayer" => Some("multiplayer"),
        "local_model" | "seed.local_model" => Some("local_model"),
        "experimental" | "seed.experimental" => Some("experimental"),
        _ => None,
    }
}

/// Read-only launch gate preflight.
///
/// Validates input monotonicity, mode transition permissions, default-off feature
/// gates (`multiplayer_enabled`, `local_model_enabled`, `experimental_enabled`),
/// capability presence, save header integrity, and character selection.
///
/// Leaves `current` completely untouched regardless of success or failure.
pub fn prepare_launch(
    current: &SessionFrameState,
    mode: LaunchMode,
    options: &LaunchOptions,
    save_header: Option<&SaveHeader>,
    available_capabilities: &[String],
    input_seq: u64,
) -> Result<LaunchCandidate, LaunchRejectReason> {
    // 1. Monotonic input sequence gate
    if input_seq == 0 || input_seq <= current.last_input_seq {
        return Err(LaunchRejectReason::DuplicateInput);
    }

    // 2. Mode transition permission gate
    if !current.mode.can_transition_to(mode) {
        return Err(LaunchRejectReason::InvalidTransition);
    }

    // 3. Default-off feature gates + explicit opt-in capability verification
    let mut required_capabilities: Vec<String> = Vec::new();

    if mode == LaunchMode::Multiplayer && !options.multiplayer_enabled {
        return Err(LaunchRejectReason::DisabledFeature);
    }
    if options.multiplayer_enabled {
        if !has_capability(available_capabilities, "multiplayer") {
            return Err(LaunchRejectReason::MissingCapability);
        }
        required_capabilities.push("multiplayer".to_string());
    }
    if options.local_model_enabled {
        if !has_capability(available_capabilities, "local_model") {
            return Err(LaunchRejectReason::MissingCapability);
        }
        required_capabilities.push("local_model".to_string());
    }
    if options.experimental_enabled {
        if !has_capability(available_capabilities, "experimental") {
            return Err(LaunchRejectReason::MissingCapability);
        }
        required_capabilities.push("experimental".to_string());
    }

    // 4. Save header preflight (mandatory for LoadGame, validated whenever supplied)
    let mut resolved_save_id: Option<String> = None;
    let mut resolved_world_id = if let Some(active_world) = normalize_non_empty(current.active_world_id.as_ref()) {
        active_world
    } else {
        format!("world_{:016x}", options.world_seed)
    };

    if mode == LaunchMode::LoadGame && save_header.is_none() {
        return Err(LaunchRejectReason::PreflightFailed);
    }

    if let Some(header) = save_header {
        if header.save_id.trim().is_empty()
            || header.world_id.trim().is_empty()
            || header.content_digest.trim().is_empty()
            || header.schema_version == 0
            || header.schema_version > SUPPORTED_SAVE_SCHEMA_VERSION
            || header.epoch == 0
        {
            return Err(LaunchRejectReason::PreflightFailed);
        }

        for cap in &header.required_capabilities {
            if let Some(gate) = feature_gate_for_capability(cap) {
                let opted_in = match gate {
                    "multiplayer" => options.multiplayer_enabled,
                    "local_model" => options.local_model_enabled,
                    "experimental" => options.experimental_enabled,
                    _ => true,
                };
                if !opted_in {
                    return Err(LaunchRejectReason::DisabledFeature);
                }
            }
            if !has_capability(available_capabilities, cap) {
                return Err(LaunchRejectReason::MissingCapability);
            }
            if !required_capabilities.contains(cap) {
                required_capabilities.push(cap.clone());
            }
        }

        resolved_save_id = Some(header.save_id.trim().to_string());
        resolved_world_id = header.world_id.trim().to_string();
    } else if mode == LaunchMode::NewGame {
        resolved_world_id = format!("world_{:016x}", options.world_seed);
    }

    // 5. Character presence gate
    let resolved_character = normalize_non_empty(options.selected_character_id.as_ref())
        .or_else(|| save_header.and_then(|h| normalize_non_empty(h.character_id.as_ref())))
        .or_else(|| normalize_non_empty(current.active_character_id.as_ref()));

    if matches!(
        mode,
        LaunchMode::NewGame | LaunchMode::EnterDungeon | LaunchMode::Multiplayer
    ) && resolved_character.is_none()
    {
        return Err(LaunchRejectReason::MissingCharacter);
    }

    // 6. Construct immutable LaunchCandidate
    let next_frame_id = current.frame_id.saturating_add(1);
    let next_epoch = current.epoch.saturating_add(1);
    let mut granted_capabilities: Vec<String> = available_capabilities.to_vec();
    granted_capabilities.sort();
    granted_capabilities.dedup();

    Ok(LaunchCandidate {
        frame_id: next_frame_id,
        epoch: next_epoch,
        target_mode: mode,
        options: options.clone(),
        character_id: resolved_character,
        world_id: resolved_world_id,
        save_id: resolved_save_id,
        input_seq,
        required_capabilities,
        granted_capabilities,
    })
}

/// Bind a validated [`LaunchCandidate`] to a scoped lease, cancelling all prior
/// pending inputs/requests before returning the new [`ScopeLease`].
///
/// The active session mode, epoch, and world remain untouched until [`finish`]
/// commits the bound transition.
pub fn bind(
    state: &mut SessionFrameState,
    candidate: &LaunchCandidate,
    scope_id: &str,
) -> Result<ScopeLease, LaunchRejectReason> {
    let trimmed_scope = scope_id.trim();
    if trimmed_scope.is_empty() {
        return Err(LaunchRejectReason::PreflightFailed);
    }

    let expected_frame_id = state.frame_id.saturating_add(1);
    let expected_epoch = state.epoch.saturating_add(1);
    if candidate.frame_id != expected_frame_id || candidate.epoch != expected_epoch {
        return Err(LaunchRejectReason::StaleFrame);
    }

    if candidate.input_seq == 0 || candidate.input_seq <= state.last_input_seq {
        return Err(LaunchRejectReason::DuplicateInput);
    }

    // Cancel all prior pending inputs before issuing the new scoped lease.
    let cancelled = state.cancel_pending_inputs();
    let scope = Scope::new(
        candidate.world_id.clone(),
        0,
        0,
        trimmed_scope.to_string(),
        candidate.epoch,
    );
    let lease = ScopeLease {
        scope_id: trimmed_scope.to_string(),
        scope,
        frame_id: candidate.frame_id,
        epoch: candidate.epoch,
        mode: candidate.target_mode,
        cancelled_pending_inputs: cancelled,
    };

    state.last_input_seq = candidate.input_seq;
    state.pending_candidate = Some(candidate.clone());
    state.active_lease = Some(lease.clone());
    state.finished = false;

    Ok(lease)
}

/// One-shot commit for a bound launch transition.
///
/// Rejects stale `frame_id`, mismatched `epoch`, or double `finish()` calls
/// (`AlreadyFinished` / `StaleFrame`), preserving the previous live session on
/// any failure.
pub fn finish(
    state: &mut SessionFrameState,
    frame_id: u64,
    epoch: u64,
) -> Result<(), LaunchRejectReason> {
    if state.pending_candidate.is_none() {
        if state.finished && state.frame_id == frame_id && state.epoch == epoch {
            return Err(LaunchRejectReason::AlreadyFinished);
        }
        return Err(LaunchRejectReason::StaleFrame);
    }

    let candidate_matches = state
        .pending_candidate
        .as_ref()
        .is_some_and(|cand| cand.frame_id == frame_id && cand.epoch == epoch);

    if !candidate_matches {
        return Err(LaunchRejectReason::StaleFrame);
    }

    let Some(cand) = state.pending_candidate.take() else {
        return Err(LaunchRejectReason::StaleFrame);
    };

    state.mode = cand.target_mode;
    state.frame_id = cand.frame_id;
    state.epoch = cand.epoch;
    state.quality_tier = cand.options.quality_tier;
    state.multiplayer_enabled = cand.options.multiplayer_enabled;
    state.local_model_enabled = cand.options.local_model_enabled;
    state.experimental_enabled = cand.options.experimental_enabled;

    if let Some(lease) = state.active_lease.as_ref() {
        state.scope = lease.scope.clone();
        state.active_scope_id = Some(lease.scope_id.clone());
    }

    if matches!(cand.target_mode, LaunchMode::ExitToTitle | LaunchMode::Title) {
        state.active_world_id = None;
        state.active_save_id = None;
    } else {
        state.active_world_id = Some(cand.world_id);
        state.active_save_id = cand.save_id;
        if cand.character_id.is_some() {
            state.active_character_id = cand.character_id;
        }
    }

    state.finished = true;
    Ok(())
}
