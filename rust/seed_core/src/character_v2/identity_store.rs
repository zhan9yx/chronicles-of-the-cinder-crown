//! Persistent, deterministic, save/load-safe character identity & wardrobe store
//! with canonical FIPS 180-4 SHA-256 digests, reload parity, and F5/F9 save-slot
//! isolation (WP-AC20, Astra §19.2-§19.3).

use std::collections::{BTreeMap, BTreeSet};

use serde::{Deserialize, Serialize};
use thiserror::Error;

use crate::resident_protocol::{canonical_json, sha256_hex};

use super::appearance::{build_public_appearance_state, GeneratedNpcIdentity};
use super::loadout::{
    resolve_actor_rig_profile_id, CharacterLoadoutState, GarmentCatalogLookup, LoadoutError,
};
use super::types::{
    AppearanceRecipeV2, CharacterContractError, EquipTransactionState, PreparedLoadout,
    PublicAppearanceState, CHARACTER_V2_SCHEMA_VERSION,
};
use super::{contains_forbidden_text_hygiene, is_valid_slug, validate_appearance_recipe};

/// Errors produced by `CharacterIdentityStore` persistence, snapshot verification, and slot isolation.
#[derive(Debug, Clone, PartialEq, Error)]
pub enum IdentityStoreError {
    #[error("unsupported store schemaVersion {found}; expected {expected}")]
    UnsupportedSchemaVersion { found: u32, expected: u32 },
    #[error("invalid identifier '{value}' at '{path}'")]
    InvalidIdentifier { path: &'static str, value: String },
    #[error("record stable_id '{stable_id}' does not match appearance_recipe.actor_id '{recipe_actor_id}'")]
    StableIdMismatch {
        stable_id: String,
        recipe_actor_id: String,
    },
    #[error("revision mismatch for actor '{actor_id}': {detail}")]
    RevisionInconsistency { actor_id: String, detail: String },
    #[error("unknown save slot '{0}'")]
    UnknownSaveSlot(String),
    #[error("snapshot SHA-256 digest mismatch: expected '{expected}', computed '{actual}'")]
    DigestMismatch { expected: String, actual: String },
    #[error("character contract violation: {0:?}")]
    Contract(Vec<CharacterContractError>),
    #[error("loadout validation error: {0}")]
    Loadout(#[from] LoadoutError),
    #[error("JSON serialization or deserialization error: {0}")]
    Json(String),
}

/// Explicit record of a legacy or missing asset ID preserved without silent deletion (Astra §19.2).
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct RecoverableAssetGap {
    pub slot: String,
    pub original_id: String,
    pub reason: String,
}

/// Kind of committed command stored in per-actor receipt history.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum StoredCommandKind {
    Equipment,
    AppearanceEdit,
}

/// Persisted deterministic command receipt enabling idempotent replay even across F5/F9 reloads.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct StoredCommandReceipt {
    pub cmd_id: String,
    pub tx_id: String,
    pub kind: StoredCommandKind,
    pub actor_id: String,
    pub payload_hash: String,
    pub state: EquipTransactionState,
    pub previous_revision: u64,
    pub committed_revision: u64,
    pub post_state_digest: String,
    #[serde(default, skip_serializing_if = "Vec::is_empty")]
    pub consumed_item_ids: Vec<String>,
    #[serde(default, skip_serializing_if = "Vec::is_empty")]
    pub returned_item_ids: Vec<String>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub prepared_loadout: Option<PreparedLoadout>,
}

/// Committed authoritative state for a single player or NPC character (WP-AC20).
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CharacterRecord {
    pub stable_id: String,
    pub appearance_recipe: AppearanceRecipeV2,
    pub loadout_state: CharacterLoadoutState,
    pub appearance_revision: u64,
    pub loadout_revision: u64,
    pub generator_version: u32,
    #[serde(default)]
    pub applied_cmd_ids: BTreeSet<String>,
    #[serde(default)]
    pub command_receipts: BTreeMap<String, StoredCommandReceipt>,
    #[serde(default)]
    pub is_player: bool,
    #[serde(default)]
    pub is_named_npc: bool,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub culture_id: Option<String>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub role: Option<String>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub district_id: Option<String>,
    #[serde(default, skip_serializing_if = "Vec::is_empty")]
    pub missing_asset_gaps: Vec<RecoverableAssetGap>,
}

