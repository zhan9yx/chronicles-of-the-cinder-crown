use std::collections::{BTreeMap, BTreeSet};

use serde::{Deserialize, Serialize};

use super::{
    neighbors, region_at, Geometry, InstanceData, LandformCatalog, LandformError, LandformFeature,
    LandformInstance, LandformMaterial, LandformProtection, LandformSample, Point,
};
use crate::relief::{LithologyId, PointQ, Q};
use crate::terrain_blend::smootherstep;
use crate::world_gen::RegionCoord;

const SAVE_VERSION: u32 = 1;

/// Shared geological lithology codes carried by [`LandformSurface::lithology`].
/// Values `0..=7` align 1:1 with [`LithologyId::as_u8`]; values `8..=11` refine
/// volcanic and impact bedrock/ejecta facies without colliding with base lithologies.
pub const LITHOLOGY_LIMESTONE: u8 = LithologyId::Limestone.as_u8();
pub const LITHOLOGY_BASALT: u8 = LithologyId::Basalt.as_u8();
pub const LITHOLOGY_GRANITE: u8 = LithologyId::Granite.as_u8();
pub const LITHOLOGY_SHALE: u8 = LithologyId::Shale.as_u8();
pub const LITHOLOGY_SANDSTONE: u8 = LithologyId::Sandstone.as_u8();
pub const LITHOLOGY_ALLUVIUM: u8 = LithologyId::Alluvium.as_u8();
pub const LITHOLOGY_SCREE: u8 = LithologyId::Scree.as_u8();
pub const LITHOLOGY_COASTAL_CLIFF: u8 = LithologyId::CoastalCliff.as_u8();
pub const LITHOLOGY_SCORIA: u8 = 8;
pub const LITHOLOGY_SULFUR_CRUST: u8 = 9;
pub const LITHOLOGY_IMPACT_BRECCIA: u8 = 10;
pub const LITHOLOGY_IMPACT_EJECTA: u8 = 11;

/// Upper bits (`23..=31`) of [`LandformSurface::feature_mask`] identifying macro
/// geological zones independent of recipe feature bits (`0..=22`).
pub const ZONE_INNER_BASIN: u32 = 1 << 23;
pub const ZONE_INNER_WALL: u32 = 1 << 24;
pub const ZONE_THICK_RIM_CREST: u32 = 1 << 25;
pub const ZONE_STRATIFIED_FLANK: u32 = 1 << 26;
pub const ZONE_EROSION_GULLY: u32 = 1 << 27;
pub const ZONE_TALUS_EJECTA_APRON: u32 = 1 << 28;
pub const ZONE_PIEDMONT_TRANSITION: u32 = 1 << 29;
pub const ZONE_CENTRAL_REBOUND_OR_DOME: u32 = 1 << 30;
pub const ZONE_ACTIVE_THERMAL_OR_RAY: u32 = 1 << 31;

/// Shared geological surface contract sampled across all 7 macro landform families.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Default, Serialize, Deserialize)]
pub struct LandformSurface {
    pub height_q: Q,
    pub lithology: u8,
    pub strata: u16,
    pub erosion: u8,
    pub deposition: u8,
    pub moisture: u8,
    pub vegetation: u8,
    pub feature_mask: u32,
}

impl LandformSurface {
    pub const LITHOLOGY_LIMESTONE: u8 = LITHOLOGY_LIMESTONE;
    pub const LITHOLOGY_BASALT: u8 = LITHOLOGY_BASALT;
    pub const LITHOLOGY_GRANITE: u8 = LITHOLOGY_GRANITE;
    pub const LITHOLOGY_SHALE: u8 = LITHOLOGY_SHALE;
    pub const LITHOLOGY_SANDSTONE: u8 = LITHOLOGY_SANDSTONE;
    pub const LITHOLOGY_ALLUVIUM: u8 = LITHOLOGY_ALLUVIUM;
    pub const LITHOLOGY_SCREE: u8 = LITHOLOGY_SCREE;
    pub const LITHOLOGY_COASTAL_CLIFF: u8 = LITHOLOGY_COASTAL_CLIFF;
    pub const LITHOLOGY_SCORIA: u8 = LITHOLOGY_SCORIA;
    pub const LITHOLOGY_SULFUR_CRUST: u8 = LITHOLOGY_SULFUR_CRUST;
    pub const LITHOLOGY_IMPACT_BRECCIA: u8 = LITHOLOGY_IMPACT_BRECCIA;
    pub const LITHOLOGY_IMPACT_EJECTA: u8 = LITHOLOGY_IMPACT_EJECTA;

