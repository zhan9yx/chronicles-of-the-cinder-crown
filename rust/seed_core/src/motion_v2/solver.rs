//! Authoritative Motion Runtime v2 kinematics math, immutable bind pose,
//! forward kinematics, joint ROM clamping, and unified `bendSign` polarity validation.
//!
//! Spatial and unit contract:
//! - Right-handed asset space: `+Y` up, `+Z` forward, `+X` right, `-X` left.
//! - Meters (`m`), radians (`rad`), local unit quaternions `[x, y, z, w]`,
//!   and intrinsic `XYZ` Euler fallback (`q = q_x(rx) * q_y(ry) * q_z(rz)`).
//! - Unified `bendSign` polarity:
//!   - `+1` (`poleLocal = [0, 0, +1]`, `rx >= 0`): humanoid knee, quadruped foreleg carpus.
//!   - `-1` (`poleLocal = [0, 0, -1]`, `rx <= 0`): humanoid elbow, avian intertarsal, quadruped hindleg hock.
//!   - `0`: limbless, finned, radial, or amorphous chains.

use std::collections::{BTreeMap, BTreeSet};

use serde::{Deserialize, Serialize};
use thiserror::Error;

use crate::motion_v2::types::{
    JointAliasTable, LimbChainSpec, LimbRole, LimbSide, MotionV2Error, QUAT_NORM_EPSILON,
    RigBindingSummary, RigTopologyId, RigTopologySpec,
};

/// Canonical identity quaternion `[x, y, z, w]`.
pub const QUAT_IDENTITY: [f32; 4] = [0.0, 0.0, 0.0, 1.0];

/// Unit-vector norm tolerance for limb flexion axes and pole hints.
pub const AXIS_NORM_EPSILON: f32 = 1e-3;

/// Minimum angular delta in radians recorded as a ROM clamp event.
pub const ROM_CHANGE_EPSILON: f32 = 1e-5;

/// Minimum legal bind-pose segment length in meters for articulated IK chains.
pub const MIN_SEGMENT_LEN_M: f32 = 1e-4;

/// Maximum angular tolerance when checking hinge inversion polarity.
pub const INVERSION_ANGLE_EPSILON: f32 = 1e-4;

/// Structured error type for Motion v2 pose solving, bind validation, layer conflict
/// resolution, ROM clamping, and contact constraint satisfaction.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize, Error)]
#[serde(tag = "solverErrorKind", rename_all = "camelCase")]
pub enum SolverError {
    #[error("motion v2 contract error: {0}")]
    Contract(#[from] MotionV2Error),
    #[error("invalid bind pose: {reason}")]
    InvalidBindPose { reason: String },
    #[error("duplicate bone '{bone}' in bind pose")]
    DuplicateBindBone { bone: String },
    #[error("bone '{bone}' references missing parent bone '{parent}'")]
    MissingParentBone { bone: String, parent: String },
    #[error("cycle detected in skeleton hierarchy at bone '{bone}'")]
    SkeletonCycle { bone: String },
    #[error("bind pose declares multiple translating root joints ('{first}' and '{second}')")]
    MultipleRootTranslators { first: String, second: String },
    #[error("missing required bone '{bone}' ({context})")]
    MissingBone { bone: String, context: String },
    #[error("illegal joint axis for '{bone_or_limb}': {reason}")]
    IllegalJointAxis {
        bone_or_limb: String,
        reason: String,
    },
    #[error("illegal bendSign for limb '{limb_id}': expected {expected}, got {actual}")]
    IllegalBendSign {
        limb_id: String,
        expected: i8,
        actual: i8,
    },
    #[error("degenerate limb segment '{segment}' on limb '{limb_id}' (length={length_m} m)")]
    DegenerateLimbSegment {
        limb_id: String,
        segment: String,
        length_m: f32,
    },
    #[error("invalid rotation on bone '{bone}': {reason}")]
    InvalidBoneRotation { bone: String, reason: String },
    #[error("invalid solver input '{field}': {reason}")]
    InvalidInputValue { field: String, reason: String },
    #[error("unreachable contact '{contact_id}': residual {residual_m:.6} m exceeds tolerance {tolerance_m:.6} m")]
    UnreachableContact {
        contact_id: String,
        residual_m: f32,
        tolerance_m: f32,
    },
    #[error("contact '{contact_id}' exceeded tolerance ({status}): residual {residual_m:.6} m > {tolerance_m:.6} m")]
    ContactToleranceExceeded {
        contact_id: String,
        residual_m: f32,
        tolerance_m: f32,
        status: String,
    },
    #[error("joint inversion detected on limb '{limb_id}' bone '{bone}': {detail}")]
    JointInversionDetected {
        limb_id: String,
        bone: String,
        detail: String,
    },
}

// ============================================================================
// Right-Handed 3D Vector & Quaternion Math
// ============================================================================

#[inline]
pub fn vec3_is_finite(v: [f32; 3]) -> bool {
    v[0].is_finite() && v[1].is_finite() && v[2].is_finite()
}

#[inline]
pub fn vec3_add(a: [f32; 3], b: [f32; 3]) -> [f32; 3] {
    [a[0] + b[0], a[1] + b[1], a[2] + b[2]]
}

#[inline]
pub fn vec3_sub(a: [f32; 3], b: [f32; 3]) -> [f32; 3] {
    [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
}

#[inline]
pub fn vec3_scale(a: [f32; 3], s: f32) -> [f32; 3] {
    [a[0] * s, a[1] * s, a[2] * s]
}

#[inline]
pub fn vec3_dot(a: [f32; 3], b: [f32; 3]) -> f32 {
    a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
}

#[inline]
pub fn vec3_cross(a: [f32; 3], b: [f32; 3]) -> [f32; 3] {
    [
        a[1] * b[2] - a[2] * b[1],
        a[2] * b[0] - a[0] * b[2],
        a[0] * b[1] - a[1] * b[0],
    ]
}

#[inline]
pub fn vec3_len_sq(a: [f32; 3]) -> f32 {
    vec3_dot(a, a)
}

#[inline]
pub fn vec3_len(a: [f32; 3]) -> f32 {
    vec3_len_sq(a).sqrt()
}

#[inline]
pub fn vec3_dist(a: [f32; 3], b: [f32; 3]) -> f32 {
    vec3_len(vec3_sub(a, b))
}

#[inline]
pub fn vec3_lerp(a: [f32; 3], b: [f32; 3], t: f32) -> [f32; 3] {
    let w = t.clamp(0.0, 1.0);
    [
        a[0] + (b[0] - a[0]) * w,
        a[1] + (b[1] - a[1]) * w,
        a[2] + (b[2] - a[2]) * w,
    ]
}

#[inline]
pub fn vec3_normalize(v: [f32; 3]) -> Option<[f32; 3]> {
    if !vec3_is_finite(v) {
        return None;
    }
    let len = vec3_len(v);
    if len <= 1e-8 {
        return None;
    }
    let inv = 1.0 / len;
    Some([v[0] * inv, v[1] * inv, v[2] * inv])
}

#[inline]
pub fn quat_is_finite(q: [f32; 4]) -> bool {
    q[0].is_finite() && q[1].is_finite() && q[2].is_finite() && q[3].is_finite()
}

#[inline]
pub fn quat_norm(q: [f32; 4]) -> f32 {
    (q[0] * q[0] + q[1] * q[1] + q[2] * q[2] + q[3] * q[3]).sqrt()
}

/// Normalize `[x, y, z, w]` to unit length with canonical non-negative `w` hemisphere
/// for deterministic cross-engine representation.
#[inline]
pub fn quat_normalize(q: [f32; 4]) -> Option<[f32; 4]> {
    if !quat_is_finite(q) {
        return None;
    }
    let n = quat_norm(q);
    if n <= 1e-8 {
        return None;
    }
    let inv = 1.0 / n;
    let out = [q[0] * inv, q[1] * inv, q[2] * inv, q[3] * inv];
    if out[3] < 0.0 {
        Some([-out[0], -out[1], -out[2], -out[3]])
    } else {
        Some(out)
    }
}

/// Validate that a caller-supplied quaternion is finite and already within unit tolerance.
pub fn quat_validate_unit(bone: &str, q: [f32; 4]) -> Result<[f32; 4], SolverError> {
    if !quat_is_finite(q) {
        return Err(SolverError::Contract(MotionV2Error::InvalidQuaternion {
            bone: bone.to_string(),
            norm: f32::NAN,
        }));
    }
    let n = quat_norm(q);
    if (n - 1.0).abs() > QUAT_NORM_EPSILON {
        return Err(SolverError::Contract(MotionV2Error::InvalidQuaternion {
            bone: bone.to_string(),
            norm: n,
        }));
    }
    quat_normalize(q).ok_or_else(|| {
        SolverError::Contract(MotionV2Error::InvalidQuaternion {
            bone: bone.to_string(),
            norm: n,
        })
    })
}

#[inline]
pub fn quat_conjugate(q: [f32; 4]) -> [f32; 4] {
    [-q[0], -q[1], -q[2], q[3]]
}

/// Hamilton quaternion product `a * b` in `[x, y, z, w]` order.
#[inline]
pub fn quat_mul(a: [f32; 4], b: [f32; 4]) -> [f32; 4] {
    [
        a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
        a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
        a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
        a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2],
    ]
}

/// Rotate 3D vector `v` by unit quaternion `q = [x, y, z, w]`.
#[inline]
pub fn quat_rotate_vec3(q: [f32; 4], v: [f32; 3]) -> [f32; 3] {
    let u = [q[0], q[1], q[2]];
    let w = q[3];
    let t = vec3_scale(vec3_cross(u, v), 2.0);
    vec3_add(vec3_add(v, vec3_scale(t, w)), vec3_cross(u, t))
}

/// Shortest-arc spherical linear interpolation between unit quaternions `a` and `b`.
pub fn quat_slerp(a: [f32; 4], b: [f32; 4], t: f32) -> [f32; 4] {
    let w = t.clamp(0.0, 1.0);
    if w <= 0.0 {
        return quat_normalize(a).unwrap_or(QUAT_IDENTITY);
    }
    if w >= 1.0 {
        return quat_normalize(b).unwrap_or(QUAT_IDENTITY);
    }
    let a = quat_normalize(a).unwrap_or(QUAT_IDENTITY);
    let mut b = quat_normalize(b).unwrap_or(QUAT_IDENTITY);
    let mut dot = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3];
    if dot < 0.0 {
        dot = -dot;
        b = [-b[0], -b[1], -b[2], -b[3]];
    }
    if dot > 0.9995 {
        let lin = [
            a[0] + (b[0] - a[0]) * w,
            a[1] + (b[1] - a[1]) * w,
            a[2] + (b[2] - a[2]) * w,
            a[3] + (b[3] - a[3]) * w,
        ];
        return quat_normalize(lin).unwrap_or(QUAT_IDENTITY);
    }
    let theta_0 = dot.clamp(-1.0, 1.0).acos();
    let sin_theta_0 = theta_0.sin();
    let theta = theta_0 * w;
    let s0 = (theta_0 - theta).sin() / sin_theta_0;
    let s1 = theta.sin() / sin_theta_0;
    let res = [
        a[0] * s0 + b[0] * s1,
        a[1] * s0 + b[1] * s1,
        a[2] * s0 + b[2] * s1,
        a[3] * s0 + b[3] * s1,
    ];
    quat_normalize(res).unwrap_or(QUAT_IDENTITY)
}

