//! Architectural street cross-sections, frozen `SurfaceZone` (0..=14) contract,
//! continuous `(s_mm, d_mm)` road coordinates, and `RoadSurfaceSample` evaluation.
//!
//! Spatial authority split (Astra Master Blueprint §4.2):
//! - Rust owns macro/meso structural geometry: parabolic carriageway crown (1.5-2.5%),
//!   sunken drainage gutters (-50..-100 mm), raised stone curbs (+100..+150 mm),
//!   sidewalks (+100..+150 mm), greenbelts, recessed tree pits with stone rims,
//!   frontage aprons, plazas, quays, dual-Gaussian wheel ruts (-25..-75 mm), and
//!   stepped shoulder banks (+50..+150 mm).
//! - Rust does NOT flip per-stone 50/50 coin-flip hashes against GPU shaders. Instead,
//!   it outputs deterministic `(kit_primary, kit_secondary, blend)` + continuous
//!   `(s_mm, d_mm)` + `SurfaceZone` so Godot `Texture2DArray` PBR renders aligned stone
//!   courses cleanly.

use serde::{Deserialize, Serialize};

use super::columns::{quintic_smoothstep, RoadSection};
use super::road_detail::{noise, DetailedRoad, RoadDetail, RoadGrade, RoadSlopeContext};
use super::{PointQ, ReliefMaterialId as Mat, StreetKind, Q, Q_PER_MM};

/// Maximum magnitude of bounded cosmetic micro-detail in millimeters.
/// Strictly below `V07_WALKABLE_VISUAL_ERROR_MAX_Q` (`16 mm = 32 Q`).
pub const MAX_COSMETIC_DETAIL_MM: i16 = 12;

/// Frozen surface zone contract shared between Rust Relief, M1-05 vertex ABI (`CUSTOM2.z`),
/// M1-06 24-kit compiler, and M1-07 Godot ground shaders.
#[repr(u8)]
#[derive(
    Clone, Copy, Debug, Default, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize,
)]
#[serde(rename_all = "snake_case")]
pub enum SurfaceZone {
    #[default]
    Natural = 0,
    Carriageway = 1,
    Gutter = 2,
    Curb = 3,
    Sidewalk = 4,
    Greenbelt = 5,
    TreePit = 6,
    Frontage = 7,
    Plaza = 8,
    Quay = 9,
    Trail = 10,
    Shoulder = 11,
    Crossing = 12,
    Stairs = 13,
    Bridge = 14,
}

impl SurfaceZone {
    pub const COUNT: usize = 15;

    pub const ALL: [Self; Self::COUNT] = [
        Self::Natural,
        Self::Carriageway,
        Self::Gutter,
        Self::Curb,
        Self::Sidewalk,
        Self::Greenbelt,
        Self::TreePit,
        Self::Frontage,
        Self::Plaza,
        Self::Quay,
        Self::Trail,
        Self::Shoulder,
        Self::Crossing,
        Self::Stairs,
        Self::Bridge,
    ];

    #[inline]
    pub const fn as_u8(self) -> u8 {
        self as u8
    }

    #[inline]
    pub const fn from_u8(raw: u8) -> Option<Self> {
        match raw {
            0 => Some(Self::Natural),
            1 => Some(Self::Carriageway),
            2 => Some(Self::Gutter),
            3 => Some(Self::Curb),
            4 => Some(Self::Sidewalk),
            5 => Some(Self::Greenbelt),
            6 => Some(Self::TreePit),
            7 => Some(Self::Frontage),
            8 => Some(Self::Plaza),
            9 => Some(Self::Quay),
            10 => Some(Self::Trail),
            11 => Some(Self::Shoulder),
            12 => Some(Self::Crossing),
            13 => Some(Self::Stairs),
            14 => Some(Self::Bridge),
            _ => None,
        }
    }

    /// True for zones that are inherently masonry/hardscape and must never sprout grass.
    #[inline]
    pub const fn is_hardscape(self) -> bool {
        matches!(
            self,
            Self::Gutter
                | Self::Curb
                | Self::Sidewalk
                | Self::Frontage
                | Self::Plaza
                | Self::Quay
                | Self::Crossing
                | Self::Stairs
                | Self::Bridge
        )
    }

    /// True for zones that represent protected structural decks or flights.
    #[inline]
    pub const fn is_protected_structure(self) -> bool {
        matches!(self, Self::Stairs | Self::Bridge)
    }

    /// Deterministic junction ownership precedence when two road corridors overlap.
    /// Guarantees active travelways and crossings beat secondary curbs, sidewalks,
    /// greenbelts, frontages, and shoulders so no cross-section slices an intersecting road.
    #[inline]
    pub const fn junction_precedence(self) -> u8 {
        match self {
            Self::Bridge | Self::Stairs => 100,
            Self::Crossing => 90,
            Self::Carriageway | Self::Trail => 80,
            Self::Plaza | Self::Quay => 75,
            Self::Gutter => 65,
            Self::Curb => 55,
            Self::Sidewalk => 45,
            Self::Frontage => 35,
            Self::TreePit => 30,
            Self::Greenbelt => 20,
            Self::Shoulder => 10,
            Self::Natural => 0,
        }
    }

    /// Resolve explicit surface ownership category for base-slab clipping and audits.
    #[inline]
    pub const fn owner_kind(self, grade: Option<RoadGrade>) -> SurfaceOwnerKind {
        match self {
            Self::Bridge | Self::Stairs => SurfaceOwnerKind::ProtectedStructure,
            Self::Plaza | Self::Quay | Self::Crossing => SurfaceOwnerKind::CivicPlaza,
            Self::Greenbelt => SurfaceOwnerKind::UrbanGreenbelt,
            Self::Trail | Self::Shoulder => SurfaceOwnerKind::WildernessRoad,
            Self::Carriageway
            | Self::Gutter
            | Self::Curb
            | Self::Sidewalk
            | Self::TreePit
            | Self::Frontage => match grade {
                Some(RoadGrade::Post | RoadGrade::Rural | RoadGrade::Trail) => {
                    SurfaceOwnerKind::WildernessRoad
                }
                _ => SurfaceOwnerKind::UrbanRoadCorridor,
            },
            Self::Natural => SurfaceOwnerKind::NaturalTerrain,
        }
    }

    /// True if this zone belongs to an engineered urban hardscape corridor where
    /// natural dark-green base terrain slabs must never peek through.
    #[inline]
    pub const fn forbids_natural_base_exposure(self, grade: Option<RoadGrade>) -> bool {
        matches!(
            self.owner_kind(grade),
            SurfaceOwnerKind::UrbanRoadCorridor
                | SurfaceOwnerKind::CivicPlaza
                | SurfaceOwnerKind::ProtectedStructure
        )
    }
}

/// Explicit surface ownership hierarchy covering every rendered cell in a patch
/// or street network (`unowned_cells == 0` invariant).
#[repr(u8)]
#[derive(
    Clone, Copy, Debug, Default, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize,
)]
#[serde(rename_all = "snake_case")]
pub enum SurfaceOwnerKind {
    #[default]
    NaturalTerrain = 0,
    WildernessRoad = 1,
    UrbanGreenbelt = 2,
    UrbanRoadCorridor = 3,
    CivicPlaza = 4,
    ProtectedStructure = 5,
}

impl SurfaceOwnerKind {
    pub const COUNT: usize = 6;

    pub const ALL: [Self; Self::COUNT] = [
        Self::NaturalTerrain,
        Self::WildernessRoad,
        Self::UrbanGreenbelt,
        Self::UrbanRoadCorridor,
        Self::CivicPlaza,
        Self::ProtectedStructure,
    ];

    #[inline]
    pub const fn as_u8(self) -> u8 {
        self as u8
    }

    #[inline]
    pub const fn from_u8(raw: u8) -> Option<Self> {
        match raw {
            0 => Some(Self::NaturalTerrain),
            1 => Some(Self::WildernessRoad),
            2 => Some(Self::UrbanGreenbelt),
            3 => Some(Self::UrbanRoadCorridor),
            4 => Some(Self::CivicPlaza),
            5 => Some(Self::ProtectedStructure),
            _ => None,
        }
    }

    /// Precedence rank used when arbitrating overlapping surface layers.
    #[inline]
    pub const fn precedence(self) -> u8 {
        self as u8
    }
}

/// Complete resolved ownership assignment for a single 50 mm surface cell or mesh quad.
#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize)]
pub struct SurfaceOwnerAssignment {
    pub kind: SurfaceOwnerKind,
    pub zone: SurfaceZone,
    pub grade: Option<RoadGrade>,
    /// Stable non-zero logical owner ID (`NATURAL_TERRAIN_OWNER_ID` for unengineered ground).
    pub owner_id: u64,
    /// True when the coarse base terrain slab beneath this cell must be clipped out.
    pub clips_base_slab: bool,
    /// True when two intersecting corridors merged into a flush junction hub.
    pub is_junction_hub: bool,
}

/// Canonical owner ID assigned to natural terrain cells outside roads and civic zones.
pub const NATURAL_TERRAIN_OWNER_ID: u64 = 1;

/// Resolve explicit surface ownership for a cell so zero area is ever left unowned.
pub fn resolve_surface_owner(
    sample: Option<&RoadSurfaceSample>,
    zone_fallback: SurfaceZone,
    owner_id_hint: u64,
    is_protected_base: bool,
    clips_base_slab: bool,
    is_junction_hub: bool,
) -> SurfaceOwnerAssignment {
    if let Some(s) = sample {
        let kind = if is_protected_base || s.has_flag(road_sample_flags::PROTECTED) {
            SurfaceOwnerKind::ProtectedStructure
        } else {
            s.zone.owner_kind(Some(s.grade))
        };
        let owner_id = if owner_id_hint != 0 {
            owner_id_hint
        } else {
            NATURAL_TERRAIN_OWNER_ID
        };
        return SurfaceOwnerAssignment {
            kind,
            zone: s.zone,
            grade: Some(s.grade),
            owner_id,
            clips_base_slab,
            is_junction_hub,
        };
    }
    let kind = if is_protected_base {
        SurfaceOwnerKind::ProtectedStructure
    } else {
        zone_fallback.owner_kind(None)
    };
    SurfaceOwnerAssignment {
        kind,
        zone: zone_fallback,
        grade: None,
        owner_id: if owner_id_hint != 0 {
            owner_id_hint
        } else {
            NATURAL_TERRAIN_OWNER_ID
        },
        clips_base_slab,
        is_junction_hub: false,
    }
}

/// Deterministic 24-kit surface layer IDs (`0..=23`) consumed by M1-05 (`UV2`) and M1-06/07.
pub mod surface_kits {
    pub const KIT_COUNT: u16 = 24;

