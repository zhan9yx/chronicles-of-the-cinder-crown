//! Unified v0.7.0 Site Surface, Bearing, Ground Cover, Support Graph, and Canopy Data Contracts
//! (`seed_core::relief::site_contract`, `WP-070-A`).
//!
//! Pure Rust, zero-Godot-dependency foundational contracts shared across v0.7.0 Wave 1-4 work
//! packages (`WP-070-D..S`):
//! - Reuses the crate's exact fixed-point `Q` (`0.5 mm`, `2000 Q = 1.0 m`) representation with
//!   overflow-free integer 2D polygon geometry across negative and positive coordinates.
//! - Separates four explicit site stages via [`SurfaceLayer`]:
//!   `Natural (S0) -> Engineered (S1) -> Bearing -> Visual`, ensuring visual micro-refinement can
//!   never masquerade as an authoritative structural bearing source.
//! - Enforces non-self-supporting bearing queries via explicit `owner_id`, `hit_source`, and
//!   `layer` tagging on [`BearingProbe`] and [`BearingHit`].
//! - Provides strict validators for [`BuildingSeat`], [`GroundCover`], [`SupportLink`] DAGs, and
//!   [`CanopyPatch`], plus order-invariant canonical SHA-256 hashing via
//!   [`compute_site_contract_digest`].

use std::cmp::Ordering;
use std::collections::{BTreeMap, BTreeSet};

use serde::{Deserialize, Serialize};
use thiserror::Error;

use super::types::{
    PLINTH_MAX_GAP_Q, Q, ReliefError, ReliefMaterialId, Sha256, SpanFlags, SparseColumnWorld,
    digest_to_hex, meters_to_q, q_to_meters, world_q_to_cell,
};

// ---------------------------------------------------------------------------
// Authoritative v0.7.0 Site Contract Constants
// ---------------------------------------------------------------------------

/// Frozen schema version for v0.7.0 unified site surface & bearing contracts.
pub const V07_SITE_CONTRACT_SCHEMA_VERSION: u16 = 1;

/// Domain-separation tag for canonical v0.7.0 site contract SHA-256 digests.
pub const V07_SITE_CONTRACT_DOMAIN_TAG: &[u8] = b"SEED_SITE_CONTRACT_V07";

/// Maximum permitted air gap beneath any load-bearing building edge (`25 mm = 50 Q`).
pub const V07_MAX_BEARING_GAP_Q: Q = PLINTH_MAX_GAP_Q;

/// Maximum permitted visual-to-collision vertical deviation on walkable terrain (`16 mm = 32 Q`).
pub const V07_WALKABLE_VISUAL_ERROR_MAX_Q: Q = Q(32);

/// Default perimeter sampling spacing for building bearing edges (`0.5 m = 1000 Q`).
pub const V07_DEFAULT_BEARING_SAMPLE_STEP_Q: Q = Q(1_000);

/// Fine perimeter sampling spacing for steep or articulated building edges (`0.25 m = 500 Q`).
pub const V07_MIN_BEARING_SAMPLE_STEP_Q: Q = Q(500);

/// Canonical structural root identifier representing natural bedrock / engineered ground.
pub const V07_STRUCTURAL_ROOT_ID: &str = "natural_bedrock";

// ---------------------------------------------------------------------------
// Layer & Revision Types
// ---------------------------------------------------------------------------

/// Authoritative pipeline stage of a site surface query (Astra Plan Section 5.1 & 11.1).
///
/// The first three layers (`Natural -> Engineered -> Bearing`) form the deterministic structural
/// pipeline; [`SurfaceLayer::Visual`] is strictly downstream visual micro-refinement and can NEVER
/// be queried or returned as a load-bearing structural surface.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum SurfaceLayer {
    /// Frozen natural terrain surface (`S0`) prior to street/parcel cut-and-fill grading.
    Natural,
    /// Engineered grading surface (`S1`) incorporating roads, parcel pads, and retaining transitions.
    Engineered,
    /// Final authoritative load-bearing surface including masonry plinths, arcades, and bridge decks.
    Bearing,
    /// Downstream visual micro-refinement and cosmetic surface layer (FORBIDDEN for bearing).
    Visual,
}

impl SurfaceLayer {
    /// Stable wire-level discriminant for canonical hashing and interop.
    #[inline]
    pub const fn as_u8(self) -> u8 {
        match self {
            Self::Natural => 0,
            Self::Engineered => 1,
            Self::Bearing => 2,
            Self::Visual => 3,
        }
    }

    /// Decode a wire-level discriminant into a [`SurfaceLayer`].
    #[inline]
    pub const fn from_u8(code: u8) -> Option<Self> {
        match code {
            0 => Some(Self::Natural),
            1 => Some(Self::Engineered),
            2 => Some(Self::Bearing),
            3 => Some(Self::Visual),
            _ => None,
        }
    }

    /// Return `true` iff this layer may serve structural bearing probes (`Natural`, `Engineered`, `Bearing`).
    #[inline]
    pub const fn is_bearing_eligible(self) -> bool {
        !matches!(self, Self::Visual)
    }

    /// Return `true` iff this layer is strictly visual-only and forbidden from bearing queries.
    #[inline]
    pub const fn is_visual_only(self) -> bool {
        matches!(self, Self::Visual)
    }

    /// Pipeline stage rank (`0 = Natural`, `1 = Engineered`, `2 = Bearing`, `3 = Visual`).
    #[inline]
    pub const fn stage_rank(self) -> u8 {
        self.as_u8()
    }
}

/// Deterministic revision envelope binding seed, terrain state, city composition, and schema version.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
pub struct SiteRevision {
    pub seed: u64,
    pub terrain_revision: u64,
    pub composition_revision: u64,
    pub schema_version: u16,
}

impl Default for SiteRevision {
    fn default() -> Self {
        Self {
            seed: 0,
            terrain_revision: 0,
            composition_revision: 0,
            schema_version: V07_SITE_CONTRACT_SCHEMA_VERSION,
        }
    }
}

impl SiteRevision {
    /// Construct a [`SiteRevision`] stamped with [`V07_SITE_CONTRACT_SCHEMA_VERSION`].
    #[inline]
    pub const fn new(seed: u64, terrain_revision: u64, composition_revision: u64) -> Self {
        Self {
            seed,
            terrain_revision,
            composition_revision,
            schema_version: V07_SITE_CONTRACT_SCHEMA_VERSION,
        }
    }

    /// Validate that `schema_version` is non-zero.
    #[inline]
    pub fn validate(&self) -> Result<(), SiteError> {
        if self.schema_version == 0 {
            return Err(SiteError::OutOfBounds {
                field: "site_revision.schema_version".to_string(),
                reason: "schema_version must be >= 1".to_string(),
            });
        }
        Ok(())
    }

    /// Assert that `self` matches `expected`, returning [`SiteError::RevisionMismatch`] otherwise.
    #[inline]
    pub fn require_match(&self, expected: &SiteRevision) -> Result<(), SiteError> {
        if self != expected {
            return Err(SiteError::RevisionMismatch {
                expected: *expected,
                actual: *self,
            });
        }
        Ok(())
    }

    /// Compute canonical SHA-256 digest over all revision fields.
    pub fn canonical_digest(&self) -> [u8; 32] {
        let mut h = Sha256::new();
        h.update(b"SEED_SITE_REVISION_V07");
        self.encode_canonical_into(&mut h);
        h.finalize()
    }

    /// Return lowercase 64-character hexadecimal representation of [`Self::canonical_digest`].
    #[inline]
    pub fn digest_hex(&self) -> String {
        digest_to_hex(&self.canonical_digest())
    }

    /// Derive a deterministic 64-bit revision stamp suitable for [`SiteSample::revision`] and
    /// [`BearingHit::revision`]. Guaranteed non-zero so `0` can serve as an unchecked sentinel.
    pub fn combined_revision_u64(&self) -> u64 {
        let d = self.canonical_digest();
        let raw = u64::from_le_bytes([d[0], d[1], d[2], d[3], d[4], d[5], d[6], d[7]]);
        if raw == 0 { 1 } else { raw }
    }

    fn encode_canonical_into(&self, h: &mut Sha256) {
        h.update(&self.seed.to_le_bytes());
        h.update(&self.terrain_revision.to_le_bytes());
        h.update(&self.composition_revision.to_le_bytes());
        h.update(&self.schema_version.to_le_bytes());
    }
}

// ---------------------------------------------------------------------------
// Error Type
// ---------------------------------------------------------------------------

/// Structured error contract for v0.7.0 site surface sampling, bearing validation, footprint
/// geometry, ground cover, support graphs, and revision checks.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize, Error)]
#[serde(tag = "code", rename_all = "snake_case")]
pub enum SiteError {
    #[error("non-finite floating-point value for field '{field}'")]
    NonFiniteValue { field: String },

    #[error("empty or degenerate polygon for '{id}': {reason}")]
    EmptyPolygon { id: String, reason: String },

    #[error("self-intersecting footprint polygon for '{id}'")]
    SelfIntersectingFootprint { id: String },

    #[error("surface layer '{layer:?}' is not valid for structural bearing queries")]
    InvalidLayerForBearing { layer: SurfaceLayer },

    #[error("unsupported bearing for '{id}': {reason}")]
    UnsupportedBearing { id: String, reason: String },

    #[error("protected volume or opening conflict for '{id}' with '{volume_id}': {reason}")]
    ProtectedVolumeConflict {
        id: String,
        volume_id: String,
        reason: String,
    },

    #[error("entrance '{entrance_id}' of '{placement_id}' is disconnected: {reason}")]
    EntranceDisconnected {
        placement_id: String,
        entrance_id: String,
        reason: String,
    },

    #[error("excessive cut depth for '{id}': cut {cut_q} exceeds limit {limit_q}")]
    ExcessiveCut { id: String, cut_q: Q, limit_q: Q },

    #[error(
        "bearing drop for '{id}' ({drop_q}) exceeds direct plinth limit ({limit_q}) and requires arcade support"
    )]
    RequiresArcade { id: String, drop_q: Q, limit_q: Q },

    #[error("parcel '{id}' must be replanned: {reason}")]
    ReplanParcel { id: String, reason: String },

    #[error("cyclic support dependency graph involving nodes: {cycle:?}")]
    CyclicSupportGraph { cycle: Vec<String> },

    #[error(
        "support node '{node_id}' cannot reach any valid structural root (missing ancestor '{missing_parent_id}')"
    )]
    MissingSupportRoot {
        node_id: String,
        missing_parent_id: String,
    },

    #[error("site revision mismatch: expected {expected:?}, got {actual:?}")]
    RevisionMismatch {
        expected: SiteRevision,
        actual: SiteRevision,
    },

    #[error("coordinate or parameter out of bounds for '{field}': {reason}")]
    OutOfBounds { field: String, reason: String },
}

impl From<ReliefError> for SiteError {
    fn from(err: ReliefError) -> Self {
        match err {
            ReliefError::NonFiniteCoordinate { axis } => Self::NonFiniteValue { field: axis },
            ReliefError::CoordinateOverflow => Self::OutOfBounds {
                field: "q".to_string(),
                reason: "fixed-point Q coordinate overflow".to_string(),
            },
            ReliefError::InvalidPolygon { id, reason } => {
                if reason.contains("self-intersect") {
                    Self::SelfIntersectingFootprint { id }
                } else {
                    Self::EmptyPolygon { id, reason }
                }
            }
            other => Self::OutOfBounds {
                field: "relief".to_string(),
                reason: other.to_string(),
            },
        }
    }
}

// ---------------------------------------------------------------------------
// Quantized Spatial Primitives (`PointQ`, `BoundsXZ`)
// ---------------------------------------------------------------------------

/// Quantized 2D horizontal XZ coordinate in fixed-point `Q` (`0.5 mm` increments).
#[derive(
    Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Default, Serialize, Deserialize,
)]
pub struct PointQ {
    pub x_q: Q,
    pub z_q: Q,
}

impl PointQ {
    pub const ZERO: Self = Self {
        x_q: Q::ZERO,
        z_q: Q::ZERO,
    };

    #[inline]
    pub const fn new(x_q: Q, z_q: Q) -> Self {
        Self { x_q, z_q }
    }

    #[inline]
    pub const fn from_raw(x_raw: i64, z_raw: i64) -> Self {
        Self {
            x_q: Q(x_raw),
            z_q: Q(z_raw),
        }
    }

    /// Convert finite meter coordinates `(x_m, z_m)` into a quantized [`PointQ`].
    pub fn from_meters(x_m: f64, z_m: f64) -> Result<Self, SiteError> {
        if !x_m.is_finite() {
            return Err(SiteError::NonFiniteValue {
                field: "point.x_m".to_string(),
            });
        }
        if !z_m.is_finite() {
            return Err(SiteError::NonFiniteValue {
                field: "point.z_m".to_string(),
            });
        }
        let x_q = meters_to_q(x_m)?;
        let z_q = meters_to_q(z_m)?;
        Ok(Self { x_q, z_q })
    }

    /// Convert this quantized point back to double-precision meters `[x_m, z_m]`.
    #[inline]
    pub fn to_meters(self) -> [f64; 2] {
        [q_to_meters(self.x_q), q_to_meters(self.z_q)]
    }

    /// Convert this quantized point to single-precision meters `[x_m, z_m]`.
    #[inline]
    pub fn to_meters_f32(self) -> [f32; 2] {
        [self.x_q.to_meters_f32(), self.z_q.to_meters_f32()]
    }

    /// Checked translation by `(dx_q, dz_q)` returning [`SiteError::OutOfBounds`] on overflow.
    #[inline]
    pub fn checked_offset(self, dx_q: Q, dz_q: Q) -> Result<Self, SiteError> {
        let x_q = self.x_q.checked_add(dx_q).ok_or_else(|| SiteError::OutOfBounds {
            field: "point.x_q".to_string(),
            reason: "x_q addition overflow".to_string(),
        })?;
        let z_q = self.z_q.checked_add(dz_q).ok_or_else(|| SiteError::OutOfBounds {
            field: "point.z_q".to_string(),
            reason: "z_q addition overflow".to_string(),
        })?;
        Ok(Self { x_q, z_q })
    }

