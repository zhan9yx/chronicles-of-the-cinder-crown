//! Integration tests for WP-AC09: Avian Z-fold sitting/resting + species-authentic rest postures,
//! independent collapse/terminal death states, and negative support-missing rejections.

use std::collections::BTreeSet;

use seed_core::motion_v2::avian::{
    AvianCycleSchedule, AvianRestMode, AvianStage, AvianTuckRequest, BeakTuckSide,
    MAX_AVIAN_VISIBLE_TIBIA_RATIO, sample_avian_rest_cycle_at_ms, solve_avian_tuck,
    verify_avian_leg_fk,
};
use seed_core::motion_v2::posture::{
    CollapseDynamicsInput, PostureProfileCatalog, SpeciesProfileCatalog, evaluate_rest_posture,
    resolve_rest_profile,
};
use seed_core::motion_v2::{
    CapabilityRejectReason, EquipmentView, MAX_CONTACT_RESIDUAL_M, MAX_REPEATED_EVAL_DRIFT_M,
    MotionContractBundle, MotionRequestV2, MotionV2Error, RestIntent, RigBindingSummary,
    RigTopologyId, SupportAnchorTarget, SupportContext, SurfaceSupportKind,
};

const TOPOLOGIES_JSON: &str =
    include_str!("../../../data/motion_library/v2/rig_topologies.json");
const ALIASES_JSON: &str =
    include_str!("../../../data/motion_library/v2/joint_aliases.json");
const LAYERS_JSON: &str =
    include_str!("../../../data/motion_library/v2/layer_masks.json");
const ACTIVITIES_JSON: &str =
    include_str!("../../../data/motion_library/v2/activity_mapping.json");
const SPECIES_JSON: &str =
    include_str!("../../../data/motion_library/v2/species_profiles.json");
const POSTURES_JSON: &str =
    include_str!("../../../data/motion_library/v2/posture_profiles.json");

struct TestCatalogs {
    contract: MotionContractBundle,
    postures: PostureProfileCatalog,
    species: SpeciesProfileCatalog,
}

fn load_catalogs() -> TestCatalogs {
    let contract = MotionContractBundle::from_json_strs(
        TOPOLOGIES_JSON,
        ALIASES_JSON,
        LAYERS_JSON,
        ACTIVITIES_JSON,
    )
    .expect("canonical motion_v2 contract bundle must validate");
    let postures = PostureProfileCatalog::from_json_str(POSTURES_JSON, &contract)
        .expect("posture_profiles.json must validate against contract bundle");
    let species = SpeciesProfileCatalog::from_json_str(SPECIES_JSON, &contract, &postures)
        .expect("species_profiles.json must validate against contract and posture catalogs");
    TestCatalogs {
        contract,
        postures,
        species,
    }
}

fn rig_for_topology(contract: &MotionContractBundle, topology: RigTopologyId) -> RigBindingSummary {
    let spec = contract
        .topologies
        .get(topology)
        .expect("canonical topology must exist");
    RigBindingSummary {
        rig_id: format!("rig_{}", topology.as_str()),
        topology,
        bound_bones: spec.required_bones.iter().cloned().collect(),
        bound_anchors: spec.support_anchors.iter().cloned().collect(),
        capabilities: spec.capabilities.iter().cloned().collect(),
    }
}

fn base_request(
    profile_id: &str,
    topology: RigTopologyId,
    activity: &str,
    sim_ms: u64,
    environment: SupportContext,
) -> MotionRequestV2 {
    MotionRequestV2 {
        actor_id: format!("actor_{profile_id}"),
        rig_id: format!("rig_{}", topology.as_str()),
        profile_id: profile_id.to_string(),
        topology,
        activity: activity.to_string(),
        sim_ms,
        travel_mm: 0,
        speed_mm_s: 0,
        equipment: EquipmentView::default(),
        environment,
        action: None,
        variant_seed: 42,
    }
}

#[test]
fn species_and_posture_catalogs_validate_cleanly_across_all_topologies() {
    let cats = load_catalogs();
    assert!(cats.species.species.len() >= 24);
    assert!(cats.postures.profiles.len() >= 15);

    // Every one of the 11 canonical topologies must have at least one species profile.
    for topo in RigTopologyId::ALL {
        assert!(
            cats.species.species.iter().any(|sp| sp.topology == topo),
            "missing species profile for topology {topo:?}"
        );
    }

    // Verify all 9 required benchmark species plus extended avian/equine/ruminant/canid/swine resolve cleanly.
    for id in [
        "chicken",
        "c4_wildlife_chicken",
        "c5_fau_pond_white_goose",
        "c10_amb_riverbend_white_goose",
        "c8_rnch_white_plume_grey_goose",
        "duck",
        "c4_wildlife_duck",
        "mallard",
        "c2_fauna_reed_mallard_duck",
        "crow",
        "sparrow",
        "eagle",
        "owl",
        "horse",
        "cfam_horse_saddle_domestic",
        "donkey",
        "mule",
        "sheep",
        "c4_wildlife_sheep",
        "deer",
        "cattle",
        "goat",
        "camel",
        "cat",
        "cfam_cat_mouser_domestic",
        "dog",
        "cfam_hound_domestic_companion",
        "wolf",
        "fox",
        "pig",
        "bear",
        "humanoid_standard",
    ] {
        assert!(
            cats.species.resolve(id).is_some(),
            "species or asset id '{id}' must resolve in species_profiles.json"
        );
    }
}

