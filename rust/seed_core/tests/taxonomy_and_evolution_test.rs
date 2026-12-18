//! Integration tests for species registry, orthogonal taxonomy, evolution DAG
//! with naming-authority gating and LIFO rollback, and profession passport
//! high-water merging.

use seed_core::evolution::{
    AllowListNamingAuthority, EvolutionCondition, EvolutionContext, EvolutionEdge, EvolutionError,
    EvolutionGraph, EvolutionTarget, EvolutionTransaction, TemporaryForm,
};
use seed_core::profession::{
    ProfessionCatalog, ProfessionCategory, ProfessionDef, ProfessionRoster,
    ResidentProfessionDirectory, ResidentRole, merge_passports_high_water,
};
use seed_core::species_registry::SpeciesRegistry;
use seed_core::taxonomy::{CombatRole, Rank, SubTag, TaxonomyError, UnitTaxonomy};
use std::path::Path;

#[test]
fn load_real_species_json_and_verify_core_species() {
    let manifest_dir = Path::new(env!("CARGO_MANIFEST_DIR"));
    let primary_path = manifest_dir
        .join("..")
        .join("..")
        .join("src")
        .join("content")
        .join("world_registry")
        .join("20_ecology")
        .join("species.json");
    let fallback_path = manifest_dir
        .join("..")
        .join("..")
        .join("src")
        .join("content")
        .join("world_registry")
        .join("species.json");
    let species_path = if primary_path.exists() {
        primary_path
    } else {
        fallback_path
    };

    assert!(
        species_path.exists(),
        "expected species.json on disk at {}",
        species_path.display()
    );

    let registry = SpeciesRegistry::from_file(&species_path)
        .expect("real species.json must parse cleanly into SpeciesRegistry");

    assert_eq!(registry.len(), 70, "expected 70 species in species.json");
    assert_eq!(registry.ids().len(), 70);

    let required_species = [
        ("boarfolk", "猪头人"),
        ("dragonkin", "龙人"),
        ("antfolk", "蚂人"),
        ("goatman", "羊头人"),
        ("vampire", "吸血鬼"),
        ("werewolf", "狼人"),
        ("dryad", "树精灵"),
        ("treant", "树精"),
    ];

    for (id, expected_zh) in required_species {
        let record = registry
            .get(id)
            .unwrap_or_else(|| panic!("expected species '{id}' in registry"));
        assert_eq!(record.id, id);
        assert_eq!(record.name_zh, expected_zh);
        assert_eq!(record.category, "creature");
        assert!(
            !record.tags.is_empty(),
            "expected ecological habitat tags for '{id}'"
        );
    }
}

#[test]
fn minion_rank_forbids_combat_role() {
    let err = UnitTaxonomy::new("goblin", Rank::Minion, CombatRole::Warrior, vec![])
        .expect_err("Rank::Minion with CombatRole::Warrior must be rejected");
    assert_eq!(err, TaxonomyError::MinionCannotHaveCombatRole);

    let err_custom = UnitTaxonomy::new(
        "kobold",
        Rank::Minion,
        CombatRole::Custom("sapper".to_string()),
        vec![],
    )
    .expect_err("Rank::Minion with custom combat role must be rejected");
    assert_eq!(err_custom, TaxonomyError::MinionCannotHaveCombatRole);

    let valid_minion = UnitTaxonomy::new("goblin", Rank::Minion, CombatRole::None, vec![])
        .expect("Rank::Minion with CombatRole::None must succeed");
    assert_eq!(valid_minion.rank, Rank::Minion);
    assert_eq!(valid_minion.role, CombatRole::None);

    let valid_boss = UnitTaxonomy::new(
        "dragonkin",
        Rank::Boss,
        CombatRole::Mage,
        vec![SubTag::Commander, SubTag::Strategist],
    )
    .expect("Rank::Boss with CombatRole::Mage and sub-tags must succeed");
    assert!(valid_boss.has_sub_tag(&SubTag::Commander));
    assert!(valid_boss.has_sub_tag(&SubTag::Strategist));
}

