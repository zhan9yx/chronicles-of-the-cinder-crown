//! Integration test suite for `seed_core`:
//! - `.cvox` v1 round-trip and bad CRC32 rejection
//! - Sparse 16x16x16 bricks and 3D greedy box-merging colliders
//! - Watertight 3D BFS cavity flood-fill and 3D occupancy/SDF export
//! - 60-second (3600-step) fluid ledger mass conservation (< 1e-6)
//! - Bucket scoop -> trough pour -> overflow flow
//! - Hydro rotor monotonic speed with flow/gate opening and deceleration on close
//! - Elemental chemistry (burn, steam extinguish, freeze, thaw, electrical conduction)
//! - Loading `docs/architecture_research/semantic_material_table.json` and
//!   replaying `fixtures/golden/fluid_container_ref.json`

use seed_core::chemistry::{ChemistryEvent, ChemistryNode, ChemistryWorld};
use seed_core::cvox::{
    CvoxError, CvoxModel, CvoxPaletteEntry, CVOX_HEADER_BYTES, CVOX_MAGIC, CVOX_VERSION_V1,
    parse_header,
};
use seed_core::fluid_container::{
    FluidContainer, FluidKind, FluidLedger, FluidSink, FluidSource, VolumeCurvePoint,
};
use seed_core::golden_replay::{
    FluidContainerFixture, replay_fluid_container_fixture, verify_fluid_container_fixture,
};
use seed_core::hydro::{HydroGate, HydroRotor, Vec3};
use seed_core::material::SemanticMaterialTable;
use seed_core::voxel_field::{VoxelCell, VoxelField};
use std::collections::BTreeMap;
use std::path::Path;

#[test]
fn cvox_v1_round_trip_and_bad_crc_rejection() {
    // Palette entries are 1-based in .cvox v1 (0 = empty air, 1..=palette.len()).
    let palette = vec![
        CvoxPaletteEntry {
            r: 130,
            g: 132,
            b: 140,
            flags: 1,
            semantic_material_id: 1,
        },
        CvoxPaletteEntry {
            r: 148,
            g: 102,
            b: 58,
            flags: 2,
            semantic_material_id: 2,
        },
    ];

    let dim_x = 4u32;
    let dim_y = 3u32;
    let dim_z = 2u32;
    let mut voxels = vec![0u32; (dim_x * dim_y * dim_z) as usize];
    for y in 0..dim_y {
        for z in 0..dim_z {
            for x in 0..dim_x {
                let idx = (y * (dim_x * dim_z) + z * dim_x + x) as usize;
                voxels[idx] = if y == 0 {
                    1
                } else if x == 0 || x == dim_x - 1 {
                    2
                } else {
                    0
                };
            }
        }
    }

    let model = CvoxModel {
        flags: 0x0003,
        dim_x,
        dim_y,
        dim_z,
        voxel_size_meters: 0.125,
        palette,
        voxels,
    };

    let encoded = model.encode().expect("encode valid .cvox model");
    assert!(encoded.len() > CVOX_HEADER_BYTES);
    assert_eq!(&encoded[0..4], &CVOX_MAGIC);

    let header = parse_header(&encoded).expect("parse header");
    assert_eq!(header.version, CVOX_VERSION_V1);
    assert_eq!(header.dim_x, dim_x);
    assert_eq!(header.dim_y, dim_y);
    assert_eq!(header.dim_z, dim_z);
    assert_eq!(header.palette_count, 2);
    assert_eq!(header.semantic_count, 2);

    let decoded = CvoxModel::decode(&encoded).expect("decode valid .cvox bytes");
    assert_eq!(decoded, model);
    assert_eq!(decoded.get_palette_index(0, 0, 0), Some(1));
    assert_eq!(
        decoded.get_palette_entry(0, 0, 0).map(|e| e.semantic_material_id),
        Some(1)
    );
    assert_eq!(
        decoded.get_palette_entry(0, 1, 0).map(|e| e.semantic_material_id),
        Some(2)
    );
    assert_eq!(decoded.get_palette_index(1, 1, 0), Some(0));
    assert_eq!(decoded.get_palette_entry(1, 1, 0), None);

    // Verify real JS-exported spike .cvox decodes cleanly with 1-based palette indices.
    let spike_cvox_path = Path::new(env!("CARGO_MANIFEST_DIR"))
        .join("..")
        .join("..")
        .join("godot")
        .join("assets")
        .join("spike")
        .join("c4_ca_furn_basalt_quenching_oil_trough.cvox");
    if spike_cvox_path.exists() {
        let spike_model = CvoxModel::from_file(&spike_cvox_path).expect("decode spike .cvox");
        let spike_field = VoxelField::from_cvox(&spike_model, 0);
        assert!(spike_field.solid_voxel_count() > 0);
    }

    // Flip a bit in the payload and verify CRC32 rejection.
    let mut corrupted = encoded.clone();
    let last_idx = corrupted.len() - 1;
    corrupted[last_idx] ^= 0x01;
    let err = CvoxModel::decode(&corrupted).expect_err("corrupted CRC must fail");
    assert!(matches!(err, CvoxError::CrcMismatch { .. }));
}

