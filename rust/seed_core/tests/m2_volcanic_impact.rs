use std::collections::BTreeSet;
use std::f64::consts::TAU;

use seed_core::relief::{PointQ, Q};
use seed_core::world_gen::landforms::{
    LandformCatalog, LandformField, LandformGenerator, LandformInstance, LandformProtection,
};
use serde_json::json;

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
    LandformCatalog::from_json_str(&doc.to_string()).expect("valid test catalog")
}

fn world_point_from_local(instance: &LandformInstance, lx: f64, lz: f64) -> [f64; 2] {
    let [cx, cz] = instance.center_xz_m();
    let r = instance.diameter_m() * 0.5;
    let (sin, cos) = instance.yaw_rad().sin_cos();
    [cx + r * (cos * lx - sin * lz), cz + r * (sin * lx + cos * lz)]
}

fn build_field(seed: u64, instance: LandformInstance) -> LandformField {
    LandformField::from_instances(seed, vec![instance], &LandformProtection::default())
        .expect("single instance field")
}

fn surface_signature(field: &LandformField, instance: &LandformInstance) -> Vec<(i64, u8, u16, u8, u8, u8, u8, u32)> {
    let mut sig = Vec::new();
    for iz in -10..=10 {
        for ix in -10..=10 {
            let [wx, wz] = world_point_from_local(instance, f64::from(ix) * 0.085, f64::from(iz) * 0.085);
            let p = PointQ::from_meters(wx, wz).expect("finite point");
            let s = field.sample_landform_surface(p);
            sig.push((
                s.height_q.raw(),
                s.lithology,
                s.strata,
                s.erosion,
                s.deposition,
                s.moisture,
                s.vegetation,
                s.feature_mask,
            ));
        }
    }
    sig
}

/// Measure annular rim thickness as a fraction of total landform diameter, along with
/// mean radial slope across the rim crest plateau.
fn measure_annular_rim(
    field: &LandformField,
    instance: &LandformInstance,
    origin_local: [f64; 2],
    max_r: f64,
) -> (f64, f64) {
    let diameter = instance.diameter_m();
    let radius = diameter * 0.5;
    let num_rays = 16;
    let steps = 220;
    let dr_norm = max_r / (steps as f64);
    let dr_m = dr_norm * radius;

    let mut total_width_frac = 0.0;
    let mut total_crest_slope = 0.0;
    let mut valid_rays = 0usize;

    for ray in 0..num_rays {
        let ang = TAU * (ray as f64) / (num_rays as f64);
        let (sa, ca) = ang.sin_cos();

        let mut rim_steps = Vec::new();
        let mut heights = Vec::with_capacity(steps + 1);
        for s in 0..=steps {
            let r = (s as f64) * dr_norm;
            let [wx, wz] = world_point_from_local(
                instance,
                origin_local[0] + r * ca,
                origin_local[1] + r * sa,
            );
            let p = PointQ::from_meters(wx, wz).expect("finite ray point");
            let surf = field.sample_landform_surface(p);
            heights.push(surf.height_q.to_meters());
            if (surf.feature_mask & LandformField::ZONE_THICK_RIM_CREST) != 0 {
                rim_steps.push(s);
            }
        }

        if rim_steps.len() >= 2 {
            let first = *rim_steps.first().unwrap();
            let last = *rim_steps.last().unwrap();
            let width_m = ((last - first) as f64) * dr_m;
            total_width_frac += width_m / diameter;

            // Measure interior crest slope (middle 60% of the rim plateau).
            let trim = ((last - first) / 5).max(1);
            let start = (first + trim).min(last);
            let end = last.saturating_sub(trim).max(start);
            let mut slope_sum = 0.0;
            let mut slope_cnt = 0usize;
            for idx in start..end {
                let slope = ((heights[idx + 1] - heights[idx]) / dr_m).abs();
                slope_sum += slope;
                slope_cnt += 1;
            }
            if slope_cnt > 0 {
                total_crest_slope += slope_sum / (slope_cnt as f64);
                valid_rays += 1;
            }
        }
    }

    assert!(valid_rays >= 12, "expected thick rim crest on at least 12/16 rays, got {valid_rays}");
    (
        total_width_frac / (valid_rays as f64),
        total_crest_slope / (valid_rays as f64),
    )
}

