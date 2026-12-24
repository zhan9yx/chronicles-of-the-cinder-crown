use std::collections::{BTreeMap, BTreeSet};

use seed_core::fluid_container::{FluidLedger, OpeningKind};
use seed_core::world_gen::landforms::{
    LandformCatalog, LandformFeature, LandformField, LandformGenerator, LandformInstance,
    LandformMaterial, LandformProtection,
};
use serde_json::{json, Value};

fn single_recipe_catalog(
    asset_id: &str,
    generator: &str,
    features: &[&str],
    diameter_m: [f64; 2],
    material_profile: &str,
    ecology_profile: &str,
) -> LandformCatalog {
    let doc = json!({
        "schemaVersion": 1,
        "entries": [{
            "assetId": asset_id,
            "scaleSemantic": "landform_prototype",
            "previewOnlyMesh": true,
            "reviewStatus": "reviewed",
            "generator": generator,
            "features": features,
            "worldShape": { "diameterM": diameter_m },
            "materialProfile": material_profile,
            "ecologyProfile": ecology_profile
        }]
    });
    LandformCatalog::from_json_str(&doc.to_string()).unwrap()
}

fn local_to_world(instance: &LandformInstance, local_x: f64, local_z: f64) -> [f64; 2] {
    let [cx, cz] = instance.center_xz_m();
    let r = instance.diameter_m() * 0.5;
    let (sin_yaw, cos_yaw) = instance.yaw_rad().sin_cos();
    [
        cx + r * (cos_yaw * local_x - sin_yaw * local_z),
        cz + r * (sin_yaw * local_x + cos_yaw * local_z),
    ]
}

fn quantized_signature(instance: &LandformInstance) -> Vec<i64> {
    let radius_m = instance.diameter_m() * 0.5;
    let mut out = Vec::with_capacity(21 * 21);
    for iz in -10..=10 {
        for ix in -10..=10 {
            let lx = f64::from(ix) * 0.085;
            let lz = f64::from(iz) * 0.085;
            let pt = local_to_world(instance, lx, lz);
            let h = instance
                .sample(pt)
                .map_or(0, |s| (1.0e5 * s.height_delta_m / radius_m).round() as i64);
            out.push(h);
        }
    }
    out
}

