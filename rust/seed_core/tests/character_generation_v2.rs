//! Integration verification suite for WP-AC14:
//! Deterministic Cultural NPC Identity, Appearance & Diverse Wardrobe Generator.
//!
//! Verifies:
//! 1. Bundled cultural wardrobe & palette catalog validation and strict text hygiene.
//! 2. Isolated appearance seed derivation (`derive_appearance_seed`) and ZERO mutation
//!    of legacy world RNG (`LegacyWorldRngStreams` + `SeedRng`).
//! 3. Bit-exact order invariance (`[A, B, C]` vs `[C, A, B]`) across single-NPC and
//!    settlement-wide anti-clone deduplication batches.
//! 4. Exact identity recovery across reloads and late-join resident stability.
//! 5. Steppe Nomad Plan A (Classic Deel) and Plan B (Falconer Light Armor) preservation.
//! 6. 200-citizen Freeport town diversity audit: zero twin-clone saturation, zero
//!    chancellor surcoat takeover, high facial/hair/height/palette/wardrobe variety.
//! 7. Honest capacity exhaustion detection (`appearance_pool_exhausted`).
//! 8. Six-stage candidate filtering (anatomy, slots, culture/role, climate/wealth,
//!    inventory, named NPC plot override) and all 17 playable races.
//! 9. Player creator `AppearanceDraft` commit/cancel semantics.

use std::collections::{BTreeMap, BTreeSet};

use seed_core::character_v2::appearance::{
    build_public_appearance_state, derive_appearance_seed, derive_appearance_seed_versioned,
    derive_domain_seeds, AppearanceDraft, AppearanceIdentityStore, CharacterGenerationCatalog,
    ClimateTag, UniformPolicy, WealthTier, BUNDLED_CULTURAL_WARDROBES_JSON,
    BUNDLED_PALETTE_SETS_JSON, DEFAULT_APPEARANCE_GENERATOR_VERSION,
};
use seed_core::character_v2::diversity::{
    DiversityConfig, DiversityError, DiversityTracker, PersonalIdentityKey,
    APPEARANCE_POOL_EXHAUSTED_CODE, LEGACY_CHANCELLOR_SURCOAT_ID,
};
use seed_core::character_v2::generator::{
    GenerationError, NamedNpcOverride, NpcAppearanceGenerator, NpcGenerationRequest,
};
use seed_core::character_v2::{
    contains_forbidden_text_hygiene, validate_appearance_recipe, validate_equipment_loadout,
    BodyArchetypeV2, BodyProfileRecipe, HairRenderVariant, MountSlot, SurfaceMarkKind,
    SurfaceMarkSpec,
};
use seed_core::rng::{LegacyWorldRngStreams, SeedRng, WORLD_RNG_STREAM_NAMES};

fn build_freeport_200_requests() -> Vec<NpcGenerationRequest> {
    let role_plan: [(&str, &str, ClimateTag, WealthTier, usize); 6] = [
        ("harbor", "harbor_wharf", ClimateTag::Maritime, WealthTier::Common, 42),
        ("merchant", "market_square", ClimateTag::Maritime, WealthTier::Prosperous, 36),
        ("smith", "forge_lane", ClimateTag::Temperate, WealthTier::Common, 28),
        ("guard", "citadel_gate", ClimateTag::Maritime, WealthTier::Common, 24),
        ("scholar", "lantern_quarter", ClimateTag::Temperate, WealthTier::Prosperous, 26),
        ("civilian", "market_square", ClimateTag::Maritime, WealthTier::Common, 44),
    ];

    let mut requests = Vec::with_capacity(200);
    let mut seq = 1usize;
    for (role, district, climate, wealth, count) in role_plan {
        for idx in 0..count {
            let npc_id = format!("npc_freeport_{role}_{seq:04}");
            let mut req = NpcGenerationRequest::new(npc_id, "freeport", role)
                .with_district(district)
                .with_climate(climate)
                .with_wealth(if idx % 7 == 0 && role == "civilian" {
                    WealthTier::Humble
                } else {
                    wealth
                });
            if role == "civilian" && idx % 3 == 1 {
                req = req.with_district("harbor_wharf");
            } else if role == "civilian" && idx % 3 == 2 {
                req = req.with_district("lantern_quarter");
            }
            requests.push(req);
            seq += 1;
        }
    }
    assert_eq!(requests.len(), 200);
    requests
}

#[test]
fn bundled_catalogs_validate_and_pass_character_hygiene() {
    let catalog = CharacterGenerationCatalog::bundled().expect("bundled catalog valid");
    assert_eq!(catalog.rig_profiles.playable_races.len(), 17);
    assert!(catalog.palette_sets.skin_palettes.len() >= 25);
    assert!(catalog.palette_sets.hair_palettes.len() >= 20);
    assert!(catalog.palette_sets.eye_iris_palettes.len() >= 14);
    assert!(catalog.palette_sets.regional_dye_palettes.len() >= 20);
    assert!(catalog.cultural_wardrobes.outfit_definitions.len() >= 30);

    // Ensure Steppe Plan A, Steppe Plan B, and all 5 required Freeport role pools exist.
    assert!(catalog.cultural_wardrobes.find_outfit("steppe_deel_a").is_some());
    assert!(catalog
        .cultural_wardrobes
        .find_outfit("steppe_falconer_b")
        .is_some());
    for role in ["harbor", "merchant", "smith", "guard", "scholar", "civilian"] {
        assert!(
            catalog.cultural_wardrobes.find_pool("freeport", role).is_some(),
            "missing freeport role pool '{role}'"
        );
    }

    // Strict text hygiene: zero emoji and zero spaced middle dot in data catalogs.
    assert!(!contains_forbidden_text_hygiene(BUNDLED_PALETTE_SETS_JSON));
    assert!(!contains_forbidden_text_hygiene(
        BUNDLED_CULTURAL_WARDROBES_JSON
    ));
}

