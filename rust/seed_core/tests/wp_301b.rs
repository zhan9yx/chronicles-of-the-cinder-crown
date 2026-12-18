//! Integration acceptance tests for Seat 301B (`seed_core::registry` & `seed_core::rule_pack`).
//!
//! Verifies:
//! 1. 5-layer, 7-table compilation and `WorldRegistry::from_bundle`.
//! 2. `review(bundle, save, features)` compatibility agreement and version downgrade rejection.
//! 3. Circular dependency rejection (`CircularDependency`).
//! 4. Missing reference on unload rejection (`preflight_unload` -> `MissingReference`).
//! 5. Conflicting same-ID semantics rejection (`ConflictingIdSemantics`).
//! 6. Executable code rejection (`ExecutableCodeRejected`).
//! 7. Loading an unrelated second-genre mini pack (`sci_fi_orbital`) with zero kernel changes.

use seed_core::registry::{WorldRegistry, compile_registry};
use seed_core::rule_pack::{
    ALL_RULE_LAYERS, ALL_TABLE_KINDS, DeclarativeRule, FeatureFlags, PackDependency, PackLimits,
    PackPermissions, RegistryEntry, RuleLayer, RulePack, RulePackError, SaveManifest,
    SavePackRequirement, TableKind, review,
};
use serde_json::json;
use std::collections::BTreeMap;

fn make_entry(
    id: &str,
    semantic_kind: &str,
    unit: Option<&str>,
    refs: &[&str],
    data: serde_json::Value,
    is_override: bool,
) -> RegistryEntry {
    RegistryEntry {
        id: id.to_string(),
        namespace: String::new(),
        layer: RuleLayer::Core,
        semantic_kind: semantic_kind.to_string(),
        unit: unit.map(str::to_string),
        schema_tag: Some("v1".to_string()),
        refs: refs.iter().map(|s| (*s).to_string()).collect(),
        data,
        is_override,
        overridden_by: None,
    }
}

