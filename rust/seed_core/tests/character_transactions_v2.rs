//! Comprehensive integration test suite for WP-AC20:
//! Rust Character Identity Store, Equipment Transactions (2PC), Idempotency,
//! Cross-Actor Fail-Closed Isolation, BodyMask Refcounts, Hair Coexistence,
//! Appearance Edit Transactions, F5/F9 Save-Slot Isolation, and Legacy Save Migration.

use std::collections::{BTreeMap, BTreeSet};

use seed_core::character_v2::appearance::{
    AppearanceDraft, ClimateTag, WealthTier,
};
use seed_core::character_v2::diversity::{DiversityConfig, LEGACY_CHANCELLOR_SURCOAT_ID};
use seed_core::character_v2::generator::{NamedNpcOverride, NpcAppearanceGenerator};
use seed_core::character_v2::identity_store::{
    CharacterIdentityStore, CharacterRecord, IdentityStoreError, SaveSlotVault,
};
use seed_core::character_v2::loadout::{
    ActorAnatomyContext, ActorInventory, CharacterLoadoutState, ContractFitValidator,
    InMemoryGarmentCatalog, InventoryItemRecord, LoadoutError, LoadoutOp, WearableFitValidator,
};
use seed_core::character_v2::migration::{
    compute_legacy_payload_digest, migrate_legacy_character_json, migrate_legacy_character_state,
    migrate_legacy_world_characters, LegacyCharacterSavePayload, LegacyWardrobeSyncState,
    MigrationError,
};
use seed_core::character_v2::transactions::{
    AppearanceEditOp, AppearancePatch, EquipmentTransactionManager, TxError,
};
use seed_core::character_v2::{
    AppearanceRecipeV2, BodyArchetypeV2, BodyMaskRegion, BodyProfileRecipe, CharacterContractError,
    CosmeticOverrideSpec, EquipTransactionState, EyePupilStyle, FitReport, GarmentDescriptorV2,
    GarmentPartRigidity, GarmentPartSpec, GloveStyle, HairInteractionSpec, HairRenderVariant,
    HostSlot, MountSlot, OptTier, PaletteIdBundle, ShellLayer, CANONICAL_RIG_VERSION_V2,
    CHARACTER_V2_SCHEMA_VERSION,
};

fn sample_recipe(actor_id: &str, hairstyle_id: &str) -> AppearanceRecipeV2 {
    AppearanceRecipeV2 {
        schema_version: CHARACTER_V2_SCHEMA_VERSION,
        actor_id: actor_id.to_string(),
        race_id: "c2_rc_race_steppe_nomad_human".to_string(),
        subrace_id: None,
        rig_version: CANONICAL_RIG_VERSION_V2.to_string(),
        rig_profile_id: Some("steppe_standard".to_string()),
        body_profile: BodyProfileRecipe {
            profile_id: "steppe_standard".to_string(),
            archetype: BodyArchetypeV2::Standard,
            height_permille: 1000,
            shoulder_permille: 1020,
            waist_permille: 970,
            hip_permille: Some(1000),
            muscle_permille: 1050,
        },
        height_scale: 1.0,
        height_cm: 176,
        face_preset_id: "steppe_face_02".to_string(),
        face_style: seed_core::character_v2::default_face_style(),
        eye_shape_id: None,
        nose_style_id: None,
        mouth_style_id: None,
        hairstyle_id: hairstyle_id.to_string(),
        eyebrow_id: "straight_02".to_string(),
        beard_id: None,
        face_accessory_id: None,
        ear_horn_attachment_id: Some("human_default".to_string()),
        species_attachments: Vec::new(),
        skin_tone_hex: "#dca57c".to_string(),
        hair_color_hex: "#201916".to_string(),
        eye_iris_hex: "#a16220".to_string(),
        eye_pupil_style: EyePupilStyle::Round,
        eyebrow_color_hex: "#1e1612".to_string(),
        beard_color_hex: None,
        tattoo_scar_id: None,
        marks: Vec::new(),
        palette_ids: Some(PaletteIdBundle {
            skin: "skin_warm_04".to_string(),
            hair: "hair_umber_02".to_string(),
            iris: "iris_amber_03".to_string(),
            brow: "hair_umber_02".to_string(),
        }),
        palette_channels: BTreeMap::from([
            ("skin_base".to_string(), "#dca57c".to_string()),
            ("hair_base".to_string(), "#201916".to_string()),
            ("iris_dark".to_string(), "#a16220".to_string()),
            ("brow".to_string(), "#1e1612".to_string()),
        ]),
        cultural_wardrobe_seed: 2026122201,
        generator_version: 1,
        revision: 1,
    }
}

#[allow(clippy::too_many_arguments)]
fn make_garment(
    id: &str,
    host_slot: HostSlot,
    mount_slots: Vec<MountSlot>,
    layer: ShellLayer,
    offset_m: f32,
    required_bones: Vec<&str>,
    coverage_mask: Vec<BodyMaskRegion>,
    hair_interaction: Option<HairInteractionSpec>,
    glove_style: Option<GloveStyle>,
) -> GarmentDescriptorV2 {
    let mut clearance_by_region_m = BTreeMap::new();
    for &region in &coverage_mask {
        clearance_by_region_m.insert(region, offset_m);
    }
    let primary_bone = required_bones.first().copied().unwrap_or("chest").to_string();
    GarmentDescriptorV2 {
        schema_version: CHARACTER_V2_SCHEMA_VERSION,
        id: id.to_string(),
        entry_id: Some(id.to_string()),
        host_slot,
        mount_slots,
        layer,
        opt_tier: OptTier::GOpt1,
        voxel_size_meters: Some(0.010),
        required_bones: required_bones.into_iter().map(String::from).collect(),
        required_sockets: Vec::new(),
        coverage_mask,
        preserve_mask: BodyMaskRegion::PROTECTED_4.to_vec(),
        clearance_by_region_m,
        shell_offset_meters: offset_m,
        compatible_rig_profiles: vec!["steppe_standard".to_string(), "all_humanoids".to_string()],
        excluded_traits: Vec::new(),
        accommodation_ids: Vec::new(),
        garment_parts: vec![GarmentPartSpec {
            part_id: format!("part_{id}"),
            bone: primary_bone,
            rigidity: GarmentPartRigidity::SemiRigid,
            layer,
            clearance_m: offset_m,
            voxel_size_meters: 0.010,
            material_id: "fabric".to_string(),
            cuff_thickness_m: Some(0.008),
            requires_closed_crown: false,
            declared_openings: Vec::new(),
            split_skirt_side: None,
            first_person_visible: true,
        }],
        cloth_parts: Vec::new(),
        palette_slots: vec!["fabric_primary".to_string(), "fabric_trim".to_string()],
        hair_interaction,
        glove_style,
        first_person_viewmodel: None,
        has_split_skirt: Some(false),
        has_dynamic_cloth: Some(false),
        wave8b_meta: None,
    }
}

fn build_test_catalog() -> InMemoryGarmentCatalog {
    let mut cat = InMemoryGarmentCatalog::new();

    cat.register(make_garment(
        "steppe_deel_inner",
        HostSlot::UpperOutfit,
        vec![MountSlot::UnderTop],
        ShellLayer::L1,
        0.012,
        vec!["spine", "chest"],
        vec![BodyMaskRegion::Chest, BodyMaskRegion::Abdomen],
        None,
        None,
    ))
    .expect("register L1 inner");

    cat.register(make_garment(
        "steppe_deel_outer",
        HostSlot::UpperOutfit,
        vec![MountSlot::OuterTop],
        ShellLayer::L2,
        0.023,
        vec!["spine", "chest", "upperArm.L", "upperArm.R"],
        vec![
            BodyMaskRegion::Chest,
            BodyMaskRegion::Back,
            BodyMaskRegion::Abdomen,
            BodyMaskRegion::UpperArmL,
            BodyMaskRegion::UpperArmR,
        ],
        None,
        None,
    ))
    .expect("register L2 outer");

    cat.register(make_garment(
        "freeport_merchant_coat",
        HostSlot::UpperOutfit,
        vec![MountSlot::OuterTop],
        ShellLayer::L2,
        0.024,
        vec!["spine", "chest"],
        vec![BodyMaskRegion::Chest, BodyMaskRegion::Back],
        None,
        None,
    ))
    .expect("register alternate L2 outer");

    cat.register(make_garment(
        "steppe_falconer_vest",
        HostSlot::UpperOutfit,
        vec![MountSlot::ArmorChest],
        ShellLayer::L3,
        0.040,
        vec!["chest", "spine"],
        vec![BodyMaskRegion::Chest, BodyMaskRegion::Back],
        None,
        None,
    ))
    .expect("register L3 armor chest");

    cat.register(make_garment(
        "steppe_falconer_halfcape",
        HostSlot::CloakBackpiece,
        vec![MountSlot::Cape],
        ShellLayer::L4,
        0.064,
        vec!["chest", "shoulder.L", "shoulder.R"],
        vec![BodyMaskRegion::Back],
        None,
        None,
    ))
    .expect("register L4 cape");

    cat.register(make_garment(
        "steppe_deel_boots",
        HostSlot::FootwearShoes,
        vec![MountSlot::FootL, MountSlot::FootR],
        ShellLayer::L2,
        0.022,
        vec!["foot.L", "foot.R", "shin.L", "shin.R"],
        vec![BodyMaskRegion::FootL, BodyMaskRegion::FootR],
        None,
        None,
    ))
    .expect("register boots");

    cat.register(make_garment(
        "steppe_fur_felt_hat",
        HostSlot::HeadwearHat,
        vec![MountSlot::Hat],
        ShellLayer::L2,
        0.022,
        vec!["head"],
        vec![],
        Some(HairInteractionSpec {
            mode: HairRenderVariant::UnderHat,
            hidden_regions: vec!["scalp_crown".to_string()],
            hat_brim_y_m: Some(1.67),
        }),
        None,
    ))
    .expect("register hat");

    cat.register(make_garment(
        "ironthorn_closed_helmet",
        HostSlot::HeadwearHat,
        vec![MountSlot::Helmet],
        ShellLayer::L3,
        0.038,
        vec!["head"],
        vec![],
        Some(HairInteractionSpec {
            mode: HairRenderVariant::UnderHelmet,
            hidden_regions: vec!["scalp_crown".to_string(), "scalp_sides".to_string()],
            hat_brim_y_m: Some(1.62),
        }),
        None,
    ))
    .expect("register helmet");

    // Misfiled Wave-8B hairstyle keeping legacy hostSlot="headwear_hat" while mounting to MountSlot::Hair.
    cat.register(make_garment(
        "c6_rc_hair_twin_braids",
        HostSlot::HeadwearHat,
        vec![MountSlot::Hair],
        ShellLayer::L1,
        0.011,
        vec!["head"],
        vec![],
        None,
        None,
    ))
    .expect("register misfiled wave8b hair");

    cat.register(make_garment(
        "knight_full_leather_gloves",
        HostSlot::Gloves,
        vec![MountSlot::GloveL, MountSlot::GloveR],
        ShellLayer::L2,
        0.020,
        vec!["hand.L", "hand.R"],
        vec![],
        None,
        Some(GloveStyle::FullLeather),
    ))
    .expect("register gloves");

    cat
}