#[test]
fn isolated_appearance_rng_has_zero_mutation_on_legacy_world_rng() {
    let world_seed = "cinder_crown_freeport_2026";
    let seed_a1 = derive_appearance_seed(world_seed, "npc_freeport_0001");
    let seed_a2 = derive_appearance_seed(world_seed, "npc_freeport_0001");
    let seed_b = derive_appearance_seed(world_seed, "npc_freeport_0002");
    let seed_v2 = derive_appearance_seed_versioned(world_seed, "npc_freeport_0001", 2)
        .expect("v2 seed");

    assert_eq!(seed_a1, seed_a2);
    assert_ne!(seed_a1, seed_b);
    assert_ne!(seed_a1, seed_v2);

    let domains = derive_domain_seeds(
        world_seed,
        "npc_freeport_0001",
        DEFAULT_APPEARANCE_GENERATOR_VERSION,
    )
    .expect("domain seeds");
    let unique_domains = BTreeSet::from([
        domains.face_seed,
        domains.body_seed,
        domains.hair_seed,
        domains.palette_seed,
        domains.wardrobe_seed,
        domains.accessory_seed,
    ]);
    assert_eq!(unique_domains.len(), 6, "all 6 domain sub-seeds must be distinct");

    // Snapshot legacy 6-stream WorldRngStreams and M1 SeedRng before generating 200 NPCs.
    let mut legacy_with_gen = LegacyWorldRngStreams::new(
        world_seed,
        1,
        1,
        0,
        "grand_freeport",
        Some("host_secret_alpha"),
        false,
    )
    .expect("legacy streams");
    let mut legacy_control = LegacyWorldRngStreams::new(
        world_seed,
        1,
        1,
        0,
        "grand_freeport",
        Some("host_secret_alpha"),
        false,
    )
    .expect("control streams");
    let mut seed_rng_with_gen = SeedRng::from_seed(0xC1AD_E420_2612_2201);
    let mut seed_rng_control = SeedRng::from_seed(0xC1AD_E420_2612_2201);

    let pre_snapshots: BTreeMap<&str, _> = WORLD_RNG_STREAM_NAMES
        .iter()
        .map(|&name| (name, legacy_with_gen.get_stream(name).unwrap().snapshot()))
        .collect();
    let pre_seed_rng_state = seed_rng_with_gen.state();

    // Run full 200-citizen settlement generation.
    let generator = NpcAppearanceGenerator::bundled().expect("generator");
    let requests = build_freeport_200_requests();
    let _pop = generator
        .generate_settlement_population(
            world_seed,
            "grand_freeport",
            &requests,
            &DiversityConfig::default(),
        )
        .expect("200-citizen generation succeeds");

    // Verify ZERO mutation of any legacy stream or SeedRng state.
    for &name in &WORLD_RNG_STREAM_NAMES {
        assert_eq!(
            legacy_with_gen.get_stream(name).unwrap().snapshot(),
            pre_snapshots[name],
            "legacy world stream '{name}' must remain untouched"
        );
        // Verify subsequent draws match the clean control bit-for-bit.
        for _ in 0..8 {
            assert_eq!(
                legacy_with_gen.get_stream_mut(name).unwrap().next_u32().unwrap(),
                legacy_control.get_stream_mut(name).unwrap().next_u32().unwrap(),
                "legacy stream '{name}' future sequence diverged"
            );
        }
    }
    assert_eq!(seed_rng_with_gen.state(), pre_seed_rng_state);
    for _ in 0..16 {
        assert_eq!(seed_rng_with_gen.next_u64(), seed_rng_control.next_u64());
    }
}

