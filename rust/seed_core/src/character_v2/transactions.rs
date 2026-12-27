//! Explicit two-phase atomic equipment and appearance transaction engine
//! (`prepare / commit / abort`) with strict command idempotency, conflict
//! detection, and cross-actor fail-closed enforcement (WP-AC20, Astra §17, §19.1).

use std::collections::BTreeMap;

use serde::{Deserialize, Serialize};
use thiserror::Error;

use crate::resident_protocol::{canonical_json, sha256_hex};

use super::appearance::{
    AppearanceDraft, EYE_SHAPE_ALLOWLIST_6, FACE_ACCESSORY_ALLOWLIST_4, MOUTH_STYLE_ALLOWLIST_6,
    NOSE_STYLE_ALLOWLIST_6,
};
use super::identity_store::{
    CharacterIdentityStore, CharacterRecord, IdentityStoreError, StoredCommandKind,
    StoredCommandReceipt,
};
use super::loadout::{
    ActorInventory, CharacterLoadoutState, GarmentCatalogLookup, LoadoutError, LoadoutOp,
    WearableFitValidator,
};
use super::types::{
    AppearanceRecipeV2, BodyProfileRecipe, CharacterContractError, EquipTransactionState,
    EyePupilStyle, PaletteIdBundle, PreparedLoadout, SpeciesAttachmentSpec, SurfaceMarkSpec,
    HEIGHT_CM_MAX, HEIGHT_CM_MIN,
};
use super::{contains_forbidden_text_hygiene, is_valid_slug, validate_appearance_recipe};

/// Structured fail-closed transaction errors for `EquipmentTransactionManager`.
#[derive(Debug, Clone, PartialEq, Error)]
pub enum TxError {
    #[error("invalid commandId '{0}': must be a valid canonical SlugId without forbidden characters")]
    InvalidCommandId(String),
    #[error("invalid actorId '{0}': must be a valid canonical SlugId without forbidden characters")]
    InvalidActorId(String),
    #[error("unknown actor '{0}' in character identity store")]
    UnknownActor(String),
    #[error("unknown transaction '{0}'")]
    UnknownTransaction(String),
    #[error("transaction '{tx_id}' is not pending (current state: {state:?})")]
    TransactionNotPending {
        tx_id: String,
        state: EquipTransactionState,
    },
    #[error("actor '{actor_id}' already has an uncommitted pending transaction '{existing_tx_id}'")]
    PendingTransactionConflict {
        actor_id: String,
        existing_tx_id: String,
    },
    #[error("revision mismatch for actor '{actor_id}': expected {expected}, actual {actual}")]
    RevisionMismatch {
        actor_id: String,
        expected: u64,
        actual: u64,
    },
    #[error("cross-actor violation: expected actor '{expected_actor_id}', attempted '{attempted_actor_id}' ({detail})")]
    CrossActorViolation {
        expected_actor_id: String,
        attempted_actor_id: String,
        detail: String,
    },
    #[error("command_conflict for cmd_id '{cmd_id}': payload hash '{attempted_payload_hash}' differs from prior '{existing_payload_hash}'")]
    CommandConflict {
        cmd_id: String,
        existing_payload_hash: String,
        attempted_payload_hash: String,
    },
    #[error("committed state or inventory for actor '{actor_id}' diverged since prepare of tx '{tx_id}'")]
    StateDivergedSincePrepare { actor_id: String, tx_id: String },
    #[error("loadout validation failed: {0}")]
    Loadout(#[from] LoadoutError),
    #[error("appearance contract validation failed: {0:?}")]
    AppearanceContract(Vec<CharacterContractError>),
    #[error("identity store error: {0}")]
    IdentityStore(#[from] IdentityStoreError),
    #[error("serialization or digest error: {0}")]
    DigestError(String),
}

/// Public lock token returned by `prepare_equipment_tx` prior to atomic commit or abort.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct PreparedEquipmentTx {
    pub tx_id: String,
    pub cmd_id: String,
    pub actor_id: String,
    pub payload_hash: String,
    pub expected_revision: u64,
    pub target_revision: u64,
    pub pre_state_digest: String,
    pub prepared_loadout: PreparedLoadout,
    pub state: EquipTransactionState,
    pub is_idempotent_replay: bool,
}

/// Immutable receipt produced upon committing (or replaying) an equipment transaction.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct EquipmentTxReceipt {
    pub tx_id: String,
    pub cmd_id: String,
    pub actor_id: String,
    pub payload_hash: String,
    pub state: EquipTransactionState,
    pub previous_revision: u64,
    pub committed_revision: u64,
    pub consumed_item_ids: Vec<String>,
    pub returned_item_ids: Vec<String>,
    pub prepared_loadout: PreparedLoadout,
    pub post_state_digest: String,
}

/// Receipt emitted when a pending transaction is cleanly aborted with zero state mutation.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct AbortedTxReceipt {
    pub tx_id: String,
    pub cmd_id: String,
    pub actor_id: String,
    pub state: EquipTransactionState,
    pub preserved_revision: u64,
    pub preserved_state_digest: String,
}

fn deserialize_nullable_patch<'de, D, T>(deserializer: D) -> Result<Option<Option<T>>, D::Error>
where
    D: serde::Deserializer<'de>,
    T: serde::Deserialize<'de>,
{
    Ok(Some(Option::<T>::deserialize(deserializer)?))
}

/// Targeted field patch for player character creator appearance edits (`AppearanceEditTx`).
#[derive(Debug, Clone, Default, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct AppearancePatch {
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub face_preset_id: Option<String>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub face_style: Option<String>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub eye_shape_id: Option<String>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub nose_style_id: Option<String>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub mouth_style_id: Option<String>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub hairstyle_id: Option<String>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub eyebrow_id: Option<String>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub beard_id: Option<Option<String>>,
    #[serde(
        default,
        skip_serializing_if = "Option::is_none",
        deserialize_with = "deserialize_nullable_patch"
    )]
    pub face_accessory_id: Option<Option<String>>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub ear_horn_attachment_id: Option<Option<String>>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub body_profile: Option<BodyProfileRecipe>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub reference_stature_m: Option<f32>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub skin_tone_hex: Option<String>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub hair_color_hex: Option<String>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub eye_iris_hex: Option<String>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub eye_pupil_style: Option<EyePupilStyle>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub eyebrow_color_hex: Option<String>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub beard_color_hex: Option<Option<String>>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub tattoo_scar_id: Option<Option<String>>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub marks: Option<Vec<SurfaceMarkSpec>>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub species_attachments: Option<Vec<SpeciesAttachmentSpec>>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub palette_ids: Option<Option<PaletteIdBundle>>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub palette_channels: Option<BTreeMap<String, String>>,
}

