//! Authoritative Motion Runtime v2 cross-engine data contract types, validators,
//! and capability rejection rules shared across JS, Rust, and Godot.
//!
//! Spatial & unit invariants:
//! - Right-handed coordinate system: `+Y` up, `+Z` forward, `+X` right, `-X` left.
//! - Length in meters (`m`), angles in radians (`rad`), rotations as local unit
//!   quaternions `[x, y, z, w]`, deterministic simulation timestamps in milliseconds (`ms`).
//! - Downward segment `(0, -1, 0)` rotated by `rx` around `+X` maps to
//!   `(0, -cos(rx), -sin(rx))`: `rx > 0` swings distal tip backward (`-Z`, `bendSign = +1`),
//!   and `rx < 0` swings distal tip forward (`+Z`, `bendSign = -1`).

use std::collections::{BTreeMap, BTreeSet};

use serde::{Deserialize, Serialize};
use thiserror::Error;

use crate::action_timeline::{ActionPhase, ActionTimeline};

/// Current authoritative schema version for `data/motion_library/v2/*.json`.
pub const MOTION_V2_SCHEMA_VERSION: u32 = 2;

/// Maximum permitted final support contact residual after FK revalidation (1 mm).
pub const MAX_CONTACT_RESIDUAL_M: f32 = 0.001;

/// Maximum permitted stance-phase world foot slip per support segment (2 mm).
pub const MAX_STANCE_SLIP_M: f32 = 0.002;

/// Maximum permitted cumulative drift under repeated pose evaluation (0.1 mm).
pub const MAX_REPEATED_EVAL_DRIFT_M: f32 = 0.0001;

/// Maximum permitted cross-engine joint angle discrepancy in degrees (0.5 deg).
pub const MAX_CROSS_ENGINE_ANGLE_DIFF_DEG: f32 = 0.5;

/// Tolerance for unit quaternion norm checks (`|norm - 1.0| <= QUAT_NORM_EPSILON`).
pub const QUAT_NORM_EPSILON: f32 = 1e-3;

/// All 11 canonical Motion v2 rig topologies.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum RigTopologyId {
    Avian,
    Equine,
    Ruminant,
    CanidFelid,
    SwineBear,
    Humanoid,
    Serpentine,
    Aquatic,
    Arachnid,
    WingedDrake,
    SlimeAmorphous,
}

impl RigTopologyId {
    /// Complete ordered list of all 11 canonical rig topologies.
    pub const ALL: [Self; 11] = [
        Self::Avian,
        Self::Equine,
        Self::Ruminant,
        Self::CanidFelid,
        Self::SwineBear,
        Self::Humanoid,
        Self::Serpentine,
        Self::Aquatic,
        Self::Arachnid,
        Self::WingedDrake,
        Self::SlimeAmorphous,
    ];

    /// Canonical snake_case identifier matching JSON contracts.
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::Avian => "avian",
            Self::Equine => "equine",
            Self::Ruminant => "ruminant",
            Self::CanidFelid => "canid_felid",
            Self::SwineBear => "swine_bear",
            Self::Humanoid => "humanoid",
            Self::Serpentine => "serpentine",
            Self::Aquatic => "aquatic",
            Self::Arachnid => "arachnid",
            Self::WingedDrake => "winged_drake",
            Self::SlimeAmorphous => "slime_amorphous",
        }
    }

    /// Returns `true` for 4-legged quadruped topologies whose FL/FR/BL/BR chains stay independent.
    pub const fn is_quadruped(self) -> bool {
        matches!(
            self,
            Self::Equine | Self::Ruminant | Self::CanidFelid | Self::SwineBear
        )
    }
}

impl std::fmt::Display for RigTopologyId {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        f.write_str(self.as_str())
    }
}

/// High-level anatomical body plan family.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum BodyPlan {
    Avian,
    Quadruped,
    Humanoid,
    Serpentine,
    Aquatic,
    Arachnid,
    WingedDrake,
    Amorphous,
}

/// Canonical role of an articulated limb chain.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum LimbRole {
    AvianLeg,
    Foreleg,
    Hindleg,
    HumanoidLeg,
    Arm,
    Wing,
    Fin,
    ArthropodLeg,
}

/// Bilateral laterality marker.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum LimbSide {
    Left,
    Right,
    Center,
}

/// Blend mode for a motion layer channel.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum LayerBlendMode {
    Replace,
    Additive,
    Constraint,
}

/// Conceptual layer group matching Plan §8.3.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum LayerStageGroup {
    Base,
    Posture,
    CombatUpper,
    CombatFull,
    Additive,
    Ik,
    Facial,
    Secondary,
}

/// Exact 10-stage unique pose evaluation and commit pipeline (Plan §8.2).
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum PoseCommitStageId {
    ReadImmutableBindPose,
    SampleBaseLocomotionOrPosture,
    PostureTransitionAndCrossfade,
    UpperBodyCombatAndEquipmentOverride,
    AdditiveBreathHeadLookEarTail,
    JointRomAndContactIkJointSolve,
    ForwardKinematicsRevalidation,
    FaceEyeExpressionIndependentChannel,
    SingleCommitFinalSkeleton,
    SecondaryClothGarmentWeaponFollow,
}

impl PoseCommitStageId {
    /// Complete ordered 10-stage pipeline.
    pub const ALL: [Self; 10] = [
        Self::ReadImmutableBindPose,
        Self::SampleBaseLocomotionOrPosture,
        Self::PostureTransitionAndCrossfade,
        Self::UpperBodyCombatAndEquipmentOverride,
        Self::AdditiveBreathHeadLookEarTail,
        Self::JointRomAndContactIkJointSolve,
        Self::ForwardKinematicsRevalidation,
        Self::FaceEyeExpressionIndependentChannel,
        Self::SingleCommitFinalSkeleton,
        Self::SecondaryClothGarmentWeaponFollow,
    ];

    /// 1-based canonical execution order.
    pub const fn canonical_order(self) -> u8 {
        match self {
            Self::ReadImmutableBindPose => 1,
            Self::SampleBaseLocomotionOrPosture => 2,
            Self::PostureTransitionAndCrossfade => 3,
            Self::UpperBodyCombatAndEquipmentOverride => 4,
            Self::AdditiveBreathHeadLookEarTail => 5,
            Self::JointRomAndContactIkJointSolve => 6,
            Self::ForwardKinematicsRevalidation => 7,
            Self::FaceEyeExpressionIndependentChannel => 8,
            Self::SingleCommitFinalSkeleton => 9,
            Self::SecondaryClothGarmentWeaponFollow => 10,
        }
    }

    /// Returns `true` for stages strictly after the Stage 6 ROM + contact IK solve.
    pub const fn is_after_constraint_solver(self) -> bool {
        self.canonical_order() > Self::JointRomAndContactIkJointSolve.canonical_order()
    }
}

/// Behavioral category for an activity rule.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum ActivityCategory {
    Idle,
    Locomotion,
    PostureRest,
    CombatPhysical,
    CombatMagic,
    CombatHybrid,
    CombatNatural,
    Collapse,
    Death,
}

/// Rest and posture intent matching Plan §5.2 (`RestIntent`).
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum RestIntent {
    Idle,
    Rest,
    Doze,
    Sleep,
    Collapse,
    Death,
}

/// Weapon grip mode matching Plan §9 (`CombatMotionKey.grip`).
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum WeaponGripMode {
    Unarmed,
    OneHand,
    TwoHand,
    Dual,
    Bow,
}

/// Combat action delivery modality (`physical`, `magic`, or `hybrid`).
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum CombatDeliveryKind {
    Physical,
    Magic,
    Hybrid,
}

/// Dominant hand side for combat animations.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
pub enum DominantHand {
    L,
    R,
}

impl Default for DominantHand {
    fn default() -> Self {
        Self::R
    }
}

/// Environmental support surface kind gating locomotion and posture rest.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum SurfaceSupportKind {
    Land,
    Water,
    Air,
    Wall,
    Perch,
    Seat,
    Bed,
    None,
}

impl Default for SurfaceSupportKind {
    fn default() -> Self {
        Self::Land
    }
}

/// Explicit machine-readable capability rejection reasons (never silently fall back to illegal motion).
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(tag = "code", rename_all = "camelCase")]
pub enum CapabilityRejectReason {
    TopologyNotAllowed,
    TopologyExplicitlyForbidden,
    MissingRequiredBone {
        bone: String,
    },
    MissingRequiredCapability {
        capability: String,
    },
    ForbiddenCapability {
        capability: String,
    },
    MissingRequiredAnchor {
        anchor: String,
    },
    UnsupportedSurface {
        surface: SurfaceSupportKind,
    },
    MissingWeapon {
        required_weapon_class: String,
    },
    WeaponGripMismatch {
        required_grip: WeaponGripMode,
        actual_grip: WeaponGripMode,
    },
    BrokenOrMissingLimb {
        limb: String,
    },
    CannotCastMagic,
    Silenced,
    AlertStateBlocksDeepSleep,
    MissingActionTimeline,
    InvalidActionTimeline,
}

