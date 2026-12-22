//! WP-060-N (`建筑化挡墙`): Monumental multi-tier vaulted arcade retaining wall &
//! architectural facade solver (`seed_core::relief::retaining::arcade`).
//!
//! Replaces flat multi-storey terrace boxes with true architectural articulation across
//! multi-tier retaining walls along the H3 -> Inner City -> Acropolis climb:
//! - Rhythmic monumental arch spans strictly in `6.0..=12.0 m`,
//! - True physical carved recess depth strictly in `0.8..=1.2 m` (NEVER flat `+0.045 m` stickers),
//! - Max contiguous unarticulated blank wall run strictly `<= 18.0 m`,
//! - Full-depth passable bridge/road/stair/culvert arches preserving walkable & road clearance
//!   behind the vault (`0` solid wall backing segments overlapping any passable opening!),
//! - Engaged pilasters, stepped battered buttresses, dressed stringcourses, projecting cornices,
//!   carved stone balustrades, corbelled terrace balconies, dry drainage scuppers, and
//!   terrain-embedded stepped ashlar footing plinths (`0.00 mm` floating gap).
//!
//! Consumed by `060-O` (`pipeline.rs` / `citadel.rs`), `060-P` (`seed_arcade_builder.gd` /
//! `seed_plinth_builder.gd`), and `060-S` (`world_gen_node.rs`).

use std::collections::{BTreeMap, BTreeSet};

use serde::{Deserialize, Serialize};

use super::super::composition_spec::{
    ArcadeWallSpec, CitadelStairSpec, CompositionSpec, StreetFrontageSpec,
    V06_MAX_ARCH_RECESS_M, V06_MAX_ARCH_SPAN_M, V06_MAX_BLANK_WALL_RUN_M,
    V06_MIN_ARCH_RECESS_M, V06_MIN_ARCH_SPAN_M,
};
use super::super::site_contract::{
    PointQ, SiteError, SupportKind, SupportLink, orient_2d_q, validate_polygon_q,
};
use super::super::types::{
    MIN_PEDESTRIAN_CLEARANCE_Q, MacroField, PLINTH_EMBED_Q, ProtectedVolume, Q,
    ReliefError, ReliefMaterialId, Sha256, StreetGraph, StreetKind, meters_to_q,
};

// ---------------------------------------------------------------------------
// Authoritative v0.6.0 Monumental Arcade Engineering Constants
// ---------------------------------------------------------------------------

/// Strict v0.6 ceiling on any uninterrupted blank retaining wall run (`18.0 m`).
pub const ARCADE_MAX_BLANK_WALL_RUN_M: f64 = V06_MAX_BLANK_WALL_RUN_M;

/// Minimum clear monumental arch span (`6.0 m`).
pub const ARCADE_MIN_ARCH_SPAN_M: f64 = V06_MIN_ARCH_SPAN_M;

/// Maximum clear monumental arch span (`12.0 m`).
pub const ARCADE_MAX_ARCH_SPAN_M: f64 = V06_MAX_ARCH_SPAN_M;

/// Minimum physical carved arch recess depth (`0.8 m`, never a flat sticker).
pub const ARCADE_MIN_RECESS_DEPTH_M: f64 = V06_MIN_ARCH_RECESS_M;

/// Maximum physical carved arch recess depth (`1.2 m`).
pub const ARCADE_MAX_RECESS_DEPTH_M: f64 = V06_MAX_ARCH_RECESS_M;

/// Minimum structural core wall thickness supporting a `0.8-1.2 m` physical recess (`2.4 m`).
pub const ARCADE_MIN_WALL_THICKNESS_M: f64 = 2.4;

/// Default structural core thickness of a monumental multi-tier arcade retaining wall (`3.2 m`).
pub const ARCADE_DEFAULT_WALL_THICKNESS_M: f64 = 3.2;

/// Minimum solid stone backing thickness behind recessed blind vaults (`1.2 m`).
pub const ARCADE_MIN_BLIND_BACKING_M: f64 = 1.2;

/// Default clear vertical headroom beneath passable road/stair/gallery arches (`4.5 m`).
pub const ARCADE_DEFAULT_PASSABLE_HEADROOM_M: f64 = 4.5;

/// Default clear through-passage tunnel depth behind a passable arch (`6.0 m`).
pub const ARCADE_DEFAULT_THROUGH_CLEARANCE_M: f64 = 6.0;

/// Default footing embedment below base terrain datum (`0.50 m >= PLINTH_EMBED_Q`).
pub const ARCADE_DEFAULT_FOOTING_EMBED_M: f64 = 0.50;

/// Minimum engaged pilaster / arch-pier face width (`0.80 m`).
pub const ARCADE_MIN_PIER_WIDTH_M: f64 = 0.80;

/// Default engaged pilaster / arch-pier face width (`1.20 m`).
pub const ARCADE_DEFAULT_PIER_WIDTH_M: f64 = 1.20;

/// Maximum engaged pilaster / arch-pier face width (`1.80 m`).
pub const ARCADE_MAX_PIER_WIDTH_M: f64 = 1.80;

/// Engaged pilaster proud relief forward of the main spandrel face (`0.35 m`).
pub const ARCADE_PILASTER_PROJECTION_M: f64 = 0.35;

/// Horizontal dressed stone stringcourse belt height separating vertical tiers (`0.45 m`).
pub const ARCADE_STRINGCOURSE_HEIGHT_M: f64 = 0.45;

/// Projecting upper stone cornice depth (`0.55 m`).
pub const ARCADE_CORNICE_PROJECTION_M: f64 = 0.55;

/// Stone balustrade / parapet height atop terrace crests and balconies (`1.10 m`).
pub const ARCADE_BALUSTRADE_HEIGHT_M: f64 = 1.10;

/// Target spacing between projecting stone drainage scuppers along stringcourses (`9.0 m`).
pub const ARCADE_SCUPPER_INTERVAL_M: f64 = 9.0;

/// Minimum sub-run length required to emit a solved arcade segment (`2.0 m`).
pub const ARCADE_MIN_SUBRUN_LENGTH_M: f64 = 2.0;

/// Maximum horizontal distance between footing elevation probes along an arcade base (`2.0 m`).
pub const ARCADE_FOOTING_STEP_LEN_M: f64 = 2.0;

/// Dressed ashlar vertical course quantization (`0.375 m = 750 Q`) for footing stepping.
const ASHLAR_COURSE_Q: Q = Q(750);

// ---------------------------------------------------------------------------
// Input Contract Types for `solve_arcade_runs(wall, openings, clearance)`
// ---------------------------------------------------------------------------

/// Semantic role of a passable vaulted arch piercing a monumental retaining wall.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum ArcadeOpeningKind {
    /// Ceremonial or arterial road gatehouse portal (e.g. L15 rampart gate, processional spine).
    RoadGate,
    /// Grand climbing stair portal penetrating a terrace retaining wall.
    StairPortal,
    /// Deep vaulted switchback gallery or pedestrian undercroft passage.
    VaultedPassage,
    /// Elevated bridge or viaduct arch span.
    BridgeArch,
    /// Dry masonry drainage culvert / canal arch (zero static fake water).
    DrainageCulvert,
}

/// Request to carve a full-depth passable vaulted opening through an [`ArcadeWallSpec`].
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct ArcadeOpeningRequest {
    pub id: String,
    pub kind: ArcadeOpeningKind,
    /// Optional world-space XZ point where the crossing road/stair/passage meets the wall.
    pub anchor_xz: Option<[f64; 2]>,
    /// Optional normalized wall station in `0.0..=1.0` when `anchor_xz` is omitted.
    pub station_frac: Option<f64>,
    /// Requested clear horizontal passage width in meters (`>= 6.0 m`; widths `> 12.0 m`
    /// automatically expand into paired monumental arch portals keeping every span in `6..=12 m`).
    pub clear_width_m: f64,
    /// Requested clear vertical passage headroom in meters (`>= clearance.min_headroom_m`).
    pub clear_height_m: f64,
    /// Optional threshold floor elevation in meters (defaults to local wall base elevation).
    pub floor_y_m: Option<f64>,
    /// Optional unit passage axis direction in XZ (defaults to wall outward normal).
    pub passage_dir_xz: Option<[f64; 2]>,
    /// Marks wide ceremonial corridors eligible for twin-arch portal framing.
    pub ceremonial_portal: bool,
}

impl ArcadeOpeningRequest {
    /// Construct a clean opening request anchored at a world XZ coordinate.
    pub fn at_anchor(
        id: impl Into<String>,
        kind: ArcadeOpeningKind,
        anchor_xz: [f64; 2],
        clear_width_m: f64,
        clear_height_m: f64,
        floor_y_m: Option<f64>,
    ) -> Self {
        Self {
            id: id.into(),
            kind,
            anchor_xz: Some(anchor_xz),
            station_frac: None,
            clear_width_m,
            clear_height_m,
            floor_y_m,
            passage_dir_xz: None,
            ceremonial_portal: matches!(kind, ArcadeOpeningKind::RoadGate)
                && clear_width_m > ARCADE_MAX_ARCH_SPAN_M,
        }
    }

    /// Construct a clean opening request anchored at a normalized station `0.0..=1.0`.
    pub fn at_station(
        id: impl Into<String>,
        kind: ArcadeOpeningKind,
        station_frac: f64,
        clear_width_m: f64,
        clear_height_m: f64,
        floor_y_m: Option<f64>,
    ) -> Self {
        Self {
            id: id.into(),
            kind,
            anchor_xz: None,
            station_frac: Some(station_frac),
            clear_width_m,
            clear_height_m,
            floor_y_m,
            passage_dir_xz: None,
            ceremonial_portal: matches!(kind, ArcadeOpeningKind::RoadGate)
                && clear_width_m > ARCADE_MAX_ARCH_SPAN_M,
        }
    }
}

/// Clearance, thickness, embedment, and protected-volume policy for [`solve_arcade_runs`].
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct ArcadeClearancePolicy {
    /// Minimum walkable vertical headroom beneath any passable arch (`>= 2.0 m`).
    pub min_headroom_m: f64,
    /// Minimum clear horizontal span width of any monumental arch opening (`6.0..=12.0 m`).
    pub min_opening_width_m: f64,
    /// Minimum clear passable depth behind every passable opening (`>= wall_thickness_m`).
    pub through_clearance_depth_m: f64,
    /// Extra horizontal safety buffer around `protected_volumes` (`>= 0.0 m`).
    pub protected_margin_m: f64,
    /// Footing embedment below ground/base datum (`>= 0.25 m`, guarantees `0.00 mm` floating gap).
    pub footing_embed_m: f64,
    /// Structural masonry wall thickness (`>= 2.4 m`, supporting `0.8-1.2 m` carved recesses).
    pub wall_thickness_m: f64,
    /// Strict ceiling on contiguous unarticulated blank wall segments (`<= 18.0 m`).
    pub max_blank_run_m: f64,
    /// Protected volumes that solid arcade masonry, buttresses, and balconies must never enter.
    pub protected_volumes: Vec<ProtectedVolume>,
    /// Outward face normal polarity: `+1.0` uses `[-tz, tx]` (South `+Z` for W->E walls),
    /// `-1.0` reverses it, and `0.0` auto-orients downhill when a `MacroField` is supplied.
    pub outward_normal_sign: f64,
}

impl Default for ArcadeClearancePolicy {
    fn default() -> Self {
        Self {
            min_headroom_m: ARCADE_DEFAULT_PASSABLE_HEADROOM_M,
            min_opening_width_m: ARCADE_MIN_ARCH_SPAN_M,
            through_clearance_depth_m: ARCADE_DEFAULT_THROUGH_CLEARANCE_M,
            protected_margin_m: 0.50,
            footing_embed_m: ARCADE_DEFAULT_FOOTING_EMBED_M,
            wall_thickness_m: ARCADE_DEFAULT_WALL_THICKNESS_M,
            max_blank_run_m: ARCADE_MAX_BLANK_WALL_RUN_M,
            protected_volumes: Vec::new(),
            outward_normal_sign: 1.0,
        }
    }
}

impl ArcadeClearancePolicy {
    /// Create a policy pre-populated with protected volumes from a site or composition spec.
    pub fn with_protected_volumes(protected_volumes: Vec<ProtectedVolume>) -> Self {
        Self {
            protected_volumes,
            ..Self::default()
        }
    }

    fn effective_min_headroom_m(&self) -> f64 {
        self.min_headroom_m
            .max(MIN_PEDESTRIAN_CLEARANCE_Q.to_meters() + 0.5)
    }

    fn effective_embed_m(&self) -> f64 {
        self.footing_embed_m.max(PLINTH_EMBED_Q.to_meters())
    }

    fn effective_wall_thickness_m(&self, recess_depth_m: f64) -> f64 {
        self.wall_thickness_m
            .max(ARCADE_MIN_WALL_THICKNESS_M)
            .max(recess_depth_m + ARCADE_MIN_BLIND_BACKING_M)
    }

    fn effective_max_blank_run_m(&self, wall_max_blank_m: f64) -> f64 {
        self.max_blank_run_m
            .min(wall_max_blank_m)
            .min(ARCADE_MAX_BLANK_WALL_RUN_M)
            .max(ARCADE_MIN_ARCH_SPAN_M)
    }
}

// ---------------------------------------------------------------------------
// Output Architectural Geometry Contract (for `060-O`, `060-P`, `060-S`)
// ---------------------------------------------------------------------------

/// Architectural classification of an arcade bay along a wall tier.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum ArcadeBayKind {
    /// Deeply carved blind monumental vaulted arch (`0.8..=1.2 m` physical recess + solid backing).
    RecessedVault,
    /// Full-depth passable vaulted arch opening (`0.0 m` solid backing + open clearance tunnel).
    PassableArch,
    /// Upper-tier deeply recessed arched gallery / loggia niche (`0.8..=1.2 m` recess + balustrade).
    RecessedNicheGallery,
    /// Short buttressed ashlar transition shoulder (`< 7.6 m`, strictly `<= 18.0 m`).
    ButtressedSolidBay,
}

impl ArcadeBayKind {
    /// Returns `true` if this bay is a true vaulted monumental arch (passable or recessed).
    #[inline]
    pub const fn is_monumental_arch(self) -> bool {
        matches!(
            self,
            Self::RecessedVault | Self::PassableArch | Self::RecessedNicheGallery
        )
    }

    /// Returns `true` if this bay is a recessed blind/gallery arch requiring `0.8..=1.2 m` recess.
    #[inline]
    pub const fn is_recessed_arch(self) -> bool {
        matches!(self, Self::RecessedVault | Self::RecessedNicheGallery)
    }
}

/// Verified open 3D clearance tunnel behind a [`ArcadeBayKind::PassableArch`].
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct PassableClearanceVolume {
    pub opening_id: String,
    pub bay_id: String,
    pub station_range_m: [f64; 2],
    pub floor_y_q: Q,
    pub crown_y_q: Q,
    /// Center of the outer facade entrance threshold.
    pub entry_center_xyz_q: [Q; 3],
    /// Center of the inner rear exit behind the retaining wall (`0` solid wall backing!).
    pub exit_center_xyz_q: [Q; 3],
    /// Unit vector pointing from outer entrance into the wall/terrace behind.
    pub passage_dir_xz: [f64; 2],
    pub clear_width_q: Q,
    pub clear_height_q: Q,
    pub clear_through_depth_q: Q,
    /// Audited count of [`ArcadeSolidBackingSegment`]s overlapping this tunnel (invariant: `0`).
    pub blocking_solid_count: u32,
}

/// Single articulated bay on one tier of a monumental vaulted arcade retaining wall.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct ArcadeArchBaySpec {
    pub id: String,
    pub tier_index: u8,
    pub bay_index: u16,
    pub kind: ArcadeBayKind,
    pub opening_id: Option<String>,
    pub opening_kind: Option<ArcadeOpeningKind>,
    pub station_range_m: [f64; 2],
    pub span_start_xz_q: [Q; 2],
    pub span_end_xz_q: [Q; 2],
    pub center_xz_q: [Q; 2],
    pub tangent_xz: [f64; 2],
    pub outward_normal_xz: [f64; 2],
    /// Clear arch span width in meters (`6.0..=12.0 m` for all monumental arches).
    pub span_width_m: f64,
    pub span_width_q: Q,
    /// True physical carved vault depth in meters (`0.8..=1.2 m` for recessed vaults;
    /// full wall thickness for full-depth passable arches).
    pub recess_depth_m: f64,
    pub recess_depth_q: Q,
    /// Remaining solid backing masonry thickness behind the cavity (`0.0` for `PassableArch`).
    pub solid_backing_thickness_m: f64,
    pub has_solid_backing: bool,
    pub sill_y_q: Q,
    pub springing_y_q: Q,
    pub crown_y_q: Q,
    pub extrados_top_y_q: Q,
    pub clear_height_q: Q,
    /// Odd count of radial wedge voussoirs (includes centered projecting keystone).
    pub voussoir_count: u8,
    pub voussoir_ring_depth_q: Q,
    pub keystone_projection_q: Q,
    pub passable_clearance: Option<PassableClearanceVolume>,
    pub material: ReliefMaterialId,
    pub module_hint: String,
}

/// Explicit solid masonry core segment behind non-passable bays, piers, and spandrels.
///
/// Never emitted behind any [`ArcadeBayKind::PassableArch`] opening!
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct ArcadeSolidBackingSegment {
    pub id: String,
    pub tier_index: u8,
    pub station_range_m: [f64; 2],
    pub start_xz_q: [Q; 2],
    pub end_xz_q: [Q; 2],
    pub outward_normal_xz: [f64; 2],
    pub lo_y_q: Q,
    pub hi_y_q: Q,
    /// Distance inset behind outer facade face (`0.0` at piers/spandrels; `0.8..=1.2 m` behind vaults).
    pub front_inset_m: f64,
    /// Solid core thickness extending back from `front_inset_m` to the rear retaining face.
    pub thickness_m: f64,
    pub material: ReliefMaterialId,
}

/// Engaged vertical masonry pilaster framing consecutive vaulted bays.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct ArcadePilasterSpec {
    pub id: String,
    pub station_m: f64,
    pub center_xz_q: [Q; 2],
    pub tangent_xz: [f64; 2],
    pub outward_normal_xz: [f64; 2],
    pub width_q: Q,
    pub projection_q: Q,
    pub base_y_q: Q,
    pub top_y_q: Q,
    pub has_capital: bool,
    pub has_plinth_base: bool,
    pub material: ReliefMaterialId,
}

