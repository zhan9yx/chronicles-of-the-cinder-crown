//! Integration tests for M2 Wave 214 Seat 214B:
//! Spatial Acoustics & Portal Sound Propagation.
//!
//! Covers:
//! 1. Same-volume sound through open vs closed door (`open_01 = 1.0` vs `0.0`).
//! 2. Thick wall direct transmission loss (`thickness_m * material_loss_db_per_m`)
//!    and integration with `MaterialRegistry`.
//! 3. Crossing the waterline (`Air -> Water` and `Water -> Air`) impedance loss
//!    (~18 dB) and severe high-frequency muffle (`lowpass_hz <= 650 Hz`).
//! 4. Multi-story upstairs vs downstairs floor slab attenuation.
//! 5. Left/right stereo pan sign (`pan_lr` from `dot(dir, listener.right)`).
//! 6. Hard AI decoupling invariant: muted/headless AI alertness (`Heard` and
//!    `alert_triggered`) is 100% identical to audible mode.

use seed_core::acoustics::{
    AcousticMedium, AcousticPortal, AcousticRoom, AcousticWall, FreqBands, Listener, PortalGraph,
    SoundEvent, WATERLINE_LOWPASS_HZ, propagate,
};
use seed_core::material::MaterialRegistry;

fn make_event(
    event_id: u64,
    pos: [f64; 3],
    room_id: u32,
    medium: AcousticMedium,
    level_db: f64,
) -> SoundEvent {
    SoundEvent {
        event_id,
        source_id: 100 + event_id,
        position: pos,
        room_id,
        medium,
        level_db,
        spectrum: FreqBands::flat(level_db),
        priority: 5,
        tick: 42,
    }
}

fn make_listener(
    listener_id: u64,
    pos: [f64; 3],
    room_id: u32,
    medium: AcousticMedium,
    is_ai: bool,
    hearing_threshold_db: f64,
) -> Listener {
    Listener {
        listener_id,
        position: pos,
        forward: [0.0, 0.0, -1.0],
        right: [1.0, 0.0, 0.0],
        room_id,
        medium,
        is_ai,
        hearing_threshold_db,
    }
}

/// 1. Same-volume sound through open vs closed door.
#[test]
fn wp214b_open_vs_closed_door_attenuation() {
    let mut graph = PortalGraph::new();
    graph.add_room(AcousticRoom::new(1, 0, 0.15, AcousticMedium::Air));
    graph.add_room(AcousticRoom::new(2, 0, 0.15, AcousticMedium::Air));
    graph.add_portal(AcousticPortal {
        portal_id: 10,
        room_a: 1,
        room_b: 2,
        position: [0.0, 1.0, 0.0],
        open_01: 1.0,
        material_loss_db: 22.0,
        area_m2: 2.2,
    });

    let ev = make_event(1, [-4.0, 1.0, 0.0], 1, AcousticMedium::Air, 72.0);
    let ai = make_listener(1, [4.0, 1.0, 0.0], 2, AcousticMedium::Air, true, 42.0);

    let open_heard = &propagate(&ev, &graph, &[ai.clone()])[0];
    assert!(graph.set_portal_open(10, 0.0));
    let closed_heard = &propagate(&ev, &graph, &[ai])[0];

    let delta_db = open_heard.perceived_db - closed_heard.perceived_db;
    assert!(
        (delta_db - 22.0).abs() < 0.25,
        "expected ~22 dB open/closed delta, got {delta_db}"
    );
    assert!(open_heard.occlusion_01 < closed_heard.occlusion_01);
    assert!(open_heard.lowpass_hz > closed_heard.lowpass_hz);
    assert!(open_heard.intelligibility_01 > closed_heard.intelligibility_01);
    assert!(open_heard.alert_triggered);
    assert!(!closed_heard.alert_triggered);
}

