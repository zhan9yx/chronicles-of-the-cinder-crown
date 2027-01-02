//! Geological strata, wetness, soil depth, and semantic surface material sampler (`WP-050-L`,
//! unified under `WP-070-H`).
//!
//! Replaces v0.4 vertex-color green inference with physically grounded multi-scale surface
//! attributes packed via the single authoritative [`encode_surface`] constructor into
//! `CUSTOM0`/`CUSTOM1` vertex channels for `mesher::mesh_tile`, `refined_surface::refine_surface`,
//! `stitch::stitch_lod_border`, and `godot/shaders/seed_terrain_triplanar_pbr.gdshader`:
//! - `custom0 = [lithology_norm, wetness, macro_slope_norm, soil_depth_norm]` (all in `[0.0, 1.0]`)
//! - `custom1 = weights = [grass_turf, rock_strata, damp_earth_moss, cobble_sand_snow]`
//!   (all finite, non-negative, summing to `1.0 +/- 1e-5`)
//!
//! Solves the "flat green cliff tops" bug by evaluating rock exposure from true multi-scale
//! macro slopes (`macro_sample.slope_2m`, `macro_sample.slope_6m`), `macro_sample.cliff_mask`,
//! convexity, weathering exposure, soil depth, AND local `face_normal`. Even horizontal 1 m
//! voxel tops (`face_normal = [0, 1, 0]`) inside steep cliff zones (`slope_6m >= 38 deg` or
//! `cliff_mask >= 0.45`) expose stratified bedrock / scree instead of bright meadow grass.

use std::f32::consts::FRAC_PI_2;

use serde::{Deserialize, Serialize};

pub use super::orography::rock_formation::bedding_normal_deviation_deg;
use super::orography::rock_formation::RockFormationField;
use super::site_contract::{GroundCover, SiteError, SurfaceClass};
pub use super::types::SurfaceMaterialSample;
use super::types::{
    BasinTile, BoundaryMode, LithologyId, MacroField, MacroSample, ReliefMaterialId,
};
use crate::world_gen::{MultiBiomeId, atlas};

// ---------------------------------------------------------------------------
// Semantic Channel Layout Constants (Shared with WP-050-J & Triplanar Shader)
// ---------------------------------------------------------------------------

/// `weights[0]` / `custom1.x`: dry or lush meadow grass and upland turf.
pub const WEIGHT_GRASS_TURF: usize = 0;

/// `weights[1]` / `custom1.y`: exposed stratified bedrock, coastal cliffs, alpine granite, scree.
pub const WEIGHT_ROCK_STRATA: usize = 1;

/// `weights[2]` / `custom1.z`: damp forest duff, moss-draped wet rock, riparian earth/humus.
pub const WEIGHT_DAMP_EARTH_MOSS: usize = 2;

/// `weights[3]` / `custom1.w`: dressed cobble/ashlar masonry, coastal beach sand, or alpine snow.
pub const WEIGHT_COBBLE_SAND_SNOW: usize = 3;

/// Maximum `LithologyId::as_u8()` enum code (`7` = `CoastalCliff`), used to pack `custom0[0]`.
pub const LITHOLOGY_MAX_CODE: f32 = 7.0;

/// Normalization ceiling for `soil_depth_m` in meters (`2.0 m -> 1.0`), matching `mesher.rs`.
pub const SOIL_DEPTH_MAX_M: f32 = 2.0;

/// Normalization ceiling for `macro_slope_rad` in radians (`PI / 2 -> 1.0`), matching `mesher.rs`.
pub const MACRO_SLOPE_MAX_RAD: f32 = FRAC_PI_2;

/// Macro slope threshold in degrees (`38 deg`) where horizontal cliff-top ledges shed meadow grass.
pub const CLIFF_SLOPE_EXPOSURE_DEG: f32 = 38.0;

/// Macro `cliff_mask` threshold (`0.45`) where horizontal ledges expose bare stratified cliff rock.
pub const CLIFF_MASK_EXPOSURE_THRESHOLD: f32 = 0.45;

/// Hard maximum permitted weight-sum deviation `|sum(custom1) - 1.0| < 1e-5` (WP-070-H contract).
pub const SURFACE_WEIGHT_SUM_TOLERANCE: f32 = 1e-5;

/// Canonical safe fallback weight vector (`100% rock_strata`, matching `seed_terrain_triplanar_pbr.gdshader`).
pub const CANONICAL_FALLBACK_WEIGHTS: [f32; 4] = [0.0, 1.0, 0.0, 0.0];

// ---------------------------------------------------------------------------
// Canonical Channel Contracts, Diagnostics, Single-Source Encoder & Decoder
// ---------------------------------------------------------------------------

/// Authoritative semantic weight channel index matching `CUSTOM1` in
/// `godot/shaders/seed_terrain_triplanar_pbr.gdshader`.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum SurfaceWeightChannel {
    /// `custom1[0]` / `custom1.x`: dry or lush meadow grass and upland turf.
    GrassTurf = 0,
    /// `custom1[1]` / `custom1.y`: exposed stratified bedrock, cliffs, granite, scree.
    RockStrata = 1,
    /// `custom1[2]` / `custom1.z`: damp forest understory/duff, soil, velvet moss, riparian silt.
    DampEarthMoss = 2,
    /// `custom1[3]` / `custom1.w`: dressed cobble/ashlar masonry, coastal beach sand, or alpine snow.
    CobbleSandSnow = 3,
}

impl SurfaceWeightChannel {
    /// Canonical `CUSTOM1` channel ordering shared by Rust meshing and Godot triplanar shaders.
    pub const CANONICAL_ORDER: [Self; 4] = [
        Self::GrassTurf,
        Self::RockStrata,
        Self::DampEarthMoss,
        Self::CobbleSandSnow,
    ];

    /// Zero-based index into `SurfaceMaterialSample::weights` and `PackedSurfaceChannels::custom1`.
    #[inline]
    pub const fn index(self) -> usize {
        self as usize
    }

    /// Decode a channel index (`0..=3`) into a [`SurfaceWeightChannel`].
    #[inline]
    pub const fn from_index(idx: usize) -> Option<Self> {
        match idx {
            0 => Some(Self::GrassTurf),
            1 => Some(Self::RockStrata),
            2 => Some(Self::DampEarthMoss),
            3 => Some(Self::CobbleSandSnow),
            _ => None,
        }
    }
}

/// Disambiguated sub-layer of `custom1[3]` (`CobbleSandSnow`), matching shader disambiguation.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum SurfaceSpecialKind {
    MasonryCobble,
    CoastalSand,
    AlpineSnow,
}

/// Authoritative multi-biome ground surface profile (`ORCH-EPSILON-1`) unifying Rust surface
/// channel classification with `seed_terrain_triplanar_pbr.gdshader` and `round4-cpu.cpp`.
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
pub struct BiomeSurfaceProfile {
    pub biome_key: &'static str,
    pub lithology: LithologyId,
    pub base_wetness: f32,
    /// Maximum allowed `grass_turf` weight on flat natural ground (`0.0` for volcanic/alpine snow).
    pub max_grass_weight: f32,
    /// Nominal flat-ground semantic weights `[grass_turf, rock_strata, damp_earth_moss, cobble_sand_snow]`.
    pub nominal_weights: [f32; 4],
    pub dry_roughness: f32,
    pub wet_roughness: f32,
    pub resists_snow: bool,
}

/// Resolve a biome / sub-biome / region slug into its canonical [`BiomeSurfaceProfile`].
/// Never parses provisional display names; maps controlled semantic biome IDs only.
pub fn classify_biome_surface_profile(biome_id: &str) -> BiomeSurfaceProfile {
    match biome_id.trim().to_ascii_lowercase().as_str() {
        "terracotta_canyon"
        | "red_mesa"
        | "amber_canyon_badlands"
        | "desert_oasis"
        | "arid_desert"
        | "canyon" => BiomeSurfaceProfile {
            biome_key: "terracotta_canyon",
            lithology: LithologyId::Sandstone,
            base_wetness: 0.10,
            max_grass_weight: 0.05,
            nominal_weights: [0.03, 0.62, 0.35, 0.0],
            dry_roughness: 0.88,
            wet_roughness: 0.34,
            resists_snow: false,
        },
        "basalt_gorge" | "volcanic_ash" | "cinder_charred_thicket" | "volcanic" => {
            BiomeSurfaceProfile {
                biome_key: "basalt_gorge",
                lithology: LithologyId::Basalt,
                base_wetness: 0.14,
                max_grass_weight: 0.0,
                nominal_weights: [0.0, 0.74, 0.26, 0.0],
                dry_roughness: 0.76,
                wet_roughness: 0.26,
                resists_snow: true,
            }
        }
        "marsh_fen" | "mistfen" | "mistfen_marsh" | "mistfen_willow_mire" | "marsh" => {
            BiomeSurfaceProfile {
                biome_key: "marsh_fen",
                lithology: LithologyId::Alluvium,
                base_wetness: 0.82,
                max_grass_weight: 0.22,
                nominal_weights: [0.16, 0.08, 0.76, 0.0],
                dry_roughness: 0.88,
                wet_roughness: 0.28,
                resists_snow: false,
            }
        }
        "alpine_snowpeak" | "alpine_frost_ridge" | "highland_alpine" | "alpine" => {
            BiomeSurfaceProfile {
                biome_key: "alpine_snowpeak",
                lithology: LithologyId::Granite,
                base_wetness: 0.22,
                max_grass_weight: 0.0,
                nominal_weights: [0.0, 0.14, 0.0, 0.86],
                dry_roughness: 0.56,
                wet_roughness: 0.34,
                resists_snow: false,
            }
        }
        "highland_steppe" | "steppe_windgrass_plateau" => BiomeSurfaceProfile {
            biome_key: "highland_steppe",
            lithology: LithologyId::Shale,
            base_wetness: 0.26,
            max_grass_weight: 0.65,
            nominal_weights: [0.52, 0.24, 0.24, 0.0],
            dry_roughness: 0.86,
            wet_roughness: 0.32,
            resists_snow: false,
        },
        "whispering_forest" | "birch_sunlit_grove" | "ancient_dense_pinewood" => {
            BiomeSurfaceProfile {
                biome_key: "whispering_forest",
                lithology: LithologyId::Alluvium,
                base_wetness: 0.48,
                max_grass_weight: 0.45,
                nominal_weights: [0.24, 0.08, 0.68, 0.0],
                dry_roughness: 0.86,
                wet_roughness: 0.30,
                resists_snow: false,
            }
        }
        "coastal_bay" | "coastal_saltmarsh_harbor" => BiomeSurfaceProfile {
            biome_key: "coastal_bay",
            lithology: LithologyId::CoastalCliff,
            base_wetness: 0.42,
            max_grass_weight: 0.72,
            nominal_weights: [0.56, 0.16, 0.16, 0.12],
            dry_roughness: 0.78,
            wet_roughness: 0.24,
            resists_snow: false,
        },
        _ => BiomeSurfaceProfile {
            biome_key: "wildflower_meadow",
            lithology: LithologyId::Limestone,
            base_wetness: 0.34,
            max_grass_weight: 0.88,
            nominal_weights: [0.80, 0.06, 0.14, 0.0],
            dry_roughness: 0.84,
            wet_roughness: 0.30,
            resists_snow: false,
        },
    }
}

/// High-level diagnostic status emitted by [`encode_surface`] and [`canonicalize_packed_channels`].
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum SurfaceEncodeStatus {
    /// All input attributes were finite, within contract bounds, and normalized within `1e-5`.
    Clean,
    /// Input contained out-of-range/non-finite scalars or non-unit/invalid weights that were
    /// clamped or renormalized while preserving valid positive weight mass.
    Sanitized,
    /// Input weights had zero positive finite mass (e.g. all zero, negative, or NaN/Inf) and
    /// fell back deterministically to [`CANONICAL_FALLBACK_WEIGHTS`] (`[0.0, 1.0, 0.0, 0.0]`).
    FallbackBedrock,
}

/// Bitmask recording exact sanitization/fallback actions performed during surface channel encoding.
#[derive(
    Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Default, Serialize, Deserialize,
)]
pub struct SurfaceSanitizeFlags(pub u32);

impl SurfaceSanitizeFlags {
    pub const NONE: Self = Self(0);
    pub const NON_FINITE_SCALAR: Self = Self(1 << 0);
    pub const OUT_OF_RANGE_SCALAR: Self = Self(1 << 1);
    pub const NON_FINITE_WEIGHT: Self = Self(1 << 2);
    pub const NEGATIVE_WEIGHT: Self = Self(1 << 3);
    pub const WEIGHTS_RENORMALIZED: Self = Self(1 << 4);
    pub const FALLBACK_WEIGHTS_APPLIED: Self = Self(1 << 5);
    pub const NON_FINITE_AUXILIARY: Self = Self(1 << 6);
    pub const OUT_OF_RANGE_CUSTOM0: Self = Self(1 << 7);

    #[inline]
    pub const fn bits(self) -> u32 {
        self.0
    }

    #[inline]
    pub const fn is_empty(self) -> bool {
        self.0 == 0
    }

    #[inline]
    pub const fn contains(self, other: Self) -> bool {
        (self.0 & other.0) == other.0
    }

    #[inline]
    pub const fn union(self, other: Self) -> Self {
        Self(self.0 | other.0)
    }

    #[inline]
    pub fn insert(&mut self, other: Self) {
        self.0 |= other.0;
    }
}

/// Authoritative GPU-ready vertex channels produced exclusively by [`encode_surface`] (and
/// [`canonicalize_packed_channels`]).
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
pub struct PackedSurfaceChannels {
    /// `[lithology_norm, wetness, macro_slope_norm, soil_depth_norm]` (all finite in `[0.0, 1.0]`).
    pub custom0: [f32; 4],
    /// `[grass_turf, rock_strata, damp_earth_moss, cobble_sand_snow]`
    /// (all finite in `[0.0, 1.0]`, summing to `1.0` with error `< 1e-5`).
    pub custom1: [f32; 4],
    /// Encoding diagnostic status (`Clean`, `Sanitized`, or `FallbackBedrock`).
    pub status: SurfaceEncodeStatus,
    /// Exact diagnostic bitmask describing every clamp, renormalization, or fallback performed.
    pub sanitize_flags: SurfaceSanitizeFlags,
}

