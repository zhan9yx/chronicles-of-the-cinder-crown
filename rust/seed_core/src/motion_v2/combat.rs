//! Humanoid and semi-humanoid weapon x physical/magic/hybrid layered combat motion
//! evaluator bound directly to authoritative `ActionTimeline` phases (`WP-AC11`).
//!
//! Guarantees:
//! - At least 11 (14 canonical) distinct humanoid/semi-humanoid combat sets loaded from
//!   `data/motion_library/v2/combat_sets.json`.
//! - Direct binding to Rust `ActionTimeline` / `ActionTimelineView` phases:
//!   `windup`, `active`, `release`, `recovery`, `cancel_window`, and `interrupted`.
//! - Mutually exclusive upper-body combat layers (`upper_combat_weapon` vs
//!   `upper_combat_magic`) validated against `LayerMaskCatalog`.
//! - Analytic 2-bone off-hand secondary grip IK (`bendSign = -1` elbow pole, zero pole
//!   flips) with mandatory post-ROM Forward Kinematics revalidation (`<= 1 mm` residual).
//! - Explicit capability rejection for broken arms, disarm/missing weapon, silenced or
//!   non-magical casters, and non-humanoid topologies, plus opt-in approved fallback
//!   resolution (e.g., disarmed weapon -> `unarmed`, silenced staff -> `staff_melee`,
//!   silenced spellsword -> `1h_sword`).
//! - Scaling across Petite, Standard, Stout, Goblin, Orc, and Skeleton rig proportions.
//! - Zero `.unwrap()`, zero `.expect()`, zero `unsafe`, zero wall-clock dependencies.

use std::collections::{BTreeMap, BTreeSet};

use serde::{Deserialize, Serialize};

use crate::action_timeline::ActionPhase;
use crate::motion_v2::types::{
    ActionTimelineView, CapabilityRejectReason, CombatDeliveryKind, ContactResult, DominantHand,
    EquipmentView, LayerMaskCatalog, MAX_CONTACT_RESIDUAL_M, MOTION_V2_SCHEMA_VERSION, MotionEvent,
    MotionPoseFrameV2, MotionV2Error, PoseDiagnostics, RigBindingSummary, RigTopologyId,
    WeaponGripMode,
};

/// Canonical embedded combat sets JSON (`data/motion_library/v2/combat_sets.json`).
pub const CANONICAL_COMBAT_SETS_JSON: &str =
    include_str!("../../../../data/motion_library/v2/combat_sets.json");

/// Minimum number of distinct combat sets required by WP-AC11.
pub const MIN_REQUIRED_COMBAT_SETS: usize = 11;

/// Canonical 20 humanoid bones in deterministic evaluation order.
pub const HUMANOID_COMBAT_BONES_20: [&str; 20] = [
    "root",
    "pelvis",
    "spine",
    "chest",
    "neck",
    "head",
    "shoulder.L",
    "shoulder.R",
    "upperArm.L",
    "upperArm.R",
    "forearm.L",
    "forearm.R",
    "hand.L",
    "hand.R",
    "thigh.L",
    "thigh.R",
    "shin.L",
    "shin.R",
    "foot.L",
    "foot.R",
];

/// Elbow flexion anatomical bounds (`bendSign = -1`, `[-135 deg, 0 deg]`).
pub const ELBOW_RX_MIN_RAD: f32 = -2.3562;
pub const ELBOW_RX_MAX_RAD: f32 = 0.0;

/// Knee flexion anatomical bounds (`bendSign = +1`, `[0 deg, +132 deg]`).
pub const KNEE_RX_MIN_RAD: f32 = 0.0;
pub const KNEE_RX_MAX_RAD: f32 = 2.3038;

/// Six combat animation phases mapped deterministically from authoritative `ActionTimeline`.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum CombatMotionPhase {
    Windup,
    Active,
    Release,
    Recovery,
    CancelWindow,
    Interrupted,
}

impl CombatMotionPhase {
    /// Canonical snake_case phase token matching `combat_sets.json`.
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::Windup => "windup",
            Self::Active => "active",
            Self::Release => "release",
            Self::Recovery => "recovery",
            Self::CancelWindow => "cancel_window",
            Self::Interrupted => "interrupted",
        }
    }

    /// All 6 canonical combat motion phases.
    pub const ALL: [Self; 6] = [
        Self::Windup,
        Self::Active,
        Self::Release,
        Self::Recovery,
        Self::CancelWindow,
        Self::Interrupted,
    ];
}

/// Standardized humanoid and semi-humanoid body scale profiles.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum CombatBodyScaleId {
    Petite,
    Standard,
    Stout,
    Goblin,
    Orc,
    Skeleton,
}

impl CombatBodyScaleId {
    /// All 6 canonical body scale profiles.
    pub const ALL: [Self; 6] = [
        Self::Petite,
        Self::Standard,
        Self::Stout,
        Self::Goblin,
        Self::Orc,
        Self::Skeleton,
    ];

    /// Canonical snake_case identifier matching `combat_sets.json`.
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::Petite => "petite",
            Self::Standard => "standard",
            Self::Stout => "stout",
            Self::Goblin => "goblin",
            Self::Orc => "orc",
            Self::Skeleton => "skeleton",
        }
    }
}

impl Default for CombatBodyScaleId {
    fn default() -> Self {
        Self::Standard
    }
}

/// Physical proportions and kinematic clearances for one body scale profile.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CombatBodyScaleProfile {
    pub id: CombatBodyScaleId,
    pub display_name: String,
    pub body_plan: String,
    pub height_scale: f32,
    pub stature_m: f32,
    pub girth_scale: f32,
    pub shoulder_width_m: f32,
    pub upper_arm_len_m: f32,
    pub forearm_len_m: f32,
    pub hand_grip_len_m: f32,
    pub torso_height_m: f32,
    pub pelvis_height_m: f32,
    pub forward_hunch_rad: f32,
    pub girth_abduction_rad: f32,
    pub tempo_scale: f32,
}

impl CombatBodyScaleProfile {
    /// Total arm reach from shoulder pivot to palm grip center (`upper + forearm + hand_grip`).
    pub fn arm_reach_m(&self) -> f32 {
        self.upper_arm_len_m + self.forearm_len_m + self.hand_grip_len_m
    }

    /// Arm reach multiplier normalized against Standard humanoid (`0.64 m`).
    pub fn arm_scale(&self) -> f32 {
        self.arm_reach_m() / 0.64
    }
}

/// Optional per-phase local secondary grip offsets (for shaft sliding / bowstring draw).
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub struct PhaseVec3Overrides {
    pub windup: [f32; 3],
    pub active: [f32; 3],
    pub release: [f32; 3],
    pub recovery: [f32; 3],
    pub cancel_window: [f32; 3],
    pub interrupted: [f32; 3],
}

impl PhaseVec3Overrides {
    /// Look up the vector for a specific `CombatMotionPhase`.
    pub const fn for_phase(&self, phase: CombatMotionPhase) -> [f32; 3] {
        match phase {
            CombatMotionPhase::Windup => self.windup,
            CombatMotionPhase::Active => self.active,
            CombatMotionPhase::Release => self.release,
            CombatMotionPhase::Recovery => self.recovery,
            CombatMotionPhase::CancelWindow => self.cancel_window,
            CombatMotionPhase::Interrupted => self.interrupted,
        }
    }
}

/// Pure-data weapon sidecar specification matching Plan Section 9.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct WeaponSidecarSpec {
    pub weapon_class: String,
    pub grip_mode: WeaponGripMode,
    pub primary_grip: String,
    pub secondary_grip: Option<String>,
    pub secondary_grip_offset_local_m: [f32; 3],
    #[serde(default)]
    pub secondary_grip_offset_by_phase: Option<PhaseVec3Overrides>,
    pub tip_offset_local_m: [f32; 3],
    pub strike_markers: Vec<String>,
    pub cast_origin: Option<String>,
    pub weapon_length_m: f32,
    pub allowed_techniques: Vec<String>,
}

/// Reference default phase durations in ms (preview defaults; runtime uses `ActionTimeline`).
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CombatTimingDefaultsMs {
    pub windup_ms: u64,
    pub active_ms: u64,
    pub recovery_ms: u64,
    pub cancel_after_ms: u64,
}

/// Six-phase bone Euler XYZ keyframe map (radians, right-handed local space).
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub struct CombatPhaseKeyframes {
    pub windup: BTreeMap<String, [f32; 3]>,
    pub active: BTreeMap<String, [f32; 3]>,
    pub release: BTreeMap<String, [f32; 3]>,
    pub recovery: BTreeMap<String, [f32; 3]>,
    pub cancel_window: BTreeMap<String, [f32; 3]>,
    pub interrupted: BTreeMap<String, [f32; 3]>,
}

impl CombatPhaseKeyframes {
    /// Access the bone angle map for a specific phase.
    pub fn for_phase(&self, phase: CombatMotionPhase) -> &BTreeMap<String, [f32; 3]> {
        match phase {
            CombatMotionPhase::Windup => &self.windup,
            CombatMotionPhase::Active => &self.active,
            CombatMotionPhase::Release => &self.release,
            CombatMotionPhase::Recovery => &self.recovery,
            CombatMotionPhase::CancelWindow => &self.cancel_window,
            CombatMotionPhase::Interrupted => &self.interrupted,
        }
    }
}

/// Discrete animation event rule bound to a combat motion phase.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CombatPhaseEventSpec {
    pub phase: CombatMotionPhase,
    pub kind: String,
    pub channel: String,
    pub payload: String,
}

/// Authoritative specification for one humanoid/semi-humanoid combat motion set.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CombatSetSpec {
    pub set_id: String,
    pub activity_id: String,
    pub display_name: String,
    pub body_plans: Vec<String>,
    pub weapon_class: String,
    pub accepted_weapon_classes: Vec<String>,
    pub grip: WeaponGripMode,
    pub delivery: CombatDeliveryKind,
    pub layer_id: String,
    pub exclusive_with_layer: Option<String>,
    pub default_stance: String,
    pub techniques: Vec<String>,
    #[serde(default)]
    pub skill_aliases: Vec<String>,
    #[serde(default)]
    pub legacy_aliases: Vec<String>,
    pub requires_weapon_equipped: bool,
    pub requires_shield: bool,
    pub requires_secondary_grip_ik: bool,
    pub requires_intact_dominant_arm: bool,
    pub requires_intact_offhand_arm: bool,
    pub requires_magic_capability: bool,
    pub approved_disarm_fallback: Option<String>,
    pub approved_silenced_fallback: Option<String>,
    pub weapon_sidecar: WeaponSidecarSpec,
    pub timing_defaults_ms: CombatTimingDefaultsMs,
    pub phase_keyframes: CombatPhaseKeyframes,
    pub phase_events: Vec<CombatPhaseEventSpec>,
}

impl CombatSetSpec {
    /// Returns `true` if `weapon_token` is accepted by this combat set.
    pub fn accepts_weapon_class(&self, weapon_token: &str) -> bool {
        let norm = weapon_token.trim().to_ascii_lowercase();
        self.weapon_class.eq_ignore_ascii_case(&norm)
            || self
                .accepted_weapon_classes
                .iter()
                .any(|c| c.eq_ignore_ascii_case(&norm))
    }

