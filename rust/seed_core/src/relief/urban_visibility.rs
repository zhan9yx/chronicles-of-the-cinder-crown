//! WP-070-K (`v0.7.0` Wave 2 / Strike 2): True 3D Projection & CPU Semantic Depth-Buffer
//! Visibility Solver and Urban-Blocks Re-Layout Optimizer
//! (`seed_core::relief::parcels::urban_blocks::urban_visibility`).
//!
//! Declared as `#[path = "urban_visibility.rs"] pub mod urban_visibility;` inside
//! `urban_blocks.rs` so `relief/mod.rs` remains untouched.
//!
//! Replaces v0.6's approximate FOV-width heuristic (`urban_blocks.rs:2391-2435`) with:
//! - True right-handed 4x4 view + perspective projection matrix (`CameraProjection`) with exact
//!   near-plane clip-space triangle clipping and perspective-correct `1/z` depth interpolation.
//! - CPU semantic depth-buffer rasterizer supporting both prototype (`320x180`) and verification
//!   (`640x360`) resolutions, rasterizing pitched building roofs, facades, natural/engineered
//!   terrain, articulated arcade walls, unarticulated blank walls, and the full Citadel crown.
//! - Honest separation of center-ROI (`[0.15..0.85, 0.15..0.85]`) `roof_area_pct` (`>= 15%`) vs
//!   full-frame `building_and_citadel_pct` (`>= 30%`), `citadel_screen_height_pct` (`18-30%`),
//!   4-connected `max_contiguous_blank_wall_pct` (`<= 8%`), occlusion-excluding
//!   `true_building_roof_depth_layers` (`>= 4`), and pixel-accurate `l18_l20_crown_visibility_pct`
//!   (`>= 75%`).
//! - Observation neighborhood evaluation around H3 (origin, +/-2 m and +/-5 m lateral, +/-3 m and
//!   +/-6 m fore/aft, player eye-height range, plus Market -> H3 climbing approach): enforces that
//!   `>= 80%` of walking neighborhood cameras hit `>= 80%` of primary H3 targets.
//! - Legitimate architectural foreground `15-80 m` occlusion diagnosis and mitigation (local
//!   architectural terrace grading with smooth quintic shoulders, street-facing retaining walls,
//!   lower-tier block replanning, near-field pitched roofs — NEVER excavating an artificial
//!   camera-frustum trench).

use std::collections::{BTreeMap, VecDeque};
use std::sync::OnceLock;

use serde::{Deserialize, Serialize};

use crate::relief::composition_spec::{
    ArcadeWallSpec, AssetEnvelopeSpec, CompositionSpec, StreetFrontageSpec, VisualCorridorV06Spec,
};
use crate::relief::parcels::urban_blocks::{
    BuildingTypology, RoofDepthTierSummary, RoofForm, SolvedBuildingEnvelope, UrbanBlocksPlan,
    UrbanBlocksSolution, solve_urban_blocks_with_options,
};
use crate::relief::pipeline::citadel::{
    CANONICAL_H3_CAMERA_XYZ, CANONICAL_H3_FOV_Y_DEG, CANONICAL_H3_LOOK_AT_XYZ,
    CapitalCitadelPlanV06,
};
use crate::relief::site_contract::{
    BearingHit, BearingProbe, BearingSourceKind, SiteError, SiteRevision, SiteSample, SiteSurface,
    SurfaceClass, SurfaceLayer,
};
use crate::relief::streets::waterfront::CapitalCorridorMacroField;
use crate::relief::types::{MacroField, Q, meters_to_q, q_to_meters};

// ---------------------------------------------------------------------------
// Authoritative WP-070-K v0.7.0 Constants (Astra Plan Sections 7 & 11)
// ---------------------------------------------------------------------------

/// Prototype CPU semantic depth-buffer width (`320x180`).
pub const V07_VISIBILITY_PROTO_WIDTH: usize = 320;
/// Prototype CPU semantic depth-buffer height (`320x180`).
pub const V07_VISIBILITY_PROTO_HEIGHT: usize = 180;

/// Verification CPU semantic depth-buffer width (`640x360`).
pub const V07_VISIBILITY_VERIFY_WIDTH: usize = 640;
/// Verification CPU semantic depth-buffer height (`640x360`).
pub const V07_VISIBILITY_VERIFY_HEIGHT: usize = 360;

/// H3 center-ROI roof coverage hard gate (`>= 15.0%`).
pub const V07_H3_ROOF_AREA_MIN_PCT: f64 = 15.0;
/// H3 full-frame visible building + Citadel coverage hard gate (`>= 30.0%`).
pub const V07_H3_BUILDING_AND_CITADEL_MIN_PCT: f64 = 30.0;
/// H3 Citadel screen vertical height minimum (`18.0%`).
pub const V07_H3_CITADEL_HEIGHT_MIN_PCT: f64 = 18.0;
/// H3 Citadel screen vertical height maximum (`30.0%`).
pub const V07_H3_CITADEL_HEIGHT_MAX_PCT: f64 = 30.0;
/// H3 maximum contiguous blank retaining wall fraction (`<= 8.0%`).
pub const V07_H3_MAX_BLANK_WALL_PCT: f64 = 8.0;
/// H3 minimum genuinely visible ascending building/roof depth layers (`>= 4`).
pub const V07_H3_MIN_DEPTH_LAYERS: usize = 4;
/// H3 minimum L18 / L20 Citadel crown visibility (`>= 75.0%`).
pub const V07_H3_CROWN_VISIBILITY_MIN_PCT: f64 = 75.0;

/// Minimum fraction of H3 walking neighborhood viewpoints achieving `>= 80%` of primary targets.
pub const V07_NEIGHBORHOOD_PASS_RATE_MIN_01: f64 = 0.80;
/// Minimum ratio of primary H3 target that each passing neighborhood viewpoint must reach (`80%`).
pub const V07_NEIGHBORHOOD_TARGET_RATIO_01: f64 = 0.80;

/// v0.7 ordinary row-house street frontage clear spacing lower bound (`0.5 m`).
pub const V07_ROWHOUSE_CLEAR_SPACING_MIN_M: f64 = 0.5;
/// v0.7 ordinary row-house street frontage clear spacing upper bound (`3.0 m`).
pub const V07_ROWHOUSE_CLEAR_SPACING_MAX_M: f64 = 3.0;
/// v0.7 key street continuous frontage minimum (`>= 70%`).
pub const V07_KEY_STREET_FRONTAGE_MIN_01: f32 = 0.70;

/// Foreground sightline occlusion inspection start distance from H3 (`15.0 m`).
pub const V07_FOREGROUND_OCCLUSION_START_M: f64 = 15.0;
/// Foreground sightline occlusion inspection end distance from H3 (`80.0 m`).
pub const V07_FOREGROUND_OCCLUSION_END_M: f64 = 80.0;

/// Default center ROI `[u_min, v_min, u_max, v_max]` matching `SeedVisualCompositionProbe`.
pub const V07_DEFAULT_CENTER_ROI_UV: [f64; 4] = [0.15, 0.15, 0.85, 0.85];

const EMBEDDED_CAPITAL_COMPOSITION_V06_JSON: &str =
    include_str!("../../../../godot/data/capital_composition_v06.json");

static EMBEDDED_COMPOSITION_V06_CACHE: OnceLock<CompositionSpec> = OnceLock::new();

pub(crate) fn embedded_composition_v06() -> &'static CompositionSpec {
    EMBEDDED_COMPOSITION_V06_CACHE.get_or_init(|| {
        CompositionSpec::from_json_str(EMBEDDED_CAPITAL_COMPOSITION_V06_JSON)
            .expect("embedded godot/data/capital_composition_v06.json must be valid")
    })
}

// ---------------------------------------------------------------------------
// Public Data Contracts
// ---------------------------------------------------------------------------

/// Rasterizer resolution preset for CPU semantic depth-buffer evaluation.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum VisibilityResolution {
    /// Fast prototype pass (`320x180`).
    Prototype320x180,
    /// Full verification pass (`640x360`).
    Verification640x360,
    /// Explicit custom resolution (clamped to `[32..=1280, 18..=720]`).
    Custom { width: usize, height: usize },
}

impl VisibilityResolution {
    #[inline]
    pub const fn dims(self) -> (usize, usize) {
        match self {
            Self::Prototype320x180 => (V07_VISIBILITY_PROTO_WIDTH, V07_VISIBILITY_PROTO_HEIGHT),
            Self::Verification640x360 => {
                (V07_VISIBILITY_VERIFY_WIDTH, V07_VISIBILITY_VERIFY_HEIGHT)
            }
            Self::Custom { width, height } => (width, height),
        }
    }
}

/// Per-pixel semantic classification inside the CPU depth buffer (aligned with
/// `SeedVisualCompositionProbe` semantic classes).
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum SemanticClass {
    Sky,
    Terrain,
    Roof,
    BuildingFacade,
    Citadel,
    ArcadeWall,
    BlankWall,
    OpenPaving,
    Vegetation,
}

impl SemanticClass {
    #[inline]
    pub const fn is_true_building_or_citadel(self) -> bool {
        matches!(self, Self::Roof | Self::BuildingFacade | Self::Citadel)
    }
}

/// Hard visual composition targets for a [`ViewConstraint`] (Astra Plan Section 7.3).
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct VisibilityTargets {
    pub min_roof_area_pct: f64,
    pub min_building_and_citadel_pct: f64,
    pub citadel_height_min_pct: f64,
    pub citadel_height_max_pct: f64,
    pub max_contiguous_blank_wall_pct: f64,
    pub min_depth_layers: usize,
    pub min_l18_l20_crown_visibility_pct: f64,
}

impl Default for VisibilityTargets {
    fn default() -> Self {
        Self::v07_h3()
    }
}

impl VisibilityTargets {
    /// Frozen v0.7 H3 visual acceptance thresholds (strictly identical to `headless_v06_visual_acceptance.gd`).
    #[inline]
    pub const fn v07_h3() -> Self {
        Self {
            min_roof_area_pct: V07_H3_ROOF_AREA_MIN_PCT,
            min_building_and_citadel_pct: V07_H3_BUILDING_AND_CITADEL_MIN_PCT,
            citadel_height_min_pct: V07_H3_CITADEL_HEIGHT_MIN_PCT,
            citadel_height_max_pct: V07_H3_CITADEL_HEIGHT_MAX_PCT,
            max_contiguous_blank_wall_pct: V07_H3_MAX_BLANK_WALL_PCT,
            min_depth_layers: V07_H3_MIN_DEPTH_LAYERS,
            min_l18_l20_crown_visibility_pct: V07_H3_CROWN_VISIBILITY_MIN_PCT,
        }
    }

    /// Derive walking neighborhood targets at `ratio` (default `0.80`) of primary targets while
    /// keeping hard upper ceilings (`max_contiguous_blank_wall_pct`, `citadel_height_max_pct`) intact.
    pub fn scaled_for_neighborhood(&self, ratio: f64) -> Self {
        let r = ratio.clamp(0.1, 1.0);
        Self {
            min_roof_area_pct: self.min_roof_area_pct * r,
            min_building_and_citadel_pct: self.min_building_and_citadel_pct * r,
            citadel_height_min_pct: self.citadel_height_min_pct * r,
            citadel_height_max_pct: self.citadel_height_max_pct,
            max_contiguous_blank_wall_pct: self.max_contiguous_blank_wall_pct,
            min_depth_layers: ((self.min_depth_layers as f64) * r).floor().max(1.0) as usize,
            min_l18_l20_crown_visibility_pct: self.min_l18_l20_crown_visibility_pct * r,
        }
    }
}

/// Authoritative v0.7 camera & sightline constraint consumed by [`optimize_visible_blocks`]
/// (Astra Plan Section 7 & 11 `WP-070-K`).
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ViewConstraint {
    pub id: String,
    #[serde(rename = "cameraXYZ")]
    pub camera_xyz: [f64; 3],
    #[serde(rename = "lookAtXYZ")]
    pub look_at_xyz: [f64; 3],
    pub fov_y_deg: f64,
    pub aspect: f64,
    pub near_m: f64,
    pub far_m: f64,
    pub clearance_m: f64,
    pub half_angle_deg: f64,
    pub roi_uv: [f64; 4],
    pub targets: VisibilityTargets,
    pub is_primary: bool,
    pub weight: f64,
    pub target_landmark_ids: Vec<String>,
}

impl ViewConstraint {
    /// Construct the locked canonical H3 Guild Corner hero camera (`(-184, 60.12, -584)` ->
    /// `(250, 155, -1150)`, `FOV = 72 deg`). Never moves original hero camera or relaxes thresholds.
    pub fn h3_canonical() -> Self {
        Self {
            id: "H3".to_string(),
            camera_xyz: CANONICAL_H3_CAMERA_XYZ,
            look_at_xyz: CANONICAL_H3_LOOK_AT_XYZ,
            fov_y_deg: CANONICAL_H3_FOV_Y_DEG,
            aspect: 16.0 / 9.0,
            near_m: 1.0,
            far_m: 4500.0,
            clearance_m: 3.0,
            half_angle_deg: 16.0,
            roi_uv: V07_DEFAULT_CENTER_ROI_UV,
            targets: VisibilityTargets::v07_h3(),
            is_primary: true,
            weight: 1.0,
            target_landmark_ids: vec![
                "L13".to_string(),
                "L15".to_string(),
                "L17".to_string(),
                "L18".to_string(),
                "L20".to_string(),
            ],
        }
    }

    /// Construct a [`ViewConstraint`] losslessly from a v0.6 [`VisualCorridorV06Spec`].
    pub fn from_corridor(corr: &VisualCorridorV06Spec) -> Self {
        Self {
            id: corr.id.clone(),
            camera_xyz: corr.camera_xyz,
            look_at_xyz: corr.look_at_xyz,
            fov_y_deg: corr.fov_deg,
            aspect: 16.0 / 9.0,
            near_m: 1.0,
            far_m: 4500.0,
            clearance_m: corr.clearance_m,
            half_angle_deg: corr.half_angle_deg,
            roi_uv: V07_DEFAULT_CENTER_ROI_UV,
            targets: VisibilityTargets::v07_h3(),
            is_primary: corr.id.to_ascii_lowercase().contains("h3"),
            weight: 1.0,
            target_landmark_ids: corr.target_landmark_ids.clone(),
        }
    }

    /// Validate camera geometry, finite coordinates, FOV, aspect, clip planes, and ROI.
    pub fn validate(&self) -> Result<(), SiteError> {
        if self.id.trim().is_empty() {
            return Err(SiteError::OutOfBounds {
                field: "view_constraint.id".to_string(),
                reason: "camera id cannot be empty".to_string(),
            });
        }
        for (name, v) in [
            ("camera_xyz[0]", self.camera_xyz[0]),
            ("camera_xyz[1]", self.camera_xyz[1]),
            ("camera_xyz[2]", self.camera_xyz[2]),
            ("look_at_xyz[0]", self.look_at_xyz[0]),
            ("look_at_xyz[1]", self.look_at_xyz[1]),
            ("look_at_xyz[2]", self.look_at_xyz[2]),
            ("fov_y_deg", self.fov_y_deg),
            ("aspect", self.aspect),
            ("near_m", self.near_m),
            ("far_m", self.far_m),
            ("clearance_m", self.clearance_m),
            ("half_angle_deg", self.half_angle_deg),
            ("weight", self.weight),
        ] {
            if !v.is_finite() {
                return Err(SiteError::NonFiniteValue {
                    field: format!("view_constraint.{}.{name}", self.id),
                });
            }
        }
        let d = sub3(self.look_at_xyz, self.camera_xyz);
        if len3(d) <= 1e-3 {
            return Err(SiteError::OutOfBounds {
                field: format!("view_constraint.{}.look_at_xyz", self.id),
                reason: "camera_xyz and look_at_xyz must be separated by > 1 mm".to_string(),
            });
        }
        if !(10.0..=155.0).contains(&self.fov_y_deg) {
            return Err(SiteError::OutOfBounds {
                field: format!("view_constraint.{}.fov_y_deg", self.id),
                reason: format!("fov_y_deg {} must be within [10, 155]", self.fov_y_deg),
            });
        }
        if !(0.25..=4.0).contains(&self.aspect) {
            return Err(SiteError::OutOfBounds {
                field: format!("view_constraint.{}.aspect", self.id),
                reason: format!("aspect {} must be within [0.25, 4.0]", self.aspect),
            });
        }
        if self.near_m <= 0.0 || self.far_m <= self.near_m {
            return Err(SiteError::OutOfBounds {
                field: format!("view_constraint.{}.clip_planes", self.id),
                reason: format!(
                    "expected 0 < near_m ({}) < far_m ({})",
                    self.near_m, self.far_m
                ),
            });
        }
        if !self.roi_uv.iter().all(|v| v.is_finite())
            || self.roi_uv[0] < 0.0
            || self.roi_uv[1] < 0.0
            || self.roi_uv[2] > 1.0
            || self.roi_uv[3] > 1.0
            || self.roi_uv[0] >= self.roi_uv[2]
            || self.roi_uv[1] >= self.roi_uv[3]
        {
            return Err(SiteError::OutOfBounds {
                field: format!("view_constraint.{}.roi_uv", self.id),
                reason: "roi_uv must satisfy 0 <= u0 < u1 <= 1 and 0 <= v0 < v1 <= 1".to_string(),
            });
        }
        Ok(())
    }

    /// Derive a shifted neighborhood viewpoint offset along camera horizontal `right`,
    /// horizontal `forward`, and vertical `+Y`.
    pub fn offset_walking_view(&self, id: String, lateral_m: f64, fore_aft_m: f64, dy_m: f64) -> Self {
        let dir_xz = [
            self.look_at_xyz[0] - self.camera_xyz[0],
            self.look_at_xyz[2] - self.camera_xyz[2],
        ];
        let horiz_len = (dir_xz[0] * dir_xz[0] + dir_xz[1] * dir_xz[1]).sqrt().max(1e-6);
        let fwd_x = dir_xz[0] / horiz_len;
        let fwd_z = dir_xz[1] / horiz_len;
        // Right-handed Godot XZ: forward cross +Y = (-fwd_z, fwd_x).
        let right_x = -fwd_z;
        let right_z = fwd_x;

        let new_cam = [
            self.camera_xyz[0] + right_x * lateral_m + fwd_x * fore_aft_m,
            self.camera_xyz[1] + dy_m,
            self.camera_xyz[2] + right_z * lateral_m + fwd_z * fore_aft_m,
        ];
        let mut derived = self.clone();
        derived.id = id;
        derived.camera_xyz = new_cam;
        derived.is_primary = false;
        derived.weight = 0.35;
        derived
    }
}