struct RejectingFitValidator;

impl WearableFitValidator for RejectingFitValidator {
    fn validate_candidate_loadout(
        &self,
        _recipe: &AppearanceRecipeV2,
        _rig_profile_id: &str,
        candidate_mounts: &[(&str, &GarmentDescriptorV2)],
    ) -> Result<Vec<FitReport>, LoadoutError> {
        let gid = candidate_mounts
            .first()
            .map(|(_, g)| g.id.clone())
            .unwrap_or_else(|| "unknown".to_string());
        Err(LoadoutError::FitRejected {
            garment_id: gid,
            reason: "simulated body-cage penetration 4.8mm exceeds 3.0mm gate".to_string(),
        })
    }
}

fn setup_store_with_actor(actor_id: &str, hairstyle_id: &str) -> CharacterIdentityStore {
    let recipe = sample_recipe(actor_id, hairstyle_id);
    let loadout = CharacterLoadoutState::empty_for_recipe(&recipe);
    let mut rec = CharacterRecord::new(recipe, loadout).expect("valid character record");
    rec.is_player = actor_id == "player_hero";
    let mut store = CharacterIdentityStore::new("slot_primary", "seed_freeport_2026", "2026.12.22-v2");
    store.upsert_record(rec).expect("upsert actor");
    store
}

#[test]
fn failed_prepare_causes_zero_state_and_inventory_mutation() {
    let mut catalog = build_test_catalog();
    // Register an illegal descriptor attempting to cull protected region HEAD (unchecked).
    catalog.register_unchecked(make_garment(
        "bad_head_cull_helm",
        HostSlot::HeadwearHat,
        vec![MountSlot::Helmet],
        ShellLayer::L3,
        0.040,
        vec!["head"],
        vec![BodyMaskRegion::Head],
        None,
        None,
    ));

    let store = setup_store_with_actor("player_hero", "c6_rc_hair_twin_braids");
    let mut inv = ActorInventory::new("player_hero");
    inv.add_item(InventoryItemRecord::new(
        "inst_outer_01",
        "steppe_deel_outer",
        "player_hero",
        HostSlot::UpperOutfit,
    ))
    .expect("add valid item");
    inv.add_item(InventoryItemRecord::new(
        "inst_wrong_host",
        "steppe_deel_outer",
        "player_hero",
        HostSlot::FootwearShoes,
    ))
    .expect("add wrong-host item");
    inv.add_item(InventoryItemRecord::new(
        "inst_bad_head_cull",
        "bad_head_cull_helm",
        "player_hero",
        HostSlot::HeadwearHat,
    ))
    .expect("add bad head cull item");

    let before_store_digest = store.compute_store_digest().expect("store digest");
    let before_inv_digest = inv.compute_digest().expect("inv digest");

    let mut tx_mgr = EquipmentTransactionManager::new();
    let validator = ContractFitValidator::new();

    // 1. Missing inventory item fails closed.
    let err_missing = tx_mgr
        .prepare_equipment_tx(
            "cmd_fail_missing",
            "player_hero",
            Some(0),
            LoadoutOp::Equip {
                item_instance_id: "inst_does_not_exist".to_string(),
                target_host_slot: None,
                target_mount_slots: None,
                allow_replace: false,
                dye_override: None,
            },
            &inv,
            &store,
            &catalog,
            &validator,
        )
        .unwrap_err();
    assert!(matches!(
        err_missing,
        TxError::Loadout(LoadoutError::MissingInventoryItem { .. })
    ));

    // 2. Wrong hostSlot fails closed.
    let err_host = tx_mgr
        .prepare_equipment_tx(
            "cmd_fail_host",
            "player_hero",
            Some(0),
            LoadoutOp::Equip {
                item_instance_id: "inst_wrong_host".to_string(),
                target_host_slot: None,
                target_mount_slots: None,
                allow_replace: false,
                dye_override: None,
            },
            &inv,
            &store,
            &catalog,
            &validator,
        )
        .unwrap_err();
    assert!(matches!(
        err_host,
        TxError::Loadout(LoadoutError::HostSlotMismatch { .. })
    ));

    // 3. Protected bodyMask zone (HEAD) culling fails closed.
    let err_prot = tx_mgr
        .prepare_equipment_tx(
            "cmd_fail_protected",
            "player_hero",
            Some(0),
            LoadoutOp::Equip {
                item_instance_id: "inst_bad_head_cull".to_string(),
                target_host_slot: None,
                target_mount_slots: None,
                allow_replace: false,
                dye_override: None,
            },
            &inv,
            &store,
            &catalog,
            &validator,
        )
        .unwrap_err();
    assert!(matches!(
        err_prot,
        TxError::Loadout(LoadoutError::ProtectedBodyMaskViolation { ref region }) if region == "HEAD"
    ));

    // 4. External WearableFitValidator rejection fails closed.
    let err_fit = tx_mgr
        .prepare_equipment_tx(
            "cmd_fail_fit",
            "player_hero",
            Some(0),
            LoadoutOp::Equip {
                item_instance_id: "inst_outer_01".to_string(),
                target_host_slot: None,
                target_mount_slots: None,
                allow_replace: false,
                dye_override: None,
            },
            &inv,
            &store,
            &catalog,
            &RejectingFitValidator,
        )
        .unwrap_err();
    assert!(matches!(
        err_fit,
        TxError::Loadout(LoadoutError::FitRejected { .. })
    ));

    // 5. Revision mismatch fails closed.
    let err_rev = tx_mgr
        .prepare_equipment_tx(
            "cmd_fail_rev",
            "player_hero",
            Some(99),
            LoadoutOp::Equip {
                item_instance_id: "inst_outer_01".to_string(),
                target_host_slot: None,
                target_mount_slots: None,
                allow_replace: false,
                dye_override: None,
            },
            &inv,
            &store,
            &catalog,
            &validator,
        )
        .unwrap_err();
    assert!(matches!(
        err_rev,
        TxError::RevisionMismatch {
            expected: 99,
            actual: 0,
            ..
        }
    ));

    // 6. Forbidden text hygiene in cmd_id fails closed.
    let err_hygiene = tx_mgr
        .prepare_equipment_tx(
            "cmd \u{00B7} bad",
            "player_hero",
            Some(0),
            LoadoutOp::Equip {
                item_instance_id: "inst_outer_01".to_string(),
                target_host_slot: None,
                target_mount_slots: None,
                allow_replace: false,
                dye_override: None,
            },
            &inv,
            &store,
            &catalog,
            &validator,
        )
        .unwrap_err();
    assert!(matches!(err_hygiene, TxError::InvalidCommandId(_)));

    // Assert ZERO mutation to store, inventory, and pending tx locks.
    assert_eq!(
        store.compute_store_digest().expect("post store digest"),
        before_store_digest
    );
    assert_eq!(inv.compute_digest().expect("post inv digest"), before_inv_digest);
    assert_eq!(tx_mgr.pending_equipment_count(), 0);
}

#[test]
fn prepare_and_abort_preserves_bit_exact_state_and_releases_lock() {
    let catalog = build_test_catalog();
    let validator = ContractFitValidator::new();
    let mut store = setup_store_with_actor("player_hero", "c6_rc_hair_twin_braids");
    let mut inv = ActorInventory::new("player_hero");
    inv.add_item(InventoryItemRecord::new(
        "inst_outer_01",
        "steppe_deel_outer",
        "player_hero",
        HostSlot::UpperOutfit,
    ))
    .expect("add outer");

    let before_store_digest = store.compute_store_digest().expect("before store");
    let before_inv_digest = inv.compute_digest().expect("before inv");

    let mut tx_mgr = EquipmentTransactionManager::new();
    let prepared = tx_mgr
        .prepare_equipment_tx(
            "cmd_abort_test_01",
            "player_hero",
            Some(0),
            LoadoutOp::Equip {
                item_instance_id: "inst_outer_01".to_string(),
                target_host_slot: None,
                target_mount_slots: None,
                allow_replace: false,
                dye_override: None,
            },
            &inv,
            &store,
            &catalog,
            &validator,
        )
        .expect("prepare succeeds");

    assert_eq!(prepared.state, EquipTransactionState::Prepared);
    assert_eq!(tx_mgr.pending_equipment_count(), 1);
    // Preparing MUST NOT mutate committed state or inventory.
    assert_eq!(store.compute_store_digest().expect("pending store"), before_store_digest);
    assert_eq!(inv.compute_digest().expect("pending inv"), before_inv_digest);

    // Concurrent second prepare on the same actor is blocked while lock is held.
    let err_concurrent = tx_mgr
        .prepare_equipment_tx(
            "cmd_abort_test_02",
            "player_hero",
            Some(0),
            LoadoutOp::Equip {
                item_instance_id: "inst_outer_01".to_string(),
                target_host_slot: None,
                target_mount_slots: None,
                allow_replace: false,
                dye_override: None,
            },
            &inv,
            &store,
            &catalog,
            &validator,
        )
        .unwrap_err();
    assert!(matches!(
        err_concurrent,
        TxError::PendingTransactionConflict { .. }
    ));

    // Abort releases the lock with bit-exact pre-tx state.
    let aborted = tx_mgr
        .abort_equipment_tx(&prepared.tx_id, "player_hero", &store)
        .expect("abort succeeds");
    assert_eq!(aborted.state, EquipTransactionState::Aborted);
    assert_eq!(aborted.preserved_revision, 0);
    assert_eq!(tx_mgr.pending_equipment_count(), 0);
    assert_eq!(store.compute_store_digest().expect("after abort store"), before_store_digest);
    assert_eq!(inv.compute_digest().expect("after abort inv"), before_inv_digest);
    assert_eq!(inv.quantity_of("inst_outer_01"), 1);

    // After abort, actor can prepare & commit cleanly.
    let prep2 = tx_mgr
        .prepare_equipment_tx(
            "cmd_after_abort_commit",
            "player_hero",
            Some(0),
            LoadoutOp::Equip {
                item_instance_id: "inst_outer_01".to_string(),
                target_host_slot: None,
                target_mount_slots: None,
                allow_replace: false,
                dye_override: None,
            },
            &inv,
            &store,
            &catalog,
            &validator,
        )
        .expect("re-prepare succeeds");
    let receipt = tx_mgr
        .commit_equipment_tx(&prep2.tx_id, "player_hero", &mut inv, &mut store)
        .expect("commit succeeds");
    assert_eq!(receipt.committed_revision, 1);
    assert_eq!(inv.quantity_of("inst_outer_01"), 0);
}