#[test]
fn all_ten_avian_species_and_three_goose_benchmarks_pass_120hz_z_fold_without_forward_kick() {
    let cats = load_catalogs();
    let schedule = AvianCycleSchedule::default();
    let total_ms = schedule.total_ms();
    let avian_rig = rig_for_topology(&cats.contract, RigTopologyId::Avian);

    let bird_benchmarks = [
        "c4_wildlife_chicken",
        "c5_fau_pond_white_goose",
        "c10_amb_riverbend_white_goose",
        "c8_rnch_white_plume_grey_goose",
        "c4_wildlife_duck",
        "c2_fauna_reed_mallard_duck",
        "crow",
        "sparrow",
        "eagle",
        "owl",
    ];

    for asset_id in bird_benchmarks {
        let species = cats
            .species
            .resolve(asset_id)
            .unwrap_or_else(|| panic!("missing avian species '{asset_id}'"));
        let geom = species
            .to_avian_rig_geometry()
            .unwrap_or_else(|e| panic!("failed to build AvianRigGeometry for '{asset_id}': {e}"));

        // Verify resolve_rest_profile routes generic "sleep" and "rest" to avian_tucked_rest on land.
        for (raw_act, intent) in [("rest", RestIntent::Rest), ("sleep", RestIntent::Sleep)] {
            let req = base_request(
                asset_id,
                RigTopologyId::Avian,
                raw_act,
                1800,
                SupportContext::default(),
            );
            let resolved = resolve_rest_profile(
                &cats.contract,
                &cats.species,
                &cats.postures,
                &avian_rig,
                &req,
                intent,
            )
            .unwrap_or_else(|e| panic!("resolve failed for {asset_id} {raw_act}: {e}"));
            assert_eq!(resolved.profile.id, "avian_tucked_rest");
            assert!(resolved.is_voluntary_rest);
            assert!(!resolved.is_terminal);

            let eval = evaluate_rest_posture(&resolved, &req, None)
                .unwrap_or_else(|e| panic!("evaluate failed for {asset_id}: {e}"));
            assert!(eval.frame.validate().is_ok());
            assert!(eval.frame.diagnostics.fk_revalidated);
            assert!(!eval.frame.diagnostics.inversion_detected);
            assert!(
                eval.frame.diagnostics.max_contact_residual_m <= MAX_CONTACT_RESIDUAL_M,
                "{asset_id} contact residual {} exceeds 1mm",
                eval.frame.diagnostics.max_contact_residual_m
            );
            let avian = eval
                .avian_solution
                .as_ref()
                .expect("avian evaluation must emit AvianTuckSolution");
            assert_eq!(avian.feet_ahead_of_chest, 0, "{asset_id} kicked feet ahead of chest");
            assert!(
                avian.max_visible_tibia_ratio <= MAX_AVIAN_VISIBLE_TIBIA_RATIO,
                "{asset_id} visible_tibia_ratio {} > 0.15",
                avian.max_visible_tibia_ratio
            );
            assert!(
                avian.leg_l_fk.upper_rx_rad > 0.30 && avian.leg_r_fk.upper_rx_rad > 0.30,
                "{asset_id} thighs must retract cleanly backward (rx > 0), got L={} R={}",
                avian.leg_l_fk.upper_rx_rad,
                avian.leg_r_fk.upper_rx_rad
            );
            assert!(
                avian.leg_l_fk.lower_rx_rad < -1.0 && avian.leg_r_fk.lower_rx_rad < -1.0,
                "{asset_id} intertarsal Z-fold must close negative (rx < 0), got L={} R={}",
                avian.leg_l_fk.lower_rx_rad,
                avian.leg_r_fk.lower_rx_rad
            );
            assert!(
                avian.leg_l_fk.foot_world_pitch_rad.abs() <= 0.02
                    && avian.leg_r_fk.foot_world_pitch_rad.abs() <= 0.02,
                "{asset_id} webbed/clawed feet must stay counter-rotated level beneath breast feathers"
            );
        }

        // Sample full 4-stage lifecycle at 120 Hz (~8.33 ms/step): stand -> settle -> tucked_rest -> deep_sleep -> stand_up.
        let sample_count = ((total_ms as f32) * 0.12).ceil() as u64;
        let mut saw_stand = false;
        let mut saw_settle = false;
        let mut saw_tucked = false;
        let mut saw_deep_sleep = false;
        let mut saw_stand_up = false;

        for step in 0..=sample_count {
            let elapsed_ms = (step * total_ms) / sample_count.max(1);
            let sol = sample_avian_rest_cycle_at_ms(
                &geom,
                AvianRestMode::GroundBroodTuck,
                elapsed_ms,
                &schedule,
                0.0,
                None,
                None,
                BeakTuckSide::Right,
            )
            .unwrap_or_else(|e| panic!("120Hz cycle failed for {asset_id} at {elapsed_ms}ms: {e}"));

            match sol.stage {
                AvianStage::Stand => saw_stand = true,
                AvianStage::Settle => saw_settle = true,
                AvianStage::TuckedRest => saw_tucked = true,
                AvianStage::DeepSleep => saw_deep_sleep = true,
                AvianStage::StandUp => saw_stand_up = true,
            }

            assert_eq!(
                sol.feet_ahead_of_chest, 0,
                "{asset_id} had feet ahead of chest at {elapsed_ms}ms ({:?})",
                sol.stage
            );
            assert!(
                !sol.inversion_detected,
                "{asset_id} inverted intertarsal joint at {elapsed_ms}ms"
            );
            assert!(
                sol.max_ground_penetration_m <= 1e-4,
                "{asset_id} penetrated ground by {}m at {elapsed_ms}ms",
                sol.max_ground_penetration_m
            );
            assert!(
                sol.max_contact_residual_m <= MAX_CONTACT_RESIDUAL_M,
                "{asset_id} contact residual {}m > 1mm at {elapsed_ms}ms",
                sol.max_contact_residual_m
            );
            assert!(
                sol.leg_l_fk.foot_world_pitch_rad.abs() <= 0.02
                    && sol.leg_r_fk.foot_world_pitch_rad.abs() <= 0.02,
                "{asset_id} foot not level at {elapsed_ms}ms"
            );
            // Bilateral symmetry across all frames of ground brooding rest.
            assert!(
                (sol.leg_l_fk.upper_rx_rad - sol.leg_r_fk.upper_rx_rad).abs() <= 1e-5
                    && (sol.leg_l_fk.lower_rx_rad - sol.leg_r_fk.lower_rx_rad).abs() <= 1e-5,
                "{asset_id} violated bilateral symmetry at {elapsed_ms}ms"
            );

            if matches!(sol.stage, AvianStage::TuckedRest | AvianStage::DeepSleep) {
                assert!(sol.leg_l_fk.upper_rx_rad > 0.30);
                assert!(sol.leg_l_fk.lower_rx_rad < -1.0);
                assert!(
                    sol.max_visible_tibia_ratio <= MAX_AVIAN_VISIBLE_TIBIA_RATIO,
                    "{asset_id} exposed tibia ratio {} > 0.15 during {:?}",
                    sol.max_visible_tibia_ratio,
                    sol.stage
                );
                assert!(sol.belly_support_residual_m <= MAX_CONTACT_RESIDUAL_M);
            }

            if sol.stage == AvianStage::DeepSleep && sol.neck_sleep_weight_01 > 0.9 {
                // Verify beak-to-shoulder yaw tuck is nonzero on neck + head while respecting ROM.
                let total_yaw: f32 = sol
                    .neck_bone_eulers
                    .iter()
                    .map(|(_, e)| e[1].abs())
                    .sum();
                assert!(
                    total_yaw > 0.70,
                    "{asset_id} deep sleep must tuck neck/beak toward shoulder/wing, total_yaw={total_yaw}"
                );
            }
        }

        assert!(
            saw_stand && saw_settle && saw_tucked && saw_deep_sleep && saw_stand_up,
            "{asset_id} missed one of the 4 rest lifecycle stages"
        );
    }
}

