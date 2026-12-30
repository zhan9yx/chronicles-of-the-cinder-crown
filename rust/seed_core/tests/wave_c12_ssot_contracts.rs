//! Wave C12-D SSOT cross-engine contract tests for major data tables expanded
//! across Waves C3-C11 plus inland/intertidal habitat regression guards.

use std::collections::{BTreeMap, BTreeSet};
use std::fs;
use std::path::PathBuf;

use seed_core::relief::habitat::{
    COASTAL_CANOPY_MIN_ELEVATION_M, COASTAL_LANDFORM_MAX_ELEVATION_M, HabitatSubBiome,
    is_coastal_excluded_intertidal_tree, is_coastal_landform_admitted, is_coastal_only_landform,
    resolve_habitat_sub_biome, sample_habitat,
};
use seed_core::relief::{
    BoundaryMode, HabitatLayer, HabitatZoneSpec, LithologyId, MacroField, MacroSample, Q,
    ReliefMaterialId, ReliefSitePlan, RoadGraphPlan, SolidSpan, SpanFlags, SurfaceHit,
    SurfaceQuery, V05_GENERATOR_VERSION, V05_SITE_PLAN_VERSION, meters_to_q,
};
use seed_core::settlements::catalog;
use seed_core::world_gen::atlas;
use serde_json::Value;

const REQUIRED_SNAP_FAMILIES: &[&str] = &[
    "bridge",
    "arcade",
    "wall_aqueduct",
    "stair_terrace",
    "quay_pier",
    "rural_barrier",
];

const REQUIRED_SNAP_CULTURES: &[&str] = &[
    "greyharbor",
    "frostgate",
    "ironvein",
    "dawncrest",
    "whitebirch",
    "neutral",
];

const REQUIRED_SNAP_PROFILES: &[&str] = &[
    "brg_road_6m",
    "brg_foot_4m",
    "arc_street_4m",
    "arc_civic_6m",
    "wal_town_6m",
    "wal_capital_8m",
    "aqd_arch_8m",
    "str_civic_4m",
    "quy_stone_6m",
    "fnc_rural_4m",
];

const REQUIRED_STAT_PROFILE_KEYS: &[&str] = &[
    "stat_profile_id",
    "role_id",
    "progression_contract",
    "archetype_key",
    "rank_tier",
    "primary_attribute_tags",
    "attribute_bias_tags",
    "combat_readiness",
    "scaling_hook",
    "ecology_alert_tier",
    "social_disposition",
];

const V7_PRESET_BUCKETS: &[&str] = &[
    "hair_presets",
    "face_presets",
    "child_garments",
    "elder_garments",
    "common_traveler_wearables",
];

const NON_HUMAN_HOSTILE_FACTIONS: &[&str] = &[
    "goblin_warren_camp",
    "orc_warband_fort",
    "kobold_mine_burrow",
    "lizardfolk_marsh_camp",
    "spider_webbed_hollow",
    "undead_crypt_barrow",
    "wild_beast_den",
    "ancient_ruin_outpost",
];

fn repo_root() -> PathBuf {
    PathBuf::from(env!("CARGO_MANIFEST_DIR")).join("../..")
}

fn read_mirror_and_parse(canonical_rel: &str, mirror_rel: &str) -> Value {
    let root = repo_root();
    let canonical_bytes = fs::read(root.join(canonical_rel))
        .unwrap_or_else(|e| panic!("read {canonical_rel}: {e}"));
    let mirror_bytes =
        fs::read(root.join(mirror_rel)).unwrap_or_else(|e| panic!("read {mirror_rel}: {e}"));
    assert_eq!(
        canonical_bytes, mirror_bytes,
        "SSOT mirror drift between {canonical_rel} and {mirror_rel}"
    );
    serde_json::from_slice(&canonical_bytes)
        .unwrap_or_else(|e| panic!("parse {canonical_rel}: {e}"))
}

fn read_json(rel: &str) -> Value {
    let raw = fs::read_to_string(repo_root().join(rel))
        .unwrap_or_else(|e| panic!("read {rel}: {e}"));
    serde_json::from_str(&raw).unwrap_or_else(|e| panic!("parse {rel}: {e}"))
}

fn as_finite_f64(value: &Value, ctx: &str) -> f64 {
    let n = value
        .as_f64()
        .unwrap_or_else(|| panic!("{ctx}: expected finite JSON number, got {value}"));
    assert!(n.is_finite(), "{ctx}: non-finite number {n}");
    n
}

fn assert_vec3_finite(value: &Value, ctx: &str, require_positive: bool) {
    let arr = value
        .as_array()
        .unwrap_or_else(|| panic!("{ctx}: expected 3-element array, got {value}"));
    assert_eq!(arr.len(), 3, "{ctx}: expected length 3, got {}", arr.len());
    for (idx, elem) in arr.iter().enumerate() {
        let n = as_finite_f64(elem, &format!("{ctx}[{idx}]"));
        if require_positive {
            assert!(n > 0.0, "{ctx}[{idx}]: expected > 0.0, got {n}");
        }
    }
}

fn is_disallowed_emoji(ch: char) -> bool {
    let cp = ch as u32;
    (0x1F000..=0x1FAFF).contains(&cp)
        || (0x2600..=0x26FF).contains(&cp)
        || (0x2700..=0x27BF).contains(&cp)
        || (0x2300..=0x23FF).contains(&cp)
        || (0x2B00..=0x2BFF).contains(&cp)
        || cp == 0xFE0F
        || cp == 0x200D
}

