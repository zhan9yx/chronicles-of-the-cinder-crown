//! Pure-Rust parametric humanoid body cage mirroring `data/characters/body_profiles.json`,
//! `data/characters/rig_profiles.json`, `data/characters/face_profiles.json`, and
//! `src/avatar/HumanoidBodyCage.js` (WP-AC17, Astra Plan Section 12 & 16.2).
//!
//! Provides:
//! - All 4 build presets (`petite`, `standard`, `stout`, `tall`) plus continuous height/build
//!   scaling across `[0.88, 1.14]` (including exact 3 hero scale tiers `0.88`, `1.00`, `1.14`).
//! - All 17 playable races with authentic leg/torso/head proportions and special head-shape
//!   volumes (elf pointed ears, beastkin cat/fox ears, orc tusks, tiefling swept horns,
//!   draconic crest horns and snout, dwarf braided beard, aasimar halo, myconid fungal cap).
//! - Frozen 20+5 canonical humanoid bone skeleton (+ optional `skirt_F`/`skirt_B` extensions),
//!   9 base sockets + 8 pure-data extension anchors, 18-zone `bodyMask` with permanent
//!   fail-closed protection on `HEAD`/`NECK`/`HAND_L`/`HAND_R`, and 4 nested concentric shell
//!   clearance bands (`L1: 8-15mm`, `L2: 18-30mm`, `L3: 32-50mm`, `L4: 52-90mm`).
//! - Shared-topology 3D parametric surface cage mesh supporting exact barycentric surface
//!   binding (`p' = sum(lambda_i * p_i') + d * n'`) and true signed surface distance queries.

use std::collections::{BTreeMap, BTreeSet};

use serde::{Deserialize, Serialize};
use thiserror::Error;

use super::types::{
    AppearanceRecipeV2, BodyArchetypeV2, BodyMaskRegion, ShellLayer, CANONICAL_BODY_BONES_20,
    CANONICAL_BODY_MASK_REGIONS_18, CANONICAL_FACIAL_BONES_5, CANONICAL_RIG_VERSION_V2,
    CHARACTER_V2_SCHEMA_VERSION, HEIGHT_PERMILLE_MAX, HEIGHT_PERMILLE_MIN,
    PROTECTED_PIVOT_BONES_5,
};

/// Bundled `data/characters/body_profiles.json`.
pub const BUNDLED_BODY_PROFILES_JSON: &str =
    include_str!("../../../../data/characters/body_profiles.json");
/// Bundled `data/characters/rig_profiles.json`.
pub const BUNDLED_RIG_PROFILES_JSON: &str =
    include_str!("../../../../data/characters/rig_profiles.json");
/// Bundled `data/characters/face_profiles.json`.
pub const BUNDLED_FACE_PROFILES_JSON: &str =
    include_str!("../../../../data/characters/face_profiles.json");

/// Authoring micro-voxel step size in meters (Tier C hero / Tier A wearable cap).
pub const VOXEL_SIZE_METERS: f32 = 0.010;
/// Reference standing stature for the 1.00 Standard humanoid core in meters.
pub const REFERENCE_STATURE_METERS: f32 = 1.76;
/// Grounded foot-sole plane in meters.
pub const FOOT_PLANE_Y: f32 = 0.0;
/// Minimum continuous height scale matching `HEIGHT_PERMILLE_MIN = 880`.
pub const HEIGHT_SCALE_MIN: f32 = 0.88;
/// Maximum continuous height scale matching `HEIGHT_PERMILLE_MAX = 1140`.
pub const HEIGHT_SCALE_MAX: f32 = 1.14;
/// Three canonical hero scale benchmarks (`0.88`, `1.00`, `1.14`).
pub const HERO_SCALE_TIERS: [f32; 3] = [0.88, 1.00, 1.14];
/// Default reference humanoid race used as canonical garment authoring cage.
pub const DEFAULT_REFERENCE_RACE_ID: &str = "c2_rc_race_steppe_nomad_human";

/// Four canonical build presets matching `data/characters/body_profiles.json#builds`.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum BodyBuildPreset {
    Petite,
    Standard,
    Stout,
    Tall,
}

impl BodyBuildPreset {
    pub const ALL: [Self; 4] = [Self::Petite, Self::Standard, Self::Stout, Self::Tall];

    pub fn as_str(self) -> &'static str {
        match self {
            Self::Petite => "petite",
            Self::Standard => "standard",
            Self::Stout => "stout",
            Self::Tall => "tall",
        }
    }

    pub fn parse_id(raw: &str) -> Option<Self> {
        match raw.trim().to_ascii_lowercase().as_str() {
            "petite" | "short" | "hero_body_petite_088" => Some(Self::Petite),
            "standard" | "lean" | "hero_body_standard_100" => Some(Self::Standard),
            "stout" => Some(Self::Stout),
            "tall" | "hero_body_stout_114" => Some(Self::Tall),
            _ => None,
        }
    }

    pub fn archetype(self) -> BodyArchetypeV2 {
        match self {
            Self::Petite => BodyArchetypeV2::Petite,
            Self::Standard => BodyArchetypeV2::Standard,
            Self::Stout | Self::Tall => BodyArchetypeV2::Stout,
        }
    }

    pub fn height_permille(self) -> u16 {
        match self {
            Self::Petite => 880,
            Self::Standard => 1000,
            Self::Stout => 1040,
            Self::Tall => 1140,
        }
    }

    pub fn height_scale(self) -> f32 {
        f32::from(self.height_permille()) / 1000.0
    }

    pub fn shoulder_permille(self) -> u16 {
        match self {
            Self::Petite => 920,
            Self::Standard => 1000,
            Self::Stout => 1160,
            Self::Tall => 1060,
        }
    }

    pub fn waist_permille(self) -> u16 {
        match self {
            Self::Petite => 900,
            Self::Standard => 1000,
            Self::Stout => 1140,
            Self::Tall => 980,
        }
    }

    pub fn hip_permille(self) -> u16 {
        match self {
            Self::Petite => 940,
            Self::Standard => 1000,
            Self::Stout => 1120,
            Self::Tall => 1020,
        }
    }

    pub fn muscle_permille(self) -> u16 {
        match self {
            Self::Petite => 900,
            Self::Standard => 1000,
            Self::Stout => 1180,
            Self::Tall => 1050,
        }
    }
}

/// Errors produced when loading catalogs, resolving body profiles, or validating body masks.
#[derive(Debug, Clone, PartialEq, Error)]
pub enum BodyCageError {
    #[error("failed to parse character catalog '{catalog}': {message}")]
    CatalogParse { catalog: String, message: String },
    #[error("character catalog '{catalog}' failed integrity check: {reason}")]
    CatalogIntegrity { catalog: String, reason: String },
    #[error("unknown race or rig profile '{id}'")]
    UnknownRace { id: String },
    #[error("height scale {value} outside legal range [{min}, {max}]")]
    HeightScaleOutOfRange { value: f32, min: f32, max: f32 },
    #[error("protected bodyMask region '{region}' cannot be culled")]
    ForbiddenProtectedRegionCull { region: String },
    #[error("unknown bodyMask region '{region}'")]
    UnknownBodyMaskRegion { region: String },
    #[error("surface cage topology mismatch: reference has {ref_tris} triangles, target has {target_tris}")]
    CageTopologyMismatch { ref_tris: usize, target_tris: usize },
}

/// Canonical 1.76m Standard humanoid landmarks matching `HumanoidBodyCage.js`.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ArmLandmarks {
    pub shoulder: [f32; 3],
    pub mid_upper: [f32; 3],
    pub elbow: [f32; 3],
    pub mid_fore: [f32; 3],
    pub wrist: [f32; 3],
    pub palm_mid: [f32; 3],
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct LegLandmarks {
    pub hip: [f32; 3],
    pub mid_thigh: [f32; 3],
    pub knee: [f32; 3],
    pub calf: [f32; 3],
    pub ankle: [f32; 3],
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ScaledLandmarks {
    pub stature_m: f32,
    pub sole_y: f32,
    pub ankle_y: f32,
    pub calf_peak_y: f32,
    pub knee_y: f32,
    pub crotch_y: f32,
    pub pelvis_y: f32,
    pub waist_y: f32,
    pub chest_peak_y: f32,
    pub shoulder_y: f32,
    pub clavicle_y: f32,
    pub neck_base_y: f32,
    pub chin_y: f32,
    pub eye_center_y: f32,
    pub head_crown_y: f32,
    pub hair_crown_y: f32,
    pub face_front_z: f32,
    pub arm: ArmLandmarks,
    pub leg: LegLandmarks,
}

impl ScaledLandmarks {
    /// Approved canonical landmark geometry for the 1.76m Standard humanoid.
    pub fn standard_reference() -> Self {
        Self {
            stature_m: 1.76,
            sole_y: 0.0,
            ankle_y: 0.095,
            calf_peak_y: 0.31,
            knee_y: 0.475,
            crotch_y: 0.835,
            pelvis_y: 0.90,
            waist_y: 1.025,
            chest_peak_y: 1.28,
            shoulder_y: 1.338,
            clavicle_y: 1.434,
            neck_base_y: 1.425,
            chin_y: 1.498,
            eye_center_y: 1.608,
            head_crown_y: 1.738,
            hair_crown_y: 1.768,
            face_front_z: 0.10,
            arm: ArmLandmarks {
                shoulder: [0.198, 1.318, -0.010],
                mid_upper: [0.238, 1.195, -0.030],
                elbow: [0.264, 1.068, -0.048],
                mid_fore: [0.278, 0.960, 0.006],
                wrist: [0.286, 0.856, 0.064],
                palm_mid: [0.286, 0.816, 0.072],
            },
            leg: LegLandmarks {
                hip: [0.092, 0.845, 0.004],
                mid_thigh: [0.097, 0.660, 0.014],
                knee: [0.102, 0.475, 0.008],
                calf: [0.104, 0.310, -0.026],
                ankle: [0.106, 0.095, -0.016],
            },
        }
    }
}

/// Piecewise anatomical scale multipliers matching `HumanoidBodyCage.js#resolveBodyProfile`.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct BodyScales {
    pub overall_y: f32,
    pub leg_y: f32,
    pub torso_y: f32,
    pub neck_y: f32,
    pub head_y: f32,
    pub head_xz: f32,
    pub shoulder_x: f32,
    pub waist_x: f32,
    pub hip_x: f32,
    pub muscle: f32,
    pub depth_z: f32,
    pub arm_length: f32,
    pub neck_xz: f32,
}

/// Resolved, validated parametric body profile combining race bounds, build preset, and morphs.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ResolvedBodyProfile {
    pub profile_id: String,
    pub race_id: String,
    pub rig_profile_id: String,
    pub parent_race_id: String,
    pub shared_skeleton_version: String,
    pub size_tier: String,
    pub archetype: BodyArchetypeV2,
    pub build_id: String,
    pub height_permille: u16,
    pub height_scale: f32,
    pub height_cm: u16,
    pub stature_m: f32,
    pub head_ratio: f32,
    pub shoulder_permille: u16,
    pub waist_permille: u16,
    pub hip_permille: u16,
    pub muscle_permille: u16,
    pub scales: BodyScales,
    pub default_face_preset_id: String,
    pub ear_horn_attachment_id: Option<String>,
    pub anatomical_traits: Vec<String>,
    pub required_accommodations: Vec<String>,
    pub modular_baseline: String,
}

/// Request parameters for constructing a `BodyCage` for any race, build, or stature tier.
#[derive(Debug, Clone, Default, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct BodyProfileRequest {
    pub race_id: Option<String>,
    pub rig_profile_id: Option<String>,
    pub build_preset: Option<BodyBuildPreset>,
    pub profile_id: Option<String>,
    pub height_permille: Option<u16>,
    pub height_scale: Option<f32>,
    pub shoulder_permille: Option<u16>,
    pub waist_permille: Option<u16>,
    pub hip_permille: Option<u16>,
    pub muscle_permille: Option<u16>,
    pub ear_horn_attachment_id: Option<String>,
    pub extra_traits: Vec<String>,
}

impl BodyProfileRequest {
    pub fn standard() -> Self {
        Self {
            race_id: Some(DEFAULT_REFERENCE_RACE_ID.to_string()),
            build_preset: Some(BodyBuildPreset::Standard),
            height_permille: Some(1000),
            ..Self::default()
        }
    }

    pub fn for_build(build: BodyBuildPreset) -> Self {
        Self {
            race_id: Some(DEFAULT_REFERENCE_RACE_ID.to_string()),
            build_preset: Some(build),
            height_permille: Some(build.height_permille()),
            shoulder_permille: Some(build.shoulder_permille()),
            waist_permille: Some(build.waist_permille()),
            hip_permille: Some(build.hip_permille()),
            muscle_permille: Some(build.muscle_permille()),
            ..Self::default()
        }
    }

    pub fn for_race_and_scale(race_id: &str, height_scale: f32) -> Self {
        Self {
            race_id: Some(race_id.to_string()),
            height_scale: Some(height_scale),
            ..Self::default()
        }
    }

    pub fn from_appearance_recipe(recipe: &AppearanceRecipeV2) -> Self {
        Self {
            race_id: Some(recipe.race_id.clone()),
            rig_profile_id: recipe.rig_profile_id.clone(),
            build_preset: BodyBuildPreset::parse_id(&recipe.body_profile.profile_id),
            profile_id: Some(recipe.body_profile.profile_id.clone()),
            height_permille: Some(recipe.body_profile.height_permille),
            height_scale: Some(recipe.height_scale),
            shoulder_permille: Some(recipe.body_profile.shoulder_permille),
            waist_permille: Some(recipe.body_profile.waist_permille),
            hip_permille: recipe.body_profile.hip_permille,
            muscle_permille: Some(recipe.body_profile.muscle_permille),
            ear_horn_attachment_id: recipe.ear_horn_attachment_id.clone(),
            extra_traits: Vec::new(),
        }
    }
}

/// Torso asymmetric superellipse cross-section at height `y_m`.
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct TorsoProfileSample {
    pub cx: f32,
    pub cz: f32,
    pub rx: f32,
    pub rz_f: f32,
    pub rz_b: f32,
    pub exp_f: f32,
    pub exp_b: f32,
}

/// Concentric shell cross-section at torso height `y_m` for layer `L1..L4`.
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ConcentricShellSample {
    pub layer: ShellLayer,
    pub clearance_m: f32,
    pub min_clearance_m: f32,
    pub max_clearance_m: f32,
    pub cx: f32,
    pub cz: f32,
    pub rx: f32,
    pub rz_f: f32,
    pub rz_b: f32,
    pub exp_f: f32,
    pub exp_b: f32,
}

