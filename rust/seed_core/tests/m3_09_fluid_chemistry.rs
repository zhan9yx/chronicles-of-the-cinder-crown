use seed_core::fluid_container::VolumeCurvePoint;
use seed_core::fluid_exchange::{
    DryShell, FluidChannel, FluidChemistryEffect, FluidChemistryWorld, FluidCommand as Op,
    FluidSite, FluidTransaction, TransferKind, WaterSinkKind, WaterSourceKind,
};
use seed_core::hydro::{HydroRotor, Vec3};
use seed_core::material::MaterialRegistry;
use seed_core::rigid_exchange::{RigidShape, RigidTransform, RigidVelocity};
use seed_core::surface_state::{SurfaceCellState, WeatherInput};
use seed_core::water_budget::{LiquidKind, WaterBudgetLedger, WaterStore};

const L: i64 = 1_000_000;

fn tx(world: &mut FluidChemistryWorld, commands: Vec<Op>) {
    world
        .transact(FluidTransaction {
            causal_id: world.last_causal_id() + 1,
            commands,
        })
        .unwrap();
    assert_eq!(world.budget().conservation_error_mg(), 0);
    world.budget().validate_exact_mass().unwrap();
}

fn terrain(id: &str, x: f64, y: f64) -> FluidSite {
    FluidSite {
        id: id.into(),
        position: [x, y, 0.0],
        size_xz: [1.0, 1.0],
        rain_exposure: 0.0,
        shell: None,
    }
}

fn shell(id: &str, y: f64, liters: i64) -> FluidSite {
    FluidSite {
        shell: Some(DryShell {
            capacity_mg: liters * L,
            overflow_to: "road".into(),
            volume_curve: vec![
                VolumeCurvePoint {
                    height_meters: 0.0,
                    volume_liters: 0.0,
                },
                VolumeCurvePoint {
                    height_meters: 0.3,
                    volume_liters: liters as f64 * 0.25,
                },
                VolumeCurvePoint {
                    height_meters: 1.0,
                    volume_liters: liters as f64,
                },
            ],
        }),
        ..terrain(id, 0.0, y)
    }
}

fn register(site: FluidSite) -> Op {
    Op::RegisterSite { site }
}
fn source(to: &str, amount_mg: i64, kind: WaterSourceKind) -> Op {
    Op::Source {
        to: to.into(),
        amount_mg,
        kind,
    }
}
fn transfer(from: &str, to: &str, amount_mg: i64, kind: TransferKind) -> Op {
    Op::Transfer {
        from: from.into(),
        to: to.into(),
        amount_mg,
        kind,
    }
}
fn advance(dt_s: f64) -> Op {
    Op::Advance {
        dt_s,
        weather: WeatherInput::default(),
    }
}
fn liquid(world: &FluidChemistryWorld, site: &str) -> i64 {
    world.site_sample(site).unwrap().liquid_mg
}

fn surface(site: &str, cell: u64, material: &str, temp_c: f32, fuel_mg: f32) -> Op {
    let material = MaterialRegistry::builtin_32().resolve(material).unwrap().id;
    let state = SurfaceCellState::new(cell, material, temp_c, fuel_mg);
    Op::BindSurface {
        site: site.into(),
        state,
    }
}

#[test]
fn dry_catalog_cavities_fill_and_breach_without_disappearing_water() {
    let mut w = FluidChemistryWorld::default();
    tx(
        &mut w,
        vec![
            register(terrain("road", 10.0, 0.0)),
            register(shell("well", 0.0, 100)),
            register(shell("bucket", 0.0, 8)),
            register(shell("fountain", 0.0, 16)),
            register(shell("trough", 0.0, 20)),
            register(shell("basin", 0.0, 20)),
        ],
    );
    assert!(w
        .site_samples()
        .all(|s| s.depth_m == 0.0 && s.liquid_mg == 0));
    tx(
        &mut w,
        vec![
            source("well", 45 * L, WaterSourceKind::Spring),
            transfer("well", "bucket", 4 * L, TransferKind::WellDraw),
        ],
    );
    assert_eq!(liquid(&w, "well"), 41 * L);
    let bucket = w.site_sample("bucket").unwrap();
    assert_eq!(bucket.fill_ratio, 0.5);
    assert!((bucket.depth_m - (0.3 + 0.7 / 3.0)).abs() < 1e-12);
    tx(
        &mut w,
        vec![
            transfer("bucket", "fountain", 3 * L, TransferKind::Pour),
            transfer("well", "trough", 10 * L, TransferKind::Drain),
            transfer("trough", "basin", 9 * L, TransferKind::Drain),
            Op::Breach {
                site: "fountain".into(),
            },
            transfer("bucket", "fountain", L, TransferKind::Pour),
        ],
    );
    assert_eq!(liquid(&w, "bucket"), 0);
    assert_eq!(liquid(&w, "fountain"), 0);
    assert!(w.site_sample("fountain").unwrap().breached);
    assert_eq!(liquid(&w, "road"), 4 * L);
    tx(
        &mut w,
        vec![transfer("basin", "bucket", 9 * L, TransferKind::Scoop)],
    );
    assert_eq!(liquid(&w, "bucket"), 8 * L);
    assert_eq!(liquid(&w, "road"), 5 * L);
    assert_eq!(w.budget().drained_sink_mg(), 0);
}