#[test]
fn coastal_32_seeds_verify_cliffs_intertidal_cove_island_chain_and_hydrology_hints() {
    let catalog = single_recipe_catalog(
        "m2_coastal_full",
        "coastal",
        &["sea_cliffs", "headlands", "wave_cut_platform", "reef"],
        [360.0, 520.0],
        "marine_granite",
        "tidal_reef_bay",
    );
    let recipe = catalog.recipe("m2_coastal_full").unwrap();
    let mut unique_signatures = BTreeSet::new();
    let mut unique_hint_digests = BTreeSet::new();

    for seed in 0_u64..32 {
        let a = recipe.instantiate(seed, [1850.0, -2420.0]).unwrap();
        let b = recipe.instantiate(seed, [1850.0, -2420.0]).unwrap();

        // Deterministic replay for geometry and hydrology hints.
        let sig_a = quantized_signature(&a);
        let sig_b = quantized_signature(&b);
        assert_eq!(sig_a, sig_b, "coastal seed {seed} must replay identically");
        assert!(
            unique_signatures.insert(sig_a),
            "coastal seed {seed} produced duplicate geometry"
        );

        let probe_pt = local_to_world(&a, 0.05, 0.0);
        let hint_a = a.coastal_hydrology_hint_json(probe_pt, 3.0, 0.0).unwrap();
        let hint_b = b.coastal_hydrology_hint_json(probe_pt, 3.0, 0.0).unwrap();
        assert_eq!(hint_a, hint_b, "coastal hint must be deterministic");

        // Coastal landforms must not emit hydrothermal fluid ports.
        assert!(a.hydrothermal_fluid_ports_json(3.0).is_empty());
        assert!(a.hydrothermal_empty_fluid_containers(3.0).is_empty());

        let mut max_landward_delta = f64::NEG_INFINITY;
        let mut min_notch_delta = f64::INFINITY;
        let mut max_seaward_island_delta = f64::NEG_INFINITY;
        let mut bench_deltas = Vec::new();
        let mut max_notch_strength = 0.0_f64;
        let mut max_intertidal_weight = 0.0_f64;
        let mut max_headland_spray = 0.0_f64;
        let mut max_cove_shelter = 0.0_f64;
        let mut max_wave_break = 0.0_f64;
        let mut saw_marine_sediment = false;
        let mut saw_coastal_rock = false;
        let mut saw_reef_carbonate = false;
        let mut observed_zones = BTreeSet::new();

        for iz in -18..=18 {
            for ix in -18..=18 {
                let lx = f64::from(ix) * 0.046;
                let lz = f64::from(iz) * 0.046;
                if lx * lx + lz * lz >= 0.94 {
                    continue;
                }
                let pt = local_to_world(&a, lx, lz);
                let Some(sample) = a.sample(pt) else {
                    continue;
                };
                match sample.material {
                    LandformMaterial::MarineSediment => saw_marine_sediment = true,
                    LandformMaterial::CoastalRock => saw_coastal_rock = true,
                    LandformMaterial::ReefCarbonate => saw_reef_carbonate = true,
                    _ => {}
                }
                let hint = a
                    .coastal_hydrology_hint_json(pt, 3.0, 0.0)
                    .expect("valid coastal sample must yield hydrology hint");

                let low_tide = hint["lowTideElevationM"].as_f64().unwrap();
                let mean_tide = hint["meanTideElevationM"].as_f64().unwrap();
                let high_tide = hint["highTideElevationM"].as_f64().unwrap();
                assert!(
                    low_tide < mean_tide && mean_tide < high_tide,
                    "seed {seed}: tide band must satisfy low < mean < high"
                );

                let notch = hint["waveCutNotchStrength"].as_f64().unwrap();
                let intertidal = hint["intertidalBandWeight"].as_f64().unwrap();
                let spray = hint["headlandSprayIntensity"].as_f64().unwrap();
                let cove = hint["coveShelterFactor"].as_f64().unwrap();
                let wave_break = hint["waveBreakFactor"].as_f64().unwrap();
                let shore_dist_m = hint["shoreDistanceM"].as_f64().unwrap();
                let zone = hint["zone"].as_str().unwrap().to_owned();

                for value in [notch, intertidal, spray, cove, wave_break] {
                    assert!(
                        value.is_finite() && (0.0..=1.0).contains(&value),
                        "seed {seed}: hydrology weight out of [0, 1]: {value}"
                    );
                }

                max_notch_strength = max_notch_strength.max(notch);
                max_intertidal_weight = max_intertidal_weight.max(intertidal);
                max_headland_spray = max_headland_spray.max(spray);
                max_cove_shelter = max_cove_shelter.max(cove);
                max_wave_break = max_wave_break.max(wave_break);
                observed_zones.insert(zone.clone());

                if shore_dist_m > 18.0 {
                    max_landward_delta = max_landward_delta.max(sample.height_delta_m);
                }
                if notch > 0.65 {
                    min_notch_delta = min_notch_delta.min(sample.height_delta_m);
                }
                if zone == "intertidal_bench" && sample.feature == LandformFeature::WaveCutPlatform {
                    bench_deltas.push(sample.height_delta_m);
                }
                if (zone == "island_chain" || zone == "sea_stack") && shore_dist_m < -25.0 {
                    max_seaward_island_delta = max_seaward_island_delta.max(sample.height_delta_m);
                }
            }
        }

        assert!(saw_coastal_rock, "seed {seed}: missing CoastalRock cliffs/headlands");
        assert!(saw_marine_sediment, "seed {seed}: missing MarineSediment intertidal bench");
        assert!(saw_reef_carbonate, "seed {seed}: missing ReefCarbonate island chain/reef");
        assert!(
            max_landward_delta > 24.0,
            "seed {seed}: sea cliffs must rise significantly landward, got {max_landward_delta:.2}m"
        );
        assert!(
            min_notch_delta < max_landward_delta * 0.45,
            "seed {seed}: wave-cut notch must indent below cliff crest"
        );
        assert!(
            !bench_deltas.is_empty(),
            "seed {seed}: must produce intertidal wave-cut bench samples"
        );
        assert!(
            max_seaward_island_delta > 4.0,
            "seed {seed}: offshore sea stacks / island chains must rise cleanly offshore, got {max_seaward_island_delta:.2}m"
        );
        assert!(
            max_notch_strength > 0.60,
            "seed {seed}: waveCutNotchStrength too weak: {max_notch_strength}"
        );
        assert!(
            max_intertidal_weight > 0.65,
            "seed {seed}: intertidalBandWeight too weak: {max_intertidal_weight}"
        );
        assert!(
            max_headland_spray > 0.55,
            "seed {seed}: headlandSprayIntensity too weak: {max_headland_spray}"
        );
        assert!(
            max_cove_shelter > 0.55,
            "seed {seed}: coveShelterFactor too weak: {max_cove_shelter}"
        );
        assert!(
            max_wave_break > 0.65,
            "seed {seed}: waveBreakFactor too weak: {max_wave_break}"
        );
        assert!(
            observed_zones.contains("island_chain") || observed_zones.contains("sea_stack"),
            "seed {seed}: missing offshore island_chain / sea_stack zone: {observed_zones:?}"
        );
        assert!(
            observed_zones.contains("sheltered_cove_beach"),
            "seed {seed}: missing sheltered_cove_beach zone: {observed_zones:?}"
        );

        let digest = (
            (max_landward_delta * 100.0).round() as i64,
            (max_seaward_island_delta * 100.0).round() as i64,
            (max_cove_shelter * 1000.0).round() as i64,
        );
        unique_hint_digests.insert(digest);
    }

    assert_eq!(unique_signatures.len(), 32);
    assert!(
        unique_hint_digests.len() >= 24,
        "expected rich cross-seed variation across 32 coastal seeds, got {}",
        unique_hint_digests.len()
    );
}