#[test]
fn sparse_bricks_and_greedy_box_colliders() {
    let mut field = VoxelField::new(0.25);

    // Build a 2x2x2 cube crossing negative/positive brick boundary around (0, 0, 0).
    for y in -1..=0 {
        for z in -1..=0 {
            for x in -1..=0 {
                field.set_voxel(x, y, z, VoxelCell::solid(1, 1));
            }
        }
    }
    assert_eq!(field.solid_voxel_count(), 8);
    assert!(field.brick_count() >= 4);

    let boxes = field.build_greedy_colliders();
    assert_eq!(boxes.len(), 1, "2x2x2 solid cube should merge into 1 box");
    assert_eq!(boxes[0].min_voxel, [-1, -1, -1]);
    assert_eq!(boxes[0].max_voxel_exclusive, [1, 1, 1]);
    assert!((boxes[0].size_meters[0] - 0.5).abs() < 1e-6);

    // Add a protruding arm along +X to form an L-shape (X-first 3D greedy yields 3 disjoint boxes, 10 voxels total).
    field.set_voxel(1, -1, -1, VoxelCell::solid(1, 1));
    field.set_voxel(2, -1, -1, VoxelCell::solid(1, 1));
    let l_boxes = field.build_greedy_colliders();
    assert!(l_boxes.len() <= 3, "L-shape should merge into <= 3 boxes, got {}", l_boxes.len());
    let total_voxels: i32 = l_boxes
        .iter()
        .map(|b| {
            (b.max_voxel_exclusive[0] - b.min_voxel[0])
                * (b.max_voxel_exclusive[1] - b.min_voxel[1])
                * (b.max_voxel_exclusive[2] - b.min_voxel[2])
        })
        .sum();
    assert_eq!(total_voxels, 10, "greedy colliders must cover exact 10 solid voxels");
}

