//! Cross-engine modular character identity, appearance recipe, equipment loadout,
//! garment descriptor, fit report, and prepared loadout contract types (WP-AC02).
//!
//! All collections use deterministic `BTreeMap` / `BTreeSet` ordering and serialize
//! to exact camelCase / enum strings matching `data/characters/appearance.schema.json`,
//! `data/characters/garment.schema.json`, `data/characters/rig_profiles.json`, and
//! `data/characters/slot_mapping.json`.

use serde::{Deserialize, Deserializer, Serialize, Serializer};
use std::collections::{BTreeMap, BTreeSet};
use thiserror::Error;

/// Schema version fixed for V2 modular character identity and wardrobe contracts.
pub const CHARACTER_V2_SCHEMA_VERSION: u32 = 2;

/// Frozen 20-body + 5-facial dot-camelCase rig version string.
pub const CANONICAL_RIG_VERSION_V2: &str = "avatar20_face5_v2";

/// Maximum 53-bit integer seed safe for exact JS / Rust / Godot JSON round-tripping.
pub const MAX_SAFE_SEED_INTEGER: u64 = 9_007_199_254_740_991;

/// Height permille bounds matching `[0.88, 1.14]` stature slider range.
pub const HEIGHT_PERMILLE_MIN: u16 = 880;
pub const HEIGHT_PERMILLE_MAX: u16 = 1140;

/// Body proportion permille bounds for shoulder, waist, hip, and muscle controls.
pub const BODY_MORPH_PERMILLE_MIN: u16 = 750;
pub const BODY_MORPH_PERMILLE_MAX: u16 = 1350;

/// Standing physical height bounds in centimeters across all 17 playable races.
pub const HEIGHT_CM_MIN: u16 = 80;
pub const HEIGHT_CM_MAX: u16 = 260;

/// Garment fitting invariants aligned with Skill 12, Skill 22, and Astra Section 16.1.
pub const MAX_PIVOT_DRIFT_M: f32 = 1e-4;
pub const MIN_CUFF_THICKNESS_M: f32 = 0.006;
pub const MAX_WEIGHT_SUM_ERROR: f32 = 1e-4;
pub const MAX_SOFT_WEIGHT_STEP: f32 = 0.65;
pub const MAX_STATIC_PENETRATION_M: f32 = 0.003;
pub const MIN_CLOTH_CLEARANCE_M: f32 = 0.025;
pub const MAX_GARMENT_VOXEL_SIZE_M: f32 = 0.010;
pub const MIN_GARMENT_VOXEL_SIZE_M: f32 = 0.005;

/// Semantic material channel IDs for Rev C3 humanoid faces (Skill 22).
pub const REV_C3_EYE_CORNEA_MAT_ID: u16 = 30;
pub const REV_C3_EYELID_SKIN_MAT_ID: u16 = 31;
pub const REV_C3_SKIN_LIVING_MAT_ID: u16 = 32;

/// Wave-8B catalog totals and cross-race compatibility matrix sizes (Section 14 & 16.6).
pub const WAVE8B_TOTAL_GARMENTS: usize = 287;
pub const PLAYABLE_RACE_COUNT: usize = 17;
pub const STATURE_TIER_COUNT: usize = 3;
pub const BASE_COMPATIBILITY_MATRIX_SIZE: usize = 4_879;
pub const FULL_STATURE_COMPATIBILITY_MATRIX_SIZE: usize = 14_637;

