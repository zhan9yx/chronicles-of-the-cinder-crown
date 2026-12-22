//! Geological strata, wetness, soil depth, and semantic surface material sampler (`WP-050-L`).
//!
//! Replaces v0.4 vertex-color green inference with physically grounded multi-scale surface
//! attributes packed into `CUSTOM0`/`CUSTOM1` vertex channels for `WP-050-J`'s `mesher::mesh_tile`
//! and `godot/shaders/seed_terrain_triplanar_pbr.gdshader`:
//! - `custom0 = [lithology_norm, wetness, macro_slope_norm, soil_depth_norm]` (all in `[0.0, 1.0]`)
//! - `custom1 = weights = [grass_turf, rock_strata, damp_earth_moss, cobble_sand_snow]`
//!   (all finite, non-negative, summing to `1.0 +/- 1e-5`)
//!
//! Solves the "flat green cliff tops" bug by evaluating rock exposure from true multi-scale
//! macro slopes (`macro_sample.slope_2m`, `macro_sample.slope_6m`), `macro_sample.cliff_mask`,
//! convexity, weathering exposure, soil depth, AND local `face_normal`. Even horizontal 1 m
//! voxel tops (`face_normal = [0, 1, 0]`) inside steep cliff zones (`slope_6m >= 38 deg` or
//! `cliff_mask >= 0.45`) expose stratified bedrock / scree instead of bright meadow grass.

use std::f32::consts::FRAC_PI_2;

use serde::{Deserialize, Serialize};

pub use super::orography::rock_formation::bedding_normal_deviation_deg;
use super::orography::rock_formation::RockFormationField;
use super::types::{
    BasinTile, BoundaryMode, LithologyId, MacroField, MacroSample, ReliefMaterialId,
    SurfaceMaterialSample,
};

// ---------------------------------------------------------------------------
// Semantic Channel Layout Constants (Shared with WP-050-J & Triplanar Shader)
// ---------------------------------------------------------------------------

/// `weights[0]` / `custom1.x`: dry or lush meadow grass and upland turf.
pub const WEIGHT_GRASS_TURF: usize = 0;

/// `weights[1]` / `custom1.y`: exposed stratified bedrock, coastal cliffs, alpine granite, scree.
pub const WEIGHT_ROCK_STRATA: usize = 1;

/// `weights[2]` / `custom1.z`: damp forest duff, moss-draped wet rock, riparian earth/humus.
pub const WEIGHT_DAMP_EARTH_MOSS: usize = 2;

/// `weights[3]` / `custom1.w`: dressed cobble/ashlar masonry, coastal beach sand, or alpine snow.
pub const WEIGHT_COBBLE_SAND_SNOW: usize = 3;

/// Maximum `LithologyId::as_u8()` enum code (`7` = `CoastalCliff`), used to pack `custom0[0]`.
pub const LITHOLOGY_MAX_CODE: f32 = 7.0;

/// Normalization ceiling for `soil_depth_m` in meters (`2.0 m -> 1.0`), matching `mesher.rs`.
pub const SOIL_DEPTH_MAX_M: f32 = 2.0;

/// Normalization ceiling for `macro_slope_rad` in radians (`PI / 2 -> 1.0`), matching `mesher.rs`.
pub const MACRO_SLOPE_MAX_RAD: f32 = FRAC_PI_2;

/// Macro slope threshold in degrees (`38 deg`) where horizontal cliff-top ledges shed meadow grass.
pub const CLIFF_SLOPE_EXPOSURE_DEG: f32 = 38.0;

/// Macro `cliff_mask` threshold (`0.45`) where horizontal ledges expose bare stratified cliff rock.
pub const CLIFF_MASK_EXPOSURE_THRESHOLD: f32 = 0.45;

// ---------------------------------------------------------------------------
// Configuration & Channel Packing Helpers
// ---------------------------------------------------------------------------

/// Tunable geological surface material thresholds (defaults match v0.5.0 Section 3.4).
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct SurfaceSamplerConfig {
    /// Sea-level tidal/wave splash upper bound in meters.
    pub coastal_splash_top_m: f32,
    /// Extra coastal wave-spray reach on exposed `CoastalCliff` headlands in meters.
    pub coastal_cliff_spray_top_m: f32,
    /// Base alpine snowline elevation in meters (lowered on north-facing slopes `-Z`).
    pub alpine_snowline_m: f32,
    /// Snowline lowering in meters on full north-facing aspects (`face_normal.z = -1`).
    pub north_aspect_snow_shift_m: f32,
    /// Macro slope in degrees where grass begins thinning toward exposed rock.
    pub grass_thin_start_deg: f32,
    /// Macro slope in degrees where grass is completely shed in favor of cliff rock.
    pub grass_shed_end_deg: f32,
    /// `cliff_mask` value where cliff-rock grass suppression begins.
    pub cliff_mask_suppress_start: f32,
    /// `cliff_mask` value where cliff-rock grass suppression reaches 100%.
    pub cliff_mask_suppress_end: f32,
}

impl Default for SurfaceSamplerConfig {
    fn default() -> Self {
        Self {
            coastal_splash_top_m: 4.5,
            coastal_cliff_spray_top_m: 8.5,
            alpine_snowline_m: 178.0,
            north_aspect_snow_shift_m: 26.0,
            grass_thin_start_deg: 24.0,
            grass_shed_end_deg: 40.0,
            cliff_mask_suppress_start: 0.28,
            cliff_mask_suppress_end: 0.45,
        }
    }
}

/// Strictly normalize 4 surface material weights so every channel is finite, `>= 0.0`,
/// and `|sum - 1.0| < 1e-6` (well inside the `1e-5` contract tolerance).
#[inline]
pub fn normalize_weights_strict(raw: [f32; 4]) -> [f32; 4] {
    let mut w = [0.0_f32; 4];
    let mut sum = 0.0_f64;
    for i in 0..4 {
        let v = raw[i];
        if v.is_finite() && v > 0.0 {
            w[i] = v;
            sum += f64::from(v);
        }
    }
    if sum <= 1e-9 {
        return [0.0, 1.0, 0.0, 0.0];
    }
    let inv = 1.0 / sum;
    let mut out = [0.0_f32; 4];
    let mut best_idx = 0usize;
    let mut best_val = -1.0_f32;
    let mut f32_sum = 0.0_f32;
    for i in 0..4 {
        let norm = (f64::from(w[i]) * inv).clamp(0.0, 1.0) as f32;
        out[i] = norm;
        f32_sum += norm;
        if norm > best_val {
            best_val = norm;
            best_idx = i;
        }
    }
    // Absorb any 1-2 ULP rounding residual into the dominant channel so `sum == 1.0` tightly.
    let residual = 1.0_f32 - f32_sum;
    if residual.is_finite() {
        out[best_idx] = (out[best_idx] + residual).clamp(0.0, 1.0);
    }
    out
}

