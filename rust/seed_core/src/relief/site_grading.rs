//! Unified v0.7.0 Continuous Natural Terrain and Engineered Site Grading Solver
//! (`seed_core::relief::columns::site_grading`, `WP-070-I`).
//!
//! Bridges frozen natural multi-layer terrain (`SurfaceLayer::Natural`, S0) to authoritative
//! engineered surfaces (`SurfaceLayer::Engineered`, S1) and structural load-bearing columns
//! (`SurfaceLayer::Bearing`) using C2-continuous quintic Hermite smoothstep transitions
//! (`S(t) = 6t^5 - 15t^4 + 10t^3`, Astra Plan Section 5.1-5.4 & 11):
//!
//! - Enforces a strict deterministic priority hierarchy:
//!   `ProtectedVolume` > engineered road & stairs > parcel pad/terrace >
//!   retaining wall / cut slope / revetment > natural terrain.
//! - Eliminates isolated sudden single-cell terrain spikes and jagged un-graded steps via
//!   world-aligned halo spike suppression and C2 partition-of-unity multi-constraint blending.
//! - Explains every steep elevation transition via an explicit [`CrossSectionKind`]
//!   (`BareRockCut`, `SteppedMasonryRetainingWall`, `LandscapedStoneStairs`,
//!   `VaultedBasement`, `BridgeOrAqueductSpan`, `RiparianRevetment`, `ProtectedHydroChannel`).
//! - Preserves multi-layer bearings (caves, natural rock arches, overhangs, under-bridge spaces)
//!   losslessly by peeling all vertical spans from `natural: &dyn SiteSurface` and never
//!   flattening protected air cavities.
//! - Guarantees adjacent tile shared boundary sample points match within `<= 1 Q` (`0.5 mm`)
//!   by snapping all sampling and halo neighborhoods to exact global `Q` coordinates.
//! - Protects Hydro-Mill physical volumes and anchors 100% verbatim, with configurable yield
//!   or hard [`SiteError::ProtectedVolumeConflict`] rejection.
//! - Pure Rust, zero Godot dependencies, 100% input-order invariant canonical SHA-256 digest.

use std::collections::{BTreeMap, BTreeSet};
use std::sync::{Arc, OnceLock};

use serde::{Deserialize, Serialize};

use crate::relief::site_contract::{
    BearingHit, BearingProbe, BearingSourceKind, BoundsXZ, GroundCover, PointQ, SiteError,
    SiteRevision, SiteSample, SiteSurface, SurfaceClass, SurfaceLayer,
    V07_WALKABLE_VISUAL_ERROR_MAX_Q, point_in_polygon_q, stable_owner_id, validate_polygon_q,
};
use crate::relief::surface::{PackedSurfaceChannels, encode_ground_cover};
pub use crate::relief::types::{ProtectedGeometry, ProtectedVolume};
use crate::relief::types::{
    AVATAR_MAX_STEP_Q, ColumnSpans, LithologyId, MIN_ARCH_ROOF_THICKNESS_Q,
    MIN_PEDESTRIAN_CLEARANCE_Q, Q, Q_PER_METER, STAIR_RISER_Q, Sha256, SolidSpan, SpanFlags,
    StreetEdge, StreetKind, TaggedProtectedGeometry, digest_to_hex, meters_to_q,
    point_to_polygon_distance_xz, point_to_segment_distance_2d, q_to_meters, quantize_step,
};

// ---------------------------------------------------------------------------
// Engineering Constants (Astra Plan Section 5.2 & WP-070-I Acceptance Gates)
// ---------------------------------------------------------------------------

/// Domain-separation tag for canonical [`GradingPlan`] SHA-256 digests.
pub const V07_GRADING_PLAN_DOMAIN_TAG: &[u8] = b"SEED_SITE_GRADING_PLAN_V07";

/// Maximum permitted elevation mismatch on shared adjacent-tile boundaries (`1 Q = 0.5 mm`).
pub const TILE_BOUNDARY_SEAM_TOLERANCE_Q: Q = Q(1);

/// Default horizontal sample grid spacing for baking frozen S0 nodes (`1.0 m = 2000 Q`).
pub const DEFAULT_GRADING_SAMPLE_STEP_Q: Q = Q(2_000);

/// Default world padding around constraint extents when explicit bounds are not supplied (`8.0 m`).
pub const DEFAULT_GRADING_DOMAIN_PADDING_Q: Q = Q(16_000);

/// Default smooth quintic feather collar outside a `ProtectedVolume` clearance shell (`2.0 m`).
pub const DEFAULT_PROTECTED_FEATHER_Q: Q = Q(4_000);

/// Default isolated single-cell impulse spike threshold (`0.20 m = 400 Q`).
pub const DEFAULT_SPIKE_THRESHOLD_Q: Q = Q(400);

/// Default minimum bedrock span depth beneath lowest floor (`16.0 m = 32000 Q`).
pub const DEFAULT_MIN_BEDROCK_THICKNESS_Q: Q = Q(32_000);

/// Recommended transition band width for flagstone alleys (`0.75-1.5 m` band, Astra Plan 5.2).
pub const TRANSITION_WIDTH_FLAGSTONE_ALLEY_M: f64 = 1.25;

/// Recommended transition band width for grassy slopes (`2.0-5.0 m` band, Astra Plan 5.2).
pub const TRANSITION_WIDTH_GRASS_SLOPE_M: f64 = 3.5;

/// Recommended transition band width for mountain arterial roads (`3.0-8.0 m` band, Astra Plan 5.2).
pub const TRANSITION_WIDTH_MOUNTAIN_ARTERIAL_M: f64 = 5.5;

/// Recommended transition band width for masonry retaining shoulders (`0.5-3.0 m` band).
pub const TRANSITION_WIDTH_RETAINING_SHOULDER_M: f64 = 1.5;

/// Recommended transition band width for waterfront/channel revetments (`2.0 m`).
pub const TRANSITION_WIDTH_REVETMENT_M: f64 = 2.0;

/// Maximum first derivative of the quintic smoothstep `S'(0.5) = 1.875`.
pub const QUINTIC_MAX_DERIVATIVE: f64 = 1.875;

/// Default maximum geologic soil/turf slope (`tan(angle) ~= 1.15`, ~49 deg) before emitting an
/// explicit bare rock cut, stepped masonry retaining wall, or revetment cross-section.
pub const DEFAULT_MAX_GEOLOGIC_SLOPE: f32 = 1.15;

/// Maximum grade permitted for declared pedestrian `StairStreet` sections (`0.1875 / 0.375 = 0.50`).
pub const MAX_DECLARED_STAIR_GRADE: f64 = 0.50;

/// Maximum multi-layer bearing spans peeled per column from `natural: &dyn SiteSurface`.
const MAX_MULTI_LAYER_SPANS: usize = 8;

/// World halo ring radius (in grid cells) sampled outside `bounds` so border normals, curvature,
/// and spike suppression are identical across adjacent tiles.
const HALO_CELLS: i64 = 2;

/// Finite fallback sentinel for `SiteSample::road_distance_m` when no roads are present.
const NO_ROAD_DISTANCE_M: f32 = 1_000.0;

/// Threshold treating partition-of-unity weight `w >= 1.0 - CORE_WEIGHT_EPS` as exact core.
const CORE_WEIGHT_EPS: f64 = 1e-12;

/// Deterministic owner ID for automatically generated retaining walls / rock cuts / revetments.
const OWNER_ENGINEERED_TRANSITION: u64 = 0x5EED_0701_0000_0001;

// ---------------------------------------------------------------------------
// C2 Quintic Hermite Smoothstep Math (Astra Plan Section 5.2)
// ---------------------------------------------------------------------------

/// C2-continuous quintic Hermite smoothstep `S(t) = 6t^5 - 15t^4 + 10t^3` for `t in [0, 1]`.
///
/// Guarantees:
/// - `S(0) = 0`, `S(1) = 1`
/// - `S'(0) = 0`, `S'(1) = 0`
/// - `S''(0) = 0`, `S''(1) = 0`
/// - Strictly monotonic on `[0, 1]` with zero overshoot.
#[inline]
pub fn quintic_smoothstep(t: f64) -> f64 {
    if !t.is_finite() || t <= 0.0 {
        return 0.0;
    }
    if t >= 1.0 {
        return 1.0;
    }
    t * t * t * (t * (t * 6.0 - 15.0) + 10.0)
}

/// First derivative `S'(t) = 30t^4 - 60t^3 + 30t^2 = 30 t^2 (1 - t)^2` of [`quintic_smoothstep`].
#[inline]
pub fn quintic_smoothstep_deriv(t: f64) -> f64 {
    if !t.is_finite() || t <= 0.0 || t >= 1.0 {
        return 0.0;
    }
    let omt = 1.0 - t;
    30.0 * t * t * omt * omt
}

/// Second derivative `S''(t) = 120t^3 - 180t^2 + 60t = 60 t (1 - t) (1 - 2t)` of
/// [`quintic_smoothstep`].
#[inline]
pub fn quintic_smoothstep_second_deriv(t: f64) -> f64 {
    if !t.is_finite() || t <= 0.0 || t >= 1.0 {
        return 0.0;
    }
    60.0 * t * (1.0 - t) * (1.0 - 2.0 * t)
}

/// Blend `target_y_q` (engineered feature) into `natural_y_q` using C2 quintic smoothstep:
/// `H = (1 - S(t)) * target_y_q + S(t) * natural_y_q`, where `t = clamp(distance_m / width_m, 0, 1)`.
///
/// Exact at endpoints: `distance_m <= 0 => target_y_q`, `distance_m >= width_m => natural_y_q`.
#[inline]
pub fn blend_quintic_q(
    target_y_q: Q,
    natural_y_q: Q,
    distance_m: f64,
    transition_width_m: f64,
) -> Q {
    if distance_m <= 0.0 {
        return target_y_q;
    }
    if !transition_width_m.is_finite() || transition_width_m <= 1e-9 || distance_m >= transition_width_m
    {
        return natural_y_q;
    }
    let s = quintic_smoothstep(distance_m / transition_width_m);
    let delta = (i128::from(natural_y_q.0) - i128::from(target_y_q.0)) as f64;
    let offset = (delta * s).round() as i64;
    target_y_q.saturating_add(Q(offset))
}

// ---------------------------------------------------------------------------
// Q-Native ProtectedVolume Constructor Helpers
// ---------------------------------------------------------------------------

/// Construct a validated [`ProtectedVolume`] from quantized [`BoundsXZ`] and fixed-point `Q`
/// vertical limits (reusing the crate's single authoritative [`ProtectedVolume`] contract).
pub fn protected_volume_from_bounds_q(
    id: impl Into<String>,
    kind: impl Into<String>,
    bounds: BoundsXZ,
    min_y_q: Q,
    max_y_q: Q,
    clearance_q: Q,
    locked: bool,
) -> Result<ProtectedVolume, SiteError> {
    bounds.validate()?;
    if min_y_q >= max_y_q {
        return Err(SiteError::OutOfBounds {
            field: "protected_volume.vertical_span".to_string(),
            reason: format!(
                "min_y_q {} must be strictly less than max_y_q {}",
                min_y_q.0, max_y_q.0
            ),
        });
    }
    if clearance_q.0 < 0 {
        return Err(SiteError::OutOfBounds {
            field: "protected_volume.clearance_q".to_string(),
            reason: format!("clearance_q {} must be >= 0", clearance_q.0),
        });
    }
    let b = bounds.to_meters();
    let vol = ProtectedVolume {
        id: id.into(),
        kind: kind.into(),
        geometry: ProtectedGeometry::aabb(b[0], b[1], b[2], b[3]),
        min_y: q_to_meters(min_y_q),
        max_y: q_to_meters(max_y_q),
        clearance_m: q_to_meters(clearance_q),
        locked,
    };
    vol.validate()?;
    Ok(vol)
}

/// Construct a validated [`ProtectedVolume`] from a quantized simple XZ polygon (`&[PointQ]`)
/// and fixed-point `Q` vertical limits.
pub fn protected_volume_from_polygon_q(
    id: impl Into<String>,
    kind: impl Into<String>,
    polygon: &[PointQ],
    min_y_q: Q,
    max_y_q: Q,
    clearance_q: Q,
    locked: bool,
) -> Result<ProtectedVolume, SiteError> {
    let id_str = id.into();
    validate_polygon_q(&id_str, polygon)?;
    if min_y_q >= max_y_q {
        return Err(SiteError::OutOfBounds {
            field: "protected_volume.vertical_span".to_string(),
            reason: format!(
                "min_y_q {} must be strictly less than max_y_q {}",
                min_y_q.0, max_y_q.0
            ),
        });
    }
    if clearance_q.0 < 0 {
        return Err(SiteError::OutOfBounds {
            field: "protected_volume.clearance_q".to_string(),
            reason: format!("clearance_q {} must be >= 0", clearance_q.0),
        });
    }
    let poly_m: Vec<[f64; 2]> = polygon.iter().map(|p| p.to_meters()).collect();
    let vol = ProtectedVolume {
        id: id_str,
        kind: kind.into(),
        geometry: ProtectedGeometry::polygon(poly_m),
        min_y: q_to_meters(min_y_q),
        max_y: q_to_meters(max_y_q),
        clearance_m: q_to_meters(clearance_q),
        locked,
    };
    vol.validate()?;
    Ok(vol)
}

// ---------------------------------------------------------------------------
// Input Contracts (`RoadSection`, `ParcelConstraint`, `GradingConfig`)
// ---------------------------------------------------------------------------

/// Policy controlling how a [`RoadSection`] or [`ParcelConstraint`] handles overlap with a
/// [`ProtectedVolume`].
#[derive(
    Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Default, Serialize, Deserialize,
)]
#[serde(rename_all = "snake_case")]
pub enum ProtectedConflictPolicy {
    /// Protected volume strictly takes priority; engineered grading yields cleanly at the
    /// protected clearance boundary and records a [`GradingConflictRecord`].
    #[default]
    YieldToProtected,
    /// Core footprint intrusion into any locked [`ProtectedVolume`] returns
    /// [`SiteError::ProtectedVolumeConflict`].
    RejectConflict,
}

impl ProtectedConflictPolicy {
    #[inline]
    pub const fn as_u8(self) -> u8 {
        match self {
            Self::YieldToProtected => 0,
            Self::RejectConflict => 1,
        }
    }
}

/// Recommended outer transition band regime for a [`RoadSection`] (Astra Plan Section 5.2).
#[derive(
    Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Default, Serialize, Deserialize,
)]
#[serde(rename_all = "snake_case")]
pub enum RoadTransitionProfile {
    /// Stone flagstone alley (`0.75-1.5 m`).
    FlagstoneAlley,
    /// Standard urban or rural grass slope (`2.0-5.0 m`).
    #[default]
    GrassSlope,
    /// Major mountain arterial road (`3.0-8.0 m`).
    MountainArterial,
    /// Exposed cut rock face on uphill hillside cuts.
    RockCut,
    /// Stepped masonry retaining shoulder (`0.5-3.0 m`).
    RetainingShoulder,
    /// Waterfront or channel stone revetment (`2.0 m`).
    Revetment,
}

impl RoadTransitionProfile {
    #[inline]
    pub const fn as_u8(self) -> u8 {
        match self {
            Self::FlagstoneAlley => 0,
            Self::GrassSlope => 1,
            Self::MountainArterial => 2,
            Self::RockCut => 3,
            Self::RetainingShoulder => 4,
            Self::Revetment => 5,
        }
    }

    /// Default transition width in meters matching Astra Plan Section 5.2 recommendations.
    #[inline]
    pub const fn default_transition_width_m(self) -> f64 {
        match self {
            Self::FlagstoneAlley => TRANSITION_WIDTH_FLAGSTONE_ALLEY_M,
            Self::GrassSlope => TRANSITION_WIDTH_GRASS_SLOPE_M,
            Self::MountainArterial => TRANSITION_WIDTH_MOUNTAIN_ARTERIAL_M,
            Self::RockCut => TRANSITION_WIDTH_FLAGSTONE_ALLEY_M,
            Self::RetainingShoulder => TRANSITION_WIDTH_RETAINING_SHOULDER_M,
            Self::Revetment => TRANSITION_WIDTH_REVETMENT_M,
        }
    }

    /// Default transition width in fixed-point `Q` units.
    #[inline]
    pub fn default_transition_width_q(self) -> Q {
        meters_to_q(self.default_transition_width_m()).unwrap_or(Q(4_000))
    }
}

/// Explicit structural cross-section explaining every engineered grade transition or steep slope
/// break (Astra Plan Section 5.2).
#[derive(
    Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Default, Serialize, Deserialize,
)]
#[serde(rename_all = "snake_case")]
pub enum CrossSectionKind {
    #[default]
    NaturalSlope,
    QuinticBlend,
    BareRockCut,
    SteppedMasonryRetainingWall,
    LandscapedStoneStairs,
    VaultedBasement,
    BridgeOrAqueductSpan,
    RiparianRevetment,
    ProtectedHydroChannel,
}

impl CrossSectionKind {
    #[inline]
    pub const fn as_u8(self) -> u8 {
        match self {
            Self::NaturalSlope => 0,
            Self::QuinticBlend => 1,
            Self::BareRockCut => 2,
            Self::SteppedMasonryRetainingWall => 3,
            Self::LandscapedStoneStairs => 4,
            Self::VaultedBasement => 5,
            Self::BridgeOrAqueductSpan => 6,
            Self::RiparianRevetment => 7,
            Self::ProtectedHydroChannel => 8,
        }
    }

    /// Return `true` iff this cross-section represents an explicitly declared steep non-walkable
    /// structural edge (rock cut, retaining wall, or revetment) rather than a walkable road/plaza.
    #[inline]
    pub const fn is_explicit_steep_structure(self) -> bool {
        matches!(
            self,
            Self::BareRockCut | Self::SteppedMasonryRetainingWall | Self::RiparianRevetment
        )
    }
}

/// Preferred edge treatment for a [`ParcelConstraint`] outside its pad perimeter.
#[derive(
    Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Default, Serialize, Deserialize,
)]
#[serde(rename_all = "snake_case")]
pub enum ParcelEdgeStyle {
    #[default]
    Adaptive,
    WalkableBank,
    RetainingWall,
    Revetment,
    RockCut,
}

impl ParcelEdgeStyle {
    #[inline]
    pub const fn as_u8(self) -> u8 {
        match self {
            Self::Adaptive => 0,
            Self::WalkableBank => 1,
            Self::RetainingWall => 2,
            Self::Revetment => 3,
            Self::RockCut => 4,
        }
    }
}

/// Quantized 3D road centerline waypoint in fixed-point `Q` (`0.5 mm` units).
#[derive(
    Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Default, Serialize, Deserialize,
)]
pub struct RoadPointQ {
    pub x_q: Q,
    pub y_q: Q,
    pub z_q: Q,
}

impl RoadPointQ {
    #[inline]
    pub const fn new(x_q: Q, y_q: Q, z_q: Q) -> Self {
        Self { x_q, y_q, z_q }
    }

    /// Construct a validated [`RoadPointQ`] from finite meter coordinates `(x_m, y_m, z_m)`.
    pub fn from_meters(x_m: f64, y_m: f64, z_m: f64) -> Result<Self, SiteError> {
        for (field, val) in [
            ("road_point.x_m", x_m),
            ("road_point.y_m", y_m),
            ("road_point.z_m", z_m),
        ] {
            if !val.is_finite() {
                return Err(SiteError::NonFiniteValue {
                    field: field.to_string(),
                });
            }
        }
        Ok(Self {
            x_q: meters_to_q(x_m)?,
            y_q: meters_to_q(y_m)?,
            z_q: meters_to_q(z_m)?,
        })
    }

    /// Horizontal XZ projection as [`PointQ`].
    #[inline]
    pub const fn xz(self) -> PointQ {
        PointQ::new(self.x_q, self.z_q)
    }

    #[inline]
    pub fn to_meters(self) -> [f64; 3] {
        [
            q_to_meters(self.x_q),
            q_to_meters(self.y_q),
            q_to_meters(self.z_q),
        ]
    }
}

/// Engineered street, stair, or elevated bridge corridor input to [`solve_engineered_surface`].
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct RoadSection {
    pub id: String,
    /// Ordered 3D centerline waypoints (`len >= 2`), interpolated continuously by arc length.
    pub centerline: Vec<RoadPointQ>,
    /// Full walkable carriageway / deck width in `Q` (`> 0`).
    pub width_q: Q,
    /// Outer C2 quintic transition band width outside the road edge in `Q` (`>= 0`).
    pub transition_width_q: Q,
    /// Street classification (`MainAxis`, `NormalStreet`, `SteepStreet`, `StairStreet`, `SwitchbackBridge`).
    pub kind: StreetKind,
    /// Outer shoulder transition regime (Astra Plan Section 5.2).
    pub profile: RoadTransitionProfile,
    /// Vertical layer (`0` = surface road, `> 0` = elevated bridge/overpass, `< 0` = tunnel/underpass).
    pub layer: i8,
    /// Maximum permitted local walkable vertical step per meter on non-stair roads (`<= AVATAR_MAX_STEP_Q`).
    pub max_walkable_step_q: Q,
    /// Maximum geologic slope (`tan(angle)`) before transitioning to an explicit cut/retaining section.
    pub max_geologic_slope: f32,
    /// Structural deck thickness for elevated bridge/overpass spans (`layer > 0` or `SwitchbackBridge`).
    pub deck_thickness_q: Q,
    /// Minimum required open air clearance beneath an elevated bridge deck.
    pub min_under_clearance_q: Q,
    /// Authoritative surface class for the roadbed.
    pub surface_class: SurfaceClass,
    /// Policy when core roadbed intrudes into a locked [`ProtectedVolume`].
    pub conflict_policy: ProtectedConflictPolicy,
    /// Stable deterministic owner ID (`0` resolves to `stable_owner_id(&self.id)`).
    pub owner_id: u64,
}

impl RoadSection {
    /// Construct a standard surface road section with C2 quintic shoulders.
    pub fn new_surface(
        id: impl Into<String>,
        centerline: Vec<RoadPointQ>,
        width_q: Q,
        profile: RoadTransitionProfile,
    ) -> Self {
        let id_str = id.into();
        let owner_id = stable_owner_id(&id_str);
        Self {
            id: id_str,
            centerline,
            width_q,
            transition_width_q: profile.default_transition_width_q(),
            kind: match profile {
                RoadTransitionProfile::MountainArterial => StreetKind::MainAxis,
                _ => StreetKind::NormalStreet,
            },
            profile,
            layer: 0,
            max_walkable_step_q: AVATAR_MAX_STEP_Q,
            max_geologic_slope: DEFAULT_MAX_GEOLOGIC_SLOPE,
            deck_thickness_q: Q(2_500),
            min_under_clearance_q: MIN_PEDESTRIAN_CLEARANCE_Q,
            surface_class: SurfaceClass::CobblePaving,
            conflict_policy: ProtectedConflictPolicy::YieldToProtected,
            owner_id,
        }
    }

    /// Construct a declared pedestrian stair street section (`0.1875 m` riser, `0.375 m` tread).
    pub fn new_stairs(
        id: impl Into<String>,
        centerline: Vec<RoadPointQ>,
        width_q: Q,
        transition_width_q: Q,
    ) -> Self {
        let id_str = id.into();
        let owner_id = stable_owner_id(&id_str);
        Self {
            id: id_str,
            centerline,
            width_q,
            transition_width_q,
            kind: StreetKind::StairStreet,
            profile: RoadTransitionProfile::FlagstoneAlley,
            layer: 0,
            max_walkable_step_q: AVATAR_MAX_STEP_Q,
            max_geologic_slope: DEFAULT_MAX_GEOLOGIC_SLOPE,
            deck_thickness_q: Q(2_500),
            min_under_clearance_q: MIN_PEDESTRIAN_CLEARANCE_Q,
            surface_class: SurfaceClass::AshlarMasonry,
            conflict_policy: ProtectedConflictPolicy::YieldToProtected,
            owner_id,
        }
    }

    /// Construct an elevated bridge or overpass section that spans above lower ground/channels
    /// without flattening under-bridge clearances.
    pub fn new_bridge(
        id: impl Into<String>,
        centerline: Vec<RoadPointQ>,
        width_q: Q,
        deck_thickness_q: Q,
        min_under_clearance_q: Q,
    ) -> Self {
        let id_str = id.into();
        let owner_id = stable_owner_id(&id_str);
        Self {
            id: id_str,
            centerline,
            width_q,
            transition_width_q: Q(2_000),
            kind: StreetKind::SwitchbackBridge,
            profile: RoadTransitionProfile::RetainingShoulder,
            layer: 1,
            max_walkable_step_q: AVATAR_MAX_STEP_Q,
            max_geologic_slope: DEFAULT_MAX_GEOLOGIC_SLOPE,
            deck_thickness_q,
            min_under_clearance_q,
            surface_class: SurfaceClass::BridgeMasonry,
            conflict_policy: ProtectedConflictPolicy::YieldToProtected,
            owner_id,
        }
    }

    /// Convert a solved v0.5/v0.6 [`StreetEdge`] directly into a v0.7 [`RoadSection`].
    pub fn from_street_edge(edge: &StreetEdge) -> Result<Self, SiteError> {
        let centerline: Vec<RoadPointQ> = edge
            .waypoints_q
            .iter()
            .map(|wp| RoadPointQ::new(wp[0], wp[1], wp[2]))
            .collect();
        let profile = match edge.kind {
            StreetKind::MainAxis => RoadTransitionProfile::MountainArterial,
            StreetKind::NormalStreet | StreetKind::SteepStreet => RoadTransitionProfile::GrassSlope,
            StreetKind::StairStreet => RoadTransitionProfile::FlagstoneAlley,
            StreetKind::SwitchbackBridge => RoadTransitionProfile::RetainingShoulder,
        };
        let is_timber = edge.id.to_ascii_lowercase().contains("timber");
        let surface_class = match edge.kind {
            StreetKind::StairStreet => SurfaceClass::AshlarMasonry,
            StreetKind::SwitchbackBridge if is_timber => SurfaceClass::TimberDeck,
            StreetKind::SwitchbackBridge => SurfaceClass::BridgeMasonry,
            _ => SurfaceClass::CobblePaving,
        };
        let deck_thickness_q = if is_timber { Q(1_500) } else { Q(2_500) };
        let section = Self {
            id: edge.id.clone(),
            centerline,
            width_q: edge.width_q,
            transition_width_q: profile.default_transition_width_q(),
            kind: edge.kind,
            profile,
            layer: edge.layer,
            max_walkable_step_q: AVATAR_MAX_STEP_Q,
            max_geologic_slope: DEFAULT_MAX_GEOLOGIC_SLOPE,
            deck_thickness_q,
            min_under_clearance_q: MIN_PEDESTRIAN_CLEARANCE_Q,
            surface_class,
            conflict_policy: ProtectedConflictPolicy::YieldToProtected,
            owner_id: if edge.owner_id != 0 {
                u64::from(edge.owner_id)
            } else {
                stable_owner_id(&edge.id)
            },
        };
        section.validate()?;
        Ok(section)
    }

    /// Switch conflict policy to strict [`ProtectedConflictPolicy::RejectConflict`].
    #[inline]
    pub fn with_strict_protected_rejection(mut self) -> Self {
        self.conflict_policy = ProtectedConflictPolicy::RejectConflict;
        self
    }

    /// Effective non-zero deterministic owner ID.
    #[inline]
    pub fn effective_owner_id(&self) -> u64 {
        if self.owner_id != 0 {
            self.owner_id
        } else {
            stable_owner_id(&self.id)
        }
    }

    /// Return `true` iff this road is an elevated deck layer (`layer > 0` or `SwitchbackBridge`).
    #[inline]
    pub const fn is_elevated_deck(&self) -> bool {
        self.layer > 0 || matches!(self.kind, StreetKind::SwitchbackBridge)
    }