    /// Returns `true` if `token` matches this set's ID, activity ID, skill alias, or legacy alias.
    pub fn matches_token(&self, token: &str) -> bool {
        let norm = token.trim().to_ascii_lowercase();
        self.set_id.eq_ignore_ascii_case(&norm)
            || self.activity_id.eq_ignore_ascii_case(&norm)
            || self
                .skill_aliases
                .iter()
                .any(|a| a.eq_ignore_ascii_case(&norm))
            || self
                .legacy_aliases
                .iter()
                .any(|a| a.eq_ignore_ascii_case(&norm))
    }
}

/// Top-level combat motion sets catalog (`data/motion_library/v2/combat_sets.json`).
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CombatSetsCatalog {
    pub schema_version: u32,
    pub contract_id: String,
    pub timeline_phases: Vec<CombatMotionPhase>,
    pub body_scale_profiles: Vec<CombatBodyScaleProfile>,
    pub combat_sets: Vec<CombatSetSpec>,
}

/// Sampled phase and normalized progress from an authoritative `ActionTimelineView`.
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct SampledTimelinePhase {
    pub phase: CombatMotionPhase,
    pub phase_u: f32,
    pub done: bool,
    pub interrupted: bool,
    pub impact_window_active: bool,
}

/// Request payload for evaluating one combat motion frame in Motion Runtime v2.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CombatMotionRequest {
    pub actor_id: String,
    pub rig_id: String,
    pub profile_id: String,
    pub topology: RigTopologyId,
    pub requested_set: String,
    #[serde(default)]
    pub technique: Option<String>,
    #[serde(default)]
    pub body_scale: CombatBodyScaleId,
    pub sim_ms: u64,
    #[serde(default)]
    pub prev_sim_ms: Option<u64>,
    #[serde(default)]
    pub equipment: EquipmentView,
    #[serde(default)]
    pub action: Option<ActionTimelineView>,
    #[serde(default)]
    pub cancel_after_ms: Option<u64>,
    #[serde(default)]
    pub active_other_layers: Vec<String>,
    #[serde(default)]
    pub allow_approved_fallback: bool,
    #[serde(default)]
    pub interrupt_started_ms: Option<u64>,
}

/// Complete FK-revalidated combat evaluation output for one simulation tick.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CombatEvaluationResult {
    pub set_id: String,
    pub activity_id: String,
    pub layer_id: String,
    pub delivery: CombatDeliveryKind,
    pub grip: WeaponGripMode,
    pub body_scale: CombatBodyScaleId,
    pub phase: CombatMotionPhase,
    pub phase_u: f32,
    pub done: bool,
    pub interrupted: bool,
    pub impact_window_active: bool,
    pub fallback_applied: bool,
    pub fallback_reason: Option<CapabilityRejectReason>,
    pub primary_grip_socket: String,
    pub secondary_grip_socket: Option<String>,
    pub primary_grip_world_m: [f32; 3],
    pub secondary_grip_target_world_m: Option<[f32; 3]>,
    pub secondary_grip_solved_world_m: Option<[f32; 3]>,
    pub secondary_grip_residual_m: f32,
    pub weapon_tip_world_m: [f32; 3],
    pub cast_origin_world_m: Option<[f32; 3]>,
    pub pose_frame: MotionPoseFrameV2,
    pub bone_world_positions: BTreeMap<String, [f32; 3]>,
    pub bone_euler_rad: BTreeMap<String, [f32; 3]>,
}

impl CombatSetsCatalog {
    /// Load and validate the canonical embedded `combat_sets.json` catalog.
    pub fn load_canonical(layers: &LayerMaskCatalog) -> Result<Self, MotionV2Error> {
        Self::from_json_str(CANONICAL_COMBAT_SETS_JSON, layers)
    }

    /// Parse and validate a `combat_sets.json` string against `LayerMaskCatalog`.
    pub fn from_json_str(json: &str, layers: &LayerMaskCatalog) -> Result<Self, MotionV2Error> {
        let catalog: Self = serde_json::from_str(json)
            .map_err(|err| MotionV2Error::JsonParseError(format!("combat_sets.json: {err}")))?;
        catalog.validate(layers)?;
        Ok(catalog)
    }

    /// Validate schema version, set cardinality, layer mask boundaries, and anatomical ROM bounds.
    pub fn validate(&self, layers: &LayerMaskCatalog) -> Result<(), MotionV2Error> {
        if self.schema_version != MOTION_V2_SCHEMA_VERSION {
            return Err(MotionV2Error::UnsupportedSchemaVersion {
                expected: MOTION_V2_SCHEMA_VERSION,
                actual: self.schema_version,
            });
        }
        if self.combat_sets.len() < MIN_REQUIRED_COMBAT_SETS {
            return Err(MotionV2Error::InvalidActivityRule {
                activity_id: self.contract_id.clone(),
                reason: format!(
                    "expected at least {} combat sets, found {}",
                    MIN_REQUIRED_COMBAT_SETS,
                    self.combat_sets.len()
                ),
            });
        }
        for required_phase in CombatMotionPhase::ALL {
            if !self.timeline_phases.contains(&required_phase) {
                return Err(MotionV2Error::InvalidActivityRule {
                    activity_id: self.contract_id.clone(),
                    reason: format!("missing timeline phase '{}'", required_phase.as_str()),
                });
            }
        }
        for required_scale in CombatBodyScaleId::ALL {
            if self.body_scale_profile(required_scale).is_none() {
                return Err(MotionV2Error::InvalidActivityRule {
                    activity_id: self.contract_id.clone(),
                    reason: format!("missing body scale profile '{}'", required_scale.as_str()),
                });
            }
        }

        let mut seen_sets = BTreeSet::new();
        for set in &self.combat_sets {
            if set.set_id.trim().is_empty() {
                return Err(MotionV2Error::EmptyIdentifier {
                    field: "combatSet.setId".to_string(),
                });
            }
            if !seen_sets.insert(set.set_id.as_str()) {
                return Err(MotionV2Error::DuplicateIdentifier {
                    kind: "combatSet".to_string(),
                    id: set.set_id.clone(),
                });
            }
            let layer = layers
                .get(&set.layer_id)
                .ok_or_else(|| MotionV2Error::UnknownLayer(set.layer_id.clone()))?;

            // Validate every phase keyframe respects layer excludedBones and anatomical bendSign ROM.
            for phase in CombatMotionPhase::ALL {
                let frame = set.phase_keyframes.for_phase(phase);
                for (bone, angles) in frame {
                    if !angles.iter().all(|a| a.is_finite()) {
                        return Err(MotionV2Error::InvalidVector {
                            field: format!("{}.{}.{}", set.set_id, phase.as_str(), bone),
                        });
                    }
                    if layer.excluded_bones.iter().any(|ex| ex == bone) {
                        return Err(MotionV2Error::InvalidActivityRule {
                            activity_id: set.set_id.clone(),
                            reason: format!(
                                "phase '{}' writes bone '{}' excluded by layer '{}'",
                                phase.as_str(),
                                bone,
                                set.layer_id
                            ),
                        });
                    }
                    if (bone == "forearm.L" || bone == "forearm.R")
                        && (angles[0] < ELBOW_RX_MIN_RAD - 1e-4
                            || angles[0] > ELBOW_RX_MAX_RAD + 1e-4)
                    {
                        return Err(MotionV2Error::InvalidActivityRule {
                            activity_id: set.set_id.clone(),
                            reason: format!(
                                "elbow '{}' rx={} violates bendSign=-1 bounds [{}, {}]",
                                bone, angles[0], ELBOW_RX_MIN_RAD, ELBOW_RX_MAX_RAD
                            ),
                        });
                    }
                    if (bone == "shin.L" || bone == "shin.R")
                        && (angles[0] < KNEE_RX_MIN_RAD - 1e-4
                            || angles[0] > KNEE_RX_MAX_RAD + 1e-4)
                    {
                        return Err(MotionV2Error::InvalidActivityRule {
                            activity_id: set.set_id.clone(),
                            reason: format!(
                                "knee '{}' rx={} violates bendSign=+1 bounds [{}, {}]",
                                bone, angles[0], KNEE_RX_MIN_RAD, KNEE_RX_MAX_RAD
                            ),
                        });
                    }
                }
            }
        }

        // Verify fallback set references exist.
        for set in &self.combat_sets {
            for fb in [
                set.approved_disarm_fallback.as_deref(),
                set.approved_silenced_fallback.as_deref(),
            ]
            .into_iter()
            .flatten()
            {
                if !seen_sets.contains(fb) {
                    return Err(MotionV2Error::UnknownActivity(fb.to_string()));
                }
            }
        }

        Ok(())
    }

    /// Look up a combat set by exact canonical `set_id`.
    pub fn get(&self, set_id: &str) -> Option<&CombatSetSpec> {
        self.combat_sets.iter().find(|s| s.set_id == set_id)
    }

    /// Look up a body scale profile by enum ID.
    pub fn body_scale_profile(&self, id: CombatBodyScaleId) -> Option<&CombatBodyScaleProfile> {
        self.body_scale_profiles.iter().find(|p| p.id == id)
    }

    /// Resolve a combat set by canonical ID, activity ID, skill alias, legacy alias,
    /// or equipped weapon class + delivery modality.
    pub fn resolve_by_token_or_equipment(
        &self,
        requested: &str,
        equipment: &EquipmentView,
    ) -> Option<&CombatSetSpec> {
        let trimmed = requested.trim();
        if let Some(exact) = self.combat_sets.iter().find(|s| s.set_id.eq_ignore_ascii_case(trimmed))
        {
            return Some(exact);
        }
        if let Some(matched) = self.combat_sets.iter().find(|s| s.matches_token(trimmed)) {
            return Some(matched);
        }
        if trimmed.eq_ignore_ascii_case("auto") || trimmed.eq_ignore_ascii_case("attack") {
            return self.infer_set_from_equipment(equipment);
        }
        None
    }

