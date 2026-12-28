//! Wave 22 deterministic integration tests for crafting recipe resolution,
//! biome-reagent alchemy brewing, and equipment tempering/enchantment
//! (`seed_core::crafting_and_enchanting`).

use seed_core::crafting_and_enchanting::{
    AlchemyBrewOutcome, AlchemyBrewRequest, CraftingRecipeOutcome, CraftingRecipeRequest,
    CraftingStationKind, ConsumableEffectKind, ElementalInfusionKind, EquipmentTemperOutcome,
    EquipmentTemperRequest, ItemQualityTier, MAX_ALCHEMY_DURATION_SECS, MAX_ALCHEMY_POTENCY,
    MAX_ELEMENTAL_BONUS_DAMAGE, MAX_HAZARD_MITIGATION, MAX_POWER_MULTIPLIER,
    MAX_TEMPER_ATTACK_MULTIPLIER, MAX_TEMPER_LEVEL, MIN_ALCHEMY_DURATION_SECS,
    MIN_ALCHEMY_POTENCY, MIN_ELEMENTAL_BONUS_DAMAGE, MIN_HAZARD_MITIGATION, MIN_POWER_MULTIPLIER,
    MIN_TEMPER_ATTACK_MULTIPLIER, brew_alchemy_tonic, brew_alchemy_tonic_json,
    canonical_reagent_ids, canonical_recipe_ids, resolve_crafting_recipe,
    resolve_crafting_recipe_json, temper_and_enchant_equipment, temper_and_enchant_equipment_json,
};
use seed_core::faction_economy_contracts::{CANONICAL_POLITIES, TradeCommodity};
use seed_core::seasonal_weather_and_hazards::{EnvironmentalHazardKind, WorldSeason};
use std::collections::{BTreeMap, BTreeSet};

fn full_stock(amount: u32) -> BTreeMap<TradeCommodity, u32> {
    let mut inv = BTreeMap::new();
    for &commodity in &TradeCommodity::ALL {
        inv.insert(commodity, amount);
    }
    inv
}

#[test]
fn enum_catalogs_wire_names_and_mappings_are_complete() {
    assert_eq!(CraftingStationKind::ALL.len(), 6);
    assert_eq!(ElementalInfusionKind::ALL.len(), 6);
    assert_eq!(ItemQualityTier::ALL.len(), 5);
    assert_eq!(ConsumableEffectKind::ALL.len(), 6);

    let station_ids: BTreeSet<&str> = CraftingStationKind::ALL.iter().map(|s| s.as_str()).collect();
    assert_eq!(station_ids.len(), 6);
    assert!(CraftingStationKind::AlchemyTable.supports_alchemy_brewing());
    assert!(CraftingStationKind::CookHearth.supports_alchemy_brewing());
    assert!(!CraftingStationKind::ForgeAnvil.supports_alchemy_brewing());
    assert!(CraftingStationKind::ForgeAnvil.supports_temper_and_enchant());
    assert!(CraftingStationKind::EnchantingAltar.supports_temper_and_enchant());
    assert!(!CraftingStationKind::CookHearth.supports_temper_and_enchant());

    let infusion_ids: BTreeSet<&str> = ElementalInfusionKind::ALL
        .iter()
        .map(|i| i.as_str())
        .collect();
    assert_eq!(infusion_ids.len(), 6);
    for &inf in &ElementalInfusionKind::ALL {
        assert!(!inf.label().is_empty());
        assert!(!inf.catalyst_commodity().as_str().is_empty());
        assert!(!inf.secondary_catalyst().as_str().is_empty());
        assert!(!inf.favored_season().as_str().is_empty());
    }

    for (idx, &tier) in ItemQualityTier::ALL.iter().enumerate() {
        assert_eq!(tier.rank() as usize, idx);
        assert_eq!(ItemQualityTier::from_rank(idx as u8), tier);
        assert!((MIN_POWER_MULTIPLIER..=MAX_POWER_MULTIPLIER).contains(&tier.power_multiplier_floor()));
        if idx > 0 {
            assert!(tier.power_multiplier_floor() > ItemQualityTier::ALL[idx - 1].power_multiplier_floor());
        }
    }
    assert_eq!(ItemQualityTier::from_rank(99), ItemQualityTier::Mythic);

    // The 5 active survival hazards are each countered by a dedicated consumable effect.
    let countered: BTreeSet<EnvironmentalHazardKind> = ConsumableEffectKind::ALL
        .iter()
        .map(|e| e.countered_hazard())
        .collect();
    for &hazard in &EnvironmentalHazardKind::ALL {
        assert!(
            countered.contains(&hazard),
            "hazard {:?} has no countering consumable effect",
            hazard
        );
    }

    assert_eq!(canonical_recipe_ids().len(), 12);
    assert_eq!(canonical_reagent_ids().len(), 12);
}

