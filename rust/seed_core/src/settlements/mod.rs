//! `M2-05` full-world settlement hierarchy (Astra Master Blueprint §4.4).
//!
//! Builds directly on the authored `21 km x 15 km` (`315 km^2`) chart in
//! [`crate::world_gen::atlas`]: the same Godot meter coordinates (+X east, -Z north),
//! the same site, road and river survey, and the same `atlas::sample` terrain query used
//! by the map, relief stencils and habitat streaming. No parallel coordinate system exists.
//!
//! Hierarchy:
//! - **5 fixed capital cities**: landmarks, district topology, core arterials, narrative
//!   buildings and major waterways are frozen; the world seed only varies secondary lanes,
//!   shop mix, dressing and non-critical interiors ([`catalog`], [`layout`]).
//! - **9 anchored towns**: frozen functional identity, transport role and quest anchors;
//!   the seed varies blocks, cottages, fields and stalls.
//! - **Procedural villages, post stations and camps** ([`placement`]): sited from the
//!   world seed with climate/biome, water, slope, cliff, ocean, landform (volcanic caldera,
//!   impact crater, karst sink, hydrothermal vent) and spacing constraints. Acceptance is a
//!   single-pass local-priority rule, so any tile resolved with a halo reproduces the
//!   global answer exactly.
//! - **Transport graph** ([`network`]): surveyed atlas trunks plus spur and link corridors
//!   graded with [`RoadGrade`] / [`SurfaceZone`], verified connected, with trade routes.
//!
//! [`RoadGrade`]: crate::relief::road_detail::RoadGrade
//! [`SurfaceZone`]: crate::relief::street_section::SurfaceZone

pub mod catalog;
pub mod layout;
pub mod network;
pub mod placement;
pub mod terrain;
pub mod world;

#[cfg(test)]
mod tests;

use serde::Serialize;

pub use catalog::{
    capital_blueprints, town_blueprints, CityBlueprint, DistrictSpec, LandmarkSpec,
    QuestAnchorSpec, TownBlueprint, TownIdentity, TransportRole,
};
pub use layout::{
    build_scale_spec_for_layout, procedural_layout, procedural_layout_on_terrain,
    procedural_layout_with_sampler, style_family_for_biome, CompoundParcelSpec, CourtyardGreen,
    District, FacilityCount, FarmPlot, FootpathSegment, GateOpening, HamletArchetype,
    HedgerowSpan, Landmark, Lane, OrchardGrove, Plot, QuestAnchor, SettlementLayout,
    SettlementRingSpec, SettlementScaleSpec, SettlementScaleTier, ShopCount, SupplyHook,
    WaterwayRef, YardEnclosure,
};
pub use network::{
    Corridor, CorridorClip, CorridorKind, NetworkNode, NetworkNodeKind, ReachabilityReport,
    TradeRoute, TransportNetwork,
};
pub use placement::{
    hamlet_archetype_for_probe, min_center_separation_m, resolve_procedural_in_region,
    road_clearance_m, ProceduralCandidate, MAX_PROCEDURAL_SPACING_M, PROCEDURAL_CELL_M,
};
pub use terrain::{
    build_terraced_site_plan, exclusion_generator_label, riser_kind_for_biome,
    sample_macro_gradient, LandformExclusion, RetainingRiser, RetainingRiserKind, SegmentSurvey,
    TerracePad, TerracePadInput, TerracePadRole, TerracedSitePlan, TerrainProbe, TerrainSurveyor,
    MAX_SINGLE_RISER_HEIGHT_M, MIN_BUILDING_RISER_M, MIN_FARM_RISER_M,
};
pub use world::{DistrictHit, Settlement, SettlementWorld};

/// Bump when any authoritative settlement, corridor or trade-route rule changes.
pub const SETTLEMENT_SOLVER_VERSION: u32 = 1;

/// Settlement hierarchy rank, from frozen capitals to procedural camps.
#[derive(Clone, Copy, Debug, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize)]
#[serde(rename_all = "snake_case")]
pub enum SettlementTier {
    Capital,
    Town,
    Village,
    PostStation,
    Camp,
}

impl SettlementTier {
    pub const ALL: [Self; 5] = [
        Self::Capital,
        Self::Town,
        Self::Village,
        Self::PostStation,
        Self::Camp,
    ];