    pub const KIT_NATURAL_MEADOW: u16 = 0;
    pub const KIT_NATURAL_SOIL: u16 = 1;
    pub const KIT_NATURAL_SCREE: u16 = 2;
    pub const KIT_NATURAL_ROCK: u16 = 3;
    pub const KIT_NATURAL_FOREST_DUFF: u16 = 4;
    pub const KIT_NATURAL_SAND: u16 = 5;

    pub const KIT_ASHLAR_CEREMONIAL: u16 = 6;
    pub const KIT_COBBLE_COMMERCIAL: u16 = 7;
    pub const KIT_COBBLE_RESIDENTIAL: u16 = 8;
    pub const KIT_COBBLE_POST_ROAD: u16 = 9;
    pub const KIT_GUTTER_CHANNEL_STONE: u16 = 10;
    pub const KIT_GUTTER_IRON_GRATE: u16 = 11;
    pub const KIT_CURB_DRESSED_STONE: u16 = 12;
    pub const KIT_SIDEWALK_FLAGSTONE: u16 = 13;
    pub const KIT_FRONTAGE_APRON_TILE: u16 = 14;
    pub const KIT_PLAZA_MOSAIC_ASHLAR: u16 = 15;
    pub const KIT_QUAY_HARBOR_SLAB: u16 = 16;
    pub const KIT_CROSSING_SETT: u16 = 17;
    pub const KIT_STAIR_TREAD_STONE: u16 = 18;
    pub const KIT_BRIDGE_DECK_MASONRY: u16 = 19;
    pub const KIT_RUTTED_EARTH_TRACK: u16 = 20;
    pub const KIT_GRAVEL_SHOULDER: u16 = 21;
    pub const KIT_TRAIL_COMPACTED_DUFF: u16 = 22;
    pub const KIT_TREE_PIT_MULCH_SOIL: u16 = 23;
}

/// Bitflags carried in `RoadSurfaceSample::flags`.
pub mod road_sample_flags {
    /// Sample is protected (doorway, bridge, stairs, water, or locked structure).
    pub const PROTECTED: u16 = 1 << 0;
    /// Surface is paved masonry/stone/cobble/ashlar/tile.
    pub const PAVED: u16 = 1 << 1;
    /// Grass scatter and shader grass weight must be zero on this sample.
    pub const NO_GRASS: u16 = 1 << 2;
    /// Drainage gutter covered by a walkable iron/stone grate bridge span.
    pub const GUTTER_GRATE: u16 = 1 << 3;
    /// Curb edge/riser zone (`+100..+150 mm` step-up).
    pub const CURB_EDGE: u16 = 1 << 4;
    /// Inside an active wheel rut trough.
    pub const WHEEL_RUT: u16 = 1 << 5;
    /// Pedestrian crossing zone with flush/ramped curb cut.
    pub const CROSSING: u16 = 1 << 6;
    /// Doorway / entrance threshold protection mask active.
    pub const DOORWAY_MASK: u16 = 1 << 7;
    /// Elevated bridge deck structure.
    pub const BRIDGE_DECK: u16 = 1 << 8;
    /// Stair flight structure.
    pub const STAIR_FLIGHT: u16 = 1 << 9;
    /// Raised stone rim bordering a recessed tree pit.
    pub const TREE_PIT_RIM: u16 = 1 << 10;
    /// Uses a local coordinate domain (plaza, quay, or intersection) rather than road chainage.
    pub const LOCAL_COORD_DOMAIN: u16 = 1 << 11;
    /// Lies within one 50 mm cell of a `SurfaceZone` transition (vertex split hint for M1-05).
    pub const ZONE_BOUNDARY: u16 = 1 << 12;
}

/// Exact Rust <-> Godot road surface sample contract (Astra Master Blueprint §4.2 B).
#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize)]
pub struct RoadSurfaceSample {
    /// Cumulative arc length along centerline in millimeters (or local U in local domains).
    pub s_mm: i64,
    /// Signed transverse distance from centerline in millimeters (or local V in local domains).
    pub d_mm: i32,
    /// Frozen semantic zone (`0..=14`).
    pub zone: SurfaceZone,
    /// Road hierarchy grade.
    pub grade: RoadGrade,
    /// Authoritative graded centerline elevation in fixed-point `Q` (`1 Q = 0.5 mm`).
    pub base_height_q: Q,
    /// Authoritative structural elevation delta in mm (crown, curb, gutter, sidewalk, ruts,
    /// shoulder bank). Enters `structural_height_q()` and collision.
    pub structural_delta_mm: i16,
    /// Bounded cosmetic micro-detail in mm (stone bevels, fine wear; `±12 mm` max).
    pub cosmetic_delta_mm: i16,
    /// Total combined relief delta in mm (`structural_delta_mm + cosmetic_delta_mm`, clamped).
    pub relief_mm: i16,
    /// Primary 24-kit `Texture2DArray` layer ID.
    pub kit_primary: u16,
    /// Secondary 24-kit `Texture2DArray` layer ID for smooth weathering/edge blend.
    pub kit_secondary: u16,
    /// Secondary kit blend weight (`0..=255`).
    pub blend: u8,
    /// Bitflags from [`road_sample_flags`].
    pub flags: u16,
}

impl RoadSurfaceSample {
    /// Authoritative structural elevation (`base_height_q + structural_delta_mm`).
    #[inline]
    pub fn structural_height_q(self) -> Q {
        self.base_height_q
            .saturating_add(Q(i64::from(self.structural_delta_mm) * Q_PER_MM))
    }

    /// Combined render elevation (`base_height_q + relief_mm`).
    #[inline]
    pub fn total_height_q(self) -> Q {
        self.base_height_q
            .saturating_add(Q(i64::from(self.relief_mm) * Q_PER_MM))
    }

    #[inline]
    pub const fn has_flag(self, mask: u16) -> bool {
        self.flags & mask != 0
    }

    #[inline]
    pub const fn grass_allowed(self) -> bool {
        self.flags & (road_sample_flags::NO_GRASS | road_sample_flags::PAVED) == 0
    }
}

/// Real architectural cross-section profile for one road segment or district archetype.
#[derive(Clone, Copy, Debug, PartialEq, Serialize, Deserialize)]
pub struct StreetCrossSectionProfile {
    pub grade: RoadGrade,
    /// Half-width of the active carriageway (`2.25..=3.5 m` for 4.5-7.0 m urban streets).
    pub carriageway_half_width_m: f64,
    /// Parabolic carriageway crown cross-fall ratio (`0.015..=0.025`, i.e., 1.5%-2.5%).
    pub crown_slope: f64,
    /// Drainage gutter width per side (`0.0` for rural/post/trail; `0.20..=0.35 m` urban).
    pub gutter_width_m: f64,
    /// Sunken gutter depth in mm (negative, `-50..=-100 mm` for urban streets).
    pub gutter_depth_mm: i16,
    /// Periodic drainage grate spacing along `s` in meters (`0.0` disables grates).
    pub gutter_grate_spacing_m: f64,
    /// Length of each walkable drainage grate along `s` in meters.
    pub gutter_grate_length_m: f64,
    /// Raised curbstone width per side (`0.15..=0.20 m`; combined curb+gutter `0.3..=0.5 m`).
    pub curb_width_m: f64,
    /// Raised curb top height in mm (`+100..=+150 mm`).
    pub curb_height_mm: i16,
    /// Raised sidewalk width per side (`1.8..=3.0 m` for Ceremonial/Commercial).
    pub sidewalk_width_m: f64,
    /// Gentle sidewalk cross-slope draining toward the curb (`0.0..=0.02`).
    pub sidewalk_cross_slope: f64,
    /// Optional boulevard planting strip width (`0.8..=1.5 m`).
    pub greenbelt_width_m: f64,
    /// Periodic recessed tree pit spacing along `s` in meters (`0.0` disables tree pits).
    pub tree_pit_spacing_m: f64,
    /// Tree pit length along `s` in meters.
    pub tree_pit_length_m: f64,
    /// Recessed soil bed depth relative to sidewalk level (negative mm, e.g. `-45`).
    pub tree_pit_depth_mm: i16,
    /// Raised stone rim height relative to sidewalk level (positive mm, e.g. `+25`).
    pub tree_pit_rim_mm: i16,
    /// Tree pit stone rim border thickness in meters.
    pub tree_pit_rim_width_m: f64,
    /// Building frontage apron width per side (`1.0..=2.0 m`).
    pub frontage_width_m: f64,
    /// Outer unpaved shoulder width (`0.0` for full urban corridors; up to `2.0 m` for wilderness).
    pub shoulder_width_m: f64,
    /// Stepped shoulder bank peak rise in mm (`50..=150 mm` for Post/Rural/Trail).
    pub shoulder_rise_mm: i16,
    /// Maximum dual-Gaussian wheel rut depth in mm (`25..=75 mm` for Post/Rural).
    pub rut_depth_mm: f64,
    /// Gaussian rut half-width sigma in meters.
    pub rut_sigma_m: f64,
    /// Organic outer edge erosion amplitude in meters.
    pub erosion_m: f64,
    /// Periodic crosswalk spacing along `s` in meters (`0.0` disables periodic crossings).
    pub crossing_spacing_m: f64,
    /// Pedestrian crossing band length along `s` in meters.
    pub crossing_length_m: f64,
}