#[test]
fn crafting_resolves_all_six_stations_and_reaches_all_five_quality_tiers() {
    let station_recipes = [
        (CraftingStationKind::ForgeAnvil, "forge_ironthorn_longsword"),
        (CraftingStationKind::AlchemyTable, "alch_hearthfire_salve"),
        (CraftingStationKind::EnchantingAltar, "ench_astral_ward_glyph"),
        (CraftingStationKind::BowyerBench, "bow_heartwood_longbow"),
        (CraftingStationKind::JewelerBench, "jwl_copperanvil_signet"),
        (CraftingStationKind::CookHearth, "cook_harbor_spiced_chowder"),
    ];

    for (station, recipe_id) in station_recipes {
        let req = CraftingRecipeRequest {
            world_seed: 0xC1D3_2026_0022,
            recipe_id: recipe_id.to_string(),
            station,
            polity_id: Some(CANONICAL_POLITIES[0].to_string()),
            season: WorldSeason::HarvestAutumn,
            artisan_skill: 55,
            workbench_tier: 2,
            inventory: full_stock(10),
            quantity: 1,
            ..CraftingRecipeRequest::default()
        };
        let out = resolve_crafting_recipe(&req);
        assert!(out.succeeded, "recipe {recipe_id} failed: {:?}", out.failure_reason);
        assert_eq!(out.station_used, station);
        assert_eq!(out.required_station, station);
        assert!(!out.station_mismatch);
        assert!(!out.consumed_materials.is_empty());
        assert!(out.missing_materials.is_empty());
        assert!((MIN_POWER_MULTIPLIER..=MAX_POWER_MULTIPLIER).contains(&out.output_power_multiplier));
        assert!((0.0..=1.0).contains(&out.masterwork_chance));
        assert_eq!(out.quality_rank, out.quality_tier.rank());
    }

    // Sweep skill/tier/boons to confirm every ItemQualityTier (Common..=Mythic) is reachable.
    let configs = [
        (0u8, 1u8, false, None, WorldSeason::SpringBloom, 0.0f32),
        (45, 1, false, None, WorldSeason::SpringBloom, 0.0),
        (65, 2, false, Some("commonwealth_copperanvil"), WorldSeason::SpringBloom, 0.0),
        (85, 3, false, Some("commonwealth_copperanvil"), WorldSeason::DeepWinter, 0.0),
        (100, 3, true, Some("commonwealth_copperanvil"), WorldSeason::DeepWinter, 1.0),
    ];
    let mut seen_tiers: BTreeSet<ItemQualityTier> = BTreeSet::new();
    for (skill, tier, festival, polity, season, bias) in configs {
        let out = resolve_crafting_recipe(&CraftingRecipeRequest {
            world_seed: 42,
            recipe_id: "forge_ironthorn_longsword".to_string(),
            station: CraftingStationKind::ForgeAnvil,
            polity_id: polity.map(str::to_string),
            season,
            festival_boon_active: festival,
            artisan_skill: skill,
            workbench_tier: tier,
            inventory: full_stock(10),
            quality_bias_01: bias,
            quantity: 1,
            ..CraftingRecipeRequest::default()
        });
        assert!(out.succeeded);
        seen_tiers.insert(out.quality_tier);
    }
    assert_eq!(
        seen_tiers.len(),
        ItemQualityTier::ALL.len(),
        "expected all 5 quality tiers to be reachable, saw {seen_tiers:?}"
    );
}

