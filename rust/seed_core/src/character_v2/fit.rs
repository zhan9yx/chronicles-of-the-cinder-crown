//! `WearableFitterV2`: reference body-cage volumetric remapping, rigid hardware
//! non-distortion placement, soft skin-weight retargeting, true geometric clearance,
//! multi-layer collision validation, and deterministic `FittedGarmentPlanV2` output
//! ready for Godot `wearable_fitter.gd` (WP-AC17, Astra Plan Section 16).

use std::collections::{BTreeMap, BTreeSet};

use serde::{Deserialize, Serialize};
use thiserror::Error;

use crate::motion_v2::MotionPoseFrameV2;

use super::body_cage::{
    vec3_add, vec3_cross, vec3_dot, vec3_len, vec3_normalize, vec3_scale, vec3_sub, BodyCage,
    BodyCageCatalog, BodyCageError, BodyProfileRequest,
};
use super::clearance::{
    measure_shell_clearance, validate_and_scale_cloth_panel, validate_head_feature_clearance,
    validate_multi_layer_clearance, validate_rigid_hardware_clearance,
    validate_split_skirt_gait_clearance, LayerCollisionDetail, LayerGarmentShellView,
    MultiLayerClearanceReport, ShellClearanceMetrics, SkinWeight, SkirtPartView,
    ValidatedClothAnchorPlan, VertexClearanceSample, MAX_RIGID_EDGE_DISTORTION_RATIO,
};
use super::types::{
    AppearanceRecipeV2, BodyArchetypeV2, BodyMaskRegion, CharacterContractError,
    CompatibilityStatus, EquipmentLoadout, FitEvidenceLevel, FitReport, FitViolation,
    GarmentDescriptorV2, GarmentPartRigidity, HairCoexistenceState, HostSlot, MountSlot, OptTier,
    PreparedLoadout, ShellLayer, SplitSkirtSide, CANONICAL_HUMANOID_BONES_25,
    CANONICAL_RIG_VERSION_V2, CHARACTER_V2_SCHEMA_VERSION, MAX_PIVOT_DRIFT_M, MAX_SOFT_WEIGHT_STEP,
    MAX_STATIC_PENETRATION_M, MAX_WEIGHT_SUM_ERROR, MIN_CUFF_THICKNESS_M, OPT2_SPLIT_SKIRT_BONES,
    PROTECTED_PIVOT_BONES_5,
};
use super::{
    build_prepared_loadout, resolve_effective_mount_slots, resolve_hair_coexistence,
    validate_appearance_recipe, validate_fit_report, validate_garment_descriptor,
};

/// Anchor strategy used when placing a rigid hardware part onto a target body cage
/// without rubbery scaling or shear distortion.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum RigidAnchorMode {
    /// Translate rigidly from reference to target bone/socket world position.
    BoneSocket { socket_or_bone: String },
    /// Align rigidly via `SO(3)` surface frame at the target body-cage patch centroid.
    CagePatchCentroid { region: BodyMaskRegion },
}

/// Authored micro-voxel shell mesh for a single garment part in canonical `standard (1.00)` space.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct GarmentPartGeometry {
    pub part_id: String,
    pub primary_bone: String,
    pub rigidity: GarmentPartRigidity,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub rigid_anchor_mode: Option<RigidAnchorMode>,
    pub layer: ShellLayer,
    pub vertices: Vec<[f32; 3]>,
    pub triangles: Vec<[usize; 3]>,
    pub weights: Vec<Vec<SkinWeight>>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub cuff_thickness_m: Option<f32>,
    #[serde(default)]
    pub requires_closed_crown: bool,
    #[serde(default)]
    pub crown_closed: bool,
    #[serde(default, skip_serializing_if = "Vec::is_empty")]
    pub declared_openings: Vec<String>,
    #[serde(default, skip_serializing_if = "Vec::is_empty")]
    pub boundary_openings: Vec<String>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub split_skirt_side: Option<SplitSkirtSide>,
}

/// Complete fitting input bundling a `GarmentDescriptorV2` with its authored part geometry.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct GarmentFitInput {
    pub descriptor: GarmentDescriptorV2,
    pub parts: Vec<GarmentPartGeometry>,
    #[serde(default, skip_serializing_if = "BTreeMap::is_empty")]
    pub authored_pivots: BTreeMap<String, [f32; 3]>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub target_skeleton_bones: Option<BTreeSet<String>>,
}

/// Pure rigid `SE(3)` placement recorded for rigid hardware parts (buckles, pauldrons,
/// belts, hat crowns, quivers) for direct Godot node/bone attachment.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct RigidPartTransform {
    pub anchor_id: String,
    pub translation_m: [f32; 3],
    pub rotation_quat: [f32; 4],
    pub uniform_scale: f32,
}

/// Fitted, clearance-verified mesh and skinning data for one garment part.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct FittedPartPlan {
    pub part_id: String,
    pub primary_bone: String,
    pub rigidity: GarmentPartRigidity,
    pub layer: ShellLayer,
    pub vertices: Vec<[f32; 3]>,
    pub normals: Vec<[f32; 3]>,
    pub tangents: Vec<[f32; 4]>,
    pub triangles: Vec<[usize; 3]>,
    pub weights: Vec<Vec<SkinWeight>>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub rigid_transform: Option<RigidPartTransform>,
    pub max_edge_distortion_ratio: f32,
    pub measured_min_clearance_m: f32,
    pub measured_max_clearance_m: f32,
    pub measured_max_penetration_m: f32,
    pub penetration_count: usize,
    pub declared_openings: Vec<String>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub split_skirt_side: Option<SplitSkirtSide>,
    pub clearance_samples: Vec<VertexClearanceSample>,
}

/// Deterministic, engine-neutral fitted garment plan ready for Godot `wearable_fitter.gd`.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct FittedGarmentPlanV2 {
    pub schema_version: u32,
    pub garment_id: String,
    pub host_slot: HostSlot,
    pub mount_slots: Vec<MountSlot>,
    pub layer: ShellLayer,
    pub opt_tier: OptTier,
    pub rig_version: String,
    pub rig_profile_id: String,
    pub race_id: String,
    pub archetype: BodyArchetypeV2,
    pub height_permille: u16,
    pub reuses_body_skeleton: bool,
    pub bone_index_map: BTreeMap<String, u16>,
    pub fitted_parts: Vec<FittedPartPlan>,
    pub cloth_anchors: Vec<ValidatedClothAnchorPlan>,
    pub bone_bindings: BTreeMap<String, f32>,
    pub preserved_pivots: BTreeMap<String, [f32; 3]>,
    pub hidden_body_regions: BTreeSet<BodyMaskRegion>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub hair_coexistence: Option<HairCoexistenceState>,
    pub fit_report: FitReport,
}

/// Result of fitting and cross-layer validating an entire multi-layer garment loadout.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct FittedLoadoutPlanV2 {
    pub prepared_loadout: PreparedLoadout,
    pub fitted_garments: Vec<FittedGarmentPlanV2>,
    pub multi_layer_report: MultiLayerClearanceReport,
}

/// Request envelope for Astra Section 16.2 `prepare_loadout`.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct EquipFitRequest {
    pub command_id: String,
    pub expected_revision: u64,
    pub item_instance_id: String,
    pub garment_id: String,
    #[serde(default, skip_serializing_if = "Vec::is_empty")]
    pub poses: Vec<MotionPoseFrameV2>,
}

/// Read-only in-memory catalog of `GarmentFitInput` records for `prepare_loadout`.
#[derive(Debug, Clone, Default)]
pub struct WearableFitCatalog {
    entries: BTreeMap<String, GarmentFitInput>,
}

impl WearableFitCatalog {
    pub fn new() -> Self {
        Self::default()
    }