/// Canonical 20 dot-camelCase body bones frozen across JS, Rust, and Godot.
pub const CANONICAL_BODY_BONES_20: [&str; 20] = [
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

/// Canonical 5 facial bones parented to `head` (Skill 22).
pub const CANONICAL_FACIAL_BONES_5: [&str; 5] = [
    "jaw",
    "eyelid.L",
    "eyelid.R",
    "brow.L",
    "brow.R",
];

/// Complete 20+5 canonical humanoid bone list.
pub const CANONICAL_HUMANOID_BONES_25: [&str; 25] = [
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
    "jaw",
    "eyelid.L",
    "eyelid.R",
    "brow.L",
    "brow.R",
];

/// Opt 2 split-skirt bone extensions derived from `pelvis` (`G-OPT12` and `G-OPT123`).
pub const OPT2_SPLIT_SKIRT_BONES: [&str; 2] = ["skirt_F", "skirt_B"];

/// Protected shoulder, hip, and pelvis pivots whose drift must stay <= 0.1 mm.
pub const PROTECTED_PIVOT_BONES_5: [&str; 5] = [
    "pelvis",
    "shoulder.L",
    "shoulder.R",
    "thigh.L",
    "thigh.R",
];

/// Nine frozen base humanoid attachment sockets.
pub const CANONICAL_BASE_SOCKETS_9: [&str; 9] = [
    "grip.L",
    "grip.R",
    "belt.L",
    "belt.R",
    "back.high",
    "back.low",
    "cape.root",
    "head.crown",
    "head.face",
];

/// Eight versioned pure-data modular part extension anchors (Section 12.1).
pub const CANONICAL_EXTENSION_ANCHORS_8: [&str; 8] = [
    "head.scalp",
    "head.beard",
    "head.ear.L",
    "head.ear.R",
    "head.horn.L",
    "head.horn.R",
    "face.cheek.L",
    "face.cheek.R",
];

/// Allowed XPBD cloth panel anchor sockets.
pub const ALLOWED_CLOTH_SOCKETS_V2: [&str; 9] = [
    "cape.root",
    "belt.L",
    "belt.R",
    "pelvis",
    "neck",
    "back.high",
    "back.low",
    "head.crown",
    "head.face",
];

/// Canonical 18 anatomical body mask partitions (HEAD + 17 Rig.d.ts BodyRegionIds).
pub const CANONICAL_BODY_MASK_REGIONS_18: [&str; 18] = [
    "HEAD",
    "CHEST",
    "BACK",
    "ABDOMEN",
    "PELVIS",
    "UPPER_ARM_L",
    "UPPER_ARM_R",
    "FOREARM_L",
    "FOREARM_R",
    "THIGH_L",
    "THIGH_R",
    "SHIN_L",
    "SHIN_R",
    "NECK",
    "HAND_L",
    "HAND_R",
    "FOOT_L",
    "FOOT_R",
];

/// Four body regions permanently protected against garment culling.
pub const PROTECTED_BODY_MASK_REGIONS_4: [&str; 4] = ["HEAD", "NECK", "HAND_L", "HAND_R"];

/// Fifteen per-instance linear-space palette channels (Section 12.3).
pub const CANONICAL_PALETTE_CHANNELS_15: [&str; 15] = [
    "skin_base",
    "skin_warm",
    "skin_shadow",
    "hair_base",
    "hair_highlight",
    "iris_dark",
    "iris_bright",
    "brow",
    "beard",
    "tattoo",
    "scar",
    "fabric_primary",
    "fabric_trim",
    "leather",
    "metal",
];

/// Canonical garment semantic material keys (forbids `matte_voxel` and `plaster` fallbacks).
pub const ALLOWED_GARMENT_MATERIAL_KEYS: [&str; 15] = [
    "fabric",
    "leather",
    "silk",
    "forged_metal",
    "brass",
    "iron",
    "metal",
    "fur",
    "scale",
    "glass",
    "glaze",
    "emissive_rune",
    "timber",
    "feather",
    "bone",
];

/// Canonical cloth panel semantic material keys.
pub const ALLOWED_CLOTH_MATERIAL_KEYS: [&str; 5] = ["fabric", "silk", "fur", "leather", "feather"];

/// All 16 Wave-8B hairstyle entry IDs that carry legacy `hostSlot = "headwear_hat"`
/// and route to physical `MountSlot::Hair` at assembly time.
pub const WAVE8B_MISFILED_HAIR_IDS_16: [&str; 16] = [
    "c6_rc_hair_fluffy_curled_bun",
    "c6_rc_hair_high_ponytail",
    "c6_rc_hair_shoulder_long",
    "c6_rc_hair_sidepart_fringe",
    "c6_rc_hair_twin_braids",
    "c6_rc_hair_wavy_short",
    "c6_rc_hair_wolftail_shag",
    "c6_rc_hair_woodpin_updo",
    "c7_cloth_hair_braided_silk_plait",
    "c7_cloth_hair_choppy_bangs_long",
    "c7_cloth_hair_high_long_ponytail",
    "c7_cloth_hair_high_swordsman_topknot",
    "c7_cloth_hair_shoulder_twin_braids",
    "c7_cloth_hair_straight_back_long",
    "c7_cloth_hair_twin_loop_ear_plaits",
    "c7_cloth_hair_wavy_flowing_locks",
];

/// Three standardized humanoid body archetypes matching `0.88 / 1.00 / 1.14` tiers.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum BodyArchetypeV2 {
    Petite,
    Standard,
    Stout,
}

impl BodyArchetypeV2 {
    pub const ALL: [Self; 3] = [Self::Petite, Self::Standard, Self::Stout];

    pub fn height_permille(self) -> u16 {
        match self {
            Self::Petite => 880,
            Self::Standard => 1000,
            Self::Stout => 1140,
        }
    }

    pub fn height_scale(self) -> f32 {
        match self {
            Self::Petite => 0.88,
            Self::Standard => 1.00,
            Self::Stout => 1.14,
        }
    }

    pub fn girth_scale(self) -> f32 {
        match self {
            Self::Petite => 0.90,
            Self::Standard => 1.00,
            Self::Stout => 1.16,
        }
    }

    pub fn reference_stature_m(self) -> f32 {
        1.76 * self.height_scale()
    }

    pub fn as_str(self) -> &'static str {
        match self {
            Self::Petite => "petite",
            Self::Standard => "standard",
            Self::Stout => "stout",
        }
    }
}

/// Eye pupil geometry style aligned with `action_vocab::PupilShape`.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum EyePupilStyle {
    Round,
    VerticalSlit,
    HorizontalRect,
    GlowingCore,
}

impl EyePupilStyle {
    pub fn as_str(self) -> &'static str {
        match self {
            Self::Round => "round",
            Self::VerticalSlit => "vertical_slit",
            Self::HorizontalRect => "horizontal_rect",
            Self::GlowingCore => "glowing_core",
        }
    }
}

/// Inventory/catalog compatibility slot (7 live Wave-8B slots + 2 modular hooks).
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum HostSlot {
    UpperOutfit,
    LowerOutfit,
    CloakBackpiece,
    HeadwearHat,
    WaistOrnament,
    FaceAccessory,
    FootwearShoes,
    Gloves,
    Hair,
}

impl HostSlot {
    /// All 7 live Wave-8B catalog hostSlots summing to 287 garments.
    pub const LIVE_WAVE8B_7: [Self; 7] = [
        Self::UpperOutfit,
        Self::LowerOutfit,
        Self::CloakBackpiece,
        Self::HeadwearHat,
        Self::WaistOrnament,
        Self::FaceAccessory,
        Self::FootwearShoes,
    ];

    /// All 9 recognized hostSlots (7 live Wave-8B + `gloves` and `hair` hooks).
    pub const ALL_9: [Self; 9] = [
        Self::UpperOutfit,
        Self::LowerOutfit,
        Self::CloakBackpiece,
        Self::HeadwearHat,
        Self::WaistOrnament,
        Self::FaceAccessory,
        Self::FootwearShoes,
        Self::Gloves,
        Self::Hair,
    ];