#[test]
fn rain_overflow_floods_low_decks_and_respects_spell_accounts() {
    let mut w = FluidChemistryWorld::default();
    let mut basin = shell("basin", 0.0, 20);
    basin.rain_exposure = 1.0;
    tx(
        &mut w,
        vec![register(terrain("road", 10.0, 0.0)), register(basin)],
    );
    tx(
        &mut w,
        vec![Op::Advance {
            dt_s: 1.0,
            weather: WeatherInput {
                rain_rate_m_s: 0.125,
                ..Default::default()
            },
        }],
    );
    assert_eq!(liquid(&w, "basin"), 20 * L);
    assert_eq!(liquid(&w, "road"), 105 * L);
    assert_eq!(w.budget().external_source_mg(), 125 * L);
    let road = [[0.0, 0.0, 0.0], [20.0, 0.0, 0.0]];
    let bridge = [[0.0, 1.0, 0.0], [20.0, 1.0, 0.0]];
    let flood = w.flood_corridor(&road, 0.25, 0.1).unwrap();
    assert!(flood.flooded);
    assert!((flood.max_depth_m - 0.105).abs() < 1e-12);
    assert!(!w.flood_corridor(&bridge, 0.25, 0.1).unwrap().flooded);
    assert!(
        !w.flood_corridor(&[[10.0, 0.0, 0.7]], 0.1, 0.01)
            .unwrap()
            .flooded
    );
    assert!(
        w.flood_corridor(&[[10.0, 0.0, 0.7]], 0.25, 0.01)
            .unwrap()
            .flooded
    );

    tx(
        &mut w,
        vec![
            source("road", 2 * L, WaterSourceKind::Spell),
            Op::Sink {
                from: "road".into(),
                amount_mg: 12 * L,
                kind: WaterSinkKind::Spell,
            },
            Op::Sink {
                from: "road".into(),
                amount_mg: 5 * L,
                kind: WaterSinkKind::Evaporation,
            },
        ],
    );
    assert_eq!(liquid(&w, "road"), 90 * L);
    assert_eq!(w.budget().approved_conjure_mg(), 2 * L);
    assert_eq!(w.budget().drained_sink_mg(), 17 * L);
}

#[test]
fn submilligram_rain_carry_and_receipts_survive_restore() {
    let mut w = FluidChemistryWorld::default();
    let mut site = terrain("soil", 0.0, 0.0);
    site.rain_exposure = 1.0;
    tx(&mut w, vec![register(site)]);
    let rainfall = Op::Advance {
        dt_s: 1.0,
        weather: WeatherInput {
            rain_rate_m_s: 0.25e-9,
            ..Default::default()
        },
    };
    for _ in 0..2 {
        tx(&mut w, vec![rainfall.clone()]);
    }
    let mut restored = FluidChemistryWorld::restore_json(&w.snapshot_json().unwrap()).unwrap();
    for _ in 0..3 {
        tx(&mut w, vec![rainfall.clone()]);
        tx(&mut restored, vec![rainfall.clone()]);
    }
    assert_eq!(liquid(&w, "soil"), 1);
    assert_eq!(
        restored.snapshot_json().unwrap(),
        w.snapshot_json().unwrap()
    );
}

