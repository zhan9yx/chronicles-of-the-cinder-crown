//! Seat 212A acceptance tests: real chemistry, material properties, fire front,
//! surface state, idempotency, neighbor-order commutativity, and M0/M1 compatibility.

use seed_core::chemistry::{
    ChemistryEvent, ChemistryNode, ChemistryWorld, ReactionKind, react,
};
use seed_core::fire_front::FireFrontGrid;
use seed_core::material::{MaterialRegistry, SemanticMaterialTable};
use seed_core::surface_state::{SurfaceCellState, WeatherInput};
use std::collections::BTreeMap;
use std::path::Path;

#[test]
fn material_registry_covers_all_32_semantic_materials_including_30_31_32() {
    let reg = MaterialRegistry::builtin_32();
    assert_eq!(reg.len(), 32);

    let cornea = reg.get(30).expect("id 30 eye_cornea");
    assert_eq!(cornea.key, "eye_cornea");
    let eyelid = reg.get(31).expect("id 31 eyelid_skin");
    assert_eq!(eyelid.key, "eyelid_skin");
    let skin = reg.get(32).expect("id 32 skin_living");
    assert_eq!(skin.key, "skin_living");

    let oil = reg.resolve("oil").expect("oil");
    assert_eq!(oil.id, 20);
    assert!(oil.density_kg_m3 < 1000.0);
    assert!(oil.oil_floating_density);
    assert!(oil.is_hydrocarbon_oil);
    assert!(reg.is_oil_floating_on_water(oil.id));

    let grass = reg.resolve("grass").expect("grass alias -> foliage");
    assert_eq!(grass.id, 22);
    assert_eq!(grass.key, "foliage");

    let table_path = Path::new(env!("CARGO_MANIFEST_DIR"))
        .join("..")
        .join("..")
        .join("docs")
        .join("architecture_research")
        .join("semantic_material_table.json");
    if table_path.exists() {
        let from_disk = MaterialRegistry::from_file(&table_path).expect("load disk table");
        assert_eq!(from_disk.len(), 33);
        assert_eq!(from_disk.get(30).expect("disk 30").key, "eye_cornea");
        assert_eq!(from_disk.get(31).expect("disk 31").key, "eyelid_skin");
        assert_eq!(from_disk.get(32).expect("disk 32").key, "skin_living");
        assert_eq!(from_disk.get(33).expect("disk 33").key, "eye_luminous");
    }
}

#[test]
fn wet_wood_is_flame_retardant_while_dry_wood_ignites() {
    let reg = MaterialRegistry::builtin_32();
    let wood_id = reg.resolve("timber").expect("timber").id;
    let weather = WeatherInput::default();

    let hot_ember = SurfaceCellState::new(1, wood_id, 620.0, 5000.0);

    let mut wet_wood = SurfaceCellState::new(2, wood_id, 40.0, 2000.0);
    wet_wood.moisture_01 = 0.85;

    let dry_wood = SurfaceCellState::new(3, wood_id, 40.0, 2000.0);

    let mut wet_cur = wet_wood;
    let mut dry_cur = dry_wood;
    let mut wet_evap_total = 0.0;
    let mut wet_ignited_early = false;
    let mut dry_ignited = false;

    for step in 1..=3u64 {
        let wd = react(&wet_cur, &[hot_ember], &weather, &reg, 1.0, step);
        wet_evap_total += wd.water_evaporated_mg;
        if wd.ignited {
            wet_ignited_early = true;
        }
        wet_cur = wd.next_state;

        let dd = react(&dry_cur, &[hot_ember], &weather, &reg, 1.0, step);
        if dd.ignited {
            dry_ignited = true;
        }
        dry_cur = dd.next_state;
    }

    assert!(dry_ignited, "dry wood should ignite rapidly next to 620 C fire");
    assert!(!wet_ignited_early, "wet wood must resist ignition while moisture boils off");
    assert!(wet_evap_total > 0.0, "wet wood must evaporate moisture first");
    assert!(wet_cur.temp_c <= 110.0, "wet wood temp must stay pinned near boiling");
}

