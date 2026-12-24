use std::collections::BTreeSet;

use seed_core::world_gen::landforms::{
    LandformCatalog, LandformFeature, LandformGenerator, LandformInstance, LandformMaterial,
};
use serde_json::json;

fn make_catalog(generator: &str, features: &[&str], diameter_m: f64) -> LandformCatalog {
    let doc = json!({
        "schemaVersion": 1,
        "entries": [{
            "assetId": "m2_probe",
            "scaleSemantic": "landform_prototype",
            "previewOnlyMesh": true,
            "reviewStatus": "reviewed",
            "generator": generator,
            "features": features,
            "worldShape": { "diameterM": [diameter_m, diameter_m] },
            "materialProfile": "m2_test_rock",
            "ecologyProfile": "m2_test_habitat"
        }]
    });
    LandformCatalog::from_json_str(&doc.to_string()).unwrap()
}

fn instantiate(generator: &str, features: &[&str], diameter_m: f64, seed: u64) -> LandformInstance {
    let catalog = make_catalog(generator, features, diameter_m);
    catalog
        .recipe("m2_probe")
        .unwrap()
        .instantiate(seed, [320.0, -480.0])
        .unwrap()
}

fn local_to_world(instance: &LandformInstance, x: f64, z: f64) -> [f64; 2] {
    let [cx, cz] = instance.center_xz_m();
    let radius_m = instance.diameter_m() * 0.5;
    let (sin, cos) = instance.yaw_rad().sin_cos();
    [
        cx + radius_m * (cos * x - sin * z),
        cz + radius_m * (sin * x + cos * z),
    ]
}

fn sample_local_height(instance: &LandformInstance, x: f64, z: f64) -> f64 {
    instance
        .sample(local_to_world(instance, x, z))
        .map_or(0.0, |s| s.height_delta_m)
}

fn grid_signature(instance: &LandformInstance) -> Vec<[i64; 3]> {
    let mut sig = Vec::new();
    for iz in -18..=18 {
        for ix in -18..=18 {
            let x = f64::from(ix) * 0.05;
            let z = f64::from(iz) * 0.05;
            let point = instance.sample(local_to_world(instance, x, z)).map_or([0; 3], |s| {
                let (c, f) = s.cavity.map_or((0, 0), |cav| {
                    (
                        (cav.ceiling_depth_m * 1000.0).round() as i64,
                        (cav.floor_depth_m * 1000.0).round() as i64,
                    )
                });
                [(s.height_delta_m * 1000.0).round() as i64, c, f]
            });
            sig.push(point);
        }
    }
    sig
}

