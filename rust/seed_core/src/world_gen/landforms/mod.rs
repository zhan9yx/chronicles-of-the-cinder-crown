//! World-scale, seed-stable landforms evaluated in continuous world metres.
//! The preview asset ID is provenance. All geometry is generated here.

mod catalog;
mod coastal;
mod erosion;
mod field;
mod glacial;
mod hydrothermal;
mod impact;
mod karst;
mod siting;
mod volcanic;

use std::f64::consts::TAU;

use serde::{Deserialize, Serialize};
use thiserror::Error;

use super::{mix_region_seed, RegionCoord};
use crate::rng::SeedRng;
use crate::terrain_blend::{smootherstep, smoothstep};

pub use catalog::{
    LandformCatalog, LandformFeature, LandformGenerator, LandformRecipe, LANDFORM_CATALOG_VERSION,
};
pub use coastal::{CoastalHydrologyHint, CoastalZoneKind};
pub use field::{LandformField, LandformSurface, LandformTile};
pub use hydrothermal::{HydrothermalFluidPort, HydrothermalPortKind, MineralCrustKind};
pub use siting::{
    LandformHost, LandformPlanner, LandformProtection, LandformSite, WORLD_LANDFORM_VERSION,
    plan_world_landforms, plan_world_landforms_parallel,
};

pub const MIN_DIAMETER_M: f64 = 30.0;
pub const MAX_DIAMETER_M: f64 = 1500.0;
/// At most one region in each horizontal direction can contain a conflicting center.
pub const REGION_PITCH_M: f64 = 1536.0;
pub const MIN_SPACING_M: f64 = 24.0;
pub const LANDFORM_GENERATOR_VERSION: u32 = 1;
/// Primary macro landform slots per region (tier 0; preserves pinned macro landmarks).
pub(super) const PRIMARY_CANDIDATE_SLOTS: u8 = 2;
/// Total candidate slots per `1536 m x 1536 m` region (`2` macro + `4` mid-scale wilderness slots).
const CANDIDATE_SLOTS: u8 = 6;

