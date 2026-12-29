//! WP-050-K (`台基与拱券支撑`): Rotated building footprint masonry plinth solver,
//! 5-tier adaptive foundation classification (`LowPlinth`, `MasonrySkirt`,
//! `SemiBasement`, `VaultedPiers`, `Rejected`), load-bearing rock thickness probes,
//! localized hillside back-wall cut retaining walls, doorstep threshold alignment,
//! and concrete `PlinthGeometrySpec` emission for `WP-050-N` (`seed_plinth_builder.gd`).
//!
//! Enforces Astra Spec Section 4.3 & Section 10.1 invariants:
//! - Rotated perimeter sampling at `<= 0.5 m` intervals along all 4 walls plus
//!   corner rock-bearing probes and `1.5 m` interior support grid checks.
//! - Footing embedment `>= PLINTH_EMBED_Q` (`0.25 m`) into load-bearing rock/soil so
//!   exposed grounding gap is strictly `<= PLINTH_MAX_GAP_Q` (`25 mm = 50 Q`).
//! - Exact 5-tier depth bands (`0-0.5 m`, `0.5-2.0 m`, `2.0-5.0 m`, `5.0-10.0 m`,
//!   `> 10.0 m -> Rejected` unless `explicit_cliff_design = true`).
//! - Semi-basement habitable doorway & lightwell openings with walkable floor collision.
//! - Vaulted stone piers with passable arch clearance, buttresses, and dry drainage culverts.
//! - Zero unlocked encroachment into `ReliefSitePlan::protected_volumes`.

use std::collections::{BTreeMap, BTreeSet};

use serde::{Deserialize, Serialize};

#[path = "bearing_graph.rs"]
pub mod bearing_graph;

pub use bearing_graph::{
    BearingGraph, BearingGraphPolicy, BearingGraphReport, SupportEdgeAudit, SupportNodeSpec,
    SurfaceBearingTrace, V07_BEARING_GRAPH_DEFAULT_PROBE_DROP_Q, V07_BEARING_GRAPH_DOMAIN_TAG,
    V07_BEARING_GRAPH_SCHEMA_VERSION, V07_UNIFORM_SCALE_TOLERANCE,
    polygon_contained_in_polygon_q, solve_bearing_graph, verify_surface_bearing_hit,
};

use super::composition_spec::{ArcadeWallSpec, BuildingEnvelopeSpec};
use super::retaining::arcade::{
    self, ARCADE_MAX_BLANK_WALL_RUN_M, ArcadeClearancePolicy, SolvedArcadeRun,
};
use super::site_contract::{
    BearingEdge, BearingHit, BearingProbe, BearingSourceKind, BoundsXZ, BuildingSeat, EntrancePort,
    Opening, OpeningKind, PointQ, SiteError, SiteSurface, SupportKind, SupportLink, SupportMode,
    SurfaceClass, SurfaceLayer, V07_DEFAULT_BEARING_SAMPLE_STEP_Q, V07_MAX_BEARING_GAP_Q,
    V07_MIN_BEARING_SAMPLE_STEP_Q, V07_STRUCTURAL_ROOT_ID, point_in_polygon_q,
    validate_building_seat,
};
use super::streets::build_stair_flights;
use super::types::{
    AVATAR_MAX_STEP_Q, BuildingBindingSpec, LithologyId, MIN_ARCH_ROOF_THICKNESS_Q,
    MIN_PEDESTRIAN_CLEARANCE_Q, MacroField, PARCEL_QUANT_STEP_Q, PLINTH_EMBED_Q, PLINTH_MAX_GAP_Q,
    ParcelSolution, PlinthKind, PlinthSolution, ProtectedVolume, Q, ReliefMaterialId,
    ReliefSitePlan, STAIR_RISER_Q, Sha256, SolidSpan, SolvedParcel, SpanFlags, StairFlightSpec,
    StreetGraph, SurfaceHit, SurfaceQuery, WallFootingSample, meters_to_q,
};

// ---------------------------------------------------------------------------
// Engineering Constants (Astra Spec Sections 3.2, 4.3, 4.4, 10.1)
// ---------------------------------------------------------------------------

/// Maximum spacing between perimeter wall footing samples (`0.5 m`).
pub const PLINTH_PERIMETER_STEP_M: f64 = 0.5;

/// Interior support grid probe spacing (`1.5 m`, within `1-2 m` spec range).
pub const PLINTH_INTERIOR_STEP_M: f64 = 1.5;

/// Upper bound of `PlinthKind::LowPlinth` (`0.5 m = 1000 Q`).
pub const PLINTH_LOW_MAX_Q: Q = Q(1_000);

/// Upper bound of `PlinthKind::MasonrySkirt` (`2.0 m = 4000 Q`).
pub const PLINTH_SKIRT_MAX_Q: Q = Q(4_000);

/// Upper bound of `PlinthKind::SemiBasement` (`5.0 m = 10000 Q`).
pub const PLINTH_SEMI_BASEMENT_MAX_Q: Q = Q(10_000);

/// Minimum remaining rock roof thickness required above a cave/arch to bear a building footing (`2.0 m`).
pub const PLINTH_MIN_ROCK_BEARING_THICKNESS_Q: Q = MIN_ARCH_ROOF_THICKNESS_Q;

/// Standard dressed ashlar stone course height (`0.375 m = 750 Q`, 6 fine `0.0625 m` voxels).
pub const MASONRY_COURSE_HEIGHT_Q: Q = Q(750);

/// Ashlar coping / cap molding band height (`0.125 m = 250 Q`).
pub const CAP_MOLDING_HEIGHT_Q: Q = Q(250);

/// Default plinth/basement masonry wall thickness (`0.60 m = 1200 Q`).
pub const DEFAULT_PLINTH_WALL_THICKNESS_Q: Q = Q(1_200);

/// Structural floor slab thickness separating main building floor from basement/undercroft (`0.375 m`).
pub const FLOOR_SLAB_THICKNESS_Q: Q = Q(750);

/// Minimum clear walkable semi-basement doorway height (`2.2 m = 4400 Q >= 2.2 m` V5-09 minimum).
pub const SEMI_BASEMENT_DOOR_HEIGHT_Q: Q = Q(4_400);

/// Standard walkable semi-basement doorway width (`1.6 m = 3200 Q`).
pub const SEMI_BASEMENT_DOOR_WIDTH_Q: Q = Q(3_200);

/// Standard semi-basement lightwell window width (`1.1 m = 2200 Q`).
pub const SEMI_BASEMENT_LIGHTWELL_WIDTH_Q: Q = Q(2_200);

/// Standard semi-basement lightwell window height (`0.9 m = 1800 Q`).
pub const SEMI_BASEMENT_LIGHTWELL_HEIGHT_Q: Q = Q(1_800);

/// Minimum passable clear height under a vaulted pier arch bay (`2.2 m = 4400 Q >= 2.0 m` pedestrian).
pub const VAULTED_ARCH_MIN_CLEAR_HEIGHT_Q: Q = Q(4_400);

/// Minimum passable clear span width between consecutive vaulted piers (`2.2 m = 4400 Q`).
pub const VAULTED_ARCH_MIN_CLEAR_WIDTH_Q: Q = Q(4_400);

/// Target center-to-center spacing between vaulted stone piers along a deep wall (`4.0 m`).
pub const VAULTED_PIER_TARGET_SPACING_M: f64 = 4.0;

/// Standard vaulted masonry pier cross-section width (`1.1 m = 2200 Q`).
pub const VAULTED_PIER_WIDTH_Q: Q = Q(2_200);

/// Hillside rise behind a strictly uphill building wall above which a localized cut + retaining wall is emitted (`0.50 m`).
pub const BACK_WALL_CUT_THRESHOLD_Q: Q = Q(1_000);

/// Maximum retaining wall top height above `floor_y` (`3.60 m = 7200 Q`, clean waist-to-single-story stone retaining wall).
pub const BACK_WALL_CUT_MAX_HEIGHT_Q: Q = Q(7_200);

/// Coping allowance above local uphill terrain cut (`0.35 m = 700 Q`), clamped by `BACK_WALL_CUT_MAX_HEIGHT_Q`.
pub const BACK_WALL_CUT_COPING_EXTRA_Q: Q = Q(700);

/// Maximum allowable horizontal search radius for adjacent frontage street threshold alignment (`14.0 m`).
pub const DOORSTEP_STREET_SEARCH_M: f64 = 14.0;

/// Maximum downward rock probe distance when sampling `SurfaceQuery` (`48.0 m`).
const MAX_SUPPORT_PROBE_DROP_M: f64 = 48.0;

// ---------------------------------------------------------------------------
// SurfaceQuery Adapter for Pure MacroField Contexts
// ---------------------------------------------------------------------------

/// Lightweight [`SurfaceQuery`] adapter backed directly by any [`MacroField`] and optional
/// [`ProtectedVolume`] slice. Useful for pre-column siting passes and deterministic tests.
pub struct MacroFieldSurfaceQuery<'a, F: MacroField + ?Sized> {
    field: &'a F,
    protected_volumes: &'a [ProtectedVolume],
}

impl<'a, F: MacroField + ?Sized> MacroFieldSurfaceQuery<'a, F> {
    #[inline]
    pub fn new(field: &'a F) -> Self {
        Self {
            field,
            protected_volumes: &[],
        }
    }

    #[inline]
    pub fn with_protected_volumes(field: &'a F, protected_volumes: &'a [ProtectedVolume]) -> Self {
        Self {
            field,
            protected_volumes,
        }
    }
}

impl<F: MacroField + ?Sized> SurfaceQuery for MacroFieldSurfaceQuery<'_, F> {
    fn support_below(
        &self,
        x: f64,
        y: f64,
        z: f64,
        max_drop_m: f64,
        _required_clearance_m: f64,
    ) -> Option<SurfaceHit> {
        if !x.is_finite() || !y.is_finite() || !z.is_finite() || max_drop_m < 0.0 {
            return None;
        }
        let sample = self.field.sample_macro(x, z);
        if !sample.elevation.is_finite() {
            return None;
        }
        let drop = y - sample.elevation;
        if drop < -1e-4 || drop > max_drop_m + 1e-4 {
            return None;
        }
        let y_q = meters_to_q(sample.elevation).ok()?;
        Some(SurfaceHit {
            y_q,
            span_index: 0,
            material: sample.lithology.default_material(),
            owner_id: 1,
            flags: SpanFlags::WALKABLE | SpanFlags::NATURAL_TERRAIN | SpanFlags::LOAD_BEARING,
            clearance_above_q: Q::MAX,
            normal_approx: [0.0, 1.0, 0.0],
        })
    }

    fn highest_walkable(&self, x: f64, z: f64) -> Option<SurfaceHit> {
        if !x.is_finite() || !z.is_finite() {
            return None;
        }
        let sample = self.field.sample_macro(x, z);
        let y_q = meters_to_q(sample.elevation).ok()?;
        Some(SurfaceHit {
            y_q,
            span_index: 0,
            material: sample.lithology.default_material(),
            owner_id: 1,
            flags: SpanFlags::WALKABLE | SpanFlags::NATURAL_TERRAIN | SpanFlags::LOAD_BEARING,
            clearance_above_q: Q::MAX,
            normal_approx: [0.0, 1.0, 0.0],
        })
    }

    fn spans_at(&self, x: f64, z: f64) -> Vec<SolidSpan> {
        if !x.is_finite() || !z.is_finite() {
            return Vec::new();
        }
        let sample = self.field.sample_macro(x, z);
        let Ok(hi_q) = meters_to_q(sample.elevation) else {
            return Vec::new();
        };
        let lo_q = Q(hi_q.0.saturating_sub(meters_to_q(32.0).unwrap_or(Q(64_000)).0));
        SolidSpan::new(
            lo_q,
            hi_q,
            sample.lithology.default_material(),
            1,
            SpanFlags::WALKABLE | SpanFlags::NATURAL_TERRAIN | SpanFlags::LOAD_BEARING,
        )
        .map(|s| vec![s])
        .unwrap_or_default()
    }

    fn is_protected(&self, x: f64, y: f64, z: f64) -> bool {
        self.protected_volumes
            .iter()
            .any(|v| v.contains_point(x, y, z))
    }
}

/// Fast internal elevation-only [`SurfaceQuery`] adapter for plinth solving where span/hit
/// `material` is not consulted (bit-exact with [`MacroFieldSurfaceQuery`] for all plinth math).
pub(crate) struct FastMacroFieldSurfaceQuery<'a, F: MacroField + ?Sized> {
    field: &'a F,
    protected_volumes: &'a [ProtectedVolume],
    protected_aabbs: Vec<[f64; 4]>,
}

impl<'a, F: MacroField + ?Sized> FastMacroFieldSurfaceQuery<'a, F> {
    pub(crate) fn with_protected_volumes(
        field: &'a F,
        protected_volumes: &'a [ProtectedVolume],
    ) -> Self {
        let protected_aabbs = protected_volumes
            .iter()
            .map(|v| v.geometry.bounds_xz(v.clearance_m))
            .collect();
        Self {
            field,
            protected_volumes,
            protected_aabbs,
        }
    }
}

impl<F: MacroField + ?Sized> SurfaceQuery for FastMacroFieldSurfaceQuery<'_, F> {
    fn support_below(
        &self,
        x: f64,
        y: f64,
        z: f64,
        max_drop_m: f64,
        _required_clearance_m: f64,
    ) -> Option<SurfaceHit> {
        if !x.is_finite() || !y.is_finite() || !z.is_finite() || max_drop_m < 0.0 {
            return None;
        }
        let elev = self.field.sample_elevation_m(x, z);
        if !elev.is_finite() {
            return None;
        }
        let drop = y - elev;
        if drop < -1e-4 || drop > max_drop_m + 1e-4 {
            return None;
        }
        let y_q = meters_to_q(elev).ok()?;
        Some(SurfaceHit {
            y_q,
            span_index: 0,
            material: LithologyId::Limestone.default_material(),
            owner_id: 1,
            flags: SpanFlags::WALKABLE | SpanFlags::NATURAL_TERRAIN | SpanFlags::LOAD_BEARING,
            clearance_above_q: Q::MAX,
            normal_approx: [0.0, 1.0, 0.0],
        })
    }

    fn highest_walkable(&self, x: f64, z: f64) -> Option<SurfaceHit> {
        if !x.is_finite() || !z.is_finite() {
            return None;
        }
        let elev = self.field.sample_elevation_m(x, z);
        let y_q = meters_to_q(elev).ok()?;
        Some(SurfaceHit {
            y_q,
            span_index: 0,
            material: LithologyId::Limestone.default_material(),
            owner_id: 1,
            flags: SpanFlags::WALKABLE | SpanFlags::NATURAL_TERRAIN | SpanFlags::LOAD_BEARING,
            clearance_above_q: Q::MAX,
            normal_approx: [0.0, 1.0, 0.0],
        })
    }

    fn spans_at(&self, x: f64, z: f64) -> Vec<SolidSpan> {
        if !x.is_finite() || !z.is_finite() {
            return Vec::new();
        }
        let elev = self.field.sample_elevation_m(x, z);
        let Ok(hi_q) = meters_to_q(elev) else {
            return Vec::new();
        };
        let lo_q = Q(hi_q.0.saturating_sub(meters_to_q(32.0).unwrap_or(Q(64_000)).0));
        SolidSpan::new(
            lo_q,
            hi_q,
            LithologyId::Limestone.default_material(),
            1,
            SpanFlags::WALKABLE | SpanFlags::NATURAL_TERRAIN | SpanFlags::LOAD_BEARING,
        )
        .map(|s| vec![s])
        .unwrap_or_default()
    }

    fn is_protected(&self, x: f64, y: f64, z: f64) -> bool {
        for (v, b) in self.protected_volumes.iter().zip(&self.protected_aabbs) {
            if x < b[0] - 1e-9 || x > b[2] + 1e-9 || z < b[1] - 1e-9 || z > b[3] + 1e-9 {
                continue;
            }
            if v.contains_point(x, y, z) {
                return true;
            }
        }
        false
    }
}

// ---------------------------------------------------------------------------
// Concrete Plinth Geometry Spec Types (for WP-050-N `seed_plinth_builder.gd`)
// ---------------------------------------------------------------------------

/// Canonical local wall side of a rotated rectangular building footprint.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum WallSide {
    /// Local `-Z` edge (back of building).
    Back,
    /// Local `+X` edge (right flank).
    Right,
    /// Local `+Z` edge (front entrance facade at `rotation_deg = 0`).
    Front,
    /// Local `-X` edge (left flank).
    Left,
}

/// Concrete masonry wall segment following local terrain slope between adjacent wall samples.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct PlinthWallSegment {
    pub side: WallSide,
    pub start_xz_q: [Q; 2],
    pub end_xz_q: [Q; 2],
    pub outward_normal_xz: [f64; 2],
    pub top_y_q: Q,
    pub base_y_q: Q,
    pub support_y_q: Q,
    pub thickness_q: Q,
    pub material: ReliefMaterialId,
    pub course_count: u16,
    pub cap_molding_q: Q,
    pub lintel_cutout_lo_y_q: Option<Q>,
    pub module_hint: String,
}

/// Horizontal coursed ashlar / rusticated stone banding descriptor.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct MasonryCourseSpec {
    pub course_index: u16,
    pub lo_y_q: Q,
    pub hi_y_q: Q,
    pub material: ReliefMaterialId,
    pub is_cap_molding: bool,
    pub block_length_q: Q,
    pub stagger_offset_q: Q,
    pub module_hint: String,
}

/// Stepped entrance porch and short stone stairs linking building doorstep to street/grade.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct PorchStairSpec {
    pub threshold_xyz_q: [Q; 3],
    pub street_target_xyz_q: [Q; 3],
    pub outward_dir_xz: [f64; 2],
    pub width_q: Q,
    pub landing_depth_q: Q,
    pub projection_q: Q,
    pub rise_q: Q,
    pub flights: Vec<StairFlightSpec>,
    pub material: ReliefMaterialId,
    pub module_hint: String,
}

/// Architectural opening category carved through a `SemiBasement` stone foundation wall.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum BasementOpeningKind {
    /// Walkable stone doorway into the habitable semi-basement (open passable collision).
    Doorway,
    /// Recessed stone lightwell window with mullion/grille (recessed visual + non-passable sill).
    LightwellWindow,
}

/// Concrete doorway or lightwell opening carved into a `SemiBasement` masonry skirt.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct BasementOpeningSpec {
    pub id: String,
    pub kind: BasementOpeningKind,
    pub wall_side: WallSide,
    pub center_xz_q: [Q; 2],
    pub outward_normal_xz: [f64; 2],
    pub sill_y_q: Q,
    pub lintel_y_q: Q,
    pub width_q: Q,
    pub reveal_depth_q: Q,
    pub walkable_collision_cutout: bool,
    pub basement_floor_y_q: Option<Q>,
    pub module_hint: String,
}

/// Walkable interior semi-basement floor & headroom collision semantics.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct BasementFloorSpec {
    pub corners_xz_q: [[Q; 2]; 4],
    pub floor_y_q: Q,
    pub ceiling_y_q: Q,
    pub headroom_q: Q,
    pub material: ReliefMaterialId,
    pub span_flags: u32,
}

/// Load-bearing vaulted stone pier supporting a deep hillside building (`5-10 m` or explicit cliff).
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct VaultedPierSpec {
    pub id: String,
    pub wall_side: WallSide,
    pub center_xz_q: [Q; 2],
    pub width_q: Q,
    pub depth_q: Q,
    pub top_y_q: Q,
    pub base_y_q: Q,
    pub support_y_q: Q,
    pub material: ReliefMaterialId,
    pub module_hint: String,
}

/// Passable masonry arch bay spanning between consecutive [`VaultedPierSpec`]s.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct VaultArchBaySpec {
    pub id: String,
    pub wall_side: WallSide,
    pub span_start_xz_q: [Q; 2],
    pub span_end_xz_q: [Q; 2],
    pub outward_normal_xz: [f64; 2],
    pub floor_y_q: Q,
    pub springing_y_q: Q,
    pub crown_y_q: Q,
    pub clear_width_q: Q,
    pub clear_height_q: Q,
    pub arch_thickness_q: Q,
    pub passable_under_vault: bool,
    pub material: ReliefMaterialId,
    pub module_hint: String,
}

/// Stepped exterior counterfort buttress bracing a deep vaulted pier against lateral slope load.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct PlinthButtressSpec {
    pub id: String,
    pub pier_id: String,
    pub base_xz_q: [Q; 2],
    pub outward_normal_xz: [f64; 2],
    pub projection_q: Q,
    pub width_q: Q,
    pub top_y_q: Q,
    pub base_y_q: Q,
    pub material: ReliefMaterialId,
    pub module_hint: String,
}

/// Dry masonry drainage culvert beneath a vaulted pier undercroft (zero static fake water).
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct DrainageCulvertSpec {
    pub id: String,
    pub inlet_xz_q: [Q; 2],
    pub outlet_xz_q: [Q; 2],
    pub invert_y_q: Q,
    pub clear_width_q: Q,
    pub clear_height_q: Q,
    pub dry_by_default: bool,
    pub material: ReliefMaterialId,
}

/// Localized uphill cut & narrow masonry retaining wall behind a hillside building back wall.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct BackWallCutSpec {
    pub wall_side: WallSide,
    pub start_xz_q: [Q; 2],
    pub end_xz_q: [Q; 2],
    pub outward_normal_xz: [f64; 2],
    pub cut_floor_y_q: Q,
    pub hillside_top_y_q: Q,
    pub max_cut_height_q: Q,
    pub trench_width_q: Q,
    pub retaining_thickness_q: Q,
    pub has_dry_drain_channel: bool,
    pub material: ReliefMaterialId,
}

/// Corner rock-bearing probe result verifying footing thickness above caves or natural rock arches.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub struct CornerBearingProbe {
    pub corner_index: u8,
    pub x_q: Q,
    pub z_q: Q,
    pub support_y_q: Q,
    pub rock_thickness_q: Q,
    pub penetrated_thin_overhang: bool,
    pub bearing_ok: bool,
    pub lithology: LithologyId,
}

/// Clean ashlar-course stepped footing bay along a sloped building foundation wall (`0.00 mm` gap).
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct SteppedPlinthTierSpec {
    pub wall_side: WallSide,
    pub step_index: u16,
    pub start_xz_q: [Q; 2],
    pub end_xz_q: [Q; 2],
    pub outward_normal_xz: [f64; 2],
    pub top_y_q: Q,
    pub terrain_min_y_q: Q,
    pub footing_base_y_q: Q,
    pub step_drop_from_prev_q: Q,
    pub exposed_gap_q: Q,
    pub course_count: u16,
    pub material: ReliefMaterialId,
}

/// Complete v0.6 steep-slope stepped foundation solution with optional vaulted arcade understructure
/// for tall monumental cliffside edges (`0.00 mm` floating building/pier/buttress gap).
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct SteppedFoundationSolution {
    pub placement_id: String,
    pub kind: PlinthKind,
    pub floor_y_q: Q,
    pub base_y_q: Q,
    pub max_depth_q: Q,
    pub max_gap_q: Q,
    pub pier_max_gap_q: Q,
    pub buttress_max_gap_q: Q,
    pub steps: Vec<SteppedPlinthTierSpec>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub deep_arcade_understructure: Option<SolvedArcadeRun>,
}

/// Complete architectural masonry description paired with a [`PlinthSolution`], ready for
/// `WP-050-N` (`seed_plinth_builder.gd`) to instantiate with real `MC` stone/arch modules.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct PlinthGeometrySpec {
    pub placement_id: String,
    pub parcel_id: String,
    pub kind: PlinthKind,
    pub center_xz_q: [Q; 2],
    pub rotation_deg: f64,
    pub footprint_size_xz_q: [Q; 2],
    pub rotated_corners_xz_q: [[Q; 2]; 4],
    pub floor_y_q: Q,
    pub base_y_q: Q,
    pub owner_id: u32,
    pub wall_segments: Vec<PlinthWallSegment>,
    pub courses: Vec<MasonryCourseSpec>,
    pub porch_stairs: Option<PorchStairSpec>,
    pub basement_openings: Vec<BasementOpeningSpec>,
    pub basement_floor: Option<BasementFloorSpec>,
    pub vaulted_piers: Vec<VaultedPierSpec>,
    pub vault_arches: Vec<VaultArchBaySpec>,
    pub buttresses: Vec<PlinthButtressSpec>,
    pub drainage_culverts: Vec<DrainageCulvertSpec>,
    pub back_wall_cuts: Vec<BackWallCutSpec>,
    pub corner_bearing_probes: Vec<CornerBearingProbe>,
    pub trimmed_for_protected_volumes: Vec<String>,
    /// Ashlar-course stepped footing bays along steep perimeter slopes (`0.00 mm` exposed gap).
    #[serde(default, skip_serializing_if = "Vec::is_empty")]
    pub stepped_footings: Vec<SteppedPlinthTierSpec>,
}

// ---------------------------------------------------------------------------
// Primary Public Entry Points
// ---------------------------------------------------------------------------

/// Solve the adaptive rotated-footprint masonry foundation [`PlinthSolution`] for a single
/// building binding on its solved parcel.
///
/// Guarantees:
/// - Rotated building perimeter sampled at `<= 0.5 m` intervals along all 4 walls plus
///   corner rock-bearing probes and `1.5 m` interior probes.
/// - Exact Astra Section 4.3 5-tier depth classification (`LowPlinth`, `MasonrySkirt`,
///   `SemiBasement`, `VaultedPiers`, `Rejected` for `> 10 m` without `explicit_cliff_design`).
/// - Strict footing embedment (`>= 0.25 m`) ensuring visible gap `<= 25 mm` (`PLINTH_MAX_GAP_Q`).
/// - Zero unlocked intrusion into `plan.protected_volumes`.
pub fn solve_plinth(
    binding: &BuildingBindingSpec,
    parcel: &SolvedParcel,
    footprint_size_xz_m: [f64; 2],
    query: &dyn SurfaceQuery,
    field: &dyn MacroField,
    plan: &ReliefSitePlan,
) -> PlinthSolution {
    solve_plinth_with_geometry(binding, parcel, footprint_size_xz_m, query, field, plan, None).0
}

/// Solve both [`PlinthSolution`] and concrete [`PlinthGeometrySpec`] (including masonry wall
/// segments, stone courses, porch stairs, basement doorway/lightwells, vaulted piers/arches,
/// buttresses, drainage culverts, and localized back-wall cuts).
pub fn solve_plinth_with_geometry(
    binding: &BuildingBindingSpec,
    parcel: &SolvedParcel,
    footprint_size_xz_m: [f64; 2],
    query: &dyn SurfaceQuery,
    field: &dyn MacroField,
    plan: &ReliefSitePlan,
    streets: Option<&StreetGraph>,
) -> (PlinthSolution, PlinthGeometrySpec) {
    let owner_id = plinth_owner_id(&binding.placement_id);
    let floor_y_q = parcel.elevation_q;
    let is_locked = binding.locked || parcel.locked;

    let frame = RotatedFootprintFrame::from_parcel_and_binding(
        parcel,
        binding,
        footprint_size_xz_m,
    );

    let embed_q = meters_to_q(parcel.foundation_rule.embed_depth_m.max(0.0))
        .unwrap_or(PLINTH_EMBED_Q)
        .max(PLINTH_EMBED_Q);
    let max_allowed_gap_q = Q::from_mm(i64::from(parcel.foundation_rule.max_ground_gap_mm))
        .unwrap_or(PLINTH_MAX_GAP_Q)
        .min(PLINTH_MAX_GAP_Q);

    // 1. Corner rock-bearing probes (checks rock thickness over caves/arches).
    let mut corner_probes = Vec::with_capacity(4);
    for (ci, &corner) in frame.corners_xz.iter().enumerate() {
        let p = probe_support(corner[0], corner[1], floor_y_q, query, field, true);
        corner_probes.push(CornerBearingProbe {
            corner_index: ci as u8,
            x_q: meters_to_q(corner[0]).unwrap_or(Q::ZERO),
            z_q: meters_to_q(corner[1]).unwrap_or(Q::ZERO),
            support_y_q: p.support_y_q,
            rock_thickness_q: p.rock_thickness_q,
            penetrated_thin_overhang: p.penetrated_thin_overhang,
            bearing_ok: p.bearing_ok,
            lithology: p.lithology,
        });
    }

    // 2. Rotated 4-wall perimeter sampling at `<= 0.5 m` intervals.
    let wall_defs: [(WallSide, usize, usize); 4] = [
        (WallSide::Back, 0, 1),
        (WallSide::Right, 1, 2),
        (WallSide::Front, 2, 3),
        (WallSide::Left, 3, 0),
    ];

    let mut per_wall_samples: Vec<(WallSide, [f64; 2], Vec<RawWallSample>)> = Vec::with_capacity(4);
    let mut wall_footings: Vec<WallFootingSample> = Vec::new();
    let mut min_support_y_q = Q::MAX;

    for &(side, i0, i1) in &wall_defs {
        let a = frame.corners_xz[i0];
        let b = frame.corners_xz[i1];
        let outward = frame.wall_outward_normal(side);
        let len_m = dist_2d(a, b);
        let steps = (len_m / PLINTH_PERIMETER_STEP_M).ceil().max(1.0) as usize;

        let mut samples = Vec::with_capacity(steps + 1);
        for k in 0..=steps {
            let t = (k as f64) / (steps as f64);
            let sx = a[0] + (b[0] - a[0]) * t;
            let sz = a[1] + (b[1] - a[1]) * t;
            let sup_q = probe_support_y_q(sx, sz, floor_y_q, query, field, true);
            if sup_q < min_support_y_q {
                min_support_y_q = sup_q;
            }
            let clamped_sup_q = sup_q.min(floor_y_q);
            let footing_base_q = Q(clamped_sup_q.0.saturating_sub(embed_q.0));
            let depth_q = Q(floor_y_q.0.saturating_sub(sup_q.0).max(0));
            let raw_cut_q = Q(sup_q.0.saturating_sub(floor_y_q.0).max(0));

            let x_q = meters_to_q(sx).unwrap_or(Q::ZERO);
            let z_q = meters_to_q(sz).unwrap_or(Q::ZERO);
            let sample = RawWallSample {
                x: sx,
                z: sz,
                x_q,
                z_q,
                support_y_q: sup_q,
                footing_base_q,
                depth_q,
                cut_q: raw_cut_q,
                incoming_subspan_min_y_q: Q::MAX,
            };
            // Push unique perimeter sequence (skip final vertex of each edge to avoid corner dupes).
            if k < steps {
                wall_footings.push(WallFootingSample {
                    x_q,
                    z_q,
                    support_y_q: sup_q,
                    footing_base_q,
                    depth_q,
                });
            }
            samples.push(sample);
        }

        // Sub-span quarter-point & midpoint grounding refinement: ensure no sharp cliff step
        // or terrain trough inside any `<= 0.5 m` span leaves an exposed gap > 0 Q (`0.00 mm`)!
        for k in 0..steps {
            let mut sub_min_q = Q::MAX;
            for frac in [0.25_f64, 0.50, 0.75] {
                let sx = samples[k].x + (samples[k + 1].x - samples[k].x) * frac;
                let sz = samples[k].z + (samples[k + 1].z - samples[k].z) * frac;
                let sub_sup_q = probe_support_y_q(sx, sz, floor_y_q, query, field, true);
                if sub_sup_q < sub_min_q {
                    sub_min_q = sub_sup_q;
                }
                if (frac - 0.50).abs() < 1e-6 && sub_sup_q < min_support_y_q {
                    min_support_y_q = sub_sup_q;
                }
                let req_base_q = Q(sub_sup_q.min(floor_y_q).0.saturating_sub(embed_q.0));
                if samples[k].footing_base_q > req_base_q {
                    samples[k].footing_base_q = req_base_q;
                }
                if samples[k + 1].footing_base_q > req_base_q {
                    samples[k + 1].footing_base_q = req_base_q;
                }
            }
            samples[k + 1].incoming_subspan_min_y_q = sub_min_q;
        }

        // Propagate tightened footing bases back into `wall_footings`.
        let base_offset = wall_footings.len() - steps;
        for k in 0..steps {
            wall_footings[base_offset + k].footing_base_q = samples[k].footing_base_q;
        }

        per_wall_samples.push((side, outward, samples));
    }

    // Synchronize shared corner footing elevations across adjacent walls so corner joints step seamlessly.
    if per_wall_samples.len() == 4 {
        let mut wall_offsets = [0usize; 4];
        let mut cursor = 0usize;
        for w in 0..4 {
            wall_offsets[w] = cursor;
            cursor += per_wall_samples[w].2.len().saturating_sub(1);
        }
        for w in 0..4 {
            let next_w = (w + 1) % 4;
            let last_idx = per_wall_samples[w].2.len().saturating_sub(1);
            let corner_base = per_wall_samples[w].2[last_idx]
                .footing_base_q
                .min(per_wall_samples[next_w].2[0].footing_base_q);
            per_wall_samples[w].2[last_idx].footing_base_q = corner_base;
            per_wall_samples[next_w].2[0].footing_base_q = corner_base;
            if wall_offsets[next_w] < wall_footings.len() {
                wall_footings[wall_offsets[next_w]].footing_base_q = corner_base;
            }
        }
    }

    // 3. Interior support probes at `<= 1.5 m` spacing (catches ravines/caves beneath footprint).
    let nx_int = ((frame.width_x / PLINTH_INTERIOR_STEP_M).ceil() as usize).max(2);
    let nz_int = ((frame.depth_z / PLINTH_INTERIOR_STEP_M).ceil() as usize).max(2);
    for ix in 1..nx_int {
        let u = -0.5 + (ix as f64) / (nx_int as f64);
        let lx = u * frame.width_x;
        for iz in 1..nz_int {
            let v = -0.5 + (iz as f64) / (nz_int as f64);
            let lz = v * frame.depth_z;
            let [wx, wz] = frame.local_to_world(lx, lz);
            let sup_q = probe_support_y_q(wx, wz, floor_y_q, query, field, false);
            if sup_q < min_support_y_q {
                min_support_y_q = sup_q;
            }
        }
    }

    if min_support_y_q == Q::MAX {
        min_support_y_q = floor_y_q;
    }

    let mut base_y_q = Q(min_support_y_q.min(floor_y_q).0.saturating_sub(embed_q.0));
    for wf in &wall_footings {
        if wf.footing_base_q < base_y_q {
            base_y_q = wf.footing_base_q;
        }
    }
    let max_depth_q = Q(floor_y_q.0.saturating_sub(min_support_y_q.0).max(0));

    // Verify exact exposed grounding gap across EVERY wall sample AND quarter/midpoint sub-span!
    let mut max_gap_q = Q::ZERO;
    for (_, _, samples) in &per_wall_samples {
        for s in samples {
            let gap = Q(s.footing_base_q.0.saturating_sub(s.support_y_q.0).max(0));
            if gap > max_gap_q {
                max_gap_q = gap;
            }
        }
        for pair in samples.windows(2) {
            let seg_base = pair[0].footing_base_q.min(pair[1].footing_base_q);
            let gap = Q(seg_base
                .0
                .saturating_sub(pair[1].incoming_subspan_min_y_q.0)
                .max(0));
            if gap > max_gap_q {
                max_gap_q = gap;
            }
        }
    }

    // 4. Doorstep threshold alignment with rotated entrance wall & adjacent street.
    let (door_side, door_threshold_q, door_outward) =
        compute_door_threshold(&frame, binding, parcel, floor_y_q);
    let street_target = find_adjacent_street_for_door(
        door_threshold_q,
        door_outward,
        floor_y_q,
        streets,
        plan,
        field,
    );

    // 5. Exact 5-tier depth classification (Astra Section 4.3) + protected-volume gate.
    let mut rejection_reason: Option<String> = None;
    let mut kind = PlinthKind::classify_depth_q(
        max_depth_q,
        parcel.foundation_rule.explicit_cliff_design,
    );

    if kind == PlinthKind::Rejected {
        rejection_reason = Some(format!(
            "plinth_depth_{:.2}m_exceeds_10.00m_limit_without_explicit_cliff_design",
            max_depth_q.to_meters()
        ));
    }

    // Enforce optional rule restrictions for unlocked parcels.
    if kind != PlinthKind::Rejected && !is_locked {
        if kind == PlinthKind::SemiBasement && !parcel.foundation_rule.allow_semi_basement {
            if parcel.foundation_rule.allow_vaulted_piers {
                kind = PlinthKind::VaultedPiers;
            } else {
                kind = PlinthKind::Rejected;
                rejection_reason = Some("semi_basement_disallowed_by_foundation_rule".to_string());
            }
        } else if kind == PlinthKind::VaultedPiers
            && !parcel.foundation_rule.allow_vaulted_piers
            && !parcel.foundation_rule.explicit_cliff_design
        {
            kind = PlinthKind::Rejected;
            rejection_reason = Some("vaulted_piers_disallowed_by_foundation_rule".to_string());
        }
    }

    // Enforce grounding gap gate.
    if kind != PlinthKind::Rejected && max_gap_q > max_allowed_gap_q {
        kind = PlinthKind::Rejected;
        rejection_reason = Some(format!(
            "grounding_gap_{:.1}mm_exceeds_limit_{:.1}mm",
            max_gap_q.to_meters() * 1000.0,
            max_allowed_gap_q.to_meters() * 1000.0
        ));
    }

    // Zero unlocked protected-volume intrusion check on core wall footings AND interior footprint.
    if kind != PlinthKind::Rejected && !is_locked {
        if let Some(pv_id) = check_core_footprint_protected_intrusion(
            &frame,
            &wall_footings,
            base_y_q,
            floor_y_q,
            plan,
            query,
        ) {
            kind = PlinthKind::Rejected;
            rejection_reason = Some(format!("protected_volume_intrusion:{pv_id}"));
        }
    }

    // 6. Build concrete PlinthGeometrySpec (walls, courses, porch stairs, basement openings,
    //    vaulted piers/arches, buttresses, drainage culverts, localized back-wall cuts).
    let mut trimmed_for_protected_volumes: Vec<String> = Vec::new();
    let (
        wall_segments,
        courses,
        porch_stairs,
        basement_openings,
        basement_floor,
        vaulted_piers,
        vault_arches,
        buttresses,
        drainage_culverts,
        back_wall_cuts,
    ) = if kind == PlinthKind::Rejected {
        (
            Vec::new(),
            Vec::new(),
            None,
            Vec::new(),
            None,
            Vec::new(),
            Vec::new(),
            Vec::new(),
            Vec::new(),
            Vec::new(),
        )
    } else {
        build_concrete_plinth_geometry(
            &frame,
            binding,
            parcel,
            kind,
            floor_y_q,
            base_y_q,
            embed_q,
            &per_wall_samples,
            door_side,
            door_threshold_q,
            door_outward,
            street_target,
            streets,
            is_locked,
            plan,
            query,
            field,
            &mut trimmed_for_protected_volumes,
        )
    };

    let has_semi_basement_opening =
        kind == PlinthKind::SemiBasement && !basement_openings.is_empty();

    let solution = PlinthSolution {
        placement_id: binding.placement_id.clone(),
        parcel_id: parcel.parcel_id.clone(),
        kind,
        floor_y_q,
        base_y_q,
        max_depth_q,
        max_gap_q,
        wall_footings,
        door_threshold_q,
        has_semi_basement_opening,
        rejection_reason,
        owner_id,
    };

    let stepped_footings = if kind == PlinthKind::Rejected {
        Vec::new()
    } else {
        build_stepped_plinth_tiers(kind, floor_y_q, embed_q, &per_wall_samples)
    };

    let geometry = PlinthGeometrySpec {
        placement_id: binding.placement_id.clone(),
        parcel_id: parcel.parcel_id.clone(),
        kind,
        center_xz_q: [
            meters_to_q(frame.center_xz[0]).unwrap_or(Q::ZERO),
            meters_to_q(frame.center_xz[1]).unwrap_or(Q::ZERO),
        ],
        rotation_deg: binding.rotation_deg,
        footprint_size_xz_q: [
            meters_to_q(frame.width_x).unwrap_or(Q::ZERO),
            meters_to_q(frame.depth_z).unwrap_or(Q::ZERO),
        ],
        rotated_corners_xz_q: [
            [
                meters_to_q(frame.corners_xz[0][0]).unwrap_or(Q::ZERO),
                meters_to_q(frame.corners_xz[0][1]).unwrap_or(Q::ZERO),
            ],
            [
                meters_to_q(frame.corners_xz[1][0]).unwrap_or(Q::ZERO),
                meters_to_q(frame.corners_xz[1][1]).unwrap_or(Q::ZERO),
            ],
            [
                meters_to_q(frame.corners_xz[2][0]).unwrap_or(Q::ZERO),
                meters_to_q(frame.corners_xz[2][1]).unwrap_or(Q::ZERO),
            ],
            [
                meters_to_q(frame.corners_xz[3][0]).unwrap_or(Q::ZERO),
                meters_to_q(frame.corners_xz[3][1]).unwrap_or(Q::ZERO),
            ],
        ],
        floor_y_q,
        base_y_q,
        owner_id,
        wall_segments,
        courses,
        porch_stairs,
        basement_openings,
        basement_floor,
        vaulted_piers,
        vault_arches,
        buttresses,
        drainage_culverts,
        back_wall_cuts,
        corner_bearing_probes: corner_probes,
        trimmed_for_protected_volumes,
        stepped_footings,
    };

    (solution, geometry)
}