#[test]
fn prepare_commit_swap_unequip_dye_and_projection_lifecycle() {
    let catalog = build_test_catalog();
    let validator = ContractFitValidator::new();
    let mut store = setup_store_with_actor("player_hero", "c6_rc_hair_twin_braids");
    let mut inv = ActorInventory::new("player_hero");
    for (inst, gid, slot) in [
        ("inst_outer_a", "steppe_deel_outer", HostSlot::UpperOutfit),
        ("inst_outer_b", "freeport_merchant_coat", HostSlot::UpperOutfit),
        ("inst_boots_01", "steppe_deel_boots", HostSlot::FootwearShoes),
    ] {
        inv.add_item(InventoryItemRecord::new(inst, gid, "player_hero", slot))
            .expect("add item");
    }

    let mut tx_mgr = EquipmentTransactionManager::new();

    // 1. Equip outer coat A (revision 0 -> 1).
    let p1 = tx_mgr
        .prepare_equipment_tx(
            "cmd_equip_coat_a",
            "player_hero",
            Some(0),
            LoadoutOp::Equip {
                item_instance_id: "inst_outer_a".to_string(),
                target_host_slot: Some(HostSlot::UpperOutfit),
                target_mount_slots: None,
                allow_replace: false,
                dye_override: None,
            },
            &inv,
            &store,
            &catalog,
            &validator,
        )
        .expect("prepare coat A");
    let r1 = tx_mgr
        .commit_equipment_tx(&p1.tx_id, "player_hero", &mut inv, &mut store)
        .expect("commit coat A");
    assert_eq!(r1.previous_revision, 0);
    assert_eq!(r1.committed_revision, 1);
    assert_eq!(r1.consumed_item_ids, vec!["inst_outer_a"]);
    assert!(r1.returned_item_ids.is_empty());
    assert_eq!(inv.quantity_of("inst_outer_a"), 0);
    assert_eq!(
        store
            .get("player_hero")
            .expect("actor")
            .loadout_state
            .worn_item_at(ShellLayer::L2, MountSlot::OuterTop)
            .map(|i| i.garment_id.as_str()),
        Some("steppe_deel_outer")
    );

    // Transition Committed -> Mounted.
    let mounted = tx_mgr
        .mark_equipment_mounted(&r1.tx_id, "player_hero", &mut store)
        .expect("mark mounted");
    assert_eq!(mounted.state, EquipTransactionState::Mounted);

    // 2. Strict Equip coat B (allow_replace=false) fails closed due to slot conflict.
    let err_conflict = tx_mgr
        .prepare_equipment_tx(
            "cmd_equip_coat_b_strict",
            "player_hero",
            Some(1),
            LoadoutOp::Equip {
                item_instance_id: "inst_outer_b".to_string(),
                target_host_slot: None,
                target_mount_slots: None,
                allow_replace: false,
                dye_override: None,
            },
            &inv,
            &store,
            &catalog,
            &validator,
        )
        .unwrap_err();
    assert!(matches!(
        err_conflict,
        TxError::Loadout(LoadoutError::LayerOrSlotConflict { .. })
    ));

    // 3. Swap coat A -> coat B atomically returns coat A to inventory and equips coat B (rev 1 -> 2).
    let p2 = tx_mgr
        .prepare_equipment_tx(
            "cmd_swap_coat_b",
            "player_hero",
            Some(1),
            LoadoutOp::Swap {
                item_instance_id: "inst_outer_b".to_string(),
                target_host_slot: None,
                target_mount_slots: None,
                dye_override: Some(BTreeMap::from([(
                    "fabric_primary".to_string(),
                    "#234567".to_string(),
                )])),
            },
            &inv,
            &store,
            &catalog,
            &validator,
        )
        .expect("prepare swap");
    let r2 = tx_mgr
        .commit_equipment_tx(&p2.tx_id, "player_hero", &mut inv, &mut store)
        .expect("commit swap");
    assert_eq!(r2.committed_revision, 2);
    assert_eq!(r2.consumed_item_ids, vec!["inst_outer_b"]);
    assert_eq!(r2.returned_item_ids, vec!["inst_outer_a"]);
    assert_eq!(inv.quantity_of("inst_outer_a"), 1);
    assert_eq!(inv.quantity_of("inst_outer_b"), 0);

    // Mark ProjectionFailed on coat B: authoritative state & inventory stay intact (no double deduction).
    let proj_fail = tx_mgr
        .mark_equipment_projection_failed(&r2.tx_id, "player_hero", &mut store)
        .expect("mark projection failed");
    assert_eq!(proj_fail.state, EquipTransactionState::ProjectionFailed);
    assert_eq!(inv.quantity_of("inst_outer_b"), 0);
    assert_eq!(
        store
            .get("player_hero")
            .expect("actor")
            .loadout_state
            .worn_item_at(ShellLayer::L2, MountSlot::OuterTop)
            .map(|i| i.garment_id.as_str()),
        Some("freeport_merchant_coat")
    );

    // 4. Equip multi-slot boots (FootL + FootR), then unequip via FootL removes BOTH slots atomically.
    let p3 = tx_mgr
        .prepare_equipment_tx(
            "cmd_equip_boots",
            "player_hero",
            Some(2),
            LoadoutOp::Equip {
                item_instance_id: "inst_boots_01".to_string(),
                target_host_slot: None,
                target_mount_slots: None,
                allow_replace: false,
                dye_override: None,
            },
            &inv,
            &store,
            &catalog,
            &validator,
        )
        .expect("prepare boots");
    tx_mgr
        .commit_equipment_tx(&p3.tx_id, "player_hero", &mut inv, &mut store)
        .expect("commit boots");
    let actor_rec = store.get("player_hero").expect("actor");
    assert!(actor_rec.loadout_state.worn_item_at(ShellLayer::L2, MountSlot::FootL).is_some());
    assert!(actor_rec.loadout_state.worn_item_at(ShellLayer::L2, MountSlot::FootR).is_some());
    assert_eq!(actor_rec.loadout_state.masked_zone_refcount().get(&BodyMaskRegion::FootL), Some(&1));
    assert_eq!(actor_rec.loadout_state.masked_zone_refcount().get(&BodyMaskRegion::FootR), Some(&1));

    let p4 = tx_mgr
        .prepare_equipment_tx(
            "cmd_unequip_boots_slot",
            "player_hero",
            Some(3),
            LoadoutOp::UnequipSlot {
                mount_slot: MountSlot::FootL,
                layer: None,
            },
            &inv,
            &store,
            &catalog,
            &validator,
        )
        .expect("prepare unequip boots");
    let r4 = tx_mgr
        .commit_equipment_tx(&p4.tx_id, "player_hero", &mut inv, &mut store)
        .expect("commit unequip boots");
    assert_eq!(r4.committed_revision, 4);
    assert_eq!(r4.returned_item_ids, vec!["inst_boots_01"]);
    assert_eq!(inv.quantity_of("inst_boots_01"), 1);
    let actor_rec = store.get("player_hero").expect("actor");
    assert!(actor_rec.loadout_state.worn_item_at(ShellLayer::L2, MountSlot::FootL).is_none());
    assert!(actor_rec.loadout_state.worn_item_at(ShellLayer::L2, MountSlot::FootR).is_none());
    assert!(!actor_rec.loadout_state.hidden_body_regions().contains(&BodyMaskRegion::FootL));

    // 5. Dye override updates worn coat without touching inventory; invalid hex fails closed.
    let bad_dye = tx_mgr
        .prepare_equipment_tx(
            "cmd_bad_dye",
            "player_hero",
            Some(4),
            LoadoutOp::SetDyeOverride {
                item_instance_id: "inst_outer_b".to_string(),
                dye_channels: BTreeMap::from([("fabric_primary".to_string(), "not_a_hex".to_string())]),
            },
            &inv,
            &store,
            &catalog,
            &validator,
        )
        .unwrap_err();
    assert!(matches!(
        bad_dye,
        TxError::Loadout(LoadoutError::InvalidDyeOverride { .. })
    ));

    let p5 = tx_mgr
        .prepare_equipment_tx(
            "cmd_good_dye",
            "player_hero",
            Some(4),
            LoadoutOp::SetDyeOverride {
                item_instance_id: "inst_outer_b".to_string(),
                dye_channels: BTreeMap::from([("fabric_primary".to_string(), "#8a2b2b".to_string())]),
            },
            &inv,
            &store,
            &catalog,
            &validator,
        )
        .expect("prepare dye");
    let r5 = tx_mgr
        .commit_equipment_tx(&p5.tx_id, "player_hero", &mut inv, &mut store)
        .expect("commit dye");
    assert_eq!(r5.committed_revision, 5);
    assert_eq!(
        store
            .get("player_hero")
            .expect("actor")
            .loadout_state
            .worn_item_at(ShellLayer::L2, MountSlot::OuterTop)
            .and_then(|i| i.dye_channels.get("fabric_primary"))
            .map(String::as_str),
        Some("#8a2b2b")
    );
}