    /// Exact squared Euclidean distance in `Q^2` units using `u128` without intermediate overflow
    /// across the full `i64` coordinate range (note: saturates only if `dx^2 + dz^2 > u128::MAX`).
    #[inline]
    pub fn distance_sq_q(self, other: Self) -> u128 {
        let dx = u128::from(self.x_q.abs_diff(other.x_q));
        let dz = u128::from(self.z_q.abs_diff(other.z_q));
        dx.saturating_mul(dx).saturating_add(dz.saturating_mul(dz))
    }

    /// Euclidean horizontal distance in meters.
    #[inline]
    pub fn distance_m(self, other: Self) -> f64 {
        let dx = (self.x_q.abs_diff(other.x_q) as f64) * super::types::METERS_PER_Q;
        let dz = (self.z_q.abs_diff(other.z_q) as f64) * super::types::METERS_PER_Q;
        dx.hypot(dz)
    }

    fn encode_bytes(&self, out: &mut Vec<u8>) {
        out.extend_from_slice(&self.x_q.0.to_le_bytes());
        out.extend_from_slice(&self.z_q.0.to_le_bytes());
    }
}

/// Axis-aligned horizontal XZ bounding box in fixed-point `Q` (`0.5 mm` units).
#[derive(
    Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Default, Serialize, Deserialize,
)]
pub struct BoundsXZ {
    pub min_x_q: Q,
    pub min_z_q: Q,
    pub max_x_q: Q,
    pub max_z_q: Q,
}

impl BoundsXZ {
    /// Construct raw bounds without checking `min < max`.
    #[inline]
    pub const fn new(min_x_q: Q, min_z_q: Q, max_x_q: Q, max_z_q: Q) -> Self {
        Self {
            min_x_q,
            min_z_q,
            max_x_q,
            max_z_q,
        }
    }

    /// Construct validated non-empty bounds requiring `min_x_q < max_x_q` and `min_z_q < max_z_q`.
    pub fn try_new(min_x_q: Q, min_z_q: Q, max_x_q: Q, max_z_q: Q) -> Result<Self, SiteError> {
        let b = Self::new(min_x_q, min_z_q, max_x_q, max_z_q);
        b.validate()?;
        Ok(b)
    }

    /// Construct validated bounds from meter coordinates `[min_x_m, min_z_m, max_x_m, max_z_m]`.
    pub fn from_meters(
        min_x_m: f64,
        min_z_m: f64,
        max_x_m: f64,
        max_z_m: f64,
    ) -> Result<Self, SiteError> {
        for (name, val) in [
            ("bounds.min_x_m", min_x_m),
            ("bounds.min_z_m", min_z_m),
            ("bounds.max_x_m", max_x_m),
            ("bounds.max_z_m", max_z_m),
        ] {
            if !val.is_finite() {
                return Err(SiteError::NonFiniteValue {
                    field: name.to_string(),
                });
            }
        }
        Self::try_new(
            meters_to_q(min_x_m)?,
            meters_to_q(min_z_m)?,
            meters_to_q(max_x_m)?,
            meters_to_q(max_z_m)?,
        )
    }

    /// Compute the tight enclosing [`BoundsXZ`] around a non-empty point slice.
    pub fn from_points(points: &[PointQ]) -> Result<Self, SiteError> {
        let Some(&first) = points.first() else {
            return Err(SiteError::EmptyPolygon {
                id: "bounds".to_string(),
                reason: "cannot compute bounds of empty point slice".to_string(),
            });
        };
        let mut min_x = first.x_q;
        let mut max_x = first.x_q;
        let mut min_z = first.z_q;
        let mut max_z = first.z_q;
        for &p in &points[1..] {
            if p.x_q < min_x {
                min_x = p.x_q;
            }
            if p.x_q > max_x {
                max_x = p.x_q;
            }
            if p.z_q < min_z {
                min_z = p.z_q;
            }
            if p.z_q > max_z {
                max_z = p.z_q;
            }
        }
        Self::try_new(min_x, min_z, max_x, max_z)
    }

    /// Validate that `min_x_q < max_x_q` and `min_z_q < max_z_q`.
    pub fn validate(&self) -> Result<(), SiteError> {
        if self.min_x_q >= self.max_x_q || self.min_z_q >= self.max_z_q {
            return Err(SiteError::OutOfBounds {
                field: "bounds_xz".to_string(),
                reason: format!(
                    "expected min < max on both axes, got x=[{}, {}], z=[{}, {}]",
                    self.min_x_q.0, self.max_x_q.0, self.min_z_q.0, self.max_z_q.0
                ),
            });
        }
        Ok(())
    }

    #[inline]
    pub const fn is_valid(&self) -> bool {
        self.min_x_q.0 < self.max_x_q.0 && self.min_z_q.0 < self.max_z_q.0
    }

    /// Inclusive containment test `min_x <= x <= max_x && min_z <= z <= max_z`.
    #[inline]
    pub const fn contains_point(&self, pt: PointQ) -> bool {
        self.is_valid()
            && pt.x_q.0 >= self.min_x_q.0
            && pt.x_q.0 <= self.max_x_q.0
            && pt.z_q.0 >= self.min_z_q.0
            && pt.z_q.0 <= self.max_z_q.0
    }

    /// Half-open containment test `min_x <= x < max_x && min_z <= z < max_z` for seamless tile partitions.
    #[inline]
    pub const fn contains_point_half_open(&self, pt: PointQ) -> bool {
        self.is_valid()
            && pt.x_q.0 >= self.min_x_q.0
            && pt.x_q.0 < self.max_x_q.0
            && pt.z_q.0 >= self.min_z_q.0
            && pt.z_q.0 < self.max_z_q.0
    }

    /// Return `true` iff two valid bounds overlap with positive 2D area.
    #[inline]
    pub const fn intersects(&self, other: &Self) -> bool {
        self.is_valid()
            && other.is_valid()
            && self.min_x_q.0 < other.max_x_q.0
            && other.min_x_q.0 < self.max_x_q.0
            && self.min_z_q.0 < other.max_z_q.0
            && other.min_z_q.0 < self.max_z_q.0
    }

    /// Horizontal width along X in `Q` units (uses `u64` to remain overflow-free across `i64::MIN..=i64::MAX`).
    #[inline]
    pub const fn width_u64_q(&self) -> u64 {
        if self.min_x_q.0 < self.max_x_q.0 {
            self.max_x_q.abs_diff(self.min_x_q)
        } else {
            0
        }
    }

    /// Horizontal depth along Z in `Q` units.
    #[inline]
    pub const fn depth_u64_q(&self) -> u64 {
        if self.min_z_q.0 < self.max_z_q.0 {
            self.max_z_q.abs_diff(self.min_z_q)
        } else {
            0
        }
    }

    #[inline]
    pub fn width_m(&self) -> f64 {
        (self.width_u64_q() as f64) * super::types::METERS_PER_Q
    }

    #[inline]
    pub fn depth_m(&self) -> f64 {
        (self.depth_u64_q() as f64) * super::types::METERS_PER_Q
    }

    #[inline]
    pub fn to_meters(&self) -> [f64; 4] {
        [
            q_to_meters(self.min_x_q),
            q_to_meters(self.min_z_q),
            q_to_meters(self.max_x_q),
            q_to_meters(self.max_z_q),
        ]
    }

    fn encode_bytes(&self, out: &mut Vec<u8>) {
        out.extend_from_slice(&self.min_x_q.0.to_le_bytes());
        out.extend_from_slice(&self.min_z_q.0.to_le_bytes());
        out.extend_from_slice(&self.max_x_q.0.to_le_bytes());
        out.extend_from_slice(&self.max_z_q.0.to_le_bytes());
    }
}

// ---------------------------------------------------------------------------
// Semantic Surface, Support Mode, Support Kind & Bearing Source Enums
// ---------------------------------------------------------------------------

/// Unified semantic surface material classification shared across terrain, paving, masonry,
/// bearing queries, and visual shading.
#[derive(
    Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Default, Serialize, Deserialize,
)]
#[serde(rename_all = "snake_case")]
pub enum SurfaceClass {
    #[default]
    Bedrock,
    Limestone,
    Basalt,
    Granite,
    Sandstone,
    Shale,
    Scree,
    Soil,
    MeadowGrass,
    ForestDuff,
    MossRock,
    WetRock,
    Sand,
    AlluvialSilt,
    Snow,
    Ice,
    CobblePaving,
    AshlarMasonry,
    RetainingMasonry,
    BridgeMasonry,
    PlinthMasonry,
    TimberDeck,
    WaterChannelStone,
    WaterSurface,
    Unknown,
}

impl SurfaceClass {
    #[inline]
    pub const fn as_u8(self) -> u8 {
        match self {
            Self::Bedrock => 0,
            Self::Limestone => 1,
            Self::Basalt => 2,
            Self::Granite => 3,
            Self::Sandstone => 4,
            Self::Shale => 5,
            Self::Scree => 6,
            Self::Soil => 7,
            Self::MeadowGrass => 8,
            Self::ForestDuff => 9,
            Self::MossRock => 10,
            Self::WetRock => 11,
            Self::Sand => 12,
            Self::AlluvialSilt => 13,
            Self::Snow => 14,
            Self::Ice => 15,
            Self::CobblePaving => 16,
            Self::AshlarMasonry => 17,
            Self::RetainingMasonry => 18,
            Self::BridgeMasonry => 19,
            Self::PlinthMasonry => 20,
            Self::TimberDeck => 21,
            Self::WaterChannelStone => 22,
            Self::WaterSurface => 23,
            Self::Unknown => 255,
        }
    }

    /// Map a v0.5/v0.6 [`ReliefMaterialId`] losslessly into [`SurfaceClass`].
    #[inline]
    pub const fn from_relief_material(mat: ReliefMaterialId) -> Self {
        match mat {
            ReliefMaterialId::STONE => Self::Bedrock,
            ReliefMaterialId::LIMESTONE => Self::Limestone,
            ReliefMaterialId::BASALT => Self::Basalt,
            ReliefMaterialId::GRANITE => Self::Granite,
            ReliefMaterialId::SANDSTONE => Self::Sandstone,
            ReliefMaterialId::SHALE => Self::Shale,
            ReliefMaterialId::SCREE => Self::Scree,
            ReliefMaterialId::SOIL => Self::Soil,
            ReliefMaterialId::GRASS_MEADOW | ReliefMaterialId::FOLIAGE => Self::MeadowGrass,
            ReliefMaterialId::FOREST_DUFF => Self::ForestDuff,
            ReliefMaterialId::MOSSY_ROCK => Self::MossRock,
            ReliefMaterialId::WET_ROCK => Self::WetRock,
            ReliefMaterialId::SAND => Self::Sand,
            ReliefMaterialId::ALLUVIAL_SILT => Self::AlluvialSilt,
            ReliefMaterialId::SNOW => Self::Snow,
            ReliefMaterialId::ICE => Self::Ice,
            ReliefMaterialId::COBBLE => Self::CobblePaving,
            ReliefMaterialId::ASHLAR | ReliefMaterialId::TILE | ReliefMaterialId::PLASTER => {
                Self::AshlarMasonry
            }
            ReliefMaterialId::RETAINING_MASONRY => Self::RetainingMasonry,
            ReliefMaterialId::BRIDGE_MASONRY => Self::BridgeMasonry,
            ReliefMaterialId::PLINTH_MASONRY => Self::PlinthMasonry,
            ReliefMaterialId::TIMBER => Self::TimberDeck,
            ReliefMaterialId::WATER_CHANNEL_STONE => Self::WaterChannelStone,
            _ => Self::Unknown,
        }
    }

    /// Convert back to the closest [`ReliefMaterialId`].
    #[inline]
    pub const fn to_relief_material(self) -> ReliefMaterialId {
        match self {
            Self::Bedrock => ReliefMaterialId::STONE,
            Self::Limestone => ReliefMaterialId::LIMESTONE,
            Self::Basalt => ReliefMaterialId::BASALT,
            Self::Granite => ReliefMaterialId::GRANITE,
            Self::Sandstone => ReliefMaterialId::SANDSTONE,
            Self::Shale => ReliefMaterialId::SHALE,
            Self::Scree => ReliefMaterialId::SCREE,
            Self::Soil => ReliefMaterialId::SOIL,
            Self::MeadowGrass => ReliefMaterialId::GRASS_MEADOW,
            Self::ForestDuff => ReliefMaterialId::FOREST_DUFF,
            Self::MossRock => ReliefMaterialId::MOSSY_ROCK,
            Self::WetRock => ReliefMaterialId::WET_ROCK,
            Self::Sand => ReliefMaterialId::SAND,
            Self::AlluvialSilt => ReliefMaterialId::ALLUVIAL_SILT,
            Self::Snow => ReliefMaterialId::SNOW,
            Self::Ice => ReliefMaterialId::ICE,
            Self::CobblePaving => ReliefMaterialId::COBBLE,
            Self::AshlarMasonry => ReliefMaterialId::ASHLAR,
            Self::RetainingMasonry => ReliefMaterialId::RETAINING_MASONRY,
            Self::BridgeMasonry => ReliefMaterialId::BRIDGE_MASONRY,
            Self::PlinthMasonry => ReliefMaterialId::PLINTH_MASONRY,
            Self::TimberDeck => ReliefMaterialId::TIMBER,
            Self::WaterChannelStone => ReliefMaterialId::WATER_CHANNEL_STONE,
            Self::WaterSurface | Self::Unknown => ReliefMaterialId::UNKNOWN_SOLID,
        }
    }

    /// Return `true` iff this surface class can carry structural building footings.
    #[inline]
    pub const fn is_structural_bearing(self) -> bool {
        !matches!(self, Self::WaterSurface | Self::Snow | Self::Unknown)
    }

    /// Return `true` iff this surface class is dressed stone/masonry/paving.
    #[inline]
    pub const fn is_masonry(self) -> bool {
        matches!(
            self,
            Self::CobblePaving
                | Self::AshlarMasonry
                | Self::RetainingMasonry
                | Self::BridgeMasonry
                | Self::PlinthMasonry
                | Self::WaterChannelStone
        )
    }
}