impl StreetCrossSectionProfile {
    /// Canonical architectural cross-section template for each `RoadGrade`.
    pub fn for_grade(grade: RoadGrade) -> Self {
        match grade {
            RoadGrade::Ceremonial => Self {
                grade,
                carriageway_half_width_m: 3.25, // 6.5 m carriageway (within 4.5-7.0 m)
                crown_slope: 0.020,             // 2.0% parabolic crown (within 1.5-2.5%)
                gutter_width_m: 0.35,           // gutter + curb = 0.50 m (within 0.3-0.5 m)
                gutter_depth_mm: -75,           // -50..-100 mm
                gutter_grate_spacing_m: 8.0,
                gutter_grate_length_m: 0.60,
                curb_width_m: 0.15,
                curb_height_mm: 140,            // +100..+150 mm
                sidewalk_width_m: 2.40,         // 1.8-3.0 m
                sidewalk_cross_slope: 0.004,    // +140..+150 mm across 2.4 m
                greenbelt_width_m: 1.20,        // 0.8-1.5 m boulevard strip
                tree_pit_spacing_m: 10.0,
                tree_pit_length_m: 1.20,
                tree_pit_depth_mm: -45,
                tree_pit_rim_mm: 25,
                tree_pit_rim_width_m: 0.12,
                frontage_width_m: 1.60,         // 1.0-2.0 m
                shoulder_width_m: 0.0,
                shoulder_rise_mm: 0,
                rut_depth_mm: 0.0,
                rut_sigma_m: 0.08,
                erosion_m: 0.0,
                crossing_spacing_m: 28.0,
                crossing_length_m: 2.80,
            },
            RoadGrade::Commercial => Self {
                grade,
                carriageway_half_width_m: 2.60, // 5.2 m carriageway (within 4.5-7.0 m)
                crown_slope: 0.022,             // 2.2% parabolic crown (within 1.5-2.5%)
                gutter_width_m: 0.30,           // gutter + curb = 0.45 m (within 0.3-0.5 m)
                gutter_depth_mm: -70,           // -50..-100 mm
                gutter_grate_spacing_m: 8.0,
                gutter_grate_length_m: 0.55,
                curb_width_m: 0.15,
                curb_height_mm: 125,            // +100..+150 mm
                sidewalk_width_m: 2.10,         // 1.8-3.0 m
                sidewalk_cross_slope: 0.008,    // +125..+142 mm across 2.1 m
                greenbelt_width_m: 0.0,         // optional; enable with `.with_greenbelt(1.0)`
                tree_pit_spacing_m: 12.0,       // inset tree pits along outer sidewalk edge
                tree_pit_length_m: 1.10,
                tree_pit_depth_mm: -40,
                tree_pit_rim_mm: 20,
                tree_pit_rim_width_m: 0.12,
                frontage_width_m: 1.30,         // 1.0-2.0 m
                shoulder_width_m: 0.0,
                shoulder_rise_mm: 0,
                rut_depth_mm: 8.0,
                rut_sigma_m: 0.10,
                erosion_m: 0.02,
                crossing_spacing_m: 24.0,
                crossing_length_m: 2.40,
            },
            RoadGrade::Residential => Self {
                grade,
                carriageway_half_width_m: 2.00, // 4.0 m narrower residential carriageway
                crown_slope: 0.018,             // 1.8% parabolic crown
                gutter_width_m: 0.20,           // subtle stone drainage runnel
                gutter_depth_mm: -55,           // -50..-100 mm
                gutter_grate_spacing_m: 12.0,
                gutter_grate_length_m: 0.45,
                curb_width_m: 0.15,             // combined gutter+curb = 0.35 m
                curb_height_mm: 105,            // subtle +105 mm curb
                sidewalk_width_m: 1.15,         // narrower mossy verge / footway
                sidewalk_cross_slope: 0.010,
                greenbelt_width_m: 0.0,
                tree_pit_spacing_m: 0.0,
                tree_pit_length_m: 0.0,
                tree_pit_depth_mm: 0,
                tree_pit_rim_mm: 0,
                tree_pit_rim_width_m: 0.0,
                frontage_width_m: 1.10,         // doorstep apron
                shoulder_width_m: 0.45,         // soft mossy outer verge feathering
                shoulder_rise_mm: 40,
                rut_depth_mm: 18.0,
                rut_sigma_m: 0.11,
                erosion_m: 0.08,
                crossing_spacing_m: 0.0,
                crossing_length_m: 0.0,
            },
            RoadGrade::Post => Self {
                grade,
                carriageway_half_width_m: 2.00, // 4.0 m post road
                crown_slope: 0.018,             // 1.8% compacted/gravel crown
                gutter_width_m: 0.0,
                gutter_depth_mm: 0,
                gutter_grate_spacing_m: 0.0,
                gutter_grate_length_m: 0.0,
                curb_width_m: 0.0,
                curb_height_mm: 0,
                sidewalk_width_m: 0.0,
                sidewalk_cross_slope: 0.0,
                greenbelt_width_m: 0.0,
                tree_pit_spacing_m: 0.0,
                tree_pit_length_m: 0.0,
                tree_pit_depth_mm: 0,
                tree_pit_rim_mm: 0,
                tree_pit_rim_width_m: 0.0,
                frontage_width_m: 0.0,
                shoulder_width_m: 1.80,
                shoulder_rise_mm: 115,          // 50-150 mm stepped shoulder bank
                rut_depth_mm: 62.0,             // 25-75 mm dual-Gaussian wheel ruts
                rut_sigma_m: 0.13,
                erosion_m: 0.20,
                crossing_spacing_m: 0.0,
                crossing_length_m: 0.0,
            },
            RoadGrade::Rural => Self {
                grade,
                carriageway_half_width_m: 1.60,
                crown_slope: 0.010,             // gentle 1.0% compacted center ridge
                gutter_width_m: 0.0,
                gutter_depth_mm: 0,
                gutter_grate_spacing_m: 0.0,
                gutter_grate_length_m: 0.0,
                curb_width_m: 0.0,
                curb_height_mm: 0,
                sidewalk_width_m: 0.0,
                sidewalk_cross_slope: 0.0,
                greenbelt_width_m: 0.0,
                tree_pit_spacing_m: 0.0,
                tree_pit_length_m: 0.0,
                tree_pit_depth_mm: 0,
                tree_pit_rim_mm: 0,
                tree_pit_rim_width_m: 0.0,
                frontage_width_m: 0.0,
                shoulder_width_m: 2.00,
                shoulder_rise_mm: 145,          // 50-150 mm stepped shoulder bank
                rut_depth_mm: 70.0,             // 25-75 mm dual-Gaussian wheel ruts
                rut_sigma_m: 0.16,
                erosion_m: 0.28,
                crossing_spacing_m: 0.0,
                crossing_length_m: 0.0,
            },
            RoadGrade::Trail => Self {
                grade,
                carriageway_half_width_m: 0.70,
                crown_slope: 0.0,
                gutter_width_m: 0.0,
                gutter_depth_mm: 0,
                gutter_grate_spacing_m: 0.0,
                gutter_grate_length_m: 0.0,
                curb_width_m: 0.0,
                curb_height_mm: 0,
                sidewalk_width_m: 0.0,
                sidewalk_cross_slope: 0.0,
                greenbelt_width_m: 0.0,
                tree_pit_spacing_m: 0.0,
                tree_pit_length_m: 0.0,
                tree_pit_depth_mm: 0,
                tree_pit_rim_mm: 0,
                tree_pit_rim_width_m: 0.0,
                frontage_width_m: 0.0,
                shoulder_width_m: 1.40,
                shoulder_rise_mm: 85,           // 50-150 mm banked trail verge
                rut_depth_mm: 20.0,             // gentle central footpath trough
                rut_sigma_m: 0.14,
                erosion_m: 0.35,
                crossing_spacing_m: 0.0,
                crossing_length_m: 0.0,
            },
        }
    }

    /// Adapt the canonical grade template to a solved `RoadSection`'s width and shoulder envelope.
    pub fn from_section(section: &RoadSection, grade: RoadGrade) -> Self {
        let mut p = Self::for_grade(grade);
        let section_half = (section.width_q.to_meters() * 0.5).max(0.35);
        let section_shoulder = section.transition_width_q.to_meters().clamp(0.0, 2.0);
        match grade {
            RoadGrade::Ceremonial => {
                p.carriageway_half_width_m = if section_half >= 5.5 {
                    3.5
                } else {
                    section_half
                };
            }
            RoadGrade::Commercial => {
                p.carriageway_half_width_m = if section_half >= 4.5 {
                    3.0
                } else {
                    section_half
                };
            }
            RoadGrade::Residential => {
                p.carriageway_half_width_m = section_half.min(2.75);
                p.shoulder_width_m = section_shoulder.min(0.60);
            }
            RoadGrade::Post | RoadGrade::Rural | RoadGrade::Trail => {
                p.carriageway_half_width_m = section_half;
                p.shoulder_width_m = section_shoulder;
            }
        }
        p
    }

    /// Enable an optional boulevard greenbelt (`0.8..=1.5 m`) on this profile.
    pub fn with_greenbelt(mut self, width_m: f64) -> Self {
        self.greenbelt_width_m = width_m.clamp(0.0, 2.5);
        self
    }

    /// Configure periodic crosswalk stations along this profile.
    pub fn with_periodic_crossings(mut self, spacing_m: f64, length_m: f64) -> Self {
        self.crossing_spacing_m = spacing_m.max(0.0);
        self.crossing_length_m = length_m.max(0.0);
        self
    }

    /// Outer edge of the carriageway (`|d| <= carriageway_end_m`).
    #[inline]
    pub fn carriageway_end_m(&self) -> f64 {
        self.carriageway_half_width_m
    }

    /// Outer edge of the sunken drainage gutter.
    #[inline]
    pub fn gutter_end_m(&self) -> f64 {
        self.carriageway_end_m() + self.gutter_width_m
    }

    /// Outer edge of the raised curbstone.
    #[inline]
    pub fn curb_end_m(&self) -> f64 {
        self.gutter_end_m() + self.curb_width_m
    }

    /// Outer edge of the raised sidewalk.
    #[inline]
    pub fn sidewalk_end_m(&self) -> f64 {
        self.curb_end_m() + self.sidewalk_width_m
    }

    /// Outer edge of the optional greenbelt strip.
    #[inline]
    pub fn greenbelt_end_m(&self) -> f64 {
        self.sidewalk_end_m() + self.greenbelt_width_m
    }

    /// Outer edge of the building frontage apron.
    #[inline]
    pub fn frontage_end_m(&self) -> f64 {
        self.greenbelt_end_m() + self.frontage_width_m
    }

    /// Maximum lateral half-extent affected by this street cross-section (including shoulder & erosion).
    #[inline]
    pub fn total_half_width_m(&self) -> f64 {
        self.frontage_end_m() + self.shoulder_width_m + self.erosion_m
    }

    /// True if this profile has urban curb/gutter/sidewalk bands.
    #[inline]
    pub fn is_urban(&self) -> bool {
        self.curb_width_m > 0.0 || self.sidewalk_width_m > 0.0
    }
}

/// Explicit local-coordinate surface zone for plazas, quays, crossings, stairs, or bridge decks.
#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
pub struct SpecialSurfaceZone {
    pub id: String,
    pub zone: SurfaceZone,
    pub grade: RoadGrade,
    pub layer: i8,
    /// Origin of the local `(s, d)` coordinate frame in meters (`[x, z]`).
    pub origin_xz_m: [f64; 2],
    /// Unit local S axis in XZ (normalized on construction).
    pub axis_s: [f64; 2],
    /// Half-extents along local S (`u`) and local D (`v`) in meters.
    pub half_extents_m: [f64; 2],
    /// Authoritative base elevation in fixed-point `Q`.
    pub base_height_q: Q,
    /// Structural delta relative to `base_height_q` in mm.
    pub structural_delta_mm: i16,
    /// Cosmetic micro-detail amplitude in mm (`0..=12`).
    pub cosmetic_amplitude_mm: i16,
    /// Priority tie-breaker when overlapping another special zone (higher wins).
    pub priority: u16,
}

