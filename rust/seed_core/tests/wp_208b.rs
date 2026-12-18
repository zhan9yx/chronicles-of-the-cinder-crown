//! Acceptance tests for M2 Wave 208B (`seed_core::rigid_exchange`).
//!
//! Covers buoyancy draft equilibrium (wood floats, stone sinks, 50% equilibrium),
//! eccentric capsizing torque, mutually exclusive subregion volume conservation,
//! equal-and-opposite momentum exchange (`-J` / `+J`, `r x J`), waterwheel
//! reverse flow, locked shaft reaction torque, idle friction spin-down,
//! loaded millstone energy bound, and zero-fake-spin negative tests.

use seed_core::rigid_exchange::{
    body_samples, body_samples_with_com_offset, step_waterwheel_coupling, FluidSampleField,
    RigidShape, RigidTransform, RigidVelocity, WaterwheelCoupleState, STANDARD_GRAVITY_M_S2,
};

fn vec3_add(a: [f64; 3], b: [f64; 3]) -> [f64; 3] {
    [a[0] + b[0], a[1] + b[1], a[2] + b[2]]
}

fn vec3_len(v: [f64; 3]) -> f64 {
    (v[0] * v[0] + v[1] * v[1] + v[2] * v[2]).sqrt()
}

#[test]
fn wood_floats_to_expected_draft() {
    // 1m x 1m x 1m wood block: rho_wood = 600 kg/m^3 < rho_water = 1000 kg/m^3.
    // Expected equilibrium submerged draft: h_sub = (600 / 1000) * 1.0 = 0.6 m,
    // corresponding to center y = surface_y + 0.5 - 0.6 = -0.1 m.
    let shape = RigidShape::Box {
        half_extents: [0.5, 0.5, 0.5],
    };
    let volume = shape.total_volume_m3();
    let rho_wood = 600.0;
    let mass = rho_wood * volume;
    let fluid = FluidSampleField::still_water(0.0);

    // Release fully submerged below water surface and integrate vertically.
    let mut y = -1.5;
    let mut vy = 0.0;
    let dt = 1.0 / 60.0;

    for _ in 0..900 {
        let tf = RigidTransform::from_position([0.0, y, 0.0]);
        let vel = RigidVelocity::new([0.0, vy, 0.0], [0.0, 0.0, 0.0]);
        let res = body_samples(&shape, &tf, &vel, &fluid, dt);
        let f_gravity_y = -mass * fluid.g;
        let impulse_y = res.body_linear_impulse_ns[1] + f_gravity_y * dt;
        vy += impulse_y / mass;
        // Mild linear water wave damping so vertical oscillation settles cleanly.
        vy *= 0.992;
        y += vy * dt;
    }

    let draft_m = fluid.surface_y - (y - 0.5);
    assert!(
        (draft_m - 0.6).abs() < 0.02,
        "expected wood draft near 0.60 m, got {draft_m:.4} m (y={y:.4})"
    );

    let eq_res = body_samples(
        &shape,
        &RigidTransform::from_position([0.0, -0.1, 0.0]),
        &RigidVelocity::ZERO,
        &fluid,
        dt,
    );
    assert!((eq_res.submerged_fraction - 0.6).abs() < 1.0e-9);
    let net_vertical_force = eq_res.total_buoyancy_force_n[1] - mass * fluid.g;
    assert!(
        net_vertical_force.abs() < 1.0e-6,
        "expected zero net force at 0.6 draft, got {net_vertical_force}"
    );
}

#[test]
fn stone_sinks_cleanly() {
    let shape = RigidShape::Box {
        half_extents: [0.5, 0.5, 0.5],
    };
    let rho_stone = 2500.0;
    let mass = rho_stone * shape.total_volume_m3();
    let fluid = FluidSampleField::still_water(0.0);

    let mut y = 0.0;
    let mut vy = 0.0;
    let dt = 1.0 / 60.0;

    for _ in 0..120 {
        let tf = RigidTransform::from_position([0.0, y, 0.0]);
        let vel = RigidVelocity::new([0.0, vy, 0.0], [0.0, 0.0, 0.0]);
        let res = body_samples(&shape, &tf, &vel, &fluid, dt);
        let impulse_y = res.body_linear_impulse_ns[1] - mass * fluid.g * dt;
        vy += impulse_y / mass;
        y += vy * dt;
    }

    assert!(
        y < -2.0 && vy < -1.0,
        "stone block must sink cleanly: y={y:.3}, vy={vy:.3}"
    );
}

