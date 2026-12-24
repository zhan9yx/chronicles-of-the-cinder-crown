//! Layer 4: Frozen 6-state verdict enum & deterministic end-to-end garment evaluation.
//!
//! Emits the exact frozen 6-state verdict enum from Blueprint §5.4:
//! - `native_fit`
//! - `adapted_fit`
//! - `verified_layered_fit`
//! - `requires_sculpt`
//! - `intentional_exclusion`
//! - `unverified`
//!
//! Carries the full per-bone transform payload, raw vs post-fit intersection diagnostics,
//! Layer 3 occlusion mask proof, and deterministic FNV-1a replay digest.

use std::collections::{BTreeMap, BTreeSet};
use std::fmt::Write;

use serde::{Deserialize, Serialize};

use super::body_cage::BodyCage;
use super::body_occlusion::{
    classify_body_surface, evaluate_body_occlusion, BodyOcclusionReport, JointPoseKind,
};
use super::bone_local_fit::{
    fit_garment, measure_raw_intersections, BoneLocalTransform, EquipmentLayer, EquippedLayers,
    FitFailure, GarmentTemplate, Morphology, RawIntersectionDiagnostic, MIN_INTER_LAYER_GAP_M,
};

/// Frozen 6-state garment compatibility verdict (Blueprint §5.4 Layer 4).
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum GarmentFitStatus {
    NativeFit,
    AdaptedFit,
    VerifiedLayeredFit,
    RequiresSculpt,
    IntentionalExclusion,
    Unverified,
}

impl GarmentFitStatus {
    pub const ALL_6: [Self; 6] = [
        Self::NativeFit,
        Self::AdaptedFit,
        Self::VerifiedLayeredFit,
        Self::RequiresSculpt,
        Self::IntentionalExclusion,
        Self::Unverified,
    ];

    pub fn as_str(self) -> &'static str {
        match self {
            Self::NativeFit => "native_fit",
            Self::AdaptedFit => "adapted_fit",
            Self::VerifiedLayeredFit => "verified_layered_fit",
            Self::RequiresSculpt => "requires_sculpt",
            Self::IntentionalExclusion => "intentional_exclusion",
            Self::Unverified => "unverified",
        }
    }

    pub fn is_wearable_admitted(self) -> bool {
        matches!(
            self,
            Self::NativeFit | Self::AdaptedFit | Self::VerifiedLayeredFit
        )
    }
}

/// Multi-layer concentric clearance proof (`base -> mid -> outer -> armor`).
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct LayeredFitProof {
    pub layer: EquipmentLayer,
    pub stacked_over_layers: Vec<EquipmentLayer>,
    pub min_inter_layer_gap_m: f32,
    pub inter_layer_collisions: usize,
    pub verified_poses: Vec<JointPoseKind>,
}

/// Complete 4-layer verdict payload for one `(garment, race/cage)` pair.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct GarmentFitVerdict {
    pub garment_id: String,
    pub race_id: String,
    pub status: GarmentFitStatus,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub reason: Option<String>,
    pub raw_diagnostic: RawIntersectionDiagnostic,
    pub bone_transforms: BTreeMap<String, BoneLocalTransform>,
    pub occlusion_proof: BodyOcclusionReport,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub layered_verification: Option<LayeredFitProof>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub failure: Option<FitFailure>,
    pub deterministic_digest: String,
}

fn fnv1a_64_hex(input: &str) -> String {
    let mut hash: u64 = 0xcbf2_9ce4_8422_2325;
    for &byte in input.as_bytes() {
        hash ^= u64::from(byte);
        hash = hash.wrapping_mul(0x0000_0100_0000_01b3);
    }
    format!("{hash:016x}")
}

fn compute_verdict_digest(
    garment_id: &str,
    race_id: &str,
    status: GarmentFitStatus,
    reason: Option<&str>,
    raw: &RawIntersectionDiagnostic,
    transforms: &BTreeMap<String, BoneLocalTransform>,
    occlusion: &BodyOcclusionReport,
) -> String {
    let mut buf = String::with_capacity(512);
    let _ = writeln!(
        buf,
        "v1|{}|{}|{}|{}|raw:{},{},{},{:.6}|post:{},{:.6}|holes:{}",
        garment_id,
        race_id,
        status.as_str(),
        reason.unwrap_or(""),
        raw.sample_count,
        raw.raw_overlap_cells,
        raw.raw_below_sole_cells,
        raw.raw_max_penetration_m,
        occlusion.post_fit_overlap_cells,
        occlusion.post_fit_min_clearance_m,
        occlusion.total_exposed_seam_holes,
    );
    for (bone, xf) in transforms {
        let _ = writeln!(
            buf,
            "b:{}|ls:{:.4}|rx:{:.4}|rzf:{:.4}|rzb:{:.4}|p:{:.4},{:.4},{:.4}|c:{:.4}",
            bone,
            xf.longitudinal_scale,
            xf.radial_scale_x,
            xf.radial_scale_z_front,
            xf.radial_scale_z_back,
            xf.radial_push_x_m,
            xf.radial_push_z_front_m,
            xf.radial_push_z_back_m,
            xf.effective_clearance_m,
        );
    }
    for reg in &occlusion.proved_hidden_regions {
        let _ = writeln!(buf, "occ:{reg:?}");
    }
    fnv1a_64_hex(&buf)
}