/// Find the approximate local caldera/crater center by averaging `ZONE_INNER_BASIN` sample coordinates.
fn find_basin_center_local(field: &LandformField, instance: &LandformInstance) -> [f64; 2] {
    let mut sx = 0.0;
    let mut sz = 0.0;
    let mut count = 0.0;
    for iz in -14..=14 {
        for ix in -14..=14 {
            let lx = f64::from(ix) * 0.03;
            let lz = f64::from(iz) * 0.03;
            let [wx, wz] = world_point_from_local(instance, lx, lz);
            let p = PointQ::from_meters(wx, wz).expect("finite point");
            let s = field.sample_landform_surface(p);
            if (s.feature_mask & LandformField::ZONE_INNER_BASIN) != 0 {
                sx += lx;
                sz += lz;
                count += 1.0;
            }
        }
    }
    if count > 0.0 {
        [sx / count, sz / count]
    } else {
        [0.0, 0.0]
    }
}

#[test]
fn volcanic_v2_32_seeds_thick_rim_strata_regimes_and_zoning() {
    let catalog = single_recipe_catalog(
        "test_stratovolcano_v2",
        "volcanic",
        &["cone", "caldera", "lava_flow"],
        [680.0, 920.0],
        "vesicular_basalt",
        "volcanic_highland",
    );
    let recipe = catalog.recipe("test_stratovolcano_v2").unwrap();

    let mut signatures = BTreeSet::new();
    let mut min_rim_frac = f64::INFINITY;
    let mut max_rim_frac = 0.0_f64;
    let mut max_crest_slope = 0.0_f64;
    let mut min_strata_bands = usize::MAX;
    let mut active_seeds = 0usize;
    let mut dormant_or_ancient_seeds = 0usize;
    let mut all_lithologies = BTreeSet::new();

    for seed in 0u64..32 {
        let inst_a = recipe.instantiate(seed, [2400.0, -1800.0]).unwrap();
        let inst_b = recipe.instantiate(seed, [2400.0, -1800.0]).unwrap();
        let field_a = build_field(seed, inst_a.clone());
        let field_b = build_field(seed, inst_b.clone());

        // 1. Deterministic replay + real 32-seed variation.
        let sig_a = surface_signature(&field_a, &inst_a);
        let sig_b = surface_signature(&field_b, &inst_b);
        assert_eq!(sig_a, sig_b, "volcanic seed {seed} must replay identically");
        assert!(
            signatures.insert(sig_a),
            "volcanic seed {seed} produced duplicate geometry/surface"
        );

        // 2. Height parity between LandformField::sample and LandformField::sample_landform_surface.
        for iz in -6..=6 {
            for ix in -6..=6 {
                let [wx, wz] = world_point_from_local(&inst_a, f64::from(ix) * 0.13, f64::from(iz) * 0.13);
                let p = PointQ::from_meters(wx, wz).unwrap();
                let qx = p.x_q.to_meters();
                let qz = p.z_q.to_meters();
                let surf = field_a.sample_landform_surface(p);
                let sample = field_a.sample([qx, qz]);
                match sample {
                    Some(s) => {
                        let diff = (surf.height_q.to_meters() - s.height_delta_m).abs();
                        assert!(
                            diff <= 0.0005,
                            "height mismatch on volcanic seed {seed}: diff={diff}"
                        );
                    }
                    None => {
                        assert_eq!(surf.height_q, Q::ZERO);
                        assert_eq!(surf.feature_mask, 0);
                    }
                }
            }
        }

        // 3. Thick annular crater rim plateau (>= 3.0% of diameter with gentle crest slope).
        let center_local = find_basin_center_local(&field_a, &inst_a);
        let (rim_frac, crest_slope) = measure_annular_rim(&field_a, &inst_a, center_local, 0.85);
        min_rim_frac = min_rim_frac.min(rim_frac);
        max_rim_frac = max_rim_frac.max(rim_frac);
        max_crest_slope = max_crest_slope.max(crest_slope);
        assert!(
            rim_frac >= 0.030,
            "volcanic seed {seed} rim too thin: {:.2}% of diameter (must be >= 3%)",
            rim_frac * 100.0
        );
        assert!(
            rim_frac <= 0.095,
            "volcanic seed {seed} rim wider than expected: {:.2}% of diameter",
            rim_frac * 100.0
        );
        assert!(
            crest_slope < 0.28,
            "volcanic seed {seed} rim crest too sharp/knife-edge: slope={crest_slope:.3}"
        );

        // 4. Moderate caldera excavation (not -0.78 hollow shell) + stepped basalt strata on outer flanks
        //    + non-zero erosion / deposition / moisture / vegetation zoning.
        let mut rim_max_m = f64::NEG_INFINITY;
        let mut basin_min_m = f64::INFINITY;
        let mut flank_strata_beds = BTreeSet::new();
        let mut flank_slopes = Vec::new();
        let mut gully_erosion_max = 0u8;
        let mut rim_erosion_sum = 0u64;
        let mut rim_erosion_cnt = 0u64;
        let mut talus_dep_max = 0u8;
        let mut piedmont_veg_max = 0u8;
        let mut rim_veg_max = 0u8;
        let mut saw_moisture = false;
        let mut saw_sulfur_or_active_barren = false;

        // Radial scan along 32 rays for flank strata variance, gullies, and caldera depth.
        let radius_m = inst_a.diameter_m() * 0.5;
        for ray in 0..32 {
            let ang = TAU * (ray as f64) / 32.0;
            let (sa, ca) = ang.sin_cos();
            let mut prev_h: Option<f64> = None;
            let dr_norm = 0.006;
            let dr_m = dr_norm * radius_m;
            for step in 0..=150 {
                let r = (step as f64) * dr_norm;
                let [wx, wz] = world_point_from_local(
                    &inst_a,
                    center_local[0] + r * ca,
                    center_local[1] + r * sa,
                );
                let p = PointQ::from_meters(wx, wz).unwrap();
                let s = field_a.sample_landform_surface(p);
                let h = s.height_q.to_meters();

                if s.feature_mask != 0 {
                    all_lithologies.insert(s.lithology);
                }
                if s.moisture > 25 {
                    saw_moisture = true;
                }
                if (s.feature_mask & LandformField::ZONE_THICK_RIM_CREST) != 0 {
                    rim_max_m = rim_max_m.max(h);
                    rim_erosion_sum += u64::from(s.erosion);
                    rim_erosion_cnt += 1;
                    rim_veg_max = rim_veg_max.max(s.vegetation);
                }
                if (s.feature_mask & LandformField::ZONE_INNER_BASIN) != 0 {
                    basin_min_m = basin_min_m.min(h);
                    if s.lithology == LandformField::LITHOLOGY_SULFUR_CRUST {
                        saw_sulfur_or_active_barren = true;
                    }
                }
                if (s.feature_mask & LandformField::ZONE_STRATIFIED_FLANK) != 0 {
                    flank_strata_beds.insert(s.strata >> 6);
                    if let Some(ph) = prev_h {
                        flank_slopes.push(((h - ph) / dr_m).abs());
                    }
                }
                if (s.feature_mask & LandformField::ZONE_EROSION_GULLY) != 0 {
                    gully_erosion_max = gully_erosion_max.max(s.erosion);
                }
                if (s.feature_mask & LandformField::ZONE_TALUS_EJECTA_APRON) != 0 {
                    talus_dep_max = talus_dep_max.max(s.deposition);
                }
                if (s.feature_mask & LandformField::ZONE_PIEDMONT_TRANSITION) != 0 {
                    piedmont_veg_max = piedmont_veg_max.max(s.vegetation);
                }
                prev_h = Some(h);
            }
        }

        // Caldera excavation ratio check: recessed clearly below rim, but well above -0.78 knife cutout.
        let caldera_drop_ratio = (rim_max_m - basin_min_m) / rim_max_m.max(1.0);
        assert!(
            (0.28..=0.58).contains(&caldera_drop_ratio),
            "volcanic seed {seed} caldera drop ratio out of geological range: {caldera_drop_ratio:.3}"
        );

        // Stepped basalt strata bands and slope variance on outer flank.
        min_strata_bands = min_strata_bands.min(flank_strata_beds.len());
        assert!(
            flank_strata_beds.len() >= 10,
            "volcanic seed {seed} expected >= 10 basalt strata beds on flank, got {}",
            flank_strata_beds.len()
        );
        let mean_slope = flank_slopes.iter().sum::<f64>() / (flank_slopes.len().max(1) as f64);
        let slope_var = flank_slopes
            .iter()
            .map(|&sl| (sl - mean_slope).powi(2))
            .sum::<f64>()
            / (flank_slopes.len().max(1) as f64);
        assert!(
            slope_var.sqrt() > 0.04,
            "volcanic seed {seed} flank lacks stepped basalt strata slope variance: std={:.4}",
            slope_var.sqrt()
        );

        // Non-zero erosion, deposition, moisture, vegetation zoning.
        let rim_erosion_avg = (rim_erosion_sum as f64) / (rim_erosion_cnt.max(1) as f64);
        assert!(
            f64::from(gully_erosion_max) > rim_erosion_avg + 30.0,
            "volcanic seed {seed} gullies must erode more than rim plateau (gully={gully_erosion_max}, rim_avg={rim_erosion_avg:.1})"
        );
        assert!(
            talus_dep_max >= 120,
            "volcanic seed {seed} talus scree apron must accumulate deposition (got {talus_dep_max})"
        );
        assert!(saw_moisture, "volcanic seed {seed} missing non-zero moisture zoning");
        assert!(
            piedmont_veg_max > 15,
            "volcanic seed {seed} piedmont must show ecological vegetation transition (got {piedmont_veg_max})"
        );

        if saw_sulfur_or_active_barren {
            active_seeds += 1;
            // Active lava cones must NOT force pine trees onto the hot summit rim.
            assert!(
                rim_veg_max <= 15,
                "active volcanic seed {seed} should keep barren summit rim, got veg={rim_veg_max}"
            );
        } else {
            dormant_or_ancient_seeds += 1;
        }

        // Anti-star-symmetry check: mid-flank azimuthal ring must NOT be dominated by a 5-petal cosine.
        let ring_samples = 64;
        let mut ring_h = Vec::with_capacity(ring_samples);
        for k in 0..ring_samples {
            let a = TAU * (k as f64) / (ring_samples as f64);
            let [wx, wz] = world_point_from_local(
                &inst_a,
                center_local[0] + 0.48 * a.cos(),
                center_local[1] + 0.48 * a.sin(),
            );
            let p = PointQ::from_meters(wx, wz).unwrap();
            ring_h.push(field_a.sample_landform_surface(p).height_q.to_meters());
        }
        let ring_mean = ring_h.iter().sum::<f64>() / (ring_samples as f64);
        let harmonic_power = |freq: usize| -> f64 {
            let mut re = 0.0;
            let mut im = 0.0;
            for (k, &h) in ring_h.iter().enumerate() {
                let phi = TAU * ((freq * k) as f64) / (ring_samples as f64);
                re += (h - ring_mean) * phi.cos();
                im += (h - ring_mean) * phi.sin();
            }
            (re * re + im * im).sqrt() / (ring_samples as f64)
        };
        let p5 = harmonic_power(5);
        let total_other: f64 = [1, 2, 3, 4, 6, 7, 8, 9, 10, 11]
            .into_iter()
            .map(harmonic_power)
            .sum();
        assert!(
            p5 < total_other * 0.45,
            "volcanic seed {seed} mid-flank shows artificial 5-petal star symmetry: p5={p5:.3}, other={total_other:.3}"
        );
    }

    assert_eq!(signatures.len(), 32);
    assert!(
        active_seeds >= 4 && dormant_or_ancient_seeds >= 8,
        "32 volcanic seeds must span active ({active_seeds}) and dormant/ancient ({dormant_or_ancient_seeds}) regimes"
    );
    assert!(all_lithologies.contains(&LandformField::LITHOLOGY_SCORIA));
    assert!(all_lithologies.contains(&LandformField::LITHOLOGY_BASALT));
    assert!(all_lithologies.contains(&LandformField::LITHOLOGY_SCREE));
    assert!(all_lithologies.contains(&LandformField::LITHOLOGY_ALLUVIUM));
    assert!(all_lithologies.contains(&LandformField::LITHOLOGY_SULFUR_CRUST));
    assert!(min_rim_frac >= 0.030 && max_rim_frac <= 0.095);
    assert!(max_crest_slope < 0.28);
    assert!(min_strata_bands >= 10);
    println!(
        "VOLCANIC_32_METRICS: rim_width_pct={:.2}%..{:.2}%, max_crest_slope={:.4}, min_strata_beds={}, active_seeds={}, dormant_or_ancient_seeds={}",
        min_rim_frac * 100.0,
        max_rim_frac * 100.0,
        max_crest_slope,
        min_strata_bands,
        active_seeds,
        dormant_or_ancient_seeds
    );
}