/// Atomic player character creator appearance edit operation (`AppearanceEditTx`).
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(tag = "op", rename_all = "snake_case")]
pub enum AppearanceEditOp {
    /// Apply a temporary `AppearanceDraft` working copy built in the creator UI.
    ApplyDraft(AppearanceDraft),
    /// Replace the actor's full validated `AppearanceRecipeV2`.
    ReplaceRecipe(AppearanceRecipeV2),
    /// Apply a targeted subset of validated appearance attribute changes.
    Patch(AppearancePatch),
}

/// Public lock token returned by `prepare_appearance_tx` prior to atomic commit or abort.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct PreparedAppearanceTx {
    pub tx_id: String,
    pub cmd_id: String,
    pub actor_id: String,
    pub payload_hash: String,
    pub expected_revision: u64,
    pub target_revision: u64,
    pub pre_state_digest: String,
    pub candidate_recipe: AppearanceRecipeV2,
    pub state: EquipTransactionState,
    pub is_idempotent_replay: bool,
}

/// Immutable receipt produced upon committing (or replaying) an `AppearanceEditTx`.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct AppearanceTxReceipt {
    pub tx_id: String,
    pub cmd_id: String,
    pub actor_id: String,
    pub payload_hash: String,
    pub state: EquipTransactionState,
    pub previous_revision: u64,
    pub committed_revision: u64,
    pub committed_hairstyle_id: String,
    pub post_state_digest: String,
}

#[derive(Debug, Clone)]
struct PendingEquipmentEntry {
    token: PreparedEquipmentTx,
    staged_loadout: CharacterLoadoutState,
    staged_inventory: ActorInventory,
    consumed_item_ids: Vec<String>,
    returned_item_ids: Vec<String>,
}

#[derive(Debug, Clone)]
struct PendingAppearanceEntry {
    token: PreparedAppearanceTx,
    staged_recipe: AppearanceRecipeV2,
}

/// Authoritative 2-phase transaction coordinator for both equipment mutations and
/// player character creator appearance edits (`prepare / commit / abort`).
#[derive(Debug, Clone, Default)]
pub struct EquipmentTransactionManager {
    pending_equipment: BTreeMap<String, PendingEquipmentEntry>,
    pending_equipment_by_cmd: BTreeMap<String, String>,
    pending_equipment_by_actor: BTreeMap<String, String>,
    equipment_receipts_by_cmd: BTreeMap<String, EquipmentTxReceipt>,
    equipment_receipts_by_tx: BTreeMap<String, EquipmentTxReceipt>,

    pending_appearance: BTreeMap<String, PendingAppearanceEntry>,
    pending_appearance_by_cmd: BTreeMap<String, String>,
    pending_appearance_by_actor: BTreeMap<String, String>,
    appearance_receipts_by_cmd: BTreeMap<String, AppearanceTxReceipt>,
    appearance_receipts_by_tx: BTreeMap<String, AppearanceTxReceipt>,
}

impl EquipmentTransactionManager {
    pub fn new() -> Self {
        Self::default()
    }

    pub fn pending_equipment_count(&self) -> usize {
        self.pending_equipment.len()
    }

    pub fn pending_appearance_count(&self) -> usize {
        self.pending_appearance.len()
    }

    pub fn has_pending_equipment_for_actor(&self, actor_id: &str) -> bool {
        self.pending_equipment_by_actor.contains_key(actor_id)
    }

    pub fn has_pending_appearance_for_actor(&self, actor_id: &str) -> bool {
        self.pending_appearance_by_actor.contains_key(actor_id)
    }

    pub fn get_equipment_receipt(&self, cmd_id: &str) -> Option<&EquipmentTxReceipt> {
        self.equipment_receipts_by_cmd.get(cmd_id)
    }

    pub fn get_appearance_receipt(&self, cmd_id: &str) -> Option<&AppearanceTxReceipt> {
        self.appearance_receipts_by_cmd.get(cmd_id)
    }

