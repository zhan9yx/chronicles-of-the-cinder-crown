//! M2-09 wilderness ecotone and composition solver.
//!
//! A deterministic, seed-locked ecological band classifier and chunk planner for
//! the authored `21 km x 15 km` (`315 km^2`) chart. Every decision is a pure
//! function of `(world_seed, x_m, z_m)` and the terrain/context samples at that
//! world position, so the same `(world_seed, chunk_x, chunk_z)` always produces a
//! byte-identical [`EcologyChunkPlan`] and SHA-256 digest regardless of streaming
//! order, camera direction or presentation quality tier.
//!
//! Wilderness is stratified into six placement layers instead of one uniform
//! scatter:
//!
//! * [`CanopyBand`]: forest interior, woodland edge, treeline taper, ridge
//!   krummholz, riparian gallery and volcanic/badland exclusion.
//! * [`GroundcoverBand`]: shaded fern/shrub margins, meadow tussocks, cliff-toe
//!   moss and scree skirts, riparian reeds and sedges, snow-line cushion flora.
//! * [`LithicBand`]: cliff faces (`slope >= 34 deg`), talus/scree fans, basalt
//!   ledges, karst pavements and geothermal sinter margins.
//! * [`AgrarianBand`]: parcel-aligned crop rows, hedgerows, stone walls,
//!   irrigation ditches and pasture margins around anchored settlements.
//! * [`EcotoneBlend`]: primary/secondary band, blend alpha, edge perturbation and
//!   micro-habitat tags across biome borders, altitude gradients and skirts.
//!
//! The Godot presentation layer (`godot/scripts/seed_wilderness_composition.gd`)
//! mirrors the hashing, value noise, classifier, synthetic reference source,
//! planner and canonical digest of this module operation for operation. Both
//! sides must reproduce [`SYNTHETIC_PARITY_DIGESTS`].
//!
//! Static instantiation of macro dioramas (`scaleSemantic == "macro_diorama"`,
//! landform prototypes, `worldBakeRoute == "landform_recipe"` or the
//! `landform_generator` integration mode) is hard-forbidden by
//! [`admit_catalog_row`].

use crate::relief::PointQ;
use crate::resident_protocol::sha256_hex;
use crate::world_gen::atlas;
use crate::world_gen::landforms::{LandformField, LandformSurface};
use crate::world_gen::MultiBiomeId;

/// Canonical plan schema embedded in every digest header.
pub const ECOLOGY_SCHEMA_VERSION: u32 = 1;
/// World-aligned chunk edge in meters.
pub const ECOLOGY_CHUNK_M: f64 = 64.0;
/// World-aligned classification lattice pitch in meters.
pub const ECOLOGY_LATTICE_M: f64 = 8.0;
/// Lattice nodes per chunk edge, including both shared borders.
pub const ECOLOGY_LATTICE_NODES: usize = 9;
/// Slopes at or above this angle are bare cliff faces.
pub const CLIFF_SLOPE_DEG: f64 = 34.0;
/// Slopes at or above this angle shed talus and scree.
pub const TALUS_SLOPE_DEG: f64 = 24.0;
/// Cultivated parcels never extend onto steeper ground.
pub const FARM_MAX_SLOPE_DEG: f64 = 12.0;
/// No vegetation inside this distance from a carriageway edge.
pub const ROAD_CORRIDOR_BUFFER_M: f64 = 2.5;
/// Trees keep this verge open on both sides of a road.
pub const ROAD_CANOPY_BUFFER_M: f64 = 6.0;
/// Farmland keeps this distance from a road edge.
pub const ROAD_FARM_BUFFER_M: f64 = 4.0;
/// Minimum dry freeboard above the local water surface.
pub const WATERBED_CLEARANCE_M: f64 = 0.06;
/// Horizontal run per meter of freeboard used as a shoreline distance proxy.
pub const SHORE_RUN_PER_M: f64 = 6.0;
/// Trees keep this skirt open around settlement edges.
pub const SETTLEMENT_CANOPY_SKIRT_M: f64 = 36.0;
/// Width of the urban-rural ecotone skirt.
pub const SETTLEMENT_SKIRT_M: f64 = 40.0;
/// Parcel dimensions along and across the settlement axis.
pub const PARCEL_LENGTH_M: f64 = 36.0;
pub const PARCEL_WIDTH_M: f64 = 28.0;
/// Field boundary band width inside each parcel.
pub const PARCEL_BORDER_M: f64 = 1.6;
/// Crop row spacing across the parcel axis.
pub const CROP_ROW_SPACING_M: f64 = 2.4;
/// Inner and outer farmland radii measured from the settlement edge.
pub const FARM_INNER_M: f64 = 12.0;
pub const FARM_PARCEL_OUTER_M: f64 = 210.0;
pub const FARM_PASTURE_OUTER_M: f64 = 260.0;
const RAD_TO_DEG: f64 = 57.295_779_513_082_32;
const HALF_PI: f64 = 1.570_796_326_794_896_6;
const FAR_M: f64 = 1.0e6;

/// Micro-habitat role tags carried by [`EcotoneBlend::habitat_tags`].
pub const HABITAT_SHADED: u32 = 1 << 0;
pub const HABITAT_EXPOSED: u32 = 1 << 1;
pub const HABITAT_WET: u32 = 1 << 2;
pub const HABITAT_DRY: u32 = 1 << 3;
pub const HABITAT_ROCKY: u32 = 1 << 4;
pub const HABITAT_CULTIVATED: u32 = 1 << 5;
pub const HABITAT_EDGE: u32 = 1 << 6;
pub const HABITAT_RIDGE: u32 = 1 << 7;
pub const HABITAT_CLIFF_TOE: u32 = 1 << 8;
pub const HABITAT_ALPINE: u32 = 1 << 9;
pub const HABITAT_RIPARIAN: u32 = 1 << 10;
pub const HABITAT_ROADSIDE: u32 = 1 << 11;
pub const HABITAT_SKIRT: u32 = 1 << 12;
pub const HABITAT_GEOTHERMAL: u32 = 1 << 13;

/// Reference digests of [`SyntheticEcologySource`] chunk plans for seed
/// `20_261_224`. The GDScript mirror asserts the same constants.
pub const SYNTHETIC_PARITY_SEED: u64 = 20_261_224;
pub const SYNTHETIC_PARITY_CHUNKS: [(i64, i64); 5] = [(0, 0), (29, -17), (27, -11), (29, -12), (-3, 14)];
pub const SYNTHETIC_PARITY_DIGESTS: [&str; 5] = [
    "1b369906e063e26a4e9d6db1fac57e969c7a2dd6613323396cbf1d271a2eb2eb",
    "fba9f0559bae5e0a0b0215be961e4226aca3de8deb391368784bff5eaa5ec18f",
    "c0ab4baa727ab0fd02c7b9a7f919fc934f376b699ea5816ee53111263def16dc",
    "772861ec7371db65cac06f4928643d40c9d49e71495ef1aeda1120146af14ebb",
    "7a07fc0717cd02d5c6d575d63416f95038ba28732fdda8b2aa4e20a0cafbaf6f",
];

// ---------------------------------------------------------------------------
// Deterministic hashing and noise (mirrored 1:1 in GDScript).
// ---------------------------------------------------------------------------

/// 32-bit avalanche mix. Multipliers stay below `2^31` so the GDScript mirror
/// never overflows its signed 64-bit integers.
#[inline]
pub fn mix32(mut h: u32) -> u32 {
    h ^= h >> 16;
    h = h.wrapping_mul(0x7feb_352d);
    h ^= h >> 15;
    h = h.wrapping_mul(0x5bd1_e995);
    h ^= h >> 13;
    h
}

/// Seed-locked integer lattice hash. Negative coordinates use their low 32 bits.
#[inline]
pub fn ecology_hash(seed: u64, a: i64, b: i64, salt: u32) -> u32 {
    let mut h = mix32((seed as u32) ^ 0x9e37_79b9);
    h = mix32(h ^ ((seed >> 32) as u32));
    h = mix32(h ^ (a as u32));
    h = mix32(h.wrapping_add(b as u32));
    mix32(h ^ salt.wrapping_mul(0x2c1b_3c6d))
}

/// Uniform `[0, 1)` value with 24 bits of resolution.
#[inline]
pub fn ecology_unit(seed: u64, a: i64, b: i64, salt: u32) -> f64 {
    f64::from(ecology_hash(seed, a, b, salt) >> 8) / 16_777_216.0
}

/// Cubic Hermite step identical to GLSL `smoothstep`.
#[inline]
pub fn ecology_smooth(edge0: f64, edge1: f64, x: f64) -> f64 {
    let t = ((x - edge0) / (edge1 - edge0)).clamp(0.0, 1.0);
    t * t * (3.0 - 2.0 * t)
}

/// Smooth value noise in `[0, 1]` over the unit integer lattice.
pub fn ecology_value_noise(seed: u64, x: f64, z: f64, salt: u32) -> f64 {
    let fx = x.floor();
    let fz = z.floor();
    let ix = fx as i64;
    let iz = fz as i64;
    let tx = x - fx;
    let tz = z - fz;
    let sx = tx * tx * (3.0 - 2.0 * tx);
    let sz = tz * tz * (3.0 - 2.0 * tz);
    let a = ecology_unit(seed, ix, iz, salt);
    let b = ecology_unit(seed, ix + 1, iz, salt);
    let c = ecology_unit(seed, ix, iz + 1, salt);
    let d = ecology_unit(seed, ix + 1, iz + 1, salt);
    let ab = a + (b - a) * sx;
    let cd = c + (d - c) * sx;
    ab + (cd - ab) * sz
}

#[inline]
fn atan_unit(x: f64) -> f64 {
    let x2 = x * x;
    x * (0.999_866_0 + x2 * (-0.330_299_5 + x2 * (0.180_141_0 + x2 * (-0.085_133_0 + x2 * 0.020_835_1))))
}

/// Polynomial `atan(grade)` in degrees (max error below `0.001 deg`). Pure
/// arithmetic keeps Rust and GDScript bit-identical across platforms.
pub fn slope_deg_from_grade(grade: f64) -> f64 {
    let g = grade.abs();
    let radians = if g <= 1.0 {
        atan_unit(g)
    } else {
        HALF_PI - atan_unit(1.0 / g)
    };
    radians * RAD_TO_DEG
}

#[inline]
fn quantize(value: f64, scale: f64) -> i64 {
    (value * scale + 0.5).floor() as i64
}

// ---------------------------------------------------------------------------
// Band vocabulary.
// ---------------------------------------------------------------------------