#[test]
fn crafting_failure_is_non_destructive_and_reports_diagnostics() {
    let mut inv = BTreeMap::new();
    inv.insert(TradeCommodity::IronOre, 1);
    inv.insert(TradeCommodity::Timber, 0);

    let insufficient = resolve_crafting_recipe(&CraftingRecipeRequest {
        world_seed: 99,
        recipe_id: "forge_ironthorn_longsword".to_string(),
        station: CraftingStationKind::ForgeAnvil,
        inventory: inv.clone(),
        quantity: 2,
        ..CraftingRecipeRequest::default()
    });
    assert!(!insufficient.succeeded);
    assert_eq!(insufficient.failure_reason.as_deref(), Some("insufficient_materials"));
    assert_eq!(insufficient.output_quantity, 0);
    assert!(insufficient.consumed_materials.is_empty());
    assert_eq!(insufficient.remaining_inventory, inv);
    assert_eq!(insufficient.missing_materials.get(&TradeCommodity::IronOre), Some(&5));
    assert_eq!(insufficient.missing_materials.get(&TradeCommodity::Timber), Some(&2));

    let full = full_stock(10);
    let wrong_station = resolve_crafting_recipe(&CraftingRecipeRequest {
        world_seed: 99,
        recipe_id: "forge_ironthorn_longsword".to_string(),
        station: CraftingStationKind::CookHearth,
        inventory: full.clone(),
        ..CraftingRecipeRequest::default()
    });
    assert!(!wrong_station.succeeded);
    assert!(wrong_station.station_mismatch);
    assert_eq!(wrong_station.failure_reason.as_deref(), Some("station_mismatch"));
    assert_eq!(wrong_station.required_station, CraftingStationKind::ForgeAnvil);
    assert!(wrong_station.consumed_materials.is_empty());
    assert_eq!(wrong_station.remaining_inventory, full);

    let unknown = resolve_crafting_recipe(&CraftingRecipeRequest {
        recipe_id: "nonexistent_relic_plan".to_string(),
        inventory: full.clone(),
        ..CraftingRecipeRequest::default()
    });
    assert!(!unknown.succeeded);
    assert_eq!(unknown.failure_reason.as_deref(), Some("unknown_recipe"));
    assert_eq!(unknown.remaining_inventory, full);
}

#[test]
fn crafting_skill_and_workbench_tier_are_strictly_monotonic() {
    let base = CraftingRecipeRequest {
        world_seed: 777,
        recipe_id: "bow_heartwood_longbow".to_string(),
        station: CraftingStationKind::BowyerBench,
        polity_id: Some("concord_emerald_bough".to_string()),
        season: WorldSeason::SpringBloom,
        inventory: full_stock(20),
        ..CraftingRecipeRequest::default()
    };

    for tier in 1..=3 {
        let mut prev_chance = -1.0f32;
        let mut prev_power = -1.0f32;
        let mut prev_rank = 0u8;
        for skill in [0u8, 20, 40, 60, 80, 100] {
            let out = resolve_crafting_recipe(&CraftingRecipeRequest {
                artisan_skill: skill,
                workbench_tier: tier,
                ..base.clone()
            });
            assert!(out.succeeded);
            assert!(out.masterwork_chance >= prev_chance);
            assert!(out.output_power_multiplier >= prev_power);
            assert!(out.quality_rank >= prev_rank);
            prev_chance = out.masterwork_chance;
            prev_power = out.output_power_multiplier;
            prev_rank = out.quality_rank;
        }
    }

    for skill in [0u8, 50, 100] {
        let t1 = resolve_crafting_recipe(&CraftingRecipeRequest {
            artisan_skill: skill,
            workbench_tier: 1,
            ..base.clone()
        });
        let t2 = resolve_crafting_recipe(&CraftingRecipeRequest {
            artisan_skill: skill,
            workbench_tier: 2,
            ..base.clone()
        });
        let t3 = resolve_crafting_recipe(&CraftingRecipeRequest {
            artisan_skill: skill,
            workbench_tier: 3,
            ..base.clone()
        });
        assert!(t2.masterwork_chance >= t1.masterwork_chance);
        assert!(t3.masterwork_chance >= t2.masterwork_chance);
        assert!(t2.output_power_multiplier >= t1.output_power_multiplier);
        assert!(t3.output_power_multiplier >= t2.output_power_multiplier);
        assert!(t2.quality_rank >= t1.quality_rank);
        assert!(t3.quality_rank >= t2.quality_rank);
    }
}