#[derive(Debug, Error)]
pub enum LandformError {
    #[error("cannot read landform data: {0}")]
    Io(#[from] std::io::Error),
    #[error("invalid landform JSON: {0}")]
    Json(#[from] serde_json::Error),
    #[error("unsupported landform catalog schema version {0}")]
    CatalogVersion(u32),
    #[error("invalid recipe '{asset_id}': {reason}")]
    InvalidRecipe {
        asset_id: String,
        reason: &'static str,
    },
    #[error("duplicate landform catalog asset '{0}'")]
    DuplicateAsset(String),
    #[error("asset '{0}' is a local integration, not a macro landform")]
    NonMacro(String),
    #[error("unknown landform asset '{0}'")]
    UnknownAsset(String),
    #[error("unsupported saved landform schema version {0}")]
    SaveVersion(u32),
    #[error("unsupported landform generator version {0}")]
    GeneratorVersion(u32),
    #[error("saved landforms belong to a different world")]
    WrongWorld,
    #[error("invalid landform instance '{id}': {reason}")]
    InvalidInstance { id: String, reason: &'static str },
    #[error("duplicate landform instance '{0}'")]
    DuplicateInstance(String),
    #[error("landforms '{left}' and '{right}' conflict")]
    Overlap { left: String, right: String },
    #[error("landform '{id}' intersects protected area '{protected_id}'")]
    Protected { id: String, protected_id: String },
    #[error("invalid landform protection '{id}': {reason}")]
    InvalidProtection { id: String, reason: String },
    #[error("invalid landform tile grid")]
    InvalidTile,
}

fn valid_key(key: &str) -> bool {
    let mut bytes = key.bytes();
    bytes
        .next()
        .is_some_and(|c| c.is_ascii_lowercase() || c.is_ascii_digit())
        && bytes.all(|c| {
            c.is_ascii_lowercase() || c.is_ascii_digit() || matches!(c, b'_' | b'-' | b'.')
        })
}

/// Find the macro siting region containing a world-space point.
pub fn region_at([x, z]: [f64; 2]) -> Option<RegionCoord> {
    let rx = (x / REGION_PITCH_M).floor();
    let rz = (z / REGION_PITCH_M).floor();
    let range = f64::from(i32::MIN)..=f64::from(i32::MAX);
    if !range.contains(&rx) || !range.contains(&rz) {
        return None;
    }
    Some(RegionCoord::new(rx as i32, rz as i32))
}

fn neighbors(region: RegionCoord) -> impl Iterator<Item = RegionCoord> {
    [-1, 0, 1].into_iter().flat_map(move |dx| {
        [-1, 0, 1].into_iter().filter_map(move |dz| {
            Some(RegionCoord::new(
                region.rx.checked_add(dx)?,
                region.rz.checked_add(dz)?,
            ))
        })
    })
}

fn region_stream(world_seed: u64, region: RegionCoord) -> SeedRng {
    SeedRng::from_seed(mix_region_seed(world_seed, region.rx, region.rz))
        .fork("macro_landforms", u64::from(LANDFORM_GENERATOR_VERSION))
}

fn shape_stream(world_seed: u64, region: RegionCoord, asset_id: &str, slot: u8) -> SeedRng {
    region_stream(world_seed, region).fork(asset_id, u64::from(slot))
}

fn instance_id(region: RegionCoord, slot: u8, seed: u64) -> String {
    format!(
        "landform_v{LANDFORM_GENERATOR_VERSION}_{}_{}_{slot}_{seed:016x}",
        region.rx, region.rz
    )
}

/// Semantic geology produced by the contour, independent of the renderer's palette.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize)]
#[serde(rename_all = "snake_case")]
pub enum LandformMaterial {
    ImpactBreccia,
    LithicEjecta,
    Basalt,
    Scoria,
    Alluvium,
    Sandstone,
    Limestone,
    GlacialBedrock,
    GlacialTill,
    CoastalRock,
    MarineSediment,
    ReefCarbonate,
    Travertine,
    SulfurCrust,
}

impl LandformFeature {
    fn material(self) -> LandformMaterial {
        use LandformFeature::*;
        match self {
            CraterFloor | RaisedRim => LandformMaterial::ImpactBreccia,
            Ejecta => LandformMaterial::LithicEjecta,
            Cone => LandformMaterial::Scoria,
            Caldera | LavaFlow => LandformMaterial::Basalt,
            Canyon | Tributaries => LandformMaterial::Alluvium,
            Strata | Mesa => LandformMaterial::Sandstone,
            Sinkholes | Towers | Caves => LandformMaterial::Limestone,
            Trough | Cirque => LandformMaterial::GlacialBedrock,
            Moraines => LandformMaterial::GlacialTill,
            SeaCliffs | Headlands => LandformMaterial::CoastalRock,
            WaveCutPlatform => LandformMaterial::MarineSediment,
            Reef => LandformMaterial::ReefCarbonate,
            Terraces | Pools => LandformMaterial::Travertine,
            Vents => LandformMaterial::SulfurCrust,
        }
    }
}

/// A cut through a dry cave, expressed in metres below the finished column surface.
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct LandformCavity {
    pub ceiling_depth_m: f64,
    pub floor_depth_m: f64,
}

#[derive(Debug, Clone, Copy, PartialEq)]
pub struct LandformSample<'a> {
    pub instance_id: &'a str,
    pub height_delta_m: f64,
    pub feature: LandformFeature,
    pub material: LandformMaterial,
    pub material_profile: &'a str,
    pub ecology_profile: &'a str,
    /// Weight for blending the landform's material and ecology with the surrounding terrain.
    pub surface_weight: f64,
    pub cavity: Option<LandformCavity>,
}

impl LandformSample<'_> {
    pub fn surface_m(&self, base_surface_m: f64) -> f64 {
        base_surface_m + self.height_delta_m
    }

    /// Signed vertical density, positive in solid, negative in air.
    pub fn density_m(&self, base_surface_m: f64, y_m: f64) -> f64 {
        let depth = self.surface_m(base_surface_m) - y_m;
        if let Some(cavity) = self.cavity {
            let solid_from_cave =
                (cavity.ceiling_depth_m - depth).max(depth - cavity.floor_depth_m);
            depth.min(solid_from_cave)
        } else {
            depth
        }
    }
}

/// Immutable, validated payload. Geometry is regenerated from its pinned algorithm and recipe.
#[derive(Debug, Clone)]
pub struct LandformInstance {
    world_seed: u64,
    data: InstanceData,
    geometry: Geometry,
    sin_yaw: f64,
    cos_yaw: f64,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
struct InstanceData {
    id: String,
    asset_id: String,
    generator_version: u32,
    region: RegionCoord,
    slot: u8,
    center_xz_m: [f64; 2],
    diameter_m: f64,
    yaw_rad: f64,
    profile: catalog::RecipeProfile,
}

impl LandformRecipe {
    /// Generate a surveyed instance at an explicit site. To enforce clearances and resolve
    /// overlaps, place it through a planner or validate the resulting set in a field.
    pub fn instantiate(
        &self,
        world_seed: u64,
        center_xz_m: [f64; 2],
    ) -> Result<LandformInstance, LandformError> {
        let region = region_at(center_xz_m).ok_or_else(|| LandformError::InvalidInstance {
            id: self.asset_id.clone(),
            reason: "center must be within the supported world coordinates",
        })?;
        Ok(self.instantiate_at(world_seed, region, 0, center_xz_m, None))
    }

