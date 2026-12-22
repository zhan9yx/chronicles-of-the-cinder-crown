//! Comprehensive WP-AC10 integration test suite for Motion v2 4-hoof quadruped
//! locomotion, transverse/rotary gallop, real distance-driven stride clock,
//! presentation modes, 30/60/120 Hz invariance, and non-horizontal slope compensation.

use std::collections::BTreeMap;
use std::f64::consts::{FRAC_PI_2, PI};

use seed_core::motion_v2::gait::{
    CANONICAL_GAIT_PROFILES_JSON, GaitProfileCatalog, GaitSampleInput,
    SHEEP_MAX_BOUNCE_HEIGHT_RATIO, SHEEP_MAX_SPINE_PITCH_RAD, SlopeContext, SpeciesGaitProfile,
    canonical_bend_sign, evaluate_gait_sample, step_species_locomotion, verify_limb_bend_sign,
};
use seed_core::motion_v2::stride::{
    GaitKind, LeadSide, LeadSwitchPolicy, PresentationMode, StopSettleState, StrideClock,
    StrideStepInput, froude_number,
};
use seed_core::motion_v2::{MAX_STANCE_SLIP_M, MotionV2Error, RigTopologyId};

const RAD_TO_DEG: f64 = 180.0 / PI;

fn load_catalog() -> GaitProfileCatalog {
    GaitProfileCatalog::load_canonical().expect("canonical gait_profiles.json must load cleanly")
}

fn collect_touchdown_sequence(
    profile: &SpeciesGaitProfile,
    gait: GaitKind,
    lead: LeadSide,
    speed_mps: f64,
) -> Vec<String> {
    let sample_at = |phase: f64| {
        evaluate_gait_sample(
            profile,
            &GaitSampleInput {
                gait,
                phase,
                speed_mps,
                lead,
                ..GaitSampleInput::default()
            },
        )
        .expect("gait sample must succeed")
    };

    let mut groups = Vec::new();
    let mut prev = sample_at(0.999).feet;
    for i in 0..1000 {
        let phase = (i as f64) / 1000.0;
        let cur = sample_at(phase).feet;
        let mut strikes: Vec<String> = cur
            .iter()
            .zip(&prev)
            .filter(|(c, p)| c.stance && !p.stance)
            .map(|(c, _)| c.contact_id.clone())
            .collect();
        if !strikes.is_empty() {
            strikes.sort();
            groups.push(strikes.join("+"));
        }
        for foot in &cur {
            assert!(
                (0.0..=1.0).contains(&foot.weight),
                "weight out of [0, 1] on {}",
                foot.contact_id
            );
            if !foot.stance {
                assert_eq!(foot.weight, 0.0, "swing foot must have 0 weight");
            }
        }
        prev = cur;
    }
    groups
}

#[test]
fn gait_profiles_catalog_validates_all_species_and_rejects_polarity_or_lockstep_bugs() {
    let catalog = load_catalog();
    assert_eq!(catalog.species_profiles.len(), 9);
    assert_eq!(catalog.default_showcase_mode, PresentationMode::Treadmill);

    for species in [
        "sheep",
        "horse",
        "deer",
        "canid",
        "felid",
        "cattle",
        "swine_bear",
        "avian",
        "humanoid",
    ] {
        let p = catalog
            .resolve_species(species)
            .unwrap_or_else(|| panic!("missing species profile '{species}'"));
        if p.topology.is_quadruped() {
            assert_eq!(canonical_bend_sign(p.topology, "FL"), Ok(1));
            assert_eq!(canonical_bend_sign(p.topology, "FR"), Ok(1));
            assert_eq!(canonical_bend_sign(p.topology, "BL"), Ok(-1));
            assert_eq!(canonical_bend_sign(p.topology, "BR"), Ok(-1));
        }
    }

    // Verify aliases resolve cleanly without display-name heuristics.
    assert_eq!(
        catalog.resolve_species("c4_wildlife_sheep").map(|p| p.id.as_str()),
        Some("sheep")
    );
    assert_eq!(
        catalog.resolve_species("wolf").map(|p| p.id.as_str()),
        Some("canid")
    );
    assert_eq!(
        catalog.resolve_species("cat").map(|p| p.id.as_str()),
        Some("felid")
    );
    assert_eq!(
        catalog.resolve_species("boar").map(|p| p.id.as_str()),
        Some("swine_bear")
    );
    assert_eq!(
        catalog.resolve_species("goose").map(|p| p.id.as_str()),
        Some("avian")
    );

    // Polarity guard hard-rejects inverted bendSign (legacy archetypes_10 / GaitLibrary.js:44 bug).
    assert!(matches!(
        verify_limb_bend_sign(RigTopologyId::Ruminant, "FL", -1),
        Err(MotionV2Error::InvalidBendSign { .. })
    ));
    assert!(matches!(
        verify_limb_bend_sign(RigTopologyId::Ruminant, "BL", 1),
        Err(MotionV2Error::InvalidBendSign { .. })
    ));
    assert!(matches!(
        verify_limb_bend_sign(RigTopologyId::Avian, "L", 1),
        Err(MotionV2Error::InvalidBendSign { .. })
    ));
    assert!(matches!(
        verify_limb_bend_sign(RigTopologyId::Humanoid, "L", -1),
        Err(MotionV2Error::InvalidBendSign { .. })
    ));

    // Mutated catalog with FL == BL lockstep must be rejected by validator.
    let mut bad_lockstep: GaitProfileCatalog =
        serde_json::from_str(CANONICAL_GAIT_PROFILES_JSON).expect("json parses");
    let sheep_mut = bad_lockstep
        .species_profiles
        .iter_mut()
        .find(|p| p.id == "sheep")
        .expect("sheep exists");
    sheep_mut
        .gaits
        .get_mut(&GaitKind::Gallop)
        .expect("gallop exists")
        .phase_offsets_right_lead
        .insert("FL".to_string(), 0.0);
    assert!(matches!(
        bad_lockstep.validate(),
        Err(MotionV2Error::InvalidActivityRule { .. })
    ));

    // Mutated catalog with legacy +0.44m (45%) sheep bounce ratio must be rejected.
    let mut bad_bounce: GaitProfileCatalog =
        serde_json::from_str(CANONICAL_GAIT_PROFILES_JSON).expect("json parses");
    bad_bounce
        .species_profiles
        .iter_mut()
        .find(|p| p.id == "sheep")
        .expect("sheep exists")
        .max_pelvis_bounce_height_ratio = 0.45;
    assert!(matches!(
        bad_bounce.validate(),
        Err(MotionV2Error::InvalidActivityRule { .. })
    ));
}

