//! Feature-preserving distant horizon quadtree refinement and cross-ring seam verification.
//!
//! Combines screen-space geometric error, ridge and caldera curvature, and 7-family
//! geological landform feature importance so distant mountains, volcanic calderas
//! (both inner and outer rim silhouettes), steep cliff crests, shorelines, and riverbanks
//! stay crisp within the 120k distant triangle budget with zero cross-ring seam cracks.
//!
//! All terrain elevations are sampled strictly from the caller-provided authoritative
//! world geological field (zero decorative fake mountains).

use std::cmp::Ordering;
use std::collections::{BTreeMap, BinaryHeap, HashMap, HashSet, VecDeque};

use crate::world_gen::landforms::{LandformFeature, LandformGenerator, LandformInstance};

/// Total distant horizon triangle budget across Rings 1..3 (Blueprint Section 4.3).
pub const MAX_HORIZON_TRIANGLES: usize = 120_000;
/// Default screen-space geometric error threshold in pixels.
pub const DEFAULT_ERROR_THRESHOLD_PX: f64 = 1.85;
/// Minimum volcanic caldera rim plateau width as a fraction of volcano diameter (3%).
pub const CALDERA_RIM_WIDTH_MIN_FRAC: f64 = 0.03;
/// Maximum volcanic caldera rim plateau width as a fraction of volcano diameter (8%).
pub const CALDERA_RIM_WIDTH_MAX_FRAC: f64 = 0.08;
/// Strict tolerance for T-junction vertical edge deltas (meters).
pub const MAX_T_JUNCTION_DELTA_M: f64 = 1e-4;

/// Dominant geological or silhouette feature governing quadtree refinement priority.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash)]
pub enum FeaturePriorityKind {
    Background,
    VolcanicCalderaInnerRim,
    VolcanicCalderaOuterRim,
    VolcanicRimPlateau,
    ImpactRim,
    SteepCliffCrest,
    Shoreline,
    Riverbank,
    KarstTowerOrSinkhole,
    GlacialCirqueOrTrough,
    ErosionMesaOrCanyon,
    HydrothermalTerrace,
    AlpineRidgeCrest,
}

/// Authoritative landform metadata projected into horizon quadtree space.
#[derive(Debug, Clone, PartialEq)]
pub struct LandformDescriptor {
    pub id: String,
    pub generator: LandformGenerator,
    pub center_xz_m: [f64; 2],
    pub diameter_m: f64,
    /// Inner caldera wall lip radius as fraction of landform radius (`0.0..1.0`).
    pub caldera_inner_radius_frac: f64,
    /// Outer caldera rim crest radius as fraction of landform radius (`0.0..1.0`).
    pub caldera_outer_radius_frac: f64,
    pub features: Vec<LandformFeature>,
}

impl LandformDescriptor {
    /// Construct a descriptor from an authoritative world `LandformInstance`.
    pub fn from_instance(inst: &LandformInstance) -> Self {
        let generator = inst.generator();
        let (inner_frac, outer_frac, features) = match generator {
            LandformGenerator::Volcanic => (
                0.24,
                0.35,
                vec![
                    LandformFeature::Cone,
                    LandformFeature::Caldera,
                    LandformFeature::LavaFlow,
                ],
            ),
            LandformGenerator::Impact => (
                0.68,
                0.80,
                vec![
                    LandformFeature::CraterFloor,
                    LandformFeature::RaisedRim,
                    LandformFeature::Ejecta,
                ],
            ),
            LandformGenerator::Erosion => (
                0.0,
                0.0,
                vec![
                    LandformFeature::Canyon,
                    LandformFeature::Tributaries,
                    LandformFeature::Strata,
                    LandformFeature::Mesa,
                ],
            ),
            LandformGenerator::Karst => (
                0.0,
                0.0,
                vec![
                    LandformFeature::Sinkholes,
                    LandformFeature::Towers,
                    LandformFeature::Caves,
                ],
            ),
            LandformGenerator::Glacial => (
                0.0,
                0.0,
                vec![
                    LandformFeature::Trough,
                    LandformFeature::Cirque,
                    LandformFeature::Moraines,
                ],
            ),
            LandformGenerator::Coastal => (
                0.0,
                0.0,
                vec![
                    LandformFeature::SeaCliffs,
                    LandformFeature::Headlands,
                    LandformFeature::WaveCutPlatform,
                    LandformFeature::Reef,
                ],
            ),
            LandformGenerator::Hydrothermal => (
                0.0,
                0.0,
                vec![
                    LandformFeature::Terraces,
                    LandformFeature::Pools,
                    LandformFeature::Vents,
                ],
            ),
        };
        Self {
            id: inst.id().to_owned(),
            generator,
            center_xz_m: inst.center_xz_m(),
            diameter_m: inst.diameter_m(),
            caldera_inner_radius_frac: inner_frac,
            caldera_outer_radius_frac: outer_frac,
            features,
        }
    }

    /// Create an explicit volcanic caldera descriptor with controlled rim plateau width
    /// (clamped to the Blueprint 3%-8% diameter band).
    pub fn volcanic_caldera(
        id: impl Into<String>,
        center_xz_m: [f64; 2],
        diameter_m: f64,
        inner_radius_frac: f64,
        rim_width_diameter_frac: f64,
    ) -> Self {
        let clamped_rim_d =
            rim_width_diameter_frac.clamp(CALDERA_RIM_WIDTH_MIN_FRAC, CALDERA_RIM_WIDTH_MAX_FRAC);
        // Since radius = 0.5 * diameter, width in radius units is 2.0 * width_in_diameter_units.
        let inner_f = inner_radius_frac.clamp(0.14, 0.55);
        let outer_f = (inner_f + clamped_rim_d * 2.0).clamp(inner_f + 0.06, 0.82);
        Self {
            id: id.into(),
            generator: LandformGenerator::Volcanic,
            center_xz_m,
            diameter_m: diameter_m.max(30.0),
            caldera_inner_radius_frac: inner_f,
            caldera_outer_radius_frac: outer_f,
            features: vec![
                LandformFeature::Cone,
                LandformFeature::Caldera,
                LandformFeature::LavaFlow,
            ],
        }
    }

    #[inline]
    pub fn radius_m(&self) -> f64 {
        self.diameter_m * 0.5
    }

    /// Rim plateau physical width in meters (`r_outer - r_inner`).
    #[inline]
    pub fn rim_plateau_width_m(&self) -> f64 {
        let r = self.radius_m();
        ((self.caldera_outer_radius_frac - self.caldera_inner_radius_frac).max(0.0)) * r
    }

    /// Returns true if an axis-aligned cell `[x0, z0, x1, z1]` intersects this landform footprint.
    pub fn intersects_aabb(&self, bounds: [f64; 4]) -> bool {
        let [cx, cz] = self.center_xz_m;
        let dx = (bounds[0] - cx).max(cx - bounds[2]).max(0.0);
        let dz = (bounds[1] - cz).max(cz - bounds[3]).max(0.0);
        let r = self.radius_m();
        dx * dx + dz * dz <= r * r
    }
}