#[test]
fn erosion_32_seeds_verify_canyon_tributaries_strata_alluvial_fan_and_diversity() {
    let mut signatures = BTreeSet::new();
    let mut min_depths = Vec::new();
    let mut max_fan_heights = Vec::new();

    for seed in 0_u64..32 {
        let full = instantiate("erosion", &["canyon", "tributaries", "strata", "mesa"], 480.0, seed);
        let replay = instantiate("erosion", &["canyon", "tributaries", "strata", "mesa"], 480.0, seed);
        let sig = grid_signature(&full);
        assert_eq!(sig, grid_signature(&replay), "erosion seed {seed} must replay identically");
        assert!(signatures.insert(sig), "erosion seed {seed} must produce distinct geometry");

        // Canyon-only probe isolates main incised channel, floodplain benches, and downstream alluvial fan.
        let canyon_only = instantiate("erosion", &["canyon"], 480.0, seed);
        let with_tribs = instantiate("erosion", &["canyon", "tributaries"], 480.0, seed);
        let with_strata = instantiate("erosion", &["canyon", "strata"], 480.0, seed);

        // Upstream canyon incision (`x in [-0.65, 0.15]`) must carve a deep negative gorge.
        let mut upstream_min = f64::INFINITY;
        // Downstream alluvial fan apron (`x in [0.30, 0.80]`) must deposit positive relief.
        let mut downstream_max = f64::NEG_INFINITY;
        // Floodplain meander asymmetry between +z and -z flanks around the canyon thalweg.
        let mut max_flank_asymmetry = 0.0_f64;

        for ix in -14..=16 {
            let x = f64::from(ix) * 0.05;
            let mut row_min = f64::INFINITY;
            let mut row_min_z = 0.0;
            for iz in -14..=14 {
                let z = f64::from(iz) * 0.05;
                let h = sample_local_height(&canyon_only, x, z);
                assert!(h.is_finite(), "erosion seed {seed} produced non-finite height");
                if x <= 0.15 && h < upstream_min {
                    upstream_min = h;
                }
                if x >= 0.30 && h > downstream_max {
                    downstream_max = h;
                }
                if h < row_min {
                    row_min = h;
                    row_min_z = z;
                }
            }
            if (-0.45..=0.10).contains(&x) {
                let left = sample_local_height(&canyon_only, x, row_min_z - 0.10);
                let right = sample_local_height(&canyon_only, x, row_min_z + 0.10);
                max_flank_asymmetry = max_flank_asymmetry.max((left - right).abs());
            }
        }

        assert!(
            upstream_min < -45.0,
            "seed {seed}: incised canyon must carve deeply (got {upstream_min:.2} m)"
        );
        assert!(
            downstream_max > 4.0,
            "seed {seed}: canyon mouth alluvial fan must deposit positive apron (got {downstream_max:.2} m)"
        );
        assert!(
            downstream_max - upstream_min > 55.0,
            "seed {seed}: canyon-to-alluvial-fan contrast must be strong"
        );
        assert!(
            max_flank_asymmetry > 2.5,
            "seed {seed}: floodplain meander benches must create asymmetric cut-bank/point-bar flanks (got {max_flank_asymmetry:.2} m)"
        );

        // Dendritic tributaries must deepen off-axis gullies and produce `Tributaries` dominance.
        let mut max_trib_cut = 0.0_f64;
        let mut trib_feature_hits = 0_usize;
        let mut strata_delta_max = 0.0_f64;
        let mut strata_feature_hits = 0_usize;
        let mut mesa_peak = f64::NEG_INFINITY;

        for iz in -16..=16 {
            for ix in -16..=16 {
                let x = f64::from(ix) * 0.05;
                let z = f64::from(iz) * 0.05;
                let world = local_to_world(&canyon_only, x, z);
                let base_h = canyon_only.sample(world).map_or(0.0, |s| s.height_delta_m);
                if let Some(s) = with_tribs.sample(local_to_world(&with_tribs, x, z)) {
                    max_trib_cut = max_trib_cut.max(base_h - s.height_delta_m);
                    if s.feature == LandformFeature::Tributaries {
                        trib_feature_hits += 1;
                    }
                }
                if let Some(s) = with_strata.sample(local_to_world(&with_strata, x, z)) {
                    strata_delta_max = strata_delta_max.max((s.height_delta_m - base_h).abs());
                    if s.feature == LandformFeature::Strata {
                        assert_eq!(s.material, LandformMaterial::Sandstone);
                        strata_feature_hits += 1;
                    }
                }
                if let Some(s) = full.sample(local_to_world(&full, x, z)) {
                    if s.feature == LandformFeature::Mesa {
                        mesa_peak = mesa_peak.max(s.height_delta_m);
                    }
                }
            }
        }

        assert!(
            max_trib_cut > 15.0 && trib_feature_hits >= 8,
            "seed {seed}: dendritic tributaries must carve distinct feeder canyons (cut={max_trib_cut:.2} m, hits={trib_feature_hits})"
        );
        assert!(
            strata_delta_max > 6.0 && strata_feature_hits >= 12,
            "seed {seed}: stepped sandstone strata terraces must sculpt canyon walls (delta={strata_delta_max:.2} m, hits={strata_feature_hits})"
        );
        assert!(
            mesa_peak > 30.0,
            "seed {seed}: sandstone mesa caprock must rise cleanly (got {mesa_peak:.2} m)"
        );

        min_depths.push(upstream_min);
        max_fan_heights.push(downstream_max);
    }

    assert_eq!(signatures.len(), 32);
    let depth_span = min_depths.iter().copied().fold(f64::NEG_INFINITY, f64::max)
        - min_depths.iter().copied().fold(f64::INFINITY, f64::min);
    let fan_span = max_fan_heights.iter().copied().fold(f64::NEG_INFINITY, f64::max)
        - max_fan_heights.iter().copied().fold(f64::INFINITY, f64::min);
    assert!(depth_span > 25.0, "erosion canyon depth should vary across 32 seeds (span={depth_span:.2} m)");
    assert!(fan_span > 4.0, "alluvial fan height should vary across 32 seeds (span={fan_span:.2} m)");
}