/// Build a unit quaternion rotating `angle_rad` around `axis`.
pub fn quat_from_axis_angle(axis: [f32; 3], angle_rad: f32) -> Option<[f32; 4]> {
    if !angle_rad.is_finite() {
        return None;
    }
    let unit = vec3_normalize(axis)?;
    let half = angle_rad * 0.5;
    let (s, c) = (half.sin(), half.cos());
    quat_normalize([unit[0] * s, unit[1] * s, unit[2] * s, c])
}

/// Shortest-arc unit quaternion rotating unit direction `from` onto unit direction `to`.
pub fn quat_from_unit_vectors(from: [f32; 3], to: [f32; 3]) -> [f32; 4] {
    let Some(u) = vec3_normalize(from) else {
        return QUAT_IDENTITY;
    };
    let Some(v) = vec3_normalize(to) else {
        return QUAT_IDENTITY;
    };
    let dot = vec3_dot(u, v).clamp(-1.0, 1.0);
    if dot > 0.999_999 {
        return QUAT_IDENTITY;
    }
    if dot < -0.999_999 {
        // Deterministic 180-degree axis perpendicular to `u`.
        let fallback = if u[0].abs() < 0.9 {
            [1.0, 0.0, 0.0]
        } else {
            [0.0, 1.0, 0.0]
        };
        let axis = vec3_normalize(vec3_cross(u, fallback)).unwrap_or([0.0, 0.0, 1.0]);
        return [axis[0], axis[1], axis[2], 0.0];
    }
    let c = vec3_cross(u, v);
    let w = 1.0 + dot;
    quat_normalize([c[0], c[1], c[2], w]).unwrap_or(QUAT_IDENTITY)
}

/// Scale a delta quaternion's rotation angle by `weight` along its shortest-arc axis.
pub fn quat_scale_angle(q: [f32; 4], weight: f32) -> [f32; 4] {
    let w = weight.clamp(0.0, 1.0);
    if w <= 0.0 {
        return QUAT_IDENTITY;
    }
    let q = quat_normalize(q).unwrap_or(QUAT_IDENTITY);
    if (w - 1.0).abs() <= 1e-7 {
        return q;
    }
    let sin_half = (q[0] * q[0] + q[1] * q[1] + q[2] * q[2]).sqrt();
    if sin_half <= 1e-7 {
        return QUAT_IDENTITY;
    }
    let half_angle = sin_half.atan2(q[3]);
    let scaled_half = half_angle * w;
    let factor = scaled_half.sin() / sin_half;
    quat_normalize([q[0] * factor, q[1] * factor, q[2] * factor, scaled_half.cos()])
        .unwrap_or(QUAT_IDENTITY)
}

/// Geodesic angular distance in radians between two unit quaternions.
pub fn quat_angular_distance_rad(a: [f32; 4], b: [f32; 4]) -> f32 {
    let a = quat_normalize(a).unwrap_or(QUAT_IDENTITY);
    let b = quat_normalize(b).unwrap_or(QUAT_IDENTITY);
    let dot = (a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3])
        .abs()
        .clamp(0.0, 1.0);
    2.0 * dot.acos()
}

/// Right-handed intrinsic `XYZ` Euler angles (radians) to local unit quaternion `[x, y, z, w]`.
/// Matches `q = q_x(rx) * q_y(ry) * q_z(rz)`, Three.js `Euler(rx, ry, rz, 'XYZ')`, and
/// `scripts/export/lib/motion-contract.mjs::eulerXyzToQuaternion`.
pub fn quat_from_euler_xyz(rx: f32, ry: f32, rz: f32) -> [f32; 4] {
    let (c1, s1) = ((rx * 0.5).cos(), (rx * 0.5).sin());
    let (c2, s2) = ((ry * 0.5).cos(), (ry * 0.5).sin());
    let (c3, s3) = ((rz * 0.5).cos(), (rz * 0.5).sin());

    let x = s1 * c2 * c3 + c1 * s2 * s3;
    let y = c1 * s2 * c3 - s1 * c2 * s3;
    let z = c1 * c2 * s3 + s1 * s2 * c3;
    let w = c1 * c2 * c3 - s1 * s2 * s3;

    quat_normalize([x, y, z, w]).unwrap_or(QUAT_IDENTITY)
}

/// Exact inverse of `quat_from_euler_xyz`: extract intrinsic `XYZ` Euler angles `[rx, ry, rz]`
/// in radians from local unit quaternion `[x, y, z, w]`.
pub fn quat_to_euler_xyz(q: [f32; 4]) -> [f32; 3] {
    let [x, y, z, w] = quat_normalize(q).unwrap_or(QUAT_IDENTITY);
    let m00 = 1.0 - 2.0 * (y * y + z * z);
    let m01 = 2.0 * (x * y - w * z);
    let m02 = 2.0 * (x * z + w * y);
    let m11 = 1.0 - 2.0 * (x * x + z * z);
    let m12 = 2.0 * (y * z - w * x);
    let m21 = 2.0 * (y * z + w * x);
    let m22 = 1.0 - 2.0 * (x * x + y * y);

    let ry = m02.clamp(-1.0, 1.0).asin();
    if m02.abs() < 0.999_999 {
        let rx = (-m12).atan2(m22);
        let rz = (-m01).atan2(m00);
        [rx, ry, rz]
    } else {
        let rx = m21.atan2(m11);
        [rx, ry, 0.0]
    }
}

// ============================================================================
// Immutable Bind Pose & Forward Kinematics
// ============================================================================