/// Stepped battered structural counterfort buttress bracing a monumental retaining wall.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct ArcadeButtressSpec {
    pub id: String,
    pub station_m: f64,
    pub base_xz_q: [Q; 2],
    pub outward_normal_xz: [f64; 2],
    pub width_q: Q,
    pub base_projection_q: Q,
    pub top_projection_q: Q,
    pub base_y_q: Q,
    pub top_y_q: Q,
    pub step_count: u8,
    pub exposed_gap_q: Q,
    pub material: ReliefMaterialId,
    pub module_hint: String,
}

/// Carved stone balustrade along crest parapets, upper loggia galleries, and terrace balconies.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct ArcadeBalustradeSpec {
    pub id: String,
    pub tier_index: u8,
    pub station_range_m: [f64; 2],
    pub start_xz_q: [Q; 2],
    pub end_xz_q: [Q; 2],
    pub outward_normal_xz: [f64; 2],
    pub base_y_q: Q,
    pub top_y_q: Q,
    pub thickness_q: Q,
    pub baluster_spacing_q: Q,
    pub newel_post_count: u16,
    pub is_crest_parapet: bool,
    pub material: ReliefMaterialId,
}

/// Cantilevered corbelled stone terrace balcony projecting from a mid/upper arcade stringcourse.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct ArcadeTerraceBalconySpec {
    pub id: String,
    pub tier_index: u8,
    pub station_range_m: [f64; 2],
    pub center_xz_q: [Q; 2],
    pub tangent_xz: [f64; 2],
    pub outward_normal_xz: [f64; 2],
    pub length_q: Q,
    pub projection_q: Q,
    pub deck_y_q: Q,
    pub slab_thickness_q: Q,
    pub corbel_count: u8,
    pub has_balustrade: bool,
    pub material: ReliefMaterialId,
    pub module_hint: String,
}

/// Carved projecting stone drainage scupper beneath a stringcourse or terrace cornice (dry by default).
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct ArcadeScupperSpec {
    pub id: String,
    pub tier_index: u8,
    pub station_m: f64,
    pub outlet_xz_q: [Q; 2],
    pub outward_normal_xz: [f64; 2],
    pub invert_y_q: Q,
    pub projection_q: Q,
    pub channel_width_q: Q,
    pub dry_by_default: bool,
    pub material: ReliefMaterialId,
}

/// Dressed horizontal ashlar stringcourse belt or projecting top cornice.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct ArcadeStringcourseSpec {
    pub tier_index: u8,
    pub start_xz_q: [Q; 2],
    pub end_xz_q: [Q; 2],
    pub outward_normal_xz: [f64; 2],
    pub lo_y_q: Q,
    pub hi_y_q: Q,
    pub projection_q: Q,
    pub is_top_cornice: bool,
    pub material: ReliefMaterialId,
}

/// Terrain-embedded stepped ashlar footing plinth beneath the arcade base (`0.00 mm` floating gap).
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct ArcadeFootingStepSpec {
    pub station_range_m: [f64; 2],
    pub start_xz_q: [Q; 2],
    pub end_xz_q: [Q; 2],
    pub terrain_min_y_q: Q,
    pub footing_base_y_q: Q,
    pub plinth_top_y_q: Q,
    pub footing_width_q: Q,
    pub exposed_gap_q: Q,
    pub material: ReliefMaterialId,
}

/// Per-tier summary of a solved monumental arcade wall run.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct ArcadeTierSummary {
    pub tier_index: u8,
    pub lo_y_q: Q,
    pub hi_y_q: Q,
    pub bay_count: usize,
    pub monumental_arch_count: usize,
    pub passable_arch_count: usize,
    pub recessed_vault_count: usize,
    pub max_blank_run_m: f64,
}

/// Self-audited architectural acceptance metrics for a [`SolvedArcadeRun`].
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct ArcadeRunMetrics {
    pub total_length_m: f64,
    pub total_height_m: f64,
    pub tier_count: u8,
    pub total_bay_count: usize,
    pub monumental_arch_count: usize,
    pub passable_arch_count: usize,
    pub recessed_arch_count: usize,
    pub max_contiguous_blank_run_m: f64,
    pub min_arch_span_m: f64,
    pub max_arch_span_m: f64,
    pub min_recess_depth_m: f64,
    pub max_recess_depth_m: f64,
    pub passable_backing_violations: u32,
    pub max_footing_gap_q: Q,
    pub pilaster_count: usize,
    pub buttress_count: usize,
    pub balustrade_count: usize,
    pub balcony_count: usize,
    pub scupper_count: usize,
}

/// Complete, deterministic, multi-tier architectural facade solution for one continuous arcade run.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct SolvedArcadeRun {
    pub id: String,
    pub source_wall_id: String,
    pub district_id: String,
    pub material_palette: String,
    pub module_asset_ids: Vec<String>,
    pub polyline_xz_q: Vec<[Q; 2]>,
    pub outward_normal_sign: f64,
    pub wall_thickness_q: Q,
    pub base_elevation_q: Q,
    pub top_elevation_q: Q,
    pub tiers: Vec<ArcadeTierSummary>,
    pub bays: Vec<ArcadeArchBaySpec>,
    pub solid_backing_segments: Vec<ArcadeSolidBackingSegment>,
    pub pilasters: Vec<ArcadePilasterSpec>,
    pub buttresses: Vec<ArcadeButtressSpec>,
    pub balustrades: Vec<ArcadeBalustradeSpec>,
    pub balconies: Vec<ArcadeTerraceBalconySpec>,
    pub scuppers: Vec<ArcadeScupperSpec>,
    pub stringcourses: Vec<ArcadeStringcourseSpec>,
    pub footing_steps: Vec<ArcadeFootingStepSpec>,
    pub metrics: ArcadeRunMetrics,
    pub owner_id: u32,
}

impl SolvedArcadeRun {
    /// Strictly audit every hard v0.6 architectural acceptance invariant on this run.
    pub fn validate(&self) -> Result<(), ReliefError> {
        if self.polyline_xz_q.len() < 2 {
            return Err(invalid_arcade(format!(
                "arcade run '{}' requires >= 2 polyline vertices",
                self.id
            )));
        }
        if self.metrics.max_contiguous_blank_run_m > ARCADE_MAX_BLANK_WALL_RUN_M + 1e-6 {
            return Err(invalid_arcade(format!(
                "arcade run '{}' max_contiguous_blank_run_m {:.2}m exceeds {:.1}m ceiling",
                self.id, self.metrics.max_contiguous_blank_run_m, ARCADE_MAX_BLANK_WALL_RUN_M
            )));
        }
        if self.metrics.max_footing_gap_q > Q::ZERO {
            return Err(invalid_arcade(format!(
                "arcade run '{}' footing gap {} Q > 0 (0.00 mm required)",
                self.id, self.metrics.max_footing_gap_q
            )));
        }
        for bay in &self.bays {
            if bay.kind.is_monumental_arch() {
                if bay.span_width_m + 1e-6 < ARCADE_MIN_ARCH_SPAN_M
                    || bay.span_width_m - 1e-6 > ARCADE_MAX_ARCH_SPAN_M
                {
                    return Err(invalid_arcade(format!(
                        "arcade run '{}' bay '{}' span {:.2}m outside [{:.1}, {:.1}]m",
                        self.id,
                        bay.id,
                        bay.span_width_m,
                        ARCADE_MIN_ARCH_SPAN_M,
                        ARCADE_MAX_ARCH_SPAN_M
                    )));
                }
            }
            if bay.kind.is_recessed_arch() {
                if bay.recess_depth_m + 1e-6 < ARCADE_MIN_RECESS_DEPTH_M
                    || bay.recess_depth_m - 1e-6 > ARCADE_MAX_RECESS_DEPTH_M
                {
                    return Err(invalid_arcade(format!(
                        "arcade run '{}' bay '{}' recess {:.3}m outside [{:.1}, {:.1}]m",
                        self.id,
                        bay.id,
                        bay.recess_depth_m,
                        ARCADE_MIN_RECESS_DEPTH_M,
                        ARCADE_MAX_RECESS_DEPTH_M
                    )));
                }
                if !bay.has_solid_backing || bay.solid_backing_thickness_m < ARCADE_MIN_BLIND_BACKING_M - 1e-6 {
                    return Err(invalid_arcade(format!(
                        "arcade run '{}' recessed bay '{}' missing structural solid backing",
                        self.id, bay.id
                    )));
                }
            }
            if bay.kind == ArcadeBayKind::PassableArch {
                if bay.has_solid_backing || bay.solid_backing_thickness_m > 1e-9 {
                    return Err(invalid_arcade(format!(
                        "arcade run '{}' passable arch '{}' has forbidden solid backing ({:.3}m)",
                        self.id, bay.id, bay.solid_backing_thickness_m
                    )));
                }
                let Some(clear) = &bay.passable_clearance else {
                    return Err(invalid_arcade(format!(
                        "arcade run '{}' passable arch '{}' missing PassableClearanceVolume",
                        self.id, bay.id
                    )));
                };
                if clear.blocking_solid_count != 0 {
                    return Err(invalid_arcade(format!(
                        "arcade run '{}' passable arch '{}' blocked by {} solid segments",
                        self.id, bay.id, clear.blocking_solid_count
                    )));
                }
                if clear.clear_height_q < MIN_PEDESTRIAN_CLEARANCE_Q {
                    return Err(invalid_arcade(format!(
                        "arcade run '{}' passable arch '{}' clear height {} Q < pedestrian minimum",
                        self.id, bay.id, clear.clear_height_q
                    )));
                }
            }
        }
        verify_no_solid_backing_blocks_passable_arches(self)?;
        if self.scuppers.iter().any(|s| !s.dry_by_default) {
            return Err(invalid_arcade(format!(
                "arcade run '{}' scuppers must be dry_by_default (zero static fake water)",
                self.id
            )));
        }
        Ok(())
    }
}

// ---------------------------------------------------------------------------
// Primary Public Entry Points (`solve_arcade_runs`)
// ---------------------------------------------------------------------------

/// Solve full multi-tier vaulted arcade articulation along an [`ArcadeWallSpec`] given
/// passable opening requests and clearance / protected-volume policy.
///
/// Splits cleanly around any `clearance.protected_volumes` intrusions and guarantees:
/// - `max_contiguous_blank_run_m <= 18.0 m` (and `<= wall.max_blank_run_m`),
/// - every monumental arch span in `6.0..=12.0 m`,
/// - every recessed vault / gallery recess depth in `0.8..=1.2 m`,
/// - `0` solid backing segments overlapping any passable arch clearance tunnel,
/// - `0.00 mm` footing gaps (`exposed_gap_q == Q::ZERO`).
pub fn solve_arcade_runs(
    wall: &ArcadeWallSpec,
    openings: &[ArcadeOpeningRequest],
    clearance: &ArcadeClearancePolicy,
) -> Vec<SolvedArcadeRun> {
    solve_arcade_runs_on_field(wall, openings, clearance, None)
}

/// Terrain-aware variant of [`solve_arcade_runs`] sampling `field` for stepped footings,
/// buttress bases, and optional automatic downhill face orientation.
pub fn solve_arcade_runs_on_field(
    wall: &ArcadeWallSpec,
    openings: &[ArcadeOpeningRequest],
    clearance: &ArcadeClearancePolicy,
    field: Option<&dyn MacroField>,
) -> Vec<SolvedArcadeRun> {
    if wall.polyline_xz.len() < 2
        || !wall.base_elevation_m.is_finite()
        || !wall.top_elevation_m.is_finite()
        || wall.top_elevation_m <= wall.base_elevation_m
    {
        return Vec::new();
    }

    let recess_depth_m = wall
        .recess_depth_m
        .clamp(ARCADE_MIN_RECESS_DEPTH_M, ARCADE_MAX_RECESS_DEPTH_M);
    let wall_thickness_m = clearance.effective_wall_thickness_m(recess_depth_m);
    let max_blank_run_m = clearance.effective_max_blank_run_m(wall.max_blank_run_m);
    let target_span_m = wall
        .arch_span_m
        .clamp(ARCADE_MIN_ARCH_SPAN_M, ARCADE_MAX_ARCH_SPAN_M);
    let buttress_spacing_m = wall
        .buttress_spacing_m
        .clamp(ARCADE_MIN_ARCH_SPAN_M, max_blank_run_m);
    let tier_count = wall.tier_count.max(1);

    let outward_sign = resolve_outward_normal_sign(&wall.polyline_xz, clearance, field);

    // 1. Split polyline cleanly around any ProtectedVolumes (with horizontal safety margin).
    let sub_polylines = split_polyline_around_protected(
        &wall.polyline_xz,
        wall.base_elevation_m,
        wall.top_elevation_m,
        &clearance.protected_volumes,
        clearance.protected_margin_m.max(0.0),
    );
    if sub_polylines.is_empty() {
        return Vec::new();
    }

    // 2. Ensure every explicit `wall.passable_arch_ids` entry is represented in `effective_openings`.
    let effective_openings =
        merge_wall_passable_arch_ids(wall, openings, clearance.effective_min_headroom_m());

    let multi = sub_polylines.len() > 1;
    let mut solved = Vec::with_capacity(sub_polylines.len());

    for (seg_idx, sub_poly) in sub_polylines.into_iter().enumerate() {
        let poly_len = polyline_length_2d(&sub_poly);
        if poly_len < ARCADE_MIN_SUBRUN_LENGTH_M {
            continue;
        }
        let run_id = if multi {
            format!("{}_seg_{:02}", wall.id, seg_idx)
        } else {
            wall.id.clone()
        };

        let run = solve_single_arcade_subrun(
            &run_id,
            wall,
            &sub_poly,
            poly_len,
            outward_sign,
            recess_depth_m,
            wall_thickness_m,
            max_blank_run_m,
            target_span_m,
            buttress_spacing_m,
            tier_count,
            &effective_openings,
            clearance,
            field,
            seg_idx,
            multi,
        );
        solved.push(run);
    }

    solved.sort_by(|a, b| a.id.cmp(&b.id));
    solved
}