impl SpecialSurfaceZone {
    fn normalized_axis(axis: [f64; 2]) -> [f64; 2] {
        let len = axis[0].hypot(axis[1]);
        if len > 1e-9 {
            [axis[0] / len, axis[1] / len]
        } else {
            [1.0, 0.0]
        }
    }

    /// Construct a paved civic plaza with its own local `(s_mm, d_mm)` domain.
    pub fn plaza(
        id: impl Into<String>,
        origin_xz_m: [f64; 2],
        axis_s: [f64; 2],
        half_extents_m: [f64; 2],
        base_height_q: Q,
    ) -> Self {
        Self {
            id: id.into(),
            zone: SurfaceZone::Plaza,
            grade: RoadGrade::Ceremonial,
            layer: 0,
            origin_xz_m,
            axis_s: Self::normalized_axis(axis_s),
            half_extents_m: [half_extents_m[0].abs(), half_extents_m[1].abs()],
            base_height_q,
            structural_delta_mm: 0,
            cosmetic_amplitude_mm: 4,
            priority: 20,
        }
    }

    /// Construct a waterfront harbor quay slab with its own local `(s_mm, d_mm)` domain.
    pub fn quay(
        id: impl Into<String>,
        origin_xz_m: [f64; 2],
        axis_s: [f64; 2],
        half_extents_m: [f64; 2],
        base_height_q: Q,
    ) -> Self {
        Self {
            id: id.into(),
            zone: SurfaceZone::Quay,
            grade: RoadGrade::Commercial,
            layer: 0,
            origin_xz_m,
            axis_s: Self::normalized_axis(axis_s),
            half_extents_m: [half_extents_m[0].abs(), half_extents_m[1].abs()],
            base_height_q,
            structural_delta_mm: 0,
            cosmetic_amplitude_mm: 5,
            priority: 25,
        }
    }

    /// Construct an explicit pedestrian crossing zone.
    pub fn crossing(
        id: impl Into<String>,
        origin_xz_m: [f64; 2],
        axis_s: [f64; 2],
        half_extents_m: [f64; 2],
        base_height_q: Q,
    ) -> Self {
        Self {
            id: id.into(),
            zone: SurfaceZone::Crossing,
            grade: RoadGrade::Commercial,
            layer: 0,
            origin_xz_m,
            axis_s: Self::normalized_axis(axis_s),
            half_extents_m: [half_extents_m[0].abs(), half_extents_m[1].abs()],
            base_height_q,
            structural_delta_mm: 0,
            cosmetic_amplitude_mm: 3,
            priority: 30,
        }
    }

    /// Sample this special local-domain zone at `point`.
    pub fn sample(&self, seed: u64, point: PointQ, layer: i8) -> Option<RoadSurfaceSample> {
        if layer != self.layer {
            return None;
        }
        let [x, z] = point.to_meters();
        let dx = x - self.origin_xz_m[0];
        let dz = z - self.origin_xz_m[1];
        let [sx, sz] = self.axis_s;
        let u = dx * sx + dz * sz;
        let v = -dx * sz + dz * sx;
        if u.abs() > self.half_extents_m[0] || v.abs() > self.half_extents_m[1] {
            return None;
        }
        let edge_dist = (self.half_extents_m[0] - u.abs()).min(self.half_extents_m[1] - v.abs());
        let (kit_primary, kit_secondary, base_flags) = match self.zone {
            SurfaceZone::Plaza => (
                surface_kits::KIT_PLAZA_MOSAIC_ASHLAR,
                surface_kits::KIT_ASHLAR_CEREMONIAL,
                road_sample_flags::PAVED
                    | road_sample_flags::NO_GRASS
                    | road_sample_flags::LOCAL_COORD_DOMAIN,
            ),
            SurfaceZone::Quay => (
                surface_kits::KIT_QUAY_HARBOR_SLAB,
                surface_kits::KIT_CURB_DRESSED_STONE,
                road_sample_flags::PAVED
                    | road_sample_flags::NO_GRASS
                    | road_sample_flags::LOCAL_COORD_DOMAIN,
            ),
            SurfaceZone::Crossing => (
                surface_kits::KIT_CROSSING_SETT,
                surface_kits::KIT_COBBLE_COMMERCIAL,
                road_sample_flags::PAVED
                    | road_sample_flags::NO_GRASS
                    | road_sample_flags::CROSSING
                    | road_sample_flags::LOCAL_COORD_DOMAIN,
            ),
            SurfaceZone::Stairs => (
                surface_kits::KIT_STAIR_TREAD_STONE,
                surface_kits::KIT_ASHLAR_CEREMONIAL,
                road_sample_flags::PROTECTED
                    | road_sample_flags::PAVED
                    | road_sample_flags::NO_GRASS
                    | road_sample_flags::STAIR_FLIGHT
                    | road_sample_flags::LOCAL_COORD_DOMAIN,
            ),
            SurfaceZone::Bridge => (
                surface_kits::KIT_BRIDGE_DECK_MASONRY,
                surface_kits::KIT_ASHLAR_CEREMONIAL,
                road_sample_flags::PROTECTED
                    | road_sample_flags::PAVED
                    | road_sample_flags::NO_GRASS
                    | road_sample_flags::BRIDGE_DECK
                    | road_sample_flags::LOCAL_COORD_DOMAIN,
            ),
            _ => (
                surface_kits::KIT_NATURAL_MEADOW,
                surface_kits::KIT_NATURAL_SOIL,
                road_sample_flags::LOCAL_COORD_DOMAIN,
            ),
        };
        let mut flags = base_flags;
        if edge_dist <= 0.06 {
            flags |= road_sample_flags::ZONE_BOUNDARY;
        }
        let is_protected = flags & road_sample_flags::PROTECTED != 0;
        let structural_delta_mm = if is_protected {
            0
        } else {
            self.structural_delta_mm
        };
        let cosmetic_delta_mm = if is_protected || self.cosmetic_amplitude_mm == 0 {
            0
        } else {
            let amp = f64::from(self.cosmetic_amplitude_mm.clamp(0, MAX_COSMETIC_DETAIL_MM));
            (noise(seed ^ 0x501a, u * 0.9, v * 0.9) * amp)
                .round()
                .clamp(
                    -f64::from(MAX_COSMETIC_DETAIL_MM),
                    f64::from(MAX_COSMETIC_DETAIL_MM),
                ) as i16
        };
        let relief_mm = (i32::from(structural_delta_mm) + i32::from(cosmetic_delta_mm)).clamp(
            -i32::from(super::micro_surface::MAX_DELTA_MM),
            i32::from(super::micro_surface::MAX_DELTA_MM),
        ) as i16;
        let blend = ((0.5 + 0.5 * noise(seed ^ 0x501b, u * 0.35, v * 0.35)) * 64.0)
            .round()
            .clamp(0.0, 255.0) as u8;
        Some(RoadSurfaceSample {
            s_mm: (u * 1000.0).round() as i64,
            d_mm: (v * 1000.0)
                .round()
                .clamp(f64::from(i32::MIN), f64::from(i32::MAX)) as i32,
            zone: self.zone,
            grade: self.grade,
            base_height_q: self.base_height_q,
            structural_delta_mm,
            cosmetic_delta_mm,
            relief_mm,
            kit_primary,
            kit_secondary,
            blend,
            flags,
        })
    }
}

/// Borrowed road & civic surface query field for [`sample_road_surface`].
#[derive(Debug, Default)]
pub struct RoadSurfaceField<'a> {
    pub seed: u64,
    pub layer: i8,
    pub moisture: u8,
    pub roads: &'a [DetailedRoad],
    pub special_zones: &'a [SpecialSurfaceZone],
}

/// Arbitrated road hit returned by [`arbitrate_roads_with_env`], carrying the
/// winning road index, resolved [`RoadDetail`], and whether two intersecting urban
/// travelways merged cleanly into a flush junction hub.
#[derive(Clone, Copy, Debug)]
pub(super) struct ArbitratedRoadHit {
    pub road_idx: usize,
    pub detail: RoadDetail,
    pub is_junction_hub: bool,
}

/// Arbitrate overlapping roads at `point` with deterministic junction ownership:
/// 1. Protected structures (`Bridge` / `Stairs`) always win.
/// 2. Higher [`SurfaceZone::junction_precedence`] wins so a secondary road's
///    curb/sidewalk/greenbelt/frontage/shoulder NEVER cuts across an active carriageway.
/// 3. When two distinct urban carriageways intersect, merge cleanly into a flush
///    `SurfaceZone::Crossing` hub (`KIT_CROSSING_SETT`, Layer 17) with dampened
///    crown height instead of clashing cross-section ridges.
pub(super) fn arbitrate_roads_with_env(
    roads: &[DetailedRoad],
    seed: u64,
    point: PointQ,
    layer: i8,
    moisture: u8,
    slope_override: Option<RoadSlopeContext>,
) -> Option<ArbitratedRoadHit> {
    arbitrate_roads_internal(roads, seed, point, layer, moisture, slope_override, None)
}

pub(super) fn arbitrate_roads_with_world_gradient(
    roads: &[DetailedRoad],
    seed: u64,
    point: PointQ,
    layer: i8,
    moisture: u8,
    world_grad: Option<[f64; 2]>,
) -> Option<ArbitratedRoadHit> {
    arbitrate_roads_internal(roads, seed, point, layer, moisture, None, world_grad)
}

