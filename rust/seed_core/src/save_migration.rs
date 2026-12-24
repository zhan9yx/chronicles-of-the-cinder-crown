//! Step-by-step deterministic save schema migration (`v1 -> v2 -> v3 -> native v4`)
//! for M4 Wave 4 Seat 411A (`save_migration`).
//!
//! Guarantees:
//! - Operates strictly on a read-only clone/view of `LegacySaveDocument`.
//! - Separates legacy dual slices into `passport` and `world_instance`.
//! - Preserves unknown `extensions` and top-level unknown fields verbatim.
//! - Rejects downgrades, unsupported target versions, and unknown required modules.
//! - Quarantines unknown legacy IDs via `LegacyIdMap` without fabricating or dropping data.

use crate::legacy_ids::{IdDomain, IdLookupOutcome, LegacyIdMap, QuarantinedId};
use crate::save_codec::{
    canonicalize_json, decode_desktop_quicksave, encode_native, fnv1a_64, sha256_hex,
    LegacySaveDocument, NativeSaveDocument, SaveCodecError, SaveContinuity, NATIVE_SCHEMA_VERSION,
};
use crate::world_delta::CatalogContinuity;
use serde::{Deserialize, Serialize};
use serde_json::{Map, Value};
use std::collections::BTreeMap;
use thiserror::Error;

/// Supported built-in module names when checking `requiredModules` in incoming saves.
const SUPPORTED_REQUIRED_MODULES: &[&str] = &[
    "core",
    "passport",
    "world",
    "wardrobe",
    "maritime",
    "leased_premises",
    "appearance",
    "combat",
    "economy",
    "fluid",
    "quests",
    "society",
    "world_delta",
];

/// Audit record for one sequential migration step (`vN -> vN+1`).
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct MigrationStepRecord {
    pub from_version: u32,
    pub to_version: u32,
    pub rule_id: String,
    pub notes: String,
}

/// Output candidate produced by `migrate(...)` before atomic slot activation.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct MigrationCandidate {
    pub source_schema_version: u32,
    pub source_stage: u32,
    pub target_version: u32,
    pub document: NativeSaveDocument,
    pub steps: Vec<MigrationStepRecord>,
    pub quarantined_ids: Vec<QuarantinedId>,
    pub preserved_unknown_keys: Vec<String>,
    pub digest_sha256: String,
    pub digest_fnv1a: u64,
}