/// Nine-point elevation stencil over a single quadtree cell.
///
/// ```text
/// (x0, z0) h00 --- hn --- h10 (x1, z0)
///           |       |       |
///          hw  --- hc ---  he
///           |       |       |
/// (x0, z1) h01 --- hs --- h11 (x1, z1)
/// ```
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct HeightStencil9 {
    pub h00: f64,
    pub h10: f64,
    pub h11: f64,
    pub h01: f64,
    pub hc: f64,
    pub hn: f64,
    pub hs: f64,
    pub hw: f64,
    pub he: f64,
}

impl HeightStencil9 {
    pub fn sample<F>(bounds: [f64; 4], sampler: &F) -> Self
    where
        F: Fn(f64, f64) -> f64,
    {
        let [x0, z0, x1, z1] = bounds;
        let xm = 0.5 * (x0 + x1);
        let zm = 0.5 * (z0 + z1);
        Self {
            h00: sampler(x0, z0),
            h10: sampler(x1, z0),
            h11: sampler(x1, z1),
            h01: sampler(x0, z1),
            hc: sampler(xm, zm),
            hn: sampler(xm, z0),
            hs: sampler(xm, z1),
            hw: sampler(x0, zm),
            he: sampler(x1, zm),
        }
    }

    #[inline]
    pub fn min_h(&self) -> f64 {
        self.h00
            .min(self.h10)
            .min(self.h11)
            .min(self.h01)
            .min(self.hc)
            .min(self.hn)
            .min(self.hs)
            .min(self.hw)
            .min(self.he)
    }

    #[inline]
    pub fn max_h(&self) -> f64 {
        self.h00
            .max(self.h10)
            .max(self.h11)
            .max(self.h01)
            .max(self.hc)
            .max(self.hn)
            .max(self.hs)
            .max(self.hw)
            .max(self.he)
    }

    #[inline]
    pub fn relief_span_m(&self) -> f64 {
        self.max_h() - self.min_h()
    }

    /// Maximum deviation of center and edge midpoints from bilinear corner interpolation.
    #[inline]
    pub fn bilinear_error_m(&self) -> f64 {
        let ec = (self.hc - 0.25 * (self.h00 + self.h10 + self.h11 + self.h01)).abs();
        let en = (self.hn - 0.5 * (self.h00 + self.h10)).abs();
        let es = (self.hs - 0.5 * (self.h01 + self.h11)).abs();
        let ew = (self.hw - 0.5 * (self.h00 + self.h01)).abs();
        let ee = (self.he - 0.5 * (self.h10 + self.h11)).abs();
        ec.max(en).max(es).max(ew).max(ee)
    }

    /// Second-order principal curvature magnitude across axes and diagonals (in meters of sag/arch).
    #[inline]
    pub fn principal_curvature_m(&self) -> f64 {
        let c_x = (0.5 * (self.hw + self.he) - self.hc).abs();
        let c_z = (0.5 * (self.hn + self.hs) - self.hc).abs();
        let c_d1 = (0.5 * (self.h00 + self.h11) - self.hc).abs();
        let c_d2 = (0.5 * (self.h10 + self.h01) - self.hc).abs();
        c_x.max(c_z).max(c_d1).max(c_d2)
    }

    /// Convex crest protrusion above neighboring endpoints (identifies ridges and caldera rims).
    #[inline]
    pub fn convex_crest_protrusion_m(&self) -> f64 {
        let p_n = self.hn - self.h00.max(self.h10);
        let p_s = self.hs - self.h01.max(self.h11);
        let p_w = self.hw - self.h00.max(self.h01);
        let p_e = self.he - self.h10.max(self.h11);
        let p_cx = self.hc - self.hw.max(self.he);
        let p_cz = self.hc - self.hn.max(self.hs);
        p_n.max(p_s).max(p_w).max(p_e).max(p_cx).max(p_cz).max(0.0)
    }

    /// Concave trough depth below neighboring endpoints (identifies caldera basins, canyons, riverbeds).
    #[inline]
    pub fn concave_trough_depth_m(&self) -> f64 {
        let t_cx = self.hw.min(self.he) - self.hc;
        let t_cz = self.hn.min(self.hs) - self.hc;
        let t_n = self.h00.min(self.h10) - self.hn;
        let t_s = self.h01.min(self.h11) - self.hs;
        let t_w = self.h00.min(self.h01) - self.hw;
        let t_e = self.h10.min(self.h11) - self.he;
        t_cx.max(t_cz).max(t_n).max(t_s).max(t_w).max(t_e).max(0.0)
    }

    /// Maximum local slope gradient (`|dh| / step`) across the cell.
    #[inline]
    pub fn max_slope(&self, cell_step_m: f64) -> f64 {
        let half = (cell_step_m * 0.5).max(0.5);
        let full = cell_step_m.max(1.0);
        let s_diag = self.relief_span_m() / full;
        let s_x = (self.he - self.hw).abs() / full;
        let s_z = (self.hs - self.hn).abs() / full;
        let s_half = (self.hc - self.hn)
            .abs()
            .max((self.hc - self.hs).abs())
            .max((self.hc - self.hw).abs())
            .max((self.hc - self.he).abs())
            / half;
        s_diag.max(s_x).max(s_z).max(s_half)
    }

    /// Unit surface normal estimated across the cell.
    #[inline]
    pub fn mean_normal(&self, cell_step_m: f64) -> [f64; 3] {
        let denom = (2.0 * cell_step_m).max(1.0);
        let dh_dx = ((self.h10 + self.h11) - (self.h00 + self.h01)) / denom;
        let dh_dz = ((self.h01 + self.h11) - (self.h00 + self.h10)) / denom;
        let inv = 1.0 / (dh_dx * dh_dx + 1.0 + dh_dz * dh_dz).sqrt();
        [-dh_dx * inv, inv, -dh_dz * inv]
    }
}

/// Camera and viewport parameters driving screen-space error projection.
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct RefinementContext {
    pub camera_pos: [f64; 3],
    pub fov_y_deg: f64,
    pub screen_height_px: f64,
    pub error_threshold_px: f64,
    pub min_step_m: f64,
    pub base_step_m: f64,
}

impl Default for RefinementContext {
    fn default() -> Self {
        Self {
            camera_pos: [0.0, 48.0, 0.0],
            fov_y_deg: 72.0,
            screen_height_px: 1080.0,
            error_threshold_px: DEFAULT_ERROR_THRESHOLD_PX,
            min_step_m: 12.0,
            base_step_m: 48.0,
        }
    }
}

impl RefinementContext {
    #[inline]
    pub fn projection_scale(&self) -> f64 {
        let half_fov_rad = (self.fov_y_deg.clamp(20.0, 120.0) * 0.5).to_radians();
        self.screen_height_px.max(240.0) / (2.0 * half_fov_rad.tan()).max(0.05)
    }
}

/// Detailed refinement score explaining why a quadtree cell should or should not split.
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct CellRefinementScore {
    pub screen_error_px: f64,
    pub curvature_score_px: f64,
    pub feature_importance_weight: f64,
    pub combined_priority: f64,
    pub force_refine: bool,
    pub primary_feature: FeaturePriorityKind,
    pub preserves_caldera_inner_rim: bool,
    pub preserves_caldera_outer_rim: bool,
}