    /// Phase 1 (Equipment): Validate ownership, slot/layer rules, protected zones, and fit
    /// invariants, locking a `PreparedEquipmentTx` token WITHOUT mutating `inventory` or `store`.
    ///
    /// Replaying an already-committed `cmd_id` with identical `(actor_id, op)` returns an
    /// idempotent replay token pointing to the cached receipt without touching state.
    #[allow(clippy::too_many_arguments)]
    pub fn prepare_equipment_tx(
        &mut self,
        cmd_id: &str,
        actor_id: &str,
        expected_revision: Option<u64>,
        op: LoadoutOp,
        inventory: &ActorInventory,
        store: &CharacterIdentityStore,
        catalog: &dyn GarmentCatalogLookup,
        fit_validator: &dyn WearableFitValidator,
    ) -> Result<PreparedEquipmentTx, TxError> {
        validate_cmd_and_actor_ids(cmd_id, actor_id)?;
        let payload_hash = compute_payload_hash(&op)?;

        // 1. Check in-memory committed receipts (strict idempotency + cross-actor + conflict).
        if let Some(cached) = self.equipment_receipts_by_cmd.get(cmd_id) {
            return verify_and_build_equipment_replay(cached, cmd_id, actor_id, &payload_hash);
        }
        if let Some(other) = self.appearance_receipts_by_cmd.get(cmd_id) {
            if other.actor_id != actor_id {
                return Err(TxError::CrossActorViolation {
                    expected_actor_id: other.actor_id.clone(),
                    attempted_actor_id: actor_id.to_string(),
                    detail: format!("cmd_id '{cmd_id}' belongs to another actor"),
                });
            }
            return Err(TxError::CommandConflict {
                cmd_id: cmd_id.to_string(),
                existing_payload_hash: other.payload_hash.clone(),
                attempted_payload_hash: payload_hash,
            });
        }

        // 2. Check in-memory pending transactions for idempotent retry or conflict.
        if let Some(existing_tx_id) = self.pending_equipment_by_cmd.get(cmd_id) {
            if let Some(pending) = self.pending_equipment.get(existing_tx_id) {
                if pending.token.actor_id != actor_id {
                    return Err(TxError::CrossActorViolation {
                        expected_actor_id: pending.token.actor_id.clone(),
                        attempted_actor_id: actor_id.to_string(),
                        detail: format!("pending cmd_id '{cmd_id}' belongs to another actor"),
                    });
                }
                if pending.token.payload_hash != payload_hash {
                    return Err(TxError::CommandConflict {
                        cmd_id: cmd_id.to_string(),
                        existing_payload_hash: pending.token.payload_hash.clone(),
                        attempted_payload_hash: payload_hash,
                    });
                }
                return Ok(pending.token.clone());
            }
        }

        // 3. Check persisted command receipts in `store` so idempotency survives F5/F9 reloads.
        if let Some((owner_id, stored)) = find_persisted_receipt(store, cmd_id) {
            if owner_id != actor_id {
                return Err(TxError::CrossActorViolation {
                    expected_actor_id: owner_id.to_string(),
                    attempted_actor_id: actor_id.to_string(),
                    detail: format!("persisted cmd_id '{cmd_id}' belongs to another actor"),
                });
            }
            if stored.kind != StoredCommandKind::Equipment || stored.payload_hash != payload_hash {
                return Err(TxError::CommandConflict {
                    cmd_id: cmd_id.to_string(),
                    existing_payload_hash: stored.payload_hash.clone(),
                    attempted_payload_hash: payload_hash,
                });
            }
            if let Some(prepared_loadout) = stored.prepared_loadout.clone() {
                let receipt = EquipmentTxReceipt {
                    tx_id: stored.tx_id.clone(),
                    cmd_id: stored.cmd_id.clone(),
                    actor_id: stored.actor_id.clone(),
                    payload_hash: stored.payload_hash.clone(),
                    state: stored.state,
                    previous_revision: stored.previous_revision,
                    committed_revision: stored.committed_revision,
                    consumed_item_ids: stored.consumed_item_ids.clone(),
                    returned_item_ids: stored.returned_item_ids.clone(),
                    prepared_loadout,
                    post_state_digest: stored.post_state_digest.clone(),
                };
                self.equipment_receipts_by_cmd
                    .insert(receipt.cmd_id.clone(), receipt.clone());
                self.equipment_receipts_by_tx
                    .insert(receipt.tx_id.clone(), receipt.clone());
                return Ok(build_equipment_replay_token(&receipt));
            }
        }

        // 4. Verify actor existence, inventory ownership, concurrency lock, and revision.
        let record = store
            .get(actor_id)
            .ok_or_else(|| TxError::UnknownActor(actor_id.to_string()))?;

        if inventory.actor_id() != actor_id {
            return Err(TxError::CrossActorViolation {
                expected_actor_id: actor_id.to_string(),
                attempted_actor_id: inventory.actor_id().to_string(),
                detail: "inventory container belongs to a different actor".to_string(),
            });
        }
        if let Some(existing_tx_id) = self.pending_equipment_by_actor.get(actor_id) {
            return Err(TxError::PendingTransactionConflict {
                actor_id: actor_id.to_string(),
                existing_tx_id: existing_tx_id.clone(),
            });
        }
        if let Some(exp_rev) = expected_revision {
            if exp_rev != record.loadout_revision {
                return Err(TxError::RevisionMismatch {
                    actor_id: actor_id.to_string(),
                    expected: exp_rev,
                    actual: record.loadout_revision,
                });
            }
        }

        // 5. Simulate transition purely on cloned state & inventory (ZERO mutation on failure!).
        let rig_profile_id = record.rig_profile_id();
        let simulated = record
            .loadout_state
            .simulate_operation(
                &record.appearance_recipe,
                &op,
                inventory,
                catalog,
                fit_validator,
                &rig_profile_id,
                cmd_id,
            )
            .map_err(map_loadout_error_to_tx_error)?;

        let pre_state_digest = compute_actor_equipment_digest(record, inventory)?;
        let tx_id = derive_tx_id("eqtx", cmd_id, actor_id, record.loadout_revision);

        let token = PreparedEquipmentTx {
            tx_id: tx_id.clone(),
            cmd_id: cmd_id.to_string(),
            actor_id: actor_id.to_string(),
            payload_hash,
            expected_revision: record.loadout_revision,
            target_revision: simulated.next_state.revision(),
            pre_state_digest,
            prepared_loadout: simulated.prepared_loadout,
            state: EquipTransactionState::Prepared,
            is_idempotent_replay: false,
        };

        self.pending_equipment_by_cmd
            .insert(cmd_id.to_string(), tx_id.clone());
        self.pending_equipment_by_actor
            .insert(actor_id.to_string(), tx_id.clone());
        self.pending_equipment.insert(
            tx_id,
            PendingEquipmentEntry {
                token: token.clone(),
                staged_loadout: simulated.next_state,
                staged_inventory: simulated.next_inventory,
                consumed_item_ids: simulated.consumed_item_ids,
                returned_item_ids: simulated.returned_item_ids,
            },
        );

        Ok(token)
    }