/// Derive concrete world-space [`ArcadeOpeningRequest`]s for an [`ArcadeWallSpec`] from
/// v0.6 [`StreetFrontageSpec`]s, Citadel grand stairs, optional v0.5 [`StreetGraph`]
/// edges/underpasses, and all authored `wall.passable_arch_ids`.
pub fn derive_openings_for_arcade_wall(
    wall: &ArcadeWallSpec,
    street_frontages: &[StreetFrontageSpec],
    grand_stairs: &[CitadelStairSpec],
    streets: Option<&StreetGraph>,
) -> Vec<ArcadeOpeningRequest> {
    let wall_len = polyline_length_2d(&wall.polyline_xz);
    if wall_len < ARCADE_MIN_SUBRUN_LENGTH_M {
        return Vec::new();
    }

    // Collect candidate geometric crossings along the wall from streets & grand stairs.
    #[derive(Debug, Clone)]
    struct CrossingCandidate {
        source_id: String,
        station_m: f64,
        anchor_xz: [f64; 2],
        dir_xz: [f64; 2],
        width_m: f64,
        floor_y_m: f64,
        kind: ArcadeOpeningKind,
        ceremonial: bool,
        used: bool,
    }

    let mut candidates: Vec<CrossingCandidate> = Vec::new();

    // A. v0.6 StreetFrontageSpec crossings or close approach endpoints.
    for st in street_frontages {
        if let Some((station_m, anchor, dir_xz, dist_m)) =
            find_polyline_crossing_or_approach(&wall.polyline_xz, &st.polyline_xz, 14.0)
        {
            if dist_m <= 14.0 {
                let kind = match st.kind {
                    StreetKind::MainAxis => ArcadeOpeningKind::RoadGate,
                    StreetKind::StairStreet => ArcadeOpeningKind::StairPortal,
                    StreetKind::SwitchbackBridge => ArcadeOpeningKind::BridgeArch,
                    _ => ArcadeOpeningKind::VaultedPassage,
                };
                let floor_y = st.elevation_band_m[0]
                    .max(wall.base_elevation_m)
                    .min(wall.top_elevation_m - ARCADE_DEFAULT_PASSABLE_HEADROOM_M - 0.5)
                    .max(wall.base_elevation_m);
                candidates.push(CrossingCandidate {
                    source_id: st.id.clone(),
                    station_m,
                    anchor_xz: anchor,
                    dir_xz,
                    width_m: st.width_m.max(ARCADE_MIN_ARCH_SPAN_M),
                    floor_y_m: floor_y,
                    kind,
                    ceremonial: st.is_ceremonial_axis || st.width_m > ARCADE_MAX_ARCH_SPAN_M,
                    used: false,
                });
            }
        }
    }

    // B. Citadel ceremonial grand stairs touching or crossing this wall.
    for stair in grand_stairs {
        let stair_poly = [
            [stair.from_xyz[0], stair.from_xyz[2]],
            [stair.to_xyz[0], stair.to_xyz[2]],
        ];
        if let Some((station_m, anchor, dir_xz, dist_m)) =
            find_polyline_crossing_or_approach(&wall.polyline_xz, &stair_poly, 10.0)
        {
            if dist_m <= 10.0 {
                let floor_y = stair.from_xyz[1]
                    .min(stair.to_xyz[1])
                    .max(wall.base_elevation_m)
                    .min((wall.top_elevation_m - ARCADE_DEFAULT_PASSABLE_HEADROOM_M - 0.5).max(wall.base_elevation_m));
                candidates.push(CrossingCandidate {
                    source_id: stair.id.clone(),
                    station_m,
                    anchor_xz: anchor,
                    dir_xz,
                    width_m: stair.width_m.max(ARCADE_MIN_ARCH_SPAN_M),
                    floor_y_m: floor_y,
                    kind: ArcadeOpeningKind::StairPortal,
                    ceremonial: stair.width_m >= 10.0,
                    used: false,
                });
            }
        }
    }

    // C. Optional v0.5 StreetGraph crossings.
    if let Some(graph) = streets {
        for edge in &graph.edges {
            if edge.waypoints_q.len() < 2 {
                continue;
            }
            let epoly: Vec<[f64; 2]> = edge
                .waypoints_q
                .iter()
                .map(|p| [p[0].to_meters(), p[2].to_meters()])
                .collect();
            if let Some((station_m, anchor, dir_xz, dist_m)) =
                find_polyline_crossing_or_approach(&wall.polyline_xz, &epoly, 8.0)
            {
                if dist_m <= 8.0 {
                    let avg_y = edge.waypoints_q.iter().map(|p| p[1].to_meters()).sum::<f64>()
                        / (edge.waypoints_q.len() as f64);
                    if avg_y >= wall.base_elevation_m - 2.0
                        && avg_y <= wall.top_elevation_m - 2.0
                    {
                        let kind = match edge.kind {
                            StreetKind::MainAxis => ArcadeOpeningKind::RoadGate,
                            StreetKind::StairStreet => ArcadeOpeningKind::StairPortal,
                            StreetKind::SwitchbackBridge => ArcadeOpeningKind::BridgeArch,
                            _ => ArcadeOpeningKind::VaultedPassage,
                        };
                        candidates.push(CrossingCandidate {
                            source_id: edge.id.clone(),
                            station_m,
                            anchor_xz: anchor,
                            dir_xz,
                            width_m: edge.width_q.to_meters().max(ARCADE_MIN_ARCH_SPAN_M),
                            floor_y_m: avg_y.max(wall.base_elevation_m),
                            kind,
                            ceremonial: edge.kind == StreetKind::MainAxis,
                            used: false,
                        });
                    }
                }
            }
        }
    }

    // Sort candidates deterministically by (station_m, source_id) and deduplicate near-identical crossings.
    candidates.sort_by(|a, b| {
        a.station_m
            .total_cmp(&b.station_m)
            .then_with(|| a.source_id.cmp(&b.source_id))
    });
    let mut deduped: Vec<CrossingCandidate> = Vec::new();
    for cand in candidates {
        if let Some(last) = deduped.last_mut() {
            if (cand.station_m - last.station_m).abs() < 8.0 {
                // Keep the wider / more ceremonial crossing at this station.
                if cand.ceremonial && !last.ceremonial || cand.width_m > last.width_m {
                    *last = cand;
                }
                continue;
            }
        }
        deduped.push(cand);
    }

    let mut sorted_arch_ids: Vec<&str> = wall
        .passable_arch_ids
        .iter()
        .map(String::as_str)
        .collect();
    sorted_arch_ids.sort_unstable();

    let mut out: Vec<ArcadeOpeningRequest> = Vec::new();
    let total_authored = sorted_arch_ids.len().max(1);

    // Bind every explicitly authored `passable_arch_id` (in canonical sorted order for
    // bit-exact order-invariance) to either its best crossing candidate or a well-distributed
    // architectural station respecting geographic hints (west/east/center).
    for (idx, arch_id) in sorted_arch_ids.iter().enumerate() {
        let inferred_kind = infer_opening_kind_from_id(arch_id);
        let lower = arch_id.to_ascii_lowercase();
        let prefers_ceremonial = lower.contains("gate")
            || lower.contains("spine")
            || lower.contains("grand_stair")
            || lower.contains("l15");

        let mut best_cand_idx: Option<usize> = None;
        let mut best_score = f64::INFINITY;

        for (ci, cand) in deduped.iter().enumerate() {
            if cand.used {
                continue;
            }
            let frac = cand.station_m / wall_len;
            let mut score = 0.0_f64;
            if prefers_ceremonial && !cand.ceremonial {
                score += 4.0;
            }
            if lower.contains("west") && frac > 0.55 {
                score += 6.0;
            }
            if lower.contains("east") && frac < 0.45 {
                score += 6.0;
            }
            if cand.kind == inferred_kind {
                score -= 2.0;
            }
            if score < best_score {
                best_score = score;
                best_cand_idx = Some(ci);
            }
        }

        if let Some(ci) = best_cand_idx.filter(|_| best_score < 4.5) {
            let cand = &mut deduped[ci];
            cand.used = true;
            let clear_h = default_headroom_for_kind(inferred_kind, wall);
            out.push(ArcadeOpeningRequest {
                id: (*arch_id).to_string(),
                kind: inferred_kind,
                anchor_xz: Some(cand.anchor_xz),
                station_frac: None,
                clear_width_m: cand.width_m.max(wall.arch_span_m.clamp(ARCADE_MIN_ARCH_SPAN_M, ARCADE_MAX_ARCH_SPAN_M)),
                clear_height_m: clear_h,
                floor_y_m: Some(cand.floor_y_m),
                passage_dir_xz: Some(cand.dir_xz),
                ceremonial_portal: cand.ceremonial || prefers_ceremonial,
            });
        } else {
            let station_frac = choose_geographic_station_frac(arch_id, idx, total_authored);
            let clear_w = if prefers_ceremonial {
                wall.arch_span_m.max(9.0).clamp(ARCADE_MIN_ARCH_SPAN_M, ARCADE_MAX_ARCH_SPAN_M)
            } else {
                wall.arch_span_m.clamp(ARCADE_MIN_ARCH_SPAN_M, ARCADE_MAX_ARCH_SPAN_M)
            };
            let clear_h = default_headroom_for_kind(inferred_kind, wall);
            out.push(ArcadeOpeningRequest {
                id: (*arch_id).to_string(),
                kind: inferred_kind,
                anchor_xz: None,
                station_frac: Some(station_frac),
                clear_width_m: clear_w,
                clear_height_m: clear_h,
                floor_y_m: Some(wall.base_elevation_m),
                passage_dir_xz: None,
                ceremonial_portal: prefers_ceremonial,
            });
        }
    }

    // Include any remaining unmatched physical street/stair crossings so NO road is ever walled off!
    for cand in deduped.into_iter().filter(|c| !c.used) {
        let clear_h = default_headroom_for_kind(cand.kind, wall);
        out.push(ArcadeOpeningRequest {
            id: format!("{}_cross_{}", wall.id, cand.source_id),
            kind: cand.kind,
            anchor_xz: Some(cand.anchor_xz),
            station_frac: None,
            clear_width_m: cand.width_m.max(ARCADE_MIN_ARCH_SPAN_M),
            clear_height_m: clear_h,
            floor_y_m: Some(cand.floor_y_m),
            passage_dir_xz: Some(cand.dir_xz),
            ceremonial_portal: cand.ceremonial,
        });
    }

    out.sort_by(|a, b| a.id.cmp(&b.id));
    out
}

/// Solve ALL monumental arcade retaining walls declared in a v0.6 [`CompositionSpec`].
pub fn solve_composition_arcades(
    spec: &CompositionSpec,
    streets: Option<&StreetGraph>,
    field: Option<&dyn MacroField>,
) -> Vec<SolvedArcadeRun> {
    let mut walls: Vec<&ArcadeWallSpec> = spec.arcade_walls.iter().collect();
    walls.sort_by(|a, b| a.id.cmp(&b.id));

    let grand_stairs: Vec<CitadelStairSpec> = spec
        .citadel_clusters
        .iter()
        .flat_map(|c| c.grand_stairs.iter().cloned())
        .collect();

    let clearance = ArcadeClearancePolicy::with_protected_volumes(spec.protected_volumes.clone());
    let mut all_runs = Vec::new();

    for wall in walls {
        let openings =
            derive_openings_for_arcade_wall(wall, &spec.street_frontages, &grand_stairs, streets);
        let runs = solve_arcade_runs_on_field(wall, &openings, &clearance, field);
        all_runs.extend(runs);
    }

    all_runs.sort_by(|a, b| a.id.cmp(&b.id));
    all_runs
}

/// Verify mathematically that ZERO [`ArcadeSolidBackingSegment`]s overlap any
/// [`PassableClearanceVolume`] in `(station_m, elevation_y)` on `run`.
pub fn verify_no_solid_backing_blocks_passable_arches(
    run: &SolvedArcadeRun,
) -> Result<(), ReliefError> {
    for bay in &run.bays {
        if bay.kind != ArcadeBayKind::PassableArch {
            continue;
        }
        let Some(clear) = &bay.passable_clearance else {
            return Err(invalid_arcade(format!(
                "passable arch '{}' in '{}' missing PassableClearanceVolume",
                bay.id, run.id
            )));
        };
        for seg in &run.solid_backing_segments {
            if solid_segment_overlaps_clearance(seg, clear) {
                return Err(invalid_arcade(format!(
                    "solid backing '{}' overlaps passable arch '{}' (station [{:.2},{:.2}] vs [{:.2},{:.2}], y [{},{}] vs [{},{}])",
                    seg.id,
                    bay.id,
                    seg.station_range_m[0],
                    seg.station_range_m[1],
                    clear.station_range_m[0],
                    clear.station_range_m[1],
                    seg.lo_y_q.0,
                    seg.hi_y_q.0,
                    clear.floor_y_q.0,
                    clear.crown_y_q.0
                )));
            }
        }
        // Also ensure no footing plinth curb rises above a passable arch threshold floor.
        for fs in &run.footing_steps {
            let s_overlap = fs.station_range_m[0] < clear.station_range_m[1] - 1e-4
                && fs.station_range_m[1] > clear.station_range_m[0] + 1e-4;
            if s_overlap && fs.plinth_top_y_q > clear.floor_y_q {
                return Err(invalid_arcade(format!(
                    "footing plinth [{:.2},{:.2}] top {} Q blocks passable arch '{}' threshold {} Q",
                    fs.station_range_m[0],
                    fs.station_range_m[1],
                    fs.plinth_top_y_q.0,
                    bay.id,
                    clear.floor_y_q.0
                )));
            }
        }
    }
    Ok(())
}

/// Compute a canonical order-invariant FIPS 180-4 SHA-256 digest over a slice of [`SolvedArcadeRun`]s.
pub fn arcade_runs_digest(runs: &[SolvedArcadeRun]) -> [u8; 32] {
    let mut sorted: Vec<&SolvedArcadeRun> = runs.iter().collect();
    sorted.sort_by(|a, b| a.id.cmp(&b.id));

    let mut h = Sha256::new();
    h.update(b"SEED_ARCADE_V6");
    h.update(&(sorted.len() as u64).to_le_bytes());

    for r in sorted {
        hash_str(&mut h, &r.id);
        hash_str(&mut h, &r.source_wall_id);
        hash_str(&mut h, &r.district_id);
        hash_str(&mut h, &r.material_palette);
        h.update(&r.wall_thickness_q.0.to_le_bytes());
        h.update(&r.base_elevation_q.0.to_le_bytes());
        h.update(&r.top_elevation_q.0.to_le_bytes());
        h.update(&r.owner_id.to_le_bytes());

        h.update(&(r.polyline_xz_q.len() as u32).to_le_bytes());
        for pt in &r.polyline_xz_q {
            h.update(&pt[0].0.to_le_bytes());
            h.update(&pt[1].0.to_le_bytes());
        }

        h.update(&(r.bays.len() as u32).to_le_bytes());
        for b in &r.bays {
            hash_str(&mut h, &b.id);
            h.update(&[b.tier_index, bay_kind_code(b.kind), b.voussoir_count, u8::from(b.has_solid_backing)]);
            h.update(&b.bay_index.to_le_bytes());
            h.update(&b.span_width_q.0.to_le_bytes());
            h.update(&b.recess_depth_q.0.to_le_bytes());
            h.update(&b.sill_y_q.0.to_le_bytes());
            h.update(&b.springing_y_q.0.to_le_bytes());
            h.update(&b.crown_y_q.0.to_le_bytes());
            h.update(&b.center_xz_q[0].0.to_le_bytes());
            h.update(&b.center_xz_q[1].0.to_le_bytes());
            if let Some(c) = &b.passable_clearance {
                hash_str(&mut h, &c.opening_id);
                h.update(&c.clear_width_q.0.to_le_bytes());
                h.update(&c.clear_height_q.0.to_le_bytes());
                h.update(&c.clear_through_depth_q.0.to_le_bytes());
                h.update(&c.blocking_solid_count.to_le_bytes());
            }
        }

        h.update(&(r.solid_backing_segments.len() as u32).to_le_bytes());
        for s in &r.solid_backing_segments {
            hash_str(&mut h, &s.id);
            h.update(&[s.tier_index]);
            h.update(&s.lo_y_q.0.to_le_bytes());
            h.update(&s.hi_y_q.0.to_le_bytes());
            h.update(&s.start_xz_q[0].0.to_le_bytes());
            h.update(&s.end_xz_q[0].0.to_le_bytes());
        }

        h.update(&(r.pilasters.len() as u32).to_le_bytes());
        for p in &r.pilasters {
            h.update(&p.center_xz_q[0].0.to_le_bytes());
            h.update(&p.center_xz_q[1].0.to_le_bytes());
            h.update(&p.width_q.0.to_le_bytes());
        }

        h.update(&(r.buttresses.len() as u32).to_le_bytes());
        for bt in &r.buttresses {
            h.update(&bt.base_xz_q[0].0.to_le_bytes());
            h.update(&bt.base_xz_q[1].0.to_le_bytes());
            h.update(&bt.base_y_q.0.to_le_bytes());
            h.update(&bt.top_y_q.0.to_le_bytes());
        }

        h.update(&(r.balustrades.len() as u32).to_le_bytes());
        h.update(&(r.balconies.len() as u32).to_le_bytes());
        h.update(&(r.scuppers.len() as u32).to_le_bytes());
        h.update(&(r.footing_steps.len() as u32).to_le_bytes());
        for fs in &r.footing_steps {
            h.update(&fs.footing_base_y_q.0.to_le_bytes());
            h.update(&fs.exposed_gap_q.0.to_le_bytes());
        }
    }

    h.finalize()
}

// ---------------------------------------------------------------------------
// Core Multi-Tier Bay Partitioning & Architectural Element Assembly
// ---------------------------------------------------------------------------

#[derive(Debug, Clone)]
struct ResolvedOpeningSlot {
    opening_id: String,
    kind: ArcadeOpeningKind,
    s_start: f64,
    s_end: f64,
    floor_y_m: f64,
    clear_height_m: f64,
    passage_dir_xz: Option<[f64; 2]>,
    tier_index: u8,
}

#[derive(Debug, Clone, Copy)]
struct BayInterval {
    s_start: f64,
    s_end: f64,
    kind: ArcadeBayKind,
    opening_slot_idx: Option<usize>,
}

