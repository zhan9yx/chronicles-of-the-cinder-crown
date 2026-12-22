//! Lossless, deterministic legacy character & wardrobe migration (`v0.1`-`v0.5` -> schema v2)
//! for `WP-AC20` (Astra §19.2).
//!
//! Guarantees:
//! - Verifies historical legacy payload SHA-256 digest when supplied before migrating.
//! - Maps legacy `selected_character_id` / `race_id` aliases (`char_cinder`, `race_shield_dwarf`,
//!   etc.) onto the 17 canonical `c2_rc_race_*` playable race IDs without crashing.
//! - Maps legacy 4-slot wardrobe states (`torso`, `cloak`, `bracer`, `glove`) and flat equipped
//!   item lists into concentric v2 `EquipmentLoadout` layers per `slot_mapping.json`.
//! - Preserves named NPC story overrides (`NamedNpcOverride`) and explicit story garments.
//! - Replaces uncontextualized legacy `c3_ms_garment_suncrest_chancellor_surcoat` defaults with
//!   authentic culture-matched outfits derived deterministically from `(world_seed, stable_id)`.
//! - Preserves missing/unrecognized asset IDs as explicit `RecoverableAssetGap`s instead of
//!   silently dropping them.

use std::collections::{BTreeMap, BTreeSet};

use serde::{Deserialize, Serialize};
use thiserror::Error;

use crate::resident_protocol::{canonical_json, sha256_hex};

use super::appearance::{
    make_safe_slug_instance_id, AppearanceIdentityStore, ClimateTag, WealthTier,
    DEFAULT_APPEARANCE_GENERATOR_VERSION,
};
use super::diversity::{DiversityConfig, DiversityTracker, LEGACY_CHANCELLOR_SURCOAT_ID};
use super::generator::{
    GenerationError, NamedNpcOverride, NpcAppearanceGenerator, NpcGenerationRequest,
};
use super::identity_store::{
    CharacterIdentityStore, CharacterRecord, IdentityStoreError, RecoverableAssetGap,
};
use super::loadout::{
    mount_slot_policy, CharacterLoadoutState, GarmentCatalogLookup, LoadoutError,
};
use super::types::{
    CharacterContractError, EquipmentLoadout, EquippedItemRef, HostSlot, MountSlot, ShellLayer,
    CHARACTER_V2_SCHEMA_VERSION,
};
use super::{contains_forbidden_text_hygiene, is_valid_slug, is_wave8b_misfiled_hair};

/// Default fallback world seed used only when a legacy v0.1-v0.5 save omits `world_seed`.
pub const LEGACY_FALLBACK_WORLD_SEED: &str = "legacy_cinder_crown_default_seed";

/// Legacy wardrobe sync payload matching `godot/scripts/seed_wardrobe_1p_sync.gd`.
#[derive(Debug, Clone, Default, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub struct LegacyWardrobeSyncState {
    #[serde(default)]
    pub schema_version: Option<u32>,
    #[serde(default)]
    pub equipped_slots: BTreeMap<String, String>,
    #[serde(default)]
    pub glove_style: Option<String>,
    #[serde(default)]
    pub environmental_wetness: Option<f32>,
}

/// Legacy v0.1-v0.5 character save payload covering both player saves (`selected_character_id` +
/// `wardrobe_sync_state`) and NPC saves (`npc_id` + `race_id` + flat equipped slots/items).
#[derive(Debug, Clone, Default, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub struct LegacyCharacterSavePayload {
    #[serde(default = "default_legacy_version")]
    pub legacy_version: String,
    #[serde(default)]
    pub schema_version: Option<u32>,
    #[serde(default)]
    pub world_seed: Option<String>,
    #[serde(default)]
    pub actor_id: Option<String>,
    #[serde(default)]
    pub npc_id: Option<String>,
    #[serde(default)]
    pub selected_character_id: Option<String>,
    #[serde(default)]
    pub race_id: Option<String>,
    #[serde(default)]
    pub culture_id: Option<String>,
    #[serde(default)]
    pub role: Option<String>,
    #[serde(default)]
    pub district_id: Option<String>,
    #[serde(default)]
    pub climate: Option<ClimateTag>,
    #[serde(default)]
    pub wealth: Option<WealthTier>,
    #[serde(default)]
    pub is_player: bool,
    #[serde(default)]
    pub is_named_npc: bool,
    #[serde(default)]
    pub preserve_story_equipment: bool,
    #[serde(default)]
    pub wardrobe_sync_state: Option<LegacyWardrobeSyncState>,
    #[serde(default)]
    pub equipped_slots: BTreeMap<String, String>,
    #[serde(default)]
    pub equipped_item_ids: Vec<String>,
    #[serde(default)]
    pub story_override: Option<NamedNpcOverride>,
    #[serde(default)]
    pub generator_version: Option<u32>,
    #[serde(default)]
    pub source_digest_sha256: Option<String>,
}

fn default_legacy_version() -> String {
    "0.5".to_string()
}