fn assert_text_hygiene(text: &str, ctx: &str) {
    assert!(
        !text.contains(" \u{00b7} "),
        "{ctx}: forbidden spaced middot found in {text:?}"
    );
    for ch in text.chars() {
        assert!(
            !is_disallowed_emoji(ch),
            "{ctx}: forbidden Unicode emoji U+{:04X} found in {text:?}",
            ch as u32
        );
    }
}

fn scan_json_strings_hygiene(value: &Value, path: &str) {
    match value {
        Value::String(s) => assert_text_hygiene(s, path),
        Value::Array(arr) => {
            for (idx, item) in arr.iter().enumerate() {
                scan_json_strings_hygiene(item, &format!("{path}[{idx}]"));
            }
        }
        Value::Object(map) => {
            for (k, v) in map {
                scan_json_strings_hygiene(v, &format!("{path}.{k}"));
            }
        }
        _ => {}
    }
}

fn is_ascii_token_part(s: &str, allow_digit_start: bool) -> bool {
    let mut chars = s.chars();
    let Some(first) = chars.next() else {
        return false;
    };
    let valid_first = first.is_ascii_lowercase() || (allow_digit_start && first.is_ascii_digit());
    if !valid_first {
        return false;
    }
    chars.all(|c| c.is_ascii_lowercase() || c.is_ascii_digit() || c == '_')
}