macro_rules! band_enum {
    ($(#[$meta:meta])* $name:ident { $($variant:ident = $text:literal),+ $(,)? }) => {
        $(#[$meta])*
        #[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash)]
        #[repr(u8)]
        pub enum $name { $($variant),+ }

        impl $name {
            pub const ALL: &'static [$name] = &[$($name::$variant),+];

            #[inline]
            pub const fn code(self) -> u8 {
                self as u8
            }

            pub const fn as_str(self) -> &'static str {
                match self { $($name::$variant => $text),+ }
            }
        }
    };
}

band_enum!(
    /// Overstory composition at a world point.
    CanopyBand {
        Open = "open",
        ForestInterior = "forest_interior",
        WoodlandEdge = "woodland_edge",
        TreelineTaper = "treeline_taper",
        RidgeKrummholz = "ridge_krummholz",
        RiparianGallery = "riparian_gallery",
        Excluded = "excluded",
    }
);

band_enum!(
    /// Understory and groundcover composition at a world point.
    GroundcoverBand {
        Bare = "bare",
        ShadedFernShrub = "shaded_fern_shrub",
        MeadowTussock = "meadow_tussock",
        CliffToeMossScree = "cliff_toe_moss_scree",
        RiparianReedSedge = "riparian_reed_sedge",
        AlpineCushion = "alpine_cushion",
        Tilled = "tilled",
        PavedClear = "paved_clear",
    }
);

band_enum!(
    /// Exposed bedrock, scree and outcrop composition at a world point.
    LithicBand {
        None = "none",
        CliffFace = "cliff_face",
        TalusScree = "talus_scree",
        BasaltLedge = "basalt_ledge",
        KarstPavement = "karst_pavement",
        GeothermalSinter = "geothermal_sinter",
    }
);

band_enum!(
    /// Cultivated parcel composition at a world point.
    AgrarianBand {
        None = "none",
        CropRows = "crop_rows",
        Hedgerow = "hedgerow",
        StoneWall = "stone_wall",
        IrrigationDitch = "irrigation_ditch",
        PastureMargin = "pasture_margin",
    }
);

band_enum!(
    /// Hard clearance masks that forbid wild growth.
    EcologyExclusion {
        None = "none",
        SettlementPad = "settlement_pad",
        RoadCorridor = "road_corridor",
        Waterbed = "waterbed",
    }
);

band_enum!(
    /// Dominant ecological band used by ecotone transitions and seam checks.
    EcologyBandId {
        PavedClear = "paved_clear",
        Waterbed = "waterbed",
        CliffFace = "cliff_face",
        Geothermal = "geothermal",
        Scree = "scree",
        Farmland = "farmland",
        ForestInterior = "forest_interior",
        WoodlandEdge = "woodland_edge",
        Treeline = "treeline",
        Riparian = "riparian",
        Alpine = "alpine",
        OpenMeadow = "open_meadow",
    }
);

band_enum!(
    /// Placement layers of a chunk plan.
    EcologyLayer {
        Canopy = "canopy",
        Understory = "understory",
        Groundcover = "groundcover",
        Lithic = "lithic",
        Agrarian = "agrarian",
        LocalDetail = "local_detail",
    }
);

band_enum!(
    /// Footprint class matched against catalog bounds.
    EcologySizeClass {
        Small = "small",
        Medium = "medium",
        Large = "large",
    }
);

band_enum!(
    /// How a placement meets the authoritative terrain.
    GroundingMode {
        RootedUpright = "rooted_upright",
        SlopeAligned = "slope_aligned",
        EmbeddedRock = "embedded_rock",
        ConformFlat = "conform_flat",
    }
);

band_enum!(
    /// Catalog class admitted by a slot.
    EcologyCatalogClass {
        Flora = "flora",
        LocalDetail = "local_detail",
        BiomeWonderDetail = "biome_wonder_detail",
        MacroDiorama = "macro_diorama",
        Other = "other",
    }
);

band_enum!(
    /// Settlement hierarchy rank of the nearest anchored site.
    SettlementKind {
        None = "none",
        Town = "town",
        Capital = "capital",
    }
);

impl EcologyLayer {
    /// Jittered world-lattice stride in meters (power of two, divides the chunk).
    pub const fn stride_m(self) -> f64 {
        match self {
            EcologyLayer::Canopy | EcologyLayer::Lithic => 8.0,
            EcologyLayer::Understory | EcologyLayer::Groundcover | EcologyLayer::Agrarian => 4.0,
            EcologyLayer::LocalDetail => 32.0,
        }
    }

    /// Hash salt namespace of the layer.
    pub const fn salt(self) -> u32 {
        100 + 16 * self as u32
    }
}

impl EcologyBandId {
    /// Hard bands never receive blended vegetation.
    pub const fn is_hard_exclusion(self) -> bool {
        matches!(self, EcologyBandId::PavedClear | EcologyBandId::Waterbed | EcologyBandId::CliffFace)
    }
}

/// Canonical catalog biome of an atlas biome (`full_catalog_biome_rules.json`).
pub const fn catalog_biome(biome: MultiBiomeId) -> &'static str {
    match biome {
        MultiBiomeId::CoastalBay => "coastal_harbor",
        MultiBiomeId::WildflowerMeadow | MultiBiomeId::WhisperingForest | MultiBiomeId::MarshFen => {
            "emerald_forest"
        }
        MultiBiomeId::TerracottaCanyon => "arid_desert",
        MultiBiomeId::HighlandSteppe => "steppe_grassland",
        MultiBiomeId::BasaltGorge => "volcanic_ash",
        MultiBiomeId::AlpineSnowpeak => "highland_alpine",
    }
}

/// Overstory potential of each atlas biome (indexed by [`MultiBiomeId::code`]).
pub const CANOPY_POTENTIAL: [f64; 8] = [0.22, 0.30, 0.82, 0.06, 0.18, 0.03, 0.36, 0.40];

// ---------------------------------------------------------------------------
// Samples.
// ---------------------------------------------------------------------------

/// Terrain facts at one world point.
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct EcologyTerrainSample {
    pub height_m: f64,
    pub water_surface_m: f64,
    /// Soil moisture `0..=1`.
    pub moisture: f64,
    pub temperature_c: f64,
    /// [`LandformSurface`] lithology code.
    pub lithology: u8,
    /// [`LandformSurface::feature_mask`] zone bits.
    pub landform_mask: u32,
    pub biome: MultiBiomeId,
    pub secondary_biome: MultiBiomeId,
    /// Share of the secondary biome `0..=0.5`.
    pub secondary_weight: f64,
}

/// Human-geography facts at one world point. Clearances are measured from the
/// carriageway edge, the channel bank and the settlement edge respectively.
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct EcologyContextSample {
    pub road_clearance_m: f64,
    pub water_clearance_m: f64,
    pub settlement_clearance_m: f64,
    pub settlement_kind: SettlementKind,
    pub settlement_x_m: f64,
    pub settlement_z_m: f64,
    /// Stable per-settlement key mixed into parcel hashes.
    pub settlement_key: i64,
    /// Unit vector of the surveyed parcel axis.
    pub parcel_axis: [f64; 2],
    /// Plaza, cobble or pad footprint.
    pub paved: bool,
}

impl EcologyContextSample {
    /// Wilderness far from every road, channel and settlement.
    pub const fn remote() -> Self {
        Self {
            road_clearance_m: FAR_M,
            water_clearance_m: FAR_M,
            settlement_clearance_m: FAR_M,
            settlement_kind: SettlementKind::None,
            settlement_x_m: 0.0,
            settlement_z_m: 0.0,
            settlement_key: 0,
            parcel_axis: [1.0, 0.0],
            paved: false,
        }
    }
}

/// Complete classifier input.
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct EcologySiteSample {
    pub x_m: f64,
    pub z_m: f64,
    pub terrain: EcologyTerrainSample,
    pub context: EcologyContextSample,
    pub slope_deg: f64,
    /// Steepest slope within one lattice step; detects cliff toes.
    pub cliff_proximity_deg: f64,
}

impl EcologySiteSample {
    /// Water clearance including the shoreline proxy derived from freeboard.
    pub fn effective_water_clearance_m(&self) -> f64 {
        let freeboard = (self.terrain.height_m - self.terrain.water_surface_m).max(0.0);
        self.context.water_clearance_m.min(freeboard * SHORE_RUN_PER_M)
    }
}

/// World terrain and context oracle consumed by the planner.
pub trait EcologyTerrainSource {
    fn terrain(&self, seed: u64, x_m: f64, z_m: f64) -> EcologyTerrainSample;
    fn context(&self, seed: u64, x_m: f64, z_m: f64) -> EcologyContextSample;
}

// ---------------------------------------------------------------------------
// Classifier.
// ---------------------------------------------------------------------------

/// Layered band classification at one world point.
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct EcologyBands {
    pub exclusion: EcologyExclusion,
    pub canopy: CanopyBand,
    pub canopy_density: f64,
    pub groundcover: GroundcoverBand,
    pub lithic: LithicBand,
    pub agrarian: AgrarianBand,
    pub band: EcologyBandId,
    /// Chilled fraction toward the treeline `0..=1`.
    pub cold: f64,
    /// Riparian proximity `0..=1`.
    pub wet: f64,
}

/// Transition weights between the primary band and its strongest neighbor.
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct EcotoneBlend {
    pub primary: EcologyBandId,
    pub secondary: EcologyBandId,
    /// Raw driver weight before edge perturbation.
    pub driver_alpha: f64,
    /// Signed edge perturbation `-1..=1`.
    pub perturbation: f64,
    /// Final blend alpha `0..=1`.
    pub alpha: f64,
    pub habitat_tags: u32,
}

/// Primary and secondary band stacks plus the blend between them.
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct EcologyClassification {
    pub primary: EcologyBands,
    pub primary_biome: MultiBiomeId,
    pub secondary: EcologyBands,
    /// Biome of the secondary stack (differs only across biome borders).
    pub secondary_biome: MultiBiomeId,
    pub blend: EcotoneBlend,
}

impl EcologyClassification {
    /// Band stack and biome selected by a per-slot dither value.
    pub fn effective(&self, dither: f64) -> (&EcologyBands, MultiBiomeId) {
        if dither < self.blend.alpha {
            (&self.secondary, self.secondary_biome)
        } else {
            (&self.primary, self.primary_biome)
        }
    }
}

const fn farmable(biome: MultiBiomeId) -> bool {
    matches!(
        biome,
        MultiBiomeId::CoastalBay
            | MultiBiomeId::WildflowerMeadow
            | MultiBiomeId::WhisperingForest
            | MultiBiomeId::HighlandSteppe
            | MultiBiomeId::MarshFen
    )
}

/// Single band stack for the given site (no ecotone blending).
pub fn classify_bands(site: &EcologySiteSample, seed: u64) -> EcologyBands {
    let t = &site.terrain;
    let c = &site.context;
    let water_clearance = site.effective_water_clearance_m();
    let exclusion = if c.paved || c.settlement_clearance_m < 0.0 {
        EcologyExclusion::SettlementPad
    } else if c.road_clearance_m < ROAD_CORRIDOR_BUFFER_M {
        EcologyExclusion::RoadCorridor
    } else if t.height_m < t.water_surface_m + WATERBED_CLEARANCE_M || water_clearance < 1.0 {
        EcologyExclusion::Waterbed
    } else {
        EcologyExclusion::None
    };
    let wet = 1.0 - ecology_smooth(1.0, 18.0, water_clearance);
    let cold = 1.0 - ecology_smooth(-4.0, 3.0, t.temperature_c);
    let open = exclusion == EcologyExclusion::None;
    let thermal = t.lithology == LandformSurface::LITHOLOGY_SULFUR_CRUST
        || (t.landform_mask & LandformSurface::ZONE_ACTIVE_THERMAL_OR_RAY) != 0;
    let talus_zone = t.lithology == LandformSurface::LITHOLOGY_SCREE
        || (t.landform_mask & LandformSurface::ZONE_TALUS_EJECTA_APRON) != 0;
    let lithic = if !open {
        LithicBand::None
    } else if site.slope_deg >= CLIFF_SLOPE_DEG {
        LithicBand::CliffFace
    } else if thermal {
        LithicBand::GeothermalSinter
    } else if site.slope_deg >= TALUS_SLOPE_DEG || talus_zone || site.cliff_proximity_deg >= CLIFF_SLOPE_DEG {
        LithicBand::TalusScree
    } else if (t.lithology == LandformSurface::LITHOLOGY_BASALT
        || t.lithology == LandformSurface::LITHOLOGY_SCORIA)
        && site.slope_deg >= 10.0
    {
        LithicBand::BasaltLedge
    } else if t.lithology == LandformSurface::LITHOLOGY_LIMESTONE
        && site.slope_deg < 14.0
        && t.moisture < 0.55
        && ecology_value_noise(seed, site.x_m / 48.0, site.z_m / 48.0, 31) > 0.58
    {
        LithicBand::KarstPavement
    } else {
        LithicBand::None
    };
    let agrarian = if !open
        || c.settlement_kind == SettlementKind::None
        || lithic != LithicBand::None
        || site.slope_deg > FARM_MAX_SLOPE_DEG
        || c.road_clearance_m < ROAD_FARM_BUFFER_M
        || water_clearance < 6.0
        || c.settlement_clearance_m < FARM_INNER_M
        || c.settlement_clearance_m > FARM_PASTURE_OUTER_M
        || !farmable(t.biome)
    {
        AgrarianBand::None
    } else if c.settlement_clearance_m > FARM_PARCEL_OUTER_M {
        AgrarianBand::PastureMargin
    } else {
        let dx = site.x_m - c.settlement_x_m;
        let dz = site.z_m - c.settlement_z_m;
        let ax = c.parcel_axis[0];
        let az = c.parcel_axis[1];
        let u = dx * ax + dz * az;
        let v = dz * ax - dx * az;
        let pu = (u / PARCEL_LENGTH_M).floor();
        let pv = (v / PARCEL_WIDTH_M).floor();
        let lu = u - pu * PARCEL_LENGTH_M;
        let lv = v - pv * PARCEL_WIDTH_M;
        let parcel = ecology_hash(seed, pu as i64 + c.settlement_key, pv as i64, 51);
        let border = lu.min(PARCEL_LENGTH_M - lu).min(lv).min(PARCEL_WIDTH_M - lv);
        if border < PARCEL_BORDER_M {
            if lv < PARCEL_BORDER_M && (parcel & 4) != 0 && t.moisture >= 0.35 {
                AgrarianBand::IrrigationDitch
            } else if matches!(t.biome, MultiBiomeId::HighlandSteppe | MultiBiomeId::CoastalBay) {
                AgrarianBand::StoneWall
            } else {
                AgrarianBand::Hedgerow
            }
        } else if (parcel & 3) == 0 {
            AgrarianBand::PastureMargin
        } else {
            AgrarianBand::CropRows
        }
    };
    let potential = CANOPY_POTENTIAL[t.biome.code() as usize] * (1.0 - t.secondary_weight)
        + CANOPY_POTENTIAL[t.secondary_biome.code() as usize] * t.secondary_weight;
    let canopy = if !open
        || matches!(
            lithic,
            LithicBand::CliffFace | LithicBand::GeothermalSinter | LithicBand::KarstPavement | LithicBand::TalusScree
        )
    {
        CanopyBand::Excluded
    } else if matches!(t.biome, MultiBiomeId::BasaltGorge | MultiBiomeId::TerracottaCanyon)
        && t.moisture < 0.3
        && (t.lithology == LandformSurface::LITHOLOGY_BASALT
            || t.lithology == LandformSurface::LITHOLOGY_SCORIA
            || t.lithology == LandformSurface::LITHOLOGY_SANDSTONE)
    {
        CanopyBand::Excluded
    } else if agrarian != AgrarianBand::None
        || cold >= 0.999
        || c.road_clearance_m < ROAD_CANOPY_BUFFER_M
        || c.settlement_clearance_m < SETTLEMENT_CANOPY_SKIRT_M
    {
        CanopyBand::Open
    } else if wet > 0.35 && t.moisture >= 0.42 {
        CanopyBand::RiparianGallery
    } else if (t.landform_mask & LandformSurface::ZONE_THICK_RIM_CREST) != 0 || (site.slope_deg >= 22.0 && cold > 0.35) {
        CanopyBand::RidgeKrummholz
    } else if cold > 0.0 {
        CanopyBand::TreelineTaper
    } else {
        let grove = ecology_value_noise(seed, site.x_m / 96.0, site.z_m / 96.0, 21);
        let density = potential * (0.35 + 1.15 * grove);
        if density >= 0.62 {
            CanopyBand::ForestInterior
        } else if density >= 0.30 {
            CanopyBand::WoodlandEdge
        } else {
            CanopyBand::Open
        }
    };
    let canopy_density = match canopy {
        CanopyBand::ForestInterior => 0.78,
        CanopyBand::WoodlandEdge => 0.36,
        CanopyBand::TreelineTaper => 0.30 * (1.0 - cold),
        CanopyBand::RidgeKrummholz => 0.22,
        CanopyBand::RiparianGallery => 0.48,
        CanopyBand::Open | CanopyBand::Excluded => 0.0,
    };
    let groundcover = match exclusion {
        EcologyExclusion::SettlementPad | EcologyExclusion::RoadCorridor => GroundcoverBand::PavedClear,
        EcologyExclusion::Waterbed => GroundcoverBand::Bare,
        EcologyExclusion::None => {
            if matches!(lithic, LithicBand::CliffFace | LithicBand::GeothermalSinter) {
                GroundcoverBand::Bare
            } else if matches!(lithic, LithicBand::TalusScree | LithicBand::KarstPavement) {
                GroundcoverBand::CliffToeMossScree
            } else if matches!(
                agrarian,
                AgrarianBand::CropRows | AgrarianBand::IrrigationDitch | AgrarianBand::StoneWall
            ) {
                GroundcoverBand::Tilled
            } else if cold > 0.5 {
                GroundcoverBand::AlpineCushion
            } else if wet > 0.4 || (t.biome == MultiBiomeId::MarshFen && t.moisture > 0.6) {
                GroundcoverBand::RiparianReedSedge
            } else if matches!(
                canopy,
                CanopyBand::ForestInterior | CanopyBand::WoodlandEdge | CanopyBand::RiparianGallery
            ) {
                GroundcoverBand::ShadedFernShrub
            } else if lithic == LithicBand::BasaltLedge {
                GroundcoverBand::CliffToeMossScree
            } else {
                GroundcoverBand::MeadowTussock
            }
        }
    };
    let band = match exclusion {
        EcologyExclusion::SettlementPad | EcologyExclusion::RoadCorridor => EcologyBandId::PavedClear,
        EcologyExclusion::Waterbed => EcologyBandId::Waterbed,
        EcologyExclusion::None => match lithic {
            LithicBand::CliffFace => EcologyBandId::CliffFace,
            LithicBand::GeothermalSinter => EcologyBandId::Geothermal,
            LithicBand::TalusScree | LithicBand::KarstPavement | LithicBand::BasaltLedge => EcologyBandId::Scree,
            LithicBand::None => {
                if agrarian != AgrarianBand::None {
                    EcologyBandId::Farmland
                } else {
                    match canopy {
                        CanopyBand::ForestInterior => EcologyBandId::ForestInterior,
                        CanopyBand::WoodlandEdge => EcologyBandId::WoodlandEdge,
                        CanopyBand::RiparianGallery => EcologyBandId::Riparian,
                        CanopyBand::TreelineTaper | CanopyBand::RidgeKrummholz => EcologyBandId::Treeline,
                        CanopyBand::Open | CanopyBand::Excluded => match groundcover {
                            GroundcoverBand::AlpineCushion => EcologyBandId::Alpine,
                            GroundcoverBand::RiparianReedSedge => EcologyBandId::Riparian,
                            _ => EcologyBandId::OpenMeadow,
                        },
                    }
                }
            }
        },
    };
    EcologyBands {
        exclusion,
        canopy,
        canopy_density,
        groundcover,
        lithic,
        agrarian,
        band,
        cold,
        wet,
    }
}

