//! Godot `Node` bridge exposing `seed_core::save_codec` and `seed_core::save_migration`
//! for M4 Wave 4 Seat 411A (`save_node`).
//!
//! Auto-registered by `rust/seed_gdext/build.rs` under ticket `"411A"`.

use godot::prelude::*;
use seed_core::legacy_ids::LegacyIdMap;
use seed_core::save_codec::{
    NATIVE_SCHEMA_VERSION, decode_native, decode_original, encode_legacy_exact, encode_native,
    fnv1a_64, sha256_hex,
};
use seed_core::save_migration::migrate;
use seed_core::serde_json::{self, json};
use std::fs::{self, OpenOptions};
use std::io::{self, Write};
use std::path::Path;
use std::sync::atomic::{AtomicU64, Ordering};

static NEXT_SAVE_TEMP: AtomicU64 = AtomicU64::new(0);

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

fn write_save_atomically(path: &Path, data: &[u8]) -> io::Result<()> {
    let parent = path.parent().ok_or(io::ErrorKind::InvalidInput)?;
    fs::create_dir_all(parent)?;
    let mut temporary_name = path
        .file_name()
        .ok_or(io::ErrorKind::InvalidInput)?
        .to_os_string();
    let nonce = NEXT_SAVE_TEMP.fetch_add(1, Ordering::Relaxed);
    temporary_name.push(format!(".{}.{nonce}.tmp", std::process::id()));
    let temporary = parent.join(temporary_name);
    let mut file = OpenOptions::new()
        .create_new(true)
        .write(true)
        .open(&temporary)?;
    let written = file.write_all(data).and_then(|()| file.sync_all());
    drop(file);
    let result = written.and_then(|()| fs::rename(&temporary, path));
    if result.is_err() {
        let _ = fs::remove_file(&temporary);
    }
    result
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
        match write_save_atomically(Path::new(&native_path), text.as_bytes()) {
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
        let target = to_version as u32;
        let slice = raw_bytes.as_slice();
        let legacy = match decode_original(slice) {
            Ok(doc) => doc,
            Err(err) => {
                return encode_json(json!({
                    "ok": false,
                    "error": err.to_string()
                }));
            }
        };
        match migrate(&legacy, target, &self.id_map) {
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
        let slice = raw_bytes.as_slice();
        let legacy = match decode_original(slice) {
            Ok(doc) => doc,
            Err(_) => return PackedByteArray::new(),
        };
        let candidate = match migrate(&legacy, NATIVE_SCHEMA_VERSION, &self.id_map) {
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
        match decode_native(slice) {
            Ok(doc) => encode_json(json!({
                "ok": true,
                "schema_version": doc.schema_version,
                "save_id": doc.save_id,
                "source_magic": doc.source_magic,
                "source_schema_version": doc.source_schema_version,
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