#[test]
fn order_invariance_abc_vs_cab_is_bit_exact_for_single_and_batch_generation() {
    let generator = NpcAppearanceGenerator::bundled().expect("generator");
    let world_seed = "order_invariance_world_77";

    let npc_a = NpcGenerationRequest::new("npc_freeport_alpha", "freeport", "harbor")
        .with_district("harbor_wharf")
        .with_climate(ClimateTag::Maritime);
    let npc_b = NpcGenerationRequest::new("npc_freeport_bravo", "freeport", "merchant")
        .with_district("harbor_wharf")
        .with_climate(ClimateTag::Maritime);
    let npc_c = NpcGenerationRequest::new("npc_freeport_charlie", "freeport", "smith")
        .with_district("harbor_wharf")
        .with_climate(ClimateTag::Maritime);

    // 1. Stateless single-NPC generation order [A, B, C] vs [C, A, B].
    let single_abc = [
        generator.generate_npc(world_seed, &npc_a).unwrap(),
        generator.generate_npc(world_seed, &npc_b).unwrap(),
        generator.generate_npc(world_seed, &npc_c).unwrap(),
    ];
    let single_cab = [
        generator.generate_npc(world_seed, &npc_c).unwrap(),
        generator.generate_npc(world_seed, &npc_a).unwrap(),
        generator.generate_npc(world_seed, &npc_b).unwrap(),
    ];
    assert_eq!(single_abc[0], single_cab[1]);
    assert_eq!(single_abc[1], single_cab[2]);
    assert_eq!(single_abc[2], single_cab[0]);

    // 2. Settlement anti-clone batch generation across all 6 permutations of [A, B, C].
    let cfg = DiversityConfig::default();
    let permutations = [
        vec![npc_a.clone(), npc_b.clone(), npc_c.clone()],
        vec![npc_a.clone(), npc_c.clone(), npc_b.clone()],
        vec![npc_b.clone(), npc_a.clone(), npc_c.clone()],
        vec![npc_b.clone(), npc_c.clone(), npc_a.clone()],
        vec![npc_c.clone(), npc_a.clone(), npc_b.clone()],
        vec![npc_c.clone(), npc_b.clone(), npc_a.clone()],
    ];

    let baseline = generator
        .generate_settlement_population(world_seed, "freeport_wharf", &permutations[0], &cfg)
        .expect("baseline batch");
    let baseline_json = serde_json::to_string(&baseline.identities_by_id).unwrap();

    for (perm_idx, perm) in permutations.iter().enumerate().skip(1) {
        let res = generator
            .generate_settlement_population(world_seed, "freeport_wharf", perm, &cfg)
            .expect("permuted batch");
        assert_eq!(
            res.identities_by_id, baseline.identities_by_id,
            "permutation #{perm_idx} diverged in recipe or loadout"
        );
        assert_eq!(
            serde_json::to_string(&res.identities_by_id).unwrap(),
            baseline_json,
            "permutation #{perm_idx} JSON bytes must be bit-exact"
        );
    }

    // 3. Large 200-citizen batch order invariance: forward vs reversed vs interleaved.
    let forward = build_freeport_200_requests();
    let mut reversed = forward.clone();
    reversed.reverse();
    let mut interleaved = Vec::with_capacity(forward.len());
    for i in 0..100 {
        interleaved.push(forward[199 - i].clone());
        interleaved.push(forward[i].clone());
    }

    let pop_fwd = generator
        .generate_settlement_population(world_seed, "grand_freeport", &forward, &cfg)
        .unwrap();
    let pop_rev = generator
        .generate_settlement_population(world_seed, "grand_freeport", &reversed, &cfg)
        .unwrap();
    let pop_mix = generator
        .generate_settlement_population(world_seed, "grand_freeport", &interleaved, &cfg)
        .unwrap();

    assert_eq!(pop_fwd.identities_by_id, pop_rev.identities_by_id);
    assert_eq!(pop_fwd.identities_by_id, pop_mix.identities_by_id);
}

#[test]
fn same_identity_exact_recovery_and_late_join_non_mutation() {
    let generator = NpcAppearanceGenerator::bundled().expect("generator");
    let world_seed = "identity_recovery_world_99";
    let cfg = DiversityConfig::default();

    let initial_requests: Vec<NpcGenerationRequest> = (1..=25)
        .map(|i| {
            NpcGenerationRequest::new(
                format!("npc_steppe_camp_{i:03}"),
                "steppe_nomad",
                if i % 2 == 0 { "scout" } else { "civilian" },
            )
            .with_district("khanate_south_camp")
            .with_climate(ClimateTag::Steppe)
        })
        .collect();

    let first_run = generator
        .generate_settlement_population(world_seed, "khanate_camp", &initial_requests, &cfg)
        .expect("initial camp");

    // Persist to JSON and restore from disk-like save payload.
    let saved_json = first_run.store.to_json_string().expect("serialize store");
    let mut reloaded_store =
        AppearanceIdentityStore::from_json_str(&saved_json).expect("deserialize store");

    // Rebuild live tracker from persisted identities (simulating chunk reload).
    let mut tracker = DiversityTracker::new("khanate_camp", cfg.clone());
    for id in reloaded_store.records.values() {
        tracker.register_identity(id);
    }

    // Reload every original NPC by stable_npc_id -> bit-exact recovery.
    for req in &initial_requests {
        let expected = first_run.identities_by_id.get(&req.stable_npc_id).unwrap();
        let recovered = generator
            .resolve_or_generate_resident(world_seed, req, &mut reloaded_store, &mut tracker)
            .expect("recover persisted npc");
        assert_eq!(&recovered, expected);
        assert_eq!(recovered.recipe.face_preset_id, expected.recipe.face_preset_id);
        assert_eq!(recovered.recipe.hairstyle_id, expected.recipe.hairstyle_id);
        assert_eq!(recovered.recipe.skin_tone_hex, expected.recipe.skin_tone_hex);
        assert_eq!(recovered.recipe.hair_color_hex, expected.recipe.hair_color_hex);
        assert_eq!(recovered.recipe.eye_iris_hex, expected.recipe.eye_iris_hex);
        assert_eq!(recovered.recipe.eyebrow_id, expected.recipe.eyebrow_id);
        assert_eq!(recovered.recipe.beard_id, expected.recipe.beard_id);
        assert_eq!(recovered.recipe.tattoo_scar_id, expected.recipe.tattoo_scar_id);
        assert_eq!(recovered.recipe.height_cm, expected.recipe.height_cm);
        assert_eq!(recovered.loadout, expected.loadout);
    }

    // Add 15 late-joining visitors: original 25 residents must remain 100% immutable and
    // late joiners must not clone any existing resident!
    for j in 26..=40 {
        let late_req = NpcGenerationRequest::new(
            format!("npc_steppe_camp_{j:03}"),
            "steppe_nomad",
            "scout",
        )
        .with_district("khanate_south_camp")
        .with_climate(ClimateTag::Steppe);
        let late_id = generator
            .resolve_or_generate_resident(world_seed, &late_req, &mut reloaded_store, &mut tracker)
            .expect("generate late joiner");
        assert!(validate_appearance_recipe(&late_id.recipe).is_ok());
        assert!(validate_equipment_loadout(&late_id.loadout, &late_id.recipe).is_ok());
    }

    assert_eq!(reloaded_store.len(), 40);
    for req in &initial_requests {
        assert_eq!(
            reloaded_store.get(&req.stable_npc_id).unwrap(),
            first_run.identities_by_id.get(&req.stable_npc_id).unwrap(),
            "late-joining NPCs must never mutate previously seen residents"
        );
    }
    let unique_sigs: BTreeSet<_> = reloaded_store
        .records
        .values()
        .map(|r| r.signature.clone())
        .collect();
    assert_eq!(unique_sigs.len(), 40, "all 40 residents must have unique signatures");
}

