//! Authoritative per-actor equipment loadout state, concentric L1..L4 shell occupancy,
//! reference-counted `bodyMask` zone aggregation, hair-vs-headwear coexistence,
//! actor-bound inventory ownership, and decoupled garment catalog / fit validation hooks
//! (WP-AC20, Astra §14-§16, §19.1).
//!
//! Designed with zero direct dependency on sibling `WP-AC17` geometry crates so Wave 4
//! (`WP-AC21`) can plug `WearableFitterV2` cleanly into `WearableFitValidator`.

use std::collections::{BTreeMap, BTreeSet};

use serde::{Deserialize, Serialize};
use thiserror::Error;

use crate::resident_protocol::{canonical_json, sha256_hex};

use super::types::{
    AppearanceRecipeV2, BodyArchetypeV2, BodyMaskRegion, CharacterContractError,
    CompatibilityStatus, CosmeticOverrideSpec, EquipmentLoadout, EquippedItemRef,
    FitEvidenceLevel, FitReport, FitViolation, GarmentDescriptorV2, GloveStyle,
    HairCoexistenceState, HairInteractionSpec, HairRenderVariant, HostSlot, MountSlot, OptTier,
    PreparedLoadout, ShellLayer, WornLayerMap, CANONICAL_PALETTE_CHANNELS_15,
    CHARACTER_V2_SCHEMA_VERSION, MIN_CUFF_THICKNESS_M,
};
use super::{
    build_prepared_loadout, contains_forbidden_text_hygiene, is_valid_hex_color, is_valid_slug,
    resolve_effective_mount_slots, validate_appearance_recipe, validate_equipment_loadout,
    validate_fit_report, validate_garment_descriptor,
};

/// Canonical per-mount slot policy matching `data/characters/slot_mapping.json`.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct MountSlotPolicy {
    pub slot: MountSlot,
    pub exclusive_group: &'static str,
    pub allowed_layers: &'static [ShellLayer],
    pub primary_socket: Option<&'static str>,
    pub first_person_channel: Option<&'static str>,
}

const LAYERS_1: &[ShellLayer] = &[ShellLayer::L1];
const LAYERS_3: &[ShellLayer] = &[ShellLayer::L3];
const LAYERS_4: &[ShellLayer] = &[ShellLayer::L4];
const LAYERS_1_2: &[ShellLayer] = &[ShellLayer::L1, ShellLayer::L2];
const LAYERS_2_3: &[ShellLayer] = &[ShellLayer::L2, ShellLayer::L3];
const LAYERS_3_4: &[ShellLayer] = &[ShellLayer::L3, ShellLayer::L4];
const LAYERS_1_2_3: &[ShellLayer] = &[ShellLayer::L1, ShellLayer::L2, ShellLayer::L3];
const LAYERS_2_3_4: &[ShellLayer] = &[ShellLayer::L2, ShellLayer::L3, ShellLayer::L4];

/// Returns the authoritative `MountSlotPolicy` matching `data/characters/slot_mapping.json`.
pub fn mount_slot_policy(slot: MountSlot) -> MountSlotPolicy {
    match slot {
        MountSlot::Hair => MountSlotPolicy {
            slot,
            exclusive_group: "scalp_hair",
            allowed_layers: LAYERS_1_2,
            primary_socket: Some("head.scalp"),
            first_person_channel: None,
        },
        MountSlot::Hat => MountSlotPolicy {
            slot,
            exclusive_group: "head_crown_wear",
            allowed_layers: LAYERS_2_3,
            primary_socket: Some("head.crown"),
            first_person_channel: None,
        },
        MountSlot::Helmet => MountSlotPolicy {
            slot,
            exclusive_group: "head_crown_wear",
            allowed_layers: LAYERS_2_3,
            primary_socket: Some("head.crown"),
            first_person_channel: None,
        },
        MountSlot::Crown => MountSlotPolicy {
            slot,
            exclusive_group: "head_crown_wear",
            allowed_layers: LAYERS_2_3,
            primary_socket: Some("head.crown"),
            first_person_channel: None,
        },
        MountSlot::Eyes => MountSlotPolicy {
            slot,
            exclusive_group: "face_eyes",
            allowed_layers: LAYERS_1_2_3,
            primary_socket: Some("head.face"),
            first_person_channel: None,
        },
        MountSlot::Mask => MountSlotPolicy {
            slot,
            exclusive_group: "face_lower_mask",
            allowed_layers: LAYERS_1_2_3,
            primary_socket: Some("head.face"),
            first_person_channel: None,
        },
        MountSlot::EarL => MountSlotPolicy {
            slot,
            exclusive_group: "ear_L",
            allowed_layers: LAYERS_1_2,
            primary_socket: Some("head.ear.L"),
            first_person_channel: None,
        },
        MountSlot::EarR => MountSlotPolicy {
            slot,
            exclusive_group: "ear_R",
            allowed_layers: LAYERS_1_2,
            primary_socket: Some("head.ear.R"),
            first_person_channel: None,
        },
        MountSlot::HornL => MountSlotPolicy {
            slot,
            exclusive_group: "horn_L",
            allowed_layers: LAYERS_1_2_3,
            primary_socket: Some("head.horn.L"),
            first_person_channel: None,
        },
        MountSlot::HornR => MountSlotPolicy {
            slot,
            exclusive_group: "horn_R",
            allowed_layers: LAYERS_1_2_3,
            primary_socket: Some("head.horn.R"),
            first_person_channel: None,
        },
        MountSlot::UnderTop => MountSlotPolicy {
            slot,
            exclusive_group: "torso_L1",
            allowed_layers: LAYERS_1,
            primary_socket: None,
            first_person_channel: Some("torso"),
        },
        MountSlot::OuterTop => MountSlotPolicy {
            slot,
            exclusive_group: "torso_L2",
            allowed_layers: LAYERS_2_3,
            primary_socket: None,
            first_person_channel: Some("torso"),
        },
        MountSlot::ArmorChest => MountSlotPolicy {
            slot,
            exclusive_group: "torso_L3",
            allowed_layers: LAYERS_3,
            primary_socket: None,
            first_person_channel: Some("torso"),
        },
        MountSlot::UnderBottom => MountSlotPolicy {
            slot,
            exclusive_group: "legs_L1",
            allowed_layers: LAYERS_1,
            primary_socket: Some("pelvis"),
            first_person_channel: None,
        },
        MountSlot::OuterBottom => MountSlotPolicy {
            slot,
            exclusive_group: "legs_L2",
            allowed_layers: LAYERS_2_3,
            primary_socket: Some("pelvis"),
            first_person_channel: None,
        },
        MountSlot::Skirt => MountSlotPolicy {
            slot,
            exclusive_group: "pelvis_skirt",
            allowed_layers: LAYERS_2_3,
            primary_socket: Some("pelvis"),
            first_person_channel: None,
        },
        MountSlot::Greaves => MountSlotPolicy {
            slot,
            exclusive_group: "legs_L3_greaves",
            allowed_layers: LAYERS_3,
            primary_socket: None,
            first_person_channel: None,
        },
        MountSlot::Belt => MountSlotPolicy {
            slot,
            exclusive_group: "waist_center",
            allowed_layers: LAYERS_2_3_4,
            primary_socket: Some("pelvis"),
            first_person_channel: None,
        },
        MountSlot::BeltL => MountSlotPolicy {
            slot,
            exclusive_group: "waist_L",
            allowed_layers: LAYERS_2_3_4,
            primary_socket: Some("belt.L"),
            first_person_channel: None,
        },
        MountSlot::BeltR => MountSlotPolicy {
            slot,
            exclusive_group: "waist_R",
            allowed_layers: LAYERS_2_3_4,
            primary_socket: Some("belt.R"),
            first_person_channel: None,
        },
        MountSlot::Apron => MountSlotPolicy {
            slot,
            exclusive_group: "waist_apron",
            allowed_layers: LAYERS_2_3_4,
            primary_socket: Some("pelvis"),
            first_person_channel: None,
        },
        MountSlot::Cape => MountSlotPolicy {
            slot,
            exclusive_group: "back_cape",
            allowed_layers: LAYERS_4,
            primary_socket: Some("cape.root"),
            first_person_channel: Some("cloak"),
        },
        MountSlot::Shawl => MountSlotPolicy {
            slot,
            exclusive_group: "shoulder_shawl",
            allowed_layers: LAYERS_2_3_4,
            primary_socket: Some("cape.root"),
            first_person_channel: Some("cloak"),
        },
        MountSlot::BackAccessory => MountSlotPolicy {
            slot,
            exclusive_group: "back_pack",
            allowed_layers: LAYERS_3_4,
            primary_socket: Some("back.high"),
            first_person_channel: None,
        },
        MountSlot::FootL => MountSlotPolicy {
            slot,
            exclusive_group: "foot_L",
            allowed_layers: LAYERS_1_2_3,
            primary_socket: None,
            first_person_channel: None,
        },
        MountSlot::FootR => MountSlotPolicy {
            slot,
            exclusive_group: "foot_R",
            allowed_layers: LAYERS_1_2_3,
            primary_socket: None,
            first_person_channel: None,
        },
        MountSlot::BracerL => MountSlotPolicy {
            slot,
            exclusive_group: "bracer_L",
            allowed_layers: LAYERS_2_3,
            primary_socket: None,
            first_person_channel: Some("bracer"),
        },
        MountSlot::BracerR => MountSlotPolicy {
            slot,
            exclusive_group: "bracer_R",
            allowed_layers: LAYERS_2_3,
            primary_socket: None,
            first_person_channel: Some("bracer"),
        },
        MountSlot::GloveL => MountSlotPolicy {
            slot,
            exclusive_group: "glove_L",
            allowed_layers: LAYERS_1_2_3,
            primary_socket: None,
            first_person_channel: Some("glove"),
        },
        MountSlot::GloveR => MountSlotPolicy {
            slot,
            exclusive_group: "glove_R",
            allowed_layers: LAYERS_1_2_3,
            primary_socket: None,
            first_person_channel: Some("glove"),
        },
    }
}

