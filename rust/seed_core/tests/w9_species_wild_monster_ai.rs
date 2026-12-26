//! Wave 9 species-authentic wild monster AI doctrines integration tests.
//! Covers all 15 common wild & camp monster families (wolf, bear, wild_boar, slime,
//! cave_spider, giant_bat, lizardfolk, zombie, ghoul, ogre, troll, bandit, giant_rat,
//! goatman, werewolf) with deterministic combat & emergent daily behavior checks.

use seed_core::world_life::{
    all_species_ai_doctrines, decide_wild_monster_behavior, species_ai_doctrine,
    MonsterBehaviorKind, MonsterCircadian, MonsterSocialStructure, WildMonsterContext,
    WildMonsterSpecies, ALL_WILD_MONSTER_SPECIES,
};

#[test]
fn all_15_species_doctrines_are_distinct_non_idle_and_alias_resolved() {
    let docs = all_species_ai_doctrines();
    assert_eq!(docs.len(), 15);
    assert_eq!(ALL_WILD_MONSTER_SPECIES.len(), 15);

    for doc in &docs {
        assert_ne!(doc.primary_clip, "idle", "{} primary_clip must not be idle", doc.species.as_str());
        assert_ne!(doc.secondary_clip, "idle", "{} secondary_clip must not be idle", doc.species.as_str());
        assert_ne!(doc.fallback_clip, "idle", "{} fallback_clip must not be idle", doc.species.as_str());
        assert!(doc.alert_radius_m > 0.0);
        assert_eq!(
            WildMonsterSpecies::from_id(doc.species.as_str()),
            Some(doc.species)
        );
        // Deterministic round-trip through serde JSON
        let json = serde_json::to_string(doc).expect("serialize doctrine");
        let parsed = serde_json::from_str(&json).expect("deserialize doctrine");
        assert_eq!(doc, &parsed);
    }

    assert_eq!(WildMonsterSpecies::from_id("mossback_bear"), Some(WildMonsterSpecies::Bear));
    assert_eq!(WildMonsterSpecies::from_id("mire_slime"), Some(WildMonsterSpecies::Slime));
    assert_eq!(WildMonsterSpecies::from_id("lizardfolk_stalker"), Some(WildMonsterSpecies::Lizardfolk));
    assert_eq!(WildMonsterSpecies::from_id("cfam_giant_rat_elite"), Some(WildMonsterSpecies::GiantRat));
    assert_eq!(WildMonsterSpecies::from_id("unknown_critter"), None);
}

#[test]
fn wolf_pack_howl_encirclement_scent_track_and_alpha_fall_retreat() {
    // 1. Pack >= 2 with un-rallied target -> pack_howl rally
    let rally = decide_wild_monster_behavior(
        WildMonsterSpecies::Wolf,
        &WildMonsterContext {
            target_distance_m: Some(12.0),
            pack_count: 3,
            has_rallied: false,
            ..WildMonsterContext::default()
        },
    );
    assert_eq!(rally.behavior, MonsterBehaviorKind::WolfPackHowlRally);
    assert_eq!(rally.habit, "pack_howl");
    assert!(rally.rally_allies);

    // 2. Solo wolf with wounded target (<= 65% HP) still howls to summon pack
    let wounded = decide_wild_monster_behavior(
        WildMonsterSpecies::Wolf,
        &WildMonsterContext {
            target_distance_m: Some(10.0),
            target_hp_ratio: 0.55,
            pack_count: 1,
            has_rallied: false,
            ..WildMonsterContext::default()
        },
    );
    assert_eq!(wounded.behavior, MonsterBehaviorKind::WolfPackHowlRally);
    assert!(wounded.rally_allies);

    // 3. After rally with pack >= 2 -> encirclement flank with wolf_snarl_stalk
    let flank = decide_wild_monster_behavior(
        WildMonsterSpecies::Wolf,
        &WildMonsterContext {
            target_distance_m: Some(7.0),
            pack_count: 3,
            has_rallied: true,
            ..WildMonsterContext::default()
        },
    );
    assert_eq!(flank.behavior, MonsterBehaviorKind::WolfEncircleFlank);
    assert_eq!(flank.clip, "wolf_snarl_stalk");

    // 4. Scent tracking when no target visible
    let scent = decide_wild_monster_behavior(
        WildMonsterSpecies::Wolf,
        &WildMonsterContext {
            scent_trail_active: true,
            ..WildMonsterContext::default()
        },
    );
    assert_eq!(scent.behavior, MonsterBehaviorKind::WolfScentTrack);
    assert_eq!(scent.clip, "wolf_snarl_stalk");

    // 5. Retreat when alpha falls and HP is low
    let retreat = decide_wild_monster_behavior(
        WildMonsterSpecies::Wolf,
        &WildMonsterContext {
            target_distance_m: Some(6.0),
            alpha_alive: false,
            hp_ratio: 0.32,
            pack_count: 2,
            ..WildMonsterContext::default()
        },
    );
    assert_eq!(retreat.behavior, MonsterBehaviorKind::WolfAlphaFallRetreat);
    assert_eq!(retreat.clip, "run");
}