/// Errors produced during fail-closed legacy character migration.
#[derive(Debug, Clone, PartialEq, Error)]
pub enum MigrationError {
    #[error("unsupported future schema version {0}; cannot downgrade to v2")]
    UnsupportedFutureVersion(u32),
    #[error("legacy payload SHA-256 digest mismatch: expected '{expected}', computed '{actual}'")]
    SourceDigestMismatch { expected: String, actual: String },
    #[error("legacy payload has neither actor_id, npc_id, nor is_player=true")]
    MissingActorIdentifier,
    #[error("JSON parse or serialization error during migration: {0}")]
    Json(String),
    #[error("NPC appearance generation failed during migration: {0}")]
    Generator(#[from] GenerationError),
    #[error("loadout reconstruction failed during migration: {0}")]
    Loadout(#[from] LoadoutError),
    #[error("identity store validation failed during migration: {0}")]
    IdentityStore(#[from] IdentityStoreError),
    #[error("contract validation failed during migration: {0:?}")]
    Contract(Vec<CharacterContractError>),
}

/// Detailed audit output for a single migrated legacy character.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CharacterMigrationOutcome {
    pub record: CharacterRecord,
    pub source_version: String,
    pub source_digest_sha256: String,
    pub post_migration_digest_sha256: String,
    pub normalized_race_id: String,
    pub resolved_culture_id: String,
    pub resolved_role: String,
    pub replaced_legacy_chancellor_default: bool,
    pub preserved_story_override: bool,
    pub migrated_legacy_slots: Vec<String>,
    pub missing_asset_gaps: Vec<RecoverableAssetGap>,
    pub warnings: Vec<String>,
}

/// Audit output for migrating an entire legacy world save (player + NPCs) into a
/// verified `CharacterIdentityStore`.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct WorldMigrationOutcome {
    pub store: CharacterIdentityStore,
    pub store_digest_sha256: String,
    pub outcomes: Vec<CharacterMigrationOutcome>,
    pub replaced_chancellor_count: usize,
    pub total_missing_asset_gaps: usize,
}

/// Normalize legacy v0.1-v0.5 character/race identifiers (`char_cinder`, `race_shield_dwarf`,
/// etc.) into one of the 17 canonical `c2_rc_race_*` playable race IDs.
/// Returns `(canonical_race_id, recognized)`.
pub fn normalize_legacy_race_id(raw: Option<&str>) -> (String, bool) {
    let Some(raw_str) = raw.map(str::trim).filter(|s| !s.is_empty()) else {
        return ("c2_rc_race_morningstar_human".to_string(), false);
    };
    let lower = raw_str.to_ascii_lowercase();
    let mapped = match lower.as_str() {
        "char_cinder"
        | "race_morningstar_human"
        | "morningstar_human"
        | "morningstar"
        | "human"
        | "c2_rc_race_morningstar_human" => Some("c2_rc_race_morningstar_human"),
        "race_steppe_nomad"
        | "race_steppe_nomad_human"
        | "steppe_nomad"
        | "steppe_nomad_human"
        | "c2_rc_race_steppe_nomad_human" => Some("c2_rc_race_steppe_nomad_human"),
        "race_wood_elf" | "wood_elf" | "elf" | "c2_rc_race_wood_elf" => {
            Some("c2_rc_race_wood_elf")
        }
        "race_astral_high_elf"
        | "astral_high_elf"
        | "high_elf"
        | "c2_rc_race_astral_high_elf" => Some("c2_rc_race_astral_high_elf"),
        "race_underdark_drow" | "underdark_drow" | "drow" | "c2_rc_race_underdark_drow" => {
            Some("c2_rc_race_underdark_drow")
        }
        "char_artisan"
        | "race_shield_dwarf"
        | "race_copperanvil_shield_dwarf"
        | "shield_dwarf"
        | "dwarf"
        | "c2_rc_race_copperanvil_shield_dwarf" => Some("c2_rc_race_copperanvil_shield_dwarf"),
        "race_deepforge_gold_dwarf"
        | "deepforge_gold_dwarf"
        | "gold_dwarf"
        | "c2_rc_race_deepforge_gold_dwarf" => Some("c2_rc_race_deepforge_gold_dwarf"),
        "char_ranger"
        | "race_rivervale_halfling"
        | "race_rivervale_lightfoot_halfling"
        | "rivervale_halfling"
        | "halfling"
        | "c2_rc_race_rivervale_lightfoot_halfling" => {
            Some("c2_rc_race_rivervale_lightfoot_halfling")
        }
        "race_clockwork_gnome"
        | "race_clockwork_rock_gnome"
        | "clockwork_gnome"
        | "gnome"
        | "c2_rc_race_clockwork_rock_gnome" => Some("c2_rc_race_clockwork_rock_gnome"),
        "race_diplomat_half_elf"
        | "diplomat_half_elf"
        | "half_elf"
        | "c2_rc_race_diplomat_half_elf" => Some("c2_rc_race_diplomat_half_elf"),
        "race_ironthorn_half_orc"
        | "ironthorn_half_orc"
        | "half_orc"
        | "c2_rc_race_ironthorn_half_orc" => Some("c2_rc_race_ironthorn_half_orc"),
        "race_dawn_aasimar" | "dawn_aasimar" | "aasimar" | "c2_rc_race_dawn_aasimar" => {
            Some("c2_rc_race_dawn_aasimar")
        }
        "race_cinder_tiefling" | "cinder_tiefling" | "tiefling" | "c2_rc_race_cinder_tiefling" => {
            Some("c2_rc_race_cinder_tiefling")
        }
        "race_ancient_dragonborn"
        | "ancient_dragonborn"
        | "dragonborn"
        | "c2_rc_race_ancient_dragonborn" => Some("c2_rc_race_ancient_dragonborn"),
        "race_frostspine_goliath"
        | "frostspine_goliath"
        | "goliath"
        | "c2_rc_race_frostspine_goliath" => Some("c2_rc_race_frostspine_goliath"),
        "race_astral_bladekin" | "astral_bladekin" | "c2_rc_race_astral_bladekin" => {
            Some("c2_rc_race_astral_bladekin")
        }
        "race_sporelight_myconid_kin"
        | "sporelight_myconid_kin"
        | "myconid_kin"
        | "myconid"
        | "c2_rc_race_sporelight_myconid_kin" => Some("c2_rc_race_sporelight_myconid_kin"),
        _ => None,
    };

    match mapped {
        Some(canon) => (canon.to_string(), true),
        None => ("c2_rc_race_morningstar_human".to_string(), false),
    }
}

/// Resolve legacy v0.1-v0.5 garment short aliases (from `seed_wardrobe_1p_sync.gd`) onto
/// canonical catalog garment IDs.
pub fn resolve_legacy_garment_alias(raw_id: &str) -> String {
    let clean = raw_id.trim();
    match clean.to_ascii_lowercase().as_str() {
        "royal_morningstar_surcoat"
        | "royal_blue_surcoat"
        | "morningstar_surcoat"
        | "c3_ms_garment_suncrest_chancellor_surcoat" => LEGACY_CHANCELLOR_SURCOAT_ID.to_string(),
        "guild_artisan_leather_vest"
        | "artisan_leather_vest"
        | "guild_leather_vest"
        | "c3_ca_garment_runesmith_leather_apron_coat" => {
            "c3_ca_garment_runesmith_leather_apron_coat".to_string()
        }
        "harbor_mariner_oilskin_coat" | "c3_gh_garment_corsair_admiral_sea_coat" => {
            "c3_gh_garment_corsair_admiral_sea_coat".to_string()
        }
        "vanguard_ironplate_cuirass" | "c2_ward_upper_copperanvil_riveted_forgecoat" => {
            "c2_ward_upper_copperanvil_riveted_forgecoat".to_string()
        }
        "morningstar_heraldic_halfcape" | "c2_ward_cloak_morningstar_heraldic_halfcape" => {
            "c2_ward_cloak_morningstar_heraldic_halfcape".to_string()
        }
        "emerald_ranger_tunic" => "c2_ward_upper_emerald_starweave_tunic".to_string(),
        "frostpeak_fur_cloak" => "cloak_maritime_watch_short_oilcape".to_string(),
        "bare_traveler_linen" => "upper_common_traveler_linen_tunic".to_string(),
        other => other.to_string(),
    }
}

/// Returns `true` when `garment_id` is the legacy chancellor surcoat default or one of its aliases.
pub fn is_legacy_chancellor_surcoat_id(garment_id: &str) -> bool {
    resolve_legacy_garment_alias(garment_id) == LEGACY_CHANCELLOR_SURCOAT_ID
}

/// Returns `true` for legacy sentinel strings denoting an intentionally empty slot.
pub fn is_legacy_empty_slot_sentinel(value: &str) -> bool {
    matches!(
        value.trim().to_ascii_lowercase().as_str(),
        "" | "none" | "null" | "empty" | "cloak_none" | "glove_none" | "bracer_none" | "bracer_auto"
    )
}

/// Map legacy 4-slot runtime names (`torso`, `cloak`, `bracer`, `glove`) and common legacy slot
/// aliases to `(HostSlot, Vec<MountSlot>, ShellLayer)` per `data/characters/slot_mapping.json`.
pub fn map_legacy_slot(
    raw_slot: &str,
    garment_id: &str,
) -> Option<(HostSlot, Vec<MountSlot>, ShellLayer)> {
    if is_wave8b_misfiled_hair(garment_id) {
        return Some((HostSlot::HeadwearHat, vec![MountSlot::Hair], ShellLayer::L1));
    }
    match raw_slot.trim().to_ascii_lowercase().as_str() {
        "torso" | "chest" | "upper" | "upper_outfit" | "outer_top" | "armor" => {
            Some((HostSlot::UpperOutfit, vec![MountSlot::OuterTop], ShellLayer::L2))
        }
        "under_top" | "shirt" => {
            Some((HostSlot::UpperOutfit, vec![MountSlot::UnderTop], ShellLayer::L1))
        }
        "armor_chest" | "cuirass" => {
            Some((HostSlot::UpperOutfit, vec![MountSlot::ArmorChest], ShellLayer::L3))
        }
        "cloak" | "cape" | "back" | "cloak_backpiece" => {
            Some((HostSlot::CloakBackpiece, vec![MountSlot::Cape], ShellLayer::L4))
        }
        "shawl" | "mantle" => {
            Some((HostSlot::CloakBackpiece, vec![MountSlot::Shawl], ShellLayer::L3))
        }
        "bracer" | "bracers" | "vambrace" => Some((
            HostSlot::Gloves,
            vec![MountSlot::BracerL, MountSlot::BracerR],
            ShellLayer::L3,
        )),
        "glove" | "gloves" | "gauntlet" | "gauntlets" => Some((
            HostSlot::Gloves,
            vec![MountSlot::GloveL, MountSlot::GloveR],
            ShellLayer::L2,
        )),
        "lower" | "legs" | "pants" | "trousers" | "lower_outfit" | "outer_bottom" => Some((
            HostSlot::LowerOutfit,
            vec![MountSlot::OuterBottom],
            ShellLayer::L2,
        )),
        "skirt" | "kilt" => Some((HostSlot::LowerOutfit, vec![MountSlot::Skirt], ShellLayer::L2)),
        "greaves" => Some((HostSlot::LowerOutfit, vec![MountSlot::Greaves], ShellLayer::L3)),
        "waist" | "belt" | "sash" | "waist_ornament" => {
            Some((HostSlot::WaistOrnament, vec![MountSlot::Belt], ShellLayer::L3))
        }
        "apron" => Some((HostSlot::WaistOrnament, vec![MountSlot::Apron], ShellLayer::L3)),
        "head" | "hat" | "headwear" | "headwear_hat" => {
            Some((HostSlot::HeadwearHat, vec![MountSlot::Hat], ShellLayer::L2))
        }
        "helmet" | "helm" => {
            Some((HostSlot::HeadwearHat, vec![MountSlot::Helmet], ShellLayer::L3))
        }
        "crown" => Some((HostSlot::HeadwearHat, vec![MountSlot::Crown], ShellLayer::L2)),
        "hair" => Some((HostSlot::Hair, vec![MountSlot::Hair], ShellLayer::L1)),
        "face" | "mask" | "face_accessory" => {
            Some((HostSlot::FaceAccessory, vec![MountSlot::Mask], ShellLayer::L2))
        }
        "eyes" | "glasses" | "goggles" => {
            Some((HostSlot::FaceAccessory, vec![MountSlot::Eyes], ShellLayer::L2))
        }
        "feet" | "boots" | "shoes" | "footwear" | "footwear_shoes" => Some((
            HostSlot::FootwearShoes,
            vec![MountSlot::FootL, MountSlot::FootR],
            ShellLayer::L2,
        )),
        _ => None,
    }
}

/// Compute canonical FIPS 180-4 SHA-256 digest of a legacy save payload (excluding the
/// `source_digest_sha256` field itself so envelopes can be sealed and pre-verified).
pub fn compute_legacy_payload_digest(
    payload: &LegacyCharacterSavePayload,
) -> Result<String, MigrationError> {
    let mut normalized = payload.clone();
    normalized.source_digest_sha256 = None;
    let val = serde_json::to_value(&normalized).map_err(|e| MigrationError::Json(e.to_string()))?;
    Ok(sha256_hex(canonical_json(&val).as_bytes()))
}

/// Migrate a single v0.1-v0.5 legacy player or NPC JSON payload into a validated v2 `CharacterRecord`.
pub fn migrate_legacy_character_json(
    raw_json: &str,
    generator: &NpcAppearanceGenerator,
    catalog: Option<&dyn GarmentCatalogLookup>,
) -> Result<CharacterMigrationOutcome, MigrationError> {
    let payload: LegacyCharacterSavePayload =
        serde_json::from_str(raw_json).map_err(|e| MigrationError::Json(e.to_string()))?;
    migrate_legacy_character_state(&payload, generator, catalog)
}

/// Lossless, deterministic migration of a single legacy v0.1-v0.5 player or NPC save payload
/// into a validated schema v2 `CharacterRecord` (WP-AC20, Astra §19.2).
pub fn migrate_legacy_character_state(
    payload: &LegacyCharacterSavePayload,
    generator: &NpcAppearanceGenerator,
    catalog: Option<&dyn GarmentCatalogLookup>,
) -> Result<CharacterMigrationOutcome, MigrationError> {
    migrate_legacy_character_with_context(payload, generator, catalog, None, None)
}

/// Migrate a full batch of legacy world characters (player + NPCs) into a verified,
/// anti-clone-enforced `CharacterIdentityStore` with deterministic canonical ordering.
pub fn migrate_legacy_world_characters(
    slot_id: &str,
    world_seed: &str,
    payloads: &[LegacyCharacterSavePayload],
    generator: &NpcAppearanceGenerator,
    catalog: Option<&dyn GarmentCatalogLookup>,
    diversity_config: &DiversityConfig,
) -> Result<WorldMigrationOutcome, MigrationError> {
    let mut store = CharacterIdentityStore::new(
        slot_id,
        world_seed,
        generator.catalog().cultural_wardrobes.catalog_version.clone(),
    );
    let mut appearance_store = AppearanceIdentityStore::new();
    let mut tracker = DiversityTracker::new(format!("migrated_{slot_id}"), diversity_config.clone());

    // Canonicalize order by resolved stable actor ID so migration is 100% load-order invariant.
    let mut indexed: Vec<(String, &LegacyCharacterSavePayload)> = Vec::with_capacity(payloads.len());
    for p in payloads {
        let stable_id = resolve_stable_actor_id(p)?;
        indexed.push((stable_id, p));
    }
    indexed.sort_by(|a, b| a.0.cmp(&b.0));

    let mut outcomes = Vec::with_capacity(indexed.len());
    let mut replaced_chancellor_count = 0usize;
    let mut total_missing_asset_gaps = 0usize;

    for (_id, payload) in indexed {
        let mut with_seed = payload.clone();
        if with_seed.world_seed.as_deref().unwrap_or("").trim().is_empty() {
            with_seed.world_seed = Some(world_seed.to_string());
        }
        let outcome = migrate_legacy_character_with_context(
            &with_seed,
            generator,
            catalog,
            Some(&mut appearance_store),
            Some(&mut tracker),
        )?;
        if outcome.replaced_legacy_chancellor_default {
            replaced_chancellor_count += 1;
        }
        total_missing_asset_gaps += outcome.missing_asset_gaps.len();
        store.upsert_record(outcome.record.clone())?;
        outcomes.push(outcome);
    }

    let store_digest_sha256 = store.compute_store_digest()?;
    Ok(WorldMigrationOutcome {
        store,
        store_digest_sha256,
        outcomes,
        replaced_chancellor_count,
        total_missing_asset_gaps,
    })
}

fn migrate_legacy_character_with_context(
    payload: &LegacyCharacterSavePayload,
    generator: &NpcAppearanceGenerator,
    catalog: Option<&dyn GarmentCatalogLookup>,
    mut appearance_store: Option<&mut AppearanceIdentityStore>,
    mut diversity_tracker: Option<&mut DiversityTracker>,
) -> Result<CharacterMigrationOutcome, MigrationError> {
    // 1. Reject unsupported future schema versions (downgrade protection).
    if let Some(sv) = payload.schema_version {
        if sv > CHARACTER_V2_SCHEMA_VERSION {
            return Err(MigrationError::UnsupportedFutureVersion(sv));
        }
    }

    // 2. Verify legacy source digest BEFORE migrating (Astra §19.2).
    let computed_source_digest = compute_legacy_payload_digest(payload)?;
    if let Some(expected_digest) = &payload.source_digest_sha256 {
        if expected_digest != &computed_source_digest {
            return Err(MigrationError::SourceDigestMismatch {
                expected: expected_digest.clone(),
                actual: computed_source_digest,
            });
        }
    }

    let mut warnings: Vec<String> = Vec::new();
    let mut missing_asset_gaps: Vec<RecoverableAssetGap> = Vec::new();
    let mut migrated_legacy_slots: Vec<String> = Vec::new();

    // 3. Resolve stable actor slug ID and world seed.
    let raw_actor = payload
        .actor_id
        .as_deref()
        .or(payload.npc_id.as_deref())
        .map(str::trim)
        .filter(|s| !s.is_empty());
    let stable_id = resolve_stable_actor_id(payload)?;
    if let Some(raw) = raw_actor {
        if raw != stable_id {
            warnings.push(format!(
                "normalized legacy actor identifier '{raw}' to canonical slug '{stable_id}'"
            ));
        }
    }

    let world_seed = match payload
        .world_seed
        .as_deref()
        .map(str::trim)
        .filter(|s| !s.is_empty())
    {
        Some(ws) => ws.to_string(),
        None => {
            warnings.push(format!(
                "legacy payload omitted world_seed; defaulted deterministically to '{LEGACY_FALLBACK_WORLD_SEED}'"
            ));
            LEGACY_FALLBACK_WORLD_SEED.to_string()
        }
    };

    // 4. Normalize legacy race ID while honoring named NPC story race pins.
    let raw_race = payload
        .story_override
        .as_ref()
        .and_then(|o| o.race_id.as_deref())
        .or(payload.race_id.as_deref())
        .or(payload.selected_character_id.as_deref());
    let (normalized_race_id, race_recognized) = normalize_legacy_race_id(raw_race);
    if let Some(r) = raw_race {
        if !race_recognized {
            missing_asset_gaps.push(RecoverableAssetGap {
                slot: "race_id".to_string(),
                original_id: r.to_string(),
                reason: "unrecognized_legacy_race_fallback_applied".to_string(),
            });
            warnings.push(format!(
                "unrecognized legacy race '{r}' preserved in gap log and mapped to '{normalized_race_id}'"
            ));
        }
    }

    // 5. Resolve a guaranteed-valid (culture_id, role) pool from cultural_wardrobes.json.
    let (resolved_culture_id, resolved_role) = resolve_culture_and_role(
        payload.culture_id.as_deref(),
        payload.role.as_deref(),
        &normalized_race_id,
        generator,
    );

    // 6. Generate deterministic v2 baseline identity + culture-matched outfit via WP-AC14.
    let mut gen_req =
        NpcGenerationRequest::new(stable_id.clone(), resolved_culture_id.clone(), resolved_role.clone())
            .with_race(normalized_race_id.clone())
            .with_generator_version(
                payload
                    .generator_version
                    .unwrap_or(DEFAULT_APPEARANCE_GENERATOR_VERSION)
                    .max(1),
            );
    if let Some(d) = &payload.district_id {
        if !d.trim().is_empty() {
            gen_req = gen_req.with_district(d.trim());
        }
    }
    if let Some(c) = payload.climate {
        gen_req = gen_req.with_climate(c);
    }
    if let Some(w) = payload.wealth {
        gen_req = gen_req.with_wealth(w);
    }
    let preserved_story_override = payload.story_override.is_some();
    if let Some(story_ovr) = payload.story_override.clone() {
        gen_req = gen_req.with_plot_override(story_ovr);
    }

    let generated = match (&mut appearance_store, &mut diversity_tracker) {
        (Some(app_store), Some(tracker)) => {
            generator.resolve_or_generate_resident(&world_seed, &gen_req, app_store, tracker)?
        }
        _ => generator.generate_npc(&world_seed, &gen_req)?,
    };

    // 7. Overlay legacy explicitly equipped items while replacing uncontextualized
    // `c3_ms_garment_suncrest_chancellor_surcoat` defaults with the culture-matched outfit.
    let mut loadout = generated.loadout.clone();
    let known_wardrobe_ids = collect_known_wardrobe_garment_ids(generator);
    let allow_chancellor_surcoat = payload.preserve_story_equipment
        || (payload.is_named_npc && payload.story_override.is_some())
        || (resolved_culture_id == "morningstar" && resolved_role == "chancellor");

    let mut replaced_legacy_chancellor_default = false;
    let legacy_entries = collect_legacy_equipped_entries(payload);

    for (raw_slot, raw_item_id) in legacy_entries {
        if is_legacy_empty_slot_sentinel(&raw_item_id) {
            continue;
        }
        let resolved_garment = resolve_legacy_garment_alias(&raw_item_id);

        if is_legacy_chancellor_surcoat_id(&resolved_garment) && !allow_chancellor_surcoat {
            replaced_legacy_chancellor_default = true;
            warnings.push(format!(
                "replaced uncontextualized legacy chancellor surcoat '{raw_item_id}' with authentic '{resolved_culture_id}/{resolved_role}' outfit '{}'",
                generated.outfit_id
            ));
            continue;
        }

        // Preserve named NPC forced outfit if a plot override already locked it.
        if payload
            .story_override
            .as_ref()
            .and_then(|o| o.forced_outfit_id.as_ref())
            .is_some()
            && !payload.preserve_story_equipment
        {
            continue;
        }

        // Determine canonical (HostSlot, MountSlots, ShellLayer) from catalog or slot_mapping rules.
        let mapping = if let Some(desc) = catalog.and_then(|c| c.get_garment(&resolved_garment)) {
            Some((desc.host_slot, desc.mount_slots.clone(), desc.layer))
        } else if let Some(slot_hint) = raw_slot.as_deref() {
            map_legacy_slot(slot_hint, &resolved_garment)
        } else {
            infer_slot_from_garment_id(&resolved_garment)
        };

        let is_known_asset = catalog
            .and_then(|c| c.get_garment(&resolved_garment))
            .is_some()
            || known_wardrobe_ids.contains(&resolved_garment)
            || is_known_legacy_garment_id(&resolved_garment);

        if contains_forbidden_text_hygiene(&resolved_garment) || !is_valid_slug(&resolved_garment) {
            missing_asset_gaps.push(RecoverableAssetGap {
                slot: raw_slot.unwrap_or_else(|| "flat_item_list".to_string()),
                original_id: raw_item_id.clone(),
                reason: "invalid_slug_preserved_as_recoverable_gap".to_string(),
            });
            warnings.push(format!(
                "preserved non-slug legacy garment '{raw_item_id}' in missing_asset_gaps"
            ));
            continue;
        }

        if !is_known_asset {
            missing_asset_gaps.push(RecoverableAssetGap {
                slot: raw_slot
                    .clone()
                    .unwrap_or_else(|| "flat_item_list".to_string()),
                original_id: raw_item_id.clone(),
                reason: "garment_not_in_active_catalog".to_string(),
            });
            warnings.push(format!(
                "missing catalog garment '{raw_item_id}' preserved as recoverable gap without silent deletion"
            ));
        }

        if let Some((host_slot, mount_slots, layer)) = mapping {
            // Preserve legacy explicit piece by cleanly evicting colliding exclusive-group slots
            // from the generated baseline loadout before inserting the legacy item.
            evict_conflicting_slots(&mut loadout, layer, &mount_slots);
            let instance_id = make_safe_slug_instance_id(&stable_id, &resolved_garment);
            let item_ref = EquippedItemRef {
                item_instance_id: instance_id,
                garment_id: resolved_garment.clone(),
                host_slot,
                mount_slots: mount_slots.clone(),
                layer,
                dye_channels: BTreeMap::new(),
                hidden_by_override: false,
            };
            let bucket = loadout.worn_layers.layer_map_mut(layer);
            for &slot in &mount_slots {
                bucket.insert(slot, item_ref.clone());
            }
            migrated_legacy_slots.push(format!(
                "{}->{}:{}",
                raw_slot.unwrap_or_else(|| "flat".to_string()),
                host_slot.as_str(),
                resolved_garment
            ));
        } else if is_known_asset {
            missing_asset_gaps.push(RecoverableAssetGap {
                slot: raw_slot.unwrap_or_else(|| "unknown".to_string()),
                original_id: raw_item_id,
                reason: "unmapped_legacy_slot_preserved".to_string(),
            });
        }
    }

    // 8. Reconstruct and fail-closed validate v2 `CharacterLoadoutState` and `CharacterRecord`.
    let loadout_state =
        CharacterLoadoutState::from_equipment_loadout(loadout, &generated.recipe, catalog)?;
    let mut record = CharacterRecord::new(generated.recipe.clone(), loadout_state)?;
    record.is_player = payload.is_player;
    record.is_named_npc = payload.is_named_npc;
    record.culture_id = Some(resolved_culture_id.clone());
    record.role = Some(resolved_role.clone());
    record.district_id = payload.district_id.clone();
    record.missing_asset_gaps = missing_asset_gaps.clone();
    record.validate()?;

    let post_migration_digest_sha256 = record.compute_record_digest()?;

    Ok(CharacterMigrationOutcome {
        record,
        source_version: payload.legacy_version.clone(),
        source_digest_sha256: computed_source_digest,
        post_migration_digest_sha256,
        normalized_race_id,
        resolved_culture_id,
        resolved_role,
        replaced_legacy_chancellor_default,
        preserved_story_override,
        migrated_legacy_slots,
        missing_asset_gaps,
        warnings,
    })
}

fn resolve_stable_actor_id(payload: &LegacyCharacterSavePayload) -> Result<String, MigrationError> {
    let raw = payload
        .actor_id
        .as_deref()
        .or(payload.npc_id.as_deref())
        .map(str::trim)
        .filter(|s| !s.is_empty());
    let candidate = match raw {
        Some(id) => id,
        None if payload.is_player => "player_hero",
        None => return Err(MigrationError::MissingActorIdentifier),
    };
    if !contains_forbidden_text_hygiene(candidate) && is_valid_slug(candidate) {
        return Ok(candidate.to_string());
    }
    Ok(sanitize_to_slug("actor", candidate))
}

fn sanitize_to_slug(prefix: &str, raw: &str) -> String {
    let mut out = String::new();
    for ch in raw.chars() {
        let lower = ch.to_ascii_lowercase();
        if lower.is_ascii_lowercase()
            || lower.is_ascii_digit()
            || matches!(lower, '_' | '.' | ':' | '-')
        {
            out.push(lower);
        } else if ch.is_whitespace() || ch == '/' {
            out.push('_');
        }
    }
    let trimmed = out.trim_matches(|c: char| !(c.is_ascii_lowercase() || c.is_ascii_digit()));
    if trimmed.len() >= 2 && trimmed.len() <= 96 && is_valid_slug(trimmed) {
        return trimmed.to_string();
    }
    let digest = sha256_hex(raw.as_bytes());
    let short: String = digest.chars().take(12).collect();
    format!("{prefix}_{short}")
}

fn resolve_culture_and_role(
    raw_culture: Option<&str>,
    raw_role: Option<&str>,
    normalized_race_id: &str,
    generator: &NpcAppearanceGenerator,
) -> (String, String) {
    let wardrobes = &generator.catalog().cultural_wardrobes;

    let normalized_role = raw_role
        .map(|r| normalize_legacy_role(r))
        .unwrap_or("civilian");
    let inferred_culture = raw_culture
        .map(str::trim)
        .filter(|s| !s.is_empty())
        .map(|c| c.to_ascii_lowercase())
        .unwrap_or_else(|| infer_culture_from_race_and_role(normalized_race_id, normalized_role));

    if wardrobes
        .find_pool(&inferred_culture, normalized_role)
        .is_some()
    {
        return (inferred_culture, normalized_role.to_string());
    }
    if wardrobes.find_pool("freeport", normalized_role).is_some() {
        return ("freeport".to_string(), normalized_role.to_string());
    }
    if let Some(pool) = wardrobes
        .cultural_pools
        .iter()
        .find(|p| p.culture_id == inferred_culture || p.faction_id == inferred_culture)
    {
        return (pool.culture_id.clone(), pool.role.clone());
    }
    ("freeport".to_string(), "civilian".to_string())
}

fn normalize_legacy_role(raw_role: &str) -> &'static str {
    match raw_role.trim().to_ascii_lowercase().as_str() {
        "blacksmith" | "smith" | "mill_overseer" | "forge_smith" | "artisan" => "smith",
        "harbor" | "dockhand" | "sailor" | "mariner" | "fisherman" => "harbor",
        "merchant" | "harbor_merchant" | "guild_master" | "trader" | "innkeeper" => "merchant",
        "guard" | "town_guard" | "watch" | "soldier" | "warden" => "guard",
        "scholar" | "scribe" | "mage" | "archivist" => "scholar",
        "alchemist" | "apothecary" => "alchemist",
        "scout" => "scout",
        "falconer" => "falconer",
        "ranger" => "ranger",
        "chancellor" => "chancellor",
        _ => "civilian",
    }
}