/// Fail-closed loadout validation and execution errors.
#[derive(Debug, Clone, PartialEq, Error)]
pub enum LoadoutError {
    #[error("actorId mismatch: expected '{expected}', found '{found}'")]
    CrossActorOwnership { expected: String, found: String },
    #[error("inventory item '{item_instance_id}' not found or quantity exhausted for actor '{actor_id}'")]
    MissingInventoryItem {
        actor_id: String,
        item_instance_id: String,
    },
    #[error("garment descriptor '{garment_id}' not found in catalog")]
    UnknownGarmentDescriptor { garment_id: String },
    #[error("hostSlot mismatch for item '{item_instance_id}': item/request declares '{found}', descriptor requires '{expected}'")]
    HostSlotMismatch {
        item_instance_id: String,
        expected: String,
        found: String,
    },
    #[error("layer {layer} is not permitted on mountSlot '{mount_slot}'")]
    LayerSlotIncompatible { layer: u8, mount_slot: String },
    #[error("mount slot or exclusive group '{group}' already occupied by '{occupied_by}' (use swap or allow_replace=true)")]
    LayerOrSlotConflict {
        group: String,
        mount_slot: String,
        occupied_by: String,
    },
    #[error("protected bodyMask region '{region}' cannot be masked or culled")]
    ProtectedBodyMaskViolation { region: String },
    #[error("worn item instance '{item_instance_id}' is not currently equipped on actor '{actor_id}'")]
    WornItemNotFound {
        actor_id: String,
        item_instance_id: String,
    },
    #[error("no worn item found in mountSlot '{mount_slot}' for actor '{actor_id}'")]
    SlotEmpty {
        actor_id: String,
        mount_slot: String,
    },
    #[error("item instance '{item_instance_id}' is already equipped on actor '{actor_id}'")]
    AlreadyEquipped {
        actor_id: String,
        item_instance_id: String,
    },
    #[error("invalid dye override at channel '{channel}': {reason}")]
    InvalidDyeOverride { channel: String, reason: String },
    #[error("garment '{garment_id}' is incompatible with rigProfile '{rig_profile_id}'")]
    IncompatibleRigProfile {
        garment_id: String,
        rig_profile_id: String,
    },
    #[error("garment '{garment_id}' excluded by actor anatomical trait '{trait_id}' without accommodation")]
    ExcludedAnatomicalTrait {
        garment_id: String,
        trait_id: String,
    },
    #[error("fit validation rejected garment '{garment_id}': {reason}")]
    FitRejected { garment_id: String, reason: String },
    #[error("character_v2 contract violation: {0:?}")]
    ContractViolation(Vec<CharacterContractError>),
    #[error("serialization or digest error: {0}")]
    SerializationError(String),
}

/// Single actor-bound inventory item record held in `ActorInventory`.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct InventoryItemRecord {
    pub item_instance_id: String,
    pub garment_id: String,
    pub owner_actor_id: String,
    pub host_slot: HostSlot,
    pub quantity: u32,
    #[serde(default, skip_serializing_if = "BTreeMap::is_empty")]
    pub dye_channels: BTreeMap<String, String>,
}

impl InventoryItemRecord {
    pub fn new(
        item_instance_id: impl Into<String>,
        garment_id: impl Into<String>,
        owner_actor_id: impl Into<String>,
        host_slot: HostSlot,
    ) -> Self {
        Self {
            item_instance_id: item_instance_id.into(),
            garment_id: garment_id.into(),
            owner_actor_id: owner_actor_id.into(),
            host_slot,
            quantity: 1,
            dye_channels: BTreeMap::new(),
        }
    }

    pub fn with_quantity(mut self, quantity: u32) -> Self {
        self.quantity = quantity;
        self
    }

    pub fn with_dye_channels(mut self, dye_channels: BTreeMap<String, String>) -> Self {
        self.dye_channels = dye_channels;
        self
    }
}

/// Authoritative unequipped item bag bound to a single actor.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ActorInventory {
    pub actor_id: String,
    pub items: BTreeMap<String, InventoryItemRecord>,
}

impl ActorInventory {
    pub fn new(actor_id: impl Into<String>) -> Self {
        Self {
            actor_id: actor_id.into(),
            items: BTreeMap::new(),
        }
    }

    pub fn actor_id(&self) -> &str {
        &self.actor_id
    }

    pub fn total_item_count(&self) -> u64 {
        self.items.values().map(|r| u64::from(r.quantity)).sum()
    }

    pub fn quantity_of(&self, item_instance_id: &str) -> u32 {
        self.items
            .get(item_instance_id)
            .map(|r| r.quantity)
            .unwrap_or(0)
    }

    pub fn get(&self, item_instance_id: &str) -> Option<&InventoryItemRecord> {
        self.items.get(item_instance_id)
    }

    pub fn contains(&self, item_instance_id: &str) -> bool {
        self.quantity_of(item_instance_id) > 0
    }

    /// Add an actor-bound item into this inventory, rejecting cross-actor item smuggling.
    pub fn add_item(&mut self, record: InventoryItemRecord) -> Result<(), LoadoutError> {
        if record.owner_actor_id != self.actor_id {
            return Err(LoadoutError::CrossActorOwnership {
                expected: self.actor_id.clone(),
                found: record.owner_actor_id,
            });
        }
        if record.quantity == 0 {
            return Ok(());
        }
        if let Some(existing) = self.items.get_mut(&record.item_instance_id) {
            if existing.owner_actor_id != self.actor_id {
                return Err(LoadoutError::CrossActorOwnership {
                    expected: self.actor_id.clone(),
                    found: existing.owner_actor_id.clone(),
                });
            }
            existing.quantity = existing.quantity.saturating_add(record.quantity);
            if !record.dye_channels.is_empty() {
                existing.dye_channels = record.dye_channels;
            }
        } else {
            self.items.insert(record.item_instance_id.clone(), record);
        }
        Ok(())
    }

    /// Insert an item record directly without ownership check (only for negative security tests
    /// verifying that transactional commit catches corrupted cross-actor bindings).
    pub fn insert_unchecked_for_audit(&mut self, record: InventoryItemRecord) {
        self.items.insert(record.item_instance_id.clone(), record);
    }

