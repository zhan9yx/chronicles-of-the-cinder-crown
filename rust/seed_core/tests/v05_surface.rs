//! WP-050-L comprehensive verification suite for geological strata, wetness,
//! soil depth, semantic surface material sampling, `terrain_blend` v0.5 adapters,
//! and direct integration with `WP-050-J` `mesher::mesh_tile`.

use std::collections::BTreeSet;
use std::f32::consts::FRAC_PI_2;

use seed_core::relief::fixtures::{
    HillsideMacroFieldFixture, MultiLayerTestFixture, OWNER_NATURAL_TERRAIN,
    OWNER_STONE_BRIDGE, sample_hydromill_pilot_site_plan,
};
use seed_core::relief::mesher::{NeighborColumns, mesh_tile};
use seed_core::relief::orography::OrographyField;
use seed_core::relief::surface::{
    LITHOLOGY_MAX_CODE, SOIL_DEPTH_MAX_M, WEIGHT_COBBLE_SAND_SNOW, WEIGHT_DAMP_EARTH_MOSS,
    WEIGHT_GRASS_TURF, WEIGHT_ROCK_STRATA, make_mesher_material_callback,
    make_mesher_material_callback_with_wetness, normalize_weights_strict, pack_custom_channels,
    sample_basin_wetness, sample_surface,
};
use seed_core::relief::watershed::solve_basin_with_boundaries;
use seed_core::relief::{
    BasinTile, BoundaryMode, ColumnSpans, ColumnTile, DEFAULT_TILE_CELLS, LithologyId, MacroField,
    MacroSample, ReliefMaterialId, SolidSpan, SpanFlags, SurfaceMaterialSample,
};
use seed_core::terrain_blend::{
    BlendBandwidth, GroundMaterial, blend_surface_weights, blend_to_semantic_weights,
    macro_sample_from_v04_slope, sample_v05_semantic_blend, surface_sample_to_legacy_blend,
};

fn assert_sample_invariants(sample: &SurfaceMaterialSample, label: &str) {
    assert!(
        sample.is_valid(),
        "[{label}] SurfaceMaterialSample failed is_valid(): {sample:?}"
    );
    assert!(
        sample.wetness.is_finite() && (0.0..=1.0).contains(&sample.wetness),
        "[{label}] wetness out of [0, 1]: {}",
        sample.wetness
    );
    assert!(
        sample.macro_slope_rad.is_finite()
            && sample.macro_slope_rad >= 0.0
            && sample.macro_slope_rad <= FRAC_PI_2 + 1e-5,
        "[{label}] macro_slope_rad out of [0, pi/2]: {}",
        sample.macro_slope_rad
    );
    assert!(
        sample.soil_depth_m.is_finite()
            && sample.soil_depth_m >= 0.0
            && sample.soil_depth_m <= SOIL_DEPTH_MAX_M + 1e-5,
        "[{label}] soil_depth_m out of [0, 2]: {}",
        sample.soil_depth_m
    );
    assert!(
        sample.exposure.is_finite() && (0.0..=1.0).contains(&sample.exposure),
        "[{label}] exposure out of [0, 1]: {}",
        sample.exposure
    );
    assert!(
        sample.curvature.is_finite() && (-1.0..=1.0).contains(&sample.curvature),
        "[{label}] curvature out of [-1, 1]: {}",
        sample.curvature
    );
    assert!(
        sample.strata_phase.is_finite() && (0.0..=1.0).contains(&sample.strata_phase),
        "[{label}] strata_phase out of [0, 1]: {}",
        sample.strata_phase
    );

    let mut w_sum = 0.0_f32;
    for (i, &w) in sample.weights.iter().enumerate() {
        assert!(
            w.is_finite() && w >= 0.0 && w <= 1.0,
            "[{label}] weights[{i}] invalid: {w}"
        );
        w_sum += w;
    }
    assert!(
        (w_sum - 1.0).abs() < 1e-5,
        "[{label}] weights sum {w_sum} drifted outside 1.0 +/- 1e-5: {:?}",
        sample.weights
    );

    for (i, &c0) in sample.custom0.iter().enumerate() {
        assert!(
            c0.is_finite() && (0.0..=1.0).contains(&c0),
            "[{label}] custom0[{i}] out of [0, 1]: {c0}"
        );
    }
    let mut c1_sum = 0.0_f32;
    for (i, &c1) in sample.custom1.iter().enumerate() {
        assert!(
            c1.is_finite() && (0.0..=1.0).contains(&c1),
            "[{label}] custom1[{i}] out of [0, 1]: {c1}"
        );
        assert!(
            (c1 - sample.weights[i]).abs() < 1e-6,
            "[{label}] custom1[{i}] ({c1}) != weights[{i}] ({})",
            sample.weights[i]
        );
        c1_sum += c1;
    }
    assert!(
        (c1_sum - 1.0).abs() < 1e-5,
        "[{label}] custom1 sum {c1_sum} drifted outside 1.0 +/- 1e-5"
    );

    let expected_lith_norm = f32::from(sample.lithology.as_u8()) / LITHOLOGY_MAX_CODE;
    assert!(
        (sample.custom0[0] - expected_lith_norm).abs() < 1e-6,
        "[{label}] custom0[0] lithology packing mismatch"
    );
    assert!(
        (sample.custom0[1] - sample.wetness).abs() < 1e-6,
        "[{label}] custom0[1] wetness packing mismatch"
    );
    let expected_slope_norm = (sample.macro_slope_rad / FRAC_PI_2).clamp(0.0, 1.0);
    assert!(
        (sample.custom0[2] - expected_slope_norm).abs() < 1e-6,
        "[{label}] custom0[2] macro_slope packing mismatch"
    );
    let expected_soil_norm = (sample.soil_depth_m / SOIL_DEPTH_MAX_M).clamp(0.0, 1.0);
    assert!(
        (sample.custom0[3] - expected_soil_norm).abs() < 1e-6,
        "[{label}] custom0[3] soil_depth packing mismatch"
    );
}