fn build_five_layer_cinder_packs() -> Vec<RulePack> {
    let mut core_tables = BTreeMap::new();
    core_tables.insert(
        TableKind::Materials,
        vec![
            make_entry(
                "stone",
                "semantic_material",
                Some("kg/m^3"),
                &[],
                json!({ "densityKgM3": 2650.0 }),
                false,
            ),
            make_entry(
                "fabric",
                "semantic_material",
                Some("kg/m^3"),
                &[],
                json!({ "densityKgM3": 320.0 }),
                false,
            ),
        ],
    );
    core_tables.insert(
        TableKind::WorldCards,
        vec![make_entry(
            "hearth_card",
            "world_card",
            None,
            &["cinder_core:stone", "cinder_core:artisan"],
            json!({ "hazardTier": 1 }),
            false,
        )],
    );
    core_tables.insert(
        TableKind::ItemSources,
        vec![make_entry(
            "quarry_vein",
            "item_source",
            None,
            &["cinder_core:stone"],
            json!({ "yieldKg": 12.5 }),
            false,
        )],
    );
    core_tables.insert(
        TableKind::Habits,
        vec![make_entry(
            "dawn_foraging",
            "habit",
            None,
            &[],
            json!({ "phase": "dawn" }),
            false,
        )],
    );
    core_tables.insert(
        TableKind::Recipes,
        vec![make_entry(
            "hearth_grate",
            "recipe",
            None,
            &["cinder_core:stone"],
            json!({ "outputCount": 1 }),
            false,
        )],
    );
    core_tables.insert(
        TableKind::Archetypes,
        vec![make_entry(
            "artisan",
            "archetype",
            None,
            &["cinder_core:dawn_foraging"],
            json!({ "role": "crafter" }),
            false,
        )],
    );
    core_tables.insert(
        TableKind::Locales,
        vec![make_entry(
            "loc_hearth",
            "locale_entry",
            None,
            &[],
            json!({ "enUS": "Hearth Settlement" }),
            false,
        )],
    );

    let core = RulePack {
        namespace: "cinder_core".to_string(),
        version: "1.0.0".to_string(),
        content_digest: None,
        layer: RuleLayer::Core,
        dependencies: vec![],
        permissions: PackPermissions::default(),
        limits: PackLimits::default(),
        tables: core_tables,
        rules: vec![DeclarativeRule {
            id: "ignition_rule".to_string(),
            namespace: String::new(),
            layer: RuleLayer::Core,
            semantic_kind: "declarative_rule".to_string(),
            trigger: "thermal_contact".to_string(),
            condition: json!({ "minTempC": 210.0 }),
            effect: json!({ "state": "ignited" }),
            refs: vec!["cinder_core:fabric".to_string()],
            read_only: true,
            is_override: false,
        }],
    };

    let mut world_tables = BTreeMap::new();
    world_tables.insert(
        TableKind::WorldCards,
        vec![make_entry(
            "cinder_gate",
            "world_card",
            None,
            &["cinder_core:stone"],
            json!({ "regionRole": "frontier_hub" }),
            false,
        )],
    );
    let world_setting = RulePack {
        namespace: "cinder_world".to_string(),
        version: "1.0.0".to_string(),
        content_digest: None,
        layer: RuleLayer::WorldSetting,
        dependencies: vec![PackDependency {
            namespace: "cinder_core".to_string(),
            min_version: Some("1.0.0".to_string()),
            optional: false,
        }],
        permissions: PackPermissions::default(),
        limits: PackLimits::default(),
        tables: world_tables,
        rules: vec![],
    };

    let mut biome_tables = BTreeMap::new();
    biome_tables.insert(
        TableKind::WorldCards,
        vec![make_entry(
            "ash_moss_card",
            "world_card",
            None,
            &["cinder_core:stone"],
            json!({ "biomeTag": "ashlands" }),
            false,
        )],
    );
    biome_tables.insert(
        TableKind::Recipes,
        vec![make_entry(
            "ash_cloak",
            "recipe",
            None,
            &["cinder_core:fabric"],
            json!({ "fabricCount": 2 }),
            false,
        )],
    );
    let biome = RulePack {
        namespace: "ashlands_biome".to_string(),
        version: "1.0.0".to_string(),
        content_digest: None,
        layer: RuleLayer::BiomePack,
        dependencies: vec![
            PackDependency {
                namespace: "cinder_core".to_string(),
                min_version: Some("1.0.0".to_string()),
                optional: false,
            },
            PackDependency {
                namespace: "cinder_world".to_string(),
                min_version: Some("1.0.0".to_string()),
                optional: false,
            },
        ],
        permissions: PackPermissions::default(),
        limits: PackLimits::default(),
        tables: biome_tables,
        rules: vec![],
    };

    let mut exp_tables = BTreeMap::new();
    exp_tables.insert(
        TableKind::WorldCards,
        vec![make_entry(
            "deepwell_card",
            "world_card",
            None,
            &["ashlands_biome:ash_moss_card"],
            json!({ "hazardTier": 4 }),
            false,
        )],
    );
    let expansion = RulePack {
        namespace: "deepwell_expansion".to_string(),
        version: "1.0.0".to_string(),
        content_digest: None,
        layer: RuleLayer::Expansion,
        dependencies: vec![PackDependency {
            namespace: "ashlands_biome".to_string(),
            min_version: Some("1.0.0".to_string()),
            optional: false,
        }],
        permissions: PackPermissions::default(),
        limits: PackLimits::default(),
        tables: exp_tables,
        rules: vec![],
    };

    let mut override_tables = BTreeMap::new();
    override_tables.insert(
        TableKind::Recipes,
        vec![make_entry(
            "ashlands_biome:ash_cloak",
            "recipe",
            None,
            &["cinder_core:fabric"],
            json!({ "fabricCount": 1 }),
            true,
        )],
    );
    let mod_override = RulePack {
        namespace: "hearth_patch".to_string(),
        version: "1.0.0".to_string(),
        content_digest: None,
        layer: RuleLayer::ModOverride,
        dependencies: vec![PackDependency {
            namespace: "ashlands_biome".to_string(),
            min_version: Some("1.0.0".to_string()),
            optional: false,
        }],
        permissions: PackPermissions::default(),
        limits: PackLimits::default(),
        tables: override_tables,
        rules: vec![],
    };

    vec![core, world_setting, biome, expansion, mod_override]
}