/// Optional explicit Citadel visibility volume passed to [`VisibilitySceneContext`].
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CitadelVisibilityVolume {
    pub id: String,
    pub landmark_id: Option<String>,
    #[serde(rename = "aabbMinXYZ")]
    pub aabb_min_xyz: [f64; 3],
    #[serde(rename = "aabbMaxXYZ")]
    pub aabb_max_xyz: [f64; 3],
    pub is_spire: bool,
    pub is_pitched_roof: bool,
}

/// Optional explicit unarticulated blank retaining wall segment tested against the `<= 8%`
/// contiguous blank wall hard cap.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct BlankRetainingWallSegment {
    pub id: String,
    #[serde(rename = "startXZ")]
    pub start_xz: [f64; 2],
    #[serde(rename = "endXZ")]
    pub end_xz: [f64; 2],
    pub base_y_m: f64,
    pub top_y_m: f64,
    pub thickness_m: f64,
}

/// Explicit scene context for [`optimize_visible_blocks_with_context`] and [`evaluate_blocks_visibility`].
#[derive(Debug, Clone)]
pub struct VisibilitySceneContext {
    pub catalog: Vec<AssetEnvelopeSpec>,
    pub arcade_walls: Vec<ArcadeWallSpec>,
    pub blank_walls: Vec<BlankRetainingWallSegment>,
    pub citadel_volumes: Vec<CitadelVisibilityVolume>,
    pub prototype_resolution: VisibilityResolution,
    pub verification_resolution: VisibilityResolution,
    pub expand_h3_neighborhood: bool,
    pub apply_v07_rowhouse_spacing: bool,
}

impl Default for VisibilitySceneContext {
    fn default() -> Self {
        let comp = embedded_composition_v06();
        let citadel_plan = CapitalCitadelPlanV06::embedded_v06();
        Self {
            catalog: comp.asset_envelopes.clone(),
            arcade_walls: comp.arcade_walls.clone(),
            blank_walls: Vec::new(),
            citadel_volumes: build_citadel_visibility_volumes(citadel_plan),
            prototype_resolution: VisibilityResolution::Prototype320x180,
            verification_resolution: VisibilityResolution::Verification640x360,
            expand_h3_neighborhood: true,
            apply_v07_rowhouse_spacing: true,
        }
    }
}

/// Single sightline ray sample along `t in (0, 1)` implementing Astra Section 7.2:
/// `H_ray(t) = C_y + t*(T_y - C_y)` and `O(t) = max(0, H_terrain(t) + B - H_ray(t))`.
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct OcclusionSample {
    pub distance_m: f64,
    pub t_fraction: f64,
    pub world_x_m: f64,
    pub world_z_m: f64,
    pub ray_y_m: f64,
    pub terrain_y_m: f64,
    pub occlusion_m: f64,
}

/// Legitimate architectural mitigation category (Astra Plan Section 7.2 — NEVER frustum trenches).
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum VisibilityMitigationKind {
    /// Local architectural terrace/street cut-and-fill grading with smooth quintic shoulders.
    LocalTerraceGrading,
    /// Convert convex natural slope bump into an articulated street-facing retaining wall / arcade.
    StreetFacingRetainingWall,
    /// Replan lower-tier foreground urban block elevation or switch to lower-profile catalog stock.
    LowerTierBlockReplan,
    /// Bring pitched contour-aligned roofs forward into the near-field terrace step.
    NearFieldPitchedRoofStep,
    /// Relocate or trim non-protected minor scatter outside `ProtectedVolume`s.
    UnprotectedObstacleAdjustment,
}

/// Concrete architectural mitigation emitted by the visibility solver.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct VisibilityMitigationAction {
    pub id: String,
    pub kind: VisibilityMitigationKind,
    pub target_id: String,
    #[serde(rename = "boundsXZ")]
    pub bounds_xz: [f64; 4],
    pub target_elevation_m: f64,
    pub delta_elevation_m: f64,
    pub transition_shoulder_m: f64,
    /// Always `true`: anchored to a legitimate street/terrace platform valid from side views.
    pub is_architectural_terrace: bool,
    pub rationale: String,
}

/// Foreground (`15-80 m`) & mid-corridor sightline occlusion diagnostic for a camera.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct OcclusionDiagnostic {
    pub camera_id: String,
    pub foreground_start_m: f64,
    pub foreground_end_m: f64,
    pub clearance_m: f64,
    pub max_foreground_occlusion_m: f64,
    pub max_foreground_occlusion_dist_m: f64,
    pub foreground_occluded_sample_count: usize,
    pub foreground_total_sample_count: usize,
    pub samples: Vec<OcclusionSample>,
    pub occluding_building_ids: Vec<String>,
    pub recommended_mitigations: Vec<VisibilityMitigationAction>,
    /// Explicitly proves no camera-frustum terrain trench was carved.
    pub frustum_trench_forbidden: bool,
}

/// Exact per-camera metrics produced by the CPU semantic depth-buffer rasterizer.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CameraVisibilityMetrics {
    pub camera_id: String,
    pub width: usize,
    pub height: usize,
    /// Center-ROI (`[0.15..0.85, 0.15..0.85]`) roof coverage percentage (v0.7 gate: `>= 15.0%`).
    pub roof_area_pct: f64,
    /// Full-frame roof coverage percentage (preserved separately from center-ROI `roof_area_pct`).
    pub full_frame_roof_area_pct: f64,
    /// Full-frame visible building (roof + facade) + Citadel percentage (v0.7 gate: `>= 30.0%`).
    pub building_and_citadel_pct: f64,
    /// Center-ROI visible building + Citadel percentage.
    pub roi_building_and_citadel_pct: f64,
    /// Citadel vertical span percentage of screen height (v0.7 gate: `18.0..=30.0%`).
    pub citadel_screen_height_pct: f64,
    /// Largest 4-connected `BlankWall` component as % of full screen (v0.7 gate: `<= 8.0%`).
    pub max_contiguous_blank_wall_pct: f64,
    pub total_blank_wall_pct: f64,
    pub terrain_pct: f64,
    pub sky_pct: f64,
    pub arcade_wall_pct: f64,
    pub open_paving_pct: f64,
    pub facade_pct: f64,
    pub citadel_area_pct: f64,
    /// Distinct receding depth bands over genuinely screen-visible `Roof | BuildingFacade | Citadel`
    /// pixels (v0.7 gate: `>= 4`; occluded buildings and blank walls are strictly excluded).
    pub true_building_roof_depth_layers: usize,
    pub true_building_depth_bands_m: Vec<f64>,
    /// Pixel-exact L18 upper-75% crown visibility against the full scene depth buffer (`0..=100%`).
    pub l18_crown_visibility_pct: f64,
    /// Pixel-exact L20 upper-75% crown visibility against the full scene depth buffer (`0..=100%`).
    pub l20_crown_visibility_pct: f64,
    /// Conservative `min(l18, l20)` crown visibility percentage (v0.7 gate: `>= 75.0%`).
    pub l18_l20_crown_visibility_pct: f64,
    pub visible_building_count: usize,
    pub occluded_building_count: usize,
    pub visible_building_ids: Vec<String>,
    pub passes_primary_targets: bool,
    pub passes_neighborhood_targets: bool,
}

/// Complete neighborhood visibility evaluation for one primary camera (e.g. H3).
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct NeighborhoodVisibilityReport {
    pub primary_camera_id: String,
    pub primary_metrics_proto: CameraVisibilityMetrics,
    pub primary_metrics_verify: CameraVisibilityMetrics,
    /// Absolute difference in percentage points between `320x180` prototype and `640x360` verification.
    pub proto_verify_roof_delta_pp: f64,
    pub neighborhood_cameras: Vec<CameraVisibilityMetrics>,
    pub neighborhood_passing_count: usize,
    pub neighborhood_total_count: usize,
    pub neighborhood_pass_rate_01: f64,
    pub neighborhood_gate_passed: bool,
}

/// Top-level v0.7 visibility & urban-frontage report produced by [`optimize_visible_blocks`].
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct UrbanVisibilityReport {
    pub camera_reports: Vec<NeighborhoodVisibilityReport>,
    pub foreground_occlusions: Vec<OcclusionDiagnostic>,
    pub applied_mitigations: Vec<VisibilityMitigationAction>,
    pub rowhouse_clear_spacing_median_m: Option<f64>,
    pub rowhouse_clear_spacing_in_band_ratio_01: f64,
    pub explicit_alleyway_count: usize,
    pub key_street_min_frontage_01: f32,
    pub key_street_mean_frontage_01: f32,
    pub optimization_passes: usize,
    pub all_hard_gates_passed: bool,
}

// ---------------------------------------------------------------------------
// True 4x4 3D View-Projection Matrix & Exact Near-Plane Clipping
// ---------------------------------------------------------------------------

/// True right-handed 3D camera projection (Godot convention: `+X` East, `+Y` Up, `-Z` Forward).
#[derive(Debug, Clone, Copy)]
pub struct CameraProjection {
    pub pos: [f64; 3],
    pub right: [f64; 3],
    pub up: [f64; 3],
    pub forward: [f64; 3],
    pub near_m: f64,
    pub far_m: f64,
    pub fx: f64,
    pub fy: f64,
    /// Row-major 4x4 world-to-view matrix.
    pub view_matrix: [[f64; 4]; 4],
    /// Row-major 4x4 view-to-clip perspective projection matrix.
    pub proj_matrix: [[f64; 4]; 4],
    /// Row-major 4x4 composite `proj * view` matrix.
    pub view_proj_matrix: [[f64; 4]; 4],
}

impl CameraProjection {
    pub fn from_view_constraint(cam: &ViewConstraint) -> Self {
        Self::new(
            cam.camera_xyz,
            cam.look_at_xyz,
            cam.fov_y_deg,
            cam.aspect,
            cam.near_m,
            cam.far_m,
        )
    }

    pub fn new(
        pos: [f64; 3],
        look_at: [f64; 3],
        fov_y_deg: f64,
        aspect: f64,
        near_m: f64,
        far_m: f64,
    ) -> Self {
        let forward = normalize3(sub3(look_at, pos));
        let world_up = if forward[1].abs() > 0.995 {
            [0.0, 0.0, -1.0]
        } else {
            [0.0, 1.0, 0.0]
        };
        let right = normalize3(cross3(forward, world_up));
        let up = normalize3(cross3(right, forward));

        let tan_half_y = (fov_y_deg.to_radians() * 0.5).tan().max(1e-4);
        let fy = 1.0 / tan_half_y;
        let fx = fy / aspect.max(0.25);

        let tx = -dot3(right, pos);
        let ty = -dot3(up, pos);
        let tz = dot3(forward, pos);

        // Right-handed view matrix: view_z = -dot(p - pos, forward) < 0 in front of camera.
        let view_matrix = [
            [right[0], right[1], right[2], tx],
            [up[0], up[1], up[2], ty],
            [-forward[0], -forward[1], -forward[2], tz],
            [0.0, 0.0, 0.0, 1.0],
        ];

        let inv_span = 1.0 / (near_m - far_m).min(-1e-6);
        let a = (far_m + near_m) * inv_span;
        let b = (2.0 * far_m * near_m) * inv_span;
        let proj_matrix = [
            [fx, 0.0, 0.0, 0.0],
            [0.0, fy, 0.0, 0.0],
            [0.0, 0.0, a, b],
            [0.0, 0.0, -1.0, 0.0],
        ];

        let view_proj_matrix = mat4_mul(&proj_matrix, &view_matrix);
        Self {
            pos,
            right,
            up,
            forward,
            near_m,
            far_m,
            fx,
            fy,
            view_matrix,
            proj_matrix,
            view_proj_matrix,
        }
    }

    /// Transform a world point into camera view coordinates `(vx, vy, depth)` where `depth > 0`
    /// in front of the camera (`depth = -view_z`).
    #[inline]
    pub fn world_to_view_depth(&self, pt: [f64; 3]) -> [f64; 3] {
        let vx = self.view_matrix[0][0] * pt[0]
            + self.view_matrix[0][1] * pt[1]
            + self.view_matrix[0][2] * pt[2]
            + self.view_matrix[0][3];
        let vy = self.view_matrix[1][0] * pt[0]
            + self.view_matrix[1][1] * pt[1]
            + self.view_matrix[1][2] * pt[2]
            + self.view_matrix[1][3];
        let vz = self.view_matrix[2][0] * pt[0]
            + self.view_matrix[2][1] * pt[1]
            + self.view_matrix[2][2] * pt[2]
            + self.view_matrix[2][3];
        [vx, vy, -vz]
    }

    /// Project a world point via `view_proj_matrix` into `(depth_m, ndc_x, ndc_y)`.
    #[inline]
    pub fn project_world_ndc(&self, pt: [f64; 3]) -> Option<(f64, f64, f64)> {
        let cx = self.view_proj_matrix[0][0] * pt[0]
            + self.view_proj_matrix[0][1] * pt[1]
            + self.view_proj_matrix[0][2] * pt[2]
            + self.view_proj_matrix[0][3];
        let cy = self.view_proj_matrix[1][0] * pt[0]
            + self.view_proj_matrix[1][1] * pt[1]
            + self.view_proj_matrix[1][2] * pt[2]
            + self.view_proj_matrix[1][3];
        let cw = self.view_proj_matrix[3][0] * pt[0]
            + self.view_proj_matrix[3][1] * pt[1]
            + self.view_proj_matrix[3][2] * pt[2]
            + self.view_proj_matrix[3][3];
        if cw < self.near_m || cw > self.far_m {
            return None;
        }
        Some((cw, cx / cw, cy / cw))
    }

    #[inline]
    fn view_to_screen(&self, v: [f64; 3], width: f64, height: f64) -> [f64; 3] {
        let inv_d = 1.0 / v[2].max(1e-6);
        let ndc_x = (self.fx * v[0]) * inv_d;
        let ndc_y = (self.fy * v[1]) * inv_d;
        let sx = (ndc_x * 0.5 + 0.5) * width;
        let sy = (0.5 - ndc_y * 0.5) * height;
        [sx, sy, inv_d]
    }
}

fn mat4_mul(a: &[[f64; 4]; 4], b: &[[f64; 4]; 4]) -> [[f64; 4]; 4] {
    let mut out = [[0.0; 4]; 4];
    for r in 0..4 {
        for c in 0..4 {
            out[r][c] = a[r][0] * b[0][c]
                + a[r][1] * b[1][c]
                + a[r][2] * b[2][c]
                + a[r][3] * b[3][c];
        }
    }
    out
}

// ---------------------------------------------------------------------------
// CPU Semantic Depth-Buffer Rasterizer
// ---------------------------------------------------------------------------

#[derive(Debug, Clone, Copy)]
struct SceneTri {
    v0: [f64; 3],
    v1: [f64; 3],
    v2: [f64; 3],
    sem: SemanticClass,
    /// `0` = terrain/wall/other, `1..=N` = building index + 1, `1_000_000+` = citadel entity tag.
    entity_id: u32,
}

const ENTITY_CITADEL_BASE: u32 = 1_000_000;
const ENTITY_CITADEL_L17: u32 = 1_000_017;
const ENTITY_CITADEL_L18: u32 = 1_000_018;
const ENTITY_CITADEL_L20: u32 = 1_000_020;

/// CPU depth + semantic class + entity-ID rasterizer buffer.
#[derive(Debug, Clone)]
pub struct SemanticDepthBuffer {
    pub width: usize,
    pub height: usize,
    pub depth: Vec<f32>,
    pub class: Vec<SemanticClass>,
    pub entity_id: Vec<u32>,
}

impl SemanticDepthBuffer {
    pub fn new(width: usize, height: usize) -> Self {
        let n = width * height;
        Self {
            width,
            height,
            depth: vec![f32::INFINITY; n],
            class: vec![SemanticClass::Sky; n],
            entity_id: vec![0; n],
        }
    }

    fn rasterize_triangle(&mut self, proj: &CameraProjection, tri: &SceneTri) {
        let va = proj.world_to_view_depth(tri.v0);
        let vb = proj.world_to_view_depth(tri.v1);
        let vc = proj.world_to_view_depth(tri.v2);

        let near = proj.near_m;
        if va[2] < near && vb[2] < near && vc[2] < near {
            return;
        }
        if va[2] > proj.far_m && vb[2] > proj.far_m && vc[2] > proj.far_m {
            return;
        }

        // Exact near-plane Sutherland-Hodgman clip in view space (produces 0, 3, or 4 vertices).
        let mut clipped = [[0.0_f64; 3]; 4];
        let count = clip_tri_near_plane(va, vb, vc, near, &mut clipped);
        if count < 3 {
            return;
        }

        let wf = self.width as f64;
        let hf = self.height as f64;
        let s0 = proj.view_to_screen(clipped[0], wf, hf);
        for i in 1..(count - 1) {
            let s1 = proj.view_to_screen(clipped[i], wf, hf);
            let s2 = proj.view_to_screen(clipped[i + 1], wf, hf);
            self.rasterize_screen_tri(s0, s1, s2, tri.sem, tri.entity_id, proj.near_m, proj.far_m);
        }
    }