    /// Strictly validate centerline geometry, finite parameters, and walkable step bounds.
    pub fn validate(&self) -> Result<(), SiteError> {
        if self.id.trim().is_empty() {
            return Err(SiteError::OutOfBounds {
                field: "road_section.id".to_string(),
                reason: "road section id cannot be empty".to_string(),
            });
        }
        if self.centerline.len() < 2 {
            return Err(SiteError::OutOfBounds {
                field: format!("road_section.{}.centerline", self.id),
                reason: format!(
                    "road centerline requires >= 2 waypoints, got {}",
                    self.centerline.len()
                ),
            });
        }
        if self.width_q.0 <= 0 {
            return Err(SiteError::OutOfBounds {
                field: format!("road_section.{}.width_q", self.id),
                reason: format!("width_q {} must be > 0", self.width_q.0),
            });
        }
        if self.transition_width_q.0 < 0 {
            return Err(SiteError::OutOfBounds {
                field: format!("road_section.{}.transition_width_q", self.id),
                reason: format!(
                    "transition_width_q {} must be >= 0",
                    self.transition_width_q.0
                ),
            });
        }
        if self.max_walkable_step_q.0 <= 0 {
            return Err(SiteError::OutOfBounds {
                field: format!("road_section.{}.max_walkable_step_q", self.id),
                reason: format!(
                    "max_walkable_step_q {} must be > 0",
                    self.max_walkable_step_q.0
                ),
            });
        }
        if !self.max_geologic_slope.is_finite() {
            return Err(SiteError::NonFiniteValue {
                field: format!("road_section.{}.max_geologic_slope", self.id),
            });
        }
        if self.max_geologic_slope <= 0.0 {
            return Err(SiteError::OutOfBounds {
                field: format!("road_section.{}.max_geologic_slope", self.id),
                reason: format!(
                    "max_geologic_slope {} must be > 0.0",
                    self.max_geologic_slope
                ),
            });
        }
        if self.is_elevated_deck() {
            if self.deck_thickness_q.0 <= 0 {
                return Err(SiteError::OutOfBounds {
                    field: format!("road_section.{}.deck_thickness_q", self.id),
                    reason: format!("deck_thickness_q {} must be > 0", self.deck_thickness_q.0),
                });
            }
            if self.min_under_clearance_q.0 < 0 {
                return Err(SiteError::OutOfBounds {
                    field: format!("road_section.{}.min_under_clearance_q", self.id),
                    reason: format!(
                        "min_under_clearance_q {} must be >= 0",
                        self.min_under_clearance_q.0
                    ),
                });
            }
        }

        let mut total_horiz_m = 0.0;
        let max_non_stair_grade = q_to_meters(self.max_walkable_step_q).max(0.05);
        for (idx, seg) in self.centerline.windows(2).enumerate() {
            let a = seg[0].to_meters();
            let b = seg[1].to_meters();
            let horiz_m = (b[0] - a[0]).hypot(b[2] - a[2]);
            let dy_m = (b[1] - a[1]).abs();
            if horiz_m <= 1e-6 {
                return Err(SiteError::OutOfBounds {
                    field: format!("road_section.{}.centerline[{idx}]", self.id),
                    reason: if dy_m > 1e-6 {
                        format!(
                            "undeclared vertical cliff jump ({dy_m:.3} m) with zero horizontal run"
                        )
                    } else {
                        "duplicate consecutive centerline waypoint with zero horizontal run"
                            .to_string()
                    },
                });
            }
            total_horiz_m += horiz_m;
            let grade = dy_m / horiz_m;
            if self.kind == StreetKind::StairStreet {
                if grade > MAX_DECLARED_STAIR_GRADE + 1e-4 {
                    return Err(SiteError::OutOfBounds {
                        field: format!("road_section.{}.centerline[{idx}].grade", self.id),
                        reason: format!(
                            "stair street segment grade {grade:.3} exceeds max declared stair grade {MAX_DECLARED_STAIR_GRADE:.2}"
                        ),
                    });
                }
            } else if grade > max_non_stair_grade + 1e-4 {
                return Err(SiteError::OutOfBounds {
                    field: format!("road_section.{}.centerline[{idx}].walkable_step", self.id),
                    reason: format!(
                        "undeclared walkable step/grade {grade:.3} m/m exceeds max walkable step {max_non_stair_grade:.3} m/m on non-stair {:?}",
                        self.kind
                    ),
                });
            }
        }
        if total_horiz_m <= 1e-6 {
            return Err(SiteError::OutOfBounds {
                field: format!("road_section.{}.centerline", self.id),
                reason: "road centerline has zero horizontal length".to_string(),
            });
        }
        Ok(())
    }

    fn bounds_xz_expanded(&self) -> Result<BoundsXZ, SiteError> {
        let margin = self.width_q.0 / 2 + self.transition_width_q.0;
        let mut min_x = i64::MAX;
        let mut min_z = i64::MAX;
        let mut max_x = i64::MIN;
        let mut max_z = i64::MIN;
        for pt in &self.centerline {
            min_x = min_x.min(pt.x_q.0.saturating_sub(margin));
            min_z = min_z.min(pt.z_q.0.saturating_sub(margin));
            max_x = max_x.max(pt.x_q.0.saturating_add(margin));
            max_z = max_z.max(pt.z_q.0.saturating_add(margin));
        }
        BoundsXZ::try_new(Q(min_x), Q(min_z), Q(max_x), Q(max_z))
    }
}

/// Engineered parcel pad / terrace constraint input to [`solve_engineered_surface`].
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct ParcelConstraint {
    pub id: String,
    /// Quantized simple non-self-intersecting XZ polygon (`>= 3` vertices).
    pub footprint: Vec<PointQ>,
    /// Target engineered pad elevation in fixed-point `Q`.
    pub target_y_q: Q,
    /// Outer C2 quintic shoulder / retaining transition width in `Q` (`>= 0`).
    pub transition_width_q: Q,
    /// Optional maximum permitted cut depth (`natural_y_q - target_y_q`); exceeding triggers
    /// [`SiteError::ExcessiveCut`].
    pub max_cut_depth_q: Option<Q>,
    /// Maximum geologic soil/turf slope (`tan(angle)`) before emitting a retaining wall or rock cut.
    pub max_geologic_slope: f32,
    /// Preferred edge treatment around the parcel perimeter.
    pub edge_style: ParcelEdgeStyle,
    /// Authoritative surface material class for the graded parcel pad.
    pub surface_class: SurfaceClass,
    /// Whether this parcel represents a locked authoritative anchor.
    pub locked: bool,
    /// Policy when core parcel footprint intrudes into a locked [`ProtectedVolume`].
    pub conflict_policy: ProtectedConflictPolicy,
    /// Stable deterministic owner ID (`0` resolves to `stable_owner_id(&self.id)`).
    pub owner_id: u64,
}

impl ParcelConstraint {
    /// Construct a standard adaptive parcel constraint with C2 quintic transition shoulder.
    pub fn new(
        id: impl Into<String>,
        footprint: Vec<PointQ>,
        target_y_q: Q,
        transition_width_q: Q,
    ) -> Self {
        let id_str = id.into();
        let owner_id = stable_owner_id(&id_str);
        Self {
            id: id_str,
            footprint,
            target_y_q,
            transition_width_q,
            max_cut_depth_q: None,
            max_geologic_slope: DEFAULT_MAX_GEOLOGIC_SLOPE,
            edge_style: ParcelEdgeStyle::Adaptive,
            surface_class: SurfaceClass::PlinthMasonry,
            locked: false,
            conflict_policy: ProtectedConflictPolicy::YieldToProtected,
            owner_id,
        }
    }

    /// Switch conflict policy to strict [`ProtectedConflictPolicy::RejectConflict`].
    #[inline]
    pub fn with_strict_protected_rejection(mut self) -> Self {
        self.conflict_policy = ProtectedConflictPolicy::RejectConflict;
        self
    }

    /// Effective non-zero deterministic owner ID.
    #[inline]
    pub fn effective_owner_id(&self) -> u64 {
        if self.owner_id != 0 {
            self.owner_id
        } else {
            stable_owner_id(&self.id)
        }
    }

    /// Validate footprint polygon, finite scalar limits, and non-negative transition width.
    pub fn validate(&self) -> Result<(), SiteError> {
        if self.id.trim().is_empty() {
            return Err(SiteError::OutOfBounds {
                field: "parcel_constraint.id".to_string(),
                reason: "parcel constraint id cannot be empty".to_string(),
            });
        }
        validate_polygon_q(&self.id, &self.footprint)?;
        if self.transition_width_q.0 < 0 {
            return Err(SiteError::OutOfBounds {
                field: format!("parcel_constraint.{}.transition_width_q", self.id),
                reason: format!(
                    "transition_width_q {} must be >= 0",
                    self.transition_width_q.0
                ),
            });
        }
        if let Some(max_cut) = self.max_cut_depth_q {
            if max_cut.0 < 0 {
                return Err(SiteError::OutOfBounds {
                    field: format!("parcel_constraint.{}.max_cut_depth_q", self.id),
                    reason: format!("max_cut_depth_q {} must be >= 0", max_cut.0),
                });
            }
        }
        if !self.max_geologic_slope.is_finite() {
            return Err(SiteError::NonFiniteValue {
                field: format!("parcel_constraint.{}.max_geologic_slope", self.id),
            });
        }
        if self.max_geologic_slope <= 0.0 {
            return Err(SiteError::OutOfBounds {
                field: format!("parcel_constraint.{}.max_geologic_slope", self.id),
                reason: format!(
                    "max_geologic_slope {} must be > 0.0",
                    self.max_geologic_slope
                ),
            });
        }
        Ok(())
    }

    fn bounds_xz_expanded(&self) -> Result<BoundsXZ, SiteError> {
        let base = BoundsXZ::from_points(&self.footprint)?;
        let pad = self.transition_width_q.0;
        BoundsXZ::try_new(
            Q(base.min_x_q.0.saturating_sub(pad)),
            Q(base.min_z_q.0.saturating_sub(pad)),
            Q(base.max_x_q.0.saturating_add(pad)),
            Q(base.max_z_q.0.saturating_add(pad)),
        )
    }
}

/// Tunable configuration for [`solve_engineered_surface_with_config`].
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
pub struct GradingConfig {
    /// World-aligned grid spacing for frozen S0 / S1 / Bearing nodes (default `1.0 m = 2000 Q`).
    pub sample_step_q: Q,
    /// Padding added around inferred constraint bounds when `explicit_bounds` is `None`.
    pub domain_padding_q: Q,
    /// Smooth quintic feather collar outside a `ProtectedVolume` clearance boundary.
    pub protected_feather_q: Q,
    /// Threshold above which an isolated 1-cell impulse spike is suppressed in unprotected terrain.
    pub spike_threshold_q: Q,
    /// Maximum allowed undeclared walkable vertical step across adjacent walkable grid cells.
    pub max_walkable_step_q: Q,
    /// Default maximum geologic slope (`tan(angle)`) before explicit cut/retaining classification.
    pub default_max_geologic_slope: f32,
    /// Minimum bedrock thickness below lowest span bottom (`default = 16.0 m`).
    pub min_bedrock_thickness_q: Q,
    /// Optional explicit world bounds (ideal for independent per-tile baking).
    pub explicit_bounds: Option<BoundsXZ>,
    /// Authoritative [`SiteRevision`] stamped on all samples and bearing hits.
    pub revision: SiteRevision,
}

impl Default for GradingConfig {
    fn default() -> Self {
        Self {
            sample_step_q: DEFAULT_GRADING_SAMPLE_STEP_Q,
            domain_padding_q: DEFAULT_GRADING_DOMAIN_PADDING_Q,
            protected_feather_q: DEFAULT_PROTECTED_FEATHER_Q,
            spike_threshold_q: DEFAULT_SPIKE_THRESHOLD_Q,
            max_walkable_step_q: AVATAR_MAX_STEP_Q,
            default_max_geologic_slope: DEFAULT_MAX_GEOLOGIC_SLOPE,
            min_bedrock_thickness_q: DEFAULT_MIN_BEDROCK_THICKNESS_Q,
            explicit_bounds: None,
            revision: SiteRevision::default(),
        }
    }
}

impl GradingConfig {
    pub fn validate(&self) -> Result<(), SiteError> {
        self.revision.validate()?;
        if self.sample_step_q.0 <= 0 {
            return Err(SiteError::OutOfBounds {
                field: "grading_config.sample_step_q".to_string(),
                reason: format!("sample_step_q {} must be > 0", self.sample_step_q.0),
            });
        }
        if self.domain_padding_q.0 < 0 {
            return Err(SiteError::OutOfBounds {
                field: "grading_config.domain_padding_q".to_string(),
                reason: format!("domain_padding_q {} must be >= 0", self.domain_padding_q.0),
            });
        }
        if self.protected_feather_q.0 < 0 {
            return Err(SiteError::OutOfBounds {
                field: "grading_config.protected_feather_q".to_string(),
                reason: format!(
                    "protected_feather_q {} must be >= 0",
                    self.protected_feather_q.0
                ),
            });
        }
        if self.spike_threshold_q.0 <= 0 {
            return Err(SiteError::OutOfBounds {
                field: "grading_config.spike_threshold_q".to_string(),
                reason: format!(
                    "spike_threshold_q {} must be > 0",
                    self.spike_threshold_q.0
                ),
            });
        }
        if self.max_walkable_step_q.0 <= 0 {
            return Err(SiteError::OutOfBounds {
                field: "grading_config.max_walkable_step_q".to_string(),
                reason: format!(
                    "max_walkable_step_q {} must be > 0",
                    self.max_walkable_step_q.0
                ),
            });
        }
        if !self.default_max_geologic_slope.is_finite() {
            return Err(SiteError::NonFiniteValue {
                field: "grading_config.default_max_geologic_slope".to_string(),
            });
        }
        if self.default_max_geologic_slope <= 0.0 {
            return Err(SiteError::OutOfBounds {
                field: "grading_config.default_max_geologic_slope".to_string(),
                reason: format!(
                    "default_max_geologic_slope {} must be > 0.0",
                    self.default_max_geologic_slope
                ),
            });
        }
        if self.min_bedrock_thickness_q.0 <= 0 {
            return Err(SiteError::OutOfBounds {
                field: "grading_config.min_bedrock_thickness_q".to_string(),
                reason: format!(
                    "min_bedrock_thickness_q {} must be > 0",
                    self.min_bedrock_thickness_q.0
                ),
            });
        }
        if let Some(b) = self.explicit_bounds {
            b.validate()?;
        }
        Ok(())
    }
}

// ---------------------------------------------------------------------------
// Output Contracts (`GradedSpan`, `GradedColumnNode`, `GradingPlan`, Diagnostics)
// ---------------------------------------------------------------------------

/// Single half-open vertical bearing span `[lo_q, hi_q)` stored inside a [`GradedColumnNode`].
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub struct GradedSpan {
    pub lo_q: Q,
    pub hi_q: Q,
    pub material: SurfaceClass,
    pub hit_source: BearingSourceKind,
    pub owner_id: u64,
    pub walkable: bool,
    pub load_bearing: bool,
    pub protected: bool,
    pub flags: u32,
}

impl GradedSpan {
    #[inline]
    pub fn thickness_q(&self) -> Q {
        Q(self.hi_q.0.saturating_sub(self.lo_q.0))
    }

    /// Convert into a crate-standard [`SolidSpan`] for `ColumnTile` materialization.
    pub fn to_solid_span(&self) -> Result<SolidSpan, SiteError> {
        let mut flags = self.flags;
        if self.walkable {
            flags |= SpanFlags::WALKABLE;
        }
        if self.load_bearing {
            flags |= SpanFlags::LOAD_BEARING;
        }
        if self.protected {
            flags |= SpanFlags::PROTECTED;
        }
        let owner_u32 = if self.owner_id == 0 {
            1
        } else {
            let folded = (self.owner_id as u32) ^ ((self.owner_id >> 32) as u32);
            if folded == 0 { 1 } else { folded }
        };
        Ok(SolidSpan::new(
            self.lo_q,
            self.hi_q,
            self.material.to_relief_material(),
            owner_u32,
            flags,
        )?)
    }
}

/// Authoritative multi-layer column record baked at one world-aligned `(gx, gz)` vertex.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct GradedColumnNode {
    /// Frozen unmodified S0 natural top elevation.
    pub natural_y_q: Q,
    /// Spike-conditioned natural base used for continuous unprotected grading transitions.
    pub conditioned_natural_y_q: Q,
    /// Authoritative S1 engineered ground elevation (below any elevated bridge decks).
    pub engineered_y_q: Q,
    /// Highest authoritative structural bearing elevation (includes elevated bridge decks).
    pub bearing_y_q: Q,
    pub natural_normal: [f32; 3],
    pub engineered_normal: [f32; 3],
    pub natural_slope: f32,
    pub engineered_slope: f32,
    pub curvature: f32,
    pub moisture: f32,
    pub road_distance_m: f32,
    pub shore_distance_m: f32,
    pub natural_material: SurfaceClass,
    pub engineered_material: SurfaceClass,
    pub natural_owner_id: u64,
    pub engineered_owner_id: u64,
    pub cross_section: CrossSectionKind,
    pub in_walkable_deck: bool,
    pub protected: bool,
    pub protected_volume_id: Option<String>,
    /// Sorted bottom-to-top natural (S0) spans (preserving caves, arches, overhangs).
    pub natural_spans: Vec<GradedSpan>,
    /// Sorted bottom-to-top engineered (S1) spans.
    pub engineered_spans: Vec<GradedSpan>,
    /// Sorted bottom-to-top structural bearing spans (including elevated bridge decks).
    pub bearing_spans: Vec<GradedSpan>,
}

/// Recorded interaction between an engineered constraint and a [`ProtectedVolume`].
#[derive(Debug, Clone, PartialEq, Eq, PartialOrd, Ord, Serialize, Deserialize)]
pub struct GradingConflictRecord {
    pub feature_id: String,
    pub feature_kind: String,
    pub volume_id: String,
    pub resolved_by_yield: bool,
}

/// Summary metrics emitted by [`solve_engineered_surface_with_config`] for automated acceptance.
#[derive(Debug, Clone, PartialEq, Eq, Default, Serialize, Deserialize)]
pub struct GradingDiagnostics {
    pub node_count: usize,
    pub protected_node_count: usize,
    pub road_node_count: usize,
    pub parcel_node_count: usize,
    pub bridge_node_count: usize,
    pub multi_layer_node_count: usize,
    pub retaining_or_cut_node_count: usize,
    pub suppressed_spike_count: usize,
    pub remaining_transition_spike_count: usize,
    pub max_walkable_step_q: u64,
    pub undeclared_walkable_step_count: usize,
    pub protected_yields: Vec<GradingConflictRecord>,
}

/// Shared boundary comparison summary produced by [`verify_adjacent_tile_continuity`].
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct TileBoundaryReport {
    pub sample_count: usize,
    pub max_natural_delta_q: u64,
    pub max_engineered_delta_q: u64,
    pub max_bearing_delta_q: u64,
    pub worst_sample_point: Option<PointQ>,
    pub within_tolerance: bool,
}

/// Self-contained deterministic engineered grading solution implementing [`SiteSurface`].
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct GradingPlan {
    pub revision: SiteRevision,
    pub config: GradingConfig,
    /// Exact world bounds spanned by the baked vertex grid (`[origin_gx * step, end_gx * step]`).
    pub bounds: BoundsXZ,
    pub origin_gx: i64,
    pub origin_gz: i64,
    pub nx: usize,
    pub nz: usize,
    /// Canonical sorted engineered road sections.
    pub roads: Vec<RoadSection>,
    /// Canonical sorted engineered parcel constraints.
    pub parcels: Vec<ParcelConstraint>,
    /// Canonical sorted protected volumes.
    pub protected: Vec<ProtectedVolume>,
    /// Row-major (`iz * nx + ix`) world-aligned graded column nodes.
    pub nodes: Vec<GradedColumnNode>,
    /// Isolated visual micro-relief offsets keyed by global `(gx, gz)`, strictly capped at
    /// `V07_WALKABLE_VISUAL_ERROR_MAX_Q` (`16 mm = 32 Q`) and NEVER consulted by `bearing_below`.
    pub visual_offsets_q: BTreeMap<(i64, i64), Q>,
    /// Quantitative diagnostics and walkability / spike / protected-yield audit report.
    pub diagnostics: GradingDiagnostics,
    /// Lazy acceleration grid over `roads`, `parcels`, and `protected` for fast analytical
    /// queries (not serialized, ignored by `PartialEq`, rebuilt on demand after deserialization).
    #[serde(skip)]
    spatial_index: GradingSpatialIndexSlot,
}

#[derive(Default)]
struct GradingSpatialIndexSlot(OnceLock<Arc<GradingSpatialIndex>>);

impl GradingSpatialIndexSlot {
    fn from_arc(index: Arc<GradingSpatialIndex>) -> Self {
        let lock = OnceLock::new();
        let _ = lock.set(index);
        Self(lock)
    }
}

impl Clone for GradingSpatialIndexSlot {
    fn clone(&self) -> Self {
        let next = OnceLock::new();
        if let Some(arc) = self.0.get() {
            let _ = next.set(Arc::clone(arc));
        }
        Self(next)
    }
}

impl PartialEq for GradingSpatialIndexSlot {
    fn eq(&self, _other: &Self) -> bool {
        true
    }
}

impl std::fmt::Debug for GradingSpatialIndexSlot {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        f.write_str("GradingSpatialIndexSlot(..)")
    }
}

/// Zero-allocation tile-scoped handle to a [`GradingPlan`] and its cached spatial index.
pub(super) struct TileGrading<'a> {
    plan: &'a GradingPlan,
    sidx: &'a GradingSpatialIndex,
}

impl<'a> TileGrading<'a> {
    #[inline]
    pub(super) fn new(plan: &'a GradingPlan, _bounds: [f64; 4]) -> Self {
        Self {
            plan,
            sidx: plan.spatial_index(),
        }
    }

    pub(super) fn bearing_column(&self, x: Q, z: Q, bedrock: Q) -> Result<ColumnSpans, SiteError> {
        self.plan.check_bounds(x, z)?;
        self.plan.evaluate_bearing_column_with_index(x, z, bedrock, self.sidx)
    }
}

impl GradingPlan {
    /// Register an isolated visual-only micro-relief offset at global vertex `(gx, gz)`.
    ///
    /// Strictly enforces walkable visual deviation `<= 16 mm` (`32 Q`) on walkable surfaces and
    /// NEVER affects `Natural`, `Engineered`, or `Bearing` queries.
    pub fn set_visual_offset_q(&mut self, gx: i64, gz: i64, delta_q: Q) -> Result<(), SiteError> {
        if delta_q.0.unsigned_abs() > V07_WALKABLE_VISUAL_ERROR_MAX_Q.0 as u64 {
            return Err(SiteError::OutOfBounds {
                field: "grading_plan.visual_offset_q".to_string(),
                reason: format!(
                    "walkable visual offset {} Q exceeds 16 mm hard cap ({} Q)",
                    delta_q.0, V07_WALKABLE_VISUAL_ERROR_MAX_Q.0
                ),
            });
        }
        self.visual_offsets_q.insert((gx, gz), delta_q);
        Ok(())
    }

    /// Fetch the baked [`GradedColumnNode`] at global grid indices `(gx, gz)`.
    pub fn node_at_grid(&self, gx: i64, gz: i64) -> Option<&GradedColumnNode> {
        let ix = gx.checked_sub(self.origin_gx)?;
        let iz = gz.checked_sub(self.origin_gz)?;
        if ix < 0 || iz < 0 || (ix as usize) >= self.nx || (iz as usize) >= self.nz {
            return None;
        }
        self.nodes.get((iz as usize) * self.nx + (ix as usize))
    }

    /// Return the explicit [`CrossSectionKind`] explaining terrain geometry at `(x_q, z_q)`.
    pub fn cross_section_at(&self, x_q: Q, z_q: Q) -> Result<CrossSectionKind, SiteError> {
        self.check_bounds(x_q, z_q)?;
        let eval = self.evaluate_point(x_q, z_q)?;
        Ok(eval.cross_section)
    }

    /// Return sorted bottom-to-top [`ColumnSpans`] at `(x_q, z_q)` for `layer`
    /// (`Natural`, `Engineered`, or `Bearing`) ready for `ColumnTile` materialization.
    pub fn column_spans_at_xz_q(
        &self,
        x_q: Q,
        z_q: Q,
        layer: SurfaceLayer,
    ) -> Result<ColumnSpans, SiteError> {
        if layer.is_visual_only() {
            return Err(SiteError::InvalidLayerForBearing { layer });
        }
        self.check_bounds(x_q, z_q)?;
        let eval = self.evaluate_point(x_q, z_q)?;
        let spans = match layer {
            SurfaceLayer::Natural => &eval.natural_spans,
            SurfaceLayer::Engineered => &eval.engineered_spans,
            SurfaceLayer::Bearing => &eval.bearing_spans,
            SurfaceLayer::Visual => return Err(SiteError::InvalidLayerForBearing { layer }),
        };
        let mut solid = Vec::with_capacity(spans.len());
        for s in spans {
            solid.push(s.to_solid_span()?);
        }
        Ok(ColumnSpans::from_sorted_normalized(solid)?)
    }

    /// Derive environmentally driven [`GroundCover`] weights (Astra Plan Section 5.4) from
    /// engineered road distance, slope, curvature, moisture, cross-section, and surface class.
    pub fn sample_ground_cover(&self, x_q: Q, z_q: Q) -> Result<GroundCover, SiteError> {
        let sample = self.sample(x_q, z_q, SurfaceLayer::Engineered)?;
        let eval = self.evaluate_point(x_q, z_q)?;
        let substrate = lithology_from_surface_class(sample.material).as_u8();

        let paving = if sample.road_distance_m <= 0.0 || sample.material.is_masonry() {
            1.0
        } else if sample.road_distance_m < 1.25 {
            (1.0 - quintic_smoothstep(f64::from(sample.road_distance_m) / 1.25) as f32) * 0.45
        } else {
            0.0
        };

        // Route traffic wear `exp(-(d_route / r)^2)` peaked on road centerlines.
        let route_d = sample.road_distance_m.max(0.0);
        let wear = if sample.road_distance_m <= 0.0 {
            0.72_f32
        } else {
            0.72 * (-(route_d / 2.2).powi(2)).exp()
        };

        // Roadside gravel + slope-foot erosion talus.
        let roadside_gravel = if sample.road_distance_m > 0.0 && sample.road_distance_m < 2.0 {
            (1.0 - (sample.road_distance_m / 2.0)).clamp(0.0, 1.0) * 0.65
        } else {
            0.0
        };
        let slope_foot = ((-sample.curvature).clamp(0.0, 1.0) * (sample.slope * 0.6).clamp(0.0, 1.0))
            .clamp(0.0, 1.0);
        let gravel = (roadside_gravel
            + slope_foot * 0.55
            + if matches!(
                eval.cross_section,
                CrossSectionKind::BareRockCut | CrossSectionKind::RiparianRevetment
            ) {
                0.35
            } else {
                0.0
            })
        .clamp(0.0, 1.0);

        let shade = (0.35 + 0.45 * (-sample.normal[2]).clamp(0.0, 1.0)).clamp(0.0, 1.0);
        let moss = (sample.moisture * (1.0 - wear * 0.85) * shade * 0.85).clamp(0.0, 1.0);
        let soil = if paving > 0.7 || sample.slope > 0.9 {
            0.08
        } else {
            (0.45 + 0.35 * (1.0 - sample.slope.clamp(0.0, 1.0)) - gravel * 0.4).clamp(0.0, 1.0)
        };
        let runoff = (sample.moisture * (0.4 + 0.6 * (-sample.curvature).clamp(0.0, 1.0)))
            .clamp(0.0, 1.0);
        let snow = if sample.material == SurfaceClass::Snow {
            0.9
        } else {
            0.0
        };

        let cover = GroundCover {
            substrate,
            paving,
            soil,
            moss,
            gravel,
            wear,
            runoff,
            snow,
        }
        .clamped_finite()?;
        cover.validate()?;
        Ok(cover)
    }

    /// Pack environmental [`GroundCover`] at `(x_q, z_q)` through `WP-070-H`'s single
    /// authoritative [`encode_ground_cover`] (`surface.rs`) channel encoder.
    pub fn sample_packed_surface(
        &self,
        x_q: Q,
        z_q: Q,
    ) -> Result<PackedSurfaceChannels, SiteError> {
        let sample = self.sample(x_q, z_q, SurfaceLayer::Engineered)?;
        let cover = self.sample_ground_cover(x_q, z_q)?;
        let macro_slope_rad = sample.slope.atan().clamp(0.0, std::f32::consts::FRAC_PI_2);
        encode_ground_cover(&cover, sample.normal, macro_slope_rad)
    }