#[test]
fn steppe_nomad_scouts_preserve_plan_a_classic_deel_and_plan_b_falconer_armor() {
    let generator = NpcAppearanceGenerator::bundled().expect("generator");
    let requests: Vec<NpcGenerationRequest> = (1..=60)
        .map(|i| {
            NpcGenerationRequest::new(format!("npc_steppe_scout_{i:03}"), "steppe_nomad", "scout")
                .with_district("redsand_ridge")
                .with_climate(ClimateTag::Steppe)
        })
        .collect();

    let result = generator
        .generate_settlement_population(
            "steppe_world_seed_2026",
            "redsand_ridge",
            &requests,
            &DiversityConfig::default(),
        )
        .expect("steppe camp generation");

    assert_eq!(result.report.total_npcs, 60);
    assert_eq!(result.report.duplicate_full_signature_count, 0);
    assert_eq!(result.report.chancellor_surcoat_count, 0);

    let plan_a_count = result
        .report
        .outfit_id_histogram
        .get("steppe_deel_a")
        .copied()
        .unwrap_or(0);
    let plan_b_count = result
        .report
        .outfit_id_histogram
        .get("steppe_falconer_b")
        .copied()
        .unwrap_or(0);

    assert!(
        plan_a_count >= 15,
        "expected substantial Steppe Plan A Classic Deel representation, got {plan_a_count}"
    );
    assert!(
        plan_b_count >= 15,
        "expected substantial Steppe Plan B Falconer Light Armor representation, got {plan_b_count}"
    );
    assert_eq!(plan_a_count + plan_b_count, 60);

    let mut saw_plan_a_parts = false;
    let mut saw_plan_b_parts = false;
    let mut saw_hat_with_preserved_hair = false;

    for npc in &result.ordered_identities {
        assert!(validate_appearance_recipe(&npc.recipe).is_ok());
        assert!(validate_equipment_loadout(&npc.loadout, &npc.recipe).is_ok());
        assert_eq!(
            npc.loadout.hair_state.active_hairstyle_id, npc.recipe.hairstyle_id,
            "headwear must never overwrite persistent recipe hairstyleId"
        );
        if npc.loadout.hair_state.active_headwear_item_id.is_some()
            && npc.loadout.hair_state.render_variant == HairRenderVariant::UnderHat
        {
            saw_hat_with_preserved_hair = true;
        }

        let mounted: BTreeSet<String> = npc
            .loadout
            .worn_layers
            .iter_all()
            .map(|(_, _, item)| item.garment_id.clone())
            .collect();

        if npc.outfit_id == "steppe_deel_a" {
            for req_part in [
                "steppe_deel_inner",
                "steppe_deel_outer",
                "steppe_deel_belt",
                "steppe_deel_boots",
            ] {
                assert!(
                    mounted.contains(req_part),
                    "Plan A missing modular part '{req_part}'"
                );
            }
            saw_plan_a_parts = true;
        } else if npc.outfit_id == "steppe_falconer_b" {
            for req_part in [
                "steppe_falconer_inner",
                "steppe_falconer_breeches",
                "steppe_falconer_vest",
                "steppe_falconer_bracers",
                "steppe_falconer_boots",
            ] {
                assert!(
                    mounted.contains(req_part),
                    "Plan B missing modular part '{req_part}'"
                );
            }
            saw_plan_b_parts = true;
        }
    }

    assert!(saw_plan_a_parts);
    assert!(saw_plan_b_parts);
    assert!(saw_hat_with_preserved_hair);
}