#[test]
fn idempotent_cmd_id_replay_returns_exact_cached_receipt_with_zero_duplicate_deduction() {
    let catalog = build_test_catalog();
    let validator = ContractFitValidator::new();
    let mut store = setup_store_with_actor("player_hero", "c6_rc_hair_twin_braids");
    let mut inv = ActorInventory::new("player_hero");
    // Give quantity = 3 so any duplicate inventory deduction would drop 2 -> 1!
    inv.add_item(
        InventoryItemRecord::new(
            "inst_outer_stack",
            "steppe_deel_outer",
            "player_hero",
            HostSlot::UpperOutfit,
        )
        .with_quantity(3),
    )
    .expect("add 3 coats");

    let op = LoadoutOp::Equip {
        item_instance_id: "inst_outer_stack".to_string(),
        target_host_slot: None,
        target_mount_slots: None,
        allow_replace: false,
        dye_override: None,
    };

    let mut tx_mgr = EquipmentTransactionManager::new();
    let p1 = tx_mgr
        .prepare_equipment_tx(
            "cmd_idem_equip_001",
            "player_hero",
            Some(0),
            op.clone(),
            &inv,
            &store,
            &catalog,
            &validator,
        )
        .expect("initial prepare");
    assert!(!p1.is_idempotent_replay);
    let r1 = tx_mgr
        .commit_equipment_tx(&p1.tx_id, "player_hero", &mut inv, &mut store)
        .expect("initial commit");
    assert_eq!(inv.quantity_of("inst_outer_stack"), 2);
    assert_eq!(r1.committed_revision, 1);

    // Replay 1: Re-run prepare + commit with identical cmd_id and payload.
    let p_replay = tx_mgr
        .prepare_equipment_tx(
            "cmd_idem_equip_001",
            "player_hero",
            Some(0),
            op.clone(),
            &inv,
            &store,
            &catalog,
            &validator,
        )
        .expect("idempotent prepare replay");
    assert!(p_replay.is_idempotent_replay);
    assert_eq!(p_replay.tx_id, r1.tx_id);

    let r_replay_1 = tx_mgr
        .commit_equipment_tx(&p_replay.tx_id, "player_hero", &mut inv, &mut store)
        .expect("idempotent commit replay");
    assert_eq!(r_replay_1, r1);
    assert_eq!(inv.quantity_of("inst_outer_stack"), 2, "ZERO duplicate deduction!");
    assert_eq!(store.get("player_hero").expect("actor").loadout_revision, 1);

    // Replay 2: Direct commit retry on tx_id.
    let r_replay_2 = tx_mgr
        .commit_equipment_tx(&r1.tx_id, "player_hero", &mut inv, &mut store)
        .expect("direct commit retry");
    assert_eq!(r_replay_2, r1);
    assert_eq!(inv.quantity_of("inst_outer_stack"), 2);

    // Replay 3: Cold F5/F9 snapshot reload + fresh EquipmentTransactionManager still enforces idempotency!
    let snap_json = store.to_snapshot_json().expect("export snapshot");
    let mut reloaded_store = CharacterIdentityStore::from_snapshot_json(&snap_json).expect("reload");
    let mut fresh_mgr = EquipmentTransactionManager::new();
    let p_cold = fresh_mgr
        .prepare_equipment_tx(
            "cmd_idem_equip_001",
            "player_hero",
            Some(0),
            op,
            &inv,
            &reloaded_store,
            &catalog,
            &validator,
        )
        .expect("cold reload idempotent prepare");
    assert!(p_cold.is_idempotent_replay);
    let r_cold = fresh_mgr
        .commit_equipment_tx(&p_cold.tx_id, "player_hero", &mut inv, &mut reloaded_store)
        .expect("cold reload idempotent commit");
    assert_eq!(r_cold, r1);
    assert_eq!(inv.quantity_of("inst_outer_stack"), 2, "ZERO duplicate deduction across cold reload!");

    // Conflict: Replaying same cmd_id with a DIFFERENT payload fails closed with CommandConflict!
    let err_conflict = tx_mgr
        .prepare_equipment_tx(
            "cmd_idem_equip_001",
            "player_hero",
            Some(1),
            LoadoutOp::UnequipByInstance {
                item_instance_id: "inst_outer_stack".to_string(),
            },
            &inv,
            &store,
            &catalog,
            &validator,
        )
        .unwrap_err();
    assert!(matches!(err_conflict, TxError::CommandConflict { .. }));
    assert_eq!(inv.quantity_of("inst_outer_stack"), 2);
}

#[test]
fn strict_cross_actor_rejection_blocks_item_theft_commit_abort_and_replay() {
    let catalog = build_test_catalog();
    let validator = ContractFitValidator::new();

    let mut store = setup_store_with_actor("actor_alpha", "c6_rc_hair_twin_braids");
    let rec_b = CharacterRecord::new(
        sample_recipe("actor_beta", "c6_rc_hair_high_ponytail"),
        CharacterLoadoutState::empty_for_recipe(&sample_recipe("actor_beta", "c6_rc_hair_high_ponytail")),
    )
    .expect("actor_beta record");
    store.upsert_record(rec_b).expect("upsert beta");

    let mut inv_a = ActorInventory::new("actor_alpha");
    inv_a
        .add_item(InventoryItemRecord::new(
            "inst_alpha_coat",
            "steppe_deel_outer",
            "actor_alpha",
            HostSlot::UpperOutfit,
        ))
        .expect("add alpha coat");
    // Smuggle a beta-owned bound item into alpha's bag to verify item-level ownership rejection.
    inv_a.insert_unchecked_for_audit(InventoryItemRecord::new(
        "inst_beta_bound_hat",
        "steppe_fur_felt_hat",
        "actor_beta",
        HostSlot::HeadwearHat,
    ));

    let mut inv_b = ActorInventory::new("actor_beta");
    inv_b
        .add_item(InventoryItemRecord::new(
            "inst_beta_cape",
            "steppe_falconer_halfcape",
            "actor_beta",
            HostSlot::CloakBackpiece,
        ))
        .expect("add beta cape");

    let store_digest_0 = store.compute_store_digest().expect("digest0");
    let inv_a_digest_0 = inv_a.compute_digest().expect("inv_a0");
    let inv_b_digest_0 = inv_b.compute_digest().expect("inv_b0");

    let mut tx_mgr = EquipmentTransactionManager::new();

    // 1. Passing Actor B's inventory container to equip onto Actor A -> CrossActorViolation.
    let err_wrong_bag = tx_mgr
        .prepare_equipment_tx(
            "cmd_cross_bag",
            "actor_alpha",
            Some(0),
            LoadoutOp::Equip {
                item_instance_id: "inst_beta_cape".to_string(),
                target_host_slot: None,
                target_mount_slots: None,
                allow_replace: false,
                dye_override: None,
            },
            &inv_b,
            &store,
            &catalog,
            &validator,
        )
        .unwrap_err();
    assert!(matches!(err_wrong_bag, TxError::CrossActorViolation { .. }));

    // 2. Equipping Actor B's bound item smuggled inside Actor A's bag -> CrossActorViolation.
    let err_smuggled = tx_mgr
        .prepare_equipment_tx(
            "cmd_cross_bound_item",
            "actor_alpha",
            Some(0),
            LoadoutOp::Equip {
                item_instance_id: "inst_beta_bound_hat".to_string(),
                target_host_slot: None,
                target_mount_slots: None,
                allow_replace: false,
                dye_override: None,
            },
            &inv_a,
            &store,
            &catalog,
            &validator,
        )
        .unwrap_err();
    assert!(matches!(err_smuggled, TxError::CrossActorViolation { .. }));

    // Zero mutation after both theft attempts.
    assert_eq!(store.compute_store_digest().expect("d"), store_digest_0);
    assert_eq!(inv_a.compute_digest().expect("a"), inv_a_digest_0);
    assert_eq!(inv_b.compute_digest().expect("b"), inv_b_digest_0);

    // 3. Prepare legitimate tx for Actor A, then Actor B attempts commit AND abort -> both rejected!
    let prep_a = tx_mgr
        .prepare_equipment_tx(
            "cmd_alpha_legit",
            "actor_alpha",
            Some(0),
            LoadoutOp::Equip {
                item_instance_id: "inst_alpha_coat".to_string(),
                target_host_slot: None,
                target_mount_slots: None,
                allow_replace: false,
                dye_override: None,
            },
            &inv_a,
            &store,
            &catalog,
            &validator,
        )
        .expect("prepare alpha");

    let err_cross_commit = tx_mgr
        .commit_equipment_tx(&prep_a.tx_id, "actor_beta", &mut inv_b, &mut store)
        .unwrap_err();
    assert!(matches!(err_cross_commit, TxError::CrossActorViolation { .. }));

    let err_cross_abort = tx_mgr
        .abort_equipment_tx(&prep_a.tx_id, "actor_beta", &store)
        .unwrap_err();
    assert!(matches!(err_cross_abort, TxError::CrossActorViolation { .. }));

    // Actor A's pending lock MUST remain intact and unmutated so Actor A can commit cleanly.
    assert_eq!(store.compute_store_digest().expect("d"), store_digest_0);
    assert_eq!(tx_mgr.pending_equipment_count(), 1);

    let rcpt_a = tx_mgr
        .commit_equipment_tx(&prep_a.tx_id, "actor_alpha", &mut inv_a, &mut store)
        .expect("actor alpha commits cleanly");
    assert_eq!(rcpt_a.committed_revision, 1);

    // 4. Actor B attempting to replay Actor A's committed cmd_id -> CrossActorViolation.
    let err_cross_replay = tx_mgr
        .prepare_equipment_tx(
            "cmd_alpha_legit",
            "actor_beta",
            Some(0),
            LoadoutOp::Equip {
                item_instance_id: "inst_alpha_coat".to_string(),
                target_host_slot: None,
                target_mount_slots: None,
                allow_replace: false,
                dye_override: None,
            },
            &inv_b,
            &store,
            &catalog,
            &validator,
        )
        .unwrap_err();
    assert!(matches!(err_cross_replay, TxError::CrossActorViolation { .. }));

    // 5. Cross-actor AppearanceEditTx: Actor A cannot submit Actor B's recipe, nor can B commit/abort A's tx.
    let err_cross_app = tx_mgr
        .prepare_appearance_tx(
            "cmd_app_cross_recipe",
            "actor_alpha",
            Some(1),
            AppearanceEditOp::ReplaceRecipe(sample_recipe("actor_beta", "c6_rc_hair_wavy_short")),
            &store,
        )
        .unwrap_err();
    assert!(matches!(err_cross_app, TxError::CrossActorViolation { .. }));

    let prep_app_a = tx_mgr
        .prepare_appearance_tx(
            "cmd_app_alpha_01",
            "actor_alpha",
            Some(1),
            AppearanceEditOp::Patch(AppearancePatch {
                face_preset_id: Some("steppe_face_03".to_string()),
                ..Default::default()
            }),
            &store,
        )
        .expect("prepare alpha appearance");
    assert!(matches!(
        tx_mgr.commit_appearance_tx(&prep_app_a.tx_id, "actor_beta", &mut store),
        Err(TxError::CrossActorViolation { .. })
    ));
    assert!(matches!(
        tx_mgr.abort_appearance_tx(&prep_app_a.tx_id, "actor_beta", &store),
        Err(TxError::CrossActorViolation { .. })
    ));
}