fn flowing_world() -> FluidChemistryWorld {
    let mut w = FluidChemistryWorld::default();
    let mut rotor = HydroRotor::new_undershot("mill", 0.75, 0.4, 1.0, 1.0);
    rotor.load_torque_nm = 0.8;
    tx(
        &mut w,
        vec![
            register(terrain("road", 4.0, 0.0)),
            register(shell("canal", 2.0, 600)),
            Op::RegisterChannel {
                channel: FluidChannel {
                    id: "race".into(),
                    from: "canal".into(),
                    to: "road".into(),
                    sill_y_m: 2.0,
                    area_m2: 0.01,
                    opening: 1.0,
                    discharge_coefficient: 0.65,
                    direction: Vec3::new(1.0, 0.0, 0.0),
                },
            },
            Op::RegisterRotor {
                channel: "race".into(),
                rotor,
                efficiency: 0.75,
            },
            source("canal", 500 * L, WaterSourceKind::Spring),
        ],
    );
    w
}

#[test]
fn hydraulic_work_tracks_measured_discharge_and_stalls_or_resumes() {
    let mut w = flowing_world();
    assert_eq!(w.rotor_state("mill").unwrap().0.rpm, 0.0);
    let old = liquid(&w, "canal");
    tx(&mut w, vec![advance(0.1)]);
    let flow = w.channel_flow("race").unwrap();
    let delivered = w.rotor_state("mill").unwrap().0;
    assert!((flow.volume_rate_m3_s - (old - liquid(&w, "canal")) as f64 / 1e8).abs() < 1e-12);
    assert!(delivered.torque_nm > 0.0 && delivered.rpm > 0.0 && delivered.shaft_work_j > 0.0);
    assert!(delivered.shaft_work_j <= delivered.hydraulic_power_w * 0.1);
    tx(
        &mut w,
        vec![
            Op::SetRotorJammed {
                id: "mill".into(),
                jammed: true,
            },
            advance(0.1),
        ],
    );
    assert_eq!(w.rotor_state("mill").unwrap().0.rpm, 0.0);
    assert_eq!(w.rotor_state("mill").unwrap().0.shaft_work_j, 0.0);
    assert!(w.channel_flow("race").unwrap().volume_rate_m3_s > 0.0);
    tx(
        &mut w,
        vec![
            Op::SetRotorJammed {
                id: "mill".into(),
                jammed: false,
            },
            advance(0.1),
        ],
    );
    assert!(w.rotor_state("mill").unwrap().0.rpm > 0.0);
    let held = liquid(&w, "canal");
    tx(
        &mut w,
        vec![
            Op::SetGate {
                id: "race".into(),
                opening: 0.0,
            },
            advance(10.0),
        ],
    );
    assert_eq!(w.channel_flow("race").unwrap().volume_rate_m3_s, 0.0);
    assert_eq!(liquid(&w, "canal"), held);
    assert_eq!(w.rotor_state("mill").unwrap().0.rpm, 0.0);
    tx(
        &mut w,
        vec![
            Op::SetGate {
                id: "race".into(),
                opening: 1.0,
            },
            advance(0.2),
        ],
    );
    assert!(w.rotor_state("mill").unwrap().0.shaft_power_w > 0.0);
    tx(
        &mut w,
        vec![
            Op::Breach {
                site: "canal".into(),
            },
            advance(10.0),
        ],
    );
    assert_eq!(w.rotor_state("mill").unwrap().0.rpm, 0.0);
}

#[test]
fn actual_depth_and_current_produce_buoyancy_and_relative_drag() {
    let mut w = flowing_world();
    let shape = RigidShape::Cylinder {
        radius: 0.04,
        half_height: 0.05,
    };
    let pose = RigidTransform::from_position([4.0, 0.02, 0.0]);
    let dry = w
        .body_impulse("road", &shape, &pose, &RigidVelocity::ZERO, 0.1)
        .unwrap();
    assert_eq!(dry.submerged_volume_m3, 0.0);
    tx(&mut w, vec![advance(0.8)]);
    let moving = w
        .body_impulse("road", &shape, &pose, &RigidVelocity::ZERO, 0.1)
        .unwrap();
    assert!(moving.submerged_volume_m3 > 0.0 && moving.buoyancy_ns[1] > 0.0);
    assert!(moving.drag_ns[0] > 0.0);
    let local = w.site_sample("road").unwrap().velocity;
    let matching = RigidVelocity::new([local.x.into(), 0.0, 0.0], [0.0; 3]);
    let neutral = w
        .body_impulse("road", &shape, &pose, &matching, 0.1)
        .unwrap();
    assert_eq!(neutral.drag_ns, [0.0; 3]);
    let air = RigidTransform::from_position([4.0, 20.0, 0.0]);
    assert_eq!(
        w.body_impulse("road", &shape, &air, &matching, 0.1)
            .unwrap()
            .submerged_volume_m3,
        0.0
    );
}