#[test]
fn legacy_forward_kicking_goose_bug_is_caught_by_fk_verifier_while_z_fold_passes() {
    let cats = load_catalogs();
    let goose = cats
        .species
        .resolve("c10_amb_riverbend_white_goose")
        .expect("riverbend white goose must exist");
    let geom = goose
        .to_avian_rig_geometry()
        .expect("riverbend goose geometry must validate");

    // Reproduce exact legacy bug angles from Turn24ShowcaseExtensions.js:4130-4144:
    // legLUx = -0.38, legLLx = -0.52, foot_L = 0.0 (kicks legs forward & pitches webbed feet skyward).
    let legacy_dy = -0.11 * goose.body_metrics.standing_height_m;
    let buggy_fk = verify_avian_leg_fk(
        &geom,
        &geom.leg_l,
        0.0,
        legacy_dy,
        0.0,
        -0.38,
        -0.52,
        0.0,
        0.0,
        true,
        true,
    );
    assert!(
        buggy_fk.thigh_kicked_forward,
        "FK verifier must catch negative leg_upper forward kick"
    );
    assert!(
        buggy_fk.foot_world_pitch_rad.abs() > 0.85,
        "legacy zero-counter-rotation pitched webbed foot skyward ({} rad)",
        buggy_fk.foot_world_pitch_rad
    );
    assert!(
        buggy_fk.sole_residual_m > 0.02,
        "legacy pose detached sole from ground ({} m)",
        buggy_fk.sole_residual_m
    );

    // Compare against authoritative WP-AC09 Z-fold solver: zero forward kick, flat level foot, <= 1 mm residual.
    let fixed = solve_avian_tuck(
        &geom,
        &AvianTuckRequest {
            mode: AvianRestMode::GroundBroodTuck,
            stage: AvianStage::DeepSleep,
            stage_progress_01: 1.0,
            ground_y_m: 0.0,
            ..AvianTuckRequest::default()
        },
    )
    .expect("Z-fold solve must succeed on riverbend white goose");
    assert!(!fixed.leg_l_fk.thigh_kicked_forward);
    assert!(!fixed.leg_r_fk.thigh_kicked_forward);
    assert_eq!(fixed.feet_ahead_of_chest, 0);
    assert!(fixed.leg_l_fk.upper_rx_rad > 0.40);
    assert!(fixed.leg_l_fk.lower_rx_rad < -1.40);
    assert!(fixed.leg_l_fk.foot_world_pitch_rad.abs() <= 0.01);
    assert!(fixed.max_contact_residual_m <= MAX_CONTACT_RESIDUAL_M);
    assert!(fixed.max_visible_tibia_ratio <= MAX_AVIAN_VISIBLE_TIBIA_RATIO);
}

#[test]
fn avian_perch_sleep_and_water_float_rest_succeed_only_with_valid_support() {
    let cats = load_catalogs();
    let avian_rig = rig_for_topology(&cats.contract, RigTopologyId::Avian);

    // 1. Owl (raptor, canPerch = true) on perch with perch anchor succeeds.
    let perch_env = SupportContext {
        surface: SurfaceSupportKind::Perch,
        ground_y_m: 0.0,
        available_anchors: vec!["perch".to_string()],
        anchor_targets: vec![SupportAnchorTarget {
            anchor_id: "perch".to_string(),
            position_m: [0.0, 1.45, 0.0],
            normal: [0.0, 1.0, 0.0],
            tolerance_m: 0.001,
        }],
        alerted: false,
        ..SupportContext::default()
    };
    let owl_req = base_request(
        "c10_amb_tundra_snowy_owl",
        RigTopologyId::Avian,
        "avian_perch_sleep",
        2400,
        perch_env.clone(),
    );
    let owl_resolved = resolve_rest_profile(
        &cats.contract,
        &cats.species,
        &cats.postures,
        &avian_rig,
        &owl_req,
        RestIntent::Sleep,
    )
    .expect("owl on valid perch must resolve to avian_perch_sleep");
    assert_eq!(owl_resolved.profile.id, "avian_perch_sleep");
    let owl_eval = evaluate_rest_posture(&owl_resolved, &owl_req, None)
        .expect("owl perch evaluation must succeed");
    let owl_sol = owl_eval.avian_solution.as_ref().expect("avian solution");
    assert_eq!(owl_sol.feet_ahead_of_chest, 0);
    assert!(owl_sol.max_contact_residual_m <= MAX_CONTACT_RESIDUAL_M);
    assert!(owl_sol.leg_l_fk.upper_rx_rad > 0.0 && owl_sol.leg_l_fk.lower_rx_rad < 0.0);
    assert!(owl_sol.leg_r_fk.upper_rx_rad > 0.0 && owl_sol.leg_r_fk.lower_rx_rad < 0.0);

    // 2. Mallard duck (waterfowl, canFloatOnWater = true) on deep water succeeds.
    let water_env = SupportContext {
        surface: SurfaceSupportKind::Water,
        ground_y_m: 0.0,
        water_depth_m: 0.45,
        available_anchors: vec!["belly_keel".to_string()],
        alerted: false,
        ..SupportContext::default()
    };
    let duck_req = base_request(
        "c2_fauna_reed_mallard_duck",
        RigTopologyId::Avian,
        "sleep",
        2200,
        water_env,
    );
    let duck_resolved = resolve_rest_profile(
        &cats.contract,
        &cats.species,
        &cats.postures,
        &avian_rig,
        &duck_req,
        RestIntent::Sleep,
    )
    .expect("mallard on deep water must resolve to avian_water_float_rest");
    assert_eq!(duck_resolved.profile.id, "avian_water_float_rest");
    let duck_eval = evaluate_rest_posture(&duck_resolved, &duck_req, None)
        .expect("mallard water float evaluation must succeed");
    let duck_sol = duck_eval.avian_solution.as_ref().expect("avian solution");
    assert_eq!(duck_sol.feet_ahead_of_chest, 0);
    assert!(duck_sol.max_contact_residual_m <= MAX_CONTACT_RESIDUAL_M);
    assert!(duck_sol.leg_l_fk.upper_rx_rad > 0.5 && duck_sol.leg_l_fk.lower_rx_rad < -1.0);

    // 3. Goose (waterfowl, canPerch = false) trying perch sleep MUST be explicitly rejected!
    let goose_perch_req = base_request(
        "c5_fau_pond_white_goose",
        RigTopologyId::Avian,
        "avian_perch_sleep",
        1000,
        perch_env,
    );
    assert!(matches!(
        resolve_rest_profile(
            &cats.contract,
            &cats.species,
            &cats.postures,
            &avian_rig,
            &goose_perch_req,
            RestIntent::Sleep,
        ),
        Err(MotionV2Error::CapabilityRejected {
            reason: CapabilityRejectReason::TopologyExplicitlyForbidden,
            ..
        })
    ));
}