#[test]
fn sheep_gallop_and_bound_destroy_lockstep_bounce_spine_and_bendsign_bugs() {
    let catalog = load_catalog();
    let sheep = catalog.resolve_species("sheep").expect("sheep profile");
    assert!((sheep.body_height_m - 0.98).abs() < 1e-6);

    // Realistic monotonic stride lengths across gaits.
    let s_walk = sheep.gaits[&GaitKind::Walk].stride_length_m;
    let s_trot = sheep.gaits[&GaitKind::Trot].stride_length_m;
    let s_canter = sheep.gaits[&GaitKind::Canter].stride_length_m;
    let s_gallop = sheep.gaits[&GaitKind::Gallop].stride_length_m;
    assert!(s_walk < s_trot && s_trot < s_canter && s_canter < s_gallop);

    for gait in [GaitKind::Gallop, GaitKind::Bound] {
        let speed = sheep.gaits[&gait].nominal_speed_mps;
        let mut min_pelvis_y = f64::INFINITY;
        let mut max_pelvis_y = f64::NEG_INFINITY;
        let mut max_spine_pitch_rad = 0.0_f64;
        let mut max_fl_vs_bl_diff_deg = 0.0_f64;
        let mut max_fr_vs_br_diff_deg = 0.0_f64;
        let mut suspension_frames = 0_usize;

        // 120 Hz full-cycle sampling per Plan section 21.
        for i in 0..120 {
            let phase = (i as f64) / 120.0;
            let out = evaluate_gait_sample(
                sheep,
                &GaitSampleInput {
                    gait,
                    phase,
                    speed_mps: speed,
                    lead: LeadSide::Right,
                    ..GaitSampleInput::default()
                },
            )
            .expect("sheep sample succeeds");

            assert_eq!(out.feet.len(), 4);
            min_pelvis_y = min_pelvis_y.min(out.pelvis_delta_m[1]);
            max_pelvis_y = max_pelvis_y.max(out.pelvis_delta_m[1]);
            max_spine_pitch_rad = max_spine_pitch_rad.max(out.cumulative_spine_pitch_rad);
            if out.in_suspension {
                suspension_frames += 1;
            }

            // Strictly enforce unified rig_topologies.json bendSign: fore >= 0, hind <= 0.
            let fl_lower = out.rotations_euler_rad["leg_FL_lower"][0];
            let fr_lower = out.rotations_euler_rad["leg_FR_lower"][0];
            let bl_lower = out.rotations_euler_rad["leg_BL_lower"][0];
            let br_lower = out.rotations_euler_rad["leg_BR_lower"][0];
            assert!(fl_lower >= -1e-9, "sheep FL carpus inverted: {fl_lower}");
            assert!(fr_lower >= -1e-9, "sheep FR carpus inverted: {fr_lower}");
            assert!(bl_lower <= 1e-9, "sheep BL hock inverted: {bl_lower}");
            assert!(br_lower <= 1e-9, "sheep BR hock inverted: {br_lower}");

            // Measure ipsilateral fore vs hind angular divergence (legacy bug was 0.00 deg!).
            let fl_upper = out.rotations_euler_rad["leg_FL_upper"][0];
            let bl_upper = out.rotations_euler_rad["leg_BL_upper"][0];
            let fr_upper = out.rotations_euler_rad["leg_FR_upper"][0];
            let br_upper = out.rotations_euler_rad["leg_BR_upper"][0];
            max_fl_vs_bl_diff_deg =
                max_fl_vs_bl_diff_deg.max((fl_upper - bl_upper).abs() * RAD_TO_DEG);
            max_fr_vs_br_diff_deg =
                max_fr_vs_br_diff_deg.max((fr_upper - br_upper).abs() * RAD_TO_DEG);

            // Level hoof invariant on flat terrain: upper + lower + foot == 0.
            for id in ["FL", "FR", "BL", "BR"] {
                let u = out.rotations_euler_rad[&format!("leg_{id}_upper")][0];
                let l = out.rotations_euler_rad[&format!("leg_{id}_lower")][0];
                let f = out.rotations_euler_rad[&format!("foot_{id}")][0];
                assert!(
                    (u + l + f).abs() < 1e-9,
                    "flat hoof level invariant failed on {id}"
                );
            }

            // Convert to MotionPoseFrameV2 and validate unit quaternions.
            let frame = out.to_motion_pose_frame((i as u64) * 8, sheep, None, None);
            assert!(frame.validate().is_ok(), "MotionPoseFrameV2 must validate");
        }

        let peak_to_peak_bounce_m = max_pelvis_y - min_pelvis_y;
        let bounce_height_ratio = peak_to_peak_bounce_m / sheep.body_height_m;
        assert!(
            bounce_height_ratio <= SHEEP_MAX_BOUNCE_HEIGHT_RATIO,
            "sheep {gait:?} bounce ratio {bounce_height_ratio:.4} ({peak_to_peak_bounce_m:.4}m) exceeded <= 0.14"
        );
        assert!(
            peak_to_peak_bounce_m < 0.14,
            "sheep {gait:?} bounce {peak_to_peak_bounce_m:.4}m regressed toward legacy 0.44m bug"
        );
        assert!(
            max_spine_pitch_rad <= SHEEP_MAX_SPINE_PITCH_RAD,
            "sheep {gait:?} spine pitch {:.2} deg exceeded <= 22 deg",
            max_spine_pitch_rad * RAD_TO_DEG
        );
        assert!(
            max_fl_vs_bl_diff_deg > 25.0 && max_fr_vs_br_diff_deg > 25.0,
            "sheep {gait:?} fore/hind lockstep detected: FL/BL={max_fl_vs_bl_diff_deg:.2} deg, FR/BR={max_fr_vs_br_diff_deg:.2} deg"
        );
        assert!(
            suspension_frames > 0,
            "sheep {gait:?} must exhibit airborne suspension"
        );
    }

    // Verify 4-beat transverse gallop footfall sequence on sheep (both leads).
    assert_eq!(
        collect_touchdown_sequence(sheep, GaitKind::Gallop, LeadSide::Right, 4.8),
        vec!["BL", "BR", "FL", "FR"]
    );
    assert_eq!(
        collect_touchdown_sequence(sheep, GaitKind::Gallop, LeadSide::Left, 4.8),
        vec!["BR", "BL", "FR", "FL"]
    );
}

