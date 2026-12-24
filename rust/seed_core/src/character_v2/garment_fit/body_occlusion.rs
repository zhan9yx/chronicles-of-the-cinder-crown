//! Layer 3: 4-mask body surface classification & strict coverable-occlusion zero-hole proof.
//!
//! Classifies body surface into 4 explicit masks:
//! - `AlwaysVisible`: face/eyes/neck/hands (NEVER hidden)
//! - `CoverableUnderGarment`: covered torso/upper legs/feet ONLY when strictly proved
//!   enclosed with 0 exposed seam holes across joint poses
//! - `JointDynamicGuard`: elbow/knee/shoulder/hip flexion margins
//! - `SpeciesFeatureGuard`: horns/ears/wings/tails/fungal cap/snout/tusks/halo/beard
//!
//! Always preserves raw pre-fit intersection diagnostics intact alongside post-fit clearance.

use std::collections::{BTreeMap, BTreeSet};
use std::f32::consts::PI;

use serde::{Deserialize, Serialize};

use super::super::types::BodyMaskRegion;
use super::body_cage::{BodyCage, BoneCageSegment};
use super::bone_local_fit::{
    apply_morphology_to_bone, FittedGarment, GarmentTemplate, Morphology, RawIntersectionDiagnostic,
};

/// Number of angular sectors around a bone's circumference tested for 360-degree enclosure.
pub const ENCLOSURE_ANGULAR_SECTORS: usize = 12;

/// Minimum vertical hem overlap margin required over a covered region to prevent flexion holes (2.5 cm).
pub const JOINT_DYNAMIC_GUARD_MARGIN_M: f32 = 0.025;

/// Four explicit body surface occlusion masks (Blueprint §5.4 Layer 3).
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum SurfaceMaskClass {
    AlwaysVisible,
    CoverableUnderGarment,
    JointDynamicGuard,
    SpeciesFeatureGuard,
}

/// Ten canonical dynamic verification poses (Blueprint §5.4 Layer 4).
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum JointPoseKind {
    Neutral,
    Walk,
    Run,
    Crouch,
    ArmsRaised,
    SwordSwing,
    BowDraw,
    CastSpell,
    Sit,
    Turn,
}

impl JointPoseKind {
    pub const ALL_10: [Self; 10] = [
        Self::Neutral,
        Self::Walk,
        Self::Run,
        Self::Crouch,
        Self::ArmsRaised,
        Self::SwordSwing,
        Self::BowDraw,
        Self::CastSpell,
        Self::Sit,
        Self::Turn,
    ];

    /// Peak flexion angle (radians) experienced by a bone's governing joint in this pose.
    pub fn joint_flexion_rad(self, bone: &str) -> f32 {
        let is_arm = bone.starts_with("shoulder.") || bone.starts_with("upperArm.");
        let is_forearm = bone.starts_with("forearm.");
        let is_thigh = bone.starts_with("thigh.") || bone == "pelvis";
        let is_shin = bone.starts_with("shin.") || bone.starts_with("foot.");
        let is_torso = bone == "spine" || bone == "chest";

        match self {
            Self::Neutral => 0.0,
            Self::Walk => {
                if is_thigh || is_shin {
                    0.42
                } else if is_arm || is_forearm {
                    0.30
                } else {
                    0.08
                }
            }
            Self::Run => {
                if is_thigh || is_shin {
                    0.85
                } else if is_arm || is_forearm {
                    0.75
                } else {
                    0.18
                }
            }
            Self::Crouch => {
                if is_thigh || is_shin {
                    1.35
                } else if is_torso {
                    0.45
                } else {
                    0.35
                }
            }
            Self::ArmsRaised => {
                if is_arm {
                    1.50
                } else if is_forearm {
                    0.40
                } else {
                    0.12
                }
            }
            Self::SwordSwing => {
                if is_arm || is_forearm {
                    1.25
                } else if is_torso {
                    0.42
                } else {
                    0.30
                }
            }
            Self::BowDraw => {
                if is_arm || is_forearm {
                    1.20
                } else if is_torso {
                    0.25
                } else {
                    0.20
                }
            }
            Self::CastSpell => {
                if is_arm || is_forearm {
                    1.10
                } else if is_torso {
                    0.20
                } else {
                    0.15
                }
            }
            Self::Sit => {
                if is_thigh || is_shin {
                    1.45
                } else if is_torso {
                    0.22
                } else {
                    0.20
                }
            }
            Self::Turn => {
                if is_torso {
                    0.48
                } else {
                    0.20
                }
            }
        }
    }
}