#[test]
fn impact_crater_v2_32_seeds_thick_rim_slump_terraces_rebound_peak_and_ejecta() {
    let catalog = single_recipe_catalog(
        "test_impact_crater_v2",
        "impact",
        &["crater_floor", "raised_rim", "ejecta"],
        [460.0, 820.0],
        "fulgurite_breccia",
        "astral_highland",
    );
    let recipe = catalog.recipe("test_impact_crater_v2").unwrap();

    let mut signatures = BTreeSet::new();
    let mut min_rim_frac = f64::INFINITY;
    let mut max_rim_frac = 0.0_f64;
    let mut max_crest_slope = 0.0_f64;

    for seed in 0u64..32 {
        let inst_a = recipe.instantiate(seed, [-2400.0, 1950.0]).unwrap();
        let inst_b = recipe.instantiate(seed, [-2400.0, 1950.0]).unwrap();
        let field_a = build_field(seed, inst_a.clone());
        let field_b = build_field(seed, inst_b.clone());

        // 1. Deterministic replay + 32 distinct seeded geometries.
        let sig_a = surface_signature(&field_a, &inst_a);
        let sig_b = surface_signature(&field_b, &inst_b);
        assert_eq!(sig_a, sig_b, "impact seed {seed} must replay identically");
        assert!(
            signatures.insert(sig_a),
            "impact seed {seed} produced duplicate geometry/surface"
        );

        // 2. Exact height parity with LandformField::sample.
        for iz in -6..=6 {
            for ix in -6..=6 {
                let [wx, wz] = world_point_from_local(&inst_a, f64::from(ix) * 0.13, f64::from(iz) * 0.13);
                let p = PointQ::from_meters(wx, wz).unwrap();
                let qx = p.x_q.to_meters();
                let qz = p.z_q.to_meters();
                let surf = field_a.sample_landform_surface(p);
                let sample = field_a.sample([qx, qz]);
                match sample {
                    Some(s) => {
                        let diff = (surf.height_q.to_meters() - s.height_delta_m).abs();
                        assert!(
                            diff <= 0.0005,
                            "height mismatch on impact seed {seed}: diff={diff}"
                        );
                    }
                    None => {
                        assert_eq!(surf.height_q, Q::ZERO);
                        assert_eq!(surf.feature_mask, 0);
                    }
                }
            }
        }

        // 3. Thick uplifted ejecta rim crest (3..6% of diameter with broad crest slope).
        let (rim_frac, crest_slope) = measure_annular_rim(&field_a, &inst_a, [0.0, 0.0], 0.92);
        min_rim_frac = min_rim_frac.min(rim_frac);
        max_rim_frac = max_rim_frac.max(rim_frac);
        max_crest_slope = max_crest_slope.max(crest_slope);
        assert!(
            rim_frac >= 0.030,
            "impact seed {seed} rim crest too thin: {:.2}% of diameter (must be >= 3%)",
            rim_frac * 100.0
        );
        assert!(
            rim_frac <= 0.075,
            "impact seed {seed} rim crest wider than expected: {:.2}% of diameter",
            rim_frac * 100.0
        );
        assert!(
            crest_slope < 0.28,
            "impact seed {seed} rim crest too steep/knife-edge: slope={crest_slope:.3}"
        );

        // 4. Central rebound peak, terraced inner slump walls, radial ejecta rays & breccia blanket.
        let radius_m = inst_a.diameter_m() * 0.5;
        let mut center_peak_max = f64::NEG_INFINITY;
        let mut floor_moat_min = f64::INFINITY;
        let mut saw_rebound_flag = false;
        let mut slump_slopes = Vec::new();
        let mut ray_heights = Vec::new();
        let mut blanket_heights = Vec::new();
        let mut ejecta_dep_max = 0u8;
        let mut slump_erosion_max = 0u8;
        let mut lithologies = BTreeSet::new();

        for ray in 0..32 {
            let ang = TAU * (ray as f64) / 32.0;
            let (sa, ca) = ang.sin_cos();
            let dr_norm = 0.006;
            let dr_m = dr_norm * radius_m;
            let mut prev_h: Option<f64> = None;

            for step in 0..=155 {
                let r = (step as f64) * dr_norm;
                let [wx, wz] = world_point_from_local(&inst_a, r * ca, r * sa);
                let p = PointQ::from_meters(wx, wz).unwrap();
                let s = field_a.sample_landform_surface(p);
                let h = s.height_q.to_meters();
                if s.feature_mask != 0 {
                    lithologies.insert(s.lithology);
                }
                if (s.feature_mask & LandformField::ZONE_CENTRAL_REBOUND_OR_DOME) != 0 {
                    center_peak_max = center_peak_max.max(h);
                    saw_rebound_flag = true;
                } else if (s.feature_mask & LandformField::ZONE_INNER_BASIN) != 0 {
                    floor_moat_min = floor_moat_min.min(h);
                }
                if (s.feature_mask & LandformField::ZONE_INNER_WALL) != 0 {
                    slump_erosion_max = slump_erosion_max.max(s.erosion);
                    if let Some(ph) = prev_h {
                        slump_slopes.push(((h - ph) / dr_m).abs());
                    }
                }
                if (s.feature_mask & LandformField::ZONE_ACTIVE_THERMAL_OR_RAY) != 0 {
                    ray_heights.push(h);
                    ejecta_dep_max = ejecta_dep_max.max(s.deposition);
                } else if (s.feature_mask & LandformField::ZONE_TALUS_EJECTA_APRON) != 0 {
                    blanket_heights.push(h);
                    ejecta_dep_max = ejecta_dep_max.max(s.deposition);
                }
                prev_h = Some(h);
            }
        }

        // Central rebound peak clearly rises above the surrounding crater floor moat.
        assert!(saw_rebound_flag, "large impact seed {seed} missing central rebound peak flag");
        let peak_prominence_m = center_peak_max - floor_moat_min;
        assert!(
            peak_prominence_m >= 6.0,
            "large impact seed {seed} central rebound peak too weak: {peak_prominence_m:.2}m"
        );

        // Multi-ring terraced inner slump walls exhibit slope variance (treads vs scarps).
        let mean_slump = slump_slopes.iter().sum::<f64>() / (slump_slopes.len().max(1) as f64);
        let slump_std = (slump_slopes
            .iter()
            .map(|&sl| (sl - mean_slump).powi(2))
            .sum::<f64>()
            / (slump_slopes.len().max(1) as f64))
            .sqrt();
        assert!(
            slump_std > 0.04,
            "impact seed {seed} inner wall lacks terraced slump variance: std={slump_std:.4}"
        );
        assert!(
            slump_erosion_max >= 100,
            "impact seed {seed} slump wall must have strong erosion (got {slump_erosion_max})"
        );

        // Radial ejecta rays rise above the surrounding continuous breccia blanket.
        assert!(!ray_heights.is_empty(), "impact seed {seed} missing radial ejecta rays");
        assert!(!blanket_heights.is_empty(), "impact seed {seed} missing continuous ejecta blanket");
        let ray_avg = ray_heights.iter().sum::<f64>() / (ray_heights.len() as f64);
        let blanket_avg = blanket_heights.iter().sum::<f64>() / (blanket_heights.len() as f64);
        assert!(
            ray_avg > blanket_avg,
            "impact seed {seed} ejecta rays ({ray_avg:.2}m) should stand proud of blanket ({blanket_avg:.2}m)"
        );
        assert!(
            ejecta_dep_max >= 130,
            "impact seed {seed} ejecta blanket must carry high deposition (got {ejecta_dep_max})"
        );

        assert!(lithologies.contains(&LandformField::LITHOLOGY_IMPACT_BRECCIA));
        assert!(lithologies.contains(&LandformField::LITHOLOGY_IMPACT_EJECTA));
        assert!(lithologies.contains(&LandformField::LITHOLOGY_SCREE));
    }

    assert_eq!(signatures.len(), 32);
    assert!(min_rim_frac >= 0.030 && max_rim_frac <= 0.075);
    assert!(max_crest_slope < 0.28);
    println!(
        "IMPACT_32_METRICS: rim_width_pct={:.2}%..{:.2}%, max_crest_slope={:.4}",
        min_rim_frac * 100.0,
        max_rim_frac * 100.0,
        max_crest_slope
    );
}