/// Scaled bone rest-pose binding in both parent-local and world rest coordinates.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct BoneBind {
    pub id: String,
    pub parent: Option<String>,
    pub group: String,
    pub protected_pivot: bool,
    pub rest_local_pos_m: [f32; 3],
    pub rest_world_pos_m: [f32; 3],
}

/// Scaled socket or pure-data extension anchor in both bone-local and world rest space.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SocketBind {
    pub id: String,
    pub bone: String,
    pub local_pos_m: [f32; 3],
    pub world_pos_m: [f32; 3],
    pub rot_rad: [f32; 3],
    pub inherit_scale: bool,
    pub pure_data_extension: bool,
}

/// Axis-aligned anatomical region partition inside the 18-zone `bodyMask`.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct BodyMaskZone {
    pub region: BodyMaskRegion,
    pub index: u8,
    pub bone: String,
    pub protected: bool,
    pub min_m: [f32; 3],
    pub max_m: [f32; 3],
    pub adjacent: Vec<BodyMaskRegion>,
}

/// Fail-closed body-mask culling outcome preserving `HEAD`/`NECK`/`HAND_L`/`HAND_R`.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct BodyMaskCullingOutcome {
    pub ok: bool,
    pub visible_regions: Vec<BodyMaskRegion>,
    pub culled_regions: BTreeSet<BodyMaskRegion>,
    pub blocked_protected_regions: Vec<BodyMaskRegion>,
}

/// Anatomical capsule used for cloth collision and dynamic limb sweep clearance.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CollisionCapsule {
    pub id: String,
    pub bone: String,
    pub p0: [f32; 3],
    pub p1: [f32; 3],
    pub radius_m: f32,
}

/// Species-specific protruding head/face anatomical feature volume.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum HeadFeatureKind {
    PointedEar,
    BeastkinEar,
    Horn,
    Tusk,
    Snout,
    BraidedBeard,
    Halo,
    FungalCap,
}

/// Scaled 3D collision volume representing a special head feature (ears, horns, tusks, etc.).
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct HeadFeatureVolume {
    pub feature_id: String,
    pub kind: HeadFeatureKind,
    pub anchor: String,
    pub trait_tag: String,
    pub required_accommodation: String,
    pub p0: [f32; 3],
    pub p1: [f32; 3],
    pub radius_m: f32,
}

/// Seam ring descriptor for neck, waist, wrists, and ankles.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SeamRing {
    pub id: String,
    pub center_m: [f32; 3],
    pub radius_x_m: f32,
    pub radius_z_m: f32,
}

/// Single vertex on the shared-topology parametric `CageSurfaceMesh`.
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CageVertex {
    pub position: [f32; 3],
    pub normal: [f32; 3],
    pub region: BodyMaskRegion,
    pub bone_index: u8,
}

/// Shared-topology parametric triangle mesh representing the real 3D body surface.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CageSurfaceMesh {
    pub vertices: Vec<CageVertex>,
    pub triangles: Vec<[usize; 3]>,
    pub face_normals: Vec<[f32; 3]>,
}

/// Barycentric surface binding of a garment vertex onto the reference body cage.
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SurfaceBinding {
    pub triangle_index: usize,
    pub barycentric: [f32; 3],
    pub surface_point: [f32; 3],
    pub surface_normal: [f32; 3],
    pub signed_clearance_m: f32,
    pub region: BodyMaskRegion,
}

/// Analytical tapered limb segment for exact mesh-consistent interior sign checks.
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
struct TaperedSegmentSdf {
    p0: [f32; 3],
    p1: [f32; 3],
    r0: f32,
    r1: f32,
}

/// Complete pure-data parametric humanoid `BodyCage` (Astra Plan Section 16.2 `RestBody`).
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct BodyCage {
    pub schema_version: u32,
    pub rig_version: String,
    pub voxel_size_meters: f32,
    pub profile: ResolvedBodyProfile,
    pub landmarks: ScaledLandmarks,
    pub skeleton_bind: BTreeMap<String, BoneBind>,
    pub base_sockets: BTreeMap<String, SocketBind>,
    pub extension_anchors: BTreeMap<String, SocketBind>,
    pub body_mask: BTreeMap<BodyMaskRegion, BodyMaskZone>,
    pub collision_capsules: BTreeMap<String, CollisionCapsule>,
    pub head_feature_volumes: Vec<HeadFeatureVolume>,
    pub seam_rings: BTreeMap<String, SeamRing>,
    pub torso_ring_heights_m: Vec<f32>,
    pub surface_mesh: CageSurfaceMesh,
    #[serde(skip)]
    limb_sdfs: Vec<TaperedSegmentSdf>,
}

// ============================================================================
// Bundled JSON Catalog Deserialization (Zero Panics)
// ============================================================================

#[derive(Debug, Clone, Deserialize)]
#[serde(rename_all = "camelCase")]
struct RawBodyProfilesFile {
    builds: BTreeMap<String, RawBuildPreset>,
    hero_scale_presets: BTreeMap<String, RawHeroScalePreset>,
    race_profiles: BTreeMap<String, RaceBodyProfileEntry>,
}

#[derive(Debug, Clone, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct RawBuildPreset {
    pub build_id: String,
    pub archetype: BodyArchetypeV2,
    pub height_permille: u16,
    pub shoulder_permille: u16,
    pub waist_permille: u16,
    pub hip_permille: u16,
    pub muscle_permille: u16,
    pub girth_scale: f32,
}

#[derive(Debug, Clone, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct RawHeroScalePreset {
    pub profile_id: String,
    pub build_id: String,
    pub archetype: BodyArchetypeV2,
    pub height_permille: u16,
    pub shoulder_permille: u16,
    pub waist_permille: u16,
    pub hip_permille: u16,
    pub muscle_permille: u16,
}

#[derive(Debug, Clone, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct RaceDefaultBodyProfile {
    pub profile_id: String,
    pub archetype: BodyArchetypeV2,
    pub height_permille: u16,
    pub shoulder_permille: u16,
    pub waist_permille: u16,
    pub hip_permille: u16,
    pub muscle_permille: u16,
}

#[derive(Debug, Clone, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct RaceMorphBounds {
    pub height_permille_range: [u16; 2],
    pub shoulder_permille_range: [u16; 2],
    pub waist_permille_range: [u16; 2],
    pub hip_permille_range: [u16; 2],
    pub muscle_permille_range: [u16; 2],
}

#[derive(Debug, Clone, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ReferenceBodyMeters {
    pub stature: f32,
    pub shoulder_width: f32,
    pub chest_depth: f32,
    pub waist_width: f32,
    pub hip_width: f32,
    pub arm_length: f32,
    pub leg_length: f32,
    pub head_scale: f32,
    pub foot_plane_y: f32,
}

/// Catalog entry for one of the 17 playable humanoid races in `body_profiles.json`.
#[derive(Debug, Clone, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct RaceBodyProfileEntry {
    pub race_id: String,
    pub rig_profile_id: String,
    pub parent_race_id: String,
    pub shared_skeleton_version: String,
    pub size_tier: String,
    pub default_archetype: BodyArchetypeV2,
    pub default_body_profile: RaceDefaultBodyProfile,
    pub morph_bounds: RaceMorphBounds,
    pub reference_body_m: ReferenceBodyMeters,
    pub default_face_preset_id: String,
    pub default_ear_horn_attachment_id: Option<String>,
    pub anatomical_traits: Vec<String>,
    pub required_accommodations: Vec<String>,
    pub modular_baseline: String,
}

#[derive(Debug, Clone, Deserialize)]
#[serde(rename_all = "camelCase")]
struct RawRigProfilesFile {
    canonical_bones: RawCanonicalBones,
    sockets: RawSocketsBundle,
    body_mask_regions: RawBodyMaskRegions,
}

#[derive(Debug, Clone, Deserialize)]
#[serde(rename_all = "camelCase")]
struct RawCanonicalBones {
    body: Vec<RawBoneDef>,
    facial: Vec<RawBoneDef>,
    opt2_skirt_extensions: Vec<RawBoneDef>,
}

#[derive(Debug, Clone, Deserialize)]
#[serde(rename_all = "camelCase")]
struct RawBoneDef {
    id: String,
    parent: Option<String>,
    group: String,
    rest_pos_m: [f32; 3],
    protected_pivot: bool,
}

#[derive(Debug, Clone, Deserialize)]
#[serde(rename_all = "camelCase")]
struct RawSocketsBundle {
    base: Vec<RawSocketDef>,
    extensions: Vec<RawSocketDef>,
}

#[derive(Debug, Clone, Deserialize)]
#[serde(rename_all = "camelCase")]
struct RawSocketDef {
    id: String,
    bone: String,
    pos: [f32; 3],
    rot: [f32; 3],
    inherit_scale: bool,
    #[serde(default)]
    pure_data_extension: bool,
}

#[derive(Debug, Clone, Deserialize)]
#[serde(rename_all = "camelCase")]
struct RawBodyMaskRegions {
    regions: Vec<RawBodyMaskRegionDef>,
}

#[derive(Debug, Clone, Deserialize)]
#[serde(rename_all = "camelCase")]
struct RawBodyMaskRegionDef {
    id: BodyMaskRegion,
    index: u8,
    bone: String,
    protected: bool,
    bounds_m: RawBoundsM,
    adjacent: Vec<BodyMaskRegion>,
}

#[derive(Debug, Clone, Deserialize)]
struct RawBoundsM {
    min: [f32; 3],
    max: [f32; 3],
}

#[derive(Debug, Clone, Deserialize)]
#[serde(rename_all = "camelCase")]
struct RawFaceProfilesFile {
    ear_horn_attachments: BTreeMap<String, EarHornAttachmentEntry>,
}

#[derive(Debug, Clone, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct EarHornAttachmentEntry {
    pub attachment_id: String,
    pub kind: String,
    pub style_kind: String,
    pub anchors: Vec<String>,
    pub species_topology: String,
    pub accommodation_tags: Vec<String>,
    #[serde(default)]
    pub includes_lower_tusks: bool,
}

/// Validated pure-Rust catalog combining `body_profiles.json`, `rig_profiles.json`,
/// and `face_profiles.json`.
#[derive(Debug, Clone)]
pub struct BodyCageCatalog {
    builds: BTreeMap<String, RawBuildPreset>,
    hero_scale_presets: BTreeMap<String, RawHeroScalePreset>,
    races: BTreeMap<String, RaceBodyProfileEntry>,
    race_by_rig_profile: BTreeMap<String, String>,
    body_bones: Vec<RawBoneDef>,
    facial_bones: Vec<RawBoneDef>,
    opt2_skirt_bones: Vec<RawBoneDef>,
    base_sockets: Vec<RawSocketDef>,
    extension_anchors: Vec<RawSocketDef>,
    body_mask_regions: Vec<RawBodyMaskRegionDef>,
    ear_horn_attachments: BTreeMap<String, EarHornAttachmentEntry>,
}

impl BodyCageCatalog {
    /// Parses and validates all bundled character profile JSON catalogs without panicking.
    pub fn from_bundled() -> Result<Self, BodyCageError> {
        Self::from_json_strs(
            BUNDLED_BODY_PROFILES_JSON,
            BUNDLED_RIG_PROFILES_JSON,
            BUNDLED_FACE_PROFILES_JSON,
        )
    }

    pub fn from_json_strs(
        body_profiles_json: &str,
        rig_profiles_json: &str,
        face_profiles_json: &str,
    ) -> Result<Self, BodyCageError> {
        let body_file: RawBodyProfilesFile = serde_json::from_str(body_profiles_json).map_err(|e| {
            BodyCageError::CatalogParse {
                catalog: "body_profiles.json".to_string(),
                message: e.to_string(),
            }
        })?;
        let rig_file: RawRigProfilesFile = serde_json::from_str(rig_profiles_json).map_err(|e| {
            BodyCageError::CatalogParse {
                catalog: "rig_profiles.json".to_string(),
                message: e.to_string(),
            }
        })?;
        let face_file: RawFaceProfilesFile = serde_json::from_str(face_profiles_json).map_err(|e| {
            BodyCageError::CatalogParse {
                catalog: "face_profiles.json".to_string(),
                message: e.to_string(),
            }
        })?;

        if body_file.race_profiles.len() != 17 {
            return Err(BodyCageError::CatalogIntegrity {
                catalog: "body_profiles.json".to_string(),
                reason: format!("expected 17 playable races, got {}", body_file.race_profiles.len()),
            });
        }
        if body_file.builds.len() != 4 {
            return Err(BodyCageError::CatalogIntegrity {
                catalog: "body_profiles.json".to_string(),
                reason: format!("expected 4 build presets, got {}", body_file.builds.len()),
            });
        }
        if rig_file.canonical_bones.body.len() != CANONICAL_BODY_BONES_20.len()
            || rig_file.canonical_bones.facial.len() != CANONICAL_FACIAL_BONES_5.len()
        {
            return Err(BodyCageError::CatalogIntegrity {
                catalog: "rig_profiles.json".to_string(),
                reason: "canonical bone counts do not match 20 body + 5 facial".to_string(),
            });
        }
        if rig_file.body_mask_regions.regions.len() != CANONICAL_BODY_MASK_REGIONS_18.len() {
            return Err(BodyCageError::CatalogIntegrity {
                catalog: "rig_profiles.json".to_string(),
                reason: "bodyMask regions must contain exactly 18 regions".to_string(),
            });
        }

        let mut race_by_rig_profile = BTreeMap::new();
        for (race_id, entry) in &body_file.race_profiles {
            race_by_rig_profile.insert(entry.rig_profile_id.clone(), race_id.clone());
        }

        Ok(Self {
            builds: body_file.builds,
            hero_scale_presets: body_file.hero_scale_presets,
            races: body_file.race_profiles,
            race_by_rig_profile,
            body_bones: rig_file.canonical_bones.body,
            facial_bones: rig_file.canonical_bones.facial,
            opt2_skirt_bones: rig_file.canonical_bones.opt2_skirt_extensions,
            base_sockets: rig_file.sockets.base,
            extension_anchors: rig_file.sockets.extensions,
            body_mask_regions: rig_file.body_mask_regions.regions,
            ear_horn_attachments: face_file.ear_horn_attachments,
        })
    }

    pub fn playable_race_ids(&self) -> Vec<&str> {
        self.races.keys().map(String::as_str).collect()
    }

    pub fn race_count(&self) -> usize {
        self.races.len()
    }

    pub fn build_count(&self) -> usize {
        self.builds.len()
    }