    /// Remove 1 unit of `item_instance_id`, returning the detached record.
    pub fn take_one(
        &mut self,
        expected_actor_id: &str,
        item_instance_id: &str,
    ) -> Result<InventoryItemRecord, LoadoutError> {
        if self.actor_id != expected_actor_id {
            return Err(LoadoutError::CrossActorOwnership {
                expected: expected_actor_id.to_string(),
                found: self.actor_id.clone(),
            });
        }
        let Some(existing) = self.items.get(item_instance_id) else {
            return Err(LoadoutError::MissingInventoryItem {
                actor_id: expected_actor_id.to_string(),
                item_instance_id: item_instance_id.to_string(),
            });
        };
        if existing.owner_actor_id != expected_actor_id {
            return Err(LoadoutError::CrossActorOwnership {
                expected: expected_actor_id.to_string(),
                found: existing.owner_actor_id.clone(),
            });
        }
        if existing.quantity == 0 {
            return Err(LoadoutError::MissingInventoryItem {
                actor_id: expected_actor_id.to_string(),
                item_instance_id: item_instance_id.to_string(),
            });
        }

        let mut taken = existing.clone();
        taken.quantity = 1;

        if let Some(entry) = self.items.get_mut(item_instance_id) {
            entry.quantity -= 1;
            if entry.quantity == 0 {
                self.items.remove(item_instance_id);
            }
        }
        Ok(taken)
    }

    /// Compute canonical SHA-256 digest of this actor's inventory bag.
    pub fn compute_digest(&self) -> Result<String, LoadoutError> {
        let val = serde_json::to_value(self)
            .map_err(|err| LoadoutError::SerializationError(err.to_string()))?;
        Ok(sha256_hex(canonical_json(&val).as_bytes()))
    }
}

/// Decoupled garment catalog lookup trait implemented by runtime registries and tests.
pub trait GarmentCatalogLookup {
    fn get_garment(&self, garment_id: &str) -> Option<&GarmentDescriptorV2>;
}

/// Validated deterministic in-memory garment descriptor catalog.
#[derive(Debug, Clone, Default, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct InMemoryGarmentCatalog {
    pub garments: BTreeMap<String, GarmentDescriptorV2>,
}

impl InMemoryGarmentCatalog {
    pub fn new() -> Self {
        Self {
            garments: BTreeMap::new(),
        }
    }

    /// Register a `GarmentDescriptorV2` after fail-closed contract validation.
    pub fn register(
        &mut self,
        garment: GarmentDescriptorV2,
    ) -> Result<(), Vec<CharacterContractError>> {
        validate_garment_descriptor(&garment)?;
        self.garments.insert(garment.id.clone(), garment);
        Ok(())
    }

    /// Register a descriptor without contract validation (intended for negative tests verifying
    /// that transaction preparation rejects descriptors carrying protected-zone culls).
    pub fn register_unchecked(&mut self, garment: GarmentDescriptorV2) {
        self.garments.insert(garment.id.clone(), garment);
    }

    pub fn len(&self) -> usize {
        self.garments.len()
    }

    pub fn is_empty(&self) -> bool {
        self.garments.is_empty()
    }
}

impl GarmentCatalogLookup for InMemoryGarmentCatalog {
    fn get_garment(&self, garment_id: &str) -> Option<&GarmentDescriptorV2> {
        self.garments.get(garment_id)
    }
}

/// Optional anatomical trait and accommodation context for fit validation.
#[derive(Debug, Clone, Default, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ActorAnatomyContext {
    pub anatomical_traits: BTreeSet<String>,
    pub available_accommodations: BTreeSet<String>,
}

/// Decoupled wearable fitting validation hook.
/// Wave 4 (`WP-AC21`) wires `WP-AC17`'s `WearableFitterV2` here without creating a hard
/// Wave-3 compile dependency between parallel worktrees.
pub trait WearableFitValidator {
    fn validate_candidate_loadout(
        &self,
        recipe: &AppearanceRecipeV2,
        rig_profile_id: &str,
        candidate_mounts: &[(&str, &GarmentDescriptorV2)],
    ) -> Result<Vec<FitReport>, LoadoutError>;
}

/// Default structural & contract fit validator operating purely on `character_v2::types`.
#[derive(Debug, Clone, Default)]
pub struct ContractFitValidator {
    pub anatomy_by_actor: BTreeMap<String, ActorAnatomyContext>,
    pub evaluated_poses: Vec<String>,
}

impl ContractFitValidator {
    pub fn new() -> Self {
        Self {
            anatomy_by_actor: BTreeMap::new(),
            evaluated_poses: vec!["idle".to_string(), "walk".to_string(), "crouch".to_string()],
        }
    }

    pub fn with_actor_anatomy(
        mut self,
        actor_id: impl Into<String>,
        anatomy: ActorAnatomyContext,
    ) -> Self {
        self.anatomy_by_actor.insert(actor_id.into(), anatomy);
        self
    }
}

impl WearableFitValidator for ContractFitValidator {
    fn validate_candidate_loadout(
        &self,
        recipe: &AppearanceRecipeV2,
        rig_profile_id: &str,
        candidate_mounts: &[(&str, &GarmentDescriptorV2)],
    ) -> Result<Vec<FitReport>, LoadoutError> {
        let anatomy = self.anatomy_by_actor.get(&recipe.actor_id);
        let mut reports = Vec::with_capacity(candidate_mounts.len());

        // Check inter-layer offset monotonicity across layers before producing reports.
        let mut layer_bounds: BTreeMap<ShellLayer, (f32, f32)> = BTreeMap::new();
        for &(_inst, garment) in candidate_mounts {
            layer_bounds
                .entry(garment.layer)
                .and_modify(|(lo, hi)| {
                    if garment.shell_offset_meters < *lo {
                        *lo = garment.shell_offset_meters;
                    }
                    if garment.shell_offset_meters > *hi {
                        *hi = garment.shell_offset_meters;
                    }
                })
                .or_insert((garment.shell_offset_meters, garment.shell_offset_meters));
        }

        let mut inter_layer_collisions = 0u32;
        let mut prev_layer: Option<(ShellLayer, f32)> = None;
        for (layer, (lo, hi)) in layer_bounds {
            if let Some((_pl, prev_hi)) = prev_layer {
                if !(prev_hi < lo) {
                    inter_layer_collisions = inter_layer_collisions.saturating_add(1);
                }
            }
            prev_layer = Some((layer, hi));
        }

        for &(_inst, garment) in candidate_mounts {
            validate_garment_descriptor(garment).map_err(LoadoutError::ContractViolation)?;

            if !garment
                .compatible_rig_profiles
                .iter()
                .any(|p| p == "*" || p == "all_humanoids" || p == rig_profile_id)
            {
                return Err(LoadoutError::IncompatibleRigProfile {
                    garment_id: garment.id.clone(),
                    rig_profile_id: rig_profile_id.to_string(),
                });
            }

            let mut accommodation_used: Option<String> = None;
            if let Some(ctx) = anatomy {
                for excluded in &garment.excluded_traits {
                    if ctx.anatomical_traits.contains(excluded) {
                        let matched_acc = garment
                            .accommodation_ids
                            .iter()
                            .find(|acc| ctx.available_accommodations.contains(*acc))
                            .cloned();
                        match matched_acc {
                            Some(acc) => accommodation_used = Some(acc),
                            None => {
                                return Err(LoadoutError::ExcludedAnatomicalTrait {
                                    garment_id: garment.id.clone(),
                                    trait_id: excluded.clone(),
                                });
                            }
                        }
                    }
                }
            }

            let protected_intact = !garment
                .coverage_mask
                .iter()
                .any(|region| region.is_protected());
            if !protected_intact {
                let bad_region = garment
                    .coverage_mask
                    .iter()
                    .find(|r| r.is_protected())
                    .map(|r| r.as_str().to_string())
                    .unwrap_or_else(|| "HEAD".to_string());
                return Err(LoadoutError::ProtectedBodyMaskViolation { region: bad_region });
            }

            let min_cuff = garment
                .garment_parts
                .iter()
                .filter_map(|p| p.cuff_thickness_m)
                .fold(None, |acc: Option<f32>, v| {
                    Some(match acc {
                        Some(cur) => cur.min(v),
                        None => v,
                    })
                });
            let min_clearance = garment
                .clearance_by_region_m
                .values()
                .copied()
                .fold(garment.shell_offset_meters, f32::min);

            let mut violations = Vec::new();
            if inter_layer_collisions > 0 {
                violations.push(FitViolation {
                    code: "non_monotonic_layer_clearance".to_string(),
                    path: "shellOffsetMeters".to_string(),
                    message: "concentric shell clearance is not strictly monotonic across layers"
                        .to_string(),
                    measured_value: Some(garment.shell_offset_meters),
                    threshold_value: Some(garment.layer.clearance_band_m().0),
                });
            }
            if let Some(cuff) = min_cuff {
                if cuff < MIN_CUFF_THICKNESS_M {
                    violations.push(FitViolation {
                        code: "thin_cuff".to_string(),
                        path: "garmentParts.cuffThicknessM".to_string(),
                        message: "garment cuff thickness below minimum 6mm floor".to_string(),
                        measured_value: Some(cuff),
                        threshold_value: Some(MIN_CUFF_THICKNESS_M),
                    });
                }
            }

            let passed = violations.is_empty() && inter_layer_collisions == 0 && protected_intact;
            let status = if !passed {
                CompatibilityStatus::IncompatibleAnatomy
            } else if accommodation_used.is_some() {
                CompatibilityStatus::AdaptedFit
            } else {
                CompatibilityStatus::NativeFit
            };

            let report = FitReport {
                schema_version: CHARACTER_V2_SCHEMA_VERSION,
                garment_id: garment.id.clone(),
                race_id: recipe.race_id.clone(),
                rig_profile_id: rig_profile_id.to_string(),
                archetype: recipe.body_profile.archetype,
                height_permille: recipe.body_profile.height_permille,
                layer: garment.layer,
                compatibility_status: status,
                evidence_level: FitEvidenceLevel::StaticCageClearance,
                measured_min_clearance_m: min_clearance,
                measured_max_penetration_m: 0.0,
                max_pivot_drift_m: 0.0,
                max_weight_sum_error: 0.0,
                max_soft_weight_step: 0.25,
                min_cuff_thickness_m: min_cuff,
                protected_regions_intact: protected_intact,
                inter_layer_collisions,
                evaluated_poses: self.evaluated_poses.clone(),
                accommodation_used_id: accommodation_used,
                violations,
                passed,
            };

            validate_fit_report(&report).map_err(LoadoutError::ContractViolation)?;
            if !report.passed {
                return Err(LoadoutError::FitRejected {
                    garment_id: garment.id.clone(),
                    reason: report
                        .violations
                        .first()
                        .map(|v| v.message.clone())
                        .unwrap_or_else(|| "fit invariant check failed".to_string()),
                });
            }
            reports.push(report);
        }

        Ok(reports)
    }
}