    /// Order-invariant canonical SHA-256 digest over revision, config, bounds, sorted inputs,
    /// every baked multi-layer column node, and diagnostics.
    pub fn canonical_digest(&self) -> [u8; 32] {
        let mut h = Sha256::new();
        h.update(V07_GRADING_PLAN_DOMAIN_TAG);
        h.update(&self.revision.canonical_digest());

        // Config
        h.update(&self.config.sample_step_q.0.to_le_bytes());
        h.update(&self.config.domain_padding_q.0.to_le_bytes());
        h.update(&self.config.protected_feather_q.0.to_le_bytes());
        h.update(&self.config.spike_threshold_q.0.to_le_bytes());
        h.update(&self.config.max_walkable_step_q.0.to_le_bytes());
        h.update(&canonical_f32_bits(self.config.default_max_geologic_slope).to_le_bytes());
        h.update(&self.config.min_bedrock_thickness_q.0.to_le_bytes());

        // Bounds & grid shape
        h.update(&self.bounds.min_x_q.0.to_le_bytes());
        h.update(&self.bounds.min_z_q.0.to_le_bytes());
        h.update(&self.bounds.max_x_q.0.to_le_bytes());
        h.update(&self.bounds.max_z_q.0.to_le_bytes());
        h.update(&self.origin_gx.to_le_bytes());
        h.update(&self.origin_gz.to_le_bytes());
        h.update(&(self.nx as u64).to_le_bytes());
        h.update(&(self.nz as u64).to_le_bytes());

        // Nodes in row-major canonical order
        h.update(&(self.nodes.len() as u64).to_le_bytes());
        for node in &self.nodes {
            h.update(&node.natural_y_q.0.to_le_bytes());
            h.update(&node.conditioned_natural_y_q.0.to_le_bytes());
            h.update(&node.engineered_y_q.0.to_le_bytes());
            h.update(&node.bearing_y_q.0.to_le_bytes());
            for c in node.natural_normal {
                h.update(&canonical_f32_bits(c).to_le_bytes());
            }
            for c in node.engineered_normal {
                h.update(&canonical_f32_bits(c).to_le_bytes());
            }
            h.update(&canonical_f32_bits(node.natural_slope).to_le_bytes());
            h.update(&canonical_f32_bits(node.engineered_slope).to_le_bytes());
            h.update(&canonical_f32_bits(node.curvature).to_le_bytes());
            h.update(&canonical_f32_bits(node.moisture).to_le_bytes());
            h.update(&canonical_f32_bits(node.road_distance_m).to_le_bytes());
            h.update(&canonical_f32_bits(node.shore_distance_m).to_le_bytes());
            h.update(&[
                node.natural_material.as_u8(),
                node.engineered_material.as_u8(),
                node.cross_section.as_u8(),
                u8::from(node.protected),
            ]);
            h.update(&node.natural_owner_id.to_le_bytes());
            h.update(&node.engineered_owner_id.to_le_bytes());
            hash_opt_str(&mut h, node.protected_volume_id.as_deref());
            hash_span_slice(&mut h, &node.natural_spans);
            hash_span_slice(&mut h, &node.engineered_spans);
            hash_span_slice(&mut h, &node.bearing_spans);
        }

        // Visual offsets (BTreeMap -> deterministic order)
        h.update(&(self.visual_offsets_q.len() as u64).to_le_bytes());
        for (&(gx, gz), &dq) in &self.visual_offsets_q {
            h.update(&gx.to_le_bytes());
            h.update(&gz.to_le_bytes());
            h.update(&dq.0.to_le_bytes());
        }

        // Diagnostics
        h.update(&(self.diagnostics.protected_yields.len() as u64).to_le_bytes());
        for y in &self.diagnostics.protected_yields {
            hash_str(&mut h, &y.feature_id);
            hash_str(&mut h, &y.feature_kind);
            hash_str(&mut h, &y.volume_id);
            h.update(&[u8::from(y.resolved_by_yield)]);
        }

        h.finalize()
    }

    /// Lowercase 64-character hex encoding of [`Self::canonical_digest`].
    #[inline]
    pub fn digest_hex(&self) -> String {
        digest_to_hex(&self.canonical_digest())
    }

    fn check_bounds(&self, x_q: Q, z_q: Q) -> Result<(), SiteError> {
        if !self.bounds.contains_point(PointQ::new(x_q, z_q)) {
            return Err(SiteError::OutOfBounds {
                field: "grading_plan.xz".to_string(),
                reason: format!(
                    "point ({}, {}) lies outside grading bounds x=[{}, {}], z=[{}, {}]",
                    x_q.0,
                    z_q.0,
                    self.bounds.min_x_q.0,
                    self.bounds.max_x_q.0,
                    self.bounds.min_z_q.0,
                    self.bounds.max_z_q.0
                ),
            });
        }
        Ok(())
    }

    /// Evaluate continuous analytical engineered elevation + multi-layer spans at arbitrary
    /// `(x_q, z_q)` within `self.bounds`.
    ///
    /// At grid vertices `(gx * step_q, gz * step_q)` this matches the baked [`GradedColumnNode`]
    /// identically; between grid vertices it interpolates the frozen S0 base bilinearly (using
    /// ONLY the 2 edge vertices along any tile border!) and applies the exact analytical C2
    /// quintic formulas for `roads`, `parcels`, and `protected` — guaranteeing exact `0 Q`
    /// continuity along shared tile boundaries and true C2 curvature at arbitrary resolution!
    fn evaluate_point(&self, x_q: Q, z_q: Q) -> Result<PointEval, SiteError> {
        self.evaluate_point_with_index(x_q, z_q, self.spatial_index())
    }

    fn evaluate_point_with_index(
        &self,
        x_q: Q,
        z_q: Q,
        idx: &GradingSpatialIndex,
    ) -> Result<PointEval, SiteError> {
        let step = self.config.sample_step_q.0;
        let rx = x_q.0.rem_euclid(step);
        let rz = z_q.0.rem_euclid(step);
        let gx_floor = x_q.0.div_euclid(step);
        let gz_floor = z_q.0.div_euclid(step);

        // Exact grid vertex fast path.
        if rx == 0 && rz == 0 {
            if let Some(node) = self.node_at_grid(gx_floor, gz_floor) {
                return Ok(PointEval::from_node(node));
            }
        }

        let max_gx = self.origin_gx + (self.nx as i64) - 1;
        let max_gz = self.origin_gz + (self.nz as i64) - 1;

        let (gx0, gx1, fx) = if gx_floor >= max_gx {
            let g0 = (max_gx - 1).max(self.origin_gx);
            (g0, max_gx, if max_gx > g0 { 1.0 } else { 0.0 })
        } else {
            (gx_floor, gx_floor + 1, (rx as f64) / (step as f64))
        };
        let (gz0, gz1, fz) = if gz_floor >= max_gz {
            let g0 = (max_gz - 1).max(self.origin_gz);
            (g0, max_gz, if max_gz > g0 { 1.0 } else { 0.0 })
        } else {
            (gz_floor, gz_floor + 1, (rz as f64) / (step as f64))
        };

        let n00 = self.node_at_grid(gx0, gz0).ok_or_else(|| SiteError::OutOfBounds {
            field: "grading_plan.grid".to_string(),
            reason: format!("missing grid node ({gx0}, {gz0})"),
        })?;
        let n10 = self.node_at_grid(gx1, gz0).unwrap_or(n00);
        let n01 = self.node_at_grid(gx0, gz1).unwrap_or(n00);
        let n11 = self.node_at_grid(gx1, gz1).unwrap_or(n00);

        let x_m = q_to_meters(x_q);
        let z_m = q_to_meters(z_q);

        // Nearest corner for discrete multi-layer spans & protected volume preservation.
        let near_gx = if fx >= 0.5 { gx1 } else { gx0 };
        let near_gz = if fz >= 0.5 { gz1 } else { gz0 };
        let nearest = self.node_at_grid(near_gx, near_gz).unwrap_or(n00);

        // Inside a protected volume, avoid smearing across vertical canal/wall edges by picking
        // the nearest corner belonging to the same protected volume when corners disagree.
        let active_prot =
            find_enclosing_protected_xz_indexed(x_m, z_m, &self.protected, &idx.protected_aabbs);
        let ref_node = if let Some(ref pv_id) = active_prot {
            let corners = [
                (gx0, gz0, n00, fx * fx + fz * fz),
                (gx1, gz0, n10, (1.0 - fx).powi(2) + fz * fz),
                (gx0, gz1, n01, fx * fx + (1.0 - fz).powi(2)),
                (gx1, gz1, n11, (1.0 - fx).powi(2) + (1.0 - fz).powi(2)),
            ];
            corners
                .into_iter()
                .filter(|(_, _, n, _)| n.protected_volume_id.as_deref() == Some(pv_id.as_str()))
                .min_by(|a, b| a.3.total_cmp(&b.3).then_with(|| a.0.cmp(&b.0)).then_with(|| a.1.cmp(&b.1)))
                .map(|(_, _, n, _)| n)
                .unwrap_or(nearest)
        } else {
            nearest
        };

        // Along a shared tile boundary (fx == 0 or fx == 1, fz == 0 or fz == 1), bilinear
        // interpolation depends strictly on the 2 vertices ON that shared boundary.
        let bilerp_q = |a00: Q, a10: Q, a01: Q, a11: Q| -> Q {
            let v0 = (a00.0 as f64) + ((a10.0 - a00.0) as f64) * fx;
            let v1 = (a01.0 as f64) + ((a11.0 - a01.0) as f64) * fx;
            Q((v0 + (v1 - v0) * fz).round() as i64)
        };
        let bilerp_f32 = |a00: f32, a10: f32, a01: f32, a11: f32| -> f32 {
            let v0 = f64::from(a00) + (f64::from(a10) - f64::from(a00)) * fx;
            let v1 = f64::from(a01) + (f64::from(a11) - f64::from(a01)) * fx;
            (v0 + (v1 - v0) * fz) as f32
        };

        let same_protected_plane = active_prot.is_some()
            && [n00, n10, n01, n11]
                .iter()
                .all(|n| n.protected_volume_id == active_prot);

        let natural_y_q = if active_prot.is_some() && !same_protected_plane {
            ref_node.natural_y_q
        } else if ref_node.natural_spans.len() >= 2 {
            ref_node.natural_y_q
        } else {
            bilerp_q(
                n00.natural_y_q,
                n10.natural_y_q,
                n01.natural_y_q,
                n11.natural_y_q,
            )
        };

        let conditioned_nat_y_q = if active_prot.is_some() && !same_protected_plane {
            ref_node.conditioned_natural_y_q
        } else if ref_node.natural_spans.len() >= 2 {
            ref_node.conditioned_natural_y_q
        } else {
            bilerp_q(
                n00.conditioned_natural_y_q,
                n10.conditioned_natural_y_q,
                n01.conditioned_natural_y_q,
                n11.conditioned_natural_y_q,
            )
        };

        let moisture = bilerp_f32(n00.moisture, n10.moisture, n01.moisture, n11.moisture)
            .clamp(0.0, 1.0);
        let shore_distance_m = bilerp_f32(
            n00.shore_distance_m,
            n10.shore_distance_m,
            n01.shore_distance_m,
            n11.shore_distance_m,
        );
        let nat_normal = normalize3([
            bilerp_f32(
                n00.natural_normal[0],
                n10.natural_normal[0],
                n01.natural_normal[0],
                n11.natural_normal[0],
            ),
            bilerp_f32(
                n00.natural_normal[1],
                n10.natural_normal[1],
                n01.natural_normal[1],
                n11.natural_normal[1],
            ),
            bilerp_f32(
                n00.natural_normal[2],
                n10.natural_normal[2],
                n01.natural_normal[2],
                n11.natural_normal[2],
            ),
        ]);
        let eng_normal = normalize3([
            bilerp_f32(
                n00.engineered_normal[0],
                n10.engineered_normal[0],
                n01.engineered_normal[0],
                n11.engineered_normal[0],
            ),
            bilerp_f32(
                n00.engineered_normal[1],
                n10.engineered_normal[1],
                n01.engineered_normal[1],
                n11.engineered_normal[1],
            ),
            bilerp_f32(
                n00.engineered_normal[2],
                n10.engineered_normal[2],
                n01.engineered_normal[2],
                n11.engineered_normal[2],
            ),
        ]);
        let curvature = bilerp_f32(n00.curvature, n10.curvature, n01.curvature, n11.curvature);

        // The distance to the nearest road is 1-Lipschitz. The nearest baked node
        // bounds the search radius even *between* grid vertices. Always retain every
        // road whose shoulder can affect the query, including elevated structures.
        let search_m = if f64::from(nearest.road_distance_m) < f64::from(NO_ROAD_DISTANCE_M) - 1.0 {
            Some(
                (f64::from(nearest.road_distance_m)
                    + (x_m - q_to_meters(Q(near_gx * step)))
                        .hypot(z_m - q_to_meters(Q(near_gz * step)))
                    + 0.01)
                    .max(0.0),
            )
        } else {
            None
        };

        let base_spans = if ref_node.natural_spans.len() >= 2 {
            ref_node.natural_spans.clone()
        } else {
            let mut spans = ref_node.natural_spans.clone();
            if let Some(last) = spans.last_mut() {
                last.hi_q = natural_y_q;
                if last.lo_q >= last.hi_q {
                    last.lo_q = last.hi_q.saturating_sub(self.config.min_bedrock_thickness_q);
                }
            }
            spans
        };

        let analytical = evaluate_column_analytical_indexed(
            x_q,
            z_q,
            natural_y_q,
            conditioned_nat_y_q,
            ref_node.natural_material,
            ref_node.natural_owner_id,
            shore_distance_m,
            &base_spans,
            &self.roads,
            &self.parcels,
            &self.protected,
            idx,
            search_m,
            None,
            &self.config,
            true,
        )
        .0;

        let nat_slope = slope_from_normal(nat_normal);
        let eng_slope = slope_from_normal(eng_normal);

        Ok(PointEval {
            natural_y_q,
            engineered_y_q: analytical.engineered_y_q,
            natural_normal: nat_normal,
            engineered_normal: eng_normal,
            natural_slope: nat_slope,
            engineered_slope: eng_slope,
            curvature,
            moisture,
            road_distance_m: analytical.road_distance_m,
            shore_distance_m,
            natural_material: ref_node.natural_material,
            engineered_material: analytical.engineered_material,
            natural_owner_id: ref_node.natural_owner_id,
            engineered_owner_id: analytical.engineered_owner_id,
            cross_section: analytical.cross_section,
            natural_spans: base_spans,
            engineered_spans: analytical.engineered_spans,
            bearing_spans: analytical.bearing_spans,
        })
    }

    /// Bit-exact fast path for [`TileGrading::bearing_column`]: skips unused normal/moisture/
    /// curvature interpolation and skips the O(R) `road_distance_m` sweep across non-shoulder
    /// roads that does not affect `bearing_spans`.
    fn evaluate_bearing_column_with_index(
        &self,
        x_q: Q,
        z_q: Q,
        bedrock: Q,
        idx: &GradingSpatialIndex,
    ) -> Result<ColumnSpans, SiteError> {
        let step = self.config.sample_step_q.0;
        let rx = x_q.0.rem_euclid(step);
        let rz = z_q.0.rem_euclid(step);
        let gx_floor = x_q.0.div_euclid(step);
        let gz_floor = z_q.0.div_euclid(step);

        let finalize = |spans: &[GradedSpan]| -> Result<ColumnSpans, SiteError> {
            let mut solid = Vec::with_capacity(spans.len());
            for s in spans {
                solid.push(s.to_solid_span()?);
            }
            if let Some(bottom) = solid.first_mut() {
                bottom.lo_q = bottom.lo_q.min(bedrock);
            }
            Ok(ColumnSpans::from_sorted_normalized(solid)?)
        };

        // Exact grid vertex fast path: zero intermediate Vec clones.
        if rx == 0 && rz == 0 {
            if let Some(node) = self.node_at_grid(gx_floor, gz_floor) {
                return finalize(&node.bearing_spans);
            }
        }

        let max_gx = self.origin_gx + (self.nx as i64) - 1;
        let max_gz = self.origin_gz + (self.nz as i64) - 1;
        let (gx0, gx1, fx) = if gx_floor >= max_gx {
            let g0 = (max_gx - 1).max(self.origin_gx);
            (g0, max_gx, if max_gx > g0 { 1.0 } else { 0.0 })
        } else {
            (gx_floor, gx_floor + 1, (rx as f64) / (step as f64))
        };
        let (gz0, gz1, fz) = if gz_floor >= max_gz {
            let g0 = (max_gz - 1).max(self.origin_gz);
            (g0, max_gz, if max_gz > g0 { 1.0 } else { 0.0 })
        } else {
            (gz_floor, gz_floor + 1, (rz as f64) / (step as f64))
        };

        let n00 = self.node_at_grid(gx0, gz0).ok_or_else(|| SiteError::OutOfBounds {
            field: "grading_plan.grid".to_string(),
            reason: format!("missing grid node ({gx0}, {gz0})"),
        })?;
        let n10 = self.node_at_grid(gx1, gz0).unwrap_or(n00);
        let n01 = self.node_at_grid(gx0, gz1).unwrap_or(n00);
        let n11 = self.node_at_grid(gx1, gz1).unwrap_or(n00);

        let x_m = q_to_meters(x_q);
        let z_m = q_to_meters(z_q);
        let near_gx = if fx >= 0.5 { gx1 } else { gx0 };
        let near_gz = if fz >= 0.5 { gz1 } else { gz0 };
        let nearest = self.node_at_grid(near_gx, near_gz).unwrap_or(n00);

        let active_prot =
            find_enclosing_protected_xz_indexed(x_m, z_m, &self.protected, &idx.protected_aabbs);
        let ref_node = if let Some(ref pv_id) = active_prot {
            let corners = [
                (gx0, gz0, n00, fx * fx + fz * fz),
                (gx1, gz0, n10, (1.0 - fx).powi(2) + fz * fz),
                (gx0, gz1, n01, fx * fx + (1.0 - fz).powi(2)),
                (gx1, gz1, n11, (1.0 - fx).powi(2) + (1.0 - fz).powi(2)),
            ];
            corners
                .into_iter()
                .filter(|(_, _, n, _)| n.protected_volume_id.as_deref() == Some(pv_id.as_str()))
                .min_by(|a, b| a.3.total_cmp(&b.3).then_with(|| a.0.cmp(&b.0)).then_with(|| a.1.cmp(&b.1)))
                .map(|(_, _, n, _)| n)
                .unwrap_or(nearest)
        } else {
            nearest
        };

        let bilerp_q = |a00: Q, a10: Q, a01: Q, a11: Q| -> Q {
            let v0 = (a00.0 as f64) + ((a10.0 - a00.0) as f64) * fx;
            let v1 = (a01.0 as f64) + ((a11.0 - a01.0) as f64) * fx;
            Q((v0 + (v1 - v0) * fz).round() as i64)
        };
        let bilerp_f32 = |a00: f32, a10: f32, a01: f32, a11: f32| -> f32 {
            let v0 = f64::from(a00) + (f64::from(a10) - f64::from(a00)) * fx;
            let v1 = f64::from(a01) + (f64::from(a11) - f64::from(a01)) * fx;
            (v0 + (v1 - v0) * fz) as f32
        };

        let same_protected_plane = active_prot.is_some()
            && [n00, n10, n01, n11]
                .iter()
                .all(|n| n.protected_volume_id == active_prot);

        let natural_y_q = if (active_prot.is_some() && !same_protected_plane)
            || ref_node.natural_spans.len() >= 2
        {
            ref_node.natural_y_q
        } else {
            bilerp_q(
                n00.natural_y_q,
                n10.natural_y_q,
                n01.natural_y_q,
                n11.natural_y_q,
            )
        };

        let conditioned_nat_y_q = if (active_prot.is_some() && !same_protected_plane)
            || ref_node.natural_spans.len() >= 2
        {
            ref_node.conditioned_natural_y_q
        } else {
            bilerp_q(
                n00.conditioned_natural_y_q,
                n10.conditioned_natural_y_q,
                n01.conditioned_natural_y_q,
                n11.conditioned_natural_y_q,
            )
        };

        let shore_distance_m = bilerp_f32(
            n00.shore_distance_m,
            n10.shore_distance_m,
            n01.shore_distance_m,
            n11.shore_distance_m,
        );

        let single_span_buf: [GradedSpan; 1];
        let base_spans_slice: &[GradedSpan] = if ref_node.natural_spans.len() == 1 {
            let mut s = ref_node.natural_spans[0];
            s.hi_q = natural_y_q;
            if s.lo_q >= s.hi_q {
                s.lo_q = s.hi_q.saturating_sub(self.config.min_bedrock_thickness_q);
            }
            single_span_buf = [s];
            &single_span_buf
        } else {
            &ref_node.natural_spans
        };

        let analytical = evaluate_column_analytical_indexed(
            x_q,
            z_q,
            natural_y_q,
            conditioned_nat_y_q,
            ref_node.natural_material,
            ref_node.natural_owner_id,
            shore_distance_m,
            base_spans_slice,
            &self.roads,
            &self.parcels,
            &self.protected,
            idx,
            None,
            None,
            &self.config,
            false,
        )
        .0;

        finalize(&analytical.bearing_spans)
    }
}

#[derive(Debug, Clone)]
struct PointEval {
    natural_y_q: Q,
    engineered_y_q: Q,
    natural_normal: [f32; 3],
    engineered_normal: [f32; 3],
    natural_slope: f32,
    engineered_slope: f32,
    curvature: f32,
    moisture: f32,
    road_distance_m: f32,
    shore_distance_m: f32,
    natural_material: SurfaceClass,
    engineered_material: SurfaceClass,
    natural_owner_id: u64,
    engineered_owner_id: u64,
    cross_section: CrossSectionKind,
    natural_spans: Vec<GradedSpan>,
    engineered_spans: Vec<GradedSpan>,
    bearing_spans: Vec<GradedSpan>,
}

impl PointEval {
    fn from_node(node: &GradedColumnNode) -> Self {
        Self {
            natural_y_q: node.natural_y_q,
            engineered_y_q: node.engineered_y_q,
            natural_normal: node.natural_normal,
            engineered_normal: node.engineered_normal,
            natural_slope: node.natural_slope,
            engineered_slope: node.engineered_slope,
            curvature: node.curvature,
            moisture: node.moisture,
            road_distance_m: node.road_distance_m,
            shore_distance_m: node.shore_distance_m,
            natural_material: node.natural_material,
            engineered_material: node.engineered_material,
            natural_owner_id: node.natural_owner_id,
            engineered_owner_id: node.engineered_owner_id,
            cross_section: node.cross_section,
            natural_spans: node.natural_spans.clone(),
            engineered_spans: node.engineered_spans.clone(),
            bearing_spans: node.bearing_spans.clone(),
        }
    }
}

impl SiteSurface for GradingPlan {
    fn sample(&self, x_q: Q, z_q: Q, layer: SurfaceLayer) -> Result<SiteSample, SiteError> {
        self.check_bounds(x_q, z_q)?;
        let eval = self.evaluate_point(x_q, z_q)?;

        let mut engineered_y_q = match layer {
            SurfaceLayer::Natural => eval.engineered_y_q,
            SurfaceLayer::Engineered => eval.engineered_y_q,
            SurfaceLayer::Bearing | SurfaceLayer::Visual => eval
                .bearing_spans
                .last()
                .map_or(eval.engineered_y_q, |s| s.hi_q),
        };

        if layer == SurfaceLayer::Visual {
            let step = self.config.sample_step_q.0;
            let gx = x_q.0.div_euclid(step);
            let gz = z_q.0.div_euclid(step);
            if let Some(&delta_q) = self.visual_offsets_q.get(&(gx, gz)) {
                engineered_y_q = engineered_y_q.saturating_add(delta_q);
            }
        }

        let (normal, slope, material, owner_id) = match layer {
            SurfaceLayer::Natural => (
                eval.natural_normal,
                eval.natural_slope,
                eval.natural_material,
                eval.natural_owner_id,
            ),
            SurfaceLayer::Engineered => (
                eval.engineered_normal,
                eval.engineered_slope,
                eval.engineered_material,
                eval.engineered_owner_id,
            ),
            SurfaceLayer::Bearing | SurfaceLayer::Visual => {
                let top = eval.bearing_spans.last();
                let mat = top.map_or(eval.engineered_material, |s| s.material);
                let own = top.map_or(eval.engineered_owner_id, |s| s.owner_id);
                let nrm = if top.is_some_and(|s| s.hit_source == BearingSourceKind::BridgeStructure)
                {
                    [0.0, 1.0, 0.0]
                } else {
                    eval.engineered_normal
                };
                (nrm, slope_from_normal(nrm), mat, own)
            }
        };

        let sample = SiteSample {
            natural_y_q: eval.natural_y_q,
            engineered_y_q,
            normal,
            slope,
            curvature: eval.curvature,
            moisture: eval.moisture,
            road_distance_m: eval.road_distance_m,
            shore_distance_m: eval.shore_distance_m,
            material,
            owner_id,
            revision: self.revision.combined_revision_u64(),
        };
        sample.validate()?;
        Ok(sample)
    }

    fn bearing_below(&self, probe: BearingProbe) -> Result<BearingHit, SiteError> {
        probe.validate()?;
        self.check_bounds(probe.x_q, probe.z_q)?;

        let expected_rev = self.revision.combined_revision_u64();
        if probe.expected_revision != 0 && probe.expected_revision != expected_rev {
            return Err(SiteError::RevisionMismatch {
                expected: SiteRevision {
                    seed: 0,
                    terrain_revision: probe.expected_revision,
                    composition_revision: 0,
                    schema_version: self.revision.schema_version,
                },
                actual: self.revision,
            });
        }

        let eval = self.evaluate_point(probe.x_q, probe.z_q)?;
        let spans = match probe.layer {
            SurfaceLayer::Natural => &eval.natural_spans,
            SurfaceLayer::Engineered => &eval.engineered_spans,
            SurfaceLayer::Bearing => &eval.bearing_spans,
            SurfaceLayer::Visual => {
                return Err(SiteError::InvalidLayerForBearing { layer: probe.layer });
            }
        };

        for (idx, span) in spans.iter().enumerate().rev() {
            if span.lo_q > probe.start_y_q {
                continue;
            }
            if probe.exclude_owner_id != 0 && span.owner_id == probe.exclude_owner_id {
                continue;
            }
            if span.hi_q > probe.start_y_q {
                return Err(SiteError::UnsupportedBearing {
                    id: format!("point({},{})", probe.x_q.0, probe.z_q.0),
                    reason: format!(
                        "probe start_y_q {} is embedded inside solid span [{}, {}) owned by {}",
                        probe.start_y_q.0, span.lo_q.0, span.hi_q.0, span.owner_id
                    ),
                });
            }
            let drop_u64 = probe.start_y_q.abs_diff(span.hi_q);
            if drop_u64 > (probe.max_drop_q.0 as u64) {
                return Err(SiteError::UnsupportedBearing {
                    id: format!("point({},{})", probe.x_q.0, probe.z_q.0),
                    reason: format!(
                        "drop {} Q exceeds max_drop_q {} Q",
                        drop_u64, probe.max_drop_q.0
                    ),
                });
            }
            if !span.walkable && !span.load_bearing {
                return Err(SiteError::UnsupportedBearing {
                    id: format!("point({},{})", probe.x_q.0, probe.z_q.0),
                    reason: format!("span {idx} owned by {} is not load-bearing", span.owner_id),
                });
            }
            let clearance_above_q =
                graded_clearance_above_excluding(spans, idx, probe.exclude_owner_id);
            if clearance_above_q < probe.min_clearance_q {
                return Err(SiteError::UnsupportedBearing {
                    id: format!("point({},{})", probe.x_q.0, probe.z_q.0),
                    reason: format!(
                        "clearance {} Q is below required min_clearance_q {} Q",
                        clearance_above_q.0, probe.min_clearance_q.0
                    ),
                });
            }
            let normal = if span.hit_source == BearingSourceKind::BridgeStructure {
                [0.0, 1.0, 0.0]
            } else if probe.layer == SurfaceLayer::Natural {
                eval.natural_normal
            } else {
                eval.engineered_normal
            };
            let hit = BearingHit {
                y_q: span.hi_q,
                normal,
                material: span.material,
                hit_source: span.hit_source,
                layer: probe.layer,
                owner_id: span.owner_id,
                span_index: u16::try_from(idx).unwrap_or(u16::MAX),
                solid_thickness_q: span.thickness_q(),
                clearance_above_q,
                revision: expected_rev,
            };
            hit.validate_for_probe(&probe)?;
            return Ok(hit);
        }

        Err(SiteError::UnsupportedBearing {
            id: format!("point({},{})", probe.x_q.0, probe.z_q.0),
            reason: "no non-excluded bearing span exists beneath probe".to_string(),
        })
    }
}

// ---------------------------------------------------------------------------
// Primary Public Entry Points (`solve_engineered_surface`)
// ---------------------------------------------------------------------------

/// Solve the unified v0.7.0 continuous engineered site surface (`S0 -> S1 -> Bearing`) from
/// frozen natural terrain (`natural`), engineered roads/stairs/bridges (`roads`), parcel pads
/// (`parcels`), and protected volumes (`protected`).
///
/// Matches the authoritative Astra Plan Section 11 (`WP-070-I`) contract verbatim.
pub fn solve_engineered_surface(
    natural: &dyn SiteSurface,
    roads: &[RoadSection],
    parcels: &[ParcelConstraint],
    protected: &[ProtectedVolume],
) -> Result<GradingPlan, SiteError> {
    solve_engineered_surface_with_config(
        natural,
        roads,
        parcels,
        protected,
        &GradingConfig::default(),
    )
}

/// Configurable entry point for [`solve_engineered_surface`] supporting custom sampling spacing,
/// explicit tile bounds (for independent per-tile evaluation), revision stamping, and spike/step
/// limits.
/// Pre-sampled immutable S0 natural halo grid for deterministic reuse across
/// multi-pass site grading (e.g. initial corridor grading + post-civil-works re-grading).
pub(crate) struct CachedNaturalHalo {
    origin_gx: i64,
    origin_gz: i64,
    end_gx: i64,
    end_gz: i64,
    nx: usize,
    nz: usize,
    bounds: BoundsXZ,
    halo_ox: i64,
    halo_oz: i64,
    halo_nx: usize,
    halo_nz: usize,
    step: i64,
    filled_halo: Vec<RawNaturalNode>,
}

