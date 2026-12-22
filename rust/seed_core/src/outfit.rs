//! Standardized 3-archetype humanoid outfit fitting, bone-segmented oversized voxel shell
//! reuse, cloth-panel separation, and sculpted hero head contract aligned with Astra Skill 12
//! (`12_WEARABLE_EQUIPMENT_AND_AVATAR_RIG.md`) and Blueprint `313A`/`314A`.

use serde::{Deserialize, Serialize};
use std::collections::{BTreeMap, BTreeSet};
use thiserror::Error;

/// Canonical 20-bone humanoid hierarchy mirroring `CANONICAL_BONE_IDS` in `RigAttachmentResolver.js`.
pub const CANONICAL_HUMANOID_BONES: [&str; 20] = [
    "root",
    "pelvis",
    "spine",
    "chest",
    "neck",
    "head",
    "shoulder.L",
    "upperArm.L",
    "forearm.L",
    "hand.L",
    "shoulder.R",
    "upperArm.R",
    "forearm.R",
    "hand.R",
    "thigh.L",
    "shin.L",
    "foot.L",
    "thigh.R",
    "shin.R",
    "foot.R",
];

/// Canonical 7 wearable/equipment socket anchors on the standard humanoid rig.
pub const CANONICAL_HUMANOID_SOCKETS: [&str; 7] = [
    "grip.L",
    "grip.R",
    "belt.L",
    "belt.R",
    "back.high",
    "back.low",
    "cape.root",
];

/// Body regions that garment coverage masks must NEVER wholesale-cull (Skill 12 §2).
pub const PROTECTED_PRESERVE_REGIONS: [&str; 4] = ["HEAD", "NECK", "HAND_L", "HAND_R"];

/// Allowed soft-cloth anchor sockets (flowing garments only; rigid/segmented voxel garments
/// directly reuse matching body bone transforms without separate cloth physics).
pub const ALLOWED_CLOTH_SOCKETS: [&str; 6] = [
    "cape.root",
    "belt.L",
    "belt.R",
    "pelvis",
    "neck",
    "back.high",
];

/// Maximum voxel size allowed for sculpted hero heads (prevents coarse 0.036m cube heads).
pub const MAX_HERO_HEAD_VOXEL_M: f32 = 0.020;

/// Three standardized humanoid body archetypes for deterministic voxel garment shell sizing.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
pub enum BodyArchetype {
    Petite,
    Standard,
    Stout,
}

impl BodyArchetype {
    /// Height scale factor matching Skill 12 (`0.88`, `1.00`, `1.14`).
    pub fn height_scale(self) -> f32 {
        match self {
            Self::Petite => 0.88,
            Self::Standard => 1.00,
            Self::Stout => 1.14,
        }
    }

    /// Reference stature in meters (`1.76m * height_scale`).
    pub fn stature_m(self) -> f32 {
        1.76 * self.height_scale()
    }

    /// Baseline limb radial half-width multiplier relative to Standard archetype.
    pub fn girth_scale(self) -> f32 {
        match self {
            Self::Petite => 0.90,
            Self::Standard => 1.00,
            Self::Stout => 1.16,
        }
    }

    /// Canonical snake_case identifier for cache keys and Godot bridge metadata.
    pub fn as_str(self) -> &'static str {
        match self {
            Self::Petite => "petite",
            Self::Standard => "standard",
            Self::Stout => "stout",
        }
    }
}

/// Four concentric garment clearance layers matching Skill 12 (`8–15`, `18–30`, `32–50`, `52–90 mm`).
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
pub enum GarmentLayer {
    UnderLayer = 1,
    OuterGarment = 2,
    HeavyArmor = 3,
    OverDrape = 4,
}

impl GarmentLayer {
    /// Legal shell clearance bounds `(min_m, max_m)` outside the body archetype limb surface.
    pub fn clearance_range_m(self) -> (f32, f32) {
        match self {
            Self::UnderLayer => (0.008, 0.015),
            Self::OuterGarment => (0.018, 0.030),
            Self::HeavyArmor => (0.032, 0.050),
            Self::OverDrape => (0.052, 0.090),
        }
    }

    /// Recommended voxel shell inflation thickness in `0.010 m` Tier-A garment voxels.
    pub fn recommended_voxel_offset(self) -> u8 {
        match self {
            Self::UnderLayer => 1,
            Self::OuterGarment => 2,
            Self::HeavyArmor => 4,
            Self::OverDrape => 6,
        }
    }
}

/// Standard bone-segment bundles that directly inherit the body skeleton's animation curves
/// (zero custom garment skeleton required).
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
pub enum VoxelGarmentBundle {
    Pants,
    Tunic,
    Boots,
    Gloves,
    Helmet,
    FullArmorSet,
}

impl VoxelGarmentBundle {
    /// Canonical humanoid bones reused by this segmented voxel garment.
    pub fn required_bones(self) -> &'static [&'static str] {
        match self {
            Self::Pants => &["pelvis", "thigh.L", "shin.L", "thigh.R", "shin.R"],
            Self::Tunic => &["spine", "chest", "upperArm.L", "forearm.L", "upperArm.R", "forearm.R"],
            Self::Boots => &["shin.L", "foot.L", "shin.R", "foot.R"],
            Self::Gloves => &["forearm.L", "hand.L", "forearm.R", "hand.R"],
            Self::Helmet => &["head"],
            Self::FullArmorSet => &[
                "pelvis",
                "spine",
                "chest",
                "shoulder.L",
                "upperArm.L",
                "forearm.L",
                "shoulder.R",
                "upperArm.R",
                "forearm.R",
                "thigh.L",
                "shin.L",
                "foot.L",
                "thigh.R",
                "shin.R",
                "foot.R",
            ],
        }
    }
}

/// A single rigid/semi-rigid voxel garment shell directly bound to one canonical body bone.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct SegmentShellSpec {
    pub bone_name: String,
    pub voxel_size_m: f32,
    pub clearance_m: f32,
    pub voxel_count: u32,
}

/// A flowing secondary-motion cloth panel (strictly for capes, cloaks, skirts, sashes, scarves).
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct ClothPanelSpec {
    pub zone_id: String,
    pub socket_id: String,
    pub pinned_edge: String,
    pub grid_cols: u8,
    pub grid_rows: u8,
}