/// Atomic equipment loadout mutation operation executed directly or through 2-phase transactions.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(tag = "op", rename_all = "snake_case")]
pub enum LoadoutOp {
    /// Equip an inventory item into its canonical layer and mount slots.
    /// When `allow_replace` is `false`, any occupied mount slot or exclusive group fails closed.
    Equip {
        item_instance_id: String,
        #[serde(default, skip_serializing_if = "Option::is_none")]
        target_host_slot: Option<HostSlot>,
        #[serde(default, skip_serializing_if = "Option::is_none")]
        target_mount_slots: Option<Vec<MountSlot>>,
        #[serde(default)]
        allow_replace: bool,
        #[serde(default, skip_serializing_if = "Option::is_none")]
        dye_override: Option<BTreeMap<String, String>>,
    },
    /// Atomically swap an inventory item in, returning any replaced worn item(s) to inventory.
    Swap {
        item_instance_id: String,
        #[serde(default, skip_serializing_if = "Option::is_none")]
        target_host_slot: Option<HostSlot>,
        #[serde(default, skip_serializing_if = "Option::is_none")]
        target_mount_slots: Option<Vec<MountSlot>>,
        #[serde(default, skip_serializing_if = "Option::is_none")]
        dye_override: Option<BTreeMap<String, String>>,
    },
    /// Unequip a worn item instance across all mount slots it occupies and return it to inventory.
    UnequipByInstance { item_instance_id: String },
    /// Unequip whatever item occupies `mount_slot` (optionally scoped to `layer`).
    UnequipSlot {
        mount_slot: MountSlot,
        #[serde(default, skip_serializing_if = "Option::is_none")]
        layer: Option<ShellLayer>,
    },
    /// Apply validated hex dye channel overrides onto a currently worn item.
    SetDyeOverride {
        item_instance_id: String,
        dye_channels: BTreeMap<String, String>,
    },
    /// Set or clear a per-mount cosmetic override without mutating inventory ownership.
    SetCosmeticOverride {
        mount_slot: MountSlot,
        override_spec: Option<CosmeticOverrideSpec>,
    },
}

/// Pure, uncommitted result of simulating a `LoadoutOp` against cloned state.
#[derive(Debug, Clone, PartialEq)]
pub struct SimulatedLoadoutTransition {
    pub next_state: CharacterLoadoutState,
    pub next_inventory: ActorInventory,
    pub prepared_loadout: PreparedLoadout,
    pub consumed_item_ids: Vec<String>,
    pub returned_item_ids: Vec<String>,
}

/// Authoritative per-actor loadout state wrapping `EquipmentLoadout` with reference-counted
/// `bodyMask` tracking, concentric layer metadata, and hair coexistence caches.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CharacterLoadoutState {
    pub loadout: EquipmentLoadout,
    /// Reference count of worn garments covering each cullable `BodyMaskRegion`.
    /// Permanently protected regions (`HEAD`, `NECK`, `HAND_L`, `HAND_R`) never enter this map.
    #[serde(default)]
    pub masked_zone_refcount: BTreeMap<BodyMaskRegion, u32>,
    /// Derived set of currently hidden cullable `BodyMaskRegion`s (`refcount > 0`).
    #[serde(default)]
    pub hidden_body_regions: BTreeSet<BodyMaskRegion>,
    /// Per-worn-instance coverage mask snapshot keyed by `item_instance_id`.
    #[serde(default)]
    pub item_coverage_masks: BTreeMap<String, BTreeSet<BodyMaskRegion>>,
    /// Per-worn-instance hair interaction specification keyed by `item_instance_id`.
    #[serde(default)]
    pub item_headwear_interactions: BTreeMap<String, Option<HairInteractionSpec>>,
    /// Per-worn-instance nominal concentric shell offset in meters.
    #[serde(default)]
    pub item_shell_offsets_m: BTreeMap<String, f32>,
    /// Per-worn-instance first-person glove style metadata.
    #[serde(default)]
    pub item_glove_styles: BTreeMap<String, GloveStyle>,
}

impl CharacterLoadoutState {
    /// Construct an empty, valid loadout state initialized for `recipe`.
    pub fn empty_for_recipe(recipe: &AppearanceRecipeV2) -> Self {
        let mut inventory_slots = BTreeMap::new();
        inventory_slots.insert("hair".to_string(), Some(recipe.hairstyle_id.clone()));
        Self {
            loadout: EquipmentLoadout {
                schema_version: CHARACTER_V2_SCHEMA_VERSION,
                actor_id: recipe.actor_id.clone(),
                revision: 0,
                inventory_slots,
                worn_layers: WornLayerMap::default(),
                hair_state: HairCoexistenceState {
                    active_hairstyle_id: recipe.hairstyle_id.clone(),
                    render_variant: HairRenderVariant::Default,
                    hidden_regions: Vec::new(),
                    active_headwear_item_id: None,
                },
                cosmetic_overrides: BTreeMap::new(),
            },
            masked_zone_refcount: BTreeMap::new(),
            hidden_body_regions: BTreeSet::new(),
            item_coverage_masks: BTreeMap::new(),
            item_headwear_interactions: BTreeMap::new(),
            item_shell_offsets_m: BTreeMap::new(),
            item_glove_styles: BTreeMap::new(),
        }
    }

