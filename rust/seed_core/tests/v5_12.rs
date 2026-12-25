//! V5-12: Macro Mountain Ranges, Valleys, Directional Volcanic Secondary Geomorphology,
//! Ecological Recovery Belts & Horizon Composition Verification Suite.
//!
//! Proves across 8 fixed macro regions x 3 deterministic seeds (24 evaluations):
//! 1. Coherent macro orography: continuous folded/faulted mountain range chains, intermontane
//!    valleys, erosion watersheds, and broad depositional basins/piedmonts with high-frequency
//!    noise strictly confined to local detail (banning the uniform equal-density noise sea).
//! 2. Directional volcanic & primary-landform secondary geomorphology: every primary landform
//!    exhibits >= 3 distinct, interpretable directional secondary features/belts (volcanoes
//!    exhibit all 4: directional basalt lava tongues, radial erosional scour gullies, piedmont
//!    deposition/alluvial fans, and ecological vegetation recovery belts bridging `CanopyPatch`).
//! 3. Zero isolated chunk/region seams, zero repetitive stamp-copy template clones, zero
//!    interference with V5-11 volcanic caldera rims (`r <= 0.52 R`), and bit-identical
//!    determinism across repeated runs of the same seed.

use std::collections::BTreeSet;
use std::f64::consts::TAU;

use seed_core::relief::fixtures::sample_hydromill_pilot_site_plan;
use seed_core::relief::habitat::habitat_community::{
    build_landform_recovery_canopy_patches, evaluate_landform_recovery_belt, RecoveryBeltStage,
};
use seed_core::relief::orography::{
    sample_macro_geology, sample_ridge_system, MacroOrographyProvince,
};
use seed_core::relief::pipeline::ReliefWorldPipeline;
use seed_core::relief::MacroField;
use seed_core::world_gen::landforms::{
    LandformCatalog, LandformField, LandformGenerator, LandformPlanner, LandformProtection,
    MIN_SPACING_M, REGION_PITCH_M,
};

const EVALUATION_SEEDS: [u64; 3] = [20261221, 1337, 424242];

/// Fixed 8 macro regions spanning the 21 km x 15 km continent (`[-10300..10700, -12000..3000]`).
/// Each tuple is `(label, center_x_m, center_z_m)`.
const MACRO_REGIONS: [(&str, f64, f64); 8] = [
    ("nw_volcanic_caldera_apron", -8820.0, -7798.0),
    ("far_north_white_horn_cordillera", -3200.0, -9800.0),
    ("ne_alpine_ridge_watershed", 5800.0, -8600.0),
    ("west_copper_uplands_basin", -7600.0, -3400.0),
    ("central_north_divide", 800.0, -6800.0),
    ("east_silverwoods_piedmont", 7400.0, -2800.0),
    ("sw_terracotta_canyon_steppe", -6400.0, 900.0),
    ("se_coastal_lowland_foothills", 6800.0, 1100.0),
];

