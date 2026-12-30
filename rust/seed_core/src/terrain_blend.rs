//! Seat 407A: Smooth bandwidth terrain material blending aligned with
//! `SettlementGradingSolver` smoothstep feathering.

use std::collections::BTreeMap;

use serde::{Deserialize, Serialize};

/// Canonical ground surface material categories for city-to-wild transitions.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum GroundMaterial {
    StoneCobble,
    AshlarPlaza,
    HarborQuayStone,
    CliffRock,
    GrassMeadow,
    ShoreSand,
    WetSilt,
}

/// Bandwidth parameters controlling smooth material transitions in millimeters and degrees.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct BlendBandwidth {
    pub road_feather_mm: i64,
    pub terrace_feather_mm: i64,
    pub cliff_slope_deg: f64,
    pub shore_band_mm: i64,
}

impl Default for BlendBandwidth {
    fn default() -> Self {
        Self {
            road_feather_mm: 2_500,
            terrace_feather_mm: 6_000,
            cliff_slope_deg: 32.0,
            shore_band_mm: 2_000,
        }
    }
}

/// Normalized deterministic surface material blend at a graded point.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct SurfaceBlend {
    pub weights: BTreeMap<GroundMaterial, f64>,
    pub dominant: GroundMaterial,
}

/// C1 Hermite smoothstep matching `SettlementGradingSolver.smooth`.
pub fn smoothstep(edge0: f64, edge1: f64, x: f64) -> f64 {
    if (edge1 - edge0).abs() <= f64::EPSILON {
        return if x >= edge1 { 1.0 } else { 0.0 };
    }
    let t = ((x - edge0) / (edge1 - edge0)).clamp(0.0, 1.0);
    t * t * (3.0 - 2.0 * t)
}

/// C2 quintic smootherstep for wide terrace-to-wild transitions.
pub fn smootherstep(edge0: f64, edge1: f64, x: f64) -> f64 {
    if (edge1 - edge0).abs() <= f64::EPSILON {
        return if x >= edge1 { 1.0 } else { 0.0 };
    }
    let t = ((x - edge0) / (edge1 - edge0)).clamp(0.0, 1.0);
    t * t * t * (t * (t * 6.0 - 15.0) + 10.0)
}

/// Computes normalized ground material blend weights from elevation, slope,
/// terrace distance, road distance, and water datum using bandwidth feathering.
pub fn blend_surface_weights(
    elevation_mm: i64,
    slope_deg: f64,
    dist_to_terrace_mm: i64,
    dist_to_road_mm: i64,
    water_datum_mm: i64,
    bandwidth: &BlendBandwidth,
) -> SurfaceBlend {
    let mut raw: BTreeMap<GroundMaterial, f64> = BTreeMap::new();

    let road_band = bandwidth.road_feather_mm.max(1) as f64;
    let terrace_band = bandwidth.terrace_feather_mm.max(1) as f64;
    let shore_band = bandwidth.shore_band_mm.max(1) as f64;

    let road_w = 1.0 - smoothstep(0.0, road_band, dist_to_road_mm.max(0) as f64);
    let terrace_w = 1.0 - smootherstep(0.0, terrace_band, dist_to_terrace_mm.max(0) as f64);
    let cliff_w = smoothstep(
        (bandwidth.cliff_slope_deg - 6.0).max(0.0),
        bandwidth.cliff_slope_deg + 6.0,
        slope_deg.max(0.0),
    );

    let above_water_mm = (elevation_mm - water_datum_mm) as f64;
    let submerged_w = 1.0 - smoothstep(-shore_band, 0.0, above_water_mm);
    let shore_w = (1.0 - smoothstep(0.0, shore_band, above_water_mm.abs())) * (1.0 - submerged_w);

    if submerged_w > 0.001 {
        raw.insert(GroundMaterial::WetSilt, submerged_w * 1.2);
    }
    if shore_w > 0.001 {
        let quay_share = terrace_w * 0.85;
        let sand_share = (1.0 - quay_share) * shore_w;
        if quay_share * shore_w > 0.001 {
            raw.insert(GroundMaterial::HarborQuayStone, quay_share * shore_w);
        }
        if sand_share > 0.001 {
            raw.insert(GroundMaterial::ShoreSand, sand_share);
        }
    }
    if road_w > 0.001 {
        raw.insert(GroundMaterial::StoneCobble, road_w * 1.15);
    }
    if terrace_w > 0.001 {
        let plaza_w = terrace_w * (1.0 - road_w * 0.5) * (1.0 - cliff_w * 0.6);
        if plaza_w > 0.001 {
            raw.insert(GroundMaterial::AshlarPlaza, plaza_w);
        }
    }
    if cliff_w > 0.001 {
        raw.insert(GroundMaterial::CliffRock, cliff_w * 1.1);
    }

    let wild_w = (1.0 - terrace_w).max(0.0) * (1.0 - cliff_w).max(0.0) * (1.0 - submerged_w).max(0.0);
    if wild_w > 0.001 || raw.is_empty() {
        raw.insert(GroundMaterial::GrassMeadow, wild_w.max(0.05));
    }

    let total: f64 = raw.values().copied().sum();
    let norm = if total > f64::EPSILON { total } else { 1.0 };

    let mut weights = BTreeMap::new();
    let mut dominant = GroundMaterial::GrassMeadow;
    let mut best_w = -1.0_f64;

    for (mat, val) in raw {
        let w = (val / norm).clamp(0.0, 1.0);
        if w > best_w {
            best_w = w;
            dominant = mat;
        }
        weights.insert(mat, w);
    }

    SurfaceBlend { weights, dominant }
}