#[allow(clippy::too_many_arguments)]
fn solve_single_arcade_subrun(
    run_id: &str,
    wall: &ArcadeWallSpec,
    poly: &[[f64; 2]],
    poly_len: f64,
    outward_sign: f64,
    recess_depth_m: f64,
    wall_thickness_m: f64,
    max_blank_run_m: f64,
    target_span_m: f64,
    buttress_spacing_m: f64,
    tier_count: u8,
    openings: &[ArcadeOpeningRequest],
    clearance: &ArcadeClearancePolicy,
    field: Option<&dyn MacroField>,
    seg_idx: usize,
    is_split: bool,
) -> SolvedArcadeRun {
    let base_y = wall.base_elevation_m;
    let top_y = wall.top_elevation_m;
    let total_h = (top_y - base_y).max(3.5);
    let embed_m = clearance.effective_embed_m();
    let min_headroom = clearance.effective_min_headroom_m();

    let primary_mat = resolve_arcade_material(&wall.material_palette);
    let trim_mat = ReliefMaterialId::ASHLAR;
    let wall_thickness_q = meters_to_q(wall_thickness_m).unwrap_or(Q(6_400));
    let base_elevation_q = meters_to_q(base_y).unwrap_or(Q::ZERO);
    let top_elevation_q = meters_to_q(top_y).unwrap_or(Q::ZERO);

    // 1. Vertical tier elevation bands: plinth + stacked arcade tiers separated by stringcourses + top cornice.
    let plinth_h = (total_h * 0.055).clamp(0.65, 1.65).min(total_h * 0.16);
    let cornice_h = ARCADE_STRINGCOURSE_HEIGHT_M.min(total_h * 0.08);
    let string_h = ARCADE_STRINGCOURSE_HEIGHT_M.min(total_h * 0.06);
    let arcade_lo = base_y + plinth_h;
    let arcade_hi = (top_y - cornice_h).max(arcade_lo + 2.5);
    let tier_bands = compute_vertical_tier_bands(arcade_lo, arcade_hi, tier_count, string_h);

    // 2. Resolve passable openings onto non-overlapping station intervals along `poly`.
    let resolved_openings = resolve_openings_on_subrun(
        poly,
        poly_len,
        base_y,
        top_y,
        &tier_bands,
        openings,
        min_headroom,
        seg_idx,
        is_split,
    );

    // 3. Partition Tier 0 around passable openings, then derive pier stations for upper-tier load alignment.
    let tier0_openings: Vec<usize> = resolved_openings
        .iter()
        .enumerate()
        .filter(|(_, o)| o.tier_index == 0)
        .map(|(i, _)| i)
        .collect();
    let tier0_intervals = partition_tier_intervals(
        poly_len,
        &tier0_openings,
        &resolved_openings,
        target_span_m,
        ArcadeBayKind::RecessedVault,
    );

    // 4. Build bays, solid backing segments, and per-tier summaries for every vertical tier.
    let mut bays: Vec<ArcadeArchBaySpec> = Vec::new();
    let mut solid_backing_segments: Vec<ArcadeSolidBackingSegment> = Vec::new();
    let mut tier_summaries: Vec<ArcadeTierSummary> = Vec::with_capacity(tier_bands.len());
    let mut pier_station_set: Vec<f64> = Vec::new();
    let mut balustrades: Vec<ArcadeBalustradeSpec> = Vec::new();
    let mut balconies: Vec<ArcadeTerraceBalconySpec> = Vec::new();
    let mut scuppers: Vec<ArcadeScupperSpec> = Vec::new();
    let mut stringcourses: Vec<ArcadeStringcourseSpec> = Vec::new();

    let mut solid_counter: usize = 0;
    let mut balustrade_counter: usize = 0;

    for (t_idx, &(t_lo_m, t_hi_m)) in tier_bands.iter().enumerate() {
        let tier_u8 = t_idx as u8;
        let default_blind_kind = if tier_count >= 2 && t_idx + 1 == tier_bands.len() {
            ArcadeBayKind::RecessedNicheGallery
        } else {
            ArcadeBayKind::RecessedVault
        };

        let tier_intervals: Vec<BayInterval> = if t_idx == 0 {
            tier0_intervals.clone()
        } else {
            let tier_openings: Vec<usize> = resolved_openings
                .iter()
                .enumerate()
                .filter(|(_, o)| o.tier_index == tier_u8)
                .map(|(i, _)| i)
                .collect();
            if tier_openings.is_empty() {
                // Structurally align upper-tier piers directly above Tier 0 piers!
                tier0_intervals
                    .iter()
                    .map(|iv| BayInterval {
                        s_start: iv.s_start,
                        s_end: iv.s_end,
                        kind: if iv.kind.is_monumental_arch() {
                            default_blind_kind
                        } else {
                            ArcadeBayKind::ButtressedSolidBay
                        },
                        opening_slot_idx: None,
                    })
                    .collect()
            } else {
                partition_tier_intervals(
                    poly_len,
                    &tier_openings,
                    &resolved_openings,
                    target_span_m,
                    default_blind_kind,
                )
            }
        };

        let t_lo_q = meters_to_q(t_lo_m).unwrap_or(base_elevation_q);
        let t_hi_q = meters_to_q(t_hi_m).unwrap_or(top_elevation_q);
        let tier_h_m = (t_hi_m - t_lo_m).max(2.5);

        let mut tier_monumental = 0usize;
        let mut tier_passable = 0usize;
        let mut tier_recessed = 0usize;
        let mut prev_end_s = 0.0_f64;

        for (b_idx, iv) in tier_intervals.iter().enumerate() {
            // Pier solid masonry between previous bay and this bay (`[prev_end_s, iv.s_start]`).
            if iv.s_start > prev_end_s + 0.05 {
                let pier_mid_s = 0.5 * (prev_end_s + iv.s_start);
                if t_idx == 0 {
                    pier_station_set.push(pier_mid_s);
                }
                let pier_lo_q = if t_idx == 0 { base_elevation_q } else { t_lo_q };
                let (p0, _, n0) = sample_polyline_frame(poly, prev_end_s, outward_sign);
                let (p1, _, _) = sample_polyline_frame(poly, iv.s_start, outward_sign);
                solid_counter += 1;
                solid_backing_segments.push(ArcadeSolidBackingSegment {
                    id: format!("{run_id}_t{t_idx}_pier_{solid_counter:03}"),
                    tier_index: tier_u8,
                    station_range_m: [prev_end_s, iv.s_start],
                    start_xz_q: [meters_to_q(p0[0]).unwrap_or(Q::ZERO), meters_to_q(p0[1]).unwrap_or(Q::ZERO)],
                    end_xz_q: [meters_to_q(p1[0]).unwrap_or(Q::ZERO), meters_to_q(p1[1]).unwrap_or(Q::ZERO)],
                    outward_normal_xz: n0,
                    lo_y_q: pier_lo_q,
                    hi_y_q: t_hi_q,
                    front_inset_m: 0.0,
                    thickness_m: wall_thickness_m,
                    material: primary_mat,
                });
            }

            let bay_id = format!("{run_id}_t{t_idx}_b{b_idx:03}");
            let (p_start, _, _) = sample_polyline_frame(poly, iv.s_start, outward_sign);
            let (p_end, _, _) = sample_polyline_frame(poly, iv.s_end, outward_sign);
            let s_mid = 0.5 * (iv.s_start + iv.s_end);
            let (p_mid, tan_mid, _) = sample_polyline_frame(poly, s_mid, outward_sign);
            let chord_dx = p_end[0] - p_start[0];
            let chord_dz = p_end[1] - p_start[1];
            let chord_len = (chord_dx * chord_dx + chord_dz * chord_dz).sqrt();
            let tangent = if chord_len > 1e-6 {
                [chord_dx / chord_len, chord_dz / chord_len]
            } else {
                tan_mid
            };
            let outward = orient_normal_for_tangent(tangent, outward_sign);

            let span_width_m = (iv.s_end - iv.s_start).max(0.5);
            let span_width_q = meters_to_q(span_width_m).unwrap_or(Q::ZERO);
            let ring_depth_m = (span_width_m * 0.075).clamp(0.50, 0.85);
            let ring_depth_q = meters_to_q(ring_depth_m).unwrap_or(Q(1_300));
            let keystone_proj_q = meters_to_q((ring_depth_m * 0.25).clamp(0.12, 0.22)).unwrap_or(Q(340));
            let voussoir_count: u8 = if span_width_m >= 9.5 {
                15
            } else if span_width_m >= 7.5 {
                13
            } else {
                11
            };

            match iv.kind {
                ArcadeBayKind::PassableArch => {
                    tier_monumental += 1;
                    tier_passable += 1;
                    let slot = &resolved_openings[iv.opening_slot_idx.expect("passable opening slot")];
                    // Tier 0 portals descend flush to threshold `floor_y_m >= base_y`; upper-tier
                    // gallery/bridge portals rest cleanly on or above their tier deck `t_lo_m` so
                    // they never clip downward into the spandrel of the tier below.
                    let sill_y_m = if t_idx == 0 {
                        slot.floor_y_m.max(base_y)
                    } else {
                        slot.floor_y_m.max(t_lo_m)
                    };
                    let max_crown_m = (t_hi_m - ring_depth_m).max(sill_y_m + MIN_PEDESTRIAN_CLEARANCE_Q.to_meters() + 0.5);
                    let desired_crown_m = (sill_y_m + slot.clear_height_m).max(sill_y_m + min_headroom);
                    let crown_y_m = desired_crown_m.min(max_crown_m).max(sill_y_m + MIN_PEDESTRIAN_CLEARANCE_Q.to_meters() + 0.25);
                    let extrados_m = (crown_y_m + ring_depth_m).min(t_hi_m);
                    let clear_h_m = (crown_y_m - sill_y_m).max(MIN_PEDESTRIAN_CLEARANCE_Q.to_meters());
                    let arch_rise_m = (0.42 * span_width_m).min(0.45 * clear_h_m).max(1.2);
                    let springing_y_m = (crown_y_m - arch_rise_m).max(sill_y_m + 1.8);

                    let sill_y_q = meters_to_q(sill_y_m).unwrap_or(base_elevation_q);
                    let springing_y_q = meters_to_q(springing_y_m).unwrap_or(sill_y_q);
                    let crown_y_q = meters_to_q(crown_y_m).unwrap_or(t_hi_q);
                    let extrados_top_y_q = meters_to_q(extrados_m).unwrap_or(t_hi_q);
                    let clear_height_q = Q(crown_y_q.0.saturating_sub(sill_y_q.0));

                    // Passage direction goes INTO the wall (`-outward`), preserving full walkable/road clearance behind!
                    let through_depth_m = clearance
                        .through_clearance_depth_m
                        .max(wall_thickness_m + 2.0);
                    let raw_dir = slot.passage_dir_xz.unwrap_or([-outward[0], -outward[1]]);
                    let in_dir = if raw_dir[0] * (-outward[0]) + raw_dir[1] * (-outward[1]) < 0.0 {
                        [-raw_dir[0], -raw_dir[1]]
                    } else {
                        raw_dir
                    };
                    let entry_xyz_q = [
                        meters_to_q(p_mid[0]).unwrap_or(Q::ZERO),
                        sill_y_q,
                        meters_to_q(p_mid[1]).unwrap_or(Q::ZERO),
                    ];
                    let exit_xyz_q = [
                        meters_to_q(p_mid[0] + in_dir[0] * through_depth_m).unwrap_or(Q::ZERO),
                        sill_y_q,
                        meters_to_q(p_mid[1] + in_dir[1] * through_depth_m).unwrap_or(Q::ZERO),
                    ];

                    let passable_clearance = PassableClearanceVolume {
                        opening_id: slot.opening_id.clone(),
                        bay_id: bay_id.clone(),
                        station_range_m: [iv.s_start, iv.s_end],
                        floor_y_q: sill_y_q,
                        crown_y_q,
                        entry_center_xyz_q: entry_xyz_q,
                        exit_center_xyz_q: exit_xyz_q,
                        passage_dir_xz: in_dir,
                        clear_width_q: span_width_q,
                        clear_height_q,
                        clear_through_depth_q: meters_to_q(through_depth_m).unwrap_or(wall_thickness_q),
                        blocking_solid_count: 0,
                    };

                    // Emit spandrel masonry STRICTLY ABOVE `crown_y_q` (ZERO solid backing inside `[sill_y_q, crown_y_q]`!).
                    if t_hi_q > crown_y_q {
                        solid_counter += 1;
                        solid_backing_segments.push(ArcadeSolidBackingSegment {
                            id: format!("{run_id}_t{t_idx}_spandrel_{solid_counter:03}"),
                            tier_index: tier_u8,
                            station_range_m: [iv.s_start, iv.s_end],
                            start_xz_q: [meters_to_q(p_start[0]).unwrap_or(Q::ZERO), meters_to_q(p_start[1]).unwrap_or(Q::ZERO)],
                            end_xz_q: [meters_to_q(p_end[0]).unwrap_or(Q::ZERO), meters_to_q(p_end[1]).unwrap_or(Q::ZERO)],
                            outward_normal_xz: outward,
                            lo_y_q: crown_y_q,
                            hi_y_q: t_hi_q,
                            front_inset_m: 0.0,
                            thickness_m: wall_thickness_m,
                            material: primary_mat,
                        });
                    }

                    bays.push(ArcadeArchBaySpec {
                        id: bay_id,
                        tier_index: tier_u8,
                        bay_index: b_idx as u16,
                        kind: ArcadeBayKind::PassableArch,
                        opening_id: Some(slot.opening_id.clone()),
                        opening_kind: Some(slot.kind),
                        station_range_m: [iv.s_start, iv.s_end],
                        span_start_xz_q: [meters_to_q(p_start[0]).unwrap_or(Q::ZERO), meters_to_q(p_start[1]).unwrap_or(Q::ZERO)],
                        span_end_xz_q: [meters_to_q(p_end[0]).unwrap_or(Q::ZERO), meters_to_q(p_end[1]).unwrap_or(Q::ZERO)],
                        center_xz_q: [meters_to_q(p_mid[0]).unwrap_or(Q::ZERO), meters_to_q(p_mid[1]).unwrap_or(Q::ZERO)],
                        tangent_xz: tangent,
                        outward_normal_xz: outward,
                        span_width_m,
                        span_width_q,
                        recess_depth_m: wall_thickness_m,
                        recess_depth_q: wall_thickness_q,
                        solid_backing_thickness_m: 0.0,
                        has_solid_backing: false,
                        sill_y_q,
                        springing_y_q,
                        crown_y_q,
                        extrados_top_y_q,
                        clear_height_q,
                        voussoir_count,
                        voussoir_ring_depth_q: ring_depth_q,
                        keystone_projection_q: keystone_proj_q,
                        passable_clearance: Some(passable_clearance),
                        material: primary_mat,
                        module_hint: module_hint_for_opening(slot.kind).to_string(),
                    });
                }
                ArcadeBayKind::RecessedVault | ArcadeBayKind::RecessedNicheGallery => {
                    tier_monumental += 1;
                    tier_recessed += 1;
                    let sill_y_m = t_lo_m;
                    let crown_y_m = (t_hi_m - ring_depth_m - 0.15).max(sill_y_m + tier_h_m * 0.68);
                    let extrados_m = (crown_y_m + ring_depth_m).min(t_hi_m);
                    let clear_h_m = (crown_y_m - sill_y_m).max(2.0);
                    let arch_rise_m = (0.38 * span_width_m).min(0.42 * clear_h_m).max(1.0);
                    let springing_y_m = (crown_y_m - arch_rise_m).max(sill_y_m + 1.2);

                    let sill_y_q = meters_to_q(sill_y_m).unwrap_or(t_lo_q);
                    let springing_y_q = meters_to_q(springing_y_m).unwrap_or(sill_y_q);
                    let crown_y_q = meters_to_q(crown_y_m).unwrap_or(t_hi_q);
                    let extrados_top_y_q = meters_to_q(extrados_m).unwrap_or(t_hi_q);
                    let clear_height_q = Q(crown_y_q.0.saturating_sub(sill_y_q.0));
                    let recess_q = meters_to_q(recess_depth_m).unwrap_or(Q(2_000));
                    let backing_thick = (wall_thickness_m - recess_depth_m).max(ARCADE_MIN_BLIND_BACKING_M);

                    // Solid backing sits physically BEHIND the `0.8-1.2 m` carved vault cavity!
                    solid_counter += 1;
                    solid_backing_segments.push(ArcadeSolidBackingSegment {
                        id: format!("{run_id}_t{t_idx}_vault_back_{solid_counter:03}"),
                        tier_index: tier_u8,
                        station_range_m: [iv.s_start, iv.s_end],
                        start_xz_q: [meters_to_q(p_start[0]).unwrap_or(Q::ZERO), meters_to_q(p_start[1]).unwrap_or(Q::ZERO)],
                        end_xz_q: [meters_to_q(p_end[0]).unwrap_or(Q::ZERO), meters_to_q(p_end[1]).unwrap_or(Q::ZERO)],
                        outward_normal_xz: outward,
                        lo_y_q: sill_y_q,
                        hi_y_q: t_hi_q,
                        front_inset_m: recess_depth_m,
                        thickness_m: backing_thick,
                        material: primary_mat,
                    });

                    // Upper gallery niches also receive a carved stone balustrade along the sill!
                    if iv.kind == ArcadeBayKind::RecessedNicheGallery {
                        balustrade_counter += 1;
                        balustrades.push(ArcadeBalustradeSpec {
                            id: format!("{run_id}_bal_gal_{balustrade_counter:03}"),
                            tier_index: tier_u8,
                            station_range_m: [iv.s_start, iv.s_end],
                            start_xz_q: [meters_to_q(p_start[0]).unwrap_or(Q::ZERO), meters_to_q(p_start[1]).unwrap_or(Q::ZERO)],
                            end_xz_q: [meters_to_q(p_end[0]).unwrap_or(Q::ZERO), meters_to_q(p_end[1]).unwrap_or(Q::ZERO)],
                            outward_normal_xz: outward,
                            base_y_q: sill_y_q,
                            top_y_q: Q(sill_y_q.0.saturating_add(meters_to_q(ARCADE_BALUSTRADE_HEIGHT_M).unwrap_or(Q(2_200)).0)),
                            thickness_q: Q(700), // 0.35 m stone gallery rail
                            baluster_spacing_q: Q(600), // 0.30 m balusters
                            newel_post_count: 2,
                            is_crest_parapet: false,
                            material: trim_mat,
                        });
                    }

                    bays.push(ArcadeArchBaySpec {
                        id: bay_id,
                        tier_index: tier_u8,
                        bay_index: b_idx as u16,
                        kind: iv.kind,
                        opening_id: None,
                        opening_kind: None,
                        station_range_m: [iv.s_start, iv.s_end],
                        span_start_xz_q: [meters_to_q(p_start[0]).unwrap_or(Q::ZERO), meters_to_q(p_start[1]).unwrap_or(Q::ZERO)],
                        span_end_xz_q: [meters_to_q(p_end[0]).unwrap_or(Q::ZERO), meters_to_q(p_end[1]).unwrap_or(Q::ZERO)],
                        center_xz_q: [meters_to_q(p_mid[0]).unwrap_or(Q::ZERO), meters_to_q(p_mid[1]).unwrap_or(Q::ZERO)],
                        tangent_xz: tangent,
                        outward_normal_xz: outward,
                        span_width_m,
                        span_width_q,
                        recess_depth_m,
                        recess_depth_q: recess_q,
                        solid_backing_thickness_m: backing_thick,
                        has_solid_backing: true,
                        sill_y_q,
                        springing_y_q,
                        crown_y_q,
                        extrados_top_y_q,
                        clear_height_q,
                        voussoir_count,
                        voussoir_ring_depth_q: ring_depth_q,
                        keystone_projection_q: keystone_proj_q,
                        passable_clearance: None,
                        material: primary_mat,
                        module_hint: if iv.kind == ArcadeBayKind::RecessedNicheGallery {
                            "mc13_upper_gallery_arcade_bay".to_string()
                        } else {
                            "mc13_colossal_blind_arcade_retaining_wall".to_string()
                        },
                    });
                }
                ArcadeBayKind::ButtressedSolidBay => {
                    solid_counter += 1;
                    solid_backing_segments.push(ArcadeSolidBackingSegment {
                        id: format!("{run_id}_t{t_idx}_solid_{solid_counter:03}"),
                        tier_index: tier_u8,
                        station_range_m: [iv.s_start, iv.s_end],
                        start_xz_q: [meters_to_q(p_start[0]).unwrap_or(Q::ZERO), meters_to_q(p_start[1]).unwrap_or(Q::ZERO)],
                        end_xz_q: [meters_to_q(p_end[0]).unwrap_or(Q::ZERO), meters_to_q(p_end[1]).unwrap_or(Q::ZERO)],
                        outward_normal_xz: outward,
                        lo_y_q: t_lo_q,
                        hi_y_q: t_hi_q,
                        front_inset_m: 0.0,
                        thickness_m: wall_thickness_m,
                        material: primary_mat,
                    });

                    bays.push(ArcadeArchBaySpec {
                        id: bay_id,
                        tier_index: tier_u8,
                        bay_index: b_idx as u16,
                        kind: ArcadeBayKind::ButtressedSolidBay,
                        opening_id: None,
                        opening_kind: None,
                        station_range_m: [iv.s_start, iv.s_end],
                        span_start_xz_q: [meters_to_q(p_start[0]).unwrap_or(Q::ZERO), meters_to_q(p_start[1]).unwrap_or(Q::ZERO)],
                        span_end_xz_q: [meters_to_q(p_end[0]).unwrap_or(Q::ZERO), meters_to_q(p_end[1]).unwrap_or(Q::ZERO)],
                        center_xz_q: [meters_to_q(p_mid[0]).unwrap_or(Q::ZERO), meters_to_q(p_mid[1]).unwrap_or(Q::ZERO)],
                        tangent_xz: tangent,
                        outward_normal_xz: outward,
                        span_width_m,
                        span_width_q,
                        recess_depth_m: 0.0,
                        recess_depth_q: Q::ZERO,
                        solid_backing_thickness_m: wall_thickness_m,
                        has_solid_backing: true,
                        sill_y_q: t_lo_q,
                        springing_y_q: t_hi_q,
                        crown_y_q: t_hi_q,
                        extrados_top_y_q: t_hi_q,
                        clear_height_q: Q::ZERO,
                        voussoir_count: 0,
                        voussoir_ring_depth_q: Q::ZERO,
                        keystone_projection_q: Q::ZERO,
                        passable_clearance: None,
                        material: primary_mat,
                        module_hint: "mc13_buttressed_abutment_bay".to_string(),
                    });
                }
            }

            prev_end_s = iv.s_end;
        }

        // Terminal end pier `[prev_end_s, poly_len]`.
        if poly_len > prev_end_s + 0.05 {
            if t_idx == 0 {
                pier_station_set.push(0.5 * (prev_end_s + poly_len));
            }
            let pier_lo_q = if t_idx == 0 { base_elevation_q } else { t_lo_q };
            let (p0, _, n0) = sample_polyline_frame(poly, prev_end_s, outward_sign);
            let (p1, _, _) = sample_polyline_frame(poly, poly_len, outward_sign);
            solid_counter += 1;
            solid_backing_segments.push(ArcadeSolidBackingSegment {
                id: format!("{run_id}_t{t_idx}_endpier_{solid_counter:03}"),
                tier_index: tier_u8,
                station_range_m: [prev_end_s, poly_len],
                start_xz_q: [meters_to_q(p0[0]).unwrap_or(Q::ZERO), meters_to_q(p0[1]).unwrap_or(Q::ZERO)],
                end_xz_q: [meters_to_q(p1[0]).unwrap_or(Q::ZERO), meters_to_q(p1[1]).unwrap_or(Q::ZERO)],
                outward_normal_xz: n0,
                lo_y_q: pier_lo_q,
                hi_y_q: t_hi_q,
                front_inset_m: 0.0,
                thickness_m: wall_thickness_m,
                material: primary_mat,
            });
        }

        // Horizontal stringcourse belt / top cornice along each polyline segment of this tier.
        let is_top_cornice = t_idx + 1 == tier_bands.len();
        let sc_lo_q = t_hi_q;
        let sc_hi_q = if is_top_cornice {
            top_elevation_q.max(Q(t_hi_q.0 + meters_to_q(cornice_h).unwrap_or(Q(900)).0))
        } else {
            Q(t_hi_q.0 + meters_to_q(string_h).unwrap_or(Q(900)).0)
        };
        let sc_proj_q = meters_to_q(if is_top_cornice {
            ARCADE_CORNICE_PROJECTION_M
        } else {
            0.35
        })
        .unwrap_or(Q(700));
        for seg in poly.windows(2) {
            let dx = seg[1][0] - seg[0][0];
            let dz = seg[1][1] - seg[0][1];
            let slen = (dx * dx + dz * dz).sqrt();
            if slen < 0.1 {
                continue;
            }
            let nrm = orient_normal_for_tangent([dx / slen, dz / slen], outward_sign);
            stringcourses.push(ArcadeStringcourseSpec {
                tier_index: tier_u8,
                start_xz_q: [meters_to_q(seg[0][0]).unwrap_or(Q::ZERO), meters_to_q(seg[0][1]).unwrap_or(Q::ZERO)],
                end_xz_q: [meters_to_q(seg[1][0]).unwrap_or(Q::ZERO), meters_to_q(seg[1][1]).unwrap_or(Q::ZERO)],
                outward_normal_xz: nrm,
                lo_y_q: sc_lo_q,
                hi_y_q: sc_hi_q,
                projection_q: sc_proj_q,
                is_top_cornice,
                material: trim_mat,
            });
        }

        let tier_blank = compute_max_blank_run_for_intervals(poly_len, &tier_intervals);
        tier_summaries.push(ArcadeTierSummary {
            tier_index: tier_u8,
            lo_y_q: t_lo_q,
            hi_y_q: t_hi_q,
            bay_count: tier_intervals.len(),
            monumental_arch_count: tier_monumental,
            passable_arch_count: tier_passable,
            recessed_vault_count: tier_recessed,
            max_blank_run_m: tier_blank,
        });
    }

    // Deduplicate and sort pier stations across the run.
    pier_station_set.sort_by(f64::total_cmp);
    let mut pier_stations: Vec<f64> = Vec::with_capacity(pier_station_set.len());
    for s in pier_station_set {
        if pier_stations.last().map(|&p| (s - p).abs() > 0.4).unwrap_or(true) {
            pier_stations.push(s);
        }
    }
    if pier_stations.is_empty() {
        pier_stations.push(0.5);
        pier_stations.push((poly_len - 0.5).max(0.5));
    }

    // 5. Engaged vertical pilasters at every pier station.
    let mut pilasters = Vec::with_capacity(pier_stations.len());
    let pilaster_w_q = meters_to_q(ARCADE_DEFAULT_PIER_WIDTH_M).unwrap_or(Q(2_400));
    let pilaster_proj_q = meters_to_q(ARCADE_PILASTER_PROJECTION_M).unwrap_or(Q(700));
    for (pi, &s) in pier_stations.iter().enumerate() {
        let (pos, tan, nrm) = sample_polyline_frame(poly, s, outward_sign);
        let ground_y = sample_ground_y(pos[0], pos[1], base_y, field);
        let p_base_q = meters_to_q(ground_y.min(base_y) - embed_m).unwrap_or(base_elevation_q);
        pilasters.push(ArcadePilasterSpec {
            id: format!("{run_id}_pilaster_{pi:03}"),
            station_m: s,
            center_xz_q: [meters_to_q(pos[0]).unwrap_or(Q::ZERO), meters_to_q(pos[1]).unwrap_or(Q::ZERO)],
            tangent_xz: tan,
            outward_normal_xz: nrm,
            width_q: pilaster_w_q,
            projection_q: pilaster_proj_q,
            base_y_q: p_base_q,
            top_y_q: top_elevation_q,
            has_capital: true,
            has_plinth_base: true,
            material: trim_mat,
        });
    }

    // 6. Stepped battered counterfort buttresses spaced rhythmically (<= buttress_spacing_m)
    //    and flanking every passable arch portal, grounded with 0.00 mm floating gap.
    let mut buttresses = Vec::new();
    let mut last_buttress_s = -buttress_spacing_m;
    let buttress_w_m = 1.40_f64;
    let buttress_base_proj = (total_h * 0.095).clamp(1.25, 2.80);
    let buttress_top_proj = (buttress_base_proj * 0.42).clamp(0.55, 1.20);
    let buttress_steps = (tier_count + 1).clamp(2, 4);

    for (pi, &s) in pier_stations.iter().enumerate() {
        let flanks_portal = resolved_openings.iter().any(|o| {
            (s - o.s_start).abs() <= 2.2 || (s - o.s_end).abs() <= 2.2
        });
        let at_end = pi == 0 || pi + 1 == pier_stations.len();
        let due_by_rhythm = s - last_buttress_s >= buttress_spacing_m - 0.5;
        if !(at_end || flanks_portal || due_by_rhythm) {
            continue;
        }
        // Never place a buttress inside a passable arch station span.
        if resolved_openings
            .iter()
            .any(|o| s > o.s_start + 0.2 && s < o.s_end - 0.2)
        {
            continue;
        }

        let (pos, tan, nrm) = sample_polyline_frame(poly, s, outward_sign);
        let tip = [pos[0] + nrm[0] * buttress_base_proj, pos[1] + nrm[1] * buttress_base_proj];
        let mid = [pos[0] + nrm[0] * (0.5 * buttress_base_proj), pos[1] + nrm[1] * (0.5 * buttress_base_proj)];
        if points_intrude_protected(&[mid, tip], base_y, top_y, &clearance.protected_volumes, clearance.protected_margin_m) {
            continue;
        }

        // Probe all 4 footprint corners of the buttress base for strictly 0.00 mm floating gap!
        let hw = 0.5 * buttress_w_m;
        let corners = [
            [pos[0] - tan[0] * hw, pos[1] - tan[1] * hw],
            [pos[0] + tan[0] * hw, pos[1] + tan[1] * hw],
            [tip[0] - tan[0] * hw, tip[1] - tan[1] * hw],
            [tip[0] + tan[0] * hw, tip[1] + tan[1] * hw],
        ];
        let mut min_ground = base_y;
        for c in corners {
            min_ground = min_ground.min(sample_ground_y(c[0], c[1], base_y, field));
        }
        let bt_base_q = meters_to_q(min_ground - embed_m).unwrap_or(base_elevation_q);
        let bt_top_q = meters_to_q((top_y - cornice_h).max(min_ground + 1.5)).unwrap_or(top_elevation_q);

        buttresses.push(ArcadeButtressSpec {
            id: format!("{run_id}_buttress_{:03}", buttresses.len()),
            station_m: s,
            base_xz_q: [meters_to_q(pos[0]).unwrap_or(Q::ZERO), meters_to_q(pos[1]).unwrap_or(Q::ZERO)],
            outward_normal_xz: nrm,
            width_q: meters_to_q(buttress_w_m).unwrap_or(Q(2_800)),
            base_projection_q: meters_to_q(buttress_base_proj).unwrap_or(Q(3_600)),
            top_projection_q: meters_to_q(buttress_top_proj).unwrap_or(Q(1_600)),
            base_y_q: bt_base_q,
            top_y_q: bt_top_q,
            step_count: buttress_steps,
            exposed_gap_q: Q::ZERO,
            material: primary_mat,
            module_hint: "mc13_stepped_arcade_buttress".to_string(),
        });
        last_buttress_s = s;
    }

    // 7. Continuous carved stone crest balustrade running atop the entire wall crest.
    let crest_h_q = meters_to_q(ARCADE_BALUSTRADE_HEIGHT_M).unwrap_or(Q(2_200));
    let mut seg_s = 0.0_f64;
    for seg in poly.windows(2) {
        let slen = dist_2d(seg[0], seg[1]);
        if slen < 0.25 {
            continue;
        }
        let dx = (seg[1][0] - seg[0][0]) / slen;
        let dz = (seg[1][1] - seg[0][1]) / slen;
        let nrm = orient_normal_for_tangent([dx, dz], outward_sign);
        balustrade_counter += 1;
        let newels = ((slen / target_span_m).ceil() as u16 + 1).max(2);
        balustrades.push(ArcadeBalustradeSpec {
            id: format!("{run_id}_bal_crest_{balustrade_counter:03}"),
            tier_index: tier_count.saturating_sub(1),
            station_range_m: [seg_s, seg_s + slen],
            start_xz_q: [meters_to_q(seg[0][0]).unwrap_or(Q::ZERO), meters_to_q(seg[0][1]).unwrap_or(Q::ZERO)],
            end_xz_q: [meters_to_q(seg[1][0]).unwrap_or(Q::ZERO), meters_to_q(seg[1][1]).unwrap_or(Q::ZERO)],
            outward_normal_xz: nrm,
            base_y_q: top_elevation_q,
            top_y_q: Q(top_elevation_q.0.saturating_add(crest_h_q.0)),
            thickness_q: Q(900), // 0.45 m crest parapet balustrade
            baluster_spacing_q: Q(600), // 0.30 m carved stone balusters
            newel_post_count: newels,
            is_crest_parapet: true,
            material: trim_mat,
        });
        seg_s += slen;
    }

    // 8. Corbelled projecting terrace balconies along upper/mid stringcourses on tall multi-tier walls.
    if poly_len >= 20.0 && total_h >= 10.0 {
        let balcony_tier_idx = if tier_bands.len() >= 2 {
            tier_bands.len() - 2
        } else {
            0
        };
        let deck_y_m = if tier_bands.len() >= 2 {
            tier_bands[balcony_tier_idx].1 + string_h
        } else {
            top_y
        };
        let deck_y_q = meters_to_q(deck_y_m).unwrap_or(top_elevation_q);
        let balcony_proj_m = 1.95_f64;

        // Place balconies above major portals AND at every 3rd monumental bay (breaking planar facade rhythm).
        let mut candidate_stations: Vec<(f64, f64)> = Vec::new();
        for o in &resolved_openings {
            let span = (o.s_end - o.s_start).clamp(6.0, 12.0);
            candidate_stations.push((0.5 * (o.s_start + o.s_end), span));
        }
        let tier0_arch_bays: Vec<&ArcadeArchBaySpec> = bays
            .iter()
            .filter(|b| b.tier_index == 0 && b.kind.is_monumental_arch())
            .collect();
        for (bi, b) in tier0_arch_bays.iter().enumerate() {
            if bi % 4 == 1 {
                let s_mid = 0.5 * (b.station_range_m[0] + b.station_range_m[1]);
                if candidate_stations.iter().all(|&(cs, _)| (cs - s_mid).abs() >= 18.0) {
                    candidate_stations.push((s_mid, b.span_width_m.clamp(6.0, 10.0)));
                }
            }
        }
        candidate_stations.sort_by(|a, b| a.0.total_cmp(&b.0));

        for (s_mid, b_len_m) in candidate_stations {
            let (pos, tan, nrm) = sample_polyline_frame(poly, s_mid, outward_sign);
            let tip = [pos[0] + nrm[0] * balcony_proj_m, pos[1] + nrm[1] * balcony_proj_m];
            if points_intrude_protected(
                &[pos, tip],
                deck_y_m - 1.2,
                deck_y_m + ARCADE_BALUSTRADE_HEIGHT_M,
                &clearance.protected_volumes,
                clearance.protected_margin_m,
            ) {
                continue;
            }
            let half_l = 0.5 * b_len_m;
            let s0 = (s_mid - half_l).max(0.5);
            let s1 = (s_mid + half_l).min(poly_len - 0.5);
            if s1 - s0 < 4.0 {
                continue;
            }
            let actual_len = s1 - s0;
            let corbels = ((actual_len / 1.4).round() as u8).clamp(4, 10);
            let bal_id = format!("{run_id}_balcony_{:03}", balconies.len());
            balconies.push(ArcadeTerraceBalconySpec {
                id: bal_id,
                tier_index: balcony_tier_idx as u8,
                station_range_m: [s0, s1],
                center_xz_q: [meters_to_q(pos[0]).unwrap_or(Q::ZERO), meters_to_q(pos[1]).unwrap_or(Q::ZERO)],
                tangent_xz: tan,
                outward_normal_xz: nrm,
                length_q: meters_to_q(actual_len).unwrap_or(Q(12_000)),
                projection_q: meters_to_q(balcony_proj_m).unwrap_or(Q(3_900)),
                deck_y_q,
                slab_thickness_q: Q(900), // 0.45 m corbelled stone balcony slab
                corbel_count: corbels,
                has_balustrade: true,
                material: trim_mat,
                module_hint: "mc10_switchback_overlook_platform".to_string(),
            });

            // Front stone balustrade rail guarding the balcony deck.
            let p_l = [
                pos[0] - tan[0] * (0.5 * actual_len) + nrm[0] * balcony_proj_m,
                pos[1] - tan[1] * (0.5 * actual_len) + nrm[1] * balcony_proj_m,
            ];
            let p_r = [
                pos[0] + tan[0] * (0.5 * actual_len) + nrm[0] * balcony_proj_m,
                pos[1] + tan[1] * (0.5 * actual_len) + nrm[1] * balcony_proj_m,
            ];
            balustrade_counter += 1;
            balustrades.push(ArcadeBalustradeSpec {
                id: format!("{run_id}_bal_overlook_{balustrade_counter:03}"),
                tier_index: balcony_tier_idx as u8,
                station_range_m: [s0, s1],
                start_xz_q: [meters_to_q(p_l[0]).unwrap_or(Q::ZERO), meters_to_q(p_l[1]).unwrap_or(Q::ZERO)],
                end_xz_q: [meters_to_q(p_r[0]).unwrap_or(Q::ZERO), meters_to_q(p_r[1]).unwrap_or(Q::ZERO)],
                outward_normal_xz: nrm,
                base_y_q: deck_y_q,
                top_y_q: Q(deck_y_q.0.saturating_add(crest_h_q.0)),
                thickness_q: Q(700),
                baluster_spacing_q: Q(600),
                newel_post_count: 3,
                is_crest_parapet: false,
                material: trim_mat,
            });
        }
    }

    // 9. Carved stone drainage scuppers at pier stations beneath every stringcourse & cornice (dry by default!).
    for (t_idx, &(_, t_hi_m)) in tier_bands.iter().enumerate() {
        let invert_y_q = meters_to_q(t_hi_m + 0.08).unwrap_or(top_elevation_q);
        let mut last_scup_s = -ARCADE_SCUPPER_INTERVAL_M;
        for &s in &pier_stations {
            if s - last_scup_s < ARCADE_SCUPPER_INTERVAL_M - 1.5 {
                continue;
            }
            let (pos, _, nrm) = sample_polyline_frame(poly, s, outward_sign);
            scuppers.push(ArcadeScupperSpec {
                id: format!("{run_id}_t{t_idx}_scupper_{:03}", scuppers.len()),
                tier_index: t_idx as u8,
                station_m: s,
                outlet_xz_q: [meters_to_q(pos[0]).unwrap_or(Q::ZERO), meters_to_q(pos[1]).unwrap_or(Q::ZERO)],
                outward_normal_xz: nrm,
                invert_y_q,
                projection_q: Q(1_100), // 0.55 m projecting stone scupper spout
                channel_width_q: Q(500), // 0.25 m carved stone runnel
                dry_by_default: true,
                material: trim_mat,
            });
            last_scup_s = s;
        }
        if scuppers.is_empty() {
            let (pos, _, nrm) = sample_polyline_frame(poly, 0.5 * poly_len, outward_sign);
            scuppers.push(ArcadeScupperSpec {
                id: format!("{run_id}_t{t_idx}_scupper_000"),
                tier_index: t_idx as u8,
                station_m: 0.5 * poly_len,
                outlet_xz_q: [meters_to_q(pos[0]).unwrap_or(Q::ZERO), meters_to_q(pos[1]).unwrap_or(Q::ZERO)],
                outward_normal_xz: nrm,
                invert_y_q,
                projection_q: Q(1_100),
                channel_width_q: Q(500),
                dry_by_default: true,
                material: trim_mat,
            });
        }
    }

    // 10. Terrain-following stepped ashlar footing plinth along wall base (`0.00 mm` exposed gap!),
    //     dropping flush to threshold elevation beneath every Tier-0 PassableArch.
    let footing_steps = build_arcade_footing_steps(
        poly,
        poly_len,
        outward_sign,
        base_y,
        arcade_lo,
        wall_thickness_m,
        embed_m,
        &resolved_openings,
        field,
    );

    // 11. Independent 3D overlap self-audit between EVERY `PassableClearanceVolume` and EVERY
    //     `ArcadeSolidBackingSegment` + footing plinth curb!
    let mut passable_backing_violations = 0_u32;
    for bay in &mut bays {
        if bay.kind == ArcadeBayKind::PassableArch {
            if let Some(clear) = &mut bay.passable_clearance {
                let mut hits = 0_u32;
                for seg in &solid_backing_segments {
                    if solid_segment_overlaps_clearance(seg, clear) {
                        hits += 1;
                    }
                }
                for fs in &footing_steps {
                    let s_overlap = fs.station_range_m[0] < clear.station_range_m[1] - 1e-4
                        && fs.station_range_m[1] > clear.station_range_m[0] + 1e-4;
                    if s_overlap && fs.plinth_top_y_q > clear.floor_y_q {
                        hits += 1;
                    }
                }
                clear.blocking_solid_count = hits;
                passable_backing_violations += hits;
            }
        }
    }

    // 12. Compute exact audited metrics.
    let _ = max_blank_run_m;
    let mut min_span = f64::INFINITY;
    let mut max_span = 0.0_f64;
    let mut min_recess = f64::INFINITY;
    let mut max_recess = 0.0_f64;
    let mut monumental_count = 0usize;
    let mut passable_count = 0usize;
    let mut recessed_count = 0usize;

    for b in &bays {
        if b.kind.is_monumental_arch() {
            monumental_count += 1;
            min_span = min_span.min(b.span_width_m);
            max_span = max_span.max(b.span_width_m);
        }
        if b.kind == ArcadeBayKind::PassableArch {
            passable_count += 1;
        }
        if b.kind.is_recessed_arch() {
            recessed_count += 1;
            min_recess = min_recess.min(b.recess_depth_m);
            max_recess = max_recess.max(b.recess_depth_m);
        }
    }
    if !min_span.is_finite() {
        min_span = 0.0;
    }
    if !min_recess.is_finite() {
        min_recess = 0.0;
    }

    let max_contiguous_blank_run_m = tier_summaries
        .iter()
        .map(|ts| ts.max_blank_run_m)
        .fold(0.0_f64, f64::max);
    let max_footing_gap_q = footing_steps
        .iter()
        .map(|f| f.exposed_gap_q)
        .chain(buttresses.iter().map(|b| b.exposed_gap_q))
        .max()
        .unwrap_or(Q::ZERO);

    let metrics = ArcadeRunMetrics {
        total_length_m: poly_len,
        total_height_m: total_h,
        tier_count: tier_summaries.len() as u8,
        total_bay_count: bays.len(),
        monumental_arch_count: monumental_count,
        passable_arch_count: passable_count,
        recessed_arch_count: recessed_count,
        max_contiguous_blank_run_m,
        min_arch_span_m: min_span,
        max_arch_span_m: max_span,
        min_recess_depth_m: min_recess,
        max_recess_depth_m: max_recess,
        passable_backing_violations,
        max_footing_gap_q,
        pilaster_count: pilasters.len(),
        buttress_count: buttresses.len(),
        balustrade_count: balustrades.len(),
        balcony_count: balconies.len(),
        scupper_count: scuppers.len(),
    };

    let polyline_xz_q: Vec<[Q; 2]> = poly
        .iter()
        .map(|p| [meters_to_q(p[0]).unwrap_or(Q::ZERO), meters_to_q(p[1]).unwrap_or(Q::ZERO)])
        .collect();

    SolvedArcadeRun {
        id: run_id.to_string(),
        source_wall_id: wall.id.clone(),
        district_id: wall.district_id.clone(),
        material_palette: wall.material_palette.clone(),
        module_asset_ids: wall.module_asset_ids.clone(),
        polyline_xz_q,
        outward_normal_sign: outward_sign,
        wall_thickness_q,
        base_elevation_q,
        top_elevation_q,
        tiers: tier_summaries,
        bays,
        solid_backing_segments,
        pilasters,
        buttresses,
        balustrades,
        balconies,
        scuppers,
        stringcourses,
        footing_steps,
        metrics,
        owner_id: arcade_owner_id(run_id),
    }
}