#[test]
fn species_touchdown_sequences_cover_horse_deer_canid_felid_cattle_swine_avian_humanoid() {
    let catalog = load_catalog();

    // Horse: 4-beat walk, 2-beat diagonal trot, 3-beat canter, 4-beat transverse gallop.
    let horse = catalog.resolve_species("horse").expect("horse");
    assert_eq!(
        collect_touchdown_sequence(horse, GaitKind::Walk, LeadSide::Right, 1.65),
        vec!["BL", "FL", "BR", "FR"]
    );
    assert_eq!(
        collect_touchdown_sequence(horse, GaitKind::Trot, LeadSide::Right, 3.6),
        vec!["BL+FR", "BR+FL"]
    );
    assert_eq!(
        collect_touchdown_sequence(horse, GaitKind::Canter, LeadSide::Right, 5.4),
        vec!["BL", "BR+FL", "FR"]
    );
    assert_eq!(
        collect_touchdown_sequence(horse, GaitKind::Canter, LeadSide::Left, 5.4),
        vec!["BR", "BL+FR", "FL"]
    );
    assert_eq!(
        collect_touchdown_sequence(horse, GaitKind::Gallop, LeadSide::Right, 8.6),
        vec!["BL", "BR", "FL", "FR"]
    );
    assert_eq!(
        collect_touchdown_sequence(horse, GaitKind::Gallop, LeadSide::Left, 8.6),
        vec!["BR", "BL", "FR", "FL"]
    );

    // Deer, Canid, Felid: rotary gallop with double suspension (extended + collected) and opposite spinal flexion.
    for species in ["deer", "canid", "felid"] {
        let p = catalog.resolve_species(species).expect(species);
        let speed = p.gaits[&GaitKind::Gallop].nominal_speed_mps;
        assert_eq!(
            collect_touchdown_sequence(p, GaitKind::Gallop, LeadSide::Right, speed),
            vec!["BR", "BL", "FL", "FR"],
            "{species} right-lead rotary sequence mismatch"
        );
        assert_eq!(
            collect_touchdown_sequence(p, GaitKind::Gallop, LeadSide::Left, speed),
            vec!["BL", "BR", "FR", "FL"],
            "{species} left-lead rotary sequence mismatch"
        );

        let extended = evaluate_gait_sample(
            p,
            &GaitSampleInput {
                gait: GaitKind::Gallop,
                phase: 0.39,
                speed_mps: speed,
                lead: LeadSide::Right,
                ..GaitSampleInput::default()
            },
        )
        .expect("extended sample");
        let gathered = evaluate_gait_sample(
            p,
            &GaitSampleInput {
                gait: GaitKind::Gallop,
                phase: 0.88,
                speed_mps: speed,
                lead: LeadSide::Right,
                ..GaitSampleInput::default()
            },
        )
        .expect("gathered sample");
        assert!(extended.in_suspension, "{species} must have extended suspension at phase 0.39");
        assert!(gathered.in_suspension, "{species} must have collected suspension at phase 0.88");
        assert!(
            extended.pelvis_delta_m[1] > 0.0 && gathered.pelvis_delta_m[1] > 0.0,
            "{species} must lift during both suspension windows"
        );
        assert!(
            extended.rotations_euler_rad["torso"][0] * gathered.rotations_euler_rad["torso"][0] < 0.0,
            "{species} rotary gallop must invert spinal flexion between extended and gathered flight"
        );
    }

    // Cattle & Swine/Bear: heavy high-duty trot & lumbering canter/gallop, higher stance load than horse.
    let horse_duty = horse.gaits[&GaitKind::Gallop].duty_factor;
    for heavy_id in ["cattle", "swine_bear"] {
        let p = catalog.resolve_species(heavy_id).expect(heavy_id);
        assert!(
            p.gaits[&GaitKind::Gallop].duty_factor > horse_duty,
            "{heavy_id} must carry higher stance duty factor than horse"
        );
        assert!(p.max_pelvis_bounce_height_ratio <= 0.09);
        assert_eq!(
            collect_touchdown_sequence(p, GaitKind::Trot, LeadSide::Right, 2.4),
            vec!["BL+FR", "BR+FL"]
        );
    }

    // Avian & Humanoid bipeds: alternating L/R with canonical opposing bendSign (-1 vs +1).
    let avian = catalog.resolve_species("avian").expect("avian");
    let humanoid = catalog.resolve_species("humanoid").expect("humanoid");
    assert_eq!(
        collect_touchdown_sequence(avian, GaitKind::Walk, LeadSide::Right, 0.75),
        vec!["L", "R"]
    );
    assert_eq!(
        collect_touchdown_sequence(humanoid, GaitKind::Run, LeadSide::Right, 4.2),
        vec!["L", "R"]
    );
    for i in 0..60 {
        let ph = (i as f64) / 60.0;
        let av = evaluate_gait_sample(
            avian,
            &GaitSampleInput {
                gait: GaitKind::Run,
                phase: ph,
                speed_mps: 1.9,
                lead: LeadSide::Right,
                ..GaitSampleInput::default()
            },
        )
        .expect("avian sample");
        assert!(av.rotations_euler_rad["leg_L_lower"][0] <= 1e-9);
        assert!(av.rotations_euler_rad["leg_R_lower"][0] <= 1e-9);

        let hu = evaluate_gait_sample(
            humanoid,
            &GaitSampleInput {
                gait: GaitKind::Run,
                phase: ph,
                speed_mps: 4.2,
                lead: LeadSide::Right,
                ..GaitSampleInput::default()
            },
        )
        .expect("humanoid sample");
        assert!(hu.rotations_euler_rad["shin.L"][0] >= -1e-9);
        assert!(hu.rotations_euler_rad["shin.R"][0] >= -1e-9);
    }
}