    /// Infer the most appropriate combat motion set from equipped weapon, grip, shield, and magic state.
    pub fn infer_set_from_equipment(&self, equipment: &EquipmentView) -> Option<&CombatSetSpec> {
        let cls = equipment
            .weapon_class
            .as_deref()
            .map(|s| s.trim().to_ascii_lowercase());
        if equipment.has_shield
            && cls
                .as_deref()
                .is_none_or(|c| c == "sword" || c == "1h_sword" || c == "shield" || c == "mace_1h")
        {
            return self.get("sword_shield");
        }
        match cls.as_deref() {
            None | Some("unarmed") | Some("none") => {
                if equipment.can_cast_magic && !equipment.silenced {
                    self.get("magic_hands")
                } else {
                    self.get("unarmed")
                }
            }
            Some(c) if c.contains("bow") => self.get("bow_ranged"),
            Some(c) if c.contains("wand") || c.contains("rod") || c.contains("scepter") => {
                self.get("magic_wand")
            }
            Some(c) if c.contains("staff") => {
                if equipment.can_cast_magic && !equipment.silenced {
                    self.get("magic_staff")
                } else {
                    self.get("staff_melee")
                }
            }
            Some(c) if c.contains("dagger") || c.contains("knife") => self.get("dagger_dual"),
            Some(c)
                if c.contains("spear")
                    || c.contains("polearm")
                    || c.contains("halberd")
                    || c.contains("lance")
                    || c.contains("pike") =>
            {
                self.get("polearm_spear")
            }
            Some(c)
                if c.contains("hammer")
                    || c.contains("maul")
                    || c.contains("greatclub")
                    || c.contains("pickaxe") =>
            {
                self.get("2h_hammer")
            }
            Some(c)
                if c.contains("greatsword")
                    || c.contains("greataxe")
                    || c.contains("claymore")
                    || c.contains("2h_sword") =>
            {
                self.get("2h_greatsword")
            }
            Some(c) if c.contains("axe") || c.contains("club") || c.contains("mace") => {
                self.get("1h_axe")
            }
            Some(c) if c.contains("spellsword") || c.contains("runeblade") => {
                self.get("hybrid_spellsword")
            }
            Some(_) => {
                if equipment.grip == WeaponGripMode::TwoHand {
                    self.get("2h_greatsword")
                } else if equipment.grip == WeaponGripMode::Dual {
                    self.get("dagger_dual")
                } else if equipment.grip == WeaponGripMode::Bow {
                    self.get("bow_ranged")
                } else {
                    self.get("1h_sword")
                }
            }
        }
    }