impl CharacterRecord {
    /// Construct and validate a new `CharacterRecord` from an `AppearanceRecipeV2` and loadout.
    pub fn new(
        appearance_recipe: AppearanceRecipeV2,
        loadout_state: CharacterLoadoutState,
    ) -> Result<Self, IdentityStoreError> {
        let stable_id = appearance_recipe.actor_id.clone();
        let appearance_revision = appearance_recipe.revision;
        let loadout_revision = loadout_state.revision();
        let generator_version = appearance_recipe.generator_version;

        let record = Self {
            stable_id,
            appearance_recipe,
            loadout_state,
            appearance_revision,
            loadout_revision,
            generator_version,
            applied_cmd_ids: BTreeSet::new(),
            command_receipts: BTreeMap::new(),
            is_player: false,
            is_named_npc: false,
            culture_id: None,
            role: None,
            district_id: None,
            missing_asset_gaps: Vec::new(),
        };
        record.validate()?;
        Ok(record)
    }

    /// Build a `CharacterRecord` directly from a WP-AC14 `GeneratedNpcIdentity`.
    pub fn from_generated_npc(
        identity: &GeneratedNpcIdentity,
        catalog: Option<&dyn GarmentCatalogLookup>,
    ) -> Result<Self, IdentityStoreError> {
        let loadout_state = CharacterLoadoutState::from_equipment_loadout(
            identity.loadout.clone(),
            &identity.recipe,
            catalog,
        )?;
        let mut record = Self::new(identity.recipe.clone(), loadout_state)?;
        record.culture_id = Some(identity.culture_id.clone());
        record.role = Some(identity.role.clone());
        record.district_id = identity.district_id.clone();
        Ok(record)
    }

    pub fn rig_profile_id(&self) -> String {
        resolve_actor_rig_profile_id(&self.appearance_recipe)
    }

    pub fn has_applied_command(&self, cmd_id: &str) -> bool {
        self.applied_cmd_ids.contains(cmd_id)
    }

    pub fn get_command_receipt(&self, cmd_id: &str) -> Option<&StoredCommandReceipt> {
        self.command_receipts.get(cmd_id)
    }

    /// Record a committed command receipt into this character's persistent idempotency log.
    pub fn record_command_receipt(&mut self, receipt: StoredCommandReceipt) {
        self.applied_cmd_ids.insert(receipt.cmd_id.clone());
        self.command_receipts
            .insert(receipt.cmd_id.clone(), receipt);
    }

    /// Fail-closed validation of recipe, loadout, revisions, and protected bodyMask invariants.
    pub fn validate(&self) -> Result<(), IdentityStoreError> {
        if contains_forbidden_text_hygiene(&self.stable_id) || !is_valid_slug(&self.stable_id) {
            return Err(IdentityStoreError::InvalidIdentifier {
                path: "stableId",
                value: self.stable_id.clone(),
            });
        }
        validate_appearance_recipe(&self.appearance_recipe)
            .map_err(IdentityStoreError::Contract)?;
        if self.stable_id != self.appearance_recipe.actor_id {
            return Err(IdentityStoreError::StableIdMismatch {
                stable_id: self.stable_id.clone(),
                recipe_actor_id: self.appearance_recipe.actor_id.clone(),
            });
        }
        self.loadout_state
            .validate_against_recipe(&self.appearance_recipe)?;
        if self.appearance_revision != self.appearance_recipe.revision {
            return Err(IdentityStoreError::RevisionInconsistency {
                actor_id: self.stable_id.clone(),
                detail: format!(
                    "appearance_revision {} != recipe.revision {}",
                    self.appearance_revision, self.appearance_recipe.revision
                ),
            });
        }
        if self.loadout_revision != self.loadout_state.revision() {
            return Err(IdentityStoreError::RevisionInconsistency {
                actor_id: self.stable_id.clone(),
                detail: format!(
                    "loadout_revision {} != loadout_state.revision {}",
                    self.loadout_revision,
                    self.loadout_state.revision()
                ),
            });
        }
        Ok(())
    }

    /// Construct a multiplayer-safe public appearance replication envelope (Astra §19.3)
    /// excluding private inventory bags, command logs, and internal RNG state.
    pub fn public_appearance_state(&self, catalog_version: &str) -> PublicAppearanceState {
        build_public_appearance_state(
            &self.appearance_recipe,
            self.loadout_state.loadout(),
            catalog_version,
        )
    }

    /// Compute canonical FIPS 180-4 SHA-256 digest of this character record.
    pub fn compute_record_digest(&self) -> Result<String, IdentityStoreError> {
        let val = serde_json::to_value(self)
            .map_err(|err| IdentityStoreError::Json(err.to_string()))?;
        Ok(sha256_hex(canonical_json(&val).as_bytes()))
    }
}

/// Tamper-evident F5/F9 snapshot envelope wrapping a `CharacterIdentityStore` with SHA-256 seal.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CharacterStoreSnapshot {
    pub schema_version: u32,
    pub slot_id: String,
    pub store: CharacterIdentityStore,
    pub digest_sha256: String,
}