    pub const fn as_str(self) -> &'static str {
        match self {
            Self::Capital => "capital",
            Self::Town => "town",
            Self::Village => "village",
            Self::PostStation => "post_station",
            Self::Camp => "camp",
        }
    }

    pub fn parse(name: &str) -> Option<Self> {
        Self::ALL.into_iter().find(|t| t.as_str() == name.trim())
    }

    /// Fixed tiers carry frozen narrative coordinates from the world atlas.
    pub const fn is_fixed(self) -> bool {
        matches!(self, Self::Capital | Self::Town)
    }
}

/// Render/export quality tier. Never changes authoritative ids, positions, populations,
/// facilities, corridors or trade routes; it only controls exported sampling density.
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize)]
#[serde(rename_all = "snake_case")]
pub enum QualityTier {
    Low,
    #[default]
    Medium,
    High,
    Ultra,
}

impl QualityTier {
    pub const ALL: [Self; 4] = [Self::Low, Self::Medium, Self::High, Self::Ultra];

    /// Godot-facing integer code (`0..=3`); out-of-range codes clamp.
    pub const fn from_code(code: i64) -> Self {
        match code {
            i64::MIN..=0 => Self::Low,
            1 => Self::Medium,
            2 => Self::High,
            _ => Self::Ultra,
        }
    }

    pub const fn as_str(self) -> &'static str {
        match self {
            Self::Low => "low",
            Self::Medium => "medium",
            Self::High => "high",
            Self::Ultra => "ultra",
        }
    }

    /// Corridor resampling pitch for exported polylines. Each finer tier halves the
    /// pitch, so every coarser sample set is a subset of the finer one.
    pub const fn corridor_pitch_m(self) -> f64 {
        match self {
            Self::Low => 400.0,
            Self::Medium => 200.0,
            Self::High => 100.0,
            Self::Ultra => 50.0,
        }
    }
}

/// Primary resource yielded around a settlement, used by supply hooks and camps.
#[derive(Clone, Copy, Debug, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize)]
#[serde(rename_all = "snake_case")]
pub enum ResourceKind {
    Grain,
    Livestock,
    Timber,
    Fish,
    Ore,
    Stone,
    Peat,
    Game,
    Salt,
    Herbs,
}

impl ResourceKind {
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::Grain => "grain",
            Self::Livestock => "livestock",
            Self::Timber => "timber",
            Self::Fish => "fish",
            Self::Ore => "ore",
            Self::Stone => "stone",
            Self::Peat => "peat",
            Self::Game => "game",
            Self::Salt => "salt",
            Self::Herbs => "herbs",
        }
    }
}

/// Service facility vocabulary shared by every settlement tier.
#[derive(Clone, Copy, Debug, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize)]
#[serde(rename_all = "snake_case")]
pub enum FacilityKind {
    Market,
    Inn,
    Temple,
    Shrine,
    Barracks,
    GuardPost,
    Smithy,
    Healer,
    Well,
    Granary,
    Stable,
    PostOffice,
    Dock,
    Warehouse,
    Guildhall,
    Bank,
    Mill,
    Mine,
    Lumberyard,
    Quarry,
    HuntingLodge,
    FishingDock,
    Pasture,
    Observatory,
    Caravanserai,
    Smelter,
    Monastery,
    Bathhouse,
    Campfire,
    Tent,
}

impl FacilityKind {
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::Market => "market",
            Self::Inn => "inn",
            Self::Temple => "temple",
            Self::Shrine => "shrine",
            Self::Barracks => "barracks",
            Self::GuardPost => "guard_post",
            Self::Smithy => "smithy",
            Self::Healer => "healer",
            Self::Well => "well",
            Self::Granary => "granary",
            Self::Stable => "stable",
            Self::PostOffice => "post_office",
            Self::Dock => "dock",
            Self::Warehouse => "warehouse",
            Self::Guildhall => "guildhall",
            Self::Bank => "bank",
            Self::Mill => "mill",
            Self::Mine => "mine",
            Self::Lumberyard => "lumberyard",
            Self::Quarry => "quarry",
            Self::HuntingLodge => "hunting_lodge",
            Self::FishingDock => "fishing_dock",
            Self::Pasture => "pasture",
            Self::Observatory => "observatory",
            Self::Caravanserai => "caravanserai",
            Self::Smelter => "smelter",
            Self::Monastery => "monastery",
            Self::Bathhouse => "bathhouse",
            Self::Campfire => "campfire",
            Self::Tent => "tent",
        }
    }
}