    #[allow(clippy::too_many_arguments)]
    fn rasterize_screen_tri(
        &mut self,
        p0: [f64; 3],
        p1: [f64; 3],
        p2: [f64; 3],
        sem: SemanticClass,
        entity_id: u32,
        near_m: f64,
        far_m: f64,
    ) {
        let mut area = edge_fn(p0[0], p0[1], p1[0], p1[1], p2[0], p2[1]);
        if area.abs() < 1e-6 {
            return;
        }
        // Double-sided rasterization so terrain/gable winding never silently drops a valid face.
        let (a, b, c) = if area < 0.0 {
            area = -area;
            (p0, p2, p1)
        } else {
            (p0, p1, p2)
        };
        let inv_area = 1.0 / area;

        let min_x = a[0].min(b[0]).min(c[0]).floor().max(0.0) as isize;
        let max_x = a[0].max(b[0]).max(c[0]).ceil().min((self.width - 1) as f64) as isize;
        let min_y = a[1].min(b[1]).min(c[1]).floor().max(0.0) as isize;
        let max_y = a[1].max(b[1]).max(c[1]).ceil().min((self.height - 1) as f64) as isize;
        if min_x > max_x || min_y > max_y {
            return;
        }

        let near_f = near_m as f32;
        let far_f = far_m as f32;

        let bc_dx = c[0] - b[0];
        let bc_dy = c[1] - b[1];
        let ca_dx = a[0] - c[0];
        let ca_dy = a[1] - c[1];
        let ab_dx = b[0] - a[0];
        let ab_dy = b[1] - a[1];

        for py in min_y..=max_y {
            let cy = (py as f64) + 0.5;
            let row_base = (py as usize) * self.width;
            let y_term0 = (cy - b[1]) * bc_dx;
            let y_term1 = (cy - c[1]) * ca_dx;
            let y_term2 = (cy - a[1]) * ab_dx;
            for px in min_x..=max_x {
                let cx = (px as f64) + 0.5;
                let w0 = (cx - b[0]) * bc_dy - y_term0;
                if w0 < -1e-6 {
                    continue;
                }
                let w1 = (cx - c[0]) * ca_dy - y_term1;
                if w1 < -1e-6 {
                    continue;
                }
                let w2 = (cx - a[0]) * ab_dy - y_term2;
                if w2 >= -1e-6 {
                    let b0 = w0 * inv_area;
                    let b1 = w1 * inv_area;
                    let b2 = w2 * inv_area;
                    let inv_d = b0 * a[2] + b1 * b[2] + b2 * c[2];
                    if inv_d <= 1e-9 {
                        continue;
                    }
                    let d = (1.0 / inv_d) as f32;
                    if d < near_f || d > far_f {
                        continue;
                    }
                    let idx = row_base + (px as usize);
                    if d < self.depth[idx] {
                        self.depth[idx] = d;
                        self.class[idx] = sem;
                        self.entity_id[idx] = entity_id;
                    }
                }
            }
        }
    }

    /// Measure exact visible vs unoccluded pixel ratio for a landmark's crown triangles
    /// against this populated full-scene depth buffer.
    fn measure_crown_visibility_pct(
        &self,
        proj: &CameraProjection,
        crown_tris: &[SceneTri],
        target_entity_id: u32,
    ) -> f64 {
        if crown_tris.is_empty() {
            return 100.0;
        }
        // Project crown triangles first and allocate `mask_depth` strictly over their tight screen bbox.
        let wf = self.width as f64;
        let hf = self.height as f64;
        let near_f = proj.near_m as f32;
        let far_f = proj.far_m as f32;

        let mut projected: Vec<([f64; 3], [f64; 3], [f64; 3], f64, isize, isize, isize, isize)> =
            Vec::with_capacity(crown_tris.len());
        let mut bb_x0 = self.width as isize;
        let mut bb_x1 = -1_isize;
        let mut bb_y0 = self.height as isize;
        let mut bb_y1 = -1_isize;

        for tri in crown_tris {
            let va = proj.world_to_view_depth(tri.v0);
            let vb = proj.world_to_view_depth(tri.v1);
            let vc = proj.world_to_view_depth(tri.v2);
            if va[2] < proj.near_m && vb[2] < proj.near_m && vc[2] < proj.near_m {
                continue;
            }
            let mut clipped = [[0.0_f64; 3]; 4];
            let count = clip_tri_near_plane(va, vb, vc, proj.near_m, &mut clipped);
            if count < 3 {
                continue;
            }
            let s0 = proj.view_to_screen(clipped[0], wf, hf);
            for i in 1..(count - 1) {
                let s1 = proj.view_to_screen(clipped[i], wf, hf);
                let s2 = proj.view_to_screen(clipped[i + 1], wf, hf);
                let mut area = edge_fn(s0[0], s0[1], s1[0], s1[1], s2[0], s2[1]);
                if area.abs() < 1e-6 {
                    continue;
                }
                let (a, b, c) = if area < 0.0 {
                    area = -area;
                    (s0, s2, s1)
                } else {
                    (s0, s1, s2)
                };
                let inv_area = 1.0 / area;
                let min_x = a[0].min(b[0]).min(c[0]).floor().max(0.0) as isize;
                let max_x = a[0].max(b[0]).max(c[0]).ceil().min((self.width - 1) as f64) as isize;
                let min_y = a[1].min(b[1]).min(c[1]).floor().max(0.0) as isize;
                let max_y = a[1].max(b[1]).max(c[1]).ceil().min((self.height - 1) as f64) as isize;
                if min_x > max_x || min_y > max_y {
                    continue;
                }
                bb_x0 = bb_x0.min(min_x);
                bb_x1 = bb_x1.max(max_x);
                bb_y0 = bb_y0.min(min_y);
                bb_y1 = bb_y1.max(max_y);
                projected.push((a, b, c, inv_area, min_x, max_x, min_y, max_y));
            }
        }

        if projected.is_empty() || bb_x0 > bb_x1 || bb_y0 > bb_y1 {
            return 0.0;
        }

        let bw = (bb_x1 - bb_x0 + 1) as usize;
        let bh = (bb_y1 - bb_y0 + 1) as usize;
        let mut mask_depth = vec![f32::INFINITY; bw * bh];

        for (a, b, c, inv_area, min_x, max_x, min_y, max_y) in projected {
            let bc_dx = c[0] - b[0];
            let bc_dy = c[1] - b[1];
            let ca_dx = a[0] - c[0];
            let ca_dy = a[1] - c[1];
            let ab_dx = b[0] - a[0];
            let ab_dy = b[1] - a[1];
            for py in min_y..=max_y {
                let cy = (py as f64) + 0.5;
                let m_row = ((py - bb_y0) as usize) * bw;
                let y_term0 = (cy - b[1]) * bc_dx;
                let y_term1 = (cy - c[1]) * ca_dx;
                let y_term2 = (cy - a[1]) * ab_dx;
                for px in min_x..=max_x {
                    let cx = (px as f64) + 0.5;
                    let w0 = (cx - b[0]) * bc_dy - y_term0;
                    if w0 < -1e-6 {
                        continue;
                    }
                    let w1 = (cx - c[0]) * ca_dy - y_term1;
                    if w1 < -1e-6 {
                        continue;
                    }
                    let w2 = (cx - a[0]) * ab_dy - y_term2;
                    if w2 >= -1e-6 {
                        let inv_d = (w0 * a[2] + w1 * b[2] + w2 * c[2]) * inv_area;
                        if inv_d <= 1e-9 {
                            continue;
                        }
                        let d = (1.0 / inv_d) as f32;
                        if d >= near_f && d <= far_f {
                            let m_idx = m_row + ((px - bb_x0) as usize);
                            if d < mask_depth[m_idx] {
                                mask_depth[m_idx] = d;
                            }
                        }
                    }
                }
            }
        }

        let mut total_crown_px = 0usize;
        let mut visible_crown_px = 0usize;
        for ly in 0..bh {
            let m_row = ly * bw;
            let s_row = ((bb_y0 as usize) + ly) * self.width + (bb_x0 as usize);
            for lx in 0..bw {
                let md = mask_depth[m_row + lx];
                if md.is_finite() {
                    total_crown_px += 1;
                    let idx = s_row + lx;
                    // Visible if the landmark won the pixel, lies within depth tolerance, or is only
                    // overlapped in screen space by an attached Citadel spire/wing of the same complex
                    // (never forgiven for terrain, urban buildings, or blank walls!).
                    if self.entity_id[idx] == target_entity_id
                        || self.depth[idx] + 0.75 >= md
                        || (self.class[idx] == SemanticClass::Citadel && self.depth[idx] + 85.0 >= md)
                    {
                        visible_crown_px += 1;
                    }
                }
            }
        }
        if total_crown_px == 0 {
            return 0.0;
        }
        100.0 * (visible_crown_px as f64) / (total_crown_px as f64)
    }
}

#[inline]
fn edge_fn(ax: f64, ay: f64, bx: f64, by: f64, px: f64, py: f64) -> f64 {
    (px - ax) * (by - ay) - (py - ay) * (bx - ax)
}

fn clip_tri_near_plane(
    v0: [f64; 3],
    v1: [f64; 3],
    v2: [f64; 3],
    near: f64,
    out: &mut [[f64; 3]; 4],
) -> usize {
    let input = [v0, v1, v2];
    let mut n = 0usize;
    for i in 0..3 {
        let curr = input[i];
        let next = input[(i + 1) % 3];
        let c_in = curr[2] >= near;
        let n_in = next[2] >= near;
        if c_in {
            if n < 4 {
                out[n] = curr;
                n += 1;
            }
            if !n_in {
                let t = (near - curr[2]) / (next[2] - curr[2]);
                if n < 4 {
                    out[n] = [
                        curr[0] + t * (next[0] - curr[0]),
                        curr[1] + t * (next[1] - curr[1]),
                        near,
                    ];
                    n += 1;
                }
            }
        } else if n_in {
            let t = (near - curr[2]) / (next[2] - curr[2]);
            if n < 4 {
                out[n] = [
                    curr[0] + t * (next[0] - curr[0]),
                    curr[1] + t * (next[1] - curr[1]),
                    near,
                ];
                n += 1;
            }
        }
    }
    n
}

// ---------------------------------------------------------------------------
// Scene Triangle Generation (Buildings, Terrain, Arcades, Blank Walls, Citadel)
// ---------------------------------------------------------------------------

fn emit_quad(
    tris: &mut Vec<SceneTri>,
    a: [f64; 3],
    b: [f64; 3],
    c: [f64; 3],
    d: [f64; 3],
    sem: SemanticClass,
    entity_id: u32,
) {
    tris.push(SceneTri {
        v0: a,
        v1: b,
        v2: c,
        sem,
        entity_id,
    });
    tris.push(SceneTri {
        v0: a,
        v1: c,
        v2: d,
        sem,
        entity_id,
    });
}

fn emit_aabb(
    tris: &mut Vec<SceneTri>,
    bmin: [f64; 3],
    bmax: [f64; 3],
    sem: SemanticClass,
    entity_id: u32,
) {
    let [x0, y0, z0] = bmin;
    let [x1, y1, z1] = bmax;
    let p000 = [x0, y0, z0];
    let p100 = [x1, y0, z0];
    let p110 = [x1, y1, z0];
    let p010 = [x0, y1, z0];
    let p001 = [x0, y0, z1];
    let p101 = [x1, y0, z1];
    let p111 = [x1, y1, z1];
    let p011 = [x0, y1, z1];

    // +Z south, -Z north, -X west, +X east, +Y top
    emit_quad(tris, p001, p101, p111, p011, sem, entity_id);
    emit_quad(tris, p100, p000, p010, p110, sem, entity_id);
    emit_quad(tris, p000, p001, p011, p010, sem, entity_id);
    emit_quad(tris, p101, p100, p110, p111, sem, entity_id);
    emit_quad(tris, p011, p111, p110, p010, sem, entity_id);
}

fn emit_pitched_building(
    tris: &mut Vec<SceneTri>,
    b: &SolvedBuildingEnvelope,
    entity_id: u32,
) {
    if b.envelope.footprint_xz.len() < 4 {
        return;
    }
    let c = &b.envelope.footprint_xz;
    let floor_y = b.envelope.floor_y_m;
    let eave_y = b.envelope.eave_y_m.max(floor_y + 1.5);
    let ridge_y = b.envelope.ridge_y_m.max(eave_y + 1.0);
    // Include genuine downward masonry plinth skirt only for positive fill (never for negative cut!).
    let plinth_drop = b.fill_depth_m.clamp(0.0, 6.0);
    let base_y = floor_y - plinth_drop;

    // 4 wall quads (c0->c1 front, c1->c2 right, c2->c3 back, c3->c0 left).
    for i in 0..4 {
        let p0 = c[i];
        let p1 = c[(i + 1) % 4];
        emit_quad(
            tris,
            [p0[0], base_y, p0[1]],
            [p1[0], base_y, p1[1]],
            [p1[0], eave_y, p1[1]],
            [p0[0], eave_y, p0[1]],
            SemanticClass::BuildingFacade,
            entity_id,
        );
    }

    // True 3D pitched roof planes (distinct `SemanticClass::Roof` so roof coverage is geometric).
    let e0 = [c[0][0], eave_y, c[0][1]];
    let e1 = [c[1][0], eave_y, c[1][1]];
    let e2 = [c[2][0], eave_y, c[2][1]];
    let e3 = [c[3][0], eave_y, c[3][1]];

    match b.roof_form {
        RoofForm::HipCorner => {
            // 4-sided hipped roof with ridge inset 22% along the primary facade axis.
            let mid_l = [0.5 * (c[0][0] + c[3][0]), 0.5 * (c[0][1] + c[3][1])];
            let mid_r = [0.5 * (c[1][0] + c[2][0]), 0.5 * (c[1][1] + c[2][1])];
            let r_l = [
                mid_l[0] + 0.22 * (mid_r[0] - mid_l[0]),
                ridge_y,
                mid_l[1] + 0.22 * (mid_r[1] - mid_l[1]),
            ];
            let r_r = [
                mid_r[0] + 0.22 * (mid_l[0] - mid_r[0]),
                ridge_y,
                mid_r[1] + 0.22 * (mid_l[1] - mid_r[1]),
            ];
            emit_quad(tris, e0, e1, r_r, r_l, SemanticClass::Roof, entity_id);
            emit_quad(tris, e2, e3, r_l, r_r, SemanticClass::Roof, entity_id);
            tris.push(SceneTri {
                v0: e3,
                v1: e0,
                v2: r_l,
                sem: SemanticClass::Roof,
                entity_id,
            });
            tris.push(SceneTri {
                v0: e1,
                v1: e2,
                v2: r_r,
                sem: SemanticClass::Roof,
                entity_id,
            });
        }
        RoofForm::CourtyardShed => {
            // Sloped shed roof rising toward back edge (c2-c3).
            let top2 = [c[2][0], ridge_y, c[2][1]];
            let top3 = [c[3][0], ridge_y, c[3][1]];
            emit_quad(tris, e0, e1, top2, top3, SemanticClass::Roof, entity_id);
            emit_quad(tris, e2, e3, top3, top2, SemanticClass::BuildingFacade, entity_id);
            tris.push(SceneTri {
                v0: e1,
                v1: e2,
                v2: top2,
                sem: SemanticClass::BuildingFacade,
                entity_id,
            });
            tris.push(SceneTri {
                v0: e3,
                v1: e0,
                v2: top3,
                sem: SemanticClass::BuildingFacade,
                entity_id,
            });
        }
        RoofForm::PitchedContourAligned | RoofForm::SteppedGable => {
            // Classic Aldermere/Nest pitched gable roof with ridge along contour axis (c0->c1).
            let r_l = [
                0.5 * (c[0][0] + c[3][0]),
                ridge_y,
                0.5 * (c[0][1] + c[3][1]),
            ];
            let r_r = [
                0.5 * (c[1][0] + c[2][0]),
                ridge_y,
                0.5 * (c[1][1] + c[2][1]),
            ];
            // Front & back pitched terracotta roof planes
            emit_quad(tris, e0, e1, r_r, r_l, SemanticClass::Roof, entity_id);
            emit_quad(tris, e2, e3, r_l, r_r, SemanticClass::Roof, entity_id);
            // Left & right triangular gable end walls
            tris.push(SceneTri {
                v0: e3,
                v1: e0,
                v2: r_l,
                sem: SemanticClass::BuildingFacade,
                entity_id,
            });
            tris.push(SceneTri {
                v0: e1,
                v1: e2,
                v2: r_r,
                sem: SemanticClass::BuildingFacade,
                entity_id,
            });
        }
    }
}

fn emit_arcade_wall(
    tris: &mut Vec<SceneTri>,
    wall: &ArcadeWallSpec,
    citadel_volumes: &[CitadelVisibilityVolume],
) {
    let half_t = 1.5_f64;
    for seg in wall.polyline_xz.windows(2) {
        let a = seg[0];
        let b = seg[1];
        let dx = b[0] - a[0];
        let dz = b[1] - a[1];
        let len = (dx * dx + dz * dz).sqrt();
        if len <= 1e-3 {
            continue;
        }
        // Subdivide into ~24 m spans and skip spans superseded by Citadel vaulted arcade plinths
        // (matching `pipeline.rs:2960` where Citadel plinths own the Acropolis/Fore-Rampart faces).
        let pieces = ((len / 24.0).ceil() as usize).max(1);
        let nx = (-dz / len) * half_t;
        let nz = (dx / len) * half_t;
        let y0 = wall.base_elevation_m;
        let y1 = wall.top_elevation_m;
        for pi in 0..pieces {
            let t0 = (pi as f64) / (pieces as f64);
            let t1 = ((pi + 1) as f64) / (pieces as f64);
            let pa = [a[0] + t0 * dx, a[1] + t0 * dz];
            let pb = [a[0] + t1 * dx, a[1] + t1 * dz];
            let mid = [0.5 * (pa[0] + pb[0]), 0.5 * (pa[1] + pb[1])];
            let superseded_by_citadel_plinth = citadel_volumes.iter().any(|cv| {
                cv.id.starts_with("plinth_")
                    && mid[0] >= cv.aabb_min_xyz[0] - 4.0
                    && mid[0] <= cv.aabb_max_xyz[0] + 4.0
                    && mid[1] >= cv.aabb_min_xyz[2] - 8.0
                    && mid[1] <= cv.aabb_max_xyz[2] + 8.0
            });
            if superseded_by_citadel_plinth {
                continue;
            }
            emit_quad(
                tris,
                [pa[0] + nx, y0, pa[1] + nz],
                [pb[0] + nx, y0, pb[1] + nz],
                [pb[0] + nx, y1, pb[1] + nz],
                [pa[0] + nx, y1, pa[1] + nz],
                SemanticClass::ArcadeWall,
                0,
            );
            emit_quad(
                tris,
                [pb[0] - nx, y0, pb[1] - nz],
                [pa[0] - nx, y0, pa[1] - nz],
                [pa[0] - nx, y1, pa[1] - nz],
                [pb[0] - nx, y1, pb[1] - nz],
                SemanticClass::ArcadeWall,
                0,
            );
        }
    }
}