fn arbitrate_roads_internal(
    roads: &[DetailedRoad],
    seed: u64,
    point: PointQ,
    layer: i8,
    moisture: u8,
    slope_override: Option<RoadSlopeContext>,
    world_grad: Option<[f64; 2]>,
) -> Option<ArbitratedRoadHit> {
    let mut best: Option<(usize, RoadDetail)> = None;
    let mut runner_up: Option<(usize, RoadDetail)> = None;

    for (idx, road) in roads.iter().enumerate() {
        let Some(detail) = (if slope_override.is_some() {
            road.sample_with_env(seed, point, layer, moisture, slope_override)
        } else {
            road.sample_with_world_gradient(seed, point, layer, moisture, world_grad)
        }) else {
            continue;
        };
        let beats = |cand: &RoadDetail, cur: &RoadDetail| {
            cand.protected
                .cmp(&cur.protected)
                .then_with(|| {
                    cand.zone
                        .junction_precedence()
                        .cmp(&cur.zone.junction_precedence())
                })
                .then_with(|| cand.weight.total_cmp(&cur.weight))
                .then_with(|| cur.grade.cmp(&cand.grade))
                .then_with(|| cand.owner.cmp(&cur.owner))
                .is_gt()
        };
        match best {
            None => best = Some((idx, detail)),
            Some((b_idx, b_det)) if beats(&detail, &b_det) => {
                runner_up = Some((b_idx, b_det));
                best = Some((idx, detail));
            }
            Some(_) => {
                if runner_up.is_none_or(|(_, r_det)| beats(&detail, &r_det)) {
                    runner_up = Some((idx, detail));
                }
            }
        }
    }

    let (road_idx, mut detail) = best?;
    let mut is_junction_hub = false;

    if let Some((_, other)) = runner_up {
        let both_urban_travelway = !detail.protected
            && !other.protected
            && matches!(detail.zone, SurfaceZone::Carriageway | SurfaceZone::Crossing)
            && matches!(
                other.zone,
                SurfaceZone::Carriageway | SurfaceZone::Crossing | SurfaceZone::Gutter
            )
            && matches!(
                detail.grade,
                RoadGrade::Ceremonial | RoadGrade::Commercial | RoadGrade::Residential
            )
            && matches!(
                other.grade,
                RoadGrade::Ceremonial | RoadGrade::Commercial | RoadGrade::Residential
            );
        if both_urban_travelway {
            is_junction_hub = true;
            // Smooth flush hub paving: dampen perpendicular crowns to prevent a
            // sharp cross-section cut or ridge where two streets intersect.
            detail.zone = SurfaceZone::Crossing;
            detail.material = Mat::ASHLAR;
            detail.kit_primary = surface_kits::KIT_CROSSING_SETT;
            detail.kit_secondary = match detail.grade {
                RoadGrade::Ceremonial => surface_kits::KIT_ASHLAR_CEREMONIAL,
                RoadGrade::Residential => surface_kits::KIT_COBBLE_RESIDENTIAL,
                _ => surface_kits::KIT_COBBLE_COMMERCIAL,
            };
            detail.structural_delta_mm =
                0.5 * (detail.structural_delta_mm.max(0.0) + other.structural_delta_mm.max(0.0))
                    * 0.5;
            detail.cosmetic_delta_mm = detail.cosmetic_delta_mm.clamp(-3.0, 3.0);
            detail.blend = 28;
            detail.sample_flags |= road_sample_flags::PAVED
                | road_sample_flags::NO_GRASS
                | road_sample_flags::CROSSING
                | road_sample_flags::LOCAL_COORD_DOMAIN;
            detail.sample_flags &= !road_sample_flags::CURB_EDGE;
        }
    }

    Some(ArbitratedRoadHit {
        road_idx,
        detail,
        is_junction_hub,
    })
}

/// Sample the authoritative road/street surface contract at `point`.
///
/// Returns `None` if `point` lies outside every active road corridor and special zone
/// on `field.layer` (meaning the caller should treat the point as `SurfaceZone::Natural`).
pub fn sample_road_surface(
    field: &RoadSurfaceField<'_>,
    point: PointQ,
) -> Option<RoadSurfaceSample> {
    sample_road_surface_with_env(field, point, None)
}

/// Sample the authoritative road/street surface contract at `point` with optional
/// terrain slope and cross-drainage context.
pub fn sample_road_surface_with_env(
    field: &RoadSurfaceField<'_>,
    point: PointQ,
    slope_override: Option<RoadSlopeContext>,
) -> Option<RoadSurfaceSample> {
    let best_road = arbitrate_roads_with_env(
        field.roads,
        field.seed,
        point,
        field.layer,
        field.moisture,
        slope_override,
    )
    .map(|hit| hit.detail.into_surface_sample());

    let best_special = field
        .special_zones
        .iter()
        .filter_map(|zone| Some((zone.priority, zone.sample(field.seed, point, field.layer)?)))
        .max_by_key(|(priority, _)| *priority)
        .map(|(_, sample)| sample);

    match (best_road, best_special) {
        (Some(road), Some(special)) => {
            if road.has_flag(road_sample_flags::PROTECTED) {
                Some(road)
            } else if special.has_flag(road_sample_flags::PROTECTED)
                || matches!(
                    special.zone,
                    SurfaceZone::Plaza | SurfaceZone::Quay | SurfaceZone::Crossing
                )
            {
                Some(special)
            } else {
                Some(road)
            }
        }
        (Some(road), None) => Some(road),
        (None, Some(special)) => Some(special),
        (None, None) => None,
    }
}

/// Internal evaluation output produced by [`evaluate_cross_section`] for both
/// `RoadSurfaceSample` and `SurfaceField::sample`.
#[derive(Clone, Copy, Debug)]
pub(super) struct CrossSectionEval {
    pub weight: f64,
    pub structural_delta_mm: f64,
    pub cosmetic_delta_mm: f64,
    pub material: Mat,
    pub zone: SurfaceZone,
    pub kit_primary: u16,
    pub kit_secondary: u16,
    pub blend: u8,
    pub flags: u16,
    pub protected: bool,
}