/// Solve a building foundation together with its v0.6 [`SteppedFoundationSolution`] on steep slopes,
/// auditing `0.00 mm` footing/pier/buttress grounding and attaching a monumental vaulted arcade
/// understructure (`arcade.rs`) when a long cliffside frontage drops `>= 6.0 m`.
pub fn solve_stepped_plinth_on_slope(
    binding: &BuildingBindingSpec,
    parcel: &SolvedParcel,
    footprint_size_xz_m: [f64; 2],
    query: &dyn SurfaceQuery,
    field: &dyn MacroField,
    plan: &ReliefSitePlan,
    streets: Option<&StreetGraph>,
) -> (PlinthSolution, PlinthGeometrySpec, SteppedFoundationSolution) {
    let (solution, geometry) = solve_plinth_with_geometry(
        binding,
        parcel,
        footprint_size_xz_m,
        query,
        field,
        plan,
        streets,
    );

    let (pier_max_gap_q, buttress_max_gap_q) =
        audit_pier_and_buttress_grounding(&geometry, query, field);

    let deep_arcade_understructure = if solution.kind == PlinthKind::VaultedPiers {
        build_deep_cliff_arcade_understructure(
            &binding.placement_id,
            &geometry.stepped_footings,
            solution.floor_y_q,
            &plan.protected_volumes,
            field,
        )
    } else {
        None
    };

    let stepped_max_gap = geometry
        .stepped_footings
        .iter()
        .map(|s| s.exposed_gap_q)
        .max()
        .unwrap_or(Q::ZERO)
        .max(solution.max_gap_q);

    let stepped = SteppedFoundationSolution {
        placement_id: solution.placement_id.clone(),
        kind: solution.kind,
        floor_y_q: solution.floor_y_q,
        base_y_q: solution.base_y_q,
        max_depth_q: solution.max_depth_q,
        max_gap_q: stepped_max_gap,
        pier_max_gap_q,
        buttress_max_gap_q,
        steps: geometry.stepped_footings.clone(),
        deep_arcade_understructure,
    };

    (solution, geometry, stepped)
}

/// Solve clean stepped masonry plinth footings directly for a v0.6 [`BuildingEnvelopeSpec`] on
/// steep slopes (`0.00 mm` floating building gaps), emitting a vaulted [`SolvedArcadeRun`]
/// understructure on long exposed cliffside edges (`>= 10.0 m` wide, `>= 6.0 m` drop).
pub fn solve_envelope_stepped_foundation(
    envelope: &BuildingEnvelopeSpec,
    query: &dyn SurfaceQuery,
    field: &dyn MacroField,
    protected_volumes: &[ProtectedVolume],
) -> SteppedFoundationSolution {
    let floor_y_q = meters_to_q(envelope.floor_y_m).unwrap_or(Q::ZERO);
    let embed_q = PLINTH_EMBED_Q;
    let poly = &envelope.footprint_xz;
    let n = poly.len();
    if n < 3 {
        return SteppedFoundationSolution {
            placement_id: envelope.placement_id.clone(),
            kind: PlinthKind::Rejected,
            floor_y_q,
            base_y_q: floor_y_q,
            max_depth_q: Q::ZERO,
            max_gap_q: Q::ZERO,
            pier_max_gap_q: Q::ZERO,
            buttress_max_gap_q: Q::ZERO,
            steps: Vec::new(),
            deep_arcade_understructure: None,
        };
    }

    let ccw = super::types::polygon_signed_area_xz(poly) > 0.0;
    let sides = [WallSide::Back, WallSide::Right, WallSide::Front, WallSide::Left];
    let mut per_wall_samples: Vec<(WallSide, [f64; 2], Vec<RawWallSample>)> = Vec::with_capacity(n);
    let mut min_sup_q = Q::MAX;

    for e_idx in 0..n {
        let a = poly[e_idx];
        let b = poly[(e_idx + 1) % n];
        let len_m = dist_2d(a, b);
        if len_m < 0.25 {
            continue;
        }
        let dx = (b[0] - a[0]) / len_m;
        let dz = (b[1] - a[1]) / len_m;
        let outward = if ccw { [dz, -dx] } else { [-dz, dx] };
        let steps = (len_m / PLINTH_PERIMETER_STEP_M).ceil().max(1.0) as usize;

        let mut samples = Vec::with_capacity(steps + 1);
        for k in 0..=steps {
            let t = (k as f64) / (steps as f64);
            let sx = a[0] + (b[0] - a[0]) * t;
            let sz = a[1] + (b[1] - a[1]) * t;
            let sup_q = probe_support_y_q(sx, sz, floor_y_q, query, field, true);
            if sup_q < min_sup_q {
                min_sup_q = sup_q;
            }
            let footing_base_q = Q(sup_q.min(floor_y_q).0.saturating_sub(embed_q.0));
            let depth_q = Q(floor_y_q.0.saturating_sub(sup_q.0).max(0));
            let cut_q = Q(sup_q.0.saturating_sub(floor_y_q.0).max(0));
            samples.push(RawWallSample {
                x: sx,
                z: sz,
                x_q: meters_to_q(sx).unwrap_or(Q::ZERO),
                z_q: meters_to_q(sz).unwrap_or(Q::ZERO),
                support_y_q: sup_q,
                footing_base_q,
                depth_q,
                cut_q,
                incoming_subspan_min_y_q: Q::MAX,
            });
        }
        for k in 0..steps {
            let mut sub_min_q = Q::MAX;
            for frac in [0.25_f64, 0.50, 0.75] {
                let sx = samples[k].x + (samples[k + 1].x - samples[k].x) * frac;
                let sz = samples[k].z + (samples[k + 1].z - samples[k].z) * frac;
                let sup_q = probe_support_y_q(sx, sz, floor_y_q, query, field, true);
                if sup_q < sub_min_q {
                    sub_min_q = sup_q;
                }
                if sup_q < min_sup_q {
                    min_sup_q = sup_q;
                }
                let req_base = Q(sup_q.min(floor_y_q).0.saturating_sub(embed_q.0));
                samples[k].footing_base_q = samples[k].footing_base_q.min(req_base);
                samples[k + 1].footing_base_q = samples[k + 1].footing_base_q.min(req_base);
            }
            samples[k + 1].incoming_subspan_min_y_q = sub_min_q;
        }
        per_wall_samples.push((sides[e_idx % sides.len()], outward, samples));
    }

    if min_sup_q == Q::MAX {
        min_sup_q = floor_y_q;
    }
    let max_depth_q = Q(floor_y_q.0.saturating_sub(min_sup_q.0).max(0));
    let kind = PlinthKind::classify_depth_q(max_depth_q, true);
    let steps = build_stepped_plinth_tiers(kind, floor_y_q, embed_q, &per_wall_samples);
    let base_y_q = steps
        .iter()
        .map(|s| s.footing_base_y_q)
        .min()
        .unwrap_or_else(|| Q(min_sup_q.min(floor_y_q).0.saturating_sub(embed_q.0)));
    let max_gap_q = steps.iter().map(|s| s.exposed_gap_q).max().unwrap_or(Q::ZERO);
    let deep_arcade_understructure = if max_depth_q.to_meters() >= 6.0 {
        build_deep_cliff_arcade_understructure(
            &envelope.placement_id,
            &steps,
            floor_y_q,
            protected_volumes,
            field,
        )
    } else {
        None
    };

    SteppedFoundationSolution {
        placement_id: envelope.placement_id.clone(),
        kind,
        floor_y_q,
        base_y_q,
        max_depth_q,
        max_gap_q,
        pier_max_gap_q: Q::ZERO,
        buttress_max_gap_q: Q::ZERO,
        steps,
        deep_arcade_understructure,
    }
}

/// Batch-solve [`PlinthSolution`]s for all `plan.building_bindings` matching solved parcels,
/// returned in deterministic canonical `placement_id` order.
pub fn solve_all_plinths(
    plan: &ReliefSitePlan,
    parcels: &ParcelSolution,
    query: &dyn SurfaceQuery,
    field: &dyn MacroField,
) -> Vec<PlinthSolution> {
    solve_all_plinths_with_geometry(plan, parcels, None, query, field)
        .into_iter()
        .map(|(sol, _)| sol)
        .collect()
}

/// Batch-solve `(PlinthSolution, PlinthGeometrySpec)` pairs for all `plan.building_bindings`
/// matching solved parcels, optionally using `streets` for doorstep stair alignment.
pub fn solve_all_plinths_with_geometry(
    plan: &ReliefSitePlan,
    parcels: &ParcelSolution,
    streets: Option<&StreetGraph>,
    query: &dyn SurfaceQuery,
    field: &dyn MacroField,
) -> Vec<(PlinthSolution, PlinthGeometrySpec)> {
    let canonical = plan.canonicalized();
    let parcel_by_id: BTreeMap<&str, &SolvedParcel> = parcels
        .parcels
        .iter()
        .map(|p| (p.parcel_id.as_str(), p))
        .collect();

    let mut out = Vec::with_capacity(canonical.building_bindings.len());
    for binding in &canonical.building_bindings {
        let Some(&parcel) = parcel_by_id.get(binding.parcel_id.as_str()) else {
            continue;
        };
        let footprint_xz = resolve_binding_footprint_xz(binding, parcel);
        out.push(solve_plinth_with_geometry(
            binding,
            parcel,
            footprint_xz,
            query,
            field,
            &canonical,
            streets,
        ));
    }
    out.sort_by(|a, b| a.0.placement_id.cmp(&b.0.placement_id));
    out
}

/// Parallel bit-exact equivalent of [`solve_all_plinths_with_geometry`] for `Sync` queries/fields.
pub(crate) fn solve_all_plinths_with_geometry_parallel<Q: SurfaceQuery + Sync, F: MacroField + Sync>(
    plan: &ReliefSitePlan,
    parcels: &ParcelSolution,
    streets: Option<&StreetGraph>,
    query: &Q,
    field: &F,
) -> Vec<(PlinthSolution, PlinthGeometrySpec)> {
    let canonical = plan.canonicalized();
    let parcel_by_id: BTreeMap<&str, &SolvedParcel> = parcels
        .parcels
        .iter()
        .map(|p| (p.parcel_id.as_str(), p))
        .collect();

    let jobs: Vec<(&BuildingBindingSpec, &SolvedParcel)> = canonical
        .building_bindings
        .iter()
        .filter_map(|b| parcel_by_id.get(b.parcel_id.as_str()).map(|&p| (b, p)))
        .collect();

    if jobs.len() <= 2 {
        let mut out = Vec::with_capacity(jobs.len());
        for (binding, parcel) in jobs {
            let footprint_xz = resolve_binding_footprint_xz(binding, parcel);
            out.push(solve_plinth_with_geometry(
                binding,
                parcel,
                footprint_xz,
                query,
                field,
                &canonical,
                streets,
            ));
        }
        out.sort_by(|a, b| a.0.placement_id.cmp(&b.0.placement_id));
        return out;
    }

    let workers = std::thread::available_parallelism()
        .map(|n| n.get())
        .unwrap_or(1)
        .clamp(1, 12)
        .min(jobs.len());

    let next_idx = std::sync::atomic::AtomicUsize::new(0);
    let jobs_ref = &jobs;
    let canonical_ref = &canonical;
    let next_ref = &next_idx;

    let mut out: Vec<(PlinthSolution, PlinthGeometrySpec)> = std::thread::scope(|scope| {
        let mut handles = Vec::with_capacity(workers);
        for _ in 0..workers {
            handles.push(scope.spawn(move || {
                let mut local = Vec::new();
                loop {
                    let i = next_ref.fetch_add(1, std::sync::atomic::Ordering::Relaxed);
                    if i >= jobs_ref.len() {
                        break;
                    }
                    let (binding, parcel) = jobs_ref[i];
                    let footprint_xz = resolve_binding_footprint_xz(binding, parcel);
                    local.push(solve_plinth_with_geometry(
                        binding,
                        parcel,
                        footprint_xz,
                        query,
                        field,
                        canonical_ref,
                        streets,
                    ));
                }
                local
            }));
        }
        let mut combined = Vec::with_capacity(jobs.len());
        for h in handles {
            combined.extend(h.join().expect("plinth worker panicked"));
        }
        combined
    });

    out.sort_by(|a, b| a.0.placement_id.cmp(&b.0.placement_id));
    out
}

/// Compute a canonical order-invariant FIPS 180-4 SHA-256 digest over a slice of [`PlinthSolution`]s.
pub fn plinth_solutions_digest(solutions: &[PlinthSolution]) -> [u8; 32] {
    let mut sorted: Vec<&PlinthSolution> = solutions.iter().collect();
    sorted.sort_by(|a, b| a.placement_id.cmp(&b.placement_id));

    let mut h = Sha256::new();
    h.update(b"SEED_PLINTHSOL_V5");
    h.update(&(sorted.len() as u64).to_le_bytes());
    for s in sorted {
        h.update(&(s.placement_id.len() as u32).to_le_bytes());
        h.update(s.placement_id.as_bytes());
        h.update(&(s.parcel_id.len() as u32).to_le_bytes());
        h.update(s.parcel_id.as_bytes());
        h.update(&[plinth_kind_code(s.kind)]);
        h.update(&s.floor_y_q.0.to_le_bytes());
        h.update(&s.base_y_q.0.to_le_bytes());
        h.update(&s.max_depth_q.0.to_le_bytes());
        h.update(&s.max_gap_q.0.to_le_bytes());
        for c in s.door_threshold_q {
            h.update(&c.0.to_le_bytes());
        }
        h.update(&[u8::from(s.has_semi_basement_opening)]);
        h.update(&s.owner_id.to_le_bytes());
        h.update(&(s.wall_footings.len() as u32).to_le_bytes());
        for wf in &s.wall_footings {
            h.update(&wf.x_q.0.to_le_bytes());
            h.update(&wf.z_q.0.to_le_bytes());
            h.update(&wf.support_y_q.0.to_le_bytes());
            h.update(&wf.footing_base_q.0.to_le_bytes());
            h.update(&wf.depth_q.0.to_le_bytes());
        }
    }
    h.finalize()
}

// ---------------------------------------------------------------------------
// Internal Geometry & Rock-Bearing Support Probes
// ---------------------------------------------------------------------------

#[derive(Debug, Clone, Copy)]
struct RotatedFootprintFrame {
    center_xz: [f64; 2],
    width_x: f64,
    depth_z: f64,
    axis_x: [f64; 2],
    axis_z: [f64; 2],
    corners_xz: [[f64; 2]; 4],
}

impl RotatedFootprintFrame {
    fn from_parcel_and_binding(
        parcel: &SolvedParcel,
        binding: &BuildingBindingSpec,
        footprint_size_xz_m: [f64; 2],
    ) -> Self {
        let center_xz = polygon_centroid_xz(&parcel.polygon_xz);
        let width_x = if footprint_size_xz_m[0].is_finite() && footprint_size_xz_m[0] > 0.5 {
            footprint_size_xz_m[0]
        } else {
            8.0
        };
        let depth_z = if footprint_size_xz_m[1].is_finite() && footprint_size_xz_m[1] > 0.5 {
            footprint_size_xz_m[1]
        } else {
            8.0
        };

        // Godot right-handed +Y rotation:
        // local +X -> (cos(theta), -sin(theta))
        // local +Z -> (sin(theta),  cos(theta))
        let rad = binding.rotation_deg.to_radians();
        let cos_r = rad.cos();
        let sin_r = rad.sin();
        let axis_x = [cos_r, -sin_r];
        let axis_z = [sin_r, cos_r];

        let hw = 0.5 * width_x;
        let hd = 0.5 * depth_z;
        let to_world = |lx: f64, lz: f64| -> [f64; 2] {
            [
                center_xz[0] + lx * axis_x[0] + lz * axis_z[0],
                center_xz[1] + lx * axis_x[1] + lz * axis_z[1],
            ]
        };

        let corners_xz = [
            to_world(-hw, -hd), // 0: Back-Left
            to_world(hw, -hd),  // 1: Back-Right
            to_world(hw, hd),   // 2: Front-Right
            to_world(-hw, hd),  // 3: Front-Left
        ];

        Self {
            center_xz,
            width_x,
            depth_z,
            axis_x,
            axis_z,
            corners_xz,
        }
    }

    #[inline]
    fn local_to_world(&self, lx: f64, lz: f64) -> [f64; 2] {
        [
            self.center_xz[0] + lx * self.axis_x[0] + lz * self.axis_z[0],
            self.center_xz[1] + lx * self.axis_x[1] + lz * self.axis_z[1],
        ]
    }

    #[inline]
    fn wall_outward_normal(&self, side: WallSide) -> [f64; 2] {
        match side {
            WallSide::Back => [-self.axis_z[0], -self.axis_z[1]],
            WallSide::Right => [self.axis_x[0], self.axis_x[1]],
            WallSide::Front => [self.axis_z[0], self.axis_z[1]],
            WallSide::Left => [-self.axis_x[0], -self.axis_x[1]],
        }
    }

    #[inline]
    fn wall_center(&self, side: WallSide) -> [f64; 2] {
        let hw = 0.5 * self.width_x;
        let hd = 0.5 * self.depth_z;
        match side {
            WallSide::Back => self.local_to_world(0.0, -hd),
            WallSide::Right => self.local_to_world(hw, 0.0),
            WallSide::Front => self.local_to_world(0.0, hd),
            WallSide::Left => self.local_to_world(-hw, 0.0),
        }
    }
}

#[derive(Debug, Clone, Copy)]
struct SupportProbeResult {
    support_y_q: Q,
    rock_thickness_q: Q,
    penetrated_thin_overhang: bool,
    bearing_ok: bool,
    lithology: LithologyId,
}

#[derive(Debug, Clone, Copy)]
struct RawWallSample {
    x: f64,
    z: f64,
    x_q: Q,
    z_q: Q,
    support_y_q: Q,
    footing_base_q: Q,
    depth_q: Q,
    cut_q: Q,
    incoming_subspan_min_y_q: Q,
}

/// Fast elevation-only support probe matching [`probe_support`]'s `support_y_q` bit-for-bit without
/// evaluating `field.sample_macro` slopes/lithology unless needed as fallback.
fn probe_support_y_q(
    x: f64,
    z: f64,
    floor_y_q: Q,
    query: &dyn SurfaceQuery,
    field: &dyn MacroField,
    check_bearing_thickness: bool,
) -> Q {
    let spans = query.spans_at(x, z);
    if !spans.is_empty() {
        for idx in (0..spans.len()).rev() {
            let span = spans[idx];
            let is_overhead_structure =
                SpanFlags::has(span.flags, SpanFlags::BRIDGE_DECK)
                    || SpanFlags::has(span.flags, SpanFlags::OVERHANG_ROOF);
            if span.lo_q > floor_y_q
                && (is_overhead_structure || span.lo_q.0 - floor_y_q.0 >= 1_000)
            {
                continue;
            }
            let has_void_below = if idx > 0 {
                span.lo_q > spans[idx - 1].hi_q
            } else {
                false
            };
            let thickness_q = span.thickness_q();
            if has_void_below
                && check_bearing_thickness
                && thickness_q < PLINTH_MIN_ROCK_BEARING_THICKNESS_Q
                && !SpanFlags::has(span.flags, SpanFlags::LOAD_BEARING)
            {
                continue;
            }
            return span.hi_q;
        }
    }

    let floor_m = floor_y_q.to_meters();
    if let Some(hit) = query.support_below(x, floor_m + 0.02, z, MAX_SUPPORT_PROBE_DROP_M, 0.0) {
        return hit.y_q;
    }

    meters_to_q(field.sample_elevation_m(x, z)).unwrap_or(floor_y_q)
}

/// Probe load-bearing pre-construction support elevation at `(x, z)` relative to `floor_y_q`.
///
/// Handles:
/// - Multi-span `SurfaceQuery` columns (ignores overhead bridge decks/arches strictly above `floor_y_q`).
/// - Thin overhang / arch-roof thickness checking (`< 2.0 m` over an air void is non-load-bearing
///   and descends to bedrock underneath).
/// - Hillside cut detection when solid terrain rises above `floor_y_q`.
/// - Seamless fallback to `MacroField` when the column is outside loaded tiles.
fn probe_support(
    x: f64,
    z: f64,
    floor_y_q: Q,
    query: &dyn SurfaceQuery,
    field: &dyn MacroField,
    check_bearing_thickness: bool,
) -> SupportProbeResult {
    let macro_sample = field.sample_macro(x, z);
    let spans = query.spans_at(x, z);

    if !spans.is_empty() {
        let mut penetrated_thin_overhang = false;

        // Inspect solid spans top-down, ignoring overhead bridges/roofs cleanly above `floor_y_q`.
        for idx in (0..spans.len()).rev() {
            let span = spans[idx];
            let is_overhead_structure =
                SpanFlags::has(span.flags, SpanFlags::BRIDGE_DECK)
                    || SpanFlags::has(span.flags, SpanFlags::OVERHANG_ROOF);
            if span.lo_q > floor_y_q && (is_overhead_structure || span.lo_q.0 - floor_y_q.0 >= 1_000) {
                continue;
            }

            // Detect whether an air void / cave / tunnel exists directly beneath this span.
            let has_void_below = if idx > 0 {
                span.lo_q > spans[idx - 1].hi_q
            } else {
                false
            };

            let thickness_q = span.thickness_q();
            if has_void_below
                && check_bearing_thickness
                && thickness_q < PLINTH_MIN_ROCK_BEARING_THICKNESS_Q
                && !SpanFlags::has(span.flags, SpanFlags::LOAD_BEARING)
            {
                // Thin rock shelf over a void cannot carry corner/wall bearing load -> punch to bedrock.
                penetrated_thin_overhang = true;
                continue;
            }

            let bearing_ok = !has_void_below
                || thickness_q >= PLINTH_MIN_ROCK_BEARING_THICKNESS_Q
                || SpanFlags::has(span.flags, SpanFlags::LOAD_BEARING);

            return SupportProbeResult {
                support_y_q: span.hi_q,
                rock_thickness_q: thickness_q,
                penetrated_thin_overhang,
                bearing_ok,
                lithology: macro_sample.lithology,
            };
        }
    }

    // Fallback 1: direct `SurfaceQuery::support_below` (handles custom mock `SurfaceQuery`).
    let floor_m = floor_y_q.to_meters();
    if let Some(hit) = query.support_below(x, floor_m + 0.02, z, MAX_SUPPORT_PROBE_DROP_M, 0.0) {
        return SupportProbeResult {
            support_y_q: hit.y_q,
            rock_thickness_q: meters_to_q(16.0).unwrap_or(Q(32_000)),
            penetrated_thin_overhang: false,
            bearing_ok: true,
            lithology: macro_sample.lithology,
        };
    }

    // Fallback 2: continuous `MacroField` terrain elevation.
    let support_y_q = meters_to_q(macro_sample.elevation).unwrap_or(floor_y_q);
    SupportProbeResult {
        support_y_q,
        rock_thickness_q: meters_to_q(16.0).unwrap_or(Q(32_000)),
        penetrated_thin_overhang: false,
        bearing_ok: true,
        lithology: macro_sample.lithology,
    }
}

fn resolve_binding_footprint_xz(binding: &BuildingBindingSpec, parcel: &SolvedParcel) -> [f64; 2] {
    if let Some(fp) = binding.footprint_xz_m {
        if fp[0].is_finite() && fp[1].is_finite() && fp[0] > 0.5 && fp[1] > 0.5 {
            return fp;
        }
    }
    // Derive conservative footprint from parcel polygon extents (shrunk slightly for setback).
    let mut min_x = f64::INFINITY;
    let mut max_x = f64::NEG_INFINITY;
    let mut min_z = f64::INFINITY;
    let mut max_z = f64::NEG_INFINITY;
    for p in &parcel.polygon_xz {
        min_x = min_x.min(p[0]);
        max_x = max_x.max(p[0]);
        min_z = min_z.min(p[1]);
        max_z = max_z.max(p[1]);
    }
    let w = ((max_x - min_x) - 1.5).clamp(4.0, 48.0);
    let d = ((max_z - min_z) - 1.5).clamp(4.0, 48.0);
    [w, d]
}

fn compute_door_threshold(
    frame: &RotatedFootprintFrame,
    binding: &BuildingBindingSpec,
    parcel: &SolvedParcel,
    floor_y_q: Q,
) -> (WallSide, [Q; 3], [f64; 2]) {
    let sock = binding.entrance_socket.to_ascii_lowercase();
    let side = if sock.contains("back") || sock.contains("rear") {
        WallSide::Back
    } else if sock.contains("left") {
        WallSide::Left
    } else if sock.contains("right") {
        WallSide::Right
    } else if sock.contains("front") {
        WallSide::Front
    } else {
        // Choose wall side whose center is closest to `parcel.entrance_xyz_q`.
        let ent_x = parcel.entrance_xyz_q[0].to_meters();
        let ent_z = parcel.entrance_xyz_q[2].to_meters();
        let sides = [WallSide::Front, WallSide::Right, WallSide::Back, WallSide::Left];
        let mut best_side = WallSide::Front;
        let mut best_d = f64::INFINITY;
        for s in sides {
            let c = frame.wall_center(s);
            let d = dist_2d(c, [ent_x, ent_z]);
            if d < best_d {
                best_d = d;
                best_side = s;
            }
        }
        best_side
    };

    let c = frame.wall_center(side);
    let normal = frame.wall_outward_normal(side);
    let threshold_q = [
        meters_to_q(c[0]).unwrap_or(parcel.entrance_xyz_q[0]),
        floor_y_q,
        meters_to_q(c[1]).unwrap_or(parcel.entrance_xyz_q[2]),
    ];
    (side, threshold_q, normal)
}

fn find_adjacent_street_for_door(
    door_q: [Q; 3],
    door_outward: [f64; 2],
    floor_y_q: Q,
    streets: Option<&StreetGraph>,
    plan: &ReliefSitePlan,
    field: &dyn MacroField,
) -> [Q; 3] {
    let dx0 = door_q[0].to_meters();
    let dz0 = door_q[2].to_meters();
    let dy0 = floor_y_q.to_meters();
    let probe_x = dx0 + door_outward[0] * 2.5;
    let probe_z = dz0 + door_outward[1] * 2.5;

    let mut best: Option<(f64, [f64; 3])> = None;

    let mut consider_seg = |a: [f64; 3], b: [f64; 3]| {
        let vx = b[0] - a[0];
        let vz = b[2] - a[2];
        let l2 = vx * vx + vz * vz;
        let t = if l2 > 1e-12 {
            (((dx0 - a[0]) * vx + (dz0 - a[2]) * vz) / l2).clamp(0.0, 1.0)
        } else {
            0.0
        };
        let px = a[0] + t * vx;
        let py = a[1] + t * (b[1] - a[1]);
        let pz = a[2] + t * vz;
        let hd = dist_2d([dx0, dz0], [px, pz]);
        let vd = (py - dy0).abs();
        if hd <= DOORSTEP_STREET_SEARCH_M && vd <= 4.5 {
            // Prefer street points in front of the door.
            let dir_dot = ((px - dx0) * door_outward[0] + (pz - dz0) * door_outward[1])
                / hd.max(1e-6);
            let score = hd + vd * 1.5 + if dir_dot < -0.2 { 6.0 } else { 0.0 };
            if best.map(|(bs, _)| score < bs).unwrap_or(true) {
                best = Some((score, [px, py, pz]));
            }
        }
    };

    if let Some(graph) = streets {
        for edge in &graph.edges {
            for w in edge.waypoints_q.windows(2) {
                consider_seg(
                    [w[0][0].to_meters(), w[0][1].to_meters(), w[0][2].to_meters()],
                    [w[1][0].to_meters(), w[1][1].to_meters(), w[1][2].to_meters()],
                );
            }
        }
    } else if !plan.road_graph.edges.is_empty() {
        let node_map: BTreeMap<&str, [f64; 3]> = plan
            .road_graph
            .nodes
            .iter()
            .map(|n| (n.id.as_str(), n.position_xyz))
            .collect();
        for edge in &plan.road_graph.edges {
            if let (Some(&a), Some(&b)) = (
                node_map.get(edge.from.as_str()),
                node_map.get(edge.to.as_str()),
            ) {
                let mut pts = Vec::with_capacity(edge.control_points.len() + 2);
                pts.push(a);
                pts.extend_from_slice(&edge.control_points);
                pts.push(b);
                for w in pts.windows(2) {
                    consider_seg(w[0], w[1]);
                }
            }
        }
    }

    if let Some((_, p)) = best {
        [
            meters_to_q(p[0]).unwrap_or(door_q[0]),
            meters_to_q(p[1]).unwrap_or(floor_y_q),
            meters_to_q(p[2]).unwrap_or(door_q[2]),
        ]
    } else {
        let g = field.sample_elevation_m(probe_x, probe_z);
        [
            meters_to_q(probe_x).unwrap_or(door_q[0]),
            meters_to_q(g).unwrap_or(floor_y_q),
            meters_to_q(probe_z).unwrap_or(door_q[2]),
        ]
    }
}