/// Pure-data segmented wearable garment descriptor (`rigSchema = "voxel_v3_wearable"`).
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct VoxelGarmentAsset {
    pub id: String,
    pub layer: GarmentLayer,
    pub segments: Vec<SegmentShellSpec>,
    pub coverage_mask: Vec<String>,
    pub cloth_panels: Vec<ClothPanelSpec>,
}

/// Validated fit plan mapping garment segments directly onto target archetype bones.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct FittedGarmentPlan {
    pub garment_id: String,
    pub archetype: BodyArchetype,
    pub layer: GarmentLayer,
    pub bone_bindings: BTreeMap<String, f32>,
    pub hidden_body_regions: BTreeSet<String>,
    pub active_cloth_zones: Vec<String>,
    pub reuses_body_skeleton: bool,
}

/// Sculpted playable hero head contract replacing coarse cube heads + 36-triangle flat decals.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct HeroHeadRigSpec {
    pub race_id: String,
    pub voxel_size_m: f32,
    pub has_recessed_eye_sockets: bool,
    pub eye_material_id: u16,
    pub eyelid_material_id: u16,
    pub skin_material_id: u16,
    pub articulated_parts: Vec<String>,
}

#[derive(Debug, Clone, PartialEq, Error)]
pub enum OutfitError {
    #[error("garment '{garment_id}' has no segments or cloth panels")]
    EmptyGarment { garment_id: String },
    #[error("unknown canonical humanoid bone '{bone_name}'")]
    UnknownBone { bone_name: String },
    #[error("duplicate segment binding on bone '{bone_name}'")]
    DuplicateBoneSegment { bone_name: String },
    #[error("segment on '{bone_name}' voxel size {voxel_size_m}m exceeds 0.010m wearable cap")]
    VoxelTooCoarse { bone_name: String, voxel_size_m: f32 },
    #[error("segment on '{bone_name}' clearance {clearance_m}m outside {layer:?} band ({min_m}..={max_m}m)")]
    ClearanceOutOfBand {
        bone_name: String,
        layer: GarmentLayer,
        clearance_m: f32,
        min_m: f32,
        max_m: f32,
    },
    #[error("coverage_mask illegally culls protected region '{region}'")]
    ForbiddenPreserveMaskCull { region: String },
    #[error("cloth panel '{zone_id}' targets unsupported socket '{socket_id}'")]
    UnsupportedClothSocket { zone_id: String, socket_id: String },
    #[error("cloth panel '{zone_id}' must pin top edge and use 6x8..=10x12 resolution")]
    InvalidClothPanel { zone_id: String },
    #[error("hero head '{race_id}' voxel size {voxel_size_m}m exceeds sculpted limit {max_m}m")]
    CoarseHeroHead {
        race_id: String,
        voxel_size_m: f32,
        max_m: f32,
    },
    #[error("hero head '{race_id}' missing required facial feature: {missing}")]
    IncompleteHeroHead { race_id: String, missing: String },
}

/// Validates and fits a segmented voxel garment directly onto one of the 3 standardized
/// body archetypes without creating any duplicate garment skeleton.
pub fn fit_segmented_garment(
    archetype: BodyArchetype,
    asset: &VoxelGarmentAsset,
) -> Result<FittedGarmentPlan, OutfitError> {
    if asset.segments.is_empty() && asset.cloth_panels.is_empty() {
        return Err(OutfitError::EmptyGarment {
            garment_id: asset.id.clone(),
        });
    }

    let (min_m, max_m) = asset.layer.clearance_range_m();
    let mut bone_bindings = BTreeMap::new();
    for seg in &asset.segments {
        if !CANONICAL_HUMANOID_BONES.contains(&seg.bone_name.as_str()) {
            return Err(OutfitError::UnknownBone {
                bone_name: seg.bone_name.clone(),
            });
        }
        if bone_bindings.contains_key(&seg.bone_name) {
            return Err(OutfitError::DuplicateBoneSegment {
                bone_name: seg.bone_name.clone(),
            });
        }
        if !seg.voxel_size_m.is_finite() || seg.voxel_size_m <= 0.0 || seg.voxel_size_m > 0.0101 {
            return Err(OutfitError::VoxelTooCoarse {
                bone_name: seg.bone_name.clone(),
                voxel_size_m: seg.voxel_size_m,
            });
        }
        if !seg.clearance_m.is_finite() || seg.clearance_m < min_m || seg.clearance_m > max_m {
            return Err(OutfitError::ClearanceOutOfBand {
                bone_name: seg.bone_name.clone(),
                layer: asset.layer,
                clearance_m: seg.clearance_m,
                min_m,
                max_m,
            });
        }
        // Scale radial shell offset gently with archetype girth while preserving non-clipping floor.
        let scaled_clearance = ((seg.clearance_m * archetype.girth_scale()).max(min_m) * 10000.0).round() / 10000.0;
        bone_bindings.insert(seg.bone_name.clone(), scaled_clearance);
    }

    let mut hidden_body_regions = BTreeSet::new();
    for region in &asset.coverage_mask {
        let norm = region.trim().to_ascii_uppercase();
        if PROTECTED_PRESERVE_REGIONS.contains(&norm.as_str()) {
            return Err(OutfitError::ForbiddenPreserveMaskCull { region: norm });
        }
        if !norm.is_empty() {
            hidden_body_regions.insert(norm);
        }
    }

    let mut active_cloth_zones = Vec::with_capacity(asset.cloth_panels.len());
    for panel in &asset.cloth_panels {
        if !ALLOWED_CLOTH_SOCKETS.contains(&panel.socket_id.as_str()) {
            return Err(OutfitError::UnsupportedClothSocket {
                zone_id: panel.zone_id.clone(),
                socket_id: panel.socket_id.clone(),
            });
        }
        if panel.pinned_edge != "top"
            || !(6..=10).contains(&panel.grid_cols)
            || !(8..=12).contains(&panel.grid_rows)
        {
            return Err(OutfitError::InvalidClothPanel {
                zone_id: panel.zone_id.clone(),
            });
        }
        active_cloth_zones.push(panel.zone_id.clone());
    }

    Ok(FittedGarmentPlan {
        garment_id: asset.id.clone(),
        archetype,
        layer: asset.layer,
        bone_bindings,
        hidden_body_regions,
        active_cloth_zones,
        reuses_body_skeleton: true,
    })
}