#[test]
fn bear_territorial_rear_roar_forage_and_solitary_engage() {
    let doc = species_ai_doctrine(WildMonsterSpecies::Bear);
    assert_eq!(doc.social, MonsterSocialStructure::Solitary);

    // Medium distance intruder -> bear_rear_roar warning before engaging
    let warn = decide_wild_monster_behavior(
        WildMonsterSpecies::Bear,
        &WildMonsterContext {
            target_distance_m: Some(9.0),
            has_warned: false,
            ..WildMonsterContext::default()
        },
    );
    assert_eq!(warn.behavior, MonsterBehaviorKind::BearTerritorialRearRoar);
    assert_eq!(warn.clip, "bear_rear_roar");
    assert!(!warn.rally_allies);

    // Already warned or close -> solitary maul
    let maul = decide_wild_monster_behavior(
        WildMonsterSpecies::Bear,
        &WildMonsterContext {
            target_distance_m: Some(3.5),
            has_warned: true,
            ..WildMonsterContext::default()
        },
    );
    assert_eq!(maul.behavior, MonsterBehaviorKind::BearSolitaryMaul);
    assert!(!maul.rally_allies);

    // River / berry foraging
    let forage = decide_wild_monster_behavior(
        WildMonsterSpecies::Bear,
        &WildMonsterContext {
            river_or_berry_nearby: true,
            ..WildMonsterContext::default()
        },
    );
    assert_eq!(forage.behavior, MonsterBehaviorKind::BearRiverBerryForage);
    assert_eq!(forage.clip, "graze");
}

#[test]
fn wild_boar_wallow_root_and_cornered_or_piglet_tusk_charge() {
    let wallow = decide_wild_monster_behavior(
        WildMonsterSpecies::WildBoar,
        &WildMonsterContext {
            mud_nearby: true,
            ..WildMonsterContext::default()
        },
    );
    assert_eq!(wallow.behavior, MonsterBehaviorKind::BoarMudWallow);
    assert_eq!(wallow.clip, "boar_mud_wallow");

    let root = decide_wild_monster_behavior(
        WildMonsterSpecies::WildBoar,
        &WildMonsterContext {
            soil_nearby: true,
            ..WildMonsterContext::default()
        },
    );
    assert_eq!(root.behavior, MonsterBehaviorKind::BoarSnoutRootSoil);
    assert_eq!(root.habit, "snout_root_soil");

    let charge_cornered = decide_wild_monster_behavior(
        WildMonsterSpecies::WildBoar,
        &WildMonsterContext {
            target_distance_m: Some(5.0),
            cornered: true,
            ..WildMonsterContext::default()
        },
    );
    assert_eq!(charge_cornered.behavior, MonsterBehaviorKind::BoarCorneredTuskCharge);
    assert_eq!(charge_cornered.clip, "attack_charge");
    assert!(charge_cornered.knockback);

    let charge_piglets = decide_wild_monster_behavior(
        WildMonsterSpecies::WildBoar,
        &WildMonsterContext {
            target_distance_m: Some(6.0),
            protecting_young: true,
            ..WildMonsterContext::default()
        },
    );
    assert_eq!(charge_piglets.behavior, MonsterBehaviorKind::BoarCorneredTuskCharge);
}