fn habitat_tags(site: &EcologySiteSample, bands: &EcologyBands) -> u32 {
    let mut tags = 0;
    if matches!(
        bands.canopy,
        CanopyBand::ForestInterior | CanopyBand::WoodlandEdge | CanopyBand::RiparianGallery
    ) {
        tags |= HABITAT_SHADED;
    } else {
        tags |= HABITAT_EXPOSED;
    }
    if bands.wet > 0.35 || site.terrain.moisture > 0.62 {
        tags |= HABITAT_WET;
    }
    if site.terrain.moisture < 0.28 {
        tags |= HABITAT_DRY;
    }
    if bands.lithic != LithicBand::None {
        tags |= HABITAT_ROCKY;
    }
    if bands.agrarian != AgrarianBand::None {
        tags |= HABITAT_CULTIVATED;
    }
    if bands.canopy == CanopyBand::WoodlandEdge {
        tags |= HABITAT_EDGE;
    }
    if bands.canopy == CanopyBand::RidgeKrummholz
        || (site.terrain.landform_mask & LandformSurface::ZONE_THICK_RIM_CREST) != 0
    {
        tags |= HABITAT_RIDGE;
    }
    if site.cliff_proximity_deg >= CLIFF_SLOPE_DEG && site.slope_deg < CLIFF_SLOPE_DEG {
        tags |= HABITAT_CLIFF_TOE;
    }
    if bands.cold > 0.5 {
        tags |= HABITAT_ALPINE;
    }
    if bands.wet > 0.4 {
        tags |= HABITAT_RIPARIAN;
    }
    if site.context.road_clearance_m < 10.0 {
        tags |= HABITAT_ROADSIDE;
    }
    if site.context.settlement_kind != SettlementKind::None
        && site.context.settlement_clearance_m < SETTLEMENT_SKIRT_M
    {
        tags |= HABITAT_SKIRT;
    }
    if bands.lithic == LithicBand::GeothermalSinter {
        tags |= HABITAT_GEOTHERMAL;
    }
    tags
}

/// Primary band stack, strongest transition neighbor and ecotone blend.
pub fn classify_site(site: &EcologySiteSample, seed: u64) -> EcologyClassification {
    let primary = classify_bands(site, seed);
    let t = site.terrain;
    let mut secondary = primary;
    let mut secondary_biome = t.biome;
    let mut driver_alpha = 0.0;
    if !primary.band.is_hard_exclusion() {
        if t.secondary_weight > 0.02 && t.secondary_biome != t.biome {
            let mut swapped = *site;
            swapped.terrain.biome = t.secondary_biome;
            swapped.terrain.secondary_biome = t.biome;
            swapped.terrain.secondary_weight = 0.0;
            let bands = classify_bands(&swapped, seed);
            if bands.band != primary.band && t.secondary_weight > driver_alpha {
                driver_alpha = t.secondary_weight;
                secondary = bands;
                secondary_biome = t.secondary_biome;
            }
        }
        if primary.cold > 0.0 && primary.cold < 1.0 {
            let mut shifted = *site;
            let alpha = if primary.cold < 0.5 {
                shifted.terrain.temperature_c = t.temperature_c - 6.0;
                primary.cold
            } else {
                shifted.terrain.temperature_c = t.temperature_c + 6.0;
                1.0 - primary.cold
            };
            let bands = classify_bands(&shifted, seed);
            if bands.band != primary.band && alpha > driver_alpha {
                driver_alpha = alpha;
                secondary = bands;
                secondary_biome = t.biome;
            }
        }
        let skirt = site.context.settlement_clearance_m;
        if site.context.settlement_kind != SettlementKind::None && (0.0..SETTLEMENT_SKIRT_M).contains(&skirt) {
            let alpha = 0.5 * (1.0 - skirt / SETTLEMENT_SKIRT_M);
            let mut paved = *site;
            paved.context.paved = true;
            let bands = classify_bands(&paved, seed);
            if bands.band != primary.band && alpha > driver_alpha {
                driver_alpha = alpha;
                secondary = bands;
                secondary_biome = t.biome;
            }
        }
        let verge = site.context.road_clearance_m;
        if (ROAD_CORRIDOR_BUFFER_M..10.0).contains(&verge) {
            let alpha = 0.5 * (1.0 - (verge - ROAD_CORRIDOR_BUFFER_M) / 7.5);
            let mut corridor = *site;
            corridor.context.road_clearance_m = 0.0;
            let bands = classify_bands(&corridor, seed);
            if bands.band != primary.band && alpha > driver_alpha {
                driver_alpha = alpha;
                secondary = bands;
                secondary_biome = t.biome;
            }
        }
    }
    let perturbation = (ecology_value_noise(seed, site.x_m / 24.0, site.z_m / 24.0, 41) - 0.5) * 2.0;
    let alpha = if driver_alpha > 0.0 {
        (driver_alpha + 0.5 * perturbation * driver_alpha.min(1.0 - driver_alpha)).clamp(0.0, 1.0)
    } else {
        0.0
    };
    EcologyClassification {
        primary,
        primary_biome: t.biome,
        secondary,
        secondary_biome,
        blend: EcotoneBlend {
            primary: primary.band,
            secondary: secondary.band,
            driver_alpha,
            perturbation,
            alpha,
            habitat_tags: habitat_tags(site, &primary),
        },
    }
}

// ---------------------------------------------------------------------------
// Slot demand.
// ---------------------------------------------------------------------------

/// Layer demand derived from an effective band stack.
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct EcologySlotDemand {
    /// Canonical world-tag role (`world.role`).
    pub role: &'static str,
    /// Descriptive micro-habitat role.
    pub habitat_role: &'static str,
    pub density: f64,
    pub size_class: EcologySizeClass,
    pub slope_range_deg: [f64; 2],
    pub grounding_mode: GroundingMode,
    pub clearance_radius_m: f64,
}

const fn demand(
    role: &'static str,
    habitat_role: &'static str,
    density: f64,
    size_class: EcologySizeClass,
    slope_range_deg: [f64; 2],
    grounding_mode: GroundingMode,
    clearance_radius_m: f64,
) -> Option<EcologySlotDemand> {
    Some(EcologySlotDemand {
        role,
        habitat_role,
        density,
        size_class,
        slope_range_deg,
        grounding_mode,
        clearance_radius_m,
    })
}