#[test]
fn karst_32_seeds_verify_towers_tiered_dolines_and_3d_cave_overhang_portals() {
    let mut signatures = BTreeSet::new();
    let mut tower_peaks = Vec::new();
    let mut cave_clearances = Vec::new();

    for seed in 0_u64..32 {
        let full = instantiate("karst", &["sinkholes", "towers", "caves"], 420.0, seed);
        let replay = instantiate("karst", &["sinkholes", "towers", "caves"], 420.0, seed);
        let sig = grid_signature(&full);
        assert_eq!(sig, grid_signature(&replay), "karst seed {seed} must replay identically");
        assert!(signatures.insert(sig), "karst seed {seed} must produce distinct geometry");

        let towers_only = instantiate("karst", &["towers"], 420.0, seed);
        let sinkholes_only = instantiate("karst", &["sinkholes"], 420.0, seed);

        // Scan 37x37 grid in local coordinates (`step = 0.04`).
        let mut tower_heights = [[0.0_f64; 37]; 37];
        let mut sink_min = f64::INFINITY;
        let mut sink_rim_max = f64::NEG_INFINITY;
        let mut solid_roof_cols = Vec::new();
        let mut open_portal_cols = Vec::new();
        let mut max_clearance_m = 0.0_f64;

        for iz in 0..37 {
            let z = (iz as f64 - 18.0) * 0.04;
            for ix in 0..37 {
                let x = (ix as f64 - 18.0) * 0.04;
                let th = sample_local_height(&towers_only, x, z);
                tower_heights[iz][ix] = th;

                let sh = sample_local_height(&sinkholes_only, x, z);
                sink_min = sink_min.min(sh);
                sink_rim_max = sink_rim_max.max(sh);

                if let Some(sample) = full.sample(local_to_world(&full, x, z)) {
                    assert_eq!(sample.material, LandformMaterial::Limestone);
                    if let Some(cav) = sample.cavity {
                        let clearance = cav.floor_depth_m - cav.ceiling_depth_m;
                        assert!(clearance > 0.0 && clearance.is_finite());
                        max_clearance_m = max_clearance_m.max(clearance);

                        let base_m = 140.0;
                        let surface = sample.surface_m(base_m);
                        let mid_y = surface - 0.5 * (cav.ceiling_depth_m + cav.floor_depth_m);
                        let below_floor_y = surface - cav.floor_depth_m - 1.0;

                        if cav.ceiling_depth_m >= 2.0 && clearance >= 3.0 {
                            // Verify true 3D multi-span density: solid roof -> air cave -> solid floor.
                            assert!(
                                sample.density_m(base_m, surface - 0.5) > 0.0,
                                "seed {seed}: cave roof must be solid"
                            );
                            assert!(
                                sample.density_m(base_m, mid_y) < 0.0,
                                "seed {seed}: cave interior must be air"
                            );
                            assert!(
                                sample.density_m(base_m, below_floor_y) > 0.0,
                                "seed {seed}: cave floor must be solid"
                            );
                            solid_roof_cols.push((ix as i32, iz as i32));
                        } else if cav.ceiling_depth_m < 2.0 && clearance >= 3.0 {
                            // Open cave mouth / skylight portal: opens downward into cave floor.
                            assert!(
                                sample.density_m(base_m, surface - cav.floor_depth_m + 1.0) < 0.0,
                                "seed {seed}: open portal throat must be air above cave floor"
                            );
                            assert!(
                                sample.density_m(base_m, below_floor_y) > 0.0,
                                "seed {seed}: open portal floor must remain solid"
                            );
                            open_portal_cols.push((ix as i32, iz as i32));
                        }
                    }
                }
            }
        }

        // Count distinct clustered mogote/tower local maxima rising > 25 m.
        let mut local_peaks = 0_usize;
        let mut max_tower_h = 0.0_f64;
        for iz in 1..36 {
            for ix in 1..36 {
                let h = tower_heights[iz][ix];
                max_tower_h = max_tower_h.max(h);
                if h > 25.0
                    && h >= tower_heights[iz - 1][ix]
                    && h >= tower_heights[iz + 1][ix]
                    && h >= tower_heights[iz][ix - 1]
                    && h >= tower_heights[iz][ix + 1]
                {
                    local_peaks += 1;
                }
            }
        }
        assert!(
            local_peaks >= 2 && max_tower_h > 45.0,
            "seed {seed}: karst must generate clustered limestone towers (peaks={local_peaks}, max={max_tower_h:.2} m)"
        );
        assert!(
            sink_min < -20.0 && sink_rim_max > 2.5,
            "seed {seed}: tiered dolines must combine deep sinkholes with fractured limestone rims (min={sink_min:.2} m, rim={sink_rim_max:.2} m)"
        );
        assert!(
            solid_roof_cols.len() >= 15,
            "seed {seed}: karst caves must have substantial solid-roofed subterranean passages (got {})",
            solid_roof_cols.len()
        );
        assert!(
            open_portal_cols.len() >= 4,
            "seed {seed}: karst must expose explicit open cave mouths / skylight portals (got {})",
            open_portal_cols.len()
        );

        // Verify at least one open portal sits directly adjacent to a solid-roofed overhang column.
        let has_portal_to_overhang_transition = open_portal_cols.iter().any(|&(px, pz)| {
            solid_roof_cols
                .iter()
                .any(|&(rx, rz)| (px - rx).abs() <= 2 && (pz - rz).abs() <= 2)
        });
        assert!(
            has_portal_to_overhang_transition,
            "seed {seed}: cave mouths must connect continuously to overhanging solid cave roofs"
        );

        tower_peaks.push(max_tower_h);
        cave_clearances.push(max_clearance_m);
    }

    assert_eq!(signatures.len(), 32);
    let tower_span = tower_peaks.iter().copied().fold(f64::NEG_INFINITY, f64::max)
        - tower_peaks.iter().copied().fold(f64::INFINITY, f64::min);
    let clear_span = cave_clearances.iter().copied().fold(f64::NEG_INFINITY, f64::max)
        - cave_clearances.iter().copied().fold(f64::INFINITY, f64::min);
    assert!(tower_span > 10.0, "karst tower heights should vary across 32 seeds (span={tower_span:.2} m)");
    assert!(clear_span > 3.0, "karst cave clearances should vary across 32 seeds (span={clear_span:.2} m)");
}