fn infer_culture_from_race_and_role(race_id: &str, role: &str) -> String {
    if role == "chancellor" {
        return "morningstar".to_string();
    }
    match race_id {
        "c2_rc_race_steppe_nomad_human" => "steppe_nomad".to_string(),
        "c2_rc_race_copperanvil_shield_dwarf" | "c2_rc_race_deepforge_gold_dwarf" => {
            if role == "smith" {
                "copperanvil".to_string()
            } else {
                "freeport".to_string()
            }
        }
        "c2_rc_race_wood_elf" => {
            if role == "ranger" {
                "emerald_bough".to_string()
            } else {
                "freeport".to_string()
            }
        }
        "c2_rc_race_ironthorn_half_orc" | "c2_rc_race_frostspine_goliath" => {
            if role == "guard" {
                "ironthorn".to_string()
            } else {
                "freeport".to_string()
            }
        }
        "c2_rc_race_sporelight_myconid_kin" => {
            if role == "alchemist" {
                "mistfen".to_string()
            } else {
                "freeport".to_string()
            }
        }
        _ => "freeport".to_string(),
    }
}

fn collect_legacy_equipped_entries(
    payload: &LegacyCharacterSavePayload,
) -> Vec<(Option<String>, String)> {
    let mut entries = Vec::new();
    let mut seen_slots = BTreeSet::new();

    if let Some(ws) = &payload.wardrobe_sync_state {
        for (slot, item) in &ws.equipped_slots {
            seen_slots.insert(slot.clone());
            entries.push((Some(slot.clone()), item.clone()));
        }
    }
    for (slot, item) in &payload.equipped_slots {
        if !seen_slots.contains(slot) {
            entries.push((Some(slot.clone()), item.clone()));
        }
    }
    for item in &payload.equipped_item_ids {
        entries.push((None, item.clone()));
    }
    entries
}

