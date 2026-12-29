//! Unified deterministic v0.5.0 3D relief spatial contracts (`seed_core::relief::types`).
//!
//! All vertical and grid-aligned spatial coordinates use `Q` fixed-point units
//! (`1 Q = 0.5 mm`, `2000 Q = 1.0 m`) with Euclidean floor division (`div_euclid` /
//! `rem_euclid`) so negative coordinates cross `x = 0` and `z = 0` with zero off-by-one
//! drift. Multi-layer geometry is encoded as sorted, non-overlapping half-open
//! `[lo_q, hi_q)` solid spans per XZ column so bridges, natural rock arches, overhangs,
//! and basements share one authoritative spatial truth across terrain meshing, Jolt
//! collision, parcel grading, street navigation, habitat scattering, and save revisions.

use std::collections::{BTreeMap, BTreeSet};
use std::fmt;
use std::ops::{Add, AddAssign, Mul, Neg, Sub, SubAssign};

use serde::{Deserialize, Deserializer, Serialize, Serializer};
use thiserror::Error;

// ---------------------------------------------------------------------------
// Core Fixed-Point Quantization Constants (0.5 mm units)
// ---------------------------------------------------------------------------

/// Fixed-point quantum units per meter (`1 Q = 0.5 mm`, `2000 Q = 1.0 m`).
pub const Q_PER_METER: i64 = 2_000;

/// Fixed-point quantum units per millimeter (`2 Q = 1 mm`).
pub const Q_PER_MM: i64 = 2;

/// Meters per quantum unit (`0.0005 m`).
pub const METERS_PER_Q: f64 = 0.0005;

/// Fine sculptural voxel size (`0.0625 m = 62.5 mm = 125 Q`).
pub const VOXEL_FINE_Q: Q = Q(125);

/// Parcel terrace elevation quantization step (`0.125 m = 250 Q`).
pub const PARCEL_QUANT_STEP_Q: Q = Q(250);

/// Hard stair riser height (`0.1875 m = 375 Q`).
pub const STAIR_RISER_Q: Q = Q(375);

/// Hard stair tread depth (`0.375 m = 750 Q`).
pub const STAIR_TREAD_Q: Q = Q(750);

/// Maximum avatar single step-up (`0.30 m = 600 Q`).
pub const AVATAR_MAX_STEP_Q: Q = Q(600);

/// Minimum stair landing depth (`2.0 m = 4000 Q`).
pub const STAIR_LANDING_MIN_Q: Q = Q(4_000);

/// Maximum continuous stair flight rise (`16 * 0.1875 m = 3.0 m = 6000 Q`).
pub const STAIR_MAX_FLIGHT_RISE_Q: Q = Q(6_000);

/// Maximum risers in one continuous stair flight.
pub const STAIR_MAX_RISERS: u16 = 16;

/// Maximum local stair slope angle in degrees (`atan(0.1875 / 0.375) = 26.565 deg`).
pub const STAIR_MAX_SLOPE_DEG: f64 = 26.57;

/// Minimum vertical clearance for an upright pedestrian (`2.0 m = 4000 Q`).
pub const MIN_PEDESTRIAN_CLEARANCE_Q: Q = Q(4_000);

/// Minimum clear height under a walkable natural rock arch (`3.0 m = 6000 Q`).
pub const MIN_ARCH_CLEARANCE_Q: Q = Q(6_000);

/// Minimum clear width of a walkable natural rock arch (`4.0 m = 8000 Q`).
pub const MIN_ARCH_WIDTH_Q: Q = Q(8_000);

/// Minimum remaining rock roof thickness above a natural arch (`2.0 m = 4000 Q`).
pub const MIN_ARCH_ROOF_THICKNESS_Q: Q = Q(4_000);

/// Maximum allowable grounding gap under any building plinth (`25 mm = 50 Q`).
pub const PLINTH_MAX_GAP_Q: Q = Q(50);

/// Standard foundation footing embedment below lowest sampled support (`0.25 m = 500 Q`).
pub const PLINTH_EMBED_Q: Q = Q(500);

/// Foundation depth threshold above which standard building siting is rejected (`10.0 m = 20000 Q`).
pub const PLINTH_REJECT_DEPTH_Q: Q = Q(20_000);

/// Navigable harbor bridge vertical clearance (`8.5 m = 17000 Q`).
pub const HARBOR_BRIDGE_NAV_CLEAR_Q: Q = Q(17_000);

/// Sea gate single-arch vertical clearance (`14.0 m = 28000 Q`).
pub const SEA_GATE_ARCH_CLEAR_Q: Q = Q(28_000);

/// Default player camera eye height above feet (`1.62 m = 3240 Q`).
pub const DEFAULT_PLAYER_EYE_HEIGHT_Q: Q = Q(3_240);

/// Default number of cells per chunk side (`32` cells -> `32 m` at `1 m` cell size).
pub const DEFAULT_TILE_CELLS: u32 = 32;

/// Authoritative v0.5.0 terrain generator version.
pub const V05_GENERATOR_VERSION: u32 = 5;

/// Authoritative v0.5.0 relief site plan schema version.
pub const V05_SITE_PLAN_VERSION: u32 = 2;

/// Exact f64-representable lower/upper bounds strictly within `[i64::MIN, i64::MAX]`.
const MIN_SAFE_I64_F64: f64 = -9_223_372_036_854_774_784.0;
const MAX_SAFE_I64_F64: f64 = 9_223_372_036_854_774_784.0;

// ---------------------------------------------------------------------------
// Error Type
// ---------------------------------------------------------------------------

/// Structured errors for v0.5.0 relief quantization, span invariants, tiles, meshes, and site plans.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize, Error)]
pub enum ReliefError {
    #[error("non-finite coordinate on axis '{axis}'")]
    NonFiniteCoordinate { axis: String },

    #[error("integer coordinate overflow in fixed-point Q arithmetic")]
    CoordinateOverflow,

    #[error("invalid quantization step {step_q} Q (must be > 0)")]
    InvalidStep { step_q: i64 },

    #[error("invalid tile cell dimension {tile_cells} (must be > 0)")]
    InvalidTileSize { tile_cells: u32 },

    #[error("invalid cell size '{cell_size_m}' (must be finite and > 0)")]
    InvalidCellSize { cell_size_m: String },

    #[error("invalid half-open span [{lo_q}, {hi_q}): lo_q must be strictly less than hi_q")]
    InvalidSpanInterval { lo_q: i64, hi_q: i64 },

    #[error("unsorted column spans: previous lo_q {prev_lo_q} > next lo_q {next_lo_q}")]
    UnsortedSpans { prev_lo_q: i64, next_lo_q: i64 },

    #[error("overlapping column spans: previous hi_q {prev_hi_q} > next lo_q {next_lo_q}")]
    OverlappingSpans { prev_hi_q: i64, next_lo_q: i64 },

    #[error("local cell ({local_x}, {local_z}) out of bounds for tile_cells={tile_cells}")]
    OutOfTileBounds {
        local_x: u32,
        local_z: u32,
        tile_cells: u32,
    },

    #[error("invalid stair flight specification: {reason}")]
    InvalidStairFlight { reason: String },

    #[error("invalid relief site plan: {reason}")]
    InvalidSitePlan { reason: String },

    #[error("duplicate {kind} id '{id}' in relief site plan")]
    DuplicateId { kind: String, id: String },

    #[error("invalid polygon for '{id}': {reason}")]
    InvalidPolygon { id: String, reason: String },

    #[error("invalid mesh packet geometry: {reason}")]
    InvalidMeshGeometry { reason: String },

    #[error("invalid SHA-256 hex digest: {reason}")]
    InvalidHexDigest { reason: String },

    #[error("digest mismatch: expected {expected}, computed {actual}")]
    DigestMismatch { expected: String, actual: String },

    #[error("JSON serialization/deserialization failed: {reason}")]
    JsonError { reason: String },
}

// ---------------------------------------------------------------------------
// Fixed-Point Q Newtype & Quantization Math
// ---------------------------------------------------------------------------

/// Quantized fixed-point spatial coordinate in `0.5 mm` increments (`2000 Q = 1.0 m`).
///
/// Exactly represents `0.0625 m` (`125 Q`), `0.125 m` (`250 Q`), `0.1875 m` (`375 Q`),
/// `0.375 m` (`750 Q`), `25 mm` (`50 Q`), and `1.62 m` (`3240 Q`) with zero binary
/// floating-point rounding drift.
#[repr(transparent)]
#[derive(
    Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Default, Serialize, Deserialize,
)]
#[serde(transparent)]
pub struct Q(pub i64);

impl Q {
    pub const ZERO: Q = Q(0);
    pub const MIN: Q = Q(i64::MIN);
    pub const MAX: Q = Q(i64::MAX);
    pub const UNITS_PER_METER: i64 = Q_PER_METER;

    /// Construct a `Q` directly from raw `0.5 mm` units.
    #[inline]
    pub const fn new(raw: i64) -> Self {
        Self(raw)
    }

    /// Return the underlying raw `i64` in `0.5 mm` units.
    #[inline]
    pub const fn raw(self) -> i64 {
        self.0
    }

    /// Convert meters (`f64`) into fixed-point `Q` with finite and range validation.
    #[inline]
    pub fn from_meters(meters: f64) -> Result<Self, ReliefError> {
        meters_to_q(meters)
    }

    /// Convert exact integer millimeters into `Q` (`mm * 2`) using checked arithmetic.
    #[inline]
    pub fn from_mm(mm: i64) -> Result<Self, ReliefError> {
        mm.checked_mul(Q_PER_MM)
            .map(Q)
            .ok_or(ReliefError::CoordinateOverflow)
    }

    /// Convert `Q` into double-precision meters (`f64`).
    #[inline]
    pub fn to_meters(self) -> f64 {
        q_to_meters(self)
    }

    /// Convert `Q` into single-precision meters (`f32`).
    #[inline]
    pub fn to_meters_f32(self) -> f32 {
        (self.0 as f64 * METERS_PER_Q) as f32
    }

    /// Floor conversion into integer millimeters using Euclidean floor division.
    #[inline]
    pub fn to_mm_floor(self) -> i64 {
        self.0.div_euclid(Q_PER_MM)
    }

    #[inline]
    pub const fn checked_add(self, rhs: Q) -> Option<Q> {
        match self.0.checked_add(rhs.0) {
            Some(v) => Some(Q(v)),
            None => None,
        }
    }

    #[inline]
    pub const fn checked_sub(self, rhs: Q) -> Option<Q> {
        match self.0.checked_sub(rhs.0) {
            Some(v) => Some(Q(v)),
            None => None,
        }
    }

    #[inline]
    pub const fn checked_mul(self, factor: i64) -> Option<Q> {
        match self.0.checked_mul(factor) {
            Some(v) => Some(Q(v)),
            None => None,
        }
    }

    #[inline]
    pub const fn checked_neg(self) -> Option<Q> {
        match self.0.checked_neg() {
            Some(v) => Some(Q(v)),
            None => None,
        }
    }

    #[inline]
    pub const fn saturating_add(self, rhs: Q) -> Q {
        Q(self.0.saturating_add(rhs.0))
    }

    #[inline]
    pub const fn saturating_sub(self, rhs: Q) -> Q {
        Q(self.0.saturating_sub(rhs.0))
    }

    #[inline]
    pub const fn abs_diff(self, other: Q) -> u64 {
        self.0.abs_diff(other.0)
    }

    /// Euclidean quotient `floor(self / rhs)` for `rhs > 0`.
    #[inline]
    pub fn div_euclid(self, rhs: Q) -> Result<i64, ReliefError> {
        if rhs.0 <= 0 {
            return Err(ReliefError::InvalidStep { step_q: rhs.0 });
        }
        Ok(self.0.div_euclid(rhs.0))
    }

    /// Euclidean remainder in `[0, rhs)` for `rhs > 0`.
    #[inline]
    pub fn rem_euclid(self, rhs: Q) -> Result<Q, ReliefError> {
        if rhs.0 <= 0 {
            return Err(ReliefError::InvalidStep { step_q: rhs.0 });
        }
        Ok(Q(self.0.rem_euclid(rhs.0)))
    }

    /// Floor `self` to a multiple of `step_q` (`<= self`), safe across negative coordinates.
    #[inline]
    pub fn floor_step(self, step_q: Q) -> Result<Q, ReliefError> {
        floor_to_step(self, step_q)
    }

    /// Ceiling `self` to a multiple of `step_q` (`>= self`), safe across negative coordinates.
    #[inline]
    pub fn ceil_step(self, step_q: Q) -> Result<Q, ReliefError> {
        ceil_to_step(self, step_q)
    }

    /// Quantize `self` to the nearest multiple of `step_q` with shift-invariant half-up tie break.
    #[inline]
    pub fn quantize_step(self, step_q: Q) -> Result<Q, ReliefError> {
        quantize_step(self, step_q)
    }
}

impl From<i64> for Q {
    #[inline]
    fn from(raw: i64) -> Self {
        Q(raw)
    }
}

impl From<Q> for i64 {
    #[inline]
    fn from(q: Q) -> Self {
        q.0
    }
}

impl Add for Q {
    type Output = Q;
    #[inline]
    fn add(self, rhs: Q) -> Q {
        Q(self.0 + rhs.0)
    }
}

impl AddAssign for Q {
    #[inline]
    fn add_assign(&mut self, rhs: Q) {
        self.0 += rhs.0;
    }
}

impl Sub for Q {
    type Output = Q;
    #[inline]
    fn sub(self, rhs: Q) -> Q {
        Q(self.0 - rhs.0)
    }
}

impl SubAssign for Q {
    #[inline]
    fn sub_assign(&mut self, rhs: Q) {
        self.0 -= rhs.0;
    }
}

impl Neg for Q {
    type Output = Q;
    #[inline]
    fn neg(self) -> Q {
        Q(-self.0)
    }
}

impl Mul<i64> for Q {
    type Output = Q;
    #[inline]
    fn mul(self, rhs: i64) -> Q {
        Q(self.0 * rhs)
    }
}

impl fmt::Display for Q {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        write!(f, "{:.4}m({}Q)", self.to_meters(), self.0)
    }
}

/// Convert meters (`f64`) to quantized `Q` (`0.5 mm` increments).
#[inline]
pub fn meters_to_q(meters: f64) -> Result<Q, ReliefError> {
    if !meters.is_finite() {
        return Err(ReliefError::NonFiniteCoordinate {
            axis: "meters".to_string(),
        });
    }
    let scaled = (meters * (Q_PER_METER as f64)).round();
    if !(MIN_SAFE_I64_F64..=MAX_SAFE_I64_F64).contains(&scaled) {
        return Err(ReliefError::CoordinateOverflow);
    }
    Ok(Q(scaled as i64))
}

/// Convert quantized `Q` (`0.5 mm` increments) back to meters (`f64`).
#[inline]
pub fn q_to_meters(q: Q) -> f64 {
    (q.0 as f64) * METERS_PER_Q
}

/// Floor `q` down to the largest multiple of `step_q` `<= q`, safe for negative values.
#[inline]
pub fn floor_to_step(q: Q, step_q: Q) -> Result<Q, ReliefError> {
    if step_q.0 <= 0 {
        return Err(ReliefError::InvalidStep { step_q: step_q.0 });
    }
    let rem = q.0.rem_euclid(step_q.0);
    q.0.checked_sub(rem)
        .map(Q)
        .ok_or(ReliefError::CoordinateOverflow)
}

/// Ceil `q` up to the smallest multiple of `step_q` `>= q`, safe for negative values.
#[inline]
pub fn ceil_to_step(q: Q, step_q: Q) -> Result<Q, ReliefError> {
    if step_q.0 <= 0 {
        return Err(ReliefError::InvalidStep { step_q: step_q.0 });
    }
    let rem = q.0.rem_euclid(step_q.0);
    if rem == 0 {
        Ok(q)
    } else {
        q.0.checked_add(step_q.0 - rem)
            .map(Q)
            .ok_or(ReliefError::CoordinateOverflow)
    }
}

/// Quantize `q` to the nearest multiple of `step_q` with shift-invariant Euclidean half-up rounding.
///
/// Satisfies `quantize_step(q + k * step, step) == quantize_step(q, step) + k * step`
/// across both positive and negative coordinates, preventing seam drift across zero.
#[inline]
pub fn quantize_step(q: Q, step_q: Q) -> Result<Q, ReliefError> {
    if step_q.0 <= 0 {
        return Err(ReliefError::InvalidStep { step_q: step_q.0 });
    }
    let rem = q.0.rem_euclid(step_q.0);
    let base = q
        .0
        .checked_sub(rem)
        .ok_or(ReliefError::CoordinateOverflow)?;
    if i128::from(rem) * 2 >= i128::from(step_q.0) {
        base.checked_add(step_q.0)
            .map(Q)
            .ok_or(ReliefError::CoordinateOverflow)
    } else {
        Ok(Q(base))
    }
}

/// Convert a world coordinate in `Q` into an integer cell index using Euclidean floor division.
#[inline]
pub fn world_q_to_cell(coord_q: Q, cell_size_q: Q) -> Result<i64, ReliefError> {
    if cell_size_q.0 <= 0 {
        return Err(ReliefError::InvalidStep {
            step_q: cell_size_q.0,
        });
    }
    Ok(coord_q.0.div_euclid(cell_size_q.0))
}

/// Convert a world coordinate in meters into an integer cell index via quantized `Q` Euclidean division.
#[inline]
pub fn world_m_to_cell(coord_m: f64, cell_size_m: f64) -> Result<i64, ReliefError> {
    if !coord_m.is_finite() {
        return Err(ReliefError::NonFiniteCoordinate {
            axis: "world_m".to_string(),
        });
    }
    if !cell_size_m.is_finite() || cell_size_m <= 0.0 {
        return Err(ReliefError::InvalidCellSize {
            cell_size_m: format!("{cell_size_m}"),
        });
    }
    let coord_q = meters_to_q(coord_m)?;
    let cell_q = meters_to_q(cell_size_m)?;
    world_q_to_cell(coord_q, cell_q)
}

/// Decompose a global integer cell index into `(tile_index, local_cell)` using Euclidean division.
///
/// `local_cell` is strictly in `0..tile_cells` even for negative cells (`cell = -1 -> (-1, tile_cells - 1)`).
#[inline]
pub fn cell_to_tile_and_local(cell: i64, tile_cells: u32) -> Result<(i64, u32), ReliefError> {
    if tile_cells == 0 {
        return Err(ReliefError::InvalidTileSize { tile_cells });
    }
    let n = i64::from(tile_cells);
    let tile = cell.div_euclid(n);
    let local = cell.rem_euclid(n) as u32;
    Ok((tile, local))
}

/// Convert a world `Q` coordinate directly into `(tile_index, local_cell)` in one Euclidean step.
#[inline]
pub fn world_q_to_tile_and_local(
    coord_q: Q,
    cell_size_q: Q,
    tile_cells: u32,
) -> Result<(i64, u32), ReliefError> {
    let cell = world_q_to_cell(coord_q, cell_size_q)?;
    cell_to_tile_and_local(cell, tile_cells)
}

/// Reconstruct the global cell index from `(tile_index, local_cell)` with bounds and overflow checks.
#[inline]
pub fn tile_local_to_cell(tile: i64, local: u32, tile_cells: u32) -> Result<i64, ReliefError> {
    if tile_cells == 0 {
        return Err(ReliefError::InvalidTileSize { tile_cells });
    }
    if local >= tile_cells {
        return Err(ReliefError::OutOfTileBounds {
            local_x: local,
            local_z: 0,
            tile_cells,
        });
    }
    tile.checked_mul(i64::from(tile_cells))
        .and_then(|base| base.checked_add(i64::from(local)))
        .ok_or(ReliefError::CoordinateOverflow)
}