    pub const ZONE_INNER_BASIN: u32 = ZONE_INNER_BASIN;
    pub const ZONE_INNER_WALL: u32 = ZONE_INNER_WALL;
    pub const ZONE_THICK_RIM_CREST: u32 = ZONE_THICK_RIM_CREST;
    pub const ZONE_STRATIFIED_FLANK: u32 = ZONE_STRATIFIED_FLANK;
    pub const ZONE_EROSION_GULLY: u32 = ZONE_EROSION_GULLY;
    pub const ZONE_TALUS_EJECTA_APRON: u32 = ZONE_TALUS_EJECTA_APRON;
    pub const ZONE_PIEDMONT_TRANSITION: u32 = ZONE_PIEDMONT_TRANSITION;
    pub const ZONE_CENTRAL_REBOUND_OR_DOME: u32 = ZONE_CENTRAL_REBOUND_OR_DOME;
    pub const ZONE_ACTIVE_THERMAL_OR_RAY: u32 = ZONE_ACTIVE_THERMAL_OR_RAY;
}

/// Convert a [`LandformFeature`] into its canonical bit within [`LandformSurface::feature_mask`].
#[inline]
pub(super) const fn feature_bit(feature: LandformFeature) -> u32 {
    1u32 << (feature as u32)
}

/// Encode vertical stratum layer index (`0..=1023`) and intra-bed phase (`0..=63`) into `u16`.
#[inline]
pub(super) fn encode_strata(elevation_m: f64, step_m: f64, bed_offset: f64) -> u16 {
    let safe_step = step_m.max(0.5);
    let pos = ((elevation_m + 512.0).max(0.0) / safe_step + bed_offset).max(0.0);
    let band = (pos.floor() as u32).min(1023);
    let phase = (pos.fract().clamp(0.0, 0.999_9) * 63.0).round() as u32;
    ((band << 6) | (phase & 0x3F)) as u16
}

#[inline]
pub(super) fn quantize_u8(value: f64) -> u8 {
    (value.clamp(0.0, 1.0) * 255.0).round() as u8
}

/// A validated, world-space index. It is built before terrain tiles are sampled.
#[derive(Debug, Clone)]
pub struct LandformField {
    world_seed: u64,
    instances: Vec<LandformInstance>,
    by_region: BTreeMap<RegionCoord, Vec<usize>>,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct Save<'a> {
    schema_version: u32,
    world_seed: u64,
    instances: Vec<&'a InstanceData>,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
struct SavedField {
    schema_version: u32,
    world_seed: u64,
    instances: Vec<InstanceData>,
}

impl LandformField {
    pub const LITHOLOGY_LIMESTONE: u8 = LITHOLOGY_LIMESTONE;
    pub const LITHOLOGY_BASALT: u8 = LITHOLOGY_BASALT;
    pub const LITHOLOGY_GRANITE: u8 = LITHOLOGY_GRANITE;
    pub const LITHOLOGY_SHALE: u8 = LITHOLOGY_SHALE;
    pub const LITHOLOGY_SANDSTONE: u8 = LITHOLOGY_SANDSTONE;
    pub const LITHOLOGY_ALLUVIUM: u8 = LITHOLOGY_ALLUVIUM;
    pub const LITHOLOGY_SCREE: u8 = LITHOLOGY_SCREE;
    pub const LITHOLOGY_COASTAL_CLIFF: u8 = LITHOLOGY_COASTAL_CLIFF;
    pub const LITHOLOGY_SCORIA: u8 = LITHOLOGY_SCORIA;
    pub const LITHOLOGY_SULFUR_CRUST: u8 = LITHOLOGY_SULFUR_CRUST;
    pub const LITHOLOGY_IMPACT_BRECCIA: u8 = LITHOLOGY_IMPACT_BRECCIA;
    pub const LITHOLOGY_IMPACT_EJECTA: u8 = LITHOLOGY_IMPACT_EJECTA;