    /// Reconstruct a validated `CharacterLoadoutState` from an existing `EquipmentLoadout`
    /// (for example one produced by `NpcAppearanceGenerator` or legacy migration).
    pub fn from_equipment_loadout(
        loadout: EquipmentLoadout,
        recipe: &AppearanceRecipeV2,
        catalog: Option<&dyn GarmentCatalogLookup>,
    ) -> Result<Self, LoadoutError> {
        validate_appearance_recipe(recipe).map_err(LoadoutError::ContractViolation)?;
        validate_equipment_loadout(&loadout, recipe).map_err(LoadoutError::ContractViolation)?;

        let mut item_coverage_masks = BTreeMap::new();
        let mut item_headwear_interactions = BTreeMap::new();
        let mut item_shell_offsets_m = BTreeMap::new();
        let mut item_glove_styles = BTreeMap::new();

        for (_layer, _slot, item_ref) in loadout.worn_layers.iter_all() {
            if item_coverage_masks.contains_key(&item_ref.item_instance_id) {
                continue;
            }
            if let Some(desc) = catalog.and_then(|c| c.get_garment(&item_ref.garment_id)) {
                let mut mask_set = BTreeSet::new();
                for &region in &desc.coverage_mask {
                    if region.is_protected() {
                        return Err(LoadoutError::ProtectedBodyMaskViolation {
                            region: region.as_str().to_string(),
                        });
                    }
                    mask_set.insert(region);
                }
                item_coverage_masks.insert(item_ref.item_instance_id.clone(), mask_set);
                item_headwear_interactions.insert(
                    item_ref.item_instance_id.clone(),
                    desc.hair_interaction.clone(),
                );
                item_shell_offsets_m
                    .insert(item_ref.item_instance_id.clone(), desc.shell_offset_meters);
                if let Some(gs) = desc.glove_style {
                    item_glove_styles.insert(item_ref.item_instance_id.clone(), gs);
                }
            } else {
                item_coverage_masks.insert(item_ref.item_instance_id.clone(), BTreeSet::new());
                item_headwear_interactions.insert(item_ref.item_instance_id.clone(), None);
                item_shell_offsets_m.insert(
                    item_ref.item_instance_id.clone(),
                    item_ref.layer.default_clearance_m(),
                );
            }
        }

        let mut state = Self {
            loadout,
            masked_zone_refcount: BTreeMap::new(),
            hidden_body_regions: BTreeSet::new(),
            item_coverage_masks,
            item_headwear_interactions,
            item_shell_offsets_m,
            item_glove_styles,
        };
        state.recompute_body_mask_refcounts()?;
        state.recompute_hair_state(&recipe.hairstyle_id);
        state.recompute_inventory_slot_summary(&recipe.hairstyle_id);
        Ok(state)
    }

    pub fn actor_id(&self) -> &str {
        &self.loadout.actor_id
    }

    pub fn revision(&self) -> u64 {
        self.loadout.revision
    }

    pub fn loadout(&self) -> &EquipmentLoadout {
        &self.loadout
    }

    pub fn masked_zone_refcount(&self) -> &BTreeMap<BodyMaskRegion, u32> {
        &self.masked_zone_refcount
    }

    pub fn hidden_body_regions(&self) -> &BTreeSet<BodyMaskRegion> {
        &self.hidden_body_regions
    }

    pub fn hair_state(&self) -> &HairCoexistenceState {
        &self.loadout.hair_state
    }

    pub fn active_headwear_instance_id(&self) -> Option<&str> {
        self.loadout.hair_state.active_headwear_item_id.as_deref()
    }

    pub fn worn_item_at(&self, layer: ShellLayer, slot: MountSlot) -> Option<&EquippedItemRef> {
        self.loadout.worn_layers.layer_map(layer).get(&slot)
    }

    pub fn worn_item_by_instance(&self, item_instance_id: &str) -> Option<&EquippedItemRef> {
        self.loadout
            .worn_layers
            .iter_all()
            .find(|(_, _, item)| item.item_instance_id == item_instance_id)
            .map(|(_, _, item)| item)
    }

    /// Unique worn item instances sorted deterministically by `(layer, item_instance_id)`.
    pub fn unique_worn_items(&self) -> Vec<&EquippedItemRef> {
        let mut by_id: BTreeMap<(u8, &str), &EquippedItemRef> = BTreeMap::new();
        for (layer, _slot, item) in self.loadout.worn_layers.iter_all() {
            by_id
                .entry((layer.as_u8(), item.item_instance_id.as_str()))
                .or_insert(item);
        }
        by_id.into_values().collect()
    }

    /// Synchronize `hair_state.active_hairstyle_id` after a committed appearance edit while
    /// preserving any active headwear's render variant cleanly.
    pub fn sync_recipe_hairstyle(&mut self, recipe_hairstyle_id: &str) {
        self.recompute_hair_state(recipe_hairstyle_id);
        self.recompute_inventory_slot_summary(recipe_hairstyle_id);
    }

    /// Validate full internal consistency against `recipe`.
    pub fn validate_against_recipe(
        &self,
        recipe: &AppearanceRecipeV2,
    ) -> Result<(), LoadoutError> {
        validate_equipment_loadout(&self.loadout, recipe)
            .map_err(LoadoutError::ContractViolation)?;
        for region in self.masked_zone_refcount.keys() {
            if region.is_protected() {
                return Err(LoadoutError::ProtectedBodyMaskViolation {
                    region: region.as_str().to_string(),
                });
            }
        }
        for region in &self.hidden_body_regions {
            if region.is_protected() {
                return Err(LoadoutError::ProtectedBodyMaskViolation {
                    region: region.as_str().to_string(),
                });
            }
        }
        Ok(())
    }

    /// Deterministic FIPS 180-4 SHA-256 digest of this loadout state.
    pub fn compute_state_digest(&self) -> Result<String, LoadoutError> {
        let val = serde_json::to_value(self)
            .map_err(|err| LoadoutError::SerializationError(err.to_string()))?;
        Ok(sha256_hex(canonical_json(&val).as_bytes()))
    }