// ---------------------------------------------------------------------------
// Internal Partitioning, Projection, Terrain & Geometry Helpers
// ---------------------------------------------------------------------------

fn compute_vertical_tier_bands(
    arcade_lo: f64,
    arcade_hi: f64,
    tier_count: u8,
    string_h: f64,
) -> Vec<(f64, f64)> {
    let n = tier_count.max(1) as usize;
    let total_span = (arcade_hi - arcade_lo).max(2.5);
    let total_strings = string_h * (n.saturating_sub(1) as f64);
    let usable = (total_span - total_strings).max(2.5 * (n as f64));

    // Classical proportional tier weighting: tall monumental base tier, balanced middle, refined top loggia.
    let mut weights = Vec::with_capacity(n);
    for i in 0..n {
        let w = if n == 1 {
            1.0
        } else if i == 0 {
            1.16
        } else if i + 1 == n {
            0.90
        } else {
            1.0
        };
        weights.push(w);
    }
    let w_sum: f64 = weights.iter().sum();

    let mut bands = Vec::with_capacity(n);
    let mut cursor = arcade_lo;
    for (i, w) in weights.into_iter().enumerate() {
        let h = usable * (w / w_sum);
        let hi = if i + 1 == n {
            arcade_hi.max(cursor + 2.0)
        } else {
            cursor + h
        };
        bands.push((cursor, hi));
        cursor = hi + string_h;
    }
    bands
}

