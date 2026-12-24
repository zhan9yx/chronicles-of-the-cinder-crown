use seed_core::character_v2::identity_store::CharacterRecord;
use seed_core::character_v2::loadout::CharacterLoadoutState;
use seed_core::character_v2::AppearanceRecipeV2;
use seed_core::event_bus::Audience;
use seed_core::kernel::RejectCode;
use seed_core::legacy_ids::LegacyIdMap;
use seed_core::quest::VERTICAL_SLICE_QUEST_ID;
use seed_core::save_codec::{
    decode_native, decode_original, encode_legacy_exact, encode_native, encode_session_snapshot,
    sha256_hex, SaveCodecError, NATIVE_HEADER_BYTES, NATIVE_SCHEMA_VERSION,
};
use seed_core::save_migration::{migrate, migrate_desktop};
use seed_core::seed_session::SeedSession;
use seed_core::session_tx::{Command, Principal};
use seed_core::world_checkpoint::{CheckpointRing, SaveSlot};
use seed_core::world_delta::{RegionDeltaOp, RegionDeltaStore};
use serde_json::{json, Value};
use std::fs;
use std::path::PathBuf;
use std::sync::atomic::{AtomicUsize, Ordering};

const SEED: u64 = 0xf135_7246_0102_0304;
const ALIAS: &str = "c10_amb_forest_sika_deer";
const CANONICAL: &str = "c2_fauna_forest_sika_deer";

fn dispatch(session: &mut SeedSession, id: &str, kind: &str, body: Value) -> Value {
    serde_json::from_str(
        &session.dispatch_command_with_id(id, &json!({"cmd": kind, "body": body}).to_string()),
    )
    .unwrap()
}

fn snapshot_bytes(session: &SeedSession, id: &str) -> Vec<u8> {
    encode_session_snapshot(id, &session.snapshot_json().unwrap()).unwrap()
}

fn character() -> CharacterRecord {
    let recipe: AppearanceRecipeV2 = serde_json::from_value(json!({
        "schemaVersion": 2, "actorId": "player_hero", "raceId": "c2_rc_race_steppe_nomad_human",
        "rigVersion": seed_core::character_v2::CANONICAL_RIG_VERSION_V2,
        "bodyProfile": {
            "profileId": "steppe_standard", "archetype": "standard", "heightPermille": 1000,
            "shoulderPermille": 1020, "waistPermille": 970, "musclePermille": 1050
        },
        "heightScale": 1.0, "heightCm": 176, "facePresetId": "steppe_face_02",
        "hairstyleId": "braid_07", "eyebrowId": "straight_02", "skinToneHex": "#dca57c",
        "hairColorHex": "#201916", "eyeIrisHex": "#a16220", "eyePupilStyle": "round",
        "eyebrowColorHex": "#1e1612", "culturalWardrobeSeed": 2026122201u64,
        "generatorVersion": 1, "revision": 1
    }))
    .unwrap();
    let loadout = CharacterLoadoutState::empty_for_recipe(&recipe);
    CharacterRecord::new(recipe, loadout).unwrap()
}

fn pins(generation: u32, pinned_generation: u32, asset: &str) -> Value {
    json!({"catalog_generation": generation, "pinned_slots": [{
        "slotKey": "harbor/forest/deer_01", "canonicalId": asset,
        "catalogGen": pinned_generation, "pinned": true
    }]})
}