/// Immutable definition of one bone in a compiled rig's bind pose.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct BindBoneSpec {
    pub name: String,
    pub parent: Option<String>,
    pub pivot_local_m: [f32; 3],
    #[serde(default = "default_quat_identity")]
    pub bind_local_rotation: [f32; 4],
    #[serde(default)]
    pub is_root_translator: bool,
    #[serde(default)]
    pub rom_key: Option<String>,
    #[serde(default = "default_center_side")]
    pub side: LimbSide,
}

impl BindBoneSpec {
    /// Construct a bind bone with identity bind rotation at `pivot_local_m`.
    pub fn new(
        name: impl Into<String>,
        parent: Option<impl Into<String>>,
        pivot_local_m: [f32; 3],
    ) -> Self {
        Self {
            name: name.into(),
            parent: parent.map(Into::into),
            pivot_local_m,
            bind_local_rotation: QUAT_IDENTITY,
            is_root_translator: false,
            rom_key: None,
            side: LimbSide::Center,
        }
    }

    pub fn with_bind_rotation(mut self, q: [f32; 4]) -> Self {
        self.bind_local_rotation = q;
        self
    }

    pub fn with_root_translator(mut self, flag: bool) -> Self {
        self.is_root_translator = flag;
        self
    }

    pub fn with_rom_key(mut self, key: impl Into<String>) -> Self {
        self.rom_key = Some(key.into());
        self
    }

    pub fn with_side(mut self, side: LimbSide) -> Self {
        self.side = side;
        self
    }
}

/// Secondary rigid socket attachment evaluated read-only in Stage 10.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SocketAttachmentSpec {
    pub socket_id: String,
    pub parent_bone: String,
    pub local_offset_m: [f32; 3],
    #[serde(default = "default_quat_identity")]
    pub local_rotation: [f32; 4],
}

/// World-space transform of a single bone computed by forward kinematics.
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct BoneWorldTransform {
    pub position_m: [f32; 3],
    pub rotation: [f32; 4],
}

/// Forward kinematics world-space transforms for every bone in a `RigBindPose`.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct FkSkeletonState {
    pub transforms: Vec<BoneWorldTransform>,
}

impl FkSkeletonState {
    pub fn get(&self, rig: &RigBindPose, bone_name: &str) -> Option<BoneWorldTransform> {
        let idx = rig.bone_index(bone_name)?;
        self.transforms.get(idx).copied()
    }

    pub fn to_map(&self, rig: &RigBindPose) -> BTreeMap<String, BoneWorldTransform> {
        rig.bones
            .iter()
            .zip(&self.transforms)
            .map(|(bone, tf)| (bone.name.clone(), *tf))
            .collect()
    }
}

/// Validated, immutable bind pose and skeleton hierarchy for one actor rig.
///
/// Bones are stored in strict topological parent-before-child order so FK runs in
/// a single deterministic linear pass with zero heap allocation per bone lookup.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct RigBindPose {
    pub rig_id: String,
    pub topology: RigTopologyId,
    pub bones: Vec<BindBoneSpec>,
    pub parent_indices: Vec<Option<usize>>,
    pub index_by_name: BTreeMap<String, usize>,
    pub root_translator_index: usize,
    pub bound_anchors: BTreeSet<String>,
    pub capabilities: BTreeSet<String>,
    #[serde(default)]
    pub sockets: Vec<SocketAttachmentSpec>,
    pub bind_world_state: FkSkeletonState,
}

impl RigBindPose {
    /// Construct and strictly validate an immutable `RigBindPose`.
    /// Rejects empty rigs, duplicate bones, missing parents, hierarchy cycles,
    /// multiple translating joints, non-finite pivots, and non-unit bind quaternions.
    pub fn new(
        rig_id: impl Into<String>,
        topology: RigTopologyId,
        raw_bones: Vec<BindBoneSpec>,
        bound_anchors: BTreeSet<String>,
        capabilities: BTreeSet<String>,
        sockets: Vec<SocketAttachmentSpec>,
    ) -> Result<Self, SolverError> {
        let rig_id = rig_id.into();
        if rig_id.trim().is_empty() {
            return Err(SolverError::Contract(MotionV2Error::EmptyIdentifier {
                field: "rigId".to_string(),
            }));
        }
        if raw_bones.is_empty() {
            return Err(SolverError::InvalidBindPose {
                reason: "skeleton must contain at least one bone".to_string(),
            });
        }

        let mut raw_by_name: BTreeMap<String, usize> = BTreeMap::new();
        let mut translator_name: Option<String> = None;

        for (idx, bone) in raw_bones.iter().enumerate() {
            if bone.name.trim().is_empty() {
                return Err(SolverError::Contract(MotionV2Error::EmptyIdentifier {
                    field: "bone.name".to_string(),
                }));
            }
            if raw_by_name.insert(bone.name.clone(), idx).is_some() {
                return Err(SolverError::DuplicateBindBone {
                    bone: bone.name.clone(),
                });
            }
            if !vec3_is_finite(bone.pivot_local_m) {
                return Err(SolverError::InvalidBindPose {
                    reason: format!("non-finite pivot_local_m on bone '{}'", bone.name),
                });
            }
            quat_validate_unit(&bone.name, bone.bind_local_rotation)?;
            if bone.is_root_translator {
                if let Some(first) = &translator_name {
                    return Err(SolverError::MultipleRootTranslators {
                        first: first.clone(),
                        second: bone.name.clone(),
                    });
                }
                translator_name = Some(bone.name.clone());
            }
        }

        // Validate every parent reference exists and detect any cycle via 3-color DFS.
        for bone in &raw_bones {
            if let Some(parent_name) = &bone.parent {
                if parent_name == &bone.name {
                    return Err(SolverError::SkeletonCycle {
                        bone: bone.name.clone(),
                    });
                }
                if !raw_by_name.contains_key(parent_name) {
                    return Err(SolverError::MissingParentBone {
                        bone: bone.name.clone(),
                        parent: parent_name.clone(),
                    });
                }
            }
        }

        // Topological sort (parent always strictly before child).
        // state: 0 = unvisited, 1 = visiting, 2 = visited
        let mut state = vec![0u8; raw_bones.len()];
        let mut ordered_raw_indices = Vec::with_capacity(raw_bones.len());

        fn visit(
            idx: usize,
            raw_bones: &[BindBoneSpec],
            raw_by_name: &BTreeMap<String, usize>,
            state: &mut [u8],
            out: &mut Vec<usize>,
        ) -> Result<(), SolverError> {
            match state[idx] {
                2 => return Ok(()),
                1 => {
                    return Err(SolverError::SkeletonCycle {
                        bone: raw_bones[idx].name.clone(),
                    });
                }
                _ => {}
            }
            state[idx] = 1;
            if let Some(parent_name) = &raw_bones[idx].parent {
                if let Some(&p_idx) = raw_by_name.get(parent_name) {
                    visit(p_idx, raw_bones, raw_by_name, state, out)?;
                }
            }
            state[idx] = 2;
            out.push(idx);
            Ok(())
        }

        for idx in 0..raw_bones.len() {
            visit(
                idx,
                &raw_bones,
                &raw_by_name,
                &mut state,
                &mut ordered_raw_indices,
            )?;
        }

        let mut bones = Vec::with_capacity(raw_bones.len());
        let mut index_by_name = BTreeMap::new();
        for (new_idx, &raw_idx) in ordered_raw_indices.iter().enumerate() {
            let mut spec = raw_bones[raw_idx].clone();
            spec.bind_local_rotation = quat_validate_unit(&spec.name, spec.bind_local_rotation)?;
            index_by_name.insert(spec.name.clone(), new_idx);
            bones.push(spec);
        }

        let mut parent_indices = Vec::with_capacity(bones.len());
        for bone in &bones {
            let p_idx = bone
                .parent
                .as_ref()
                .and_then(|p| index_by_name.get(p).copied());
            parent_indices.push(p_idx);
        }

        // Resolve single root translator joint: explicit flag -> pelvis -> first non-root child -> 0.
        let root_translator_index = if let Some(name) = translator_name {
            *index_by_name.get(&name).ok_or_else(|| SolverError::MissingBone {
                bone: name,
                context: "root translator".to_string(),
            })?
        } else if let Some(&pelvis_idx) = index_by_name.get("pelvis") {
            bones[pelvis_idx].is_root_translator = true;
            pelvis_idx
        } else {
            bones[0].is_root_translator = true;
            0
        };

        // Validate sockets against known bones and finite/unit transforms.
        let mut seen_sockets = BTreeSet::new();
        for sock in &sockets {
            if sock.socket_id.trim().is_empty() {
                return Err(SolverError::Contract(MotionV2Error::EmptyIdentifier {
                    field: "socket.socketId".to_string(),
                }));
            }
            if !seen_sockets.insert(sock.socket_id.as_str()) {
                return Err(SolverError::Contract(MotionV2Error::DuplicateIdentifier {
                    kind: "socket".to_string(),
                    id: sock.socket_id.clone(),
                }));
            }
            if !index_by_name.contains_key(&sock.parent_bone) {
                return Err(SolverError::MissingBone {
                    bone: sock.parent_bone.clone(),
                    context: format!("socket '{}'", sock.socket_id),
                });
            }
            if !vec3_is_finite(sock.local_offset_m) {
                return Err(SolverError::InvalidBindPose {
                    reason: format!("non-finite local_offset_m on socket '{}'", sock.socket_id),
                });
            }
            quat_validate_unit(&sock.socket_id, sock.local_rotation)?;
        }

        let mut rig = Self {
            rig_id,
            topology,
            bones,
            parent_indices,
            index_by_name,
            root_translator_index,
            bound_anchors,
            capabilities,
            sockets,
            bind_world_state: FkSkeletonState {
                transforms: Vec::new(),
            },
        };
        let bind_rots = rig.immutable_bind_rotations();
        rig.bind_world_state =
            rig.compute_fk([0.0, 0.0, 0.0], &bind_rots, [0.0, 0.0, 0.0], QUAT_IDENTITY)?;
        Ok(rig)
    }