#[test]
fn evolution_graph_rejects_cycles() {
    let mut dag = EvolutionGraph::new();
    dag.add_edge(EvolutionEdge {
        from_species: "goblin".to_string(),
        to_species: "hobgoblin".to_string(),
        condition: EvolutionCondition::default(),
        reversible: false,
    });
    dag.add_edge(EvolutionEdge {
        from_species: "hobgoblin".to_string(),
        to_species: "ogre".to_string(),
        condition: EvolutionCondition::default(),
        reversible: false,
    });
    assert!(dag.validate_dag().is_ok());

    let mut self_loop = EvolutionGraph::new();
    self_loop.add_edge(EvolutionEdge {
        from_species: "slime".to_string(),
        to_species: "slime".to_string(),
        condition: EvolutionCondition::default(),
        reversible: false,
    });
    assert!(matches!(
        self_loop.validate_dag(),
        Err(EvolutionError::CycleDetected { .. })
    ));

    let mut cyclic = EvolutionGraph::new();
    cyclic.add_edge(EvolutionEdge {
        from_species: "lizardfolk".to_string(),
        to_species: "dragonkin".to_string(),
        condition: EvolutionCondition::default(),
        reversible: false,
    });
    cyclic.add_edge(EvolutionEdge {
        from_species: "dragonkin".to_string(),
        to_species: "wyvern".to_string(),
        condition: EvolutionCondition::default(),
        reversible: false,
    });
    cyclic.add_edge(EvolutionEdge {
        from_species: "wyvern".to_string(),
        to_species: "lizardfolk".to_string(),
        condition: EvolutionCondition::default(),
        reversible: false,
    });
    assert!(matches!(
        cyclic.validate_dag(),
        Err(EvolutionError::CycleDetected { .. })
    ));
}

#[test]
fn naming_authority_gate_evolution_and_lifo_rollback() {
    let mut graph = EvolutionGraph::new();
    graph.add_edge(EvolutionEdge {
        from_species: "wolf".to_string(),
        to_species: "warg".to_string(),
        condition: EvolutionCondition {
            min_level: Some(10),
            min_kills: Some(5),
            required_biome: Some("deep_forest".to_string()),
            required_item: None,
            requires_naming: true,
        },
        reversible: false,
    });
    graph.add_edge(EvolutionEdge {
        from_species: "warg".to_string(),
        to_species: "werewolf".to_string(),
        condition: EvolutionCondition {
            min_level: Some(20),
            min_kills: Some(15),
            required_biome: Some("deep_forest".to_string()),
            required_item: Some("moon_shard".to_string()),
            requires_naming: true,
        },
        reversible: false,
    });

    let mut authority = AllowListNamingAuthority::new();
    let mut target = EvolutionTarget::new("unit_wolf_01", "wolf");
    target.temporary_form = Some(TemporaryForm::new("lunar_berserk", 500, "wolf"));

    // Unauthorized namer must be rejected by default.
    let unauthorized_ctx = EvolutionContext {
        level: 12,
        kills: 8,
        current_biome: Some("deep_forest".to_string()),
        held_items: vec![],
        namer_id: Some("unauthorized_player".to_string()),
        assigned_name: Some("Fang".to_string()),
    };
    let mut tx = EvolutionTransaction::new();
    let denied = tx.apply_evolution(&graph, &authority, &mut target, "warg", &unauthorized_ctx);
    assert!(matches!(
        denied,
        Err(EvolutionError::NamingUnauthorized { .. })
    ));
    assert_eq!(target.current_species, "wolf");
    assert_eq!(target.given_name, None);

    // Grant naming authority and perform a 2-step permanent evolution.
    authority.allow_namer_for_species("archmage_01", "warg");
    authority.allow_namer("archmage_01");

    let step1_ctx = EvolutionContext {
        level: 12,
        kills: 8,
        current_biome: Some("deep_forest".to_string()),
        held_items: vec![],
        namer_id: Some("archmage_01".to_string()),
        assigned_name: Some("Ashfang".to_string()),
    };
    tx.apply_evolution(&graph, &authority, &mut target, "warg", &step1_ctx)
        .expect("authorized naming evolution step 1 must succeed");
    assert_eq!(target.current_species, "warg");
    assert_eq!(target.given_name.as_deref(), Some("Ashfang"));

    let step2_ctx = EvolutionContext {
        level: 25,
        kills: 20,
        current_biome: Some("deep_forest".to_string()),
        held_items: vec!["moon_shard".to_string()],
        namer_id: Some("archmage_01".to_string()),
        assigned_name: Some("Fenrir".to_string()),
    };
    tx.apply_evolution(&graph, &authority, &mut target, "werewolf", &step2_ctx)
        .expect("authorized naming evolution step 2 must succeed");
    assert_eq!(target.current_species, "werewolf");
    assert_eq!(target.given_name.as_deref(), Some("Fenrir"));

    // Temporary form remains independent of permanent evolution.
    let temp = target
        .temporary_form
        .as_ref()
        .expect("temporary form must stay preserved");
    assert!(temp.is_active_at(499));
    assert!(temp.is_expired_at(500));

    // LIFO atomic rollback restores original species and name in reverse order.
    let rolled_back = tx
        .rollback(&mut target)
        .expect("LIFO rollback must succeed cleanly");
    assert_eq!(rolled_back.len(), 2);
    assert_eq!(rolled_back[0].new_species, "werewolf");
    assert_eq!(rolled_back[0].previous_species, "warg");
    assert_eq!(rolled_back[1].new_species, "warg");
    assert_eq!(rolled_back[1].previous_species, "wolf");
    assert_eq!(target.current_species, "wolf");
    assert_eq!(target.given_name, None);
}