/// 2. Thick wall direct transmission loss (`thickness_m * material_loss_db_per_m`).
#[test]
fn wp214b_thick_wall_attenuation() {
    let reg = MaterialRegistry::builtin_32();
    let stone_loss_per_m = reg
        .resolve("stone")
        .map(PortalGraph::material_loss_db_per_m)
        .unwrap_or(48.0);
    let wood_loss_per_m = reg
        .resolve("timber")
        .map(PortalGraph::material_loss_db_per_m)
        .unwrap_or(26.0);
    assert!(stone_loss_per_m > wood_loss_per_m);

    let mut thin_graph = PortalGraph::new();
    thin_graph.add_wall(AcousticWall {
        room_a: 1,
        room_b: 2,
        thickness_m: 0.25,
        material_loss_db_per_m: 40.0,
    });

    let mut thick_graph = PortalGraph::new();
    thick_graph.add_wall(AcousticWall {
        room_a: 1,
        room_b: 2,
        thickness_m: 1.0,
        material_loss_db_per_m: 40.0,
    });

    let ev = make_event(2, [-3.0, 1.0, 0.0], 1, AcousticMedium::Air, 85.0);
    let listener = make_listener(2, [3.0, 1.0, 0.0], 2, AcousticMedium::Air, false, 20.0);

    let thin_h = &propagate(&ev, &thin_graph, &[listener.clone()])[0];
    let thick_h = &propagate(&ev, &thick_graph, &[listener])[0];

    // 1.0m * 40 dB/m = 40 dB vs 0.25m * 40 dB/m = 10 dB => ~30 dB difference.
    let diff = thin_h.perceived_db - thick_h.perceived_db;
    assert!(
        diff >= 29.0 && diff <= 31.5,
        "expected ~30 dB thick-vs-thin wall delta, got {diff}"
    );
    assert!(thick_h.occlusion_01 > thin_h.occlusion_01);
    assert!(thick_h.lowpass_hz < thin_h.lowpass_hz);
    assert!(thick_h.effective_bands.high_db < thick_h.effective_bands.low_db);
}

/// 3. Crossing waterline (`Air <-> Water`) impedance reflection loss and high-frequency muffle.
#[test]
fn wp214b_waterline_crossing_muffle_and_attenuation() {
    let graph = PortalGraph::new();
    let ev_air = make_event(3, [0.0, 2.0, 0.0], 1, AcousticMedium::Air, 80.0);
    let listener_air = make_listener(10, [3.0, 2.0, 0.0], 1, AcousticMedium::Air, false, 20.0);
    let listener_water = make_listener(11, [3.0, 2.0, 0.0], 1, AcousticMedium::Water, false, 20.0);

    let out = propagate(&ev_air, &graph, &[listener_air, listener_water]);
    let in_air = &out[0];
    let across_wl = &out[1];

    assert!(!in_air.crossed_waterline);
    assert!(across_wl.crossed_waterline);

    let wl_delta = in_air.perceived_db - across_wl.perceived_db;
    assert!(
        (wl_delta - 18.0).abs() < 0.25,
        "expected ~18 dB waterline impedance loss, got {wl_delta}"
    );
    assert!(across_wl.lowpass_hz <= WATERLINE_LOWPASS_HZ + 1e-6);
    assert!(across_wl.effective_bands.high_db < across_wl.effective_bands.low_db - 20.0);
    assert!(across_wl.intelligibility_01 < in_air.intelligibility_01);

    // Reverse direction: Water -> Air also crosses the waterline with identical reflection loss.
    let ev_water = make_event(4, [0.0, -2.0, 0.0], 1, AcousticMedium::Water, 80.0);
    let l_underwater = make_listener(12, [3.0, -2.0, 0.0], 1, AcousticMedium::Water, true, 20.0);
    let l_above = make_listener(13, [3.0, -2.0, 0.0], 1, AcousticMedium::Air, true, 20.0);
    let rev_out = propagate(&ev_water, &graph, &[l_underwater, l_above]);
    assert!(!rev_out[0].crossed_waterline);
    assert!(rev_out[1].crossed_waterline);
    assert!(rev_out[0].perceived_db - rev_out[1].perceived_db >= 17.5);
    assert!(rev_out[1].lowpass_hz <= WATERLINE_LOWPASS_HZ + 1e-6);
}