#[test]
fn alchemy_synergy_hazard_mitigation_and_permutation_invariance() {
    // Reject wrong station and out-of-range reagent counts.
    let bad_station = brew_alchemy_tonic(&AlchemyBrewRequest {
        station: CraftingStationKind::ForgeAnvil,
        reagents: vec!["frost_edelweiss".to_string(), "karst_brine_crystal".to_string()],
        ..AlchemyBrewRequest::default()
    });
    assert!(!bad_station.succeeded);
    assert_eq!(bad_station.failure_reason.as_deref(), Some("station_mismatch"));

    let too_few = brew_alchemy_tonic(&AlchemyBrewRequest {
        reagents: vec!["frost_edelweiss".to_string()],
        ..AlchemyBrewRequest::default()
    });
    assert!(!too_few.succeeded);
    assert_eq!(too_few.failure_reason.as_deref(), Some("invalid_reagent_count"));

    let too_many = brew_alchemy_tonic(&AlchemyBrewRequest {
        reagents: vec![
            "frost_edelweiss".to_string(),
            "karst_brine_crystal".to_string(),
            "ember_cinder_cap".to_string(),
            "sunleaf_blossom".to_string(),
        ],
        ..AlchemyBrewRequest::default()
    });
    assert!(!too_many.succeeded);
    assert_eq!(too_many.failure_reason.as_deref(), Some("invalid_reagent_count"));

    // Permutation invariance across all 6 orderings of 3 reagents.
    let perms = [
        ["frost_edelweiss", "karst_brine_crystal", "sunleaf_blossom"],
        ["frost_edelweiss", "sunleaf_blossom", "karst_brine_crystal"],
        ["karst_brine_crystal", "frost_edelweiss", "sunleaf_blossom"],
        ["karst_brine_crystal", "sunleaf_blossom", "frost_edelweiss"],
        ["sunleaf_blossom", "frost_edelweiss", "karst_brine_crystal"],
        ["sunleaf_blossom", "karst_brine_crystal", "frost_edelweiss"],
    ];
    let baseline = brew_alchemy_tonic(&AlchemyBrewRequest {
        world_seed: 2026,
        station: CraftingStationKind::AlchemyTable,
        workbench_tier: 3,
        artisan_skill: 80,
        sub_biome_id: "alpine_frost_ridge".to_string(),
        season: WorldSeason::DeepWinter,
        reagents: perms[0].iter().map(|s| s.to_string()).collect(),
        catalyst: Some(TradeCommodity::IronOre),
        potency_bias_01: 0.25,
    });
    assert!(baseline.succeeded);
    assert_eq!(baseline.effect, ConsumableEffectKind::FrostResist);
    assert_eq!(baseline.mitigated_hazard, EnvironmentalHazardKind::HypothermiaCold);
    assert!(baseline.catalyst_synergy_active);
    assert_eq!(baseline.biome_reagent_matches, 1);
    assert_eq!(baseline.seasonal_bloom_matches, 2);
    assert!((MIN_ALCHEMY_POTENCY..=MAX_ALCHEMY_POTENCY).contains(&baseline.potency));
    assert!((MIN_ALCHEMY_DURATION_SECS..=MAX_ALCHEMY_DURATION_SECS).contains(&baseline.duration_seconds));
    assert!((MIN_HAZARD_MITIGATION..=MAX_HAZARD_MITIGATION).contains(&baseline.hazard_mitigation_rating));

    for perm in &perms[1..] {
        let candidate = brew_alchemy_tonic(&AlchemyBrewRequest {
            world_seed: 2026,
            station: CraftingStationKind::AlchemyTable,
            workbench_tier: 3,
            artisan_skill: 80,
            sub_biome_id: "alpine_frost_ridge".to_string(),
            season: WorldSeason::DeepWinter,
            reagents: perm.iter().map(|s| s.to_string()).collect(),
            catalyst: Some(TradeCommodity::IronOre),
            potency_bias_01: 0.25,
        });
        assert_eq!(candidate, baseline);
    }

    // Compare matched biome+season+catalyst against unmatched brew.
    let unmatched = brew_alchemy_tonic(&AlchemyBrewRequest {
        world_seed: 2026,
        station: CraftingStationKind::CookHearth,
        workbench_tier: 3,
        artisan_skill: 80,
        sub_biome_id: "amber_canyon_badlands".to_string(),
        season: WorldSeason::HighSummer,
        reagents: vec![
            "frost_edelweiss".to_string(),
            "karst_brine_crystal".to_string(),
            "sunleaf_blossom".to_string(),
        ],
        catalyst: None,
        potency_bias_01: 0.25,
    });
    assert!(unmatched.succeeded);
    assert!(baseline.potency > unmatched.potency);
    assert!(baseline.hazard_mitigation_rating > unmatched.hazard_mitigation_rating);
    assert!(baseline.duration_seconds > unmatched.duration_seconds);

    // Pure ArcaneFocus brew has 0.0 hazard mitigation.
    let arcane = brew_alchemy_tonic(&AlchemyBrewRequest {
        world_seed: 101,
        station: CraftingStationKind::AlchemyTable,
        workbench_tier: 2,
        artisan_skill: 70,
        sub_biome_id: "underdark_mycelium_cavern".to_string(),
        season: WorldSeason::DeepWinter,
        reagents: vec![
            "luminous_mycelium_spore".to_string(),
            "luminous_mycelium_spore".to_string(),
        ],
        catalyst: Some(TradeCommodity::ArcaneCrystal),
        potency_bias_01: 0.0,
    });
    assert!(arcane.succeeded);
    assert_eq!(arcane.effect, ConsumableEffectKind::ArcaneFocus);
    assert_eq!(arcane.mitigated_hazard, EnvironmentalHazardKind::None);
    assert_eq!(arcane.hazard_mitigation_rating, 0.0);
}