#[test]
fn slime_absorb_low_hp_split_pulse_fire_salt_aversion_and_puddle_ambush() {
    let split = decide_wild_monster_behavior(
        WildMonsterSpecies::Slime,
        &WildMonsterContext {
            hp_ratio: 0.38,
            target_distance_m: Some(4.0),
            can_split: true,
            ..WildMonsterContext::default()
        },
    );
    assert_eq!(split.behavior, MonsterBehaviorKind::SlimeSplitPulse);
    assert_eq!(split.clip, "slime_split_pulse");
    assert!(split.triggers_split);

    let fire_retreat = decide_wild_monster_behavior(
        WildMonsterSpecies::Slime,
        &WildMonsterContext {
            hp_ratio: 0.30,
            fire_nearby: true,
            ..WildMonsterContext::default()
        },
    );
    assert_eq!(fire_retreat.behavior, MonsterBehaviorKind::SlimeFireSaltRetreat);
    assert!(fire_retreat.aversion_retreat);

    let salt_retreat = decide_wild_monster_behavior(
        WildMonsterSpecies::Slime,
        &WildMonsterContext {
            salt_nearby: true,
            ..WildMonsterContext::default()
        },
    );
    assert_eq!(salt_retreat.behavior, MonsterBehaviorKind::SlimeFireSaltRetreat);
    assert!(salt_retreat.aversion_retreat);

    let ambush = decide_wild_monster_behavior(
        WildMonsterSpecies::Slime,
        &WildMonsterContext {
            target_distance_m: Some(3.0),
            in_puddle: true,
            ..WildMonsterContext::default()
        },
    );
    assert_eq!(ambush.behavior, MonsterBehaviorKind::SlimePuddleAmbush);
    assert_eq!(ambush.clip, "slime_absorb");

    let absorb = decide_wild_monster_behavior(
        WildMonsterSpecies::Slime,
        &WildMonsterContext {
            scavenge_item_nearby: true,
            ..WildMonsterContext::default()
        },
    );
    assert_eq!(absorb.behavior, MonsterBehaviorKind::SlimeScavengeAbsorb);
    assert_eq!(absorb.clip, "slime_absorb");
}

#[test]
fn cave_spider_web_weave_drop_threat_rear_bite_and_torch_retreat() {
    let weave = decide_wild_monster_behavior(
        WildMonsterSpecies::CaveSpider,
        &WildMonsterContext {
            is_night: true,
            ..WildMonsterContext::default()
        },
    );
    assert_eq!(weave.behavior, MonsterBehaviorKind::SpiderWebWeave);
    assert_eq!(weave.habit, "web_weave");

    let drop = decide_wild_monster_behavior(
        WildMonsterSpecies::CaveSpider,
        &WildMonsterContext {
            target_distance_m: Some(5.0),
            on_ceiling_or_web: true,
            ambush_spent: false,
            ..WildMonsterContext::default()
        },
    );
    assert_eq!(drop.behavior, MonsterBehaviorKind::SpiderOverheadWebDrop);
    assert_eq!(drop.clip, "spider_web_drop");

    let rear = decide_wild_monster_behavior(
        WildMonsterSpecies::CaveSpider,
        &WildMonsterContext {
            target_distance_m: Some(4.0),
            on_ceiling_or_web: false,
            has_warned: false,
            ..WildMonsterContext::default()
        },
    );
    assert_eq!(rear.behavior, MonsterBehaviorKind::SpiderThreatRear);
    assert_eq!(rear.clip, "spider_threat_rear");

    let bite = decide_wild_monster_behavior(
        WildMonsterSpecies::CaveSpider,
        &WildMonsterContext {
            target_distance_m: Some(2.5),
            has_warned: true,
            ..WildMonsterContext::default()
        },
    );
    assert_eq!(bite.behavior, MonsterBehaviorKind::SpiderVenomBite);
    assert_eq!(bite.clip, "attack_bite");

    let flee = decide_wild_monster_behavior(
        WildMonsterSpecies::CaveSpider,
        &WildMonsterContext {
            target_distance_m: Some(3.0),
            torch_nearby: true,
            ..WildMonsterContext::default()
        },
    );
    assert_eq!(flee.behavior, MonsterBehaviorKind::SpiderFireRetreat);
    assert!(flee.aversion_retreat);
}