#[test]
fn cross_domain_changes_and_receipts_publish_or_roll_back_together() {
    let mut session = SeedSession::new_from_seed(SEED);
    session.bootstrap_playable_world(None);
    let record = character();
    let commands = json!([
        {"kind": "combat_attack", "body": {"target_id": "dummy_raider"}},
        {"kind": "interact_object", "body": {"object_id": "chest_harbor_supplies"}},
        {"kind": "accept_quest", "body": {"quest_id": VERTICAL_SLICE_QUEST_ID}},
        {"kind": "turn_in_quest", "body": {"quest_id": VERTICAL_SLICE_QUEST_ID, "reward_coins": 37}},
        {"kind": "bucket_scoop", "body": {"liters": 3}},
        {"kind": "apply_fracture", "body": {"edit_revision": 7}},
        {"kind": "trade_sell", "body": {"item_id": "wheat_grain", "quantity": 1}},
        {"kind": "give_gift", "body": {"npc_id": "npc_blacksmith_bren", "item_id": "herb_bundle"}},
        {"kind": "upsert_character_identity", "body": record},
        {"kind": "bind_catalog_slots", "body": pins(42, 42, ALIAS)}
    ]);
    let before = session.snapshot_json().unwrap();
    let mut failing = commands.as_array().unwrap().clone();
    failing.push(json!({"kind": "trade_sell", "body": {"item_id": "absent_item"}}));
    let rejected = dispatch(
        &mut session,
        "batch",
        "world_transaction",
        json!({"commands": failing}),
    );
    assert_eq!(rejected["path"], "economy.inventory", "{rejected}");
    assert_eq!(session.snapshot_json().unwrap(), before);

    let command = json!({"commands": commands});
    let committed = dispatch(&mut session, "batch", "world_transaction", command.clone());
    assert_eq!(
        committed["results"].as_array().unwrap().len(),
        10,
        "{committed}"
    );
    assert_eq!(session.revision, 1);
    assert_eq!(session.world_deltas.len(), 1);
    assert!(session.combat.combatant("dummy_raider").unwrap().hp < 100.0);
    assert!(session.world_objects["chest_harbor_supplies"].looted);
    assert!(session
        .claimed_quest_rewards
        .contains(VERTICAL_SLICE_QUEST_ID));
    assert_eq!(session.player_inventory["herb_bundle"], 3);
    assert!(session.player_coins > 250 + 37);
    assert_eq!(
        session
            .fluid_ledger
            .get_container("player_bucket")
            .unwrap()
            .volume_liters,
        3.0
    );
    assert!(!session.fracture_salvage.is_empty());
    assert_eq!(session.npc_roster["npc_blacksmith_bren"].gift_count, 1);
    assert_eq!(
        session.character_identity().unwrap().get("player_hero"),
        Some(&record)
    );
    assert_eq!(
        session.catalog_continuity().pinned_slots[0].canonical_id,
        CANONICAL
    );
    assert_eq!(
        session.region_deltas.commits_since("default_region", 0)[0]
            .domains
            .len(),
        9
    );

    let bytes = snapshot_bytes(&session, "mixed_world");
    let doc = decode_native(&bytes).unwrap();
    let mut restored = doc.restore_session().unwrap();
    assert_eq!(snapshot_bytes(&restored, "mixed_world"), bytes);
    let replay = dispatch(&mut restored, "batch", "world_transaction", command);
    assert_eq!(replay["results"], committed["results"]);
    assert_eq!(snapshot_bytes(&restored, "mixed_world"), bytes);
}

#[test]
fn late_publication_failure_discards_every_slice() {
    let mut session = SeedSession::new_from_seed(SEED);
    let before = session.snapshot_json().unwrap();
    let rejected = dispatch(
        &mut session,
        "late",
        "world_transaction",
        json!({"commands": [
            {"kind": "bind_catalog_slots", "body": pins(42, 42, ALIAS)},
            {"kind": "set_tag", "body": {"key": "visible", "value": "secret_token"}}
        ]}),
    );
    assert_eq!(rejected["code"], "invalid_schema");
    assert_eq!(session.snapshot_json().unwrap(), before);
}

#[test]
fn batch_cannot_amplify_a_members_capabilities() {
    let session = SeedSession::new_from_seed(SEED);
    let actor = Principal::new("miner", "player", 1, vec!["world_transaction".into()]);
    let command = Command {
        v: 1,
        scope: session.scope.clone(),
        expected_rev: 0,
        command_id: "batch".into(),
        kind: "world_transaction".into(),
        body: json!({"commands":[{"kind":"trade_sell","body":{"item_id":"wheat_grain"}}]}),
    };
    assert_eq!(
        session.prepare(&actor, &command).unwrap_err().code,
        RejectCode::NotAuthorized
    );
}