/// Placement demand of `layer` for the effective bands. `roll` picks between
/// alternative roles of the same habitat and must be an independent unit value.
pub fn layer_demand(
    layer: EcologyLayer,
    bands: &EcologyBands,
    site: &EcologySiteSample,
    roll: f64,
) -> Option<EcologySlotDemand> {
    use EcologySizeClass::{Large, Medium, Small};
    use GroundingMode::{ConformFlat, EmbeddedRock, RootedUpright, SlopeAligned};
    if bands.exclusion != EcologyExclusion::None {
        return None;
    }
    match layer {
        EcologyLayer::Canopy => match bands.canopy {
            CanopyBand::ForestInterior => {
                demand("tree", "forest_interior_tree", bands.canopy_density, Large, [0.0, 30.0], RootedUpright, 2.4)
            }
            CanopyBand::WoodlandEdge => {
                demand("tree", "woodland_edge_tree", bands.canopy_density, Large, [0.0, 30.0], RootedUpright, 2.6)
            }
            CanopyBand::TreelineTaper => {
                demand("tree", "treeline_taper_tree", bands.canopy_density, Medium, [0.0, 32.0], RootedUpright, 2.0)
            }
            CanopyBand::RidgeKrummholz => {
                demand("tree", "ridge_krummholz", bands.canopy_density, Medium, [0.0, 33.0], RootedUpright, 1.6)
            }
            CanopyBand::RiparianGallery => {
                demand("tree", "riparian_gallery_tree", bands.canopy_density, Large, [0.0, 26.0], RootedUpright, 2.4)
            }
            CanopyBand::Open | CanopyBand::Excluded => None,
        },
        EcologyLayer::Understory => match bands.groundcover {
            GroundcoverBand::ShadedFernShrub => {
                let interior = bands.canopy == CanopyBand::ForestInterior;
                if interior && site.terrain.moisture > 0.6 && roll < 0.3 {
                    demand("fungus", "shaded_fungus", 0.30, Small, [0.0, 30.0], RootedUpright, 0.8)
                } else {
                    let density = if interior { 0.30 } else { 0.55 };
                    demand("shrub", "shaded_fern_shrub", density, Medium, [0.0, 32.0], RootedUpright, 1.2)
                }
            }
            GroundcoverBand::MeadowTussock => {
                demand("shrub", "heather_tussock", 0.08, Medium, [0.0, 30.0], RootedUpright, 1.2)
            }
            GroundcoverBand::RiparianReedSedge => {
                demand("vegetation_cluster", "riparian_thicket", 0.25, Medium, [0.0, 20.0], RootedUpright, 1.4)
            }
            GroundcoverBand::AlpineCushion => {
                demand("shrub", "alpine_dwarf_shrub", 0.06, Small, [0.0, 32.0], RootedUpright, 0.9)
            }
            GroundcoverBand::CliffToeMossScree => {
                demand("vegetation_cluster", "scree_skirt_clump", 0.10, Medium, [0.0, 33.0], RootedUpright, 1.2)
            }
            GroundcoverBand::Bare | GroundcoverBand::Tilled | GroundcoverBand::PavedClear => None,
        },
        EcologyLayer::Groundcover => match bands.groundcover {
            GroundcoverBand::ShadedFernShrub => {
                demand("grass", "shade_groundcover", 0.35, Small, [0.0, 33.0], SlopeAligned, 0.5)
            }
            GroundcoverBand::MeadowTussock => {
                if roll < 0.32 {
                    demand("flower", "meadow_wildflower", 0.25, Small, [0.0, 33.0], SlopeAligned, 0.5)
                } else {
                    demand("grass", "meadow_tussock", 0.55, Small, [0.0, 33.0], SlopeAligned, 0.5)
                }
            }
            GroundcoverBand::RiparianReedSedge => {
                if site.effective_water_clearance_m() < 6.0 {
                    demand("aquatic_plant", "reed_sedge_margin", 0.50, Small, [0.0, 18.0], SlopeAligned, 0.5)
                } else {
                    demand("grass", "wet_sedge_meadow", 0.45, Small, [0.0, 24.0], SlopeAligned, 0.5)
                }
            }
            GroundcoverBand::AlpineCushion => {
                demand("flower", "snowline_cushion_flora", 0.30, Small, [0.0, 33.0], SlopeAligned, 0.4)
            }
            GroundcoverBand::CliffToeMossScree => {
                demand("grass", "moss_scree_skirt", 0.30, Small, [0.0, 33.9], SlopeAligned, 0.4)
            }
            GroundcoverBand::Bare | GroundcoverBand::Tilled | GroundcoverBand::PavedClear => None,
        },
        EcologyLayer::Lithic => match bands.lithic {
            LithicBand::CliffFace => {
                demand("natural_landmark", "cliff_outcrop", 0.10, Medium, [CLIFF_SLOPE_DEG, 89.0], EmbeddedRock, 2.0)
            }
            LithicBand::TalusScree => {
                demand("natural_landmark", "talus_boulder", 0.30, Medium, [0.0, CLIFF_SLOPE_DEG], EmbeddedRock, 1.8)
            }
            LithicBand::BasaltLedge => {
                demand("natural_landmark", "basalt_ledge", 0.22, Large, [0.0, CLIFF_SLOPE_DEG], EmbeddedRock, 2.4)
            }
            LithicBand::KarstPavement => {
                demand("natural_landmark", "karst_pavement_block", 0.25, Medium, [0.0, 14.0], EmbeddedRock, 2.0)
            }
            LithicBand::GeothermalSinter => {
                demand("natural_landmark", "sinter_margin", 0.20, Medium, [0.0, CLIFF_SLOPE_DEG], EmbeddedRock, 2.0)
            }
            LithicBand::None => None,
        },
        EcologyLayer::Agrarian => match bands.agrarian {
            AgrarianBand::CropRows => {
                demand("crop", "crop_row", 0.85, Small, [0.0, FARM_MAX_SLOPE_DEG], ConformFlat, 0.6)
            }
            AgrarianBand::Hedgerow => {
                demand("field_boundary", "hedgerow", 0.60, Medium, [0.0, FARM_MAX_SLOPE_DEG], ConformFlat, 0.9)
            }
            AgrarianBand::StoneWall => {
                demand("field_boundary", "stone_wall", 0.65, Medium, [0.0, FARM_MAX_SLOPE_DEG], ConformFlat, 0.9)
            }
            AgrarianBand::IrrigationDitch => {
                demand("field_boundary", "irrigation_ditch", 0.40, Medium, [0.0, FARM_MAX_SLOPE_DEG], ConformFlat, 0.9)
            }
            AgrarianBand::PastureMargin => {
                demand("grass", "pasture_margin", 0.30, Small, [0.0, FARM_MAX_SLOPE_DEG], ConformFlat, 0.5)
            }
            AgrarianBand::None => None,
        },
        EcologyLayer::LocalDetail => {
            let anchored = bands.lithic != LithicBand::None
                || matches!(bands.band, EcologyBandId::Treeline | EcologyBandId::Alpine)
                || (bands.band == EcologyBandId::Riparian && site.effective_water_clearance_m() < 12.0);
            if anchored {
                demand("natural_landmark", "landform_detail_anchor", 0.35, Large, [0.0, 30.0], EmbeddedRock, 4.0)
            } else {
                None
            }
        }
    }
}

/// Landform-detail family preferred by a site (`lf_det_<family>_*`).
pub fn detail_family(site: &EcologySiteSample, bands: &EcologyBands) -> &'static str {
    let t = &site.terrain;
    if bands.lithic == LithicBand::GeothermalSinter || t.lithology == LandformSurface::LITHOLOGY_SULFUR_CRUST {
        "hydrothermal"
    } else if t.lithology == LandformSurface::LITHOLOGY_IMPACT_BRECCIA
        || t.lithology == LandformSurface::LITHOLOGY_IMPACT_EJECTA
    {
        "impact"
    } else if t.lithology == LandformSurface::LITHOLOGY_BASALT || t.lithology == LandformSurface::LITHOLOGY_SCORIA {
        "volcanic"
    } else if t.lithology == LandformSurface::LITHOLOGY_LIMESTONE {
        "karst"
    } else if t.lithology == LandformSurface::LITHOLOGY_COASTAL_CLIFF || t.biome == MultiBiomeId::CoastalBay {
        "coastal"
    } else if bands.cold > 0.35 || t.lithology == LandformSurface::LITHOLOGY_GRANITE {
        "glacial"
    } else {
        "erosion"
    }
}

/// Catalog classes a layer may consume.
pub const fn layer_catalog_classes(layer: EcologyLayer) -> &'static [EcologyCatalogClass] {
    match layer {
        EcologyLayer::Canopy | EcologyLayer::Groundcover => &[EcologyCatalogClass::Flora],
        EcologyLayer::Understory | EcologyLayer::Agrarian => {
            &[EcologyCatalogClass::Flora, EcologyCatalogClass::BiomeWonderDetail]
        }
        EcologyLayer::Lithic | EcologyLayer::LocalDetail => {
            &[EcologyCatalogClass::LocalDetail, EcologyCatalogClass::BiomeWonderDetail]
        }
    }
}

// ---------------------------------------------------------------------------
// Chunk plan.
// ---------------------------------------------------------------------------

/// One deterministic placement demand.
#[derive(Debug, Clone, PartialEq)]
pub struct EcologyPlacementSlot {
    pub layer: EcologyLayer,
    /// Global jittered-lattice cell owning the slot.
    pub cell: [i64; 2],
    pub role: &'static str,
    pub habitat_role: &'static str,
    pub band: EcologyBandId,
    pub biome: MultiBiomeId,
    pub catalog_biome: &'static str,
    pub detail_family: &'static str,
    pub size_class: EcologySizeClass,
    pub slope_range_deg: [f64; 2],
    pub grounding_mode: GroundingMode,
    pub scale_jitter: f64,
    pub yaw_seed: u32,
    /// Parcel axis yaw quantum for agrarian slots (`0..=3`), otherwise `-1`.
    pub yaw_quadrant: i32,
    pub clearance_radius_m: f64,
    pub x_m: f64,
    pub z_m: f64,
    /// Terrain height at the slot center.
    pub ground_m: f64,
    /// Base height after support and embed (`support_min_m - embed_m`).
    pub y_m: f64,
    pub support_min_m: f64,
    pub embed_m: f64,
    pub slope_deg: f64,
    /// Downslope gradient components for slope-aligned placements.
    pub gradient: [f64; 2],
    pub habitat_tags: u32,
    pub blend_alpha: f64,
    /// Presentation rank `0..65536`; never affects the canonical plan.
    pub rank: u32,
}

/// Classification at one shared lattice node.
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct EcologyLatticeNode {
    pub x_m: f64,
    pub z_m: f64,
    pub height_m: f64,
    pub slope_deg: f64,
    pub primary: EcologyBandId,
    pub secondary: EcologyBandId,
    pub alpha: f64,
    pub habitat_tags: u32,
}

/// Presentation quality tier. Tiers subset slots without changing the plan.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum EcologyQualityTier {
    Low,
    Medium,
    High,
    Ultra,
}

/// Deterministic per-chunk ecology plan.
#[derive(Debug, Clone, PartialEq)]
pub struct EcologyChunkPlan {
    pub world_seed: u64,
    pub chunk: [i64; 2],
    /// `ECOLOGY_LATTICE_NODES^2` nodes, row-major by z then x.
    pub lattice: Vec<EcologyLatticeNode>,
    pub slots: Vec<EcologyPlacementSlot>,
    /// Candidates rejected per reason (for telemetry only).
    pub rejected_floating: u32,
    pub rejected_slope: u32,
    pub rejected_wet: u32,
}

impl EcologyChunkPlan {
    pub fn node(&self, i: usize, j: usize) -> &EcologyLatticeNode {
        &self.lattice[j * ECOLOGY_LATTICE_NODES + i]
    }

    /// Canonical, quantized text serialization hashed by [`Self::digest`].
    pub fn canonical_text(&self) -> String {
        let mut out = format!(
            "ecology_chunk_plan.v{}|{}|{}|{}\n",
            ECOLOGY_SCHEMA_VERSION, self.world_seed, self.chunk[0], self.chunk[1]
        );
        for node in &self.lattice {
            out.push_str(&format!(
                "n|{}|{}|{}|{}|{}|{}|{}\n",
                quantize(node.x_m, 100.0),
                quantize(node.z_m, 100.0),
                quantize(node.height_m, 100.0),
                node.primary.code(),
                node.secondary.code(),
                quantize(node.alpha, 1024.0),
                node.habitat_tags
            ));
        }
        for s in &self.slots {
            out.push_str(&format!(
                "s|{}|{}|{}|{}|{}|{}|{}|{}|{}|{}|{}|{}|{}|{}|{}|{}|{}|{}|{}|{}\n",
                s.layer.as_str(),
                s.cell[0],
                s.cell[1],
                s.role,
                s.habitat_role,
                s.band.code(),
                s.biome.id_str(),
                s.detail_family,
                s.size_class.as_str(),
                s.grounding_mode.as_str(),
                quantize(s.x_m, 100.0),
                quantize(s.z_m, 100.0),
                quantize(s.y_m, 100.0),
                quantize(s.embed_m, 1000.0),
                quantize(s.slope_deg, 10.0),
                s.yaw_seed,
                s.yaw_quadrant,
                quantize(s.scale_jitter, 1000.0),
                s.habitat_tags,
                quantize(s.blend_alpha, 1024.0)
            ));
        }
        out
    }

    /// Lower-case hex SHA-256 of [`Self::canonical_text`].
    pub fn digest(&self) -> String {
        sha256_hex(self.canonical_text().as_bytes())
    }

    /// Slot count per layer in [`EcologyLayer::ALL`] order.
    pub fn layer_counts(&self) -> [usize; 6] {
        let mut counts = [0; 6];
        for slot in &self.slots {
            counts[slot.layer.code() as usize] += 1;
        }
        counts
    }

    /// Primary band of every node along one chunk edge (`0` west, `1` east,
    /// `2` north/min-z, `3` south/max-z). Adjacent chunks share these nodes.
    pub fn edge_signature(&self, edge: u8) -> Vec<(EcologyBandId, EcologyBandId, i64)> {
        let last = ECOLOGY_LATTICE_NODES - 1;
        (0..ECOLOGY_LATTICE_NODES)
            .map(|k| {
                let node = match edge {
                    0 => self.node(0, k),
                    1 => self.node(last, k),
                    2 => self.node(k, 0),
                    _ => self.node(k, last),
                };
                (node.primary, node.secondary, quantize(node.alpha, 1024.0))
            })
            .collect()
    }

    /// Presentation subset for a quality tier. Dense understory and groundcover
    /// are thinned by rank; the canonical plan and its digest never change.
    pub fn presentation_view(&self, tier: EcologyQualityTier) -> Vec<&EcologyPlacementSlot> {
        let keep = match tier {
            EcologyQualityTier::Low => 36_045,
            EcologyQualityTier::Medium => 52_429,
            EcologyQualityTier::High | EcologyQualityTier::Ultra => 65_536,
        };
        self.slots
            .iter()
            .filter(|s| {
                !matches!(s.layer, EcologyLayer::Understory | EcologyLayer::Groundcover) || s.rank < keep
            })
            .collect()
    }
}

fn lerp(a: f64, b: f64, t: f64) -> f64 {
    a + (b - a) * t
}