/// Evaluate a street cross-section at continuous polyline coordinates `(s_m, d_m)`
/// using local terrain slope, drainage direction, and soil moisture.
///
/// Guarantees:
/// - ZERO per-stone binary coin-flip camo hash: all paving wear uses continuous
///   macro-wavelength smooth noise + physical lateral wear (wheel tracks & verge edges).
/// - Structural elevation (`structural_delta_mm`) preserves true crown (1.5-2.5%),
///   gutter (-50..-100 mm), curb (+100..+150 mm), sidewalk (+100..+150 mm),
///   tree pits, wheel ruts (-25..-75 mm), and stepped shoulder banks (+50..+150 mm).
/// - Cosmetic detail (`cosmetic_delta_mm`) stays strictly bounded within `±12 mm`.
#[allow(clippy::too_many_arguments)]
pub(super) fn evaluate_cross_section_with_env(
    profile: &StreetCrossSectionProfile,
    kind: StreetKind,
    protected: bool,
    traffic: f64,
    moisture: u8,
    slope_ctx: RoadSlopeContext,
    key: u64,
    s_m: f64,
    d_m: f64,
    explicit_crossings: &[(f64, f64)],
) -> Option<CrossSectionEval> {
    let abs_d = d_m.abs();
    let max_extent = profile.total_half_width_m();
    if abs_d > max_extent {
        return None;
    }

    // Protected structures (bridges and stair streets) stay exact at graded height.
    if protected {
        if abs_d > profile.carriageway_half_width_m {
            return None;
        }
        let is_stairs = kind == StreetKind::StairStreet;
        let (zone, kit_primary, kit_secondary, struct_flag, material) = if is_stairs {
            (
                SurfaceZone::Stairs,
                surface_kits::KIT_STAIR_TREAD_STONE,
                surface_kits::KIT_ASHLAR_CEREMONIAL,
                road_sample_flags::STAIR_FLIGHT,
                Mat::ASHLAR,
            )
        } else {
            (
                SurfaceZone::Bridge,
                surface_kits::KIT_BRIDGE_DECK_MASONRY,
                surface_kits::KIT_ASHLAR_CEREMONIAL,
                road_sample_flags::BRIDGE_DECK,
                Mat::BRIDGE_MASONRY,
            )
        };
        let mut flags = road_sample_flags::PROTECTED
            | road_sample_flags::PAVED
            | road_sample_flags::NO_GRASS
            | struct_flag;
        if (profile.carriageway_half_width_m - abs_d).abs() <= 0.06 {
            flags |= road_sample_flags::ZONE_BOUNDARY;
        }
        return Some(CrossSectionEval {
            weight: 1.0,
            structural_delta_mm: 0.0,
            cosmetic_delta_mm: 0.0,
            material,
            zone,
            kit_primary,
            kit_secondary,
            blend: 0,
            flags,
            protected: true,
        });
    }

    let cw_end = profile.carriageway_end_m();
    let gutter_end = profile.gutter_end_m();
    let curb_end = profile.curb_end_m();
    let sw_end = profile.sidewalk_end_m();
    let gb_end = profile.greenbelt_end_m();
    let front_end = profile.frontage_end_m();

    let in_crossing = is_in_crossing(profile, s_m, explicit_crossings);

    // 1. Carriageway / Trail active travelway
    let edge_jitter = if profile.is_urban() {
        0.0
    } else {
        profile.erosion_m.min(cw_end * 0.30) * noise(key, s_m * 0.7, d_m.signum())
    };
    let effective_cw_end = cw_end + edge_jitter;

    if abs_d <= effective_cw_end {
        let mut eval = evaluate_carriageway(
            profile,
            traffic,
            moisture,
            slope_ctx,
            key,
            s_m,
            d_m,
            effective_cw_end.max(0.25),
            in_crossing,
        );
        if (effective_cw_end - abs_d).abs() <= 0.06 {
            eval.flags |= road_sample_flags::ZONE_BOUNDARY;
        }
        return Some(eval);
    }

    // 2. Urban drainage gutter (-50..-100 mm, with carved stone cheeks & periodic walkable grates)
    if profile.gutter_width_m > 0.0 && abs_d <= gutter_end {
        let t = ((abs_d - cw_end) / profile.gutter_width_m).clamp(0.0, 1.0);
        // Physically shaped carved stone runnel: smooth inner cheek transition from
        // carriageway edge into flat invert at t in [0.24..0.80], seating against the curb nose.
        let trough = if t < 0.24 {
            0.30 + 0.70 * quintic_smoothstep(t / 0.24)
        } else if t <= 0.80 {
            1.0
        } else {
            1.0 - 0.12 * quintic_smoothstep((t - 0.80) / 0.20)
        };
        let depth_mm = f64::from(profile.gutter_depth_mm) * trough;
        let has_grate = is_in_gutter_grate(profile, s_m);
        let carriageway_kit = match profile.grade {
            RoadGrade::Ceremonial => surface_kits::KIT_ASHLAR_CEREMONIAL,
            RoadGrade::Residential => surface_kits::KIT_COBBLE_RESIDENTIAL,
            _ => surface_kits::KIT_COBBLE_COMMERCIAL,
        };
        let (structural_delta_mm, kit_primary, kit_secondary, blend, mut flags) = if in_crossing {
            (
                0.0,
                surface_kits::KIT_CROSSING_SETT,
                surface_kits::KIT_GUTTER_CHANNEL_STONE,
                22_u8,
                road_sample_flags::PAVED
                    | road_sample_flags::NO_GRASS
                    | road_sample_flags::CROSSING
                    | road_sample_flags::GUTTER_GRATE,
            )
        } else if has_grate {
            (
                depth_mm,
                surface_kits::KIT_GUTTER_IRON_GRATE,
                surface_kits::KIT_GUTTER_CHANNEL_STONE,
                18_u8,
                road_sample_flags::PAVED
                    | road_sample_flags::NO_GRASS
                    | road_sample_flags::GUTTER_GRATE,
            )
        } else {
            // Smooth masonry seam blend: inner cheek blends gently with carriageway stone,
            // outer cheek against curb blends with dressed curbstone.
            let (sec, b) = if t < 0.28 {
                (
                    carriageway_kit,
                    ((1.0 - t / 0.28) * 64.0).round().clamp(16.0, 68.0) as u8,
                )
            } else if t > 0.78 {
                (
                    surface_kits::KIT_CURB_DRESSED_STONE,
                    (((t - 0.78) / 0.22) * 52.0).round().clamp(12.0, 56.0) as u8,
                )
            } else {
                (carriageway_kit, 24_u8)
            };
            (
                depth_mm,
                surface_kits::KIT_GUTTER_CHANNEL_STONE,
                sec,
                b,
                road_sample_flags::PAVED | road_sample_flags::NO_GRASS,
            )
        };
        if (abs_d - cw_end) <= 0.06 || (gutter_end - abs_d) <= 0.06 {
            flags |= road_sample_flags::ZONE_BOUNDARY;
        }
        let cosmetic_delta_mm = (noise(key ^ 0x21, s_m * 1.4, d_m * 3.0) * 3.5).clamp(
            -f64::from(MAX_COSMETIC_DETAIL_MM),
            f64::from(MAX_COSMETIC_DETAIL_MM),
        );
        return Some(CrossSectionEval {
            weight: 1.0,
            structural_delta_mm,
            cosmetic_delta_mm,
            material: Mat::WATER_CHANNEL_STONE,
            zone: if in_crossing {
                SurfaceZone::Crossing
            } else {
                SurfaceZone::Gutter
            },
            kit_primary,
            kit_secondary,
            blend,
            flags,
            protected: false,
        });
    }

    // 3. Urban raised stone curb (+100..+150 mm; dropped ramp at pedestrian crossings)
    if profile.curb_width_m > 0.0 && abs_d <= curb_end {
        let t = ((abs_d - gutter_end) / profile.curb_width_m).clamp(0.0, 1.0);
        let structural_delta_mm = if in_crossing {
            f64::from(profile.curb_height_mm) * quintic_smoothstep(t)
        } else {
            f64::from(profile.curb_height_mm)
        };
        let mut flags = road_sample_flags::PAVED
            | road_sample_flags::NO_GRASS
            | road_sample_flags::CURB_EDGE
            | road_sample_flags::ZONE_BOUNDARY;
        if in_crossing {
            flags |= road_sample_flags::CROSSING;
        }
        // Subtle chamfered granite front bullnose (bounded well inside ±12 mm cosmetic cap)
        let nose_chamfer = -5.0 * (1.0 - quintic_smoothstep((t / 0.45).clamp(0.0, 1.0)));
        let cosmetic_delta_mm =
            (nose_chamfer + 1.8 * noise(key ^ 0x31, s_m * 1.6, d_m * 2.0)).clamp(
                -f64::from(MAX_COSMETIC_DETAIL_MM),
                f64::from(MAX_COSMETIC_DETAIL_MM),
            );
        let back_bond_blend = (10.0 + 34.0 * quintic_smoothstep(((t - 0.45) / 0.55).clamp(0.0, 1.0)))
            .round()
            .clamp(0.0, 255.0) as u8;
        return Some(CrossSectionEval {
            weight: 1.0,
            structural_delta_mm,
            cosmetic_delta_mm,
            material: Mat::ASHLAR,
            zone: if in_crossing {
                SurfaceZone::Crossing
            } else {
                SurfaceZone::Curb
            },
            kit_primary: surface_kits::KIT_CURB_DRESSED_STONE,
            kit_secondary: surface_kits::KIT_SIDEWALK_FLAGSTONE,
            blend: back_bond_blend,
            flags,
            protected: false,
        });
    }

    // 4. Urban raised sidewalk (+100..+150 mm, flush with curb top and frontage inner edge)
    if profile.sidewalk_width_m > 0.0 && abs_d <= sw_end {
        let offset_m = abs_d - curb_end;
        let outer_rem_m = (sw_end - abs_d).max(0.0);
        let sidewalk_h_mm = (f64::from(profile.curb_height_mm)
            + offset_m * profile.sidewalk_cross_slope * 1000.0)
            .clamp(100.0, 150.0);

        if profile.greenbelt_width_m <= 0.0 && profile.tree_pit_spacing_m > 0.0 && !in_crossing {
            let pit_center_d = curb_end + (profile.sidewalk_width_m * 0.30).max(0.45);
            let pit_half_d = 0.45_f64.min(profile.sidewalk_width_m * 0.24);
            if let Some(eval) = evaluate_tree_pit(
                profile,
                key,
                s_m,
                abs_d,
                pit_center_d,
                pit_half_d,
                sidewalk_h_mm,
            ) {
                return Some(eval);
            }
        }

        let mut flags = road_sample_flags::PAVED | road_sample_flags::NO_GRASS;
        if offset_m <= 0.06 || outer_rem_m <= 0.06 {
            flags |= road_sample_flags::ZONE_BOUNDARY;
        }
        let (material, kit_primary, base_sec, base_blend) = match profile.grade {
            RoadGrade::Ceremonial => (
                Mat::ASHLAR,
                surface_kits::KIT_SIDEWALK_FLAGSTONE,
                surface_kits::KIT_ASHLAR_CEREMONIAL,
                22_u8,
            ),
            RoadGrade::Commercial => (
                Mat::TILE,
                surface_kits::KIT_SIDEWALK_FLAGSTONE,
                surface_kits::KIT_COBBLE_COMMERCIAL,
                26_u8,
            ),
            _ => (
                Mat::COBBLE,
                surface_kits::KIT_COBBLE_RESIDENTIAL,
                surface_kits::KIT_NATURAL_SOIL,
                44_u8,
            ),
        };
        // Smooth edge transitions at curb-back joint and outer frontage/greenbelt seam
        let (kit_secondary, blend) = if offset_m < 0.25 {
            let edge_t = 1.0 - quintic_smoothstep((offset_m / 0.25).clamp(0.0, 1.0));
            (
                surface_kits::KIT_CURB_DRESSED_STONE,
                (14.0 + 44.0 * edge_t).round() as u8,
            )
        } else if outer_rem_m < 0.30 && profile.frontage_width_m > 0.0 && profile.greenbelt_width_m <= 0.0
        {
            let edge_t = 1.0 - quintic_smoothstep((outer_rem_m / 0.30).clamp(0.0, 1.0));
            (
                surface_kits::KIT_FRONTAGE_APRON_TILE,
                (16.0 + 54.0 * edge_t).round() as u8,
            )
        } else {
            (base_sec, base_blend)
        };
        let cosmetic_delta_mm = (noise(key ^ 0x41, s_m * 0.85, d_m * 1.1) * 4.5).clamp(
            -f64::from(MAX_COSMETIC_DETAIL_MM),
            f64::from(MAX_COSMETIC_DETAIL_MM),
        );
        return Some(CrossSectionEval {
            weight: 1.0,
            structural_delta_mm: sidewalk_h_mm,
            cosmetic_delta_mm,
            material,
            zone: SurfaceZone::Sidewalk,
            kit_primary,
            kit_secondary,
            blend,
            flags,
            protected: false,
        });
    }

    // 5. Boulevard greenbelt (0.8-1.5 m) with periodic recessed tree pits & raised stone rims
    if profile.greenbelt_width_m > 0.0 && abs_d <= gb_end {
        let sidewalk_outer_h = (f64::from(profile.curb_height_mm)
            + profile.sidewalk_width_m * profile.sidewalk_cross_slope * 1000.0)
            .clamp(100.0, 150.0);
        if profile.tree_pit_spacing_m > 0.0 {
            let pit_center_d = sw_end + profile.greenbelt_width_m * 0.5;
            let pit_half_d = (profile.greenbelt_width_m * 0.45).min(0.60);
            if let Some(eval) = evaluate_tree_pit(
                profile,
                key,
                s_m,
                abs_d,
                pit_center_d,
                pit_half_d,
                sidewalk_outer_h,
            ) {
                return Some(eval);
            }
        }
        let mut flags = 0_u16; // Greenbelt explicitly allows grass/planting
        if (abs_d - sw_end) <= 0.06 || (gb_end - abs_d) <= 0.06 {
            flags |= road_sample_flags::ZONE_BOUNDARY;
        }
        let structural_delta_mm = sidewalk_outer_h - 20.0;
        let cosmetic_delta_mm = (noise(key ^ 0x55, s_m * 1.2, d_m * 1.2) * 8.0).clamp(
            -f64::from(MAX_COSMETIC_DETAIL_MM),
            f64::from(MAX_COSMETIC_DETAIL_MM),
        );
        let blend = ((0.5 + 0.5 * noise(key ^ 0x56, s_m * 0.5, d_m * 0.9)) * 110.0)
            .round()
            .clamp(0.0, 255.0) as u8;
        return Some(CrossSectionEval {
            weight: 1.0,
            structural_delta_mm,
            cosmetic_delta_mm,
            material: Mat::GRASS_MEADOW,
            zone: SurfaceZone::Greenbelt,
            kit_primary: surface_kits::KIT_NATURAL_MEADOW,
            kit_secondary: surface_kits::KIT_TREE_PIT_MULCH_SOIL,
            blend,
            flags,
            protected: false,
        });
    }

    // 6. Building frontage apron (1.0-2.0 m), flush with sidewalk outer edge
    if profile.frontage_width_m > 0.0 && abs_d <= front_end {
        let sidewalk_outer_h = (f64::from(profile.curb_height_mm)
            + profile.sidewalk_width_m * profile.sidewalk_cross_slope * 1000.0)
            .clamp(100.0, 150.0);
        let t = ((abs_d - gb_end) / profile.frontage_width_m).clamp(0.0, 1.0);
        let structural_delta_mm = (sidewalk_outer_h + t * 5.0).clamp(100.0, 150.0);
        let mut flags = road_sample_flags::PAVED | road_sample_flags::NO_GRASS;
        if (abs_d - gb_end) <= 0.06 || (front_end - abs_d) <= 0.06 {
            flags |= road_sample_flags::ZONE_BOUNDARY;
        }
        let cosmetic_delta_mm = (noise(key ^ 0x61, s_m * 0.9, d_m * 1.0) * 4.0).clamp(
            -f64::from(MAX_COSMETIC_DETAIL_MM),
            f64::from(MAX_COSMETIC_DETAIL_MM),
        );
        // Smooth masonry seam: blend strongest at inner sidewalk joint (t = 0),
        // tapering into pure kiln-fired frontage apron tile toward building wall (t = 1).
        let seam_blend = ((1.0 - quintic_smoothstep(t)) * 68.0 + 10.0)
            .round()
            .clamp(0.0, 255.0) as u8;
        return Some(CrossSectionEval {
            weight: 1.0,
            structural_delta_mm,
            cosmetic_delta_mm,
            material: Mat::TILE,
            zone: SurfaceZone::Frontage,
            kit_primary: surface_kits::KIT_FRONTAGE_APRON_TILE,
            kit_secondary: surface_kits::KIT_SIDEWALK_FLAGSTONE,
            blend: seam_blend,
            flags,
            protected: false,
        });
    }

    // 7. Cause-driven organic shoulder bank & natural grass-verge wilderness feathering:
    //    driven by centerline distance `t`, terrain slope, cross-drainage direction, and soil moisture.
    if profile.shoulder_width_m > 0.0 {
        let shoulder_start = if profile.is_urban() {
            front_end
        } else {
            effective_cw_end
        };
        let excursion = abs_d - shoulder_start;
        if excursion <= 0.0 || excursion >= profile.shoulder_width_m {
            return None;
        }
        let t = (excursion / profile.shoulder_width_m).clamp(0.0, 1.0);
        let w = 1.0 - quintic_smoothstep(t);
        let bank_envelope = 4.0 * t * (1.0 - t);

        // Positive drainage_bias => this side receives downhill runoff & alluvial wash;
        // Negative drainage_bias => uphill cut-bank side with firmer bank rise.
        let side_sign = if d_m >= 0.0 { 1.0 } else { -1.0 };
        let drainage_bias = (side_sign * slope_ctx.drainage_dir).clamp(-1.0, 1.0);
        let long_slope_abs = slope_ctx.longitudinal_slope.abs().clamp(0.0, 0.35);
        let moisture_01 = f64::from(moisture) / 255.0;

        let organic = 0.80
            + 0.14 * noise(key ^ 1, s_m * 0.72, d_m * 0.9)
            + 0.06 * noise(key ^ 2, s_m * 2.1, d_m * 2.2);
        let slope_bank_mod = (1.0 - 0.10 * drainage_bias + 0.12 * long_slope_abs).clamp(0.84, 1.14);
        let shaped_amp = (organic * slope_bank_mod).clamp(0.66, 1.04);
        let structural_delta_mm = (bank_envelope * shaped_amp * f64::from(profile.shoulder_rise_mm))
            .clamp(0.0, f64::from(profile.shoulder_rise_mm).max(150.0));
        let cosmetic_delta_mm = (noise(key ^ 0x71, s_m * 2.0, d_m * 2.4) * 6.5 * w).clamp(
            -f64::from(MAX_COSMETIC_DETAIL_MM),
            f64::from(MAX_COSMETIC_DETAIL_MM),
        );

        // Organic 3-subband transition:
        //   [0 .. gravel_reach]       -> alluvial gravel shoulder (KIT_GRAVEL_SHOULDER -> KIT_NATURAL_SOIL)
        //   [gravel_reach .. grass_s] -> compacted earth bank (KIT_NATURAL_SOIL -> KIT_NATURAL_MEADOW)
        //   [grass_s .. 1.0]          -> encroaching grass verge (KIT_NATURAL_MEADOW -> KIT_NATURAL_SOIL,
        //                                tapering smoothly to exact wilderness default blend=32 at t=1.0)
        let pocket_n = noise(key ^ 3, s_m * 0.42, d_m * 0.75);
        let verge_n = noise(key ^ 0x73, s_m * 0.36, d_m * 0.65);
        let gravel_reach = (0.34
            + 0.14 * drainage_bias
            + 0.32 * long_slope_abs
            - 0.08 * moisture_01
            + 0.09 * pocket_n)
            .clamp(0.18, 0.56);
        let grass_start = (0.64
            + 0.06 * drainage_bias
            - 0.14 * moisture_01
            + 0.09 * verge_n)
            .clamp(gravel_reach + 0.14, 0.84);

        let (material, kit_primary, kit_secondary, blend, allow_verge_grass) = if t < gravel_reach {
            let sub_t = (t / gravel_reach).clamp(0.0, 1.0);
            let b = (32.0 + 185.0 * quintic_smoothstep(sub_t))
                .round()
                .clamp(0.0, 255.0) as u8;
            (
                Mat::SCREE,
                surface_kits::KIT_GRAVEL_SHOULDER,
                surface_kits::KIT_NATURAL_SOIL,
                b,
                sub_t >= 0.70,
            )
        } else if t < grass_start {
            let sub_t = ((t - gravel_reach) / (grass_start - gravel_reach).max(0.01)).clamp(0.0, 1.0);
            let b = (42.0 + 195.0 * quintic_smoothstep(sub_t))
                .round()
                .clamp(0.0, 255.0) as u8;
            (
                Mat::SOIL,
                surface_kits::KIT_NATURAL_SOIL,
                surface_kits::KIT_NATURAL_MEADOW,
                b,
                true,
            )
        } else {
            let sub_t = ((t - grass_start) / (1.0 - grass_start).max(0.01)).clamp(0.0, 1.0);
            // Taper secondary soil blend smoothly from 170 at the inner grass lip down to
            // exact 32 at t = 1.0, matching natural wilderness `default_kits_for_cell`!
            let b = (170.0 - 138.0 * quintic_smoothstep(sub_t))
                .round()
                .clamp(0.0, 255.0) as u8;
            (
                Mat::GRASS_MEADOW,
                surface_kits::KIT_NATURAL_MEADOW,
                surface_kits::KIT_NATURAL_SOIL,
                b,
                true,
            )
        };

        let mut flags = 0_u16;
        if !allow_verge_grass {
            flags |= road_sample_flags::NO_GRASS;
        }
        if excursion <= 0.06 || (profile.shoulder_width_m - excursion) <= 0.06 {
            flags |= road_sample_flags::ZONE_BOUNDARY;
        }
        return Some(CrossSectionEval {
            weight: w,
            structural_delta_mm,
            cosmetic_delta_mm,
            material,
            zone: SurfaceZone::Shoulder,
            kit_primary,
            kit_secondary,
            blend,
            flags,
            protected: false,
        });
    }

    None
}