    pub fn as_str(self) -> &'static str {
        match self {
            Self::UpperOutfit => "upper_outfit",
            Self::LowerOutfit => "lower_outfit",
            Self::CloakBackpiece => "cloak_backpiece",
            Self::HeadwearHat => "headwear_hat",
            Self::WaistOrnament => "waist_ornament",
            Self::FaceAccessory => "face_accessory",
            Self::FootwearShoes => "footwear_shoes",
            Self::Gloves => "gloves",
            Self::Hair => "hair",
        }
    }

    pub fn is_live_wave8b(self) -> bool {
        !matches!(self, Self::Gloves | Self::Hair)
    }

    /// Exact Wave-8B garment count per live hostSlot (0 for extension hooks).
    pub fn wave8b_expected_count(self) -> usize {
        match self {
            Self::UpperOutfit => 78,
            Self::CloakBackpiece => 64,
            Self::HeadwearHat => 49,
            Self::LowerOutfit => 41,
            Self::WaistOrnament => 24,
            Self::FaceAccessory => 19,
            Self::FootwearShoes => 12,
            Self::Gloves | Self::Hair => 0,
        }
    }

    /// Physical assembly mount slots legally reachable from this `hostSlot`.
    pub fn allowed_mount_slots(self) -> &'static [MountSlot] {
        match self {
            Self::HeadwearHat => &[
                MountSlot::Hair,
                MountSlot::Hat,
                MountSlot::Helmet,
                MountSlot::Crown,
            ],
            Self::FaceAccessory => &[
                MountSlot::Eyes,
                MountSlot::Mask,
                MountSlot::EarL,
                MountSlot::EarR,
                MountSlot::HornL,
                MountSlot::HornR,
            ],
            Self::UpperOutfit => &[
                MountSlot::UnderTop,
                MountSlot::OuterTop,
                MountSlot::ArmorChest,
                MountSlot::Shawl,
            ],
            Self::LowerOutfit => &[
                MountSlot::UnderBottom,
                MountSlot::OuterBottom,
                MountSlot::Skirt,
                MountSlot::Greaves,
            ],
            Self::WaistOrnament => &[
                MountSlot::Belt,
                MountSlot::BeltL,
                MountSlot::BeltR,
                MountSlot::Apron,
            ],
            Self::CloakBackpiece => &[
                MountSlot::Cape,
                MountSlot::Shawl,
                MountSlot::BackAccessory,
                MountSlot::OuterTop,
            ],
            Self::FootwearShoes => &[MountSlot::FootL, MountSlot::FootR],
            Self::Gloves => &[
                MountSlot::GloveL,
                MountSlot::GloveR,
                MountSlot::BracerL,
                MountSlot::BracerR,
            ],
            Self::Hair => &[MountSlot::Hair],
        }
    }
}

/// Physical assembly mount slots decoupled from catalog `hostSlot` (Section 15).
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
pub enum MountSlot {
    #[serde(rename = "hair")]
    Hair,
    #[serde(rename = "hat")]
    Hat,
    #[serde(rename = "helmet")]
    Helmet,
    #[serde(rename = "crown")]
    Crown,
    #[serde(rename = "eyes")]
    Eyes,
    #[serde(rename = "mask")]
    Mask,
    #[serde(rename = "ear.L")]
    EarL,
    #[serde(rename = "ear.R")]
    EarR,
    #[serde(rename = "horn.L")]
    HornL,
    #[serde(rename = "horn.R")]
    HornR,
    #[serde(rename = "under_top")]
    UnderTop,
    #[serde(rename = "outer_top")]
    OuterTop,
    #[serde(rename = "armor_chest")]
    ArmorChest,
    #[serde(rename = "under_bottom")]
    UnderBottom,
    #[serde(rename = "outer_bottom")]
    OuterBottom,
    #[serde(rename = "skirt")]
    Skirt,
    #[serde(rename = "greaves")]
    Greaves,
    #[serde(rename = "belt")]
    Belt,
    #[serde(rename = "belt.L")]
    BeltL,
    #[serde(rename = "belt.R")]
    BeltR,
    #[serde(rename = "apron")]
    Apron,
    #[serde(rename = "cape")]
    Cape,
    #[serde(rename = "shawl")]
    Shawl,
    #[serde(rename = "back_accessory")]
    BackAccessory,
    #[serde(rename = "foot.L")]
    FootL,
    #[serde(rename = "foot.R")]
    FootR,
    #[serde(rename = "bracer.L")]
    BracerL,
    #[serde(rename = "bracer.R")]
    BracerR,
    #[serde(rename = "glove.L")]
    GloveL,
    #[serde(rename = "glove.R")]
    GloveR,
}

impl MountSlot {
    pub fn is_headwear_crown_slot(self) -> bool {
        matches!(self, Self::Hat | Self::Helmet | Self::Crown)
    }

    pub fn as_str(self) -> &'static str {
        match self {
            Self::Hair => "hair",
            Self::Hat => "hat",
            Self::Helmet => "helmet",
            Self::Crown => "crown",
            Self::Eyes => "eyes",
            Self::Mask => "mask",
            Self::EarL => "ear.L",
            Self::EarR => "ear.R",
            Self::HornL => "horn.L",
            Self::HornR => "horn.R",
            Self::UnderTop => "under_top",
            Self::OuterTop => "outer_top",
            Self::ArmorChest => "armor_chest",
            Self::UnderBottom => "under_bottom",
            Self::OuterBottom => "outer_bottom",
            Self::Skirt => "skirt",
            Self::Greaves => "greaves",
            Self::Belt => "belt",
            Self::BeltL => "belt.L",
            Self::BeltR => "belt.R",
            Self::Apron => "apron",
            Self::Cape => "cape",
            Self::Shawl => "shawl",
            Self::BackAccessory => "back_accessory",
            Self::FootL => "foot.L",
            Self::FootR => "foot.R",
            Self::BracerL => "bracer.L",
            Self::BracerR => "bracer.R",
            Self::GloveL => "glove.L",
            Self::GloveR => "glove.R",
        }
    }
}

/// Four concentric physical garment shell layers (`1..=4`).
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash)]
#[repr(u8)]
pub enum ShellLayer {
    /// L1 underlayer / inner linen (`8-15 mm`).
    L1 = 1,
    /// L2 inner tunic / everyday outer garment (`18-30 mm`).
    L2 = 2,
    /// L3 heavy outer coat / armor / rigid gear (`32-50 mm`).
    L3 = 3,
    /// L4 cloaks / capes / over-drape accessories (`52-90 mm`).
    L4 = 4,
}