#[test]
fn glacial_32_seeds_verify_u_trough_cirque_aretes_moraines_and_outwash() {
    let mut signatures = BTreeSet::new();
    let mut trough_depths = Vec::new();
    let mut moraine_crests = Vec::new();

    for seed in 0_u64..32 {
        let full = instantiate("glacial", &["trough", "cirque", "moraines"], 640.0, seed);
        let replay = instantiate("glacial", &["trough", "cirque", "moraines"], 640.0, seed);
        let sig = grid_signature(&full);
        assert_eq!(sig, grid_signature(&replay), "glacial seed {seed} must replay identically");
        assert!(signatures.insert(sig), "glacial seed {seed} must produce distinct geometry");

        let trough_only = instantiate("glacial", &["trough"], 640.0, seed);
        let cirque_only = instantiate("glacial", &["cirque"], 640.0, seed);
        let moraines_only = instantiate("glacial", &["moraines"], 640.0, seed);

        // 1. Parabolic U-shaped trough check around mid-valley (`x = -0.08..=0.04`):
        //    Measure the cross-valley macro profile (averaging out transverse crevasse waves)
        //    so we test the true parabolic U-section: broad flat floor vs steep walls, plus
        //    verify fine-scale crevasse/striation relief along the scoured ice floor.
        let mut floor_min = f64::INFINITY;
        let mut floor_z = 0.0;
        for iz in -30..=30 {
            let z = f64::from(iz) * 0.02;
            let h = sample_local_height(&trough_only, -0.02, z);
            if h < floor_min {
                floor_min = h;
                floor_z = z;
            }
        }
        assert!(
            floor_min < -65.0,
            "seed {seed}: glacial trough must carve a deep valley (got {floor_min:.2} m)"
        );

        let sym_avg = |offset: f64| {
            let mut sum = 0.0;
            let xs = [-0.08, -0.04, 0.0, 0.04];
            for &x in &xs {
                let mut row_min = f64::INFINITY;
                let mut row_z = floor_z;
                for iz in -25..=25 {
                    let z = f64::from(iz) * 0.02;
                    let h = sample_local_height(&trough_only, x, z);
                    if h < row_min {
                        row_min = h;
                        row_z = z;
                    }
                }
                sum += 0.5
                    * (sample_local_height(&trough_only, x, row_z - offset)
                        + sample_local_height(&trough_only, x, row_z + offset));
            }
            sum / xs.len() as f64
        };
        let h_center = sym_avg(0.0);
        let h_inner = sym_avg(0.10);
        let floor_rise = (h_inner - h_center).abs();
        let max_wall_rise = [0.16, 0.22, 0.28, 0.34]
            .into_iter()
            .map(|d| (sym_avg(d + 0.10) - sym_avg(d)).max(0.0))
            .fold(0.0_f64, f64::max);
        assert!(
            max_wall_rise > floor_rise * 1.8 && max_wall_rise > 18.0,
            "seed {seed}: glacial trough must have parabolic U-profile (floor_rise={floor_rise:.2} m, max_wall_rise={max_wall_rise:.2} m)"
        );

        // Verify fine-scale crevasse & longitudinal striation relief inside the scoured trough.
        let mut floor_ripple_max = 0.0_f64;
        let mut prev_h = sample_local_height(&trough_only, -0.18, floor_z);
        for ix in -17..=4 {
            let h = sample_local_height(&trough_only, f64::from(ix) * 0.01, floor_z);
            floor_ripple_max = floor_ripple_max.max((h - prev_h).abs());
            prev_h = h;
        }
        assert!(
            floor_ripple_max > 0.6,
            "seed {seed}: glacial trough must carry crevasse/striation micro-relief (got {floor_ripple_max:.2} m)"
        );

        // 2. Meltwater outwash valley floor downstream (`x = 0.65`) must be shallower than main ice trough.
        let outwash_min = (-20..=20)
            .map(|iz| sample_local_height(&trough_only, 0.65, f64::from(iz) * 0.03))
            .fold(f64::INFINITY, f64::min);
        assert!(
            outwash_min < -3.0 && outwash_min > floor_min * 0.72,
            "seed {seed}: downstream meltwater outwash plain must remain recessed yet shallower than main U-trough (outwash={outwash_min:.2} m, trough={floor_min:.2} m)"
        );

        // 3. Headwall cirque tarn bowl + steep knife-edge arête ridges.
        let mut cirque_min = f64::INFINITY;
        let mut arete_max = f64::NEG_INFINITY;
        for iz in -18..=18 {
            let z = f64::from(iz) * 0.04;
            for ix in -18..=10 {
                let x = f64::from(ix) * 0.04;
                let h = sample_local_height(&cirque_only, x, z);
                cirque_min = cirque_min.min(h);
                arete_max = arete_max.max(h);
            }
        }
        assert!(
            cirque_min < -30.0 && arete_max > 35.0,
            "seed {seed}: cirque must pair deep tarn bowl with sharp positive arête ridges (bowl={cirque_min:.2} m, arete={arete_max:.2} m)"
        );

        // 4. Curved terminal moraine + paired lateral moraine debris ridges.
        let mut terminal_max = 0.0_f64;
        let mut lateral_pos_z = 0.0_f64;
        let mut lateral_neg_z = 0.0_f64;
        let mut moraine_till_hits = 0_usize;

        for iz in -18..=18 {
            let z = f64::from(iz) * 0.04;
            for ix in -12..=18 {
                let x = f64::from(ix) * 0.04;
                let h = sample_local_height(&moraines_only, x, z);
                if (0.18..=0.58).contains(&x) && z.abs() <= 0.28 {
                    terminal_max = terminal_max.max(h);
                }
                if (-0.28..=0.18).contains(&x) {
                    if z > 0.24 {
                        lateral_pos_z = lateral_pos_z.max(h);
                    } else if z < -0.24 {
                        lateral_neg_z = lateral_neg_z.max(h);
                    }
                }
                if let Some(s) = full.sample(local_to_world(&full, x, z)) {
                    if s.feature == LandformFeature::Moraines {
                        assert_eq!(s.material, LandformMaterial::GlacialTill);
                        moraine_till_hits += 1;
                    }
                }
            }
        }
        assert!(
            terminal_max > 18.0,
            "seed {seed}: curved terminal moraine must form prominent debris ridge (got {terminal_max:.2} m)"
        );
        assert!(
            lateral_pos_z > 8.0 && lateral_neg_z > 8.0,
            "seed {seed}: paired lateral moraines must line both trough flanks (pos={lateral_pos_z:.2} m, neg={lateral_neg_z:.2} m)"
        );
        assert!(
            moraine_till_hits >= 10,
            "seed {seed}: moraine till must dominate moraine ridges in full glacial composition (hits={moraine_till_hits})"
        );

        trough_depths.push(floor_min);
        moraine_crests.push(terminal_max);
    }

    assert_eq!(signatures.len(), 32);
    let trough_span = trough_depths.iter().copied().fold(f64::NEG_INFINITY, f64::max)
        - trough_depths.iter().copied().fold(f64::INFINITY, f64::min);
    let moraine_span = moraine_crests.iter().copied().fold(f64::NEG_INFINITY, f64::max)
        - moraine_crests.iter().copied().fold(f64::INFINITY, f64::min);
    assert!(trough_span > 35.0, "glacial trough depth should vary across 32 seeds (span={trough_span:.2} m)");
    assert!(moraine_span > 8.0, "terminal moraine crest should vary across 32 seeds (span={moraine_span:.2} m)");
}