#[test]
fn half_submerged_equilibrium_across_shapes() {
    let fluid = FluidSampleField::still_water(2.0);
    let rho_half = 500.0;
    let dt = 1.0 / 60.0;

    let shapes = [
        RigidShape::Box {
            half_extents: [0.6, 0.5, 0.4],
        },
        RigidShape::Cylinder {
            radius: 0.45,
            half_height: 0.7,
        },
        RigidShape::Sphere { radius: 0.55 },
    ];

    for shape in shapes {
        let tf = RigidTransform::from_position([0.0, fluid.surface_y, 0.0]);
        let res = body_samples(&shape, &tf, &RigidVelocity::ZERO, &fluid, dt);
        let mass = rho_half * shape.total_volume_m3();
        let net_fy = res.total_buoyancy_force_n[1] - mass * fluid.g;
        assert!(
            (res.submerged_fraction - 0.5).abs() < 1.0e-9,
            "expected 50% submersion for {shape:?}, got {}",
            res.submerged_fraction
        );
        assert!(
            net_fy.abs() < 1.0e-6,
            "expected zero net vertical force for {shape:?}, got {net_fy}"
        );
    }
}

#[test]
fn eccentric_load_produces_capsizing_torque() {
    let shape = RigidShape::Box {
        half_extents: [0.9, 0.35, 0.45],
    };
    let fluid = FluidSampleField::still_water(0.0);
    let tf = RigidTransform::from_position([0.0, 0.0, 0.0]);
    let com_offset = [0.4, 0.0, 0.0];

    let res = body_samples_with_com_offset(
        &shape,
        &tf,
        &RigidVelocity::ZERO,
        com_offset,
        &fluid,
        1.0 / 60.0,
    );

    // Geometric center of buoyancy is at x = 0.0, COM is at x = +0.4.
    // r_buoy = (-0.4, dy, 0.0), F_buoy = (0.0, +Fb, 0.0) => tau_z = -0.4 * Fb < 0.
    let expected_tau_z = -com_offset[0] * res.total_buoyancy_force_n[1];
    assert!(res.total_buoyancy_force_n[1] > 100.0);
    assert!(
        res.buoyancy_torque_nm[2] < -100.0,
        "expected negative capsizing torque about Z, got {:?}",
        res.buoyancy_torque_nm
    );
    assert!(
        (res.buoyancy_torque_nm[2] - expected_tau_z).abs() < 1.0e-6,
        "expected tau_z={expected_tau_z}, got {}",
        res.buoyancy_torque_nm[2]
    );
}

#[test]
fn equal_and_opposite_momentum_and_angular_impulse() {
    let shape = RigidShape::PaddleBlade {
        width: 1.0,
        height: 0.6,
        thickness: 0.1,
        lever_arm: [0.0, -1.2, 0.0],
    };
    let tf = RigidTransform::from_position([0.0, 0.5, 0.0]);
    let vel = RigidVelocity::new([0.25, -0.1, 0.0], [0.0, 0.0, 1.5]);
    let fluid = FluidSampleField {
        surface_y: 0.2,
        flow_velocity: [3.0, 0.0, 0.0],
        rho_kg_m3: 1000.0,
        g: STANDARD_GRAVITY_M_S2,
    };
    let dt = 1.0 / 60.0;

    let res = body_samples(&shape, &tf, &vel, &fluid, dt);
    assert!(!res.samples.is_empty());

    // Verify equal-and-opposite linear impulse: J_body + J_fluid == 0.
    let net_momentum_err = vec3_len(vec3_add(
        res.body_linear_impulse_ns,
        res.fluid_reaction_impulse_ns,
    ));
    assert!(
        net_momentum_err < 1.0e-12,
        "momentum conservation violated: err={net_momentum_err}"
    );
    assert!(
        vec3_len(res.total_drag_impulse_ns) > 1.0e-3,
        "expected non-zero drag impulse on submerged paddle"
    );

    // Verify every sample has exact v_surface = v_body + omega x r.
    for sample in &res.samples {
        let expected_v = vel.point_velocity(sample.lever_arm_r);
        let diff = vec3_len([
            sample.surface_velocity[0] - expected_v[0],
            sample.surface_velocity[1] - expected_v[1],
            sample.surface_velocity[2] - expected_v[2],
        ]);
        assert!(diff < 1.0e-12, "surface velocity mismatch: {diff}");
    }

    // Verify positive angular impulse around +Z from +X flow hitting bottom paddle (y < 0).
    assert!(
        res.body_angular_impulse_nms[2] > 0.0,
        "expected positive angular impulse around +Z, got {:?}",
        res.body_angular_impulse_nms
    );
}