    /// Validate that all required topology bones and non-optional limb chains exist
    /// and satisfy anatomical axis, `bendSign`, and positive bind-segment length laws.
    pub fn validate_against_topology(&self, topo: &RigTopologySpec) -> Result<(), SolverError> {
        if topo.id != self.topology {
            return Err(SolverError::InvalidBindPose {
                reason: format!(
                    "rig topology {:?} does not match spec {:?}",
                    self.topology, topo.id
                ),
            });
        }
        for req_bone in &topo.required_bones {
            if !self.index_by_name.contains_key(req_bone) {
                return Err(SolverError::MissingBone {
                    bone: req_bone.clone(),
                    context: format!("topology '{}' requiredBones", topo.id.as_str()),
                });
            }
        }
        for limb in &topo.limbs {
            let all_present = limb
                .bones
                .iter()
                .all(|b| self.index_by_name.contains_key(b));
            if limb.optional && !all_present {
                continue;
            }
            validate_limb_chain_spec(topo.id, limb, self)?;
        }
        Ok(())
    }

    /// Build a `RigBindingSummary` for `MotionContractBundle::check_activity_capability`.
    pub fn to_binding_summary(&self) -> RigBindingSummary {
        RigBindingSummary {
            rig_id: self.rig_id.clone(),
            topology: self.topology,
            bound_bones: self.index_by_name.keys().cloned().collect(),
            bound_anchors: self.bound_anchors.clone(),
            capabilities: self.capabilities.clone(),
        }
    }

    #[inline]
    pub fn bone_index(&self, name: &str) -> Option<usize> {
        self.index_by_name.get(name).copied()
    }

    #[inline]
    pub fn bone_count(&self) -> usize {
        self.bones.len()
    }

    pub fn bone_names(&self) -> Vec<String> {
        self.bones.iter().map(|b| b.name.clone()).collect()
    }

    /// Stage 1 helper: clone immutable bind-pose local rotations into a fresh scratch buffer.
    pub fn immutable_bind_rotations(&self) -> Vec<[f32; 4]> {
        self.bones.iter().map(|b| b.bind_local_rotation).collect()
    }

    /// Compute full-skeleton Forward Kinematics in one deterministic linear pass.
    /// Enforces zero-detachment pivot lock: only `root_translator_index` receives `root_delta_m`.
    pub fn compute_fk(
        &self,
        root_delta_m: [f32; 3],
        local_rotations: &[[f32; 4]],
        actor_world_pos: [f32; 3],
        actor_world_rot: [f32; 4],
    ) -> Result<FkSkeletonState, SolverError> {
        if !vec3_is_finite(root_delta_m) {
            return Err(SolverError::Contract(MotionV2Error::InvalidVector {
                field: "rootDeltaM".to_string(),
            }));
        }
        if !vec3_is_finite(actor_world_pos) {
            return Err(SolverError::Contract(MotionV2Error::InvalidVector {
                field: "actorWorldPos".to_string(),
            }));
        }
        let actor_rot = quat_validate_unit("actor_world_rot", actor_world_rot)?;
        if local_rotations.len() != self.bones.len() {
            return Err(SolverError::Contract(
                MotionV2Error::PoseFrameLengthMismatch {
                    bone_count: self.bones.len(),
                    rotation_count: local_rotations.len(),
                },
            ));
        }

        let mut transforms = Vec::with_capacity(self.bones.len());
        for (idx, bone) in self.bones.iter().enumerate() {
            let local_q = quat_validate_unit(&bone.name, local_rotations[idx])?;
            let (parent_pos, parent_rot) = match self.parent_indices[idx] {
                Some(p_idx) => {
                    let p: BoneWorldTransform = transforms[p_idx];
                    (p.position_m, p.rotation)
                }
                None => (actor_world_pos, actor_rot),
            };
            let local_offset = if idx == self.root_translator_index {
                vec3_add(bone.pivot_local_m, root_delta_m)
            } else {
                bone.pivot_local_m
            };
            let world_pos = vec3_add(parent_pos, quat_rotate_vec3(parent_rot, local_offset));
            let world_rot = quat_normalize(quat_mul(parent_rot, local_q)).ok_or_else(|| {
                SolverError::InvalidBoneRotation {
                    bone: bone.name.clone(),
                    reason: "FK composed quaternion collapsed to zero norm".to_string(),
                }
            })?;
            transforms.push(BoneWorldTransform {
                position_m: world_pos,
                rotation: world_rot,
            });
        }
        Ok(FkSkeletonState { transforms })
    }
}

// ============================================================================
// Joint ROM Limits, Limb Polarity Validation, and Clamping
// ============================================================================

/// Strict unidirectional hinge lock preventing joint hyperextension or inversion.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum UnidirectionalLock {
    None,
    PositiveOnly,
    NegativeOnly,
}

/// Per-bone local Euler ROM limits (radians, intrinsic `XYZ`) plus anatomical hinge axis metadata.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct JointRomLimit {
    pub rx: [f32; 2],
    pub ry: [f32; 2],
    pub rz: [f32; 2],
    pub bend_cone_rad: Option<f32>,
    pub unidirectional_lock: UnidirectionalLock,
    pub bend_sign: i8,
    pub flexion_axis: [f32; 3],
}

impl JointRomLimit {
    /// Validate numerical finiteness, bound ordering, unit axis, and `bend_sign` consistency.
    pub fn validate(&self, bone_name: &str) -> Result<(), SolverError> {
        for (axis_name, pair) in [("rx", self.rx), ("ry", self.ry), ("rz", self.rz)] {
            if !pair[0].is_finite() || !pair[1].is_finite() || pair[0] > pair[1] {
                return Err(SolverError::InvalidInputValue {
                    field: format!("{bone_name}.{axis_name}"),
                    reason: format!("invalid range [{}, {}]", pair[0], pair[1]),
                });
            }
        }
        if let Some(cone) = self.bend_cone_rad {
            if !cone.is_finite() || cone <= 0.0 || cone >= std::f32::consts::FRAC_PI_2 {
                return Err(SolverError::InvalidInputValue {
                    field: format!("{bone_name}.bendConeRad"),
                    reason: format!("cone {cone} must lie in (0, pi/2)"),
                });
            }
        }
        if !matches!(self.bend_sign, -1 | 0 | 1) {
            return Err(SolverError::IllegalBendSign {
                limb_id: bone_name.to_string(),
                expected: 0,
                actual: self.bend_sign,
            });
        }
        if !is_unit_axis(self.flexion_axis) {
            return Err(SolverError::IllegalJointAxis {
                bone_or_limb: bone_name.to_string(),
                reason: format!(
                    "flexion_axis {:?} must be finite and unit length",
                    self.flexion_axis
                ),
            });
        }
        // If bend_sign is explicitly +/-1 on primary sagittal X hinge, enforce sign lock compatibility.
        let primary_x = self.flexion_axis[0].abs() > 0.9;
        if primary_x {
            if self.bend_sign == 1 && (self.rx[0] < -0.05 || self.rx[1] <= 0.0) {
                return Err(SolverError::IllegalBendSign {
                    limb_id: bone_name.to_string(),
                    expected: 1,
                    actual: self.bend_sign,
                });
            }
            if self.bend_sign == -1 && (self.rx[1] > 0.05 || self.rx[0] >= 0.0) {
                return Err(SolverError::IllegalBendSign {
                    limb_id: bone_name.to_string(),
                    expected: -1,
                    actual: self.bend_sign,
                });
            }
        }
        Ok(())
    }
}