/// World-space minimum `Q` origin of a tile along one axis.
#[inline]
pub fn tile_origin_q(tile: i64, tile_cells: u32, cell_size_q: Q) -> Result<Q, ReliefError> {
    if tile_cells == 0 {
        return Err(ReliefError::InvalidTileSize { tile_cells });
    }
    if cell_size_q.0 <= 0 {
        return Err(ReliefError::InvalidStep {
            step_q: cell_size_q.0,
        });
    }
    tile.checked_mul(i64::from(tile_cells))
        .and_then(|c| c.checked_mul(cell_size_q.0))
        .map(Q)
        .ok_or(ReliefError::CoordinateOverflow)
}

/// Convert blueprint city-local coordinates (`+X East, +Y Up, +Z North`) into
/// Godot world coordinates (`+X East, +Y Up, -Z North`). Apply ONLY once during blueprint import.
#[inline]
pub fn city_pos_to_godot_pos(city_pos: [f64; 3]) -> [f64; 3] {
    [city_pos[0], city_pos[1], -city_pos[2]]
}

/// Convert Godot world coordinates (`+X East, +Y Up, -Z North`) back into city-local coordinates.
#[inline]
pub fn godot_pos_to_city_pos(godot_pos: [f64; 3]) -> [f64; 3] {
    [godot_pos[0], godot_pos[1], -godot_pos[2]]
}

// ---------------------------------------------------------------------------
// Half-Open Interval Helpers `[lo_q, hi_q)`
// ---------------------------------------------------------------------------

/// Return `true` iff `[lo_q, hi_q)` is a valid non-empty half-open interval (`lo_q < hi_q`).
#[inline]
pub const fn interval_is_valid(lo_q: Q, hi_q: Q) -> bool {
    lo_q.0 < hi_q.0
}

/// Return `true` iff `y_q` lies inside half-open `[lo_q, hi_q)` (`lo_q <= y_q < hi_q`).
#[inline]
pub const fn interval_contains(lo_q: Q, hi_q: Q, y_q: Q) -> bool {
    lo_q.0 < hi_q.0 && y_q.0 >= lo_q.0 && y_q.0 < hi_q.0
}

/// Return `true` iff two valid half-open intervals have non-empty intersection.
#[inline]
pub const fn intervals_overlap(a: (Q, Q), b: (Q, Q)) -> bool {
    a.0 .0 < a.1 .0 && b.0 .0 < b.1 .0 && a.0 .0 < b.1 .0 && b.0 .0 < a.1 .0
}

/// Return `true` iff two valid half-open intervals touch (`a.hi == b.lo` or `b.hi == a.lo`) or overlap.
#[inline]
pub const fn intervals_touch_or_overlap(a: (Q, Q), b: (Q, Q)) -> bool {
    a.0 .0 < a.1 .0 && b.0 .0 < b.1 .0 && a.0 .0 <= b.1 .0 && b.0 .0 <= a.1 .0
}

/// Intersection of two half-open intervals, or `None` if disjoint/invalid.
#[inline]
pub fn interval_intersection(a: (Q, Q), b: (Q, Q)) -> Option<(Q, Q)> {
    if !intervals_overlap(a, b) {
        return None;
    }
    let lo = a.0.max(b.0);
    let hi = a.1.min(b.1);
    if lo < hi { Some((lo, hi)) } else { None }
}

/// Difference `a \ cut` for half-open intervals, yielding 0, 1, or 2 non-empty sorted sub-intervals.
pub fn interval_difference(a: (Q, Q), cut: (Q, Q)) -> Vec<(Q, Q)> {
    if !interval_is_valid(a.0, a.1) {
        return Vec::new();
    }
    if !intervals_overlap(a, cut) {
        return vec![a];
    }
    let mut out = Vec::with_capacity(2);
    if a.0 < cut.0 {
        out.push((a.0, cut.0));
    }
    if cut.1 < a.1 {
        out.push((cut.1, a.1));
    }
    out
}

// ---------------------------------------------------------------------------
// Material, Lithology, Boundary Mode & Span Flags
// ---------------------------------------------------------------------------

/// Semantic relief material identifier.
///
/// IDs `0..=32` match `docs/architecture_research/semantic_material_table.json` directly;
/// IDs `100..` encode specialized v0.5.0 terrain geology and masonry strata that map
/// deterministically back to canonical semantic materials via [`Self::base_semantic_id`].
#[repr(transparent)]
#[derive(
    Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Default, Serialize, Deserialize,
)]
#[serde(transparent)]
pub struct ReliefMaterialId(pub u16);

impl ReliefMaterialId {
    // Canonical semantic_material_table.json base IDs (0..=32)
    pub const AIR: Self = Self(0);
    pub const UNKNOWN_SOLID: Self = Self(1);
    pub const STONE: Self = Self(2);
    pub const ASHLAR: Self = Self(3);
    pub const PLASTER: Self = Self(4);
    pub const TIMBER: Self = Self(5);
    pub const TILE: Self = Self(6);
    pub const FOLIAGE: Self = Self(22);
    pub const SOIL: Self = Self(23);
    pub const SAND: Self = Self(24);
    pub const ICE: Self = Self(25);
    pub const SNOW: Self = Self(26);

    // v0.5.0 specialized geology, surface, and city masonry IDs (100..)
    pub const LIMESTONE: Self = Self(100);
    pub const BASALT: Self = Self(101);
    pub const GRANITE: Self = Self(102);
    pub const SHALE: Self = Self(103);
    pub const SANDSTONE: Self = Self(104);
    pub const SCREE: Self = Self(105);
    pub const MOSSY_ROCK: Self = Self(106);
    pub const WET_ROCK: Self = Self(107);
    pub const FOREST_DUFF: Self = Self(108);
    pub const GRASS_MEADOW: Self = Self(109);
    pub const ALLUVIAL_SILT: Self = Self(110);
    pub const COBBLE: Self = Self(111);
    pub const RETAINING_MASONRY: Self = Self(112);
    pub const BRIDGE_MASONRY: Self = Self(113);
    pub const PLINTH_MASONRY: Self = Self(114);
    pub const WATER_CHANNEL_STONE: Self = Self(115);

    #[inline]
    pub const fn raw(self) -> u16 {
        self.0
    }

    #[inline]
    pub const fn is_air(self) -> bool {
        self.0 == 0
    }

    /// Map any relief sub-material to its canonical `semantic_material_table.json` base ID.
    #[inline]
    pub const fn base_semantic_id(self) -> u16 {
        match self.0 {
            0..=32 => self.0,
            100..=107 => Self::STONE.0,
            108..=110 => Self::SOIL.0,
            111..=115 => Self::ASHLAR.0,
            _ => Self::UNKNOWN_SOLID.0,
        }
    }

    /// Resolve a canonical material key string (or decimal ID string) into a `ReliefMaterialId`.
    pub fn from_key(key: &str) -> Self {
        let trimmed = key.trim();
        if let Ok(num) = trimmed.parse::<u16>() {
            return Self(num);
        }
        match trimmed.to_ascii_lowercase().as_str() {
            "air" => Self::AIR,
            "stone" | "rock" | "cliff_rock" => Self::STONE,
            "ashlar" | "ashlar_plaza" => Self::ASHLAR,
            "plaster" => Self::PLASTER,
            "timber" | "wood" => Self::TIMBER,
            "tile" => Self::TILE,
            "foliage" => Self::FOLIAGE,
            "soil" | "dirt" => Self::SOIL,
            "sand" | "shore_sand" => Self::SAND,
            "ice" => Self::ICE,
            "snow" | "alpine_snow" => Self::SNOW,
            "limestone" | "coastal_limestone" => Self::LIMESTONE,
            "basalt" | "columnar_basalt" => Self::BASALT,
            "granite" | "alpine_granite" => Self::GRANITE,
            "shale" => Self::SHALE,
            "sandstone" => Self::SANDSTONE,
            "scree" | "talus" => Self::SCREE,
            "mossy_rock" | "moss" => Self::MOSSY_ROCK,
            "wet_rock" => Self::WET_ROCK,
            "forest_duff" | "duff" | "humus" => Self::FOREST_DUFF,
            "grass" | "grass_meadow" | "meadow" => Self::GRASS_MEADOW,
            "alluvial_silt" | "silt" | "wet_silt" => Self::ALLUVIAL_SILT,
            "cobble" | "stone_cobble" | "street_cobble" => Self::COBBLE,
            "retaining_masonry" | "retaining_wall" => Self::RETAINING_MASONRY,
            "bridge_masonry" | "bridge_stone" => Self::BRIDGE_MASONRY,
            "plinth_masonry" | "plinth_stone" => Self::PLINTH_MASONRY,
            "water_channel_stone" | "flume_stone" => Self::WATER_CHANNEL_STONE,
            _ => Self::UNKNOWN_SOLID,
        }
    }
}

/// Regional rock formation / lithology governing bedding thickness, erodibility, and cliff texture.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Default, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum LithologyId {
    #[default]
    Limestone,
    Basalt,
    Granite,
    Shale,
    Sandstone,
    Alluvium,
    Scree,
    CoastalCliff,
}

impl LithologyId {
    #[inline]
    pub const fn as_u8(self) -> u8 {
        match self {
            Self::Limestone => 0,
            Self::Basalt => 1,
            Self::Granite => 2,
            Self::Shale => 3,
            Self::Sandstone => 4,
            Self::Alluvium => 5,
            Self::Scree => 6,
            Self::CoastalCliff => 7,
        }
    }

    #[inline]
    pub const fn from_u8(code: u8) -> Option<Self> {
        match code {
            0 => Some(Self::Limestone),
            1 => Some(Self::Basalt),
            2 => Some(Self::Granite),
            3 => Some(Self::Shale),
            4 => Some(Self::Sandstone),
            5 => Some(Self::Alluvium),
            6 => Some(Self::Scree),
            7 => Some(Self::CoastalCliff),
            _ => None,
        }
    }

    /// Typical rock bed thickness in meters (`1.5..=5.0 m` per spec Section 3.2).
    #[inline]
    pub const fn default_strata_thickness_m(self) -> f32 {
        match self {
            Self::Limestone => 2.5,
            Self::Basalt => 4.0,
            Self::Granite => 5.0,
            Self::Shale => 1.5,
            Self::Sandstone => 2.0,
            Self::Alluvium => 1.5,
            Self::Scree => 1.5,
            Self::CoastalCliff => 3.0,
        }
    }

    /// Stream incision erodibility coefficient `K` for watershed solver (Section 3.3).
    #[inline]
    pub const fn erodibility_k(self) -> f32 {
        match self {
            Self::Granite => 0.35,
            Self::Basalt => 0.45,
            Self::CoastalCliff => 0.55,
            Self::Limestone => 0.70,
            Self::Sandstone => 0.90,
            Self::Shale => 1.35,
            Self::Scree => 1.60,
            Self::Alluvium => 1.85,
        }
    }

    /// Primary exposed rock/soil material associated with this lithology.
    #[inline]
    pub const fn default_material(self) -> ReliefMaterialId {
        match self {
            Self::Limestone => ReliefMaterialId::LIMESTONE,
            Self::Basalt => ReliefMaterialId::BASALT,
            Self::Granite => ReliefMaterialId::GRANITE,
            Self::Shale => ReliefMaterialId::SHALE,
            Self::Sandstone => ReliefMaterialId::SANDSTONE,
            Self::Alluvium => ReliefMaterialId::ALLUVIAL_SILT,
            Self::Scree => ReliefMaterialId::SCREE,
            Self::CoastalCliff => ReliefMaterialId::LIMESTONE,
        }
    }
}

/// Edge transition classification replacing uniform 40-220 m smooth slopes (Section 3.1.C).
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Default, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum BoundaryMode {
    /// 3-12 m wide 55-85 deg rock cliff, fault scarp, or overhang.
    NaturalCliff,
    /// 0.5-3 m wide masonry retaining wall with buttresses and weep drains.
    RetainingWall,
    /// Slope-solved walkable bank, grassy hillside, or switchback stairs.
    #[default]
    WalkableBank,
}

/// Bitflag constants and wrapper for `SolidSpan.flags` and `SurfaceHit.flags`.
#[repr(transparent)]
#[derive(
    Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Default, Serialize, Deserialize,
)]
#[serde(transparent)]
pub struct SpanFlags(pub u32);

impl SpanFlags {
    pub const NONE: u32 = 0;
    pub const WALKABLE: u32 = 1 << 0;
    pub const PROTECTED: u32 = 1 << 1;
    pub const BRIDGE_DECK: u32 = 1 << 2;
    pub const OVERHANG_ROOF: u32 = 1 << 3;
    pub const ARCH_PILLAR: u32 = 1 << 4;
    pub const BASEMENT_FLOOR: u32 = 1 << 5;
    pub const WATER_CHANNEL: u32 = 1 << 6;
    pub const MASONRY_PLINTH: u32 = 1 << 7;
    pub const RETAINING_WALL: u32 = 1 << 8;
    pub const STREET_DECK: u32 = 1 << 9;
    pub const STAIR_STEP: u32 = 1 << 10;
    pub const NATURAL_TERRAIN: u32 = 1 << 11;
    pub const LOAD_BEARING: u32 = 1 << 12;
    pub const EDIT_LOCKED: u32 = 1 << 13;
    pub const CAVE_FLOOR: u32 = 1 << 14;
    pub const PARCEL_PAD: u32 = 1 << 15;

    #[inline]
    pub const fn new(bits: u32) -> Self {
        Self(bits)
    }

    #[inline]
    pub const fn bits(self) -> u32 {
        self.0
    }

    #[inline]
    pub const fn contains(self, mask: u32) -> bool {
        (self.0 & mask) == mask
    }

    #[inline]
    pub const fn intersects(self, mask: u32) -> bool {
        (self.0 & mask) != 0
    }

    #[inline]
    pub const fn has(flags: u32, mask: u32) -> bool {
        (flags & mask) == mask
    }

    #[inline]
    pub const fn is_walkable(flags: u32) -> bool {
        (flags & Self::WALKABLE) != 0
    }

    #[inline]
    pub const fn is_protected(flags: u32) -> bool {
        (flags & Self::PROTECTED) != 0
    }
}

// ---------------------------------------------------------------------------
// SolidSpan, ColumnSpans, ColumnTile, SurfaceHit, TerrainRevision
// ---------------------------------------------------------------------------

/// Single half-open vertical solid span `[lo_q, hi_q)` inside one XZ column.
///
/// Invariant: `lo_q < hi_q`.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
pub struct SolidSpan {
    pub lo_q: Q,
    pub hi_q: Q,
    pub material: ReliefMaterialId,
    pub owner_id: u32,
    pub flags: u32,
}

impl SolidSpan {
    /// Construct a validated half-open solid span `[lo_q, hi_q)`.
    #[inline]
    pub fn new(
        lo_q: Q,
        hi_q: Q,
        material: ReliefMaterialId,
        owner_id: u32,
        flags: u32,
    ) -> Result<Self, ReliefError> {
        if !interval_is_valid(lo_q, hi_q) {
            return Err(ReliefError::InvalidSpanInterval {
                lo_q: lo_q.0,
                hi_q: hi_q.0,
            });
        }
        Ok(Self {
            lo_q,
            hi_q,
            material,
            owner_id,
            flags,
        })
    }

    /// Construct a validated solid span from meter bounds `[lo_m, hi_m)`.
    pub fn from_meters(
        lo_m: f64,
        hi_m: f64,
        material: ReliefMaterialId,
        owner_id: u32,
        flags: u32,
    ) -> Result<Self, ReliefError> {
        let lo_q = meters_to_q(lo_m)?;
        let hi_q = meters_to_q(hi_m)?;
        Self::new(lo_q, hi_q, material, owner_id, flags)
    }

    #[inline]
    pub const fn is_valid(&self) -> bool {
        interval_is_valid(self.lo_q, self.hi_q)
    }

    #[inline]
    pub fn thickness_q(&self) -> Q {
        Q(self.hi_q.0.saturating_sub(self.lo_q.0))
    }

    #[inline]
    pub const fn contains_y(&self, y_q: Q) -> bool {
        interval_contains(self.lo_q, self.hi_q, y_q)
    }

    #[inline]
    pub const fn overlaps(&self, other: &SolidSpan) -> bool {
        intervals_overlap((self.lo_q, self.hi_q), (other.lo_q, other.hi_q))
    }

    #[inline]
    pub const fn touches_or_overlaps(&self, other: &SolidSpan) -> bool {
        intervals_touch_or_overlap((self.lo_q, self.hi_q), (other.lo_q, other.hi_q))
    }

    #[inline]
    pub const fn same_attributes(&self, other: &SolidSpan) -> bool {
        self.material.0 == other.material.0
            && self.owner_id == other.owner_id
            && self.flags == other.flags
    }

    #[inline]
    pub const fn is_walkable(&self) -> bool {
        SpanFlags::is_walkable(self.flags)
    }

    #[inline]
    pub const fn is_protected(&self) -> bool {
        SpanFlags::is_protected(self.flags)
    }

    /// Deterministic 64-bit span identifier distinguishing under-bridge, bridge deck,
    /// arch floor, arch roof, and basement layers at the same XZ coordinate.
    pub fn stable_span_id(&self, cell_x: i64, cell_z: i64, span_index: u16) -> u64 {
        let mut h: u64 = 0xcbf2_9ce4_8422_2325;
        let mix = |acc: &mut u64, bytes: &[u8]| {
            for &b in bytes {
                *acc ^= u64::from(b);
                *acc = acc.wrapping_mul(0x0000_0100_0000_01b3);
            }
        };
        mix(&mut h, &cell_x.to_le_bytes());
        mix(&mut h, &cell_z.to_le_bytes());
        mix(&mut h, &span_index.to_le_bytes());
        mix(&mut h, &self.owner_id.to_le_bytes());
        mix(&mut h, &self.lo_q.0.to_le_bytes());
        mix(&mut h, &self.hi_q.0.to_le_bytes());
        h
    }
}

/// Authoritative surface hit returned by [`SurfaceQuery`].
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
pub struct SurfaceHit {
    pub y_q: Q,
    pub span_index: u16,
    pub material: ReliefMaterialId,
    pub owner_id: u32,
    pub flags: u32,
    pub clearance_above_q: Q,
    pub normal_approx: [f32; 3],
}

impl SurfaceHit {
    #[inline]
    pub fn y_m(&self) -> f64 {
        self.y_q.to_meters()
    }

    /// Overhead ceiling `Q` directly above this surface, or `None` if open to the sky.
    #[inline]
    pub fn ceiling_q(&self) -> Option<Q> {
        if self.clearance_above_q == Q::MAX {
            None
        } else {
            self.y_q.checked_add(self.clearance_above_q)
        }
    }

    #[inline]
    pub const fn is_walkable(&self) -> bool {
        SpanFlags::is_walkable(self.flags)
    }

    #[inline]
    pub const fn is_protected(&self) -> bool {
        SpanFlags::is_protected(self.flags)
    }

    #[inline]
    pub const fn is_bridge_deck(&self) -> bool {
        SpanFlags::has(self.flags, SpanFlags::BRIDGE_DECK)
    }

    #[inline]
    pub const fn is_basement(&self) -> bool {
        SpanFlags::has(self.flags, SpanFlags::BASEMENT_FLOOR)
    }
}

/// Sorted, non-overlapping sequence of half-open [`SolidSpan`]s for a single XZ cell.
#[derive(Debug, Clone, PartialEq, Eq, Default, Serialize, Deserialize)]
pub struct ColumnSpans {
    spans: Vec<SolidSpan>,
}

impl ColumnSpans {
    /// Create an empty air column.
    #[inline]
    pub fn new() -> Self {
        Self { spans: Vec::new() }
    }