/// Structural bearing regime selected or required for a [`BuildingSeat`] (Astra Plan Section 6.3).
#[derive(
    Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Default, Serialize, Deserialize,
)]
#[serde(rename_all = "snake_case")]
pub enum SupportMode {
    /// Solver classifies dynamically from signed elevation deltas `floor_y_q - bearing_y_q`.
    #[default]
    Adaptive,
    /// `0.00..=0.25 m`: embedded stone footing flush with grade.
    EmbeddedFooting,
    /// `0.25..=1.20 m`: low stone plinth and doorstep stairs.
    LowPlinth,
    /// `1.20..=3.00 m`: segmented masonry retaining plinth and pilasters.
    SegmentedRetaining,
    /// `3.00..=6.00 m`: usable semi-basement or lower-street undercroft.
    SemiBasement,
    /// `> 6.00 m`: multi-tier terrace plinth, vaulted arcade piers, or bridge span.
    VaultedArcade,
    /// Stacked above another structure via explicit [`SupportLink`] (e.g. Citadel towers/spires).
    StackedStructure,
    /// Bridge span or aqueduct seated on explicit abutments/piers across a gap or waterway.
    BridgeSpan,
}

impl SupportMode {
    #[inline]
    pub const fn as_u8(self) -> u8 {
        match self {
            Self::Adaptive => 0,
            Self::EmbeddedFooting => 1,
            Self::LowPlinth => 2,
            Self::SegmentedRetaining => 3,
            Self::SemiBasement => 4,
            Self::VaultedArcade => 5,
            Self::StackedStructure => 6,
            Self::BridgeSpan => 7,
        }
    }

    /// Classify the recommended v0.7 structural mode from maximum positive drop
    /// `max_drop_q = floor_y_q - min_bearing_y_q` (Astra Plan Section 6.3 bands).
    #[inline]
    pub const fn classify_drop_q(max_drop_q: Q) -> Self {
        let d = max_drop_q.0;
        if d <= 500 {
            // <= 0.25 m
            Self::EmbeddedFooting
        } else if d <= 2_400 {
            // <= 1.20 m
            Self::LowPlinth
        } else if d <= 6_000 {
            // <= 3.00 m
            Self::SegmentedRetaining
        } else if d <= 12_000 {
            // <= 6.00 m
            Self::SemiBasement
        } else {
            // > 6.00 m
            Self::VaultedArcade
        }
    }
}

/// Structural load-transfer tier in a multi-level [`SupportLink`] hierarchy (Astra Plan Section 6.5).
#[derive(
    Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Default, Serialize, Deserialize,
)]
#[serde(rename_all = "snake_case")]
pub enum SupportKind {
    /// Direct foundation anchor seated onto natural bedrock or engineered terrain.
    #[default]
    BedrockAnchor,
    /// Structure seated on a primary terrace plinth or bastion retaining platform.
    TerracePlinth,
    /// Structure seated on a vaulted arcade wall or rampart deck.
    ArcadeDeck,
    /// Hall or courtyard structure seated on an inner citadel slab or podium.
    CourtyardDeck,
    /// Tower base seated on a tower podium or bastion deck.
    TowerPodium,
    /// Upper tower shaft or belfry stacked atop a lower tower section.
    TowerShaft,
    /// Spire, roof lantern, or crown finial seated on a tower top.
    SpireMount,
    /// Bridge abutment, pier seat, or aqueduct support seat.
    BridgeSeat,
    /// Hydro or mechanical device mounted to a structural socket/pier.
    MechanismMount,
}

impl SupportKind {
    #[inline]
    pub const fn as_u8(self) -> u8 {
        match self {
            Self::BedrockAnchor => 0,
            Self::TerracePlinth => 1,
            Self::ArcadeDeck => 2,
            Self::CourtyardDeck => 3,
            Self::TowerPodium => 4,
            Self::TowerShaft => 5,
            Self::SpireMount => 6,
            Self::BridgeSeat => 7,
            Self::MechanismMount => 8,
        }
    }
}

/// Explicit provenance of a [`BearingHit`], preventing unverified macro heightfield fallbacks
/// from passing formal grounding acceptance (Astra Plan Section 6.3).
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum BearingSourceKind {
    /// Authoritative natural terrain column (`S0`).
    NaturalColumn,
    /// Authoritative engineered cut/fill parcel or roadbed column (`S1`).
    EngineeredColumn,
    /// Authoritative masonry plinth, retaining wall, or terrace deck.
    MasonryPlinth,
    /// Authoritative vaulted arcade or city rampart structural deck.
    ArcadeDeck,
    /// Authoritative bridge deck, abutment, or aqueduct structural pier.
    BridgeStructure,
    /// Authoritative stacked building podium or structural roof deck.
    StructuralDeck,
    /// Pure macro heightfield fallback (STRICTLY FORBIDDEN in formal grounding acceptance).
    MacroFallback,
}

impl BearingSourceKind {
    #[inline]
    pub const fn as_u8(self) -> u8 {
        match self {
            Self::NaturalColumn => 0,
            Self::EngineeredColumn => 1,
            Self::MasonryPlinth => 2,
            Self::ArcadeDeck => 3,
            Self::BridgeStructure => 4,
            Self::StructuralDeck => 5,
            Self::MacroFallback => 255,
        }
    }

    /// Return `true` iff this bearing provenance is acceptable for formal grounding certification.
    #[inline]
    pub const fn is_authoritative_acceptance_source(self) -> bool {
        !matches!(self, Self::MacroFallback)
    }
}

// ---------------------------------------------------------------------------
// Site Surface Query Contracts (`SiteSample`, `BearingProbe`, `BearingHit`, `SiteSurface`)
// ---------------------------------------------------------------------------

/// Unified site surface sample returned by [`SiteSurface::sample`] (Astra Plan Section 5.1).
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
pub struct SiteSample {
    pub natural_y_q: Q,
    pub engineered_y_q: Q,
    pub normal: [f32; 3],
    pub slope: f32,
    pub curvature: f32,
    pub moisture: f32,
    /// Signed horizontal distance in meters to nearest road edge (`<= 0` inside roadbed).
    pub road_distance_m: f32,
    /// Signed horizontal distance in meters to shoreline (`< 0` submerged, `> 0` inland).
    pub shore_distance_m: f32,
    pub material: SurfaceClass,
    pub owner_id: u64,
    pub revision: u64,
}

impl SiteSample {
    /// Validate that every floating-point attribute is finite and within physical contract bounds.
    pub fn validate(&self) -> Result<(), SiteError> {
        for (i, &c) in self.normal.iter().enumerate() {
            if !c.is_finite() {
                return Err(SiteError::NonFiniteValue {
                    field: format!("site_sample.normal[{i}]"),
                });
            }
        }
        let n_len_sq = self.normal[0] * self.normal[0]
            + self.normal[1] * self.normal[1]
            + self.normal[2] * self.normal[2];
        if !n_len_sq.is_finite() || n_len_sq <= 1e-8 {
            return Err(SiteError::OutOfBounds {
                field: "site_sample.normal".to_string(),
                reason: "surface normal must have non-zero finite length".to_string(),
            });
        }
        for (name, val) in [
            ("site_sample.slope", self.slope),
            ("site_sample.curvature", self.curvature),
            ("site_sample.moisture", self.moisture),
            ("site_sample.road_distance_m", self.road_distance_m),
            ("site_sample.shore_distance_m", self.shore_distance_m),
        ] {
            if !val.is_finite() {
                return Err(SiteError::NonFiniteValue {
                    field: name.to_string(),
                });
            }
        }
        if self.slope < 0.0 {
            return Err(SiteError::OutOfBounds {
                field: "site_sample.slope".to_string(),
                reason: format!("slope {} must be >= 0.0", self.slope),
            });
        }
        if !(0.0..=1.0).contains(&self.moisture) {
            return Err(SiteError::OutOfBounds {
                field: "site_sample.moisture".to_string(),
                reason: format!("moisture {} must be in [0.0, 1.0]", self.moisture),
            });
        }
        Ok(())
    }

    /// Compute canonical SHA-256 digest of this [`SiteSample`].
    pub fn canonical_digest(&self) -> [u8; 32] {
        let mut h = Sha256::new();
        h.update(b"SEED_SITE_SAMPLE_V07");
        let mut buf = Vec::with_capacity(64);
        self.encode_bytes(&mut buf);
        h.update(&buf);
        h.finalize()
    }

    fn encode_bytes(&self, out: &mut Vec<u8>) {
        out.extend_from_slice(&self.natural_y_q.0.to_le_bytes());
        out.extend_from_slice(&self.engineered_y_q.0.to_le_bytes());
        for &c in &self.normal {
            out.extend_from_slice(&canonical_f32_bits(c).to_le_bytes());
        }
        out.extend_from_slice(&canonical_f32_bits(self.slope).to_le_bytes());
        out.extend_from_slice(&canonical_f32_bits(self.curvature).to_le_bytes());
        out.extend_from_slice(&canonical_f32_bits(self.moisture).to_le_bytes());
        out.extend_from_slice(&canonical_f32_bits(self.road_distance_m).to_le_bytes());
        out.extend_from_slice(&canonical_f32_bits(self.shore_distance_m).to_le_bytes());
        out.push(self.material.as_u8());
        out.extend_from_slice(&self.owner_id.to_le_bytes());
        out.extend_from_slice(&self.revision.to_le_bytes());
    }
}

/// Downward structural bearing query input for [`SiteSurface::bearing_below`].
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
pub struct BearingProbe {
    pub x_q: Q,
    pub z_q: Q,
    /// Starting elevation `y_q` from which the downward probe descends.
    pub start_y_q: Q,
    /// Maximum vertical drop distance `>= 0` in `Q` units.
    pub max_drop_q: Q,
    /// Minimum open air clearance above the returned bearing surface (`>= 0`).
    pub min_clearance_q: Q,
    /// Queried layer (`SurfaceLayer::Visual` is strictly rejected with [`SiteError::InvalidLayerForBearing`]).
    pub layer: SurfaceLayer,
    /// Requester owner ID excluded to prevent self-support (`0` disables owner exclusion).
    pub exclude_owner_id: u64,
    /// Optional expected site revision stamp (`0` disables revision matching).
    pub expected_revision: u64,
}

impl BearingProbe {
    /// Construct a standard downward bearing probe on [`SurfaceLayer::Bearing`].
    #[inline]
    pub const fn new(
        x_q: Q,
        z_q: Q,
        start_y_q: Q,
        max_drop_q: Q,
        min_clearance_q: Q,
        layer: SurfaceLayer,
        exclude_owner_id: u64,
    ) -> Self {
        Self {
            x_q,
            z_q,
            start_y_q,
            max_drop_q,
            min_clearance_q,
            layer,
            exclude_owner_id,
            expected_revision: 0,
        }
    }

    /// Attach a required site revision stamp to this probe.
    #[inline]
    pub const fn with_expected_revision(mut self, revision: u64) -> Self {
        self.expected_revision = revision;
        self
    }

    /// Validate layer eligibility and non-negative probe spans.
    pub fn validate(&self) -> Result<(), SiteError> {
        if !self.layer.is_bearing_eligible() {
            return Err(SiteError::InvalidLayerForBearing { layer: self.layer });
        }
        if self.max_drop_q.0 < 0 {
            return Err(SiteError::OutOfBounds {
                field: "bearing_probe.max_drop_q".to_string(),
                reason: format!("max_drop_q {} must be >= 0", self.max_drop_q.0),
            });
        }
        if self.min_clearance_q.0 < 0 {
            return Err(SiteError::OutOfBounds {
                field: "bearing_probe.min_clearance_q".to_string(),
                reason: format!("min_clearance_q {} must be >= 0", self.min_clearance_q.0),
            });
        }
        Ok(())
    }
}

/// Authoritative structural bearing hit returned by [`SiteSurface::bearing_below`].
///
/// Explicitly carries `hit_source`, `owner_id`, and `layer` so visual surfaces can never
/// masquerade as bearing surfaces, self-support is unconditionally detectable, and unverified
/// macro heightfield fallbacks are rejected during formal grounding acceptance.
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
pub struct BearingHit {
    pub y_q: Q,
    pub normal: [f32; 3],
    pub material: SurfaceClass,
    pub hit_source: BearingSourceKind,
    pub layer: SurfaceLayer,
    pub owner_id: u64,
    pub span_index: u16,
    pub solid_thickness_q: Q,
    pub clearance_above_q: Q,
    pub revision: u64,
}

impl BearingHit {
    /// Validate intrinsic invariants of a bearing hit (non-visual layer, finite normal, positive thickness).
    pub fn validate(&self) -> Result<(), SiteError> {
        if !self.layer.is_bearing_eligible() {
            return Err(SiteError::InvalidLayerForBearing { layer: self.layer });
        }
        for (i, &c) in self.normal.iter().enumerate() {
            if !c.is_finite() {
                return Err(SiteError::NonFiniteValue {
                    field: format!("bearing_hit.normal[{i}]"),
                });
            }
        }
        let n_len_sq = self.normal[0] * self.normal[0]
            + self.normal[1] * self.normal[1]
            + self.normal[2] * self.normal[2];
        if !n_len_sq.is_finite() || n_len_sq <= 1e-8 {
            return Err(SiteError::OutOfBounds {
                field: "bearing_hit.normal".to_string(),
                reason: "bearing hit normal must have non-zero finite length".to_string(),
            });
        }
        if self.solid_thickness_q.0 <= 0 {
            return Err(SiteError::UnsupportedBearing {
                id: format!("owner:{}", self.owner_id),
                reason: format!(
                    "bearing solid_thickness_q {} must be > 0",
                    self.solid_thickness_q.0
                ),
            });
        }
        if self.clearance_above_q.0 < 0 {
            return Err(SiteError::UnsupportedBearing {
                id: format!("owner:{}", self.owner_id),
                reason: format!(
                    "bearing clearance_above_q {} must be >= 0",
                    self.clearance_above_q.0
                ),
            });
        }
        Ok(())
    }