    /// Validate that a combat set can legally execute for `request`, `rig`, and `layers`.
    pub fn check_set_capability<'a>(
        &'a self,
        set: &'a CombatSetSpec,
        request: &CombatMotionRequest,
        rig: &RigBindingSummary,
        layers: &LayerMaskCatalog,
    ) -> Result<(), MotionV2Error> {
        let reject = |reason: CapabilityRejectReason, fallback: Option<String>| {
            MotionV2Error::CapabilityRejected {
                activity_id: set.set_id.clone(),
                topology: request.topology,
                reason,
                approved_fallback: fallback,
            }
        };

        // 1. Topology check: only humanoid/semi-humanoid rigs may execute weapon/magic sets.
        if request.topology != RigTopologyId::Humanoid || rig.topology != RigTopologyId::Humanoid {
            return Err(reject(
                CapabilityRejectReason::TopologyExplicitlyForbidden,
                None,
            ));
        }

        // 2. Mutually exclusive upper-body combat layers (`upper_combat_weapon` vs `upper_combat_magic`).
        let mut active_layers: Vec<&str> = request
            .active_other_layers
            .iter()
            .map(String::as_str)
            .collect();
        active_layers.push(set.layer_id.as_str());
        layers.validate_active_layer_set(&active_layers)?;

        // 3. ActionTimeline validity check (visual combat always binds to Rust ActionTimeline).
        let timeline = match &request.action {
            None => return Err(reject(CapabilityRejectReason::MissingActionTimeline, None)),
            Some(tl) => {
                if tl.validate().is_err() {
                    return Err(reject(CapabilityRejectReason::InvalidActionTimeline, None));
                }
                tl
            }
        };
        let _ = timeline;

        // 4. Arm capability checks (broken dominant / offhand limb rejection).
        if set.requires_intact_dominant_arm && !request.equipment.dominant_arm_intact() {
            return Err(reject(
                CapabilityRejectReason::BrokenOrMissingLimb {
                    limb: "dominant_arm".to_string(),
                },
                None,
            ));
        }
        if set.requires_intact_offhand_arm && !request.equipment.offhand_arm_intact() {
            let offhand_fallback = if set.requires_weapon_equipped
                && request.equipment.dominant_arm_intact()
                && set.set_id == "hybrid_spellsword"
            {
                Some("1h_sword".to_string())
            } else if request.equipment.dominant_arm_intact() && !set.requires_shield {
                Some("unarmed".to_string())
            } else {
                None
            };
            return Err(reject(
                CapabilityRejectReason::BrokenOrMissingLimb {
                    limb: "offhand_arm".to_string(),
                },
                offhand_fallback,
            ));
        }

        // 5. Required bones on rig.
        for bone in [
            "spine",
            "chest",
            "shoulder.R",
            "upperArm.R",
            "forearm.R",
            "hand.R",
        ] {
            if !rig.bound_bones.contains(bone) {
                return Err(reject(
                    CapabilityRejectReason::MissingRequiredBone {
                        bone: bone.to_string(),
                    },
                    None,
                ));
            }
        }
        if set.requires_intact_offhand_arm || set.requires_secondary_grip_ik {
            for bone in ["shoulder.L", "upperArm.L", "forearm.L", "hand.L"] {
                if !rig.bound_bones.contains(bone) {
                    return Err(reject(
                        CapabilityRejectReason::MissingRequiredBone {
                            bone: bone.to_string(),
                        },
                        None,
                    ));
                }
            }
        }

        // 6. Silenced / anti-magic capability check.
        if set.requires_magic_capability {
            if request.equipment.silenced {
                return Err(reject(
                    CapabilityRejectReason::Silenced,
                    set.approved_silenced_fallback.clone(),
                ));
            }
            if !request.equipment.can_cast_magic {
                return Err(reject(
                    CapabilityRejectReason::CannotCastMagic,
                    set.approved_silenced_fallback.clone(),
                ));
            }
        }

        // 7. Shield / weapon / disarm / grip checks.
        if set.requires_shield {
            let has_shield = request.equipment.has_shield
                || request
                    .equipment
                    .offhand_class
                    .as_deref()
                    .is_some_and(|c| set.accepts_weapon_class(c))
                || request
                    .equipment
                    .weapon_class
                    .as_deref()
                    .is_some_and(|c| c.to_ascii_lowercase().contains("shield"));
            if !has_shield {
                let fb = if request.equipment.weapon_class.is_some() {
                    Some("1h_sword".to_string())
                } else {
                    Some("unarmed".to_string())
                };
                return Err(reject(
                    CapabilityRejectReason::MissingWeapon {
                        required_weapon_class: "shield".to_string(),
                    },
                    fb,
                ));
            }
        } else if set.requires_weapon_equipped {
            let equipped_ok = request
                .equipment
                .weapon_class
                .as_deref()
                .is_some_and(|c| set.accepts_weapon_class(c));
            if !equipped_ok {
                let fb = if set.delivery == CombatDeliveryKind::Magic
                    && request.equipment.can_cast_magic
                    && !request.equipment.silenced
                {
                    set.approved_disarm_fallback
                        .clone()
                        .or_else(|| Some("unarmed".to_string()))
                } else {
                    Some("unarmed".to_string())
                };
                return Err(reject(
                    CapabilityRejectReason::MissingWeapon {
                        required_weapon_class: set.weapon_class.clone(),
                    },
                    fb,
                ));
            }
            if set.grip == WeaponGripMode::Dual && request.equipment.grip != WeaponGripMode::Dual {
                return Err(reject(
                    CapabilityRejectReason::WeaponGripMismatch {
                        required_grip: WeaponGripMode::Dual,
                        actual_grip: request.equipment.grip,
                    },
                    Some("unarmed".to_string()),
                ));
            }
            if set.grip == WeaponGripMode::Bow && request.equipment.grip != WeaponGripMode::Bow {
                return Err(reject(
                    CapabilityRejectReason::WeaponGripMismatch {
                        required_grip: WeaponGripMode::Bow,
                        actual_grip: request.equipment.grip,
                    },
                    Some("unarmed".to_string()),
                ));
            }
        }

        Ok(())
    }

    /// Evaluate a full combat motion frame bound directly to `ActionTimeline`, including
    /// capability checks, optional approved fallback, 2-bone secondary grip IK, ROM clamping,
    /// and mandatory post-ROM Forward Kinematics revalidation.
    pub fn evaluate_combat_motion(
        &self,
        request: &CombatMotionRequest,
        rig: &RigBindingSummary,
        layers: &LayerMaskCatalog,
    ) -> Result<CombatEvaluationResult, MotionV2Error> {
        let initial_set = self
            .resolve_by_token_or_equipment(&request.requested_set, &request.equipment)
            .ok_or_else(|| MotionV2Error::UnknownActivity(request.requested_set.clone()))?;

        let (active_set, fallback_applied, fallback_reason) =
            match self.check_set_capability(initial_set, request, rig, layers) {
                Ok(()) => (initial_set, false, None),
                Err(MotionV2Error::CapabilityRejected {
                    reason,
                    approved_fallback: Some(fb_id),
                    ..
                }) if request.allow_approved_fallback => {
                    let fb_set = self
                        .get(&fb_id)
                        .ok_or_else(|| MotionV2Error::UnknownActivity(fb_id.clone()))?;
                    self.check_set_capability(fb_set, request, rig, layers)?;
                    (fb_set, true, Some(reason))
                }
                Err(err) => return Err(err),
            };

        let timeline = request.action.as_ref().ok_or_else(|| {
            MotionV2Error::CapabilityRejected {
                activity_id: active_set.set_id.clone(),
                topology: request.topology,
                reason: CapabilityRejectReason::MissingActionTimeline,
                approved_fallback: None,
            }
        })?;
        let scale_profile = self
            .body_scale_profile(request.body_scale)
            .ok_or_else(|| MotionV2Error::UnknownTopology(request.body_scale.as_str().to_string()))?;

        let sampled = sample_timeline_combat_phase(
            timeline,
            request.sim_ms,
            request.prev_sim_ms,
            request.cancel_after_ms,
            request.interrupt_started_ms,
        );

        let mirror_left = request.equipment.dominant_hand == DominantHand::L;
        let technique_mod = technique_modifier(active_set, request.technique.as_deref());

        // 1. Sample piecewise smooth Euler XYZ local angles from phase keyframes.
        let mut bone_euler: BTreeMap<String, [f32; 3]> = BTreeMap::new();
        for &bone in &HUMANOID_COMBAT_BONES_20 {
            bone_euler.insert(bone.to_string(), [0.0, 0.0, 0.0]);
        }

        if !sampled.done {
            let layer_spec = layers
                .get(&active_set.layer_id)
                .ok_or_else(|| MotionV2Error::UnknownLayer(active_set.layer_id.clone()))?;

            for &canonical_bone in &HUMANOID_COMBAT_BONES_20 {
                if layer_spec.excluded_bones.iter().any(|ex| ex == canonical_bone) {
                    continue;
                }
                let lookup_bone = if mirror_left {
                    mirror_bone_name(canonical_bone)
                } else {
                    canonical_bone
                };
                let mut ang = sample_bone_euler_for_phase(
                    &active_set.phase_keyframes,
                    lookup_bone,
                    sampled.phase,
                    sampled.phase_u,
                    active_set.requires_secondary_grip_ik,
                );

                // Apply technique-specific directional nuance (e.g. thrust vs slash, hook vs jab).
                apply_technique_delta(lookup_bone, technique_mod, sampled.phase, sampled.phase_u, &mut ang);

                // Apply body-scale hunch and stout/orc girth shoulder clearance.
                apply_body_scale_adaptation(lookup_bone, scale_profile, sampled.phase, sampled.phase_u, &mut ang);

                // Mirror bilateral rotations when dominant hand is Left (lateralMirrorSignL = -1).
                if mirror_left {
                    ang[1] = -ang[1];
                    ang[2] = -ang[2];
                }

                bone_euler.insert(canonical_bone.to_string(), ang);
            }
        }

        // 2. Clamp initial Euler rotations to anatomical ROM and build initial quaternions.
        let mut rom_clamped_bones: Vec<String> = Vec::new();
        let mut local_quats: BTreeMap<String, [f32; 4]> = BTreeMap::new();
        for &bone in &HUMANOID_COMBAT_BONES_20 {
            let raw = bone_euler.get(bone).copied().unwrap_or([0.0, 0.0, 0.0]);
            let (clamped, was_clamped) = clamp_humanoid_bone_rom(bone, raw);
            if was_clamped && !rom_clamped_bones.iter().any(|b| b == bone) {
                rom_clamped_bones.push(bone.to_string());
            }
            bone_euler.insert(bone.to_string(), clamped);
            local_quats.insert(bone.to_string(), euler_xyz_to_quat(clamped));
        }

        // 3. Initial Forward Kinematics to locate primary grip socket and weapon frame.
        let skeleton_dims = HumanoidSkeletonDims::from_profile(scale_profile);
        let initial_fk = evaluate_humanoid_fk(&skeleton_dims, &local_quats);

        let primary_socket_name = resolve_socket_for_hand(
            &active_set.weapon_sidecar.primary_grip,
            mirror_left,
        );
        let primary_hand_bone = if primary_socket_name.ends_with(".L") {
            "hand.L"
        } else {
            "hand.R"
        };
        let offhand_is_left = primary_hand_bone == "hand.R";

        let primary_grip_world_initial = compute_grip_world_pos(
            &initial_fk,
            primary_hand_bone,
            scale_profile.hand_grip_len_m,
        );
        let primary_hand_rot_initial = initial_fk
            .world_rot
            .get(primary_hand_bone)
            .copied()
            .unwrap_or(MAT3_IDENTITY);

        // 4. Secondary two-hand grip / bowstring IK solve when active and both arms are intact.
        let mut contacts: Vec<ContactResult> = Vec::new();
        let mut secondary_grip_target_world: Option<[f32; 3]> = None;
        let mut secondary_grip_solved_world: Option<[f32; 3]> = None;
        let mut secondary_grip_residual_m = 0.0_f32;

        let engage_secondary_ik = !sampled.done
            && active_set.requires_secondary_grip_ik
            && request.equipment.arm_l_intact
            && request.equipment.arm_r_intact;

        if engage_secondary_ik {
            let local_off = sample_secondary_grip_offset(
                &active_set.weapon_sidecar,
                sampled.phase,
                sampled.phase_u,
            );
            let arm_scale = scale_profile.arm_scale();
            let scaled_off = [
                if mirror_left { -local_off[0] } else { local_off[0] } * arm_scale,
                local_off[1] * arm_scale,
                local_off[2] * arm_scale,
            ];
            let target_world = vec3_add(
                primary_grip_world_initial,
                mat3_mul_vec3(primary_hand_rot_initial, scaled_off),
            );
            secondary_grip_target_world = Some(target_world);

            let (shoulder_bone, upper_bone, forearm_bone, hand_bone, pole_local) =
                if offhand_is_left {
                    (
                        "shoulder.L",
                        "upperArm.L",
                        "forearm.L",
                        "hand.L",
                        [-0.36_f32, -0.22, -0.90],
                    )
                } else {
                    // Right hand drawing bowstring uses an elevated archer drawing elbow pole.
                    let pole = if active_set.grip == WeaponGripMode::Bow {
                        [0.52_f32, 0.28, -0.80]
                    } else {
                        [0.36_f32, -0.22, -0.90]
                    };
                    ("shoulder.R", "upperArm.R", "forearm.R", "hand.R", pole)
                };

            let shoulder_world_rot = initial_fk
                .world_rot
                .get(shoulder_bone)
                .copied()
                .unwrap_or(MAT3_IDENTITY);
            let upper_world_pos = initial_fk
                .world_pos
                .get(upper_bone)
                .copied()
                .unwrap_or([0.0, 0.0, 0.0]);

            let l1 = scale_profile.upper_arm_len_m;
            let l2_eff = scale_profile.forearm_len_m + scale_profile.hand_grip_len_m;

            let (q_upper, rx_elbow, upper_euler) = solve_two_bone_arm_ik(
                upper_world_pos,
                shoulder_world_rot,
                target_world,
                l1,
                l2_eff,
                pole_local,
            );
            let (clamped_elbow, elbow_clamped) =
                clamp_humanoid_bone_rom(forearm_bone, [rx_elbow, 0.0, 0.0]);
            if elbow_clamped && !rom_clamped_bones.iter().any(|b| b == forearm_bone) {
                rom_clamped_bones.push(forearm_bone.to_string());
            }

            local_quats.insert(upper_bone.to_string(), q_upper);
            local_quats.insert(forearm_bone.to_string(), euler_xyz_to_quat(clamped_elbow));
            local_quats.insert(hand_bone.to_string(), [0.0, 0.0, 0.0, 1.0]);
            bone_euler.insert(upper_bone.to_string(), upper_euler);
            bone_euler.insert(forearm_bone.to_string(), clamped_elbow);
            bone_euler.insert(hand_bone.to_string(), [0.0, 0.0, 0.0]);
        }

        // 5. Mandatory post-ROM, post-IK Forward Kinematics revalidation (Plan Section 8.2 Stage 7).
        let final_fk = evaluate_humanoid_fk(&skeleton_dims, &local_quats);

        let primary_grip_world_m = compute_grip_world_pos(
            &final_fk,
            primary_hand_bone,
            scale_profile.hand_grip_len_m,
        );
        let primary_hand_rot_final = final_fk
            .world_rot
            .get(primary_hand_bone)
            .copied()
            .unwrap_or(MAT3_IDENTITY);

        let arm_scale = scale_profile.arm_scale();
        let tip_off = active_set.weapon_sidecar.tip_offset_local_m;
        let scaled_tip = [
            if mirror_left { -tip_off[0] } else { tip_off[0] } * arm_scale,
            tip_off[1] * arm_scale,
            tip_off[2] * arm_scale,
        ];
        let weapon_tip_world_m = vec3_add(
            primary_grip_world_m,
            mat3_mul_vec3(primary_hand_rot_final, scaled_tip),
        );

        let cast_origin_world_m = active_set.weapon_sidecar.cast_origin.as_deref().map(|origin| {
            if origin == "palm_L" {
                let off_hand = if mirror_left { "hand.R" } else { "hand.L" };
                compute_grip_world_pos(&final_fk, off_hand, scale_profile.hand_grip_len_m)
            } else if origin == "palm_center" {
                let p_l = compute_grip_world_pos(&final_fk, "hand.L", scale_profile.hand_grip_len_m);
                let p_r = compute_grip_world_pos(&final_fk, "hand.R", scale_profile.hand_grip_len_m);
                [
                    0.5 * (p_l[0] + p_r[0]),
                    0.5 * (p_l[1] + p_r[1]),
                    0.5 * (p_l[2] + p_r[2]),
                ]
            } else {
                weapon_tip_world_m
            }
        });

        if let Some(target_world) = secondary_grip_target_world {
            let off_hand_bone = if offhand_is_left { "hand.L" } else { "hand.R" };
            let solved_world =
                compute_grip_world_pos(&final_fk, off_hand_bone, scale_profile.hand_grip_len_m);
            let residual = vec3_dist(target_world, solved_world);
            secondary_grip_solved_world = Some(solved_world);
            secondary_grip_residual_m = residual;
            let contact_id = active_set
                .weapon_sidecar
                .secondary_grip
                .clone()
                .unwrap_or_else(|| "grip.secondary".to_string());
            contacts.push(ContactResult {
                contact_id,
                bone_name: off_hand_bone.to_string(),
                grounded: residual <= MAX_CONTACT_RESIDUAL_M,
                weight: 1.0,
                target_world_m: target_world,
                solved_world_m: solved_world,
                residual_m: residual,
                slip_m: 0.0,
            });
        }

        // 6. Verify zero elbow/knee inversion in final angles.
        let mut inversion_detected = false;
        for elbow_bone in ["forearm.L", "forearm.R"] {
            if let Some(e) = bone_euler.get(elbow_bone) {
                if e[0] > ELBOW_RX_MAX_RAD + 1e-4 || e[0] < ELBOW_RX_MIN_RAD - 1e-4 {
                    inversion_detected = true;
                }
            }
        }
        for knee_bone in ["shin.L", "shin.R"] {
            if let Some(k) = bone_euler.get(knee_bone) {
                if k[0] < KNEE_RX_MIN_RAD - 1e-4 || k[0] > KNEE_RX_MAX_RAD + 1e-4 {
                    inversion_detected = true;
                }
            }
        }

        // 7. Collect discrete events (suppressed when interrupted except `action_interrupted`).
        let events = collect_combat_events(
            active_set,
            timeline,
            request.sim_ms,
            request.prev_sim_ms,
            sampled,
        );

        // 8. Assemble and validate canonical `MotionPoseFrameV2`.
        let mut bone_names = Vec::with_capacity(HUMANOID_COMBAT_BONES_20.len());
        let mut local_rotations = Vec::with_capacity(HUMANOID_COMBAT_BONES_20.len());
        for &bone in &HUMANOID_COMBAT_BONES_20 {
            bone_names.push(bone.to_string());
            local_rotations.push(local_quats.get(bone).copied().unwrap_or([0.0, 0.0, 0.0, 1.0]));
        }

        let mut active_layer_names = request.active_other_layers.clone();
        if !active_layer_names.iter().any(|l| l == &active_set.layer_id) {
            active_layer_names.push(active_set.layer_id.clone());
        }
        if engage_secondary_ik && !active_layer_names.iter().any(|l| l == "ik_contact_constraint") {
            active_layer_names.push("ik_contact_constraint".to_string());
        }

        let pose_frame = MotionPoseFrameV2 {
            schema_version: MOTION_V2_SCHEMA_VERSION,
            sim_ms: request.sim_ms,
            root_delta_m: [0.0, 0.0, 0.0],
            bone_names,
            local_rotations,
            contacts,
            events,
            diagnostics: PoseDiagnostics {
                resolved_activity: active_set.activity_id.clone(),
                resolved_topology: request.topology,
                active_layers: active_layer_names,
                rom_clamped_bones,
                max_contact_residual_m: secondary_grip_residual_m,
                inversion_detected,
                fk_revalidated: true,
                commit_order_verified: true,
            },
        };
        pose_frame.validate()?;

        let secondary_grip_socket = active_set
            .weapon_sidecar
            .secondary_grip
            .as_deref()
            .map(|s| resolve_socket_for_hand(s, mirror_left));

        Ok(CombatEvaluationResult {
            set_id: active_set.set_id.clone(),
            activity_id: active_set.activity_id.clone(),
            layer_id: active_set.layer_id.clone(),
            delivery: active_set.delivery,
            grip: active_set.grip,
            body_scale: request.body_scale,
            phase: sampled.phase,
            phase_u: sampled.phase_u,
            done: sampled.done,
            interrupted: sampled.interrupted,
            impact_window_active: sampled.impact_window_active,
            fallback_applied,
            fallback_reason,
            primary_grip_socket: primary_socket_name,
            secondary_grip_socket,
            primary_grip_world_m,
            secondary_grip_target_world_m: secondary_grip_target_world,
            secondary_grip_solved_world_m: secondary_grip_solved_world,
            secondary_grip_residual_m,
            weapon_tip_world_m,
            cast_origin_world_m,
            pose_frame,
            bone_world_positions: final_fk.world_pos,
            bone_euler_rad: bone_euler,
        })
    }
}