#[test]
fn two_hundred_citizen_freeport_town_delivers_high_diversity_and_zero_clones() {
    let generator = NpcAppearanceGenerator::bundled().expect("generator");
    let requests = build_freeport_200_requests();
    let cfg = DiversityConfig::default();

    let result = generator
        .generate_settlement_population("grand_freeport_live_2026", "grand_freeport", &requests, &cfg)
        .expect("200-citizen Freeport generation must succeed");

    let r = &result.report;
    assert_eq!(r.total_npcs, 200);
    assert_eq!(
        r.unique_full_signatures, 200,
        "all 200 citizens must possess unique 12-field visible signatures"
    );
    assert_eq!(r.duplicate_full_signature_count, 0);
    assert_eq!(
        r.max_identical_visible_in_window, 0,
        "no consecutive 30-NPC district block may contain duplicate visible combinations"
    );
    assert_eq!(
        r.chancellor_surcoat_count, 0,
        "chancellor surcoat clone takeover must be permanently eliminated in Freeport"
    );

    // High visual diversity thresholds across all major dimensions.
    assert!(r.unique_races >= 8, "unique_races={} < 8", r.unique_races);
    assert!(r.unique_faces >= 12, "unique_faces={} < 12", r.unique_faces);
    assert!(
        r.unique_hairstyles >= 16,
        "unique_hairstyles={} < 16",
        r.unique_hairstyles
    );
    assert!(
        r.unique_eyebrows >= 8,
        "unique_eyebrows={} < 8",
        r.unique_eyebrows
    );
    assert!(r.unique_beards >= 6, "unique_beards={} < 6", r.unique_beards);
    assert!(
        r.unique_skin_palettes >= 10,
        "unique_skin_palettes={} < 10",
        r.unique_skin_palettes
    );
    assert!(
        r.unique_hair_colors >= 12,
        "unique_hair_colors={} < 12",
        r.unique_hair_colors
    );
    assert!(
        r.unique_iris_palettes >= 10,
        "unique_iris_palettes={} < 10",
        r.unique_iris_palettes
    );
    assert!(
        r.unique_height_cm >= 25,
        "unique_height_cm={} < 25",
        r.unique_height_cm
    );
    assert!(
        r.unique_body_shapes >= 10,
        "unique_body_shapes={} < 10",
        r.unique_body_shapes
    );
    assert!(
        r.unique_outfit_silhouettes >= 18,
        "unique_outfit_silhouettes={} < 18",
        r.unique_outfit_silhouettes
    );
    assert!(
        r.unique_upper_garments >= 18,
        "unique_upper_garments={} < 18",
        r.unique_upper_garments
    );
    assert!(
        r.unique_primary_dyes >= 10,
        "unique_primary_dyes={} < 10",
        r.unique_primary_dyes
    );
    assert!(
        r.max_single_upper_garment_share_pct < 15.0,
        "single upper garment dominated {:.2}% of town (>= 15%)",
        r.max_single_upper_garment_share_pct
    );

    // Every single citizen must satisfy fail-closed V2 recipe and loadout contracts.
    let mut guard_personals = BTreeSet::new();
    let mut guard_count = 0usize;
    for citizen in &result.ordered_identities {
        assert!(
            validate_appearance_recipe(&citizen.recipe).is_ok(),
            "recipe failed validation for {}",
            citizen.stable_npc_id
        );
        assert!(
            validate_equipment_loadout(&citizen.loadout, &citizen.recipe).is_ok(),
            "loadout failed validation for {}",
            citizen.stable_npc_id
        );
        assert_eq!(citizen.recipe.palette_channels.len(), 15);
        if citizen.role == "guard" {
            assert_eq!(citizen.uniform_policy, UniformPolicy::Uniform);
            guard_count += 1;
            let inserted =
                guard_personals.insert(PersonalIdentityKey::from_signature(&citizen.signature));
            assert!(
                inserted,
                "uniformed Freeport guards must still have distinct faces/hair/body/accessories"
            );
        }
    }
    assert_eq!(guard_count, 24);
}

