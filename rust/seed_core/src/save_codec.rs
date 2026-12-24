//! Deterministic legacy and native save codec for M4 Wave 4 Seat 411A (`save_codec`).
//!
//! Supports:
//! - `decode_original(bytes)` for `CCSV1` (`v1_web_json`), `CCSV2` (`v2_compact_json`),
//!   and `SEED3` (`v3_seed_envelope`) envelopes grounded in `410b.json`.
//! - `encode_legacy_exact(doc)` preserving exact original bytes for lossless round-trip.
//! - `encode_native(doc)` / `decode_native(bytes)` with `SEED4` binary header framing,
//!   version header check, FNV-1a 64-bit checksum, and SHA-256 digest verification.
//! - Pure-Rust SHA-256, FNV-1a, and Base64 with zero external crypto deps in pure safe Rust.

use crate::seed_session::{raw_object_fields, SeedSession, SEED_SNAPSHOT_SCHEMA_VERSION};
use crate::world_delta::CatalogContinuity;
use serde::{Deserialize, Serialize};
use serde_json::{Map, Value};
use std::collections::BTreeMap;
use thiserror::Error;

/// Native Seed save binary magic header (5 bytes).
pub const NATIVE_MAGIC: &[u8; 5] = b"SEED4";
/// Current native Seed save schema version.
pub const NATIVE_SCHEMA_VERSION: u32 = 4;
/// Fixed header size for `SEED4` native framed saves:
/// 5 (magic) + 4 (version) + 4 (payload_len) + 8 (fnv1a) + 32 (sha256) = 53 bytes.
pub const NATIVE_HEADER_BYTES: usize = 53;

/// Supported legacy envelope formats from 410B corpus.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum LegacyFormat {
    V1WebJson,
    V2CompactJson,
    V3SeedEnvelope,
}

impl LegacyFormat {
    pub fn expected_magic(self) -> &'static str {
        match self {
            LegacyFormat::V1WebJson => "CCSV1",
            LegacyFormat::V2CompactJson => "CCSV2",
            LegacyFormat::V3SeedEnvelope => "SEED3",
        }
    }

    pub fn logical_stage(self) -> u32 {
        match self {
            LegacyFormat::V1WebJson => 1,
            LegacyFormat::V2CompactJson => 2,
            LegacyFormat::V3SeedEnvelope => 3,
        }
    }

    pub fn from_magic_and_format(magic: &str, format: &str) -> Result<Self, SaveCodecError> {
        match (magic, format) {
            ("CCSV1", "v1_web_json") => Ok(LegacyFormat::V1WebJson),
            ("CCSV2", "v2_compact_json") => Ok(LegacyFormat::V2CompactJson),
            ("SEED3", "v3_seed_envelope") => Ok(LegacyFormat::V3SeedEnvelope),
            _ => Err(SaveCodecError::UnknownMagic(format!("{magic}:{format}"))),
        }
    }
}

/// Decoded legacy save envelope with frozen original bytes for exact lossless round-trip.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct LegacySaveDocument {
    pub magic: String,
    pub format: LegacyFormat,
    pub schema_version: u32,
    pub encoding: String,
    pub payload_size_bytes: usize,
    pub payload_sha256: String,
    pub redacted: bool,
    pub payload: Value,
    pub payload_raw_bytes: Vec<u8>,
    pub raw_envelope_bytes: Vec<u8>,
}

/// Canonical Seed native dual-slice save document (schema version 4).
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct NativeSaveDocument {
    pub schema_version: u32,
    pub save_id: String,
    pub source_schema_version: u32,
    pub source_magic: String,
    pub source_sha256: String,
    pub passport: BTreeMap<String, Value>,
    pub world_instance: BTreeMap<String, Value>,
    pub extensions: BTreeMap<String, Value>,
    pub unknown_fields: BTreeMap<String, Value>,
}