/// Deterministically sample the 6 combat motion phases directly from `ActionTimelineView`.
pub fn sample_timeline_combat_phase(
    timeline: &ActionTimelineView,
    sim_ms: u64,
    prev_sim_ms: Option<u64>,
    cancel_after_ms: Option<u64>,
    interrupt_started_ms: Option<u64>,
) -> SampledTimelinePhase {
    if timeline.cancelled || timeline.phase == ActionPhase::Cancelled {
        let start_int = interrupt_started_ms
            .unwrap_or_else(|| timeline.start_ms.saturating_add(timeline.elapsed_ms));
        let elapsed_int = sim_ms.saturating_sub(start_int);
        let u = ((elapsed_int as f32) / 180.0).clamp(0.0, 1.0);
        return SampledTimelinePhase {
            phase: CombatMotionPhase::Interrupted,
            phase_u: u,
            done: u >= 1.0,
            interrupted: true,
            impact_window_active: false,
        };
    }

    let impact_window_active = match prev_sim_ms {
        Some(prev) if prev < sim_ms => prev < timeline.impact_at_ms && timeline.impact_at_ms <= sim_ms,
        _ => sim_ms == timeline.impact_at_ms,
    };

    if sim_ms < timeline.active_at_ms && timeline.active_at_ms > timeline.start_ms {
        let span = (timeline.active_at_ms - timeline.start_ms) as f32;
        let elapsed = sim_ms.saturating_sub(timeline.start_ms) as f32;
        return SampledTimelinePhase {
            phase: CombatMotionPhase::Windup,
            phase_u: (elapsed / span).clamp(0.0, 1.0),
            done: false,
            interrupted: false,
            impact_window_active,
        };
    }

    if sim_ms < timeline.recover_at_ms && timeline.recover_at_ms > timeline.active_at_ms {
        let span = (timeline.recover_at_ms - timeline.active_at_ms) as f32;
        let active_u = ((sim_ms - timeline.active_at_ms) as f32 / span).clamp(0.0, 1.0);
        if active_u < 0.5 {
            return SampledTimelinePhase {
                phase: CombatMotionPhase::Active,
                phase_u: (active_u * 2.0).clamp(0.0, 1.0),
                done: false,
                interrupted: false,
                impact_window_active,
            };
        }
        return SampledTimelinePhase {
            phase: CombatMotionPhase::Release,
            phase_u: ((active_u - 0.5) * 2.0).clamp(0.0, 1.0),
            done: false,
            interrupted: false,
            impact_window_active,
        };
    }

    if sim_ms < timeline.end_ms && timeline.end_ms > timeline.recover_at_ms {
        let rec_span = timeline.end_ms - timeline.recover_at_ms;
        let default_cancel_at = timeline.recover_at_ms + ((rec_span * 60) / 100).max(1);
        let cancel_at = cancel_after_ms
            .map(|c| {
                timeline
                    .start_ms
                    .saturating_add(c)
                    .clamp(timeline.recover_at_ms + 1, timeline.end_ms)
            })
            .unwrap_or(default_cancel_at)
            .min(timeline.end_ms);

        if sim_ms < cancel_at && cancel_at > timeline.recover_at_ms {
            let span = (cancel_at - timeline.recover_at_ms) as f32;
            let elapsed = (sim_ms - timeline.recover_at_ms) as f32;
            return SampledTimelinePhase {
                phase: CombatMotionPhase::Recovery,
                phase_u: (elapsed / span).clamp(0.0, 1.0),
                done: false,
                interrupted: false,
                impact_window_active,
            };
        }
        let cw_span = (timeline.end_ms.saturating_sub(cancel_at)).max(1) as f32;
        let elapsed = sim_ms.saturating_sub(cancel_at) as f32;
        return SampledTimelinePhase {
            phase: CombatMotionPhase::CancelWindow,
            phase_u: (elapsed / cw_span).clamp(0.0, 1.0),
            done: false,
            interrupted: false,
            impact_window_active,
        };
    }

    SampledTimelinePhase {
        phase: CombatMotionPhase::CancelWindow,
        phase_u: 1.0,
        done: true,
        interrupted: false,
        impact_window_active,
    }
}

fn smoothstep(u: f32) -> f32 {
    let x = u.clamp(0.0, 1.0);
    x * x * (3.0 - 2.0 * x)
}

fn lerp3(a: [f32; 3], b: [f32; 3], t: f32) -> [f32; 3] {
    [
        a[0] + (b[0] - a[0]) * t,
        a[1] + (b[1] - a[1]) * t,
        a[2] + (b[2] - a[2]) * t,
    ]
}

fn keyframe_bone(keyframes: &CombatPhaseKeyframes, phase: CombatMotionPhase, bone: &str) -> [f32; 3] {
    keyframes
        .for_phase(phase)
        .get(bone)
        .copied()
        .unwrap_or([0.0, 0.0, 0.0])
}

/// C1-continuous piecewise Hermite sampling across all 6 combat phases.
/// When `two_hand_ready_stance` is true (two-handed weapons and bow), windup,
/// cancel-window, and interrupted recovery stay anchored to the ready two-hand
/// grip (`CancelWindow`) rather than dropping both arms to neutral hips, so
/// secondary-grip IK stays within anatomical reach on every active tick.
pub fn sample_bone_euler_for_phase(
    keyframes: &CombatPhaseKeyframes,
    bone: &str,
    phase: CombatMotionPhase,
    u: f32,
    two_hand_ready_stance: bool,
) -> [f32; 3] {
    let s = smoothstep(u);
    let zero = [0.0, 0.0, 0.0];
    let anchor = if two_hand_ready_stance {
        keyframe_bone(keyframes, CombatMotionPhase::CancelWindow, bone)
    } else {
        zero
    };
    match phase {
        CombatMotionPhase::Windup => {
            let target = keyframe_bone(keyframes, CombatMotionPhase::Windup, bone);
            lerp3(anchor, target, s)
        }
        CombatMotionPhase::Active => {
            let from = keyframe_bone(keyframes, CombatMotionPhase::Windup, bone);
            let to = keyframe_bone(keyframes, CombatMotionPhase::Active, bone);
            lerp3(from, to, s)
        }
        CombatMotionPhase::Release => {
            let from = keyframe_bone(keyframes, CombatMotionPhase::Active, bone);
            let to = keyframe_bone(keyframes, CombatMotionPhase::Release, bone);
            lerp3(from, to, s)
        }
        CombatMotionPhase::Recovery => {
            let from = keyframe_bone(keyframes, CombatMotionPhase::Release, bone);
            let to = keyframe_bone(keyframes, CombatMotionPhase::Recovery, bone);
            lerp3(from, to, s)
        }
        CombatMotionPhase::CancelWindow => {
            let from = keyframe_bone(keyframes, CombatMotionPhase::Recovery, bone);
            let mid = keyframe_bone(keyframes, CombatMotionPhase::CancelWindow, bone);
            if two_hand_ready_stance {
                lerp3(from, mid, s)
            } else if u < 0.5 {
                lerp3(from, mid, smoothstep(u * 2.0))
            } else {
                lerp3(mid, zero, smoothstep((u - 0.5) * 2.0))
            }
        }
        CombatMotionPhase::Interrupted => {
            let recoil = keyframe_bone(keyframes, CombatMotionPhase::Interrupted, bone);
            lerp3(recoil, anchor, s)
        }
    }
}

fn sample_secondary_grip_offset(
    sidecar: &WeaponSidecarSpec,
    phase: CombatMotionPhase,
    u: f32,
) -> [f32; 3] {
    let Some(by_phase) = &sidecar.secondary_grip_offset_by_phase else {
        return sidecar.secondary_grip_offset_local_m;
    };
    let s = smoothstep(u);
    match phase {
        CombatMotionPhase::Windup => lerp3(
            by_phase.for_phase(CombatMotionPhase::CancelWindow),
            by_phase.for_phase(CombatMotionPhase::Windup),
            s,
        ),
        CombatMotionPhase::Active => lerp3(
            by_phase.for_phase(CombatMotionPhase::Windup),
            by_phase.for_phase(CombatMotionPhase::Active),
            s,
        ),
        CombatMotionPhase::Release => lerp3(
            by_phase.for_phase(CombatMotionPhase::Active),
            by_phase.for_phase(CombatMotionPhase::Release),
            s,
        ),
        CombatMotionPhase::Recovery => lerp3(
            by_phase.for_phase(CombatMotionPhase::Release),
            by_phase.for_phase(CombatMotionPhase::Recovery),
            s,
        ),
        CombatMotionPhase::CancelWindow => lerp3(
            by_phase.for_phase(CombatMotionPhase::Recovery),
            by_phase.for_phase(CombatMotionPhase::CancelWindow),
            s,
        ),
        CombatMotionPhase::Interrupted => lerp3(
            by_phase.for_phase(CombatMotionPhase::Interrupted),
            by_phase.for_phase(CombatMotionPhase::CancelWindow),
            s,
        ),
    }
}

#[derive(Debug, Clone, Copy)]
enum TechniqueMod {
    Default,
    Thrust,
    Hook,
    Backhand,
    GuardHold,
    AoeRaise,
}

fn technique_modifier(set: &CombatSetSpec, technique: Option<&str>) -> TechniqueMod {
    let Some(raw) = technique else {
        return TechniqueMod::Default;
    };
    let t = raw.trim().to_ascii_lowercase();
    if t.contains("thrust") && set.set_id == "1h_sword" {
        TechniqueMod::Thrust
    } else if t.contains("hook") || t.contains("roundhouse") {
        TechniqueMod::Hook
    } else if t.contains("backhand") {
        TechniqueMod::Backhand
    } else if t.contains("guard") || t.contains("parry") {
        TechniqueMod::GuardHold
    } else if t.contains("aoe") || t.contains("raise") {
        TechniqueMod::AoeRaise
    } else {
        TechniqueMod::Default
    }
}