/// Complete ROM table and validated limb polarity catalog for one rig topology.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct JointRomTable {
    pub topology: RigTopologyId,
    pub limits: BTreeMap<String, JointRomLimit>,
    pub limbs: BTreeMap<String, LimbChainSpec>,
}

/// Diagnostic record emitted whenever ROM clamping modifies a bone rotation.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct RomClampDetail {
    pub bone_name: String,
    pub pre_euler_rad: [f32; 3],
    pub post_euler_rad: [f32; 3],
    pub inversion_prevented: bool,
    pub clamped_axes: Vec<String>,
}

/// Diagnostic record emitted if a joint inversion or pole flip is ever detected.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct InversionReport {
    pub limb_id: String,
    pub bone_name: String,
    pub expected_bend_sign: i8,
    pub measured_flexion_rad: f32,
    pub pole_alignment_dot: f32,
    pub detail: String,
}

/// Strictly validate a `LimbChainSpec` against right-handed axis laws, unified `bendSign`
/// polarity rules, and `RigBindPose` bone chain parent-child connectivity and segment lengths.
pub fn validate_limb_chain_spec(
    topology: RigTopologyId,
    limb: &LimbChainSpec,
    rig: &RigBindPose,
) -> Result<(), SolverError> {
    if limb.bones.is_empty() {
        return Err(SolverError::InvalidBindPose {
            reason: format!("limb '{}' has an empty bone list", limb.id),
        });
    }
    if !is_unit_axis(limb.flexion_axis) {
        return Err(SolverError::IllegalJointAxis {
            bone_or_limb: format!("{}.{}", topology.as_str(), limb.id),
            reason: format!("flexionAxis {:?} is not a finite unit vector", limb.flexion_axis),
        });
    }
    if !is_unit_axis(limb.pole_local) {
        return Err(SolverError::IllegalJointAxis {
            bone_or_limb: format!("{}.{}", topology.as_str(), limb.id),
            reason: format!("poleLocal {:?} is not a finite unit vector", limb.pole_local),
        });
    }
    if !matches!(limb.bend_sign, -1 | 0 | 1) {
        return Err(SolverError::IllegalBendSign {
            limb_id: limb.id.clone(),
            expected: 0,
            actual: limb.bend_sign,
        });
    }
    // For single-axis hinges (bend_sign != 0), flexion_axis and pole_local must define a non-degenerate plane.
    if limb.bend_sign != 0 {
        let axis_dot_pole = vec3_dot(limb.flexion_axis, limb.pole_local).abs();
        if axis_dot_pole > 0.99 {
            return Err(SolverError::IllegalJointAxis {
                bone_or_limb: format!("{}.{}", topology.as_str(), limb.id),
                reason: format!(
                    "flexionAxis {:?} and poleLocal {:?} are collinear (|dot|={axis_dot_pole:.4})",
                    limb.flexion_axis, limb.pole_local
                ),
            });
        }
    }

    // Enforce unified bendSign polarity law per anatomical limb role.
    match limb.role {
        LimbRole::Foreleg | LimbRole::HumanoidLeg => {
            if limb.bend_sign != 1 {
                return Err(SolverError::IllegalBendSign {
                    limb_id: limb.id.clone(),
                    expected: 1,
                    actual: limb.bend_sign,
                });
            }
            if limb.pole_local[2] <= 0.1 {
                return Err(SolverError::IllegalJointAxis {
                    bone_or_limb: limb.id.clone(),
                    reason: format!(
                        "foreleg/humanoid knee requires +Z poleLocal, got {:?}",
                        limb.pole_local
                    ),
                });
            }
        }
        LimbRole::Hindleg | LimbRole::AvianLeg | LimbRole::Arm => {
            if limb.bend_sign != -1 {
                return Err(SolverError::IllegalBendSign {
                    limb_id: limb.id.clone(),
                    expected: -1,
                    actual: limb.bend_sign,
                });
            }
            if limb.pole_local[2] >= -0.1 {
                return Err(SolverError::IllegalJointAxis {
                    bone_or_limb: limb.id.clone(),
                    reason: format!(
                        "hindleg/avian intertarsal/elbow requires -Z poleLocal, got {:?}",
                        limb.pole_local
                    ),
                });
            }
        }
        LimbRole::Wing | LimbRole::Fin | LimbRole::ArthropodLeg => {}
    }

    let [min_rad, max_rad] = limb.flexion_range_rad;
    if !min_rad.is_finite() || !max_rad.is_finite() || min_rad > max_rad {
        return Err(SolverError::Contract(MotionV2Error::InvalidFlexionRange {
            topology,
            limb_id: limb.id.clone(),
            min_rad,
            max_rad,
        }));
    }
    if limb.bend_sign == 1 && (min_rad < -0.05 || max_rad <= 0.0) {
        return Err(SolverError::IllegalBendSign {
            limb_id: limb.id.clone(),
            expected: 1,
            actual: limb.bend_sign,
        });
    }
    if limb.bend_sign == -1 && (max_rad > 0.25 || min_rad >= 0.0) {
        return Err(SolverError::IllegalBendSign {
            limb_id: limb.id.clone(),
            expected: -1,
            actual: limb.bend_sign,
        });
    }

    // Verify every bone in the chain exists, forms a parent->child chain, and has non-zero segments.
    let mut prev_idx: Option<usize> = None;
    for bone_name in &limb.bones {
        let idx = rig.bone_index(bone_name).ok_or_else(|| SolverError::MissingBone {
            bone: bone_name.clone(),
            context: format!("limb '{}'", limb.id),
        })?;
        if let Some(expected_parent) = prev_idx {
            if rig.parent_indices[idx] != Some(expected_parent) {
                return Err(SolverError::InvalidBindPose {
                    reason: format!(
                        "limb '{}' chain broken: '{}' is not a direct child of '{}'",
                        limb.id, bone_name, rig.bones[expected_parent].name
                    ),
                });
            }
            let seg_len = vec3_len(rig.bones[idx].pivot_local_m);
            if seg_len < MIN_SEGMENT_LEN_M {
                return Err(SolverError::DegenerateLimbSegment {
                    limb_id: limb.id.clone(),
                    segment: format!("{}->{}", rig.bones[expected_parent].name, bone_name),
                    length_m: seg_len,
                });
            }
        }
        prev_idx = Some(idx);
    }

    Ok(())
}

impl JointRomTable {
    /// Build an authoritative `JointRomTable` for `rig` from `RigTopologySpec` and `JointAliasTable`.
    pub fn from_topology_and_aliases(
        topo: &RigTopologySpec,
        aliases: &JointAliasTable,
        rig: &RigBindPose,
    ) -> Result<Self, SolverError> {
        rig.validate_against_topology(topo)?;

        let mut alias_rom_by_name: BTreeMap<&str, (&str, LimbSide)> = BTreeMap::new();
        for joint in &aliases.canonical_joints {
            alias_rom_by_name.insert(
                joint.canonical_name.as_str(),
                (joint.rom_key.as_str(), joint.side),
            );
        }

        let mut limits = BTreeMap::new();
        for bone in &rig.bones {
            let (rom_key, side) = if let Some(explicit) = &bone.rom_key {
                (explicit.as_str(), bone.side)
            } else if let Some(&(key, alias_side)) = alias_rom_by_name.get(bone.name.as_str()) {
                (key, alias_side)
            } else {
                (infer_rom_key(&bone.name), infer_side(&bone.name, bone.side))
            };
            let limit = default_rom_limit_for_key(rom_key, side, topo.id, &bone.name);
            limit.validate(&bone.name)?;
            limits.insert(bone.name.clone(), limit);
        }

        // Overlay authoritative limb hinge specs from RigTopologySpec (exact bendSign + flexionRangeRad).
        let mut limbs = BTreeMap::new();
        for limb in &topo.limbs {
            let all_present = limb
                .bones
                .iter()
                .all(|b| rig.index_by_name.contains_key(b));
            if limb.optional && !all_present {
                continue;
            }
            validate_limb_chain_spec(topo.id, limb, rig)?;
            limbs.insert(limb.id.clone(), limb.clone());

            if limb.bones.len() >= 2 {
                let hinge_bone = &limb.bones[1];
                let hinge_limit = build_hinge_rom_limit(limb);
                hinge_limit.validate(hinge_bone)?;
                limits.insert(hinge_bone.clone(), hinge_limit);
            }
        }

        Ok(Self {
            topology: topo.id,
            limits,
            limbs,
        })
    }