#[test]
fn watertight_bfs_and_occupancy_sdf_export() {
    let mut trough = VoxelField::new(0.1);

    // Construct a 5x4x5 stone trough: floor at y=0, walls at x=0|4 or z=0|4 for y=1..=3.
    // Interior cavity is x=1..=3, z=1..=3, y=1..=3 => 3*3*3 = 27 voxels = 27 liters.
    for x in 0..=4 {
        for z in 0..=4 {
            trough.set_voxel(x, 0, z, VoxelCell::solid(1, 1));
        }
    }
    for y in 1..=3 {
        for x in 0..=4 {
            for z in 0..=4 {
                if x == 0 || x == 4 || z == 0 || z == 4 {
                    trough.set_voxel(x, y, z, VoxelCell::solid(1, 1));
                }
            }
        }
    }

    let report = trough.check_watertight([2, 1, 2], 3);
    assert!(report.is_watertight);
    assert!(report.reached_rim);
    assert_eq!(report.leak_point, None);
    assert_eq!(report.cavity_voxel_count, 27);
    // 0.1_f32 is ~0.10000000149, so 27 * (0.1_f32^3) * 1000 ~= 27.00000121.
    assert!((report.cavity_volume_liters - 27.0).abs() < 1e-4);

    // Export 3D occupancy/SDF grid covering the trough.
    let sdf = trough.export_occupancy_sdf([0.0, 0.0, 0.0], [5, 4, 5], 0.1);
    assert_eq!(sdf.len(), 5 * 4 * 5);
    // Floor cell (0,0,0) is solid -> <= 127; interior air (2,2,2) is air -> >= 128.
    let floor_idx = 0;
    let air_idx = 2 * (5 * 5) + 2 * 5 + 2;
    assert!(sdf[floor_idx] <= 127);
    assert!(sdf[air_idx] >= 128);

    // Punch a hole in the bottom floor and confirm leak detection.
    trough.set_voxel(2, 0, 2, VoxelCell::empty());
    let leaked = trough.check_watertight([2, 1, 2], 3);
    assert!(!leaked.is_watertight);
    assert!(leaked.leak_point.is_some());
}

#[test]
fn fluid_ledger_60s_3600_steps_mass_conservation() {
    let mut ledger = FluidLedger::new();
    let trough = FluidContainer::new("stone_trough", 50.0).with_volume_curve(vec![
        VolumeCurvePoint {
            height_meters: 0.0,
            volume_liters: 0.0,
        },
        VolumeCurvePoint {
            height_meters: 0.5,
            volume_liters: 50.0,
        },
    ]);
    ledger.register_container(trough).expect("register trough");

    ledger.register_source(FluidSource {
        id: "spring_1".to_string(),
        target_container_id: "stone_trough".to_string(),
        fluid_kind: FluidKind::Water,
        flow_rate_lps: 2.5,
        enabled: true,
    });
    ledger.register_sink(FluidSink {
        id: "drain_1".to_string(),
        source_container_id: "stone_trough".to_string(),
        max_drain_rate_lps: 0.75,
        enabled: true,
    });

    let dt = 1.0 / 60.0;
    for _ in 0..3600 {
        ledger
            .step_sources_and_overflow(dt)
            .expect("step fluid ledger");
    }

    let err = ledger.mass_conservation_error();
    assert!(
        err < 1e-6,
        "mass conservation error over 3600 steps must be < 1e-6, got {err}"
    );
    assert!(ledger.overflow_liters() > 0.0);
    assert!(ledger.drained_liters() > 0.0);
    let container = ledger.get_container("stone_trough").expect("trough exists");
    assert!(container.surface_height_meters() > 0.49);
}

#[test]
fn bucket_scoop_pour_and_overflow_chain() {
    let mut ledger = FluidLedger::new();
    ledger
        .register_container(FluidContainer::new("well", 200.0))
        .expect("register well");
    ledger
        .register_container(FluidContainer::new("bucket", 10.0))
        .expect("register bucket");
    ledger
        .register_container(FluidContainer::new("trough", 12.0))
        .expect("register trough");

    ledger
        .fill("well", 100.0, FluidKind::Water)
        .expect("fill well");

    // Scoop 10L into bucket, pour 10L into trough.
    let s1 = ledger.scoop("well", "bucket", 10.0).expect("scoop 1");
    assert!((s1.accepted_by_target_liters - 10.0).abs() < 1e-9);
    let p1 = ledger.pour("bucket", "trough", 10.0).expect("pour 1");
    assert!((p1.accepted_by_target_liters - 10.0).abs() < 1e-9);
    assert!((p1.overflow_liters - 0.0).abs() < 1e-9);

    // Scoop another 10L and pour into trough (capacity 12L -> 2L accepted, 8L overflow).
    ledger.scoop("well", "bucket", 10.0).expect("scoop 2");
    let p2 = ledger.pour("bucket", "trough", 10.0).expect("pour 2");
    assert!((p2.accepted_by_target_liters - 2.0).abs() < 1e-9);
    assert!((p2.overflow_liters - 8.0).abs() < 1e-9);

    assert!((ledger.overflow_liters() - 8.0).abs() < 1e-9);
    assert!(ledger.mass_conservation_error() < 1e-9);
}

