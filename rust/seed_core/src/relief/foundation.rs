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

use std::collections::BTreeMap;

use serde::{Deserialize, Serialize};

use super::composition_spec::{ArcadeWallSpec, BuildingEnvelopeSpec};
use super::retaining::arcade::{
    self, ARCADE_MAX_BLANK_WALL_RUN_M, ArcadeClearancePolicy, SolvedArcadeRun,
};
use super::streets::build_stair_flights;
use super::types::{
    BuildingBindingSpec, LithologyId, MIN_ARCH_ROOF_THICKNESS_Q, MIN_PEDESTRIAN_CLEARANCE_Q,
    MacroField, PARCEL_QUANT_STEP_Q, PLINTH_EMBED_Q, PLINTH_MAX_GAP_Q, ParcelSolution,
    PlinthKind, PlinthSolution, ProtectedVolume, Q, ReliefMaterialId, ReliefSitePlan,
    STAIR_RISER_Q, Sha256, SolidSpan, SolvedParcel, SpanFlags, StairFlightSpec, StreetGraph,
    SurfaceHit, SurfaceQuery, WallFootingSample, meters_to_q,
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

/// Minimum clear walkable semi-basement doorway height (`2.1 m = 4200 Q >= 2.0 m` pedestrian minimum).
pub const SEMI_BASEMENT_DOOR_HEIGHT_Q: Q = Q(4_200);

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
            let probe = probe_support(sx, sz, floor_y_q, query, field, true);
            let sup_q = probe.support_y_q;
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
            for frac in [0.25_f64, 0.50, 0.75] {
                let sx = samples[k].x + (samples[k + 1].x - samples[k].x) * frac;
                let sz = samples[k].z + (samples[k + 1].z - samples[k].z) * frac;
                let sub_probe = probe_support(sx, sz, floor_y_q, query, field, true);
                if (frac - 0.50).abs() < 1e-6 && sub_probe.support_y_q < min_support_y_q {
                    min_support_y_q = sub_probe.support_y_q;
                }
                let req_base_q = Q(sub_probe.support_y_q.min(floor_y_q).0.saturating_sub(embed_q.0));
                if samples[k].footing_base_q > req_base_q {
                    samples[k].footing_base_q = req_base_q;
                }
                if samples[k + 1].footing_base_q > req_base_q {
                    samples[k + 1].footing_base_q = req_base_q;
                }
            }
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
            let probe = probe_support(wx, wz, floor_y_q, query, field, false);
            if probe.support_y_q < min_support_y_q {
                min_support_y_q = probe.support_y_q;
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
            for frac in [0.25_f64, 0.50, 0.75] {
                let sx = pair[0].x + (pair[1].x - pair[0].x) * frac;
                let sz = pair[0].z + (pair[1].z - pair[0].z) * frac;
                let sub_sup = probe_support(sx, sz, floor_y_q, query, field, true).support_y_q;
                let gap = Q(seg_base.0.saturating_sub(sub_sup.0).max(0));
                if gap > max_gap_q {
                    max_gap_q = gap;
                }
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
        build_stepped_plinth_tiers(kind, floor_y_q, embed_q, &per_wall_samples, query, field)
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
            let sup_q = probe_support(sx, sz, floor_y_q, query, field, true).support_y_q;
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
            });
        }
        for k in 0..steps {
            for frac in [0.25_f64, 0.50, 0.75] {
                let sx = samples[k].x + (samples[k + 1].x - samples[k].x) * frac;
                let sz = samples[k].z + (samples[k + 1].z - samples[k].z) * frac;
                let sup_q = probe_support(sx, sz, floor_y_q, query, field, true).support_y_q;
                if sup_q < min_sup_q {
                    min_sup_q = sup_q;
                }
                let req_base = Q(sup_q.min(floor_y_q).0.saturating_sub(embed_q.0));
                samples[k].footing_base_q = samples[k].footing_base_q.min(req_base);
                samples[k + 1].footing_base_q = samples[k + 1].footing_base_q.min(req_base);
            }
        }
        per_wall_samples.push((sides[e_idx % sides.len()], outward, samples));
    }

    if min_sup_q == Q::MAX {
        min_sup_q = floor_y_q;
    }
    let max_depth_q = Q(floor_y_q.0.saturating_sub(min_sup_q.0).max(0));
    let kind = PlinthKind::classify_depth_q(max_depth_q, true);
    let steps = build_stepped_plinth_tiers(kind, floor_y_q, embed_q, &per_wall_samples, query, field);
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
        let g = field.sample_macro(probe_x, probe_z).elevation;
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
    let check_point = |x: f64, z: f64, y_lo: f64, y_hi: f64| -> Option<String> {
        let y_samples = [y_lo, 0.5 * (y_lo + y_hi), y_hi];
        for vol in &plan.protected_volumes {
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
            let out_elev = field
                .sample_macro(wc[0] + outward[0] * 2.5, wc[1] + outward[1] * 2.5)
                .elevation;
            let in_elev = field
                .sample_macro(wc[0] - outward[0] * 2.5, wc[1] - outward[1] * 2.5)
                .elevation;
            if out_elev <= in_elev + 0.05 {
                continue;
            }

            let mut run_start: Option<usize> = None;
            for (i, s) in samples.iter().enumerate() {
                let sample_out_elev = field
                    .sample_macro(s.x + outward[0] * 1.5, s.z + outward[1] * 1.5)
                    .elevation;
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
                    let c_sup = probe_support(cx, cz, floor_y_q, query, field, false)
                        .support_y_q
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
                        let sup = probe_support(px, pz, floor_y_q, query, field, false)
                            .support_y_q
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
                let mid_sup_q = probe_support(mx, mz, floor_y_q, query, field, true).support_y_q;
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
        let outlet_sup_q = probe_support(outlet_xz[0], outlet_xz[1], floor_y_q, query, field, false)
            .support_y_q;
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

/// Group dense `<= 0.5 m` perimeter footing samples into clean ashlar-course stepped footing bays
/// (`0.375 m` vertical course increments, `<= 2.5 m` bay run, strictly `0.00 mm` exposed gap!).
fn build_stepped_plinth_tiers(
    kind: PlinthKind,
    floor_y_q: Q,
    embed_q: Q,
    per_wall_samples: &[(WallSide, [f64; 2], Vec<RawWallSample>)],
    query: &dyn SurfaceQuery,
    field: &dyn MacroField,
) -> Vec<SteppedPlinthTierSpec> {
    let material = match kind {
        PlinthKind::LowPlinth => ReliefMaterialId::ASHLAR,
        PlinthKind::VaultedPiers => ReliefMaterialId::RETAINING_MASONRY,
        _ => ReliefMaterialId::PLINTH_MASONRY,
    };

    let max_step_run_m = 2.5_f64;
    let max_course_jump_q = Q(MASONRY_COURSE_HEIGHT_Q.0 * 2); // step cleanly every <= 0.75 m drop
    let mut out = Vec::new();

    for &(side, outward, ref samples) in per_wall_samples {
        if samples.len() < 2 {
            continue;
        }
        let mut step_idx = 0_u16;
        let mut prev_base_q: Option<Q> = None;
        let mut i = 0_usize;

        while i + 1 < samples.len() {
            let start_s = samples[i];
            let mut j = i + 1;
            let mut min_sup_q = start_s.support_y_q.min(floor_y_q);
            let mut min_base_q = start_s.footing_base_q;

            while j < samples.len() {
                let prev = samples[j - 1];
                let cur = samples[j];
                let mut span_sup = cur.support_y_q.min(floor_y_q);
                for frac in [0.25_f64, 0.50, 0.75] {
                    let sx = prev.x + (cur.x - prev.x) * frac;
                    let sz = prev.z + (cur.z - prev.z) * frac;
                    let sub_sup = probe_support(sx, sz, floor_y_q, query, field, true)
                        .support_y_q
                        .min(floor_y_q);
                    if sub_sup < span_sup {
                        span_sup = sub_sup;
                    }
                }
                let run_len = dist_2d([start_s.x, start_s.z], [cur.x, cur.z]);
                let candidate_min_sup = min_sup_q.min(span_sup);
                let elev_spread = Q(start_s
                    .support_y_q
                    .min(floor_y_q)
                    .0
                    .abs_diff(candidate_min_sup.0) as i64);

                min_sup_q = candidate_min_sup;
                min_base_q = min_base_q
                    .min(cur.footing_base_q)
                    .min(Q(span_sup.0.saturating_sub(embed_q.0)));

                if run_len >= max_step_run_m || elev_spread >= max_course_jump_q || j + 1 == samples.len() {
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
            let course_count = ((drop_q + MASONRY_COURSE_HEIGHT_Q.0 - 1)
                / MASONRY_COURSE_HEIGHT_Q.0)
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
                let sup = probe_support(wx, wz, geometry.floor_y_q, query, field, false)
                    .support_y_q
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
                let sup = probe_support(wx, wz, geometry.floor_y_q, query, field, false)
                    .support_y_q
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