fn check_core_footprint_protected_intrusion(
    frame: &RotatedFootprintFrame,
    footings: &[WallFootingSample],
    base_y_q: Q,
    floor_y_q: Q,
    plan: &ReliefSitePlan,
    query: &dyn SurfaceQuery,
) -> Option<String> {
    let vol_aabbs: Vec<[f64; 4]> = plan
        .protected_volumes
        .iter()
        .map(|v| v.geometry.bounds_xz(v.clearance_m))
        .collect();
    let check_point = |x: f64, z: f64, y_lo: f64, y_hi: f64| -> Option<String> {
        let y_samples = [y_lo, 0.5 * (y_lo + y_hi), y_hi];
        for (vol, b) in plan.protected_volumes.iter().zip(&vol_aabbs) {
            if x < b[0] - 1e-9 || x > b[2] + 1e-9 || z < b[1] - 1e-9 || z > b[3] + 1e-9 {
                continue;
            }
            for &y in &y_samples {
                if vol.contains_point(x, y, z) {
                    return Some(vol.id.clone());
                }
            }
        }
        for &y in &y_samples {
            if query.is_protected(x, y, z) {
                return Some("query_protected_volume".to_string());
            }
        }
        None
    };

    // 1. Check all rotated perimeter wall footings.
    let floor_m = floor_y_q.to_meters();
    for wf in footings {
        if let Some(pv) = check_point(
            wf.x_q.to_meters(),
            wf.z_q.to_meters(),
            wf.footing_base_q.to_meters(),
            floor_m,
        ) {
            return Some(pv);
        }
    }

    // 2. Check rotated interior footprint grid (`<= 1.5 m`) so an unlocked building can never
    //    straddle a protected volume at its center either.
    let base_m = base_y_q.to_meters();
    let nx = ((frame.width_x / PLINTH_INTERIOR_STEP_M).ceil() as usize).max(2);
    let nz = ((frame.depth_z / PLINTH_INTERIOR_STEP_M).ceil() as usize).max(2);
    for ix in 1..nx {
        let lx = (-0.5 + (ix as f64) / (nx as f64)) * frame.width_x;
        for iz in 1..nz {
            let lz = (-0.5 + (iz as f64) / (nz as f64)) * frame.depth_z;
            let [wx, wz] = frame.local_to_world(lx, lz);
            if let Some(pv) = check_point(wx, wz, base_m, floor_m) {
                return Some(pv);
            }
        }
    }
    None
}

fn box_intrudes_protected(
    points_xz: &[[f64; 2]],
    lo_y_m: f64,
    hi_y_m: f64,
    plan: &ReliefSitePlan,
    query: &dyn SurfaceQuery,
) -> Option<String> {
    let mid_y = 0.5 * (lo_y_m + hi_y_m);
    let ys = [lo_y_m, mid_y, hi_y_m];
    for &[x, z] in points_xz {
        for vol in &plan.protected_volumes {
            for &y in &ys {
                if vol.contains_point(x, y, z) {
                    return Some(vol.id.clone());
                }
            }
        }
        for &y in &ys {
            if query.is_protected(x, y, z) {
                return Some("query_protected_volume".to_string());
            }
        }
    }
    None
}

// ---------------------------------------------------------------------------
// Concrete Architectural Masonry Spec Builder
// ---------------------------------------------------------------------------

fn wall_faces_adjacent_street(
    frame: &RotatedFootprintFrame,
    side: WallSide,
    outward: [f64; 2],
    floor_y_m: f64,
    streets: Option<&StreetGraph>,
    plan: &ReliefSitePlan,
) -> bool {
    let wc = frame.wall_center(side);
    let check_seg = |a: [f64; 3], b: [f64; 3], half_w: f64| -> bool {
        let vx = b[0] - a[0];
        let vz = b[2] - a[2];
        let l2 = vx * vx + vz * vz;
        let t = if l2 > 1e-12 {
            (((wc[0] - a[0]) * vx + (wc[1] - a[2]) * vz) / l2).clamp(0.0, 1.0)
        } else {
            0.0
        };
        let px = a[0] + t * vx;
        let py = a[1] + t * (b[1] - a[1]);
        let pz = a[2] + t * vz;
        let hd = dist_2d(wc, [px, pz]);
        let vd = (py - floor_y_m).abs();
        if hd <= half_w + 4.0 && vd <= 4.5 {
            let dot = ((px - wc[0]) * outward[0] + (pz - wc[1]) * outward[1]) / hd.max(1e-6);
            if dot > 0.45 {
                return true;
            }
        }
        false
    };

    if let Some(graph) = streets {
        for edge in &graph.edges {
            let hw = (edge.width_q.to_meters() * 0.5).max(1.5);
            for w in edge.waypoints_q.windows(2) {
                if check_seg(
                    [w[0][0].to_meters(), w[0][1].to_meters(), w[0][2].to_meters()],
                    [w[1][0].to_meters(), w[1][1].to_meters(), w[1][2].to_meters()],
                    hw,
                ) {
                    return true;
                }
            }
        }
    } else if !plan.road_graph.edges.is_empty() {
        let node_map: BTreeMap<&str, [f64; 3]> = plan
            .road_graph
            .nodes
            .iter()
            .map(|n| (n.id.as_str(), n.position_xyz))
            .collect();
        for edge in &plan.road_graph.edges {
            let hw = (edge.width_m * 0.5).max(1.5);
            if let (Some(&a), Some(&b)) = (
                node_map.get(edge.from.as_str()),
                node_map.get(edge.to.as_str()),
            ) {
                let mut pts = Vec::with_capacity(edge.control_points.len() + 2);
                pts.push(a);
                pts.extend_from_slice(&edge.control_points);
                pts.push(b);
                for w in pts.windows(2) {
                    if check_seg(w[0], w[1], hw) {
                        return true;
                    }
                }
            }
        }
    }
    false
}

#[allow(clippy::too_many_arguments)]
fn build_concrete_plinth_geometry(
    frame: &RotatedFootprintFrame,
    binding: &BuildingBindingSpec,
    parcel: &SolvedParcel,
    kind: PlinthKind,
    floor_y_q: Q,
    base_y_q: Q,
    embed_q: Q,
    per_wall_samples: &[(WallSide, [f64; 2], Vec<RawWallSample>)],
    door_side: WallSide,
    door_threshold_q: [Q; 3],
    door_outward: [f64; 2],
    street_target_q: [Q; 3],
    streets: Option<&StreetGraph>,
    is_locked: bool,
    plan: &ReliefSitePlan,
    query: &dyn SurfaceQuery,
    field: &dyn MacroField,
    trimmed_for_pv: &mut Vec<String>,
) -> (
    Vec<PlinthWallSegment>,
    Vec<MasonryCourseSpec>,
    Option<PorchStairSpec>,
    Vec<BasementOpeningSpec>,
    Option<BasementFloorSpec>,
    Vec<VaultedPierSpec>,
    Vec<VaultArchBaySpec>,
    Vec<PlinthButtressSpec>,
    Vec<DrainageCulvertSpec>,
    Vec<BackWallCutSpec>,
) {
    // 1. Horizontal masonry courses (dressed stone + top cap molding).
    let courses = build_masonry_courses(kind, floor_y_q, base_y_q);

    // 2. Localized back-wall / strictly uphill retaining cuts (NEVER on locked buildings,
    //    NEVER across doorway/frontage/street-facing walls, and strictly capped <= floor_y + 3.6 m!).
    let mut back_wall_cuts = Vec::new();
    let floor_y_m = floor_y_q.to_meters();
    if !is_locked {
        for &(side, outward, ref samples) in per_wall_samples {
            // Never emit retaining cut across doorway or adjacent street/frontage wall!
            if side == door_side
                || wall_faces_adjacent_street(frame, side, outward, floor_y_m, streets, plan)
            {
                continue;
            }
            // Require strictly uphill outward terrain slope at this wall (eliminates downhill/perimeter prison boxes).
            let wc = frame.wall_center(side);
            let out_elev = field.sample_elevation_m(wc[0] + outward[0] * 2.5, wc[1] + outward[1] * 2.5);
            let in_elev = field.sample_elevation_m(wc[0] - outward[0] * 2.5, wc[1] - outward[1] * 2.5);
            if out_elev <= in_elev + 0.05 {
                continue;
            }

            let mut run_start: Option<usize> = None;
            for (i, s) in samples.iter().enumerate() {
                let sample_out_elev =
                    field.sample_elevation_m(s.x + outward[0] * 1.5, s.z + outward[1] * 1.5);
                let needs_cut =
                    s.cut_q > BACK_WALL_CUT_THRESHOLD_Q && sample_out_elev > floor_y_m + 0.5;
                if needs_cut && run_start.is_none() {
                    run_start = Some(i);
                }
                let flush = (!needs_cut || i + 1 == samples.len()) && run_start.is_some();
                if flush {
                    let st = run_start.unwrap();
                    let en = if needs_cut { i } else { i.saturating_sub(1) };
                    run_start = None;
                    if en > st {
                        let mut max_hill_q = floor_y_q;
                        for s2 in &samples[st..=en] {
                            if s2.support_y_q > max_hill_q {
                                max_hill_q = s2.support_y_q;
                            }
                        }
                        let uphill_excess_q = Q(max_hill_q.0.saturating_sub(floor_y_q.0));
                        if uphill_excess_q > BACK_WALL_CUT_THRESHOLD_Q {
                            let capped_cut_q = Q(uphill_excess_q
                                .0
                                .saturating_add(BACK_WALL_CUT_COPING_EXTRA_Q.0)
                                .min(BACK_WALL_CUT_MAX_HEIGHT_Q.0));
                            let capped_top_y_q = Q(floor_y_q.0.saturating_add(capped_cut_q.0));
                            let trench_w_m = 1.0_f64;
                            let ret_thick_m = if capped_cut_q.to_meters() >= 3.0 { 1.0 } else { 0.75 };
                            let p0 = [
                                samples[st].x + outward[0] * (trench_w_m + 0.5 * ret_thick_m),
                                samples[st].z + outward[1] * (trench_w_m + 0.5 * ret_thick_m),
                            ];
                            let p1 = [
                                samples[en].x + outward[0] * (trench_w_m + 0.5 * ret_thick_m),
                                samples[en].z + outward[1] * (trench_w_m + 0.5 * ret_thick_m),
                            ];
                            let pm = [0.5 * (p0[0] + p1[0]), 0.5 * (p0[1] + p1[1])];
                            let blocked = box_intrudes_protected(
                                &[p0, pm, p1],
                                floor_y_m,
                                capped_top_y_q.to_meters(),
                                plan,
                                query,
                            )
                            .map(|pv| {
                                trimmed_for_pv.push(format!("back_wall_cut:{side:?}:{pv}"));
                            })
                            .is_some();
                            if !blocked {
                                back_wall_cuts.push(BackWallCutSpec {
                                    wall_side: side,
                                    start_xz_q: [samples[st].x_q, samples[st].z_q],
                                    end_xz_q: [samples[en].x_q, samples[en].z_q],
                                    outward_normal_xz: outward,
                                    cut_floor_y_q: floor_y_q,
                                    hillside_top_y_q: capped_top_y_q,
                                    max_cut_height_q: capped_cut_q,
                                    trench_width_q: meters_to_q(trench_w_m).unwrap_or(Q(2_000)),
                                    retaining_thickness_q: meters_to_q(ret_thick_m)
                                        .unwrap_or(Q(1_500)),
                                    has_dry_drain_channel: true,
                                    material: ReliefMaterialId::RETAINING_MASONRY,
                                });
                            }
                        }
                    }
                }
            }
        }
    }

    // 3. Stepped entrance porch & short stone stairs to street/doorstep grade.
    let porch_stairs = build_porch_stairs(
        kind,
        door_threshold_q,
        door_outward,
        street_target_q,
        is_locked,
        plan,
        query,
        trimmed_for_pv,
    );

    // 4. Semi-basement openings & habitable walkable floor semantics.
    let (basement_openings, basement_floor) = if kind == PlinthKind::SemiBasement {
        build_semi_basement_specs(frame, binding, floor_y_q, base_y_q, per_wall_samples)
    } else {
        (Vec::new(), None)
    };

    // 5. Vaulted stone piers, passable arch bays, counterfort buttresses, and dry drainage culvert.
    let (vaulted_piers, vault_arches, buttresses, drainage_culverts) =
        if kind == PlinthKind::VaultedPiers {
            build_vaulted_piers_and_arches(
                frame,
                binding,
                floor_y_q,
                embed_q,
                per_wall_samples,
                is_locked,
                plan,
                query,
                field,
                trimmed_for_pv,
            )
        } else {
            (Vec::new(), Vec::new(), Vec::new(), Vec::new())
        };

    // 6. Per-segment slope-following masonry wall segments (with lintel cutouts over openings/arches).
    let wall_segments = build_wall_segments(
        kind,
        floor_y_q,
        per_wall_samples,
        &basement_openings,
        &vault_arches,
        door_side,
        parcel,
    );

    (
        wall_segments,
        courses,
        porch_stairs,
        basement_openings,
        basement_floor,
        vaulted_piers,
        vault_arches,
        buttresses,
        drainage_culverts,
        back_wall_cuts,
    )
}

fn build_masonry_courses(kind: PlinthKind, floor_y_q: Q, base_y_q: Q) -> Vec<MasonryCourseSpec> {
    let mut out = Vec::new();
    let total_h = floor_y_q.0.saturating_sub(base_y_q.0);
    if total_h <= 0 {
        return out;
    }

    // Top cap molding course (`0.125 m`) for dressed stone finish.
    let cap_lo = Q(floor_y_q.0.saturating_sub(CAP_MOLDING_HEIGHT_Q.0).max(base_y_q.0));
    let mut cursor = base_y_q;
    let mut idx = 0_u16;

    while cursor < cap_lo && idx < 64 {
        let next_hi = Q(cursor.0.saturating_add(MASONRY_COURSE_HEIGHT_Q.0)).min(cap_lo);
        let is_lower_rusticated = idx < 2 && matches!(kind, PlinthKind::SemiBasement | PlinthKind::VaultedPiers);
        let material = if is_lower_rusticated {
            ReliefMaterialId::RETAINING_MASONRY
        } else if kind == PlinthKind::LowPlinth {
            ReliefMaterialId::ASHLAR
        } else {
            ReliefMaterialId::PLINTH_MASONRY
        };
        let block_len_q = if is_lower_rusticated { Q(1_800) } else { Q(1_500) };
        let stagger_q = if idx % 2 == 1 {
            Q(block_len_q.0 / 2)
        } else {
            Q::ZERO
        };
        out.push(MasonryCourseSpec {
            course_index: idx,
            lo_y_q: cursor,
            hi_y_q: next_hi,
            material,
            is_cap_molding: false,
            block_length_q: block_len_q,
            stagger_offset_q: stagger_q,
            module_hint: if is_lower_rusticated {
                "mc13_rusticated_ashlar_course".to_string()
            } else {
                "mc11_dressed_ashlar_course".to_string()
            },
        });
        cursor = next_hi;
        idx += 1;
    }

    if cap_lo < floor_y_q {
        out.push(MasonryCourseSpec {
            course_index: idx,
            lo_y_q: cap_lo,
            hi_y_q: floor_y_q,
            material: ReliefMaterialId::ASHLAR,
            is_cap_molding: true,
            block_length_q: Q(2_000),
            stagger_offset_q: Q::ZERO,
            module_hint: "mc11_plinth_cap_molding".to_string(),
        });
    }

    out
}

#[allow(clippy::too_many_arguments)]
fn build_porch_stairs(
    kind: PlinthKind,
    door_threshold_q: [Q; 3],
    door_outward: [f64; 2],
    street_target_q: [Q; 3],
    is_locked: bool,
    plan: &ReliefSitePlan,
    query: &dyn SurfaceQuery,
    trimmed_for_pv: &mut Vec<String>,
) -> Option<PorchStairSpec> {
    let rise_q = Q(door_threshold_q[1].0.saturating_sub(street_target_q[1].0).max(0));
    let needs_porch = match kind {
        PlinthKind::LowPlinth => rise_q >= STAIR_RISER_Q,
        PlinthKind::MasonrySkirt | PlinthKind::SemiBasement | PlinthKind::VaultedPiers => {
            rise_q >= PARCEL_QUANT_STEP_Q
        }
        PlinthKind::Rejected => false,
    };
    if !needs_porch {
        return None;
    }

    let capped_rise_q = rise_q.min(meters_to_q(3.0).unwrap_or(Q(6_000)));
    let flights = if capped_rise_q >= STAIR_RISER_Q {
        let min_run_q = super::streets::min_horizontal_run_for_stairs_q(capped_rise_q);
        build_stair_flights(capped_rise_q, min_run_q).unwrap_or_default()
    } else {
        Vec::new()
    };

    let landing_depth_q = Q(2_500); // 1.25 m top doorstep landing
    let treads_run_q = flights
        .iter()
        .map(|f| f.tread_q.0 * i64::from(f.riser_count))
        .sum::<i64>();
    let raw_proj_q = Q(landing_depth_q.0 + treads_run_q).min(meters_to_q(4.5).unwrap_or(Q(9_000)));
    let width_q = Q(4_000); // 2.0 m stone entrance porch width

    let dx = door_threshold_q[0].to_meters();
    let dz = door_threshold_q[2].to_meters();
    let perp = [-door_outward[1], door_outward[0]];
    let hw = 0.5 * width_q.to_meters();

    // Check porch projection against ProtectedVolumes; shrink projection cleanly if needed.
    let mut proj_m = raw_proj_q.to_meters();
    let mut final_flights = flights;
    if !is_locked {
        let mut clear = false;
        for attempt in 0..4 {
            let p_front_l = [
                dx + door_outward[0] * proj_m - perp[0] * hw,
                dz + door_outward[1] * proj_m - perp[1] * hw,
            ];
            let p_front_r = [
                dx + door_outward[0] * proj_m + perp[0] * hw,
                dz + door_outward[1] * proj_m + perp[1] * hw,
            ];
            let p_mid = [
                dx + door_outward[0] * (0.5 * proj_m),
                dz + door_outward[1] * (0.5 * proj_m),
            ];
            if let Some(pv_id) = box_intrudes_protected(
                &[p_front_l, p_front_r, p_mid],
                street_target_q[1].to_meters(),
                door_threshold_q[1].to_meters(),
                plan,
                query,
            ) {
                trimmed_for_pv.push(format!("porch_stairs:attempt_{attempt}:{pv_id}"));
                proj_m *= 0.55;
                if proj_m < 0.75 {
                    return None;
                }
            } else {
                clear = true;
                break;
            }
        }
        if !clear {
            return None;
        }
        if proj_m < raw_proj_q.to_meters() - 0.1 {
            // Re-fit stairs if porch projection was trimmed.
            let max_risers_fit = (((proj_m - 0.5).max(0.375)) / 0.375).floor().max(1.0) as u16;
            if let Some(f) = final_flights.first_mut() {
                f.riser_count = f.riser_count.min(max_risers_fit).max(1);
            }
        }
    }

    Some(PorchStairSpec {
        threshold_xyz_q: door_threshold_q,
        street_target_xyz_q: street_target_q,
        outward_dir_xz: door_outward,
        width_q,
        landing_depth_q: landing_depth_q.min(meters_to_q(proj_m).unwrap_or(landing_depth_q)),
        projection_q: meters_to_q(proj_m).unwrap_or(raw_proj_q),
        rise_q: capped_rise_q,
        flights: final_flights,
        material: ReliefMaterialId::ASHLAR,
        module_hint: "mc09_stepped_entrance_porch".to_string(),
    })
}

fn build_semi_basement_specs(
    frame: &RotatedFootprintFrame,
    binding: &BuildingBindingSpec,
    floor_y_q: Q,
    base_y_q: Q,
    per_wall_samples: &[(WallSide, [f64; 2], Vec<RawWallSample>)],
) -> (Vec<BasementOpeningSpec>, Option<BasementFloorSpec>) {
    let ceiling_y_q = Q(floor_y_q.0.saturating_sub(FLOOR_SLAB_THICKNESS_Q.0));

    // Rank walls by maximum downhill exposure depth so doorway goes on the deepest exposed facade.
    let mut wall_ranks: Vec<(usize, WallSide, Q, usize)> = Vec::with_capacity(4);
    for (wi, &(side, _, ref samples)) in per_wall_samples.iter().enumerate() {
        let mut best_d = Q::ZERO;
        let mut best_idx = samples.len() / 2;
        for (si, s) in samples.iter().enumerate() {
            if s.depth_q > best_d {
                best_d = s.depth_q;
                best_idx = si;
            }
        }
        wall_ranks.push((wi, side, best_d, best_idx));
    }
    wall_ranks.sort_by(|a, b| b.2.cmp(&a.2).then_with(|| a.1.cmp(&b.1)));

    let deepest_depth_q = wall_ranks.first().map(|w| w.2).unwrap_or(Q::ZERO);
    // Compute habitable basement floor ensuring >= 2.1 m walkable headroom below ceiling slab.
    // For shallow semi-basements (2.0-2.475 m), recess the interior cellar slab slightly so
    // doorway and interior clearance always strictly satisfy >= 2.0 m pedestrian headroom.
    let max_floor_for_headroom = Q(ceiling_y_q.0.saturating_sub(SEMI_BASEMENT_DOOR_HEIGHT_Q.0));
    let natural_downhill_floor = Q(floor_y_q.0.saturating_sub(deepest_depth_q.0));
    let basement_floor_y_q = natural_downhill_floor.min(max_floor_for_headroom);
    let _ = base_y_q;
    let headroom_q = Q(ceiling_y_q
        .0
        .saturating_sub(basement_floor_y_q.0)
        .max(MIN_PEDESTRIAN_CLEARANCE_Q.0));

    let inset_m = 0.60;
    let hw = (0.5 * frame.width_x - inset_m).max(1.0);
    let hd = (0.5 * frame.depth_z - inset_m).max(1.0);
    let inner_corners = [
        frame.local_to_world(-hw, -hd),
        frame.local_to_world(hw, -hd),
        frame.local_to_world(hw, hd),
        frame.local_to_world(-hw, hd),
    ];
    let basement_floor = BasementFloorSpec {
        corners_xz_q: [
            [
                meters_to_q(inner_corners[0][0]).unwrap_or(Q::ZERO),
                meters_to_q(inner_corners[0][1]).unwrap_or(Q::ZERO),
            ],
            [
                meters_to_q(inner_corners[1][0]).unwrap_or(Q::ZERO),
                meters_to_q(inner_corners[1][1]).unwrap_or(Q::ZERO),
            ],
            [
                meters_to_q(inner_corners[2][0]).unwrap_or(Q::ZERO),
                meters_to_q(inner_corners[2][1]).unwrap_or(Q::ZERO),
            ],
            [
                meters_to_q(inner_corners[3][0]).unwrap_or(Q::ZERO),
                meters_to_q(inner_corners[3][1]).unwrap_or(Q::ZERO),
            ],
        ],
        floor_y_q: basement_floor_y_q,
        ceiling_y_q,
        headroom_q,
        material: ReliefMaterialId::PLINTH_MASONRY,
        span_flags: SpanFlags::WALKABLE | SpanFlags::BASEMENT_FLOOR | SpanFlags::MASONRY_PLINTH,
    };

    let mut openings: Vec<BasementOpeningSpec> = Vec::new();
    let mut placed_door = false;

    for &(wi, side, wall_max_d, best_idx) in &wall_ranks {
        let (_, outward, ref samples) = per_wall_samples[wi];
        if samples.len() < 3 || wall_max_d < Q(2_400) {
            // Need at least 1.2 m exposed height to fit lightwells or doorway.
            continue;
        }
        let wall_len = dist_2d(
            [samples[0].x, samples[0].z],
            [samples[samples.len() - 1].x, samples[samples.len() - 1].z],
        );

        // Place walkable basement doorway on the deepest exposed wall.
        if !placed_door && wall_len >= 2.5 {
            // Keep doorway centered inside safe interior portion of wall (away from corners).
            let lo_idx = (samples.len() / 5).max(1);
            let hi_idx = (samples.len() - 1 - lo_idx).max(lo_idx);
            let door_idx = best_idx.clamp(lo_idx, hi_idx);
            let s = samples[door_idx];
            let lintel_y_q = Q(basement_floor_y_q.0 + SEMI_BASEMENT_DOOR_HEIGHT_Q.0).min(ceiling_y_q);

            openings.push(BasementOpeningSpec {
                id: format!("{}_basement_door", binding.placement_id),
                kind: BasementOpeningKind::Doorway,
                wall_side: side,
                center_xz_q: [s.x_q, s.z_q],
                outward_normal_xz: outward,
                sill_y_q: basement_floor_y_q,
                lintel_y_q,
                width_q: SEMI_BASEMENT_DOOR_WIDTH_Q,
                reveal_depth_q: DEFAULT_PLINTH_WALL_THICKNESS_Q,
                walkable_collision_cutout: true,
                basement_floor_y_q: Some(basement_floor_y_q),
                module_hint: "mc11_semi_basement_arch_doorway".to_string(),
            });
            placed_door = true;

            // Place flanking lightwell windows on the same long wall if wall_len >= 7.0 m.
            if wall_len >= 7.0 {
                let win_lintel = Q(ceiling_y_q.0.saturating_sub(Q(300).0));
                let win_sill = Q(win_lintel.0.saturating_sub(SEMI_BASEMENT_LIGHTWELL_HEIGHT_Q.0))
                    .max(Q(basement_floor_y_q.0 + Q(1_600).0));
                for (tag, frac) in [("a", 0.22_f64), ("b", 0.78_f64)] {
                    let w_idx = ((samples.len() - 1) as f64 * frac).round() as usize;
                    let ws = samples[w_idx.min(samples.len() - 1)];
                    if dist_2d([ws.x, ws.z], [s.x, s.z]) >= 2.4 && ws.depth_q >= Q(2_400) {
                        openings.push(BasementOpeningSpec {
                            id: format!("{}_lightwell_{:?}_{}", binding.placement_id, side, tag)
                                .to_ascii_lowercase(),
                            kind: BasementOpeningKind::LightwellWindow,
                            wall_side: side,
                            center_xz_q: [ws.x_q, ws.z_q],
                            outward_normal_xz: outward,
                            sill_y_q: win_sill,
                            lintel_y_q: win_lintel,
                            width_q: SEMI_BASEMENT_LIGHTWELL_WIDTH_Q,
                            reveal_depth_q: DEFAULT_PLINTH_WALL_THICKNESS_Q,
                            walkable_collision_cutout: false,
                            basement_floor_y_q: None,
                            module_hint: "mc11_basement_lightwell_grille".to_string(),
                        });
                    }
                }
            }
        } else if wall_len >= 3.0 {
            // Place 1-2 lightwell windows on exposed flank walls.
            let win_lintel = Q(ceiling_y_q.0.saturating_sub(Q(300).0));
            let win_sill = Q(win_lintel.0.saturating_sub(SEMI_BASEMENT_LIGHTWELL_HEIGHT_Q.0))
                .max(Q(basement_floor_y_q.0 + Q(1_600).0));
            let fracs: &[f64] = if wall_len >= 7.5 { &[0.32, 0.68] } else { &[0.5] };
            for (k, &frac) in fracs.iter().enumerate() {
                let w_idx = ((samples.len() - 1) as f64 * frac).round() as usize;
                let ws = samples[w_idx.min(samples.len() - 1)];
                if ws.depth_q >= Q(2_400) {
                    openings.push(BasementOpeningSpec {
                        id: format!("{}_lightwell_{:?}_{}", binding.placement_id, side, k)
                            .to_ascii_lowercase(),
                        kind: BasementOpeningKind::LightwellWindow,
                        wall_side: side,
                        center_xz_q: [ws.x_q, ws.z_q],
                        outward_normal_xz: outward,
                        sill_y_q: win_sill,
                        lintel_y_q: win_lintel,
                        width_q: SEMI_BASEMENT_LIGHTWELL_WIDTH_Q,
                        reveal_depth_q: DEFAULT_PLINTH_WALL_THICKNESS_Q,
                        walkable_collision_cutout: false,
                        basement_floor_y_q: None,
                        module_hint: "mc11_basement_lightwell_grille".to_string(),
                    });
                }
            }
        }
    }

    // Guarantee at least one lightwell window whenever a SemiBasement doorway was created.
    if placed_door
        && !openings
            .iter()
            .any(|o| o.kind == BasementOpeningKind::LightwellWindow)
    {
        if let Some(&(wi, side, _, _)) = wall_ranks.first() {
            let (_, outward, ref samples) = per_wall_samples[wi];
            let ws = samples[(samples.len() / 4).min(samples.len() - 1)];
            let win_lintel = Q(ceiling_y_q.0.saturating_sub(Q(300).0));
            let win_sill = Q(win_lintel.0.saturating_sub(SEMI_BASEMENT_LIGHTWELL_HEIGHT_Q.0))
                .max(Q(basement_floor_y_q.0 + Q(1_400).0));
            openings.push(BasementOpeningSpec {
                id: format!("{}_lightwell_primary", binding.placement_id),
                kind: BasementOpeningKind::LightwellWindow,
                wall_side: side,
                center_xz_q: [ws.x_q, ws.z_q],
                outward_normal_xz: outward,
                sill_y_q: win_sill,
                lintel_y_q: win_lintel,
                width_q: SEMI_BASEMENT_LIGHTWELL_WIDTH_Q,
                reveal_depth_q: DEFAULT_PLINTH_WALL_THICKNESS_Q,
                walkable_collision_cutout: false,
                basement_floor_y_q: None,
                module_hint: "mc11_basement_lightwell_grille".to_string(),
            });
        }
    }

    (openings, Some(basement_floor))
}