fn merge_wall_passable_arch_ids(
    wall: &ArcadeWallSpec,
    openings: &[ArcadeOpeningRequest],
    min_headroom_m: f64,
) -> Vec<ArcadeOpeningRequest> {
    let mut out: Vec<ArcadeOpeningRequest> = openings.to_vec();
    let existing: BTreeSet<String> = openings.iter().map(|o| o.id.clone()).collect();
    let mut sorted_pids: Vec<&str> = wall
        .passable_arch_ids
        .iter()
        .map(String::as_str)
        .collect();
    sorted_pids.sort_unstable();
    let total = sorted_pids.len().max(1);
    for (idx, pid) in sorted_pids.iter().enumerate() {
        if existing.contains(*pid) {
            continue;
        }
        let kind = infer_opening_kind_from_id(pid);
        let frac = choose_geographic_station_frac(pid, idx, total);
        let clear_w = wall
            .arch_span_m
            .clamp(ARCADE_MIN_ARCH_SPAN_M, ARCADE_MAX_ARCH_SPAN_M);
        let clear_h = default_headroom_for_kind(kind, wall).max(min_headroom_m);
        out.push(ArcadeOpeningRequest {
            id: (*pid).to_string(),
            kind,
            anchor_xz: None,
            station_frac: Some(frac),
            clear_width_m: clear_w,
            clear_height_m: clear_h,
            floor_y_m: Some(wall.base_elevation_m),
            passage_dir_xz: None,
            ceremonial_portal: pid.to_ascii_lowercase().contains("gate")
                || pid.to_ascii_lowercase().contains("portal"),
        });
    }
    out.sort_by(|a, b| a.id.cmp(&b.id));
    out
}

#[allow(clippy::too_many_arguments)]
fn resolve_openings_on_subrun(
    poly: &[[f64; 2]],
    poly_len: f64,
    base_y: f64,
    top_y: f64,
    tier_bands: &[(f64, f64)],
    openings: &[ArcadeOpeningRequest],
    min_headroom_m: f64,
    seg_idx: usize,
    is_split: bool,
) -> Vec<ResolvedOpeningSlot> {
    if poly_len < ARCADE_MIN_ARCH_SPAN_M + 2.0 * ARCADE_MIN_PIER_WIDTH_M {
        return Vec::new();
    }

    let mut raw_slots: Vec<ResolvedOpeningSlot> = Vec::new();
    let end_margin = ARCADE_DEFAULT_PIER_WIDTH_M + 0.2;

    for (idx, req) in openings.iter().enumerate() {
        let station_opt = if let Some(anchor) = req.anchor_xz {
            let (s, dist) = project_point_onto_polyline(poly, anchor);
            if dist <= req.clear_width_m.max(18.0) {
                Some(s)
            } else {
                None
            }
        } else if let Some(frac) = req.station_frac {
            if !is_split || seg_idx == 0 {
                Some(frac.clamp(0.08, 0.92) * poly_len)
            } else {
                None
            }
        } else if !is_split || seg_idx == 0 {
            let frac = ((idx as f64) + 1.0) / ((openings.len() as f64) + 1.0);
            Some(frac * poly_len)
        } else {
            None
        };

        let Some(center_s) = station_opt else {
            continue;
        };

        let floor_y = req
            .floor_y_m
            .unwrap_or(base_y)
            .clamp(base_y, (top_y - min_headroom_m - 0.5).max(base_y));
        let clear_h = req.clear_height_m.max(min_headroom_m);
        let tier_index = select_tier_for_floor_y(floor_y, tier_bands);

        // Wide ceremonial passages (> 12 m) expand cleanly into twin/multi monumental arches
        // keeping EVERY individual arch span strictly inside `6.0..=12.0 m`!
        let requested_w = req.clear_width_m.max(ARCADE_MIN_ARCH_SPAN_M);
        let bay_count = if requested_w > ARCADE_MAX_ARCH_SPAN_M {
            (requested_w / ARCADE_MAX_ARCH_SPAN_M).ceil() as usize
        } else {
            1
        };
        let each_span = (requested_w / (bay_count as f64))
            .clamp(ARCADE_MIN_ARCH_SPAN_M, ARCADE_MAX_ARCH_SPAN_M);
        let central_pier = ARCADE_DEFAULT_PIER_WIDTH_M;
        let total_portal_w =
            (bay_count as f64) * each_span + ((bay_count.saturating_sub(1)) as f64) * central_pier;

        if total_portal_w + 2.0 * end_margin > poly_len {
            // Fall back to single monumental arch fitting inside this short sub-run.
            let single_w = (poly_len - 2.0 * end_margin).clamp(ARCADE_MIN_ARCH_SPAN_M, ARCADE_MAX_ARCH_SPAN_M);
            if single_w >= ARCADE_MIN_ARCH_SPAN_M && poly_len >= single_w + 2.0 * ARCADE_MIN_PIER_WIDTH_M {
                let s0 = (center_s - 0.5 * single_w).clamp(ARCADE_MIN_PIER_WIDTH_M, poly_len - ARCADE_MIN_PIER_WIDTH_M - single_w);
                raw_slots.push(ResolvedOpeningSlot {
                    opening_id: req.id.clone(),
                    kind: req.kind,
                    s_start: s0,
                    s_end: s0 + single_w,
                    floor_y_m: floor_y,
                    clear_height_m: clear_h,
                    passage_dir_xz: req.passage_dir_xz,
                    tier_index,
                });
            }
            continue;
        }

        let portal_start =
            (center_s - 0.5 * total_portal_w).clamp(end_margin, poly_len - end_margin - total_portal_w);
        for k in 0..bay_count {
            let s0 = portal_start + (k as f64) * (each_span + central_pier);
            let sub_id = if bay_count == 1 {
                req.id.clone()
            } else {
                format!("{}_bay_{}", req.id, k)
            };
            raw_slots.push(ResolvedOpeningSlot {
                opening_id: sub_id,
                kind: req.kind,
                s_start: s0,
                s_end: s0 + each_span,
                floor_y_m: floor_y,
                clear_height_m: clear_h,
                passage_dir_xz: req.passage_dir_xz,
                tier_index,
            });
        }
    }

    // Sort deterministically by `(tier_index, s_start, opening_id)` and de-conflict overlaps.
    raw_slots.sort_by(|a, b| {
        a.tier_index
            .cmp(&b.tier_index)
            .then_with(|| a.s_start.total_cmp(&b.s_start))
            .then_with(|| a.opening_id.cmp(&b.opening_id))
    });

    let mut accepted: Vec<ResolvedOpeningSlot> = Vec::with_capacity(raw_slots.len());
    for mut slot in raw_slots {
        let min_sep = ARCADE_MIN_PIER_WIDTH_M;
        if let Some(prev) = accepted
            .iter()
            .rev()
            .find(|p| p.tier_index == slot.tier_index)
        {
            if slot.s_start < prev.s_end + min_sep {
                let shift = (prev.s_end + min_sep) - slot.s_start;
                slot.s_start += shift;
                slot.s_end += shift;
            }
        }
        if slot.s_end <= poly_len - ARCADE_MIN_PIER_WIDTH_M {
            accepted.push(slot);
        }
    }

    accepted
}

fn select_tier_for_floor_y(floor_y: f64, tier_bands: &[(f64, f64)]) -> u8 {
    for (idx, &(lo, hi)) in tier_bands.iter().enumerate() {
        if floor_y <= hi - 2.0 && (idx == 0 || floor_y >= lo - 1.0) {
            return idx as u8;
        }
    }
    0
}

/// Tile a continuous wall run `[0, poly_len]` around fixed passable opening slots so that:
/// - Every solid interval `D >= 7.6 m` is tiled with `100%` monumental `6.0..=12.0 m` arches
///   separated by `0.8..=1.8 m` piers (mathematically guaranteed overlap for all `N >= 1`!),
/// - Any short shoulder `D < 7.6 m` emits a compact `ButtressedSolidBay` strictly `<< 18.0 m`.
fn partition_tier_intervals(
    poly_len: f64,
    opening_indices: &[usize],
    all_openings: &[ResolvedOpeningSlot],
    target_span_m: f64,
    fill_kind: ArcadeBayKind,
) -> Vec<BayInterval> {
    let mut intervals: Vec<BayInterval> = Vec::new();
    let mut cursor = 0.0_f64;

    for &oi in opening_indices {
        let op = &all_openings[oi];
        if op.s_start > cursor + 0.05 {
            fill_monumental_interval(
                cursor,
                op.s_start,
                cursor > 0.05,
                true,
                target_span_m,
                fill_kind,
                &mut intervals,
            );
        }
        intervals.push(BayInterval {
            s_start: op.s_start,
            s_end: op.s_end,
            kind: ArcadeBayKind::PassableArch,
            opening_slot_idx: Some(oi),
        });
        cursor = op.s_end;
    }

    if poly_len > cursor + 0.05 {
        fill_monumental_interval(
            cursor,
            poly_len,
            cursor > 0.05,
            false,
            target_span_m,
            fill_kind,
            &mut intervals,
        );
    }

    intervals
}

fn fill_monumental_interval(
    a: f64,
    b: f64,
    _adjacent_left_opening: bool,
    _adjacent_right_opening: bool,
    target_span_m: f64,
    fill_kind: ArcadeBayKind,
    out: &mut Vec<BayInterval>,
) {
    let d = b - a;
    if d < 0.25 {
        return;
    }

    let min_single_d = ARCADE_MIN_ARCH_SPAN_M + 2.0 * ARCADE_MIN_PIER_WIDTH_M; // 7.6 m
    if d < min_single_d {
        // Compact abutment shoulder (< 7.6 m, strictly << 18.0 m max blank run!).
        let inset = ARCADE_MIN_PIER_WIDTH_M.min(d * 0.2);
        if b - a > 2.0 * inset + 0.25 {
            out.push(BayInterval {
                s_start: a + inset,
                s_end: b - inset,
                kind: ArcadeBayKind::ButtressedSolidBay,
                opening_slot_idx: None,
            });
        }
        return;
    }

    // Solve for integer bay count `n >= 1`, `pier_w in [0.8, 1.8]`, `span in [6.0, 12.0]`
    // minimizing deviation from `(target_span_m, ARCADE_DEFAULT_PIER_WIDTH_M)`.
    let n_min = (((d - ARCADE_MAX_PIER_WIDTH_M) / (ARCADE_MAX_ARCH_SPAN_M + ARCADE_MAX_PIER_WIDTH_M))
        .ceil() as usize)
        .max(1);
    let n_max = (((d - ARCADE_MIN_PIER_WIDTH_M) / (ARCADE_MIN_ARCH_SPAN_M + ARCADE_MIN_PIER_WIDTH_M))
        .floor() as usize)
        .max(n_min);

    let mut best: Option<(f64, usize, f64, f64)> = None;
    for n in n_min..=n_max {
        let nf = n as f64;
        let p_count = (n + 1) as f64;
        // Start with default pier width; clamp span into [6.0, 12.0] and solve exact pier width.
        let ideal_pier = ((d - nf * target_span_m) / p_count)
            .clamp(ARCADE_MIN_PIER_WIDTH_M, ARCADE_MAX_PIER_WIDTH_M);
        let span = (d - p_count * ideal_pier) / nf;
        if span >= ARCADE_MIN_ARCH_SPAN_M - 1e-6 && span <= ARCADE_MAX_ARCH_SPAN_M + 1e-6 {
            let clamped_span = span.clamp(ARCADE_MIN_ARCH_SPAN_M, ARCADE_MAX_ARCH_SPAN_M);
            let exact_pier = ((d - nf * clamped_span) / p_count)
                .clamp(ARCADE_MIN_PIER_WIDTH_M, ARCADE_MAX_PIER_WIDTH_M);
            let exact_span = (d - p_count * exact_pier) / nf;
            if exact_span >= ARCADE_MIN_ARCH_SPAN_M - 1e-6
                && exact_span <= ARCADE_MAX_ARCH_SPAN_M + 1e-6
            {
                let score = (exact_span - target_span_m).abs()
                    + 0.65 * (exact_pier - ARCADE_DEFAULT_PIER_WIDTH_M).abs();
                if best.map(|(bs, _, _, _)| score < bs).unwrap_or(true) {
                    best = Some((score, n, exact_span, exact_pier));
                }
            }
        }
    }

    let (_, n, span, pier_w) = best.unwrap_or_else(|| {
        let n = ((d - ARCADE_MIN_PIER_WIDTH_M)
            / (ARCADE_MIN_ARCH_SPAN_M + ARCADE_MIN_PIER_WIDTH_M))
            .floor()
            .max(1.0) as usize;
        let p_count = (n + 1) as f64;
        let pier = ARCADE_MIN_PIER_WIDTH_M;
        let span = ((d - p_count * pier) / (n as f64))
            .clamp(ARCADE_MIN_ARCH_SPAN_M, ARCADE_MAX_ARCH_SPAN_M);
        (0.0, n, span, pier)
    });

    let mut s = a + pier_w;
    for _ in 0..n {
        let s_end = (s + span).min(b - 0.1);
        out.push(BayInterval {
            s_start: s,
            s_end,
            kind: fill_kind,
            opening_slot_idx: None,
        });
        s = s_end + pier_w;
    }
}