/// Authoritative validation and capability rejection error type for Motion Runtime v2.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize, Error)]
#[serde(tag = "errorKind", rename_all = "camelCase")]
pub enum MotionV2Error {
    #[error("unsupported motion_v2 schemaVersion: expected {expected}, got {actual}")]
    UnsupportedSchemaVersion { expected: u32, actual: u32 },
    #[error("required identifier field '{field}' must not be empty")]
    EmptyIdentifier { field: String },
    #[error("duplicate {kind} identifier '{id}'")]
    DuplicateIdentifier { kind: String, id: String },
    #[error("invalid unit convention for '{field}': expected '{expected}', got '{actual}'")]
    InvalidUnitConvention {
        field: String,
        expected: String,
        actual: String,
    },
    #[error("invalid coordinate system '{field}': expected '{expected}', got '{actual}'")]
    InvalidCoordinateSystem {
        field: String,
        expected: String,
        actual: String,
    },
    #[error("missing canonical rig topology '{topology}'")]
    MissingTopology { topology: String },
    #[error("unknown topology '{0}'")]
    UnknownTopology(String),
    #[error("unknown layer '{0}'")]
    UnknownLayer(String),
    #[error("unknown activity '{0}'")]
    UnknownActivity(String),
    #[error("unknown joint '{0}'")]
    UnknownJoint(String),
    #[error("invalid bendSign {value} for {topology}.{limb_id} (expected -1, 0, or 1 matching flexion range)")]
    InvalidBendSign {
        topology: RigTopologyId,
        limb_id: String,
        value: i8,
    },
    #[error("invalid pole or flexion axis vector for {topology}.{limb_id}")]
    InvalidLimbAxis {
        topology: RigTopologyId,
        limb_id: String,
    },
    #[error("invalid flexion range [{min_rad}, {max_rad}] for {topology}.{limb_id}")]
    InvalidFlexionRange {
        topology: RigTopologyId,
        limb_id: String,
        min_rad: f32,
        max_rad: f32,
    },
    #[error("conflicting capability '{capability}' appears in both allowed and forbidden sets for {topology:?}")]
    ConflictingTopologyCapability {
        topology: RigTopologyId,
        capability: String,
    },
    #[error("mirror partner mismatch for joint '{joint}': expected reciprocal partner '{partner}'")]
    MirrorPartnerMismatch { joint: String, partner: String },
    #[error("forbidden joint alias collapse '{alias}' -> '{target}' for topology {topology:?}: {reason}")]
    ForbiddenAliasCollapse {
        alias: String,
        target: String,
        topology: RigTopologyId,
        reason: String,
    },
    #[error("disallowed anchor alias '{alias}' -> '{target}': {reason}")]
    DisallowedAnchorAlias {
        alias: String,
        target: String,
        reason: String,
    },
    #[error("invalid pose commit order: {reason}")]
    InvalidCommitOrder { reason: String },
    #[error("layer '{layer_id}' weight {weight} for bone '{bone}' must be finite in [0.0, 1.0]")]
    InvalidLayerWeight {
        layer_id: String,
        bone: String,
        weight: f32,
    },
    #[error("bone '{bone}' appears in both boneWeights and excludedBones of layer '{layer_id}'")]
    ConflictingLayerBone { layer_id: String, bone: String },
    #[error("layer '{layer_a}' and '{layer_b}' conflict at priority {priority} on bones {overlapping_bones:?}")]
    LayerPriorityConflict {
        layer_a: String,
        layer_b: String,
        priority: u16,
        overlapping_bones: Vec<String>,
    },
    #[error("layer '{layer_id}' violates post-constraint write lock at stage {stage:?}")]
    PostConstraintWriteViolation {
        layer_id: String,
        stage: PoseCommitStageId,
    },
    #[error("activity '{activity_id}' invalid configuration: {reason}")]
    InvalidActivityRule { activity_id: String, reason: String },
    #[error("invalid vector in field '{field}' (non-finite component)")]
    InvalidVector { field: String },
    #[error("invalid unit quaternion for bone '{bone}' (norm={norm})")]
    InvalidQuaternion { bone: String, norm: f32 },
    #[error("pose frame boneNames ({bone_count}) and localRotations ({rotation_count}) length mismatch")]
    PoseFrameLengthMismatch {
        bone_count: usize,
        rotation_count: usize,
    },
    #[error("invalid action timeline order: start={start_ms}, active={active_at_ms}, recover={recover_at_ms}, end={end_ms}")]
    TimelineOrderInvalid {
        start_ms: u64,
        active_at_ms: u64,
        recover_at_ms: u64,
        end_ms: u64,
    },
    #[error("activity '{activity_id}' rejected for topology {topology:?}: {reason:?}")]
    CapabilityRejected {
        activity_id: String,
        topology: RigTopologyId,
        reason: CapabilityRejectReason,
        approved_fallback: Option<String>,
    },
    #[error("JSON parse error: {0}")]
    JsonParseError(String),
}

/// Cross-engine unit declaration (meters, radians, local XYZW quaternions, ms).
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct MotionV2Units {
    pub distance: String,
    pub angle: String,
    pub rotation_representation: String,
    pub euler_fallback_order: String,
    pub time: String,
    pub phase: String,
}

/// Unified bendSign polarity law ending cross-layer sign contradictions.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct BendSignLaw {
    pub positive_one: String,
    pub negative_one: String,
    pub neutral_zero: String,
    pub lateral_mirror_sign_l: i8,
}

/// Canonical right-handed asset coordinate system specification.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CoordinateSystemSpec {
    pub handedness: String,
    pub up_axis: String,
    pub forward_axis: String,
    pub lateral_right_axis: String,
    pub lateral_left_axis: String,
    pub ground_plane_y: f32,
    pub godot_boundary_transform: String,
    pub downward_segment_pitch_law: String,
    pub bend_sign_law: BendSignLaw,
    pub legacy_contradictions_resolved: Vec<String>,
}

/// Authoritative anatomical limb chain descriptor (`LimbChainSpec`).
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct LimbChainSpec {
    pub id: String,
    pub role: LimbRole,
    pub side: LimbSide,
    pub bones: Vec<String>,
    pub anatomical_joint: String,
    pub bend_sign: i8,
    pub pole_local: [f32; 3],
    pub flexion_axis: [f32; 3],
    pub flexion_range_rad: [f32; 2],
    pub reduced_chain_allowed: bool,
    pub full_chain_roles: Vec<String>,
    #[serde(default)]
    pub optional: bool,
}

/// Authoritative topology specification for one anatomical family.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct RigTopologySpec {
    pub id: RigTopologyId,
    pub display_name: String,
    pub body_plan: BodyPlan,
    pub legacy_archetypes: Vec<String>,
    pub rust_clades: Vec<String>,
    pub legacy_clade_ids: Vec<String>,
    pub required_bones: Vec<String>,
    pub optional_bones: Vec<String>,
    pub contacts: Vec<String>,
    pub limbs: Vec<LimbChainSpec>,
    pub support_anchors: Vec<String>,
    pub capabilities: Vec<String>,
    pub forbidden_capabilities: Vec<String>,
    pub default_rest_activity: String,
    pub default_gait_activity: String,
}

impl RigTopologySpec {
    /// Returns `true` if `capability` is supported by this topology.
    pub fn has_capability(&self, capability: &str) -> bool {
        self.capabilities.iter().any(|c| c == capability)
    }

    /// Returns `true` if `capability` is explicitly forbidden for this topology.
    pub fn forbids_capability(&self, capability: &str) -> bool {
        self.forbidden_capabilities.iter().any(|c| c == capability)
    }

    /// Look up a limb chain by its identifier (e.g. `leg_L`, `leg_FL`, `leg_BL`, `arm_R`).
    pub fn limb(&self, limb_id: &str) -> Option<&LimbChainSpec> {
        self.limbs.iter().find(|limb| limb.id == limb_id)
    }
}

/// Top-level catalog deserialized from `data/motion_library/v2/rig_topologies.json`.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct RigTopologyCatalog {
    pub schema_version: u32,
    pub contract_id: String,
    pub units: MotionV2Units,
    pub coordinate_system: CoordinateSystemSpec,
    pub legacy_archetype_to_topologies: BTreeMap<String, Vec<RigTopologyId>>,
    pub rust_clade_to_topology: BTreeMap<String, RigTopologyId>,
    pub legacy_clade_to_topology: BTreeMap<String, RigTopologyId>,
    pub species_topology_overrides: BTreeMap<String, RigTopologyId>,
    pub topologies: Vec<RigTopologySpec>,
}

