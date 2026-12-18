//! Ticket 311B: Body Capability Contract, Bilateral/Appendage Chain Separation,
//! Turn 25 `motionProfile`/`motionFit` Parsing, and Proof-Gated Motion Resolution.
//!
//! Aligns 1:1 with `CreatureVocabulary.js` (86 keys / 14 body channels / 43 emergent primitives /
//! 7 proof-gated legacy wrappers), `ActivityMatrix.js` (49 families), and `BodyBindings.js`.
//! Private wrappers export only proven semantics; serpentine rigs are never granted `swim` by
//! default; ethereal/floating rigs are never granted `charge` by default.

use std::collections::{BTreeMap, BTreeSet};

use serde::{Deserialize, Serialize};

use crate::action_vocab::{ActionChannel, ActionVocabulary, AttackStyle};

/// Total vocabulary keys in `CreatureVocabulary.js`.
pub const VOCABULARY_KEY_COUNT: usize = 86;
/// Total anatomical body channels in `CreatureVocabulary.js`.
pub const BODY_CHANNEL_COUNT: usize = 14;
/// Total canonical emergent primitives in `CreatureVocabulary.js`.
pub const EMERGENT_PRIMITIVE_COUNT: usize = 43;
/// Total creature family cards in `FamilyBindings.js` / `ActivityMatrix.js`.
pub const FAMILY_CARD_COUNT: usize = 49;

/// Seven legacy wrapper keys that are strictly proof-gated and never exported without proof.
pub const LEGACY_WRAPPER_KEYS: [&str; 7] = [
    "dash",
    "curl",
    "pulse",
    "headbutt",
    "stand",
    "charge",
    "rest",
];

/// Fourteen anatomical body channels matching `CreatureVocabulary.channels`.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, PartialOrd, Ord, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum BodyChannel {
    Head,
    Neck,
    Jaw,
    Ears,
    ArmL,
    ArmR,
    Torso,
    Spine,
    Legs,
    Wings,
    Tail,
    Core,
    Appendages,
    Shell,
}

impl BodyChannel {
    /// All 14 canonical body channels in `CreatureVocabulary.channels` order.
    pub const ALL: [Self; 14] = [
        Self::Head,
        Self::Neck,
        Self::Jaw,
        Self::Ears,
        Self::ArmL,
        Self::ArmR,
        Self::Torso,
        Self::Spine,
        Self::Legs,
        Self::Wings,
        Self::Tail,
        Self::Core,
        Self::Appendages,
        Self::Shell,
    ];

    /// Canonical identifier matching `CreatureVocabulary.channels`.
    pub fn as_str(self) -> &'static str {
        match self {
            Self::Head => "head",
            Self::Neck => "neck",
            Self::Jaw => "jaw",
            Self::Ears => "ears",
            Self::ArmL => "arm_L",
            Self::ArmR => "arm_R",
            Self::Torso => "torso",
            Self::Spine => "spine",
            Self::Legs => "legs",
            Self::Wings => "wings",
            Self::Tail => "tail",
            Self::Core => "core",
            Self::Appendages => "appendages",
            Self::Shell => "shell",
        }
    }
}

/// Laterality side tag for bilateral chains and appendage roots.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, PartialOrd, Ord, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum ChainSide {
    Left,
    Right,
    Center,
}

/// Runtime body posture state gating posture-dependent actions.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum BodyPosture {
    Standing,
    Crouched,
    Sitting,
    LyingDown,
    Airborne,
    Swimming,
    Perched,
    Coiled,
    Floating,
}

impl Default for BodyPosture {
    fn default() -> Self {
        Self::Standing
    }
}

/// Environment surface under the creature.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum SurfaceKind {
    Land,
    Water,
    Air,
    Wall,
    Perch,
    None,
}

impl Default for SurfaceKind {
    fn default() -> Self {
        Self::Land
    }
}

impl SurfaceKind {
    pub fn as_str(self) -> &'static str {
        match self {
            Self::Land => "land",
            Self::Water => "water",
            Self::Air => "air",
            Self::Wall => "wall",
            Self::Perch => "perch",
            Self::None => "none",
        }
    }
}

/// Turn 25 wing bind posture (`wingBind: 'spread' | 'folded'`).
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum WingBind {
    Spread,
    Folded,
}

impl Default for WingBind {
    fn default() -> Self {
        Self::Spread
    }
}

impl WingBind {
    pub fn from_str_opt(raw: &str) -> Option<Self> {
        match raw.trim().to_ascii_lowercase().as_str() {
            "spread" => Some(Self::Spread),
            "folded" => Some(Self::Folded),
            _ => None,
        }
    }

    pub fn as_str(self) -> &'static str {
        match self {
            Self::Spread => "spread",
            Self::Folded => "folded",
        }
    }
}

/// Turn 25 anatomical motion preset (`motionProfile.anatomicalPreset` / `motionFit.preset`).
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum AnatomicalPreset {
    Humanoid,
    Avian,
    DigitigradeBiped,
    Quadruped,
    Ungulate,
    Canid,
    Plantigrade,
    Heavy,
    Gel,
    Serpentine,
    Arachnid,
    FloatingEthereal,
}

impl Default for AnatomicalPreset {
    fn default() -> Self {
        Self::Humanoid
    }
}