impl ShellLayer {
    pub const ALL: [Self; 4] = [Self::L1, Self::L2, Self::L3, Self::L4];

    pub fn as_u8(self) -> u8 {
        self as u8
    }

    pub fn token(self) -> &'static str {
        match self {
            Self::L1 => "L1",
            Self::L2 => "L2",
            Self::L3 => "L3",
            Self::L4 => "L4",
        }
    }

    /// Strictly monotonic clearance bounds `(min_m, max_m)` in physical meters.
    pub fn clearance_band_m(self) -> (f32, f32) {
        match self {
            Self::L1 => (0.008, 0.015),
            Self::L2 => (0.018, 0.030),
            Self::L3 => (0.032, 0.050),
            Self::L4 => (0.052, 0.090),
        }
    }

    pub fn default_clearance_m(self) -> f32 {
        match self {
            Self::L1 => 0.012,
            Self::L2 => 0.023,
            Self::L3 => 0.040,
            Self::L4 => 0.064,
        }
    }

    pub fn from_u8(value: u8) -> Option<Self> {
        match value {
            1 => Some(Self::L1),
            2 => Some(Self::L2),
            3 => Some(Self::L3),
            4 => Some(Self::L4),
            _ => None,
        }
    }
}

impl Serialize for ShellLayer {
    fn serialize<S: Serializer>(&self, serializer: S) -> Result<S::Ok, S::Error> {
        serializer.serialize_u8(self.as_u8())
    }
}

impl<'de> Deserialize<'de> for ShellLayer {
    fn deserialize<D: Deserializer<'de>>(deserializer: D) -> Result<Self, D::Error> {
        let raw = u8::deserialize(deserializer)?;
        Self::from_u8(raw).ok_or_else(|| {
            serde::de::Error::custom(format!("invalid shell layer {raw}; expected 1, 2, 3, or 4"))
        })
    }
}

/// Four Wave-8B garment production tiers.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
pub enum OptTier {
    #[serde(rename = "G-OPT1")]
    GOpt1,
    #[serde(rename = "G-OPT12")]
    GOpt12,
    #[serde(rename = "G-OPT13")]
    GOpt13,
    #[serde(rename = "G-OPT123")]
    GOpt123,
}

impl OptTier {
    pub const ALL: [Self; 4] = [Self::GOpt1, Self::GOpt12, Self::GOpt13, Self::GOpt123];

    pub fn as_str(self) -> &'static str {
        match self {
            Self::GOpt1 => "G-OPT1",
            Self::GOpt12 => "G-OPT12",
            Self::GOpt13 => "G-OPT13",
            Self::GOpt123 => "G-OPT123",
        }
    }

    pub fn has_split_skirt(self) -> bool {
        matches!(self, Self::GOpt12 | Self::GOpt123)
    }

    pub fn has_dynamic_cloth(self) -> bool {
        matches!(self, Self::GOpt13 | Self::GOpt123)
    }

    pub fn wave8b_expected_count(self) -> usize {
        match self {
            Self::GOpt1 => 133,
            Self::GOpt12 => 71,
            Self::GOpt13 => 82,
            Self::GOpt123 => 1,
        }
    }
}

/// Eighteen anatomical body-mask partitions (`HEAD` + 17 `Rig.d.ts` `BodyRegionId`s).
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "SCREAMING_SNAKE_CASE")]
pub enum BodyMaskRegion {
    Head,
    Neck,
    Chest,
    Back,
    Abdomen,
    Pelvis,
    UpperArmL,
    UpperArmR,
    ForearmL,
    ForearmR,
    HandL,
    HandR,
    ThighL,
    ThighR,
    ShinL,
    ShinR,
    FootL,
    FootR,
}

impl BodyMaskRegion {
    pub const ALL_18: [Self; 18] = [
        Self::Head,
        Self::Chest,
        Self::Back,
        Self::Abdomen,
        Self::Pelvis,
        Self::UpperArmL,
        Self::UpperArmR,
        Self::ForearmL,
        Self::ForearmR,
        Self::ThighL,
        Self::ThighR,
        Self::ShinL,
        Self::ShinR,
        Self::Neck,
        Self::HandL,
        Self::HandR,
        Self::FootL,
        Self::FootR,
    ];

    pub const PROTECTED_4: [Self; 4] = [Self::Head, Self::Neck, Self::HandL, Self::HandR];

    /// Permanent protection rule: `HEAD`, `NECK`, `HAND_L`, `HAND_R` must NEVER be culled.
    pub fn is_protected(self) -> bool {
        matches!(self, Self::Head | Self::Neck | Self::HandL | Self::HandR)
    }

    pub fn canonical_bone(self) -> &'static str {
        match self {
            Self::Head => "head",
            Self::Neck => "neck",
            Self::Chest | Self::Back => "chest",
            Self::Abdomen => "spine",
            Self::Pelvis => "pelvis",
            Self::UpperArmL => "upperArm.L",
            Self::UpperArmR => "upperArm.R",
            Self::ForearmL => "forearm.L",
            Self::ForearmR => "forearm.R",
            Self::HandL => "hand.L",
            Self::HandR => "hand.R",
            Self::ThighL => "thigh.L",
            Self::ThighR => "thigh.R",
            Self::ShinL => "shin.L",
            Self::ShinR => "shin.R",
            Self::FootL => "foot.L",
            Self::FootR => "foot.R",
        }
    }

    pub fn as_str(self) -> &'static str {
        match self {
            Self::Head => "HEAD",
            Self::Neck => "NECK",
            Self::Chest => "CHEST",
            Self::Back => "BACK",
            Self::Abdomen => "ABDOMEN",
            Self::Pelvis => "PELVIS",
            Self::UpperArmL => "UPPER_ARM_L",
            Self::UpperArmR => "UPPER_ARM_R",
            Self::ForearmL => "FOREARM_L",
            Self::ForearmR => "FOREARM_R",
            Self::HandL => "HAND_L",
            Self::HandR => "HAND_R",
            Self::ThighL => "THIGH_L",
            Self::ThighR => "THIGH_R",
            Self::ShinL => "SHIN_L",
            Self::ShinR => "SHIN_R",
            Self::FootL => "FOOT_L",
            Self::FootR => "FOOT_R",
        }
    }
}