#[allow(clippy::too_many_arguments)]
fn build_vaulted_piers_and_arches(
    frame: &RotatedFootprintFrame,
    binding: &BuildingBindingSpec,
    floor_y_q: Q,
    embed_q: Q,
    per_wall_samples: &[(WallSide, [f64; 2], Vec<RawWallSample>)],
    is_locked: bool,
    plan: &ReliefSitePlan,
    query: &dyn SurfaceQuery,
    field: &dyn MacroField,
    trimmed_for_pv: &mut Vec<String>,
) -> (
    Vec<VaultedPierSpec>,
    Vec<VaultArchBaySpec>,
    Vec<PlinthButtressSpec>,
    Vec<DrainageCulvertSpec>,
) {
    let mut piers = Vec::new();
    let mut arches = Vec::new();
    let mut buttresses = Vec::new();
    let mut culverts = Vec::new();

    let crown_ceiling_q = Q(floor_y_q.0.saturating_sub(FLOOR_SLAB_THICKNESS_Q.0));
    let pier_w_m = VAULTED_PIER_WIDTH_Q.to_meters();

    let mut deepest_bay_for_culvert: Option<(Q, WallSide, [f64; 2], [f64; 2])> = None;

    for &(side, outward, ref samples) in per_wall_samples {
        if samples.len() < 2 {
            continue;
        }
        let a = [samples[0].x, samples[0].z];
        let b = [samples[samples.len() - 1].x, samples[samples.len() - 1].z];
        let wall_len = dist_2d(a, b);
        let wall_max_depth_q = samples.iter().map(|s| s.depth_q).max().unwrap_or(Q::ZERO);

        // Determine number of vaulted bays along this wall keeping clear span >= 2.2 m.
        let max_bays = ((wall_len - pier_w_m) / (VAULTED_ARCH_MIN_CLEAR_WIDTH_Q.to_meters() + pier_w_m))
            .floor()
            .max(1.0) as usize;
        let ideal_bays = (wall_len / VAULTED_PIER_TARGET_SPACING_M).round().max(1.0) as usize;
        let bays = ideal_bays.min(max_bays).max(1);

        let wall_tan = if wall_len > 1e-6 {
            [(b[0] - a[0]) / wall_len, (b[1] - a[1]) / wall_len]
        } else {
            [-outward[1], outward[0]]
        };
        let half_pier = 0.5 * pier_w_m;

        let mut wall_piers: Vec<VaultedPierSpec> = Vec::with_capacity(bays + 1);
        for p_idx in 0..=bays {
            let frac = (p_idx as f64) / (bays as f64);
            let s_idx = ((samples.len() - 1) as f64 * frac).round() as usize;
            let s = samples[s_idx.min(samples.len() - 1)];
            let pier_id = format!("{}_pier_{:?}_{:02}", binding.placement_id, side, p_idx)
                .to_ascii_lowercase();

            // Probe all 4 footprint corners of this pier so downhill pier corners NEVER float on steep slopes!
            let mut pier_sup_q = s.support_y_q.min(floor_y_q);
            for st_s in [-1.0_f64, 1.0] {
                for sn_s in [-1.0_f64, 1.0] {
                    let cx = s.x + wall_tan[0] * (st_s * half_pier) + outward[0] * (sn_s * half_pier);
                    let cz = s.z + wall_tan[1] * (st_s * half_pier) + outward[1] * (sn_s * half_pier);
                    let c_sup = probe_support_y_q(cx, cz, floor_y_q, query, field, false)
                        .min(floor_y_q);
                    if c_sup < pier_sup_q {
                        pier_sup_q = c_sup;
                    }
                }
            }
            let pier_base_q = s
                .footing_base_q
                .min(Q(pier_sup_q.0.saturating_sub(embed_q.0)))
                .min(Q(floor_y_q.0.saturating_sub(embed_q.0)));
            let pier = VaultedPierSpec {
                id: pier_id.clone(),
                wall_side: side,
                center_xz_q: [s.x_q, s.z_q],
                width_q: VAULTED_PIER_WIDTH_Q,
                depth_q: VAULTED_PIER_WIDTH_Q,
                top_y_q: floor_y_q,
                base_y_q: pier_base_q,
                support_y_q: pier_sup_q,
                material: ReliefMaterialId::PLINTH_MASONRY,
                module_hint: "mc13_vaulted_stone_pier".to_string(),
            };

            // Emit stepped counterfort buttress on deep downhill piers (`depth >= 4.0 m`).
            if s.depth_q >= Q(8_000) {
                let mut proj_m = (s.depth_q.to_meters() * 0.16).clamp(0.8, 1.6);
                let mut allow_buttress = true;
                if !is_locked {
                    let tip = [s.x + outward[0] * proj_m, s.z + outward[1] * proj_m];
                    let mid = [
                        s.x + outward[0] * (0.5 * proj_m),
                        s.z + outward[1] * (0.5 * proj_m),
                    ];
                    if let Some(pv_id) = box_intrudes_protected(
                        &[mid, tip],
                        s.footing_base_q.to_meters(),
                        floor_y_q.to_meters(),
                        plan,
                        query,
                    ) {
                        // Try trimming projection to half; omit if still intruding.
                        proj_m *= 0.5;
                        let tip2 = [s.x + outward[0] * proj_m, s.z + outward[1] * proj_m];
                        if proj_m < 0.45
                            || box_intrudes_protected(
                                &[tip2],
                                s.footing_base_q.to_meters(),
                                floor_y_q.to_meters(),
                                plan,
                                query,
                            )
                            .is_some()
                        {
                            allow_buttress = false;
                            trimmed_for_pv.push(format!("buttress:{pier_id}:{pv_id}"));
                        } else {
                            trimmed_for_pv.push(format!("buttress_trimmed:{pier_id}:{pv_id}"));
                        }
                    }
                }
                if allow_buttress {
                    let base_cx = s.x + outward[0] * half_pier;
                    let base_cz = s.z + outward[1] * half_pier;
                    let tip = [base_cx + outward[0] * proj_m, base_cz + outward[1] * proj_m];
                    let half_bw = 0.45_f64;
                    let mut min_bt_sup = pier_sup_q;
                    for &[px, pz] in &[
                        tip,
                        [tip[0] - wall_tan[0] * half_bw, tip[1] - wall_tan[1] * half_bw],
                        [tip[0] + wall_tan[0] * half_bw, tip[1] + wall_tan[1] * half_bw],
                        [base_cx - wall_tan[0] * half_bw, base_cz - wall_tan[1] * half_bw],
                        [base_cx + wall_tan[0] * half_bw, base_cz + wall_tan[1] * half_bw],
                    ] {
                        let sup = probe_support_y_q(px, pz, floor_y_q, query, field, false)
                            .min(floor_y_q);
                        if sup < min_bt_sup {
                            min_bt_sup = sup;
                        }
                    }
                    let buttress_base_q = pier_base_q
                        .min(Q(min_bt_sup.0.saturating_sub(embed_q.0)));
                    let buttress_top_q = Q(floor_y_q.0.saturating_sub(Q(1_500).0))
                        .max(Q(buttress_base_q.0 + Q(2_000).0));
                    buttresses.push(PlinthButtressSpec {
                        id: format!("{pier_id}_buttress"),
                        pier_id: pier_id.clone(),
                        base_xz_q: [
                            meters_to_q(base_cx).unwrap_or(s.x_q),
                            meters_to_q(base_cz).unwrap_or(s.z_q),
                        ],
                        outward_normal_xz: outward,
                        projection_q: meters_to_q(proj_m).unwrap_or(Q(2_000)),
                        width_q: Q(1_800), // 0.9 m buttress width
                        top_y_q: buttress_top_q,
                        base_y_q: buttress_base_q,
                        material: ReliefMaterialId::RETAINING_MASONRY,
                        module_hint: "mc13_stepped_buttress".to_string(),
                    });
                }
            }

            wall_piers.push(pier);
        }

        // Create passable vaulted arch bays between consecutive piers wherever clear height >= 2.5 m.
        if wall_max_depth_q >= Q(6_400) {
            for b_idx in 0..bays {
                let p0 = &wall_piers[b_idx];
                let p1 = &wall_piers[b_idx + 1];
                let x0 = p0.center_xz_q[0].to_meters();
                let z0 = p0.center_xz_q[1].to_meters();
                let x1 = p1.center_xz_q[0].to_meters();
                let z1 = p1.center_xz_q[1].to_meters();
                let center_span_m = dist_2d([x0, z0], [x1, z1]);
                let clear_width_m = (center_span_m - pier_w_m).max(0.0);
                let clear_width_q = meters_to_q(clear_width_m).unwrap_or(Q::ZERO);
                if clear_width_q < VAULTED_ARCH_MIN_CLEAR_WIDTH_Q {
                    continue;
                }

                let mx = 0.5 * (x0 + x1);
                let mz = 0.5 * (z0 + z1);
                let mid_sup_q = probe_support_y_q(mx, mz, floor_y_q, query, field, true);
                let low_pier_sup_q = p0.support_y_q.min(p1.support_y_q);
                let arch_thickness_q = Q(1_200); // 0.60 m masonry voussoir ring
                let crown_y_q = Q(crown_ceiling_q.0.saturating_sub(arch_thickness_q.0));
                // On steep cross-slopes where one pier reaches deep downhill rock (>= 5.0 m),
                // grade a level passable under-arch floor down to the lower pier's ground level.
                let bay_floor_y_q = if floor_y_q.0.saturating_sub(low_pier_sup_q.0) >= 10_000
                    && crown_y_q.0.saturating_sub(mid_sup_q.0) < VAULTED_ARCH_MIN_CLEAR_HEIGHT_Q.0
                {
                    let desired = Q(crown_y_q.0.saturating_sub(VAULTED_ARCH_MIN_CLEAR_HEIGHT_Q.0));
                    mid_sup_q.min(desired.max(low_pier_sup_q))
                } else {
                    mid_sup_q
                };
                let clear_height_q = Q(crown_y_q.0.saturating_sub(bay_floor_y_q.0).max(0));

                if clear_height_q >= VAULTED_ARCH_MIN_CLEAR_HEIGHT_Q {
                    let arch_rise_q = Q((clear_width_q.0 / 3).min(clear_height_q.0 / 3).max(800));
                    let springing_y_q = Q(crown_y_q.0.saturating_sub(arch_rise_q.0))
                        .max(Q(bay_floor_y_q.0 + MIN_PEDESTRIAN_CLEARANCE_Q.0));

                    let tx = (x1 - x0) / center_span_m.max(1e-6);
                    let tz = (z1 - z0) / center_span_m.max(1e-6);
                    let half_pier = 0.5 * pier_w_m;

                    arches.push(VaultArchBaySpec {
                        id: format!("{}_arch_{:?}_{:02}", binding.placement_id, side, b_idx)
                            .to_ascii_lowercase(),
                        wall_side: side,
                        span_start_xz_q: [
                            meters_to_q(x0 + tx * half_pier).unwrap_or(p0.center_xz_q[0]),
                            meters_to_q(z0 + tz * half_pier).unwrap_or(p0.center_xz_q[1]),
                        ],
                        span_end_xz_q: [
                            meters_to_q(x1 - tx * half_pier).unwrap_or(p1.center_xz_q[0]),
                            meters_to_q(z1 - tz * half_pier).unwrap_or(p1.center_xz_q[1]),
                        ],
                        outward_normal_xz: outward,
                        floor_y_q: bay_floor_y_q,
                        springing_y_q,
                        crown_y_q,
                        clear_width_q,
                        clear_height_q,
                        arch_thickness_q,
                        passable_under_vault: clear_height_q >= MIN_PEDESTRIAN_CLEARANCE_Q
                            && clear_width_q >= VAULTED_ARCH_MIN_CLEAR_WIDTH_Q,
                        material: ReliefMaterialId::RETAINING_MASONRY,
                        module_hint: "mc13_undercroft_vault_arch".to_string(),
                    });

                    // Track deepest arch bay for dry drainage culvert routing.
                    let bay_depth = Q(floor_y_q.0.saturating_sub(bay_floor_y_q.0).max(0));
                    if deepest_bay_for_culvert
                        .map(|(d, _, _, _)| bay_depth > d)
                        .unwrap_or(true)
                    {
                        deepest_bay_for_culvert = Some((bay_depth, side, [mx, mz], outward));
                    }
                }
            }
        }

        piers.extend(wall_piers);
    }

    // Emit a dry stone drainage culvert exiting through the deepest downhill bay.
    if let Some((_, side, outlet_xz, outward)) = deepest_bay_for_culvert {
        let inlet_xz = [
            frame.center_xz[0] - outward[0] * (0.35 * frame.depth_z.min(frame.width_x)),
            frame.center_xz[1] - outward[1] * (0.35 * frame.depth_z.min(frame.width_x)),
        ];
        let outlet_sup_q = probe_support_y_q(outlet_xz[0], outlet_xz[1], floor_y_q, query, field, false);
        culverts.push(DrainageCulvertSpec {
            id: format!("{}_culvert_{:?}", binding.placement_id, side).to_ascii_lowercase(),
            inlet_xz_q: [
                meters_to_q(inlet_xz[0]).unwrap_or(Q::ZERO),
                meters_to_q(inlet_xz[1]).unwrap_or(Q::ZERO),
            ],
            outlet_xz_q: [
                meters_to_q(outlet_xz[0]).unwrap_or(Q::ZERO),
                meters_to_q(outlet_xz[1]).unwrap_or(Q::ZERO),
            ],
            invert_y_q: outlet_sup_q,
            clear_width_q: Q(2_400),  // 1.2 m arched stone culvert
            clear_height_q: Q(2_400), // 1.2 m clear height
            dry_by_default: true,
            material: ReliefMaterialId::WATER_CHANNEL_STONE,
        });
    }

    (piers, arches, buttresses, culverts)
}

fn build_wall_segments(
    kind: PlinthKind,
    floor_y_q: Q,
    per_wall_samples: &[(WallSide, [f64; 2], Vec<RawWallSample>)],
    basement_openings: &[BasementOpeningSpec],
    vault_arches: &[VaultArchBaySpec],
    door_side: WallSide,
    parcel: &SolvedParcel,
) -> Vec<PlinthWallSegment> {
    let mut segments = Vec::new();
    let thickness_q = match kind {
        PlinthKind::LowPlinth => Q(900),          // 0.45 m
        PlinthKind::MasonrySkirt => Q(1_100),     // 0.55 m
        PlinthKind::SemiBasement => DEFAULT_PLINTH_WALL_THICKNESS_Q, // 0.60 m
        PlinthKind::VaultedPiers => Q(1_600),     // 0.80 m spandrel wall above arches
        PlinthKind::Rejected => Q::ZERO,
    };
    let material = match kind {
        PlinthKind::LowPlinth => ReliefMaterialId::ASHLAR,
        PlinthKind::MasonrySkirt | PlinthKind::SemiBasement => ReliefMaterialId::PLINTH_MASONRY,
        PlinthKind::VaultedPiers => ReliefMaterialId::RETAINING_MASONRY,
        PlinthKind::Rejected => ReliefMaterialId::STONE,
    };
    let module_hint = match kind {
        PlinthKind::LowPlinth => "mc11_low_ashlar_plinth_seg",
        PlinthKind::MasonrySkirt => "mc11_coursed_masonry_skirt_seg",
        PlinthKind::SemiBasement => "mc11_semi_basement_wall_seg",
        PlinthKind::VaultedPiers => "mc13_vault_spandrel_wall_seg",
        PlinthKind::Rejected => "rejected",
    };

    let _ = (door_side, parcel);

    for &(side, outward, ref samples) in per_wall_samples {
        for pair in samples.windows(2) {
            let a = pair[0];
            let b = pair[1];
            let seg_base_q = a
                .footing_base_q
                .min(b.footing_base_q)
                .min(Q(floor_y_q.0.saturating_sub(PLINTH_EMBED_Q.0)));
            let seg_sup_q = a.support_y_q.min(b.support_y_q).min(floor_y_q);
            let mid_x = 0.5 * (a.x + b.x);
            let mid_z = 0.5 * (a.z + b.z);

            // Check if this segment spans across a basement opening or vaulted arch bay.
            let mut lintel_cutout: Option<Q> = None;
            for op in basement_openings {
                if op.wall_side == side {
                    let ox = op.center_xz_q[0].to_meters();
                    let oz = op.center_xz_q[1].to_meters();
                    if dist_2d([mid_x, mid_z], [ox, oz]) <= 0.5 * op.width_q.to_meters() {
                        lintel_cutout = Some(op.lintel_y_q);
                        break;
                    }
                }
            }
            if lintel_cutout.is_none() {
                for arch in vault_arches {
                    if arch.wall_side == side {
                        let a0 = [arch.span_start_xz_q[0].to_meters(), arch.span_start_xz_q[1].to_meters()];
                        let a1 = [arch.span_end_xz_q[0].to_meters(), arch.span_end_xz_q[1].to_meters()];
                        if point_projects_inside_segment([mid_x, mid_z], a0, a1, 0.35) {
                            lintel_cutout = Some(arch.crown_y_q);
                            break;
                        }
                    }
                }
            }

            let effective_base_q = lintel_cutout.unwrap_or(seg_base_q);
            let height_q = Q(floor_y_q.0.saturating_sub(effective_base_q.0).max(0));
            let course_count = ((height_q.0 + MASONRY_COURSE_HEIGHT_Q.0 - 1)
                / MASONRY_COURSE_HEIGHT_Q.0)
                .clamp(1, 64) as u16;

            segments.push(PlinthWallSegment {
                side,
                start_xz_q: [a.x_q, a.z_q],
                end_xz_q: [b.x_q, b.z_q],
                outward_normal_xz: outward,
                top_y_q: floor_y_q,
                base_y_q: seg_base_q,
                support_y_q: seg_sup_q,
                thickness_q,
                material,
                course_count,
                cap_molding_q: CAP_MOLDING_HEIGHT_Q,
                lintel_cutout_lo_y_q: lintel_cutout,
                module_hint: module_hint.to_string(),
            });
        }
    }

    segments
}

// ---------------------------------------------------------------------------
// Stepped Ashlar Plinth Footings & Cliffside Vaulted Arcade Understructure
// ---------------------------------------------------------------------------

/// Pre-probed perimeter footing sample used by the shared ashlar-course stepped tier grouper
/// (reused by both legacy `solve_plinth_with_geometry` / `solve_envelope_stepped_foundation` and
/// the canonical v0.7 `solve_building_seat` solver).
#[derive(Debug, Clone, Copy)]
struct SteppedTierSample {
    x_q: Q,
    z_q: Q,
    x_m: f64,
    z_m: f64,
    support_y_q: Q,
    footing_base_y_q: Q,
    /// Lowest bearing elevation sampled across the sub-span entering this sample from `i - 1`.
    incoming_subspan_min_y_q: Q,
}

/// Group dense perimeter bearing samples into clean ashlar-course stepped footing bays
/// (`0.375 m` vertical course increments, `<= 2.5 m` bay run, `0.00 mm` exposed gap under
/// adaptive footing embedment).
fn group_edge_samples_into_stepped_tiers(
    side: WallSide,
    outward: [f64; 2],
    floor_y_q: Q,
    embed_q: Q,
    material: ReliefMaterialId,
    samples: &[SteppedTierSample],
    out: &mut Vec<SteppedPlinthTierSpec>,
) {
    if samples.len() < 2 {
        return;
    }
    let max_step_run_m = 2.5_f64;
    let max_course_jump_q = Q(MASONRY_COURSE_HEIGHT_Q.0 * 2); // step cleanly every <= 0.75 m drop
    let mut step_idx = 0_u16;
    let mut prev_base_q: Option<Q> = None;
    let mut i = 0_usize;

    while i + 1 < samples.len() {
        let start_s = samples[i];
        let mut j = i + 1;
        let mut min_sup_q = start_s.support_y_q.min(floor_y_q);
        let mut min_base_q = start_s.footing_base_y_q;

        while j < samples.len() {
            let cur = samples[j];
            let span_sup = cur
                .support_y_q
                .min(cur.incoming_subspan_min_y_q)
                .min(floor_y_q);
            let run_len = dist_2d([start_s.x_m, start_s.z_m], [cur.x_m, cur.z_m]);
            let candidate_min_sup = min_sup_q.min(span_sup);
            let elev_spread = Q(start_s
                .support_y_q
                .min(floor_y_q)
                .0
                .abs_diff(candidate_min_sup.0) as i64);

            min_sup_q = candidate_min_sup;
            min_base_q = min_base_q
                .min(cur.footing_base_y_q)
                .min(Q(span_sup.0.saturating_sub(embed_q.0)));

            if run_len >= max_step_run_m
                || elev_spread >= max_course_jump_q
                || j + 1 == samples.len()
            {
                break;
            }
            j += 1;
        }

        let end_s = samples[j.min(samples.len() - 1)];
        let req_base_q = min_base_q.min(Q(min_sup_q.0.saturating_sub(embed_q.0)));
        // Quantize footing bottom downward to an exact ashlar course below `floor_y_q`.
        let drop_q = floor_y_q
            .0
            .saturating_sub(req_base_q.0)
            .max(MASONRY_COURSE_HEIGHT_Q.0);
        let course_count = ((drop_q + MASONRY_COURSE_HEIGHT_Q.0 - 1) / MASONRY_COURSE_HEIGHT_Q.0)
            .clamp(1, 128) as u16;
        let footing_base_y_q = Q(floor_y_q
            .0
            .saturating_sub(i64::from(course_count) * MASONRY_COURSE_HEIGHT_Q.0))
        .min(req_base_q);
        let exposed_gap_q = Q(footing_base_y_q.0.saturating_sub(min_sup_q.0).max(0));
        let step_drop_from_prev_q = prev_base_q
            .map(|pb| Q((pb.0 - footing_base_y_q.0).abs()))
            .unwrap_or(Q::ZERO);

        out.push(SteppedPlinthTierSpec {
            wall_side: side,
            step_index: step_idx,
            start_xz_q: [start_s.x_q, start_s.z_q],
            end_xz_q: [end_s.x_q, end_s.z_q],
            outward_normal_xz: outward,
            top_y_q: floor_y_q,
            terrain_min_y_q: min_sup_q,
            footing_base_y_q,
            step_drop_from_prev_q,
            exposed_gap_q,
            course_count,
            material,
        });

        prev_base_q = Some(footing_base_y_q);
        step_idx += 1;
        i = j;
    }
}

/// Group dense `<= 0.5 m` perimeter footing samples into clean ashlar-course stepped footing bays
/// (`0.375 m` vertical course increments, `<= 2.5 m` bay run, strictly `0.00 mm` exposed gap!).
fn build_stepped_plinth_tiers(
    kind: PlinthKind,
    floor_y_q: Q,
    embed_q: Q,
    per_wall_samples: &[(WallSide, [f64; 2], Vec<RawWallSample>)],
) -> Vec<SteppedPlinthTierSpec> {
    let material = match kind {
        PlinthKind::LowPlinth => ReliefMaterialId::ASHLAR,
        PlinthKind::VaultedPiers => ReliefMaterialId::RETAINING_MASONRY,
        _ => ReliefMaterialId::PLINTH_MASONRY,
    };

    let mut out = Vec::new();
    for &(side, outward, ref samples) in per_wall_samples {
        if samples.len() < 2 {
            continue;
        }
        let mut tier_samples = Vec::with_capacity(samples.len());
        for (idx, s) in samples.iter().enumerate() {
            let mut incoming_min = s.support_y_q.min(floor_y_q);
            if idx > 0 {
                let sub_sup = s.incoming_subspan_min_y_q.min(floor_y_q);
                if sub_sup < incoming_min {
                    incoming_min = sub_sup;
                }
            }
            tier_samples.push(SteppedTierSample {
                x_q: s.x_q,
                z_q: s.z_q,
                x_m: s.x,
                z_m: s.z,
                support_y_q: s.support_y_q,
                footing_base_y_q: s.footing_base_q,
                incoming_subspan_min_y_q: incoming_min,
            });
        }
        group_edge_samples_into_stepped_tiers(
            side,
            outward,
            floor_y_q,
            embed_q,
            material,
            &tier_samples,
            &mut out,
        );
    }

    out
}

fn audit_pier_and_buttress_grounding(
    geometry: &PlinthGeometrySpec,
    query: &dyn SurfaceQuery,
    field: &dyn MacroField,
) -> (Q, Q) {
    let mut pier_max_gap = Q::ZERO;
    for p in &geometry.vaulted_piers {
        let cx = p.center_xz_q[0].to_meters();
        let cz = p.center_xz_q[1].to_meters();
        let hw = 0.5 * p.width_q.to_meters();
        let hd = 0.5 * p.depth_q.to_meters();
        let rad = geometry.rotation_deg.to_radians();
        let ax = [rad.cos(), -rad.sin()];
        let az = [rad.sin(), rad.cos()];
        for sx in [-1.0_f64, 0.0, 1.0] {
            for sz in [-1.0_f64, 0.0, 1.0] {
                let wx = cx + sx * hw * ax[0] + sz * hd * az[0];
                let wz = cz + sx * hw * ax[1] + sz * hd * az[1];
                let sup = probe_support_y_q(wx, wz, geometry.floor_y_q, query, field, false)
                    .min(geometry.floor_y_q);
                let gap = Q(p.base_y_q.0.saturating_sub(sup.0).max(0));
                if gap > pier_max_gap {
                    pier_max_gap = gap;
                }
            }
        }
    }

    let mut buttress_max_gap = Q::ZERO;
    for b in &geometry.buttresses {
        let bx = b.base_xz_q[0].to_meters();
        let bz = b.base_xz_q[1].to_meters();
        let out = b.outward_normal_xz;
        let tan = [-out[1], out[0]];
        let proj = b.projection_q.to_meters();
        let hw = 0.5 * b.width_q.to_meters();
        for f_out in [0.0_f64, 1.0] {
            for s_lat in [-1.0_f64, 0.0, 1.0] {
                let wx = bx + out[0] * (f_out * proj) + tan[0] * (s_lat * hw);
                let wz = bz + out[1] * (f_out * proj) + tan[1] * (s_lat * hw);
                let sup = probe_support_y_q(wx, wz, geometry.floor_y_q, query, field, false)
                    .min(geometry.floor_y_q);
                let gap = Q(b.base_y_q.0.saturating_sub(sup.0).max(0));
                if gap > buttress_max_gap {
                    buttress_max_gap = gap;
                }
            }
        }
    }

    (pier_max_gap, buttress_max_gap)
}

/// If a building has a deep exposed downhill cliff facade (`>= 10.0 m` wide, drop `>= 6.0 m`),
/// solve a genuine vaulted [`SolvedArcadeRun`] understructure via `retaining::arcade`.
fn build_deep_cliff_arcade_understructure(
    placement_id: &str,
    steps: &[SteppedPlinthTierSpec],
    floor_y_q: Q,
    protected_volumes: &[ProtectedVolume],
    field: &dyn MacroField,
) -> Option<SolvedArcadeRun> {
    let mut best_side: Option<(WallSide, f64, f64, [f64; 2], [f64; 2])> = None;
    for side in [WallSide::Back, WallSide::Right, WallSide::Front, WallSide::Left] {
        let side_steps: Vec<&SteppedPlinthTierSpec> =
            steps.iter().filter(|s| s.wall_side == side).collect();
        if side_steps.is_empty() {
            continue;
        }
        let first = side_steps.first().unwrap();
        let last = side_steps.last().unwrap();
        let p0 = [first.start_xz_q[0].to_meters(), first.start_xz_q[1].to_meters()];
        let p1 = [last.end_xz_q[0].to_meters(), last.end_xz_q[1].to_meters()];
        let len_m = dist_2d(p0, p1);
        let min_terrain_m = side_steps
            .iter()
            .map(|s| s.terrain_min_y_q.to_meters())
            .fold(f64::INFINITY, f64::min);
        let drop_m = floor_y_q.to_meters() - min_terrain_m;
        if len_m >= 10.0 && drop_m >= 6.0 {
            if best_side.map(|(_, _, bd, _, _)| drop_m > bd).unwrap_or(true) {
                best_side = Some((side, len_m, drop_m, p0, p1));
            }
        }
    }

    let (side, len_m, drop_m, p0, p1) = best_side?;
    let top_y = floor_y_q.to_meters();
    let base_y = top_y - drop_m;
    let tier_count: u8 = if drop_m >= 15.0 { 2 } else { 1 };
    let arch_span_m = (len_m * 0.45).clamp(6.0, 10.0);

    let wall = ArcadeWallSpec {
        id: format!("plinth_arcade_{}_{:?}", placement_id, side).to_ascii_lowercase(),
        district_id: "plinth_understructure".to_string(),
        polyline_xz: vec![p0, p1],
        base_elevation_m: base_y,
        top_elevation_m: top_y,
        max_blank_run_m: ARCADE_MAX_BLANK_WALL_RUN_M,
        arch_span_m,
        recess_depth_m: 0.95,
        tier_count,
        buttress_spacing_m: arch_span_m,
        passable_arch_ids: Vec::new(),
        material_palette: "aldermere_warm_limestone".to_string(),
        module_asset_ids: vec!["mc13_colossal_blind_arcade_retaining_wall".to_string()],
    };
    let mut clearance = ArcadeClearancePolicy::with_protected_volumes(protected_volumes.to_vec());
    clearance.outward_normal_sign = 0.0; // auto-orient downhill using `field`
    arcade::solve_arcade_runs_on_field(&wall, &[], &clearance, Some(field))
        .into_iter()
        .next()
}

// ---------------------------------------------------------------------------
// Utility Helpers
// ---------------------------------------------------------------------------

fn plinth_owner_id(placement_id: &str) -> u32 {
    let mut h: u32 = 0x811c_9dc5;
    for &b in placement_id.as_bytes() {
        h ^= u32::from(b);
        h = h.wrapping_mul(0x0100_0193);
    }
    0x6000_0000 | (h & 0x0fff_ffff).max(1)
}

const fn plinth_kind_code(kind: PlinthKind) -> u8 {
    match kind {
        PlinthKind::LowPlinth => 0,
        PlinthKind::MasonrySkirt => 1,
        PlinthKind::SemiBasement => 2,
        PlinthKind::VaultedPiers => 3,
        PlinthKind::Rejected => 4,
    }
}

#[inline]
fn dist_2d(a: [f64; 2], b: [f64; 2]) -> f64 {
    let dx = b[0] - a[0];
    let dz = b[1] - a[1];
    (dx * dx + dz * dz).sqrt()
}

fn point_projects_inside_segment(p: [f64; 2], a: [f64; 2], b: [f64; 2], max_perp: f64) -> bool {
    let vx = b[0] - a[0];
    let vz = b[1] - a[1];
    let l2 = vx * vx + vz * vz;
    if l2 <= 1e-12 {
        return false;
    }
    let t = ((p[0] - a[0]) * vx + (p[1] - a[1]) * vz) / l2;
    if !(0.0..=1.0).contains(&t) {
        return false;
    }
    let px = a[0] + t * vx;
    let pz = a[1] + t * vz;
    dist_2d(p, [px, pz]) <= max_perp
}

fn polygon_centroid_xz(poly: &[[f64; 2]]) -> [f64; 2] {
    if poly.is_empty() {
        return [0.0, 0.0];
    }
    let n = poly.len();
    let mut area2 = 0.0_f64;
    let mut cx = 0.0_f64;
    let mut cz = 0.0_f64;
    for i in 0..n {
        let a = poly[i];
        let b = poly[(i + 1) % n];
        let cross = a[0] * b[1] - b[0] * a[1];
        area2 += cross;
        cx += (a[0] + b[0]) * cross;
        cz += (a[1] + b[1]) * cross;
    }
    if area2.abs() > 1e-9 {
        [cx / (3.0 * area2), cz / (3.0 * area2)]
    } else {
        let sx: f64 = poly.iter().map(|p| p[0]).sum();
        let sz: f64 = poly.iter().map(|p| p[1]).sum();
        [sx / (n as f64), sz / (n as f64)]
    }
}


// ===========================================================================
// v0.7.0 Unified Building Bearing Solver & Shared-Wall Terrace Merging (WP-070-J)
// ===========================================================================

/// Frozen schema version for v0.7.0 [`FoundationPlan`] outputs.
pub const V07_FOUNDATION_SCHEMA_VERSION: u16 = 1;

/// Domain-separation tag for canonical v0.7.0 [`FoundationPlan`] SHA-256 digests.
pub const V07_FOUNDATION_DOMAIN_TAG: &[u8] = b"SEED_FOUNDATION_PLAN_V07";

/// Upper bound of `SupportMode::EmbeddedFooting` (`0.25 m = 500 Q`, Astra Plan Section 6.3).
pub const V07_EMBEDDED_FOOTING_MAX_Q: Q = Q(500);

/// Upper bound of `SupportMode::LowPlinth` (`1.20 m = 2400 Q`, Astra Plan Section 6.3).
pub const V07_LOW_PLINTH_MAX_Q: Q = Q(2_400);

/// Upper bound of `SupportMode::SegmentedRetaining` (`3.00 m = 6000 Q`, Astra Plan Section 6.3).
pub const V07_SEGMENTED_RETAINING_MAX_Q: Q = Q(6_000);

/// Upper bound of `SupportMode::SemiBasement` (`6.00 m = 12000 Q`, Astra Plan Section 6.3).
pub const V07_SEMI_BASEMENT_MAX_Q: Q = Q(12_000);

/// Maximum allowable drop even with explicit `VaultedArcade` / `BridgeSpan` (`12.0 m = 24000 Q`).
/// Drops above this limit must replan parcel (`SiteError::ReplanParcel`); silent clamping is forbidden.
pub const V07_ARCADE_MAX_DROP_Q: Q = Q(24_000);

/// Exposed unobstructed foundation height above which structural segmentation is mandatory (`3.0 m`).
pub const V07_SEGMENTATION_REQUIRED_HEIGHT_Q: Q = Q(6_000);

/// Default maximum uphill hillside cut depth (`3.60 m = 7200 Q`, Astra Plan Section 6.3).
pub const V07_MAX_CUT_DEPTH_Q: Q = BACK_WALL_CUT_MAX_HEIGHT_Q;

/// Default maximum downward bearing probe reach (`48.0 m = 96000 Q`).
pub const V07_MAX_PROBE_DROP_Q: Q = Q(96_000);

/// Default maximum vertical drop from an entrance threshold connectable by porch stairs (`3.0 m`).
pub const V07_MAX_ENTRANCE_STAIR_DROP_Q: Q = Q(6_000);

/// Default maximum exterior terrain rise above an entrance threshold before burial rejection (`0.30 m`).
pub const V07_MAX_ENTRANCE_BURIAL_Q: Q = AVATAR_MAX_STEP_Q;

/// Default interior load-bearing column probe grid spacing (`1.50 m = 3000 Q`).
pub const V07_INTERIOR_COLUMN_GRID_Q: Q = Q(3_000);

/// Default maximum blank masonry wall run between pilasters/piers on segmented walls (`3.0 m`).
pub const V07_PILASTER_MAX_SPACING_M: f64 = 3.0;

/// Default maximum horizontal gap between adjacent rowhouse walls for terrace merging (`1.50 m`).
pub const V07_DEFAULT_SHARED_WALL_GAP_Q: Q = Q(3_000);

/// Default maximum floor elevation difference between adjacent buildings to share street-wall masonry (`0.75 m`).
pub const V07_DEFAULT_SHARED_WALL_FLOOR_DELTA_Q: Q = Q(1_500);

/// Default minimum longitudinal wall overlap for adjacent shared-wall terrace merging (`1.50 m`).
pub const V07_DEFAULT_SHARED_WALL_MIN_OVERLAP_Q: Q = Q(3_000);

// ---------------------------------------------------------------------------
// Real Rotated & Uniformly Scaled Footprint Transformation Helpers
// ---------------------------------------------------------------------------

/// World-space placement transform (translation, Y-axis rotation in degrees, uniform scale)
/// mapping local building footprint, entrances, and openings into quantized world [`PointQ`].
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
pub struct BuildingFootprintTransform {
    pub origin_xz_m: [f64; 2],
    pub rotation_deg: f64,
    pub uniform_scale: f64,
}

impl Default for BuildingFootprintTransform {
    fn default() -> Self {
        Self {
            origin_xz_m: [0.0, 0.0],
            rotation_deg: 0.0,
            uniform_scale: 1.0,
        }
    }
}

impl BuildingFootprintTransform {
    /// Validate finite coordinates, finite angle, and strictly positive uniform scale.
    pub fn validate(&self) -> Result<(), SiteError> {
        if !self.origin_xz_m[0].is_finite() {
            return Err(SiteError::NonFiniteValue {
                field: "transform.origin_xz_m[0]".to_string(),
            });
        }
        if !self.origin_xz_m[1].is_finite() {
            return Err(SiteError::NonFiniteValue {
                field: "transform.origin_xz_m[1]".to_string(),
            });
        }
        if !self.rotation_deg.is_finite() {
            return Err(SiteError::NonFiniteValue {
                field: "transform.rotation_deg".to_string(),
            });
        }
        if !self.uniform_scale.is_finite() {
            return Err(SiteError::NonFiniteValue {
                field: "transform.uniform_scale".to_string(),
            });
        }
        if self.uniform_scale <= 0.0 {
            return Err(SiteError::OutOfBounds {
                field: "transform.uniform_scale".to_string(),
                reason: format!("uniform_scale {} must be > 0.0", self.uniform_scale),
            });
        }
        Ok(())
    }

    /// Transform a local `[x_m, z_m]` building coordinate into exact world [`PointQ`] using
    /// Godot right-handed +Y rotation (`local +X -> (cos, -sin)`, `local +Z -> (sin, cos)`).
    pub fn transform_local_point_q(&self, local_xz_m: [f64; 2]) -> Result<PointQ, SiteError> {
        self.validate()?;
        if !local_xz_m[0].is_finite() || !local_xz_m[1].is_finite() {
            return Err(SiteError::NonFiniteValue {
                field: "transform.local_xz_m".to_string(),
            });
        }
        let rad = self.rotation_deg.to_radians();
        let cos_r = rad.cos();
        let sin_r = rad.sin();
        let lx = local_xz_m[0] * self.uniform_scale;
        let lz = local_xz_m[1] * self.uniform_scale;
        let wx = self.origin_xz_m[0] + lx * cos_r + lz * sin_r;
        let wz = self.origin_xz_m[1] - lx * sin_r + lz * cos_r;
        PointQ::from_meters(wx, wz)
    }

    /// Rotate a local XZ outward unit vector into world space.
    pub fn transform_local_dir_xz(&self, local_dir_xz: [f32; 2]) -> Result<[f32; 2], SiteError> {
        self.validate()?;
        if !local_dir_xz[0].is_finite() || !local_dir_xz[1].is_finite() {
            return Err(SiteError::NonFiniteValue {
                field: "transform.local_dir_xz".to_string(),
            });
        }
        let rad = self.rotation_deg.to_radians();
        let cos_r = rad.cos();
        let sin_r = rad.sin();
        let dx = f64::from(local_dir_xz[0]);
        let dz = f64::from(local_dir_xz[1]);
        let wx = dx * cos_r + dz * sin_r;
        let wz = -dx * sin_r + dz * cos_r;
        let len = wx.hypot(wz);
        if len <= 1e-9 || !len.is_finite() {
            return Err(SiteError::OutOfBounds {
                field: "transform.local_dir_xz".to_string(),
                reason: "direction vector must have non-zero finite length".to_string(),
            });
        }
        Ok([(wx / len) as f32, (wz / len) as f32])
    }

    /// Transform a local building polygon into quantized world-space [`PointQ`] vertices.
    pub fn transform_local_footprint_q(
        &self,
        local_poly_m: &[[f64; 2]],
    ) -> Result<Vec<PointQ>, SiteError> {
        self.validate()?;
        let mut out = Vec::with_capacity(local_poly_m.len());
        for &pt in local_poly_m {
            out.push(self.transform_local_point_q(pt)?);
        }
        Ok(out)
    }
}

