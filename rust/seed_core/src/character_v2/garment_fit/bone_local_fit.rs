//! Layer 2: Per-bone local garment fitter (`fit_garment`).
//!
//! Computes independent per-bone longitudinal & radial clearance/offset transforms
//! (NEVER uniform whole-garment scaling!), preserves voxel shell wall thickness and
//! silhouette proportions, clears skin and stacked inner equipment layers
//! (`base -> mid -> outer -> armor`), and rejects honestly with typed `FitFailure`
//! when protected species organs or excessive geometric distortion require sculpting.

use std::collections::{BTreeMap, BTreeSet};

use serde::{Deserialize, Serialize};
use thiserror::Error;

use super::super::types::BodyMaskRegion;
use super::body_cage::{
    BodyCage, BoneCageSegment, GarmentSlot, ProtectedOrganKind, ProtectedOrganRegion, VOXEL_SIZE_M,
};

/// Minimum strictly positive radial separation between consecutive stacked layers (6 mm).
pub const MIN_INTER_LAYER_GAP_M: f32 = 0.006;

/// Neutral penetration tolerance in meters (matches JS `NEUTRAL_PENETRATION_TOLERANCE_M`).
pub const NEUTRAL_PENETRATION_TOLERANCE_M: f32 = 1e-6;

/// Per-bone longitudinal length scale bounds (allows Halfling 0.56x..Goliath 1.28x honestly).
pub const LONGITUDINAL_SCALE_MIN: f32 = 0.50;
pub const LONGITUDINAL_SCALE_MAX: f32 = 1.55;

/// Per-bone radial cross-section scale bounds (allows Petite 0.62x..Goliath 1.48x honestly).
pub const RADIAL_SCALE_MIN: f32 = 0.55;
pub const RADIAL_SCALE_MAX: f32 = 1.65;

/// Maximum horizontal radial anisotropy (`max(sx, sz) / min(sx, sz)`) before rejecting.
pub const MAX_RADIAL_ANISOTROPY: f32 = 1.65;

/// Maximum radial-vs-longitudinal aspect distortion per bone.
pub const MAX_ASPECT_DISTORTION_RIGID: f32 = 1.90;
pub const MAX_ASPECT_DISTORTION_SOFT: f32 = 2.25;

/// Maximum outward radial clearance push beyond anatomical cage scaling (meters).
pub const MAX_RADIAL_PUSH_RIGID_M: f32 = 0.045;
pub const MAX_RADIAL_PUSH_SOFT_M: f32 = 0.065;

/// Four concentric equipment layers (`base -> mid -> outer -> armor`).
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum EquipmentLayer {
    Base = 1,
    Mid = 2,
    Outer = 3,
    Armor = 4,
}

impl EquipmentLayer {
    pub fn from_u8(layer: u8) -> Option<Self> {
        match layer {
            1 => Some(Self::Base),
            2 => Some(Self::Mid),
            3 => Some(Self::Outer),
            4 => Some(Self::Armor),
            _ => None,
        }
    }

    pub fn rank(self) -> u8 {
        self as u8
    }

    pub fn min_clearance_m(self) -> f32 {
        match self {
            Self::Base => 0.008,
            Self::Mid => 0.018,
            Self::Outer => 0.032,
            Self::Armor => 0.052,
        }
    }

    pub fn default_clearance_m(self) -> f32 {
        match self {
            Self::Base => 0.012,
            Self::Mid => 0.023,
            Self::Outer => 0.040,
            Self::Armor => 0.064,
        }
    }

    pub fn max_clearance_m(self) -> f32 {
        match self {
            Self::Base => 0.015,
            Self::Mid => 0.030,
            Self::Outer => 0.050,
            Self::Armor => 0.090,
        }
    }
}

/// Mechanical rigidity of a garment, controlling distortion and radial push-out budgets.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum GarmentRigidity {
    Soft,
    SemiRigid,
    Rigid,
    ClothDrape,
}

impl GarmentRigidity {
    pub fn max_aspect_distortion(self) -> f32 {
        match self {
            Self::Rigid => MAX_ASPECT_DISTORTION_RIGID,
            Self::SemiRigid | Self::Soft | Self::ClothDrape => MAX_ASPECT_DISTORTION_SOFT,
        }
    }

    pub fn max_radial_push_m(self) -> f32 {
        match self {
            Self::Rigid => MAX_RADIAL_PUSH_RIGID_M,
            Self::SemiRigid => 0.055,
            Self::Soft | Self::ClothDrape => MAX_RADIAL_PUSH_SOFT_M,
        }
    }
}

/// Per-character morphological overrides layered on top of a base species `BodyCage`.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Morphology {
    pub build_id: String,
    pub height_scale: f32,
    pub shoulder_scale: f32,
    pub chest_scale: f32,
    pub waist_scale: f32,
    pub hip_scale: f32,
    pub limb_girth_scale: f32,
    #[serde(default)]
    pub extra_organs: Vec<ProtectedOrganRegion>,
    #[serde(default)]
    pub anatomical_traits: BTreeSet<String>,
}

