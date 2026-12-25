//! Pillar 5: Atomic Transactions, SEED4 Save/Load, Forward Migration & Checkpoint Recovery.
//!
//! Verifies:
//! - Multi-domain atomic `world_transaction` commits all slices or rolls back cleanly on fault.
//! - Deterministic SEED4 checksummed binary persistence (`encode_session_snapshot` / `decode_native`),
//!   rejecting FNV-1a payload tampering, SHA-256 header tampering, and truncation.
//! - Forward migration of all archived v0.5-v0.7 envelopes (`fixtures/native/410b.json`) and
//!   desktop v2 quicksaves with legacy ID canonicalization.
//! - Fault rollback through `CheckpointRing` (`Latest`, `Autosave`, `Manual`) under injected
//!   checksum corruption and truncated writes.
//! - Restored session reproduces byte-identical SEED4 payload, SHA-256 world/ledger hashes, and
//!   idempotent command replay protection.

use std::fs;
use std::path::PathBuf;
use std::sync::atomic::{AtomicUsize, Ordering};

use seed_core::character_v2::identity_store::CharacterRecord;
use seed_core::character_v2::loadout::CharacterLoadoutState;
use seed_core::character_v2::{AppearanceRecipeV2, CANONICAL_RIG_VERSION_V2};
use seed_core::legacy_ids::LegacyIdMap;
use seed_core::quest::VERTICAL_SLICE_QUEST_ID;
use seed_core::save_codec::{
    decode_native, decode_original, encode_legacy_exact, encode_native, encode_session_snapshot,
    sha256_hex, SaveCodecError, NATIVE_HEADER_BYTES, NATIVE_SCHEMA_VERSION,
};
use seed_core::save_migration::{migrate, migrate_desktop};
use seed_core::seed_session::SeedSession;
use seed_core::world_checkpoint::{CheckpointRing, SaveSlot};
use serde_json::{json, Value};

const WORLD_SEED: u64 = 0xD311_4045_A102_B304;
const LEGACY_ALIAS: &str = "c10_amb_forest_sika_deer";
const CANONICAL_ID: &str = "c2_fauna_forest_sika_deer";

struct TempRingDir(PathBuf);

impl TempRingDir {
    fn new() -> Self {
        static SEQ: AtomicUsize = AtomicUsize::new(0);
        let dir = std::env::temp_dir().join(format!(
            "seed-m4-04-delivery-{}-{}",
            std::process::id(),
            SEQ.fetch_add(1, Ordering::Relaxed)
        ));
        fs::create_dir_all(&dir).expect("create temp checkpoint dir");
        Self(dir)
    }
}

impl Drop for TempRingDir {
    fn drop(&mut self) {
        let _ = fs::remove_dir_all(&self.0);
    }
}

fn dispatch(session: &mut SeedSession, id: &str, cmd: &str, body: Value) -> Value {
    serde_json::from_str(
        &session.dispatch_command_with_id(id, &json!({ "cmd": cmd, "body": body }).to_string()),
    )
    .expect("parse dispatch receipt")
}

fn hero_record() -> CharacterRecord {
    let recipe: AppearanceRecipeV2 = serde_json::from_value(json!({
        "schemaVersion": 2,
        "actorId": "player_hero",
        "raceId": "c2_rc_race_steppe_nomad_human",
        "rigVersion": CANONICAL_RIG_VERSION_V2,
        "bodyProfile": {
            "profileId": "steppe_standard",
            "archetype": "standard",
            "heightPermille": 1000,
            "shoulderPermille": 1020,
            "waistPermille": 970,
            "musclePermille": 1050
        },
        "heightScale": 1.0,
        "heightCm": 176,
        "facePresetId": "steppe_face_02",
        "hairstyleId": "braid_07",
        "eyebrowId": "straight_02",
        "skinToneHex": "#dca57c",
        "hairColorHex": "#201916",
        "eyeIrisHex": "#a16220",
        "eyePupilStyle": "round",
        "eyebrowColorHex": "#1e1612",
        "culturalWardrobeSeed": 2026122404u64,
        "generatorVersion": 1,
        "revision": 1
    }))
    .expect("hero appearance recipe");
    let loadout = CharacterLoadoutState::empty_for_recipe(&recipe);
    CharacterRecord::new(recipe, loadout).expect("hero record")
}