/// Validates a sculpted hero head specification to guarantee it replaces legacy cube heads
/// and 36-triangle flat face strips with genuine recessed eyes + eye shader channels.
pub fn validate_hero_head_spec(spec: &HeroHeadRigSpec) -> Result<(), OutfitError> {
    if !spec.voxel_size_m.is_finite() || spec.voxel_size_m <= 0.0 || spec.voxel_size_m > MAX_HERO_HEAD_VOXEL_M {
        return Err(OutfitError::CoarseHeroHead {
            race_id: spec.race_id.clone(),
            voxel_size_m: spec.voxel_size_m,
            max_m: MAX_HERO_HEAD_VOXEL_M,
        });
    }
    if !spec.has_recessed_eye_sockets {
        return Err(OutfitError::IncompleteHeroHead {
            race_id: spec.race_id.clone(),
            missing: "recessed_eye_sockets".to_string(),
        });
    }
    if spec.eye_material_id != 30 {
        return Err(OutfitError::IncompleteHeroHead {
            race_id: spec.race_id.clone(),
            missing: "semantic_material_30_eye_cornea".to_string(),
        });
    }
    if spec.eyelid_material_id != 31 {
        return Err(OutfitError::IncompleteHeroHead {
            race_id: spec.race_id.clone(),
            missing: "semantic_material_31_eyelid_skin".to_string(),
        });
    }
    if spec.skin_material_id != 32 {
        return Err(OutfitError::IncompleteHeroHead {
            race_id: spec.race_id.clone(),
            missing: "semantic_material_32_skin_living".to_string(),
        });
    }
    for required_part in ["eyelid_L", "eyelid_R", "brow_L", "brow_R", "jaw"] {
        if !spec.articulated_parts.iter().any(|p| p == required_part) {
            return Err(OutfitError::IncompleteHeroHead {
                race_id: spec.race_id.clone(),
                missing: required_part.to_string(),
            });
        }
    }
    Ok(())
}

// ============================================================================
// Wave W313 Seat 313A Incremental Extension:
// `fit(rest_body, garment, profile) -> Result<Fit, FitError>`
// ============================================================================

/// Protected shoulder, hip, and pelvis pivots that garment fitting must preserve verbatim.
pub const PROTECTED_PIVOT_BONES: [&str; 5] = [
    "pelvis",
    "shoulder.L",
    "shoulder.R",
    "thigh.L",
    "thigh.R",
];

/// Minimum cuff / hem thickness in meters for sleeves and hems.
pub const MIN_CUFF_THICKNESS_M: f32 = 0.006;

/// Maximum allowable pivot drift in meters for protected shoulder/hip/pelvis joints.
pub const MAX_PIVOT_DRIFT_M: f32 = 1e-4;

/// Maximum allowable weight jump between adjacent vertices on continuous soft cloth.
pub const MAX_SOFT_WEIGHT_STEP: f32 = 0.65;

/// Count of legacy wardrobe assets that must NOT be batch-modified without authorization.
pub const UNAUTHORIZED_LEGACY_WARDROBE_COUNT: usize = 287;

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct BodyProfile {
    pub id: String,
    pub archetype: BodyArchetype,
    pub height_scale: f32,
    pub girth_scale: f32,
    pub shoulder_width_scale: f32,
    pub hip_width_scale: f32,
}

impl BodyProfile {
    pub fn tall() -> Self {
        Self {
            id: "tall".to_string(),
            archetype: BodyArchetype::Stout,
            height_scale: 1.14,
            girth_scale: 0.96,
            shoulder_width_scale: 1.06,
            hip_width_scale: 1.02,
        }
    }

    pub fn short() -> Self {
        Self {
            id: "short".to_string(),
            archetype: BodyArchetype::Petite,
            height_scale: 0.88,
            girth_scale: 0.94,
            shoulder_width_scale: 0.92,
            hip_width_scale: 0.93,
        }
    }

    pub fn stout() -> Self {
        Self {
            id: "stout".to_string(),
            archetype: BodyArchetype::Stout,
            height_scale: 1.0,
            girth_scale: 1.22,
            shoulder_width_scale: 1.16,
            hip_width_scale: 1.18,
        }
    }

    pub fn lean() -> Self {
        Self {
            id: "lean".to_string(),
            archetype: BodyArchetype::Standard,
            height_scale: 1.02,
            girth_scale: 0.86,
            shoulder_width_scale: 0.94,
            hip_width_scale: 0.90,
        }
    }