/// Pack geological surface attributes into shader-ready `(custom0, custom1)` matching `WP-050-J`:
/// - `custom0 = [lithology_norm, wetness, macro_slope_norm, soil_depth_norm]`
/// - `custom1 = [grass_turf, rock_strata, damp_earth_moss, cobble_sand_snow]`
#[inline]
pub fn pack_custom_channels(
    lithology: LithologyId,
    wetness: f32,
    macro_slope_rad: f32,
    soil_depth_m: f32,
    weights: [f32; 4],
) -> ([f32; 4], [f32; 4]) {
    let lithology_norm = (f32::from(lithology.as_u8()) / LITHOLOGY_MAX_CODE).clamp(0.0, 1.0);
    let wet = clamp01(wetness);
    let slope_norm = if macro_slope_rad.is_finite() {
        (macro_slope_rad.abs() / MACRO_SLOPE_MAX_RAD).clamp(0.0, 1.0)
    } else {
        0.0
    };
    let soil_norm = if soil_depth_m.is_finite() {
        (soil_depth_m.max(0.0) / SOIL_DEPTH_MAX_M).clamp(0.0, 1.0)
    } else {
        0.0
    };
    let norm_weights = normalize_weights_strict(weights);
    ([lithology_norm, wet, slope_norm, soil_norm], norm_weights)
}

// ---------------------------------------------------------------------------
// Primary Surface Sampler Entry Points
// ---------------------------------------------------------------------------

/// Sample physically grounded geological lithology, wetness, multi-scale macro slope,
/// soil depth, strata phase, and 4 normalized surface material weights
/// (`[grass_turf, rock_strata, damp_earth_moss, cobble_sand_snow]`) packed into
/// `custom0`/`custom1`.
pub fn sample_surface(
    x: f64,
    y: f64,
    z: f64,
    base_mat: ReliefMaterialId,
    macro_sample: &MacroSample,
    basin_wetness: f32,
    face_normal: [f32; 3],
) -> SurfaceMaterialSample {
    sample_surface_with_config(
        x,
        y,
        z,
        base_mat,
        macro_sample,
        basin_wetness,
        face_normal,
        &SurfaceSamplerConfig::default(),
    )
}