fn make_macro(
    elevation: f64,
    slope_2m_deg: f32,
    slope_6m_deg: f32,
    cliff_mask: f32,
    lithology: LithologyId,
    wetness: f32,
    boundary_mode: BoundaryMode,
) -> MacroSample {
    MacroSample {
        elevation,
        ridge_weight: cliff_mask * 0.65,
        cliff_mask,
        lithology,
        fault_offset: if cliff_mask > 0.4 { 3.5 } else { 0.0 },
        strata_phase: 0.35,
        slope_2m: slope_2m_deg.to_radians().tan(),
        slope_6m: slope_6m_deg.to_radians().tan(),
        wetness,
        boundary_mode,
    }
}

// ---------------------------------------------------------------------------
// 1. Exhaustive Weight Finiteness, Normalization & Adversarial NaN/Inf Resilience
// ---------------------------------------------------------------------------

#[test]
fn surface_weights_are_always_finite_non_negative_and_strictly_normalized() {
    let all_lithologies = [
        LithologyId::Limestone,
        LithologyId::Basalt,
        LithologyId::Granite,
        LithologyId::Shale,
        LithologyId::Sandstone,
        LithologyId::Alluvium,
        LithologyId::Scree,
        LithologyId::CoastalCliff,
    ];
    let all_materials = [
        ReliefMaterialId::GRASS_MEADOW,
        ReliefMaterialId::FOREST_DUFF,
        ReliefMaterialId::SOIL,
        ReliefMaterialId::LIMESTONE,
        ReliefMaterialId::BASALT,
        ReliefMaterialId::GRANITE,
        ReliefMaterialId::SHALE,
        ReliefMaterialId::SANDSTONE,
        ReliefMaterialId::SCREE,
        ReliefMaterialId::MOSSY_ROCK,
        ReliefMaterialId::WET_ROCK,
        ReliefMaterialId::ALLUVIAL_SILT,
        ReliefMaterialId::SAND,
        ReliefMaterialId::SNOW,
        ReliefMaterialId::ICE,
        ReliefMaterialId::COBBLE,
        ReliefMaterialId::ASHLAR,
        ReliefMaterialId::RETAINING_MASONRY,
        ReliefMaterialId::BRIDGE_MASONRY,
        ReliefMaterialId::PLINTH_MASONRY,
        ReliefMaterialId::WATER_CHANNEL_STONE,
        ReliefMaterialId::STONE,
    ];
    let normals = [
        [0.0, 1.0, 0.0],
        [0.0, -1.0, 0.0],
        [1.0, 0.0, 0.0],
        [0.0, 0.0, -1.0],
        [0.0, 0.80, -0.60],
        [0.0, 0.80, 0.60],
    ];
    let elevations = [-4.0, 1.0, 14.0, 42.0, 152.0, 260.0];
    let slopes_deg = [0.0_f32, 12.0, 32.0, 45.0, 68.0];

    for &lith in &all_lithologies {
        for &mat in &all_materials {
            for &elev in &elevations {
                for &slope_deg in &slopes_deg {
                    let cliff = if slope_deg >= 40.0 { 0.80 } else { 0.10 };
                    let mode = if slope_deg >= 40.0 {
                        BoundaryMode::NaturalCliff
                    } else {
                        BoundaryMode::WalkableBank
                    };
                    let ms = make_macro(elev, slope_deg, slope_deg, cliff, lith, 0.35, mode);
                    for &n in &normals {
                        let sample = sample_surface(-340.0, elev, -430.0, mat, &ms, 0.25, n);
                        assert_sample_invariants(
                            &sample,
                            &format!("{lith:?}/{mat:?}/y={elev}/s={slope_deg}/n={n:?}"),
                        );
                    }
                }
            }
        }
    }

    // Adversarial NaN / Inf / negative / zero-normal resilience
    let bad_macro = MacroSample {
        elevation: f64::NAN,
        ridge_weight: f32::INFINITY,
        cliff_mask: f32::NEG_INFINITY,
        lithology: LithologyId::CoastalCliff,
        fault_offset: f32::NAN,
        strata_phase: f32::NAN,
        slope_2m: f32::NAN,
        slope_6m: -5.0,
        wetness: f32::NAN,
        boundary_mode: BoundaryMode::WalkableBank,
    };
    let safe = sample_surface(
        f64::NAN,
        f64::INFINITY,
        f64::NEG_INFINITY,
        ReliefMaterialId::GRASS_MEADOW,
        &bad_macro,
        f32::NAN,
        [0.0, 0.0, 0.0],
    );
    assert_sample_invariants(&safe, "adversarial_nan_inf");

    let degenerate = normalize_weights_strict([-1.0, f32::NAN, f32::INFINITY, 0.0]);
    let dsum: f32 = degenerate.iter().sum();
    assert!((dsum - 1.0).abs() < 1e-5);
}