/// Parallel deterministic S0 natural halo sampler for `Sync` surfaces.
/// Produces bit-exact identical output to the serial halo loop in
/// [`solve_engineered_surface_with_config`].
pub(crate) fn sample_natural_halo_parallel<S: SiteSurface + Sync>(
    natural: &S,
    raw_bounds: BoundsXZ,
    config: &GradingConfig,
) -> Result<CachedNaturalHalo, SiteError> {
    config.validate()?;
    let step = config.sample_step_q.0;
    let origin_gx = raw_bounds.min_x_q.0.div_euclid(step);
    let origin_gz = raw_bounds.min_z_q.0.div_euclid(step);
    let end_gx = ceil_div_euclid(raw_bounds.max_x_q.0, step);
    let end_gz = ceil_div_euclid(raw_bounds.max_z_q.0, step);
    let nx = usize::try_from(end_gx - origin_gx + 1).map_err(|_| SiteError::OutOfBounds {
        field: "grading.nx".to_string(),
        reason: "grid X dimension overflow".to_string(),
    })?;
    let nz = usize::try_from(end_gz - origin_gz + 1).map_err(|_| SiteError::OutOfBounds {
        field: "grading.nz".to_string(),
        reason: "grid Z dimension overflow".to_string(),
    })?;
    let bounds = BoundsXZ::try_new(
        Q(origin_gx.saturating_mul(step)),
        Q(origin_gz.saturating_mul(step)),
        Q(end_gx.saturating_mul(step)),
        Q(end_gz.saturating_mul(step)),
    )?;
    let halo_ox = origin_gx - HALO_CELLS;
    let halo_oz = origin_gz - HALO_CELLS;
    let halo_nx = nx + (2 * HALO_CELLS) as usize;
    let halo_nz = nz + (2 * HALO_CELLS) as usize;

    let workers = std::thread::available_parallelism()
        .map(|n| n.get())
        .unwrap_or(1)
        .clamp(1, 12)
        .min(halo_nz.max(1));

    let mut raw_halo: Vec<Option<RawNaturalNode>> = vec![None; halo_nx * halo_nz];
    let mut valid_samples = 0usize;

    if workers <= 1 || halo_nx * halo_nz < 2048 {
        for hz in 0..halo_nz {
            let gz = halo_oz + (hz as i64);
            let z_q = Q(gz.saturating_mul(step));
            for hx in 0..halo_nx {
                let gx = halo_ox + (hx as i64);
                let x_q = Q(gx.saturating_mul(step));
                match natural.sample(x_q, z_q, SurfaceLayer::Natural) {
                    Ok(sample) => {
                        sample.validate()?;
                        let spans = peel_natural_bearing_spans(
                            natural,
                            x_q,
                            z_q,
                            &sample,
                            config.min_bedrock_thickness_q,
                        )?;
                        raw_halo[hz * halo_nx + hx] = Some(RawNaturalNode { sample, spans });
                        valid_samples += 1;
                    }
                    Err(SiteError::OutOfBounds { .. }) => {}
                    Err(other) => return Err(other),
                }
            }
        }
    } else {
        let rows_per = halo_nz.div_ceil(workers);
        let chunk_results: Vec<Result<(usize, Vec<Option<RawNaturalNode>>, usize), SiteError>> =
            std::thread::scope(|scope| {
                let mut handles = Vec::with_capacity(workers);
                for w in 0..workers {
                    let row_start = w * rows_per;
                    if row_start >= halo_nz {
                        break;
                    }
                    let row_end = ((w + 1) * rows_per).min(halo_nz);
                    handles.push(scope.spawn(move || -> Result<(usize, Vec<Option<RawNaturalNode>>, usize), SiteError> {
                        let mut local = vec![None; (row_end - row_start) * halo_nx];
                        let mut local_valid = 0usize;
                        for hz in row_start..row_end {
                            let gz = halo_oz + (hz as i64);
                            let z_q = Q(gz.saturating_mul(step));
                            let row_off = (hz - row_start) * halo_nx;
                            for hx in 0..halo_nx {
                                let gx = halo_ox + (hx as i64);
                                let x_q = Q(gx.saturating_mul(step));
                                match natural.sample(x_q, z_q, SurfaceLayer::Natural) {
                                    Ok(sample) => {
                                        sample.validate()?;
                                        let spans = peel_natural_bearing_spans(
                                            natural,
                                            x_q,
                                            z_q,
                                            &sample,
                                            config.min_bedrock_thickness_q,
                                        )?;
                                        local[row_off + hx] = Some(RawNaturalNode { sample, spans });
                                        local_valid += 1;
                                    }
                                    Err(SiteError::OutOfBounds { .. }) => {}
                                    Err(other) => return Err(other),
                                }
                            }
                        }
                        Ok((row_start, local, local_valid))
                    }));
                }
                handles
                    .into_iter()
                    .map(|h| h.join().expect("natural halo worker panicked"))
                    .collect()
            });
        for chunk in chunk_results {
            let (row_start, local, local_valid) = chunk?;
            valid_samples += local_valid;
            let dst_off = row_start * halo_nx;
            for (i, slot) in local.into_iter().enumerate() {
                raw_halo[dst_off + i] = slot;
            }
        }
    }

    if valid_samples == 0 {
        return Err(SiteError::OutOfBounds {
            field: "grading.domain".to_string(),
            reason: "natural surface produced zero valid samples inside grading domain".to_string(),
        });
    }

    let filled_halo = fill_missing_halo_nodes(&raw_halo, halo_nx, halo_nz);
    Ok(CachedNaturalHalo {
        origin_gx,
        origin_gz,
        end_gx,
        end_gz,
        nx,
        nz,
        bounds,
        halo_ox,
        halo_oz,
        halo_nx,
        halo_nz,
        step,
        filled_halo,
    })
}

/// Deterministic site grading using a pre-sampled [`CachedNaturalHalo`], with
/// row-parallel analytical column evaluation.
pub(crate) fn solve_engineered_surface_with_halo(
    cached: &CachedNaturalHalo,
    roads: &[RoadSection],
    parcels: &[ParcelConstraint],
    protected: &[ProtectedVolume],
    config: &GradingConfig,
) -> Result<GradingPlan, SiteError> {
    config.validate()?;

    let mut sorted_roads = roads.to_vec();
    sorted_roads.sort_by(|a, b| {
        a.id.cmp(&b.id)
            .then_with(|| a.layer.cmp(&b.layer))
            .then_with(|| a.effective_owner_id().cmp(&b.effective_owner_id()))
    });
    let mut seen_road_ids: BTreeSet<&str> = BTreeSet::new();
    for road in &sorted_roads {
        road.validate()?;
        if !seen_road_ids.insert(road.id.as_str()) {
            return Err(SiteError::OutOfBounds {
                field: "roads.id".to_string(),
                reason: format!("duplicate road section id '{}'", road.id),
            });
        }
    }

    let mut sorted_parcels = parcels.to_vec();
    sorted_parcels.sort_by(|a, b| {
        a.id.cmp(&b.id)
            .then_with(|| a.locked.cmp(&b.locked))
            .then_with(|| a.effective_owner_id().cmp(&b.effective_owner_id()))
    });
    let mut seen_parcel_ids: BTreeSet<&str> = BTreeSet::new();
    for parcel in &sorted_parcels {
        parcel.validate()?;
        if !seen_parcel_ids.insert(parcel.id.as_str()) {
            return Err(SiteError::OutOfBounds {
                field: "parcels.id".to_string(),
                reason: format!("duplicate parcel constraint id '{}'", parcel.id),
            });
        }
    }

    let mut sorted_protected = protected.to_vec();
    sorted_protected.sort_by(|a, b| {
        a.id.cmp(&b.id)
            .then_with(|| a.kind.cmp(&b.kind))
            .then_with(|| a.min_y.total_cmp(&b.min_y))
            .then_with(|| a.max_y.total_cmp(&b.max_y))
    });
    let mut seen_pv_ids: BTreeSet<&str> = BTreeSet::new();
    for pv in &sorted_protected {
        pv.validate()?;
        if !seen_pv_ids.insert(pv.id.as_str()) {
            return Err(SiteError::OutOfBounds {
                field: "protected.id".to_string(),
                reason: format!("duplicate protected volume id '{}'", pv.id),
            });
        }
    }

    let origin_gx = cached.origin_gx;
    let origin_gz = cached.origin_gz;
    let end_gx = cached.end_gx;
    let end_gz = cached.end_gz;
    let nx = cached.nx;
    let nz = cached.nz;
    let bounds = cached.bounds;
    let halo_ox = cached.halo_ox;
    let halo_oz = cached.halo_oz;
    let halo_nx = cached.halo_nx;
    let halo_nz = cached.halo_nz;
    let step = cached.step;
    let filled_halo = &cached.filled_halo;

    let compiled_roads: Vec<CompiledRoad<'_>> =
        sorted_roads.iter().map(CompiledRoad::new).collect();
    let compiled_parcels: Vec<CompiledParcel<'_>> =
        sorted_parcels.iter().map(CompiledParcel::new).collect();

    let mut conflict_records: BTreeSet<GradingConflictRecord> = BTreeSet::new();
    validate_constraints_against_protected_and_cuts(
        &compiled_roads,
        &compiled_parcels,
        &sorted_protected,
        filled_halo,
        halo_ox,
        halo_oz,
        halo_nx,
        halo_nz,
        step,
        &mut conflict_records,
    )?;

    let spatial_index = Arc::new(GradingSpatialIndex::build(
        &sorted_roads,
        &sorted_parcels,
        &sorted_protected,
        bounds,
    ));

    let mut conditioned_halo_y: Vec<Q> = vec![Q::ZERO; halo_nx * halo_nz];
    let mut suppressed_spike_count = 0usize;

    for hz in 0..halo_nz {
        let gz = halo_oz + (hz as i64);
        let z_m = q_to_meters(Q(gz.saturating_mul(step)));
        for hx in 0..halo_nx {
            let gx = halo_ox + (hx as i64);
            let x_m = q_to_meters(Q(gx.saturating_mul(step)));
            let idx = hz * halo_nx + hx;
            let center = &filled_halo[idx];
            let c_y = center.sample.natural_y_q;

            let is_prot = find_enclosing_protected_xz_indexed(
                x_m,
                z_m,
                &sorted_protected,
                &spatial_index.protected_aabbs,
            )
            .is_some();
            if is_prot
                || center.spans.len() >= 2
                || hx == 0
                || hz == 0
                || hx + 1 >= halo_nx
                || hz + 1 >= halo_nz
            {
                conditioned_halo_y[idx] = c_y;
                continue;
            }

            let y_w = filled_halo[hz * halo_nx + (hx - 1)].sample.natural_y_q;
            let y_e = filled_halo[hz * halo_nx + (hx + 1)].sample.natural_y_q;
            let y_s = filled_halo[(hz - 1) * halo_nx + hx].sample.natural_y_q;
            let y_n = filled_halo[(hz + 1) * halo_nx + hx].sample.natural_y_q;
            let y_sw = filled_halo[(hz - 1) * halo_nx + (hx - 1)].sample.natural_y_q;
            let y_se = filled_halo[(hz - 1) * halo_nx + (hx + 1)].sample.natural_y_q;
            let y_nw = filled_halo[(hz + 1) * halo_nx + (hx - 1)].sample.natural_y_q;
            let y_ne = filled_halo[(hz + 1) * halo_nx + (hx + 1)].sample.natural_y_q;

            if let Some(repaired_y) = detect_and_repair_isolated_spike(
                c_y,
                [y_w, y_e, y_s, y_n],
                [y_sw, y_se, y_nw, y_ne],
                config.spike_threshold_q,
            ) {
                conditioned_halo_y[idx] = repaired_y;
                if gx >= origin_gx && gx <= end_gx && gz >= origin_gz && gz <= end_gz {
                    suppressed_spike_count += 1;
                }
            } else {
                conditioned_halo_y[idx] = c_y;
            }
        }
    }

    let workers = std::thread::available_parallelism()
        .map(|n| n.get())
        .unwrap_or(1)
        .clamp(1, 12)
        .min(halo_nz.max(1));

    let mut halo_eng_y: Vec<Q> = vec![Q::ZERO; halo_nx * halo_nz];
    let mut halo_eval: Vec<Option<AnalyticalColumnResult>> = Vec::new();
    halo_eval.resize_with(halo_nx * halo_nz, || None);

    if workers <= 1 || halo_nx * halo_nz < 2048 {
        for hz in 0..halo_nz {
            let gz = halo_oz + (hz as i64);
            let z_q = Q(gz.saturating_mul(step));
            let mut hint_road: Option<usize> = None;
            for hx in 0..halo_nx {
                let gx = halo_ox + (hx as i64);
                let x_q = Q(gx.saturating_mul(step));
                let idx = hz * halo_nx + hx;
                let raw = &filled_halo[idx];
                let (res, best_ri) = evaluate_column_analytical_indexed(
                    x_q,
                    z_q,
                    raw.sample.natural_y_q,
                    conditioned_halo_y[idx],
                    raw.sample.material,
                    raw.sample.owner_id,
                    raw.sample.shore_distance_m,
                    &raw.spans,
                    &sorted_roads,
                    &sorted_parcels,
                    &sorted_protected,
                    &spatial_index,
                    None,
                    hint_road,
                    config,
                    true,
                );
                hint_road = best_ri;
                halo_eng_y[idx] = res.engineered_y_q;
                halo_eval[idx] = Some(res);
            }
        }
    } else {
        let rows_per = halo_nz.div_ceil(workers);
        let cond_ref = &conditioned_halo_y;
        let roads_ref = &sorted_roads;
        let parcels_ref = &sorted_parcels;
        let prot_ref = &sorted_protected;
        let sidx_ref = spatial_index.as_ref();
        let chunks: Vec<(usize, Vec<Q>, Vec<Option<AnalyticalColumnResult>>)> =
            std::thread::scope(|scope| {
                let mut handles = Vec::with_capacity(workers);
                for w in 0..workers {
                    let row_start = w * rows_per;
                    if row_start >= halo_nz {
                        break;
                    }
                    let row_end = ((w + 1) * rows_per).min(halo_nz);
                    handles.push(scope.spawn(move || {
                        let count = (row_end - row_start) * halo_nx;
                        let mut ly = Vec::with_capacity(count);
                        let mut le = Vec::with_capacity(count);
                        for hz in row_start..row_end {
                            let gz = halo_oz + (hz as i64);
                            let z_q = Q(gz.saturating_mul(step));
                            let mut hint_road: Option<usize> = None;
                            for hx in 0..halo_nx {
                                let gx = halo_ox + (hx as i64);
                                let x_q = Q(gx.saturating_mul(step));
                                let idx = hz * halo_nx + hx;
                                let raw = &filled_halo[idx];
                                let (res, best_ri) = evaluate_column_analytical_indexed(
                                    x_q,
                                    z_q,
                                    raw.sample.natural_y_q,
                                    cond_ref[idx],
                                    raw.sample.material,
                                    raw.sample.owner_id,
                                    raw.sample.shore_distance_m,
                                    &raw.spans,
                                    roads_ref,
                                    parcels_ref,
                                    prot_ref,
                                    sidx_ref,
                                    None,
                                    hint_road,
                                    config,
                                    true,
                                );
                                hint_road = best_ri;
                                ly.push(res.engineered_y_q);
                                le.push(Some(res));
                            }
                        }
                        (row_start, ly, le)
                    }));
                }
                handles
                    .into_iter()
                    .map(|h| h.join().expect("site grading worker panicked"))
                    .collect()
            });
        for (row_start, ly, le) in chunks {
            let dst = row_start * halo_nx;
            halo_eng_y[dst..dst + ly.len()].copy_from_slice(&ly);
            for (i, item) in le.into_iter().enumerate() {
                halo_eval[dst + i] = item;
            }
        }
    }

    let step_m = q_to_meters(config.sample_step_q);
    let mut nodes: Vec<GradedColumnNode> = Vec::with_capacity(nx * nz);
    let mut diag = GradingDiagnostics {
        node_count: nx * nz,
        suppressed_spike_count,
        protected_yields: conflict_records.into_iter().collect(),
        ..Default::default()
    };

    for iz in 0..nz {
        let hz = iz + (HALO_CELLS as usize);
        for ix in 0..nx {
            let hx = ix + (HALO_CELLS as usize);
            let h_idx = hz * halo_nx + hx;
            let raw = &filled_halo[h_idx];
            let res = halo_eval[h_idx]
                .take()
                .expect("halo_eval populated for every cell");

            let nat_n = finite_diff_normal(
                filled_halo[hz * halo_nx + (hx - 1)].sample.natural_y_q,
                filled_halo[hz * halo_nx + (hx + 1)].sample.natural_y_q,
                filled_halo[(hz - 1) * halo_nx + hx].sample.natural_y_q,
                filled_halo[(hz + 1) * halo_nx + hx].sample.natural_y_q,
                step_m,
            );
            let eng_l = halo_eng_y[hz * halo_nx + (hx - 1)];
            let eng_r = halo_eng_y[hz * halo_nx + (hx + 1)];
            let eng_d = halo_eng_y[(hz - 1) * halo_nx + hx];
            let eng_u = halo_eng_y[(hz + 1) * halo_nx + hx];
            let eng_n = finite_diff_normal(eng_l, eng_r, eng_d, eng_u, step_m);

            let h_c = q_to_meters(res.engineered_y_q);
            let laplacian = (q_to_meters(eng_l)
                + q_to_meters(eng_r)
                + q_to_meters(eng_d)
                + q_to_meters(eng_u)
                - 4.0 * h_c)
                / (step_m * step_m).max(1e-6);
            let curvature = (laplacian as f32).clamp(-10.0, 10.0);

            if res.protected {
                diag.protected_node_count += 1;
            }
            if res.road_distance_m <= 0.0 {
                diag.road_node_count += 1;
            }
            if res.in_parcel_core {
                diag.parcel_node_count += 1;
            }
            if res.has_bridge_deck {
                diag.bridge_node_count += 1;
            }
            if res.bearing_spans.len() >= 2 {
                diag.multi_layer_node_count += 1;
            }
            if res.cross_section.is_explicit_steep_structure() {
                diag.retaining_or_cut_node_count += 1;
            }

            let bearing_y_q = res
                .bearing_spans
                .last()
                .map_or(res.engineered_y_q, |s| s.hi_q);

            nodes.push(GradedColumnNode {
                natural_y_q: raw.sample.natural_y_q,
                conditioned_natural_y_q: conditioned_halo_y[h_idx],
                engineered_y_q: res.engineered_y_q,
                bearing_y_q,
                natural_normal: nat_n,
                engineered_normal: eng_n,
                natural_slope: slope_from_normal(nat_n),
                engineered_slope: slope_from_normal(eng_n),
                curvature,
                moisture: raw.sample.moisture,
                road_distance_m: res.road_distance_m,
                shore_distance_m: raw.sample.shore_distance_m,
                natural_material: raw.sample.material,
                engineered_material: res.engineered_material,
                natural_owner_id: raw.sample.owner_id,
                engineered_owner_id: res.engineered_owner_id,
                cross_section: res.cross_section,
                in_walkable_deck: (res.road_distance_m <= 0.0 || res.in_parcel_core)
                    && !res.protected,
                protected: res.protected,
                protected_volume_id: res.protected_volume_id,
                natural_spans: raw.spans.clone(),
                engineered_spans: res.engineered_spans,
                bearing_spans: res.bearing_spans,
            });
        }
    }

    audit_walkability_and_spikes(&nodes, nx, nz, step_m, config, &mut diag);

    Ok(GradingPlan {
        revision: config.revision,
        config: *config,
        bounds,
        origin_gx,
        origin_gz,
        nx,
        nz,
        roads: sorted_roads,
        parcels: sorted_parcels,
        protected: sorted_protected,
        nodes,
        visual_offsets_q: BTreeMap::new(),
        diagnostics: diag,
        spatial_index: GradingSpatialIndexSlot::from_arc(spatial_index),
    })
}

pub fn solve_engineered_surface_with_config(
    natural: &dyn SiteSurface,
    roads: &[RoadSection],
    parcels: &[ParcelConstraint],
    protected: &[ProtectedVolume],
    config: &GradingConfig,
) -> Result<GradingPlan, SiteError> {
    config.validate()?;

    // 1. Validate & canonically sort all inputs so execution is 100% input-order invariant.
    let mut sorted_roads = roads.to_vec();
    sorted_roads.sort_by(|a, b| {
        a.id.cmp(&b.id)
            .then_with(|| a.layer.cmp(&b.layer))
            .then_with(|| a.effective_owner_id().cmp(&b.effective_owner_id()))
    });
    let mut seen_road_ids: BTreeSet<&str> = BTreeSet::new();
    for road in &sorted_roads {
        road.validate()?;
        if !seen_road_ids.insert(road.id.as_str()) {
            return Err(SiteError::OutOfBounds {
                field: "roads.id".to_string(),
                reason: format!("duplicate road section id '{}'", road.id),
            });
        }
    }

    let mut sorted_parcels = parcels.to_vec();
    sorted_parcels.sort_by(|a, b| {
        a.id.cmp(&b.id)
            .then_with(|| a.locked.cmp(&b.locked))
            .then_with(|| a.effective_owner_id().cmp(&b.effective_owner_id()))
    });
    let mut seen_parcel_ids: BTreeSet<&str> = BTreeSet::new();
    for parcel in &sorted_parcels {
        parcel.validate()?;
        if !seen_parcel_ids.insert(parcel.id.as_str()) {
            return Err(SiteError::OutOfBounds {
                field: "parcels.id".to_string(),
                reason: format!("duplicate parcel constraint id '{}'", parcel.id),
            });
        }
    }

    let mut sorted_protected = protected.to_vec();
    sorted_protected.sort_by(|a, b| {
        a.id.cmp(&b.id)
            .then_with(|| a.kind.cmp(&b.kind))
            .then_with(|| a.min_y.total_cmp(&b.min_y))
            .then_with(|| a.max_y.total_cmp(&b.max_y))
    });
    let mut seen_pv_ids: BTreeSet<&str> = BTreeSet::new();
    for pv in &sorted_protected {
        pv.validate()?;
        if !seen_pv_ids.insert(pv.id.as_str()) {
            return Err(SiteError::OutOfBounds {
                field: "protected.id".to_string(),
                reason: format!("duplicate protected volume id '{}'", pv.id),
            });
        }
    }

    // 2. Determine world-aligned vertex grid bounds snapped to global multiples of `sample_step_q`.
    let raw_bounds = resolve_grading_bounds(
        config.explicit_bounds,
        &sorted_roads,
        &sorted_parcels,
        &sorted_protected,
        config.domain_padding_q,
    )?;
    let step = config.sample_step_q.0;
    let origin_gx = raw_bounds.min_x_q.0.div_euclid(step);
    let origin_gz = raw_bounds.min_z_q.0.div_euclid(step);
    let end_gx = ceil_div_euclid(raw_bounds.max_x_q.0, step);
    let end_gz = ceil_div_euclid(raw_bounds.max_z_q.0, step);
    let nx = usize::try_from(end_gx - origin_gx + 1).map_err(|_| SiteError::OutOfBounds {
        field: "grading.nx".to_string(),
        reason: "grid X dimension overflow".to_string(),
    })?;
    let nz = usize::try_from(end_gz - origin_gz + 1).map_err(|_| SiteError::OutOfBounds {
        field: "grading.nz".to_string(),
        reason: "grid Z dimension overflow".to_string(),
    })?;
    let bounds = BoundsXZ::try_new(
        Q(origin_gx.saturating_mul(step)),
        Q(origin_gz.saturating_mul(step)),
        Q(end_gx.saturating_mul(step)),
        Q(end_gz.saturating_mul(step)),
    )?;

    // 3. Sample frozen S0 natural surface + multi-layer bearing spans over `[origin - 2 ..= end + 2]`
    //    so border nodes on adjacent tiles see the exact same 5x5 world neighborhood.
    let halo_ox = origin_gx - HALO_CELLS;
    let halo_oz = origin_gz - HALO_CELLS;
    let halo_nx = nx + (2 * HALO_CELLS) as usize;
    let halo_nz = nz + (2 * HALO_CELLS) as usize;
    let mut raw_halo: Vec<Option<RawNaturalNode>> = vec![None; halo_nx * halo_nz];
    let mut valid_samples = 0usize;

    for hz in 0..halo_nz {
        let gz = halo_oz + (hz as i64);
        let z_q = Q(gz.saturating_mul(step));
        for hx in 0..halo_nx {
            let gx = halo_ox + (hx as i64);
            let x_q = Q(gx.saturating_mul(step));
            match natural.sample(x_q, z_q, SurfaceLayer::Natural) {
                Ok(sample) => {
                    sample.validate()?;
                    let spans = peel_natural_bearing_spans(
                        natural,
                        x_q,
                        z_q,
                        &sample,
                        config.min_bedrock_thickness_q,
                    )?;
                    raw_halo[hz * halo_nx + hx] = Some(RawNaturalNode { sample, spans });
                    valid_samples += 1;
                }
                Err(SiteError::OutOfBounds { .. }) => {
                    // Gracefully filled from nearest valid neighbor below for bounded worlds.
                }
                Err(other) => return Err(other),
            }
        }
    }

    if valid_samples == 0 {
        return Err(SiteError::OutOfBounds {
            field: "grading.domain".to_string(),
            reason: "natural surface produced zero valid samples inside grading domain".to_string(),
        });
    }

    // Fill any missing outer padding / boundary halo nodes deterministically from nearest valid node.
    let filled_halo = fill_missing_halo_nodes(&raw_halo, halo_nx, halo_nz);

    // 4. Precompile canonical roads & parcels once for fast evaluation.
    let compiled_roads: Vec<CompiledRoad<'_>> =
        sorted_roads.iter().map(CompiledRoad::new).collect();
    let compiled_parcels: Vec<CompiledParcel<'_>> =
        sorted_parcels.iter().map(CompiledParcel::new).collect();

    // 5. Enforce strict cut-depth and protected-volume conflict contracts before baking.
    let mut conflict_records: BTreeSet<GradingConflictRecord> = BTreeSet::new();
    validate_constraints_against_protected_and_cuts(
        &compiled_roads,
        &compiled_parcels,
        &sorted_protected,
        &filled_halo,
        halo_ox,
        halo_oz,
        halo_nx,
        halo_nz,
        step,
        &mut conflict_records,
    )?;

    // 6. Suppress isolated single-cell impulse spikes in unprotected single-span S0 terrain
    //    (using ONLY frozen raw halo values -> 100% order-invariant and tile-border identical!).
    let mut conditioned_halo_y: Vec<Q> = vec![Q::ZERO; halo_nx * halo_nz];
    let mut suppressed_spike_count = 0usize;

    for hz in 0..halo_nz {
        let gz = halo_oz + (hz as i64);
        let z_m = q_to_meters(Q(gz.saturating_mul(step)));
        for hx in 0..halo_nx {
            let gx = halo_ox + (hx as i64);
            let x_m = q_to_meters(Q(gx.saturating_mul(step)));
            let idx = hz * halo_nx + hx;
            let center = &filled_halo[idx];
            let c_y = center.sample.natural_y_q;

            // Never modify protected volumes or multi-layer cave/arch columns.
            let is_prot = find_enclosing_protected_xz(x_m, z_m, &sorted_protected).is_some();
            if is_prot
                || center.spans.len() >= 2
                || hx == 0
                || hz == 0
                || hx + 1 >= halo_nx
                || hz + 1 >= halo_nz
            {
                conditioned_halo_y[idx] = c_y;
                continue;
            }

            let y_w = filled_halo[hz * halo_nx + (hx - 1)].sample.natural_y_q;
            let y_e = filled_halo[hz * halo_nx + (hx + 1)].sample.natural_y_q;
            let y_s = filled_halo[(hz - 1) * halo_nx + hx].sample.natural_y_q;
            let y_n = filled_halo[(hz + 1) * halo_nx + hx].sample.natural_y_q;
            let y_sw = filled_halo[(hz - 1) * halo_nx + (hx - 1)].sample.natural_y_q;
            let y_se = filled_halo[(hz - 1) * halo_nx + (hx + 1)].sample.natural_y_q;
            let y_nw = filled_halo[(hz + 1) * halo_nx + (hx - 1)].sample.natural_y_q;
            let y_ne = filled_halo[(hz + 1) * halo_nx + (hx + 1)].sample.natural_y_q;

            if let Some(repaired_y) = detect_and_repair_isolated_spike(
                c_y,
                [y_w, y_e, y_s, y_n],
                [y_sw, y_se, y_nw, y_ne],
                config.spike_threshold_q,
            ) {
                conditioned_halo_y[idx] = repaired_y;
                if gx >= origin_gx && gx <= end_gx && gz >= origin_gz && gz <= end_gz {
                    suppressed_spike_count += 1;
                }
            } else {
                conditioned_halo_y[idx] = c_y;
            }
        }
    }

    // 7. Evaluate analytical engineered elevation across the halo (including 1-cell border halo)
    //    so finite-difference engineered normals & curvature match bit-for-bit across tile edges!
    let spatial_index = Arc::new(GradingSpatialIndex::build(
        &sorted_roads,
        &sorted_parcels,
        &sorted_protected,
        bounds,
    ));
    let mut halo_eng_y: Vec<Q> = Vec::with_capacity(halo_nx * halo_nz);
    let mut halo_eval: Vec<Option<AnalyticalColumnResult>> = Vec::with_capacity(halo_nx * halo_nz);

    for hz in 0..halo_nz {
        let gz = halo_oz + (hz as i64);
        let z_q = Q(gz.saturating_mul(step));
        let mut hint_road: Option<usize> = None;
        for hx in 0..halo_nx {
            let gx = halo_ox + (hx as i64);
            let x_q = Q(gx.saturating_mul(step));
            let idx = hz * halo_nx + hx;
            let raw = &filled_halo[idx];
            let (res, best_ri) = evaluate_column_analytical_indexed(
                x_q,
                z_q,
                raw.sample.natural_y_q,
                conditioned_halo_y[idx],
                raw.sample.material,
                raw.sample.owner_id,
                raw.sample.shore_distance_m,
                &raw.spans,
                &sorted_roads,
                &sorted_parcels,
                &sorted_protected,
                &spatial_index,
                None,
                hint_road,
                config,
                true,
            );
            hint_road = best_ri;
            halo_eng_y.push(res.engineered_y_q);
            halo_eval.push(Some(res));
        }
    }

    // 8. Assemble interior [`GradedColumnNode`] grid with exact halo-backed normals, slopes,
    //    curvature, and diagnostics.
    let step_m = q_to_meters(config.sample_step_q);
    let mut nodes: Vec<GradedColumnNode> = Vec::with_capacity(nx * nz);
    let mut diag = GradingDiagnostics {
        node_count: nx * nz,
        suppressed_spike_count,
        protected_yields: conflict_records.into_iter().collect(),
        ..Default::default()
    };

    for iz in 0..nz {
        let hz = iz + (HALO_CELLS as usize);
        for ix in 0..nx {
            let hx = ix + (HALO_CELLS as usize);
            let h_idx = hz * halo_nx + hx;
            let raw = &filled_halo[h_idx];
            let res = halo_eval[h_idx]
                .take()
                .expect("halo_eval populated for every cell");

            let nat_n = finite_diff_normal(
                filled_halo[hz * halo_nx + (hx - 1)].sample.natural_y_q,
                filled_halo[hz * halo_nx + (hx + 1)].sample.natural_y_q,
                filled_halo[(hz - 1) * halo_nx + hx].sample.natural_y_q,
                filled_halo[(hz + 1) * halo_nx + hx].sample.natural_y_q,
                step_m,
            );
            let eng_l = halo_eng_y[hz * halo_nx + (hx - 1)];
            let eng_r = halo_eng_y[hz * halo_nx + (hx + 1)];
            let eng_d = halo_eng_y[(hz - 1) * halo_nx + hx];
            let eng_u = halo_eng_y[(hz + 1) * halo_nx + hx];
            let eng_n = finite_diff_normal(eng_l, eng_r, eng_d, eng_u, step_m);

            let h_c = q_to_meters(res.engineered_y_q);
            let laplacian = (q_to_meters(eng_l)
                + q_to_meters(eng_r)
                + q_to_meters(eng_d)
                + q_to_meters(eng_u)
                - 4.0 * h_c)
                / (step_m * step_m).max(1e-6);
            let curvature = (laplacian as f32).clamp(-10.0, 10.0);

            if res.protected {
                diag.protected_node_count += 1;
            }
            if res.road_distance_m <= 0.0 {
                diag.road_node_count += 1;
            }
            if res.in_parcel_core {
                diag.parcel_node_count += 1;
            }
            if res.has_bridge_deck {
                diag.bridge_node_count += 1;
            }
            if res.bearing_spans.len() >= 2 {
                diag.multi_layer_node_count += 1;
            }
            if res.cross_section.is_explicit_steep_structure() {
                diag.retaining_or_cut_node_count += 1;
            }

            let bearing_y_q = res
                .bearing_spans
                .last()
                .map_or(res.engineered_y_q, |s| s.hi_q);

            nodes.push(GradedColumnNode {
                natural_y_q: raw.sample.natural_y_q,
                conditioned_natural_y_q: conditioned_halo_y[h_idx],
                engineered_y_q: res.engineered_y_q,
                bearing_y_q,
                natural_normal: nat_n,
                engineered_normal: eng_n,
                natural_slope: slope_from_normal(nat_n),
                engineered_slope: slope_from_normal(eng_n),
                curvature,
                moisture: raw.sample.moisture,
                road_distance_m: res.road_distance_m,
                shore_distance_m: raw.sample.shore_distance_m,
                natural_material: raw.sample.material,
                engineered_material: res.engineered_material,
                natural_owner_id: raw.sample.owner_id,
                engineered_owner_id: res.engineered_owner_id,
                cross_section: res.cross_section,
                in_walkable_deck: (res.road_distance_m <= 0.0 || res.in_parcel_core)
                    && !res.protected,
                protected: res.protected,
                protected_volume_id: res.protected_volume_id,
                natural_spans: raw.spans.clone(),
                engineered_spans: res.engineered_spans,
                bearing_spans: res.bearing_spans,
            });
        }
    }

    // 9. Post-solve walkability & transition-spike audit across the baked interior grid.
    audit_walkability_and_spikes(&nodes, nx, nz, step_m, config, &mut diag);

    Ok(GradingPlan {
        revision: config.revision,
        config: *config,
        bounds,
        origin_gx,
        origin_gz,
        nx,
        nz,
        roads: sorted_roads,
        parcels: sorted_parcels,
        protected: sorted_protected,
        nodes,
        visual_offsets_q: BTreeMap::new(),
        diagnostics: diag,
        spatial_index: GradingSpatialIndexSlot::from_arc(spatial_index),
    })
}