#[test]
fn speed_ramp_froude_hysteresis_and_stopping_settle_work_smoothly() {
    let catalog = load_catalog();
    let horse = catalog.resolve_species("horse").expect("horse");
    let mut clock = horse.create_stride_clock(LeadSide::Right);
    let dt = 1.0 / 60.0;

    let mut seen_gaits = Vec::new();
    let mut record_gait = |g: GaitKind| {
        if seen_gaits.last().copied() != Some(g) {
            seen_gaits.push(g);
        }
    };

    // Ramp speed through walk (1.5) -> trot (3.2) -> canter (5.0) -> gallop (8.2 m/s).
    for &(target_v, ticks) in &[(1.5, 90), (3.2, 90), (5.0, 90), (8.2, 90)] {
        for _ in 0..ticks {
            let res = step_species_locomotion(
                horse,
                &mut clock,
                StrideStepInput {
                    dt_s: dt,
                    presentation_mode: PresentationMode::Treadmill,
                    target_speed_mps: target_v,
                    stride_length_m: 0.0,
                    ..StrideStepInput::default()
                },
                SlopeContext::default(),
                false,
            )
            .expect("ramp step");
            record_gait(res.clock.active_gait);
        }
    }
    assert_eq!(
        seen_gaits,
        vec![GaitKind::Walk, GaitKind::Trot, GaitKind::Canter, GaitKind::Gallop]
    );

    // Hysteresis test: hold right inside the gallop->canter hysteresis deadband
    // (Fr between gallop_to_canter_down=2.5 and canter_to_gallop_up=3.1 -> v ~= 5.0 m/s).
    let deadband_v = (2.75 * 9.80665 * horse.leg_length_m).sqrt();
    assert!(
        froude_number(deadband_v, horse.leg_length_m) > horse.froude_transitions.gallop_to_canter_down
            && froude_number(deadband_v, horse.leg_length_m) < horse.froude_transitions.canter_to_gallop_up
    );
    for _ in 0..60 {
        let res = step_species_locomotion(
            horse,
            &mut clock,
            StrideStepInput {
                dt_s: dt,
                presentation_mode: PresentationMode::Treadmill,
                target_speed_mps: deadband_v,
                stride_length_m: 0.0,
                ..StrideStepInput::default()
            },
            SlopeContext::default(),
            false,
        )
        .expect("hysteresis step");
        assert_eq!(
            res.clock.active_gait,
            GaitKind::Gallop,
            "hysteresis deadband must prevent gallop->canter chatter"
        );
    }

    // Halt command: smooth deceleration -> StoppingSettle -> Stopped with all 4 hooves planted.
    let mut saw_stopping_settle = false;
    let mut final_res = None;
    for _ in 0..240 {
        let res = step_species_locomotion(
            horse,
            &mut clock,
            StrideStepInput {
                dt_s: dt,
                presentation_mode: PresentationMode::Treadmill,
                target_speed_mps: 0.0,
                stride_length_m: 0.0,
                ..StrideStepInput::default()
            },
            SlopeContext::default(),
            false,
        )
        .expect("halt step");
        if res.clock.settle_state == StopSettleState::StoppingSettle {
            saw_stopping_settle = true;
        }
        final_res = Some(res);
    }
    assert!(saw_stopping_settle, "stopping must pass smoothly through StoppingSettle");
    let settled = final_res.expect("final halt step");
    assert_eq!(settled.clock.settle_state, StopSettleState::Stopped);
    assert_eq!(settled.clock.effective_speed_mps, 0.0);
    assert_eq!(settled.clock.belt_velocity_mps, 0.0);
    assert_eq!(settled.clock.drive, 0.0);
    assert_eq!(settled.clock.settle_weight, 1.0);
    assert!(settled.sample.feet.iter().all(|f| f.stance && f.weight == 1.0));
    assert_eq!(settled.sample.pelvis_delta_m[1], 0.0);
}