#[test]
fn detects_appearance_pool_exhaustion_honestly_instead_of_cloning() {
    // Construct a minimal legal catalog with exact combinatorial capacity = 4 (2 faces x 2 hairs).
    let tiny_rig_json = r#"{
      "schemaVersion": 2,
      "rigVersion": "avatar20_face5_v2",
      "playableRaces": [
        {
          "raceId": "c2_rc_race_morningstar_human",
          "rigProfileId": "human_morningstar",
          "parentRaceId": "human",
          "sizeTier": "medium",
          "defaultArchetype": "standard",
          "allowedArchetypes": ["standard"],
          "heightPermilleRange": [1000, 1000],
          "shoulderPermilleRange": [1000, 1000],
          "waistPermilleRange": [1000, 1000],
          "musclePermilleRange": [1000, 1000],
          "referenceBodyM": { "stature": 1.76, "shoulderWidth": 0.44, "chestDepth": 0.25, "waistWidth": 0.33, "hipWidth": 0.36, "armLength": 0.74, "legLength": 0.88, "headScale": 1.0, "footPlaneY": 0.0 },
          "defaultEyePupilStyle": "round",
          "anatomicalTraits": ["human_ears"],
          "requiredAccommodations": [],
          "modularBaseline": "standard_humanoid_core"
        }
      ]
    }"#;

    let tiny_palettes_json = r##"{
      "schemaVersion": 2,
      "catalogVersion": "tiny-exhaust-test",
      "description": "Deliberately small pool to verify honest appearance_pool_exhausted detection.",
      "skinPalettes": [
        { "id": "skin_only_01", "skinBase": "#dfb18b", "skinWarm": "#cd956b", "skinShadow": "#a3704d", "allowedParentRaces": ["human"], "weight": 10 }
      ],
      "hairPalettes": [
        { "id": "hair_only_01", "hairBase": "#27221f", "hairHighlight": "#453d38", "browColor": "#221d1a", "beardColor": "#2a2420", "allowedParentRaces": ["human"], "weight": 10 }
      ],
      "eyeIrisPalettes": [
        { "id": "iris_only_01", "irisDark": "#2e5c99", "irisBright": "#649be0", "allowedParentRaces": ["human"], "weight": 10 }
      ],
      "browPalettes": [
        { "id": "brow_match_hair", "colorHex": null, "weight": 10 }
      ],
      "markPalettes": [],
      "regionalDyePalettes": [
        { "id": "dye_only_01", "regionTags": ["tiny_town"], "fabricPrimary": "#253e5c", "fabricTrim": "#c9a66b", "leather": "#4c3525", "metal": "#b08f54", "weight": 10 }
      ],
      "facePresets": [
        { "id": "tiny_face_01", "allowedParentRaces": ["human"], "weight": 10 },
        { "id": "tiny_face_02", "allowedParentRaces": ["human"], "weight": 10 }
      ],
      "hairstyles": [
        { "id": "tiny_hair_01", "cultureTags": ["all"], "weight": 10 },
        { "id": "tiny_hair_02", "cultureTags": ["all"], "weight": 10 }
      ],
      "eyebrows": [
        { "id": "tiny_brow_01", "weight": 10 }
      ],
      "beards": [
        { "id": null, "allowedParentRaces": ["human"], "weight": 10 }
      ],
      "surfaceMarks": [
        { "id": null, "kind": "freckle", "anchor": "face.cheek.L", "colorId": "none_color", "weight": 10 }
      ]
    }"##;

    let tiny_wardrobe_json = r#"{
      "schemaVersion": 2,
      "catalogVersion": "tiny-exhaust-test",
      "description": "Single outfit pool with capacity 4 for exhaustion proof.",
      "outfitDefinitions": [
        {
          "id": "tiny_tunic_outfit",
          "silhouetteTag": "tiny_tunic_sil",
          "cultureTags": ["tiny_town"],
          "climateTags": ["temperate"],
          "wealthTiers": ["common"],
          "rarity": "common",
          "compatibleRigProfiles": ["*"],
          "excludedTraits": [],
          "pieces": [
            { "garmentId": "c11_wda_hum_linen_farmer_tunic", "hostSlot": "upper_outfit", "mountSlots": ["outer_top"], "layer": 2 },
            { "garmentId": "shoe_common_patched_canvas_shoes", "hostSlot": "footwear_shoes", "mountSlots": ["foot.L", "foot.R"], "layer": 2 }
          ]
        }
      ],
      "accessoryPools": {},
      "culturalPools": [
        {
          "cultureId": "tiny_town",
          "factionId": "tiny_town",
          "role": "civilian",
          "allowedBodyProfiles": ["human_morningstar"],
          "raceWeights": [{ "raceId": "c2_rc_race_morningstar_human", "weight": 10 }],
          "uniformPolicy": "none",
          "requiredSlots": ["outer_top", "footwear"],
          "outfits": [{ "id": "tiny_tunic_outfit", "weight": 10 }],
          "paletteSets": ["dye_only_01"],
          "allowAccessoryVariation": false
        }
      ]
    }"#;

    let tiny_catalog =
        CharacterGenerationCatalog::from_json_strs(tiny_rig_json, tiny_palettes_json, tiny_wardrobe_json)
            .expect("tiny catalog valid");
    let generator = NpcAppearanceGenerator::new(tiny_catalog).expect("tiny generator");

    let sample_req = NpcGenerationRequest::new("npc_tiny_01", "tiny_town", "civilian");
    let cap = generator
        .evaluate_pool_capacity(&sample_req)
        .expect("capacity estimate");
    assert_eq!(cap.effective_capacity, 4, "exact capacity must equal 2x2 = 4");
    assert!(!cap.recommended_expansions().is_empty());

    // 4 NPCs succeed with all 4 distinct signatures.
    let four_reqs: Vec<_> = (1..=4)
        .map(|i| NpcGenerationRequest::new(format!("npc_tiny_{i:02}"), "tiny_town", "civilian"))
        .collect();
    let ok_four = generator
        .generate_settlement_population("tiny_seed", "tiny_village", &four_reqs, &DiversityConfig::default())
        .expect("4 unique NPCs fit exact capacity 4");
    assert_eq!(ok_four.report.unique_full_signatures, 4);
    assert_eq!(ok_four.report.duplicate_full_signature_count, 0);

    // 5th NPC MUST fail honestly with `appearance_pool_exhausted` (zero silent cloning).
    let mut five_reqs = four_reqs.clone();
    five_reqs.push(NpcGenerationRequest::new("npc_tiny_05", "tiny_town", "civilian"));
    let err = generator
        .generate_settlement_population("tiny_seed", "tiny_village", &five_reqs, &DiversityConfig::default())
        .expect_err("5th NPC must trigger appearance_pool_exhausted");

    match err {
        GenerationError::Diversity(DiversityError::AppearancePoolExhausted {
            reason_code,
            effective_capacity,
            registered_count,
            recommended_expansions,
            ..
        }) => {
            assert_eq!(reason_code, APPEARANCE_POOL_EXHAUSTED_CODE);
            assert_eq!(effective_capacity, 4);
            assert_eq!(registered_count, 4);
            assert!(!recommended_expansions.is_empty());
        }
        other => panic!("expected AppearancePoolExhausted, got {other:?}"),
    }

    // Explicitly plot-authorized twin succeeds even when pool is full.
    let mut five_with_plot_twin = four_reqs;
    five_with_plot_twin.push(
        NpcGenerationRequest::new("npc_tiny_05", "tiny_town", "civilian")
            .with_plot_authorized_twin(true),
    );
    let plot_ok = generator
        .generate_settlement_population(
            "tiny_seed",
            "tiny_village",
            &five_with_plot_twin,
            &DiversityConfig::default(),
        )
        .expect("plot-authorized twin is permitted");
    assert_eq!(plot_ok.ordered_identities.len(), 5);
}