    /// Register or override a single bone's ROM limit after validating finiteness and axis laws.
    pub fn set_limit(
        &mut self,
        bone: impl Into<String>,
        limit: JointRomLimit,
    ) -> Result<(), SolverError> {
        let bone = bone.into();
        limit.validate(&bone)?;
        self.limits.insert(bone, limit);
        Ok(())
    }

    /// Replace or add a validated limb chain spec (for testing custom/illegal limb specs).
    pub fn register_limb(
        &mut self,
        limb: LimbChainSpec,
        rig: &RigBindPose,
    ) -> Result<(), SolverError> {
        validate_limb_chain_spec(self.topology, &limb, rig)?;
        if limb.bones.len() >= 2 {
            let hinge_bone = &limb.bones[1];
            let hinge_limit = build_hinge_rom_limit(&limb);
            hinge_limit.validate(hinge_bone)?;
            self.limits.insert(hinge_bone.clone(), hinge_limit);
        }
        self.limbs.insert(limb.id.clone(), limb);
        Ok(())
    }

    pub fn limit_for(&self, bone: &str) -> Option<&JointRomLimit> {
        self.limits.get(bone)
    }

    pub fn limb(&self, limb_id: &str) -> Option<&LimbChainSpec> {
        self.limbs.get(limb_id)
    }

    /// Locate a limb chain whose end-effector bone matches `bone_name`.
    pub fn limb_for_end_bone(&self, bone_name: &str) -> Option<&LimbChainSpec> {
        self.limbs
            .values()
            .find(|limb| limb.bones.last().map(String::as_str) == Some(bone_name))
    }
}

fn build_hinge_rom_limit(limb: &LimbChainSpec) -> JointRomLimit {
    let [min_rad, max_rad] = limb.flexion_range_rad;
    let is_z_hinge = limb.flexion_axis[2].abs() > 0.9;
    if is_z_hinge {
        // Wing elbow hinges around local +Z.
        let lock = if limb.bend_sign < 0 && max_rad <= 0.0 {
            UnidirectionalLock::NegativeOnly
        } else if limb.bend_sign > 0 && min_rad >= 0.0 {
            UnidirectionalLock::PositiveOnly
        } else {
            UnidirectionalLock::None
        };
        return JointRomLimit {
            rx: [-0.3142, 0.3142],
            ry: [-0.2618, 0.2618],
            rz: [min_rad, max_rad],
            bend_cone_rad: None,
            unidirectional_lock: lock,
            bend_sign: limb.bend_sign,
            flexion_axis: limb.flexion_axis,
        };
    }

    let (ry, rz) = match limb.role {
        LimbRole::Arm => ([-0.2618, 0.2618], [-0.0873, 0.0873]),
        _ => ([-0.1047, 0.1047], [-0.0698, 0.0698]),
    };
    let (rx, lock) = match limb.bend_sign {
        1 => ([min_rad.max(0.0), max_rad], UnidirectionalLock::PositiveOnly),
        -1 => ([min_rad, max_rad.min(0.0)], UnidirectionalLock::NegativeOnly),
        _ => ([min_rad, max_rad], UnidirectionalLock::None),
    };
    JointRomLimit {
        rx,
        ry,
        rz,
        bend_cone_rad: None,
        unidirectional_lock: lock,
        bend_sign: limb.bend_sign,
        flexion_axis: limb.flexion_axis,
    }
}

/// Clamp a single bone's local quaternion against its `JointRomLimit` relative to `bind_rot`.
/// Enforces per-axis bounds, unidirectional hinge polarity locks, and pitch-yaw bend cone cap.
pub fn clamp_joint_rotation(
    bone_name: &str,
    bind_rot: [f32; 4],
    local_rot: [f32; 4],
    limit: &JointRomLimit,
) -> Result<([f32; 4], Option<RomClampDetail>), SolverError> {
    let bind_q = quat_validate_unit(bone_name, bind_rot)?;
    let cur_q = quat_validate_unit(bone_name, local_rot)?;
    let delta_q = quat_normalize(quat_mul(quat_conjugate(bind_q), cur_q)).unwrap_or(QUAT_IDENTITY);
    let pre = quat_to_euler_xyz(delta_q);

    let mut rx = pre[0];
    let mut ry = pre[1];
    let mut rz = pre[2];
    let mut inversion_prevented = false;

    let is_z_hinge = limit.flexion_axis[2].abs() > 0.9;

    // 1. Check unidirectional polarity inversion BEFORE range clamping for exact diagnostics.
    if !is_z_hinge {
        match limit.unidirectional_lock {
            UnidirectionalLock::PositiveOnly if rx < -INVERSION_ANGLE_EPSILON => {
                inversion_prevented = true;
            }
            UnidirectionalLock::NegativeOnly if rx > INVERSION_ANGLE_EPSILON => {
                inversion_prevented = true;
            }
            _ => {}
        }
    } else {
        match limit.unidirectional_lock {
            UnidirectionalLock::PositiveOnly if rz < -INVERSION_ANGLE_EPSILON => {
                inversion_prevented = true;
            }
            UnidirectionalLock::NegativeOnly if rz > INVERSION_ANGLE_EPSILON => {
                inversion_prevented = true;
            }
            _ => {}
        }
    }

    // 2. Clamp rx, ry, rz to joint ROM envelope.
    rx = rx.clamp(limit.rx[0], limit.rx[1]);
    ry = ry.clamp(limit.ry[0], limit.ry[1]);
    rz = rz.clamp(limit.rz[0], limit.rz[1]);

    // 3. Enforce unidirectional hinge lock with zero hyperextension tolerance.
    if !is_z_hinge {
        match limit.unidirectional_lock {
            UnidirectionalLock::PositiveOnly => rx = rx.max(0.0),
            UnidirectionalLock::NegativeOnly => rx = rx.min(0.0),
            UnidirectionalLock::None => {}
        }
    } else {
        match limit.unidirectional_lock {
            UnidirectionalLock::PositiveOnly => rz = rz.max(0.0),
            UnidirectionalLock::NegativeOnly => rz = rz.min(0.0),
            UnidirectionalLock::None => {}
        }
    }

    // 4. Simultaneous pitch+yaw bend cone cap (matches JointConstraints.js commitJoint).
    if let Some(cone) = limit.bend_cone_rad {
        let mag = rx.hypot(ry);
        if mag > cone && mag > 1e-8 {
            let scale = cone / mag;
            rx *= scale;
            ry *= scale;
        }
    }

    let post = [rx, ry, rz];
    let mut clamped_axes = Vec::new();
    if (post[0] - pre[0]).abs() > ROM_CHANGE_EPSILON {
        clamped_axes.push("rx".to_string());
    }
    if (post[1] - pre[1]).abs() > ROM_CHANGE_EPSILON {
        clamped_axes.push("ry".to_string());
    }
    if (post[2] - pre[2]).abs() > ROM_CHANGE_EPSILON {
        clamped_axes.push("rz".to_string());
    }

    let clamped_delta = quat_from_euler_xyz(rx, ry, rz);
    let final_q = quat_normalize(quat_mul(bind_q, clamped_delta)).unwrap_or(bind_q);
    let detail = if !clamped_axes.is_empty() || inversion_prevented {
        Some(RomClampDetail {
            bone_name: bone_name.to_string(),
            pre_euler_rad: pre,
            post_euler_rad: post,
            inversion_prevented,
            clamped_axes,
        })
    } else {
        None
    };
    Ok((final_q, detail))
}