// ---------------------------------------------------------------------------
// v0.5.0 Semantic Surface Adapter Helpers (WP-050-L)
// Preserves 100% of v0.4 legacy types & functions above while bridging cleanly
// into `relief::surface` (`CUSTOM0`/`CUSTOM1` semantic channels).
// ---------------------------------------------------------------------------

use crate::relief::surface::{
    WEIGHT_COBBLE_SAND_SNOW, WEIGHT_DAMP_EARTH_MOSS, WEIGHT_GRASS_TURF, WEIGHT_ROCK_STRATA,
    normalize_weights_strict, pack_custom_channels, sample_surface,
};
use crate::relief::types::{
    BoundaryMode, LithologyId, MacroSample, ReliefMaterialId, SurfaceMaterialSample,
};

/// Convert a legacy v0.4 [`SurfaceBlend`] into normalized v0.5 4-channel semantic weights
/// `[grass_turf, rock_strata, damp_earth_moss, cobble_sand_snow]` summing to `1.0 +/- 1e-6`.
pub fn blend_to_semantic_weights(blend: &SurfaceBlend) -> [f32; 4] {
    let mut raw = [0.0_f32; 4];
    for (&mat, &w) in &blend.weights {
        if !w.is_finite() || w <= 0.0 {
            continue;
        }
        let wf = w as f32;
        match mat {
            GroundMaterial::GrassMeadow => raw[WEIGHT_GRASS_TURF] += wf,
            GroundMaterial::CliffRock => raw[WEIGHT_ROCK_STRATA] += wf,
            GroundMaterial::WetSilt => raw[WEIGHT_DAMP_EARTH_MOSS] += wf,
            GroundMaterial::StoneCobble
            | GroundMaterial::AshlarPlaza
            | GroundMaterial::HarborQuayStone
            | GroundMaterial::ShoreSand => raw[WEIGHT_COBBLE_SAND_SNOW] += wf,
        }
    }
    normalize_weights_strict(raw)
}