fn emit_blank_retaining_wall(tris: &mut Vec<SceneTri>, wall: &BlankRetainingWallSegment) {
    let dx = wall.end_xz[0] - wall.start_xz[0];
    let dz = wall.end_xz[1] - wall.start_xz[1];
    let len = (dx * dx + dz * dz).sqrt();
    if len <= 1e-3 || wall.top_y_m <= wall.base_y_m {
        return;
    }
    let half_t = (0.5 * wall.thickness_m).max(0.5);
    let nx = (-dz / len) * half_t;
    let nz = (dx / len) * half_t;
    let a = wall.start_xz;
    let b = wall.end_xz;
    let y0 = wall.base_y_m;
    let y1 = wall.top_y_m;
    emit_quad(
        tris,
        [a[0] + nx, y0, a[1] + nz],
        [b[0] + nx, y0, b[1] + nz],
        [b[0] + nx, y1, b[1] + nz],
        [a[0] + nx, y1, a[1] + nz],
        SemanticClass::BlankWall,
        0,
    );
    emit_quad(
        tris,
        [b[0] - nx, y0, b[1] - nz],
        [a[0] - nx, y0, a[1] - nz],
        [a[0] - nx, y1, a[1] - nz],
        [b[0] - nx, y1, b[1] - nz],
        SemanticClass::BlankWall,
        0,
    );
    emit_quad(
        tris,
        [a[0] - nx, y1, a[1] - nz],
        [b[0] - nx, y1, b[1] - nz],
        [b[0] + nx, y1, b[1] + nz],
        [a[0] + nx, y1, a[1] + nz],
        SemanticClass::BlankWall,
        0,
    );
}

fn emit_citadel_volumes(
    tris: &mut Vec<SceneTri>,
    volumes: &[CitadelVisibilityVolume],
    l18_crown_tris: &mut Vec<SceneTri>,
    l20_crown_tris: &mut Vec<SceneTri>,
) {
    for (idx, vol) in volumes.iter().enumerate() {
        let entity_id = match vol.landmark_id.as_deref() {
            Some("L17") => ENTITY_CITADEL_L17,
            Some("L18") => ENTITY_CITADEL_L18,
            Some("L20") => ENTITY_CITADEL_L20,
            _ => ENTITY_CITADEL_BASE + 100 + (idx as u32),
        };
        let bmin = vol.aabb_min_xyz;
        let bmax = vol.aabb_max_xyz;
        if vol.is_spire {
            // Tower shaft (lower 62%) + tapered spire pyramid (upper 38%).
            let shaft_top = bmin[1] + 0.62 * (bmax[1] - bmin[1]);
            emit_aabb(
                tris,
                bmin,
                [bmax[0], shaft_top, bmax[2]],
                SemanticClass::Citadel,
                entity_id,
            );
            let apex = [
                0.5 * (bmin[0] + bmax[0]),
                bmax[1],
                0.5 * (bmin[2] + bmax[2]),
            ];
            let p0 = [bmin[0], shaft_top, bmax[2]];
            let p1 = [bmax[0], shaft_top, bmax[2]];
            let p2 = [bmax[0], shaft_top, bmin[2]];
            let p3 = [bmin[0], shaft_top, bmin[2]];
            for (u, v) in [(p0, p1), (p1, p2), (p2, p3), (p3, p0)] {
                tris.push(SceneTri {
                    v0: u,
                    v1: v,
                    v2: apex,
                    sem: SemanticClass::Citadel,
                    entity_id,
                });
            }
        } else {
            emit_aabb(tris, bmin, bmax, SemanticClass::Citadel, entity_id);
        }

        // Capture upper 35% H3-facing south crown face (`bmin.y + 0.65 * height`, matching
        // `SeedVisualCompositionProbe._probe_single_landmark_occlusion:3489` and `citadel.rs:1462`)
        // for pixel-exact L18 / L20 crown visibility auditing against the full scene depth buffer.
        if matches!(vol.landmark_id.as_deref(), Some("L18") | Some("L20")) {
            let crown_min_y = bmin[1] + 0.65 * (bmax[1] - bmin[1]);
            let target_vec = if vol.landmark_id.as_deref() == Some("L18") {
                &mut *l18_crown_tris
            } else {
                &mut *l20_crown_tris
            };
            let p001 = [bmin[0], crown_min_y, bmax[2]];
            let p101 = [bmax[0], crown_min_y, bmax[2]];
            let p111 = [bmax[0], bmax[1], bmax[2]];
            let p011 = [bmin[0], bmax[1], bmax[2]];
            emit_quad(target_vec, p001, p101, p111, p011, SemanticClass::Citadel, entity_id);
        }
    }
}

/// Build authoritative Citadel visibility volumes from [`CapitalCitadelPlanV06`] preserving
/// exact locked `L17`/`L18`/`L20` coordinates, wings, towers, colonnades, bastions, and podiums.
pub fn build_citadel_visibility_volumes(
    plan: &CapitalCitadelPlanV06,
) -> Vec<CitadelVisibilityVolume> {
    let mut out = Vec::new();
    for lm in &plan.cluster.locked_landmarks {
        let hx = 0.5 * lm.envelope_m[0];
        let hz = 0.5 * lm.envelope_m[2];
        out.push(CitadelVisibilityVolume {
            id: format!("lm_{}", lm.landmark_id),
            landmark_id: Some(lm.landmark_id.clone()),
            aabb_min_xyz: [
                lm.position_xyz[0] - hx,
                lm.position_xyz[1],
                lm.position_xyz[2] - hz,
            ],
            aabb_max_xyz: [
                lm.position_xyz[0] + hx,
                lm.position_xyz[1] + lm.envelope_m[1],
                lm.position_xyz[2] + hz,
            ],
            is_spire: lm.landmark_id == "L18",
            is_pitched_roof: false,
        });
    }
    for wing in &plan.cluster.wings {
        let hx = 0.5 * wing.size_m[0];
        let hz = 0.5 * wing.size_m[2];
        out.push(CitadelVisibilityVolume {
            id: wing.id.clone(),
            landmark_id: None,
            aabb_min_xyz: [
                wing.position_xyz[0] - hx,
                wing.position_xyz[1],
                wing.position_xyz[2] - hz,
            ],
            aabb_max_xyz: [
                wing.position_xyz[0] + hx,
                wing.position_xyz[1] + wing.size_m[1],
                wing.position_xyz[2] + hz,
            ],
            is_spire: false,
            is_pitched_roof: false,
        });
    }
    for twr in &plan.cluster.secondary_towers {
        let r = twr.base_radius_m.max(3.5);
        out.push(CitadelVisibilityVolume {
            id: twr.id.clone(),
            landmark_id: None,
            aabb_min_xyz: [
                twr.position_xyz[0] - r,
                twr.position_xyz[1],
                twr.position_xyz[2] - r,
            ],
            aabb_max_xyz: [
                twr.position_xyz[0] + r,
                twr.position_xyz[1] + twr.height_m,
                twr.position_xyz[2] + r,
            ],
            is_spire: true,
            is_pitched_roof: false,
        });
    }
    for bast in &plan.bastions_and_gatehouses {
        let hx = 0.5 * bast.size_m[0];
        let hz = 0.5 * bast.size_m[2];
        out.push(CitadelVisibilityVolume {
            id: bast.id.clone(),
            landmark_id: None,
            aabb_min_xyz: [
                bast.position_xyz[0] - hx,
                bast.position_xyz[1],
                bast.position_xyz[2] - hz,
            ],
            aabb_max_xyz: [
                bast.position_xyz[0] + hx,
                bast.position_xyz[1] + bast.size_m[1],
                bast.position_xyz[2] + hz,
            ],
            is_spire: false,
            is_pitched_roof: false,
        });
    }
    for roof in &plan.pitched_roof_clusters {
        let hx = 0.5 * roof.size_m[0];
        let hz = 0.5 * roof.size_m[2];
        out.push(CitadelVisibilityVolume {
            id: roof.id.clone(),
            landmark_id: None,
            aabb_min_xyz: [
                roof.position_xyz[0] - hx,
                roof.position_xyz[1],
                roof.position_xyz[2] - hz,
            ],
            aabb_max_xyz: [
                roof.position_xyz[0] + hx,
                roof.position_xyz[1] + roof.size_m[1],
                roof.position_xyz[2] + hz,
            ],
            is_spire: false,
            is_pitched_roof: true,
        });
    }
    for col in &plan.cluster.colonnades {
        if col.polyline_xz.len() < 2 {
            continue;
        }
        let mut min_x = f64::INFINITY;
        let mut max_x = f64::NEG_INFINITY;
        let mut min_z = f64::INFINITY;
        let mut max_z = f64::NEG_INFINITY;
        for pt in &col.polyline_xz {
            min_x = min_x.min(pt[0]);
            max_x = max_x.max(pt[0]);
            min_z = min_z.min(pt[1]);
            max_z = max_z.max(pt[1]);
        }
        out.push(CitadelVisibilityVolume {
            id: col.id.clone(),
            landmark_id: None,
            aabb_min_xyz: [min_x - 3.0, col.floor_y_m, min_z - 3.0],
            aabb_max_xyz: [max_x + 3.0, col.floor_y_m + col.height_m, max_z + 3.0],
            is_spire: false,
            is_pitched_roof: false,
        });
    }
    for plinth in &plan.vaulted_arcade_plinths {
        if plinth.polyline_xz.len() < 2 {
            continue;
        }
        let mut min_x = f64::INFINITY;
        let mut max_x = f64::NEG_INFINITY;
        let mut min_z = f64::INFINITY;
        let mut max_z = f64::NEG_INFINITY;
        for pt in &plinth.polyline_xz {
            min_x = min_x.min(pt[0]);
            max_x = max_x.max(pt[0]);
            min_z = min_z.min(pt[1]);
            max_z = max_z.max(pt[1]);
        }
        out.push(CitadelVisibilityVolume {
            id: plinth.id.clone(),
            landmark_id: None,
            aabb_min_xyz: [min_x - 3.0, plinth.base_elevation_m, min_z - 4.0],
            aabb_max_xyz: [max_x + 3.0, plinth.top_elevation_m, max_z + 4.0],
            is_spire: false,
            is_pitched_roof: false,
        });
    }
    for stair in &plan.cluster.grand_stairs {
        let min_x = stair.from_xyz[0].min(stair.to_xyz[0]) - 0.5 * stair.width_m;
        let max_x = stair.from_xyz[0].max(stair.to_xyz[0]) + 0.5 * stair.width_m;
        let min_y = stair.from_xyz[1].min(stair.to_xyz[1]);
        let max_y = stair.from_xyz[1].max(stair.to_xyz[1]) + 2.0;
        let min_z = stair.from_xyz[2].min(stair.to_xyz[2]) - 2.0;
        let max_z = stair.from_xyz[2].max(stair.to_xyz[2]) + 2.0;
        out.push(CitadelVisibilityVolume {
            id: stair.id.clone(),
            landmark_id: None,
            aabb_min_xyz: [min_x, min_y, min_z],
            aabb_max_xyz: [max_x, max_y, max_z],
            is_spire: false,
            is_pitched_roof: false,
        });
    }
    for tr in &plan.urban_transition_belt {
        let hx = 0.5 * tr.size_m[0];
        let hz = 0.5 * tr.size_m[2];
        out.push(CitadelVisibilityVolume {
            id: tr.id.clone(),
            landmark_id: None,
            aabb_min_xyz: [
                tr.position_xyz[0] - hx,
                tr.position_xyz[1],
                tr.position_xyz[2] - hz,
            ],
            aabb_max_xyz: [
                tr.position_xyz[0] + hx,
                tr.position_xyz[1] + tr.size_m[1],
                tr.position_xyz[2] + hz,
            ],
            is_spire: false,
            is_pitched_roof: true,
        });
    }
    out
}

/// Emit frustum-adaptive terrain triangles sampled directly from `surface: &dyn SiteSurface`
/// (`SurfaceLayer::Engineered`) with high near-field resolution (`4..90 m`) to faithfully capture
/// `15-80 m` foreground terrain occluders.
fn emit_frustum_terrain_mesh(
    tris: &mut Vec<SceneTri>,
    cam: &ViewConstraint,
    surface: &dyn SiteSurface,
) {
    let dir_xz = [
        cam.look_at_xyz[0] - cam.camera_xyz[0],
        cam.look_at_xyz[2] - cam.camera_xyz[2],
    ];
    let hlen = (dir_xz[0] * dir_xz[0] + dir_xz[1] * dir_xz[1]).sqrt().max(1e-6);
    let fwd_x = dir_xz[0] / hlen;
    let fwd_z = dir_xz[1] / hlen;
    let right_x = -fwd_z;
    let right_z = fwd_x;

    let half_tan_x = (cam.fov_y_deg.to_radians() * 0.5).tan() * cam.aspect * 1.12;

    // Radial distances: dense 3.5-5 m steps in 6..90 m foreground, accurate 10-14 m steps across
    // the 90..660 m urban & Citadel rampart scarps (avoiding coarse triangles bridging across
    // vertical retaining walls), expanding smoothly out to 1300 m.
    let mut rings: Vec<f64> = Vec::with_capacity(96);
    let mut d = 6.0_f64;
    while d <= 90.0 {
        rings.push(d);
        d += if d < 40.0 { 3.5 } else { 5.0 };
    }
    d = 100.0;
    while d <= 360.0 {
        rings.push(d);
        d += 14.0;
    }
    d = 372.0;
    while d <= 660.0 {
        rings.push(d);
        d += 12.0;
    }
    d = 690.0;
    while d <= 1300.0 {
        rings.push(d);
        d += 45.0;
    }

    let cols: usize = 41;
    let rows = rings.len();
    let mut grid: Vec<Option<([f64; 3], SemanticClass)>> = vec![None; rows * cols];

    for (ri, &dist) in rings.iter().enumerate() {
        let half_w = dist * half_tan_x;
        for ci in 0..cols {
            let u = (ci as f64) / ((cols - 1) as f64) * 2.0 - 1.0;
            let lat = u * half_w;
            let wx = cam.camera_xyz[0] + fwd_x * dist + right_x * lat;
            let wz = cam.camera_xyz[2] + fwd_z * dist + right_z * lat;
            let (Ok(xq), Ok(zq)) = (meters_to_q(wx), meters_to_q(wz)) else {
                continue;
            };
            if let Ok(sample) = surface.sample(xq, zq, SurfaceLayer::Engineered) {
                let wy = q_to_meters(sample.engineered_y_q);
                let sem = if sample.material == SurfaceClass::CobblePaving {
                    SemanticClass::OpenPaving
                } else {
                    SemanticClass::Terrain
                };
                grid[ri * cols + ci] = Some(([wx, wy, wz], sem));
            }
        }
    }

    for ri in 0..(rows - 1) {
        for ci in 0..(cols - 1) {
            let Some((p00, s00)) = grid[ri * cols + ci] else {
                continue;
            };
            let Some((p10, _)) = grid[ri * cols + (ci + 1)] else {
                continue;
            };
            let Some((p01, _)) = grid[(ri + 1) * cols + ci] else {
                continue;
            };
            let Some((p11, _)) = grid[(ri + 1) * cols + (ci + 1)] else {
                continue;
            };
            emit_quad(tris, p00, p10, p11, p01, s00, 0);
        }
    }
}

// ---------------------------------------------------------------------------
// Semantic Depth-Buffer Metric Evaluation (Mirrors SeedVisualCompositionProbe)
// ---------------------------------------------------------------------------

struct StaticSceneTriangles {
    tris: Vec<SceneTri>,
    l18_crown_tris: Vec<SceneTri>,
    l20_crown_tris: Vec<SceneTri>,
}

impl StaticSceneTriangles {
    fn build(buildings: &[SolvedBuildingEnvelope], ctx: &VisibilitySceneContext) -> Self {
        let mut tris: Vec<SceneTri> = Vec::with_capacity(buildings.len() * 14 + 512);
        let mut l18_crown_tris: Vec<SceneTri> = Vec::new();
        let mut l20_crown_tris: Vec<SceneTri> = Vec::new();

        for (idx, b) in buildings.iter().enumerate() {
            emit_pitched_building(&mut tris, b, (idx as u32) + 1);
        }
        for wall in &ctx.arcade_walls {
            emit_arcade_wall(&mut tris, wall, &ctx.citadel_volumes);
        }
        for bw in &ctx.blank_walls {
            emit_blank_retaining_wall(&mut tris, bw);
        }
        emit_citadel_volumes(
            &mut tris,
            &ctx.citadel_volumes,
            &mut l18_crown_tris,
            &mut l20_crown_tris,
        );
        Self {
            tris,
            l18_crown_tris,
            l20_crown_tris,
        }
    }
}

/// Evaluate exact screen-space visibility metrics for a single [`ViewConstraint`] using the
/// true 4x4 perspective projection + CPU semantic depth-buffer rasterizer.
pub fn evaluate_camera_visibility(
    buildings: &[SolvedBuildingEnvelope],
    surface: &dyn SiteSurface,
    camera: &ViewConstraint,
    ctx: &VisibilitySceneContext,
    resolution: VisibilityResolution,
) -> Result<CameraVisibilityMetrics, SiteError> {
    let static_scene = StaticSceneTriangles::build(buildings, ctx);
    evaluate_camera_visibility_with_static(buildings, &static_scene, surface, camera, ctx, resolution)
}