fn collect_known_wardrobe_garment_ids(generator: &NpcAppearanceGenerator) -> BTreeSet<String> {
    let mut ids = BTreeSet::new();
    for outfit in &generator.catalog().cultural_wardrobes.outfit_definitions {
        for piece in &outfit.pieces {
            ids.insert(piece.garment_id.clone());
        }
    }
    for opts in generator.catalog().cultural_wardrobes.accessory_pools.values() {
        for opt in opts {
            if let Some(gid) = &opt.garment_id {
                ids.insert(gid.clone());
            }
        }
    }
    ids
}

fn is_known_legacy_garment_id(garment_id: &str) -> bool {
    matches!(
        garment_id,
        "c3_ms_garment_suncrest_chancellor_surcoat"
            | "c3_ca_garment_runesmith_leather_apron_coat"
            | "c3_gh_garment_corsair_admiral_sea_coat"
            | "c2_ward_upper_copperanvil_riveted_forgecoat"
            | "c2_ward_cloak_morningstar_heraldic_halfcape"
            | "c2_ward_upper_emerald_starweave_tunic"
            | "cloak_maritime_watch_short_oilcape"
            | "upper_common_traveler_linen_tunic"
            | "vanguard_ironclad_vambraces"
            | "artisan_stitched_leather_bracers"
            | "mariner_waxed_cuff_bracers"
            | "linen_wrist_wraps"
            | "ranger_half_finger_gloves"
            | "artisan_half_finger_gloves"
            | "knight_full_leather_gloves"
            | "vanguard_armored_gauntlets"
    )
}