impl AnatomicalPreset {
    pub fn from_str_opt(raw: &str) -> Option<Self> {
        match raw.trim().to_ascii_lowercase().as_str() {
            "humanoid" | "biped" => Some(Self::Humanoid),
            "avian" | "avian_winged" | "winged_drake" => Some(Self::Avian),
            "digitigrade_biped" | "digitigrade" => Some(Self::DigitigradeBiped),
            "quadruped" => Some(Self::Quadruped),
            "ungulate" => Some(Self::Ungulate),
            "canid" => Some(Self::Canid),
            "plantigrade" => Some(Self::Plantigrade),
            "heavy" => Some(Self::Heavy),
            "gel" | "slime" => Some(Self::Gel),
            "serpentine" | "serpentine_aquatic" => Some(Self::Serpentine),
            "arachnid" | "crustacean_arachnid" => Some(Self::Arachnid),
            "floating_ethereal" | "slime_elemental" | "ethereal" => Some(Self::FloatingEthereal),
            _ => None,
        }
    }

    pub fn as_str(self) -> &'static str {
        match self {
            Self::Humanoid => "humanoid",
            Self::Avian => "avian",
            Self::DigitigradeBiped => "digitigrade_biped",
            Self::Quadruped => "quadruped",
            Self::Ungulate => "ungulate",
            Self::Canid => "canid",
            Self::Plantigrade => "plantigrade",
            Self::Heavy => "heavy",
            Self::Gel => "gel",
            Self::Serpentine => "serpentine",
            Self::Arachnid => "arachnid",
            Self::FloatingEthereal => "floating_ethereal",
        }
    }

    /// Default knee/intertarsal bend sign: `-1` for avian/digitigrade, `+1` otherwise.
    pub fn default_bend_sign(self) -> i8 {
        match self {
            Self::Avian | Self::DigitigradeBiped => -1,
            _ => 1,
        }
    }
}

/// Turn 25 `motionProfile` contract fields parsed from creature packs.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct MotionProfileContract {
    #[serde(default)]
    pub archetype: String,
    #[serde(default)]
    pub anatomical_preset: Option<AnatomicalPreset>,
    #[serde(default)]
    pub bend_sign: Option<i8>,
    #[serde(default)]
    pub wing_bind: Option<WingBind>,
    #[serde(default)]
    pub attack_style: Option<String>,
    #[serde(default)]
    pub idle: Option<String>,
    #[serde(default = "default_mass_scale")]
    pub mass_scale: f32,
}

fn default_mass_scale() -> f32 {
    1.0
}

impl Default for MotionProfileContract {
    fn default() -> Self {
        Self {
            archetype: "biped".to_string(),
            anatomical_preset: None,
            bend_sign: None,
            wing_bind: None,
            attack_style: None,
            idle: None,
            mass_scale: 1.0,
        }
    }
}

/// Turn 25 `motionFit` contract parsed from creature packs and `ReviewedMotionFits`.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct MotionFitContract {
    #[serde(default = "default_fit_version")]
    pub version: u32,
    #[serde(default)]
    pub preset: Option<AnatomicalPreset>,
    #[serde(default)]
    pub bend_sign: Option<i8>,
    #[serde(default)]
    pub contact_ids: Vec<String>,
    #[serde(default)]
    pub anchors: Vec<String>,
}

fn default_fit_version() -> u32 {
    1
}

impl Default for MotionFitContract {
    fn default() -> Self {
        Self {
            version: 1,
            preset: None,
            bend_sign: None,
            contact_ids: Vec::new(),
            anchors: Vec::new(),
        }
    }
}

/// Bone metadata inside a rig descriptor for chain & appendage root verification.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct RigBone {
    pub name: String,
    #[serde(default)]
    pub parent: Option<String>,
    #[serde(default = "default_center_side")]
    pub side: ChainSide,
}

fn default_center_side() -> ChainSide {
    ChainSide::Center
}

/// A single root-separated appendage chain (e.g., antenna, pincer, tentacle, fin, claw).
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct AppendageChain {
    pub root_bone: String,
    pub side: ChainSide,
    pub bones: Vec<String>,
}

/// Instantiated skeleton rig descriptor supplied to `compile_motion`.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize, Default)]
pub struct RigDescriptor {
    #[serde(default)]
    pub archetype: String,
    #[serde(default)]
    pub bones: Vec<RigBone>,
    #[serde(default)]
    pub chains: BTreeMap<String, Vec<String>>,
    #[serde(default)]
    pub appendage_chains: Vec<AppendageChain>,
    #[serde(default)]
    pub anchors: Vec<String>,
    #[serde(default)]
    pub sockets: Vec<String>,
    #[serde(default)]
    pub motion_profile: Option<MotionProfileContract>,
    #[serde(default)]
    pub motion_fit: Option<MotionFitContract>,
}

/// Host playback proof passed to `compile_motion`. Private wrappers only export proven semantics.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize, Default)]
pub struct MotionProof {
    #[serde(default)]
    pub implementations: Vec<String>,
    /// Map of legacy wrapper key (e.g. `"dash"`, `"rest"`) -> proven target primitive/clip.
    #[serde(default)]
    pub proven_wrappers: BTreeMap<String, String>,
    #[serde(default)]
    pub authorized_skills: Vec<String>,
    /// Must be explicitly `true` for serpentine archetypes to unlock `swim`.
    #[serde(default)]
    pub explicit_swim_proof: bool,
    /// Must be explicitly `true` for floating/ethereal archetypes to unlock `charge`/`attack_charge`.
    #[serde(default)]
    pub explicit_charge_proof: bool,
}