/// Classify whether a quadtree cell straddles a volcanic caldera inner rim, outer rim, or rim plateau.
pub fn classify_caldera_rim_zone(
    cell_bounds: [f64; 4],
    form: &LandformDescriptor,
) -> Option<FeaturePriorityKind> {
    if form.generator != LandformGenerator::Volcanic
        || form.caldera_outer_radius_frac <= form.caldera_inner_radius_frac
    {
        return None;
    }
    let r = form.radius_m();
    if r <= 1.0 {
        return None;
    }
    let [cx, cz] = form.center_xz_m;
    let [x0, z0, x1, z1] = cell_bounds;
    let dx_min = (x0 - cx).max(cx - x1).max(0.0);
    let dz_min = (z0 - cz).max(cz - z1).max(0.0);
    let min_dist = dx_min.hypot(dz_min);

    let dx_max = (x0 - cx).abs().max((x1 - cx).abs());
    let dz_max = (z0 - cz).abs().max((z1 - cz).abs());
    let max_dist = dx_max.hypot(dz_max);

    let r_inner = r * form.caldera_inner_radius_frac;
    let r_outer = r * form.caldera_outer_radius_frac;
    let step_diag = (x1 - x0).hypot(z1 - z0);
    let band_pad = (0.35 * step_diag).max(0.025 * r);

    let hits_inner = min_dist <= r_inner + band_pad && max_dist >= (r_inner - band_pad).max(0.0);
    let hits_outer = min_dist <= r_outer + band_pad && max_dist >= (r_outer - band_pad).max(0.0);

    // Prioritize inner/outer rim edges separately based on cell center proximity so BOTH
    // silhouettes get independent refinement coverage.
    if hits_inner && hits_outer {
        let mid_dist = (0.5 * (x0 + x1) - cx).hypot(0.5 * (z0 + z1) - cz);
        if (mid_dist - r_inner).abs() <= (mid_dist - r_outer).abs() {
            return Some(FeaturePriorityKind::VolcanicCalderaInnerRim);
        }
        return Some(FeaturePriorityKind::VolcanicCalderaOuterRim);
    }
    if hits_inner {
        return Some(FeaturePriorityKind::VolcanicCalderaInnerRim);
    }
    if hits_outer {
        return Some(FeaturePriorityKind::VolcanicCalderaOuterRim);
    }
    if min_dist >= r_inner && max_dist <= r_outer {
        return Some(FeaturePriorityKind::VolcanicRimPlateau);
    }
    None
}

/// Base geological importance multiplier across all 7 landform families.
pub fn landform_feature_importance(
    generator: LandformGenerator,
    features: &[LandformFeature],
) -> f64 {
    match generator {
        LandformGenerator::Volcanic => {
            if features.contains(&LandformFeature::Caldera) {
                2.75
            } else {
                2.15
            }
        }
        LandformGenerator::Impact => {
            if features.contains(&LandformFeature::RaisedRim) {
                2.30
            } else {
                1.85
            }
        }
        LandformGenerator::Coastal => {
            if features.contains(&LandformFeature::SeaCliffs)
                || features.contains(&LandformFeature::Headlands)
            {
                2.25
            } else {
                1.75
            }
        }
        LandformGenerator::Karst => {
            if features.contains(&LandformFeature::Towers)
                || features.contains(&LandformFeature::Sinkholes)
            {
                2.15
            } else {
                1.80
            }
        }
        LandformGenerator::Erosion => {
            if features.contains(&LandformFeature::Mesa)
                || features.contains(&LandformFeature::Canyon)
            {
                2.05
            } else {
                1.70
            }
        }
        LandformGenerator::Glacial => {
            if features.contains(&LandformFeature::Cirque)
                || features.contains(&LandformFeature::Trough)
            {
                2.00
            } else {
                1.65
            }
        }
        LandformGenerator::Hydrothermal => 1.85,
    }
}