// ---------------------------------------------------------------------------
// 2. Solves the "Flat Green Cliff Tops" Bug (Macro Slope + Cliff Mask Gate)
// ---------------------------------------------------------------------------

#[test]
fn steep_cliff_tops_expose_bare_rock_instead_of_green_grass_even_on_upward_voxel_faces() {
    // Control: gentle valley meadow with horizontal face normal -> strong meadow grass & deep soil.
    let gentle_macro = make_macro(
        24.0,
        7.0,
        6.0,
        0.04,
        LithologyId::Limestone,
        0.25,
        BoundaryMode::WalkableBank,
    );
    let meadow = sample_surface(
        -260.0,
        24.0,
        -510.0,
        ReliefMaterialId::GRASS_MEADOW,
        &gentle_macro,
        0.15,
        [0.0, 1.0, 0.0],
    );
    assert_sample_invariants(&meadow, "gentle_meadow");
    assert!(
        meadow.weights[WEIGHT_GRASS_TURF] > 0.60,
        "gentle meadow should have dominant grass turf, got {:?}",
        meadow.weights
    );
    assert!(
        meadow.soil_depth_m > 0.80,
        "gentle valley floor should have deep soil (> 0.80 m), got {}",
        meadow.soil_depth_m
    );

    // Case A: >= 45 deg macro slope with cliff_mask = 0.0 and horizontal UP face normal -> < 5% grass!
    for &slope_deg in &[45.0_f32, 52.0, 68.0, 80.0] {
        let steep_macro = make_macro(
            34.0,
            slope_deg,
            slope_deg,
            0.0, // even without explicit cliff_mask!
            LithologyId::CoastalCliff,
            0.25,
            BoundaryMode::WalkableBank,
        );
        let cliff_top = sample_surface(
            -380.0,
            34.0,
            -420.0,
            ReliefMaterialId::GRASS_MEADOW,
            &steep_macro,
            0.0,
            [0.0, 1.0, 0.0], // horizontal 1m voxel ledge!
        );
        assert_sample_invariants(&cliff_top, &format!("steep_cliff_{slope_deg}deg"));
        assert!(
            cliff_top.weights[WEIGHT_GRASS_TURF] < 0.05,
            "slope {slope_deg} deg cliff top MUST have < 5% grass even on UP normal, got {:.4}",
            cliff_top.weights[WEIGHT_GRASS_TURF]
        );
        assert!(
            cliff_top.weights[WEIGHT_ROCK_STRATA] > 0.70,
            "slope {slope_deg} deg cliff top MUST expose dominant rock strata, got {:.4}",
            cliff_top.weights[WEIGHT_ROCK_STRATA]
        );
        assert!(
            cliff_top.soil_depth_m < 0.12,
            "steep cliff top should have near-zero soil depth, got {:.4} m",
            cliff_top.soil_depth_m
        );
    }

    // Case B: cliff_mask >= 0.45 on a moderate macro ledge -> exposes stratified cliff rock!
    let masked_cliff = make_macro(
        30.0,
        24.0,
        22.0,
        0.52,
        LithologyId::CoastalCliff,
        0.30,
        BoundaryMode::NaturalCliff,
    );
    let masked_top = sample_surface(
        -370.0,
        30.0,
        -422.0,
        ReliefMaterialId::GRASS_MEADOW,
        &masked_cliff,
        0.0,
        [0.0, 1.0, 0.0],
    );
    assert_sample_invariants(&masked_top, "masked_cliff_top");
    assert!(
        masked_top.weights[WEIGHT_GRASS_TURF] < 0.05,
        "cliff_mask=0.52 ledge must shed grass (< 5%), got {:.4}",
        masked_top.weights[WEIGHT_GRASS_TURF]
    );
    assert!(
        masked_top.weights[WEIGHT_ROCK_STRATA] > 0.70,
        "cliff_mask=0.52 ledge must expose bare cliff rock, got {:.4}",
        masked_top.weights[WEIGHT_ROCK_STRATA]
    );

    // Case C: Sweep real OrographyField along the Hydro-Mill south coastal bluffs (`z = -445..-375`).
    // Compare naive normal-only green painting (100% mis-painted) vs v0.5 `sample_surface`.
    let plan = sample_hydromill_pilot_site_plan();
    let field = OrographyField::new(202604, plan);
    let mut steep_top_count = 0usize;
    let mut steep_top_green_mispaints = 0usize;
    let mut max_steep_grass_w = 0.0_f32;
    let mut gentle_grass_count = 0usize;

    for z_step in (-450..=-370).step_by(2) {
        for x_step in (-455..=-250).step_by(3) {
            let x = f64::from(x_step);
            let z = f64::from(z_step);
            let ms = field.sample_macro(x, z);
            let slope_6m_deg = ms.slope_6m.atan().to_degrees();
            let s = sample_surface(
                x,
                ms.elevation,
                z,
                ReliefMaterialId::GRASS_MEADOW,
                &ms,
                0.0,
                [0.0, 1.0, 0.0],
            );
            assert_sample_invariants(&s, "orography_bluff_sweep");
            if slope_6m_deg >= 45.0 {
                steep_top_count += 1;
                max_steep_grass_w = max_steep_grass_w.max(s.weights[WEIGHT_GRASS_TURF]);
                if s.weights[WEIGHT_GRASS_TURF] >= 0.05 {
                    steep_top_green_mispaints += 1;
                }
            } else if slope_6m_deg <= 12.0 && ms.cliff_mask < 0.20 && ms.elevation > 10.0 {
                if s.weights[WEIGHT_GRASS_TURF] > 0.50 {
                    gentle_grass_count += 1;
                }
            }
        }
    }

    assert!(
        steep_top_count >= 25,
        "Hydro-Mill south coastal bluffs should yield >= 25 steep (>=45 deg) cells, got {steep_top_count}"
    );
    assert_eq!(
        steep_top_green_mispaints, 0,
        "ZERO steep (>=45 deg) cliff tops may be mis-painted with >=5% grass (max={max_steep_grass_w:.4})"
    );
    assert!(
        gentle_grass_count >= 10,
        "gentle coastal benches should still render meadow grass (got {gentle_grass_count})"
    );
}