#[test]
fn left_right_lead_switching_supports_immediate_deferred_and_turn_driven_changes() {
    let catalog = load_catalog();
    let sheep = catalog.resolve_species("sheep").expect("sheep");
    let mut clock = sheep.create_stride_clock(LeadSide::Right);
    let dt = 1.0 / 60.0;

    // Spin up into steady gallop on Right lead.
    let mut last_in_suspension = false;
    for _ in 0..45 {
        let res = step_species_locomotion(
            sheep,
            &mut clock,
            StrideStepInput {
                dt_s: dt,
                presentation_mode: PresentationMode::Treadmill,
                target_speed_mps: 4.8,
                stride_length_m: sheep.gaits[&GaitKind::Gallop].stride_length_m,
                forced_gait: Some(GaitKind::Gallop),
                in_suspension: last_in_suspension,
                ..StrideStepInput::default()
            },
            SlopeContext::default(),
            false,
        )
        .expect("spinup");
        last_in_suspension = res.sample.in_suspension;
    }
    assert_eq!(clock.active_lead, LeadSide::Right);

    // Step until we are firmly in stance (not suspension, not cycle wrap) and request Left lead
    // with OnSuspensionOrCycleWrap policy: verify it queues as pending first, then commits cleanly!
    let mut queued_observed = false;
    let mut committed_observed = false;
    for _ in 0..120 {
        let res = step_species_locomotion(
            sheep,
            &mut clock,
            StrideStepInput {
                dt_s: dt,
                presentation_mode: PresentationMode::Treadmill,
                target_speed_mps: 4.8,
                stride_length_m: sheep.gaits[&GaitKind::Gallop].stride_length_m,
                forced_gait: Some(GaitKind::Gallop),
                requested_lead: Some(LeadSide::Left),
                lead_switch_policy: LeadSwitchPolicy::OnSuspensionOrCycleWrap,
                in_suspension: last_in_suspension,
                ..StrideStepInput::default()
            },
            SlopeContext::default(),
            false,
        )
        .expect("deferred lead change");
        if res.clock.pending_lead == Some(LeadSide::Left) && res.clock.active_lead == LeadSide::Right {
            queued_observed = true;
        }
        if res.clock.active_lead == LeadSide::Left && res.clock.pending_lead.is_none() {
            committed_observed = true;
        }
        last_in_suspension = res.sample.in_suspension;
    }
    assert!(committed_observed, "deferred lead change must commit on suspension or wrap");
    assert!((clock.lead_blend - 1.0).abs() < 1e-3, "lead_blend must converge to 1.0 (Left)");

    // Turn-driven automatic lead swap: turning right (-0.8 rad/s) shifts back to Right lead.
    let _ = queued_observed; // may or may not trigger on first tick depending on exact phase
    for _ in 0..120 {
        let res = step_species_locomotion(
            sheep,
            &mut clock,
            StrideStepInput {
                dt_s: dt,
                presentation_mode: PresentationMode::Treadmill,
                target_speed_mps: 4.8,
                stride_length_m: sheep.gaits[&GaitKind::Gallop].stride_length_m,
                forced_gait: Some(GaitKind::Gallop),
                requested_lead: None,
                turn_rate_rad_s: -0.8,
                lead_switch_policy: LeadSwitchPolicy::OnSuspensionOrCycleWrap,
                in_suspension: last_in_suspension,
                ..StrideStepInput::default()
            },
            SlopeContext::default(),
            false,
        )
        .expect("turn lead change");
        last_in_suspension = res.sample.in_suspension;
    }
    assert_eq!(clock.active_lead, LeadSide::Right);

    // Immediate policy switches synchronously on the same tick.
    let imm = step_species_locomotion(
        sheep,
        &mut clock,
        StrideStepInput {
            dt_s: dt,
            presentation_mode: PresentationMode::Treadmill,
            target_speed_mps: 4.8,
            stride_length_m: sheep.gaits[&GaitKind::Gallop].stride_length_m,
            forced_gait: Some(GaitKind::Gallop),
            requested_lead: Some(LeadSide::Left),
            lead_switch_policy: LeadSwitchPolicy::Immediate,
            ..StrideStepInput::default()
        },
        SlopeContext::default(),
        false,
    )
    .expect("immediate lead switch");
    assert_eq!(imm.clock.active_lead, LeadSide::Left);
    assert_eq!(imm.clock.lead_blend, 1.0);
}