/// Evaluate combined quadtree subdivision priority for a single cell.
pub fn evaluate_cell_refinement(
    cell_bounds: [f64; 4],
    cell_step_m: f64,
    depth: u8,
    max_depth: u8,
    stencil: &HeightStencil9,
    ctx: &RefinementContext,
    landforms: &[LandformDescriptor],
    riverbank_hint: bool,
) -> CellRefinementScore {
    let [x0, z0, x1, z1] = cell_bounds;
    let cx = 0.5 * (x0 + x1);
    let cz = 0.5 * (z0 + z1);
    let min_h = stencil.min_h();
    let max_h = stencil.max_h();
    let relief_span = stencil.relief_span_m();

    // Flat submerged seabed stays ultra-coarse so budget focuses on visible relief.
    if max_h < -2.0 && relief_span < 2.5 && depth >= 1 && !riverbank_hint {
        return CellRefinementScore {
            screen_error_px: 0.05,
            curvature_score_px: 0.0,
            feature_importance_weight: 0.5,
            combined_priority: 0.05,
            force_refine: false,
            primary_feature: FeaturePriorityKind::Background,
            preserves_caldera_inner_rim: false,
            preserves_caldera_outer_rim: false,
        };
    }

    let dx = cx - ctx.camera_pos[0];
    let dy = stencil.hc - ctx.camera_pos[1];
    let dz = cz - ctx.camera_pos[2];
    let dist = (dx * dx + dy * dy + dz * dz).sqrt().max(cell_step_m.max(24.0));
    let proj_scale = ctx.projection_scale();

    // 1. Base screen-space geometric error.
    let bilin_err_m = stencil.bilinear_error_m();
    let screen_error_px = (bilin_err_m * proj_scale) / dist;

    // 2. Ridge & caldera curvature contribution (second-order curvature + convex crest / concave trough).
    let principal_curv_m = stencil.principal_curvature_m();
    let crest_tip_m = stencil.convex_crest_protrusion_m();
    let trough_m = stencil.concave_trough_depth_m();
    let max_slope = stencil.max_slope(cell_step_m);

    let normal = stencil.mean_normal(cell_step_m);
    let view_x = (ctx.camera_pos[0] - cx) / dist;
    let view_y = (ctx.camera_pos[1] - stencil.hc) / dist;
    let view_z = (ctx.camera_pos[2] - cz) / dist;
    let ndotv = normal[0] * view_x + normal[1] * view_y + normal[2] * view_z;
    let grazing_silhouette_boost = if ndotv.abs() < 0.28 {
        1.55
    } else if ndotv.abs() < 0.52 {
        1.20
    } else {
        1.0
    };

    let curv_effective_m =
        (principal_curv_m * 0.85 + crest_tip_m * 1.15 + trough_m * 0.45) * grazing_silhouette_boost;
    let curvature_score_px = (curv_effective_m * proj_scale) / dist;

    // 3. Landform feature importance (explicitly protecting caldera inner+outer rims and all 7 families).
    let mut feature_weight: f64 = 1.0;
    let mut primary_feature = FeaturePriorityKind::Background;
    let mut force_refine = false;
    let mut preserves_inner = false;
    let mut preserves_outer = false;

    for form in landforms {
        if !form.intersects_aabb(cell_bounds) {
            continue;
        }
        let fam_w = landform_feature_importance(form.generator, &form.features);

        if form.generator == LandformGenerator::Volcanic {
            if let Some(rim_zone) = classify_caldera_rim_zone(cell_bounds, form) {
                let rim_w_m = form.rim_plateau_width_m().max(form.diameter_m * 0.04);
                let target_rim_pitch = (rim_w_m * 0.55).max(ctx.min_step_m);
                match rim_zone {
                    FeaturePriorityKind::VolcanicCalderaInnerRim => {
                        preserves_inner = true;
                        primary_feature = FeaturePriorityKind::VolcanicCalderaInnerRim;
                        feature_weight = feature_weight.max(3.15);
                    }
                    FeaturePriorityKind::VolcanicCalderaOuterRim => {
                        preserves_outer = true;
                        primary_feature = FeaturePriorityKind::VolcanicCalderaOuterRim;
                        feature_weight = feature_weight.max(3.05);
                    }
                    FeaturePriorityKind::VolcanicRimPlateau => {
                        preserves_inner = true;
                        preserves_outer = true;
                        primary_feature = FeaturePriorityKind::VolcanicRimPlateau;
                        feature_weight = feature_weight.max(2.65);
                    }
                    _ => {}
                }
                if depth < max_depth && cell_step_m > target_rim_pitch {
                    force_refine = true;
                }
                continue;
            }
        }

        if fam_w > feature_weight {
            feature_weight = fam_w;
            primary_feature = match form.generator {
                LandformGenerator::Volcanic => FeaturePriorityKind::AlpineRidgeCrest,
                LandformGenerator::Impact => FeaturePriorityKind::ImpactRim,
                LandformGenerator::Erosion => FeaturePriorityKind::ErosionMesaOrCanyon,
                LandformGenerator::Karst => FeaturePriorityKind::KarstTowerOrSinkhole,
                LandformGenerator::Glacial => FeaturePriorityKind::GlacialCirqueOrTrough,
                LandformGenerator::Coastal => FeaturePriorityKind::Shoreline,
                LandformGenerator::Hydrothermal => FeaturePriorityKind::HydrothermalTerrace,
            };
        }

        // Prevent small landforms from slipping between coarse root cells.
        let min_form_pitch = (form.diameter_m / 14.0).max(ctx.min_step_m);
        if depth < max_depth && cell_step_m > min_form_pitch {
            force_refine = true;
        }
    }

    // 4. Steep cliff crests, shoreline crossings, riverbanks, and alpine ridge crests.
    let crosses_shoreline = min_h <= 1.8 && max_h >= -1.5 && relief_span >= 1.2;
    let is_steep_cliff_crest = max_slope >= 0.65 && (principal_curv_m >= 1.2 || crest_tip_m >= 0.8);
    let is_alpine_ridge = max_h >= 210.0 && (crest_tip_m >= 1.0 || principal_curv_m >= 2.0);
    let is_riverbank = riverbank_hint || (trough_m >= 1.6 && min_h > 0.0 && min_h < 140.0);

    if crosses_shoreline {
        feature_weight = feature_weight.max(2.10);
        if primary_feature == FeaturePriorityKind::Background {
            primary_feature = FeaturePriorityKind::Shoreline;
        }
        if depth < max_depth && cell_step_m > ctx.base_step_m * 1.5 {
            force_refine = true;
        }
    }
    if is_riverbank {
        feature_weight = feature_weight.max(1.90);
        if primary_feature == FeaturePriorityKind::Background {
            primary_feature = FeaturePriorityKind::Riverbank;
        }
    }
    if is_steep_cliff_crest {
        feature_weight = feature_weight.max(2.20);
        if primary_feature == FeaturePriorityKind::Background {
            primary_feature = FeaturePriorityKind::SteepCliffCrest;
        }
    }
    if is_alpine_ridge {
        feature_weight = feature_weight.max(1.95);
        if primary_feature == FeaturePriorityKind::Background {
            primary_feature = FeaturePriorityKind::AlpineRidgeCrest;
        }
    }

    let base_metric = screen_error_px + curvature_score_px * 0.72 + (relief_span * 0.08 * proj_scale) / dist;
    let mut combined_priority = base_metric * feature_weight;
    if force_refine {
        let level_floor = ctx.error_threshold_px * (2.2 + f64::from(max_depth.saturating_sub(depth)) * 0.65);
        combined_priority = combined_priority.max(level_floor * feature_weight);
    }

    CellRefinementScore {
        screen_error_px,
        curvature_score_px,
        feature_importance_weight: feature_weight,
        combined_priority,
        force_refine,
        primary_feature,
        preserves_caldera_inner_rim: preserves_inner,
        preserves_caldera_outer_rim: preserves_outer,
    }
}

/// Configuration for one adaptive horizon LOD ring.
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct HorizonRingSpec {
    pub ring_index: u8,
    pub inner_m: f64,
    pub outer_m: f64,
    pub root_step_m: f64,
    pub base_step_m: f64,
    pub min_step_m: f64,
    pub overlap_m: f64,
    pub skirt_drop_m: f64,
    pub max_triangles: usize,
}

impl HorizonRingSpec {
    /// Canonical 3-ring horizon specification (256m -> 4500m, total budget = 120,000 tris).
    pub const fn default_three_rings() -> [Self; 3] {
        [
            Self {
                ring_index: 1,
                inner_m: 256.0,
                outer_m: 640.0,
                root_step_m: 32.0,
                base_step_m: 4.0,
                min_step_m: 2.0,
                overlap_m: 32.0,
                skirt_drop_m: 22.0,
                max_triangles: 24_000,
            },
            Self {
                ring_index: 2,
                inner_m: 640.0,
                outer_m: 1600.0,
                root_step_m: 128.0,
                base_step_m: 16.0,
                min_step_m: 4.0,
                overlap_m: 96.0,
                skirt_drop_m: 42.0,
                max_triangles: 34_000,
            },
            Self {
                ring_index: 3,
                inner_m: 1600.0,
                outer_m: 4500.0,
                root_step_m: 384.0,
                base_step_m: 48.0,
                min_step_m: 12.0,
                overlap_m: 288.0,
                skirt_drop_m: 84.0,
                max_triangles: 62_000,
            },
        ]
    }

    #[inline]
    pub fn max_depth(&self) -> u8 {
        let ratio = (self.root_step_m / self.min_step_m.max(0.25)).max(1.0);
        ratio.log2().round().clamp(0.0, 6.0) as u8
    }

    #[inline]
    pub fn base_depth(&self) -> u8 {
        let ratio = (self.root_step_m / self.base_step_m.max(0.25)).max(1.0);
        ratio.log2().round().clamp(0.0, f64::from(self.max_depth())) as u8
    }
}

/// Unique integer quadtree cell coordinate at subdivision `depth`.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash)]
pub struct QuadCellKey {
    pub depth: u8,
    pub ix: i32,
    pub iz: i32,
}

impl QuadCellKey {
    #[inline]
    pub fn children(self) -> [Self; 4] {
        let d = self.depth + 1;
        let x2 = self.ix * 2;
        let z2 = self.iz * 2;
        [
            Self { depth: d, ix: x2, iz: z2 },
            Self { depth: d, ix: x2 + 1, iz: z2 },
            Self { depth: d, ix: x2, iz: z2 + 1 },
            Self { depth: d, ix: x2 + 1, iz: z2 + 1 },
        ]
    }
}

