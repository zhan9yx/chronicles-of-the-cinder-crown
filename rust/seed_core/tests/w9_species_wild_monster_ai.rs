//! Species-authentic wild & camp monster AI doctrines integration tests.
//! Covers all 35 monster families (15 original wild/camp + 5 Wave 5 camp races +
//! 14 expansion/elemental families + standalone silversilk_spider covering all 4 spider
//! species) inside `seed_core::ecology_ai`, with deterministic combat, emergent daily
//! behavior, zero-side-effect `CausalTrace`, and non-`Additive` `ActionCue` checks.

use seed_core::action_vocab::ActionChannel;
use seed_core::causal_trace::CausalTrace;
use seed_core::ecology_ai::{
    all_species_ai_doctrines, decide_species_behavior, species_ai_doctrine, EcologyPlanner,
    MonsterBehaviorKind, MonsterCircadian, MonsterSocialStructure, WildMonsterContext,
    WildMonsterSpecies, ALL_WILD_MONSTER_SPECIES,
};

#[test]
fn all_35_species_doctrines_are_distinct_non_idle_alias_resolved_and_non_additive() {
    let docs = all_species_ai_doctrines();
    assert_eq!(docs.len(), 35);
    assert_eq!(ALL_WILD_MONSTER_SPECIES.len(), 35);

    for doc in &docs {
        assert_ne!(
            doc.primary_clip,
            "idle",
            "{} primary_clip must not be idle",
            doc.species.as_str()
        );
        assert_ne!(
            doc.secondary_clip,
            "idle",
            "{} secondary_clip must not be idle",
            doc.species.as_str()
        );
        assert_ne!(
            doc.fallback_clip,
            "idle",
            "{} fallback_clip must not be idle",
            doc.species.as_str()
        );
        assert!(doc.alert_radius_m > 0.0);
        assert_eq!(
            WildMonsterSpecies::from_id(doc.species.as_str()),
            Some(doc.species)
        );
        // Deterministic round-trip through serde JSON
        let json = serde_json::to_string(doc).expect("serialize doctrine");
        let parsed = serde_json::from_str(&json).expect("deserialize doctrine");
        assert_eq!(doc, &parsed);

        // Baseline decision resolves a non-Additive ActionCue with zero trace side effects
        let base_ctx = WildMonsterContext {
            tick: 17,
            ..WildMonsterContext::default()
        };
        let off = EcologyPlanner::decide_species_behavior("actor_a", doc.species, &base_ctx, None);
        let mut trace = CausalTrace::new(8);
        let on = EcologyPlanner::decide_species_behavior(
            "actor_a",
            doc.species,
            &base_ctx,
            Some(&mut trace),
        );
        assert_eq!(off, on, "CausalTrace must have zero side effects on {}", doc.species.as_str());
        assert_eq!(trace.len(), 1);
        assert_ne!(
            off.action_cue.channel,
            ActionChannel::Additive,
            "{} baseline ActionCue must not leak to Additive",
            doc.species.as_str()
        );
    }

    // Legacy and catalog aliases
    assert_eq!(WildMonsterSpecies::from_id("mossback_bear"), Some(WildMonsterSpecies::Bear));
    assert_eq!(WildMonsterSpecies::from_id("mire_slime"), Some(WildMonsterSpecies::Slime));
    assert_eq!(WildMonsterSpecies::from_id("lizardfolk_stalker"), Some(WildMonsterSpecies::Lizardfolk));
    assert_eq!(WildMonsterSpecies::from_id("cfam_giant_rat_elite"), Some(WildMonsterSpecies::GiantRat));
    assert_eq!(WildMonsterSpecies::from_id("goblin_scavenger"), Some(WildMonsterSpecies::Goblin));
    assert_eq!(WildMonsterSpecies::from_id("skeleton_warden"), Some(WildMonsterSpecies::Skeleton));
    assert_eq!(WildMonsterSpecies::from_id("cfam_dragonkin_base"), Some(WildMonsterSpecies::Dragonkin));
    assert_eq!(WildMonsterSpecies::from_id("cfam_wind_sprite_base"), Some(WildMonsterSpecies::WindSprite));
    assert_eq!(WildMonsterSpecies::from_id("cfam_crow_base"), Some(WildMonsterSpecies::Crow));
    // All 4 spider species in the repo resolve cleanly
    assert_eq!(WildMonsterSpecies::from_id("cave_spider"), Some(WildMonsterSpecies::CaveSpider));
    assert_eq!(WildMonsterSpecies::from_id("silversilk_spider"), Some(WildMonsterSpecies::SilversilkSpider));
    assert_eq!(WildMonsterSpecies::from_id("biolume_venomsilk_spider"), Some(WildMonsterSpecies::SilversilkSpider));
    assert_eq!(WildMonsterSpecies::from_id("venomsilk_spider"), Some(WildMonsterSpecies::SilversilkSpider));
    assert_eq!(WildMonsterSpecies::from_id("umbral_scythe_spider"), Some(WildMonsterSpecies::SilversilkSpider));
    assert_eq!(WildMonsterSpecies::from_id("unknown_critter"), None);
}