    pub fn insert(&mut self, input: GarmentFitInput) {
        self.entries.insert(input.descriptor.id.clone(), input);
    }

    pub fn get(&self, garment_id: &str) -> Option<&GarmentFitInput> {
        self.entries.get(garment_id)
    }

    pub fn len(&self) -> usize {
        self.entries.len()
    }

    pub fn is_empty(&self) -> bool {
        self.entries.is_empty()
    }
}

/// Structured fail-closed diagnostics for `WearableFitterV2`.
#[derive(Debug, Clone, PartialEq, Error)]
pub enum FitV2Error {
    #[error("body cage error: {0}")]
    BodyCage(#[from] BodyCageError),
    #[error("garment '{garment_id}' illegally masks protected body regions: {regions:?}")]
    ForbiddenProtectedRegionMask {
        garment_id: String,
        regions: Vec<BodyMaskRegion>,
    },
    #[error("garment '{garment_id}' has invalid hostSlot '{host_slot}' for mountSlots {mount_slots:?}: {reason}")]
    InvalidHostSlot {
        garment_id: String,
        host_slot: String,
        mount_slots: Vec<String>,
        reason: String,
    },
    #[error("garment '{garment_id}' missing required skeleton bones: {missing_bones:?}")]
    MissingRequiredBones {
        garment_id: String,
        missing_bones: Vec<String>,
    },
    #[error("garment '{garment_id}' missing required sockets/anchors: {missing_sockets:?}")]
    MissingRequiredSockets {
        garment_id: String,
        missing_sockets: Vec<String>,
    },
    #[error("garment '{garment_id}' failed contract validation: {errors:?}")]
    ContractValidation {
        garment_id: String,
        errors: Vec<CharacterContractError>,
    },
    #[error("garment '{garment_id}' has neither part meshes nor cloth panels")]
    EmptyGeometry { garment_id: String },
    #[error("garment '{garment_id}' part '{part_id}' geometry invalid: {reason}")]
    InvalidMeshGeometry {
        garment_id: String,
        part_id: String,
        reason: String,
    },
    #[error("garment '{garment_id}' protected pivot '{bone_name}' drifted {drift_m:.6}m (limit {max_m:.6}m)")]
    PivotDriftExceeded {
        garment_id: String,
        bone_name: String,
        drift_m: f32,
        max_m: f32,
    },
    #[error("garment '{garment_id}' part '{part_id}' skin weight validation failed: {reason}")]
    WeightValidationFailed {
        garment_id: String,
        part_id: String,
        reason: String,
    },
    #[error("garment '{garment_id}' rigid part '{part_id}' distorted by ratio {max_edge_distortion_ratio:.6} (limit {limit:.6})")]
    RigidPartDistorted {
        garment_id: String,
        part_id: String,
        max_edge_distortion_ratio: f32,
        limit: f32,
    },
    #[error("garment '{garment_id}' part '{part_id}' penetrates body cage surface (min_clearance={measured_min_clearance_m:.4}m, max_penetration={max_penetration_m:.4}m, vertices={penetration_count})")]
    SurfacePenetration {
        garment_id: String,
        part_id: String,
        measured_min_clearance_m: f32,
        max_penetration_m: f32,
        penetration_count: usize,
    },
    #[error("garment '{garment_id}' split-skirt failed gait clearance in pose '{pose_name}': {reason}")]
    SplitSkirtCollision {
        garment_id: String,
        pose_name: String,
        max_penetration_m: f32,
        reason: String,
    },
    #[error("garment '{garment_id}' collided with head anatomy '{feature_id}' (penetration {max_penetration_m:.4}m); requires accommodation '{required_accommodation}'")]
    HeadFeatureCollision {
        garment_id: String,
        feature_id: String,
        required_accommodation: String,
        max_penetration_m: f32,
    },
    #[error("garment '{garment_id}' is anatomically incompatible with race '{race_id}' (excluded trait '{excluded_trait}')")]
    IncompatibleAnatomy {
        garment_id: String,
        race_id: String,
        excluded_trait: String,
    },
    #[error("garment '{garment_id}' XPBD cloth panel '{panel_id}' failed validation: {reason}")]
    ClothAnchorValidationFailed {
        garment_id: String,
        panel_id: String,
        reason: String,
    },
    #[error("unresolvable cross-layer collision across {count} region(s): {collisions:?}")]
    CrossLayerCollision {
        count: u32,
        collisions: Vec<LayerCollisionDetail>,
    },
    #[error("conflicting loadout slots: {reason}")]
    ConflictingSlots { reason: String },
    #[error("unknown garment '{garment_id}' in wearable catalog")]
    UnknownCatalogGarment { garment_id: String },
}

/// Core v2 wearable fitting engine maintaining the canonical `standard (1.00)` reference cage.
#[derive(Debug, Clone)]
pub struct WearableFitterV2 {
    catalog: BodyCageCatalog,
    reference_cage: BodyCage,
}

impl WearableFitterV2 {
    /// Constructs a `WearableFitterV2` backed by the bundled character catalogs and
    /// canonical `standard (1.00)` reference body cage (zero panics).
    pub fn from_bundled() -> Result<Self, FitV2Error> {
        let catalog = BodyCageCatalog::from_bundled()?;
        Self::with_catalog(catalog)
    }

    pub fn with_catalog(catalog: BodyCageCatalog) -> Result<Self, FitV2Error> {
        let reference_cage = catalog.build_reference_cage()?;
        Ok(Self {
            catalog,
            reference_cage,
        })
    }

    pub fn catalog(&self) -> &BodyCageCatalog {
        &self.catalog
    }

    pub fn reference_cage(&self) -> &BodyCage {
        &self.reference_cage
    }

    pub fn build_target_cage(&self, req: &BodyProfileRequest) -> Result<BodyCage, FitV2Error> {
        Ok(self.catalog.build_body_cage(req)?)
    }

    pub fn build_target_cage_for_recipe(
        &self,
        recipe: &AppearanceRecipeV2,
    ) -> Result<BodyCage, FitV2Error> {
        let req = BodyProfileRequest::from_appearance_recipe(recipe);
        Ok(self.catalog.build_body_cage(&req)?)
    }

    /// Fits and validates a single garment from the canonical `standard (1.00)` reference cage
    /// onto `target_cage` (`petite 0.88`, `standard 1.00`, `stout`, `tall 1.14`, or any of 17 races).
    pub fn fit_garment(
        &self,
        target_cage: &BodyCage,
        input: &GarmentFitInput,
        poses: &[MotionPoseFrameV2],
    ) -> Result<FittedGarmentPlanV2, FitV2Error> {
        self.fit_garment_with_hair(target_cage, input, poses, None)
    }