impl PackedSurfaceChannels {
    /// Return raw `(custom0, custom1)` pair for direct insertion into [`super::types::MeshPacket`].
    #[inline]
    pub const fn as_tuple(&self) -> ([f32; 4], [f32; 4]) {
        (self.custom0, self.custom1)
    }

    /// Fetch the packed weight for a specific semantic [`SurfaceWeightChannel`].
    #[inline]
    pub const fn weight(&self, channel: SurfaceWeightChannel) -> f32 {
        self.custom1[channel.index()]
    }

    /// Exact `f32` sum of all 4 packed weight channels.
    #[inline]
    pub fn weight_sum(&self) -> f32 {
        self.custom1[0] + self.custom1[1] + self.custom1[2] + self.custom1[3]
    }

    /// Absolute deviation `|sum(custom1) - 1.0|`.
    #[inline]
    pub fn weight_sum_error(&self) -> f32 {
        (self.weight_sum() - 1.0).abs()
    }

    /// Return the dominant semantic [`SurfaceWeightChannel`] (ties break deterministically by index).
    #[inline]
    pub fn dominant_channel(&self) -> SurfaceWeightChannel {
        dominant_channel_from_weights(self.custom1)
    }

    /// True iff no sanitization or fallback was required during encoding.
    #[inline]
    pub const fn is_clean(&self) -> bool {
        matches!(self.status, SurfaceEncodeStatus::Clean)
    }

    /// True iff degenerate weights required falling back to bare bedrock.
    #[inline]
    pub const fn used_fallback(&self) -> bool {
        matches!(self.status, SurfaceEncodeStatus::FallbackBedrock)
    }

    /// Decode packed channels back into physical units and named semantic weights.
    #[inline]
    pub fn decode(&self) -> DecodedSurfaceChannels {
        decode_surface(self.custom0, self.custom1)
    }
}

/// Decoded physical surface attributes and named semantic weights matching
/// `godot/shaders/seed_terrain_triplanar_pbr.gdshader:439-488`.
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
pub struct DecodedSurfaceChannels {
    pub lithology: LithologyId,
    pub wetness: f32,
    pub macro_slope_rad: f32,
    pub soil_depth_m: f32,
    pub grass_turf: f32,
    pub rock_strata: f32,
    pub damp_earth_moss: f32,
    pub cobble_sand_snow: f32,
}

impl DecodedSurfaceChannels {
    /// Return canonical weight array `[grass_turf, rock_strata, damp_earth_moss, cobble_sand_snow]`.
    #[inline]
    pub const fn weights(&self) -> [f32; 4] {
        [
            self.grass_turf,
            self.rock_strata,
            self.damp_earth_moss,
            self.cobble_sand_snow,
        ]
    }

    /// Fetch weight for a named [`SurfaceWeightChannel`].
    #[inline]
    pub const fn weight(&self, channel: SurfaceWeightChannel) -> f32 {
        match channel {
            SurfaceWeightChannel::GrassTurf => self.grass_turf,
            SurfaceWeightChannel::RockStrata => self.rock_strata,
            SurfaceWeightChannel::DampEarthMoss => self.damp_earth_moss,
            SurfaceWeightChannel::CobbleSandSnow => self.cobble_sand_snow,
        }
    }

    /// Exact `f32` sum of all 4 decoded semantic weights.
    #[inline]
    pub fn weight_sum(&self) -> f32 {
        self.grass_turf + self.rock_strata + self.damp_earth_moss + self.cobble_sand_snow
    }

    /// Absolute deviation `|sum(weights) - 1.0|`.
    #[inline]
    pub fn weight_sum_error(&self) -> f32 {
        (self.weight_sum() - 1.0).abs()
    }

    /// Dominant semantic channel in canonical shader order.
    #[inline]
    pub fn dominant_channel(&self) -> SurfaceWeightChannel {
        dominant_channel_from_weights(self.weights())
    }

    /// Reconstruct a canonical, packed [`SurfaceMaterialSample`] via [`encode_surface`].
    pub fn to_surface_sample(&self) -> SurfaceMaterialSample {
        let mut sample = SurfaceMaterialSample {
            lithology: self.lithology,
            wetness: self.wetness,
            macro_slope_rad: self.macro_slope_rad,
            soil_depth_m: self.soil_depth_m,
            exposure: 0.0,
            curvature: 0.0,
            strata_phase: 0.0,
            weights: self.weights(),
            custom0: [0.0; 4],
            custom1: [0.0; 4],
        };
        let packed = encode_surface(&sample);
        sample.weights = packed.custom1;
        sample.custom0 = packed.custom0;
        sample.custom1 = packed.custom1;
        sample
    }

    /// Disambiguate `cobble_sand_snow` into `(w_snow, w_sand, w_cobble)` using the exact shader
    /// elevation, aspect, macro slope, and soil-depth selector (`seed_terrain_triplanar_pbr.gdshader:472-488`).
    pub fn disambiguate_special(
        &self,
        world_y_m: f32,
        face_normal: [f32; 3],
        alpine_snowline_m: f32,
    ) -> (f32, f32, f32) {
        let wn = sanitize_normal(face_normal);
        let y = if world_y_m.is_finite() { world_y_m } else { 0.0 };
        let snowline = if alpine_snowline_m.is_finite() {
            alpine_snowline_m
        } else {
            SurfaceSamplerConfig::default().alpine_snowline_m
        };
        let sem_macro_slope = (self.macro_slope_rad / MACRO_SLOPE_MAX_RAD).clamp(0.0, 1.0);
        let sem_soil_depth = (self.soil_depth_m / SOIL_DEPTH_MAX_M).clamp(0.0, 1.0);
        let north_aspect = (-wn[2]).clamp(0.0, 1.0);
        let eff_snowline = snowline - north_aspect * 24.0 + sem_macro_slope * 36.0;
        let snow_sel = smoothstep_f32(eff_snowline - 18.0, eff_snowline + 26.0, y)
            * smoothstep_f32(
                0.03,
                0.14,
                sem_soil_depth + smoothstep_f32(200.0, 240.0, y),
            );
        let snow_sel = snow_sel.clamp(0.0, 1.0);
        let sand_sel = (1.0 - smoothstep_f32(2.6, 7.2, y))
            * smoothstep_f32(0.10, 0.26, sem_soil_depth)
            * (1.0 - snow_sel);
        let cobble_sel = (1.0 - snow_sel - sand_sel).clamp(0.0, 1.0);
        (
            self.cobble_sand_snow * snow_sel,
            self.cobble_sand_snow * sand_sel,
            self.cobble_sand_snow * cobble_sel,
        )
    }

    /// Classify the dominant disambiguated sub-kind of `cobble_sand_snow`.
    pub fn classify_special(
        &self,
        world_y_m: f32,
        face_normal: [f32; 3],
        alpine_snowline_m: f32,
    ) -> SurfaceSpecialKind {
        let (w_snow, w_sand, w_cobble) =
            self.disambiguate_special(world_y_m, face_normal, alpine_snowline_m);
        if w_snow >= w_sand && w_snow >= w_cobble {
            SurfaceSpecialKind::AlpineSnow
        } else if w_sand >= w_cobble {
            SurfaceSpecialKind::CoastalSand
        } else {
            SurfaceSpecialKind::MasonryCobble
        }
    }
}

#[inline]
fn dominant_channel_from_weights(w: [f32; 4]) -> SurfaceWeightChannel {
    let mut best_idx = 0usize;
    let mut best_val = w[0];
    for (i, &val) in w.iter().enumerate().skip(1) {
        if val > best_val {
            best_val = val;
            best_idx = i;
        }
    }
    SurfaceWeightChannel::from_index(best_idx).unwrap_or(SurfaceWeightChannel::RockStrata)
}

#[inline]
fn normalize_signed_zero(v: f32) -> f32 {
    if v == 0.0 { 0.0 } else { v }
}

fn normalize_weights_with_diagnostics(raw: [f32; 4]) -> ([f32; 4], SurfaceSanitizeFlags) {
    let mut flags = SurfaceSanitizeFlags::NONE;
    let mut w = [0.0_f32; 4];
    let mut sum = 0.0_f64;
    for i in 0..4 {
        let v = raw[i];
        if !v.is_finite() {
            flags.insert(SurfaceSanitizeFlags::NON_FINITE_WEIGHT);
        } else if v < 0.0 {
            flags.insert(SurfaceSanitizeFlags::NEGATIVE_WEIGHT);
        } else if v > 0.0 {
            w[i] = v;
            sum += f64::from(v);
        }
    }
    if sum <= 1e-9 {
        flags.insert(SurfaceSanitizeFlags::FALLBACK_WEIGHTS_APPLIED);
        return (CANONICAL_FALLBACK_WEIGHTS, flags);
    }
    if (sum - 1.0).abs() >= f64::from(SURFACE_WEIGHT_SUM_TOLERANCE) {
        flags.insert(SurfaceSanitizeFlags::WEIGHTS_RENORMALIZED);
    }
    let inv = 1.0 / sum;
    let mut out = [0.0_f32; 4];
    let mut best_idx = 0usize;
    let mut best_val = -1.0_f32;
    let mut f32_sum = 0.0_f32;
    for i in 0..4 {
        let norm = normalize_signed_zero((f64::from(w[i]) * inv).clamp(0.0, 1.0) as f32);
        out[i] = norm;
        f32_sum += norm;
        if norm > best_val {
            best_val = norm;
            best_idx = i;
        }
    }
    // Absorb any 1-2 ULP rounding residual into the dominant channel so `sum == 1.0` tightly.
    let residual = 1.0_f32 - f32_sum;
    if residual.is_finite() {
        out[best_idx] = normalize_signed_zero((out[best_idx] + residual).clamp(0.0, 1.0));
    }
    (out, flags)
}

/// Strictly validate a [`SurfaceMaterialSample`] against v0.7.0 surface channel invariants,
/// rejecting any non-finite, negative, out-of-range scalar, negative/non-finite weight, or
/// zero-mass weight vector with [`SiteError`].
pub fn validate_surface_sample(sample: &SurfaceMaterialSample) -> Result<(), SiteError> {
    for (field, val) in [
        ("surface_sample.wetness", sample.wetness),
        ("surface_sample.macro_slope_rad", sample.macro_slope_rad),
        ("surface_sample.soil_depth_m", sample.soil_depth_m),
        ("surface_sample.exposure", sample.exposure),
        ("surface_sample.curvature", sample.curvature),
        ("surface_sample.strata_phase", sample.strata_phase),
    ] {
        if !val.is_finite() {
            return Err(SiteError::NonFiniteValue {
                field: field.to_string(),
            });
        }
    }
    if !(0.0..=1.0).contains(&sample.wetness) {
        return Err(SiteError::OutOfBounds {
            field: "surface_sample.wetness".to_string(),
            reason: format!("wetness {} must be within [0.0, 1.0]", sample.wetness),
        });
    }
    if sample.macro_slope_rad < 0.0 || sample.macro_slope_rad > MACRO_SLOPE_MAX_RAD + 1e-5 {
        return Err(SiteError::OutOfBounds {
            field: "surface_sample.macro_slope_rad".to_string(),
            reason: format!(
                "macro_slope_rad {} must be within [0.0, pi/2]",
                sample.macro_slope_rad
            ),
        });
    }
    if sample.soil_depth_m < 0.0 || sample.soil_depth_m > SOIL_DEPTH_MAX_M + 1e-5 {
        return Err(SiteError::OutOfBounds {
            field: "surface_sample.soil_depth_m".to_string(),
            reason: format!(
                "soil_depth_m {} must be within [0.0, {SOIL_DEPTH_MAX_M}]",
                sample.soil_depth_m
            ),
        });
    }
    if !(0.0..=1.0).contains(&sample.exposure) {
        return Err(SiteError::OutOfBounds {
            field: "surface_sample.exposure".to_string(),
            reason: format!("exposure {} must be within [0.0, 1.0]", sample.exposure),
        });
    }
    if !(-1.0..=1.0).contains(&sample.curvature) {
        return Err(SiteError::OutOfBounds {
            field: "surface_sample.curvature".to_string(),
            reason: format!("curvature {} must be within [-1.0, 1.0]", sample.curvature),
        });
    }
    if !(0.0..=1.0).contains(&sample.strata_phase) {
        return Err(SiteError::OutOfBounds {
            field: "surface_sample.strata_phase".to_string(),
            reason: format!(
                "strata_phase {} must be within [0.0, 1.0]",
                sample.strata_phase
            ),
        });
    }

    let mut sum = 0.0_f64;
    for (i, &w) in sample.weights.iter().enumerate() {
        if !w.is_finite() {
            return Err(SiteError::NonFiniteValue {
                field: format!("surface_sample.weights[{i}]"),
            });
        }
        if w < 0.0 {
            return Err(SiteError::OutOfBounds {
                field: format!("surface_sample.weights[{i}]"),
                reason: format!("weight {w} must be >= 0.0"),
            });
        }
        sum += f64::from(w);
    }
    if sum <= 1e-9 {
        return Err(SiteError::OutOfBounds {
            field: "surface_sample.weights".to_string(),
            reason: "weight vector must have strictly positive finite sum".to_string(),
        });
    }
    Ok(())
}

/// Strictly validate packed `(custom0, custom1)` GPU vertex attributes against v0.7.0 channel
/// bounds (`[0.0, 1.0]`) and weight-sum tolerance (`|sum(custom1) - 1.0| < 1e-5`).
pub fn validate_packed_channels(custom0: [f32; 4], custom1: [f32; 4]) -> Result<(), SiteError> {
    for (i, &v) in custom0.iter().enumerate() {
        if !v.is_finite() {
            return Err(SiteError::NonFiniteValue {
                field: format!("packed.custom0[{i}]"),
            });
        }
        if !(0.0..=1.0).contains(&v) {
            return Err(SiteError::OutOfBounds {
                field: format!("packed.custom0[{i}]"),
                reason: format!("custom0[{i}] = {v} must be within [0.0, 1.0]"),
            });
        }
    }
    let mut sum = 0.0_f64;
    for (i, &v) in custom1.iter().enumerate() {
        if !v.is_finite() {
            return Err(SiteError::NonFiniteValue {
                field: format!("packed.custom1[{i}]"),
            });
        }
        if !(0.0..=1.0).contains(&v) {
            return Err(SiteError::OutOfBounds {
                field: format!("packed.custom1[{i}]"),
                reason: format!("custom1[{i}] = {v} must be within [0.0, 1.0]"),
            });
        }
        sum += f64::from(v);
    }
    if (sum - 1.0).abs() >= f64::from(SURFACE_WEIGHT_SUM_TOLERANCE) {
        return Err(SiteError::OutOfBounds {
            field: "packed.custom1".to_string(),
            reason: format!(
                "custom1 weight sum {sum} deviates from 1.0 by >= {SURFACE_WEIGHT_SUM_TOLERANCE}"
            ),
        });
    }
    Ok(())
}