#[test]
fn equines_default_to_standing_rest_and_only_allow_sternal_deep_sleep_on_safe_flat_bedding() {
    let cats = load_catalogs();
    let equine_rig = rig_for_topology(&cats.contract, RigTopologyId::Equine);

    for equine_id in ["cfam_horse_saddle_domestic", "donkey", "mule"] {
        // Default sleep/doze/rest MUST resolve to stay-apparatus upright `equine_standing_rest`.
        for (act, intent) in [
            ("rest", RestIntent::Rest),
            ("doze", RestIntent::Doze),
            ("sleep", RestIntent::Sleep),
        ] {
            let req = base_request(
                equine_id,
                RigTopologyId::Equine,
                act,
                1600,
                SupportContext::default(),
            );
            let resolved = resolve_rest_profile(
                &cats.contract,
                &cats.species,
                &cats.postures,
                &equine_rig,
                &req,
                intent,
            )
            .unwrap_or_else(|e| panic!("equine {equine_id} {act} failed: {e}"));
            assert_eq!(resolved.profile.id, "equine_standing_rest");

            let eval = evaluate_rest_posture(&resolved, &req, None)
                .expect("equine standing rest evaluation must succeed");
            assert!(eval.frame.validate().is_ok());
            // Stay-apparatus upright: pelvis stays high (`|root_delta_y| < 0.02 m`), zero side roll, zero dog-curl!
            assert!(
                eval.frame.root_delta_m[1].abs() <= 0.02,
                "{equine_id} standing rest dropped pelvis by {}m",
                eval.frame.root_delta_m[1]
            );
            let pelvis = eval.bone_euler_xyz["pelvis"];
            let spine = eval.bone_euler_xyz["spine"];
            assert!(pelvis[2].abs() <= 0.01, "{equine_id} must not roll onto side in standing rest");
            assert!(spine[1].abs() <= 0.01, "{equine_id} must not dog-curl spine in standing rest");
            // Relaxed lowered neck/head and cocked unloaded hind hoof (`bendSign = -1` -> rx < 0).
            assert!(eval.bone_euler_xyz["neck"][0] > 0.25);
            assert!(eval.bone_euler_xyz["head"][0] > 0.10);
            let hind_l_lower = eval.bone_euler_xyz["leg_BL_lower"][0];
            let hind_r_lower = eval.bone_euler_xyz["leg_BR_lower"][0];
            assert!(hind_l_lower <= 0.0 && hind_r_lower <= 0.0);
            assert!(
                hind_l_lower.min(hind_r_lower) < -0.20,
                "one hind hoof must cock lightly in equine standing rest"
            );
            assert!(eval.frame.diagnostics.max_contact_residual_m <= MAX_CONTACT_RESIDUAL_M);
        }
    }

    // Safe + flat bedding explicitly authorizes `equine_deep_sleep` (sternal, NOT dog-curled side roll).
    let flat_bedding_env = SupportContext {
        surface: SurfaceSupportKind::Land,
        ground_y_m: 0.0,
        ground_normal: [0.0, 1.0, 0.0],
        available_anchors: vec!["sternum".to_string(), "flat_bedding".to_string()],
        alerted: false,
        ..SupportContext::default()
    };
    let deep_req = base_request(
        "cfam_horse_saddle_domestic",
        RigTopologyId::Equine,
        "equine_deep_sleep",
        2400,
        flat_bedding_env,
    );
    let deep_resolved = resolve_rest_profile(
        &cats.contract,
        &cats.species,
        &cats.postures,
        &equine_rig,
        &deep_req,
        RestIntent::Sleep,
    )
    .expect("unalerted horse on flat bedding must authorize equine_deep_sleep");
    assert_eq!(deep_resolved.profile.id, "equine_deep_sleep");
    let deep_eval = evaluate_rest_posture(&deep_resolved, &deep_req, None)
        .expect("equine deep sleep evaluation must succeed");
    assert!(deep_eval.bone_euler_xyz["leg_FL_lower"][0] > 1.0);
    assert!(deep_eval.bone_euler_xyz["leg_FR_lower"][0] > 1.0);
    assert!(deep_eval.bone_euler_xyz["leg_BL_lower"][0] < -1.0);
    assert!(deep_eval.bone_euler_xyz["leg_BR_lower"][0] < -1.0);
    assert!(
        deep_eval.bone_euler_xyz["pelvis"][2].abs() <= 0.15
            && deep_eval.bone_euler_xyz["spine"][1].abs() <= 0.15,
        "equine deep sleep must stay sternal, NEVER dog-curled side roll"
    );
    assert!(deep_eval.frame.diagnostics.max_contact_residual_m <= MAX_CONTACT_RESIDUAL_M);
}