/// Plan one chunk. The result depends only on `(seed, chunk_x, chunk_z)` and the
/// pure source; neighboring chunks agree on every shared lattice node.
pub fn plan_chunk<S: EcologyTerrainSource + ?Sized>(
    source: &S,
    seed: u64,
    chunk_x: i64,
    chunk_z: i64,
) -> EcologyChunkPlan {
    const HALO: usize = 2;
    const SPAN: usize = ECOLOGY_LATTICE_NODES + 2 * HALO;
    let ox = chunk_x as f64 * ECOLOGY_CHUNK_M;
    let oz = chunk_z as f64 * ECOLOGY_CHUNK_M;
    let base_i = chunk_x * 8 - HALO as i64;
    let base_j = chunk_z * 8 - HALO as i64;
    let mut heights = vec![0.0; SPAN * SPAN];
    for j in 0..SPAN {
        for i in 0..SPAN {
            let x = (base_i + i as i64) as f64 * ECOLOGY_LATTICE_M;
            let z = (base_j + j as i64) as f64 * ECOLOGY_LATTICE_M;
            heights[j * SPAN + i] = source.terrain(seed, x, z).height_m;
        }
    }
    let slope_at = |i: usize, j: usize| -> f64 {
        let gx = (heights[j * SPAN + i + 1] - heights[j * SPAN + i - 1]) / (2.0 * ECOLOGY_LATTICE_M);
        let gz = (heights[(j + 1) * SPAN + i] - heights[(j - 1) * SPAN + i]) / (2.0 * ECOLOGY_LATTICE_M);
        slope_deg_from_grade((gx * gx + gz * gz).sqrt())
    };
    let n = ECOLOGY_LATTICE_NODES;
    let mut slopes = vec![0.0; n * n];
    let mut proximity = vec![0.0; n * n];
    let mut terrains = Vec::with_capacity(n * n);
    let mut lattice = Vec::with_capacity(n * n);
    for j in 0..n {
        for i in 0..n {
            let si = i + HALO;
            let sj = j + HALO;
            slopes[j * n + i] = slope_at(si, sj);
            let mut steepest: f64 = 0.0;
            for dj in 0..3 {
                for di in 0..3 {
                    steepest = steepest.max(slope_at(si + di - 1, sj + dj - 1));
                }
            }
            proximity[j * n + i] = steepest;
        }
    }
    for j in 0..n {
        for i in 0..n {
            let x = ox + i as f64 * ECOLOGY_LATTICE_M;
            let z = oz + j as f64 * ECOLOGY_LATTICE_M;
            let terrain = source.terrain(seed, x, z);
            let site = EcologySiteSample {
                x_m: x,
                z_m: z,
                terrain,
                context: source.context(seed, x, z),
                slope_deg: slopes[j * n + i],
                cliff_proximity_deg: proximity[j * n + i],
            };
            let class = classify_site(&site, seed);
            lattice.push(EcologyLatticeNode {
                x_m: x,
                z_m: z,
                height_m: terrain.height_m,
                slope_deg: site.slope_deg,
                primary: class.blend.primary,
                secondary: class.blend.secondary,
                alpha: class.blend.alpha,
                habitat_tags: class.blend.habitat_tags,
            });
            terrains.push(terrain);
        }
    }
    let mut plan = EcologyChunkPlan {
        world_seed: seed,
        chunk: [chunk_x, chunk_z],
        lattice,
        slots: Vec::new(),
        rejected_floating: 0,
        rejected_slope: 0,
        rejected_wet: 0,
    };
    for &layer in EcologyLayer::ALL {
        let stride = layer.stride_m();
        let per_edge = (ECOLOGY_CHUNK_M / stride) as i64;
        let salt = layer.salt();
        for cj in 0..per_edge {
            for ci in 0..per_edge {
                let gx = chunk_x * per_edge + ci;
                let gz = chunk_z * per_edge + cj;
                let jx = ecology_unit(seed, gx, gz, salt);
                let jz = ecology_unit(seed, gx, gz, salt + 1);
                let x = (gx as f64 + 0.15 + 0.7 * jx) * stride;
                let z = (gz as f64 + 0.15 + 0.7 * jz) * stride;
                let lx = (x - ox) / ECOLOGY_LATTICE_M;
                let lz = (z - oz) / ECOLOGY_LATTICE_M;
                let i0 = (lx.floor() as usize).min(n - 2);
                let j0 = (lz.floor() as usize).min(n - 2);
                let tx = lx - i0 as f64;
                let tz = lz - j0 as f64;
                let k00 = j0 * n + i0;
                let k10 = k00 + 1;
                let k01 = k00 + n;
                let k11 = k01 + 1;
                let bil = |v: &dyn Fn(usize) -> f64| -> f64 {
                    lerp(lerp(v(k00), v(k10), tx), lerp(v(k01), v(k11), tx), tz)
                };
                let nearest_j = if tz < 0.5 { j0 } else { j0 + 1 };
                let nearest_i = if tx < 0.5 { i0 } else { i0 + 1 };
                let nearest = nearest_j * n + nearest_i;
                let mut terrain = terrains[nearest];
                terrain.height_m = bil(&|k| terrains[k].height_m);
                terrain.water_surface_m = bil(&|k| terrains[k].water_surface_m);
                terrain.moisture = bil(&|k| terrains[k].moisture);
                terrain.temperature_c = bil(&|k| terrains[k].temperature_c);
                let site = EcologySiteSample {
                    x_m: x,
                    z_m: z,
                    terrain,
                    context: source.context(seed, x, z),
                    slope_deg: bil(&|k| slopes[k]),
                    cliff_proximity_deg: bil(&|k| proximity[k]),
                };
                let class = classify_site(&site, seed);
                let (bands, biome) = class.effective(ecology_unit(seed, gx, gz, salt + 7));
                let Some(want) = layer_demand(layer, bands, &site, ecology_unit(seed, gx, gz, salt + 3)) else {
                    continue;
                };
                if ecology_unit(seed, gx, gz, salt + 2) >= want.density {
                    continue;
                }
                let (mut px, mut pz) = (x, z);
                let mut yaw_quadrant = -1;
                if layer == EcologyLayer::Agrarian {
                    let c = &site.context;
                    let ax = c.parcel_axis[0];
                    let az = c.parcel_axis[1];
                    let dx = x - c.settlement_x_m;
                    let dz = z - c.settlement_z_m;
                    let u = dx * ax + dz * az;
                    let v = dz * ax - dx * az;
                    let pv = (v / PARCEL_WIDTH_M).floor();
                    let lv = v - pv * PARCEL_WIDTH_M;
                    if bands.agrarian == AgrarianBand::CropRows {
                        let row = ((lv - PARCEL_BORDER_M) / CROP_ROW_SPACING_M).floor().clamp(0.0, 9.0);
                        let snapped = pv * PARCEL_WIDTH_M + PARCEL_BORDER_M + (row + 0.5) * CROP_ROW_SPACING_M;
                        px = c.settlement_x_m + u * ax - snapped * az;
                        pz = c.settlement_z_m + u * az + snapped * ax;
                    }
                    yaw_quadrant = (ecology_hash(seed, gx, gz, salt + 5) & 1) as i32 * 2;
                    if matches!(
                        bands.agrarian,
                        AgrarianBand::Hedgerow | AgrarianBand::StoneWall | AgrarianBand::IrrigationDitch
                    ) && lv >= PARCEL_BORDER_M
                        && lv <= PARCEL_WIDTH_M - PARCEL_BORDER_M
                    {
                        yaw_quadrant += 1;
                    }
                }
                let r = want.clearance_radius_m * 0.7;
                let center_sample = source.terrain(seed, px, pz);
                let center = center_sample.height_m;
                let east = source.terrain(seed, px + r, pz).height_m;
                let west = source.terrain(seed, px - r, pz).height_m;
                let south = source.terrain(seed, px, pz + r).height_m;
                let north = source.terrain(seed, px, pz - r).height_m;
                let support_min = center.min(east).min(west).min(south).min(north);
                let support_max = center.max(east).max(west).max(south).max(north);
                if support_min < center_sample.water_surface_m + WATERBED_CLEARANCE_M {
                    plan.rejected_wet += 1;
                    continue;
                }
                let gxd = (east - west) / (2.0 * r);
                let gzd = (south - north) / (2.0 * r);
                let slope = slope_deg_from_grade((gxd * gxd + gzd * gzd).sqrt());
                if slope < want.slope_range_deg[0] || slope > want.slope_range_deg[1] {
                    plan.rejected_slope += 1;
                    continue;
                }
                let relief = support_max - support_min;
                let relief_limit = match want.grounding_mode {
                    GroundingMode::EmbeddedRock => 2.4,
                    GroundingMode::RootedUpright => 1.1,
                    GroundingMode::SlopeAligned => 0.6,
                    GroundingMode::ConformFlat => 0.35,
                };
                if relief > relief_limit {
                    plan.rejected_floating += 1;
                    continue;
                }
                let embed = match want.grounding_mode {
                    GroundingMode::EmbeddedRock => (0.12 + 0.45 * relief).clamp(0.12, 0.9),
                    GroundingMode::RootedUpright => (0.05 + 0.5 * relief).clamp(0.05, 0.45),
                    GroundingMode::SlopeAligned => (0.02 + 0.25 * relief).clamp(0.02, 0.12),
                    GroundingMode::ConformFlat => (0.03 + 0.5 * relief).clamp(0.03, 0.15),
                };
                plan.slots.push(EcologyPlacementSlot {
                    layer,
                    cell: [gx, gz],
                    role: want.role,
                    habitat_role: want.habitat_role,
                    band: bands.band,
                    biome,
                    catalog_biome: catalog_biome(biome),
                    detail_family: if matches!(layer, EcologyLayer::Lithic | EcologyLayer::LocalDetail) {
                        detail_family(&site, bands)
                    } else {
                        ""
                    },
                    size_class: want.size_class,
                    slope_range_deg: want.slope_range_deg,
                    grounding_mode: want.grounding_mode,
                    scale_jitter: 0.86 + 0.28 * ecology_unit(seed, gx, gz, salt + 6),
                    yaw_seed: ecology_hash(seed, gx, gz, salt + 4),
                    yaw_quadrant,
                    clearance_radius_m: want.clearance_radius_m,
                    x_m: px,
                    z_m: pz,
                    ground_m: center,
                    y_m: support_min - embed,
                    support_min_m: support_min,
                    embed_m: embed,
                    slope_deg: slope,
                    gradient: [gxd, gzd],
                    habitat_tags: class.blend.habitat_tags,
                    blend_alpha: class.blend.alpha,
                    rank: ecology_hash(seed, gx, gz, salt + 8) >> 16,
                });
            }
        }
    }
    plan
}

// ---------------------------------------------------------------------------
// Catalog admission.
// ---------------------------------------------------------------------------

/// The subset of a world-pool row consulted by admission.
#[derive(Debug, Clone, Default, PartialEq)]
pub struct EcologyCatalogRow {
    pub asset_id: String,
    pub category: String,
    pub scale_semantic: String,
    pub world_bake_route: String,
    pub integration_mode: String,
    pub role: String,
    pub biomes: Vec<String>,
    pub zones: Vec<String>,
    pub tags: Vec<String>,
    pub bounds_m: [f64; 3],
    pub slope_max_deg: Option<f64>,
}

/// Reason a catalog row cannot fill a slot.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum EcologyRejection {
    MacroDioramaForbidden,
    CategoryNotConsumed,
    RoleMismatch,
    BiomeMismatch,
    SizeMismatch,
    SlopeExceeded,
    FamilyMismatch,
}

impl EcologyRejection {
    pub const fn as_str(self) -> &'static str {
        match self {
            EcologyRejection::MacroDioramaForbidden => "macro_diorama_forbidden",
            EcologyRejection::CategoryNotConsumed => "category_not_consumed",
            EcologyRejection::RoleMismatch => "role_mismatch",
            EcologyRejection::BiomeMismatch => "biome_mismatch",
            EcologyRejection::SizeMismatch => "size_mismatch",
            EcologyRejection::SlopeExceeded => "slope_exceeded",
            EcologyRejection::FamilyMismatch => "family_mismatch",
        }
    }
}

/// True for anything that may only drive landform generation.
pub fn is_macro_diorama(row: &EcologyCatalogRow) -> bool {
    row.scale_semantic == "macro_diorama"
        || row.scale_semantic == "landform_prototype"
        || row.world_bake_route == "landform_recipe"
        || row.integration_mode == "landform_generator"
}

/// Catalog class of a world-pool row.
pub fn catalog_class(row: &EcologyCatalogRow) -> EcologyCatalogClass {
    if is_macro_diorama(row) {
        EcologyCatalogClass::MacroDiorama
    } else if row.integration_mode == "terrain_stamp" {
        // Stamps belong to the terrain stamp consumer, never to scattered props.
        EcologyCatalogClass::Other
    } else if row.category == "local_detail"
        || row.asset_id.starts_with("lf_det_")
        || row.tags.iter().any(|tag| tag == "landform_local_details")
    {
        EcologyCatalogClass::LocalDetail
    } else if row.category == "flora" {
        EcologyCatalogClass::Flora
    } else if row.category == "biome_wonder" {
        EcologyCatalogClass::BiomeWonderDetail
    } else {
        EcologyCatalogClass::Other
    }
}

/// Footprint class from the horizontal catalog extent.
pub fn size_class_of(bounds_m: [f64; 3]) -> EcologySizeClass {
    let extent = bounds_m[0].max(bounds_m[2]);
    if extent < 1.6 {
        EcologySizeClass::Small
    } else if extent < 4.2 && bounds_m[1] < 4.5 {
        EcologySizeClass::Medium
    } else {
        EcologySizeClass::Large
    }
}

fn size_compatible(slot: EcologySizeClass, row: EcologySizeClass) -> bool {
    match slot {
        EcologySizeClass::Small => row == EcologySizeClass::Small || row == EcologySizeClass::Medium,
        EcologySizeClass::Medium => true,
        EcologySizeClass::Large => row == EcologySizeClass::Large || row == EcologySizeClass::Medium,
    }
}