/// Evaluate active carriageway (or Trail) structural crown, wheel ruts, and cause-driven paving.
#[allow(clippy::too_many_arguments)]
fn evaluate_carriageway(
    profile: &StreetCrossSectionProfile,
    traffic: f64,
    moisture: u8,
    slope_ctx: RoadSlopeContext,
    key: u64,
    s_m: f64,
    d_m: f64,
    half_width_m: f64,
    in_crossing: bool,
) -> CrossSectionEval {
    let abs_d = d_m.abs();
    let u = (abs_d / half_width_m).clamp(0.0, 1.0);
    let side_sign = if d_m >= 0.0 { 1.0 } else { -1.0 };
    let drainage_bias = (side_sign * slope_ctx.drainage_dir).clamp(-1.0, 1.0);
    let long_slope_abs = slope_ctx.longitudinal_slope.abs().clamp(0.0, 0.35);
    let moisture_01 = f64::from(moisture) / 255.0;

    // 1. Parabolic road crown: h(d) = (crown_slope * half_width_m * 1000) * (1 - u^2).
    let crown_peak_mm = profile.crown_slope * profile.carriageway_half_width_m * 1000.0;
    let crown_mm = crown_peak_mm * (1.0 - u * u);

    // 2. Real sunken dual-Gaussian wheel ruts (or central footpath trough on Trail).
    //    Responds physically to traffic, soil moisture, and downhill drainage scouring.
    let (rut_mm, rut_factor) = if profile.grade == RoadGrade::Trail {
        let sigma = profile.rut_sigma_m.min(half_width_m * 0.65).max(0.08);
        let trough = (-0.5 * (d_m / sigma).powi(2)).exp();
        let amp = profile.rut_depth_mm
            * (0.55 + 0.45 * traffic)
            * (0.75 + 0.25 * moisture_01);
        (-amp * trough, trough)
    } else if profile.rut_depth_mm > 0.0 && !in_crossing {
        let b = 0.70_f64.min(half_width_m * 0.53);
        let sigma = profile.rut_sigma_m.min(b * 0.5).max(0.06);
        let track = |offset: f64| (-0.5 * ((d_m - offset) / sigma).powi(2)).exp();
        let combined_track = (track(b) + track(-b)).min(1.0);
        // Downhill wheel rut scours slightly deeper under wet runoff, while staying strictly
        // inside the canonical 25-75 mm contract envelope.
        let drain_scour = (1.0 + 0.08 * drainage_bias * moisture_01 + 0.06 * long_slope_abs)
            .clamp(0.92, 1.10);
        let amplitude = (profile.rut_depth_mm
            * traffic
            * (0.65 + 0.35 * moisture_01)
            * drain_scour
            * (0.88 + 0.12 * noise(key ^ 4, s_m * 0.5, 0.0)))
            .min(75.0);
        (-amplitude * combined_track, combined_track)
    } else {
        (0.0, 0.0)
    };

    let structural_delta_mm = crown_mm + rut_mm;

    // 3. Macro-coherent cause-driven paving continuity (ZERO per-stone coin-flip hash!).
    let macro_wear = 0.75 * noise(key ^ 0x51, s_m * 0.20, d_m * 0.75)
        + 0.25 * noise(key ^ 0x52, s_m * 0.42, d_m * 1.10);

    let integrity = if in_crossing {
        1.0
    } else {
        match profile.grade {
            RoadGrade::Ceremonial => 1.0,
            RoadGrade::Commercial => {
                // Locked stone haunch bordering the drainage gutter (u >= 0.78) keeps
                // the carriageway-to-gutter seam crisp stone with zero exposed mud cut;
                // subtle worn mortar tracks occur in mid-lane wheel corridors.
                let wheel_band = (-((u - 0.45) / 0.24).powi(2)).exp();
                let gutter_haunch = quintic_smoothstep(((u - 0.72) / 0.16).clamp(0.0, 1.0));
                0.88 - 0.32 * wheel_band + 0.26 * gutter_haunch + 0.28 * macro_wear
            }
            RoadGrade::Residential => 0.72 - 0.45 * u + 0.34 * macro_wear,
            RoadGrade::Post => {
                // Centerline crown preserves drier compacted cobble spine; wet wheel ruts
                // and downhill runoff wear stone down into compacted earth/gravel wash,
                // while steep grades wash out fine silt exposing cobble sub-base.
                0.67 - 0.34 * u
                    - 0.17 * rut_factor
                    - 0.06 * moisture_01
                    - 0.05 * drainage_bias
                    + 0.14 * long_slope_abs
                    + 0.38 * macro_wear
            }
            RoadGrade::Rural => {
                0.55 - 0.30 * u
                    - 0.15 * rut_factor
                    - 0.05 * moisture_01
                    - 0.04 * drainage_bias
                    + 0.10 * long_slope_abs
                    + 0.40 * macro_wear
            }
            RoadGrade::Trail => 0.0,
        }
    };

    let is_paved = integrity >= 0.50;
    let zone = if in_crossing {
        SurfaceZone::Crossing
    } else if profile.grade == RoadGrade::Trail {
        SurfaceZone::Trail
    } else {
        SurfaceZone::Carriageway
    };

    let (material, kit_primary, mut kit_secondary) = if in_crossing {
        (
            Mat::ASHLAR,
            surface_kits::KIT_CROSSING_SETT,
            surface_kits::KIT_ASHLAR_CEREMONIAL,
        )
    } else if is_paved {
        match profile.grade {
            RoadGrade::Ceremonial => (
                Mat::ASHLAR,
                surface_kits::KIT_ASHLAR_CEREMONIAL,
                surface_kits::KIT_CURB_DRESSED_STONE,
            ),
            RoadGrade::Commercial => (
                Mat::COBBLE,
                surface_kits::KIT_COBBLE_COMMERCIAL,
                surface_kits::KIT_RUTTED_EARTH_TRACK,
            ),
            RoadGrade::Residential => (
                Mat::COBBLE,
                surface_kits::KIT_COBBLE_RESIDENTIAL,
                surface_kits::KIT_NATURAL_SOIL,
            ),
            RoadGrade::Post | RoadGrade::Rural => (
                Mat::COBBLE,
                surface_kits::KIT_COBBLE_POST_ROAD,
                surface_kits::KIT_RUTTED_EARTH_TRACK,
            ),
            RoadGrade::Trail => (
                Mat::FOREST_DUFF,
                surface_kits::KIT_TRAIL_COMPACTED_DUFF,
                surface_kits::KIT_NATURAL_SOIL,
            ),
        }
    } else if profile.grade == RoadGrade::Trail {
        (
            Mat::FOREST_DUFF,
            surface_kits::KIT_TRAIL_COMPACTED_DUFF,
            surface_kits::KIT_NATURAL_SOIL,
        )
    } else if profile.grade == RoadGrade::Rural && abs_d < 0.16 && rut_factor < 0.15 {
        (
            Mat::GRASS_MEADOW,
            surface_kits::KIT_NATURAL_MEADOW,
            surface_kits::KIT_RUTTED_EARTH_TRACK,
        )
    } else if matches!(profile.grade, RoadGrade::Post | RoadGrade::Rural)
        && ((u > 0.68 && (drainage_bias > 0.05 || long_slope_abs > 0.04))
            || noise(key ^ 6, s_m * 0.40, d_m * 0.78) + 0.18 * drainage_bias + 0.25 * u > 0.42)
    {
        (
            Mat::SCREE,
            surface_kits::KIT_GRAVEL_SHOULDER,
            surface_kits::KIT_RUTTED_EARTH_TRACK,
        )
    } else {
        (
            Mat::SOIL,
            surface_kits::KIT_RUTTED_EARTH_TRACK,
            if matches!(profile.grade, RoadGrade::Post | RoadGrade::Rural) && rut_factor < 0.35 {
                surface_kits::KIT_COBBLE_POST_ROAD
            } else {
                surface_kits::KIT_GRAVEL_SHOULDER
            },
        )
    };

    // Smooth boundary blending:
    // - Urban streets blend gently into the drainage gutter header near u -> 1.0.
    // - Post/Rural roads feather continuously into KIT_GRAVEL_SHOULDER across u in [0.65..1.0],
    //   eliminating sharp grey-brown slab cuts between carriageway and shoulder!
    let mut blend = if in_crossing || profile.grade == RoadGrade::Ceremonial {
        ((0.5 + 0.5 * noise(key ^ 0x62, s_m * 0.4, d_m * 0.4)) * 24.0).round() as u8
    } else if is_paved {
        let wear_t = ((0.85 - integrity) / 0.35).clamp(0.0, 1.0);
        (wear_t * 195.0).round() as u8
    } else if matches!(profile.grade, RoadGrade::Post | RoadGrade::Rural) {
        // Continuous blend across cobble/earth/gravel transitions instead of hard blocky jumps
        let cobble_prox = ((integrity - 0.28) / 0.22).clamp(0.0, 1.0);
        let t = (0.30 + 0.45 * cobble_prox + 0.25 * (0.5 + 0.5 * noise(key ^ 0x63, s_m * 0.35, d_m * 0.65)))
            .clamp(0.0, 1.0);
        (t * 210.0).round() as u8
    } else {
        let t = (0.5 + 0.5 * noise(key ^ 0x63, s_m * 0.35, d_m * 0.65)).clamp(0.0, 1.0);
        (t * 160.0).round() as u8
    };

    if !in_crossing {
        if profile.gutter_width_m > 0.0 && u >= 0.84 {
            let gutter_t = quintic_smoothstep(((u - 0.84) / 0.16).clamp(0.0, 1.0));
            kit_secondary = surface_kits::KIT_GUTTER_CHANNEL_STONE;
            blend = blend.max((gutter_t * 72.0).round() as u8);
        } else if matches!(profile.grade, RoadGrade::Post | RoadGrade::Rural) && u >= 0.66 {
            let edge_t = quintic_smoothstep(((u - 0.66) / 0.34).clamp(0.0, 1.0));
            if kit_primary != surface_kits::KIT_GRAVEL_SHOULDER {
                kit_secondary = surface_kits::KIT_GRAVEL_SHOULDER;
                blend = blend.max((45.0 + edge_t * 175.0).round().clamp(0.0, 235.0) as u8);
            }
        }
    }

    let cosmetic_amp = match profile.grade {
        RoadGrade::Ceremonial => 3.0,
        RoadGrade::Commercial => 5.0,
        RoadGrade::Residential => 7.0,
        RoadGrade::Post | RoadGrade::Rural => 9.0,
        RoadGrade::Trail => 6.0,
    };
    let cosmetic_delta_mm = (noise(key ^ 8, s_m * 1.2, d_m * 1.8) * cosmetic_amp).clamp(
        -f64::from(MAX_COSMETIC_DETAIL_MM),
        f64::from(MAX_COSMETIC_DETAIL_MM),
    );

    let mut flags = 0_u16;
    if is_paved {
        flags |= road_sample_flags::PAVED | road_sample_flags::NO_GRASS;
    } else if material != Mat::GRASS_MEADOW {
        flags |= road_sample_flags::NO_GRASS;
    }
    if in_crossing {
        flags |= road_sample_flags::CROSSING;
    }
    if rut_mm <= -15.0 {
        flags |= road_sample_flags::WHEEL_RUT;
    }

    CrossSectionEval {
        weight: 1.0,
        structural_delta_mm,
        cosmetic_delta_mm,
        material,
        zone,
        kit_primary,
        kit_secondary,
        blend,
        flags,
        protected: false,
    }
}

