//! Deterministic appearance seed derivation, isolated per-domain PRNG streams,
//! bundled character palette / cultural wardrobe / rig-profile catalogs,
//! player creator `AppearanceDraft` workflow, visible `AppearanceSignature`
//! extraction, and persistent NPC identity storage (WP-AC14, Astra §17–18).

use std::collections::{BTreeMap, BTreeSet};

use serde::{Deserialize, Serialize};
use thiserror::Error;

use crate::rng::compute_deterministic_hash128;

use super::types::{
    AppearanceRecipeV2, AppearanceSignature, BodyArchetypeV2, BodyProfileRecipe,
    CharacterContractError, EquipmentLoadout, EyePupilStyle, HostSlot, MAX_SAFE_SEED_INTEGER,
    MountSlot, PublicAppearanceState, ShellLayer, SurfaceMarkKind, SurfaceMarkSpec,
    CANONICAL_RIG_VERSION_V2, FACE_STYLE_ALLOWLIST_2,
};
use super::{
    contains_forbidden_text_hygiene, is_valid_hex_color, is_valid_slug,
    resolve_effective_mount_slots, validate_appearance_recipe,
};

/// Default monotonic appearance generator version protecting saved worlds from retroactive rerolls.
pub const DEFAULT_APPEARANCE_GENERATOR_VERSION: u32 = 1;

/// Bundled `data/characters/rig_profiles.json`.
pub const BUNDLED_RIG_PROFILES_JSON: &str =
    include_str!("../../../../data/characters/rig_profiles.json");
/// Bundled `data/characters/palette_sets.json`.
pub const BUNDLED_PALETTE_SETS_JSON: &str =
    include_str!("../../../../data/characters/palette_sets.json");
/// Bundled `data/characters/cultural_wardrobes.json`.
pub const BUNDLED_CULTURAL_WARDROBES_JSON: &str =
    include_str!("../../../../data/characters/cultural_wardrobes.json");