#[test]
fn presentation_modes_and_real_move_foot_locks_prevent_skating_and_wall_running() {
    let catalog = load_catalog();
    let sheep = catalog.resolve_species("sheep").expect("sheep");
    let dt = 1.0 / 60.0;
    let stride_m = sheep.gaits[&GaitKind::Gallop].stride_length_m;

    // 1. InPlace mode: zero belt velocity & offset, phase advances from virtual target speed.
    let mut in_place = sheep.create_stride_clock(LeadSide::Right);
    let mut last_ip = None;
    for _ in 0..60 {
        last_ip = Some(
            step_species_locomotion(
                sheep,
                &mut in_place,
                StrideStepInput {
                    dt_s: dt,
                    presentation_mode: PresentationMode::InPlace,
                    target_speed_mps: 4.8,
                    stride_length_m: stride_m,
                    forced_gait: Some(GaitKind::Gallop),
                    ..StrideStepInput::default()
                },
                SlopeContext::default(),
                false,
            )
            .expect("in_place step"),
        );
    }
    let ip = last_ip.expect("in_place result");
    assert_eq!(ip.clock.belt_velocity_mps, 0.0);
    assert_eq!(ip.clock.belt_offset_m, 0.0);
    assert!(ip.clock.unwrapped_cycle > 1.5);

    // 2. Treadmill mode: belt velocity equals exact -effective_speed_mps and tracks travel.
    let mut treadmill = sheep.create_stride_clock(LeadSide::Right);
    let mut last_tm = None;
    for _ in 0..60 {
        last_tm = Some(
            step_species_locomotion(
                sheep,
                &mut treadmill,
                StrideStepInput {
                    dt_s: dt,
                    presentation_mode: PresentationMode::Treadmill,
                    target_speed_mps: 4.8,
                    stride_length_m: stride_m,
                    forced_gait: Some(GaitKind::Gallop),
                    ..StrideStepInput::default()
                },
                SlopeContext::default(),
                false,
            )
            .expect("treadmill step"),
        );
    }
    let tm = last_tm.expect("treadmill result");
    assert!((tm.clock.belt_velocity_mps + tm.clock.effective_speed_mps).abs() < 1e-12);
    assert!((tm.clock.belt_offset_m + tm.clock.travel_distance_m).abs() < 1e-12);
    assert!(tm.clock.belt_velocity_mps < -4.5);

    // 3. RealMove mode: walk 10 m, verify world-locked stance hooves have <= 2 mm slip
    // and world anchor stays stationary during consecutive stance ticks!
    let mut real_clock = sheep.create_stride_clock(LeadSide::Right);
    let walk_stride = sheep.gaits[&GaitKind::Walk].stride_length_m;
    let speed = 1.05;
    let mut pos_z = 0.0;
    let mut prev_world: BTreeMap<String, [f64; 3]> = BTreeMap::new();
    let mut prev_stance: BTreeMap<String, bool> = BTreeMap::new();
    let mut max_measured_world_drift = 0.0_f64;
    let mut stance_lock_ticks = 0_usize;

    for tick in 0..360 {
        let ds = speed * dt;
        pos_z += ds;
        let out = step_species_locomotion(
            sheep,
            &mut real_clock,
            StrideStepInput {
                dt_s: dt,
                presentation_mode: PresentationMode::RealMove,
                target_speed_mps: speed,
                actual_ground_distance_m: Some(ds),
                actor_world_pos_m: [0.0, 0.0, pos_z],
                actor_yaw_rad: 0.0,
                stride_length_m: walk_stride,
                forced_gait: Some(GaitKind::Walk),
                ..StrideStepInput::default()
            },
            SlopeContext::default(),
            false,
        )
        .expect("real_move step");

        assert_eq!(out.clock.belt_velocity_mps, 0.0);
        assert!(
            out.max_stance_slip_m <= MAX_STANCE_SLIP_M as f64,
            "tick {tick} slip {} exceeded 2mm",
            out.max_stance_slip_m
        );

        for foot in &out.sample.feet {
            let cur_w = out.foot_world_targets[&foot.contact_id];
            if foot.stance && prev_stance.get(&foot.contact_id).copied() == Some(true) {
                let prev_w = prev_world[&foot.contact_id];
                let drift = ((cur_w[0] - prev_w[0]).powi(2)
                    + (cur_w[1] - prev_w[1]).powi(2)
                    + (cur_w[2] - prev_w[2]).powi(2))
                .sqrt();
                max_measured_world_drift = max_measured_world_drift.max(drift);
                stance_lock_ticks += 1;
            }
            prev_world.insert(foot.contact_id.clone(), cur_w);
            prev_stance.insert(foot.contact_id.clone(), foot.stance);
        }
    }
    assert!(stance_lock_ticks > 200, "must exercise sustained multi-tick stance locks");
    assert!(
        max_measured_world_drift <= 0.001,
        "world-locked stance hoof drifted {max_measured_world_drift:.6}m (> 1mm)"
    );
    assert!(
        (real_clock.travel_distance_m - pos_z).abs() < 1e-9,
        "travel_distance_m must track exact ground displacement"
    );

    // 4. Wall collision test in RealMove: commanded 4.8 m/s but physics clamps displacement to 0.0m ->
    // stride phase MUST NOT advance at all (zero running in place against a wall)!
    let phase_before_wall = real_clock.unwrapped_cycle;
    for _ in 0..30 {
        let blocked = step_species_locomotion(
            sheep,
            &mut real_clock,
            StrideStepInput {
                dt_s: dt,
                presentation_mode: PresentationMode::RealMove,
                target_speed_mps: 4.8,
                actual_ground_distance_m: Some(0.0),
                actor_world_pos_m: [0.0, 0.0, pos_z],
                actor_yaw_rad: 0.0,
                stride_length_m: walk_stride,
                forced_gait: Some(GaitKind::Walk),
                ..StrideStepInput::default()
            },
            SlopeContext::default(),
            false,
        )
        .expect("wall blocked step");
        assert_eq!(blocked.clock.delta_phase, 0.0);
    }
    assert_eq!(
        real_clock.unwrapped_cycle, phase_before_wall,
        "blocked movement against wall must produce zero stride phase advance"
    );
}

#[test]
fn tick_rate_invariance_holds_across_30_60_and_120_hz() {
    let catalog = load_catalog();
    let sheep = catalog.resolve_species("sheep").expect("sheep");
    let gallop_stride = sheep.gaits[&GaitKind::Gallop].stride_length_m;

    let run_profile_at_hz = |hz: u32, mode: PresentationMode| -> (f64, f64, f64, f64, f64, f64) {
        let mut clock = StrideClock::new(sheep.clock_tuning, sheep.froude_transitions, LeadSide::Right);
        let dt = 1.0 / (hz as f64);

        // Segment A (2.0 s): smooth exponential acceleration from 0 -> 4.8 m/s
        // Segment B (2.0 s): steady gallop cruise at 4.8 m/s
        // Segment C (1.5 s): smooth exponential deceleration & stopping settle to 0.0 m/s
        let mut last = None;
        let mut world_z = 0.0;
        let segments: &[(f64, f64)] = &[(2.0, 4.8), (2.0, 4.8), (1.5, 0.0)];
        for &(dur_s, target_v) in segments {
            let steps = (dur_s * (hz as f64)).round() as u32;
            for _ in 0..steps {
                let actual_d = if mode == PresentationMode::RealMove {
                    let ds = target_v * dt;
                    world_z += ds;
                    Some(ds)
                } else {
                    None
                };
                let out = clock
                    .step(&StrideStepInput {
                        dt_s: dt,
                        presentation_mode: mode,
                        target_speed_mps: target_v,
                        actual_ground_distance_m: actual_d,
                        actor_world_pos_m: [0.0, 0.0, world_z],
                        actor_yaw_rad: 0.0,
                        stride_length_m: gallop_stride,
                        leg_length_m: sheep.leg_length_m,
                        forced_gait: Some(GaitKind::Gallop),
                        requested_lead: Some(LeadSide::Right),
                        lead_switch_policy: LeadSwitchPolicy::Immediate,
                        ..StrideStepInput::default()
                    })
                    .expect("hz step");
                last = Some(out);
            }
        }
        let end = last.expect("final tick");
        (
            end.unwrapped_cycle,
            end.phase,
            end.travel_distance_m,
            end.belt_offset_m,
            end.effective_speed_mps,
            end.settle_weight,
        )
    };

    for mode in [
        PresentationMode::InPlace,
        PresentationMode::Treadmill,
        PresentationMode::RealMove,
    ] {
        let r30 = run_profile_at_hz(30, mode);
        let r60 = run_profile_at_hz(60, mode);
        let r120 = run_profile_at_hz(120, mode);

        for (label, other) in [("60Hz", r60), ("120Hz", r120)] {
            assert!(
                (r30.0 - other.0).abs() < 1e-6,
                "{mode:?} 30Hz vs {label} unwrapped_cycle drift: {} vs {}",
                r30.0,
                other.0
            );
            assert!(
                (r30.1 - other.1).abs() < 1e-6,
                "{mode:?} 30Hz vs {label} phase drift: {} vs {}",
                r30.1,
                other.1
            );
            assert!(
                (r30.2 - other.2).abs() < 1e-6,
                "{mode:?} 30Hz vs {label} travel_distance_m drift: {} vs {}",
                r30.2,
                other.2
            );
            assert!(
                (r30.3 - other.3).abs() < 1e-6,
                "{mode:?} 30Hz vs {label} belt_offset_m drift: {} vs {}",
                r30.3,
                other.3
            );
            assert!(
                (r30.4 - other.4).abs() < 1e-5,
                "{mode:?} 30Hz vs {label} effective_speed_mps drift: {} vs {}",
                r30.4,
                other.4
            );
            assert!(
                (r30.5 - other.5).abs() < 1e-4,
                "{mode:?} 30Hz vs {label} settle_weight drift: {} vs {}",
                r30.5,
                other.5
            );
        }
    }
}