/// Output mesh and refinement telemetry for one adaptive horizon ring.
#[derive(Debug, Clone)]
pub struct HorizonRingMesh {
    pub ring_index: u8,
    pub anchor_xz: [f64; 2],
    pub inner_m: f64,
    pub outer_m: f64,
    pub overlap_m: f64,
    pub root_step_m: f64,
    pub min_step_m: f64,
    pub max_depth: u8,
    pub positions: Vec<[f64; 3]>,
    pub grid_coords: Vec<Option<(i64, i64)>>,
    pub indices: Vec<u32>,
    pub leaves: Vec<QuadCellKey>,
    pub surface_triangle_count: usize,
    pub skirt_triangle_count: usize,
    pub total_triangle_count: usize,
    pub caldera_inner_rim_leaves: usize,
    pub caldera_outer_rim_leaves: usize,
    pub cliff_crest_leaves: usize,
    pub shoreline_river_leaves: usize,
}

#[derive(Debug, Clone, Copy)]
struct HeapCandidate {
    priority_bits: u64,
    key: QuadCellKey,
}

impl HeapCandidate {
    fn new(priority: f64, key: QuadCellKey) -> Self {
        let p = if priority.is_finite() && priority > 0.0 {
            priority
        } else {
            0.0
        };
        Self {
            priority_bits: p.to_bits(),
            key,
        }
    }
}

impl PartialEq for HeapCandidate {
    fn eq(&self, other: &Self) -> bool {
        self.priority_bits == other.priority_bits && self.key == other.key
    }
}

impl Eq for HeapCandidate {}

impl Ord for HeapCandidate {
    fn cmp(&self, other: &Self) -> Ordering {
        self.priority_bits
            .cmp(&other.priority_bits)
            .then_with(|| other.key.cmp(&self.key))
    }
}

impl PartialOrd for HeapCandidate {
    fn partial_cmp(&self, other: &Self) -> Option<Ordering> {
        Some(self.cmp(other))
    }
}

#[inline]
fn cell_bounds_world(anchor_xz: [f64; 2], root_step_m: f64, k: QuadCellKey) -> [f64; 4] {
    let step = root_step_m / f64::from(1_u32 << k.depth);
    let x0 = anchor_xz[0] + f64::from(k.ix) * step;
    let z0 = anchor_xz[1] + f64::from(k.iz) * step;
    [x0, z0, x0 + step, z0 + step]
}

#[inline]
fn cell_in_annulus(bounds: [f64; 4], anchor_xz: [f64; 2], hole_r: f64, outer_m: f64) -> bool {
    let cx = 0.5 * (bounds[0] + bounds[2]);
    let cz = 0.5 * (bounds[1] + bounds[3]);
    let cheb_c = (cx - anchor_xz[0]).abs().max((cz - anchor_xz[1]).abs());
    if cheb_c > outer_m {
        return false;
    }
    if hole_r > 0.0 {
        let max_cheb = (bounds[0] - anchor_xz[0])
            .abs()
            .max((bounds[2] - anchor_xz[0]).abs())
            .max((bounds[1] - anchor_xz[1]).abs().max((bounds[3] - anchor_xz[1]).abs()));
        if max_cheb <= hole_r {
            return false;
        }
    }
    true
}