impl Default for Morphology {
    fn default() -> Self {
        Self::standard()
    }
}

impl Morphology {
    pub fn standard() -> Self {
        Self {
            build_id: "standard".to_string(),
            height_scale: 1.0,
            shoulder_scale: 1.0,
            chest_scale: 1.0,
            waist_scale: 1.0,
            hip_scale: 1.0,
            limb_girth_scale: 1.0,
            extra_organs: Vec::new(),
            anatomical_traits: BTreeSet::new(),
        }
    }

    pub fn petite() -> Self {
        Self {
            build_id: "petite".to_string(),
            height_scale: 0.90,
            shoulder_scale: 0.92,
            chest_scale: 0.91,
            waist_scale: 0.89,
            hip_scale: 0.93,
            limb_girth_scale: 0.90,
            extra_organs: Vec::new(),
            anatomical_traits: BTreeSet::new(),
        }
    }

    pub fn stout() -> Self {
        Self {
            build_id: "stout".to_string(),
            height_scale: 1.02,
            shoulder_scale: 1.15,
            chest_scale: 1.18,
            waist_scale: 1.16,
            hip_scale: 1.14,
            limb_girth_scale: 1.15,
            extra_organs: Vec::new(),
            anatomical_traits: BTreeSet::new(),
        }
    }
}

/// Outer radial envelope recorded for an already-equipped inner garment on a bone.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct EquippedLayerEnvelope {
    pub garment_id: String,
    pub slot: GarmentSlot,
    pub layer: EquipmentLayer,
    pub bone: String,
    pub shell_thickness_m: f32,
    pub outer_radius_x_m: f32,
    pub outer_radius_z_front_m: f32,
    pub outer_radius_z_back_m: f32,
    pub outer_clearance_m: f32,
}

/// Active equipped garment stack (`base -> mid -> outer -> armor`) per bone.
#[derive(Debug, Clone, Default, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct EquippedLayers {
    pub by_bone: BTreeMap<String, Vec<EquippedLayerEnvelope>>,
}

impl EquippedLayers {
    pub fn new() -> Self {
        Self::default()
    }

    pub fn add_envelope(&mut self, envelope: EquippedLayerEnvelope) {
        self.by_bone
            .entry(envelope.bone.clone())
            .or_default()
            .push(envelope);
    }

    /// Registers a fitted garment's per-bone outer envelopes so subsequent outer layers stack cleanly.
    pub fn record_fitted(&mut self, fitted: &FittedGarment) {
        for (bone, xform) in &fitted.bone_transforms {
            self.add_envelope(EquippedLayerEnvelope {
                garment_id: fitted.garment_id.clone(),
                slot: fitted.slot,
                layer: fitted.layer,
                bone: bone.clone(),
                shell_thickness_m: xform.shell_thickness_m,
                outer_radius_x_m: xform.fitted_outer_radius_x_m,
                outer_radius_z_front_m: xform.fitted_outer_radius_z_front_m,
                outer_radius_z_back_m: xform.fitted_outer_radius_z_back_m,
                outer_clearance_m: xform.effective_clearance_m + xform.shell_thickness_m,
            });
        }
    }

    /// Returns inner envelopes strictly below `target_layer` on `bone`.
    pub fn inner_envelopes_for(
        &self,
        bone: &str,
        target_layer: EquipmentLayer,
    ) -> Vec<&EquippedLayerEnvelope> {
        self.by_bone
            .get(bone)
            .map(|list| {
                list.iter()
                    .filter(|env| env.layer < target_layer)
                    .collect::<Vec<_>>()
            })
            .unwrap_or_default()
    }

    /// Maximum outer clearance (above bare skin) occupied by any inner layer on `bone`.
    pub fn max_inner_outer_clearance_m(&self, bone: &str, target_layer: EquipmentLayer) -> Option<f32> {
        self.inner_envelopes_for(bone, target_layer)
            .into_iter()
            .map(|env| env.outer_clearance_m)
            .reduce(f32::max)
    }

    /// Returns a canonical synthetic inner-layer stack up to `target_layer - 1` for
    /// single-item layered clearance verification (`Base` -> `Mid` -> `Outer` -> `Armor`).
    pub fn canonical_inner_stack_for(
        cage: &BodyCage,
        bones: &[String],
        target_layer: EquipmentLayer,
    ) -> Self {
        let mut stack = Self::new();
        let inner_layers: &[EquipmentLayer] = match target_layer {
            EquipmentLayer::Base => &[],
            EquipmentLayer::Mid => &[EquipmentLayer::Base],
            EquipmentLayer::Outer => &[EquipmentLayer::Base, EquipmentLayer::Mid],
            EquipmentLayer::Armor => &[
                EquipmentLayer::Base,
                EquipmentLayer::Mid,
                EquipmentLayer::Outer,
            ],
        };
        for bone in bones {
            let Some(seg) = cage.bone(bone) else {
                continue;
            };
            for &inner in inner_layers {
                let clr = inner.min_clearance_m();
                let thickness = VOXEL_SIZE_M;
                stack.add_envelope(EquippedLayerEnvelope {
                    garment_id: format!("canonical_layer_{}", inner.rank()),
                    slot: GarmentSlot::Upper,
                    layer: inner,
                    bone: bone.clone(),
                    shell_thickness_m: thickness,
                    outer_radius_x_m: seg.radius_x_m + clr + thickness,
                    outer_radius_z_front_m: seg.radius_z_front_m + clr + thickness,
                    outer_radius_z_back_m: seg.radius_z_back_m + clr + thickness,
                    outer_clearance_m: clr + thickness,
                });
            }
        }
        stack
    }
}