impl RigTopologyCatalog {
    /// Look up a topology spec by its strongly typed identifier.
    pub fn get(&self, id: RigTopologyId) -> Option<&RigTopologySpec> {
        self.topologies.iter().find(|t| t.id == id)
    }

    /// Validate units, right-handed coordinates, all 11 topologies, and unified `bendSign` laws.
    pub fn validate(&self) -> Result<(), MotionV2Error> {
        if self.schema_version != MOTION_V2_SCHEMA_VERSION {
            return Err(MotionV2Error::UnsupportedSchemaVersion {
                expected: MOTION_V2_SCHEMA_VERSION,
                actual: self.schema_version,
            });
        }
        check_unit(&self.units.distance, "distance", "meter")?;
        check_unit(&self.units.angle, "angle", "radian")?;
        check_unit(
            &self.units.rotation_representation,
            "rotationRepresentation",
            "local_quaternion_xyzw",
        )?;
        check_unit(&self.units.euler_fallback_order, "eulerFallbackOrder", "XYZ")?;
        check_unit(&self.units.time, "time", "ms")?;

        check_coord(
            &self.coordinate_system.handedness,
            "handedness",
            "right_handed",
        )?;
        check_coord(&self.coordinate_system.up_axis, "upAxis", "+Y")?;
        check_coord(&self.coordinate_system.forward_axis, "forwardAxis", "+Z")?;
        if !self.coordinate_system.ground_plane_y.is_finite()
            || self.coordinate_system.ground_plane_y.abs() > 1e-6
        {
            return Err(MotionV2Error::InvalidCoordinateSystem {
                field: "groundPlaneY".to_string(),
                expected: "0.0".to_string(),
                actual: self.coordinate_system.ground_plane_y.to_string(),
            });
        }
        if self.coordinate_system.bend_sign_law.lateral_mirror_sign_l != -1 {
            return Err(MotionV2Error::InvalidCoordinateSystem {
                field: "bendSignLaw.lateralMirrorSignL".to_string(),
                expected: "-1".to_string(),
                actual: self
                    .coordinate_system
                    .bend_sign_law
                    .lateral_mirror_sign_l
                    .to_string(),
            });
        }

        let mut seen = BTreeSet::new();
        for topo in &self.topologies {
            if !seen.insert(topo.id) {
                return Err(MotionV2Error::DuplicateIdentifier {
                    kind: "topology".to_string(),
                    id: topo.id.as_str().to_string(),
                });
            }
            for cap in &topo.capabilities {
                if topo.forbids_capability(cap) {
                    return Err(MotionV2Error::ConflictingTopologyCapability {
                        topology: topo.id,
                        capability: cap.clone(),
                    });
                }
            }
            let mut seen_limbs = BTreeSet::new();
            for limb in &topo.limbs {
                if !seen_limbs.insert(limb.id.as_str()) {
                    return Err(MotionV2Error::DuplicateIdentifier {
                        kind: "limb".to_string(),
                        id: format!("{}.{}", topo.id.as_str(), limb.id),
                    });
                }
                if !matches!(limb.bend_sign, -1 | 0 | 1) {
                    return Err(MotionV2Error::InvalidBendSign {
                        topology: topo.id,
                        limb_id: limb.id.clone(),
                        value: limb.bend_sign,
                    });
                }
                if !is_unit_vec3(limb.pole_local) || !is_unit_vec3(limb.flexion_axis) {
                    return Err(MotionV2Error::InvalidLimbAxis {
                        topology: topo.id,
                        limb_id: limb.id.clone(),
                    });
                }
                let [min_rad, max_rad] = limb.flexion_range_rad;
                if !min_rad.is_finite() || !max_rad.is_finite() || min_rad > max_rad {
                    return Err(MotionV2Error::InvalidFlexionRange {
                        topology: topo.id,
                        limb_id: limb.id.clone(),
                        min_rad,
                        max_rad,
                    });
                }
                // Enforce unified bendSign polarity law against flexion bounds.
                if limb.bend_sign == 1 && (min_rad < -0.05 || max_rad <= 0.0) {
                    return Err(MotionV2Error::InvalidBendSign {
                        topology: topo.id,
                        limb_id: limb.id.clone(),
                        value: limb.bend_sign,
                    });
                }
                if limb.bend_sign == -1 && (max_rad > 0.25 || min_rad >= 0.0) {
                    return Err(MotionV2Error::InvalidBendSign {
                        topology: topo.id,
                        limb_id: limb.id.clone(),
                        value: limb.bend_sign,
                    });
                }
                // Enforce anatomical polarity locks by limb role.
                match limb.role {
                    LimbRole::AvianLeg | LimbRole::Hindleg | LimbRole::Arm => {
                        if limb.bend_sign != -1 {
                            return Err(MotionV2Error::InvalidBendSign {
                                topology: topo.id,
                                limb_id: limb.id.clone(),
                                value: limb.bend_sign,
                            });
                        }
                    }
                    LimbRole::HumanoidLeg | LimbRole::Foreleg => {
                        if limb.bend_sign != 1 {
                            return Err(MotionV2Error::InvalidBendSign {
                                topology: topo.id,
                                limb_id: limb.id.clone(),
                                value: limb.bend_sign,
                            });
                        }
                    }
                    LimbRole::Wing | LimbRole::Fin | LimbRole::ArthropodLeg => {}
                }
            }
        }

        for required in RigTopologyId::ALL {
            if !seen.contains(&required) {
                return Err(MotionV2Error::MissingTopology {
                    topology: required.as_str().to_string(),
                });
            }
        }
        Ok(())
    }
}

/// Canonical joint metadata and cross-rig alias entry.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CanonicalJointSpec {
    pub canonical_name: String,
    pub side: LimbSide,
    pub region: String,
    pub mirror_partner: Option<String>,
    pub rom_key: String,
    pub aliases: Vec<String>,
}

/// Guard rule preventing illegal cross-limb or cross-side alias collapses.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ForbiddenCollapseRule {
    pub id: String,
    pub source_aliases: Vec<String>,
    pub forbidden_targets: Vec<String>,
    pub applies_to_topologies: Vec<RigTopologyId>,
    pub reason: String,
}

/// Guard rule preventing semantically invalid anchor aliasing (e.g. `saddle -> seat`).
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct DisallowedAnchorAlias {
    pub alias: String,
    pub forbidden_target: String,
    pub reason: String,
}

/// Top-level joint and socket alias contract deserialized from `data/motion_library/v2/joint_aliases.json`.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct JointAliasTable {
    pub schema_version: u32,
    pub contract_id: String,
    pub humanoid_canonical_bones20: Vec<String>,
    pub humanoid_facial_bones5: Vec<String>,
    pub humanoid_standard_sockets9: Vec<String>,
    pub canonical_joints: Vec<CanonicalJointSpec>,
    pub topology_scoped_aliases: BTreeMap<RigTopologyId, BTreeMap<String, String>>,
    pub forbidden_collapses: Vec<ForbiddenCollapseRule>,
    pub socket_aliases: BTreeMap<String, Vec<String>>,
    pub anchor_aliases: BTreeMap<String, String>,
    pub disallowed_anchor_aliases: Vec<DisallowedAnchorAlias>,
}