/// Variant of [`sample_surface`] accepting an explicit [`SurfaceSamplerConfig`].
#[allow(clippy::too_many_arguments)]
pub fn sample_surface_with_config(
    x: f64,
    y: f64,
    z: f64,
    base_mat: ReliefMaterialId,
    macro_sample: &MacroSample,
    basin_wetness: f32,
    face_normal: [f32; 3],
    cfg: &SurfaceSamplerConfig,
) -> SurfaceMaterialSample {
    // 1. Sanitize all floating-point inputs so NaN/Inf never leak into GPU vertex attributes.
    let sx = if x.is_finite() { x } else { 0.0 };
    let sy = if y.is_finite() { y } else { 0.0 };
    let sz = if z.is_finite() { z } else { 0.0 };
    let y_f32 = sy as f32;

    let normal = sanitize_normal(face_normal);
    let face_up = normal[1].clamp(-1.0, 1.0);
    let is_underside = face_up < -0.25;
    let is_vertical_wall = face_up.abs() < 0.55;
    let face_angle_rad = if face_up < 0.0 {
        FRAC_PI_2
    } else {
        face_up.acos().clamp(0.0, FRAC_PI_2)
    };

    // MacroSample slopes are dimensionless rise/run gradients (`tan(theta)` per orography.rs).
    let slope_2m_grad = finite_nonneg(macro_sample.slope_2m);
    let slope_6m_grad = finite_nonneg(macro_sample.slope_6m);
    let angle_2m_rad = slope_2m_grad.atan();
    let angle_6m_rad = slope_6m_grad.atan();
    let regional_macro_rad = angle_6m_rad.max(angle_2m_rad * 0.90).clamp(0.0, FRAC_PI_2);

    let cliff_mask = clamp01(macro_sample.cliff_mask);
    let ridge_weight = clamp01(macro_sample.ridge_weight);
    let macro_wetness = clamp01(macro_sample.wetness);
    let basin_wet = clamp01(basin_wetness);
    let fault_offset = if macro_sample.fault_offset.is_finite() {
        macro_sample.fault_offset
    } else {
        0.0
    };
    let macro_elev = if macro_sample.elevation.is_finite() {
        macro_sample.elevation
    } else {
        sy
    };

    // True multi-scale effective slope:
    // - On horizontal 1 m voxel ledges (`face_normal = [0, 1, 0]`), keeps full regional macro slope!
    // - On vertical walls and undersides, escalates to true cliff inclination.
    let macro_slope_rad = if is_underside {
        regional_macro_rad.max(1.38).clamp(0.0, FRAC_PI_2)
    } else if is_vertical_wall {
        regional_macro_rad
            .max(face_angle_rad * 0.88)
            .clamp(0.0, FRAC_PI_2)
    } else {
        regional_macro_rad
            .max(face_angle_rad * 0.75)
            .clamp(0.0, FRAC_PI_2)
    };

    // 2. Multi-scale convexity (curvature proxy) & weathering exposure (Spec Section 3.4).
    let slope_break = (slope_2m_grad - slope_6m_grad).clamp(-1.5, 1.5);
    let micro_var = deterministic_micro_hash(sx, sz);
    let curvature = (slope_break * 0.55
        + (ridge_weight - 0.42) * 0.80
        + cliff_mask * 0.25
        + (micro_var - 0.5) * 0.16)
        .clamp(-1.0, 1.0);
    let c_plus = curvature.max(0.0);
    let c_minus = (-curvature).max(0.0);

    let elev_exposure = smoothstep_f32(36.0, 260.0, y_f32);
    let exposure = (0.16
        + 0.34 * ridge_weight
        + 0.36 * cliff_mask
        + 0.24 * elev_exposure
        + 0.14 * c_plus
        - if is_underside { 0.35 } else { 0.0 })
    .clamp(0.0, 1.0);

    // 3. Resolve physically grounded lithology from macro geology + explicit base material.
    let lithology = resolve_lithology(
        base_mat,
        macro_sample.lithology,
        y_f32,
        angle_6m_rad,
        cliff_mask,
        basin_wet,
    );

    // 4. Physically grounded wetness: macro + fluvial basin + coastal tide/spray + overhang seepage.
    let tide_splash = 1.0 - smoothstep_f32(-0.5, cfg.coastal_splash_top_m, y_f32);
    let cliff_spray = if lithology == LithologyId::CoastalCliff {
        (1.0 - smoothstep_f32(0.5, cfg.coastal_cliff_spray_top_m, y_f32)) * 0.68
    } else {
        0.0
    };
    let overhang_seepage = if is_underside {
        (0.32 + 0.46 * macro_wetness.max(basin_wet) + 0.12 * cliff_mask).clamp(0.0, 0.94)
    } else {
        0.0
    };
    let mat_wet_floor = match base_mat {
        ReliefMaterialId::WET_ROCK => 0.86,
        ReliefMaterialId::WATER_CHANNEL_STONE => 0.74,
        ReliefMaterialId::MOSSY_ROCK => 0.54,
        ReliefMaterialId::ALLUVIAL_SILT => 0.58,
        ReliefMaterialId::ICE => 0.40,
        _ => 0.0,
    };

    // Sunny steep upper cliffs gently shed ambient climate moisture, while fluvial runoff,
    // tidal wave splash, and arch/cave seepage always keep rock surfaces wet.
    let ambient_drain = if y_f32 > 10.0 && !is_underside {
        smoothstep_f32(32.0_f32.to_radians(), 62.0_f32.to_radians(), macro_slope_rad) * 0.22
    } else {
        0.0
    };
    let ambient_wet = (macro_wetness - ambient_drain).max(0.0);
    let direct_wet = basin_wet
        .max(tide_splash)
        .max(cliff_spray)
        .max(overhang_seepage)
        .max(mat_wet_floor);
    // Small additive synergy when macro humidity reinforces fluvial riparian flow.
    let wetness = (ambient_wet.max(direct_wet) + 0.14 * ambient_wet * basin_wet).clamp(0.0, 1.0);

    // 5. Physically grounded soil depth in meters (`[0.0, 2.0]`):
    //    Deep in gentle valleys & alluvial benches, near-zero on steep cliffs, ridges, walls, masonry.
    let is_masonry = is_masonry_material(base_mat);
    let slope_retain = 1.0
        - smoothstep_f32(
            12.0_f32.to_radians(),
            39.0_f32.to_radians(),
            regional_macro_rad,
        );
    let cliff_retain = 1.0 - smoothstep_f32(0.24, 0.52, cliff_mask);
    let ridge_retain = (1.0 - 0.50 * ridge_weight - 0.35 * c_plus).clamp(0.10, 1.0);
    let treeline_retain = 1.0 - 0.86 * smoothstep_f32(115.0, 235.0, y_f32);
    let valley_deposition = (c_minus * 0.42 + basin_wet * 0.32) * slope_retain * cliff_retain;
    let lith_soil_mult = lithology_soil_weathering_factor(lithology);

    let mut soil_depth_m = if is_masonry {
        0.0
    } else if matches!(base_mat, ReliefMaterialId::SNOW | ReliefMaterialId::ICE) {
        // Non-zero snowpack depth distinguishes snow from zero-soil masonry in the shader.
        (0.35 + 0.65 * slope_retain * cliff_retain).clamp(0.20, 1.25)
    } else if base_mat == ReliefMaterialId::SAND {
        (0.45 + 0.70 * slope_retain).clamp(0.30, 1.35)
    } else {
        let base_soil = (1.28 * slope_retain * cliff_retain * ridge_retain * treeline_retain
            + valley_deposition)
            * lith_soil_mult;
        let mat_scale = match base_mat {
            ReliefMaterialId::SOIL | ReliefMaterialId::FOREST_DUFF => 1.15,
            ReliefMaterialId::ALLUVIAL_SILT => 1.10,
            ReliefMaterialId::GRASS_MEADOW | ReliefMaterialId::FOLIAGE => 1.0,
            ReliefMaterialId::MOSSY_ROCK => 0.28,
            ReliefMaterialId::SCREE => 0.22,
            ReliefMaterialId::LIMESTONE
            | ReliefMaterialId::BASALT
            | ReliefMaterialId::GRANITE
            | ReliefMaterialId::SHALE
            | ReliefMaterialId::SANDSTONE
            | ReliefMaterialId::WET_ROCK
            | ReliefMaterialId::STONE => 0.10,
            _ => 0.65,
        };
        let wall_atten = if is_underside || is_vertical_wall {
            0.03
        } else {
            1.0
        };
        (base_soil * mat_scale * wall_atten).clamp(0.0, SOIL_DEPTH_MAX_M)
    };

    // Hard cliff-zone soil stripping even on flat 1 m voxel ledges.
    let cliff_zone_strip = smoothstep_f32(
        cfg.grass_thin_start_deg.to_radians(),
        cfg.grass_shed_end_deg.to_radians(),
        regional_macro_rad,
    )
    .max(smoothstep_f32(
        cfg.cliff_mask_suppress_start,
        cfg.cliff_mask_suppress_end,
        cliff_mask,
    ));
    if !is_masonry && !matches!(base_mat, ReliefMaterialId::SNOW | ReliefMaterialId::ICE) {
        soil_depth_m *= 1.0 - 0.94 * cliff_zone_strip;
    }
    soil_depth_m = soil_depth_m.clamp(0.0, SOIL_DEPTH_MAX_M);

    // 6. Strata phase in `[0.0, 1.0)` aligned with lithology bedding thickness & fault offset.
    let bed_t = f64::from(lithology.default_strata_thickness_m()).clamp(1.5, 5.0);
    let dip_m = 0.024 * sx + 0.016 * sz - f64::from(fault_offset);
    let q_bed = (sy - dip_m) / bed_t;
    let y_strata_phase = (q_bed - q_bed.floor()).clamp(0.0, 1.0 - f64::EPSILON) as f32;
    let strata_phase = if (sy - macro_elev).abs() > 0.75 || is_vertical_wall || is_underside {
        y_strata_phase
    } else if macro_sample.strata_phase.is_finite() {
        macro_sample.strata_phase.clamp(0.0, 1.0)
    } else {
        y_strata_phase
    };

    // 7. Compute 4 normalized surface material weights:
    //    `[grass_turf, rock_strata, damp_earth_moss, cobble_sand_snow]`
    let raw_weights = compute_semantic_weights(
        base_mat,
        lithology,
        macro_sample.boundary_mode,
        y_f32,
        normal,
        regional_macro_rad,
        macro_slope_rad,
        cliff_mask,
        cliff_zone_strip,
        c_plus,
        exposure,
        soil_depth_m,
        wetness,
        basin_wet,
        micro_var,
        cfg,
    );

    let (custom0, custom1) =
        pack_custom_channels(lithology, wetness, macro_slope_rad, soil_depth_m, raw_weights);

    SurfaceMaterialSample {
        lithology,
        wetness,
        macro_slope_rad,
        soil_depth_m,
        exposure,
        curvature,
        strata_phase,
        weights: custom1,
        custom0,
        custom1,
    }
}

