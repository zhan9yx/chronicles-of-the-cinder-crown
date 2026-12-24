//! Godot `Node` bridge exposing `seed_core::save_codec` and `seed_core::save_migration`
//! for M4 Wave 4 Seat 411A (`save_node`).
//!
//! Auto-registered by `rust/seed_gdext/build.rs` under ticket `"411A"`.

use godot::classes::Json;
use godot::prelude::*;
use seed_core::legacy_ids::LegacyIdMap;
use seed_core::save_codec::{
    decode_native, decode_original, encode_legacy_exact, encode_native, encode_session_snapshot,
    fnv1a_64, sha256_hex, NativeSaveDocument, NATIVE_MAGIC, NATIVE_SCHEMA_VERSION,
};
use seed_core::save_migration::{migrate, migrate_desktop, MigrationCandidate, SaveMigrationError};
use seed_core::serde_json::{self, json, Map, Value};
use seed_core::world_checkpoint::{
    verify_save_document, write_verified_bytes, CheckpointRing, SaveSlot,
};
use std::fs;
use std::io;
use std::path::Path;

fn encode_json(value: serde_json::Value) -> GString {
    match serde_json::to_string(&value) {
        Ok(text) => GString::from(&text),
        Err(_) => GString::from("{\"ok\":false,\"code\":\"encode_error\"}"),
    }
}

fn quicksave_receipt(ok: bool, path: &GString) -> VarDictionary {
    let mut receipt = VarDictionary::new();
    receipt.set("ok", ok);
    receipt.set("path", path);
    receipt
}

fn quicksave_error(path: &GString, reason: &str, error: &str) -> VarDictionary {
    let mut receipt = quicksave_receipt(false, path);
    receipt.set("reason", reason);
    receipt.set("error", error);
    receipt
}

fn error_json(error: impl ToString) -> GString {
    encode_json(json!({"ok": false, "error": error.to_string()}))
}

fn desktop_value(value: &Value, original_rounding: bool) -> Variant {
    match value {
        Value::Null => Variant::nil(),
        Value::Bool(value) => value.to_variant(),
        Value::String(value) => GString::from(value.as_str()).to_variant(),
        Value::Number(number) => {
            if let Some(integer) = number.as_i64() {
                return integer.to_variant();
            }
            let value = number.as_f64().unwrap_or_default();
            if original_rounding && value.abs() < 9.0e15 && (value - value.round()).abs() < 1e-9 {
                return (value.round() as i64).to_variant();
            }
            if !original_rounding
                && (1.0e9..=9007199254740991.0).contains(&value.abs())
                && (value - value.round()).abs() < 1e-6
            {
                return (value.round() as i64).to_variant();
            }
            let snapped = ((value / 1e-6) + 0.5).floor() * 1e-6;
            if !original_rounding
                && snapped.abs() <= 9007199254740991.0
                && (snapped - snapped.round()).abs() < 1e-9
            {
                (snapped.round() as i64).to_variant()
            } else {
                snapped.to_variant()
            }
        }
        Value::Array(items) => {
            let mut array = VarArray::new();
            for item in items {
                array.push(&desktop_value(item, original_rounding));
            }
            array.to_variant()
        }
        Value::Object(fields) => desktop_object(fields, original_rounding).to_variant(),
    }
}

fn desktop_object(fields: &Map<String, Value>, original_rounding: bool) -> VarDictionary {
    let mut dictionary = VarDictionary::new();
    for (key, value) in fields {
        dictionary.set(key.as_str(), &desktop_value(value, original_rounding));
    }
    dictionary
}

fn legacy_desktop_payloads(fields: &Map<String, Value>) -> Vec<Vec<u8>> {
    [true, false]
        .into_iter()
        .map(|original_rounding| {
            let serialized =
                Json::stringify(&desktop_object(fields, original_rounding).to_variant());
            serialized.to_string().into_bytes()
        })
        .collect()
}

fn verify_document(doc: &NativeSaveDocument) -> Result<(), seed_core::save_codec::SaveCodecError> {
    if doc.continuity()?.is_some()
        || doc.session_snapshot_json().is_some()
        || doc.source_magic == "seed_session_json"
    {
        verify_save_document(doc)?;
    }
    Ok(())
}

#[derive(GodotClass)]
#[class(base=Node)]
pub struct SeedSaveNode {
    base: Base<Node>,
    id_map: LegacyIdMap,
}

#[godot_api]
impl INode for SeedSaveNode {
    fn init(base: Base<Node>) -> Self {
        Self {
            base,
            id_map: LegacyIdMap::with_canonical_defaults(),
        }
    }
}