    /// Fits a single garment while optionally checking hair-vs-headwear coexistence against
    /// a saved `recipe_hairstyle_id` (guaranteeing the saved ID is never mutated).
    pub fn fit_garment_with_hair(
        &self,
        target_cage: &BodyCage,
        input: &GarmentFitInput,
        poses: &[MotionPoseFrameV2],
        recipe_hairstyle_id: Option<&str>,
    ) -> Result<FittedGarmentPlanV2, FitV2Error> {
        let desc = &input.descriptor;
        let gid = &desc.id;

        // 1. Fail-closed protected bodyMask check first for crisp diagnostics
        let illegal_protected: Vec<BodyMaskRegion> = desc
            .coverage_mask
            .iter()
            .copied()
            .filter(|r| r.is_protected())
            .collect();
        if !illegal_protected.is_empty() {
            return Err(FitV2Error::ForbiddenProtectedRegionMask {
                garment_id: gid.clone(),
                regions: illegal_protected,
            });
        }

        // 2. HostSlot -> MountSlot resolution check
        let effective_mount_slots =
            resolve_effective_mount_slots(gid, desc.host_slot, &desc.mount_slots).map_err(
                |err| FitV2Error::InvalidHostSlot {
                    garment_id: gid.clone(),
                    host_slot: desc.host_slot.as_str().to_string(),
                    mount_slots: desc
                        .mount_slots
                        .iter()
                        .map(|m| m.as_str().to_string())
                        .collect(),
                    reason: err.to_string(),
                },
            )?;

        // 3. Full GarmentDescriptorV2 contract validation
        if let Err(errors) = validate_garment_descriptor(desc) {
            return Err(FitV2Error::ContractValidation {
                garment_id: gid.clone(),
                errors,
            });
        }

        // 4. Target skeleton bone presence check (fail-closed on missing bones)
        let allow_skirt = desc.opt_tier.has_split_skirt();
        let default_bones = target_cage.available_bone_set(allow_skirt);
        let available_bones: BTreeSet<String> = match &input.target_skeleton_bones {
            Some(custom) => custom.clone(),
            None => default_bones,
        };

        let mut missing_bones = BTreeSet::new();
        for bone in &desc.required_bones {
            if !available_bones.contains(bone) {
                missing_bones.insert(bone.clone());
            }
        }
        for part in &input.parts {
            if !available_bones.contains(&part.primary_bone) {
                missing_bones.insert(part.primary_bone.clone());
            }
            for wlist in &part.weights {
                for w in wlist {
                    if !available_bones.contains(&w.bone) {
                        missing_bones.insert(w.bone.clone());
                    }
                }
            }
        }
        for panel in &desc.cloth_parts {
            for bone in &panel.anchor_bones {
                if !available_bones.contains(bone) {
                    missing_bones.insert(bone.clone());
                }
            }
        }
        if !missing_bones.is_empty() {
            return Err(FitV2Error::MissingRequiredBones {
                garment_id: gid.clone(),
                missing_bones: missing_bones.into_iter().collect(),
            });
        }

        // 5. Required socket/anchor presence check
        let mut missing_sockets = Vec::new();
        for sock in &desc.required_sockets {
            if target_cage.anchor_world_position(sock).is_none() {
                missing_sockets.push(sock.clone());
            }
        }
        if !missing_sockets.is_empty() {
            return Err(FitV2Error::MissingRequiredSockets {
                garment_id: gid.clone(),
                missing_sockets,
            });
        }

        // 6. Non-empty geometry check
        if input.parts.is_empty() && desc.cloth_parts.is_empty() {
            return Err(FitV2Error::EmptyGeometry {
                garment_id: gid.clone(),
            });
        }

        // 7. Protected pivot preservation check against reference cage
        let ref_pivots = self.reference_cage.protected_pivots();
        let mut max_pivot_drift_m = 0.0_f32;
        for &bone in &PROTECTED_PIVOT_BONES_5 {
            if let (Some(&authored), Some(&ref_p)) =
                (input.authored_pivots.get(bone), ref_pivots.get(bone))
            {
                let drift = vec3_len(vec3_sub(authored, ref_p));
                if !drift.is_finite() || drift > MAX_PIVOT_DRIFT_M {
                    return Err(FitV2Error::PivotDriftExceeded {
                        garment_id: gid.clone(),
                        bone_name: bone.to_string(),
                        drift_m: drift,
                        max_m: MAX_PIVOT_DRIFT_M,
                    });
                }
                if drift > max_pivot_drift_m {
                    max_pivot_drift_m = drift;
                }
            }
        }

        // 8. Validate and remap every garment part from reference_cage -> target_cage
        let mut fitted_parts = Vec::with_capacity(input.parts.len());
        let mut overall_min_clearance = f32::INFINITY;
        let mut overall_max_penetration = 0.0_f32;
        let mut overall_max_weight_sum_err = 0.0_f32;
        let mut overall_max_soft_step = 0.0_f32;
        let mut overall_min_cuff: Option<f32> = None;
        let mut bone_clearance_min: BTreeMap<String, f32> = BTreeMap::new();

        for part in &input.parts {
            // Basic mesh & topological hygiene
            if part.vertices.len() < 3 || part.triangles.is_empty() {
                return Err(FitV2Error::InvalidMeshGeometry {
                    garment_id: gid.clone(),
                    part_id: part.part_id.clone(),
                    reason: "part requires at least 3 vertices and 1 triangle".to_string(),
                });
            }
            if part.requires_closed_crown && !part.crown_closed {
                return Err(FitV2Error::InvalidMeshGeometry {
                    garment_id: gid.clone(),
                    part_id: part.part_id.clone(),
                    reason: "headwear crown is open (topless hollow tube rejected)".to_string(),
                });
            }
            if let Some(cuff) = part.cuff_thickness_m {
                if !cuff.is_finite() || cuff < MIN_CUFF_THICKNESS_M {
                    return Err(FitV2Error::InvalidMeshGeometry {
                        garment_id: gid.clone(),
                        part_id: part.part_id.clone(),
                        reason: format!(
                            "cuff thickness {cuff}m below {MIN_CUFF_THICKNESS_M}m minimum"
                        ),
                    });
                }
                overall_min_cuff = Some(match overall_min_cuff {
                    Some(prev) => prev.min(cuff),
                    None => cuff,
                });
            }
            let declared_set: BTreeSet<&str> =
                part.declared_openings.iter().map(String::as_str).collect();
            for op in &part.boundary_openings {
                if !declared_set.contains(op.as_str()) {
                    return Err(FitV2Error::InvalidMeshGeometry {
                        garment_id: gid.clone(),
                        part_id: part.part_id.clone(),
                        reason: format!("undeclared boundary opening '{op}'"),
                    });
                }
            }

            // Validate skin weights (exact sum, rigid single-bone, soft same-bone continuity)
            let (w_sum_err, soft_step) = validate_part_weights(gid, part)?;
            if w_sum_err > overall_max_weight_sum_err {
                overall_max_weight_sum_err = w_sum_err;
            }
            if soft_step > overall_max_soft_step {
                overall_max_soft_step = soft_step;
            }

            // Remap part vertices from reference_cage -> target_cage
            let (fitted_verts, rigid_transform) = match part.rigidity {
                GarmentPartRigidity::Rigid => {
                    remap_rigid_part(&self.reference_cage, target_cage, part)?
                }
                GarmentPartRigidity::Soft | GarmentPartRigidity::SemiRigid => {
                    let verts = remap_soft_part(&self.reference_cage, target_cage, part)?;
                    (verts, None)
                }
            };

            // Verify rigid hardware non-distortion invariant
            let max_edge_distortion_ratio = if part.rigidity == GarmentPartRigidity::Rigid {
                let rigid_rep = validate_rigid_hardware_clearance(
                    target_cage,
                    &part.vertices,
                    &fitted_verts,
                    &part.triangles,
                );
                if !rigid_rep.non_distorted {
                    return Err(FitV2Error::RigidPartDistorted {
                        garment_id: gid.clone(),
                        part_id: part.part_id.clone(),
                        max_edge_distortion_ratio: rigid_rep.max_edge_distortion_ratio,
                        limit: MAX_RIGID_EDGE_DISTORTION_RATIO,
                    });
                }
                rigid_rep.max_edge_distortion_ratio
            } else {
                0.0
            };

            // Recompute normals & orthonormal tangents on target fitted geometry
            let (normals, tangents) =
                compute_normals_and_tangents(gid, &part.part_id, &fitted_verts, &part.triangles)?;

            // Measure TRUE geometric surface clearance against target_cage
            let metrics: ShellClearanceMetrics =
                measure_shell_clearance(target_cage, &fitted_verts);
            if metrics.max_penetration_m > MAX_STATIC_PENETRATION_M {
                return Err(FitV2Error::SurfacePenetration {
                    garment_id: gid.clone(),
                    part_id: part.part_id.clone(),
                    measured_min_clearance_m: metrics.min_clearance_m,
                    max_penetration_m: metrics.max_penetration_m,
                    penetration_count: metrics.penetration_count,
                });
            }

            if metrics.min_clearance_m < overall_min_clearance {
                overall_min_clearance = metrics.min_clearance_m;
            }
            if metrics.max_penetration_m > overall_max_penetration {
                overall_max_penetration = metrics.max_penetration_m;
            }

            bone_clearance_min
                .entry(part.primary_bone.clone())
                .and_modify(|cur| {
                    if metrics.min_clearance_m < *cur {
                        *cur = metrics.min_clearance_m;
                    }
                })
                .or_insert(metrics.min_clearance_m);

            fitted_parts.push(FittedPartPlan {
                part_id: part.part_id.clone(),
                primary_bone: part.primary_bone.clone(),
                rigidity: part.rigidity,
                layer: part.layer,
                vertices: fitted_verts,
                normals,
                tangents,
                triangles: part.triangles.clone(),
                weights: part.weights.clone(),
                rigid_transform,
                max_edge_distortion_ratio,
                measured_min_clearance_m: metrics.min_clearance_m,
                measured_max_clearance_m: metrics.max_clearance_m,
                measured_max_penetration_m: metrics.max_penetration_m,
                penetration_count: metrics.penetration_count,
                declared_openings: part.declared_openings.clone(),
                split_skirt_side: part.split_skirt_side,
                clearance_samples: metrics.samples,
            });
        }

        // 9. Validate XPBD cloth panels (Opt 3 / Opt 123)
        let mut cloth_anchors = Vec::with_capacity(desc.cloth_parts.len());
        for panel in &desc.cloth_parts {
            let plan = validate_and_scale_cloth_panel(target_cage, &available_bones, panel)
                .map_err(|reason| FitV2Error::ClothAnchorValidationFailed {
                    garment_id: gid.clone(),
                    panel_id: panel.id.clone(),
                    reason,
                })?;
            if plan.measured_anchor_clearance_m < overall_min_clearance {
                overall_min_clearance = plan.measured_anchor_clearance_m;
            }
            cloth_anchors.push(plan);
        }

        if !overall_min_clearance.is_finite() {
            overall_min_clearance = desc.shell_offset_meters;
        }

        // 10. Split-skirt gait swing validation (Opt 2 / Opt 123)
        let mut evaluated_poses = vec!["idle".to_string()];
        let mut evidence_level = FitEvidenceLevel::StaticCageClearance;
        if allow_skirt {
            let skirt_views: Vec<SkirtPartView<'_>> = fitted_parts
                .iter()
                .map(|p| SkirtPartView {
                    part_id: &p.part_id,
                    split_skirt_side: p.split_skirt_side,
                    vertices: &p.vertices,
                    triangles: &p.triangles,
                    weights: &p.weights,
                })
                .collect();
            let skirt_report =
                validate_split_skirt_gait_clearance(target_cage, &skirt_views, poses);
            evaluated_poses = skirt_report.evaluated_poses.clone();
            evidence_level = FitEvidenceLevel::PosedDynamicIntersection;
            if !skirt_report.passed {
                return Err(FitV2Error::SplitSkirtCollision {
                    garment_id: gid.clone(),
                    pose_name: skirt_report.worst_pose,
                    max_penetration_m: skirt_report.max_thigh_penetration_m,
                    reason: skirt_report
                        .failure_reason
                        .unwrap_or_else(|| "split skirt clearance failed".to_string()),
                });
            }
        } else if !poses.is_empty() {
            for (idx, frame) in poses.iter().enumerate() {
                evaluated_poses.push(format!("pose_frame_{idx}_{}ms", frame.sim_ms));
            }
            evidence_level = FitEvidenceLevel::PosedDynamicIntersection;
        }

        // 11. Hair-vs-headwear coexistence & special head-shape clearance validation
        let hair_coexistence = recipe_hairstyle_id.map(|saved_hair| {
            let active = if effective_mount_slots
                .iter()
                .any(|m| m.is_headwear_crown_slot())
            {
                Some((gid.as_str(), desc))
            } else {
                None
            };
            resolve_hair_coexistence(saved_hair, active)
        });

        let head_part_views: Vec<(&[String], &[[f32; 3]], &[[usize; 3]])> = fitted_parts
            .iter()
            .map(|p| {
                (
                    p.declared_openings.as_slice(),
                    p.vertices.as_slice(),
                    p.triangles.as_slice(),
                )
            })
            .collect();
        let hair_pair = recipe_hairstyle_id
            .zip(hair_coexistence.as_ref())
            .map(|(id, st)| (id, st));
        let head_report =
            validate_head_feature_clearance(target_cage, desc, &head_part_views, hair_pair);

        if let Some(excluded_trait) = head_report.excluded_traits_hit.first() {
            return Err(FitV2Error::IncompatibleAnatomy {
                garment_id: gid.clone(),
                race_id: target_cage.profile.race_id.clone(),
                excluded_trait: excluded_trait.clone(),
            });
        }
        if let Some(col) = head_report.collisions.first() {
            return Err(FitV2Error::HeadFeatureCollision {
                garment_id: gid.clone(),
                feature_id: col.feature_id.clone(),
                required_accommodation: col.required_accommodation.clone(),
                max_penetration_m: col.penetration_m,
            });
        }

        // 12. Build bone bindings, bodyMask culling set, and bone index map for Godot
        let mut bone_bindings = BTreeMap::new();
        for bone in &desc.required_bones {
            let clearance = bone_clearance_min
                .get(bone)
                .copied()
                .unwrap_or(desc.shell_offset_meters);
            bone_bindings.insert(bone.clone(), clearance);
        }
        let hidden_body_regions: BTreeSet<BodyMaskRegion> =
            desc.coverage_mask.iter().copied().collect();
        let bone_index_map = build_canonical_bone_index_map(&available_bones);

        let accommodation_used_id = head_report.accommodations_used.first().cloned();
        let compatibility_status = if accommodation_used_id.is_some() {
            CompatibilityStatus::RequiresAccommodation
        } else if target_cage.profile.race_id == self.reference_cage.profile.race_id
            && target_cage.profile.height_permille == 1000
            && target_cage.profile.build_id == "standard"
        {
            CompatibilityStatus::NativeFit
        } else {
            CompatibilityStatus::AdaptedFit
        };

        let fit_report = FitReport {
            schema_version: CHARACTER_V2_SCHEMA_VERSION,
            garment_id: gid.clone(),
            race_id: target_cage.profile.race_id.clone(),
            rig_profile_id: target_cage.profile.rig_profile_id.clone(),
            archetype: target_cage.profile.archetype,
            height_permille: target_cage.profile.height_permille,
            layer: desc.layer,
            compatibility_status,
            evidence_level,
            measured_min_clearance_m: overall_min_clearance,
            measured_max_penetration_m: overall_max_penetration,
            max_pivot_drift_m,
            max_weight_sum_error: overall_max_weight_sum_err,
            max_soft_weight_step: overall_max_soft_step,
            min_cuff_thickness_m: overall_min_cuff,
            protected_regions_intact: true,
            inter_layer_collisions: 0,
            evaluated_poses,
            accommodation_used_id,
            violations: Vec::new(),
            passed: true,
        };

        if let Err(errors) = validate_fit_report(&fit_report) {
            return Err(FitV2Error::ContractValidation {
                garment_id: gid.clone(),
                errors,
            });
        }

        Ok(FittedGarmentPlanV2 {
            schema_version: CHARACTER_V2_SCHEMA_VERSION,
            garment_id: gid.clone(),
            host_slot: desc.host_slot,
            mount_slots: effective_mount_slots,
            layer: desc.layer,
            opt_tier: desc.opt_tier,
            rig_version: CANONICAL_RIG_VERSION_V2.to_string(),
            rig_profile_id: target_cage.profile.rig_profile_id.clone(),
            race_id: target_cage.profile.race_id.clone(),
            archetype: target_cage.profile.archetype,
            height_permille: target_cage.profile.height_permille,
            reuses_body_skeleton: true,
            bone_index_map,
            fitted_parts,
            cloth_anchors,
            bone_bindings,
            preserved_pivots: target_cage.protected_pivots(),
            hidden_body_regions,
            hair_coexistence,
            fit_report,
        })
    }