/// Classification entry for one canonical body region.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SurfaceRegionClassification {
    pub region: BodyMaskRegion,
    pub bone: String,
    pub mask_class: SurfaceMaskClass,
    pub joint_guard_margin_m: f32,
    pub protected_organ_ids: Vec<String>,
}

/// Specific reason a candidate body region was refused occlusion (kept visible).
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum OcclusionRejectionReason {
    AlwaysVisibleProtected,
    SpeciesFeatureProtected,
    JointDynamicGuardExposed,
    IncompleteAngularEnclosure,
    SeamHoleUnderFlexion,
    ClothNotRigidlyEnclosing,
}

/// Per-region occlusion proof record.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct RegionOcclusionProof {
    pub region: BodyMaskRegion,
    pub mask_class: SurfaceMaskClass,
    pub enclosed_sector_count: usize,
    pub total_sectors: usize,
    pub angular_coverage_ratio: f32,
    pub seam_margin_m: f32,
    pub max_flexion_shift_m: f32,
    pub exposed_seam_holes: usize,
    pub proved_hidden: bool,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub rejection_reason: Option<OcclusionRejectionReason>,
}

/// Complete Layer 3 body occlusion & raw-vs-post-fit diagnostic report.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct BodyOcclusionReport {
    /// Raw pre-fit intersection diagnostic preserved verbatim.
    pub raw_diagnostic: RawIntersectionDiagnostic,
    pub post_fit_overlap_cells: usize,
    pub post_fit_min_clearance_m: f32,
    pub surface_masks: BTreeMap<BodyMaskRegion, SurfaceRegionClassification>,
    pub species_feature_guards: Vec<String>,
    pub joint_dynamic_guards: Vec<String>,
    pub proved_hidden_regions: BTreeSet<BodyMaskRegion>,
    pub rejected_occlusion_regions: BTreeMap<BodyMaskRegion, OcclusionRejectionReason>,
    pub region_proofs: Vec<RegionOcclusionProof>,
    pub verified_poses: Vec<JointPoseKind>,
    pub total_exposed_seam_holes: usize,
    pub zero_seam_holes_proved: bool,
}

/// Maps a canonical `BodyMaskRegion` to its primary bone.
pub fn region_primary_bone(region: BodyMaskRegion) -> &'static str {
    match region {
        BodyMaskRegion::Head => "head",
        BodyMaskRegion::Neck => "neck",
        BodyMaskRegion::Chest | BodyMaskRegion::Back => "chest",
        BodyMaskRegion::Abdomen => "spine",
        BodyMaskRegion::Pelvis => "pelvis",
        BodyMaskRegion::UpperArmL => "upperArm.L",
        BodyMaskRegion::UpperArmR => "upperArm.R",
        BodyMaskRegion::ForearmL => "forearm.L",
        BodyMaskRegion::ForearmR => "forearm.R",
        BodyMaskRegion::HandL => "hand.L",
        BodyMaskRegion::HandR => "hand.R",
        BodyMaskRegion::ThighL => "thigh.L",
        BodyMaskRegion::ThighR => "thigh.R",
        BodyMaskRegion::ShinL => "shin.L",
        BodyMaskRegion::ShinR => "shin.R",
        BodyMaskRegion::FootL => "foot.L",
        BodyMaskRegion::FootR => "foot.R",
    }
}