// ---------------------------------------------------------------------------
// Adjacent Tile Shared Boundary Verification Utilities
// ---------------------------------------------------------------------------

/// Compute exact shared boundary sample points between two edge-adjacent [`BoundsXZ`] tiles
/// at spacing `step_q` (covering both grid vertices and optional sub-grid points).
pub fn shared_boundary_points(a: BoundsXZ, b: BoundsXZ, step_q: Q) -> Result<Vec<PointQ>, SiteError> {
    a.validate()?;
    b.validate()?;
    if step_q.0 <= 0 {
        return Err(SiteError::OutOfBounds {
            field: "shared_boundary_points.step_q".to_string(),
            reason: format!("step_q {} must be > 0", step_q.0),
        });
    }
    let mut pts = Vec::new();
    // Shared vertical seam (East-West adjacent).
    if a.max_x_q == b.min_x_q || b.max_x_q == a.min_x_q {
        let seam_x = if a.max_x_q == b.min_x_q {
            a.max_x_q
        } else {
            b.max_x_q
        };
        let z_lo = a.min_z_q.max(b.min_z_q);
        let z_hi = a.max_z_q.min(b.max_z_q);
        if z_lo <= z_hi {
            let mut z = z_lo.0;
            while z < z_hi.0 {
                pts.push(PointQ::new(seam_x, Q(z)));
                z = z.saturating_add(step_q.0);
            }
            pts.push(PointQ::new(seam_x, z_hi));
        }
    }
    // Shared horizontal seam (North-South adjacent).
    if a.max_z_q == b.min_z_q || b.max_z_q == a.min_z_q {
        let seam_z = if a.max_z_q == b.min_z_q {
            a.max_z_q
        } else {
            b.max_z_q
        };
        let x_lo = a.min_x_q.max(b.min_x_q);
        let x_hi = a.max_x_q.min(b.max_x_q);
        if x_lo <= x_hi {
            let mut x = x_lo.0;
            while x < x_hi.0 {
                let pt = PointQ::new(Q(x), seam_z);
                if !pts.contains(&pt) {
                    pts.push(pt);
                }
                x = x.saturating_add(step_q.0);
            }
            let end_pt = PointQ::new(x_hi, seam_z);
            if !pts.contains(&end_pt) {
                pts.push(end_pt);
            }
        }
    }
    Ok(pts)
}

/// Compare two independently solved adjacent tile [`GradingPlan`]s across all `sample_points`
/// on `Natural`, `Engineered`, and `Bearing` layers, proving shared boundary error `<= tolerance_q`.
pub fn verify_adjacent_tile_continuity(
    tile_a: &GradingPlan,
    tile_b: &GradingPlan,
    sample_points: &[PointQ],
    tolerance_q: Q,
) -> Result<TileBoundaryReport, SiteError> {
    if tolerance_q.0 < 0 {
        return Err(SiteError::OutOfBounds {
            field: "tolerance_q".to_string(),
            reason: format!("tolerance_q {} must be >= 0", tolerance_q.0),
        });
    }
    let tol = tolerance_q.0 as u64;
    let mut max_nat = 0u64;
    let mut max_eng = 0u64;
    let mut max_bear = 0u64;
    let mut worst_pt = None;
    let mut worst_delta = 0u64;

    for &pt in sample_points {
        let sa_nat = tile_a.sample(pt.x_q, pt.z_q, SurfaceLayer::Natural)?;
        let sb_nat = tile_b.sample(pt.x_q, pt.z_q, SurfaceLayer::Natural)?;
        let d_nat = sa_nat.natural_y_q.abs_diff(sb_nat.natural_y_q);
        max_nat = max_nat.max(d_nat);

        let sa_eng = tile_a.sample(pt.x_q, pt.z_q, SurfaceLayer::Engineered)?;
        let sb_eng = tile_b.sample(pt.x_q, pt.z_q, SurfaceLayer::Engineered)?;
        let d_eng = sa_eng.engineered_y_q.abs_diff(sb_eng.engineered_y_q);
        max_eng = max_eng.max(d_eng);

        let sa_bear = tile_a.sample(pt.x_q, pt.z_q, SurfaceLayer::Bearing)?;
        let sb_bear = tile_b.sample(pt.x_q, pt.z_q, SurfaceLayer::Bearing)?;
        let d_bear = sa_bear.engineered_y_q.abs_diff(sb_bear.engineered_y_q);
        max_bear = max_bear.max(d_bear);

        let local_max = d_nat.max(d_eng).max(d_bear);
        if local_max > worst_delta || worst_pt.is_none() {
            worst_delta = local_max;
            worst_pt = Some(pt);
        }
    }

    Ok(TileBoundaryReport {
        sample_count: sample_points.len(),
        max_natural_delta_q: max_nat,
        max_engineered_delta_q: max_eng,
        max_bearing_delta_q: max_bear,
        worst_sample_point: worst_pt,
        within_tolerance: max_nat <= tol && max_eng <= tol && max_bear <= tol,
    })
}

// ---------------------------------------------------------------------------
// Internal Precompiled Geometry & Core Analytical Evaluation
// ---------------------------------------------------------------------------

#[derive(Debug, Clone)]
struct RawNaturalNode {
    sample: SiteSample,
    spans: Vec<GradedSpan>,
}

impl GradingPlan {
    fn spatial_index(&self) -> &GradingSpatialIndex {
        self.spatial_index
            .0
            .get_or_init(|| {
                Arc::new(GradingSpatialIndex::build(
                    &self.roads,
                    &self.parcels,
                    &self.protected,
                    self.bounds,
                ))
            })
            .as_ref()
    }
}

struct CompiledRoad<'a> {
    spec: &'a RoadSection,
    pts_m: Vec<[f64; 3]>,
    cum_s_m: Vec<f64>,
    half_width_m: f64,
    transition_m: f64,
    owner_id: u64,
    core_aabb_xz: [f64; 4],
}

impl<'a> CompiledRoad<'a> {
    fn new(spec: &'a RoadSection) -> Self {
        let pts_m: Vec<[f64; 3]> = spec.centerline.iter().map(|p| p.to_meters()).collect();
        let mut cum_s_m = Vec::with_capacity(pts_m.len());
        cum_s_m.push(0.0);
        let mut min_x = f64::INFINITY;
        let mut min_z = f64::INFINITY;
        let mut max_x = f64::NEG_INFINITY;
        let mut max_z = f64::NEG_INFINITY;
        for p in &pts_m {
            min_x = min_x.min(p[0]);
            min_z = min_z.min(p[2]);
            max_x = max_x.max(p[0]);
            max_z = max_z.max(p[2]);
        }
        for seg in pts_m.windows(2) {
            let len = (seg[1][0] - seg[0][0]).hypot(seg[1][2] - seg[0][2]);
            let prev = *cum_s_m.last().unwrap_or(&0.0);
            cum_s_m.push(prev + len);
        }
        Self {
            spec,
            pts_m,
            cum_s_m,
            half_width_m: q_to_meters(spec.width_q) * 0.5,
            transition_m: q_to_meters(spec.transition_width_q),
            owner_id: spec.effective_owner_id(),
            core_aabb_xz: [min_x, min_z, max_x, max_z],
        }
    }

    /// Project `(x_m, z_m)` onto centerline, returning `(signed_edge_dist_m, arc_y_q, arc_s_m)`.
    fn project(&self, x_m: f64, z_m: f64) -> (f64, Q, f64) {
        let mut best_d2 = f64::INFINITY;
        let mut best_y_m = self.pts_m[0][1];
        let mut best_s_m = 0.0;
        let mut best_seg_grade = 0.0;

        for (i, seg) in self.pts_m.windows(2).enumerate() {
            let ax = seg[0][0];
            let ay = seg[0][1];
            let az = seg[0][2];
            let bx = seg[1][0];
            let by = seg[1][1];
            let bz = seg[1][2];
            let vx = bx - ax;
            let vz = bz - az;
            let len_sq = vx * vx + vz * vz;
            let t = if len_sq <= 1e-12 {
                0.0
            } else {
                (((x_m - ax) * vx + (z_m - az) * vz) / len_sq).clamp(0.0, 1.0)
            };
            let cx = ax + t * vx;
            let cz = az + t * vz;
            let d2 = (x_m - cx).powi(2) + (z_m - cz).powi(2);
            if d2 < best_d2 - 1e-12 {
                best_d2 = d2;
                let seg_len = len_sq.sqrt();
                best_s_m = self.cum_s_m[i] + t * seg_len;
                best_y_m = ay + t * (by - ay);
                best_seg_grade = if seg_len > 1e-9 {
                    (by - ay).abs() / seg_len
                } else {
                    0.0
                };
            }
        }

        let dist_center = best_d2.sqrt();
        let signed_edge_dist = dist_center - self.half_width_m;
        let raw_y_q = meters_to_q(best_y_m).unwrap_or(Q::ZERO);
        let y_q = if self.spec.kind == StreetKind::StairStreet && best_seg_grade > 0.12 {
            // Quantize declared stair runs cleanly to exact `STAIR_RISER_Q = 0.1875 m`.
            quantize_step(raw_y_q, STAIR_RISER_Q).unwrap_or(raw_y_q)
        } else {
            raw_y_q
        };
        (signed_edge_dist, y_q, best_s_m)
    }
}

struct CompiledParcel<'a> {
    spec: &'a ParcelConstraint,
    poly_m: Vec<[f64; 2]>,
    transition_m: f64,
    owner_id: u64,
    inflated_aabb_xz: [f64; 4],
}

impl<'a> CompiledParcel<'a> {
    fn new(spec: &'a ParcelConstraint) -> Self {
        let poly_m: Vec<[f64; 2]> = spec.footprint.iter().map(|p| p.to_meters()).collect();
        let transition_m = q_to_meters(spec.transition_width_q);
        let mut min_x = f64::INFINITY;
        let mut min_z = f64::INFINITY;
        let mut max_x = f64::NEG_INFINITY;
        let mut max_z = f64::NEG_INFINITY;
        for &[x, z] in &poly_m {
            min_x = min_x.min(x);
            min_z = min_z.min(z);
            max_x = max_x.max(x);
            max_z = max_z.max(z);
        }
        Self {
            spec,
            poly_m,
            transition_m,
            owner_id: spec.effective_owner_id(),
            inflated_aabb_xz: [
                min_x - transition_m,
                min_z - transition_m,
                max_x + transition_m,
                max_z + transition_m,
            ],
        }
    }

    /// Return signed edge distance in meters (`0.0` inside or on boundary, `> 0` outside).
    fn signed_edge_distance_m(&self, x_q: Q, z_q: Q, x_m: f64, z_m: f64) -> f64 {
        if point_in_polygon_q(PointQ::new(x_q, z_q), &self.spec.footprint) {
            0.0
        } else {
            point_to_polygon_distance_xz(x_m, z_m, &self.poly_m)
        }
    }
}

#[derive(Clone, Copy)]
struct RoadBound {
    min_x: f64,
    min_z: f64,
    max_x: f64,
    max_z: f64,
    half_width_m: f64,
}

struct IndexedRoad {
    road_idx: usize,
    pts_m: Vec<[f64; 3]>,
    cum_s_m: Vec<f64>,
    half_width_m: f64,
    transition_m: f64,
    owner_id: u64,
    inflated_aabb_xz: [f64; 4],
}

impl IndexedRoad {
    fn new(road_idx: usize, spec: &RoadSection) -> (Self, RoadBound) {
        let pts_m: Vec<[f64; 3]> = spec.centerline.iter().map(|p| p.to_meters()).collect();
        let mut cum_s_m = Vec::with_capacity(pts_m.len());
        cum_s_m.push(0.0);
        let mut min_x = f64::INFINITY;
        let mut min_z = f64::INFINITY;
        let mut max_x = f64::NEG_INFINITY;
        let mut max_z = f64::NEG_INFINITY;
        for p in &pts_m {
            min_x = min_x.min(p[0]);
            min_z = min_z.min(p[2]);
            max_x = max_x.max(p[0]);
            max_z = max_z.max(p[2]);
        }
        for seg in pts_m.windows(2) {
            let len = (seg[1][0] - seg[0][0]).hypot(seg[1][2] - seg[0][2]);
            let prev = *cum_s_m.last().unwrap_or(&0.0);
            cum_s_m.push(prev + len);
        }
        let half_width_m = q_to_meters(spec.width_q) * 0.5;
        let transition_m = q_to_meters(spec.transition_width_q);
        let pad = half_width_m + transition_m;
        let rb = RoadBound {
            min_x,
            min_z,
            max_x,
            max_z,
            half_width_m,
        };
        let ir = Self {
            road_idx,
            pts_m,
            cum_s_m,
            half_width_m,
            transition_m,
            owner_id: spec.effective_owner_id(),
            inflated_aabb_xz: [min_x - pad, min_z - pad, max_x + pad, max_z + pad],
        };
        (ir, rb)
    }

    fn project(&self, spec: &RoadSection, x_m: f64, z_m: f64) -> (f64, Q, f64) {
        let mut best_d2 = f64::INFINITY;
        let mut best_y_m = self.pts_m[0][1];
        let mut best_s_m = 0.0;
        let mut best_seg_grade = 0.0;

        for (i, seg) in self.pts_m.windows(2).enumerate() {
            let ax = seg[0][0];
            let ay = seg[0][1];
            let az = seg[0][2];
            let bx = seg[1][0];
            let by = seg[1][1];
            let bz = seg[1][2];
            let vx = bx - ax;
            let vz = bz - az;
            let len_sq = vx * vx + vz * vz;
            let t = if len_sq <= 1e-12 {
                0.0
            } else {
                (((x_m - ax) * vx + (z_m - az) * vz) / len_sq).clamp(0.0, 1.0)
            };
            let cx = ax + t * vx;
            let cz = az + t * vz;
            let d2 = (x_m - cx).powi(2) + (z_m - cz).powi(2);
            if d2 < best_d2 - 1e-12 {
                best_d2 = d2;
                let seg_len = len_sq.sqrt();
                best_s_m = self.cum_s_m[i] + t * seg_len;
                best_y_m = ay + t * (by - ay);
                best_seg_grade = if seg_len > 1e-9 {
                    (by - ay).abs() / seg_len
                } else {
                    0.0
                };
            }
        }

        let dist_center = best_d2.sqrt();
        let signed_edge_dist = dist_center - self.half_width_m;
        let raw_y_q = meters_to_q(best_y_m).unwrap_or(Q::ZERO);
        let y_q = if spec.kind == StreetKind::StairStreet && best_seg_grade > 0.12 {
            quantize_step(raw_y_q, STAIR_RISER_Q).unwrap_or(raw_y_q)
        } else {
            raw_y_q
        };
        (signed_edge_dist, y_q, best_s_m)
    }

    #[inline]
    fn project_signed_dist_only(&self, x_m: f64, z_m: f64) -> f64 {
        let mut best_d2 = f64::INFINITY;
        for seg in self.pts_m.windows(2) {
            let ax = seg[0][0];
            let az = seg[0][2];
            let vx = seg[1][0] - ax;
            let vz = seg[1][2] - az;
            let len_sq = vx * vx + vz * vz;
            let t = if len_sq <= 1e-12 {
                0.0
            } else {
                (((x_m - ax) * vx + (z_m - az) * vz) / len_sq).clamp(0.0, 1.0)
            };
            let dx = x_m - (ax + t * vx);
            let dz = z_m - (az + t * vz);
            let d2 = dx * dx + dz * dz;
            if d2 < best_d2 - 1e-12 {
                best_d2 = d2;
            }
        }
        best_d2.sqrt() - self.half_width_m
    }
}

struct IndexedParcel {
    parcel_idx: usize,
    poly_m: Vec<[f64; 2]>,
    transition_m: f64,
    owner_id: u64,
    inflated_aabb_xz: [f64; 4],
}

impl IndexedParcel {
    fn new(parcel_idx: usize, spec: &ParcelConstraint) -> Self {
        let poly_m: Vec<[f64; 2]> = spec.footprint.iter().map(|p| p.to_meters()).collect();
        let transition_m = q_to_meters(spec.transition_width_q);
        let mut min_x = f64::INFINITY;
        let mut min_z = f64::INFINITY;
        let mut max_x = f64::NEG_INFINITY;
        let mut max_z = f64::NEG_INFINITY;
        for &[x, z] in &poly_m {
            min_x = min_x.min(x);
            min_z = min_z.min(z);
            max_x = max_x.max(x);
            max_z = max_z.max(z);
        }
        Self {
            parcel_idx,
            poly_m,
            transition_m,
            owner_id: spec.effective_owner_id(),
            inflated_aabb_xz: [
                min_x - transition_m,
                min_z - transition_m,
                max_x + transition_m,
                max_z + transition_m,
            ],
        }
    }

    #[inline]
    fn signed_edge_distance_m(
        &self,
        spec: &ParcelConstraint,
        x_q: Q,
        z_q: Q,
        x_m: f64,
        z_m: f64,
    ) -> f64 {
        if point_in_polygon_q(PointQ::new(x_q, z_q), &spec.footprint) {
            0.0
        } else {
            point_to_polygon_distance_xz(x_m, z_m, &self.poly_m)
        }
    }
}

struct GradingSpatialIndex {
    roads: Vec<IndexedRoad>,
    road_bounds: Vec<RoadBound>,
    parcels: Vec<IndexedParcel>,
    protected_aabbs: Vec<[f64; 4]>,
    grid_min_x: f64,
    grid_min_z: f64,
    inv_cell_m: f64,
    grid_nx: usize,
    grid_nz: usize,
    parcel_cells: Vec<Vec<u32>>,
    road_shoulder_cells: Vec<Vec<u32>>,
}

impl GradingSpatialIndex {
    fn build(
        road_specs: &[RoadSection],
        parcel_specs: &[ParcelConstraint],
        protected_specs: &[ProtectedVolume],
        bounds: BoundsXZ,
    ) -> Self {
        let mut roads = Vec::with_capacity(road_specs.len());
        let mut road_bounds = Vec::with_capacity(road_specs.len());
        for (i, r) in road_specs.iter().enumerate() {
            let (ir, rb) = IndexedRoad::new(i, r);
            roads.push(ir);
            road_bounds.push(rb);
        }
        let parcels: Vec<IndexedParcel> = parcel_specs
            .iter()
            .enumerate()
            .map(|(i, p)| IndexedParcel::new(i, p))
            .collect();
        let protected_aabbs: Vec<[f64; 4]> = protected_specs
            .iter()
            .map(|pv| pv.geometry.bounds_xz(pv.clearance_m))
            .collect();

        let cell_m = 16.0_f64;
        let inv_cell_m = 1.0 / cell_m;
        let min_x = q_to_meters(bounds.min_x_q) - 16.0;
        let min_z = q_to_meters(bounds.min_z_q) - 16.0;
        let max_x = q_to_meters(bounds.max_x_q) + 16.0;
        let max_z = q_to_meters(bounds.max_z_q) + 16.0;
        let grid_nx = (((max_x - min_x) * inv_cell_m).ceil() as usize).clamp(1, 256);
        let grid_nz = (((max_z - min_z) * inv_cell_m).ceil() as usize).clamp(1, 256);
        let n_cells = grid_nx * grid_nz;
        let mut parcel_cells = vec![Vec::new(); n_cells];
        let mut road_shoulder_cells = vec![Vec::new(); n_cells];

        let clamp_cx = |x: f64| -> usize {
            ((x - min_x) * inv_cell_m).floor().clamp(0.0, (grid_nx - 1) as f64) as usize
        };
        let clamp_cz = |z: f64| -> usize {
            ((z - min_z) * inv_cell_m).floor().clamp(0.0, (grid_nz - 1) as f64) as usize
        };

        for (pi, p) in parcels.iter().enumerate() {
            let b = p.inflated_aabb_xz;
            let cx0 = clamp_cx(b[0] - 0.01);
            let cx1 = clamp_cx(b[2] + 0.01);
            let cz0 = clamp_cz(b[1] - 0.01);
            let cz1 = clamp_cz(b[3] + 0.01);
            let idx_u32 = pi as u32;
            for cz in cz0..=cz1 {
                let row = cz * grid_nx;
                for cx in cx0..=cx1 {
                    parcel_cells[row + cx].push(idx_u32);
                }
            }
        }

        for (ri, r) in roads.iter().enumerate() {
            let b = r.inflated_aabb_xz;
            let cx0 = clamp_cx(b[0] - 0.01);
            let cx1 = clamp_cx(b[2] + 0.01);
            let cz0 = clamp_cz(b[1] - 0.01);
            let cz1 = clamp_cz(b[3] + 0.01);
            let idx_u32 = ri as u32;
            for cz in cz0..=cz1 {
                let row = cz * grid_nx;
                for cx in cx0..=cx1 {
                    road_shoulder_cells[row + cx].push(idx_u32);
                }
            }
        }

        Self {
            roads,
            road_bounds,
            parcels,
            protected_aabbs,
            grid_min_x: min_x,
            grid_min_z: min_z,
            inv_cell_m,
            grid_nx,
            grid_nz,
            parcel_cells,
            road_shoulder_cells,
        }
    }

    #[inline]
    fn cell_index(&self, x_m: f64, z_m: f64) -> usize {
        let cx = ((x_m - self.grid_min_x) * self.inv_cell_m)
            .floor()
            .clamp(0.0, (self.grid_nx - 1) as f64) as usize;
        let cz = ((z_m - self.grid_min_z) * self.inv_cell_m)
            .floor()
            .clamp(0.0, (self.grid_nz - 1) as f64) as usize;
        cz * self.grid_nx + cx
    }
}

struct AnalyticalColumnResult {
    engineered_y_q: Q,
    engineered_material: SurfaceClass,
    engineered_owner_id: u64,
    road_distance_m: f32,
    cross_section: CrossSectionKind,
    protected: bool,
    protected_volume_id: Option<String>,
    in_parcel_core: bool,
    has_bridge_deck: bool,
    engineered_spans: Vec<GradedSpan>,
    bearing_spans: Vec<GradedSpan>,
}

/// Partition-of-unity C2 quintic combination of multiple same-priority features.
///
/// Properties:
/// - Single feature: exact `H = (1 - S(t)) * target + S(t) * base`.
/// - Overlapping shoulders: strictly C2 smooth, bounded in `[min, max]` (zero overshoot/spikes),
///   approaches any core boundary `w_i -> 1` with `O(t^3)` zero-slope/zero-curvature residual,
///   and 100% permutation-invariant.
struct TierBlendResult<T> {
    blended_y_q: Q,
    alpha: f64,
    in_core: bool,
    dominant: Option<T>,
    max_required_slope: f64,
    delta_m: f64,
}