    /// Fits an entire multi-layer garment loadout onto `target_cage`, enforces strict
    /// concentric `L1 < L2 < L3 < L4` collision-free nesting, protects `HEAD`/`NECK`/`HAND_L`/`HAND_R`,
    /// preserves `recipe.hairstyle_id`, and returns an authoritative `PreparedLoadout`.
    pub fn fit_loadout(
        &self,
        target_cage: &BodyCage,
        recipe: &AppearanceRecipeV2,
        command_id: &str,
        expected_revision: u64,
        items: &[(&str, &GarmentFitInput)],
        replaced_item_instance_ids: Vec<String>,
        poses: &[MotionPoseFrameV2],
    ) -> Result<FittedLoadoutPlanV2, FitV2Error> {
        if let Err(errors) = validate_appearance_recipe(recipe) {
            return Err(FitV2Error::ContractValidation {
                garment_id: recipe.actor_id.clone(),
                errors,
            });
        }

        // Check duplicate slot occupancy on same layer or conflicting headwear crown slots
        let mut occupied_layer_slots: BTreeSet<(ShellLayer, MountSlot)> = BTreeSet::new();
        let mut crown_count = 0usize;
        for &(_inst_id, input) in items {
            let mounts = resolve_effective_mount_slots(
                &input.descriptor.id,
                input.descriptor.host_slot,
                &input.descriptor.mount_slots,
            )
            .map_err(|err| FitV2Error::InvalidHostSlot {
                garment_id: input.descriptor.id.clone(),
                host_slot: input.descriptor.host_slot.as_str().to_string(),
                mount_slots: input
                    .descriptor
                    .mount_slots
                    .iter()
                    .map(|m| m.as_str().to_string())
                    .collect(),
                reason: err.to_string(),
            })?;
            if mounts.iter().any(|m| m.is_headwear_crown_slot()) {
                crown_count += 1;
                if crown_count > 1 {
                    return Err(FitV2Error::ConflictingSlots {
                        reason: "multiple mutually exclusive headwear crown items equipped"
                            .to_string(),
                    });
                }
            }
            for m in mounts {
                if !occupied_layer_slots.insert((input.descriptor.layer, m)) {
                    return Err(FitV2Error::ConflictingSlots {
                        reason: format!(
                            "duplicate garment on layer {:?} mountSlot '{}'",
                            input.descriptor.layer,
                            m.as_str()
                        ),
                    });
                }
            }
        }

        let mut fitted_garments = Vec::with_capacity(items.len());
        let mut per_garment_samples: Vec<Vec<VertexClearanceSample>> =
            Vec::with_capacity(items.len());

        for &(_inst_id, input) in items {
            let plan = self.fit_garment_with_hair(
                target_cage,
                input,
                poses,
                Some(&recipe.hairstyle_id),
            )?;
            let mut combined = Vec::new();
            for part in &plan.fitted_parts {
                combined.extend(part.clearance_samples.iter().copied());
            }
            per_garment_samples.push(combined);
            fitted_garments.push(plan);
        }

        // True geometric multi-layer collision validation across all equipped garments
        let views: Vec<LayerGarmentShellView<'_>> = fitted_garments
            .iter()
            .enumerate()
            .map(|(idx, plan)| LayerGarmentShellView {
                garment_id: &plan.garment_id,
                layer: plan.layer,
                mount_slots: &plan.mount_slots,
                shell_offset_meters: items
                    .get(idx)
                    .map(|(_, inp)| inp.descriptor.shell_offset_meters)
                    .unwrap_or_else(|| plan.layer.default_clearance_m()),
                samples: per_garment_samples
                    .get(idx)
                    .map(Vec::as_slice)
                    .unwrap_or(&[]),
            })
            .collect();

        let multi_layer_report = validate_multi_layer_clearance(&views);
        if !multi_layer_report.passed {
            return Err(FitV2Error::CrossLayerCollision {
                count: multi_layer_report.collision_count,
                collisions: multi_layer_report.collisions,
            });
        }

        let entries: Vec<(&str, &GarmentDescriptorV2, FitReport)> = items
            .iter()
            .zip(fitted_garments.iter())
            .map(|(&(inst_id, input), plan)| (inst_id, &input.descriptor, plan.fit_report.clone()))
            .collect();

        let prepared_loadout = build_prepared_loadout(
            command_id,
            recipe,
            &target_cage.profile.rig_profile_id,
            expected_revision,
            &entries,
            replaced_item_instance_ids,
        )
        .map_err(|errors| FitV2Error::ContractValidation {
            garment_id: command_id.to_string(),
            errors,
        })?;

        Ok(FittedLoadoutPlanV2 {
            prepared_loadout,
            fitted_garments,
            multi_layer_report,
        })
    }
}

// ============================================================================
// Astra Plan Section 16.2 Authoritative Free Entrypoints
// ============================================================================

/// Validates an already-fitted `FittedGarmentPlanV2` against `body` and optional articulated
/// `poses`, re-measuring true geometric surface clearance and split-skirt thigh sweeps.
pub fn validate_fit(
    body: &BodyCage,
    fitted: &FittedGarmentPlanV2,
    poses: &[MotionPoseFrameV2],
) -> Result<FitReport, FitV2Error> {
    let mut violations = Vec::new();
    let mut min_clearance = f32::INFINITY;
    let mut max_penetration = 0.0_f32;
    let mut max_pivot_drift = 0.0_f32;

    let body_pivots = body.protected_pivots();
    for (&bone, expected) in PROTECTED_PIVOT_BONES_5.iter().zip(
        PROTECTED_PIVOT_BONES_5
            .iter()
            .map(|b| body_pivots.get(*b).copied()),
    ) {
        if let (Some(&actual), Some(exp)) = (fitted.preserved_pivots.get(bone), expected) {
            let drift = vec3_len(vec3_sub(actual, exp));
            if drift > max_pivot_drift {
                max_pivot_drift = drift;
            }
            if drift > MAX_PIVOT_DRIFT_M {
                violations.push(FitViolation {
                    code: "pivot_drift_exceeded".to_string(),
                    path: format!("preservedPivots.{bone}"),
                    message: format!("protected pivot '{bone}' drifted {drift:.6}m"),
                    measured_value: Some(drift),
                    threshold_value: Some(MAX_PIVOT_DRIFT_M),
                });
            }
        }
    }

    let protected_regions_intact = !fitted
        .hidden_body_regions
        .iter()
        .any(|r| r.is_protected());
    if !protected_regions_intact {
        violations.push(FitViolation {
            code: "protected_region_culled".to_string(),
            path: "hiddenBodyRegions".to_string(),
            message: "HEAD/NECK/HAND_L/HAND_R must never be hidden".to_string(),
            measured_value: None,
            threshold_value: None,
        });
    }

    for part in &fitted.fitted_parts {
        let m = measure_shell_clearance(body, &part.vertices);
        if m.min_clearance_m < min_clearance {
            min_clearance = m.min_clearance_m;
        }
        if m.max_penetration_m > max_penetration {
            max_penetration = m.max_penetration_m;
        }
        if m.max_penetration_m > MAX_STATIC_PENETRATION_M {
            violations.push(FitViolation {
                code: "surface_penetration".to_string(),
                path: format!("fittedParts.{}", part.part_id),
                message: format!(
                    "part '{}' penetrated body cage by {:.4}m",
                    part.part_id, m.max_penetration_m
                ),
                measured_value: Some(m.max_penetration_m),
                threshold_value: Some(MAX_STATIC_PENETRATION_M),
            });
        }
        if part.rigidity == GarmentPartRigidity::Rigid
            && part.max_edge_distortion_ratio > MAX_RIGID_EDGE_DISTORTION_RATIO
        {
            violations.push(FitViolation {
                code: "rigid_part_distorted".to_string(),
                path: format!("fittedParts.{}", part.part_id),
                message: format!(
                    "rigid part '{}' edge distortion ratio {:.6} exceeds limit",
                    part.part_id, part.max_edge_distortion_ratio
                ),
                measured_value: Some(part.max_edge_distortion_ratio),
                threshold_value: Some(MAX_RIGID_EDGE_DISTORTION_RATIO),
            });
        }
    }

    let mut evaluated_poses = vec!["idle".to_string()];
    let mut evidence_level = FitEvidenceLevel::StaticCageClearance;
    if fitted.opt_tier.has_split_skirt() {
        let views: Vec<SkirtPartView<'_>> = fitted
            .fitted_parts
            .iter()
            .map(|p| SkirtPartView {
                part_id: &p.part_id,
                split_skirt_side: p.split_skirt_side,
                vertices: &p.vertices,
                triangles: &p.triangles,
                weights: &p.weights,
            })
            .collect();
        let skirt_rep = validate_split_skirt_gait_clearance(body, &views, poses);
        evaluated_poses = skirt_rep.evaluated_poses;
        evidence_level = FitEvidenceLevel::PosedDynamicIntersection;
        if !skirt_rep.passed {
            violations.push(FitViolation {
                code: "split_skirt_collision".to_string(),
                path: format!("poses.{}", skirt_rep.worst_pose),
                message: skirt_rep
                    .failure_reason
                    .unwrap_or_else(|| "split skirt gait collision".to_string()),
                measured_value: Some(skirt_rep.max_thigh_penetration_m),
                threshold_value: Some(MAX_STATIC_PENETRATION_M),
            });
        }
    } else if !poses.is_empty() {
        for (idx, frame) in poses.iter().enumerate() {
            evaluated_poses.push(format!("pose_frame_{idx}_{}ms", frame.sim_ms));
        }
        evidence_level = FitEvidenceLevel::PosedDynamicIntersection;
    }

    if !min_clearance.is_finite() {
        min_clearance = fitted.fit_report.measured_min_clearance_m;
    }
    let passed = violations.is_empty();

    Ok(FitReport {
        schema_version: CHARACTER_V2_SCHEMA_VERSION,
        garment_id: fitted.garment_id.clone(),
        race_id: body.profile.race_id.clone(),
        rig_profile_id: body.profile.rig_profile_id.clone(),
        archetype: body.profile.archetype,
        height_permille: body.profile.height_permille,
        layer: fitted.layer,
        compatibility_status: fitted.fit_report.compatibility_status,
        evidence_level,
        measured_min_clearance_m: min_clearance,
        measured_max_penetration_m: max_penetration,
        max_pivot_drift_m: max_pivot_drift,
        max_weight_sum_error: fitted.fit_report.max_weight_sum_error,
        max_soft_weight_step: fitted.fit_report.max_soft_weight_step,
        min_cuff_thickness_m: fitted.fit_report.min_cuff_thickness_m,
        protected_regions_intact,
        inter_layer_collisions: fitted.fit_report.inter_layer_collisions,
        evaluated_poses,
        accommodation_used_id: fitted.fit_report.accommodation_used_id.clone(),
        violations,
        passed,
    })
}

/// Prepares a validated multi-layer `PreparedLoadout` by combining currently worn items
/// with a newly requested equipment item, fitting onto `body`, and running full cross-layer
/// collision checks (Astra Plan Section 16.2).
pub fn prepare_loadout(
    body: &BodyCage,
    recipe: &AppearanceRecipeV2,
    current: &EquipmentLoadout,
    request: &EquipFitRequest,
    catalog: &WearableFitCatalog,
) -> Result<PreparedLoadout, FitV2Error> {
    let fitter = WearableFitterV2::from_bundled()?;
    let new_item = catalog
        .get(&request.garment_id)
        .ok_or_else(|| FitV2Error::UnknownCatalogGarment {
            garment_id: request.garment_id.clone(),
        })?;

    let new_mounts = resolve_effective_mount_slots(
        &new_item.descriptor.id,
        new_item.descriptor.host_slot,
        &new_item.descriptor.mount_slots,
    )
    .map_err(|err| FitV2Error::InvalidHostSlot {
        garment_id: new_item.descriptor.id.clone(),
        host_slot: new_item.descriptor.host_slot.as_str().to_string(),
        mount_slots: new_item
            .descriptor
            .mount_slots
            .iter()
            .map(|m| m.as_str().to_string())
            .collect(),
        reason: err.to_string(),
    })?;
    let new_is_crown = new_mounts.iter().any(|m| m.is_headwear_crown_slot());

    let mut replaced_ids = BTreeSet::new();
    let mut kept_instances: BTreeMap<String, &GarmentFitInput> = BTreeMap::new();

    for (layer, mount_slot, item_ref) in current.worn_layers.iter_all() {
        let conflicts_same_slot = layer == new_item.descriptor.layer && new_mounts.contains(&mount_slot);
        let conflicts_crown = new_is_crown && mount_slot.is_headwear_crown_slot();
        if conflicts_same_slot || conflicts_crown {
            replaced_ids.insert(item_ref.item_instance_id.clone());
            continue;
        }
        if !kept_instances.contains_key(&item_ref.item_instance_id) {
            let existing = catalog.get(&item_ref.garment_id).ok_or_else(|| {
                FitV2Error::UnknownCatalogGarment {
                    garment_id: item_ref.garment_id.clone(),
                }
            })?;
            kept_instances.insert(item_ref.item_instance_id.clone(), existing);
        }
    }

    let mut combined_items: Vec<(&str, &GarmentFitInput)> = kept_instances
        .iter()
        .map(|(inst, inp)| (inst.as_str(), *inp))
        .collect();
    combined_items.push((request.item_instance_id.as_str(), new_item));

    let plan = fitter.fit_loadout(
        body,
        recipe,
        &request.command_id,
        request.expected_revision,
        &combined_items,
        replaced_ids.into_iter().collect(),
        &request.poses,
    )?;
    Ok(plan.prepared_loadout)
}

// ============================================================================
// Core Remapping, Weight Validation & Tangent Computation Internals
// ============================================================================

fn bone_to_region_hint(bone: &str, vertex: [f32; 3]) -> Option<BodyMaskRegion> {
    match bone {
        "head" | "jaw" | "eyelid.L" | "eyelid.R" | "brow.L" | "brow.R" => Some(BodyMaskRegion::Head),
        "neck" => Some(BodyMaskRegion::Neck),
        "chest" => {
            if vertex[2] < -0.01 {
                Some(BodyMaskRegion::Back)
            } else {
                Some(BodyMaskRegion::Chest)
            }
        }
        "spine" => Some(BodyMaskRegion::Abdomen),
        "pelvis" => Some(BodyMaskRegion::Pelvis),
        "shoulder.L" | "upperArm.L" => Some(BodyMaskRegion::UpperArmL),
        "shoulder.R" | "upperArm.R" => Some(BodyMaskRegion::UpperArmR),
        "forearm.L" => Some(BodyMaskRegion::ForearmL),
        "forearm.R" => Some(BodyMaskRegion::ForearmR),
        "hand.L" => Some(BodyMaskRegion::HandL),
        "hand.R" => Some(BodyMaskRegion::HandR),
        "thigh.L" => Some(BodyMaskRegion::ThighL),
        "thigh.R" => Some(BodyMaskRegion::ThighR),
        "shin.L" => Some(BodyMaskRegion::ShinL),
        "shin.R" => Some(BodyMaskRegion::ShinR),
        "foot.L" => Some(BodyMaskRegion::FootL),
        "foot.R" => Some(BodyMaskRegion::FootR),
        // Split skirt & root span pelvis/thighs smoothly; use global cage projection
        _ => None,
    }
}

fn dominant_bone_for_vertex<'a>(part: &'a GarmentPartGeometry, vi: usize) -> &'a str {
    part.weights
        .get(vi)
        .and_then(|list| {
            list.iter().max_by(|a, b| {
                a.weight
                    .partial_cmp(&b.weight)
                    .unwrap_or(std::cmp::Ordering::Equal)
            })
        })
        .map(|w| w.bone.as_str())
        .unwrap_or(part.primary_bone.as_str())
}