/// Family card binding one of the 49 creature families to a real model and motion metadata.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize, Default)]
pub struct FamilyCard {
    pub family_id: String,
    pub archetype: String,
    pub model_id: String,
    #[serde(default)]
    pub weapon_classes: Vec<String>,
    #[serde(default)]
    pub hearing_habit: Option<String>,
    #[serde(default)]
    pub oriented_torso: bool,
    #[serde(default)]
    pub activities: Vec<String>,
    #[serde(default)]
    pub motion_profile: Option<MotionProfileContract>,
    #[serde(default)]
    pub motion_fit: Option<MotionFitContract>,
}

/// Explicit rejection reasons required by Blueprint §3.4 311B.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(tag = "kind", rename_all = "snake_case")]
pub enum MotionGapReason {
    MissingChain { chain: String },
    LimbBroken { part: String },
    MissingJaw,
    MissingAnchor { anchor: String },
    MissingSkill { skill: String },
    OccupiedHand { hand: String },
    UnsupportedSurface { required: String, actual: String },
    UnprovenWrapper { wrapper: String },
    SerpentineSwimDenied,
    EtherealChargeDenied,
    InvalidAppendageChain { detail: String },
    UnknownActivity { activity: String },
}

impl MotionGapReason {
    pub fn code(&self) -> &'static str {
        match self {
            Self::MissingChain { .. } => "missing_chain",
            Self::LimbBroken { .. } => "limb_broken",
            Self::MissingJaw => "missing_jaw",
            Self::MissingAnchor { .. } => "missing_anchor",
            Self::MissingSkill { .. } => "missing_skill",
            Self::OccupiedHand { .. } => "occupied_hand",
            Self::UnsupportedSurface { .. } => "unsupported_surface",
            Self::UnprovenWrapper { .. } => "unproven_wrapper",
            Self::SerpentineSwimDenied => "serpentine_swim_denied",
            Self::EtherealChargeDenied => "ethereal_charge_denied",
            Self::InvalidAppendageChain { .. } => "invalid_appendage_chain",
            Self::UnknownActivity { .. } => "unknown_activity",
        }
    }
}

/// Structured gap diagnostic returned when an activity or chain cannot be legally driven.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct MotionGap {
    pub activity: String,
    pub reason: MotionGapReason,
    pub reason_code: String,
    pub detail: String,
    pub fallback_primitive: Option<String>,
}

impl MotionGap {
    pub fn new(
        activity: impl Into<String>,
        reason: MotionGapReason,
        detail: impl Into<String>,
        fallback_primitive: Option<&str>,
    ) -> Self {
        let code = reason.code().to_string();
        Self {
            activity: activity.into(),
            reason,
            reason_code: code,
            detail: detail.into(),
            fallback_primitive: fallback_primitive.map(str::to_string),
        }
    }
}

/// Summarized structural & Turn 25 capability profile compiled from `FamilyCard + RigDescriptor`.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct CapabilitySummary {
    pub intact_chains: Vec<String>,
    pub bilateral_left: Vec<String>,
    pub bilateral_right: Vec<String>,
    pub appendage_roots: Vec<String>,
    pub anchors: Vec<String>,
    pub sockets: Vec<String>,
    pub has_jaw: bool,
    pub has_wings: bool,
    pub has_legs: bool,
    pub bend_sign: i8,
    pub wing_bind: WingBind,
    pub anatomical_preset: AnatomicalPreset,
    pub attack_style: String,
}

/// Compiled motion capability set returned by `compile_motion(family, rig, proof)`.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct MotionSet {
    pub family_id: String,
    pub archetype: String,
    pub model_id: String,
    pub capability: CapabilitySummary,
    pub supported_keys: Vec<String>,
    pub proven_wrappers: BTreeMap<String, String>,
    pub authorized_skills: Vec<String>,
    pub explicit_swim_proof: bool,
    pub explicit_charge_proof: bool,
    pub compile_gaps: Vec<MotionGap>,
    pub vocabulary_key_count: usize,
    pub channel_count: usize,
    pub primitive_count: usize,
}

/// Runtime context passed to `resolve(activity, context)`.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize, Default)]
pub struct ResolveContext {
    #[serde(default)]
    pub posture: BodyPosture,
    #[serde(default)]
    pub surface: SurfaceKind,
    #[serde(default)]
    pub broken_parts: Vec<String>,
    #[serde(default)]
    pub occupied_hands: Vec<String>,
    #[serde(default)]
    pub available_anchors: Vec<String>,
    #[serde(default)]
    pub authorized_skills: Vec<String>,
    #[serde(default)]
    pub equipment: Vec<String>,
    #[serde(default)]
    pub variant_seed: u64,
}

/// Resolved motion cue emitted when all body capability, posture, surface, and proof checks pass.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct ResolvedMotionCue {
    pub activity: String,
    pub primitive: String,
    pub action_channel: ActionChannel,
    pub body_channels: Vec<BodyChannel>,
    pub base_clip: String,
    pub loop_mode: String,
    pub intensity: f32,
    pub bend_sign: i8,
    pub wing_bind: WingBind,
    pub attack_style: String,
    pub proven_wrapper: Option<String>,
}

/// Resolution output of `resolve(activity, context) -> Cue / Gap`.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(tag = "kind", rename_all = "snake_case")]
pub enum MotionResolution {
    Cue(ResolvedMotionCue),
    Gap(MotionGap),
}

impl MotionResolution {
    pub fn is_cue(&self) -> bool {
        matches!(self, Self::Cue(_))
    }

    pub fn is_gap(&self) -> bool {
        matches!(self, Self::Gap(_))
    }

    pub fn gap(&self) -> Option<&MotionGap> {
        match self {
            Self::Gap(g) => Some(g),
            Self::Cue(_) => None,
        }
    }