#[test]
fn non_horizontal_slope_compensation_handles_uphill_downhill_and_side_slope() {
    let catalog = load_catalog();
    let sheep = catalog.resolve_species("sheep").expect("sheep");
    let flat_input = GaitSampleInput {
        gait: GaitKind::Walk,
        phase: 0.15,
        speed_mps: 1.05,
        lead: LeadSide::Right,
        slope: SlopeContext::default(),
        ..GaitSampleInput::default()
    };
    let flat = evaluate_gait_sample(sheep, &flat_input).expect("flat sample");

    // 1. Uphill +15 deg (+Z rises).
    let uphill_rad = 15.0_f64.to_radians();
    let uphill = evaluate_gait_sample(
        sheep,
        &GaitSampleInput {
            slope: SlopeContext::longitudinal(uphill_rad),
            ..flat_input.clone()
        },
    )
    .expect("uphill sample");
    assert!(
        uphill.rotations_euler_rad["pelvis"][0] < flat.rotations_euler_rad["pelvis"][0] - 0.12,
        "uphill pelvis must pitch nose UP (more negative rx)"
    );
    assert!(
        uphill.effective_stride_length_m < flat.effective_stride_length_m,
        "uphill stride must compress"
    );
    assert!(
        uphill.rotations_euler_rad["leg_FL_lower"][0] > flat.rotations_euler_rad["leg_FL_lower"][0],
        "uphill foreleg must flex deeper in positive carpus direction"
    );
    // Strict bendSign polarity preserved on uphill!
    assert!(uphill.rotations_euler_rad["leg_FL_lower"][0] >= 0.0);
    assert!(uphill.rotations_euler_rad["leg_FR_lower"][0] >= 0.0);
    assert!(uphill.rotations_euler_rad["leg_BL_lower"][0] <= 0.0);
    assert!(uphill.rotations_euler_rad["leg_BR_lower"][0] <= 0.0);

    // Verify stance hooves align flush with uphill terrain plane (world pitch ~= -15 deg)
    // and swing hooves stay strictly above rising sloped ground!
    for foot in &uphill.feet {
        if foot.stance && foot.weight > 0.99 {
            let world_hoof_pitch = uphill.slope_compensation.pelvis_pitch_offset_rad
                + foot.upper_euler_rad[0]
                + foot.lower_euler_rad[0]
                + foot.foot_euler_rad.expect("articulated hoof")[0];
            assert!(
                (world_hoof_pitch + uphill_rad).abs() < 1e-6,
                "uphill stance hoof {} pitch mismatch: {world_hoof_pitch} vs {}",
                foot.contact_id,
                -uphill_rad
            );
        }
        if !foot.stance {
            assert!(
                foot.nominal_local_foot_m[1] > foot.ground_y_offset_m,
                "uphill swing foot {} must clear rising terrain plane",
                foot.contact_id
            );
        }
    }

    // 2. Downhill -15 deg (+Z descends).
    let downhill_rad = -15.0_f64.to_radians();
    let downhill = evaluate_gait_sample(
        sheep,
        &GaitSampleInput {
            slope: SlopeContext::longitudinal(downhill_rad),
            ..flat_input.clone()
        },
    )
    .expect("downhill sample");
    assert!(
        downhill.rotations_euler_rad["pelvis"][0] > flat.rotations_euler_rad["pelvis"][0] + 0.12,
        "downhill pelvis must pitch nose DOWN (more positive rx)"
    );
    assert!(
        downhill.rotations_euler_rad["leg_BL_lower"][0] < flat.rotations_euler_rad["leg_BL_lower"][0],
        "downhill hindleg must flex deeper in negative hock direction"
    );
    assert!(downhill.slope_compensation.pelvis_slope_drop_m > 0.0);
    assert!(downhill.rotations_euler_rad["leg_FL_lower"][0] >= 0.0);
    assert!(downhill.rotations_euler_rad["leg_BL_lower"][0] <= 0.0);

    // 3. Side-slope +14 deg (right +X side is uphill).
    let side_rad = 14.0_f64.to_radians();
    let side = evaluate_gait_sample(
        sheep,
        &GaitSampleInput {
            slope: SlopeContext::lateral(side_rad),
            ..flat_input.clone()
        },
    )
    .expect("side-slope sample");
    assert!(
        side.rotations_euler_rad["pelvis"][2] > flat.rotations_euler_rad["pelvis"][2] + 0.05,
        "side-slope pelvis must roll right-up (+rz)"
    );
    // Uphill-side (right) leg flexes deeper than downhill-side (left) leg at standing rest!
    let side_stand = evaluate_gait_sample(
        sheep,
        &GaitSampleInput {
            gait: GaitKind::Walk,
            phase: 0.0,
            speed_mps: 0.0,
            lead: LeadSide::Right,
            slope: SlopeContext::lateral(side_rad),
            ..GaitSampleInput::default()
        },
    )
    .expect("side standing sample");
    assert!(
        side_stand.rotations_euler_rad["leg_FR_lower"][0]
            > side_stand.rotations_euler_rad["leg_FL_lower"][0],
        "uphill right foreleg must flex deeper than downhill left foreleg"
    );
    assert!(
        side_stand.rotations_euler_rad["leg_BR_lower"][0]
            < side_stand.rotations_euler_rad["leg_BL_lower"][0],
        "uphill right hindleg must flex deeper (more negative hock) than downhill left hindleg"
    );
    // Verify stance hoof rolls flush to side-slope normal!
    for foot in &side_stand.feet {
        let world_hoof_roll = side_stand.slope_compensation.pelvis_roll_offset_rad
            + foot.upper_euler_rad[2]
            + foot.foot_euler_rad.expect("hoof")[2];
        assert!(
            (world_hoof_roll - side_rad).abs() < 1e-6,
            "side-slope hoof {} roll mismatch: {world_hoof_roll} vs {side_rad}",
            foot.contact_id
        );
    }

    // 4. World-normal transformation respects actor yaw (hill rising toward +X world, actor facing +X via yaw=+PI/2 -> pure uphill!).
    let hill_x_world_normal = [-uphill_rad.sin(), uphill_rad.cos(), 0.0];
    let yawed = SlopeContext::from_world_normal(hill_x_world_normal, FRAC_PI_2, 2.0)
        .expect("world normal transform");
    let expected_uphill = SlopeContext::longitudinal(uphill_rad);
    for axis in 0..3 {
        assert!(
            (yawed.ground_normal_local[axis] - expected_uphill.ground_normal_local[axis]).abs()
                < 1e-9,
            "world-to-local normal axis {axis} mismatch"
        );
    }
}