impl JointAliasTable {
    /// Validate alias table integrity, reciprocal mirror partners, and anti-collapse guards.
    pub fn validate(&self) -> Result<(), MotionV2Error> {
        if self.schema_version != MOTION_V2_SCHEMA_VERSION {
            return Err(MotionV2Error::UnsupportedSchemaVersion {
                expected: MOTION_V2_SCHEMA_VERSION,
                actual: self.schema_version,
            });
        }
        if self.humanoid_canonical_bones20.len() != 20 {
            return Err(MotionV2Error::InvalidActivityRule {
                activity_id: self.contract_id.clone(),
                reason: format!(
                    "expected 20 canonical humanoid bones, found {}",
                    self.humanoid_canonical_bones20.len()
                ),
            });
        }
        if self.humanoid_facial_bones5.len() != 5 {
            return Err(MotionV2Error::InvalidActivityRule {
                activity_id: self.contract_id.clone(),
                reason: format!(
                    "expected 5 canonical facial bones, found {}",
                    self.humanoid_facial_bones5.len()
                ),
            });
        }
        if self.humanoid_standard_sockets9.len() != 9 {
            return Err(MotionV2Error::InvalidActivityRule {
                activity_id: self.contract_id.clone(),
                reason: format!(
                    "expected 9 standard humanoid sockets, found {}",
                    self.humanoid_standard_sockets9.len()
                ),
            });
        }

        let mut by_name: BTreeMap<&str, &CanonicalJointSpec> = BTreeMap::new();
        for joint in &self.canonical_joints {
            if joint.canonical_name.trim().is_empty() {
                return Err(MotionV2Error::EmptyIdentifier {
                    field: "canonicalName".to_string(),
                });
            }
            if by_name
                .insert(joint.canonical_name.as_str(), joint)
                .is_some()
            {
                return Err(MotionV2Error::DuplicateIdentifier {
                    kind: "canonicalJoint".to_string(),
                    id: joint.canonical_name.clone(),
                });
            }
        }

        // Verify reciprocal bilateral mirror partners.
        for joint in &self.canonical_joints {
            if let Some(partner_name) = &joint.mirror_partner {
                let partner = by_name.get(partner_name.as_str()).ok_or_else(|| {
                    MotionV2Error::MirrorPartnerMismatch {
                        joint: joint.canonical_name.clone(),
                        partner: partner_name.clone(),
                    }
                })?;
                if partner.mirror_partner.as_deref() != Some(joint.canonical_name.as_str()) {
                    return Err(MotionV2Error::MirrorPartnerMismatch {
                        joint: joint.canonical_name.clone(),
                        partner: partner_name.clone(),
                    });
                }
            }
        }

        // Verify every topology-scoped mapping respects forbidden collapse rules.
        for (&topology, map) in &self.topology_scoped_aliases {
            for (alias, target) in map {
                self.check_forbidden_collapse(alias, target, topology)?;
            }
        }

        // Verify no anchor alias violates disallowed anchor aliases (e.g. saddle -> seat).
        for disallowed in &self.disallowed_anchor_aliases {
            if let Some(mapped) = self.anchor_aliases.get(&disallowed.alias) {
                if mapped == &disallowed.forbidden_target {
                    return Err(MotionV2Error::DisallowedAnchorAlias {
                        alias: disallowed.alias.clone(),
                        target: mapped.clone(),
                        reason: disallowed.reason.clone(),
                    });
                }
            }
        }

        Ok(())
    }

    /// Check whether mapping `alias -> target` for `topology` violates any anti-collapse guard.
    pub fn check_forbidden_collapse(
        &self,
        alias: &str,
        target: &str,
        topology: RigTopologyId,
    ) -> Result<(), MotionV2Error> {
        for rule in &self.forbidden_collapses {
            if !rule.applies_to_topologies.contains(&topology) {
                continue;
            }
            let alias_matches = rule
                .source_aliases
                .iter()
                .any(|src| src.eq_ignore_ascii_case(alias));
            let target_matches = rule
                .forbidden_targets
                .iter()
                .any(|forbid| forbid.eq_ignore_ascii_case(target));
            if alias_matches && target_matches {
                return Err(MotionV2Error::ForbiddenAliasCollapse {
                    alias: alias.to_string(),
                    target: target.to_string(),
                    topology,
                    reason: rule.reason.clone(),
                });
            }
        }
        Ok(())
    }

    /// Resolve a raw joint name to its canonical Motion v2 joint name for a given topology.
    pub fn resolve_joint(
        &self,
        raw_name: &str,
        topology: RigTopologyId,
    ) -> Result<String, MotionV2Error> {
        let trimmed = raw_name.trim();
        if trimmed.is_empty() {
            return Err(MotionV2Error::EmptyIdentifier {
                field: "jointName".to_string(),
            });
        }
        if let Some(scoped) = self.topology_scoped_aliases.get(&topology) {
            if let Some(target) = scoped.get(trimmed) {
                self.check_forbidden_collapse(trimmed, target, topology)?;
                return Ok(target.clone());
            }
        }
        for joint in &self.canonical_joints {
            if joint.canonical_name == trimmed
                || joint.aliases.iter().any(|a| a == trimmed)
            {
                self.check_forbidden_collapse(trimmed, &joint.canonical_name, topology)?;
                return Ok(joint.canonical_name.clone());
            }
        }
        Err(MotionV2Error::UnknownJoint(trimmed.to_string()))
    }

    /// Resolve an anchor name while rejecting explicitly disallowed alias substitutions.
    pub fn resolve_anchor(
        &self,
        raw_anchor: &str,
        requested_semantic_anchor: Option<&str>,
    ) -> Result<String, MotionV2Error> {
        let key = raw_anchor.trim().to_ascii_lowercase();
        if key.is_empty() {
            return Err(MotionV2Error::EmptyIdentifier {
                field: "anchor".to_string(),
            });
        }
        if let Some(requested) = requested_semantic_anchor {
            for disallowed in &self.disallowed_anchor_aliases {
                if disallowed.alias.eq_ignore_ascii_case(&key)
                    && disallowed.forbidden_target.eq_ignore_ascii_case(requested)
                {
                    return Err(MotionV2Error::DisallowedAnchorAlias {
                        alias: key,
                        target: requested.to_string(),
                        reason: disallowed.reason.clone(),
                    });
                }
            }
        }
        Ok(self
            .anchor_aliases
            .get(&key)
            .cloned()
            .unwrap_or(key))
    }
}

/// One stage entry in the 10-step unique pose commit pipeline.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct PoseCommitStageSpec {
    pub order: u8,
    pub stage_id: PoseCommitStageId,
    pub description: String,
    pub layer_ids: Vec<String>,
    pub mutates_skeleton: bool,
    pub after_constraint_solver: bool,
}

/// Layer mask specification matching `data/motion_library/v2/layer_masks.json`.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct LayerMaskSpec {
    pub id: String,
    pub display_name: String,
    pub stage_group: LayerStageGroup,
    pub priority: u16,
    pub blend_mode: LayerBlendMode,
    pub commit_stage: PoseCommitStageId,
    pub after_constraint_write_forbidden: bool,
    #[serde(default)]
    pub mutually_exclusive_with: Vec<String>,
    pub bone_weights: BTreeMap<String, f32>,
    #[serde(default)]
    pub excluded_bones: Vec<String>,
}

/// Top-level layer mask and pose commit order contract (`data/motion_library/v2/layer_masks.json`).
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct LayerMaskCatalog {
    pub schema_version: u32,
    pub contract_id: String,
    pub forbid_post_constraint_bone_mutation: bool,
    pub reject_same_priority_replace_overlap: bool,
    pub pose_commit_order: Vec<PoseCommitStageSpec>,
    pub layers: Vec<LayerMaskSpec>,
}

/// Seven core layer mask identifiers mandated across all engines.
pub const REQUIRED_CORE_LAYER_IDS: [&str; 7] = [
    "base_locomotion",
    "posture_rest",
    "upper_combat_weapon",
    "upper_combat_magic",
    "head_look_at",
    "additive_breath_recoil",
    "face_eye_expression",
];

impl LayerMaskCatalog {
    /// Look up a layer spec by identifier.
    pub fn get(&self, layer_id: &str) -> Option<&LayerMaskSpec> {
        self.layers.iter().find(|l| l.id == layer_id)
    }