// ---------------------------------------------------------------------------
// 3. Wet Cliff, Coastal Tide Splash, Overhang Seepage & Riparian Basin Wetness
// ---------------------------------------------------------------------------

#[test]
fn wetness_responds_to_fluvial_basin_coastal_tide_and_cliff_overhang_seepage() {
    let dry_cliff = make_macro(
        28.0,
        55.0,
        52.0,
        0.82,
        LithologyId::Basalt,
        0.15,
        BoundaryMode::NaturalCliff,
    );

    // 1. Riparian basin wetness monotonically elevates surface wetness & wet-moss weight.
    let s_dry = sample_surface(
        -327.0,
        28.0,
        -480.0,
        ReliefMaterialId::BASALT,
        &dry_cliff,
        0.0,
        [1.0, 0.0, 0.0],
    );
    let s_mid = sample_surface(
        -327.0,
        28.0,
        -480.0,
        ReliefMaterialId::BASALT,
        &dry_cliff,
        0.55,
        [1.0, 0.0, 0.0],
    );
    let s_wet = sample_surface(
        -327.0,
        28.0,
        -480.0,
        ReliefMaterialId::BASALT,
        &dry_cliff,
        0.95,
        [1.0, 0.0, 0.0],
    );
    assert_sample_invariants(&s_dry, "riparian_dry");
    assert_sample_invariants(&s_mid, "riparian_mid");
    assert_sample_invariants(&s_wet, "riparian_wet");
    assert!(s_dry.wetness < s_mid.wetness && s_mid.wetness < s_wet.wetness);
    assert!(s_wet.wetness >= 0.90);
    assert!(
        s_wet.weights[WEIGHT_DAMP_EARTH_MOSS] > s_dry.weights[WEIGHT_DAMP_EARTH_MOSS] + 0.12,
        "wet riparian basalt cliff must grow mossy dampness (dry={:.3}, wet={:.3})",
        s_dry.weights[WEIGHT_DAMP_EARTH_MOSS],
        s_wet.weights[WEIGHT_DAMP_EARTH_MOSS]
    );

    // 2. Coastal low tide & wave-spray zone boosts wetness vs dry highland cliff.
    let low_coast = make_macro(
        1.2,
        62.0,
        58.0,
        0.88,
        LithologyId::CoastalCliff,
        0.20,
        BoundaryMode::NaturalCliff,
    );
    let high_coast = make_macro(
        36.0,
        62.0,
        58.0,
        0.88,
        LithologyId::CoastalCliff,
        0.20,
        BoundaryMode::NaturalCliff,
    );
    let tide_sample = sample_surface(
        -410.0,
        1.2,
        -395.0,
        ReliefMaterialId::LIMESTONE,
        &low_coast,
        0.0,
        [0.0, 0.0, 1.0],
    );
    let upper_sample = sample_surface(
        -410.0,
        36.0,
        -430.0,
        ReliefMaterialId::LIMESTONE,
        &high_coast,
        0.0,
        [0.0, 0.0, 1.0],
    );
    assert_sample_invariants(&tide_sample, "coastal_tide");
    assert_sample_invariants(&upper_sample, "coastal_upper");
    assert!(
        tide_sample.wetness > upper_sample.wetness + 0.45,
        "tidal coastal cliff must be much wetter than upper dry cliff (tide={:.3}, upper={:.3})",
        tide_sample.wetness,
        upper_sample.wetness
    );

    // 3. Cliff overhang / arch ceiling (`face_normal = [0, -1, 0]`) accumulates seepage & zero grass.
    let overhang = sample_surface(
        -370.0,
        22.0,
        -425.0,
        ReliefMaterialId::GRASS_MEADOW,
        &dry_cliff,
        0.0,
        [0.0, -1.0, 0.0],
    );
    assert_sample_invariants(&overhang, "cliff_overhang");
    assert!(
        overhang.wetness > s_dry.wetness + 0.20,
        "cliff overhang ceiling should show damp seepage (overhang={:.3}, dry_wall={:.3})",
        overhang.wetness,
        s_dry.wetness
    );
    assert!(
        overhang.weights[WEIGHT_GRASS_TURF] < 1e-4,
        "overhang ceiling must never carry grass turf"
    );
    assert!(overhang.weights[WEIGHT_ROCK_STRATA] > 0.60);

    // 4. Real watershed `BasinTile` bilinear lookup via `sample_basin_wetness`.
    let mut basin = BasinTile::new(0, 0, 8, 8, 8.0).expect("valid basin");
    if let Some(idx) = basin.cell_index(3, 4) {
        basin.wetness[idx] = 0.92;
    }
    if let Some(idx) = basin.cell_index(4, 4) {
        basin.wetness[idx] = 0.64;
    }
    let w_center = sample_basin_wetness(&basin, 3.5 * 8.0, 4.5 * 8.0);
    let w_mid = sample_basin_wetness(&basin, 4.0 * 8.0, 4.5 * 8.0);
    let w_outside = sample_basin_wetness(&basin, -100.0, -100.0);
    assert!((w_center - 0.92).abs() < 1e-5);
    assert!((w_mid - 0.78).abs() < 1e-4);
    assert_eq!(w_outside, 0.0);

    // Also test solving a real watershed basin on `HillsideMacroFieldFixture` and feeding it into `sample_basin_wetness`.
    let fixture_field = HillsideMacroFieldFixture::default();
    let plan = sample_hydromill_pilot_site_plan();
    let solved_basin = solve_basin_with_boundaries(-4, -5, 8.0, 16, &[], &fixture_field, &plan);
    let (best_idx, max_basin_w) = solved_basin
        .wetness
        .iter()
        .copied()
        .enumerate()
        .fold((0usize, 0.0_f32), |(bi, bw), (i, w)| {
            if w > bw { (i, w) } else { (bi, bw) }
        });
    assert!(
        max_basin_w > 0.1,
        "solved watershed basin should generate non-zero riparian wetness"
    );
    let lx = (best_idx as u32) % solved_basin.width;
    let lz = (best_idx as u32) / solved_basin.width;
    let wx = ((solved_basin.tile_x * i64::from(solved_basin.width) + i64::from(lx)) as f64 + 0.5)
        * f64::from(solved_basin.cell_size_m);
    let wz = ((solved_basin.tile_z * i64::from(solved_basin.height) + i64::from(lz)) as f64 + 0.5)
        * f64::from(solved_basin.cell_size_m);
    let sampled_w = sample_basin_wetness(&solved_basin, wx, wz);
    assert!(
        (sampled_w - max_basin_w).abs() < 1e-4,
        "bilinear sample_basin_wetness at cell center must match exact basin cell wetness"
    );
}

