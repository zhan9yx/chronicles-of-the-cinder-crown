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