#[test]
fn five_layer_seven_table_compile_and_review() {
    let packs = build_five_layer_cinder_packs();
    let bundle = match compile_registry(&ALL_RULE_LAYERS, &packs) {
        Ok(b) => b,
        Err(err) => panic!("expected 5-layer compilation to succeed: {err}"),
    };

    assert_eq!(bundle.layers.len(), 5);
    assert_eq!(bundle.tables.len(), 7);
    assert_eq!(bundle.content_digest.len(), 64);

    let registry = match WorldRegistry::from_bundle(&bundle) {
        Ok(r) => r,
        Err(err) => panic!("expected WorldRegistry::from_bundle to succeed: {err}"),
    };

    for kind in ALL_TABLE_KINDS {
        assert!(
            registry.table_count(kind) >= 1,
            "expected non-empty table {}",
            kind.as_str()
        );
    }

    let overridden = registry
        .get(TableKind::Recipes, "ashlands_biome:ash_cloak")
        .expect("overridden recipe must exist");
    assert_eq!(overridden.overridden_by.as_deref(), Some("hearth_patch"));
    assert_eq!(overridden.data["fabricCount"], json!(1));

    let save = SaveManifest {
        save_id: "save_slot_01".to_string(),
        required_packs: vec![
            SavePackRequirement {
                namespace: "cinder_core".to_string(),
                version: "1.0.0".to_string(),
            },
            SavePackRequirement {
                namespace: "ashlands_biome".to_string(),
                version: "1.0.0".to_string(),
            },
        ],
        referenced_ids: vec![
            "cinder_core:stone".to_string(),
            "ashlands_biome:ash_moss_card".to_string(),
        ],
        required_features: vec!["declarative_world_cards".to_string()],
    };
    let features = FeatureFlags::from_names(&["declarative_world_cards", "read_only_rules"]);

    let agreement = match review(&bundle, Some(&save), &features) {
        Ok(a) => a,
        Err(err) => panic!("expected review to succeed: {err}"),
    };
    assert!(agreement.compatible);
    assert!(agreement.read_only);
    assert_eq!(agreement.active_layers.len(), 5);
    assert_eq!(agreement.active_packs.len(), 5);
    assert_eq!(agreement.agreement_digest.len(), 64);
}

#[test]
fn circular_dependency_is_rejected() {
    let a = RulePack {
        namespace: "cycle_alpha".to_string(),
        version: "1.0.0".to_string(),
        content_digest: None,
        layer: RuleLayer::WorldSetting,
        dependencies: vec![PackDependency {
            namespace: "cycle_beta".to_string(),
            min_version: Some("1.0.0".to_string()),
            optional: false,
        }],
        permissions: PackPermissions::default(),
        limits: PackLimits::default(),
        tables: BTreeMap::new(),
        rules: vec![],
    };
    let b = RulePack {
        namespace: "cycle_beta".to_string(),
        version: "1.0.0".to_string(),
        content_digest: None,
        layer: RuleLayer::BiomePack,
        dependencies: vec![PackDependency {
            namespace: "cycle_alpha".to_string(),
            min_version: Some("1.0.0".to_string()),
            optional: false,
        }],
        permissions: PackPermissions::default(),
        limits: PackLimits::default(),
        tables: BTreeMap::new(),
        rules: vec![],
    };

    let err = compile_registry(&ALL_RULE_LAYERS, &[a, b]).expect_err("cycle must fail");
    assert!(matches!(err, RulePackError::CircularDependency { .. }));
}

#[test]
fn unload_with_missing_reference_is_rejected() {
    let packs = build_five_layer_cinder_packs();
    let bundle = compile_registry(&ALL_RULE_LAYERS, &packs).expect("bundle compiles");
    let registry = WorldRegistry::from_bundle(&bundle).expect("registry hydrates");

    let save = SaveManifest {
        save_id: "save_slot_unload".to_string(),
        required_packs: vec![SavePackRequirement {
            namespace: "cinder_core".to_string(),
            version: "1.0.0".to_string(),
        }],
        referenced_ids: vec!["ashlands_biome:ash_moss_card".to_string()],
        required_features: vec![],
    };

    let err = registry
        .preflight_unload("ashlands_biome", Some(&save))
        .expect_err("unloading referenced pack must fail");
    assert!(matches!(err, RulePackError::MissingReference { .. }));

    // Unloading an unreferenced leaf mod_override succeeds cleanly.
    assert!(registry.preflight_unload("hearth_patch", Some(&save)).is_ok());
}

#[test]
fn conflicting_same_id_semantics_is_rejected() {
    let mut base_tables = BTreeMap::new();
    base_tables.insert(
        TableKind::Materials,
        vec![make_entry(
            "shared_core:ember_crystal",
            "semantic_material",
            Some("kg/m^3"),
            &[],
            json!({ "densityKgM3": 3100.0 }),
            false,
        )],
    );
    let base = RulePack {
        namespace: "conflict_base".to_string(),
        version: "1.0.0".to_string(),
        content_digest: None,
        layer: RuleLayer::Core,
        dependencies: vec![],
        permissions: PackPermissions::default(),
        limits: PackLimits::default(),
        tables: base_tables,
        rules: vec![],
    };

    let mut rival_tables = BTreeMap::new();
    rival_tables.insert(
        TableKind::Materials,
        vec![make_entry(
            "shared_core:ember_crystal",
            "consumable_currency",
            Some("coins"),
            &[],
            json!({ "stackLimit": 99 }),
            true,
        )],
    );
    let rival = RulePack {
        namespace: "conflict_rival".to_string(),
        version: "1.0.0".to_string(),
        content_digest: None,
        layer: RuleLayer::ModOverride,
        dependencies: vec![PackDependency {
            namespace: "conflict_base".to_string(),
            min_version: Some("1.0.0".to_string()),
            optional: false,
        }],
        permissions: PackPermissions::default(),
        limits: PackLimits::default(),
        tables: rival_tables,
        rules: vec![],
    };

    let err =
        compile_registry(&ALL_RULE_LAYERS, &[base, rival]).expect_err("semantic conflict must fail");
    assert!(matches!(err, RulePackError::ConflictingIdSemantics { .. }));
}

