//! Wave 18 deterministic integration tests for the living ecosystem food-chain,
//! diurnal lair shift, and biome migration AI solver (`seed_core::ecosystem_migration`).

use seed_core::daily_jobs::{NpcSchedulePhase, SocietyWeather};
use seed_core::ecology_ai::{ALL_WILD_MONSTER_SPECIES, WildMonsterSpecies};
use seed_core::ecosystem_migration::{
    canonical_sub_biome_corridors, resolve_diurnal_lair_shift, resolve_predator_prey_encounter,
    step_biome_ecosystem_migration, BiomeEcologyPopulation, DiurnalActivityMode,
    DiurnalShiftDecision, EcologicalTrophicTier, MigrationDecision, MigrationReason,
    PredatorPreyDecision, PredatorPreyOutcome, CANONICAL_SUB_BIOMES,
    DEFENSIVE_CIRCLE_MIN_GROUP, DEFENSIVE_CIRCLE_PACK_GROUP, HUNGER_MIGRATION_THRESHOLD,
    OVERCROWDING_HEADCOUNT_THRESHOLD, THREAT_MIGRATION_THRESHOLD,
};
use seed_core::world_event_scheduler::WorldEventKind;
use std::collections::{BTreeSet, VecDeque};

fn pop(
    sub_biome_id: &str,
    species: WildMonsterSpecies,
    tier: EcologicalTrophicTier,
    headcount: u32,
    hunger_01: f32,
    threat_pressure_01: f32,
    home_lair_tier: u8,
) -> BiomeEcologyPopulation {
    BiomeEcologyPopulation {
        sub_biome_id: sub_biome_id.to_string(),
        species,
        tier,
        headcount,
        hunger_01,
        threat_pressure_01,
        home_lair_tier,
    }
}

fn circular_angle_diff_deg(a: f32, b: f32) -> f32 {
    let diff = (a - b).rem_euclid(360.0);
    diff.min(360.0 - diff)
}

#[test]
fn canonical_corridor_graph_matches_json_is_symmetric_and_connected() {
    let json_path = concat!(
        env!("CARGO_MANIFEST_DIR"),
        "/../../godot/data/full_catalog_biome_rules.json"
    );
    let raw = std::fs::read_to_string(json_path);
    assert!(raw.is_ok(), "failed to read full_catalog_biome_rules.json");
    let parsed: serde_json::Value =
        serde_json::from_str(&raw.unwrap_or_default()).unwrap_or(serde_json::Value::Null);
    let sub_obj = parsed
        .get("sub_biomes")
        .and_then(|v| v.as_object());
    assert!(sub_obj.is_some(), "missing sub_biomes object");
    if let Some(map) = sub_obj {
        let json_keys: BTreeSet<String> = map.keys().cloned().collect();
        let rust_keys: BTreeSet<String> =
            CANONICAL_SUB_BIOMES.iter().map(|s| (*s).to_string()).collect();
        assert_eq!(rust_keys, json_keys);
    }

    // Symmetry check + case/whitespace normalization check.
    for &b in &CANONICAL_SUB_BIOMES {
        let neighbors = canonical_sub_biome_corridors(b);
        assert!(!neighbors.is_empty(), "{b} must have at least one corridor");
        for &n in neighbors {
            assert_ne!(b, n, "self-loop on {b}");
            let back = canonical_sub_biome_corridors(n);
            assert!(back.contains(&b), "missing symmetric corridor {n} -> {b}");
        }
    }
    assert_eq!(
        canonical_sub_biome_corridors("  Birch_Sunlit_Grove "),
        canonical_sub_biome_corridors("birch_sunlit_grove")
    );
    assert!(canonical_sub_biome_corridors("unknown_biome").is_empty());

    // Full graph connectivity via BFS.
    let mut visited = BTreeSet::new();
    let mut queue = VecDeque::new();
    visited.insert(CANONICAL_SUB_BIOMES[0]);
    queue.push_back(CANONICAL_SUB_BIOMES[0]);
    while let Some(cur) = queue.pop_front() {
        for &next in canonical_sub_biome_corridors(cur) {
            if visited.insert(next) {
                queue.push_back(next);
            }
        }
    }
    assert_eq!(visited.len(), CANONICAL_SUB_BIOMES.len());
}