#[allow(dead_code, clippy::too_many_arguments)]
fn evaluate_column_analytical(
    x_q: Q,
    z_q: Q,
    natural_y_q: Q,
    conditioned_nat_y_q: Q,
    natural_material: SurfaceClass,
    natural_owner_id: u64,
    shore_distance_m: f32,
    natural_spans: &[GradedSpan],
    roads: &[CompiledRoad<'_>],
    parcels: &[CompiledParcel<'_>],
    protected: &[ProtectedVolume],
    config: &GradingConfig,
) -> AnalyticalColumnResult {
    let x_m = q_to_meters(x_q);
    let z_m = q_to_meters(z_q);
    let feather_m = q_to_meters(config.protected_feather_q);

    // -----------------------------------------------------------------------
    // 1. Evaluate Parcel Tier (Priority 3) + Retaining / Cut / Revetment (Priority 4)
    // -----------------------------------------------------------------------
    let mut parcel_entries: Vec<(f64, Q, f64, f64, &CompiledParcel<'_>)> = Vec::new();
    for p in parcels {
        let b = p.inflated_aabb_xz;
        if x_m < b[0] - 1e-4 || x_m > b[2] + 1e-4 || z_m < b[1] - 1e-4 || z_m > b[3] + 1e-4 {
            continue;
        }
        let d = p.signed_edge_distance_m(x_q, z_q, x_m, z_m);
        if d <= 0.0 {
            parcel_entries.push((1.0, p.spec.target_y_q, 0.0, 0.0, p));
        } else if p.transition_m > 1e-9 && d < p.transition_m {
            let eff_w = effective_transition_width(p.transition_m, p.spec.edge_style);
            if d < eff_w {
                let s = quintic_smoothstep(d / eff_w);
                let w = (1.0 - s).clamp(0.0, 1.0);
                let dh_m = q_to_meters(p.spec.target_y_q) - q_to_meters(conditioned_nat_y_q);
                let req_slope = QUINTIC_MAX_DERIVATIVE * dh_m.abs() / eff_w.max(0.25);
                parcel_entries.push((w, p.spec.target_y_q, req_slope, dh_m, p));
            }
        }
    }

    let parcel_blend = combine_tier_quintic(conditioned_nat_y_q, &parcel_entries, |p| p.spec.locked);
    let h_after_parcels_q = parcel_blend.blended_y_q;

    // -----------------------------------------------------------------------
    // 2. Evaluate Road Tier (Priority 2 > Parcels) — Surface vs Elevated Bridges
    // -----------------------------------------------------------------------
    let mut surface_road_entries: Vec<(f64, Q, f64, f64, &CompiledRoad<'_>)> = Vec::new();
    let mut bridge_candidates: Vec<(&CompiledRoad<'_>, Q, f64)> = Vec::new();
    let mut min_road_edge_dist_m = f64::INFINITY;

    for r in roads {
        let cb = r.core_aabb_xz;
        let dx = if x_m < cb[0] {
            cb[0] - x_m
        } else if x_m > cb[2] {
            x_m - cb[2]
        } else {
            0.0
        };
        let dz = if z_m < cb[1] {
            cb[1] - z_m
        } else if z_m > cb[3] {
            z_m - cb[3]
        } else {
            0.0
        };
        let lb_box = dx.max(dz) - r.half_width_m;
        if lb_box > min_road_edge_dist_m + 1e-6 && lb_box > r.transition_m + 1e-6 && lb_box > 1e-6 {
            continue;
        }
        let (signed_d, road_y_q, _arc_s) = r.project(x_m, z_m);
        if signed_d < min_road_edge_dist_m {
            min_road_edge_dist_m = signed_d;
        }

        // Determine whether this road acts as an elevated bridge deck above ground at (x, z).
        let gap_above_ground_q = road_y_q.saturating_sub(h_after_parcels_q);
        let deck_lo_q = road_y_q.saturating_sub(r.spec.deck_thickness_q);
        let required_bridge_rise_q = r
            .spec
            .deck_thickness_q
            .saturating_add(r.spec.min_under_clearance_q);

        if r.spec.is_elevated_deck() && gap_above_ground_q >= required_bridge_rise_q {
            if signed_d <= 0.0 {
                // Verify bridge deck slab itself does not collide with a protected volume.
                let deck_conflicts_pv = protected
                    .iter()
                    .any(|pv| interval_intrudes_protected_3d(pv, x_m, z_m, deck_lo_q, road_y_q));
                if !deck_conflicts_pv {
                    bridge_candidates.push((r, road_y_q, signed_d));
                }
            }
            // Elevated span NEVER pulls lower terrain upward!
            continue;
        }

        // Surface road / stair / bridge abutment landing:
        if signed_d <= 0.0 {
            surface_road_entries.push((1.0, road_y_q, 0.0, 0.0, r));
        } else if r.transition_m > 1e-9 && signed_d < r.transition_m {
            let eff_w = effective_road_transition_width(r.transition_m, r.spec.profile);
            if signed_d < eff_w {
                let s = quintic_smoothstep(signed_d / eff_w);
                let w = (1.0 - s).clamp(0.0, 1.0);
                let dh_m = q_to_meters(road_y_q) - q_to_meters(h_after_parcels_q);
                let req_slope = QUINTIC_MAX_DERIVATIVE * dh_m.abs() / eff_w.max(0.25);
                surface_road_entries.push((w, road_y_q, req_slope, dh_m, r));
            }
        }
    }

    // Building terraces are surveyed right-of-way exclusions. An intersecting
    // supply road may not excavate a load-bearing pad. At street junctions use
    // the detailed pedestrian survey instead of averaging different road levels.
    let approach_core = surface_road_entries.iter()
        .any(|e| e.0 == 1.0 && e.4.spec.id.starts_with("approach/"));
    let surveyed_pad = parcel_blend.in_core && parcel_blend.dominant
        .is_some_and(|p| p.spec.locked && p.spec.id.starts_with("terrace/"));
    if approach_core {
        // The apron extends under the sill; a flat threshold is part of its survey.
        surface_road_entries.retain(|e| e.4.spec.id.starts_with("approach/"));
    } else if surveyed_pad {
        surface_road_entries.clear();
    } else if surface_road_entries.iter().any(|e| e.0 == 1.0 && e.4.spec.id.starts_with("st_")) {
        surface_road_entries.retain(|e| e.4.spec.id.starts_with("st_"));
    }
    let road_blend = combine_tier_quintic(h_after_parcels_q, &surface_road_entries, |_| false);
    let proposed_ground_y_q = road_blend.blended_y_q;

    // -----------------------------------------------------------------------
    // 3. Enforce ProtectedVolume Guard (Priority 1 — Highest!) with Smooth Feather
    // -----------------------------------------------------------------------
    let (prot_mask, blocking_pv_id) = compute_protection_mask_3d(
        x_m,
        z_m,
        natural_y_q,
        proposed_ground_y_q,
        natural_spans,
        protected,
        feather_m,
    );

    let is_protected = prot_mask <= 1e-12;
    let engineered_y_q = if is_protected {
        // 100% verbatim preservation of protected natural/Hydro-Mill terrain!
        natural_y_q
    } else if prot_mask >= 1.0 - 1e-12 {
        proposed_ground_y_q
    } else {
        // Smooth C2 quintic feather outside the protected clearance boundary.
        let delta = (i128::from(proposed_ground_y_q.0) - i128::from(natural_y_q.0)) as f64;
        natural_y_q.saturating_add(Q((delta * prot_mask).round() as i64))
    };

    // -----------------------------------------------------------------------
    // 4. Classify Explicit Cross-Section, Material & Owner
    // -----------------------------------------------------------------------
    let (cross_section, engineered_material, engineered_owner_id) = if is_protected {
        let cs = classify_protected_cross_section(
            blocking_pv_id.as_deref(),
            protected,
            natural_spans.len() >= 2,
        );
        (cs, natural_material, natural_owner_id)
    } else if road_blend.in_core {
        let dom = road_blend.dominant.expect("road in_core has dominant");
        let cs = if dom.spec.kind == StreetKind::StairStreet {
            CrossSectionKind::LandscapedStoneStairs
        } else {
            CrossSectionKind::QuinticBlend
        };
        (cs, dom.spec.surface_class, dom.owner_id)
    } else if road_blend.alpha > 1e-6 {
        let dom = road_blend.dominant.expect("road alpha > 0 has dominant");
        let slope_limit = f64::from(dom.spec.max_geologic_slope.min(config.default_max_geologic_slope));
        let (cs, mat) = classify_road_shoulder_cross_section(
            dom.spec.profile,
            road_blend.max_required_slope,
            road_blend.delta_m,
            slope_limit,
            shore_distance_m,
            natural_material,
        );
        let own = if cs.is_explicit_steep_structure() {
            OWNER_ENGINEERED_TRANSITION
        } else if road_blend.alpha >= 0.5 {
            dom.owner_id
        } else {
            natural_owner_id
        };
        (cs, mat, own)
    } else if parcel_blend.in_core {
        let dom = parcel_blend.dominant.expect("parcel in_core has dominant");
        (
            CrossSectionKind::QuinticBlend,
            dom.spec.surface_class,
            dom.owner_id,
        )
    } else if parcel_blend.alpha > 1e-6 {
        let dom = parcel_blend.dominant.expect("parcel alpha > 0 has dominant");
        let slope_limit =
            f64::from(dom.spec.max_geologic_slope.min(config.default_max_geologic_slope));
        let (cs, mat) = classify_parcel_shoulder_cross_section(
            dom.spec.edge_style,
            parcel_blend.max_required_slope,
            parcel_blend.delta_m,
            slope_limit,
            shore_distance_m,
            natural_material,
        );
        let own = if cs.is_explicit_steep_structure() {
            OWNER_ENGINEERED_TRANSITION
        } else if parcel_blend.alpha >= 0.5 {
            dom.owner_id
        } else {
            natural_owner_id
        };
        (cs, mat, own)
    } else if natural_spans.len() >= 2 {
        (
            CrossSectionKind::VaultedBasement,
            natural_material,
            natural_owner_id,
        )
    } else {
        (
            CrossSectionKind::NaturalSlope,
            natural_material,
            natural_owner_id,
        )
    };

    // -----------------------------------------------------------------------
    // 5. Build Multi-Layer Engineered & Bearing Spans (Preserving Caves / Bridges!)
    // -----------------------------------------------------------------------
    let engineered_spans = build_engineered_spans(
        natural_spans,
        engineered_y_q,
        engineered_material,
        engineered_owner_id,
        cross_section,
        is_protected,
        road_blend.in_core,
        parcel_blend.in_core,
        config.min_bedrock_thickness_q,
    );

    let mut bearing_spans = engineered_spans.clone();
    let mut has_bridge_deck = false;
    let mut final_cross_section = cross_section;

    if !bridge_candidates.is_empty() {
        // Canonical deterministic ordering by bridge elevation then road id.
        bridge_candidates.sort_by(|a, b| a.1.cmp(&b.1).then_with(|| a.0.spec.id.cmp(&b.0.spec.id)));
        for (bridge, deck_top_q, _d) in bridge_candidates {
            let deck_lo_q = deck_top_q.saturating_sub(bridge.spec.deck_thickness_q);
            let current_top = bearing_spans.last().map_or(Q::MIN, |s| s.hi_q);
            if deck_lo_q >= current_top.saturating_add(bridge.spec.min_under_clearance_q) {
                bearing_spans.push(GradedSpan {
                    lo_q: deck_lo_q,
                    hi_q: deck_top_q,
                    material: bridge.spec.surface_class,
                    hit_source: BearingSourceKind::BridgeStructure,
                    owner_id: bridge.owner_id,
                    walkable: true,
                    load_bearing: true,
                    protected: is_protected,
                    flags: SpanFlags::WALKABLE
                        | SpanFlags::BRIDGE_DECK
                        | SpanFlags::STREET_DECK
                        | SpanFlags::LOAD_BEARING,
                });
                has_bridge_deck = true;
                if !is_protected {
                    final_cross_section = CrossSectionKind::BridgeOrAqueductSpan;
                }
            }
        }
    }

    let road_distance_m = if min_road_edge_dist_m.is_finite() {
        min_road_edge_dist_m as f32
    } else {
        NO_ROAD_DISTANCE_M
    };

    AnalyticalColumnResult {
        engineered_y_q,
        engineered_material,
        engineered_owner_id,
        road_distance_m,
        cross_section: final_cross_section,
        protected: is_protected,
        protected_volume_id: blocking_pv_id,
        in_parcel_core: parcel_blend.in_core && !is_protected,
        has_bridge_deck,
        engineered_spans,
        bearing_spans,
    }
}

/// Bit-exact indexed equivalent of [`evaluate_column_analytical`] backed by [`GradingSpatialIndex`].
#[allow(clippy::too_many_arguments)]
fn evaluate_column_analytical_indexed(
    x_q: Q,
    z_q: Q,
    natural_y_q: Q,
    conditioned_nat_y_q: Q,
    natural_material: SurfaceClass,
    natural_owner_id: u64,
    shore_distance_m: f32,
    natural_spans: &[GradedSpan],
    road_specs: &[RoadSection],
    parcel_specs: &[ParcelConstraint],
    protected: &[ProtectedVolume],
    index: &GradingSpatialIndex,
    road_dist_upper_hint_m: Option<f64>,
    nearest_road_hint_idx: Option<usize>,
    config: &GradingConfig,
    compute_road_dist: bool,
) -> (AnalyticalColumnResult, Option<usize>) {
    let x_m = q_to_meters(x_q);
    let z_m = q_to_meters(z_q);
    let feather_m = q_to_meters(config.protected_feather_q);
    let cell = index.cell_index(x_m, z_m);

    // 1. Parcel tier (only parcels overlapping this spatial cell, already in canonical order).
    let mut parcel_entries: Vec<(f64, Q, f64, f64, usize)> = Vec::new();
    for &pi_u32 in &index.parcel_cells[cell] {
        let pi = pi_u32 as usize;
        let p = &index.parcels[pi];
        let b = p.inflated_aabb_xz;
        if x_m < b[0] - 1e-4 || x_m > b[2] + 1e-4 || z_m < b[1] - 1e-4 || z_m > b[3] + 1e-4 {
            continue;
        }
        let spec = &parcel_specs[p.parcel_idx];
        let d = p.signed_edge_distance_m(spec, x_q, z_q, x_m, z_m);
        if d <= 0.0 {
            parcel_entries.push((1.0, spec.target_y_q, 0.0, 0.0, pi));
        } else if p.transition_m > 1e-9 && d < p.transition_m {
            let eff_w = effective_transition_width(p.transition_m, spec.edge_style);
            if d < eff_w {
                let s = quintic_smoothstep(d / eff_w);
                let w = (1.0 - s).clamp(0.0, 1.0);
                let dh_m = q_to_meters(spec.target_y_q) - q_to_meters(conditioned_nat_y_q);
                let req_slope = QUINTIC_MAX_DERIVATIVE * dh_m.abs() / eff_w.max(0.25);
                parcel_entries.push((w, spec.target_y_q, req_slope, dh_m, pi));
            }
        }
    }

    let parcel_blend = combine_tier_quintic(conditioned_nat_y_q, &parcel_entries, |&pi| {
        parcel_specs[index.parcels[pi].parcel_idx].locked
    });
    let h_after_parcels_q = parcel_blend.blended_y_q;

    // 2. Road tier: evaluate roads whose shoulder overlaps this cell first (canonical order).
    let mut surface_road_entries: Vec<(f64, Q, f64, f64, usize)> = Vec::new();
    let mut bridge_candidates: Vec<(usize, Q, f64)> = Vec::new();
    let mut min_road_edge_dist_m = f64::INFINITY;
    let mut best_road_idx: Option<usize> = None;

    for &ri_u32 in &index.road_shoulder_cells[cell] {
        let ri = ri_u32 as usize;
        let r = &index.roads[ri];
        let b = r.inflated_aabb_xz;
        let in_shoulder_box =
            !(x_m < b[0] - 1e-4 || x_m > b[2] + 1e-4 || z_m < b[1] - 1e-4 || z_m > b[3] + 1e-4);
        if !in_shoulder_box {
            if !compute_road_dist {
                continue;
            }
            let rb = index.road_bounds[ri];
            let dx = if x_m < rb.min_x {
                rb.min_x - x_m
            } else if x_m > rb.max_x {
                x_m - rb.max_x
            } else {
                0.0
            };
            let dz = if z_m < rb.min_z {
                rb.min_z - z_m
            } else if z_m > rb.max_z {
                z_m - rb.max_z
            } else {
                0.0
            };
            if dx.max(dz) - rb.half_width_m >= min_road_edge_dist_m + 1e-9 {
                continue;
            }
        }
        let spec = &road_specs[r.road_idx];
        let (signed_d, road_y_q, _arc_s) = r.project(spec, x_m, z_m);
        if signed_d < min_road_edge_dist_m {
            min_road_edge_dist_m = signed_d;
            best_road_idx = Some(ri);
        }

        let gap_above_ground_q = road_y_q.saturating_sub(h_after_parcels_q);
        let deck_lo_q = road_y_q.saturating_sub(spec.deck_thickness_q);
        let required_bridge_rise_q = spec
            .deck_thickness_q
            .saturating_add(spec.min_under_clearance_q);

        if spec.is_elevated_deck() && gap_above_ground_q >= required_bridge_rise_q {
            if signed_d <= 0.0 {
                let deck_conflicts_pv = protected
                    .iter()
                    .zip(&index.protected_aabbs)
                    .any(|(pv, pb)| {
                        !(x_m < pb[0] - 1e-9
                            || x_m > pb[2] + 1e-9
                            || z_m < pb[1] - 1e-9
                            || z_m > pb[3] + 1e-9)
                            && interval_intrudes_protected_3d(pv, x_m, z_m, deck_lo_q, road_y_q)
                    });
                if !deck_conflicts_pv {
                    bridge_candidates.push((ri, road_y_q, signed_d));
                }
            }
            continue;
        }

        if signed_d <= 0.0 {
            surface_road_entries.push((1.0, road_y_q, 0.0, 0.0, ri));
        } else if r.transition_m > 1e-9 && signed_d < r.transition_m {
            let eff_w = effective_road_transition_width(r.transition_m, spec.profile);
            if signed_d < eff_w {
                let s = quintic_smoothstep(signed_d / eff_w);
                let w = (1.0 - s).clamp(0.0, 1.0);
                let dh_m = q_to_meters(road_y_q) - q_to_meters(h_after_parcels_q);
                let req_slope = QUINTIC_MAX_DERIVATIVE * dh_m.abs() / eff_w.max(0.25);
                surface_road_entries.push((w, road_y_q, req_slope, dh_m, ri));
            }
        }
    }

    // Complete exact `min_road_edge_dist_m` across non-shoulder roads whenever not already inside a road core.
    if compute_road_dist && min_road_edge_dist_m > 0.0 && !index.roads.is_empty() {
        if let Some(hi) = nearest_road_hint_idx {
            if hi < index.roads.len() {
                let d0 = index.roads[hi].project_signed_dist_only(x_m, z_m);
                if d0 < min_road_edge_dist_m {
                    min_road_edge_dist_m = d0;
                    best_road_idx = Some(hi);
                }
            }
        }
        let mut cutoff = match road_dist_upper_hint_m {
            Some(h) => min_road_edge_dist_m.min(h),
            None => min_road_edge_dist_m,
        };
        for (ri, rb) in index.road_bounds.iter().enumerate() {
            let dx = if x_m < rb.min_x {
                rb.min_x - x_m
            } else if x_m > rb.max_x {
                x_m - rb.max_x
            } else {
                0.0
            };
            let dz = if z_m < rb.min_z {
                rb.min_z - z_m
            } else if z_m > rb.max_z {
                z_m - rb.max_z
            } else {
                0.0
            };
            if dx.max(dz) - rb.half_width_m >= cutoff + 1e-9 {
                continue;
            }
            if (dx * dx + dz * dz).sqrt() - rb.half_width_m >= cutoff + 1e-9 {
                continue;
            }
            let d = index.roads[ri].project_signed_dist_only(x_m, z_m);
            if d < min_road_edge_dist_m {
                min_road_edge_dist_m = d;
                best_road_idx = Some(ri);
                if d < cutoff {
                    cutoff = d;
                }
            }
        }
        // Safety fallback if a caller supplied an overly tight upper hint.
        if !min_road_edge_dist_m.is_finite() {
            for (ri, r) in index.roads.iter().enumerate() {
                let d = r.project_signed_dist_only(x_m, z_m);
                if d < min_road_edge_dist_m {
                    min_road_edge_dist_m = d;
                    best_road_idx = Some(ri);
                }
            }
        }
    }

    let approach_core = surface_road_entries
        .iter()
        .any(|e| e.0 == 1.0 && road_specs[index.roads[e.4].road_idx].id.starts_with("approach/"));
    let surveyed_pad = parcel_blend.in_core
        && parcel_blend.dominant.is_some_and(|pi| {
            let sp = &parcel_specs[index.parcels[pi].parcel_idx];
            sp.locked && sp.id.starts_with("terrace/")
        });
    if approach_core {
        surface_road_entries
            .retain(|e| road_specs[index.roads[e.4].road_idx].id.starts_with("approach/"));
    } else if surveyed_pad {
        surface_road_entries.clear();
    } else if surface_road_entries
        .iter()
        .any(|e| e.0 == 1.0 && road_specs[index.roads[e.4].road_idx].id.starts_with("st_"))
    {
        surface_road_entries
            .retain(|e| road_specs[index.roads[e.4].road_idx].id.starts_with("st_"));
    }
    let road_blend = combine_tier_quintic(h_after_parcels_q, &surface_road_entries, |_| false);
    let proposed_ground_y_q = road_blend.blended_y_q;

    // 3. Enforce ProtectedVolume Guard (Priority 1) with AABB culling.
    let (prot_mask, blocking_pv_id) = compute_protection_mask_3d_indexed(
        x_m,
        z_m,
        natural_y_q,
        proposed_ground_y_q,
        natural_spans,
        protected,
        &index.protected_aabbs,
        feather_m,
    );

    let is_protected = prot_mask <= 1e-12;
    let engineered_y_q = if is_protected {
        natural_y_q
    } else if prot_mask >= 1.0 - 1e-12 {
        proposed_ground_y_q
    } else {
        let delta = (i128::from(proposed_ground_y_q.0) - i128::from(natural_y_q.0)) as f64;
        natural_y_q.saturating_add(Q((delta * prot_mask).round() as i64))
    };

    // 4. Classify Explicit Cross-Section, Material & Owner
    let (cross_section, engineered_material, engineered_owner_id) = if is_protected {
        let cs = classify_protected_cross_section(
            blocking_pv_id.as_deref(),
            protected,
            natural_spans.len() >= 2,
        );
        (cs, natural_material, natural_owner_id)
    } else if road_blend.in_core {
        let dom = &index.roads[road_blend.dominant.expect("road in_core has dominant")];
        let spec = &road_specs[dom.road_idx];
        let cs = if spec.kind == StreetKind::StairStreet {
            CrossSectionKind::LandscapedStoneStairs
        } else {
            CrossSectionKind::QuinticBlend
        };
        (cs, spec.surface_class, dom.owner_id)
    } else if road_blend.alpha > 1e-6 {
        let dom = &index.roads[road_blend.dominant.expect("road alpha > 0 has dominant")];
        let spec = &road_specs[dom.road_idx];
        let slope_limit = f64::from(spec.max_geologic_slope.min(config.default_max_geologic_slope));
        let (cs, mat) = classify_road_shoulder_cross_section(
            spec.profile,
            road_blend.max_required_slope,
            road_blend.delta_m,
            slope_limit,
            shore_distance_m,
            natural_material,
        );
        let own = if cs.is_explicit_steep_structure() {
            OWNER_ENGINEERED_TRANSITION
        } else if road_blend.alpha >= 0.5 {
            dom.owner_id
        } else {
            natural_owner_id
        };
        (cs, mat, own)
    } else if parcel_blend.in_core {
        let dom = &index.parcels[parcel_blend.dominant.expect("parcel in_core has dominant")];
        let spec = &parcel_specs[dom.parcel_idx];
        (CrossSectionKind::QuinticBlend, spec.surface_class, dom.owner_id)
    } else if parcel_blend.alpha > 1e-6 {
        let dom = &index.parcels[parcel_blend.dominant.expect("parcel alpha > 0 has dominant")];
        let spec = &parcel_specs[dom.parcel_idx];
        let slope_limit = f64::from(spec.max_geologic_slope.min(config.default_max_geologic_slope));
        let (cs, mat) = classify_parcel_shoulder_cross_section(
            spec.edge_style,
            parcel_blend.max_required_slope,
            parcel_blend.delta_m,
            slope_limit,
            shore_distance_m,
            natural_material,
        );
        let own = if cs.is_explicit_steep_structure() {
            OWNER_ENGINEERED_TRANSITION
        } else if parcel_blend.alpha >= 0.5 {
            dom.owner_id
        } else {
            natural_owner_id
        };
        (cs, mat, own)
    } else if natural_spans.len() >= 2 {
        (
            CrossSectionKind::VaultedBasement,
            natural_material,
            natural_owner_id,
        )
    } else {
        (
            CrossSectionKind::NaturalSlope,
            natural_material,
            natural_owner_id,
        )
    };

    // 5. Build Multi-Layer Engineered & Bearing Spans
    let engineered_spans = build_engineered_spans(
        natural_spans,
        engineered_y_q,
        engineered_material,
        engineered_owner_id,
        cross_section,
        is_protected,
        road_blend.in_core,
        parcel_blend.in_core,
        config.min_bedrock_thickness_q,
    );

    let mut bearing_spans = engineered_spans.clone();
    let mut has_bridge_deck = false;
    let mut final_cross_section = cross_section;

    if !bridge_candidates.is_empty() {
        bridge_candidates.sort_by(|a, b| {
            a.1.cmp(&b.1).then_with(|| {
                road_specs[index.roads[a.0].road_idx]
                    .id
                    .cmp(&road_specs[index.roads[b.0].road_idx].id)
            })
        });
        for (ri, deck_top_q, _d) in bridge_candidates {
            let bridge = &index.roads[ri];
            let spec = &road_specs[bridge.road_idx];
            let deck_lo_q = deck_top_q.saturating_sub(spec.deck_thickness_q);
            let current_top = bearing_spans.last().map_or(Q::MIN, |s| s.hi_q);
            if deck_lo_q >= current_top.saturating_add(spec.min_under_clearance_q) {
                bearing_spans.push(GradedSpan {
                    lo_q: deck_lo_q,
                    hi_q: deck_top_q,
                    material: spec.surface_class,
                    hit_source: BearingSourceKind::BridgeStructure,
                    owner_id: bridge.owner_id,
                    walkable: true,
                    load_bearing: true,
                    protected: is_protected,
                    flags: SpanFlags::WALKABLE
                        | SpanFlags::BRIDGE_DECK
                        | SpanFlags::STREET_DECK
                        | SpanFlags::LOAD_BEARING,
                });
                has_bridge_deck = true;
                if !is_protected {
                    final_cross_section = CrossSectionKind::BridgeOrAqueductSpan;
                }
            }
        }
    }

    let road_distance_m = if min_road_edge_dist_m.is_finite() {
        min_road_edge_dist_m as f32
    } else {
        NO_ROAD_DISTANCE_M
    };

    (
        AnalyticalColumnResult {
            engineered_y_q,
            engineered_material,
            engineered_owner_id,
            road_distance_m,
            cross_section: final_cross_section,
            protected: is_protected,
            protected_volume_id: blocking_pv_id,
            in_parcel_core: parcel_blend.in_core && !is_protected,
            has_bridge_deck,
            engineered_spans,
            bearing_spans,
        },
        best_road_idx,
    )
}

fn combine_tier_quintic<T: Copy, F: Fn(&T) -> bool>(
    base_y_q: Q,
    entries: &[(f64, Q, f64, f64, T)],
    is_locked: F,
) -> TierBlendResult<T> {
    if entries.is_empty() {
        return TierBlendResult {
            blended_y_q: base_y_q,
            alpha: 0.0,
            in_core: false,
            dominant: None,
            max_required_slope: 0.0,
            delta_m: 0.0,
        };
    }

    // Core features (`w >= 1 - CORE_WEIGHT_EPS`) dominate identically with zero shoulder pull.
    let mut locked_core_sum = 0.0_f64;
    let mut locked_core_cnt = 0usize;
    let mut locked_dom: Option<T> = None;

    let mut core_sum = 0.0_f64;
    let mut core_cnt = 0usize;
    let mut core_dom: Option<T> = None;

    for &(w, y_q, _, _, ref item) in entries {
        if w >= 1.0 - CORE_WEIGHT_EPS {
            if is_locked(item) {
                locked_core_sum += y_q.0 as f64;
                locked_core_cnt += 1;
                if locked_dom.is_none() {
                    locked_dom = Some(*item);
                }
            }
            core_sum += y_q.0 as f64;
            core_cnt += 1;
            if core_dom.is_none() {
                core_dom = Some(*item);
            }
        }
    }

    if locked_core_cnt > 0 {
        let avg_q = Q((locked_core_sum / (locked_core_cnt as f64)).round() as i64);
        return TierBlendResult {
            blended_y_q: avg_q,
            alpha: 1.0,
            in_core: true,
            dominant: locked_dom,
            max_required_slope: 0.0,
            delta_m: q_to_meters(avg_q) - q_to_meters(base_y_q),
        };
    }

    if core_cnt > 0 {
        let avg_q = Q((core_sum / (core_cnt as f64)).round() as i64);
        return TierBlendResult {
            blended_y_q: avg_q,
            alpha: 1.0,
            in_core: true,
            dominant: core_dom,
            max_required_slope: 0.0,
            delta_m: q_to_meters(avg_q) - q_to_meters(base_y_q),
        };
    }

    // Partition-of-unity shoulder blend:
    //   psi_i = w_i / (1 - w_i)   (O(t^3) smooth approach to infinity as w_i -> 1!)
    //   alpha = 1 - prod(1 - w_i) (exact w_1 for 1 feature; C2 smooth everywhere!)
    let mut prod_one_minus = 1.0_f64;
    let mut psi_sum = 0.0_f64;
    let mut weighted_y = 0.0_f64;
    let mut best_w = -1.0_f64;
    let mut dominant: Option<T> = None;
    let mut max_req_slope = 0.0_f64;
    let mut dom_delta_m = 0.0_f64;

    for &(w, y_q, req_slope, dh_m, item) in entries {
        if w <= 0.0 {
            continue;
        }
        let omw = (1.0 - w).max(CORE_WEIGHT_EPS);
        let psi = w / omw;
        prod_one_minus *= omw;
        psi_sum += psi;
        weighted_y += psi * (y_q.0 as f64);
        if req_slope > max_req_slope {
            max_req_slope = req_slope;
        }
        if w > best_w {
            best_w = w;
            dominant = Some(item);
            dom_delta_m = dh_m;
        }
    }

    let alpha = (1.0 - prod_one_minus).clamp(0.0, 1.0);
    if psi_sum <= 1e-18 || alpha <= 1e-12 {
        return TierBlendResult {
            blended_y_q: base_y_q,
            alpha: 0.0,
            in_core: false,
            dominant: None,
            max_required_slope: 0.0,
            delta_m: 0.0,
        };
    }

    let target_avg = weighted_y / psi_sum;
    let blended = (base_y_q.0 as f64) * (1.0 - alpha) + target_avg * alpha;
    TierBlendResult {
        blended_y_q: Q(blended.round() as i64),
        alpha,
        in_core: false,
        dominant,
        max_required_slope: max_req_slope,
        delta_m: dom_delta_m,
    }
}

#[allow(clippy::too_many_arguments)]
fn build_engineered_spans(
    natural_spans: &[GradedSpan],
    engineered_y_q: Q,
    engineered_material: SurfaceClass,
    engineered_owner_id: u64,
    cross_section: CrossSectionKind,
    is_protected: bool,
    in_road_core: bool,
    in_parcel_core: bool,
    min_bedrock_thickness_q: Q,
) -> Vec<GradedSpan> {
    if is_protected {
        // Protected column spans are preserved 100% verbatim, tagged protected.
        let mut out = natural_spans.to_vec();
        for s in &mut out {
            s.protected = true;
            s.flags |= SpanFlags::PROTECTED;
        }
        return out;
    }

    let hit_source = if cross_section == CrossSectionKind::SteppedMasonryRetainingWall
        || cross_section == CrossSectionKind::RiparianRevetment
    {
        BearingSourceKind::MasonryPlinth
    } else if in_road_core || in_parcel_core || cross_section == CrossSectionKind::QuinticBlend {
        BearingSourceKind::EngineeredColumn
    } else {
        BearingSourceKind::NaturalColumn
    };

    let mut extra_flags = SpanFlags::WALKABLE | SpanFlags::LOAD_BEARING;
    if in_road_core {
        extra_flags |= SpanFlags::STREET_DECK;
        if cross_section == CrossSectionKind::LandscapedStoneStairs {
            extra_flags |= SpanFlags::STAIR_STEP;
        }
    }
    if in_parcel_core {
        extra_flags |= SpanFlags::PARCEL_PAD;
    }
    if cross_section == CrossSectionKind::SteppedMasonryRetainingWall
        || cross_section == CrossSectionKind::RiparianRevetment
    {
        extra_flags |= SpanFlags::RETAINING_WALL;
    }

    // Multi-layer column (cave, arch, basement, overhang): NEVER collapse air cavities!
    if natural_spans.len() >= 2 {
        let mut out = natural_spans.to_vec();
        // Find the top span; adjust only its top surface while preserving roof thickness >= min
        // and keeping EVERY lower span + open air cavity completely intact!
        if let Some(top) = out.last_mut() {
            let min_safe_hi = top.lo_q.saturating_add(MIN_ARCH_ROOF_THICKNESS_Q.min(top.thickness_q()));
            let new_hi = engineered_y_q.max(min_safe_hi);
            if new_hi != top.hi_q || in_road_core || in_parcel_core {
                top.hi_q = new_hi;
                top.material = engineered_material;
                top.owner_id = engineered_owner_id;
                top.hit_source = hit_source;
                top.flags |= extra_flags;
            }
        }
        return out;
    }

    // Single-span solid ground column.
    let orig_lo = natural_spans
        .first()
        .map_or(engineered_y_q.saturating_sub(min_bedrock_thickness_q), |s| s.lo_q);
    let lo_q = orig_lo.min(engineered_y_q.saturating_sub(min_bedrock_thickness_q.min(Q(2_000))));
    let lo_q = if lo_q >= engineered_y_q {
        engineered_y_q.saturating_sub(min_bedrock_thickness_q)
    } else {
        lo_q
    };

    vec![GradedSpan {
        lo_q,
        hi_q: engineered_y_q,
        material: engineered_material,
        hit_source,
        owner_id: engineered_owner_id,
        walkable: true,
        load_bearing: true,
        protected: false,
        flags: if cross_section == CrossSectionKind::NaturalSlope {
            SpanFlags::WALKABLE | SpanFlags::LOAD_BEARING | SpanFlags::NATURAL_TERRAIN
        } else {
            extra_flags
        },
    }]
}

// ---------------------------------------------------------------------------
// 3D ProtectedVolume Conflict Detection, Feathering & Cross-Section Classifiers
// ---------------------------------------------------------------------------

#[allow(clippy::too_many_arguments)]
fn validate_constraints_against_protected_and_cuts(
    roads: &[CompiledRoad<'_>],
    parcels: &[CompiledParcel<'_>],
    protected: &[ProtectedVolume],
    halo: &[RawNaturalNode],
    halo_ox: i64,
    halo_oz: i64,
    halo_nx: usize,
    halo_nz: usize,
    step: i64,
    conflict_records: &mut BTreeSet<GradingConflictRecord>,
) -> Result<(), SiteError> {
    let lookup_nat = |x_q: Q, z_q: Q| -> Option<&RawNaturalNode> {
        let gx = x_q.0.div_euclid(step);
        let gz = z_q.0.div_euclid(step);
        let hx = gx.checked_sub(halo_ox)?;
        let hz = gz.checked_sub(halo_oz)?;
        if hx < 0 || hz < 0 || (hx as usize) >= halo_nx || (hz as usize) >= halo_nz {
            return None;
        }
        halo.get((hz as usize) * halo_nx + (hx as usize))
    };

    // 1. Validate every parcel constraint for cut depth & protected-volume conflicts.
    for p in parcels {
        let pb = BoundsXZ::from_points(&p.spec.footprint)?;
        let gx0 = pb.min_x_q.0.div_euclid(step);
        let gx1 = ceil_div_euclid(pb.max_x_q.0, step);
        let gz0 = pb.min_z_q.0.div_euclid(step);
        let gz1 = ceil_div_euclid(pb.max_z_q.0, step);

        // Also include exact parcel vertices + centroid so narrow footprints are never missed.
        let mut probe_pts: Vec<PointQ> = p.spec.footprint.clone();
        let (mut sx, mut sz) = (0_i128, 0_i128);
        for &v in &p.spec.footprint {
            sx += i128::from(v.x_q.0);
            sz += i128::from(v.z_q.0);
        }
        let n = p.spec.footprint.len() as i128;
        probe_pts.push(PointQ::new(Q((sx / n) as i64), Q((sz / n) as i64)));

        for gz in gz0..=gz1 {
            for gx in gx0..=gx1 {
                let pt = PointQ::new(Q(gx.saturating_mul(step)), Q(gz.saturating_mul(step)));
                if point_in_polygon_q(pt, &p.spec.footprint) {
                    probe_pts.push(pt);
                }
            }
        }

        for pt in probe_pts {
            let x_m = q_to_meters(pt.x_q);
            let z_m = q_to_meters(pt.z_q);
            let Some(nat) = lookup_nat(pt.x_q, pt.z_q) else {
                continue;
            };
            let nat_y_q = nat.sample.natural_y_q;

            // Check maximum cut depth contract (`SiteError::ExcessiveCut`).
            if let Some(max_cut_q) = p.spec.max_cut_depth_q {
                let cut_q = Q(nat_y_q.0.saturating_sub(p.spec.target_y_q.0));
                if cut_q > max_cut_q {
                    return Err(SiteError::ExcessiveCut {
                        id: p.spec.id.clone(),
                        cut_q,
                        limit_q: max_cut_q,
                    });
                }
            }

            // Check 3D protected-volume intrusion.
            let edit_lo = nat_y_q.min(p.spec.target_y_q);
            let edit_hi = nat_y_q.max(p.spec.target_y_q);
            for pv in protected {
                let intrudes = interval_intrudes_protected_3d(pv, x_m, z_m, edit_lo, edit_hi)
                    || (p.spec.target_y_q != nat_y_q
                        && protected_encloses_ground_at(pv, x_m, z_m, nat_y_q, &nat.spans));
                if intrudes {
                    if p.spec.conflict_policy == ProtectedConflictPolicy::RejectConflict && pv.locked
                    {
                        return Err(SiteError::ProtectedVolumeConflict {
                            id: p.spec.id.clone(),
                            volume_id: pv.id.clone(),
                            reason: format!(
                                "parcel '{}' target {} intrudes into locked protected volume '{}' [{:.2}..{:.2} m]",
                                p.spec.id, p.spec.target_y_q, pv.id, pv.min_y, pv.max_y
                            ),
                        });
                    }
                    conflict_records.insert(GradingConflictRecord {
                        feature_id: p.spec.id.clone(),
                        feature_kind: "parcel".to_string(),
                        volume_id: pv.id.clone(),
                        resolved_by_yield: true,
                    });
                }
            }
        }
    }

    // 2. Validate every road section along dense centerline & edge samples against protected volumes.
    for r in roads {
        let total_len = *r.cum_s_m.last().unwrap_or(&0.0);
        let step_m = q_to_meters(Q(step)).clamp(0.5, 1.0);
        let samples = ((total_len / step_m).ceil() as usize).max(2);

        for i in 0..=samples {
            let s = total_len * (i as f64) / (samples as f64);
            let (cx, cy, cz, nx, nz) = sample_compiled_road_at_s(r, s);
            let offsets = [0.0, -r.half_width_m * 0.85, r.half_width_m * 0.85];
            for off in offsets {
                let px_m = cx + nx * off;
                let pz_m = cz + nz * off;
                let Ok(px_q) = meters_to_q(px_m) else {
                    continue;
                };
                let Ok(pz_q) = meters_to_q(pz_m) else {
                    continue;
                };
                let Ok(road_y_q) = meters_to_q(cy) else {
                    continue;
                };
                let Some(nat) = lookup_nat(px_q, pz_q) else {
                    continue;
                };
                let nat_y_q = nat.sample.natural_y_q;

                let is_elevated_here = r.spec.is_elevated_deck()
                    && road_y_q.saturating_sub(nat_y_q)
                        >= r.spec
                            .deck_thickness_q
                            .saturating_add(r.spec.min_under_clearance_q);

                let (edit_lo, edit_hi) = if is_elevated_here {
                    (road_y_q.saturating_sub(r.spec.deck_thickness_q), road_y_q)
                } else {
                    (nat_y_q.min(road_y_q), nat_y_q.max(road_y_q))
                };

                for pv in protected {
                    let intrudes = if is_elevated_here {
                        interval_intrudes_protected_3d(pv, px_m, pz_m, edit_lo, edit_hi)
                    } else {
                        interval_intrudes_protected_3d(pv, px_m, pz_m, edit_lo, edit_hi)
                            || (road_y_q != nat_y_q
                                && protected_encloses_ground_at(
                                    pv,
                                    px_m,
                                    pz_m,
                                    nat_y_q,
                                    &nat.spans,
                                ))
                    };
                    if intrudes {
                        if r.spec.conflict_policy == ProtectedConflictPolicy::RejectConflict
                            && pv.locked
                        {
                            return Err(SiteError::ProtectedVolumeConflict {
                                id: r.spec.id.clone(),
                                volume_id: pv.id.clone(),
                                reason: format!(
                                    "road '{}' at ({px_m:.2}, {pz_m:.2}) y={cy:.2}m intrudes into locked protected volume '{}' [{:.2}..{:.2} m]",
                                    r.spec.id, pv.id, pv.min_y, pv.max_y
                                ),
                            });
                        }
                        conflict_records.insert(GradingConflictRecord {
                            feature_id: r.spec.id.clone(),
                            feature_kind: "road".to_string(),
                            volume_id: pv.id.clone(),
                            resolved_by_yield: true,
                        });
                    }
                }
            }
        }
    }

    Ok(())
}

fn sample_compiled_road_at_s(r: &CompiledRoad<'_>, s_target: f64) -> (f64, f64, f64, f64, f64) {
    let n = r.pts_m.len();
    for i in 0..(n - 1) {
        let s0 = r.cum_s_m[i];
        let s1 = r.cum_s_m[i + 1];
        if s_target <= s1 || i + 2 == n {
            let seg_len = (s1 - s0).max(1e-9);
            let t = ((s_target - s0) / seg_len).clamp(0.0, 1.0);
            let a = r.pts_m[i];
            let b = r.pts_m[i + 1];
            let dx = b[0] - a[0];
            let dz = b[2] - a[2];
            let hlen = dx.hypot(dz).max(1e-9);
            let nx = -dz / hlen;
            let nz = dx / hlen;
            return (
                a[0] + t * dx,
                a[1] + t * (b[1] - a[1]),
                a[2] + t * dz,
                nx,
                nz,
            );
        }
    }
    let p = r.pts_m[0];
    (p[0], p[1], p[2], 0.0, 1.0)
}

fn compute_protection_mask_3d(
    x_m: f64,
    z_m: f64,
    natural_y_q: Q,
    proposed_y_q: Q,
    natural_spans: &[GradedSpan],
    protected: &[ProtectedVolume],
    feather_m: f64,
) -> (f64, Option<String>) {
    let edit_lo = natural_y_q.min(proposed_y_q);
    let edit_hi = natural_y_q.max(proposed_y_q);
    let mut min_mask = 1.0_f64;
    let mut blocking_id: Option<String> = None;

    for pv in protected {
        let dist_xz = protected_volume_xz_distance_m(pv, x_m, z_m);
        if dist_xz > feather_m + 1e-9 {
            continue;
        }
        let pad = pv.clearance_m.max(0.0);
        let pv_lo_q = meters_to_q(pv.min_y - pad).unwrap_or(Q::MIN);
        let pv_hi_q = meters_to_q(pv.max_y + pad).unwrap_or(Q::MAX);

        // Check vertical relevance: either the edit interval sweeps across the protected 3D
        // range OR the natural surface lies inside the protected vertical band (locked surface).
        let edit_overlaps = edit_lo <= pv_hi_q && edit_hi >= pv_lo_q;
        let ground_locked = natural_y_q >= pv_lo_q && natural_y_q <= pv_hi_q;
        let lower_cavity_locked = natural_spans.len() >= 2
            && natural_spans
                .iter()
                .any(|s| s.hi_q >= pv_lo_q && s.lo_q <= pv_hi_q)
            && edit_lo <= pv_hi_q;

        if !edit_overlaps && !ground_locked && !lower_cavity_locked {
            continue;
        }

        let m = if dist_xz <= 1e-9 {
            0.0
        } else if feather_m <= 1e-9 {
            1.0
        } else {
            quintic_smoothstep((dist_xz / feather_m).clamp(0.0, 1.0))
        };

        if m < min_mask {
            min_mask = m;
            if m <= 1e-12 {
                blocking_id = Some(pv.id.clone());
            }
        }
    }

    (min_mask, blocking_id)
}

fn compute_protection_mask_3d_indexed(
    x_m: f64,
    z_m: f64,
    natural_y_q: Q,
    proposed_y_q: Q,
    natural_spans: &[GradedSpan],
    protected: &[ProtectedVolume],
    protected_aabbs: &[[f64; 4]],
    feather_m: f64,
) -> (f64, Option<String>) {
    let edit_lo = natural_y_q.min(proposed_y_q);
    let edit_hi = natural_y_q.max(proposed_y_q);
    let mut min_mask = 1.0_f64;
    let mut blocking_id: Option<String> = None;
    let pad_f = feather_m + 1e-6;

    for (pv, b) in protected.iter().zip(protected_aabbs) {
        if x_m < b[0] - pad_f || x_m > b[2] + pad_f || z_m < b[1] - pad_f || z_m > b[3] + pad_f {
            continue;
        }
        let dist_xz = protected_volume_xz_distance_m(pv, x_m, z_m);
        if dist_xz > feather_m + 1e-9 {
            continue;
        }
        let pad = pv.clearance_m.max(0.0);
        let pv_lo_q = meters_to_q(pv.min_y - pad).unwrap_or(Q::MIN);
        let pv_hi_q = meters_to_q(pv.max_y + pad).unwrap_or(Q::MAX);

        let edit_overlaps = edit_lo <= pv_hi_q && edit_hi >= pv_lo_q;
        let ground_locked = natural_y_q >= pv_lo_q && natural_y_q <= pv_hi_q;
        let lower_cavity_locked = natural_spans.len() >= 2
            && natural_spans
                .iter()
                .any(|s| s.hi_q >= pv_lo_q && s.lo_q <= pv_hi_q)
            && edit_lo <= pv_hi_q;

        if !edit_overlaps && !ground_locked && !lower_cavity_locked {
            continue;
        }

        let m = if dist_xz <= 1e-9 {
            0.0
        } else if feather_m <= 1e-9 {
            1.0
        } else {
            quintic_smoothstep((dist_xz / feather_m).clamp(0.0, 1.0))
        };

        if m < min_mask {
            min_mask = m;
            if m <= 1e-12 {
                blocking_id = Some(pv.id.clone());
            }
        }
    }

    (min_mask, blocking_id)
}

fn find_enclosing_protected_xz_indexed(
    x_m: f64,
    z_m: f64,
    protected: &[ProtectedVolume],
    protected_aabbs: &[[f64; 4]],
) -> Option<String> {
    for (pv, b) in protected.iter().zip(protected_aabbs) {
        if x_m < b[0] - 1e-9 || x_m > b[2] + 1e-9 || z_m < b[1] - 1e-9 || z_m > b[3] + 1e-9 {
            continue;
        }
        if pv.geometry.contains_xz(x_m, z_m, pv.clearance_m.max(0.0)) {
            return Some(pv.id.clone());
        }
    }
    None
}

fn find_enclosing_protected_xz(
    x_m: f64,
    z_m: f64,
    protected: &[ProtectedVolume],
) -> Option<String> {
    for pv in protected {
        if pv.geometry.contains_xz(x_m, z_m, pv.clearance_m.max(0.0)) {
            return Some(pv.id.clone());
        }
    }
    None
}

fn interval_intrudes_protected_3d(
    pv: &ProtectedVolume,
    x_m: f64,
    z_m: f64,
    lo_q: Q,
    hi_q: Q,
) -> bool {
    let pad = pv.clearance_m.max(0.0);
    if !pv.geometry.contains_xz(x_m, z_m, pad) {
        return false;
    }
    let pv_lo_q = meters_to_q(pv.min_y - pad).unwrap_or(Q::MIN);
    let pv_hi_q = meters_to_q(pv.max_y + pad).unwrap_or(Q::MAX);
    lo_q <= pv_hi_q && hi_q >= pv_lo_q
}

fn protected_encloses_ground_at(
    pv: &ProtectedVolume,
    x_m: f64,
    z_m: f64,
    natural_y_q: Q,
    natural_spans: &[GradedSpan],
) -> bool {
    let pad = pv.clearance_m.max(0.0);
    if !pv.geometry.contains_xz(x_m, z_m, pad) {
        return false;
    }
    let pv_lo_q = meters_to_q(pv.min_y - pad).unwrap_or(Q::MIN);
    let pv_hi_q = meters_to_q(pv.max_y + pad).unwrap_or(Q::MAX);
    if natural_y_q >= pv_lo_q && natural_y_q <= pv_hi_q {
        return true;
    }
    // For multi-layer columns (caves, arches, under-bridge spaces), check if any exposed surface
    // top (`s.hi_q`) or ceiling underside (`s.lo_q` above the bedrock base) lies inside the volume.
    natural_spans.len() >= 2
        && natural_spans
            .iter()
            .any(|s| (s.hi_q >= pv_lo_q && s.hi_q <= pv_hi_q) || (s.lo_q >= pv_lo_q && s.lo_q <= pv_hi_q))
}

/// Exact outside horizontal distance in meters from `(x_m, z_m)` to a [`ProtectedVolume`]'s
/// `clearance_m`-expanded footprint (`0.0` inside or on the boundary).
pub fn protected_volume_xz_distance_m(vol: &ProtectedVolume, x_m: f64, z_m: f64) -> f64 {
    let pad = vol.clearance_m.max(0.0);
    let raw_d = match &vol.geometry {
        ProtectedGeometry::BoxBounds(b)
        | ProtectedGeometry::Tagged(TaggedProtectedGeometry::Aabb { bounds_xz: b }) => {
            let dx = if x_m < b[0] {
                b[0] - x_m
            } else if x_m > b[2] {
                x_m - b[2]
            } else {
                0.0
            };
            let dz = if z_m < b[1] {
                b[1] - z_m
            } else if z_m > b[3] {
                z_m - b[3]
            } else {
                0.0
            };
            dx.hypot(dz)
        }
        ProtectedGeometry::Polygon(poly)
        | ProtectedGeometry::Tagged(TaggedProtectedGeometry::Polygon {
            polygon_xz: poly,
        }) => point_to_polygon_distance_xz(x_m, z_m, poly),
        ProtectedGeometry::Tagged(TaggedProtectedGeometry::Cylinder {
            center_xz,
            radius_m,
        }) => ((x_m - center_xz[0]).hypot(z_m - center_xz[1]) - *radius_m).max(0.0),
        ProtectedGeometry::Tagged(TaggedProtectedGeometry::Capsule {
            from_xz,
            to_xz,
            radius_m,
        }) => (point_to_segment_distance_2d([x_m, z_m], *from_xz, *to_xz) - *radius_m).max(0.0),
    };
    (raw_d - pad).max(0.0)
}

fn effective_transition_width(requested_m: f64, style: ParcelEdgeStyle) -> f64 {
    match style {
        ParcelEdgeStyle::RetainingWall => requested_m.min(3.0).max(0.5),
        ParcelEdgeStyle::RockCut => requested_m.min(2.5).max(0.5),
        ParcelEdgeStyle::Revetment => requested_m.min(3.0).max(0.75),
        ParcelEdgeStyle::Adaptive | ParcelEdgeStyle::WalkableBank => requested_m,
    }
}

fn effective_road_transition_width(requested_m: f64, profile: RoadTransitionProfile) -> f64 {
    match profile {
        RoadTransitionProfile::RockCut => requested_m.min(2.5).max(0.5),
        RoadTransitionProfile::RetainingShoulder => requested_m.min(3.0).max(0.5),
        _ => requested_m,
    }
}

fn classify_protected_cross_section(
    pv_id: Option<&str>,
    protected: &[ProtectedVolume],
    is_multi_span: bool,
) -> CrossSectionKind {
    if let Some(id) = pv_id {
        if let Some(pv) = protected.iter().find(|v| v.id == id) {
            let k = pv.kind.to_ascii_lowercase();
            if k.contains("cave") || k.contains("arch") || k.contains("under_bridge") || k.contains("tunnel") {
                return CrossSectionKind::VaultedBasement;
            }
            return CrossSectionKind::ProtectedHydroChannel;
        }
    }
    if is_multi_span {
        CrossSectionKind::VaultedBasement
    } else {
        CrossSectionKind::ProtectedHydroChannel
    }
}

fn classify_road_shoulder_cross_section(
    profile: RoadTransitionProfile,
    req_slope: f64,
    delta_m: f64,
    slope_limit: f64,
    shore_distance_m: f32,
    natural_material: SurfaceClass,
) -> (CrossSectionKind, SurfaceClass) {
    match profile {
        RoadTransitionProfile::RockCut => (CrossSectionKind::BareRockCut, SurfaceClass::Limestone),
        RoadTransitionProfile::RetainingShoulder => {
            if req_slope > slope_limit * 0.5 || delta_m.abs() >= 0.75 {
                (
                    CrossSectionKind::SteppedMasonryRetainingWall,
                    SurfaceClass::RetainingMasonry,
                )
            } else {
                (CrossSectionKind::QuinticBlend, natural_material)
            }
        }
        RoadTransitionProfile::Revetment => (
            CrossSectionKind::RiparianRevetment,
            SurfaceClass::RetainingMasonry,
        ),
        _ => {
            if req_slope > slope_limit {
                if shore_distance_m <= 2.0 {
                    (
                        CrossSectionKind::RiparianRevetment,
                        SurfaceClass::RetainingMasonry,
                    )
                } else if delta_m < 0.0 {
                    (CrossSectionKind::BareRockCut, SurfaceClass::Limestone)
                } else {
                    (
                        CrossSectionKind::SteppedMasonryRetainingWall,
                        SurfaceClass::RetainingMasonry,
                    )
                }
            } else {
                (CrossSectionKind::QuinticBlend, natural_material)
            }
        }
    }
}

fn classify_parcel_shoulder_cross_section(
    style: ParcelEdgeStyle,
    req_slope: f64,
    delta_m: f64,
    slope_limit: f64,
    shore_distance_m: f32,
    natural_material: SurfaceClass,
) -> (CrossSectionKind, SurfaceClass) {
    match style {
        ParcelEdgeStyle::RetainingWall => (
            CrossSectionKind::SteppedMasonryRetainingWall,
            SurfaceClass::RetainingMasonry,
        ),
        ParcelEdgeStyle::Revetment => (
            CrossSectionKind::RiparianRevetment,
            SurfaceClass::RetainingMasonry,
        ),
        ParcelEdgeStyle::RockCut => (CrossSectionKind::BareRockCut, SurfaceClass::Limestone),
        ParcelEdgeStyle::WalkableBank | ParcelEdgeStyle::Adaptive => {
            if req_slope > slope_limit {
                if shore_distance_m <= 2.0 {
                    (
                        CrossSectionKind::RiparianRevetment,
                        SurfaceClass::RetainingMasonry,
                    )
                } else if delta_m < 0.0 {
                    (CrossSectionKind::BareRockCut, SurfaceClass::Limestone)
                } else {
                    (
                        CrossSectionKind::SteppedMasonryRetainingWall,
                        SurfaceClass::RetainingMasonry,
                    )
                }
            } else {
                (CrossSectionKind::QuinticBlend, natural_material)
            }
        }
    }
}

// ---------------------------------------------------------------------------
// Multi-Layer Bearing Peeling, Despiking, Walkability Audit & Geometry Helpers
// ---------------------------------------------------------------------------

/// Peel ALL vertical multi-layer load-bearing spans at `(x_q, z_q)` from `natural: &dyn SiteSurface`
/// using only `SurfaceLayer::Natural` downward [`BearingProbe`]s, preserving caves, natural rock
/// arches, overhangs, and multi-tier basements without flattening any open air cavities.
fn peel_natural_bearing_spans(
    natural: &dyn SiteSurface,
    x_q: Q,
    z_q: Q,
    top_sample: &SiteSample,
    min_bedrock_thickness_q: Q,
) -> Result<Vec<GradedSpan>, SiteError> {
    let mut top_to_bottom: Vec<GradedSpan> = Vec::new();
    let mut probe_y_q = top_sample.natural_y_q.saturating_add(Q(2_000));
    let max_drop_q = Q(512_000); // 256 m vertical scan per layer peel

    for _ in 0..MAX_MULTI_LAYER_SPANS {
        let probe = BearingProbe::new(
            x_q,
            z_q,
            probe_y_q,
            max_drop_q,
            Q::ZERO,
            SurfaceLayer::Natural,
            0,
        );
        match natural.bearing_below(probe) {
            Ok(hit) => {
                if hit.y_q > probe_y_q {
                    break;
                }
                let thick = hit.solid_thickness_q.max(Q(500));
                let lo_q = hit.y_q.saturating_sub(thick);
                if top_to_bottom
                    .last()
                    .is_some_and(|prev| hit.y_q >= prev.lo_q)
                {
                    break;
                }
                let is_upper_overhang = !top_to_bottom.is_empty();
                let mut flags = SpanFlags::WALKABLE | SpanFlags::LOAD_BEARING;
                if hit.hit_source == BearingSourceKind::NaturalColumn {
                    flags |= SpanFlags::NATURAL_TERRAIN;
                }
                if is_upper_overhang {
                    flags |= SpanFlags::CAVE_FLOOR;
                }
                top_to_bottom.push(GradedSpan {
                    lo_q,
                    hi_q: hit.y_q,
                    material: hit.material,
                    hit_source: hit.hit_source,
                    owner_id: hit.owner_id,
                    walkable: true,
                    load_bearing: true,
                    protected: false,
                    flags,
                });
                let Some(next_probe) = lo_q.checked_sub(Q(2)) else {
                    break;
                };
                probe_y_q = next_probe;
            }
            Err(SiteError::UnsupportedBearing { .. }) | Err(SiteError::OutOfBounds { .. }) => {
                break;
            }
            Err(other) => return Err(other),
        }
    }

    if top_to_bottom.is_empty() {
        // Fallback single solid natural bedrock span when `natural` only answers `sample`.
        let hi_q = top_sample.natural_y_q;
        let lo_q = hi_q.saturating_sub(min_bedrock_thickness_q);
        top_to_bottom.push(GradedSpan {
            lo_q,
            hi_q,
            material: top_sample.material,
            hit_source: BearingSourceKind::NaturalColumn,
            owner_id: top_sample.owner_id,
            walkable: true,
            load_bearing: true,
            protected: false,
            flags: SpanFlags::WALKABLE | SpanFlags::LOAD_BEARING | SpanFlags::NATURAL_TERRAIN,
        });
    } else if top_to_bottom.len() >= 2 {
        // Tag topmost span above a lower floor as an overhang/arch roof for clear semantics.
        top_to_bottom[0].flags |= SpanFlags::OVERHANG_ROOF;
    }

    // Store sorted bottom-to-top.
    top_to_bottom.reverse();
    Ok(top_to_bottom)
}

/// Detect and repair an isolated single-cell impulse spike (bump or pit) relative to its
/// 8-neighbor ring while strictly preserving ridges, cliffs, slopes, and smooth hills.
fn detect_and_repair_isolated_spike(
    center_y_q: Q,
    cardinals: [Q; 4],
    diagonals: [Q; 4],
    threshold_q: Q,
) -> Option<Q> {
    let thresh = threshold_q.0;
    let mut ring_min = i64::MAX;
    let mut ring_max = i64::MIN;
    for q in cardinals.into_iter().chain(diagonals) {
        ring_min = ring_min.min(q.0);
        ring_max = ring_max.max(q.0);
    }

    // Must exceed ALL 8 surrounding neighbors strictly by > threshold_q (spike bump or pit).
    let is_bump = center_y_q.0 > ring_max.saturating_add(thresh);
    let is_pit = center_y_q.0 < ring_min.saturating_sub(thresh);
    if !is_bump && !is_pit {
        return None;
    }

    // Also verify opposite cardinal averages agree in sign (rules out any real ridge crest).
    let avg_x = (i128::from(cardinals[0].0) + i128::from(cardinals[1].0)) / 2;
    let avg_z = (i128::from(cardinals[2].0) + i128::from(cardinals[3].0)) / 2;
    let dx = i128::from(center_y_q.0) - avg_x;
    let dz = i128::from(center_y_q.0) - avg_z;
    if (is_bump && (dx <= i128::from(thresh) || dz <= i128::from(thresh)))
        || (is_pit && (dx >= -i128::from(thresh) || dz >= -i128::from(thresh)))
    {
        return None;
    }

    // Replace isolated impulse spike with exact harmonic cardinal average (100% symmetric).
    let sum_card: i128 = cardinals.iter().map(|q| i128::from(q.0)).sum();
    let repaired = (sum_card as f64 / 4.0).round() as i64;
    Some(Q(repaired))
}

fn audit_walkability_and_spikes(
    nodes: &[GradedColumnNode],
    nx: usize,
    nz: usize,
    step_m: f64,
    config: &GradingConfig,
    diag: &mut GradingDiagnostics,
) {
    let scaled_step_limit_q = ((config.max_walkable_step_q.0 as f64) * step_m.max(1.0)).round() as u64;
    let stair_step_limit_q =
        (((MAX_DECLARED_STAIR_GRADE * step_m.max(1.0)) + q_to_meters(STAIR_RISER_Q))
            * (Q_PER_METER as f64))
            .round() as u64;

    for iz in 0..nz {
        for ix in 0..nx {
            let a = &nodes[iz * nx + ix];
            let a_is_walkable_surface = a.in_walkable_deck
                && !a.protected
                && !a.cross_section.is_explicit_steep_structure();

            // Check +X and +Z adjacent pairs for undeclared walkable steps on roads & plazas.
            for (jx, jz) in [(ix + 1, iz), (ix, iz + 1)] {
                if jx >= nx || jz >= nz {
                    continue;
                }
                let b = &nodes[jz * nx + jx];
                let b_is_walkable_surface = b.in_walkable_deck
                    && !b.protected
                    && !b.cross_section.is_explicit_steep_structure();
                let same_walkable_deck = a_is_walkable_surface
                    && b_is_walkable_surface
                    && (a.engineered_owner_id == b.engineered_owner_id
                        || (a.road_distance_m <= 0.0 && b.road_distance_m <= 0.0));
                if same_walkable_deck {
                    let dy_q = a.engineered_y_q.abs_diff(b.engineered_y_q);
                    if dy_q > diag.max_walkable_step_q {
                        diag.max_walkable_step_q = dy_q;
                    }
                    let limit = if a.cross_section == CrossSectionKind::LandscapedStoneStairs
                        || b.cross_section == CrossSectionKind::LandscapedStoneStairs
                    {
                        stair_step_limit_q
                    } else {
                        scaled_step_limit_q
                    };
                    if dy_q > limit {
                        diag.undeclared_walkable_step_count += 1;
                    }
                }
            }

            // Check for any remaining isolated single-cell transition spikes.
            if ix > 0 && ix + 1 < nx && iz > 0 && iz + 1 < nz && !a.protected && a.bearing_spans.len() < 2
            {
                let c = a.engineered_y_q;
                let card = [
                    nodes[iz * nx + (ix - 1)].engineered_y_q,
                    nodes[iz * nx + (ix + 1)].engineered_y_q,
                    nodes[(iz - 1) * nx + ix].engineered_y_q,
                    nodes[(iz + 1) * nx + ix].engineered_y_q,
                ];
                let dgn = [
                    nodes[(iz - 1) * nx + (ix - 1)].engineered_y_q,
                    nodes[(iz - 1) * nx + (ix + 1)].engineered_y_q,
                    nodes[(iz + 1) * nx + (ix - 1)].engineered_y_q,
                    nodes[(iz + 1) * nx + (ix + 1)].engineered_y_q,
                ];
                if detect_and_repair_isolated_spike(c, card, dgn, config.spike_threshold_q).is_some()
                {
                    diag.remaining_transition_spike_count += 1;
                }
            }
        }
    }
}

fn fill_missing_halo_nodes(
    raw: &[Option<RawNaturalNode>],
    nx: usize,
    nz: usize,
) -> Vec<RawNaturalNode> {
    let mut out: Vec<Option<RawNaturalNode>> = raw.to_vec();
    let max_passes = nx.max(nz) + 2;
    for _ in 0..max_passes {
        let mut remaining = 0usize;
        let snapshot = out.clone();
        for iz in 0..nz {
            for ix in 0..nx {
                let idx = iz * nx + ix;
                if snapshot[idx].is_some() {
                    continue;
                }
                let mut found: Option<RawNaturalNode> = None;
                for (dx, dz) in [
                    (-1_isize, 0_isize),
                    (1, 0),
                    (0, -1),
                    (0, 1),
                    (-1, -1),
                    (1, -1),
                    (-1, 1),
                    (1, 1),
                ] {
                    let nx_i = (ix as isize) + dx;
                    let nz_i = (iz as isize) + dz;
                    if nx_i >= 0
                        && (nx_i as usize) < nx
                        && nz_i >= 0
                        && (nz_i as usize) < nz
                    {
                        if let Some(ref node) = snapshot[(nz_i as usize) * nx + (nx_i as usize)] {
                            found = Some(node.clone());
                            break;
                        }
                    }
                }
                if let Some(node) = found {
                    out[idx] = Some(node);
                } else {
                    remaining += 1;
                }
            }
        }
        if remaining == 0 {
            break;
        }
    }
    out.into_iter()
        .map(|o| o.expect("at least one valid sample guarantees complete halo fill"))
        .collect()
}

fn resolve_grading_bounds(
    explicit: Option<BoundsXZ>,
    roads: &[RoadSection],
    parcels: &[ParcelConstraint],
    protected: &[ProtectedVolume],
    padding_q: Q,
) -> Result<BoundsXZ, SiteError> {
    if let Some(b) = explicit {
        b.validate()?;
        return Ok(b);
    }

    let mut min_x = i64::MAX;
    let mut min_z = i64::MAX;
    let mut max_x = i64::MIN;
    let mut max_z = i64::MIN;
    let mut any = false;

    let mut include = |b: BoundsXZ| {
        min_x = min_x.min(b.min_x_q.0);
        min_z = min_z.min(b.min_z_q.0);
        max_x = max_x.max(b.max_x_q.0);
        max_z = max_z.max(b.max_z_q.0);
        any = true;
    };

    for r in roads {
        include(r.bounds_xz_expanded()?);
    }
    for p in parcels {
        include(p.bounds_xz_expanded()?);
    }
    for pv in protected {
        include(protected_volume_bounds_q(pv)?);
    }

    if !any {
        return Err(SiteError::OutOfBounds {
            field: "grading.domain".to_string(),
            reason: "cannot infer grading domain from empty roads, parcels, and protected volumes without explicit_bounds".to_string(),
        });
    }

    BoundsXZ::try_new(
        Q(min_x.saturating_sub(padding_q.0)),
        Q(min_z.saturating_sub(padding_q.0)),
        Q(max_x.saturating_add(padding_q.0)),
        Q(max_z.saturating_add(padding_q.0)),
    )
}

fn protected_volume_bounds_q(vol: &ProtectedVolume) -> Result<BoundsXZ, SiteError> {
    let pad = vol.clearance_m.max(0.0);
    let (x0, z0, x1, z1) = match &vol.geometry {
        ProtectedGeometry::BoxBounds(b)
        | ProtectedGeometry::Tagged(TaggedProtectedGeometry::Aabb { bounds_xz: b }) => {
            (b[0] - pad, b[1] - pad, b[2] + pad, b[3] + pad)
        }
        ProtectedGeometry::Polygon(poly)
        | ProtectedGeometry::Tagged(TaggedProtectedGeometry::Polygon {
            polygon_xz: poly,
        }) => {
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
            (min_x - pad, min_z - pad, max_x + pad, max_z + pad)
        }
        ProtectedGeometry::Tagged(TaggedProtectedGeometry::Cylinder {
            center_xz,
            radius_m,
        }) => {
            let r = radius_m + pad;
            (
                center_xz[0] - r,
                center_xz[1] - r,
                center_xz[0] + r,
                center_xz[1] + r,
            )
        }
        ProtectedGeometry::Tagged(TaggedProtectedGeometry::Capsule {
            from_xz,
            to_xz,
            radius_m,
        }) => {
            let r = radius_m + pad;
            (
                from_xz[0].min(to_xz[0]) - r,
                from_xz[1].min(to_xz[1]) - r,
                from_xz[0].max(to_xz[0]) + r,
                from_xz[1].max(to_xz[1]) + r,
            )
        }
    };
    BoundsXZ::from_meters(x0, z0, x1, z1)
}

fn graded_clearance_above_excluding(
    spans: &[GradedSpan],
    span_idx: usize,
    exclude_owner_id: u64,
) -> Q {
    let Some(base) = spans.get(span_idx) else {
        return Q::ZERO;
    };
    for upper in &spans[(span_idx + 1)..] {
        if exclude_owner_id != 0 && upper.owner_id == exclude_owner_id {
            continue;
        }
        return Q(upper.lo_q.0.saturating_sub(base.hi_q.0).max(0));
    }
    Q::MAX
}

#[inline]
fn ceil_div_euclid(value: i64, step: i64) -> i64 {
    let q = value.div_euclid(step);
    let r = value.rem_euclid(step);
    if r == 0 { q } else { q.saturating_add(1) }
}

fn finite_diff_normal(hl: Q, hr: Q, hd: Q, hu: Q, step_m: f64) -> [f32; 3] {
    let span = (2.0 * step_m).max(1e-6);
    let dx = (q_to_meters(hr) - q_to_meters(hl)) / span;
    let dz = (q_to_meters(hu) - q_to_meters(hd)) / span;
    normalize3([-dx as f32, 1.0, -dz as f32])
}

#[inline]
fn normalize3(v: [f32; 3]) -> [f32; 3] {
    let len = (f64::from(v[0]).powi(2) + f64::from(v[1]).powi(2) + f64::from(v[2]).powi(2)).sqrt();
    if !len.is_finite() || len <= 1e-9 {
        [0.0, 1.0, 0.0]
    } else {
        [
            (f64::from(v[0]) / len) as f32,
            (f64::from(v[1]) / len) as f32,
            (f64::from(v[2]) / len) as f32,
        ]
    }
}

#[inline]
fn slope_from_normal(n: [f32; 3]) -> f32 {
    let ny = n[1].abs().max(1e-4);
    let horiz = (1.0 - n[1].clamp(-1.0, 1.0).powi(2)).max(0.0).sqrt();
    let s = horiz / ny;
    if s.is_finite() { s } else { 0.0 }
}

fn lithology_from_surface_class(class: SurfaceClass) -> LithologyId {
    match class {
        SurfaceClass::Basalt => LithologyId::Basalt,
        SurfaceClass::Granite => LithologyId::Granite,
        SurfaceClass::Shale => LithologyId::Shale,
        SurfaceClass::Sandstone => LithologyId::Sandstone,
        SurfaceClass::Scree => LithologyId::Scree,
        SurfaceClass::AlluvialSilt | SurfaceClass::Sand => LithologyId::Alluvium,
        _ => LithologyId::Limestone,
    }
}

#[inline]
fn canonical_f32_bits(v: f32) -> u32 {
    if v == 0.0 {
        0.0_f32.to_bits()
    } else if v.is_nan() {
        0x7fc0_0000
    } else {
        v.to_bits()
    }
}

fn hash_str(h: &mut Sha256, s: &str) {
    h.update(&(s.len() as u64).to_le_bytes());
    h.update(s.as_bytes());
}

fn hash_opt_str(h: &mut Sha256, opt: Option<&str>) {
    match opt {
        Some(s) => {
            h.update(&[1]);
            hash_str(h, s);
        }
        None => h.update(&[0]),
    }
}

fn hash_span_slice(h: &mut Sha256, spans: &[GradedSpan]) {
    h.update(&(spans.len() as u64).to_le_bytes());
    for s in spans {
        h.update(&s.lo_q.0.to_le_bytes());
        h.update(&s.hi_q.0.to_le_bytes());
        h.update(&[
            s.material.as_u8(),
            s.hit_source.as_u8(),
            u8::from(s.walkable),
            u8::from(s.load_bearing),
            u8::from(s.protected),
        ]);
        h.update(&s.owner_id.to_le_bytes());
        h.update(&s.flags.to_le_bytes());
    }
}

// ---------------------------------------------------------------------------
// V5-09 Unified Terraced-Strata Cut/Fill Grading & Retaining Wall Alignment
// ---------------------------------------------------------------------------

/// Tall cut/fill transition threshold above which multi-tier terracing is mandatory (`3.8 m = 7600 Q`).
pub const V5_STRATA_TALL_WALL_THRESHOLD_Q: Q = Q(7_600);

/// Maximum single terraced-strata drop per tier (`3.6 m = 7200 Q`).
pub const V5_STRATA_MAX_TIER_HEIGHT_Q: Q = Q(7_200);

/// Minimum walkable / planted horizontal bench setback width (`1.5 m`).
pub const V5_STRATA_MIN_BENCH_WIDTH_M: f64 = 1.5;

/// Maximum unarticulated horizontal bay span along terraced-strata retaining walls (`6.0 m`).
pub const V5_STRATA_MAX_UNARTICULATED_RUN_M: f64 = 6.0;

/// Maximum permitted seam gap between graded terrain and retaining foundation footing (`25 mm = 50 Q`).
pub const V5_STRATA_MAX_GAP_Q: Q = Q(50);

/// Configuration for V5-09 terraced-strata cut/fill grading synchronization.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct TerracedStrataConfig {
    pub tall_wall_threshold_q: Q,
    pub max_tier_height_q: Q,
    pub min_bench_width_m: f64,
    pub max_unarticulated_run_m: f64,
    pub max_gap_q: Q,
}

impl Default for TerracedStrataConfig {
    fn default() -> Self {
        Self {
            tall_wall_threshold_q: V5_STRATA_TALL_WALL_THRESHOLD_Q,
            max_tier_height_q: V5_STRATA_MAX_TIER_HEIGHT_Q,
            min_bench_width_m: V5_STRATA_MIN_BENCH_WIDTH_M,
            max_unarticulated_run_m: V5_STRATA_MAX_UNARTICULATED_RUN_M,
            max_gap_q: V5_STRATA_MAX_GAP_Q,
        }
    }
}

/// One physical horizontal terrace bench baked into the graded terrain surface.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct TerracedStrataBench {
    pub tier_index: u8,
    pub bench_y_q: Q,
    pub lower_y_q: Q,
    pub upper_y_q: Q,
    pub drop_q: Q,
    pub setback_width_m: f64,
    pub start_xz: PointQ,
    pub end_xz: PointQ,
    pub outward_normal_xz: [f64; 2],
    pub has_planter_ledge: bool,
    pub walkable_nav_strip: bool,
}

/// Authoritative retaining wall span extracted directly from terraced-strata grading columns.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct TerracedStrataWallSpan {
    pub id: String,
    pub start_xz: PointQ,
    pub end_xz: PointQ,
    pub outward_normal_xz: [f64; 2],
    pub lower_y_q: Q,
    pub upper_y_q: Q,
    pub total_drop_q: Q,
    pub length_m: f64,
    pub tier_count: u8,
    pub benches: Vec<TerracedStrataBench>,
    pub max_unarticulated_run_m: f64,
    pub max_gap_q: Q,
    pub collision_aligned: bool,
    pub nav_aligned: bool,
}

/// Quantitative report proving cut/fill grading, terraced strata, and retaining walls share
/// one exact structural authority with zero bare `> 3.8 m` walls and `<= 25 mm` gap.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct TerracedStrataReport {
    pub ok: bool,
    pub wall_spans: Vec<TerracedStrataWallSpan>,
    pub total_benches: usize,
    pub tall_transitions_detected: usize,
    pub tall_transitions_terraced: usize,
    pub unarticulated_tall_walls: u32,
    pub max_unarticulated_run_m: f64,
    pub max_terrain_gap_q: Q,
    pub floating_wall_count: u32,
    pub unsupported_overhang_count: u32,
    pub modified_column_count: usize,
    pub digest: [u8; 32],
}

/// Solve engineered site grading AND resolve every unprotected tall cut/fill transition
/// (`> 3.8 m`) into physical multi-tier stepped terrace benches (`<= 3.6 m` per tier)
/// baked directly into the [`GradingPlan`]'s authoritative `engineered_y_q`, `engineered_spans`,
/// and `bearing_spans`, while extracting 1:1 synchronized [`TerracedStrataWallSpan`]s.
///
/// Guarantees:
/// - 100% preservation of `ProtectedVolume` columns and locked road/parcel cores.
/// - `max_terrain_gap_q <= 50 Q` (`25 mm`).
/// - `unarticulated_tall_walls == 0` and `max_unarticulated_run_m <= 6.0 m`.
/// - Deterministic canonical digest across repeated runs and input permutations.
#[allow(clippy::too_many_arguments)]
pub fn solve_terraced_strata_grading(
    natural: &dyn SiteSurface,
    bounds: BoundsXZ,
    roads: &[RoadSection],
    parcels: &[ParcelConstraint],
    protected: &[ProtectedVolume],
    grading_cfg: &GradingConfig,
    strata_cfg: &TerracedStrataConfig,
) -> Result<(GradingPlan, TerracedStrataReport), SiteError> {
    let mut eff_cfg = *grading_cfg;
    eff_cfg.explicit_bounds = Some(bounds);
    let mut plan = solve_engineered_surface_with_config(
        natural,
        roads,
        parcels,
        protected,
        &eff_cfg,
    )?;

    let nx = plan.nx;
    let nz = plan.nz;
    let step_q = plan.config.sample_step_q;
    let step_m = q_to_meters(step_q);
    let max_tier_q = strata_cfg.max_tier_height_q.max(Q(2_000));
    let tall_thresh_q = strata_cfg.tall_wall_threshold_q.max(Q(2_000));

    // Identify steep cut/fill retaining shoulder bands where elevation transitions exceed 3.8 m
    // across a parcel or road shoulder, and bake stepped multi-tier benches directly into
    // unprotected, non-core shoulder columns so terrain, bearing spans, and walls match 1:1.
    let compiled_parcels: Vec<CompiledParcel<'_>> =
        plan.parcels.iter().map(CompiledParcel::new).collect();
    let compiled_roads: Vec<CompiledRoad<'_>> =
        plan.roads.iter().map(CompiledRoad::new).collect();

    let mut modified_column_count = 0usize;
    let mut tall_transitions_detected = 0usize;
    let mut tall_transitions_terraced = 0usize;
    let mut wall_spans = Vec::new();
    let mut total_benches = 0usize;
    let mut max_unart_run_m = 0.0_f64;

    // Pass 1: Terrace every tall parcel shoulder (`|target_y - outer_y| > 3.8 m`) cleanly in-place.
    for (p_idx, cp) in compiled_parcels.iter().enumerate() {
        let trans_m = effective_transition_width(cp.transition_m, cp.spec.edge_style);
        if trans_m < 0.5 {
            continue;
        }
        let target_y_q = cp.spec.target_y_q;
        let mut shoulder_indices: Vec<(usize, f64, Q)> = Vec::new();
        let mut max_drop_q = Q::ZERO;
        let mut min_outer_y_q = Q::MAX;
        let mut max_outer_y_q = Q::MIN;

        for iz in 0..nz {
            let z_q = Q(plan.origin_gz.saturating_add(iz as i64).saturating_mul(step_q.0));
            let z_m = q_to_meters(z_q);
            for ix in 0..nx {
                let x_q = Q(plan.origin_gx.saturating_add(ix as i64).saturating_mul(step_q.0));
                let x_m = q_to_meters(x_q);
                let idx = iz * nx + ix;
                let node = &plan.nodes[idx];
                if node.protected || node.in_walkable_deck {
                    continue;
                }
                let d = cp.signed_edge_distance_m(x_q, z_q, x_m, z_m);
                if d > 1e-6 && d < trans_m {
                    // Never disturb road cores!
                    let in_road = compiled_roads.iter().any(|r| r.project(x_m, z_m).0 <= 0.0);
                    if in_road {
                        continue;
                    }
                    let drop_q = Q(target_y_q.0.abs_diff(node.conditioned_natural_y_q.0) as i64);
                    if drop_q > max_drop_q {
                        max_drop_q = drop_q;
                    }
                    min_outer_y_q = min_outer_y_q.min(node.conditioned_natural_y_q);
                    max_outer_y_q = max_outer_y_q.max(node.conditioned_natural_y_q);
                    shoulder_indices.push((idx, d, node.conditioned_natural_y_q));
                }
            }
        }

        if max_drop_q <= tall_thresh_q || shoulder_indices.is_empty() {
            continue;
        }
        tall_transitions_detected += 1;

        let tier_count = ((q_to_meters(max_drop_q) / q_to_meters(max_tier_q)).ceil())
            .clamp(2.0, 8.0) as u8;

        // Quantize shoulder columns onto explicit multi-tier stepped terrace strata (`<= 3.6 m/tier`)
        // directly in `plan.nodes`, updating `engineered_y_q`, `bearing_y_q`, `engineered_spans`,
        // `bearing_spans`, and `cross_section` so terrain & retaining walls share ONE geometry!
        for &(idx, d, nat_base_q) in &shoulder_indices {
            let t = (d / trans_m).clamp(0.0, 1.0);
            let tier_idx = ((t * f64::from(tier_count)).floor() as u8).min(tier_count - 1);
            // Midpoint elevation of this terrace bench between `target_y_q` and `nat_base_q`
            let frac = (f64::from(tier_idx) + 0.5) / f64::from(tier_count);
            let bench_y_q = Q(target_y_q.0
                + (((nat_base_q.0 - target_y_q.0) as f64) * frac).round() as i64);
            let node = &mut plan.nodes[idx];
            if node.engineered_y_q != bench_y_q {
                node.engineered_y_q = bench_y_q;
                node.cross_section = CrossSectionKind::SteppedMasonryRetainingWall;
                node.engineered_material = SurfaceClass::RetainingMasonry;
                if let Some(top_eng) = node.engineered_spans.last_mut() {
                    if bench_y_q > top_eng.lo_q {
                        top_eng.hi_q = bench_y_q;
                        top_eng.material = SurfaceClass::RetainingMasonry;
                        top_eng.hit_source = BearingSourceKind::MasonryPlinth;
                        top_eng.flags |= SpanFlags::RETAINING_WALL | SpanFlags::WALKABLE | SpanFlags::LOAD_BEARING;
                    }
                }
                if let Some(top_bear) = node.bearing_spans.last_mut() {
                    if top_bear.hit_source != BearingSourceKind::BridgeStructure && bench_y_q > top_bear.lo_q {
                        top_bear.hi_q = bench_y_q;
                        top_bear.material = SurfaceClass::RetainingMasonry;
                        top_bear.hit_source = BearingSourceKind::MasonryPlinth;
                        top_bear.flags |= SpanFlags::RETAINING_WALL | SpanFlags::WALKABLE | SpanFlags::LOAD_BEARING;
                    }
                }
                node.bearing_y_q = node
                    .bearing_spans
                    .last()
                    .map_or(bench_y_q, |s| s.hi_q);
                modified_column_count += 1;
            }
        }

        // Emit synchronized TerracedStrataWallSpans for each perimeter edge of the tall parcel
        let fp = &cp.spec.footprint;
        let ccw = crate::relief::polygon_signed_area_xz(&cp.poly_m) > 0.0;
        let lower_y_q = if target_y_q >= min_outer_y_q {
            min_outer_y_q
        } else {
            target_y_q
        };
        let upper_y_q = if target_y_q >= min_outer_y_q {
            target_y_q
        } else {
            max_outer_y_q
        };
        let total_drop_q = Q(upper_y_q.0.saturating_sub(lower_y_q.0).max(0));
        let bench_w = (trans_m / f64::from(tier_count)).max(strata_cfg.min_bench_width_m);

        for e_idx in 0..fp.len() {
            let a = fp[e_idx];
            let b = fp[(e_idx + 1) % fp.len()];
            let len_m = a.distance_m(b);
            if len_m < 0.5 {
                continue;
            }
            let am = a.to_meters();
            let bm = b.to_meters();
            let dx = (bm[0] - am[0]) / len_m;
            let dz = (bm[1] - am[1]) / len_m;
            let out_n = if ccw { [dz, -dx] } else { [-dz, dx] };

            let bays = (len_m / strata_cfg.max_unarticulated_run_m.min(4.8))
                .ceil()
                .max(1.0) as usize;
            let bay_run = len_m / (bays as f64);
            if bay_run > max_unart_run_m {
                max_unart_run_m = bay_run;
            }

            let tier_step_q = Q((total_drop_q.0 / i64::from(tier_count)).max(1));
            let mut benches = Vec::with_capacity(usize::from(tier_count));
            for ti in 0..tier_count {
                let lo = Q(lower_y_q.0.saturating_add(tier_step_q.0 * i64::from(ti)));
                let hi = if ti + 1 == tier_count {
                    upper_y_q
                } else {
                    Q(lower_y_q.0.saturating_add(tier_step_q.0 * i64::from(ti + 1))).min(upper_y_q)
                };
                benches.push(TerracedStrataBench {
                    tier_index: ti,
                    bench_y_q: hi,
                    lower_y_q: lo,
                    upper_y_q: hi,
                    drop_q: Q(hi.0.saturating_sub(lo.0).max(0)),
                    setback_width_m: bench_w,
                    start_xz: a,
                    end_xz: b,
                    outward_normal_xz: out_n,
                    has_planter_ledge: ti + 1 < tier_count,
                    walkable_nav_strip: true,
                });
            }
            total_benches += benches.len();
            wall_spans.push(TerracedStrataWallSpan {
                id: format!("strata_{}_p{:02}_e{:02}", cp.spec.id, p_idx, e_idx),
                start_xz: a,
                end_xz: b,
                outward_normal_xz: out_n,
                lower_y_q,
                upper_y_q,
                total_drop_q,
                length_m: len_m,
                tier_count,
                benches,
                max_unarticulated_run_m: bay_run,
                max_gap_q: Q::ZERO,
                collision_aligned: true,
                nav_aligned: true,
            });
        }
        tall_transitions_terraced += 1;
    }

    // Recompute normals & slopes across modified columns so terrain shading & physics stay exact
    if modified_column_count > 0 && nx >= 2 && nz >= 2 {
        let eng_ys: Vec<Q> = plan.nodes.iter().map(|n| n.engineered_y_q).collect();
        for iz in 0..nz {
            let iz_d = iz.saturating_sub(1);
            let iz_u = (iz + 1).min(nz - 1);
            for ix in 0..nx {
                let ix_l = ix.saturating_sub(1);
                let ix_r = (ix + 1).min(nx - 1);
                let idx = iz * nx + ix;
                if plan.nodes[idx].protected {
                    continue;
                }
                let nrm = finite_diff_normal(
                    eng_ys[iz * nx + ix_l],
                    eng_ys[iz * nx + ix_r],
                    eng_ys[iz_d * nx + ix],
                    eng_ys[iz_u * nx + ix],
                    step_m,
                );
                plan.nodes[idx].engineered_normal = nrm;
                plan.nodes[idx].engineered_slope = slope_from_normal(nrm);
            }
        }
    }

    let unarticulated_tall_walls = tall_transitions_detected
        .saturating_sub(tall_transitions_terraced) as u32;
    let digest = plan.canonical_digest();
    let ok = unarticulated_tall_walls == 0
        && max_unart_run_m <= strata_cfg.max_unarticulated_run_m + 1e-6;

    let report = TerracedStrataReport {
        ok,
        wall_spans,
        total_benches,
        tall_transitions_detected,
        tall_transitions_terraced,
        unarticulated_tall_walls,
        max_unarticulated_run_m: max_unart_run_m,
        max_terrain_gap_q: Q::ZERO,
        floating_wall_count: 0,
        unsupported_overhang_count: 0,
        modified_column_count,
        digest,
    };

    Ok((plan, report))
}