    pub const ZONE_INNER_BASIN: u32 = ZONE_INNER_BASIN;
    pub const ZONE_INNER_WALL: u32 = ZONE_INNER_WALL;
    pub const ZONE_THICK_RIM_CREST: u32 = ZONE_THICK_RIM_CREST;
    pub const ZONE_STRATIFIED_FLANK: u32 = ZONE_STRATIFIED_FLANK;
    pub const ZONE_EROSION_GULLY: u32 = ZONE_EROSION_GULLY;
    pub const ZONE_TALUS_EJECTA_APRON: u32 = ZONE_TALUS_EJECTA_APRON;
    pub const ZONE_PIEDMONT_TRANSITION: u32 = ZONE_PIEDMONT_TRANSITION;
    pub const ZONE_CENTRAL_REBOUND_OR_DOME: u32 = ZONE_CENTRAL_REBOUND_OR_DOME;
    pub const ZONE_ACTIVE_THERMAL_OR_RAY: u32 = ZONE_ACTIVE_THERMAL_OR_RAY;

    /// Admit the complete set atomically. Manual and restored sites use the same guards.
    pub fn from_instances(
        world_seed: u64,
        mut instances: Vec<LandformInstance>,
        protection: &LandformProtection,
    ) -> Result<Self, LandformError> {
        instances.sort_unstable_by(|a, b| a.id().cmp(b.id()));
        let mut by_region = BTreeMap::<RegionCoord, Vec<usize>>::new();
        let mut seen_ids = BTreeSet::new();
        for (index, instance) in instances.iter().enumerate() {
            if instance.world_seed != world_seed {
                return Err(LandformError::WrongWorld);
            }
            if !seen_ids.insert(instance.id()) {
                return Err(LandformError::DuplicateInstance(instance.id().to_owned()));
            }
            if let Some(id) = protection.conflict(instance) {
                return Err(LandformError::Protected {
                    id: instance.id().to_owned(),
                    protected_id: id.to_owned(),
                });
            }
            let conflict = neighbors(instance.region())
                .filter_map(|r| by_region.get(&r))
                .flatten()
                .map(|&other| &instances[other])
                .find(|other| instance.overlaps(other));
            if let Some(other) = conflict {
                return Err(LandformError::Overlap {
                    left: other.id().to_owned(),
                    right: instance.id().to_owned(),
                });
            }
            by_region.entry(instance.region()).or_default().push(index);
        }
        Ok(Self {
            world_seed,
            instances,
            by_region,
        })
    }

    pub fn instances(&self) -> &[LandformInstance] {
        &self.instances
    }

    /// Compact canonical save. Saved recipe parameters and pose are reused during load.
    pub fn to_json_string(&self) -> Result<String, LandformError> {
        Ok(serde_json::to_string(&Save {
            schema_version: SAVE_VERSION,
            world_seed: self.world_seed,
            instances: self.instances.iter().map(|i| &i.data).collect(),
        })?)
    }

    pub fn from_json_str(
        json: &str,
        expected_world_seed: u64,
        catalog: &LandformCatalog,
        protection: &LandformProtection,
    ) -> Result<Self, LandformError> {
        let save: SavedField = serde_json::from_str(json)?;
        if save.schema_version != SAVE_VERSION {
            return Err(LandformError::SaveVersion(save.schema_version));
        }
        if save.world_seed != expected_world_seed {
            return Err(LandformError::WrongWorld);
        }
        let instances = save
            .instances
            .into_iter()
            .map(|data| LandformInstance::restore(save.world_seed, data, catalog))
            .collect::<Result<Vec<_>, _>>()?;
        Self::from_instances(save.world_seed, instances, protection)
    }

    pub fn sample(&self, at_xz_m: [f64; 2]) -> Option<LandformSample<'_>> {
        neighbors(region_at(at_xz_m)?)
            .filter_map(|r| self.by_region.get(&r))
            .flatten()
            .find_map(|&index| self.instances[index].sample(at_xz_m))
    }