/// Honestly compute the longest contiguous unarticulated stretch along `[0, poly_len]`
/// outside monumental vaulted arch bays (`RecessedVault`, `PassableArch`, `RecessedNicheGallery`).
fn compute_max_blank_run_for_intervals(poly_len: f64, intervals: &[BayInterval]) -> f64 {
    let mut max_blank = 0.0_f64;
    let mut cursor = 0.0_f64;
    for iv in intervals {
        if iv.kind.is_monumental_arch() {
            max_blank = max_blank.max((iv.s_start - cursor).max(0.0));
            cursor = iv.s_end;
        }
    }
    max_blank = max_blank.max((poly_len - cursor).max(0.0));
    max_blank
}

#[allow(clippy::too_many_arguments)]
fn build_arcade_footing_steps(
    poly: &[[f64; 2]],
    poly_len: f64,
    outward_sign: f64,
    base_y: f64,
    plinth_top_y: f64,
    wall_thickness_m: f64,
    embed_m: f64,
    resolved_openings: &[ResolvedOpeningSlot],
    field: Option<&dyn MacroField>,
) -> Vec<ArcadeFootingStepSpec> {
    // Build exact station breakpoints including every Tier-0 passable opening boundary so
    // threshold paving sits strictly flush at `floor_y_m` (zero curb blocking any opening!).
    let mut breaks: Vec<f64> = vec![0.0, poly_len];
    for op in resolved_openings.iter().filter(|o| o.tier_index == 0) {
        breaks.push(op.s_start.clamp(0.0, poly_len));
        breaks.push(op.s_end.clamp(0.0, poly_len));
    }
    breaks.sort_by(f64::total_cmp);
    let mut clean_breaks: Vec<f64> = Vec::with_capacity(breaks.len());
    for b in breaks {
        if clean_breaks.last().map(|&p| b - p > 0.05).unwrap_or(true) {
            clean_breaks.push(b);
        }
    }

    let footing_width_m = wall_thickness_m + 0.60;
    let footing_width_q = meters_to_q(footing_width_m).unwrap_or(Q(7_600));
    let half_w = 0.5 * footing_width_m;
    let mut out = Vec::new();

    for span in clean_breaks.windows(2) {
        let span_a = span[0];
        let span_b = span[1];
        let span_len = span_b - span_a;
        if span_len < 0.05 {
            continue;
        }
        let mid_s = 0.5 * (span_a + span_b);
        let threshold_top_y = resolved_openings
            .iter()
            .filter(|o| o.tier_index == 0 && mid_s >= o.s_start && mid_s <= o.s_end)
            .map(|o| o.floor_y_m.max(base_y))
            .fold(plinth_top_y, f64::min);
        let step_plinth_top_q = meters_to_q(threshold_top_y).unwrap_or(Q::ZERO);

        let sub_steps = (span_len / ARCADE_FOOTING_STEP_LEN_M).ceil().max(1.0) as usize;
        let sub_len = span_len / (sub_steps as f64);

        for i in 0..sub_steps {
            let s0 = span_a + (i as f64) * sub_len;
            let s1 = span_a + ((i + 1) as f64) * sub_len;
            let (p0, _, _) = sample_polyline_frame(poly, s0, outward_sign);
            let (p1, _, _) = sample_polyline_frame(poly, s1, outward_sign);

            // Dense sub-span terrain probing (0.0, 0.25, 0.50, 0.75, 1.0 across outer/center/inner faces)
            // guarantees strictly 0.00 mm exposed floating gap even on steep cliffs!
            let mut min_ground = base_y.min(threshold_top_y);
            for frac in [0.0, 0.25, 0.50, 0.75, 1.0] {
                let s = s0 + (s1 - s0) * frac;
                let (p, _, nrm) = sample_polyline_frame(poly, s, outward_sign);
                for lat in [-half_w, 0.0, half_w] {
                    let gx = p[0] + nrm[0] * lat;
                    let gz = p[1] + nrm[1] * lat;
                    min_ground = min_ground.min(sample_ground_y(gx, gz, base_y, field));
                }
            }

            let terrain_min_y_q = meters_to_q(min_ground).unwrap_or(Q::ZERO);
            let raw_base_q = meters_to_q(min_ground - embed_m).unwrap_or(terrain_min_y_q);
            // Quantize downward to clean dressed ashlar course steps below `step_plinth_top_q`.
            let drop_q = step_plinth_top_q
                .0
                .saturating_sub(raw_base_q.0)
                .max(ASHLAR_COURSE_Q.0);
            let courses = (drop_q + ASHLAR_COURSE_Q.0 - 1) / ASHLAR_COURSE_Q.0;
            let footing_base_y_q = Q(step_plinth_top_q
                .0
                .saturating_sub(courses * ASHLAR_COURSE_Q.0))
            .min(raw_base_q);
            let exposed_gap_q = Q(footing_base_y_q.0.saturating_sub(terrain_min_y_q.0).max(0));

            out.push(ArcadeFootingStepSpec {
                station_range_m: [s0, s1],
                start_xz_q: [
                    meters_to_q(p0[0]).unwrap_or(Q::ZERO),
                    meters_to_q(p0[1]).unwrap_or(Q::ZERO),
                ],
                end_xz_q: [
                    meters_to_q(p1[0]).unwrap_or(Q::ZERO),
                    meters_to_q(p1[1]).unwrap_or(Q::ZERO),
                ],
                terrain_min_y_q,
                footing_base_y_q,
                plinth_top_y_q: step_plinth_top_q,
                footing_width_q,
                exposed_gap_q,
                material: ReliefMaterialId::RETAINING_MASONRY,
            });
        }
    }

    out
}

fn solid_segment_overlaps_clearance(
    seg: &ArcadeSolidBackingSegment,
    clear: &PassableClearanceVolume,
) -> bool {
    const EPS_M: f64 = 1e-4;
    let s_overlap = seg.station_range_m[0] < clear.station_range_m[1] - EPS_M
        && seg.station_range_m[1] > clear.station_range_m[0] + EPS_M;
    if !s_overlap {
        return false;
    }
    seg.lo_y_q < clear.crown_y_q && seg.hi_y_q > clear.floor_y_q
}

fn split_polyline_around_protected(
    poly: &[[f64; 2]],
    base_y: f64,
    top_y: f64,
    protected: &[ProtectedVolume],
    margin_m: f64,
) -> Vec<Vec<[f64; 2]>> {
    if protected.is_empty() {
        return vec![poly.to_vec()];
    }
    let dense = densify_polyline(poly, 2.0);
    let mut runs: Vec<Vec<[f64; 2]>> = Vec::new();
    let mut cur: Vec<[f64; 2]> = Vec::new();

    for &pt in &dense {
        if points_intrude_protected(&[pt], base_y, top_y, protected, margin_m) {
            if cur.len() >= 2 {
                runs.push(simplify_collinear(std::mem::take(&mut cur)));
            } else {
                cur.clear();
            }
        } else {
            cur.push(pt);
        }
    }
    if cur.len() >= 2 {
        runs.push(simplify_collinear(cur));
    }
    runs
}

fn points_intrude_protected(
    pts: &[[f64; 2]],
    lo_y: f64,
    hi_y: f64,
    protected: &[ProtectedVolume],
    margin_m: f64,
) -> bool {
    if protected.is_empty() {
        return false;
    }
    let ys = [lo_y, 0.5 * (lo_y + hi_y), hi_y];
    let m = margin_m.max(0.0);
    for &[x, z] in pts {
        let probes: [[f64; 2]; 5] = if m > 1e-4 {
            [[x, z], [x + m, z], [x - m, z], [x, z + m], [x, z - m]]
        } else {
            [[x, z]; 5]
        };
        let count = if m > 1e-4 { 5 } else { 1 };
        for &[px, pz] in &probes[..count] {
            for vol in protected {
                for &y in &ys {
                    if vol.contains_point(px, y, pz) {
                        return true;
                    }
                }
            }
        }
    }
    false
}

fn resolve_outward_normal_sign(
    poly: &[[f64; 2]],
    clearance: &ArcadeClearancePolicy,
    field: Option<&dyn MacroField>,
) -> f64 {
    if clearance.outward_normal_sign > 0.0 {
        return 1.0;
    }
    if clearance.outward_normal_sign < 0.0 {
        return -1.0;
    }
    if let Some(f) = field {
        let len = polyline_length_2d(poly);
        let (mid, _, n_pos) = sample_polyline_frame(poly, 0.5 * len, 1.0);
        let e_pos = f.sample_macro(mid[0] + n_pos[0] * 4.0, mid[1] + n_pos[1] * 4.0).elevation;
        let e_neg = f.sample_macro(mid[0] - n_pos[0] * 4.0, mid[1] - n_pos[1] * 4.0).elevation;
        if e_neg + 0.1 < e_pos {
            return -1.0;
        }
    }
    1.0
}

fn sample_ground_y(x: f64, z: f64, fallback_base_y: f64, field: Option<&dyn MacroField>) -> f64 {
    match field {
        Some(f) => {
            let e = f.sample_macro(x, z).elevation;
            if e.is_finite() { e } else { fallback_base_y }
        }
        None => fallback_base_y,
    }
}

fn infer_opening_kind_from_id(id: &str) -> ArcadeOpeningKind {
    let lower = id.to_ascii_lowercase();
    if lower.contains("culvert") || lower.contains("canal") || lower.contains("drain") {
        ArcadeOpeningKind::DrainageCulvert
    } else if lower.contains("stair") || lower.contains("step") {
        ArcadeOpeningKind::StairPortal
    } else if lower.contains("bridge") || lower.contains("viaduct") {
        ArcadeOpeningKind::BridgeArch
    } else if lower.contains("gate") || lower.contains("portal") || lower.contains("l15") {
        ArcadeOpeningKind::RoadGate
    } else {
        ArcadeOpeningKind::VaultedPassage
    }
}

fn default_headroom_for_kind(kind: ArcadeOpeningKind, wall: &ArcadeWallSpec) -> f64 {
    let tier_h = ((wall.top_elevation_m - wall.base_elevation_m) / (wall.tier_count.max(1) as f64))
        .max(ARCADE_DEFAULT_PASSABLE_HEADROOM_M);
    let target: f64 = match kind {
        ArcadeOpeningKind::RoadGate => 7.5,
        ArcadeOpeningKind::StairPortal => 6.5,
        ArcadeOpeningKind::BridgeArch => 7.0,
        ArcadeOpeningKind::VaultedPassage => 5.5,
        ArcadeOpeningKind::DrainageCulvert => 4.5,
    };
    target.min((tier_h - 1.0).max(ARCADE_DEFAULT_PASSABLE_HEADROOM_M))
}

fn module_hint_for_opening(kind: ArcadeOpeningKind) -> &'static str {
    match kind {
        ArcadeOpeningKind::RoadGate => "mc14_inner_rampart_check_gatehouse",
        ArcadeOpeningKind::StairPortal => "mc09_grand_processional_stair_portal",
        ArcadeOpeningKind::BridgeArch => "mc05_three_arch_stone_bridge",
        ArcadeOpeningKind::VaultedPassage => "mc13_passable_vaulted_gallery_arch",
        ArcadeOpeningKind::DrainageCulvert => "mc13_dry_culvert_vault_arch",
    }
}

fn choose_geographic_station_frac(id: &str, idx: usize, total: usize) -> f64 {
    let lower = id.to_ascii_lowercase();
    if lower.contains("west") {
        0.22
    } else if lower.contains("east") {
        0.78
    } else if lower.contains("center") || lower.contains("grand") || lower.contains("l15") {
        0.50
    } else {
        ((idx as f64) + 1.0) / ((total as f64) + 1.0)
    }
}

fn resolve_arcade_material(palette: &str) -> ReliefMaterialId {
    let lower = palette.trim().to_ascii_lowercase();
    if lower.contains("bridge") {
        ReliefMaterialId::BRIDGE_MASONRY
    } else if lower.contains("ashlar") {
        ReliefMaterialId::ASHLAR
    } else {
        ReliefMaterialId::RETAINING_MASONRY
    }
}

fn arcade_owner_id(id: &str) -> u32 {
    let mut h: u32 = 0x811c_9dc5;
    for &b in id.as_bytes() {
        h ^= u32::from(b);
        h = h.wrapping_mul(0x0100_0193);
    }
    0x7800_0000 | (h & 0x07ff_ffff).max(1)
}

const fn bay_kind_code(kind: ArcadeBayKind) -> u8 {
    match kind {
        ArcadeBayKind::RecessedVault => 0,
        ArcadeBayKind::PassableArch => 1,
        ArcadeBayKind::RecessedNicheGallery => 2,
        ArcadeBayKind::ButtressedSolidBay => 3,
    }
}

fn hash_str(h: &mut Sha256, s: &str) {
    h.update(&(s.len() as u32).to_le_bytes());
    h.update(s.as_bytes());
}

fn invalid_arcade(reason: impl Into<String>) -> ReliefError {
    ReliefError::InvalidSitePlan {
        reason: reason.into(),
    }
}

// ---------------------------------------------------------------------------
// 2D Polyline Geometry Helpers
// ---------------------------------------------------------------------------

#[inline]
fn dist_2d(a: [f64; 2], b: [f64; 2]) -> f64 {
    let dx = b[0] - a[0];
    let dz = b[1] - a[1];
    (dx * dx + dz * dz).sqrt()
}

fn polyline_length_2d(pts: &[[f64; 2]]) -> f64 {
    pts.windows(2).map(|w| dist_2d(w[0], w[1])).sum()
}

#[inline]
fn orient_normal_for_tangent(tangent: [f64; 2], outward_sign: f64) -> [f64; 2] {
    let s = if outward_sign < 0.0 { -1.0 } else { 1.0 };
    [-tangent[1] * s, tangent[0] * s]
}

fn sample_polyline_frame(
    pts: &[[f64; 2]],
    target_s: f64,
    outward_sign: f64,
) -> ([f64; 2], [f64; 2], [f64; 2]) {
    if pts.len() < 2 {
        let p = pts.first().copied().unwrap_or([0.0, 0.0]);
        let tan = [1.0, 0.0];
        return (p, tan, orient_normal_for_tangent(tan, outward_sign));
    }
    let mut accum = 0.0_f64;
    for seg in pts.windows(2) {
        let seg_len = dist_2d(seg[0], seg[1]);
        if seg_len <= 1e-9 {
            continue;
        }
        let tan = [(seg[1][0] - seg[0][0]) / seg_len, (seg[1][1] - seg[0][1]) / seg_len];
        if target_s <= accum + seg_len {
            let t = ((target_s - accum) / seg_len).clamp(0.0, 1.0);
            let p = [
                seg[0][0] + (seg[1][0] - seg[0][0]) * t,
                seg[0][1] + (seg[1][1] - seg[0][1]) * t,
            ];
            return (p, tan, orient_normal_for_tangent(tan, outward_sign));
        }
        accum += seg_len;
    }
    let a = pts[pts.len() - 2];
    let b = pts[pts.len() - 1];
    let len = dist_2d(a, b).max(1e-9);
    let tan = [(b[0] - a[0]) / len, (b[1] - a[1]) / len];
    (b, tan, orient_normal_for_tangent(tan, outward_sign))
}

fn project_point_onto_polyline(pts: &[[f64; 2]], pt: [f64; 2]) -> (f64, f64) {
    let mut best_s = 0.0_f64;
    let mut best_d = f64::INFINITY;
    let mut accum = 0.0_f64;

    for seg in pts.windows(2) {
        let a = seg[0];
        let b = seg[1];
        let seg_len = dist_2d(a, b);
        if seg_len > 1e-9 {
            let vx = b[0] - a[0];
            let vz = b[1] - a[1];
            let t = (((pt[0] - a[0]) * vx + (pt[1] - a[1]) * vz) / (seg_len * seg_len)).clamp(0.0, 1.0);
            let q = [a[0] + t * vx, a[1] + t * vz];
            let d = dist_2d(pt, q);
            if d < best_d {
                best_d = d;
                best_s = accum + t * seg_len;
            }
        }
        accum += seg_len;
    }
    (best_s, best_d)
}

fn find_polyline_crossing_or_approach(
    wall_poly: &[[f64; 2]],
    other_poly: &[[f64; 2]],
    max_approach_m: f64,
) -> Option<(f64, [f64; 2], [f64; 2], f64)> {
    // 1. Check exact segment-segment intersection first.
    let mut wall_accum = 0.0_f64;
    for wseg in wall_poly.windows(2) {
        let wlen = dist_2d(wseg[0], wseg[1]);
        if wlen <= 1e-9 {
            continue;
        }
        for oseg in other_poly.windows(2) {
            if let Some((t_w, _t_o, ix)) = segment_intersection_2d(wseg[0], wseg[1], oseg[0], oseg[1]) {
                let olen = dist_2d(oseg[0], oseg[1]).max(1e-9);
                let dir = [(oseg[1][0] - oseg[0][0]) / olen, (oseg[1][1] - oseg[0][1]) / olen];
                return Some((wall_accum + t_w * wlen, ix, dir, 0.0));
            }
        }
        wall_accum += wlen;
    }

    // 2. Otherwise check closest transverse approach endpoint (e.g. street starting right at a portal).
    let mut best: Option<(f64, [f64; 2], [f64; 2], f64)> = None;
    for oseg in other_poly.windows(2) {
        let olen = dist_2d(oseg[0], oseg[1]);
        if olen <= 1e-9 {
            continue;
        }
        let dir = [(oseg[1][0] - oseg[0][0]) / olen, (oseg[1][1] - oseg[0][1]) / olen];
        for &end_pt in &[oseg[0], oseg[1]] {
            let (s, d) = project_point_onto_polyline(wall_poly, end_pt);
            if d <= max_approach_m {
                // Only treat as crossing/portal approach if street runs at least somewhat transverse to wall!
                let (wall_pt, wall_tan, _) = sample_polyline_frame(wall_poly, s, 1.0);
                let alignment = (dir[0] * wall_tan[0] + dir[1] * wall_tan[1]).abs();
                if alignment < 0.72 {
                    if best.map(|(_, _, _, bd)| d < bd).unwrap_or(true) {
                        best = Some((s, wall_pt, dir, d));
                    }
                }
            }
        }
    }
    best
}

fn segment_intersection_2d(
    a0: [f64; 2],
    a1: [f64; 2],
    b0: [f64; 2],
    b1: [f64; 2],
) -> Option<(f64, f64, [f64; 2])> {
    let r = [a1[0] - a0[0], a1[1] - a0[1]];
    let s = [b1[0] - b0[0], b1[1] - b0[1]];
    let denom = r[0] * s[1] - r[1] * s[0];
    if denom.abs() < 1e-10 {
        return None;
    }
    let qp = [b0[0] - a0[0], b0[1] - a0[1]];
    let t = (qp[0] * s[1] - qp[1] * s[0]) / denom;
    let u = (qp[0] * r[1] - qp[1] * r[0]) / denom;
    if (-1e-6..=1.0 + 1e-6).contains(&t) && (-1e-6..=1.0 + 1e-6).contains(&u) {
        let tc = t.clamp(0.0, 1.0);
        let uc = u.clamp(0.0, 1.0);
        Some((tc, uc, [a0[0] + tc * r[0], a0[1] + tc * r[1]]))
    } else {
        None
    }
}