/// Single authoritative surface material channel encoder (`WP-070-H`).
///
/// Always encodes from the semantic attributes of `sample` into canonical shader order:
/// - `custom0 = [lithology_norm, wetness, macro_slope_norm, soil_depth_norm]` (all in `[0.0, 1.0]`)
/// - `custom1 = [grass_turf, rock_strata, damp_earth_moss, cobble_sand_snow]`
///   (all finite in `[0.0, 1.0]`, strictly summing to `1.0` with `|sum - 1.0| < 1e-5`)
///
/// Non-finite, negative, or out-of-range attributes never leak into GPU vertex buffers; they are
/// clamped or replaced with the documented bare-bedrock fallback (`[0.0, 1.0, 0.0, 0.0]`) and
/// recorded in [`PackedSurfaceChannels::status`] and [`PackedSurfaceChannels::sanitize_flags`].
pub fn encode_surface(sample: &SurfaceMaterialSample) -> PackedSurfaceChannels {
    let mut flags = SurfaceSanitizeFlags::NONE;

    let lithology_norm =
        normalize_signed_zero((f32::from(sample.lithology.as_u8()) / LITHOLOGY_MAX_CODE).clamp(0.0, 1.0));

    let wetness = if !sample.wetness.is_finite() {
        flags.insert(SurfaceSanitizeFlags::NON_FINITE_SCALAR);
        0.0
    } else if !(0.0..=1.0).contains(&sample.wetness) {
        flags.insert(SurfaceSanitizeFlags::OUT_OF_RANGE_SCALAR);
        normalize_signed_zero(sample.wetness.clamp(0.0, 1.0))
    } else {
        normalize_signed_zero(sample.wetness)
    };

    let slope_norm = if !sample.macro_slope_rad.is_finite() {
        flags.insert(SurfaceSanitizeFlags::NON_FINITE_SCALAR);
        0.0
    } else if sample.macro_slope_rad < 0.0 || sample.macro_slope_rad > MACRO_SLOPE_MAX_RAD + 1e-5 {
        flags.insert(SurfaceSanitizeFlags::OUT_OF_RANGE_SCALAR);
        normalize_signed_zero(
            (sample.macro_slope_rad.clamp(0.0, MACRO_SLOPE_MAX_RAD) / MACRO_SLOPE_MAX_RAD)
                .clamp(0.0, 1.0),
        )
    } else {
        normalize_signed_zero((sample.macro_slope_rad / MACRO_SLOPE_MAX_RAD).clamp(0.0, 1.0))
    };

    let soil_norm = if !sample.soil_depth_m.is_finite() {
        flags.insert(SurfaceSanitizeFlags::NON_FINITE_SCALAR);
        0.0
    } else if sample.soil_depth_m < 0.0 || sample.soil_depth_m > SOIL_DEPTH_MAX_M + 1e-5 {
        flags.insert(SurfaceSanitizeFlags::OUT_OF_RANGE_SCALAR);
        normalize_signed_zero(
            (sample.soil_depth_m.clamp(0.0, SOIL_DEPTH_MAX_M) / SOIL_DEPTH_MAX_M).clamp(0.0, 1.0),
        )
    } else {
        normalize_signed_zero((sample.soil_depth_m / SOIL_DEPTH_MAX_M).clamp(0.0, 1.0))
    };

    if !sample.exposure.is_finite()
        || !sample.curvature.is_finite()
        || !sample.strata_phase.is_finite()
    {
        flags.insert(SurfaceSanitizeFlags::NON_FINITE_AUXILIARY);
    }

    let (custom1, w_flags) = normalize_weights_with_diagnostics(sample.weights);
    flags.insert(w_flags);

    let status = if flags.contains(SurfaceSanitizeFlags::FALLBACK_WEIGHTS_APPLIED) {
        SurfaceEncodeStatus::FallbackBedrock
    } else if !flags.is_empty() {
        SurfaceEncodeStatus::Sanitized
    } else {
        SurfaceEncodeStatus::Clean
    };

    PackedSurfaceChannels {
        custom0: [lithology_norm, wetness, slope_norm, soil_norm],
        custom1,
        status,
        sanitize_flags: flags,
    }
}

/// Strict validating wrapper over [`encode_surface`] that rejects invalid / NaN / negative /
/// out-of-range attributes or zero-mass weight vectors with [`SiteError`].
pub fn try_encode_surface(
    sample: &SurfaceMaterialSample,
) -> Result<PackedSurfaceChannels, SiteError> {
    validate_surface_sample(sample)?;
    Ok(encode_surface(sample))
}

/// Decode GPU vertex attributes `(custom0, custom1)` into physical surface parameters and named
/// semantic weights matching `godot/shaders/seed_terrain_triplanar_pbr.gdshader:439-488`.
pub fn decode_surface(custom0: [f32; 4], custom1: [f32; 4]) -> DecodedSurfaceChannels {
    let lith_code = (clamp01(custom0[0]) * LITHOLOGY_MAX_CODE)
        .round()
        .clamp(0.0, LITHOLOGY_MAX_CODE) as u8;
    let lithology = LithologyId::from_u8(lith_code).unwrap_or(LithologyId::Limestone);
    let wetness = normalize_signed_zero(clamp01(custom0[1]));
    let macro_slope_rad = normalize_signed_zero(clamp01(custom0[2]) * MACRO_SLOPE_MAX_RAD);
    let soil_depth_m = normalize_signed_zero(clamp01(custom0[3]) * SOIL_DEPTH_MAX_M);
    let weights = normalize_weights_strict(custom1);
    DecodedSurfaceChannels {
        lithology,
        wetness,
        macro_slope_rad,
        soil_depth_m,
        grass_turf: weights[WEIGHT_GRASS_TURF],
        rock_strata: weights[WEIGHT_ROCK_STRATA],
        damp_earth_moss: weights[WEIGHT_DAMP_EARTH_MOSS],
        cobble_sand_snow: weights[WEIGHT_COBBLE_SAND_SNOW],
    }
}

/// Convenience decoder accepting a [`PackedSurfaceChannels`] directly.
#[inline]
pub fn decode_packed_surface(packed: &PackedSurfaceChannels) -> DecodedSurfaceChannels {
    decode_surface(packed.custom0, packed.custom1)
}

/// Route inherited or interpolated `(custom0, custom1)` vertex attributes back through
/// [`encode_surface`] so coarse, fallback, and refined meshes share identical sanitized encoding.
pub fn canonicalize_packed_channels(
    custom0: [f32; 4],
    custom1: [f32; 4],
) -> PackedSurfaceChannels {
    let mut pre_flags = SurfaceSanitizeFlags::NONE;
    let mut sanitize_c0 = |v: f32| -> f32 {
        if !v.is_finite() {
            pre_flags.insert(SurfaceSanitizeFlags::NON_FINITE_SCALAR);
            0.0
        } else if !(0.0..=1.0).contains(&v) {
            pre_flags.insert(SurfaceSanitizeFlags::OUT_OF_RANGE_CUSTOM0);
            normalize_signed_zero(v.clamp(0.0, 1.0))
        } else {
            normalize_signed_zero(v)
        }
    };

    let c0_lith = sanitize_c0(custom0[0]);
    let c0_wet = sanitize_c0(custom0[1]);
    let c0_slope = sanitize_c0(custom0[2]);
    let c0_soil = sanitize_c0(custom0[3]);

    let lith_code = (c0_lith * LITHOLOGY_MAX_CODE)
        .round()
        .clamp(0.0, LITHOLOGY_MAX_CODE) as u8;
    let lithology = LithologyId::from_u8(lith_code).unwrap_or(LithologyId::Limestone);

    let sample = SurfaceMaterialSample {
        lithology,
        wetness: c0_wet,
        macro_slope_rad: c0_slope * MACRO_SLOPE_MAX_RAD,
        soil_depth_m: c0_soil * SOIL_DEPTH_MAX_M,
        exposure: 0.0,
        curvature: 0.0,
        strata_phase: 0.0,
        weights: custom1,
        custom0: [0.0; 4],
        custom1: [0.0; 4],
    };

    let mut packed = encode_surface(&sample);
    packed.sanitize_flags.insert(pre_flags);
    if packed
        .sanitize_flags
        .contains(SurfaceSanitizeFlags::FALLBACK_WEIGHTS_APPLIED)
    {
        packed.status = SurfaceEncodeStatus::FallbackBedrock;
    } else if !packed.sanitize_flags.is_empty() {
        packed.status = SurfaceEncodeStatus::Sanitized;
    }
    packed
}

/// Synthesize a deterministic fallback [`SurfaceMaterialSample`] in canonical shader channel order
/// `[grass_turf, rock_strata, damp_earth_moss, cobble_sand_snow]` packed via [`encode_surface`].
///
/// Shared as the single fallback source of truth across `mesher::mesh_tile`,
/// `refined_surface::refine_surface`, and `stitch::stitch_lod_border`.
pub fn default_surface_sample(
    material: ReliefMaterialId,
    face_normal: [f32; 3],
    macro_slope_rad: f32,
) -> SurfaceMaterialSample {
    let normal = sanitize_normal(face_normal);
    let face_up = normal[1].clamp(-1.0, 1.0);
    let is_underside = face_up < -0.25;
    let is_steep_wall = face_up.abs() < 0.55;
    let base_slope = if macro_slope_rad.is_finite() {
        macro_slope_rad.clamp(0.0, MACRO_SLOPE_MAX_RAD)
    } else {
        0.0
    };
    let slope = if is_underside {
        base_slope.max(1.38).clamp(0.0, MACRO_SLOPE_MAX_RAD)
    } else if is_steep_wall {
        base_slope.max(1.22).clamp(0.0, MACRO_SLOPE_MAX_RAD)
    } else {
        base_slope
    };
    let is_steep_slope = slope >= CLIFF_SLOPE_EXPOSURE_DEG.to_radians();

    // Canonical weight channels: [grass_turf, rock_strata, damp_earth_moss, cobble_sand_snow].
    let (lithology, wetness, soil_depth_m, exposure, raw_weights) = match material {
        ReliefMaterialId::LIMESTONE => (
            LithologyId::Limestone,
            0.12,
            0.05,
            0.75,
            [0.0, 1.0, 0.0, 0.0],
        ),
        ReliefMaterialId::BASALT => (
            LithologyId::Basalt,
            0.15,
            0.02,
            0.85,
            [0.0, 1.0, 0.0, 0.0],
        ),
        ReliefMaterialId::GRANITE => (
            LithologyId::Granite,
            0.10,
            0.04,
            0.90,
            [0.0, 1.0, 0.0, 0.0],
        ),
        ReliefMaterialId::SHALE => (
            LithologyId::Shale,
            0.20,
            0.12,
            0.65,
            [0.0, 0.88, 0.12, 0.0],
        ),
        ReliefMaterialId::SANDSTONE => (
            LithologyId::Sandstone,
            0.08,
            0.08,
            0.75,
            [0.0, 0.94, 0.06, 0.0],
        ),
        ReliefMaterialId::SCREE => (
            LithologyId::Scree,
            0.12,
            0.18,
            0.70,
            [0.0, 0.86, 0.14, 0.0],
        ),
        ReliefMaterialId::MOSSY_ROCK => (
            LithologyId::Limestone,
            0.55,
            0.25,
            0.35,
            [0.0, 0.58, 0.42, 0.0],
        ),
        ReliefMaterialId::WET_ROCK => (
            LithologyId::CoastalCliff,
            0.88,
            0.02,
            0.80,
            [0.0, 0.78, 0.22, 0.0],
        ),
        ReliefMaterialId::FOREST_DUFF => {
            if is_steep_wall || is_underside || is_steep_slope {
                (
                    LithologyId::Limestone,
                    0.30,
                    0.15,
                    0.50,
                    [0.0, 0.78, 0.22, 0.0],
                )
            } else {
                (
                    LithologyId::Alluvium,
                    0.42,
                    1.15,
                    0.15,
                    [0.18, 0.08, 0.74, 0.0],
                )
            }
        }
        ReliefMaterialId::GRASS_MEADOW | ReliefMaterialId::FOLIAGE => {
            if is_steep_wall || is_underside || is_steep_slope {
                // Expose stratified cliff rock on vertical walls, undersides, and steep cliffs.
                (
                    LithologyId::Limestone,
                    0.18,
                    0.08,
                    0.65,
                    [0.0, 0.90, 0.10, 0.0],
                )
            } else {
                (
                    LithologyId::Alluvium,
                    0.30,
                    0.95,
                    0.20,
                    [0.85, 0.05, 0.10, 0.0],
                )
            }
        }
        ReliefMaterialId::SOIL => {
            if is_steep_wall || is_underside || is_steep_slope {
                (
                    LithologyId::Shale,
                    0.25,
                    0.20,
                    0.55,
                    [0.0, 0.74, 0.26, 0.0],
                )
            } else {
                (
                    LithologyId::Alluvium,
                    0.35,
                    1.30,
                    0.20,
                    [0.16, 0.14, 0.70, 0.0],
                )
            }
        }
        ReliefMaterialId::ALLUVIAL_SILT => (
            LithologyId::Alluvium,
            0.62,
            0.95,
            0.25,
            [0.0, 0.18, 0.68, 0.14],
        ),
        ReliefMaterialId::SAND => (
            LithologyId::Alluvium,
            0.32,
            0.85,
            0.30,
            [0.0, 0.10, 0.08, 0.82],
        ),
        ReliefMaterialId::SNOW | ReliefMaterialId::ICE => {
            if is_steep_wall || is_underside {
                (
                    LithologyId::Granite,
                    0.22,
                    0.35,
                    0.90,
                    [0.0, 0.78, 0.0, 0.22],
                )
            } else {
                // Non-zero snowpack depth distinguishes snow from zero-soil masonry in shader.
                (
                    LithologyId::Granite,
                    0.22,
                    0.80,
                    0.90,
                    [0.0, 0.12, 0.0, 0.88],
                )
            }
        }
        ReliefMaterialId::COBBLE
        | ReliefMaterialId::ASHLAR
        | ReliefMaterialId::RETAINING_MASONRY
        | ReliefMaterialId::BRIDGE_MASONRY
        | ReliefMaterialId::PLINTH_MASONRY
        | ReliefMaterialId::PLASTER
        | ReliefMaterialId::TIMBER
        | ReliefMaterialId::TILE => (
            LithologyId::Limestone,
            0.10,
            0.0,
            0.45,
            [0.0, 0.10, 0.04, 0.86],
        ),
        ReliefMaterialId::WATER_CHANNEL_STONE => (
            LithologyId::Basalt,
            0.74,
            0.0,
            0.40,
            [0.0, 0.10, 0.18, 0.72],
        ),
        _ => (
            LithologyId::Limestone,
            0.15,
            0.08,
            0.60,
            [0.0, 1.0, 0.0, 0.0],
        ),
    };

    let mut sample = SurfaceMaterialSample {
        lithology,
        wetness,
        macro_slope_rad: slope,
        soil_depth_m,
        exposure,
        curvature: 0.0,
        strata_phase: 0.0,
        weights: raw_weights,
        custom0: [0.0; 4],
        custom1: [0.0; 4],
    };
    let packed = encode_surface(&sample);
    sample.weights = packed.custom1;
    sample.custom0 = packed.custom0;
    sample.custom1 = packed.custom1;
    sample
}