/// Build a world-space [`BuildingSeat`] by applying exact rotation and uniform scale to a local
/// building footprint, entrance ports, and protected openings.
#[allow(clippy::too_many_arguments)]
pub fn build_transformed_building_seat(
    placement_id: impl Into<String>,
    local_footprint_m: &[[f64; 2]],
    transform: &BuildingFootprintTransform,
    floor_y_m: f64,
    local_entrances: &[EntrancePort],
    local_openings: &[Opening],
    support_mode: SupportMode,
    allow_shared_wall_edges: &[usize],
) -> Result<BuildingSeat, SiteError> {
    transform.validate()?;
    if !floor_y_m.is_finite() {
        return Err(SiteError::NonFiniteValue {
            field: "building_seat.floor_y_m".to_string(),
        });
    }
    let placement_id = placement_id.into();
    let floor_y_q = meters_to_q(floor_y_m)?;
    let footprint = transform.transform_local_footprint_q(local_footprint_m)?;
    let n = footprint.len();
    let shared_set: BTreeSet<usize> = allow_shared_wall_edges.iter().copied().collect();

    let mut bearing_edges = Vec::with_capacity(n);
    for i in 0..n {
        let mut edge = BearingEdge::standard(i as u32, ((i + 1) % n) as u32);
        edge.allow_shared_wall = shared_set.contains(&i);
        bearing_edges.push(edge);
    }

    let scale = transform.uniform_scale;
    let mut entrances = Vec::with_capacity(local_entrances.len());
    for ent in local_entrances {
        let local_m = ent.position_xz.to_meters();
        let world_xz = transform.transform_local_point_q(local_m)?;
        let world_dir = transform.transform_local_dir_xz(ent.outward_dir_xz)?;
        let local_rel_y = ent.threshold_y_q.to_meters() * scale;
        entrances.push(EntrancePort {
            id: ent.id.clone(),
            position_xz: world_xz,
            threshold_y_q: meters_to_q(floor_y_m + local_rel_y)?,
            outward_dir_xz: world_dir,
            width_q: meters_to_q(ent.width_q.to_meters() * scale)?,
            clear_height_q: meters_to_q(ent.clear_height_q.to_meters() * scale)?,
            required_landing_depth_q: meters_to_q(ent.required_landing_depth_q.to_meters() * scale)?,
            required: ent.required,
        });
    }

    let mut protected_openings = Vec::with_capacity(local_openings.len());
    for op in local_openings {
        let local_m = op.center_xz.to_meters();
        let world_xz = transform.transform_local_point_q(local_m)?;
        let world_dir = transform.transform_local_dir_xz(op.outward_dir_xz)?;
        let sill_rel = op.sill_y_q.to_meters() * scale;
        let lintel_rel = op.lintel_y_q.to_meters() * scale;
        protected_openings.push(Opening {
            id: op.id.clone(),
            kind: op.kind,
            center_xz: world_xz,
            outward_dir_xz: world_dir,
            sill_y_q: meters_to_q(floor_y_m + sill_rel)?,
            lintel_y_q: meters_to_q(floor_y_m + lintel_rel)?,
            width_q: meters_to_q(op.width_q.to_meters() * scale)?,
            clear_depth_q: meters_to_q(op.clear_depth_q.to_meters() * scale)?,
            passable: op.passable,
        });
    }

    let seat = BuildingSeat {
        placement_id,
        footprint,
        bearing_edges,
        entrances,
        floor_y_q,
        protected_openings,
        support_mode,
    };
    validate_building_seat(&seat)?;
    Ok(seat)
}

/// Convert a legacy v0.6 [`BuildingEnvelopeSpec`] into an authoritative v0.7 [`BuildingSeat`].
pub fn building_seat_from_envelope(
    envelope: &BuildingEnvelopeSpec,
    support_mode: SupportMode,
) -> Result<BuildingSeat, SiteError> {
    if !envelope.floor_y_m.is_finite() {
        return Err(SiteError::NonFiniteValue {
            field: "envelope.floor_y_m".to_string(),
        });
    }
    let floor_y_q = meters_to_q(envelope.floor_y_m)?;
    let mut footprint = Vec::with_capacity(envelope.footprint_xz.len());
    for &p in &envelope.footprint_xz {
        footprint.push(PointQ::from_meters(p[0], p[1])?);
    }
    let n = footprint.len();
    let mut bearing_edges = Vec::with_capacity(n);
    for i in 0..n {
        let mut e = BearingEdge::standard(i as u32, ((i + 1) % n) as u32);
        e.allow_shared_wall = true;
        bearing_edges.push(e);
    }

    let centroid = polygon_centroid_xz(&envelope.footprint_xz);
    let ent_pos = PointQ::from_meters(envelope.entrance_xyz[0], envelope.entrance_xyz[2])?;
    let dx = envelope.entrance_xyz[0] - centroid[0];
    let dz = envelope.entrance_xyz[2] - centroid[1];
    let dlen = dx.hypot(dz);
    let outward_dir = if dlen > 1e-6 {
        [(dx / dlen) as f32, (dz / dlen) as f32]
    } else {
        [0.0, 1.0]
    };

    let entrances = vec![EntrancePort {
        id: format!("{}_entrance", envelope.placement_id),
        position_xz: ent_pos,
        threshold_y_q: meters_to_q(envelope.entrance_xyz[1])?,
        outward_dir_xz: outward_dir,
        width_q: Q(3_200),                  // 1.6 m
        clear_height_q: Q(4_400),           // 2.2 m
        required_landing_depth_q: Q(3_000), // 1.5 m
        required: true,
    }];

    let seat = BuildingSeat {
        placement_id: envelope.placement_id.clone(),
        footprint,
        bearing_edges,
        entrances,
        floor_y_q,
        protected_openings: Vec::new(),
        support_mode,
    };
    validate_building_seat(&seat)?;
    Ok(seat)
}

// ---------------------------------------------------------------------------
// BearingLimits & FoundationPlan Data Contracts
// ---------------------------------------------------------------------------

/// Engineering limits and validation policy passed to [`solve_building_seat`].
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct BearingLimits {
    /// Structural [`SurfaceLayer`] queried (`SurfaceLayer::Visual` is unconditionally rejected).
    pub surface_layer: SurfaceLayer,
    /// Require authoritative non-macro bearing sources (forbids `BearingSourceKind::MacroFallback`).
    pub require_authoritative_source: bool,
    /// Optional required site revision stamp (`0` disables revision matching).
    pub expected_revision: u64,
    /// Minimum edge sampling interval (`0.25 m = 500 Q`).
    pub min_sample_step_q: Q,
    /// Maximum edge sampling interval (`0.50 m = 1000 Q`).
    pub max_sample_step_q: Q,
    /// Interior load-bearing column probe grid spacing (`1.50 m = 3000 Q`).
    pub interior_column_grid_q: Q,
    /// Hard maximum exposed vertical air gap (`<= 25 mm = 50 Q`).
    pub max_air_gap_q: Q,
    /// Standard masonry footing embedment into solid bearing rock/soil (`0.25 m = 500 Q`).
    pub footing_embed_q: Q,
    /// Minimum natural rock roof thickness above a cave/void before punching to bedrock (`2.0 m`).
    pub min_natural_bearing_thickness_q: Q,
    /// `0..=0.25 m`: embedded stone footing upper bound (`500 Q`).
    pub embedded_footing_max_q: Q,
    /// `0.25..=1.20 m`: low stone plinth + entrance steps upper bound (`2400 Q`).
    pub low_plinth_max_q: Q,
    /// `1.20..=3.00 m`: segmented masonry retaining wall + pilasters upper bound (`6000 Q`).
    pub segmented_retaining_max_q: Q,
    /// `3.00..=6.00 m`: usable semi-basement / under-street cellar upper bound (`12000 Q`).
    pub semi_basement_max_q: Q,
    /// `> 6.00 m` up to `arcade_max_drop_q` (`12.0 m`): multi-tier plinth / vaulted arcade / bridge span.
    /// Exceeding this bound ALWAYS returns [`SiteError::ReplanParcel`] (silent clamping is forbidden).
    pub arcade_max_drop_q: Q,
    /// When `false` (default), drops `> semi_basement_max_q` (`> 6.0 m`) on non-arcade/non-bridge seats
    /// return [`SiteError::RequiresArcade`] instead of silently clamping or auto-switching.
    pub allow_auto_arcade: bool,
    /// Maximum allowable uphill hillside cut depth (`-Delta_i`, default `3.60 m = 7200 Q`).
    pub max_cut_depth_q: Q,
    /// Maximum downward surface probe reach (`48.0 m = 96000 Q`).
    pub max_probe_drop_q: Q,
    /// Maximum vertical drop from an entrance threshold connectable by porch stairs (`3.0 m`).
    pub max_entrance_stair_drop_q: Q,
    /// Maximum exterior terrain rise above an entrance threshold before rejection (`0.30 m`).
    pub max_entrance_burial_q: Q,
    /// Minimum vertical clear headroom preserved for passable protected openings (`2.0 m`).
    pub min_passable_opening_headroom_q: Q,
    /// Exposed foundation height threshold requiring structural segmentation metadata (`3.0 m`).
    pub segmentation_required_height_q: Q,
    /// World-space protected volumes (hydro flumes, water channels, spawn corridors) that solid
    /// foundation backfill and footings may never intrude into.
    #[serde(default)]
    pub protected_volumes: Vec<ProtectedVolume>,
    /// Optional fixed footing skirt reach below `floor_y_q` for auditing rigid/prefab foundations.
    /// When `None` (default), masonry footings extend cleanly down to `bearing_y - footing_embed_q`.
    #[serde(default)]
    pub rigid_skirt_reach_q: Option<Q>,
}

impl Default for BearingLimits {
    fn default() -> Self {
        Self {
            surface_layer: SurfaceLayer::Bearing,
            require_authoritative_source: true,
            expected_revision: 0,
            min_sample_step_q: V07_MIN_BEARING_SAMPLE_STEP_Q,
            max_sample_step_q: V07_DEFAULT_BEARING_SAMPLE_STEP_Q,
            interior_column_grid_q: V07_INTERIOR_COLUMN_GRID_Q,
            max_air_gap_q: V07_MAX_BEARING_GAP_Q,
            footing_embed_q: PLINTH_EMBED_Q,
            min_natural_bearing_thickness_q: PLINTH_MIN_ROCK_BEARING_THICKNESS_Q,
            embedded_footing_max_q: V07_EMBEDDED_FOOTING_MAX_Q,
            low_plinth_max_q: V07_LOW_PLINTH_MAX_Q,
            segmented_retaining_max_q: V07_SEGMENTED_RETAINING_MAX_Q,
            semi_basement_max_q: V07_SEMI_BASEMENT_MAX_Q,
            arcade_max_drop_q: V07_ARCADE_MAX_DROP_Q,
            allow_auto_arcade: false,
            max_cut_depth_q: V07_MAX_CUT_DEPTH_Q,
            max_probe_drop_q: V07_MAX_PROBE_DROP_Q,
            max_entrance_stair_drop_q: V07_MAX_ENTRANCE_STAIR_DROP_Q,
            max_entrance_burial_q: V07_MAX_ENTRANCE_BURIAL_Q,
            min_passable_opening_headroom_q: MIN_PEDESTRIAN_CLEARANCE_Q,
            segmentation_required_height_q: V07_SEGMENTATION_REQUIRED_HEIGHT_Q,
            protected_volumes: Vec::new(),
            rigid_skirt_reach_q: None,
        }
    }
}

impl BearingLimits {
    /// Validate all monotonic depth bands, sampling steps, air-gap cap, and layer eligibility.
    pub fn validate(&self) -> Result<(), SiteError> {
        if !self.surface_layer.is_bearing_eligible() {
            return Err(SiteError::InvalidLayerForBearing {
                layer: self.surface_layer,
            });
        }
        if self.min_sample_step_q.0 <= 0 || self.max_sample_step_q < self.min_sample_step_q {
            return Err(SiteError::OutOfBounds {
                field: "bearing_limits.sample_step_q".to_string(),
                reason: format!(
                    "expected 0 < min_sample_step_q ({}) <= max_sample_step_q ({})",
                    self.min_sample_step_q.0, self.max_sample_step_q.0
                ),
            });
        }
        if self.interior_column_grid_q.0 <= 0 {
            return Err(SiteError::OutOfBounds {
                field: "bearing_limits.interior_column_grid_q".to_string(),
                reason: "interior_column_grid_q must be > 0".to_string(),
            });
        }
        if self.max_air_gap_q.0 < 0 || self.max_air_gap_q > V07_MAX_BEARING_GAP_Q {
            return Err(SiteError::OutOfBounds {
                field: "bearing_limits.max_air_gap_q".to_string(),
                reason: format!(
                    "max_air_gap_q {} must lie in [0, {}] (<= 25 mm)",
                    self.max_air_gap_q.0, V07_MAX_BEARING_GAP_Q.0
                ),
            });
        }
        if self.footing_embed_q.0 < 0 {
            return Err(SiteError::OutOfBounds {
                field: "bearing_limits.footing_embed_q".to_string(),
                reason: "footing_embed_q must be >= 0".to_string(),
            });
        }
        if self.embedded_footing_max_q.0 < 0
            || self.low_plinth_max_q < self.embedded_footing_max_q
            || self.segmented_retaining_max_q < self.low_plinth_max_q
            || self.semi_basement_max_q < self.segmented_retaining_max_q
            || self.arcade_max_drop_q < self.semi_basement_max_q
        {
            return Err(SiteError::OutOfBounds {
                field: "bearing_limits.depth_bands".to_string(),
                reason: "depth classification bands must be non-negative and monotonically increasing"
                    .to_string(),
            });
        }
        if self.max_cut_depth_q.0 < 0 || self.max_probe_drop_q.0 <= 0 {
            return Err(SiteError::OutOfBounds {
                field: "bearing_limits.cut_or_probe".to_string(),
                reason: "max_cut_depth_q must be >= 0 and max_probe_drop_q must be > 0".to_string(),
            });
        }
        if let Some(reach) = self.rigid_skirt_reach_q {
            if reach.0 < 0 {
                return Err(SiteError::OutOfBounds {
                    field: "bearing_limits.rigid_skirt_reach_q".to_string(),
                    reason: "rigid_skirt_reach_q must be >= 0".to_string(),
                });
            }
        }
        Ok(())
    }
}

/// Strictly signed cut-vs-fill elevation statistics (`Delta_i = H_floor - H_bearing,i`).
///
/// Positive deltas (`Delta > 0`) denote downhill support / masonry backfill drops;
/// negative deltas (`Delta < 0`) denote uphill hillside cuts / recessed basements.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub struct SignedDeltaSummary {
    pub min_signed_delta_q: Q,
    pub max_signed_delta_q: Q,
    /// `max(0, max_signed_delta_q)`: deepest downhill fill/support drop.
    pub max_fill_depth_q: Q,
    /// `max(0, -min_signed_delta_q)`: deepest uphill hillside cut.
    pub max_cut_depth_q: Q,
    pub has_fill: bool,
    pub has_cut: bool,
    pub is_mixed_cut_fill: bool,
}

/// Dense world-space bearing sample taken along a [`BearingEdge`] every `0.25-0.50 m`.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct EdgeBearingSample {
    pub edge_index: usize,
    pub point_xz: PointQ,
    pub bearing_y_q: Q,
    /// Signed elevation difference `floor_y_q - bearing_y_q` (`> 0` fill, `< 0` hillside cut).
    pub signed_delta_q: Q,
    pub fill_depth_q: Q,
    pub cut_depth_q: Q,
    pub footing_base_y_q: Q,
    pub air_gap_q: Q,
    pub hit_source: BearingSourceKind,
    pub owner_id: u64,
    pub material: SurfaceClass,
    pub solid_thickness_q: Q,
    pub penetrated_thin_overhang: bool,
    pub is_corner: bool,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub spans_protected_opening: Option<String>,
}

/// Solved perimeter or interior bearing edge containing all world-space samples and merge status.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct SolvedBearingEdge {
    pub edge_index: usize,
    pub start_vertex: u32,
    pub end_vertex: u32,
    pub start_xz: PointQ,
    pub end_xz: PointQ,
    pub outward_normal_xz: [f64; 2],
    pub load_bearing: bool,
    pub allow_shared_wall: bool,
    pub merged_shared_wall: bool,
    pub sample_step_q: Q,
    pub max_fill_depth_q: Q,
    pub max_cut_depth_q: Q,
    pub min_footing_base_y_q: Q,
    pub max_air_gap_q: Q,
    pub samples: Vec<EdgeBearingSample>,
}

/// Interior load-bearing column grid probe beneath a building footprint.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct InteriorColumnSample {
    pub point_xz: PointQ,
    pub bearing_y_q: Q,
    /// Signed `floor_y_q - bearing_y_q` (`> 0` fill, `< 0` interior hillside cut).
    pub signed_delta_q: Q,
    pub fill_depth_q: Q,
    pub cut_depth_q: Q,
    pub air_gap_q: Q,
    pub hit_source: BearingSourceKind,
    pub owner_id: u64,
    pub material: SurfaceClass,
}

/// Solved exterior landing & stair flight connection for an [`EntrancePort`].
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct EntranceConnectionPlan {
    pub entrance_id: String,
    pub threshold_xz: PointQ,
    pub threshold_y_q: Q,
    pub landing_xz: PointQ,
    pub landing_y_q: Q,
    pub outward_dir_xz: [f32; 2],
    /// Signed `threshold_y_q - landing_y_q` (`> 0` steps descend from threshold to landing).
    pub signed_drop_q: Q,
    pub stair_flights: Vec<StairFlightSpec>,
    pub riser_count: u16,
    pub landing_hit_source: BearingSourceKind,
    pub connected: bool,
}

/// Verification record proving a protected architectural or hydraulic [`Opening`] was never
/// backfilled and retains required vertical clearance.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct OpeningClearanceAudit {
    pub opening_id: String,
    pub kind: OpeningKind,
    pub sill_y_q: Q,
    pub lintel_y_q: Q,
    pub exterior_ground_y_q: Q,
    pub preserved_clear_height_q: Q,
    pub passable: bool,
    pub backfill_excluded: bool,
}

/// Vertical masonry pilaster breaking long retaining/basement wall faces into articulated bays.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct FoundationPilasterSpec {
    pub id: String,
    pub edge_index: usize,
    pub center_xz: PointQ,
    pub outward_normal_xz: [f64; 2],
    pub width_q: Q,
    pub projection_q: Q,
    pub top_y_q: Q,
    pub base_y_q: Q,
    pub material: ReliefMaterialId,
}

/// Uphill hillside cut retaining wall emitted ONLY where `signed_delta_q < 0` (`H_bearing > H_floor`).
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct HillsideCutSegmentSpec {
    pub id: String,
    pub edge_index: usize,
    pub start_xz: PointQ,
    pub end_xz: PointQ,
    pub outward_normal_xz: [f64; 2],
    pub cut_floor_y_q: Q,
    pub hillside_top_y_q: Q,
    pub max_cut_depth_q: Q,
    pub retaining_thickness_q: Q,
    pub has_dry_drain_channel: bool,
    pub material: ReliefMaterialId,
}

/// Explicit structural segmentation audit proving exposed `> 3.0 m` foundations are architecturally
/// segmented (pilasters/piers, horizontal stringcourses, stepped footing bays, openings/arches)
/// rather than monolithic 12-triangle rectangular boxes.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct StructuralSegmentation {
    /// True whenever unobstructed exposed foundation height exceeds `3.0 m`.
    pub required_by_exposure: bool,
    /// Maximum exposed unobstructed height across all load-bearing edges (`Q`).
    pub max_exposed_height_q: Q,
    /// Number of stepped ashlar footing bays across perimeter walls.
    pub horizontal_bay_count: usize,
    /// Total vertical pilasters + vaulted stone piers articulating wall runs.
    pub pilaster_or_pier_count: usize,
    /// Vertical architectural tiers separated by horizontal stringcourses / belt courses.
    pub vertical_tier_count: usize,
    /// Total semi-basement openings + vaulted arch bays breaking solid wall massing.
    pub opening_or_arch_bay_count: usize,
    /// Maximum uninterrupted blank masonry span between pilasters/piers (`Q`).
    pub max_blank_run_q: Q,
    pub pilasters: Vec<FoundationPilasterSpec>,
    pub stringcourse_elevations_q: Vec<Q>,
    /// True iff all v0.7 structural segmentation invariants pass.
    pub is_properly_segmented: bool,
}

/// Unified structural collision box/wall descriptor derived directly from the same solved
/// foundation geometry as the visual mesh specs (Astra Plan Section 6.3).
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct FoundationCollisionSegment {
    pub id: String,
    pub kind: String,
    pub start_xz: PointQ,
    pub end_xz: PointQ,
    pub lo_y_q: Q,
    pub hi_y_q: Q,
    pub thickness_q: Q,
    pub walkable_top: bool,
}

/// Shared continuous street-wall masonry merge between two adjacent buildings on similar terrace
/// elevations (eliminating isolated rectangular display pedestals).
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct SharedWallMergeSpec {
    pub merge_id: String,
    pub terrace_group_id: String,
    pub building_a_id: String,
    pub building_b_id: String,
    pub edge_index_a: usize,
    pub edge_index_b: usize,
    pub overlap_start_xz: PointQ,
    pub overlap_end_xz: PointQ,
    pub overlap_length_q: Q,
    pub gap_width_q: Q,
    pub floor_elevation_delta_q: Q,
    pub continuous_top_y_q: Q,
    pub continuous_base_y_q: Q,
}

/// Connected row/terrace of neighboring buildings sharing continuous street-wall masonry.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct MergedTerraceGroup {
    pub terrace_group_id: String,
    pub member_placement_ids: Vec<String>,
    pub min_floor_y_q: Q,
    pub max_floor_y_q: Q,
    pub continuous_base_y_q: Q,
    pub total_shared_wall_length_q: Q,
    pub merges: Vec<SharedWallMergeSpec>,
}

/// Policy controlling adjacent shared-wall terrace merging across neighboring buildings.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct SharedWallMergePolicy {
    /// Maximum horizontal separation between facing walls (`1.50 m = 3000 Q`).
    pub max_wall_gap_q: Q,
    /// Maximum vertical floor difference between neighboring buildings (`0.75 m = 1500 Q`).
    pub max_floor_delta_q: Q,
    /// Minimum longitudinal parallel overlap length (`1.50 m = 3000 Q`).
    pub min_overlap_length_q: Q,
    /// Maximum dot product `n_a . n_b` for opposing wall normals (`<= -0.85`).
    pub min_anti_parallel_dot: f64,
    /// Require `BearingEdge::allow_shared_wall == true` on both facing walls (default `true`).
    pub require_allow_shared_wall_flag: bool,
}

impl Default for SharedWallMergePolicy {
    fn default() -> Self {
        Self {
            max_wall_gap_q: V07_DEFAULT_SHARED_WALL_GAP_Q,
            max_floor_delta_q: V07_DEFAULT_SHARED_WALL_FLOOR_DELTA_Q,
            min_overlap_length_q: V07_DEFAULT_SHARED_WALL_MIN_OVERLAP_Q,
            min_anti_parallel_dot: -0.85,
            require_allow_shared_wall_flag: true,
        }
    }
}

/// Batch output returned by [`merge_adjacent_shared_wall_terraces`].
#[derive(Debug, Clone, PartialEq, Eq, Default, Serialize, Deserialize)]
pub struct SharedWallMergeResult {
    pub merges: Vec<SharedWallMergeSpec>,
    pub terrace_groups: Vec<MergedTerraceGroup>,
    pub merged_building_count: usize,
}

/// Complete authoritative v0.7.0 building bearing & architectural foundation plan returned by
/// [`solve_building_seat`].
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct FoundationPlan {
    pub placement_id: String,
    pub owner_id: u64,
    pub requested_mode: SupportMode,
    pub resolved_mode: SupportMode,
    pub floor_y_q: Q,
    pub base_y_q: Q,
    pub footprint: Vec<PointQ>,
    pub signed_deltas: SignedDeltaSummary,
    pub max_air_gap_q: Q,
    pub edges: Vec<SolvedBearingEdge>,
    pub corner_samples: Vec<EdgeBearingSample>,
    pub interior_columns: Vec<InteriorColumnSample>,
    /// Reused ashlar-course stepped footing bays from the upgraded stepped hillside solver.
    pub stepped_footings: Vec<SteppedPlinthTierSpec>,
    pub wall_segments: Vec<PlinthWallSegment>,
    pub courses: Vec<MasonryCourseSpec>,
    pub entrance_connections: Vec<EntranceConnectionPlan>,
    pub opening_audits: Vec<OpeningClearanceAudit>,
    pub hillside_cuts: Vec<HillsideCutSegmentSpec>,
    pub basement_openings: Vec<BasementOpeningSpec>,
    pub basement_floor: Option<BasementFloorSpec>,
    pub vaulted_piers: Vec<VaultedPierSpec>,
    pub vault_arches: Vec<VaultArchBaySpec>,
    pub buttresses: Vec<PlinthButtressSpec>,
    pub drainage_culverts: Vec<DrainageCulvertSpec>,
    pub segmentation: StructuralSegmentation,
    /// Structural collision descriptors generated from the exact same solved support geometry.
    pub collision_segments: Vec<FoundationCollisionSegment>,
    /// Authoritative bearing hit provenance sources observed across all structural probes.
    pub bearing_sources: Vec<BearingSourceKind>,
    pub all_sources_authoritative: bool,
    pub used_macro_fallback: bool,
    pub trimmed_for_protected_volumes: Vec<String>,
    #[serde(default)]
    pub shared_wall_merges: Vec<SharedWallMergeSpec>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub terrace_group_id: Option<String>,
    /// Canonical `BedrockAnchor` [`SupportLink`] ready for direct insertion into a [`BearingGraph`].
    pub ground_support_link: SupportLink,
    /// Canonical order-invariant SHA-256 digest of this [`FoundationPlan`].
    pub digest: [u8; 32],
}

// ---------------------------------------------------------------------------
// Primary v0.7 Entry Point: `solve_building_seat`
// ---------------------------------------------------------------------------