    /// Create a single-span column after validating `span.lo_q < span.hi_q`.
    pub fn single(span: SolidSpan) -> Result<Self, ReliefError> {
        if !span.is_valid() {
            return Err(ReliefError::InvalidSpanInterval {
                lo_q: span.lo_q.0,
                hi_q: span.hi_q.0,
            });
        }
        Ok(Self { spans: vec![span] })
    }

    /// Construct from an already-sorted, non-overlapping span list, enforcing strict invariants.
    ///
    /// Rejects empty/inverted spans (`lo_q >= hi_q`), out-of-order spans, and overlapping spans.
    /// Touching half-open spans (`prev.hi_q == next.lo_q`) are valid and preserved.
    pub fn from_sorted_validated(spans: Vec<SolidSpan>) -> Result<Self, ReliefError> {
        validate_span_slice(&spans)?;
        Ok(Self { spans })
    }

    /// Construct from a validated sorted list and coalesce touching spans with identical attributes.
    pub fn from_sorted_normalized(spans: Vec<SolidSpan>) -> Result<Self, ReliefError> {
        validate_span_slice(&spans)?;
        let mut col = Self { spans };
        col.normalize();
        Ok(col)
    }

    /// Validate invariants (useful after deserialization).
    #[inline]
    pub fn validate(&self) -> Result<(), ReliefError> {
        validate_span_slice(&self.spans)
    }

    #[inline]
    pub fn as_slice(&self) -> &[SolidSpan] {
        &self.spans
    }

    #[inline]
    pub fn spans(&self) -> &[SolidSpan] {
        &self.spans
    }

    #[inline]
    pub fn into_spans(self) -> Vec<SolidSpan> {
        self.spans
    }

    #[inline]
    pub fn len(&self) -> usize {
        self.spans.len()
    }

    #[inline]
    pub fn is_empty(&self) -> bool {
        self.spans.is_empty()
    }

    #[inline]
    pub fn get(&self, index: usize) -> Option<&SolidSpan> {
        self.spans.get(index)
    }

    /// Merge adjacent touching spans (`prev.hi_q == next.lo_q`) that have identical
    /// `(material, owner_id, flags)`. Distinct materials/owners/flags stay separate.
    pub fn normalize(&mut self) {
        if self.spans.len() <= 1 {
            return;
        }
        let mut merged: Vec<SolidSpan> = Vec::with_capacity(self.spans.len());
        for span in self.spans.drain(..) {
            if let Some(last) = merged.last_mut() {
                if last.hi_q == span.lo_q && last.same_attributes(&span) {
                    last.hi_q = span.hi_q;
                    continue;
                }
            }
            merged.push(span);
        }
        self.spans = merged;
    }

    /// Remove half-open interval `[lo_q, hi_q)` from all spans, splitting straddling spans.
    pub fn carve(&mut self, lo_q: Q, hi_q: Q) -> Result<(), ReliefError> {
        if !interval_is_valid(lo_q, hi_q) {
            return Err(ReliefError::InvalidSpanInterval {
                lo_q: lo_q.0,
                hi_q: hi_q.0,
            });
        }
        let mut next = Vec::with_capacity(self.spans.len() + 1);
        for span in self.spans.drain(..) {
            if span.hi_q <= lo_q || span.lo_q >= hi_q {
                next.push(span);
            } else {
                if span.lo_q < lo_q {
                    next.push(SolidSpan {
                        hi_q: lo_q,
                        ..span
                    });
                }
                if span.hi_q > hi_q {
                    next.push(SolidSpan {
                        lo_q: hi_q,
                        ..span
                    });
                }
            }
        }
        self.spans = next;
        self.normalize();
        Ok(())
    }

    /// Carve `[lo_q, hi_q)` ONLY from unprotected spans; any span with `SpanFlags::PROTECTED`
    /// remains completely intact.
    pub fn carve_unprotected(&mut self, lo_q: Q, hi_q: Q) -> Result<(), ReliefError> {
        if !interval_is_valid(lo_q, hi_q) {
            return Err(ReliefError::InvalidSpanInterval {
                lo_q: lo_q.0,
                hi_q: hi_q.0,
            });
        }
        let mut next = Vec::with_capacity(self.spans.len() + 1);
        for span in self.spans.drain(..) {
            if span.is_protected() || span.hi_q <= lo_q || span.lo_q >= hi_q {
                next.push(span);
            } else {
                if span.lo_q < lo_q {
                    next.push(SolidSpan {
                        hi_q: lo_q,
                        ..span
                    });
                }
                if span.hi_q > hi_q {
                    next.push(SolidSpan {
                        lo_q: hi_q,
                        ..span
                    });
                }
            }
        }
        self.spans = next;
        self.normalize();
        Ok(())
    }

    /// Insert `span`, carving any overlapping existing sub-intervals first, keeping sorted
    /// non-overlapping canonical order.
    pub fn insert_overwrite(&mut self, span: SolidSpan) -> Result<(), ReliefError> {
        if !span.is_valid() {
            return Err(ReliefError::InvalidSpanInterval {
                lo_q: span.lo_q.0,
                hi_q: span.hi_q.0,
            });
        }
        self.carve(span.lo_q, span.hi_q)?;
        let pos = self.spans.partition_point(|s| s.lo_q < span.lo_q);
        self.spans.insert(pos, span);
        self.normalize();
        Ok(())
    }

    /// Insert `span` into only the unprotected sub-intervals of `[span.lo_q, span.hi_q)`.
    /// Protected spans already occupying part of that vertical range are never overwritten.
    pub fn insert_respecting_protected(&mut self, span: SolidSpan) -> Result<(), ReliefError> {
        if !span.is_valid() {
            return Err(ReliefError::InvalidSpanInterval {
                lo_q: span.lo_q.0,
                hi_q: span.hi_q.0,
            });
        }
        let mut remaining = vec![(span.lo_q, span.hi_q)];
        for existing in &self.spans {
            if !existing.is_protected() {
                continue;
            }
            let cut = (existing.lo_q, existing.hi_q);
            let mut next_rem = Vec::with_capacity(remaining.len() + 1);
            for seg in remaining {
                next_rem.extend(interval_difference(seg, cut));
            }
            remaining = next_rem;
            if remaining.is_empty() {
                return Ok(());
            }
        }
        for (a, b) in remaining {
            self.carve_unprotected(a, b)?;
            let piece = SolidSpan {
                lo_q: a,
                hi_q: b,
                ..span
            };
            let pos = self.spans.partition_point(|s| s.lo_q < piece.lo_q);
            self.spans.insert(pos, piece);
        }
        self.normalize();
        Ok(())
    }

    /// Set union of `self` and `other` (`other` takes attribute precedence on overlapping ranges).
    /// When attributes match or ranges are disjoint, `a.union(b) == b.union(a)`.
    pub fn union(&self, other: &ColumnSpans) -> ColumnSpans {
        let mut out = self.clone();
        for &span in &other.spans {
            if span.is_valid() {
                let _ = out.insert_overwrite(span);
            }
        }
        out.normalize();
        out
    }

    /// Set difference `self \ subtract`: returns all solid sub-intervals present in `self`
    /// that are not covered by `subtract`.
    pub fn diff(&self, subtract: &ColumnSpans) -> ColumnSpans {
        let mut out = self.clone();
        for &span in &subtract.spans {
            if span.is_valid() {
                let _ = out.carve(span.lo_q, span.hi_q);
            }
        }
        out
    }

    /// Exact exposed vertical side-face spans facing `neighbor` (`self \ neighbor`).
    /// Used directly by the multi-layer mesher (`WP-050-J`) to emit cliff, wall, and arch faces.
    pub fn exposed_face_intervals(&self, neighbor: &ColumnSpans) -> Vec<SolidSpan> {
        self.diff(neighbor).into_spans()
    }

    /// Open air height directly above `spans[span_index].hi_q`, or `Q::MAX` if open to the sky.
    /// Returns `Q::ZERO` if the next span touches `hi_q` directly (buried seam).
    pub fn clearance_above(&self, span_index: usize) -> Q {
        let Some(span) = self.spans.get(span_index) else {
            return Q::ZERO;
        };
        match self.spans.get(span_index + 1) {
            Some(upper) => Q(upper.lo_q.0.saturating_sub(span.hi_q.0).max(0)),
            None => Q::MAX,
        }
    }

    /// Ceiling `Q` directly above `spans[span_index]`, or `None` if open to the sky.
    pub fn ceiling_above(&self, span_index: usize) -> Option<Q> {
        self.spans.get(span_index + 1).map(|upper| upper.lo_q)
    }

    /// Returns `true` if `y_q` lies inside any solid span `[lo_q, hi_q)`.
    pub fn contains_solid(&self, y_q: Q) -> bool {
        self.spans.iter().any(|s| s.contains_y(y_q))
    }

    /// Returns `true` if `y_q` lies inside a `PROTECTED` span or stands directly on its top surface.
    pub fn is_protected_at(&self, y_q: Q) -> bool {
        self.spans
            .iter()
            .any(|s| s.is_protected() && y_q >= s.lo_q && y_q <= s.hi_q)
    }

    /// Authoritative multi-layer downward support query at feet height `y_q`.
    ///
    /// Critical spatial invariant:
    /// - NEVER snaps upward to a bridge deck, arch roof, or ceiling whose top is above `y_q`.
    /// - NEVER tunnels downward through an intervening solid slab.
    /// - Returns `None` if `y_q` is embedded inside a solid span `[lo_q, hi_q)`.
    /// - Returns `None` if the first solid surface directly beneath `y_q` is farther than
    ///   `max_drop_q`, lacks `SpanFlags::WALKABLE`, or has `clearance_above < required_clearance_q`.
    pub fn support_below(
        &self,
        y_q: Q,
        max_drop_q: Q,
        required_clearance_q: Q,
        normal_approx: [f32; 3],
    ) -> Option<SurfaceHit> {
        if max_drop_q.0 < 0 || required_clearance_q.0 < 0 {
            return None;
        }
        // Traverse from top span downward.
        for (idx, span) in self.spans.iter().enumerate().rev() {
            if span.lo_q > y_q {
                // Entire span is strictly above query height (e.g., bridge deck or arch roof).
                continue;
            }
            if span.hi_q > y_q {
                // `span.lo_q <= y_q < span.hi_q`: query point is inside solid rock/masonry.
                return None;
            }
            // First solid span with `span.hi_q <= y_q`: blocks falling to any lower layer.
            let drop_q = y_q.checked_sub(span.hi_q)?;
            if drop_q > max_drop_q {
                return None;
            }
            if !span.is_walkable() {
                return None;
            }
            let clearance_q = self.clearance_above(idx);
            if clearance_q < required_clearance_q {
                return None;
            }
            let span_index = u16::try_from(idx).ok()?;
            return Some(SurfaceHit {
                y_q: span.hi_q,
                span_index,
                material: span.material,
                owner_id: span.owner_id,
                flags: span.flags,
                clearance_above_q: clearance_q,
                normal_approx,
            });
        }
        None
    }

    /// Return the highest walkable exposed surface in this column with at least
    /// `required_clearance_q` of open air above it.
    pub fn highest_walkable_with_clearance(
        &self,
        required_clearance_q: Q,
        normal_approx: [f32; 3],
    ) -> Option<SurfaceHit> {
        if required_clearance_q.0 < 0 {
            return None;
        }
        for (idx, span) in self.spans.iter().enumerate().rev() {
            if !span.is_walkable() {
                continue;
            }
            let clearance_q = self.clearance_above(idx);
            if clearance_q < required_clearance_q {
                continue;
            }
            let span_index = u16::try_from(idx).ok()?;
            return Some(SurfaceHit {
                y_q: span.hi_q,
                span_index,
                material: span.material,
                owner_id: span.owner_id,
                flags: span.flags,
                clearance_above_q: clearance_q,
                normal_approx,
            });
        }
        None
    }

    /// Return the highest walkable surface with standard pedestrian clearance (`>= 2.0 m`).
    pub fn highest_walkable(&self, normal_approx: [f32; 3]) -> Option<SurfaceHit> {
        self.highest_walkable_with_clearance(MIN_PEDESTRIAN_CLEARANCE_Q, normal_approx)
    }
}

fn validate_span_slice(spans: &[SolidSpan]) -> Result<(), ReliefError> {
    let mut prev: Option<&SolidSpan> = None;
    for span in spans {
        if !span.is_valid() {
            return Err(ReliefError::InvalidSpanInterval {
                lo_q: span.lo_q.0,
                hi_q: span.hi_q.0,
            });
        }
        if let Some(p) = prev {
            if span.lo_q < p.lo_q {
                return Err(ReliefError::UnsortedSpans {
                    prev_lo_q: p.lo_q.0,
                    next_lo_q: span.lo_q.0,
                });
            }
            if span.lo_q < p.hi_q {
                return Err(ReliefError::OverlappingSpans {
                    prev_hi_q: p.hi_q.0,
                    next_lo_q: span.lo_q.0,
                });
            }
        }
        prev = Some(span);
    }
    Ok(())
}

/// Version and digest envelope binding terrain tiles, city layouts, meshes, and save files.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Default, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct TerrainRevision {
    pub generator_version: u32,
    pub site_plan_version: u32,
    #[serde(with = "hex_digest32")]
    pub terrain_plan_digest: [u8; 32],
    pub terrain_edit_revision: u64,
    pub city_layout_revision: u64,
}

impl TerrainRevision {
    /// Create a canonical v0.5.0 revision from a site-plan digest.
    #[inline]
    pub const fn v05(
        terrain_plan_digest: [u8; 32],
        terrain_edit_revision: u64,
        city_layout_revision: u64,
    ) -> Self {
        Self {
            generator_version: V05_GENERATOR_VERSION,
            site_plan_version: V05_SITE_PLAN_VERSION,
            terrain_plan_digest,
            terrain_edit_revision,
            city_layout_revision,
        }
    }

    #[inline]
    pub const fn is_v05(&self) -> bool {
        self.generator_version >= V05_GENERATOR_VERSION
    }

    #[inline]
    pub fn plan_digest_hex(&self) -> String {
        digest_to_hex(&self.terrain_plan_digest)
    }

    /// Compute a canonical SHA-256 hash of all revision fields.
    pub fn canonical_digest(&self) -> [u8; 32] {
        let mut buf = Vec::with_capacity(56);
        buf.extend_from_slice(&self.generator_version.to_le_bytes());
        buf.extend_from_slice(&self.site_plan_version.to_le_bytes());
        buf.extend_from_slice(&self.terrain_plan_digest);
        buf.extend_from_slice(&self.terrain_edit_revision.to_le_bytes());
        buf.extend_from_slice(&self.city_layout_revision.to_le_bytes());
        sha256_bytes(&buf)
    }
}

/// Sparse deterministic chunk of multi-span columns for one `(tile_x, tile_z)` coordinate.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct ColumnTile {
    pub tile_x: i64,
    pub tile_z: i64,
    pub tile_cells: u32,
    pub cell_size_m: f32,
    pub lod: u8,
    pub revision: TerrainRevision,
    pub columns: BTreeMap<(u32, u32), ColumnSpans>,
}

impl ColumnTile {
    /// Construct an empty sparse tile with validated dimensions and cell size.
    pub fn new(
        tile_x: i64,
        tile_z: i64,
        tile_cells: u32,
        cell_size_m: f32,
        lod: u8,
        revision: TerrainRevision,
    ) -> Result<Self, ReliefError> {
        if tile_cells == 0 {
            return Err(ReliefError::InvalidTileSize { tile_cells });
        }
        if !cell_size_m.is_finite() || cell_size_m <= 0.0 {
            return Err(ReliefError::InvalidCellSize {
                cell_size_m: format!("{cell_size_m}"),
            });
        }
        let cell_q = meters_to_q(f64::from(cell_size_m))?;
        if cell_q.0 <= 0 {
            return Err(ReliefError::InvalidCellSize {
                cell_size_m: format!("{cell_size_m}"),
            });
        }
        Ok(Self {
            tile_x,
            tile_z,
            tile_cells,
            cell_size_m,
            lod,
            revision,
            columns: BTreeMap::new(),
        })
    }

    #[inline]
    pub fn cell_size_q(&self) -> Result<Q, ReliefError> {
        let q = meters_to_q(f64::from(self.cell_size_m))?;
        if q.0 <= 0 {
            return Err(ReliefError::InvalidCellSize {
                cell_size_m: format!("{}", self.cell_size_m),
            });
        }
        Ok(q)
    }

    /// World-space minimum `(x_q, z_q)` corner of this tile.
    pub fn origin_q(&self) -> Result<(Q, Q), ReliefError> {
        let cell_q = self.cell_size_q()?;
        Ok((
            tile_origin_q(self.tile_x, self.tile_cells, cell_q)?,
            tile_origin_q(self.tile_z, self.tile_cells, cell_q)?,
        ))
    }

    /// Set a validated [`ColumnSpans`] at local cell `(local_x, local_z)`.
    pub fn set_column(
        &mut self,
        local_x: u32,
        local_z: u32,
        column: ColumnSpans,
    ) -> Result<(), ReliefError> {
        if local_x >= self.tile_cells || local_z >= self.tile_cells {
            return Err(ReliefError::OutOfTileBounds {
                local_x,
                local_z,
                tile_cells: self.tile_cells,
            });
        }
        column.validate()?;
        if column.is_empty() {
            self.columns.remove(&(local_x, local_z));
        } else {
            self.columns.insert((local_x, local_z), column);
        }
        Ok(())
    }

    #[inline]
    pub fn get_column(&self, local_x: u32, local_z: u32) -> Option<&ColumnSpans> {
        self.columns.get(&(local_x, local_z))
    }

    #[inline]
    pub fn get_column_mut(&mut self, local_x: u32, local_z: u32) -> Option<&mut ColumnSpans> {
        self.columns.get_mut(&(local_x, local_z))
    }

    /// Map a world `(x_m, z_m)` coordinate into `(local_x, local_z)` iff it belongs to this tile.
    pub fn world_to_local(&self, x_m: f64, z_m: f64) -> Option<(u32, u32)> {
        let cell_q = self.cell_size_q().ok()?;
        let x_q = meters_to_q(x_m).ok()?;
        let z_q = meters_to_q(z_m).ok()?;
        let (tx, lx) = world_q_to_tile_and_local(x_q, cell_q, self.tile_cells).ok()?;
        let (tz, lz) = world_q_to_tile_and_local(z_q, cell_q, self.tile_cells).ok()?;
        if tx == self.tile_x && tz == self.tile_z {
            Some((lx, lz))
        } else {
            None
        }
    }

    /// Convert `(local_x, local_z)` into global `(cell_x, cell_z)`.
    pub fn local_to_world_cell(&self, local_x: u32, local_z: u32) -> Result<(i64, i64), ReliefError> {
        if local_x >= self.tile_cells || local_z >= self.tile_cells {
            return Err(ReliefError::OutOfTileBounds {
                local_x,
                local_z,
                tile_cells: self.tile_cells,
            });
        }
        let cx = tile_local_to_cell(self.tile_x, local_x, self.tile_cells)?;
        let cz = tile_local_to_cell(self.tile_z, local_z, self.tile_cells)?;
        Ok((cx, cz))
    }

    /// Validate tile dimensions and every stored column.
    pub fn validate(&self) -> Result<(), ReliefError> {
        if self.tile_cells == 0 {
            return Err(ReliefError::InvalidTileSize {
                tile_cells: self.tile_cells,
            });
        }
        let _ = self.cell_size_q()?;
        for (&(lx, lz), col) in &self.columns {
            if lx >= self.tile_cells || lz >= self.tile_cells {
                return Err(ReliefError::OutOfTileBounds {
                    local_x: lx,
                    local_z: lz,
                    tile_cells: self.tile_cells,
                });
            }
            col.validate()?;
        }
        Ok(())
    }