    /// Validate commit order, post-constraint write lock, weights, and same-priority conflict rules.
    pub fn validate(&self) -> Result<(), MotionV2Error> {
        if self.schema_version != MOTION_V2_SCHEMA_VERSION {
            return Err(MotionV2Error::UnsupportedSchemaVersion {
                expected: MOTION_V2_SCHEMA_VERSION,
                actual: self.schema_version,
            });
        }
        if !self.forbid_post_constraint_bone_mutation || !self.reject_same_priority_replace_overlap {
            return Err(MotionV2Error::InvalidCommitOrder {
                reason: "forbidPostConstraintBoneMutation and rejectSamePriorityReplaceOverlap must be true"
                    .to_string(),
            });
        }
        if self.pose_commit_order.len() != PoseCommitStageId::ALL.len() {
            return Err(MotionV2Error::InvalidCommitOrder {
                reason: format!(
                    "expected {} commit stages, got {}",
                    PoseCommitStageId::ALL.len(),
                    self.pose_commit_order.len()
                ),
            });
        }
        for (idx, stage) in self.pose_commit_order.iter().enumerate() {
            let expected_stage = PoseCommitStageId::ALL[idx];
            if stage.stage_id != expected_stage
                || stage.order != expected_stage.canonical_order()
                || stage.after_constraint_solver != expected_stage.is_after_constraint_solver()
            {
                return Err(MotionV2Error::InvalidCommitOrder {
                    reason: format!(
                        "stage slot {} expected {:?} (order {}), got {:?} (order {})",
                        idx,
                        expected_stage,
                        expected_stage.canonical_order(),
                        stage.stage_id,
                        stage.order
                    ),
                });
            }
        }

        let mut seen = BTreeSet::new();
        for layer in &self.layers {
            if layer.id.trim().is_empty() {
                return Err(MotionV2Error::EmptyIdentifier {
                    field: "layer.id".to_string(),
                });
            }
            if !seen.insert(layer.id.as_str()) {
                return Err(MotionV2Error::DuplicateIdentifier {
                    kind: "layer".to_string(),
                    id: layer.id.clone(),
                });
            }
            if layer.after_constraint_write_forbidden && layer.commit_stage.is_after_constraint_solver()
            {
                return Err(MotionV2Error::PostConstraintWriteViolation {
                    layer_id: layer.id.clone(),
                    stage: layer.commit_stage,
                });
            }
            for (bone, &weight) in &layer.bone_weights {
                if !weight.is_finite() || !(0.0..=1.0).contains(&weight) {
                    return Err(MotionV2Error::InvalidLayerWeight {
                        layer_id: layer.id.clone(),
                        bone: bone.clone(),
                        weight,
                    });
                }
                if layer.excluded_bones.iter().any(|ex| ex == bone) {
                    return Err(MotionV2Error::ConflictingLayerBone {
                        layer_id: layer.id.clone(),
                        bone: bone.clone(),
                    });
                }
            }
        }

        for required in REQUIRED_CORE_LAYER_IDS {
            if !seen.contains(required) {
                return Err(MotionV2Error::UnknownLayer(required.to_string()));
            }
        }

        // Verify all stage layer references exist.
        for stage in &self.pose_commit_order {
            for layer_id in &stage.layer_ids {
                if !seen.contains(layer_id.as_str()) {
                    return Err(MotionV2Error::UnknownLayer(layer_id.clone()));
                }
            }
        }

        // Reject any same-priority Replace layers writing overlapping bones unless mutually exclusive.
        for i in 0..self.layers.len() {
            for j in (i + 1)..self.layers.len() {
                let a = &self.layers[i];
                let b = &self.layers[j];
                if a.priority == b.priority
                    && a.blend_mode == LayerBlendMode::Replace
                    && b.blend_mode == LayerBlendMode::Replace
                {
                    let overlap: Vec<String> = a
                        .bone_weights
                        .keys()
                        .filter(|bone| b.bone_weights.contains_key(*bone))
                        .cloned()
                        .collect();
                    let mutually_exclusive = a.mutually_exclusive_with.contains(&b.id)
                        && b.mutually_exclusive_with.contains(&a.id);
                    if !overlap.is_empty() && !mutually_exclusive {
                        return Err(MotionV2Error::LayerPriorityConflict {
                            layer_a: a.id.clone(),
                            layer_b: b.id.clone(),
                            priority: a.priority,
                            overlapping_bones: overlap,
                        });
                    }
                }
            }
        }

        // Post-constraint facial layer must stay strictly disjoint from solved limb/pelvis bones.
        if let (Some(ik), Some(face)) = (self.get("ik_contact_constraint"), self.get("face_eye_expression"))
        {
            let overlap: Vec<String> = face
                .bone_weights
                .keys()
                .filter(|bone| ik.bone_weights.contains_key(*bone))
                .cloned()
                .collect();
            if !overlap.is_empty() {
                return Err(MotionV2Error::PostConstraintWriteViolation {
                    layer_id: face.id.clone(),
                    stage: face.commit_stage,
                });
            }
        }

        Ok(())
    }

    /// Validate that a set of simultaneously active layer IDs has zero priority/exclusion conflicts.
    pub fn validate_active_layer_set(&self, active_ids: &[&str]) -> Result<(), MotionV2Error> {
        let mut active_layers = Vec::with_capacity(active_ids.len());
        for &id in active_ids {
            let layer = self
                .get(id)
                .ok_or_else(|| MotionV2Error::UnknownLayer(id.to_string()))?;
            active_layers.push(layer);
        }
        for i in 0..active_layers.len() {
            for j in (i + 1)..active_layers.len() {
                let a = active_layers[i];
                let b = active_layers[j];
                if a.id == b.id {
                    continue;
                }
                let overlap: Vec<String> = a
                    .bone_weights
                    .keys()
                    .filter(|bone| b.bone_weights.contains_key(*bone))
                    .cloned()
                    .collect();
                let forbidden_pair = a.mutually_exclusive_with.contains(&b.id)
                    || b.mutually_exclusive_with.contains(&a.id)
                    || (a.priority == b.priority
                        && a.blend_mode == LayerBlendMode::Replace
                        && b.blend_mode == LayerBlendMode::Replace
                        && !overlap.is_empty());
                if forbidden_pair {
                    return Err(MotionV2Error::LayerPriorityConflict {
                        layer_a: a.id.clone(),
                        layer_b: b.id.clone(),
                        priority: a.priority,
                        overlapping_bones: overlap,
                    });
                }
            }
        }
        Ok(())
    }
}

/// Two-dimensional combat motion key separating weapon class, grip, and physical/magic delivery.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CombatMotionKey {
    pub body_plan: BodyPlan,
    pub weapon_class: String,
    #[serde(default)]
    pub accepted_weapon_classes: Vec<String>,
    pub grip: WeaponGripMode,
    pub delivery: CombatDeliveryKind,
    pub techniques: Vec<String>,
    pub requires_secondary_grip_ik: bool,
    pub requires_weapon_equipped: bool,
    pub requires_intact_offhand: bool,
    pub requires_magic_capability: bool,
}

impl CombatMotionKey {
    /// Returns `true` if `equipped_class` satisfies this combat key's weapon class constraint.
    pub fn accepts_weapon_class(&self, equipped_class: &str) -> bool {
        let normalized = equipped_class.trim().to_ascii_lowercase();
        if self.weapon_class.eq_ignore_ascii_case(&normalized) {
            return true;
        }
        self.accepted_weapon_classes
            .iter()
            .any(|candidate| candidate.eq_ignore_ascii_case(&normalized))
    }
}

/// Explicit topology-scoped mapping from a legacy v1 clip/activity name to a v2 activity ID.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct LegacyActivityRoute {
    pub legacy_name: String,
    pub by_topology: BTreeMap<RigTopologyId, String>,
}

/// Capability and topology rule for one canonical Motion v2 activity.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ActivityCapabilityRule {
    pub activity_id: String,
    pub display_name: String,
    pub category: ActivityCategory,
    pub rest_intent: Option<RestIntent>,
    pub allowed_topologies: Vec<RigTopologyId>,
    #[serde(default)]
    pub forbidden_topologies: Vec<RigTopologyId>,
    pub layer_id: String,
    #[serde(default)]
    pub suppressed_layers: Vec<String>,
    #[serde(default)]
    pub required_capabilities: Vec<String>,
    #[serde(default)]
    pub required_bones: Vec<String>,
    #[serde(default)]
    pub required_anchors: Vec<String>,
    #[serde(default)]
    pub required_surfaces: Vec<SurfaceSupportKind>,
    #[serde(default)]
    pub forbids_alert_state: bool,
    #[serde(default)]
    pub requires_bilateral_symmetry: bool,
    #[serde(default)]
    pub requires_action_timeline: bool,
    pub combat_key: Option<CombatMotionKey>,
    pub gait_phase_offsets: Option<BTreeMap<String, f32>>,
    pub duty_factor_range: Option<[f32; 2]>,
    pub approved_fallback: Option<String>,
    #[serde(default)]
    pub legacy_aliases: Vec<String>,
}

/// Top-level activity mapping catalog deserialized from `data/motion_library/v2/activity_mapping.json`.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ActivityMappingCatalog {
    pub schema_version: u32,
    pub contract_id: String,
    pub forbid_display_name_routing: bool,
    pub legacy_activity_routes: Vec<LegacyActivityRoute>,
    pub activities: Vec<ActivityCapabilityRule>,
}

impl ActivityMappingCatalog {
    /// Look up a canonical activity rule by ID.
    pub fn get(&self, activity_id: &str) -> Option<&ActivityCapabilityRule> {
        self.activities.iter().find(|a| a.activity_id == activity_id)
    }

    /// Resolve a canonical or legacy activity name for a specific rig topology.
    pub fn resolve_for_topology(
        &self,
        raw_activity: &str,
        topology: RigTopologyId,
    ) -> Option<&ActivityCapabilityRule> {
        if let Some(exact) = self.get(raw_activity) {
            return Some(exact);
        }
        for route in &self.legacy_activity_routes {
            if route.legacy_name == raw_activity {
                if let Some(mapped_id) = route.by_topology.get(&topology) {
                    return self.get(mapped_id);
                }
            }
        }
        self.activities.iter().find(|rule| {
            rule.allowed_topologies.contains(&topology)
                && rule.legacy_aliases.iter().any(|alias| alias == raw_activity)
        })
    }