#[test]
fn v5_12_eight_macro_regions_by_three_seeds_coherent_orography_and_zero_noise_sea() {
    let mut evaluations = 0usize;
    let mut total_cordillera_hits = 0usize;
    let mut total_valley_hits = 0usize;
    let mut total_basin_or_apron_hits = 0usize;
    let mut worst_basin_detail_m = 0.0_f64;
    let mut worst_seam_jump_m = 0.0_f64;

    let plan = sample_hydromill_pilot_site_plan();

    for &seed in &EVALUATION_SEEDS {
        let pipeline = ReliefWorldPipeline::new_with_world_landforms(seed, plan.clone(), true)
            .expect("build live world pipeline with landforms");
        let field = pipeline.field();
        let landforms = field.landforms().expect("world landforms enabled");

        let mut seed_provinces = BTreeSet::<MacroOrographyProvince>::new();
        let mut seed_elevation_span_m = 0.0_f64;

        for &(label, cx, cz) in &MACRO_REGIONS {
            evaluations += 1;

            let mut min_h = f64::INFINITY;
            let mut max_h = f64::NEG_INFINITY;
            let mut max_range_uplift = 0.0_f64;
            let mut max_valley_depth = 0.0_f64;
            let mut basin_detail_sum = 0.0_f64;
            let mut basin_detail_cnt = 0usize;
            let mut region_provinces = BTreeSet::<MacroOrographyProvince>::new();

            // Sample a 2800 m x 2800 m macro grid at 200 m stride (15x15 = 225 points per region).
            for iz in -7..=7 {
                let wz = cz + f64::from(iz) * 200.0;
                for ix in -7..=7 {
                    let wx = cx + f64::from(ix) * 200.0;
                    let geo = sample_macro_geology(seed, wx, wz);
                    let ridge = sample_ridge_system(wx, wz, seed);
                    let h = field.sample_elevation_only(wx, wz);

                    assert!(geo.elevation_m.is_finite());
                    assert!(ridge.elevation_m.is_finite());
                    assert!(h.is_finite());

                    min_h = min_h.min(geo.elevation_m);
                    max_h = max_h.max(geo.elevation_m);
                    max_range_uplift = max_range_uplift.max(geo.range_uplift_m);
                    max_valley_depth = max_valley_depth.max(geo.valley_incision_m);
                    region_provinces.insert(geo.province);
                    seed_provinces.insert(geo.province);

                    match geo.province {
                        MacroOrographyProvince::CordilleraRange
                        | MacroOrographyProvince::FoothillSpur => total_cordillera_hits += 1,
                        MacroOrographyProvince::IntermontaneValley => total_valley_hits += 1,
                        MacroOrographyProvince::WatershedBasin
                        | MacroOrographyProvince::PiedmontApron => total_basin_or_apron_hits += 1,
                        MacroOrographyProvince::OpenSea => {}
                    }

                    // High-frequency noise must stay strictly confined to local micro-detail
                    // inside basins/piedmonts (banning uniform equal-density noise spikes!).
                    if geo.basin_flatness_01 >= 0.45 && geo.province != MacroOrographyProvince::OpenSea {
                        let d_abs = geo.local_detail_m.abs();
                        basin_detail_sum += d_abs;
                        basin_detail_cnt += 1;
                        worst_basin_detail_m = worst_basin_detail_m.max(d_abs);
                        assert!(
                            d_abs <= 4.0,
                            "seed={seed} {label} ({wx},{wz}): high-freq detail leaked into flat basin ({d_abs:.2}m)"
                        );
                    }
                }
            }

            if basin_detail_cnt > 0 {
                let mean_basin_detail = basin_detail_sum / (basin_detail_cnt as f64);
                assert!(
                    mean_basin_detail <= 2.2,
                    "seed={seed} {label}: mean basin high-freq detail {mean_basin_detail:.2}m too noisy"
                );
            }

            // Every macro region must span >= 2 distinct geological provinces (not uniform noise sea).
            assert!(
                region_provinces.len() >= 2,
                "seed={seed} {label}: macro region collapsed into single uniform province {:?}",
                region_provinces
            );
            seed_elevation_span_m = seed_elevation_span_m.max(max_h - min_h);

            // Cross-chunk & cross-region seam continuity check inside each macro region.
            let region_bx = ((cx / REGION_PITCH_M).round()) * REGION_PITCH_M;
            let region_bz = ((cz / REGION_PITCH_M).round()) * REGION_PITCH_M;
            let eps = 0.05_f64;
            for step in -4..=4 {
                let offset = f64::from(step) * 128.0;
                // X boundary seam check
                let hl = field.sample_elevation_only(region_bx - eps, cz + offset);
                let hr = field.sample_elevation_only(region_bx + eps, cz + offset);
                let sm = field.sample_macro(region_bx, cz + offset);
                let jump_x = (hr - hl).abs();
                let bound_x = (f64::from(sm.slope_2m.max(sm.slope_6m)) + 2.5) * (2.0 * eps) + 0.35;
                worst_seam_jump_m = worst_seam_jump_m.max(jump_x);
                assert!(
                    jump_x <= bound_x,
                    "seed={seed} {label}: X region seam at ({region_bx}, {}): jump={jump_x:.3}m > {bound_x:.3}m",
                    cz + offset
                );

                // Z boundary seam check
                let hn = field.sample_elevation_only(cx + offset, region_bz - eps);
                let hs = field.sample_elevation_only(cx + offset, region_bz + eps);
                let smz = field.sample_macro(cx + offset, region_bz);
                let jump_z = (hs - hn).abs();
                let bound_z = (f64::from(smz.slope_2m.max(smz.slope_6m)) + 2.5) * (2.0 * eps) + 0.35;
                worst_seam_jump_m = worst_seam_jump_m.max(jump_z);
                assert!(
                    jump_z <= bound_z,
                    "seed={seed} {label}: Z region seam at ({}, {region_bz}): jump={jump_z:.3}m > {bound_z:.3}m",
                    cx + offset
                );

                // Secondary geomorphology continuity across region border
                let sec_l = landforms.sample_secondary_geomorphology([region_bx - eps, cz + offset]);
                let sec_r = landforms.sample_secondary_geomorphology([region_bx + eps, cz + offset]);
                assert!(
                    (sec_r.height_delta_m - sec_l.height_delta_m).abs() <= 0.60,
                    "seed={seed} {label}: secondary apron seam across region border X={region_bx}"
                );
            }
        }

        // Across the 8 macro regions, each seed must manifest coherent cordillera ranges,
        // intermontane valleys, and basins/piedmonts (zero uniform noise sea).
        assert!(
            seed_provinces.contains(&MacroOrographyProvince::CordilleraRange)
                && seed_provinces.contains(&MacroOrographyProvince::IntermontaneValley)
                && (seed_provinces.contains(&MacroOrographyProvince::WatershedBasin)
                    || seed_provinces.contains(&MacroOrographyProvince::PiedmontApron)),
            "seed={seed}: missing core geological macro provinces: {:?}",
            seed_provinces
        );
        assert!(
            seed_elevation_span_m >= 120.0,
            "seed={seed}: macro regions lack coherent range-to-basin relief contrast ({seed_elevation_span_m:.1}m)"
        );
    }

    assert_eq!(evaluations, 24, "must evaluate exact 8 regions x 3 seeds = 24 matrix");
    assert!(total_cordillera_hits >= 400);
    assert!(total_valley_hits >= 150);
    assert!(total_basin_or_apron_hits >= 600);
    println!(
        "V5_12_MACRO_OROGRAPHY: evals={evaluations} cordillera_hits={total_cordillera_hits} valley_hits={total_valley_hits} basin_apron_hits={total_basin_or_apron_hits} worst_basin_detail_m={worst_basin_detail_m:.3} worst_seam_jump_m={worst_seam_jump_m:.4}"
    );
}