/// Convert a v0.5 [`SurfaceMaterialSample`] back into a legacy [`SurfaceBlend`] for
/// v0.4 telemetry, inspection, or backward-compatible callers.
pub fn surface_sample_to_legacy_blend(
    sample: &SurfaceMaterialSample,
    elevation_m: f64,
    water_datum_m: f64,
) -> SurfaceBlend {
    let norm_w = normalize_weights_strict(sample.weights);
    let mut raw: BTreeMap<GroundMaterial, f64> = BTreeMap::new();

    if norm_w[WEIGHT_GRASS_TURF] > 1e-4 {
        raw.insert(GroundMaterial::GrassMeadow, f64::from(norm_w[WEIGHT_GRASS_TURF]));
    }
    if norm_w[WEIGHT_ROCK_STRATA] > 1e-4 {
        raw.insert(GroundMaterial::CliffRock, f64::from(norm_w[WEIGHT_ROCK_STRATA]));
    }
    if norm_w[WEIGHT_DAMP_EARTH_MOSS] > 1e-4 {
        raw.insert(GroundMaterial::WetSilt, f64::from(norm_w[WEIGHT_DAMP_EARTH_MOSS]));
    }
    if norm_w[WEIGHT_COBBLE_SAND_SNOW] > 1e-4 {
        let special_w = f64::from(norm_w[WEIGHT_COBBLE_SAND_SNOW]);
        let above_water = elevation_m - water_datum_m;
        let special_mat = if sample.soil_depth_m <= 0.05 {
            if above_water <= 3.0 {
                GroundMaterial::HarborQuayStone
            } else {
                GroundMaterial::StoneCobble
            }
        } else if above_water <= 6.5 {
            GroundMaterial::ShoreSand
        } else {
            GroundMaterial::AshlarPlaza
        };
        raw.insert(special_mat, special_w);
    }

    if raw.is_empty() {
        raw.insert(GroundMaterial::CliffRock, 1.0);
    }

    let total: f64 = raw.values().copied().sum();
    let norm = if total > f64::EPSILON { total } else { 1.0 };
    let mut weights = BTreeMap::new();
    let mut dominant = GroundMaterial::CliffRock;
    let mut best_w = -1.0_f64;
    for (mat, val) in raw {
        let w = (val / norm).clamp(0.0, 1.0);
        if w > best_w {
            best_w = w;
            dominant = mat;
        }
        weights.insert(mat, w);
    }

    SurfaceBlend { weights, dominant }
}

