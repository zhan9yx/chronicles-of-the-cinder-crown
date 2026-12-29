use std::collections::{BTreeMap, BTreeSet};
use std::f64::consts::{PI, TAU};

use serde::{Deserialize, Serialize};

use super::{
    neighbors, region_at, Geometry, InstanceData, LandformCatalog, LandformError, LandformFeature,
    LandformGenerator, LandformInstance, LandformMaterial, LandformProtection, LandformSample,
    Point,
};
use crate::relief::{LithologyId, PointQ, Q};
use crate::terrain_blend::{smootherstep, smoothstep};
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

/// Secondary geomorphic feature bitmask constants for [`SecondaryGeomorphologySample::feature_mask`].
pub const SEC_LAVA_APRON: u32 = 1 << 0;
pub const SEC_SCOUR_GULLY: u32 = 1 << 1;
pub const SEC_DEPOSITION_FAN: u32 = 1 << 2;
pub const SEC_VEG_RECOVERY: u32 = 1 << 3;
pub const SEC_OUTWASH_APRON: u32 = 1 << 4;
pub const SEC_PEDIMENT_WASH: u32 = 1 << 5;
pub const SEC_SEEPAGE_BASIN: u32 = 1 << 6;
pub const SEC_COASTAL_BENCH: u32 = 1 << 7;

/// Maximum secondary geomorphic apron reach in units of primary landform radius.
/// `1.82 * 750 m = 1365 m < REGION_PITCH_M (1536 m)`, guaranteeing seamless 3x3 region lookup.
pub const SECONDARY_APRON_MAX_RADIUS_MULT: f64 = 1.82;

/// Interpretable directional secondary geomorphic belt / feature surrounding a primary landform.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum SecondaryFeatureKind {
    LavaFlowApron,
    RadialScourGully,
    PiedmontDepositionFan,
    VegetationRecoveryBelt,
    GlacialOutwashApron,
    ErosionalPediment,
    SeepageBasin,
    CoastalBench,
}

impl SecondaryFeatureKind {
    #[inline]
    pub const fn bit(self) -> u32 {
        match self {
            Self::LavaFlowApron => SEC_LAVA_APRON,
            Self::RadialScourGully => SEC_SCOUR_GULLY,
            Self::PiedmontDepositionFan => SEC_DEPOSITION_FAN,
            Self::VegetationRecoveryBelt => SEC_VEG_RECOVERY,
            Self::GlacialOutwashApron => SEC_OUTWASH_APRON,
            Self::ErosionalPediment => SEC_PEDIMENT_WASH,
            Self::SeepageBasin => SEC_SEEPAGE_BASIN,
            Self::CoastalBench => SEC_COASTAL_BENCH,
        }
    }

    #[inline]
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::LavaFlowApron => "lava_flow_apron",
            Self::RadialScourGully => "radial_scour_gully",
            Self::PiedmontDepositionFan => "piedmont_deposition_fan",
            Self::VegetationRecoveryBelt => "vegetation_recovery_belt",
            Self::GlacialOutwashApron => "glacial_outwash_apron",
            Self::ErosionalPediment => "erosional_pediment",
            Self::SeepageBasin => "seepage_basin",
            Self::CoastalBench => "coastal_bench",
        }
    }
}

/// Deterministic directional secondary geomorphology sampled around primary macro landforms.
#[derive(Debug, Clone, Copy, PartialEq, Default, Serialize, Deserialize)]
pub struct SecondaryGeomorphologySample {
    pub present: bool,
    pub primary_generator: Option<LandformGenerator>,
    /// Smoothly tapered secondary apron elevation delta in meters.
    /// Strictly `0.0` inside `r <= 0.54 R` (preserving volcanic/impact rims) and at `r >= 1.82 R`.
    pub height_delta_m: f64,
    pub dominant_feature: Option<SecondaryFeatureKind>,
    pub feature_mask: u32,
    pub lava_apron_weight: f32,
    pub scour_gully_weight: f32,
    pub deposition_fan_weight: f32,
    pub vegetation_recovery_weight: f32,
    pub lithology: u8,
    pub erosion: u8,
    pub deposition: u8,
    pub moisture: u8,
    pub vegetation: u8,
    /// Ecological succession stage (`0` barren lava/vent .. `4` mature surrounding forest).
    pub recovery_stage: u8,
    /// Unit directional vector in XZ pointing along local downslope flow/apron axis.
    pub flow_dir_xz: [f32; 2],
    /// Smooth combined influence weight in `[0.0, 1.0]`.
    pub apron_weight: f32,
}

impl SecondaryGeomorphologySample {
    #[inline]
    pub fn dominant_feature_name(&self) -> Option<&'static str> {
        self.dominant_feature.map(SecondaryFeatureKind::as_str)
    }
}