#[test]
fn dry_grass_ignites_and_spreads_rapidly_across_fire_front() {
    let reg = MaterialRegistry::builtin_32();
    let grass_id = reg.resolve("grass").expect("grass").id;
    let weather = WeatherInput {
        ambient_temp_c: 28.0,
        wind: [4.0, 0.0, 0.0],
        rain_rate_m_s: 0.0,
        humidity_01: 0.2,
    };

    let mut grid = FireFrontGrid::new();
    grid.insert_cell(SurfaceCellState::new(1, grass_id, 380.0, 1200.0));
    grid.insert_cell(SurfaceCellState::new(2, grass_id, 28.0, 1200.0));
    grid.insert_cell(SurfaceCellState::new(3, grass_id, 28.0, 1200.0));
    grid.connect_undirected(1, 2);
    grid.connect_undirected(2, 3);
    grid.seed_frontier(&[1]);

    let mut cell2_ignited = false;
    let mut cell3_ignited = false;

    for step in 1..=8u64 {
        let wave = grid.step_wave(&weather, &reg, 1.0, step);
        for d in &wave.deltas {
            if d.cell_id == 2 && d.ignited {
                cell2_ignited = true;
            }
            if d.cell_id == 3 && d.ignited {
                cell3_ignited = true;
            }
        }
    }

    assert!(cell2_ignited, "fire front must spread to grass cell 2");
    assert!(cell3_ignited, "fire front must spread to grass cell 3");
    assert!(grid.ledger().total_fuel_consumed_mg > 0.0);
    assert!(grid.ledger().total_heat_released_j > 0.0);
}

#[test]
fn oil_on_water_burns_floating_until_fuel_depletes() {
    let reg = MaterialRegistry::builtin_32();
    let water_id = reg.resolve("water").expect("water").id;
    let weather = WeatherInput::default();

    let mut cell = SurfaceCellState::new(10, water_id, 220.0, 0.0);
    cell.moisture_01 = 1.0;
    cell.oil_film_mg = 450.0;

    let mut burned_steps = 0u32;
    let mut total_oil_burned = 0.0;
    let mut total_heat = 0.0;

    for step in 1..=10u64 {
        let delta = react(&cell, &[], &weather, &reg, 1.0, step);
        if delta.oil_burning {
            burned_steps += 1;
            assert!(!delta.quenched, "floating oil must not be quenched by water");
            assert!(delta.triggered_rules.contains(&ReactionKind::OilFloatingBurn));
        }
        total_oil_burned += delta.oil_consumed_mg;
        total_heat += delta.heat_released_j;
        cell = delta.next_state;
    }

    assert!(burned_steps >= 2, "oil film should sustain burning across steps");
    assert!((total_oil_burned - 450.0).abs() < 1e-3, "entire 450 mg oil film should burn");
    assert_eq!(cell.oil_film_mg, 0.0, "oil film must deplete to 0");
    assert!(total_heat > 18_000.0, "450 mg * 42 J/mg = 18,900 J expected");

    // Once oil is depleted, next step must produce 0 combustion energy.
    let after = react(&cell, &[], &weather, &reg, 1.0, 11);
    assert!(!after.oil_burning);
    assert_eq!(after.heat_released_j, 0.0);
}