#[test]
fn equipment_tempering_cap_idempotency_and_all_six_infusions() {
    let real_weapons = [
        ("arc_wep_glacier_prism_staff", ElementalInfusionKind::Cryomancy, "arcane_focus"),
        ("arc_wep_pyroclasm_ember_wand", ElementalInfusionKind::Pyromancy, "arcane_focus"),
        ("c11_mhg_thunderhoof_capacitor_halberd", ElementalInfusionKind::Stormcall, "polearm"),
        ("arc_wep_emerald_briar_heart_staff", ElementalInfusionKind::Verdant, "arcane_focus"),
        ("bld_drow_serpentine_venom_kris", ElementalInfusionKind::Umbral, "swift_blade"),
        ("arc_wep_astral_orrery_scepter", ElementalInfusionKind::Astral, "arcane_focus"),
    ];

    for (weapon_id, infusion, expected_archetype) in real_weapons {
        let out = temper_and_enchant_equipment(&EquipmentTemperRequest {
            world_seed: 555,
            weapon_id: weapon_id.to_string(),
            current_temper_level: 0,
            target_temper_steps: 10,
            existing_infusion: None,
            requested_infusion: Some(infusion),
            station: CraftingStationKind::EnchantingAltar,
            station_tier: 3,
            artisan_skill: 100,
            season: infusion.favored_season(),
            catalysts: full_stock(10),
            available_gold: Some(50_000),
            enforce_costs: true,
            synergy_bias_01: 1.0,
        });
        assert!(out.succeeded, "temper failed for {weapon_id}: {:?}", out.failure_reason);
        assert_eq!(out.weapon_archetype, expected_archetype);
        assert_eq!(out.new_temper_level, MAX_TEMPER_LEVEL);
        assert!(out.at_temper_cap);
        assert!(out.infusion_changed);
        assert_eq!(out.active_infusion, Some(infusion));
        assert_eq!(out.quality_tier, ItemQualityTier::Mythic);
        assert!((MIN_TEMPER_ATTACK_MULTIPLIER..=MAX_TEMPER_ATTACK_MULTIPLIER).contains(&out.attack_multiplier));
        assert!((MIN_ELEMENTAL_BONUS_DAMAGE..=MAX_ELEMENTAL_BONUS_DAMAGE).contains(&out.elemental_bonus_damage));
        assert!(out.elemental_bonus_damage > 0.0);
        assert!(out.infusion_synergy_note.contains("innate rune"));
    }

    // Idempotent cap check at +10 with same infusion: zero cost, zero levels gained.
    let at_cap = temper_and_enchant_equipment(&EquipmentTemperRequest {
        world_seed: 555,
        weapon_id: "c9_wpn_northmarch_wolftooth_axe".to_string(),
        current_temper_level: 10,
        target_temper_steps: 5,
        existing_infusion: Some(ElementalInfusionKind::Pyromancy),
        requested_infusion: Some(ElementalInfusionKind::Pyromancy),
        station: CraftingStationKind::ForgeAnvil,
        station_tier: 3,
        artisan_skill: 100,
        season: WorldSeason::HighSummer,
        catalysts: full_stock(5),
        available_gold: Some(0),
        enforce_costs: true,
        synergy_bias_01: 0.0,
    });
    assert!(at_cap.succeeded);
    assert_eq!(at_cap.new_temper_level, MAX_TEMPER_LEVEL);
    assert_eq!(at_cap.levels_gained, 0);
    assert!(at_cap.at_temper_cap);
    assert!(!at_cap.infusion_changed);
    assert_eq!(at_cap.gold_cost, 0);
    assert!(at_cap.required_materials.is_empty());
    assert!(at_cap.consumed_materials.is_empty());
    assert_eq!(at_cap.remaining_catalysts, full_stock(5));
    assert_eq!(at_cap.attack_multiplier, MAX_TEMPER_ATTACK_MULTIPLIER);

    // Enforced catalyst shortage fails cleanly without consuming materials.
    let blocked = temper_and_enchant_equipment(&EquipmentTemperRequest {
        weapon_id: "c3_ca_wep_mithril_inlaid_greataxe".to_string(),
        current_temper_level: 4,
        target_temper_steps: 2,
        station: CraftingStationKind::ForgeAnvil,
        station_tier: 2,
        artisan_skill: 50,
        catalysts: BTreeMap::new(),
        enforce_costs: true,
        ..EquipmentTemperRequest::default()
    });
    assert!(!blocked.succeeded);
    assert_eq!(blocked.failure_reason.as_deref(), Some("insufficient_catalysts"));
    assert_eq!(blocked.new_temper_level, 4);
    assert!(blocked.consumed_materials.is_empty());
    assert!(blocked.missing_materials.contains_key(&TradeCommodity::MithrilIngot));

    // Invalid station and empty weapon ID reject cleanly.
    let bad_station = temper_and_enchant_equipment(&EquipmentTemperRequest {
        weapon_id: "bld_desert_curved_sun_scimitar".to_string(),
        station: CraftingStationKind::CookHearth,
        ..EquipmentTemperRequest::default()
    });
    assert!(!bad_station.succeeded);
    assert_eq!(bad_station.failure_reason.as_deref(), Some("station_mismatch"));

    let empty_id = temper_and_enchant_equipment(&EquipmentTemperRequest {
        weapon_id: "   ".to_string(),
        ..EquipmentTemperRequest::default()
    });
    assert!(!empty_id.succeeded);
    assert_eq!(empty_id.failure_reason.as_deref(), Some("empty_weapon_id"));
}