#[test]
fn region_travel_reconciles_and_does_not_redo_rewards_or_repin() {
    let mut session = SeedSession::new_from_seed(SEED);
    let travel = json!({"commands": [
        {"kind":"set_tag","body":{"key":"harbor_edit","value":"committed"}},
        {"kind":"fast_travel","body":{"region_id":"hill"}},
        {"kind":"set_tag","body":{"key":"hill_edit","value":"committed"}}
    ]});
    let first = dispatch(&mut session, "travel", "world_transaction", travel.clone());
    assert_eq!(first["ok"], true, "{first}");
    assert_eq!(session.scope.region, "hill");
    for (region, key, other) in [
        ("default_region", "harbor_edit", "hill_edit"),
        ("hill", "hill_edit", "harbor_edit"),
    ] {
        let patches = &session
            .region_deltas
            .reconcile(&session.world_deltas, region, 0, &Audience::Public)
            .unwrap()[0]
            .1;
        assert!(patches.iter().any(|patch| patch.key == key));
        assert!(patches.iter().all(|patch| patch.key != other));
    }
    assert_eq!(
        dispatch(
            &mut session,
            "pin",
            "bind_catalog_slots",
            pins(42, 42, ALIAS)
        )["ok"],
        true
    );
    assert_eq!(
        dispatch(
            &mut session,
            "grow",
            "bind_catalog_slots",
            json!({
                "catalog_generation": 43, "pinned_slots":[]
            })
        )["ok"],
        true
    );
    let mut restored = decode_native(&snapshot_bytes(&session, "regions"))
        .unwrap()
        .restore_session()
        .unwrap();
    let replay = dispatch(&mut restored, "travel", "world_transaction", travel);
    assert_eq!(replay["after_rev"], first["after_rev"], "{replay}");
    assert_eq!(restored.revision, session.revision);
    let bindings = restored.catalog_continuity().bindings().unwrap();
    assert_eq!(bindings.catalog_gen(), 43);
    assert_eq!(
        bindings.get("harbor/forest/deer_01").unwrap().catalog_gen,
        42
    );
    assert_eq!(
        bindings.get("harbor/forest/deer_01").unwrap().canonical_id,
        CANONICAL
    );
    assert_eq!(
        dispatch(
            &mut restored,
            "repin",
            "bind_catalog_slots",
            pins(43, 43, "different_asset")
        )["ok"],
        false
    );

    restored
        .clock
        .advance(u64::from(restored.clock.ticks_per_day) * 2);
    assert_eq!(
        dispatch(
            &mut restored,
            "return",
            "fast_travel",
            json!({"region_id": "default_region"})
        )["ok"],
        true
    );
    assert_eq!(
        restored
            .dormant_regions
            .get_region("default_region")
            .unwrap()
            .days_elapsed,
        2
    );
    restored
        .world_deltas
        .compact_below(restored.world_deltas.last_seq());
    assert!(restored.world_deltas.verify_chain());
    assert_eq!(
        restored
            .region_deltas
            .reconcile(&restored.world_deltas, "hill", 0, &Audience::Public)
            .unwrap_err()
            .code,
        RejectCode::ResyncRequired
    );
    assert!(decode_native(&snapshot_bytes(&restored, "compacted"))
        .unwrap()
        .restore_session()
        .is_ok());
}

#[test]
fn unordered_region_delta_batch_has_one_canonical_result() {
    let make_op = |id: &str, region: &str, seq| RegionDeltaOp {
        op_id: id.into(),
        region_id: region.into(),
        seq,
        kind: "terrain_edit".into(),
        entity_id: "brick_7".into(),
        actor_role: "host".into(),
        payload: json!({"height": 1}),
    };
    let a = make_op("a", "harbor", 1);
    let b = make_op("b", "harbor", 2);
    let c = make_op("c", "hill", 1);
    let mut first = RegionDeltaStore::new();
    let mut second = RegionDeltaStore::new();
    assert_eq!(
        first
            .append_ops(vec![b.clone(), c.clone(), a.clone()])
            .unwrap(),
        second.append_ops(vec![a, b.clone(), c]).unwrap()
    );
    assert_eq!(first, second);
    assert!(first
        .append_ops(vec![make_op("unique", "bank", 1), b])
        .is_err());
    assert_eq!(first, second);
}

#[test]
fn codec_rejects_payload_truncation_and_both_checksum_failures() {
    let bytes = snapshot_bytes(&SeedSession::new_from_seed(SEED), "valid");
    let mut bad_payload = bytes.clone();
    *bad_payload.last_mut().unwrap() ^= 1;
    assert!(matches!(
        decode_native(&bad_payload),
        Err(SaveCodecError::Fnv1aMismatch { .. })
    ));
    let mut bad_sha = bytes.clone();
    bad_sha[NATIVE_HEADER_BYTES - 1] ^= 1;
    assert!(matches!(
        decode_native(&bad_sha),
        Err(SaveCodecError::Sha256Mismatch { .. })
    ));
    assert!(matches!(
        decode_native(&bytes[..bytes.len() - 1]),
        Err(SaveCodecError::PayloadLengthMismatch { .. })
    ));
    let mut doc = decode_native(&bytes).unwrap();
    doc.world_instance.get_mut("continuity").unwrap()["world_seed"] = json!(4);
    assert!(decode_native(&encode_native(&doc).unwrap())
        .unwrap()
        .restore_session()
        .is_err());
    let mut session = SeedSession::new_from_seed(SEED);
    session.region_deltas.create_savepoint();
    assert!(encode_session_snapshot("open_tx", &session.snapshot_json().unwrap()).is_err());
}