fn densify_polyline(pts: &[[f64; 2]], max_step: f64) -> Vec<[f64; 2]> {
    if pts.len() < 2 {
        return pts.to_vec();
    }
    let step = max_step.max(0.5);
    let mut out = Vec::new();
    for seg in pts.windows(2) {
        let len = dist_2d(seg[0], seg[1]);
        let n = (len / step).ceil().max(1.0) as usize;
        for k in 0..n {
            let t = (k as f64) / (n as f64);
            let p = [
                seg[0][0] + (seg[1][0] - seg[0][0]) * t,
                seg[0][1] + (seg[1][1] - seg[0][1]) * t,
            ];
            if out.last().map(|&prev| dist_2d(prev, p) > 1e-4).unwrap_or(true) {
                out.push(p);
            }
        }
    }
    if let Some(&last) = pts.last() {
        if out.last().map(|&prev| dist_2d(prev, last) > 1e-4).unwrap_or(true) {
            out.push(last);
        }
    }
    out
}

fn simplify_collinear(pts: Vec<[f64; 2]>) -> Vec<[f64; 2]> {
    if pts.len() <= 2 {
        return pts;
    }
    let mut out = Vec::with_capacity(pts.len());
    out.push(pts[0]);
    for i in 1..pts.len() - 1 {
        let a = *out.last().unwrap();
        let b = pts[i];
        let c = pts[i + 1];
        let cross = (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]);
        if cross.abs() > 1e-4 {
            out.push(b);
        }
    }
    out.push(*pts.last().unwrap());
    out
}

// ---------------------------------------------------------------------------
// WP-070-L (`v0.7.0`): Concrete `arcade_plinth` Vault Binding & Support Deck
// ---------------------------------------------------------------------------

/// Concrete structural binding proving that a referenced or skipped Citadel `arcade_plinth`
/// resolves to actual generated [`SolvedArcadeRun`] vault bays in `arcade.rs`, together with its
/// validated quantized XZ top bearing deck polygon for upper Citadel [`SupportLink`]s.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ArcadePlinthBinding {
    pub plinth_id: String,
    pub resolved_run_ids: Vec<String>,
    pub vault_bay_ids: Vec<String>,
    pub passable_arch_bay_ids: Vec<String>,
    pub recessed_vault_bay_ids: Vec<String>,
    pub base_y_q: Q,
    pub deck_y_q: Q,
    pub bearing_deck_polygon: Vec<PointQ>,
    pub max_footing_gap_q: Q,
    pub tier_count: u8,
}

/// Aggregated audit report verifying that every required or skipped `arcade_plinth` binds to
/// concrete generated vaulted arcade bays (zero dangling skipped plinth references!).
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ArcadePlinthResolutionReport {
    pub bindings: Vec<ArcadePlinthBinding>,
    pub missing_plinth_ids: Vec<String>,
    pub empty_vault_plinth_ids: Vec<String>,
    pub total_resolved_bays: usize,
    pub total_passable_arches: usize,
    pub total_recessed_vaults: usize,
}

impl ArcadePlinthResolutionReport {
    /// Returns `true` iff every required `arcade_plinth` resolved to `>= 1` concrete vault bay.
    #[inline]
    pub fn is_complete(&self) -> bool {
        self.missing_plinth_ids.is_empty() && self.empty_vault_plinth_ids.is_empty()
    }

    /// Look up the concrete [`ArcadePlinthBinding`] for a given `plinth_id`.
    pub fn binding_for(&self, plinth_id: &str) -> Option<&ArcadePlinthBinding> {
        self.bindings.iter().find(|b| b.plinth_id == plinth_id)
    }
}

/// Compute the validated quantized XZ top bearing deck polygon for a single [`SolvedArcadeRun`].
///
/// Offsets the wall centerline across `+/- half_thickness` along its outward normal and falls back
/// to the exact overflow-free integer monotone-chain convex hull when sharp polyline bends would
/// otherwise cause miter self-intersection.
pub fn compute_arcade_run_bearing_polygon(run: &SolvedArcadeRun) -> Result<Vec<PointQ>, SiteError> {
    if run.polyline_xz_q.len() < 2 {
        return Err(SiteError::EmptyPolygon {
            id: run.id.clone(),
            reason: "arcade run polyline requires >= 2 vertices to form bearing polygon".to_string(),
        });
    }
    let half_w_m = (run.wall_thickness_q.to_meters() * 0.5).max(1.2);
    let pts_m: Vec<[f64; 2]> = run
        .polyline_xz_q
        .iter()
        .map(|p| [p[0].to_meters(), p[1].to_meters()])
        .collect();

    let mut outer_side: Vec<PointQ> = Vec::with_capacity(pts_m.len());
    let mut inner_side: Vec<PointQ> = Vec::with_capacity(pts_m.len());
    let mut all_strip_pts: Vec<PointQ> = Vec::with_capacity(pts_m.len() * 4);

    for (i, &p) in pts_m.iter().enumerate() {
        let mut nx = 0.0_f64;
        let mut nz = 0.0_f64;
        if i > 0 {
            let prev = pts_m[i - 1];
            let len = dist_2d(prev, p);
            if len > 1e-6 {
                let tan = [(p[0] - prev[0]) / len, (p[1] - prev[1]) / len];
                let n = orient_normal_for_tangent(tan, run.outward_normal_sign);
                nx += n[0];
                nz += n[1];
                all_strip_pts.push(PointQ::from_meters(
                    p[0] + n[0] * half_w_m,
                    p[1] + n[1] * half_w_m,
                )?);
                all_strip_pts.push(PointQ::from_meters(
                    p[0] - n[0] * half_w_m,
                    p[1] - n[1] * half_w_m,
                )?);
            }
        }
        if i + 1 < pts_m.len() {
            let next = pts_m[i + 1];
            let len = dist_2d(p, next);
            if len > 1e-6 {
                let tan = [(next[0] - p[0]) / len, (next[1] - p[1]) / len];
                let n = orient_normal_for_tangent(tan, run.outward_normal_sign);
                nx += n[0];
                nz += n[1];
                all_strip_pts.push(PointQ::from_meters(
                    p[0] + n[0] * half_w_m,
                    p[1] + n[1] * half_w_m,
                )?);
                all_strip_pts.push(PointQ::from_meters(
                    p[0] - n[0] * half_w_m,
                    p[1] - n[1] * half_w_m,
                )?);
            }
        }
        let n_len = (nx * nx + nz * nz).sqrt();
        let (ux, uz) = if n_len > 1e-6 {
            (nx / n_len, nz / n_len)
        } else {
            (0.0, 1.0)
        };
        let p_out = PointQ::from_meters(p[0] + ux * half_w_m, p[1] + uz * half_w_m)?;
        let p_in = PointQ::from_meters(p[0] - ux * half_w_m, p[1] - uz * half_w_m)?;
        outer_side.push(p_out);
        inner_side.push(p_in);
        all_strip_pts.push(p_out);
        all_strip_pts.push(p_in);
    }

    let mut strip_poly: Vec<PointQ> = Vec::with_capacity(outer_side.len() + inner_side.len());
    for pt in outer_side {
        if strip_poly.last().copied() != Some(pt) {
            strip_poly.push(pt);
        }
    }
    for pt in inner_side.into_iter().rev() {
        if strip_poly.last().copied() != Some(pt) {
            strip_poly.push(pt);
        }
    }
    if strip_poly.len() >= 2 && strip_poly.first() == strip_poly.last() {
        strip_poly.pop();
    }

    if validate_polygon_q(&run.id, &strip_poly).is_ok() {
        return Ok(strip_poly);
    }

    let hull = convex_hull_point_q(&all_strip_pts);
    validate_polygon_q(&run.id, &hull)?;
    Ok(hull)
}

/// Compute the validated quantized XZ top bearing polygon for a single vaulted [`ArcadeArchBaySpec`].
pub fn compute_arcade_bay_bearing_polygon(
    bay: &ArcadeArchBaySpec,
    wall_thickness_q: Q,
) -> Result<Vec<PointQ>, SiteError> {
    let half_w_m = (wall_thickness_q.to_meters() * 0.5).max(1.2);
    let a = [bay.span_start_xz_q[0].to_meters(), bay.span_start_xz_q[1].to_meters()];
    let b = [bay.span_end_xz_q[0].to_meters(), bay.span_end_xz_q[1].to_meters()];
    let n = bay.outward_normal_xz;
    let n_len = (n[0] * n[0] + n[1] * n[1]).sqrt();
    let (nx, nz) = if n_len > 1e-6 {
        (n[0] / n_len, n[1] / n_len)
    } else {
        (0.0, 1.0)
    };
    let poly = vec![
        PointQ::from_meters(a[0] + nx * half_w_m, a[1] + nz * half_w_m)?,
        PointQ::from_meters(b[0] + nx * half_w_m, b[1] + nz * half_w_m)?,
        PointQ::from_meters(b[0] - nx * half_w_m, b[1] - nz * half_w_m)?,
        PointQ::from_meters(a[0] - nx * half_w_m, a[1] - nz * half_w_m)?,
    ];
    validate_polygon_q(&bay.id, &poly)?;
    Ok(poly)
}

/// Audit all required or skipped `arcade_plinth` identifiers against concrete [`SolvedArcadeRun`]s
/// generated by `arcade.rs`, reporting any missing plinths or plinths lacking generated vaults.
pub fn audit_arcade_plinth_bindings(
    required_plinth_ids: &[&str],
    solved_runs: &[SolvedArcadeRun],
) -> ArcadePlinthResolutionReport {
    let unique_required: BTreeSet<&str> = required_plinth_ids.iter().copied().collect();

    let mut runs_by_plinth: BTreeMap<&str, Vec<&SolvedArcadeRun>> = BTreeMap::new();
    for run in solved_runs {
        runs_by_plinth
            .entry(run.source_wall_id.as_str())
            .or_default()
            .push(run);
        if run.id != run.source_wall_id {
            runs_by_plinth.entry(run.id.as_str()).or_default().push(run);
        }
    }

    let mut bindings = Vec::new();
    let mut missing_plinth_ids = Vec::new();
    let mut empty_vault_plinth_ids = Vec::new();
    let mut total_resolved_bays = 0usize;
    let mut total_passable_arches = 0usize;
    let mut total_recessed_vaults = 0usize;

    for plinth_id in unique_required {
        if plinth_id.trim().is_empty() {
            missing_plinth_ids.push(plinth_id.to_string());
            continue;
        }
        let Some(matched_raw) = runs_by_plinth.get(plinth_id) else {
            missing_plinth_ids.push(plinth_id.to_string());
            continue;
        };

        // Deduplicate matched runs canonically by `run.id`.
        let mut by_id: BTreeMap<&str, &SolvedArcadeRun> = BTreeMap::new();
        for &r in matched_raw {
            by_id.insert(r.id.as_str(), r);
        }
        if by_id.is_empty() {
            missing_plinth_ids.push(plinth_id.to_string());
            continue;
        }

        let mut resolved_run_ids = Vec::with_capacity(by_id.len());
        let mut vault_bay_ids = Vec::new();
        let mut passable_arch_bay_ids = Vec::new();
        let mut recessed_vault_bay_ids = Vec::new();
        let mut base_y_q = Q::MAX;
        let mut deck_y_q = Q::MIN;
        let mut max_footing_gap_q = Q::ZERO;
        let mut tier_count = 0u8;
        let mut all_deck_pts: Vec<PointQ> = Vec::new();
        let mut single_deck_poly: Option<Vec<PointQ>> = None;
        let mut invalid_run = false;

        for (run_id, run) in &by_id {
            if run.validate().is_err() {
                invalid_run = true;
                break;
            }
            resolved_run_ids.push((*run_id).to_string());
            base_y_q = base_y_q.min(run.base_elevation_q);
            deck_y_q = deck_y_q.max(run.top_elevation_q);
            max_footing_gap_q = max_footing_gap_q.max(run.metrics.max_footing_gap_q);
            tier_count = tier_count.max(run.metrics.tier_count);

            if let Ok(poly) = compute_arcade_run_bearing_polygon(run) {
                if by_id.len() == 1 {
                    single_deck_poly = Some(poly.clone());
                }
                all_deck_pts.extend(poly);
            } else {
                invalid_run = true;
                break;
            }

            let mut run_bays: Vec<&ArcadeArchBaySpec> = run.bays.iter().collect();
            run_bays.sort_by(|a, b| a.id.cmp(&b.id));
            for bay in run_bays {
                if bay.kind.is_monumental_arch() {
                    vault_bay_ids.push(bay.id.clone());
                    match bay.kind {
                        ArcadeBayKind::PassableArch => passable_arch_bay_ids.push(bay.id.clone()),
                        ArcadeBayKind::RecessedVault | ArcadeBayKind::RecessedNicheGallery => {
                            recessed_vault_bay_ids.push(bay.id.clone())
                        }
                        ArcadeBayKind::ButtressedSolidBay => {}
                    }
                }
            }
        }

        if invalid_run || vault_bay_ids.is_empty() {
            empty_vault_plinth_ids.push(plinth_id.to_string());
            continue;
        }

        let bearing_deck_polygon = if let Some(poly) = single_deck_poly {
            poly
        } else {
            convex_hull_point_q(&all_deck_pts)
        };
        if validate_polygon_q(plinth_id, &bearing_deck_polygon).is_err() {
            empty_vault_plinth_ids.push(plinth_id.to_string());
            continue;
        }

        total_resolved_bays += vault_bay_ids.len();
        total_passable_arches += passable_arch_bay_ids.len();
        total_recessed_vaults += recessed_vault_bay_ids.len();

        bindings.push(ArcadePlinthBinding {
            plinth_id: plinth_id.to_string(),
            resolved_run_ids,
            vault_bay_ids,
            passable_arch_bay_ids,
            recessed_vault_bay_ids,
            base_y_q,
            deck_y_q,
            bearing_deck_polygon,
            max_footing_gap_q,
            tier_count,
        });
    }

    ArcadePlinthResolutionReport {
        bindings,
        missing_plinth_ids,
        empty_vault_plinth_ids,
        total_resolved_bays,
        total_passable_arches,
        total_recessed_vaults,
    }
}

/// Fail-closed v0.7.0 resolver ensuring EVERY referenced or skipped `arcade_plinth` maps to at
/// least one concrete validated [`SolvedArcadeRun`] with real generated vaulted arcade bays.
pub fn resolve_arcade_plinth_bindings(
    required_plinth_ids: &[&str],
    solved_runs: &[SolvedArcadeRun],
) -> Result<ArcadePlinthResolutionReport, SiteError> {
    let report = audit_arcade_plinth_bindings(required_plinth_ids, solved_runs);
    if let Some(first_missing) = report.missing_plinth_ids.first() {
        return Err(SiteError::UnsupportedBearing {
            id: first_missing.clone(),
            reason: format!(
                "missing arcade_plinth target(s) {:?}: no concrete generated SolvedArcadeRun in arcade.rs",
                report.missing_plinth_ids
            ),
        });
    }
    if let Some(first_empty) = report.empty_vault_plinth_ids.first() {
        return Err(SiteError::UnsupportedBearing {
            id: first_empty.clone(),
            reason: format!(
                "arcade_plinth target(s) {:?} resolved to zero valid concrete vaulted arcade bays",
                report.empty_vault_plinth_ids
            ),
        });
    }
    for b in &report.bindings {
        validate_polygon_q(&b.plinth_id, &b.bearing_deck_polygon)?;
        if b.max_footing_gap_q > Q::ZERO {
            return Err(SiteError::UnsupportedBearing {
                id: b.plinth_id.clone(),
                reason: format!(
                    "arcade_plinth '{}' has non-zero footing gap {} Q",
                    b.plinth_id, b.max_footing_gap_q.0
                ),
            });
        }
    }
    Ok(report)
}

/// Build validated [`SupportLink`]s anchoring resolved [`ArcadePlinthBinding`]s onto a structural
/// parent (`V07_STRUCTURAL_ROOT_ID` or a `MountainCityMainPlinth` identifier).
pub fn build_arcade_plinth_support_links(
    bindings: &[ArcadePlinthBinding],
    parent_id: &str,
    kind: SupportKind,
) -> Result<Vec<SupportLink>, SiteError> {
    if parent_id.trim().is_empty() {
        return Err(SiteError::OutOfBounds {
            field: "arcade_plinth_support_links.parent_id".to_string(),
            reason: "parent_id cannot be empty".to_string(),
        });
    }
    let mut links = Vec::with_capacity(bindings.len());
    for b in bindings {
        let link = SupportLink {
            child_id: b.plinth_id.clone(),
            parent_id: parent_id.to_string(),
            bearing_polygon: b.bearing_deck_polygon.clone(),
            socket_y_q: b.base_y_q,
            kind,
        };
        link.validate()?;
        links.push(link);
    }
    links.sort_by(|a, b| a.child_id.cmp(&b.child_id));
    Ok(links)
}

/// Exact overflow-free 2D monotone-chain convex hull over quantized [`PointQ`] coordinates.
fn convex_hull_point_q(points: &[PointQ]) -> Vec<PointQ> {
    let mut pts: Vec<PointQ> = points.to_vec();
    pts.sort();
    pts.dedup();
    if pts.len() <= 2 {
        return pts;
    }

    let mut lower: Vec<PointQ> = Vec::with_capacity(pts.len());
    for &p in &pts {
        while lower.len() >= 2
            && orient_2d_q(lower[lower.len() - 2], lower[lower.len() - 1], p) <= 0
        {
            lower.pop();
        }
        lower.push(p);
    }

    let mut upper: Vec<PointQ> = Vec::with_capacity(pts.len());
    for &p in pts.iter().rev() {
        while upper.len() >= 2
            && orient_2d_q(upper[upper.len() - 2], upper[upper.len() - 1], p) <= 0
        {
            upper.pop();
        }
        upper.push(p);
    }

    lower.pop();
    upper.pop();
    lower.extend(upper);
    lower
}