    pub fn race_entry(&self, race_id_or_rig_profile: &str) -> Option<&RaceBodyProfileEntry> {
        if let Some(entry) = self.races.get(race_id_or_rig_profile) {
            return Some(entry);
        }
        self.race_by_rig_profile
            .get(race_id_or_rig_profile)
            .and_then(|id| self.races.get(id))
    }

    pub fn ear_horn_attachment(&self, id: &str) -> Option<&EarHornAttachmentEntry> {
        self.ear_horn_attachments.get(id)
    }

    /// Resolves a validated, quantized `ResolvedBodyProfile` matching `HumanoidBodyCage.js`.
    pub fn resolve_profile(
        &self,
        req: &BodyProfileRequest,
    ) -> Result<ResolvedBodyProfile, BodyCageError> {
        let race_entry = if let Some(race_id) = req.race_id.as_deref() {
            self.race_entry(race_id)
                .ok_or_else(|| BodyCageError::UnknownRace {
                    id: race_id.to_string(),
                })?
        } else if let Some(rig_id) = req.rig_profile_id.as_deref() {
            self.race_entry(rig_id)
                .ok_or_else(|| BodyCageError::UnknownRace {
                    id: rig_id.to_string(),
                })?
        } else {
            self.race_entry(DEFAULT_REFERENCE_RACE_ID)
                .ok_or_else(|| BodyCageError::UnknownRace {
                    id: DEFAULT_REFERENCE_RACE_ID.to_string(),
                })?
        };

        let build_from_profile_id = req
            .profile_id
            .as_deref()
            .and_then(|p| self.builds.get(p));
        let hero_from_profile_id = req
            .profile_id
            .as_deref()
            .and_then(|p| self.hero_scale_presets.get(p));
        let build_from_enum = req
            .build_preset
            .and_then(|b| self.builds.get(b.as_str()));

        let raw_height_permille = if let Some(hp) = req.height_permille {
            if !(HEIGHT_PERMILLE_MIN..=HEIGHT_PERMILLE_MAX).contains(&hp) {
                return Err(BodyCageError::HeightScaleOutOfRange {
                    value: f32::from(hp) / 1000.0,
                    min: HEIGHT_SCALE_MIN,
                    max: HEIGHT_SCALE_MAX,
                });
            }
            hp
        } else if let Some(hs) = req.height_scale {
            if !hs.is_finite() || hs < HEIGHT_SCALE_MIN - 1e-4 || hs > HEIGHT_SCALE_MAX + 1e-4 {
                return Err(BodyCageError::HeightScaleOutOfRange {
                    value: hs,
                    min: HEIGHT_SCALE_MIN,
                    max: HEIGHT_SCALE_MAX,
                });
            }
            (hs * 1000.0).round() as u16
        } else if let Some(b) = build_from_enum {
            b.height_permille
        } else if let Some(b) = build_from_profile_id {
            b.height_permille
        } else if let Some(h) = hero_from_profile_id {
            h.height_permille
        } else {
            race_entry.default_body_profile.height_permille
        };

        let bounds = &race_entry.morph_bounds;
        let defaults = &race_entry.default_body_profile;

        let height_permille = raw_height_permille.clamp(
            HEIGHT_PERMILLE_MIN.max(bounds.height_permille_range[0]),
            HEIGHT_PERMILLE_MAX.min(bounds.height_permille_range[1]),
        );
        let height_scale = round4(f32::from(height_permille) / 1000.0);

        let shoulder_raw = req
            .shoulder_permille
            .or_else(|| build_from_enum.map(|b| b.shoulder_permille))
            .or_else(|| build_from_profile_id.map(|b| b.shoulder_permille))
            .or_else(|| hero_from_profile_id.map(|h| h.shoulder_permille))
            .unwrap_or(defaults.shoulder_permille);
        let waist_raw = req
            .waist_permille
            .or_else(|| build_from_enum.map(|b| b.waist_permille))
            .or_else(|| build_from_profile_id.map(|b| b.waist_permille))
            .or_else(|| hero_from_profile_id.map(|h| h.waist_permille))
            .unwrap_or(defaults.waist_permille);
        let hip_raw = req
            .hip_permille
            .or_else(|| build_from_enum.map(|b| b.hip_permille))
            .or_else(|| build_from_profile_id.map(|b| b.hip_permille))
            .or_else(|| hero_from_profile_id.map(|h| h.hip_permille))
            .unwrap_or(defaults.hip_permille);
        let muscle_raw = req
            .muscle_permille
            .or_else(|| build_from_enum.map(|b| b.muscle_permille))
            .or_else(|| build_from_profile_id.map(|b| b.muscle_permille))
            .or_else(|| hero_from_profile_id.map(|h| h.muscle_permille))
            .unwrap_or(defaults.muscle_permille);

        let shoulder_permille = shoulder_raw.clamp(
            bounds.shoulder_permille_range[0],
            bounds.shoulder_permille_range[1],
        );
        let waist_permille = waist_raw.clamp(
            bounds.waist_permille_range[0],
            bounds.waist_permille_range[1],
        );
        let hip_permille = hip_raw.clamp(
            bounds.hip_permille_range[0],
            bounds.hip_permille_range[1],
        );
        let muscle_permille = muscle_raw.clamp(
            bounds.muscle_permille_range[0],
            bounds.muscle_permille_range[1],
        );

        let archetype = build_from_enum
            .map(|b| b.archetype)
            .or_else(|| build_from_profile_id.map(|b| b.archetype))
            .or_else(|| hero_from_profile_id.map(|h| h.archetype))
            .unwrap_or_else(|| {
                if height_scale <= 0.92 {
                    BodyArchetypeV2::Petite
                } else if height_scale >= 1.08 || shoulder_permille >= 1120 {
                    BodyArchetypeV2::Stout
                } else {
                    race_entry.default_archetype
                }
            });

        let build_id = build_from_enum
            .map(|b| b.build_id.clone())
            .or_else(|| build_from_profile_id.map(|b| b.build_id.clone()))
            .or_else(|| hero_from_profile_id.map(|h| h.build_id.clone()))
            .unwrap_or_else(|| archetype.as_str().to_string());

        let ref_body = &race_entry.reference_body_m;
        let race_stature_ratio = ref_body.stature / REFERENCE_STATURE_METERS;
        let stature_m = round4(ref_body.stature * height_scale);
        let height_cm = (stature_m * 100.0).round() as u16;

        let is_standard_steppe = race_entry.race_id == DEFAULT_REFERENCE_RACE_ID;
        let ref_leg_ratio = if is_standard_steppe {
            1.0
        } else {
            ref_body.leg_length / 0.87
        };
        let leg_y = round5(ref_leg_ratio * height_scale);
        let head_y = round5(
            ref_body.head_scale * race_stature_ratio.powf(0.56) * height_scale.powf(0.88),
        );
        let neck_y = round5((race_stature_ratio * height_scale).clamp(0.72, 1.25));

        let ref_lm = ScaledLandmarks::standard_reference();
        let ref_legs_h = ref_lm.crotch_y;
        let ref_torso_h = ref_lm.clavicle_y - ref_lm.crotch_y;
        let ref_neck_h = ref_lm.chin_y - ref_lm.clavicle_y;
        let ref_head_h = ref_lm.head_crown_y - ref_lm.chin_y;

        let scaled_legs_h = ref_legs_h * leg_y;
        let scaled_neck_h = (ref_neck_h * neck_y).max(0.056);
        let scaled_head_h = ref_head_h * head_y;
        let target_crown_y = (scaled_legs_h + scaled_neck_h + scaled_head_h + 0.28)
            .max(stature_m - 0.022 * head_y);
        let torso_y =
            round5(((target_crown_y - scaled_legs_h - scaled_neck_h - scaled_head_h) / ref_torso_h).max(0.55));

        let race_width_ratio = ref_body.shoulder_width / 0.45;
        let race_depth_ratio = ref_body.chest_depth / 0.25;
        let girth_base = height_scale.powf(0.45);
        let shoulder_x =
            round5(race_width_ratio * (f32::from(shoulder_permille) / 1000.0) * girth_base);
        let waist_x = round5(
            (ref_body.waist_width / 0.32) * (f32::from(waist_permille) / 1000.0) * girth_base,
        );
        let hip_x =
            round5((ref_body.hip_width / 0.35) * (f32::from(hip_permille) / 1000.0) * girth_base);
        let muscle = round5((f32::from(muscle_permille) / 1000.0) * girth_base);
        let raw_depth =
            race_depth_ratio * (0.55 + 0.45 * (f32::from(muscle_permille) / 1000.0)) * girth_base;
        let depth_z = round5(
            if race_entry.size_tier == "medium" && height_scale >= 0.94 {
                raw_depth.max(0.985)
            } else {
                raw_depth
            },
        );
        let arm_length = round5((ref_body.arm_length / 0.75) * height_scale);
        let head_xz = round5(
            ref_body.head_scale * race_stature_ratio.powf(0.38) * height_scale.powf(0.65),
        );
        let neck_xz = round5((0.85 + 0.15 * shoulder_x).clamp(0.78, 1.04));
        let overall_y = round5(race_stature_ratio * height_scale);

        let profile_id = req
            .profile_id
            .clone()
            .or_else(|| hero_from_profile_id.map(|h| h.profile_id.clone()))
            .unwrap_or_else(|| race_entry.rig_profile_id.clone());

        let head_ratio = round4(stature_m / (scaled_head_h * 1.033).max(0.12));

        let ear_horn_attachment_id = req
            .ear_horn_attachment_id
            .clone()
            .or_else(|| race_entry.default_ear_horn_attachment_id.clone());

        let mut anatomical_traits = race_entry.anatomical_traits.clone();
        let mut required_accommodations = race_entry.required_accommodations.clone();
        if let Some(att_id) = ear_horn_attachment_id.as_deref() {
            if let Some(att) = self.ear_horn_attachments.get(att_id) {
                if !anatomical_traits.contains(&att.species_topology) {
                    anatomical_traits.push(att.species_topology.clone());
                }
                if att.style_kind != "human_ear" {
                    for tag in &att.accommodation_tags {
                        if !required_accommodations.contains(tag) {
                            required_accommodations.push(tag.clone());
                        }
                    }
                }
            }
        }
        for extra in &req.extra_traits {
            if !anatomical_traits.contains(extra) {
                anatomical_traits.push(extra.clone());
            }
        }

        Ok(ResolvedBodyProfile {
            profile_id,
            race_id: race_entry.race_id.clone(),
            rig_profile_id: race_entry.rig_profile_id.clone(),
            parent_race_id: race_entry.parent_race_id.clone(),
            shared_skeleton_version: CANONICAL_RIG_VERSION_V2.to_string(),
            size_tier: race_entry.size_tier.clone(),
            archetype,
            build_id,
            height_permille,
            height_scale,
            height_cm,
            stature_m,
            head_ratio,
            shoulder_permille,
            waist_permille,
            hip_permille,
            muscle_permille,
            scales: BodyScales {
                overall_y,
                leg_y,
                torso_y,
                neck_y,
                head_y,
                head_xz,
                shoulder_x,
                waist_x,
                hip_x,
                muscle,
                depth_z,
                arm_length,
                neck_xz,
            },
            default_face_preset_id: race_entry.default_face_preset_id.clone(),
            ear_horn_attachment_id,
            anatomical_traits,
            required_accommodations,
            modular_baseline: race_entry.modular_baseline.clone(),
        })
    }

    /// Builds a complete parametric `BodyCage` for the requested race, build, and scale.
    pub fn build_body_cage(&self, req: &BodyProfileRequest) -> Result<BodyCage, BodyCageError> {
        let profile = self.resolve_profile(req)?;
        let landmarks = compute_scaled_landmarks(&profile);
        let skeleton_bind = self.build_scaled_skeleton_bind(&profile);
        let (base_sockets, extension_anchors) =
            self.build_scaled_sockets(&profile, &skeleton_bind);
        let body_mask = self.build_scaled_body_mask(&profile, &landmarks);
        let collision_capsules = build_collision_capsules(&profile, &landmarks);
        let head_feature_volumes = self.build_head_feature_volumes(
            &profile,
            &landmarks,
            &base_sockets,
            &extension_anchors,
            &skeleton_bind,
        );
        let seam_rings = build_seam_rings(&profile, &landmarks);

        let station_count = 9usize;
        let mut torso_ring_heights_m = Vec::with_capacity(station_count);
        for i in 0..station_count {
            let t = i as f32 / (station_count - 1) as f32;
            torso_ring_heights_m
                .push(round4(landmarks.crotch_y + (landmarks.clavicle_y - landmarks.crotch_y) * t));
        }

        let (surface_mesh, limb_sdfs) = build_parametric_surface_mesh(&profile, &landmarks);

        Ok(BodyCage {
            schema_version: CHARACTER_V2_SCHEMA_VERSION,
            rig_version: CANONICAL_RIG_VERSION_V2.to_string(),
            voxel_size_meters: VOXEL_SIZE_METERS,
            profile,
            landmarks,
            skeleton_bind,
            base_sockets,
            extension_anchors,
            body_mask,
            collision_capsules,
            head_feature_volumes,
            seam_rings,
            torso_ring_heights_m,
            surface_mesh,
            limb_sdfs,
        })
    }

    /// Convenience builder for the canonical `standard (1.00)` reference authoring cage.
    pub fn build_reference_cage(&self) -> Result<BodyCage, BodyCageError> {
        self.build_body_cage(&BodyProfileRequest::standard())
    }