#[test]
fn dousing_and_boiling_publish_real_steam_and_cool_the_surface() {
    let mut w = FluidChemistryWorld::default();
    tx(
        &mut w,
        vec![
            register(terrain("fire", 0.0, 0.0)),
            register(terrain("well", 3.0, 0.0)),
            surface("fire", 1, "wood", 500.0, 100000.0),
            source("well", L, WaterSourceKind::Spring),
        ],
    );
    tx(
        &mut w,
        vec![transfer("well", "fire", L, TransferKind::Pour)],
    );
    let event = w
        .events_after(0)
        .iter()
        .find_map(|event| match &event.effect {
            FluidChemistryEffect::SurfaceWater { reaction, .. } if reaction.quenched => {
                Some(reaction)
            }
            _ => None,
        })
        .unwrap();
    assert!(event.steam_mg > 0);
    assert_eq!(event.steam_mg, w.budget().drained_sink_mg());
    assert_eq!(liquid(&w, "fire") + event.steam_mg, L);
    let state = w.surface_state(1).unwrap();
    assert!(state.temp_c < 101.0 && state.moisture_01 >= 0.35);
    let fuel = state.fuel_mg;
    tx(&mut w, vec![advance(0.1)]);
    assert_eq!(w.surface_state(1).unwrap().fuel_mg, fuel);
    tx(
        &mut w,
        vec![
            register(terrain("puddle", 8.0, 0.0)),
            surface("puddle", 2, "stone", 20.0, 0.0),
            source("puddle", 1_000, WaterSourceKind::Rain),
            Op::Heat {
                cell: 2,
                temperature_c: 400.0,
            },
        ],
    );
    assert_eq!(liquid(&w, "puddle"), 0);
}

#[test]
fn ice_returns_exact_mass_to_the_same_live_store() {
    let mut w = FluidChemistryWorld::default();
    tx(
        &mut w,
        vec![
            register(terrain("ice", 0.0, 0.0)),
            surface("ice", 1, "stone", -40.0, 0.0),
            source("ice", 5_000, WaterSourceKind::Rain),
            advance(1.0),
        ],
    );
    assert_eq!(w.budget().total_ice_mg(), 5_000);
    assert_eq!(liquid(&w, "ice"), 0);
    tx(
        &mut w,
        vec![
            Op::Heat {
                cell: 1,
                temperature_c: 80.0,
            },
            advance(1.0),
        ],
    );
    assert_eq!(w.budget().total_ice_mg(), 0);
    assert_eq!(liquid(&w, "ice"), 5_000);
    assert_eq!(w.budget().drained_sink_mg(), 0);
}

#[test]
fn wind_drives_a_contiguous_generation_and_moisture_conducts() {
    let mut w = FluidChemistryWorld::default();
    for (i, material, temperature, fuel) in [
        (1, "wood", 800.0, 20_000.0),
        (2, "cloth", 20.0, 20_000.0),
        (3, "grass", 20.0, 20_000.0),
        (4, "cloth", 20.0, 20_000.0),
        (5, "metal", 20.0, 0.0),
        (6, "stone", 20.0, 0.0),
        (7, "stone", 20.0, 0.0),
        (8, "oil", 350.0, 20_000.0),
    ] {
        let id = i.to_string();
        let x = match i {
            3 => -1.0,
            4 => 2.0,
            _ => i as f64 - 1.0,
        };
        tx(
            &mut w,
            vec![
                register(terrain(&id, x, 0.0)),
                surface(&id, i, material, temperature, fuel),
            ],
        );
    }
    tx(
        &mut w,
        vec![
            Op::ConnectSurfaces { a: 1, b: 2 },
            Op::ConnectSurfaces { a: 1, b: 3 },
            Op::ConnectSurfaces { a: 2, b: 4 },
            Op::ConnectSurfaces { a: 5, b: 6 },
            Op::ConnectSurfaces { a: 5, b: 7 },
            source("6", L, WaterSourceKind::Rain),
            source("8", L, WaterSourceKind::Rain),
            Op::Charge {
                cell: 5,
                volts: 100.0,
            },
            Op::Advance {
                dt_s: 0.45,
                weather: WeatherInput {
                    wind: [20.0, 0.0, 0.0],
                    ..Default::default()
                },
            },
        ],
    );
    assert!(w.surface_state(2).unwrap().fuel_mg < 20_000.0);
    assert_eq!(w.surface_state(3).unwrap().fuel_mg, 20_000.0);
    assert_eq!(w.surface_state(4).unwrap().fuel_mg, 20_000.0);
    assert!(w.surface_state(6).unwrap().charge_v > 0.0);
    assert_eq!(w.surface_state(7).unwrap().charge_v, 0.0);
    assert!(w.surface_state(8).unwrap().fuel_mg < 20_000.0);
    assert_eq!(liquid(&w, "8"), L);
}