/// Hair rendering variant when coexisting with hats, helmets, or crowns (Section 15).
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
pub enum HairRenderVariant {
    #[serde(rename = "hair.default")]
    Default,
    #[serde(rename = "hair.under_hat")]
    UnderHat,
    #[serde(rename = "hair.under_helmet")]
    UnderHelmet,
    #[serde(rename = "hair.hidden_regions")]
    HiddenRegions,
}

/// Rigidity class for a single bone-segmented garment part.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum GarmentPartRigidity {
    Rigid,
    SemiRigid,
    Soft,
}

/// First-person / third-person glove style synchronized across camera perspectives.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum GloveStyle {
    None,
    HalfFinger,
    FullLeather,
}

/// Split skirt panel side for `G-OPT12` and `G-OPT123` garments.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum SplitSkirtSide {
    Front,
    Back,
}

/// Species-specific attachment category (Section 12).
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum SpeciesAttachmentKind {
    Ear,
    Horn,
    Tail,
    Wing,
    Snout,
    Aura,
}

/// Surface facial/body mark category.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum SurfaceMarkKind {
    Tattoo,
    Scar,
    Freckle,
    Paint,
}

/// Cross-race garment compatibility outcome (Section 16.6).
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum CompatibilityStatus {
    NativeFit,
    AdaptedFit,
    RequiresAccommodation,
    IncompatibleAnatomy,
    Unverified,
}

/// Evidence depth recorded for a `FitReport` cell (Section 22).
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum FitEvidenceLevel {
    Unverified,
    StaticCageClearance,
    PosedDynamicIntersection,
}

/// Authoritative equipment transaction lifecycle state (Section 19.1).
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
pub enum EquipTransactionState {
    Requested,
    Validated,
    Prepared,
    Committed,
    Mounted,
    Rejected,
    Aborted,
    ProjectionFailed,
}

/// Quantized body morph parameters (integer permille for cross-engine determinism).
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct BodyProfileRecipe {
    pub profile_id: String,
    pub archetype: BodyArchetypeV2,
    pub height_permille: u16,
    pub shoulder_permille: u16,
    pub waist_permille: u16,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub hip_permille: Option<u16>,
    pub muscle_permille: u16,
}

/// Modular species attachment declaration anchored to a versioned extension socket.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SpeciesAttachmentSpec {
    pub id: String,
    pub kind: SpeciesAttachmentKind,
    pub anchor: String,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub color_hex: Option<String>,
}

/// Facial or body surface mark declaration (tattoo, scar, freckle, paint).
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SurfaceMarkSpec {
    pub id: String,
    pub kind: SurfaceMarkKind,
    pub anchor: String,
    pub color_id: String,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub color_hex: Option<String>,
}

/// Semantic palette ID bundle for compact network/save preset references.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct PaletteIdBundle {
    pub skin: String,
    pub hair: String,
    pub iris: String,
    pub brow: String,
}

/// Default head and face aesthetic paradigm used when omitted by legacy v1/v2 recipes.
pub const DEFAULT_FACE_STYLE: &str = "sculpted_c3";
/// Allowed parallel face styles (`sculpted_c3` default Rev C3 or `planar_noir` Option A).
pub const FACE_STYLE_ALLOWLIST_2: [&str; 2] = ["sculpted_c3", "planar_noir"];

/// Serde default helper ensuring legacy saves without `faceStyle` decode cleanly to `"sculpted_c3"`.
pub fn default_face_style() -> String {
    DEFAULT_FACE_STYLE.to_string()
}

/// Default eye shape ID used when omitted by legacy v1/v2 recipes.
pub const DEFAULT_EYE_SHAPE_ID: &str = "almond_neutral_01";
/// Default nose style ID used when omitted by legacy v1/v2 recipes.
pub const DEFAULT_NOSE_STYLE_ID: &str = "straight_classic_01";
/// Default mouth style ID used when omitted by legacy v1/v2 recipes.
pub const DEFAULT_MOUTH_STYLE_ID: &str = "balanced_neutral_01";

/// Complete, persistent, cross-engine character appearance recipe (`schemaVersion = 2`).
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct AppearanceRecipeV2 {
    pub schema_version: u32,
    pub actor_id: String,
    pub race_id: String,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub subrace_id: Option<String>,
    pub rig_version: String,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub rig_profile_id: Option<String>,
    pub body_profile: BodyProfileRecipe,
    pub height_scale: f32,
    pub height_cm: u16,
    pub face_preset_id: String,
    #[serde(default = "default_face_style")]
    pub face_style: String,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub eye_shape_id: Option<String>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub nose_style_id: Option<String>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub mouth_style_id: Option<String>,
    pub hairstyle_id: String,
    pub eyebrow_id: String,
    pub beard_id: Option<String>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub face_accessory_id: Option<String>,
    pub ear_horn_attachment_id: Option<String>,
    #[serde(default, skip_serializing_if = "Vec::is_empty")]
    pub species_attachments: Vec<SpeciesAttachmentSpec>,
    pub skin_tone_hex: String,
    pub hair_color_hex: String,
    pub eye_iris_hex: String,
    pub eye_pupil_style: EyePupilStyle,
    pub eyebrow_color_hex: String,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub beard_color_hex: Option<String>,
    pub tattoo_scar_id: Option<String>,
    #[serde(default, skip_serializing_if = "Vec::is_empty")]
    pub marks: Vec<SurfaceMarkSpec>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub palette_ids: Option<PaletteIdBundle>,
    #[serde(default, skip_serializing_if = "BTreeMap::is_empty")]
    pub palette_channels: BTreeMap<String, String>,
    pub cultural_wardrobe_seed: u64,
    pub generator_version: u32,
    pub revision: u64,
}