/// Unified v0.6.0 geological surface sample pairing shader-ready [`SurfaceMaterialSample`]
/// (`CUSTOM0`/`CUSTOM1`) with exact bedding-plane normal, conjugate fracture joint directions,
/// crevice/seam masks, and talus apron state driven by the shared [`RockFormationField`].
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
pub struct GeologicalSurfaceSample {
    pub surface: SurfaceMaterialSample,
    pub formation_id: Option<u64>,
    pub formation_weight: f32,
    /// Unit bedding-plane normal aligned with physical rock ledges (`<= 10 deg` deviation).
    pub bedding_normal: [f32; 3],
    /// Conjugate fracture joint plane unit normals in Godot world space.
    pub joint_directions: [[f32; 3]; 2],
    /// Stratum thickness / bedding interval in meters.
    pub bed_thickness_m: f32,
    /// Recessed bedding-plane parting mask in `[0.0, 1.0]`.
    pub bedding_seam_mask: f32,
    /// Conjugate fracture joint crack mask in `[0.0, 1.0]`.
    pub joint_fracture_mask: f32,
    /// Combined strata-seam, joint, and Tier-3 notch crevice mask in `[0.0, 1.0]`.
    pub notch_crevice_mask: f32,
    /// Talus/scree repose apron mask in `[0.0, 1.0]`.
    pub talus_mask: f32,
    /// Weathering/erosion intensity in `[0.0, 1.0]`.
    pub erosion_strength: f32,
}

/// Sample v0.6 geological surface attributes + material weights backed by a shared
/// [`RockFormationField`].
///
/// When `rock_formations` is `None` or `(x, z)` lies outside all authored rock formations,
/// `surface` is bit-exact identical to [`sample_surface_with_config`].
#[allow(clippy::too_many_arguments)]
pub fn sample_surface_geological(
    x: f64,
    y: f64,
    z: f64,
    base_mat: ReliefMaterialId,
    macro_sample: &MacroSample,
    basin_wetness: f32,
    face_normal: [f32; 3],
    cfg: &SurfaceSamplerConfig,
    rock_formations: Option<&RockFormationField>,
) -> GeologicalSurfaceSample {
    let base_surface = sample_surface_with_config(
        x,
        y,
        z,
        base_mat,
        macro_sample,
        basin_wetness,
        face_normal,
        cfg,
    );

    // Default v0.5 regional bedding normal matching `dip_m = 0.024 * x + 0.016 * z`.
    let default_bedding_n = sanitize_normal([-0.024, 1.0, -0.016]);
    let default_joints = [[1.0_f32, 0.0, 0.0], [0.0, 0.0, 1.0]];
    let default_bed_t = base_surface.lithology.default_strata_thickness_m();

    let Some(rf_field) = rock_formations else {
        return GeologicalSurfaceSample {
            surface: base_surface,
            formation_id: None,
            formation_weight: 0.0,
            bedding_normal: default_bedding_n,
            joint_directions: default_joints,
            bed_thickness_m: default_bed_t,
            bedding_seam_mask: 0.0,
            joint_fracture_mask: 0.0,
            notch_crevice_mask: 0.0,
            talus_mask: 0.0,
            erosion_strength: 0.0,
        };
    };

    let sx = if x.is_finite() { x } else { 0.0 };
    let sy = if y.is_finite() { y } else { 0.0 };
    let sz = if z.is_finite() { z } else { 0.0 };

    // Respect zero-mutation ProtectedVolume locks carried by the RockFormationField.
    if rf_field
        .protected_volumes()
        .iter()
        .any(|v| v.contains_point(sx, sy, sz) || v.geometry.contains_xz(sx, sz, v.clearance_m.max(0.0)))
    {
        return GeologicalSurfaceSample {
            surface: base_surface,
            formation_id: None,
            formation_weight: 0.0,
            bedding_normal: default_bedding_n,
            joint_directions: default_joints,
            bed_thickness_m: default_bed_t,
            bedding_seam_mask: 0.0,
            joint_fracture_mask: 0.0,
            notch_crevice_mask: 0.0,
            talus_mask: 0.0,
            erosion_strength: 0.0,
        };
    }

    let fault_offset = if macro_sample.fault_offset.is_finite() {
        f64::from(macro_sample.fault_offset)
    } else {
        0.0
    };
    let slope_grad = f64::from(finite_nonneg(macro_sample.slope_6m).max(finite_nonneg(macro_sample.slope_2m) * 0.90));
    let cliff_mask = clamp01(macro_sample.cliff_mask);

    let Some(rf) = rf_field.sample_3d(sx, sy, sz, fault_offset, slope_grad, f64::from(cliff_mask)) else {
        return GeologicalSurfaceSample {
            surface: base_surface,
            formation_id: None,
            formation_weight: 0.0,
            bedding_normal: default_bedding_n,
            joint_directions: default_joints,
            bed_thickness_m: default_bed_t,
            bedding_seam_mask: 0.0,
            joint_fracture_mask: 0.0,
            notch_crevice_mask: 0.0,
            talus_mask: 0.0,
            erosion_strength: 0.0,
        };
    };

    let w = rf.formation_weight.clamp(0.0, 1.0);
    let blended_bedding_n = sanitize_normal([
        default_bedding_n[0] * (1.0 - w) + rf.bedding_normal[0] * w,
        default_bedding_n[1] * (1.0 - w) + rf.bedding_normal[1] * w,
        default_bedding_n[2] * (1.0 - w) + rf.bedding_normal[2] * w,
    ]);
    let crevice = rf.notch_crevice_mask();

    let mut surf = base_surface;
    // Align strata phase directly to the shared RockFormation bedding coordinate b(p).
    if w >= 0.5 {
        surf.strata_phase = rf.bedding_phase.clamp(0.0, 1.0);
    }

    let normal = sanitize_normal(face_normal);
    let face_up = normal[1].clamp(-1.0, 1.0);
    let is_underside = face_up < -0.25;
    let is_vertical_wall = face_up.abs() < 0.55;
    let is_steep = cliff_mask >= CLIFF_MASK_EXPOSURE_THRESHOLD
        || surf.macro_slope_rad >= CLIFF_SLOPE_EXPOSURE_DEG.to_radians();

    // Never mutate explicit architectural masonry, snow/ice, or coastal beach sand spans.
    if !is_masonry_material(base_mat)
        && !matches!(
            base_mat,
            ReliefMaterialId::SNOW | ReliefMaterialId::ICE | ReliefMaterialId::SAND
        )
    {
        if w >= 0.5 {
            if rf.talus_mask >= 0.52 && !is_vertical_wall && !is_underside && !is_steep {
                surf.lithology = LithologyId::Scree;
            } else if is_steep
                || is_vertical_wall
                || is_underside
                || is_explicit_rock_material(base_mat)
            {
                surf.lithology = rf.lithology;
            }
        }

        // Moisture collects subtly along recessed bedding seams & conjugate fracture cracks.
        let crevice_wet_boost =
            0.14 * w * crevice * (0.35 + 0.65 * surf.wetness) * (1.0 - 0.35 * rf.talus_mask);
        surf.wetness = (surf.wetness + crevice_wet_boost).clamp(0.0, 1.0);

        // Talus aprons & heavily eroded fracture rims thin soil cover.
        let talus_thin = 1.0 - 0.55 * w * rf.talus_mask;
        let seam_thin = 1.0 - 0.25 * w * rf.joint_fracture_mask;
        surf.soil_depth_m = (surf.soil_depth_m * talus_thin * seam_thin).clamp(0.0, SOIL_DEPTH_MAX_M);

        // Co-modulate semantic weights so fracture joints, strata seams, and talus aprons visibly
        // reinforce exposed rock vs crevice moss while strictly preserving zero grass on cliffs.
        let mut weights = surf.weights;
        let cliff_like = is_steep || is_vertical_wall || is_underside;
        if cliff_like {
            // Protruding resistant strata beds expose clean rock; damp seams & joints hold moss.
            let moss_in_crevice =
                w * crevice * smoothstep_f32(0.22, 0.85, surf.wetness) * 0.16;
            let hard_rock_push =
                w * rf.bedding_ledge_bias.max(0.0) * 0.10;
            weights[WEIGHT_ROCK_STRATA] =
                (weights[WEIGHT_ROCK_STRATA] + hard_rock_push).clamp(0.0, 1.0);
            weights[WEIGHT_DAMP_EARTH_MOSS] =
                (weights[WEIGHT_DAMP_EARTH_MOSS] + moss_in_crevice).clamp(0.0, 0.42);
            weights[WEIGHT_GRASS_TURF] = weights[WEIGHT_GRASS_TURF].min(0.04);
            if is_vertical_wall || is_underside || cliff_mask >= CLIFF_MASK_EXPOSURE_THRESHOLD {
                weights[WEIGHT_GRASS_TURF] = 0.0;
            }
        } else if rf.talus_mask > 0.25 {
            // Cliff-toe talus/scree apron shifts meadow turf smoothly into angular rock rubble.
            let scree_push = w * rf.talus_mask * 0.58;
            let shed_grass = weights[WEIGHT_GRASS_TURF] * scree_push;
            weights[WEIGHT_GRASS_TURF] = (weights[WEIGHT_GRASS_TURF] - shed_grass).max(0.0);
            weights[WEIGHT_ROCK_STRATA] += shed_grass * 0.85;
            weights[WEIGHT_DAMP_EARTH_MOSS] += shed_grass * 0.15;
        }

        let (c0, c1) = pack_custom_channels(
            surf.lithology,
            surf.wetness,
            surf.macro_slope_rad,
            surf.soil_depth_m,
            weights,
        );
        surf.weights = c1;
        surf.custom0 = c0;
        surf.custom1 = c1;
    }

    GeologicalSurfaceSample {
        surface: surf,
        formation_id: Some(rf.formation_id),
        formation_weight: w,
        bedding_normal: blended_bedding_n,
        joint_directions: rf.joint_directions,
        bed_thickness_m: rf.bed_thickness_m,
        bedding_seam_mask: rf.bedding_seam_mask * w,
        joint_fracture_mask: rf.joint_fracture_mask * w,
        notch_crevice_mask: crevice * w,
        talus_mask: rf.talus_mask * w,
        erosion_strength: rf.erosion_strength,
    }
}