/// Bridge v0.4 grading distances and v0.5 multi-scale geological attributes into a packed
/// [`SurfaceMaterialSample`] with normalized `custom0`/`custom1` shader channels.
#[allow(clippy::too_many_arguments)]
pub fn sample_v05_semantic_blend(
    x: f64,
    y: f64,
    z: f64,
    base_mat: ReliefMaterialId,
    macro_sample: &MacroSample,
    basin_wetness: f32,
    face_normal: [f32; 3],
    dist_to_terrace_mm: i64,
    dist_to_road_mm: i64,
    bandwidth: &BlendBandwidth,
) -> SurfaceMaterialSample {
    let mut sample = sample_surface(x, y, z, base_mat, macro_sample, basin_wetness, face_normal);

    // Apply narrow road / terrace paving feathering ONLY on non-steep, non-cliff walkable banks.
    let slope_deg = sample.macro_slope_rad.to_degrees();
    if macro_sample.boundary_mode != BoundaryMode::NaturalCliff
        && macro_sample.cliff_mask < 0.45
        && slope_deg < 35.0
        && face_normal[1] > 0.55
    {
        let road_band = bandwidth.road_feather_mm.max(1) as f64;
        let terrace_band = bandwidth.terrace_feather_mm.max(1) as f64;
        let road_w = (1.0 - smoothstep(0.0, road_band, dist_to_road_mm.max(0) as f64)) as f32;
        let terrace_w =
            (1.0 - smootherstep(0.0, terrace_band, dist_to_terrace_mm.max(0) as f64)) as f32;
        let urban_pave = (road_w * 0.92).max(terrace_w * 0.78).clamp(0.0, 1.0);
        if urban_pave > 1e-4 {
            let mut w = sample.weights;
            let keep = 1.0 - urban_pave;
            let is_alpine_snow_zone = y >= 178.0 && sample.lithology != LithologyId::Basalt;
            let is_outer_continent = crate::world_gen::atlas::influence(x, z).envelope() > 0.0;
            let is_arid_or_volcanic = is_outer_continent
                && matches!(
                    sample.lithology,
                    LithologyId::Sandstone | LithologyId::Basalt
                );
            if is_alpine_snow_zone {
                // Snow-town roadbeds & plazas (e.g. town_white_horn at y=264m):
                // strictly ZERO summer green grass on roadbeds or verges; transition cleanly
                // between frost-packed icy cobble/slate rock and surrounding snowpack.
                let shed_grass = w[WEIGHT_GRASS_TURF];
                w[WEIGHT_GRASS_TURF] = 0.0;
                w[WEIGHT_ROCK_STRATA] = w[WEIGHT_ROCK_STRATA] * keep + shed_grass * keep + urban_pave * 0.24;
                w[WEIGHT_DAMP_EARTH_MOSS] *= keep * 0.35;
                w[WEIGHT_COBBLE_SAND_SNOW] = w[WEIGHT_COBBLE_SAND_SNOW] * keep + urban_pave * 0.76;
                // Keep zero soil on paved road core (`urban_pave >= 0.55`) for masonry cobble,
                // while retaining snowpack thickness on outer verge snowbanks.
                let pave_core = smoothstep(0.45, 0.72, f64::from(urban_pave)) as f32;
                sample.soil_depth_m *= 1.0 - pave_core;
            } else if is_arid_or_volcanic {
                // Terracotta canyon & volcanic basalt road verges stay dust/rock/cobble (never emerald lawn).
                let shed_grass = w[WEIGHT_GRASS_TURF];
                w[WEIGHT_GRASS_TURF] = 0.0;
                w[WEIGHT_ROCK_STRATA] = w[WEIGHT_ROCK_STRATA] * keep + shed_grass * 0.65 * keep + urban_pave * 0.14;
                w[WEIGHT_DAMP_EARTH_MOSS] = w[WEIGHT_DAMP_EARTH_MOSS] * keep + shed_grass * 0.35 * keep;
                w[WEIGHT_COBBLE_SAND_SNOW] = w[WEIGHT_COBBLE_SAND_SNOW] * keep + urban_pave * 0.86;
                sample.soil_depth_m *= 1.0 - urban_pave;
            } else {
                w[WEIGHT_GRASS_TURF] *= keep;
                w[WEIGHT_ROCK_STRATA] = w[WEIGHT_ROCK_STRATA] * keep + urban_pave * 0.10;
                w[WEIGHT_DAMP_EARTH_MOSS] *= keep;
                w[WEIGHT_COBBLE_SAND_SNOW] = w[WEIGHT_COBBLE_SAND_SNOW] * keep + urban_pave * 0.90;
                sample.soil_depth_m *= 1.0 - urban_pave;
            }
            let (c0, c1) = pack_custom_channels(
                sample.lithology,
                sample.wetness,
                sample.macro_slope_rad,
                sample.soil_depth_m,
                w,
            );
            sample.weights = c1;
            sample.custom0 = c0;
            sample.custom1 = c1;
        }
    }

    sample
}