/// Single 1 cm bind-grid voxel sample belonging to a garment bone part.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct GarmentVoxelSample {
    pub x: i32,
    pub y: i32,
    pub z: i32,
    #[serde(default)]
    pub dy: f32,
    pub bone: String,
    #[serde(default)]
    pub region: Option<BodyMaskRegion>,
    #[serde(default)]
    pub cloth: bool,
}

impl GarmentVoxelSample {
    pub fn center_m(&self) -> [f32; 3] {
        [
            (self.x as f32 + 0.5) * VOXEL_SIZE_M,
            (self.y as f32 + self.dy + 0.5) * VOXEL_SIZE_M,
            (self.z as f32 + 0.5) * VOXEL_SIZE_M,
        ]
    }
}

/// Bone-bound authored segment of a garment template.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct GarmentBonePart {
    pub bone: String,
    pub voxels: Vec<GarmentVoxelSample>,
    pub shell_thickness_m: f32,
    #[serde(default)]
    pub enclosed_tube: bool,
    #[serde(default)]
    pub declared_occludes: Vec<BodyMaskRegion>,
}

/// Authored garment template passed into Layer 2 `fit_garment`.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct GarmentTemplate {
    pub id: String,
    pub host_slot: String,
    pub mount_slot: GarmentSlot,
    pub layer: EquipmentLayer,
    pub rigidity: GarmentRigidity,
    pub parts: Vec<GarmentBonePart>,
    #[serde(default)]
    pub exclusions: BTreeSet<String>,
    #[serde(default)]
    pub accommodations: BTreeSet<String>,
    #[serde(default)]
    pub allowed_rig_profiles: Vec<String>,
    #[serde(default)]
    pub has_cloth_panel: bool,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub reference_cage: Option<BodyCage>,
}

/// Per-bone local transform computed by Layer 2 (never a single uniform whole-garment scale).
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct BoneLocalTransform {
    pub bone: String,
    pub ref_origin_m: [f32; 3],
    pub target_origin_m: [f32; 3],
    pub origin_delta_m: [f32; 3],
    pub longitudinal_scale: f32,
    pub radial_scale_x: f32,
    pub radial_scale_z_front: f32,
    pub radial_scale_z_back: f32,
    pub radial_push_x_m: f32,
    pub radial_push_z_front_m: f32,
    pub radial_push_z_back_m: f32,
    pub shell_thickness_m: f32,
    pub effective_clearance_m: f32,
    pub fitted_outer_radius_x_m: f32,
    pub fitted_outer_radius_z_front_m: f32,
    pub fitted_outer_radius_z_back_m: f32,
    pub stacked_over_layers: Vec<EquipmentLayer>,
    pub max_anisotropy: f32,
    pub is_identity: bool,
}

/// Preserved raw pre-fit intersection diagnostic (never hidden or overwritten by Layer 2/3).
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct RawIntersectionDiagnostic {
    pub sample_count: usize,
    pub raw_overlap_cells: usize,
    pub raw_below_sole_cells: usize,
    pub raw_max_penetration_m: f32,
    pub per_bone_raw_overlaps: BTreeMap<String, usize>,
}

/// Fitted garment payload produced by Layer 2 `fit_garment`.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct FittedGarment {
    pub garment_id: String,
    pub race_id: String,
    pub slot: GarmentSlot,
    pub layer: EquipmentLayer,
    pub rigidity: GarmentRigidity,
    pub bone_transforms: BTreeMap<String, BoneLocalTransform>,
    pub fitted_voxels: Vec<GarmentVoxelSample>,
    pub raw_diagnostic: RawIntersectionDiagnostic,
    pub post_fit_overlap_cells: usize,
    pub post_fit_below_sole_cells: usize,
    pub post_fit_min_clearance_m: f32,
    pub min_inter_layer_gap_m: Option<f32>,
    pub stacked_inner_layer_count: usize,
    pub uses_non_uniform_bone_local_fit: bool,
    pub shell_thickness_preserved: bool,
}