    /// Validate that this hit strictly satisfies `probe` (non-visual, no self-support, no upward
    /// snap, within `max_drop_q`, sufficient clearance, and matching revision if requested).
    pub fn validate_for_probe(&self, probe: &BearingProbe) -> Result<(), SiteError> {
        probe.validate()?;
        self.validate()?;

        if probe.exclude_owner_id != 0 && self.owner_id == probe.exclude_owner_id {
            return Err(SiteError::UnsupportedBearing {
                id: format!("owner:{}", probe.exclude_owner_id),
                reason: format!(
                    "self-support detected: bearing hit owner_id {} matches excluded requester",
                    self.owner_id
                ),
            });
        }
        if self.y_q > probe.start_y_q {
            return Err(SiteError::UnsupportedBearing {
                id: format!("owner:{}", self.owner_id),
                reason: format!(
                    "invalid upward snap: hit y_q {} is above probe start_y_q {}",
                    self.y_q.0, probe.start_y_q.0
                ),
            });
        }
        let drop_u64 = probe.start_y_q.abs_diff(self.y_q);
        if drop_u64 > (probe.max_drop_q.0 as u64) {
            return Err(SiteError::UnsupportedBearing {
                id: format!("owner:{}", self.owner_id),
                reason: format!(
                    "drop {} Q exceeds probe max_drop_q {} Q",
                    drop_u64, probe.max_drop_q.0
                ),
            });
        }
        if self.clearance_above_q < probe.min_clearance_q {
            return Err(SiteError::UnsupportedBearing {
                id: format!("owner:{}", self.owner_id),
                reason: format!(
                    "clearance {} Q is below required {} Q",
                    self.clearance_above_q.0, probe.min_clearance_q.0
                ),
            });
        }
        if probe.expected_revision != 0 && self.revision != probe.expected_revision {
            return Err(SiteError::RevisionMismatch {
                expected: SiteRevision {
                    seed: 0,
                    terrain_revision: probe.expected_revision,
                    composition_revision: 0,
                    schema_version: V07_SITE_CONTRACT_SCHEMA_VERSION,
                },
                actual: SiteRevision {
                    seed: 0,
                    terrain_revision: self.revision,
                    composition_revision: 0,
                    schema_version: V07_SITE_CONTRACT_SCHEMA_VERSION,
                },
            });
        }
        Ok(())
    }

    /// Strict grounding-acceptance validator: forbids visual layers, self-support, non-structural
    /// materials, and pure macro heightfield fallbacks.
    pub fn validate_for_acceptance(
        &self,
        requester_id: &str,
        requester_owner_id: u64,
    ) -> Result<(), SiteError> {
        self.validate()?;
        if requester_owner_id != 0 && self.owner_id == requester_owner_id {
            return Err(SiteError::UnsupportedBearing {
                id: requester_id.to_string(),
                reason: format!(
                    "self-support detected: hit owner_id {} equals requester owner_id",
                    self.owner_id
                ),
            });
        }
        if !self.hit_source.is_authoritative_acceptance_source() {
            return Err(SiteError::UnsupportedBearing {
                id: requester_id.to_string(),
                reason: format!(
                    "hit_source {:?} is forbidden for formal grounding acceptance",
                    self.hit_source
                ),
            });
        }
        if !self.material.is_structural_bearing() {
            return Err(SiteError::UnsupportedBearing {
                id: requester_id.to_string(),
                reason: format!(
                    "surface material {:?} is not a structural bearing material",
                    self.material
                ),
            });
        }
        Ok(())
    }

    /// Compute canonical SHA-256 digest of this [`BearingHit`].
    pub fn canonical_digest(&self) -> [u8; 32] {
        let mut h = Sha256::new();
        h.update(b"SEED_BEARING_HIT_V07");
        let mut buf = Vec::with_capacity(64);
        buf.extend_from_slice(&self.y_q.0.to_le_bytes());
        for &c in &self.normal {
            buf.extend_from_slice(&canonical_f32_bits(c).to_le_bytes());
        }
        buf.push(self.material.as_u8());
        buf.push(self.hit_source.as_u8());
        buf.push(self.layer.as_u8());
        buf.extend_from_slice(&self.owner_id.to_le_bytes());
        buf.extend_from_slice(&self.span_index.to_le_bytes());
        buf.extend_from_slice(&self.solid_thickness_q.0.to_le_bytes());
        buf.extend_from_slice(&self.clearance_above_q.0.to_le_bytes());
        buf.extend_from_slice(&self.revision.to_le_bytes());
        h.update(&buf);
        h.finalize()
    }
}

/// Unified authoritative site query trait shared by terrain grading, building foundations,
/// urban block visibility, waterfront domains, and visual refinement (Astra Plan Section 5.1).
pub trait SiteSurface {
    fn sample(&self, x_q: Q, z_q: Q, layer: SurfaceLayer) -> Result<SiteSample, SiteError>;

    fn bearing_below(&self, probe: BearingProbe) -> Result<BearingHit, SiteError>;
}

/// Execute [`SiteSurface::bearing_below`] through strict contract enforcement so neither a
/// visual layer request nor a defective surface returning a visual, self-supporting, upward-snapped,
/// or macro-fallback hit can bypass structural bearing invariants.
pub fn query_verified_bearing(
    surface: &dyn SiteSurface,
    probe: BearingProbe,
    requester_id: &str,
    require_authoritative_source: bool,
) -> Result<BearingHit, SiteError> {
    probe.validate()?;
    let hit = surface.bearing_below(probe)?;
    hit.validate_for_probe(&probe)?;
    if require_authoritative_source {
        hit.validate_for_acceptance(requester_id, probe.exclude_owner_id)?;
    }
    Ok(hit)
}

// ---------------------------------------------------------------------------
// Building Seat, Bearing Edges, Entrances & Protected Openings
// ---------------------------------------------------------------------------

/// Structural perimeter or interior bearing edge belonging to a [`BuildingSeat`].
#[derive(Debug, Clone, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
pub struct BearingEdge {
    /// Start vertex index into `BuildingSeat::footprint`.
    pub start_vertex: u32,
    /// End vertex index into `BuildingSeat::footprint`.
    pub end_vertex: u32,
    /// Whether this edge carries structural vertical load.
    pub load_bearing: bool,
    /// Whether this edge may merge into a continuous party wall with an adjacent building.
    pub allow_shared_wall: bool,
    /// Perimeter bearing probe spacing along this edge (`0.25-0.50 m` = `500..=1000 Q`).
    pub sample_step_q: Q,
    /// Maximum allowable exposed air gap beneath this edge (`<= 25 mm = 50 Q` for load-bearing).
    pub max_gap_q: Q,
}

impl BearingEdge {
    /// Construct a standard load-bearing perimeter edge (`0.5 m` sampling, `25 mm` max gap).
    #[inline]
    pub const fn standard(start_vertex: u32, end_vertex: u32) -> Self {
        Self {
            start_vertex,
            end_vertex,
            load_bearing: true,
            allow_shared_wall: false,
            sample_step_q: V07_DEFAULT_BEARING_SAMPLE_STEP_Q,
            max_gap_q: V07_MAX_BEARING_GAP_Q,
        }
    }

    fn encode_bytes(&self, out: &mut Vec<u8>) {
        out.extend_from_slice(&self.start_vertex.to_le_bytes());
        out.extend_from_slice(&self.end_vertex.to_le_bytes());
        out.push(u8::from(self.load_bearing));
        out.push(u8::from(self.allow_shared_wall));
        out.extend_from_slice(&self.sample_step_q.0.to_le_bytes());
        out.extend_from_slice(&self.max_gap_q.0.to_le_bytes());
    }
}

/// Building pedestrian or cart entrance threshold that must connect to a walkable landing/street.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct EntrancePort {
    pub id: String,
    pub position_xz: PointQ,
    pub threshold_y_q: Q,
    /// Unit outward XZ direction pointing away from the facade toward the exterior landing.
    pub outward_dir_xz: [f32; 2],
    pub width_q: Q,
    pub clear_height_q: Q,
    pub required_landing_depth_q: Q,
    pub required: bool,
}

impl EntrancePort {
    /// Validate finite direction vector and positive clearance dimensions.
    pub fn validate(&self, placement_id: &str) -> Result<(), SiteError> {
        if self.id.trim().is_empty() {
            return Err(SiteError::OutOfBounds {
                field: format!("{placement_id}.entrances.id"),
                reason: "entrance id cannot be empty".to_string(),
            });
        }
        validate_finite_dir_xz(
            &format!("{placement_id}.entrance.{}.outward_dir_xz", self.id),
            self.outward_dir_xz,
        )?;
        if self.width_q.0 <= 0 {
            return Err(SiteError::OutOfBounds {
                field: format!("{placement_id}.entrance.{}.width_q", self.id),
                reason: format!("width_q {} must be > 0", self.width_q.0),
            });
        }
        if self.clear_height_q.0 <= 0 {
            return Err(SiteError::OutOfBounds {
                field: format!("{placement_id}.entrance.{}.clear_height_q", self.id),
                reason: format!("clear_height_q {} must be > 0", self.clear_height_q.0),
            });
        }
        if self.required_landing_depth_q.0 < 0 {
            return Err(SiteError::OutOfBounds {
                field: format!("{placement_id}.entrance.{}.required_landing_depth_q", self.id),
                reason: format!(
                    "required_landing_depth_q {} must be >= 0",
                    self.required_landing_depth_q.0
                ),
            });
        }
        Ok(())
    }

    fn encode_bytes(&self, out: &mut Vec<u8>) {
        encode_str_bytes(&self.id, out);
        self.position_xz.encode_bytes(out);
        out.extend_from_slice(&self.threshold_y_q.0.to_le_bytes());
        out.extend_from_slice(&canonical_f32_bits(self.outward_dir_xz[0]).to_le_bytes());
        out.extend_from_slice(&canonical_f32_bits(self.outward_dir_xz[1]).to_le_bytes());
        out.extend_from_slice(&self.width_q.0.to_le_bytes());
        out.extend_from_slice(&self.clear_height_q.0.to_le_bytes());
        out.extend_from_slice(&self.required_landing_depth_q.0.to_le_bytes());
        out.push(u8::from(self.required));
    }
}

/// Architectural or hydraulic opening category protected against earthwork or plinth backfill.
#[derive(
    Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Default, Serialize, Deserialize,
)]
#[serde(rename_all = "snake_case")]
pub enum OpeningKind {
    #[default]
    Doorway,
    BasementAccess,
    ArcadePassage,
    Lightwell,
    Culvert,
    Window,
}

impl OpeningKind {
    #[inline]
    pub const fn as_u8(self) -> u8 {
        match self {
            Self::Doorway => 0,
            Self::BasementAccess => 1,
            Self::ArcadePassage => 2,
            Self::Lightwell => 3,
            Self::Culvert => 4,
            Self::Window => 5,
        }
    }
}

/// Protected architectural or hydraulic opening belonging to a [`BuildingSeat`] (Astra Plan 6.3).
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct Opening {
    pub id: String,
    pub kind: OpeningKind,
    pub center_xz: PointQ,
    pub outward_dir_xz: [f32; 2],
    pub sill_y_q: Q,
    pub lintel_y_q: Q,
    pub width_q: Q,
    pub clear_depth_q: Q,
    pub passable: bool,
}

impl Opening {
    /// Validate finite direction vector, positive dimensions, and `sill_y_q < lintel_y_q`.
    pub fn validate(&self, placement_id: &str) -> Result<(), SiteError> {
        if self.id.trim().is_empty() {
            return Err(SiteError::OutOfBounds {
                field: format!("{placement_id}.protected_openings.id"),
                reason: "opening id cannot be empty".to_string(),
            });
        }
        validate_finite_dir_xz(
            &format!("{placement_id}.opening.{}.outward_dir_xz", self.id),
            self.outward_dir_xz,
        )?;
        if self.sill_y_q >= self.lintel_y_q {
            return Err(SiteError::OutOfBounds {
                field: format!("{placement_id}.opening.{}.vertical_span", self.id),
                reason: format!(
                    "sill_y_q {} must be strictly less than lintel_y_q {}",
                    self.sill_y_q.0, self.lintel_y_q.0
                ),
            });
        }
        if self.width_q.0 <= 0 {
            return Err(SiteError::OutOfBounds {
                field: format!("{placement_id}.opening.{}.width_q", self.id),
                reason: format!("width_q {} must be > 0", self.width_q.0),
            });
        }
        if self.clear_depth_q.0 <= 0 {
            return Err(SiteError::OutOfBounds {
                field: format!("{placement_id}.opening.{}.clear_depth_q", self.id),
                reason: format!("clear_depth_q {} must be > 0", self.clear_depth_q.0),
            });
        }
        Ok(())
    }

    /// Clear vertical height of this opening in `Q` units.
    #[inline]
    pub const fn clear_height_q(&self) -> Q {
        Q(self.lintel_y_q.0.saturating_sub(self.sill_y_q.0))
    }

    fn encode_bytes(&self, out: &mut Vec<u8>) {
        encode_str_bytes(&self.id, out);
        out.push(self.kind.as_u8());
        self.center_xz.encode_bytes(out);
        out.extend_from_slice(&canonical_f32_bits(self.outward_dir_xz[0]).to_le_bytes());
        out.extend_from_slice(&canonical_f32_bits(self.outward_dir_xz[1]).to_le_bytes());
        out.extend_from_slice(&self.sill_y_q.0.to_le_bytes());
        out.extend_from_slice(&self.lintel_y_q.0.to_le_bytes());
        out.extend_from_slice(&self.width_q.0.to_le_bytes());
        out.extend_from_slice(&self.clear_depth_q.0.to_le_bytes());
        out.push(u8::from(self.passable));
    }
}

/// Authoritative structural bearing footprint and entrance/opening contract for a placed building
/// (Astra Plan Section 6.3).
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct BuildingSeat {
    pub placement_id: String,
    pub footprint: Vec<PointQ>,
    pub bearing_edges: Vec<BearingEdge>,
    pub entrances: Vec<EntrancePort>,
    pub floor_y_q: Q,
    pub protected_openings: Vec<Opening>,
    pub support_mode: SupportMode,
}

impl BuildingSeat {
    /// Deterministic non-zero 64-bit owner identifier derived from `placement_id`, used in
    /// [`BearingProbe::exclude_owner_id`] and self-support detection.
    #[inline]
    pub fn owner_id(&self) -> u64 {
        stable_owner_id(&self.placement_id)
    }