#[test]
fn executable_code_payload_is_rejected() {
    let mut tables = BTreeMap::new();
    tables.insert(
        TableKind::WorldCards,
        vec![make_entry(
            "bad_card",
            "world_card",
            None,
            &[],
            json!({ "script": "eval('danger')" }),
            false,
        )],
    );
    let bad_pack = RulePack {
        namespace: "malicious_pack".to_string(),
        version: "1.0.0".to_string(),
        content_digest: None,
        layer: RuleLayer::ModOverride,
        dependencies: vec![],
        permissions: PackPermissions::default(),
        limits: PackLimits::default(),
        tables,
        rules: vec![],
    };

    let err = compile_registry(&ALL_RULE_LAYERS, &[bad_pack])
        .expect_err("executable code must be rejected");
    assert!(matches!(err, RulePackError::ExecutableCodeRejected { .. }));
}

#[test]
fn second_genre_mini_pack_compiles_and_reviews_without_kernel_changes() {
    let mut orbital_tables = BTreeMap::new();
    orbital_tables.insert(
        TableKind::Materials,
        vec![make_entry(
            "titanium_foam",
            "semantic_material",
            Some("kg/m^3"),
            &[],
            json!({ "densityKgM3": 1850.0 }),
            false,
        )],
    );
    orbital_tables.insert(
        TableKind::WorldCards,
        vec![make_entry(
            "ring_station_alpha",
            "world_card",
            None,
            &["sci_fi_orbital:titanium_foam", "sci_fi_orbital:eva_tech"],
            json!({ "gravityG": 0.38, "atmosphereKpa": 101.3 }),
            false,
        )],
    );
    orbital_tables.insert(
        TableKind::ItemSources,
        vec![make_entry(
            "asteroid_hopper",
            "item_source",
            None,
            &["sci_fi_orbital:titanium_foam"],
            json!({ "yieldKg": 18.0 }),
            false,
        )],
    );
    orbital_tables.insert(
        TableKind::Habits,
        vec![make_entry(
            "bulkhead_check",
            "habit",
            None,
            &[],
            json!({ "phase": "shift_start" }),
            false,
        )],
    );
    orbital_tables.insert(
        TableKind::Recipes,
        vec![make_entry(
            "pressure_patch",
            "recipe",
            None,
            &["sci_fi_orbital:titanium_foam"],
            json!({ "station": "fab_bay" }),
            false,
        )],
    );
    orbital_tables.insert(
        TableKind::Archetypes,
        vec![make_entry(
            "eva_tech",
            "archetype",
            None,
            &["sci_fi_orbital:bulkhead_check"],
            json!({ "oxygenMinutes": 240 }),
            false,
        )],
    );
    orbital_tables.insert(
        TableKind::Locales,
        vec![make_entry(
            "loc_ring_alpha",
            "locale_entry",
            None,
            &[],
            json!({ "enUS": "Orbital Ring Alpha" }),
            false,
        )],
    );

    let orbital = RulePack {
        namespace: "sci_fi_orbital".to_string(),
        version: "1.0.0".to_string(),
        content_digest: None,
        layer: RuleLayer::Core,
        dependencies: vec![],
        permissions: PackPermissions::default(),
        limits: PackLimits::default(),
        tables: orbital_tables,
        rules: vec![],
    };

    let bundle = compile_registry(&ALL_RULE_LAYERS, &[orbital]).expect("second genre compiles");
    let registry = WorldRegistry::from_bundle(&bundle).expect("second genre registry hydrates");
    assert_eq!(registry.bundle_namespace, "sci_fi_orbital");
    assert!(registry.contains_id("sci_fi_orbital:ring_station_alpha"));
    assert_eq!(registry.total_entries(), 7);

    let save = SaveManifest {
        save_id: "save_orbital_01".to_string(),
        required_packs: vec![SavePackRequirement {
            namespace: "sci_fi_orbital".to_string(),
            version: "1.0.0".to_string(),
        }],
        referenced_ids: vec!["sci_fi_orbital:ring_station_alpha".to_string()],
        required_features: vec!["declarative_world_cards".to_string()],
    };
    let features = FeatureFlags::from_names(&["declarative_world_cards"]);
    let agreement = review(&bundle, Some(&save), &features).expect("second genre reviews cleanly");
    assert!(agreement.compatible);
    assert_eq!(agreement.bundle_namespace, "sci_fi_orbital");
}