#[test]
fn six_stage_filtering_anatomy_inventory_chancellor_rarity_and_named_npc_override() {
    let generator = NpcAppearanceGenerator::bundled().expect("generator");

    // Stage 1: Myconid-kin (`fungal_cap_crown`) never receives closed hats marked excluded.
    let myconid_reqs: Vec<_> = (1..=20)
        .map(|i| {
            NpcGenerationRequest::new(format!("npc_myconid_{i:02}"), "mistfen", "alchemist")
                .with_race("c2_rc_race_sporelight_myconid_kin")
        })
        .collect();
    let myc_pop = generator
        .generate_settlement_population(
            "mistfen_seed",
            "mistfen_market",
            &myconid_reqs,
            &DiversityConfig::default(),
        )
        .expect("myconid generation");
    for npc in &myc_pop.ordered_identities {
        for (_layer, slot, item) in npc.loadout.worn_layers.iter_all() {
            if slot == MountSlot::Hat || slot == MountSlot::Helmet {
                panic!(
                    "myconid '{}' with fungal_cap_crown should not wear excluded closed hat '{}'",
                    npc.stable_npc_id, item.garment_id
                );
            }
        }
    }

    // Stage 3/4: Chancellor surcoat appears ONLY in Morningstar rare noble chancellor role, never civilian.
    let ms_chancellors: Vec<_> = (1..=12)
        .map(|i| {
            NpcGenerationRequest::new(format!("npc_ms_chancellor_{i:02}"), "morningstar", "chancellor")
                .with_wealth(WealthTier::Noble)
        })
        .collect();
    let chan_pop = generator
        .generate_settlement_population(
            "ms_court_seed",
            "ms_court",
            &ms_chancellors,
            &DiversityConfig::default(),
        )
        .expect("chancellor court");
    assert!(
        chan_pop.report.chancellor_surcoat_count >= 1,
        "Morningstar noble chancellors may still wear chancellor regalia"
    );

    // Stage 5: Inventory restriction limits outfit strictly to owned garments.
    let owned = BTreeSet::from([
        "steppe_deel_inner".to_string(),
        "steppe_deel_outer".to_string(),
        "c2_ward_lower_steppe_embroidered_riding_trousers".to_string(),
        "steppe_deel_belt".to_string(),
        "steppe_deel_boots".to_string(),
    ]);
    let inv_req = NpcGenerationRequest::new("npc_inv_locked_01", "steppe_nomad", "scout")
        .with_available_inventory(owned.clone());
    let inv_npc = generator
        .generate_npc("inv_world", &inv_req)
        .expect("inventory-constrained scout");
    assert_eq!(inv_npc.outfit_id, "steppe_deel_a");
    for (_, _, item) in inv_npc.loadout.worn_layers.iter_all() {
        assert!(
            owned.contains(&item.garment_id),
            "equipped '{}' not present in available inventory",
            item.garment_id
        );
    }

    let empty_inv_req = NpcGenerationRequest::new("npc_inv_empty_01", "steppe_nomad", "scout")
        .with_available_inventory(BTreeSet::new());
    assert!(matches!(
        generator.generate_npc("inv_world", &empty_inv_req),
        Err(GenerationError::NoLegalOutfits { .. })
    ));

    // Stage 6: Named NPC plot override locks exact race, face, hair, outfit, dye, and hat.
    let named_req = NpcGenerationRequest::new("npc_named_temujin_khan", "steppe_nomad", "scout")
        .with_plot_override(NamedNpcOverride {
            race_id: Some("c2_rc_race_steppe_nomad_human".to_string()),
            face_preset_id: Some("steppe_face_02".to_string()),
            hairstyle_id: Some("c6_rc_hair_twin_braids".to_string()),
            eyebrow_id: Some("brow_angled_stern_05".to_string()),
            beard_id: Some(Some("beard_steppe_mustache".to_string())),
            forced_outfit_id: Some("steppe_falconer_b".to_string()),
            forced_dye_palette_id: Some("steppe_crimson".to_string()),
            forced_headwear_id: Some(Some("steppe_falconer_cap".to_string())),
        });
    let named = generator
        .generate_npc("story_world_seed", &named_req)
        .expect("named NPC");
    assert_eq!(named.recipe.race_id, "c2_rc_race_steppe_nomad_human");
    assert_eq!(named.recipe.face_preset_id, "steppe_face_02");
    assert_eq!(named.recipe.hairstyle_id, "c6_rc_hair_twin_braids");
    assert_eq!(named.recipe.eyebrow_id, "brow_angled_stern_05");
    assert_eq!(named.recipe.beard_id.as_deref(), Some("beard_steppe_mustache"));
    assert_eq!(named.outfit_id, "steppe_falconer_b");
    assert_eq!(named.dye_palette_id, "steppe_crimson");
    assert_eq!(
        named.loadout.inventory_slots.get("headwear_hat").and_then(|v| v.as_deref()),
        Some("steppe_falconer_cap")
    );
    assert_eq!(
        named.loadout.hair_state.active_hairstyle_id,
        "c6_rc_hair_twin_braids"
    );
    assert_eq!(
        named.loadout.hair_state.render_variant,
        HairRenderVariant::UnderHat
    );
    assert_ne!(
        named
            .loadout
            .inventory_slots
            .get("upper_outfit")
            .and_then(|v| v.as_deref()),
        Some(LEGACY_CHANCELLOR_SURCOAT_ID)
    );
}