    /// Phase 2 (Equipment Commit): Atomically transfer items between `inventory` and `store`,
    /// increment `loadout_revision`, persist the `cmd_id` idempotency receipt, and return the
    /// immutable `EquipmentTxReceipt`.
    ///
    /// Replaying `commit_equipment_tx` on an already-committed `tx_id` for the same `actor_id`
    /// returns the exact cached receipt with ZERO duplicate inventory deduction!
    pub fn commit_equipment_tx(
        &mut self,
        tx_id: &str,
        actor_id: &str,
        inventory: &mut ActorInventory,
        store: &mut CharacterIdentityStore,
    ) -> Result<EquipmentTxReceipt, TxError> {
        // 1. Idempotent commit replay check (exact cached receipt, zero mutation).
        if let Some(cached) = self.equipment_receipts_by_tx.get(tx_id) {
            if cached.actor_id != actor_id {
                return Err(TxError::CrossActorViolation {
                    expected_actor_id: cached.actor_id.clone(),
                    attempted_actor_id: actor_id.to_string(),
                    detail: format!("committed tx '{tx_id}' belongs to another actor"),
                });
            }
            if inventory.actor_id() != actor_id {
                return Err(TxError::CrossActorViolation {
                    expected_actor_id: actor_id.to_string(),
                    attempted_actor_id: inventory.actor_id().to_string(),
                    detail: "inventory container belongs to a different actor".to_string(),
                });
            }
            return Ok(cached.clone());
        }

        // 2. Validate pending transaction WITHOUT removing it yet (fail-closed preserves lock).
        let (expected_actor_id, expected_revision, pre_state_digest) = {
            let pending = self
                .pending_equipment
                .get(tx_id)
                .ok_or_else(|| TxError::UnknownTransaction(tx_id.to_string()))?;
            (
                pending.token.actor_id.clone(),
                pending.token.expected_revision,
                pending.token.pre_state_digest.clone(),
            )
        };

        if expected_actor_id != actor_id {
            return Err(TxError::CrossActorViolation {
                expected_actor_id,
                attempted_actor_id: actor_id.to_string(),
                detail: format!("cannot commit pending equipment tx '{tx_id}' for another actor"),
            });
        }
        if inventory.actor_id() != actor_id {
            return Err(TxError::CrossActorViolation {
                expected_actor_id: actor_id.to_string(),
                attempted_actor_id: inventory.actor_id().to_string(),
                detail: "inventory container does not match transaction actor".to_string(),
            });
        }

        {
            let record = store
                .get(actor_id)
                .ok_or_else(|| TxError::UnknownActor(actor_id.to_string()))?;
            if record.loadout_revision != expected_revision {
                return Err(TxError::RevisionMismatch {
                    actor_id: actor_id.to_string(),
                    expected: expected_revision,
                    actual: record.loadout_revision,
                });
            }
            let current_digest = compute_actor_equipment_digest(record, inventory)?;
            if current_digest != pre_state_digest {
                return Err(TxError::StateDivergedSincePrepare {
                    actor_id: actor_id.to_string(),
                    tx_id: tx_id.to_string(),
                });
            }
        }

        // 3. All pre-commit checks succeeded: pop pending entry and commit atomically.
        let pending = self
            .pending_equipment
            .remove(tx_id)
            .ok_or_else(|| TxError::UnknownTransaction(tx_id.to_string()))?;
        self.pending_equipment_by_cmd.remove(&pending.token.cmd_id);
        self.pending_equipment_by_actor.remove(actor_id);

        let record = store
            .get_mut(actor_id)
            .ok_or_else(|| TxError::UnknownActor(actor_id.to_string()))?;

        let previous_revision = record.loadout_revision;
        let committed_revision = pending.staged_loadout.revision();
        record.loadout_state = pending.staged_loadout;
        record.loadout_revision = committed_revision;
        *inventory = pending.staged_inventory;

        let mut committed_prepared = pending.token.prepared_loadout;
        committed_prepared.transaction_state = EquipTransactionState::Committed;

        let post_state_digest = compute_actor_equipment_digest(record, inventory)?;

        let receipt = EquipmentTxReceipt {
            tx_id: pending.token.tx_id.clone(),
            cmd_id: pending.token.cmd_id.clone(),
            actor_id: actor_id.to_string(),
            payload_hash: pending.token.payload_hash.clone(),
            state: EquipTransactionState::Committed,
            previous_revision,
            committed_revision,
            consumed_item_ids: pending.consumed_item_ids,
            returned_item_ids: pending.returned_item_ids,
            prepared_loadout: committed_prepared,
            post_state_digest,
        };

        record.record_command_receipt(StoredCommandReceipt {
            cmd_id: receipt.cmd_id.clone(),
            tx_id: receipt.tx_id.clone(),
            kind: StoredCommandKind::Equipment,
            actor_id: receipt.actor_id.clone(),
            payload_hash: receipt.payload_hash.clone(),
            state: receipt.state,
            previous_revision: receipt.previous_revision,
            committed_revision: receipt.committed_revision,
            post_state_digest: receipt.post_state_digest.clone(),
            consumed_item_ids: receipt.consumed_item_ids.clone(),
            returned_item_ids: receipt.returned_item_ids.clone(),
            prepared_loadout: Some(receipt.prepared_loadout.clone()),
        });

        self.equipment_receipts_by_cmd
            .insert(receipt.cmd_id.clone(), receipt.clone());
        self.equipment_receipts_by_tx
            .insert(receipt.tx_id.clone(), receipt.clone());

        Ok(receipt)
    }

    /// Phase 2 (Equipment Abort): Release a pending transaction lock with ZERO state or inventory
    /// mutation (`before_hash == after_hash`). Rejects cross-actor abort attempts fail-closed.
    pub fn abort_equipment_tx(
        &mut self,
        tx_id: &str,
        actor_id: &str,
        store: &CharacterIdentityStore,
    ) -> Result<AbortedTxReceipt, TxError> {
        if let Some(committed) = self.equipment_receipts_by_tx.get(tx_id) {
            if committed.actor_id != actor_id {
                return Err(TxError::CrossActorViolation {
                    expected_actor_id: committed.actor_id.clone(),
                    attempted_actor_id: actor_id.to_string(),
                    detail: format!("tx '{tx_id}' belongs to another actor"),
                });
            }
            return Err(TxError::TransactionNotPending {
                tx_id: tx_id.to_string(),
                state: committed.state,
            });
        }

        let expected_actor_id = {
            let pending = self
                .pending_equipment
                .get(tx_id)
                .ok_or_else(|| TxError::UnknownTransaction(tx_id.to_string()))?;
            pending.token.actor_id.clone()
        };

        if expected_actor_id != actor_id {
            return Err(TxError::CrossActorViolation {
                expected_actor_id,
                attempted_actor_id: actor_id.to_string(),
                detail: format!("cannot abort pending equipment tx '{tx_id}' for another actor"),
            });
        }

        let pending = self
            .pending_equipment
            .remove(tx_id)
            .ok_or_else(|| TxError::UnknownTransaction(tx_id.to_string()))?;
        self.pending_equipment_by_cmd.remove(&pending.token.cmd_id);
        self.pending_equipment_by_actor.remove(actor_id);

        let record = store
            .get(actor_id)
            .ok_or_else(|| TxError::UnknownActor(actor_id.to_string()))?;
        let preserved_state_digest = record.compute_record_digest()?;

        Ok(AbortedTxReceipt {
            tx_id: pending.token.tx_id,
            cmd_id: pending.token.cmd_id,
            actor_id: actor_id.to_string(),
            state: EquipTransactionState::Aborted,
            preserved_revision: record.loadout_revision,
            preserved_state_digest,
        })
    }

    /// Post-commit lifecycle transition (`Committed -> Mounted`) once Godot/JS mounts the planned
    /// garment nodes cleanly (Astra §19.1).
    pub fn mark_equipment_mounted(
        &mut self,
        tx_id: &str,
        actor_id: &str,
        store: &mut CharacterIdentityStore,
    ) -> Result<EquipmentTxReceipt, TxError> {
        self.update_committed_equipment_state(tx_id, actor_id, EquipTransactionState::Mounted, store)
    }