#[test]
fn giant_bat_roost_screech_swoop_and_flash_scatter() {
    let roost = decide_wild_monster_behavior(
        WildMonsterSpecies::GiantBat,
        &WildMonsterContext {
            day_phase01: 0.50,
            is_night: false,
            ..WildMonsterContext::default()
        },
    );
    assert_eq!(roost.behavior, MonsterBehaviorKind::BatDiurnalRoostFold);
    assert_eq!(roost.habit, "roost_fold");

    let screech = decide_wild_monster_behavior(
        WildMonsterSpecies::GiantBat,
        &WildMonsterContext {
            is_night: true,
            target_distance_m: Some(8.0),
            target_disoriented: false,
            ..WildMonsterContext::default()
        },
    );
    assert_eq!(screech.behavior, MonsterBehaviorKind::BatEchoScreech);
    assert_eq!(screech.clip, "bat_echo_screech");
    assert!(screech.disorient);

    let swoop = decide_wild_monster_behavior(
        WildMonsterSpecies::GiantBat,
        &WildMonsterContext {
            is_night: true,
            target_distance_m: Some(5.0),
            target_disoriented: true,
            ..WildMonsterContext::default()
        },
    );
    assert_eq!(swoop.behavior, MonsterBehaviorKind::BatSwoopDive);
    assert_eq!(swoop.clip, "bat_swoop_dive");

    let flash = decide_wild_monster_behavior(
        WildMonsterSpecies::GiantBat,
        &WildMonsterContext {
            is_night: true,
            target_distance_m: Some(5.0),
            bright_flash: true,
            ..WildMonsterContext::default()
        },
    );
    assert_eq!(flash.behavior, MonsterBehaviorKind::BatFlashScatter);
    assert!(flash.aversion_retreat);
}

#[test]
fn lizardfolk_sun_bask_swim_ambush_and_tail_lash_disengage() {
    let bask = decide_wild_monster_behavior(
        WildMonsterSpecies::Lizardfolk,
        &WildMonsterContext {
            day_phase01: 0.50,
            flat_rock_nearby: true,
            ..WildMonsterContext::default()
        },
    );
    assert_eq!(bask.behavior, MonsterBehaviorKind::LizardSunBaskFlat);
    assert_eq!(bask.habit, "sun_bask_flat");

    let swim = decide_wild_monster_behavior(
        WildMonsterSpecies::Lizardfolk,
        &WildMonsterContext {
            target_distance_m: Some(5.5),
            in_water_or_marsh: true,
            ..WildMonsterContext::default()
        },
    );
    assert_eq!(swim.behavior, MonsterBehaviorKind::LizardSwimAmbush);
    assert_eq!(swim.clip, "lizard_swim_ambush");

    let tail = decide_wild_monster_behavior(
        WildMonsterSpecies::Lizardfolk,
        &WildMonsterContext {
            target_distance_m: Some(2.0),
            in_water_or_marsh: false,
            ..WildMonsterContext::default()
        },
    );
    assert_eq!(tail.behavior, MonsterBehaviorKind::LizardTailLashDisengage);
    assert_eq!(tail.clip, "attack_tail_sweep");
    assert_eq!(tail.habit, "tail_lash");
    assert!(tail.knockback);
}

#[test]
fn zombie_and_ghoul_are_fearless_shamble_lunge_and_corpse_feast() {
    for sp in [WildMonsterSpecies::Zombie, WildMonsterSpecies::Ghoul] {
        let doc = species_ai_doctrine(sp);
        assert!(doc.fearless);
        assert!(!doc.needs_food);
        assert!(!doc.needs_sleep);

        let lunge = decide_wild_monster_behavior(
            sp,
            &WildMonsterContext {
                target_distance_m: Some(3.0),
                morale: 0,
                hp_ratio: 0.15,
                ..WildMonsterContext::default()
            },
        );
        assert_eq!(lunge.behavior, MonsterBehaviorKind::UndeadShambleLunge);
        assert_eq!(lunge.clip, "shamble_lunge");
        assert!(lunge.morale_break_immune);

        let feast = decide_wild_monster_behavior(
            sp,
            &WildMonsterContext {
                has_fallen_corpse: true,
                ..WildMonsterContext::default()
            },
        );
        assert_eq!(feast.behavior, MonsterBehaviorKind::UndeadCorpseFeast);
        assert_eq!(feast.clip, "corpse_feast");
    }
}