/// Sample v0.6 [`SurfaceMaterialSample`] backed by a shared [`RockFormationField`].
#[allow(clippy::too_many_arguments)]
pub fn sample_surface_with_rock_formations(
    x: f64,
    y: f64,
    z: f64,
    base_mat: ReliefMaterialId,
    macro_sample: &MacroSample,
    basin_wetness: f32,
    face_normal: [f32; 3],
    rock_formations: Option<&RockFormationField>,
) -> SurfaceMaterialSample {
    sample_surface_geological(
        x,
        y,
        z,
        base_mat,
        macro_sample,
        basin_wetness,
        face_normal,
        &SurfaceSamplerConfig::default(),
        rock_formations,
    )
    .surface
}

/// Construct a `mesher::mesh_tile` material callback backed by [`MacroField`], optional
/// [`BasinTile`], and shared v0.6 [`RockFormationField`].
pub fn make_mesher_material_callback_with_rock_formations<'a, F: MacroField + ?Sized>(
    macro_field: &'a F,
    basin: Option<&'a BasinTile>,
    rock_formations: Option<&'a RockFormationField>,
) -> impl Fn(f64, f64, f64, ReliefMaterialId) -> SurfaceMaterialSample + 'a {
    move |x: f64, y: f64, z: f64, base_mat: ReliefMaterialId| {
        let macro_sample = macro_field.sample_macro(x, z);
        let basin_wetness = basin.map_or(0.0, |b| sample_basin_wetness(b, x, z));
        sample_surface_with_rock_formations(
            x,
            y,
            z,
            base_mat,
            &macro_sample,
            basin_wetness,
            [0.0, 1.0, 0.0],
            rock_formations,
        )
    }
}

/// Construct a `mesher::mesh_tile` material callback using a custom wetness closure and shared
/// v0.6 [`RockFormationField`].
pub fn make_mesher_material_callback_with_wetness_and_rock_formations<'a, F, W>(
    macro_field: &'a F,
    wetness_fn: W,
    rock_formations: Option<&'a RockFormationField>,
) -> impl Fn(f64, f64, f64, ReliefMaterialId) -> SurfaceMaterialSample + 'a
where
    F: MacroField + ?Sized,
    W: Fn(f64, f64) -> f32 + 'a,
{
    move |x: f64, y: f64, z: f64, base_mat: ReliefMaterialId| {
        let macro_sample = macro_field.sample_macro(x, z);
        let basin_wetness = wetness_fn(x, z);
        sample_surface_with_rock_formations(
            x,
            y,
            z,
            base_mat,
            &macro_sample,
            basin_wetness,
            [0.0, 1.0, 0.0],
            rock_formations,
        )
    }
}