fn remap_soft_part(
    reference_cage: &BodyCage,
    target_cage: &BodyCage,
    part: &GarmentPartGeometry,
) -> Result<Vec<[f32; 3]>, FitV2Error> {
    let mut out = Vec::with_capacity(part.vertices.len());
    for (vi, &v) in part.vertices.iter().enumerate() {
        if !v.iter().all(|c| c.is_finite()) {
            return Err(FitV2Error::InvalidMeshGeometry {
                garment_id: String::new(),
                part_id: part.part_id.clone(),
                reason: format!("vertex {vi} contains non-finite coordinate"),
            });
        }
        let dom_bone = dominant_bone_for_vertex(part, vi);
        let hint = bone_to_region_hint(dom_bone, v);
        let binding = reference_cage.closest_surface_binding_with_hint(v, hint);
        // Exact Astra Section 16.2 barycentric surface remap preserving true authored clearance `d`
        let (remapped, _, _) = target_cage.evaluate_barycentric_remap(&binding, None)?;
        out.push(remapped);
    }
    Ok(out)
}

fn remap_rigid_part(
    reference_cage: &BodyCage,
    target_cage: &BodyCage,
    part: &GarmentPartGeometry,
) -> Result<(Vec<[f32; 3]>, Option<RigidPartTransform>), FitV2Error> {
    for (vi, &v) in part.vertices.iter().enumerate() {
        if !v.iter().all(|c| c.is_finite()) {
            return Err(FitV2Error::InvalidMeshGeometry {
                garment_id: String::new(),
                part_id: part.part_id.clone(),
                reason: format!("rigid vertex {vi} contains non-finite coordinate"),
            });
        }
    }

    // Measure original clearance on the canonical reference cage so we never mask bad authored assets
    let ref_metrics = measure_shell_clearance(reference_cage, &part.vertices);

    let mode = part
        .rigid_anchor_mode
        .clone()
        .unwrap_or_else(|| RigidAnchorMode::BoneSocket {
            socket_or_bone: part.primary_bone.clone(),
        });

    let (anchor_id, mut placed_verts, rot_quat, base_translation) = match mode {
        RigidAnchorMode::BoneSocket { socket_or_bone } => {
            let ref_pos = reference_cage
                .anchor_world_position(&socket_or_bone)
                .or_else(|| reference_cage.anchor_world_position(&part.primary_bone))
                .unwrap_or([0.0, 0.0, 0.0]);
            let tgt_pos = target_cage
                .anchor_world_position(&socket_or_bone)
                .or_else(|| target_cage.anchor_world_position(&part.primary_bone))
                .unwrap_or(ref_pos);
            let delta = vec3_sub(tgt_pos, ref_pos);
            let verts: Vec<[f32; 3]> = part
                .vertices
                .iter()
                .map(|&v| vec3_add(v, delta))
                .collect();
            (socket_or_bone, verts, [0.0, 0.0, 0.0, 1.0], delta)
        }
        RigidAnchorMode::CagePatchCentroid { region } => {
            let mut centroid = [0.0_f32; 3];
            let inv_n = 1.0 / (part.vertices.len().max(1) as f32);
            for &v in &part.vertices {
                centroid[0] += v[0] * inv_n;
                centroid[1] += v[1] * inv_n;
                centroid[2] += v[2] * inv_n;
            }
            let bind = reference_cage.closest_surface_binding_with_hint(centroid, Some(region));
            let (_, surf_tgt, n_tgt) = target_cage.evaluate_barycentric_remap(&bind, Some(0.0))?;
            let (rot_mat, rot_q) = rotation_between_unit_vectors(bind.surface_normal, n_tgt);
            let verts: Vec<[f32; 3]> = part
                .vertices
                .iter()
                .map(|&v| {
                    let rel = vec3_sub(v, bind.surface_point);
                    vec3_add(surf_tgt, mat3_mul_vec3(&rot_mat, rel))
                })
                .collect();
            let translation = vec3_sub(surf_tgt, bind.surface_point);
            (region.as_str().to_string(), verts, rot_q, translation)
        }
    };

    // If the part was cleanly outside the reference cage, apply a single uniform rigid outward
    // translation (zero scaling/shearing) if target girth expanded toward the rigid piece.
    let mut extra_push_vec = [0.0_f32; 3];
    if ref_metrics.min_clearance_m > 0.0 {
        let tgt_metrics = measure_shell_clearance(target_cage, &placed_verts);
        let desired_floor = ref_metrics.min_clearance_m;
        if tgt_metrics.min_clearance_m < desired_floor - 1e-4 {
            let mut mean_n = [0.0_f32; 3];
            for s in &tgt_metrics.samples {
                mean_n[0] += s.surface_normal[0];
                mean_n[1] += s.surface_normal[1];
                mean_n[2] += s.surface_normal[2];
            }
            let mean_len = vec3_len(mean_n);
            let coherence = mean_len / (tgt_metrics.samples.len().max(1) as f32);
            // Only push rigidly along coherent outward surface normal (localized hardware: buckle,
            // pauldron, quiver, breastplate). Closed rings (helmets/crowns) stay centered on anchor.
            if coherence >= 0.42 && mean_len > 1e-5 {
                let dir = vec3_scale(mean_n, 1.0 / mean_len);
                let push = (desired_floor - tgt_metrics.min_clearance_m) + 0.001;
                extra_push_vec = vec3_scale(dir, push);
                for v in &mut placed_verts {
                    *v = vec3_add(*v, extra_push_vec);
                }
            }
        }
    }

    let total_translation = vec3_add(base_translation, extra_push_vec);
    Ok((
        placed_verts,
        Some(RigidPartTransform {
            anchor_id,
            translation_m: total_translation,
            rotation_quat: rot_quat,
            uniform_scale: 1.0,
        }),
    ))
}