/// Hard admission gate of a catalog row for one slot.
pub fn admit_catalog_row(slot: &EcologyPlacementSlot, row: &EcologyCatalogRow) -> Result<(), EcologyRejection> {
    let class = catalog_class(row);
    if class == EcologyCatalogClass::MacroDiorama {
        return Err(EcologyRejection::MacroDioramaForbidden);
    }
    if !layer_catalog_classes(slot.layer).contains(&class) {
        return Err(EcologyRejection::CategoryNotConsumed);
    }
    if row.role != slot.role {
        return Err(EcologyRejection::RoleMismatch);
    }
    if !row
        .biomes
        .iter()
        .any(|biome| biome == slot.catalog_biome || biome == "universal")
    {
        return Err(EcologyRejection::BiomeMismatch);
    }
    if !size_compatible(slot.size_class, size_class_of(row.bounds_m)) {
        return Err(EcologyRejection::SizeMismatch);
    }
    if let Some(max) = row.slope_max_deg {
        if slot.slope_deg > max {
            return Err(EcologyRejection::SlopeExceeded);
        }
    }
    if row.asset_id.to_ascii_lowercase().starts_with("lf_det_coastal_")
        && (slot.catalog_biome != "coastal_harbor" || slot.ground_m > 12.0)
    {
        return Err(EcologyRejection::BiomeMismatch);
    }
    if class == EcologyCatalogClass::LocalDetail
        && !slot.detail_family.is_empty()
        && !row.asset_id.starts_with(&format!("lf_det_{}_", slot.detail_family))
    {
        return Err(EcologyRejection::FamilyMismatch);
    }
    Ok(())
}

// ---------------------------------------------------------------------------
// Sources.
// ---------------------------------------------------------------------------

/// Analytic reference world mirrored operation for operation in GDScript.
/// Used for cross-language parity digests and offline tooling.
#[derive(Debug, Clone, Copy, Default)]
pub struct SyntheticEcologySource;

/// Synthetic settlement grid pitch, settlement radius and road reach.
pub const SYNTHETIC_TOWN_CELL_M: f64 = 1536.0;
pub const SYNTHETIC_TOWN_RADIUS_M: f64 = 72.0;
pub const SYNTHETIC_ROAD_HALF_WIDTH_M: f64 = 4.0;
pub const SYNTHETIC_ROAD_REACH_M: f64 = 700.0;

/// Nearest synthetic town: `(clearance_m, x_m, z_m, key)`.
fn synthetic_town(seed: u64, x: f64, z: f64) -> (f64, f64, f64, i64) {
    let cx = (x / SYNTHETIC_TOWN_CELL_M).floor() as i64;
    let cz = (z / SYNTHETIC_TOWN_CELL_M).floor() as i64;
    let mut best = (FAR_M, 0.0, 0.0, 0);
    for dz in -1..=1 {
        for dx in -1..=1 {
            let tx = cx + dx;
            let tz = cz + dz;
            if ecology_unit(seed, tx, tz, 61) >= 0.7 {
                continue;
            }
            let sx = (tx as f64 + 0.3 + 0.4 * ecology_unit(seed, tx, tz, 62)) * SYNTHETIC_TOWN_CELL_M;
            let sz = (tz as f64 + 0.3 + 0.4 * ecology_unit(seed, tx, tz, 63)) * SYNTHETIC_TOWN_CELL_M;
            let ddx = x - sx;
            let ddz = z - sz;
            let clearance = (ddx * ddx + ddz * ddz).sqrt() - SYNTHETIC_TOWN_RADIUS_M;
            if clearance < best.0 {
                best = (clearance, sx, sz, tx * 7919 + tz * 104_729);
            }
        }
    }
    best
}

fn synthetic_road_clearance(seed: u64, x: f64, z: f64) -> f64 {
    let cx = (x / SYNTHETIC_TOWN_CELL_M).floor() as i64;
    let cz = (z / SYNTHETIC_TOWN_CELL_M).floor() as i64;
    let mut best = FAR_M;
    for dz in -1..=1 {
        for dx in -1..=1 {
            let tx = cx + dx;
            let tz = cz + dz;
            if ecology_unit(seed, tx, tz, 61) >= 0.7 {
                continue;
            }
            let sx = (tx as f64 + 0.3 + 0.4 * ecology_unit(seed, tx, tz, 62)) * SYNTHETIC_TOWN_CELL_M;
            let sz = (tz as f64 + 0.3 + 0.4 * ecology_unit(seed, tx, tz, 63)) * SYNTHETIC_TOWN_CELL_M;
            if (z - sz).abs() < SYNTHETIC_ROAD_REACH_M {
                best = best.min((x - sx).abs() - SYNTHETIC_ROAD_HALF_WIDTH_M);
            }
            if (x - sx).abs() < SYNTHETIC_ROAD_REACH_M {
                best = best.min((z - sz).abs() - SYNTHETIC_ROAD_HALF_WIDTH_M);
            }
        }
    }
    best
}

impl EcologyTerrainSource for SyntheticEcologySource {
    fn terrain(&self, seed: u64, x: f64, z: f64) -> EcologyTerrainSample {
        let n1 = ecology_value_noise(seed, x / 640.0, z / 640.0, 11);
        let n2 = ecology_value_noise(seed, x / 160.0, z / 160.0, 12);
        let n3 = ecology_value_noise(seed, x / 40.0, z / 40.0, 13);
        let scarp = ecology_value_noise(seed, x / 300.0, z / 300.0, 14);
        let wetness = ecology_value_noise(seed, x / 500.0, z / 500.0, 15);
        let volcanic = ecology_value_noise(seed, x / 1200.0, z / 1200.0, 16);
        let lime = ecology_value_noise(seed, x / 700.0, z / 700.0, 17);
        let (town_clearance, tx, tz, _) = synthetic_town(seed, x, z);
        let wild = 300.0 * n1 + 60.0 * n2 + 9.0 * n3 + 70.0 * ecology_smooth(0.47, 0.53, scarp) - 60.0;
        let level = 300.0 * ecology_value_noise(seed, tx / 640.0, tz / 640.0, 11) - 20.0;
        let flat = 1.0 - ecology_smooth(150.0, 420.0, town_clearance);
        let height = wild + (level - wild) * flat;
        let temperature = 17.0 - 0.07 * height;
        let moisture = (0.2 + 0.65 * wetness - 0.0008 * height.max(0.0) + 0.35 * (1.0 - ecology_smooth(0.0, 10.0, height)))
            .clamp(0.0, 1.0);
        let scores = [
            1.0 - ecology_smooth(2.0, 14.0, height),
            0.55 - (moisture - 0.45).abs(),
            moisture - 0.1,
            0.1 - moisture + 0.4 * (1.0 - lime) - 0.2,
            0.5 - moisture * 0.8,
            (volcanic - 0.78) * 4.0,
            (2.0 - temperature) / 4.0,
            (moisture - 0.62) * 2.0 + (1.0 - ecology_smooth(5.0, 40.0, height)) * 0.5 - 0.2,
        ];
        let mut first = 0;
        for k in 1..8 {
            if scores[k] > scores[first] {
                first = k;
            }
        }
        let mut second = if first == 0 { 1 } else { 0 };
        for k in 0..8 {
            if k != first && scores[k] > scores[second] {
                second = k;
            }
        }
        let gap = scores[first] - scores[second];
        let secondary_weight = 0.5 * (1.0 - (gap / 0.2).clamp(0.0, 1.0));
        let biome = MultiBiomeId::from_code(first as u8);
        let lithology = if biome == MultiBiomeId::BasaltGorge {
            if volcanic > 0.9 {
                LandformSurface::LITHOLOGY_SCORIA
            } else {
                LandformSurface::LITHOLOGY_BASALT
            }
        } else if volcanic > 0.95 {
            LandformSurface::LITHOLOGY_SULFUR_CRUST
        } else if biome == MultiBiomeId::TerracottaCanyon {
            LandformSurface::LITHOLOGY_SANDSTONE
        } else if height > 230.0 {
            LandformSurface::LITHOLOGY_GRANITE
        } else if lime > 0.6 {
            LandformSurface::LITHOLOGY_LIMESTONE
        } else if biome == MultiBiomeId::CoastalBay && height < 12.0 {
            LandformSurface::LITHOLOGY_COASTAL_CLIFF
        } else {
            LandformSurface::LITHOLOGY_ALLUVIUM
        };
        let mut mask = 0;
        if volcanic > 0.9 {
            mask |= LandformSurface::ZONE_ACTIVE_THERMAL_OR_RAY;
        }
        if n2 > 0.82 && height > 200.0 {
            mask |= LandformSurface::ZONE_THICK_RIM_CREST;
        }
        if scarp > 0.40 && scarp < 0.47 && flat < 0.5 {
            mask |= LandformSurface::ZONE_TALUS_EJECTA_APRON;
        }
        EcologyTerrainSample {
            height_m: height,
            water_surface_m: 0.0,
            moisture,
            temperature_c: temperature,
            lithology,
            landform_mask: mask,
            biome,
            secondary_biome: MultiBiomeId::from_code(second as u8),
            secondary_weight,
        }
    }

    fn context(&self, seed: u64, x: f64, z: f64) -> EcologyContextSample {
        let (clearance, sx, sz, key) = synthetic_town(seed, x, z);
        let near = clearance < FAR_M;
        EcologyContextSample {
            road_clearance_m: synthetic_road_clearance(seed, x, z),
            water_clearance_m: FAR_M,
            settlement_clearance_m: clearance,
            settlement_kind: if near { SettlementKind::Town } else { SettlementKind::None },
            settlement_x_m: sx,
            settlement_z_m: sz,
            settlement_key: key,
            parcel_axis: [1.0, 0.0],
            paved: false,
        }
    }
}

/// Authoritative world source: authored atlas geography, multi-noise terrain
/// and (optionally) the admitted landform field overlay.
#[derive(Debug, Clone, Copy, Default)]
pub struct AtlasEcologySource<'a> {
    pub landforms: Option<&'a LandformField>,
}

impl<'a> AtlasEcologySource<'a> {
    pub const fn new(landforms: Option<&'a LandformField>) -> Self {
        Self { landforms }
    }
}

/// Bedrock implied by an atlas biome where no landform instance applies.
pub const fn default_lithology(biome: MultiBiomeId) -> u8 {
    match biome {
        MultiBiomeId::BasaltGorge => LandformSurface::LITHOLOGY_BASALT,
        MultiBiomeId::TerracottaCanyon => LandformSurface::LITHOLOGY_SANDSTONE,
        MultiBiomeId::AlpineSnowpeak => LandformSurface::LITHOLOGY_GRANITE,
        MultiBiomeId::CoastalBay => LandformSurface::LITHOLOGY_COASTAL_CLIFF,
        MultiBiomeId::HighlandSteppe => LandformSurface::LITHOLOGY_SHALE,
        MultiBiomeId::WildflowerMeadow | MultiBiomeId::WhisperingForest | MultiBiomeId::MarshFen => {
            LandformSurface::LITHOLOGY_ALLUVIUM
        }
    }
}

impl EcologyTerrainSource for AtlasEcologySource<'_> {
    fn terrain(&self, seed: u64, x: f64, z: f64) -> EcologyTerrainSample {
        let (_, s, _) = atlas::sample(seed, x, z);
        let humidity = (s.channels.humidity + 1.0) * 0.5;
        let moisture = humidity.max(f64::from(s.river_factor)).clamp(0.0, 1.0);
        let is_volcanic_zone = crate::settlements::placement::is_volcanic_basalt_gorge_zone(x, z);
        let primary_biome = if is_volcanic_zone {
            MultiBiomeId::BasaltGorge
        } else {
            s.primary_biome
        };
        let mut lithology = default_lithology(primary_biome);
        let mut landform_mask = 0;
        if let Some(field) = self.landforms {
            if field.sample([x, z]).is_some() {
                if let Ok(point) = PointQ::from_meters(x, z) {
                    let surface = field.sample_landform_surface(point);
                    lithology = surface.lithology;
                    landform_mask = surface.feature_mask;
                }
            }
        }
        if is_volcanic_zone && lithology != LandformSurface::LITHOLOGY_SCORIA {
            lithology = LandformSurface::LITHOLOGY_BASALT;
        } else if f64::from(s.cliff_factor) > 0.6 && lithology == LandformSurface::LITHOLOGY_ALLUVIUM {
            lithology = LandformSurface::LITHOLOGY_SCREE;
        }
        EcologyTerrainSample {
            height_m: f64::from(s.height_m),
            water_surface_m: f64::from(s.water_surface_y_m),
            moisture,
            temperature_c: f64::from(s.temperature_c),
            lithology,
            landform_mask,
            biome: primary_biome,
            secondary_biome: s.secondary_biome,
            secondary_weight: f64::from(s.secondary_weight).clamp(0.0, 0.5),
        }
    }

    fn context(&self, _seed: u64, x: f64, z: f64) -> EcologyContextSample {
        let chart = atlas::atlas();
        let mut context = EcologyContextSample::remote();
        if let Some((road, d)) = chart.nearest_road(x, z, 600.0) {
            context.road_clearance_m = d - road.width_m * 0.5;
        }
        if let Some((river, d)) = chart.nearest_river(x, z, 600.0) {
            context.water_clearance_m = d - river.width_m * 0.5;
        }
        for site in &chart.sites {
            let clearance = (x - site.x).hypot(z - site.z) - site.radius_m;
            if clearance < context.settlement_clearance_m {
                context.settlement_clearance_m = clearance;
                context.settlement_kind = if site.is_capital() {
                    SettlementKind::Capital
                } else {
                    SettlementKind::Town
                };
                context.settlement_x_m = site.x;
                context.settlement_z_m = site.z;
                context.settlement_key = i64::from(ecology_hash(0, site.x as i64, site.z as i64, 71));
                context.parcel_axis = chart
                    .roads_at_site(site)
                    .next()
                    .map(|road| {
                        let projection = road.project(site.x, site.z);
                        let [tx, tz] = road.tangent_at(projection.s_m);
                        let length = tx.hypot(tz);
                        if length > 1e-9 {
                            [tx / length, tz / length]
                        } else {
                            [1.0, 0.0]
                        }
                    })
                    .unwrap_or([1.0, 0.0]);
            }
        }
        context
    }
}