#[test]
fn hydro_rotor_monotonic_with_flow_and_decelerates_when_gate_closes() {
    let max_flow = Vec3::new(3.0, 0.0, 0.0);
    let openings = [0.25f32, 0.5, 0.75, 1.0];
    let mut steady_speeds = Vec::new();

    for &opening in &openings {
        let gate = HydroGate::new("sluice", 120.0, opening);
        let mut rotor = HydroRotor::new_undershot("mill_wheel", 1.2, 0.35, 8.0, 25.0);
        let flow = gate.effective_flow_velocity(max_flow);
        for _ in 0..600 {
            rotor.step_from_flow(flow, 1.0 / 60.0);
        }
        steady_speeds.push(rotor.angular_velocity_rad_s);
    }

    for pair in steady_speeds.windows(2) {
        assert!(
            pair[1] > pair[0],
            "steady rotor speed must strictly increase with gate opening: {:?}",
            steady_speeds
        );
    }

    // Spin up at full opening, then close the gate and verify deceleration.
    let mut gate = HydroGate::new("sluice", 120.0, 1.0);
    let mut rotor = HydroRotor::new_undershot("mill_wheel", 1.2, 0.35, 8.0, 25.0);
    for _ in 0..300 {
        rotor.step_from_flow(gate.effective_flow_velocity(max_flow), 1.0 / 60.0);
    }
    let peak_omega = rotor.angular_velocity_rad_s;
    assert!(peak_omega > 0.5);
    assert!(rotor.last_power_watts > 0.0);

    gate.set_opening(0.0);
    for _ in 0..600 {
        rotor.step_from_flow(gate.effective_flow_velocity(max_flow), 1.0 / 60.0);
    }
    assert!(
        rotor.angular_velocity_rad_s < peak_omega * 0.05,
        "closing gate should decelerate rotor: peak={peak_omega}, final={}",
        rotor.angular_velocity_rad_s
    );
}

#[test]
fn chemistry_burn_extinguish_freeze_thaw_and_conduct() {
    let materials = SemanticMaterialTable::builtin_defaults();
    let wood_id = materials.resolve_key("timber").expect("wood alias").id;
    let iron_id = materials.resolve_key("steel").expect("iron alias").id;
    let water_id = materials.resolve_key("water").expect("water").id;

    let mut world = ChemistryWorld::new(20.0);
    world.add_node(ChemistryNode::new("plank", wood_id));
    world.add_node(ChemistryNode::new("puddle", water_id));
    world.add_node(ChemistryNode::new("gate_bar", iron_id));
    world.add_node(ChemistryNode::new("dry_beam", wood_id));

    // Fire ignites dry wood.
    let burn_events = world.apply_fire("plank", 420.0, &materials);
    assert!(burn_events
        .iter()
        .any(|e| matches!(e, ChemistryEvent::Ignited { node_id, .. } if node_id == "plank")));
    assert!(world.get_node("plank").expect("plank").state.burning);

    // Water extinguishes burning wood and emits steam.
    let steam_events = world.apply_water("plank", 0.8, 18.0, &materials);
    assert!(steam_events
        .iter()
        .any(|e| matches!(e, ChemistryEvent::ExtinguishedWithSteam { node_id, .. } if node_id == "plank")));
    assert!(!world.get_node("plank").expect("plank").state.burning);

    // Sub-zero cold freezes water, then fire thaws it.
    let freeze_events = world.apply_cold("puddle", -12.0, &materials);
    assert!(freeze_events
        .iter()
        .any(|e| matches!(e, ChemistryEvent::Frozen { node_id } if node_id == "puddle")));
    assert!(world.get_node("puddle").expect("puddle").state.frozen);

    let thaw_events = world.apply_fire("puddle", 180.0, &materials);
    assert!(thaw_events
        .iter()
        .any(|e| matches!(e, ChemistryEvent::Thawed { node_id } if node_id == "puddle")));
    assert!(!world.get_node("puddle").expect("puddle").state.frozen);

    // Electricity propagates from puddle -> iron bar -> wet plank, but not dry beam.
    let mut adjacency = BTreeMap::new();
    adjacency.insert("puddle".to_string(), vec!["gate_bar".to_string()]);
    adjacency.insert(
        "gate_bar".to_string(),
        vec!["plank".to_string(), "dry_beam".to_string()],
    );

    let elec_events = world.propagate_electricity("puddle", &adjacency, &materials);
    assert!(elec_events.len() >= 2);
    assert!(world.get_node("gate_bar").expect("iron").state.electrified);
    assert!(world.get_node("plank").expect("wet plank").state.electrified);
    assert!(!world.get_node("dry_beam").expect("dry wood").state.electrified);
}