#[test]
fn multi_layer_body_mask_refcount_restores_zones_and_protects_vital_regions() {
    let catalog = build_test_catalog();
    let validator = ContractFitValidator::new();
    let mut store = setup_store_with_actor("player_hero", "c6_rc_hair_twin_braids");
    let mut inv = ActorInventory::new("player_hero");
    for (inst, gid, slot) in [
        ("inst_l1", "steppe_deel_inner", HostSlot::UpperOutfit),
        ("inst_l2", "steppe_deel_outer", HostSlot::UpperOutfit),
        ("inst_l3", "steppe_falconer_vest", HostSlot::UpperOutfit),
        ("inst_l4", "steppe_falconer_halfcape", HostSlot::CloakBackpiece),
    ] {
        inv.add_item(InventoryItemRecord::new(inst, gid, "player_hero", slot))
            .expect("add layered item");
    }

    let mut tx_mgr = EquipmentTransactionManager::new();
    let mut equip_and_commit = |cmd: &str, inst: &str, rev: u64| {
        let p = tx_mgr
            .prepare_equipment_tx(
                cmd,
                "player_hero",
                Some(rev),
                LoadoutOp::Equip {
                    item_instance_id: inst.to_string(),
                    target_host_slot: None,
                    target_mount_slots: None,
                    allow_replace: false,
                    dye_override: None,
                },
                &inv,
                &store,
                &catalog,
                &validator,
            )
            .expect("prepare layered equip");
        tx_mgr
            .commit_equipment_tx(&p.tx_id, "player_hero", &mut inv, &mut store)
            .expect("commit layered equip")
    };

    // Equip L1 [CHEST, ABDOMEN]
    equip_and_commit("cmd_l1", "inst_l1", 0);
    // Equip L2 [CHEST, BACK, ABDOMEN, UPPER_ARM_L, UPPER_ARM_R]
    equip_and_commit("cmd_l2", "inst_l2", 1);
    // Equip L3 [CHEST, BACK]
    equip_and_commit("cmd_l3", "inst_l3", 2);
    // Equip L4 [BACK]
    equip_and_commit("cmd_l4", "inst_l4", 3);

    {
        let ls = &store.get("player_hero").expect("actor").loadout_state;
        assert_eq!(ls.masked_zone_refcount().get(&BodyMaskRegion::Chest), Some(&3));
        assert_eq!(ls.masked_zone_refcount().get(&BodyMaskRegion::Back), Some(&3));
        assert_eq!(ls.masked_zone_refcount().get(&BodyMaskRegion::Abdomen), Some(&2));
        assert_eq!(ls.masked_zone_refcount().get(&BodyMaskRegion::UpperArmL), Some(&1));
        assert_eq!(ls.masked_zone_refcount().get(&BodyMaskRegion::UpperArmR), Some(&1));
        for protected in BodyMaskRegion::PROTECTED_4 {
            assert!(!ls.masked_zone_refcount().contains_key(&protected));
            assert!(!ls.hidden_body_regions().contains(&protected));
        }
    }

    // Unequip L2 outer coat: BACK still held by L3+L4 (count 2), CHEST still held by L1+L3 (count 2),
    // ABDOMEN still held by L1 (count 1), while UPPER_ARM_L/R drop to 0 and are restored!
    let p_un_l2 = tx_mgr
        .prepare_equipment_tx(
            "cmd_unequip_l2",
            "player_hero",
            Some(4),
            LoadoutOp::UnequipByInstance {
                item_instance_id: "inst_l2".to_string(),
            },
            &inv,
            &store,
            &catalog,
            &validator,
        )
        .expect("prepare unequip L2");
    tx_mgr
        .commit_equipment_tx(&p_un_l2.tx_id, "player_hero", &mut inv, &mut store)
        .expect("commit unequip L2");

    {
        let ls = &store.get("player_hero").expect("actor").loadout_state;
        assert_eq!(ls.masked_zone_refcount().get(&BodyMaskRegion::Chest), Some(&2));
        assert_eq!(ls.masked_zone_refcount().get(&BodyMaskRegion::Back), Some(&2));
        assert_eq!(ls.masked_zone_refcount().get(&BodyMaskRegion::Abdomen), Some(&1));
        assert!(!ls.masked_zone_refcount().contains_key(&BodyMaskRegion::UpperArmL));
        assert!(!ls.hidden_body_regions().contains(&BodyMaskRegion::UpperArmL));
        assert!(!ls.hidden_body_regions().contains(&BodyMaskRegion::UpperArmR));
        assert!(ls.hidden_body_regions().contains(&BodyMaskRegion::Chest));
    }

    // Unequip L4, L3, L1 -> all refcounts and hidden body regions cleanly reach empty.
    for (idx, inst) in ["inst_l4", "inst_l3", "inst_l1"].iter().enumerate() {
        let rev = 5 + idx as u64;
        let p = tx_mgr
            .prepare_equipment_tx(
                &format!("cmd_unequip_{inst}"),
                "player_hero",
                Some(rev),
                LoadoutOp::UnequipByInstance {
                    item_instance_id: (*inst).to_string(),
                },
                &inv,
                &store,
                &catalog,
                &validator,
            )
            .expect("prepare unequip");
        tx_mgr
            .commit_equipment_tx(&p.tx_id, "player_hero", &mut inv, &mut store)
            .expect("commit unequip");
    }

    let ls = &store.get("player_hero").expect("actor").loadout_state;
    assert!(ls.masked_zone_refcount().is_empty());
    assert!(ls.hidden_body_regions().is_empty());
}

#[test]
fn hat_helmet_and_misfiled_hair_coexistence_preserves_recipe_hairstyle_id() {
    let catalog = build_test_catalog();
    let validator = ContractFitValidator::new();
    let original_hair = "c6_rc_hair_twin_braids";
    let mut store = setup_store_with_actor("player_hero", original_hair);
    let mut inv = ActorInventory::new("player_hero");
    for (inst, gid) in [
        ("inst_hat_01", "steppe_fur_felt_hat"),
        ("inst_helm_01", "ironthorn_closed_helmet"),
        ("inst_hair_01", "c6_rc_hair_twin_braids"),
    ] {
        inv.add_item(InventoryItemRecord::new(
            inst,
            gid,
            "player_hero",
            HostSlot::HeadwearHat,
        ))
        .expect("add headwear/hair item");
    }

    let mut tx_mgr = EquipmentTransactionManager::new();

    // 1. Equip Hat -> HairRenderVariant::UnderHat, recipe.hairstyle_id untouched.
    let p1 = tx_mgr
        .prepare_equipment_tx(
            "cmd_wear_hat",
            "player_hero",
            Some(0),
            LoadoutOp::Equip {
                item_instance_id: "inst_hat_01".to_string(),
                target_host_slot: None,
                target_mount_slots: None,
                allow_replace: false,
                dye_override: None,
            },
            &inv,
            &store,
            &catalog,
            &validator,
        )
        .expect("prepare hat");
    tx_mgr
        .commit_equipment_tx(&p1.tx_id, "player_hero", &mut inv, &mut store)
        .expect("commit hat");

    {
        let rec = store.get("player_hero").expect("actor");
        assert_eq!(rec.appearance_recipe.hairstyle_id, original_hair);
        assert_eq!(rec.loadout_state.hair_state().active_hairstyle_id, original_hair);
        assert_eq!(
            rec.loadout_state.hair_state().render_variant,
            HairRenderVariant::UnderHat
        );
        assert_eq!(
            rec.loadout_state.active_headwear_instance_id(),
            Some("inst_hat_01")
        );
    }

    // 2. Equip misfiled Wave-8B hairstyle (hostSlot=headwear_hat -> mountSlot=hair) WHILE wearing hat!
    let p_hair = tx_mgr
        .prepare_equipment_tx(
            "cmd_mount_wave8b_hair",
            "player_hero",
            Some(1),
            LoadoutOp::Equip {
                item_instance_id: "inst_hair_01".to_string(),
                target_host_slot: None,
                target_mount_slots: None,
                allow_replace: false,
                dye_override: None,
            },
            &inv,
            &store,
            &catalog,
            &validator,
        )
        .expect("misfiled wave8b hair coexists cleanly with hat");
    tx_mgr
        .commit_equipment_tx(&p_hair.tx_id, "player_hero", &mut inv, &mut store)
        .expect("commit hair");

    // 3. Swap Hat -> Helmet -> HairRenderVariant::UnderHelmet, hat returned to inventory, hair intact.
    let p2 = tx_mgr
        .prepare_equipment_tx(
            "cmd_swap_helmet",
            "player_hero",
            Some(2),
            LoadoutOp::Swap {
                item_instance_id: "inst_helm_01".to_string(),
                target_host_slot: None,
                target_mount_slots: None,
                dye_override: None,
            },
            &inv,
            &store,
            &catalog,
            &validator,
        )
        .expect("prepare helmet swap");
    tx_mgr
        .commit_equipment_tx(&p2.tx_id, "player_hero", &mut inv, &mut store)
        .expect("commit helmet swap");
    assert_eq!(inv.quantity_of("inst_hat_01"), 1);
    {
        let rec = store.get("player_hero").expect("actor");
        assert_eq!(rec.appearance_recipe.hairstyle_id, original_hair);
        assert_eq!(
            rec.loadout_state.hair_state().render_variant,
            HairRenderVariant::UnderHelmet
        );
        assert_eq!(
            rec.loadout_state.active_headwear_instance_id(),
            Some("inst_helm_01")
        );
    }

    // 4. Unequip Helmet -> HairRenderVariant::Default & original recipe.hairstyle_id preserved untouched!
    let p3 = tx_mgr
        .prepare_equipment_tx(
            "cmd_remove_helmet",
            "player_hero",
            Some(3),
            LoadoutOp::UnequipByInstance {
                item_instance_id: "inst_helm_01".to_string(),
            },
            &inv,
            &store,
            &catalog,
            &validator,
        )
        .expect("prepare remove helmet");
    tx_mgr
        .commit_equipment_tx(&p3.tx_id, "player_hero", &mut inv, &mut store)
        .expect("commit remove helmet");

    let rec = store.get("player_hero").expect("actor");
    assert_eq!(rec.appearance_recipe.hairstyle_id, original_hair);
    assert_eq!(rec.loadout_state.hair_state().active_hairstyle_id, original_hair);
    assert_eq!(
        rec.loadout_state.hair_state().render_variant,
        HairRenderVariant::Default
    );
    assert!(rec.loadout_state.hair_state().hidden_regions.is_empty());
    assert!(rec.loadout_state.active_headwear_instance_id().is_none());
}