    pub fn cue(&self) -> Option<&ResolvedMotionCue> {
        match self {
            Self::Cue(c) => Some(c),
            Self::Gap(_) => None,
        }
    }
}

/// Separates bilateral chains (`_L`/`_R`, `_FL`/`_FR`, `_BL`/`_BR`) and validates
/// root-separated appendage chains against parent cycles, missing parents, and side mixing.
pub fn separate_bilateral_and_appendage_chains(
    rig: &RigDescriptor,
) -> (Vec<String>, Vec<String>, Vec<AppendageChain>, Vec<MotionGap>) {
    let mut left_chains = Vec::new();
    let mut right_chains = Vec::new();
    let mut valid_appendages = Vec::new();
    let mut gaps = Vec::new();

    let bone_map: BTreeMap<&str, &RigBone> = rig
        .bones
        .iter()
        .map(|b| (b.name.as_str(), b))
        .collect();

    for (chain_name, bones) in &rig.chains {
        if bones.is_empty() {
            continue;
        }
        let has_left_bone = bones.iter().any(|b| infer_bone_side(b) == ChainSide::Left);
        let has_right_bone = bones.iter().any(|b| infer_bone_side(b) == ChainSide::Right);

        if is_left_chain_name(chain_name) {
            if has_right_bone {
                gaps.push(MotionGap::new(
                    chain_name.clone(),
                    MotionGapReason::InvalidAppendageChain {
                        detail: format!("left chain {} contains right-side bone", chain_name),
                    },
                    format!("bilateral side mismatch in {}", chain_name),
                    None,
                ));
            } else {
                left_chains.push(chain_name.clone());
            }
        } else if is_right_chain_name(chain_name) {
            if has_left_bone {
                gaps.push(MotionGap::new(
                    chain_name.clone(),
                    MotionGapReason::InvalidAppendageChain {
                        detail: format!("right chain {} contains left-side bone", chain_name),
                    },
                    format!("bilateral side mismatch in {}", chain_name),
                    None,
                ));
            } else {
                right_chains.push(chain_name.clone());
            }
        }
    }

    // Validate appendage chains separated by root bone
    let mut seen_roots = BTreeSet::new();
    for app in &rig.appendage_chains {
        if app.bones.is_empty() || app.root_bone.trim().is_empty() {
            gaps.push(MotionGap::new(
                "appendages",
                MotionGapReason::InvalidAppendageChain {
                    detail: "empty appendage chain or root_bone".to_string(),
                },
                "appendage chain must have a non-empty root_bone and bone list",
                None,
            ));
            continue;
        }
        if !seen_roots.insert(app.root_bone.clone()) {
            gaps.push(MotionGap::new(
                "appendages",
                MotionGapReason::InvalidAppendageChain {
                    detail: format!("duplicate appendage root {}", app.root_bone),
                },
                format!("appendage chains must be separated by distinct root {}", app.root_bone),
                None,
            ));
            continue;
        }
        let mut chain_ok = true;
        let mut has_left = false;
        let mut has_right = false;
        for b in &app.bones {
            match infer_bone_side(b) {
                ChainSide::Left => has_left = true,
                ChainSide::Right => has_right = true,
                ChainSide::Center => {}
            }
            if !bone_map.is_empty() {
                if let Some(err) = check_bone_parent_chain(b, &bone_map) {
                    gaps.push(MotionGap::new(
                        "appendages",
                        MotionGapReason::InvalidAppendageChain { detail: err.clone() },
                        err,
                        None,
                    ));
                    chain_ok = false;
                    break;
                }
            }
        }
        if has_left && has_right {
            gaps.push(MotionGap::new(
                "appendages",
                MotionGapReason::InvalidAppendageChain {
                    detail: format!("appendage root {} mixes left and right bones", app.root_bone),
                },
                format!("appendage chain {} mixes bilateral sides", app.root_bone),
                None,
            ));
            chain_ok = false;
        }
        if chain_ok {
            valid_appendages.push(app.clone());
        }
    }

    left_chains.sort();
    right_chains.sort();
    (left_chains, right_chains, valid_appendages, gaps)
}