#[test]
fn diurnal_lair_shifts_cover_nocturnal_herds_storms_ashfall_and_elementals() {
    // Nocturnal undead, bats, and spiders prowl at dusk/night and shelter in lairs at midday.
    for (sp, tier) in [
        (WildMonsterSpecies::Skeleton, EcologicalTrophicTier::NocturnalStalker),
        (WildMonsterSpecies::Ghoul, EcologicalTrophicTier::NocturnalStalker),
        (WildMonsterSpecies::Ghost, EcologicalTrophicTier::NocturnalStalker),
        (WildMonsterSpecies::Vampire, EcologicalTrophicTier::NocturnalStalker),
        (WildMonsterSpecies::GiantBat, EcologicalTrophicTier::NocturnalStalker),
        (WildMonsterSpecies::CaveSpider, EcologicalTrophicTier::NocturnalStalker),
        (WildMonsterSpecies::SilversilkSpider, EcologicalTrophicTier::NocturnalStalker),
    ] {
        let eve = resolve_diurnal_lair_shift(
            sp,
            tier,
            NpcSchedulePhase::Evening,
            SocietyWeather::Clear,
            false,
        );
        let night = resolve_diurnal_lair_shift(
            sp,
            tier,
            NpcSchedulePhase::Night,
            SocietyWeather::Clear,
            false,
        );
        let midday = resolve_diurnal_lair_shift(
            sp,
            tier,
            NpcSchedulePhase::Midday,
            SocietyWeather::Clear,
            false,
        );
        assert_eq!(eve.mode, DiurnalActivityMode::NocturnalProwl, "{sp:?} evening");
        assert_eq!(night.mode, DiurnalActivityMode::NocturnalProwl, "{sp:?} night");
        assert_eq!(midday.mode, DiurnalActivityMode::LairResting, "{sp:?} midday");
        assert!(night.visibility_weight_01 > midday.visibility_weight_01);
        assert!(night.preferred_cover_distance_m > midday.preferred_cover_distance_m);
    }

    // Herds graze openly at dawn/morning/midday, rest at night, and shelter in storm/ashfall.
    let herd_dawn = resolve_diurnal_lair_shift(
        WildMonsterSpecies::WildBoar,
        EcologicalTrophicTier::ForagerHerd,
        NpcSchedulePhase::Dawn,
        SocietyWeather::Clear,
        false,
    );
    let herd_midday = resolve_diurnal_lair_shift(
        WildMonsterSpecies::WildBoar,
        EcologicalTrophicTier::ForagerHerd,
        NpcSchedulePhase::Midday,
        SocietyWeather::Clear,
        false,
    );
    let herd_night = resolve_diurnal_lair_shift(
        WildMonsterSpecies::WildBoar,
        EcologicalTrophicTier::ForagerHerd,
        NpcSchedulePhase::Night,
        SocietyWeather::Clear,
        false,
    );
    let herd_storm = resolve_diurnal_lair_shift(
        WildMonsterSpecies::WildBoar,
        EcologicalTrophicTier::ForagerHerd,
        NpcSchedulePhase::Morning,
        SocietyWeather::Storm,
        false,
    );
    let herd_ash = resolve_diurnal_lair_shift(
        WildMonsterSpecies::WildBoar,
        EcologicalTrophicTier::ForagerHerd,
        NpcSchedulePhase::Morning,
        SocietyWeather::Clear,
        true,
    );
    assert_eq!(herd_dawn.mode, DiurnalActivityMode::ForagingOpen);
    assert_eq!(herd_midday.mode, DiurnalActivityMode::ForagingOpen);
    assert_eq!(herd_night.mode, DiurnalActivityMode::LairResting);
    assert_eq!(herd_storm.mode, DiurnalActivityMode::StormSheltering);
    assert_eq!(herd_ash.mode, DiurnalActivityMode::StormSheltering);
    assert!(herd_dawn.visibility_weight_01 > herd_storm.visibility_weight_01);

    // Crepuscular pack predator (wolf) patrols at dawn, rests at midday, prowls at night.
    let wolf_dawn = resolve_diurnal_lair_shift(
        WildMonsterSpecies::Wolf,
        EcologicalTrophicTier::PackPredator,
        NpcSchedulePhase::Dawn,
        SocietyWeather::Clear,
        false,
    );
    let wolf_midday = resolve_diurnal_lair_shift(
        WildMonsterSpecies::Wolf,
        EcologicalTrophicTier::PackPredator,
        NpcSchedulePhase::Midday,
        SocietyWeather::Clear,
        false,
    );
    let wolf_night = resolve_diurnal_lair_shift(
        WildMonsterSpecies::Wolf,
        EcologicalTrophicTier::PackPredator,
        NpcSchedulePhase::Night,
        SocietyWeather::Clear,
        false,
    );
    assert_eq!(wolf_dawn.mode, DiurnalActivityMode::ActivePatrol);
    assert_eq!(wolf_midday.mode, DiurnalActivityMode::LairResting);
    assert_eq!(wolf_night.mode, DiurnalActivityMode::NocturnalProwl);

    // FireElemental thrives in dry ashfall yet shelters from rain/storm.
    let fire_ash = resolve_diurnal_lair_shift(
        WildMonsterSpecies::FireElemental,
        EcologicalTrophicTier::ApexTerritorial,
        NpcSchedulePhase::Midday,
        SocietyWeather::Clear,
        true,
    );
    let fire_storm = resolve_diurnal_lair_shift(
        WildMonsterSpecies::FireElemental,
        EcologicalTrophicTier::ApexTerritorial,
        NpcSchedulePhase::Midday,
        SocietyWeather::Storm,
        false,
    );
    assert_eq!(fire_ash.mode, DiurnalActivityMode::ActivePatrol);
    assert_eq!(fire_storm.mode, DiurnalActivityMode::StormSheltering);

    // IceElemental resists snow/storm yet shelters during ashfall.
    let ice_storm = resolve_diurnal_lair_shift(
        WildMonsterSpecies::IceElemental,
        EcologicalTrophicTier::ApexTerritorial,
        NpcSchedulePhase::Midday,
        SocietyWeather::Storm,
        false,
    );
    let ice_ash = resolve_diurnal_lair_shift(
        WildMonsterSpecies::IceElemental,
        EcologicalTrophicTier::ApexTerritorial,
        NpcSchedulePhase::Midday,
        SocietyWeather::Clear,
        true,
    );
    assert_eq!(ice_storm.mode, DiurnalActivityMode::ActivePatrol);
    assert_eq!(ice_ash.mode, DiurnalActivityMode::StormSheltering);

    // Fearless undead ignore storm shelter pressure.
    let skel_storm = resolve_diurnal_lair_shift(
        WildMonsterSpecies::Skeleton,
        EcologicalTrophicTier::NocturnalStalker,
        NpcSchedulePhase::Night,
        SocietyWeather::Storm,
        true,
    );
    assert_eq!(skel_storm.mode, DiurnalActivityMode::NocturnalProwl);

    // Sweep every species x tier x phase x weather for bounded finite outputs.
    for &sp in &ALL_WILD_MONSTER_SPECIES {
        for tier in EcologicalTrophicTier::ALL {
            for phase in NpcSchedulePhase::ALL {
                for weather in [
                    SocietyWeather::Clear,
                    SocietyWeather::Rain,
                    SocietyWeather::Storm,
                    SocietyWeather::Snow,
                ] {
                    let res = resolve_diurnal_lair_shift(sp, tier, phase, weather, false);
                    assert!(res.visibility_weight_01.is_finite());
                    assert!((0.0..=1.0).contains(&res.visibility_weight_01));
                    assert!(res.preferred_cover_distance_m.is_finite());
                    assert!(res.preferred_cover_distance_m > 0.0);
                }
            }
        }
    }
}