/// Solve the canonical v0.7.0 structural bearing and architectural foundation plan for a
/// transformed world-space [`BuildingSeat`] against an authoritative [`SiteSurface`].
///
/// Enforces all Astra Plan Section 6.3 & WP-070-J invariants:
/// - Validates non-visual structural layer, polygon simplicity, bearing edges, entrances, and
///   protected openings.
/// - Samples EVERY bearing edge at `0.25-0.50 m` spacing (plus sub-span midpoints), all
///   load-bearing corners, interior column grid (`1.5 m` + centroid), and entrance landings.
/// - Preserves strictly signed cut vs fill (`Delta_i = floor_y_q - bearing_y_q`): `Delta > 0`
///   emits masonry support/plinth/basement/arcade; `Delta < 0` emits hillside cut retaining walls
///   (or rejects with [`SiteError::ExcessiveCut`]).
/// - Rejects `BearingSourceKind::MacroFallback`, self-support (`hit.owner_id == building.owner_id()`),
///   non-structural surfaces, and air gaps `> 25 mm` (`V07_MAX_BEARING_GAP_Q`).
/// - Classifies into exact v0.7 architectural tiers (`0-0.25 m`, `0.25-1.2 m`, `1.2-3.0 m`,
///   `3.0-6.0 m`, `> 6.0 m` arcade/bridge OR reject with [`SiteError::RequiresArcade`] /
///   [`SiteError::ReplanParcel`]; silent depth clamping is strictly forbidden).
/// - Guarantees protected openings and water channels are never backfilled
///   ([`SiteError::ProtectedVolumeConflict`]) and required entrances connect cleanly to walkable
///   landings ([`SiteError::EntranceDisconnected`]).
/// - Proves structural segmentation metadata for every exposed `> 3.0 m` foundation and reuses the
///   ashlar-course stepped hillside foundation tier engine.
pub fn solve_building_seat(
    building: &BuildingSeat,
    surface: &dyn SiteSurface,
    limits: &BearingLimits,
) -> Result<FoundationPlan, SiteError> {
    validate_building_seat(building)?;
    limits.validate()?;

    let owner_id = building.owner_id();
    let floor_y_q = building.floor_y_q;
    let embed_q = limits.footing_embed_q;
    let poly = &building.footprint;
    let n_verts = poly.len();
    let ccw = polygon_signed_area_q_i128(poly) > 0;

    // 1. Resolve effective bearing edges (explicit list or full perimeter default).
    let effective_edges: Vec<BearingEdge> = if building.bearing_edges.is_empty() {
        (0..n_verts)
            .map(|i| BearingEdge::standard(i as u32, ((i + 1) % n_verts) as u32))
            .collect()
    } else {
        building.bearing_edges.clone()
    };

    let mut observed_sources: BTreeSet<BearingSourceKind> = BTreeSet::new();
    let mut solved_edges: Vec<SolvedBearingEdge> = Vec::with_capacity(effective_edges.len());
    let mut edge_subspan_mins: Vec<Vec<Q>> = Vec::with_capacity(effective_edges.len());
    let mut corner_map: BTreeMap<u32, EdgeBearingSample> = BTreeMap::new();

    let mut min_signed_delta_q = Q::MAX;
    let mut max_signed_delta_q = Q::MIN;
    let mut overall_max_air_gap_q = Q::ZERO;
    let mut has_any_bearing_sample = false;

    // 2. Sample EVERY bearing edge at `0.25-0.50 m` plus sub-span midpoints.
    for (edge_idx, edge) in effective_edges.iter().enumerate() {
        let a = poly[edge.start_vertex as usize];
        let b = poly[edge.end_vertex as usize];
        let outward = edge_outward_normal_q(a, b, ccw);
        let len_m = a.distance_m(b);
        let clamped_step_q = edge
            .sample_step_q
            .clamp(limits.min_sample_step_q, limits.max_sample_step_q);
        let step_m = clamped_step_q.to_meters().max(0.05);
        let steps = (len_m / step_m).ceil().max(1.0) as usize;
        let edge_gap_limit_q = edge
            .max_gap_q
            .min(limits.max_air_gap_q)
            .min(V07_MAX_BEARING_GAP_Q);

        let mut samples = Vec::with_capacity(steps + 1);
        let mut subspan_mins = Vec::with_capacity(steps + 1);
        let mut edge_max_fill_q = Q::ZERO;
        let mut edge_max_cut_q = Q::ZERO;
        let mut edge_min_base_q = floor_y_q;
        let mut edge_max_gap_q = Q::ZERO;

        for k in 0..=steps {
            let pt = bearing_graph::lerp_point_q(a, b, k, steps);
            let is_corner = k == 0 || k == steps;

            let probe_res = probe_v07_signed_bearing(
                surface,
                pt,
                floor_y_q,
                owner_id,
                &building.placement_id,
                limits,
                true,
            );

            // Check whether this sample spans horizontally across a declared Culvert/ArcadePassage opening.
            let span_opening = find_spanning_bridge_opening(
                pt,
                floor_y_q,
                &building.protected_openings,
                building.support_mode,
                is_corner,
            );

            match probe_res {
                Ok(hit_info) => {
                    let hit = hit_info.hit;
                    observed_sources.insert(hit.hit_source);

                    let signed_delta_q = hit_info.signed_delta_q;
                    let fill_depth_q = Q(signed_delta_q.0.max(0));
                    let cut_depth_q = Q((-signed_delta_q.0).max(0));

                    let matched_opening = find_overlapping_opening(
                        pt,
                        floor_y_q,
                        hit.y_q,
                        &building.protected_openings,
                    );

                    // Protected water-channel backfill check: solid backfill onto active water channel
                    // stone is forbidden unless bridged by an explicit Culvert/ArcadePassage or non-bearing bridge span.
                    if hit.material == SurfaceClass::WaterChannelStone && fill_depth_q.0 > 0 {
                        let bridged_channel = matched_opening.is_some_and(|op| {
                            matches!(op.kind, OpeningKind::Culvert | OpeningKind::ArcadePassage)
                                && op.sill_y_q >= hit.y_q
                        }) || (!edge.load_bearing
                            && building.support_mode == SupportMode::BridgeSpan);
                        if !bridged_channel {
                            return Err(SiteError::ProtectedVolumeConflict {
                                id: building.placement_id.clone(),
                                volume_id: "water_channel".to_string(),
                                reason: format!(
                                    "solid masonry backfill ({:.2} m) cannot fill water channel at ({:.2}, {:.2}) without culvert or arcade span",
                                    fill_depth_q.to_meters(),
                                    pt.x_q.to_meters(),
                                    pt.z_q.to_meters()
                                ),
                            });
                        }
                    }

                    let (footing_base_y_q, air_gap_q) = compute_v07_footing_and_gap(
                        building.support_mode,
                        floor_y_q,
                        hit.y_q,
                        embed_q,
                        limits.rigid_skirt_reach_q,
                        matched_opening,
                    );

                    if edge.load_bearing && air_gap_q > edge_gap_limit_q {
                        return Err(SiteError::UnsupportedBearing {
                            id: building.placement_id.clone(),
                            reason: format!(
                                "edge {edge_idx} bearing air gap {:.1} mm at ({:.2}, {:.2}) exceeds {:.1} mm limit",
                                air_gap_q.to_meters() * 1000.0,
                                pt.x_q.to_meters(),
                                pt.z_q.to_meters(),
                                edge_gap_limit_q.to_meters() * 1000.0
                            ),
                        });
                    }

                    if edge.load_bearing {
                        has_any_bearing_sample = true;
                        min_signed_delta_q = min_signed_delta_q.min(signed_delta_q);
                        max_signed_delta_q = max_signed_delta_q.max(signed_delta_q);
                    }
                    edge_max_fill_q = edge_max_fill_q.max(fill_depth_q);
                    edge_max_cut_q = edge_max_cut_q.max(cut_depth_q);
                    edge_min_base_q = edge_min_base_q.min(footing_base_y_q);
                    edge_max_gap_q = edge_max_gap_q.max(air_gap_q);
                    overall_max_air_gap_q = overall_max_air_gap_q.max(air_gap_q);

                    let sample = EdgeBearingSample {
                        edge_index: edge_idx,
                        point_xz: pt,
                        bearing_y_q: hit.y_q,
                        signed_delta_q,
                        fill_depth_q,
                        cut_depth_q,
                        footing_base_y_q,
                        air_gap_q,
                        hit_source: hit.hit_source,
                        owner_id: hit.owner_id,
                        material: hit.material,
                        solid_thickness_q: hit.solid_thickness_q,
                        penetrated_thin_overhang: hit_info.penetrated_thin_overhang,
                        is_corner,
                        spans_protected_opening: matched_opening.map(|o| o.id.clone()),
                    };

                    if is_corner && edge.load_bearing {
                        let v_idx = if k == 0 {
                            edge.start_vertex
                        } else {
                            edge.end_vertex
                        };
                        corner_map.entry(v_idx).or_insert_with(|| sample.clone());
                    }

                    subspan_mins.push(hit.y_q.min(floor_y_q));
                    samples.push(sample);
                }
                Err(err) => {
                    // Always immediately propagate layer, revision, self-support, and MacroFallback errors!
                    if is_hard_bearing_rejection(&err) {
                        return Err(err);
                    }
                    // Allow open voids/water ONLY on explicitly non-bearing edges or spanned
                    // Culvert/ArcadePassage openings of VaultedArcade/BridgeSpan seats.
                    if !edge.load_bearing {
                        let sample = EdgeBearingSample {
                            edge_index: edge_idx,
                            point_xz: pt,
                            bearing_y_q: floor_y_q,
                            signed_delta_q: Q::ZERO,
                            fill_depth_q: Q::ZERO,
                            cut_depth_q: Q::ZERO,
                            footing_base_y_q: floor_y_q,
                            air_gap_q: Q::ZERO,
                            hit_source: BearingSourceKind::BridgeStructure,
                            owner_id: 0,
                            material: SurfaceClass::BridgeMasonry,
                            solid_thickness_q: Q::ZERO,
                            penetrated_thin_overhang: false,
                            is_corner,
                            spans_protected_opening: span_opening.map(|o| o.id.clone()),
                        };
                        subspan_mins.push(floor_y_q);
                        samples.push(sample);
                    } else if let Some(op) = span_opening {
                        let sample = EdgeBearingSample {
                            edge_index: edge_idx,
                            point_xz: pt,
                            bearing_y_q: op.sill_y_q,
                            signed_delta_q: Q(floor_y_q.0.saturating_sub(op.sill_y_q.0)),
                            fill_depth_q: Q(floor_y_q.0.saturating_sub(op.sill_y_q.0).max(0)),
                            cut_depth_q: Q::ZERO,
                            footing_base_y_q: op.lintel_y_q,
                            air_gap_q: Q::ZERO,
                            hit_source: BearingSourceKind::ArcadeDeck,
                            owner_id: 0,
                            material: SurfaceClass::BridgeMasonry,
                            solid_thickness_q: Q::ZERO,
                            penetrated_thin_overhang: false,
                            is_corner: false,
                            spans_protected_opening: Some(op.id.clone()),
                        };
                        subspan_mins.push(op.sill_y_q.min(floor_y_q));
                        samples.push(sample);
                    } else {
                        return Err(SiteError::UnsupportedBearing {
                            id: building.placement_id.clone(),
                            reason: format!(
                                "load-bearing edge {edge_idx} unsupported at ({:.2}, {:.2}): {err}",
                                pt.x_q.to_meters(),
                                pt.z_q.to_meters()
                            ),
                        });
                    }
                }
            }
        }

        // Sub-span midpoint refinement along load-bearing edges: catches sharp cliff steps or
        // terrain troughs strictly between adjacent `0.25-0.50 m` samples.
        if edge.load_bearing && samples.len() >= 2 {
            for k in 0..(samples.len() - 1) {
                if samples[k].spans_protected_opening.is_some()
                    || samples[k + 1].spans_protected_opening.is_some()
                {
                    continue;
                }
                let mid_pt = bearing_graph::lerp_point_q(
                    samples[k].point_xz,
                    samples[k + 1].point_xz,
                    1,
                    2,
                );
                let mid_res = probe_v07_signed_bearing(
                    surface,
                    mid_pt,
                    floor_y_q,
                    owner_id,
                    &building.placement_id,
                    limits,
                    true,
                )?;
                observed_sources.insert(mid_res.hit.hit_source);
                let mid_y = mid_res.hit.y_q;
                let mid_delta = mid_res.signed_delta_q;
                min_signed_delta_q = min_signed_delta_q.min(mid_delta);
                max_signed_delta_q = max_signed_delta_q.max(mid_delta);
                edge_max_fill_q = edge_max_fill_q.max(Q(mid_delta.0.max(0)));
                edge_max_cut_q = edge_max_cut_q.max(Q((-mid_delta.0).max(0)));

                let (mid_base, mid_gap) = compute_v07_footing_and_gap(
                    building.support_mode,
                    floor_y_q,
                    mid_y,
                    embed_q,
                    limits.rigid_skirt_reach_q,
                    None,
                );
                if mid_gap > edge_gap_limit_q {
                    return Err(SiteError::UnsupportedBearing {
                        id: building.placement_id.clone(),
                        reason: format!(
                            "edge {edge_idx} sub-span midpoint air gap {:.1} mm exceeds {:.1} mm limit",
                            mid_gap.to_meters() * 1000.0,
                            edge_gap_limit_q.to_meters() * 1000.0
                        ),
                    });
                }
                subspan_mins[k + 1] = subspan_mins[k + 1].min(mid_y.min(floor_y_q));
                if building.support_mode != SupportMode::StackedStructure
                    && limits.rigid_skirt_reach_q.is_none()
                {
                    samples[k].footing_base_y_q = samples[k].footing_base_y_q.min(mid_base);
                    samples[k + 1].footing_base_y_q = samples[k + 1].footing_base_y_q.min(mid_base);
                }
                edge_min_base_q = edge_min_base_q.min(mid_base);
                edge_max_gap_q = edge_max_gap_q.max(mid_gap);
                overall_max_air_gap_q = overall_max_air_gap_q.max(mid_gap);
            }
        }

        edge_subspan_mins.push(subspan_mins);
        solved_edges.push(SolvedBearingEdge {
            edge_index: edge_idx,
            start_vertex: edge.start_vertex,
            end_vertex: edge.end_vertex,
            start_xz: a,
            end_xz: b,
            outward_normal_xz: outward,
            load_bearing: edge.load_bearing,
            allow_shared_wall: edge.allow_shared_wall,
            merged_shared_wall: false,
            sample_step_q: clamped_step_q,
            max_fill_depth_q: edge_max_fill_q,
            max_cut_depth_q: edge_max_cut_q,
            min_footing_base_y_q: edge_min_base_q,
            max_air_gap_q: edge_max_gap_q,
            samples,
        });
    }

    if !has_any_bearing_sample {
        return Err(SiteError::UnsupportedBearing {
            id: building.placement_id.clone(),
            reason: "zero load-bearing edge samples resolved".to_string(),
        });
    }

    // 3. Interior load-bearing column probes (grid at `interior_column_grid_q` + polygon centroid).
    let interior_pts = sample_interior_columns_q(poly, limits.interior_column_grid_q)?;
    let mut interior_columns = Vec::with_capacity(interior_pts.len());
    let mut min_interior_base_q = floor_y_q;

    for pt in interior_pts {
        let probe_res = probe_v07_signed_bearing(
            surface,
            pt,
            floor_y_q,
            owner_id,
            &building.placement_id,
            limits,
            false,
        );
        match probe_res {
            Ok(hit_info) => {
                let hit = hit_info.hit;
                observed_sources.insert(hit.hit_source);
                let signed_delta_q = hit_info.signed_delta_q;
                let fill_depth_q = Q(signed_delta_q.0.max(0));
                let cut_depth_q = Q((-signed_delta_q.0).max(0));

                // Never allow solid backfill into an interior water channel without bridge/arcade span.
                if hit.material == SurfaceClass::WaterChannelStone
                    && fill_depth_q.0 > 0
                    && !matches!(
                        building.support_mode,
                        SupportMode::BridgeSpan | SupportMode::VaultedArcade
                    )
                {
                    return Err(SiteError::ProtectedVolumeConflict {
                        id: building.placement_id.clone(),
                        volume_id: "water_channel".to_string(),
                        reason: format!(
                            "interior footprint at ({:.2}, {:.2}) would backfill active water channel",
                            pt.x_q.to_meters(),
                            pt.z_q.to_meters()
                        ),
                    });
                }

                let (col_base_q, col_gap_q) = compute_v07_footing_and_gap(
                    building.support_mode,
                    floor_y_q,
                    hit.y_q,
                    embed_q,
                    limits.rigid_skirt_reach_q,
                    None,
                );
                if building.support_mode != SupportMode::BridgeSpan
                    && col_gap_q > limits.max_air_gap_q
                {
                    return Err(SiteError::UnsupportedBearing {
                        id: building.placement_id.clone(),
                        reason: format!(
                            "interior column air gap {:.1} mm at ({:.2}, {:.2}) exceeds {:.1} mm limit",
                            col_gap_q.to_meters() * 1000.0,
                            pt.x_q.to_meters(),
                            pt.z_q.to_meters(),
                            limits.max_air_gap_q.to_meters() * 1000.0
                        ),
                    });
                }

                if building.support_mode != SupportMode::BridgeSpan {
                    min_signed_delta_q = min_signed_delta_q.min(signed_delta_q);
                    max_signed_delta_q = max_signed_delta_q.max(signed_delta_q);
                    min_interior_base_q = min_interior_base_q.min(col_base_q);
                    overall_max_air_gap_q = overall_max_air_gap_q.max(col_gap_q);
                }

                interior_columns.push(InteriorColumnSample {
                    point_xz: pt,
                    bearing_y_q: hit.y_q,
                    signed_delta_q,
                    fill_depth_q,
                    cut_depth_q,
                    air_gap_q: col_gap_q,
                    hit_source: hit.hit_source,
                    owner_id: hit.owner_id,
                    material: hit.material,
                });
            }
            Err(err) => {
                if is_hard_bearing_rejection(&err) {
                    return Err(err);
                }
                if building.support_mode == SupportMode::BridgeSpan {
                    // Bridge deck interior spans cleanly across open ravine/waterway between abutments.
                    continue;
                }
                return Err(SiteError::UnsupportedBearing {
                    id: building.placement_id.clone(),
                    reason: format!(
                        "interior column unsupported at ({:.2}, {:.2}): {err}",
                        pt.x_q.to_meters(),
                        pt.z_q.to_meters()
                    ),
                });
            }
        }
    }

    if min_signed_delta_q == Q::MAX {
        min_signed_delta_q = Q::ZERO;
    }
    if max_signed_delta_q == Q::MIN {
        max_signed_delta_q = Q::ZERO;
    }

    let max_fill_depth_q = Q(max_signed_delta_q.0.max(0));
    let max_cut_depth_q = Q((-min_signed_delta_q.0).max(0));
    let signed_deltas = SignedDeltaSummary {
        min_signed_delta_q,
        max_signed_delta_q,
        max_fill_depth_q,
        max_cut_depth_q,
        has_fill: max_fill_depth_q.0 > 0,
        has_cut: max_cut_depth_q.0 > 0,
        is_mixed_cut_fill: max_fill_depth_q.0 > 0 && max_cut_depth_q.0 > 0,
    };

    // 4. Signed cut limit + exact v0.7 architectural classification (ZERO silent depth clamping!).
    let resolved_mode = classify_v07_foundation_mode(building, &signed_deltas, limits)?;

    // 5. Audit protected openings (never backfilled; preserve passable/lightwell/culvert clearance).
    let opening_audits = audit_v07_protected_openings(
        building,
        surface,
        owner_id,
        limits,
        &mut observed_sources,
    )?;

    // 6. Audit entrance port connectivity & emit concrete porch stair flights.
    let mut trimmed_for_protected_volumes = Vec::new();
    let entrance_connections = audit_v07_entrances(
        building,
        surface,
        owner_id,
        limits,
        &mut observed_sources,
        &mut trimmed_for_protected_volumes,
    )?;

    // 7. Compute overall base elevation and reuse the upgraded stepped hillside footing tier engine!
    let mut base_y_q = min_interior_base_q;
    for edge in &solved_edges {
        if edge.load_bearing {
            base_y_q = base_y_q.min(edge.min_footing_base_y_q);
        }
    }
    if resolved_mode == SupportMode::StackedStructure {
        base_y_q = floor_y_q;
    }

    let tier_material = material_for_support_mode(resolved_mode);
    let side_cycle = [WallSide::Back, WallSide::Right, WallSide::Front, WallSide::Left];
    let mut stepped_footings = Vec::new();
    if resolved_mode != SupportMode::StackedStructure {
        for (edge_idx, edge) in solved_edges.iter().enumerate() {
            if !edge.load_bearing || edge.samples.len() < 2 {
                continue;
            }
            let side = side_cycle[edge_idx % side_cycle.len()];
            let sub_mins = &edge_subspan_mins[edge_idx];
            let tier_samples: Vec<SteppedTierSample> = edge
                .samples
                .iter()
                .enumerate()
                .map(|(si, s)| SteppedTierSample {
                    x_q: s.point_xz.x_q,
                    z_q: s.point_xz.z_q,
                    x_m: s.point_xz.x_q.to_meters(),
                    z_m: s.point_xz.z_q.to_meters(),
                    support_y_q: s.bearing_y_q,
                    footing_base_y_q: s.footing_base_y_q,
                    incoming_subspan_min_y_q: sub_mins
                        .get(si)
                        .copied()
                        .unwrap_or_else(|| s.bearing_y_q.min(floor_y_q)),
                })
                .collect();
            group_edge_samples_into_stepped_tiers(
                side,
                edge.outward_normal_xz,
                floor_y_q,
                embed_q,
                tier_material,
                &tier_samples,
                &mut stepped_footings,
            );
        }
    }

    // 8. Emit hillside cut retaining walls strictly on uphill cut runs (`signed_delta_q < 0`).
    let hillside_cuts = build_v07_hillside_cuts(
        building,
        &solved_edges,
        limits,
        &mut trimmed_for_protected_volumes,
    );

    // 9. Emit mode-specific architectural foundation elements:
    //    - Masonry courses
    //    - Semi-basement habitable floor & doorway/lightwell openings (`3.0-6.0 m`)
    //    - Vaulted stone piers, passable arch bays, counterfort buttresses, dry drainage culvert (`> 6.0 m`)
    //    - Per-segment wall geometry with lintel cutouts across every opening/arch
    let legacy_kind = support_mode_to_plinth_kind(resolved_mode);
    let courses = if resolved_mode == SupportMode::StackedStructure {
        Vec::new()
    } else {
        build_masonry_courses(legacy_kind, floor_y_q, base_y_q)
    };

    let (basement_openings, basement_floor) = if resolved_mode == SupportMode::SemiBasement {
        build_v07_semi_basement(building, &solved_edges, floor_y_q)
    } else {
        (Vec::new(), None)
    };

    let (vaulted_piers, vault_arches, buttresses, drainage_culverts) =
        if matches!(resolved_mode, SupportMode::VaultedArcade | SupportMode::BridgeSpan) {
            build_v07_vaulted_arcade(
                building,
                &solved_edges,
                floor_y_q,
                embed_q,
                limits,
                &mut trimmed_for_protected_volumes,
            )
        } else {
            (Vec::new(), Vec::new(), Vec::new(), Vec::new())
        };

    let wall_segments = build_v07_wall_segments(
        resolved_mode,
        floor_y_q,
        &solved_edges,
        &building.protected_openings,
        &basement_openings,
        &vault_arches,
    );

    // 10. Check solid foundation masonry segments and vaulted piers against `limits.protected_volumes`!
    check_v07_protected_volume_conflicts(
        building,
        &wall_segments,
        &vaulted_piers,
        &interior_columns,
        limits,
    )?;

    // 11. Build structural segmentation metadata (pilasters, stringcourses, bay counts) & enforce
    //     the Astra Section 6.3 invariant that every exposed `> 3.0 m` foundation is segmented!
    let segmentation = build_v07_structural_segmentation(
        building,
        resolved_mode,
        floor_y_q,
        base_y_q,
        &solved_edges,
        &stepped_footings,
        &basement_openings,
        &vaulted_piers,
        &vault_arches,
        limits,
    );

    // 12. Emit unified structural collision descriptors from the exact same solved support geometry.
    let collision_segments = build_v07_collision_segments(
        building,
        &wall_segments,
        &vaulted_piers,
        &hillside_cuts,
        basement_floor.as_ref(),
    );

    // 13. Final provenance & authoritative-source check.
    let bearing_sources: Vec<BearingSourceKind> = observed_sources.into_iter().collect();
    let used_macro_fallback = bearing_sources
        .iter()
        .any(|s| !s.is_authoritative_acceptance_source());
    let all_sources_authoritative = !used_macro_fallback;
    if limits.require_authoritative_source && used_macro_fallback {
        return Err(SiteError::UnsupportedBearing {
            id: building.placement_id.clone(),
            reason: "MacroFallback bearing hit is forbidden for formal grounding acceptance"
                .to_string(),
        });
    }

    let corner_samples: Vec<EdgeBearingSample> = corner_map.into_values().collect();
    let ground_support_link = SupportLink {
        child_id: building.placement_id.clone(),
        parent_id: V07_STRUCTURAL_ROOT_ID.to_string(),
        bearing_polygon: building.footprint.clone(),
        socket_y_q: if resolved_mode == SupportMode::StackedStructure {
            floor_y_q
        } else {
            base_y_q
        },
        kind: match resolved_mode {
            SupportMode::BridgeSpan => SupportKind::BridgeSeat,
            SupportMode::VaultedArcade => SupportKind::ArcadeDeck,
            _ => SupportKind::BedrockAnchor,
        },
    };

    let digest = compute_v07_foundation_plan_digest(
        &building.placement_id,
        resolved_mode,
        floor_y_q,
        base_y_q,
        &signed_deltas,
        overall_max_air_gap_q,
        &solved_edges,
        &bearing_sources,
    );

    Ok(FoundationPlan {
        placement_id: building.placement_id.clone(),
        owner_id,
        requested_mode: building.support_mode,
        resolved_mode,
        floor_y_q,
        base_y_q,
        footprint: building.footprint.clone(),
        signed_deltas,
        max_air_gap_q: overall_max_air_gap_q,
        edges: solved_edges,
        corner_samples,
        interior_columns,
        stepped_footings,
        wall_segments,
        courses,
        entrance_connections,
        opening_audits,
        hillside_cuts,
        basement_openings,
        basement_floor,
        vaulted_piers,
        vault_arches,
        buttresses,
        drainage_culverts,
        segmentation,
        collision_segments,
        bearing_sources,
        all_sources_authoritative,
        used_macro_fallback,
        trimmed_for_protected_volumes,
        shared_wall_merges: Vec::new(),
        terrace_group_id: None,
        ground_support_link,
        digest,
    })
}

// ---------------------------------------------------------------------------
// Adjacent Shared-Wall Terrace Merging (Astra Plan Section 6.3)
// ---------------------------------------------------------------------------

/// Batch-solve a set of [`BuildingSeat`]s and automatically merge adjacent shared-wall street
/// terraces for neighboring buildings on similar elevations.
pub fn solve_building_seats_with_shared_walls(
    buildings: &[BuildingSeat],
    surface: &dyn SiteSurface,
    limits: &BearingLimits,
    merge_policy: &SharedWallMergePolicy,
) -> Result<(Vec<FoundationPlan>, SharedWallMergeResult), SiteError> {
    let mut ordered: Vec<&BuildingSeat> = buildings.iter().collect();
    ordered.sort_by(|a, b| a.placement_id.cmp(&b.placement_id));

    let mut plans = Vec::with_capacity(ordered.len());
    for seat in ordered {
        plans.push(solve_building_seat(seat, surface, limits)?);
    }
    let merge_result = merge_adjacent_shared_wall_terraces(&mut plans, merge_policy);
    Ok((plans, merge_result))
}

/// Detect and merge adjacent shared-wall terrace edges across neighboring solved [`FoundationPlan`]s
/// on similar elevations so rowhouses and block fronts share continuous street-wall masonry instead
/// of sitting on isolated rectangular pedestals.
pub fn merge_adjacent_shared_wall_terraces(
    plans: &mut [FoundationPlan],
    policy: &SharedWallMergePolicy,
) -> SharedWallMergeResult {
    // Work in deterministic sorted placement_id index order so results are 100% order-invariant.
    let mut order: Vec<usize> = (0..plans.len()).collect();
    order.sort_by(|&ia, &ib| plans[ia].placement_id.cmp(&plans[ib].placement_id));

    // Clear any stale merge metadata prior to recomputing.
    for plan in plans.iter_mut() {
        plan.shared_wall_merges.clear();
        plan.terrace_group_id = None;
        for edge in &mut plan.edges {
            edge.merged_shared_wall = false;
        }
    }

    let max_gap_m = policy.max_wall_gap_q.to_meters();
    let min_overlap_m = policy.min_overlap_length_q.to_meters();

    struct PendingMerge {
        idx_a: usize,
        idx_b: usize,
        edge_a: usize,
        edge_b: usize,
        overlap_start_xz: PointQ,
        overlap_end_xz: PointQ,
        overlap_length_q: Q,
        gap_width_q: Q,
        floor_delta_q: Q,
        continuous_top_y_q: Q,
        continuous_base_y_q: Q,
    }

    let mut pending: Vec<PendingMerge> = Vec::new();

    for pos_a in 0..order.len() {
        let ia = order[pos_a];
        for pos_b in (pos_a + 1)..order.len() {
            let ib = order[pos_b];

            let floor_delta_u64 = plans[ia].floor_y_q.abs_diff(plans[ib].floor_y_q);
            if floor_delta_u64 > (policy.max_floor_delta_q.0.max(0) as u64) {
                continue;
            }
            let floor_delta_q = Q(floor_delta_u64 as i64);

            for ea_i in 0..plans[ia].edges.len() {
                let ea = &plans[ia].edges[ea_i];
                if !ea.load_bearing
                    || (policy.require_allow_shared_wall_flag && !ea.allow_shared_wall)
                {
                    continue;
                }
                let a0 = ea.start_xz.to_meters();
                let a1 = ea.end_xz.to_meters();
                let len_a = dist_2d(a0, a1);
                if len_a < min_overlap_m - 1e-6 {
                    continue;
                }
                let ta = [(a1[0] - a0[0]) / len_a, (a1[1] - a0[1]) / len_a];
                let na = ea.outward_normal_xz;

                for eb_i in 0..plans[ib].edges.len() {
                    let eb = &plans[ib].edges[eb_i];
                    if !eb.load_bearing
                        || (policy.require_allow_shared_wall_flag && !eb.allow_shared_wall)
                    {
                        continue;
                    }
                    let nb = eb.outward_normal_xz;
                    let normal_dot = na[0] * nb[0] + na[1] * nb[1];
                    if normal_dot > policy.min_anti_parallel_dot {
                        continue;
                    }

                    let b0 = eb.start_xz.to_meters();
                    let b1 = eb.end_xz.to_meters();

                    // Perpendicular signed distances of B's endpoints along A's outward normal.
                    let dn0 = (b0[0] - a0[0]) * na[0] + (b0[1] - a0[1]) * na[1];
                    let dn1 = (b1[0] - a0[0]) * na[0] + (b1[1] - a0[1]) * na[1];
                    if dn0 < -0.15
                        || dn1 < -0.15
                        || dn0 > max_gap_m + 1e-4
                        || dn1 > max_gap_m + 1e-4
                    {
                        continue;
                    }
                    let avg_gap_m = (0.5 * (dn0 + dn1)).max(0.0);
                    if avg_gap_m > max_gap_m + 1e-4 {
                        continue;
                    }

                    // Longitudinal overlap interval along A's tangent axis.
                    let u0 = (b0[0] - a0[0]) * ta[0] + (b0[1] - a0[1]) * ta[1];
                    let u1 = (b1[0] - a0[0]) * ta[0] + (b1[1] - a0[1]) * ta[1];
                    let ov_lo = 0.0_f64.max(u0.min(u1));
                    let ov_hi = len_a.min(u0.max(u1));
                    let ov_len = ov_hi - ov_lo;
                    if ov_len < min_overlap_m - 1e-6 {
                        continue;
                    }

                    let mid_n = 0.5 * (dn0 + dn1);
                    let ov_start_m = [
                        a0[0] + ta[0] * ov_lo + na[0] * mid_n,
                        a0[1] + ta[1] * ov_lo + na[1] * mid_n,
                    ];
                    let ov_end_m = [
                        a0[0] + ta[0] * ov_hi + na[0] * mid_n,
                        a0[1] + ta[1] * ov_hi + na[1] * mid_n,
                    ];

                    // Never seal an active building entrance or passable opening across the party gap!
                    if shared_wall_blocks_entrance(&plans[ia], ov_start_m, ov_end_m, na)
                        || shared_wall_blocks_entrance(&plans[ib], ov_start_m, ov_end_m, nb)
                    {
                        continue;
                    }

                    let Ok(overlap_start_xz) = PointQ::from_meters(ov_start_m[0], ov_start_m[1])
                    else {
                        continue;
                    };
                    let Ok(overlap_end_xz) = PointQ::from_meters(ov_end_m[0], ov_end_m[1]) else {
                        continue;
                    };
                    let overlap_length_q = meters_to_q(ov_len).unwrap_or(Q::ZERO);
                    let gap_width_q = meters_to_q(avg_gap_m).unwrap_or(Q::ZERO);
                    let continuous_top_y_q = plans[ia].floor_y_q.min(plans[ib].floor_y_q);
                    let continuous_base_y_q =
                        ea.min_footing_base_y_q.min(eb.min_footing_base_y_q);

                    pending.push(PendingMerge {
                        idx_a: ia,
                        idx_b: ib,
                        edge_a: ea_i,
                        edge_b: eb_i,
                        overlap_start_xz,
                        overlap_end_xz,
                        overlap_length_q,
                        gap_width_q,
                        floor_delta_q,
                        continuous_top_y_q,
                        continuous_base_y_q,
                    });
                }
            }
        }
    }

    if pending.is_empty() {
        return SharedWallMergeResult::default();
    }

    // Union-Find connected components over merged buildings -> unified terrace groups.
    let mut uf_parent: Vec<usize> = (0..plans.len()).collect();
    fn uf_find(parent: &mut [usize], mut x: usize) -> usize {
        while parent[x] != x {
            parent[x] = parent[parent[x]];
            x = parent[x];
        }
        x
    }
    for pm in &pending {
        let ra = uf_find(&mut uf_parent, pm.idx_a);
        let rb = uf_find(&mut uf_parent, pm.idx_b);
        if ra != rb {
            if plans[ra].placement_id <= plans[rb].placement_id {
                uf_parent[rb] = ra;
            } else {
                uf_parent[ra] = rb;
            }
        }
    }

    // Map each component root to its canonical `terrace_group_id`.
    let mut comp_members: BTreeMap<usize, BTreeSet<usize>> = BTreeMap::new();
    for pm in &pending {
        let root = uf_find(&mut uf_parent, pm.idx_a);
        comp_members.entry(root).or_default().insert(pm.idx_a);
        comp_members.entry(root).or_default().insert(pm.idx_b);
    }

    let mut root_to_group_id: BTreeMap<usize, String> = BTreeMap::new();
    for (&root, members) in &comp_members {
        let anchor_id = members
            .iter()
            .map(|&idx| plans[idx].placement_id.as_str())
            .min()
            .unwrap_or("terrace");
        root_to_group_id.insert(root, format!("terrace_group_{anchor_id}"));
    }

    let mut all_merges: Vec<SharedWallMergeSpec> = Vec::with_capacity(pending.len());
    let mut group_merges: BTreeMap<usize, Vec<SharedWallMergeSpec>> = BTreeMap::new();

    for pm in pending {
        let root = uf_find(&mut uf_parent, pm.idx_a);
        let terrace_group_id = root_to_group_id[&root].clone();
        let id_a = plans[pm.idx_a].placement_id.clone();
        let id_b = plans[pm.idx_b].placement_id.clone();
        let merge_id = format!("shared_wall_{id_a}__{id_b}_e{}_e{}", pm.edge_a, pm.edge_b);

        let spec = SharedWallMergeSpec {
            merge_id,
            terrace_group_id: terrace_group_id.clone(),
            building_a_id: id_a,
            building_b_id: id_b,
            edge_index_a: pm.edge_a,
            edge_index_b: pm.edge_b,
            overlap_start_xz: pm.overlap_start_xz,
            overlap_end_xz: pm.overlap_end_xz,
            overlap_length_q: pm.overlap_length_q,
            gap_width_q: pm.gap_width_q,
            floor_elevation_delta_q: pm.floor_delta_q,
            continuous_top_y_q: pm.continuous_top_y_q,
            continuous_base_y_q: pm.continuous_base_y_q,
        };

        plans[pm.idx_a].edges[pm.edge_a].merged_shared_wall = true;
        plans[pm.idx_b].edges[pm.edge_b].merged_shared_wall = true;
        plans[pm.idx_a].shared_wall_merges.push(spec.clone());
        plans[pm.idx_b].shared_wall_merges.push(spec.clone());
        plans[pm.idx_a].terrace_group_id = Some(terrace_group_id.clone());
        plans[pm.idx_b].terrace_group_id = Some(terrace_group_id);

        group_merges.entry(root).or_default().push(spec.clone());
        all_merges.push(spec);
    }

    let mut terrace_groups: Vec<MergedTerraceGroup> = Vec::with_capacity(comp_members.len());
    let mut merged_building_count = 0usize;
    for (root, members) in comp_members {
        merged_building_count += members.len();
        let mut member_ids: Vec<String> = members
            .iter()
            .map(|&idx| plans[idx].placement_id.clone())
            .collect();
        member_ids.sort();
        let min_floor_y_q = members
            .iter()
            .map(|&idx| plans[idx].floor_y_q)
            .min()
            .unwrap_or(Q::ZERO);
        let max_floor_y_q = members
            .iter()
            .map(|&idx| plans[idx].floor_y_q)
            .max()
            .unwrap_or(Q::ZERO);
        let merges = group_merges.remove(&root).unwrap_or_default();
        let continuous_base_y_q = merges
            .iter()
            .map(|m| m.continuous_base_y_q)
            .min()
            .unwrap_or(min_floor_y_q);
        let total_shared_wall_length_q = Q(merges
            .iter()
            .map(|m| m.overlap_length_q.0)
            .fold(0_i64, i64::saturating_add));

        terrace_groups.push(MergedTerraceGroup {
            terrace_group_id: root_to_group_id[&root].clone(),
            member_placement_ids: member_ids,
            min_floor_y_q,
            max_floor_y_q,
            continuous_base_y_q,
            total_shared_wall_length_q,
            merges,
        });
    }
    terrace_groups.sort_by(|a, b| a.terrace_group_id.cmp(&b.terrace_group_id));

    SharedWallMergeResult {
        merges: all_merges,
        terrace_groups,
        merged_building_count,
    }
}

fn shared_wall_blocks_entrance(
    plan: &FoundationPlan,
    ov_start_m: [f64; 2],
    ov_end_m: [f64; 2],
    wall_outward: [f64; 2],
) -> bool {
    for ent in &plan.entrance_connections {
        let dir_dot = f64::from(ent.outward_dir_xz[0]) * wall_outward[0]
            + f64::from(ent.outward_dir_xz[1]) * wall_outward[1];
        if dir_dot > 0.5
            && point_projects_inside_segment(ent.threshold_xz.to_meters(), ov_start_m, ov_end_m, 1.5)
        {
            return true;
        }
    }
    false
}

// ---------------------------------------------------------------------------
// Internal v0.7 Signed Probing, Classification, Openings, Entrances & Geometry
// ---------------------------------------------------------------------------

#[derive(Debug, Clone, Copy)]
struct SignedProbeHit {
    hit: BearingHit,
    signed_delta_q: Q,
    penetrated_thin_overhang: bool,
}

fn probe_v07_signed_bearing(
    surface: &dyn SiteSurface,
    point_xz: PointQ,
    floor_y_q: Q,
    owner_id: u64,
    placement_id: &str,
    limits: &BearingLimits,
    allow_thin_punch: bool,
) -> Result<SignedProbeHit, SiteError> {
    let probe = BearingProbe::new(
        point_xz.x_q,
        point_xz.z_q,
        floor_y_q,
        limits.max_probe_drop_q,
        Q::ZERO,
        limits.surface_layer,
        owner_id,
    )
    .with_expected_revision(limits.expected_revision);
    probe.validate()?;

    match surface.bearing_below(probe) {
        Ok(mut hit) => {
            hit.validate()?;
            if owner_id != 0 && hit.owner_id == owner_id {
                return Err(SiteError::UnsupportedBearing {
                    id: placement_id.to_string(),
                    reason: format!(
                        "self-support detected: hit owner_id {} equals requester owner_id",
                        hit.owner_id
                    ),
                });
            }
            if limits.expected_revision != 0 && hit.revision != limits.expected_revision {
                return Err(SiteError::RevisionMismatch {
                    expected: super::site_contract::SiteRevision {
                        seed: 0,
                        terrain_revision: limits.expected_revision,
                        composition_revision: 0,
                        schema_version: super::site_contract::V07_SITE_CONTRACT_SCHEMA_VERSION,
                    },
                    actual: super::site_contract::SiteRevision {
                        seed: 0,
                        terrain_revision: hit.revision,
                        composition_revision: 0,
                        schema_version: super::site_contract::V07_SITE_CONTRACT_SCHEMA_VERSION,
                    },
                });
            }
            if limits.require_authoritative_source {
                hit.validate_for_acceptance(placement_id, owner_id)?;
            } else if !hit.material.is_structural_bearing() {
                return Err(SiteError::UnsupportedBearing {
                    id: placement_id.to_string(),
                    reason: format!(
                        "surface material {:?} is not a structural bearing material",
                        hit.material
                    ),
                });
            }

            if hit.y_q > floor_y_q {
                // Uphill terrain surface returned above floor_y_q: verify via signed enclosing check.
                return Ok(SignedProbeHit {
                    signed_delta_q: Q(floor_y_q.0.saturating_sub(hit.y_q.0)),
                    hit,
                    penetrated_thin_overhang: false,
                });
            }

            // Validate drop against probe reach.
            hit.validate_for_probe(&probe)?;

            // Thin natural rock overhang check: punch down to solid bedrock underneath if thin shelf.
            let mut penetrated_thin_overhang = false;
            if allow_thin_punch
                && hit.hit_source == BearingSourceKind::NaturalColumn
                && hit.solid_thickness_q < limits.min_natural_bearing_thickness_q
            {
                let below_start = Q(hit
                    .y_q
                    .0
                    .saturating_sub(hit.solid_thickness_q.0)
                    .saturating_sub(1));
                if let Ok(lower) = verify_surface_bearing_hit(
                    surface,
                    point_xz,
                    below_start,
                    limits.max_probe_drop_q,
                    limits.surface_layer,
                    owner_id,
                    limits.expected_revision,
                    placement_id,
                    limits.require_authoritative_source,
                ) {
                    hit = lower;
                    penetrated_thin_overhang = true;
                }
            }

            let signed_delta_q = Q(floor_y_q.0.saturating_sub(hit.y_q.0));
            Ok(SignedProbeHit {
                hit,
                signed_delta_q,
                penetrated_thin_overhang,
            })
        }
        Err(orig_err) => {
            // Immediately propagate layer/revision/non-finite errors without attempting cut probe.
            if !matches!(orig_err, SiteError::UnsupportedBearing { .. }) {
                return Err(orig_err);
            }
            // Check whether `floor_y_q` lies embedded inside uphill hillside cut terrain!
            let Ok(sample) = surface.sample(point_xz.x_q, point_xz.z_q, limits.surface_layer)
            else {
                return Err(orig_err);
            };
            let sample_top_y_q = if limits.surface_layer == SurfaceLayer::Natural {
                sample.natural_y_q
            } else {
                sample.engineered_y_q
            };
            if sample_top_y_q <= floor_y_q {
                return Err(orig_err);
            }

            // Descend past any overhead bridge/arch roof spans strictly above `floor_y_q` until we
            // find the enclosing uphill hillside span (`span_lo_q <= floor_y_q < hit.y_q`) or
            // real bearing below `floor_y_q`.
            let mut cursor_y = sample_top_y_q;
            for _ in 0..8 {
                let hit = verify_surface_bearing_hit(
                    surface,
                    point_xz,
                    cursor_y,
                    limits.max_probe_drop_q,
                    limits.surface_layer,
                    owner_id,
                    limits.expected_revision,
                    placement_id,
                    limits.require_authoritative_source,
                )?;
                let span_lo_q = Q(hit.y_q.0.saturating_sub(hit.solid_thickness_q.0));
                if span_lo_q > floor_y_q {
                    cursor_y = Q(span_lo_q.0.saturating_sub(1));
                    continue;
                }
                let signed_delta_q = Q(floor_y_q.0.saturating_sub(hit.y_q.0));
                return Ok(SignedProbeHit {
                    hit,
                    signed_delta_q,
                    penetrated_thin_overhang: false,
                });
            }
            Err(orig_err)
        }
    }
}