/// Errors produced during appearance seed derivation, catalog loading, or validation.
#[derive(Debug, Clone, PartialEq, Eq, Error)]
pub enum AppearanceError {
    #[error("{0} must be a non-empty string")]
    EmptyIdentifier(&'static str),
    #[error("appearance generator version must be >= 1, got {0}")]
    InvalidGeneratorVersion(u32),
    #[error("failed to parse bundled or custom JSON catalog '{catalog}': {message}")]
    CatalogParse { catalog: String, message: String },
    #[error("invalid catalog data in '{catalog}' at '{path}': {reason}")]
    CatalogValidation {
        catalog: String,
        path: String,
        reason: String,
    },
    #[error("unknown playable raceId '{0}'")]
    UnknownRace(String),
    #[error("unknown outfitId '{0}'")]
    UnknownOutfit(String),
    #[error("unknown regional dye palette '{0}'")]
    UnknownDyePalette(String),
    #[error("unknown facePresetId '{0}'")]
    UnknownFacePreset(String),
    #[error("unknown faceStyle '{0}'")]
    UnknownFaceStyle(String),
    #[error("unknown eyeShapeId '{0}'")]
    UnknownEyeShape(String),
    #[error("unknown noseStyleId '{0}'")]
    UnknownNoseStyle(String),
    #[error("unknown mouthStyleId '{0}'")]
    UnknownMouthStyle(String),
    #[error("unknown hairstyleId '{0}'")]
    UnknownHairstyle(String),
    #[error("unknown beardId '{0}'")]
    UnknownBeard(String),
    #[error("unknown tattooScarId '{0}'")]
    UnknownTattooScar(String),
    #[error("unknown faceAccessoryId '{0}'")]
    UnknownFaceAccessory(String),
    #[error("unknown earHornAttachmentId '{0}'")]
    UnknownEarHornAttachment(String),
}

/// Frozen 8-axis face preset allowlist (6 existing + 2 coastal/noble presets = 8 total).
pub const FACE_PRESET_ALLOWLIST_8: [&str; 8] = [
    "steppe_heroic_01",
    "steppe_face_02",
    "heartland_oval_03",
    "nordic_square_04",
    "elven_refined_05",
    "hearth_broad_06",
    "coastal_angular_07",
    "noble_chiseled_08",
];

/// Expanded Wave 5B-1 face preset allowlist (8 legacy + 4 new archetypes = 12 total).
pub const FACE_PRESET_ALLOWLIST_12: [&str; 12] = [
    "steppe_heroic_01",
    "steppe_face_02",
    "heartland_oval_03",
    "nordic_square_04",
    "elven_refined_05",
    "hearth_broad_06",
    "coastal_angular_07",
    "noble_chiseled_08",
    "veteran_weathered_09",
    "noble_aquiline_10",
    "rugged_frontier_11",
    "ethereal_serene_12",
];

/// Frozen 8-axis eye shape allowlist (6 total, default `almond_neutral_01`).
pub const EYE_SHAPE_ALLOWLIST_6: [&str; 6] = [
    "almond_neutral_01",
    "phoenix_upturned_02",
    "deep_hooded_03",
    "wide_bright_04",
    "narrow_hawk_05",
    "soft_droop_06",
];

/// Frozen 8-axis nose style allowlist (6 total, default `straight_classic_01`).
pub const NOSE_STYLE_ALLOWLIST_6: [&str; 6] = [
    "straight_classic_01",
    "aquiline_bridge_02",
    "broad_hearth_03",
    "upturned_button_04",
    "long_refined_05",
    "veteran_ridge_06",
];

/// Frozen 8-axis mouth style allowlist (6 total, default `balanced_neutral_01`).
pub const MOUTH_STYLE_ALLOWLIST_6: [&str; 6] = [
    "balanced_neutral_01",
    "full_warm_02",
    "firm_stern_03",
    "slight_smirk_04",
    "fanged_orcish_05",
    "delicate_bow_06",
];

/// Frozen 8-axis hairstyle allowlist (7 existing + 2 ranger/braided_crown presets = 9 total).
pub const HAIRSTYLE_ALLOWLIST_9: [&str; 9] = [
    "steppe_braid_03",
    "short_crop_01",
    "high_ponytail_02",
    "shoulder_waves_04",
    "topknot_bun_05",
    "twin_braids_06",
    "shaved_close_07",
    "ranger_swept_08",
    "braided_crown_09",
];

/// Expanded Wave 1D hairstyle allowlist (9 legacy + 6 worldview presets = 15 total).
pub const HAIRSTYLE_ALLOWLIST_15: [&str; 15] = [
    "steppe_braid_03",
    "short_crop_01",
    "high_ponytail_02",
    "shoulder_waves_04",
    "topknot_bun_05",
    "twin_braids_06",
    "shaved_close_07",
    "ranger_swept_08",
    "braided_crown_09",
    "coiled_afro_10",
    "noble_ringlets_11",
    "asymmetric_undercut_12",
    "orc_bone_topknot_13",
    "drow_silver_braids_14",
    "elder_receding_15",
];

/// Expanded Wave 1D eyebrow allowlist (5 legacy + 3 sage/scar/elven presets = 8 total).
pub const EYEBROW_ALLOWLIST_8: [&str; 8] = [
    "straight_02",
    "arched_refined_01",
    "thick_veteran_03",
    "stern_angled_04",
    "soft_slender_05",
    "bushy_sage_06",
    "scar_split_07",
    "sharp_elven_08",
];

/// Frozen 8-axis beard allowlist (5 existing + 3 chin_curtain/sea_captain/mutton_chops = 8 total + None).
pub const BEARD_ALLOWLIST_8: [&str; 8] = [
    "short_trimmed_01",
    "steppe_mustache_goatee_02",
    "full_ranger_03",
    "dwarf_braided_beard_01",
    "stubble_shadow_04",
    "chin_curtain_05",
    "sea_captain_fork_06",
    "mutton_chops_07",
];

/// Expanded Wave 1D beard allowlist (8 legacy + 4 dwarf/sage/noble/alpine presets = 12 total + None).
pub const BEARD_ALLOWLIST_12: [&str; 12] = [
    "short_trimmed_01",
    "steppe_mustache_goatee_02",
    "full_ranger_03",
    "dwarf_braided_beard_01",
    "stubble_shadow_04",
    "chin_curtain_05",
    "sea_captain_fork_06",
    "mutton_chops_07",
    "dwarf_twin_braids_08",
    "sage_long_beard_09",
    "noble_vandyke_10",
    "alpine_hermit_11",
];

/// Frozen 8-axis tattoo/scar allowlist (6 existing + 2 nose_bridge/rune_temple = 8 total + None).
pub const TATTOO_SCAR_ALLOWLIST_8: [&str; 8] = [
    "scar_left_cheek_02",
    "scar_brow_slash_01",
    "tattoo_steppe_chevron_01",
    "tattoo_sun_forehead_01",
    "paint_hunt_stripes_01",
    "freckle_bridge_01",
    "scar_nose_bridge_03",
    "tattoo_rune_temple_02",
];

/// Expanded Wave 1D somatic/facial mark allowlist (8 legacy + 6 worldview marks = 14 total + None).
pub const TATTOO_SCAR_ALLOWLIST_14: [&str; 14] = [
    "scar_left_cheek_02",
    "scar_brow_slash_01",
    "tattoo_steppe_chevron_01",
    "tattoo_sun_forehead_01",
    "paint_hunt_stripes_01",
    "freckle_bridge_01",
    "scar_nose_bridge_03",
    "tattoo_rune_temple_02",
    "mark_goliath_lithic_bands_01",
    "mark_forge_burn_scar_01",
    "mark_frostbite_blush_01",
    "mark_druid_vine_tattoo_01",
    "mark_drow_house_sigil_01",
    "mark_astral_starchart_01",
];

/// Frozen 8-axis facial accessory allowlist (4 total + None).
pub const FACE_ACCESSORY_ALLOWLIST_4: [&str; 4] = [
    "acc_monocle_brass_01",
    "acc_eyepatch_left_01",
    "acc_tinker_goggles_01",
    "acc_forehead_chain_01",
];

/// Expanded Wave 1D facial accessory allowlist (4 legacy + 2 halfmask/spectacles = 6 total + None).
pub const FACE_ACCESSORY_ALLOWLIST_6: [&str; 6] = [
    "acc_monocle_brass_01",
    "acc_eyepatch_left_01",
    "acc_tinker_goggles_01",
    "acc_forehead_chain_01",
    "acc_iron_halfmask_01",
    "acc_scholar_spectacles_01",
];

/// Frozen 8-axis ear/horn/species crown attachment allowlist (8 existing + 4 W6 attachments = 12 total + None).
pub const EAR_HORN_ATTACHMENT_ALLOWLIST_12: [&str; 12] = [
    "human_default",
    "elf_pointed_01",
    "dwarf_sturdy_01",
    "orc_tusk_ear_01",
    "tiefling_swept_horns_01",
    "draconic_crest_horns_01",
    "beastkin_cat_ear_01",
    "beastkin_fox_ear_01",
    "aasimar_halo_01",
    "dragonborn_crest_horns_02",
    "bladekin_fin_ears_01",
    "myconid_spore_cap_01",
];

/// Fail-closed validation of all 8 character customization axes against the frozen allowlists.
/// Omitted optional axes (`eye_shape_id`, `nose_style_id`, `mouth_style_id`) resolve seamlessly
/// to their canonical defaults for legacy v1/v2 recipes.
pub fn validate_eight_axis_appearance(recipe: &AppearanceRecipeV2) -> Result<(), AppearanceError> {
    if !FACE_PRESET_ALLOWLIST_12.contains(&recipe.face_preset_id.as_str()) {
        return Err(AppearanceError::UnknownFacePreset(
            recipe.face_preset_id.clone(),
        ));
    }
    if !FACE_STYLE_ALLOWLIST_2.contains(&recipe.face_style.as_str()) {
        return Err(AppearanceError::UnknownFaceStyle(recipe.face_style.clone()));
    }
    let eye = recipe.effective_eye_shape_id();
    if !EYE_SHAPE_ALLOWLIST_6.contains(&eye) {
        return Err(AppearanceError::UnknownEyeShape(eye.to_string()));
    }
    let nose = recipe.effective_nose_style_id();
    if !NOSE_STYLE_ALLOWLIST_6.contains(&nose) {
        return Err(AppearanceError::UnknownNoseStyle(nose.to_string()));
    }
    let mouth = recipe.effective_mouth_style_id();
    if !MOUTH_STYLE_ALLOWLIST_6.contains(&mouth) {
        return Err(AppearanceError::UnknownMouthStyle(mouth.to_string()));
    }
    if !HAIRSTYLE_ALLOWLIST_15.contains(&recipe.hairstyle_id.as_str()) {
        return Err(AppearanceError::UnknownHairstyle(
            recipe.hairstyle_id.clone(),
        ));
    }
    if let Some(beard) = &recipe.beard_id {
        if !BEARD_ALLOWLIST_12.contains(&beard.as_str()) {
            return Err(AppearanceError::UnknownBeard(beard.clone()));
        }
    }
    if let Some(mark) = &recipe.tattoo_scar_id {
        if !TATTOO_SCAR_ALLOWLIST_14.contains(&mark.as_str()) {
            return Err(AppearanceError::UnknownTattooScar(mark.clone()));
        }
    }
    if let Some(acc) = &recipe.face_accessory_id {
        if !FACE_ACCESSORY_ALLOWLIST_6.contains(&acc.as_str()) {
            return Err(AppearanceError::UnknownFaceAccessory(acc.clone()));
        }
    }
    if let Some(att) = &recipe.ear_horn_attachment_id {
        if !EAR_HORN_ATTACHMENT_ALLOWLIST_12.contains(&att.as_str()) {
            return Err(AppearanceError::UnknownEarHornAttachment(att.clone()));
        }
    }
    Ok(())
}

/// Six orthogonal per-NPC appearance domain seeds derived purely from
/// `(world_seed, stable_npc_id, generator_version)` without touching legacy world RNG.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct AppearanceDomainSeeds {
    /// 53-bit safe master seed matching `AppearanceRecipeV2::cultural_wardrobe_seed` range.
    pub appearance_seed: u64,
    /// Full 128-bit canonical hex digest of `(world_seed, stable_npc_id, generator_version)`.
    pub appearance_digest: String,
    pub face_seed: u64,
    pub body_seed: u64,
    pub hair_seed: u64,
    pub palette_seed: u64,
    pub wardrobe_seed: u64,
    pub accessory_seed: u64,
    pub generator_version: u32,
}