#[test]
fn modular_snap_kits_ssot_contract_and_mirror_parity() {
    let doc = read_mirror_and_parse(
        "data/worldgen/modular_snap_kits.v1.json",
        "godot/data/worldgen/modular_snap_kits.v1.json",
    );
    let pool_doc = read_json("godot/data/world_asset_pool_v1.json");
    let pool_ids: BTreeSet<&str> = pool_doc["entries"]
        .as_array()
        .expect("world_asset_pool_v1 entries array")
        .iter()
        .map(|row| row["assetId"].as_str().expect("pool entry assetId"))
        .collect();
    assert!(!pool_ids.is_empty(), "world_asset_pool_v1 must not be empty");

    assert_eq!(doc["schema_version"].as_str(), Some("modular_snap_kits_v1"));

    let kits = doc["kits"].as_array().expect("kits array");
    let pieces = doc["pieces"].as_array().expect("pieces array");
    assert!(kits.len() >= 60, "expected >= 60 kits, got {}", kits.len());
    assert!(
        pieces.len() >= 294,
        "expected >= 294 pieces, got {}",
        pieces.len()
    );
    assert_eq!(
        doc["summary"]["kit_count"].as_u64(),
        Some(kits.len() as u64)
    );
    assert_eq!(
        doc["summary"]["piece_count"].as_u64(),
        Some(pieces.len() as u64)
    );

    let mut kit_ids = BTreeSet::new();
    let mut families_seen = BTreeSet::new();
    let mut cultures_seen = BTreeSet::new();
    let mut profiles_seen = BTreeSet::new();
    let mut family_culture_pairs = BTreeSet::new();
    let mut profile_culture_pairs = BTreeSet::new();
    let mut kit_catalog_refs_checked = 0usize;

    for kit in kits {
        let kit_id = kit["kitId"].as_str().expect("kit.kitId");
        assert!(!kit_id.is_empty(), "empty kitId");
        assert!(kit_ids.insert(kit_id), "duplicate kitId: {kit_id}");

        let family = kit["family"].as_str().expect("kit.family");
        let culture = kit["cultureId"].as_str().expect("kit.cultureId");
        let profile = kit["profileId"].as_str().expect("kit.profileId");
        let pitch = as_finite_f64(&kit["voxelPitchM"], &format!("{kit_id}.voxelPitchM"));
        assert!(pitch > 0.0, "{kit_id}.voxelPitchM must be positive");

        families_seen.insert(family);
        cultures_seen.insert(culture);
        profiles_seen.insert(profile);
        family_culture_pairs.insert((family, culture));
        profile_culture_pairs.insert((profile, culture));

        for ref_key in ["catalogPierId", "catalogFallbackPierId"] {
            if let Some(asset_id) = kit.get(ref_key).and_then(Value::as_str) {
                assert!(
                    pool_ids.contains(asset_id),
                    "{kit_id}.{ref_key} references missing pool asset '{asset_id}'"
                );
                kit_catalog_refs_checked += 1;
            }
        }
    }

    assert!(
        kit_catalog_refs_checked >= 24,
        "expected >= 24 kit-level catalog pier refs checked, got {kit_catalog_refs_checked}"
    );

    for &family in REQUIRED_SNAP_FAMILIES {
        assert!(families_seen.contains(family), "missing snap family {family}");
        for &culture in REQUIRED_SNAP_CULTURES {
            assert!(
                family_culture_pairs.contains(&(family, culture)),
                "missing family x culture coverage: {family} x {culture}"
            );
        }
    }

    let profile_defs = doc["profiles"].as_object().expect("profiles object");
    for &profile in REQUIRED_SNAP_PROFILES {
        assert!(
            profile_defs.contains_key(profile),
            "missing profile definition {profile}"
        );
        assert!(
            profiles_seen.contains(profile),
            "profile {profile} unused by kits"
        );
        for &culture in REQUIRED_SNAP_CULTURES {
            assert!(
                profile_culture_pairs.contains(&(profile, culture)),
                "missing profile x culture coverage: {profile} x {culture}"
            );
        }
    }

    // Parametric piece entryIds (mod_*) are defined inside modular_snap_kits.v1.json itself,
    // while catalogAssetId / catalogFallbackAssetId reference world_asset_pool_v1.json.
    let mut piece_ids = BTreeSet::new();
    let mut piece_catalog_refs_checked = 0usize;
    for piece in pieces {
        let entry_id = piece["entryId"].as_str().expect("piece.entryId");
        assert!(!entry_id.is_empty(), "empty piece entryId");
        assert!(piece_ids.insert(entry_id), "duplicate piece entryId: {entry_id}");
        assert_vec3_finite(&piece["boundsM"], &format!("{entry_id}.boundsM"), true);

        let mk = piece["modularKit"].as_object().expect("piece.modularKit");
        for dim_key in ["spanM", "widthM", "heightM", "voxelPitchM"] {
            let v = as_finite_f64(&mk[dim_key], &format!("{entry_id}.{dim_key}"));
            assert!(v > 0.0, "{entry_id}.{dim_key} must be > 0, got {v}");
        }
        for non_neg_key in ["deckY", "clearWidthM", "clearHeadroomM", "pierStepM"] {
            if let Some(val) = mk.get(non_neg_key).filter(|v| !v.is_null()) {
                let v = as_finite_f64(val, &format!("{entry_id}.{non_neg_key}"));
                assert!(v >= 0.0, "{entry_id}.{non_neg_key} must be >= 0, got {v}");
            }
        }
        if let Some(val) = mk.get("slopeDeltaYM").filter(|v| !v.is_null()) {
            let v = as_finite_f64(val, &format!("{entry_id}.slopeDeltaYM"));
            assert!(v.is_finite(), "{entry_id}.slopeDeltaYM must be finite");
        }

        let sockets = mk["snapSockets"]
            .as_array()
            .unwrap_or_else(|| panic!("{entry_id}: missing snapSockets array"));
        for sock in sockets {
            let sid = sock["id"].as_str().unwrap_or("unnamed");
            assert_vec3_finite(&sock["pos"], &format!("{entry_id}.{sid}.pos"), false);
            assert_vec3_finite(&sock["normal"], &format!("{entry_id}.{sid}.normal"), false);
            assert_vec3_finite(&sock["up"], &format!("{entry_id}.{sid}.up"), false);
            let s_deck = as_finite_f64(&sock["deckY"], &format!("{entry_id}.{sid}.deckY"));
            assert!(s_deck >= 0.0, "{entry_id}.{sid}.deckY must be >= 0");
            if let Some(embed) = sock.get("minEmbedM").filter(|v| !v.is_null()) {
                let e = as_finite_f64(embed, &format!("{entry_id}.{sid}.minEmbedM"));
                assert!(e >= 0.0, "{entry_id}.{sid}.minEmbedM must be >= 0");
            }
        }

        for ref_key in ["catalogAssetId", "catalogFallbackAssetId"] {
            if let Some(asset_id) = piece.get(ref_key).and_then(Value::as_str) {
                assert!(
                    pool_ids.contains(asset_id),
                    "{entry_id}.{ref_key} references missing pool asset '{asset_id}'"
                );
                piece_catalog_refs_checked += 1;
            }
        }
    }
    assert!(
        piece_catalog_refs_checked >= 24,
        "expected >= 24 piece-level catalog asset refs checked, got {piece_catalog_refs_checked}"
    );

    // Every kit role, canonical assembly step, and pier extender/foot reference must resolve.
    for kit in kits {
        let kit_id = kit["kitId"].as_str().unwrap();
        let roles = kit["roles"].as_object().expect("kit.roles object");
        for (role, target) in roles {
            let tid = target.as_str().expect("role piece id");
            assert!(
                piece_ids.contains(tid),
                "{kit_id}.roles.{role} references unknown piece '{tid}'"
            );
        }
        let assembly = kit["canonicalAssembly"]
            .as_array()
            .expect("kit.canonicalAssembly array");
        assert!(
            assembly.len() >= 3,
            "{kit_id}.canonicalAssembly too short: {}",
            assembly.len()
        );
        for step in assembly {
            let tid = step["entryId"].as_str().expect("assembly entryId");
            assert!(
                piece_ids.contains(tid),
                "{kit_id}.canonicalAssembly references unknown piece '{tid}'"
            );
            assert_vec3_finite(&step["pos"], &format!("{kit_id}.assembly.{tid}.pos"), false);
            as_finite_f64(&step["rotYDeg"], &format!("{kit_id}.assembly.{tid}.rotYDeg"));
        }
    }
    for piece in pieces {
        let entry_id = piece["entryId"].as_str().unwrap();
        let mk = &piece["modularKit"];
        for ref_key in ["pierExtenderId", "pierFootId"] {
            if let Some(tid) = mk.get(ref_key).and_then(Value::as_str) {
                assert!(
                    piece_ids.contains(tid),
                    "{entry_id}.{ref_key} references unknown piece '{tid}'"
                );
            }
        }
    }
}