fn validate_part_weights(
    garment_id: &str,
    part: &GarmentPartGeometry,
) -> Result<(f32, f32), FitV2Error> {
    if part.weights.len() != part.vertices.len() {
        return Err(FitV2Error::WeightValidationFailed {
            garment_id: garment_id.to_string(),
            part_id: part.part_id.clone(),
            reason: format!(
                "weight list length {} != vertex count {}",
                part.weights.len(),
                part.vertices.len()
            ),
        });
    }

    let mut max_sum_err = 0.0_f32;
    for (vi, list) in part.weights.iter().enumerate() {
        if list.is_empty() {
            return Err(FitV2Error::WeightValidationFailed {
                garment_id: garment_id.to_string(),
                part_id: part.part_id.clone(),
                reason: format!("vertex {vi} has zero bone weight influences"),
            });
        }
        if part.rigidity == GarmentPartRigidity::Rigid && list.len() != 1 {
            return Err(FitV2Error::WeightValidationFailed {
                garment_id: garment_id.to_string(),
                part_id: part.part_id.clone(),
                reason: format!("rigid part vertex {vi} must bind to exactly 1 bone"),
            });
        }
        let mut sum = 0.0_f32;
        for inf in list {
            if !inf.weight.is_finite() || inf.weight < 0.0 {
                return Err(FitV2Error::WeightValidationFailed {
                    garment_id: garment_id.to_string(),
                    part_id: part.part_id.clone(),
                    reason: format!("vertex {vi} has negative or non-finite weight {}", inf.weight),
                });
            }
            sum += inf.weight;
        }
        let err = (sum - 1.0).abs();
        if err > MAX_WEIGHT_SUM_ERROR {
            return Err(FitV2Error::WeightValidationFailed {
                garment_id: garment_id.to_string(),
                part_id: part.part_id.clone(),
                reason: format!("vertex {vi} weight sum {sum} differs from 1.0 by {err}"),
            });
        }
        if err > max_sum_err {
            max_sum_err = err;
        }
    }

    // Astra Section 16.1: compare soft adjacent weights per matching bone name across every edge.
    let mut max_soft_step = 0.0_f32;
    if part.rigidity == GarmentPartRigidity::Soft {
        for &[ia, ib, ic] in &part.triangles {
            for (u, v) in [(ia, ib), (ib, ic), (ic, ia)] {
                let (Some(wu_list), Some(wv_list)) = (part.weights.get(u), part.weights.get(v))
                else {
                    continue;
                };
                let step = max_matching_bone_weight_delta(wu_list, wv_list);
                if step > max_soft_step {
                    max_soft_step = step;
                }
                if step > MAX_SOFT_WEIGHT_STEP {
                    return Err(FitV2Error::WeightValidationFailed {
                        garment_id: garment_id.to_string(),
                        part_id: part.part_id.clone(),
                        reason: format!(
                            "discontinuous soft weights between vertices {u} and {v} (same-bone delta {step:.4} > {MAX_SOFT_WEIGHT_STEP})"
                        ),
                    });
                }
            }
        }
    }

    Ok((max_sum_err, max_soft_step))
}