#[test]
fn ogre_and_troll_boulder_heave_heavy_slam_and_troll_fire_blocked_regen() {
    let ogre_boulder = decide_wild_monster_behavior(
        WildMonsterSpecies::Ogre,
        &WildMonsterContext {
            target_distance_m: Some(9.0),
            ..WildMonsterContext::default()
        },
    );
    assert_eq!(ogre_boulder.behavior, MonsterBehaviorKind::BruteBoulderHeave);
    assert_eq!(ogre_boulder.clip, "boulder_heave");

    let ogre_slam = decide_wild_monster_behavior(
        WildMonsterSpecies::Ogre,
        &WildMonsterContext {
            target_distance_m: Some(2.5),
            ..WildMonsterContext::default()
        },
    );
    assert_eq!(ogre_slam.behavior, MonsterBehaviorKind::BruteHeavySlam);
    assert_eq!(ogre_slam.clip, "attack_stomp");

    // Troll below 40% HP without recent fire hit -> troll_regen_crouch
    let troll_regen = decide_wild_monster_behavior(
        WildMonsterSpecies::Troll,
        &WildMonsterContext {
            hp_ratio: 0.34,
            target_distance_m: Some(8.0),
            recent_fire_hit_sec: None,
            ..WildMonsterContext::default()
        },
    );
    assert_eq!(troll_regen.behavior, MonsterBehaviorKind::TrollRegenCrouch);
    assert_eq!(troll_regen.clip, "troll_regen_crouch");
    assert!(troll_regen.triggers_regen);
    assert!(!troll_regen.regen_blocked_by_fire);

    // Troll below 40% HP WITH recent fire hit (3s < 8s) -> regen BLOCKED, heaves boulder instead
    let troll_burned = decide_wild_monster_behavior(
        WildMonsterSpecies::Troll,
        &WildMonsterContext {
            hp_ratio: 0.34,
            target_distance_m: Some(8.0),
            recent_fire_hit_sec: Some(3.0),
            ..WildMonsterContext::default()
        },
    );
    assert_eq!(troll_burned.behavior, MonsterBehaviorKind::BruteBoulderHeave);
    assert!(!troll_burned.triggers_regen);
    assert!(troll_burned.regen_blocked_by_fire);
}

#[test]
fn bandit_whistle_parley_ransom_loot_retreat_and_tactical_flank() {
    let whistle = decide_wild_monster_behavior(
        WildMonsterSpecies::Bandit,
        &WildMonsterContext {
            target_distance_m: Some(15.0),
            is_lookout: true,
            camp_alarmed: false,
            ..WildMonsterContext::default()
        },
    );
    assert_eq!(whistle.behavior, MonsterBehaviorKind::BanditWhistleAlert);
    assert_eq!(whistle.clip, "bandit_whistle_signal");
    assert!(whistle.rally_allies);

    let ransom = decide_wild_monster_behavior(
        WildMonsterSpecies::Bandit,
        &WildMonsterContext {
            target_distance_m: Some(8.0),
            pack_count: 3,
            enemy_count: 1,
            can_parley_ransom: true,
            damaged: false,
            ..WildMonsterContext::default()
        },
    );
    assert_eq!(ransom.behavior, MonsterBehaviorKind::BanditParleyRansom);
    assert!(ransom.parley_ransom);

    let loot_flee = decide_wild_monster_behavior(
        WildMonsterSpecies::Bandit,
        &WildMonsterContext {
            target_distance_m: Some(8.0),
            pack_count: 2,
            enemy_count: 4,
            carrying_loot: true,
            ..WildMonsterContext::default()
        },
    );
    assert_eq!(loot_flee.behavior, MonsterBehaviorKind::BanditLootStealRetreat);
    assert!(loot_flee.aversion_retreat);
    assert_eq!(loot_flee.reason, "outnumbered_loot_steal_retreat");
}