#[test]
fn predator_prey_encounters_resolve_all_six_outcomes() {
    let mut outcomes = BTreeSet::new();

    // 1. Ignore: out of range, zero group size, prey-vs-prey, same non-apex species.
    let far = resolve_predator_prey_encounter(
        WildMonsterSpecies::Wolf,
        EcologicalTrophicTier::PackPredator,
        WildMonsterSpecies::WildBoar,
        EcologicalTrophicTier::ForagerHerd,
        4,
        120.0,
        200.0,
        42,
    );
    assert_eq!(far.outcome, PredatorPreyOutcome::Ignore);
    assert_eq!(far.pursuit_duration_s, 0.0);
    outcomes.insert(far.outcome);

    let empty = resolve_predator_prey_encounter(
        WildMonsterSpecies::Wolf,
        EcologicalTrophicTier::PackPredator,
        WildMonsterSpecies::Crow,
        EcologicalTrophicTier::AmbientPrey,
        0,
        90.0,
        5.0,
        42,
    );
    assert_eq!(empty.outcome, PredatorPreyOutcome::Ignore);

    let same_pack = resolve_predator_prey_encounter(
        WildMonsterSpecies::Wolf,
        EcologicalTrophicTier::PackPredator,
        WildMonsterSpecies::Wolf,
        EcologicalTrophicTier::PackPredator,
        4,
        90.0,
        10.0,
        42,
    );
    assert_eq!(same_pack.outcome, PredatorPreyOutcome::Ignore);

    let peaceful = resolve_predator_prey_encounter(
        WildMonsterSpecies::Crow,
        EcologicalTrophicTier::AmbientPrey,
        WildMonsterSpecies::WildBoar,
        EcologicalTrophicTier::ForagerHerd,
        3,
        45.0,
        8.0,
        42,
    );
    assert_eq!(peaceful.outcome, PredatorPreyOutcome::Ignore);

    // 2. HerdFleeDownwind: small herd spots approaching wolf at outer alert band.
    let flee = resolve_predator_prey_encounter(
        WildMonsterSpecies::Wolf,
        EcologicalTrophicTier::PackPredator,
        WildMonsterSpecies::WildBoar,
        EcologicalTrophicTier::ForagerHerd,
        3,
        215.0,
        36.0,
        99,
    );
    assert_eq!(flee.outcome, PredatorPreyOutcome::HerdFleeDownwind);
    assert!(
        circular_angle_diff_deg(flee.flee_bearing_deg, 215.0) <= 8.5,
        "expected downwind bearing near 215 deg, got {}",
        flee.flee_bearing_deg
    );
    outcomes.insert(flee.outcome);

    // 3. DefensiveCircle: large herd vs solitary hunter (>= 5) and massive herd vs pack (>= 10).
    let circle_solitary = resolve_predator_prey_encounter(
        WildMonsterSpecies::Bear,
        EcologicalTrophicTier::PackPredator,
        WildMonsterSpecies::WildBoar,
        EcologicalTrophicTier::ForagerHerd,
        DEFENSIVE_CIRCLE_MIN_GROUP,
        180.0,
        12.0,
        77,
    );
    assert_eq!(circle_solitary.outcome, PredatorPreyOutcome::DefensiveCircle);
    assert_eq!(circle_solitary.flee_bearing_deg, 0.0);
    outcomes.insert(circle_solitary.outcome);

    let circle_pack = resolve_predator_prey_encounter(
        WildMonsterSpecies::Wolf,
        EcologicalTrophicTier::PackPredator,
        WildMonsterSpecies::WildBoar,
        EcologicalTrophicTier::ForagerHerd,
        DEFENSIVE_CIRCLE_PACK_GROUP,
        180.0,
        12.0,
        77,
    );
    assert_eq!(circle_pack.outcome, PredatorPreyOutcome::DefensiveCircle);

    // 4. PackAmbushHunt: wolves closing on small herd within ambush distance.
    let ambush = resolve_predator_prey_encounter(
        WildMonsterSpecies::Wolf,
        EcologicalTrophicTier::PackPredator,
        WildMonsterSpecies::WildBoar,
        EcologicalTrophicTier::ForagerHerd,
        3,
        180.0,
        14.0,
        123,
    );
    assert_eq!(ambush.outcome, PredatorPreyOutcome::PackAmbushHunt);
    assert!(ambush.pursuit_duration_s >= 18.0);
    outcomes.insert(ambush.outcome);

    // 5. ApexTerritorialClash: equal apex beasts clash (including same species).
    let clash = resolve_predator_prey_encounter(
        WildMonsterSpecies::Dragonkin,
        EcologicalTrophicTier::ApexTerritorial,
        WildMonsterSpecies::Griffin,
        EcologicalTrophicTier::ApexTerritorial,
        1,
        30.0,
        24.0,
        555,
    );
    assert_eq!(clash.outcome, PredatorPreyOutcome::ApexTerritorialClash);
    assert!(clash.pursuit_duration_s >= 25.0);
    outcomes.insert(clash.outcome);

    let same_apex_clash = resolve_predator_prey_encounter(
        WildMonsterSpecies::Bear,
        EcologicalTrophicTier::ApexTerritorial,
        WildMonsterSpecies::Bear,
        EcologicalTrophicTier::ApexTerritorial,
        1,
        30.0,
        18.0,
        555,
    );
    assert_eq!(
        same_apex_clash.outcome,
        PredatorPreyOutcome::ApexTerritorialClash
    );

    // 6. ScavengeRetreat: weaker raider encounters apex beast and pulls back downwind.
    let retreat = resolve_predator_prey_encounter(
        WildMonsterSpecies::Goblin,
        EcologicalTrophicTier::CampRaider,
        WildMonsterSpecies::Troll,
        EcologicalTrophicTier::ApexTerritorial,
        1,
        355.0,
        20.0,
        321,
    );
    assert_eq!(retreat.outcome, PredatorPreyOutcome::ScavengeRetreat);
    assert!(circular_angle_diff_deg(retreat.flee_bearing_deg, 355.0) <= 8.5);
    outcomes.insert(retreat.outcome);

    assert_eq!(outcomes.len(), PredatorPreyOutcome::ALL.len());
}