#[test]
fn all_archived_410b_envelopes_keep_their_bytes_and_migrate_deterministically() {
    let fixture: Value =
        serde_json::from_str(include_str!("../fixtures/native/410b.json")).unwrap();
    let id_map = LegacyIdMap::with_canonical_defaults();
    for (index, vector) in fixture["vectors"].as_array().unwrap().iter().enumerate() {
        let raw = vector["envelopeJson"].as_str().unwrap().as_bytes();
        assert_eq!(sha256_hex(raw), vector["sha256"]);
        let legacy = decode_original(raw).unwrap();
        assert_eq!(encode_legacy_exact(&legacy).unwrap(), raw);
        let candidate = migrate(&legacy, NATIVE_SCHEMA_VERSION, &id_map).unwrap();
        assert_eq!(candidate.steps.len(), 3 - index);
        let bytes = encode_native(&candidate.document).unwrap();
        assert_eq!(sha256_hex(&bytes), candidate.digest_sha256);
        assert_eq!(decode_native(&bytes).unwrap(), candidate.document);
        let mut corrupt: Value = serde_json::from_slice(raw).unwrap();
        corrupt["payloadSha256"] = json!("0".repeat(64));
        assert!(matches!(
            decode_original(&serde_json::to_vec(&corrupt).unwrap()),
            Err(SaveCodecError::Sha256Mismatch { .. })
        ));
    }
}

#[test]
fn desktop_quicksave_migration_preserves_gameplay_and_canonicalizes_aliases() {
    let mut body = json!({
        "schema_version":2, "digest_version":2, "generatorVersion":5, "world_seed":SEED,
        "inventory":{"iron_sword_v1":1}, "quests":{"q_customs_audit_v1":{"progress":3}},
        "combat_ecology_snapshot":{"hp":0}, "society_director_json":"{\"rank\":0}",
        "relief_edits_v5":[{"x":-960,"z":8}], "wardrobe_sync_state":{"coat":"navy"},
        "catalog_generation":42, "pinned_slots":pins(42,42,ALIAS)["pinned_slots"],
        "extra":{"opaque":[false,0,null]}
    });
    let digest = sha256_hex(&serde_json::to_vec(&body).unwrap());
    body["payload_sha256"] = json!(digest);
    body["saved_at_unix"] = json!(44);
    let mut bytes = serde_json::to_vec(&body).unwrap();
    let id_map = LegacyIdMap::with_canonical_defaults();
    let migrated = migrate_desktop(&bytes, &id_map, |_| Vec::new())
        .unwrap()
        .document;
    for field in [
        "combat_ecology_snapshot",
        "society_director_json",
        "relief_edits_v5",
        "extra",
    ] {
        assert_eq!(migrated.world_instance[field], body[field]);
    }
    assert_eq!(
        migrated.passport["inventory"]["item_weapon_iron_sword_01"],
        1
    );
    assert_eq!(
        migrated.passport["wardrobe_sync_state"],
        body["wardrobe_sync_state"]
    );
    assert_eq!(
        migrated.world_instance["quests"]["quest_customs_audit_01"]["progress"],
        3
    );
    assert_eq!(
        migrated.continuity().unwrap().unwrap().catalog.pinned_slots[0].canonical_id,
        CANONICAL
    );
    bytes.pop();
    assert!(migrate_desktop(&bytes, &id_map, |_| Vec::new()).is_err());
    body["inventory"]["iron_sword_v1"] = json!(2);
    assert!(migrate_desktop(&serde_json::to_vec(&body).unwrap(), &id_map, |_| Vec::new()).is_err());
}

struct ScratchDirectory(PathBuf);

impl ScratchDirectory {
    fn new() -> Self {
        static SEQUENCE: AtomicUsize = AtomicUsize::new(0);
        let name = format!(
            "seed-m3-13-{}-{}",
            std::process::id(),
            SEQUENCE.fetch_add(1, Ordering::Relaxed)
        );
        let path = std::env::temp_dir().join(name);
        fs::create_dir(&path).unwrap();
        Self(path)
    }
}