/// 4. Multi-story upstairs vs downstairs floor attenuation.
#[test]
fn wp214b_upstairs_vs_downstairs_floor_attenuation() {
    let mut graph = PortalGraph::new();
    graph.add_room(AcousticRoom::new(1, 0, 0.15, AcousticMedium::Air));
    graph.add_room(AcousticRoom::new(2, 1, 0.15, AcousticMedium::Air));
    graph.add_room(AcousticRoom::new(3, 2, 0.15, AcousticMedium::Air));

    let ev = make_event(5, [0.0, 1.0, 0.0], 1, AcousticMedium::Air, 80.0);
    let same_floor = make_listener(20, [4.0, 1.0, 0.0], 1, AcousticMedium::Air, true, 20.0);
    let one_up = make_listener(21, [0.0, 5.0, 0.0], 2, AcousticMedium::Air, true, 20.0);
    let two_up = make_listener(22, [0.0, 9.0, 0.0], 3, AcousticMedium::Air, true, 20.0);

    let out = propagate(&ev, &graph, &[same_floor, one_up, two_up]);
    assert!(
        out[0].perceived_db > out[1].perceived_db + 12.0,
        "expected floor 1 to be significantly attenuated vs floor 0"
    );
    assert!(
        out[1].perceived_db > out[2].perceived_db + 12.0,
        "expected floor 2 to be significantly attenuated vs floor 1"
    );
    assert!(out[1].occlusion_01 > out[0].occlusion_01);
    assert!(out[2].occlusion_01 > out[1].occlusion_01);

    // Opening a stairwell portal between floor 0 and floor 1 reduces attenuation.
    let mut stairwell_graph = graph.clone();
    stairwell_graph.add_portal(AcousticPortal {
        portal_id: 99,
        room_a: 1,
        room_b: 2,
        position: [1.0, 3.0, 0.0],
        open_01: 1.0,
        material_loss_db: 18.0,
        area_m2: 3.0,
    });
    let with_stairs = &propagate(
        &ev,
        &stairwell_graph,
        &[make_listener(21, [0.0, 5.0, 0.0], 2, AcousticMedium::Air, true, 20.0)],
    )[0];
    assert!(with_stairs.perceived_db > out[1].perceived_db + 8.0);
}

/// 5. Left/right stereo pan sign from `dot(dir, listener.right)`.
#[test]
fn wp214b_left_right_stereo_pan_sign() {
    let graph = PortalGraph::new();
    let listener = make_listener(30, [0.0, 1.0, 0.0], 1, AcousticMedium::Air, false, 15.0);

    let ev_right = make_event(6, [5.0, 1.0, 0.0], 1, AcousticMedium::Air, 70.0);
    let ev_left = make_event(7, [-5.0, 1.0, 0.0], 1, AcousticMedium::Air, 70.0);
    let ev_front = make_event(8, [0.0, 1.0, -5.0], 1, AcousticMedium::Air, 70.0);

    let h_right = &propagate(&ev_right, &graph, &[listener.clone()])[0];
    let h_left = &propagate(&ev_left, &graph, &[listener.clone()])[0];
    let h_front = &propagate(&ev_front, &graph, &[listener])[0];

    assert!(h_right.pan_lr > 0.99, "right sound pan_lr={}", h_right.pan_lr);
    assert!(h_left.pan_lr < -0.99, "left sound pan_lr={}", h_left.pan_lr);
    assert!(h_front.pan_lr.abs() < 1e-6, "front sound pan_lr={}", h_front.pan_lr);
}

/// 6. Hard AI decoupling invariant: muted/headless AI alertness 100% identical to audible mode.
#[test]
fn wp214b_muted_and_headless_ai_alertness_identical() {
    let mut graph = PortalGraph::new();
    graph.add_room(AcousticRoom::new(1, 0, 0.15, AcousticMedium::Air));
    graph.add_room(AcousticRoom::new(2, 0, 0.20, AcousticMedium::Air));
    graph.add_portal(AcousticPortal {
        portal_id: 50,
        room_a: 1,
        room_b: 2,
        position: [0.0, 1.0, 0.0],
        open_01: 0.75,
        material_loss_db: 20.0,
        area_m2: 2.0,
    });

    let ev = make_event(9, [-3.0, 1.0, 0.0], 1, AcousticMedium::Air, 74.0);
    let ai_guard = make_listener(101, [4.0, 1.0, 0.0], 2, AcousticMedium::Air, true, 40.0);
    let ai_distant = make_listener(102, [25.0, 1.0, 0.0], 2, AcousticMedium::Air, true, 50.0);

    // Audible mode (player + AI listeners) vs muted/headless mode (AI listeners only, no audio output).
    let player = make_listener(1, [1.0, 1.0, 0.0], 1, AcousticMedium::Air, false, 10.0);
    let audible_all = propagate(&ev, &graph, &[player, ai_guard.clone(), ai_distant.clone()]);
    let headless_ai = propagate(&ev, &graph, &[ai_guard, ai_distant]);

    let audible_ai: Vec<_> = audible_all.into_iter().skip(1).collect();
    assert_eq!(audible_ai, headless_ai);
    assert!(headless_ai[0].alert_triggered);
    assert!(!headless_ai[1].alert_triggered);
}