#[godot_api]
impl SeedSaveNode {
    /// Write the current JSON quicksave envelope verbatim after validating its framing.
    /// Godot globalizes the path before calling. The previous save remains until the replace.
    #[func]
    pub fn write_quicksave_json(&self, path: GString, raw_text: GString) -> VarDictionary {
        let text = raw_text.to_string();
        if !matches!(
            serde_json::from_str::<serde_json::Value>(&text),
            Ok(serde_json::Value::Object(_))
        ) {
            return quicksave_error(
                &path,
                "corrupt_save_json",
                "Quicksave must be a JSON object",
            );
        }
        let native_path = path.to_string();
        match write_verified_bytes(Path::new(&native_path), text.as_bytes()) {
            Ok(()) => quicksave_receipt(true, &path),
            Err(err) => quicksave_error(&path, "save_write_failed", &err.to_string()),
        }
    }

    /// Return the raw text so Godot's save envelope validator checks the original fields.
    #[func]
    pub fn read_quicksave_json(&self, path: GString) -> VarDictionary {
        let native_path = path.to_string();
        match fs::read_to_string(&native_path) {
            Ok(text) => {
                let mut receipt = quicksave_receipt(true, &path);
                receipt.set("raw_text", text.as_str());
                receipt
            }
            Err(err) if err.kind() == io::ErrorKind::NotFound => {
                quicksave_error(&path, "save_not_found", &err.to_string())
            }
            Err(err) => quicksave_error(&path, "save_read_failed", &err.to_string()),
        }
    }

    /// Decodes an original legacy save envelope (`CCSV1`, `CCSV2`, `SEED3`) and returns JSON summary.
    #[func]
    pub fn decode_original_json(&self, raw_bytes: PackedByteArray) -> GString {
        let slice = raw_bytes.as_slice();
        match decode_original(slice) {
            Ok(doc) => encode_json(json!({
                "ok": true,
                "magic": doc.magic,
                "format": doc.format,
                "schema_version": doc.schema_version,
                "encoding": doc.encoding,
                "payload_size_bytes": doc.payload_size_bytes,
                "payload_sha256": doc.payload_sha256,
                "redacted": doc.redacted,
                "payload": doc.payload
            })),
            Err(err) => encode_json(json!({
                "ok": false,
                "error": err.to_string()
            })),
        }
    }

    /// Migrates an original legacy save envelope step-by-step up to `to_version` (default 4).
    #[func]
    pub fn migrate_save_json(&self, raw_bytes: PackedByteArray, to_version: i32) -> GString {
        if to_version <= 0 {
            return encode_json(json!({
                "ok": false,
                "error": "to_version must be positive"
            }));
        }
        match self.migrate_input(raw_bytes.as_slice(), to_version as u32) {
            Ok(candidate) => encode_json(json!({
                "ok": true,
                "candidate": candidate
            })),
            Err(err) => encode_json(json!({
                "ok": false,
                "error": err.to_string()
            })),
        }
    }

    /// Migrates an original legacy save envelope to native v4 and returns framed `SEED4` bytes.
    /// Returns an empty `PackedByteArray` if decoding or migration fails.
    #[func]
    pub fn encode_native_bytes(&self, raw_bytes: PackedByteArray) -> PackedByteArray {
        let candidate = match self.migrate_input(raw_bytes.as_slice(), NATIVE_SCHEMA_VERSION) {
            Ok(cand) => cand,
            Err(_) => return PackedByteArray::new(),
        };
        match encode_native(&candidate.document) {
            Ok(encoded) => PackedByteArray::from(encoded.as_slice()),
            Err(_) => PackedByteArray::new(),
        }
    }

    /// Verifies framed `SEED4` native save bytes (magic, version, FNV-1a, SHA-256) and returns JSON.
    #[func]
    pub fn verify_save_bytes(&self, native_bytes: PackedByteArray) -> GString {
        let slice = native_bytes.as_slice();
        match decode_native(slice).and_then(|doc| {
            verify_document(&doc)?;
            Ok(doc)
        }) {
            Ok(doc) => encode_json(json!({
                "ok": true,
                "schema_version": doc.schema_version,
                "save_id": doc.save_id,
                "source_magic": doc.source_magic,
                "source_schema_version": doc.source_schema_version,
                "continuity": doc.continuity().ok().flatten(),
                "byte_len": slice.len(),
                "fnv1a": fnv1a_64(slice),
                "sha256": sha256_hex(slice)
            })),
            Err(err) => encode_json(json!({
                "ok": false,
                "error": err.to_string()
            })),
        }
    }

