//! Motion Runtime v2 Layer Resolution, Conflict Validation, and Mask-Guarded Pose Blending.
//!
//! Enforces `data/motion_library/v2/layer_masks.json`:
//! - Strict priority ordering and mutual-exclusion conflict rejection
//!   (e.g., simultaneous `upper_combat_weapon` and `upper_combat_magic` at priority 40).
//! - Normalized `LayerPoseContribution` contract accepting output from any base,
//!   rest posture, quadruped/biped gait, weapon/magic combat, look-at, additive, or
//!   facial producer without coupling to sibling Wave-2 generator modules.
//! - Bone-mask isolation: limb/locomotion/combat/additive passes never mutate
//!   excluded facial bones, and the Stage-8 `face_eye_expression` pass strictly
//!   operates on disjoint facial bones (`jaw`, `eyelid.L`, `eyelid.R`, `brow.L`, `brow.R`).

use std::collections::{BTreeMap, BTreeSet};

use serde::{Deserialize, Serialize};

use crate::motion_v2::solver::{
    JointRomTable, RigBindPose, RomClampDetail, SolverError, clamp_joint_rotation,
    quat_from_euler_xyz, quat_mul, quat_normalize, quat_scale_angle, quat_slerp,
    quat_validate_unit, vec3_add, vec3_is_finite, vec3_lerp, vec3_scale,
};
use crate::motion_v2::types::{
    LayerBlendMode, LayerMaskSpec, MotionContractBundle, MotionEvent, MotionV2Error,
    PoseCommitStageId,
};

/// Disjoint canonical facial bone set authorized for Stage 8 (`face_eye_expression`).
pub const FACIAL_CHANNEL_BONES: [&str; 5] = ["jaw", "eyelid.L", "eyelid.R", "brow.L", "brow.R"];

/// Returns `true` if `bone_name` belongs to the disjoint facial expression channel.
#[inline]
pub fn is_facial_channel_bone(bone_name: &str) -> bool {
    FACIAL_CHANNEL_BONES.contains(&bone_name)
}

/// Normalized pose contribution emitted by any upstream motion producer
/// (base locomotion, species rest posture, weapon/magic combat, look-at, additive, or face).
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct LayerPoseContribution {
    pub layer_id: String,
    pub weight: f32,
    #[serde(default)]
    pub root_delta_m: Option<[f32; 3]>,
    #[serde(default)]
    pub bone_rotations: BTreeMap<String, [f32; 4]>,
    #[serde(default)]
    pub bone_weights: BTreeMap<String, f32>,
    #[serde(default)]
    pub events: Vec<MotionEvent>,
    #[serde(default)]
    pub source_stage_hint: Option<PoseCommitStageId>,
}

impl LayerPoseContribution {
    /// Construct an empty contribution for `layer_id` with scalar layer weight in `[0.0, 1.0]`.
    pub fn new(layer_id: impl Into<String>, weight: f32) -> Self {
        Self {
            layer_id: layer_id.into(),
            weight,
            root_delta_m: None,
            bone_rotations: BTreeMap::new(),
            bone_weights: BTreeMap::new(),
            events: Vec::new(),
            source_stage_hint: None,
        }
    }

    pub fn with_root_delta(mut self, root_delta_m: [f32; 3]) -> Self {
        self.root_delta_m = Some(root_delta_m);
        self
    }

    pub fn with_bone_quat(mut self, bone: impl Into<String>, quat_xyzw: [f32; 4]) -> Self {
        self.bone_rotations.insert(bone.into(), quat_xyzw);
        self
    }

    pub fn with_bone_euler_xyz(
        mut self,
        bone: impl Into<String>,
        rx: f32,
        ry: f32,
        rz: f32,
    ) -> Self {
        self.bone_rotations
            .insert(bone.into(), quat_from_euler_xyz(rx, ry, rz));
        self
    }