    /// Validate referential integrity against `RigTopologyCatalog` and `LayerMaskCatalog`.
    pub fn validate(
        &self,
        topologies: &RigTopologyCatalog,
        layers: &LayerMaskCatalog,
    ) -> Result<(), MotionV2Error> {
        if self.schema_version != MOTION_V2_SCHEMA_VERSION {
            return Err(MotionV2Error::UnsupportedSchemaVersion {
                expected: MOTION_V2_SCHEMA_VERSION,
                actual: self.schema_version,
            });
        }
        if !self.forbid_display_name_routing {
            return Err(MotionV2Error::InvalidActivityRule {
                activity_id: self.contract_id.clone(),
                reason: "forbidDisplayNameRouting must be true".to_string(),
            });
        }

        let mut seen = BTreeSet::new();
        for rule in &self.activities {
            if rule.activity_id.trim().is_empty() {
                return Err(MotionV2Error::EmptyIdentifier {
                    field: "activityId".to_string(),
                });
            }
            if !seen.insert(rule.activity_id.as_str()) {
                return Err(MotionV2Error::DuplicateIdentifier {
                    kind: "activity".to_string(),
                    id: rule.activity_id.clone(),
                });
            }
            if rule.allowed_topologies.is_empty() {
                return Err(MotionV2Error::InvalidActivityRule {
                    activity_id: rule.activity_id.clone(),
                    reason: "allowedTopologies must not be empty".to_string(),
                });
            }
            for &topo in &rule.allowed_topologies {
                if topologies.get(topo).is_none() {
                    return Err(MotionV2Error::UnknownTopology(topo.as_str().to_string()));
                }
                if rule.forbidden_topologies.contains(&topo) {
                    return Err(MotionV2Error::InvalidActivityRule {
                        activity_id: rule.activity_id.clone(),
                        reason: format!(
                            "topology {:?} listed in both allowedTopologies and forbiddenTopologies",
                            topo
                        ),
                    });
                }
            }
            if layers.get(&rule.layer_id).is_none() {
                return Err(MotionV2Error::UnknownLayer(rule.layer_id.clone()));
            }
            for suppressed in &rule.suppressed_layers {
                if layers.get(suppressed).is_none() {
                    return Err(MotionV2Error::UnknownLayer(suppressed.clone()));
                }
            }
            if let Some([lo, hi]) = rule.duty_factor_range {
                if !lo.is_finite() || !hi.is_finite() || lo <= 0.0 || hi > 1.0 || lo > hi {
                    return Err(MotionV2Error::InvalidActivityRule {
                        activity_id: rule.activity_id.clone(),
                        reason: format!("invalid dutyFactorRange [{lo}, {hi}]"),
                    });
                }
            }
            if rule.category == ActivityCategory::Death
                && !rule
                    .suppressed_layers
                    .iter()
                    .any(|id| id == "additive_breath_recoil")
            {
                return Err(MotionV2Error::InvalidActivityRule {
                    activity_id: rule.activity_id.clone(),
                    reason: "death activity must suppress additive_breath_recoil".to_string(),
                });
            }
        }

        // Validate approvedFallback references and legacy routes.
        for rule in &self.activities {
            if let Some(fb) = &rule.approved_fallback {
                if fb == &rule.activity_id || !seen.contains(fb.as_str()) {
                    return Err(MotionV2Error::InvalidActivityRule {
                        activity_id: rule.activity_id.clone(),
                        reason: format!("invalid approvedFallback '{fb}'"),
                    });
                }
            }
        }
        for route in &self.legacy_activity_routes {
            for (&topo, target_id) in &route.by_topology {
                let target = self
                    .get(target_id)
                    .ok_or_else(|| MotionV2Error::UnknownActivity(target_id.clone()))?;
                if !target.allowed_topologies.contains(&topo) {
                    return Err(MotionV2Error::InvalidActivityRule {
                        activity_id: target_id.clone(),
                        reason: format!(
                            "legacy route '{}' maps {:?} to activity '{}' which does not allow {:?}",
                            route.legacy_name, topo, target_id, topo
                        ),
                    });
                }
            }
        }

        // Verify every topology's default rest and gait activity exists and accepts that topology.
        for topo in &topologies.topologies {
            for default_id in [&topo.default_rest_activity, &topo.default_gait_activity] {
                let rule = self
                    .get(default_id)
                    .ok_or_else(|| MotionV2Error::UnknownActivity(default_id.clone()))?;
                if !rule.allowed_topologies.contains(&topo.id) {
                    return Err(MotionV2Error::InvalidActivityRule {
                        activity_id: default_id.clone(),
                        reason: format!(
                            "default activity '{}' for {:?} does not allow that topology",
                            default_id, topo.id
                        ),
                    });
                }
            }
        }

        Ok(())
    }
}

/// Equipment and limb availability state supplied in every `MotionRequestV2`.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct EquipmentView {
    pub weapon_class: Option<String>,
    pub offhand_class: Option<String>,
    pub grip: WeaponGripMode,
    #[serde(default)]
    pub dominant_hand: DominantHand,
    #[serde(default)]
    pub has_shield: bool,
    #[serde(default = "default_true")]
    pub arm_l_intact: bool,
    #[serde(default = "default_true")]
    pub arm_r_intact: bool,
    #[serde(default)]
    pub can_cast_magic: bool,
    #[serde(default)]
    pub silenced: bool,
}

impl Default for EquipmentView {
    fn default() -> Self {
        Self {
            weapon_class: None,
            offhand_class: None,
            grip: WeaponGripMode::Unarmed,
            dominant_hand: DominantHand::R,
            has_shield: false,
            arm_l_intact: true,
            arm_r_intact: true,
            can_cast_magic: false,
            silenced: false,
        }
    }
}

impl EquipmentView {
    /// Returns `true` if the actor's dominant arm is intact.
    pub const fn dominant_arm_intact(&self) -> bool {
        match self.dominant_hand {
            DominantHand::R => self.arm_r_intact,
            DominantHand::L => self.arm_l_intact,
        }
    }

    /// Returns `true` if the actor's off-hand arm is intact.
    pub const fn offhand_arm_intact(&self) -> bool {
        match self.dominant_hand {
            DominantHand::R => self.arm_l_intact,
            DominantHand::L => self.arm_r_intact,
        }
    }
}

/// Explicit spatial support anchor target in actor/world coordinates.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SupportAnchorTarget {
    pub anchor_id: String,
    pub position_m: [f32; 3],
    pub normal: [f32; 3],
    pub tolerance_m: f32,
}

/// Environment support context supplied in `MotionRequestV2` (Plan §8.1).
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SupportContext {
    #[serde(default)]
    pub surface: SurfaceSupportKind,
    #[serde(default)]
    pub ground_y_m: f32,
    #[serde(default = "default_up")]
    pub ground_normal: [f32; 3],
    #[serde(default)]
    pub water_depth_m: f32,
    #[serde(default)]
    pub available_anchors: Vec<String>,
    #[serde(default)]
    pub anchor_targets: Vec<SupportAnchorTarget>,
    #[serde(default)]
    pub alerted: bool,
}

impl Default for SupportContext {
    fn default() -> Self {
        Self {
            surface: SurfaceSupportKind::Land,
            ground_y_m: 0.0,
            ground_normal: [0.0, 1.0, 0.0],
            water_depth_m: 0.0,
            available_anchors: Vec::new(),
            anchor_targets: Vec::new(),
            alerted: false,
        }
    }
}

/// Read-only view of the authoritative Rust `ActionTimeline` consumed by visual pose evaluation (Plan §9.1).
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ActionTimelineView {
    pub action_id: u64,
    pub skill_id: String,
    pub phase: ActionPhase,
    pub start_ms: u64,
    pub active_at_ms: u64,
    pub recover_at_ms: u64,
    pub end_ms: u64,
    pub impact_at_ms: u64,
    pub elapsed_ms: u64,
    #[serde(default)]
    pub is_projectile: bool,
    #[serde(default)]
    pub cancelled: bool,
}

impl ActionTimelineView {
    /// Validate monotonic simulation timestamps (`start <= active <= recover <= end`).
    pub fn validate(&self) -> Result<(), MotionV2Error> {
        if self.skill_id.trim().is_empty() {
            return Err(MotionV2Error::EmptyIdentifier {
                field: "action.skillId".to_string(),
            });
        }
        if self.start_ms > self.active_at_ms
            || self.active_at_ms > self.recover_at_ms
            || self.recover_at_ms > self.end_ms
        {
            return Err(MotionV2Error::TimelineOrderInvalid {
                start_ms: self.start_ms,
                active_at_ms: self.active_at_ms,
                recover_at_ms: self.recover_at_ms,
                end_ms: self.end_ms,
            });
        }
        Ok(())
    }
}