fn digest_to_safe_u64(digest_hex: &str) -> u64 {
    let hi = u64::from_str_radix(&digest_hex[0..16], 16).unwrap_or(0);
    let lo = u64::from_str_radix(&digest_hex[16..32], 16).unwrap_or(0);
    (hi ^ lo.rotate_left(17)) & MAX_SAFE_SEED_INTEGER
}

fn digest_to_full_u64(digest_hex: &str) -> u64 {
    let hi = u64::from_str_radix(&digest_hex[0..16], 16).unwrap_or(0);
    let lo = u64::from_str_radix(&digest_hex[16..32], 16).unwrap_or(0);
    hi ^ lo.rotate_left(29)
}

/// Derive a deterministic 53-bit safe appearance seed from `(world_seed, stable_npc_id)`
/// using `DEFAULT_APPEARANCE_GENERATOR_VERSION`, with ZERO mutation of legacy world RNG.
pub fn derive_appearance_seed(world_seed: &str, stable_npc_id: &str) -> u64 {
    let clean_ws = world_seed.trim();
    let clean_npc = stable_npc_id.trim();
    let key = format!(
        "cinder:appearance_seed:v{DEFAULT_APPEARANCE_GENERATOR_VERSION}|ws={clean_ws}|npc={clean_npc}"
    );
    let digest = compute_deterministic_hash128(&key);
    digest_to_safe_u64(&digest)
}

/// Versioned, fallible derivation of the 53-bit safe appearance master seed.
pub fn derive_appearance_seed_versioned(
    world_seed: &str,
    stable_npc_id: &str,
    generator_version: u32,
) -> Result<u64, AppearanceError> {
    Ok(derive_domain_seeds(world_seed, stable_npc_id, generator_version)?.appearance_seed)
}

/// Derive the master appearance seed and all 6 isolated domain sub-seeds:
/// `faceSeed`, `bodySeed`, `hairSeed`, `paletteSeed`, `wardrobeSeed`, `accessorySeed`.
pub fn derive_domain_seeds(
    world_seed: &str,
    stable_npc_id: &str,
    generator_version: u32,
) -> Result<AppearanceDomainSeeds, AppearanceError> {
    let clean_ws = world_seed.trim();
    if clean_ws.is_empty() {
        return Err(AppearanceError::EmptyIdentifier("world_seed"));
    }
    let clean_npc = stable_npc_id.trim();
    if clean_npc.is_empty() {
        return Err(AppearanceError::EmptyIdentifier("stable_npc_id"));
    }
    if generator_version < 1 {
        return Err(AppearanceError::InvalidGeneratorVersion(generator_version));
    }

    let master_key =
        format!("cinder:appearance_seed:v{generator_version}|ws={clean_ws}|npc={clean_npc}");
    let appearance_digest = compute_deterministic_hash128(&master_key);
    let appearance_seed = digest_to_safe_u64(&appearance_digest);

    let sub = |domain: &str| -> u64 {
        let d = compute_deterministic_hash128(&format!(
            "cinder:appearance_domain:v{generator_version}|master={appearance_digest}|domain={domain}"
        ));
        digest_to_safe_u64(&d)
    };

    let face_seed = sub("face");
    let body_seed = sub("body");
    let hair_seed = sub("hair");
    let palette_seed = sub("palette");
    let wardrobe_seed = sub("wardrobe");
    let accessory_seed = sub("accessory");

    Ok(AppearanceDomainSeeds {
        appearance_seed,
        appearance_digest,
        face_seed,
        body_seed,
        hair_seed,
        palette_seed,
        wardrobe_seed,
        accessory_seed,
        generator_version,
    })
}

/// Deterministically derive candidate-indexed domain sub-seeds for anti-clone deduplication.
/// `candidate_index == 0` returns the canonical base domain seeds unchanged.
pub fn derive_candidate_domain_seeds(
    base: &AppearanceDomainSeeds,
    candidate_index: u32,
) -> AppearanceDomainSeeds {
    if candidate_index == 0 {
        return base.clone();
    }
    let fork = |domain: &str, domain_seed: u64| -> u64 {
        let d = compute_deterministic_hash128(&format!(
            "cinder:appearance_candidate:v{}|master={}|domain={domain}|seed={domain_seed}|cand={candidate_index}",
            base.generator_version, base.appearance_digest
        ));
        digest_to_safe_u64(&d)
    };
    let cand_digest = compute_deterministic_hash128(&format!(
        "cinder:appearance_candidate_master:v{}|master={}|cand={candidate_index}",
        base.generator_version, base.appearance_digest
    ));

    AppearanceDomainSeeds {
        appearance_seed: digest_to_safe_u64(&cand_digest),
        appearance_digest: cand_digest,
        face_seed: fork("face", base.face_seed),
        body_seed: fork("body", base.body_seed),
        hair_seed: fork("hair", base.hair_seed),
        palette_seed: fork("palette", base.palette_seed),
        wardrobe_seed: fork("wardrobe", base.wardrobe_seed),
        accessory_seed: fork("accessory", base.accessory_seed),
        generator_version: base.generator_version,
    }
}

/// Pure integer SplitMix64 PRNG strictly isolated to appearance generation.
/// Uses zero floating-point sampling to guarantee identical selection across platforms.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct IsolatedAppearanceRng {
    state: u64,
}

impl IsolatedAppearanceRng {
    const GAMMA: u64 = 0x9E37_79B9_7F4A_7C15;

    pub fn from_seed(seed: u64) -> Self {
        Self {
            state: seed ^ 0xA5A5_5A5A_1357_9BDF,
        }
    }

    pub fn from_tag(seed: u64, tag: &str) -> Self {
        let d = compute_deterministic_hash128(&format!("cinder:apr_rng|{seed}|{tag}"));
        Self::from_seed(digest_to_full_u64(&d))
    }

    pub fn next_u64(&mut self) -> u64 {
        self.state = self.state.wrapping_add(Self::GAMMA);
        let mut z = self.state;
        z = (z ^ (z >> 30)).wrapping_mul(0xBF58_476D_1CE4_E5B9);
        z = (z ^ (z >> 27)).wrapping_mul(0x94D0_49BB_1331_11EB);
        z ^ (z >> 31)
    }

    /// Unbiased uniform integer in `[0, bound)` using integer rejection sampling.
    pub fn next_u64_bounded(&mut self, bound: u64) -> u64 {
        if bound <= 1 {
            return 0;
        }
        let zone = u64::MAX - (u64::MAX % bound);
        loop {
            let sample = self.next_u64();
            if sample < zone {
                return sample % bound;
            }
        }
    }