#[test]
fn non_finite_float_inputs_are_sanitized_to_finite_bounds() {
    for bad in [f32::NAN, f32::INFINITY, f32::NEG_INFINITY] {
        let craft = resolve_crafting_recipe(&CraftingRecipeRequest {
            world_seed: 12,
            recipe_id: "jwl_copperanvil_signet".to_string(),
            station: CraftingStationKind::JewelerBench,
            inventory: full_stock(5),
            quality_bias_01: bad,
            ..CraftingRecipeRequest::default()
        });
        assert!(craft.succeeded);
        assert!(craft.masterwork_chance.is_finite());
        assert!(craft.output_power_multiplier.is_finite());
        assert!((MIN_POWER_MULTIPLIER..=MAX_POWER_MULTIPLIER).contains(&craft.output_power_multiplier));

        let brew = brew_alchemy_tonic(&AlchemyBrewRequest {
            world_seed: 12,
            station: CraftingStationKind::AlchemyTable,
            reagents: vec![
                "ember_cinder_cap".to_string(),
                "amber_cactus_dew".to_string(),
            ],
            sub_biome_id: "amber_canyon_badlands".to_string(),
            season: WorldSeason::HighSummer,
            potency_bias_01: bad,
            ..AlchemyBrewRequest::default()
        });
        assert!(brew.succeeded);
        assert!(brew.potency.is_finite());
        assert!(brew.hazard_mitigation_rating.is_finite());
        assert!((MIN_ALCHEMY_POTENCY..=MAX_ALCHEMY_POTENCY).contains(&brew.potency));
        assert!((MIN_HAZARD_MITIGATION..=MAX_HAZARD_MITIGATION).contains(&brew.hazard_mitigation_rating));

        let temper = temper_and_enchant_equipment(&EquipmentTemperRequest {
            world_seed: 12,
            weapon_id: "c11_mhg_coralspine_turtle_towershield".to_string(),
            current_temper_level: 3,
            target_temper_steps: 2,
            requested_infusion: Some(ElementalInfusionKind::Astral),
            station: CraftingStationKind::ForgeAnvil,
            station_tier: 2,
            artisan_skill: 60,
            synergy_bias_01: bad,
            ..EquipmentTemperRequest::default()
        });
        assert!(temper.succeeded);
        assert!(temper.attack_multiplier.is_finite());
        assert!(temper.elemental_bonus_damage.is_finite());
        assert!((MIN_TEMPER_ATTACK_MULTIPLIER..=MAX_TEMPER_ATTACK_MULTIPLIER).contains(&temper.attack_multiplier));
        assert!((MIN_ELEMENTAL_BONUS_DAMAGE..=MAX_ELEMENTAL_BONUS_DAMAGE).contains(&temper.elemental_bonus_damage));
    }
}