/// Build one feature-preserving, 2:1 balanced, crack-free horizon ring from an authoritative
/// height sampler closure.
pub fn build_feature_preserving_ring<F>(
    spec: &HorizonRingSpec,
    ctx: &RefinementContext,
    landforms: &[LandformDescriptor],
    authoritative_height: &F,
) -> HorizonRingMesh
where
    F: Fn(f64, f64) -> f64,
{
    let max_depth = spec.max_depth();
    let base_depth = spec.base_depth();
    let hole_r = (spec.inner_m - spec.overlap_m).max(0.0);
    let ax = (ctx.camera_pos[0] / spec.root_step_m).round() * spec.root_step_m;
    let az = (ctx.camera_pos[2] / spec.root_step_m).round() * spec.root_step_m;
    let anchor_xz = [ax, az];
    let half_roots = (spec.outer_m / spec.root_step_m).ceil().max(2.0) as i32;

    let ring_ctx = RefinementContext {
        min_step_m: spec.min_step_m,
        base_step_m: spec.base_step_m,
        ..*ctx
    };

    // Memoized lattice height cache keyed by integer finest-step coordinates.
    let fine_step = spec.min_step_m;
    let mut elev_cache: HashMap<(i64, i64), f64> = HashMap::with_capacity(4096);
    let mut sample_grid = |gx: i64, gz: i64| -> f64 {
        *elev_cache.entry((gx, gz)).or_insert_with(|| {
            let wx = ax + (gx as f64) * fine_step;
            let wz = az + (gz as f64) * fine_step;
            authoritative_height(wx, wz)
        })
    };

    let eval_key = |k: QuadCellKey, sample_grid: &mut dyn FnMut(i64, i64) -> f64| -> CellRefinementScore {
        let bounds = cell_bounds_world(anchor_xz, spec.root_step_m, k);
        let step = bounds[2] - bounds[0];
        let fine_span = 1_i64 << (max_depth - k.depth);
        let gx0 = i64::from(k.ix) * fine_span;
        let gz0 = i64::from(k.iz) * fine_span;
        let half = (fine_span / 2).max(1);
        let gx1 = gx0 + fine_span;
        let gz1 = gz0 + fine_span;

        let stencil = HeightStencil9 {
            h00: sample_grid(gx0, gz0),
            h10: sample_grid(gx1, gz0),
            h11: sample_grid(gx1, gz1),
            h01: sample_grid(gx0, gz1),
            hc: sample_grid(gx0 + half, gz0 + half),
            hn: sample_grid(gx0 + half, gz0),
            hs: sample_grid(gx0 + half, gz1),
            hw: sample_grid(gx0, gz0 + half),
            he: sample_grid(gx1, gz0 + half),
        };
        let mut score = evaluate_cell_refinement(
            bounds,
            step,
            k.depth,
            max_depth,
            &stencil,
            &ring_ctx,
            landforms,
            false,
        );

        // Enforce shared boundary edge-sampling resolution along ring inner & outer seam bands.
        if k.depth < base_depth {
            let lx0 = bounds[0] - ax;
            let lz0 = bounds[1] - az;
            let lx1 = bounds[2] - ax;
            let lz1 = bounds[3] - az;
            let min_cheb = lx0.abs().min(lx1.abs()).max(lz0.abs().min(lz1.abs()));
            let max_cheb = lx0.abs().max(lx1.abs()).max(lz0.abs().max(lz1.abs()));
            let straddles_inner = hole_r > 0.0 && min_cheb <= spec.inner_m && max_cheb >= hole_r;
            let straddles_outer = min_cheb <= spec.outer_m && max_cheb >= spec.outer_m - step;
            if straddles_inner || straddles_outer {
                let seam_boost = (14.0 - f64::from(k.depth) * 1.5).max(ctx.error_threshold_px * 1.5);
                score.combined_priority = score.combined_priority.max(seam_boost);
                score.force_refine = true;
            }
        }
        score
    };

    // Reserve triangle headroom for 2:1 balance fans (~2.65 tris/leaf) and boundary skirts (~12%).
    let max_leaves = ((spec.max_triangles as f64) * 0.86 / 2.85).floor().max(64.0) as usize;
    let mut leaves: BTreeMap<QuadCellKey, CellRefinementScore> = BTreeMap::new();
    let mut heap: BinaryHeap<HeapCandidate> = BinaryHeap::new();

    for rz in -half_roots..half_roots {
        for rx in -half_roots..half_roots {
            let k = QuadCellKey {
                depth: 0,
                ix: rx,
                iz: rz,
            };
            let bounds = cell_bounds_world(anchor_xz, spec.root_step_m, k);
            if !cell_in_annulus(bounds, anchor_xz, hole_r, spec.outer_m) {
                continue;
            }
            let score = eval_key(k, &mut sample_grid);
            leaves.insert(k, score);
            if max_depth > 0 && (score.force_refine || score.combined_priority > ctx.error_threshold_px) {
                heap.push(HeapCandidate::new(score.combined_priority, k));
            }
        }
    }

    // Best-first refinement loop respecting triangle budget.
    while let Some(cand) = heap.pop() {
        if leaves.len() + 3 > max_leaves {
            break;
        }
        let Some(&score) = leaves.get(&cand.key) else {
            continue;
        };
        if cand.key.depth >= max_depth {
            continue;
        }
        if !score.force_refine && score.combined_priority <= ctx.error_threshold_px {
            break;
        }
        leaves.remove(&cand.key);
        for child in cand.key.children() {
            let cb = cell_bounds_world(anchor_xz, spec.root_step_m, child);
            if !cell_in_annulus(cb, anchor_xz, hole_r, spec.outer_m) {
                continue;
            }
            let cscore = eval_key(child, &mut sample_grid);
            leaves.insert(child, cscore);
            if child.depth < max_depth
                && (cscore.force_refine || cscore.combined_priority > ctx.error_threshold_px)
            {
                heap.push(HeapCandidate::new(cscore.combined_priority, child));
            }
        }
    }

    // Strict 2:1 neighbor balance pass: split any ancestor leaf >= 2 levels coarser than a neighbor.
    let mut balance_q: VecDeque<QuadCellKey> = leaves.keys().copied().collect();
    while let Some(k) = balance_q.pop_front() {
        if !leaves.contains_key(&k) || k.depth < 2 {
            continue;
        }
        for (dx, dz) in [(-1_i32, 0_i32), (1, 0), (0, -1), (0, 1)] {
            let nx = k.ix + dx;
            let nz = k.iz + dz;
            let mut ax_i = nx.div_euclid(2);
            let mut az_i = nz.div_euclid(2);
            let mut ad = k.depth - 1;
            while ad > 0 {
                ax_i = ax_i.div_euclid(2);
                az_i = az_i.div_euclid(2);
                ad -= 1;
                let anc = QuadCellKey {
                    depth: ad,
                    ix: ax_i,
                    iz: az_i,
                };
                if leaves.remove(&anc).is_some() {
                    for child in anc.children() {
                        let cb = cell_bounds_world(anchor_xz, spec.root_step_m, child);
                        if !cell_in_annulus(cb, anchor_xz, hole_r, spec.outer_m) {
                            continue;
                        }
                        let cscore = eval_key(child, &mut sample_grid);
                        leaves.insert(child, cscore);
                        balance_q.push_back(child);
                    }
                    break;
                }
            }
        }
    }

    // Emit crack-free triangulated mesh with deduplicated lattice vertices and center-fan T-stitching.
    let mut positions: Vec<[f64; 3]> = Vec::with_capacity(leaves.len() * 2);
    let mut grid_coords: Vec<Option<(i64, i64)>> = Vec::with_capacity(leaves.len() * 2);
    let mut indices: Vec<u32> = Vec::with_capacity(leaves.len() * 9);
    let mut vert_map: HashMap<(i64, i64), u32> = HashMap::with_capacity(leaves.len() * 2);
    let mut skirt_edges: Vec<(u32, u32)> = Vec::new();

    let mut ensure_vert = |gx: i64, gz: i64| -> u32 {
        if let Some(&vid) = vert_map.get(&(gx, gz)) {
            return vid;
        }
        let wx = ax + (gx as f64) * fine_step;
        let wz = az + (gz as f64) * fine_step;
        let mut y = sample_grid(gx, gz);
        // Subtle overlap tuck strictly inside `[hole_r, inner_m)` so outer ring slides cleanly under inner ring.
        let cheb = (wx - ax).abs().max((wz - az).abs());
        if spec.overlap_m > 0.5 && cheb < spec.inner_m {
            let t = ((cheb - hole_r) / spec.overlap_m).clamp(0.0, 1.0);
            y -= (1.0 - t) * (0.25 + f64::from(spec.ring_index.saturating_sub(1)) * 0.20);
        }
        let vid = positions.len() as u32;
        positions.push([wx, y, wz]);
        grid_coords.push(Some((gx, gz)));
        vert_map.insert((gx, gz), vid);
        vid
    };

    let has_finer_neighbor = |k: QuadCellKey, edge: u8| -> bool {
        if k.depth >= max_depth {
            return false;
        }
        let d1 = k.depth + 1;
        let x2 = k.ix * 2;
        let z2 = k.iz * 2;
        let pair = match edge {
            0 => [QuadCellKey { depth: d1, ix: x2, iz: z2 - 1 }, QuadCellKey { depth: d1, ix: x2 + 1, iz: z2 - 1 }],
            1 => [QuadCellKey { depth: d1, ix: x2 + 2, iz: z2 }, QuadCellKey { depth: d1, ix: x2 + 2, iz: z2 + 1 }],
            2 => [QuadCellKey { depth: d1, ix: x2, iz: z2 + 2 }, QuadCellKey { depth: d1, ix: x2 + 1, iz: z2 + 2 }],
            _ => [QuadCellKey { depth: d1, ix: x2 - 1, iz: z2 }, QuadCellKey { depth: d1, ix: x2 - 1, iz: z2 + 1 }],
        };
        leaves.contains_key(&pair[0]) || leaves.contains_key(&pair[1])
    };

    let has_same_or_coarser = |k: QuadCellKey, dx: i32, dz: i32| -> bool {
        let nx = k.ix + dx;
        let nz = k.iz + dz;
        if leaves.contains_key(&QuadCellKey { depth: k.depth, ix: nx, iz: nz }) {
            return true;
        }
        if k.depth > 0 {
            let pk = QuadCellKey {
                depth: k.depth - 1,
                ix: nx.div_euclid(2),
                iz: nz.div_euclid(2),
            };
            if leaves.contains_key(&pk) {
                return true;
            }
        }
        false
    };

    let mut caldera_inner_rim_leaves = 0usize;
    let mut caldera_outer_rim_leaves = 0usize;
    let mut cliff_crest_leaves = 0usize;
    let mut shoreline_river_leaves = 0usize;
    let mut leaf_list: Vec<QuadCellKey> = Vec::with_capacity(leaves.len());

    let surface_idx_cap = ((spec.max_triangles as f64) * 0.90).floor() as usize * 3;

    for (&k, &score) in &leaves {
        if indices.len() + 24 > surface_idx_cap {
            break;
        }
        leaf_list.push(k);
        if score.preserves_caldera_inner_rim {
            caldera_inner_rim_leaves += 1;
        }
        if score.preserves_caldera_outer_rim {
            caldera_outer_rim_leaves += 1;
        }
        match score.primary_feature {
            FeaturePriorityKind::SteepCliffCrest => cliff_crest_leaves += 1,
            FeaturePriorityKind::Shoreline | FeaturePriorityKind::Riverbank => {
                shoreline_river_leaves += 1;
            }
            _ => {}
        }

        let span = 1_i64 << (max_depth - k.depth);
        let gx0 = i64::from(k.ix) * span;
        let gz0 = i64::from(k.iz) * span;
        let gx1 = gx0 + span;
        let gz1 = gz0 + span;

        let v00 = ensure_vert(gx0, gz0);
        let v10 = ensure_vert(gx1, gz0);
        let v11 = ensure_vert(gx1, gz1);
        let v01 = ensure_vert(gx0, gz1);

        let fn_n = has_finer_neighbor(k, 0);
        let fn_e = has_finer_neighbor(k, 1);
        let fn_s = has_finer_neighbor(k, 2);
        let fn_w = has_finer_neighbor(k, 3);

        if !(fn_n || fn_e || fn_s || fn_w) {
            indices.extend_from_slice(&[v00, v10, v11, v00, v11, v01]);
        } else {
            let gxm = gx0 + (span >> 1);
            let gzm = gz0 + (span >> 1);
            let vc = ensure_vert(gxm, gzm);
            let mut ring_v = [0u32; 8];
            let mut rn = 0usize;
            ring_v[rn] = v00;
            rn += 1;
            if fn_n {
                ring_v[rn] = ensure_vert(gxm, gz0);
                rn += 1;
            }
            ring_v[rn] = v10;
            rn += 1;
            if fn_e {
                ring_v[rn] = ensure_vert(gx1, gzm);
                rn += 1;
            }
            ring_v[rn] = v11;
            rn += 1;
            if fn_s {
                ring_v[rn] = ensure_vert(gxm, gz1);
                rn += 1;
            }
            ring_v[rn] = v01;
            rn += 1;
            if fn_w {
                ring_v[rn] = ensure_vert(gx0, gzm);
                rn += 1;
            }
            for i in 0..rn {
                indices.push(vc);
                indices.push(ring_v[i]);
                indices.push(ring_v[(i + 1) % rn]);
            }
        }

        if !fn_n && !has_same_or_coarser(k, 0, -1) {
            skirt_edges.push((v00, v10));
        }
        if !fn_e && !has_same_or_coarser(k, 1, 0) {
            skirt_edges.push((v10, v11));
        }
        if !fn_s && !has_same_or_coarser(k, 0, 1) {
            skirt_edges.push((v11, v01));
        }
        if !fn_w && !has_same_or_coarser(k, -1, 0) {
            skirt_edges.push((v01, v00));
        }
    }

    let surface_triangle_count = indices.len() / 3;
    let max_idx = spec.max_triangles * 3;
    for (va, vb) in skirt_edges {
        if indices.len() + 6 > max_idx {
            break;
        }
        let pa = positions[va as usize];
        let pb = positions[vb as usize];
        let base = positions.len() as u32;
        positions.push(pa);
        positions.push(pb);
        positions.push([pb[0], (pb[1] - spec.skirt_drop_m).min(-12.0), pb[2]]);
        positions.push([pa[0], (pa[1] - spec.skirt_drop_m).min(-12.0), pa[2]]);
        grid_coords.extend_from_slice(&[None, None, None, None]);
        indices.extend_from_slice(&[base, base + 3, base + 2, base, base + 2, base + 1]);
    }
    let total_triangle_count = indices.len() / 3;
    let skirt_triangle_count = total_triangle_count.saturating_sub(surface_triangle_count);

    HorizonRingMesh {
        ring_index: spec.ring_index,
        anchor_xz,
        inner_m: spec.inner_m,
        outer_m: spec.outer_m,
        overlap_m: spec.overlap_m,
        root_step_m: spec.root_step_m,
        min_step_m: spec.min_step_m,
        max_depth,
        positions,
        grid_coords,
        indices,
        leaves: leaf_list,
        surface_triangle_count,
        skirt_triangle_count,
        total_triangle_count,
        caldera_inner_rim_leaves,
        caldera_outer_rim_leaves,
        cliff_crest_leaves,
        shoreline_river_leaves,
    }
}