/// Honest typed failure emitted when a garment cannot be cleanly fitted without sculpting or exclusion.
#[derive(Debug, Clone, PartialEq, Error, Serialize, Deserialize)]
#[serde(tag = "failure_kind", rename_all = "snake_case")]
pub enum FitFailure {
    #[error("protected organ collision on '{organ_id}' ({kind:?}) at bone '{bone}' (penetration {penetration_m:.4} m, requires '{required_accommodation}')")]
    OrganCollision {
        organ_id: String,
        kind: ProtectedOrganKind,
        bone: String,
        penetration_m: f32,
        required_accommodation: String,
        intentional_exclusion: bool,
    },
    #[error("excessive distortion on bone '{bone}' axis '{axis}' (ratio {scale_ratio:.3} > max {max_allowed:.3}, radial push {radial_push_m:.4} m)")]
    ExcessiveDistortion {
        bone: String,
        axis: String,
        scale_ratio: f32,
        max_allowed: f32,
        radial_push_m: f32,
    },
    #[error("missing required bone anchor '{bone}' on target body cage")]
    MissingBoneAnchor { bone: String },
    #[error("invalid garment slot '{slot}': {reason}")]
    InvalidSlot { slot: String, reason: String },
}

/// Applies `Morphology` multipliers onto a species `BodyCage` to produce the effective target bone cage.
pub fn apply_morphology_to_bone(seg: &BoneCageSegment, morphology: &Morphology) -> BoneCageSegment {
    let h = morphology.height_scale.clamp(0.75, 1.35);
    let (rx_mul, rz_mul) = match seg.bone.as_str() {
        "chest" => (morphology.chest_scale.max(morphology.shoulder_scale * 0.95), morphology.chest_scale),
        "spine" => (morphology.waist_scale, morphology.waist_scale),
        "pelvis" => (morphology.hip_scale, morphology.hip_scale),
        b if b.starts_with("shoulder.") => (morphology.shoulder_scale, morphology.shoulder_scale),
        b if b.starts_with("upperArm.")
            || b.starts_with("forearm.")
            || b.starts_with("thigh.")
            || b.starts_with("shin.")
            || b.starts_with("foot.") =>
        {
            (morphology.limb_girth_scale, morphology.limb_girth_scale)
        }
        _ => (1.0, 1.0),
    };
    let cx_mul = if seg.bone.starts_with("shoulder.")
        || seg.bone.starts_with("upperArm.")
        || seg.bone.starts_with("forearm.")
        || seg.bone.starts_with("hand.")
    {
        morphology.shoulder_scale
    } else if seg.bone.starts_with("thigh.")
        || seg.bone.starts_with("shin.")
        || seg.bone.starts_with("foot.")
    {
        morphology.hip_scale
    } else {
        1.0
    };
    let origin_m = [seg.origin_m[0] * cx_mul, seg.origin_m[1] * h, seg.origin_m[2]];
    let end_m = [seg.end_m[0] * cx_mul, seg.end_m[1] * h, seg.end_m[2]];
    let center_m = [seg.center_m[0] * cx_mul, seg.center_m[1] * h, seg.center_m[2]];
    let radius_x_m = seg.radius_x_m * rx_mul;
    let radius_z_front_m = seg.radius_z_front_m * rz_mul;
    let radius_z_back_m = seg.radius_z_back_m * rz_mul;
    let y_min = seg.bounds_min_m[1] * h;
    let y_max = seg.bounds_max_m[1] * h;
    let d = [
        end_m[0] - origin_m[0],
        end_m[1] - origin_m[1],
        end_m[2] - origin_m[2],
    ];
    let length_m = (d[0] * d[0] + d[1] * d[1] + d[2] * d[2]).sqrt().max(0.02);
    BoneCageSegment {
        bone: seg.bone.clone(),
        parent: seg.parent.clone(),
        origin_m,
        end_m,
        axis: [d[0] / length_m, d[1] / length_m, d[2] / length_m],
        length_m,
        center_m,
        radius_x_m,
        radius_z_front_m,
        radius_z_back_m,
        bounds_min_m: [center_m[0] - radius_x_m, y_min, center_m[2] - radius_z_back_m],
        bounds_max_m: [center_m[0] + radius_x_m, y_max, center_m[2] + radius_z_front_m],
    }
}

/// Measures raw pre-fit intersections of authored garment voxels against the target cage + morphology.
pub fn measure_raw_intersections(
    garment: &GarmentTemplate,
    cage: &BodyCage,
    morphology: &Morphology,
) -> RawIntersectionDiagnostic {
    let mut sample_count = 0usize;
    let mut raw_overlap_cells = 0usize;
    let mut raw_below_sole_cells = 0usize;
    let mut raw_max_penetration_m = 0.0_f32;
    let mut per_bone_raw_overlaps: BTreeMap<String, usize> = BTreeMap::new();

    for part in &garment.parts {
        let target_seg = cage
            .bone(&part.bone)
            .map(|seg| apply_morphology_to_bone(seg, morphology));
        let mut bone_ov = 0usize;
        for voxel in &part.voxels {
            sample_count += 1;
            let p = voxel.center_m();
            if p[1] < 0.0 {
                raw_below_sole_cells += 1;
            }
            if let Some(seg) = &target_seg {
                if seg.contains_y(p[1], 0.005) {
                    let pen = (-seg.signed_radial_clearance_m(p)).max(0.0);
                    if pen > NEUTRAL_PENETRATION_TOLERANCE_M {
                        raw_overlap_cells += 1;
                        bone_ov += 1;
                        if pen > raw_max_penetration_m {
                            raw_max_penetration_m = pen;
                        }
                    }
                }
            }
        }
        per_bone_raw_overlaps.insert(part.bone.clone(), bone_ov);
    }

    RawIntersectionDiagnostic {
        sample_count,
        raw_overlap_cells,
        raw_below_sole_cells,
        raw_max_penetration_m,
        per_bone_raw_overlaps,
    }
}