#[test]
fn transaction_rollback_and_replay_preserve_the_observer_boundary() {
    let mut w = flowing_world();
    tx(&mut w, vec![advance(0.2)]);
    let snapshot = w.snapshot_json().unwrap();
    let cause = w.last_causal_id() + 1;
    let invalid = FluidTransaction {
        causal_id: cause,
        commands: vec![
            source("road", 100, WaterSourceKind::Spell),
            Op::Breach {
                site: "missing".into(),
            },
        ],
    };
    assert!(w.transact(invalid).is_err());
    assert_eq!(w.snapshot_json().unwrap(), snapshot);
    let mut restored = FluidChemistryWorld::restore_json(&snapshot).unwrap();
    let op = FluidTransaction {
        causal_id: cause,
        commands: vec![advance(0.3)],
    };
    assert_eq!(
        w.transact(op.clone()).unwrap(),
        restored.transact(op.clone()).unwrap()
    );
    assert_eq!(
        w.snapshot_json().unwrap(),
        restored.snapshot_json().unwrap()
    );
    assert!(restored.transact(op).is_err());
    assert!(w
        .events_after(0)
        .iter()
        .enumerate()
        .all(|(i, e)| e.cursor == i as u64 + 1));
}

#[test]
fn immediate_budget_moves_leave_unaccepted_mass_at_the_source() {
    let mut b = WaterBudgetLedger::new();
    b.register_store(WaterStore::new("from", LiquidKind::Water, 10).with_initial_mass_mg(8))
        .unwrap();
    b.register_store(WaterStore::new("to", LiquidKind::Water, 4))
        .unwrap();
    assert_eq!(b.move_liquid("from", "to", 8).unwrap(), 4);
    assert_eq!(b.move_liquid("from", "to", 8).unwrap(), 0);
    assert_eq!(b.get_store("from").unwrap().mass_mg, 4);
    assert!(b.move_liquid("from", "from", 1).is_err());
    assert!(b.validate_exact_mass().is_ok());
}

#[test]
fn catalog_spring_and_bucket_contact_use_the_same_water_store() {
    use seed_core::container_ports::{ContainerPortRig, ContainerPose};
    use seed_core::fluid_container::{FluidContainer, FluidKind, FluidSource};

    let catalog = FluidContainer::new("well", 600.0).with_volume_curve(vec![
        VolumeCurvePoint {
            height_meters: 0.0,
            volume_liters: 0.0,
        },
        VolumeCurvePoint {
            height_meters: 1.0,
            volume_liters: 600.0,
        },
    ]);
    let well =
        FluidSite::from_dry_catalog(&catalog, [10.0, 0.0, 0.0], [2.0, 2.0], 0.0, "road").unwrap();
    let mut world = FluidChemistryWorld::default();
    tx(
        &mut world,
        vec![
            register(terrain("road", 0.0, 0.0)),
            register(well),
            register(shell("bucket", 0.0, 8)),
            register(shell("trough", 0.0, 8)),
            Op::RegisterSpring {
                source: FluidSource {
                    id: "spring".into(),
                    target_container_id: "well".into(),
                    fluid_kind: FluidKind::Water,
                    flow_rate_lps: 60.0,
                    enabled: true,
                },
            },
            advance(10.0),
        ],
    );
    assert_eq!(liquid(&world, "well"), 600 * L);
    let mut rig = ContainerPortRig::new_bucket("bucket", 8.0, 1.0, 0.1, 0.3);
    let sample = |rig, position| Op::ContactTransfer {
        rig: Box::new(rig),
        pose: ContainerPose::from_position(position),
        source_site: Some("well".into()),
        receivers: Vec::new(),
        dt_s: 0.5,
    };
    tx(&mut world, vec![sample(rig.clone(), [30.0, 0.1, 0.0])]);
    assert_eq!(liquid(&world, "bucket"), 0);
    rig.set_lid_closed(true);
    tx(&mut world, vec![sample(rig.clone(), [10.0, 0.1, 0.0])]);
    assert_eq!(liquid(&world, "bucket"), 0);
    rig.set_lid_closed(false);
    tx(&mut world, vec![sample(rig.clone(), [10.0, 0.1, 0.0])]);
    assert_eq!(liquid(&world, "bucket"), 8 * L);
    assert_eq!(liquid(&world, "well"), 592 * L);
    tx(
        &mut world,
        vec![
            Op::SetSpringEnabled {
                id: "spring".into(),
                enabled: false,
            },
            Op::ContactTransfer {
                rig: Box::new(rig),
                pose: ContainerPose::from_axis_angle(
                    [0.0, 2.0, 0.0],
                    [0.0, 0.0, 1.0],
                    std::f64::consts::PI,
                ),
                source_site: None,
                receivers: vec!["trough".into()],
                dt_s: 2.0,
            },
            advance(1.0),
        ],
    );
    assert_eq!(liquid(&world, "bucket"), 0);
    assert_eq!(liquid(&world, "trough"), 8 * L);
    assert_eq!(world.budget().external_source_mg(), 600 * L);
}