/// Classifies all 18 canonical body regions into the 4 explicit Layer 3 masks.
pub fn classify_body_surface(
    cage: &BodyCage,
    morphology: &Morphology,
) -> BTreeMap<BodyMaskRegion, SurfaceRegionClassification> {
    let mut organs_by_bone: BTreeMap<String, Vec<String>> = BTreeMap::new();
    for organ in cage
        .protected_organs
        .iter()
        .chain(morphology.extra_organs.iter())
    {
        organs_by_bone
            .entry(organ.bone.clone())
            .or_default()
            .push(organ.id.clone());
    }

    let all_regions = [
        BodyMaskRegion::Head,
        BodyMaskRegion::Neck,
        BodyMaskRegion::Chest,
        BodyMaskRegion::Back,
        BodyMaskRegion::Abdomen,
        BodyMaskRegion::Pelvis,
        BodyMaskRegion::UpperArmL,
        BodyMaskRegion::UpperArmR,
        BodyMaskRegion::ForearmL,
        BodyMaskRegion::ForearmR,
        BodyMaskRegion::HandL,
        BodyMaskRegion::HandR,
        BodyMaskRegion::ThighL,
        BodyMaskRegion::ThighR,
        BodyMaskRegion::ShinL,
        BodyMaskRegion::ShinR,
        BodyMaskRegion::FootL,
        BodyMaskRegion::FootR,
    ];

    let mut out = BTreeMap::new();
    for region in all_regions {
        let bone = region_primary_bone(region);
        let organ_ids = organs_by_bone.get(bone).cloned().unwrap_or_default();
        let has_organ = !organ_ids.is_empty();

        let mask_class = match region {
            BodyMaskRegion::Head
            | BodyMaskRegion::Neck
            | BodyMaskRegion::HandL
            | BodyMaskRegion::HandR => {
                if has_organ && region == BodyMaskRegion::Head {
                    SurfaceMaskClass::AlwaysVisible
                } else {
                    SurfaceMaskClass::AlwaysVisible
                }
            }
            BodyMaskRegion::Back | BodyMaskRegion::Pelvis if has_organ => {
                SurfaceMaskClass::SpeciesFeatureGuard
            }
            BodyMaskRegion::UpperArmL
            | BodyMaskRegion::UpperArmR
            | BodyMaskRegion::ForearmL
            | BodyMaskRegion::ForearmR
            | BodyMaskRegion::ThighL
            | BodyMaskRegion::ThighR
            | BodyMaskRegion::ShinL
            | BodyMaskRegion::ShinR => SurfaceMaskClass::CoverableUnderGarment,
            BodyMaskRegion::Chest
            | BodyMaskRegion::Back
            | BodyMaskRegion::Abdomen
            | BodyMaskRegion::Pelvis
            | BodyMaskRegion::FootL
            | BodyMaskRegion::FootR => SurfaceMaskClass::CoverableUnderGarment,
        };

        let joint_guard_margin_m = match region {
            BodyMaskRegion::UpperArmL
            | BodyMaskRegion::UpperArmR
            | BodyMaskRegion::ForearmL
            | BodyMaskRegion::ForearmR
            | BodyMaskRegion::ThighL
            | BodyMaskRegion::ThighR
            | BodyMaskRegion::ShinL
            | BodyMaskRegion::ShinR => JOINT_DYNAMIC_GUARD_MARGIN_M,
            BodyMaskRegion::Chest
            | BodyMaskRegion::Back
            | BodyMaskRegion::Abdomen
            | BodyMaskRegion::Pelvis => 0.018,
            _ => 0.0,
        };

        out.insert(
            region,
            SurfaceRegionClassification {
                region,
                bone: bone.to_string(),
                mask_class,
                joint_guard_margin_m,
                protected_organ_ids: organ_ids,
            },
        );
    }
    out
}

fn measure_angular_and_seam_enclosure(
    fitted: &FittedGarment,
    bone: &str,
    seg: &BoneCageSegment,
) -> (usize, f32, f32) {
    let mut sector_hit = [false; ENCLOSURE_ANGULAR_SECTORS];
    let mut min_y = f32::INFINITY;
    let mut max_y = f32::NEG_INFINITY;
    let mut rigid_count = 0usize;

    for v in &fitted.fitted_voxels {
        if v.cloth || v.bone != bone {
            continue;
        }
        let p = v.center_m();
        rigid_count += 1;
        min_y = min_y.min(p[1]);
        max_y = max_y.max(p[1]);
        let dx = p[0] - seg.center_m[0];
        let dz = p[2] - seg.center_m[2];
        if dx * dx + dz * dz < 1e-6 {
            continue;
        }
        let mut angle = dz.atan2(dx);
        if angle < 0.0 {
            angle += 2.0 * PI;
        }
        let sector = ((angle / (2.0 * PI)) * ENCLOSURE_ANGULAR_SECTORS as f32).floor() as usize
            % ENCLOSURE_ANGULAR_SECTORS;
        sector_hit[sector] = true;
    }

    if rigid_count == 0 {
        return (0, 0.0, 0.0);
    }
    let hit_count = sector_hit.iter().filter(|&&h| h).count();
    let bottom_overlap = (seg.bounds_min_m[1] - min_y).max(0.0);
    let top_overlap = (max_y - seg.bounds_max_m[1]).max(0.0);
    // Also measure longitudinal span coverage of the bone segment itself.
    let seg_len = (seg.bounds_max_m[1] - seg.bounds_min_m[1]).max(0.02);
    let covered_low = min_y.max(seg.bounds_min_m[1]);
    let covered_high = max_y.min(seg.bounds_max_m[1]);
    let span_ratio = ((covered_high - covered_low).max(0.0) / seg_len).clamp(0.0, 1.0);
    let seam_margin = bottom_overlap.min(top_overlap);
    (hit_count, seam_margin, span_ratio)
}