/// Bilinearly sample riparian wetness in `[0.0, 1.0]` from a [`BasinTile`] at world `(x, z)`.
/// Returns `0.0` cleanly outside the tile bounds or on non-finite coordinates.
pub fn sample_basin_wetness(basin: &BasinTile, x: f64, z: f64) -> f32 {
    if !x.is_finite()
        || !z.is_finite()
        || basin.width == 0
        || basin.height == 0
        || !basin.cell_size_m.is_finite()
        || basin.cell_size_m <= 0.0
        || basin.wetness.is_empty()
    {
        return 0.0;
    }

    let cs = f64::from(basin.cell_size_m);
    let w = basin.width as i64;
    let h = basin.height as i64;
    let origin_cell_x = basin.tile_x * w;
    let origin_cell_z = basin.tile_z * h;

    let gx = x / cs - (origin_cell_x as f64);
    let gz = z / cs - (origin_cell_z as f64);
    if gx < 0.0 || gz < 0.0 || gx >= (w as f64) || gz >= (h as f64) {
        return 0.0;
    }

    // Cell centers lie at `(lx + 0.5, lz + 0.5)`.
    let fx = (gx - 0.5).clamp(0.0, (w - 1) as f64);
    let fz = (gz - 0.5).clamp(0.0, (h - 1) as f64);
    let x0 = fx.floor() as u32;
    let z0 = fz.floor() as u32;
    let x1 = (x0 + 1).min(basin.width - 1);
    let z1 = (z0 + 1).min(basin.height - 1);
    let tx = (fx - f64::from(x0)) as f32;
    let tz = (fz - f64::from(z0)) as f32;

    let fetch = |lx: u32, lz: u32| -> f32 {
        basin
            .cell_index(lx, lz)
            .and_then(|idx| basin.wetness.get(idx).copied())
            .filter(|v| v.is_finite())
            .unwrap_or(0.0)
            .clamp(0.0, 1.0)
    };

    let w00 = fetch(x0, z0);
    let w10 = fetch(x1, z0);
    let w01 = fetch(x0, z1);
    let w11 = fetch(x1, z1);
    let top = w00 + (w10 - w00) * tx;
    let bot = w01 + (w11 - w01) * tx;
    (top + (bot - top) * tz).clamp(0.0, 1.0)
}

/// Construct a closure matching `WP-050-J` `mesher::mesh_tile`'s `material_fn` signature
/// (`Fn(f64, f64, f64, ReliefMaterialId) -> SurfaceMaterialSample`) backed by a [`MacroField`]
/// and an optional riparian [`BasinTile`].
pub fn make_mesher_material_callback<'a, F: MacroField + ?Sized>(
    macro_field: &'a F,
    basin: Option<&'a BasinTile>,
) -> impl Fn(f64, f64, f64, ReliefMaterialId) -> SurfaceMaterialSample + 'a {
    move |x: f64, y: f64, z: f64, base_mat: ReliefMaterialId| {
        let macro_sample = macro_field.sample_macro(x, z);
        let basin_wetness = basin.map_or(0.0, |b| sample_basin_wetness(b, x, z));
        // Mesher invokes `material_fn` for tops, undersides, and walls; passing `[0, 1, 0]`
        // preserves full multi-scale macro slope cliff exposure on horizontal voxel tops,
        // while the triplanar PBR shader additionally uses true world face normals on walls.
        sample_surface(
            x,
            y,
            z,
            base_mat,
            &macro_sample,
            basin_wetness,
            [0.0, 1.0, 0.0],
        )
    }
}

/// Construct a `mesher::mesh_tile` material callback using a custom wetness lookup closure
/// (useful for multi-tile watershed atlases or live hydro spill wetness in `WP-050-M`).
pub fn make_mesher_material_callback_with_wetness<'a, F, W>(
    macro_field: &'a F,
    wetness_fn: W,
) -> impl Fn(f64, f64, f64, ReliefMaterialId) -> SurfaceMaterialSample + 'a
where
    F: MacroField + ?Sized,
    W: Fn(f64, f64) -> f32 + 'a,
{
    move |x: f64, y: f64, z: f64, base_mat: ReliefMaterialId| {
        let macro_sample = macro_field.sample_macro(x, z);
        let basin_wetness = wetness_fn(x, z);
        sample_surface(
            x,
            y,
            z,
            base_mat,
            &macro_sample,
            basin_wetness,
            [0.0, 1.0, 0.0],
        )
    }
}

// ---------------------------------------------------------------------------
// Internal Geological Weight & Helper Functions
// ---------------------------------------------------------------------------