    /// Tight quantized XZ bounding box of `self.footprint`.
    #[inline]
    pub fn bounds_xz(&self) -> Result<BoundsXZ, SiteError> {
        BoundsXZ::from_points(&self.footprint)
    }

    /// Validate all geometric, bearing-edge, entrance, and opening invariants of this seat.
    #[inline]
    pub fn validate(&self) -> Result<(), SiteError> {
        validate_building_seat(self)
    }

    /// Build a downward [`BearingProbe`] anchored at `(x_q, z_q)` beneath `floor_y_q` with
    /// `exclude_owner_id` set to `self.owner_id()` so this building can never self-support.
    #[inline]
    pub fn make_bearing_probe(
        &self,
        x_q: Q,
        z_q: Q,
        max_drop_q: Q,
        min_clearance_q: Q,
        layer: SurfaceLayer,
    ) -> BearingProbe {
        BearingProbe::new(
            x_q,
            z_q,
            self.floor_y_q,
            max_drop_q,
            min_clearance_q,
            layer,
            self.owner_id(),
        )
    }

    /// Compute an order-invariant canonical SHA-256 digest of this [`BuildingSeat`]
    /// (invariant to permutations of `bearing_edges`, `entrances`, and `protected_openings`).
    pub fn canonical_digest(&self) -> [u8; 32] {
        let mut h = Sha256::new();
        h.update(b"SEED_BUILDING_SEAT_V07");
        let bytes = self.encode_canonical_bytes();
        h.update(&bytes);
        h.finalize()
    }

    fn encode_canonical_bytes(&self) -> Vec<u8> {
        let mut out = Vec::with_capacity(256);
        encode_str_bytes(&self.placement_id, &mut out);
        out.extend_from_slice(&self.floor_y_q.0.to_le_bytes());
        out.push(self.support_mode.as_u8());

        // Footprint polygon preserves edge winding / vertex indexing order.
        out.extend_from_slice(&(self.footprint.len() as u64).to_le_bytes());
        for pt in &self.footprint {
            pt.encode_bytes(&mut out);
        }

        // Order-independent sub-collections sorted by canonical byte encoding.
        let mut edges: Vec<Vec<u8>> = self
            .bearing_edges
            .iter()
            .map(|e| {
                let mut b = Vec::with_capacity(32);
                e.encode_bytes(&mut b);
                b
            })
            .collect();
        edges.sort();
        encode_sorted_byte_list(&edges, &mut out);

        let mut entrances: Vec<Vec<u8>> = self
            .entrances
            .iter()
            .map(|e| {
                let mut b = Vec::with_capacity(64);
                e.encode_bytes(&mut b);
                b
            })
            .collect();
        entrances.sort();
        encode_sorted_byte_list(&entrances, &mut out);

        let mut openings: Vec<Vec<u8>> = self
            .protected_openings
            .iter()
            .map(|o| {
                let mut b = Vec::with_capacity(64);
                o.encode_bytes(&mut b);
                b
            })
            .collect();
        openings.sort();
        encode_sorted_byte_list(&openings, &mut out);

        out
    }
}

/// Strictly validate a [`BuildingSeat`].
///
/// Rejects:
/// - Empty or whitespace-only `placement_id`.
/// - Empty polygons, `< 3` vertices, duplicate consecutive vertices (including wrap-around),
///   degenerate zero-area polygons, and self-intersecting or fold-back footprints.
/// - Invalid `bearing_edges` (out-of-bounds indices, self-loop edge `start == end`, duplicate
///   directed edge, non-positive `sample_step_q`, negative `max_gap_q`, load-bearing gap > 25 mm,
///   or an explicit `bearing_edges` list containing zero load-bearing edges).
/// - Non-finite direction vectors, duplicate IDs, or non-positive spans on `entrances` and
///   `protected_openings`.
pub fn validate_building_seat(seat: &BuildingSeat) -> Result<(), SiteError> {
    if seat.placement_id.trim().is_empty() {
        return Err(SiteError::OutOfBounds {
            field: "building_seat.placement_id".to_string(),
            reason: "placement_id cannot be empty".to_string(),
        });
    }

    validate_polygon_q(&seat.placement_id, &seat.footprint)?;

    let vert_count = seat.footprint.len();
    let mut seen_edges: BTreeSet<(u32, u32)> = BTreeSet::new();
    let mut has_load_bearing_edge = false;
    for (idx, edge) in seat.bearing_edges.iter().enumerate() {
        if (edge.start_vertex as usize) >= vert_count || (edge.end_vertex as usize) >= vert_count {
            return Err(SiteError::OutOfBounds {
                field: format!("{}.bearing_edges[{idx}]", seat.placement_id),
                reason: format!(
                    "vertex index ({}, {}) out of bounds for {} footprint vertices",
                    edge.start_vertex, edge.end_vertex, vert_count
                ),
            });
        }
        if edge.start_vertex == edge.end_vertex {
            return Err(SiteError::UnsupportedBearing {
                id: seat.placement_id.clone(),
                reason: format!(
                    "degenerate self-loop bearing edge at vertex {}",
                    edge.start_vertex
                ),
            });
        }
        if !seen_edges.insert((edge.start_vertex, edge.end_vertex)) {
            return Err(SiteError::OutOfBounds {
                field: format!("{}.bearing_edges[{idx}]", seat.placement_id),
                reason: format!(
                    "duplicate bearing edge ({}, {})",
                    edge.start_vertex, edge.end_vertex
                ),
            });
        }
        if edge.sample_step_q.0 <= 0 {
            return Err(SiteError::OutOfBounds {
                field: format!("{}.bearing_edges[{idx}].sample_step_q", seat.placement_id),
                reason: format!("sample_step_q {} must be > 0", edge.sample_step_q.0),
            });
        }
        if edge.max_gap_q.0 < 0 {
            return Err(SiteError::OutOfBounds {
                field: format!("{}.bearing_edges[{idx}].max_gap_q", seat.placement_id),
                reason: format!("max_gap_q {} must be >= 0", edge.max_gap_q.0),
            });
        }
        if edge.load_bearing {
            has_load_bearing_edge = true;
            if edge.max_gap_q > V07_MAX_BEARING_GAP_Q {
                return Err(SiteError::OutOfBounds {
                    field: format!("{}.bearing_edges[{idx}].max_gap_q", seat.placement_id),
                    reason: format!(
                        "load-bearing max_gap_q {} exceeds hard limit {} (25 mm)",
                        edge.max_gap_q.0, V07_MAX_BEARING_GAP_Q.0
                    ),
                });
            }
        }
    }
    if !seat.bearing_edges.is_empty() && !has_load_bearing_edge {
        return Err(SiteError::UnsupportedBearing {
            id: seat.placement_id.clone(),
            reason: "explicit bearing_edges contains zero load-bearing edges".to_string(),
        });
    }

    let mut seen_entrances: BTreeSet<&str> = BTreeSet::new();
    for entrance in &seat.entrances {
        entrance.validate(&seat.placement_id)?;
        if !seen_entrances.insert(entrance.id.as_str()) {
            return Err(SiteError::OutOfBounds {
                field: format!("{}.entrances", seat.placement_id),
                reason: format!("duplicate entrance id '{}'", entrance.id),
            });
        }
    }

    let mut seen_openings: BTreeSet<&str> = BTreeSet::new();
    for opening in &seat.protected_openings {
        opening.validate(&seat.placement_id)?;
        if !seen_openings.insert(opening.id.as_str()) {
            return Err(SiteError::OutOfBounds {
                field: format!("{}.protected_openings", seat.placement_id),
                reason: format!("duplicate opening id '{}'", opening.id),
            });
        }
    }

    Ok(())
}

/// Validate a [`BuildingSeat`] together with an array of sampled [`BearingHit`]s, rejecting any
/// visual-layer hit, self-support (`hit.owner_id == seat.owner_id()`), non-structural material,
/// or unverified `MacroFallback` hit.
pub fn validate_building_seat_bearings(
    seat: &BuildingSeat,
    hits: &[BearingHit],
) -> Result<(), SiteError> {
    validate_building_seat(seat)?;
    if hits.is_empty() {
        return Err(SiteError::UnsupportedBearing {
            id: seat.placement_id.clone(),
            reason: "at least one bearing hit is required to certify building seat".to_string(),
        });
    }
    let owner_id = seat.owner_id();
    for hit in hits {
        hit.validate_for_acceptance(&seat.placement_id, owner_id)?;
    }
    Ok(())
}

// ---------------------------------------------------------------------------
// Environmental Ground Cover Contract (`GroundCover`, Astra Plan Section 5.4)
// ---------------------------------------------------------------------------

/// Environmentally driven surface cover & weathering weights (Astra Plan Section 5.4).
#[derive(Debug, Clone, Copy, PartialEq, Default, Serialize, Deserialize)]
pub struct GroundCover {
    /// Base rock lithology or substrate identifier.
    pub substrate: u8,
    /// Dressed paving / stone slab coverage in `[0.0, 1.0]`.
    pub paving: f32,
    /// Exposed soil / earth intrusion weight in `[0.0, 1.0]`.
    pub soil: f32,
    /// Shade/moisture moss colonization weight in `[0.0, 1.0]`.
    pub moss: f32,
    /// Slope-foot scree / roadside gravel accumulation weight in `[0.0, 1.0]`.
    pub gravel: f32,
    /// Route traffic wear / polish intensity in `[0.0, 1.0]`.
    pub wear: f32,
    /// Water runoff / damp drainage gradient in `[0.0, 1.0]`.
    pub runoff: f32,
    /// Snowpack accumulation weight in `[0.0, 1.0]`.
    pub snow: f32,
}

impl GroundCover {
    /// Validate that every weight is finite and within `[0.0, 1.0]`.
    #[inline]
    pub fn validate(&self) -> Result<(), SiteError> {
        validate_ground_cover(self)
    }

    /// Return a sanitized copy with finite weights clamped into `[0.0, 1.0]` and `-0.0` normalized
    /// to `+0.0`. Still rejects `NaN` / `+/-inf` with [`SiteError::NonFiniteValue`].
    pub fn clamped_finite(&self) -> Result<Self, SiteError> {
        let clamp = |field: &str, v: f32| -> Result<f32, SiteError> {
            if !v.is_finite() {
                return Err(SiteError::NonFiniteValue {
                    field: field.to_string(),
                });
            }
            let c = v.clamp(0.0, 1.0);
            Ok(if c == 0.0 { 0.0 } else { c })
        };
        Ok(Self {
            substrate: self.substrate,
            paving: clamp("ground_cover.paving", self.paving)?,
            soil: clamp("ground_cover.soil", self.soil)?,
            moss: clamp("ground_cover.moss", self.moss)?,
            gravel: clamp("ground_cover.gravel", self.gravel)?,
            wear: clamp("ground_cover.wear", self.wear)?,
            runoff: clamp("ground_cover.runoff", self.runoff)?,
            snow: clamp("ground_cover.snow", self.snow)?,
        })
    }

    /// Compute canonical SHA-256 digest of this [`GroundCover`].
    pub fn canonical_digest(&self) -> [u8; 32] {
        let mut h = Sha256::new();
        h.update(b"SEED_GROUND_COVER_V07");
        let mut buf = Vec::with_capacity(32);
        self.encode_bytes(&mut buf);
        h.update(&buf);
        h.finalize()
    }

    fn encode_bytes(&self, out: &mut Vec<u8>) {
        out.push(self.substrate);
        for v in [
            self.paving,
            self.soil,
            self.moss,
            self.gravel,
            self.wear,
            self.runoff,
            self.snow,
        ] {
            out.extend_from_slice(&canonical_f32_bits(v).to_le_bytes());
        }
    }
}

/// Strictly validate that every floating-point weight of [`GroundCover`] is finite and within `[0.0, 1.0]`.
pub fn validate_ground_cover(cover: &GroundCover) -> Result<(), SiteError> {
    for (name, val) in [
        ("ground_cover.paving", cover.paving),
        ("ground_cover.soil", cover.soil),
        ("ground_cover.moss", cover.moss),
        ("ground_cover.gravel", cover.gravel),
        ("ground_cover.wear", cover.wear),
        ("ground_cover.runoff", cover.runoff),
        ("ground_cover.snow", cover.snow),
    ] {
        if !val.is_finite() {
            return Err(SiteError::NonFiniteValue {
                field: name.to_string(),
            });
        }
        if !(0.0..=1.0).contains(&val) {
            return Err(SiteError::OutOfBounds {
                field: name.to_string(),
                reason: format!("weight {val} must be within [0.0, 1.0]"),
            });
        }
    }
    Ok(())
}

// ---------------------------------------------------------------------------
// Explicit Multi-Level Structural Support Graph (`SupportLink`, Astra Plan 6.5)
// ---------------------------------------------------------------------------

/// Directed load-transfer link asserting that `child_id` is structurally supported by `parent_id`
/// over `bearing_polygon` at elevation `socket_y_q` (Astra Plan Section 6.5).
#[derive(Debug, Clone, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
pub struct SupportLink {
    pub child_id: String,
    pub parent_id: String,
    pub bearing_polygon: Vec<PointQ>,
    pub socket_y_q: Q,
    pub kind: SupportKind,
}

impl SupportLink {
    /// Validate single-link invariants: non-empty IDs, non-self-loop, and valid simple polygon.
    pub fn validate(&self) -> Result<(), SiteError> {
        if self.child_id.trim().is_empty() {
            return Err(SiteError::OutOfBounds {
                field: "support_link.child_id".to_string(),
                reason: "child_id cannot be empty".to_string(),
            });
        }
        if self.parent_id.trim().is_empty() {
            return Err(SiteError::OutOfBounds {
                field: "support_link.parent_id".to_string(),
                reason: "parent_id cannot be empty".to_string(),
            });
        }
        if self.child_id == self.parent_id {
            return Err(SiteError::CyclicSupportGraph {
                cycle: vec![self.child_id.clone(), self.parent_id.clone()],
            });
        }
        validate_polygon_q(&self.child_id, &self.bearing_polygon)?;
        Ok(())
    }