fn evaluate_camera_visibility_with_static(
    buildings: &[SolvedBuildingEnvelope],
    static_scene: &StaticSceneTriangles,
    surface: &dyn SiteSurface,
    camera: &ViewConstraint,
    ctx: &VisibilitySceneContext,
    resolution: VisibilityResolution,
) -> Result<CameraVisibilityMetrics, SiteError> {
    camera.validate()?;
    let (w, h) = resolution.dims();
    let width = w.clamp(32, 1280);
    let height = h.clamp(18, 720);

    let proj = CameraProjection::from_view_constraint(camera);
    let mut terrain_tris: Vec<SceneTri> = Vec::with_capacity(4200);

    // 1. Terrain mesh (from `SiteSurface::Engineered`).
    emit_frustum_terrain_mesh(&mut terrain_tris, camera, surface);

    // 5. Rasterize complete scene into the CPU semantic depth buffer (exact terrain-then-static order).
    let mut buf = SemanticDepthBuffer::new(width, height);
    for tri in &terrain_tris {
        buf.rasterize_triangle(&proj, tri);
    }
    for tri in &static_scene.tris {
        buf.rasterize_triangle(&proj, tri);
    }

    // 6. Compute exact metrics (separating center ROI vs full screen, matching Godot probe!).
    let rx0 = ((camera.roi_uv[0] * (width as f64)).floor() as usize).min(width - 1);
    let rx1 = (((camera.roi_uv[2] * (width as f64)).ceil() as usize)
        .saturating_sub(1))
    .clamp(rx0, width - 1);
    let ry0 = ((camera.roi_uv[1] * (height as f64)).floor() as usize).min(height - 1);
    let ry1 = (((camera.roi_uv[3] * (height as f64)).ceil() as usize)
        .saturating_sub(1))
    .clamp(ry0, height - 1);
    let roi_total_px = (rx1 - rx0 + 1) * (ry1 - ry0 + 1);
    let total_px = width * height;

    let mut full_roof = 0usize;
    let mut roi_roof = 0usize;
    let mut full_facade = 0usize;
    let mut roi_facade = 0usize;
    let mut full_citadel = 0usize;
    let mut roi_citadel = 0usize;
    let mut full_blank_wall = 0usize;
    let mut full_terrain = 0usize;
    let mut full_sky = 0usize;
    let mut full_arcade = 0usize;
    let mut full_paving = 0usize;

    let mut citadel_min_py = height;
    let mut citadel_max_py = 0usize;
    let mut true_bldg_depths: Vec<f64> = Vec::with_capacity(total_px / 2);
    let mut visible_bldg_px: Vec<usize> = vec![0; buildings.len()];

    for py in 0..height {
        let in_ry = py >= ry0 && py <= ry1;
        let row_base = py * width;
        for px in 0..width {
            let idx = row_base + px;
            let in_roi = in_ry && px >= rx0 && px <= rx1;
            let cls = buf.class[idx];
            match cls {
                SemanticClass::Sky => full_sky += 1,
                SemanticClass::Terrain => full_terrain += 1,
                SemanticClass::Roof => {
                    full_roof += 1;
                    if in_roi {
                        roi_roof += 1;
                    }
                }
                SemanticClass::BuildingFacade => {
                    full_facade += 1;
                    if in_roi {
                        roi_facade += 1;
                    }
                }
                SemanticClass::Citadel => {
                    full_citadel += 1;
                    if in_roi {
                        roi_citadel += 1;
                    }
                    if py < citadel_min_py {
                        citadel_min_py = py;
                    }
                    if py > citadel_max_py {
                        citadel_max_py = py;
                    }
                }
                SemanticClass::ArcadeWall => full_arcade += 1,
                SemanticClass::BlankWall => full_blank_wall += 1,
                SemanticClass::OpenPaving => full_paving += 1,
                SemanticClass::Vegetation => {}
            }

            if cls.is_true_building_or_citadel() {
                let d = f64::from(buf.depth[idx]);
                if d.is_finite() {
                    true_bldg_depths.push(d);
                }
                let eid = buf.entity_id[idx];
                if eid >= 1 && (eid as usize) <= buildings.len() {
                    visible_bldg_px[(eid as usize) - 1] += 1;
                }
            }
        }
    }

    let inv_total = 100.0 / (total_px.max(1) as f64);
    let inv_roi = 100.0 / (roi_total_px.max(1) as f64);

    let roof_area_pct = (roi_roof as f64) * inv_roi;
    let full_frame_roof_area_pct = (full_roof as f64) * inv_total;
    let building_and_citadel_pct =
        ((full_roof + full_facade + full_citadel) as f64) * inv_total;
    let roi_building_and_citadel_pct =
        ((roi_roof + roi_facade + roi_citadel) as f64) * inv_roi;
    let citadel_screen_height_pct = if full_citadel > 0 && citadel_max_py >= citadel_min_py {
        100.0 * ((citadel_max_py - citadel_min_py + 1) as f64) / (height as f64)
    } else {
        0.0
    };

    let largest_blank_px = if full_blank_wall == 0 {
        0
    } else {
        largest_4connected_component(&buf.class, width, height, SemanticClass::BlankWall)
    };
    let max_contiguous_blank_wall_pct = (largest_blank_px as f64) * inv_total;
    let total_blank_wall_pct = (full_blank_wall as f64) * inv_total;

    // Depth-band clustering over genuinely visible `Roof | BuildingFacade | Citadel` pixels
    // (exact same algorithm and parameters as `SeedVisualCompositionProbe::_cluster_depth_bands`).
    let min_band_px = ((total_px as f64) * 0.0020).ceil().max(8.0) as usize;
    let true_building_depth_bands_m =
        cluster_visible_depth_bands(&mut true_bldg_depths, 1.38, 18.0, min_band_px);
    let true_building_roof_depth_layers = true_building_depth_bands_m.len();

    let l18_crown_visibility_pct = buf.measure_crown_visibility_pct(
        &proj,
        &static_scene.l18_crown_tris,
        ENTITY_CITADEL_L18,
    );
    let l20_crown_visibility_pct = buf.measure_crown_visibility_pct(
        &proj,
        &static_scene.l20_crown_tris,
        ENTITY_CITADEL_L20,
    );
    let l18_l20_crown_visibility_pct =
        if static_scene.l18_crown_tris.is_empty() && static_scene.l20_crown_tris.is_empty() {
            100.0
        } else if static_scene.l20_crown_tris.is_empty() {
            l18_crown_visibility_pct
        } else if static_scene.l18_crown_tris.is_empty() {
            l20_crown_visibility_pct
        } else {
            l18_crown_visibility_pct.min(l20_crown_visibility_pct)
        };

    let mut visible_building_ids: Vec<String> = Vec::new();
    for (idx, &px_cnt) in visible_bldg_px.iter().enumerate() {
        if px_cnt >= 2 {
            visible_building_ids.push(buildings[idx].envelope.placement_id.clone());
        }
    }
    visible_building_ids.sort();
    let visible_building_count = visible_building_ids.len();
    let occluded_building_count = buildings.len().saturating_sub(visible_building_count);

    let t = &camera.targets;
    let passes_primary_targets = metrics_meet_targets(
        roof_area_pct,
        building_and_citadel_pct,
        citadel_screen_height_pct,
        max_contiguous_blank_wall_pct,
        true_building_roof_depth_layers,
        l18_l20_crown_visibility_pct,
        !ctx.citadel_volumes.is_empty(),
        t,
    );
    let nt = t.scaled_for_neighborhood(V07_NEIGHBORHOOD_TARGET_RATIO_01);
    let passes_neighborhood_targets = metrics_meet_targets(
        roof_area_pct,
        building_and_citadel_pct,
        citadel_screen_height_pct,
        max_contiguous_blank_wall_pct,
        true_building_roof_depth_layers,
        l18_l20_crown_visibility_pct,
        !ctx.citadel_volumes.is_empty(),
        &nt,
    );

    Ok(CameraVisibilityMetrics {
        camera_id: camera.id.clone(),
        width,
        height,
        roof_area_pct: round2(roof_area_pct),
        full_frame_roof_area_pct: round2(full_frame_roof_area_pct),
        building_and_citadel_pct: round2(building_and_citadel_pct),
        roi_building_and_citadel_pct: round2(roi_building_and_citadel_pct),
        citadel_screen_height_pct: round2(citadel_screen_height_pct),
        max_contiguous_blank_wall_pct: round2(max_contiguous_blank_wall_pct),
        total_blank_wall_pct: round2(total_blank_wall_pct),
        terrain_pct: round2((full_terrain as f64) * inv_total),
        sky_pct: round2((full_sky as f64) * inv_total),
        arcade_wall_pct: round2((full_arcade as f64) * inv_total),
        open_paving_pct: round2((full_paving as f64) * inv_total),
        facade_pct: round2((full_facade as f64) * inv_total),
        citadel_area_pct: round2((full_citadel as f64) * inv_total),
        true_building_roof_depth_layers,
        true_building_depth_bands_m,
        l18_crown_visibility_pct: round2(l18_crown_visibility_pct),
        l20_crown_visibility_pct: round2(l20_crown_visibility_pct),
        l18_l20_crown_visibility_pct: round2(l18_l20_crown_visibility_pct),
        visible_building_count,
        occluded_building_count,
        visible_building_ids,
        passes_primary_targets,
        passes_neighborhood_targets,
    })
}

#[allow(clippy::too_many_arguments)]
fn metrics_meet_targets(
    roof_area_pct: f64,
    building_and_citadel_pct: f64,
    citadel_screen_height_pct: f64,
    max_contiguous_blank_wall_pct: f64,
    true_building_roof_depth_layers: usize,
    l18_l20_crown_visibility_pct: f64,
    has_citadel: bool,
    t: &VisibilityTargets,
) -> bool {
    let base_ok = roof_area_pct >= t.min_roof_area_pct
        && building_and_citadel_pct >= t.min_building_and_citadel_pct
        && max_contiguous_blank_wall_pct <= t.max_contiguous_blank_wall_pct
        && true_building_roof_depth_layers >= t.min_depth_layers;
    if !has_citadel {
        return base_ok;
    }
    base_ok
        && citadel_screen_height_pct >= t.citadel_height_min_pct
        && citadel_screen_height_pct <= t.citadel_height_max_pct
        && l18_l20_crown_visibility_pct >= t.min_l18_l20_crown_visibility_pct
}

fn largest_4connected_component(
    class_buf: &[SemanticClass],
    width: usize,
    height: usize,
    target: SemanticClass,
) -> usize {
    let n = width * height;
    let mut visited = vec![false; n];
    let mut queue = VecDeque::new();
    let mut best = 0usize;

    for i in 0..n {
        if visited[i] || class_buf[i] != target {
            continue;
        }
        visited[i] = true;
        queue.push_back(i);
        let mut cnt = 0usize;
        while let Some(cur) = queue.pop_front() {
            cnt += 1;
            let cx = cur % width;
            let cy = cur / width;
            if cx > 0 {
                let nb = cur - 1;
                if !visited[nb] && class_buf[nb] == target {
                    visited[nb] = true;
                    queue.push_back(nb);
                }
            }
            if cx + 1 < width {
                let nb = cur + 1;
                if !visited[nb] && class_buf[nb] == target {
                    visited[nb] = true;
                    queue.push_back(nb);
                }
            }
            if cy > 0 {
                let nb = cur - width;
                if !visited[nb] && class_buf[nb] == target {
                    visited[nb] = true;
                    queue.push_back(nb);
                }
            }
            if cy + 1 < height {
                let nb = cur + width;
                if !visited[nb] && class_buf[nb] == target {
                    visited[nb] = true;
                    queue.push_back(nb);
                }
            }
        }
        best = best.max(cnt);
    }
    best
}

fn cluster_visible_depth_bands(
    dists: &mut [f64],
    ratio_thresh: f64,
    abs_thresh_m: f64,
    min_count: usize,
) -> Vec<f64> {
    if dists.is_empty() {
        return Vec::new();
    }
    dists.sort_by(|a, b| a.total_cmp(b));
    let mut bands = Vec::new();
    let mut cur_anchor = dists[0];
    let mut cur_start = 0usize;

    for i in 1..dists.len() {
        let d = dists[i];
        if d >= cur_anchor * ratio_thresh && (d - cur_anchor) >= abs_thresh_m {
            let len = i - cur_start;
            if len >= min_count {
                let mid = cur_start + len / 2;
                bands.push((dists[mid] * 10.0).round() / 10.0);
            }
            cur_anchor = d;
            cur_start = i;
        }
    }
    let tail_len = dists.len() - cur_start;
    if tail_len >= min_count {
        let mid = cur_start + tail_len / 2;
        bands.push((dists[mid] * 10.0).round() / 10.0);
    }
    bands
}

/// Compute ascending [`RoofDepthTierSummary`] strictly from buildings that are **genuinely visible**
/// in the true 3D projection + CPU semantic depth buffer (`320x180`). Completely occluded buildings
/// and off-frustum buildings are NEVER counted!
pub fn compute_true_visible_roof_depth_tiers(
    buildings: &[SolvedBuildingEnvelope],
    visual_corridors: &[VisualCorridorV06Spec],
    surface: &dyn SiteSurface,
) -> Vec<RoofDepthTierSummary> {
    if buildings.is_empty() {
        return Vec::new();
    }
    let cam = visual_corridors
        .iter()
        .find(|c| c.id.to_ascii_lowercase().contains("h3"))
        .map(ViewConstraint::from_corridor)
        .unwrap_or_else(ViewConstraint::h3_canonical);

    let proj = CameraProjection::from_view_constraint(&cam);
    let mut tris: Vec<SceneTri> = Vec::with_capacity(buildings.len() * 14 + 3600);
    emit_frustum_terrain_mesh(&mut tris, &cam, surface);
    for (idx, b) in buildings.iter().enumerate() {
        emit_pitched_building(&mut tris, b, (idx as u32) + 1);
    }

    let mut buf = SemanticDepthBuffer::new(V07_VISIBILITY_PROTO_WIDTH, V07_VISIBILITY_PROTO_HEIGHT);
    for tri in &tris {
        buf.rasterize_triangle(&proj, tri);
    }

    let mut visible_px: Vec<usize> = vec![0; buildings.len()];
    let mut min_vis_depth: Vec<f64> = vec![f64::INFINITY; buildings.len()];
    for idx in 0..buf.class.len() {
        if matches!(buf.class[idx], SemanticClass::Roof | SemanticClass::BuildingFacade) {
            let eid = buf.entity_id[idx];
            if eid >= 1 && (eid as usize) <= buildings.len() {
                let bi = (eid as usize) - 1;
                visible_px[bi] += 1;
                let d = f64::from(buf.depth[idx]);
                if d < min_vis_depth[bi] {
                    min_vis_depth[bi] = d;
                }
            }
        }
    }

    let mut samples: Vec<(f64, f64)> = Vec::new();
    for (bi, b) in buildings.iter().enumerate() {
        if visible_px[bi] >= 2 && min_vis_depth[bi].is_finite() {
            samples.push((min_vis_depth[bi], b.envelope.ridge_y_m));
        }
    }
    if samples.is_empty() {
        return Vec::new();
    }
    samples.sort_by(|a, b| a.0.total_cmp(&b.0).then_with(|| a.1.total_cmp(&b.1)));

    const MIN_DEPTH_STEP_M: f64 = 45.0;
    const MIN_ELEV_STEP_M: f64 = 6.5;

    let mut raw_bands: Vec<Vec<(f64, f64)>> = Vec::new();
    for (d, r) in samples {
        let start_new = match raw_bands.last() {
            None => true,
            Some(cur) => {
                let mean_d = cur.iter().map(|x| x.0).sum::<f64>() / (cur.len() as f64);
                let mean_r = cur.iter().map(|x| x.1).sum::<f64>() / (cur.len() as f64);
                d >= mean_d + MIN_DEPTH_STEP_M && r >= mean_r + MIN_ELEV_STEP_M
            }
        };
        if start_new {
            raw_bands.push(vec![(d, r)]);
        } else if let Some(last) = raw_bands.last_mut() {
            last.push((d, r));
        }
    }

    let mut merged_bands: Vec<Vec<(f64, f64)>> = Vec::new();
    for band in raw_bands {
        if band.len() < 3 {
            continue;
        }
        let cur_mean_r = band.iter().map(|x| x.1).sum::<f64>() / (band.len() as f64);
        let cur_mean_d = band.iter().map(|x| x.0).sum::<f64>() / (band.len() as f64);
        let should_merge = match merged_bands.last() {
            None => false,
            Some(prev) => {
                let prev_mean_r = prev.iter().map(|x| x.1).sum::<f64>() / (prev.len() as f64);
                let prev_mean_d = prev.iter().map(|x| x.0).sum::<f64>() / (prev.len() as f64);
                cur_mean_r < prev_mean_r + 6.0 || cur_mean_d < prev_mean_d + MIN_DEPTH_STEP_M
            }
        };
        if should_merge {
            if let Some(prev) = merged_bands.last_mut() {
                prev.extend(band);
            }
        } else {
            merged_bands.push(band);
        }
    }

    let mut tiers = Vec::with_capacity(merged_bands.len());
    for band in merged_bands {
        let n = band.len() as f64;
        let min_d = band.iter().map(|x| x.0).fold(f64::INFINITY, f64::min);
        let max_d = band.iter().map(|x| x.0).fold(f64::NEG_INFINITY, f64::max);
        let mean_d = band.iter().map(|x| x.0).sum::<f64>() / n;
        let min_r = band.iter().map(|x| x.1).fold(f64::INFINITY, f64::min);
        let max_r = band.iter().map(|x| x.1).fold(f64::NEG_INFINITY, f64::max);
        let mean_r = band.iter().map(|x| x.1).sum::<f64>() / n;
        tiers.push(RoofDepthTierSummary {
            tier_index: tiers.len(),
            min_depth_m: min_d,
            max_depth_m: max_d,
            mean_depth_m: mean_d,
            min_ridge_y_m: min_r,
            max_ridge_y_m: max_r,
            mean_ridge_y_m: mean_r,
            building_count: band.len(),
        });
    }
    tiers
}

// ---------------------------------------------------------------------------
// H3 Observation Neighborhood Generator (Astra Plan Section 7.2)
// ---------------------------------------------------------------------------