/// Synthesize a canonical [`SurfaceMaterialSample`] from a v0.7 [`SurfaceClass`] (aligned with
/// `site_contract.rs`).
#[inline]
pub fn surface_sample_from_class(
    class: SurfaceClass,
    face_normal: [f32; 3],
    macro_slope_rad: f32,
) -> SurfaceMaterialSample {
    default_surface_sample(class.to_relief_material(), face_normal, macro_slope_rad)
}

/// Convert a validated v0.7 [`GroundCover`] environmental surface record (`site_contract.rs`,
/// Astra Plan Section 5.4) into a canonical [`SurfaceMaterialSample`] encoded through
/// [`encode_surface`].
pub fn surface_sample_from_ground_cover(
    cover: &GroundCover,
    face_normal: [f32; 3],
    macro_slope_rad: f32,
) -> Result<SurfaceMaterialSample, SiteError> {
    cover.validate()?;
    if !macro_slope_rad.is_finite() {
        return Err(SiteError::NonFiniteValue {
            field: "ground_cover.macro_slope_rad".to_string(),
        });
    }
    if macro_slope_rad < 0.0 || macro_slope_rad > MACRO_SLOPE_MAX_RAD + 1e-5 {
        return Err(SiteError::OutOfBounds {
            field: "ground_cover.macro_slope_rad".to_string(),
            reason: format!("macro_slope_rad {macro_slope_rad} must be within [0.0, pi/2]"),
        });
    }
    let lithology = LithologyId::from_u8(cover.substrate).ok_or_else(|| SiteError::OutOfBounds {
        field: "ground_cover.substrate".to_string(),
        reason: format!("substrate code {} is not a valid LithologyId (0..=7)", cover.substrate),
    })?;

    let normal = sanitize_normal(face_normal);
    let is_underside = normal[1] < -0.25;
    let is_vertical_wall = normal[1].abs() < 0.55;
    let eff_slope = if is_underside {
        macro_slope_rad.max(1.38).clamp(0.0, MACRO_SLOPE_MAX_RAD)
    } else if is_vertical_wall {
        macro_slope_rad.max(1.22).clamp(0.0, MACRO_SLOPE_MAX_RAD)
    } else {
        macro_slope_rad.clamp(0.0, MACRO_SLOPE_MAX_RAD)
    };
    let is_steep =
        is_underside || is_vertical_wall || eff_slope >= CLIFF_SLOPE_EXPOSURE_DEG.to_radians();

    let wetness = (cover.runoff * 0.85 + cover.moss * 0.25).clamp(0.0, 1.0);
    let special_w = cover.paving.max(cover.snow).clamp(0.0, 1.0);
    let paving_dominant = cover.paving > cover.snow && cover.paving >= 0.45;
    let soil_depth_m = if paving_dominant {
        0.0
    } else if cover.snow >= 0.45 {
        (0.40 + 0.65 * cover.snow).clamp(0.25, SOIL_DEPTH_MAX_M)
    } else {
        (cover.soil * 1.60 + cover.moss * 0.25).clamp(0.0, SOIL_DEPTH_MAX_M)
            * if is_steep { 0.08 } else { 1.0 }
    };

    let damp_earth_w = (cover.soil * 0.45 + cover.moss * 0.95 + cover.runoff * 0.20)
        * (1.0 - special_w * 0.75);
    let rock_w = (cover.gravel * 0.85
        + cover.wear * 0.35
        + if is_steep { 0.85 } else { 0.15 })
        * (1.0 - special_w * 0.70);
    let grass_w = if is_steep || paving_dominant {
        0.0
    } else {
        ((1.0 - special_w - cover.gravel * 0.80 - cover.wear * 0.65).max(0.0))
            * smoothstep_f32(0.08, 0.35, soil_depth_m)
            * (1.0 - smoothstep_f32(0.55, 0.95, cover.soil) * 0.75)
            * (1.0 - cover.moss * 0.85)
    };

    let mut sample = SurfaceMaterialSample {
        lithology,
        wetness,
        macro_slope_rad: eff_slope,
        soil_depth_m,
        exposure: if is_steep { 0.80 } else { (0.25 + 0.55 * cover.wear).clamp(0.0, 1.0) },
        curvature: 0.0,
        strata_phase: 0.0,
        weights: [grass_w, rock_w, damp_earth_w, special_w],
        custom0: [0.0; 4],
        custom1: [0.0; 4],
    };
    let packed = encode_surface(&sample);
    sample.weights = packed.custom1;
    sample.custom0 = packed.custom0;
    sample.custom1 = packed.custom1;
    Ok(sample)
}

/// Validate and pack a v0.7 [`GroundCover`] directly into [`PackedSurfaceChannels`] via
/// [`encode_surface`].
pub fn encode_ground_cover(
    cover: &GroundCover,
    face_normal: [f32; 3],
    macro_slope_rad: f32,
) -> Result<PackedSurfaceChannels, SiteError> {
    let sample = surface_sample_from_ground_cover(cover, face_normal, macro_slope_rad)?;
    Ok(encode_surface(&sample))
}

// ---------------------------------------------------------------------------
// Configuration & Channel Packing Helpers
// ---------------------------------------------------------------------------

/// Tunable geological surface material thresholds (defaults match v0.5.0 Section 3.4).
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct SurfaceSamplerConfig {
    /// Sea-level tidal/wave splash upper bound in meters.
    pub coastal_splash_top_m: f32,
    /// Extra coastal wave-spray reach on exposed `CoastalCliff` headlands in meters.
    pub coastal_cliff_spray_top_m: f32,
    /// Base alpine snowline elevation in meters (lowered on north-facing slopes `-Z`).
    pub alpine_snowline_m: f32,
    /// Snowline lowering in meters on full north-facing aspects (`face_normal.z = -1`).
    pub north_aspect_snow_shift_m: f32,
    /// Macro slope in degrees where grass begins thinning toward exposed rock.
    pub grass_thin_start_deg: f32,
    /// Macro slope in degrees where grass is completely shed in favor of cliff rock.
    pub grass_shed_end_deg: f32,
    /// `cliff_mask` value where cliff-rock grass suppression begins.
    pub cliff_mask_suppress_start: f32,
    /// `cliff_mask` value where cliff-rock grass suppression reaches 100%.
    pub cliff_mask_suppress_end: f32,
}

impl Default for SurfaceSamplerConfig {
    fn default() -> Self {
        Self {
            coastal_splash_top_m: 4.5,
            coastal_cliff_spray_top_m: 8.5,
            alpine_snowline_m: 178.0,
            north_aspect_snow_shift_m: 26.0,
            grass_thin_start_deg: 24.0,
            grass_shed_end_deg: 40.0,
            cliff_mask_suppress_start: 0.28,
            cliff_mask_suppress_end: 0.45,
        }
    }
}

/// Strictly normalize 4 surface material weights so every channel is finite, `>= 0.0`,
/// and `|sum - 1.0| < 1e-6` (well inside the `1e-5` contract tolerance).
#[inline]
pub fn normalize_weights_strict(raw: [f32; 4]) -> [f32; 4] {
    normalize_weights_with_diagnostics(raw).0
}

/// Pack geological surface attributes into shader-ready `(custom0, custom1)` via the single
/// authoritative [`encode_surface`] constructor:
/// - `custom0 = [lithology_norm, wetness, macro_slope_norm, soil_depth_norm]`
/// - `custom1 = [grass_turf, rock_strata, damp_earth_moss, cobble_sand_snow]`
#[inline]
pub fn pack_custom_channels(
    lithology: LithologyId,
    wetness: f32,
    macro_slope_rad: f32,
    soil_depth_m: f32,
    weights: [f32; 4],
) -> ([f32; 4], [f32; 4]) {
    let sample = SurfaceMaterialSample {
        lithology,
        wetness,
        macro_slope_rad,
        soil_depth_m,
        exposure: 0.0,
        curvature: 0.0,
        strata_phase: 0.0,
        weights,
        custom0: [0.0; 4],
        custom1: [0.0; 4],
    };
    encode_surface(&sample).as_tuple()
}

// ---------------------------------------------------------------------------
// Primary Surface Sampler Entry Points
// ---------------------------------------------------------------------------

/// Sample physically grounded geological lithology, wetness, multi-scale macro slope,
/// soil depth, strata phase, and 4 normalized surface material weights
/// (`[grass_turf, rock_strata, damp_earth_moss, cobble_sand_snow]`) packed into
/// `custom0`/`custom1`.
pub fn sample_surface(
    x: f64,
    y: f64,
    z: f64,
    base_mat: ReliefMaterialId,
    macro_sample: &MacroSample,
    basin_wetness: f32,
    face_normal: [f32; 3],
) -> SurfaceMaterialSample {
    sample_surface_with_config(
        x,
        y,
        z,
        base_mat,
        macro_sample,
        basin_wetness,
        face_normal,
        &SurfaceSamplerConfig::default(),
    )
}