    /// Simulate `op` purely on cloned state and inventory without mutating `&self` or `&inventory`.
    /// Returns a fully validated `SimulatedLoadoutTransition` containing `PreparedLoadout`,
    /// staged next state, staged next inventory, and consumed/returned item lists.
    #[allow(clippy::too_many_arguments)]
    pub fn simulate_operation(
        &self,
        recipe: &AppearanceRecipeV2,
        op: &LoadoutOp,
        inventory: &ActorInventory,
        catalog: &dyn GarmentCatalogLookup,
        fit_validator: &dyn WearableFitValidator,
        rig_profile_id: &str,
        command_id: &str,
    ) -> Result<SimulatedLoadoutTransition, LoadoutError> {
        validate_appearance_recipe(recipe).map_err(LoadoutError::ContractViolation)?;
        if self.loadout.actor_id != recipe.actor_id {
            return Err(LoadoutError::CrossActorOwnership {
                expected: recipe.actor_id.clone(),
                found: self.loadout.actor_id.clone(),
            });
        }
        if inventory.actor_id != recipe.actor_id {
            return Err(LoadoutError::CrossActorOwnership {
                expected: recipe.actor_id.clone(),
                found: inventory.actor_id.clone(),
            });
        }

        let mut next_state = self.clone();
        let mut next_inventory = inventory.clone();
        let mut consumed_item_ids: Vec<String> = Vec::new();
        let mut returned_item_ids: Vec<String> = Vec::new();

        match op {
            LoadoutOp::Equip {
                item_instance_id,
                target_host_slot,
                target_mount_slots,
                allow_replace,
                dye_override,
            } => {
                next_state.apply_equip_on_clone(
                    recipe,
                    &mut next_inventory,
                    catalog,
                    item_instance_id,
                    *target_host_slot,
                    target_mount_slots.as_deref(),
                    *allow_replace,
                    dye_override.as_ref(),
                    &mut consumed_item_ids,
                    &mut returned_item_ids,
                )?;
            }
            LoadoutOp::Swap {
                item_instance_id,
                target_host_slot,
                target_mount_slots,
                dye_override,
            } => {
                next_state.apply_equip_on_clone(
                    recipe,
                    &mut next_inventory,
                    catalog,
                    item_instance_id,
                    *target_host_slot,
                    target_mount_slots.as_deref(),
                    true,
                    dye_override.as_ref(),
                    &mut consumed_item_ids,
                    &mut returned_item_ids,
                )?;
            }
            LoadoutOp::UnequipByInstance { item_instance_id } => {
                let removed = next_state.remove_worn_instance(item_instance_id)?;
                next_inventory.add_item(InventoryItemRecord {
                    item_instance_id: removed.item_instance_id.clone(),
                    garment_id: removed.garment_id.clone(),
                    owner_actor_id: recipe.actor_id.clone(),
                    host_slot: removed.host_slot,
                    quantity: 1,
                    dye_channels: removed.dye_channels,
                })?;
                returned_item_ids.push(removed.item_instance_id);
            }
            LoadoutOp::UnequipSlot { mount_slot, layer } => {
                let instance_id = next_state
                    .find_instance_occupying_slot(*mount_slot, *layer)
                    .ok_or_else(|| LoadoutError::SlotEmpty {
                        actor_id: recipe.actor_id.clone(),
                        mount_slot: mount_slot.as_str().to_string(),
                    })?;
                let removed = next_state.remove_worn_instance(&instance_id)?;
                next_inventory.add_item(InventoryItemRecord {
                    item_instance_id: removed.item_instance_id.clone(),
                    garment_id: removed.garment_id.clone(),
                    owner_actor_id: recipe.actor_id.clone(),
                    host_slot: removed.host_slot,
                    quantity: 1,
                    dye_channels: removed.dye_channels,
                })?;
                returned_item_ids.push(removed.item_instance_id);
            }
            LoadoutOp::SetDyeOverride {
                item_instance_id,
                dye_channels,
            } => {
                validate_dye_map(dye_channels)?;
                let mut found = false;
                for layer in ShellLayer::ALL {
                    for item in next_state.loadout.worn_layers.layer_map_mut(layer).values_mut() {
                        if item.item_instance_id == *item_instance_id {
                            item.dye_channels = dye_channels.clone();
                            found = true;
                        }
                    }
                }
                if !found {
                    return Err(LoadoutError::WornItemNotFound {
                        actor_id: recipe.actor_id.clone(),
                        item_instance_id: item_instance_id.clone(),
                    });
                }
            }
            LoadoutOp::SetCosmeticOverride {
                mount_slot,
                override_spec,
            } => {
                match override_spec {
                    Some(spec) => {
                        validate_dye_map(&spec.dye_channels)?;
                        if let Some(gid) = &spec.garment_id {
                            if contains_forbidden_text_hygiene(gid) || !is_valid_slug(gid) {
                                return Err(LoadoutError::ContractViolation(vec![
                                    CharacterContractError::InvalidSlug {
                                        path: "cosmeticOverride.garmentId".to_string(),
                                        value: gid.clone(),
                                    },
                                ]));
                            }
                        }
                        next_state
                            .loadout
                            .cosmetic_overrides
                            .insert(*mount_slot, spec.clone());
                    }
                    None => {
                        next_state.loadout.cosmetic_overrides.remove(mount_slot);
                    }
                }
                next_state.sync_hidden_override_flags();
            }
        }

        // Recompute derived ref-counted bodyMask, hair coexistence, and inventory slot summary.
        next_state.recompute_body_mask_refcounts()?;
        next_state.recompute_hair_state(&recipe.hairstyle_id);
        next_state.recompute_inventory_slot_summary(&recipe.hairstyle_id);
        next_state.loadout.revision = self.loadout.revision.saturating_add(1);

        // Validate updated loadout contract before running fit verification.
        validate_equipment_loadout(&next_state.loadout, recipe)
            .map_err(LoadoutError::ContractViolation)?;

        // Gather descriptors for all active worn instances (using catalog or synthesized fallback
        // for legacy/NPC-generated items not registered in the test catalog).
        let unique_worn = next_state.unique_worn_items();
        let mut owned_descriptors: Vec<(String, GarmentDescriptorV2)> =
            Vec::with_capacity(unique_worn.len());
        for item in &unique_worn {
            let desc = if let Some(d) = catalog.get_garment(&item.garment_id) {
                d.clone()
            } else {
                next_state.synthesize_descriptor_for_existing_item(item, rig_profile_id)
            };
            owned_descriptors.push((item.item_instance_id.clone(), desc));
        }

        let mount_refs: Vec<(&str, &GarmentDescriptorV2)> = owned_descriptors
            .iter()
            .map(|(inst, desc)| (inst.as_str(), desc))
            .collect();

        let fit_reports =
            fit_validator.validate_candidate_loadout(recipe, rig_profile_id, &mount_refs)?;
        if fit_reports.len() != owned_descriptors.len() {
            return Err(LoadoutError::FitRejected {
                garment_id: "loadout".to_string(),
                reason: format!(
                    "fit validator returned {} reports for {} garments",
                    fit_reports.len(),
                    owned_descriptors.len()
                ),
            });
        }

        let entries: Vec<(&str, &GarmentDescriptorV2, FitReport)> = owned_descriptors
            .iter()
            .zip(fit_reports.into_iter())
            .map(|((inst, desc), rep)| (inst.as_str(), desc, rep))
            .collect();

        let prepared_loadout = build_prepared_loadout(
            command_id,
            recipe,
            rig_profile_id,
            self.loadout.revision,
            &entries,
            returned_item_ids.clone(),
        )
        .map_err(LoadoutError::ContractViolation)?;

        if !prepared_loadout.all_fits_passed {
            let first_failed = prepared_loadout
                .fit_reports
                .iter()
                .find(|r| !r.passed)
                .map(|r| r.garment_id.clone())
                .unwrap_or_else(|| "unknown".to_string());
            return Err(LoadoutError::FitRejected {
                garment_id: first_failed,
                reason: "one or more garments failed fit verification".to_string(),
            });
        }

        Ok(SimulatedLoadoutTransition {
            next_state,
            next_inventory,
            prepared_loadout,
            consumed_item_ids,
            returned_item_ids,
        })
    }

    /// Convenience helper applying a validated `LoadoutOp` atomically in place.
    /// Guarantees zero mutation to `&mut self` or `&mut inventory` on any validation failure.
    #[allow(clippy::too_many_arguments)]
    pub fn apply_operation_direct(
        &mut self,
        recipe: &AppearanceRecipeV2,
        op: &LoadoutOp,
        inventory: &mut ActorInventory,
        catalog: &dyn GarmentCatalogLookup,
        fit_validator: &dyn WearableFitValidator,
        rig_profile_id: &str,
        command_id: &str,
    ) -> Result<PreparedLoadout, LoadoutError> {
        let transition = self.simulate_operation(
            recipe,
            op,
            inventory,
            catalog,
            fit_validator,
            rig_profile_id,
            command_id,
        )?;
        *self = transition.next_state;
        *inventory = transition.next_inventory;
        Ok(transition.prepared_loadout)
    }