fn apply_technique_delta(
    bone: &str,
    mod_kind: TechniqueMod,
    phase: CombatMotionPhase,
    u: f32,
    ang: &mut [f32; 3],
) {
    let env = match phase {
        CombatMotionPhase::Active => smoothstep(u),
        CombatMotionPhase::Release => 1.0 - 0.5 * smoothstep(u),
        CombatMotionPhase::Windup => 0.4 * smoothstep(u),
        _ => 0.0,
    };
    if env <= 0.0 {
        return;
    }
    match mod_kind {
        TechniqueMod::Default => {}
        TechniqueMod::Thrust => {
            if bone == "upperArm.R" {
                ang[1] *= 1.0 - 0.75 * env;
                ang[0] -= 0.14 * env;
            } else if bone == "hand.R" {
                ang[0] -= 0.48 * env;
                ang[2] *= 1.0 - 0.8 * env;
            }
        }
        TechniqueMod::Hook => {
            if bone == "upperArm.R" {
                ang[1] -= 0.36 * env;
                ang[2] += 0.28 * env;
            } else if bone == "forearm.R" {
                ang[0] = (ang[0] - 0.85 * env).max(ELBOW_RX_MIN_RAD);
            }
        }
        TechniqueMod::Backhand => {
            if bone == "upperArm.R" || bone == "chest" {
                ang[1] = -ang[1];
            }
        }
        TechniqueMod::GuardHold => {
            if bone == "upperArm.L" {
                ang[0] -= 0.16 * env;
                ang[1] += 0.22 * env;
            }
        }
        TechniqueMod::AoeRaise => {
            if bone == "upperArm.R" || bone == "upperArm.L" {
                ang[0] -= 0.32 * env;
            }
        }
    }
}

fn apply_body_scale_adaptation(
    bone: &str,
    profile: &CombatBodyScaleProfile,
    phase: CombatMotionPhase,
    u: f32,
    ang: &mut [f32; 3],
) {
    let blend = match phase {
        CombatMotionPhase::Windup => smoothstep(u),
        CombatMotionPhase::Active | CombatMotionPhase::Release => 1.0,
        CombatMotionPhase::Recovery => 1.0 - 0.4 * smoothstep(u),
        CombatMotionPhase::CancelWindow => (1.0 - smoothstep(u)) * 0.6,
        CombatMotionPhase::Interrupted => 1.0 - smoothstep(u),
    };
    if bone == "spine" || bone == "chest" {
        ang[0] += profile.forward_hunch_rad * 0.5 * blend;
    } else if bone == "upperArm.R" {
        ang[2] += profile.girth_abduction_rad * blend;
    } else if bone == "upperArm.L" {
        ang[2] -= profile.girth_abduction_rad * blend;
    }
}

fn mirror_bone_name(bone: &str) -> &str {
    match bone {
        "shoulder.L" => "shoulder.R",
        "shoulder.R" => "shoulder.L",
        "upperArm.L" => "upperArm.R",
        "upperArm.R" => "upperArm.L",
        "forearm.L" => "forearm.R",
        "forearm.R" => "forearm.L",
        "hand.L" => "hand.R",
        "hand.R" => "hand.L",
        "thigh.L" => "thigh.R",
        "thigh.R" => "thigh.L",
        "shin.L" => "shin.R",
        "shin.R" => "shin.L",
        "foot.L" => "foot.R",
        "foot.R" => "foot.L",
        _ => bone,
    }
}

fn resolve_socket_for_hand(socket: &str, mirror_left: bool) -> String {
    if !mirror_left {
        return socket.to_string();
    }
    if let Some(prefix) = socket.strip_suffix(".R") {
        format!("{prefix}.L")
    } else if let Some(prefix) = socket.strip_suffix(".L") {
        format!("{prefix}.R")
    } else {
        socket.to_string()
    }
}

fn clamp_humanoid_bone_rom(bone: &str, raw: [f32; 3]) -> ([f32; 3], bool) {
    let (rx_lim, ry_lim, rz_lim) = match bone {
        "pelvis" => ([-0.65, 0.75], [-1.05, 1.05], [-0.45, 0.45]),
        "spine" => ([-0.55, 0.65], [-0.85, 0.85], [-0.45, 0.45]),
        "chest" => ([-0.65, 0.75], [-1.05, 1.05], [-0.50, 0.50]),
        "neck" => ([-0.65, 0.65], [-0.95, 0.95], [-0.45, 0.45]),
        "head" => ([-0.70, 0.70], [-1.10, 1.10], [-0.45, 0.45]),
        "shoulder.L" | "shoulder.R" => ([-0.65, 0.65], [-0.65, 0.65], [-0.65, 0.65]),
        "upperArm.L" | "upperArm.R" => ([-2.85, 1.15], [-1.65, 1.65], [-1.65, 1.65]),
        "forearm.L" | "forearm.R" => ([ELBOW_RX_MIN_RAD, ELBOW_RX_MAX_RAD], [-0.95, 0.95], [-0.65, 0.65]),
        "hand.L" | "hand.R" => ([-1.15, 1.15], [-0.95, 0.95], [-0.95, 0.95]),
        "thigh.L" | "thigh.R" => ([-1.75, 0.85], [-0.65, 0.65], [-0.65, 0.65]),
        "shin.L" | "shin.R" => ([KNEE_RX_MIN_RAD, KNEE_RX_MAX_RAD], [-0.20, 0.20], [-0.15, 0.15]),
        "foot.L" | "foot.R" => ([-0.85, 0.85], [-0.45, 0.45], [-0.45, 0.45]),
        _ => ([-3.1416, 3.1416], [-3.1416, 3.1416], [-3.1416, 3.1416]),
    };
    let cx = raw[0].clamp(rx_lim[0], rx_lim[1]);
    let cy = raw[1].clamp(ry_lim[0], ry_lim[1]);
    let cz = raw[2].clamp(rz_lim[0], rz_lim[1]);
    let clamped = (cx - raw[0]).abs() > 1e-5
        || (cy - raw[1]).abs() > 1e-5
        || (cz - raw[2]).abs() > 1e-5;
    ([cx, cy, cz], clamped)
}

fn collect_combat_events(
    set: &CombatSetSpec,
    timeline: &ActionTimelineView,
    sim_ms: u64,
    prev_sim_ms: Option<u64>,
    sampled: SampledTimelinePhase,
) -> Vec<MotionEvent> {
    let mut events = Vec::new();
    if sampled.interrupted {
        if let Some(ev) = set
            .phase_events
            .iter()
            .find(|e| e.phase == CombatMotionPhase::Interrupted)
        {
            events.push(MotionEvent {
                kind: ev.kind.clone(),
                sim_ms,
                channel: ev.channel.clone(),
                payload: Some(ev.payload.clone()),
            });
        }
        return events;
    }

    let prev_phase = prev_sim_ms.map(|prev| {
        sample_timeline_combat_phase(timeline, prev, None, None, None).phase
    });
    let entered_phase = prev_phase != Some(sampled.phase) && !sampled.done;

    if entered_phase {
        for ev in &set.phase_events {
            if ev.phase == sampled.phase {
                events.push(MotionEvent {
                    kind: ev.kind.clone(),
                    sim_ms,
                    channel: ev.channel.clone(),
                    payload: Some(ev.payload.clone()),
                });
            }
        }
    }

    if sampled.impact_window_active
        && !events.iter().any(|e| e.kind == "authoritative_impact_tick")
    {
        events.push(MotionEvent {
            kind: "authoritative_impact_tick".to_string(),
            sim_ms: timeline.impact_at_ms,
            channel: set.layer_id.clone(),
            payload: Some(set.set_id.clone()),
        });
    }

    events
}

// ============================================================================
// Scaled 20-Bone Humanoid Forward Kinematics & Analytic 2-Bone Arm IK
// ============================================================================

struct HumanoidSkeletonDims {
    pelvis_y: f32,
    spine_dy: f32,
    chest_dy: f32,
    neck_dy: f32,
    head_dy: f32,
    shoulder_half_x: f32,
    shoulder_dy: f32,
    upper_arm_dx: f32,
    upper_arm_len: f32,
    forearm_len: f32,
    hip_half_x: f32,
    thigh_len: f32,
    shin_len: f32,
}

impl HumanoidSkeletonDims {
    fn from_profile(p: &CombatBodyScaleProfile) -> Self {
        let half_sw = 0.5 * p.shoulder_width_m;
        let thigh_len = 0.48 * p.pelvis_height_m;
        let shin_len = 0.46 * p.pelvis_height_m;
        Self {
            pelvis_y: p.pelvis_height_m,
            spine_dy: 0.36 * p.torso_height_m,
            chest_dy: 0.44 * p.torso_height_m,
            neck_dy: 0.24 * p.torso_height_m,
            head_dy: 0.14 * p.height_scale,
            shoulder_half_x: 0.55 * half_sw,
            shoulder_dy: 0.18 * p.torso_height_m,
            upper_arm_dx: 0.45 * half_sw,
            upper_arm_len: p.upper_arm_len_m,
            forearm_len: p.forearm_len_m,
            hip_half_x: 0.28 * p.shoulder_width_m,
            thigh_len,
            shin_len,
        }
    }

    fn bone_parent_and_offset(&self, bone: &str) -> (Option<&'static str>, [f32; 3]) {
        match bone {
            "root" => (None, [0.0, 0.0, 0.0]),
            "pelvis" => (Some("root"), [0.0, self.pelvis_y, 0.0]),
            "spine" => (Some("pelvis"), [0.0, self.spine_dy, 0.0]),
            "chest" => (Some("spine"), [0.0, self.chest_dy, 0.0]),
            "neck" => (Some("chest"), [0.0, self.neck_dy, 0.0]),
            "head" => (Some("neck"), [0.0, self.head_dy, 0.0]),
            "shoulder.L" => (Some("chest"), [-self.shoulder_half_x, self.shoulder_dy, 0.0]),
            "shoulder.R" => (Some("chest"), [self.shoulder_half_x, self.shoulder_dy, 0.0]),
            "upperArm.L" => (Some("shoulder.L"), [-self.upper_arm_dx, 0.0, 0.0]),
            "upperArm.R" => (Some("shoulder.R"), [self.upper_arm_dx, 0.0, 0.0]),
            "forearm.L" => (Some("upperArm.L"), [0.0, -self.upper_arm_len, 0.0]),
            "forearm.R" => (Some("upperArm.R"), [0.0, -self.upper_arm_len, 0.0]),
            "hand.L" => (Some("forearm.L"), [0.0, -self.forearm_len, 0.0]),
            "hand.R" => (Some("forearm.R"), [0.0, -self.forearm_len, 0.0]),
            "thigh.L" => (Some("pelvis"), [-self.hip_half_x, 0.0, 0.0]),
            "thigh.R" => (Some("pelvis"), [self.hip_half_x, 0.0, 0.0]),
            "shin.L" => (Some("thigh.L"), [0.0, -self.thigh_len, 0.0]),
            "shin.R" => (Some("thigh.R"), [0.0, -self.thigh_len, 0.0]),
            "foot.L" => (Some("shin.L"), [0.0, -self.shin_len, 0.0]),
            "foot.R" => (Some("shin.R"), [0.0, -self.shin_len, 0.0]),
            _ => (None, [0.0, 0.0, 0.0]),
        }
    }
}

struct FkSkeletonState {
    world_pos: BTreeMap<String, [f32; 3]>,
    world_rot: BTreeMap<String, [[f32; 3]; 3]>,
}