#[test]
fn pillar5_atomic_transactions_seed4_persistence_and_checkpoint_fault_recovery() {
    let mut session = SeedSession::new_from_seed(WORLD_SEED);
    session.bootstrap_playable_world(None);
    let hero = hero_record();

    let valid_commands = vec![
        json!({"kind": "combat_attack", "body": {"target_id": "dummy_raider"}}),
        json!({"kind": "interact_object", "body": {"object_id": "chest_harbor_supplies"}}),
        json!({"kind": "accept_quest", "body": {"quest_id": VERTICAL_SLICE_QUEST_ID}}),
        json!({"kind": "turn_in_quest", "body": {"quest_id": VERTICAL_SLICE_QUEST_ID, "reward_coins": 42}}),
        json!({"kind": "bucket_scoop", "body": {"liters": 3}}),
        json!({"kind": "apply_fracture", "body": {"edit_revision": 9}}),
        json!({"kind": "trade_sell", "body": {"item_id": "wheat_grain", "quantity": 1}}),
        json!({"kind": "give_gift", "body": {"npc_id": "npc_blacksmith_bren", "item_id": "herb_bundle"}}),
        json!({"kind": "upsert_character_identity", "body": hero}),
        json!({"kind": "bind_catalog_slots", "body": {
            "catalog_generation": 44,
            "pinned_slots": [{
                "slotKey": "harbor/forest/deer_01",
                "canonicalId": LEGACY_ALIAS,
                "catalogGen": 44,
                "pinned": true
            }]
        }}),
    ];

    // 1. Failing trailing command rolls back every preceding domain mutation atomically.
    let before_snap = session.snapshot_json().expect("pre-tx snapshot");
    let before_sha = sha256_hex(before_snap.as_bytes());
    let mut failing = valid_commands.clone();
    failing.push(json!({"kind": "trade_sell", "body": {"item_id": "nonexistent_relic"}}));
    let rejected = dispatch(
        &mut session,
        "tx_delivery_main",
        "world_transaction",
        json!({ "commands": failing }),
    );
    assert_eq!(rejected["ok"], false);
    assert_eq!(rejected["path"], "economy.inventory");
    assert_eq!(
        sha256_hex(session.snapshot_json().unwrap().as_bytes()),
        before_sha,
        "failed multi-domain transaction must leave world snapshot byte-identical"
    );

    // 2. Commit valid cross-system batch & encode deterministic SEED4 binary payload.
    let commit_body = json!({ "commands": valid_commands });
    let committed = dispatch(
        &mut session,
        "tx_delivery_main",
        "world_transaction",
        commit_body.clone(),
    );
    assert_eq!(committed["ok"], true, "{committed}");
    assert_eq!(committed["results"].as_array().unwrap().len(), 10);
    assert_eq!(
        session.catalog_continuity().pinned_slots[0].canonical_id,
        CANONICAL_ID
    );
    assert_eq!(
        session
            .fluid_ledger
            .get_container("player_bucket")
            .unwrap()
            .volume_liters,
        3.0
    );

    let snap_committed = session.snapshot_json().expect("committed snapshot");
    let expected_world_sha = sha256_hex(snap_committed.as_bytes());
    let seed4_v1 = encode_session_snapshot("delivery_v1", &snap_committed).expect("encode SEED4");
    let seed4_v1_repeat =
        encode_session_snapshot("delivery_v1", &snap_committed).expect("repeat encode SEED4");
    assert_eq!(seed4_v1, seed4_v1_repeat);
    let expected_seed4_sha = sha256_hex(&seed4_v1);

    // Tamper & truncation guards on SEED4 binary codec.
    let mut flipped_payload = seed4_v1.clone();
    *flipped_payload.last_mut().unwrap() ^= 0x01;
    assert!(matches!(
        decode_native(&flipped_payload),
        Err(SaveCodecError::Fnv1aMismatch { .. })
    ));
    let mut flipped_sha = seed4_v1.clone();
    flipped_sha[NATIVE_HEADER_BYTES - 1] ^= 0x01;
    assert!(matches!(
        decode_native(&flipped_sha),
        Err(SaveCodecError::Sha256Mismatch { .. })
    ));
    assert!(matches!(
        decode_native(&seed4_v1[..seed4_v1.len() - 1]),
        Err(SaveCodecError::PayloadLengthMismatch { .. })
    ));

    // 3. Rolling checkpoint fault recovery: Latest -> corrupted, Autosave -> truncated -> falls back to prev.
    let temp = TempRingDir::new();
    let ring = CheckpointRing::new(&temp.0);
    assert_eq!(ring.write(SaveSlot::Latest, &seed4_v1).unwrap().sequence, 1);
    let manual_slot = SaveSlot::Manual("before_region_jump".into());
    ring.write(manual_slot.clone(), &seed4_v1).unwrap();

    // Advance state with a second mutation and write Autosave + Latest (rotating v1 into checkpoint_prev).
    let traveled = dispatch(
        &mut session,
        "tx_fast_travel",
        "fast_travel",
        json!({ "region_id": "hill" }),
    );
    assert_eq!(traveled["ok"], true);
    let seed4_v2 =
        encode_session_snapshot("delivery_v2", &session.snapshot_json().unwrap()).unwrap();
    ring.write(SaveSlot::Autosave, &seed4_v2).unwrap();
    ring.write(SaveSlot::Latest, &seed4_v2).unwrap();

    // Inject checksum corruption into checkpoint_latest.seed -> Autosave wins.
    let latest_path = temp.0.join("checkpoint_latest.seed");
    let mut bad_latest = fs::read(&latest_path).unwrap();
    *bad_latest.last_mut().unwrap() ^= 0x5A;
    fs::write(&latest_path, &bad_latest).unwrap();
    let rec1 = ring.load(SaveSlot::Latest, Some(WORLD_SEED)).unwrap();
    assert!(rec1.report.recovered);
    assert_eq!(rec1.report.selected.as_ref().unwrap().slot, "autosave");
    assert_eq!(rec1.bytes.as_deref(), Some(seed4_v2.as_slice()));

    // Also truncate autosave.seed -> rolls back cleanly to checkpoint_prev (seed4_v1).
    fs::write(temp.0.join("autosave.seed"), b"SEED").unwrap();
    let rec2 = ring.load(SaveSlot::Latest, Some(WORLD_SEED)).unwrap();
    assert!(rec2.report.recovered);
    assert_eq!(rec2.report.selected.as_ref().unwrap().slot, "checkpoint_prev");
    assert_eq!(rec2.report.diagnostics.len(), 2);
    let recovered_bytes = rec2.bytes.expect("recovered checkpoint bytes");
    assert_eq!(sha256_hex(&recovered_bytes), expected_seed4_sha);
    assert_eq!(
        ring.load(manual_slot, Some(WORLD_SEED)).unwrap().bytes.as_deref(),
        Some(seed4_v1.as_slice())
    );
    assert!(ring.load(SaveSlot::Latest, Some(WORLD_SEED + 1)).unwrap().bytes.is_none());

    // 4. Reload recovered SEED4 into a fresh session and assert byte-identical world & ledger hashes.
    let decoded = decode_native(&recovered_bytes).expect("decode recovered SEED4");
    let mut restored = decoded.restore_session().expect("restore session");
    let restored_snap = restored.snapshot_json().expect("restored snapshot");
    assert_eq!(sha256_hex(restored_snap.as_bytes()), expected_world_sha);
    assert_eq!(
        sha256_hex(&encode_session_snapshot("delivery_v1", &restored_snap).unwrap()),
        expected_seed4_sha
    );
    assert_eq!(restored.scope.region, "default_region");
    assert!(restored.world_deltas.verify_chain());

    // Replaying committed transaction command_id is strictly idempotent.
    let replay = dispatch(
        &mut restored,
        "tx_delivery_main",
        "world_transaction",
        commit_body,
    );
    assert_eq!(replay["results"], committed["results"]);
    assert_eq!(
        sha256_hex(restored.snapshot_json().unwrap().as_bytes()),
        expected_world_sha
    );
}