    pub fn with_bone_weight(mut self, bone: impl Into<String>, weight: f32) -> Self {
        self.bone_weights.insert(bone.into(), weight);
        self
    }

    pub fn with_event(mut self, event: MotionEvent) -> Self {
        self.events.push(event);
        self
    }

    pub fn with_stage_hint(mut self, stage: PoseCommitStageId) -> Self {
        self.source_stage_hint = Some(stage);
        self
    }
}

/// Explicit Stage 3 posture transition / crossfade pair evaluated strictly BEFORE Stage 6 IK/ROM.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct PostureCrossfadeInput {
    pub from: LayerPoseContribution,
    pub to: LayerPoseContribution,
    /// Crossfade blend parameter in `[0.0, 1.0]` (`0.0 = from`, `1.0 = to`).
    pub alpha: f32,
}

/// Conflict-handling policy for overlapping layers at identical priority or mutual exclusion.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum LayerConflictPolicy {
    /// Reject any mutual-exclusion or same-priority replace overlap (default authoritative rule).
    StrictReject,
}

impl Default for LayerConflictPolicy {
    fn default() -> Self {
        Self::StrictReject
    }
}

/// Validated, alias-resolved, mask-checked layer ready for deterministic pipeline composition.
#[derive(Debug, Clone, PartialEq)]
pub struct ResolvedLayerEntry {
    pub layer_id: String,
    pub priority: u16,
    pub blend_mode: LayerBlendMode,
    pub commit_stage: PoseCommitStageId,
    pub weight: f32,
    pub root_delta_m: Option<[f32; 3]>,
    pub pelvis_mask_weight: f32,
    /// Canonical bone index -> `(unit_quat, effective_mask_weight)`.
    pub bone_samples: BTreeMap<usize, ([f32; 4], f32)>,
    pub events: Vec<MotionEvent>,
}

/// Ordered, conflict-free set of active layers partitioned across pipeline commit stages.
#[derive(Debug, Clone, PartialEq)]
pub struct ResolvedLayerSet {
    pub entries: Vec<ResolvedLayerEntry>,
    pub active_layer_ids: Vec<String>,
    pub suppressed_layer_ids: Vec<String>,
    pub collected_events: Vec<MotionEvent>,
    pub facial_entry: Option<ResolvedLayerEntry>,
}

impl ResolvedLayerSet {
    /// Iterate active non-facial layers assigned to `stage` in deterministic priority order.
    pub fn entries_for_stage(
        &self,
        stage: PoseCommitStageId,
    ) -> impl Iterator<Item = &ResolvedLayerEntry> {
        self.entries
            .iter()
            .filter(move |entry| entry.commit_stage == stage)
    }
}

/// Resolve raw bone name against `RigBindPose` and `JointAliasTable`, enforcing
/// topology-scoped alias mapping and anti-collapse guards.
fn resolve_bone_index(
    raw_bone: &str,
    bundle: &MotionContractBundle,
    rig: &RigBindPose,
    layer_id: &str,
) -> Result<(usize, String), SolverError> {
    if let Some(idx) = rig.bone_index(raw_bone) {
        // Still guard against forbidden collapse if alias table flags it.
        bundle
            .joint_aliases
            .check_forbidden_collapse(raw_bone, raw_bone, rig.topology)?;
        return Ok((idx, raw_bone.to_string()));
    }
    let canonical = match bundle.joint_aliases.resolve_joint(raw_bone, rig.topology) {
        Ok(name) => name,
        Err(err @ MotionV2Error::ForbiddenAliasCollapse { .. }) => {
            return Err(SolverError::Contract(err));
        }
        Err(_) => {
            return Err(SolverError::MissingBone {
                bone: raw_bone.to_string(),
                context: format!("layer '{layer_id}'"),
            });
        }
    };
    let idx = rig
        .bone_index(&canonical)
        .ok_or_else(|| SolverError::MissingBone {
            bone: canonical.clone(),
            context: format!("layer '{layer_id}' (resolved from '{raw_bone}')"),
        })?;
    Ok((idx, canonical))
}