#[test]
fn ruminants_canids_felids_and_swine_bears_use_species_authentic_sternal_and_curled_postures() {
    let cats = load_catalogs();

    // 1. Ruminants (`sheep`, `deer`, `cattle`, `goat`, `camel`): sternal rest with fore-knees folded
    // under chest (+1) and hind legs tucked cleanly together to ONE side (-1).
    let rum_rig = rig_for_topology(&cats.contract, RigTopologyId::Ruminant);
    for rum_id in ["c4_wildlife_sheep", "deer", "cattle", "goat", "camel"] {
        let rest_req = base_request(
            rum_id,
            RigTopologyId::Ruminant,
            "rest",
            1800,
            SupportContext::default(),
        );
        let rest_res = resolve_rest_profile(
            &cats.contract,
            &cats.species,
            &cats.postures,
            &rum_rig,
            &rest_req,
            RestIntent::Rest,
        )
        .unwrap_or_else(|e| panic!("ruminant {rum_id} rest failed: {e}"));
        assert_eq!(rest_res.profile.id, "ruminant_sternal_rest");
        let rest_eval = evaluate_rest_posture(&rest_res, &rest_req, None)
            .expect("ruminant rest eval must succeed");
        assert!(rest_eval.bone_euler_xyz["leg_FL_lower"][0] > 1.2);
        assert!(rest_eval.bone_euler_xyz["leg_FR_lower"][0] > 1.2);
        assert!(rest_eval.bone_euler_xyz["leg_BL_lower"][0] < -1.0);
        assert!(rest_eval.bone_euler_xyz["leg_BR_lower"][0] < -1.0);
        // Hind legs tucked to the SAME lateral side (matching rz sign).
        let bl_rz = rest_eval.bone_euler_xyz["leg_BL_upper"][2];
        let br_rz = rest_eval.bone_euler_xyz["leg_BR_upper"][2];
        assert!(
            bl_rz * br_rz > 0.0,
            "{rum_id} hind legs must tuck cleanly to the same side (BL.rz={bl_rz}, BR.rz={br_rz})"
        );
        // Upright head in alert rest, chin tucked to flank in sleep.
        assert!(rest_eval.bone_euler_xyz["neck"][1].abs() < 0.05);
        assert!(rest_eval.frame.diagnostics.max_contact_residual_m <= MAX_CONTACT_RESIDUAL_M);

        let sleep_req = base_request(
            rum_id,
            RigTopologyId::Ruminant,
            "sleep",
            2200,
            SupportContext::default(),
        );
        let sleep_res = resolve_rest_profile(
            &cats.contract,
            &cats.species,
            &cats.postures,
            &rum_rig,
            &sleep_req,
            RestIntent::Sleep,
        )
        .expect("ruminant sleep must resolve");
        let sleep_eval = evaluate_rest_posture(&sleep_res, &sleep_req, None)
            .expect("ruminant sleep eval must succeed");
        assert!(
            sleep_eval.bone_euler_xyz["neck"][1].abs() > 0.50,
            "{rum_id} deep sleep must tuck chin toward flank"
        );
    }

    // 2. Canids & Felids (`cat`, `dog`, `wolf`, `fox`): sphinx/loaf rest for Rest, curled sleep for Sleep.
    let canid_rig = rig_for_topology(&cats.contract, RigTopologyId::CanidFelid);
    for canid_id in [
        "cfam_cat_mouser_domestic",
        "cfam_hound_domestic_companion",
        "wolf",
        "fox",
    ] {
        let rest_req = base_request(
            canid_id,
            RigTopologyId::CanidFelid,
            "rest",
            1500,
            SupportContext::default(),
        );
        let rest_res = resolve_rest_profile(
            &cats.contract,
            &cats.species,
            &cats.postures,
            &canid_rig,
            &rest_req,
            RestIntent::Rest,
        )
        .unwrap_or_else(|e| panic!("canid/felid {canid_id} rest failed: {e}"));
        assert_eq!(rest_res.profile.id, "canid_curled_rest");
        let rest_eval = evaluate_rest_posture(&rest_res, &rest_req, None)
            .expect("sphinx/loaf rest eval must succeed");
        assert!(rest_eval.bone_euler_xyz["spine"][1].abs() < 0.05);
        assert!(rest_eval.bone_euler_xyz["leg_FL_lower"][0] > 0.0);
        assert!(rest_eval.bone_euler_xyz["leg_BL_lower"][0] < 0.0);

        let sleep_req = base_request(
            canid_id,
            RigTopologyId::CanidFelid,
            "sleep",
            2200,
            SupportContext::default(),
        );
        let sleep_res = resolve_rest_profile(
            &cats.contract,
            &cats.species,
            &cats.postures,
            &canid_rig,
            &sleep_req,
            RestIntent::Sleep,
        )
        .expect("canid/felid sleep must resolve");
        let sleep_eval = evaluate_rest_posture(&sleep_res, &sleep_req, None)
            .expect("curled sleep eval must succeed");
        assert!(
            sleep_eval.bone_euler_xyz["spine"][1].abs() > 0.35
                && sleep_eval.bone_euler_xyz["torso"][1].abs() > 0.35,
            "{canid_id} curled sleep must curl spine and torso"
        );
        assert!(sleep_eval.bone_euler_xyz["tail_0"][1].abs() > 0.40);
        assert!(sleep_eval.frame.diagnostics.max_contact_residual_m <= MAX_CONTACT_RESIDUAL_M);
    }

    // Cat loaf folds forelegs tightly under chest vs dog sphinx extends forepaws forward.
    let cat_req = base_request(
        "cfam_cat_mouser_domestic",
        RigTopologyId::CanidFelid,
        "rest",
        1600,
        SupportContext::default(),
    );
    let dog_req = base_request(
        "cfam_hound_domestic_companion",
        RigTopologyId::CanidFelid,
        "rest",
        1600,
        SupportContext::default(),
    );
    let cat_loaf = evaluate_rest_posture(
        &resolve_rest_profile(&cats.contract, &cats.species, &cats.postures, &canid_rig, &cat_req, RestIntent::Rest).unwrap(),
        &cat_req,
        None,
    )
    .unwrap();
    let dog_sphinx = evaluate_rest_posture(
        &resolve_rest_profile(&cats.contract, &cats.species, &cats.postures, &canid_rig, &dog_req, RestIntent::Rest).unwrap(),
        &dog_req,
        None,
    )
    .unwrap();
    assert!(
        cat_loaf.bone_euler_xyz["leg_FL_lower"][0] > dog_sphinx.bone_euler_xyz["leg_FL_lower"][0] + 0.8,
        "cat loaf rest must tuck forelegs tighter under chest than dog sphinx rest"
    );

    // 3. Swine & Bears (`pig`, `bear`): `swine_bear_sternal_rest`.
    let sb_rig = rig_for_topology(&cats.contract, RigTopologyId::SwineBear);
    for sb_id in ["fam_pig", "cfam_bear_mossback_wild"] {
        let req = base_request(
            sb_id,
            RigTopologyId::SwineBear,
            "rest",
            1800,
            SupportContext::default(),
        );
        let res = resolve_rest_profile(
            &cats.contract,
            &cats.species,
            &cats.postures,
            &sb_rig,
            &req,
            RestIntent::Rest,
        )
        .unwrap_or_else(|e| panic!("swine/bear {sb_id} failed: {e}"));
        assert_eq!(res.profile.id, "swine_bear_sternal_rest");
        let eval = evaluate_rest_posture(&res, &req, None).expect("swine/bear eval");
        assert!(eval.bone_euler_xyz["leg_FL_lower"][0] > 1.0);
        assert!(eval.bone_euler_xyz["leg_BL_lower"][0] < -1.0);
        assert!(eval.frame.diagnostics.max_contact_residual_m <= MAX_CONTACT_RESIDUAL_M);
    }
}