    /// Compute a canonical SHA-256 digest of tile metadata and all sparse columns/spans.
    pub fn canonical_digest(&self) -> [u8; 32] {
        let mut buf = Vec::with_capacity(128 + self.columns.len() * 32);
        buf.extend_from_slice(b"SEED_COLTILE_V5");
        buf.extend_from_slice(&self.tile_x.to_le_bytes());
        buf.extend_from_slice(&self.tile_z.to_le_bytes());
        buf.extend_from_slice(&self.tile_cells.to_le_bytes());
        buf.extend_from_slice(&canonical_f32_bits(self.cell_size_m).to_le_bytes());
        buf.push(self.lod);
        buf.extend_from_slice(&self.revision.canonical_digest());
        buf.extend_from_slice(&(self.columns.len() as u64).to_le_bytes());
        for (&(lx, lz), col) in &self.columns {
            buf.extend_from_slice(&lx.to_le_bytes());
            buf.extend_from_slice(&lz.to_le_bytes());
            buf.extend_from_slice(&(col.len() as u32).to_le_bytes());
            for s in col.spans() {
                buf.extend_from_slice(&s.lo_q.0.to_le_bytes());
                buf.extend_from_slice(&s.hi_q.0.to_le_bytes());
                buf.extend_from_slice(&s.material.0.to_le_bytes());
                buf.extend_from_slice(&s.owner_id.to_le_bytes());
                buf.extend_from_slice(&s.flags.to_le_bytes());
            }
        }
        sha256_bytes(&buf)
    }
}

// ---------------------------------------------------------------------------
// SurfaceQuery & MacroField Read-Only Traits
// ---------------------------------------------------------------------------

/// Unified read-only spatial query contract shared across terrain, city grading,
/// foundations, street navigation, habitat scattering, and runtime bindings.
pub trait SurfaceQuery {
    /// Find the authoritative walkable support surface directly beneath `(x, y, z)`
    /// within `max_drop_m` that provides at least `required_clearance_m` of open headroom.
    ///
    /// Critical invariant: MUST NOT snap upward to a bridge deck, arch roof, or upper floor.
    fn support_below(
        &self,
        x: f64,
        y: f64,
        z: f64,
        max_drop_m: f64,
        required_clearance_m: f64,
    ) -> Option<SurfaceHit>;

    /// Return the highest walkable exposed surface at `(x, z)`.
    fn highest_walkable(&self, x: f64, z: f64) -> Option<SurfaceHit>;

    /// Return all sorted, non-overlapping half-open [`SolidSpan`]s at `(x, z)`.
    fn spans_at(&self, x: f64, z: f64) -> Vec<SolidSpan>;

    /// Return `true` iff `(x, y, z)` falls within a protected volume or protected solid span.
    fn is_protected(&self, x: f64, y: f64, z: f64) -> bool;

    /// Quantized `Q` convenience adapter for `support_below`.
    fn support_below_q(
        &self,
        x_q: Q,
        y_q: Q,
        z_q: Q,
        max_drop_q: Q,
        required_clearance_q: Q,
    ) -> Option<SurfaceHit> {
        self.support_below(
            q_to_meters(x_q),
            q_to_meters(y_q),
            q_to_meters(z_q),
            q_to_meters(max_drop_q),
            q_to_meters(required_clearance_q),
        )
    }

    /// Quantized `Q` convenience adapter matching spec Section 2.2 `solids_at`.
    fn solids_at_q(&self, x_q: Q, z_q: Q) -> Vec<SolidSpan> {
        self.spans_at(q_to_meters(x_q), q_to_meters(z_q))
    }
}

impl<T: SurfaceQuery + ?Sized> SurfaceQuery for &T {
    fn support_below(
        &self,
        x: f64,
        y: f64,
        z: f64,
        max_drop_m: f64,
        required_clearance_m: f64,
    ) -> Option<SurfaceHit> {
        (**self).support_below(x, y, z, max_drop_m, required_clearance_m)
    }

    fn highest_walkable(&self, x: f64, z: f64) -> Option<SurfaceHit> {
        (**self).highest_walkable(x, z)
    }

    fn spans_at(&self, x: f64, z: f64) -> Vec<SolidSpan> {
        (**self).spans_at(x, z)
    }

    fn is_protected(&self, x: f64, y: f64, z: f64) -> bool {
        (**self).is_protected(x, y, z)
    }
}

impl SurfaceQuery for ColumnTile {
    fn support_below(
        &self,
        x: f64,
        y: f64,
        z: f64,
        max_drop_m: f64,
        required_clearance_m: f64,
    ) -> Option<SurfaceHit> {
        let (lx, lz) = self.world_to_local(x, z)?;
        let y_q = meters_to_q(y).ok()?;
        let max_drop_q = meters_to_q(max_drop_m).ok()?;
        let req_clear_q = meters_to_q(required_clearance_m).ok()?;
        let col = self.get_column(lx, lz)?;
        col.support_below(y_q, max_drop_q, req_clear_q, [0.0, 1.0, 0.0])
    }

    fn highest_walkable(&self, x: f64, z: f64) -> Option<SurfaceHit> {
        let (lx, lz) = self.world_to_local(x, z)?;
        let col = self.get_column(lx, lz)?;
        col.highest_walkable([0.0, 1.0, 0.0])
    }

    fn spans_at(&self, x: f64, z: f64) -> Vec<SolidSpan> {
        let Some((lx, lz)) = self.world_to_local(x, z) else {
            return Vec::new();
        };
        self.get_column(lx, lz)
            .map(|c| c.spans().to_vec())
            .unwrap_or_default()
    }

    fn is_protected(&self, x: f64, y: f64, z: f64) -> bool {
        let Some((lx, lz)) = self.world_to_local(x, z) else {
            return false;
        };
        let Ok(y_q) = meters_to_q(y) else {
            return false;
        };
        self.get_column(lx, lz)
            .map(|c| c.is_protected_at(y_q))
            .unwrap_or(false)
    }
}

/// Multi-tile sparse world container implementing [`SurfaceQuery`] with explicit
/// [`ProtectedVolume`] containment checks.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct SparseColumnWorld {
    pub cell_size_m: f32,
    pub tile_cells: u32,
    pub revision: TerrainRevision,
    pub tiles: BTreeMap<(i64, i64), ColumnTile>,
    pub protected_volumes: Vec<ProtectedVolume>,
}

impl SparseColumnWorld {
    pub fn new(
        cell_size_m: f32,
        tile_cells: u32,
        revision: TerrainRevision,
    ) -> Result<Self, ReliefError> {
        if tile_cells == 0 {
            return Err(ReliefError::InvalidTileSize { tile_cells });
        }
        if !cell_size_m.is_finite() || cell_size_m <= 0.0 {
            return Err(ReliefError::InvalidCellSize {
                cell_size_m: format!("{cell_size_m}"),
            });
        }
        let cell_q = meters_to_q(f64::from(cell_size_m))?;
        if cell_q.0 <= 0 {
            return Err(ReliefError::InvalidCellSize {
                cell_size_m: format!("{cell_size_m}"),
            });
        }
        Ok(Self {
            cell_size_m,
            tile_cells,
            revision,
            tiles: BTreeMap::new(),
            protected_volumes: Vec::new(),
        })
    }

    #[inline]
    pub fn cell_size_q(&self) -> Result<Q, ReliefError> {
        meters_to_q(f64::from(self.cell_size_m))
    }

    /// Insert or replace a column at global integer cell `(cell_x, cell_z)`.
    pub fn set_column_at_cell(
        &mut self,
        cell_x: i64,
        cell_z: i64,
        column: ColumnSpans,
    ) -> Result<(), ReliefError> {
        let (tx, lx) = cell_to_tile_and_local(cell_x, self.tile_cells)?;
        let (tz, lz) = cell_to_tile_and_local(cell_z, self.tile_cells)?;
        let tile = match self.tiles.entry((tx, tz)) {
            std::collections::btree_map::Entry::Occupied(e) => e.into_mut(),
            std::collections::btree_map::Entry::Vacant(e) => {
                let fresh =
                    ColumnTile::new(tx, tz, self.tile_cells, self.cell_size_m, 0, self.revision)?;
                e.insert(fresh)
            }
        };
        tile.set_column(lx, lz, column)
    }

    /// Read the column at global integer cell `(cell_x, cell_z)`.
    pub fn column_at_cell(&self, cell_x: i64, cell_z: i64) -> Option<&ColumnSpans> {
        let (tx, lx) = cell_to_tile_and_local(cell_x, self.tile_cells).ok()?;
        let (tz, lz) = cell_to_tile_and_local(cell_z, self.tile_cells).ok()?;
        self.tiles.get(&(tx, tz))?.get_column(lx, lz)
    }

    /// Register a protected volume that blocks terrain erosion and reports `true` in `is_protected`.
    pub fn add_protected_volume(&mut self, volume: ProtectedVolume) -> Result<(), ReliefError> {
        volume.validate()?;
        self.protected_volumes.push(volume);
        Ok(())
    }

    fn estimate_normal(&self, cell_x: i64, cell_z: i64, y_q: Q) -> [f32; 3] {
        let probe = |cx: i64, cz: i64| -> Option<f64> {
            let col = self.column_at_cell(cx, cz)?;
            // Find the walkable span top closest to `y_q` within 2.5 m so bridges do not blend with ravine floors.
            let mut best: Option<(u64, Q)> = None;
            for (idx, span) in col.spans().iter().enumerate() {
                if !span.is_walkable() || col.clearance_above(idx) == Q::ZERO {
                    continue;
                }
                let diff = span.hi_q.abs_diff(y_q);
                if diff <= 5_000 && best.map(|(b, _)| diff < b).unwrap_or(true) {
                    best = Some((diff, span.hi_q));
                }
            }
            best.map(|(_, q)| q.to_meters())
        };

        let y_c = y_q.to_meters();
        let h_l = probe(cell_x - 1, cell_z).unwrap_or(y_c);
        let h_r = probe(cell_x + 1, cell_z).unwrap_or(y_c);
        let h_d = probe(cell_x, cell_z - 1).unwrap_or(y_c);
        let h_u = probe(cell_x, cell_z + 1).unwrap_or(y_c);
        let span_m = 2.0 * f64::from(self.cell_size_m);
        let dx = (h_r - h_l) / span_m;
        let dz = (h_u - h_d) / span_m;
        let nx = -dx;
        let ny = 1.0;
        let nz = -dz;
        let len = (nx * nx + ny * ny + nz * nz).sqrt();
        if len > 1e-9 {
            [(nx / len) as f32, (ny / len) as f32, (nz / len) as f32]
        } else {
            [0.0, 1.0, 0.0]
        }
    }
}

impl SurfaceQuery for SparseColumnWorld {
    fn support_below(
        &self,
        x: f64,
        y: f64,
        z: f64,
        max_drop_m: f64,
        required_clearance_m: f64,
    ) -> Option<SurfaceHit> {
        let cell_q = self.cell_size_q().ok()?;
        let cx = world_q_to_cell(meters_to_q(x).ok()?, cell_q).ok()?;
        let cz = world_q_to_cell(meters_to_q(z).ok()?, cell_q).ok()?;
        let y_q = meters_to_q(y).ok()?;
        let max_drop_q = meters_to_q(max_drop_m).ok()?;
        let req_clear_q = meters_to_q(required_clearance_m).ok()?;
        let col = self.column_at_cell(cx, cz)?;
        let mut hit = col.support_below(y_q, max_drop_q, req_clear_q, [0.0, 1.0, 0.0])?;
        hit.normal_approx = self.estimate_normal(cx, cz, hit.y_q);
        Some(hit)
    }

    fn highest_walkable(&self, x: f64, z: f64) -> Option<SurfaceHit> {
        let cell_q = self.cell_size_q().ok()?;
        let cx = world_q_to_cell(meters_to_q(x).ok()?, cell_q).ok()?;
        let cz = world_q_to_cell(meters_to_q(z).ok()?, cell_q).ok()?;
        let col = self.column_at_cell(cx, cz)?;
        let mut hit = col.highest_walkable([0.0, 1.0, 0.0])?;
        hit.normal_approx = self.estimate_normal(cx, cz, hit.y_q);
        Some(hit)
    }

    fn spans_at(&self, x: f64, z: f64) -> Vec<SolidSpan> {
        let Ok(cell_q) = self.cell_size_q() else {
            return Vec::new();
        };
        let Ok(x_q) = meters_to_q(x) else {
            return Vec::new();
        };
        let Ok(z_q) = meters_to_q(z) else {
            return Vec::new();
        };
        let Ok(cx) = world_q_to_cell(x_q, cell_q) else {
            return Vec::new();
        };
        let Ok(cz) = world_q_to_cell(z_q, cell_q) else {
            return Vec::new();
        };
        self.column_at_cell(cx, cz)
            .map(|c| c.spans().to_vec())
            .unwrap_or_default()
    }

    fn is_protected(&self, x: f64, y: f64, z: f64) -> bool {
        if !x.is_finite() || !y.is_finite() || !z.is_finite() {
            return false;
        }
        if self
            .protected_volumes
            .iter()
            .any(|vol| vol.contains_point(x, y, z))
        {
            return true;
        }
        let Ok(cell_q) = self.cell_size_q() else {
            return false;
        };
        let (Ok(x_q), Ok(y_q), Ok(z_q)) = (meters_to_q(x), meters_to_q(y), meters_to_q(z)) else {
            return false;
        };
        let (Ok(cx), Ok(cz)) = (world_q_to_cell(x_q, cell_q), world_q_to_cell(z_q, cell_q)) else {
            return false;
        };
        self.column_at_cell(cx, cz)
            .map(|c| c.is_protected_at(y_q))
            .unwrap_or(false)
    }
}

/// Read-only macro terrain sampling trait allowing Wave 1 WPs (`050-E..H`) to compile
/// and test independently of `050-D` (`orography.rs`).
pub trait MacroField {
    fn sample_macro(&self, x: f64, z: f64) -> MacroSample;

    /// Fast elevation-only query returning bit-exact `self.sample_macro(x, z).elevation`.
    #[inline]
    fn sample_elevation_m(&self, x: f64, z: f64) -> f64 {
        self.sample_macro(x, z).elevation
    }

    /// Whether a submerged column seeds the open-sea drainage boundary.
    fn is_open_sea(&self, _x: f64, _z: f64, elevation_m: f64) -> bool {
        elevation_m <= crate::world_gen::SEA_LEVEL_M
    }
}

// ---------------------------------------------------------------------------
// Section 8 ReliefSitePlan & Sub-Records
// ---------------------------------------------------------------------------

/// Cutout instruction removing legacy v0.4 horizontal terrace meshes, colliders, and scatter
/// inside any area covered by v0.5.0 3D relief.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct LegacyTerraceCut {
    pub terrace_id: String,
    #[serde(rename = "polygonXZ")]
    pub polygon_xz: Vec<[f64; 2]>,
    pub replacement_owner: String,
    #[serde(default = "default_true")]
    pub remove_collision: bool,
    #[serde(default = "default_true")]
    pub remove_scatter: bool,
}

/// 2D horizontal footprint geometry for [`ProtectedVolume`].
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(untagged)]
pub enum ProtectedGeometry {
    Tagged(TaggedProtectedGeometry),
    BoxBounds([f64; 4]),
    Polygon(Vec<[f64; 2]>),
}

/// Explicit tagged 2D geometry variants for [`ProtectedVolume`].
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(tag = "type", rename_all = "snake_case")]
pub enum TaggedProtectedGeometry {
    #[serde(alias = "box")]
    Aabb {
        #[serde(rename = "boundsXZ", alias = "bounds_xz")]
        bounds_xz: [f64; 4],
    },
    Polygon {
        #[serde(rename = "polygonXZ", alias = "points", alias = "polygon_xz")]
        polygon_xz: Vec<[f64; 2]>,
    },
    Cylinder {
        #[serde(rename = "centerXZ", alias = "center_xz")]
        center_xz: [f64; 2],
        #[serde(rename = "radiusM", alias = "radius_m")]
        radius_m: f64,
    },
    Capsule {
        #[serde(rename = "fromXZ", alias = "from_xz")]
        from_xz: [f64; 2],
        #[serde(rename = "toXZ", alias = "to_xz")]
        to_xz: [f64; 2],
        #[serde(rename = "radiusM", alias = "radius_m")]
        radius_m: f64,
    },
}

impl ProtectedGeometry {
    pub fn aabb(min_x: f64, min_z: f64, max_x: f64, max_z: f64) -> Self {
        Self::Tagged(TaggedProtectedGeometry::Aabb {
            bounds_xz: [min_x, min_z, max_x, max_z],
        })
    }

    pub fn polygon(polygon_xz: Vec<[f64; 2]>) -> Self {
        Self::Tagged(TaggedProtectedGeometry::Polygon { polygon_xz })
    }

    pub fn cylinder(center_x: f64, center_z: f64, radius_m: f64) -> Self {
        Self::Tagged(TaggedProtectedGeometry::Cylinder {
            center_xz: [center_x, center_z],
            radius_m,
        })
    }

    pub fn capsule(from_xz: [f64; 2], to_xz: [f64; 2], radius_m: f64) -> Self {
        Self::Tagged(TaggedProtectedGeometry::Capsule {
            from_xz,
            to_xz,
            radius_m,
        })
    }

    pub fn validate(&self, id: &str) -> Result<(), ReliefError> {
        match self {
            Self::BoxBounds(b)
            | Self::Tagged(TaggedProtectedGeometry::Aabb { bounds_xz: b }) => {
                if !b.iter().all(|v| v.is_finite()) || b[0] >= b[2] || b[1] >= b[3] {
                    return Err(ReliefError::InvalidPolygon {
                        id: id.to_string(),
                        reason: "AABB boundsXZ must be finite with min < max".to_string(),
                    });
                }
                Ok(())
            }
            Self::Polygon(poly)
            | Self::Tagged(TaggedProtectedGeometry::Polygon { polygon_xz: poly }) => {
                validate_polygon_xz(id, poly)
            }
            Self::Tagged(TaggedProtectedGeometry::Cylinder {
                center_xz,
                radius_m,
            }) => {
                if !center_xz[0].is_finite()
                    || !center_xz[1].is_finite()
                    || !radius_m.is_finite()
                    || *radius_m <= 0.0
                {
                    return Err(ReliefError::InvalidPolygon {
                        id: id.to_string(),
                        reason: "cylinder center must be finite and radiusM > 0".to_string(),
                    });
                }
                Ok(())
            }
            Self::Tagged(TaggedProtectedGeometry::Capsule {
                from_xz,
                to_xz,
                radius_m,
            }) => {
                if !from_xz.iter().all(|v| v.is_finite())
                    || !to_xz.iter().all(|v| v.is_finite())
                    || !radius_m.is_finite()
                    || *radius_m <= 0.0
                {
                    return Err(ReliefError::InvalidPolygon {
                        id: id.to_string(),
                        reason: "capsule endpoints must be finite and radiusM > 0".to_string(),
                    });
                }
                Ok(())
            }
        }
    }