    /// Post-commit presentation failure transition (`Committed -> ProjectionFailed`).
    /// Preserves authoritative committed state & inventory without double-deduction so the view
    /// layer can reload cleanly from authoritative state (Astra §19.1).
    pub fn mark_equipment_projection_failed(
        &mut self,
        tx_id: &str,
        actor_id: &str,
        store: &mut CharacterIdentityStore,
    ) -> Result<EquipmentTxReceipt, TxError> {
        self.update_committed_equipment_state(
            tx_id,
            actor_id,
            EquipTransactionState::ProjectionFailed,
            store,
        )
    }

    fn update_committed_equipment_state(
        &mut self,
        tx_id: &str,
        actor_id: &str,
        next_state: EquipTransactionState,
        store: &mut CharacterIdentityStore,
    ) -> Result<EquipmentTxReceipt, TxError> {
        let mut receipt = self
            .equipment_receipts_by_tx
            .get(tx_id)
            .cloned()
            .ok_or_else(|| TxError::UnknownTransaction(tx_id.to_string()))?;
        if receipt.actor_id != actor_id {
            return Err(TxError::CrossActorViolation {
                expected_actor_id: receipt.actor_id,
                attempted_actor_id: actor_id.to_string(),
                detail: format!("cannot update projection state of tx '{tx_id}' for another actor"),
            });
        }
        receipt.state = next_state;
        receipt.prepared_loadout.transaction_state = next_state;

        self.equipment_receipts_by_tx
            .insert(receipt.tx_id.clone(), receipt.clone());
        self.equipment_receipts_by_cmd
            .insert(receipt.cmd_id.clone(), receipt.clone());

        if let Some(record) = store.get_mut(actor_id) {
            if let Some(stored) = record.command_receipts.get_mut(&receipt.cmd_id) {
                stored.state = next_state;
                if let Some(pl) = stored.prepared_loadout.as_mut() {
                    pl.transaction_state = next_state;
                }
            }
        }
        Ok(receipt)
    }

    /// Phase 1 (`AppearanceEditTx`): Validate a player character creator draft/patch/recipe
    /// and lock a `PreparedAppearanceTx` token WITHOUT mutating `store` (Astra §17).
    pub fn prepare_appearance_tx(
        &mut self,
        cmd_id: &str,
        actor_id: &str,
        expected_revision: Option<u64>,
        op: AppearanceEditOp,
        store: &CharacterIdentityStore,
    ) -> Result<PreparedAppearanceTx, TxError> {
        validate_cmd_and_actor_ids(cmd_id, actor_id)?;
        let payload_hash = compute_payload_hash(&op)?;

        // 1. Check in-memory committed receipts.
        if let Some(cached) = self.appearance_receipts_by_cmd.get(cmd_id) {
            if cached.actor_id != actor_id {
                return Err(TxError::CrossActorViolation {
                    expected_actor_id: cached.actor_id.clone(),
                    attempted_actor_id: actor_id.to_string(),
                    detail: format!("cmd_id '{cmd_id}' belongs to another actor"),
                });
            }
            if cached.payload_hash != payload_hash {
                return Err(TxError::CommandConflict {
                    cmd_id: cmd_id.to_string(),
                    existing_payload_hash: cached.payload_hash.clone(),
                    attempted_payload_hash: payload_hash,
                });
            }
            let record = store
                .get(actor_id)
                .ok_or_else(|| TxError::UnknownActor(actor_id.to_string()))?;
            return Ok(PreparedAppearanceTx {
                tx_id: cached.tx_id.clone(),
                cmd_id: cached.cmd_id.clone(),
                actor_id: cached.actor_id.clone(),
                payload_hash: cached.payload_hash.clone(),
                expected_revision: cached.previous_revision,
                target_revision: cached.committed_revision,
                pre_state_digest: cached.post_state_digest.clone(),
                candidate_recipe: record.appearance_recipe.clone(),
                state: cached.state,
                is_idempotent_replay: true,
            });
        }
        if let Some(other) = self.equipment_receipts_by_cmd.get(cmd_id) {
            if other.actor_id != actor_id {
                return Err(TxError::CrossActorViolation {
                    expected_actor_id: other.actor_id.clone(),
                    attempted_actor_id: actor_id.to_string(),
                    detail: format!("cmd_id '{cmd_id}' belongs to another actor"),
                });
            }
            return Err(TxError::CommandConflict {
                cmd_id: cmd_id.to_string(),
                existing_payload_hash: other.payload_hash.clone(),
                attempted_payload_hash: payload_hash,
            });
        }

        // 2. Check in-memory pending appearance transactions.
        if let Some(existing_tx_id) = self.pending_appearance_by_cmd.get(cmd_id) {
            if let Some(pending) = self.pending_appearance.get(existing_tx_id) {
                if pending.token.actor_id != actor_id {
                    return Err(TxError::CrossActorViolation {
                        expected_actor_id: pending.token.actor_id.clone(),
                        attempted_actor_id: actor_id.to_string(),
                        detail: format!("pending cmd_id '{cmd_id}' belongs to another actor"),
                    });
                }
                if pending.token.payload_hash != payload_hash {
                    return Err(TxError::CommandConflict {
                        cmd_id: cmd_id.to_string(),
                        existing_payload_hash: pending.token.payload_hash.clone(),
                        attempted_payload_hash: payload_hash,
                    });
                }
                return Ok(pending.token.clone());
            }
        }

        // 3. Check persisted command receipts in `store` across cold F5/F9 reloads.
        if let Some((owner_id, stored)) = find_persisted_receipt(store, cmd_id) {
            if owner_id != actor_id {
                return Err(TxError::CrossActorViolation {
                    expected_actor_id: owner_id.to_string(),
                    attempted_actor_id: actor_id.to_string(),
                    detail: format!("persisted cmd_id '{cmd_id}' belongs to another actor"),
                });
            }
            if stored.kind != StoredCommandKind::AppearanceEdit
                || stored.payload_hash != payload_hash
            {
                return Err(TxError::CommandConflict {
                    cmd_id: cmd_id.to_string(),
                    existing_payload_hash: stored.payload_hash.clone(),
                    attempted_payload_hash: payload_hash,
                });
            }
            let record = store
                .get(actor_id)
                .ok_or_else(|| TxError::UnknownActor(actor_id.to_string()))?;
            let receipt = AppearanceTxReceipt {
                tx_id: stored.tx_id.clone(),
                cmd_id: stored.cmd_id.clone(),
                actor_id: stored.actor_id.clone(),
                payload_hash: stored.payload_hash.clone(),
                state: stored.state,
                previous_revision: stored.previous_revision,
                committed_revision: stored.committed_revision,
                committed_hairstyle_id: record.appearance_recipe.hairstyle_id.clone(),
                post_state_digest: stored.post_state_digest.clone(),
            };
            self.appearance_receipts_by_cmd
                .insert(receipt.cmd_id.clone(), receipt.clone());
            self.appearance_receipts_by_tx
                .insert(receipt.tx_id.clone(), receipt.clone());
            return Ok(PreparedAppearanceTx {
                tx_id: receipt.tx_id,
                cmd_id: receipt.cmd_id,
                actor_id: receipt.actor_id,
                payload_hash: receipt.payload_hash,
                expected_revision: receipt.previous_revision,
                target_revision: receipt.committed_revision,
                pre_state_digest: receipt.post_state_digest,
                candidate_recipe: record.appearance_recipe.clone(),
                state: receipt.state,
                is_idempotent_replay: true,
            });
        }

        // 4. Verify actor, concurrency lock, and expected revision.
        let record = store
            .get(actor_id)
            .ok_or_else(|| TxError::UnknownActor(actor_id.to_string()))?;

        if let Some(existing_tx_id) = self.pending_appearance_by_actor.get(actor_id) {
            return Err(TxError::PendingTransactionConflict {
                actor_id: actor_id.to_string(),
                existing_tx_id: existing_tx_id.clone(),
            });
        }
        if let Some(exp_rev) = expected_revision {
            if exp_rev != record.appearance_revision {
                return Err(TxError::RevisionMismatch {
                    actor_id: actor_id.to_string(),
                    expected: exp_rev,
                    actual: record.appearance_revision,
                });
            }
        }

        // 5. Build and validate candidate recipe purely on a clone (ZERO mutation on failure!).
        let candidate_recipe =
            build_candidate_appearance_recipe(actor_id, &record.appearance_recipe, op)?;
        validate_appearance_recipe(&candidate_recipe).map_err(TxError::AppearanceContract)?;
        validate_candidate_facial_axes(&candidate_recipe)?;

        let pre_state_digest = record.compute_record_digest()?;
        let tx_id = derive_tx_id("aptx", cmd_id, actor_id, record.appearance_revision);

        let token = PreparedAppearanceTx {
            tx_id: tx_id.clone(),
            cmd_id: cmd_id.to_string(),
            actor_id: actor_id.to_string(),
            payload_hash,
            expected_revision: record.appearance_revision,
            target_revision: candidate_recipe.revision,
            pre_state_digest,
            candidate_recipe: candidate_recipe.clone(),
            state: EquipTransactionState::Prepared,
            is_idempotent_replay: false,
        };

        self.pending_appearance_by_cmd
            .insert(cmd_id.to_string(), tx_id.clone());
        self.pending_appearance_by_actor
            .insert(actor_id.to_string(), tx_id.clone());
        self.pending_appearance.insert(
            tx_id,
            PendingAppearanceEntry {
                token: token.clone(),
                staged_recipe: candidate_recipe,
            },
        );

        Ok(token)
    }