#[test]
fn multi_biome_migration_waves_trigger_all_reasons_along_canonical_edges() {
    let mut seen_reasons = BTreeSet::new();

    // 1. HungerForagePush: hungry boars on low-forage highlands move toward lush neighbor.
    let hunger_pops = vec![pop(
        "highland_windswept_larch",
        WildMonsterSpecies::WildBoar,
        EcologicalTrophicTier::ForagerHerd,
        10,
        HUNGER_MIGRATION_THRESHOLD + 0.25,
        0.1,
        1,
    )];
    let hunger_res = step_biome_ecosystem_migration(
        &hunger_pops,
        SocietyWeather::Clear,
        false,
        None,
        5,
        1001,
    );
    assert_eq!(hunger_res.len(), 1);
    assert_eq!(hunger_res[0].reason, MigrationReason::HungerForagePush);
    assert!(canonical_sub_biome_corridors(&hunger_res[0].from_sub_biome)
        .contains(&hunger_res[0].to_sub_biome.as_str()));
    assert_eq!(hunger_res[0].to_sub_biome, "birch_sunlit_grove");
    seen_reasons.insert(hunger_res[0].reason);

    // 2. ThreatEvacuation: high threat evacuates pack, while apex below 0.85 stays put.
    let threat_pops = vec![
        pop(
            "birch_sunlit_grove",
            WildMonsterSpecies::Wolf,
            EcologicalTrophicTier::PackPredator,
            6,
            0.2,
            THREAT_MIGRATION_THRESHOLD + 0.25,
            2,
        ),
        pop(
            "birch_sunlit_grove",
            WildMonsterSpecies::Bear,
            EcologicalTrophicTier::ApexTerritorial,
            1,
            0.2,
            0.78,
            3,
        ),
    ];
    let threat_res = step_biome_ecosystem_migration(
        &threat_pops,
        SocietyWeather::Clear,
        false,
        None,
        5,
        1001,
    );
    assert_eq!(threat_res.len(), 1);
    assert_eq!(threat_res[0].species, WildMonsterSpecies::Wolf);
    assert_eq!(threat_res[0].reason, MigrationReason::ThreatEvacuation);
    seen_reasons.insert(threat_res[0].reason);

    // 3. StormAshfallRefuge: ashfall drives non-fire wildlife out of cinder thicket toward shelter.
    let ash_pops = vec![
        pop(
            "cinder_charred_thicket",
            WildMonsterSpecies::WildBoar,
            EcologicalTrophicTier::ForagerHerd,
            8,
            0.2,
            0.2,
            1,
        ),
        pop(
            "cinder_charred_thicket",
            WildMonsterSpecies::FireElemental,
            EcologicalTrophicTier::ApexTerritorial,
            2,
            0.0,
            0.1,
            3,
        ),
    ];
    let ash_res = step_biome_ecosystem_migration(
        &ash_pops,
        SocietyWeather::Clear,
        true,
        None,
        6,
        2002,
    );
    assert_eq!(ash_res.len(), 1);
    assert_eq!(ash_res[0].species, WildMonsterSpecies::WildBoar);
    assert_eq!(ash_res[0].reason, MigrationReason::StormAshfallRefuge);
    assert_eq!(ash_res[0].to_sub_biome, "deepwell_salt_karst_darkriver");
    seen_reasons.insert(ash_res[0].reason);

    // 4. RaidStagingAdvance & EventPressureShift under WarbandRaidMarch.
    let raid_pops = vec![
        pop(
            "highland_windswept_larch",
            WildMonsterSpecies::Orc,
            EcologicalTrophicTier::CampRaider,
            8,
            0.2,
            0.2,
            2,
        ),
        pop(
            "steppe_windgrass_plateau",
            WildMonsterSpecies::WildBoar,
            EcologicalTrophicTier::ForagerHerd,
            9,
            0.1,
            0.2,
            0,
        ),
    ];
    let raid_res = step_biome_ecosystem_migration(
        &raid_pops,
        SocietyWeather::Clear,
        false,
        Some(WorldEventKind::WarbandRaidMarch),
        7,
        3003,
    );
    assert_eq!(raid_res.len(), 2);
    for d in &raid_res {
        assert!(canonical_sub_biome_corridors(&d.from_sub_biome)
            .contains(&d.to_sub_biome.as_str()));
        seen_reasons.insert(d.reason);
    }
    assert!(raid_res.iter().any(|d| d.reason == MigrationReason::RaidStagingAdvance));
    assert!(raid_res.iter().any(|d| d.reason == MigrationReason::EventPressureShift));

    // 5. SideWellDeepBreach pushes subterranean predators upward to surface corridors.
    let breach_pops = vec![pop(
        "underdark_mycelium_cavern",
        WildMonsterSpecies::SilversilkSpider,
        EcologicalTrophicTier::NocturnalStalker,
        5,
        0.1,
        0.1,
        3,
    )];
    let breach_res = step_biome_ecosystem_migration(
        &breach_pops,
        SocietyWeather::Clear,
        false,
        Some(WorldEventKind::SideWellDeepBreach),
        8,
        4004,
    );
    assert_eq!(breach_res.len(), 1);
    assert_eq!(breach_res[0].reason, MigrationReason::EventPressureShift);
    assert_ne!(breach_res[0].to_sub_biome, "deepwell_salt_karst_darkriver");

    // 6. OvercrowdingDispersal: high headcount splits outward to less crowded neighbor.
    let crowd_pops = vec![pop(
        "birch_sunlit_grove",
        WildMonsterSpecies::GiantRat,
        EcologicalTrophicTier::AmbientPrey,
        OVERCROWDING_HEADCOUNT_THRESHOLD + 8,
        0.1,
        0.1,
        1,
    )];
    let crowd_res = step_biome_ecosystem_migration(
        &crowd_pops,
        SocietyWeather::Clear,
        false,
        None,
        9,
        5005,
    );
    assert_eq!(crowd_res.len(), 1);
    assert_eq!(crowd_res[0].reason, MigrationReason::OvercrowdingDispersal);
    assert!(crowd_res[0].migrating_count >= 1 && crowd_res[0].migrating_count < 24);
    seen_reasons.insert(crowd_res[0].reason);

    // Calm WayfarerMerchantBivouac generates zero unsolicited migrations on calm populations.
    let calm_pops = vec![pop(
        "dawncrest_alluvial_farmland",
        WildMonsterSpecies::WildBoar,
        EcologicalTrophicTier::ForagerHerd,
        6,
        0.2,
        0.2,
        0,
    )];
    let calm_res = step_biome_ecosystem_migration(
        &calm_pops,
        SocietyWeather::Clear,
        false,
        Some(WorldEventKind::WayfarerMerchantBivouac),
        10,
        6006,
    );
    assert!(calm_res.is_empty());

    assert_eq!(seen_reasons.len(), MigrationReason::ALL.len());
}