/// Authoritative, save/load-safe registry of all committed player and NPC `CharacterRecord`s.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CharacterIdentityStore {
    pub schema_version: u32,
    pub slot_id: String,
    pub world_seed: String,
    pub catalog_version: String,
    pub records: BTreeMap<String, CharacterRecord>,
}

impl Default for CharacterIdentityStore {
    fn default() -> Self {
        Self::new("default", "cinder_crown_default_seed", "2026.12.22-v2")
    }
}

impl CharacterIdentityStore {
    pub fn new(
        slot_id: impl Into<String>,
        world_seed: impl Into<String>,
        catalog_version: impl Into<String>,
    ) -> Self {
        Self {
            schema_version: CHARACTER_V2_SCHEMA_VERSION,
            slot_id: slot_id.into(),
            world_seed: world_seed.into(),
            catalog_version: catalog_version.into(),
            records: BTreeMap::new(),
        }
    }

    pub fn slot_id(&self) -> &str {
        &self.slot_id
    }

    pub fn len(&self) -> usize {
        self.records.len()
    }

    pub fn is_empty(&self) -> bool {
        self.records.is_empty()
    }

    pub fn contains(&self, stable_id: &str) -> bool {
        self.records.contains_key(stable_id)
    }

    pub fn get(&self, stable_id: &str) -> Option<&CharacterRecord> {
        self.records.get(stable_id)
    }

    pub fn get_mut(&mut self, stable_id: &str) -> Option<&mut CharacterRecord> {
        self.records.get_mut(stable_id)
    }

    pub fn remove(&mut self, stable_id: &str) -> Option<CharacterRecord> {
        self.records.remove(stable_id)
    }

    pub fn actor_ids(&self) -> Vec<&str> {
        self.records.keys().map(String::as_str).collect()
    }

    /// Insert or replace a committed `CharacterRecord` after fail-closed validation.
    pub fn upsert_record(&mut self, record: CharacterRecord) -> Result<(), IdentityStoreError> {
        record.validate()?;
        self.records.insert(record.stable_id.clone(), record);
        Ok(())
    }

    /// Validate schema version and every stored `CharacterRecord`.
    pub fn validate_all(&self) -> Result<(), IdentityStoreError> {
        if self.schema_version != CHARACTER_V2_SCHEMA_VERSION {
            return Err(IdentityStoreError::UnsupportedSchemaVersion {
                found: self.schema_version,
                expected: CHARACTER_V2_SCHEMA_VERSION,
            });
        }
        if contains_forbidden_text_hygiene(&self.slot_id) || !is_valid_slug(&self.slot_id) {
            return Err(IdentityStoreError::InvalidIdentifier {
                path: "slotId",
                value: self.slot_id.clone(),
            });
        }
        for (key, record) in &self.records {
            if key != &record.stable_id {
                return Err(IdentityStoreError::StableIdMismatch {
                    stable_id: key.clone(),
                    recipe_actor_id: record.stable_id.clone(),
                });
            }
            record.validate()?;
        }
        Ok(())
    }

    /// Serialize store contents into deterministic canonical JSON (sorted object keys).
    pub fn to_canonical_json(&self) -> Result<String, IdentityStoreError> {
        let val = serde_json::to_value(self)
            .map_err(|err| IdentityStoreError::Json(err.to_string()))?;
        Ok(canonical_json(&val))
    }

    /// Compute canonical FIPS 180-4 SHA-256 hex digest of the entire store state.
    pub fn compute_store_digest(&self) -> Result<String, IdentityStoreError> {
        let canon = self.to_canonical_json()?;
        Ok(sha256_hex(canon.as_bytes()))
    }

    /// Export a tamper-evident F5 snapshot envelope containing a verified SHA-256 digest.
    pub fn export_snapshot(&self) -> Result<CharacterStoreSnapshot, IdentityStoreError> {
        self.validate_all()?;
        let digest_sha256 = self.compute_store_digest()?;
        Ok(CharacterStoreSnapshot {
            schema_version: CHARACTER_V2_SCHEMA_VERSION,
            slot_id: self.slot_id.clone(),
            store: self.clone(),
            digest_sha256,
        })
    }

    /// Serialize a tamper-evident F5 snapshot JSON string.
    pub fn to_snapshot_json(&self) -> Result<String, IdentityStoreError> {
        let snapshot = self.export_snapshot()?;
        let val = serde_json::to_value(&snapshot)
            .map_err(|err| IdentityStoreError::Json(err.to_string()))?;
        Ok(canonical_json(&val))
    }