fn evaluate_humanoid_fk(
    dims: &HumanoidSkeletonDims,
    local_quats: &BTreeMap<String, [f32; 4]>,
) -> FkSkeletonState {
    let mut world_pos: BTreeMap<String, [f32; 3]> = BTreeMap::new();
    let mut world_rot: BTreeMap<String, [[f32; 3]; 3]> = BTreeMap::new();

    for &bone in &HUMANOID_COMBAT_BONES_20 {
        let (parent, offset) = dims.bone_parent_and_offset(bone);
        let q = local_quats.get(bone).copied().unwrap_or([0.0, 0.0, 0.0, 1.0]);
        let r_local = quat_to_mat3(q);

        let (p_pos, p_rot) = match parent {
            Some(p_name) => (
                world_pos.get(p_name).copied().unwrap_or([0.0, 0.0, 0.0]),
                world_rot.get(p_name).copied().unwrap_or(MAT3_IDENTITY),
            ),
            None => ([0.0, 0.0, 0.0], MAT3_IDENTITY),
        };

        let w_pos = vec3_add(p_pos, mat3_mul_vec3(p_rot, offset));
        let w_rot = mat3_mul(p_rot, r_local);
        world_pos.insert(bone.to_string(), w_pos);
        world_rot.insert(bone.to_string(), w_rot);
    }

    FkSkeletonState {
        world_pos,
        world_rot,
    }
}

fn compute_grip_world_pos(fk: &FkSkeletonState, hand_bone: &str, hand_grip_len_m: f32) -> [f32; 3] {
    let pos = fk.world_pos.get(hand_bone).copied().unwrap_or([0.0, 0.0, 0.0]);
    let rot = fk
        .world_rot
        .get(hand_bone)
        .copied()
        .unwrap_or(MAT3_IDENTITY);
    vec3_add(pos, mat3_mul_vec3(rot, [0.0, -hand_grip_len_m, 0.0]))
}

/// Exact 3D analytic 2-bone arm IK solver locked to `bendSign = -1` (forward elbow flexion).
/// Returns `(upper_arm_quat, elbow_rx_rad, upper_arm_euler_xyz)`.
fn solve_two_bone_arm_ik(
    shoulder_world_pos: [f32; 3],
    parent_world_rot: [[f32; 3]; 3],
    target_world_pos: [f32; 3],
    l1: f32,
    l2: f32,
    pole_local: [f32; 3],
) -> ([f32; 4], f32, [f32; 3]) {
    let delta_world = vec3_sub(target_world_pos, shoulder_world_pos);
    let v = mat3_transpose_mul_vec3(parent_world_rot, delta_world);
    let raw_dist = vec3_len(v);

    let min_reach = (l1 - l2).abs().max(
        (l1 * l1 + l2 * l2 + 2.0 * l1 * l2 * ELBOW_RX_MIN_RAD.cos()).max(1e-4).sqrt(),
    );
    let max_reach = (l1 + l2 - 0.001).max(min_reach + 0.01);
    let d = raw_dist.clamp(min_reach, max_reach);

    // Law of cosines for elbow flexion angle `phi in [0, 2.3562]`, local rx = -phi <= 0.
    let cos_phi = ((d * d - l1 * l1 - l2 * l2) / (2.0 * l1 * l2)).clamp(-1.0, 1.0);
    let phi = cos_phi.acos().clamp(0.0, -ELBOW_RX_MIN_RAD);
    let rx_elbow = -phi;

    // Wrist/grip vector in upperArm local space with forearm rotated by Rx(-phi).
    let u = [0.0, -l1 - l2 * phi.cos(), l2 * phi.sin()];
    let u1 = vec3_normalize(u, [0.0, -1.0, 0.0]);
    let elbow_vec = [0.0, -l1, 0.0];
    let elbow_perp = vec3_sub(elbow_vec, vec3_scale(u1, vec3_dot(elbow_vec, u1)));
    let u2 = if vec3_len(elbow_perp) > 1e-5 {
        vec3_normalize(elbow_perp, [0.0, 0.0, -1.0])
    } else {
        [0.0, 0.0, -1.0]
    };
    let u3 = vec3_cross(u1, u2);

    // Target orthonormal frame in shoulder local space using natural backward elbow pole.
    let v1 = vec3_normalize(v, [0.0, -1.0, 0.0]);
    let p_perp = vec3_sub(pole_local, vec3_scale(v1, vec3_dot(pole_local, v1)));
    let v2 = if vec3_len(p_perp) > 1e-4 {
        vec3_normalize(p_perp, [0.0, 0.0, -1.0])
    } else {
        let fallback_pole = [0.0, -1.0, 0.0];
        let fp = vec3_sub(fallback_pole, vec3_scale(v1, vec3_dot(fallback_pole, v1)));
        vec3_normalize(fp, [1.0, 0.0, 0.0])
    };
    let v3 = vec3_cross(v1, v2);

    // R = [v1 v2 v3] * [u1 u2 u3]^T maps u_i -> v_i with det(R) = +1.
    let mut r = [[0.0_f32; 3]; 3];
    for row in 0..3 {
        for col in 0..3 {
            r[row][col] = v1[row] * u1[col] + v2[row] * u2[col] + v3[row] * u3[col];
        }
    }

    let q_upper = mat3_to_quat(r);
    let upper_euler = mat3_to_euler_xyz(r);
    (q_upper, rx_elbow, upper_euler)
}

// ============================================================================
// Pure Right-Handed 3D Math Helpers (Zero External Dependencies)
// ============================================================================

const MAT3_IDENTITY: [[f32; 3]; 3] = [
    [1.0, 0.0, 0.0],
    [0.0, 1.0, 0.0],
    [0.0, 0.0, 1.0],
];

fn vec3_add(a: [f32; 3], b: [f32; 3]) -> [f32; 3] {
    [a[0] + b[0], a[1] + b[1], a[2] + b[2]]
}