#[test]
fn collapse_loss_of_support_and_death_terminal_are_strictly_distinct_from_voluntary_rest() {
    let cats = load_catalogs();

    for (asset_id, topo) in [
        ("c10_amb_riverbend_white_goose", RigTopologyId::Avian),
        ("cfam_horse_saddle_domestic", RigTopologyId::Equine),
        ("c4_wildlife_sheep", RigTopologyId::Ruminant),
        ("cfam_hound_domestic_companion", RigTopologyId::CanidFelid),
        ("humanoid_standard", RigTopologyId::Humanoid),
    ] {
        let rig = rig_for_topology(&cats.contract, topo);

        // 1. Collapse due to loss of support (responds to directional knockback, non-voluntary).
        let collapse_req = base_request(
            asset_id,
            topo,
            "collapse_loss_of_support",
            1200,
            SupportContext::default(),
        );
        let collapse_res = resolve_rest_profile(
            &cats.contract,
            &cats.species,
            &cats.postures,
            &rig,
            &collapse_req,
            RestIntent::Collapse,
        )
        .expect("collapse must resolve for all topologies");
        assert_eq!(collapse_res.profile.id, "collapse_loss_of_support");
        assert!(!collapse_res.is_voluntary_rest);
        assert!(!collapse_res.is_terminal);

        let fall_right = evaluate_rest_posture(
            &collapse_res,
            &collapse_req,
            Some(CollapseDynamicsInput {
                impact_dir_xz: [1.0, 0.0],
                elapsed_ms: 900,
                settle_duration_ms: 650,
            }),
        )
        .expect("rightward collapse must evaluate");
        let fall_left = evaluate_rest_posture(
            &collapse_res,
            &collapse_req,
            Some(CollapseDynamicsInput {
                impact_dir_xz: [-1.0, 0.0],
                elapsed_ms: 900,
                settle_duration_ms: 650,
            }),
        )
        .expect("leftward collapse must evaluate");
        assert!(
            fall_right.bone_euler_xyz["pelvis"][2] > 0.8
                && fall_left.bone_euler_xyz["pelvis"][2] < -0.8,
            "{asset_id} collapse roll must reflect impact force direction"
        );

        // 2. Terminal death: suppresses breath & head look-at, produces bit-identical stillness over time.
        let death_req_early = base_request(
            asset_id,
            topo,
            "death_terminal",
            5_000,
            SupportContext::default(),
        );
        let death_req_late = base_request(
            asset_id,
            topo,
            "death_terminal",
            95_000,
            SupportContext::default(),
        );
        let death_res = resolve_rest_profile(
            &cats.contract,
            &cats.species,
            &cats.postures,
            &rig,
            &death_req_early,
            RestIntent::Death,
        )
        .expect("death_terminal must resolve for all topologies");
        assert_eq!(death_res.profile.id, "death_terminal");
        assert!(!death_res.is_voluntary_rest);
        assert!(death_res.is_terminal);
        assert!(death_res
            .profile
            .suppressed_layers
            .iter()
            .any(|l| l == "additive_breath_recoil"));

        let settled_input = CollapseDynamicsInput {
            impact_dir_xz: [1.0, 0.0],
            elapsed_ms: 4_000,
            settle_duration_ms: 650,
        };
        let early = evaluate_rest_posture(&death_res, &death_req_early, Some(settled_input))
            .expect("death early eval");
        let late = evaluate_rest_posture(&death_res, &death_req_late, Some(settled_input))
            .expect("death late eval");
        assert_eq!(early.breath_amplitude_rad, 0.0);
        assert_eq!(late.breath_amplitude_rad, 0.0);
        assert_eq!(
            early.frame.local_rotations, late.frame.local_rotations,
            "{asset_id} death_terminal must have zero breathing or idle loop across time"
        );
        assert_eq!(early.frame.root_delta_m, late.frame.root_delta_m);
    }
}