#[test]
fn pillar5_forward_migration_of_legacy_v05_to_v07_envelopes_and_desktop_quicksave() {
    let fixture: Value =
        serde_json::from_str(include_str!("../../fixtures/native/410b.json")).expect("410b corpus");
    let id_map = LegacyIdMap::with_canonical_defaults();

    let vectors = fixture["vectors"].as_array().expect("410b vectors");
    assert!(vectors.len() >= 3, "expected archived v0.5-v0.7 migration vectors");
    for (idx, vector) in vectors.iter().enumerate() {
        let raw = vector["envelopeJson"].as_str().unwrap().as_bytes();
        assert_eq!(sha256_hex(raw), vector["sha256"]);

        let legacy = decode_original(raw).expect("decode archived legacy envelope");
        assert_eq!(encode_legacy_exact(&legacy).unwrap(), raw);

        let migrated_a = migrate(&legacy, NATIVE_SCHEMA_VERSION, &id_map).expect("migrate legacy");
        let migrated_b = migrate(&legacy, NATIVE_SCHEMA_VERSION, &id_map).expect("re-migrate legacy");
        assert_eq!(migrated_a.steps.len(), vectors.len() - idx);
        assert_eq!(migrated_a.digest_sha256, migrated_b.digest_sha256);

        let encoded = encode_native(&migrated_a.document).expect("encode migrated SEED4");
        assert_eq!(sha256_hex(&encoded), migrated_a.digest_sha256);
        assert_eq!(decode_native(&encoded).unwrap(), migrated_a.document);
    }

    // Desktop v2 quicksave migration preserves gameplay payloads and canonicalizes legacy aliases.
    let mut desktop = json!({
        "schema_version": 2,
        "digest_version": 2,
        "generatorVersion": 5,
        "world_seed": WORLD_SEED,
        "inventory": { "iron_sword_v1": 2 },
        "quests": { "q_customs_audit_v1": { "progress": 3 } },
        "combat_ecology_snapshot": { "hp": 180 },
        "society_director_json": "{\"rank\":2}",
        "relief_edits_v5": [{ "x": -960, "z": 8 }],
        "wardrobe_sync_state": { "coat": "navy" },
        "catalog_generation": 44,
        "pinned_slots": [{
            "slotKey": "harbor/forest/deer_01",
            "canonicalId": LEGACY_ALIAS,
            "catalogGen": 44,
            "pinned": true
        }]
    });
    let payload_sha = sha256_hex(&serde_json::to_vec(&desktop).unwrap());
    desktop["payload_sha256"] = json!(payload_sha);
    desktop["saved_at_unix"] = json!(1_766_628_000);
    let desktop_bytes = serde_json::to_vec(&desktop).unwrap();

    let migrated = migrate_desktop(&desktop_bytes, &id_map, |_| Vec::new())
        .expect("migrate desktop v2 quicksave")
        .document;
    assert_eq!(migrated.passport["inventory"]["item_weapon_iron_sword_01"], 2);
    assert_eq!(
        migrated.world_instance["quests"]["quest_customs_audit_01"]["progress"],
        3
    );
    assert_eq!(
        migrated.continuity().unwrap().unwrap().catalog.pinned_slots[0].canonical_id,
        CANONICAL_ID
    );
}