#[test]
fn permutation_invariance_determinism_edge_safety_and_serde_roundtrip() {
    let forward = vec![
        pop("steppe_windgrass_plateau", WildMonsterSpecies::Wolf, EcologicalTrophicTier::PackPredator, 7, 0.85, 0.20, 2),
        pop("dawncrest_alluvial_farmland", WildMonsterSpecies::WildBoar, EcologicalTrophicTier::ForagerHerd, 18, 0.20, 0.15, 0),
        pop("mistfen_willow_mire", WildMonsterSpecies::Ghost, EcologicalTrophicTier::NocturnalStalker, 4, 0.0, 0.78, 2),
        pop("steppe_windgrass_plateau", WildMonsterSpecies::Wolf, EcologicalTrophicTier::PackPredator, 3, 0.50, 0.65, 1),
    ];
    let mut reversed = forward.clone();
    reversed.reverse();

    let res_a = step_biome_ecosystem_migration(
        &forward,
        SocietyWeather::Storm,
        false,
        Some(WorldEventKind::ApexBeastTerritoryHunt),
        12,
        998877,
    );
    let res_b = step_biome_ecosystem_migration(
        &reversed,
        SocietyWeather::Storm,
        false,
        Some(WorldEventKind::ApexBeastTerritoryHunt),
        12,
        998877,
    );
    let res_c = step_biome_ecosystem_migration(
        &forward,
        SocietyWeather::Storm,
        false,
        Some(WorldEventKind::ApexBeastTerritoryHunt),
        12,
        998877,
    );
    assert_eq!(res_a, res_b, "migration output must be permutation-invariant");
    assert_eq!(res_a, res_c, "migration output must be deterministic");
    assert!(!res_a.is_empty());

    // Empty, NaN, +/-Inf, negative, zero-headcount, and unknown-biome inputs never panic.
    assert!(step_biome_ecosystem_migration(&[], SocietyWeather::Clear, false, None, 0, 0).is_empty());
    let chaotic = vec![
        pop("nowhere_land", WildMonsterSpecies::Goblin, EcologicalTrophicTier::CampRaider, 5, f32::NAN, f32::INFINITY, 2),
        pop("birch_sunlit_grove", WildMonsterSpecies::Crow, EcologicalTrophicTier::AmbientPrey, 0, f32::NEG_INFINITY, f32::NAN, 1),
        pop("steppe_windgrass_plateau", WildMonsterSpecies::WildBoar, EcologicalTrophicTier::ForagerHerd, 6, f32::NAN, -5.0, 0),
    ];
    let chaotic_res = step_biome_ecosystem_migration(&chaotic, SocietyWeather::Clear, false, None, 1, 7);
    assert!(chaotic_res.is_empty());

    let nan_enc = resolve_predator_prey_encounter(
        WildMonsterSpecies::Wolf,
        EcologicalTrophicTier::PackPredator,
        WildMonsterSpecies::WildBoar,
        EcologicalTrophicTier::ForagerHerd,
        3,
        f32::NAN,
        f32::NAN,
        11,
    );
    assert_eq!(nan_enc.outcome, PredatorPreyOutcome::Ignore);
    assert!(nan_enc.flee_bearing_deg.is_finite());

    let neg_wind = resolve_predator_prey_encounter(
        WildMonsterSpecies::Wolf,
        EcologicalTrophicTier::PackPredator,
        WildMonsterSpecies::WildBoar,
        EcologicalTrophicTier::ForagerHerd,
        2,
        -45.0,
        -3.0,
        11,
    );
    assert!(neg_wind.flee_bearing_deg >= 0.0 && neg_wind.flee_bearing_deg < 360.0);

    // Serde JSON round-trips for all public DTOs.
    let shift = resolve_diurnal_lair_shift(
        WildMonsterSpecies::GiantBat,
        EcologicalTrophicTier::NocturnalStalker,
        NpcSchedulePhase::Night,
        SocietyWeather::Clear,
        false,
    );
    let shift_rt: Result<DiurnalShiftDecision, _> =
        serde_json::from_str(&serde_json::to_string(&shift).unwrap_or_default());
    assert_eq!(shift_rt.ok(), Some(shift));

    let enc_rt: Result<PredatorPreyDecision, _> =
        serde_json::from_str(&serde_json::to_string(&neg_wind).unwrap_or_default());
    assert_eq!(enc_rt.ok(), Some(neg_wind));

    let mig_rt: Result<Vec<MigrationDecision>, _> =
        serde_json::from_str(&serde_json::to_string(&res_a).unwrap_or_default());
    assert_eq!(mig_rt.ok(), Some(res_a));
}