#[test]
fn missing_supports_and_illegal_fallbacks_are_explicitly_rejected() {
    let cats = load_catalogs();

    // 1. Every animal explicitly REJECTS humanoid_seated_rest / "sit" (NEVER silently falls back!).
    for (asset_id, topo) in [
        ("c4_wildlife_chicken", RigTopologyId::Avian),
        ("c10_amb_riverbend_white_goose", RigTopologyId::Avian),
        ("c2_fauna_reed_mallard_duck", RigTopologyId::Avian),
        ("cfam_horse_saddle_domestic", RigTopologyId::Equine),
        ("c4_wildlife_sheep", RigTopologyId::Ruminant),
        ("cfam_cat_mouser_domestic", RigTopologyId::CanidFelid),
        ("cfam_hound_domestic_companion", RigTopologyId::CanidFelid),
    ] {
        let rig = rig_for_topology(&cats.contract, topo);
        let req = base_request(
            asset_id,
            topo,
            "sit",
            1000,
            SupportContext {
                surface: SurfaceSupportKind::Seat,
                available_anchors: vec!["seat".to_string()],
                ..SupportContext::default()
            },
        );
        let err = resolve_rest_profile(
            &cats.contract,
            &cats.species,
            &cats.postures,
            &rig,
            &req,
            RestIntent::Rest,
        )
        .expect_err("non-humanoid must be rejected from humanoid chair sit");
        assert!(matches!(
            err,
            MotionV2Error::CapabilityRejected {
                reason: CapabilityRejectReason::TopologyExplicitlyForbidden,
                approved_fallback: None,
                ..
            }
        ));
    }

    // 2. Bird requesting avian_perch_sleep without perch anchor (on perch surface) is REJECTED.
    let mut avian_no_perch = rig_for_topology(&cats.contract, RigTopologyId::Avian);
    avian_no_perch.bound_anchors.remove("perch");
    let perch_no_anchor_req = base_request(
        "c10_amb_tundra_snowy_owl",
        RigTopologyId::Avian,
        "avian_perch_sleep",
        1000,
        SupportContext {
            surface: SurfaceSupportKind::Perch,
            available_anchors: Vec::new(),
            ..SupportContext::default()
        },
    );
    assert!(matches!(
        resolve_rest_profile(
            &cats.contract,
            &cats.species,
            &cats.postures,
            &avian_no_perch,
            &perch_no_anchor_req,
            RestIntent::Sleep,
        ),
        Err(MotionV2Error::CapabilityRejected {
            reason: CapabilityRejectReason::MissingRequiredAnchor { ref anchor },
            ..
        }) if anchor == "perch"
    ));

    // 3. Chicken (canFloatOnWater = false) requesting avian_water_float_rest is REJECTED.
    let avian_rig = rig_for_topology(&cats.contract, RigTopologyId::Avian);
    let chicken_water_req = base_request(
        "c4_wildlife_chicken",
        RigTopologyId::Avian,
        "avian_water_float_rest",
        1000,
        SupportContext {
            surface: SurfaceSupportKind::Water,
            water_depth_m: 0.50,
            available_anchors: vec!["belly_keel".to_string()],
            ..SupportContext::default()
        },
    );
    assert!(matches!(
        resolve_rest_profile(
            &cats.contract,
            &cats.species,
            &cats.postures,
            &avian_rig,
            &chicken_water_req,
            RestIntent::Sleep,
        ),
        Err(MotionV2Error::CapabilityRejected {
            reason: CapabilityRejectReason::TopologyExplicitlyForbidden,
            ..
        })
    ));

    // 4. Mallard requesting avian_water_float_rest in too-shallow water (0.04m < 0.12m) is REJECTED.
    let shallow_duck_req = base_request(
        "c2_fauna_reed_mallard_duck",
        RigTopologyId::Avian,
        "avian_water_float_rest",
        1000,
        SupportContext {
            surface: SurfaceSupportKind::Water,
            water_depth_m: 0.04,
            available_anchors: vec!["belly_keel".to_string()],
            ..SupportContext::default()
        },
    );
    assert!(matches!(
        resolve_rest_profile(
            &cats.contract,
            &cats.species,
            &cats.postures,
            &avian_rig,
            &shallow_duck_req,
            RestIntent::Sleep,
        ),
        Err(MotionV2Error::CapabilityRejected {
            reason: CapabilityRejectReason::UnsupportedSurface {
                surface: SurfaceSupportKind::Water,
            },
            ..
        })
    ));

    // 5. Bird requesting avian_tucked_rest while airborne is REJECTED.
    let air_goose_req = base_request(
        "c5_fau_pond_white_goose",
        RigTopologyId::Avian,
        "avian_tucked_rest",
        1000,
        SupportContext {
            surface: SurfaceSupportKind::Air,
            ..SupportContext::default()
        },
    );
    assert!(matches!(
        resolve_rest_profile(
            &cats.contract,
            &cats.species,
            &cats.postures,
            &avian_rig,
            &air_goose_req,
            RestIntent::Rest,
        ),
        Err(MotionV2Error::CapabilityRejected {
            reason: CapabilityRejectReason::UnsupportedSurface {
                surface: SurfaceSupportKind::Air,
            },
            ..
        })
    ));

    // 6. Horse requesting equine_deep_sleep while alerted is REJECTED with equine_standing_rest fallback.
    let equine_rig = rig_for_topology(&cats.contract, RigTopologyId::Equine);
    let alerted_horse_req = base_request(
        "cfam_horse_saddle_domestic",
        RigTopologyId::Equine,
        "equine_deep_sleep",
        1000,
        SupportContext {
            surface: SurfaceSupportKind::Land,
            ground_normal: [0.0, 1.0, 0.0],
            available_anchors: vec!["sternum".to_string(), "flat_bedding".to_string()],
            alerted: true,
            ..SupportContext::default()
        },
    );
    assert!(matches!(
        resolve_rest_profile(
            &cats.contract,
            &cats.species,
            &cats.postures,
            &equine_rig,
            &alerted_horse_req,
            RestIntent::Sleep,
        ),
        Err(MotionV2Error::CapabilityRejected {
            reason: CapabilityRejectReason::AlertStateBlocksDeepSleep,
            approved_fallback: Some(ref fb),
            ..
        }) if fb == "equine_standing_rest"
    ));

    // 7. Horse requesting equine_deep_sleep on a slope or without flat bedding is REJECTED.
    let sloped_horse_req = base_request(
        "cfam_horse_saddle_domestic",
        RigTopologyId::Equine,
        "equine_deep_sleep",
        1000,
        SupportContext {
            surface: SurfaceSupportKind::Land,
            ground_normal: [0.0, 0.85, 0.526],
            available_anchors: vec!["sternum".to_string(), "flat_bedding".to_string()],
            alerted: false,
            ..SupportContext::default()
        },
    );
    assert!(matches!(
        resolve_rest_profile(
            &cats.contract,
            &cats.species,
            &cats.postures,
            &equine_rig,
            &sloped_horse_req,
            RestIntent::Sleep,
        ),
        Err(MotionV2Error::CapabilityRejected {
            reason: CapabilityRejectReason::MissingRequiredAnchor { ref anchor },
            approved_fallback: Some(ref fb),
            ..
        }) if anchor == "flat_bedding" && fb == "equine_standing_rest"
    ));

    // 8. Horse requesting dog-curled sleep (`canid_curled_rest`) is REJECTED.
    let horse_curl_req = base_request(
        "cfam_horse_saddle_domestic",
        RigTopologyId::Equine,
        "canid_curled_rest",
        1000,
        SupportContext::default(),
    );
    assert!(matches!(
        resolve_rest_profile(
            &cats.contract,
            &cats.species,
            &cats.postures,
            &equine_rig,
            &horse_curl_req,
            RestIntent::Sleep,
        ),
        Err(MotionV2Error::CapabilityRejected {
            reason: CapabilityRejectReason::TopologyExplicitlyForbidden,
            ..
        })
    ));

    // 9. Humanoid requesting humanoid_seated_rest without seat anchor is REJECTED (and bed sleep without back).
    let mut human_no_anchors = rig_for_topology(&cats.contract, RigTopologyId::Humanoid);
    human_no_anchors.bound_anchors = BTreeSet::new();
    let human_no_seat_req = base_request(
        "humanoid_standard",
        RigTopologyId::Humanoid,
        "humanoid_seated_rest",
        1000,
        SupportContext::default(),
    );
    assert!(matches!(
        resolve_rest_profile(
            &cats.contract,
            &cats.species,
            &cats.postures,
            &human_no_anchors,
            &human_no_seat_req,
            RestIntent::Rest,
        ),
        Err(MotionV2Error::CapabilityRejected {
            reason: CapabilityRejectReason::MissingRequiredAnchor { ref anchor },
            ..
        }) if anchor == "seat"
    ));

    let human_no_back_req = base_request(
        "humanoid_standard",
        RigTopologyId::Humanoid,
        "humanoid_bed_sleep",
        1000,
        SupportContext::default(),
    );
    assert!(matches!(
        resolve_rest_profile(
            &cats.contract,
            &cats.species,
            &cats.postures,
            &human_no_anchors,
            &human_no_back_req,
            RestIntent::Sleep,
        ),
        Err(MotionV2Error::CapabilityRejected {
            reason: CapabilityRejectReason::MissingRequiredAnchor { ref anchor },
            ..
        }) if anchor == "back"
    ));

    // 10. Sheep without sternum anchor and cat without chest_belly anchor are explicitly REJECTED.
    let mut sheep_no_sternum = rig_for_topology(&cats.contract, RigTopologyId::Ruminant);
    sheep_no_sternum.bound_anchors.remove("sternum");
    let sheep_req = base_request(
        "c4_wildlife_sheep",
        RigTopologyId::Ruminant,
        "ruminant_sternal_rest",
        1000,
        SupportContext::default(),
    );
    assert!(matches!(
        resolve_rest_profile(
            &cats.contract,
            &cats.species,
            &cats.postures,
            &sheep_no_sternum,
            &sheep_req,
            RestIntent::Rest,
        ),
        Err(MotionV2Error::CapabilityRejected {
            reason: CapabilityRejectReason::MissingRequiredAnchor { ref anchor },
            ..
        }) if anchor == "sternum"
    ));

    let mut cat_no_belly = rig_for_topology(&cats.contract, RigTopologyId::CanidFelid);
    cat_no_belly.bound_anchors.remove("chest_belly");
    let cat_req = base_request(
        "cfam_cat_mouser_domestic",
        RigTopologyId::CanidFelid,
        "canid_curled_rest",
        1000,
        SupportContext::default(),
    );
    assert!(matches!(
        resolve_rest_profile(
            &cats.contract,
            &cats.species,
            &cats.postures,
            &cat_no_belly,
            &cat_req,
            RestIntent::Sleep,
        ),
        Err(MotionV2Error::CapabilityRejected {
            reason: CapabilityRejectReason::MissingRequiredAnchor { ref anchor },
            ..
        }) if anchor == "chest_belly"
    ));
}