    #[allow(clippy::too_many_arguments)]
    fn apply_equip_on_clone(
        &mut self,
        recipe: &AppearanceRecipeV2,
        inventory: &mut ActorInventory,
        catalog: &dyn GarmentCatalogLookup,
        item_instance_id: &str,
        target_host_slot: Option<HostSlot>,
        target_mount_slots: Option<&[MountSlot]>,
        allow_replace: bool,
        dye_override: Option<&BTreeMap<String, String>>,
        consumed_item_ids: &mut Vec<String>,
        returned_item_ids: &mut Vec<String>,
    ) -> Result<(), LoadoutError> {
        if self.worn_item_by_instance(item_instance_id).is_some() {
            return Err(LoadoutError::AlreadyEquipped {
                actor_id: recipe.actor_id.clone(),
                item_instance_id: item_instance_id.to_string(),
            });
        }

        // Validate dye override early before touching inventory.
        if let Some(dyes) = dye_override {
            validate_dye_map(dyes)?;
        }

        // 1. Verify item presence & actor ownership in inventory, taking 1 unit.
        let inv_item = inventory.take_one(&recipe.actor_id, item_instance_id)?;

        // 2. Lookup and validate garment descriptor.
        let descriptor = catalog.get_garment(&inv_item.garment_id).ok_or_else(|| {
            LoadoutError::UnknownGarmentDescriptor {
                garment_id: inv_item.garment_id.clone(),
            }
        })?;

        // Explicitly reject protected bodyMask regions before anything else.
        for &region in &descriptor.coverage_mask {
            if region.is_protected() {
                return Err(LoadoutError::ProtectedBodyMaskViolation {
                    region: region.as_str().to_string(),
                });
            }
        }
        validate_garment_descriptor(descriptor).map_err(LoadoutError::ContractViolation)?;

        // 3. Enforce strict hostSlot match between inventory record, optional request override,
        // and catalog descriptor.
        if inv_item.host_slot != descriptor.host_slot {
            return Err(LoadoutError::HostSlotMismatch {
                item_instance_id: item_instance_id.to_string(),
                expected: descriptor.host_slot.as_str().to_string(),
                found: inv_item.host_slot.as_str().to_string(),
            });
        }
        if let Some(req_host) = target_host_slot {
            if req_host != descriptor.host_slot {
                return Err(LoadoutError::HostSlotMismatch {
                    item_instance_id: item_instance_id.to_string(),
                    expected: descriptor.host_slot.as_str().to_string(),
                    found: req_host.as_str().to_string(),
                });
            }
        }

        // 4. Resolve effective physical mount slots and verify allowed layer bounds.
        let declared_mounts = target_mount_slots.unwrap_or(&descriptor.mount_slots);
        let effective_mounts = resolve_effective_mount_slots(
            &descriptor.id,
            descriptor.host_slot,
            declared_mounts,
        )
        .map_err(|e| LoadoutError::ContractViolation(vec![e]))?;

        for &slot in &effective_mounts {
            let policy = mount_slot_policy(slot);
            if !policy.allowed_layers.contains(&descriptor.layer) {
                return Err(LoadoutError::LayerSlotIncompatible {
                    layer: descriptor.layer.as_u8(),
                    mount_slot: slot.as_str().to_string(),
                });
            }
        }

        // 5. Detect direct (layer, mountSlot) collisions and exclusive-group conflicts
        // (e.g. hat vs helmet vs crown in `head_crown_wear`).
        let mut conflicting_instances: BTreeSet<String> = BTreeSet::new();
        let mut first_conflict: Option<(String, String, String)> = None;

        let target_groups: BTreeSet<&'static str> = effective_mounts
            .iter()
            .map(|&s| mount_slot_policy(s).exclusive_group)
            .collect();

        for (existing_layer, existing_slot, existing_item) in self.loadout.worn_layers.iter_all() {
            let existing_group = mount_slot_policy(existing_slot).exclusive_group;
            let exact_slot_conflict =
                existing_layer == descriptor.layer && effective_mounts.contains(&existing_slot);
            let group_conflict = target_groups.contains(existing_group);

            if exact_slot_conflict || group_conflict {
                if first_conflict.is_none() {
                    first_conflict = Some((
                        existing_group.to_string(),
                        existing_slot.as_str().to_string(),
                        existing_item.item_instance_id.clone(),
                    ));
                }
                conflicting_instances.insert(existing_item.item_instance_id.clone());
            }
        }

        if !conflicting_instances.is_empty() && !allow_replace {
            let (group, mount_slot, occupied_by) = first_conflict.unwrap_or_else(|| {
                (
                    "slot_conflict".to_string(),
                    "unknown".to_string(),
                    "unknown".to_string(),
                )
            });
            return Err(LoadoutError::LayerOrSlotConflict {
                group,
                mount_slot,
                occupied_by,
            });
        }

        // 6. Atomically evict any conflicting items and return them to inventory.
        for evicted_id in conflicting_instances {
            let removed = self.remove_worn_instance(&evicted_id)?;
            inventory.add_item(InventoryItemRecord {
                item_instance_id: removed.item_instance_id.clone(),
                garment_id: removed.garment_id.clone(),
                owner_actor_id: recipe.actor_id.clone(),
                host_slot: removed.host_slot,
                quantity: 1,
                dye_channels: removed.dye_channels,
            })?;
            returned_item_ids.push(removed.item_instance_id);
        }

        // 7. Mount the new item across all its effective mount slots in its concentric layer.
        let mut merged_dyes = inv_item.dye_channels;
        if let Some(overrides) = dye_override {
            for (k, v) in overrides {
                merged_dyes.insert(k.clone(), v.clone());
            }
        }
        validate_dye_map(&merged_dyes)?;

        let item_ref = EquippedItemRef {
            item_instance_id: inv_item.item_instance_id.clone(),
            garment_id: descriptor.id.clone(),
            host_slot: descriptor.host_slot,
            mount_slots: effective_mounts.clone(),
            layer: descriptor.layer,
            dye_channels: merged_dyes,
            hidden_by_override: false,
        };

        let bucket = self.loadout.worn_layers.layer_map_mut(descriptor.layer);
        for &slot in &effective_mounts {
            bucket.insert(slot, item_ref.clone());
        }

        let coverage_set: BTreeSet<BodyMaskRegion> =
            descriptor.coverage_mask.iter().copied().collect();
        self.item_coverage_masks
            .insert(inv_item.item_instance_id.clone(), coverage_set);
        self.item_headwear_interactions.insert(
            inv_item.item_instance_id.clone(),
            descriptor.hair_interaction.clone(),
        );
        self.item_shell_offsets_m.insert(
            inv_item.item_instance_id.clone(),
            descriptor.shell_offset_meters,
        );
        if let Some(gs) = descriptor.glove_style {
            self.item_glove_styles
                .insert(inv_item.item_instance_id.clone(), gs);
        }
        self.sync_hidden_override_flags();

        consumed_item_ids.push(inv_item.item_instance_id);
        Ok(())
    }

    fn find_instance_occupying_slot(
        &self,
        mount_slot: MountSlot,
        layer: Option<ShellLayer>,
    ) -> Option<String> {
        if let Some(target_layer) = layer {
            return self
                .loadout
                .worn_layers
                .layer_map(target_layer)
                .get(&mount_slot)
                .map(|r| r.item_instance_id.clone());
        }
        // When layer is omitted, remove outermost concentric layer occupying `mount_slot` first.
        for l in [
            ShellLayer::L4,
            ShellLayer::L3,
            ShellLayer::L2,
            ShellLayer::L1,
        ] {
            if let Some(item) = self.loadout.worn_layers.layer_map(l).get(&mount_slot) {
                return Some(item.item_instance_id.clone());
            }
        }
        None
    }

    fn remove_worn_instance(
        &mut self,
        item_instance_id: &str,
    ) -> Result<EquippedItemRef, LoadoutError> {
        let mut removed_ref: Option<EquippedItemRef> = None;
        for layer in ShellLayer::ALL {
            let bucket = self.loadout.worn_layers.layer_map_mut(layer);
            let slots_to_remove: Vec<MountSlot> = bucket
                .iter()
                .filter(|(_, item)| item.item_instance_id == item_instance_id)
                .map(|(&slot, _)| slot)
                .collect();
            for slot in slots_to_remove {
                if let Some(item) = bucket.remove(&slot) {
                    if removed_ref.is_none() {
                        removed_ref = Some(item);
                    }
                }
            }
        }

        let item = removed_ref.ok_or_else(|| LoadoutError::WornItemNotFound {
            actor_id: self.loadout.actor_id.clone(),
            item_instance_id: item_instance_id.to_string(),
        })?;

        self.item_coverage_masks.remove(item_instance_id);
        self.item_headwear_interactions.remove(item_instance_id);
        self.item_shell_offsets_m.remove(item_instance_id);
        self.item_glove_styles.remove(item_instance_id);

        Ok(item)
    }

    fn recompute_body_mask_refcounts(&mut self) -> Result<(), LoadoutError> {
        let mut counts: BTreeMap<BodyMaskRegion, u32> = BTreeMap::new();
        let mut hidden: BTreeSet<BodyMaskRegion> = BTreeSet::new();

        // Deduplicate by unique worn `item_instance_id` so multi-slot garments count once.
        let mut seen_instances: BTreeSet<&str> = BTreeSet::new();
        for (_layer, _slot, item) in self.loadout.worn_layers.iter_all() {
            if !seen_instances.insert(item.item_instance_id.as_str()) {
                continue;
            }
            if let Some(regions) = self.item_coverage_masks.get(&item.item_instance_id) {
                for &region in regions {
                    if region.is_protected() {
                        return Err(LoadoutError::ProtectedBodyMaskViolation {
                            region: region.as_str().to_string(),
                        });
                    }
                    *counts.entry(region).or_insert(0) += 1;
                    hidden.insert(region);
                }
            }
        }

        self.masked_zone_refcount = counts;
        self.hidden_body_regions = hidden;
        Ok(())
    }