#[allow(clippy::too_many_arguments)]
fn compute_semantic_weights(
    base_mat: ReliefMaterialId,
    lithology: LithologyId,
    boundary_mode: BoundaryMode,
    y_m: f32,
    normal: [f32; 3],
    regional_macro_rad: f32,
    effective_slope_rad: f32,
    cliff_mask: f32,
    cliff_zone_strip: f32,
    c_plus: f32,
    exposure: f32,
    soil_depth_m: f32,
    wetness: f32,
    basin_wetness: f32,
    micro_var: f32,
    cfg: &SurfaceSamplerConfig,
) -> [f32; 4] {
    let face_up = normal[1].clamp(-1.0, 1.0);
    let is_underside = face_up < -0.25;
    let is_vertical_wall = face_up.abs() < 0.55;
    let t_soil = (soil_depth_m / SOIL_DEPTH_MAX_M).clamp(0.0, 1.0);

    // 1. Explicit architectural masonry / cobble / retaining / bridge / water channel stone.
    if is_masonry_material(base_mat) {
        let moss_crevice = match base_mat {
            ReliefMaterialId::WATER_CHANNEL_STONE => (0.10 + 0.16 * wetness).clamp(0.06, 0.28),
            _ => (0.02 + 0.12 * wetness * (1.0 - if is_vertical_wall { 0.4 } else { 0.0 }))
                .clamp(0.0, 0.16),
        };
        let rock_wear = if base_mat == ReliefMaterialId::RETAINING_MASONRY {
            0.14
        } else {
            0.09
        };
        let masonry_w = (1.0 - moss_crevice - rock_wear).max(0.65);
        return [0.0, rock_wear, moss_crevice, masonry_w];
    }

    // 2. Explicit retaining-wall boundary on steep natural cuts leans into dressed rock + masonry.
    if boundary_mode == BoundaryMode::RetainingWall
        && (cliff_mask >= 0.45 || effective_slope_rad >= 38.0_f32.to_radians())
    {
        let moss = (0.04 + 0.14 * wetness).clamp(0.0, 0.20);
        let rock = 0.24;
        let wall = (1.0 - rock - moss).max(0.55);
        return [0.0, rock, moss, wall];
    }

    // 3. Alpine snowline accumulation on high north-facing slopes (`-Z` is North in Godot).
    let north_aspect = (-normal[2]).clamp(0.0, 1.0);
    let eff_snowline = cfg.alpine_snowline_m
        - north_aspect * cfg.north_aspect_snow_shift_m
        + (regional_macro_rad / FRAC_PI_2) * 42.0;
    let snow_slope_hold =
        1.0 - smoothstep_f32(36.0_f32.to_radians(), 54.0_f32.to_radians(), regional_macro_rad);
    let natural_alpine_snow = smoothstep_f32(eff_snowline - 18.0, eff_snowline + 32.0, y_m)
        * snow_slope_hold
        * smoothstep_f32(0.35, 0.72, face_up);

    // Explicit SNOW / ICE spans.
    if matches!(base_mat, ReliefMaterialId::SNOW | ReliefMaterialId::ICE) {
        if is_underside || is_vertical_wall {
            let snow_cling = 0.22 * (1.0 - cliff_zone_strip * 0.5);
            return [0.0, 1.0 - snow_cling, 0.0, snow_cling];
        }
        let rock_poke = (0.08 + 0.45 * cliff_zone_strip).clamp(0.05, 0.60);
        return [0.0, rock_poke, 0.0, 1.0 - rock_poke];
    }

    // 4. Spec Section 3.4 physically grounded rock exposure equation:
    //    `w_rock = saturate(S(22 deg, 48 deg, theta) + 0.25 * C+ + 0.30 * E - 0.35 * T)`
    let w_rock_spec = (smoothstep_f32(
        22.0_f32.to_radians(),
        48.0_f32.to_radians(),
        effective_slope_rad,
    ) + 0.25 * c_plus
        + 0.30 * exposure
        - 0.35 * t_soil)
        .clamp(0.0, 1.0);

    // Enforce hard bare-rock dominance on steep cliffs (`slope_6m >= 38 deg` or `cliff_mask >= 0.45`),
    // vertical cliff risers, and cave/arch undersides.
    let hard_rock_floor = if is_underside || is_vertical_wall {
        0.82
    } else {
        cliff_zone_strip * 0.78
    };
    let rock_drive = w_rock_spec.max(hard_rock_floor).clamp(0.0, 1.0);

    // 5. Explicit bedrock / talus / mossy rock / wet rock spans.
    if is_explicit_rock_material(base_mat) {
        let base_moss = match base_mat {
            ReliefMaterialId::MOSSY_ROCK => (0.34 + 0.22 * wetness).clamp(0.28, 0.56),
            ReliefMaterialId::WET_ROCK => (0.14 + 0.18 * wetness).clamp(0.12, 0.34),
            ReliefMaterialId::SCREE => (0.06 + 0.14 * wetness).clamp(0.04, 0.22),
            _ => {
                let wet_moss = smoothstep_f32(0.32, 0.88, wetness) * 0.28;
                let shelf_bonus = if !is_vertical_wall && !is_underside {
                    0.04 * (1.0 - cliff_zone_strip)
                } else {
                    0.0
                };
                (wet_moss + shelf_bonus).clamp(0.0, 0.34)
            }
        };
        let snow_cap = natural_alpine_snow * 0.78;
        let moss_w = base_moss * (1.0 - snow_cap);
        let rock_w = (1.0 - moss_w - snow_cap).max(0.20);
        return [0.0, rock_w, moss_w, snow_cap];
    }

    // 6. Explicit coastal beach sand / alluvial silt spans.
    if base_mat == ReliefMaterialId::SAND {
        let rock_w = (rock_drive * 0.55).clamp(0.0, 0.65);
        let wet_silt_w = wetness * 0.24 * (1.0 - rock_w);
        let sand_w = (1.0 - rock_w - wet_silt_w).max(0.20);
        return [0.0, rock_w, wet_silt_w, sand_w];
    }
    if base_mat == ReliefMaterialId::ALLUVIAL_SILT {
        let rock_w = (rock_drive * 0.50).clamp(0.05, 0.70);
        let sand_w = ((1.0 - smoothstep_f32(1.0, 6.0, y_m)) * 0.32 * (1.0 - rock_w)).clamp(0.0, 0.35);
        let silt_moss_w = (1.0 - rock_w - sand_w).max(0.25);
        return [0.0, rock_w, silt_moss_w, sand_w];
    }

    // 7. Natural vegetated / soil / forest duff terrain (`GRASS_MEADOW`, `SOIL`, `FOREST_DUFF`,
    //    `FOLIAGE`, or fallback natural spans).
    //
    //    Crucial anti-green-cliff-top invariant:
    //    - Vertical faces & undersides: `grass_turf == 0.0`.
    //    - Steep cliff zones (`slope_6m >= 38 deg` or `cliff_mask >= 0.45`): `cliff_zone_strip`
    //      rapidly zeroes `grass_turf` (`< 0.05` at >= 45 deg even when `face_normal == [0, 1, 0]`).
    let can_grow_turf = if is_underside || is_vertical_wall {
        0.0
    } else {
        let low_tide_fade = smoothstep_f32(1.2, 4.2, y_m);
        let treeline_fade = 1.0 - smoothstep_f32(138.0, 195.0, y_m);
        let steep_gate = (1.0 - cliff_zone_strip).powf(1.35);
        let soil_gate = smoothstep_f32(0.04, 0.26, soil_depth_m);
        (low_tide_fade * treeline_fade * steep_gate * soil_gate * (1.0 - natural_alpine_snow))
            .clamp(0.0, 1.0)
    };

    // Beach sand emergence near gentle sea-level shoreline (`y < 4.5 m`, low slope).
    let shore_sand_w = if !is_underside && !is_vertical_wall {
        (1.0 - smoothstep_f32(1.5, 5.2, y_m))
            * (1.0 - cliff_zone_strip)
            * if lithology == LithologyId::CoastalCliff {
                0.25
            } else {
                0.78
            }
    } else {
        0.0
    };

    let special_w = natural_alpine_snow.max(shore_sand_w).clamp(0.0, 0.92);
    let non_special = (1.0 - special_w).max(0.05);

    // Damp earth / forest duff / riparian moss weight responds to wetness & base material.
    let duff_affinity = match base_mat {
        ReliefMaterialId::FOREST_DUFF => 0.68,
        ReliefMaterialId::SOIL => 0.60,
        _ => 0.14 + 0.12 * (1.0 - micro_var),
    };
    let wet_moss_boost = smoothstep_f32(0.28, 0.92, wetness) * 0.34 + basin_wetness * 0.18;

    let mut w_grass = match base_mat {
        ReliefMaterialId::FOREST_DUFF => 0.24 * can_grow_turf,
        ReliefMaterialId::SOIL => 0.26 * can_grow_turf,
        _ => 0.86 * can_grow_turf,
    };

    // Suppress remaining grass cleanly where rock exposure is high.
    w_grass *= (1.0 - rock_drive * 0.92).max(0.0);

    // On steep cliff zones (`cliff_zone_strip >= 0.95`, e.g. >= 40 deg macro slope or
    // `cliff_mask >= 0.45`), clamp grass strictly to zero even on horizontal voxel ledges.
    if cliff_zone_strip >= 0.95 {
        w_grass = 0.0;
    }

    let w_rock = (rock_drive * (0.85 + 0.15 * cliff_zone_strip)).clamp(0.02, 0.96);
    let w_moss_duff = if cliff_zone_strip > 0.65 || is_vertical_wall || is_underside {
        // On cliffs/walls/overhangs, damp moss/seepage appears only when wet.
        (0.03 + wet_moss_boost * 0.62).clamp(0.02, 0.36)
    } else {
        (duff_affinity + wet_moss_boost * 0.55) * (1.0 - w_rock * 0.60)
    };

    let organic_sum = (w_grass + w_rock + w_moss_duff).max(1e-5);
    let scale = non_special / organic_sum;
    [
        w_grass * scale,
        w_rock * scale,
        w_moss_duff * scale,
        special_w,
    ]
}