const CONTINUITY_FIELD: &str = "continuity";
const SESSION_FIELD: &str = "session_snapshot_json";

/// Seed and catalog metadata sealed by the SEED4 payload digest.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct SaveContinuity {
    pub world_seed: u64,
    #[serde(flatten)]
    pub catalog: CatalogContinuity,
}

impl NativeSaveDocument {
    pub fn set_continuity(&mut self, mut continuity: SaveContinuity) -> Result<(), SaveCodecError> {
        continuity
            .catalog
            .normalize()
            .map_err(|err| SaveCodecError::InvalidState(err.to_string()))?;
        self.world_instance.insert(
            CONTINUITY_FIELD.into(),
            serde_json::to_value(continuity)
                .map_err(|err| SaveCodecError::SerializeError(err.to_string()))?,
        );
        Ok(())
    }

    pub fn continuity(&self) -> Result<Option<SaveContinuity>, SaveCodecError> {
        self.world_instance
            .get(CONTINUITY_FIELD)
            .map(|value| {
                let continuity: SaveContinuity = serde_json::from_value(value.clone())
                    .map_err(|err| SaveCodecError::InvalidState(err.to_string()))?;
                let mut normalized = continuity.catalog.clone();
                normalized
                    .normalize()
                    .map_err(|err| SaveCodecError::InvalidState(err.to_string()))?;
                if normalized != continuity.catalog {
                    return Err(SaveCodecError::InvalidState(
                        "noncanonical pinned slot table".into(),
                    ));
                }
                Ok(continuity)
            })
            .transpose()
    }

    pub fn session_snapshot_json(&self) -> Option<&str> {
        self.world_instance
            .get(SESSION_FIELD)
            .and_then(Value::as_str)
    }

    pub fn desktop_quicksave_json(&self) -> Option<&str> {
        self.unknown_fields
            .get("desktop_quicksave_json")
            .and_then(Value::as_str)
    }

    /// Verify the embedded authoritative session and bind it to the sealed metadata.
    pub fn restore_session(&self) -> Result<SeedSession, SaveCodecError> {
        let snapshot = self
            .session_snapshot_json()
            .ok_or(SaveCodecError::MissingField(SESSION_FIELD))?;
        if self.source_magic == "seed_session_json" {
            let actual = sha256_hex(snapshot.as_bytes());
            if actual != self.source_sha256 {
                return Err(SaveCodecError::Sha256Mismatch {
                    expected: self.source_sha256.clone(),
                    actual,
                });
            }
        }
        let session = SeedSession::verified_snapshot(snapshot, 0)
            .map_err(|err| SaveCodecError::InvalidState(err.to_string()))?;
        require_closed_region_savepoints(&session)?;
        let expected = SaveContinuity {
            world_seed: session.world_seed,
            catalog: session.catalog_continuity(),
        };
        if self.continuity()? != Some(expected) {
            return Err(SaveCodecError::InvalidState(
                "session and save continuity metadata disagree".into(),
            ));
        }
        Ok(session)
    }
}

/// Validate legacy session JSON and seal it as the authoritative SEED4 world slice.
pub fn encode_session_snapshot(save_id: &str, snapshot: &str) -> Result<Vec<u8>, SaveCodecError> {
    let session = SeedSession::verified_snapshot(snapshot, 0)
        .map_err(|err| SaveCodecError::InvalidState(err.to_string()))?;
    require_closed_region_savepoints(&session)?;
    let snapshot = session
        .snapshot_json()
        .map_err(|err| SaveCodecError::SerializeError(err.to_string()))?;
    let mut doc = NativeSaveDocument {
        schema_version: NATIVE_SCHEMA_VERSION,
        save_id: save_id.into(),
        source_schema_version: SEED_SNAPSHOT_SCHEMA_VERSION,
        source_magic: "seed_session_json".into(),
        source_sha256: sha256_hex(snapshot.as_bytes()),
        passport: BTreeMap::new(),
        world_instance: BTreeMap::from([(SESSION_FIELD.into(), Value::String(snapshot))]),
        extensions: BTreeMap::new(),
        unknown_fields: BTreeMap::new(),
    };
    doc.set_continuity(SaveContinuity {
        world_seed: session.world_seed,
        catalog: session.catalog_continuity(),
    })?;
    encode_native(&doc)
}