/// Compiles a creature family card, rig descriptor, and host proof into a verified `MotionSet`.
///
/// Exact Blueprint §3.4 `311B` signature: `compile_motion(family, rig, proof) -> MotionSet`.
pub fn compile_motion(
    family: &FamilyCard,
    rig: &RigDescriptor,
    proof: &MotionProof,
) -> MotionSet {
    let archetype = if !rig.archetype.trim().is_empty() {
        normalize_archetype(&rig.archetype)
    } else {
        normalize_archetype(&family.archetype)
    };

    let (bilateral_left, bilateral_right, valid_appendages, mut compile_gaps) =
        separate_bilateral_and_appendage_chains(rig);

    let mut intact_chains: Vec<String> = rig
        .chains
        .iter()
        .filter(|(_, bones)| !bones.is_empty())
        .map(|(k, _)| k.clone())
        .collect();
    intact_chains.sort();

    let mut anchors: BTreeSet<String> = rig
        .anchors
        .iter()
        .map(|a| normalize_anchor(a))
        .collect();
    if let Some(fit) = rig.motion_fit.as_ref().or(family.motion_fit.as_ref()) {
        for a in &fit.anchors {
            anchors.insert(normalize_anchor(a));
        }
    }
    let anchors_vec: Vec<String> = anchors.into_iter().collect();

    let mut sockets: Vec<String> = rig.sockets.clone();
    sockets.sort();
    sockets.dedup();

    let has_jaw = intact_chains.iter().any(|c| c == "jaw")
        || rig.bones.iter().any(|b| b.name == "jaw" || b.name == "beak_lower");
    let has_wings = intact_chains
        .iter()
        .any(|c| c == "wings" || c == "wing_L" || c == "wing_R");
    let has_legs = intact_chains.iter().any(|c| {
        matches!(
            c.as_str(),
            "legs" | "leg_L" | "leg_R" | "leg_FL" | "leg_FR" | "leg_BL" | "leg_BR" | "hind_legs"
        )
    });

    // Resolve Turn 25 motionProfile & motionFit fields with strict precedence:
    // rig.motion_profile -> family.motion_profile -> rig.motion_fit -> family.motion_fit -> clade default
    let profile_opt = rig.motion_profile.as_ref().or(family.motion_profile.as_ref());
    let fit_opt = rig.motion_fit.as_ref().or(family.motion_fit.as_ref());

    let clade_profile = ActionVocabulary::clade_profile(&family.family_id);

    let anatomical_preset = profile_opt
        .and_then(|p| p.anatomical_preset)
        .or_else(|| fit_opt.and_then(|f| f.preset))
        .or_else(|| AnatomicalPreset::from_str_opt(&archetype))
        .unwrap_or(AnatomicalPreset::Humanoid);

    let bend_sign = profile_opt
        .and_then(|p| p.bend_sign)
        .or_else(|| fit_opt.and_then(|f| f.bend_sign))
        .filter(|s| *s == 1 || *s == -1)
        .unwrap_or_else(|| {
            if matches!(anatomical_preset, AnatomicalPreset::Avian | AnatomicalPreset::DigitigradeBiped) {
                -1
            } else {
                clade_profile.leg_bend_sign
            }
        });

    let wing_bind = profile_opt
        .and_then(|p| p.wing_bind)
        .unwrap_or(WingBind::Spread);

    let attack_style = profile_opt
        .and_then(|p| p.attack_style.as_deref())
        .and_then(ActionVocabulary::parse_attack_style)
        .map(AttackStyle::as_str)
        .unwrap_or_else(|| clade_profile.attack_style.as_str())
        .to_string();

    // Private wrappers: ONLY export keys explicitly present in proof.proven_wrappers
    // with a non-empty proven target primitive/clip.
    let mut proven_wrappers = BTreeMap::new();
    for (wrapper, target) in &proof.proven_wrappers {
        let w = wrapper.trim().to_ascii_lowercase();
        let t = target.trim().to_ascii_lowercase();
        if LEGACY_WRAPPER_KEYS.contains(&w.as_str()) && !t.is_empty() {
            // Ethereal cannot claim charge wrapper without explicit_charge_proof
            if w == "charge" && is_ethereal_archetype(&archetype) && !proof.explicit_charge_proof {
                compile_gaps.push(MotionGap::new(
                    "charge",
                    MotionGapReason::EtherealChargeDenied,
                    "floating_ethereal archetype cannot export charge wrapper without explicit_charge_proof",
                    Some("drift"),
                ));
                continue;
            }
            proven_wrappers.insert(w, t);
        }
    }

    let mut supported_keys = BTreeSet::new();
    supported_keys.insert("idle".to_string());
    if has_legs || matches!(archetype.as_str(), "serpentine" | "aquatic" | "floating_ethereal") {
        supported_keys.insert("walk".to_string());
    }
    if has_legs {
        supported_keys.insert("run".to_string());
    }
    supported_keys.insert("attack".to_string());
    if !is_serpentine_archetype(&archetype) && archetype == "aquatic" {
        supported_keys.insert("swim".to_string());
    } else if is_serpentine_archetype(&archetype) && proof.explicit_swim_proof {
        supported_keys.insert("swim".to_string());
    }
    if !is_ethereal_archetype(&archetype) && has_legs {
        supported_keys.insert("attack_charge".to_string());
    } else if is_ethereal_archetype(&archetype) && proof.explicit_charge_proof {
        supported_keys.insert("attack_charge".to_string());
    }
    if has_wings {
        supported_keys.insert("preen".to_string());
        supported_keys.insert("fly_flap".to_string());
        supported_keys.insert("fan".to_string());
    }
    if has_jaw {
        supported_keys.insert("speak".to_string());
        supported_keys.insert("chew".to_string());
        supported_keys.insert("roar".to_string());
    }
    for w in proven_wrappers.keys() {
        supported_keys.insert(w.clone());
    }
    for act in &family.activities {
        let norm = act.trim().to_ascii_lowercase();
        if norm == "swim" && is_serpentine_archetype(&archetype) && !proof.explicit_swim_proof {
            continue;
        }
        if (norm == "charge" || norm == "attack_charge")
            && is_ethereal_archetype(&archetype)
            && !proof.explicit_charge_proof
        {
            continue;
        }
        if !norm.is_empty() {
            supported_keys.insert(norm);
        }
    }

    let mut authorized_skills = proof.authorized_skills.clone();
    authorized_skills.sort();
    authorized_skills.dedup();

    let appendage_roots: Vec<String> = valid_appendages
        .iter()
        .map(|a| a.root_bone.clone())
        .collect();

    MotionSet {
        family_id: family.family_id.clone(),
        archetype,
        model_id: family.model_id.clone(),
        capability: CapabilitySummary {
            intact_chains,
            bilateral_left,
            bilateral_right,
            appendage_roots,
            anchors: anchors_vec,
            sockets,
            has_jaw,
            has_wings,
            has_legs,
            bend_sign,
            wing_bind,
            anatomical_preset,
            attack_style,
        },
        supported_keys: supported_keys.into_iter().collect(),
        proven_wrappers,
        authorized_skills,
        explicit_swim_proof: proof.explicit_swim_proof,
        explicit_charge_proof: proof.explicit_charge_proof,
        compile_gaps,
        vocabulary_key_count: VOCABULARY_KEY_COUNT,
        channel_count: BODY_CHANNEL_COUNT,
        primitive_count: EMERGENT_PRIMITIVE_COUNT,
    }
}