// ---------------------------------------------------------------------------
// 4. Lithology Diversity & High North-Slope Alpine Snowline
// ---------------------------------------------------------------------------

#[test]
fn lithology_diversity_and_alpine_north_snowline_behave_physically() {
    let lithologies = [
        (LithologyId::CoastalCliff, ReliefMaterialId::LIMESTONE),
        (LithologyId::Granite, ReliefMaterialId::GRANITE),
        (LithologyId::Limestone, ReliefMaterialId::LIMESTONE),
        (LithologyId::Basalt, ReliefMaterialId::BASALT),
        (LithologyId::Shale, ReliefMaterialId::SHALE),
        (LithologyId::Sandstone, ReliefMaterialId::SANDSTONE),
        (LithologyId::Alluvium, ReliefMaterialId::ALLUVIAL_SILT),
        (LithologyId::Scree, ReliefMaterialId::SCREE),
    ];

    let mut packed_codes = BTreeSet::new();
    for &(lith, mat) in &lithologies {
        let ms = make_macro(40.0, 50.0, 48.0, 0.75, lith, 0.25, BoundaryMode::NaturalCliff);
        let s = sample_surface(-200.0, 40.0, -500.0, mat, &ms, 0.10, [1.0, 0.0, 0.0]);
        assert_sample_invariants(&s, &format!("lith_{lith:?}"));
        assert_eq!(s.lithology, lith);
        packed_codes.insert(s.custom0[0].to_bits());
    }
    assert_eq!(
        packed_codes.len(),
        8,
        "all 8 lithologies must encode distinct normalized custom0[0] channels"
    );

    // Real OrographyField across harbor, south coast, west basalt crags, capital, and northern alps
    // produces rich lithology diversity.
    let plan = sample_hydromill_pilot_site_plan();
    let field = OrographyField::new(202604, plan);
    let probe_points = [
        (-420.0, -428.0), // South coastal cliff -> CoastalCliff
        (-920.0, -220.0), // West outer basalt headland -> Basalt
        (-290.0, -2960.0), // Northern sovereign granite peak -> Granite
        (-327.0, -355.0), // West gorge cove bottom -> Alluvium
        (40.0, -680.0),   // Capital amphitheater limestone -> Limestone
        (-600.0, -700.0), // Wilderness hills -> Limestone/Sandstone/Shale/Scree
        (800.0, -900.0),
        (-1300.0, -2860.0),
        (-400.0, -405.0),
    ];
    let mut observed_liths = BTreeSet::new();
    for &(x, z) in &probe_points {
        let ms = field.sample_macro(x, z);
        let s = sample_surface(
            x,
            ms.elevation,
            z,
            ms.lithology.default_material(),
            &ms,
            0.0,
            [0.0, 1.0, 0.0],
        );
        assert_sample_invariants(&s, "orography_lith_probe");
        observed_liths.insert(s.lithology);
    }
    assert!(
        observed_liths.contains(&LithologyId::CoastalCliff)
            && observed_liths.contains(&LithologyId::Granite)
            && observed_liths.contains(&LithologyId::Basalt),
        "world orography must surface CoastalCliff, Granite, and Basalt (observed={observed_liths:?})"
    );
    assert!(
        observed_liths.len() >= 4,
        "expected >= 4 distinct lithologies across world probes, got {observed_liths:?}"
    );

    // High alpine north-facing slope (`-Z` is North in Godot) accumulates snow lower than south slope,
    // while sheer alpine cliff walls shed snow to bare Granite rock.
    let alpine_macro = make_macro(
        186.0,
        24.0,
        22.0,
        0.15,
        LithologyId::Granite,
        0.20,
        BoundaryMode::WalkableBank,
    );
    let north_slope = sample_surface(
        -290.0,
        186.0,
        -2700.0,
        ReliefMaterialId::GRANITE,
        &alpine_macro,
        0.0,
        [0.0, 0.85, -0.5268], // faces North (-Z)
    );
    let south_slope = sample_surface(
        -290.0,
        186.0,
        -2700.0,
        ReliefMaterialId::GRANITE,
        &alpine_macro,
        0.0,
        [0.0, 0.85, 0.5268], // faces South (+Z)
    );
    let sheer_alpine_macro = make_macro(
        260.0,
        66.0,
        64.0,
        0.85,
        LithologyId::Granite,
        0.15,
        BoundaryMode::NaturalCliff,
    );
    let sheer_alpine = sample_surface(
        -290.0,
        260.0,
        -2850.0,
        ReliefMaterialId::GRANITE,
        &sheer_alpine_macro,
        0.0,
        [0.0, 1.0, 0.0],
    );
    assert_sample_invariants(&north_slope, "alpine_north_slope");
    assert_sample_invariants(&south_slope, "alpine_south_slope");
    assert_sample_invariants(&sheer_alpine, "alpine_sheer_cliff");
    assert!(
        north_slope.weights[WEIGHT_COBBLE_SAND_SNOW]
            > south_slope.weights[WEIGHT_COBBLE_SAND_SNOW] + 0.15,
        "high north slope must hold more snow than south slope at same altitude (north={:.3}, south={:.3})",
        north_slope.weights[WEIGHT_COBBLE_SAND_SNOW],
        south_slope.weights[WEIGHT_COBBLE_SAND_SNOW]
    );
    assert!(
        sheer_alpine.weights[WEIGHT_ROCK_STRATA] > 0.80,
        "sheer 64 deg alpine cliff must shed snow and expose bare granite rock (rock={:.3})",
        sheer_alpine.weights[WEIGHT_ROCK_STRATA]
    );
}