    /// Unbiased uniform integer in `[0, bound)` for wide integer weights (`u128`).
    pub fn next_u128_bounded(&mut self, bound: u128) -> u128 {
        if bound <= 1 {
            return 0;
        }
        let zone = u128::MAX - (u128::MAX % bound);
        loop {
            let hi = u128::from(self.next_u64());
            let lo = u128::from(self.next_u64());
            let sample = (hi << 64) | lo;
            if sample < zone {
                return sample % bound;
            }
        }
    }

    /// Inclusive uniform `u16` in `[lo, hi_inclusive]`.
    pub fn next_range_u16(&mut self, lo: u16, hi_inclusive: u16) -> u16 {
        if hi_inclusive <= lo {
            return lo;
        }
        let span = u64::from(hi_inclusive - lo) + 1;
        lo + (self.next_u64_bounded(span) as u16)
    }

    /// Deterministic integer-only weighted selection over non-negative `u128` weights.
    pub fn pick_weighted_index(&mut self, weights: &[u128]) -> Option<usize> {
        let total: u128 = weights.iter().copied().fold(0u128, u128::saturating_add);
        if total == 0 {
            return None;
        }
        let target = self.next_u128_bounded(total);
        let mut cumulative: u128 = 0;
        for (idx, &w) in weights.iter().enumerate() {
            if w == 0 {
                continue;
            }
            cumulative = cumulative.saturating_add(w);
            if target < cumulative {
                return Some(idx);
            }
        }
        weights.iter().rposition(|&w| w > 0)
    }
}

/// Uniform policy governing how tightly a role shares clothing silhouettes (Astra §18.2–18.3).
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum UniformPolicy {
    None,
    Partial,
    Uniform,
}

impl Default for UniformPolicy {
    fn default() -> Self {
        Self::None
    }
}

/// Climate environment tag affecting garment weighting (`W_climate`).
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum ClimateTag {
    Temperate,
    Cold,
    Arid,
    Maritime,
    Steppe,
    Subterranean,
}

impl Default for ClimateTag {
    fn default() -> Self {
        Self::Temperate
    }
}

impl ClimateTag {
    pub fn as_str(self) -> &'static str {
        match self {
            Self::Temperate => "temperate",
            Self::Cold => "cold",
            Self::Arid => "arid",
            Self::Maritime => "maritime",
            Self::Steppe => "steppe",
            Self::Subterranean => "subterranean",
        }
    }
}

/// Social/economic tier affecting garment weighting (`W_wealth`).
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum WealthTier {
    Humble,
    Common,
    Prosperous,
    Noble,
}

impl Default for WealthTier {
    fn default() -> Self {
        Self::Common
    }
}

impl WealthTier {
    pub fn as_str(self) -> &'static str {
        match self {
            Self::Humble => "humble",
            Self::Common => "common",
            Self::Prosperous => "prosperous",
            Self::Noble => "noble",
        }
    }

    pub fn rank(self) -> i32 {
        match self {
            Self::Humble => 0,
            Self::Common => 1,
            Self::Prosperous => 2,
            Self::Noble => 3,
        }
    }
}

/// Outfit rarity tier affecting integer multiplier (`W_rarity`).
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum OutfitRarity {
    Common,
    Uncommon,
    Rare,
}

impl OutfitRarity {
    pub fn integer_weight_multiplier(self) -> u128 {
        match self {
            Self::Common => 100,
            Self::Uncommon => 60,
            Self::Rare => 25,
        }
    }
}

/// Playable race physical reference dimensions from `data/characters/rig_profiles.json`.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ReferenceBodyMeters {
    pub stature: f32,
    pub shoulder_width: f32,
    pub chest_depth: f32,
    pub waist_width: f32,
    pub hip_width: f32,
    pub arm_length: f32,
    pub leg_length: f32,
    pub head_scale: f32,
    pub foot_plane_y: f32,
}

/// Single playable race entry from `data/characters/rig_profiles.json`.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct PlayableRaceRigSpec {
    pub race_id: String,
    pub rig_profile_id: String,
    pub parent_race_id: String,
    pub size_tier: String,
    pub default_archetype: BodyArchetypeV2,
    pub allowed_archetypes: Vec<BodyArchetypeV2>,
    pub height_permille_range: [u16; 2],
    pub shoulder_permille_range: [u16; 2],
    pub waist_permille_range: [u16; 2],
    pub muscle_permille_range: [u16; 2],
    pub reference_body_m: ReferenceBodyMeters,
    pub default_eye_pupil_style: EyePupilStyle,
    #[serde(default)]
    pub anatomical_traits: Vec<String>,
    #[serde(default)]
    pub required_accommodations: Vec<String>,
    pub modular_baseline: String,
}

/// Subset of `data/characters/rig_profiles.json` needed for appearance and stature generation.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct RigProfilesCatalog {
    pub schema_version: u32,
    pub rig_version: String,
    pub playable_races: Vec<PlayableRaceRigSpec>,
}

impl RigProfilesCatalog {
    pub fn bundled() -> Result<Self, AppearanceError> {
        Self::from_json_str(BUNDLED_RIG_PROFILES_JSON)
    }

    pub fn from_json_str(json: &str) -> Result<Self, AppearanceError> {
        serde_json::from_str(json).map_err(|err| AppearanceError::CatalogParse {
            catalog: "rig_profiles.json".to_string(),
            message: err.to_string(),
        })
    }