    /// Compute canonical SHA-256 digest of this [`SupportLink`].
    pub fn canonical_digest(&self) -> [u8; 32] {
        let mut h = Sha256::new();
        h.update(b"SEED_SUPPORT_LINK_V07");
        let bytes = self.encode_canonical_bytes();
        h.update(&bytes);
        h.finalize()
    }

    fn encode_canonical_bytes(&self) -> Vec<u8> {
        let mut out = Vec::with_capacity(128);
        encode_str_bytes(&self.child_id, &mut out);
        encode_str_bytes(&self.parent_id, &mut out);
        out.extend_from_slice(&self.socket_y_q.0.to_le_bytes());
        out.push(self.kind.as_u8());
        out.extend_from_slice(&(self.bearing_polygon.len() as u64).to_le_bytes());
        for pt in &self.bearing_polygon {
            pt.encode_bytes(&mut out);
        }
        out
    }
}

/// Deterministic validation summary returned by [`validate_support_graph`].
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct SupportGraphSummary {
    /// Canonical topological build order from structural roots upward to highest children.
    pub topological_order: Vec<String>,
    /// Sorted distinct root IDs reached by the validated support graph.
    pub reached_roots: Vec<String>,
    /// Longest directed chain from any child node to a structural root (`0` if empty).
    pub max_depth: u32,
    /// Total number of validated support links.
    pub link_count: usize,
}

/// Validate a directed support graph (`child -> parent` links) for:
/// 1. Individual link validity (non-empty IDs, valid non-self-intersecting `bearing_polygon`).
/// 2. Strict acyclicity (rejects 1-cycles/self-support and multi-node cycles with
///    [`SiteError::CyclicSupportGraph`]).
/// 3. Root reachability: every non-root node and every parent chain must reach a declared valid
///    structural root in `root_ids` (rejects dangling ancestors with [`SiteError::MissingSupportRoot`]).
///
/// Output ordering and error reporting are 100% deterministic and invariant to input slice order.
pub fn validate_support_graph(
    links: &[SupportLink],
    root_ids: &[&str],
) -> Result<SupportGraphSummary, SiteError> {
    let mut roots: BTreeSet<&str> = BTreeSet::new();
    for &r in root_ids {
        if r.trim().is_empty() {
            return Err(SiteError::OutOfBounds {
                field: "support_graph.root_ids".to_string(),
                reason: "structural root ID cannot be empty".to_string(),
            });
        }
        roots.insert(r);
    }

    if links.is_empty() {
        return Ok(SupportGraphSummary {
            topological_order: Vec::new(),
            reached_roots: Vec::new(),
            max_depth: 0,
            link_count: 0,
        });
    }

    // Build canonical sorted adjacency maps so validation is invariant to input slice order.
    let mut canonical_links: Vec<&SupportLink> = links.iter().collect();
    canonical_links.sort_by(|a, b| {
        a.child_id
            .cmp(&b.child_id)
            .then_with(|| a.parent_id.cmp(&b.parent_id))
            .then_with(|| a.socket_y_q.cmp(&b.socket_y_q))
            .then_with(|| a.kind.cmp(&b.kind))
    });

    // parents_of[child] = sorted set of parents supporting `child`
    let mut parents_of: BTreeMap<&str, BTreeSet<&str>> = BTreeMap::new();
    // children_of[parent] = sorted set of children supported by `parent`
    let mut children_of: BTreeMap<&str, BTreeSet<&str>> = BTreeMap::new();
    let mut all_nodes: BTreeSet<&str> = BTreeSet::new();

    for link in &canonical_links {
        link.validate()?;
        let child = link.child_id.as_str();
        let parent = link.parent_id.as_str();
        parents_of.entry(child).or_default().insert(parent);
        children_of.entry(parent).or_default().insert(child);
        all_nodes.insert(child);
        all_nodes.insert(parent);
    }

    // 1. Cycle detection via deterministic 3-color DFS over child -> parent edges.
    //    0 = unvisited, 1 = on active recursion stack, 2 = completely verified acyclic.
    let mut color: BTreeMap<&str, u8> = BTreeMap::new();
    let mut stack: Vec<&str> = Vec::new();
    for &node in &all_nodes {
        if color.get(node).copied().unwrap_or(0) == 0 {
            dfs_detect_cycle(node, &parents_of, &mut color, &mut stack)?;
        }
    }

    // 2. Root reachability: every terminal node (no outgoing `child -> parent` link) MUST be
    //    listed in `roots`. Because the graph is finite and acyclic, this guarantees that every
    //    dependency branch terminates at an authorized structural root with zero dangling parents.
    let mut reached_roots: BTreeSet<String> = BTreeSet::new();
    for &node in &all_nodes {
        let has_parents = parents_of.get(node).is_some_and(|ps| !ps.is_empty());
        if !has_parents {
            if roots.contains(node) {
                reached_roots.insert(node.to_string());
            } else {
                // Report deterministically the lexicographically smallest direct child referencing
                // this dangling parent.
                let dependent = children_of
                    .get(node)
                    .and_then(|cs| cs.iter().next().copied())
                    .unwrap_or(node);
                return Err(SiteError::MissingSupportRoot {
                    node_id: dependent.to_string(),
                    missing_parent_id: node.to_string(),
                });
            }
        } else if roots.contains(node) {
            reached_roots.insert(node.to_string());
        }
    }

    // 3. Deterministic Kahn topological sort from roots upward to uppermost children + max depth.
    let mut unresolved_parents: BTreeMap<&str, usize> = BTreeMap::new();
    let mut ready: BTreeSet<&str> = BTreeSet::new();
    let mut depth: BTreeMap<&str, u32> = BTreeMap::new();

    for &node in &all_nodes {
        let deg = parents_of.get(node).map_or(0, BTreeSet::len);
        unresolved_parents.insert(node, deg);
        if deg == 0 {
            ready.insert(node);
            depth.insert(node, 0);
        }
    }

    let mut topological_order: Vec<String> = Vec::with_capacity(all_nodes.len());
    let mut max_depth: u32 = 0;

    while let Some(curr) = ready.pop_first() {
        let curr_depth = depth.get(curr).copied().unwrap_or(0);
        if curr_depth > max_depth {
            max_depth = curr_depth;
        }
        topological_order.push(curr.to_string());

        if let Some(children) = children_of.get(curr) {
            for &child in children {
                let next_d = curr_depth.saturating_add(1);
                depth
                    .entry(child)
                    .and_modify(|d| {
                        if next_d > *d {
                            *d = next_d;
                        }
                    })
                    .or_insert(next_d);
                if let Some(rem) = unresolved_parents.get_mut(child) {
                    *rem = rem.saturating_sub(1);
                    if *rem == 0 {
                        ready.insert(child);
                    }
                }
            }
        }
    }

    Ok(SupportGraphSummary {
        topological_order,
        reached_roots: reached_roots.into_iter().collect(),
        max_depth,
        link_count: links.len(),
    })
}

fn dfs_detect_cycle<'a>(
    node: &'a str,
    parents_of: &BTreeMap<&'a str, BTreeSet<&'a str>>,
    color: &mut BTreeMap<&'a str, u8>,
    stack: &mut Vec<&'a str>,
) -> Result<(), SiteError> {
    color.insert(node, 1);
    stack.push(node);

    if let Some(parents) = parents_of.get(node) {
        for &parent in parents {
            match color.get(parent).copied().unwrap_or(0) {
                0 => dfs_detect_cycle(parent, parents_of, color, stack)?,
                1 => {
                    let start = stack.iter().position(|&n| n == parent).unwrap_or(0);
                    let mut cycle: Vec<String> =
                        stack[start..].iter().map(|&s| s.to_string()).collect();
                    cycle.push(parent.to_string());
                    return Err(SiteError::CyclicSupportGraph { cycle });
                }
                _ => {}
            }
        }
    }

    stack.pop();
    color.insert(node, 2);
    Ok(())
}

// ---------------------------------------------------------------------------
// Mid/Far Canopy Continuity Contract (`CanopyPatch`, Wave 2 `WP-070-N`)
// ---------------------------------------------------------------------------

/// Coherent forest canopy patch bridging near GLB trees (`0-35 m`), simplified mid-range
/// MultiMeshes (`35-120 m`), tree-cluster canopies (`120-450 m`), and horizon treeline bands
/// (Astra Plan Section 8.2 & `WP-070-N`).
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
pub struct CanopyPatch {
    pub bounds: BoundsXZ,
    /// Canopy closure / cover density in `[0.0, 1.0]`.
    pub density: f32,
    /// Mean canopy top height above terrain in meters (`>= 0.0`).
    pub canopy_height_m: f32,
    /// Stable catalog species ID of the dominant canopy species.
    pub dominant_species: u32,
    /// Tree age / crown-height dispersion factor in `[0.0, 1.0]`.
    pub age_variance: f32,
}

impl CanopyPatch {
    /// Validate bounds, finite scalar attributes, and unit-range density/variance.
    #[inline]
    pub fn validate(&self) -> Result<(), SiteError> {
        validate_canopy_patch(self)
    }

    /// Compute canonical SHA-256 digest of this [`CanopyPatch`].
    pub fn canonical_digest(&self) -> [u8; 32] {
        let mut h = Sha256::new();
        h.update(b"SEED_CANOPY_PATCH_V07");
        let bytes = self.encode_canonical_bytes();
        h.update(&bytes);
        h.finalize()
    }

    fn encode_canonical_bytes(&self) -> Vec<u8> {
        let mut out = Vec::with_capacity(48);
        self.bounds.encode_bytes(&mut out);
        out.extend_from_slice(&canonical_f32_bits(self.density).to_le_bytes());
        out.extend_from_slice(&canonical_f32_bits(self.canopy_height_m).to_le_bytes());
        out.extend_from_slice(&self.dominant_species.to_le_bytes());
        out.extend_from_slice(&canonical_f32_bits(self.age_variance).to_le_bytes());
        out
    }
}

/// Strictly validate a [`CanopyPatch`].
pub fn validate_canopy_patch(patch: &CanopyPatch) -> Result<(), SiteError> {
    patch.bounds.validate()?;
    for (name, val) in [
        ("canopy_patch.density", patch.density),
        ("canopy_patch.canopy_height_m", patch.canopy_height_m),
        ("canopy_patch.age_variance", patch.age_variance),
    ] {
        if !val.is_finite() {
            return Err(SiteError::NonFiniteValue {
                field: name.to_string(),
            });
        }
    }
    if !(0.0..=1.0).contains(&patch.density) {
        return Err(SiteError::OutOfBounds {
            field: "canopy_patch.density".to_string(),
            reason: format!("density {} must be in [0.0, 1.0]", patch.density),
        });
    }
    if patch.canopy_height_m < 0.0 {
        return Err(SiteError::OutOfBounds {
            field: "canopy_patch.canopy_height_m".to_string(),
            reason: format!(
                "canopy_height_m {} must be >= 0.0",
                patch.canopy_height_m
            ),
        });
    }
    if !(0.0..=1.0).contains(&patch.age_variance) {
        return Err(SiteError::OutOfBounds {
            field: "canopy_patch.age_variance".to_string(),
            reason: format!("age_variance {} must be in [0.0, 1.0]", patch.age_variance),
        });
    }
    Ok(())
}

// ---------------------------------------------------------------------------
// Order-Invariant Canonical Digest & Bundle
// ---------------------------------------------------------------------------

/// Aggregated v0.7.0 site contract payload suitable for serialization, validation, and hashing.
#[derive(Debug, Clone, PartialEq, Default, Serialize, Deserialize)]
pub struct SiteContractBundle {
    pub revision: SiteRevision,
    #[serde(default)]
    pub building_seats: Vec<BuildingSeat>,
    #[serde(default)]
    pub support_links: Vec<SupportLink>,
    #[serde(default)]
    pub canopy_patches: Vec<CanopyPatch>,
    #[serde(default)]
    pub ground_covers: Vec<(PointQ, GroundCover)>,
}

impl SiteContractBundle {
    /// Validate revision, seats, support graph (against `root_ids`), canopy patches, and ground covers.
    pub fn validate(&self, root_ids: &[&str]) -> Result<SupportGraphSummary, SiteError> {
        self.revision.validate()?;
        let mut seen_seats: BTreeSet<&str> = BTreeSet::new();
        for seat in &self.building_seats {
            validate_building_seat(seat)?;
            if !seen_seats.insert(seat.placement_id.as_str()) {
                return Err(SiteError::OutOfBounds {
                    field: "site_contract_bundle.building_seats".to_string(),
                    reason: format!("duplicate building seat placement_id '{}'", seat.placement_id),
                });
            }
        }
        let support_summary = validate_support_graph(&self.support_links, root_ids)?;
        for patch in &self.canopy_patches {
            validate_canopy_patch(patch)?;
        }
        for (_, cover) in &self.ground_covers {
            validate_ground_cover(cover)?;
        }
        Ok(support_summary)
    }

    /// Compute an order-invariant canonical SHA-256 digest of the full bundle.
    pub fn compute_digest(&self) -> [u8; 32] {
        compute_site_contract_digest_with_ground_cover(
            &self.revision,
            &self.building_seats,
            &self.support_links,
            &self.canopy_patches,
            &self.ground_covers,
        )
    }

    /// Lowercase 64-character hex encoding of [`Self::compute_digest`].
    #[inline]
    pub fn digest_hex(&self) -> String {
        digest_to_hex(&self.compute_digest())
    }
}

/// Compute an order-invariant canonical SHA-256 digest over a [`SiteRevision`], [`BuildingSeat`]
/// slice, [`SupportLink`] slice, and [`CanopyPatch`] slice.
///
/// Permuting any input slice (or any order-independent sub-slice inside a [`BuildingSeat`], such
/// as `bearing_edges`, `entrances`, or `protected_openings`), or replacing `+0.0_f32` with
/// `-0.0_f32`, produces the exact same 32-byte digest.
pub fn compute_site_contract_digest(
    revision: &SiteRevision,
    building_seats: &[BuildingSeat],
    support_links: &[SupportLink],
    canopy_patches: &[CanopyPatch],
) -> [u8; 32] {
    compute_site_contract_digest_with_ground_cover(
        revision,
        building_seats,
        support_links,
        canopy_patches,
        &[],
    )
}