/// Resolves an activity against a compiled `MotionSet` and runtime `ResolveContext`.
///
/// Exact Blueprint §3.4 `311B` signature: `resolve(activity, context) -> Cue/Gap`.
pub fn resolve(
    motion_set: &MotionSet,
    activity: &str,
    context: &ResolveContext,
) -> MotionResolution {
    let norm = activity.trim().to_ascii_lowercase();
    if norm.is_empty() {
        return MotionResolution::Gap(MotionGap::new(
            activity,
            MotionGapReason::UnknownActivity {
                activity: activity.to_string(),
            },
            "activity identifier is empty",
            Some("idle"),
        ));
    }

    // 1. Legacy private wrapper proof gating (never fabricate proof!)
    let mut active_wrapper: Option<String> = None;
    let effective_activity = if LEGACY_WRAPPER_KEYS.contains(&norm.as_str()) {
        if let Some(proven_target) = motion_set.proven_wrappers.get(&norm) {
            active_wrapper = Some(norm.clone());
            proven_target.clone()
        } else if norm == "charge" && is_ethereal_archetype(&motion_set.archetype) && !motion_set.explicit_charge_proof {
            return MotionResolution::Gap(MotionGap::new(
                norm,
                MotionGapReason::EtherealChargeDenied,
                "floating_ethereal archetype is not granted charge by default",
                Some("drift"),
            ));
        } else {
            return MotionResolution::Gap(MotionGap::new(
                norm.clone(),
                MotionGapReason::UnprovenWrapper { wrapper: norm },
                "private legacy wrapper has no playback proof in MotionProof",
                Some("idle"),
            ));
        }
    } else {
        norm.clone()
    };

    // 2. Serpentine must NEVER be granted swim by default
    if effective_activity == "swim"
        && is_serpentine_archetype(&motion_set.archetype)
        && !motion_set.explicit_swim_proof
    {
        return MotionResolution::Gap(MotionGap::new(
            effective_activity,
            MotionGapReason::SerpentineSwimDenied,
            "serpentine archetype is not granted swim by default without explicit_swim_proof",
            Some("coil"),
        ));
    }

    // 3. Ethereal / floating must NEVER be granted charge / attack_charge by default
    if (effective_activity == "attack_charge" || effective_activity == "charge")
        && is_ethereal_archetype(&motion_set.archetype)
        && !motion_set.explicit_charge_proof
    {
        return MotionResolution::Gap(MotionGap::new(
            effective_activity,
            MotionGapReason::EtherealChargeDenied,
            "floating_ethereal archetype is not granted charge by default without explicit_charge_proof",
            Some("drift"),
        ));
    }

    // 4. Surface gating for swim / charge
    if effective_activity == "swim" && context.surface != SurfaceKind::Water {
        return MotionResolution::Gap(MotionGap::new(
            effective_activity,
            MotionGapReason::UnsupportedSurface {
                required: "water".to_string(),
                actual: context.surface.as_str().to_string(),
            },
            format!("swim requires water surface, got {}", context.surface.as_str()),
            Some("idle"),
        ));
    }
    if effective_activity == "attack_charge"
        && !matches!(context.surface, SurfaceKind::Land)
    {
        return MotionResolution::Gap(MotionGap::new(
            effective_activity,
            MotionGapReason::UnsupportedSurface {
                required: "land".to_string(),
                actual: context.surface.as_str().to_string(),
            },
            format!(
                "attack_charge requires land surface, got {}",
                context.surface.as_str()
            ),
            Some("idle"),
        ));
    }

    // 5. Missing jaw check (speak, chew, ruminate, roar, attack_bite, bite)
    if matches!(
        effective_activity.as_str(),
        "speak" | "chew" | "ruminate" | "roar" | "attack_bite" | "bite"
    ) && !motion_set.capability.has_jaw
    {
        return MotionResolution::Gap(MotionGap::new(
            effective_activity,
            MotionGapReason::MissingJaw,
            "rig lacks intact jaw chain required for vocal/biting/chewing cue",
            Some("nod"),
        ));
    }

    // 6. Required chain & severed/broken limb checks
    let req_chains = required_chains_for_activity(&effective_activity);
    for req_chain in req_chains {
        if is_part_broken(req_chain, &context.broken_parts) {
            return MotionResolution::Gap(MotionGap::new(
                effective_activity,
                MotionGapReason::LimbBroken {
                    part: req_chain.to_string(),
                },
                format!("required limb/chain {} is severed or broken", req_chain),
                Some("idle"),
            ));
        }
        if !has_chain(motion_set, req_chain) {
            return MotionResolution::Gap(MotionGap::new(
                effective_activity,
                MotionGapReason::MissingChain {
                    chain: req_chain.to_string(),
                },
                format!("rig is missing required chain {}", req_chain),
                Some("idle"),
            ));
        }
    }

    // 7. Occupied hand checks (draw_bow needs both hands free; guard_shield needs arm_L free)
    if effective_activity == "draw_bow" {
        for hand in ["arm_L", "arm_R"] {
            if is_hand_occupied(hand, &context.occupied_hands, "bow") {
                return MotionResolution::Gap(MotionGap::new(
                    effective_activity,
                    MotionGapReason::OccupiedHand {
                        hand: hand.to_string(),
                    },
                    format!("draw_bow requires {} to be free", hand),
                    Some("idle"),
                ));
            }
        }
    } else if effective_activity == "guard_shield"
        && is_hand_occupied("arm_L", &context.occupied_hands, "shield")
    {
        return MotionResolution::Gap(MotionGap::new(
            effective_activity,
            MotionGapReason::OccupiedHand {
                hand: "arm_L".to_string(),
            },
            "guard_shield requires arm_L to be free",
            Some("brace"),
        ));
    }

    // 8. Missing anchor checks (sip/drink/sniff/peck/root require muzzle; sit/lie_down/nest/roost require seat/perch)
    if let Some(req_anchor) = required_anchor_for_activity(&effective_activity) {
        let has_rig_anchor = motion_set
            .capability
            .anchors
            .iter()
            .any(|a| a == req_anchor);
        let has_ctx_anchor = context
            .available_anchors
            .iter()
            .any(|a| normalize_anchor(a) == req_anchor);
        if !has_rig_anchor && !has_ctx_anchor {
            return MotionResolution::Gap(MotionGap::new(
                effective_activity,
                MotionGapReason::MissingAnchor {
                    anchor: req_anchor.to_string(),
                },
                format!("activity requires anchor {}", req_anchor),
                Some("scan"),
            ));
        }
    }

    // 9. Unauthorized / missing skill checks (draw_bow -> bow_projectile, guard_shield -> shield_guard, parley -> authorized_parley)
    if let Some(req_skill) = required_skill_for_activity(&effective_activity) {
        let has_skill = motion_set
            .authorized_skills
            .iter()
            .any(|s| s == req_skill)
            || context
                .authorized_skills
                .iter()
                .any(|s| s == req_skill);
        if !has_skill {
            return MotionResolution::Gap(MotionGap::new(
                effective_activity,
                MotionGapReason::MissingSkill {
                    skill: req_skill.to_string(),
                },
                format!("activity requires authorized skill {}", req_skill),
                Some("idle"),
            ));
        }
    }

    // 10. Resolve cue via ActionVocabulary (127 activities + 48 emergent primitives + 16 attack styles)
    let cue = ActionVocabulary::resolve_activity(
        &motion_set.family_id,
        &effective_activity,
        context.variant_seed,
    );
    let body_channels = map_action_channel_to_body_channels(cue.channel, &effective_activity);

    MotionResolution::Cue(ResolvedMotionCue {
        activity: norm,
        primitive: cue.primitive.clone(),
        action_channel: cue.channel,
        body_channels,
        base_clip: base_clip_for_activity(&effective_activity, &cue.primitive),
        loop_mode: cue.loop_mode,
        intensity: cue.intensity,
        bend_sign: motion_set.capability.bend_sign,
        wing_bind: motion_set.capability.wing_bind,
        attack_style: motion_set.capability.attack_style.clone(),
        proven_wrapper: active_wrapper,
    })
}