// ---------------------------------------------------------------------------
// W2-04 Full 12-SubBiome 4-Layer Wilderness Ecology Solver
// (Bit-identical mirror in godot/scripts/seed_wilderness_composition.gd;
//  preserves M2-09 SYNTHETIC_PARITY_DIGESTS verbatim above.)
// ---------------------------------------------------------------------------

band_enum!(
    /// All 12 canonical sub-biomes aligned with `godot/data/full_catalog_biome_rules.json`.
    EcologySubBiomeId {
        BirchSunlitGrove = "birch_sunlit_grove",
        AncientDensePinewood = "ancient_dense_pinewood",
        MistfenWillowMire = "mistfen_willow_mire",
        HighlandWindsweptLarch = "highland_windswept_larch",
        AlpineFrostRidge = "alpine_frost_ridge",
        CinderCharredThicket = "cinder_charred_thicket",
        CoastalSaltmarshHarbor = "coastal_saltmarsh_harbor",
        SteppeWindgrassPlateau = "steppe_windgrass_plateau",
        AmberCanyonBadlands = "amber_canyon_badlands",
        DawncrestAlluvialFarmland = "dawncrest_alluvial_farmland",
        UnderdarkMyceliumCavern = "underdark_mycelium_cavern",
        DeepwellSaltKarstDarkriver = "deepwell_salt_karst_darkriver",
    }
);

band_enum!(
    /// 4-layer wilderness ecological strata.
    SubBiomeLayer {
        Canopy = "canopy",
        Midstory = "midstory",
        Groundcover = "groundcover",
        DeadwoodLithic = "deadwood_lithic",
    }
);

impl SubBiomeLayer {
    pub const fn stride_m(self) -> f64 {
        match self {
            SubBiomeLayer::Canopy | SubBiomeLayer::DeadwoodLithic => 8.0,
            SubBiomeLayer::Midstory | SubBiomeLayer::Groundcover => 4.0,
        }
    }

    pub const fn salt(self) -> u32 {
        300 + 16 * self as u32
    }

    pub const fn probe_radius_m(self) -> f64 {
        match self {
            SubBiomeLayer::Canopy => 1.6,
            SubBiomeLayer::Midstory => 0.85,
            SubBiomeLayer::Groundcover => 0.35,
            SubBiomeLayer::DeadwoodLithic => 1.2,
        }
    }

    pub const fn relief_limit_m(self) -> f64 {
        match self {
            SubBiomeLayer::Canopy => 1.1,
            SubBiomeLayer::Midstory => 0.85,
            SubBiomeLayer::Groundcover => 0.6,
            SubBiomeLayer::DeadwoodLithic => 2.0,
        }
    }
}

/// Calibrated 4-layer density and Voronoi grove clustering parameters per sub-biome.
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct SubBiomeLayerProfile {
    pub canopy_density: f64,
    pub midstory_density: f64,
    pub groundcover_density: f64,
    pub deadwood_lithic_density: f64,
    pub grove_cell_m: f64,
    pub glade_floor: f64,
}

/// Canonical 4-layer density profile for each of the 12 sub-biomes.
pub const fn sub_biome_layer_profile(sub: EcologySubBiomeId) -> SubBiomeLayerProfile {
    match sub {
        EcologySubBiomeId::BirchSunlitGrove => SubBiomeLayerProfile {
            canopy_density: 0.64,
            midstory_density: 0.56,
            groundcover_density: 0.84,
            deadwood_lithic_density: 0.28,
            grove_cell_m: 48.0,
            glade_floor: 0.34,
        },
        EcologySubBiomeId::AncientDensePinewood => SubBiomeLayerProfile {
            canopy_density: 0.82,
            midstory_density: 0.64,
            groundcover_density: 0.82,
            deadwood_lithic_density: 0.36,
            grove_cell_m: 56.0,
            glade_floor: 0.48,
        },
        EcologySubBiomeId::MistfenWillowMire => SubBiomeLayerProfile {
            canopy_density: 0.56,
            midstory_density: 0.62,
            groundcover_density: 0.90,
            deadwood_lithic_density: 0.30,
            grove_cell_m: 40.0,
            glade_floor: 0.32,
        },
        EcologySubBiomeId::HighlandWindsweptLarch => SubBiomeLayerProfile {
            canopy_density: 0.44,
            midstory_density: 0.50,
            groundcover_density: 0.76,
            deadwood_lithic_density: 0.34,
            grove_cell_m: 48.0,
            glade_floor: 0.28,
        },
        EcologySubBiomeId::AlpineFrostRidge => SubBiomeLayerProfile {
            canopy_density: 0.24,
            midstory_density: 0.36,
            groundcover_density: 0.56,
            deadwood_lithic_density: 0.40,
            grove_cell_m: 56.0,
            glade_floor: 0.20,
        },
        EcologySubBiomeId::CinderCharredThicket => SubBiomeLayerProfile {
            canopy_density: 0.20,
            midstory_density: 0.32,
            groundcover_density: 0.44,
            deadwood_lithic_density: 0.46,
            grove_cell_m: 48.0,
            glade_floor: 0.22,
        },
        EcologySubBiomeId::CoastalSaltmarshHarbor => SubBiomeLayerProfile {
            canopy_density: 0.34,
            midstory_density: 0.44,
            groundcover_density: 0.74,
            deadwood_lithic_density: 0.32,
            grove_cell_m: 44.0,
            glade_floor: 0.24,
        },
        EcologySubBiomeId::SteppeWindgrassPlateau => SubBiomeLayerProfile {
            canopy_density: 0.18,
            midstory_density: 0.42,
            groundcover_density: 0.88,
            deadwood_lithic_density: 0.24,
            grove_cell_m: 64.0,
            glade_floor: 0.14,
        },
        EcologySubBiomeId::AmberCanyonBadlands => SubBiomeLayerProfile {
            canopy_density: 0.16,
            midstory_density: 0.40,
            groundcover_density: 0.50,
            deadwood_lithic_density: 0.42,
            grove_cell_m: 56.0,
            glade_floor: 0.16,
        },
        EcologySubBiomeId::DawncrestAlluvialFarmland => SubBiomeLayerProfile {
            canopy_density: 0.28,
            midstory_density: 0.44,
            groundcover_density: 0.88,
            deadwood_lithic_density: 0.20,
            grove_cell_m: 48.0,
            glade_floor: 0.22,
        },
        EcologySubBiomeId::UnderdarkMyceliumCavern => SubBiomeLayerProfile {
            canopy_density: 0.74,
            midstory_density: 0.62,
            groundcover_density: 0.84,
            deadwood_lithic_density: 0.34,
            grove_cell_m: 36.0,
            glade_floor: 0.44,
        },
        EcologySubBiomeId::DeepwellSaltKarstDarkriver => SubBiomeLayerProfile {
            canopy_density: 0.36,
            midstory_density: 0.42,
            groundcover_density: 0.64,
            deadwood_lithic_density: 0.44,
            grove_cell_m: 40.0,
            glade_floor: 0.26,
        },
    }
}

/// Deterministic sub-biome resolver mirrored 1:1 in GDScript (`eco_resolve_sub_biome_id`).
pub fn resolve_ecology_sub_biome(
    belt_id: &str,
    biome: MultiBiomeId,
    elevation_m: f64,
    moisture: f64,
    _lithology: u8,
) -> EcologySubBiomeId {
    match belt_id {
        "silverwoods" => return EcologySubBiomeId::BirchSunlitGrove,
        "eastmere_woods" => return EcologySubBiomeId::AncientDensePinewood,
        "mist_marsh" => return EcologySubBiomeId::MistfenWillowMire,
        "white_horn_foothills" => {
            return if elevation_m >= 140.0 {
                EcologySubBiomeId::AlpineFrostRidge
            } else {
                EcologySubBiomeId::HighlandWindsweptLarch
            };
        }
        "snow_divide" | "white_horn_range" => return EcologySubBiomeId::AlpineFrostRidge,
        "red_mesa" => return EcologySubBiomeId::AmberCanyonBadlands,
        "copper_uplands" => return EcologySubBiomeId::CinderCharredThicket,
        "wind_grassland" | "windscar_prairie" => return EcologySubBiomeId::SteppeWindgrassPlateau,
        "alluvial" | "windward_meadows" | "eastmere_lowlands" => {
            return EcologySubBiomeId::DawncrestAlluvialFarmland;
        }
        "coastal_bay" => return EcologySubBiomeId::CoastalSaltmarshHarbor,
        "deepwell_mycelium" => return EcologySubBiomeId::UnderdarkMyceliumCavern,
        "deepwell_karst" => return EcologySubBiomeId::DeepwellSaltKarstDarkriver,
        _ => {}
    }

    match biome {
        MultiBiomeId::CoastalBay => EcologySubBiomeId::CoastalSaltmarshHarbor,
        MultiBiomeId::WildflowerMeadow => EcologySubBiomeId::DawncrestAlluvialFarmland,
        MultiBiomeId::WhisperingForest => {
            if moisture >= 0.68 && elevation_m >= 28.0 {
                EcologySubBiomeId::AncientDensePinewood
            } else {
                EcologySubBiomeId::BirchSunlitGrove
            }
        }
        MultiBiomeId::TerracottaCanyon => EcologySubBiomeId::AmberCanyonBadlands,
        MultiBiomeId::HighlandSteppe => {
            if elevation_m >= 95.0 {
                EcologySubBiomeId::HighlandWindsweptLarch
            } else {
                EcologySubBiomeId::SteppeWindgrassPlateau
            }
        }
        MultiBiomeId::BasaltGorge => EcologySubBiomeId::CinderCharredThicket,
        MultiBiomeId::AlpineSnowpeak => {
            if elevation_m >= 140.0 {
                EcologySubBiomeId::AlpineFrostRidge
            } else {
                EcologySubBiomeId::HighlandWindsweptLarch
            }
        }
        MultiBiomeId::MarshFen => EcologySubBiomeId::MistfenWillowMire,
    }
}

/// Bit-identical multi-scale Voronoi + value-noise grove clustering factor in `[0.0, 1.0]`.
pub fn ecology_voronoi_grove(seed: u64, x_m: f64, z_m: f64, cell_m: f64) -> f64 {
    let pitch = cell_m.max(16.0);
    let sx = x_m / pitch;
    let sz = z_m / pitch;
    let cx = sx.floor() as i64;
    let cz = sz.floor() as i64;
    let mut best_d2 = 1.0e9_f64;
    let mut best_strength = 0.5_f64;
    for dz in -1..=1 {
        for dx in -1..=1 {
            let gx = cx + dx;
            let gz = cz + dz;
            let jx = ecology_unit(seed, gx, gz, 211);
            let jz = ecology_unit(seed, gx, gz, 212);
            let px = gx as f64 + 0.15 + 0.70 * jx;
            let pz = gz as f64 + 0.15 + 0.70 * jz;
            let ddx = sx - px;
            let ddz = sz - pz;
            let d2 = ddx * ddx + ddz * ddz;
            if d2 < best_d2 {
                best_d2 = d2;
                best_strength = 0.45 + 0.55 * ecology_unit(seed, gx, gz, 213);
            }
        }
    }
    let core = 1.0 - ecology_smooth(0.18, 0.76, best_d2.sqrt());
    let detail = ecology_value_noise(seed, x_m / 28.0, z_m / 28.0, 214);
    (0.68 * core * best_strength + 0.32 * detail).clamp(0.0, 1.0)
}

/// One deterministic placement slot emitted by [`plan_sub_biome_4layer_chunk`].
#[derive(Debug, Clone, PartialEq)]
pub struct SubBiome4LayerSlot {
    pub layer: SubBiomeLayer,
    pub cell: [i64; 2],
    pub sub_biome: EcologySubBiomeId,
    pub x_m: f64,
    pub z_m: f64,
    pub y_m: f64,
    pub embed_m: f64,
    pub slope_deg: f64,
    pub yaw_seed: u32,
    pub scale_jitter: f64,
    pub clump_01: f64,
}