/// Variant of [`sample_surface`] accepting an explicit [`SurfaceSamplerConfig`].
#[allow(clippy::too_many_arguments)]
pub fn sample_surface_with_config(
    x: f64,
    y: f64,
    z: f64,
    base_mat: ReliefMaterialId,
    macro_sample: &MacroSample,
    basin_wetness: f32,
    face_normal: [f32; 3],
    cfg: &SurfaceSamplerConfig,
) -> SurfaceMaterialSample {
    // 1. Sanitize all floating-point inputs so NaN/Inf never leak into GPU vertex attributes.
    let sx = if x.is_finite() { x } else { 0.0 };
    let sy = if y.is_finite() { y } else { 0.0 };
    let sz = if z.is_finite() { z } else { 0.0 };
    let y_f32 = sy as f32;

    let normal = sanitize_normal(face_normal);
    let face_up = normal[1].clamp(-1.0, 1.0);
    let is_underside = face_up < -0.25;
    let is_vertical_wall = face_up.abs() < 0.55;
    let face_angle_rad = if face_up < 0.0 {
        FRAC_PI_2
    } else {
        face_up.acos().clamp(0.0, FRAC_PI_2)
    };

    // MacroSample slopes are dimensionless rise/run gradients (`tan(theta)` per orography.rs).
    let slope_2m_grad = finite_nonneg(macro_sample.slope_2m);
    let slope_6m_grad = finite_nonneg(macro_sample.slope_6m);
    let angle_2m_rad = slope_2m_grad.atan();
    let angle_6m_rad = slope_6m_grad.atan();
    let regional_macro_rad = angle_6m_rad.max(angle_2m_rad * 0.90).clamp(0.0, FRAC_PI_2);

    let cliff_mask = clamp01(macro_sample.cliff_mask);
    let ridge_weight = clamp01(macro_sample.ridge_weight);
    let macro_wetness = clamp01(macro_sample.wetness);
    let basin_wet = clamp01(basin_wetness);
    let fault_offset = if macro_sample.fault_offset.is_finite() {
        macro_sample.fault_offset
    } else {
        0.0
    };
    let macro_elev = if macro_sample.elevation.is_finite() {
        macro_sample.elevation
    } else {
        sy
    };

    // True multi-scale effective slope:
    // - On horizontal 1 m voxel ledges (`face_normal = [0, 1, 0]`), keeps full regional macro slope!
    // - On vertical walls and undersides, escalates to true cliff inclination.
    let macro_slope_rad = if is_underside {
        regional_macro_rad.max(1.38).clamp(0.0, FRAC_PI_2)
    } else if is_vertical_wall {
        regional_macro_rad
            .max(face_angle_rad * 0.88)
            .clamp(0.0, FRAC_PI_2)
    } else {
        regional_macro_rad
            .max(face_angle_rad * 0.75)
            .clamp(0.0, FRAC_PI_2)
    };

    // 2. Multi-scale convexity (curvature proxy) & weathering exposure (Spec Section 3.4).
    let slope_break = (slope_2m_grad - slope_6m_grad).clamp(-1.5, 1.5);
    let micro_var = deterministic_micro_hash(sx, sz);
    let curvature = (slope_break * 0.55
        + (ridge_weight - 0.42) * 0.80
        + cliff_mask * 0.25
        + (micro_var - 0.5) * 0.16)
        .clamp(-1.0, 1.0);
    let c_plus = curvature.max(0.0);
    let c_minus = (-curvature).max(0.0);

    let elev_exposure = smoothstep_f32(36.0, 260.0, y_f32);
    let exposure = (0.16
        + 0.34 * ridge_weight
        + 0.36 * cliff_mask
        + 0.24 * elev_exposure
        + 0.14 * c_plus
        - if is_underside { 0.35 } else { 0.0 })
    .clamp(0.0, 1.0);

    // 3. Resolve physically grounded lithology from macro geology, explicit base material,
    //    and authored world-atlas regional biome belts (strictly zero effect inside Greyharbor core).
    let atlas_inf = atlas::influence(sx, sz);
    let outer_biome_active = atlas_inf.envelope() > 0.0 || y_f32 >= cfg.alpine_snowline_m;
    let atlas_bw = atlas_inf.belt_biome_weights();
    let atlas_canyon_w = atlas_bw[MultiBiomeId::TerracottaCanyon.code() as usize] as f32;
    let is_volcanic_zone = crate::settlements::placement::is_volcanic_basalt_gorge_zone(sx, sz);
    let atlas_basalt_w = if is_volcanic_zone {
        (atlas_bw[MultiBiomeId::BasaltGorge.code() as usize] as f32).max(1.0)
    } else {
        atlas_bw[MultiBiomeId::BasaltGorge.code() as usize] as f32
    };
    let atlas_marsh_w = atlas_bw[MultiBiomeId::MarshFen.code() as usize] as f32;
    let atlas_alpine_w = atlas_bw[MultiBiomeId::AlpineSnowpeak.code() as usize] as f32;

    let is_masonry = is_masonry_material(base_mat);
    let mut lithology = resolve_lithology(
        base_mat,
        macro_sample.lithology,
        y_f32,
        angle_6m_rad,
        cliff_mask,
        basin_wet,
    );
    if !is_masonry
        && !matches!(
            base_mat,
            ReliefMaterialId::SNOW | ReliefMaterialId::ICE | ReliefMaterialId::SAND
        )
    {
        if is_volcanic_zone {
            // Canonical volcanic basalt gorge & copper_uplands SSOT: enforce dark volcanic Basalt
            // even on explicit rock materials (e.g. STONE/LIMESTONE/SANDSTONE/GRANITE/SCREE) so
            // outcrops and cliff ledges never downgrade lithology away from Basalt inside the zone.
            lithology = LithologyId::Basalt;
        } else if !is_explicit_rock_material(base_mat) {
            if atlas_basalt_w >= 0.35 {
                lithology = LithologyId::Basalt;
            } else if atlas_canyon_w >= 0.35 {
                lithology = LithologyId::Sandstone;
            } else if atlas_marsh_w >= 0.30
                && cliff_mask < CLIFF_MASK_EXPOSURE_THRESHOLD
                && angle_6m_rad < CLIFF_SLOPE_EXPOSURE_DEG.to_radians()
            {
                lithology = LithologyId::Alluvium;
            } else if atlas_alpine_w >= 0.45 && y_f32 >= cfg.alpine_snowline_m - 12.0 {
                lithology = LithologyId::Granite;
            }
        }
    }

    // 4. Physically grounded wetness: macro + fluvial basin + coastal tide/spray + overhang seepage
    //    + regional biome moisture (arid terracotta/volcanic stay dry; marsh fen stays moist bog).
    let tide_splash = 1.0 - smoothstep_f32(-0.5, cfg.coastal_splash_top_m, y_f32);
    let cliff_spray = if lithology == LithologyId::CoastalCliff {
        (1.0 - smoothstep_f32(0.5, cfg.coastal_cliff_spray_top_m, y_f32)) * 0.68
    } else {
        0.0
    };
    let overhang_seepage = if is_underside {
        (0.32 + 0.46 * macro_wetness.max(basin_wet) + 0.12 * cliff_mask).clamp(0.0, 0.94)
    } else {
        0.0
    };
    let mat_wet_floor = match base_mat {
        ReliefMaterialId::WET_ROCK => 0.86,
        ReliefMaterialId::WATER_CHANNEL_STONE => 0.74,
        ReliefMaterialId::MOSSY_ROCK => 0.54,
        ReliefMaterialId::ALLUVIAL_SILT => 0.58,
        ReliefMaterialId::ICE => 0.40,
        _ => 0.0,
    };
    let marsh_wet_floor = if !is_masonry && !is_underside && atlas_marsh_w >= 0.30 && y_f32 < 65.0 {
        (0.64 + 0.28 * atlas_marsh_w).clamp(0.0, 0.94)
    } else {
        0.0
    };

    // Sunny steep upper cliffs gently shed ambient climate moisture, while fluvial runoff,
    // tidal wave splash, and arch/cave seepage always keep rock surfaces wet.
    let ambient_drain = if y_f32 > 10.0 && !is_underside {
        smoothstep_f32(32.0_f32.to_radians(), 62.0_f32.to_radians(), macro_slope_rad) * 0.22
    } else {
        0.0
    };
    let arid_ambient_scale = if outer_biome_active
        && !is_masonry
        && (is_volcanic_zone || lithology == LithologyId::Basalt || atlas_basalt_w >= 0.35)
    {
        0.48
    } else if outer_biome_active
        && !is_masonry
        && (lithology == LithologyId::Sandstone || atlas_canyon_w >= 0.35)
    {
        0.38
    } else {
        1.0
    };
    let ambient_wet = ((macro_wetness - ambient_drain).max(0.0)) * arid_ambient_scale;
    let direct_wet = basin_wet
        .max(tide_splash)
        .max(cliff_spray)
        .max(overhang_seepage)
        .max(mat_wet_floor)
        .max(marsh_wet_floor);
    // Small additive synergy when macro humidity reinforces fluvial riparian flow.
    let wetness = (ambient_wet.max(direct_wet) + 0.14 * ambient_wet * basin_wet).clamp(0.0, 1.0);

    // 5. Physically grounded soil depth in meters (`[0.0, 2.0]`):
    //    Deep in gentle valleys & alluvial benches, near-zero on steep cliffs, ridges, walls, masonry.
    let slope_retain = 1.0
        - smoothstep_f32(
            18.0_f32.to_radians(),
            39.0_f32.to_radians(),
            regional_macro_rad,
        );
    let cliff_retain = 1.0 - smoothstep_f32(0.24, 0.52, cliff_mask);
    let ridge_retain = (1.0 - 0.50 * ridge_weight - 0.35 * c_plus).clamp(0.10, 1.0);
    let treeline_retain = 1.0 - 0.86 * smoothstep_f32(115.0, 235.0, y_f32);
    let valley_deposition = (c_minus * 0.42 + basin_wet * 0.32) * slope_retain * cliff_retain;
    let lith_soil_mult = lithology_soil_weathering_factor(lithology);

    let mut soil_depth_m = if is_masonry {
        0.0
    } else if matches!(base_mat, ReliefMaterialId::SNOW | ReliefMaterialId::ICE) {
        // Non-zero snowpack depth distinguishes snow from zero-soil masonry in the shader.
        (0.35 + 0.65 * slope_retain * cliff_retain).clamp(0.20, 1.25)
    } else if base_mat == ReliefMaterialId::SAND {
        (0.45 + 0.70 * slope_retain).clamp(0.30, 1.35)
    } else {
        let base_soil = (1.28 * slope_retain * cliff_retain * ridge_retain * treeline_retain
            + valley_deposition)
            * lith_soil_mult;
        let mat_scale = match base_mat {
            ReliefMaterialId::SOIL | ReliefMaterialId::FOREST_DUFF => 1.15,
            ReliefMaterialId::ALLUVIAL_SILT => 1.10,
            ReliefMaterialId::GRASS_MEADOW | ReliefMaterialId::FOLIAGE => 1.0,
            ReliefMaterialId::MOSSY_ROCK => 0.28,
            ReliefMaterialId::SCREE => 0.22,
            ReliefMaterialId::LIMESTONE
            | ReliefMaterialId::BASALT
            | ReliefMaterialId::GRANITE
            | ReliefMaterialId::SHALE
            | ReliefMaterialId::SANDSTONE
            | ReliefMaterialId::WET_ROCK
            | ReliefMaterialId::STONE => 0.10,
            _ => 0.65,
        };
        let wall_atten = if is_underside || is_vertical_wall {
            0.03
        } else {
            1.0
        };
        (base_soil * mat_scale * wall_atten).clamp(0.0, SOIL_DEPTH_MAX_M)
    };

    // Hard cliff-zone soil stripping even on flat 1 m voxel ledges.
    let cliff_zone_strip = smoothstep_f32(
        cfg.grass_thin_start_deg.to_radians(),
        cfg.grass_shed_end_deg.to_radians(),
        regional_macro_rad,
    )
    .max(smoothstep_f32(
        cfg.cliff_mask_suppress_start,
        cfg.cliff_mask_suppress_end,
        cliff_mask,
    ));
    if !is_masonry && !matches!(base_mat, ReliefMaterialId::SNOW | ReliefMaterialId::ICE) {
        soil_depth_m *= 1.0 - 0.94 * cliff_zone_strip;
    }
    // Preserve positive alpine snowpack depth above the snowline so shader disambiguation
    // always resolves `AlpineSnow` (never zero-soil masonry cobble) on snowfields!
    if outer_biome_active
        && !is_masonry
        && !is_underside
        && !is_vertical_wall
        && lithology != LithologyId::Basalt
    {
        let north_aspect = (-normal[2]).clamp(0.0, 1.0);
        let eff_snowline = cfg.alpine_snowline_m
            - north_aspect * cfg.north_aspect_snow_shift_m
            + (regional_macro_rad / FRAC_PI_2) * 42.0;
        let snow_slope_hold =
            1.0 - smoothstep_f32(36.0_f32.to_radians(), 54.0_f32.to_radians(), regional_macro_rad);
        let snowpack_w = smoothstep_f32(eff_snowline - 18.0, eff_snowline + 26.0, y_f32)
            * snow_slope_hold
            * smoothstep_f32(0.35, 0.72, face_up);
        if snowpack_w > 0.15 {
            let snowpack_depth = (0.35 + 0.55 * snowpack_w).clamp(0.30, 1.25);
            soil_depth_m = soil_depth_m.max(snowpack_depth);
        }
    }
    soil_depth_m = soil_depth_m.clamp(0.0, SOIL_DEPTH_MAX_M);

    // 6. Strata phase in `[0.0, 1.0)` aligned with lithology bedding thickness & fault offset.
    let bed_t = f64::from(lithology.default_strata_thickness_m()).clamp(1.5, 5.0);
    let dip_m = 0.024 * sx + 0.016 * sz - f64::from(fault_offset);
    let q_bed = (sy - dip_m) / bed_t;
    let y_strata_phase = (q_bed - q_bed.floor()).clamp(0.0, 1.0 - f64::EPSILON) as f32;
    let strata_phase = if (sy - macro_elev).abs() > 0.75 || is_vertical_wall || is_underside {
        y_strata_phase
    } else if macro_sample.strata_phase.is_finite() {
        macro_sample.strata_phase.clamp(0.0, 1.0)
    } else {
        y_strata_phase
    };

    // 7. Compute 4 normalized surface material weights:
    //    `[grass_turf, rock_strata, damp_earth_moss, cobble_sand_snow]`
    let raw_weights = compute_semantic_weights(
        base_mat,
        lithology,
        macro_sample.boundary_mode,
        y_f32,
        normal,
        regional_macro_rad,
        macro_slope_rad,
        cliff_mask,
        cliff_zone_strip,
        c_plus,
        exposure,
        soil_depth_m,
        wetness,
        basin_wet,
        micro_var,
        atlas_canyon_w,
        atlas_basalt_w,
        atlas_marsh_w,
        atlas_alpine_w,
        outer_biome_active,
        cfg,
    );

    let (custom0, custom1) =
        pack_custom_channels(lithology, wetness, macro_slope_rad, soil_depth_m, raw_weights);

    SurfaceMaterialSample {
        lithology,
        wetness,
        macro_slope_rad,
        soil_depth_m,
        exposure,
        curvature,
        strata_phase,
        weights: custom1,
        custom0,
        custom1,
    }
}

/// Unified v0.6.0 geological surface sample pairing shader-ready [`SurfaceMaterialSample`]
/// (`CUSTOM0`/`CUSTOM1`) with exact bedding-plane normal, conjugate fracture joint directions,
/// crevice/seam masks, and talus apron state driven by the shared [`RockFormationField`].
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
pub struct GeologicalSurfaceSample {
    pub surface: SurfaceMaterialSample,
    pub formation_id: Option<u64>,
    pub formation_weight: f32,
    /// Unit bedding-plane normal aligned with physical rock ledges (`<= 10 deg` deviation).
    pub bedding_normal: [f32; 3],
    /// Conjugate fracture joint plane unit normals in Godot world space.
    pub joint_directions: [[f32; 3]; 2],
    /// Stratum thickness / bedding interval in meters.
    pub bed_thickness_m: f32,
    /// Recessed bedding-plane parting mask in `[0.0, 1.0]`.
    pub bedding_seam_mask: f32,
    /// Conjugate fracture joint crack mask in `[0.0, 1.0]`.
    pub joint_fracture_mask: f32,
    /// Combined strata-seam, joint, and Tier-3 notch crevice mask in `[0.0, 1.0]`.
    pub notch_crevice_mask: f32,
    /// Talus/scree repose apron mask in `[0.0, 1.0]`.
    pub talus_mask: f32,
    /// Weathering/erosion intensity in `[0.0, 1.0]`.
    pub erosion_strength: f32,
}