/// Apply ROM and polarity clamping across all non-excluded bones in `local_rotations`.
pub fn clamp_pose_rom(
    rig: &RigBindPose,
    rom_table: &JointRomTable,
    local_rotations: &mut [[f32; 4]],
    excluded_bones: &BTreeSet<String>,
) -> Result<Vec<RomClampDetail>, SolverError> {
    if local_rotations.len() != rig.bone_count() {
        return Err(SolverError::Contract(
            MotionV2Error::PoseFrameLengthMismatch {
                bone_count: rig.bone_count(),
                rotation_count: local_rotations.len(),
            },
        ));
    }
    let mut clamped = Vec::new();
    for (idx, bone) in rig.bones.iter().enumerate() {
        if excluded_bones.contains(&bone.name) {
            continue;
        }
        if let Some(limit) = rom_table.limit_for(&bone.name) {
            let (q_out, detail) =
                clamp_joint_rotation(&bone.name, bone.bind_local_rotation, local_rotations[idx], limit)?;
            local_rotations[idx] = q_out;
            if let Some(rec) = detail {
                clamped.push(rec);
            }
        } else {
            local_rotations[idx] = quat_validate_unit(&bone.name, local_rotations[idx])?;
        }
    }
    Ok(clamped)
}

/// Audit all articulated limb chains after final FK to prove zero joint inversions
/// in both local flexion angle and 3D world-space pole alignment.
pub fn detect_joint_inversions(
    rig: &RigBindPose,
    rom_table: &JointRomTable,
    local_rotations: &[[f32; 4]],
    fk: &FkSkeletonState,
) -> Vec<InversionReport> {
    let mut reports = Vec::new();
    for limb in rom_table.limbs.values() {
        if limb.bend_sign == 0 || limb.bones.len() < 2 {
            continue;
        }
        let hinge_name = &limb.bones[1];
        let Some(hinge_idx) = rig.bone_index(hinge_name) else {
            continue;
        };
        let bind_q = rig.bones[hinge_idx].bind_local_rotation;
        let cur_q = local_rotations[hinge_idx];
        let delta_q = quat_normalize(quat_mul(quat_conjugate(bind_q), cur_q)).unwrap_or(QUAT_IDENTITY);
        let euler = quat_to_euler_xyz(delta_q);
        let is_z_hinge = limb.flexion_axis[2].abs() > 0.9;
        let measured = if is_z_hinge { euler[2] } else { euler[0] };

        let angle_inverted = match limb.bend_sign {
            1 => measured < -INVERSION_ANGLE_EPSILON,
            -1 => {
                if is_z_hinge {
                    measured > limb.flexion_range_rad[1] + INVERSION_ANGLE_EPSILON
                } else {
                    measured > INVERSION_ANGLE_EPSILON
                }
            }
            _ => false,
        };

        // 3D world-space pole alignment check for 3-bone articulated chains (hip -> knee -> foot).
        let mut pole_dot = 1.0_f32;
        let mut geom_inverted = false;
        if !is_z_hinge && limb.bones.len() >= 3 {
            if let (Some(upper_idx), Some(end_idx)) =
                (rig.bone_index(&limb.bones[0]), rig.bone_index(&limb.bones[2]))
            {
                let hip = fk.transforms[upper_idx].position_m;
                let knee = fk.transforms[hinge_idx].position_m;
                let end = fk.transforms[end_idx].position_m;
                let chord = vec3_sub(end, hip);
                if let Some(chord_dir) = vec3_normalize(chord) {
                    let knee_off = vec3_sub(knee, hip);
                    let knee_perp =
                        vec3_sub(knee_off, vec3_scale(chord_dir, vec3_dot(knee_off, chord_dir)));
                    // Only judge geometric pole direction when the hinge has non-trivial sagittal
                    // bend; ignore sub-centimeter lateral ry/rz carrying-angle coupling at rx == 0.
                    if vec3_len(knee_perp) > 0.008 {
                        let parent_rot = rig.parent_indices[upper_idx]
                            .map(|p| fk.transforms[p].rotation)
                            .unwrap_or(QUAT_IDENTITY);
                        let pole_world = quat_rotate_vec3(parent_rot, limb.pole_local);
                        let pole_perp = vec3_sub(
                            pole_world,
                            vec3_scale(chord_dir, vec3_dot(pole_world, chord_dir)),
                        );
                        if let (Some(k_hat), Some(p_hat)) =
                            (vec3_normalize(knee_perp), vec3_normalize(pole_perp))
                        {
                            pole_dot = vec3_dot(k_hat, p_hat);
                            let sagittal_proj_m = vec3_dot(knee_perp, p_hat);
                            if pole_dot < -0.15 && sagittal_proj_m < -0.008 {
                                geom_inverted = true;
                            }
                        }
                    }
                }
            }
        }

        if angle_inverted || geom_inverted {
            reports.push(InversionReport {
                limb_id: limb.id.clone(),
                bone_name: hinge_name.clone(),
                expected_bend_sign: limb.bend_sign,
                measured_flexion_rad: measured,
                pole_alignment_dot: pole_dot,
                detail: format!(
                    "expected bendSign={}, measured_rad={:.4}, pole_dot={:.4}",
                    limb.bend_sign, measured, pole_dot
                ),
            });
        }
    }
    reports
}

fn is_unit_axis(v: [f32; 3]) -> bool {
    vec3_is_finite(v) && (vec3_len(v) - 1.0).abs() <= AXIS_NORM_EPSILON
}

fn infer_rom_key(bone_name: &str) -> &'static str {
    let lower = bone_name.to_ascii_lowercase();
    if lower == "root" || lower == "pelvis" || lower == "hips" {
        return "pelvis";
    }
    if lower.starts_with("spine") {
        return "spine";
    }
    if lower == "chest" || lower == "torso" || lower == "core" {
        return "torso";
    }
    if lower.starts_with("neck") {
        return "neck";
    }
    if lower == "head" {
        return "head";
    }
    if lower == "jaw" {
        return "jaw";
    }
    if lower.starts_with("eyelid") || lower.starts_with("brow") {
        return "face_feature";
    }
    if lower.starts_with("ear") {
        return "ear";
    }
    if lower.starts_with("tail") {
        return "tail";
    }
    if lower.starts_with("wing") && lower.contains("elbow") {
        return "wing_elbow";
    }
    if lower.starts_with("wing") && lower.contains("wrist") {
        return "wing_wrist_outer";
    }
    if lower.starts_with("wing") {
        return "wing_shoulder";
    }
    if lower.starts_with("shoulder") || lower.starts_with("upperarm") {
        return "arm_upper";
    }
    if lower.starts_with("forearm") || lower.starts_with("hand") {
        return "arm_lower";
    }
    if lower.starts_with("thigh") || lower.ends_with("_upper") {
        return "leg_upper";
    }
    if lower.starts_with("shin") {
        return "leg_lower_plantigrade";
    }
    if lower.starts_with("foot") {
        return "foot_ankle";
    }
    if lower.starts_with("fin") {
        return "fin";
    }
    if lower.starts_with("pincer") {
        return "pincer";
    }
    if lower.starts_with("tentacle") {
        return "tentacle";
    }
    "limb_generic"
}

fn infer_side(bone_name: &str, fallback: LimbSide) -> LimbSide {
    if fallback != LimbSide::Center {
        return fallback;
    }
    if bone_name.ends_with(".L")
        || bone_name.contains("_L_")
        || bone_name.ends_with("_L")
        || bone_name.contains("_FL")
        || bone_name.contains("_BL")
    {
        LimbSide::Left
    } else if bone_name.ends_with(".R")
        || bone_name.contains("_R_")
        || bone_name.ends_with("_R")
        || bone_name.contains("_FR")
        || bone_name.contains("_BR")
    {
        LimbSide::Right
    } else {
        LimbSide::Center
    }
}