/// Order-invariant canonical SHA-256 digest including optional positioned [`GroundCover`] samples.
pub fn compute_site_contract_digest_with_ground_cover(
    revision: &SiteRevision,
    building_seats: &[BuildingSeat],
    support_links: &[SupportLink],
    canopy_patches: &[CanopyPatch],
    ground_covers: &[(PointQ, GroundCover)],
) -> [u8; 32] {
    let mut h = Sha256::new();
    h.update(V07_SITE_CONTRACT_DOMAIN_TAG);

    h.update(b"REV");
    revision.encode_canonical_into(&mut h);

    h.update(b"SEATS");
    let mut seat_records: Vec<Vec<u8>> = building_seats
        .iter()
        .map(BuildingSeat::encode_canonical_bytes)
        .collect();
    seat_records.sort();
    hash_sorted_records(&mut h, &seat_records);

    h.update(b"LINKS");
    let mut link_records: Vec<Vec<u8>> = support_links
        .iter()
        .map(SupportLink::encode_canonical_bytes)
        .collect();
    link_records.sort();
    hash_sorted_records(&mut h, &link_records);

    h.update(b"CANOPY");
    let mut canopy_records: Vec<Vec<u8>> = canopy_patches
        .iter()
        .map(CanopyPatch::encode_canonical_bytes)
        .collect();
    canopy_records.sort();
    hash_sorted_records(&mut h, &canopy_records);

    if !ground_covers.is_empty() {
        h.update(b"COVER");
        let mut cover_records: Vec<Vec<u8>> = ground_covers
            .iter()
            .map(|(pt, cover)| {
                let mut b = Vec::with_capacity(48);
                pt.encode_bytes(&mut b);
                cover.encode_bytes(&mut b);
                b
            })
            .collect();
        cover_records.sort();
        hash_sorted_records(&mut h, &cover_records);
    }

    h.finalize()
}

/// Deterministic non-zero 64-bit owner ID derived via SHA-256 from any string identifier.
pub fn stable_owner_id(identifier: &str) -> u64 {
    let mut h = Sha256::new();
    h.update(b"SEED_OWNER_ID_V07");
    h.update(&(identifier.len() as u64).to_le_bytes());
    h.update(identifier.as_bytes());
    let d = h.finalize();
    let raw = u64::from_le_bytes([d[0], d[1], d[2], d[3], d[4], d[5], d[6], d[7]]);
    if raw == 0 { 1 } else { raw }
}

// ---------------------------------------------------------------------------
// Exact Overflow-Free Integer Polygon Geometry on `PointQ`
// ---------------------------------------------------------------------------

/// Validate a 2D quantized XZ polygon (`&[PointQ]`).
///
/// Enforces:
/// - Non-empty and at least 3 vertices (`EmptyPolygon`).
/// - No consecutive duplicate vertices, including wrap-around `last == first` (`EmptyPolygon`).
/// - No repeated non-consecutive vertices / pinched figure-eight bowties (`SelfIntersectingFootprint`).
/// - No self-intersecting non-adjacent edges and no 180-degree fold-back adjacent edges
///   (`SelfIntersectingFootprint`).
/// - Strictly non-zero signed area (`EmptyPolygon`).
pub fn validate_polygon_q(id: &str, poly: &[PointQ]) -> Result<(), SiteError> {
    let n = poly.len();
    if n == 0 {
        return Err(SiteError::EmptyPolygon {
            id: id.to_string(),
            reason: "polygon has 0 vertices".to_string(),
        });
    }
    if n < 3 {
        return Err(SiteError::EmptyPolygon {
            id: id.to_string(),
            reason: format!("polygon requires >= 3 vertices, got {n}"),
        });
    }

    // 1. Reject duplicate consecutive vertices (including wrap-around `last == first`).
    for i in 0..n {
        let a = poly[i];
        let b = poly[(i + 1) % n];
        if a == b {
            return Err(SiteError::EmptyPolygon {
                id: id.to_string(),
                reason: format!("duplicate consecutive vertex at index {i}"),
            });
        }
    }

    // 2. Reject degenerate all-collinear zero-area polygons before edge-crossing checks so a
    //    purely 1D line segment is classified cleanly as `EmptyPolygon`.
    if poly[2..].iter().all(|&p| orient_2d_q(poly[0], poly[1], p) == 0) {
        return Err(SiteError::EmptyPolygon {
            id: id.to_string(),
            reason: "degenerate zero-area polygon".to_string(),
        });
    }

    // 3. Reject any repeated non-consecutive vertex (pinched self-touching polygon).
    let mut unique_verts: BTreeSet<PointQ> = BTreeSet::new();
    for &v in poly {
        if !unique_verts.insert(v) {
            return Err(SiteError::SelfIntersectingFootprint { id: id.to_string() });
        }
    }

    // 4. Reject 180-degree fold-back adjacent edges while permitting straight collinear wall splits.
    for i in 0..n {
        let prev = poly[(i + n - 1) % n];
        let curr = poly[i];
        let next = poly[(i + 1) % n];
        if orient_2d_q(prev, curr, next) == 0 && dot_sign_q(prev, curr, next) > 0 {
            return Err(SiteError::SelfIntersectingFootprint { id: id.to_string() });
        }
    }

    // 5. Reject any intersecting or overlapping non-adjacent edges.
    if polygon_is_self_intersecting_q(poly) {
        return Err(SiteError::SelfIntersectingFootprint { id: id.to_string() });
    }

    // 6. Final signed-area guard against any remaining zero-area degeneracy.
    if polygon_is_zero_area_q(poly) {
        return Err(SiteError::EmptyPolygon {
            id: id.to_string(),
            reason: "degenerate zero-area polygon".to_string(),
        });
    }

    Ok(())
}

/// Exact overflow-free orientation sign of ordered triplet `(a, b, c)` in XZ:
/// - `+1` if `(b - a) x (c - a) > 0`
/// - `0` if collinear
/// - `-1` if `(b - a) x (c - a) < 0`
///
/// Exact across the entire `i64` coordinate range `[Q::MIN, Q::MAX]` with zero overflow.
#[inline]
pub fn orient_2d_q(a: PointQ, b: PointQ, c: PointQ) -> i8 {
    let dx1 = i128::from(b.x_q.0) - i128::from(a.x_q.0);
    let dz1 = i128::from(b.z_q.0) - i128::from(a.z_q.0);
    let dx2 = i128::from(c.x_q.0) - i128::from(a.x_q.0);
    let dz2 = i128::from(c.z_q.0) - i128::from(a.z_q.0);
    cmp_signed_products_u64_range(dx1, dz2, dz1, dx2)
}

/// Return `true` iff any two non-adjacent edges of `poly` intersect or touch.
pub fn polygon_is_self_intersecting_q(poly: &[PointQ]) -> bool {
    let n = poly.len();
    if n < 4 {
        return false;
    }
    for i in 0..n {
        let a1 = poly[i];
        let a2 = poly[(i + 1) % n];
        for j in (i + 1)..n {
            if j == i + 1 || (i == 0 && j == n - 1) {
                continue;
            }
            let b1 = poly[j];
            let b2 = poly[(j + 1) % n];
            if segments_intersect_q(a1, a2, b1, b2) {
                return true;
            }
        }
    }
    false
}

/// Exact integer point-in-polygon test in XZ (returns `true` on boundary and strictly inside).
pub fn point_in_polygon_q(pt: PointQ, poly: &[PointQ]) -> bool {
    let n = poly.len();
    if n < 3 {
        return false;
    }
    let mut winding: i32 = 0;
    for i in 0..n {
        let a = poly[i];
        let b = poly[(i + 1) % n];
        let o = orient_2d_q(a, b, pt);
        if o == 0 && on_segment_q(a, b, pt) {
            return true;
        }
        if a.z_q <= pt.z_q {
            if b.z_q > pt.z_q && o > 0 {
                winding += 1;
            }
        } else if b.z_q <= pt.z_q && o < 0 {
            winding -= 1;
        }
    }
    winding != 0
}

/// Exact integer check for whether closed segments `[a1, a2]` and `[b1, b2]` intersect.
pub fn segments_intersect_q(a1: PointQ, a2: PointQ, b1: PointQ, b2: PointQ) -> bool {
    let o1 = orient_2d_q(a1, a2, b1);
    let o2 = orient_2d_q(a1, a2, b2);
    let o3 = orient_2d_q(b1, b2, a1);
    let o4 = orient_2d_q(b1, b2, a2);

    if (o1 != 0 && o2 != 0 && o1 != o2) && (o3 != 0 && o4 != 0 && o3 != o4) {
        return true;
    }
    (o1 == 0 && on_segment_q(a1, a2, b1))
        || (o2 == 0 && on_segment_q(a1, a2, b2))
        || (o3 == 0 && on_segment_q(b1, b2, a1))
        || (o4 == 0 && on_segment_q(b1, b2, a2))
}

#[inline]
fn on_segment_q(a: PointQ, b: PointQ, p: PointQ) -> bool {
    let min_x = a.x_q.min(b.x_q);
    let max_x = a.x_q.max(b.x_q);
    let min_z = a.z_q.min(b.z_q);
    let max_z = a.z_q.max(b.z_q);
    p.x_q >= min_x && p.x_q <= max_x && p.z_q >= min_z && p.z_q <= max_z
}

/// Sign (`-1`, `0`, `+1`) of `(prev - curr) . (next - curr)` without `i128` overflow.
#[inline]
fn dot_sign_q(prev: PointQ, curr: PointQ, next: PointQ) -> i8 {
    let dx1 = i128::from(prev.x_q.0) - i128::from(curr.x_q.0);
    let dz1 = i128::from(prev.z_q.0) - i128::from(curr.z_q.0);
    let dx2 = i128::from(next.x_q.0) - i128::from(curr.x_q.0);
    let dz2 = i128::from(next.z_q.0) - i128::from(curr.z_q.0);
    // `(dx1 * dx2) + (dz1 * dz2) = (dx1 * dx2) - (-dz1 * dz2)`
    cmp_signed_products_u64_range(dx1, dx2, -dz1, dz2)
}

/// Compare `a * b` against `c * d` where every operand satisfies `|x| <= u64::MAX`, guaranteeing
/// exact `u128` product magnitudes with zero overflow.
#[inline]
fn cmp_signed_products_u64_range(a: i128, b: i128, c: i128, d: i128) -> i8 {
    let s1 = sign_i128(a) * sign_i128(b);
    let s2 = sign_i128(c) * sign_i128(d);
    if s1 > s2 {
        return 1;
    }
    if s1 < s2 {
        return -1;
    }
    if s1 == 0 {
        return 0;
    }
    let m1 = a.unsigned_abs() * b.unsigned_abs();
    let m2 = c.unsigned_abs() * d.unsigned_abs();
    let ord = if s1 > 0 { m1.cmp(&m2) } else { m2.cmp(&m1) };
    match ord {
        Ordering::Greater => 1,
        Ordering::Less => -1,
        Ordering::Equal => 0,
    }
}

#[inline]
const fn sign_i128(v: i128) -> i8 {
    if v > 0 {
        1
    } else if v < 0 {
        -1
    } else {
        0
    }
}

/// Return `true` iff a simple polygon has zero area (all vertices collinear).
///
/// For any non-self-intersecting polygon, zero area holds iff every consecutive triangle
/// `(poly[0], poly[i], poly[i+1])` has zero orientation, or the exact shoelace sum cancels to zero.
fn polygon_is_zero_area_q(poly: &[PointQ]) -> bool {
    let n = poly.len();
    if n < 3 {
        return true;
    }
    // Fast exact collinearity test using overflow-free `orient_2d_q`: if every vertex is
    // collinear with `(poly[0], poly[1])`, area is identically zero.
    let mut all_collinear = true;
    for &p in &poly[2..] {
        if orient_2d_q(poly[0], poly[1], p) != 0 {
            all_collinear = false;
            break;
        }
    }
    if all_collinear {
        return true;
    }

    // Exact signed shoelace twice-area shifted to `poly[0]`.
    let origin = poly[0];
    let mut sum: i128 = 0;
    let mut overflowed = false;
    for i in 1..(n - 1) {
        let a = poly[i];
        let b = poly[i + 1];
        let ax = i128::from(a.x_q.0) - i128::from(origin.x_q.0);
        let az = i128::from(a.z_q.0) - i128::from(origin.z_q.0);
        let bx = i128::from(b.x_q.0) - i128::from(origin.x_q.0);
        let bz = i128::from(b.z_q.0) - i128::from(origin.z_q.0);
        if let (Some(p1), Some(p2)) = (ax.checked_mul(bz), az.checked_mul(bx)) {
            if let Some(tri) = p1.checked_sub(p2).and_then(|d| sum.checked_add(d)) {
                sum = tri;
                continue;
            }
        }
        overflowed = true;
        break;
    }
    if !overflowed {
        return sum == 0;
    }
    // Only reachable for extreme `> 10^14 m` polygons where `all_collinear` is already false;
    // any non-self-intersecting polygon with a non-collinear vertex has strictly positive area.
    false
}

// ---------------------------------------------------------------------------
// Authoritative Multi-Layer Reference Surface (`LayeredSiteSurface`)
// ---------------------------------------------------------------------------

/// Pure-Rust multi-layer [`SiteSurface`] implementation backed by frozen `Natural (S0)`,
/// `Engineered (S1)`, and `Bearing` [`SparseColumnWorld`] layers plus strictly isolated `Visual`
/// micro-relief offsets.
///
/// Enforces Astra Plan Section 5.1 invariants by construction:
/// - `Visual` offsets can only be observed via `sample(..., SurfaceLayer::Visual)` and NEVER alter
///   `Natural`, `Engineered`, or `Bearing` samples or [`SiteSurface::bearing_below`] results.
/// - `bearing_below` rejects [`SurfaceLayer::Visual`] with [`SiteError::InvalidLayerForBearing`].
/// - `bearing_below` skips spans matching `probe.exclude_owner_id` so bridges, decks, and buildings
///   cannot self-support on their own slabs.
#[derive(Debug, Clone)]
pub struct LayeredSiteSurface {
    pub revision: SiteRevision,
    pub bounds: Option<BoundsXZ>,
    pub natural: SparseColumnWorld,
    pub engineered: SparseColumnWorld,
    pub bearing: SparseColumnWorld,
    /// Optional visual-only vertical micro-relief offsets keyed by global `(cell_x, cell_z)`.
    /// Strictly isolated to [`SurfaceLayer::Visual`]; never consulted for structural bearing.
    pub visual_offsets_q: BTreeMap<(i64, i64), Q>,
}