#[test]
fn all_repository_catalog_erosion_karst_glacial_recipes_instantiate_cleanly() {
    let catalog = LandformCatalog::repository().unwrap();
    let mut counts = [0_usize; 3];
    for recipe in catalog.recipes() {
        let idx = match recipe.generator() {
            LandformGenerator::Erosion => 0,
            LandformGenerator::Karst => 1,
            LandformGenerator::Glacial => 2,
            _ => continue,
        };
        counts[idx] += 1;
        let inst = recipe.instantiate(42, [120.0, -220.0]).unwrap();
        let mut nonzero = false;
        for iz in -10..=10 {
            for ix in -10..=10 {
                let p = local_to_world(&inst, f64::from(ix) * 0.08, f64::from(iz) * 0.08);
                if let Some(s) = inst.sample(p) {
                    assert!(s.height_delta_m.is_finite(), "{}", recipe.asset_id());
                    assert!((0.0..=1.0).contains(&s.surface_weight), "{}", recipe.asset_id());
                    if s.height_delta_m.abs() > 1e-4 || s.cavity.is_some() {
                        nonzero = true;
                    }
                }
            }
        }
        assert!(nonzero, "recipe {} produced empty geometry", recipe.asset_id());
    }
    assert!(counts[0] >= 20, "expected erosion recipes in catalog, got {}", counts[0]);
    assert!(counts[1] >= 20, "expected karst recipes in catalog, got {}", counts[1]);
    assert!(counts[2] >= 5, "expected glacial recipes in catalog, got {}", counts[2]);
}