#[test]
fn wolf_pack_howl_encirclement_scent_track_and_alpha_fall_retreat() {
    let rally = decide_species_behavior(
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

    let wounded = decide_species_behavior(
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

    let flank = decide_species_behavior(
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

    let scent = decide_species_behavior(
        WildMonsterSpecies::Wolf,
        &WildMonsterContext {
            scent_trail_active: true,
            ..WildMonsterContext::default()
        },
    );
    assert_eq!(scent.behavior, MonsterBehaviorKind::WolfScentTrack);
    assert_eq!(scent.clip, "wolf_snarl_stalk");

    let retreat = decide_species_behavior(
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

    let warn = decide_species_behavior(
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

    let maul = decide_species_behavior(
        WildMonsterSpecies::Bear,
        &WildMonsterContext {
            target_distance_m: Some(3.5),
            has_warned: true,
            ..WildMonsterContext::default()
        },
    );
    assert_eq!(maul.behavior, MonsterBehaviorKind::BearSolitaryMaul);
    assert!(!maul.rally_allies);

    let forage = decide_species_behavior(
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
    let wallow = decide_species_behavior(
        WildMonsterSpecies::WildBoar,
        &WildMonsterContext {
            mud_nearby: true,
            ..WildMonsterContext::default()
        },
    );
    assert_eq!(wallow.behavior, MonsterBehaviorKind::BoarMudWallow);
    assert_eq!(wallow.clip, "boar_mud_wallow");

    let root = decide_species_behavior(
        WildMonsterSpecies::WildBoar,
        &WildMonsterContext {
            soil_nearby: true,
            ..WildMonsterContext::default()
        },
    );
    assert_eq!(root.behavior, MonsterBehaviorKind::BoarSnoutRootSoil);
    assert_eq!(root.habit, "snout_root_soil");

    let charge_cornered = decide_species_behavior(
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

    let charge_piglets = decide_species_behavior(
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
    let split = decide_species_behavior(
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

    let fire_retreat = decide_species_behavior(
        WildMonsterSpecies::Slime,
        &WildMonsterContext {
            hp_ratio: 0.30,
            fire_nearby: true,
            ..WildMonsterContext::default()
        },
    );
    assert_eq!(fire_retreat.behavior, MonsterBehaviorKind::SlimeFireSaltRetreat);
    assert!(fire_retreat.aversion_retreat);

    let salt_retreat = decide_species_behavior(
        WildMonsterSpecies::Slime,
        &WildMonsterContext {
            salt_nearby: true,
            ..WildMonsterContext::default()
        },
    );
    assert_eq!(salt_retreat.behavior, MonsterBehaviorKind::SlimeFireSaltRetreat);
    assert!(salt_retreat.aversion_retreat);

    let ambush = decide_species_behavior(
        WildMonsterSpecies::Slime,
        &WildMonsterContext {
            target_distance_m: Some(3.0),
            in_puddle: true,
            ..WildMonsterContext::default()
        },
    );
    assert_eq!(ambush.behavior, MonsterBehaviorKind::SlimePuddleAmbush);
    assert_eq!(ambush.clip, "slime_absorb");

    let absorb = decide_species_behavior(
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
fn cave_spider_and_silversilk_spider_cover_all_4_repo_spiders() {
    for sp in [
        WildMonsterSpecies::CaveSpider,
        WildMonsterSpecies::SilversilkSpider,
    ] {
        let weave = decide_species_behavior(
            sp,
            &WildMonsterContext {
                is_night: true,
                ..WildMonsterContext::default()
            },
        );
        assert_eq!(weave.behavior, MonsterBehaviorKind::SpiderWebWeave);
        assert_eq!(weave.habit, "web_weave");

        let drop = decide_species_behavior(
            sp,
            &WildMonsterContext {
                target_distance_m: Some(5.0),
                on_ceiling_or_web: true,
                ambush_spent: false,
                ..WildMonsterContext::default()
            },
        );
        assert_eq!(drop.behavior, MonsterBehaviorKind::SpiderOverheadWebDrop);
        assert_eq!(drop.clip, "spider_web_drop");

        let rear = decide_species_behavior(
            sp,
            &WildMonsterContext {
                target_distance_m: Some(4.0),
                on_ceiling_or_web: false,
                has_warned: false,
                ..WildMonsterContext::default()
            },
        );
        assert_eq!(rear.behavior, MonsterBehaviorKind::SpiderThreatRear);
        assert_eq!(rear.clip, "spider_threat_rear");

        let bite = decide_species_behavior(
            sp,
            &WildMonsterContext {
                target_distance_m: Some(2.5),
                has_warned: true,
                ..WildMonsterContext::default()
            },
        );
        assert_eq!(bite.behavior, MonsterBehaviorKind::SpiderVenomBite);
        assert_eq!(bite.clip, "attack_bite");

        let flee = decide_species_behavior(
            sp,
            &WildMonsterContext {
                target_distance_m: Some(3.0),
                torch_nearby: true,
                ..WildMonsterContext::default()
            },
        );
        assert_eq!(flee.behavior, MonsterBehaviorKind::SpiderFireRetreat);
        assert!(flee.aversion_retreat);
    }
}

#[test]
fn giant_bat_lizardfolk_undead_brutes_bandit_rat_goatman_and_werewolf() {
    // Giant Bat
    let roost = decide_species_behavior(
        WildMonsterSpecies::GiantBat,
        &WildMonsterContext {
            day_phase01: 0.50,
            is_night: false,
            ..WildMonsterContext::default()
        },
    );
    assert_eq!(roost.behavior, MonsterBehaviorKind::BatDiurnalRoostFold);
    assert_eq!(roost.habit, "roost_fold");

    let screech = decide_species_behavior(
        WildMonsterSpecies::GiantBat,
        &WildMonsterContext {
            is_night: true,
            target_distance_m: Some(8.0),
            target_disoriented: false,
            ..WildMonsterContext::default()
        },
    );
    assert_eq!(screech.behavior, MonsterBehaviorKind::BatEchoScreech);
    assert!(screech.disorient);

    let swoop = decide_species_behavior(
        WildMonsterSpecies::GiantBat,
        &WildMonsterContext {
            is_night: true,
            target_distance_m: Some(5.0),
            target_disoriented: true,
            ..WildMonsterContext::default()
        },
    );
    assert_eq!(swoop.behavior, MonsterBehaviorKind::BatSwoopDive);

    let flash = decide_species_behavior(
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

    // Lizardfolk
    let bask = decide_species_behavior(
        WildMonsterSpecies::Lizardfolk,
        &WildMonsterContext {
            day_phase01: 0.50,
            flat_rock_nearby: true,
            ..WildMonsterContext::default()
        },
    );
    assert_eq!(bask.behavior, MonsterBehaviorKind::LizardSunBaskFlat);
    let swim = decide_species_behavior(
        WildMonsterSpecies::Lizardfolk,
        &WildMonsterContext {
            target_distance_m: Some(5.5),
            in_water_or_marsh: true,
            ..WildMonsterContext::default()
        },
    );
    assert_eq!(swim.behavior, MonsterBehaviorKind::LizardSwimAmbush);
    let tail = decide_species_behavior(
        WildMonsterSpecies::Lizardfolk,
        &WildMonsterContext {
            target_distance_m: Some(2.0),
            ..WildMonsterContext::default()
        },
    );
    assert_eq!(tail.behavior, MonsterBehaviorKind::LizardTailLashDisengage);
    assert!(tail.knockback);

    // Undead (Zombie & Ghoul)
    for sp in [WildMonsterSpecies::Zombie, WildMonsterSpecies::Ghoul] {
        let doc = species_ai_doctrine(sp);
        assert!(doc.fearless);
        assert!(!doc.needs_food);
        assert!(!doc.needs_sleep);
        let lunge = decide_species_behavior(
            sp,
            &WildMonsterContext {
                target_distance_m: Some(3.0),
                morale: 0,
                hp_ratio: 0.15,
                ..WildMonsterContext::default()
            },
        );
        assert_eq!(lunge.behavior, MonsterBehaviorKind::UndeadShambleLunge);
        assert!(lunge.morale_break_immune);
        let feast = decide_species_behavior(
            sp,
            &WildMonsterContext {
                has_fallen_corpse: true,
                ..WildMonsterContext::default()
            },
        );
        assert_eq!(feast.behavior, MonsterBehaviorKind::UndeadCorpseFeast);
    }

    // Ogre & Troll (with fire-blocked regen)
    let ogre_boulder = decide_species_behavior(
        WildMonsterSpecies::Ogre,
        &WildMonsterContext {
            target_distance_m: Some(9.0),
            ..WildMonsterContext::default()
        },
    );
    assert_eq!(ogre_boulder.behavior, MonsterBehaviorKind::BruteBoulderHeave);
    let troll_regen = decide_species_behavior(
        WildMonsterSpecies::Troll,
        &WildMonsterContext {
            hp_ratio: 0.34,
            target_distance_m: Some(8.0),
            recent_fire_hit_sec: None,
            ..WildMonsterContext::default()
        },
    );
    assert_eq!(troll_regen.behavior, MonsterBehaviorKind::TrollRegenCrouch);
    assert!(troll_regen.triggers_regen);
    let troll_burned = decide_species_behavior(
        WildMonsterSpecies::Troll,
        &WildMonsterContext {
            hp_ratio: 0.34,
            target_distance_m: Some(8.0),
            recent_fire_hit_sec: Some(3.0),
            ..WildMonsterContext::default()
        },
    );
    assert_eq!(troll_burned.behavior, MonsterBehaviorKind::BruteBoulderHeave);
    assert!(troll_burned.regen_blocked_by_fire);

    // Bandit
    let whistle = decide_species_behavior(
        WildMonsterSpecies::Bandit,
        &WildMonsterContext {
            target_distance_m: Some(15.0),
            is_lookout: true,
            camp_alarmed: false,
            ..WildMonsterContext::default()
        },
    );
    assert_eq!(whistle.behavior, MonsterBehaviorKind::BanditWhistleAlert);
    assert!(whistle.rally_allies);
    let ransom = decide_species_behavior(
        WildMonsterSpecies::Bandit,
        &WildMonsterContext {
            target_distance_m: Some(8.0),
            pack_count: 3,
            enemy_count: 1,
            can_parley_ransom: true,
            ..WildMonsterContext::default()
        },
    );
    assert_eq!(ransom.behavior, MonsterBehaviorKind::BanditParleyRansom);
    assert!(ransom.parley_ransom);
    let loot_flee = decide_species_behavior(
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

    // Giant Rat
    let swarm = decide_species_behavior(
        WildMonsterSpecies::GiantRat,
        &WildMonsterContext {
            target_distance_m: Some(4.0),
            pack_count: 4,
            ..WildMonsterContext::default()
        },
    );
    assert_eq!(swarm.behavior, MonsterBehaviorKind::RatPackSwarmAttack);
    assert!(swarm.swarm_courage);
    let isolated = decide_species_behavior(
        WildMonsterSpecies::GiantRat,
        &WildMonsterContext {
            target_distance_m: Some(4.0),
            pack_count: 1,
            ..WildMonsterContext::default()
        },
    );
    assert_eq!(isolated.behavior, MonsterBehaviorKind::RatIsolatedPanicScatter);

    // Goatman
    let ram = decide_species_behavior(
        WildMonsterSpecies::Goatman,
        &WildMonsterContext {
            target_distance_m: Some(6.0),
            has_high_ground: true,
            ..WildMonsterContext::default()
        },
    );
    assert_eq!(ram.behavior, MonsterBehaviorKind::GoatmanCliffRamButt);
    let horn = decide_species_behavior(
        WildMonsterSpecies::Goatman,
        &WildMonsterContext {
            target_distance_m: Some(11.0),
            ram_spent: true,
            pack_count: 3,
            ..WildMonsterContext::default()
        },
    );
    assert_eq!(horn.behavior, MonsterBehaviorKind::GoatmanHerdHornRally);

    // Werewolf
    let doc_ww = species_ai_doctrine(WildMonsterSpecies::Werewolf);
    assert_eq!(doc_ww.circadian, MonsterCircadian::Nocturnal);
    let ww_howl = decide_species_behavior(
        WildMonsterSpecies::Werewolf,
        &WildMonsterContext {
            is_moonlight: true,
            target_distance_m: Some(10.0),
            ..WildMonsterContext::default()
        },
    );
    assert_eq!(ww_howl.behavior, MonsterBehaviorKind::WerewolfLunarHowlFrenzy);
    assert_eq!(ww_howl.clip, "werewolf_moon_howl");
    assert!(ww_howl.frenzy);
    let ww_day = decide_species_behavior(
        WildMonsterSpecies::Werewolf,
        &WildMonsterContext {
            day_phase01: 0.50,
            target_distance_m: Some(10.0),
            ..WildMonsterContext::default()
        },
    );
    assert_eq!(ww_day.behavior, MonsterBehaviorKind::WerewolfDaylightStalk);
    assert!(ww_day.cautious);
}

#[test]
fn wave5_camp_races_goblin_kobold_orc_boarfolk_and_skeleton_doctrines() {
    // 16. Goblin
    let gob_horn = decide_species_behavior(
        WildMonsterSpecies::Goblin,
        &WildMonsterContext {
            target_distance_m: Some(12.0),
            is_lookout: true,
            has_horn: true,
            ..WildMonsterContext::default()
        },
    );
    assert_eq!(gob_horn.behavior, MonsterBehaviorKind::GoblinAlarmHorn);
    assert_eq!(gob_horn.clip, "blow_alarm_horn");
    assert!(gob_horn.rally_allies);

    let gob_rack = decide_species_behavior(
        WildMonsterSpecies::Goblin,
        &WildMonsterContext {
            target_distance_m: Some(8.0),
            is_unarmed: true,
            has_weapon_rack_nearby: true,
            ..WildMonsterContext::default()
        },
    );
    assert_eq!(gob_rack.behavior, MonsterBehaviorKind::GoblinGrabWeapon);
    assert_eq!(gob_rack.clip, "grab_weapon");

    let gob_rock = decide_species_behavior(
        WildMonsterSpecies::Goblin,
        &WildMonsterContext {
            target_distance_m: Some(8.0),
            is_unarmed: true,
            ..WildMonsterContext::default()
        },
    );
    assert_eq!(gob_rock.behavior, MonsterBehaviorKind::GoblinRockToss);
    assert_eq!(gob_rock.clip, "rock_toss");

    let gob_roast = decide_species_behavior(
        WildMonsterSpecies::Goblin,
        &WildMonsterContext {
            campfire_nearby: true,
            food_nearby: true,
            ..WildMonsterContext::default()
        },
    );
    assert_eq!(gob_roast.behavior, MonsterBehaviorKind::GoblinCampfireRoast);
    assert_eq!(gob_roast.clip, "roast_food");

    let gob_rain = decide_species_behavior(
        WildMonsterSpecies::Goblin,
        &WildMonsterContext {
            is_raining: true,
            ..WildMonsterContext::default()
        },
    );
    assert_eq!(gob_rain.behavior, MonsterBehaviorKind::GoblinRainCower);
    assert_eq!(gob_rain.clip, "cower_rain");

    let gob_flee = decide_species_behavior(
        WildMonsterSpecies::Goblin,
        &WildMonsterContext {
            target_distance_m: Some(6.0),
            alpha_alive: false,
            ..WildMonsterContext::default()
        },
    );
    assert_eq!(gob_flee.behavior, MonsterBehaviorKind::GoblinChiefFallFlee);
    assert!(gob_flee.aversion_retreat);

    // 17. Kobold
    let kob_fire = decide_species_behavior(
        WildMonsterSpecies::Kobold,
        &WildMonsterContext {
            target_distance_m: Some(5.0),
            torch_nearby: true,
            ..WildMonsterContext::default()
        },
    );
    assert_eq!(kob_fire.behavior, MonsterBehaviorKind::KoboldFireLanternRetreat);
    assert!(kob_fire.aversion_retreat);

    let kob_flank = decide_species_behavior(
        WildMonsterSpecies::Kobold,
        &WildMonsterContext {
            target_distance_m: Some(6.0),
            pack_count: 3,
            camp_alarmed: true,
            ..WildMonsterContext::default()
        },
    );
    assert_eq!(kob_flank.behavior, MonsterBehaviorKind::KoboldPackFlank);
    assert!(kob_flank.swarm_courage);

    let kob_rock = decide_species_behavior(
        WildMonsterSpecies::Kobold,
        &WildMonsterContext {
            target_distance_m: Some(6.0),
            pack_count: 1,
            camp_alarmed: true,
            ..WildMonsterContext::default()
        },
    );
    assert_eq!(kob_rock.behavior, MonsterBehaviorKind::KoboldTrapRockToss);
    assert_eq!(kob_rock.clip, "rock_toss");

    // 18. Orc
    let orc_win = decide_species_behavior(
        WildMonsterSpecies::Orc,
        &WildMonsterContext {
            victory_achieved: true,
            ..WildMonsterContext::default()
        },
    );
    assert_eq!(orc_win.behavior, MonsterBehaviorKind::OrcVictoryCelebrate);
    assert_eq!(orc_win.clip, "celebrate_beat");

    let orc_taunt = decide_species_behavior(
        WildMonsterSpecies::Orc,
        &WildMonsterContext {
            target_distance_m: Some(9.0),
            has_rallied: false,
            ..WildMonsterContext::default()
        },
    );
    assert_eq!(orc_taunt.behavior, MonsterBehaviorKind::OrcWarbandTaunt);
    assert_eq!(orc_taunt.clip, "point_taunt");

    let orc_charge = decide_species_behavior(
        WildMonsterSpecies::Orc,
        &WildMonsterContext {
            target_distance_m: Some(4.0),
            has_rallied: true,
            ..WildMonsterContext::default()
        },
    );
    assert_eq!(orc_charge.behavior, MonsterBehaviorKind::OrcFrontalCharge);
    assert!(orc_charge.knockback);

    // 19. Boarfolk
    let bf_berserk = decide_species_behavior(
        WildMonsterSpecies::Boarfolk,
        &WildMonsterContext {
            target_distance_m: Some(5.0),
            hp_ratio: 0.40,
            ..WildMonsterContext::default()
        },
    );
    assert_eq!(bf_berserk.behavior, MonsterBehaviorKind::BoarfolkBerserkCharge);
    assert!(bf_berserk.frenzy);

    let bf_roast = decide_species_behavior(
        WildMonsterSpecies::Boarfolk,
        &WildMonsterContext {
            campfire_nearby: true,
            food_nearby: true,
            ..WildMonsterContext::default()
        },
    );
    assert_eq!(bf_roast.behavior, MonsterBehaviorKind::BoarfolkCampfireRoast);
    assert_eq!(bf_roast.clip, "roast_food");

    // 20. Skeleton
    let skel_doc = species_ai_doctrine(WildMonsterSpecies::Skeleton);
    assert!(skel_doc.fearless);
    assert!(!skel_doc.needs_food);
    assert!(!skel_doc.needs_sleep);
    let skel_hold = decide_species_behavior(
        WildMonsterSpecies::Skeleton,
        &WildMonsterContext {
            target_distance_m: Some(4.0),
            morale: 0,
            near_chokepoint_or_crypt: true,
            ..WildMonsterContext::default()
        },
    );
    assert_eq!(skel_hold.behavior, MonsterBehaviorKind::SkeletonChokepointHold);
    assert!(skel_hold.morale_break_immune);
}

#[test]
fn all_14_expansion_and_elemental_species_doctrines_behave_authentically() {
    // 21. Antfolk
    let ant_brace = decide_species_behavior(
        WildMonsterSpecies::Antfolk,
        &WildMonsterContext {
            nest_or_grove_threatened: true,
            ..WildMonsterContext::default()
        },
    );
    assert_eq!(ant_brace.behavior, MonsterBehaviorKind::AntfolkColonyBrace);
    assert_eq!(ant_brace.clip, "antfolk_mandible_rally");
    assert!(ant_brace.rally_allies);
    let ant_snap = decide_species_behavior(
        WildMonsterSpecies::Antfolk,
        &WildMonsterContext {
            target_distance_m: Some(3.0),
            pack_count: 4,
            ..WildMonsterContext::default()
        },
    );
    assert_eq!(ant_snap.behavior, MonsterBehaviorKind::AntfolkMandibleSnap);
    assert_eq!(ant_snap.clip, "antfolk_mandible_rally");
    assert!(ant_snap.swarm_courage);

    // 22. Dragonkin
    let dk_warn = decide_species_behavior(
        WildMonsterSpecies::Dragonkin,
        &WildMonsterContext {
            target_distance_m: Some(10.0),
            has_warned: false,
            ..WildMonsterContext::default()
        },
    );
    assert_eq!(dk_warn.behavior, MonsterBehaviorKind::DragonkinTerritorialIntimidate);
    let dk_flare = decide_species_behavior(
        WildMonsterSpecies::Dragonkin,
        &WildMonsterContext {
            target_distance_m: Some(6.0),
            has_warned: true,
            ..WildMonsterContext::default()
        },
    );
    assert_eq!(dk_flare.behavior, MonsterBehaviorKind::DragonkinBreathFlare);
    assert_eq!(dk_flare.clip, "dragonkin_flame_roar");

    // 23. Dryad
    let dryad_fire = decide_species_behavior(
        WildMonsterSpecies::Dryad,
        &WildMonsterContext {
            fire_nearby: true,
            ..WildMonsterContext::default()
        },
    );
    assert_eq!(dryad_fire.behavior, MonsterBehaviorKind::DryadFirePanic);
    assert!(dryad_fire.aversion_retreat);
    let dryad_vine = decide_species_behavior(
        WildMonsterSpecies::Dryad,
        &WildMonsterContext {
            target_distance_m: Some(7.0),
            ..WildMonsterContext::default()
        },
    );
    assert_eq!(dryad_vine.behavior, MonsterBehaviorKind::DryadVineWeave);
    assert_eq!(dryad_vine.clip, "dryad_vine_bloom");

    // 24. Ghost
    let ghost_light = decide_species_behavior(
        WildMonsterSpecies::Ghost,
        &WildMonsterContext {
            is_night: true,
            bright_flash: true,
            ..WildMonsterContext::default()
        },
    );
    assert_eq!(ghost_light.behavior, MonsterBehaviorKind::GhostLightRecoil);
    assert!(ghost_light.aversion_retreat);
    let ghost_wail = decide_species_behavior(
        WildMonsterSpecies::Ghost,
        &WildMonsterContext {
            is_night: true,
            target_distance_m: Some(5.0),
            ..WildMonsterContext::default()
        },
    );
    assert_eq!(ghost_wail.behavior, MonsterBehaviorKind::GhostPhaseWail);
    assert_eq!(ghost_wail.clip, "ghost_phase_wail");
    assert!(ghost_wail.disorient);

    // 25. Griffin
    let grif_warn = decide_species_behavior(
        WildMonsterSpecies::Griffin,
        &WildMonsterContext {
            target_distance_m: Some(9.0),
            has_warned: false,
            ..WildMonsterContext::default()
        },
    );
    assert_eq!(grif_warn.behavior, MonsterBehaviorKind::GriffinWingMantleWarn);
    assert_eq!(grif_warn.clip, "roar");
    let grif_rend = decide_species_behavior(
        WildMonsterSpecies::Griffin,
        &WildMonsterContext {
            target_distance_m: Some(5.0),
            has_warned: true,
            ..WildMonsterContext::default()
        },
    );
    assert_eq!(grif_rend.behavior, MonsterBehaviorKind::GriffinPounceRend);
    assert_eq!(grif_rend.clip, "griffin_sky_pounce");

    // 26. Harpy
    let harpy_kite = decide_species_behavior(
        WildMonsterSpecies::Harpy,
        &WildMonsterContext {
            target_distance_m: Some(4.0),
            pack_count: 1,
            ..WildMonsterContext::default()
        },
    );
    assert_eq!(harpy_kite.behavior, MonsterBehaviorKind::HarpySoloKite);
    assert!(harpy_kite.cautious);
    let harpy_dive = decide_species_behavior(
        WildMonsterSpecies::Harpy,
        &WildMonsterContext {
            target_distance_m: Some(7.0),
            pack_count: 3,
            ..WildMonsterContext::default()
        },
    );
    assert_eq!(harpy_dive.behavior, MonsterBehaviorKind::HarpyShriekDive);
    assert_eq!(harpy_dive.clip, "harpy_shriek_gust");
    assert!(harpy_dive.swarm_courage);

    // 27. Man-Eating Plant
    let plant_lure = decide_species_behavior(
        WildMonsterSpecies::ManEatingPlant,
        &WildMonsterContext {
            target_distance_m: Some(9.0),
            ..WildMonsterContext::default()
        },
    );
    assert_eq!(plant_lure.behavior, MonsterBehaviorKind::PlantRootedLure);
    let plant_snap = decide_species_behavior(
        WildMonsterSpecies::ManEatingPlant,
        &WildMonsterContext {
            target_distance_m: Some(3.0),
            ..WildMonsterContext::default()
        },
    );
    assert_eq!(plant_snap.behavior, MonsterBehaviorKind::PlantSnapLunge);
    assert_eq!(plant_snap.clip, "plant_tendril_snap");

    // 28. Snow Leopard
    let leo_stalk = decide_species_behavior(
        WildMonsterSpecies::SnowLeopard,
        &WildMonsterContext {
            target_distance_m: Some(12.0),
            has_high_ground: false,
            ..WildMonsterContext::default()
        },
    );
    assert_eq!(leo_stalk.behavior, MonsterBehaviorKind::SnowLeopardCragStalk);
    let leo_pounce = decide_species_behavior(
        WildMonsterSpecies::SnowLeopard,
        &WildMonsterContext {
            target_distance_m: Some(8.0),
            has_high_ground: true,
            ..WildMonsterContext::default()
        },
    );
    assert_eq!(leo_pounce.behavior, MonsterBehaviorKind::SnowLeopardCragPounce);
    assert_eq!(leo_pounce.clip, "leopard_stalk_pounce");
    assert!(leo_pounce.bleed);

    // 29. Treant
    let treant_fire = decide_species_behavior(
        WildMonsterSpecies::Treant,
        &WildMonsterContext {
            fire_nearby: true,
            ..WildMonsterContext::default()
        },
    );
    assert_eq!(treant_fire.behavior, MonsterBehaviorKind::TreantFireAversion);
    assert!(treant_fire.aversion_retreat);
    let treant_stomp = decide_species_behavior(
        WildMonsterSpecies::Treant,
        &WildMonsterContext {
            target_distance_m: Some(4.0),
            ..WildMonsterContext::default()
        },
    );
    assert_eq!(treant_stomp.behavior, MonsterBehaviorKind::TreantRootStomp);
    assert_eq!(treant_stomp.clip, "treant_root_slam");

    // 30. Vampire
    let vamp_sun = decide_species_behavior(
        WildMonsterSpecies::Vampire,
        &WildMonsterContext {
            day_phase01: 0.45,
            in_sunlight: true,
            ..WildMonsterContext::default()
        },
    );
    assert_eq!(vamp_sun.behavior, MonsterBehaviorKind::VampireDawnShelterRetreat);
    assert!(vamp_sun.aversion_retreat);
    let vamp_blink = decide_species_behavior(
        WildMonsterSpecies::Vampire,
        &WildMonsterContext {
            is_night: true,
            target_distance_m: Some(6.0),
            ..WildMonsterContext::default()
        },
    );
    assert_eq!(vamp_blink.behavior, MonsterBehaviorKind::VampireBatBlinkFlank);
    assert_eq!(vamp_blink.clip, "vampire_cape_stalk");

    // 31. Wind Sprite
    let ws_gale = decide_species_behavior(
        WildMonsterSpecies::WindSprite,
        &WildMonsterContext {
            target_distance_m: Some(3.0),
            ..WildMonsterContext::default()
        },
    );
    assert_eq!(ws_gale.behavior, MonsterBehaviorKind::WindSpriteGaleKnockback);
    assert_eq!(ws_gale.clip, "elemental_core_surge");
    assert!(ws_gale.knockback);

    // 32. Crow
    let crow_caw = decide_species_behavior(
        WildMonsterSpecies::Crow,
        &WildMonsterContext {
            target_distance_m: Some(12.0),
            ..WildMonsterContext::default()
        },
    );
    assert_eq!(crow_caw.behavior, MonsterBehaviorKind::CrowFlockAlarmCaw);
    assert_eq!(crow_caw.clip, "harpy_shriek_gust");
    assert!(crow_caw.rally_allies);
    let crow_scav = decide_species_behavior(
        WildMonsterSpecies::Crow,
        &WildMonsterContext {
            has_fallen_corpse: true,
            ..WildMonsterContext::default()
        },
    );
    assert_eq!(crow_scav.behavior, MonsterBehaviorKind::CrowCarrionScavenge);

    // 33. Fire Elemental
    let fe_rain = decide_species_behavior(
        WildMonsterSpecies::FireElemental,
        &WildMonsterContext {
            is_raining: true,
            ..WildMonsterContext::default()
        },
    );
    assert_eq!(fe_rain.behavior, MonsterBehaviorKind::FireElementalWaterHissRecoil);
    assert!(fe_rain.aversion_retreat);
    let fe_burst = decide_species_behavior(
        WildMonsterSpecies::FireElemental,
        &WildMonsterContext {
            target_distance_m: Some(5.0),
            ..WildMonsterContext::default()
        },
    );
    assert_eq!(fe_burst.behavior, MonsterBehaviorKind::FireElementalIncandescentBurst);
    assert_eq!(fe_burst.clip, "elemental_core_surge");

    // 34. Ice Elemental
    let ie_heat = decide_species_behavior(
        WildMonsterSpecies::IceElemental,
        &WildMonsterContext {
            heat_nearby: true,
            ..WildMonsterContext::default()
        },
    );
    assert_eq!(ie_heat.behavior, MonsterBehaviorKind::IceElementalHeatRecoil);
    assert!(ie_heat.aversion_retreat);
    let ie_ring = decide_species_behavior(
        WildMonsterSpecies::IceElemental,
        &WildMonsterContext {
            target_distance_m: Some(5.0),
            ..WildMonsterContext::default()
        },
    );
    assert_eq!(ie_ring.behavior, MonsterBehaviorKind::IceElementalGlacialFrostRing);
    assert_eq!(ie_ring.clip, "elemental_core_surge");
    assert!(ie_ring.disorient);
}