impl AppearanceRecipeV2 {
    /// Returns the resolved face style (`"sculpted_c3"` or `"planar_noir"`), defaulting to [`DEFAULT_FACE_STYLE`].
    pub fn effective_face_style(&self) -> &str {
        let trimmed = self.face_style.trim();
        if trimmed.is_empty() {
            DEFAULT_FACE_STYLE
        } else {
            trimmed
        }
    }

    /// Returns the resolved eye shape ID, defaulting to [`DEFAULT_EYE_SHAPE_ID`].
    pub fn effective_eye_shape_id(&self) -> &str {
        self.eye_shape_id.as_deref().unwrap_or(DEFAULT_EYE_SHAPE_ID)
    }

    /// Returns the resolved nose style ID, defaulting to [`DEFAULT_NOSE_STYLE_ID`].
    pub fn effective_nose_style_id(&self) -> &str {
        self.nose_style_id.as_deref().unwrap_or(DEFAULT_NOSE_STYLE_ID)
    }

    /// Returns the resolved mouth style ID, defaulting to [`DEFAULT_MOUTH_STYLE_ID`].
    pub fn effective_mouth_style_id(&self) -> &str {
        self.mouth_style_id
            .as_deref()
            .unwrap_or(DEFAULT_MOUTH_STYLE_ID)
    }

    /// Returns the optional facial accessory ID (`None` when omitted).
    pub fn effective_face_accessory_id(&self) -> Option<&str> {
        self.face_accessory_id.as_deref()
    }
}

/// Hair coexistence runtime state ensuring headwear never mutates `recipe.hairstyle_id`.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct HairCoexistenceState {
    pub active_hairstyle_id: String,
    pub render_variant: HairRenderVariant,
    pub hidden_regions: Vec<String>,
    pub active_headwear_item_id: Option<String>,
}

/// Single mounted wearable item reference inside one concentric physical layer.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct EquippedItemRef {
    pub item_instance_id: String,
    pub garment_id: String,
    pub host_slot: HostSlot,
    pub mount_slots: Vec<MountSlot>,
    pub layer: ShellLayer,
    #[serde(default, skip_serializing_if = "BTreeMap::is_empty")]
    pub dye_channels: BTreeMap<String, String>,
    #[serde(default)]
    pub hidden_by_override: bool,
}

/// Per-mount cosmetic override record decoupled from authoritative stats/inventory.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CosmeticOverrideSpec {
    #[serde(default)]
    pub garment_id: Option<String>,
    #[serde(default, skip_serializing_if = "BTreeMap::is_empty")]
    pub dye_channels: BTreeMap<String, String>,
    pub hide_slot: bool,
}

/// Four-layer physical shell partition (`L1..L4`) mapping `MountSlot -> EquippedItemRef`.
#[derive(Debug, Clone, Default, PartialEq, Eq, Serialize, Deserialize)]
pub struct WornLayerMap {
    #[serde(rename = "L1", default)]
    pub l1: BTreeMap<MountSlot, EquippedItemRef>,
    #[serde(rename = "L2", default)]
    pub l2: BTreeMap<MountSlot, EquippedItemRef>,
    #[serde(rename = "L3", default)]
    pub l3: BTreeMap<MountSlot, EquippedItemRef>,
    #[serde(rename = "L4", default)]
    pub l4: BTreeMap<MountSlot, EquippedItemRef>,
}

impl WornLayerMap {
    pub fn layer_map(&self, layer: ShellLayer) -> &BTreeMap<MountSlot, EquippedItemRef> {
        match layer {
            ShellLayer::L1 => &self.l1,
            ShellLayer::L2 => &self.l2,
            ShellLayer::L3 => &self.l3,
            ShellLayer::L4 => &self.l4,
        }
    }

    pub fn layer_map_mut(
        &mut self,
        layer: ShellLayer,
    ) -> &mut BTreeMap<MountSlot, EquippedItemRef> {
        match layer {
            ShellLayer::L1 => &mut self.l1,
            ShellLayer::L2 => &mut self.l2,
            ShellLayer::L3 => &mut self.l3,
            ShellLayer::L4 => &mut self.l4,
        }
    }

    pub fn iter_all(&self) -> impl Iterator<Item = (ShellLayer, MountSlot, &EquippedItemRef)> {
        self.l1
            .iter()
            .map(|(&s, r)| (ShellLayer::L1, s, r))
            .chain(self.l2.iter().map(|(&s, r)| (ShellLayer::L2, s, r)))
            .chain(self.l3.iter().map(|(&s, r)| (ShellLayer::L3, s, r)))
            .chain(self.l4.iter().map(|(&s, r)| (ShellLayer::L4, s, r)))
    }
}

/// Authoritative equipment loadout separating inventory `hostSlot`s from physical layers.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct EquipmentLoadout {
    pub schema_version: u32,
    pub actor_id: String,
    pub revision: u64,
    pub inventory_slots: BTreeMap<String, Option<String>>,
    pub worn_layers: WornLayerMap,
    pub hair_state: HairCoexistenceState,
    #[serde(default, skip_serializing_if = "BTreeMap::is_empty")]
    pub cosmetic_overrides: BTreeMap<MountSlot, CosmeticOverrideSpec>,
}

/// Single bone-segmented voxel shell piece inside `GarmentDescriptorV2`.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct GarmentPartSpec {
    pub part_id: String,
    pub bone: String,
    pub rigidity: GarmentPartRigidity,
    pub layer: ShellLayer,
    pub clearance_m: f32,
    pub voxel_size_meters: f32,
    pub material_id: String,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub cuff_thickness_m: Option<f32>,
    #[serde(default)]
    pub requires_closed_crown: bool,
    #[serde(default, skip_serializing_if = "Vec::is_empty")]
    pub declared_openings: Vec<String>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub split_skirt_side: Option<SplitSkirtSide>,
    #[serde(default)]
    pub first_person_visible: bool,
}