    /// Conservative 2D world-space AABB `[min_x, min_z, max_x, max_z]` padded by `clearance_m`.
    pub fn bounds_xz(&self, clearance_m: f64) -> [f64; 4] {
        let pad = clearance_m.max(0.0);
        match self {
            Self::BoxBounds(b)
            | Self::Tagged(TaggedProtectedGeometry::Aabb { bounds_xz: b }) => {
                [b[0] - pad, b[1] - pad, b[2] + pad, b[3] + pad]
            }
            Self::Polygon(poly)
            | Self::Tagged(TaggedProtectedGeometry::Polygon { polygon_xz: poly }) => {
                let mut min_x = f64::INFINITY;
                let mut min_z = f64::INFINITY;
                let mut max_x = f64::NEG_INFINITY;
                let mut max_z = f64::NEG_INFINITY;
                for &[x, z] in poly {
                    min_x = min_x.min(x);
                    min_z = min_z.min(z);
                    max_x = max_x.max(x);
                    max_z = max_z.max(z);
                }
                [min_x - pad, min_z - pad, max_x + pad, max_z + pad]
            }
            Self::Tagged(TaggedProtectedGeometry::Cylinder {
                center_xz,
                radius_m,
            }) => {
                let r = radius_m + pad;
                [
                    center_xz[0] - r,
                    center_xz[1] - r,
                    center_xz[0] + r,
                    center_xz[1] + r,
                ]
            }
            Self::Tagged(TaggedProtectedGeometry::Capsule {
                from_xz,
                to_xz,
                radius_m,
            }) => {
                let r = radius_m + pad;
                [
                    from_xz[0].min(to_xz[0]) - r,
                    from_xz[1].min(to_xz[1]) - r,
                    from_xz[0].max(to_xz[0]) + r,
                    from_xz[1].max(to_xz[1]) + r,
                ]
            }
        }
    }

    /// Test whether `(x, z)` lies within `clearance_m` of this 2D protected geometry.
    pub fn contains_xz(&self, x: f64, z: f64, clearance_m: f64) -> bool {
        let pad = clearance_m.max(0.0);
        match self {
            Self::BoxBounds(b)
            | Self::Tagged(TaggedProtectedGeometry::Aabb { bounds_xz: b }) => {
                let dx = if x < b[0] {
                    b[0] - x
                } else if x > b[2] {
                    x - b[2]
                } else {
                    0.0
                };
                let dz = if z < b[1] {
                    b[1] - z
                } else if z > b[3] {
                    z - b[3]
                } else {
                    0.0
                };
                (dx * dx + dz * dz).sqrt() <= pad + 1e-9
            }
            Self::Polygon(poly)
            | Self::Tagged(TaggedProtectedGeometry::Polygon { polygon_xz: poly }) => {
                point_to_polygon_distance_xz(x, z, poly) <= pad + 1e-9
            }
            Self::Tagged(TaggedProtectedGeometry::Cylinder {
                center_xz,
                radius_m,
            }) => {
                let dx = x - center_xz[0];
                let dz = z - center_xz[1];
                (dx * dx + dz * dz).sqrt() <= radius_m + pad + 1e-9
            }
            Self::Tagged(TaggedProtectedGeometry::Capsule {
                from_xz,
                to_xz,
                radius_m,
            }) => {
                point_to_segment_distance_2d([x, z], *from_xz, *to_xz) <= radius_m + pad + 1e-9
            }
        }
    }
}

/// 3D exclusion / protection volume guarding hydro flumes, wheel sweeps, quest NPCs,
/// spawn corridors, bridge abutments, and locked landmark anchors (Section 7.1 & 8).
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ProtectedVolume {
    pub id: String,
    pub kind: String,
    pub geometry: ProtectedGeometry,
    pub min_y: f64,
    pub max_y: f64,
    #[serde(default)]
    pub clearance_m: f64,
    #[serde(default = "default_true")]
    pub locked: bool,
}

impl ProtectedVolume {
    pub fn validate(&self) -> Result<(), ReliefError> {
        if self.id.trim().is_empty() {
            return Err(ReliefError::InvalidSitePlan {
                reason: "protectedVolume id cannot be empty".to_string(),
            });
        }
        if !self.min_y.is_finite()
            || !self.max_y.is_finite()
            || self.min_y >= self.max_y
            || !self.clearance_m.is_finite()
            || self.clearance_m < 0.0
        {
            return Err(ReliefError::InvalidSitePlan {
                reason: format!(
                    "protectedVolume '{}' requires finite minY < maxY and clearanceM >= 0",
                    self.id
                ),
            });
        }
        self.geometry.validate(&self.id)
    }

    /// Test whether world point `(x, y, z)` lies inside this volume expanded by `clearance_m`.
    pub fn contains_point(&self, x: f64, y: f64, z: f64) -> bool {
        if !x.is_finite() || !y.is_finite() || !z.is_finite() {
            return false;
        }
        let pad = self.clearance_m.max(0.0);
        if y < self.min_y - pad - 1e-9 || y > self.max_y + pad + 1e-9 {
            return false;
        }
        self.geometry.contains_xz(x, z, pad)
    }
}

/// Designer-authored asymmetric mountain ridge spline (Section 3.1.B & 8).
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct RidgeSpline {
    pub id: String,
    #[serde(rename = "pointsXYZ")]
    pub points_xyz: Vec<[f64; 3]>,
    pub flank_widths_m: [f64; 2],
    pub amplitude_m: f64,
    pub lithology: LithologyId,
    #[serde(default)]
    pub wavelength_m: Option<f64>,
    #[serde(default)]
    pub fault_step_m: Option<f64>,
}

/// Fixed watershed outlet or river boundary elevation anchor (Section 3.3 & 8).
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct WatershedOutlet {
    pub id: String,
    #[serde(rename = "positionXYZ", alias = "posXYZ")]
    pub position_xyz: [f64; 3],
    #[serde(default, rename = "headwaterXYZ")]
    pub headwater_xyz: Option<[f64; 3]>,
    #[serde(default)]
    pub target_elevation_m: Option<f64>,
    #[serde(default = "default_channel_width_m")]
    pub channel_width_m: f64,
    #[serde(default = "default_max_incision_m")]
    pub max_incision_m: f64,
    #[serde(default)]
    pub is_artificial_hydro: bool,
}

/// Profile control parameters for the top rim or base toe of a [`CliffEdgeSpec`].
#[derive(Debug, Clone, PartialEq, Default, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct CliffProfileSpec {
    #[serde(default)]
    pub elevation_m: Option<f64>,
    #[serde(default)]
    pub influence_width_m: f64,
    #[serde(default)]
    pub slope_deg: f64,
    #[serde(default)]
    pub overhang_depth_m: f64,
    #[serde(default)]
    pub strata_strength: f64,
    #[serde(default)]
    pub preset: Option<String>,
}

impl<'de> Deserialize<'de> for CliffProfileSpec {
    fn deserialize<D>(deserializer: D) -> Result<Self, D::Error>
    where
        D: Deserializer<'de>,
    {
        #[derive(Deserialize)]
        #[serde(rename_all = "camelCase")]
        struct FullProfile {
            #[serde(default)]
            elevation_m: Option<f64>,
            #[serde(default)]
            influence_width_m: f64,
            #[serde(default)]
            slope_deg: f64,
            #[serde(default)]
            overhang_depth_m: f64,
            #[serde(default)]
            strata_strength: f64,
            #[serde(default)]
            preset: Option<String>,
        }

        #[derive(Deserialize)]
        #[serde(untagged)]
        enum ProfileRepr {
            Elevation(f64),
            Preset(String),
            Full(FullProfile),
        }

        match ProfileRepr::deserialize(deserializer)? {
            ProfileRepr::Elevation(elev) => Ok(Self {
                elevation_m: Some(elev),
                ..Self::default()
            }),
            ProfileRepr::Preset(name) => {
                let mut spec = Self {
                    preset: Some(name.clone()),
                    ..Self::default()
                };
                match name.to_ascii_lowercase().as_str() {
                    "sharp_rim" | "cliff_rim" => {
                        spec.influence_width_m = 6.0;
                        spec.slope_deg = 78.0;
                        spec.overhang_depth_m = 2.0;
                        spec.strata_strength = 0.85;
                    }
                    "masonry_coping" | "retaining_top" => {
                        spec.influence_width_m = 1.5;
                        spec.slope_deg = 88.0;
                        spec.strata_strength = 0.2;
                    }
                    "talus_toe" | "scree_toe" => {
                        spec.influence_width_m = 9.0;
                        spec.slope_deg = 36.0;
                        spec.strata_strength = 0.4;
                    }
                    "walkable_shoulder" => {
                        spec.influence_width_m = 10.0;
                        spec.slope_deg = 16.0;
                        spec.strata_strength = 0.1;
                    }
                    _ => {}
                }
                Ok(spec)
            }
            ProfileRepr::Full(p) => Ok(Self {
                elevation_m: p.elevation_m,
                influence_width_m: p.influence_width_m,
                slope_deg: p.slope_deg,
                overhang_depth_m: p.overhang_depth_m,
                strata_strength: p.strata_strength,
                preset: p.preset,
            }),
        }
    }
}

/// Directed cliff, retaining wall, or walkable bank edge polyline (Section 3.1.C & 8).
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CliffEdgeSpec {
    pub id: String,
    #[serde(rename = "polylineXZ")]
    pub polyline_xz: Vec<[f64; 2]>,
    pub mode: BoundaryMode,
    pub top_profile: CliffProfileSpec,
    pub toe_profile: CliffProfileSpec,
    pub material: String,
}

impl CliffEdgeSpec {
    #[inline]
    pub fn material_id(&self) -> ReliefMaterialId {
        ReliefMaterialId::from_key(&self.material)
    }
}

/// Input road node control point in `ReliefSitePlan.roadGraph`.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct RoadGraphNodeSpec {
    pub id: String,
    #[serde(rename = "positionXYZ", alias = "posXYZ")]
    pub position_xyz: [f64; 3],
    #[serde(default)]
    pub tier: u8,
    #[serde(default)]
    pub layer: i8,
    #[serde(default)]
    pub locked: bool,
}

/// Input road edge specification in `ReliefSitePlan.roadGraph` (Section 8).
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct RoadGraphEdgeSpec {
    pub id: String,
    pub from: String,
    pub to: String,
    pub kind: StreetKind,
    pub width_m: f64,
    pub max_grade: f64,
    #[serde(default)]
    pub modes: Vec<String>,
    #[serde(default)]
    pub control_points: Vec<[f64; 3]>,
    #[serde(default)]
    pub layer: i8,
}

/// Input road network container in `ReliefSitePlan`.
#[derive(Debug, Clone, PartialEq, Default, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct RoadGraphPlan {
    #[serde(default)]
    pub nodes: Vec<RoadGraphNodeSpec>,
    #[serde(default)]
    pub edges: Vec<RoadGraphEdgeSpec>,
}

/// Foundation and plinth engineering constraints for a parcel (Section 4.3 & 8).
#[derive(Debug, Clone, PartialEq, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct FoundationRuleSpec {
    pub max_depth_m: f64,
    pub allow_semi_basement: bool,
    pub allow_vaulted_piers: bool,
    pub explicit_cliff_design: bool,
    pub embed_depth_m: f64,
    pub max_ground_gap_mm: u16,
    #[serde(default)]
    pub preset: Option<String>,
}

impl Default for FoundationRuleSpec {
    fn default() -> Self {
        Self {
            max_depth_m: 10.0,
            allow_semi_basement: true,
            allow_vaulted_piers: true,
            explicit_cliff_design: false,
            embed_depth_m: 0.25,
            max_ground_gap_mm: 25,
            preset: None,
        }
    }
}

impl<'de> Deserialize<'de> for FoundationRuleSpec {
    fn deserialize<D>(deserializer: D) -> Result<Self, D::Error>
    where
        D: Deserializer<'de>,
    {
        #[derive(Deserialize)]
        #[serde(rename_all = "camelCase")]
        struct FullRule {
            #[serde(default = "default_max_plinth_depth_m")]
            max_depth_m: f64,
            #[serde(default = "default_true")]
            allow_semi_basement: bool,
            #[serde(default = "default_true")]
            allow_vaulted_piers: bool,
            #[serde(default)]
            explicit_cliff_design: bool,
            #[serde(default = "default_plinth_embed_m")]
            embed_depth_m: f64,
            #[serde(default = "default_max_ground_gap_mm")]
            max_ground_gap_mm: u16,
            #[serde(default)]
            preset: Option<String>,
        }

        #[derive(Deserialize)]
        #[serde(untagged)]
        enum RuleRepr {
            Preset(String),
            Full(FullRule),
        }

        match RuleRepr::deserialize(deserializer)? {
            RuleRepr::Preset(name) => {
                let mut rule = Self {
                    preset: Some(name.clone()),
                    ..Self::default()
                };
                match name.to_ascii_lowercase().as_str() {
                    "low_plinth" => {
                        rule.max_depth_m = 2.0;
                        rule.allow_semi_basement = false;
                        rule.allow_vaulted_piers = false;
                    }
                    "semi_basement" => {
                        rule.max_depth_m = 5.0;
                        rule.allow_semi_basement = true;
                        rule.allow_vaulted_piers = false;
                    }
                    "cliff_anchor" | "bridge_abutment" | "explicit_cliff" => {
                        rule.max_depth_m = 18.0;
                        rule.explicit_cliff_design = true;
                    }
                    _ => {}
                }
                Ok(rule)
            }
            RuleRepr::Full(r) => Ok(Self {
                max_depth_m: r.max_depth_m,
                allow_semi_basement: r.allow_semi_basement,
                allow_vaulted_piers: r.allow_vaulted_piers,
                explicit_cliff_design: r.explicit_cliff_design,
                embed_depth_m: r.embed_depth_m,
                max_ground_gap_mm: r.max_ground_gap_mm,
                preset: r.preset,
            }),
        }
    }
}

/// Buildable parcel constraint specification (Section 4.2 & 8).
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ParcelSpec {
    pub id: String,
    #[serde(rename = "polygonXZ")]
    pub polygon_xz: Vec<[f64; 2]>,
    pub tier: u8,
    pub height_range_m: [f64; 2],
    pub frontage_edge: u32,
    pub foundation_rule: FoundationRuleSpec,
    #[serde(default)]
    pub locked_elevation_m: Option<f64>,
    #[serde(default)]
    pub setback_m: f64,
    #[serde(default = "default_min_side_gap_m")]
    pub min_side_gap_m: f64,
    #[serde(default)]
    pub block_id: Option<String>,
}

/// Binding linking a catalog building entry to a solved parcel and entrance socket (Section 8).
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct BuildingBindingSpec {
    pub placement_id: String,
    pub entry_id: String,
    pub parcel_id: String,
    pub entrance_socket: String,
    pub rotation_deg: f64,
    #[serde(default)]
    pub locked: bool,
    #[serde(default, rename = "footprintXZM")]
    pub footprint_xz_m: Option<[f64; 2]>,
}

/// Protected skyline sightline corridor from camera vantage to landmark peak (Section 5.2 & 8).
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ViewCorridorSpec {
    pub id: String,
    pub camera: [f64; 3],
    pub target_id: String,
    #[serde(default, rename = "targetPeakXYZ")]
    pub target_peak_xyz: Option<[f64; 3]>,
    pub half_angle_deg: f64,
    pub clearance_m: f64,
}

/// Per-layer ecological target densities preserved from v0.5/v0.6 `habitatZones` specs.
#[derive(Debug, Clone, PartialEq, Default, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct HabitatLayerDensities {
    #[serde(default)]
    pub tree_density_per_ha: Option<f32>,
    #[serde(default)]
    pub sapling_density_per_ha: Option<f32>,
    #[serde(default)]
    pub shrub_density_per_m2: Option<f32>,
    #[serde(default)]
    pub grass_density_per_m2: Option<f32>,
    #[serde(default)]
    pub boulder_density_per_ha: Option<f32>,
    #[serde(default)]
    pub wildflower_density_per_m2: Option<f32>,
}

impl HabitatLayerDensities {
    /// Validate that every populated layer density is finite and non-negative.
    pub fn validate(&self, owner_id: &str) -> Result<(), ReliefError> {
        let fields = [
            ("treeDensityPerHa", self.tree_density_per_ha),
            ("saplingDensityPerHa", self.sapling_density_per_ha),
            ("shrubDensityPerM2", self.shrub_density_per_m2),
            ("grassDensityPerM2", self.grass_density_per_m2),
            ("boulderDensityPerHa", self.boulder_density_per_ha),
            ("wildflowerDensityPerM2", self.wildflower_density_per_m2),
        ];
        for (name, val) in fields {
            if let Some(v) = val {
                if !v.is_finite() || v < 0.0 {
                    return Err(ReliefError::InvalidSitePlan {
                        reason: format!(
                            "habitat '{owner_id}' has invalid layer density '{name}'={v} (must be finite and >= 0)"
                        ),
                    });
                }
            }
        }
        Ok(())
    }
}

/// Ecological canopy/understory zone authoring constraint (Section 3.4 & 8; extended for v0.6).
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct HabitatZoneSpec {
    pub id: String,
    #[serde(rename = "polygonXZ")]
    pub polygon_xz: Vec<[f64; 2]>,
    pub biome: String,
    #[serde(default = "default_canopy_target", alias = "canopyCoverageTarget")]
    pub canopy_target_01: f32,
    #[serde(default = "default_one_f32")]
    pub density_scale: f32,
    #[serde(default)]
    pub exclude_trees: bool,
    /// Primary canopy tree species catalog entry IDs (from `speciesPool.canopyTrees` or flat `speciesPool`).
    #[serde(default)]
    pub species_pool: Vec<String>,
    /// Understory shrub species catalog entry IDs (from `speciesPool.shrubs`/`understory` or `understoryPool`).
    #[serde(default)]
    pub understory_pool: Vec<String>,
    /// Groundcover, fern, and grass species catalog entry IDs (from `speciesPool.groundcover` or `groundcoverPool`).
    #[serde(default)]
    pub groundcover_pool: Vec<String>,
    /// Boulder/outcrop catalog entry IDs scoped to this zone (from `speciesPool.boulders` or `boulderPool`).
    #[serde(default)]
    pub boulder_pool: Vec<String>,
    /// Dominant canopy species catalog entry ID (v0.6 target: 70%-85% share of canopy trees).
    #[serde(default)]
    pub dominant_species: Option<String>,
    /// Target dominant canopy share in `[0.0, 1.0]` (defaults to `0.75`; alias `dominantRatio`).
    #[serde(default = "default_dominant_share_01", alias = "dominantRatio")]
    pub dominant_share_01: f32,
    /// Maximum percentage (`0.0..=100.0`) of high-saturation flowering cover; defaults to `3.0%` outside gardens.
    #[serde(default = "default_flower_cap_pct")]
    pub flower_cap_pct: f32,
    /// Cohesive seasonal foliage identifier (e.g. `"spring_temperate"`, `"evergreen_montane"`).
    #[serde(default)]
    pub season_id: Option<String>,
    /// Per-layer ecological target densities (`treeDensityPerHa`, `saplingDensityPerHa`, etc.).
    #[serde(default)]
    pub layer_densities: HabitatLayerDensities,
    /// Protected volume IDs excluded from scatter inside this zone.
    #[serde(default)]
    pub exclude_protected_volume_ids: Vec<String>,
    /// View corridor IDs excluded from tall canopy scatter inside this zone.
    #[serde(default)]
    pub exclude_corridor_ids: Vec<String>,
    /// Optional elevation ceiling in meters for tall canopy tops (`maxCanopyElevationYM`).
    #[serde(default, rename = "maxCanopyElevationYM")]
    pub max_canopy_elevation_y_m: Option<f64>,
}

impl Default for HabitatZoneSpec {
    fn default() -> Self {
        Self {
            id: String::new(),
            polygon_xz: Vec::new(),
            biome: String::new(),
            canopy_target_01: default_canopy_target(),
            density_scale: default_one_f32(),
            exclude_trees: false,
            species_pool: Vec::new(),
            understory_pool: Vec::new(),
            groundcover_pool: Vec::new(),
            boulder_pool: Vec::new(),
            dominant_species: None,
            dominant_share_01: default_dominant_share_01(),
            flower_cap_pct: default_flower_cap_pct(),
            season_id: None,
            layer_densities: HabitatLayerDensities::default(),
            exclude_protected_volume_ids: Vec::new(),
            exclude_corridor_ids: Vec::new(),
            max_canopy_elevation_y_m: None,
        }
    }
}