impl From<&ActionTimeline> for ActionTimelineView {
    fn from(tl: &ActionTimeline) -> Self {
        Self {
            action_id: tl.action_id.0,
            skill_id: tl.skill_id.clone(),
            phase: tl.phase,
            start_ms: tl.start_ms,
            active_at_ms: tl.active_at_ms,
            recover_at_ms: tl.recover_at_ms,
            end_ms: tl.end_ms,
            impact_at_ms: tl.impact_at_ms,
            elapsed_ms: tl.elapsed_ms,
            is_projectile: tl.is_projectile,
            cancelled: tl.phase == ActionPhase::Cancelled,
        }
    }
}

/// Unified cross-engine Motion v2 request (Plan §8.1 `MotionRequest`).
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct MotionRequestV2 {
    pub actor_id: String,
    pub rig_id: String,
    pub profile_id: String,
    pub topology: RigTopologyId,
    pub activity: String,
    pub sim_ms: u64,
    pub travel_mm: i64,
    pub speed_mm_s: i32,
    #[serde(default)]
    pub equipment: EquipmentView,
    #[serde(default)]
    pub environment: SupportContext,
    #[serde(default)]
    pub action: Option<ActionTimelineView>,
    #[serde(default)]
    pub variant_seed: u64,
}

impl MotionRequestV2 {
    /// Validate request identifiers, numeric finiteness, and optional combat timeline.
    pub fn validate(&self) -> Result<(), MotionV2Error> {
        if self.actor_id.trim().is_empty() {
            return Err(MotionV2Error::EmptyIdentifier {
                field: "actorId".to_string(),
            });
        }
        if self.rig_id.trim().is_empty() {
            return Err(MotionV2Error::EmptyIdentifier {
                field: "rigId".to_string(),
            });
        }
        if self.profile_id.trim().is_empty() {
            return Err(MotionV2Error::EmptyIdentifier {
                field: "profileId".to_string(),
            });
        }
        if self.activity.trim().is_empty() {
            return Err(MotionV2Error::EmptyIdentifier {
                field: "activity".to_string(),
            });
        }
        if !self.environment.ground_y_m.is_finite()
            || !self.environment.water_depth_m.is_finite()
            || !is_finite_vec3(self.environment.ground_normal)
        {
            return Err(MotionV2Error::InvalidVector {
                field: "environment".to_string(),
            });
        }
        if let Some(action) = &self.action {
            action.validate()?;
        }
        Ok(())
    }
}

/// Solved contact point result emitted in `MotionPoseFrameV2`.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ContactResult {
    pub contact_id: String,
    pub bone_name: String,
    pub grounded: bool,
    pub weight: f32,
    pub target_world_m: [f32; 3],
    pub solved_world_m: [f32; 3],
    pub residual_m: f32,
    pub slip_m: f32,
}

/// Discrete motion event emitted on phase or footfall transitions (VFX/SFX only; gameplay stays in Rust).
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct MotionEvent {
    pub kind: String,
    pub sim_ms: u64,
    pub channel: String,
    pub payload: Option<String>,
}

/// Diagnostic summary attached to every evaluated `MotionPoseFrameV2`.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct PoseDiagnostics {
    pub resolved_activity: String,
    pub resolved_topology: RigTopologyId,
    pub active_layers: Vec<String>,
    #[serde(default)]
    pub rom_clamped_bones: Vec<String>,
    pub max_contact_residual_m: f32,
    pub inversion_detected: bool,
    pub fk_revalidated: bool,
    pub commit_order_verified: bool,
}

/// Authoritative evaluated pose frame output (Plan §8.1 `PoseFrame`).
/// Rotations are local unit quaternions `[x, y, z, w]` indexed in parallel with `bone_names`.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct MotionPoseFrameV2 {
    pub schema_version: u32,
    pub sim_ms: u64,
    pub root_delta_m: [f32; 3],
    pub bone_names: Vec<String>,
    pub local_rotations: Vec<[f32; 4]>,
    pub contacts: Vec<ContactResult>,
    pub events: Vec<MotionEvent>,
    pub diagnostics: PoseDiagnostics,
}

impl MotionPoseFrameV2 {
    /// Validate pose frame finiteness, unit quaternions, and array parity.
    pub fn validate(&self) -> Result<(), MotionV2Error> {
        if self.schema_version != MOTION_V2_SCHEMA_VERSION {
            return Err(MotionV2Error::UnsupportedSchemaVersion {
                expected: MOTION_V2_SCHEMA_VERSION,
                actual: self.schema_version,
            });
        }
        if !is_finite_vec3(self.root_delta_m) {
            return Err(MotionV2Error::InvalidVector {
                field: "rootDeltaM".to_string(),
            });
        }
        if self.bone_names.len() != self.local_rotations.len() {
            return Err(MotionV2Error::PoseFrameLengthMismatch {
                bone_count: self.bone_names.len(),
                rotation_count: self.local_rotations.len(),
            });
        }
        for (bone, q) in self.bone_names.iter().zip(&self.local_rotations) {
            if !q.iter().all(|c| c.is_finite()) {
                return Err(MotionV2Error::InvalidQuaternion {
                    bone: bone.clone(),
                    norm: f32::NAN,
                });
            }
            let norm = (q[0] * q[0] + q[1] * q[1] + q[2] * q[2] + q[3] * q[3]).sqrt();
            if (norm - 1.0).abs() > QUAT_NORM_EPSILON {
                return Err(MotionV2Error::InvalidQuaternion {
                    bone: bone.clone(),
                    norm,
                });
            }
        }
        for contact in &self.contacts {
            if !is_finite_vec3(contact.target_world_m)
                || !is_finite_vec3(contact.solved_world_m)
                || !contact.residual_m.is_finite()
                || !contact.slip_m.is_finite()
                || contact.residual_m < 0.0
                || contact.slip_m < 0.0
            {
                return Err(MotionV2Error::InvalidVector {
                    field: format!("contacts.{}", contact.contact_id),
                });
            }
        }
        Ok(())
    }
}

/// Summary of an instantiated actor's compiled rig binding used for capability gating.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct RigBindingSummary {
    pub rig_id: String,
    pub topology: RigTopologyId,
    pub bound_bones: BTreeSet<String>,
    pub bound_anchors: BTreeSet<String>,
    pub capabilities: BTreeSet<String>,
}

/// Aggregated cross-engine Motion v2 contract bundle tying all 4 JSON files together.
#[derive(Debug, Clone, PartialEq)]
pub struct MotionContractBundle {
    pub topologies: RigTopologyCatalog,
    pub joint_aliases: JointAliasTable,
    pub layer_masks: LayerMaskCatalog,
    pub activity_mapping: ActivityMappingCatalog,
}

impl MotionContractBundle {
    /// Parse all 4 JSON contract strings and validate cross-file referential integrity.
    pub fn from_json_strs(
        topologies_json: &str,
        aliases_json: &str,
        layers_json: &str,
        activities_json: &str,
    ) -> Result<Self, MotionV2Error> {
        let topologies: RigTopologyCatalog = serde_json::from_str(topologies_json)
            .map_err(|err| MotionV2Error::JsonParseError(format!("rig_topologies.json: {err}")))?;
        let joint_aliases: JointAliasTable = serde_json::from_str(aliases_json)
            .map_err(|err| MotionV2Error::JsonParseError(format!("joint_aliases.json: {err}")))?;
        let layer_masks: LayerMaskCatalog = serde_json::from_str(layers_json)
            .map_err(|err| MotionV2Error::JsonParseError(format!("layer_masks.json: {err}")))?;
        let activity_mapping: ActivityMappingCatalog = serde_json::from_str(activities_json)
            .map_err(|err| {
                MotionV2Error::JsonParseError(format!("activity_mapping.json: {err}"))
            })?;
        let bundle = Self {
            topologies,
            joint_aliases,
            layer_masks,
            activity_mapping,
        };
        bundle.validate()?;
        Ok(bundle)
    }

    /// Run complete single-file and cross-file contract validation.
    pub fn validate(&self) -> Result<(), MotionV2Error> {
        self.topologies.validate()?;
        self.joint_aliases.validate()?;
        self.layer_masks.validate()?;
        self.activity_mapping
            .validate(&self.topologies, &self.layer_masks)?;
        Ok(())
    }