/// Opt 3 XPBD thin cloth panel specification preserving all 16 Wave-8B / Section 16.5 fields.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ClothPanelDescriptorV2 {
    pub id: String,
    pub socket_id: String,
    pub anchor_bones: Vec<String>,
    pub anchor_offset: [f32; 3],
    pub width_m: f32,
    pub height_m: f32,
    pub pinned_edge: String,
    pub grid_size: [u8; 2],
    pub thickness_m: f32,
    pub min_clearance_m: f32,
    pub max_backward_penetration_m: f32,
    pub collision_capsules: Vec<String>,
    pub stiffness: f32,
    pub damping: f32,
    pub wind_drag: f32,
    pub material_id: String,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub primary_hex: Option<String>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub trim_hex: Option<String>,
}

/// Headwear-to-hair interaction metadata.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct HairInteractionSpec {
    pub mode: HairRenderVariant,
    #[serde(default, skip_serializing_if = "Vec::is_empty")]
    pub hidden_regions: Vec<String>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub hat_brim_y_m: Option<f32>,
}

/// First-person viewmodel alignment metadata (Skill 12).
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct FirstPersonViewmodelSpec {
    pub offset: [f32; 3],
    pub euler: [f32; 3],
    pub scale: f32,
    pub sway_gain: f32,
}

/// Optional Wave-8B provenance metadata preserved losslessly during ingestion.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Wave8bGarmentMeta {
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub pack_id: Option<String>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub archetype_key: Option<String>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub silhouette_cue: Option<String>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub material_id: Option<String>,
}

/// Complete cross-engine wearable garment contract (`schemaVersion = 2`, Section 16).
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct GarmentDescriptorV2 {
    pub schema_version: u32,
    pub id: String,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub entry_id: Option<String>,
    pub host_slot: HostSlot,
    pub mount_slots: Vec<MountSlot>,
    pub layer: ShellLayer,
    pub opt_tier: OptTier,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub voxel_size_meters: Option<f32>,
    pub required_bones: Vec<String>,
    pub required_sockets: Vec<String>,
    pub coverage_mask: Vec<BodyMaskRegion>,
    pub preserve_mask: Vec<BodyMaskRegion>,
    pub clearance_by_region_m: BTreeMap<BodyMaskRegion, f32>,
    pub shell_offset_meters: f32,
    pub compatible_rig_profiles: Vec<String>,
    pub excluded_traits: Vec<String>,
    pub accommodation_ids: Vec<String>,
    pub garment_parts: Vec<GarmentPartSpec>,
    pub cloth_parts: Vec<ClothPanelDescriptorV2>,
    pub palette_slots: Vec<String>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub hair_interaction: Option<HairInteractionSpec>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub glove_style: Option<GloveStyle>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub first_person_viewmodel: Option<FirstPersonViewmodelSpec>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub has_split_skirt: Option<bool>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub has_dynamic_cloth: Option<bool>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub wave8b_meta: Option<Wave8bGarmentMeta>,
}

/// Single diagnostic violation captured during garment fitting.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct FitViolation {
    pub code: String,
    pub path: String,
    pub message: String,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub measured_value: Option<f32>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub threshold_value: Option<f32>,
}

/// Measured body-cage fitting verification report (`schemaVersion = 2`, Section 16.2).
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct FitReport {
    pub schema_version: u32,
    pub garment_id: String,
    pub race_id: String,
    pub rig_profile_id: String,
    pub archetype: BodyArchetypeV2,
    pub height_permille: u16,
    pub layer: ShellLayer,
    pub compatibility_status: CompatibilityStatus,
    pub evidence_level: FitEvidenceLevel,
    pub measured_min_clearance_m: f32,
    pub measured_max_penetration_m: f32,
    pub max_pivot_drift_m: f32,
    pub max_weight_sum_error: f32,
    pub max_soft_weight_step: f32,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub min_cuff_thickness_m: Option<f32>,
    pub protected_regions_intact: bool,
    pub inter_layer_collisions: u32,
    pub evaluated_poses: Vec<String>,
    pub accommodation_used_id: Option<String>,
    pub violations: Vec<FitViolation>,
    pub passed: bool,
}

/// Per-garment mount plan inside `PreparedLoadout`.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct PreparedGarmentMount {
    pub item_instance_id: String,
    pub garment_id: String,
    pub host_slot: HostSlot,
    pub mount_slots: Vec<MountSlot>,
    pub layer: ShellLayer,
    pub opt_tier: OptTier,
    pub shell_offset_meters: f32,
    pub bone_bindings: BTreeMap<String, f32>,
    pub active_cloth_zones: Vec<String>,
    pub fit_report: FitReport,
}

/// First-person perspective synchronization payload derived from `PreparedLoadout`.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct FirstPersonSyncPlan {
    pub torso_item_id: Option<String>,
    pub cloak_item_id: Option<String>,
    pub bracer_item_id: Option<String>,
    pub glove_item_id: Option<String>,
    pub glove_style: GloveStyle,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub sleeve_primary_hex: Option<String>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub sleeve_trim_hex: Option<String>,
}

/// Validated, fit-checked loadout transaction plan ready for atomic commit & mounting.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct PreparedLoadout {
    pub schema_version: u32,
    pub command_id: String,
    pub actor_id: String,
    pub expected_revision: u64,
    pub target_revision: u64,
    pub transaction_state: EquipTransactionState,
    pub rig_version: String,
    pub rig_profile_id: String,
    pub active_garments: Vec<PreparedGarmentMount>,
    pub hidden_body_regions: BTreeSet<BodyMaskRegion>,
    pub body_mask_ref_counts: BTreeMap<BodyMaskRegion, u32>,
    pub hair_state: HairCoexistenceState,
    pub first_person_sync: FirstPersonSyncPlan,
    pub replaced_item_instance_ids: Vec<String>,
    pub fit_reports: Vec<FitReport>,
    pub all_fits_passed: bool,
}