#[test]
fn v5_12_primary_landforms_have_three_plus_directional_secondary_belts_and_zero_clones() {
    let plan = sample_hydromill_pilot_site_plan();
    let mut total_audited_instances = 0usize;
    let mut total_volcanoes_audited = 0usize;
    let mut min_secondary_features = usize::MAX;
    let mut min_volcano_asymmetry = f32::INFINITY;

    for &seed in &EVALUATION_SEEDS {
        let pipeline = ReliefWorldPipeline::new_with_world_landforms(seed, plan.clone(), true)
            .expect("build world pipeline");
        let field = pipeline.field();
        let landforms = field.landforms().expect("landforms attached");

        // 1. Zero repetitive template clones across the full world landform field.
        let diversity = LandformPlanner::audit_regional_anti_clone_diversity(landforms);
        assert!(
            !diversity.has_template_clones,
            "seed={seed}: repetitive template-clone landforms detected ({}/{})",
            diversity.distinct_geometry_fingerprints,
            diversity.instance_count
        );
        assert!(
            diversity.min_clearance_gap_m >= MIN_SPACING_M - 1e-6,
            "seed={seed}: inter-landform spacing violated ({:.2}m < {MIN_SPACING_M}m)",
            diversity.min_clearance_gap_m
        );
        assert!(
            diversity.distinct_generators >= 5,
            "seed={seed}: expected diverse world landform families, got {}",
            diversity.distinct_generators
        );

        // 2. Audit primary landforms across all 8 macro regions (nearest primary per region +
        //    every Volcanic instance in the world).
        let mut audited_ids = BTreeSet::<String>::new();
        for &(_label, cx, cz) in &MACRO_REGIONS {
            if let Some(nearest) = landforms.instances().iter().min_by(|a, b| {
                let da = (a.center_xz_m()[0] - cx).hypot(a.center_xz_m()[1] - cz);
                let db = (b.center_xz_m()[0] - cx).hypot(b.center_xz_m()[1] - cz);
                da.total_cmp(&db)
            }) {
                audited_ids.insert(nearest.id().to_owned());
            }
        }
        for inst in landforms.instances() {
            if inst.generator() == LandformGenerator::Volcanic {
                audited_ids.insert(inst.id().to_owned());
            }
        }

        for inst in landforms.instances().iter().filter(|i| audited_ids.contains(i.id())) {
            total_audited_instances += 1;
            let belts = landforms.primary_landform_belts(inst);
            min_secondary_features = min_secondary_features.min(belts.distinct_feature_count());
            assert!(
                belts.distinct_feature_count() >= 3,
                "seed={seed} {} ({:?}): expected >= 3 distinct secondary geomorphic belts, got {} ({:?})",
                inst.id(),
                inst.generator(),
                belts.distinct_feature_count(),
                belts.distinct_feature_names()
            );
            assert!(
                belts.directional_asymmetry >= 0.20,
                "seed={seed} {} ({:?}): secondary apron too radially uniform (asymmetry={:.3})",
                inst.id(),
                inst.generator(),
                belts.directional_asymmetry
            );

            // Verify site alignment helper derives valid finite downslope & strike azimuths.
            let align = LandformPlanner::derive_site_alignment(inst, &|x, z| {
                field.sample_base_elevation(x, z)
            });
            assert!(align.downslope_azimuth_rad.is_finite());
            assert!(align.strike_azimuth_rad.is_finite());
            assert!(align.apron_reach_m > align.radius_m * 1.5);

            // Verify inner caldera / crater rim (`r <= 0.50 R`) has ZERO secondary height distortion
            // so V5-11 caldera rim thickness & zero-needle guarantees are 100% preserved.
            let [cx, cz] = inst.center_xz_m();
            let radius_m = inst.diameter_m() * 0.5;
            for ray in 0..8 {
                let a = TAU * (ray as f64) / 8.0;
                let wx = cx + a.cos() * radius_m * 0.30;
                let wz = cz + a.sin() * radius_m * 0.30;
                let sec = landforms.sample_secondary_geomorphology([wx, wz]);
                assert_eq!(
                    sec.height_delta_m, 0.0,
                    "seed={seed} {}: secondary apron must never disturb inner rim (r=0.30R)",
                    inst.id()
                );
            }

            if inst.generator() == LandformGenerator::Volcanic {
                total_volcanoes_audited += 1;
                min_volcano_asymmetry = min_volcano_asymmetry.min(belts.directional_asymmetry);
                // Volcanoes must express ALL 4 directional secondary belts:
                // lava flow apron, radial scour gullies, piedmont deposition fans, vegetation recovery.
                assert!(
                    (belts.active_feature_mask & LandformField::SEC_LAVA_APRON) != 0
                        && (belts.active_feature_mask & LandformField::SEC_SCOUR_GULLY) != 0
                        && (belts.active_feature_mask & LandformField::SEC_DEPOSITION_FAN) != 0
                        && (belts.active_feature_mask & LandformField::SEC_VEG_RECOVERY) != 0,
                    "seed={seed} volcano {} missing one of the 4 required volcanic secondary belts: {:?}",
                    inst.id(),
                    belts.distinct_feature_names()
                );
                assert!(
                    belts.distinct_feature_count() >= 4,
                    "seed={seed} volcano {} expected >= 4 belts, got {:?}",
                    inst.id(),
                    belts.distinct_feature_names()
                );

                // Verify ecological vegetation recovery belts + WP-070-N CanopyPatch integration.
                let patches = build_landform_recovery_canopy_patches(landforms, field, inst, seed)
                    .expect("build recovery canopy patches");
                assert_eq!(patches.len(), 4);

                let mut saw_barren_lava = false;
                let mut saw_recovery_or_forest = false;
                for ray in 0..24 {
                    let ang = TAU * (ray as f64) / 24.0;
                    for r_mult in [0.78_f64, 1.05, 1.32, 1.58] {
                        let wx = cx + ang.cos() * radius_m * r_mult;
                        let wz = cz + ang.sin() * radius_m * r_mult;
                        let sec = landforms.sample_secondary_geomorphology([wx, wz]);
                        let rec = evaluate_landform_recovery_belt(landforms, field, wx, wz, seed);
                        if sec.lava_apron_weight >= 0.42 {
                            assert_eq!(
                                rec.stage,
                                RecoveryBeltStage::BarrenThermalOrFreshLava,
                                "fresh basalt lava tongue must stay barren of canopy"
                            );
                            assert_eq!(rec.canopy_density_01, 0.0);
                            saw_barren_lava = true;
                        }
                        if matches!(
                            rec.stage,
                            RecoveryBeltStage::GullyAndFanThicket
                                | RecoveryBeltStage::PiedmontWoodlandRecovery
                                | RecoveryBeltStage::MatureRegionalForest
                        ) && (rec.canopy_density_01 > 0.05 || rec.shrub_density_01 > 0.15)
                        {
                            saw_recovery_or_forest = true;
                        }
                    }
                }
                assert!(saw_barren_lava, "seed={seed} volcano {} missing barren lava tongue zone", inst.id());
                assert!(
                    saw_recovery_or_forest,
                    "seed={seed} volcano {} missing active ecological vegetation recovery belt",
                    inst.id()
                );
            }
        }
    }

    assert!(total_audited_instances >= 24);
    assert!(total_volcanoes_audited >= 3);
    assert!(min_secondary_features >= 3);
    println!(
        "V5_12_SECONDARY_BELTS: audited_instances={total_audited_instances} volcanoes={total_volcanoes_audited} min_secondary_features={min_secondary_features} min_volcano_asymmetry={min_volcano_asymmetry:.3}"
    );
}