    fn instantiate_at(
        &self,
        world_seed: u64,
        region: RegionCoord,
        slot: u8,
        center_xz_m: [f64; 2],
        yaw_rad: Option<f64>,
    ) -> LandformInstance {
        self.instantiate_with_diameter_range(
            world_seed,
            region,
            slot,
            center_xz_m,
            yaw_rad,
            self.diameter_m,
        )
    }

    fn instantiate_with_diameter_range(
        &self,
        world_seed: u64,
        region: RegionCoord,
        slot: u8,
        center_xz_m: [f64; 2],
        yaw_rad: Option<f64>,
        diameter_range_m: [f64; 2],
    ) -> LandformInstance {
        let mut rng = shape_stream(world_seed, region, &self.asset_id, slot);
        let seed = rng.next_u64();
        let lo = diameter_range_m[0].clamp(MIN_DIAMETER_M, MAX_DIAMETER_M);
        let hi = diameter_range_m[1].clamp(lo, MAX_DIAMETER_M);
        let diameter_m = random_between(&mut rng, lo, hi);
        let random_yaw = TAU * rng.next_f64();
        LandformInstance::build(
            world_seed,
            InstanceData {
                id: instance_id(region, slot, seed),
                asset_id: self.asset_id.clone(),
                generator_version: LANDFORM_GENERATOR_VERSION,
                region,
                slot,
                center_xz_m,
                diameter_m,
                yaw_rad: yaw_rad.unwrap_or(random_yaw),
                profile: self.profile.clone(),
            },
        )
    }
}

impl LandformInstance {
    fn build(world_seed: u64, data: InstanceData) -> Self {
        let rng = shape_stream(world_seed, data.region, &data.asset_id, data.slot);
        let geometry = Geometry::new(data.profile.generator, rng.fork("profile", 0));
        let (sin_yaw, cos_yaw) = data.yaw_rad.sin_cos();
        Self {
            world_seed,
            data,
            geometry,
            sin_yaw,
            cos_yaw,
        }
    }

    fn restore(
        world_seed: u64,
        data: InstanceData,
        catalog: &LandformCatalog,
    ) -> Result<Self, LandformError> {
        if data.generator_version != LANDFORM_GENERATOR_VERSION {
            return Err(LandformError::GeneratorVersion(data.generator_version));
        }
        let invalid = |reason| LandformError::InvalidInstance {
            id: data.id.clone(),
            reason,
        };
        if region_at(data.center_xz_m) != Some(data.region)
            || data.slot >= CANDIDATE_SLOTS
            || !(MIN_DIAMETER_M..=MAX_DIAMETER_M).contains(&data.diameter_m)
            || !(0.0..TAU).contains(&data.yaw_rad)
        {
            return Err(invalid("invalid region, slot, footprint, or orientation"));
        }
        let recipe = catalog.recipe(&data.asset_id)?;
        data.profile.validate().map_err(invalid)?;
        if recipe.generator() != data.profile.generator {
            return Err(invalid("saved generator disagrees with macro asset"));
        }
        let mut rng = shape_stream(world_seed, data.region, &data.asset_id, data.slot);
        if data.id != instance_id(data.region, data.slot, rng.next_u64()) {
            return Err(invalid("identity disagrees with world, region, or recipe"));
        }
        Ok(Self::build(world_seed, data))
    }

    pub fn id(&self) -> &str {
        &self.data.id
    }

    pub fn asset_id(&self) -> &str {
        &self.data.asset_id
    }

    pub fn region(&self) -> RegionCoord {
        self.data.region
    }

    pub fn center_xz_m(&self) -> [f64; 2] {
        self.data.center_xz_m
    }

    pub fn diameter_m(&self) -> f64 {
        self.data.diameter_m
    }

    pub fn yaw_rad(&self) -> f64 {
        self.data.yaw_rad
    }

    pub fn intersects_xz(&self, [min_x, min_z, max_x, max_z]: [f64; 4]) -> bool {
        let [x, z] = self.center_xz_m();
        let dx = (min_x - x).max(x - max_x).max(0.0);
        let dz = (min_z - z).max(z - max_z).max(0.0);
        dx * dx + dz * dz < self.radius_m().powi(2)
    }

    pub fn generator(&self) -> LandformGenerator {
        self.data.profile.generator
    }

    fn radius_m(&self) -> f64 {
        self.diameter_m() * 0.5
    }

    fn overlaps(&self, other: &Self) -> bool {
        let [x, z] = self.center_xz_m();
        let [other_x, other_z] = other.center_xz_m();
        let gap_m = self.radius_m() + other.radius_m() + MIN_SPACING_M;
        (x - other_x).powi(2) + (z - other_z).powi(2) < gap_m * gap_m
    }