#[test]
fn npc_demographic_rules_profiles_and_non_v7_demihuman_guard() {
    let doc = read_mirror_and_parse(
        "data/characters/npc_demographic_rules.v1.json",
        "godot/data/characters/npc_demographic_rules.v1.json",
    );

    let overlays = doc["profession_overlays"]
        .as_object()
        .expect("profession_overlays object");
    assert!(
        overlays.len() >= 25,
        "expected >= 25 profession_overlays, got {}",
        overlays.len()
    );
    let chancellor = overlays
        .get("chancellor")
        .expect("profession_overlays must contain chancellor");
    assert_eq!(
        chancellor["progression_contract"].as_str(),
        Some("SeedRpgProgressionV2")
    );
    assert_eq!(chancellor["pure_human_only"].as_bool(), Some(true));

    let stat_profiles = doc["stat_profiles"]
        .as_object()
        .expect("stat_profiles object");
    assert!(
        stat_profiles.len() >= 25,
        "expected >= 25 stat_profiles, got {}",
        stat_profiles.len()
    );
    for (id, profile) in stat_profiles {
        let obj = profile
            .as_object()
            .unwrap_or_else(|| panic!("stat_profiles.{id}: expected object"));
        assert_eq!(
            obj.get("progression_contract").and_then(Value::as_str),
            Some("SeedRpgProgressionV2"),
            "stat_profiles.{id} must declare SeedRpgProgressionV2"
        );
        for &req_key in REQUIRED_STAT_PROFILE_KEYS {
            assert!(
                obj.contains_key(req_key),
                "stat_profiles.{id} missing extensible contract key '{req_key}'"
            );
        }
        let scaling_hook = obj["scaling_hook"].as_str().expect("scaling_hook string");
        assert!(
            scaling_hook.contains("SeedRpgProgressionV2"),
            "stat_profiles.{id}.scaling_hook must reference SeedRpgProgressionV2"
        );
        // Guard against hardcoded final XP/level/skill-tree numeric tables.
        for (k, v) in obj {
            let low = k.to_ascii_lowercase();
            for banned in ["xp_table", "xp_curve", "level_curve", "skill_tree", "hp_base", "atk_base", "def_base"] {
                assert!(
                    !low.contains(banned),
                    "stat_profiles.{id} contains forbidden hardcoded progression key '{k}'"
                );
            }
            assert!(
                !v.is_number(),
                "stat_profiles.{id}.{k} must not hardcode numeric progression value {v}"
            );
        }
    }

    let hostile = doc["hostile_mob_profiles"]
        .as_object()
        .expect("hostile_mob_profiles object");
    assert_eq!(
        hostile.len(),
        9,
        "expected 9 hostile_mob_profiles, got {}",
        hostile.len()
    );
    for &faction_id in NON_HUMAN_HOSTILE_FACTIONS {
        let prof = hostile
            .get(faction_id)
            .unwrap_or_else(|| panic!("missing non-human hostile faction {faction_id}"));
        assert_eq!(
            prof["allow_v7_human_rig"].as_bool(),
            Some(false),
            "{faction_id} must forbid V7 human rig"
        );
        assert_eq!(
            prof["rig_domain"].as_str(),
            Some("creature_bespoke"),
            "{faction_id} must use creature_bespoke rig_domain"
        );
        let races = prof["allowed_races"]
            .as_array()
            .expect("hostile allowed_races array");
        assert!(
            races.is_empty(),
            "{faction_id} must not allow human/V7 races, got {races:?}"
        );
    }
    let bandit = hostile
        .get("bandit_hideout")
        .expect("missing bandit_hideout hostile faction");
    assert_eq!(bandit["allow_v7_human_rig"].as_bool(), Some(true));
    assert_eq!(bandit["rig_domain"].as_str(), Some("v7_human"));
    assert_eq!(
        bandit["allowed_races"].as_array().map(Vec::as_slice),
        Some(&[Value::String("human".to_owned())][..])
    );

    let v7 = doc["v7_pure_human_presets"]
        .as_object()
        .expect("v7_pure_human_presets object");
    let human_only = [Value::String("human".to_owned())];
    assert_eq!(
        v7["allowed_races"].as_array().map(Vec::as_slice),
        Some(&human_only[..]),
        "v7_pure_human_presets.allowed_races must strictly equal [\"human\"]"
    );

    let mut seen_preset_ids = BTreeSet::new();
    let mut total_presets = 0usize;
    for &bucket in V7_PRESET_BUCKETS {
        let items = v7[bucket]
            .as_array()
            .unwrap_or_else(|| panic!("missing V7 preset bucket {bucket}"));
        assert!(!items.is_empty(), "V7 preset bucket {bucket} is empty");
        for item in items {
            let pid = item["id"].as_str().expect("preset id");
            assert!(
                seen_preset_ids.insert(pid),
                "duplicate V7 preset id across buckets: {pid}"
            );
            assert_eq!(
                item["allowed_races"].as_array().map(Vec::as_slice),
                Some(&human_only[..]),
                "Demihuman Non-V7 Ban violation: preset {pid} in {bucket} must enforce allowed_races == [\"human\"]"
            );
            total_presets += 1;
        }
    }
    assert!(
        total_presets >= 147,
        "expected >= 147 pure-human V7 presets, got {total_presets}"
    );
    assert_eq!(
        v7["counts"]["total"].as_u64(),
        Some(total_presets as u64),
        "v7_pure_human_presets.counts.total mismatch"
    );
}