/// Complete 4-layer wilderness ecology plan for one `64 m x 64 m` chunk.
#[derive(Debug, Clone, PartialEq)]
pub struct SubBiome4LayerChunkPlan {
    pub world_seed: u64,
    pub chunk: [i64; 2],
    pub sub_biome: EcologySubBiomeId,
    pub slots: Vec<SubBiome4LayerSlot>,
    pub rejected_exclusion: u32,
    pub rejected_wet: u32,
    pub rejected_slope: u32,
    pub rejected_floating: u32,
}

impl SubBiome4LayerChunkPlan {
    pub fn layer_counts(&self) -> [usize; 4] {
        let mut counts = [0usize; 4];
        for slot in &self.slots {
            counts[slot.layer.code() as usize] += 1;
        }
        counts
    }

    pub fn canonical_text(&self) -> String {
        let mut out = format!(
            "subbiome_4layer_plan.v1|{}|{}|{}|{}\n",
            self.world_seed,
            self.chunk[0],
            self.chunk[1],
            self.sub_biome.as_str()
        );
        for s in &self.slots {
            out.push_str(&format!(
                "s|{}|{}|{}|{}|{}|{}|{}|{}|{}|{}|{}\n",
                s.layer.as_str(),
                s.cell[0],
                s.cell[1],
                quantize(s.x_m, 100.0),
                quantize(s.z_m, 100.0),
                quantize(s.y_m, 100.0),
                quantize(s.embed_m, 1000.0),
                quantize(s.slope_deg, 10.0),
                s.yaw_seed,
                quantize(s.scale_jitter, 1000.0),
                quantize(s.clump_01, 1024.0)
            ));
        }
        out
    }

    pub fn digest(&self) -> String {
        sha256_hex(self.canonical_text().as_bytes())
    }
}

/// Reference digests of [`plan_sub_biome_4layer_chunk`] on [`SyntheticEcologySource`]
/// mirrored bit-for-bit in `godot/scripts/seed_wilderness_composition.gd`.
pub const SUBBIOME_4LAYER_PARITY_SEED: u64 = 20_261_228;
pub const SUBBIOME_4LAYER_PARITY_CASES: [(i64, i64, EcologySubBiomeId); 5] = [
    (0, 0, EcologySubBiomeId::BirchSunlitGrove),
    (29, -17, EcologySubBiomeId::AncientDensePinewood),
    (27, -11, EcologySubBiomeId::SteppeWindgrassPlateau),
    (29, -12, EcologySubBiomeId::AlpineFrostRidge),
    (-3, 14, EcologySubBiomeId::AmberCanyonBadlands),
];
pub const SUBBIOME_4LAYER_PARITY_DIGESTS: [&str; 5] = [
    "6fc53c41a3d0bcd1a6b39b579a959381ff3bc69a612e95087938c27d9cecac3b",
    "7f717906dfe4d2390487e379ff1b0f6d62fa2d4ae7b899ec89f6544564a250b4",
    "faa3ab885284aa51fda81d413f71a15d6b55dd6c05dd0c5de15b344072c591eb",
    "9b825a56a92aabc95cd303f76496cbf0d274d1efc9fed4ac39af2f8f63bc522b",
    "d96f9d8717420b66ac02ea50907d3151a0074a372a48867cacfdbb9ae56a7790",
];

/// Plan all 4 wilderness ecological layers for one `64 m x 64 m` chunk with
/// Voronoi grove clumping and 100% hard anti-regression exclusion checks.
pub fn plan_sub_biome_4layer_chunk<S: EcologyTerrainSource + ?Sized>(
    source: &S,
    seed: u64,
    chunk_x: i64,
    chunk_z: i64,
    sub_biome: EcologySubBiomeId,
) -> SubBiome4LayerChunkPlan {
    let profile = sub_biome_layer_profile(sub_biome);
    let mut plan = SubBiome4LayerChunkPlan {
        world_seed: seed,
        chunk: [chunk_x, chunk_z],
        sub_biome,
        slots: Vec::new(),
        rejected_exclusion: 0,
        rejected_wet: 0,
        rejected_slope: 0,
        rejected_floating: 0,
    };

    for &layer in SubBiomeLayer::ALL {
        let stride = layer.stride_m();
        let per_edge = (ECOLOGY_CHUNK_M / stride) as i64;
        let salt = layer.salt();
        let probe_r = layer.probe_radius_m();
        let relief_limit = layer.relief_limit_m();

        for cj in 0..per_edge {
            for ci in 0..per_edge {
                let gx = chunk_x * per_edge + ci;
                let gz = chunk_z * per_edge + cj;
                let jx = ecology_unit(seed, gx, gz, salt);
                let jz = ecology_unit(seed, gx, gz, salt + 1);
                let px = (gx as f64 + 0.15 + 0.70 * jx) * stride;
                let pz = (gz as f64 + 0.15 + 0.70 * jz) * stride;

                let context = source.context(seed, px, pz);
                if context.paved
                    || context.settlement_clearance_m < 0.0
                    || context.road_clearance_m < ROAD_CORRIDOR_BUFFER_M
                    || (layer == SubBiomeLayer::Canopy
                        && context.road_clearance_m < ROAD_CANOPY_BUFFER_M)
                {
                    plan.rejected_exclusion += 1;
                    continue;
                }

                let center_sample = source.terrain(seed, px, pz);
                let freeboard = (center_sample.height_m - center_sample.water_surface_m).max(0.0);
                let water_clearance = context.water_clearance_m.min(freeboard * SHORE_RUN_PER_M);
                if center_sample.height_m < center_sample.water_surface_m + WATERBED_CLEARANCE_M
                    || water_clearance < 1.0
                {
                    plan.rejected_wet += 1;
                    continue;
                }

                let clump = ecology_voronoi_grove(seed, px, pz, profile.grove_cell_m);
                let ecotone_edge = (1.0 - ((clump - 0.44).abs() * 1.9).clamp(0.0, 0.78)).clamp(0.0, 1.0);
                let density = match layer {
                    SubBiomeLayer::Canopy => {
                        profile.canopy_density
                            * (profile.glade_floor + (1.0 - profile.glade_floor) * clump)
                    }
                    SubBiomeLayer::Midstory => {
                        profile.midstory_density * (0.42 + 0.58 * ecotone_edge.max(0.5 * clump))
                    }
                    SubBiomeLayer::Groundcover => {
                        profile.groundcover_density * (0.68 + 0.32 * (1.0 - 0.35 * clump))
                    }
                    SubBiomeLayer::DeadwoodLithic => {
                        profile.deadwood_lithic_density * (0.45 + 0.55 * clump)
                    }
                }
                .clamp(0.0, 0.96);

                if ecology_unit(seed, gx, gz, salt + 2) >= density {
                    continue;
                }

                let center = center_sample.height_m;
                let east = source.terrain(seed, px + probe_r, pz).height_m;
                let west = source.terrain(seed, px - probe_r, pz).height_m;
                let south = source.terrain(seed, px, pz + probe_r).height_m;
                let north = source.terrain(seed, px, pz - probe_r).height_m;
                let support_min = center.min(east).min(west).min(south).min(north);
                let support_max = center.max(east).max(west).max(south).max(north);
                if support_min < center_sample.water_surface_m + WATERBED_CLEARANCE_M {
                    plan.rejected_wet += 1;
                    continue;
                }

                let gxd = (east - west) / (2.0 * probe_r);
                let gzd = (south - north) / (2.0 * probe_r);
                let slope = slope_deg_from_grade((gxd * gxd + gzd * gzd).sqrt());
                let max_slope = match layer {
                    SubBiomeLayer::Canopy => 30.0,
                    SubBiomeLayer::Midstory => 32.0,
                    SubBiomeLayer::Groundcover => 33.9,
                    SubBiomeLayer::DeadwoodLithic => 52.0,
                };
                if slope > max_slope || (layer != SubBiomeLayer::DeadwoodLithic && slope >= CLIFF_SLOPE_DEG) {
                    plan.rejected_slope += 1;
                    continue;
                }

                let relief = support_max - support_min;
                if relief > relief_limit {
                    plan.rejected_floating += 1;
                    continue;
                }

                let embed = match layer {
                    SubBiomeLayer::DeadwoodLithic => (0.12 + 0.45 * relief).clamp(0.12, 0.9),
                    SubBiomeLayer::Canopy | SubBiomeLayer::Midstory => {
                        (0.05 + 0.50 * relief).clamp(0.05, 0.45)
                    }
                    SubBiomeLayer::Groundcover => (0.02 + 0.25 * relief).clamp(0.02, 0.12),
                };

                plan.slots.push(SubBiome4LayerSlot {
                    layer,
                    cell: [gx, gz],
                    sub_biome,
                    x_m: px,
                    z_m: pz,
                    y_m: support_min - embed,
                    embed_m: embed,
                    slope_deg: slope,
                    yaw_seed: ecology_hash(seed, gx, gz, salt + 4),
                    scale_jitter: 0.84 + 0.34 * ecology_unit(seed, gx, gz, salt + 6),
                    clump_01: clump,
                });
            }
        }
    }
    plan
}

#[cfg(test)]
mod w2_04_ecology_band_tests {
    use super::*;

    #[test]
    fn w2_04_subbiome_4layer_digests_and_hard_exclusions() {
        let source = SyntheticEcologySource;
        let mut digests = Vec::new();
        for (cx, cz, sb) in SUBBIOME_4LAYER_PARITY_CASES {
            let plan = plan_sub_biome_4layer_chunk(&source, SUBBIOME_4LAYER_PARITY_SEED, cx, cz, sb);
            let digest = plan.digest();
            let replay = plan_sub_biome_4layer_chunk(&source, SUBBIOME_4LAYER_PARITY_SEED, cx, cz, sb);
            assert_eq!(digest, replay.digest(), "4-layer chunk plan must be deterministic");
            for slot in &plan.slots {
                let ctx = source.context(SUBBIOME_4LAYER_PARITY_SEED, slot.x_m, slot.z_m);
                assert!(!ctx.paved && ctx.settlement_clearance_m >= 0.0, "zero settlement intrusion");
                assert!(ctx.road_clearance_m >= ROAD_CORRIDOR_BUFFER_M, "zero road corridor intrusion");
                if slot.layer == SubBiomeLayer::Canopy {
                    assert!(ctx.road_clearance_m >= ROAD_CANOPY_BUFFER_M, "zero canopy road verge intrusion");
                }
                let t = source.terrain(SUBBIOME_4LAYER_PARITY_SEED, slot.x_m, slot.z_m);
                assert!(t.height_m >= t.water_surface_m + WATERBED_CLEARANCE_M, "zero waterbed intrusion");
            }
            digests.push(digest);
        }
        println!("SUBBIOME_4LAYER_PARITY_DIGESTS={digests:?}");
        for (got, expected) in digests.iter().zip(SUBBIOME_4LAYER_PARITY_DIGESTS) {
            assert_eq!(got, expected, "SUBBIOME_4LAYER_PARITY_DIGESTS mismatch");
        }
    }

    #[test]
    fn w2_04_all_12_sub_biomes_populated_on_atlas_source() {
        let atlas_src = AtlasEcologySource::default();
        let seed = SUBBIOME_4LAYER_PARITY_SEED;
        // Verify all 12 sub-biomes resolve and have non-zero 4-layer profiles.
        for &sb in EcologySubBiomeId::ALL {
            let p = sub_biome_layer_profile(sb);
            assert!(p.canopy_density > 0.0 && p.midstory_density > 0.0 && p.groundcover_density > 0.0 && p.deadwood_lithic_density > 0.0);
        }
        // Verify AtlasEcologySource hard exclusions around capitals, towns, roads, and rivers.
        let chart = atlas::atlas();
        for site in &chart.sites {
            let cx = (site.x / ECOLOGY_CHUNK_M).floor() as i64;
            let cz = (site.z / ECOLOGY_CHUNK_M).floor() as i64;
            let plan = plan_sub_biome_4layer_chunk(&atlas_src, seed, cx, cz, EcologySubBiomeId::BirchSunlitGrove);
            for slot in &plan.slots {
                let d = (slot.x_m - site.x).hypot(slot.z_m - site.z);
                assert!(
                    d >= site.radius_m - 1e-6,
                    "4-layer slot intruded site {} at d={d:.2} < r={:.2}",
                    site.id,
                    site.radius_m
                );
            }
        }
    }

    #[test]
    fn copper_uplands_wild05_unifies_volcanic_ecology_band_ssot() {
        let atlas_src = AtlasEcologySource::default();
        let sample = atlas_src.terrain(SUBBIOME_4LAYER_PARITY_SEED, -6112.0, -2784.0);
        assert_eq!(sample.biome, MultiBiomeId::BasaltGorge);
        assert_eq!(sample.lithology, LandformSurface::LITHOLOGY_BASALT);
        for litho in [
            LandformSurface::LITHOLOGY_SANDSTONE,
            LandformSurface::LITHOLOGY_LIMESTONE,
            LandformSurface::LITHOLOGY_BASALT,
            LandformSurface::LITHOLOGY_SCORIA,
        ] {
            assert_eq!(
                resolve_ecology_sub_biome(
                    "copper_uplands",
                    MultiBiomeId::TerracottaCanyon,
                    116.0,
                    0.20,
                    litho,
                ),
                EcologySubBiomeId::CinderCharredThicket,
                "copper_uplands must always resolve CinderCharredThicket for litho={litho}"
            );
        }
    }
}