/// Half-open axis-aligned region `[min_x, max_x) x [min_z, max_z)` in atlas meters.
#[derive(Clone, Copy, Debug, PartialEq, Serialize)]
pub struct RegionRect {
    pub min_x: f64,
    pub min_z: f64,
    pub max_x: f64,
    pub max_z: f64,
}

impl RegionRect {
    pub const fn new(min_x: f64, min_z: f64, max_x: f64, max_z: f64) -> Self {
        Self {
            min_x,
            min_z,
            max_x,
            max_z,
        }
    }

    /// `[min_x, min_z, max_x, max_z]`, the atlas `bounds` layout.
    pub const fn from_bounds(bounds: [f64; 4]) -> Self {
        Self::new(bounds[0], bounds[1], bounds[2], bounds[3])
    }

    pub fn is_valid(&self) -> bool {
        [self.min_x, self.min_z, self.max_x, self.max_z]
            .iter()
            .all(|v| v.is_finite())
            && self.min_x < self.max_x
            && self.min_z < self.max_z
    }

    /// Half-open point ownership so a tiling assigns each point to exactly one tile.
    pub fn contains(&self, x: f64, z: f64) -> bool {
        x >= self.min_x && x < self.max_x && z >= self.min_z && z < self.max_z
    }

    pub fn expanded(&self, pad_m: f64) -> Self {
        Self::new(
            self.min_x - pad_m,
            self.min_z - pad_m,
            self.max_x + pad_m,
            self.max_z + pad_m,
        )
    }

    /// Closed disc-rectangle overlap test (footprints touching a tile edge count).
    pub fn intersects_disc(&self, x: f64, z: f64, r: f64) -> bool {
        let dx = (self.min_x - x).max(0.0).max(x - self.max_x);
        let dz = (self.min_z - z).max(0.0).max(z - self.max_z);
        dx * dx + dz * dz <= r * r
    }
}

// ---------------------------------------------------------------------------
// Deterministic hashing (pure integer math; platform and thread independent).
// ---------------------------------------------------------------------------

#[inline]
pub(crate) const fn mix64(mut z: u64) -> u64 {
    z = (z ^ (z >> 30)).wrapping_mul(0xBF58_476D_1CE4_E5B9);
    z = (z ^ (z >> 27)).wrapping_mul(0x94D0_49BB_1331_11EB);
    z ^ (z >> 31)
}

/// Hash a world seed, a domain salt and integer words into one well-mixed `u64`.
#[inline]
pub(crate) fn hash_words(seed: u64, salt: u64, words: &[i64]) -> u64 {
    let mut h = mix64(seed ^ salt.wrapping_mul(0x9E37_79B9_7F4A_7C15));
    for &w in words {
        h = mix64(h ^ (w as u64).wrapping_mul(0xD6E8_FEB8_6659_FD93).wrapping_add(0x632B_E59B_D9B4_E019));
    }
    h
}

/// FNV-1a 64 over UTF-8 bytes (stable id salts and digests).
#[inline]
pub(crate) fn hash_str(text: &str) -> u64 {
    let mut h = 0xCBF2_9CE4_8422_2325_u64;
    for b in text.bytes() {
        h ^= u64::from(b);
        h = h.wrapping_mul(0x0000_0100_0000_01B3);
    }
    h
}

/// Uniform `[0, 1)` from the top 53 bits.
#[inline]
pub(crate) fn unit(h: u64) -> f64 {
    (h >> 11) as f64 * (1.0 / (1_u64 << 53) as f64)
}

/// Bearing in degrees, measured from world +X toward world +Z (atlas yaw convention).
#[inline]
pub(crate) fn polar(center: [f64; 2], bearing_deg: f64, radius_m: f64) -> [f64; 2] {
    let a = bearing_deg.to_radians();
    [center[0] + radius_m * a.cos(), center[1] + radius_m * a.sin()]
}

#[inline]
pub(crate) fn bearing_deg(from: [f64; 2], to: [f64; 2]) -> f64 {
    (to[1] - from[1]).atan2(to[0] - from[0]).to_degrees().rem_euclid(360.0)
}

#[inline]
pub(crate) fn dist(a: [f64; 2], b: [f64; 2]) -> f64 {
    (a[0] - b[0]).hypot(a[1] - b[1])
}

/// Millimeter quantization used by digests so float formatting never leaks in.
#[inline]
pub(crate) fn q_mm(v: f64) -> i64 {
    (v * 1000.0).round() as i64
}