    /// Phase 2 (`AppearanceEditTx` Commit): Atomically apply the validated appearance recipe,
    /// bump `appearance_revision`, synchronize hair coexistence state without losing active
    /// headwear, and record the idempotent receipt.
    pub fn commit_appearance_tx(
        &mut self,
        tx_id: &str,
        actor_id: &str,
        store: &mut CharacterIdentityStore,
    ) -> Result<AppearanceTxReceipt, TxError> {
        if let Some(cached) = self.appearance_receipts_by_tx.get(tx_id) {
            if cached.actor_id != actor_id {
                return Err(TxError::CrossActorViolation {
                    expected_actor_id: cached.actor_id.clone(),
                    attempted_actor_id: actor_id.to_string(),
                    detail: format!("committed appearance tx '{tx_id}' belongs to another actor"),
                });
            }
            return Ok(cached.clone());
        }

        let (expected_actor_id, expected_revision, pre_state_digest) = {
            let pending = self
                .pending_appearance
                .get(tx_id)
                .ok_or_else(|| TxError::UnknownTransaction(tx_id.to_string()))?;
            (
                pending.token.actor_id.clone(),
                pending.token.expected_revision,
                pending.token.pre_state_digest.clone(),
            )
        };

        if expected_actor_id != actor_id {
            return Err(TxError::CrossActorViolation {
                expected_actor_id,
                attempted_actor_id: actor_id.to_string(),
                detail: format!("cannot commit pending appearance tx '{tx_id}' for another actor"),
            });
        }

        {
            let record = store
                .get(actor_id)
                .ok_or_else(|| TxError::UnknownActor(actor_id.to_string()))?;
            if record.appearance_revision != expected_revision {
                return Err(TxError::RevisionMismatch {
                    actor_id: actor_id.to_string(),
                    expected: expected_revision,
                    actual: record.appearance_revision,
                });
            }
            let current_digest = record.compute_record_digest()?;
            if current_digest != pre_state_digest {
                return Err(TxError::StateDivergedSincePrepare {
                    actor_id: actor_id.to_string(),
                    tx_id: tx_id.to_string(),
                });
            }
        }

        let pending = self
            .pending_appearance
            .remove(tx_id)
            .ok_or_else(|| TxError::UnknownTransaction(tx_id.to_string()))?;
        self.pending_appearance_by_cmd.remove(&pending.token.cmd_id);
        self.pending_appearance_by_actor.remove(actor_id);

        let record = store
            .get_mut(actor_id)
            .ok_or_else(|| TxError::UnknownActor(actor_id.to_string()))?;

        let previous_revision = record.appearance_revision;
        let committed_revision = pending.staged_recipe.revision;
        let committed_hairstyle_id = pending.staged_recipe.hairstyle_id.clone();

        record.appearance_recipe = pending.staged_recipe;
        record.appearance_revision = committed_revision;
        record
            .loadout_state
            .sync_recipe_hairstyle(&committed_hairstyle_id);

        let post_state_digest = record.compute_record_digest()?;
        let receipt = AppearanceTxReceipt {
            tx_id: pending.token.tx_id.clone(),
            cmd_id: pending.token.cmd_id.clone(),
            actor_id: actor_id.to_string(),
            payload_hash: pending.token.payload_hash.clone(),
            state: EquipTransactionState::Committed,
            previous_revision,
            committed_revision,
            committed_hairstyle_id,
            post_state_digest,
        };

        record.record_command_receipt(StoredCommandReceipt {
            cmd_id: receipt.cmd_id.clone(),
            tx_id: receipt.tx_id.clone(),
            kind: StoredCommandKind::AppearanceEdit,
            actor_id: receipt.actor_id.clone(),
            payload_hash: receipt.payload_hash.clone(),
            state: receipt.state,
            previous_revision: receipt.previous_revision,
            committed_revision: receipt.committed_revision,
            post_state_digest: receipt.post_state_digest.clone(),
            consumed_item_ids: Vec::new(),
            returned_item_ids: Vec::new(),
            prepared_loadout: None,
        });

        self.appearance_receipts_by_cmd
            .insert(receipt.cmd_id.clone(), receipt.clone());
        self.appearance_receipts_by_tx
            .insert(receipt.tx_id.clone(), receipt.clone());

        Ok(receipt)
    }