    fn recompute_hair_state(&mut self, recipe_hairstyle_id: &str) {
        let mut active_crown: Option<(String, Vec<MountSlot>)> = None;
        for (_layer, slot, item) in self.loadout.worn_layers.iter_all() {
            if slot.is_headwear_crown_slot() {
                active_crown = Some((item.item_instance_id.clone(), item.mount_slots.clone()));
                break;
            }
        }

        self.loadout.hair_state = match active_crown {
            None => HairCoexistenceState {
                active_hairstyle_id: recipe_hairstyle_id.to_string(),
                render_variant: HairRenderVariant::Default,
                hidden_regions: Vec::new(),
                active_headwear_item_id: None,
            },
            Some((inst_id, slots)) => {
                if let Some(Some(interaction)) = self.item_headwear_interactions.get(&inst_id) {
                    HairCoexistenceState {
                        active_hairstyle_id: recipe_hairstyle_id.to_string(),
                        render_variant: interaction.mode,
                        hidden_regions: interaction.hidden_regions.clone(),
                        active_headwear_item_id: Some(inst_id),
                    }
                } else {
                    let (variant, hidden) = if slots.contains(&MountSlot::Helmet) {
                        (
                            HairRenderVariant::UnderHelmet,
                            vec!["scalp_crown".to_string(), "scalp_sides".to_string()],
                        )
                    } else if slots.contains(&MountSlot::Hat) {
                        (
                            HairRenderVariant::UnderHat,
                            vec!["scalp_crown".to_string()],
                        )
                    } else {
                        (HairRenderVariant::Default, Vec::new())
                    };
                    HairCoexistenceState {
                        active_hairstyle_id: recipe_hairstyle_id.to_string(),
                        render_variant: variant,
                        hidden_regions: hidden,
                        active_headwear_item_id: Some(inst_id),
                    }
                }
            }
        };
    }

    fn recompute_inventory_slot_summary(&mut self, recipe_hairstyle_id: &str) {
        let mut summary: BTreeMap<String, Option<String>> = BTreeMap::new();
        summary.insert("hair".to_string(), Some(recipe_hairstyle_id.to_string()));
        let mut highest_layer_by_slot: BTreeMap<String, u8> = BTreeMap::new();

        for (layer, _mount_slot, item) in self.loadout.worn_layers.iter_all() {
            let host_key = item.host_slot.as_str().to_string();
            let prev = highest_layer_by_slot.get(&host_key).copied().unwrap_or(0);
            if layer.as_u8() >= prev {
                highest_layer_by_slot.insert(host_key.clone(), layer.as_u8());
                summary.insert(host_key, Some(item.garment_id.clone()));
            }
        }
        self.loadout.inventory_slots = summary;
    }

    fn sync_hidden_override_flags(&mut self) {
        for layer in ShellLayer::ALL {
            for (&slot, item) in self.loadout.worn_layers.layer_map_mut(layer).iter_mut() {
                let hidden = self
                    .loadout
                    .cosmetic_overrides
                    .get(&slot)
                    .map(|ovr| ovr.hide_slot)
                    .unwrap_or(false);
                item.hidden_by_override = hidden;
            }
        }
    }

    fn synthesize_descriptor_for_existing_item(
        &self,
        item: &EquippedItemRef,
        rig_profile_id: &str,
    ) -> GarmentDescriptorV2 {
        let offset = self
            .item_shell_offsets_m
            .get(&item.item_instance_id)
            .copied()
            .unwrap_or_else(|| item.layer.default_clearance_m());
        let coverage: Vec<BodyMaskRegion> = self
            .item_coverage_masks
            .get(&item.item_instance_id)
            .map(|s| s.iter().copied().collect())
            .unwrap_or_default();
        let hair_interaction = self
            .item_headwear_interactions
            .get(&item.item_instance_id)
            .cloned()
            .unwrap_or(None);
        let glove_style = self.item_glove_styles.get(&item.item_instance_id).copied();

        let required_bones = default_bones_for_host_slot(item.host_slot);
        let mut clearance_by_region_m = BTreeMap::new();
        for &region in &coverage {
            clearance_by_region_m.insert(region, offset);
        }

        GarmentDescriptorV2 {
            schema_version: CHARACTER_V2_SCHEMA_VERSION,
            id: item.garment_id.clone(),
            entry_id: Some(item.garment_id.clone()),
            host_slot: item.host_slot,
            mount_slots: item.mount_slots.clone(),
            layer: item.layer,
            opt_tier: OptTier::GOpt1,
            voxel_size_meters: Some(0.010),
            required_bones,
            required_sockets: Vec::new(),
            coverage_mask: coverage,
            preserve_mask: BodyMaskRegion::PROTECTED_4.to_vec(),
            clearance_by_region_m,
            shell_offset_meters: offset,
            compatible_rig_profiles: vec![rig_profile_id.to_string()],
            excluded_traits: Vec::new(),
            accommodation_ids: Vec::new(),
            garment_parts: Vec::new(),
            cloth_parts: Vec::new(),
            palette_slots: item.dye_channels.keys().cloned().collect(),
            hair_interaction,
            glove_style,
            first_person_viewmodel: None,
            has_split_skirt: Some(false),
            has_dynamic_cloth: Some(false),
            wave8b_meta: None,
        }
    }
}

fn default_bones_for_host_slot(host_slot: HostSlot) -> Vec<String> {
    match host_slot {
        HostSlot::HeadwearHat | HostSlot::FaceAccessory | HostSlot::Hair => {
            vec!["head".to_string()]
        }
        HostSlot::UpperOutfit => vec!["spine".to_string(), "chest".to_string()],
        HostSlot::LowerOutfit => vec!["pelvis".to_string(), "thigh.L".to_string(), "thigh.R".to_string()],
        HostSlot::WaistOrnament => vec!["pelvis".to_string()],
        HostSlot::CloakBackpiece => vec!["chest".to_string(), "shoulder.L".to_string(), "shoulder.R".to_string()],
        HostSlot::FootwearShoes => vec!["foot.L".to_string(), "foot.R".to_string()],
        HostSlot::Gloves => vec!["forearm.L".to_string(), "hand.L".to_string(), "forearm.R".to_string(), "hand.R".to_string()],
    }
}

fn validate_dye_map(dyes: &BTreeMap<String, String>) -> Result<(), LoadoutError> {
    for (channel, hex) in dyes {
        if contains_forbidden_text_hygiene(channel) || !is_valid_slug(channel) {
            return Err(LoadoutError::InvalidDyeOverride {
                channel: channel.clone(),
                reason: "dye channel key must be a valid canonical slug".to_string(),
            });
        }
        if !CANONICAL_PALETTE_CHANNELS_15.contains(&channel.as_str()) {
            return Err(LoadoutError::InvalidDyeOverride {
                channel: channel.clone(),
                reason: "unknown canonical palette channel".to_string(),
            });
        }
        if !is_valid_hex_color(hex) {
            return Err(LoadoutError::InvalidDyeOverride {
                channel: channel.clone(),
                reason: format!("invalid #rrggbb hex color '{hex}'"),
            });
        }
    }
    Ok(())
}

/// Helper to build a default `BodyArchetypeV2`-aligned rig profile ID when omitted on a recipe.
pub fn resolve_actor_rig_profile_id(recipe: &AppearanceRecipeV2) -> String {
    if let Some(prof) = &recipe.rig_profile_id {
        return prof.clone();
    }
    match recipe.body_profile.archetype {
        BodyArchetypeV2::Petite => "hero_body_petite_088".to_string(),
        BodyArchetypeV2::Standard => "hero_body_standard_100".to_string(),
        BodyArchetypeV2::Stout => "hero_body_stout_114".to_string(),
    }
}