/// Errors returned when a save migration cannot proceed safely.
#[derive(Debug, Error, Clone, PartialEq, Eq)]
pub enum SaveMigrationError {
    #[error("downgrade forbidden: cannot migrate from stage {from} to {to}")]
    DowngradeForbidden { from: u32, to: u32 },
    #[error("unsupported target migration version: {0} (supported: 1..=4)")]
    UnsupportedTargetVersion(u32),
    #[error("unsupported source logical stage: {0}")]
    UnsupportedSourceStage(u32),
    #[error("missing required module declared by save: {0}")]
    MissingRequiredModule(String),
    #[error("payload must be a JSON object")]
    InvalidPayloadShape,
    #[error("requiredModules must contain only module identifiers")]
    InvalidRequiredModules,
    #[error("codec error during migration digest: {0}")]
    Codec(#[from] SaveCodecError),
}

/// Desktop releases v0.5, v0.6 and v0.7 share the same signed quicksave envelope.
/// Keep the release-specific gameplay fields intact when mapping it to SEED4.
pub fn migrate_desktop(
    bytes: &[u8],
    id_map: &LegacyIdMap,
    legacy_payloads: impl FnOnce(&Map<String, Value>) -> Vec<Vec<u8>>,
) -> Result<MigrationCandidate, SaveMigrationError> {
    let mut body = decode_desktop_quicksave(bytes, legacy_payloads)?;
    let original = std::str::from_utf8(bytes).map_err(|_| SaveCodecError::InvalidUtf8)?;
    let world_seed = body
        .get("world_seed")
        .and_then(Value::as_u64)
        .filter(|seed| *seed > 0)
        .ok_or(SaveCodecError::MissingField("world_seed"))?;
    let source_schema_version = if body["schema_version"] == 1 { 1 } else { 2 };
    let source_sha256 = body["payload_sha256"]
        .as_str()
        .unwrap_or_default()
        .to_owned();
    let mut passport = BTreeMap::new();
    for key in [
        "player",
        "selected_character_id",
        "inventory",
        "wardrobe_sync_state",
        "character_v2_state",
    ] {
        if let Some(value) = body.remove(key) {
            passport.insert(key.to_owned(), value);
        }
    }
    let mut doc = NativeSaveDocument {
        schema_version: NATIVE_SCHEMA_VERSION,
        save_id: format!("desktop_{world_seed:016x}"),
        source_schema_version,
        source_magic: "desktop_quicksave".into(),
        source_sha256,
        passport,
        world_instance: body.into_iter().collect(),
        extensions: BTreeMap::new(),
        unknown_fields: BTreeMap::from([(
            "desktop_quicksave_json".into(),
            Value::String(original.to_owned()),
        )]),
    };
    let mut quarantined_ids = Vec::new();
    remap_world_ids(&mut doc.world_instance, id_map, &mut quarantined_ids);
    remap_passport_ids(&mut doc.passport, id_map, &mut quarantined_ids);
    let catalog = take_source_catalog(&doc.world_instance)?;
    doc.set_continuity(SaveContinuity {
        world_seed,
        catalog,
    })?;
    let encoded = encode_native(&doc)?;
    Ok(MigrationCandidate {
        source_schema_version,
        source_stage: 3,
        target_version: NATIVE_SCHEMA_VERSION,
        document: doc,
        steps: vec![MigrationStepRecord {
            from_version: 3,
            to_version: NATIVE_SCHEMA_VERSION,
            rule_id: "desktop_quicksave_to_native_v4".into(),
            notes: "Verified desktop digest and split identity, inventory and world state".into(),
        }],
        quarantined_ids,
        preserved_unknown_keys: Vec::new(),
        digest_sha256: sha256_hex(&encoded),
        digest_fnv1a: fnv1a_64(&encoded),
    })
}

fn take_source_catalog(
    fields: &BTreeMap<String, Value>,
) -> Result<CatalogContinuity, SaveCodecError> {
    let generation_keys = ["catalog_generation", "catalogGeneration", "catalogGen"];
    let slot_keys = ["pinned_slots", "pinnedSlots", "slotBindings"];
    let read_unique = |keys: &[&str]| -> Result<Option<&Value>, SaveCodecError> {
        let mut values = keys.iter().filter_map(|key| fields.get(*key));
        let first = values.next();
        if values.any(|value| Some(value) != first) {
            return Err(SaveCodecError::InvalidState(
                "conflicting catalog fields".into(),
            ));
        }
        Ok(first)
    };
    let generation = read_unique(&generation_keys)?
        .cloned()
        .unwrap_or(Value::from(0));
    let pins = read_unique(&slot_keys)?
        .cloned()
        .unwrap_or(Value::Array(Vec::new()));
    serde_json::from_value(
        serde_json::json!({"catalog_generation": generation, "pinned_slots": pins}),
    )
    .map_err(|err| SaveCodecError::InvalidState(err.to_string()))
}

/// Runs deterministic step-by-step migration from `from` up to `to_version` (1..=4).
pub fn migrate(
    from: &LegacySaveDocument,
    to_version: u32,
    id_map: &LegacyIdMap,
) -> Result<MigrationCandidate, SaveMigrationError> {
    if to_version == 0 || to_version > NATIVE_SCHEMA_VERSION {
        return Err(SaveMigrationError::UnsupportedTargetVersion(to_version));
    }

    let start_stage = from.format.logical_stage();
    if start_stage == 0 || start_stage > 3 {
        return Err(SaveMigrationError::UnsupportedSourceStage(start_stage));
    }
    if to_version < start_stage {
        return Err(SaveMigrationError::DowngradeForbidden {
            from: start_stage,
            to: to_version,
        });
    }

    let root_obj = from
        .payload
        .as_object()
        .ok_or(SaveMigrationError::InvalidPayloadShape)?;

    // Reject unknown required modules before touching world state.
    if let Some(reqs) = root_obj.get("requiredModules") {
        let reqs = reqs
            .as_array()
            .ok_or(SaveMigrationError::InvalidRequiredModules)?;
        for req in reqs {
            let name = req
                .as_str()
                .ok_or(SaveMigrationError::InvalidRequiredModules)?;
            if !SUPPORTED_REQUIRED_MODULES.contains(&name) {
                return Err(SaveMigrationError::MissingRequiredModule(name.to_string()));
            }
        }
    }

    let mut working = canonicalize_json(&from.payload);
    let mut steps: Vec<MigrationStepRecord> = Vec::new();
    let mut current = start_stage;

    while current < to_version {
        let next = current + 1;
        match (current, next) {
            (1, 2) => {
                working = step_v1_to_v2(&working)?;
                steps.push(MigrationStepRecord {
                    from_version: 1,
                    to_version: 2,
                    rule_id: "v1_web_to_v2_compact".to_string(),
                    notes: "Normalized v1 character/inventory/world preserving falsy zero values and extensions".to_string(),
                });
            }
            (2, 3) => {
                working = step_v2_to_v3(&working)?;
                steps.push(MigrationStepRecord {
                    from_version: 2,
                    to_version: 3,
                    rule_id: "v2_compact_to_v3_dual_slice".to_string(),
                    notes: "Split character/systems into passport and worldInstance dual slices".to_string(),
                });
            }
            (3, 4) => {
                steps.push(MigrationStepRecord {
                    from_version: 3,
                    to_version: 4,
                    rule_id: "v3_dual_slice_to_native_v4".to_string(),
                    notes: "Remapped legacy IDs via LegacyIdMap and sealed canonical SEED4 native document".to_string(),
                });
            }
            _ => {
                return Err(SaveMigrationError::UnsupportedTargetVersion(next));
            }
        }
        current = next;
    }

    let mut quarantined_ids: Vec<QuarantinedId> = Vec::new();
    let (doc, preserved_unknown_keys) =
        build_native_document(from, &working, to_version, id_map, &mut quarantined_ids)?;

    // Compute deterministic candidate digest over canonical serialized representation.
    let digest_bytes = if doc.schema_version == NATIVE_SCHEMA_VERSION {
        encode_native(&doc)?
    } else {
        let val = serde_json::to_value(&doc)
            .map_err(|e| SaveCodecError::SerializeError(e.to_string()))?;
        serde_json::to_vec(&canonicalize_json(&val))
            .map_err(|e| SaveCodecError::SerializeError(e.to_string()))?
    };

    let digest_sha256 = sha256_hex(&digest_bytes);
    let digest_fnv1a = fnv1a_64(&digest_bytes);

    Ok(MigrationCandidate {
        source_schema_version: from.schema_version,
        source_stage: start_stage,
        target_version: to_version,
        document: doc,
        steps,
        quarantined_ids,
        preserved_unknown_keys,
        digest_sha256,
        digest_fnv1a,
    })
}

fn step_v1_to_v2(input: &Value) -> Result<Value, SaveMigrationError> {
    let mut obj = input
        .as_object()
        .ok_or(SaveMigrationError::InvalidPayloadShape)?
        .clone();

    // Ensure systems container exists for v2 while keeping v1 character/inventory/world intact.
    if !obj.contains_key("systems") {
        obj.insert("systems".to_string(), Value::Object(Map::new()));
    }
    obj.insert("migratedStage".to_string(), Value::from(2u64));
    Ok(canonicalize_json(&Value::Object(obj)))
}

fn step_v2_to_v3(input: &Value) -> Result<Value, SaveMigrationError> {
    let obj = input
        .as_object()
        .ok_or(SaveMigrationError::InvalidPayloadShape)?;

    let mut out = Map::new();
    if let Some(save_id) = obj.get("saveId") {
        out.insert("saveId".to_string(), save_id.clone());
    }
    out.insert("schemaVersion".to_string(), Value::from(20u64));

    // Build passport slice from character + inventory + wardrobe
    let mut passport = Map::new();
    if let Some(character) = obj.get("character") {
        passport.insert("character".to_string(), character.clone());
    }
    if let Some(inventory) = obj.get("inventory") {
        passport.insert("inventory".to_string(), inventory.clone());
    }
    if let Some(systems) = obj.get("systems").and_then(Value::as_object) {
        if let Some(wardrobe) = systems.get("wardrobe") {
            passport.insert("wardrobe".to_string(), wardrobe.clone());
        }
    }
    out.insert("passport".to_string(), Value::Object(passport));

    // Build worldInstance slice from world + maritime + leasedPremises
    let mut world_instance = Map::new();
    if let Some(world) = obj.get("world").and_then(Value::as_object) {
        for (k, v) in world {
            if k == "mapId" {
                world_instance.insert("regionId".to_string(), v.clone());
            } else {
                world_instance.insert(k.clone(), v.clone());
            }
        }
    }
    if let Some(systems) = obj.get("systems").and_then(Value::as_object) {
        for (key, value) in systems {
            if key != "wardrobe" {
                world_instance
                    .entry(key.clone())
                    .or_insert_with(|| value.clone());
            }
        }
    }
    out.insert("worldInstance".to_string(), Value::Object(world_instance));

    // Preserve extensions and unknown top-level fields
    if let Some(ext) = obj.get("extensions") {
        out.insert("extensions".to_string(), ext.clone());
    }
    for (k, v) in obj {
        if !matches!(
            k.as_str(),
            "saveId"
                | "schemaVersion"
                | "character"
                | "inventory"
                | "world"
                | "systems"
                | "extensions"
                | "migratedStage"
        ) {
            out.insert(k.clone(), v.clone());
        }
    }

    Ok(canonicalize_json(&Value::Object(out)))
}

fn build_native_document(
    from: &LegacySaveDocument,
    working: &Value,
    target_version: u32,
    id_map: &LegacyIdMap,
    quarantine: &mut Vec<QuarantinedId>,
) -> Result<(NativeSaveDocument, Vec<String>), SaveMigrationError> {
    let obj = working
        .as_object()
        .ok_or(SaveMigrationError::InvalidPayloadShape)?;

    let save_id = obj
        .get("saveId")
        .and_then(Value::as_str)
        .unwrap_or("unknown_save")
        .to_string();

    let mut passport: BTreeMap<String, Value> = BTreeMap::new();
    if let Some(p_obj) = obj.get("passport").and_then(Value::as_object) {
        for (k, v) in p_obj {
            passport.insert(k.clone(), canonicalize_json(v));
        }
    } else if let Some(ch) = obj.get("character") {
        passport.insert("character".to_string(), canonicalize_json(ch));
    }
    if let Some(inventory) = obj.get("inventory") {
        passport
            .entry("inventory".into())
            .or_insert_with(|| canonicalize_json(inventory));
    }

    let mut world_instance: BTreeMap<String, Value> = BTreeMap::new();
    if let Some(w_obj) = obj.get("worldInstance").and_then(Value::as_object) {
        for (k, v) in w_obj {
            world_instance.insert(k.clone(), canonicalize_json(v));
        }
    } else if let Some(w) = obj.get("world").and_then(Value::as_object) {
        for (k, v) in w {
            world_instance.insert(k.clone(), canonicalize_json(v));
        }
    }

    let mut extensions: BTreeMap<String, Value> = BTreeMap::new();
    if let Some(ext_obj) = obj.get("extensions").and_then(Value::as_object) {
        for (k, v) in ext_obj {
            extensions.insert(k.clone(), canonicalize_json(v));
        }
    }

    let mut unknown_fields: BTreeMap<String, Value> = BTreeMap::new();
    let mut preserved_unknown_keys: Vec<String> = Vec::new();
    for (k, v) in obj {
        if !matches!(
            k.as_str(),
            "saveId"
                | "schemaVersion"
                | "passport"
                | "worldInstance"
                | "extensions"
                | "character"
                | "inventory"
                | "world"
                | "systems"
                | "migratedStage"
        ) {
            unknown_fields.insert(k.clone(), canonicalize_json(v));
            preserved_unknown_keys.push(k.clone());
        }
    }
    // Preserve fields consumed by the split as well when a legacy save carries conflicting
    // representations or values outside the historical schema.
    if let Some(original) = from.payload.as_object() {
        for key in [
            "systems",
            "world",
            "extensions",
            "passport",
            "worldInstance",
        ] {
            if let Some(value) = original.get(key) {
                unknown_fields.insert(key.into(), canonicalize_json(value));
                preserved_unknown_keys.push(key.into());
            }
        }
    }
    preserved_unknown_keys.sort();

    // Perform canonical ID remapping when reaching native v4.
    if target_version == NATIVE_SCHEMA_VERSION {
        remap_world_ids(&mut world_instance, id_map, quarantine);
        remap_passport_ids(&mut passport, id_map, quarantine);
    }

    let mut doc = NativeSaveDocument {
        schema_version: target_version,
        save_id,
        source_schema_version: from.schema_version,
        source_magic: from.magic.clone(),
        source_sha256: from.payload_sha256.clone(),
        passport,
        world_instance,
        extensions,
        unknown_fields,
    };
    if target_version == NATIVE_SCHEMA_VERSION {
        let first_seed = ["world_seed", "worldSeed", "seed"]
            .iter()
            .find_map(|key| doc.world_instance.get(*key).or_else(|| obj.get(*key)));
        if let Some(world_seed) = first_seed {
            let world_seed = world_seed
                .as_u64()
                .ok_or_else(|| SaveCodecError::InvalidState("world_seed".into()))?;
            let mut fields: BTreeMap<_, _> = obj
                .iter()
                .map(|(key, value)| (key.clone(), value.clone()))
                .collect();
            fields.extend(doc.world_instance.clone());
            doc.set_continuity(SaveContinuity {
                world_seed,
                catalog: take_source_catalog(&fields)?,
            })?;
        }
    }
    Ok((doc, preserved_unknown_keys))
}

fn remap_single_field(
    map: &mut BTreeMap<String, Value>,
    key: &str,
    domain: IdDomain,
    id_map: &LegacyIdMap,
    quarantine: &mut Vec<QuarantinedId>,
) {
    if let Some(Value::String(raw_id)) = map.get(key).cloned() {
        match id_map.to_canonical(domain, &raw_id) {
            IdLookupOutcome::Mapped(canonical) => {
                map.insert(key.to_string(), Value::String(canonical));
            }
            IdLookupOutcome::Quarantined(diag) => {
                quarantine.push(diag);
            }
        }
    }
}

fn remap_nested_str_field(
    obj: &mut Map<String, Value>,
    key: &str,
    domain: IdDomain,
    id_map: &LegacyIdMap,
    quarantine: &mut Vec<QuarantinedId>,
) {
    if let Some(Value::String(raw_id)) = obj.get(key).cloned() {
        match id_map.to_canonical(domain, &raw_id) {
            IdLookupOutcome::Mapped(canonical) => {
                obj.insert(key.to_string(), Value::String(canonical));
            }
            IdLookupOutcome::Quarantined(diag) => {
                quarantine.push(diag);
            }
        }
    }
}

fn remap_world_ids(
    world_instance: &mut BTreeMap<String, Value>,
    id_map: &LegacyIdMap,
    quarantine: &mut Vec<QuarantinedId>,
) {
    remap_single_field(world_instance, "regionId", IdDomain::Zone, id_map, quarantine);
    remap_single_field(world_instance, "mapId", IdDomain::Zone, id_map, quarantine);
    remap_collection(
        world_instance.get_mut("quests"),
        IdDomain::Quest,
        &["id", "questId", "quest_id"],
        id_map,
        quarantine,
    );

    if let Some(Value::Object(mut maritime)) = world_instance.get("maritime").cloned() {
        remap_nested_str_field(&mut maritime, "islandId", IdDomain::Zone, id_map, quarantine);
        remap_nested_str_field(
            &mut maritime,
            "vesselClass",
            IdDomain::Item,
            id_map,
            quarantine,
        );
        world_instance.insert("maritime".to_string(), Value::Object(maritime));
    }

    if let Some(Value::Object(mut leased)) = world_instance.get("leasedPremises").cloned() {
        remap_nested_str_field(
            &mut leased,
            "premisesId",
            IdDomain::Zone,
            id_map,
            quarantine,
        );
        world_instance.insert("leasedPremises".to_string(), Value::Object(leased));
    }
}

fn remap_passport_ids(
    passport: &mut BTreeMap<String, Value>,
    id_map: &LegacyIdMap,
    quarantine: &mut Vec<QuarantinedId>,
) {
    remap_collection(
        passport.get_mut("inventory"),
        IdDomain::Item,
        &["id", "itemId", "item_id"],
        id_map,
        quarantine,
    );
    if let Some(Value::Array(items)) = passport.get_mut("companions") {
        remap_id_array(items, IdDomain::Companion, id_map, quarantine);
    }

    if let Some(Value::Object(mut wardrobe)) = passport.get("wardrobe").cloned() {
        remap_nested_str_field(
            &mut wardrobe,
            "equippedSlot",
            IdDomain::Item,
            id_map,
            quarantine,
        );
        if let Some(Value::Array(dyes)) = wardrobe.get_mut("dyes") {
            remap_id_array(dyes, IdDomain::Item, id_map, quarantine);
        }
        passport.insert("wardrobe".to_string(), Value::Object(wardrobe));
    }
}

fn remap_collection(
    value: Option<&mut Value>,
    domain: IdDomain,
    id_fields: &[&str],
    id_map: &LegacyIdMap,
    quarantine: &mut Vec<QuarantinedId>,
) {
    match value {
        Some(Value::Array(items)) => {
            remap_id_array(items, domain, id_map, quarantine);
            for item in items {
                if let Value::Object(fields) = item {
                    for field in id_fields {
                        remap_nested_str_field(fields, field, domain, id_map, quarantine);
                    }
                }
            }
        }
        Some(Value::Object(entries)) => {
            let keys: Vec<_> = entries.keys().cloned().collect();
            for key in keys {
                if let IdLookupOutcome::Mapped(canonical) = id_map.to_canonical(domain, &key) {
                    if canonical != key {
                        if entries.contains_key(&canonical) {
                            quarantine.push(QuarantinedId {
                                domain,
                                legacy_id: key,
                                reason: "canonical_id_collision".into(),
                            });
                        } else if let Some(value) = entries.remove(&key) {
                            entries.insert(canonical, value);
                        }
                    }
                }
            }
            for value in entries.values_mut() {
                if let Value::Object(fields) = value {
                    for field in id_fields {
                        remap_nested_str_field(fields, field, domain, id_map, quarantine);
                    }
                }
            }
        }
        _ => {}
    }
}

fn remap_id_array(
    items: &mut [Value],
    domain: IdDomain,
    id_map: &LegacyIdMap,
    quarantine: &mut Vec<QuarantinedId>,
) {
    for item in items {
        if let Some(id) = item.as_str() {
            match id_map.to_canonical(domain, id) {
                IdLookupOutcome::Mapped(canonical) => *item = Value::String(canonical),
                IdLookupOutcome::Quarantined(diag) => quarantine.push(diag),
            }
        }
    }
}