#[test]
fn appearance_edit_tx_prepare_commit_abort_and_hair_sync_with_active_hat() {
    let catalog = build_test_catalog();
    let validator = ContractFitValidator::new();
    let mut store = setup_store_with_actor("player_hero", "c6_rc_hair_twin_braids");
    let mut inv = ActorInventory::new("player_hero");
    inv.add_item(InventoryItemRecord::new(
        "inst_hat_01",
        "steppe_fur_felt_hat",
        "player_hero",
        HostSlot::HeadwearHat,
    ))
    .expect("add hat");

    let mut tx_mgr = EquipmentTransactionManager::new();
    // Equip a hat first so we verify appearance edit syncs hairstyle without dropping hat variant.
    let ph = tx_mgr
        .prepare_equipment_tx(
            "cmd_hat_before_edit",
            "player_hero",
            Some(0),
            LoadoutOp::Equip {
                item_instance_id: "inst_hat_01".to_string(),
                target_host_slot: None,
                target_mount_slots: None,
                allow_replace: false,
                dye_override: None,
            },
            &inv,
            &store,
            &catalog,
            &validator,
        )
        .expect("prepare hat");
    tx_mgr
        .commit_equipment_tx(&ph.tx_id, "player_hero", &mut inv, &mut store)
        .expect("commit hat");

    let before_digest = store.compute_store_digest().expect("digest");

    // 1. Invalid appearance patch fails closed with zero mutation.
    let err_bad_hex = tx_mgr
        .prepare_appearance_tx(
            "cmd_app_bad_hex",
            "player_hero",
            Some(1),
            AppearanceEditOp::Patch(AppearancePatch {
                skin_tone_hex: Some("zzzzzz".to_string()),
                ..Default::default()
            }),
            &store,
        )
        .unwrap_err();
    assert!(matches!(err_bad_hex, TxError::AppearanceContract(_)));
    assert_eq!(store.compute_store_digest().expect("d"), before_digest);

    // 2. Prepare AppearanceDraft edit + Abort -> zero mutation.
    let mut draft = AppearanceDraft::begin(
        store
            .get("player_hero")
            .expect("actor")
            .appearance_recipe
            .clone(),
    );
    draft.set_face_preset("steppe_face_04");
    draft.set_hairstyle("c6_rc_hair_high_ponytail");
    draft.set_colors("#c78e65", "#3a2519", "#3b6e8c", "#2d1e14");

    let prep_abort = tx_mgr
        .prepare_appearance_tx(
            "cmd_app_abort_01",
            "player_hero",
            Some(1),
            AppearanceEditOp::ApplyDraft(draft.clone()),
            &store,
        )
        .expect("prepare appearance draft");
    assert_eq!(store.compute_store_digest().expect("d"), before_digest);

    let aborted = tx_mgr
        .abort_appearance_tx(&prep_abort.tx_id, "player_hero", &store)
        .expect("abort appearance");
    assert_eq!(aborted.state, EquipTransactionState::Aborted);
    assert_eq!(store.compute_store_digest().expect("d"), before_digest);

    // 3. Prepare + Commit AppearanceDraft -> bumps appearance_revision, keeps UnderHat active!
    let prep_commit = tx_mgr
        .prepare_appearance_tx(
            "cmd_app_commit_01",
            "player_hero",
            Some(1),
            AppearanceEditOp::ApplyDraft(draft.clone()),
            &store,
        )
        .expect("prepare appearance commit");
    let rcpt = tx_mgr
        .commit_appearance_tx(&prep_commit.tx_id, "player_hero", &mut store)
        .expect("commit appearance");
    assert_eq!(rcpt.previous_revision, 1);
    assert_eq!(rcpt.committed_revision, 2);
    assert_eq!(rcpt.committed_hairstyle_id, "c6_rc_hair_high_ponytail");

    let rec = store.get("player_hero").expect("actor");
    assert_eq!(rec.appearance_revision, 2);
    assert_eq!(rec.appearance_recipe.face_preset_id, "steppe_face_04");
    assert_eq!(rec.appearance_recipe.hairstyle_id, "c6_rc_hair_high_ponytail");
    assert_eq!(
        rec.loadout_state.hair_state().active_hairstyle_id,
        "c6_rc_hair_high_ponytail"
    );
    assert_eq!(
        rec.loadout_state.hair_state().render_variant,
        HairRenderVariant::UnderHat
    );

    // 4. Replay cmd_app_commit_01 returns exact cached receipt with zero extra revision bump!
    let replay_prep = tx_mgr
        .prepare_appearance_tx(
            "cmd_app_commit_01",
            "player_hero",
            Some(1),
            AppearanceEditOp::ApplyDraft(draft),
            &store,
        )
        .expect("idempotent appearance replay");
    assert!(replay_prep.is_idempotent_replay);
    let replay_rcpt = tx_mgr
        .commit_appearance_tx(&replay_prep.tx_id, "player_hero", &mut store)
        .expect("idempotent appearance commit");
    assert_eq!(replay_rcpt, rcpt);
    assert_eq!(store.get("player_hero").expect("actor").appearance_revision, 2);
}

#[test]
fn identity_store_json_roundtrip_bit_identical_digest_and_f5_f9_slot_isolation() {
    let catalog = build_test_catalog();
    let validator = ContractFitValidator::new();
    let mut store = setup_store_with_actor("player_hero", "c6_rc_hair_twin_braids");
    let mut inv = ActorInventory::new("player_hero");
    inv.add_item(InventoryItemRecord::new(
        "inst_coat_01",
        "steppe_deel_outer",
        "player_hero",
        HostSlot::UpperOutfit,
    ))
    .expect("add coat");
    inv.add_item(InventoryItemRecord::new(
        "inst_cape_01",
        "steppe_falconer_halfcape",
        "player_hero",
        HostSlot::CloakBackpiece,
    ))
    .expect("add cape");

    let mut tx_mgr = EquipmentTransactionManager::new();
    let p1 = tx_mgr
        .prepare_equipment_tx(
            "cmd_slot_a_equip",
            "player_hero",
            Some(0),
            LoadoutOp::Equip {
                item_instance_id: "inst_coat_01".to_string(),
                target_host_slot: None,
                target_mount_slots: None,
                allow_replace: false,
                dye_override: None,
            },
            &inv,
            &store,
            &catalog,
            &validator,
        )
        .expect("prepare coat");
    tx_mgr
        .commit_equipment_tx(&p1.tx_id, "player_hero", &mut inv, &mut store)
        .expect("commit coat");

    // 1. JSON snapshot roundtrip produces bit-identical SHA-256 digest (64 lowercase hex chars).
    let digest_a = store.compute_store_digest().expect("digest A");
    assert_eq!(digest_a.len(), 64);
    assert!(digest_a.chars().all(|c| c.is_ascii_hexdigit() && !c.is_ascii_uppercase()));

    let snap_a = store.to_snapshot_json().expect("snapshot A");
    let reloaded_a = CharacterIdentityStore::from_snapshot_json(&snap_a).expect("reload A");
    assert_eq!(reloaded_a, store);
    assert_eq!(
        reloaded_a.compute_store_digest().expect("reloaded digest"),
        digest_a
    );

    // 2. Tampering snapshot JSON fails closed with DigestMismatch and zero mutation on restore.
    let tampered = snap_a.replacen("steppe_face_02", "steppe_face_99", 1);
    assert_ne!(tampered, snap_a);
    let tamper_err = CharacterIdentityStore::from_snapshot_json(&tampered).unwrap_err();
    assert!(matches!(tamper_err, IdentityStoreError::DigestMismatch { .. }));

    let mut active = store.clone();
    assert!(active.restore_into_slot(&tampered).is_err());
    assert_eq!(active.compute_store_digest().expect("untouched"), digest_a);

    // 3. F5/F9 SaveSlotVault isolation between slot_f5_a and slot_f5_b.
    let mut vault = SaveSlotVault::new();
    let slot_a_digest = vault.save_slot("slot_f5_a", &active).expect("save slot A");

    // Mutate active store further and save into slot_f5_b.
    let p2 = tx_mgr
        .prepare_equipment_tx(
            "cmd_slot_b_cape",
            "player_hero",
            Some(1),
            LoadoutOp::Equip {
                item_instance_id: "inst_cape_01".to_string(),
                target_host_slot: None,
                target_mount_slots: None,
                allow_replace: false,
                dye_override: None,
            },
            &inv,
            &active,
            &catalog,
            &validator,
        )
        .expect("prepare cape");
    tx_mgr
        .commit_equipment_tx(&p2.tx_id, "player_hero", &mut inv, &mut active)
        .expect("commit cape");
    let slot_b_digest = vault.save_slot("slot_f5_b", &active).expect("save slot B");
    assert_ne!(slot_a_digest, slot_b_digest);

    // Slot A MUST remain completely unaffected by mutations committed to Slot B.
    assert_eq!(vault.slot_digest("slot_f5_a").expect("slot A digest"), slot_a_digest);

    // F9 restore Slot A restores exact pre-cape state; F9 restore Slot B restores cape cleanly!
    let restored_a_digest = vault
        .restore_active_from_slot("slot_f5_a", &mut active)
        .expect("restore slot A");
    assert_eq!(restored_a_digest, slot_a_digest);
    assert!(active
        .get("player_hero")
        .expect("actor")
        .loadout_state
        .worn_item_at(ShellLayer::L4, MountSlot::Cape)
        .is_none());

    let restored_b_digest = vault
        .restore_active_from_slot("slot_f5_b", &mut active)
        .expect("restore slot B");
    assert_eq!(restored_b_digest, slot_b_digest);
    assert!(active
        .get("player_hero")
        .expect("actor")
        .loadout_state
        .worn_item_at(ShellLayer::L4, MountSlot::Cape)
        .is_some());

    // Corrupted Slot C fails rollback cleanly without touching active store (still at Slot B).
    vault.inject_raw_slot_json("slot_f5_corrupt", tampered);
    assert!(vault
        .restore_active_from_slot("slot_f5_corrupt", &mut active)
        .is_err());
    assert_eq!(active.compute_store_digest().expect("still B"), slot_b_digest);

    // Multiplayer-safe public appearance replication envelope contains visible equipment only.
    let public_map = active.public_appearance_states();
    let pub_hero = public_map.get("player_hero").expect("public hero");
    assert_eq!(pub_hero.actor_public_id, "player_hero");
    assert_eq!(
        pub_hero.visible_equipment_ids.get(&MountSlot::OuterTop).map(String::as_str),
        Some("steppe_deel_outer")
    );
    assert_eq!(
        pub_hero.visible_equipment_ids.get(&MountSlot::Cape).map(String::as_str),
        Some("steppe_falconer_halfcape")
    );
}