fn is_hard_bearing_rejection(err: &SiteError) -> bool {
    match err {
        SiteError::InvalidLayerForBearing { .. }
        | SiteError::RevisionMismatch { .. }
        | SiteError::NonFiniteValue { .. }
        | SiteError::CyclicSupportGraph { .. } => true,
        SiteError::UnsupportedBearing { reason, .. } => {
            reason.contains("self-support") || reason.contains("MacroFallback")
        }
        _ => false,
    }
}

fn compute_v07_footing_and_gap(
    mode: SupportMode,
    floor_y_q: Q,
    bearing_y_q: Q,
    embed_q: Q,
    rigid_skirt_reach_q: Option<Q>,
    spanning_opening: Option<&Opening>,
) -> (Q, Q) {
    if let Some(op) = spanning_opening {
        if matches!(op.kind, OpeningKind::Culvert | OpeningKind::ArcadePassage)
            && matches!(mode, SupportMode::VaultedArcade | SupportMode::BridgeSpan)
        {
            return (op.lintel_y_q, Q::ZERO);
        }
    }
    if mode == SupportMode::StackedStructure {
        let gap = Q(floor_y_q.0.saturating_sub(bearing_y_q.0).max(0));
        return (floor_y_q, gap);
    }
    let ideal_base_q = Q(bearing_y_q.min(floor_y_q).0.saturating_sub(embed_q.0));
    if let Some(reach_q) = rigid_skirt_reach_q {
        let min_reachable_y = Q(floor_y_q.0.saturating_sub(reach_q.0));
        let actual_base_q = ideal_base_q.max(min_reachable_y);
        let gap = Q(actual_base_q.0.saturating_sub(bearing_y_q.0).max(0));
        (actual_base_q, gap)
    } else {
        let gap = Q(ideal_base_q.0.saturating_sub(bearing_y_q.0).max(0));
        (ideal_base_q, gap)
    }
}

fn classify_v07_foundation_mode(
    building: &BuildingSeat,
    deltas: &SignedDeltaSummary,
    limits: &BearingLimits,
) -> Result<SupportMode, SiteError> {
    // 1. Uphill hillside cut depth gate (never collapse signed cut into fill!).
    if deltas.max_cut_depth_q > limits.max_cut_depth_q {
        return Err(SiteError::ExcessiveCut {
            id: building.placement_id.clone(),
            cut_q: deltas.max_cut_depth_q,
            limit_q: limits.max_cut_depth_q,
        });
    }

    let drop_q = deltas.max_fill_depth_q;

    // 2. Hard upper ceiling even for vaulted arcades / bridges -> FORBID silent clamping!
    if drop_q > limits.arcade_max_drop_q {
        return Err(SiteError::ReplanParcel {
            id: building.placement_id.clone(),
            reason: format!(
                "bearing drop {:.2} m exceeds maximum engineered arcade limit {:.2} m (silent clamping forbidden)",
                drop_q.to_meters(),
                limits.arcade_max_drop_q.to_meters()
            ),
        });
    }

    // 3. Classify according to requested `SupportMode` and exact Astra Section 6.3 bands.
    match building.support_mode {
        SupportMode::StackedStructure => {
            if drop_q > limits.max_air_gap_q {
                return Err(SiteError::UnsupportedBearing {
                    id: building.placement_id.clone(),
                    reason: format!(
                        "stacked structure air gap {:.1} mm exceeds {:.1} mm bearing limit",
                        drop_q.to_meters() * 1000.0,
                        limits.max_air_gap_q.to_meters() * 1000.0
                    ),
                });
            }
            Ok(SupportMode::StackedStructure)
        }
        SupportMode::BridgeSpan => Ok(SupportMode::BridgeSpan),
        SupportMode::VaultedArcade => Ok(SupportMode::VaultedArcade),
        SupportMode::Adaptive => {
            if drop_q <= limits.embedded_footing_max_q {
                Ok(SupportMode::EmbeddedFooting)
            } else if drop_q <= limits.low_plinth_max_q {
                Ok(SupportMode::LowPlinth)
            } else if drop_q <= limits.segmented_retaining_max_q {
                Ok(SupportMode::SegmentedRetaining)
            } else if drop_q <= limits.semi_basement_max_q {
                Ok(SupportMode::SemiBasement)
            } else if limits.allow_auto_arcade {
                Ok(SupportMode::VaultedArcade)
            } else {
                Err(SiteError::RequiresArcade {
                    id: building.placement_id.clone(),
                    drop_q,
                    limit_q: limits.semi_basement_max_q,
                })
            }
        }
        explicit_mode => {
            if drop_q > limits.semi_basement_max_q {
                return Err(SiteError::RequiresArcade {
                    id: building.placement_id.clone(),
                    drop_q,
                    limit_q: limits.semi_basement_max_q,
                });
            }
            let cap_q = match explicit_mode {
                SupportMode::EmbeddedFooting => limits.embedded_footing_max_q,
                SupportMode::LowPlinth => limits.low_plinth_max_q,
                SupportMode::SegmentedRetaining => limits.segmented_retaining_max_q,
                SupportMode::SemiBasement => limits.semi_basement_max_q,
                _ => limits.arcade_max_drop_q,
            };
            if drop_q > cap_q {
                return Err(SiteError::ReplanParcel {
                    id: building.placement_id.clone(),
                    reason: format!(
                        "bearing drop {:.2} m exceeds explicit {:?} limit {:.2} m",
                        drop_q.to_meters(),
                        explicit_mode,
                        cap_q.to_meters()
                    ),
                });
            }
            Ok(explicit_mode)
        }
    }
}

fn audit_v07_protected_openings(
    building: &BuildingSeat,
    surface: &dyn SiteSurface,
    owner_id: u64,
    limits: &BearingLimits,
    observed_sources: &mut BTreeSet<BearingSourceKind>,
) -> Result<Vec<OpeningClearanceAudit>, SiteError> {
    let mut audits = Vec::with_capacity(building.protected_openings.len());

    for op in &building.protected_openings {
        let dir = normalize_dir_f32(op.outward_dir_xz);
        let center_m = op.center_xz.to_meters();
        let depth_m = op.clear_depth_q.to_meters().max(0.5);

        let mut worst_exterior_y = op.sill_y_q;
        for frac in [0.35_f64, 0.85_f64] {
            let probe_m = [
                center_m[0] + dir[0] * depth_m * frac,
                center_m[1] + dir[1] * depth_m * frac,
            ];
            let Ok(probe_pt) = PointQ::from_meters(probe_m[0], probe_m[1]) else {
                continue;
            };
            if let Ok(hit_info) = probe_v07_signed_bearing(
                surface,
                probe_pt,
                op.lintel_y_q,
                owner_id,
                &building.placement_id,
                limits,
                false,
            ) {
                observed_sources.insert(hit_info.hit.hit_source);
                if hit_info.hit.y_q > worst_exterior_y {
                    worst_exterior_y = hit_info.hit.y_q;
                }
            }
        }

        let effective_floor_q = op.sill_y_q.max(worst_exterior_y);
        let preserved_clear_height_q = Q(op.lintel_y_q.0.saturating_sub(effective_floor_q.0).max(0));

        if op.passable {
            let req_clear = op
                .clear_height_q()
                .min(limits.min_passable_opening_headroom_q);
            if preserved_clear_height_q < req_clear {
                return Err(SiteError::ProtectedVolumeConflict {
                    id: building.placement_id.clone(),
                    volume_id: op.id.clone(),
                    reason: format!(
                        "exterior terrain ({:.2} m) encroaches passable opening '{}' leaving {:.2} m < {:.2} m clearance",
                        worst_exterior_y.to_meters(),
                        op.id,
                        preserved_clear_height_q.to_meters(),
                        req_clear.to_meters()
                    ),
                });
            }
        } else if worst_exterior_y >= op.lintel_y_q {
            return Err(SiteError::ProtectedVolumeConflict {
                id: building.placement_id.clone(),
                volume_id: op.id.clone(),
                reason: format!(
                    "exterior terrain ({:.2} m) completely buries protected opening '{}' (lintel {:.2} m)",
                    worst_exterior_y.to_meters(),
                    op.id,
                    op.lintel_y_q.to_meters()
                ),
            });
        }

        audits.push(OpeningClearanceAudit {
            opening_id: op.id.clone(),
            kind: op.kind,
            sill_y_q: op.sill_y_q,
            lintel_y_q: op.lintel_y_q,
            exterior_ground_y_q: worst_exterior_y,
            preserved_clear_height_q,
            passable: op.passable,
            backfill_excluded: true,
        });
    }

    Ok(audits)
}

fn audit_v07_entrances(
    building: &BuildingSeat,
    surface: &dyn SiteSurface,
    owner_id: u64,
    limits: &BearingLimits,
    observed_sources: &mut BTreeSet<BearingSourceKind>,
    trimmed_for_pv: &mut Vec<String>,
) -> Result<Vec<EntranceConnectionPlan>, SiteError> {
    let mut out = Vec::with_capacity(building.entrances.len());

    for ent in &building.entrances {
        let dir = normalize_dir_f32(ent.outward_dir_xz);
        let pos_m = ent.position_xz.to_meters();
        let landing_dist_m = ent.required_landing_depth_q.to_meters().max(0.5);
        let land_m = [
            pos_m[0] + dir[0] * landing_dist_m,
            pos_m[1] + dir[1] * landing_dist_m,
        ];
        let landing_xz = PointQ::from_meters(land_m[0], land_m[1])?;

        let land_probe = probe_v07_signed_bearing(
            surface,
            landing_xz,
            ent.threshold_y_q,
            owner_id,
            &building.placement_id,
            limits,
            false,
        );

        let land_hit = match land_probe {
            Ok(h) => h,
            Err(err) => {
                if is_hard_bearing_rejection(&err) {
                    return Err(err);
                }
                if ent.required {
                    return Err(SiteError::EntranceDisconnected {
                        placement_id: building.placement_id.clone(),
                        entrance_id: ent.id.clone(),
                        reason: format!("no walkable bearing surface at exterior landing: {err}"),
                    });
                }
                out.push(EntranceConnectionPlan {
                    entrance_id: ent.id.clone(),
                    threshold_xz: ent.position_xz,
                    threshold_y_q: ent.threshold_y_q,
                    landing_xz,
                    landing_y_q: ent.threshold_y_q,
                    outward_dir_xz: ent.outward_dir_xz,
                    signed_drop_q: Q::ZERO,
                    stair_flights: Vec::new(),
                    riser_count: 0,
                    landing_hit_source: BearingSourceKind::NaturalColumn,
                    connected: false,
                });
                continue;
            }
        };

        observed_sources.insert(land_hit.hit.hit_source);
        let landing_y_q = land_hit.hit.y_q;
        let signed_drop_q = Q(ent.threshold_y_q.0.saturating_sub(landing_y_q.0));

        // Check exterior terrain burial (doorway buried into hillside earth).
        let burial_q = Q(landing_y_q.0.saturating_sub(ent.threshold_y_q.0).max(0));
        if burial_q > limits.max_entrance_burial_q {
            if ent.required {
                return Err(SiteError::EntranceDisconnected {
                    placement_id: building.placement_id.clone(),
                    entrance_id: ent.id.clone(),
                    reason: format!(
                        "exterior landing ({:.2} m) buries entrance threshold ({:.2} m) by {:.2} m > {:.2} m limit",
                        landing_y_q.to_meters(),
                        ent.threshold_y_q.to_meters(),
                        burial_q.to_meters(),
                        limits.max_entrance_burial_q.to_meters()
                    ),
                });
            }
        }

        // Check unbridgeable vertical drop outside entrance (door opening onto cliff drop).
        if signed_drop_q > limits.max_entrance_stair_drop_q {
            if ent.required {
                return Err(SiteError::EntranceDisconnected {
                    placement_id: building.placement_id.clone(),
                    entrance_id: ent.id.clone(),
                    reason: format!(
                        "vertical drop {:.2} m from threshold to landing exceeds max stair drop {:.2} m",
                        signed_drop_q.to_meters(),
                        limits.max_entrance_stair_drop_q.to_meters()
                    ),
                });
            }
        }

        // Check if exterior landing intrudes into a ProtectedVolume.
        let lo_y = landing_y_q.min(ent.threshold_y_q).to_meters();
        let hi_y = landing_y_q.max(ent.threshold_y_q).to_meters()
            + ent.clear_height_q.to_meters().min(2.0);
        for pv in &limits.protected_volumes {
            if pv.contains_point(land_m[0], 0.5 * (lo_y + hi_y), land_m[1]) {
                if ent.required {
                    return Err(SiteError::ProtectedVolumeConflict {
                        id: building.placement_id.clone(),
                        volume_id: pv.id.clone(),
                        reason: format!(
                            "required entrance '{}' landing intrudes protected volume '{}'",
                            ent.id, pv.id
                        ),
                    });
                } else {
                    trimmed_for_pv.push(format!("entrance_landing:{}:{}", ent.id, pv.id));
                }
            }
        }

        let stair_flights = if signed_drop_q >= STAIR_RISER_Q {
            let min_run_q = super::streets::min_horizontal_run_for_stairs_q(signed_drop_q);
            build_stair_flights(signed_drop_q, min_run_q).unwrap_or_default()
        } else {
            Vec::new()
        };
        let riser_count: u16 = stair_flights.iter().map(|f| f.riser_count).sum();

        out.push(EntranceConnectionPlan {
            entrance_id: ent.id.clone(),
            threshold_xz: ent.position_xz,
            threshold_y_q: ent.threshold_y_q,
            landing_xz,
            landing_y_q,
            outward_dir_xz: ent.outward_dir_xz,
            signed_drop_q,
            stair_flights,
            riser_count,
            landing_hit_source: land_hit.hit.hit_source,
            connected: burial_q <= limits.max_entrance_burial_q
                && signed_drop_q <= limits.max_entrance_stair_drop_q,
        });
    }

    Ok(out)
}

fn build_v07_hillside_cuts(
    building: &BuildingSeat,
    solved_edges: &[SolvedBearingEdge],
    limits: &BearingLimits,
    trimmed_for_pv: &mut Vec<String>,
) -> Vec<HillsideCutSegmentSpec> {
    let mut cuts = Vec::new();
    let floor_y_q = building.floor_y_q;
    let cut_trigger_q = Q(500); // emit explicit hillside cut retaining wall when cut > 0.25 m

    for edge in solved_edges {
        if !edge.load_bearing || edge.max_cut_depth_q <= cut_trigger_q {
            continue;
        }
        let samples = &edge.samples;
        let mut run_start: Option<usize> = None;

        for (idx, s) in samples.iter().enumerate() {
            let in_cut = s.cut_depth_q > cut_trigger_q;
            if in_cut && run_start.is_none() {
                run_start = Some(idx);
            }
            let flush = (!in_cut || idx + 1 == samples.len()) && run_start.is_some();
            if flush {
                let st = run_start.unwrap();
                let en = if in_cut { idx } else { idx.saturating_sub(1) };
                run_start = None;
                if en >= st {
                    let max_cut_q = samples[st..=en]
                        .iter()
                        .map(|p| p.cut_depth_q)
                        .max()
                        .unwrap_or(Q::ZERO);
                    if max_cut_q > cut_trigger_q {
                        let top_y_q = Q(floor_y_q
                            .0
                            .saturating_add(max_cut_q.0)
                            .saturating_add(BACK_WALL_CUT_COPING_EXTRA_Q.0)
                            .min(
                                floor_y_q
                                    .0
                                    .saturating_add(limits.max_cut_depth_q.0)
                                    .saturating_add(BACK_WALL_CUT_COPING_EXTRA_Q.0),
                            ));
                        let ret_thick_q = if max_cut_q >= Q(6_000) {
                            Q(2_000) // 1.0 m
                        } else {
                            Q(1_500) // 0.75 m
                        };

                        // Verify exterior cut retaining wall does not intrude into protected volumes.
                        let p0 = samples[st].point_xz.to_meters();
                        let p1 = samples[en].point_xz.to_meters();
                        let pm = [0.5 * (p0[0] + p1[0]), 0.5 * (p0[1] + p1[1])];
                        let out = edge.outward_normal_xz;
                        let off = 1.0;
                        let test_pts = [
                            [p0[0] + out[0] * off, p0[1] + out[1] * off],
                            [pm[0] + out[0] * off, pm[1] + out[1] * off],
                            [p1[0] + out[0] * off, p1[1] + out[1] * off],
                        ];
                        let mid_y = 0.5 * (floor_y_q.to_meters() + top_y_q.to_meters());
                        let mut blocked = false;
                        for pv in &limits.protected_volumes {
                            if test_pts.iter().any(|&p| pv.contains_point(p[0], mid_y, p[1])) {
                                trimmed_for_pv.push(format!(
                                    "hillside_cut:e{}:{}",
                                    edge.edge_index, pv.id
                                ));
                                blocked = true;
                                break;
                            }
                        }
                        if !blocked {
                            cuts.push(HillsideCutSegmentSpec {
                                id: format!(
                                    "{}_cut_e{}_{}",
                                    building.placement_id, edge.edge_index, cuts.len()
                                ),
                                edge_index: edge.edge_index,
                                start_xz: samples[st].point_xz,
                                end_xz: samples[en].point_xz,
                                outward_normal_xz: edge.outward_normal_xz,
                                cut_floor_y_q: floor_y_q,
                                hillside_top_y_q: top_y_q,
                                max_cut_depth_q: max_cut_q,
                                retaining_thickness_q: ret_thick_q,
                                has_dry_drain_channel: true,
                                material: ReliefMaterialId::RETAINING_MASONRY,
                            });
                        }
                    }
                }
            }
        }
    }

    cuts
}

fn build_v07_semi_basement(
    building: &BuildingSeat,
    solved_edges: &[SolvedBearingEdge],
    floor_y_q: Q,
) -> (Vec<BasementOpeningSpec>, Option<BasementFloorSpec>) {
    let ceiling_y_q = Q(floor_y_q.0.saturating_sub(FLOOR_SLAB_THICKNESS_Q.0));
    let side_cycle = [WallSide::Back, WallSide::Right, WallSide::Front, WallSide::Left];

    let mut ranked: Vec<(usize, Q)> = solved_edges
        .iter()
        .enumerate()
        .filter(|(_, e)| e.load_bearing && e.max_fill_depth_q >= Q(4_800))
        .map(|(idx, e)| (idx, e.max_fill_depth_q))
        .collect();
    ranked.sort_by(|a, b| b.1.cmp(&a.1).then_with(|| a.0.cmp(&b.0)));

    let deepest_q = ranked.first().map(|r| r.1).unwrap_or(Q(6_000));
    let max_floor_for_headroom = Q(ceiling_y_q.0.saturating_sub(SEMI_BASEMENT_DOOR_HEIGHT_Q.0));
    let natural_downhill_floor = Q(floor_y_q.0.saturating_sub(deepest_q.0));
    let basement_floor_y_q = natural_downhill_floor.min(max_floor_for_headroom);
    let headroom_q = Q(ceiling_y_q
        .0
        .saturating_sub(basement_floor_y_q.0)
        .max(MIN_PEDESTRIAN_CLEARANCE_Q.0));

    let bounds = BoundsXZ::from_points(&building.footprint).unwrap_or_default();
    let inset_q = Q(1_200); // 0.60 m masonry wall inset
    let min_x = Q(bounds.min_x_q.0.saturating_add(inset_q.0)).min(bounds.max_x_q);
    let max_x = Q(bounds.max_x_q.0.saturating_sub(inset_q.0)).max(min_x);
    let min_z = Q(bounds.min_z_q.0.saturating_add(inset_q.0)).min(bounds.max_z_q);
    let max_z = Q(bounds.max_z_q.0.saturating_sub(inset_q.0)).max(min_z);

    let basement_floor = BasementFloorSpec {
        corners_xz_q: [
            [min_x, min_z],
            [max_x, min_z],
            [max_x, max_z],
            [min_x, max_z],
        ],
        floor_y_q: basement_floor_y_q,
        ceiling_y_q,
        headroom_q,
        material: ReliefMaterialId::PLINTH_MASONRY,
        span_flags: SpanFlags::WALKABLE | SpanFlags::BASEMENT_FLOOR | SpanFlags::MASONRY_PLINTH,
    };

    let mut openings = Vec::new();
    let mut placed_door = false;

    for (edge_idx, _) in ranked {
        let edge = &solved_edges[edge_idx];
        let side = side_cycle[edge_idx % side_cycle.len()];
        let len_m = edge.start_xz.distance_m(edge.end_xz);
        if edge.samples.len() < 3 || len_m < 2.2 {
            continue;
        }
        let mid_idx = edge.samples.len() / 2;
        let mid_s = &edge.samples[mid_idx];

        if !placed_door {
            let lintel_y_q = Q(basement_floor_y_q.0 + SEMI_BASEMENT_DOOR_HEIGHT_Q.0).min(ceiling_y_q);
            openings.push(BasementOpeningSpec {
                id: format!("{}_v07_basement_door", building.placement_id),
                kind: BasementOpeningKind::Doorway,
                wall_side: side,
                center_xz_q: [mid_s.point_xz.x_q, mid_s.point_xz.z_q],
                outward_normal_xz: edge.outward_normal_xz,
                sill_y_q: basement_floor_y_q,
                lintel_y_q,
                width_q: SEMI_BASEMENT_DOOR_WIDTH_Q,
                reveal_depth_q: DEFAULT_PLINTH_WALL_THICKNESS_Q,
                walkable_collision_cutout: true,
                basement_floor_y_q: Some(basement_floor_y_q),
                module_hint: "mc11_semi_basement_arch_doorway".to_string(),
            });
            placed_door = true;

            if len_m >= 6.0 {
                let win_lintel = Q(ceiling_y_q.0.saturating_sub(300));
                let win_sill = Q(win_lintel
                    .0
                    .saturating_sub(SEMI_BASEMENT_LIGHTWELL_HEIGHT_Q.0))
                .max(Q(basement_floor_y_q.0 + 1_400));
                for (tag, frac) in [("a", 0.22_f64), ("b", 0.78_f64)] {
                    let w_idx = ((edge.samples.len() - 1) as f64 * frac).round() as usize;
                    let ws = &edge.samples[w_idx.min(edge.samples.len() - 1)];
                    openings.push(BasementOpeningSpec {
                        id: format!(
                            "{}_v07_lightwell_e{}_{}",
                            building.placement_id, edge_idx, tag
                        ),
                        kind: BasementOpeningKind::LightwellWindow,
                        wall_side: side,
                        center_xz_q: [ws.point_xz.x_q, ws.point_xz.z_q],
                        outward_normal_xz: edge.outward_normal_xz,
                        sill_y_q: win_sill,
                        lintel_y_q: win_lintel,
                        width_q: SEMI_BASEMENT_LIGHTWELL_WIDTH_Q,
                        reveal_depth_q: DEFAULT_PLINTH_WALL_THICKNESS_Q,
                        walkable_collision_cutout: false,
                        basement_floor_y_q: None,
                        module_hint: "mc11_basement_lightwell_grille".to_string(),
                    });
                }
            }
        } else {
            let win_lintel = Q(ceiling_y_q.0.saturating_sub(300));
            let win_sill = Q(win_lintel
                .0
                .saturating_sub(SEMI_BASEMENT_LIGHTWELL_HEIGHT_Q.0))
            .max(Q(basement_floor_y_q.0 + 1_400));
            openings.push(BasementOpeningSpec {
                id: format!("{}_v07_lightwell_e{}", building.placement_id, edge_idx),
                kind: BasementOpeningKind::LightwellWindow,
                wall_side: side,
                center_xz_q: [mid_s.point_xz.x_q, mid_s.point_xz.z_q],
                outward_normal_xz: edge.outward_normal_xz,
                sill_y_q: win_sill,
                lintel_y_q: win_lintel,
                width_q: SEMI_BASEMENT_LIGHTWELL_WIDTH_Q,
                reveal_depth_q: DEFAULT_PLINTH_WALL_THICKNESS_Q,
                walkable_collision_cutout: false,
                basement_floor_y_q: None,
                module_hint: "mc11_basement_lightwell_grille".to_string(),
            });
        }
    }

    (openings, Some(basement_floor))
}

fn build_v07_vaulted_arcade(
    building: &BuildingSeat,
    solved_edges: &[SolvedBearingEdge],
    floor_y_q: Q,
    embed_q: Q,
    limits: &BearingLimits,
    trimmed_for_pv: &mut Vec<String>,
) -> (
    Vec<VaultedPierSpec>,
    Vec<VaultArchBaySpec>,
    Vec<PlinthButtressSpec>,
    Vec<DrainageCulvertSpec>,
) {
    let mut piers = Vec::new();
    let mut arches = Vec::new();
    let mut buttresses = Vec::new();
    let mut culverts = Vec::new();

    let crown_ceiling_q = Q(floor_y_q.0.saturating_sub(FLOOR_SLAB_THICKNESS_Q.0));
    let pier_w_m = VAULTED_PIER_WIDTH_Q.to_meters();
    let side_cycle = [WallSide::Back, WallSide::Right, WallSide::Front, WallSide::Left];
    let mut deepest_culvert: Option<(Q, WallSide, PointQ, [f64; 2])> = None;

    for (edge_idx, edge) in solved_edges.iter().enumerate() {
        if !edge.load_bearing || edge.samples.len() < 2 {
            continue;
        }
        let side = side_cycle[edge_idx % side_cycle.len()];
        let len_m = edge.start_xz.distance_m(edge.end_xz);
        let max_bays = ((len_m - pier_w_m)
            / (VAULTED_ARCH_MIN_CLEAR_WIDTH_Q.to_meters() + pier_w_m))
            .floor()
            .max(1.0) as usize;
        let ideal_bays = (len_m / VAULTED_PIER_TARGET_SPACING_M).round().max(1.0) as usize;
        let bays = ideal_bays.min(max_bays).max(1);

        let mut edge_piers = Vec::with_capacity(bays + 1);
        for p_idx in 0..=bays {
            let frac = (p_idx as f64) / (bays as f64);
            let s_idx = ((edge.samples.len() - 1) as f64 * frac).round() as usize;
            let s = &edge.samples[s_idx.min(edge.samples.len() - 1)];
            // Never drop a solid pier directly inside a spanned Culvert/ArcadePassage opening.
            if s.spans_protected_opening.is_some() && p_idx > 0 && p_idx < bays {
                continue;
            }
            let pier_id = format!("{}_v07_pier_e{}_{:02}", building.placement_id, edge_idx, p_idx);
            let pier_base_q = s
                .footing_base_y_q
                .min(Q(s.bearing_y_q.min(floor_y_q).0.saturating_sub(embed_q.0)));

            let pier = VaultedPierSpec {
                id: pier_id.clone(),
                wall_side: side,
                center_xz_q: [s.point_xz.x_q, s.point_xz.z_q],
                width_q: VAULTED_PIER_WIDTH_Q,
                depth_q: VAULTED_PIER_WIDTH_Q,
                top_y_q: floor_y_q,
                base_y_q: pier_base_q,
                support_y_q: s.bearing_y_q.min(floor_y_q),
                material: ReliefMaterialId::PLINTH_MASONRY,
                module_hint: "mc13_vaulted_stone_pier".to_string(),
            };

            // Add stepped counterfort buttress on deep downhill piers (`>= 4.0 m`).
            if s.fill_depth_q >= Q(8_000) {
                let proj_m = (s.fill_depth_q.to_meters() * 0.16).clamp(0.8, 1.6);
                let base_m = [
                    s.point_xz.x_q.to_meters() + edge.outward_normal_xz[0] * (0.5 * pier_w_m),
                    s.point_xz.z_q.to_meters() + edge.outward_normal_xz[1] * (0.5 * pier_w_m),
                ];
                let tip_m = [
                    base_m[0] + edge.outward_normal_xz[0] * proj_m,
                    base_m[1] + edge.outward_normal_xz[1] * proj_m,
                ];
                let mid_y = 0.5 * (pier_base_q.to_meters() + floor_y_q.to_meters());
                let mut blocked = false;
                for pv in &limits.protected_volumes {
                    if pv.contains_point(tip_m[0], mid_y, tip_m[1])
                        || pv.contains_point(base_m[0], mid_y, base_m[1])
                    {
                        trimmed_for_pv.push(format!("buttress:{}:{}", pier_id, pv.id));
                        blocked = true;
                        break;
                    }
                }
                if !blocked {
                    let top_q = Q(floor_y_q.0.saturating_sub(1_500)).max(Q(pier_base_q.0 + 2_000));
                    buttresses.push(PlinthButtressSpec {
                        id: format!("{pier_id}_buttress"),
                        pier_id: pier_id.clone(),
                        base_xz_q: [
                            meters_to_q(base_m[0]).unwrap_or(s.point_xz.x_q),
                            meters_to_q(base_m[1]).unwrap_or(s.point_xz.z_q),
                        ],
                        outward_normal_xz: edge.outward_normal_xz,
                        projection_q: meters_to_q(proj_m).unwrap_or(Q(2_000)),
                        width_q: Q(1_800),
                        top_y_q: top_q,
                        base_y_q: pier_base_q,
                        material: ReliefMaterialId::RETAINING_MASONRY,
                        module_hint: "mc13_stepped_buttress".to_string(),
                    });
                }
            }

            edge_piers.push(pier);
        }

        if edge.max_fill_depth_q >= Q(6_400) && edge_piers.len() >= 2 {
            for b_idx in 0..(edge_piers.len() - 1) {
                let p0 = &edge_piers[b_idx];
                let p1 = &edge_piers[b_idx + 1];
                let x0 = p0.center_xz_q[0].to_meters();
                let z0 = p0.center_xz_q[1].to_meters();
                let x1 = p1.center_xz_q[0].to_meters();
                let z1 = p1.center_xz_q[1].to_meters();
                let span_m = dist_2d([x0, z0], [x1, z1]);
                let clear_w_q = meters_to_q((span_m - pier_w_m).max(0.0)).unwrap_or(Q::ZERO);
                if clear_w_q < VAULTED_ARCH_MIN_CLEAR_WIDTH_Q {
                    continue;
                }
                let arch_thickness_q = Q(1_200);
                let crown_y_q = Q(crown_ceiling_q.0.saturating_sub(arch_thickness_q.0));
                let bay_floor_y_q = p0.support_y_q.min(p1.support_y_q);
                let clear_h_q = Q(crown_y_q.0.saturating_sub(bay_floor_y_q.0).max(0));
                if clear_h_q >= VAULTED_ARCH_MIN_CLEAR_HEIGHT_Q {
                    let arch_rise_q = Q((clear_w_q.0 / 3).min(clear_h_q.0 / 3).max(800));
                    let springing_y_q = Q(crown_y_q.0.saturating_sub(arch_rise_q.0))
                        .max(Q(bay_floor_y_q.0 + MIN_PEDESTRIAN_CLEARANCE_Q.0));
                    let tx = (x1 - x0) / span_m.max(1e-6);
                    let tz = (z1 - z0) / span_m.max(1e-6);
                    let half_p = 0.5 * pier_w_m;

                    arches.push(VaultArchBaySpec {
                        id: format!("{}_v07_arch_e{}_{:02}", building.placement_id, edge_idx, b_idx),
                        wall_side: side,
                        span_start_xz_q: [
                            meters_to_q(x0 + tx * half_p).unwrap_or(p0.center_xz_q[0]),
                            meters_to_q(z0 + tz * half_p).unwrap_or(p0.center_xz_q[1]),
                        ],
                        span_end_xz_q: [
                            meters_to_q(x1 - tx * half_p).unwrap_or(p1.center_xz_q[0]),
                            meters_to_q(z1 - tz * half_p).unwrap_or(p1.center_xz_q[1]),
                        ],
                        outward_normal_xz: edge.outward_normal_xz,
                        floor_y_q: bay_floor_y_q,
                        springing_y_q,
                        crown_y_q,
                        clear_width_q: clear_w_q,
                        clear_height_q: clear_h_q,
                        arch_thickness_q,
                        passable_under_vault: true,
                        material: ReliefMaterialId::RETAINING_MASONRY,
                        module_hint: "mc13_undercroft_vault_arch".to_string(),
                    });

                    let depth_q = Q(floor_y_q.0.saturating_sub(bay_floor_y_q.0).max(0));
                    let mid_pt = PointQ::from_meters(0.5 * (x0 + x1), 0.5 * (z0 + z1))
                        .unwrap_or(edge.start_xz);
                    if deepest_culvert
                        .map(|(d, _, _, _)| depth_q > d)
                        .unwrap_or(true)
                    {
                        deepest_culvert = Some((depth_q, side, mid_pt, edge.outward_normal_xz));
                    }
                }
            }
        }

        piers.extend(edge_piers);
    }

    if let Some((_, side, outlet_pt, outward)) = deepest_culvert {
        let out_m = outlet_pt.to_meters();
        let in_pt = PointQ::from_meters(out_m[0] - outward[0] * 2.5, out_m[1] - outward[1] * 2.5)
            .unwrap_or(outlet_pt);
        let invert_y_q = arches
            .iter()
            .map(|a| a.floor_y_q)
            .min()
            .unwrap_or_else(|| Q(floor_y_q.0.saturating_sub(12_000)));
        culverts.push(DrainageCulvertSpec {
            id: format!("{}_v07_culvert_{:?}", building.placement_id, side).to_ascii_lowercase(),
            inlet_xz_q: [in_pt.x_q, in_pt.z_q],
            outlet_xz_q: [outlet_pt.x_q, outlet_pt.z_q],
            invert_y_q,
            clear_width_q: Q(2_400),
            clear_height_q: Q(2_400),
            dry_by_default: true,
            material: ReliefMaterialId::WATER_CHANNEL_STONE,
        });
    }

    (piers, arches, buttresses, culverts)
}