#[test]
fn hydrothermal_32_seeds_verify_dry_terraces_non_overlapping_ports_and_dynamic_fluid_fill() {
    let catalog = single_recipe_catalog(
        "m2_hydrothermal_full",
        "hydrothermal",
        &["terraces", "pools", "vents"],
        [180.0, 320.0],
        "travertine",
        "mineral_terrace",
    );
    let recipe = catalog.recipe("m2_hydrothermal_full").unwrap();
    let mut unique_signatures = BTreeSet::new();
    let mut unique_port_layouts = BTreeSet::new();
    let base_surface_m = 140.0;

    for seed in 0_u64..32 {
        let a = recipe.instantiate(seed, [-2900.0, 1750.0]).unwrap();
        let b = recipe.instantiate(seed, [-2900.0, 1750.0]).unwrap();
        let radius_m = a.diameter_m() * 0.5;

        // Deterministic replay for terrain geometry and explicit fluid/steam ports.
        let sig_a = quantized_signature(&a);
        let sig_b = quantized_signature(&b);
        assert_eq!(sig_a, sig_b, "hydrothermal seed {seed} must replay identically");
        assert!(
            unique_signatures.insert(sig_a),
            "hydrothermal seed {seed} produced duplicate geometry"
        );

        let ports_a = a.hydrothermal_fluid_ports_json(base_surface_m);
        let ports_b = b.hydrothermal_fluid_ports_json(base_surface_m);
        assert_eq!(ports_a, ports_b, "hydrothermal ports must replay identically");

        // Hydrothermal landforms must not emit coastal hydrology hints.
        assert!(a.coastal_hydrology_hint_json(a.center_xz_m(), base_surface_m, 0.0).is_none());

        let mut port_ids = BTreeSet::new();
        let mut spring_count = 0usize;
        let mut outflow_ports: Vec<(u64, f64, f64, Option<String>)> = Vec::new();
        let mut steam_vent_count = 0usize;
        let mut runoff_outfall_count = 0usize;
        let mut crusts = BTreeSet::new();
        let mut coords_xz = Vec::new();
        let mut layout_digest = Vec::new();

        for port in &ports_a {
            let id = port["portId"].as_str().unwrap().to_owned();
            assert!(port_ids.insert(id.clone()), "seed {seed}: duplicate portId {id}");

            let kind = port["kind"].as_str().unwrap();
            let xyz = port["worldXyzM"].as_array().unwrap();
            let wx = xyz[0].as_f64().unwrap();
            let wy = xyz[1].as_f64().unwrap();
            let wz = xyz[2].as_f64().unwrap();
            assert!(
                wx.is_finite() && wy.is_finite() && wz.is_finite(),
                "seed {seed}: non-finite coordinates on {id}"
            );

            // Every port must lie strictly inside the landform support disk.
            let [cx, cz] = a.center_xz_m();
            let dist_from_center = (wx - cx).hypot(wz - cz);
            assert!(
                dist_from_center < radius_m * 0.85,
                "seed {seed}: port {id} outside core support disk ({dist_from_center:.2}m / {radius_m:.2}m)"
            );

            // Port Y coordinate must match actual sampled terrain surface elevation.
            let sampled_y = a
                .sample([wx, wz])
                .expect("port must lie on valid landform sample")
                .surface_m(base_surface_m);
            assert!(
                (wy - sampled_y).abs() < 1.0e-6,
                "seed {seed}: port {id} elevation mismatch ({wy} vs {sampled_y})"
            );

            let floor_y = port["floorElevationM"].as_f64().unwrap();
            let rim_y = port["rimElevationM"].as_f64().unwrap();
            let flow_lps = port["flowRateLps"].as_f64().unwrap();
            let temp_c = port["temperatureC"].as_f64().unwrap();
            let steam_flux = port["steamFluxKgS"].as_f64().unwrap();
            let crust = port["mineralCrust"].as_str().unwrap().to_owned();
            let dir = port["flowDirXz"].as_array().unwrap();
            let dir_x = dir[0].as_f64().unwrap();
            let dir_z = dir[1].as_f64().unwrap();
            let downstream = port["downstreamPortId"].as_str().map(ToOwned::to_owned);

            crusts.insert(crust);
            coords_xz.push((id.clone(), [wx, wz]));
            layout_digest.push(((wx * 10.0).round() as i64, (wz * 10.0).round() as i64));

            match kind {
                "spring_inflow" => {
                    spring_count += 1;
                    assert!(
                        rim_y > floor_y + 0.4,
                        "seed {seed}: spring basin {id} must be dry concave geometry (rim={rim_y}, floor={floor_y})"
                    );
                    assert!(flow_lps > 5.0 && temp_c >= 45.0 && steam_flux > 0.0);
                    assert!((dir_x.hypot(dir_z) - 1.0).abs() < 1.0e-6);
                }
                "terrace_outflow" => {
                    let tier = port["basinIndex"].as_u64().unwrap();
                    assert!(
                        rim_y > floor_y + 0.4,
                        "seed {seed}: terrace pool {id} must be dry concave geometry (rim={rim_y}, floor={floor_y})"
                    );
                    assert!(flow_lps > 5.0 && temp_c >= 30.0);
                    assert!((dir_x.hypot(dir_z) - 1.0).abs() < 1.0e-6);
                    assert!(downstream.is_some(), "seed {seed}: terrace outflow {id} must chain downstream");
                    outflow_ports.push((tier, floor_y, rim_y, downstream));
                }
                "steam_vent" => {
                    steam_vent_count += 1;
                    assert_eq!(flow_lps, 0.0);
                    assert!(temp_c >= 90.0 && steam_flux >= 1.0);
                    assert_eq!([dir_x, dir_z], [0.0, 0.0]);
                }
                "runoff_outfall" => {
                    runoff_outfall_count += 1;
                    assert!(flow_lps > 5.0);
                    assert!((dir_x.hypot(dir_z) - 1.0).abs() < 1.0e-6);
                }
                other => panic!("unexpected hydrothermal port kind: {other}"),
            }
        }

        assert!(spring_count >= 1, "seed {seed}: missing spring_inflow");
        assert!(
            outflow_ports.len() >= 4,
            "seed {seed}: expected >= 4 cascading terrace pools, got {}",
            outflow_ports.len()
        );
        assert!(steam_vent_count >= 2, "seed {seed}: missing geothermal steam vents");
        assert_eq!(runoff_outfall_count, 1, "seed {seed}: expected one runoff outfall");
        assert!(
            crusts.contains("travertine") && crusts.contains("sulfur") && crusts.contains("silica"),
            "seed {seed}: expected travertine, sulfur, and silica crusts, got {crusts:?}"
        );

        // Verify cascading downhill elevation trend across stepped travertine pools.
        outflow_ports.sort_by_key(|(tier, _, _, _)| *tier);
        let top_floor = outflow_ports.first().unwrap().1;
        let bottom_floor = outflow_ports.last().unwrap().1;
        assert!(
            top_floor > bottom_floor + 4.0,
            "seed {seed}: terrace pools must cascade downhill (top={top_floor:.2}m, bottom={bottom_floor:.2}m)"
        );
        for pair in outflow_ports.windows(2) {
            assert!(
                pair[0].2 > pair[1].1,
                "seed {seed}: upper rim ({:.2}m) must sit above next basin floor ({:.2}m)",
                pair[0].2,
                pair[1].1
            );
        }

        // Verify every downstreamPortId resolves to an existing port in the same landform.
        for port in &ports_a {
            if let Some(target) = port["downstreamPortId"].as_str() {
                assert!(
                    port_ids.contains(target),
                    "seed {seed}: broken downstreamPortId {target}"
                );
            }
        }

        // Verify strictly non-overlapping port coordinates across all ports.
        let min_sep_m = (0.04 * radius_m).max(2.0);
        for i in 0..coords_xz.len() {
            for j in (i + 1)..coords_xz.len() {
                let d = (coords_xz[i].1[0] - coords_xz[j].1[0])
                    .hypot(coords_xz[i].1[1] - coords_xz[j].1[1]);
                assert!(
                    d >= min_sep_m,
                    "seed {seed}: ports {} and {} overlap at {d:.2}m < {min_sep_m:.2}m",
                    coords_xz[i].0,
                    coords_xz[j].0
                );
            }
        }

        // Verify dry FluidContainer + FluidSource dynamic fill via FluidLedger (ZERO baked water).
        let containers = a.hydrothermal_empty_fluid_containers(base_surface_m);
        let sources = a.hydrothermal_fluid_sources(base_surface_m);
        assert_eq!(containers.len(), outflow_ports.len());
        assert_eq!(sources.len(), spring_count);

        let mut ledger = FluidLedger::new();
        for c in &containers {
            assert!(c.is_empty(), "seed {seed}: basin {} must start dry", c.id);
            assert_eq!(c.volume_liters, 0.0);
            assert!(c.capacity_liters > 0.0);
            assert!(c.openings.iter().any(|o| o.kind == OpeningKind::Rim));
            ledger.register_container(c.clone()).unwrap();
        }
        for s in &sources {
            ledger.register_source(s.clone());
        }
        let step = ledger.step_sources_and_overflow(5.0).unwrap();
        assert!(
            step.injected_liters > 0.0,
            "seed {seed}: spring sources must dynamically fill empty terrace containers"
        );
        assert!(
            ledger.mass_conservation_error() < 1.0e-6,
            "seed {seed}: fluid ledger mass conservation error {}",
            ledger.mass_conservation_error()
        );

        assert!(
            unique_port_layouts.insert(layout_digest),
            "seed {seed}: hydrothermal port layout duplicated another seed"
        );
    }

    assert_eq!(unique_signatures.len(), 32);
    assert_eq!(unique_port_layouts.len(), 32);
}