#[test]
fn legacy_v05_save_migration_replaces_uncontextualized_chancellor_surcoat_and_preserves_overrides() {
    let generator = NpcAppearanceGenerator::bundled().expect("bundled generator");
    let catalog = build_test_catalog();

    // 1. Legacy v0.5 player save with `selected_character_id = "char_cinder"` and default
    // hardcoded `royal_morningstar_surcoat` (chancellor surcoat) in `wardrobe_sync_state`.
    let mut legacy_player = LegacyCharacterSavePayload {
        legacy_version: "0.5".to_string(),
        schema_version: Some(1),
        world_seed: Some("freeport_world_2026".to_string()),
        actor_id: Some("player_hero".to_string()),
        selected_character_id: Some("char_cinder".to_string()),
        role: Some("harbor".to_string()),
        is_player: true,
        wardrobe_sync_state: Some(LegacyWardrobeSyncState {
            schema_version: Some(1),
            equipped_slots: BTreeMap::from([
                ("torso".to_string(), "royal_morningstar_surcoat".to_string()),
                ("cloak".to_string(), "morningstar_heraldic_halfcape".to_string()),
                ("bracer".to_string(), "bracer_auto".to_string()),
                ("glove".to_string(), "glove_none".to_string()),
            ]),
            glove_style: Some("none".to_string()),
            environmental_wetness: Some(0.15),
        }),
        ..Default::default()
    };
    let sealed_digest = compute_legacy_payload_digest(&legacy_player).expect("legacy digest");
    legacy_player.source_digest_sha256 = Some(sealed_digest.clone());

    let player_out =
        migrate_legacy_character_state(&legacy_player, &generator, Some(&catalog)).expect("migrate player");
    assert_eq!(player_out.source_digest_sha256, sealed_digest);
    assert_eq!(player_out.normalized_race_id, "c2_rc_race_morningstar_human");
    assert!(player_out.replaced_legacy_chancellor_default);
    assert!(player_out.record.is_player);
    assert!(player_out.record.validate().is_ok());

    // Verify zero chancellor surcoat remains, authentic harbor outfit is equipped, and explicit cloak preserved.
    let worn_ids: BTreeSet<&str> = player_out
        .record
        .loadout_state
        .unique_worn_items()
        .into_iter()
        .map(|i| i.garment_id.as_str())
        .collect();
    assert!(!worn_ids.contains(LEGACY_CHANCELLOR_SURCOAT_ID));
    assert!(worn_ids.contains("c2_ward_cloak_morningstar_heraldic_halfcape"));

    // Determinism check: migrating identical JSON a second time yields bit-exact identical digest!
    let legacy_json = serde_json::to_string(&legacy_player).expect("json");
    let player_out_2 =
        migrate_legacy_character_json(&legacy_json, &generator, Some(&catalog)).expect("migrate json");
    assert_eq!(
        player_out_2.post_migration_digest_sha256,
        player_out.post_migration_digest_sha256
    );
    assert_eq!(player_out_2.record, player_out.record);

    // Tampered source_digest_sha256 fails closed BEFORE migrating.
    let mut tampered_legacy = legacy_player.clone();
    tampered_legacy.source_digest_sha256 = Some("0".repeat(64));
    assert!(matches!(
        migrate_legacy_character_state(&tampered_legacy, &generator, Some(&catalog)),
        Err(MigrationError::SourceDigestMismatch { .. })
    ));

    // Unsupported future schema version fails closed.
    let mut future_legacy = legacy_player.clone();
    future_legacy.source_digest_sha256 = None;
    future_legacy.schema_version = Some(99);
    assert!(matches!(
        migrate_legacy_character_state(&future_legacy, &generator, Some(&catalog)),
        Err(MigrationError::UnsupportedFutureVersion(99))
    ));

    // 2. Legacy v0.4 dwarf player save with explicit non-chancellor items preserved across 4 slots.
    let legacy_dwarf = LegacyCharacterSavePayload {
        legacy_version: "0.4".to_string(),
        schema_version: Some(1),
        world_seed: Some("freeport_world_2026".to_string()),
        actor_id: Some("player_dwarf_smith".to_string()),
        selected_character_id: Some("char_artisan".to_string()),
        role: Some("blacksmith".to_string()),
        is_player: true,
        wardrobe_sync_state: Some(LegacyWardrobeSyncState {
            schema_version: Some(1),
            equipped_slots: BTreeMap::from([
                ("torso".to_string(), "guild_artisan_leather_vest".to_string()),
                ("cloak".to_string(), "cloak_none".to_string()),
                ("bracer".to_string(), "artisan_stitched_leather_bracers".to_string()),
                ("glove".to_string(), "artisan_half_finger_gloves".to_string()),
            ]),
            glove_style: Some("half_finger".to_string()),
            environmental_wetness: Some(0.0),
        }),
        ..Default::default()
    };
    let dwarf_out =
        migrate_legacy_character_state(&legacy_dwarf, &generator, None).expect("migrate dwarf");
    assert_eq!(dwarf_out.normalized_race_id, "c2_rc_race_copperanvil_shield_dwarf");
    assert!(!dwarf_out.replaced_legacy_chancellor_default);
    assert_eq!(
        dwarf_out
            .record
            .loadout_state
            .worn_item_at(ShellLayer::L2, MountSlot::OuterTop)
            .map(|i| i.garment_id.as_str()),
        Some("c3_ca_garment_runesmith_leather_apron_coat")
    );
    assert_eq!(
        dwarf_out
            .record
            .loadout_state
            .worn_item_at(ShellLayer::L3, MountSlot::BracerL)
            .map(|i| i.garment_id.as_str()),
        Some("artisan_stitched_leather_bracers")
    );
    assert_eq!(
        dwarf_out
            .record
            .loadout_state
            .worn_item_at(ShellLayer::L2, MountSlot::GloveR)
            .map(|i| i.garment_id.as_str()),
        Some("artisan_half_finger_gloves")
    );

    // 3. Named NPC story override preserved verbatim (including authorized chancellor surcoat).
    let named_chancellor = LegacyCharacterSavePayload {
        legacy_version: "0.3".to_string(),
        world_seed: Some("freeport_world_2026".to_string()),
        npc_id: Some("npc_chancellor_valerius".to_string()),
        race_id: Some("race_morningstar_human".to_string()),
        culture_id: Some("morningstar".to_string()),
        role: Some("chancellor".to_string()),
        is_named_npc: true,
        preserve_story_equipment: true,
        equipped_slots: BTreeMap::from([(
            "torso".to_string(),
            LEGACY_CHANCELLOR_SURCOAT_ID.to_string(),
        )]),
        story_override: Some(NamedNpcOverride {
            race_id: Some("c2_rc_race_morningstar_human".to_string()),
            face_preset_id: Some("face_noble_aquiline".to_string()),
            hairstyle_id: Some("c6_rc_hair_sidepart_fringe".to_string()),
            forced_outfit_id: Some("morningstar_chancellor_regalia".to_string()),
            ..Default::default()
        }),
        ..Default::default()
    };
    let named_out =
        migrate_legacy_character_state(&named_chancellor, &generator, None).expect("migrate named");
    assert!(named_out.preserved_story_override);
    assert!(!named_out.replaced_legacy_chancellor_default);
    assert_eq!(
        named_out.record.appearance_recipe.face_preset_id,
        "face_noble_aquiline"
    );
    assert_eq!(
        named_out.record.appearance_recipe.hairstyle_id,
        "c6_rc_hair_sidepart_fringe"
    );
    assert_eq!(
        named_out
            .record
            .loadout_state
            .worn_item_at(ShellLayer::L2, MountSlot::OuterTop)
            .map(|i| i.garment_id.as_str()),
        Some(LEGACY_CHANCELLOR_SURCOAT_ID)
    );

    // 4. Legacy v0.1 save with flat equipped_item_ids containing an unrecognized modded relic ID
    // records an explicit RecoverableAssetGap without crashing or silent deletion!
    let legacy_v01 = LegacyCharacterSavePayload {
        legacy_version: "0.1".to_string(),
        npc_id: Some("npc_steppe_wanderer_07".to_string()),
        race_id: Some("steppe_nomad".to_string()),
        role: Some("scout".to_string()),
        equipped_item_ids: vec![
            LEGACY_CHANCELLOR_SURCOAT_ID.to_string(),
            "legacy_mod_obsidian_relic_cloak".to_string(),
        ],
        ..Default::default()
    };
    let v01_out =
        migrate_legacy_character_state(&legacy_v01, &generator, None).expect("migrate v0.1");
    assert!(v01_out.replaced_legacy_chancellor_default);
    assert_eq!(v01_out.resolved_culture_id, "steppe_nomad");
    assert_eq!(v01_out.missing_asset_gaps.len(), 1);
    assert_eq!(
        v01_out.missing_asset_gaps[0].original_id,
        "legacy_mod_obsidian_relic_cloak"
    );
    assert_eq!(
        v01_out
            .record
            .loadout_state
            .worn_item_at(ShellLayer::L4, MountSlot::Cape)
            .map(|i| i.garment_id.as_str()),
        Some("legacy_mod_obsidian_relic_cloak")
    );

    // 5. Whole-world batch migration of 25 legacy Freeport residents wearing hardcoded chancellor
    // surcoat is order-invariant and replaces all 25 uncontextualized surcoat defaults!
    let mut batch = Vec::new();
    let roles = ["harbor", "merchant", "smith", "guard", "civilian"];
    for idx in 0..25usize {
        batch.push(LegacyCharacterSavePayload {
            legacy_version: "0.5".to_string(),
            world_seed: Some("freeport_world_2026".to_string()),
            npc_id: Some(format!("npc_legacy_freeport_{idx:03}")),
            race_id: Some("race_morningstar_human".to_string()),
            culture_id: Some("freeport".to_string()),
            role: Some(roles[idx % roles.len()].to_string()),
            district_id: Some("market_square".to_string()),
            climate: Some(ClimateTag::Maritime),
            wealth: Some(WealthTier::Common),
            equipped_slots: BTreeMap::from([(
                "torso".to_string(),
                LEGACY_CHANCELLOR_SURCOAT_ID.to_string(),
            )]),
            ..Default::default()
        });
    }
    let mut reversed = batch.clone();
    reversed.reverse();

    let world_a = migrate_legacy_world_characters(
        "slot_migrated",
        "freeport_world_2026",
        &batch,
        &generator,
        None,
        &DiversityConfig::default(),
    )
    .expect("world migration A");
    let world_b = migrate_legacy_world_characters(
        "slot_migrated",
        "freeport_world_2026",
        &reversed,
        &generator,
        None,
        &DiversityConfig::default(),
    )
    .expect("world migration B");

    assert_eq!(world_a.store.len(), 25);
    assert_eq!(world_a.replaced_chancellor_count, 25);
    assert_eq!(
        world_a.store_digest_sha256, world_b.store_digest_sha256,
        "world migration must be 100% input-order invariant"
    );
    for rec in world_a.store.records.values() {
        assert!(rec.validate().is_ok());
        for worn in rec.loadout_state.unique_worn_items() {
            assert_ne!(worn.garment_id, LEGACY_CHANCELLOR_SURCOAT_ID);
        }
    }
}