impl Drop for ScratchDirectory {
    fn drop(&mut self) {
        let _ = fs::remove_dir_all(&self.0);
    }
}

#[test]
fn checkpoint_ring_recovers_latest_health_and_preserves_manual_slots() {
    let directory = ScratchDirectory::new();
    let ring = CheckpointRing::new(&directory.0);
    let mut session = SeedSession::new_from_seed(SEED);
    let old = snapshot_bytes(&session, "one");
    assert_eq!(ring.write(SaveSlot::Latest, &old).unwrap().sequence, 1);
    dispatch(
        &mut session,
        "edit",
        "set_tag",
        json!({"key": "gate", "value": "open"}),
    );
    let auto = snapshot_bytes(&session, "auto");
    assert_eq!(ring.write(SaveSlot::Autosave, &auto).unwrap().sequence, 2);
    let manual = SaveSlot::Manual("before_travel".into());
    ring.write(manual.clone(), &old).unwrap();
    let latest = snapshot_bytes(&session, "latest");
    assert_eq!(ring.write(SaveSlot::Latest, &latest).unwrap().sequence, 4);
    let latest_path = directory.0.join("checkpoint_latest.seed");
    let mut corrupted = fs::read(&latest_path).unwrap();
    *corrupted.last_mut().unwrap() ^= 0x5a;
    fs::write(&latest_path, &corrupted).unwrap();
    let report = ring.load(SaveSlot::Latest, Some(SEED)).unwrap();
    assert!(report.report.recovered);
    assert_eq!(report.report.selected.unwrap().slot, "autosave");
    assert_eq!(report.report.diagnostics[0].reason, "checksum_mismatch");
    assert_eq!(report.bytes.unwrap(), auto);
    fs::write(directory.0.join("autosave.seed"), b"SEEDCP").unwrap();
    assert_eq!(
        ring.load(SaveSlot::Latest, Some(SEED))
            .unwrap()
            .bytes
            .unwrap(),
        old
    );
    assert!(ring.write(SaveSlot::Latest, &latest[..20]).is_err());
    assert_eq!(fs::read(&latest_path).unwrap(), corrupted);
    fs::write(latest_path.with_extension("seed.interrupted.tmp"), &latest).unwrap();
    assert_eq!(
        ring.load(SaveSlot::Latest, Some(SEED))
            .unwrap()
            .bytes
            .unwrap(),
        old
    );
    assert_eq!(ring.load(manual, Some(SEED)).unwrap().bytes.unwrap(), old);
    assert!(ring
        .load(SaveSlot::Latest, Some(SEED - 1))
        .unwrap()
        .bytes
        .is_none());
    assert!(ring
        .write(
            SaveSlot::Latest,
            &snapshot_bytes(&SeedSession::new_from_seed(1), "wrong")
        )
        .is_err());
    ring.write(SaveSlot::Latest, &latest).unwrap();
    assert_eq!(
        ring.load(SaveSlot::Latest, Some(SEED))
            .unwrap()
            .bytes
            .unwrap(),
        latest
    );
    assert!(SaveSlot::parse("../checkpoint_latest").is_err());
}

#[test]
fn checkpoint_writers_serialize_and_keep_two_verified_generations() {
    let directory = ScratchDirectory::new();
    let bytes = snapshot_bytes(&SeedSession::new_from_seed(SEED), "parallel");
    let sequences = std::thread::scope(|scope| {
        let handles: Vec<_> = (0..4)
            .map(|_| {
                scope.spawn(|| {
                    CheckpointRing::new(&directory.0)
                        .write(SaveSlot::Latest, &bytes)
                        .unwrap()
                        .sequence
                })
            })
            .collect();
        let mut sequences: Vec<_> = handles
            .into_iter()
            .map(|handle| handle.join().unwrap())
            .collect();
        sequences.sort();
        sequences
    });
    assert_eq!(sequences, [1, 2, 3, 4]);
    fs::write(directory.0.join("checkpoint_latest.seed"), b"short").unwrap();
    let report = CheckpointRing::new(&directory.0)
        .load(SaveSlot::Latest, Some(SEED))
        .unwrap()
        .report;
    assert_eq!(report.selected.unwrap().sequence, 3);
    assert_eq!(report.diagnostics[0].reason, "truncated_or_wrong_length");
}