impl LayeredSiteSurface {
    /// Construct a new [`LayeredSiteSurface`] from frozen `S0`, `S1`, and `Bearing` column worlds.
    pub fn new(
        revision: SiteRevision,
        bounds: Option<BoundsXZ>,
        natural: SparseColumnWorld,
        engineered: SparseColumnWorld,
        bearing: SparseColumnWorld,
    ) -> Result<Self, SiteError> {
        revision.validate()?;
        if let Some(b) = bounds {
            b.validate()?;
        }
        Ok(Self {
            revision,
            bounds,
            natural,
            engineered,
            bearing,
            visual_offsets_q: BTreeMap::new(),
        })
    }

    /// Record a visual-only micro-relief offset at `(cell_x, cell_z)`.
    #[inline]
    pub fn set_visual_offset_q(&mut self, cell_x: i64, cell_z: i64, delta_q: Q) {
        self.visual_offsets_q.insert((cell_x, cell_z), delta_q);
    }

    fn world_for_bearing_layer(&self, layer: SurfaceLayer) -> Result<&SparseColumnWorld, SiteError> {
        match layer {
            SurfaceLayer::Natural => Ok(&self.natural),
            SurfaceLayer::Engineered => Ok(&self.engineered),
            SurfaceLayer::Bearing => Ok(&self.bearing),
            SurfaceLayer::Visual => Err(SiteError::InvalidLayerForBearing { layer }),
        }
    }

    fn check_bounds(&self, x_q: Q, z_q: Q) -> Result<(), SiteError> {
        if let Some(b) = self.bounds {
            if !b.contains_point(PointQ::new(x_q, z_q)) {
                return Err(SiteError::OutOfBounds {
                    field: "site_surface.xz".to_string(),
                    reason: format!(
                        "point ({}, {}) lies outside site bounds x=[{}, {}], z=[{}, {}]",
                        x_q.0, z_q.0, b.min_x_q.0, b.max_x_q.0, b.min_z_q.0, b.max_z_q.0
                    ),
                });
            }
        }
        Ok(())
    }

    fn highest_span_at<'a>(
        world: &'a SparseColumnWorld,
        x_q: Q,
        z_q: Q,
    ) -> Result<(i64, i64, Option<(usize, &'a super::types::SolidSpan, Q)>), SiteError> {
        let cell_q = world.cell_size_q()?;
        let cx = world_q_to_cell(x_q, cell_q)?;
        let cz = world_q_to_cell(z_q, cell_q)?;
        let Some(col) = world.column_at_cell(cx, cz) else {
            return Ok((cx, cz, None));
        };
        for (idx, span) in col.spans().iter().enumerate().rev() {
            if span.is_walkable() || SpanFlags::has(span.flags, SpanFlags::LOAD_BEARING) {
                return Ok((cx, cz, Some((idx, span, col.clearance_above(idx)))));
            }
        }
        Ok((cx, cz, None))
    }

    fn estimate_normal(world: &SparseColumnWorld, cx: i64, cz: i64, center_y_q: Q) -> [f32; 3] {
        let sample_h = |gx: i64, gz: i64| -> f64 {
            world
                .column_at_cell(gx, gz)
                .and_then(|col| {
                    col.spans()
                        .iter()
                        .rev()
                        .find(|s| s.is_walkable() || SpanFlags::has(s.flags, SpanFlags::LOAD_BEARING))
                        .map(|s| q_to_meters(s.hi_q))
                })
                .unwrap_or_else(|| q_to_meters(center_y_q))
        };
        let hl = sample_h(cx - 1, cz);
        let hr = sample_h(cx + 1, cz);
        let hd = sample_h(cx, cz - 1);
        let hu = sample_h(cx, cz + 1);
        let span_m = (2.0 * f64::from(world.cell_size_m)).max(1e-6);
        let dx = (hr - hl) / span_m;
        let dz = (hu - hd) / span_m;
        let nx = -dx;
        let ny = 1.0;
        let nz = -dz;
        let len = (nx * nx + ny * ny + nz * nz).sqrt().max(1e-9);
        [(nx / len) as f32, (ny / len) as f32, (nz / len) as f32]
    }
}

impl SiteSurface for LayeredSiteSurface {
    fn sample(&self, x_q: Q, z_q: Q, layer: SurfaceLayer) -> Result<SiteSample, SiteError> {
        self.check_bounds(x_q, z_q)?;

        let (_, _, nat_hit) = Self::highest_span_at(&self.natural, x_q, z_q)?;
        let (eng_cx, eng_cz, eng_hit) = Self::highest_span_at(&self.engineered, x_q, z_q)?;
        let (bear_cx, bear_cz, bear_hit) = Self::highest_span_at(&self.bearing, x_q, z_q)?;

        let active_world = match layer {
            SurfaceLayer::Natural => &self.natural,
            SurfaceLayer::Engineered => &self.engineered,
            SurfaceLayer::Bearing | SurfaceLayer::Visual => &self.bearing,
        };
        let (cx, cz, active_hit) = match layer {
            SurfaceLayer::Natural => {
                let (c0, c1, h0) = Self::highest_span_at(&self.natural, x_q, z_q)?;
                (c0, c1, h0)
            }
            SurfaceLayer::Engineered => (eng_cx, eng_cz, eng_hit.or(nat_hit)),
            SurfaceLayer::Bearing | SurfaceLayer::Visual => {
                (bear_cx, bear_cz, bear_hit.or(eng_hit).or(nat_hit))
            }
        };

        let Some((_, active_span, _)) = active_hit else {
            return Err(SiteError::OutOfBounds {
                field: "site_surface.column".to_string(),
                reason: format!("no surface span present at ({}, {})", x_q.0, z_q.0),
            });
        };

        let natural_y_q = nat_hit.map_or(active_span.hi_q, |(_, s, _)| s.hi_q);
        let mut engineered_y_q = eng_hit
            .or(bear_hit)
            .map_or(natural_y_q, |(_, s, _)| s.hi_q);

        if layer == SurfaceLayer::Visual {
            if let Some(&delta_q) = self.visual_offsets_q.get(&(cx, cz)) {
                engineered_y_q = engineered_y_q.saturating_add(delta_q);
            }
        }

        let normal = Self::estimate_normal(active_world, cx, cz, active_span.hi_q);
        let slope = (1.0 - normal[1].clamp(-1.0, 1.0).powi(2)).max(0.0).sqrt()
            / normal[1].abs().max(1e-4);

        let sample = SiteSample {
            natural_y_q,
            engineered_y_q,
            normal,
            slope: if slope.is_finite() { slope } else { 0.0 },
            curvature: 0.0,
            moisture: if SpanFlags::has(active_span.flags, SpanFlags::WATER_CHANNEL) {
                1.0
            } else {
                0.2
            },
            road_distance_m: if SpanFlags::has(active_span.flags, SpanFlags::STREET_DECK) {
                0.0
            } else {
                100.0
            },
            shore_distance_m: q_to_meters(natural_y_q) as f32,
            material: SurfaceClass::from_relief_material(active_span.material),
            owner_id: u64::from(active_span.owner_id),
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
                    schema_version: V07_SITE_CONTRACT_SCHEMA_VERSION,
                },
                actual: self.revision,
            });
        }

        let world = self.world_for_bearing_layer(probe.layer)?;
        let cell_q = world.cell_size_q()?;
        let cx = world_q_to_cell(probe.x_q, cell_q)?;
        let cz = world_q_to_cell(probe.z_q, cell_q)?;
        let Some(col) = world.column_at_cell(cx, cz) else {
            return Err(SiteError::UnsupportedBearing {
                id: format!("cell({cx},{cz})"),
                reason: "no solid column exists beneath bearing probe".to_string(),
            });
        };

        for (idx, span) in col.spans().iter().enumerate().rev() {
            if span.lo_q > probe.start_y_q {
                continue;
            }
            if probe.exclude_owner_id != 0 && u64::from(span.owner_id) == probe.exclude_owner_id {
                // Skip the requester's own structural slab so a building/bridge cannot self-support.
                continue;
            }
            if span.hi_q > probe.start_y_q {
                return Err(SiteError::UnsupportedBearing {
                    id: format!("cell({cx},{cz})"),
                    reason: format!(
                        "probe start_y_q {} is embedded inside solid span [{}, {}) owned by {}",
                        probe.start_y_q.0, span.lo_q.0, span.hi_q.0, span.owner_id
                    ),
                });
            }
            let drop_u64 = probe.start_y_q.abs_diff(span.hi_q);
            if drop_u64 > (probe.max_drop_q.0 as u64) {
                return Err(SiteError::UnsupportedBearing {
                    id: format!("cell({cx},{cz})"),
                    reason: format!(
                        "drop {} Q exceeds max_drop_q {} Q",
                        drop_u64, probe.max_drop_q.0
                    ),
                });
            }
            let is_bearing =
                span.is_walkable() || SpanFlags::has(span.flags, SpanFlags::LOAD_BEARING);
            if !is_bearing {
                return Err(SiteError::UnsupportedBearing {
                    id: format!("cell({cx},{cz})"),
                    reason: format!(
                        "span {} owned by {} lacks walkable/load-bearing flags",
                        idx, span.owner_id
                    ),
                });
            }
            let clearance_above_q =
                clearance_above_excluding(col.spans(), idx, probe.exclude_owner_id);
            if clearance_above_q < probe.min_clearance_q {
                return Err(SiteError::UnsupportedBearing {
                    id: format!("cell({cx},{cz})"),
                    reason: format!(
                        "clearance {} Q is below min_clearance_q {} Q",
                        clearance_above_q.0, probe.min_clearance_q.0
                    ),
                });
            }
            let material = SurfaceClass::from_relief_material(span.material);
            let hit_source = classify_bearing_source(probe.layer, span.flags);
            let normal = Self::estimate_normal(world, cx, cz, span.hi_q);
            let hit = BearingHit {
                y_q: span.hi_q,
                normal,
                material,
                hit_source,
                layer: probe.layer,
                owner_id: u64::from(span.owner_id),
                span_index: u16::try_from(idx).unwrap_or(u16::MAX),
                solid_thickness_q: span.thickness_q(),
                clearance_above_q,
                revision: expected_rev,
            };
            hit.validate_for_probe(&probe)?;
            return Ok(hit);
        }

        Err(SiteError::UnsupportedBearing {
            id: format!("cell({cx},{cz})"),
            reason: "no non-excluded bearing span found beneath probe".to_string(),
        })
    }
}

fn clearance_above_excluding(
    spans: &[super::types::SolidSpan],
    span_idx: usize,
    exclude_owner_id: u64,
) -> Q {
    let Some(base) = spans.get(span_idx) else {
        return Q::ZERO;
    };
    for upper in &spans[(span_idx + 1)..] {
        if exclude_owner_id != 0 && u64::from(upper.owner_id) == exclude_owner_id {
            continue;
        }
        return Q(upper.lo_q.0.saturating_sub(base.hi_q.0).max(0));
    }
    Q::MAX
}

fn classify_bearing_source(layer: SurfaceLayer, flags: u32) -> BearingSourceKind {
    if SpanFlags::has(flags, SpanFlags::BRIDGE_DECK) {
        BearingSourceKind::BridgeStructure
    } else if SpanFlags::has(flags, SpanFlags::MASONRY_PLINTH)
        || SpanFlags::has(flags, SpanFlags::RETAINING_WALL)
    {
        BearingSourceKind::MasonryPlinth
    } else if SpanFlags::has(flags, SpanFlags::PARCEL_PAD)
        || SpanFlags::has(flags, SpanFlags::STREET_DECK)
    {
        BearingSourceKind::EngineeredColumn
    } else if SpanFlags::has(flags, SpanFlags::NATURAL_TERRAIN) {
        match layer {
            SurfaceLayer::Natural => BearingSourceKind::NaturalColumn,
            SurfaceLayer::Engineered => BearingSourceKind::EngineeredColumn,
            SurfaceLayer::Bearing => BearingSourceKind::NaturalColumn,
            SurfaceLayer::Visual => BearingSourceKind::MacroFallback,
        }
    } else {
        match layer {
            SurfaceLayer::Natural => BearingSourceKind::NaturalColumn,
            SurfaceLayer::Engineered => BearingSourceKind::EngineeredColumn,
            SurfaceLayer::Bearing => BearingSourceKind::StructuralDeck,
            SurfaceLayer::Visual => BearingSourceKind::MacroFallback,
        }
    }
}

// ---------------------------------------------------------------------------
// Internal Validation & Canonical Hashing Helpers
// ---------------------------------------------------------------------------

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

fn validate_finite_dir_xz(field: &str, dir: [f32; 2]) -> Result<(), SiteError> {
    if !dir[0].is_finite() || !dir[1].is_finite() {
        return Err(SiteError::NonFiniteValue {
            field: field.to_string(),
        });
    }
    let len_sq = dir[0] * dir[0] + dir[1] * dir[1];
    if !len_sq.is_finite() || len_sq <= 1e-8 {
        return Err(SiteError::OutOfBounds {
            field: field.to_string(),
            reason: "outward_dir_xz must have non-zero finite length".to_string(),
        });
    }
    Ok(())
}

fn encode_str_bytes(s: &str, out: &mut Vec<u8>) {
    out.extend_from_slice(&(s.len() as u64).to_le_bytes());
    out.extend_from_slice(s.as_bytes());
}

fn encode_sorted_byte_list(items: &[Vec<u8>], out: &mut Vec<u8>) {
    out.extend_from_slice(&(items.len() as u64).to_le_bytes());
    for item in items {
        out.extend_from_slice(&(item.len() as u64).to_le_bytes());
        out.extend_from_slice(item);
    }
}

fn hash_sorted_records(h: &mut Sha256, records: &[Vec<u8>]) {
    h.update(&(records.len() as u64).to_le_bytes());
    for rec in records {
        h.update(&(rec.len() as u64).to_le_bytes());
        h.update(rec);
    }
}