    pub fn standard() -> Self {
        Self {
            id: "standard".to_string(),
            archetype: BodyArchetype::Standard,
            height_scale: 1.0,
            girth_scale: 1.0,
            shoulder_width_scale: 1.0,
            hip_width_scale: 1.0,
        }
    }
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct RestBody {
    pub profile_id: String,
    pub bind_space: String,
    pub joints: BTreeMap<String, [f32; 3]>,
    pub pivots: BTreeMap<String, [f32; 3]>,
}

impl RestBody {
    pub fn from_profile(profile: &BodyProfile) -> Self {
        let h = profile.height_scale;
        let sw = profile.shoulder_width_scale;
        let hw = profile.hip_width_scale;

        let mut joints = BTreeMap::new();
        joints.insert("root".to_string(), [0.0, 0.0, 0.0]);
        joints.insert("pelvis".to_string(), [0.0, 0.94 * h, 0.0]);
        joints.insert("spine".to_string(), [0.0, 1.12 * h, 0.0]);
        joints.insert("chest".to_string(), [0.0, 1.34 * h, 0.0]);
        joints.insert("neck".to_string(), [0.0, 1.50 * h, 0.0]);
        joints.insert("head".to_string(), [0.0, 1.62 * h, 0.0]);
        joints.insert("shoulder.L".to_string(), [-0.19 * sw, 1.42 * h, 0.0]);
        joints.insert("upperArm.L".to_string(), [-0.24 * sw, 1.36 * h, 0.0]);
        joints.insert("forearm.L".to_string(), [-0.26 * sw, 1.08 * h, 0.0]);
        joints.insert("hand.L".to_string(), [-0.26 * sw, 0.84 * h, 0.0]);
        joints.insert("shoulder.R".to_string(), [0.19 * sw, 1.42 * h, 0.0]);
        joints.insert("upperArm.R".to_string(), [0.24 * sw, 1.36 * h, 0.0]);
        joints.insert("forearm.R".to_string(), [0.26 * sw, 1.08 * h, 0.0]);
        joints.insert("hand.R".to_string(), [0.26 * sw, 0.84 * h, 0.0]);
        joints.insert("thigh.L".to_string(), [-0.105 * hw, 0.90 * h, 0.0]);
        joints.insert("shin.L".to_string(), [-0.105 * hw, 0.48 * h, 0.0]);
        joints.insert("foot.L".to_string(), [-0.105 * hw, 0.08 * h, 0.05 * h]);
        joints.insert("thigh.R".to_string(), [0.105 * hw, 0.90 * h, 0.0]);
        joints.insert("shin.R".to_string(), [0.105 * hw, 0.48 * h, 0.0]);
        joints.insert("foot.R".to_string(), [0.105 * hw, 0.08 * h, 0.05 * h]);

        let mut pivots = BTreeMap::new();
        for bone in PROTECTED_PIVOT_BONES {
            if let Some(pos) = joints.get(bone) {
                pivots.insert(bone.to_string(), *pos);
            }
        }

        Self {
            profile_id: profile.id.clone(),
            bind_space: "skeleton_local".to_string(),
            joints,
            pivots,
        }
    }
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub enum GarmentRigidity {
    Rigid,
    Soft,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct BoneWeight {
    pub bone: String,
    pub weight: f32,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct ClothPin {
    pub vertex_index: usize,
    pub socket_id: String,
    pub pinned_edge: String,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct GarmentMesh {
    pub id: String,
    pub slot: String,
    pub layer: GarmentLayer,
    pub rigidity: GarmentRigidity,
    pub single_rigid_plate: bool,
    pub requires_closed_crown: bool,
    pub crown_closed: bool,
    pub top_cap_faces: Vec<usize>,
    pub base_clearance_m: f32,
    pub cuff_thickness_m: Option<f32>,
    pub declared_openings: Vec<String>,
    pub boundary_openings: Vec<String>,
    pub coverage_mask: Vec<String>,
    pub pivots: BTreeMap<String, [f32; 3]>,
    pub pins: Vec<ClothPin>,
    pub vertices: Vec<[f32; 3]>,
    pub faces: Vec<[usize; 3]>,
    pub face_offsets: Vec<f32>,
    pub weights: Vec<Vec<BoneWeight>>,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct BindSpace {
    pub space: String,
    pub profile_id: String,
    pub pivots: BTreeMap<String, [f32; 3]>,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct FitClearance {
    pub layer: GarmentLayer,
    pub min_m: f32,
    pub max_m: f32,
    pub achieved_m: f32,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct Fit {
    pub garment_id: String,
    pub bind_space: BindSpace,
    pub weights: Vec<Vec<BoneWeight>>,
    pub clearance: FitClearance,
    pub pins: Vec<ClothPin>,
    pub coverage_mask: BTreeSet<String>,
    pub vertices: Vec<[f32; 3]>,
    pub normals: Vec<[f32; 3]>,
    pub tangents: Vec<[f32; 4]>,
    pub pivots_preserved: bool,
}

#[derive(Debug, Clone, PartialEq, Error)]
pub enum FitError {
    #[error("garment '{garment_id}' has empty mesh or face list")]
    EmptyMesh { garment_id: String },
    #[error("headwear '{garment_id}' has open crown (topless hollow tube rejected)")]
    ToplessHollowTube { garment_id: String },
    #[error("garment '{garment_id}' cuff thickness {thickness_m}m below minimum")]
    ZeroCuffThickness { garment_id: String, thickness_m: f32 },
    #[error("garment '{garment_id}' has undeclared boundary opening '{opening}'")]
    UndeclaredOpening { garment_id: String, opening: String },
    #[error("garment '{garment_id}' exhibits per-face misalignment")]
    PerFaceMisalignment { garment_id: String },
    #[error("garment '{garment_id}' face {face_index} is degenerate or out of bounds")]
    DegenerateFace { garment_id: String, face_index: usize },
    #[error("garment '{garment_id}' vertex {vertex_index} has negative or non-finite weight {weight}")]
    NegativeWeight {
        garment_id: String,
        vertex_index: usize,
        weight: f32,
    },
    #[error("garment '{garment_id}' vertex {vertex_index} weight sum {sum} != 1.0")]
    UnnormalizedWeight {
        garment_id: String,
        vertex_index: usize,
        sum: f32,
    },
    #[error("rigid armor '{garment_id}' vertex {vertex_index} must bind to a single bone")]
    RigidMultiBoneWeight {
        garment_id: String,
        vertex_index: usize,
    },
    #[error("soft cloth '{garment_id}' has discontinuous weights between vertices {v0} and {v1}")]
    DiscontinuousSoftWeight {
        garment_id: String,
        v0: usize,
        v1: usize,
    },
    #[error("unknown canonical humanoid bone '{bone_name}'")]
    UnknownBone { bone_name: String },
    #[error("garment '{garment_id}' drifted protected pivot '{bone_name}' by {drift_m}m")]
    WrongPivot {
        garment_id: String,
        bone_name: String,
        drift_m: f32,
    },
    #[error("cloth pin targets unsupported socket '{socket_id}'")]
    UnsupportedPinSocket { socket_id: String },
    #[error("coverage_mask illegally culls protected region '{region}'")]
    ForbiddenPreserveMaskCull { region: String },
    #[error("garment '{garment_id}' clearance {clearance_m}m outside layer band")]
    ClearanceOutOfBand { garment_id: String, clearance_m: f32 },
}

fn vec3_sub(a: [f32; 3], b: [f32; 3]) -> [f32; 3] {
    [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
}

fn vec3_cross(a: [f32; 3], b: [f32; 3]) -> [f32; 3] {
    [
        a[1] * b[2] - a[2] * b[1],
        a[2] * b[0] - a[0] * b[2],
        a[0] * b[1] - a[1] * b[0],
    ]
}

fn vec3_normalize(v: [f32; 3]) -> [f32; 3] {
    let len = (v[0] * v[0] + v[1] * v[1] + v[2] * v[2]).sqrt();
    if !(len > 1e-10) {
        [0.0, 0.0, 0.0]
    } else {
        [v[0] / len, v[1] / len, v[2] / len]
    }
}

/// Core 313A wearable fitting contract:
/// `fit(rest_body, garment, profile) -> Result<Fit, FitError>`
pub fn fit(
    rest_body: &RestBody,
    garment: &GarmentMesh,
    profile: &BodyProfile,
) -> Result<Fit, FitError> {
    if garment.vertices.len() < 3 || garment.faces.is_empty() {
        return Err(FitError::EmptyMesh {
            garment_id: garment.id.clone(),
        });
    }

    // 1. Hat crown closure check (reject topless hollow tubes)
    if garment.slot == "head" || garment.requires_closed_crown {
        if !garment.crown_closed || garment.top_cap_faces.is_empty() {
            return Err(FitError::ToplessHollowTube {
                garment_id: garment.id.clone(),
            });
        }
    }

    // 2. Cuff thickness check
    if let Some(thickness_m) = garment.cuff_thickness_m {
        if !thickness_m.is_finite() || thickness_m < MIN_CUFF_THICKNESS_M {
            return Err(FitError::ZeroCuffThickness {
                garment_id: garment.id.clone(),
                thickness_m,
            });
        }
    }

    // 3. Explicit legal openings check
    let declared: BTreeSet<&str> = garment.declared_openings.iter().map(String::as_str).collect();
    for op in &garment.boundary_openings {
        if !declared.contains(op.as_str()) {
            return Err(FitError::UndeclaredOpening {
                garment_id: garment.id.clone(),
                opening: op.clone(),
            });
        }
    }

    // 4. Per-face misalignment check
    if garment.face_offsets.iter().any(|d| d.abs() > 1e-4) {
        return Err(FitError::PerFaceMisalignment {
            garment_id: garment.id.clone(),
        });
    }

    // 5. Protected shoulder/hip/pelvis pivot preservation check
    for bone in PROTECTED_PIVOT_BONES {
        if let (Some(gp), Some(rp)) = (garment.pivots.get(bone), rest_body.pivots.get(bone)) {
            let dx = gp[0] - rp[0];
            let dy = gp[1] - rp[1];
            let dz = gp[2] - rp[2];
            let drift_m = (dx * dx + dy * dy + dz * dz).sqrt();
            if !drift_m.is_finite() || drift_m > MAX_PIVOT_DRIFT_M {
                return Err(FitError::WrongPivot {
                    garment_id: garment.id.clone(),
                    bone_name: bone.to_string(),
                    drift_m,
                });
            }
        }
    }

    // 6. Weights validation (no negative weights, sum == 1.0, rigid single-bone vs continuous soft)
    if garment.weights.len() != garment.vertices.len() {
        return Err(FitError::EmptyMesh {
            garment_id: garment.id.clone(),
        });
    }
    let mut rigid_bones_seen: BTreeSet<String> = BTreeSet::new();
    for (vi, influences) in garment.weights.iter().enumerate() {
        if influences.is_empty() {
            return Err(FitError::UnnormalizedWeight {
                garment_id: garment.id.clone(),
                vertex_index: vi,
                sum: 0.0,
            });
        }
        let mut sum = 0.0_f32;
        for inf in influences {
            if !CANONICAL_HUMANOID_BONES.contains(&inf.bone.as_str()) {
                return Err(FitError::UnknownBone {
                    bone_name: inf.bone.clone(),
                });
            }
            if !inf.weight.is_finite() || inf.weight < 0.0 {
                return Err(FitError::NegativeWeight {
                    garment_id: garment.id.clone(),
                    vertex_index: vi,
                    weight: inf.weight,
                });
            }
            sum += inf.weight;
            if garment.rigidity == GarmentRigidity::Rigid {
                rigid_bones_seen.insert(inf.bone.clone());
            }
        }
        if (sum - 1.0).abs() > 1e-4 {
            return Err(FitError::UnnormalizedWeight {
                garment_id: garment.id.clone(),
                vertex_index: vi,
                sum,
            });
        }
        if garment.rigidity == GarmentRigidity::Rigid && influences.len() != 1 {
            return Err(FitError::RigidMultiBoneWeight {
                garment_id: garment.id.clone(),
                vertex_index: vi,
            });
        }
    }
    if garment.rigidity == GarmentRigidity::Rigid
        && garment.single_rigid_plate
        && rigid_bones_seen.len() > 1
    {
        return Err(FitError::PerFaceMisalignment {
            garment_id: garment.id.clone(),
        });
    }

    if garment.rigidity == GarmentRigidity::Soft {
        for &[a, b, c] in &garment.faces {
            for (u, v) in [(a, b), (b, c), (c, a)] {
                let wu = garment
                    .weights
                    .get(u)
                    .and_then(|list| list.first())
                    .map(|bw| bw.weight)
                    .unwrap_or(0.0);
                let wv = garment
                    .weights
                    .get(v)
                    .and_then(|list| list.first())
                    .map(|bw| bw.weight)
                    .unwrap_or(0.0);
                if (wu - wv).abs() > MAX_SOFT_WEIGHT_STEP {
                    return Err(FitError::DiscontinuousSoftWeight {
                        garment_id: garment.id.clone(),
                        v0: u,
                        v1: v,
                    });
                }
            }
        }
    }

    // 7. Cloth pins validation
    for pin in &garment.pins {
        if !ALLOWED_CLOTH_SOCKETS.contains(&pin.socket_id.as_str()) {
            return Err(FitError::UnsupportedPinSocket {
                socket_id: pin.socket_id.clone(),
            });
        }
    }

    // 8. Coverage mask validation (never cull HEAD, NECK, HAND_L, HAND_R)
    let mut coverage_mask = BTreeSet::new();
    for region in &garment.coverage_mask {
        let norm = region.trim().to_ascii_uppercase();
        if PROTECTED_PRESERVE_REGIONS.contains(&norm.as_str()) {
            return Err(FitError::ForbiddenPreserveMaskCull { region: norm });
        }
        if !norm.is_empty() {
            coverage_mask.insert(norm);
        }
    }

    // 9. Body-cage deformation & clearance calculation
    let (min_m, max_m) = garment.layer.clearance_range_m();
    let achieved_m = (garment.base_clearance_m * profile.girth_scale).clamp(min_m, max_m);
    if !achieved_m.is_finite() || achieved_m < min_m - 1e-6 || achieved_m > max_m + 1e-6 {
        return Err(FitError::ClearanceOutOfBand {
            garment_id: garment.id.clone(),
            clearance_m: achieved_m,
        });
    }

    let default_joint = rest_body
        .joints
        .get("chest")
        .copied()
        .unwrap_or([0.0, 1.34, 0.0]);
    let mut deformed_vertices = Vec::with_capacity(garment.vertices.len());
    for (idx, v) in garment.vertices.iter().enumerate() {
        let bone = garment
            .weights
            .get(idx)
            .and_then(|list| list.first())
            .map(|bw| bw.bone.as_str())
            .unwrap_or("chest");
        let joint = rest_body.joints.get(bone).copied().unwrap_or(default_joint);
        let dv = match garment.rigidity {
            GarmentRigidity::Rigid => {
                let radial = (v[0] * v[0] + v[2] * v[2]).sqrt();
                let (nx, nz) = if radial > 1e-6 {
                    (v[0] / radial, v[2] / radial)
                } else {
                    (0.0, 1.0)
                };
                [
                    joint[0] + v[0] + nx * achieved_m,
                    joint[1] + v[1],
                    joint[2] + v[2] + nz * achieved_m,
                ]
            }
            GarmentRigidity::Soft => {
                let sx = v[0] * profile.girth_scale;
                let sy = v[1] * profile.height_scale;
                let sz = v[2] * profile.girth_scale;
                let radial = (sx * sx + sz * sz).sqrt();
                let (nx, nz) = if radial > 1e-6 {
                    (sx / radial, sz / radial)
                } else {
                    (0.0, 1.0)
                };
                [
                    joint[0] + sx + nx * achieved_m,
                    joint[1] + sy,
                    joint[2] + sz + nz * achieved_m,
                ]
            }
        };
        deformed_vertices.push(dv);
    }

    // 10. Recompute unit normals & orthonormal tangents
    let mut accum_n = vec![[0.0_f32; 3]; deformed_vertices.len()];
    for (fi, &[ia, ib, ic]) in garment.faces.iter().enumerate() {
        let (Some(&va), Some(&vb), Some(&vc)) = (
            deformed_vertices.get(ia),
            deformed_vertices.get(ib),
            deformed_vertices.get(ic),
        ) else {
            return Err(FitError::DegenerateFace {
                garment_id: garment.id.clone(),
                face_index: fi,
            });
        };
        let cross = vec3_cross(vec3_sub(vb, va), vec3_sub(vc, va));
        let area = (cross[0] * cross[0] + cross[1] * cross[1] + cross[2] * cross[2]).sqrt() * 0.5;
        if !(area > 1e-8) {
            return Err(FitError::DegenerateFace {
                garment_id: garment.id.clone(),
                face_index: fi,
            });
        }
        for idx in [ia, ib, ic] {
            if let Some(slot) = accum_n.get_mut(idx) {
                slot[0] += cross[0];
                slot[1] += cross[1];
                slot[2] += cross[2];
            }
        }
    }

    let normals: Vec<[f32; 3]> = accum_n.into_iter().map(vec3_normalize).collect();
    let tangents: Vec<[f32; 4]> = normals
        .iter()
        .map(|&n| {
            let up = if n[1].abs() < 0.9 {
                [0.0, 1.0, 0.0]
            } else {
                [1.0, 0.0, 0.0]
            };
            let t = vec3_normalize(vec3_cross(up, n));
            [t[0], t[1], t[2], 1.0]
        })
        .collect();

    Ok(Fit {
        garment_id: garment.id.clone(),
        bind_space: BindSpace {
            space: rest_body.bind_space.clone(),
            profile_id: profile.id.clone(),
            pivots: rest_body.pivots.clone(),
        },
        weights: garment.weights.clone(),
        clearance: FitClearance {
            layer: garment.layer,
            min_m,
            max_m,
            achieved_m,
        },
        pins: garment.pins.clone(),
        coverage_mask,
        vertices: deformed_vertices,
        normals,
        tangents,
        pivots_preserved: true,
    })
}

// ============================================================================
// WP-AC17 Non-Breaking V2 Adapter Entrypoints (`character_v2::fit` Bridge)
// ============================================================================

/// Maps legacy 3-archetype `BodyArchetype` to canonical `character_v2::BodyArchetypeV2`.
pub fn archetype_to_v2(archetype: BodyArchetype) -> crate::character_v2::BodyArchetypeV2 {
    match archetype {
        BodyArchetype::Petite => crate::character_v2::BodyArchetypeV2::Petite,
        BodyArchetype::Standard => crate::character_v2::BodyArchetypeV2::Standard,
        BodyArchetype::Stout => crate::character_v2::BodyArchetypeV2::Stout,
    }
}

/// Maps legacy `GarmentLayer` to canonical `character_v2::ShellLayer`.
pub fn layer_to_shell_layer(layer: GarmentLayer) -> crate::character_v2::ShellLayer {
    match layer {
        GarmentLayer::UnderLayer => crate::character_v2::ShellLayer::L1,
        GarmentLayer::OuterGarment => crate::character_v2::ShellLayer::L2,
        GarmentLayer::HeavyArmor => crate::character_v2::ShellLayer::L3,
        GarmentLayer::OverDrape => crate::character_v2::ShellLayer::L4,
    }
}

/// Maps legacy `GarmentRigidity` to canonical `character_v2::GarmentPartRigidity`.
pub fn rigidity_to_v2(rigidity: GarmentRigidity) -> crate::character_v2::GarmentPartRigidity {
    match rigidity {
        GarmentRigidity::Rigid => crate::character_v2::GarmentPartRigidity::Rigid,
        GarmentRigidity::Soft => crate::character_v2::GarmentPartRigidity::Soft,
    }
}

/// Converts a legacy `BodyProfile` into a parametric `character_v2::body_cage::BodyProfileRequest`.
pub fn body_profile_to_v2_request(
    profile: &BodyProfile,
) -> crate::character_v2::body_cage::BodyProfileRequest {
    let height_permille = (profile.height_scale.clamp(0.88, 1.14) * 1000.0).round() as u16;
    let shoulder_permille = (profile.shoulder_width_scale.clamp(0.82, 1.34) * 1000.0).round() as u16;
    let hip_permille = (profile.hip_width_scale.clamp(0.82, 1.30) * 1000.0).round() as u16;
    let girth_permille = (profile.girth_scale.clamp(0.82, 1.30) * 1000.0).round() as u16;
    crate::character_v2::body_cage::BodyProfileRequest {
        race_id: Some(crate::character_v2::body_cage::DEFAULT_REFERENCE_RACE_ID.to_string()),
        rig_profile_id: None,
        build_preset: crate::character_v2::body_cage::BodyBuildPreset::parse_id(&profile.id),
        profile_id: Some(profile.id.clone()),
        height_permille: Some(height_permille),
        height_scale: Some(f32::from(height_permille) / 1000.0),
        shoulder_permille: Some(shoulder_permille),
        waist_permille: Some(girth_permille),
        hip_permille: Some(hip_permille),
        muscle_permille: Some(girth_permille),
        ear_horn_attachment_id: None,
        extra_traits: Vec::new(),
    }
}

/// Builds a parametric V2 `BodyCage` matching a legacy `BodyProfile`.
pub fn build_body_cage_for_profile(
    profile: &BodyProfile,
) -> Result<crate::character_v2::body_cage::BodyCage, crate::character_v2::fit::FitV2Error> {
    let fitter = crate::character_v2::fit::WearableFitterV2::from_bundled()?;
    let req = body_profile_to_v2_request(profile);
    fitter.build_target_cage(&req)
}

/// Fits a V2 garment onto `target_cage` via `character_v2::fit::WearableFitterV2`.
pub fn fit_v2(
    target_cage: &crate::character_v2::body_cage::BodyCage,
    input: &crate::character_v2::fit::GarmentFitInput,
    poses: &[crate::motion_v2::MotionPoseFrameV2],
) -> Result<crate::character_v2::fit::FittedGarmentPlanV2, crate::character_v2::fit::FitV2Error> {
    let fitter = crate::character_v2::fit::WearableFitterV2::from_bundled()?;
    fitter.fit_garment(target_cage, input, poses)
}

/// Fits and multi-layer validates an entire V2 loadout onto `target_cage`.
pub fn fit_loadout_v2(
    target_cage: &crate::character_v2::body_cage::BodyCage,
    recipe: &crate::character_v2::AppearanceRecipeV2,
    command_id: &str,
    expected_revision: u64,
    items: &[(&str, &crate::character_v2::fit::GarmentFitInput)],
    replaced_item_instance_ids: Vec<String>,
    poses: &[crate::motion_v2::MotionPoseFrameV2],
) -> Result<crate::character_v2::fit::FittedLoadoutPlanV2, crate::character_v2::fit::FitV2Error> {
    let fitter = crate::character_v2::fit::WearableFitterV2::from_bundled()?;
    fitter.fit_loadout(
        target_cage,
        recipe,
        command_id,
        expected_revision,
        items,
        replaced_item_instance_ids,
        poses,
    )
}

fn legacy_region_to_v2(raw: &str) -> Option<crate::character_v2::BodyMaskRegion> {
    use crate::character_v2::BodyMaskRegion;
    match raw.trim().to_ascii_uppercase().as_str() {
        "HEAD" => Some(BodyMaskRegion::Head),
        "NECK" => Some(BodyMaskRegion::Neck),
        "CHEST" | "TORSO_FRONT" => Some(BodyMaskRegion::Chest),
        "BACK" | "TORSO_BACK" => Some(BodyMaskRegion::Back),
        "ABDOMEN" => Some(BodyMaskRegion::Abdomen),
        "PELVIS" => Some(BodyMaskRegion::Pelvis),
        "UPPER_ARM_L" => Some(BodyMaskRegion::UpperArmL),
        "UPPER_ARM_R" => Some(BodyMaskRegion::UpperArmR),
        "FOREARM_L" => Some(BodyMaskRegion::ForearmL),
        "FOREARM_R" => Some(BodyMaskRegion::ForearmR),
        "HAND_L" => Some(BodyMaskRegion::HandL),
        "HAND_R" => Some(BodyMaskRegion::HandR),
        "THIGH_L" => Some(BodyMaskRegion::ThighL),
        "THIGH_R" => Some(BodyMaskRegion::ThighR),
        "SHIN_L" => Some(BodyMaskRegion::ShinL),
        "SHIN_R" => Some(BodyMaskRegion::ShinR),
        "FOOT_L" => Some(BodyMaskRegion::FootL),
        "FOOT_R" => Some(BodyMaskRegion::FootR),
        _ => None,
    }
}

fn legacy_slot_to_v2(
    slot: &str,
    layer: crate::character_v2::ShellLayer,
) -> (crate::character_v2::HostSlot, Vec<crate::character_v2::MountSlot>) {
    use crate::character_v2::{HostSlot, MountSlot, ShellLayer};
    match slot.trim().to_ascii_lowercase().as_str() {
        "head" | "headwear" | "helmet" | "hat" => (
            HostSlot::HeadwearHat,
            vec![if layer == ShellLayer::L3 {
                MountSlot::Helmet
            } else {
                MountSlot::Hat
            }],
        ),
        "back" | "cloak" | "cape" => (HostSlot::CloakBackpiece, vec![MountSlot::Cape]),
        "lower" | "legs" | "pants" => (HostSlot::LowerOutfit, vec![MountSlot::OuterBottom]),
        "waist" | "belt" => (HostSlot::WaistOrnament, vec![MountSlot::Belt]),
        "face" | "mask" => (HostSlot::FaceAccessory, vec![MountSlot::Mask]),
        "feet" | "footwear" | "boots" => (
            HostSlot::FootwearShoes,
            vec![MountSlot::FootL, MountSlot::FootR],
        ),
        "hands" | "gloves" => (HostSlot::Gloves, vec![MountSlot::GloveL, MountSlot::GloveR]),
        _ => (
            HostSlot::UpperOutfit,
            vec![match layer {
                ShellLayer::L1 => MountSlot::UnderTop,
                ShellLayer::L3 => MountSlot::ArmorChest,
                _ => MountSlot::OuterTop,
            }],
        ),
    }
}

/// Bridges a legacy `GarmentMesh` + `BodyProfile` directly into the full V2 reference-cage
/// remapping and true clearance validation pipeline (`WearableFitterV2`).
pub fn fit_legacy_mesh_via_v2(
    profile: &BodyProfile,
    garment: &GarmentMesh,
) -> Result<crate::character_v2::fit::FittedGarmentPlanV2, crate::character_v2::fit::FitV2Error> {
    use crate::character_v2::clearance::SkinWeight;
    use crate::character_v2::fit::{
        GarmentFitInput, GarmentPartGeometry, RigidAnchorMode, WearableFitterV2,
    };
    use crate::character_v2::{
        BodyMaskRegion, GarmentDescriptorV2, GarmentPartSpec, OptTier,
    };

    let fitter = WearableFitterV2::from_bundled()?;
    let ref_cage = fitter.reference_cage();
    let target_cage = fitter.build_target_cage(&body_profile_to_v2_request(profile))?;

    let layer = layer_to_shell_layer(garment.layer);
    let rigidity = rigidity_to_v2(garment.rigidity);
    let (host_slot, mount_slots) = legacy_slot_to_v2(&garment.slot, layer);

    let mut required_bones_set = BTreeSet::new();
    for wlist in &garment.weights {
        for bw in wlist {
            required_bones_set.insert(bw.bone.clone());
        }
    }
    if required_bones_set.is_empty() {
        required_bones_set.insert("chest".to_string());
    }
    let primary_bone = garment
        .weights
        .first()
        .and_then(|l| l.first())
        .map(|bw| bw.bone.clone())
        .unwrap_or_else(|| "chest".to_string());
    let required_bones: Vec<String> = required_bones_set.into_iter().collect();

    let mut coverage_mask = Vec::new();
    let mut seen_cov = BTreeSet::new();
    for raw in &garment.coverage_mask {
        if let Some(reg) = legacy_region_to_v2(raw) {
            if seen_cov.insert(reg) {
                coverage_mask.push(reg);
            }
        }
    }

    let head_center = [
        0.0,
        (ref_cage.landmarks.chin_y + ref_cage.landmarks.head_crown_y) * 0.5,
        0.0,
    ];
    let default_joint = ref_cage
        .anchor_world_position("chest")
        .unwrap_or([0.0, 1.26, 0.0]);

    let mut world_vertices = Vec::with_capacity(garment.vertices.len());
    for (idx, &v) in garment.vertices.iter().enumerate() {
        let bone = garment
            .weights
            .get(idx)
            .and_then(|list| list.first())
            .map(|bw| bw.bone.as_str())
            .unwrap_or(primary_bone.as_str());
        let joint = if bone == "head" {
            head_center
        } else {
            ref_cage
                .anchor_world_position(bone)
                .unwrap_or(default_joint)
        };
        let radial = (v[0] * v[0] + v[2] * v[2]).sqrt();
        let (nx, nz) = if radial > 1e-6 {
            (v[0] / radial, v[2] / radial)
        } else {
            (0.0, 1.0)
        };
        let c = garment.base_clearance_m;
        world_vertices.push([joint[0] + v[0] + nx * c, joint[1] + v[1], joint[2] + v[2] + nz * c]);
    }

    let v2_weights: Vec<Vec<SkinWeight>> = garment
        .weights
        .iter()
        .map(|list| {
            list.iter()
                .map(|bw| SkinWeight {
                    bone: bw.bone.clone(),
                    weight: bw.weight,
                })
                .collect()
        })
        .collect();

    let safe_id = garment
        .id
        .trim()
        .to_ascii_lowercase()
        .replace(' ', "_");
    let part_id = format!("{safe_id}_shell");
    let declared_openings: Vec<String> = garment
        .declared_openings
        .iter()
        .map(|s| s.trim().to_ascii_lowercase().replace(' ', "_"))
        .filter(|s| s.len() >= 2)
        .collect();
    let boundary_openings: Vec<String> = garment
        .boundary_openings
        .iter()
        .map(|s| s.trim().to_ascii_lowercase().replace(' ', "_"))
        .filter(|s| s.len() >= 2)
        .collect();

    let (min_b, max_b) = layer.clearance_band_m();
    let clamped_descriptor_offset = garment.base_clearance_m.clamp(min_b, max_b);

    let descriptor = GarmentDescriptorV2 {
        schema_version: crate::character_v2::CHARACTER_V2_SCHEMA_VERSION,
        id: safe_id.clone(),
        entry_id: None,
        host_slot,
        mount_slots,
        layer,
        opt_tier: OptTier::GOpt1,
        voxel_size_meters: Some(0.010),
        required_bones,
        required_sockets: Vec::new(),
        coverage_mask,
        preserve_mask: BodyMaskRegion::PROTECTED_4.to_vec(),
        clearance_by_region_m: BTreeMap::new(),
        shell_offset_meters: clamped_descriptor_offset,
        compatible_rig_profiles: vec!["steppe_standard".to_string()],
        excluded_traits: Vec::new(),
        accommodation_ids: Vec::new(),
        garment_parts: vec![GarmentPartSpec {
            part_id: part_id.clone(),
            bone: primary_bone.clone(),
            rigidity,
            layer,
            clearance_m: clamped_descriptor_offset,
            voxel_size_meters: 0.010,
            material_id: if garment.rigidity == GarmentRigidity::Rigid {
                "forged_metal".to_string()
            } else {
                "fabric".to_string()
            },
            cuff_thickness_m: garment.cuff_thickness_m.filter(|&c| c >= MIN_CUFF_THICKNESS_M),
            requires_closed_crown: garment.requires_closed_crown || garment.slot == "head",
            declared_openings: declared_openings.clone(),
            split_skirt_side: None,
            first_person_visible: false,
        }],
        cloth_parts: Vec::new(),
        palette_slots: vec!["fabric_primary".to_string()],
        hair_interaction: None,
        glove_style: None,
        first_person_viewmodel: None,
        has_split_skirt: Some(false),
        has_dynamic_cloth: Some(false),
        wave8b_meta: None,
    };

    let anchor_socket = if primary_bone == "head" {
        "head.crown".to_string()
    } else {
        primary_bone.clone()
    };

    let part_geom = GarmentPartGeometry {
        part_id,
        primary_bone,
        rigidity,
        rigid_anchor_mode: if garment.rigidity == GarmentRigidity::Rigid {
            Some(RigidAnchorMode::BoneSocket {
                socket_or_bone: anchor_socket,
            })
        } else {
            None
        },
        layer,
        vertices: world_vertices,
        triangles: garment.faces.clone(),
        weights: v2_weights,
        cuff_thickness_m: garment.cuff_thickness_m,
        requires_closed_crown: garment.requires_closed_crown || garment.slot == "head",
        crown_closed: garment.crown_closed,
        declared_openings,
        boundary_openings,
        split_skirt_side: None,
    };

    let fit_input = GarmentFitInput {
        descriptor,
        parts: vec![part_geom],
        authored_pivots: BTreeMap::new(),
        target_skeleton_bones: None,
    };

    fitter.fit_garment(&target_cage, &fit_input, &[])
}