/// Construct a default [`MacroSample`] helper for callers migrating incrementally from v0.4
/// slope-in-degrees queries to v0.5 [`sample_surface`].
pub fn macro_sample_from_v04_slope(
    elevation_m: f64,
    slope_deg: f64,
    lithology: LithologyId,
    wetness: f32,
) -> MacroSample {
    let clamped_deg = if slope_deg.is_finite() {
        slope_deg.clamp(0.0, 89.0)
    } else {
        0.0
    };
    let grad = clamped_deg.to_radians().tan() as f32;
    let cliff_mask = smootherstep(28.0, 46.0, clamped_deg) as f32;
    MacroSample {
        elevation: if elevation_m.is_finite() {
            elevation_m
        } else {
            0.0
        },
        ridge_weight: (cliff_mask * 0.6).clamp(0.0, 1.0),
        cliff_mask,
        lithology,
        fault_offset: 0.0,
        strata_phase: ((elevation_m / f64::from(lithology.default_strata_thickness_m())).fract().abs())
            as f32,
        slope_2m: grad,
        slope_6m: grad,
        wetness: if wetness.is_finite() {
            wetness.clamp(0.0, 1.0)
        } else {
            0.0
        },
        boundary_mode: if cliff_mask >= 0.55 {
            BoundaryMode::NaturalCliff
        } else {
            BoundaryMode::WalkableBank
        },
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn legacy_v04_blend_weights_remain_normalized_and_deterministic() {
        let bw = BlendBandwidth::default();
        let plaza = blend_surface_weights(34_000, 3.0, 100, 12_000, 0, &bw);
        let sum: f64 = plaza.weights.values().sum();
        assert!((sum - 1.0).abs() < 1e-6);
        assert_eq!(plaza.dominant, GroundMaterial::AshlarPlaza);

        let cliff = blend_surface_weights(30_000, 52.0, 40_000, 40_000, 0, &bw);
        assert_eq!(cliff.dominant, GroundMaterial::CliffRock);

        let sem = blend_to_semantic_weights(&cliff);
        let sem_sum: f32 = sem.iter().sum();
        assert!((sem_sum - 1.0).abs() < 1e-5);
        assert!(sem[WEIGHT_ROCK_STRATA] > 0.70);
    }

    #[test]
    fn v05_semantic_bridge_preserves_cliff_rock_and_paves_gentle_roads() {
        let bw = BlendBandwidth::default();
        let steep = macro_sample_from_v04_slope(34.0, 48.0, LithologyId::CoastalCliff, 0.35);
        let cliff_top = sample_v05_semantic_blend(
            -380.0,
            34.0,
            -420.0,
            ReliefMaterialId::GRASS_MEADOW,
            &steep,
            0.0,
            [0.0, 1.0, 0.0],
            500,
            500,
            &bw,
        );
        assert!(cliff_top.is_valid());
        assert!(cliff_top.weights[WEIGHT_GRASS_TURF] < 0.05);
        assert!(cliff_top.weights[WEIGHT_ROCK_STRATA] > 0.65);

        let gentle = macro_sample_from_v04_slope(34.0, 5.0, LithologyId::Limestone, 0.25);
        let road = sample_v05_semantic_blend(
            -320.0,
            34.0,
            -470.0,
            ReliefMaterialId::GRASS_MEADOW,
            &gentle,
            0.0,
            [0.0, 1.0, 0.0],
            8_000,
            200,
            &bw,
        );
        assert!(road.is_valid());
        assert!(road.weights[WEIGHT_COBBLE_SAND_SNOW] > 0.70);

        let legacy = surface_sample_to_legacy_blend(&road, 34.0, 0.0);
        let lsum: f64 = legacy.weights.values().sum();
        assert!((lsum - 1.0).abs() < 1e-6);
    }

    #[test]
    fn alpine_and_arid_roadbeds_suppress_summer_grass_on_verges() {
        let bw = BlendBandwidth::default();
        let alpine_gentle = macro_sample_from_v04_slope(264.0, 4.0, LithologyId::Granite, 0.20);
        let snow_road_verge = sample_v05_semantic_blend(
            -3150.0,
            264.0,
            -10500.0,
            ReliefMaterialId::GRASS_MEADOW,
            &alpine_gentle,
            0.0,
            [0.0, 1.0, 0.0],
            8_000,
            1_400,
            &bw,
        );
        assert!(snow_road_verge.is_valid());
        assert!(
            snow_road_verge.weights[WEIGHT_GRASS_TURF] < 1e-5,
            "snow-town road verge at y=264m must have strictly zero summer grass, got {}",
            snow_road_verge.weights[WEIGHT_GRASS_TURF]
        );
        assert!(snow_road_verge.weights[WEIGHT_COBBLE_SAND_SNOW] >= 0.60);

        let canyon_gentle = macro_sample_from_v04_slope(128.0, 4.0, LithologyId::Sandstone, 0.14);
        let canyon_verge = sample_v05_semantic_blend(
            -4370.0,
            128.0,
            -1790.0,
            ReliefMaterialId::GRASS_MEADOW,
            &canyon_gentle,
            0.0,
            [0.0, 1.0, 0.0],
            8_000,
            1_200,
            &bw,
        );
        assert!(canyon_verge.is_valid());
        assert!(canyon_verge.weights[WEIGHT_GRASS_TURF] < 1e-5);
    }
}