    fn build_scaled_skeleton_bind(&self, profile: &ResolvedBodyProfile) -> BTreeMap<String, BoneBind> {
        let s = &profile.scales;
        let mut local_by_id: BTreeMap<String, (&RawBoneDef, [f32; 3])> = BTreeMap::new();

        for b in self
            .body_bones
            .iter()
            .chain(self.facial_bones.iter())
            .chain(self.opt2_skirt_bones.iter())
        {
            let (sx, sy, sz) = if b.id == "pelvis" {
                (1.0, s.leg_y, 1.0)
            } else if b.id == "spine" || b.id == "chest" || b.id == "neck" {
                (1.0, s.torso_y, s.depth_z)
            } else if b.id == "head" {
                (1.0, s.neck_y, s.head_xz)
            } else if b.group == "facial" {
                (s.head_xz, s.head_y, s.head_xz)
            } else if b.id == "shoulder.L" || b.id == "shoulder.R" {
                (s.shoulder_x, s.torso_y, s.depth_z)
            } else if b.group == "arm_L" || b.group == "arm_R" {
                (s.arm_length, s.arm_length, s.arm_length)
            } else if b.group == "leg_L" || b.group == "leg_R" {
                (s.hip_x, s.leg_y, s.depth_z)
            } else if b.group == "garment_skirt" {
                (s.hip_x, s.leg_y, s.depth_z)
            } else {
                (1.0, 1.0, 1.0)
            };

            let local = [
                round5(b.rest_pos_m[0] * sx),
                round5(b.rest_pos_m[1] * sy),
                round5(b.rest_pos_m[2] * sz),
            ];
            local_by_id.insert(b.id.clone(), (b, local));
        }

        let mut world_cache: BTreeMap<String, [f32; 3]> = BTreeMap::new();
        let all_defs: Vec<&RawBoneDef> = self
            .body_bones
            .iter()
            .chain(self.facial_bones.iter())
            .chain(self.opt2_skirt_bones.iter())
            .collect();

        // Parents always precede children in canonical order; iterate up to 8 passes for safety.
        for _ in 0..8 {
            let mut progress = false;
            for b in &all_defs {
                if world_cache.contains_key(&b.id) {
                    continue;
                }
                let local = local_by_id
                    .get(&b.id)
                    .map(|(_, pos)| *pos)
                    .unwrap_or([0.0, 0.0, 0.0]);
                let world = match b.parent.as_deref() {
                    None => local,
                    Some(parent_id) => {
                        if let Some(&p_world) = world_cache.get(parent_id) {
                            [
                                round5(p_world[0] + local[0]),
                                round5(p_world[1] + local[1]),
                                round5(p_world[2] + local[2]),
                            ]
                        } else {
                            continue;
                        }
                    }
                };
                world_cache.insert(b.id.clone(), world);
                progress = true;
            }
            if !progress {
                break;
            }
        }

        let mut out = BTreeMap::new();
        for b in all_defs {
            let local = local_by_id
                .get(&b.id)
                .map(|(_, pos)| *pos)
                .unwrap_or([0.0, 0.0, 0.0]);
            let world = world_cache.get(&b.id).copied().unwrap_or(local);
            out.insert(
                b.id.clone(),
                BoneBind {
                    id: b.id.clone(),
                    parent: b.parent.clone(),
                    group: b.group.clone(),
                    protected_pivot: b.protected_pivot
                        || PROTECTED_PIVOT_BONES_5.contains(&b.id.as_str()),
                    rest_local_pos_m: local,
                    rest_world_pos_m: world,
                },
            );
        }
        out
    }

    fn build_scaled_sockets(
        &self,
        profile: &ResolvedBodyProfile,
        skeleton: &BTreeMap<String, BoneBind>,
    ) -> (BTreeMap<String, SocketBind>, BTreeMap<String, SocketBind>) {
        let s = &profile.scales;
        let scale_socket = |sock: &RawSocketDef| -> SocketBind {
            let (sx, sy, sz) = if sock.bone == "head" || sock.bone == "jaw" {
                (s.head_xz, s.head_y, s.head_xz)
            } else if sock.bone == "pelvis" {
                (s.hip_x, s.torso_y, s.depth_z)
            } else if sock.bone == "chest" || sock.bone == "spine" {
                (s.shoulder_x, s.torso_y, s.depth_z)
            } else if sock.bone == "hand.L" || sock.bone == "hand.R" {
                (s.arm_length, s.arm_length, s.arm_length)
            } else {
                (1.0, 1.0, 1.0)
            };
            let local_pos_m = [
                round5(sock.pos[0] * sx),
                round5(sock.pos[1] * sy),
                round5(sock.pos[2] * sz),
            ];
            let bone_world = skeleton
                .get(&sock.bone)
                .map(|b| b.rest_world_pos_m)
                .unwrap_or([0.0, 0.0, 0.0]);
            let world_pos_m = [
                round5(bone_world[0] + local_pos_m[0]),
                round5(bone_world[1] + local_pos_m[1]),
                round5(bone_world[2] + local_pos_m[2]),
            ];
            SocketBind {
                id: sock.id.clone(),
                bone: sock.bone.clone(),
                local_pos_m,
                world_pos_m,
                rot_rad: sock.rot,
                inherit_scale: sock.inherit_scale,
                pure_data_extension: sock.pure_data_extension,
            }
        };

        let mut base = BTreeMap::new();
        for sock in &self.base_sockets {
            base.insert(sock.id.clone(), scale_socket(sock));
        }
        let mut ext = BTreeMap::new();
        for sock in &self.extension_anchors {
            ext.insert(sock.id.clone(), scale_socket(sock));
        }
        (base, ext)
    }

    fn build_scaled_body_mask(
        &self,
        profile: &ResolvedBodyProfile,
        lm: &ScaledLandmarks,
    ) -> BTreeMap<BodyMaskRegion, BodyMaskZone> {
        let s = &profile.scales;
        let ref_lm = ScaledLandmarks::standard_reference();

        let map_y = |y: f32| -> f32 {
            if y <= ref_lm.crotch_y {
                round4(y * s.leg_y)
            } else if y <= ref_lm.clavicle_y {
                round4(lm.crotch_y + (y - ref_lm.crotch_y) * s.torso_y)
            } else if y <= ref_lm.chin_y {
                let u = (y - ref_lm.clavicle_y) / (ref_lm.chin_y - ref_lm.clavicle_y).max(1e-6);
                round4(lm.clavicle_y + u * (lm.chin_y - lm.clavicle_y))
            } else {
                round4(lm.chin_y + (y - ref_lm.chin_y) * s.head_y)
            }
        };

        let mut out = BTreeMap::new();
        for reg in &self.body_mask_regions {
            let sx = match reg.id {
                BodyMaskRegion::Head => s.head_xz,
                BodyMaskRegion::Neck => s.neck_xz,
                BodyMaskRegion::Pelvis
                | BodyMaskRegion::ThighL
                | BodyMaskRegion::ThighR
                | BodyMaskRegion::ShinL
                | BodyMaskRegion::ShinR
                | BodyMaskRegion::FootL
                | BodyMaskRegion::FootR => s.hip_x,
                BodyMaskRegion::Abdomen => s.waist_x,
                _ => s.shoulder_x,
            };
            let sz = match reg.id {
                BodyMaskRegion::Head => s.head_xz,
                BodyMaskRegion::Neck => s.neck_xz,
                _ => s.depth_z,
            };
            let min_m = [
                round4(reg.bounds_m.min[0] * sx),
                map_y(reg.bounds_m.min[1]),
                round4(reg.bounds_m.min[2] * sz),
            ];
            let max_m = [
                round4(reg.bounds_m.max[0] * sx),
                map_y(reg.bounds_m.max[1]),
                round4(reg.bounds_m.max[2] * sz),
            ];
            out.insert(
                reg.id,
                BodyMaskZone {
                    region: reg.id,
                    index: reg.index,
                    bone: reg.bone.clone(),
                    protected: reg.protected || reg.id.is_protected(),
                    min_m,
                    max_m,
                    adjacent: reg.adjacent.clone(),
                },
            );
        }
        out
    }

    fn build_head_feature_volumes(
        &self,
        profile: &ResolvedBodyProfile,
        lm: &ScaledLandmarks,
        base_sockets: &BTreeMap<String, SocketBind>,
        ext_anchors: &BTreeMap<String, SocketBind>,
        skeleton: &BTreeMap<String, BoneBind>,
    ) -> Vec<HeadFeatureVolume> {
        let mut volumes = Vec::new();
        let s_xz = profile.scales.head_xz;
        let s_y = profile.scales.head_y;

        let ear_l = ext_anchors
            .get("head.ear.L")
            .map(|a| a.world_pos_m)
            .unwrap_or([-0.10 * s_xz, lm.eye_center_y, -0.01 * s_xz]);
        let ear_r = ext_anchors
            .get("head.ear.R")
            .map(|a| a.world_pos_m)
            .unwrap_or([0.10 * s_xz, lm.eye_center_y, -0.01 * s_xz]);
        let horn_l = ext_anchors
            .get("head.horn.L")
            .map(|a| a.world_pos_m)
            .unwrap_or([-0.068 * s_xz, lm.head_crown_y - 0.025 * s_y, 0.032 * s_xz]);
        let horn_r = ext_anchors
            .get("head.horn.R")
            .map(|a| a.world_pos_m)
            .unwrap_or([0.068 * s_xz, lm.head_crown_y - 0.025 * s_y, 0.032 * s_xz]);
        let crown = base_sockets
            .get("head.crown")
            .map(|a| a.world_pos_m)
            .unwrap_or([0.0, lm.head_crown_y + 0.012 * s_y, -0.01 * s_xz]);
        let jaw = skeleton
            .get("jaw")
            .map(|b| b.rest_world_pos_m)
            .unwrap_or([0.0, lm.chin_y + 0.045 * s_y, 0.045 * s_xz]);

        let has_trait = |t: &str| profile.anatomical_traits.iter().any(|x| x == t);
        let att_style = profile
            .ear_horn_attachment_id
            .as_deref()
            .and_then(|id| self.ear_horn_attachments.get(id))
            .map(|e| e.style_kind.as_str());

        // Elf / Drow / Gnomish pointed ears
        if has_trait("elf_long_ears")
            || has_trait("drow_long_ears")
            || has_trait("gnomish_ears")
            || att_style == Some("elf_pointed")
        {
            for (side, anchor_id, base, sign) in [
                ("L", "head.ear.L", ear_l, -1.0_f32),
                ("R", "head.ear.R", ear_r, 1.0_f32),
            ] {
                volumes.push(HeadFeatureVolume {
                    feature_id: format!("elf_pointed_ear_{side}"),
                    kind: HeadFeatureKind::PointedEar,
                    anchor: anchor_id.to_string(),
                    trait_tag: "elf_long_ears".to_string(),
                    required_accommodation: "ear_slit_hood_or_helm".to_string(),
                    p0: base,
                    p1: [
                        round5(base[0] + sign * 0.068 * s_xz),
                        round5(base[1] + 0.026 * s_y),
                        round5(base[2] - 0.032 * s_xz),
                    ],
                    radius_m: round5(0.016 * s_xz),
                });
            }
        }

        // Beastkin feline / vulpine upper-cranium ears
        if has_trait("feline_ears")
            || has_trait("vulpine_ears")
            || att_style == Some("cat_ear")
            || att_style == Some("fox_ear")
        {
            let is_fox = has_trait("vulpine_ears") || att_style == Some("fox_ear");
            let ear_h = if is_fox { 0.092 } else { 0.068 };
            let tag = if is_fox { "vulpine_ears" } else { "feline_ears" };
            for (side, anchor_id, sign) in [
                ("L", "head.ear.L", -1.0_f32),
                ("R", "head.ear.R", 1.0_f32),
            ] {
                let root = [
                    round5(sign * 0.058 * s_xz),
                    round5(lm.head_crown_y - 0.028 * s_y),
                    round5(0.004 * s_xz),
                ];
                let tip = [
                    round5(root[0] + sign * 0.026 * s_xz),
                    round5(root[1] + ear_h * s_y),
                    round5(root[2] - 0.012 * s_xz),
                ];
                volumes.push(HeadFeatureVolume {
                    feature_id: format!("beastkin_ear_{side}"),
                    kind: HeadFeatureKind::BeastkinEar,
                    anchor: anchor_id.to_string(),
                    trait_tag: tag.to_string(),
                    required_accommodation: "ear_slit_hood_or_helm".to_string(),
                    p0: root,
                    p1: tip,
                    radius_m: round5(0.020 * s_xz),
                });
            }
        }

        // Tiefling swept horns / Draconic crest horns
        if has_trait("tiefling_swept_horns")
            || has_trait("dragon_crest_horns")
            || att_style == Some("tiefling_horn")
            || att_style == Some("draconic_horn")
        {
            let is_draconic = has_trait("dragon_crest_horns") || att_style == Some("draconic_horn");
            let tag = if is_draconic {
                "dragon_crest_horns"
            } else {
                "tiefling_swept_horns"
            };
            for (side, anchor_id, base, sign) in [
                ("L", "head.horn.L", horn_l, -1.0_f32),
                ("R", "head.horn.R", horn_r, 1.0_f32),
            ] {
                volumes.push(HeadFeatureVolume {
                    feature_id: format!("cranial_horn_{side}"),
                    kind: HeadFeatureKind::Horn,
                    anchor: anchor_id.to_string(),
                    trait_tag: tag.to_string(),
                    required_accommodation: "horn_cutout_helm".to_string(),
                    p0: base,
                    p1: [
                        round5(base[0] + sign * 0.056 * s_xz),
                        round5(base[1] + 0.088 * s_y),
                        round5(base[2] - 0.115 * s_xz),
                    ],
                    radius_m: round5(0.021 * s_xz),
                });
            }
        }

        // Orc lower tusks
        if has_trait("orc_tusks") || att_style == Some("orc_tusk_ear") {
            for (side, sign) in [("L", -1.0_f32), ("R", 1.0_f32)] {
                let root = [
                    round5(sign * 0.028 * s_xz),
                    round5(jaw[1] - 0.004 * s_y),
                    round5(lm.face_front_z - 0.004 * s_xz),
                ];
                let tip = [
                    round5(root[0] + sign * 0.008 * s_xz),
                    round5(root[1] + 0.026 * s_y),
                    round5(root[2] + 0.024 * s_xz),
                ];
                volumes.push(HeadFeatureVolume {
                    feature_id: format!("orc_tusk_{side}"),
                    kind: HeadFeatureKind::Tusk,
                    anchor: "head.face".to_string(),
                    trait_tag: "orc_tusks".to_string(),
                    required_accommodation: "jaw_tusk_mask_clearance".to_string(),
                    p0: root,
                    p1: tip,
                    radius_m: round5(0.010 * s_xz),
                });
            }
        }

        // Draconic protruding snout
        if has_trait("draconic_snout") {
            let root = [0.0, round5(lm.eye_center_y - 0.038 * s_y), round5(lm.face_front_z * 0.85)];
            let tip = [0.0, round5(root[1] - 0.008 * s_y), round5(lm.face_front_z + 0.068 * s_xz)];
            volumes.push(HeadFeatureVolume {
                feature_id: "draconic_snout".to_string(),
                kind: HeadFeatureKind::Snout,
                anchor: "head.face".to_string(),
                trait_tag: "draconic_snout".to_string(),
                required_accommodation: "snout_open_visor".to_string(),
                p0: root,
                p1: tip,
                radius_m: round5(0.036 * s_xz),
            });
        }

        // Dwarf braided beard collar volume
        if has_trait("braided_beard_clearance") {
            volumes.push(HeadFeatureVolume {
                feature_id: "dwarf_braided_beard".to_string(),
                kind: HeadFeatureKind::BraidedBeard,
                anchor: "head.beard".to_string(),
                trait_tag: "braided_beard_clearance".to_string(),
                required_accommodation: "beard_collar_clearance".to_string(),
                p0: [0.0, round5(lm.chin_y), round5(0.068 * s_xz)],
                p1: [0.0, round5(lm.chin_y - 0.095 * s_y), round5(0.098 * s_xz)],
                radius_m: round5(0.042 * s_xz),
            });
        }

        // Aasimar halo above crown
        if has_trait("aasimar_halo") {
            volumes.push(HeadFeatureVolume {
                feature_id: "aasimar_halo".to_string(),
                kind: HeadFeatureKind::Halo,
                anchor: "head.crown".to_string(),
                trait_tag: "aasimar_halo".to_string(),
                required_accommodation: "halo_crown_offset".to_string(),
                p0: [round5(-0.08 * s_xz), round5(crown[1] + 0.055 * s_y), round5(crown[2] - 0.03 * s_xz)],
                p1: [round5(0.08 * s_xz), round5(crown[1] + 0.055 * s_y), round5(crown[2] - 0.03 * s_xz)],
                radius_m: round5(0.018 * s_xz),
            });
        }

        // Myconid wide fungal cap crown
        if has_trait("fungal_cap_crown") {
            volumes.push(HeadFeatureVolume {
                feature_id: "myconid_fungal_cap".to_string(),
                kind: HeadFeatureKind::FungalCap,
                anchor: "head.crown".to_string(),
                trait_tag: "fungal_cap_crown".to_string(),
                required_accommodation: "fungal_cap_crown_adapter".to_string(),
                p0: [round5(-0.14 * s_xz), round5(lm.head_crown_y + 0.025 * s_y), round5(-0.01 * s_xz)],
                p1: [round5(0.14 * s_xz), round5(lm.head_crown_y + 0.025 * s_y), round5(-0.01 * s_xz)],
                radius_m: round5(0.055 * s_xz),
            });
        }

        volumes
    }
}