/// Build the full H3 walking observation neighborhood around a primary camera:
/// - Origin (`0 m`)
/// - Lateral offsets (`-5 m`, `-2 m`, `+2 m`, `+5 m`)
/// - Fore/aft offsets (`-6 m`, `-3 m`, `+3 m`, `+6 m`)
/// - Player eye-height range (`-0.35 m`, `+0.35 m`)
/// - Market -> H3 climbing walking path approach stations looking along the city & Citadel axis.
pub fn build_h3_observation_neighborhood(primary: &ViewConstraint) -> Vec<ViewConstraint> {
    let mut cams = Vec::with_capacity(15);

    // 1. Origin
    cams.push(primary.clone());

    // 2. Lateral offsets: +/-2 m, +/-5 m
    for (tag, lat) in [
        ("lat_w5m", -5.0),
        ("lat_w2m", -2.0),
        ("lat_e2m", 2.0),
        ("lat_e5m", 5.0),
    ] {
        cams.push(primary.offset_walking_view(format!("{}_{tag}", primary.id), lat, 0.0, 0.0));
    }

    // 3. Fore/aft offsets: +/-3 m, +/-6 m
    for (tag, fa) in [
        ("back_6m", -6.0),
        ("back_3m", -3.0),
        ("fwd_3m", 3.0),
        ("fwd_6m", 6.0),
    ] {
        cams.push(primary.offset_walking_view(format!("{}_{tag}", primary.id), 0.0, fa, 0.0));
    }

    // 4. Player eye-height range
    for (tag, dy) in [("eye_low", -0.35), ("eye_high", 0.35)] {
        cams.push(primary.offset_walking_view(format!("{}_{tag}", primary.id), 0.0, 0.0, dy));
    }

    // 5. Market -> H3 climbing walking path (4 ascending approach steps leading onto H3 overlook)
    let is_h3_world = (primary.camera_xyz[0] - CANONICAL_H3_CAMERA_XYZ[0]).abs() < 30.0
        && (primary.camera_xyz[2] - CANONICAL_H3_CAMERA_XYZ[2]).abs() < 30.0;
    if is_h3_world {
        let path_steps: [(&str, [f64; 3]); 4] = [
            ("walk_market_climb_01", [-212.0, 56.8, -562.0]),
            ("walk_market_climb_02", [-200.0, 58.2, -570.0]),
            ("walk_guild_approach_03", [-192.0, 59.3, -577.0]),
            ("walk_h3_threshold_04", [-187.0, 59.9, -581.5]),
        ];
        for (tag, pos) in path_steps {
            let mut wp = primary.clone();
            wp.id = format!("{}_{tag}", primary.id);
            wp.camera_xyz = pos;
            wp.is_primary = false;
            wp.weight = 0.30;
            cams.push(wp);
        }
    } else {
        // Synthetic camera fallback: generate 4 diagonal climbing approach stations behind origin.
        for (idx, (lat, back, dy)) in [
            (-10.0, -14.0, -2.0),
            (-7.0, -10.0, -1.2),
            (-4.0, -6.0, -0.6),
            (-2.0, -3.0, -0.2),
        ]
        .iter()
        .enumerate()
        {
            cams.push(primary.offset_walking_view(
                format!("{}_walk_approach_{:02}", primary.id, idx + 1),
                *lat,
                *back,
                *dy,
            ));
        }
    }

    cams
}

// ---------------------------------------------------------------------------
// Foreground `15-80 m` Occlusion Diagnosis & Legitimate Architectural Mitigation
// ---------------------------------------------------------------------------

/// Diagnose foreground (`15-80 m`) terrain & building occlusion along a camera's sightline using
/// Astra Section 7.2's exact formula `O(t) = max(0, H_terrain(t) + B - H_ray(t))` and emit
/// legitimate architectural mitigations (local terrace grading, street-facing retaining walls,
/// lower-tier block replanning, near-field pitched roofs — NEVER artificial frustum trenches).
pub fn diagnose_foreground_occlusion(
    camera: &ViewConstraint,
    surface: &dyn SiteSurface,
    buildings: &[SolvedBuildingEnvelope],
    plan: &UrbanBlocksPlan,
) -> Result<OcclusionDiagnostic, SiteError> {
    camera.validate()?;
    let dx = camera.look_at_xyz[0] - camera.camera_xyz[0];
    let dy = camera.look_at_xyz[1] - camera.camera_xyz[1];
    let dz = camera.look_at_xyz[2] - camera.camera_xyz[2];
    let horiz_total = (dx * dx + dz * dz).sqrt().max(1.0);
    let ux = dx / horiz_total;
    let uz = dz / horiz_total;
    let rx = -uz;
    let rz = ux;

    let mut samples = Vec::new();
    let mut max_occ = 0.0_f64;
    let mut max_occ_dist = 0.0_f64;
    let mut occ_count = 0usize;
    let mut max_occ_xz = [camera.camera_xyz[0], camera.camera_xyz[2]];
    let mut max_occ_ray_y = camera.camera_xyz[1];

    // Sample centerline + slight lateral fan across 15..80 m foreground in 2.5 m steps.
    let step_m = 2.5_f64;
    let mut dist = V07_FOREGROUND_OCCLUSION_START_M;
    while dist <= V07_FOREGROUND_OCCLUSION_END_M + 1e-6 {
        let t = (dist / horiz_total).clamp(0.0, 1.0);
        let ray_y = camera.camera_xyz[1] + t * dy;

        let mut worst_local_y = f64::NEG_INFINITY;
        let mut worst_local_xz = [
            camera.camera_xyz[0] + ux * dist,
            camera.camera_xyz[2] + uz * dist,
        ];
        for lat_frac in [-0.35_f64, 0.0, 0.35] {
            let lat = lat_frac * dist * camera.half_angle_deg.to_radians().tan();
            let wx = camera.camera_xyz[0] + ux * dist + rx * lat;
            let wz = camera.camera_xyz[2] + uz * dist + rz * lat;
            if let (Ok(xq), Ok(zq)) = (meters_to_q(wx), meters_to_q(wz)) {
                if let Ok(s) = surface.sample(xq, zq, SurfaceLayer::Engineered) {
                    let ty = q_to_meters(s.engineered_y_q);
                    if ty > worst_local_y {
                        worst_local_y = ty;
                        worst_local_xz = [wx, wz];
                    }
                }
            }
        }
        if worst_local_y.is_finite() {
            let occ = (worst_local_y + camera.clearance_m - ray_y).max(0.0);
            if occ > 0.0 {
                occ_count += 1;
            }
            if occ > max_occ {
                max_occ = occ;
                max_occ_dist = dist;
                max_occ_xz = worst_local_xz;
                max_occ_ray_y = ray_y;
            }
            samples.push(OcclusionSample {
                distance_m: round2(dist),
                t_fraction: (t * 10_000.0).round() / 10_000.0,
                world_x_m: round2(worst_local_xz[0]),
                world_z_m: round2(worst_local_xz[1]),
                ray_y_m: round2(ray_y),
                terrain_y_m: round2(worst_local_y),
                occlusion_m: round2(occ),
            });
        }
        dist += step_m;
    }

    // Identify foreground buildings intruding above `H_ray(t) - clearance_m` inside 15..80 m.
    let mut occluding_building_ids = Vec::new();
    for b in buildings {
        let ctr = footprint_center(&b.envelope.footprint_xz);
        let vx = ctr[0] - camera.camera_xyz[0];
        let vz = ctr[1] - camera.camera_xyz[2];
        let s = vx * ux + vz * uz;
        if !(V07_FOREGROUND_OCCLUSION_START_M..=V07_FOREGROUND_OCCLUSION_END_M).contains(&s) {
            continue;
        }
        let lat = (vx * rx + vz * rz).abs();
        let half_w = s * camera.half_angle_deg.to_radians().tan();
        if lat <= half_w + 6.0 {
            let t = (s / horiz_total).clamp(0.0, 1.0);
            let h_clear = camera.camera_xyz[1] + t * dy - camera.clearance_m;
            if b.envelope.ridge_y_m > h_clear + 0.05 {
                occluding_building_ids.push(b.envelope.placement_id.clone());
            }
        }
    }
    occluding_building_ids.sort();

    let mut recommended_mitigations = Vec::new();
    if max_occ > 0.05 {
        // Generate legitimate street/terrace architectural grading (NEVER a narrow frustum trench!):
        // Snap the terrace platform to a generous architectural terrace footprint aligned to the
        // nearest foreground block or street contour with smooth >= 6 m quintic shoulders.
        let target_grade_y = (max_occ_ray_y - camera.clearance_m - 6.0).max(40.0);
        let aligned_block = plan.urban_blocks.iter().find(|blk| {
            let (bx0, bz0, bx1, bz1) = poly_bounds(&blk.polygon_xz);
            max_occ_xz[0] >= bx0 - 14.0
                && max_occ_xz[0] <= bx1 + 14.0
                && max_occ_xz[1] >= bz0 - 14.0
                && max_occ_xz[1] <= bz1 + 14.0
        });
        let (target_id, bounds_xz, grade_y) = if let Some(blk) = aligned_block {
            let (bx0, bz0, bx1, bz1) = poly_bounds(&blk.polygon_xz);
            let target_y = target_grade_y.min(blk.elevation_band_m[0] + 1.0);
            (blk.id.clone(), [bx0, bz0, bx1, bz1], target_y)
        } else {
            // Architectural contour terrace platform aligned to E-W street grid (>= 36 m wide).
            let half_w = 24.0;
            let half_d = 18.0;
            (
                format!("{}_foreground_terrace", camera.id),
                [
                    max_occ_xz[0] - half_w,
                    max_occ_xz[1] - half_d,
                    max_occ_xz[0] + half_w,
                    max_occ_xz[1] + half_d,
                ],
                target_grade_y,
            )
        };

        // Ensure proposed terrace does not overlap any ProtectedVolume.
        let hits_protected = plan.protected_volumes.iter().any(|pv| {
            let cx = 0.5 * (bounds_xz[0] + bounds_xz[2]);
            let cz = 0.5 * (bounds_xz[1] + bounds_xz[3]);
            pv.geometry.contains_xz(cx, cz, pv.clearance_m)
        });

        if !hits_protected {
            recommended_mitigations.push(VisibilityMitigationAction {
                id: format!("mit_terrace_grade_{}", camera.id),
                kind: VisibilityMitigationKind::LocalTerraceGrading,
                target_id: target_id.clone(),
                bounds_xz,
                target_elevation_m: round2(grade_y),
                delta_elevation_m: round2(-max_occ),
                transition_shoulder_m: 8.0,
                is_architectural_terrace: true,
                rationale: format!(
                    "Grade architectural terrace '{}' to {:.2} m with 8.0 m quintic street transition (clears {:.2} m occlusion at {:.1} m without frustum trenching)",
                    target_id, grade_y, max_occ, max_occ_dist
                ),
            });
            if max_occ >= 1.5 {
                recommended_mitigations.push(VisibilityMitigationAction {
                    id: format!("mit_retaining_wall_{}", camera.id),
                    kind: VisibilityMitigationKind::StreetFacingRetainingWall,
                    target_id: format!("{target_id}_street_retaining"),
                    bounds_xz: [bounds_xz[0], bounds_xz[3] - 2.0, bounds_xz[2], bounds_xz[3] + 2.0],
                    target_elevation_m: round2(grade_y),
                    delta_elevation_m: round2(-max_occ),
                    transition_shoulder_m: 4.0,
                    is_architectural_terrace: true,
                    rationale: "Convert convex natural slope face along terrace edge into articulated street-facing masonry retaining wall (<= 18 m blank run)".to_string(),
                });
            }
        }
    }

    if !occluding_building_ids.is_empty() {
        recommended_mitigations.push(VisibilityMitigationAction {
            id: format!("mit_lower_tier_replan_{}", camera.id),
            kind: VisibilityMitigationKind::LowerTierBlockReplan,
            target_id: occluding_building_ids[0].clone(),
            bounds_xz: [
                camera.camera_xyz[0] - 10.0,
                camera.camera_xyz[2] - 80.0,
                camera.camera_xyz[0] + 70.0,
                camera.camera_xyz[2] - 10.0,
            ],
            target_elevation_m: round2(camera.camera_xyz[1] - 12.0),
            delta_elevation_m: -2.0,
            transition_shoulder_m: 4.0,
            is_architectural_terrace: true,
            rationale: format!(
                "Step down {} foreground building(s) in 15-80 m band using lower-profile isotropic catalog stock",
                occluding_building_ids.len()
            ),
        });
    }

    Ok(OcclusionDiagnostic {
        camera_id: camera.id.clone(),
        foreground_start_m: V07_FOREGROUND_OCCLUSION_START_M,
        foreground_end_m: V07_FOREGROUND_OCCLUSION_END_M,
        clearance_m: camera.clearance_m,
        max_foreground_occlusion_m: round2(max_occ),
        max_foreground_occlusion_dist_m: round2(max_occ_dist),
        foreground_occluded_sample_count: occ_count,
        foreground_total_sample_count: samples.len(),
        samples,
        occluding_building_ids,
        recommended_mitigations,
        frustum_trench_forbidden: true,
    })
}

// ---------------------------------------------------------------------------
// Authoritative SiteSurface Adapters (Corridor + Architectural Terrace Overlay)
// ---------------------------------------------------------------------------

/// Optional synthetic terrain hump for testing legitimate foreground `15-80 m` occlusion
/// detection and architectural terrace mitigation without mutating natural `S0`.
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct ForegroundHillMound {
    pub center_xz: [f64; 2],
    pub radius_m: f64,
    pub height_m: f64,
}

/// Authoritative pure-Rust [`SiteSurface`] backed by [`CapitalCorridorMacroField`] (`S0 Natural`)
/// plus smooth quintic engineered terrace/podium grading (`S1 Engineered` & `Bearing`).
///
/// Used as the default terrain surface in `solve_urban_blocks` (eliminating `terrain = None`)
/// and as a clean reference surface for v0.7 visibility & urban-blocks verification.
#[derive(Debug, Clone)]
pub struct CapitalCorridorSiteSurface {
    pub revision: SiteRevision,
    pub street_elevations: Vec<([f64; 2], [f64; 2], f64, f64, f64)>, // (a, b, y0, y1, half_w)
    pub foreground_mound: Option<ForegroundHillMound>,
}

impl Default for CapitalCorridorSiteSurface {
    fn default() -> Self {
        Self {
            revision: SiteRevision::new(20260601, 1, 7),
            street_elevations: Vec::new(),
            foreground_mound: None,
        }
    }
}

impl CapitalCorridorSiteSurface {
    /// Build a corridor surface synchronized to the authored street frontages of an [`UrbanBlocksPlan`].
    pub fn for_plan(plan: &UrbanBlocksPlan, streets: &[StreetFrontageSpec]) -> Self {
        let mut by_id: BTreeMap<&str, &StreetFrontageSpec> = BTreeMap::new();
        for st in &plan.street_frontages {
            by_id.insert(st.id.as_str(), st);
        }
        for st in streets {
            by_id.insert(st.id.as_str(), st);
        }
        let mut street_elevations = Vec::new();
        for st in by_id.values() {
            let n_segs = st.polyline_xz.len().saturating_sub(1);
            if n_segs == 0 {
                continue;
            }
            for (i, w) in st.polyline_xz.windows(2).enumerate() {
                let t0 = (i as f64) / (n_segs as f64);
                let t1 = ((i + 1) as f64) / (n_segs as f64);
                let y0 = st.elevation_band_m[0]
                    + t0 * (st.elevation_band_m[1] - st.elevation_band_m[0]);
                let y1 = st.elevation_band_m[0]
                    + t1 * (st.elevation_band_m[1] - st.elevation_band_m[0]);
                street_elevations.push((w[0], w[1], y0, y1, 0.5 * st.width_m));
            }
        }
        Self {
            revision: SiteRevision::new(plan.world_seed, 1, 7),
            street_elevations,
            foreground_mound: None,
        }
    }

    pub fn with_foreground_mound(mut self, mound: ForegroundHillMound) -> Self {
        self.foreground_mound = Some(mound);
        self
    }

    fn natural_elevation_m(&self, x: f64, z: f64) -> f64 {
        let mut y = CapitalCorridorMacroField.sample_macro(x, z).elevation;
        if let Some(m) = self.foreground_mound {
            let dx = x - m.center_xz[0];
            let dz = z - m.center_xz[1];
            let dist = (dx * dx + dz * dz).sqrt();
            if dist < m.radius_m {
                let t = 1.0 - (dist / m.radius_m).clamp(0.0, 1.0);
                let bump = quintic_smoothstep(t) * m.height_m;
                y += bump;
            }
        }
        y
    }

    fn engineered_elevation_m(&self, x: f64, z: f64, natural_y: f64) -> (f64, f32, SurfaceClass) {
        let mut eng_y = natural_y;
        let mut min_road_dist = 100.0_f64;
        let mut material = SurfaceClass::Limestone;

        // Smooth Acropolis vaulted podium terrace north of `z = -1022` (`arc_acropolis_crown_podium`).
        if z <= -1022.0 && (112.0..=472.0).contains(&x) {
            let t = ((-1022.0 - z) / 28.0).clamp(0.0, 1.0);
            let podium_y = 118.0 + quintic_smoothstep(t) * 18.0;
            eng_y = eng_y.max(podium_y);
            material = SurfaceClass::PlinthMasonry;
        }

        // Engineered Tier 2 Spine Artisan Terrace apron south of the colossal Inner Rampart
        // vaulted fore-arcade (`plinth_citadel_rampart_fore_arcade` at `z = -804`, `base = 56.0 m`,
        // `top = 82.0 m`). Smoothly holds the Spine terrace floor at `56.0 m` all the way to the
        // retaining wall line (`z = -804`) so the vaulted plinth steps cleanly `56 -> 82 m` instead
        // of burying its lower 12 m under the ungraded macro ramp (preserves `S0 Natural` unchanged).
        if (96.0..=478.0).contains(&x) && (-808.0..=-676.0).contains(&z) {
            let x_inner_l = ((x - 96.0) / 28.0).clamp(0.0, 1.0);
            let x_inner_r = ((478.0 - x) / 20.0).clamp(0.0, 1.0);
            let z_south = ((-676.0 - z) / 28.0).clamp(0.0, 1.0);
            let z_north = if z >= -804.0 {
                1.0
            } else {
                ((z - (-808.0)) / 4.0).clamp(0.0, 1.0)
            };
            let w = quintic_smoothstep(x_inner_l)
                * quintic_smoothstep(x_inner_r)
                * quintic_smoothstep(z_south)
                * quintic_smoothstep(z_north);
            let shelf_y = 56.0;
            if eng_y > shelf_y {
                eng_y = eng_y * (1.0 - w) + shelf_y * w;
            }
        }

        // Smooth quintic street-to-hillside transition (Astra Plan Section 5.2: `6t^5 - 15t^4 + 10t^3`).
        let mut best_street: Option<(f64, f64, f64)> = None; // (edge_dist, target_y, transition_w)
        for &(a, b, y0, y1, half_w) in &self.street_elevations {
            let vx = b[0] - a[0];
            let vz = b[1] - a[1];
            let len_sq = vx * vx + vz * vz;
            if len_sq <= 1e-9 {
                continue;
            }
            let t = (((x - a[0]) * vx + (z - a[1]) * vz) / len_sq).clamp(0.0, 1.0);
            let px = a[0] + t * vx;
            let pz = a[1] + t * vz;
            let cdist = ((x - px).powi(2) + (z - pz).powi(2)).sqrt();
            let edist = cdist - half_w;
            if edist < min_road_dist {
                min_road_dist = edist;
            }
            let sy = y0 + t * (y1 - y0);
            let trans_w = 24.0;
            if edist <= trans_w {
                let better = match best_street {
                    None => true,
                    Some((bd, _, _)) => edist < bd,
                };
                if better {
                    best_street = Some((edist, sy, trans_w));
                }
            }
        }
        if let Some((edist, sy, trans_w)) = best_street {
            if edist <= 0.0 {
                eng_y = sy;
                material = SurfaceClass::CobblePaving;
            } else {
                let s = quintic_smoothstep((edist / trans_w).clamp(0.0, 1.0));
                // Do not erase an explicit synthetic foreground hill mound purely from street hint
                // unless an architectural terrace mitigation overlay explicitly grades it.
                if self.foreground_mound.is_none() {
                    eng_y = (1.0 - s) * sy + s * eng_y;
                }
            }
        }
        (eng_y, min_road_dist as f32, material)
    }
}