#[test]
fn repeated_evaluation_has_zero_cumulative_drift_across_all_nine_benchmark_species() {
    let cats = load_catalogs();

    let benchmarks = [
        ("c4_wildlife_chicken", RigTopologyId::Avian, RestIntent::Rest),
        ("c5_fau_pond_white_goose", RigTopologyId::Avian, RestIntent::Sleep),
        ("c10_amb_riverbend_white_goose", RigTopologyId::Avian, RestIntent::Sleep),
        ("c8_rnch_white_plume_grey_goose", RigTopologyId::Avian, RestIntent::Sleep),
        ("c2_fauna_reed_mallard_duck", RigTopologyId::Avian, RestIntent::Rest),
        ("cfam_horse_saddle_domestic", RigTopologyId::Equine, RestIntent::Doze),
        ("c4_wildlife_sheep", RigTopologyId::Ruminant, RestIntent::Rest),
        ("cfam_cat_mouser_domestic", RigTopologyId::CanidFelid, RestIntent::Sleep),
        ("cfam_hound_domestic_companion", RigTopologyId::CanidFelid, RestIntent::Sleep),
    ];

    for (asset_id, topo, intent) in benchmarks {
        let rig = rig_for_topology(&cats.contract, topo);
        let req = base_request(asset_id, topo, "sleep", 2400, SupportContext::default());
        let resolved = resolve_rest_profile(
            &cats.contract,
            &cats.species,
            &cats.postures,
            &rig,
            &req,
            intent,
        )
        .unwrap_or_else(|e| panic!("resolve failed for {asset_id}: {e}"));

        let baseline = evaluate_rest_posture(&resolved, &req, None)
            .expect("baseline evaluation must succeed");

        for _ in 0..100 {
            let rerun = evaluate_rest_posture(&resolved, &req, None)
                .expect("repeated evaluation must succeed");
            let dy = (rerun.frame.root_delta_m[1] - baseline.frame.root_delta_m[1]).abs();
            assert!(
                dy <= MAX_REPEATED_EVAL_DRIFT_M,
                "{asset_id} drifted by {dy}m > 0.1mm"
            );
            assert_eq!(rerun.frame.local_rotations, baseline.frame.local_rotations);
        }
    }
}

#[test]
fn humanoid_seated_and_bed_sleep_succeed_with_valid_anchors_and_avian_interrupt_wakes_cleanly() {
    let cats = load_catalogs();

    // 1. Humanoid seated rest succeeds when valid `seat` anchor is provided.
    let mut human_rig = rig_for_topology(&cats.contract, RigTopologyId::Humanoid);
    human_rig.bound_anchors = BTreeSet::new();
    let seat_env = SupportContext {
        surface: SurfaceSupportKind::Seat,
        ground_y_m: 0.0,
        available_anchors: vec!["seat".to_string()],
        anchor_targets: vec![SupportAnchorTarget {
            anchor_id: "seat".to_string(),
            position_m: [0.0, 0.48, 0.0],
            normal: [0.0, 1.0, 0.0],
            tolerance_m: 0.001,
        }],
        ..SupportContext::default()
    };
    let seat_req = base_request(
        "humanoid_standard",
        RigTopologyId::Humanoid,
        "humanoid_seated_rest",
        1600,
        seat_env,
    );
    let seat_res = resolve_rest_profile(
        &cats.contract,
        &cats.species,
        &cats.postures,
        &human_rig,
        &seat_req,
        RestIntent::Rest,
    )
    .expect("humanoid with seat anchor must resolve");
    let seat_eval = evaluate_rest_posture(&seat_res, &seat_req, None)
        .expect("humanoid seated rest must evaluate");
    assert!(seat_eval.bone_euler_xyz["thigh.L"][0] < -1.0);
    assert!(seat_eval.bone_euler_xyz["shin.L"][0] > 1.0);
    assert!(seat_eval.frame.diagnostics.max_contact_residual_m <= MAX_CONTACT_RESIDUAL_M);

    // 2. Humanoid bed sleep succeeds when valid `back` anchor is provided and unalerted.
    let bed_env = SupportContext {
        surface: SurfaceSupportKind::Bed,
        ground_y_m: 0.0,
        available_anchors: vec!["back".to_string()],
        anchor_targets: vec![SupportAnchorTarget {
            anchor_id: "back".to_string(),
            position_m: [0.0, 0.55, 0.0],
            normal: [0.0, 1.0, 0.0],
            tolerance_m: 0.001,
        }],
        alerted: false,
        ..SupportContext::default()
    };
    let bed_req = base_request(
        "humanoid_standard",
        RigTopologyId::Humanoid,
        "humanoid_bed_sleep",
        1800,
        bed_env,
    );
    let bed_res = resolve_rest_profile(
        &cats.contract,
        &cats.species,
        &cats.postures,
        &human_rig,
        &bed_req,
        RestIntent::Sleep,
    )
    .expect("unalerted humanoid with back anchor must resolve bed sleep");
    let bed_eval = evaluate_rest_posture(&bed_res, &bed_req, None)
        .expect("humanoid bed sleep must evaluate");
    assert!(bed_eval.frame.diagnostics.max_contact_residual_m <= MAX_CONTACT_RESIDUAL_M);

    // 3. Avian deep sleep interrupted to StandUp returns smoothly to upright standing pose.
    let goose = cats
        .species
        .resolve("c10_amb_riverbend_white_goose")
        .expect("riverbend white goose");
    let geom = goose.to_avian_rig_geometry().expect("goose geom");
    let sleeping_left = solve_avian_tuck(
        &geom,
        &AvianTuckRequest {
            mode: AvianRestMode::GroundBroodTuck,
            stage: AvianStage::DeepSleep,
            stage_progress_01: 1.0,
            beak_tuck_side: BeakTuckSide::Left,
            ..AvianTuckRequest::default()
        },
    )
    .expect("left beak tuck deep sleep must solve");
    assert!(sleeping_left.neck_bone_eulers[0].1[1] < -0.25);

    let stand_up_done = solve_avian_tuck(
        &geom,
        &AvianTuckRequest {
            mode: AvianRestMode::GroundBroodTuck,
            stage: AvianStage::StandUp,
            stage_progress_01: 1.0,
            beak_tuck_side: BeakTuckSide::Left,
            ..AvianTuckRequest::default()
        },
    )
    .expect("stand-up wakeup completion must solve");
    assert!(stand_up_done.root_delta_m[1].abs() <= 1e-5);
    assert!(stand_up_done.leg_l_fk.upper_rx_rad.abs() <= 1e-5);
    assert!(stand_up_done.leg_l_fk.lower_rx_rad.abs() <= 1e-5);
    assert_eq!(stand_up_done.feet_ahead_of_chest, 0);
}