impl BodyCage {
    /// Samples the torso asymmetric superellipse cross-section at world height `y_m`.
    pub fn sample_torso_profile(&self, y_m: f32) -> Option<TorsoProfileSample> {
        sample_torso_profile(y_m, &self.profile, &self.landmarks)
    }

    /// Samples one of the 4 concentric garment shell bands (`L1..L4`) at torso height `y_m`.
    pub fn sample_concentric_shell(
        &self,
        y_m: f32,
        layer: ShellLayer,
        clearance_override_m: Option<f32>,
    ) -> Option<ConcentricShellSample> {
        sample_concentric_garment_shell(y_m, layer, &self.profile, &self.landmarks, clearance_override_m)
    }

    /// Evaluates fail-closed body-mask culling with permanent protection on `HEAD`/`NECK`/`HAND_L`/`HAND_R`.
    pub fn resolve_body_mask_culling(
        &self,
        requested: &[BodyMaskRegion],
        strict: bool,
    ) -> Result<BodyMaskCullingOutcome, BodyCageError> {
        let mut blocked = Vec::new();
        let mut culled = BTreeSet::new();
        for &reg in requested {
            if reg.is_protected() {
                blocked.push(reg);
            } else {
                culled.insert(reg);
            }
        }
        let ok = blocked.is_empty();
        if strict && !ok {
            if let Some(first) = blocked.first() {
                return Err(BodyCageError::ForbiddenProtectedRegionCull {
                    region: first.as_str().to_string(),
                });
            }
        }
        let visible_regions = BodyMaskRegion::ALL_18
            .iter()
            .copied()
            .filter(|r| !culled.contains(r))
            .collect();
        Ok(BodyMaskCullingOutcome {
            ok,
            visible_regions,
            culled_regions: culled,
            blocked_protected_regions: blocked,
        })
    }

    /// Classifies any meter-space 3D point into one of the 18 canonical body regions.
    pub fn classify_point_region(&self, pt: [f32; 3]) -> BodyMaskRegion {
        let priority = [
            BodyMaskRegion::Head,
            BodyMaskRegion::Neck,
            BodyMaskRegion::HandL,
            BodyMaskRegion::HandR,
            BodyMaskRegion::Chest,
            BodyMaskRegion::Back,
            BodyMaskRegion::Abdomen,
            BodyMaskRegion::Pelvis,
            BodyMaskRegion::UpperArmL,
            BodyMaskRegion::UpperArmR,
            BodyMaskRegion::ForearmL,
            BodyMaskRegion::ForearmR,
            BodyMaskRegion::ThighL,
            BodyMaskRegion::ThighR,
            BodyMaskRegion::ShinL,
            BodyMaskRegion::ShinR,
            BodyMaskRegion::FootL,
            BodyMaskRegion::FootR,
        ];

        for reg in priority {
            if let Some(zone) = self.body_mask.get(&reg) {
                if pt[0] >= zone.min_m[0]
                    && pt[0] <= zone.max_m[0]
                    && pt[1] >= zone.min_m[1]
                    && pt[1] <= zone.max_m[1]
                    && pt[2] >= zone.min_m[2]
                    && pt[2] <= zone.max_m[2]
                {
                    if reg == BodyMaskRegion::Chest && pt[2] < -0.01 {
                        return BodyMaskRegion::Back;
                    }
                    return reg;
                }
            }
        }

        let mut best_reg = BodyMaskRegion::Chest;
        let mut best_d2 = f32::INFINITY;
        for (&reg, zone) in &self.body_mask {
            let cx = (zone.min_m[0] + zone.max_m[0]) * 0.5;
            let cy = (zone.min_m[1] + zone.max_m[1]) * 0.5;
            let cz = (zone.min_m[2] + zone.max_m[2]) * 0.5;
            let dx = pt[0] - cx;
            let dy = pt[1] - cy;
            let dz = pt[2] - cz;
            let d2 = dx * dx + dy * dy + dz * dz;
            if d2 < best_d2 {
                best_d2 = d2;
                best_reg = reg;
            }
        }
        best_reg
    }

    /// Returns the world-space rest position of a canonical bone, base socket, or extension anchor.
    pub fn anchor_world_position(&self, id: &str) -> Option<[f32; 3]> {
        if let Some(s) = self.base_sockets.get(id) {
            return Some(s.world_pos_m);
        }
        if let Some(e) = self.extension_anchors.get(id) {
            return Some(e.world_pos_m);
        }
        self.skeleton_bind.get(id).map(|b| b.rest_world_pos_m)
    }

    /// Returns the map of all 5 protected joint pivot world positions (`pelvis`, `shoulder.L/R`, `thigh.L/R`).
    pub fn protected_pivots(&self) -> BTreeMap<String, [f32; 3]> {
        let mut out = BTreeMap::new();
        for &bone in &PROTECTED_PIVOT_BONES_5 {
            if let Some(bind) = self.skeleton_bind.get(bone) {
                out.insert(bone.to_string(), bind.rest_world_pos_m);
            }
        }
        out
    }

    /// Returns the complete set of bone names supported by this cage skeleton.
    pub fn available_bone_set(&self, include_opt2_skirt: bool) -> BTreeSet<String> {
        self.skeleton_bind
            .values()
            .filter(|b| include_opt2_skirt || b.group != "garment_skirt")
            .map(|b| b.id.clone())
            .collect()
    }

    /// Computes exact closest point, barycentric coordinates, outward normal, and TRUE signed
    /// surface clearance (`> 0` outside skin, `< 0` penetrating inside skin) on `self.surface_mesh`.
    pub fn closest_surface_binding(&self, point: [f32; 3]) -> SurfaceBinding {
        self.closest_surface_binding_with_hint(point, None)
    }

    /// Computes closest surface binding, optionally preferring triangles matching `region_hint`
    /// (and its adjacent regions) when binding a part to a specific anatomical sub-component.
    pub fn closest_surface_binding_with_hint(
        &self,
        point: [f32; 3],
        region_hint: Option<BodyMaskRegion>,
    ) -> SurfaceBinding {
        let allowed_regions: Option<BTreeSet<BodyMaskRegion>> = region_hint.map(|r| {
            let mut set = BTreeSet::new();
            set.insert(r);
            if r == BodyMaskRegion::Chest {
                set.insert(BodyMaskRegion::Back);
            } else if r == BodyMaskRegion::Back {
                set.insert(BodyMaskRegion::Chest);
            }
            if let Some(zone) = self.body_mask.get(&r) {
                for &adj in &zone.adjacent {
                    set.insert(adj);
                }
            }
            set
        });

        let mut best_tri = 0usize;
        let mut best_bary = [1.0_f32, 0.0, 0.0];
        let mut best_q = [0.0_f32; 3];
        let mut best_d2 = f32::INFINITY;

        let search_tris = |filter: Option<&BTreeSet<BodyMaskRegion>>| -> (usize, [f32; 3], [f32; 3], f32) {
            let mut local_tri = 0usize;
            let mut local_bary = [1.0_f32, 0.0, 0.0];
            let mut local_q = [0.0_f32; 3];
            let mut local_d2 = f32::INFINITY;

            for (ti, &[ia, ib, ic]) in self.surface_mesh.triangles.iter().enumerate() {
                let (Some(va), Some(vb), Some(vc)) = (
                    self.surface_mesh.vertices.get(ia),
                    self.surface_mesh.vertices.get(ib),
                    self.surface_mesh.vertices.get(ic),
                ) else {
                    continue;
                };
                if let Some(set) = filter {
                    if !set.contains(&va.region)
                        && !set.contains(&vb.region)
                        && !set.contains(&vc.region)
                    {
                        continue;
                    }
                }
                let (q, bary) = closest_point_on_triangle(point, va.position, vb.position, vc.position);
                let d2 = vec3_dist_sq(point, q);
                if d2 < local_d2 {
                    local_d2 = d2;
                    local_tri = ti;
                    local_bary = bary;
                    local_q = q;
                }
            }
            (local_tri, local_bary, local_q, local_d2)
        };

        if let Some(ref filter) = allowed_regions {
            let (t, b, q, d2) = search_tris(Some(filter));
            if d2.is_finite() {
                best_tri = t;
                best_bary = b;
                best_q = q;
                best_d2 = d2;
            }
        }
        if !best_d2.is_finite() {
            let (t, b, q, d2) = search_tris(None);
            best_tri = t;
            best_bary = b;
            best_q = q;
            best_d2 = d2;
        }

        let (tri_normal, region) = if let Some(&[ia, ib, ic]) = self.surface_mesh.triangles.get(best_tri) {
            let n = if let (Some(va), Some(vb), Some(vc)) = (
                self.surface_mesh.vertices.get(ia),
                self.surface_mesh.vertices.get(ib),
                self.surface_mesh.vertices.get(ic),
            ) {
                let interp = [
                    va.normal[0] * best_bary[0] + vb.normal[0] * best_bary[1] + vc.normal[0] * best_bary[2],
                    va.normal[1] * best_bary[0] + vb.normal[1] * best_bary[1] + vc.normal[1] * best_bary[2],
                    va.normal[2] * best_bary[0] + vb.normal[2] * best_bary[1] + vc.normal[2] * best_bary[2],
                ];
                let norm = vec3_normalize(interp);
                let face_n = self
                    .surface_mesh
                    .face_normals
                    .get(best_tri)
                    .copied()
                    .unwrap_or([0.0, 0.0, 1.0]);
                if vec3_len(norm) > 1e-5 { norm } else { face_n }
            } else {
                [0.0, 0.0, 1.0]
            };

            let dom_region = if best_bary[0] >= best_bary[1] && best_bary[0] >= best_bary[2] {
                self.surface_mesh.vertices.get(ia).map(|v| v.region)
            } else if best_bary[1] >= best_bary[2] {
                self.surface_mesh.vertices.get(ib).map(|v| v.region)
            } else {
                self.surface_mesh.vertices.get(ic).map(|v| v.region)
            }
            .unwrap_or_else(|| self.classify_point_region(point));

            (n, dom_region)
        } else {
            ([0.0, 0.0, 1.0], self.classify_point_region(point))
        };

        let unsigned_dist = best_d2.max(0.0).sqrt();
        let delta = vec3_sub(point, best_q);
        let normal_dot = vec3_dot(delta, tri_normal);
        let implicit_sdf = self.analytical_body_sdf(point);

        // True interior sign: negative whenever analytical body interior OR behind local outward normal.
        let signed_clearance_m = if implicit_sdf < -1e-4 {
            -unsigned_dist.max(-implicit_sdf)
        } else if normal_dot < -1e-5 {
            -unsigned_dist
        } else {
            unsigned_dist
        };

        SurfaceBinding {
            triangle_index: best_tri,
            barycentric: best_bary,
            surface_point: best_q,
            surface_normal: tri_normal,
            signed_clearance_m,
            region,
        }
    }

    /// Evaluates the exact Astra Section 16.2 barycentric remapping formula onto `self` (target cage):
    /// `p' = l0 * p0' + l1 * p1' + l2 * p2' + d * n'`.
    pub fn evaluate_barycentric_remap(
        &self,
        binding: &SurfaceBinding,
        clearance_override_m: Option<f32>,
    ) -> Result<([f32; 3], [f32; 3], [f32; 3]), BodyCageError> {
        let Some(&[ia, ib, ic]) = self.surface_mesh.triangles.get(binding.triangle_index) else {
            return Err(BodyCageError::CageTopologyMismatch {
                ref_tris: binding.triangle_index + 1,
                target_tris: self.surface_mesh.triangles.len(),
            });
        };
        let (Some(va), Some(vb), Some(vc)) = (
            self.surface_mesh.vertices.get(ia),
            self.surface_mesh.vertices.get(ib),
            self.surface_mesh.vertices.get(ic),
        ) else {
            return Err(BodyCageError::CageTopologyMismatch {
                ref_tris: binding.triangle_index + 1,
                target_tris: self.surface_mesh.triangles.len(),
            });
        };

        let [l0, l1, l2] = binding.barycentric;
        let surf_pt = [
            l0 * va.position[0] + l1 * vb.position[0] + l2 * vc.position[0],
            l0 * va.position[1] + l1 * vb.position[1] + l2 * vc.position[1],
            l0 * va.position[2] + l1 * vb.position[2] + l2 * vc.position[2],
        ];
        let raw_n = [
            l0 * va.normal[0] + l1 * vb.normal[0] + l2 * vc.normal[0],
            l0 * va.normal[1] + l1 * vb.normal[1] + l2 * vc.normal[1],
            l0 * va.normal[2] + l1 * vb.normal[2] + l2 * vc.normal[2],
        ];
        let n_unit = {
            let n = vec3_normalize(raw_n);
            if vec3_len(n) > 1e-5 {
                n
            } else {
                self.surface_mesh
                    .face_normals
                    .get(binding.triangle_index)
                    .copied()
                    .unwrap_or([0.0, 0.0, 1.0])
            }
        };
        let d = clearance_override_m.unwrap_or(binding.signed_clearance_m);
        let remapped = [
            surf_pt[0] + d * n_unit[0],
            surf_pt[1] + d * n_unit[1],
            surf_pt[2] + d * n_unit[2],
        ];
        Ok((remapped, surf_pt, n_unit))
    }