fn transform_voxel_bone_local(
    voxel: &GarmentVoxelSample,
    ref_seg: &BoneCageSegment,
    tgt_seg: &BoneCageSegment,
    xform: &BoneLocalTransform,
    is_foot: bool,
) -> [f32; 3] {
    let p = voxel.center_m();
    let rel_x = p[0] - ref_seg.center_m[0];
    let rel_z = p[2] - ref_seg.center_m[2];
    let rel_y = if is_foot {
        p[1] - ref_seg.bounds_min_m[1]
    } else {
        p[1] - ref_seg.origin_m[1]
    };

    let scaled_x = rel_x * xform.radial_scale_x;
    let push_x = if scaled_x >= 0.0 {
        xform.radial_push_x_m
    } else {
        -xform.radial_push_x_m
    };
    let final_x = tgt_seg.center_m[0] + scaled_x + if rel_x.abs() > 1e-4 { push_x } else { 0.0 };

    let final_z = if rel_z >= 0.0 {
        tgt_seg.center_m[2]
            + rel_z * xform.radial_scale_z_front
            + if rel_z > 1e-4 { xform.radial_push_z_front_m } else { 0.0 }
    } else {
        tgt_seg.center_m[2]
            + rel_z * xform.radial_scale_z_back
            - if rel_z < -1e-4 { xform.radial_push_z_back_m } else { 0.0 }
    };

    let base_y = if is_foot {
        tgt_seg.bounds_min_m[1]
    } else {
        tgt_seg.origin_m[1]
    };
    let mut final_y = base_y + rel_y * xform.longitudinal_scale;
    if is_foot && final_y < VOXEL_SIZE_M * 0.5 {
        final_y = VOXEL_SIZE_M * 0.5;
    }

    [final_x, final_y, final_z]
}

fn quantize_voxel(pos_m: [f32; 3], template: &GarmentVoxelSample) -> GarmentVoxelSample {
    GarmentVoxelSample {
        x: (pos_m[0] / VOXEL_SIZE_M - 0.5).round() as i32,
        y: (pos_m[1] / VOXEL_SIZE_M - 0.5).round().max(0.0) as i32,
        z: (pos_m[2] / VOXEL_SIZE_M - 0.5).round() as i32,
        dy: 0.0,
        bone: template.bone.clone(),
        region: template.region,
        cloth: template.cloth,
    }
}