// ---------------------------------------------------------------------------
// 5. Direct Integration with WP-050-J `mesher::mesh_tile`
// ---------------------------------------------------------------------------

#[test]
fn surface_sampler_plugs_directly_into_mesher_mesh_tile_with_valid_semantic_channels() {
    // 5a. Standard multi-layer mesher fixture (arch + bridge + basement + flume) with real field.
    let fixture = MultiLayerTestFixture::build();
    let macro_field = HillsideMacroFieldFixture::default();
    let mut basin = BasinTile::new(0, 0, 8, 8, 4.0).expect("valid basin");
    for lz in 0..8 {
        for lx in 0..8 {
            if let Some(i) = basin.cell_index(lx, lz) {
                basin.wetness[i] = if (2..=4).contains(&lx) { 0.82 } else { 0.15 };
            }
        }
    }

    let mat_cb = make_mesher_material_callback(&macro_field, Some(&basin));
    let pkt = mesh_tile(
        &fixture.mesher_tile,
        0,
        &NeighborColumns::none(),
        Some(&mat_cb),
    );
    pkt.validate_geometry()
        .expect("meshed fixture packet must have valid geometry");
    pkt.verify_digest()
        .expect("meshed fixture packet digest must verify");
    assert!(!pkt.positions.is_empty());

    let mut saw_masonry = false;
    let mut saw_wet_channel = false;
    let mut saw_grass = false;
    for v in 0..pkt.positions.len() {
        let c0 = pkt.custom0[v];
        let c1 = pkt.custom1[v];
        assert!(
            c0.iter().all(|x| x.is_finite() && (0.0..=1.0).contains(x)),
            "vertex {v} custom0 out of [0,1]: {c0:?}"
        );
        let sum: f32 = c1.iter().sum();
        assert!(
            c1.iter().all(|x| x.is_finite() && *x >= 0.0) && (sum - 1.0).abs() < 1e-5,
            "vertex {v} custom1 weights not normalized (sum={sum}): {c1:?}"
        );
        if c1[WEIGHT_COBBLE_SAND_SNOW] > 0.70 && c0[3] <= 0.01 {
            saw_masonry = true;
        }
        if c0[1] > 0.70 {
            saw_wet_channel = true;
        }
        if c1[WEIGHT_GRASS_TURF] > 0.50 {
            saw_grass = true;
        }
    }
    assert!(saw_masonry, "bridge/flume vertices must pack zero-soil masonry weights");
    assert!(saw_wet_channel, "basin/flume vertices must carry elevated wetness in custom0[1]");
    assert!(saw_grass, "gentle meadow vertices in fixture must carry grass_turf weights");

    // 5b. Real stepped Hydro-Mill south coastal cliff tile built directly from `OrographyField`
    //     at tile (-13, -14) covering x in [-416, -384), z in [-448, -416) (Bluff 1A sheer drop!).
    let plan = sample_hydromill_pilot_site_plan();
    let revision = plan.make_revision(0, 1);
    let orography = OrographyField::new(202604, plan);
    let mut bluff_tile =
        ColumnTile::new(-13, -14, DEFAULT_TILE_CELLS, 1.0, 0, revision).expect("valid bluff tile");
    let (ox_q, oz_q) = bluff_tile.origin_q().expect("tile origin");
    let ox = ox_q.to_meters();
    let oz = oz_q.to_meters();

    for lz in 0..DEFAULT_TILE_CELLS {
        for lx in 0..DEFAULT_TILE_CELLS {
            let wx = ox + f64::from(lx) + 0.5;
            let wz = oz + f64::from(lz) + 0.5;
            let ms = orography.sample_macro(wx, wz);
            // Deliberately tag every column GRASS_MEADOW to prove `sample_surface` prevents
            // flat green cliff tops strictly from true multi-scale macro slope & cliff_mask!
            let top_y = (ms.elevation * 2.0).round() * 0.5;
            let span = SolidSpan::from_meters(
                -6.0,
                top_y.max(-5.0),
                ReliefMaterialId::GRASS_MEADOW,
                OWNER_NATURAL_TERRAIN,
                SpanFlags::WALKABLE | SpanFlags::NATURAL_TERRAIN,
            )
            .expect("valid bluff span");
            bluff_tile
                .set_column(lx, lz, ColumnSpans::single(span).expect("single span"))
                .expect("set bluff col");
        }
    }

    // Add a stone bridge span over one cell so masonry & natural rock coexist in the same packet.
    let bridge_deck = SolidSpan::from_meters(
        38.0,
        39.5,
        ReliefMaterialId::BRIDGE_MASONRY,
        OWNER_STONE_BRIDGE,
        SpanFlags::WALKABLE | SpanFlags::BRIDGE_DECK,
    )
    .expect("bridge deck");
    if let Some(col) = bluff_tile.get_column_mut(16, 16) {
        col.insert_overwrite(bridge_deck).expect("insert bridge");
    }

    let bluff_cb = make_mesher_material_callback_with_wetness(&orography, |x, _z| {
        if (x + 400.0).abs() < 4.0 { 0.85 } else { 0.0 }
    });
    let bluff_pkt = mesh_tile(&bluff_tile, 0, &NeighborColumns::none(), Some(&bluff_cb));
    bluff_pkt
        .validate_geometry()
        .expect("bluff MeshPacket geometry valid");
    bluff_pkt
        .verify_digest()
        .expect("bluff MeshPacket digest valid");

    let mut steep_up_verts = 0usize;
    let mut steep_up_mispainted = 0usize;
    let mut wet_seep_verts = 0usize;
    for v in 0..bluff_pkt.positions.len() {
        let n = bluff_pkt.normals[v];
        let c0 = bluff_pkt.custom0[v];
        let c1 = bluff_pkt.custom1[v];
        let sum: f32 = c1.iter().sum();
        assert!((sum - 1.0).abs() < 1e-5, "bluff vertex {v} custom1 sum={sum}");

        // Upward horizontal voxel top (`n.y > 0.9`) with macro slope >= 45 deg (`c0[2] >= 0.5`)
        if n[1] > 0.9 && c0[2] >= 0.50 {
            steep_up_verts += 1;
            if c1[WEIGHT_GRASS_TURF] >= 0.05 {
                steep_up_mispainted += 1;
            }
        }
        if c0[1] >= 0.80 {
            wet_seep_verts += 1;
        }
    }

    assert!(
        steep_up_verts >= 20,
        "bluff tile must contain >= 20 steep (>=45 deg) upward voxel top vertices, got {steep_up_verts}"
    );
    assert_eq!(
        steep_up_mispainted, 0,
        "ZERO steep bluff top vertices may exceed 5% grass weight in meshed MeshPacket"
    );
    assert!(
        wet_seep_verts >= 8,
        "custom wetness callback must flow into MeshPacket custom0[1]"
    );
}