    pub fn find_race(&self, race_id: &str) -> Option<&PlayableRaceRigSpec> {
        self.playable_races.iter().find(|r| r.race_id == race_id)
    }
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SkinPaletteEntry {
    pub id: String,
    pub skin_base: String,
    pub skin_warm: String,
    pub skin_shadow: String,
    #[serde(default)]
    pub allowed_parent_races: Vec<String>,
    #[serde(default)]
    pub allowed_race_ids: Vec<String>,
    pub weight: u64,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct HairPaletteEntry {
    pub id: String,
    pub hair_base: String,
    pub hair_highlight: String,
    pub brow_color: String,
    pub beard_color: String,
    #[serde(default)]
    pub allowed_parent_races: Vec<String>,
    #[serde(default)]
    pub allowed_race_ids: Vec<String>,
    pub weight: u64,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct EyeIrisPaletteEntry {
    pub id: String,
    pub iris_dark: String,
    pub iris_bright: String,
    #[serde(default)]
    pub allowed_parent_races: Vec<String>,
    #[serde(default)]
    pub allowed_race_ids: Vec<String>,
    pub weight: u64,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct BrowPaletteEntry {
    pub id: String,
    pub color_hex: Option<String>,
    pub weight: u64,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct MarkPaletteEntry {
    pub id: String,
    pub kind: SurfaceMarkKind,
    pub color_hex: String,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct RegionalDyePalette {
    pub id: String,
    #[serde(default)]
    pub region_tags: Vec<String>,
    pub fabric_primary: String,
    pub fabric_trim: String,
    pub leather: String,
    pub metal: String,
    pub weight: u64,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct FacePresetEntry {
    pub id: String,
    #[serde(default)]
    pub allowed_parent_races: Vec<String>,
    pub weight: u64,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct HairstylePresetEntry {
    pub id: String,
    #[serde(default)]
    pub culture_tags: Vec<String>,
    pub weight: u64,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct EyebrowPresetEntry {
    pub id: String,
    pub weight: u64,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct BeardPresetEntry {
    pub id: Option<String>,
    #[serde(default)]
    pub allowed_parent_races: Vec<String>,
    pub weight: u64,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SurfaceMarkPresetEntry {
    pub id: Option<String>,
    pub kind: SurfaceMarkKind,
    pub anchor: String,
    pub color_id: String,
    pub weight: u64,
}

/// Curated palette and modular Rev C3 facial preset catalog (`data/characters/palette_sets.json`).
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct PaletteSetsCatalog {
    pub schema_version: u32,
    pub catalog_version: String,
    #[serde(default)]
    pub description: String,
    #[serde(default)]
    pub skin_palettes: Vec<SkinPaletteEntry>,
    #[serde(default)]
    pub hair_palettes: Vec<HairPaletteEntry>,
    #[serde(default)]
    pub eye_iris_palettes: Vec<EyeIrisPaletteEntry>,
    #[serde(default)]
    pub brow_palettes: Vec<BrowPaletteEntry>,
    #[serde(default)]
    pub mark_palettes: Vec<MarkPaletteEntry>,
    #[serde(default)]
    pub regional_dye_palettes: Vec<RegionalDyePalette>,
    #[serde(default)]
    pub face_presets: Vec<FacePresetEntry>,
    #[serde(default)]
    pub hairstyles: Vec<HairstylePresetEntry>,
    #[serde(default)]
    pub eyebrows: Vec<EyebrowPresetEntry>,
    #[serde(default)]
    pub beards: Vec<BeardPresetEntry>,
    #[serde(default)]
    pub surface_marks: Vec<SurfaceMarkPresetEntry>,
}

impl PaletteSetsCatalog {
    pub fn bundled() -> Result<Self, AppearanceError> {
        Self::from_json_str(BUNDLED_PALETTE_SETS_JSON)
    }

    pub fn from_json_str(json: &str) -> Result<Self, AppearanceError> {
        serde_json::from_str(json).map_err(|err| AppearanceError::CatalogParse {
            catalog: "palette_sets.json".to_string(),
            message: err.to_string(),
        })
    }

    pub fn find_dye_palette(&self, id: &str) -> Option<&RegionalDyePalette> {
        self.regional_dye_palettes.iter().find(|p| p.id == id)
    }

    pub fn find_mark_palette(&self, id: &str) -> Option<&MarkPaletteEntry> {
        self.mark_palettes.iter().find(|m| m.id == id)
    }

    pub fn validate(&self) -> Result<(), AppearanceError> {
        let cat = "palette_sets.json";
        if contains_forbidden_text_hygiene(&self.description) {
            return Err(AppearanceError::CatalogValidation {
                catalog: cat.to_string(),
                path: "description".to_string(),
                reason: "contains forbidden emoji or spaced middle dot".to_string(),
            });
        }
        for s in &self.skin_palettes {
            check_catalog_slug(cat, "skinPalettes.id", &s.id)?;
            check_catalog_hex(cat, "skinPalettes.skinBase", &s.skin_base)?;
            check_catalog_hex(cat, "skinPalettes.skinWarm", &s.skin_warm)?;
            check_catalog_hex(cat, "skinPalettes.skinShadow", &s.skin_shadow)?;
        }
        for h in &self.hair_palettes {
            check_catalog_slug(cat, "hairPalettes.id", &h.id)?;
            check_catalog_hex(cat, "hairPalettes.hairBase", &h.hair_base)?;
            check_catalog_hex(cat, "hairPalettes.hairHighlight", &h.hair_highlight)?;
            check_catalog_hex(cat, "hairPalettes.browColor", &h.brow_color)?;
            check_catalog_hex(cat, "hairPalettes.beardColor", &h.beard_color)?;
        }
        for i in &self.eye_iris_palettes {
            check_catalog_slug(cat, "eyeIrisPalettes.id", &i.id)?;
            check_catalog_hex(cat, "eyeIrisPalettes.irisDark", &i.iris_dark)?;
            check_catalog_hex(cat, "eyeIrisPalettes.irisBright", &i.iris_bright)?;
        }
        for b in &self.brow_palettes {
            check_catalog_slug(cat, "browPalettes.id", &b.id)?;
            if let Some(hex) = &b.color_hex {
                check_catalog_hex(cat, "browPalettes.colorHex", hex)?;
            }
        }
        for m in &self.mark_palettes {
            check_catalog_slug(cat, "markPalettes.id", &m.id)?;
            check_catalog_hex(cat, "markPalettes.colorHex", &m.color_hex)?;
        }
        for d in &self.regional_dye_palettes {
            check_catalog_slug(cat, "regionalDyePalettes.id", &d.id)?;
            check_catalog_hex(cat, "regionalDyePalettes.fabricPrimary", &d.fabric_primary)?;
            check_catalog_hex(cat, "regionalDyePalettes.fabricTrim", &d.fabric_trim)?;
            check_catalog_hex(cat, "regionalDyePalettes.leather", &d.leather)?;
            check_catalog_hex(cat, "regionalDyePalettes.metal", &d.metal)?;
        }
        for f in &self.face_presets {
            check_catalog_slug(cat, "facePresets.id", &f.id)?;
        }
        for hs in &self.hairstyles {
            check_catalog_slug(cat, "hairstyles.id", &hs.id)?;
        }
        for eb in &self.eyebrows {
            check_catalog_slug(cat, "eyebrows.id", &eb.id)?;
        }
        for bd in &self.beards {
            if let Some(id) = &bd.id {
                check_catalog_slug(cat, "beards.id", id)?;
            }
        }
        for mk in &self.surface_marks {
            if let Some(id) = &mk.id {
                check_catalog_slug(cat, "surfaceMarks.id", id)?;
            }
            check_catalog_slug(cat, "surfaceMarks.colorId", &mk.color_id)?;
        }
        Ok(())
    }
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct OutfitPieceSpec {
    pub garment_id: String,
    pub host_slot: HostSlot,
    pub mount_slots: Vec<MountSlot>,
    pub layer: ShellLayer,
    #[serde(default)]
    pub optional: bool,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct OutfitDefinition {
    pub id: String,
    pub silhouette_tag: String,
    #[serde(default)]
    pub culture_tags: Vec<String>,
    #[serde(default)]
    pub climate_tags: Vec<String>,
    #[serde(default)]
    pub wealth_tiers: Vec<WealthTier>,
    pub rarity: OutfitRarity,
    #[serde(default)]
    pub compatible_rig_profiles: Vec<String>,
    #[serde(default)]
    pub excluded_traits: Vec<String>,
    pub pieces: Vec<OutfitPieceSpec>,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct AccessoryOption {
    pub garment_id: Option<String>,
    pub host_slot: HostSlot,
    pub mount_slots: Vec<MountSlot>,
    pub layer: ShellLayer,
    pub weight: u64,
    #[serde(default)]
    pub excluded_traits: Vec<String>,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct RaceWeightEntry {
    pub race_id: String,
    pub weight: u64,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct OutfitWeightEntry {
    pub id: String,
    pub weight: u64,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CulturalPoolSpec {
    pub culture_id: String,
    pub faction_id: String,
    pub role: String,
    #[serde(default)]
    pub allowed_body_profiles: Vec<String>,
    #[serde(default)]
    pub race_weights: Vec<RaceWeightEntry>,
    #[serde(default)]
    pub uniform_policy: UniformPolicy,
    #[serde(default)]
    pub required_slots: Vec<String>,
    pub outfits: Vec<OutfitWeightEntry>,
    pub palette_sets: Vec<String>,
    #[serde(default)]
    pub headwear_pool: Option<String>,
    #[serde(default)]
    pub face_accessory_pool: Option<String>,
    #[serde(default = "default_true")]
    pub allow_accessory_variation: bool,
}

fn default_true() -> bool {
    true
}

/// Culturally weighted wardrobe catalog (`data/characters/cultural_wardrobes.json`).
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CulturalWardrobeCatalog {
    pub schema_version: u32,
    pub catalog_version: String,
    pub description: String,
    pub outfit_definitions: Vec<OutfitDefinition>,
    #[serde(default)]
    pub accessory_pools: BTreeMap<String, Vec<AccessoryOption>>,
    pub cultural_pools: Vec<CulturalPoolSpec>,
}

impl CulturalWardrobeCatalog {
    pub fn bundled() -> Result<Self, AppearanceError> {
        Self::from_json_str(BUNDLED_CULTURAL_WARDROBES_JSON)
    }

    pub fn from_json_str(json: &str) -> Result<Self, AppearanceError> {
        serde_json::from_str(json).map_err(|err| AppearanceError::CatalogParse {
            catalog: "cultural_wardrobes.json".to_string(),
            message: err.to_string(),
        })
    }

    pub fn find_outfit(&self, outfit_id: &str) -> Option<&OutfitDefinition> {
        self.outfit_definitions.iter().find(|o| o.id == outfit_id)
    }

    pub fn find_pool(&self, culture_id: &str, role: &str) -> Option<&CulturalPoolSpec> {
        self.cultural_pools
            .iter()
            .find(|p| p.culture_id == culture_id && p.role == role)
            .or_else(|| {
                self.cultural_pools
                    .iter()
                    .find(|p| p.faction_id == culture_id && p.role == role)
            })
    }

    pub fn validate(&self, palettes: &PaletteSetsCatalog) -> Result<(), AppearanceError> {
        let cat = "cultural_wardrobes.json";
        if contains_forbidden_text_hygiene(&self.description) {
            return Err(AppearanceError::CatalogValidation {
                catalog: cat.to_string(),
                path: "description".to_string(),
                reason: "contains forbidden emoji or spaced middle dot".to_string(),
            });
        }
        let mut outfit_ids = BTreeSet::new();
        for outfit in &self.outfit_definitions {
            check_catalog_slug(cat, "outfitDefinitions.id", &outfit.id)?;
            check_catalog_slug(cat, "outfitDefinitions.silhouetteTag", &outfit.silhouette_tag)?;
            if !outfit_ids.insert(outfit.id.as_str()) {
                return Err(AppearanceError::CatalogValidation {
                    catalog: cat.to_string(),
                    path: format!("outfitDefinitions.{}", outfit.id),
                    reason: "duplicate outfit id".to_string(),
                });
            }
            let mut occupied = BTreeSet::new();
            let mut crown_count = 0usize;
            for piece in &outfit.pieces {
                check_catalog_slug(cat, "outfitDefinitions.pieces.garmentId", &piece.garment_id)?;
                resolve_effective_mount_slots(&piece.garment_id, piece.host_slot, &piece.mount_slots)
                    .map_err(|err| AppearanceError::CatalogValidation {
                        catalog: cat.to_string(),
                        path: format!("outfitDefinitions.{}.{}", outfit.id, piece.garment_id),
                        reason: err.to_string(),
                    })?;
                if piece.mount_slots.iter().any(|m| m.is_headwear_crown_slot()) {
                    crown_count += 1;
                }
                for &slot in &piece.mount_slots {
                    if !occupied.insert((piece.layer, slot)) {
                        return Err(AppearanceError::CatalogValidation {
                            catalog: cat.to_string(),
                            path: format!("outfitDefinitions.{}.{}", outfit.id, piece.garment_id),
                            reason: format!(
                                "duplicate (layer={:?}, mountSlot={:?}) collision",
                                piece.layer, slot
                            ),
                        });
                    }
                }
            }
            if crown_count > 1 {
                return Err(AppearanceError::CatalogValidation {
                    catalog: cat.to_string(),
                    path: format!("outfitDefinitions.{}", outfit.id),
                    reason: "outfit contains multiple headwear crown pieces".to_string(),
                });
            }
        }
        for (pool_name, options) in &self.accessory_pools {
            check_catalog_slug(cat, "accessoryPools", pool_name)?;
            for opt in options {
                if let Some(gid) = &opt.garment_id {
                    check_catalog_slug(cat, "accessoryPools.garmentId", gid)?;
                    resolve_effective_mount_slots(gid, opt.host_slot, &opt.mount_slots).map_err(
                        |err| AppearanceError::CatalogValidation {
                            catalog: cat.to_string(),
                            path: format!("accessoryPools.{pool_name}.{gid}"),
                            reason: err.to_string(),
                        },
                    )?;
                }
            }
        }
        for pool in &self.cultural_pools {
            check_catalog_slug(cat, "culturalPools.cultureId", &pool.culture_id)?;
            check_catalog_slug(cat, "culturalPools.role", &pool.role)?;
            if pool.outfits.is_empty() {
                return Err(AppearanceError::CatalogValidation {
                    catalog: cat.to_string(),
                    path: format!("culturalPools.{}.{}", pool.culture_id, pool.role),
                    reason: "outfits must be non-empty".to_string(),
                });
            }
            for o in &pool.outfits {
                if !outfit_ids.contains(o.id.as_str()) {
                    return Err(AppearanceError::UnknownOutfit(o.id.clone()));
                }
            }
            for ps in &pool.palette_sets {
                if palettes.find_dye_palette(ps).is_none() {
                    return Err(AppearanceError::UnknownDyePalette(ps.clone()));
                }
            }
        }
        Ok(())
    }
}

/// Combined validated catalog bundle consumed by `NpcAppearanceGenerator`.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CharacterGenerationCatalog {
    pub rig_profiles: RigProfilesCatalog,
    pub palette_sets: PaletteSetsCatalog,
    pub cultural_wardrobes: CulturalWardrobeCatalog,
}

impl CharacterGenerationCatalog {
    pub fn bundled() -> Result<Self, AppearanceError> {
        let catalog = Self {
            rig_profiles: RigProfilesCatalog::bundled()?,
            palette_sets: PaletteSetsCatalog::bundled()?,
            cultural_wardrobes: CulturalWardrobeCatalog::bundled()?,
        };
        catalog.validate()?;
        Ok(catalog)
    }

    pub fn from_json_strs(
        rig_profiles_json: &str,
        palette_sets_json: &str,
        cultural_wardrobes_json: &str,
    ) -> Result<Self, AppearanceError> {
        let catalog = Self {
            rig_profiles: RigProfilesCatalog::from_json_str(rig_profiles_json)?,
            palette_sets: PaletteSetsCatalog::from_json_str(palette_sets_json)?,
            cultural_wardrobes: CulturalWardrobeCatalog::from_json_str(cultural_wardrobes_json)?,
        };
        catalog.validate()?;
        Ok(catalog)
    }

    pub fn validate(&self) -> Result<(), AppearanceError> {
        self.palette_sets.validate()?;
        self.cultural_wardrobes.validate(&self.palette_sets)?;
        Ok(())
    }
}

fn check_catalog_slug(catalog: &str, path: &str, value: &str) -> Result<(), AppearanceError> {
    if contains_forbidden_text_hygiene(value) || !is_valid_slug(value) {
        return Err(AppearanceError::CatalogValidation {
            catalog: catalog.to_string(),
            path: path.to_string(),
            reason: format!("invalid slug '{value}'"),
        });
    }
    Ok(())
}

fn check_catalog_hex(catalog: &str, path: &str, value: &str) -> Result<(), AppearanceError> {
    if !is_valid_hex_color(value) {
        return Err(AppearanceError::CatalogValidation {
            catalog: catalog.to_string(),
            path: path.to_string(),
            reason: format!("invalid hex color '{value}'"),
        });
    }
    Ok(())
}

/// Player character creator temporary working draft (Astra §17).
/// Edits mutate only the draft; `commit` validates and bumps revision, while
/// `cancel` discards all edits and restores the exact original recipe.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct AppearanceDraft {
    original: AppearanceRecipeV2,
    working: AppearanceRecipeV2,
    dirty: bool,
}

impl AppearanceDraft {
    pub fn begin(recipe: AppearanceRecipeV2) -> Self {
        Self {
            original: recipe.clone(),
            working: recipe,
            dirty: false,
        }
    }

    pub fn is_dirty(&self) -> bool {
        self.dirty
    }

    pub fn working(&self) -> &AppearanceRecipeV2 {
        &self.working
    }

    pub fn original(&self) -> &AppearanceRecipeV2 {
        &self.original
    }

    pub fn set_face_preset(&mut self, face_preset_id: impl Into<String>) {
        self.working.face_preset_id = face_preset_id.into();
        self.dirty = true;
    }

    pub fn set_face_style(&mut self, face_style: impl Into<String>) {
        self.working.face_style = face_style.into();
        self.dirty = true;
    }

    pub fn set_hairstyle(&mut self, hairstyle_id: impl Into<String>) {
        self.working.hairstyle_id = hairstyle_id.into();
        self.dirty = true;
    }

    pub fn set_eyebrow(&mut self, eyebrow_id: impl Into<String>) {
        self.working.eyebrow_id = eyebrow_id.into();
        self.dirty = true;
    }

    pub fn set_beard(&mut self, beard_id: Option<String>) {
        self.working.beard_id = beard_id;
        self.dirty = true;
    }

    pub fn set_eye_shape(&mut self, eye_shape_id: Option<String>) {
        self.working.eye_shape_id = eye_shape_id;
        self.dirty = true;
    }

    pub fn set_nose_style(&mut self, nose_style_id: Option<String>) {
        self.working.nose_style_id = nose_style_id;
        self.dirty = true;
    }

    pub fn set_mouth_style(&mut self, mouth_style_id: Option<String>) {
        self.working.mouth_style_id = mouth_style_id;
        self.dirty = true;
    }

    pub fn set_face_accessory(&mut self, face_accessory_id: Option<String>) {
        self.working.face_accessory_id = face_accessory_id;
        self.dirty = true;
    }

    pub fn set_ear_horn_attachment(&mut self, ear_horn_attachment_id: Option<String>) {
        self.working.ear_horn_attachment_id = ear_horn_attachment_id;
        self.dirty = true;
    }

    pub fn set_tattoo_scar(&mut self, tattoo_scar_id: Option<String>) {
        self.working.tattoo_scar_id = tattoo_scar_id;
        self.dirty = true;
    }

    /// Validate all 8 customization axes on the working draft against the frozen allowlists.
    pub fn validate_eight_axes(&self) -> Result<(), AppearanceError> {
        validate_eight_axis_appearance(&self.working)
    }

    pub fn set_body_profile(&mut self, body_profile: BodyProfileRecipe, reference_stature_m: f32) {
        let scale = f32::from(body_profile.height_permille) / 1000.0;
        let cm = (reference_stature_m * scale * 100.0).round().clamp(80.0, 260.0) as u16;
        self.working.body_profile = body_profile;
        self.working.height_scale = scale;
        self.working.height_cm = cm;
        self.dirty = true;
    }

    pub fn set_colors(
        &mut self,
        skin_tone_hex: impl Into<String>,
        hair_color_hex: impl Into<String>,
        eye_iris_hex: impl Into<String>,
        eyebrow_color_hex: impl Into<String>,
    ) {
        let skin = skin_tone_hex.into();
        let hair = hair_color_hex.into();
        let iris = eye_iris_hex.into();
        let brow = eyebrow_color_hex.into();
        self.working.skin_tone_hex = skin.clone();
        self.working.hair_color_hex = hair.clone();
        self.working.eye_iris_hex = iris.clone();
        self.working.eyebrow_color_hex = brow.clone();
        self.working.palette_channels.insert("skin_base".to_string(), skin);
        self.working.palette_channels.insert("hair_base".to_string(), hair);
        self.working.palette_channels.insert("iris_dark".to_string(), iris);
        self.working.palette_channels.insert("brow".to_string(), brow);
        self.dirty = true;
    }

    pub fn set_primary_mark(&mut self, mark: Option<SurfaceMarkSpec>) {
        match mark {
            Some(spec) => {
                self.working.tattoo_scar_id = Some(spec.id.clone());
                self.working.marks = vec![spec];
            }
            None => {
                self.working.tattoo_scar_id = None;
                self.working.marks.clear();
            }
        }
        self.dirty = true;
    }

    /// Validate and commit the draft, monotonically incrementing `revision` when dirty.
    pub fn commit(mut self) -> Result<AppearanceRecipeV2, Vec<CharacterContractError>> {
        if self.dirty {
            self.working.revision = self.original.revision.saturating_add(1);
        }
        validate_appearance_recipe(&self.working)?;
        Ok(self.working)
    }

    /// Discard all tentative changes and return the original persisted recipe untouched.
    pub fn cancel(self) -> AppearanceRecipeV2 {
        self.original
    }
}

/// Complete persisted generated identity for a single NPC (`AppearanceRecipeV2` + `EquipmentLoadout`
/// + 12-field visible `AppearanceSignature`).
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct GeneratedNpcIdentity {
    pub stable_npc_id: String,
    pub culture_id: String,
    pub role: String,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub district_id: Option<String>,
    pub uniform_policy: UniformPolicy,
    pub outfit_id: String,
    pub outfit_silhouette: String,
    pub dye_palette_id: String,
    pub plot_authorized_twin: bool,
    pub candidate_index_selected: u32,
    pub recipe: AppearanceRecipeV2,
    pub loadout: EquipmentLoadout,
    pub signature: AppearanceSignature,
}

/// Persistent NPC identity store keyed by `stable_npc_id` for deterministic reload,
/// chunk streaming re-entry, and late-join stability (Astra §18.3 steps 5–6).
#[derive(Debug, Clone, Default, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct AppearanceIdentityStore {
    pub records: BTreeMap<String, GeneratedNpcIdentity>,
}

impl AppearanceIdentityStore {
    pub fn new() -> Self {
        Self {
            records: BTreeMap::new(),
        }
    }

    pub fn len(&self) -> usize {
        self.records.len()
    }

    pub fn is_empty(&self) -> bool {
        self.records.is_empty()
    }

    pub fn contains(&self, stable_npc_id: &str) -> bool {
        self.records.contains_key(stable_npc_id)
    }

    pub fn get(&self, stable_npc_id: &str) -> Option<&GeneratedNpcIdentity> {
        self.records.get(stable_npc_id)
    }

    pub fn insert(&mut self, identity: GeneratedNpcIdentity) {
        self.records
            .insert(identity.stable_npc_id.clone(), identity);
    }

    pub fn to_json_string(&self) -> Result<String, AppearanceError> {
        serde_json::to_string(self).map_err(|err| AppearanceError::CatalogParse {
            catalog: "AppearanceIdentityStore".to_string(),
            message: err.to_string(),
        })
    }

    pub fn from_json_str(json: &str) -> Result<Self, AppearanceError> {
        serde_json::from_str(json).map_err(|err| AppearanceError::CatalogParse {
            catalog: "AppearanceIdentityStore".to_string(),
            message: err.to_string(),
        })
    }
}

/// Bucketed body shape signature so visually indistinguishable 1-permille morph differences
/// cannot spoof diversity deduplication while genuinely distinct builds and statures count.
pub fn quantize_body_shape_signature(body: &BodyProfileRecipe) -> String {
    let height_band = body.height_permille / 60;
    let build_avg = (u32::from(body.shoulder_permille) + u32::from(body.muscle_permille)) / 2;
    let build_band = build_avg / 100;
    format!(
        "{}:h{}:b{}",
        body.archetype.as_str(),
        height_band,
        build_band
    )
}

/// Compute the canonical 12-field visible `AppearanceSignature` (Astra §18.3).
pub fn compute_appearance_signature(
    recipe: &AppearanceRecipeV2,
    loadout: &EquipmentLoadout,
    outfit_silhouette: &str,
    primary_dye: &str,
) -> AppearanceSignature {
    let skin_palette = recipe
        .palette_ids
        .as_ref()
        .map(|p| p.skin.clone())
        .unwrap_or_else(|| recipe.skin_tone_hex.clone());
    let iris_palette = recipe
        .palette_ids
        .as_ref()
        .map(|p| p.iris.clone())
        .unwrap_or_else(|| recipe.eye_iris_hex.clone());
    let beard = recipe
        .beard_id
        .clone()
        .unwrap_or_else(|| "none".to_string());

    let mut head_acc_ids = BTreeSet::new();
    for (_layer, slot, item) in loadout.worn_layers.iter_all() {
        if matches!(
            slot,
            MountSlot::Hat
                | MountSlot::Helmet
                | MountSlot::Crown
                | MountSlot::Eyes
                | MountSlot::Mask
                | MountSlot::EarL
                | MountSlot::EarR
                | MountSlot::HornL
                | MountSlot::HornR
        ) {
            head_acc_ids.insert(item.garment_id.clone());
        }
    }
    let head_accessory = if head_acc_ids.is_empty() {
        "none".to_string()
    } else {
        head_acc_ids.into_iter().collect::<Vec<_>>().join("+")
    };

    let mut mark_ids = BTreeSet::new();
    if let Some(m) = &recipe.tattoo_scar_id {
        mark_ids.insert(m.clone());
    }
    for m in &recipe.marks {
        mark_ids.insert(m.id.clone());
    }
    let visible_marks = if mark_ids.is_empty() {
        "none".to_string()
    } else {
        mark_ids.into_iter().collect::<Vec<_>>().join("+")
    };

    AppearanceSignature {
        race: recipe.race_id.clone(),
        face: recipe.face_preset_id.clone(),
        hair: recipe.hairstyle_id.clone(),
        brow: recipe.eyebrow_id.clone(),
        beard,
        skin_palette,
        iris_palette,
        body_shape: quantize_body_shape_signature(&recipe.body_profile),
        outfit_silhouette: outfit_silhouette.to_string(),
        primary_dye: primary_dye.to_string(),
        head_accessory,
        visible_marks,
    }
}

/// Build a canonical stable string key representing all 12 fields of `AppearanceSignature`.
pub fn signature_canonical_key(sig: &AppearanceSignature) -> String {
    format!(
        "{}|{}|{}|{}|{}|{}|{}|{}|{}|{}|{}|{}",
        sig.race,
        sig.face,
        sig.hair,
        sig.brow,
        sig.beard,
        sig.skin_palette,
        sig.iris_palette,
        sig.body_shape,
        sig.outfit_silhouette,
        sig.primary_dye,
        sig.head_accessory,
        sig.visible_marks
    )
}

/// Construct a multiplayer-safe `PublicAppearanceState` without leaking private RNG or full inventory.
pub fn build_public_appearance_state(
    recipe: &AppearanceRecipeV2,
    loadout: &EquipmentLoadout,
    catalog_version: &str,
) -> PublicAppearanceState {
    let mut visible_equipment_ids = BTreeMap::new();
    let mut dye_parameters = BTreeMap::new();
    for (_layer, slot, item) in loadout.worn_layers.iter_all() {
        if !item.hidden_by_override {
            visible_equipment_ids.insert(slot, item.garment_id.clone());
            for (k, v) in &item.dye_channels {
                dye_parameters.insert(k.clone(), v.clone());
            }
        }
    }
    PublicAppearanceState {
        actor_public_id: recipe.actor_id.clone(),
        appearance_revision: recipe.revision,
        appearance_recipe: recipe.clone(),
        visible_equipment_ids,
        dye_parameters,
        rig_version: CANONICAL_RIG_VERSION_V2.to_string(),
        catalog_version: catalog_version.to_string(),
    }
}

/// Construct a strictly valid `SlugId` (`<= 96` chars) for deterministic `itemInstanceId`s.
pub fn make_safe_slug_instance_id(stable_npc_id: &str, garment_id: &str) -> String {
    let raw = format!("inst:{stable_npc_id}:{garment_id}");
    if raw.len() <= 96 && is_valid_slug(&raw) {
        return raw;
    }
    let digest = compute_deterministic_hash128(&raw);
    let prefix: String = stable_npc_id
        .chars()
        .filter(|c| c.is_ascii_lowercase() || c.is_ascii_digit() || matches!(c, '_' | '-' | '.'))
        .take(24)
        .collect();
    let clean_prefix = if prefix.is_empty() {
        "npc".to_string()
    } else {
        prefix
    };
    format!("inst:{clean_prefix}:{}", &digest[0..16])
}