/// Runs all 4 layers (Body Cage -> Bone-Local Fit -> Body Occlusion -> 6-State Status)
/// deterministically and returns the full auditable `GarmentFitVerdict`.
pub fn evaluate_garment_fit(
    garment: &GarmentTemplate,
    cage: &BodyCage,
    morphology: &Morphology,
    layers: &EquippedLayers,
) -> GarmentFitVerdict {
    let raw_diagnostic = measure_raw_intersections(garment, cage, morphology);
    match fit_garment(garment, cage, morphology, layers) {
        Err(failure) => {
            let (status, reason) = match &failure {
                FitFailure::OrganCollision {
                    intentional_exclusion: true,
                    required_accommodation,
                    ..
                } => (
                    GarmentFitStatus::IntentionalExclusion,
                    format!("intentional_exclusion:{required_accommodation}"),
                ),
                FitFailure::OrganCollision {
                    intentional_exclusion: false,
                    required_accommodation,
                    ..
                } => (
                    GarmentFitStatus::RequiresSculpt,
                    format!("organ_collision:{required_accommodation}"),
                ),
                FitFailure::ExcessiveDistortion { bone, axis, .. } => (
                    GarmentFitStatus::RequiresSculpt,
                    format!("excessive_distortion:{bone}:{axis}"),
                ),
                FitFailure::MissingBoneAnchor { bone } => (
                    GarmentFitStatus::RequiresSculpt,
                    format!("missing_bone_anchor:{bone}"),
                ),
                FitFailure::InvalidSlot { reason, .. } => {
                    if reason.contains("rig_profile") {
                        (
                            GarmentFitStatus::IntentionalExclusion,
                            "rig_profile_not_allowed".to_string(),
                        )
                    } else {
                        (GarmentFitStatus::Unverified, format!("invalid_slot:{reason}"))
                    }
                }
            };

            let occlusion_proof = BodyOcclusionReport {
                raw_diagnostic: raw_diagnostic.clone(),
                post_fit_overlap_cells: raw_diagnostic.raw_overlap_cells,
                post_fit_min_clearance_m: -raw_diagnostic.raw_max_penetration_m,
                surface_masks: classify_body_surface(cage, morphology),
                species_feature_guards: cage
                    .protected_organs
                    .iter()
                    .chain(morphology.extra_organs.iter())
                    .map(|o| format!("{}:{:?}", o.id, o.kind))
                    .collect(),
                joint_dynamic_guards: Vec::new(),
                proved_hidden_regions: BTreeSet::new(),
                rejected_occlusion_regions: BTreeMap::new(),
                region_proofs: Vec::new(),
                verified_poses: Vec::new(),
                total_exposed_seam_holes: 0,
                zero_seam_holes_proved: false,
            };

            let digest = compute_verdict_digest(
                &garment.id,
                &cage.race_id,
                status,
                Some(&reason),
                &raw_diagnostic,
                &BTreeMap::new(),
                &occlusion_proof,
            );
            GarmentFitVerdict {
                garment_id: garment.id.clone(),
                race_id: cage.race_id.clone(),
                status,
                reason: Some(reason),
                raw_diagnostic,
                bone_transforms: BTreeMap::new(),
                occlusion_proof,
                layered_verification: None,
                failure: Some(failure),
                deterministic_digest: digest,
            }
        }
        Ok(fitted) => {
            let occlusion_proof = evaluate_body_occlusion(
                garment,
                &fitted,
                cage,
                morphology,
                &JointPoseKind::ALL_10,
            );

            let stacked_layers: BTreeSet<EquipmentLayer> = fitted
                .bone_transforms
                .values()
                .flat_map(|xf| xf.stacked_over_layers.iter().copied())
                .collect();

            let layered_verification = if !stacked_layers.is_empty() {
                let min_gap = fitted
                    .min_inter_layer_gap_m
                    .unwrap_or(MIN_INTER_LAYER_GAP_M);
                let collisions = usize::from(min_gap < MIN_INTER_LAYER_GAP_M);
                Some(LayeredFitProof {
                    layer: garment.layer,
                    stacked_over_layers: stacked_layers.into_iter().collect(),
                    min_inter_layer_gap_m: min_gap,
                    inter_layer_collisions: collisions,
                    verified_poses: occlusion_proof.verified_poses.clone(),
                })
            } else {
                None
            };

            let (status, reason) = if fitted.post_fit_overlap_cells > 0
                || fitted.post_fit_below_sole_cells > 0
            {
                (
                    GarmentFitStatus::RequiresSculpt,
                    Some("residual_post_fit_intersection".to_string()),
                )
            } else if !occlusion_proof.zero_seam_holes_proved {
                (
                    GarmentFitStatus::Unverified,
                    Some("occlusion_seam_hole_unproved".to_string()),
                )
            } else if let Some(ref layered) = layered_verification {
                if layered.inter_layer_collisions == 0 {
                    (GarmentFitStatus::VerifiedLayeredFit, None)
                } else {
                    (
                        GarmentFitStatus::RequiresSculpt,
                        Some("inter_layer_clearance_violation".to_string()),
                    )
                }
            } else if !fitted.uses_non_uniform_bone_local_fit
                && fitted.raw_diagnostic.raw_overlap_cells == 0
                && fitted.raw_diagnostic.raw_below_sole_cells == 0
            {
                (GarmentFitStatus::NativeFit, None)
            } else {
                (GarmentFitStatus::AdaptedFit, None)
            };

            let digest = compute_verdict_digest(
                &garment.id,
                &cage.race_id,
                status,
                reason.as_deref(),
                &fitted.raw_diagnostic,
                &fitted.bone_transforms,
                &occlusion_proof,
            );

            GarmentFitVerdict {
                garment_id: garment.id.clone(),
                race_id: cage.race_id.clone(),
                status,
                reason,
                raw_diagnostic: fitted.raw_diagnostic,
                bone_transforms: fitted.bone_transforms,
                occlusion_proof,
                layered_verification,
                failure: None,
                deterministic_digest: digest,
            }
        }
    }
}