// ---------------------------------------------------------------------------
// 6. Legacy `terrain_blend.rs` Preservation & v0.5 Adapter Contract
// ---------------------------------------------------------------------------

#[test]
fn terrain_blend_preserves_v04_behavior_and_bridges_cleanly_to_v05() {
    let bw = BlendBandwidth::default();
    let legacy_meadow = blend_surface_weights(22_000, 6.0, 25_000, 25_000, 0, &bw);
    assert_eq!(legacy_meadow.dominant, GroundMaterial::GrassMeadow);
    let sem_w = blend_to_semantic_weights(&legacy_meadow);
    assert!((sem_w.iter().sum::<f32>() - 1.0).abs() < 1e-5);
    assert!(sem_w[WEIGHT_GRASS_TURF] > 0.85);

    let (c0, c1) = pack_custom_channels(LithologyId::CoastalCliff, 0.72, 0.90, 0.05, [0.0, 0.8, 0.2, 0.0]);
    assert!((c0[0] - 1.0).abs() < 1e-6);
    assert!((c0[1] - 0.72).abs() < 1e-6);
    assert!((c1.iter().sum::<f32>() - 1.0).abs() < 1e-5);

    let cliff_macro = macro_sample_from_v04_slope(34.0, 50.0, LithologyId::CoastalCliff, 0.40);
    let v05_cliff = sample_v05_semantic_blend(
        -390.0,
        34.0,
        -425.0,
        ReliefMaterialId::GRASS_MEADOW,
        &cliff_macro,
        0.10,
        [0.0, 1.0, 0.0],
        100, // near terrace edge: must NOT overwrite NaturalCliff with paving!
        100,
        &bw,
    );
    assert_sample_invariants(&v05_cliff, "v05_cliff_no_pave_overwrite");
    assert!(v05_cliff.weights[WEIGHT_GRASS_TURF] < 0.05);
    assert!(v05_cliff.weights[WEIGHT_ROCK_STRATA] > 0.65);

    let roundtrip_legacy = surface_sample_to_legacy_blend(&v05_cliff, 34.0, 0.0);
    assert_eq!(roundtrip_legacy.dominant, GroundMaterial::CliffRock);
}