fn validate_and_resolve_single_contribution(
    contribution: &LayerPoseContribution,
    spec: &LayerMaskSpec,
    bundle: &MotionContractBundle,
    rig: &RigBindPose,
) -> Result<ResolvedLayerEntry, SolverError> {
    if !contribution.weight.is_finite() || !(0.0..=1.0).contains(&contribution.weight) {
        return Err(SolverError::Contract(MotionV2Error::InvalidLayerWeight {
            layer_id: contribution.layer_id.clone(),
            bone: "<layer>".to_string(),
            weight: contribution.weight,
        }));
    }

    // Post-constraint write lock check: pre-constraint layers cannot target post-constraint stages.
    if let Some(hint_stage) = contribution.source_stage_hint {
        if spec.after_constraint_write_forbidden && hint_stage.is_after_constraint_solver() {
            return Err(SolverError::Contract(
                MotionV2Error::PostConstraintWriteViolation {
                    layer_id: spec.id.clone(),
                    stage: hint_stage,
                },
            ));
        }
    }

    // Validate root_delta_m finiteness and forbid post-constraint facial layer root writes.
    let pelvis_excluded = spec.excluded_bones.iter().any(|b| b == "pelvis");
    let pelvis_mask_weight = if pelvis_excluded {
        0.0
    } else {
        spec.bone_weights.get("pelvis").copied().unwrap_or(0.0)
    };
    if let Some(delta) = contribution.root_delta_m {
        if !vec3_is_finite(delta) {
            return Err(SolverError::Contract(MotionV2Error::InvalidVector {
                field: format!("{}.rootDeltaM", spec.id),
            }));
        }
        if spec.id == "face_eye_expression"
            && (delta[0].abs() > 1e-7 || delta[1].abs() > 1e-7 || delta[2].abs() > 1e-7)
        {
            return Err(SolverError::Contract(
                MotionV2Error::PostConstraintWriteViolation {
                    layer_id: spec.id.clone(),
                    stage: spec.commit_stage,
                },
            ));
        }
    }

    let mut bone_samples = BTreeMap::new();
    for (raw_bone, &raw_quat) in &contribution.bone_rotations {
        let (bone_idx, canonical_bone) =
            resolve_bone_index(raw_bone, bundle, rig, &contribution.layer_id)?;
        let unit_q = quat_validate_unit(&canonical_bone, raw_quat)?;

        // Stage 8 facial layer is strictly forbidden from touching non-facial bones!
        if spec.id == "face_eye_expression" && !is_facial_channel_bone(&canonical_bone) {
            return Err(SolverError::Contract(
                MotionV2Error::PostConstraintWriteViolation {
                    layer_id: spec.id.clone(),
                    stage: spec.commit_stage,
                },
            ));
        }

        // Enforce excludedBones and layer boneWeights mask.
        if spec.excluded_bones.iter().any(|ex| ex == &canonical_bone) {
            continue;
        }
        // Extra safety: non-facial pre-constraint layers may never write facial eye/brow bones.
        if spec.id != "face_eye_expression"
            && matches!(
                canonical_bone.as_str(),
                "eyelid.L" | "eyelid.R" | "brow.L" | "brow.R"
            )
        {
            continue;
        }

        let mask_weight = spec.bone_weights.get(&canonical_bone).copied().unwrap_or(0.0);
        if mask_weight <= 0.0 {
            continue;
        }

        let override_w = contribution
            .bone_weights
            .get(raw_bone)
            .or_else(|| contribution.bone_weights.get(&canonical_bone))
            .copied()
            .unwrap_or(1.0);
        if !override_w.is_finite() || !(0.0..=1.0).contains(&override_w) {
            return Err(SolverError::Contract(MotionV2Error::InvalidLayerWeight {
                layer_id: spec.id.clone(),
                bone: canonical_bone,
                weight: override_w,
            }));
        }

        let eff_weight = (contribution.weight * mask_weight * override_w).clamp(0.0, 1.0);
        if eff_weight > 0.0 {
            bone_samples.insert(bone_idx, (unit_q, eff_weight));
        }
    }

    let root_delta_m = if pelvis_mask_weight > 0.0 {
        contribution.root_delta_m
    } else {
        None
    };

    Ok(ResolvedLayerEntry {
        layer_id: spec.id.clone(),
        priority: spec.priority,
        blend_mode: spec.blend_mode,
        commit_stage: spec.commit_stage,
        weight: contribution.weight,
        root_delta_m,
        pelvis_mask_weight: (pelvis_mask_weight * contribution.weight).clamp(0.0, 1.0),
        bone_samples,
        events: contribution.events.clone(),
    })
}

