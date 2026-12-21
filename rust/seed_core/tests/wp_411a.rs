//! Integration tests for M4 Wave 4 Seat 411A:
//! - `legacy_ids`: bidirectional mapping, conflict rejection, unknown-ID quarantine.
//! - `save_codec`: real 410B vectors (`CCSV1`, `CCSV2`, `SEED3`), `encode_legacy_exact`
//!   lossless round-trip, `encode_native` / `decode_native` `SEED4` checksums, corruption rejection.
//! - `save_migration`: step-by-step `v1 -> v2 -> v3 -> v4`, dual-slice passport/world split,
//!   unknown field preservation, downgrade & missing-required-module rejection.

use seed_core::legacy_ids::{IdDomain, IdLookupOutcome, LegacyIdError, LegacyIdMap};
use seed_core::save_codec::{
    LegacyFormat, NATIVE_HEADER_BYTES, NATIVE_MAGIC, NATIVE_SCHEMA_VERSION, SaveCodecError,
    decode_native, decode_original, encode_legacy_exact, encode_native, sha256_hex,
};
use seed_core::save_migration::{SaveMigrationError, migrate};
use serde_json::Value;
use std::fs;
use std::path::PathBuf;

fn load_410b_fixture() -> Value {
    let path = PathBuf::from(env!("CARGO_MANIFEST_DIR"))
        .join("fixtures")
        .join("native")
        .join("410b.json");
    let raw = fs::read_to_string(&path).expect("410b.json fixture must exist");
    serde_json::from_str(&raw).expect("410b.json must be valid JSON")
}

#[test]
fn test_411a_decode_410b_corpus_and_exact_legacy_roundtrip() {
    let fixture = load_410b_fixture();
    let vectors = fixture["vectors"]
        .as_array()
        .expect("410b.json vectors array");
    assert_eq!(vectors.len(), 3, "expected 3 canonical 410B vectors");

    for vec_entry in vectors {
        let env_json = vec_entry["envelopeJson"]
            .as_str()
            .expect("envelopeJson string");
        let raw_bytes = env_json.as_bytes();
        let expected_sha = vec_entry["sha256"].as_str().expect("vector sha256");
        assert_eq!(
            sha256_hex(raw_bytes),
            expected_sha,
            "SHA-256 of envelopeJson must match 410B fixture manifest"
        );

        let decoded = decode_original(raw_bytes).expect("decode_original must succeed");
        assert_eq!(
            decoded.schema_version,
            vec_entry["schemaVersion"].as_u64().unwrap() as u32
        );
        assert_eq!(
            decoded.payload_sha256,
            vec_entry["envelope"]["payloadSha256"].as_str().unwrap()
        );

        // Lossless exact round-trip (Blueprint check 1)
        let reencoded = encode_legacy_exact(&decoded).expect("encode_legacy_exact must succeed");
        assert_eq!(
            reencoded, raw_bytes,
            "encode_legacy_exact must preserve original bytes verbatim"
        );

        // Canonical reconstruction path when raw_envelope_bytes is cleared
        let mut reconstructed_doc = decoded.clone();
        reconstructed_doc.raw_envelope_bytes.clear();
        let canonical_reencoded =
            encode_legacy_exact(&reconstructed_doc).expect("canonical legacy re-encode");
        let redecoded =
            decode_original(&canonical_reencoded).expect("canonical re-encoded must decode");
        assert_eq!(redecoded.payload, decoded.payload);
    }
}