#[test]
fn vessel_recipes_ssot_contract_and_mirror_parity() {
    let recipes_doc = read_mirror_and_parse(
        "data/matter/vessel_recipes.v1.json",
        "godot/data/matter/vessel_recipes.v1.json",
    );
    let materials_doc = read_mirror_and_parse(
        "data/matter/matter_materials.v1.json",
        "godot/data/matter/matter_materials.v1.json",
    );

    assert_eq!(
        recipes_doc["schema_version"].as_str(),
        Some("vessel_recipes_v1")
    );
    let materials = materials_doc["materials"]
        .as_object()
        .expect("matter_materials.materials object");
    for (mat_id, mat) in materials {
        assert_eq!(
            mat["id"].as_str(),
            Some(mat_id.as_str()),
            "material key/id mismatch for {mat_id}"
        );
        let temp_c = as_finite_f64(&mat["default_temp_c"], &format!("material.{mat_id}.default_temp_c"));
        assert!(
            (-273.15..=2500.0).contains(&temp_c),
            "material.{mat_id}.default_temp_c out of physical range: {temp_c}"
        );
    }

    let recipes = recipes_doc["recipes"]
        .as_object()
        .expect("vessel_recipes.recipes object");
    assert!(
        recipes.len() >= 63,
        "expected >= 63 vessel recipes, got {}",
        recipes.len()
    );

    let mut unique_ids = BTreeSet::new();
    for (key, recipe) in recipes {
        let rid = recipe["id"].as_str().expect("recipe.id");
        assert_eq!(rid, key.as_str(), "recipe key/id mismatch for {key}");
        assert!(unique_ids.insert(rid), "duplicate recipe id: {rid}");

        let matter_id = recipe["matter_id"].as_str().expect("recipe.matter_id");
        assert!(
            materials.contains_key(matter_id),
            "recipe {rid} references unknown matter_id '{matter_id}'"
        );

        let fill_ratio = as_finite_f64(
            &recipe["default_fill_ratio"],
            &format!("recipe.{rid}.default_fill_ratio"),
        );
        assert!(
            (0.0..=1.0).contains(&fill_ratio),
            "recipe.{rid}.default_fill_ratio out of [0, 1]: {fill_ratio}"
        );

        let surface_strength = as_finite_f64(
            &recipe["surface_layer_strength"],
            &format!("recipe.{rid}.surface_layer_strength"),
        );
        assert!(
            (0.0..=1.0).contains(&surface_strength),
            "recipe.{rid}.surface_layer_strength out of [0, 1]: {surface_strength}"
        );

        let heap_bump = as_finite_f64(&recipe["heap_bump_m"], &format!("recipe.{rid}.heap_bump_m"));
        assert!(
            heap_bump >= 0.0,
            "recipe.{rid}.heap_bump_m must be >= 0, got {heap_bump}"
        );

        if let Some(temp_val) = recipe.get("temp_override_c").filter(|v| !v.is_null()) {
            let temp_c = as_finite_f64(temp_val, &format!("recipe.{rid}.temp_override_c"));
            assert!(
                (-273.15..=2500.0).contains(&temp_c),
                "recipe.{rid}.temp_override_c out of physical range: {temp_c}"
            );
        }

        if let Some(garnishes) = recipe.get("garnishes").and_then(Value::as_array) {
            for garnish in garnishes {
                let gid = garnish["id"].as_str().unwrap_or("unnamed");
                if let Some(sz) = garnish.get("size_m") {
                    assert_vec3_finite(sz, &format!("recipe.{rid}.garnish.{gid}.size_m"), true);
                }
                if let Some(density) = garnish.get("item_density_kg_m3") {
                    let d = as_finite_f64(
                        density,
                        &format!("recipe.{rid}.garnish.{gid}.item_density_kg_m3"),
                    );
                    assert!(d > 0.0, "recipe.{rid}.garnish.{gid} density must be > 0");
                }
            }
        }
    }
}

#[test]
fn canonical_naming_dictionary_hygiene_and_uniqueness() {
    let doc = read_json("data/asset_standards/canonical_naming.v1.json");
    scan_json_strings_hygiene(&doc, "canonical_naming");

    let dict = doc["displayNameDictionary"]
        .as_object()
        .expect("displayNameDictionary object");

    let mut tokens = BTreeSet::new();
    let mut total_entries = 0usize;
    let mut provisional_entries = 0usize;

    for (section_name, section_val) in dict {
        let Some(entries) = section_val.as_object() else {
            continue;
        };
        for (entry_key, entry_val) in entries {
            let Some(obj) = entry_val.as_object() else {
                continue;
            };
            let Some(token) = obj.get("token").and_then(Value::as_str) else {
                continue;
            };

            let mut parts = token.split('.');
            let domain = parts.next().unwrap_or("");
            let id = parts.next().unwrap_or("");
            assert!(
                parts.next().is_none()
                    && is_ascii_token_part(domain, false)
                    && is_ascii_token_part(id, true),
                "{section_name}.{entry_key}: invalid <domain>.<id> token '{token}'"
            );
            assert!(
                tokens.insert(token.to_owned()),
                "duplicate canonical naming token: '{token}'"
            );

            let zh = obj
                .get("zh")
                .and_then(Value::as_str)
                .unwrap_or("")
                .trim();
            let en = obj
                .get("en")
                .and_then(Value::as_str)
                .unwrap_or("")
                .trim();
            assert!(!zh.is_empty(), "token '{token}' has empty zh label");
            assert!(!en.is_empty(), "token '{token}' has empty en label");
            assert_text_hygiene(zh, &format!("{token}.zh"));
            assert_text_hygiene(en, &format!("{token}.en"));

            if obj.get("provisional").and_then(Value::as_bool) == Some(true) {
                provisional_entries += 1;
            }
            total_entries += 1;
        }
    }

    assert!(
        total_entries >= 164,
        "expected >= 164 canonical naming tokens, got {total_entries}"
    );
    assert!(
        provisional_entries >= 75,
        "expected >= 75 provisional canonical naming tokens, got {provisional_entries}"
    );
}