/// Resolve, suppress, validate mutual-exclusion / priority conflicts, and deterministically
/// order all active layer contributions against `LayerMaskCatalog`.
pub fn resolve_active_layers(
    bundle: &MotionContractBundle,
    rig: &RigBindPose,
    contributions: &[LayerPoseContribution],
    suppressed_layers: &[String],
) -> Result<ResolvedLayerSet, SolverError> {
    let suppressed_set: BTreeSet<&str> = suppressed_layers.iter().map(String::as_str).collect();
    let mut actually_suppressed = BTreeSet::new();
    let mut active_pairs: Vec<(&LayerPoseContribution, &LayerMaskSpec)> = Vec::new();
    let mut seen_layer_ids = BTreeSet::new();

    for contrib in contributions {
        let spec = bundle
            .layer_masks
            .get(&contrib.layer_id)
            .ok_or_else(|| {
                SolverError::Contract(MotionV2Error::UnknownLayer(contrib.layer_id.clone()))
            })?;

        if !contrib.weight.is_finite() || !(0.0..=1.0).contains(&contrib.weight) {
            return Err(SolverError::Contract(MotionV2Error::InvalidLayerWeight {
                layer_id: contrib.layer_id.clone(),
                bone: "<layer>".to_string(),
                weight: contrib.weight,
            }));
        }

        if contrib.weight <= 0.0 {
            continue;
        }
        if suppressed_set.contains(contrib.layer_id.as_str()) {
            actually_suppressed.insert(contrib.layer_id.clone());
            continue;
        }
        if !seen_layer_ids.insert(contrib.layer_id.as_str()) {
            return Err(SolverError::Contract(MotionV2Error::DuplicateIdentifier {
                kind: "activeLayer".to_string(),
                id: contrib.layer_id.clone(),
            }));
        }
        active_pairs.push((contrib, spec));
    }

    // Validate mutual-exclusion and same-priority replace overlaps via canonical contract.
    let active_id_refs: Vec<&str> = active_pairs.iter().map(|(_, s)| s.id.as_str()).collect();
    bundle.layer_masks.validate_active_layer_set(&active_id_refs)?;

    let mut entries = Vec::with_capacity(active_pairs.len());
    let mut facial_entry = None;
    let mut collected_events = Vec::new();

    for (contrib, spec) in active_pairs {
        let resolved = validate_and_resolve_single_contribution(contrib, spec, bundle, rig)?;
        collected_events.extend(resolved.events.iter().cloned());
        if resolved.layer_id == "face_eye_expression" {
            facial_entry = Some(resolved);
        } else {
            entries.push(resolved);
        }
    }

    // Deterministic execution sort: commit_stage order, then priority, then layer_id.
    entries.sort_by(|a, b| {
        a.commit_stage
            .canonical_order()
            .cmp(&b.commit_stage.canonical_order())
            .then_with(|| a.priority.cmp(&b.priority))
            .then_with(|| a.layer_id.cmp(&b.layer_id))
    });

    let mut active_layer_ids: Vec<String> = entries.iter().map(|e| e.layer_id.clone()).collect();
    if let Some(ref face) = facial_entry {
        active_layer_ids.push(face.layer_id.clone());
    }

    Ok(ResolvedLayerSet {
        entries,
        active_layer_ids,
        suppressed_layer_ids: actually_suppressed.into_iter().collect(),
        collected_events,
        facial_entry,
    })
}