#[test]
fn giant_rat_scurry_swarm_courage_and_isolated_scatter() {
    let raid = decide_wild_monster_behavior(
        WildMonsterSpecies::GiantRat,
        &WildMonsterContext {
            scavenge_item_nearby: true,
            ..WildMonsterContext::default()
        },
    );
    assert_eq!(raid.behavior, MonsterBehaviorKind::RatBurrowScurry);
    assert_eq!(raid.clip, "rat_burrow_scurry");

    let swarm = decide_wild_monster_behavior(
        WildMonsterSpecies::GiantRat,
        &WildMonsterContext {
            target_distance_m: Some(4.0),
            pack_count: 4,
            ..WildMonsterContext::default()
        },
    );
    assert_eq!(swarm.behavior, MonsterBehaviorKind::RatPackSwarmAttack);
    assert!(swarm.swarm_courage);

    let isolated = decide_wild_monster_behavior(
        WildMonsterSpecies::GiantRat,
        &WildMonsterContext {
            target_distance_m: Some(4.0),
            pack_count: 1,
            ..WildMonsterContext::default()
        },
    );
    assert_eq!(isolated.behavior, MonsterBehaviorKind::RatIsolatedPanicScatter);
    assert_eq!(isolated.clip, "rat_burrow_scurry");
    assert!(isolated.aversion_retreat);
}

#[test]
fn goatman_cliff_ram_butt_and_herd_horn_rally() {
    let ram = decide_wild_monster_behavior(
        WildMonsterSpecies::Goatman,
        &WildMonsterContext {
            target_distance_m: Some(6.0),
            has_high_ground: true,
            ram_spent: false,
            ..WildMonsterContext::default()
        },
    );
    assert_eq!(ram.behavior, MonsterBehaviorKind::GoatmanCliffRamButt);
    assert_eq!(ram.clip, "goatman_ram_butt");
    assert!(ram.knockback);

    let horn = decide_wild_monster_behavior(
        WildMonsterSpecies::Goatman,
        &WildMonsterContext {
            target_distance_m: Some(11.0),
            has_high_ground: false,
            ram_spent: true,
            pack_count: 3,
            has_rallied: false,
            ..WildMonsterContext::default()
        },
    );
    assert_eq!(horn.behavior, MonsterBehaviorKind::GoatmanHerdHornRally);
    assert_eq!(horn.habit, "horn");
    assert!(horn.rally_allies);
}

#[test]
fn werewolf_lunar_frenzy_vs_daylight_cautious_stalk() {
    let doc = species_ai_doctrine(WildMonsterSpecies::Werewolf);
    assert_eq!(doc.circadian, MonsterCircadian::Nocturnal);

    let howl = decide_wild_monster_behavior(
        WildMonsterSpecies::Werewolf,
        &WildMonsterContext {
            is_moonlight: true,
            target_distance_m: Some(10.0),
            has_rallied: false,
            ..WildMonsterContext::default()
        },
    );
    assert_eq!(howl.behavior, MonsterBehaviorKind::WerewolfLunarHowlFrenzy);
    assert!(howl.frenzy);
    assert!(howl.rally_allies);

    let pounce = decide_wild_monster_behavior(
        WildMonsterSpecies::Werewolf,
        &WildMonsterContext {
            is_night: true,
            target_distance_m: Some(5.0),
            has_rallied: true,
            ..WildMonsterContext::default()
        },
    );
    assert_eq!(pounce.behavior, MonsterBehaviorKind::WerewolfBleedPounce);
    assert!(pounce.frenzy);
    assert!(pounce.bleed);
    assert_eq!(pounce.clip, "attack_pounce");

    let daylight = decide_wild_monster_behavior(
        WildMonsterSpecies::Werewolf,
        &WildMonsterContext {
            day_phase01: 0.50,
            is_night: false,
            is_moonlight: false,
            target_distance_m: Some(10.0),
            ..WildMonsterContext::default()
        },
    );
    assert_eq!(daylight.behavior, MonsterBehaviorKind::WerewolfDaylightStalk);
    assert_eq!(daylight.clip, "wolf_snarl_stalk");
    assert!(!daylight.frenzy);
    assert!(daylight.cautious);
}