#[test]
fn settlement_layouts_and_lairs_rust_catalog_parity() {
    let settlement_doc = read_mirror_and_parse(
        "data/worldgen/settlement_layout_variants.v1.json",
        "godot/data/worldgen/settlement_layout_variants.v1.json",
    );
    let lair_doc = read_mirror_and_parse(
        "data/worldgen/monster_lair_templates.v1.json",
        "godot/data/worldgen/monster_lair_templates.v1.json",
    );

    let settlement_templates = settlement_doc["templates"]
        .as_array()
        .expect("settlement templates array");
    assert!(
        settlement_templates.len() >= 168,
        "expected >= 168 settlement layout variants, got {}",
        settlement_templates.len()
    );
    let mut ssot_settlement_ids = BTreeSet::new();
    for tpl in settlement_templates {
        let id = tpl["template_id"].as_str().expect("settlement template_id");
        assert!(
            ssot_settlement_ids.insert(id),
            "duplicate settlement template_id: {id}"
        );
    }

    let lair_factions = lair_doc["factions"].as_array().expect("lair factions array");
    assert_eq!(lair_factions.len(), 9, "expected 9 lair factions");
    let ssot_lair_faction_ids: BTreeSet<&str> = lair_factions
        .iter()
        .map(|f| f["faction_id"].as_str().expect("lair faction_id"))
        .collect();
    assert_eq!(ssot_lair_faction_ids.len(), 9);

    let lair_templates = lair_doc["templates"]
        .as_array()
        .expect("lair templates array");
    assert!(
        lair_templates.len() >= 36,
        "expected >= 36 monster lair templates, got {}",
        lair_templates.len()
    );
    let mut ssot_lair_ids = BTreeSet::new();
    let mut lairs_by_faction: BTreeMap<&str, usize> = BTreeMap::new();
    for tpl in lair_templates {
        let id = tpl["template_id"].as_str().expect("lair template_id");
        let fac = tpl["faction_id"].as_str().expect("lair faction_id");
        assert!(
            ssot_lair_ids.insert(id),
            "duplicate lair template_id: {id}"
        );
        assert!(
            ssot_lair_faction_ids.contains(fac),
            "lair template {id} references unknown faction '{fac}'"
        );
        *lairs_by_faction.entry(fac).or_default() += 1;
    }
    assert_eq!(lairs_by_faction.len(), 9, "all 9 factions must have lair templates");

    // Cross-check Rust seed_core::settlements::catalog parity.
    let pools = catalog::settlement_layout_pools();
    assert_eq!(pools.len(), 48, "expected 48 Rust settlement layout pools");
    let mut rust_settlement_ids = BTreeSet::new();
    for pool in pools {
        assert!(pool.layout_variant_pool.len() >= 3);
        for &vid in pool.layout_variant_pool {
            assert!(
                ssot_settlement_ids.contains(vid),
                "Rust pool variant '{vid}' missing from SSOT settlement_layout_variants.v1.json"
            );
            rust_settlement_ids.insert(vid);
        }
    }
    assert_eq!(
        rust_settlement_ids, ssot_settlement_ids,
        "Rust settlement layout catalog must match 100% of SSOT variants"
    );

    for cap in catalog::capital_blueprints() {
        assert!(cap.layout_variant_pool.len() >= 3, "{}", cap.site_id);
        for &vid in cap.layout_variant_pool {
            assert!(
                ssot_settlement_ids.contains(vid),
                "capital {} missing variant {vid}",
                cap.site_id
            );
        }
    }
    for town in catalog::town_blueprints() {
        assert!(town.layout_variant_pool.len() >= 3, "{}", town.site_id);
        for &vid in town.layout_variant_pool {
            assert!(
                ssot_settlement_ids.contains(vid),
                "town {} missing variant {vid}",
                town.site_id
            );
        }
    }

    let rust_factions = catalog::lair_faction_blueprints();
    assert_eq!(rust_factions.len(), 9);
    let mut rust_lair_faction_ids = BTreeSet::new();
    let mut rust_lair_ids = BTreeSet::new();
    for fac in rust_factions {
        rust_lair_faction_ids.insert(fac.lair_faction);
        assert!(fac.layout_variant_pool.len() >= 2, "{}", fac.lair_faction);
        for &vid in fac.layout_variant_pool {
            assert!(
                ssot_lair_ids.contains(vid),
                "Rust lair {} references unknown SSOT variant '{vid}'",
                fac.lair_faction
            );
            rust_lair_ids.insert(vid);
        }
    }
    assert_eq!(rust_lair_faction_ids, ssot_lair_faction_ids);
    assert_eq!(
        rust_lair_ids, ssot_lair_ids,
        "Rust lair catalog must match 100% of SSOT lair templates"
    );
}

