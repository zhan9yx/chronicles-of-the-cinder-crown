//! Acceptance test suite for M3 Wave 301 Seat 301A (Launch Gate, Play Controls & Session Frame).

use seed_core::INSTALLED_TICKETS;
use seed_core::launch::{
    LaunchMode, LaunchOptions, LaunchRejectReason, QualityTier, SUPPORTED_SAVE_SCHEMA_VERSION,
    SaveHeader, SessionFrameState, bind, finish, prepare_launch,
};

fn sample_save_header(caps: Vec<&str>) -> SaveHeader {
    SaveHeader {
        save_id: "save_cinder_001".to_string(),
        world_id: "world_cinder_01".to_string(),
        schema_version: SUPPORTED_SAVE_SCHEMA_VERSION,
        character_id: Some("char_ashen_knight".to_string()),
        content_digest: "sha256_abc123def456".to_string(),
        required_capabilities: caps.into_iter().map(str::to_string).collect(),
        epoch: 3,
    }
}

#[test]
fn ticket_301a_is_registered_by_build_rs() {
    assert!(
        INSTALLED_TICKETS.contains(&"301A"),
        "build.rs must auto-register 301A when launch.rs exists"
    );
}

#[test]
fn default_off_feature_flags_and_capability_gates() {
    let state = SessionFrameState::new();
    let opts = LaunchOptions::default();

    assert!(!state.multiplayer_enabled);
    assert!(!state.local_model_enabled);
    assert!(!state.experimental_enabled);
    assert!(!opts.multiplayer_enabled);
    assert!(!opts.local_model_enabled);
    assert!(!opts.experimental_enabled);
    assert_eq!(opts.quality_tier, QualityTier::High);

    // Multiplayer rejected with DisabledFeature when flag is default-off
    let res = prepare_launch(&state, LaunchMode::Multiplayer, &opts, None, &[], 1);
    assert_eq!(res, Err(LaunchRejectReason::DisabledFeature));

    // Even when capability is present, Multiplayer still requires explicit opt-in
    let mp_caps = vec!["multiplayer".to_string()];
    let res_still_off = prepare_launch(&state, LaunchMode::Multiplayer, &opts, None, &mp_caps, 1);
    assert_eq!(res_still_off, Err(LaunchRejectReason::DisabledFeature));

    // Opted in WITHOUT capability -> MissingCapability
    let mut mp_opts = LaunchOptions {
        multiplayer_enabled: true,
        selected_character_id: Some("char_01".to_string()),
        ..LaunchOptions::default()
    };
    let res_no_cap = prepare_launch(&state, LaunchMode::Multiplayer, &mp_opts, None, &[], 1);
    assert_eq!(res_no_cap, Err(LaunchRejectReason::MissingCapability));

    // Opted in WITH capability -> succeeds
    let cand = prepare_launch(&state, LaunchMode::Multiplayer, &mp_opts, None, &mp_caps, 1);
    assert!(cand.is_ok());

    // Local model and experimental flags require matching capabilities when opted in
    mp_opts.multiplayer_enabled = false;
    mp_opts.local_model_enabled = true;
    assert_eq!(
        prepare_launch(&state, LaunchMode::NewGame, &mp_opts, None, &[], 1),
        Err(LaunchRejectReason::MissingCapability)
    );
    assert!(
        prepare_launch(
            &state,
            LaunchMode::NewGame,
            &mp_opts,
            None,
            &["local_model".to_string()],
            1
        )
        .is_ok()
    );

    let exp_opts = LaunchOptions {
        experimental_enabled: true,
        selected_character_id: Some("char_01".to_string()),
        ..LaunchOptions::default()
    };
    assert_eq!(
        prepare_launch(&state, LaunchMode::NewGame, &exp_opts, None, &[], 1),
        Err(LaunchRejectReason::MissingCapability)
    );
    assert!(
        prepare_launch(
            &state,
            LaunchMode::NewGame,
            &exp_opts,
            None,
            &["experimental".to_string()],
            1
        )
        .is_ok()
    );
}