    /// Validate a `MotionRequestV2` against the rig binding and return the authorized activity rule
    /// or a structured `CapabilityRejected` error.
    pub fn check_activity_capability<'a>(
        &'a self,
        request: &MotionRequestV2,
        rig: &RigBindingSummary,
    ) -> Result<&'a ActivityCapabilityRule, MotionV2Error> {
        request.validate()?;
        let topo_spec = self
            .topologies
            .get(request.topology)
            .ok_or_else(|| MotionV2Error::UnknownTopology(request.topology.as_str().to_string()))?;

        let rule = self
            .activity_mapping
            .resolve_for_topology(&request.activity, request.topology)
            .ok_or_else(|| MotionV2Error::UnknownActivity(request.activity.clone()))?;

        let reject = |reason: CapabilityRejectReason| MotionV2Error::CapabilityRejected {
            activity_id: rule.activity_id.clone(),
            topology: request.topology,
            reason,
            approved_fallback: rule.approved_fallback.clone(),
        };

        if rule.forbidden_topologies.contains(&request.topology) {
            return Err(reject(CapabilityRejectReason::TopologyExplicitlyForbidden));
        }
        if !rule.allowed_topologies.contains(&request.topology) || rig.topology != request.topology
        {
            return Err(reject(CapabilityRejectReason::TopologyNotAllowed));
        }

        if !rule.required_surfaces.is_empty()
            && !rule.required_surfaces.contains(&request.environment.surface)
        {
            return Err(reject(CapabilityRejectReason::UnsupportedSurface {
                surface: request.environment.surface,
            }));
        }

        if rule.forbids_alert_state && request.environment.alerted {
            return Err(reject(CapabilityRejectReason::AlertStateBlocksDeepSleep));
        }

        for req_bone in &rule.required_bones {
            if !rig.bound_bones.contains(req_bone) {
                return Err(reject(CapabilityRejectReason::MissingRequiredBone {
                    bone: req_bone.clone(),
                }));
            }
        }

        for req_anchor in &rule.required_anchors {
            let in_rig = rig.bound_anchors.contains(req_anchor);
            let in_env = request
                .environment
                .available_anchors
                .iter()
                .any(|a| a == req_anchor);
            let in_targets = request
                .environment
                .anchor_targets
                .iter()
                .any(|t| t.anchor_id == *req_anchor);
            if !in_rig && !in_env && !in_targets {
                return Err(reject(CapabilityRejectReason::MissingRequiredAnchor {
                    anchor: req_anchor.clone(),
                }));
            }
        }

        for req_cap in &rule.required_capabilities {
            if req_cap == "intact_dominant_arm" {
                if !request.equipment.dominant_arm_intact() {
                    return Err(reject(CapabilityRejectReason::BrokenOrMissingLimb {
                        limb: "dominant_arm".to_string(),
                    }));
                }
                continue;
            }
            if req_cap == "intact_offhand_arm" {
                if !request.equipment.offhand_arm_intact() {
                    return Err(reject(CapabilityRejectReason::BrokenOrMissingLimb {
                        limb: "offhand_arm".to_string(),
                    }));
                }
                continue;
            }
            if topo_spec.forbids_capability(req_cap) {
                return Err(reject(CapabilityRejectReason::ForbiddenCapability {
                    capability: req_cap.clone(),
                }));
            }
            if !topo_spec.has_capability(req_cap) && !rig.capabilities.contains(req_cap) {
                return Err(reject(CapabilityRejectReason::MissingRequiredCapability {
                    capability: req_cap.clone(),
                }));
            }
        }

        if let Some(combat) = &rule.combat_key {
            if combat.requires_intact_offhand && !request.equipment.offhand_arm_intact() {
                return Err(reject(CapabilityRejectReason::BrokenOrMissingLimb {
                    limb: "offhand_arm".to_string(),
                }));
            }
            if combat.requires_magic_capability {
                if request.equipment.silenced {
                    return Err(reject(CapabilityRejectReason::Silenced));
                }
                if !request.equipment.can_cast_magic {
                    return Err(reject(CapabilityRejectReason::CannotCastMagic));
                }
            }
            if combat.requires_weapon_equipped {
                let is_shield = combat.weapon_class == "shield";
                let weapon_matches = if is_shield {
                    request.equipment.has_shield
                        || request
                            .equipment
                            .offhand_class
                            .as_deref()
                            .is_some_and(|cls| combat.accepts_weapon_class(cls))
                        || request
                            .equipment
                            .weapon_class
                            .as_deref()
                            .is_some_and(|cls| combat.accepts_weapon_class(cls))
                } else {
                    request
                        .equipment
                        .weapon_class
                        .as_deref()
                        .is_some_and(|cls| combat.accepts_weapon_class(cls))
                };
                if !weapon_matches {
                    return Err(reject(CapabilityRejectReason::MissingWeapon {
                        required_weapon_class: combat.weapon_class.clone(),
                    }));
                }
                if !is_shield && combat.grip == WeaponGripMode::Dual {
                    if request.equipment.grip != WeaponGripMode::Dual {
                        return Err(reject(CapabilityRejectReason::WeaponGripMismatch {
                            required_grip: combat.grip,
                            actual_grip: request.equipment.grip,
                        }));
                    }
                } else if !is_shield
                    && combat.grip == WeaponGripMode::Bow
                    && request.equipment.grip != WeaponGripMode::Bow
                {
                    return Err(reject(CapabilityRejectReason::WeaponGripMismatch {
                        required_grip: combat.grip,
                        actual_grip: request.equipment.grip,
                    }));
                }
            }
        }

        if rule.requires_action_timeline {
            match &request.action {
                None => return Err(reject(CapabilityRejectReason::MissingActionTimeline)),
                Some(action) => {
                    if action.validate().is_err() {
                        return Err(reject(CapabilityRejectReason::InvalidActionTimeline));
                    }
                }
            }
        }

        Ok(rule)
    }
}

/// Right-handed rotation of downward unit segment `(0, -1, 0)` around `+X` by `rx_rad`.
/// Proves the cross-engine sign law: `rx > 0` swings backward (`z < 0`), `rx < 0` swings forward (`z > 0`).
pub fn downward_segment_pitch_vec(rx_rad: f32) -> [f32; 3] {
    [0.0, -rx_rad.cos(), -rx_rad.sin()]
}

fn default_true() -> bool {
    true
}

fn default_up() -> [f32; 3] {
    [0.0, 1.0, 0.0]
}

fn is_finite_vec3(v: [f32; 3]) -> bool {
    v.iter().all(|c| c.is_finite())
}

fn is_unit_vec3(v: [f32; 3]) -> bool {
    if !is_finite_vec3(v) {
        return false;
    }
    let norm = (v[0] * v[0] + v[1] * v[1] + v[2] * v[2]).sqrt();
    (norm - 1.0).abs() <= 1e-3
}

fn check_unit(actual: &str, field: &str, expected: &str) -> Result<(), MotionV2Error> {
    if actual != expected {
        return Err(MotionV2Error::InvalidUnitConvention {
            field: field.to_string(),
            expected: expected.to_string(),
            actual: actual.to_string(),
        });
    }
    Ok(())
}

fn check_coord(actual: &str, field: &str, expected: &str) -> Result<(), MotionV2Error> {
    if actual != expected {
        return Err(MotionV2Error::InvalidCoordinateSystem {
            field: field.to_string(),
            expected: expected.to_string(),
            actual: actual.to_string(),
        });
    }
    Ok(())
}

/// Blend mask scope for humanoid everyday life, craft, and social posture transitions.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum HumanoidPostureMask {
    /// Drives full body including pelvis drop and lower limbs.
    FullBody,
    /// Drives torso/arms/head only, preserving locomotion underneath.
    UpperBodyOnly,
    /// Drives upper body overlay on top of a seated posture.
    SeatedUpperOverlay,
    /// Anchors back/shoulder lean while preserving relaxed standing legs.
    StandingLean,
    /// Supine recumbent posture anchored to a bed surface.
    RecumbentBed,
}

/// Pure-data specification for a humanoid life/craft/social posture and its safe blend window.
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct HumanoidLifePostureSpec {
    pub action_id: &'static str,
    pub blend_in_ms: u32,
    pub blend_out_ms: u32,
    pub interruptible: bool,
    pub required_anchor: Option<&'static str>,
    pub mask: HumanoidPostureMask,
    pub pelvis_drop_m: f32,
    pub pelvis_pitch_rad: f32,
    pub spine_pitch_rad: f32,
    /// Humanoid knee flexion in radians (`bendSign = +1`, must be in `[0.0, 2.3038]`).
    pub knee_rx_rad: f32,
    /// Left elbow flexion in radians (`bendSign = -1`, must be in `[-2.3562, 0.0]`).
    pub elbow_l_rx_rad: f32,
    /// Right elbow flexion in radians (`bendSign = -1`, must be in `[-2.3562, 0.0]`).
    pub elbow_r_rx_rad: f32,
    pub suppressed_layers: &'static [&'static str],
}