#[test]
fn json_wire_wrappers_roundtrip_deterministically_and_reject_malformed_input() {
    let craft_req = CraftingRecipeRequest {
        world_seed: 31415,
        recipe_id: "ench_cinder_rune_scroll".to_string(),
        station: CraftingStationKind::EnchantingAltar,
        polity_id: Some("neutral_steppe_nomad_khanate".to_string()),
        season: WorldSeason::HighSummer,
        festival_boon_active: true,
        artisan_skill: 72,
        workbench_tier: 2,
        inventory: full_stock(8),
        quality_bias_01: 0.1,
        quantity: 2,
        ..CraftingRecipeRequest::default()
    };
    let craft_json_in = serde_json::to_string(&craft_req).unwrap_or_default();
    let craft_out_a = resolve_crafting_recipe_json(&craft_json_in).unwrap_or_default();
    let craft_out_b = resolve_crafting_recipe_json(&craft_json_in).unwrap_or_default();
    assert_eq!(craft_out_a, craft_out_b);
    let parsed_craft: CraftingRecipeOutcome =
        serde_json::from_str(&craft_out_a).unwrap_or_else(|_| resolve_crafting_recipe(&CraftingRecipeRequest::default()));
    assert!(parsed_craft.succeeded);
    assert_eq!(parsed_craft.output_quantity, 2);

    let brew_req = AlchemyBrewRequest {
        world_seed: 27182,
        station: CraftingStationKind::AlchemyTable,
        workbench_tier: 2,
        artisan_skill: 65,
        sub_biome_id: "mistfen_willow_mire".to_string(),
        season: WorldSeason::HarvestAutumn,
        reagents: vec![
            "willow_mire_reed".to_string(),
            "sea_salt_kelp".to_string(),
        ],
        catalyst: Some(TradeCommodity::Timber),
        potency_bias_01: 0.0,
    };
    let brew_json_in = serde_json::to_string(&brew_req).unwrap_or_default();
    let brew_out_a = brew_alchemy_tonic_json(&brew_json_in).unwrap_or_default();
    let brew_out_b = brew_alchemy_tonic_json(&brew_json_in).unwrap_or_default();
    assert_eq!(brew_out_a, brew_out_b);
    let parsed_brew: AlchemyBrewOutcome =
        serde_json::from_str(&brew_out_a).unwrap_or_else(|_| brew_alchemy_tonic(&AlchemyBrewRequest::default()));
    assert!(parsed_brew.succeeded);
    assert_eq!(parsed_brew.effect, ConsumableEffectKind::PoisonWard);

    let temper_req = EquipmentTemperRequest {
        world_seed: 16180,
        weapon_id: "c2_wep_emeraldbough_heartwood_longbow".to_string(),
        current_temper_level: 2,
        target_temper_steps: 3,
        existing_infusion: None,
        requested_infusion: Some(ElementalInfusionKind::Verdant),
        station: CraftingStationKind::EnchantingAltar,
        station_tier: 2,
        artisan_skill: 70,
        season: WorldSeason::SpringBloom,
        catalysts: full_stock(10),
        available_gold: Some(5000),
        enforce_costs: true,
        synergy_bias_01: 0.2,
    };
    let temper_json_in = serde_json::to_string(&temper_req).unwrap_or_default();
    let temper_out_a = temper_and_enchant_equipment_json(&temper_json_in).unwrap_or_default();
    let temper_out_b = temper_and_enchant_equipment_json(&temper_json_in).unwrap_or_default();
    assert_eq!(temper_out_a, temper_out_b);
    let parsed_temper: EquipmentTemperOutcome =
        serde_json::from_str(&temper_out_a).unwrap_or_else(|_| temper_and_enchant_equipment(&EquipmentTemperRequest::default()));
    assert!(parsed_temper.succeeded);
    assert_eq!(parsed_temper.new_temper_level, 5);
    assert_eq!(parsed_temper.active_infusion, Some(ElementalInfusionKind::Verdant));

    // Malformed and empty JSON must return clean Err diagnostics.
    assert!(resolve_crafting_recipe_json("").is_err());
    assert!(resolve_crafting_recipe_json("   ").is_err());
    assert!(resolve_crafting_recipe_json("{broken").is_err());
    assert!(brew_alchemy_tonic_json("").is_err());
    assert!(brew_alchemy_tonic_json("[]").is_err());
    assert!(temper_and_enchant_equipment_json("").is_err());
    assert!(temper_and_enchant_equipment_json("{\"weapon_id\": 123}").is_err());
}