#[test]
fn detects_out_of_band_divergence_enforces_anatomy_accommodations_and_cosmetic_hiding() {
    let mut catalog = build_test_catalog();
    // Register a closed helm that excludes `tiefling_swept_horns` unless `horn_cutout_helm` is available.
    let mut horned_helm = make_garment(
        "cinder_closed_helm",
        HostSlot::HeadwearHat,
        vec![MountSlot::Helmet],
        ShellLayer::L3,
        0.040,
        vec!["head"],
        vec![],
        None,
        None,
    );
    horned_helm.excluded_traits = vec!["tiefling_swept_horns".to_string()];
    horned_helm.accommodation_ids = vec!["horn_cutout_helm".to_string()];
    catalog.register(horned_helm).expect("register horned helm");

    let mut store = setup_store_with_actor("player_tiefling", "c6_rc_hair_twin_braids");
    let mut inv = ActorInventory::new("player_tiefling");
    inv.add_item(InventoryItemRecord::new(
        "inst_horn_helm",
        "cinder_closed_helm",
        "player_tiefling",
        HostSlot::HeadwearHat,
    ))
    .expect("add helm");
    inv.add_item(InventoryItemRecord::new(
        "inst_coat_01",
        "steppe_deel_outer",
        "player_tiefling",
        HostSlot::UpperOutfit,
    ))
    .expect("add coat");

    let mut tx_mgr = EquipmentTransactionManager::new();

    // 1. Excluded anatomical trait without accommodation -> rejected with zero mutation.
    let no_acc_validator = ContractFitValidator::new().with_actor_anatomy(
        "player_tiefling",
        ActorAnatomyContext {
            anatomical_traits: BTreeSet::from(["tiefling_swept_horns".to_string()]),
            available_accommodations: BTreeSet::new(),
        },
    );
    let err_trait = tx_mgr
        .prepare_equipment_tx(
            "cmd_helm_no_acc",
            "player_tiefling",
            Some(0),
            LoadoutOp::Equip {
                item_instance_id: "inst_horn_helm".to_string(),
                target_host_slot: None,
                target_mount_slots: None,
                allow_replace: false,
                dye_override: None,
            },
            &inv,
            &store,
            &catalog,
            &no_acc_validator,
        )
        .unwrap_err();
    assert!(matches!(
        err_trait,
        TxError::Loadout(LoadoutError::ExcludedAnatomicalTrait { .. })
    ));

    // 2. With matching accommodation `horn_cutout_helm` -> AdaptedFit succeeds cleanly!
    let with_acc_validator = ContractFitValidator::new().with_actor_anatomy(
        "player_tiefling",
        ActorAnatomyContext {
            anatomical_traits: BTreeSet::from(["tiefling_swept_horns".to_string()]),
            available_accommodations: BTreeSet::from(["horn_cutout_helm".to_string()]),
        },
    );
    let prep_helm = tx_mgr
        .prepare_equipment_tx(
            "cmd_helm_with_acc",
            "player_tiefling",
            Some(0),
            LoadoutOp::Equip {
                item_instance_id: "inst_horn_helm".to_string(),
                target_host_slot: None,
                target_mount_slots: None,
                allow_replace: false,
                dye_override: None,
            },
            &inv,
            &store,
            &catalog,
            &with_acc_validator,
        )
        .expect("prepare with accommodation");
    assert_eq!(
        prep_helm.prepared_loadout.fit_reports[0].accommodation_used_id.as_deref(),
        Some("horn_cutout_helm")
    );

    // 3. Out-of-band inventory mutation between prepare & commit -> StateDivergedSincePrepare!
    let mut diverged_inv = inv.clone();
    diverged_inv
        .add_item(InventoryItemRecord::new(
            "inst_unexpected_item",
            "steppe_deel_inner",
            "player_tiefling",
            HostSlot::UpperOutfit,
        ))
        .expect("mutate bag out of band");
    let err_diverged = tx_mgr
        .commit_equipment_tx(&prep_helm.tx_id, "player_tiefling", &mut diverged_inv, &mut store)
        .unwrap_err();
    assert!(matches!(
        err_diverged,
        TxError::StateDivergedSincePrepare { .. }
    ));

    // Original unmodified inventory still commits cleanly!
    tx_mgr
        .commit_equipment_tx(&prep_helm.tx_id, "player_tiefling", &mut inv, &mut store)
        .expect("commit with original inventory");

    // 4. Cosmetic hideSlot removes helmet from public visible_equipment_ids without unequipping it!
    let prep_hide = tx_mgr
        .prepare_equipment_tx(
            "cmd_hide_helm_cosmetic",
            "player_tiefling",
            Some(1),
            LoadoutOp::SetCosmeticOverride {
                mount_slot: MountSlot::Helmet,
                override_spec: Some(CosmeticOverrideSpec {
                    garment_id: None,
                    dye_channels: BTreeMap::new(),
                    hide_slot: true,
                }),
            },
            &inv,
            &store,
            &catalog,
            &with_acc_validator,
        )
        .expect("prepare cosmetic hide");
    tx_mgr
        .commit_equipment_tx(&prep_hide.tx_id, "player_tiefling", &mut inv, &mut store)
        .expect("commit cosmetic hide");

    let rec = store.get("player_tiefling").expect("actor");
    assert!(rec
        .loadout_state
        .worn_item_at(ShellLayer::L3, MountSlot::Helmet)
        .expect("still equipped")
        .hidden_by_override);
    let pub_state = rec.public_appearance_state("2026.12.22-v2");
    assert!(!pub_state.visible_equipment_ids.contains_key(&MountSlot::Helmet));
}

#[test]
fn appearance_patch_updates_face_style_and_facial_axes_and_rejects_invalid_fail_closed() {
    let mut store = setup_store_with_actor("player_hero", "c6_rc_hair_twin_braids");
    let mut tx_mgr = EquipmentTransactionManager::new();

    // 1. Patch switches faceStyle sculpted_c3 -> planar_noir and updates all 4 facial axes.
    let prep_planar = tx_mgr
        .prepare_appearance_tx(
            "cmd_patch_planar_axes_01",
            "player_hero",
            Some(1),
            AppearanceEditOp::Patch(AppearancePatch {
                face_style: Some("planar_noir".to_string()),
                eye_shape_id: Some("phoenix_upturned_02".to_string()),
                nose_style_id: Some("aquiline_bridge_02".to_string()),
                mouth_style_id: Some("slight_smirk_04".to_string()),
                face_accessory_id: Some(Some("acc_monocle_brass_01".to_string())),
                ..Default::default()
            }),
            &store,
        )
        .expect("prepare planar_noir + 4 facial axes patch");
    let rcpt_planar = tx_mgr
        .commit_appearance_tx(&prep_planar.tx_id, "player_hero", &mut store)
        .expect("commit planar_noir + 4 facial axes patch");
    assert_eq!(rcpt_planar.previous_revision, 1);
    assert_eq!(rcpt_planar.committed_revision, 2);

    {
        let rec = store.get("player_hero").expect("actor");
        assert_eq!(rec.appearance_recipe.face_style, "planar_noir");
        assert_eq!(
            rec.appearance_recipe.eye_shape_id.as_deref(),
            Some("phoenix_upturned_02")
        );
        assert_eq!(
            rec.appearance_recipe.nose_style_id.as_deref(),
            Some("aquiline_bridge_02")
        );
        assert_eq!(
            rec.appearance_recipe.mouth_style_id.as_deref(),
            Some("slight_smirk_04")
        );
        assert_eq!(
            rec.appearance_recipe.face_accessory_id.as_deref(),
            Some("acc_monocle_brass_01")
        );
    }

    // 2. JSON camelCase patch switches planar_noir -> sculpted_c3, clears faceAccessoryId via null,
    //    and leaves omitted facial axes untouched.
    let clear_op: AppearanceEditOp = serde_json::from_str(
        r#"{"op":"patch","faceStyle":"sculpted_c3","faceAccessoryId":null}"#,
    )
    .expect("deserialize camelCase patch json with null faceAccessoryId");
    let prep_clear = tx_mgr
        .prepare_appearance_tx(
            "cmd_patch_back_to_c3_02",
            "player_hero",
            Some(2),
            clear_op,
            &store,
        )
        .expect("prepare back to sculpted_c3 + clear faceAccessoryId");
    let rcpt_clear = tx_mgr
        .commit_appearance_tx(&prep_clear.tx_id, "player_hero", &mut store)
        .expect("commit back to sculpted_c3");
    assert_eq!(rcpt_clear.committed_revision, 3);

    {
        let rec = store.get("player_hero").expect("actor");
        assert_eq!(rec.appearance_recipe.face_style, "sculpted_c3");
        assert_eq!(rec.appearance_recipe.face_accessory_id, None);
        assert_eq!(
            rec.appearance_recipe.eye_shape_id.as_deref(),
            Some("phoenix_upturned_02")
        );
        assert_eq!(
            rec.appearance_recipe.nose_style_id.as_deref(),
            Some("aquiline_bridge_02")
        );
        assert_eq!(
            rec.appearance_recipe.mouth_style_id.as_deref(),
            Some("slight_smirk_04")
        );
    }

    let before_digest = store.compute_store_digest().expect("digest before invalid patches");

    // 3. Invalid faceStyle values fail closed with zero state mutation.
    for (idx, bad_style) in ["", "planar", "SCULPTED_C3", "option_a"].iter().enumerate() {
        let err = tx_mgr
            .prepare_appearance_tx(
                &format!("cmd_patch_bad_face_style_{idx}"),
                "player_hero",
                Some(3),
                AppearanceEditOp::Patch(AppearancePatch {
                    face_style: Some((*bad_style).to_string()),
                    ..Default::default()
                }),
                &store,
            )
            .unwrap_err();
        match err {
            TxError::AppearanceContract(errs) => assert!(
                errs.iter()
                    .any(|e| matches!(e, CharacterContractError::InvalidFaceStyle { found } if found == bad_style)),
                "missing InvalidFaceStyle for '{bad_style}': {errs:?}"
            ),
            other => panic!("expected AppearanceContract error for '{bad_style}', got {other:?}"),
        }
        assert_eq!(store.compute_store_digest().expect("digest"), before_digest);
        assert_eq!(tx_mgr.pending_appearance_count(), 0);
    }

    // 4. Invalid facial axis IDs fail closed with zero state mutation.
    let invalid_axis_patches = [
        (
            "cmd_patch_bad_eye",
            AppearancePatch {
                eye_shape_id: Some("laser_eyes_99".to_string()),
                ..Default::default()
            },
        ),
        (
            "cmd_patch_bad_nose",
            AppearancePatch {
                nose_style_id: Some("clown_nose_99".to_string()),
                ..Default::default()
            },
        ),
        (
            "cmd_patch_bad_mouth",
            AppearancePatch {
                mouth_style_id: Some("zipper_mouth_99".to_string()),
                ..Default::default()
            },
        ),
        (
            "cmd_patch_bad_acc",
            AppearancePatch {
                face_accessory_id: Some(Some("vr_headset_99".to_string())),
                ..Default::default()
            },
        ),
    ];

    for (cmd_id, patch) in invalid_axis_patches {
        let err = tx_mgr
            .prepare_appearance_tx(
                cmd_id,
                "player_hero",
                Some(3),
                AppearanceEditOp::Patch(patch),
                &store,
            )
            .unwrap_err();
        assert!(
            matches!(err, TxError::AppearanceContract(_)),
            "expected AppearanceContract for {cmd_id}, got {err:?}"
        );
        assert_eq!(store.compute_store_digest().expect("digest"), before_digest);
        assert_eq!(tx_mgr.pending_appearance_count(), 0);
    }
}