/// Build all 3 horizon rings (Ring 1, Ring 2, Ring 3) strictly within `MAX_HORIZON_TRIANGLES`.
pub fn build_three_ring_horizon<F>(
    specs: &[HorizonRingSpec; 3],
    ctx: &RefinementContext,
    landforms: &[LandformDescriptor],
    authoritative_height: &F,
) -> [HorizonRingMesh; 3]
where
    F: Fn(f64, f64) -> f64,
{
    let r1 = build_feature_preserving_ring(&specs[0], ctx, landforms, authoritative_height);
    let r2 = build_feature_preserving_ring(&specs[1], ctx, landforms, authoritative_height);
    let r3 = build_feature_preserving_ring(&specs[2], ctx, landforms, authoritative_height);
    [r1, r2, r3]
}

/// Verification report for interior quadtree 2:1 balance and T-junction elimination.
#[derive(Debug, Clone, PartialEq)]
pub struct TJunctionAudit {
    pub checked_edges: usize,
    pub balance_violations: usize,
    pub missing_midpoint_edges: usize,
    pub max_vertical_delta_m: f64,
    pub ok: bool,
}

/// Verify that a quadtree horizon ring satisfies strict 2:1 neighbor balance and has
/// zero T-junction cracks along every multi-resolution shared edge.
pub fn verify_quadtree_t_junctions(ring: &HorizonRingMesh) -> TJunctionAudit {
    let leaf_set: HashSet<QuadCellKey> = ring.leaves.iter().copied().collect();
    let mut grid_to_pos: HashMap<(i64, i64), [f64; 3]> = HashMap::new();
    for (idx, gc) in ring.grid_coords.iter().enumerate() {
        if let Some(coord) = *gc {
            grid_to_pos.insert(coord, ring.positions[idx]);
        }
    }

    // Index every undirected grid edge emitted by surface triangles.
    let mut emitted_edges: HashSet<((i64, i64), (i64, i64))> = HashSet::new();
    let surf_idx_len = ring.surface_triangle_count * 3;
    for tri in ring.indices[..surf_idx_len].chunks_exact(3) {
        let coords = [
            ring.grid_coords[tri[0] as usize],
            ring.grid_coords[tri[1] as usize],
            ring.grid_coords[tri[2] as usize],
        ];
        for e in 0..3 {
            if let (Some(a), Some(b)) = (coords[e], coords[(e + 1) % 3]) {
                let ordered = if a <= b { (a, b) } else { (b, a) };
                emitted_edges.insert(ordered);
            }
        }
    }

    let mut checked_edges = 0usize;
    let mut balance_violations = 0usize;
    let mut missing_midpoint_edges = 0usize;
    let mut max_vertical_delta_m = 0.0_f64;

    for &k in &leaf_set {
        // 1. Check 2:1 balance against ancestor neighbors >= 2 levels coarser.
        if k.depth >= 2 {
            for (dx, dz) in [(-1_i32, 0_i32), (1, 0), (0, -1), (0, 1)] {
                let nx = k.ix + dx;
                let nz = k.iz + dz;
                let mut ax_i = nx.div_euclid(2);
                let mut az_i = nz.div_euclid(2);
                let mut ad = k.depth - 1;
                while ad > 0 {
                    ax_i = ax_i.div_euclid(2);
                    az_i = az_i.div_euclid(2);
                    ad -= 1;
                    if leaf_set.contains(&QuadCellKey {
                        depth: ad,
                        ix: ax_i,
                        iz: az_i,
                    }) {
                        balance_violations += 1;
                        break;
                    }
                }
            }
        }

        // 2. Check every edge bordering a finer (+1) neighbor for exact midpoint vertex sharing.
        if k.depth >= ring.max_depth {
            continue;
        }
        let span = 1_i64 << (ring.max_depth - k.depth);
        let half = span >> 1;
        let gx0 = i64::from(k.ix) * span;
        let gz0 = i64::from(k.iz) * span;
        let gx1 = gx0 + span;
        let gz1 = gz0 + span;
        let gxm = gx0 + half;
        let gzm = gz0 + half;

        let d1 = k.depth + 1;
        let x2 = k.ix * 2;
        let z2 = k.iz * 2;
        let edge_specs = [
            // (fine neighbor A, fine neighbor B, corner A, midpoint, corner B)
            (
                QuadCellKey { depth: d1, ix: x2, iz: z2 - 1 },
                QuadCellKey { depth: d1, ix: x2 + 1, iz: z2 - 1 },
                (gx0, gz0),
                (gxm, gz0),
                (gx1, gz0),
            ),
            (
                QuadCellKey { depth: d1, ix: x2 + 2, iz: z2 },
                QuadCellKey { depth: d1, ix: x2 + 2, iz: z2 + 1 },
                (gx1, gz0),
                (gx1, gzm),
                (gx1, gz1),
            ),
            (
                QuadCellKey { depth: d1, ix: x2, iz: z2 + 2 },
                QuadCellKey { depth: d1, ix: x2 + 1, iz: z2 + 2 },
                (gx1, gz1),
                (gxm, gz1),
                (gx0, gz1),
            ),
            (
                QuadCellKey { depth: d1, ix: x2 - 1, iz: z2 },
                QuadCellKey { depth: d1, ix: x2 - 1, iz: z2 + 1 },
                (gx0, gz1),
                (gx0, gzm),
                (gx0, gz0),
            ),
        ];

        for (fa, fb, ca, mid, cb) in edge_specs {
            if !(leaf_set.contains(&fa) || leaf_set.contains(&fb)) {
                continue;
            }
            checked_edges += 1;
            let e1 = if ca <= mid { (ca, mid) } else { (mid, ca) };
            let e2 = if mid <= cb { (mid, cb) } else { (cb, mid) };
            let unsplit = if ca <= cb { (ca, cb) } else { (cb, ca) };
            if !emitted_edges.contains(&e1) || !emitted_edges.contains(&e2) || emitted_edges.contains(&unsplit) {
                missing_midpoint_edges += 1;
                if let (Some(pa), Some(pm), Some(pb)) = (
                    grid_to_pos.get(&ca),
                    grid_to_pos.get(&mid),
                    grid_to_pos.get(&cb),
                ) {
                    let delta = (pm[1] - 0.5 * (pa[1] + pb[1])).abs();
                    max_vertical_delta_m = max_vertical_delta_m.max(delta);
                } else {
                    max_vertical_delta_m = max_vertical_delta_m.max(1.0);
                }
            }
        }
    }

    TJunctionAudit {
        checked_edges,
        balance_violations,
        missing_midpoint_edges,
        max_vertical_delta_m,
        ok: balance_violations == 0
            && missing_midpoint_edges == 0
            && max_vertical_delta_m <= MAX_T_JUNCTION_DELTA_M,
    }
}

