//! M3-01 4-Layer Body-Cage & Bone-Local Garment Fitter.
//!
//! Resolves cross-species neutral-body intersections without uniform whole-garment
//! scaling or dishonest clipping:
//! - Layer 1 (`body_cage`): anatomical landmarks, per-bone cages, and protected species organs.
//! - Layer 2 (`bone_local_fit`): per-bone radial/longitudinal `fit_garment` with layer stacking.
//! - Layer 3 (`body_occlusion`): 4-mask surface classification & strict zero-seam-hole proof.
//! - Layer 4 (`status`): frozen 6-state verdict enum & deterministic proof payload.

pub mod body_cage;
pub mod body_occlusion;
pub mod bone_local_fit;
pub mod status;

pub use body_cage::{
    ellipse_circumference_m, point_to_segment_distance_m, AnatomicalLandmarks, BodyCage,
    BoneCageSegment, GarmentSlot, ProtectedOrganKind, ProtectedOrganRegion, SpeciesCagePreset,
    VOXEL_SIZE_M,
};
pub use body_occlusion::{
    classify_body_surface, evaluate_body_occlusion, region_primary_bone, BodyOcclusionReport,
    JointPoseKind, OcclusionRejectionReason, RegionOcclusionProof, SurfaceMaskClass,
    SurfaceRegionClassification, ENCLOSURE_ANGULAR_SECTORS, JOINT_DYNAMIC_GUARD_MARGIN_M,
};
pub use bone_local_fit::{
    apply_morphology_to_bone, fit_garment, measure_raw_intersections, BoneLocalTransform,
    EquipmentLayer, EquippedLayerEnvelope, EquippedLayers, FitFailure, FittedGarment,
    GarmentBonePart, GarmentRigidity, GarmentTemplate, GarmentVoxelSample, Morphology,
    RawIntersectionDiagnostic, LONGITUDINAL_SCALE_MAX, LONGITUDINAL_SCALE_MIN,
    MAX_ASPECT_DISTORTION_RIGID, MAX_ASPECT_DISTORTION_SOFT, MAX_RADIAL_ANISOTROPY,
    MAX_RADIAL_PUSH_RIGID_M, MAX_RADIAL_PUSH_SOFT_M, MIN_INTER_LAYER_GAP_M,
    NEUTRAL_PENETRATION_TOLERANCE_M, RADIAL_SCALE_MAX, RADIAL_SCALE_MIN,
};
pub use status::{evaluate_garment_fit, GarmentFitStatus, GarmentFitVerdict, LayeredFitProof};