fn require_closed_region_savepoints(session: &SeedSession) -> Result<(), SaveCodecError> {
    if session.region_deltas.active_savepoint_count() != 0 {
        return Err(SaveCodecError::InvalidState(
            "uncommitted region savepoint".into(),
        ));
    }
    Ok(())
}

/// Codec errors for legacy and native save encoding/decoding.
#[derive(Debug, Error, Clone, PartialEq, Eq)]
pub enum SaveCodecError {
    #[error("input save bytes are empty or truncated")]
    TruncatedInput,
    #[error("invalid utf-8 in save document")]
    InvalidUtf8,
    #[error("json parse error: {0}")]
    InvalidJson(String),
    #[error("unknown or mismatched save magic: {0}")]
    UnknownMagic(String),
    #[error("unsupported encoding: {0}")]
    UnsupportedEncoding(String),
    #[error("invalid base64 payload")]
    InvalidBase64,
    #[error("payload byte length mismatch: expected {expected}, actual {actual}")]
    PayloadLengthMismatch { expected: usize, actual: usize },
    #[error("sha-256 checksum mismatch: expected {expected}, actual {actual}")]
    Sha256Mismatch { expected: String, actual: String },
    #[error("fnv1a checksum mismatch: expected {expected:#018x}, actual {actual:#018x}")]
    Fnv1aMismatch { expected: u64, actual: u64 },
    #[error("unsupported native schema version: {0}")]
    UnsupportedNativeVersion(u32),
    #[error("missing required envelope field: {0}")]
    MissingField(&'static str),
    #[error("serialization error: {0}")]
    SerializeError(String),
    #[error("invalid save state: {0}")]
    InvalidState(String),
}

/// Reconstruct the bytes covered by the desktop writer's checksum without changing
/// its string escapes or floating-point representation. The writer sorts keys.
fn desktop_digest_bytes(text: &str) -> Result<Vec<u8>, SaveCodecError> {
    let fields = raw_object_fields(text)
        .ok_or_else(|| SaveCodecError::InvalidJson("repeated or invalid quicksave field".into()))?;
    let mut bytes = vec![b'{'];
    for (key, value) in fields {
        if matches!(key.as_str(), "payload_sha256" | "saved_at_unix") {
            continue;
        }
        if bytes.len() > 1 {
            bytes.push(b',');
        }
        serde_json::to_writer(&mut bytes, &key)
            .map_err(|err| SaveCodecError::SerializeError(err.to_string()))?;
        bytes.push(b':');
        bytes.extend_from_slice(value);
    }
    bytes.push(b'}');
    Ok(bytes)
}

/// Verify the shared desktop v0.5 through v0.7 quicksave envelope (schema 1 or 2).
/// `legacy_payloads` allows Godot to reproduce its pre-canonical writer's numeric formatting.
pub fn decode_desktop_quicksave(
    bytes: &[u8],
    legacy_payloads: impl FnOnce(&Map<String, Value>) -> Vec<Vec<u8>>,
) -> Result<Map<String, Value>, SaveCodecError> {
    let text = std::str::from_utf8(bytes).map_err(|_| SaveCodecError::InvalidUtf8)?;
    let mut body: Map<String, Value> =
        serde_json::from_str(text).map_err(|err| SaveCodecError::InvalidJson(err.to_string()))?;
    if !matches!(
        body.get("schema_version").and_then(Value::as_u64),
        Some(1 | 2)
    ) || body.get("digest_version").and_then(Value::as_u64) != Some(2)
    {
        return Err(SaveCodecError::InvalidState(
            "unsupported desktop save or digest version".into(),
        ));
    }
    let expected = body
        .remove("payload_sha256")
        .and_then(|v| v.as_str().map(str::to_ascii_lowercase))
        .ok_or(SaveCodecError::MissingField("payload_sha256"))?;
    let timestamp = body.remove("saved_at_unix");
    let actual = sha256_hex(&desktop_digest_bytes(text)?);
    if actual != expected
        && !legacy_payloads(&body)
            .iter()
            .any(|payload| sha256_hex(payload) == expected)
    {
        return Err(SaveCodecError::Sha256Mismatch { expected, actual });
    }
    if let Some(snapshot) = body.get("runtime_snapshot_json") {
        let snapshot = snapshot
            .as_str()
            .ok_or(SaveCodecError::InvalidState("runtime_snapshot_json".into()))?;
        let expected = body
            .get("runtime_snapshot_sha256")
            .and_then(Value::as_str)
            .ok_or(SaveCodecError::MissingField("runtime_snapshot_sha256"))?;
        let actual = sha256_hex(snapshot.as_bytes());
        if !actual.eq_ignore_ascii_case(expected) {
            return Err(SaveCodecError::Sha256Mismatch {
                expected: expected.into(),
                actual,
            });
        }
    }
    body.insert("payload_sha256".into(), Value::String(expected));
    if let Some(timestamp) = timestamp {
        body.insert("saved_at_unix".into(), timestamp);
    }
    Ok(body)
}

/// Deterministic 64-bit FNV-1a hash.
pub fn fnv1a_64(bytes: &[u8]) -> u64 {
    const OFFSET_BASIS: u64 = 0xcbf2_9ce4_8422_2325;
    const PRIME: u64 = 0x0000_0100_0000_01b3;
    let mut hash = OFFSET_BASIS;
    for &b in bytes {
        hash ^= u64::from(b);
        hash = hash.wrapping_mul(PRIME);
    }
    hash
}

/// Pure-Rust deterministic SHA-256 returning 32 raw bytes.
pub fn sha256_bytes(input: &[u8]) -> [u8; 32] {
    const K: [u32; 64] = [
        0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4,
        0xab1c5ed5, 0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe,
        0x9bdc06a7, 0xc19bf174, 0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f,
        0x4a7484aa, 0x5cb0a9dc, 0x76f988da, 0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7,
        0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967, 0x27b70a85, 0x2e1b2138, 0x4d2c6dfc,
        0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b,
        0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070, 0x19a4c116,
        0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
        0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7,
        0xc67178f2,
    ];

    let mut h: [u32; 8] = [
        0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab,
        0x5be0cd19,
    ];

    let bit_len = (input.len() as u64).wrapping_mul(8);
    let mut padded = Vec::with_capacity(input.len() + 72);
    padded.extend_from_slice(input);
    padded.push(0x80);
    while (padded.len() % 64) != 56 {
        padded.push(0x00);
    }
    padded.extend_from_slice(&bit_len.to_be_bytes());

    let mut offset = 0usize;
    while offset < padded.len() {
        let block = &padded[offset..offset + 64];
        let mut w = [0u32; 64];
        for i in 0..16 {
            let j = i * 4;
            w[i] = u32::from_be_bytes([block[j], block[j + 1], block[j + 2], block[j + 3]]);
        }
        for i in 16..64 {
            let s0 = w[i - 15].rotate_right(7) ^ w[i - 15].rotate_right(18) ^ (w[i - 15] >> 3);
            let s1 = w[i - 2].rotate_right(17) ^ w[i - 2].rotate_right(19) ^ (w[i - 2] >> 10);
            w[i] = w[i - 16]
                .wrapping_add(s0)
                .wrapping_add(w[i - 7])
                .wrapping_add(s1);
        }

        let mut a = h[0];
        let mut b = h[1];
        let mut c = h[2];
        let mut d = h[3];
        let mut e = h[4];
        let mut f = h[5];
        let mut g = h[6];
        let mut hh = h[7];

        for i in 0..64 {
            let s1 = e.rotate_right(6) ^ e.rotate_right(11) ^ e.rotate_right(25);
            let ch = (e & f) ^ ((!e) & g);
            let temp1 = hh
                .wrapping_add(s1)
                .wrapping_add(ch)
                .wrapping_add(K[i])
                .wrapping_add(w[i]);
            let s0 = a.rotate_right(2) ^ a.rotate_right(13) ^ a.rotate_right(22);
            let maj = (a & b) ^ (a & c) ^ (b & c);
            let temp2 = s0.wrapping_add(maj);

            hh = g;
            g = f;
            f = e;
            e = d.wrapping_add(temp1);
            d = c;
            c = b;
            b = a;
            a = temp1.wrapping_add(temp2);
        }

        h[0] = h[0].wrapping_add(a);
        h[1] = h[1].wrapping_add(b);
        h[2] = h[2].wrapping_add(c);
        h[3] = h[3].wrapping_add(d);
        h[4] = h[4].wrapping_add(e);
        h[5] = h[5].wrapping_add(f);
        h[6] = h[6].wrapping_add(g);
        h[7] = h[7].wrapping_add(hh);

        offset += 64;
    }

    let mut out = [0u8; 32];
    for (idx, word) in h.iter().enumerate() {
        let b = word.to_be_bytes();
        out[idx * 4..idx * 4 + 4].copy_from_slice(&b);
    }
    out
}

/// Hex-encoded lowercase SHA-256 digest.
pub fn sha256_hex(input: &[u8]) -> String {
    const HEX: &[u8; 16] = b"0123456789abcdef";
    let digest = sha256_bytes(input);
    let mut s = String::with_capacity(64);
    for b in digest {
        s.push(HEX[(b >> 4) as usize] as char);
        s.push(HEX[(b & 0x0f) as usize] as char);
    }
    s
}

/// Strict standard Base64 decoder (RFC 4648).
pub fn decode_base64(input: &str) -> Result<Vec<u8>, SaveCodecError> {
    let bytes = input.as_bytes();
    if bytes.len() % 4 != 0 {
        return Err(SaveCodecError::InvalidBase64);
    }
    let mut out = Vec::with_capacity((bytes.len() / 4) * 3);
    let mut i = 0usize;
    while i < bytes.len() {
        let mut vals = [0u8; 4];
        let mut pad = 0usize;
        for k in 0..4 {
            let c = bytes[i + k];
            if c == b'=' {
                pad += 1;
                vals[k] = 0;
            } else {
                if pad > 0 {
                    return Err(SaveCodecError::InvalidBase64);
                }
                vals[k] = match c {
                    b'A'..=b'Z' => c - b'A',
                    b'a'..=b'z' => c - b'a' + 26,
                    b'0'..=b'9' => c - b'0' + 52,
                    b'+' => 62,
                    b'/' => 63,
                    _ => return Err(SaveCodecError::InvalidBase64),
                };
            }
        }
        if pad > 2 || (pad > 0 && i + 4 < bytes.len()) {
            return Err(SaveCodecError::InvalidBase64);
        }
        let triple: u32 = ((u32::from(vals[0])) << 18)
            | ((u32::from(vals[1])) << 12)
            | ((u32::from(vals[2])) << 6)
            | (u32::from(vals[3]));
        out.push(((triple >> 16) & 0xff) as u8);
        if pad < 2 {
            out.push(((triple >> 8) & 0xff) as u8);
        }
        if pad == 0 {
            out.push((triple & 0xff) as u8);
        }
        i += 4;
    }
    Ok(out)
}

/// Standard Base64 encoder (RFC 4648).
pub fn encode_base64(input: &[u8]) -> String {
    const TABLE: &[u8; 64] = b"ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
    let mut out = String::with_capacity((input.len() + 2) / 3 * 4);
    let mut i = 0usize;
    while i < input.len() {
        let b0 = input[i];
        let b1 = if i + 1 < input.len() { input[i + 1] } else { 0 };
        let b2 = if i + 2 < input.len() { input[i + 2] } else { 0 };
        let triple = (u32::from(b0) << 16) | (u32::from(b1) << 8) | u32::from(b2);
        out.push(TABLE[((triple >> 18) & 0x3f) as usize] as char);
        out.push(TABLE[((triple >> 12) & 0x3f) as usize] as char);
        if i + 1 < input.len() {
            out.push(TABLE[((triple >> 6) & 0x3f) as usize] as char);
        } else {
            out.push('=');
        }
        if i + 2 < input.len() {
            out.push(TABLE[(triple & 0x3f) as usize] as char);
        } else {
            out.push('=');
        }
        i += 3;
    }
    out
}

/// Recursively canonicalizes JSON object keys in deterministic lexicographical order.
pub fn canonicalize_json(value: &Value) -> Value {
    match value {
        Value::Object(map) => {
            let mut sorted: BTreeMap<String, Value> = BTreeMap::new();
            for (k, v) in map {
                sorted.insert(k.clone(), canonicalize_json(v));
            }
            let mut out = Map::new();
            for (k, v) in sorted {
                out.insert(k, v);
            }
            Value::Object(out)
        }
        Value::Array(items) => Value::Array(items.iter().map(canonicalize_json).collect()),
        other => other.clone(),
    }
}

/// Decodes an original legacy save envelope (`CCSV1`, `CCSV2`, or `SEED3`) from raw bytes,
/// verifying magic, encoding, byte length, and SHA-256 payload digest.
pub fn decode_original(bytes: &[u8]) -> Result<LegacySaveDocument, SaveCodecError> {
    if bytes.is_empty() {
        return Err(SaveCodecError::TruncatedInput);
    }

    let raw_envelope_bytes = bytes.to_vec();
    let trimmed = if bytes.starts_with(&[0xEF, 0xBB, 0xBF]) {
        &bytes[3..]
    } else {
        bytes
    };

    let text = std::str::from_utf8(trimmed).map_err(|_| SaveCodecError::InvalidUtf8)?;
    let env_val: Value =
        serde_json::from_str(text).map_err(|e| SaveCodecError::InvalidJson(e.to_string()))?;
    let obj = env_val
        .as_object()
        .ok_or(SaveCodecError::MissingField("envelope_object"))?;

    let magic = obj
        .get("magic")
        .and_then(Value::as_str)
        .ok_or(SaveCodecError::MissingField("magic"))?
        .to_string();
    let format_str = obj
        .get("format")
        .and_then(Value::as_str)
        .ok_or(SaveCodecError::MissingField("format"))?;
    let format = LegacyFormat::from_magic_and_format(&magic, format_str)?;

    let schema_version = obj
        .get("schemaVersion")
        .and_then(Value::as_u64)
        .and_then(|v| u32::try_from(v).ok())
        .ok_or(SaveCodecError::MissingField("schemaVersion"))?;
    let encoding = obj
        .get("encoding")
        .and_then(Value::as_str)
        .ok_or(SaveCodecError::MissingField("encoding"))?
        .to_string();
    let payload_size_bytes = obj
        .get("payloadSizeBytes")
        .and_then(Value::as_u64)
        .and_then(|v| usize::try_from(v).ok())
        .ok_or(SaveCodecError::MissingField("payloadSizeBytes"))?;
    let payload_sha256 = obj
        .get("payloadSha256")
        .and_then(Value::as_str)
        .ok_or(SaveCodecError::MissingField("payloadSha256"))?
        .to_string();
    let redacted = obj
        .get("redacted")
        .and_then(Value::as_bool)
        .unwrap_or(false);
    let payload_encoded = obj
        .get("payloadEncoded")
        .and_then(Value::as_str)
        .ok_or(SaveCodecError::MissingField("payloadEncoded"))?;

    let payload_raw_bytes = match encoding.as_str() {
        "utf8" => payload_encoded.as_bytes().to_vec(),
        "base64" => decode_base64(payload_encoded)?,
        other => return Err(SaveCodecError::UnsupportedEncoding(other.to_string())),
    };

    if payload_raw_bytes.len() != payload_size_bytes {
        return Err(SaveCodecError::PayloadLengthMismatch {
            expected: payload_size_bytes,
            actual: payload_raw_bytes.len(),
        });
    }

    let actual_sha = sha256_hex(&payload_raw_bytes);
    if actual_sha != payload_sha256 {
        return Err(SaveCodecError::Sha256Mismatch {
            expected: payload_sha256,
            actual: actual_sha,
        });
    }

    let payload_text =
        std::str::from_utf8(&payload_raw_bytes).map_err(|_| SaveCodecError::InvalidUtf8)?;
    let payload: Value = serde_json::from_str(payload_text)
        .map_err(|e| SaveCodecError::InvalidJson(e.to_string()))?;

    Ok(LegacySaveDocument {
        magic,
        format,
        schema_version,
        encoding,
        payload_size_bytes,
        payload_sha256,
        redacted,
        payload,
        payload_raw_bytes,
        raw_envelope_bytes,
    })
}

/// Encodes a `LegacySaveDocument` back to exact canonical legacy bytes.
/// When `raw_envelope_bytes` is populated from `decode_original`, returns those exact frozen bytes;
/// otherwise reconstructs the deterministic canonical envelope JSON with matching SHA-256 and length.
pub fn encode_legacy_exact(doc: &LegacySaveDocument) -> Result<Vec<u8>, SaveCodecError> {
    if !doc.raw_envelope_bytes.is_empty() {
        return Ok(doc.raw_envelope_bytes.clone());
    }

    let canonical_payload = canonicalize_json(&doc.payload);
    let payload_bytes = serde_json::to_vec(&canonical_payload)
        .map_err(|e| SaveCodecError::SerializeError(e.to_string()))?;
    let payload_sha = sha256_hex(&payload_bytes);
    let payload_encoded = match doc.encoding.as_str() {
        "utf8" => String::from_utf8(payload_bytes.clone()).map_err(|_| SaveCodecError::InvalidUtf8)?,
        "base64" => encode_base64(&payload_bytes),
        other => return Err(SaveCodecError::UnsupportedEncoding(other.to_string())),
    };

    let format_str = match doc.format {
        LegacyFormat::V1WebJson => "v1_web_json",
        LegacyFormat::V2CompactJson => "v2_compact_json",
        LegacyFormat::V3SeedEnvelope => "v3_seed_envelope",
    };

    let mut env = Map::new();
    env.insert("encoding".to_string(), Value::String(doc.encoding.clone()));
    env.insert("format".to_string(), Value::String(format_str.to_string()));
    env.insert("magic".to_string(), Value::String(doc.magic.clone()));
    env.insert("payloadEncoded".to_string(), Value::String(payload_encoded));
    env.insert("payloadSha256".to_string(), Value::String(payload_sha));
    env.insert(
        "payloadSizeBytes".to_string(),
        Value::from(payload_bytes.len() as u64),
    );
    env.insert("redacted".to_string(), Value::Bool(doc.redacted));
    env.insert(
        "schemaVersion".to_string(),
        Value::from(u64::from(doc.schema_version)),
    );

    serde_json::to_vec(&Value::Object(env))
        .map_err(|e| SaveCodecError::SerializeError(e.to_string()))
}

/// Encodes a `NativeSaveDocument` into framed `SEED4` binary bytes with FNV-1a and SHA-256 headers.
pub fn encode_native(doc: &NativeSaveDocument) -> Result<Vec<u8>, SaveCodecError> {
    if doc.schema_version != NATIVE_SCHEMA_VERSION {
        return Err(SaveCodecError::UnsupportedNativeVersion(doc.schema_version));
    }

    let raw_val =
        serde_json::to_value(doc).map_err(|e| SaveCodecError::SerializeError(e.to_string()))?;
    let canonical = canonicalize_json(&raw_val);
    let payload = serde_json::to_vec(&canonical)
        .map_err(|e| SaveCodecError::SerializeError(e.to_string()))?;

    let payload_len =
        u32::try_from(payload.len()).map_err(|_| SaveCodecError::TruncatedInput)?;
    let fnv = fnv1a_64(&payload);
    let sha = sha256_bytes(&payload);

    let mut out = Vec::with_capacity(NATIVE_HEADER_BYTES + payload.len());
    out.extend_from_slice(NATIVE_MAGIC);
    out.extend_from_slice(&doc.schema_version.to_be_bytes());
    out.extend_from_slice(&payload_len.to_be_bytes());
    out.extend_from_slice(&fnv.to_be_bytes());
    out.extend_from_slice(&sha);
    out.extend_from_slice(&payload);
    Ok(out)
}

/// Decodes and validates framed `SEED4` native bytes, rejecting bad magic, wrong version,
/// truncated payloads, or FNV-1a / SHA-256 mismatches.
pub fn decode_native(bytes: &[u8]) -> Result<NativeSaveDocument, SaveCodecError> {
    if bytes.len() < NATIVE_HEADER_BYTES {
        return Err(SaveCodecError::TruncatedInput);
    }

    if &bytes[0..5] != NATIVE_MAGIC {
        let found = String::from_utf8_lossy(&bytes[0..5]).to_string();
        return Err(SaveCodecError::UnknownMagic(found));
    }

    let version = u32::from_be_bytes([bytes[5], bytes[6], bytes[7], bytes[8]]);
    if version != NATIVE_SCHEMA_VERSION {
        return Err(SaveCodecError::UnsupportedNativeVersion(version));
    }

    let payload_len = u32::from_be_bytes([bytes[9], bytes[10], bytes[11], bytes[12]]) as usize;
    let expected_fnv = u64::from_be_bytes([
        bytes[13], bytes[14], bytes[15], bytes[16], bytes[17], bytes[18], bytes[19], bytes[20],
    ]);
    let expected_sha = &bytes[21..53];

    let payload = &bytes[53..];
    if payload.len() != payload_len {
        return Err(SaveCodecError::PayloadLengthMismatch {
            expected: payload_len,
            actual: payload.len(),
        });
    }

    let actual_fnv = fnv1a_64(payload);
    if actual_fnv != expected_fnv {
        return Err(SaveCodecError::Fnv1aMismatch {
            expected: expected_fnv,
            actual: actual_fnv,
        });
    }

    let actual_sha = sha256_bytes(payload);
    if actual_sha.as_slice() != expected_sha {
        return Err(SaveCodecError::Sha256Mismatch {
            expected: bytes_to_hex(expected_sha),
            actual: bytes_to_hex(&actual_sha),
        });
    }

    let doc: NativeSaveDocument = serde_json::from_slice(payload)
        .map_err(|e| SaveCodecError::InvalidJson(e.to_string()))?;
    if doc.schema_version != version {
        return Err(SaveCodecError::UnsupportedNativeVersion(doc.schema_version));
    }
    Ok(doc)
}

fn bytes_to_hex(bytes: &[u8]) -> String {
    const HEX: &[u8; 16] = b"0123456789abcdef";
    let mut s = String::with_capacity(bytes.len() * 2);
    for &b in bytes {
        s.push(HEX[(b >> 4) as usize] as char);
        s.push(HEX[(b & 0x0f) as usize] as char);
    }
    s
}