/// Diagnostic summary of interpretable directional secondary features around a primary landform.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct PrimaryLandformBeltSummary {
    pub instance_id: String,
    pub generator: LandformGenerator,
    pub primary_flow_azimuth_rad: f64,
    pub active_feature_mask: u32,
    pub distinct_secondary_features: Vec<SecondaryFeatureKind>,
    pub lava_apron_coverage: f32,
    pub scour_gully_coverage: f32,
    pub deposition_fan_coverage: f32,
    pub vegetation_recovery_coverage: f32,
    /// Azimuthal sector contrast proving directional flow/fan asymmetry (0 = uniform circle).
    pub directional_asymmetry: f32,
}

impl PrimaryLandformBeltSummary {
    #[inline]
    pub fn distinct_feature_count(&self) -> usize {
        self.distinct_secondary_features.len()
    }

    pub fn distinct_feature_names(&self) -> Vec<&'static str> {
        self.distinct_secondary_features
            .iter()
            .copied()
            .map(SecondaryFeatureKind::as_str)
            .collect()
    }
}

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

    pub const SEC_LAVA_APRON: u32 = SEC_LAVA_APRON;
    pub const SEC_SCOUR_GULLY: u32 = SEC_SCOUR_GULLY;
    pub const SEC_DEPOSITION_FAN: u32 = SEC_DEPOSITION_FAN;
    pub const SEC_VEG_RECOVERY: u32 = SEC_VEG_RECOVERY;
    pub const SEC_OUTWASH_APRON: u32 = SEC_OUTWASH_APRON;
    pub const SEC_PEDIMENT_WASH: u32 = SEC_PEDIMENT_WASH;
    pub const SEC_SEEPAGE_BASIN: u32 = SEC_SEEPAGE_BASIN;
    pub const SEC_COASTAL_BENCH: u32 = SEC_COASTAL_BENCH;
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

    pub const SEC_LAVA_APRON: u32 = SEC_LAVA_APRON;
    pub const SEC_SCOUR_GULLY: u32 = SEC_SCOUR_GULLY;
    pub const SEC_DEPOSITION_FAN: u32 = SEC_DEPOSITION_FAN;
    pub const SEC_VEG_RECOVERY: u32 = SEC_VEG_RECOVERY;
    pub const SEC_OUTWASH_APRON: u32 = SEC_OUTWASH_APRON;
    pub const SEC_PEDIMENT_WASH: u32 = SEC_PEDIMENT_WASH;
    pub const SEC_SEEPAGE_BASIN: u32 = SEC_SEEPAGE_BASIN;
    pub const SEC_COASTAL_BENCH: u32 = SEC_COASTAL_BENCH;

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

    /// Sample directional secondary geomorphology (basalt lava tongues, radial scour gullies,
    /// piedmont alluvial/deposition fans, glacial outwash, pediments, and vegetation recovery
    /// belts) surrounding admitted primary landforms.
    ///
    /// Strictly zero inside primary caldera/crater rims (`r <= 0.54 R`) and beyond `1.82 R`,
    /// ensuring zero rim interference and seamless 3x3 cross-region continuity.
    pub fn sample_secondary_geomorphology(&self, at_xz_m: [f64; 2]) -> SecondaryGeomorphologySample {
        if !at_xz_m[0].is_finite() || !at_xz_m[1].is_finite() {
            return SecondaryGeomorphologySample::default();
        }
        let Some(region) = region_at(at_xz_m) else {
            return SecondaryGeomorphologySample::default();
        };

        let mut combined_height_m = 0.0_f64;
        let mut combined_mask = 0u32;
        let mut best_weight = 0.0_f64;
        let mut best_sample: Option<SecondaryGeomorphologySample> = None;
        let mut max_lava = 0.0_f32;
        let mut max_gully = 0.0_f32;
        let mut max_fan = 0.0_f32;
        let mut max_veg = 0.0_f32;
        let mut max_erosion = 0u8;
        let mut max_deposition = 0u8;
        let mut max_moisture = 0u8;
        let mut max_vegetation = 0u8;

        // Collect neighboring instance indices once so any secondary apron smoothly yields
        // when approaching another primary landform's inner edifice/rim (`r <= 0.54 R -> 0.0`).
        // Stay allocation-free up to 32 nearby instances, spilling into a deterministic `Vec`
        // with no cap so dense overlapping geological features are never silently truncated.
        const INLINE_NEARBY_CAP: usize = 32;
        let mut inline_indices = [0usize; INLINE_NEARBY_CAP];
        let mut inline_len = 0usize;
        let mut overflow_indices: Vec<usize> = Vec::new();
        for neighbor in neighbors(region) {
            let Some(indices) = self.by_region.get(&neighbor) else {
                continue;
            };
            for &index in indices {
                if overflow_indices.is_empty() && inline_len < INLINE_NEARBY_CAP {
                    inline_indices[inline_len] = index;
                    inline_len += 1;
                } else {
                    if overflow_indices.is_empty() {
                        overflow_indices.reserve(inline_len + indices.len());
                        overflow_indices.extend_from_slice(&inline_indices[..inline_len]);
                    }
                    overflow_indices.push(index);
                }
            }
        }
        let nearby_indices: &[usize] = if overflow_indices.is_empty() {
            &inline_indices[..inline_len]
        } else {
            &overflow_indices
        };

        for &index in nearby_indices {
            let instance = &self.instances[index];
            let Some((w_raw, mut s)) = eval_instance_secondary_geomorphology(instance, at_xz_m) else {
                continue;
            };
            // Damp this instance's secondary apron smoothly to 0 inside any OTHER primary
            // landform's core (`r <= 0.54 R`), protecting every caldera/crater rim cleanly.
            let mut foreign_clear = 1.0_f64;
            for &other_idx in nearby_indices {
                if other_idx == index {
                    continue;
                }
                let other = &self.instances[other_idx];
                let [ox, oz] = other.center_xz_m();
                let or = other.radius_m();
                let od_sq = ((at_xz_m[0] - ox) / or).powi(2) + ((at_xz_m[1] - oz) / or).powi(2);
                if od_sq < 1.02 * 1.02 {
                    foreign_clear = foreign_clear.min(smootherstep(0.54, 1.02, od_sq.sqrt()));
                }
            }
            if foreign_clear <= 1e-5 {
                continue;
            }
            let w = w_raw * foreign_clear;
            s.height_delta_m *= foreign_clear;
            s.apron_weight *= foreign_clear as f32;
            s.lava_apron_weight *= foreign_clear as f32;
            s.scour_gully_weight *= foreign_clear as f32;
            s.deposition_fan_weight *= foreign_clear as f32;
            s.vegetation_recovery_weight *= foreign_clear as f32;

            combined_height_m += s.height_delta_m;
            combined_mask |= s.feature_mask;
            max_lava = max_lava.max(s.lava_apron_weight);
            max_gully = max_gully.max(s.scour_gully_weight);
            max_fan = max_fan.max(s.deposition_fan_weight);
            max_veg = max_veg.max(s.vegetation_recovery_weight);
            max_erosion = max_erosion.max(s.erosion);
            max_deposition = max_deposition.max(s.deposition);
            max_moisture = max_moisture.max(s.moisture);
            max_vegetation = max_vegetation.max(s.vegetation);
            if w > best_weight {
                best_weight = w;
                best_sample = Some(s);
            }
        }

        let Some(mut out) = best_sample else {
            return SecondaryGeomorphologySample::default();
        };
        // Smooth saturation guard when two outer halos overlap gently.
        out.height_delta_m = combined_height_m.clamp(-24.0, 26.0);
        out.feature_mask = combined_mask;
        out.lava_apron_weight = max_lava;
        out.scour_gully_weight = max_gully;
        out.deposition_fan_weight = max_fan;
        out.vegetation_recovery_weight = max_veg;
        out.erosion = max_erosion;
        out.deposition = max_deposition;
        out.moisture = max_moisture;
        out.vegetation = max_vegetation;
        out
    }

    /// Audit the directional secondary geomorphic belts surrounding `instance`.
    pub fn primary_landform_belts(&self, instance: &LandformInstance) -> PrimaryLandformBeltSummary {
        let params = SecondaryApronParams::from_instance(instance);
        let [cx, cz] = instance.center_xz_m();
        let radius_m = instance.radius_m();

        let mut active_mask = 0u32;
        let mut distinct = BTreeSet::<SecondaryFeatureKind>::new();
        let mut lava_hits = 0usize;
        let mut gully_hits = 0usize;
        let mut fan_hits = 0usize;
        let mut veg_hits = 0usize;
        let mut total_samples = 0usize;
        let mut sector_relief = [0.0_f64; 8];
        let mut sector_counts = [0usize; 8];

        let rays = 32usize;
        let radial_steps = [0.72_f64, 0.90, 1.08, 1.26, 1.44, 1.62];
        for ray in 0..rays {
            let ang = TAU * (ray as f64) / (rays as f64);
            let (sa, ca) = ang.sin_cos();
            let sector = (ray * 8) / rays;
            for &r_mult in &radial_steps {
                let wx = cx + ca * radius_m * r_mult;
                let wz = cz + sa * radius_m * r_mult;
                let s = self.sample_secondary_geomorphology([wx, wz]);
                total_samples += 1;
                active_mask |= s.feature_mask;
                if let Some(dom) = s.dominant_feature {
                    distinct.insert(dom);
                }
                if (s.feature_mask & SEC_LAVA_APRON) != 0 {
                    distinct.insert(SecondaryFeatureKind::LavaFlowApron);
                    lava_hits += 1;
                }
                if (s.feature_mask & SEC_SCOUR_GULLY) != 0 {
                    distinct.insert(SecondaryFeatureKind::RadialScourGully);
                    gully_hits += 1;
                }
                if (s.feature_mask & SEC_DEPOSITION_FAN) != 0 {
                    distinct.insert(SecondaryFeatureKind::PiedmontDepositionFan);
                    fan_hits += 1;
                }
                if (s.feature_mask & SEC_VEG_RECOVERY) != 0 {
                    distinct.insert(SecondaryFeatureKind::VegetationRecoveryBelt);
                    veg_hits += 1;
                }
                if (s.feature_mask & SEC_OUTWASH_APRON) != 0 {
                    distinct.insert(SecondaryFeatureKind::GlacialOutwashApron);
                }
                if (s.feature_mask & SEC_PEDIMENT_WASH) != 0 {
                    distinct.insert(SecondaryFeatureKind::ErosionalPediment);
                }
                if (s.feature_mask & SEC_SEEPAGE_BASIN) != 0 {
                    distinct.insert(SecondaryFeatureKind::SeepageBasin);
                }
                if (s.feature_mask & SEC_COASTAL_BENCH) != 0 {
                    distinct.insert(SecondaryFeatureKind::CoastalBench);
                }
                sector_relief[sector] += s.height_delta_m.abs()
                    + f64::from(s.lava_apron_weight) * 4.0
                    + f64::from(s.deposition_fan_weight) * 3.0;
                sector_counts[sector] += 1;
            }
        }

        let mut sec_means = [0.0_f64; 8];
        let mut mean_all = 0.0_f64;
        for i in 0..8 {
            sec_means[i] = sector_relief[i] / (sector_counts[i].max(1) as f64);
            mean_all += sec_means[i];
        }
        mean_all /= 8.0;
        let max_s = sec_means.iter().copied().fold(0.0_f64, f64::max);
        let min_s = sec_means.iter().copied().fold(f64::INFINITY, f64::min);
        let directional_asymmetry = if mean_all > 1e-6 {
            ((max_s - min_s) / mean_all).clamp(0.0, 4.0) as f32
        } else {
            0.0
        };

        let denom = total_samples.max(1) as f32;
        PrimaryLandformBeltSummary {
            instance_id: instance.id().to_owned(),
            generator: instance.generator(),
            primary_flow_azimuth_rad: params.primary_flow_angle.rem_euclid(TAU),
            active_feature_mask: active_mask,
            distinct_secondary_features: distinct.into_iter().collect(),
            lava_apron_coverage: (lava_hits as f32) / denom,
            scour_gully_coverage: (gully_hits as f32) / denom,
            deposition_fan_coverage: (fan_hits as f32) / denom,
            vegetation_recovery_coverage: (veg_hits as f32) / denom,
            directional_asymmetry,
        }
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

// ---------------------------------------------------------------------------
// V5-12 Directional Secondary Geomorphology Synthesis Around Primary Landforms
// ---------------------------------------------------------------------------

const MAX_SEC_GULLIES: usize = 9;

#[derive(Debug, Clone, Copy)]
struct SecondaryApronParams {
    primary_flow_angle: f64,
    secondary_flow_angle: f64,
    recovery_windward_angle: f64,
    flow_meander_amp: f64,
    flow_meander_freq: f64,
    flow_phase: f64,
    gully_count: usize,
    gully_angles: [f64; MAX_SEC_GULLIES],
    gully_widths: [f64; MAX_SEC_GULLIES],
    gully_strengths: [f64; MAX_SEC_GULLIES],
    fan_strengths: [f64; MAX_SEC_GULLIES],
}

impl SecondaryApronParams {
    fn from_instance(instance: &LandformInstance) -> Self {
        let mut h = mix_sec_u64(instance.world_seed ^ 0x512a_99b3_c7e1_0001);
        for b in instance.id().as_bytes() {
            h = mix_sec_u64(h ^ u64::from(*b).wrapping_mul(0x9e37_79b9_7f4a_7c15));
        }
        let next_u01 = |state: &mut u64| -> f64 {
            *state = mix_sec_u64(*state);
            ((*state >> 11) as f64) * (1.0 / ((1u64 << 53) as f64))
        };

        let yaw = instance.yaw_rad();
        let primary_flow_angle = wrap_sec_angle(yaw + (next_u01(&mut h) - 0.5) * 1.4);
        let offset_sign = if (mix_sec_u64(h) & 1) == 0 { 1.0 } else { -1.0 };
        let secondary_flow_angle =
            wrap_sec_angle(primary_flow_angle + offset_sign * (0.68 + next_u01(&mut h) * 0.78));
        let recovery_windward_angle =
            wrap_sec_angle(primary_flow_angle + PI + (next_u01(&mut h) - 0.5) * 0.95);
        let flow_meander_amp = 0.08 + next_u01(&mut h) * 0.09;
        let flow_meander_freq = 3.2 + next_u01(&mut h) * 2.1;
        let flow_phase = next_u01(&mut h) * TAU;

        let gully_count = 6 + ((mix_sec_u64(h) as usize) % (MAX_SEC_GULLIES - 6 + 1));
        h = mix_sec_u64(h);
        let mut gully_angles = [0.0; MAX_SEC_GULLIES];
        let mut gully_widths = [0.0; MAX_SEC_GULLIES];
        let mut gully_strengths = [0.0; MAX_SEC_GULLIES];
        let mut fan_strengths = [0.0; MAX_SEC_GULLIES];

        let base_step = TAU / (gully_count as f64);
        let origin = primary_flow_angle + 0.35 + next_u01(&mut h) * 0.45;
        for i in 0..gully_count {
            let jitter = (next_u01(&mut h) - 0.5) * 0.62 * base_step;
            let ang = wrap_sec_angle(origin + (i as f64) * base_step + jitter);
            gully_angles[i] = ang;
            gully_widths[i] = 0.042 + next_u01(&mut h) * 0.046;
            // Bias scour gullies and fans downslope toward the primary & secondary flow sectors
            // so surrounding geomorphology is directionally interpretable rather than radial-uniform.
            let downslope_bias = 0.62 + 0.38 * wrap_sec_angle(ang - primary_flow_angle).cos().max(-0.4);
            gully_strengths[i] = (0.55 + next_u01(&mut h) * 0.45) * downslope_bias.clamp(0.45, 1.15);
            fan_strengths[i] = (0.50 + next_u01(&mut h) * 0.50) * downslope_bias.clamp(0.45, 1.15);
        }

        Self {
            primary_flow_angle,
            secondary_flow_angle,
            recovery_windward_angle,
            flow_meander_amp,
            flow_meander_freq,
            flow_phase,
            gully_count,
            gully_angles,
            gully_widths,
            gully_strengths,
            fan_strengths,
        }
    }
}

#[inline]
fn mix_sec_u64(mut x: u64) -> u64 {
    x = x.wrapping_add(0x9e37_79b9_7f4a_7c15);
    x = (x ^ (x >> 30)).wrapping_mul(0xbf58_476d_1ce4_e5b9);
    x = (x ^ (x >> 27)).wrapping_mul(0x94d0_49bb_1331_11eb);
    x ^ (x >> 31)
}

#[inline]
fn wrap_sec_angle(mut a: f64) -> f64 {
    while a > PI {
        a -= TAU;
    }
    while a < -PI {
        a += TAU;
    }
    a
}

fn eval_meandering_tongue(
    dx: f64,
    dz: f64,
    angle: f64,
    start_r: f64,
    end_r: f64,
    base_width: f64,
    meander_amp: f64,
    meander_freq: f64,
    phase: f64,
) -> (f64, f64) {
    let (sa, ca) = angle.sin_cos();
    let along = dx * ca + dz * sa;
    if along <= start_r - 0.12 || along >= end_r + 0.12 {
        return (0.0, 0.0);
    }
    let cross_raw = -dx * sa + dz * ca;
    let run = smootherstep(start_r, start_r + 0.18, along)
        * (1.0 - smootherstep(end_r - 0.24, end_r, along));
    if run <= 1e-5 {
        return (0.0, 0.0);
    }
    let s = (along - start_r).max(0.0);
    let meander = meander_amp
        * ((meander_freq * s + phase).sin() + 0.45 * (meander_freq * 1.93 * s - phase * 0.7).cos()
            - phase.sin()
            - 0.45 * (-phase * 0.7).cos());
    let across = (cross_raw - meander).abs();
    let width = (base_width + 0.12 * s).max(0.055);
    let core = 1.0 - smoothstep(0.42 * width, width, across);
    let levee_d = (across - width * 0.78).abs();
    let levee = 1.0 - smoothstep(0.0, width * 0.34, levee_d);
    (run * core, run * levee)
}

fn eval_instance_secondary_geomorphology(
    instance: &LandformInstance,
    [x, z]: [f64; 2],
) -> Option<(f64, SecondaryGeomorphologySample)> {
    let radius_m = instance.radius_m();
    let [cx, cz] = instance.center_xz_m();
    let dx = (x - cx) / radius_m;
    let dz = (z - cz) / radius_m;
    let dist_sq = dx * dx + dz * dz;
    if dist_sq <= 0.52 * 0.52 || dist_sq >= SECONDARY_APRON_MAX_RADIUS_MULT * SECONDARY_APRON_MAX_RADIUS_MULT {
        return None;
    }
    let dist = dist_sq.sqrt();
    let inner_gate = smootherstep(0.54, 0.72, dist);
    let outer_fade = 1.0 - smootherstep(1.36, SECONDARY_APRON_MAX_RADIUS_MULT, dist);
    let envelope = inner_gate * outer_fade;
    if envelope <= 1e-5 {
        return None;
    }

    let params = SecondaryApronParams::from_instance(instance);
    let angle = dz.atan2(dx);
    let scale_m = (radius_m / 420.0).clamp(0.45, 1.85);
    let gen = instance.generator();

    // 1. Radial erosional scour gullies & flanking interfluve ridges (0.56..1.50 R)
    //    and distal alluvial/deposition fans flaring out at gully mouths (0.88..1.74 R).
    let warp_ang = 0.16 * (3.1 * dx - 2.3 * dz + params.flow_phase).sin()
        + 0.08 * (6.3 * dx + 4.7 * dz - params.flow_phase * 0.6).cos();
    let warped_angle = angle + warp_ang * smoothstep(0.55, 0.95, dist);

    let mut best_gully = 0.0_f64;
    let mut best_interfluve = 0.0_f64;
    let mut best_fan = 0.0_f64;
    for i in 0..params.gully_count {
        let da = wrap_sec_angle(warped_angle - params.gully_angles[i]);
        let arc = da.abs() * dist;
        let ch_w = params.gully_widths[i] * (0.78 + 0.55 * (dist - 0.55).max(0.0));
        let ch_prof = (-(arc / ch_w).powi(2)).exp();
        best_gully = best_gully.max(ch_prof * params.gully_strengths[i]);

        let sh_d = ((arc / ch_w) - 1.45).abs();
        let sh_prof = (1.0 - smoothstep(0.0, 0.75, sh_d)) * params.gully_strengths[i];
        best_interfluve = best_interfluve.max(sh_prof);

        // Fan flares wider as radial distance grows past gully mouth
        let fan_w = ch_w * (2.6 + 1.8 * smoothstep(0.88, 1.55, dist));
        let fan_prof = (-(arc / fan_w).powi(2)).exp() * params.fan_strengths[i];
        best_fan = best_fan.max(fan_prof);
    }

    let gully_radial_env = smootherstep(0.56, 0.76, dist) * (1.0 - smootherstep(1.22, 1.54, dist));
    let fan_radial_env = smootherstep(0.86, 1.06, dist) * (1.0 - smootherstep(1.48, 1.78, dist));
    let scour_gully_w = (gully_radial_env * best_gully).clamp(0.0, 1.0);
    let deposition_fan_w = (fan_radial_env * best_fan).clamp(0.0, 1.0);

    // 2. Family-specific directional primary apron (lava tongues for Volcanic, outwash for Glacial,
    //    pediment/ejecta lobes for Erosion/Impact, seepage basin for Karst/Hydrothermal, coastal bench).
    let (primary_lobe, primary_levee) = eval_meandering_tongue(
        dx,
        dz,
        params.primary_flow_angle,
        0.58,
        1.70,
        0.115,
        params.flow_meander_amp,
        params.flow_meander_freq,
        params.flow_phase,
    );
    let (sec_lobe, sec_levee) = eval_meandering_tongue(
        dx,
        dz,
        params.secondary_flow_angle,
        0.64,
        1.48,
        0.095,
        params.flow_meander_amp * 0.85,
        params.flow_meander_freq * 1.18,
        params.flow_phase + 1.7,
    );
    let directional_lobe_w = (primary_lobe.max(sec_lobe * 0.84) * inner_gate).clamp(0.0, 1.0);
    let directional_levee_w = (primary_levee.max(sec_levee * 0.78) * inner_gate).clamp(0.0, 1.0);

    // 3. Directional ecological vegetation recovery belt (0.82..1.80 R):
    //    windward moisture & alluvial fan soils recover faster; fresh lava tongues suppress growth.
    let windward_cos = wrap_sec_angle(angle - params.recovery_windward_angle).cos();
    let sector_recovery = (0.68 + 0.32 * windward_cos).clamp(0.35, 1.0);
    let radial_recovery = smootherstep(0.80, 1.18, dist) * (1.0 - smootherstep(1.62, 1.82, dist));

    let mut feature_mask = 0u32;
    let mut lava_apron_w = 0.0_f64;
    let mut family_extra_feature: Option<(SecondaryFeatureKind, f64)> = None;
    let height_delta_m: f64;

    match gen {
        LandformGenerator::Volcanic => {
            lava_apron_w = (directional_lobe_w + 0.45 * directional_levee_w).clamp(0.0, 1.0);
            let cooling_ropes = 0.90 + 0.10 * (18.0 * dist + 4.0 * angle + params.flow_phase).cos();
            let lava_lift = (10.5 * directional_lobe_w * cooling_ropes + 4.2 * directional_levee_w) * scale_m;
            let gully_cut = -7.8 * scour_gully_w * (1.0 - 0.75 * lava_apron_w) * scale_m;
            let interfluve_lift = 1.6 * gully_radial_env * best_interfluve * (1.0 - lava_apron_w) * scale_m;
            let fan_lift = 5.4 * deposition_fan_w * (1.0 - 0.55 * lava_apron_w) * scale_m;
            height_delta_m = (lava_lift + gully_cut + interfluve_lift + fan_lift) * outer_fade;
            if lava_apron_w > 0.20 {
                feature_mask |= SEC_LAVA_APRON;
            }
        }
        LandformGenerator::Glacial => {
            let outwash_w = (directional_lobe_w * 0.92 + deposition_fan_w * 0.45).clamp(0.0, 1.0);
            let outwash_braid = -2.2 * outwash_w * (0.5 + 0.5 * (14.0 * dist + 7.0 * angle).sin()) * scale_m;
            let gully_cut = -5.6 * scour_gully_w * scale_m;
            let fan_lift = 4.6 * deposition_fan_w * scale_m;
            height_delta_m = (outwash_braid + gully_cut + fan_lift) * outer_fade;
            if outwash_w > 0.20 {
                feature_mask |= SEC_OUTWASH_APRON;
                family_extra_feature = Some((SecondaryFeatureKind::GlacialOutwashApron, outwash_w));
            }
        }
        LandformGenerator::Erosion | LandformGenerator::Impact => {
            let pediment_w = (directional_lobe_w * 0.85 + 0.35 * directional_levee_w).clamp(0.0, 1.0);
            let pediment_lift = (5.4 * directional_lobe_w + 2.5 * directional_levee_w) * scale_m;
            let interfluve_lift = 1.25 * gully_radial_env * best_interfluve * scale_m;
            let gully_cut = -6.5 * scour_gully_w * scale_m;
            let fan_lift = 4.6 * deposition_fan_w * scale_m;
            height_delta_m = (pediment_lift + interfluve_lift + gully_cut + fan_lift) * outer_fade;
            if pediment_w > 0.20 {
                feature_mask |= SEC_PEDIMENT_WASH;
                family_extra_feature = Some((SecondaryFeatureKind::ErosionalPediment, pediment_w));
            }
        }
        LandformGenerator::Karst | LandformGenerator::Hydrothermal => {
            let seepage_w = (directional_lobe_w * 0.88 + 0.30 * deposition_fan_w).clamp(0.0, 1.0);
            let basin_carve = -3.6 * directional_lobe_w * scale_m;
            let gully_cut = -4.2 * scour_gully_w * scale_m;
            let fan_lift = 3.2 * deposition_fan_w * scale_m;
            height_delta_m = (basin_carve + gully_cut + fan_lift) * outer_fade;
            if seepage_w > 0.20 {
                feature_mask |= SEC_SEEPAGE_BASIN;
                family_extra_feature = Some((SecondaryFeatureKind::SeepageBasin, seepage_w));
            }
        }
        LandformGenerator::Coastal => {
            let bench_w = (directional_lobe_w * 0.85 + 0.35 * directional_levee_w).clamp(0.0, 1.0);
            let bench_delta = (2.6 * directional_lobe_w - 3.8 * scour_gully_w + 3.0 * deposition_fan_w) * scale_m;
            height_delta_m = bench_delta * outer_fade;
            if bench_w > 0.20 {
                feature_mask |= SEC_COASTAL_BENCH;
                family_extra_feature = Some((SecondaryFeatureKind::CoastalBench, bench_w));
            }
        }
    }

    let veg_recovery_w = (radial_recovery
        * sector_recovery
        * (0.55 + 0.30 * deposition_fan_w + 0.25 * scour_gully_w)
        * (1.0 - 0.90 * lava_apron_w))
        .clamp(0.0, 1.0);

    if scour_gully_w > 0.20 {
        feature_mask |= SEC_SCOUR_GULLY;
    }
    if deposition_fan_w > 0.20 {
        feature_mask |= SEC_DEPOSITION_FAN;
    }
    if veg_recovery_w > 0.22 {
        feature_mask |= SEC_VEG_RECOVERY;
    }

    // Determine dominant interpretable secondary feature at this sample.
    let mut dominant_feature: Option<SecondaryFeatureKind> = None;
    let mut dominant_score = 0.16_f64;
    let candidates: [(Option<SecondaryFeatureKind>, f64); 5] = [
        (Some(SecondaryFeatureKind::LavaFlowApron), lava_apron_w * 1.15),
        (family_extra_feature.map(|(k, _)| k), family_extra_feature.map_or(0.0, |(_, w)| w * 1.08)),
        (Some(SecondaryFeatureKind::RadialScourGully), scour_gully_w * 1.05),
        (Some(SecondaryFeatureKind::PiedmontDepositionFan), deposition_fan_w * 1.02),
        (Some(SecondaryFeatureKind::VegetationRecoveryBelt), veg_recovery_w * 0.96),
    ];
    for (kind_opt, score) in candidates {
        if let Some(kind) = kind_opt {
            if score > dominant_score {
                dominant_score = score;
                dominant_feature = Some(kind);
            }
        }
    }

    let lithology = if lava_apron_w > 0.35 {
        LITHOLOGY_BASALT
    } else if deposition_fan_w > 0.35 {
        if gen == LandformGenerator::Volcanic && dist < 1.12 {
            LITHOLOGY_SCREE
        } else {
            LITHOLOGY_ALLUVIUM
        }
    } else if scour_gully_w > 0.35 {
        match gen {
            LandformGenerator::Volcanic => LITHOLOGY_BASALT,
            LandformGenerator::Erosion => LITHOLOGY_SANDSTONE,
            LandformGenerator::Karst | LandformGenerator::Hydrothermal => LITHOLOGY_LIMESTONE,
            LandformGenerator::Coastal => LITHOLOGY_COASTAL_CLIFF,
            _ => LITHOLOGY_SCREE,
        }
    } else {
        match gen {
            LandformGenerator::Volcanic => LITHOLOGY_SCREE,
            LandformGenerator::Coastal => LITHOLOGY_COASTAL_CLIFF,
            LandformGenerator::Erosion => LITHOLOGY_SANDSTONE,
            _ => LITHOLOGY_ALLUVIUM,
        }
    };

    let erosion_f = (0.72 * scour_gully_w + 0.18 * (1.0 - deposition_fan_w) * (1.0 - dist * 0.4).max(0.0))
        .clamp(0.0, 1.0);
    let deposition_f = (0.78 * deposition_fan_w + 0.35 * veg_recovery_w * (1.0 - scour_gully_w))
        .clamp(0.0, 1.0);
    let moisture_f = ((0.58 * scour_gully_w + 0.62 * deposition_fan_w + 0.42 * veg_recovery_w)
        * (1.0 - 0.80 * lava_apron_w))
        .clamp(0.0, 1.0);

    let recovery_stage: u8 = if lava_apron_w > 0.40 {
        0
    } else if dist < 0.90 && scour_gully_w < 0.32 {
        1
    } else if scour_gully_w >= 0.30 || (deposition_fan_w >= 0.34 && dist < 1.24) {
        2
    } else if dist < 1.48 {
        3
    } else {
        4
    };

    let apron_weight = (envelope
        * (lava_apron_w
            .max(scour_gully_w)
            .max(deposition_fan_w)
            .max(veg_recovery_w)
            .max(family_extra_feature.map_or(0.0, |(_, w)| w))))
        .clamp(0.0, 1.0);

    if apron_weight <= 1e-4 && feature_mask == 0 {
        return None;
    }

    let flow_angle = if lava_apron_w > 0.25 || family_extra_feature.is_some_and(|(_, w)| w > 0.25) {
        params.primary_flow_angle
    } else {
        angle
    };
    let (fs, fc) = flow_angle.sin_cos();

    Some((
        apron_weight,
        SecondaryGeomorphologySample {
            present: true,
            primary_generator: Some(gen),
            height_delta_m,
            dominant_feature,
            feature_mask,
            lava_apron_weight: lava_apron_w as f32,
            scour_gully_weight: scour_gully_w as f32,
            deposition_fan_weight: deposition_fan_w as f32,
            vegetation_recovery_weight: veg_recovery_w as f32,
            lithology,
            erosion: quantize_u8(erosion_f),
            deposition: quantize_u8(deposition_f),
            moisture: quantize_u8(moisture_f),
            vegetation: quantize_u8(veg_recovery_w),
            recovery_stage,
            flow_dir_xz: [fc as f32, fs as f32],
            apron_weight: apron_weight as f32,
        },
    ))
}