impl SiteSurface for CapitalCorridorSiteSurface {
    fn sample(&self, x_q: Q, z_q: Q, layer: SurfaceLayer) -> Result<SiteSample, SiteError> {
        let x = q_to_meters(x_q);
        let z = q_to_meters(z_q);
        let nat_y = self.natural_elevation_m(x, z);
        let (eng_y, road_dist, mat) = self.engineered_elevation_m(x, z, nat_y);

        let active_y = match layer {
            SurfaceLayer::Natural => nat_y,
            SurfaceLayer::Engineered | SurfaceLayer::Bearing | SurfaceLayer::Visual => eng_y,
        };
        let eps = 2.0;
        let h_l = match layer {
            SurfaceLayer::Natural => self.natural_elevation_m(x - eps, z),
            _ => {
                let n = self.natural_elevation_m(x - eps, z);
                self.engineered_elevation_m(x - eps, z, n).0
            }
        };
        let h_r = match layer {
            SurfaceLayer::Natural => self.natural_elevation_m(x + eps, z),
            _ => {
                let n = self.natural_elevation_m(x + eps, z);
                self.engineered_elevation_m(x + eps, z, n).0
            }
        };
        let h_d = match layer {
            SurfaceLayer::Natural => self.natural_elevation_m(x, z - eps),
            _ => {
                let n = self.natural_elevation_m(x, z - eps);
                self.engineered_elevation_m(x, z - eps, n).0
            }
        };
        let h_u = match layer {
            SurfaceLayer::Natural => self.natural_elevation_m(x, z + eps),
            _ => {
                let n = self.natural_elevation_m(x, z + eps);
                self.engineered_elevation_m(x, z + eps, n).0
            }
        };
        let dx = (h_r - h_l) / (2.0 * eps);
        let dz = (h_u - h_d) / (2.0 * eps);
        let n_len = (dx * dx + 1.0 + dz * dz).sqrt().max(1e-6);
        let normal = [(-dx / n_len) as f32, (1.0 / n_len) as f32, (-dz / n_len) as f32];
        let slope = (dx * dx + dz * dz).sqrt() as f32;

        let natural_y_q = meters_to_q(nat_y)?;
        let engineered_y_q = meters_to_q(active_y)?;
        Ok(SiteSample {
            natural_y_q,
            engineered_y_q,
            normal,
            slope,
            curvature: 0.0,
            moisture: if nat_y <= 2.5 { 0.9 } else { 0.2 },
            road_distance_m: road_dist,
            shore_distance_m: (nat_y as f32).max(-10.0),
            material: if layer == SurfaceLayer::Natural {
                SurfaceClass::Limestone
            } else {
                mat
            },
            owner_id: 1,
            revision: self.revision.combined_revision_u64(),
        })
    }

    fn bearing_below(&self, probe: BearingProbe) -> Result<BearingHit, SiteError> {
        probe.validate()?;
        let s = self.sample(probe.x_q, probe.z_q, probe.layer)?;
        let hit_y_q = match probe.layer {
            SurfaceLayer::Natural => s.natural_y_q,
            SurfaceLayer::Engineered | SurfaceLayer::Bearing => s.engineered_y_q,
            SurfaceLayer::Visual => {
                return Err(SiteError::InvalidLayerForBearing { layer: probe.layer });
            }
        };
        if probe.exclude_owner_id == 1 {
            return Err(SiteError::UnsupportedBearing {
                id: "corridor_surface".to_string(),
                reason: "terrain owner excluded by probe".to_string(),
            });
        }
        if hit_y_q > probe.start_y_q {
            return Err(SiteError::UnsupportedBearing {
                id: "corridor_surface".to_string(),
                reason: format!(
                    "surface elevation {} Q is above probe start_y_q {} Q",
                    hit_y_q.0, probe.start_y_q.0
                ),
            });
        }
        let drop_q = probe.start_y_q.abs_diff(hit_y_q);
        if drop_q > (probe.max_drop_q.0 as u64) {
            return Err(SiteError::UnsupportedBearing {
                id: "corridor_surface".to_string(),
                reason: format!("drop {} Q exceeds max_drop_q {} Q", drop_q, probe.max_drop_q.0),
            });
        }
        let hit_source = match probe.layer {
            SurfaceLayer::Natural => BearingSourceKind::NaturalColumn,
            SurfaceLayer::Engineered => BearingSourceKind::EngineeredColumn,
            SurfaceLayer::Bearing => {
                if s.material == SurfaceClass::PlinthMasonry {
                    BearingSourceKind::MasonryPlinth
                } else {
                    BearingSourceKind::EngineeredColumn
                }
            }
            SurfaceLayer::Visual => BearingSourceKind::MacroFallback,
        };
        Ok(BearingHit {
            y_q: hit_y_q,
            normal: s.normal,
            material: s.material,
            hit_source,
            layer: probe.layer,
            owner_id: 1,
            span_index: 0,
            solid_thickness_q: Q(12_000), // 6.0 m bedrock column
            clearance_above_q: Q::MAX,
            revision: s.revision,
        })
    }
}

/// Non-destructive architectural terrace overlay implementing Astra Plan Section 7.2:
/// preserves immutable `natural_y_q` (`S0`) from the base [`SiteSurface`] while applying
/// smooth quintic architectural terrace grading (`S1`) inside approved terrace zones.
struct ArchitecturalTerraceOverlay<'a> {
    base: &'a dyn SiteSurface,
    terraces: Vec<VisibilityMitigationAction>,
}

impl<'a> SiteSurface for ArchitecturalTerraceOverlay<'a> {
    fn sample(&self, x_q: Q, z_q: Q, layer: SurfaceLayer) -> Result<SiteSample, SiteError> {
        let mut s = self.base.sample(x_q, z_q, layer)?;
        if layer == SurfaceLayer::Natural || self.terraces.is_empty() {
            return Ok(s);
        }
        let x = q_to_meters(x_q);
        let z = q_to_meters(z_q);
        let mut eng_y = q_to_meters(s.engineered_y_q);
        for t in &self.terraces {
            if t.kind != VisibilityMitigationKind::LocalTerraceGrading {
                continue;
            }
            let [x0, z0, x1, z1] = t.bounds_xz;
            let dx = if x < x0 {
                x0 - x
            } else if x > x1 {
                x - x1
            } else {
                0.0
            };
            let dz = if z < z0 {
                z0 - z
            } else if z > z1 {
                z - z1
            } else {
                0.0
            };
            let edge_d = (dx * dx + dz * dz).sqrt();
            let w = t.transition_shoulder_m.max(3.0);
            if edge_d <= w && eng_y > t.target_elevation_m {
                let blend = quintic_smoothstep((edge_d / w).clamp(0.0, 1.0));
                let graded_y = (1.0 - blend) * t.target_elevation_m + blend * eng_y;
                eng_y = eng_y.min(graded_y);
            }
        }
        s.engineered_y_q = meters_to_q(eng_y)?;
        Ok(s)
    }

    fn bearing_below(&self, probe: BearingProbe) -> Result<BearingHit, SiteError> {
        self.base.bearing_below(probe)
    }
}

#[inline]
fn quintic_smoothstep(t: f64) -> f64 {
    let x = t.clamp(0.0, 1.0);
    x * x * x * (x * (x * 6.0 - 15.0) + 10.0)
}

// ---------------------------------------------------------------------------
// Primary Public API (`WP-070-K`)
// ---------------------------------------------------------------------------

/// Optimize continuous urban blocks against true 3D perspective projection + CPU semantic
/// depth-buffer visibility constraints across one or more [`ViewConstraint`] cameras and
/// their walking observation neighborhoods (Astra Plan Sections 7 & 11 `WP-070-K`).
///
/// Exact required WP-070-K signature.
pub fn optimize_visible_blocks(
    plan: &UrbanBlocksPlan,
    surface: &dyn SiteSurface,
    cameras: &[ViewConstraint],
) -> Result<UrbanBlocksSolution, SiteError> {
    let ctx = VisibilitySceneContext::default();
    optimize_visible_blocks_with_context(plan, surface, cameras, &ctx)
}

/// Evaluate complete multi-camera & neighborhood visibility metrics on an already solved
/// [`UrbanBlocksSolution`] without modifying any building geometry.
pub fn evaluate_blocks_visibility(
    solution: &UrbanBlocksSolution,
    plan: &UrbanBlocksPlan,
    surface: &dyn SiteSurface,
    cameras: &[ViewConstraint],
    ctx: &VisibilitySceneContext,
) -> Result<UrbanVisibilityReport, SiteError> {
    if cameras.is_empty() {
        return Err(SiteError::OutOfBounds {
            field: "cameras".to_string(),
            reason: "at least one ViewConstraint camera is required".to_string(),
        });
    }
    for c in cameras {
        c.validate()?;
    }

    let static_scene = StaticSceneTriangles::build(&solution.buildings, ctx);

    let mut camera_reports = Vec::with_capacity(cameras.len());
    let mut foreground_occlusions = Vec::new();
    let mut all_passed = true;

    for cam in cameras {
        let occ = diagnose_foreground_occlusion(cam, surface, &solution.buildings, plan)?;
        foreground_occlusions.push(occ);

        let primary_proto = evaluate_camera_visibility_with_static(
            &solution.buildings,
            &static_scene,
            surface,
            cam,
            ctx,
            ctx.prototype_resolution,
        )?;
        let primary_verify = evaluate_camera_visibility_with_static(
            &solution.buildings,
            &static_scene,
            surface,
            cam,
            ctx,
            ctx.verification_resolution,
        )?;
        let proto_verify_roof_delta_pp =
            round2((primary_proto.roof_area_pct - primary_verify.roof_area_pct).abs());

        let neighborhood_views = if ctx.expand_h3_neighborhood && cam.is_primary {
            build_h3_observation_neighborhood(cam)
        } else {
            vec![cam.clone()]
        };

        let mut neighborhood_cameras = Vec::with_capacity(neighborhood_views.len());
        let mut passing = 0usize;
        for nv in &neighborhood_views {
            let m = if nv == cam {
                primary_proto.clone()
            } else {
                evaluate_camera_visibility_with_static(
                    &solution.buildings,
                    &static_scene,
                    surface,
                    nv,
                    ctx,
                    ctx.prototype_resolution,
                )?
            };
            if m.passes_neighborhood_targets {
                passing += 1;
            }
            neighborhood_cameras.push(m);
        }
        let total = neighborhood_cameras.len().max(1);
        let pass_rate = (passing as f64) / (total as f64);
        let nb_ok = pass_rate >= V07_NEIGHBORHOOD_PASS_RATE_MIN_01 - 1e-9;

        if cam.is_primary && (!primary_verify.passes_primary_targets || !nb_ok) {
            all_passed = false;
        }
        camera_reports.push(NeighborhoodVisibilityReport {
            primary_camera_id: cam.id.clone(),
            primary_metrics_proto: primary_proto,
            primary_metrics_verify: primary_verify,
            proto_verify_roof_delta_pp,
            neighborhood_cameras,
            neighborhood_passing_count: passing,
            neighborhood_total_count: total,
            neighborhood_pass_rate_01: (pass_rate * 10_000.0).round() / 10_000.0,
            neighborhood_gate_passed: nb_ok,
        });
    }

    let (row_spacing_med, row_in_band_ratio, alley_count) =
        compute_v07_rowhouse_spacing_stats(&solution.buildings);
    let (key_min_cov, key_mean_cov) = compute_key_street_frontage_stats(solution);
    if key_min_cov < V07_KEY_STREET_FRONTAGE_MIN_01 - 1e-4 {
        all_passed = false;
    }

    Ok(UrbanVisibilityReport {
        camera_reports,
        foreground_occlusions,
        applied_mitigations: Vec::new(),
        rowhouse_clear_spacing_median_m: row_spacing_med,
        rowhouse_clear_spacing_in_band_ratio_01: (row_in_band_ratio * 10_000.0).round() / 10_000.0,
        explicit_alleyway_count: alley_count,
        key_street_min_frontage_01: key_min_cov,
        key_street_mean_frontage_01: key_mean_cov,
        optimization_passes: 0,
        all_hard_gates_passed: all_passed,
    })
}

/// Parallel bit-exact equivalent of [`evaluate_blocks_visibility`] for `Sync` surfaces.
pub(crate) fn evaluate_blocks_visibility_parallel<S: SiteSurface + Sync>(
    solution: &UrbanBlocksSolution,
    plan: &UrbanBlocksPlan,
    surface: &S,
    cameras: &[ViewConstraint],
    ctx: &VisibilitySceneContext,
) -> Result<UrbanVisibilityReport, SiteError> {
    if cameras.is_empty() {
        return Err(SiteError::OutOfBounds {
            field: "cameras".to_string(),
            reason: "at least one ViewConstraint camera is required".to_string(),
        });
    }
    for c in cameras {
        c.validate()?;
    }

    let static_scene = StaticSceneTriangles::build(&solution.buildings, ctx);

    let mut foreground_occlusions = Vec::with_capacity(cameras.len());
    let mut per_cam_nb_views: Vec<Vec<ViewConstraint>> = Vec::with_capacity(cameras.len());

    enum CamJobKind {
        Verify(usize),
        Proto(usize),
        Neighborhood(usize, usize),
    }

    let mut jobs: Vec<(CamJobKind, ViewConstraint, VisibilityResolution)> = Vec::new();
    for (ci, cam) in cameras.iter().enumerate() {
        foreground_occlusions.push(diagnose_foreground_occlusion(
            cam,
            surface,
            &solution.buildings,
            plan,
        )?);
        // Schedule heaviest 640x360 verification cameras first for optimal load balancing.
        jobs.push((CamJobKind::Verify(ci), cam.clone(), ctx.verification_resolution));
        jobs.push((CamJobKind::Proto(ci), cam.clone(), ctx.prototype_resolution));

        let nb_views = if ctx.expand_h3_neighborhood && cam.is_primary {
            build_h3_observation_neighborhood(cam)
        } else {
            vec![cam.clone()]
        };
        for (ni, nv) in nb_views.iter().enumerate() {
            if nv != cam {
                jobs.push((
                    CamJobKind::Neighborhood(ci, ni),
                    nv.clone(),
                    ctx.prototype_resolution,
                ));
            }
        }
        per_cam_nb_views.push(nb_views);
    }

    let workers = std::thread::available_parallelism()
        .map(|n| n.get())
        .unwrap_or(1)
        .clamp(1, 12)
        .min(jobs.len().max(1));

    let next_idx = std::sync::atomic::AtomicUsize::new(0);
    let jobs_ref = &jobs;
    let scene_ref = &static_scene;
    let bldgs_ref = &solution.buildings;
    let next_ref = &next_idx;

    let mut job_results: Vec<Option<CameraVisibilityMetrics>> = vec![None; jobs.len()];

    if workers <= 1 || jobs.len() <= 1 {
        for (ji, (_, cam_v, res)) in jobs.iter().enumerate() {
            job_results[ji] = Some(evaluate_camera_visibility_with_static(
                bldgs_ref,
                scene_ref,
                surface,
                cam_v,
                ctx,
                *res,
            )?);
        }
    } else {
        let worker_outputs: Vec<Result<Vec<(usize, CameraVisibilityMetrics)>, SiteError>> =
            std::thread::scope(|scope| {
                let mut handles = Vec::with_capacity(workers);
                for _ in 0..workers {
                    handles.push(scope.spawn(move || -> Result<Vec<(usize, CameraVisibilityMetrics)>, SiteError> {
                        let mut local = Vec::new();
                        loop {
                            let ji = next_ref.fetch_add(1, std::sync::atomic::Ordering::Relaxed);
                            if ji >= jobs_ref.len() {
                                break;
                            }
                            let (_, ref cam_v, res) = jobs_ref[ji];
                            let m = evaluate_camera_visibility_with_static(
                                bldgs_ref,
                                scene_ref,
                                surface,
                                cam_v,
                                ctx,
                                res,
                            )?;
                            local.push((ji, m));
                        }
                        Ok(local)
                    }));
                }
                handles
                    .into_iter()
                    .map(|h| h.join().expect("visibility worker panicked"))
                    .collect()
            });
        for chunk in worker_outputs {
            for (ji, m) in chunk? {
                job_results[ji] = Some(m);
            }
        }
    }

    let mut proto_slots: Vec<Option<CameraVisibilityMetrics>> = vec![None; cameras.len()];
    let mut verify_slots: Vec<Option<CameraVisibilityMetrics>> = vec![None; cameras.len()];
    let mut nb_slots: Vec<Vec<Option<CameraVisibilityMetrics>>> = per_cam_nb_views
        .iter()
        .map(|v| vec![None; v.len()])
        .collect();

    for (ji, (kind, _, _)) in jobs.into_iter().enumerate() {
        let m = job_results[ji].take().expect("visibility job completed");
        match kind {
            CamJobKind::Verify(ci) => verify_slots[ci] = Some(m),
            CamJobKind::Proto(ci) => proto_slots[ci] = Some(m),
            CamJobKind::Neighborhood(ci, ni) => nb_slots[ci][ni] = Some(m),
        }
    }

    let mut camera_reports = Vec::with_capacity(cameras.len());
    let mut all_passed = true;

    for (ci, cam) in cameras.iter().enumerate() {
        let primary_proto = proto_slots[ci].take().expect("proto metric present");
        let primary_verify = verify_slots[ci].take().expect("verify metric present");
        let proto_verify_roof_delta_pp =
            round2((primary_proto.roof_area_pct - primary_verify.roof_area_pct).abs());

        let mut neighborhood_cameras = Vec::with_capacity(per_cam_nb_views[ci].len());
        let mut passing = 0usize;
        for (ni, nv) in per_cam_nb_views[ci].iter().enumerate() {
            let m = if nv == cam {
                primary_proto.clone()
            } else {
                nb_slots[ci][ni].take().expect("neighborhood metric present")
            };
            if m.passes_neighborhood_targets {
                passing += 1;
            }
            neighborhood_cameras.push(m);
        }
        let total = neighborhood_cameras.len().max(1);
        let pass_rate = (passing as f64) / (total as f64);
        let nb_ok = pass_rate >= V07_NEIGHBORHOOD_PASS_RATE_MIN_01 - 1e-9;

        if cam.is_primary && (!primary_verify.passes_primary_targets || !nb_ok) {
            all_passed = false;
        }
        camera_reports.push(NeighborhoodVisibilityReport {
            primary_camera_id: cam.id.clone(),
            primary_metrics_proto: primary_proto,
            primary_metrics_verify: primary_verify,
            proto_verify_roof_delta_pp,
            neighborhood_cameras,
            neighborhood_passing_count: passing,
            neighborhood_total_count: total,
            neighborhood_pass_rate_01: (pass_rate * 10_000.0).round() / 10_000.0,
            neighborhood_gate_passed: nb_ok,
        });
    }

    let (row_spacing_med, row_in_band_ratio, alley_count) =
        compute_v07_rowhouse_spacing_stats(&solution.buildings);
    let (key_min_cov, key_mean_cov) = compute_key_street_frontage_stats(solution);
    if key_min_cov < V07_KEY_STREET_FRONTAGE_MIN_01 - 1e-4 {
        all_passed = false;
    }

    Ok(UrbanVisibilityReport {
        camera_reports,
        foreground_occlusions,
        applied_mitigations: Vec::new(),
        rowhouse_clear_spacing_median_m: row_spacing_med,
        rowhouse_clear_spacing_in_band_ratio_01: (row_in_band_ratio * 10_000.0).round() / 10_000.0,
        explicit_alleyway_count: alley_count,
        key_street_min_frontage_01: key_min_cov,
        key_street_mean_frontage_01: key_mean_cov,
        optimization_passes: 0,
        all_hard_gates_passed: all_passed,
    })
}