/// Apply one resolved layer entry to the mutable scratch pose buffer.
fn compose_single_entry(
    entry: &ResolvedLayerEntry,
    root_delta_m: &mut [f32; 3],
    local_rotations: &mut [[f32; 4]],
) {
    match entry.blend_mode {
        LayerBlendMode::Replace => {
            if let Some(delta) = entry.root_delta_m {
                if entry.pelvis_mask_weight > 0.0 {
                    *root_delta_m = vec3_lerp(*root_delta_m, delta, entry.pelvis_mask_weight);
                }
            }
            for (&bone_idx, &(target_q, eff_w)) in &entry.bone_samples {
                if eff_w > 0.0 {
                    local_rotations[bone_idx] =
                        quat_slerp(local_rotations[bone_idx], target_q, eff_w);
                }
            }
        }
        LayerBlendMode::Additive => {
            if let Some(delta) = entry.root_delta_m {
                if entry.pelvis_mask_weight > 0.0 {
                    *root_delta_m =
                        vec3_add(*root_delta_m, vec3_scale(delta, entry.pelvis_mask_weight));
                }
            }
            for (&bone_idx, &(delta_q, eff_w)) in &entry.bone_samples {
                if eff_w > 0.0 {
                    let scaled_delta = quat_scale_angle(delta_q, eff_w);
                    local_rotations[bone_idx] =
                        quat_normalize(quat_mul(local_rotations[bone_idx], scaled_delta))
                            .unwrap_or(local_rotations[bone_idx]);
                }
            }
        }
        LayerBlendMode::Constraint => {
            // Constraint layers (`ik_contact_constraint`, `secondary_follow`) are handled
            // explicitly by Stages 6 and 10, never blindly overwritten in blend stages.
        }
    }
}

/// Compose all resolved layers assigned to `stage` into the scratch pose buffer.
pub fn compose_stage_layers(
    stage: PoseCommitStageId,
    resolved: &ResolvedLayerSet,
    root_delta_m: &mut [f32; 3],
    local_rotations: &mut [[f32; 4]],
) -> Vec<String> {
    let mut applied = Vec::new();
    for entry in resolved.entries_for_stage(stage) {
        compose_single_entry(entry, root_delta_m, local_rotations);
        applied.push(entry.layer_id.clone());
    }
    applied
}