    /// Phase 2 (`AppearanceEditTx` Abort): Release a pending appearance edit lock with ZERO
    /// mutation to `store`. Rejects cross-actor abort attempts fail-closed.
    pub fn abort_appearance_tx(
        &mut self,
        tx_id: &str,
        actor_id: &str,
        store: &CharacterIdentityStore,
    ) -> Result<AbortedTxReceipt, TxError> {
        if let Some(committed) = self.appearance_receipts_by_tx.get(tx_id) {
            if committed.actor_id != actor_id {
                return Err(TxError::CrossActorViolation {
                    expected_actor_id: committed.actor_id.clone(),
                    attempted_actor_id: actor_id.to_string(),
                    detail: format!("appearance tx '{tx_id}' belongs to another actor"),
                });
            }
            return Err(TxError::TransactionNotPending {
                tx_id: tx_id.to_string(),
                state: committed.state,
            });
        }

        let expected_actor_id = {
            let pending = self
                .pending_appearance
                .get(tx_id)
                .ok_or_else(|| TxError::UnknownTransaction(tx_id.to_string()))?;
            pending.token.actor_id.clone()
        };

        if expected_actor_id != actor_id {
            return Err(TxError::CrossActorViolation {
                expected_actor_id,
                attempted_actor_id: actor_id.to_string(),
                detail: format!("cannot abort pending appearance tx '{tx_id}' for another actor"),
            });
        }

        let pending = self
            .pending_appearance
            .remove(tx_id)
            .ok_or_else(|| TxError::UnknownTransaction(tx_id.to_string()))?;
        self.pending_appearance_by_cmd.remove(&pending.token.cmd_id);
        self.pending_appearance_by_actor.remove(actor_id);

        let record = store
            .get(actor_id)
            .ok_or_else(|| TxError::UnknownActor(actor_id.to_string()))?;
        let preserved_state_digest = record.compute_record_digest()?;

        Ok(AbortedTxReceipt {
            tx_id: pending.token.tx_id,
            cmd_id: pending.token.cmd_id,
            actor_id: actor_id.to_string(),
            state: EquipTransactionState::Aborted,
            preserved_revision: record.appearance_revision,
            preserved_state_digest,
        })
    }
}

fn validate_cmd_and_actor_ids(cmd_id: &str, actor_id: &str) -> Result<(), TxError> {
    if contains_forbidden_text_hygiene(cmd_id) || !is_valid_slug(cmd_id) {
        return Err(TxError::InvalidCommandId(cmd_id.to_string()));
    }
    if contains_forbidden_text_hygiene(actor_id) || !is_valid_slug(actor_id) {
        return Err(TxError::InvalidActorId(actor_id.to_string()));
    }
    Ok(())
}

fn compute_payload_hash<T: Serialize>(payload: &T) -> Result<String, TxError> {
    let val = serde_json::to_value(payload).map_err(|e| TxError::DigestError(e.to_string()))?;
    Ok(sha256_hex(canonical_json(&val).as_bytes()))
}

fn compute_actor_equipment_digest(
    record: &CharacterRecord,
    inventory: &ActorInventory,
) -> Result<String, TxError> {
    let loadout_digest = record.loadout_state.compute_state_digest()?;
    let inventory_digest = inventory.compute_digest()?;
    let combined = format!(
        "actor={}|lrev={}|loadout={loadout_digest}|inv={inventory_digest}",
        record.stable_id, record.loadout_revision
    );
    Ok(sha256_hex(combined.as_bytes()))
}

fn derive_tx_id(prefix: &str, cmd_id: &str, actor_id: &str, revision: u64) -> String {
    let digest = sha256_hex(format!("{prefix}|{actor_id}|{cmd_id}|{revision}").as_bytes());
    let short: String = digest.chars().take(16).collect();
    format!("{prefix}_{short}")
}

fn build_equipment_replay_token(receipt: &EquipmentTxReceipt) -> PreparedEquipmentTx {
    PreparedEquipmentTx {
        tx_id: receipt.tx_id.clone(),
        cmd_id: receipt.cmd_id.clone(),
        actor_id: receipt.actor_id.clone(),
        payload_hash: receipt.payload_hash.clone(),
        expected_revision: receipt.previous_revision,
        target_revision: receipt.committed_revision,
        pre_state_digest: receipt.post_state_digest.clone(),
        prepared_loadout: receipt.prepared_loadout.clone(),
        state: receipt.state,
        is_idempotent_replay: true,
    }
}

fn verify_and_build_equipment_replay(
    cached: &EquipmentTxReceipt,
    cmd_id: &str,
    actor_id: &str,
    payload_hash: &str,
) -> Result<PreparedEquipmentTx, TxError> {
    if cached.actor_id != actor_id {
        return Err(TxError::CrossActorViolation {
            expected_actor_id: cached.actor_id.clone(),
            attempted_actor_id: actor_id.to_string(),
            detail: format!("cmd_id '{cmd_id}' already committed for another actor"),
        });
    }
    if cached.payload_hash != payload_hash {
        return Err(TxError::CommandConflict {
            cmd_id: cmd_id.to_string(),
            existing_payload_hash: cached.payload_hash.clone(),
            attempted_payload_hash: payload_hash.to_string(),
        });
    }
    Ok(build_equipment_replay_token(cached))
}