impl MotionSet {
    /// Convenience method delegating to top-level `body_capability::resolve`.
    pub fn resolve(&self, activity: &str, context: &ResolveContext) -> MotionResolution {
        resolve(self, activity, context)
    }
}

fn normalize_archetype(raw: &str) -> String {
    match raw.trim().to_ascii_lowercase().as_str() {
        "winged_drake" | "avian" => "avian_winged".to_string(),
        "serpentine_aquatic" => "aquatic".to_string(),
        "arachnid" => "crustacean_arachnid".to_string(),
        "slime_elemental" => "floating_ethereal".to_string(),
        other => other.to_string(),
    }
}

fn is_serpentine_archetype(archetype: &str) -> bool {
    matches!(archetype, "serpentine")
}

fn is_ethereal_archetype(archetype: &str) -> bool {
    matches!(archetype, "floating_ethereal" | "slime_elemental" | "ethereal")
}

fn normalize_anchor(raw: &str) -> String {
    let lower = raw.trim().to_ascii_lowercase();
    match lower.as_str() {
        "snout" | "snout_tip" | "muzzle_tip" | "nose_tip" | "beak" | "beak_tip" | "mouth"
        | "mouth_origin" | "mouth_front" | "spore_mouth" => "muzzle".to_string(),
        _ => lower,
    }
}

fn is_left_chain_name(name: &str) -> bool {
    matches!(
        name,
        "ear_L" | "arm_L" | "wing_L" | "leg_L" | "leg_FL" | "leg_BL"
    )
}

fn is_right_chain_name(name: &str) -> bool {
    matches!(
        name,
        "ear_R" | "arm_R" | "wing_R" | "leg_R" | "leg_FR" | "leg_BR"
    )
}

fn infer_bone_side(bone_name: &str) -> ChainSide {
    let upper = bone_name.to_ascii_uppercase();
    for token in ["_FL", "_BL", "_L"] {
        if upper.ends_with(token) || upper.contains(&format!("{}_", token)) {
            return ChainSide::Left;
        }
    }
    for token in ["_FR", "_BR", "_R"] {
        if upper.ends_with(token) || upper.contains(&format!("{}_", token)) {
            return ChainSide::Right;
        }
    }
    ChainSide::Center
}