impl HabitatZoneSpec {
    /// Return the explicitly authored dominant canopy species or fall back to the first entry in `species_pool`.
    #[inline]
    pub fn effective_dominant_species(&self) -> Option<&str> {
        self.dominant_species
            .as_deref()
            .filter(|s| !s.trim().is_empty())
            .or_else(|| self.species_pool.first().map(String::as_str))
    }

    /// Total count of authored species IDs across canopy, understory, groundcover, and boulder pools.
    #[inline]
    pub fn total_authored_species(&self) -> usize {
        self.species_pool.len()
            + self.understory_pool.len()
            + self.groundcover_pool.len()
            + self.boulder_pool.len()
    }
}

/// Authoritative v0.5.0 relief site plan sidecar schema (Section 8).
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ReliefSitePlan {
    pub schema_version: u32,
    pub generator_version: u32,
    pub coordinate_space: String,
    pub base_plan: String,
    pub region_id: String,
    #[serde(rename = "boundsXZ")]
    pub bounds_xz: [f64; 4],
    #[serde(default)]
    pub legacy_terrace_cuts: Vec<LegacyTerraceCut>,
    #[serde(default)]
    pub protected_volumes: Vec<ProtectedVolume>,
    #[serde(default)]
    pub ridge_splines: Vec<RidgeSpline>,
    #[serde(default)]
    pub watershed_outlets: Vec<WatershedOutlet>,
    #[serde(default)]
    pub cliff_edges: Vec<CliffEdgeSpec>,
    #[serde(default)]
    pub road_graph: RoadGraphPlan,
    #[serde(default)]
    pub parcels: Vec<ParcelSpec>,
    #[serde(default)]
    pub building_bindings: Vec<BuildingBindingSpec>,
    #[serde(default)]
    pub view_corridors: Vec<ViewCorridorSpec>,
    #[serde(default)]
    pub habitat_zones: Vec<HabitatZoneSpec>,
}

impl ReliefSitePlan {
    /// Parse and strictly validate a Section 8 `ReliefSitePlan` JSON document.
    pub fn from_json_str(json: &str) -> Result<Self, ReliefError> {
        let plan: Self = serde_json::from_str(json).map_err(|err| ReliefError::JsonError {
            reason: err.to_string(),
        })?;
        plan.validate()?;
        Ok(plan)
    }

    /// Serialize this site plan to compact deterministic JSON.
    pub fn to_json_string(&self) -> Result<String, ReliefError> {
        serde_json::to_string(self).map_err(|err| ReliefError::JsonError {
            reason: err.to_string(),
        })
    }

    /// Strictly validate schema version, coordinate space, bounds, unique IDs, non-self-intersecting
    /// polygons, road endpoints, parcel rules, and building bindings (Section 8).
    pub fn validate(&self) -> Result<(), ReliefError> {
        if self.schema_version != V05_SITE_PLAN_VERSION {
            return Err(ReliefError::InvalidSitePlan {
                reason: format!(
                    "expected schemaVersion {}, got {}",
                    V05_SITE_PLAN_VERSION, self.schema_version
                ),
            });
        }
        if self.generator_version != V05_GENERATOR_VERSION {
            return Err(ReliefError::InvalidSitePlan {
                reason: format!(
                    "expected generatorVersion {}, got {}",
                    V05_GENERATOR_VERSION, self.generator_version
                ),
            });
        }
        if self.coordinate_space != "godot_world_m" {
            return Err(ReliefError::InvalidSitePlan {
                reason: format!(
                    "coordinateSpace must be 'godot_world_m', got '{}'",
                    self.coordinate_space
                ),
            });
        }
        if self.region_id.trim().is_empty() {
            return Err(ReliefError::InvalidSitePlan {
                reason: "regionId cannot be empty".to_string(),
            });
        }
        if !self.bounds_xz.iter().all(|v| v.is_finite())
            || self.bounds_xz[0] >= self.bounds_xz[2]
            || self.bounds_xz[1] >= self.bounds_xz[3]
        {
            return Err(ReliefError::InvalidSitePlan {
                reason: "boundsXZ must be finite [minX, minZ, maxX, maxZ] with min < max"
                    .to_string(),
            });
        }

        for cut in &self.legacy_terrace_cuts {
            if cut.terrace_id.trim().is_empty() || cut.replacement_owner.trim().is_empty() {
                return Err(ReliefError::InvalidSitePlan {
                    reason: "legacyTerraceCut requires non-empty terraceId and replacementOwner"
                        .to_string(),
                });
            }
            validate_polygon_xz(&cut.terrace_id, &cut.polygon_xz)?;
        }

        let mut seen_volumes = BTreeSet::new();
        for vol in &self.protected_volumes {
            vol.validate()?;
            if !seen_volumes.insert(vol.id.as_str()) {
                return Err(ReliefError::DuplicateId {
                    kind: "protectedVolume".to_string(),
                    id: vol.id.clone(),
                });
            }
        }

        let mut seen_ridges = BTreeSet::new();
        for ridge in &self.ridge_splines {
            if ridge.id.trim().is_empty() {
                return Err(ReliefError::InvalidSitePlan {
                    reason: "ridgeSpline id cannot be empty".to_string(),
                });
            }
            if !seen_ridges.insert(ridge.id.as_str()) {
                return Err(ReliefError::DuplicateId {
                    kind: "ridgeSpline".to_string(),
                    id: ridge.id.clone(),
                });
            }
            if ridge.points_xyz.len() < 2
                || !ridge
                    .points_xyz
                    .iter()
                    .all(|p| p.iter().all(|c| c.is_finite()))
            {
                return Err(ReliefError::InvalidSitePlan {
                    reason: format!(
                        "ridgeSpline '{}' requires >= 2 finite XYZ control points",
                        ridge.id
                    ),
                });
            }
            if !ridge.flank_widths_m[0].is_finite()
                || !ridge.flank_widths_m[1].is_finite()
                || ridge.flank_widths_m[0] <= 0.0
                || ridge.flank_widths_m[1] <= 0.0
                || !ridge.amplitude_m.is_finite()
            {
                return Err(ReliefError::InvalidSitePlan {
                    reason: format!(
                        "ridgeSpline '{}' requires positive finite flankWidthsM and finite amplitudeM",
                        ridge.id
                    ),
                });
            }
        }

        let mut seen_outlets = BTreeSet::new();
        for outlet in &self.watershed_outlets {
            if outlet.id.trim().is_empty() {
                return Err(ReliefError::InvalidSitePlan {
                    reason: "watershedOutlet id cannot be empty".to_string(),
                });
            }
            if !seen_outlets.insert(outlet.id.as_str()) {
                return Err(ReliefError::DuplicateId {
                    kind: "watershedOutlet".to_string(),
                    id: outlet.id.clone(),
                });
            }
            if !outlet.position_xyz.iter().all(|c| c.is_finite()) {
                return Err(ReliefError::InvalidSitePlan {
                    reason: format!("watershedOutlet '{}' has non-finite positionXYZ", outlet.id),
                });
            }
        }

        let mut seen_cliffs = BTreeSet::new();
        for cliff in &self.cliff_edges {
            if cliff.id.trim().is_empty() {
                return Err(ReliefError::InvalidSitePlan {
                    reason: "cliffEdge id cannot be empty".to_string(),
                });
            }
            if !seen_cliffs.insert(cliff.id.as_str()) {
                return Err(ReliefError::DuplicateId {
                    kind: "cliffEdge".to_string(),
                    id: cliff.id.clone(),
                });
            }
            if cliff.polyline_xz.len() < 2
                || !cliff
                    .polyline_xz
                    .iter()
                    .all(|p| p[0].is_finite() && p[1].is_finite())
            {
                return Err(ReliefError::InvalidSitePlan {
                    reason: format!("cliffEdge '{}' requires >= 2 finite polylineXZ points", cliff.id),
                });
            }
        }

        let mut seen_road_nodes = BTreeSet::new();
        for node in &self.road_graph.nodes {
            if node.id.trim().is_empty() {
                return Err(ReliefError::InvalidSitePlan {
                    reason: "roadGraph node id cannot be empty".to_string(),
                });
            }
            if !seen_road_nodes.insert(node.id.as_str()) {
                return Err(ReliefError::DuplicateId {
                    kind: "roadGraph.node".to_string(),
                    id: node.id.clone(),
                });
            }
            if !node.position_xyz.iter().all(|c| c.is_finite()) {
                return Err(ReliefError::InvalidSitePlan {
                    reason: format!("roadGraph node '{}' has non-finite positionXYZ", node.id),
                });
            }
        }

        let mut seen_road_edges = BTreeSet::new();
        for edge in &self.road_graph.edges {
            if edge.id.trim().is_empty() {
                return Err(ReliefError::InvalidSitePlan {
                    reason: "roadGraph edge id cannot be empty".to_string(),
                });
            }
            if !seen_road_edges.insert(edge.id.as_str()) {
                return Err(ReliefError::DuplicateId {
                    kind: "roadGraph.edge".to_string(),
                    id: edge.id.clone(),
                });
            }
            if !seen_road_nodes.contains(edge.from.as_str())
                || !seen_road_nodes.contains(edge.to.as_str())
            {
                return Err(ReliefError::InvalidSitePlan {
                    reason: format!(
                        "roadGraph edge '{}' references unknown endpoint(s) '{}' -> '{}'",
                        edge.id, edge.from, edge.to
                    ),
                });
            }
            if !edge.width_m.is_finite()
                || edge.width_m <= 0.0
                || !edge.max_grade.is_finite()
                || edge.max_grade < 0.0
            {
                return Err(ReliefError::InvalidSitePlan {
                    reason: format!(
                        "roadGraph edge '{}' requires positive widthM and non-negative maxGrade",
                        edge.id
                    ),
                });
            }
        }

        let mut seen_parcels = BTreeSet::new();
        for parcel in &self.parcels {
            if parcel.id.trim().is_empty() {
                return Err(ReliefError::InvalidSitePlan {
                    reason: "parcel id cannot be empty".to_string(),
                });
            }
            if !seen_parcels.insert(parcel.id.as_str()) {
                return Err(ReliefError::DuplicateId {
                    kind: "parcel".to_string(),
                    id: parcel.id.clone(),
                });
            }
            validate_polygon_xz(&parcel.id, &parcel.polygon_xz)?;
            if !parcel.height_range_m[0].is_finite()
                || !parcel.height_range_m[1].is_finite()
                || parcel.height_range_m[0] > parcel.height_range_m[1]
            {
                return Err(ReliefError::InvalidSitePlan {
                    reason: format!(
                        "parcel '{}' has invalid heightRangeM [{}, {}]",
                        parcel.id, parcel.height_range_m[0], parcel.height_range_m[1]
                    ),
                });
            }
            if (parcel.frontage_edge as usize) >= parcel.polygon_xz.len() {
                return Err(ReliefError::InvalidSitePlan {
                    reason: format!(
                        "parcel '{}' frontageEdge {} out of range for {} vertices",
                        parcel.id,
                        parcel.frontage_edge,
                        parcel.polygon_xz.len()
                    ),
                });
            }
        }

        let mut seen_bindings = BTreeSet::new();
        for binding in &self.building_bindings {
            if binding.placement_id.trim().is_empty() || binding.entry_id.trim().is_empty() {
                return Err(ReliefError::InvalidSitePlan {
                    reason: "buildingBinding requires non-empty placementId and entryId"
                        .to_string(),
                });
            }
            if !seen_bindings.insert(binding.placement_id.as_str()) {
                return Err(ReliefError::DuplicateId {
                    kind: "buildingBinding".to_string(),
                    id: binding.placement_id.clone(),
                });
            }
            if !self.parcels.is_empty() && !seen_parcels.contains(binding.parcel_id.as_str()) {
                return Err(ReliefError::InvalidSitePlan {
                    reason: format!(
                        "buildingBinding '{}' references unknown parcelId '{}'",
                        binding.placement_id, binding.parcel_id
                    ),
                });
            }
            if !binding.rotation_deg.is_finite() {
                return Err(ReliefError::InvalidSitePlan {
                    reason: format!(
                        "buildingBinding '{}' has non-finite rotationDeg",
                        binding.placement_id
                    ),
                });
            }
        }

        let mut seen_corridors = BTreeSet::new();
        for corr in &self.view_corridors {
            if corr.id.trim().is_empty() || corr.target_id.trim().is_empty() {
                return Err(ReliefError::InvalidSitePlan {
                    reason: "viewCorridor requires non-empty id and targetId".to_string(),
                });
            }
            if !seen_corridors.insert(corr.id.as_str()) {
                return Err(ReliefError::DuplicateId {
                    kind: "viewCorridor".to_string(),
                    id: corr.id.clone(),
                });
            }
            if !corr.camera.iter().all(|c| c.is_finite())
                || !corr.half_angle_deg.is_finite()
                || corr.half_angle_deg <= 0.0
                || corr.half_angle_deg >= 90.0
                || !corr.clearance_m.is_finite()
                || corr.clearance_m < 0.0
            {
                return Err(ReliefError::InvalidSitePlan {
                    reason: format!("viewCorridor '{}' has invalid camera/angle/clearance", corr.id),
                });
            }
        }

        let mut seen_zones = BTreeSet::new();
        for zone in &self.habitat_zones {
            if zone.id.trim().is_empty() {
                return Err(ReliefError::InvalidSitePlan {
                    reason: "habitatZone id cannot be empty".to_string(),
                });
            }
            if !seen_zones.insert(zone.id.as_str()) {
                return Err(ReliefError::DuplicateId {
                    kind: "habitatZone".to_string(),
                    id: zone.id.clone(),
                });
            }
            validate_polygon_xz(&zone.id, &zone.polygon_xz)?;
            if !zone.dominant_share_01.is_finite() || !(0.0..=1.0).contains(&zone.dominant_share_01) {
                return Err(ReliefError::InvalidSitePlan {
                    reason: format!(
                        "habitatZone '{}' dominantShare01 {} must be finite in [0.0, 1.0]",
                        zone.id, zone.dominant_share_01
                    ),
                });
            }
            if !zone.flower_cap_pct.is_finite() || !(0.0..=100.0).contains(&zone.flower_cap_pct) {
                return Err(ReliefError::InvalidSitePlan {
                    reason: format!(
                        "habitatZone '{}' flowerCapPct {} must be finite in [0.0, 100.0]",
                        zone.id, zone.flower_cap_pct
                    ),
                });
            }
            if let Some(ref dom) = zone.dominant_species {
                if dom.trim().is_empty() {
                    return Err(ReliefError::InvalidSitePlan {
                        reason: format!("habitatZone '{}' has empty dominantSpecies", zone.id),
                    });
                }
            }
            for (pool_name, pool) in [
                ("speciesPool", &zone.species_pool),
                ("understoryPool", &zone.understory_pool),
                ("groundcoverPool", &zone.groundcover_pool),
                ("boulderPool", &zone.boulder_pool),
            ] {
                for entry in pool {
                    if entry.trim().is_empty() {
                        return Err(ReliefError::InvalidSitePlan {
                            reason: format!(
                                "habitatZone '{}' contains empty entry in {pool_name}",
                                zone.id
                            ),
                        });
                    }
                }
            }
            zone.layer_densities.validate(&zone.id)?;
            if let Some(max_y) = zone.max_canopy_elevation_y_m {
                if !max_y.is_finite() {
                    return Err(ReliefError::InvalidSitePlan {
                        reason: format!(
                            "habitatZone '{}' has non-finite maxCanopyElevationYM",
                            zone.id
                        ),
                    });
                }
            }
        }

        Ok(())
    }

    /// Return a cloned site plan whose order-independent collections are canonically sorted by ID.
    pub fn canonicalized(&self) -> Self {
        let mut c = self.clone();
        c.legacy_terrace_cuts.sort_by(|a, b| {
            a.terrace_id
                .cmp(&b.terrace_id)
                .then_with(|| a.replacement_owner.cmp(&b.replacement_owner))
        });
        c.protected_volumes.sort_by(|a, b| a.id.cmp(&b.id));
        c.ridge_splines.sort_by(|a, b| a.id.cmp(&b.id));
        c.watershed_outlets.sort_by(|a, b| a.id.cmp(&b.id));
        c.cliff_edges.sort_by(|a, b| a.id.cmp(&b.id));
        c.road_graph.nodes.sort_by(|a, b| a.id.cmp(&b.id));
        c.road_graph.edges.sort_by(|a, b| a.id.cmp(&b.id));
        c.parcels.sort_by(|a, b| a.id.cmp(&b.id));
        c.building_bindings
            .sort_by(|a, b| a.placement_id.cmp(&b.placement_id));
        c.view_corridors.sort_by(|a, b| a.id.cmp(&b.id));
        c.habitat_zones.sort_by(|a, b| a.id.cmp(&b.id));
        c
    }

    /// Compute an order-invariant canonical SHA-256 digest of this site plan.
    pub fn canonical_digest(&self) -> [u8; 32] {
        let canonical = self.canonicalized();
        let json = serde_json::to_string(&canonical).unwrap_or_default();
        sha256_bytes(json.as_bytes())
    }

    /// Test whether `(x, y, z)` falls inside any protected volume in this plan.
    pub fn is_point_protected(&self, x: f64, y: f64, z: f64) -> bool {
        self.protected_volumes
            .iter()
            .any(|vol| vol.contains_point(x, y, z))
    }

    /// Construct a matching [`TerrainRevision`] sealed with this plan's canonical digest.
    pub fn make_revision(
        &self,
        terrain_edit_revision: u64,
        city_layout_revision: u64,
    ) -> TerrainRevision {
        TerrainRevision {
            generator_version: self.generator_version,
            site_plan_version: self.schema_version,
            terrain_plan_digest: self.canonical_digest(),
            terrain_edit_revision,
            city_layout_revision,
        }
    }
}

// ---------------------------------------------------------------------------
// Wave 1-2 Shared Data Transfer Contracts (050-D .. 050-L)
// ---------------------------------------------------------------------------

/// Macro landform sample returned by `050-D` (`sample_macro`).
#[derive(Debug, Clone, Copy, PartialEq, Default, Serialize, Deserialize)]
pub struct MacroSample {
    pub elevation: f64,
    pub ridge_weight: f32,
    pub cliff_mask: f32,
    pub lithology: LithologyId,
    pub fault_offset: f32,
    pub strata_phase: f32,
    pub slope_2m: f32,
    pub slope_6m: f32,
    pub wetness: f32,
    pub boundary_mode: BoundaryMode,
}

impl MacroSample {
    #[inline]
    pub fn elevation_q(&self) -> Result<Q, ReliefError> {
        meters_to_q(self.elevation)
    }
}

/// Per-cell watershed hydrology sample extracted from [`BasinTile`].
#[derive(Debug, Clone, Copy, PartialEq, Default, Serialize, Deserialize)]
pub struct BasinCell {
    pub flow_dir: u8,
    pub flow_accum: f32,
    pub channel_depth_m: f32,
    pub waterfall_drop_m: f32,
    pub wetness: f32,
}

/// Fixed cross-tile boundary elevation/discharge constraint for `050-E` (`solve_basin`).
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct BasinBoundary {
    pub id: String,
    pub cell_x: i64,
    pub cell_z: i64,
    pub elevation_m: f64,
    pub inflow_accum: f32,
    pub is_outlet: bool,
}