#[test]
fn test_411a_step_by_step_migration_and_native_roundtrip() {
    let fixture = load_410b_fixture();
    let vectors = fixture["vectors"].as_array().unwrap();
    let id_map = LegacyIdMap::with_canonical_defaults();

    // Vector 0: v1_web_json (stage 1 -> 2 -> 3 -> 4 = 3 steps)
    let v1_bytes = vectors[0]["envelopeJson"].as_str().unwrap().as_bytes();
    let v1_doc = decode_original(v1_bytes).unwrap();
    assert_eq!(v1_doc.format, LegacyFormat::V1WebJson);

    let cand_v1 = migrate(&v1_doc, NATIVE_SCHEMA_VERSION, &id_map).unwrap();
    assert_eq!(cand_v1.source_stage, 1);
    assert_eq!(cand_v1.target_version, 4);
    assert_eq!(cand_v1.steps.len(), 3);
    assert_eq!(cand_v1.steps[0].from_version, 1);
    assert_eq!(cand_v1.steps[0].to_version, 2);
    assert_eq!(cand_v1.steps[1].from_version, 2);
    assert_eq!(cand_v1.steps[1].to_version, 3);
    assert_eq!(cand_v1.steps[2].from_version, 3);
    assert_eq!(cand_v1.steps[2].to_version, 4);

    // Check falsy zero preservation and zone ID remap
    assert_eq!(cand_v1.document.passport["character"]["gold"], 0);
    assert_eq!(cand_v1.document.passport["character"]["hp"], 0);
    assert_eq!(cand_v1.document.passport["character"]["isCursed"], false);
    assert_eq!(
        cand_v1.document.world_instance["regionId"],
        "zone_harbor_bay_a"
    );
    assert!(cand_v1.document.extensions.contains_key("mod_custom_marker"));
    assert!(cand_v1.quarantined_ids.is_empty());

    // Determinism: running twice produces byte-identical native encoding and digest
    let cand_v1_repeat = migrate(&v1_doc, NATIVE_SCHEMA_VERSION, &id_map).unwrap();
    assert_eq!(cand_v1.digest_sha256, cand_v1_repeat.digest_sha256);
    assert_eq!(cand_v1.digest_fnv1a, cand_v1_repeat.digest_fnv1a);

    let native_bytes_1 = encode_native(&cand_v1.document).unwrap();
    let native_bytes_2 = encode_native(&cand_v1_repeat.document).unwrap();
    assert_eq!(native_bytes_1, native_bytes_2);
    assert_eq!(&native_bytes_1[0..5], NATIVE_MAGIC);
    assert!(native_bytes_1.len() > NATIVE_HEADER_BYTES);

    let decoded_native = decode_native(&native_bytes_1).unwrap();
    assert_eq!(decoded_native, cand_v1.document);

    // Vector 1: v2_compact_json (stage 2 -> 3 -> 4 = 2 steps) with 4 fidelity domains
    let v2_bytes = vectors[1]["envelopeJson"].as_str().unwrap().as_bytes();
    let v2_doc = decode_original(v2_bytes).unwrap();
    let cand_v2 = migrate(&v2_doc, NATIVE_SCHEMA_VERSION, &id_map).unwrap();
    assert_eq!(cand_v2.steps.len(), 2);
    assert_eq!(
        cand_v2.document.world_instance["regionId"],
        "zone_pilot_port_hydro_megacity"
    );
    assert_eq!(
        cand_v2.document.world_instance["maritime"]["islandId"],
        "zone_isle_ash_harbor"
    );
    assert_eq!(
        cand_v2.document.world_instance["maritime"]["vesselClass"],
        "vessel_brigantine_02"
    );
    assert_eq!(
        cand_v2.document.world_instance["leasedPremises"]["premisesId"],
        "premises_guild_shop_tier2_04"
    );
    assert_eq!(
        cand_v2.document.passport["wardrobe"]["equippedSlot"],
        "item_slot_cloak"
    );
    assert!(
        cand_v2
            .document
            .extensions
            .contains_key("community_blueprint_notes")
    );

    // Vector 2: v3_seed_envelope base64 (stage 3 -> 4 = 1 step)
    let v3_bytes = vectors[2]["envelopeJson"].as_str().unwrap().as_bytes();
    let v3_doc = decode_original(v3_bytes).unwrap();
    let cand_v3 = migrate(&v3_doc, NATIVE_SCHEMA_VERSION, &id_map).unwrap();
    assert_eq!(cand_v3.steps.len(), 1);
    assert_eq!(
        cand_v3.document.passport["companions"][0],
        "companion_wolf_grey_01"
    );
    assert_eq!(
        cand_v3.document.world_instance["regionId"],
        "zone_pilot_port_hydro_megacity"
    );
}