fn find_persisted_receipt<'a>(
    store: &'a CharacterIdentityStore,
    cmd_id: &str,
) -> Option<(&'a str, &'a StoredCommandReceipt)> {
    for (stable_id, record) in &store.records {
        if let Some(rcpt) = record.command_receipts.get(cmd_id) {
            return Some((stable_id.as_str(), rcpt));
        }
    }
    None
}

fn map_loadout_error_to_tx_error(err: LoadoutError) -> TxError {
    match err {
        LoadoutError::CrossActorOwnership { expected, found } => TxError::CrossActorViolation {
            expected_actor_id: expected,
            attempted_actor_id: found,
            detail: "item or inventory ownership belongs to another actor".to_string(),
        },
        other => TxError::Loadout(other),
    }
}

fn build_candidate_appearance_recipe(
    actor_id: &str,
    current: &AppearanceRecipeV2,
    op: AppearanceEditOp,
) -> Result<AppearanceRecipeV2, TxError> {
    match op {
        AppearanceEditOp::ApplyDraft(draft) => {
            let mut next = draft.working().clone();
            if next.actor_id != actor_id {
                return Err(TxError::CrossActorViolation {
                    expected_actor_id: actor_id.to_string(),
                    attempted_actor_id: next.actor_id,
                    detail: "AppearanceDraft belongs to another actor".to_string(),
                });
            }
            next.revision = current.revision.saturating_add(1);
            Ok(next)
        }
        AppearanceEditOp::ReplaceRecipe(mut next) => {
            if next.actor_id != actor_id {
                return Err(TxError::CrossActorViolation {
                    expected_actor_id: actor_id.to_string(),
                    attempted_actor_id: next.actor_id,
                    detail: "replacement AppearanceRecipeV2 belongs to another actor".to_string(),
                });
            }
            next.revision = current.revision.saturating_add(1);
            Ok(next)
        }
        AppearanceEditOp::Patch(patch) => {
            let mut next = current.clone();
            if let Some(v) = patch.face_preset_id {
                next.face_preset_id = v;
            }
            if let Some(v) = patch.face_style {
                next.face_style = v;
            }
            if let Some(v) = patch.eye_shape_id {
                next.eye_shape_id = Some(v);
            }
            if let Some(v) = patch.nose_style_id {
                next.nose_style_id = Some(v);
            }
            if let Some(v) = patch.mouth_style_id {
                next.mouth_style_id = Some(v);
            }
            if let Some(v) = patch.hairstyle_id {
                next.hairstyle_id = v;
            }
            if let Some(v) = patch.eyebrow_id {
                next.eyebrow_id = v;
            }
            if let Some(v) = patch.beard_id {
                next.beard_id = v;
            }
            if let Some(v) = patch.face_accessory_id {
                next.face_accessory_id = v;
            }
            if let Some(v) = patch.ear_horn_attachment_id {
                next.ear_horn_attachment_id = v;
            }
            if let Some(bp) = patch.body_profile {
                let scale = f32::from(bp.height_permille) / 1000.0;
                let ref_stature_m = patch.reference_stature_m.unwrap_or_else(|| {
                    if current.height_scale > 0.0 {
                        (f32::from(current.height_cm) / 100.0) / current.height_scale
                    } else {
                        1.76
                    }
                });
                let cm = ((ref_stature_m * scale * 100.0).round() as u16)
                    .clamp(HEIGHT_CM_MIN, HEIGHT_CM_MAX);
                next.body_profile = bp;
                next.height_scale = scale;
                next.height_cm = cm;
            }
            if let Some(v) = patch.skin_tone_hex {
                next.skin_tone_hex = v.clone();
                next.palette_channels.insert("skin_base".to_string(), v);
            }
            if let Some(v) = patch.hair_color_hex {
                next.hair_color_hex = v.clone();
                next.palette_channels.insert("hair_base".to_string(), v);
            }
            if let Some(v) = patch.eye_iris_hex {
                next.eye_iris_hex = v.clone();
                next.palette_channels.insert("iris_dark".to_string(), v);
            }
            if let Some(v) = patch.eye_pupil_style {
                next.eye_pupil_style = v;
            }
            if let Some(v) = patch.eyebrow_color_hex {
                next.eyebrow_color_hex = v.clone();
                next.palette_channels.insert("brow".to_string(), v);
            }
            if let Some(v) = patch.beard_color_hex {
                if let Some(hex) = &v {
                    next.palette_channels
                        .insert("beard".to_string(), hex.clone());
                }
                next.beard_color_hex = v;
            }
            if let Some(v) = patch.tattoo_scar_id {
                next.tattoo_scar_id = v;
            }
            if let Some(v) = patch.marks {
                next.marks = v;
            }
            if let Some(v) = patch.species_attachments {
                next.species_attachments = v;
            }
            if let Some(v) = patch.palette_ids {
                next.palette_ids = v;
            }
            if let Some(channels) = patch.palette_channels {
                for (k, v) in channels {
                    next.palette_channels.insert(k, v);
                }
            }
            next.revision = current.revision.saturating_add(1);
            Ok(next)
        }
    }
}

fn validate_candidate_facial_axes(recipe: &AppearanceRecipeV2) -> Result<(), TxError> {
    let mut errors = Vec::new();
    let mut check_axis = |path: &str, value: &str, allowlist: &[&str]| {
        if contains_forbidden_text_hygiene(value) {
            errors.push(CharacterContractError::ForbiddenTextHygiene {
                path: path.to_string(),
            });
        }
        if !allowlist.contains(&value) {
            errors.push(CharacterContractError::InvalidSlug {
                path: path.to_string(),
                value: value.to_string(),
            });
        }
    };

    if let Some(eye) = &recipe.eye_shape_id {
        check_axis("eyeShapeId", eye, &EYE_SHAPE_ALLOWLIST_6);
    }
    if let Some(nose) = &recipe.nose_style_id {
        check_axis("noseStyleId", nose, &NOSE_STYLE_ALLOWLIST_6);
    }
    if let Some(mouth) = &recipe.mouth_style_id {
        check_axis("mouthStyleId", mouth, &MOUTH_STYLE_ALLOWLIST_6);
    }
    if let Some(acc) = &recipe.face_accessory_id {
        check_axis("faceAccessoryId", acc, &FACE_ACCESSORY_ALLOWLIST_4);
    }

    if errors.is_empty() {
        Ok(())
    } else {
        Err(TxError::AppearanceContract(errors))
    }
}