/// Stage 3 helper: blend a `PostureCrossfadeInput` (`from` -> `to` at `alpha`) into the
/// scratch pose buffer strictly BEFORE Stage 6 ROM and contact IK solving.
pub fn compose_posture_crossfade(
    crossfade: &PostureCrossfadeInput,
    bundle: &MotionContractBundle,
    rig: &RigBindPose,
    root_delta_m: &mut [f32; 3],
    local_rotations: &mut [[f32; 4]],
) -> Result<bool, SolverError> {
    if !crossfade.alpha.is_finite() || !(0.0..=1.0).contains(&crossfade.alpha) {
        return Err(SolverError::InvalidInputValue {
            field: "postureCrossfade.alpha".to_string(),
            reason: format!("alpha {} must be finite in [0.0, 1.0]", crossfade.alpha),
        });
    }

    let from_spec = bundle
        .layer_masks
        .get(&crossfade.from.layer_id)
        .ok_or_else(|| {
            SolverError::Contract(MotionV2Error::UnknownLayer(crossfade.from.layer_id.clone()))
        })?;
    let to_spec = bundle
        .layer_masks
        .get(&crossfade.to.layer_id)
        .ok_or_else(|| {
            SolverError::Contract(MotionV2Error::UnknownLayer(crossfade.to.layer_id.clone()))
        })?;

    if from_spec.commit_stage.is_after_constraint_solver() {
        return Err(SolverError::Contract(
            MotionV2Error::PostConstraintWriteViolation {
                layer_id: from_spec.id.clone(),
                stage: from_spec.commit_stage,
            },
        ));
    }
    if to_spec.commit_stage.is_after_constraint_solver() {
        return Err(SolverError::Contract(
            MotionV2Error::PostConstraintWriteViolation {
                layer_id: to_spec.id.clone(),
                stage: to_spec.commit_stage,
            },
        ));
    }

    let from_resolved =
        validate_and_resolve_single_contribution(&crossfade.from, from_spec, bundle, rig)?;
    let to_resolved =
        validate_and_resolve_single_contribution(&crossfade.to, to_spec, bundle, rig)?;

    let mut from_root = *root_delta_m;
    let mut from_rots = local_rotations.to_vec();
    compose_single_entry(&from_resolved, &mut from_root, &mut from_rots);

    let mut to_root = *root_delta_m;
    let mut to_rots = local_rotations.to_vec();
    compose_single_entry(&to_resolved, &mut to_root, &mut to_rots);

    *root_delta_m = vec3_lerp(from_root, to_root, crossfade.alpha);
    for idx in 0..local_rotations.len() {
        if is_facial_channel_bone(&rig.bones[idx].name)
            && rig.bones[idx].name != "jaw"
        {
            continue;
        }
        local_rotations[idx] = quat_slerp(from_rots[idx], to_rots[idx], crossfade.alpha);
    }

    Ok(true)
}

/// Stage 8 independent facial expression pass: writes ONLY disjoint facial bones
/// (`jaw`, `eyelid.L`, `eyelid.R`, `brow.L`, `brow.R`), clamps against facial ROM,
/// and never modifies `root_delta_m` or any limb/pelvis bone.
pub fn apply_facial_channel(
    facial: &ResolvedLayerEntry,
    rig: &RigBindPose,
    rom_table: &JointRomTable,
    local_rotations: &mut [[f32; 4]],
) -> Result<(Vec<String>, BTreeMap<String, [f32; 4]>, Vec<RomClampDetail>), SolverError> {
    if facial.layer_id != "face_eye_expression" {
        return Err(SolverError::Contract(
            MotionV2Error::PostConstraintWriteViolation {
                layer_id: facial.layer_id.clone(),
                stage: PoseCommitStageId::FaceEyeExpressionIndependentChannel,
            },
        ));
    }

    let mut written_bones = Vec::new();
    let mut outputs = BTreeMap::new();
    let mut clamp_details = Vec::new();

    for (&bone_idx, &(target_q, eff_w)) in &facial.bone_samples {
        let bone = &rig.bones[bone_idx];
        if !is_facial_channel_bone(&bone.name) {
            return Err(SolverError::Contract(
                MotionV2Error::PostConstraintWriteViolation {
                    layer_id: facial.layer_id.clone(),
                    stage: PoseCommitStageId::FaceEyeExpressionIndependentChannel,
                },
            ));
        }
        let blended = quat_slerp(local_rotations[bone_idx], target_q, eff_w);
        let final_q = if let Some(limit) = rom_table.limit_for(&bone.name) {
            let (clamped_q, detail) =
                clamp_joint_rotation(&bone.name, bone.bind_local_rotation, blended, limit)?;
            if let Some(d) = detail {
                clamp_details.push(d);
            }
            clamped_q
        } else {
            blended
        };
        local_rotations[bone_idx] = final_q;
        written_bones.push(bone.name.clone());
        outputs.insert(bone.name.clone(), final_q);
    }

    Ok((written_bones, outputs, clamp_details))
}