    /// Computes mesh-consistent analytical SDF over torso superellipse, head ellipsoid,
    /// and tapered neck/arm/leg segments (`< 0` strictly inside skin).
    fn analytical_body_sdf(&self, pt: [f32; 3]) -> f32 {
        let mut min_sdf = f32::INFINITY;

        // 1. Torso asymmetric superellipse stack
        if pt[1] >= self.landmarks.crotch_y - 0.004 && pt[1] <= self.landmarks.clavicle_y + 0.002 {
            let y_clamped = pt[1].clamp(self.landmarks.crotch_y, self.landmarks.clavicle_y);
            if let Some(prof) = self.sample_torso_profile(y_clamped) {
                let dx = pt[0] - prof.cx;
                let dz = pt[2] - prof.cz;
                let (rz, exp) = if dz >= 0.0 {
                    (prof.rz_f, prof.exp_f)
                } else {
                    (prof.rz_b, prof.exp_b)
                };
                if prof.rx > 1e-5 && rz > 1e-5 {
                    let nx = (dx / prof.rx).abs().powf(exp);
                    let nz = (dz / rz).abs().powf(exp);
                    let rho = (nx + nz).powf(1.0 / exp);
                    let radial_scale = prof.rx.min(rz);
                    let torso_sdf = (rho - 1.0) * radial_scale;
                    if torso_sdf < min_sdf {
                        min_sdf = torso_sdf;
                    }
                }
            }
        }

        // 2. Head ellipsoid matching head surface loft
        {
            let y_lo = self.landmarks.chin_y;
            let y_hi = self.landmarks.head_crown_y;
            let cy = (y_lo + y_hi) * 0.5;
            let ry = ((y_hi - y_lo) * 0.5).max(0.05);
            let rx = 0.098 * self.profile.scales.head_xz;
            let rz = if pt[2] >= 0.0 {
                self.landmarks.face_front_z
            } else {
                0.106 * self.profile.scales.head_xz
            };
            let ex = pt[0] / rx.max(1e-4);
            let ey = (pt[1] - cy) / ry;
            let ez = pt[2] / rz.max(1e-4);
            let rho = (ex * ex + ey * ey + ez * ez).sqrt();
            let head_sdf = (rho - 1.0) * rx.min(ry).min(rz);
            if head_sdf < min_sdf {
                min_sdf = head_sdf;
            }
        }

        // 3. Tapered neck, arm, and leg capsules matching exact mesh radii
        for seg in &self.limb_sdfs {
            let d = point_to_tapered_capsule_sdf(pt, seg.p0, seg.p1, seg.r0, seg.r1);
            if d < min_sdf {
                min_sdf = d;
            }
        }

        min_sdf
    }
}

// ============================================================================
// Pure Mathematical Helpers (Exact Parity with HumanoidBodyCage.js)
// ============================================================================

#[inline]
fn round4(n: f32) -> f32 {
    (n * 10000.0).round() / 10000.0
}

#[inline]
fn round5(n: f32) -> f32 {
    (n * 100000.0).round() / 100000.0
}

#[inline]
fn smoothstep(edge0: f32, edge1: f32, x: f32) -> f32 {
    let t = ((x - edge0) / (edge1 - edge0).max(1e-6)).clamp(0.0, 1.0);
    t * t * (3.0 - 2.0 * t)
}

/// Computes scaled anatomical landmarks matching `HumanoidBodyCage.js#computeScaledLandmarks`.
pub fn compute_scaled_landmarks(profile: &ResolvedBodyProfile) -> ScaledLandmarks {
    let ref_lm = ScaledLandmarks::standard_reference();
    let s = &profile.scales;

    let map_leg_y = |y: f32| round5(y * s.leg_y);
    let crotch_y = map_leg_y(ref_lm.crotch_y);
    let map_torso_y = |y: f32| round5(crotch_y + (y - ref_lm.crotch_y) * s.torso_y);
    let clavicle_y = map_torso_y(ref_lm.clavicle_y);
    let neck_base_y = round5(crotch_y + (ref_lm.neck_base_y - ref_lm.crotch_y) * s.torso_y);
    let neck_height = ((ref_lm.chin_y - ref_lm.clavicle_y) * s.neck_y).max(0.056);
    let chin_y = round5(clavicle_y + neck_height);
    let map_head_y = |y: f32| round5(chin_y + (y - ref_lm.chin_y) * s.head_y);

    let shoulder_y = map_torso_y(ref_lm.shoulder_y);
    let shoulder_x = round5(ref_lm.arm.shoulder[0] * s.shoulder_x);
    let shoulder_z = round5(ref_lm.arm.shoulder[2] * s.depth_z);

    let map_arm_pt = |pt: [f32; 3]| -> [f32; 3] {
        let dx = (pt[0] - ref_lm.arm.shoulder[0]) * s.arm_length;
        let dy = (pt[1] - ref_lm.arm.shoulder[1]) * s.arm_length;
        let dz = (pt[2] - ref_lm.arm.shoulder[2]) * s.arm_length;
        [
            round5(shoulder_x + dx),
            round5(shoulder_y + dy),
            round5(shoulder_z + dz),
        ]
    };

    let map_leg_pt = |pt: [f32; 3]| -> [f32; 3] {
        [
            round5(pt[0] * s.hip_x),
            map_leg_y(pt[1]),
            round5(pt[2] * s.depth_z),
        ]
    };

    ScaledLandmarks {
        stature_m: profile.stature_m,
        sole_y: FOOT_PLANE_Y,
        ankle_y: map_leg_y(ref_lm.ankle_y),
        calf_peak_y: map_leg_y(ref_lm.calf_peak_y),
        knee_y: map_leg_y(ref_lm.knee_y),
        crotch_y,
        pelvis_y: map_torso_y(ref_lm.pelvis_y),
        waist_y: map_torso_y(ref_lm.waist_y),
        chest_peak_y: map_torso_y(ref_lm.chest_peak_y),
        shoulder_y,
        clavicle_y,
        neck_base_y,
        chin_y,
        eye_center_y: map_head_y(ref_lm.eye_center_y),
        head_crown_y: map_head_y(ref_lm.head_crown_y),
        hair_crown_y: map_head_y(ref_lm.hair_crown_y),
        face_front_z: round5(ref_lm.face_front_z * s.head_xz),
        arm: ArmLandmarks {
            shoulder: map_arm_pt(ref_lm.arm.shoulder),
            mid_upper: map_arm_pt(ref_lm.arm.mid_upper),
            elbow: map_arm_pt(ref_lm.arm.elbow),
            mid_fore: map_arm_pt(ref_lm.arm.mid_fore),
            wrist: map_arm_pt(ref_lm.arm.wrist),
            palm_mid: map_arm_pt(ref_lm.arm.palm_mid),
        },
        leg: LegLandmarks {
            hip: map_leg_pt(ref_lm.leg.hip),
            mid_thigh: map_leg_pt(ref_lm.leg.mid_thigh),
            knee: map_leg_pt(ref_lm.leg.knee),
            calf: map_leg_pt(ref_lm.leg.calf),
            ankle: map_leg_pt(ref_lm.leg.ankle),
        },
    }
}

/// Shared spinal S-curve torso profile function matching `HumanoidBodyCage.js#sampleTorsoProfile`.
pub fn sample_torso_profile(
    y_m: f32,
    profile: &ResolvedBodyProfile,
    lm: &ScaledLandmarks,
) -> Option<TorsoProfileSample> {
    if y_m < lm.crotch_y - 1e-5 || y_m > lm.clavicle_y + 0.0025 * profile.scales.torso_y {
        return None;
    }
    let ref_lm = ScaledLandmarks::standard_reference();
    let ref_y = ref_lm.crotch_y + (y_m - lm.crotch_y) / profile.scales.torso_y.max(1e-5);
    if !(0.8349..=1.4365).contains(&ref_y) {
        return None;
    }

    let hip_x = profile.scales.hip_x;
    let waist_x = profile.scales.waist_x;
    let shoulder_x = profile.scales.shoulder_x;
    let depth_z = profile.scales.depth_z;
    let pi = std::f32::consts::PI;

    let (rx, rz_f, rz_b, cz, exp_f, exp_b) = if ref_y <= 0.96 {
        let u = smoothstep(0.835, 0.96, ref_y);
        let glute_wave = (((ref_y - 0.825) / 0.145).clamp(0.0, 1.0) * pi).sin();
        let width_mul = hip_x * (1.0 - u) + (hip_x * 0.65 + waist_x * 0.35) * u;
        let rx = (0.158 + (u * pi * 0.85).sin() * 0.014 - u * 0.006) * width_mul;
        let rz_f = (0.102 + u * 0.004) * depth_z;
        let rz_b = (0.112 + glute_wave * 0.032) * depth_z;
        let cz = (-0.002 + u * 0.008) * depth_z;
        (rx, rz_f, rz_b, cz, 2.35_f32, 2.15_f32)
    } else if ref_y <= 1.07 {
        let u = (ref_y - 0.96) / 0.11;
        let pinch = (u * pi).sin();
        let width_mul = (hip_x * 0.65 + waist_x * 0.35) * (1.0 - pinch) + waist_x * pinch;
        let rx = (0.164 - pinch * 0.018) * width_mul;
        let rz_f = (0.106 + u * 0.008) * depth_z;
        let rz_b = (0.112 - pinch * 0.010) * depth_z;
        let cz = (0.006 + pinch * 0.006) * depth_z;
        (rx, rz_f, rz_b, cz, 2.30_f32, 2.10_f32)
    } else if ref_y <= 1.335 {
        let u = (ref_y - 1.07) / 0.265;
        let su = smoothstep(0.0, 1.0, u);
        let pec = (((u - 0.12) / 0.84).clamp(0.0, 1.0) * pi).sin();
        let scapula = (((u - 0.22) / 0.78).clamp(0.0, 1.0) * pi).sin();
        let width_mul = waist_x * (1.0 - su) + shoulder_x * su;
        let rx = (0.148 + su * 0.062) * width_mul;
        let rz_f = (0.114 + pec * 0.038) * depth_z;
        let rz_b = (0.110 + scapula * 0.034) * depth_z;
        let cz = (0.008 - su * 0.018) * depth_z;
        (rx, rz_f, rz_b, cz, 2.45_f32, 2.15_f32)
    } else {
        let u = ((ref_y - 1.330) / 0.104).clamp(0.0, 1.0);
        let trap_curve = u.powf(1.18);
        let neck_cap_mul = (0.85 + 0.15 * shoulder_x).clamp(0.78, 1.04);
        let width_mul = shoulder_x * (1.0 - trap_curve) + neck_cap_mul * trap_curve;
        let rx = 0.214 * (1.0 - trap_curve * 0.69) * width_mul;
        let rz_f = 0.132 * (1.0 - trap_curve * 0.50) * depth_z;
        let rz_b = 0.130 * (1.0 - trap_curve * 0.50) * depth_z;
        let cz = -0.010 * depth_z;
        (rx, rz_f, rz_b, cz, 2.30 - u * 0.20, 2.10_f32)
    };

    Some(TorsoProfileSample {
        cx: 0.0,
        cz: round5(cz),
        rx: round5(rx),
        rz_f: round5(rz_f),
        rz_b: round5(rz_b),
        exp_f: round4(exp_f),
        exp_b: round4(exp_b),
    })
}

/// Samples a concentric garment shell band (`L1..L4`) outside the torso surface.
pub fn sample_concentric_garment_shell(
    y_m: f32,
    layer: ShellLayer,
    profile: &ResolvedBodyProfile,
    lm: &ScaledLandmarks,
    clearance_override_m: Option<f32>,
) -> Option<ConcentricShellSample> {
    let base = sample_torso_profile(y_m, profile, lm)?;
    let (min_m, max_m) = layer.clearance_band_m();
    let clearance_m = clearance_override_m
        .filter(|c| c.is_finite())
        .map(|c| c.clamp(min_m, max_m))
        .unwrap_or_else(|| layer.default_clearance_m());
    Some(ConcentricShellSample {
        layer,
        clearance_m: round5(clearance_m),
        min_clearance_m: min_m,
        max_clearance_m: max_m,
        cx: base.cx,
        cz: base.cz,
        rx: round5(base.rx + clearance_m),
        rz_f: round5(base.rz_f + clearance_m),
        rz_b: round5(base.rz_b + clearance_m),
        exp_f: base.exp_f,
        exp_b: base.exp_b,
    })
}