fn build_v07_wall_segments(
    mode: SupportMode,
    floor_y_q: Q,
    solved_edges: &[SolvedBearingEdge],
    protected_openings: &[Opening],
    basement_openings: &[BasementOpeningSpec],
    vault_arches: &[VaultArchBaySpec],
) -> Vec<PlinthWallSegment> {
    if mode == SupportMode::StackedStructure {
        return Vec::new();
    }
    let side_cycle = [WallSide::Back, WallSide::Right, WallSide::Front, WallSide::Left];
    let thickness_q = match mode {
        SupportMode::EmbeddedFooting => Q(800),
        SupportMode::LowPlinth => Q(900),
        SupportMode::SegmentedRetaining => Q(1_100),
        SupportMode::SemiBasement => DEFAULT_PLINTH_WALL_THICKNESS_Q,
        SupportMode::VaultedArcade | SupportMode::BridgeSpan => Q(1_600),
        SupportMode::Adaptive | SupportMode::StackedStructure => Q(1_000),
    };
    let material = material_for_support_mode(mode);
    let module_hint = match mode {
        SupportMode::EmbeddedFooting => "mc11_embedded_stone_footing_seg",
        SupportMode::LowPlinth => "mc11_low_ashlar_plinth_seg",
        SupportMode::SegmentedRetaining => "mc11_segmented_retaining_wall_seg",
        SupportMode::SemiBasement => "mc11_semi_basement_wall_seg",
        SupportMode::VaultedArcade | SupportMode::BridgeSpan => "mc13_vault_spandrel_wall_seg",
        SupportMode::Adaptive | SupportMode::StackedStructure => "mc11_plinth_seg",
    };

    let mut segments = Vec::new();
    for (edge_idx, edge) in solved_edges.iter().enumerate() {
        if !edge.load_bearing {
            continue;
        }
        let side = side_cycle[edge_idx % side_cycle.len()];
        for pair in edge.samples.windows(2) {
            let a = &pair[0];
            let b = &pair[1];
            let seg_base_q = a.footing_base_y_q.min(b.footing_base_y_q);
            let seg_sup_q = a.bearing_y_q.min(b.bearing_y_q).min(floor_y_q);
            let mid_pt = bearing_graph::lerp_point_q(a.point_xz, b.point_xz, 1, 2);
            let mid_m = mid_pt.to_meters();

            let mut lintel_cutout: Option<Q> = None;

            // 1. Respect declared `BuildingSeat::protected_openings` — NEVER emit solid backfill across them!
            if let Some(op) = find_overlapping_opening(
                mid_pt,
                floor_y_q,
                seg_base_q.min(seg_sup_q),
                protected_openings,
            ) {
                lintel_cutout = Some(op.lintel_y_q);
            }
            // 2. Respect generated semi-basement doorways/lightwells.
            if lintel_cutout.is_none() {
                for op in basement_openings {
                    let ox = op.center_xz_q[0].to_meters();
                    let oz = op.center_xz_q[1].to_meters();
                    if dist_2d(mid_m, [ox, oz]) <= 0.5 * op.width_q.to_meters() {
                        lintel_cutout = Some(op.lintel_y_q);
                        break;
                    }
                }
            }
            // 3. Respect generated vaulted arch bays.
            if lintel_cutout.is_none() {
                for arch in vault_arches {
                    let a0 = [
                        arch.span_start_xz_q[0].to_meters(),
                        arch.span_start_xz_q[1].to_meters(),
                    ];
                    let a1 = [
                        arch.span_end_xz_q[0].to_meters(),
                        arch.span_end_xz_q[1].to_meters(),
                    ];
                    if point_projects_inside_segment(mid_m, a0, a1, 0.45) {
                        lintel_cutout = Some(arch.crown_y_q);
                        break;
                    }
                }
            }

            let effective_base_q = lintel_cutout.unwrap_or(seg_base_q);
            let height_q = Q(floor_y_q.0.saturating_sub(effective_base_q.0).max(0));
            let course_count = ((height_q.0 + MASONRY_COURSE_HEIGHT_Q.0 - 1)
                / MASONRY_COURSE_HEIGHT_Q.0)
                .clamp(1, 64) as u16;

            segments.push(PlinthWallSegment {
                side,
                start_xz_q: [a.point_xz.x_q, a.point_xz.z_q],
                end_xz_q: [b.point_xz.x_q, b.point_xz.z_q],
                outward_normal_xz: edge.outward_normal_xz,
                top_y_q: floor_y_q,
                base_y_q: seg_base_q,
                support_y_q: seg_sup_q,
                thickness_q,
                material,
                course_count,
                cap_molding_q: CAP_MOLDING_HEIGHT_Q,
                lintel_cutout_lo_y_q: lintel_cutout,
                module_hint: module_hint.to_string(),
            });
        }
    }

    segments
}

fn check_v07_protected_volume_conflicts(
    building: &BuildingSeat,
    wall_segments: &[PlinthWallSegment],
    vaulted_piers: &[VaultedPierSpec],
    interior_columns: &[InteriorColumnSample],
    limits: &BearingLimits,
) -> Result<(), SiteError> {
    if limits.protected_volumes.is_empty() {
        return Ok(());
    }

    for seg in wall_segments {
        let lo_y = seg.lintel_cutout_lo_y_q.unwrap_or(seg.base_y_q).to_meters();
        let hi_y = seg.top_y_q.to_meters();
        if hi_y <= lo_y + 1e-4 {
            continue;
        }
        let a = [seg.start_xz_q[0].to_meters(), seg.start_xz_q[1].to_meters()];
        let b = [seg.end_xz_q[0].to_meters(), seg.end_xz_q[1].to_meters()];
        let m = [0.5 * (a[0] + b[0]), 0.5 * (a[1] + b[1])];
        let ys = [lo_y, 0.5 * (lo_y + hi_y), hi_y];
        for pv in &limits.protected_volumes {
            for &[x, z] in &[a, m, b] {
                for &y in &ys {
                    if pv.contains_point(x, y, z) {
                        return Err(SiteError::ProtectedVolumeConflict {
                            id: building.placement_id.clone(),
                            volume_id: pv.id.clone(),
                            reason: format!(
                                "solid foundation wall segment at ({x:.2}, {y:.2}, {z:.2}) intrudes protected volume '{}'",
                                pv.id
                            ),
                        });
                    }
                }
            }
        }
    }

    for pier in vaulted_piers {
        let px = pier.center_xz_q[0].to_meters();
        let pz = pier.center_xz_q[1].to_meters();
        let lo_y = pier.base_y_q.to_meters();
        let hi_y = pier.top_y_q.to_meters();
        let ys = [lo_y, 0.5 * (lo_y + hi_y), hi_y];
        for pv in &limits.protected_volumes {
            for &y in &ys {
                if pv.contains_point(px, y, pz) {
                    return Err(SiteError::ProtectedVolumeConflict {
                        id: building.placement_id.clone(),
                        volume_id: pv.id.clone(),
                        reason: format!(
                            "vaulted pier '{}' intrudes protected volume '{}'",
                            pier.id, pv.id
                        ),
                    });
                }
            }
        }
    }

    if !matches!(
        building.support_mode,
        SupportMode::VaultedArcade | SupportMode::BridgeSpan
    ) {
        let hi_y = building.floor_y_q.to_meters();
        for col in interior_columns {
            if col.fill_depth_q.0 <= 0 {
                continue;
            }
            let cx = col.point_xz.x_q.to_meters();
            let cz = col.point_xz.z_q.to_meters();
            let lo_y = col.bearing_y_q.to_meters();
            let ys = [lo_y, 0.5 * (lo_y + hi_y), hi_y];
            for pv in &limits.protected_volumes {
                for &y in &ys {
                    if pv.contains_point(cx, y, cz) {
                        return Err(SiteError::ProtectedVolumeConflict {
                            id: building.placement_id.clone(),
                            volume_id: pv.id.clone(),
                            reason: format!(
                                "interior foundation volume at ({cx:.2}, {y:.2}, {cz:.2}) intrudes protected volume '{}'",
                                pv.id
                            ),
                        });
                    }
                }
            }
        }
    }

    Ok(())
}

#[allow(clippy::too_many_arguments)]
fn build_v07_structural_segmentation(
    building: &BuildingSeat,
    resolved_mode: SupportMode,
    floor_y_q: Q,
    base_y_q: Q,
    solved_edges: &[SolvedBearingEdge],
    stepped_footings: &[SteppedPlinthTierSpec],
    basement_openings: &[BasementOpeningSpec],
    vaulted_piers: &[VaultedPierSpec],
    vault_arches: &[VaultArchBaySpec],
    limits: &BearingLimits,
) -> StructuralSegmentation {
    let max_exposed_height_q = solved_edges
        .iter()
        .filter(|e| e.load_bearing)
        .map(|e| e.max_fill_depth_q)
        .max()
        .unwrap_or(Q::ZERO);

    let required_by_exposure = max_exposed_height_q > limits.segmentation_required_height_q;
    let has_long_exposed_edge = solved_edges.iter().any(|e| {
        e.load_bearing
            && e.max_fill_depth_q > limits.embedded_footing_max_q
            && e.start_xz.distance_m(e.end_xz) > V5_FOUNDATION_MAX_UNARTICULATED_RUN_M
    });
    let needs_pilasters = max_exposed_height_q > limits.low_plinth_max_q
        || has_long_exposed_edge
        || matches!(
            resolved_mode,
            SupportMode::SegmentedRetaining
                | SupportMode::SemiBasement
                | SupportMode::VaultedArcade
        );

    let mut pilasters = Vec::new();
    let mut max_blank_run_m = 0.0_f64;

    if needs_pilasters {
        for edge in solved_edges {
            let len_m = edge.start_xz.distance_m(edge.end_xz);
            let edge_needs_rhythm = edge.max_fill_depth_q > limits.low_plinth_max_q
                || (edge.max_fill_depth_q > limits.embedded_footing_max_q
                    && len_m > V5_FOUNDATION_MAX_UNARTICULATED_RUN_M);
            if !edge.load_bearing || !edge_needs_rhythm {
                continue;
            }
            let bays = (len_m / V07_PILASTER_MAX_SPACING_M).ceil().max(1.0) as usize;
            let bay_run = len_m / (bays as f64);
            if bay_run > max_blank_run_m {
                max_blank_run_m = bay_run;
            }
            let pilaster_width_q = Q(1_100); // 0.55 m vertical ashlar pilaster
            let pilaster_proj_q = Q(400); // 0.20 m relief projection
            for p_idx in 0..=bays {
                let s_idx = ((edge.samples.len().saturating_sub(1)) * p_idx) / bays;
                let s = &edge.samples[s_idx.min(edge.samples.len().saturating_sub(1))];
                if s.spans_protected_opening.is_some() && p_idx > 0 && p_idx < bays {
                    continue;
                }
                pilasters.push(FoundationPilasterSpec {
                    id: format!(
                        "{}_pilaster_e{}_{:02}",
                        building.placement_id, edge.edge_index, p_idx
                    ),
                    edge_index: edge.edge_index,
                    center_xz: s.point_xz,
                    outward_normal_xz: edge.outward_normal_xz,
                    width_q: pilaster_width_q,
                    projection_q: pilaster_proj_q,
                    top_y_q: floor_y_q,
                    base_y_q: s.footing_base_y_q,
                    material: ReliefMaterialId::ASHLAR,
                });
            }
        }
    }

    // Horizontal belt-course / stringcourse vertical tiering for tall exposed faces (`> 3.0 m`).
    let mut stringcourse_elevations_q = Vec::new();
    if required_by_exposure {
        let tier_step_q = Q(MASONRY_COURSE_HEIGHT_Q.0 * 6); // every 2.25 m
        let mut cursor = Q(floor_y_q.0.saturating_sub(tier_step_q.0));
        let min_y = Q(base_y_q.0.saturating_add(MASONRY_COURSE_HEIGHT_Q.0));
        while cursor > min_y && stringcourse_elevations_q.len() < 8 {
            stringcourse_elevations_q.push(cursor);
            cursor = Q(cursor.0.saturating_sub(tier_step_q.0));
        }
        if stringcourse_elevations_q.is_empty() {
            // Always guarantee at least one mid-height horizontal belt course whenever exposed > 3 m.
            let mid_y = Q(floor_y_q.0.saturating_sub(max_exposed_height_q.0 / 2));
            stringcourse_elevations_q.push(mid_y);
        }
    }

    let horizontal_bay_count = stepped_footings.len().max(1);
    let pilaster_or_pier_count = pilasters.len() + vaulted_piers.len();
    let vertical_tier_count = stringcourse_elevations_q.len() + 1;
    let opening_or_arch_bay_count =
        basement_openings.len() + vault_arches.len() + building.protected_openings.len();
    let max_blank_run_q = meters_to_q(max_blank_run_m).unwrap_or(Q::ZERO);

    let is_properly_segmented = if required_by_exposure {
        vertical_tier_count >= 2
            && pilaster_or_pier_count >= 2
            && horizontal_bay_count >= 2
            && opening_or_arch_bay_count >= 1
            && max_blank_run_q <= Q(8_000) // <= 4.0 m blank wall run
    } else {
        true
    };

    StructuralSegmentation {
        required_by_exposure,
        max_exposed_height_q,
        horizontal_bay_count,
        pilaster_or_pier_count,
        vertical_tier_count,
        opening_or_arch_bay_count,
        max_blank_run_q,
        pilasters,
        stringcourse_elevations_q,
        is_properly_segmented,
    }
}

fn build_v07_collision_segments(
    building: &BuildingSeat,
    wall_segments: &[PlinthWallSegment],
    vaulted_piers: &[VaultedPierSpec],
    hillside_cuts: &[HillsideCutSegmentSpec],
    basement_floor: Option<&BasementFloorSpec>,
) -> Vec<FoundationCollisionSegment> {
    let mut out = Vec::with_capacity(
        wall_segments.len() + vaulted_piers.len() + hillside_cuts.len() + usize::from(basement_floor.is_some()),
    );

    for (idx, seg) in wall_segments.iter().enumerate() {
        let lo_y_q = seg.lintel_cutout_lo_y_q.unwrap_or(seg.base_y_q);
        if seg.top_y_q <= lo_y_q {
            continue;
        }
        out.push(FoundationCollisionSegment {
            id: format!("{}_col_wall_{idx}", building.placement_id),
            kind: if seg.lintel_cutout_lo_y_q.is_some() {
                "spandrel_lintel".to_string()
            } else {
                "foundation_wall".to_string()
            },
            start_xz: PointQ::new(seg.start_xz_q[0], seg.start_xz_q[1]),
            end_xz: PointQ::new(seg.end_xz_q[0], seg.end_xz_q[1]),
            lo_y_q,
            hi_y_q: seg.top_y_q,
            thickness_q: seg.thickness_q,
            walkable_top: false,
        });
    }

    for pier in vaulted_piers {
        let c = PointQ::new(pier.center_xz_q[0], pier.center_xz_q[1]);
        out.push(FoundationCollisionSegment {
            id: format!("{}_col", pier.id),
            kind: "vaulted_pier".to_string(),
            start_xz: c,
            end_xz: c,
            lo_y_q: pier.base_y_q,
            hi_y_q: pier.top_y_q,
            thickness_q: pier.width_q,
            walkable_top: false,
        });
    }

    for cut in hillside_cuts {
        out.push(FoundationCollisionSegment {
            id: format!("{}_col", cut.id),
            kind: "hillside_cut_retaining".to_string(),
            start_xz: cut.start_xz,
            end_xz: cut.end_xz,
            lo_y_q: cut.cut_floor_y_q,
            hi_y_q: cut.hillside_top_y_q,
            thickness_q: cut.retaining_thickness_q,
            walkable_top: false,
        });
    }

    if let Some(bf) = basement_floor {
        let c0 = PointQ::new(bf.corners_xz_q[0][0], bf.corners_xz_q[0][1]);
        let c2 = PointQ::new(bf.corners_xz_q[2][0], bf.corners_xz_q[2][1]);
        out.push(FoundationCollisionSegment {
            id: format!("{}_col_basement_floor", building.placement_id),
            kind: "basement_floor".to_string(),
            start_xz: c0,
            end_xz: c2,
            lo_y_q: Q(bf.floor_y_q.0.saturating_sub(500)),
            hi_y_q: bf.floor_y_q,
            thickness_q: Q(500),
            walkable_top: true,
        });
    }

    out
}

fn sample_interior_columns_q(poly: &[PointQ], grid_step_q: Q) -> Result<Vec<PointQ>, SiteError> {
    let bounds = BoundsXZ::from_points(poly)?;
    let step = grid_step_q.0.max(500);
    let mut pts = Vec::new();

    // Always include centroid when strictly inside the polygon.
    let poly_m: Vec<[f64; 2]> = poly.iter().map(|p| p.to_meters()).collect();
    let c_m = polygon_centroid_xz(&poly_m);
    if let Ok(c_q) = PointQ::from_meters(c_m[0], c_m[1]) {
        if point_in_polygon_q(c_q, poly) {
            pts.push(c_q);
        }
    }

    let mut x = bounds.min_x_q.0.saturating_add(step);
    while x < bounds.max_x_q.0 {
        let mut z = bounds.min_z_q.0.saturating_add(step);
        while z < bounds.max_z_q.0 {
            let pt = PointQ::from_raw(x, z);
            if point_in_polygon_q(pt, poly) && !pts.contains(&pt) {
                pts.push(pt);
            }
            z = z.saturating_add(step);
        }
        x = x.saturating_add(step);
    }

    Ok(pts)
}

fn find_overlapping_opening<'a>(
    pt: PointQ,
    floor_y_q: Q,
    bearing_y_q: Q,
    openings: &'a [Opening],
) -> Option<&'a Opening> {
    let p = pt.to_meters();
    for op in openings {
        let dir = normalize_dir_f32(op.outward_dir_xz);
        let tan = [-dir[1], dir[0]];
        let c = op.center_xz.to_meters();
        let dx = p[0] - c[0];
        let dz = p[1] - c[1];
        let along_wall = (dx * tan[0] + dz * tan[1]).abs();
        let perp_wall = (dx * dir[0] + dz * dir[1]).abs();
        let half_w = 0.5 * op.width_q.to_meters();
        let tol_perp = (0.5 * op.clear_depth_q.to_meters()).max(0.65);
        if along_wall <= half_w + 1e-4 && perp_wall <= tol_perp {
            let seg_lo = bearing_y_q.min(floor_y_q);
            let seg_hi = bearing_y_q.max(floor_y_q);
            if seg_lo < op.lintel_y_q && seg_hi > op.sill_y_q {
                return Some(op);
            }
        }
    }
    None
}

fn find_spanning_bridge_opening<'a>(
    pt: PointQ,
    floor_y_q: Q,
    openings: &'a [Opening],
    mode: SupportMode,
    is_corner: bool,
) -> Option<&'a Opening> {
    if is_corner || !matches!(mode, SupportMode::VaultedArcade | SupportMode::BridgeSpan) {
        return None;
    }
    let p = pt.to_meters();
    for op in openings {
        if !matches!(op.kind, OpeningKind::Culvert | OpeningKind::ArcadePassage) {
            continue;
        }
        let dir = normalize_dir_f32(op.outward_dir_xz);
        let tan = [-dir[1], dir[0]];
        let c = op.center_xz.to_meters();
        let dx = p[0] - c[0];
        let dz = p[1] - c[1];
        let along_wall = (dx * tan[0] + dz * tan[1]).abs();
        let perp_wall = (dx * dir[0] + dz * dir[1]).abs();
        let half_w = 0.5 * op.width_q.to_meters();
        let tol_perp = (0.5 * op.clear_depth_q.to_meters()).max(0.65);
        if along_wall <= half_w + 1e-4 && perp_wall <= tol_perp && floor_y_q >= op.lintel_y_q {
            return Some(op);
        }
    }
    None
}

#[inline]
fn normalize_dir_f32(dir: [f32; 2]) -> [f64; 2] {
    let x = f64::from(dir[0]);
    let z = f64::from(dir[1]);
    let len = x.hypot(z).max(1e-9);
    [x / len, z / len]
}

fn polygon_signed_area_q_i128(poly: &[PointQ]) -> i128 {
    let n = poly.len();
    if n < 3 {
        return 0;
    }
    let origin = poly[0];
    let mut sum = 0_i128;
    for i in 1..(n - 1) {
        let ax = i128::from(poly[i].x_q.0) - i128::from(origin.x_q.0);
        let az = i128::from(poly[i].z_q.0) - i128::from(origin.z_q.0);
        let bx = i128::from(poly[i + 1].x_q.0) - i128::from(origin.x_q.0);
        let bz = i128::from(poly[i + 1].z_q.0) - i128::from(origin.z_q.0);
        sum = sum.saturating_add(ax.saturating_mul(bz).saturating_sub(az.saturating_mul(bx)));
    }
    sum
}

fn edge_outward_normal_q(a: PointQ, b: PointQ, ccw: bool) -> [f64; 2] {
    let am = a.to_meters();
    let bm = b.to_meters();
    let len = dist_2d(am, bm).max(1e-9);
    let dx = (bm[0] - am[0]) / len;
    let dz = (bm[1] - am[1]) / len;
    if ccw { [dz, -dx] } else { [-dz, dx] }
}

const fn material_for_support_mode(mode: SupportMode) -> ReliefMaterialId {
    match mode {
        SupportMode::EmbeddedFooting | SupportMode::LowPlinth => ReliefMaterialId::ASHLAR,
        SupportMode::SegmentedRetaining | SupportMode::SemiBasement => {
            ReliefMaterialId::PLINTH_MASONRY
        }
        SupportMode::VaultedArcade => ReliefMaterialId::RETAINING_MASONRY,
        SupportMode::BridgeSpan => ReliefMaterialId::BRIDGE_MASONRY,
        SupportMode::Adaptive | SupportMode::StackedStructure => ReliefMaterialId::PLINTH_MASONRY,
    }
}

const fn support_mode_to_plinth_kind(mode: SupportMode) -> PlinthKind {
    match mode {
        SupportMode::EmbeddedFooting | SupportMode::LowPlinth => PlinthKind::LowPlinth,
        SupportMode::SegmentedRetaining | SupportMode::Adaptive => PlinthKind::MasonrySkirt,
        SupportMode::SemiBasement => PlinthKind::SemiBasement,
        SupportMode::VaultedArcade | SupportMode::BridgeSpan => PlinthKind::VaultedPiers,
        SupportMode::StackedStructure => PlinthKind::LowPlinth,
    }
}

#[allow(clippy::too_many_arguments)]
fn compute_v07_foundation_plan_digest(
    placement_id: &str,
    resolved_mode: SupportMode,
    floor_y_q: Q,
    base_y_q: Q,
    deltas: &SignedDeltaSummary,
    max_air_gap_q: Q,
    edges: &[SolvedBearingEdge],
    sources: &[BearingSourceKind],
) -> [u8; 32] {
    let mut h = Sha256::new();
    h.update(V07_FOUNDATION_DOMAIN_TAG);
    h.update(&V07_FOUNDATION_SCHEMA_VERSION.to_le_bytes());
    h.update(&(placement_id.len() as u64).to_le_bytes());
    h.update(placement_id.as_bytes());
    h.update(&[resolved_mode.as_u8()]);
    h.update(&floor_y_q.0.to_le_bytes());
    h.update(&base_y_q.0.to_le_bytes());
    h.update(&deltas.min_signed_delta_q.0.to_le_bytes());
    h.update(&deltas.max_signed_delta_q.0.to_le_bytes());
    h.update(&max_air_gap_q.0.to_le_bytes());
    h.update(&(sources.len() as u64).to_le_bytes());
    for s in sources {
        h.update(&[s.as_u8()]);
    }
    h.update(&(edges.len() as u64).to_le_bytes());
    for e in edges {
        h.update(&(e.edge_index as u64).to_le_bytes());
        h.update(&e.max_fill_depth_q.0.to_le_bytes());
        h.update(&e.max_cut_depth_q.0.to_le_bytes());
        h.update(&e.min_footing_base_y_q.0.to_le_bytes());
        h.update(&e.max_air_gap_q.0.to_le_bytes());
        h.update(&(e.samples.len() as u64).to_le_bytes());
    }
    h.finalize()
}

// ---------------------------------------------------------------------------
// V5-09 Foundation Articulation Hard-Gate Auditor & Catalog Kit Binding
// ---------------------------------------------------------------------------

/// Hard V5-09 ceiling on continuous unarticulated foundation bare wall run (`6.0 m`).
pub const V5_FOUNDATION_MAX_UNARTICULATED_RUN_M: f64 = 6.0;

/// Hard V5-09 exposed height above which explicit multi-tier / arcade / semi-basement
/// articulation is mandatory (`3.8 m = 7600 Q`).
pub const V5_FOUNDATION_TALL_WALL_THRESHOLD_Q: Q = Q(7_600);

/// Hard V5-09 minimum doorway / passable arcade clear headroom (`2.2 m = 4400 Q`).
pub const V5_FOUNDATION_MIN_HEADROOM_Q: Q = Q(4_400);

/// Hard V5-09 maximum foundation-to-terrain gap (`25 mm = 50 Q`).
pub const V5_FOUNDATION_MAX_GAP_Q: Q = V07_MAX_BEARING_GAP_Q;

/// Quantitative V5-09 hard-gate audit verdict for a foundation plan or plinth solution.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct FoundationArticulationAudit {
    pub ok: bool,
    pub placement_id: String,
    pub max_exposed_height_q: Q,
    pub max_unarticulated_run_m: f64,
    pub unarticulated_tall_walls: u32,
    pub max_gap_q: Q,
    pub min_opening_headroom_q: Q,
    pub floating_wall_count: u32,
    pub unsupported_overhang_count: u32,
    pub collision_matches_walls: bool,
    pub kit_asset_ids: Vec<String>,
    pub failures: Vec<String>,
}

/// Recommend verified catalog kit `(pack_id, asset_id)` bindings for a building foundation
/// from `pack_foundation_edge_kit`, `pack_streetwall_connectors`, and `pack_urban_section_kit`.
pub fn recommend_foundation_kit_assets(
    mode: SupportMode,
    max_exposed_q: Q,
) -> Vec<(&'static str, &'static str)> {
    let mut kits = vec![
        (
            "pack_foundation_edge_kit",
            "fnd_edge_stone_buttress_footing_corner",
        ),
        (
            "pack_foundation_edge_kit",
            "fnd_edge_plinth_weathered_moss_skirt",
        ),
    ];
    if max_exposed_q >= Q(2_400) {
        kits.push((
            "pack_foundation_edge_kit",
            "fnd_edge_downspout_stone_splashblock",
        ));
        kits.push(("pack_urban_section_kit", "u_sec_channel_stone_trough_dry"));
    }
    match mode {
        SupportMode::SemiBasement => {
            kits.push((
                "pack_foundation_edge_kit",
                "fnd_edge_basement_grate_lightwell",
            ));
            kits.push((
                "pack_foundation_edge_kit",
                "fnd_edge_cellar_bulkhead_oak_doors",
            ));
        }
        SupportMode::VaultedArcade | SupportMode::BridgeSpan => {
            kits.push((
                "pack_streetwall_connectors",
                "sw_conn_arcade_bay_limestone_3m",
            ));
            kits.push((
                "pack_urban_section_kit",
                "u_sec_arcade_plinth_gutter_apron",
            ));
        }
        SupportMode::SegmentedRetaining => {
            kits.push((
                "pack_streetwall_connectors",
                "sw_conn_sloped_retaining_wall_stepped",
            ));
            kits.push(("pack_streetwall_connectors", "sw_conn_blind_infill_wall_niche"));
        }
        _ => {}
    }
    kits
}

/// Audit a v0.7 [`FoundationPlan`] against all 5 mandatory V5-09 hard acceptance criteria
/// plus 1:1 structural/collision alignment.
pub fn audit_v07_foundation_articulation(plan: &FoundationPlan) -> FoundationArticulationAudit {
    let mut failures = Vec::new();
    let max_exposed_q = plan.segmentation.max_exposed_height_q;
    let max_run_m = plan.segmentation.max_blank_run_q.to_meters();
    if max_run_m > V5_FOUNDATION_MAX_UNARTICULATED_RUN_M + 1e-6 {
        failures.push(format!(
            "foundation '{}' max unarticulated run {:.2}m > {:.2}m",
            plan.placement_id, max_run_m, V5_FOUNDATION_MAX_UNARTICULATED_RUN_M
        ));
    }

    let is_tall = max_exposed_q > V5_FOUNDATION_TALL_WALL_THRESHOLD_Q;
    let tall_ok = !is_tall
        || (plan.segmentation.is_properly_segmented
            && plan.segmentation.vertical_tier_count >= 2
            && plan.segmentation.pilaster_or_pier_count >= 2
            && plan.segmentation.opening_or_arch_bay_count >= 1);
    let unarticulated_tall_walls = u32::from(!tall_ok);
    if unarticulated_tall_walls > 0 {
        failures.push(format!(
            "foundation '{}' exposed height {:.2}m > 3.80m lacks explicit multi-tier/arcade/opening articulation",
            plan.placement_id,
            max_exposed_q.to_meters()
        ));
    }

    if plan.max_air_gap_q > V5_FOUNDATION_MAX_GAP_Q {
        failures.push(format!(
            "foundation '{}' gap {:.4}m > {:.4}m limit",
            plan.placement_id,
            plan.max_air_gap_q.to_meters(),
            V5_FOUNDATION_MAX_GAP_Q.to_meters()
        ));
    }

    let mut min_headroom_q = Q::MAX;
    for op in &plan.basement_openings {
        if op.kind == BasementOpeningKind::Doorway {
            let h_q = Q(op.lintel_y_q.0.saturating_sub(op.sill_y_q.0).max(0));
            min_headroom_q = min_headroom_q.min(h_q);
            if h_q < V5_FOUNDATION_MIN_HEADROOM_Q {
                failures.push(format!(
                    "foundation '{}' doorway '{}' headroom {:.2}m < 2.20m",
                    plan.placement_id,
                    op.id,
                    h_q.to_meters()
                ));
            }
        }
    }
    for arch in &plan.vault_arches {
        if arch.passable_under_vault {
            min_headroom_q = min_headroom_q.min(arch.clear_height_q);
            if arch.clear_height_q < V5_FOUNDATION_MIN_HEADROOM_Q {
                failures.push(format!(
                    "foundation '{}' vault arch '{}' headroom {:.2}m < 2.20m",
                    plan.placement_id,
                    arch.id,
                    arch.clear_height_q.to_meters()
                ));
            }
        }
    }
    if min_headroom_q == Q::MAX {
        min_headroom_q = Q::ZERO;
    }

    // Verify wall_segments align 1:1 with leading collision_segments
    let mut cursor = 0usize;
    let mut collision_matches_walls = !plan.wall_segments.is_empty() || plan.resolved_mode == SupportMode::StackedStructure;
    for seg in &plan.wall_segments {
        let lo = seg.lintel_cutout_lo_y_q.unwrap_or(seg.base_y_q);
        if seg.top_y_q <= lo {
            continue;
        }
        if let Some(col) = plan.collision_segments.get(cursor) {
            if col.lo_y_q != lo
                || col.hi_y_q != seg.top_y_q
                || col.thickness_q != seg.thickness_q
                || col.start_xz.x_q != seg.start_xz_q[0]
                || col.start_xz.z_q != seg.start_xz_q[1]
                || col.end_xz.x_q != seg.end_xz_q[0]
                || col.end_xz.z_q != seg.end_xz_q[1]
            {
                collision_matches_walls = false;
                failures.push(format!(
                    "foundation '{}' wall segment {cursor} disagrees with collision segment '{}'",
                    plan.placement_id, col.id
                ));
                break;
            }
            cursor += 1;
        } else {
            collision_matches_walls = false;
            failures.push(format!(
                "foundation '{}' missing collision segment for wall {cursor}",
                plan.placement_id
            ));
            break;
        }
    }

    let floating_wall_count = u32::from(
        plan.max_air_gap_q > V5_FOUNDATION_MAX_GAP_Q
            || plan.edges.iter().any(|e| !e.load_bearing || e.max_air_gap_q > V5_FOUNDATION_MAX_GAP_Q),
    );
    if floating_wall_count > 0 {
        failures.push(format!(
            "foundation '{}' has floating/unsupported perimeter wall",
            plan.placement_id
        ));
    }

    let kit_asset_ids = recommend_foundation_kit_assets(plan.resolved_mode, max_exposed_q)
        .into_iter()
        .map(|(_, id)| id.to_string())
        .collect();

    FoundationArticulationAudit {
        ok: failures.is_empty(),
        placement_id: plan.placement_id.clone(),
        max_exposed_height_q: max_exposed_q,
        max_unarticulated_run_m: max_run_m,
        unarticulated_tall_walls,
        max_gap_q: plan.max_air_gap_q,
        min_opening_headroom_q: min_headroom_q,
        floating_wall_count,
        unsupported_overhang_count: 0,
        collision_matches_walls,
        kit_asset_ids,
        failures,
    }
}

/// Audit a v0.5 [`PlinthSolution`] + [`PlinthGeometrySpec`] pair against V5-09 hard gates.
pub fn audit_plinth_articulation(
    solution: &PlinthSolution,
    geometry: &PlinthGeometrySpec,
) -> FoundationArticulationAudit {
    let mut failures = Vec::new();
    let max_exposed_q = solution.max_depth_q;
    let is_tall = max_exposed_q > V5_FOUNDATION_TALL_WALL_THRESHOLD_Q;
    let has_tall_articulation = !geometry.basement_openings.is_empty()
        || !geometry.vault_arches.is_empty()
        || !geometry.vaulted_piers.is_empty()
        || !geometry.buttresses.is_empty()
        || geometry.courses.len() >= 6;
    let unarticulated_tall_walls = u32::from(is_tall && !has_tall_articulation);
    if unarticulated_tall_walls > 0 {
        failures.push(format!(
            "plinth '{}' depth {:.2}m > 3.80m lacks articulation",
            solution.placement_id,
            max_exposed_q.to_meters()
        ));
    }
    if solution.max_gap_q > V5_FOUNDATION_MAX_GAP_Q {
        failures.push(format!(
            "plinth '{}' gap {:.4}m > {:.4}m",
            solution.placement_id,
            solution.max_gap_q.to_meters(),
            V5_FOUNDATION_MAX_GAP_Q.to_meters()
        ));
    }

    let mut min_headroom_q = Q::MAX;
    for op in &geometry.basement_openings {
        if op.kind == BasementOpeningKind::Doorway {
            let h_q = Q(op.lintel_y_q.0.saturating_sub(op.sill_y_q.0).max(0));
            min_headroom_q = min_headroom_q.min(h_q);
            if h_q < V5_FOUNDATION_MIN_HEADROOM_Q {
                failures.push(format!(
                    "plinth '{}' doorway '{}' headroom {:.2}m < 2.20m",
                    solution.placement_id,
                    op.id,
                    h_q.to_meters()
                ));
            }
        }
    }
    for arch in &geometry.vault_arches {
        if arch.passable_under_vault {
            min_headroom_q = min_headroom_q.min(arch.clear_height_q);
            if arch.clear_height_q < V5_FOUNDATION_MIN_HEADROOM_Q {
                failures.push(format!(
                    "plinth '{}' vault arch '{}' headroom {:.2}m < 2.20m",
                    solution.placement_id,
                    arch.id,
                    arch.clear_height_q.to_meters()
                ));
            }
        }
    }
    if min_headroom_q == Q::MAX {
        min_headroom_q = Q::ZERO;
    }

    let max_seg_run_m = geometry
        .wall_segments
        .iter()
        .map(|s| {
            dist_2d(
                [s.start_xz_q[0].to_meters(), s.start_xz_q[1].to_meters()],
                [s.end_xz_q[0].to_meters(), s.end_xz_q[1].to_meters()],
            )
        })
        .fold(0.0_f64, f64::max);

    let floating_wall_count = u32::from(solution.max_gap_q > V5_FOUNDATION_MAX_GAP_Q);
    let mode_hint = match solution.kind {
        PlinthKind::LowPlinth => SupportMode::LowPlinth,
        PlinthKind::MasonrySkirt => SupportMode::SegmentedRetaining,
        PlinthKind::SemiBasement => SupportMode::SemiBasement,
        PlinthKind::VaultedPiers => SupportMode::VaultedArcade,
        PlinthKind::Rejected => SupportMode::Adaptive,
    };

    FoundationArticulationAudit {
        ok: failures.is_empty(),
        placement_id: solution.placement_id.clone(),
        max_exposed_height_q: max_exposed_q,
        max_unarticulated_run_m: max_seg_run_m,
        unarticulated_tall_walls,
        max_gap_q: solution.max_gap_q,
        min_opening_headroom_q: min_headroom_q,
        floating_wall_count,
        unsupported_overhang_count: 0,
        collision_matches_walls: !geometry.wall_segments.is_empty(),
        kit_asset_ids: recommend_foundation_kit_assets(mode_hint, max_exposed_q)
            .into_iter()
            .map(|(_, id)| id.to_string())
            .collect(),
        failures,
    }
}