/// Sample v0.6 geological surface attributes + material weights backed by a shared
/// [`RockFormationField`].
///
/// When `rock_formations` is `None` or `(x, z)` lies outside all authored rock formations,
/// `surface` is bit-exact identical to [`sample_surface_with_config`].
#[allow(clippy::too_many_arguments)]
pub fn sample_surface_geological(
    x: f64,
    y: f64,
    z: f64,
    base_mat: ReliefMaterialId,
    macro_sample: &MacroSample,
    basin_wetness: f32,
    face_normal: [f32; 3],
    cfg: &SurfaceSamplerConfig,
    rock_formations: Option<&RockFormationField>,
) -> GeologicalSurfaceSample {
    let base_surface = sample_surface_with_config(
        x,
        y,
        z,
        base_mat,
        macro_sample,
        basin_wetness,
        face_normal,
        cfg,
    );

    // Default v0.5 regional bedding normal matching `dip_m = 0.024 * x + 0.016 * z`.
    let default_bedding_n = sanitize_normal([-0.024, 1.0, -0.016]);
    let default_joints = [[1.0_f32, 0.0, 0.0], [0.0, 0.0, 1.0]];
    let default_bed_t = base_surface.lithology.default_strata_thickness_m();

    let Some(rf_field) = rock_formations else {
        return GeologicalSurfaceSample {
            surface: base_surface,
            formation_id: None,
            formation_weight: 0.0,
            bedding_normal: default_bedding_n,
            joint_directions: default_joints,
            bed_thickness_m: default_bed_t,
            bedding_seam_mask: 0.0,
            joint_fracture_mask: 0.0,
            notch_crevice_mask: 0.0,
            talus_mask: 0.0,
            erosion_strength: 0.0,
        };
    };

    let sx = if x.is_finite() { x } else { 0.0 };
    let sy = if y.is_finite() { y } else { 0.0 };
    let sz = if z.is_finite() { z } else { 0.0 };

    // Respect zero-mutation ProtectedVolume locks carried by the RockFormationField.
    if rf_field
        .protected_volumes()
        .iter()
        .any(|v| v.contains_point(sx, sy, sz) || v.geometry.contains_xz(sx, sz, v.clearance_m.max(0.0)))
    {
        return GeologicalSurfaceSample {
            surface: base_surface,
            formation_id: None,
            formation_weight: 0.0,
            bedding_normal: default_bedding_n,
            joint_directions: default_joints,
            bed_thickness_m: default_bed_t,
            bedding_seam_mask: 0.0,
            joint_fracture_mask: 0.0,
            notch_crevice_mask: 0.0,
            talus_mask: 0.0,
            erosion_strength: 0.0,
        };
    }

    let fault_offset = if macro_sample.fault_offset.is_finite() {
        f64::from(macro_sample.fault_offset)
    } else {
        0.0
    };
    let slope_grad = f64::from(finite_nonneg(macro_sample.slope_6m).max(finite_nonneg(macro_sample.slope_2m) * 0.90));
    let cliff_mask = clamp01(macro_sample.cliff_mask);

    let Some(rf) = rf_field.sample_3d(sx, sy, sz, fault_offset, slope_grad, f64::from(cliff_mask)) else {
        return GeologicalSurfaceSample {
            surface: base_surface,
            formation_id: None,
            formation_weight: 0.0,
            bedding_normal: default_bedding_n,
            joint_directions: default_joints,
            bed_thickness_m: default_bed_t,
            bedding_seam_mask: 0.0,
            joint_fracture_mask: 0.0,
            notch_crevice_mask: 0.0,
            talus_mask: 0.0,
            erosion_strength: 0.0,
        };
    };

    let w = rf.formation_weight.clamp(0.0, 1.0);
    let blended_bedding_n = sanitize_normal([
        default_bedding_n[0] * (1.0 - w) + rf.bedding_normal[0] * w,
        default_bedding_n[1] * (1.0 - w) + rf.bedding_normal[1] * w,
        default_bedding_n[2] * (1.0 - w) + rf.bedding_normal[2] * w,
    ]);
    let crevice = rf.notch_crevice_mask();

    let mut surf = base_surface;
    // Align strata phase directly to the shared RockFormation bedding coordinate b(p).
    if w >= 0.5 {
        surf.strata_phase = rf.bedding_phase.clamp(0.0, 1.0);
    }

    let normal = sanitize_normal(face_normal);
    let face_up = normal[1].clamp(-1.0, 1.0);
    let is_underside = face_up < -0.25;
    let is_vertical_wall = face_up.abs() < 0.55;
    let is_steep = cliff_mask >= CLIFF_MASK_EXPOSURE_THRESHOLD
        || surf.macro_slope_rad >= CLIFF_SLOPE_EXPOSURE_DEG.to_radians();

    let is_volcanic_zone = crate::settlements::placement::is_volcanic_basalt_gorge_zone(sx, sz);

    // Never mutate explicit architectural masonry, snow/ice, or coastal beach sand spans.
    if !is_masonry_material(base_mat)
        && !matches!(
            base_mat,
            ReliefMaterialId::SNOW | ReliefMaterialId::ICE | ReliefMaterialId::SAND
        )
    {
        if is_volcanic_zone {
            // Preserve canonical volcanic Basalt lithology inside the volcanic basalt gorge /
            // copper_uplands zone so rock-formation Scree or non-basalt lithologies cannot leak in.
            surf.lithology = LithologyId::Basalt;
        } else if w >= 0.5 {
            if rf.talus_mask >= 0.52 && !is_vertical_wall && !is_underside && !is_steep {
                surf.lithology = LithologyId::Scree;
            } else if is_steep
                || is_vertical_wall
                || is_underside
                || is_explicit_rock_material(base_mat)
            {
                surf.lithology = rf.lithology;
            }
        }

        // Moisture collects subtly along recessed bedding seams & conjugate fracture cracks.
        let crevice_wet_boost =
            0.14 * w * crevice * (0.35 + 0.65 * surf.wetness) * (1.0 - 0.35 * rf.talus_mask);
        surf.wetness = (surf.wetness + crevice_wet_boost).clamp(0.0, 1.0);

        // Talus aprons & heavily eroded fracture rims thin soil cover.
        let talus_thin = 1.0 - 0.55 * w * rf.talus_mask;
        let seam_thin = 1.0 - 0.25 * w * rf.joint_fracture_mask;
        surf.soil_depth_m = (surf.soil_depth_m * talus_thin * seam_thin).clamp(0.0, SOIL_DEPTH_MAX_M);

        // Co-modulate semantic weights so fracture joints, strata seams, and talus aprons visibly
        // reinforce exposed rock vs crevice moss while strictly preserving zero grass on cliffs.
        let mut weights = surf.weights;
        let cliff_like = is_steep || is_vertical_wall || is_underside;
        if cliff_like {
            // Protruding resistant strata beds expose clean rock; damp seams & joints hold moss.
            let moss_in_crevice =
                w * crevice * smoothstep_f32(0.22, 0.85, surf.wetness) * 0.16;
            let hard_rock_push =
                w * rf.bedding_ledge_bias.max(0.0) * 0.10;
            weights[WEIGHT_ROCK_STRATA] =
                (weights[WEIGHT_ROCK_STRATA] + hard_rock_push).clamp(0.0, 1.0);
            weights[WEIGHT_DAMP_EARTH_MOSS] =
                (weights[WEIGHT_DAMP_EARTH_MOSS] + moss_in_crevice).clamp(0.0, 0.42);
            weights[WEIGHT_GRASS_TURF] = weights[WEIGHT_GRASS_TURF].min(0.04);
            if is_vertical_wall || is_underside || cliff_mask >= CLIFF_MASK_EXPOSURE_THRESHOLD {
                weights[WEIGHT_GRASS_TURF] = 0.0;
            }
        } else if rf.talus_mask > 0.25 {
            // Cliff-toe talus/scree apron shifts meadow turf smoothly into angular rock rubble.
            let scree_push = w * rf.talus_mask * 0.58;
            let shed_grass = weights[WEIGHT_GRASS_TURF] * scree_push;
            weights[WEIGHT_GRASS_TURF] = (weights[WEIGHT_GRASS_TURF] - shed_grass).max(0.0);
            weights[WEIGHT_ROCK_STRATA] += shed_grass * 0.85;
            weights[WEIGHT_DAMP_EARTH_MOSS] += shed_grass * 0.15;
        }

        let (c0, c1) = pack_custom_channels(
            surf.lithology,
            surf.wetness,
            surf.macro_slope_rad,
            surf.soil_depth_m,
            weights,
        );
        surf.weights = c1;
        surf.custom0 = c0;
        surf.custom1 = c1;
    }

    GeologicalSurfaceSample {
        surface: surf,
        formation_id: Some(rf.formation_id),
        formation_weight: w,
        bedding_normal: blended_bedding_n,
        joint_directions: rf.joint_directions,
        bed_thickness_m: rf.bed_thickness_m,
        bedding_seam_mask: rf.bedding_seam_mask * w,
        joint_fracture_mask: rf.joint_fracture_mask * w,
        notch_crevice_mask: crevice * w,
        talus_mask: rf.talus_mask * w,
        erosion_strength: rf.erosion_strength,
    }
}

/// Sample v0.6 [`SurfaceMaterialSample`] backed by a shared [`RockFormationField`].
#[allow(clippy::too_many_arguments)]
pub fn sample_surface_with_rock_formations(
    x: f64,
    y: f64,
    z: f64,
    base_mat: ReliefMaterialId,
    macro_sample: &MacroSample,
    basin_wetness: f32,
    face_normal: [f32; 3],
    rock_formations: Option<&RockFormationField>,
) -> SurfaceMaterialSample {
    sample_surface_geological(
        x,
        y,
        z,
        base_mat,
        macro_sample,
        basin_wetness,
        face_normal,
        &SurfaceSamplerConfig::default(),
        rock_formations,
    )
    .surface
}

/// Construct a `mesher::mesh_tile` material callback backed by [`MacroField`], optional
/// [`BasinTile`], and shared v0.6 [`RockFormationField`].
pub fn make_mesher_material_callback_with_rock_formations<'a, F: MacroField + ?Sized>(
    macro_field: &'a F,
    basin: Option<&'a BasinTile>,
    rock_formations: Option<&'a RockFormationField>,
) -> impl Fn(f64, f64, f64, ReliefMaterialId) -> SurfaceMaterialSample + 'a {
    move |x: f64, y: f64, z: f64, base_mat: ReliefMaterialId| {
        let macro_sample = macro_field.sample_macro(x, z);
        let basin_wetness = basin.map_or(0.0, |b| sample_basin_wetness(b, x, z));
        sample_surface_with_rock_formations(
            x,
            y,
            z,
            base_mat,
            &macro_sample,
            basin_wetness,
            [0.0, 1.0, 0.0],
            rock_formations,
        )
    }
}

/// Construct a `mesher::mesh_tile` material callback using a custom wetness closure and shared
/// v0.6 [`RockFormationField`].
pub fn make_mesher_material_callback_with_wetness_and_rock_formations<'a, F, W>(
    macro_field: &'a F,
    wetness_fn: W,
    rock_formations: Option<&'a RockFormationField>,
) -> impl Fn(f64, f64, f64, ReliefMaterialId) -> SurfaceMaterialSample + 'a
where
    F: MacroField + ?Sized,
    W: Fn(f64, f64) -> f32 + 'a,
{
    move |x: f64, y: f64, z: f64, base_mat: ReliefMaterialId| {
        let macro_sample = macro_field.sample_macro(x, z);
        let basin_wetness = wetness_fn(x, z);
        sample_surface_with_rock_formations(
            x,
            y,
            z,
            base_mat,
            &macro_sample,
            basin_wetness,
            [0.0, 1.0, 0.0],
            rock_formations,
        )
    }
}

/// Bilinearly sample riparian wetness in `[0.0, 1.0]` from a [`BasinTile`] at world `(x, z)`.
/// Returns `0.0` cleanly outside the tile bounds or on non-finite coordinates.
pub fn sample_basin_wetness(basin: &BasinTile, x: f64, z: f64) -> f32 {
    if !x.is_finite()
        || !z.is_finite()
        || basin.width == 0
        || basin.height == 0
        || !basin.cell_size_m.is_finite()
        || basin.cell_size_m <= 0.0
        || basin.wetness.is_empty()
    {
        return 0.0;
    }

    let cs = f64::from(basin.cell_size_m);
    let w = basin.width as i64;
    let h = basin.height as i64;
    let origin_cell_x = basin.tile_x * w;
    let origin_cell_z = basin.tile_z * h;

    let gx = x / cs - (origin_cell_x as f64);
    let gz = z / cs - (origin_cell_z as f64);
    if gx < 0.0 || gz < 0.0 || gx >= (w as f64) || gz >= (h as f64) {
        return 0.0;
    }

    // Cell centers lie at `(lx + 0.5, lz + 0.5)`.
    let fx = (gx - 0.5).clamp(0.0, (w - 1) as f64);
    let fz = (gz - 0.5).clamp(0.0, (h - 1) as f64);
    let x0 = fx.floor() as u32;
    let z0 = fz.floor() as u32;
    let x1 = (x0 + 1).min(basin.width - 1);
    let z1 = (z0 + 1).min(basin.height - 1);
    let tx = (fx - f64::from(x0)) as f32;
    let tz = (fz - f64::from(z0)) as f32;

    let fetch = |lx: u32, lz: u32| -> f32 {
        basin
            .cell_index(lx, lz)
            .and_then(|idx| basin.wetness.get(idx).copied())
            .filter(|v| v.is_finite())
            .unwrap_or(0.0)
            .clamp(0.0, 1.0)
    };

    let w00 = fetch(x0, z0);
    let w10 = fetch(x1, z0);
    let w01 = fetch(x0, z1);
    let w11 = fetch(x1, z1);
    let top = w00 + (w10 - w00) * tx;
    let bot = w01 + (w11 - w01) * tx;
    (top + (bot - top) * tz).clamp(0.0, 1.0)
}

/// Construct a closure matching `WP-050-J` `mesher::mesh_tile`'s `material_fn` signature
/// (`Fn(f64, f64, f64, ReliefMaterialId) -> SurfaceMaterialSample`) backed by a [`MacroField`]
/// and an optional riparian [`BasinTile`].
pub fn make_mesher_material_callback<'a, F: MacroField + ?Sized>(
    macro_field: &'a F,
    basin: Option<&'a BasinTile>,
) -> impl Fn(f64, f64, f64, ReliefMaterialId) -> SurfaceMaterialSample + 'a {
    move |x: f64, y: f64, z: f64, base_mat: ReliefMaterialId| {
        let macro_sample = macro_field.sample_macro(x, z);
        let basin_wetness = basin.map_or(0.0, |b| sample_basin_wetness(b, x, z));
        // Mesher invokes `material_fn` for tops, undersides, and walls; passing `[0, 1, 0]`
        // preserves full multi-scale macro slope cliff exposure on horizontal voxel tops,
        // while the triplanar PBR shader additionally uses true world face normals on walls.
        sample_surface(
            x,
            y,
            z,
            base_mat,
            &macro_sample,
            basin_wetness,
            [0.0, 1.0, 0.0],
        )
    }
}