#[test]
fn mode_transitions_and_missing_character_gates() {
    let mut state = SessionFrameState::new();

    // Invalid transitions from Title: Pause and EnterDungeon are forbidden
    let base_opts = LaunchOptions {
        selected_character_id: Some("char_01".to_string()),
        world_seed: 42,
        ..LaunchOptions::default()
    };
    assert_eq!(
        prepare_launch(&state, LaunchMode::Pause, &base_opts, None, &[], 1),
        Err(LaunchRejectReason::InvalidTransition)
    );
    assert_eq!(
        prepare_launch(&state, LaunchMode::EnterDungeon, &base_opts, None, &[], 1),
        Err(LaunchRejectReason::InvalidTransition)
    );

    // Missing character on NewGame -> MissingCharacter, leaving state untouched
    let no_char_opts = LaunchOptions {
        world_seed: 42,
        ..LaunchOptions::default()
    };
    let before = state.clone();
    assert_eq!(
        prepare_launch(&state, LaunchMode::NewGame, &no_char_opts, None, &[], 1),
        Err(LaunchRejectReason::MissingCharacter)
    );
    assert_eq!(state, before);

    // Title -> Settings -> CharacterSelect -> NewGame -> Pause -> EnterDungeon -> ExitToTitle
    let transitions = [
        (LaunchMode::Settings, "scope_settings", 1_u64),
        (LaunchMode::CharacterSelect, "scope_char_select", 2_u64),
        (LaunchMode::NewGame, "scope_overworld", 3_u64),
        (LaunchMode::Pause, "scope_pause", 4_u64),
        (LaunchMode::EnterDungeon, "scope_dungeon_01", 5_u64),
        (LaunchMode::ExitToTitle, "scope_title", 6_u64),
    ];

    for (target_mode, scope_id, seq) in transitions {
        let cand = prepare_launch(&state, target_mode, &base_opts, None, &[], seq);
        assert!(cand.is_ok(), "transition to {:?} must succeed", target_mode);
        if let Ok(c) = cand {
            let lease = bind(&mut state, &c, scope_id);
            assert!(lease.is_ok());
            assert_eq!(finish(&mut state, c.frame_id, c.epoch), Ok(()));
            assert_eq!(state.mode, target_mode);
        }
    }

    // Missing character on EnterDungeon (when no active or selected character)
    let mut no_char_running = SessionFrameState::new();
    no_char_running.mode = LaunchMode::LoadGame;
    assert_eq!(
        prepare_launch(
            &no_char_running,
            LaunchMode::EnterDungeon,
            &no_char_opts,
            None,
            &[],
            1
        ),
        Err(LaunchRejectReason::MissingCharacter)
    );
}

#[test]
fn preflight_failure_preserves_old_session_and_bind_cancels_pending_inputs() {
    let mut state = SessionFrameState::new();
    let opts = LaunchOptions {
        selected_character_id: Some("char_warden".to_string()),
        world_seed: 777,
        ..LaunchOptions::default()
    };

    // Queue pending inputs before transition
    assert_eq!(state.enqueue_pending_input(1), Ok(()));
    assert_eq!(state.enqueue_pending_input(2), Ok(()));
    assert_eq!(
        state.enqueue_pending_input(2),
        Err(LaunchRejectReason::DuplicateInput)
    );
    assert_eq!(state.pending_inputs.len(), 2);

    // Transition to NewGame and verify bind() cancels all prior pending inputs
    let cand = prepare_launch(&state, LaunchMode::NewGame, &opts, None, &[], 5);
    assert!(cand.is_ok());
    if let Ok(c) = cand {
        let lease = bind(&mut state, &c, "scope_overworld");
        assert!(lease.is_ok());
        if let Ok(l) = lease {
            assert_eq!(l.cancelled_pending_inputs, 2);
        }
        assert!(state.pending_inputs.is_empty());
        assert_eq!(finish(&mut state, c.frame_id, c.epoch), Ok(()));
    }

    // Snapshot active session before a failing LoadGame preflight
    let live_snapshot = state.clone();

    // Missing save header on LoadGame -> PreflightFailed, old session untouched
    assert_eq!(
        prepare_launch(&state, LaunchMode::LoadGame, &opts, None, &[], 6),
        Err(LaunchRejectReason::PreflightFailed)
    );
    assert_eq!(state, live_snapshot);

    // Invalid schema version -> PreflightFailed, old session untouched
    let mut bad_save = sample_save_header(vec![]);
    bad_save.schema_version = SUPPORTED_SAVE_SCHEMA_VERSION + 99;
    assert_eq!(
        prepare_launch(&state, LaunchMode::LoadGame, &opts, Some(&bad_save), &[], 6),
        Err(LaunchRejectReason::PreflightFailed)
    );
    assert_eq!(state, live_snapshot);

    // Save requiring gated feature that is default-off -> DisabledFeature
    let gated_save = sample_save_header(vec!["local_model"]);
    assert_eq!(
        prepare_launch(
            &state,
            LaunchMode::LoadGame,
            &opts,
            Some(&gated_save),
            &["local_model".to_string()],
            6
        ),
        Err(LaunchRejectReason::DisabledFeature)
    );
    assert_eq!(state, live_snapshot);

    // Save requiring missing non-gated capability -> MissingCapability
    let cap_save = sample_save_header(vec!["seed.ecology"]);
    assert_eq!(
        prepare_launch(&state, LaunchMode::LoadGame, &opts, Some(&cap_save), &[], 6),
        Err(LaunchRejectReason::MissingCapability)
    );
    assert_eq!(state, live_snapshot);

    // Valid LoadGame with required capability succeeds
    let ok_cand = prepare_launch(
        &state,
        LaunchMode::LoadGame,
        &opts,
        Some(&cap_save),
        &["seed.ecology".to_string()],
        6,
    );
    assert!(ok_cand.is_ok());
    if let Ok(c) = ok_cand {
        assert!(bind(&mut state, &c, "scope_loaded_world").is_ok());
        assert_eq!(finish(&mut state, c.frame_id, c.epoch), Ok(()));
        assert_eq!(state.mode, LaunchMode::LoadGame);
        assert_eq!(state.active_save_id.as_deref(), Some("save_cinder_001"));
        assert_eq!(state.active_world_id.as_deref(), Some("world_cinder_01"));
    }
}