#[test]
fn repository_coastal_and_hydrothermal_catalog_entries_all_emit_valid_hydrology_metadata() {
    let catalog = LandformCatalog::repository().unwrap();
    let mut coastal_count = 0usize;
    let mut hydrothermal_count = 0usize;
    let mut materials_by_family: BTreeMap<&str, BTreeSet<String>> = BTreeMap::new();

    for recipe in catalog.recipes() {
        match recipe.generator() {
            LandformGenerator::Coastal => {
                coastal_count += 1;
                let inst = recipe.instantiate(41, [1200.0, -900.0]).unwrap();
                let mut valid_hints = 0usize;
                for iz in -8..=8 {
                    for ix in -8..=8 {
                        let lx = f64::from(ix) * 0.09;
                        let lz = f64::from(iz) * 0.09;
                        if lx * lx + lz * lz >= 0.90 {
                            continue;
                        }
                        let pt = local_to_world(&inst, lx, lz);
                        if let Some(hint) = inst.coastal_hydrology_hint_json(pt, 2.0, 0.0) {
                            assert!(hint["lowTideElevationM"].as_f64().unwrap() < hint["highTideElevationM"].as_f64().unwrap());
                            valid_hints += 1;
                            materials_by_family
                                .entry("coastal")
                                .or_default()
                                .insert(hint["zone"].as_str().unwrap().to_owned());
                        }
                    }
                }
                assert!(
                    valid_hints > 0,
                    "coastal prototype {} produced no hydrology hints",
                    recipe.asset_id()
                );
            }
            LandformGenerator::Hydrothermal => {
                hydrothermal_count += 1;
                let inst = recipe.instantiate(41, [-1200.0, 900.0]).unwrap();
                let ports: Vec<Value> = inst.hydrothermal_fluid_ports_json(100.0);
                assert!(
                    !ports.is_empty(),
                    "hydrothermal prototype {} produced no fluid/steam ports",
                    recipe.asset_id()
                );
                for port in &ports {
                    materials_by_family
                        .entry("hydrothermal")
                        .or_default()
                        .insert(port["kind"].as_str().unwrap().to_owned());
                }
            }
            _ => {}
        }
    }

    assert!(coastal_count >= 15, "expected real coastal prototypes, got {coastal_count}");
    assert!(hydrothermal_count >= 5, "expected real hydrothermal prototypes, got {hydrothermal_count}");
    assert!(materials_by_family["coastal"].len() >= 4);
    assert!(materials_by_family["hydrothermal"].len() >= 4);
}