#[inline]
fn resolve_lithology(
    base_mat: ReliefMaterialId,
    macro_lith: LithologyId,
    y_m: f32,
    angle_6m_rad: f32,
    cliff_mask: f32,
    basin_wetness: f32,
) -> LithologyId {
    match base_mat {
        ReliefMaterialId::BASALT => LithologyId::Basalt,
        ReliefMaterialId::GRANITE => LithologyId::Granite,
        ReliefMaterialId::SHALE => LithologyId::Shale,
        ReliefMaterialId::SANDSTONE => LithologyId::Sandstone,
        ReliefMaterialId::SCREE => LithologyId::Scree,
        ReliefMaterialId::LIMESTONE => {
            if macro_lith == LithologyId::CoastalCliff {
                LithologyId::CoastalCliff
            } else {
                LithologyId::Limestone
            }
        }
        ReliefMaterialId::WET_ROCK => {
            if y_m < 14.0 || macro_lith == LithologyId::CoastalCliff {
                LithologyId::CoastalCliff
            } else {
                macro_lith
            }
        }
        ReliefMaterialId::ALLUVIAL_SILT | ReliefMaterialId::SAND => LithologyId::Alluvium,
        ReliefMaterialId::WATER_CHANNEL_STONE => LithologyId::Basalt,
        ReliefMaterialId::SNOW | ReliefMaterialId::ICE => {
            if y_m >= 165.0 {
                LithologyId::Granite
            } else {
                macro_lith
            }
        }
        _ if is_masonry_material(base_mat) => match macro_lith {
            LithologyId::Basalt | LithologyId::Granite | LithologyId::Sandstone => macro_lith,
            _ => LithologyId::Limestone,
        },
        _ => {
            // Natural turf / soil: expose regional rock lithology on steep slopes & highlands;
            // assign Alluvium in wet flat lowland floodplains.
            let is_steep =
                cliff_mask >= CLIFF_MASK_EXPOSURE_THRESHOLD || angle_6m_rad >= CLIFF_SLOPE_EXPOSURE_DEG.to_radians();
            if is_steep {
                macro_lith
            } else if y_m < 10.0 && angle_6m_rad < 14.0_f32.to_radians() && basin_wetness > 0.35 {
                LithologyId::Alluvium
            } else {
                macro_lith
            }
        }
    }
}

#[inline]
const fn is_masonry_material(mat: ReliefMaterialId) -> bool {
    matches!(
        mat,
        ReliefMaterialId::COBBLE
            | ReliefMaterialId::ASHLAR
            | ReliefMaterialId::RETAINING_MASONRY
            | ReliefMaterialId::BRIDGE_MASONRY
            | ReliefMaterialId::PLINTH_MASONRY
            | ReliefMaterialId::WATER_CHANNEL_STONE
            | ReliefMaterialId::PLASTER
            | ReliefMaterialId::TIMBER
            | ReliefMaterialId::TILE
    )
}

#[inline]
const fn is_explicit_rock_material(mat: ReliefMaterialId) -> bool {
    matches!(
        mat,
        ReliefMaterialId::STONE
            | ReliefMaterialId::LIMESTONE
            | ReliefMaterialId::BASALT
            | ReliefMaterialId::GRANITE
            | ReliefMaterialId::SHALE
            | ReliefMaterialId::SANDSTONE
            | ReliefMaterialId::SCREE
            | ReliefMaterialId::MOSSY_ROCK
            | ReliefMaterialId::WET_ROCK
    )
}

#[inline]
const fn lithology_soil_weathering_factor(lith: LithologyId) -> f32 {
    match lith {
        LithologyId::Alluvium => 1.25,
        LithologyId::Shale => 1.05,
        LithologyId::Sandstone => 0.95,
        LithologyId::Limestone => 0.90,
        LithologyId::Granite => 0.62,
        LithologyId::Basalt => 0.56,
        LithologyId::Scree => 0.38,
        LithologyId::CoastalCliff => 0.35,
    }
}

#[inline]
fn clamp01(v: f32) -> f32 {
    if v.is_finite() {
        v.clamp(0.0, 1.0)
    } else {
        0.0
    }
}

#[inline]
fn finite_nonneg(v: f32) -> f32 {
    if v.is_finite() {
        v.max(0.0)
    } else {
        0.0
    }
}

#[inline]
fn smoothstep_f32(edge0: f32, edge1: f32, x: f32) -> f32 {
    if !x.is_finite() {
        return 0.0;
    }
    let denom = edge1 - edge0;
    if denom.abs() <= f32::EPSILON {
        return if x >= edge1 { 1.0 } else { 0.0 };
    }
    let t = ((x - edge0) / denom).clamp(0.0, 1.0);
    t * t * (3.0 - 2.0 * t)
}

#[inline]
fn sanitize_normal(n: [f32; 3]) -> [f32; 3] {
    if !n[0].is_finite() || !n[1].is_finite() || !n[2].is_finite() {
        return [0.0, 1.0, 0.0];
    }
    let len_sq = n[0] * n[0] + n[1] * n[1] + n[2] * n[2];
    if !len_sq.is_finite() || len_sq <= 1e-12 {
        return [0.0, 1.0, 0.0];
    }
    let inv = len_sq.sqrt().recip();
    [n[0] * inv, n[1] * inv, n[2] * inv]
}

/// Deterministic spatial micro-variation in `[0.0, 1.0]` using Euclidean floor cells (no NaN,
/// zero seam drift across negative coordinates).
#[inline]
fn deterministic_micro_hash(x: f64, z: f64) -> f32 {
    let fx = (x * 0.125).floor();
    let fz = (z * 0.125).floor();
    let ix = fx as i64;
    let iz = fz as i64;
    let mut h = (ix as u64).wrapping_mul(0x9e37_79b9_7f4a_7c15)
        ^ (iz as u64).wrapping_mul(0xbf58_476d_1ce4_e5b9)
        ^ 0x94d0_49bb_1331_11eb;
    h ^= h >> 30;
    h = h.wrapping_mul(0xbf58_476d_1ce4_e5b9);
    h ^= h >> 27;
    h = h.wrapping_mul(0x94d0_49bb_1331_11eb);
    h ^= h >> 31;
    // Use top 24 bits for exact `[0, 1]` mantissa mapping.
    ((h >> 40) as f32) * (1.0 / 16_777_215.0)
}