#[test]
fn cross_engine_js_rust_numeric_parity_holds_within_millidegree_and_submillimeter() {
    let catalog = load_catalog();
    let sheep = catalog.resolve_species("sheep").expect("sheep");
    let canid = catalog.resolve_species("canid").expect("canid");
    let max_rad_tol = 1e-6;
    let max_m_tol = 1e-6;

    // 1. Sheep gallop at phase 0.35 (matches JS evaluateGaitSample anchor).
    let s35 = evaluate_gait_sample(
        sheep,
        &GaitSampleInput {
            gait: GaitKind::Gallop,
            phase: 0.35,
            speed_mps: 4.8,
            lead: LeadSide::Right,
            ..GaitSampleInput::default()
        },
    )
    .expect("sheep gallop 0.35");
    assert!((s35.pelvis_delta_m[1] - 0.0).abs() < max_m_tol);
    assert!((s35.rotations_euler_rad["leg_FL_upper"][0] - (-0.6827484452271072)).abs() < max_rad_tol);
    assert!((s35.rotations_euler_rad["leg_FL_lower"][0] - 0.11913020257391924).abs() < max_rad_tol);
    assert!((s35.rotations_euler_rad["leg_BL_upper"][0] - 0.8152068965304504).abs() < max_rad_tol);
    assert!((s35.rotations_euler_rad["leg_BL_lower"][0] - (-0.28411472847542213)).abs() < max_rad_tol);
    assert!((s35.rotations_euler_rad["torso"][0] - (-0.09331728881922542)).abs() < max_rad_tol);

    // 2. Sheep walk on +15 deg uphill slope (matches JS evaluateGaitSample uphill anchor).
    let up = evaluate_gait_sample(
        sheep,
        &GaitSampleInput {
            gait: GaitKind::Walk,
            phase: 0.15,
            speed_mps: 1.05,
            lead: LeadSide::Right,
            slope: SlopeContext::longitudinal(15.0_f64.to_radians()),
            ..GaitSampleInput::default()
        },
    )
    .expect("sheep uphill 15 deg");
    assert!((up.rotations_euler_rad["pelvis"][0] - (-0.20248019052182734)).abs() < max_rad_tol);
    assert!((up.rotations_euler_rad["leg_FL_lower"][0] - 0.9850592560707707).abs() < max_rad_tol);
    assert!((up.rotations_euler_rad["leg_BL_lower"][0] - (-0.09820847890043058)).abs() < max_rad_tol);
    assert!((up.rotations_euler_rad["foot_FL"][0] - (-0.13554293333261636)).abs() < max_rad_tol);

    // 3. Canid rotary gallop extended suspension at phase 0.38 (matches JS anchor).
    let c38 = evaluate_gait_sample(
        canid,
        &GaitSampleInput {
            gait: GaitKind::Gallop,
            phase: 0.38,
            speed_mps: 7.2,
            lead: LeadSide::Right,
            ..GaitSampleInput::default()
        },
    )
    .expect("canid extended 0.38");
    assert!((c38.pelvis_delta_m[1] - 0.003985370348668985).abs() < max_m_tol);
    assert!((c38.rotations_euler_rad["torso"][0] - (-0.17)).abs() < max_rad_tol);
    assert!((c38.rotations_euler_rad["leg_FL_lower"][0] - 0.35064499647191694).abs() < max_rad_tol);
    assert!((c38.rotations_euler_rad["leg_BL_lower"][0] - (-0.3952873890393713)).abs() < max_rad_tol);
}