#[test]
fn corrupt_checkpoint_cannot_restore_unbound_cells_or_mismatched_events() {
    let mut w = flowing_world();
    tx(&mut w, vec![advance(0.2)]);
    let mut snapshot: serde_json::Value =
        serde_json::from_str(&w.snapshot_json().unwrap()).unwrap();
    snapshot["events"][0]["cursor"] = serde_json::json!(0);
    assert!(FluidChemistryWorld::restore_json(&snapshot.to_string()).is_err());
    snapshot["events"][0]["cursor"] = serde_json::json!(1);
    snapshot["front"]["frontier_current"] = serde_json::json!([900]);
    assert!(FluidChemistryWorld::restore_json(&snapshot.to_string()).is_err());
}

#[test]
fn wheel_blade_orientation_and_energy_bound_hold_across_reverse_flow() {
    use seed_core::hydro::ChannelFlow;
    let mut rotor = HydroRotor::new_undershot("wheel", 1.0, 0.4, 2.0, 0.2);
    rotor.load_torque_nm = 3.0;
    let flow = |velocity_m_s| ChannelFlow {
        volume_rate_m3_s: 0.08,
        head_m: 0.3,
        velocity_m_s,
    };
    let across_axis = rotor.step_channel(flow(Vec3::new(0.0, 0.0, 1.0)), 0.8, false, 0.1);
    assert_eq!(across_axis.torque_nm, 0.0);
    assert_eq!(across_axis.rpm, 0.0);
    let mut supplied_j = 0.0;
    let mut delivered_j = 0.0;
    for direction in [1.0, -1.0] {
        for _ in 0..100 {
            let out = rotor.step_channel(flow(Vec3::new(direction, 0.0, 0.0)), 0.8, false, 0.1);
            supplied_j += out.hydraulic_power_w * 0.8 * 0.1;
            delivered_j += out.shaft_work_j;
            assert!(delivered_j + rotor.rotational_energy_j() <= supplied_j + 1e-6);
        }
        assert_eq!(rotor.angular_velocity_rad_s.signum(), direction);
    }
}

#[test]
fn thawed_water_exits_a_breached_shell_into_the_bound_road_surface() {
    let mut w = FluidChemistryWorld::default();
    tx(
        &mut w,
        vec![
            register(terrain("road", 0.0, 0.0)),
            register(shell("vessel", 1.0, 1)),
            surface("road", 1, "stone", 20.0, 0.0),
            surface("vessel", 2, "stone", -40.0, 0.0),
            source("vessel", 1_000, WaterSourceKind::Rain),
            advance(1.0),
        ],
    );
    assert_eq!(w.budget().total_ice_mg(), 1_000);
    tx(
        &mut w,
        vec![
            Op::Breach {
                site: "vessel".into(),
            },
            Op::Heat {
                cell: 2,
                temperature_c: 50.0,
            },
            advance(1.0),
        ],
    );
    assert_eq!(w.budget().total_ice_mg(), 0);
    assert_eq!(liquid(&w, "vessel"), 0);
    assert_eq!(liquid(&w, "road"), 1_000);
    assert!(w.surface_state(1).unwrap().moisture_01 > 0.0);
}