    pub fn sample(&self, [x, z]: [f64; 2]) -> Option<LandformSample<'_>> {
        let radius_m = self.radius_m();
        let [center_x, center_z] = self.center_xz_m();
        let dx = (x - center_x) / radius_m;
        let dz = (z - center_z) / radius_m;
        let distance_sq = dx * dx + dz * dz;
        if !(0.0..1.0).contains(&distance_sq) {
            return None;
        }
        let fade = 1.0 - smootherstep(0.78, 1.0, distance_sq.sqrt());
        let local = Point {
            x: dx * self.cos_yaw + dz * self.sin_yaw,
            z: -dx * self.sin_yaw + dz * self.cos_yaw,
        };
        let profile = &self.data.profile;
        let column = self.geometry.sample(local, &profile.features);
        let (feature, strength) = column.dominant?;
        let cavity = column.cavity.map(|[center_depth, half_height]| {
            let half_height = half_height * fade;
            LandformCavity {
                ceiling_depth_m: (center_depth - half_height) * radius_m,
                floor_depth_m: (center_depth + half_height) * radius_m,
            }
        });
        Some(LandformSample {
            instance_id: self.id(),
            height_delta_m: column.height_radii * radius_m * fade,
            feature,
            material: feature.material(),
            material_profile: &profile.material_profile,
            ecology_profile: &profile.ecology_profile,
            surface_weight: fade * (strength * 10.0).min(1.0),
            cavity,
        })
    }
}

#[derive(Debug, Clone)]
enum Geometry {
    Impact(impact::Impact),
    Volcanic(volcanic::Volcanic),
    Erosion(erosion::Erosion),
    Karst(karst::Karst),
    Glacial(glacial::Glacial),
    Coastal(coastal::Coastal),
    Hydrothermal(hydrothermal::Hydrothermal),
}

impl Geometry {
    fn new(generator: LandformGenerator, mut rng: SeedRng) -> Self {
        match generator {
            LandformGenerator::Impact => Self::Impact(impact::Impact::new(&mut rng)),
            LandformGenerator::Volcanic => Self::Volcanic(volcanic::Volcanic::new(&mut rng)),
            LandformGenerator::Erosion => Self::Erosion(erosion::Erosion::new(&mut rng)),
            LandformGenerator::Karst => Self::Karst(karst::Karst::new(&mut rng)),
            LandformGenerator::Glacial => Self::Glacial(glacial::Glacial::new(&mut rng)),
            LandformGenerator::Coastal => Self::Coastal(coastal::Coastal::new(&mut rng)),
            LandformGenerator::Hydrothermal => {
                Self::Hydrothermal(hydrothermal::Hydrothermal::new(&mut rng))
            }
        }
    }

    fn sample(&self, p: Point, features: &[LandformFeature]) -> FormColumn {
        match self {
            Self::Impact(g) => g.sample(p, features),
            Self::Volcanic(g) => g.sample(p, features),
            Self::Erosion(g) => g.sample(p, features),
            Self::Karst(g) => g.sample(p, features),
            Self::Glacial(g) => g.sample(p, features),
            Self::Coastal(g) => g.sample(p, features),
            Self::Hydrothermal(g) => g.sample(p, features),
        }
    }
}

/// Planar local coordinates in units of the landform radius.
#[derive(Debug, Clone, Copy)]
struct Point {
    x: f64,
    z: f64,
}

#[derive(Default)]
struct FormColumn {
    height_radii: f64,
    dominant: Option<(LandformFeature, f64)>,
    /// Center depth and half height, in units of the landform radius.
    cavity: Option<[f64; 2]>,
}

impl FormColumn {
    fn add(&mut self, feature: LandformFeature, height_radii: f64) {
        self.height_radii += height_radii;
        self.mark(feature, height_radii.abs());
    }

    fn mark(&mut self, feature: LandformFeature, strength: f64) {
        if strength > 0.0
            && self
                .dominant
                .is_none_or(|(_, strongest)| strength > strongest)
        {
            self.dominant = Some((feature, strength));
        }
    }

    fn carve(&mut self, feature: LandformFeature, center_depth: f64, half_height: f64) {
        if half_height > 0.0 {
            self.cavity = Some([center_depth, half_height]);
            self.mark(feature, half_height);
        }
    }
}

fn random_between(rng: &mut SeedRng, low: f64, high: f64) -> f64 {
    low + rng.next_f64() * (high - low)
}

/// Smooth compact band with its crest at center and zero outside the given half width.
fn band(distance: f64, half_width: f64) -> f64 {
    1.0 - smoothstep(0.0, half_width, distance.abs())
}

/// Smoothed flat treads separated by narrow, continuous risers.
fn stepped(progress: f64, levels: u32) -> f64 {
    let levels = f64::from(levels);
    let place = levels * progress.clamp(0.0, 1.0);
    (place.floor() + smoothstep(0.25, 0.72, place.fract())) / levels
}