fn infer_slot_from_garment_id(garment_id: &str) -> Option<(HostSlot, Vec<MountSlot>, ShellLayer)> {
    let lower = garment_id.to_ascii_lowercase();
    if is_wave8b_misfiled_hair(garment_id) || lower.contains("_hair_") {
        return Some((HostSlot::HeadwearHat, vec![MountSlot::Hair], ShellLayer::L1));
    }
    if lower.contains("cloak") || lower.contains("cape") || lower.contains("mantle") {
        return Some((HostSlot::CloakBackpiece, vec![MountSlot::Cape], ShellLayer::L4));
    }
    if lower.contains("bracer") || lower.contains("vambrace") || lower.contains("wrist_wrap") {
        return Some((
            HostSlot::Gloves,
            vec![MountSlot::BracerL, MountSlot::BracerR],
            ShellLayer::L3,
        ));
    }
    if lower.contains("glove") || lower.contains("gauntlet") {
        return Some((
            HostSlot::Gloves,
            vec![MountSlot::GloveL, MountSlot::GloveR],
            ShellLayer::L2,
        ));
    }
    if lower.contains("boot") || lower.contains("shoe") || lower.contains("sandal") {
        return Some((
            HostSlot::FootwearShoes,
            vec![MountSlot::FootL, MountSlot::FootR],
            ShellLayer::L2,
        ));
    }
    if lower.contains("belt") || lower.contains("sash") || lower.contains("waist") {
        return Some((HostSlot::WaistOrnament, vec![MountSlot::Belt], ShellLayer::L3));
    }
    if lower.contains("helmet") || lower.contains("helm") {
        return Some((HostSlot::HeadwearHat, vec![MountSlot::Helmet], ShellLayer::L3));
    }
    if lower.contains("hat") || lower.contains("cap") || lower.contains("beret") {
        return Some((HostSlot::HeadwearHat, vec![MountSlot::Hat], ShellLayer::L2));
    }
    if lower.contains("trouser")
        || lower.contains("pant")
        || lower.contains("breeche")
        || lower.contains("lower_")
    {
        return Some((
            HostSlot::LowerOutfit,
            vec![MountSlot::OuterBottom],
            ShellLayer::L2,
        ));
    }
    if lower.contains("coat")
        || lower.contains("tunic")
        || lower.contains("surcoat")
        || lower.contains("vest")
        || lower.contains("robe")
        || lower.contains("doublet")
        || lower.contains("upper_")
    {
        return Some((HostSlot::UpperOutfit, vec![MountSlot::OuterTop], ShellLayer::L2));
    }
    None
}

fn evict_conflicting_slots(
    loadout: &mut EquipmentLoadout,
    target_layer: ShellLayer,
    target_mounts: &[MountSlot],
) {
    let target_groups: BTreeSet<&'static str> = target_mounts
        .iter()
        .map(|&s| mount_slot_policy(s).exclusive_group)
        .collect();

    let mut doomed_instances: BTreeSet<String> = BTreeSet::new();
    for (existing_layer, existing_slot, existing_item) in loadout.worn_layers.iter_all() {
        let same_slot = existing_layer == target_layer && target_mounts.contains(&existing_slot);
        let same_group = target_groups.contains(mount_slot_policy(existing_slot).exclusive_group);
        if same_slot || same_group {
            doomed_instances.insert(existing_item.item_instance_id.clone());
        }
    }

    if doomed_instances.is_empty() {
        return;
    }
    for layer in ShellLayer::ALL {
        let bucket = loadout.worn_layers.layer_map_mut(layer);
        let doomed_slots: Vec<MountSlot> = bucket
            .iter()
            .filter(|(_, item)| doomed_instances.contains(&item.item_instance_id))
            .map(|(&s, _)| s)
            .collect();
        for slot in doomed_slots {
            bucket.remove(&slot);
        }
    }
}