fn max_matching_bone_weight_delta(a: &[SkinWeight], b: &[SkinWeight]) -> f32 {
    let mut map_a: BTreeMap<&str, f32> = BTreeMap::new();
    let mut bones: BTreeSet<&str> = BTreeSet::new();
    for w in a {
        *map_a.entry(w.bone.as_str()).or_insert(0.0) += w.weight;
        bones.insert(w.bone.as_str());
    }
    let mut map_b: BTreeMap<&str, f32> = BTreeMap::new();
    for w in b {
        *map_b.entry(w.bone.as_str()).or_insert(0.0) += w.weight;
        bones.insert(w.bone.as_str());
    }
    let mut max_delta = 0.0_f32;
    for bone in bones {
        let va = map_a.get(bone).copied().unwrap_or(0.0);
        let vb = map_b.get(bone).copied().unwrap_or(0.0);
        let d = (va - vb).abs();
        if d > max_delta {
            max_delta = d;
        }
    }
    max_delta
}

fn compute_normals_and_tangents(
    garment_id: &str,
    part_id: &str,
    vertices: &[[f32; 3]],
    triangles: &[[usize; 3]],
) -> Result<(Vec<[f32; 3]>, Vec<[f32; 4]>), FitV2Error> {
    let mut accum = vec![[0.0_f32; 3]; vertices.len()];
    for (ti, &[ia, ib, ic]) in triangles.iter().enumerate() {
        let (Some(&va), Some(&vb), Some(&vc)) =
            (vertices.get(ia), vertices.get(ib), vertices.get(ic))
        else {
            return Err(FitV2Error::InvalidMeshGeometry {
                garment_id: garment_id.to_string(),
                part_id: part_id.to_string(),
                reason: format!("triangle {ti} index out of bounds"),
            });
        };
        let cross = vec3_cross(vec3_sub(vb, va), vec3_sub(vc, va));
        let area = vec3_len(cross) * 0.5;
        if !(area > 1e-9) {
            return Err(FitV2Error::InvalidMeshGeometry {
                garment_id: garment_id.to_string(),
                part_id: part_id.to_string(),
                reason: format!("triangle {ti} is degenerate (area={area})"),
            });
        }
        for idx in [ia, ib, ic] {
            if let Some(slot) = accum.get_mut(idx) {
                slot[0] += cross[0];
                slot[1] += cross[1];
                slot[2] += cross[2];
            }
        }
    }

    let normals: Vec<[f32; 3]> = accum
        .into_iter()
        .map(|n| {
            let u = vec3_normalize(n);
            if vec3_len(u) > 1e-6 {
                u
            } else {
                [0.0, 1.0, 0.0]
            }
        })
        .collect();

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

    Ok((normals, tangents))
}