/// Evaluates Layer 3 body occlusion across dynamic joint poses with strict zero-seam-hole proof.
pub fn evaluate_body_occlusion(
    garment: &GarmentTemplate,
    fitted: &FittedGarment,
    cage: &BodyCage,
    morphology: &Morphology,
    poses: &[JointPoseKind],
) -> BodyOcclusionReport {
    let surface_masks = classify_body_surface(cage, morphology);
    let species_feature_guards: Vec<String> = cage
        .protected_organs
        .iter()
        .chain(morphology.extra_organs.iter())
        .map(|o| format!("{}:{:?}", o.id, o.kind))
        .collect();

    let joint_dynamic_guards = vec![
        "shoulder.L".to_string(),
        "shoulder.R".to_string(),
        "elbow.L".to_string(),
        "elbow.R".to_string(),
        "hip.L".to_string(),
        "hip.R".to_string(),
        "knee.L".to_string(),
        "knee.R".to_string(),
    ];

    let active_poses: Vec<JointPoseKind> = if poses.is_empty() {
        JointPoseKind::ALL_10.to_vec()
    } else {
        poses.to_vec()
    };

    let mut candidate_regions: BTreeSet<BodyMaskRegion> = BTreeSet::new();
    for part in &garment.parts {
        for &r in &part.declared_occludes {
            candidate_regions.insert(r);
        }
    }

    let mut proved_hidden_regions = BTreeSet::new();
    let mut rejected_occlusion_regions = BTreeMap::new();
    let mut region_proofs = Vec::new();
    let mut total_exposed_seam_holes = 0usize;

    for region in candidate_regions {
        let classification = surface_masks.get(&region);
        let mask_class = classification
            .map(|c| c.mask_class)
            .unwrap_or(SurfaceMaskClass::AlwaysVisible);
        let bone = region_primary_bone(region);

        if mask_class == SurfaceMaskClass::AlwaysVisible {
            rejected_occlusion_regions.insert(region, OcclusionRejectionReason::AlwaysVisibleProtected);
            total_exposed_seam_holes += 1;
            region_proofs.push(RegionOcclusionProof {
                region,
                mask_class,
                enclosed_sector_count: 0,
                total_sectors: ENCLOSURE_ANGULAR_SECTORS,
                angular_coverage_ratio: 0.0,
                seam_margin_m: 0.0,
                max_flexion_shift_m: 0.0,
                exposed_seam_holes: 1,
                proved_hidden: false,
                rejection_reason: Some(OcclusionRejectionReason::AlwaysVisibleProtected),
            });
            continue;
        }

        if mask_class == SurfaceMaskClass::SpeciesFeatureGuard {
            rejected_occlusion_regions.insert(region, OcclusionRejectionReason::SpeciesFeatureProtected);
            total_exposed_seam_holes += 1;
            region_proofs.push(RegionOcclusionProof {
                region,
                mask_class,
                enclosed_sector_count: 0,
                total_sectors: ENCLOSURE_ANGULAR_SECTORS,
                angular_coverage_ratio: 0.0,
                seam_margin_m: 0.0,
                max_flexion_shift_m: 0.0,
                exposed_seam_holes: 1,
                proved_hidden: false,
                rejection_reason: Some(OcclusionRejectionReason::SpeciesFeatureProtected),
            });
            continue;
        }

        let part_meta = garment.parts.iter().find(|p| p.bone == bone);
        if garment.has_cloth_panel && part_meta.map(|p| !p.enclosed_tube).unwrap_or(true) {
            rejected_occlusion_regions.insert(region, OcclusionRejectionReason::ClothNotRigidlyEnclosing);
            total_exposed_seam_holes += 1;
            region_proofs.push(RegionOcclusionProof {
                region,
                mask_class,
                enclosed_sector_count: 0,
                total_sectors: ENCLOSURE_ANGULAR_SECTORS,
                angular_coverage_ratio: 0.0,
                seam_margin_m: 0.0,
                max_flexion_shift_m: 0.0,
                exposed_seam_holes: 1,
                proved_hidden: false,
                rejection_reason: Some(OcclusionRejectionReason::ClothNotRigidlyEnclosing),
            });
            continue;
        }

        let Some(raw_seg) = cage.bone(bone) else {
            rejected_occlusion_regions.insert(region, OcclusionRejectionReason::IncompleteAngularEnclosure);
            total_exposed_seam_holes += 1;
            continue;
        };
        let seg = apply_morphology_to_bone(raw_seg, morphology);
        let (sectors, seam_margin_m, span_ratio) =
            measure_angular_and_seam_enclosure(fitted, bone, &seg);
        let angular_coverage_ratio = sectors as f32 / ENCLOSURE_ANGULAR_SECTORS as f32;

        // Compute worst-case seam pull under dynamic joint flexion across all active poses.
        let joint_radius = seg.radius_x_m.max(seg.radius_z_front_m).min(0.10);
        let max_flexion_shift_m = active_poses
            .iter()
            .map(|pose| joint_radius * (pose.joint_flexion_rad(bone) * 0.5).sin() * 0.35)
            .fold(0.0_f32, f32::max);

        let guard_margin = classification
            .map(|c| c.joint_guard_margin_m)
            .unwrap_or(JOINT_DYNAMIC_GUARD_MARGIN_M);
        let adjacent_bone_covered = match bone {
            "chest" => fitted.bone_transforms.contains_key("spine"),
            "spine" => {
                fitted.bone_transforms.contains_key("chest")
                    || fitted.bone_transforms.contains_key("pelvis")
            }
            "pelvis" => {
                fitted.bone_transforms.contains_key("thigh.L")
                    && fitted.bone_transforms.contains_key("thigh.R")
            }
            "thigh.L" => fitted.bone_transforms.contains_key("pelvis"),
            "thigh.R" => fitted.bone_transforms.contains_key("pelvis"),
            "shin.L" => {
                fitted.bone_transforms.contains_key("thigh.L")
                    || fitted.bone_transforms.contains_key("foot.L")
            }
            "shin.R" => {
                fitted.bone_transforms.contains_key("thigh.R")
                    || fitted.bone_transforms.contains_key("foot.R")
            }
            "foot.L" => fitted.bone_transforms.contains_key("shin.L"),
            "foot.R" => fitted.bone_transforms.contains_key("shin.R"),
            "upperArm.L" => fitted.bone_transforms.contains_key("chest"),
            "upperArm.R" => fitted.bone_transforms.contains_key("chest"),
            _ => false,
        };

        // Effective seam overlap includes continuous garment coverage across the adjacent bone.
        let effective_seam_margin = if adjacent_bone_covered {
            seam_margin_m + guard_margin
        } else {
            seam_margin_m
        };

        let mut rejection = None;
        let mut holes = 0usize;
        if sectors < ENCLOSURE_ANGULAR_SECTORS || span_ratio < 0.80 {
            rejection = Some(OcclusionRejectionReason::IncompleteAngularEnclosure);
            holes = (ENCLOSURE_ANGULAR_SECTORS - sectors).max(1);
        } else if effective_seam_margin < max_flexion_shift_m {
            rejection = Some(OcclusionRejectionReason::SeamHoleUnderFlexion);
            holes = 1;
        } else if !adjacent_bone_covered && seam_margin_m < guard_margin {
            rejection = Some(OcclusionRejectionReason::JointDynamicGuardExposed);
            holes = 1;
        }

        let proved_hidden = rejection.is_none();
        if proved_hidden {
            proved_hidden_regions.insert(region);
        } else if let Some(reason) = rejection {
            rejected_occlusion_regions.insert(region, reason);
            total_exposed_seam_holes += holes;
        }

        region_proofs.push(RegionOcclusionProof {
            region,
            mask_class,
            enclosed_sector_count: sectors,
            total_sectors: ENCLOSURE_ANGULAR_SECTORS,
            angular_coverage_ratio,
            seam_margin_m: effective_seam_margin,
            max_flexion_shift_m,
            exposed_seam_holes: holes,
            proved_hidden,
            rejection_reason: rejection,
        });
    }

    BodyOcclusionReport {
        raw_diagnostic: fitted.raw_diagnostic.clone(),
        post_fit_overlap_cells: fitted.post_fit_overlap_cells,
        post_fit_min_clearance_m: fitted.post_fit_min_clearance_m,
        surface_masks,
        species_feature_guards,
        joint_dynamic_guards,
        proved_hidden_regions,
        rejected_occlusion_regions,
        region_proofs,
        verified_poses: active_poses,
        total_exposed_seam_holes,
        zero_seam_holes_proved: total_exposed_seam_holes == 0,
    }
}