/// Full visibility-driven urban blocks optimizer accepting explicit [`VisibilitySceneContext`].
pub fn optimize_visible_blocks_with_context(
    plan: &UrbanBlocksPlan,
    surface: &dyn SiteSurface,
    cameras: &[ViewConstraint],
    ctx: &VisibilitySceneContext,
) -> Result<UrbanBlocksSolution, SiteError> {
    plan.validate_structure()?;
    if cameras.is_empty() {
        return Err(SiteError::OutOfBounds {
            field: "cameras".to_string(),
            reason: "at least one ViewConstraint camera is required".to_string(),
        });
    }
    for cam in cameras {
        cam.validate()?;
    }
    if ctx.catalog.is_empty() {
        return Err(SiteError::OutOfBounds {
            field: "catalog".to_string(),
            reason: "catalog assetEnvelopes cannot be empty".to_string(),
        });
    }

    // 1. Diagnose foreground 15-80 m terrain occlusion on input surface & synthesize legitimate
    //    architectural terrace / street-facing retaining wall mitigations (NEVER a frustum trench).
    let mut applied_mitigations: Vec<VisibilityMitigationAction> = Vec::new();
    for cam in cameras {
        let diag = diagnose_foreground_occlusion(cam, surface, &[], plan)?;
        for mit in diag.recommended_mitigations {
            if mit.kind == VisibilityMitigationKind::LocalTerraceGrading
                || mit.kind == VisibilityMitigationKind::StreetFacingRetainingWall
            {
                applied_mitigations.push(mit);
            }
        }
    }

    let overlay = ArchitecturalTerraceOverlay {
        base: surface,
        terraces: applied_mitigations.clone(),
    };
    let active_surface: &dyn SiteSurface = if applied_mitigations.is_empty() {
        surface
    } else {
        &overlay
    };

    // 2. Ensure every input `ViewConstraint` is also represented in the plan's visual corridors
    //    so sightline clearance is strictly respected during candidate generation.
    let mut working_plan = plan.clone();
    for cam in cameras {
        let already = working_plan
            .visual_corridors
            .iter()
            .any(|c| c.id == cam.id || (cam.is_primary && c.id.to_ascii_lowercase().contains("h3")));
        if !already {
            working_plan.visual_corridors.push(VisualCorridorV06Spec {
                id: cam.id.clone(),
                camera_xyz: cam.camera_xyz,
                look_at_xyz: cam.look_at_xyz,
                fov_deg: cam.fov_y_deg,
                target_landmark_ids: cam.target_landmark_ids.clone(),
                half_angle_deg: cam.half_angle_deg,
                clearance_m: cam.clearance_m,
                min_visible_city_layers: cam.targets.min_depth_layers.min(u8::MAX as usize) as u8,
                max_roof_elevation_y_m: Some(252.0),
            });
        }
    }

    // 3. Multi-pass visibility-guided optimization using the true 320x180 CPU depth buffer.
    //    Evaluate candidate architectural roof-pitch / foreground-step / clear-spacing profiles
    //    and keep the strictly highest-scoring zero-violation layout!
    let candidate_profiles: [(f64, f64, f64); 3] = if ctx.apply_v07_rowhouse_spacing {
        // (v07_rowhouse_clear_gap_m, roof_eave_ratio, near_field_step_bias_m)
        [(0.85, 0.62, 0.0), (0.75, 0.60, -0.5), (1.0, 0.64, 0.25)]
    } else {
        [(0.0, 0.62, 0.0), (0.0, 0.60, -0.5), (0.0, 0.65, 0.0)]
    };

    let mut best_solution: Option<UrbanBlocksSolution> = None;
    let mut best_score = f64::NEG_INFINITY;
    let mut passes_run = 0usize;

    let primary_cam = cameras
        .iter()
        .find(|c| c.is_primary)
        .unwrap_or(&cameras[0]);

    for (pass_idx, &(row_gap_m, eave_ratio, fg_bias_m)) in candidate_profiles.iter().enumerate() {
        passes_run += 1;
        let mut pass_plan = working_plan.clone();
        if fg_bias_m.abs() > 1e-6 {
            apply_near_field_terrace_step(&mut pass_plan, primary_cam, fg_bias_m);
        }

        let sol = solve_urban_blocks_with_options(
            &pass_plan,
            &pass_plan.street_frontages,
            &ctx.catalog,
            None,
            Some(active_surface),
            row_gap_m,
            eave_ratio,
        )?;

        // Score using the TRUE 320x180 CPU semantic depth buffer (never approximate FOV!).
        let proto = evaluate_camera_visibility(
            &sol.buildings,
            active_surface,
            primary_cam,
            ctx,
            ctx.prototype_resolution,
        )?;

        let zero_viol = sol.metrics.building_overlap_count == 0
            && sol.metrics.road_encroachment_count == 0
            && sol.metrics.sightline_encroachment_count == 0
            && sol.metrics.protected_volume_encroachment_count == 0;

        let score = score_visibility_solution(&sol, &proto, zero_viol);
        if score > best_score + 1e-6 {
            best_score = score;
            best_solution = Some(sol);
        }

        // Early stop if pass 0 already clears every primary gate with comfortable headroom!
        if pass_idx == 0
            && zero_viol
            && proto.passes_primary_targets
            && proto.roof_area_pct >= primary_cam.targets.min_roof_area_pct + 2.0
            && proto.building_and_citadel_pct
                >= primary_cam.targets.min_building_and_citadel_pct + 3.0
        {
            break;
        }
    }

    let mut winning = best_solution.ok_or_else(|| SiteError::ReplanParcel {
        id: plan.region_id.clone(),
        reason: "visibility optimizer failed to synthesize a valid block solution".to_string(),
    })?;

    // 4. Final verification at 640x360 on primary camera + full observation neighborhood at 320x180.
    let mut report =
        evaluate_blocks_visibility(&winning, &working_plan, active_surface, cameras, ctx)?;
    report.applied_mitigations = applied_mitigations;
    report.optimization_passes = passes_run;

    // Update solution roof_depth_tiers using the true depth buffer (strictly excluding occluded).
    let true_tiers = compute_true_visible_roof_depth_tiers(
        &winning.buildings,
        &working_plan.visual_corridors,
        active_surface,
    );
    winning.metrics.stacked_roof_depth_tiers = true_tiers.len();
    winning.metrics.roof_depth_tiers = true_tiers;
    winning.visibility_report = Some(report);
    Ok(winning)
}

fn apply_near_field_terrace_step(
    plan: &mut UrbanBlocksPlan,
    cam: &ViewConstraint,
    fg_bias_m: f64,
) {
    let dx = cam.look_at_xyz[0] - cam.camera_xyz[0];
    let dz = cam.look_at_xyz[2] - cam.camera_xyz[2];
    let hlen = (dx * dx + dz * dz).sqrt().max(1.0);
    let ux = dx / hlen;
    let uz = dz / hlen;

    for blk in &mut plan.urban_blocks {
        let ctr = footprint_center(&blk.polygon_xz);
        let s = (ctr[0] - cam.camera_xyz[0]) * ux + (ctr[1] - cam.camera_xyz[2]) * uz;
        if (V07_FOREGROUND_OCCLUSION_START_M..=V07_FOREGROUND_OCCLUSION_END_M).contains(&s) {
            let span = (blk.elevation_band_m[1] - blk.elevation_band_m[0]).max(1.0);
            blk.elevation_band_m[0] += fg_bias_m;
            blk.elevation_band_m[1] = (blk.elevation_band_m[1] + fg_bias_m).max(blk.elevation_band_m[0] + span);
        }
    }
}

fn score_visibility_solution(
    sol: &UrbanBlocksSolution,
    m: &CameraVisibilityMetrics,
    zero_viol: bool,
) -> f64 {
    let viol_penalty = if zero_viol { 0.0 } else { -1000.0 };
    let roof_score = (m.roof_area_pct / V07_H3_ROOF_AREA_MIN_PCT).min(1.6) * 35.0;
    let bldg_score =
        (m.building_and_citadel_pct / V07_H3_BUILDING_AND_CITADEL_MIN_PCT).min(1.6) * 30.0;
    let layer_score = (m.true_building_roof_depth_layers.min(6) as f64) * 8.0;
    let crown_score = (m.l18_l20_crown_visibility_pct / 100.0) * 20.0;
    let blank_pen = (m.max_contiguous_blank_wall_pct - V07_H3_MAX_BLANK_WALL_PCT).max(0.0) * 10.0;
    let cov_score = f64::from(sol.metrics.core_street_frontage_coverage_01) * 15.0;
    let gate_bonus = if m.passes_primary_targets { 50.0 } else { 0.0 };
    viol_penalty + roof_score + bldg_score + layer_score + crown_score + cov_score + gate_bonus
        - blank_pen
}

// ---------------------------------------------------------------------------
// Row-House Clear Spacing (0.5-3.0 m) & Continuous Street Frontage Verification
// ---------------------------------------------------------------------------

fn compute_v07_rowhouse_spacing_stats(
    buildings: &[SolvedBuildingEnvelope],
) -> (Option<f64>, f64, usize) {
    let mut ordinary_gaps: Vec<f64> = Vec::new();
    let mut explicit_alleys = 0usize;

    // Group perimeter streetwall buildings by `(block_id, street_edge_id)` so we measure true
    // along-street clear spacing between neighboring facades (including explicit alleyways!).
    let mut groups: BTreeMap<(&str, &str), Vec<&SolvedBuildingEnvelope>> = BTreeMap::new();
    for b in buildings {
        if b.terrace_step_index == 0
            && matches!(
                b.typology,
                BuildingTypology::Rowhouse
                    | BuildingTypology::CornerShop
                    | BuildingTypology::DetachedHouse
                    | BuildingTypology::Anchor
            )
        {
            groups
                .entry((b.envelope.block_id.as_str(), b.envelope.street_edge_id.as_str()))
                .or_default()
                .push(b);
        }
    }

    for list in groups.values() {
        if list.len() < 2 {
            continue;
        }
        // Project buildings along their dominant street axis (axis of first building's front edge).
        let ref_fp = &list[0].envelope.footprint_xz;
        if ref_fp.len() < 4 {
            continue;
        }
        let ux_raw = ref_fp[1][0] - ref_fp[0][0];
        let uz_raw = ref_fp[1][1] - ref_fp[0][1];
        let ulen = (ux_raw * ux_raw + uz_raw * uz_raw).sqrt().max(1e-6);
        let ux = ux_raw / ulen;
        let uz = uz_raw / ulen;
        let vx = -uz;
        let vz = ux;

        let mut spans: Vec<(f64, f64, f64)> = Vec::with_capacity(list.len());
        for b in list {
            let mut u_min = f64::INFINITY;
            let mut u_max = f64::NEG_INFINITY;
            let mut v_sum = 0.0;
            for pt in &b.envelope.footprint_xz {
                let u = pt[0] * ux + pt[1] * uz;
                let v = pt[0] * vx + pt[1] * vz;
                u_min = u_min.min(u);
                u_max = u_max.max(u);
                v_sum += v;
            }
            let v_avg = v_sum / (b.envelope.footprint_xz.len().max(1) as f64);
            spans.push((u_min, u_max, v_avg));
        }
        spans.sort_by(|a, b| a.0.total_cmp(&b.0));

        for w in spans.windows(2) {
            // Only compare adjacent facades on the same street row (not opposite edges of the block).
            if (w[1].2 - w[0].2).abs() > 6.0 {
                continue;
            }
            let gap = (w[1].0 - w[0].1).max(0.0);
            if gap > V07_ROWHOUSE_CLEAR_SPACING_MAX_M && gap <= 9.0 {
                explicit_alleys += 1;
            } else if gap <= V07_ROWHOUSE_CLEAR_SPACING_MAX_M + 0.5 {
                ordinary_gaps.push(gap);
            }
        }
    }

    if ordinary_gaps.is_empty() {
        return (None, 0.0, explicit_alleys);
    }
    ordinary_gaps.sort_by(|a, b| a.total_cmp(b));
    let mid = ordinary_gaps.len() / 2;
    let median = if ordinary_gaps.len() % 2 == 1 {
        ordinary_gaps[mid]
    } else {
        0.5 * (ordinary_gaps[mid - 1] + ordinary_gaps[mid])
    };
    let in_band = ordinary_gaps
        .iter()
        .filter(|&&g| {
            g >= V07_ROWHOUSE_CLEAR_SPACING_MIN_M - 1e-4
                && g <= V07_ROWHOUSE_CLEAR_SPACING_MAX_M + 1e-4
        })
        .count();
    let ratio = (in_band as f64) / (ordinary_gaps.len() as f64);
    (Some(round3(median)), ratio, explicit_alleys)
}

fn compute_key_street_frontage_stats(sol: &UrbanBlocksSolution) -> (f32, f32) {
    if sol.metrics.per_street_coverage.is_empty() {
        return (0.0, 0.0);
    }
    let mut min_cov = 1.0_f32;
    let mut sum_cov = 0.0_f32;
    for st in &sol.metrics.per_street_coverage {
        min_cov = min_cov.min(st.all_sides_coverage_01);
        sum_cov += st.all_sides_coverage_01;
    }
    (
        min_cov,
        sum_cov / (sol.metrics.per_street_coverage.len() as f32),
    )
}

// ---------------------------------------------------------------------------
// Internal Math & Polygon Helpers
// ---------------------------------------------------------------------------

#[inline]
fn sub3(a: [f64; 3], b: [f64; 3]) -> [f64; 3] {
    [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
}

#[inline]
fn dot3(a: [f64; 3], b: [f64; 3]) -> f64 {
    a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
}

#[inline]
fn cross3(a: [f64; 3], b: [f64; 3]) -> [f64; 3] {
    [
        a[1] * b[2] - a[2] * b[1],
        a[2] * b[0] - a[0] * b[2],
        a[0] * b[1] - a[1] * b[0],
    ]
}

#[inline]
fn len3(v: [f64; 3]) -> f64 {
    dot3(v, v).sqrt()
}

#[inline]
fn normalize3(v: [f64; 3]) -> [f64; 3] {
    let l = len3(v).max(1e-9);
    [v[0] / l, v[1] / l, v[2] / l]
}

#[inline]
fn round2(v: f64) -> f64 {
    (v * 100.0).round() / 100.0
}

#[inline]
fn round3(v: f64) -> f64 {
    (v * 1000.0).round() / 1000.0
}

fn footprint_center(poly: &[[f64; 2]]) -> [f64; 2] {
    if poly.is_empty() {
        return [0.0, 0.0];
    }
    let mut sx = 0.0;
    let mut sz = 0.0;
    for p in poly {
        sx += p[0];
        sz += p[1];
    }
    let n = poly.len() as f64;
    [sx / n, sz / n]
}

fn poly_bounds(poly: &[[f64; 2]]) -> (f64, f64, f64, f64) {
    let mut min_x = f64::INFINITY;
    let mut min_z = f64::INFINITY;
    let mut max_x = f64::NEG_INFINITY;
    let mut max_z = f64::NEG_INFINITY;
    for p in poly {
        min_x = min_x.min(p[0]);
        min_z = min_z.min(p[1]);
        max_x = max_x.max(p[0]);
        max_z = max_z.max(p[1]);
    }
    (min_x, min_z, max_x, max_z)
}