fn build_collision_capsules(
    profile: &ResolvedBodyProfile,
    lm: &ScaledLandmarks,
) -> BTreeMap<String, CollisionCapsule> {
    let s = &profile.scales;
    let chest_prof = sample_torso_profile(lm.chest_peak_y, profile, lm);
    let waist_prof = sample_torso_profile(lm.waist_y, profile, lm);
    let pelvis_prof = sample_torso_profile(lm.pelvis_y, profile, lm);

    let mut caps = BTreeMap::new();
    let mut push = |id: &str, bone: &str, p0: [f32; 3], p1: [f32; 3], radius_m: f32| {
        caps.insert(
            id.to_string(),
            CollisionCapsule {
                id: id.to_string(),
                bone: bone.to_string(),
                p0,
                p1,
                radius_m: round4(radius_m),
            },
        );
    };

    push(
        "pelvis",
        "pelvis",
        [0.0, lm.crotch_y, pelvis_prof.map(|p| p.cz).unwrap_or(0.0)],
        [0.0, lm.waist_y, waist_prof.map(|p| p.cz).unwrap_or(0.0)],
        pelvis_prof.map(|p| p.rx.max(p.rz_b)).unwrap_or(0.16),
    );
    push(
        "chest",
        "chest",
        [0.0, lm.waist_y, waist_prof.map(|p| p.cz).unwrap_or(0.0)],
        [0.0, lm.shoulder_y, chest_prof.map(|p| p.cz).unwrap_or(-0.01)],
        chest_prof.map(|p| p.rx.max(p.rz_f)).unwrap_or(0.19),
    );
    push(
        "upper_back",
        "chest",
        [0.0, lm.waist_y + 0.04 * s.torso_y, -0.06 * s.depth_z],
        [0.0, lm.clavicle_y - 0.03 * s.torso_y, -0.08 * s.depth_z],
        chest_prof.map(|p| p.rz_b).unwrap_or(0.14),
    );
    push(
        "neck",
        "neck",
        [0.0, lm.neck_base_y, -0.012 * s.depth_z],
        [0.0, lm.chin_y, 0.002 * s.depth_z],
        0.058 * s.neck_xz,
    );
    push(
        "head",
        "head",
        [0.0, lm.chin_y + 0.04 * s.head_y, 0.0],
        [0.0, lm.head_crown_y - 0.03 * s.head_y, -0.006 * s.head_xz],
        0.104 * s.head_xz,
    );
    push(
        "shoulder.L",
        "shoulder.L",
        [-lm.arm.shoulder[0], lm.arm.shoulder[1], lm.arm.shoulder[2]],
        [-lm.arm.mid_upper[0], lm.arm.mid_upper[1], lm.arm.mid_upper[2]],
        0.056 * s.muscle,
    );
    push(
        "shoulder.R",
        "shoulder.R",
        lm.arm.shoulder,
        lm.arm.mid_upper,
        0.056 * s.muscle,
    );
    push(
        "upperArm.L",
        "upperArm.L",
        [-lm.arm.shoulder[0], lm.arm.shoulder[1], lm.arm.shoulder[2]],
        [-lm.arm.elbow[0], lm.arm.elbow[1], lm.arm.elbow[2]],
        0.048 * s.muscle,
    );
    push(
        "upperArm.R",
        "upperArm.R",
        lm.arm.shoulder,
        lm.arm.elbow,
        0.048 * s.muscle,
    );
    push(
        "forearm.L",
        "forearm.L",
        [-lm.arm.elbow[0], lm.arm.elbow[1], lm.arm.elbow[2]],
        [-lm.arm.wrist[0], lm.arm.wrist[1], lm.arm.wrist[2]],
        0.038 * s.muscle,
    );
    push(
        "forearm.R",
        "forearm.R",
        lm.arm.elbow,
        lm.arm.wrist,
        0.038 * s.muscle,
    );
    push(
        "thigh.L",
        "thigh.L",
        [-lm.leg.hip[0], lm.leg.hip[1], lm.leg.hip[2]],
        [-lm.leg.knee[0], lm.leg.knee[1], lm.leg.knee[2]],
        0.082 * s.hip_x,
    );
    push(
        "thigh.R",
        "thigh.R",
        lm.leg.hip,
        lm.leg.knee,
        0.082 * s.hip_x,
    );
    push(
        "shin.L",
        "shin.L",
        [-lm.leg.knee[0], lm.leg.knee[1], lm.leg.knee[2]],
        [-lm.leg.ankle[0], lm.leg.ankle[1], lm.leg.ankle[2]],
        0.056 * s.hip_x,
    );
    push(
        "shin.R",
        "shin.R",
        lm.leg.knee,
        lm.leg.ankle,
        0.056 * s.hip_x,
    );
    caps
}

fn build_seam_rings(
    profile: &ResolvedBodyProfile,
    lm: &ScaledLandmarks,
) -> BTreeMap<String, SeamRing> {
    let s = &profile.scales;
    let waist_prof = sample_torso_profile(lm.waist_y, profile, lm);
    let mut rings = BTreeMap::new();
    rings.insert(
        "neckSeamRing".to_string(),
        SeamRing {
            id: "neckSeamRing".to_string(),
            center_m: [0.0, lm.chin_y, round5(0.002 * s.head_xz)],
            radius_x_m: round5(0.055 * s.neck_xz),
            radius_z_m: round5(0.054 * s.neck_xz),
        },
    );
    rings.insert(
        "waistSeamRing".to_string(),
        SeamRing {
            id: "waistSeamRing".to_string(),
            center_m: [0.0, lm.waist_y, waist_prof.map(|p| p.cz).unwrap_or(0.008)],
            radius_x_m: waist_prof.map(|p| p.rx).unwrap_or(0.148),
            radius_z_m: waist_prof
                .map(|p| round5((p.rz_f + p.rz_b) * 0.5))
                .unwrap_or(0.108),
        },
    );
    rings.insert(
        "wristSeamL".to_string(),
        SeamRing {
            id: "wristSeamL".to_string(),
            center_m: [-lm.arm.wrist[0], lm.arm.wrist[1], lm.arm.wrist[2]],
            radius_x_m: round5(0.031 * s.muscle),
            radius_z_m: round5(0.031 * s.muscle),
        },
    );
    rings.insert(
        "wristSeamR".to_string(),
        SeamRing {
            id: "wristSeamR".to_string(),
            center_m: lm.arm.wrist,
            radius_x_m: round5(0.031 * s.muscle),
            radius_z_m: round5(0.031 * s.muscle),
        },
    );
    rings.insert(
        "ankleSeamL".to_string(),
        SeamRing {
            id: "ankleSeamL".to_string(),
            center_m: [-lm.leg.ankle[0], lm.leg.ankle[1], lm.leg.ankle[2]],
            radius_x_m: round5(0.044 * s.hip_x),
            radius_z_m: round5(0.044 * s.hip_x),
        },
    );
    rings.insert(
        "ankleSeamR".to_string(),
        SeamRing {
            id: "ankleSeamR".to_string(),
            center_m: lm.leg.ankle,
            radius_x_m: round5(0.044 * s.hip_x),
            radius_z_m: round5(0.044 * s.hip_x),
        },
    );
    rings
}

// ============================================================================
// Shared-Topology Parametric Surface Mesh Builder
// ============================================================================

fn build_parametric_surface_mesh(
    profile: &ResolvedBodyProfile,
    lm: &ScaledLandmarks,
) -> (CageSurfaceMesh, Vec<TaperedSegmentSdf>) {
    let mut vertices: Vec<CageVertex> = Vec::with_capacity(640);
    let mut triangles: Vec<[usize; 3]> = Vec::with_capacity(1200);
    let mut limb_sdfs: Vec<TaperedSegmentSdf> = Vec::with_capacity(24);
    let s = &profile.scales;
    let tau = std::f32::consts::TAU;

    // Helper: append quad strip between two rings of identical azimuth count.
    // Outward winding: ring0 -> ring1 is along +axis, azimuth wraps CCW around +axis.
    let push_ring_strip = |tris: &mut Vec<[usize; 3]>, r0: usize, r1: usize, segs: usize, flip: bool| {
        for a in 0..segs {
            let a_next = (a + 1) % segs;
            let v00 = r0 + a;
            let v10 = r1 + a;
            let v01 = r0 + a_next;
            let v11 = r1 + a_next;
            if flip {
                tris.push([v00, v01, v10]);
                tris.push([v10, v01, v11]);
            } else {
                tris.push([v00, v10, v01]);
                tris.push([v10, v11, v01]);
            }
        }
    };

    // 1. Torso loft (13 rings x 16 azimuths from crotchY to clavicleY)
    {
        const TORSO_RINGS: usize = 13;
        const TORSO_SEGS: usize = 16;
        let base_start = vertices.len();
        for ri in 0..TORSO_RINGS {
            let t = ri as f32 / (TORSO_RINGS - 1) as f32;
            let y_m = lm.crotch_y + (lm.clavicle_y - lm.crotch_y) * t;
            let prof = sample_torso_profile(y_m, profile, lm).unwrap_or(TorsoProfileSample {
                cx: 0.0,
                cz: 0.0,
                rx: 0.16 * s.shoulder_x,
                rz_f: 0.11 * s.depth_z,
                rz_b: 0.11 * s.depth_z,
                exp_f: 2.3,
                exp_b: 2.15,
            });
            for ai in 0..TORSO_SEGS {
                let theta = tau * (ai as f32) / (TORSO_SEGS as f32);
                let c = theta.cos();
                let sn = theta.sin();
                let (rz, exp) = if sn >= 0.0 {
                    (prof.rz_f, prof.exp_f)
                } else {
                    (prof.rz_b, prof.exp_b)
                };
                let px = prof.cx + prof.rx * c.signum() * c.abs().powf(2.0 / exp);
                let pz = prof.cz + rz * sn.signum() * sn.abs().powf(2.0 / exp);

                let (region, bone_idx) = if y_m <= lm.pelvis_y + 0.06 * s.torso_y {
                    (BodyMaskRegion::Pelvis, 1u8)
                } else if y_m <= lm.waist_y + 0.11 * s.torso_y {
                    (BodyMaskRegion::Abdomen, 2u8)
                } else if pz < -0.01 {
                    (BodyMaskRegion::Back, 3u8)
                } else {
                    (BodyMaskRegion::Chest, 3u8)
                };
                vertices.push(CageVertex {
                    position: [px, y_m, pz],
                    normal: [c, 0.0, sn],
                    region,
                    bone_index: bone_idx,
                });
            }
            if ri > 0 {
                let r0 = base_start + (ri - 1) * TORSO_SEGS;
                let r1 = base_start + ri * TORSO_SEGS;
                push_ring_strip(&mut triangles, r0, r1, TORSO_SEGS, false);
            }
        }
    }

    // 2. Neck loft (4 rings x 12 azimuths from neck_base_y to chin_y)
    {
        const NECK_RINGS: usize = 4;
        const NECK_SEGS: usize = 12;
        let base_start = vertices.len();
        let p0 = [0.0, lm.neck_base_y, -0.012 * s.depth_z];
        let p1 = [0.0, lm.chin_y, 0.002 * s.depth_z];
        let r_bot = 0.058 * s.neck_xz;
        let r_top = 0.054 * s.neck_xz;
        limb_sdfs.push(TaperedSegmentSdf {
            p0,
            p1,
            r0: r_bot,
            r1: r_top,
        });
        for ri in 0..NECK_RINGS {
            let t = ri as f32 / (NECK_RINGS - 1) as f32;
            let cy = p0[1] + (p1[1] - p0[1]) * t;
            let cz = p0[2] + (p1[2] - p0[2]) * t;
            let r = r_bot + (r_top - r_bot) * t;
            for ai in 0..NECK_SEGS {
                let theta = tau * (ai as f32) / (NECK_SEGS as f32);
                let c = theta.cos();
                let sn = theta.sin();
                vertices.push(CageVertex {
                    position: [r * c, cy, cz + r * sn],
                    normal: [c, 0.0, sn],
                    region: BodyMaskRegion::Neck,
                    bone_index: 4,
                });
            }
            if ri > 0 {
                let r0 = base_start + (ri - 1) * NECK_SEGS;
                let r1 = base_start + ri * NECK_SEGS;
                push_ring_strip(&mut triangles, r0, r1, NECK_SEGS, false);
            }
        }
    }

    // 3. Head ellipsoid loft (7 latitude rings x 16 azimuths + top crown pole)
    {
        const HEAD_RINGS: usize = 7;
        const HEAD_SEGS: usize = 16;
        let base_start = vertices.len();
        let cy = (lm.chin_y + lm.head_crown_y) * 0.5;
        let ry = ((lm.head_crown_y - lm.chin_y) * 0.5).max(0.05);
        let rx = 0.098 * s.head_xz;
        let rz_f = lm.face_front_z;
        let rz_b = 0.106 * s.head_xz;

        for ri in 0..HEAD_RINGS {
            // phi in [-0.42*PI, +0.44*PI] avoiding degenerate poles; crown cap closes top.
            let u = ri as f32 / (HEAD_RINGS - 1) as f32;
            let phi = (-0.42 + u * 0.86) * std::f32::consts::PI;
            let cos_p = phi.cos().max(0.18);
            let sin_p = phi.sin();
            let y_m = cy + ry * sin_p;
            for ai in 0..HEAD_SEGS {
                let theta = tau * (ai as f32) / (HEAD_SEGS as f32);
                let c = theta.cos();
                let sn = theta.sin();
                let rz = if sn >= 0.0 { rz_f } else { rz_b };
                let px = rx * cos_p * c;
                let pz = rz * cos_p * sn;
                vertices.push(CageVertex {
                    position: [px, y_m, pz],
                    normal: vec3_normalize([c * cos_p, sin_p, sn * cos_p]),
                    region: BodyMaskRegion::Head,
                    bone_index: 5,
                });
            }
            if ri > 0 {
                let r0 = base_start + (ri - 1) * HEAD_SEGS;
                let r1 = base_start + ri * HEAD_SEGS;
                push_ring_strip(&mut triangles, r0, r1, HEAD_SEGS, false);
            }
        }
        // Closed crown apex triangle fan
        let crown_idx = vertices.len();
        vertices.push(CageVertex {
            position: [0.0, lm.head_crown_y, -0.004 * s.head_xz],
            normal: [0.0, 1.0, 0.0],
            region: BodyMaskRegion::Head,
            bone_index: 5,
        });
        let top_ring = base_start + (HEAD_RINGS - 1) * HEAD_SEGS;
        for ai in 0..HEAD_SEGS {
            let a_next = (ai + 1) % HEAD_SEGS;
            triangles.push([top_ring + ai, crown_idx, top_ring + a_next]);
        }
    }

    // Helper: append tubular limb loft along ordered centerline stations with outward normals.
    let mut push_limb_tube = |stations: &[([f32; 3], f32, BodyMaskRegion, u8)], segs: usize| {
        if stations.len() < 2 {
            return;
        }
        let base_start = vertices.len();
        for w in stations.windows(2) {
            limb_sdfs.push(TaperedSegmentSdf {
                p0: w[0].0,
                p1: w[1].0,
                r0: w[0].1,
                r1: w[1].1,
            });
        }
        for (si, &(center, radius, region, bone_idx)) in stations.iter().enumerate() {
            let tangent = if si == 0 {
                vec3_normalize(vec3_sub(stations[1].0, stations[0].0))
            } else if si + 1 == stations.len() {
                vec3_normalize(vec3_sub(stations[si].0, stations[si - 1].0))
            } else {
                vec3_normalize(vec3_sub(stations[si + 1].0, stations[si - 1].0))
            };
            // Build deterministic orthonormal cross-section frame (u_vec, v_vec) perpendicular to tangent
            // where u_vec x v_vec = tangent (so dP/dtangent x dP/dtheta = tangent x (-sin*u + cos*v)... wait:
            // let's check sign: P = center + r*(cos*u + sin*v), dP/dtheta = r*(-sin*u + cos*v).
            // At theta=0: radial = +u, dP/dtheta = +v.
            // tangent x dP/dtheta = tangent x v = -u (INWARD!).
            // Therefore dP/dtheta x tangent = v x tangent = +u (OUTWARD!).
            // With push_ring_strip(..., flip = true): [v00, v01, v10] -> (v01-v00) x (v10-v00) = dP/dtheta x tangent = +u (OUTWARD!).
            let ref_axis = if tangent[2].abs() < 0.85 {
                [0.0, 0.0, 1.0]
            } else {
                [1.0, 0.0, 0.0]
            };
            let u_vec = vec3_normalize(vec3_cross(ref_axis, tangent));
            let v_vec = vec3_normalize(vec3_cross(tangent, u_vec));

            for ai in 0..segs {
                let theta = tau * (ai as f32) / (segs as f32);
                let c = theta.cos();
                let sn = theta.sin();
                let dir = [
                    u_vec[0] * c + v_vec[0] * sn,
                    u_vec[1] * c + v_vec[1] * sn,
                    u_vec[2] * c + v_vec[2] * sn,
                ];
                let pos = [
                    center[0] + dir[0] * radius,
                    center[1] + dir[1] * radius,
                    center[2] + dir[2] * radius,
                ];
                vertices.push(CageVertex {
                    position: pos,
                    normal: dir,
                    region,
                    bone_index: bone_idx,
                });
            }
            if si > 0 {
                let r0 = base_start + (si - 1) * segs;
                let r1 = base_start + si * segs;
                push_ring_strip(&mut triangles, r0, r1, segs, true);
            }
        }
    };

    // 4. Left & Right Arms (6 stations x 10 azimuths)
    for (sign, reg_u, reg_f, reg_h, b_u, b_f, b_h) in [
        (
            -1.0_f32,
            BodyMaskRegion::UpperArmL,
            BodyMaskRegion::ForearmL,
            BodyMaskRegion::HandL,
            8u8,
            10u8,
            12u8,
        ),
        (
            1.0_f32,
            BodyMaskRegion::UpperArmR,
            BodyMaskRegion::ForearmR,
            BodyMaskRegion::HandR,
            9u8,
            11u8,
            13u8,
        ),
    ] {
        let mir = |p: [f32; 3]| [sign * p[0], p[1], p[2]];
        let stations = [
            (mir(lm.arm.shoulder), 0.056 * s.muscle, reg_u, b_u),
            (mir(lm.arm.mid_upper), 0.048 * s.muscle, reg_u, b_u),
            (mir(lm.arm.elbow), 0.042 * s.muscle, reg_f, b_f),
            (mir(lm.arm.mid_fore), 0.040 * s.muscle, reg_f, b_f),
            (mir(lm.arm.wrist), 0.031 * s.muscle, reg_f, b_f),
            (mir(lm.arm.palm_mid), 0.038 * s.muscle, reg_h, b_h),
        ];
        push_limb_tube(&stations, 10);
    }

    // 5. Left & Right Legs (6 stations x 10 azimuths)
    for (sign, reg_t, reg_s, reg_ft, b_t, b_s, b_ft) in [
        (
            -1.0_f32,
            BodyMaskRegion::ThighL,
            BodyMaskRegion::ShinL,
            BodyMaskRegion::FootL,
            14u8,
            16u8,
            18u8,
        ),
        (
            1.0_f32,
            BodyMaskRegion::ThighR,
            BodyMaskRegion::ShinR,
            BodyMaskRegion::FootR,
            15u8,
            17u8,
            19u8,
        ),
    ] {
        let mir = |p: [f32; 3]| [sign * p[0], p[1], p[2]];
        let sole = [
            sign * lm.leg.ankle[0],
            lm.sole_y + 0.028 * s.leg_y,
            lm.leg.ankle[2] + 0.065 * s.depth_z,
        ];
        let stations = [
            (mir(lm.leg.hip), 0.082 * s.hip_x, reg_t, b_t),
            (mir(lm.leg.mid_thigh), 0.072 * s.hip_x, reg_t, b_t),
            (mir(lm.leg.knee), 0.056 * s.hip_x, reg_s, b_s),
            (mir(lm.leg.calf), 0.058 * s.hip_x, reg_s, b_s),
            (mir(lm.leg.ankle), 0.044 * s.hip_x, reg_s, b_s),
            (sole, 0.046 * s.hip_x, reg_ft, b_ft),
        ];
        push_limb_tube(&stations, 10);
    }

    // Recompute exact area-weighted outward face & vertex normals
    let mut accum_n = vec![[0.0_f32; 3]; vertices.len()];
    let mut face_normals = Vec::with_capacity(triangles.len());
    for &[ia, ib, ic] in &triangles {
        let (Some(va), Some(vb), Some(vc)) = (vertices.get(ia), vertices.get(ib), vertices.get(ic))
        else {
            face_normals.push([0.0, 1.0, 0.0]);
            continue;
        };
        let cross = vec3_cross(
            vec3_sub(vb.position, va.position),
            vec3_sub(vc.position, va.position),
        );
        let fn_unit = vec3_normalize(cross);
        face_normals.push(if vec3_len(fn_unit) > 1e-6 {
            fn_unit
        } else {
            va.normal
        });
        for idx in [ia, ib, ic] {
            if let Some(slot) = accum_n.get_mut(idx) {
                slot[0] += cross[0];
                slot[1] += cross[1];
                slot[2] += cross[2];
            }
        }
    }
    for (v, acc) in vertices.iter_mut().zip(accum_n) {
        let n = vec3_normalize(acc);
        if vec3_len(n) > 1e-6 {
            v.normal = n;
        }
    }

    (
        CageSurfaceMesh {
            vertices,
            triangles,
            face_normals,
        },
        limb_sdfs,
    )
}