#[test]
fn water_electrical_conduction_chain_and_insulator_stop() {
    let reg = MaterialRegistry::builtin_32();
    let water_id = reg.resolve("water").expect("water").id;
    let stone_id = reg.resolve("stone").expect("stone").id;
    let weather = WeatherInput::default();

    let mut grid = FireFrontGrid::new();
    let mut src = SurfaceCellState::new(10, water_id, 20.0, 0.0);
    src.moisture_01 = 1.0;
    src.charge_v = 240.0;

    let mut w1 = SurfaceCellState::new(11, water_id, 20.0, 0.0);
    w1.moisture_01 = 1.0;
    let mut w2 = SurfaceCellState::new(12, water_id, 20.0, 0.0);
    w2.moisture_01 = 1.0;
    let insulator = SurfaceCellState::new(13, stone_id, 20.0, 0.0);

    grid.insert_cell(src);
    grid.insert_cell(w1);
    grid.insert_cell(w2);
    grid.insert_cell(insulator);
    grid.connect_undirected(10, 11);
    grid.connect_undirected(11, 12);
    grid.connect_undirected(12, 13);
    grid.seed_frontier(&[10]);

    for step in 1..=3u64 {
        let wave = grid.step_wave(&weather, &reg, 0.5, step);
        // Each cell evaluated at most once per wave -> no feedback loops.
        assert!(wave.processed_cells.len() <= 4);
    }

    assert!(grid.cell(11).expect("w1").charge_v > 50.0);
    assert!(grid.cell(12).expect("w2").charge_v > 25.0);
    assert_eq!(grid.cell(13).expect("stone").charge_v, 0.0);
}

#[test]
fn ice_bridge_freezes_in_subzero_weather_and_melts_when_warmed() {
    let reg = MaterialRegistry::builtin_32();
    let water_id = reg.resolve("water").expect("water").id;

    let freezing_wx = WeatherInput {
        ambient_temp_c: -20.0,
        wind: [2.0, 0.0, 0.0],
        rain_rate_m_s: 0.0,
        humidity_01: 0.6,
    };
    let warming_wx = WeatherInput {
        ambient_temp_c: 30.0,
        wind: [1.0, 0.0, 0.0],
        rain_rate_m_s: 0.0,
        humidity_01: 0.4,
    };

    let mut cell = SurfaceCellState::new(50, water_id, -2.0, 0.0);
    cell.moisture_01 = 1.0;

    for step in 1..=5u64 {
        let d = react(&cell, &[], &freezing_wx, &reg, 1.0, step);
        cell = d.next_state;
    }
    let peak_ice = cell.ice_thickness_m;
    assert!(peak_ice > 0.05, "water must form an ice bridge in sub-zero weather");

    for step in 6..=15u64 {
        let d = react(&cell, &[], &warming_wx, &reg, 1.0, step);
        cell = d.next_state;
    }
    assert!(cell.ice_thickness_m < peak_ice, "ice bridge must melt when warmed");
    assert!(cell.moisture_01 > 0.0, "melting ice must restore surface moisture");
}

#[test]
fn repeated_causal_id_and_zero_dt_create_zero_energy() {
    let reg = MaterialRegistry::builtin_32();
    let grass_id = reg.resolve("grass").expect("grass").id;
    let weather = WeatherInput::default();

    let burning_grass = SurfaceCellState::new(7, grass_id, 350.0, 1000.0);

    let first = react(&burning_grass, &[], &weather, &reg, 1.0, 42);
    assert!(!first.idempotent_noop);
    assert!(first.heat_released_j > 0.0);
    assert!(first.fuel_consumed_mg > 0.0);

    // Repeating the same causal_id on the updated cell must be a strict 0-energy no-op.
    let repeated = react(&first.next_state, &[], &weather, &reg, 1.0, 42);
    assert!(repeated.idempotent_noop);
    assert_eq!(repeated.heat_released_j, 0.0);
    assert_eq!(repeated.fuel_consumed_mg, 0.0);
    assert_eq!(repeated.oil_consumed_mg, 0.0);
    assert_eq!(repeated.water_evaporated_mg, 0.0);
    assert_eq!(repeated.next_state, first.next_state);

    // Zero dt must also produce 0 energy.
    let zero_dt = react(&first.next_state, &[], &weather, &reg, 0.0, 43);
    assert!(zero_dt.idempotent_noop);
    assert_eq!(zero_dt.heat_released_j, 0.0);
    assert_eq!(zero_dt.fuel_consumed_mg, 0.0);
}