/// Verification report for cross-ring boundary continuity between Ring `k` and Ring `k + 1`.
#[derive(Debug, Clone, PartialEq)]
pub struct CrossRingSeamAudit {
    pub inner_ring_index: u8,
    pub outer_ring_index: u8,
    pub sampled_boundary_points: usize,
    pub uncovered_gap_count: usize,
    pub max_authoritative_height_delta_m: f64,
    pub inner_skirt_triangles: usize,
    pub outer_skirt_triangles: usize,
    pub ok: bool,
}

fn ring_covers_point(ring: &HorizonRingMesh, wx: f64, wz: f64) -> Option<f64> {
    let hole_r = (ring.inner_m - ring.overlap_m).max(0.0);
    let cheb = (wx - ring.anchor_xz[0])
        .abs()
        .max((wz - ring.anchor_xz[1]).abs());
    if cheb < hole_r || cheb > ring.outer_m + ring.root_step_m {
        return None;
    }
    for &k in &ring.leaves {
        let b = cell_bounds_world(ring.anchor_xz, ring.root_step_m, k);
        if wx >= b[0] - 1e-6 && wx <= b[2] + 1e-6 && wz >= b[1] - 1e-6 && wz <= b[3] + 1e-6 {
            return Some(b[2] - b[0]);
        }
    }
    None
}

/// Verify cross-ring boundary coverage, authoritative height consistency, and stitch skirt
/// backing across adjacent horizon rings (e.g., Ring 1 -> Ring 2, Ring 2 -> Ring 3).
pub fn verify_cross_ring_seam<F>(
    inner: &HorizonRingMesh,
    outer: &HorizonRingMesh,
    authoritative_height: &F,
    angular_samples: usize,
) -> CrossRingSeamAudit
where
    F: Fn(f64, f64) -> f64,
{
    let n = angular_samples.max(16);
    let seam_r = inner.outer_m - inner.min_step_m.max(4.0);
    let mut uncovered_gap_count = 0usize;
    let mut max_authoritative_height_delta_m = 0.0_f64;

    // Verify all surface vertices on outer ring strictly outside its overlap tuck band match
    // the authoritative height field exactly (0.0m deviation).
    for (idx, gc) in outer.grid_coords.iter().enumerate() {
        if gc.is_none() {
            continue;
        }
        let p = outer.positions[idx];
        let cheb = (p[0] - outer.anchor_xz[0])
            .abs()
            .max((p[2] - outer.anchor_xz[1]).abs());
        if cheb >= outer.inner_m {
            let expected_y = authoritative_height(p[0], p[2]);
            let delta = (p[1] - expected_y).abs();
            max_authoritative_height_delta_m = max_authoritative_height_delta_m.max(delta);
        }
    }

    for i in 0..n {
        let ang = (i as f64) * std::f64::consts::TAU / (n as f64);
        // Probe along the square Chebyshev boundary where rings hand off.
        let ca = ang.cos();
        let sa = ang.sin();
        let norm = ca.abs().max(sa.abs()).max(1e-6);
        let wx = inner.anchor_xz[0] + (ca / norm) * seam_r;
        let wz = inner.anchor_xz[1] + (sa / norm) * seam_r;

        let in_ok = ring_covers_point(inner, wx, wz).is_some();
        let out_ok = ring_covers_point(outer, wx, wz).is_some();
        if !(in_ok && out_ok) {
            uncovered_gap_count += 1;
        }
    }

    CrossRingSeamAudit {
        inner_ring_index: inner.ring_index,
        outer_ring_index: outer.ring_index,
        sampled_boundary_points: n,
        uncovered_gap_count,
        max_authoritative_height_delta_m,
        inner_skirt_triangles: inner.skirt_triangle_count,
        outer_skirt_triangles: outer.skirt_triangle_count,
        ok: uncovered_gap_count == 0
            && max_authoritative_height_delta_m <= MAX_T_JUNCTION_DELTA_M
            && inner.skirt_triangle_count > 0
            && outer.skirt_triangle_count > 0,
    }
}