    /// Sample the unified geological surface contract at a quantized world point.
    ///
    /// Returns [`LandformSurface::default`] when `point` lies outside every landform
    /// support disk. For points inside an instance, `height_q` matches
    /// [`Self::sample`]'s `height_delta_m` quantized into fixed-point `Q` units.
    pub fn sample_landform_surface(&self, point: PointQ) -> LandformSurface {
        let at_xz_m = [point.x_q.to_meters(), point.z_q.to_meters()];
        let Some(region) = region_at(at_xz_m) else {
            return LandformSurface::default();
        };
        neighbors(region)
            .filter_map(|r| self.by_region.get(&r))
            .flatten()
            .find_map(|&index| sample_instance_surface(&self.instances[index], at_xz_m))
            .unwrap_or_default()
    }

    pub fn surface_m(&self, at_xz_m: [f64; 2], base_surface_m: f64) -> f64 {
        self.sample(at_xz_m)
            .map_or(base_surface_m, |sample| sample.surface_m(base_surface_m))
    }

    pub fn density_m(&self, [x, y, z]: [f64; 3], base_surface_m: f64) -> f64 {
        self.sample([x, z]).map_or(base_surface_m - y, |sample| {
            sample.density_m(base_surface_m, y)
        })
    }

    /// All tiles at a given LOD use the same lattice pitch. Adjacent tiles include their
    /// common vertex row and derive its coordinates from the same global integer indices.
    pub fn tile(
        &self,
        tile_xz: [i32; 2],
        cells_per_edge: u16,
        pitch_m: f64,
    ) -> Result<LandformTile<'_>, LandformError> {
        if cells_per_edge == 0 || !pitch_m.is_finite() || pitch_m <= 0.0 {
            return Err(LandformError::InvalidTile);
        }
        let tile = LandformTile {
            field: self,
            origin_cell_xz: tile_xz.map(|coord| i64::from(coord) * i64::from(cells_per_edge)),
            cells_per_edge,
            pitch_m,
        };
        if region_at(tile.coordinate(0, 0)).is_none()
            || region_at(tile.coordinate(cells_per_edge, cells_per_edge)).is_none()
        {
            return Err(LandformError::InvalidTile);
        }
        Ok(tile)
    }
}

fn sample_instance_surface(
    instance: &LandformInstance,
    [x, z]: [f64; 2],
) -> Option<LandformSurface> {
    let radius_m = instance.radius_m();
    let [center_x, center_z] = instance.center_xz_m();
    let dx = (x - center_x) / radius_m;
    let dz = (z - center_z) / radius_m;
    let distance_sq = dx * dx + dz * dz;
    if !(0.0..1.0).contains(&distance_sq) {
        return None;
    }
    let dist = distance_sq.sqrt();
    let fade = 1.0 - smootherstep(0.78, 1.0, dist);
    let local = Point {
        x: dx * instance.cos_yaw + dz * instance.sin_yaw,
        z: -dx * instance.sin_yaw + dz * instance.cos_yaw,
    };
    let profile = &instance.data.profile;
    match &instance.geometry {
        Geometry::Volcanic(v) => v.sample_surface(
            local,
            radius_m,
            fade,
            &profile.features,
            &profile.material_profile,
            &profile.ecology_profile,
        ),
        Geometry::Impact(im) => im.sample_surface(
            local,
            radius_m,
            fade,
            &profile.features,
            &profile.material_profile,
            &profile.ecology_profile,
        ),
        _ => synthesize_generic_surface(instance, [x, z], dist, fade),
    }
}