fn vec3_sub(a: [f32; 3], b: [f32; 3]) -> [f32; 3] {
    [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
}

fn vec3_scale(a: [f32; 3], s: f32) -> [f32; 3] {
    [a[0] * s, a[1] * s, a[2] * s]
}

fn vec3_dot(a: [f32; 3], b: [f32; 3]) -> f32 {
    a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
}

fn vec3_cross(a: [f32; 3], b: [f32; 3]) -> [f32; 3] {
    [
        a[1] * b[2] - a[2] * b[1],
        a[2] * b[0] - a[0] * b[2],
        a[0] * b[1] - a[1] * b[0],
    ]
}

fn vec3_len(a: [f32; 3]) -> f32 {
    vec3_dot(a, a).sqrt()
}

/// Euclidean distance between two 3D points in meters.
pub fn vec3_dist(a: [f32; 3], b: [f32; 3]) -> f32 {
    vec3_len(vec3_sub(a, b))
}

fn vec3_normalize(a: [f32; 3], fallback: [f32; 3]) -> [f32; 3] {
    let len = vec3_len(a);
    if len > 1e-6 && len.is_finite() {
        [a[0] / len, a[1] / len, a[2] / len]
    } else {
        fallback
    }
}

fn mat3_mul_vec3(m: [[f32; 3]; 3], v: [f32; 3]) -> [f32; 3] {
    [
        m[0][0] * v[0] + m[0][1] * v[1] + m[0][2] * v[2],
        m[1][0] * v[0] + m[1][1] * v[1] + m[1][2] * v[2],
        m[2][0] * v[0] + m[2][1] * v[1] + m[2][2] * v[2],
    ]
}

fn mat3_transpose_mul_vec3(m: [[f32; 3]; 3], v: [f32; 3]) -> [f32; 3] {
    [
        m[0][0] * v[0] + m[1][0] * v[1] + m[2][0] * v[2],
        m[0][1] * v[0] + m[1][1] * v[1] + m[2][1] * v[2],
        m[0][2] * v[0] + m[1][2] * v[1] + m[2][2] * v[2],
    ]
}

fn mat3_mul(a: [[f32; 3]; 3], b: [[f32; 3]; 3]) -> [[f32; 3]; 3] {
    let mut out = [[0.0_f32; 3]; 3];
    for r in 0..3 {
        for c in 0..3 {
            out[r][c] = a[r][0] * b[0][c] + a[r][1] * b[1][c] + a[r][2] * b[2][c];
        }
    }
    out
}

/// Convert intrinsic XYZ Euler angles (radians) to a unit quaternion `[x, y, z, w]`,
/// matching Three.js `Euler(rx, ry, rz, 'XYZ')` (`R = Rx * Ry * Rz`).
pub fn euler_xyz_to_quat(e: [f32; 3]) -> [f32; 4] {
    let (sx, cx) = (0.5 * e[0]).sin_cos();
    let (sy, cy) = (0.5 * e[1]).sin_cos();
    let (sz, cz) = (0.5 * e[2]).sin_cos();

    let qx = sx * cy * cz + cx * sy * sz;
    let qy = cx * sy * cz - sx * cy * sz;
    let qz = cx * cy * sz + sx * sy * cz;
    let qw = cx * cy * cz - sx * sy * sz;

    let norm = (qx * qx + qy * qy + qz * qz + qw * qw).sqrt();
    if norm > 1e-6 && norm.is_finite() {
        [qx / norm, qy / norm, qz / norm, qw / norm]
    } else {
        [0.0, 0.0, 0.0, 1.0]
    }
}

fn quat_to_mat3(q: [f32; 4]) -> [[f32; 3]; 3] {
    let [x, y, z, w] = q;
    let xx = x * x;
    let yy = y * y;
    let zz = z * z;
    let xy = x * y;
    let xz = x * z;
    let yz = y * z;
    let wx = w * x;
    let wy = w * y;
    let wz = w * z;

    [
        [1.0 - 2.0 * (yy + zz), 2.0 * (xy - wz), 2.0 * (xz + wy)],
        [2.0 * (xy + wz), 1.0 - 2.0 * (xx + zz), 2.0 * (yz - wx)],
        [2.0 * (xz - wy), 2.0 * (yz + wx), 1.0 - 2.0 * (xx + yy)],
    ]
}

fn mat3_to_quat(m: [[f32; 3]; 3]) -> [f32; 4] {
    let trace = m[0][0] + m[1][1] + m[2][2];
    let (x, y, z, w) = if trace > 0.0 {
        let s = (trace + 1.0).sqrt() * 2.0;
        (
            (m[2][1] - m[1][2]) / s,
            (m[0][2] - m[2][0]) / s,
            (m[1][0] - m[0][1]) / s,
            0.25 * s,
        )
    } else if m[0][0] > m[1][1] && m[0][0] > m[2][2] {
        let s = (1.0 + m[0][0] - m[1][1] - m[2][2]).max(1e-8).sqrt() * 2.0;
        (
            0.25 * s,
            (m[0][1] + m[1][0]) / s,
            (m[0][2] + m[2][0]) / s,
            (m[2][1] - m[1][2]) / s,
        )
    } else if m[1][1] > m[2][2] {
        let s = (1.0 + m[1][1] - m[0][0] - m[2][2]).max(1e-8).sqrt() * 2.0;
        (
            (m[0][1] + m[1][0]) / s,
            0.25 * s,
            (m[1][2] + m[2][1]) / s,
            (m[0][2] - m[2][0]) / s,
        )
    } else {
        let s = (1.0 + m[2][2] - m[0][0] - m[1][1]).max(1e-8).sqrt() * 2.0;
        (
            (m[0][2] + m[2][0]) / s,
            (m[1][2] + m[2][1]) / s,
            0.25 * s,
            (m[1][0] - m[0][1]) / s,
        )
    };
    let norm = (x * x + y * y + z * z + w * w).sqrt();
    if norm > 1e-6 && norm.is_finite() {
        [x / norm, y / norm, z / norm, w / norm]
    } else {
        [0.0, 0.0, 0.0, 1.0]
    }
}

fn mat3_to_euler_xyz(m: [[f32; 3]; 3]) -> [f32; 3] {
    let sy = m[0][2].clamp(-1.0, 1.0);
    let ry = sy.asin();
    if sy.abs() < 0.99999 {
        let rx = (-m[1][2]).atan2(m[2][2]);
        let rz = (-m[0][1]).atan2(m[0][0]);
        [rx, ry, rz]
    } else {
        let rx = m[2][1].atan2(m[1][1]);
        [rx, ry, 0.0]
    }
}

// ============================================================================
// W6-2: Humanoid 3-Hit Combo Chaining, Draw/Sheathe, Utility & Recovery Meta
// ============================================================================

/// Authoritative timeline, combo-window, delivery, and peak joint-angle metadata
/// for expanded humanoid combat, draw/sheathe, utility, and knockdown recovery actions.
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct HumanoidCombatActionMeta {
    pub action_id: &'static str,
    pub base_set_id: &'static str,
    pub delivery: CombatDeliveryKind,
    pub grip: WeaponGripMode,
    pub windup_ms: u64,
    pub active_ms: u64,
    pub recovery_ms: u64,
    pub cancel_after_ms: u64,
    pub chain_next_action: Option<&'static str>,
    pub combo_window_start_ms: Option<u64>,
    pub combo_window_end_ms: Option<u64>,
    pub damage_multiplier: f32,
    pub root_motion_forward_m: f32,
    pub allows_lower_locomotion: bool,
    /// Peak dominant elbow flexion (`bendSign = -1`, in `[ELBOW_RX_MIN_RAD, ELBOW_RX_MAX_RAD]`).
    pub peak_elbow_rx_rad: f32,
    /// Peak lead knee flexion (`bendSign = +1`, in `[KNEE_RX_MIN_RAD, KNEE_RX_MAX_RAD]`).
    pub peak_knee_rx_rad: f32,
}

impl HumanoidCombatActionMeta {
    pub const fn total_duration_ms(&self) -> u64 {
        self.windup_ms + self.active_ms + self.recovery_ms
    }

    pub const fn active_at_ms(&self, start_ms: u64) -> u64 {
        start_ms + self.windup_ms
    }

    pub const fn recover_at_ms(&self, start_ms: u64) -> u64 {
        start_ms + self.windup_ms + self.active_ms
    }

    pub const fn end_ms(&self, start_ms: u64) -> u64 {
        start_ms + self.total_duration_ms()
    }
}

/// Canonical 9 expanded humanoid combat, draw/sheathe, potion, and knockdown recovery descriptors.
pub const HUMANOID_COMBAT_ACTION_METAS: [HumanoidCombatActionMeta; 9] = [
    HumanoidCombatActionMeta {
        action_id: "combo_slash_1",
        base_set_id: "1h_sword",
        delivery: CombatDeliveryKind::Physical,
        grip: WeaponGripMode::OneHand,
        windup_ms: 170,
        active_ms: 130,
        recovery_ms: 260,
        cancel_after_ms: 300,
        chain_next_action: Some("combo_slash_2"),
        combo_window_start_ms: Some(250),
        combo_window_end_ms: Some(540),
        damage_multiplier: 1.0,
        root_motion_forward_m: 0.35,
        allows_lower_locomotion: true,
        peak_elbow_rx_rad: -0.92,
        peak_knee_rx_rad: 0.28,
    },
    HumanoidCombatActionMeta {
        action_id: "combo_slash_2",
        base_set_id: "1h_sword",
        delivery: CombatDeliveryKind::Physical,
        grip: WeaponGripMode::OneHand,
        windup_ms: 150,
        active_ms: 140,
        recovery_ms: 280,
        cancel_after_ms: 290,
        chain_next_action: Some("combo_slash_3"),
        combo_window_start_ms: Some(240),
        combo_window_end_ms: Some(550),
        damage_multiplier: 1.15,
        root_motion_forward_m: 0.42,
        allows_lower_locomotion: true,
        peak_elbow_rx_rad: -1.08,
        peak_knee_rx_rad: 0.34,
    },
    HumanoidCombatActionMeta {
        action_id: "combo_slash_3",
        base_set_id: "1h_sword",
        delivery: CombatDeliveryKind::Physical,
        grip: WeaponGripMode::OneHand,
        windup_ms: 240,
        active_ms: 170,
        recovery_ms: 360,
        cancel_after_ms: 560,
        chain_next_action: None,
        combo_window_start_ms: None,
        combo_window_end_ms: None,
        damage_multiplier: 1.45,
        root_motion_forward_m: 0.68,
        allows_lower_locomotion: false,
        peak_elbow_rx_rad: -1.32,
        peak_knee_rx_rad: 0.48,
    },
    HumanoidCombatActionMeta {
        action_id: "heavy_cleave",
        base_set_id: "2h_greatsword",
        delivery: CombatDeliveryKind::Physical,
        grip: WeaponGripMode::TwoHand,
        windup_ms: 420,
        active_ms: 190,
        recovery_ms: 480,
        cancel_after_ms: 820,
        chain_next_action: None,
        combo_window_start_ms: None,
        combo_window_end_ms: None,
        damage_multiplier: 1.85,
        root_motion_forward_m: 0.55,
        allows_lower_locomotion: false,
        peak_elbow_rx_rad: -1.46,
        peak_knee_rx_rad: 0.54,
    },
    HumanoidCombatActionMeta {
        action_id: "weapon_draw",
        base_set_id: "1h_sword",
        delivery: CombatDeliveryKind::Physical,
        grip: WeaponGripMode::OneHand,
        windup_ms: 140,
        active_ms: 120,
        recovery_ms: 120,
        cancel_after_ms: 240,
        chain_next_action: None,
        combo_window_start_ms: None,
        combo_window_end_ms: None,
        damage_multiplier: 0.0,
        root_motion_forward_m: 0.0,
        allows_lower_locomotion: true,
        peak_elbow_rx_rad: -1.24,
        peak_knee_rx_rad: 0.12,
    },
    HumanoidCombatActionMeta {
        action_id: "weapon_sheathe",
        base_set_id: "1h_sword",
        delivery: CombatDeliveryKind::Physical,
        grip: WeaponGripMode::OneHand,
        windup_ms: 150,
        active_ms: 140,
        recovery_ms: 130,
        cancel_after_ms: 250,
        chain_next_action: None,
        combo_window_start_ms: None,
        combo_window_end_ms: None,
        damage_multiplier: 0.0,
        root_motion_forward_m: 0.0,
        allows_lower_locomotion: true,
        peak_elbow_rx_rad: -1.30,
        peak_knee_rx_rad: 0.08,
    },
    HumanoidCombatActionMeta {
        action_id: "potion_drink",
        base_set_id: "unarmed",
        delivery: CombatDeliveryKind::Physical,
        grip: WeaponGripMode::Unarmed,
        windup_ms: 220,
        active_ms: 480,
        recovery_ms: 240,
        cancel_after_ms: 720,
        chain_next_action: None,
        combo_window_start_ms: None,
        combo_window_end_ms: None,
        damage_multiplier: 0.0,
        root_motion_forward_m: 0.0,
        allows_lower_locomotion: true,
        peak_elbow_rx_rad: -1.92,
        peak_knee_rx_rad: 0.14,
    },
    HumanoidCombatActionMeta {
        action_id: "knockdown",
        base_set_id: "unarmed",
        delivery: CombatDeliveryKind::Physical,
        grip: WeaponGripMode::Unarmed,
        windup_ms: 180,
        active_ms: 280,
        recovery_ms: 420,
        cancel_after_ms: 880,
        chain_next_action: Some("get_up"),
        combo_window_start_ms: Some(680),
        combo_window_end_ms: Some(880),
        damage_multiplier: 0.0,
        root_motion_forward_m: -0.65,
        allows_lower_locomotion: false,
        peak_elbow_rx_rad: -0.78,
        peak_knee_rx_rad: 1.12,
    },
    HumanoidCombatActionMeta {
        action_id: "get_up",
        base_set_id: "unarmed",
        delivery: CombatDeliveryKind::Physical,
        grip: WeaponGripMode::Unarmed,
        windup_ms: 280,
        active_ms: 340,
        recovery_ms: 240,
        cancel_after_ms: 680,
        chain_next_action: None,
        combo_window_start_ms: None,
        combo_window_end_ms: None,
        damage_multiplier: 0.0,
        root_motion_forward_m: 0.18,
        allows_lower_locomotion: false,
        peak_elbow_rx_rad: -1.04,
        peak_knee_rx_rad: 1.48,
    },
];

/// Return all 9 expanded humanoid combat/utility/recovery timeline descriptors.
pub fn humanoid_combat_action_metas() -> &'static [HumanoidCombatActionMeta] {
    &HUMANOID_COMBAT_ACTION_METAS
}

/// Look up an expanded humanoid combat action descriptor by canonical action ID.
pub fn resolve_humanoid_combat_action_meta(action_id: &str) -> Option<HumanoidCombatActionMeta> {
    let key = action_id.trim().to_ascii_lowercase();
    HUMANOID_COMBAT_ACTION_METAS
        .iter()
        .copied()
        .find(|m| m.action_id == key)
}

/// Return the next chained action ID if `elapsed_ms` falls within `current_action_id`'s chain window.
pub fn resolve_combo_chain_next(current_action_id: &str, elapsed_ms: u64) -> Option<&'static str> {
    let meta = resolve_humanoid_combat_action_meta(current_action_id)?;
    let next = meta.chain_next_action?;
    let start = meta.combo_window_start_ms?;
    let end = meta.combo_window_end_ms?;
    if elapsed_ms >= start && elapsed_ms <= end {
        Some(next)
    } else {
        None
    }
}

/// Build an authoritative `ActionTimelineView` from a `HumanoidCombatActionMeta` descriptor.
pub fn build_action_timeline_view(
    meta: &HumanoidCombatActionMeta,
    action_id_num: u64,
    start_ms: u64,
    sim_ms: u64,
) -> ActionTimelineView {
    let active_at_ms = meta.active_at_ms(start_ms);
    let recover_at_ms = meta.recover_at_ms(start_ms);
    let end_ms = meta.end_ms(start_ms);
    let elapsed_ms = sim_ms.saturating_sub(start_ms);
    let phase = if sim_ms < active_at_ms {
        ActionPhase::Windup
    } else if sim_ms < recover_at_ms {
        ActionPhase::Active
    } else if sim_ms < end_ms {
        ActionPhase::Recovery
    } else {
        ActionPhase::Done
    };
    ActionTimelineView {
        action_id: action_id_num,
        skill_id: meta.action_id.to_string(),
        phase,
        start_ms,
        active_at_ms,
        recover_at_ms,
        end_ms,
        impact_at_ms: active_at_ms,
        elapsed_ms,
        is_projectile: false,
        cancelled: false,
    }
}