#[test]
fn test_411a_reject_corruption_unknown_magic_downgrade_and_quarantine() {
    let fixture = load_410b_fixture();
    let vectors = fixture["vectors"].as_array().unwrap();
    let id_map = LegacyIdMap::with_canonical_defaults();

    // 1. Corrupt native checksum -> rejected cleanly
    let v3_doc = decode_original(vectors[2]["envelopeJson"].as_str().unwrap().as_bytes()).unwrap();
    let cand = migrate(&v3_doc, NATIVE_SCHEMA_VERSION, &id_map).unwrap();
    let mut corrupted = encode_native(&cand.document).unwrap();
    let last_idx = corrupted.len() - 1;
    corrupted[last_idx] ^= 0x5A;
    assert!(matches!(
        decode_native(&corrupted),
        Err(SaveCodecError::Fnv1aMismatch { .. })
    ));

    // 2. Unknown magic -> rejected cleanly
    let mut bad_magic = encode_native(&cand.document).unwrap();
    bad_magic[0..5].copy_from_slice(b"BAD99");
    assert!(matches!(
        decode_native(&bad_magic),
        Err(SaveCodecError::UnknownMagic(_))
    ));

    // 3. Truncated input -> rejected cleanly
    assert_eq!(decode_native(&[1, 2, 3]), Err(SaveCodecError::TruncatedInput));
    assert_eq!(decode_original(&[]), Err(SaveCodecError::TruncatedInput));

    // 4. Downgrade forbidden (stage 3 -> target 2)
    assert_eq!(
        migrate(&v3_doc, 2, &id_map),
        Err(SaveMigrationError::DowngradeForbidden { from: 3, to: 2 })
    );

    // 5. Unknown required module -> rejected cleanly
    let mut mod_doc = v3_doc.clone();
    mod_doc.payload["requiredModules"] = serde_json::json!(["core", "unknown_dlc_x"]);
    assert_eq!(
        migrate(&mod_doc, NATIVE_SCHEMA_VERSION, &id_map),
        Err(SaveMigrationError::MissingRequiredModule(
            "unknown_dlc_x".to_string()
        ))
    );

    // 6. Unknown legacy ID is quarantined without silently dropping or fabricating
    let mut unk_doc = v3_doc.clone();
    unk_doc.payload["passport"]["companions"] =
        serde_json::json!(["wolf_grey_01", "mystery_dragon_99"]);
    let unk_cand = migrate(&unk_doc, NATIVE_SCHEMA_VERSION, &id_map).unwrap();
    assert_eq!(unk_cand.quarantined_ids.len(), 1);
    assert_eq!(unk_cand.quarantined_ids[0].domain, IdDomain::Companion);
    assert_eq!(unk_cand.quarantined_ids[0].legacy_id, "mystery_dragon_99");
    assert_eq!(
        unk_cand.document.passport["companions"][1],
        "mystery_dragon_99"
    );

    // 7. Bidirectional lookup & conflict rejection in LegacyIdMap
    assert_eq!(
        id_map.to_legacy(IdDomain::Zone, "zone_harbor_bay_a"),
        Some("harbor_town_v1")
    );
    assert!(matches!(
        id_map.to_canonical(IdDomain::Quest, "unknown_quest_x"),
        IdLookupOutcome::Quarantined(_)
    ));
    let mut custom_map = LegacyIdMap::with_canonical_defaults();
    assert!(matches!(
        custom_map.register(IdDomain::Zone, "harbor_town_v1", "zone_conflict_other"),
        Err(LegacyIdError::ConflictingForwardMapping { .. })
    ));
}