#[test]
fn sample_landform_surface_supports_all_seven_families_and_outside_points() {
    let catalog = LandformCatalog::repository().expect("embedded repository catalog");
    let mut seen_families = BTreeSet::new();

    for recipe in catalog.recipes() {
        let family = recipe.generator();
        if !seen_families.insert(family) {
            continue;
        }
        let instance = recipe.instantiate(42, [3100.0, -2900.0]).unwrap();
        let field = build_field(42, instance.clone());

        // Outside support disk returns default zero surface.
        let far = PointQ::from_meters(3100.0 + instance.diameter_m() * 1.5, -2900.0).unwrap();
        let empty = field.sample_landform_surface(far);
        assert_eq!(empty.height_q, Q::ZERO);
        assert_eq!(empty.feature_mask, 0);

        // Inside support disk produces valid non-zero surface attributes.
        let mut saw_hit = false;
        for iz in -5..=5 {
            for ix in -5..=5 {
                let [wx, wz] = world_point_from_local(&instance, f64::from(ix) * 0.14, f64::from(iz) * 0.14);
                let p = PointQ::from_meters(wx, wz).unwrap();
                let surf = field.sample_landform_surface(p);
                if surf.feature_mask != 0 {
                    saw_hit = true;
                }
            }
        }
        assert!(saw_hit, "family {family:?} produced no surface hits");
    }

    assert_eq!(seen_families.len(), 7);
    assert!(seen_families.contains(&LandformGenerator::Volcanic));
    assert!(seen_families.contains(&LandformGenerator::Impact));
}