#[test]
fn mutually_exclusive_subregions_have_zero_double_counting() {
    let fluid = FluidSampleField::still_water(10.0);
    let tf = RigidTransform::from_position([0.0, 0.0, 0.0]);
    let dt = 1.0 / 60.0;

    let shapes = [
        RigidShape::Box {
            half_extents: [0.5, 0.4, 0.3],
        },
        RigidShape::Cylinder {
            radius: 0.4,
            half_height: 0.6,
        },
        RigidShape::Sphere { radius: 0.5 },
        RigidShape::PaddleBlade {
            width: 0.8,
            height: 0.4,
            thickness: 0.08,
            lever_arm: [0.0, -1.0, 0.0],
        },
    ];

    for shape in shapes {
        let res = body_samples(&shape, &tf, &RigidVelocity::ZERO, &fluid, dt);
        let sum_samples: f64 = res.samples.iter().map(|s| s.submerged_volume_m3).sum();
        assert!(
            (res.submerged_volume_m3 - shape.total_volume_m3()).abs() < 1.0e-9,
            "volume mismatch for {shape:?}: sub={} total={}",
            res.submerged_volume_m3,
            shape.total_volume_m3()
        );
        assert!(
            (sum_samples - shape.total_volume_m3()).abs() < 1.0e-9,
            "sample sum double-counting detected for {shape:?}"
        );
        assert!((res.submerged_fraction - 1.0).abs() < 1.0e-9);
    }
}

#[test]
fn reverse_flow_reverses_waterwheel() {
    let mut wheel = WaterwheelCoupleState::new(18.0, 1.2, 0.45);
    wheel.stream_connected = true;
    wheel.inflow_velocity = [3.0, 0.0, 0.0];

    for _ in 0..90 {
        step_waterwheel_coupling(&mut wheel, 1.0 / 60.0);
    }
    assert!(
        wheel.omega_rad_s > 0.5,
        "forward flow must spin wheel forward: omega={}",
        wheel.omega_rad_s
    );

    // Reverse stream direction to -X.
    wheel.inflow_velocity = [-3.0, 0.0, 0.0];
    for _ in 0..240 {
        step_waterwheel_coupling(&mut wheel, 1.0 / 60.0);
    }
    assert!(
        wheel.omega_rad_s < -0.5,
        "reverse flow must reverse wheel cleanly: omega={}",
        wheel.omega_rad_s
    );
}

#[test]
fn locked_shaft_zero_omega_zero_work_reports_reaction_torque() {
    let mut wheel = WaterwheelCoupleState::new(18.0, 1.2, 0.45);
    wheel.stream_connected = true;
    wheel.inflow_velocity = [3.5, 0.0, 0.0];
    wheel.shaft_locked = true;

    let mut last_report = step_waterwheel_coupling(&mut wheel, 1.0 / 60.0);
    for _ in 0..60 {
        last_report = step_waterwheel_coupling(&mut wheel, 1.0 / 60.0);
    }

    assert_eq!(wheel.omega_rad_s, 0.0);
    assert_eq!(wheel.accumulated_angle_rad, 0.0);
    assert_eq!(last_report.mechanical_power_watts, 0.0);
    assert_eq!(wheel.net_extracted_work_j(), 0.0);
    assert!(
        last_report.fluid_torque_nm > 10.0,
        "locked blades must still experience fluid torque"
    );
    assert!(
        (last_report.reaction_torque_nm + last_report.fluid_torque_nm).abs() < 1.0e-9,
        "shaft lock must report equal-and-opposite reaction torque"
    );
}