#[test]
fn reversed_neighbor_order_produces_bit_identical_delta_and_wave() {
    let reg = MaterialRegistry::builtin_32();
    let wood_id = reg.resolve("timber").expect("timber").id;
    let water_id = reg.resolve("water").expect("water").id;
    let iron_id = reg.resolve("iron").expect("iron").id;
    let weather = WeatherInput {
        ambient_temp_c: 22.0,
        wind: [3.0, 0.0, -1.5],
        rain_rate_m_s: 0.0,
        humidity_01: 0.45,
    };

    let mut target = SurfaceCellState::new(100, wood_id, 180.0, 2000.0);
    target.moisture_01 = 0.2;

    let n1 = SurfaceCellState::new(101, wood_id, 520.0, 1500.0);
    let mut n2 = SurfaceCellState::new(102, water_id, 15.0, 0.0);
    n2.moisture_01 = 1.0;
    n2.charge_v = 120.0;
    let mut n3 = SurfaceCellState::new(103, iron_id, 310.0, 0.0);
    n3.charge_v = 200.0;
    let n4 = SurfaceCellState::new(104, wood_id, 40.0, 800.0);

    let forward = react(&target, &[n1, n2, n3, n4], &weather, &reg, 0.5, 99);
    let reversed = react(&target, &[n4, n3, n2, n1], &weather, &reg, 0.5, 99);
    assert_eq!(forward, reversed, "reversing neighbors must yield bit-identical ReactionDelta");

    // Also verify FireFrontGrid wave invariance with reversed adjacency order.
    let mut grid_a = FireFrontGrid::new();
    let mut grid_b = FireFrontGrid::new();
    for c in [target, n1, n2, n3, n4] {
        grid_a.insert_cell(c);
        grid_b.insert_cell(c);
    }
    grid_a.set_neighbors(100, vec![101, 102, 103, 104]);
    grid_b.set_neighbors(100, vec![104, 103, 102, 101]);
    grid_a.seed_frontier(&[100, 101]);
    grid_b.seed_frontier(&[101, 100]);

    let wave_a = grid_a.step_wave(&weather, &reg, 0.5, 1001);
    let wave_b = grid_b.step_wave(&weather, &reg, 0.5, 1001);
    assert_eq!(wave_a, wave_b, "reversed grid adjacency must yield bit-identical FrontWaveStep");
}

#[test]
fn legacy_m0_m1_chemistry_world_remains_100_percent_compatible() {
    let materials = SemanticMaterialTable::builtin_defaults();
    let wood_id = materials.resolve_key("timber").expect("wood").id;
    let water_id = materials.resolve_key("water").expect("water").id;
    let iron_id = materials.resolve_key("steel").expect("iron").id;

    let mut world = ChemistryWorld::new(20.0);
    world.add_node(ChemistryNode::new("plank", wood_id));
    world.add_node(ChemistryNode::new("puddle", water_id));
    world.add_node(ChemistryNode::new("bar", iron_id));

    let fire_ev = world.apply_fire("plank", 400.0, &materials);
    assert!(fire_ev
        .iter()
        .any(|e| matches!(e, ChemistryEvent::Ignited { node_id, .. } if node_id == "plank")));

    let water_ev = world.apply_water("plank", 0.7, 15.0, &materials);
    assert!(water_ev
        .iter()
        .any(|e| matches!(e, ChemistryEvent::ExtinguishedWithSteam { node_id, .. } if node_id == "plank")));

    let cold_ev = world.apply_cold("puddle", -10.0, &materials);
    assert!(cold_ev
        .iter()
        .any(|e| matches!(e, ChemistryEvent::Frozen { node_id } if node_id == "puddle")));

    let mut adj = BTreeMap::new();
    adj.insert("puddle".to_string(), vec!["bar".to_string()]);
    let elec_ev = world.propagate_electricity("puddle", &adj, &materials);
    assert!(!elec_ev.is_empty());

    let _step_ev = world.step(0.5, &materials);
}