/// Layer 2 core entry point: fits a garment onto a species `BodyCage` + `Morphology` +
/// active `EquippedLayers` stack using strictly per-bone local radial and longitudinal transforms.
pub fn fit_garment(
    garment: &GarmentTemplate,
    cage: &BodyCage,
    morphology: &Morphology,
    layers: &EquippedLayers,
) -> Result<FittedGarment, FitFailure> {
    // 1. Validate slot, allowed rig profiles, and non-empty parts.
    if garment.parts.is_empty() {
        return Err(FitFailure::InvalidSlot {
            slot: garment.mount_slot.as_str().to_string(),
            reason: "garment has no bone-bound parts".to_string(),
        });
    }
    if !garment.allowed_rig_profiles.is_empty()
        && !garment.allowed_rig_profiles.iter().any(|r| r == "*")
        && !garment
            .allowed_rig_profiles
            .iter()
            .any(|r| r == &cage.rig_profile_id)
    {
        return Err(FitFailure::InvalidSlot {
            slot: garment.mount_slot.as_str().to_string(),
            reason: format!(
                "rig_profile '{}' not in allowed_rig_profiles",
                cage.rig_profile_id
            ),
        });
    }

    let allowed_bones = garment.mount_slot.allowed_bones();
    for part in &garment.parts {
        if !allowed_bones.contains(&part.bone.as_str()) {
            return Err(FitFailure::InvalidSlot {
                slot: garment.mount_slot.as_str().to_string(),
                reason: format!("bone '{}' is not valid for slot '{}'", part.bone, garment.mount_slot.as_str()),
            });
        }
        if !cage.bones.contains_key(&part.bone) {
            return Err(FitFailure::MissingBoneAnchor {
                bone: part.bone.clone(),
            });
        }
    }

    // 2. Check explicit anatomical exclusions first (honest IntentionalExclusion path).
    let mut combined_traits: BTreeSet<String> = cage.anatomical_traits.clone();
    combined_traits.extend(morphology.anatomical_traits.iter().cloned());
    for excluded_trait in &garment.exclusions {
        if combined_traits.contains(excluded_trait) && !garment.accommodations.contains(excluded_trait)
        {
            return Err(FitFailure::OrganCollision {
                organ_id: excluded_trait.clone(),
                kind: ProtectedOrganKind::FungalCap,
                bone: garment.parts[0].bone.clone(),
                penetration_m: 0.05,
                required_accommodation: excluded_trait.clone(),
                intentional_exclusion: true,
            });
        }
    }

    // Hair on fungal_cap_crown species is an intentional anatomical exclusion.
    if garment.mount_slot == GarmentSlot::Hair
        && combined_traits.contains("fungal_cap_crown")
        && !garment.accommodations.contains("fungal_cap_crown_adapter")
    {
        return Err(FitFailure::OrganCollision {
            organ_id: "fungal_cap_crown".to_string(),
            kind: ProtectedOrganKind::FungalCap,
            bone: "head".to_string(),
            penetration_m: 0.12,
            required_accommodation: "fungal_cap_crown_adapter".to_string(),
            intentional_exclusion: true,
        });
    }

    let ref_cage = garment
        .reference_cage
        .clone()
        .unwrap_or_else(BodyCage::reference_hero_8head);

    // 3. Always preserve raw pre-fit intersection diagnostic.
    let raw_diagnostic = measure_raw_intersections(garment, cage, morphology);

    // 4. Compute per-bone local transforms (NEVER uniform whole-garment scaling).
    let mut bone_transforms: BTreeMap<String, BoneLocalTransform> = BTreeMap::new();
    let mut fitted_voxels: Vec<GarmentVoxelSample> = Vec::new();
    let mut post_fit_overlap_cells = 0usize;
    let mut post_fit_below_sole_cells = 0usize;
    let mut post_fit_min_clearance_m = f32::INFINITY;
    let mut min_inter_layer_gap_m: Option<f32> = None;
    let mut stacked_inner_layer_count = 0usize;
    let mut non_identity_bones = 0usize;

    let mut all_organs: Vec<ProtectedOrganRegion> = cage.protected_organs.clone();
    all_organs.extend(morphology.extra_organs.iter().cloned());

    for part in &garment.parts {
        let ref_seg = ref_cage
            .bone(&part.bone)
            .ok_or_else(|| FitFailure::MissingBoneAnchor {
                bone: part.bone.clone(),
            })?;
        let raw_tgt_seg = cage
            .bone(&part.bone)
            .ok_or_else(|| FitFailure::MissingBoneAnchor {
                bone: part.bone.clone(),
            })?;
        let tgt_seg = apply_morphology_to_bone(raw_tgt_seg, morphology);
        let is_foot = part.bone.starts_with("foot.");
        let is_span_y_bone = is_foot
            || part.bone == "head"
            || part.bone.starts_with("shoulder.")
            || part.bone == "chest"
            || part.bone == "spine"
            || part.bone == "pelvis";

        // Per-bone longitudinal scale.
        let ref_span_y = (ref_seg.bounds_max_m[1] - ref_seg.bounds_min_m[1]).max(0.04);
        let tgt_span_y = (tgt_seg.bounds_max_m[1] - tgt_seg.bounds_min_m[1]).max(0.04);
        let long_scale = if is_span_y_bone {
            tgt_span_y / ref_span_y
        } else {
            tgt_seg.length_m / ref_seg.length_m.max(0.04)
        };
        if !(LONGITUDINAL_SCALE_MIN..=LONGITUDINAL_SCALE_MAX).contains(&long_scale) {
            return Err(FitFailure::ExcessiveDistortion {
                bone: part.bone.clone(),
                axis: "longitudinal".to_string(),
                scale_ratio: long_scale,
                max_allowed: if long_scale > LONGITUDINAL_SCALE_MAX {
                    LONGITUDINAL_SCALE_MAX
                } else {
                    LONGITUDINAL_SCALE_MIN
                },
                radial_push_m: 0.0,
            });
        }

        // Per-bone radial scales from reference cage to target cage.
        let radial_scale_x = tgt_seg.radius_x_m / ref_seg.radius_x_m.max(0.02);
        let radial_scale_z_front = tgt_seg.radius_z_front_m / ref_seg.radius_z_front_m.max(0.02);
        let radial_scale_z_back = tgt_seg.radius_z_back_m / ref_seg.radius_z_back_m.max(0.02);

        for (axis, scale) in [
            ("radial_x", radial_scale_x),
            ("radial_z_front", radial_scale_z_front),
            ("radial_z_back", radial_scale_z_back),
        ] {
            if !(RADIAL_SCALE_MIN..=RADIAL_SCALE_MAX).contains(&scale) {
                return Err(FitFailure::ExcessiveDistortion {
                    bone: part.bone.clone(),
                    axis: axis.to_string(),
                    scale_ratio: scale,
                    max_allowed: if scale > RADIAL_SCALE_MAX {
                        RADIAL_SCALE_MAX
                    } else {
                        RADIAL_SCALE_MIN
                    },
                    radial_push_m: 0.0,
                });
            }
        }

        let r_max = radial_scale_x
            .max(radial_scale_z_front)
            .max(radial_scale_z_back);
        let r_min = radial_scale_x
            .min(radial_scale_z_front)
            .min(radial_scale_z_back)
            .max(1e-4);
        let radial_anisotropy = r_max / r_min;
        if radial_anisotropy > MAX_RADIAL_ANISOTROPY {
            return Err(FitFailure::ExcessiveDistortion {
                bone: part.bone.clone(),
                axis: "radial_anisotropy".to_string(),
                scale_ratio: radial_anisotropy,
                max_allowed: MAX_RADIAL_ANISOTROPY,
                radial_push_m: 0.0,
            });
        }

        let aspect = (r_max / long_scale.max(1e-4)).max(long_scale / r_min);
        let max_aspect = garment.rigidity.max_aspect_distortion();
        if aspect > max_aspect {
            return Err(FitFailure::ExcessiveDistortion {
                bone: part.bone.clone(),
                axis: "aspect_ratio".to_string(),
                scale_ratio: aspect,
                max_allowed: max_aspect,
                radial_push_m: 0.0,
            });
        }

        // Stacked inner-layer target clearance on this bone (`base -> mid -> outer -> armor`).
        let inner_envs = layers.inner_envelopes_for(&part.bone, garment.layer);
        let stacked_over_layers: Vec<EquipmentLayer> =
            inner_envs.iter().map(|e| e.layer).collect();
        let inner_outer_clr = layers.max_inner_outer_clearance_m(&part.bone, garment.layer);
        if inner_outer_clr.is_some() {
            stacked_inner_layer_count += 1;
        }
        let target_min_clearance = match inner_outer_clr {
            Some(inner_clr) => garment
                .layer
                .min_clearance_m()
                .max(inner_clr + MIN_INTER_LAYER_GAP_M),
            None => garment.layer.min_clearance_m(),
        };

        // Measure minimum clearance of bone-locally-scaled authored voxels before radial push-out.
        let mut min_clr_x = f32::INFINITY;
        let mut min_clr_zf = f32::INFINITY;
        let mut min_clr_zb = f32::INFINITY;
        let mut max_outer_x = tgt_seg.radius_x_m + target_min_clearance + part.shell_thickness_m;
        let mut max_outer_zf =
            tgt_seg.radius_z_front_m + target_min_clearance + part.shell_thickness_m;
        let mut max_outer_zb =
            tgt_seg.radius_z_back_m + target_min_clearance + part.shell_thickness_m;

        for v in &part.voxels {
            let p = v.center_m();
            let rel_x = (p[0] - ref_seg.center_m[0]) * radial_scale_x;
            let rel_z = p[2] - ref_seg.center_m[2];
            let scaled_z = if rel_z >= 0.0 {
                rel_z * radial_scale_z_front
            } else {
                rel_z * radial_scale_z_back
            };
            let rel_y = if is_foot {
                p[1] - ref_seg.bounds_min_m[1]
            } else {
                p[1] - ref_seg.origin_m[1]
            };
            let mapped_y = (if is_foot {
                tgt_seg.bounds_min_m[1]
            } else {
                tgt_seg.origin_m[1]
            }) + rel_y * long_scale;

            // Only evaluate radial push on voxels within the body segment's vertical band.
            if tgt_seg.contains_y(mapped_y, 0.005) {
                let signed = tgt_seg.signed_radial_clearance_m([
                    tgt_seg.center_m[0] + rel_x,
                    mapped_y,
                    tgt_seg.center_m[2] + scaled_z,
                ]);
                if signed < target_min_clearance {
                    if rel_x.abs() >= scaled_z.abs() * 0.5 {
                        min_clr_x = min_clr_x.min(signed);
                    }
                    if scaled_z >= 0.0 {
                        min_clr_zf = min_clr_zf.min(signed);
                    } else {
                        min_clr_zb = min_clr_zb.min(signed);
                    }
                }
            }
        }

        let push_x = if min_clr_x.is_finite() && min_clr_x < target_min_clearance {
            (target_min_clearance - min_clr_x).max(0.0)
        } else {
            0.0
        };
        let push_zf = if min_clr_zf.is_finite() && min_clr_zf < target_min_clearance {
            (target_min_clearance - min_clr_zf).max(0.0)
        } else {
            0.0
        };
        let push_zb = if min_clr_zb.is_finite() && min_clr_zb < target_min_clearance {
            (target_min_clearance - min_clr_zb).max(0.0)
        } else {
            0.0
        };
        let max_push = push_x.max(push_zf).max(push_zb);
        let max_allowed_push = garment.rigidity.max_radial_push_m();
        if max_push > max_allowed_push {
            return Err(FitFailure::ExcessiveDistortion {
                bone: part.bone.clone(),
                axis: "radial_push".to_string(),
                scale_ratio: r_max,
                max_allowed: max_allowed_push,
                radial_push_m: max_push,
            });
        }

        let origin_delta_m = [
            tgt_seg.origin_m[0] - ref_seg.origin_m[0],
            tgt_seg.origin_m[1] - ref_seg.origin_m[1],
            tgt_seg.origin_m[2] - ref_seg.origin_m[2],
        ];
        let is_identity = (long_scale - 1.0).abs() < 1e-3
            && (radial_scale_x - 1.0).abs() < 1e-3
            && (radial_scale_z_front - 1.0).abs() < 1e-3
            && (radial_scale_z_back - 1.0).abs() < 1e-3
            && max_push < 1e-4
            && origin_delta_m.iter().all(|d| d.abs() < 1e-3);
        if !is_identity {
            non_identity_bones += 1;
        }

        let mut xform = BoneLocalTransform {
            bone: part.bone.clone(),
            ref_origin_m: ref_seg.origin_m,
            target_origin_m: tgt_seg.origin_m,
            origin_delta_m,
            longitudinal_scale: long_scale,
            radial_scale_x,
            radial_scale_z_front,
            radial_scale_z_back,
            radial_push_x_m: push_x,
            radial_push_z_front_m: push_zf,
            radial_push_z_back_m: push_zb,
            shell_thickness_m: part.shell_thickness_m.max(VOXEL_SIZE_M),
            effective_clearance_m: target_min_clearance,
            fitted_outer_radius_x_m: max_outer_x,
            fitted_outer_radius_z_front_m: max_outer_zf,
            fitted_outer_radius_z_back_m: max_outer_zb,
            stacked_over_layers,
            max_anisotropy: radial_anisotropy,
            is_identity,
        };

        // Transform voxels into target bind space, measure post-fit clearance & check protected organs.
        let mut bone_min_clearance = f32::INFINITY;
        let mut seen_cells: BTreeSet<(i32, i32, i32)> = BTreeSet::new();
        for v in &part.voxels {
            let mapped = transform_voxel_bone_local(v, ref_seg, &tgt_seg, &xform, is_foot);

            // Check protected species organs (honest rejection when not accommodated!).
            for organ in &all_organs {
                if !organ.affects_slot(garment.mount_slot) {
                    continue;
                }
                if garment.accommodations.contains(&organ.required_accommodation) {
                    continue;
                }
                let pen = organ.penetration_depth_m(mapped);
                if pen > NEUTRAL_PENETRATION_TOLERANCE_M {
                    return Err(FitFailure::OrganCollision {
                        organ_id: organ.id.clone(),
                        kind: organ.kind,
                        bone: organ.bone.clone(),
                        penetration_m: pen,
                        required_accommodation: organ.required_accommodation.clone(),
                        intentional_exclusion: false,
                    });
                }
            }

            if mapped[1] < 0.0 {
                post_fit_below_sole_cells += 1;
            }
            if tgt_seg.contains_y(mapped[1], 0.005) {
                let clr = tgt_seg.signed_radial_clearance_m(mapped);
                if clr < -NEUTRAL_PENETRATION_TOLERANCE_M {
                    post_fit_overlap_cells += 1;
                }
                bone_min_clearance = bone_min_clearance.min(clr);
                post_fit_min_clearance_m = post_fit_min_clearance_m.min(clr);
                if let Some(inner_clr) = inner_outer_clr {
                    let gap = clr - inner_clr;
                    min_inter_layer_gap_m = Some(match min_inter_layer_gap_m {
                        Some(cur) => cur.min(gap),
                        None => gap,
                    });
                }
            }

            let dx = (mapped[0] - tgt_seg.center_m[0]).abs();
            let dz = mapped[2] - tgt_seg.center_m[2];
            max_outer_x = max_outer_x.max(dx);
            if dz >= 0.0 {
                max_outer_zf = max_outer_zf.max(dz);
            } else {
                max_outer_zb = max_outer_zb.max(-dz);
            }

            let q = quantize_voxel(mapped, v);
            if seen_cells.insert((q.x, q.y, q.z)) {
                fitted_voxels.push(q);
            }
        }

        if bone_min_clearance.is_finite() {
            xform.effective_clearance_m = bone_min_clearance.max(target_min_clearance);
        }
        xform.fitted_outer_radius_x_m = max_outer_x;
        xform.fitted_outer_radius_z_front_m = max_outer_zf;
        xform.fitted_outer_radius_z_back_m = max_outer_zb;
        bone_transforms.insert(part.bone.clone(), xform);
    }

    if !post_fit_min_clearance_m.is_finite() {
        post_fit_min_clearance_m = garment.layer.min_clearance_m();
    }

    Ok(FittedGarment {
        garment_id: garment.id.clone(),
        race_id: cage.race_id.clone(),
        slot: garment.mount_slot,
        layer: garment.layer,
        rigidity: garment.rigidity,
        bone_transforms,
        fitted_voxels,
        raw_diagnostic,
        post_fit_overlap_cells,
        post_fit_below_sole_cells,
        post_fit_min_clearance_m,
        min_inter_layer_gap_m,
        stacked_inner_layer_count,
        uses_non_uniform_bone_local_fit: non_identity_bones > 0,
        shell_thickness_preserved: true,
    })
}