#[test]
fn idle_friction_spin_down_monotonically_to_zero() {
    let mut wheel = WaterwheelCoupleState::new(18.0, 1.2, 0.45);
    wheel.stream_connected = true;
    wheel.inflow_velocity = [3.2, 0.0, 0.0];
    wheel.friction_torque_nm = 2.5;
    wheel.viscous_damping_nm_s = 1.5;

    for _ in 0..90 {
        step_waterwheel_coupling(&mut wheel, 1.0 / 60.0);
    }
    assert!(wheel.omega_rad_s > 0.5);

    // Disconnect stream: wheel must decelerate monotonically to 0 and never reverse.
    wheel.stream_connected = false;
    let mut prev_omega = wheel.omega_rad_s;
    for _ in 0..1200 {
        let rep = step_waterwheel_coupling(&mut wheel, 1.0 / 60.0);
        assert_eq!(rep.body_impulse_ns, [0.0, 0.0, 0.0]);
        assert!(
            wheel.omega_rad_s <= prev_omega + 1.0e-12,
            "disconnected wheel must not accelerate: prev={prev_omega}, cur={}",
            wheel.omega_rad_s
        );
        assert!(
            wheel.omega_rad_s >= 0.0,
            "friction spin-down must never reverse across zero: omega={}",
            wheel.omega_rad_s
        );
        prev_omega = wheel.omega_rad_s;
    }
    assert_eq!(
        wheel.omega_rad_s, 0.0,
        "disconnected wheel must come to a full stop under friction"
    );
}

#[test]
fn loaded_millstone_signed_work_respects_hydraulic_energy_bound() {
    let mut wheel = WaterwheelCoupleState::new(18.0, 1.2, 0.45);
    wheel.stream_connected = true;
    wheel.inflow_velocity = [3.5, 0.0, 0.0];
    wheel.millstone_load_torque_nm = 120.0;
    wheel.head_drop_m = 0.5;
    wheel.reset_energy_accounting();

    for _ in 0..360 {
        let rep = step_waterwheel_coupling(&mut wheel, 1.0 / 60.0);
        assert!(
            rep.net_extracted_work_j <= rep.available_hydraulic_energy_j + 1.0e-6,
            "energy bound violated: net={} > E_in={}",
            rep.net_extracted_work_j,
            rep.available_hydraulic_energy_j
        );
    }

    assert!(
        wheel.signed_load_work_j > 100.0,
        "millstone must perform positive mechanical work: {}",
        wheel.signed_load_work_j
    );
    assert!(
        wheel.net_extracted_work_j() > 0.0,
        "steady-state loaded millstone must produce positive net work: {}",
        wheel.net_extracted_work_j()
    );
    assert!(
        wheel.net_extracted_work_j() <= wheel.available_hydraulic_energy_j + 1.0e-6,
        "final energy bound violated: net={} > E_in={}",
        wheel.net_extracted_work_j(),
        wheel.available_hydraulic_energy_j
    );
}

#[test]
fn negative_still_water_produces_zero_rotation_and_zero_power() {
    let mut wheel = WaterwheelCoupleState::new(18.0, 1.2, 0.45);
    wheel.stream_connected = true;
    wheel.inflow_velocity = [0.0, 0.0, 0.0];

    for _ in 0..120 {
        let rep = step_waterwheel_coupling(&mut wheel, 1.0 / 60.0);
        assert_eq!(rep.fluid_torque_nm, 0.0);
        assert_eq!(rep.omega_rad_s, 0.0);
        assert_eq!(rep.mechanical_power_watts, 0.0);
        assert_eq!(rep.body_impulse_ns, [0.0, 0.0, 0.0]);
    }

    assert_eq!(wheel.omega_rad_s, 0.0);
    assert_eq!(wheel.accumulated_angle_rad, 0.0);
    assert_eq!(wheel.net_extracted_work_j(), 0.0);
    assert_eq!(wheel.available_hydraulic_energy_j, 0.0);
}

#[test]
fn negative_disconnected_stream_never_fake_spins() {
    let mut wheel = WaterwheelCoupleState::new(18.0, 1.2, 0.45);
    wheel.stream_connected = false;
    // Even with a large configured inflow velocity, disconnected stream must inject ZERO impulse.
    wheel.inflow_velocity = [8.0, 0.0, 0.0];

    for _ in 0..120 {
        let rep = step_waterwheel_coupling(&mut wheel, 1.0 / 60.0);
        assert_eq!(rep.fluid_torque_nm, 0.0);
        assert_eq!(rep.omega_rad_s, 0.0);
        assert_eq!(rep.mechanical_power_watts, 0.0);
        assert_eq!(rep.body_impulse_ns, [0.0, 0.0, 0.0]);
        assert_eq!(rep.hydraulic_energy_delta_j, 0.0);
    }

    assert_eq!(wheel.omega_rad_s, 0.0);
    assert_eq!(wheel.accumulated_angle_rad, 0.0);
    assert_eq!(wheel.net_extracted_work_j(), 0.0);
    assert_eq!(wheel.available_hydraulic_energy_j, 0.0);
}