    /// Seal a captured SeedRuntimeNode JSON snapshot as an authoritative SEED4 save.
    #[func]
    pub fn encode_session_bytes(
        &self,
        save_id: GString,
        snapshot_json: GString,
    ) -> PackedByteArray {
        match encode_session_snapshot(&save_id.to_string(), &snapshot_json.to_string()) {
            Ok(bytes) => PackedByteArray::from(bytes.as_slice()),
            Err(_) => PackedByteArray::new(),
        }
    }

    /// Return a verified native or migrated document and its restorable runtime snapshot, if present.
    #[func]
    pub fn load_save_json(&self, bytes: PackedByteArray) -> GString {
        let raw = bytes.as_slice();
        let doc = if raw.starts_with(NATIVE_MAGIC) {
            match decode_native(raw) {
                Ok(doc) => doc,
                Err(err) => return error_json(err),
            }
        } else {
            match self.migrate_input(raw, NATIVE_SCHEMA_VERSION) {
                Ok(candidate) => candidate.document,
                Err(err) => return error_json(err),
            }
        };
        if let Err(err) = verify_document(&doc) {
            return error_json(err);
        }
        encode_json(
            json!({"ok": true, "session_snapshot_json": doc.session_snapshot_json(),
            "desktop_quicksave_json": doc.desktop_quicksave_json(), "document": doc}),
        )
    }

    /// Write to checkpoint_latest, autosave, or a named manual slot in a globalized directory.
    #[func]
    pub fn write_checkpoint(
        &self,
        directory: GString,
        slot: GString,
        bytes: PackedByteArray,
    ) -> GString {
        let ring = CheckpointRing::new(directory.to_string());
        match SaveSlot::parse(&slot.to_string()).and_then(|slot| ring.write(slot, bytes.as_slice()))
        {
            Ok(receipt) => encode_json(json!({"ok": true, "receipt": receipt})),
            Err(err) => error_json(err),
        }
    }

    /// Load a verified blob and report rejected checkpoints. A decimal seed string avoids
    /// passing a 64-bit world seed through Godot JSON floating-point numbers.
    #[func]
    pub fn recover_checkpoint(
        &self,
        directory: GString,
        slot: GString,
        expected_world_seed: GString,
    ) -> VarDictionary {
        let mut out = VarDictionary::new();
        let expected = expected_world_seed.to_string();
        let expected_seed = if expected.is_empty() {
            None
        } else {
            match expected.parse::<u64>() {
                Ok(seed) => Some(seed),
                Err(_) => {
                    out.set("ok", false);
                    out.set("error", "invalid expected world seed");
                    return out;
                }
            }
        };
        let ring = CheckpointRing::new(directory.to_string());
        match SaveSlot::parse(&slot.to_string()).and_then(|slot| ring.load(slot, expected_seed)) {
            Ok(result) => {
                out.set("ok", result.bytes.is_some());
                out.set("report_json", &encode_json(json!(result.report)));
                if let Some(bytes) = result.bytes {
                    out.set("bytes", &PackedByteArray::from(bytes.as_slice()));
                }
            }
            Err(err) => {
                out.set("ok", false);
                out.set("error", &GString::from(err.to_string().as_str()));
            }
        }
        out
    }

    #[func]
    pub fn digest_bytes(&self, bytes: PackedByteArray) -> GString {
        GString::from(sha256_hex(bytes.as_slice()).as_str())
    }

    /// Re-emits exact canonical legacy bytes for lossless round-trip verification.
    #[func]
    pub fn encode_legacy_exact_bytes(&self, raw_bytes: PackedByteArray) -> PackedByteArray {
        let slice = raw_bytes.as_slice();
        let legacy = match decode_original(slice) {
            Ok(doc) => doc,
            Err(_) => return PackedByteArray::new(),
        };
        match encode_legacy_exact(&legacy) {
            Ok(out) => PackedByteArray::from(out.as_slice()),
            Err(_) => PackedByteArray::new(),
        }
    }
}

impl SeedSaveNode {
    fn migrate_input(
        &self,
        bytes: &[u8],
        to_version: u32,
    ) -> Result<MigrationCandidate, SaveMigrationError> {
        match decode_original(bytes) {
            Ok(doc) => migrate(&doc, to_version, &self.id_map),
            Err(error) => {
                let desktop = serde_json::from_slice::<Value>(bytes)
                    .ok()
                    .is_some_and(|value| {
                        value.get("digest_version").is_some()
                            && value.get("schema_version").is_some()
                    });
                if !desktop {
                    return Err(error.into());
                }
                if to_version != NATIVE_SCHEMA_VERSION {
                    return Err(SaveMigrationError::UnsupportedTargetVersion(to_version));
                }
                migrate_desktop(bytes, &self.id_map, legacy_desktop_payloads)
            }
        }
    }
}