#[test]
fn all_seventeen_playable_races_generate_valid_identities_and_public_state() {
    let generator = NpcAppearanceGenerator::bundled().expect("generator");
    let races: Vec<String> = generator
        .catalog()
        .rig_profiles
        .playable_races
        .iter()
        .map(|r| r.race_id.clone())
        .collect();
    assert_eq!(races.len(), 17);

    for (idx, race_id) in races.iter().enumerate() {
        let req = NpcGenerationRequest::new(
            format!("npc_allrace_{idx:02}"),
            "freeport",
            "civilian",
        )
        .with_race(race_id.clone());

        let generated = generator
            .generate_npc("all_17_races_seed", &req)
            .unwrap_or_else(|e| panic!("race '{race_id}' failed generation: {e}"));

        assert_eq!(&generated.recipe.race_id, race_id);
        assert!(validate_appearance_recipe(&generated.recipe).is_ok());
        assert!(validate_equipment_loadout(&generated.loadout, &generated.recipe).is_ok());

        let pub_state = build_public_appearance_state(
            &generated.recipe,
            &generated.loadout,
            &generator.catalog().cultural_wardrobes.catalog_version,
        );
        let serialized = serde_json::to_string(&pub_state).expect("serialize PublicAppearanceState");
        assert!(!contains_forbidden_text_hygiene(&serialized));
        assert_eq!(pub_state.actor_public_id, generated.stable_npc_id);
    }
}

#[test]
fn player_appearance_draft_commit_and_cancel_semantics() {
    let generator = NpcAppearanceGenerator::bundled().expect("generator");
    let base = generator
        .generate_npc(
            "player_creator_seed",
            &NpcGenerationRequest::new("player_hero_001", "steppe_nomad", "scout")
                .with_race("c2_rc_race_steppe_nomad_human"),
        )
        .expect("base player identity");

    let original_recipe = base.recipe.clone();

    // Cancel path: edits must not survive cancellation.
    let mut cancelled_draft = AppearanceDraft::begin(original_recipe.clone());
    cancelled_draft.set_face_preset("steppe_face_03");
    cancelled_draft.set_hairstyle("c6_rc_hair_high_ponytail");
    assert!(cancelled_draft.is_dirty());
    let restored = cancelled_draft.cancel();
    assert_eq!(restored, original_recipe);

    // Commit path: validates and bumps revision monotonically.
    let mut commit_draft = AppearanceDraft::begin(original_recipe.clone());
    commit_draft.set_face_preset("steppe_face_01");
    commit_draft.set_hairstyle("c6_rc_hair_twin_braids");
    commit_draft.set_eyebrow("brow_arched_03");
    commit_draft.set_beard(Some("beard_neat_trimmed".to_string()));
    commit_draft.set_body_profile(
        BodyProfileRecipe {
            profile_id: "steppe_standard".to_string(),
            archetype: BodyArchetypeV2::Stout,
            height_permille: 1100,
            shoulder_permille: 1120,
            waist_permille: 1020,
            hip_permille: Some(1030),
            muscle_permille: 1160,
        },
        1.76,
    );
    commit_draft.set_colors("#c99368", "#1b1817", "#8f511c", "#181514");
    commit_draft.set_primary_mark(Some(SurfaceMarkSpec {
        id: "scar_left_cheek_02".to_string(),
        kind: SurfaceMarkKind::Scar,
        anchor: "face.cheek.L".to_string(),
        color_id: "scar_healed_01".to_string(),
        color_hex: Some("#b17752".to_string()),
    }));

    let committed = commit_draft.commit().expect("valid draft commits");
    assert_eq!(committed.revision, original_recipe.revision + 1);
    assert_eq!(committed.height_cm, 194);
    assert_eq!(committed.face_preset_id, "steppe_face_01");
    assert_eq!(committed.hairstyle_id, "c6_rc_hair_twin_braids");
    assert!(validate_appearance_recipe(&committed).is_ok());

    // Fail-closed rejection on malformed hex color inside draft.
    let mut bad_draft = AppearanceDraft::begin(original_recipe);
    bad_draft.set_colors("not_a_hex", "#1b1817", "#8f511c", "#181514");
    assert!(bad_draft.commit().is_err());
}