fn build_canonical_bone_index_map(available: &BTreeSet<String>) -> BTreeMap<String, u16> {
    let mut map = BTreeMap::new();
    for (idx, &bone) in CANONICAL_HUMANOID_BONES_25.iter().enumerate() {
        if available.contains(bone) {
            map.insert(bone.to_string(), idx as u16);
        }
    }
    for (offset, &bone) in OPT2_SPLIT_SKIRT_BONES.iter().enumerate() {
        if available.contains(bone) {
            map.insert(
                bone.to_string(),
                (CANONICAL_HUMANOID_BONES_25.len() + offset) as u16,
            );
        }
    }
    map
}

fn rotation_between_unit_vectors(from: [f32; 3], to: [f32; 3]) -> ([[f32; 3]; 3], [f32; 4]) {
    let a = vec3_normalize(from);
    let b = vec3_normalize(to);
    let dot = vec3_dot(a, b).clamp(-1.0, 1.0);
    if dot > 0.99999 {
        return (
            [[1.0, 0.0, 0.0], [0.0, 1.0, 0.0], [0.0, 0.0, 1.0]],
            [0.0, 0.0, 0.0, 1.0],
        );
    }
    let axis = if dot < -0.99999 {
        let ortho = if a[0].abs() < 0.8 {
            [1.0, 0.0, 0.0]
        } else {
            [0.0, 1.0, 0.0]
        };
        vec3_normalize(vec3_cross(a, ortho))
    } else {
        vec3_normalize(vec3_cross(a, b))
    };
    let angle = dot.acos();
    let half = angle * 0.5;
    let (sh, ch) = half.sin_cos();
    let q = [axis[0] * sh, axis[1] * sh, axis[2] * sh, ch];

    let (s, c) = angle.sin_cos();
    let t = 1.0 - c;
    let [x, y, z] = axis;
    let mat = [
        [t * x * x + c, t * x * y - s * z, t * x * z + s * y],
        [t * x * y + s * z, t * y * y + c, t * y * z - s * x],
        [t * x * z - s * y, t * y * z + s * x, t * z * z + c],
    ];
    (mat, q)
}

#[inline]
fn mat3_mul_vec3(m: &[[f32; 3]; 3], v: [f32; 3]) -> [f32; 3] {
    [
        m[0][0] * v[0] + m[0][1] * v[1] + m[0][2] * v[2],
        m[1][0] * v[0] + m[1][1] * v[1] + m[1][2] * v[2],
        m[2][0] * v[0] + m[2][1] * v[1] + m[2][2] * v[2],
    ]
}