#[test]
fn profession_catalog_directory_and_high_water_passport_merge() {
    let mut catalog = ProfessionCatalog::with_builtins();
    catalog
        .register(ProfessionDef {
            id: "runesmith".to_string(),
            name_zh: "符文匠".to_string(),
            category: ProfessionCategory::Custom("arcane_craft".to_string()),
            unlocked_recipes: vec!["recipe_cinder_rune".to_string()],
            unlocked_skills: vec!["skill_rune_etch".to_string()],
        })
        .expect("custom profession registration must succeed");

    // Build 3 cross-save passports with distinct high-water marks.
    let mut p0 = ProfessionRoster::new("player_01");
    p0.set_primary(&catalog, "blacksmith").expect("set primary");
    p0.add_secondary(&catalog, "cook").expect("add secondary");
    p0.add_xp("blacksmith", 250, 100).expect("add xp");
    p0.add_mastery_flag("blacksmith", "flag_iron_master");
    p0.add_xp("cook", 120, 100).expect("add xp");

    let mut p1 = ProfessionRoster::new("player_01");
    p1.set_primary(&catalog, "blacksmith").expect("set primary");
    p1.add_secondary(&catalog, "alchemist")
        .expect("add secondary");
    p1.add_xp("blacksmith", 680, 100).expect("add xp");
    p1.add_mastery_flag("blacksmith", "flag_steel_master");
    p1.add_xp("alchemist", 410, 100).expect("add xp");
    p1.add_mastery_flag("alchemist", "flag_silver_distill");

    let mut p2 = ProfessionRoster::new("player_01");
    p2.set_primary(&catalog, "runesmith").expect("set primary");
    p2.add_xp("runesmith", 350, 100).expect("add xp");
    p2.add_mastery_flag("runesmith", "flag_ember_glyph");
    p2.add_xp("cook", 500, 100).expect("add xp");
    p2.add_mastery_flag("cook", "flag_banquet_chef");

    let merged = merge_passports_high_water(&[p0.clone(), p1, p2]);
    assert_ne!(
        merged, p0,
        "high-water merge must never fall back to passports[0]"
    );

    let bs = merged
        .get_progress("blacksmith")
        .expect("blacksmith progress");
    assert_eq!(bs.rank, 6);
    assert_eq!(bs.xp, 680);
    assert_eq!(
        bs.mastery_flags,
        vec![
            "flag_iron_master".to_string(),
            "flag_steel_master".to_string()
        ]
    );

    let cook = merged.get_progress("cook").expect("cook progress");
    assert_eq!(cook.rank, 5);
    assert_eq!(cook.xp, 500);
    assert_eq!(cook.mastery_flags, vec!["flag_banquet_chef".to_string()]);

    let alch = merged
        .get_progress("alchemist")
        .expect("alchemist progress");
    assert_eq!(alch.rank, 4);
    assert_eq!(alch.xp, 410);
    assert_eq!(alch.mastery_flags, vec!["flag_silver_distill".to_string()]);

    let rune = merged
        .get_progress("runesmith")
        .expect("runesmith progress");
    assert_eq!(rune.rank, 3);
    assert_eq!(rune.xp, 350);
    assert_eq!(rune.mastery_flags, vec!["flag_ember_glyph".to_string()]);

    let recipes = merged.unlocked_recipes_for(&catalog);
    assert!(recipes.contains(&"recipe_tempered_blade".to_string()));
    assert!(recipes.contains(&"recipe_silver_oil".to_string()));
    assert!(recipes.contains(&"recipe_cinder_rune".to_string()));

    // Verify resident and employee profession directory queries.
    let mut dir = ResidentProfessionDirectory::new();
    let mut smith_emp = ProfessionRoster::new("emp_doran");
    smith_emp
        .set_primary(&catalog, "blacksmith")
        .expect("emp primary");
    dir.register_roster(ResidentRole::Employee, smith_emp);

    let mut herbal_res = ProfessionRoster::new("res_mira");
    herbal_res
        .set_primary(&catalog, "herbalist")
        .expect("res primary");
    dir.register_roster(ResidentRole::Resident, herbal_res);

    let smiths = dir.find_by_role_and_profession(&ResidentRole::Employee, "blacksmith");
    assert_eq!(smiths.len(), 1);
    assert_eq!(smiths[0].owner_id, "emp_doran");
    assert!(
        dir.find_by_role_and_profession(&ResidentRole::Resident, "blacksmith")
            .is_empty()
    );
}