/// Detected natural waterfall drop lip and plunge pool location in [`BasinTile`].
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct WaterfallDrop {
    pub cell_x: i64,
    pub cell_z: i64,
    pub lip_y_q: Q,
    pub pool_y_q: Q,
    pub drop_m: f32,
    pub flow_accum: f32,
}

/// Regional watershed tile solved by `050-E` (`solve_basin`).
#[derive(Debug, Clone, PartialEq, Default, Serialize, Deserialize)]
pub struct BasinTile {
    pub tile_x: i64,
    pub tile_z: i64,
    pub width: u32,
    pub height: u32,
    pub cell_size_m: f32,
    /// D8 flow direction per cell (`0..=7`, `255` = outlet/sink).
    pub flow_dir: Vec<u8>,
    /// Normalized contributing catchment area per cell.
    pub flow_accum: Vec<f32>,
    /// Carved channel incision depth in meters per cell.
    pub channel_depth_m: Vec<f32>,
    /// Waterfall drop height in meters per cell (`0.0` where no drop exists).
    pub waterfall_drop_m: Vec<f32>,
    /// Riparian/soil wetness in `[0.0, 1.0]` per cell.
    pub wetness: Vec<f32>,
    pub outlets: Vec<BasinBoundary>,
    pub waterfalls: Vec<WaterfallDrop>,
}

impl BasinTile {
    /// Allocate a zero-initialized `BasinTile` for `width x height` cells.
    pub fn new(
        tile_x: i64,
        tile_z: i64,
        width: u32,
        height: u32,
        cell_size_m: f32,
    ) -> Result<Self, ReliefError> {
        if width == 0 || height == 0 {
            return Err(ReliefError::InvalidTileSize { tile_cells: 0 });
        }
        if !cell_size_m.is_finite() || cell_size_m <= 0.0 {
            return Err(ReliefError::InvalidCellSize {
                cell_size_m: format!("{cell_size_m}"),
            });
        }
        let len = (width as usize)
            .checked_mul(height as usize)
            .ok_or(ReliefError::CoordinateOverflow)?;
        Ok(Self {
            tile_x,
            tile_z,
            width,
            height,
            cell_size_m,
            flow_dir: vec![255; len],
            flow_accum: vec![0.0; len],
            channel_depth_m: vec![0.0; len],
            waterfall_drop_m: vec![0.0; len],
            wetness: vec![0.0; len],
            outlets: Vec::new(),
            waterfalls: Vec::new(),
        })
    }

    #[inline]
    pub fn cell_index(&self, local_x: u32, local_z: u32) -> Option<usize> {
        if local_x < self.width && local_z < self.height {
            Some((local_z as usize) * (self.width as usize) + (local_x as usize))
        } else {
            None
        }
    }

    pub fn cell_at(&self, local_x: u32, local_z: u32) -> Option<BasinCell> {
        let i = self.cell_index(local_x, local_z)?;
        Some(BasinCell {
            flow_dir: *self.flow_dir.get(i)?,
            flow_accum: *self.flow_accum.get(i)?,
            channel_depth_m: *self.channel_depth_m.get(i)?,
            waterfall_drop_m: *self.waterfall_drop_m.get(i)?,
            wetness: *self.wetness.get(i)?,
        })
    }
}

/// Solved micro-terrace parcel output produced by `050-F` (`solve_parcels`).
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct SolvedParcel {
    pub parcel_id: String,
    pub polygon_xz: Vec<[f64; 2]>,
    pub elevation_q: Q,
    pub terrace_tier: u8,
    pub frontage_edge: u32,
    pub foundation_rule: FoundationRuleSpec,
    /// Net earthwork volume in cubic meters (`cut_m3 + fill_m3`).
    pub cut_fill_m3: f64,
    pub cut_m3: f64,
    pub fill_m3: f64,
    pub entrance_xyz_q: [Q; 3],
    pub locked: bool,
    pub owner_id: u32,
}

/// Complete parcel grading output produced by `050-F` (`solve_parcels`).
#[derive(Debug, Clone, PartialEq, Default, Serialize, Deserialize)]
pub struct ParcelSolution {
    pub revision: TerrainRevision,
    pub parcels: Vec<SolvedParcel>,
    pub rejected_parcel_ids: Vec<String>,
    pub total_cut_m3: f64,
    pub total_fill_m3: f64,
    pub frontage_coverage_01: f32,
}

/// Climbing street and staircase classification (Section 4.4).
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Default, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum StreetKind {
    MainAxis,
    #[default]
    NormalStreet,
    SteepStreet,
    StairStreet,
    SwitchbackBridge,
}

impl StreetKind {
    /// Classify a street segment by horizontal grade `|dy| / horizontal_dist` (Section 4.4).
    pub fn classify_by_grade(grade: f64, is_main_axis: bool) -> Self {
        if is_main_axis {
            return Self::MainAxis;
        }
        let g = grade.abs();
        if g <= 0.08 {
            Self::NormalStreet
        } else if g <= 0.15 {
            Self::SteepStreet
        } else if g <= 0.50 {
            Self::StairStreet
        } else {
            Self::SwitchbackBridge
        }
    }

    /// Carts/wagons may traverse roads, steep streets, and switchback ramps, but never stairs.
    #[inline]
    pub const fn allows_cart(self) -> bool {
        !matches!(self, Self::StairStreet)
    }
}

/// Hard staircase flight geometry contract (`0.1875 m` riser, `0.375 m` tread,
/// max `16` risers, landing `>= 2.0 m`) (Section 4.4).
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub struct StairFlightSpec {
    pub riser_q: Q,
    pub tread_q: Q,
    pub riser_count: u16,
    pub landing_depth_q: Q,
    pub transition_curb_q: Q,
}

impl StairFlightSpec {
    /// Build a standard contract-compliant stair flight with `riser_count` in `1..=16`.
    pub fn standard(riser_count: u16) -> Result<Self, ReliefError> {
        let spec = Self {
            riser_q: STAIR_RISER_Q,
            tread_q: STAIR_TREAD_Q,
            riser_count,
            landing_depth_q: STAIR_LANDING_MIN_Q,
            transition_curb_q: Q::ZERO,
        };
        spec.validate()?;
        Ok(spec)
    }

    /// Validate all hard staircase safety invariants from `site_plan_metrics.json`.
    pub fn validate(&self) -> Result<(), ReliefError> {
        if self.riser_q != STAIR_RISER_Q {
            return Err(ReliefError::InvalidStairFlight {
                reason: format!(
                    "riser_q must be {} (0.1875m), got {}",
                    STAIR_RISER_Q.0, self.riser_q.0
                ),
            });
        }
        if self.tread_q != STAIR_TREAD_Q {
            return Err(ReliefError::InvalidStairFlight {
                reason: format!(
                    "tread_q must be {} (0.375m), got {}",
                    STAIR_TREAD_Q.0, self.tread_q.0
                ),
            });
        }
        if self.riser_count == 0 || self.riser_count > STAIR_MAX_RISERS {
            return Err(ReliefError::InvalidStairFlight {
                reason: format!(
                    "riser_count must be in 1..={}, got {}",
                    STAIR_MAX_RISERS, self.riser_count
                ),
            });
        }
        if self.landing_depth_q < STAIR_LANDING_MIN_Q {
            return Err(ReliefError::InvalidStairFlight {
                reason: format!(
                    "landing_depth_q {} is below minimum {} (2.0m)",
                    self.landing_depth_q.0, STAIR_LANDING_MIN_Q.0
                ),
            });
        }
        if self.transition_curb_q.0 < 0 || self.transition_curb_q > PARCEL_QUANT_STEP_Q {
            return Err(ReliefError::InvalidStairFlight {
                reason: format!(
                    "transition_curb_q {} must be in 0..={} (0.125m)",
                    self.transition_curb_q.0, PARCEL_QUANT_STEP_Q.0
                ),
            });
        }
        Ok(())
    }

    #[inline]
    pub fn total_rise_q(&self) -> Q {
        Q(self.riser_q.0 * i64::from(self.riser_count) + self.transition_curb_q.0)
    }

    #[inline]
    pub fn total_run_q(&self) -> Q {
        Q(self.tread_q.0 * i64::from(self.riser_count) + self.landing_depth_q.0)
    }

    #[inline]
    pub fn slope_deg(&self) -> f64 {
        (self.riser_q.to_meters() / self.tread_q.to_meters())
            .atan()
            .to_degrees()
    }
}

/// Multi-layer street navigation node carrying its independent vertical `span_id` and `layer`.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct StreetNode {
    pub id: String,
    pub position_q: [Q; 3],
    pub span_id: u64,
    pub layer: i8,
    pub tier: u8,
    pub is_landing: bool,
}

/// Solved street, stair, or bridge edge produced by `050-G` (`solve_streets`).
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct StreetEdge {
    pub id: String,
    pub from_node: String,
    pub to_node: String,
    pub kind: StreetKind,
    pub width_q: Q,
    pub horizontal_length_m: f64,
    pub elevation_delta_m: f64,
    pub grade: f64,
    pub layer: i8,
    pub allows_pedestrian: bool,
    pub allows_cart: bool,
    pub clearance_above_q: Q,
    pub waypoints_q: Vec<[Q; 3]>,
    pub stair_flights: Vec<StairFlightSpec>,
    pub owner_id: u32,
}

impl StreetEdge {
    /// Compute `(horizontal_dist_m, signed_delta_y_m, grade)` using actual horizontal distance.
    pub fn compute_grade(from_q: [Q; 3], to_q: [Q; 3]) -> (f64, f64, f64) {
        let dx = to_q[0].to_meters() - from_q[0].to_meters();
        let dy = to_q[1].to_meters() - from_q[1].to_meters();
        let dz = to_q[2].to_meters() - from_q[2].to_meters();
        let horiz = (dx * dx + dz * dz).sqrt();
        let grade = if horiz > 1e-9 {
            dy.abs() / horiz
        } else if dy.abs() > 1e-9 {
            f64::INFINITY
        } else {
            0.0
        };
        (horiz, dy, grade)
    }
}

/// Multi-layer street and pedestrian/cart navigation graph produced by `050-G`.
#[derive(Debug, Clone, PartialEq, Default, Serialize, Deserialize)]
pub struct StreetGraph {
    pub revision: TerrainRevision,
    pub nodes: Vec<StreetNode>,
    pub edges: Vec<StreetEdge>,
}

/// Ecological foliage/rock scatter strata with independent deterministic RNG channels (Section 3.4).
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum HabitatLayer {
    CanopyTree,
    Sapling,
    Shrub,
    GrassClump,
    Boulder,
    Wildflower,
}

impl HabitatLayer {
    /// Distinct deterministic channel salt guaranteeing zero cross-layer hash coupling.
    #[inline]
    pub const fn channel_salt(self) -> u64 {
        match self {
            Self::CanopyTree => 0x51a7_c001_0000_0001,
            Self::Sapling => 0x51a7_c001_0000_0002,
            Self::Shrub => 0x51a7_c001_0000_0003,
            Self::GrassClump => 0x51a7_c001_0000_0004,
            Self::Boulder => 0x51a7_c001_0000_0005,
            Self::Wildflower => 0x51a7_c001_0000_0006,
        }
    }
}

/// Authoritative, LOD-independent habitat scatter instance produced by `050-H`.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct HabitatInstance {
    pub instance_id: u64,
    pub layer: HabitatLayer,
    pub entry_id: String,
    pub position_q: [Q; 3],
    pub span_id: u64,
    pub yaw_rad: f32,
    pub scale: f32,
    pub ground_slope_rad: f32,
    pub soil_depth_m: f32,
}

/// Per-tile habitat scatter packet produced by `050-H` (`sample_habitat`).
#[derive(Debug, Clone, PartialEq, Default, Serialize, Deserialize)]
pub struct HabitatTile {
    pub tile_x: i64,
    pub tile_z: i64,
    pub tile_size_m: f32,
    pub revision: TerrainRevision,
    pub instances: Vec<HabitatInstance>,
}

impl HabitatTile {
    /// Sort instances deterministically by `(layer, instance_id)`.
    pub fn sort_canonical(&mut self) {
        self.instances
            .sort_by(|a, b| a.layer.cmp(&b.layer).then_with(|| a.instance_id.cmp(&b.instance_id)));
    }
}

/// Adaptive foundation/plinth structural classification by local drop depth (Section 4.3).
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum PlinthKind {
    /// `0..=0.5 m`: ashlar base plinth and coping stones.
    LowPlinth,
    /// `0.5..=2.0 m`: stepped masonry skirt and short doorstep stairs.
    MasonrySkirt,
    /// `2.0..=5.0 m`: semi-basement room with light wells and stone columns.
    SemiBasement,
    /// `5.0..=10.0 m`: vaulted piers, buttresses, and drainage culverts.
    VaultedPiers,
    /// `> 10.0 m` without explicit cliff/bridge abutment design: returned to parcel solver.
    Rejected,
}

impl PlinthKind {
    /// Classify a building foundation from its maximum support depth `max_depth_q`.
    pub fn classify_depth_q(max_depth_q: Q, explicit_cliff_design: bool) -> Self {
        let d = max_depth_q.0;
        if d <= 1_000 {
            Self::LowPlinth
        } else if d <= 4_000 {
            Self::MasonrySkirt
        } else if d <= 10_000 {
            Self::SemiBasement
        } else if d <= PLINTH_REJECT_DEPTH_Q.0 || explicit_cliff_design {
            Self::VaultedPiers
        } else {
            Self::Rejected
        }
    }
}

/// Per-sample perimeter footing height along a rotated building footprint.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub struct WallFootingSample {
    pub x_q: Q,
    pub z_q: Q,
    pub support_y_q: Q,
    pub footing_base_q: Q,
    pub depth_q: Q,
}

/// Adaptive building foundation/plinth solution produced by `050-K` (`solve_plinth`).
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct PlinthSolution {
    pub placement_id: String,
    pub parcel_id: String,
    pub kind: PlinthKind,
    pub floor_y_q: Q,
    pub base_y_q: Q,
    pub max_depth_q: Q,
    pub max_gap_q: Q,
    pub wall_footings: Vec<WallFootingSample>,
    pub door_threshold_q: [Q; 3],
    pub has_semi_basement_opening: bool,
    pub rejection_reason: Option<String>,
    pub owner_id: u32,
}

/// Retaining wall masonry run following terrain contours produced by `050-K` (`build_retaining_runs`).
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct RetainingWallRun {
    pub id: String,
    pub mode: BoundaryMode,
    pub points_xz_q: Vec<[Q; 2]>,
    pub top_y_q: Vec<Q>,
    pub base_y_q: Vec<Q>,
    pub thickness_q: Q,
    pub material: ReliefMaterialId,
    pub has_buttresses: bool,
    pub drain_weep_interval_m: f32,
    pub owner_id: u32,
}

/// Semantic surface material sample packed into `CUSTOM0`/`CUSTOM1` shader channels by `050-L`.
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
pub struct SurfaceMaterialSample {
    pub lithology: LithologyId,
    pub wetness: f32,
    pub macro_slope_rad: f32,
    pub soil_depth_m: f32,
    pub exposure: f32,
    pub curvature: f32,
    pub strata_phase: f32,
    pub weights: [f32; 4],
    pub custom0: [f32; 4],
    pub custom1: [f32; 4],
}

impl Default for SurfaceMaterialSample {
    fn default() -> Self {
        Self {
            lithology: LithologyId::Limestone,
            wetness: 0.0,
            macro_slope_rad: 0.0,
            soil_depth_m: 0.5,
            exposure: 0.0,
            curvature: 0.0,
            strata_phase: 0.0,
            weights: [1.0, 0.0, 0.0, 0.0],
            custom0: [0.0; 4],
            custom1: [0.0; 4],
        }
    }
}

impl SurfaceMaterialSample {
    /// Normalize `weights` so non-negative components sum to `1.0`.
    pub fn normalize_weights(&mut self) {
        let mut sum = 0.0_f32;
        for w in &mut self.weights {
            if !w.is_finite() || *w < 0.0 {
                *w = 0.0;
            }
            sum += *w;
        }
        if sum > 1e-6 {
            for w in &mut self.weights {
                *w /= sum;
            }
        } else {
            self.weights = [1.0, 0.0, 0.0, 0.0];
        }
    }

    /// Return `true` iff all values are finite and `weights` are non-negative and normalized.
    pub fn is_valid(&self) -> bool {
        let scalars_ok = self.wetness.is_finite()
            && self.macro_slope_rad.is_finite()
            && self.soil_depth_m.is_finite()
            && self.soil_depth_m >= 0.0
            && self.exposure.is_finite()
            && self.curvature.is_finite()
            && self.strata_phase.is_finite();
        let channels_ok = self.custom0.iter().all(|v| v.is_finite())
            && self.custom1.iter().all(|v| v.is_finite());
        let weights_ok = self.weights.iter().all(|v| v.is_finite() && *v >= 0.0);
        let sum: f32 = self.weights.iter().sum();
        scalars_ok && channels_ok && weights_ok && (sum - 1.0).abs() <= 1e-3
    }
}

/// Authoritative chunk visual mesh + collision triangle packet produced by `050-J` (`mesh_tile`).
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct MeshPacket {
    pub positions: Vec<[f32; 3]>,
    pub normals: Vec<[f32; 3]>,
    pub uvs: Vec<[f32; 2]>,
    pub colors: Vec<[f32; 4]>,
    pub custom0: Vec<[f32; 4]>,
    pub custom1: Vec<[f32; 4]>,
    pub indices: Vec<u32>,
    pub collider_tris: Vec<[f32; 3]>,
    pub revision: TerrainRevision,
    pub lod: u8,
    pub tile_coords: [i64; 2],
    #[serde(with = "hex_digest32")]
    pub digest: [u8; 32],
}

impl MeshPacket {
    /// Construct an empty mesh packet for a tile/LOD and seal its digest.
    pub fn empty(tile_coords: [i64; 2], lod: u8, revision: TerrainRevision) -> Self {
        let mut pkt = Self {
            positions: Vec::new(),
            normals: Vec::new(),
            uvs: Vec::new(),
            colors: Vec::new(),
            custom0: Vec::new(),
            custom1: Vec::new(),
            indices: Vec::new(),
            collider_tris: Vec::new(),
            revision,
            lod,
            tile_coords,
            digest: [0u8; 32],
        };
        pkt.seal();
        pkt
    }

    /// Compute canonical SHA-256 over revision, LOD, tile coordinates, vertex attributes,
    /// index buffer, and collision triangles (normalizing `-0.0` to `+0.0`).
    pub fn compute_digest(&self) -> [u8; 32] {
        let mut h = Sha256::new();
        h.update(b"SEED_MESHPACKET_V5");
        h.update(&self.revision.canonical_digest());
        h.update(&[self.lod]);
        h.update(&self.tile_coords[0].to_le_bytes());
        h.update(&self.tile_coords[1].to_le_bytes());

        let hash_f32_3 = |h: &mut Sha256, slice: &[[f32; 3]]| {
            h.update(&(slice.len() as u64).to_le_bytes());
            for v in slice {
                for &c in v {
                    h.update(&canonical_f32_bits(c).to_le_bytes());
                }
            }
        };
        let hash_f32_2 = |h: &mut Sha256, slice: &[[f32; 2]]| {
            h.update(&(slice.len() as u64).to_le_bytes());
            for v in slice {
                for &c in v {
                    h.update(&canonical_f32_bits(c).to_le_bytes());
                }
            }
        };
        let hash_f32_4 = |h: &mut Sha256, slice: &[[f32; 4]]| {
            h.update(&(slice.len() as u64).to_le_bytes());
            for v in slice {
                for &c in v {
                    h.update(&canonical_f32_bits(c).to_le_bytes());
                }
            }
        };

        hash_f32_3(&mut h, &self.positions);
        hash_f32_3(&mut h, &self.normals);
        hash_f32_2(&mut h, &self.uvs);
        hash_f32_4(&mut h, &self.colors);
        hash_f32_4(&mut h, &self.custom0);
        hash_f32_4(&mut h, &self.custom1);

        h.update(&(self.indices.len() as u64).to_le_bytes());
        for &idx in &self.indices {
            h.update(&idx.to_le_bytes());
        }
        hash_f32_3(&mut h, &self.collider_tris);
        h.finalize()
    }