#[test]
fn semantic_material_table_disk_file_loads_cleanly() {
    let table_path = Path::new(env!("CARGO_MANIFEST_DIR"))
        .join("..")
        .join("..")
        .join("docs")
        .join("architecture_research")
        .join("semantic_material_table.json");
    if table_path.exists() {
        let table =
            SemanticMaterialTable::from_file(&table_path).expect("parse semantic_material_table.json");
        assert!(table.schema_version >= 1);
        assert!(!table.materials.is_empty());
        assert!(table.resolve_key("stone").is_some());
    }
}

#[test]
fn golden_replay_fluid_container_ref() {
    // 1. Always verify full contract against an inline single-case fixture.
    let inline_json = r#"{
        "schemaVersion": 1,
        "name": "inline_fluid_container_contract",
        "containers": [
            { "id": "well", "capacityLiters": 50.0, "initialVolumeLiters": 0.0, "fluidKind": "water" },
            { "id": "trough", "capacityLiters": 20.0, "initialVolumeLiters": 0.0, "fluidKind": "water" }
        ],
        "steps": [
            { "op": "fill", "container": "well", "liters": 30.0, "fluidKind": "water" },
            { "op": "pour", "from": "well", "to": "trough", "liters": 25.0 },
            { "op": "drain", "container": "trough", "liters": 4.0 },
            { "op": "evaporate", "container": "trough", "liters": 1.0 },
            { "op": "freeze", "container": "trough", "liters": 6.0 },
            { "op": "thaw", "container": "trough", "liters": 2.0 }
        ],
        "expected": {
            "finalVolumes": { "well": 5.0, "trough": 11.0 },
            "overflowLiters": 5.0,
            "drainedLiters": 4.0,
            "evaporatedLiters": 1.0,
            "frozenLiters": 4.0,
            "massConservationError": 1e-6
        }
    }"#;
    let inline_fixture: FluidContainerFixture =
        serde_json::from_str(inline_json).expect("parse inline golden fixture");
    let inline_report =
        replay_fluid_container_fixture(&inline_fixture).expect("inline golden replay should pass");
    assert!(inline_report.mass_conservation_error < 1e-6);

    // 2. Replay the real fixtures/golden/fluid_container_ref.json suite from disk.
    let fixture_path = Path::new(env!("CARGO_MANIFEST_DIR"))
        .join("fixtures")
        .join("golden")
        .join("fluid_container_ref.json");
    assert!(
        fixture_path.exists(),
        "expected golden fixture at {}",
        fixture_path.display()
    );
    let reports = verify_fluid_container_fixture(&fixture_path)
        .expect("disk fluid_container_ref.json golden replay must pass");
    assert!(!reports.is_empty());
    for report in reports {
        assert!(
            report.mass_conservation_error < 1e-6,
            "case {} exceeded mass conservation tolerance: {}",
            report.case_id,
            report.mass_conservation_error
        );
    }
}