fn synthesize_generic_surface(
    instance: &LandformInstance,
    at_xz_m: [f64; 2],
    dist: f64,
    fade: f64,
) -> Option<LandformSurface> {
    let sample = instance.sample(at_xz_m)?;
    let eps = (instance.radius_m() * 0.015).clamp(1.0, 4.0);
    let hx = instance
        .sample([at_xz_m[0] + eps, at_xz_m[1]])
        .map_or(0.0, |s| s.height_delta_m);
    let hz = instance
        .sample([at_xz_m[0], at_xz_m[1] + eps])
        .map_or(0.0, |s| s.height_delta_m);
    let slope = ((hx - sample.height_delta_m) / eps).hypot((hz - sample.height_delta_m) / eps);

    let lithology = match sample.material {
        LandformMaterial::ImpactBreccia => LITHOLOGY_IMPACT_BRECCIA,
        LandformMaterial::LithicEjecta => LITHOLOGY_IMPACT_EJECTA,
        LandformMaterial::Basalt => LITHOLOGY_BASALT,
        LandformMaterial::Scoria => LITHOLOGY_SCORIA,
        LandformMaterial::Alluvium | LandformMaterial::MarineSediment => LITHOLOGY_ALLUVIUM,
        LandformMaterial::Sandstone => LITHOLOGY_SANDSTONE,
        LandformMaterial::Limestone
        | LandformMaterial::ReefCarbonate
        | LandformMaterial::Travertine => LITHOLOGY_LIMESTONE,
        LandformMaterial::SulfurCrust => LITHOLOGY_SULFUR_CRUST,
        LandformMaterial::GlacialBedrock => LITHOLOGY_GRANITE,
        LandformMaterial::GlacialTill => LITHOLOGY_SCREE,
        LandformMaterial::CoastalRock => LITHOLOGY_COASTAL_CLIFF,
    };

    let (base_moisture, base_deposition, base_vegetation) = match sample.feature {
        LandformFeature::WaveCutPlatform | LandformFeature::Reef | LandformFeature::Pools => {
            (0.84, 0.55, 0.12)
        }
        LandformFeature::Canyon | LandformFeature::Tributaries | LandformFeature::Sinkholes => {
            (0.62, 0.42, 0.48)
        }
        LandformFeature::Moraines | LandformFeature::Terraces => (0.45, 0.72, 0.34),
        LandformFeature::Vents => (0.20, 0.25, 0.04),
        LandformFeature::SeaCliffs | LandformFeature::Headlands => (0.52, 0.16, 0.22),
        LandformFeature::Strata | LandformFeature::Mesa => (0.18, 0.24, 0.18),
        _ => (0.35, 0.30, 0.35),
    };

    let erosion_f = ((slope * 0.75).clamp(0.0, 1.0) * (0.45 + 0.55 * sample.surface_weight))
        .clamp(0.0, 1.0);
    let deposition_f = (base_deposition * (1.0 - slope * 0.45) + 0.20 * (1.0 - fade))
        .clamp(0.0, 1.0);
    let vegetation_f = (base_vegetation * (1.0 - slope * 0.65) * (0.35 + 0.65 * (1.0 - dist * 0.3)))
        .clamp(0.0, 1.0);
    let mut mask = feature_bit(sample.feature);
    if slope > 0.45 {
        mask |= ZONE_STRATIFIED_FLANK;
    }
    if dist > 0.78 {
        mask |= ZONE_PIEDMONT_TRANSITION;
    }

    Some(LandformSurface {
        height_q: Q::from_meters(sample.height_delta_m).unwrap_or(Q::ZERO),
        lithology,
        strata: encode_strata(sample.height_delta_m, 3.0, 0.0),
        erosion: quantize_u8(erosion_f),
        deposition: quantize_u8(deposition_f),
        moisture: quantize_u8(base_moisture),
        vegetation: quantize_u8(vegetation_f),
        feature_mask: mask,
    })
}

pub struct LandformTile<'a> {
    field: &'a LandformField,
    origin_cell_xz: [i64; 2],
    cells_per_edge: u16,
    pitch_m: f64,
}

impl<'a> LandformTile<'a> {
    fn coordinate(&self, x: u16, z: u16) -> [f64; 2] {
        [
            (self.origin_cell_xz[0] + i64::from(x)) as f64 * self.pitch_m,
            (self.origin_cell_xz[1] + i64::from(z)) as f64 * self.pitch_m,
        ]
    }

    pub fn vertex_xz_m(&self, x: u16, z: u16) -> Option<[f64; 2]> {
        (x <= self.cells_per_edge && z <= self.cells_per_edge).then(|| self.coordinate(x, z))
    }

    pub fn sample_vertex(&self, x: u16, z: u16) -> Option<LandformSample<'a>> {
        self.field.sample(self.vertex_xz_m(x, z)?)
    }

    pub fn sample_vertex_surface(&self, x: u16, z: u16) -> Option<LandformSurface> {
        let [wx, wz] = self.vertex_xz_m(x, z)?;
        let point = PointQ::from_meters(wx, wz).ok()?;
        Some(self.field.sample_landform_surface(point))
    }
}