#[test]
fn one_shot_finish_rejects_stale_frame_wrong_epoch_and_double_finish() {
    let mut state = SessionFrameState::new();
    let opts = LaunchOptions {
        selected_character_id: Some("char_ember".to_string()),
        world_seed: 99,
        ..LaunchOptions::default()
    };

    let cand = prepare_launch(&state, LaunchMode::NewGame, &opts, None, &[], 10);
    assert!(cand.is_ok());
    if let Ok(c) = cand {
        assert!(bind(&mut state, &c, "scope_start").is_ok());

        // Wrong frame_id -> StaleFrame, old session mode & epoch preserved
        assert_eq!(
            finish(&mut state, c.frame_id + 5, c.epoch),
            Err(LaunchRejectReason::StaleFrame)
        );
        assert_eq!(state.mode, LaunchMode::Title);
        assert_eq!(state.epoch, 1);

        // Wrong epoch -> StaleFrame, old session preserved
        assert_eq!(
            finish(&mut state, c.frame_id, c.epoch + 9),
            Err(LaunchRejectReason::StaleFrame)
        );
        assert_eq!(state.mode, LaunchMode::Title);
        assert_eq!(state.epoch, 1);

        // Exact (frame_id, epoch) -> one-shot commit succeeds
        assert_eq!(finish(&mut state, c.frame_id, c.epoch), Ok(()));
        assert_eq!(state.mode, LaunchMode::NewGame);
        assert_eq!(state.frame_id, c.frame_id);
        assert_eq!(state.epoch, c.epoch);

        // Second finish() with same (frame_id, epoch) -> AlreadyFinished
        assert_eq!(
            finish(&mut state, c.frame_id, c.epoch),
            Err(LaunchRejectReason::AlreadyFinished)
        );

        // Stale finish() with old frame/epoch after commit -> StaleFrame
        assert_eq!(finish(&mut state, 0, 1), Err(LaunchRejectReason::StaleFrame));

        // Duplicate input_seq rejected on next prepare_launch
        assert_eq!(
            prepare_launch(&state, LaunchMode::Pause, &opts, None, &[], 10),
            Err(LaunchRejectReason::DuplicateInput)
        );
    }
}

#[test]
fn quality_tier_switching_is_purely_visual() {
    let mut state = SessionFrameState::new();
    let opts = LaunchOptions {
        selected_character_id: Some("char_ember".to_string()),
        world_seed: 1234,
        ..LaunchOptions::default()
    };
    if let Ok(c) = prepare_launch(&state, LaunchMode::NewGame, &opts, None, &[], 1) {
        assert!(bind(&mut state, &c, "scope_yard").is_ok());
        assert_eq!(finish(&mut state, c.frame_id, c.epoch), Ok(()));
    }

    let epoch_before = state.epoch;
    let frame_before = state.frame_id;
    let world_before = state.active_world_id.clone();
    let mode_before = state.mode;

    for tier in [
        QualityTier::Low,
        QualityTier::Medium,
        QualityTier::High,
        QualityTier::Ultra,
    ] {
        state.set_quality_tier(tier);
        assert_eq!(state.quality_tier, tier);
        assert_eq!(state.epoch, epoch_before);
        assert_eq!(state.frame_id, frame_before);
        assert_eq!(state.active_world_id, world_before);
        assert_eq!(state.mode, mode_before);
    }
}