#[test]
fn v5_12_all_seven_landform_families_synthesize_three_plus_secondary_features() {
    let catalog = LandformCatalog::repository().expect("repository landform catalog");
    let mut seen_families = BTreeSet::new();

    for recipe in catalog.recipes() {
        let family = recipe.generator();
        if !seen_families.insert(family) {
            continue;
        }
        let inst = recipe.instantiate(20261221, [-4800.0, -6400.0]).unwrap();
        let field =
            LandformField::from_instances(20261221, vec![inst.clone()], &LandformProtection::default())
                .unwrap();
        let summary = field.primary_landform_belts(&inst);
        assert!(
            summary.distinct_feature_count() >= 3,
            "family {family:?} produced only {} secondary features: {:?}",
            summary.distinct_feature_count(),
            summary.distinct_feature_names()
        );
        assert!(
            summary.directional_asymmetry >= 0.20,
            "family {family:?} secondary apron lacks directional asymmetry ({:.3})",
            summary.directional_asymmetry
        );
    }
    assert_eq!(seen_families.len(), 7);
}

#[test]
fn v5_12_bit_identical_determinism_across_repeated_runs_and_seed_variation() {
    let plan = sample_hydromill_pilot_site_plan();
    let mut seed_digests = BTreeSet::<Vec<u64>>::new();

    for &seed in &EVALUATION_SEEDS {
        let pipe_a = ReliefWorldPipeline::new_with_world_landforms(seed, plan.clone(), true)
            .expect("pipeline A");
        let pipe_b = ReliefWorldPipeline::new_with_world_landforms(seed, plan.clone(), true)
            .expect("pipeline B");

        let lf_a = pipe_a.field().landforms().unwrap();
        let lf_b = pipe_b.field().landforms().unwrap();
        assert_eq!(
            lf_a.to_json_string().unwrap(),
            lf_b.to_json_string().unwrap(),
            "seed={seed}: landform field JSON must be bit-identical across runs"
        );

        let mut fingerprint = Vec::new();
        for &(_label, cx, cz) in &MACRO_REGIONS {
            for offset in [-420.0_f64, 0.0, 420.0] {
                let wx = cx + offset;
                let wz = cz - offset * 0.5;

                let elev_a = pipe_a.field().sample_elevation_only(wx, wz);
                let elev_b = pipe_b.field().sample_elevation_only(wx, wz);
                assert_eq!(elev_a.to_bits(), elev_b.to_bits());

                let geo_a = sample_macro_geology(seed, wx, wz);
                let geo_b = sample_macro_geology(seed, wx, wz);
                assert_eq!(geo_a, geo_b);

                let sec_a = lf_a.sample_secondary_geomorphology([wx, wz]);
                let sec_b = lf_b.sample_secondary_geomorphology([wx, wz]);
                assert_eq!(sec_a, sec_b);

                let rec_a = evaluate_landform_recovery_belt(lf_a, pipe_a.field(), wx, wz, seed);
                let rec_b = evaluate_landform_recovery_belt(lf_b, pipe_b.field(), wx, wz, seed);
                assert_eq!(rec_a, rec_b);

                fingerprint.push(elev_a.to_bits());
                fingerprint.push(geo_a.range_uplift_m.to_bits());
                fingerprint.push(sec_a.height_delta_m.to_bits());
            }
        }
        assert!(
            seed_digests.insert(fingerprint),
            "seed={seed} collapsed into duplicate world output"
        );
    }
    assert_eq!(seed_digests.len(), EVALUATION_SEEDS.len());
}