fn check_bone_parent_chain(
    start_bone: &str,
    bone_map: &BTreeMap<&str, &RigBone>,
) -> Option<String> {
    let Some(bone) = bone_map.get(start_bone) else {
        return Some(format!("missing bone {}", start_bone));
    };
    if bone.parent.is_none() {
        return Some(format!("appendage bone {} cannot be rootless", start_bone));
    }
    let mut visited = BTreeSet::new();
    visited.insert(start_bone);
    let mut cur = bone.parent.as_deref();
    let mut depth = 0usize;
    while let Some(parent_name) = cur {
        if depth > 128 || !visited.insert(parent_name) {
            return Some(format!("parent_cycle detected on {}", start_bone));
        }
        depth += 1;
        let Some(p_bone) = bone_map.get(parent_name) else {
            return Some(format!("missing_parent {} for {}", parent_name, start_bone));
        };
        cur = p_bone.parent.as_deref();
    }
    None
}

fn required_chains_for_activity(activity: &str) -> &'static [&'static str] {
    match activity {
        "draw_bow" => &["arm_L", "arm_R"],
        "guard_shield" => &["arm_L"],
        "preen" | "fly_flap" | "fly_glide" | "glide" | "fan" | "takeoff" | "land" => &["wings"],
        "tail_swish" | "attack_tail_whip" | "attack_tail_sweep" => &["tail"],
        "listen" => &["ears"],
        "attack_charge" | "gallop" | "trot" | "hop" => &["legs"],
        _ => &[],
    }
}

fn required_anchor_for_activity(activity: &str) -> Option<&'static str> {
    match activity {
        "sip" | "drink" | "sniff" | "peck" | "root" => Some("muzzle"),
        "sit" => Some("seat"),
        "roost" => Some("perch"),
        _ => None,
    }
}

fn required_skill_for_activity(activity: &str) -> Option<&'static str> {
    match activity {
        "draw_bow" => Some("bow_projectile"),
        "guard_shield" => Some("shield_guard"),
        "parley" => Some("authorized_parley"),
        _ => None,
    }
}

fn has_chain(motion_set: &MotionSet, chain: &str) -> bool {
    if motion_set.capability.intact_chains.iter().any(|c| c == chain) {
        return true;
    }
    match chain {
        "wings" => motion_set.capability.has_wings,
        "legs" => motion_set.capability.has_legs,
        "ears" => motion_set
            .capability
            .intact_chains
            .iter()
            .any(|c| c == "ear_L" || c == "ear_R"),
        "arms" => motion_set
            .capability
            .intact_chains
            .iter()
            .any(|c| c == "arm_L" || c == "arm_R"),
        _ => false,
    }
}

fn is_part_broken(chain: &str, broken_parts: &[String]) -> bool {
    for part in broken_parts {
        let p = part.trim();
        if p.eq_ignore_ascii_case(chain) {
            return true;
        }
        if chain == "wings" && (p == "wing_L" || p == "wing_R" || p == "wings") {
            return true;
        }
        if chain == "legs"
            && matches!(
                p,
                "legs" | "leg_L" | "leg_R" | "leg_FL" | "leg_FR" | "leg_BL" | "leg_BR"
            )
        {
            return true;
        }
    }
    false
}

fn is_hand_occupied(hand: &str, occupied_hands: &[String], allowed_item: &str) -> bool {
    for entry in occupied_hands {
        let e = entry.trim();
        if e.eq_ignore_ascii_case(hand) {
            return true;
        }
        if let Some((h, item)) = e.split_once(':') {
            if h.trim().eq_ignore_ascii_case(hand) && !item.trim().eq_ignore_ascii_case(allowed_item) {
                return true;
            }
        }
    }
    false
}

fn map_action_channel_to_body_channels(
    channel: ActionChannel,
    activity: &str,
) -> Vec<BodyChannel> {
    match activity {
        "draw_bow" => vec![BodyChannel::ArmL, BodyChannel::ArmR, BodyChannel::Torso],
        "guard_shield" => vec![BodyChannel::ArmL, BodyChannel::Torso],
        _ => match channel {
            ActionChannel::Locomotion => vec![BodyChannel::Torso, BodyChannel::Legs],
            ActionChannel::UpperBody => vec![BodyChannel::Torso, BodyChannel::ArmR],
            ActionChannel::HeadLook => vec![BodyChannel::Head, BodyChannel::Neck],
            ActionChannel::Jaw => vec![BodyChannel::Jaw, BodyChannel::Head],
            ActionChannel::Tail => vec![BodyChannel::Tail],
            ActionChannel::Wing => vec![BodyChannel::Wings],
            ActionChannel::Ear => vec![BodyChannel::Ears, BodyChannel::Head],
            ActionChannel::Additive => vec![BodyChannel::Torso],
            ActionChannel::FullBody => vec![BodyChannel::Torso, BodyChannel::Spine, BodyChannel::Legs],
            ActionChannel::Posture => vec![BodyChannel::Torso, BodyChannel::Spine],
            ActionChannel::Social => vec![BodyChannel::Head, BodyChannel::Torso],
            ActionChannel::Combat => vec![BodyChannel::Torso, BodyChannel::ArmR],
            ActionChannel::Forage => vec![BodyChannel::Head, BodyChannel::Neck],
            ActionChannel::Environment => vec![BodyChannel::Torso],
            ActionChannel::Eye => vec![BodyChannel::Head],
        },
    }
}

fn base_clip_for_activity(activity: &str, primitive: &str) -> String {
    match activity {
        "attack_charge" => "run".to_string(),
        "swim" => "swim".to_string(),
        "fly_flap" | "fly_glide" => "fly".to_string(),
        "trot" | "walk" | "follow" => "walk".to_string(),
        "gallop" | "flee_panic" => "run".to_string(),
        _ if primitive.starts_with("attack") => "attack".to_string(),
        _ => "idle".to_string(),
    }
}