    /// Recompute and write `self.digest`.
    pub fn seal(&mut self) {
        self.digest = self.compute_digest();
    }

    /// Verify that `self.digest` matches the canonical SHA-256 of the mesh contents.
    pub fn verify_digest(&self) -> Result<(), ReliefError> {
        let computed = self.compute_digest();
        if computed != self.digest {
            return Err(ReliefError::DigestMismatch {
                expected: digest_to_hex(&self.digest),
                actual: digest_to_hex(&computed),
            });
        }
        Ok(())
    }

    /// Validate parallel vertex arrays, finite coordinates, index bounds, and triangle multiples.
    pub fn validate_geometry(&self) -> Result<(), ReliefError> {
        let vcount = self.positions.len();
        if self.normals.len() != vcount
            || self.uvs.len() != vcount
            || self.colors.len() != vcount
            || self.custom0.len() != vcount
            || self.custom1.len() != vcount
        {
            return Err(ReliefError::InvalidMeshGeometry {
                reason: format!(
                    "vertex attribute array lengths mismatch (positions={vcount}, normals={}, uvs={}, colors={}, custom0={}, custom1={})",
                    self.normals.len(),
                    self.uvs.len(),
                    self.colors.len(),
                    self.custom0.len(),
                    self.custom1.len()
                ),
            });
        }
        if self.indices.len() % 3 != 0 {
            return Err(ReliefError::InvalidMeshGeometry {
                reason: format!("indices length {} is not a multiple of 3", self.indices.len()),
            });
        }
        if self.collider_tris.len() % 3 != 0 {
            return Err(ReliefError::InvalidMeshGeometry {
                reason: format!(
                    "collider_tris length {} is not a multiple of 3",
                    self.collider_tris.len()
                ),
            });
        }
        for &idx in &self.indices {
            if (idx as usize) >= vcount {
                return Err(ReliefError::InvalidMeshGeometry {
                    reason: format!("index {idx} out of bounds for {vcount} vertices"),
                });
            }
        }
        for p in &self.positions {
            if !p.iter().all(|c| c.is_finite()) {
                return Err(ReliefError::InvalidMeshGeometry {
                    reason: "non-finite vertex position".to_string(),
                });
            }
        }
        for n in &self.normals {
            if !n.iter().all(|c| c.is_finite()) {
                return Err(ReliefError::InvalidMeshGeometry {
                    reason: "non-finite vertex normal".to_string(),
                });
            }
        }
        for t in &self.collider_tris {
            if !t.iter().all(|c| c.is_finite()) {
                return Err(ReliefError::InvalidMeshGeometry {
                    reason: "non-finite collider vertex".to_string(),
                });
            }
        }
        Ok(())
    }

    #[inline]
    pub fn digest_hex(&self) -> String {
        digest_to_hex(&self.digest)
    }
}

// ---------------------------------------------------------------------------
// 2D Computational Geometry Helpers (Polygons & Containment)
// ---------------------------------------------------------------------------

/// Signed area of a 2D polygon in XZ using the shoelace formula.
pub fn polygon_signed_area_xz(poly: &[[f64; 2]]) -> f64 {
    if poly.len() < 3 {
        return 0.0;
    }
    let mut sum = 0.0;
    let n = poly.len();
    for i in 0..n {
        let a = poly[i];
        let b = poly[(i + 1) % n];
        sum += a[0] * b[1] - b[0] * a[1];
    }
    0.5 * sum
}

/// Validate that `poly` has >= 3 finite vertices, non-zero area, no consecutive duplicates,
/// and no self-intersecting edges.
pub fn validate_polygon_xz(id: &str, poly: &[[f64; 2]]) -> Result<(), ReliefError> {
    if poly.len() < 3 {
        return Err(ReliefError::InvalidPolygon {
            id: id.to_string(),
            reason: format!("requires >= 3 vertices, got {}", poly.len()),
        });
    }
    for p in poly {
        if !p[0].is_finite() || !p[1].is_finite() {
            return Err(ReliefError::InvalidPolygon {
                id: id.to_string(),
                reason: "contains non-finite vertex".to_string(),
            });
        }
    }
    let n = poly.len();
    for i in 0..n {
        let a = poly[i];
        let b = poly[(i + 1) % n];
        let dx = b[0] - a[0];
        let dz = b[1] - a[1];
        if (dx * dx + dz * dz) <= 1e-12 {
            return Err(ReliefError::InvalidPolygon {
                id: id.to_string(),
                reason: format!("zero-length edge at vertex {i}"),
            });
        }
    }
    if polygon_signed_area_xz(poly).abs() <= 1e-6 {
        return Err(ReliefError::InvalidPolygon {
            id: id.to_string(),
            reason: "degenerate zero-area polygon".to_string(),
        });
    }
    if polygon_is_self_intersecting(poly) {
        return Err(ReliefError::InvalidPolygon {
            id: id.to_string(),
            reason: "self-intersecting polygon edges".to_string(),
        });
    }
    Ok(())
}

/// Return `true` iff any two non-adjacent edges of `poly` intersect.
pub fn polygon_is_self_intersecting(poly: &[[f64; 2]]) -> bool {
    let n = poly.len();
    if n < 4 {
        return false;
    }
    for i in 0..n {
        let a1 = poly[i];
        let a2 = poly[(i + 1) % n];
        for j in (i + 1)..n {
            // Skip adjacent edges (including wrap-around edge 0 and n-1).
            if j == i + 1 || (i == 0 && j == n - 1) {
                continue;
            }
            let b1 = poly[j];
            let b2 = poly[(j + 1) % n];
            if segments_intersect_2d(a1, a2, b1, b2) {
                return true;
            }
        }
    }
    false
}

fn orient_2d(a: [f64; 2], b: [f64; 2], c: [f64; 2]) -> f64 {
    (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])
}

fn on_segment_2d(a: [f64; 2], b: [f64; 2], p: [f64; 2]) -> bool {
    let eps = 1e-9;
    p[0] >= a[0].min(b[0]) - eps
        && p[0] <= a[0].max(b[0]) + eps
        && p[1] >= a[1].min(b[1]) - eps
        && p[1] <= a[1].max(b[1]) + eps
}

fn segments_intersect_2d(a1: [f64; 2], a2: [f64; 2], b1: [f64; 2], b2: [f64; 2]) -> bool {
    let eps = 1e-9;
    let o1 = orient_2d(a1, a2, b1);
    let o2 = orient_2d(a1, a2, b2);
    let o3 = orient_2d(b1, b2, a1);
    let o4 = orient_2d(b1, b2, a2);

    if (o1 > eps && o2 < -eps || o1 < -eps && o2 > eps)
        && (o3 > eps && o4 < -eps || o3 < -eps && o4 > eps)
    {
        return true;
    }
    if o1.abs() <= eps && on_segment_2d(a1, a2, b1) {
        return true;
    }
    if o2.abs() <= eps && on_segment_2d(a1, a2, b2) {
        return true;
    }
    if o3.abs() <= eps && on_segment_2d(b1, b2, a1) {
        return true;
    }
    if o4.abs() <= eps && on_segment_2d(b1, b2, a2) {
        return true;
    }
    false
}

/// Minimum Euclidean distance from 2D point `p` to line segment `a..b`.
pub fn point_to_segment_distance_2d(p: [f64; 2], a: [f64; 2], b: [f64; 2]) -> f64 {
    let vx = b[0] - a[0];
    let vz = b[1] - a[1];
    let wx = p[0] - a[0];
    let wz = p[1] - a[1];
    let len_sq = vx * vx + vz * vz;
    if len_sq <= 1e-18 {
        return (wx * wx + wz * wz).sqrt();
    }
    let t = ((wx * vx + wz * vz) / len_sq).clamp(0.0, 1.0);
    let proj_x = a[0] + t * vx;
    let proj_z = a[1] + t * vz;
    let dx = p[0] - proj_x;
    let dz = p[1] - proj_z;
    (dx * dx + dz * dz).sqrt()
}

/// Ray-casting point-in-polygon test in XZ (including exact boundary).
pub fn point_in_polygon_xz(x: f64, z: f64, poly: &[[f64; 2]]) -> bool {
    let n = poly.len();
    if n < 3 {
        return false;
    }
    let mut inside = false;
    let mut j = n - 1;
    for i in 0..n {
        let a = poly[j];
        let b = poly[i];
        if point_to_segment_distance_2d([x, z], a, b) <= 1e-9 {
            return true;
        }
        let intersects = ((b[1] > z) != (a[1] > z))
            && (x < (a[0] - b[0]) * (z - b[1]) / (a[1] - b[1]) + b[0]);
        if intersects {
            inside = !inside;
        }
        j = i;
    }
    inside
}

/// Euclidean distance from `(x, z)` to `poly` (`0.0` if inside or on the boundary).
pub fn point_to_polygon_distance_xz(x: f64, z: f64, poly: &[[f64; 2]]) -> f64 {
    if poly.len() < 3 {
        return f64::INFINITY;
    }
    if point_in_polygon_xz(x, z, poly) {
        return 0.0;
    }
    let mut min_d = f64::INFINITY;
    let n = poly.len();
    for i in 0..n {
        let d = point_to_segment_distance_2d([x, z], poly[i], poly[(i + 1) % n]);
        if d < min_d {
            min_d = d;
        }
    }
    min_d
}

// ---------------------------------------------------------------------------
// Deterministic Pure-Rust SHA-256 & Hex Digest Serde
// ---------------------------------------------------------------------------

#[inline]
fn canonical_f32_bits(v: f32) -> u32 {
    if v == 0.0 {
        0.0_f32.to_bits()
    } else {
        v.to_bits()
    }
}

/// Incremental pure-Rust FIPS 180-4 SHA-256 hasher (zero external crate dependencies).
#[derive(Clone)]
pub struct Sha256 {
    state: [u32; 8],
    block: [u8; 64],
    block_len: usize,
    total_len: u64,
}

impl Default for Sha256 {
    fn default() -> Self {
        Self::new()
    }
}

impl Sha256 {
    const H0: [u32; 8] = [
        0x6a09_e667, 0xbb67_ae85, 0x3c6e_f372, 0xa54f_f53a,
        0x510e_527f, 0x9b05_688c, 0x1f83_d9ab, 0x5be0_cd19,
    ];

    const K: [u32; 64] = [
        0x428a_2f98, 0x7137_4491, 0xb5c0_fbcf, 0xe9b5_dba5,
        0x3956_c25b, 0x59f1_11f1, 0x923f_82a4, 0xab1c_5ed5,
        0xd807_aa98, 0x1283_5b01, 0x2431_85be, 0x550c_7dc3,
        0x72be_5d74, 0x80de_b1fe, 0x9bdc_06a7, 0xc19b_f174,
        0xe49b_69c1, 0xefbe_4786, 0x0fc1_9dc6, 0x240c_a1cc,
        0x2de9_2c6f, 0x4a74_84aa, 0x5cb0_a9dc, 0x76f9_88da,
        0x983e_5152, 0xa831_c66d, 0xb003_27c8, 0xbf59_7fc7,
        0xc6e0_0bf3, 0xd5a7_9147, 0x06ca_6351, 0x1429_2967,
        0x27b7_0a85, 0x2e1b_2138, 0x4d2c_6dfc, 0x5338_0d13,
        0x650a_7354, 0x766a_0abb, 0x81c2_c92e, 0x9272_2c85,
        0xa2bf_e8a1, 0xa81a_664b, 0xc24b_8b70, 0xc76c_51a3,
        0xd192_e819, 0xd699_0624, 0xf40e_3585, 0x106a_a070,
        0x19a4_c116, 0x1e37_6c08, 0x2748_774c, 0x34b0_bcb5,
        0x391c_0cb3, 0x4ed8_aa4a, 0x5b9c_ca4f, 0x682e_6ff3,
        0x748f_82ee, 0x78a5_636f, 0x84c8_7814, 0x8cc7_0208,
        0x90be_fffa, 0xa450_6ceb, 0xbef9_a3f7, 0xc671_78f2,
    ];

    #[inline]
    pub const fn new() -> Self {
        Self {
            state: Self::H0,
            block: [0u8; 64],
            block_len: 0,
            total_len: 0,
        }
    }

    pub fn update(&mut self, mut data: &[u8]) {
        self.total_len = self.total_len.wrapping_add(data.len() as u64);
        if self.block_len > 0 {
            let need = 64 - self.block_len;
            if data.len() < need {
                self.block[self.block_len..self.block_len + data.len()].copy_from_slice(data);
                self.block_len += data.len();
                return;
            }
            self.block[self.block_len..64].copy_from_slice(&data[..need]);
            let blk = self.block;
            self.compress(&blk);
            self.block_len = 0;
            data = &data[need..];
        }
        while data.len() >= 64 {
            let mut blk = [0u8; 64];
            blk.copy_from_slice(&data[..64]);
            self.compress(&blk);
            data = &data[64..];
        }
        if !data.is_empty() {
            self.block[..data.len()].copy_from_slice(data);
            self.block_len = data.len();
        }
    }

    pub fn finalize(mut self) -> [u8; 32] {
        let bit_len = self.total_len.wrapping_mul(8);
        self.block[self.block_len] = 0x80;
        self.block_len += 1;

        if self.block_len > 56 {
            for b in &mut self.block[self.block_len..64] {
                *b = 0;
            }
            let blk = self.block;
            self.compress(&blk);
            self.block = [0u8; 64];
            self.block_len = 0;
        } else {
            for b in &mut self.block[self.block_len..56] {
                *b = 0;
            }
        }
        self.block[56..64].copy_from_slice(&bit_len.to_be_bytes());
        let blk = self.block;
        self.compress(&blk);

        let mut out = [0u8; 32];
        for (i, word) in self.state.iter().enumerate() {
            out[i * 4..i * 4 + 4].copy_from_slice(&word.to_be_bytes());
        }
        out
    }

    fn compress(&mut self, block: &[u8; 64]) {
        let mut w = [0u32; 64];
        for (i, chunk) in block.chunks_exact(4).enumerate() {
            w[i] = u32::from_be_bytes([chunk[0], chunk[1], chunk[2], chunk[3]]);
        }
        for i in 16..64 {
            let s0 = w[i - 15].rotate_right(7) ^ w[i - 15].rotate_right(18) ^ (w[i - 15] >> 3);
            let s1 = w[i - 2].rotate_right(17) ^ w[i - 2].rotate_right(19) ^ (w[i - 2] >> 10);
            w[i] = w[i - 16]
                .wrapping_add(s0)
                .wrapping_add(w[i - 7])
                .wrapping_add(s1);
        }

        let [mut a, mut b, mut c, mut d, mut e, mut f, mut g, mut h] = self.state;
        for i in 0..64 {
            let s1 = e.rotate_right(6) ^ e.rotate_right(11) ^ e.rotate_right(25);
            let ch = (e & f) ^ ((!e) & g);
            let temp1 = h
                .wrapping_add(s1)
                .wrapping_add(ch)
                .wrapping_add(Self::K[i])
                .wrapping_add(w[i]);
            let s0 = a.rotate_right(2) ^ a.rotate_right(13) ^ a.rotate_right(22);
            let maj = (a & b) ^ (a & c) ^ (b & c);
            let temp2 = s0.wrapping_add(maj);

            h = g;
            g = f;
            f = e;
            e = d.wrapping_add(temp1);
            d = c;
            c = b;
            b = a;
            a = temp1.wrapping_add(temp2);
        }

        self.state[0] = self.state[0].wrapping_add(a);
        self.state[1] = self.state[1].wrapping_add(b);
        self.state[2] = self.state[2].wrapping_add(c);
        self.state[3] = self.state[3].wrapping_add(d);
        self.state[4] = self.state[4].wrapping_add(e);
        self.state[5] = self.state[5].wrapping_add(f);
        self.state[6] = self.state[6].wrapping_add(g);
        self.state[7] = self.state[7].wrapping_add(h);
    }
}

/// Compute raw 32-byte FIPS 180-4 SHA-256 digest.
pub fn sha256_bytes(data: &[u8]) -> [u8; 32] {
    let mut hasher = Sha256::new();
    hasher.update(data);
    hasher.finalize()
}

/// Encode a 32-byte digest into a 64-character lowercase hexadecimal string.
pub fn digest_to_hex(digest: &[u8; 32]) -> String {
    const HEX: &[u8; 16] = b"0123456789abcdef";
    let mut out = String::with_capacity(64);
    for &b in digest {
        out.push(HEX[(b >> 4) as usize] as char);
        out.push(HEX[(b & 0x0f) as usize] as char);
    }
    out
}

/// Decode a 64-character hexadecimal string into a 32-byte digest.
pub fn hex_to_digest(hex: &str) -> Result<[u8; 32], ReliefError> {
    let trimmed = hex.trim();
    if trimmed.len() != 64 {
        return Err(ReliefError::InvalidHexDigest {
            reason: format!("expected 64 hex characters, got {}", trimmed.len()),
        });
    }
    let bytes = trimmed.as_bytes();
    let decode_nibble = |c: u8| -> Result<u8, ReliefError> {
        match c {
            b'0'..=b'9' => Ok(c - b'0'),
            b'a'..=b'f' => Ok(c - b'a' + 10),
            b'A'..=b'F' => Ok(c - b'A' + 10),
            _ => Err(ReliefError::InvalidHexDigest {
                reason: format!("invalid hex character '{}'", c as char),
            }),
        }
    };
    let mut out = [0u8; 32];
    for i in 0..32 {
        let hi = decode_nibble(bytes[i * 2])?;
        let lo = decode_nibble(bytes[i * 2 + 1])?;
        out[i] = (hi << 4) | lo;
    }
    Ok(out)
}

mod hex_digest32 {
    use super::*;

    pub fn serialize<S>(digest: &[u8; 32], serializer: S) -> Result<S::Ok, S::Error>
    where
        S: Serializer,
    {
        serializer.serialize_str(&digest_to_hex(digest))
    }

    pub fn deserialize<'de, D>(deserializer: D) -> Result<[u8; 32], D::Error>
    where
        D: Deserializer<'de>,
    {
        #[derive(Deserialize)]
        #[serde(untagged)]
        enum DigestRepr {
            Hex(String),
            Bytes([u8; 32]),
        }

        match DigestRepr::deserialize(deserializer)? {
            DigestRepr::Hex(s) => hex_to_digest(&s).map_err(serde::de::Error::custom),
            DigestRepr::Bytes(b) => Ok(b),
        }
    }
}

// ---------------------------------------------------------------------------
// Serde Default Helpers
// ---------------------------------------------------------------------------

const fn default_true() -> bool {
    true
}

const fn default_max_plinth_depth_m() -> f64 {
    10.0
}

const fn default_plinth_embed_m() -> f64 {
    0.25
}

const fn default_max_ground_gap_mm() -> u16 {
    25
}

const fn default_min_side_gap_m() -> f64 {
    0.75
}

const fn default_channel_width_m() -> f64 {
    6.0
}

const fn default_max_incision_m() -> f64 {
    18.0
}

const fn default_canopy_target() -> f32 {
    0.65
}

const fn default_one_f32() -> f32 {
    1.0
}

const fn default_dominant_share_01() -> f32 {
    0.75
}

const fn default_flower_cap_pct() -> f32 {
    3.0
}