// ============================================================================
// Geometry Primitives (Exact Point-to-Triangle & Tapered Capsule SDF)
// ============================================================================

#[inline]
pub(crate) fn vec3_add(a: [f32; 3], b: [f32; 3]) -> [f32; 3] {
    [a[0] + b[0], a[1] + b[1], a[2] + b[2]]
}

#[inline]
pub(crate) fn vec3_sub(a: [f32; 3], b: [f32; 3]) -> [f32; 3] {
    [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
}

#[inline]
pub(crate) fn vec3_scale(a: [f32; 3], s: f32) -> [f32; 3] {
    [a[0] * s, a[1] * s, a[2] * s]
}

#[inline]
pub(crate) fn vec3_dot(a: [f32; 3], b: [f32; 3]) -> f32 {
    a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
}

#[inline]
pub(crate) fn vec3_cross(a: [f32; 3], b: [f32; 3]) -> [f32; 3] {
    [
        a[1] * b[2] - a[2] * b[1],
        a[2] * b[0] - a[0] * b[2],
        a[0] * b[1] - a[1] * b[0],
    ]
}

#[inline]
pub(crate) fn vec3_len(a: [f32; 3]) -> f32 {
    vec3_dot(a, a).sqrt()
}

#[inline]
pub(crate) fn vec3_dist_sq(a: [f32; 3], b: [f32; 3]) -> f32 {
    let d = vec3_sub(a, b);
    vec3_dot(d, d)
}

#[inline]
pub(crate) fn vec3_dist(a: [f32; 3], b: [f32; 3]) -> f32 {
    vec3_dist_sq(a, b).sqrt()
}

#[inline]
pub(crate) fn vec3_normalize(a: [f32; 3]) -> [f32; 3] {
    let len = vec3_len(a);
    if len > 1e-10 {
        [a[0] / len, a[1] / len, a[2] / len]
    } else {
        [0.0, 0.0, 0.0]
    }
}

/// Exact distance from point `p` to capsule `(p0, p1, radius)`.
pub(crate) fn point_to_capsule_sdf(p: [f32; 3], p0: [f32; 3], p1: [f32; 3], radius: f32) -> f32 {
    point_to_tapered_capsule_sdf(p, p0, p1, radius, radius)
}

/// Exact distance from point `p` to linearly tapered capsule `(p0..p1, r0..r1)`.
pub(crate) fn point_to_tapered_capsule_sdf(
    p: [f32; 3],
    p0: [f32; 3],
    p1: [f32; 3],
    r0: f32,
    r1: f32,
) -> f32 {
    let ab = vec3_sub(p1, p0);
    let len_sq = vec3_dot(ab, ab);
    let t = if len_sq > 1e-10 {
        (vec3_dot(vec3_sub(p, p0), ab) / len_sq).clamp(0.0, 1.0)
    } else {
        0.0
    };
    let closest = vec3_add(p0, vec3_scale(ab, t));
    let r = r0 + (r1 - r0) * t;
    vec3_dist(p, closest) - r
}

/// Christer Ericson's exact closest-point-on-triangle returning `(closest_point, [l0, l1, l2])`.
pub(crate) fn closest_point_on_triangle(
    p: [f32; 3],
    a: [f32; 3],
    b: [f32; 3],
    c: [f32; 3],
) -> ([f32; 3], [f32; 3]) {
    let ab = vec3_sub(b, a);
    let ac = vec3_sub(c, a);
    let ap = vec3_sub(p, a);

    let d1 = vec3_dot(ab, ap);
    let d2 = vec3_dot(ac, ap);
    if d1 <= 0.0 && d2 <= 0.0 {
        return (a, [1.0, 0.0, 0.0]);
    }

    let bp = vec3_sub(p, b);
    let d3 = vec3_dot(ab, bp);
    let d4 = vec3_dot(ac, bp);
    if d3 >= 0.0 && d4 <= d3 {
        return (b, [0.0, 1.0, 0.0]);
    }

    let vc = d1 * d4 - d3 * d2;
    if vc <= 0.0 && d1 >= 0.0 && d3 <= 0.0 {
        let denom = d1 - d3;
        let v = if denom.abs() > 1e-12 { d1 / denom } else { 0.0 };
        let q = vec3_add(a, vec3_scale(ab, v));
        return (q, [1.0 - v, v, 0.0]);
    }

    let cp = vec3_sub(p, c);
    let d5 = vec3_dot(ab, cp);
    let d6 = vec3_dot(ac, cp);
    if d6 >= 0.0 && d5 <= d6 {
        return (c, [0.0, 0.0, 1.0]);
    }

    let vb = d5 * d2 - d1 * d6;
    if vb <= 0.0 && d2 >= 0.0 && d6 <= 0.0 {
        let denom = d2 - d6;
        let w = if denom.abs() > 1e-12 { d2 / denom } else { 0.0 };
        let q = vec3_add(a, vec3_scale(ac, w));
        return (q, [1.0 - w, 0.0, w]);
    }

    let va = d3 * d6 - d5 * d4;
    if va <= 0.0 && (d4 - d3) >= 0.0 && (d5 - d6) >= 0.0 {
        let denom = (d4 - d3) + (d5 - d6);
        let w = if denom.abs() > 1e-12 {
            (d4 - d3) / denom
        } else {
            0.0
        };
        let q = vec3_add(b, vec3_scale(vec3_sub(c, b), w));
        return (q, [0.0, 1.0 - w, w]);
    }

    let sum = va + vb + vc;
    if sum.abs() <= 1e-12 {
        return (a, [1.0, 0.0, 0.0]);
    }
    let denom = 1.0 / sum;
    let v = vb * denom;
    let w = vc * denom;
    let u = (1.0 - v - w).max(0.0);
    let q = vec3_add(a, vec3_add(vec3_scale(ab, v), vec3_scale(ac, w)));
    (q, [u, v, w])
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::character_v2::types::PROTECTED_BODY_MASK_REGIONS_4;

    #[test]
    fn bundled_catalog_loads_17_races_4_builds_and_25_bones() {
        let catalog = BodyCageCatalog::from_bundled().expect("bundled catalog");
        assert_eq!(catalog.race_count(), 17);
        assert_eq!(catalog.build_count(), 4);

        let ref_cage = catalog.build_reference_cage().expect("standard cage");
        assert_eq!(ref_cage.profile.height_permille, 1000);
        assert_eq!(ref_cage.landmarks.sole_y, 0.0);
        assert_eq!(ref_cage.body_mask.len(), 18);
        assert_eq!(ref_cage.base_sockets.len(), 9);
        assert_eq!(ref_cage.extension_anchors.len(), 8);
        assert_eq!(ref_cage.available_bone_set(false).len(), 25);
        assert_eq!(ref_cage.available_bone_set(true).len(), 27);
        assert_eq!(ref_cage.protected_pivots().len(), 5);
    }

    #[test]
    fn surface_mesh_shares_identical_topology_and_outward_normals_across_builds() {
        let catalog = BodyCageCatalog::from_bundled().expect("bundled catalog");
        let std_cage = catalog.build_reference_cage().expect("std");
        for build in BodyBuildPreset::ALL {
            let cage = catalog
                .build_body_cage(&BodyProfileRequest::for_build(build))
                .expect("build cage");
            assert_eq!(
                cage.surface_mesh.vertices.len(),
                std_cage.surface_mesh.vertices.len()
            );
            assert_eq!(
                cage.surface_mesh.triangles,
                std_cage.surface_mesh.triangles
            );
            // Every surface vertex normal must be finite and unit-length
            for v in &cage.surface_mesh.vertices {
                let len = vec3_len(v.normal);
                assert!((len - 1.0).abs() < 1e-3, "non-unit normal len={len}");
            }
        }
    }

    #[test]
    fn concentric_shell_layers_are_strictly_monotonic_and_protected_regions_fail_closed() {
        let catalog = BodyCageCatalog::from_bundled().expect("bundled catalog");
        let cage = catalog.build_reference_cage().expect("std");
        for &y_m in &cage.torso_ring_heights_m {
            let s1 = cage.sample_concentric_shell(y_m, ShellLayer::L1, None).expect("L1");
            let s2 = cage.sample_concentric_shell(y_m, ShellLayer::L2, None).expect("L2");
            let s3 = cage.sample_concentric_shell(y_m, ShellLayer::L3, None).expect("L3");
            let s4 = cage.sample_concentric_shell(y_m, ShellLayer::L4, None).expect("L4");
            assert!(s1.rx < s2.rx && s2.rx < s3.rx && s3.rx < s4.rx);
            assert!(s1.rz_f < s2.rz_f && s2.rz_f < s3.rz_f && s3.rz_f < s4.rz_f);
            assert!(s1.rz_b < s2.rz_b && s2.rz_b < s3.rz_b && s3.rz_b < s4.rz_b);
        }

        for protected in BodyMaskRegion::PROTECTED_4 {
            assert!(cage.resolve_body_mask_culling(&[protected], true).is_err());
        }
        assert!(PROTECTED_BODY_MASK_REGIONS_4.len() == 4);
    }
}