fn default_rom_limit_for_key(
    rom_key: &str,
    side: LimbSide,
    topology: RigTopologyId,
    bone_name: &str,
) -> JointRomLimit {
    // Facial eyelids and brows use dedicated bounded limits.
    if bone_name.starts_with("eyelid") || bone_name.starts_with("brow") {
        return JointRomLimit {
            rx: [-0.65, 0.65],
            ry: [-0.25, 0.25],
            rz: [-0.45, 0.45],
            bend_cone_rad: None,
            unidirectional_lock: UnidirectionalLock::None,
            bend_sign: 0,
            flexion_axis: [1.0, 0.0, 0.0],
        };
    }

    // Hand wrist is bidirectional (unlike elbow unidirectional negative lock).
    if bone_name.starts_with("hand.") {
        return JointRomLimit {
            rx: [-1.10, 1.10],
            ry: [-0.55, 0.55],
            rz: [-0.65, 0.65],
            bend_cone_rad: None,
            unidirectional_lock: UnidirectionalLock::None,
            bend_sign: 0,
            flexion_axis: [1.0, 0.0, 0.0],
        };
    }

    match rom_key {
        "pelvis" => JointRomLimit {
            rx: [-0.6283, 0.6632],
            ry: [-0.8727, 0.8727],
            rz: [-0.4189, 0.4189],
            bend_cone_rad: None,
            unidirectional_lock: UnidirectionalLock::None,
            bend_sign: 0,
            flexion_axis: [1.0, 0.0, 0.0],
        },
        "spine" => JointRomLimit {
            rx: [-0.5585, 0.733],
            ry: [-0.6632, 0.6632],
            rz: [-0.4538, 0.4538],
            bend_cone_rad: None,
            unidirectional_lock: UnidirectionalLock::None,
            bend_sign: 0,
            flexion_axis: [1.0, 0.0, 0.0],
        },
        "torso" => JointRomLimit {
            rx: [-0.6283, 0.8029],
            ry: [-0.733, 0.733],
            rz: [-0.4887, 0.4887],
            bend_cone_rad: None,
            unidirectional_lock: UnidirectionalLock::None,
            bend_sign: 0,
            flexion_axis: [1.0, 0.0, 0.0],
        },
        "neck" => JointRomLimit {
            rx: [-0.6981, 0.733],
            ry: [-0.9076, 0.9076],
            rz: [-0.4887, 0.4887],
            bend_cone_rad: None,
            unidirectional_lock: UnidirectionalLock::None,
            bend_sign: 0,
            flexion_axis: [1.0, 0.0, 0.0],
        },
        "head" => JointRomLimit {
            rx: [-0.733, 0.733],
            ry: [-1.0472, 1.0472],
            rz: [-0.5236, 0.5236],
            bend_cone_rad: None,
            unidirectional_lock: UnidirectionalLock::None,
            bend_sign: 0,
            flexion_axis: [1.0, 0.0, 0.0],
        },
        "jaw" => JointRomLimit {
            rx: [0.0, 0.7156],
            ry: [0.0, 0.0],
            rz: [0.0, 0.0],
            bend_cone_rad: None,
            unidirectional_lock: UnidirectionalLock::PositiveOnly,
            bend_sign: 1,
            flexion_axis: [1.0, 0.0, 0.0],
        },
        "leg_upper" => {
            let rx = match topology {
                RigTopologyId::Humanoid => [-1.60, 0.75],
                RigTopologyId::Avian => [-1.15, 1.35],
                _ => [-1.30, 1.05],
            };
            let rz = match side {
                LimbSide::Left => [-0.733, 0.1745],
                LimbSide::Right => [-0.1745, 0.733],
                LimbSide::Center => [-0.733, 0.733],
            };
            JointRomLimit {
                rx,
                ry: [-0.45, 0.45],
                rz,
                bend_cone_rad: None,
                unidirectional_lock: UnidirectionalLock::None,
                bend_sign: 0,
                flexion_axis: [1.0, 0.0, 0.0],
            }
        }
        "leg_lower_plantigrade" => JointRomLimit {
            rx: [0.0, 2.3038],
            ry: [-0.1047, 0.1047],
            rz: [-0.0698, 0.0698],
            bend_cone_rad: None,
            unidirectional_lock: UnidirectionalLock::PositiveOnly,
            bend_sign: 1,
            flexion_axis: [1.0, 0.0, 0.0],
        },
        "leg_lower_digitigrade" => JointRomLimit {
            rx: [-2.0595, 0.0],
            ry: [-0.1047, 0.1047],
            rz: [-0.0698, 0.0698],
            bend_cone_rad: None,
            unidirectional_lock: UnidirectionalLock::NegativeOnly,
            bend_sign: -1,
            flexion_axis: [1.0, 0.0, 0.0],
        },
        "foot_ankle" => JointRomLimit {
            rx: [-0.6632, 0.733],
            ry: [-0.2094, 0.2094],
            rz: [-0.2618, 0.2618],
            bend_cone_rad: Some(0.733),
            unidirectional_lock: UnidirectionalLock::None,
            bend_sign: 0,
            flexion_axis: [1.0, 0.0, 0.0],
        },
        "arm_upper" => {
            let rz = match side {
                LimbSide::Left => [-1.6581, 0.1396],
                LimbSide::Right => [-0.1396, 1.6581],
                LimbSide::Center => [-1.6581, 1.6581],
            };
            JointRomLimit {
                rx: [-2.1817, 0.9599],
                ry: [-0.7854, 0.7854],
                rz,
                bend_cone_rad: None,
                unidirectional_lock: UnidirectionalLock::None,
                bend_sign: 0,
                flexion_axis: [1.0, 0.0, 0.0],
            }
        }
        "arm_lower" => JointRomLimit {
            rx: [-2.3562, 0.0],
            ry: [-0.2618, 0.2618],
            rz: [-0.0873, 0.0873],
            bend_cone_rad: None,
            unidirectional_lock: UnidirectionalLock::NegativeOnly,
            bend_sign: -1,
            flexion_axis: [1.0, 0.0, 0.0],
        },
        "wing_shoulder" => {
            let rz = match side {
                LimbSide::Left => [-1.6581, 0.2618],
                LimbSide::Right => [-0.2618, 1.6581],
                LimbSide::Center => [-1.4835, 1.4835],
            };
            JointRomLimit {
                rx: [-0.5585, 0.5585],
                ry: [-0.8029, 0.8029],
                rz,
                bend_cone_rad: Some(0.8727),
                unidirectional_lock: UnidirectionalLock::None,
                bend_sign: 0,
                flexion_axis: [0.0, 0.0, 1.0],
            }
        }
        "wing_elbow" => JointRomLimit {
            rx: [-0.3142, 0.3142],
            ry: [-0.2618, 0.2618],
            rz: [-1.6581, 0.2094],
            bend_cone_rad: None,
            unidirectional_lock: UnidirectionalLock::None,
            bend_sign: -1,
            flexion_axis: [0.0, 0.0, 1.0],
        },
        "wing_wrist_outer" => JointRomLimit {
            rx: [-0.4363, 0.6109],
            ry: [-0.3491, 0.3491],
            rz: [-1.309, 1.309],
            bend_cone_rad: None,
            unidirectional_lock: UnidirectionalLock::None,
            bend_sign: 0,
            flexion_axis: [0.0, 0.0, 1.0],
        },
        "tail" => JointRomLimit {
            rx: [-0.3142, 0.3142],
            ry: [-0.4189, 0.4189],
            rz: [-0.2269, 0.2269],
            bend_cone_rad: Some(0.4189),
            unidirectional_lock: UnidirectionalLock::None,
            bend_sign: 0,
            flexion_axis: [1.0, 0.0, 0.0],
        },
        "ear" => JointRomLimit {
            rx: [-0.5585, 0.5585],
            ry: [-0.5585, 0.5585],
            rz: [-0.5585, 0.5585],
            bend_cone_rad: Some(0.6109),
            unidirectional_lock: UnidirectionalLock::None,
            bend_sign: 0,
            flexion_axis: [1.0, 0.0, 0.0],
        },
        "fin" => JointRomLimit {
            rx: [-0.5934, 0.5934],
            ry: [-0.5934, 0.5934],
            rz: [-0.5934, 0.5934],
            bend_cone_rad: Some(0.6632),
            unidirectional_lock: UnidirectionalLock::None,
            bend_sign: 0,
            flexion_axis: [0.0, 0.0, 1.0],
        },
        "pincer" => JointRomLimit {
            rx: [-0.6109, 0.6109],
            ry: [-0.4887, 0.4887],
            rz: [-0.7854, 0.7854],
            bend_cone_rad: Some(0.6981),
            unidirectional_lock: UnidirectionalLock::None,
            bend_sign: 0,
            flexion_axis: [1.0, 0.0, 0.0],
        },
        "tentacle" => JointRomLimit {
            rx: [-0.8378, 0.8378],
            ry: [-0.8378, 0.8378],
            rz: [-0.5585, 0.5585],
            bend_cone_rad: Some(0.9076),
            unidirectional_lock: UnidirectionalLock::None,
            bend_sign: 0,
            flexion_axis: [1.0, 0.0, 0.0],
        },
        _ => JointRomLimit {
            rx: [-1.65, 1.65],
            ry: [-1.20, 1.20],
            rz: [-1.25, 1.25],
            bend_cone_rad: None,
            unidirectional_lock: UnidirectionalLock::None,
            bend_sign: 0,
            flexion_axis: [1.0, 0.0, 0.0],
        },
    }
}

fn default_quat_identity() -> [f32; 4] {
    QUAT_IDENTITY
}

fn default_center_side() -> LimbSide {
    LimbSide::Center
}