/// Construct a `mesher::mesh_tile` material callback using a custom wetness lookup closure
/// (useful for multi-tile watershed atlases or live hydro spill wetness in `WP-050-M`).
pub fn make_mesher_material_callback_with_wetness<'a, F, W>(
    macro_field: &'a F,
    wetness_fn: W,
) -> impl Fn(f64, f64, f64, ReliefMaterialId) -> SurfaceMaterialSample + 'a
where
    F: MacroField + ?Sized,
    W: Fn(f64, f64) -> f32 + 'a,
{
    move |x: f64, y: f64, z: f64, base_mat: ReliefMaterialId| {
        let macro_sample = macro_field.sample_macro(x, z);
        let basin_wetness = wetness_fn(x, z);
        sample_surface(
            x,
            y,
            z,
            base_mat,
            &macro_sample,
            basin_wetness,
            [0.0, 1.0, 0.0],
        )
    }
}

// ---------------------------------------------------------------------------
// Internal Geological Weight & Helper Functions
// ---------------------------------------------------------------------------

#[allow(clippy::too_many_arguments)]
fn compute_semantic_weights(
    base_mat: ReliefMaterialId,
    lithology: LithologyId,
    boundary_mode: BoundaryMode,
    y_m: f32,
    normal: [f32; 3],
    regional_macro_rad: f32,
    effective_slope_rad: f32,
    cliff_mask: f32,
    cliff_zone_strip: f32,
    c_plus: f32,
    exposure: f32,
    soil_depth_m: f32,
    wetness: f32,
    basin_wetness: f32,
    micro_var: f32,
    atlas_canyon_w: f32,
    atlas_basalt_w: f32,
    atlas_marsh_w: f32,
    atlas_alpine_w: f32,
    outer_biome_active: bool,
    cfg: &SurfaceSamplerConfig,
) -> [f32; 4] {
    let face_up = normal[1].clamp(-1.0, 1.0);
    let is_underside = face_up < -0.25;
    let is_vertical_wall = face_up.abs() < 0.55;
    let t_soil = (soil_depth_m / SOIL_DEPTH_MAX_M).clamp(0.0, 1.0);

    // 1. Explicit architectural masonry / cobble / retaining / bridge / water channel stone.
    if is_masonry_material(base_mat) {
        let moss_crevice = match base_mat {
            ReliefMaterialId::WATER_CHANNEL_STONE => (0.10 + 0.16 * wetness).clamp(0.06, 0.28),
            _ => (0.02 + 0.12 * wetness * (1.0 - if is_vertical_wall { 0.4 } else { 0.0 }))
                .clamp(0.0, 0.16),
        };
        let rock_wear = if base_mat == ReliefMaterialId::RETAINING_MASONRY {
            0.14
        } else {
            0.09
        };
        let masonry_w = (1.0 - moss_crevice - rock_wear).max(0.65);
        return [0.0, rock_wear, moss_crevice, masonry_w];
    }

    // 2. Explicit retaining-wall boundary on steep natural cuts leans into dressed rock + masonry.
    if boundary_mode == BoundaryMode::RetainingWall
        && (cliff_mask >= 0.45 || effective_slope_rad >= 38.0_f32.to_radians())
    {
        let moss = (0.04 + 0.14 * wetness).clamp(0.0, 0.20);
        let rock = 0.24;
        let wall = (1.0 - rock - moss).max(0.55);
        return [0.0, rock, moss, wall];
    }

    // 3. Alpine snowline accumulation on high north-facing slopes (`-Z` is North in Godot).
    let north_aspect = (-normal[2]).clamp(0.0, 1.0);
    let alpine_belt_shift = if atlas_alpine_w >= 0.45 { 10.0 * atlas_alpine_w } else { 0.0 };
    let eff_snowline = cfg.alpine_snowline_m
        - alpine_belt_shift
        - north_aspect * cfg.north_aspect_snow_shift_m
        + (regional_macro_rad / FRAC_PI_2) * 42.0;
    let snow_slope_hold =
        1.0 - smoothstep_f32(36.0_f32.to_radians(), 54.0_f32.to_radians(), regional_macro_rad);
    let basalt_snow_resist = if lithology == LithologyId::Basalt
        || (outer_biome_active && atlas_basalt_w >= 0.35)
    {
        0.0
    } else {
        1.0
    };
    let snow_top_offset = if outer_biome_active { 26.0 } else { 32.0 };
    let natural_alpine_snow = smoothstep_f32(eff_snowline - 18.0, eff_snowline + snow_top_offset, y_m)
        * snow_slope_hold
        * smoothstep_f32(0.35, 0.72, face_up)
        * basalt_snow_resist;

    // Explicit SNOW / ICE spans.
    if matches!(base_mat, ReliefMaterialId::SNOW | ReliefMaterialId::ICE) {
        if is_underside || is_vertical_wall {
            let snow_cling = 0.22 * (1.0 - cliff_zone_strip * 0.5);
            return [0.0, 1.0 - snow_cling, 0.0, snow_cling];
        }
        let rock_poke = (0.08 + 0.45 * cliff_zone_strip).clamp(0.05, 0.60);
        return [0.0, rock_poke, 0.0, 1.0 - rock_poke];
    }

    // 4. Spec Section 3.4 physically grounded rock exposure equation:
    //    `w_rock = saturate(S(26 deg, 46 deg, theta) + 0.25 * C+ + 0.30 * E - 0.35 * T)`
    let w_rock_spec = (smoothstep_f32(
        26.0_f32.to_radians(),
        46.0_f32.to_radians(),
        effective_slope_rad,
    ) + 0.25 * c_plus
        + 0.30 * exposure
        - 0.35 * t_soil)
        .clamp(0.0, 1.0);

    // Enforce hard bare-rock dominance on steep cliffs (`slope_6m >= 38 deg` or `cliff_mask >= 0.45`),
    // vertical cliff risers, and cave/arch undersides.
    let hard_rock_floor = if is_underside || is_vertical_wall {
        0.82
    } else {
        cliff_zone_strip * 0.78
    };
    let rock_drive = w_rock_spec.max(hard_rock_floor).clamp(0.0, 1.0);

    // 5. Explicit bedrock / talus / mossy rock / wet rock spans.
    if is_explicit_rock_material(base_mat) {
        let base_moss = match base_mat {
            ReliefMaterialId::MOSSY_ROCK => (0.34 + 0.22 * wetness).clamp(0.28, 0.56),
            ReliefMaterialId::WET_ROCK => (0.14 + 0.18 * wetness).clamp(0.12, 0.34),
            ReliefMaterialId::SCREE => (0.06 + 0.14 * wetness).clamp(0.04, 0.22),
            _ => {
                let wet_moss = smoothstep_f32(0.32, 0.88, wetness) * 0.28;
                let shelf_bonus = if !is_vertical_wall && !is_underside {
                    0.04 * (1.0 - cliff_zone_strip)
                } else {
                    0.0
                };
                (wet_moss + shelf_bonus).clamp(0.0, 0.34)
            }
        };
        let snow_cap = natural_alpine_snow * 0.78;
        let moss_w = base_moss * (1.0 - snow_cap);
        let rock_w = (1.0 - moss_w - snow_cap).max(0.20);
        return [0.0, rock_w, moss_w, snow_cap];
    }

    // 6. Explicit coastal beach sand / alluvial silt spans.
    if base_mat == ReliefMaterialId::SAND {
        let rock_w = (rock_drive * 0.55).clamp(0.0, 0.65);
        let wet_silt_w = wetness * 0.24 * (1.0 - rock_w);
        let sand_w = (1.0 - rock_w - wet_silt_w).max(0.20);
        return [0.0, rock_w, wet_silt_w, sand_w];
    }
    if base_mat == ReliefMaterialId::ALLUVIAL_SILT {
        let rock_w = (rock_drive * 0.50).clamp(0.05, 0.70);
        let sand_w = ((1.0 - smoothstep_f32(1.0, 6.0, y_m)) * 0.32 * (1.0 - rock_w)).clamp(0.0, 0.35);
        let silt_moss_w = (1.0 - rock_w - sand_w).max(0.25);
        return [0.0, rock_w, silt_moss_w, sand_w];
    }

    // 7. Natural vegetated / soil / forest duff terrain (`GRASS_MEADOW`, `SOIL`, `FOREST_DUFF`,
    //    `FOLIAGE`, or fallback natural spans).
    //
    //    Crucial anti-green-cliff-top & multi-biome invariants:
    //    - Vertical faces & undersides: `grass_turf == 0.0`.
    //    - Steep cliff zones (`slope_6m >= 38 deg` or `cliff_mask >= 0.45`): `cliff_zone_strip`
    //      rapidly zeroes `grass_turf` (`< 0.05` at >= 45 deg even when `face_normal == [0, 1, 0]`).
    //    - Above alpine snowline (`y_m >= cfg.alpine_snowline_m`): strictly ZERO summer grass!
    //    - Arid terracotta canyon / sandstone & volcanic basalt badlands: suppress emerald grass
    //      into stratified sandstone/clay or charcoal basalt/cinder earth.
    //    - Mistfen marsh / wetland fen: shift meadow turf into dark moist peat & reed-sedge mire.
    let can_grow_turf = if is_underside || is_vertical_wall {
        0.0
    } else {
        let low_tide_fade = smoothstep_f32(1.2, 4.2, y_m);
        let treeline_fade = if outer_biome_active {
            1.0 - smoothstep_f32(138.0, cfg.alpine_snowline_m, y_m)
        } else {
            1.0 - smoothstep_f32(138.0, 195.0, y_m)
        };
        let steep_gate = (1.0 - cliff_zone_strip).powf(1.35);
        let soil_gate = smoothstep_f32(0.04, 0.26, soil_depth_m);
        (low_tide_fade * treeline_fade * steep_gate * soil_gate * (1.0 - natural_alpine_snow))
            .clamp(0.0, 1.0)
    };

    // Beach sand emergence near gentle sea-level shoreline (`y < 4.5 m`, low slope).
    let shore_sand_w = if !is_underside && !is_vertical_wall && atlas_marsh_w < 0.30 {
        (1.0 - smoothstep_f32(1.5, 5.2, y_m))
            * (1.0 - cliff_zone_strip)
            * if lithology == LithologyId::CoastalCliff {
                0.25
            } else {
                0.78
            }
    } else {
        0.0
    };

    let special_w = natural_alpine_snow.max(shore_sand_w).clamp(0.0, 0.92);
    let non_special = (1.0 - special_w).max(0.05);

    // Damp earth / forest duff / riparian moss weight responds to wetness & base material.
    let duff_affinity = match base_mat {
        ReliefMaterialId::FOREST_DUFF => 0.68,
        ReliefMaterialId::SOIL => 0.60,
        _ => 0.14 + 0.12 * (1.0 - micro_var),
    };
    let wet_moss_boost = smoothstep_f32(0.28, 0.92, wetness) * 0.34 + basin_wetness * 0.18;

    let mut w_grass = match base_mat {
        ReliefMaterialId::FOREST_DUFF => 0.24 * can_grow_turf,
        ReliefMaterialId::SOIL => 0.26 * can_grow_turf,
        _ => 0.86 * can_grow_turf,
    };

    // Suppress remaining grass cleanly where rock exposure is high.
    w_grass *= (1.0 - rock_drive * 0.92).max(0.0);

    // On steep cliff zones (`cliff_zone_strip >= 0.95`, e.g. >= 40 deg macro slope or
    // `cliff_mask >= 0.45`) or at/above alpine snowline, clamp grass strictly to zero.
    if cliff_zone_strip >= 0.95 || y_m >= cfg.alpine_snowline_m {
        w_grass = 0.0;
    }

    let mut w_rock = (rock_drive * (0.85 + 0.15 * cliff_zone_strip)).clamp(0.02, 0.96);
    let mut w_moss_duff = if cliff_zone_strip > 0.65 || is_vertical_wall || is_underside {
        // On cliffs/walls/overhangs, damp moss/seepage appears only when wet.
        (0.03 + wet_moss_boost * 0.62).clamp(0.02, 0.36)
    } else {
        (duff_affinity + wet_moss_boost * 0.55) * (1.0 - w_rock * 0.60)
    };

    // Non-temperate biome ground material partitioning (`ORCH-EPSILON-1`):
    let is_volcanic_biome =
        outer_biome_active && (lithology == LithologyId::Basalt || atlas_basalt_w >= 0.35);
    let is_terracotta_biome =
        outer_biome_active && (lithology == LithologyId::Sandstone || atlas_canyon_w >= 0.35);
    let is_marsh_biome = outer_biome_active
        && !is_volcanic_biome
        && !is_terracotta_biome
        && (atlas_marsh_w >= 0.30
            || (lithology == LithologyId::Alluvium && wetness >= 0.64 && y_m < 65.0));

    if is_volcanic_biome {
        // Volcanic basalt gorge / ash badlands: ZERO emerald summer grass!
        // Route into dark charcoal-obsidian basalt plates + cinder-ash earth.
        let shed = w_grass;
        w_grass = 0.0;
        w_rock = (w_rock + shed * 0.68 + 0.36 * (1.0 - w_rock)).clamp(0.55, 0.96);
        w_moss_duff = (w_moss_duff + shed * 0.32).clamp(0.10, 0.38);
    } else if is_terracotta_biome {
        // Terracotta canyon / red mesa / desert oasis: ZERO emerald lawn grass!
        // Stratified red-ochre sandstone ledges + sun-baked clay flats + tiny dry scrub trace.
        let keep_scrub = (w_grass * 0.04).min(0.04);
        let shed = (w_grass - keep_scrub).max(0.0);
        w_grass = keep_scrub;
        w_rock = (w_rock + shed * 0.58 + 0.28 * (1.0 - w_rock)).clamp(0.42, 0.94);
        w_moss_duff = (w_moss_duff + shed * 0.42).clamp(0.14, 0.48);
    } else if is_marsh_biome && !is_vertical_wall && !is_underside && cliff_zone_strip < 0.65 {
        // Mistfen marsh / wetland fen: dark moist peat/bog soil + olive reed-sedge tussocks
        // (NEVER bright dry manicured summer meadow lawn).
        let marsh_strength = atlas_marsh_w.max(smoothstep_f32(0.60, 0.85, wetness)).clamp(0.45, 1.0);
        let shed = w_grass * (0.76 * marsh_strength);
        w_grass = (w_grass - shed).min(0.22);
        w_moss_duff = (w_moss_duff + shed + 0.28 * marsh_strength).clamp(0.55, 0.92);
    }

    let organic_sum = (w_grass + w_rock + w_moss_duff).max(1e-5);
    let scale = non_special / organic_sum;
    [
        w_grass * scale,
        w_rock * scale,
        w_moss_duff * scale,
        special_w,
    ]
}