/// Strict public multiplayer appearance replication payload (Section 19.3).
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct PublicAppearanceState {
    pub actor_public_id: String,
    pub appearance_revision: u64,
    pub appearance_recipe: AppearanceRecipeV2,
    pub visible_equipment_ids: BTreeMap<MountSlot, String>,
    pub dye_parameters: BTreeMap<String, String>,
    pub rig_version: String,
    pub catalog_version: String,
}

/// Twelve-field visible identity signature for regional NPC deduplication (Section 18.3).
#[derive(Debug, Clone, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct AppearanceSignature {
    pub race: String,
    pub face: String,
    pub hair: String,
    pub brow: String,
    pub beard: String,
    pub skin_palette: String,
    pub iris_palette: String,
    pub body_shape: String,
    pub outfit_silhouette: String,
    pub primary_dye: String,
    pub head_accessory: String,
    pub visible_marks: String,
}

/// Structured fail-closed contract validation errors for `character_v2`.
#[derive(Debug, Clone, PartialEq, Error)]
pub enum CharacterContractError {
    #[error("unsupported schemaVersion {found}; expected {expected}")]
    UnsupportedSchemaVersion { found: u32, expected: u32 },
    #[error("unsupported rigVersion '{found}'; expected '{expected}'")]
    UnsupportedRigVersion { found: String, expected: String },
    #[error("unsupported faceStyle '{found}'; expected 'sculpted_c3' or 'planar_noir'")]
    InvalidFaceStyle { found: String },
    #[error("invalid slug identifier at '{path}': '{value}'")]
    InvalidSlug { path: String, value: String },
    #[error("invalid #rrggbb hex color at '{path}': '{value}'")]
    InvalidHexColor { path: String, value: String },
    #[error("forbidden text hygiene character (emoji or spaced middle dot) at '{path}'")]
    ForbiddenTextHygiene { path: String },
    #[error("value at '{path}' out of range: {value} not in [{min}, {max}]")]
    OutOfRange {
        path: String,
        value: f64,
        min: f64,
        max: f64,
    },
    #[error("heightScale {height_scale} disagrees with bodyProfile.heightPermille {height_permille}")]
    InconsistentHeightScale {
        height_scale: f32,
        height_permille: u16,
    },
    #[error("unknown canonical palette channel '{channel}'")]
    UnknownPaletteChannel { channel: String },
    #[error("unknown extension anchor '{anchor}' at '{path}'")]
    UnknownExtensionAnchor { path: String, anchor: String },
    #[error("garment entryId '{entry_id}' does not match id '{id}'")]
    MismatchedEntryId { id: String, entry_id: String },
    #[error("mountSlot '{mount_slot}' is not legal for hostSlot '{host_slot}'")]
    IncompatibleHostMountSlot {
        host_slot: String,
        mount_slot: String,
    },
    #[error("misfiled Wave-8B hairstyle '{garment_id}' must mount to 'hair' slot, not '{mount_slot}'")]
    MisfiledHairNotRoutedToHairSlot {
        garment_id: String,
        mount_slot: String,
    },
    #[error("empty required collection at '{path}'")]
    EmptyCollection { path: String },
    #[error("duplicate entry '{value}' in '{path}'")]
    DuplicateEntry { path: String, value: String },
    #[error("unknown canonical bone '{bone}' at '{path}'")]
    UnknownBone { path: String, bone: String },
    #[error("unknown canonical socket '{socket}' at '{path}'")]
    UnknownSocket { path: String, socket: String },
    #[error("protected bodyMask region '{region}' cannot appear in coverageMask")]
    ForbiddenProtectedRegionCull { region: String },
    #[error("shell clearance {clearance_m}m at '{path}' outside layer {layer} band ({min_m}..={max_m}m)")]
    ClearanceOutOfLayerBand {
        path: String,
        layer: u8,
        clearance_m: f32,
        min_m: f32,
        max_m: f32,
    },
    #[error("optTier '{opt_tier}' missing required split skirt bone '{bone}'")]
    MissingSplitSkirtBone { opt_tier: String, bone: String },
    #[error("optTier '{opt_tier}' requires at least one XPBD clothPart")]
    MissingRequiredClothParts { opt_tier: String },
    #[error("boolean flag '{flag}' contradicts optTier '{opt_tier}'")]
    InconsistentOptTierFlag { opt_tier: String, flag: String },
    #[error("invalid cloth panel '{panel_id}': {reason}")]
    InvalidClothPanel { panel_id: String, reason: String },
    #[error("invalid garment semantic material '{material_id}' at '{path}'")]
    InvalidSemanticMaterial { path: String, material_id: String },
    #[error("actorId mismatch: loadout '{loadout_actor}' != recipe '{recipe_actor}'")]
    ActorIdMismatch {
        loadout_actor: String,
        recipe_actor: String,
    },
    #[error("equipped item '{garment_id}' stored in layer {bucket_layer} but declares layer {item_layer}")]
    LayerPlacementMismatch {
        garment_id: String,
        bucket_layer: u8,
        item_layer: u8,
    },
    #[error("conflicting mutually exclusive headwear crown slots equipped simultaneously")]
    ConflictingHeadwearSlots,
    #[error("loadout hairState.activeHairstyleId '{loadout_hair}' diverged from recipe.hairstyleId '{recipe_hair}'")]
    HairstyleMutationViolation {
        loadout_hair: String,
        recipe_hair: String,
    },
    #[error("fit report for '{garment_id}' marked passed=true despite failing invariant: {reason}")]
    InvalidPassingFitReport { garment_id: String, reason: String },
    #[error("non-monotonic concentric shell offset between layer {lower_layer} ({lower_m}m) and layer {upper_layer} ({upper_m}m)")]
    NonMonotonicLayerOffsets {
        lower_layer: u8,
        lower_m: f32,
        upper_layer: u8,
        upper_m: f32,
    },
}