#[derive(Clone, Copy)]
struct UniformMacro {
    elev_m: f64,
    wetness: f32,
    lithology: LithologyId,
}

impl MacroField for UniformMacro {
    fn sample_macro(&self, _x_m: f64, _z_m: f64) -> MacroSample {
        MacroSample {
            elevation: self.elev_m,
            slope_2m: 0.08,
            slope_6m: 0.08,
            ridge_weight: 0.2,
            cliff_mask: 0.0,
            wetness: self.wetness,
            lithology: self.lithology,
            boundary_mode: BoundaryMode::WalkableBank,
            ..MacroSample::default()
        }
    }
}

struct UniformSurface {
    elev_m: f64,
    material: ReliefMaterialId,
}

impl SurfaceQuery for UniformSurface {
    fn highest_walkable(&self, _x: f64, _z: f64) -> Option<SurfaceHit> {
        let y_q = meters_to_q(self.elev_m).ok()?;
        Some(SurfaceHit {
            y_q,
            normal_approx: [0.0, 1.0, 0.0],
            material: self.material,
            flags: SpanFlags::WALKABLE | SpanFlags::NATURAL_TERRAIN,
            owner_id: 1,
            span_index: 0,
            clearance_above_q: Q::MAX,
        })
    }

    fn support_below(
        &self,
        _x: f64,
        y: f64,
        _z: f64,
        max_drop_m: f64,
        _required_clearance_m: f64,
    ) -> Option<SurfaceHit> {
        if self.elev_m <= y + 0.01 && y - self.elev_m <= max_drop_m {
            self.highest_walkable(0.0, 0.0)
        } else {
            None
        }
    }

    fn is_protected(&self, _x: f64, _y: f64, _z: f64) -> bool {
        false
    }

    fn spans_at(&self, _x: f64, _z: f64) -> Vec<SolidSpan> {
        Vec::new()
    }
}

fn empty_site_plan() -> ReliefSitePlan {
    ReliefSitePlan {
        schema_version: V05_SITE_PLAN_VERSION,
        generator_version: V05_GENERATOR_VERSION,
        coordinate_space: "godot_world_m".to_owned(),
        base_plan: String::new(),
        region_id: "wave_c12_habitat_guard".to_owned(),
        bounds_xz: [-12000.0, -12000.0, 12000.0, 12000.0],
        legacy_terrace_cuts: Vec::new(),
        protected_volumes: Vec::new(),
        ridge_splines: Vec::new(),
        watershed_outlets: Vec::new(),
        cliff_edges: Vec::new(),
        road_graph: RoadGraphPlan::default(),
        parcels: Vec::new(),
        building_bindings: Vec::new(),
        view_corridors: Vec::new(),
        habitat_zones: Vec::new(),
    }
}