#[inline]
fn resolve_lithology(
    base_mat: ReliefMaterialId,
    macro_lith: LithologyId,
    y_m: f32,
    angle_6m_rad: f32,
    cliff_mask: f32,
    basin_wetness: f32,
) -> LithologyId {
    match base_mat {
        ReliefMaterialId::BASALT => LithologyId::Basalt,
        ReliefMaterialId::GRANITE => LithologyId::Granite,
        ReliefMaterialId::SHALE => LithologyId::Shale,
        ReliefMaterialId::SANDSTONE => LithologyId::Sandstone,
        ReliefMaterialId::SCREE => LithologyId::Scree,
        ReliefMaterialId::LIMESTONE => {
            if macro_lith == LithologyId::CoastalCliff {
                LithologyId::CoastalCliff
            } else {
                LithologyId::Limestone
            }
        }
        ReliefMaterialId::WET_ROCK => {
            if y_m < 14.0 || macro_lith == LithologyId::CoastalCliff {
                LithologyId::CoastalCliff
            } else {
                macro_lith
            }
        }
        ReliefMaterialId::ALLUVIAL_SILT | ReliefMaterialId::SAND => LithologyId::Alluvium,
        ReliefMaterialId::WATER_CHANNEL_STONE => LithologyId::Basalt,
        ReliefMaterialId::SNOW | ReliefMaterialId::ICE => {
            if y_m >= 165.0 {
                LithologyId::Granite
            } else {
                macro_lith
            }
        }
        _ if is_masonry_material(base_mat) => match macro_lith {
            LithologyId::Basalt | LithologyId::Granite | LithologyId::Sandstone => macro_lith,
            _ => LithologyId::Limestone,
        },
        _ => {
            // Natural turf / soil: expose regional rock lithology on steep slopes & highlands;
            // assign Alluvium in wet flat lowland floodplains.
            let is_steep =
                cliff_mask >= CLIFF_MASK_EXPOSURE_THRESHOLD || angle_6m_rad >= CLIFF_SLOPE_EXPOSURE_DEG.to_radians();
            if is_steep {
                macro_lith
            } else if y_m < 10.0 && angle_6m_rad < 14.0_f32.to_radians() && basin_wetness > 0.35 {
                LithologyId::Alluvium
            } else {
                macro_lith
            }
        }
    }
}

#[inline]
const fn is_masonry_material(mat: ReliefMaterialId) -> bool {
    matches!(
        mat,
        ReliefMaterialId::COBBLE
            | ReliefMaterialId::ASHLAR
            | ReliefMaterialId::RETAINING_MASONRY
            | ReliefMaterialId::BRIDGE_MASONRY
            | ReliefMaterialId::PLINTH_MASONRY
            | ReliefMaterialId::WATER_CHANNEL_STONE
            | ReliefMaterialId::PLASTER
            | ReliefMaterialId::TIMBER
            | ReliefMaterialId::TILE
    )
}

#[inline]
const fn is_explicit_rock_material(mat: ReliefMaterialId) -> bool {
    matches!(
        mat,
        ReliefMaterialId::STONE
            | ReliefMaterialId::LIMESTONE
            | ReliefMaterialId::BASALT
            | ReliefMaterialId::GRANITE
            | ReliefMaterialId::SHALE
            | ReliefMaterialId::SANDSTONE
            | ReliefMaterialId::SCREE
            | ReliefMaterialId::MOSSY_ROCK
            | ReliefMaterialId::WET_ROCK
    )
}

#[inline]
const fn lithology_soil_weathering_factor(lith: LithologyId) -> f32 {
    match lith {
        LithologyId::Alluvium => 1.25,
        LithologyId::Shale => 1.05,
        LithologyId::Sandstone => 0.95,
        LithologyId::Limestone => 0.90,
        LithologyId::Granite => 0.62,
        LithologyId::Basalt => 0.56,
        LithologyId::Scree => 0.38,
        LithologyId::CoastalCliff => 0.35,
    }
}

#[inline]
fn clamp01(v: f32) -> f32 {
    if v.is_finite() {
        v.clamp(0.0, 1.0)
    } else {
        0.0
    }
}

#[inline]
fn finite_nonneg(v: f32) -> f32 {
    if v.is_finite() {
        v.max(0.0)
    } else {
        0.0
    }
}

#[inline]
fn smoothstep_f32(edge0: f32, edge1: f32, x: f32) -> f32 {
    if !x.is_finite() {
        return 0.0;
    }
    let denom = edge1 - edge0;
    if denom.abs() <= f32::EPSILON {
        return if x >= edge1 { 1.0 } else { 0.0 };
    }
    let t = ((x - edge0) / denom).clamp(0.0, 1.0);
    t * t * (3.0 - 2.0 * t)
}

#[inline]
fn sanitize_normal(n: [f32; 3]) -> [f32; 3] {
    if !n[0].is_finite() || !n[1].is_finite() || !n[2].is_finite() {
        return [0.0, 1.0, 0.0];
    }
    let len_sq = n[0] * n[0] + n[1] * n[1] + n[2] * n[2];
    if !len_sq.is_finite() || len_sq <= 1e-12 {
        return [0.0, 1.0, 0.0];
    }
    let inv = len_sq.sqrt().recip();
    [n[0] * inv, n[1] * inv, n[2] * inv]
}

/// Deterministic spatial micro-variation in `[0.0, 1.0]` using Euclidean floor cells (no NaN,
/// zero seam drift across negative coordinates).
#[inline]
fn deterministic_micro_hash(x: f64, z: f64) -> f32 {
    let fx = (x * 0.125).floor();
    let fz = (z * 0.125).floor();
    let ix = fx as i64;
    let iz = fz as i64;
    let mut h = (ix as u64).wrapping_mul(0x9e37_79b9_7f4a_7c15)
        ^ (iz as u64).wrapping_mul(0xbf58_476d_1ce4_e5b9)
        ^ 0x94d0_49bb_1331_11eb;
    h ^= h >> 30;
    h = h.wrapping_mul(0xbf58_476d_1ce4_e5b9);
    h ^= h >> 27;
    h = h.wrapping_mul(0x94d0_49bb_1331_11eb);
    h ^= h >> 31;
    // Use top 24 bits for exact `[0, 1]` mantissa mapping.
    ((h >> 40) as f32) * (1.0 / 16_777_215.0)
}

#[cfg(test)]
mod epsilon1_multibiome_tests {
    use super::*;

    fn flat_macro(elev_m: f64, lith: LithologyId, wetness: f32) -> MacroSample {
        MacroSample {
            elevation: elev_m,
            ridge_weight: 0.10,
            cliff_mask: 0.04,
            lithology: lith,
            fault_offset: 0.0,
            strata_phase: 0.25,
            slope_2m: 0.08,
            slope_6m: 0.08,
            wetness,
            boundary_mode: BoundaryMode::WalkableBank,
        }
    }

    #[test]
    fn non_temperate_biomes_never_fall_back_to_emerald_meadow_grass() {
        let up = [0.0_f32, 1.0, 0.0];
        let snowline = SurfaceSamplerConfig::default().alpine_snowline_m;

        // 1. Terracotta Canyon / Red Mesa (`capital_copperanvil_ironvein` belt, even if macro passed Limestone)
        let canyon = sample_surface(
            -4370.0,
            128.0,
            -1790.0,
            ReliefMaterialId::GRASS_MEADOW,
            &flat_macro(128.0, LithologyId::Limestone, 0.25),
            0.0,
            up,
        );
        assert!(canyon.is_valid());
        assert_eq!(canyon.lithology, LithologyId::Sandstone);
        assert!(
            canyon.weights[WEIGHT_GRASS_TURF] <= 0.06,
            "terracotta_canyon must suppress emerald grass, got {}",
            canyon.weights[WEIGHT_GRASS_TURF]
        );
        assert!(
            canyon.weights[WEIGHT_ROCK_STRATA] + canyon.weights[WEIGHT_DAMP_EARTH_MOSS] >= 0.90
        );

        // 2. Volcanic Basalt Gorge / Ash Badlands
        let volcanic = sample_surface(
            -5440.0,
            118.0,
            -1360.0,
            ReliefMaterialId::GRASS_MEADOW,
            &flat_macro(118.0, LithologyId::Basalt, 0.16),
            0.0,
            up,
        );
        assert!(volcanic.is_valid());
        assert_eq!(volcanic.lithology, LithologyId::Basalt);
        assert!(
            volcanic.weights[WEIGHT_GRASS_TURF] < 1e-5,
            "volcanic basalt must have zero grass, got {}",
            volcanic.weights[WEIGHT_GRASS_TURF]
        );
        assert!(volcanic.weights[WEIGHT_ROCK_STRATA] >= 0.55);

        // 3. Mistfen Marsh / Wetland Fen (`town_mistfen` belt)
        let marsh = sample_surface(
            1580.0,
            14.0,
            -515.0,
            ReliefMaterialId::GRASS_MEADOW,
            &flat_macro(14.0, LithologyId::Limestone, 0.40),
            0.20,
            up,
        );
        assert!(marsh.is_valid());
        assert_eq!(marsh.lithology, LithologyId::Alluvium);
        assert!(marsh.wetness >= 0.64, "mistfen marsh must carry bog wetness, got {}", marsh.wetness);
        assert!(
            marsh.weights[WEIGHT_DAMP_EARTH_MOSS] >= 0.55,
            "mistfen marsh must be peat/mire dominant, got {}",
            marsh.weights[WEIGHT_DAMP_EARTH_MOSS]
        );
        assert!(
            marsh.weights[WEIGHT_GRASS_TURF] <= 0.24,
            "mistfen marsh must suppress dry emerald lawn grass, got {}",
            marsh.weights[WEIGHT_GRASS_TURF]
        );

        // 4. Alpine Snowpeak (`town_white_horn` at y=264m)
        let alpine = sample_surface(
            -3150.0,
            264.0,
            -10500.0,
            ReliefMaterialId::GRASS_MEADOW,
            &flat_macro(264.0, LithologyId::Granite, 0.22),
            0.0,
            up,
        );
        assert!(alpine.is_valid());
        assert!(
            alpine.weights[WEIGHT_GRASS_TURF] < 1e-5,
            "alpine snowfield at y=264m must have strictly zero grass, got {}",
            alpine.weights[WEIGHT_GRASS_TURF]
        );
        assert!(
            alpine.weights[WEIGHT_COBBLE_SAND_SNOW] >= 0.70,
            "alpine snowfield at y=264m must be snow-dominant, got {}",
            alpine.weights[WEIGHT_COBBLE_SAND_SNOW]
        );
        assert!(
            alpine.soil_depth_m >= 0.30,
            "alpine snowpack soil_depth_m must stay >= 0.30m for shader snow disambiguation, got {}",
            alpine.soil_depth_m
        );
        let dec = encode_surface(&alpine).decode();
        assert_eq!(
            dec.classify_special(264.0, up, snowline),
            SurfaceSpecialKind::AlpineSnow
        );
    }

    #[test]
    fn biome_surface_profile_classifier_covers_all_non_temperate_aliases() {
        for slug in ["terracotta_canyon", "red_mesa", "amber_canyon_badlands", "desert_oasis"] {
            let p = classify_biome_surface_profile(slug);
            assert_eq!(p.lithology, LithologyId::Sandstone);
            assert!(p.max_grass_weight <= 0.05);
        }
        for slug in ["basalt_gorge", "volcanic_ash", "cinder_charred_thicket"] {
            let p = classify_biome_surface_profile(slug);
            assert_eq!(p.lithology, LithologyId::Basalt);
            assert_eq!(p.max_grass_weight, 0.0);
            assert!(p.resists_snow);
        }
        for slug in ["marsh_fen", "mistfen", "mistfen_willow_mire"] {
            let p = classify_biome_surface_profile(slug);
            assert_eq!(p.lithology, LithologyId::Alluvium);
            assert!(p.dry_roughness >= 0.85 && p.wet_roughness <= 0.30);
        }
        let alp = classify_biome_surface_profile("alpine_snowpeak");
        assert_eq!(alp.lithology, LithologyId::Granite);
        assert_eq!(alp.max_grass_weight, 0.0);
    }

    #[test]
    fn copper_uplands_wild05_enforces_basalt_even_on_explicit_rock_materials() {
        let up = [0.0, 1.0, 0.0];
        let x = -6112.0;
        let y = 116.0;
        let z = -2784.0;
        assert!(crate::settlements::placement::is_volcanic_basalt_gorge_zone(x, z));

        for mat in [
            ReliefMaterialId::GRASS_MEADOW,
            ReliefMaterialId::SOIL,
            ReliefMaterialId::LIMESTONE,
            ReliefMaterialId::SANDSTONE,
            ReliefMaterialId::GRANITE,
            ReliefMaterialId::SCREE,
            ReliefMaterialId::STONE,
        ] {
            let s = sample_surface(
                x,
                y,
                z,
                mat,
                &flat_macro(y, LithologyId::Sandstone, 0.35),
                0.0,
                up,
            );
            assert_eq!(
                s.lithology,
                LithologyId::Basalt,
                "WILD-05 copper_uplands must resolve Basalt for base_mat={mat:?}"
            );
            assert!(
                s.weights[WEIGHT_GRASS_TURF] < 1e-5,
                "WILD-05 copper_uplands must have zero green grass for base_mat={mat:?}, got {}",
                s.weights[WEIGHT_GRASS_TURF]
            );
        }
    }
}
