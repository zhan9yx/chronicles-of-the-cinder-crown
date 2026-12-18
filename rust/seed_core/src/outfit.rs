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