/// Evaluate a periodic recessed soil tree pit with a raised stone rim.
fn evaluate_tree_pit(
    profile: &StreetCrossSectionProfile,
    key: u64,
    s_m: f64,
    abs_d: f64,
    pit_center_d: f64,
    pit_half_d: f64,
    sidewalk_h_mm: f64,
) -> Option<CrossSectionEval> {
    if profile.tree_pit_spacing_m <= 0.0 || profile.tree_pit_length_m <= 0.0 {
        return None;
    }
    let pit_half_s = profile.tree_pit_length_m * 0.5;
    let phase = s_m.rem_euclid(profile.tree_pit_spacing_m);
    let local_s = phase - profile.tree_pit_spacing_m * 0.5;
    let local_d = abs_d - pit_center_d;
    if local_s.abs() > pit_half_s || local_d.abs() > pit_half_d {
        return None;
    }
    let rim = profile.tree_pit_rim_width_m.max(0.08);
    let on_rim = local_s.abs() >= (pit_half_s - rim) || local_d.abs() >= (pit_half_d - rim);
    if on_rim {
        let structural_delta_mm =
            (sidewalk_h_mm + f64::from(profile.tree_pit_rim_mm)).clamp(100.0, 200.0);
        let cosmetic_delta_mm = (noise(key ^ 0x91, s_m * 2.0, abs_d * 2.0) * 3.0).clamp(
            -f64::from(MAX_COSMETIC_DETAIL_MM),
            f64::from(MAX_COSMETIC_DETAIL_MM),
        );
        Some(CrossSectionEval {
            weight: 1.0,
            structural_delta_mm,
            cosmetic_delta_mm,
            material: Mat::ASHLAR,
            zone: SurfaceZone::TreePit,
            kit_primary: surface_kits::KIT_CURB_DRESSED_STONE,
            kit_secondary: surface_kits::KIT_TREE_PIT_MULCH_SOIL,
            blend: 16,
            flags: road_sample_flags::PAVED
                | road_sample_flags::NO_GRASS
                | road_sample_flags::TREE_PIT_RIM
                | road_sample_flags::ZONE_BOUNDARY,
            protected: false,
        })
    } else {
        let structural_delta_mm = sidewalk_h_mm + f64::from(profile.tree_pit_depth_mm);
        let cosmetic_delta_mm = (noise(key ^ 0x92, s_m * 2.4, abs_d * 2.4) * 6.0).clamp(
            -f64::from(MAX_COSMETIC_DETAIL_MM),
            f64::from(MAX_COSMETIC_DETAIL_MM),
        );
        Some(CrossSectionEval {
            weight: 1.0,
            structural_delta_mm,
            cosmetic_delta_mm,
            material: Mat::SOIL,
            zone: SurfaceZone::TreePit,
            kit_primary: surface_kits::KIT_TREE_PIT_MULCH_SOIL,
            kit_secondary: surface_kits::KIT_NATURAL_SOIL,
            blend: 42,
            flags: road_sample_flags::NO_GRASS,
            protected: false,
        })
    }
}

fn is_in_gutter_grate(profile: &StreetCrossSectionProfile, s_m: f64) -> bool {
    if profile.gutter_grate_spacing_m <= 0.0 || profile.gutter_grate_length_m <= 0.0 {
        return false;
    }
    let phase = s_m.rem_euclid(profile.gutter_grate_spacing_m);
    let dist_from_center = (phase - profile.gutter_grate_spacing_m * 0.5).abs();
    dist_from_center <= profile.gutter_grate_length_m * 0.5
}

fn is_in_crossing(
    profile: &StreetCrossSectionProfile,
    s_m: f64,
    explicit_crossings: &[(f64, f64)],
) -> bool {
    if explicit_crossings
        .iter()
        .any(|&(start, end)| s_m >= start && s_m <= end)
    {
        return true;
    }
    if profile.crossing_spacing_m <= 0.0 || profile.crossing_length_m <= 0.0 {
        return false;
    }
    let phase = s_m.rem_euclid(profile.crossing_spacing_m);
    let dist = (phase - profile.crossing_spacing_m * 0.5).abs();
    dist <= profile.crossing_length_m * 0.5
}