    /// Parse, digest-verify, and contract-validate a snapshot JSON string (F9 load).
    pub fn from_snapshot_json(json: &str) -> Result<Self, IdentityStoreError> {
        let snapshot: CharacterStoreSnapshot =
            serde_json::from_str(json).map_err(|err| IdentityStoreError::Json(err.to_string()))?;
        if snapshot.schema_version != CHARACTER_V2_SCHEMA_VERSION {
            return Err(IdentityStoreError::UnsupportedSchemaVersion {
                found: snapshot.schema_version,
                expected: CHARACTER_V2_SCHEMA_VERSION,
            });
        }
        snapshot.store.validate_all()?;
        let actual_digest = snapshot.store.compute_store_digest()?;
        if actual_digest != snapshot.digest_sha256 {
            return Err(IdentityStoreError::DigestMismatch {
                expected: snapshot.digest_sha256,
                actual: actual_digest,
            });
        }
        Ok(snapshot.store)
    }

    /// Atomically replace `&mut self` from a verified snapshot JSON string.
    /// If parsing, digest verification, or contract validation fails, `&mut self` is 100% untouched.
    pub fn restore_into_slot(&mut self, snapshot_json: &str) -> Result<String, IdentityStoreError> {
        let validated = Self::from_snapshot_json(snapshot_json)?;
        let digest = validated.compute_store_digest()?;
        *self = validated;
        Ok(digest)
    }

    /// Build multiplayer-safe public appearance replication map across all actors in the store.
    pub fn public_appearance_states(&self) -> BTreeMap<String, PublicAppearanceState> {
        self.records
            .iter()
            .map(|(id, rec)| {
                (
                    id.clone(),
                    rec.public_appearance_state(&self.catalog_version),
                )
            })
            .collect()
    }
}

/// Isolated F5/F9 save-slot vault preventing cross-slot state bleed and supporting atomic rollback.
#[derive(Debug, Clone, Default, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SaveSlotVault {
    slots: BTreeMap<String, String>,
}

impl SaveSlotVault {
    pub fn new() -> Self {
        Self {
            slots: BTreeMap::new(),
        }
    }

    pub fn slot_ids(&self) -> Vec<&str> {
        self.slots.keys().map(String::as_str).collect()
    }

    pub fn contains_slot(&self, slot_id: &str) -> bool {
        self.slots.contains_key(slot_id)
    }

    /// Persist a digest-sealed snapshot of `store` into `slot_id` without mutating any other slot.
    pub fn save_slot(
        &mut self,
        slot_id: &str,
        store: &CharacterIdentityStore,
    ) -> Result<String, IdentityStoreError> {
        if contains_forbidden_text_hygiene(slot_id) || !is_valid_slug(slot_id) {
            return Err(IdentityStoreError::InvalidIdentifier {
                path: "slotId",
                value: slot_id.to_string(),
            });
        }
        let mut scoped = store.clone();
        scoped.slot_id = slot_id.to_string();
        let digest = scoped.compute_store_digest()?;
        let json = scoped.to_snapshot_json()?;
        self.slots.insert(slot_id.to_string(), json);
        Ok(digest)
    }

    /// Load an isolated `CharacterIdentityStore` copy from `slot_id` with full SHA-256 verification.
    pub fn load_slot(&self, slot_id: &str) -> Result<CharacterIdentityStore, IdentityStoreError> {
        let json = self
            .slots
            .get(slot_id)
            .ok_or_else(|| IdentityStoreError::UnknownSaveSlot(slot_id.to_string()))?;
        CharacterIdentityStore::from_snapshot_json(json)
    }

    /// Atomically restore `active_store` from `slot_id`; leaves `active_store` untouched on error.
    pub fn restore_active_from_slot(
        &self,
        slot_id: &str,
        active_store: &mut CharacterIdentityStore,
    ) -> Result<String, IdentityStoreError> {
        let json = self
            .slots
            .get(slot_id)
            .ok_or_else(|| IdentityStoreError::UnknownSaveSlot(slot_id.to_string()))?;
        active_store.restore_into_slot(json)
    }

    /// Read the verified SHA-256 digest stored in `slot_id`.
    pub fn slot_digest(&self, slot_id: &str) -> Result<String, IdentityStoreError> {
        let loaded = self.load_slot(slot_id)?;
        loaded.compute_store_digest()
    }

    /// Overwrite raw slot bytes (intended for negative tamper-detection tests).
    pub fn inject_raw_slot_json(&mut self, slot_id: impl Into<String>, raw_json: impl Into<String>) {
        self.slots.insert(slot_id.into(), raw_json.into());
    }
}