#[test]
fn coastal_and_hydrothermal_tiles_preserve_exact_shared_edge_continuity() {
    let coastal_cat = single_recipe_catalog(
        "tile_coastal",
        "coastal",
        &["sea_cliffs", "headlands", "wave_cut_platform", "reef"],
        [420.0, 420.0],
        "marine_granite",
        "tidal_reef_bay",
    );
    let hydro_cat = single_recipe_catalog(
        "tile_hydro",
        "hydrothermal",
        &["terraces", "pools", "vents"],
        [280.0, 280.0],
        "travertine",
        "mineral_terrace",
    );

    let coastal = coastal_cat
        .recipe("tile_coastal")
        .unwrap()
        .instantiate(9, [0.0, 0.0])
        .unwrap();
    let hydro = hydro_cat
        .recipe("tile_hydro")
        .unwrap()
        .instantiate(9, [960.0, 0.0])
        .unwrap();

    let field = LandformField::from_instances(
        9,
        vec![coastal, hydro],
        &LandformProtection::default(),
    )
    .unwrap();

    // Shared edge at x = 0 crosses the coastal landform; x = 960 crosses the hydrothermal landform.
    let c_west = field.tile([-1, -1], 32, 3.0).unwrap();
    let c_east = field.tile([0, -1], 32, 3.0).unwrap();
    let mut coastal_hits = 0usize;
    for j in 0..=32 {
        assert_eq!(c_west.sample_vertex(32, j), c_east.sample_vertex(0, j));
        if c_east.sample_vertex(0, j).is_some() {
            coastal_hits += 1;
        }
    }
    assert!(coastal_hits > 0);

    let h_west = field.tile([9, -1], 32, 3.0).unwrap();
    let h_east = field.tile([10, -1], 32, 3.0).unwrap();
    let mut hydro_hits = 0usize;
    for j in 0..=32 {
        assert_eq!(h_west.sample_vertex(32, j), h_east.sample_vertex(0, j));
        if h_east.sample_vertex(0, j).is_some() {
            hydro_hits += 1;
        }
    }
    assert!(hydro_hits > 0);
}