#[test]
fn habitat_inland_red_mesa_and_intertidal_regression_guard() {
    let coastal_landforms = [
        "lf_det_coastal_intertidal_barnacle_bench",
        "lf_det_coastal_shingle_storm_berm_ridge",
        "lf_det_coastal_driftwood_tide_line_boulders",
        "lf_det_coastal_salt_pitted_honeycomb_rock",
        "lf_det_coastal_sea_stack_pillar_base",
        "lf_det_coastal_wave_notched_cliff_foot",
    ];
    let excluded_broadleaf_trees = [
        "c1_flora_summer_canopy_white_oak",
        "c10_bir_tiered_canopy_ancient_oak",
        "c10_bir_mossy_old_beech_tree",
        "c10_bir_buttress_giant_whitebirch",
        "c10_bir_twin_trunk_silverbirch",
        "eco_can_birch_grove_slender_clump",
        "c10_alp_wind_twisted_ermans_birch",
        "c10_bir_whitebirch_sapling_thicket",
        "c10_bir_golden_autumn_sugar_maple",
        "c10_bir_crimson_five_lobe_maple",
        "c1_flora_autumn_crimson_maple_tree",
        "c5_flr_autumn_crimson_maple_tree",
        "c10_bir_waterside_weeping_willow",
        "eco_can_wetland_willow_roots_dry_bank",
    ];

    let seed = 2026_1221_u64;
    let mesa_x = -3904.0_f64;
    let mesa_z = -1984.0_f64;
    let mesa_y = 66.4_f64;
    let mesa_macro = UniformMacro {
        elev_m: mesa_y,
        wetness: 0.16,
        lithology: LithologyId::Sandstone,
    };
    let mesa_surface = UniformSurface {
        elev_m: mesa_y,
        material: ReliefMaterialId::SANDSTONE,
    };

    let mesa_inf = atlas::influence(mesa_x, mesa_z);
    let mesa_sub_biome =
        resolve_habitat_sub_biome(mesa_x, mesa_z, &mesa_macro.sample_macro(mesa_x, mesa_z), None);
    assert_eq!(
        mesa_sub_biome,
        HabitatSubBiome::AmberCanyonBadlands,
        "red_mesa probe ({mesa_x}, {mesa_z}, belt={}) must resolve to AmberCanyonBadlands",
        mesa_inf.belt_id
    );

    for asset in coastal_landforms {
        assert!(is_coastal_only_landform(asset));
        assert!(
            !is_coastal_landform_admitted(asset, mesa_sub_biome, mesa_y),
            "{asset} must be rejected in red_mesa at y={mesa_y}m"
        );
        assert!(
            !is_coastal_landform_admitted(
                asset,
                HabitatSubBiome::CoastalSaltmarshHarbor,
                COASTAL_LANDFORM_MAX_ELEVATION_M + 0.1
            ),
            "{asset} must be rejected above COASTAL_LANDFORM_MAX_ELEVATION_M"
        );
        assert!(is_coastal_landform_admitted(
            asset,
            HabitatSubBiome::CoastalSaltmarshHarbor,
            4.0
        ));
    }

    let mut mesa_plan = empty_site_plan();
    mesa_plan.habitat_zones.push(HabitatZoneSpec {
        id: "c12_forced_coastal_in_red_mesa".to_owned(),
        polygon_xz: vec![
            [mesa_x - 128.0, mesa_z - 128.0],
            [mesa_x + 128.0, mesa_z - 128.0],
            [mesa_x + 128.0, mesa_z + 128.0],
            [mesa_x - 128.0, mesa_z + 128.0],
        ],
        biome: "red_mesa".to_owned(),
        boulder_pool: coastal_landforms.iter().map(|s| (*s).to_owned()).collect(),
        understory_pool: vec![
            "lf_det_coastal_intertidal_barnacle_bench".to_owned(),
            "c10_dsv_camelthorn_scrub_patch".to_owned(),
        ],
        density_scale: 1.0,
        ..Default::default()
    });
    let tx0 = (mesa_x / 32.0).floor() as i32;
    let tz0 = (mesa_z / 32.0).floor() as i32;
    for dz in -1..=1 {
        for dx in -1..=1 {
            let tile = sample_habitat(
                tx0 + dx,
                tz0 + dz,
                32.0,
                &mesa_surface,
                &mesa_macro,
                &mesa_plan,
                seed,
            );
            for inst in &tile.instances {
                assert!(
                    !is_coastal_only_landform(&inst.entry_id),
                    "red_mesa ({mesa_x}, {mesa_z}) y={mesa_y}m emitted coastal landform {}",
                    inst.entry_id
                );
            }
        }
    }

    // Intertidal broadleaf exclusion guard (y < 5.0m).
    assert!((COASTAL_CANOPY_MIN_ELEVATION_M - 5.0).abs() < f64::EPSILON);
    for id in excluded_broadleaf_trees {
        assert!(
            is_coastal_excluded_intertidal_tree(id),
            "{id} must be rejected in coastal intertidal band"
        );
    }
    assert!(!is_coastal_excluded_intertidal_tree("c10_bir_mossy_fallen_birch_log"));
    assert!(!is_coastal_excluded_intertidal_tree("eco_can_fallen_oak_log_bracket_fungi"));
    assert!(!is_coastal_excluded_intertidal_tree("c10_cst_windbent_coastal_palm"));
    assert!(!is_coastal_excluded_intertidal_tree("c10_cst_tidal_salt_reed"));

    for &(cx, cz) in &[(-1400.0, 350.0), (-1200.0, 110.0), (1200.0, 110.0)] {
        let mut coast_plan = empty_site_plan();
        coast_plan.habitat_zones.push(HabitatZoneSpec {
            id: "c12_forced_intertidal_broadleaf".to_owned(),
            polygon_xz: vec![
                [cx - 128.0, cz - 128.0],
                [cx + 128.0, cz - 128.0],
                [cx + 128.0, cz + 128.0],
                [cx - 128.0, cz + 128.0],
            ],
            biome: "coastal_bay".to_owned(),
            species_pool: excluded_broadleaf_trees
                .iter()
                .map(|s| (*s).to_owned())
                .collect(),
            understory_pool: vec![
                "c10_bir_whitebirch_sapling_thicket".to_owned(),
                "eco_can_coastal_sea_buckthorn_windbent".to_owned(),
            ],
            canopy_target_01: 0.75,
            density_scale: 1.0,
            ..Default::default()
        });
        for elev in [2.2_f64, 4.5_f64] {
            let coast_macro = UniformMacro {
                elev_m: elev,
                wetness: 0.58,
                lithology: LithologyId::CoastalCliff,
            };
            let coast_surface = UniformSurface {
                elev_m: elev,
                material: ReliefMaterialId::GRASS_MEADOW,
            };
            let ctx0 = (cx / 32.0).floor() as i32;
            let ctz0 = (cz / 32.0).floor() as i32;
            for dz in 0..2 {
                for dx in 0..2 {
                    let tile = sample_habitat(
                        ctx0 + dx,
                        ctz0 + dz,
                        32.0,
                        &coast_surface,
                        &coast_macro,
                        &coast_plan,
                        seed,
                    );
                    for inst in &tile.instances {
                        assert!(
                            !is_coastal_excluded_intertidal_tree(&inst.entry_id),
                            "intertidal ({cx}, {cz}) y={elev}m emitted excluded tree {}",
                            inst.entry_id
                        );
                        assert!(
                            !matches!(inst.layer, HabitatLayer::CanopyTree | HabitatLayer::Sapling),
                            "intertidal ({cx}, {cz}) y={elev}m must suppress canopy/sapling, got {:?} {}",
                            inst.layer,
                            inst.entry_id
                        );
                    }
                }
            }
        }
    }
}
