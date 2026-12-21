//! Godot `Node` bridge exposing real `seed_core` Deepwell dungeon progression,
//! four-layer quest DAG, cross-region campaign & warfront logistics, multi-region
//! scheduler, single-identity companion roster, squad formation geometry, apex
//! boss ecology, hybrid combat encounter tracking, once-only loot ledger, and
//! full F5/F9 atomic snapshot/restore persistence.

use godot::prelude::*;
use seed_core::apex::{ApexEcologyEngine, HuntingBiome};
use seed_core::campaign::{CampaignEngine, CampaignRegion, CaptureClaim};
use seed_core::campaign_rewards::{
    EncounterProof, EncounterSettlementState, ProofParticipant, settle,
};
use seed_core::clock::CombatClockMode;
use seed_core::combat_rules::ResourcePool;
use seed_core::companion::{
    CompanionOrder, CompanionRegistry, ResidentHealthState, ResidentPresence, WorldResidentRecord,
};
use seed_core::deepwell::{
    DEEPWELL_TOTAL_FLOORS, DeepwellParty, DeepwellRun, DeepwellStratum, PartyMemberSlot,
    clear_current_floor, enter_floor, open_floor_chest, retreat_to_safe_camp,
};
use seed_core::encounter::{EncounterActor, EncounterController};
use seed_core::factions::{
    DiplomacyStance, FactionRegistry, HysteresisConfig, PolityState, PrivateContributionEntry,
    PrivateContributionLedger, PublicTerritoryLedger, TerritorialClaim,
};
use seed_core::formation::{
    FormationAnchor, FormationKind, FormationMemberSpec, ObstacleCircle, compute_squad_formation,
};
use seed_core::loot::{
    LootItemSpec, LootLedger, ProvenanceClass, RewardCategory, WorldLootSubset,
    generate_world_loot_subset,
};
use seed_core::quest::{
    ContentOrigin, DiscoveryPolicy, DiscoveryStatus, DiscoveryTriggerId, GuidanceMode, QuestLayer,
};
use seed_core::quest_graph::{
    ArcSpec, CompiledStory, PrereqEnding, ProceduralGeneratorSpec, QuestEvent, QuestGraphRuntime,
    QuestSpec, QuestStageSpec, SeriesSpec, StageKind, StoryAssetRegistry, StoryTopology,
    StorylineSpec, compile_story,
};
use seed_core::raid_seats::{RaidPartySeats, SeatMember};
use seed_core::region_scheduler::{
    DEFAULT_TICKS_PER_DAY, DEFAULT_TICKS_PER_ECONOMIC_CYCLE, RegionEvent, RegionScheduler,
    RegionTier,
};
use seed_core::rng::{SeedRng, compute_deterministic_hash128};
use seed_core::serde_json::{self, Map, Value, json};
use seed_core::taxonomy::{CombatRole, Rank, SubTag, UnitTaxonomy};
use seed_core::warfront::{
    Orders, PopulationPools, SupplyState, WarfrontLedger, WarfrontRegion, WarfrontTransaction,
    plan_front,
};
use seed_core::world_delta::RegionDeltaStore;
use std::collections::BTreeMap;

const DIRECTOR_SNAPSHOT_SCHEMA_VERSION: u32 = 1;
const DEFAULT_WORLD_SEED: i64 = 202604;
const CAMPAIGN_ID: &str = "cmp_cinder_frontier";
const PLAYER_PARTY_ID: &str = "party_cinder_vanguard";
const PLAYER_COMMANDER_ID: &str = "hero_cinder";
const DEFAULT_TICKS_PER_HOUR: u64 = 3_600;

fn encode_json(value: Value) -> GString {
    match serde_json::to_string(&value) {
        Ok(text) => GString::from(&text),
        Err(_) => GString::from("{\"ok\":false,\"error\":\"json_encode_failed\"}"),
    }
}

fn error_json(code: &str, message: &str) -> GString {
    encode_json(json!({
        "ok": false,
        "code": code,
        "error": message,
    }))
}

fn rank_label(rank: &Rank) -> &'static str {
    match rank {
        Rank::Minion => "minion",
        Rank::Common => "common",
        Rank::Elite => "elite",
        Rank::Boss => "boss",
        Rank::Custom(_) => "custom",
    }
}

fn role_label(role: &CombatRole) -> &'static str {
    match role {
        CombatRole::None => "none",
        CombatRole::Warrior => "warrior",
        CombatRole::Mage => "mage",
        CombatRole::Tank => "tank",
        CombatRole::Assassin => "assassin",
        CombatRole::Healer => "healer",
        CombatRole::Ranger => "ranger",
        CombatRole::Custom(_) => "custom",
    }
}

fn stance_label(stance: DiplomacyStance) -> &'static str {
    match stance {
        DiplomacyStance::Peace => "peace",
        DiplomacyStance::Truce => "truce",
        DiplomacyStance::Hostile => "hostile",
        DiplomacyStance::War => "war",
        DiplomacyStance::CivilWar => "civil_war",
    }
}

fn health_label(state: ResidentHealthState) -> &'static str {
    match state {
        ResidentHealthState::Healthy => "healthy",
        ResidentHealthState::Injured => "injured",
        ResidentHealthState::Downed => "downed",
        ResidentHealthState::Dead => "dead",
    }
}

fn formation_alias_for(kind: FormationKind) -> &'static str {
    match kind {
        FormationKind::Wedge => "vanguard",
        FormationKind::SkirmishLine => "skirmish",
        FormationKind::ProtectiveRing => "protect",
        FormationKind::Phalanx => "phalanx",
        FormationKind::FlankPincer => "flank_pincer",
        FormationKind::KiteStagger => "kite_stagger",
    }
}

fn parse_formation_kind(raw: &str) -> Option<(FormationKind, String)> {
    let norm = raw.trim().to_ascii_lowercase();
    match norm.as_str() {
        "vanguard" | "wedge" => Some((FormationKind::Wedge, "vanguard".to_string())),
        "skirmish" | "skirmish_line" => Some((FormationKind::SkirmishLine, "skirmish".to_string())),
        "protect" | "protective_ring" | "guard" => {
            Some((FormationKind::ProtectiveRing, "protect".to_string()))
        }
        "phalanx" => Some((FormationKind::Phalanx, "phalanx".to_string())),
        "flank_pincer" | "pincer" => Some((FormationKind::FlankPincer, "flank_pincer".to_string())),
        "kite_stagger" | "kite" => Some((FormationKind::KiteStagger, "kite_stagger".to_string())),
        _ => None,
    }
}

fn parse_trigger_id(raw: &str) -> Option<DiscoveryTriggerId> {
    DiscoveryTriggerId::from_id(raw.trim())
}

fn build_master_loot_catalog() -> Vec<LootItemSpec> {
    vec![
        LootItemSpec {
            reward_id: "dw_t0_ember_ration".to_string(),
            tier: 0,
            category: RewardCategory::Material,
            provenance_class: ProvenanceClass::Mundane,
            slow_life: true,
            world_unique: false,
        },
        LootItemSpec {
            reward_id: "dw_t0_iron_lockbox".to_string(),
            tier: 0,
            category: RewardCategory::Material,
            provenance_class: ProvenanceClass::Mundane,
            slow_life: false,
            world_unique: false,
        },
        LootItemSpec {
            reward_id: "dw_t1_quenched_dagger".to_string(),
            tier: 1,
            category: RewardCategory::Weapon,
            provenance_class: ProvenanceClass::CraftedSigned,
            slow_life: false,
            world_unique: false,
        },
        LootItemSpec {
            reward_id: "dw_t1_warden_lantern".to_string(),
            tier: 1,
            category: RewardCategory::ArmorRelic,
            provenance_class: ProvenanceClass::CraftedSigned,
            slow_life: false,
            world_unique: false,
        },
        LootItemSpec {
            reward_id: "dw_t1_runic_herb_pouch".to_string(),
            tier: 1,
            category: RewardCategory::LifeMasterwork,
            provenance_class: ProvenanceClass::CraftedSigned,
            slow_life: true,
            world_unique: false,
        },
        LootItemSpec {
            reward_id: "dw_t2_cinder_greatsword".to_string(),
            tier: 2,
            category: RewardCategory::Weapon,
            provenance_class: ProvenanceClass::RegionalNotable,
            slow_life: false,
            world_unique: false,
        },
        LootItemSpec {
            reward_id: "dw_t2_basalt_aegis".to_string(),
            tier: 2,
            category: RewardCategory::ArmorRelic,
            provenance_class: ProvenanceClass::RegionalNotable,
            slow_life: false,
            world_unique: false,
        },
        LootItemSpec {
            reward_id: "dw_t2_slag_forge_blueprint".to_string(),
            tier: 2,
            category: RewardCategory::LifeMasterwork,
            provenance_class: ProvenanceClass::RegionalNotable,
            slow_life: true,
            world_unique: false,
        },
        LootItemSpec {
            reward_id: "dw_t3_abyssal_halberd".to_string(),
            tier: 3,
            category: RewardCategory::Weapon,
            provenance_class: ProvenanceClass::RegionalNotable,
            slow_life: false,
            world_unique: false,
        },
        LootItemSpec {
            reward_id: "dw_t3_deepwell_seal_ring".to_string(),
            tier: 3,
            category: RewardCategory::RareAffix,
            provenance_class: ProvenanceClass::RegionalNotable,
            slow_life: false,
            world_unique: false,
        },
        LootItemSpec {
            reward_id: "dw_t3_glacial_alembic".to_string(),
            tier: 3,
            category: RewardCategory::LifeMasterwork,
            provenance_class: ProvenanceClass::RegionalNotable,
            slow_life: true,
            world_unique: false,
        },
        LootItemSpec {
            reward_id: "dw_t4_crown_ember_scepter".to_string(),
            tier: 4,
            category: RewardCategory::Weapon,
            provenance_class: ProvenanceClass::WorldUnique,
            slow_life: false,
            world_unique: true,
        },
        LootItemSpec {
            reward_id: "dw_t4_sovereign_warden_plate".to_string(),
            tier: 4,
            category: RewardCategory::ArmorRelic,
            provenance_class: ProvenanceClass::WorldUnique,
            slow_life: false,
            world_unique: true,
        },
        LootItemSpec {
            reward_id: "dw_t4_eternal_hearth_loom".to_string(),
            tier: 4,
            category: RewardCategory::LifeMasterwork,
            provenance_class: ProvenanceClass::WorldUnique,
            slow_life: true,
            world_unique: true,
        },
    ]
}

fn loot_display_name_zh(reward_id: &str) -> &'static str {
    match reward_id {
        "dw_t0_ember_ration" => "余烬干粮补给包",
        "dw_t0_iron_lockbox" => "铁箍铸币箱",
        "dw_t1_quenched_dagger" => "水淬符文短刃",
        "dw_t1_warden_lantern" => "深井守望提灯",
        "dw_t1_runic_herb_pouch" => "地脉草药囊",
        "dw_t2_cinder_greatsword" => "烬钢重剑",
        "dw_t2_basalt_aegis" => "玄武岩庇护盾",
        "dw_t2_slag_forge_blueprint" => "熔渣炉心锻造图谱",
        "dw_t3_abyssal_halberd" => "深渊铭纹战戟",
        "dw_t3_deepwell_seal_ring" => "深井封印指环",
        "dw_t3_glacial_alembic" => "霜晶炼金蒸馏器",
        "dw_t4_crown_ember_scepter" => "烬冠秘火权杖",
        "dw_t4_sovereign_warden_plate" => "王廷守望重甲",
        "dw_t4_eternal_hearth_loom" => "永焰织机遗物",
        _ => "深井遗珍",
    }
}

fn build_campaign_story_topology() -> StoryTopology {
    let storylines = vec![StorylineSpec {
        id: "sl_cinder_crown".to_string(),
        title_zh: "烬冠纪元与深井战线".to_string(),
    }];

    let arcs = vec![
        ArcSpec {
            id: "arc_deepwell_awakening".to_string(),
            title_zh: "第一幕: 深井地脉苏醒".to_string(),
            storyline_id: Some("sl_cinder_crown".to_string()),
        },
        ArcSpec {
            id: "arc_frontier_warfront".to_string(),
            title_zh: "第二幕: 铁棘边境防线".to_string(),
            storyline_id: Some("sl_cinder_crown".to_string()),
        },
    ];

    let series = vec![
        SeriesSpec {
            id: "ser_ch1_collar".to_string(),
            title_zh: "序章: 边境遗迹的井口".to_string(),
            arc_id: Some("arc_deepwell_awakening".to_string()),
            total_chapters: 3,
        },
        SeriesSpec {
            id: "ser_ch2_warfront".to_string(),
            title_zh: "中章: 补给线与边疆博弈".to_string(),
            arc_id: Some("arc_frontier_warfront".to_string()),
            total_chapters: 3,
        },
        SeriesSpec {
            id: "ser_ch3_apex".to_string(),
            title_zh: "终章: 熔渊守望与霸主讨伐".to_string(),
            arc_id: Some("arc_frontier_warfront".to_string()),
            total_chapters: 3,
        },
    ];

    let quests = vec![
        QuestSpec {
            id: "q_ch1_deepwell_threshold".to_string(),
            title_zh: "踏入深井第一层".to_string(),
            layer: QuestLayer::Quest,
            origin: ContentOrigin::FixedAuthored,
            series_id: Some("ser_ch1_collar".to_string()),
            arc_id: Some("arc_deepwell_awakening".to_string()),
            storyline_id: Some("sl_cinder_crown".to_string()),
            discovery: DiscoveryPolicy {
                mode: DiscoveryTriggerId::NpcHail,
                initial_status: DiscoveryStatus::Active,
                guidance_mode: GuidanceMode::ExactAnchor,
                can_decline: false,
                reoffer_hours: None,
            },
            cooldown_hours: 0,
            min_delay_hours: 0,
            repeatable: false,
            scarce_unique: true,
            after_hook: None,
            prereq_quests: Vec::new(),
            prereq_endings: Vec::new(),
            start_stage: "stg_locate_portal".to_string(),
            stages: vec![
                QuestStageSpec {
                    id: "stg_locate_portal".to_string(),
                    kind: StageKind::Objective,
                    next_stages: vec!["stg_clear_floor1".to_string()],
                    reward_id: None,
                    spawn_followup_hook: None,
                    faction_id: None,
                    faction_delta: 0,
                    unlock_flag: None,
                },
                QuestStageSpec {
                    id: "stg_clear_floor1".to_string(),
                    kind: StageKind::Combat,
                    next_stages: vec!["end_vanguard_push".to_string(), "end_scout_report".to_string()],
                    reward_id: None,
                    spawn_followup_hook: None,
                    faction_id: None,
                    faction_delta: 0,
                    unlock_flag: None,
                },
                QuestStageSpec {
                    id: "end_vanguard_push".to_string(),
                    kind: StageKind::Ending,
                    next_stages: Vec::new(),
                    reward_id: Some("rew_ch1_vanguard_seal".to_string()),
                    spawn_followup_hook: Some("hook_frontier_mobilize".to_string()),
                    faction_id: Some("polity_cinder_crown".to_string()),
                    faction_delta: 25,
                    unlock_flag: Some("chapter_2_unlocked".to_string()),
                },
                QuestStageSpec {
                    id: "end_scout_report".to_string(),
                    kind: StageKind::Ending,
                    next_stages: Vec::new(),
                    reward_id: Some("rew_ch1_scout_ledger".to_string()),
                    spawn_followup_hook: Some("hook_frontier_diplomacy".to_string()),
                    faction_id: Some("polity_deepwell_wardens".to_string()),
                    faction_delta: 25,
                    unlock_flag: Some("chapter_2_unlocked".to_string()),
                },
            ],
            declared_rewards: vec![
                "rew_ch1_vanguard_seal".to_string(),
                "rew_ch1_scout_ledger".to_string(),
            ],
            custom_asset_requests: Vec::new(),
            time_limit: None,
        },
        QuestSpec {
            id: "q_ch2_warfront_supply".to_string(),
            title_zh: "铁棘边疆补给突围".to_string(),
            layer: QuestLayer::Quest,
            origin: ContentOrigin::FixedAuthored,
            series_id: Some("ser_ch2_warfront".to_string()),
            arc_id: Some("arc_frontier_warfront".to_string()),
            storyline_id: Some("sl_cinder_crown".to_string()),
            discovery: DiscoveryPolicy {
                mode: DiscoveryTriggerId::BoardNotice,
                initial_status: DiscoveryStatus::Offered,
                guidance_mode: GuidanceMode::RegionHint,
                can_decline: true,
                reoffer_hours: Some(6),
            },
            cooldown_hours: 0,
            min_delay_hours: 0,
            repeatable: false,
            scarce_unique: true,
            after_hook: None,
            prereq_quests: vec!["q_ch1_deepwell_threshold".to_string()],
            prereq_endings: vec![
                PrereqEnding {
                    quest_id: "q_ch1_deepwell_threshold".to_string(),
                    ending_id: "end_vanguard_push".to_string(),
                },
                PrereqEnding {
                    quest_id: "q_ch1_deepwell_threshold".to_string(),
                    ending_id: "end_scout_report".to_string(),
                },
            ],
            start_stage: "stg_escort_caravan".to_string(),
            stages: vec![
                QuestStageSpec {
                    id: "stg_escort_caravan".to_string(),
                    kind: StageKind::Objective,
                    next_stages: vec!["end_supply_secured".to_string(), "end_border_truce".to_string()],
                    reward_id: None,
                    spawn_followup_hook: None,
                    faction_id: None,
                    faction_delta: 0,
                    unlock_flag: None,
                },
                QuestStageSpec {
                    id: "end_supply_secured".to_string(),
                    kind: StageKind::Ending,
                    next_stages: Vec::new(),
                    reward_id: Some("rew_ch2_ironthorn_banner".to_string()),
                    spawn_followup_hook: Some("hook_deepwell_boss_hunt".to_string()),
                    faction_id: Some("polity_cinder_crown".to_string()),
                    faction_delta: 40,
                    unlock_flag: Some("chapter_3_unlocked".to_string()),
                },
                QuestStageSpec {
                    id: "end_border_truce".to_string(),
                    kind: StageKind::Ending,
                    next_stages: Vec::new(),
                    reward_id: Some("rew_ch2_truce_charter".to_string()),
                    spawn_followup_hook: Some("hook_deepwell_boss_hunt".to_string()),
                    faction_id: Some("polity_ironthorn_marches".to_string()),
                    faction_delta: 35,
                    unlock_flag: Some("chapter_3_unlocked".to_string()),
                },
            ],
            declared_rewards: vec![
                "rew_ch2_ironthorn_banner".to_string(),
                "rew_ch2_truce_charter".to_string(),
            ],
            custom_asset_requests: Vec::new(),
            time_limit: None,
        },
        QuestSpec {
            id: "q_ch3_floor3_apex_boss".to_string(),
            title_zh: "讨伐深井三层熔渊霸主".to_string(),
            layer: QuestLayer::Quest,
            origin: ContentOrigin::FixedAuthored,
            series_id: Some("ser_ch3_apex".to_string()),
            arc_id: Some("arc_frontier_warfront".to_string()),
            storyline_id: Some("sl_cinder_crown".to_string()),
            discovery: DiscoveryPolicy {
                mode: DiscoveryTriggerId::EnvironmentalEvent,
                initial_status: DiscoveryStatus::Active,
                guidance_mode: GuidanceMode::ExactAnchor,
                can_decline: false,
                reoffer_hours: None,
            },
            cooldown_hours: 0,
            min_delay_hours: 0,
            repeatable: false,
            scarce_unique: true,
            after_hook: None,
            prereq_quests: vec!["q_ch2_warfront_supply".to_string()],
            prereq_endings: Vec::new(),
            start_stage: "stg_descend_floor3".to_string(),
            stages: vec![
                QuestStageSpec {
                    id: "stg_descend_floor3".to_string(),
                    kind: StageKind::Combat,
                    next_stages: vec!["end_apex_slain".to_string()],
                    reward_id: None,
                    spawn_followup_hook: None,
                    faction_id: None,
                    faction_delta: 0,
                    unlock_flag: None,
                },
                QuestStageSpec {
                    id: "end_apex_slain".to_string(),
                    kind: StageKind::Ending,
                    next_stages: Vec::new(),
                    reward_id: Some("rew_ch3_apex_trophy".to_string()),
                    spawn_followup_hook: Some("hook_deepwell_stratum2".to_string()),
                    faction_id: Some("polity_deepwell_wardens".to_string()),
                    faction_delta: 60,
                    unlock_flag: Some("stratum_2_unlocked".to_string()),
                },
            ],
            declared_rewards: vec!["rew_ch3_apex_trophy".to_string()],
            custom_asset_requests: Vec::new(),
            time_limit: None,
        },
        QuestSpec {
            id: "q_side_companion_oath".to_string(),
            title_zh: "招募同伴并演练战术阵型".to_string(),
            layer: QuestLayer::Quest,
            origin: ContentOrigin::FixedAuthored,
            series_id: Some("ser_ch1_collar".to_string()),
            arc_id: Some("arc_deepwell_awakening".to_string()),
            storyline_id: Some("sl_cinder_crown".to_string()),
            discovery: DiscoveryPolicy {
                mode: DiscoveryTriggerId::RumorOverhear,
                initial_status: DiscoveryStatus::Lead,
                guidance_mode: GuidanceMode::RegionHint,
                can_decline: false,
                reoffer_hours: None,
            },
            cooldown_hours: 0,
            min_delay_hours: 0,
            repeatable: false,
            scarce_unique: false,
            after_hook: None,
            prereq_quests: Vec::new(),
            prereq_endings: Vec::new(),
            start_stage: "stg_recruit_companion".to_string(),
            stages: vec![
                QuestStageSpec {
                    id: "stg_recruit_companion".to_string(),
                    kind: StageKind::Dialogue,
                    next_stages: vec!["end_oath_sworn".to_string()],
                    reward_id: None,
                    spawn_followup_hook: None,
                    faction_id: None,
                    faction_delta: 0,
                    unlock_flag: None,
                },
                QuestStageSpec {
                    id: "end_oath_sworn".to_string(),
                    kind: StageKind::Ending,
                    next_stages: Vec::new(),
                    reward_id: Some("rew_companion_banner".to_string()),
                    spawn_followup_hook: None,
                    faction_id: Some("polity_deepwell_wardens".to_string()),
                    faction_delta: 15,
                    unlock_flag: Some("formation_drill_complete".to_string()),
                },
            ],
            declared_rewards: vec!["rew_companion_banner".to_string()],
            custom_asset_requests: Vec::new(),
            time_limit: None,
        },
    ];

    let procedural_generators = vec![
        ProceduralGeneratorSpec {
            id: "proc_frontier_bounty".to_string(),
            title_zh: "边境遗迹清剿委托".to_string(),
            origin: ContentOrigin::ProceduralGenerator,
            discovery_mode: DiscoveryTriggerId::BoardNotice,
            cooldown_hours: 4,
            max_concurrent: 2,
        },
        ProceduralGeneratorSpec {
            id: "proc_deepwell_salvage".to_string(),
            title_zh: "深井遗物打捞合约".to_string(),
            origin: ContentOrigin::ProceduralGenerator,
            discovery_mode: DiscoveryTriggerId::ObjectInspect,
            cooldown_hours: 6,
            max_concurrent: 2,
        },
    ];

    StoryTopology {
        ticks_per_hour: DEFAULT_TICKS_PER_HOUR,
        storylines,
        arcs,
        series,
        quests,
        procedural_generators,
    }
}

fn compile_default_story() -> CompiledStory {
    let topology = build_campaign_story_topology();
    let registry = StoryAssetRegistry::strict(Vec::<String>::new());
    match compile_story(&topology, &registry) {
        Ok(compiled) => compiled,
        Err(_) => CompiledStory {
            ticks_per_hour: DEFAULT_TICKS_PER_HOUR,
            storylines: BTreeMap::new(),
            arcs: BTreeMap::new(),
            series: BTreeMap::new(),
            quests: BTreeMap::new(),
            procedural_generators: BTreeMap::new(),
            topo_order: Vec::new(),
            depths: BTreeMap::new(),
            max_chain_depth: 0,
            content_digest: String::new(),
        },
    }
}

fn build_default_factions() -> FactionRegistry {
    let mut registry = match FactionRegistry::new(HysteresisConfig::default()) {
        Ok(r) => r,
        Err(_) => FactionRegistry {
            config: HysteresisConfig::default(),
            polities: BTreeMap::new(),
            public_territory: Default::default(),
            private_contributions: Default::default(),
        },
    };

    if let Ok(mut crown) = PolityState::new("polity_cinder_crown", 280, 600, 55) {
        crown.stance = DiplomacyStance::Hostile;
        crown.tension_pm = 560;
        crown.owned_tiles.insert("tile_capital_hydro".to_string());
        crown.owned_tiles.insert("tile_west_meadow".to_string());
        let _ = registry.register_polity(crown);
    }
    if let Ok(mut ironthorn) = PolityState::new("polity_ironthorn_marches", 210, 520, 45) {
        ironthorn.stance = DiplomacyStance::Hostile;
        ironthorn.tension_pm = 640;
        ironthorn.owned_tiles.insert("tile_frontier_ruins".to_string());
        ironthorn.owned_tiles.insert("tile_ironthorn_ridge".to_string());
        let _ = registry.register_polity(ironthorn);
    }
    if let Ok(mut wardens) = PolityState::new("polity_deepwell_wardens", 240, 500, 50) {
        wardens.stance = DiplomacyStance::Peace;
        wardens.tension_pm = 240;
        wardens.owned_tiles.insert("tile_deepwell_collar".to_string());
        let _ = registry.register_polity(wardens);
    }
    registry
}

fn build_default_campaign_engine() -> CampaignEngine {
    let mut engine = CampaignEngine::new();
    let _ = engine.register_region(CampaignRegion::active(
        "region_capital_hydro",
        vec!["tile_capital_hydro".to_string(), "tile_west_meadow".to_string()],
    ));
    let _ = engine.register_region(CampaignRegion::active(
        "region_frontier_ruins",
        vec![
            "tile_frontier_ruins".to_string(),
            "tile_deepwell_collar".to_string(),
        ],
    ));
    let _ = engine.register_region(CampaignRegion::dormant(
        "region_ironthorn_border",
        vec![
            "tile_ironthorn_ridge".to_string(),
            "tile_sunken_redoubt".to_string(),
        ],
        0,
    ));
    engine
}

fn build_default_scheduler() -> RegionScheduler {
    let mut sched = RegionScheduler::new(DEFAULT_TICKS_PER_DAY, DEFAULT_TICKS_PER_ECONOMIC_CYCLE)
        .with_fine_step_interval(25);
    sched.register_region("region_capital_hydro", RegionTier::NearFineStep, 0);
    sched.register_region("region_frontier_ruins", RegionTier::NearFineStep, 0);
    sched.register_region("region_deepwell_collar", RegionTier::NearFineStep, 0);
    sched.register_region("region_ironthorn_border", RegionTier::FarDormantAggregate, 0);
    let _ = sched.spawn_entity("region_capital_hydro", "caravan_guild_01");
    let _ = sched.spawn_entity("region_frontier_ruins", "patrol_warden_01");
    let _ = sched.spawn_entity("region_ironthorn_border", "garrison_ironthorn_01");
    sched
}

fn build_default_warfront_region() -> WarfrontRegion {
    WarfrontRegion {
        region_id: "region_frontier_ruins".to_string(),
        cycle_id: 1,
        fallback_tile_id: "tile_west_meadow".to_string(),
        contested_tiles: vec![
            "tile_frontier_ruins".to_string(),
            "tile_ironthorn_ridge".to_string(),
        ],
        pools: PopulationPools::new(120, 40, 15, 0),
    }
}

fn build_default_supply_state() -> SupplyState {
    SupplyState {
        available_supply: 220,
        caravan_in_transit: 45,
        critical_retreat_threshold: 70,
        advance_min_supply: 180,
        consumption_per_garrison: 1,
    }
}

fn build_default_companions() -> (CompanionRegistry, RaidPartySeats, BTreeMap<String, CombatRole>) {
    let mut registry = CompanionRegistry::new();
    let mut roles = BTreeMap::new();

    let defs = [
        ("res_comp_kael", "铁卫凯尔", "region_capital_hydro", CombatRole::Tank),
        ("res_comp_lyra", "岚弓莱拉", "region_frontier_ruins", CombatRole::Ranger),
        ("res_comp_seraphina", "晨曦圣女塞拉菲娜", "region_capital_hydro", CombatRole::Healer),
        ("res_comp_thorne", "烬术师索恩", "region_deepwell_collar", CombatRole::Mage),
    ];

    for (id, name, home, role) in defs {
        let _ = registry.register_resident(WorldResidentRecord::new(id, name, home, true));
        roles.insert(id.to_string(), role);
    }

    let mut seats = RaidPartySeats::new(PLAYER_PARTY_ID);
    if let Ok(ticket) = seats.reserve_slot_at(SeatMember::player(PLAYER_COMMANDER_ID, Some(0)), 0, 100) {
        let _ = seats.accept_invite(&ticket.ticket_id, true, false, 0);
    }
    roles.insert(PLAYER_COMMANDER_ID.to_string(), CombatRole::Warrior);

    (registry, seats, roles)
}

#[derive(GodotClass)]
#[class(base=Node)]
pub struct SeedWorldDirectorNode {
    base: Base<Node>,
    initialized: bool,
    world_seed: i64,
    world_id: String,
    day: i32,
    tick: u64,
    deepwell_run: DeepwellRun,
    master_loot_catalog: Vec<LootItemSpec>,
    loot_subset: WorldLootSubset,
    loot_ledger: LootLedger,
    apex_engine: ApexEcologyEngine,
    active_encounter: Option<EncounterController>,
    quest_graph: QuestGraphRuntime,
    factions: FactionRegistry,
    campaign_engine: CampaignEngine,
    delta_store: RegionDeltaStore,
    warfront_region: WarfrontRegion,
    warfront_supply: SupplyState,
    warfront_ledger: WarfrontLedger,
    last_warfront_orders: Option<Orders>,
    region_scheduler: RegionScheduler,
    recent_regional_events: Vec<RegionEvent>,
    companion_registry: CompanionRegistry,
    raid_seats: RaidPartySeats,
    companion_roles: BTreeMap<String, CombatRole>,
    formation_kind: FormationKind,
    formation_alias: String,
    tactic_order: String,
    settlements: BTreeMap<String, EncounterSettlementState>,
    floor_chest_specs: BTreeMap<String, LootItemSpec>,
    opened_chest_log: Vec<Value>,
    settled_warfront_txs: Vec<WarfrontTransaction>,
    last_floor_layout_json: Option<Value>,
}

#[godot_api]
impl INode for SeedWorldDirectorNode {
    fn init(base: Base<Node>) -> Self {
        let mut node = Self::build_fresh(base, DEFAULT_WORLD_SEED);
        node.initialized = false;
        node
    }
}

impl SeedWorldDirectorNode {
    fn build_fresh(base: Base<Node>, world_seed: i64) -> Self {
        let world_id = format!("world_cinder_{world_seed}");
        let seed_str = format!("seed_{world_seed}");
        let master_loot_catalog = build_master_loot_catalog();
        let loot_subset = generate_world_loot_subset(&world_id, &seed_str, &master_loot_catalog)
            .unwrap_or(WorldLootSubset {
                world_id: world_id.clone(),
                origin_world_digest: "0000".to_string(),
                available_reward_ids: Default::default(),
            });
        let deepwell_run = DeepwellRun::new("run_deepwell_primary", &world_id, &seed_str)
            .unwrap_or(DeepwellRun {
                run_id: "run_deepwell_primary".to_string(),
                world_id: world_id.clone(),
                world_seed: seed_str,
                current_floor: 0,
                highest_reached_floor: 0,
                unlocked_relay_camps: Default::default(),
                unlocked_side_shafts: Default::default(),
                cleared_floors: Default::default(),
                active_encounter_id: None,
                entry_seq: 0,
                carried_loot_ids: Vec::new(),
                secured_loot_ids: Vec::new(),
                sealed_on_retreat_loot_ids: Vec::new(),
                public_ops: Vec::new(),
            });
        let compiled_story = compile_default_story();
        let mut quest_graph = QuestGraphRuntime::new(compiled_story);
        let _ = quest_graph.on_event(&QuestEvent::Discover {
            quest_id: "q_ch1_deepwell_threshold".to_string(),
            trigger: DiscoveryTriggerId::NpcHail,
            tick: 0,
        });
        let _ = quest_graph.on_event(&QuestEvent::Track {
            quest_id: "q_ch1_deepwell_threshold".to_string(),
        });
        let _ = quest_graph.on_event(&QuestEvent::Discover {
            quest_id: "q_side_companion_oath".to_string(),
            trigger: DiscoveryTriggerId::RumorOverhear,
            tick: 0,
        });

        let (companion_registry, raid_seats, companion_roles) = build_default_companions();

        Self {
            base,
            initialized: true,
            world_seed,
            world_id,
            day: 0,
            tick: 0,
            deepwell_run,
            master_loot_catalog,
            loot_subset,
            loot_ledger: LootLedger::new(),
            apex_engine: ApexEcologyEngine::new(),
            active_encounter: None,
            quest_graph,
            factions: build_default_factions(),
            campaign_engine: build_default_campaign_engine(),
            delta_store: RegionDeltaStore::new(),
            warfront_region: build_default_warfront_region(),
            warfront_supply: build_default_supply_state(),
            warfront_ledger: WarfrontLedger::new(),
            last_warfront_orders: None,
            region_scheduler: build_default_scheduler(),
            recent_regional_events: Vec::new(),
            companion_registry,
            raid_seats,
            companion_roles,
            formation_kind: FormationKind::Wedge,
            formation_alias: "vanguard".to_string(),
            tactic_order: "follow".to_string(),
            settlements: BTreeMap::new(),
            floor_chest_specs: BTreeMap::new(),
            opened_chest_log: Vec::new(),
            settled_warfront_txs: Vec::new(),
            last_floor_layout_json: None,
        }
    }

    fn ensure_initialized(&mut self) {
        if !self.initialized {
            self.reset_state(self.world_seed);
        }
    }

    fn reset_state(&mut self, world_seed: i64) {
        let world_id = format!("world_cinder_{world_seed}");
        let seed_str = format!("seed_{world_seed}");
        self.world_seed = world_seed;
        self.world_id = world_id.clone();
        self.day = 0;
        self.tick = 0;
        self.master_loot_catalog = build_master_loot_catalog();
        self.loot_subset =
            generate_world_loot_subset(&world_id, &seed_str, &self.master_loot_catalog)
                .unwrap_or(WorldLootSubset {
                    world_id: world_id.clone(),
                    origin_world_digest: "0000".to_string(),
                    available_reward_ids: Default::default(),
                });
        if let Ok(run) = DeepwellRun::new("run_deepwell_primary", &world_id, &seed_str) {
            self.deepwell_run = run;
        }
        self.loot_ledger = LootLedger::new();
        self.apex_engine = ApexEcologyEngine::new();
        self.active_encounter = None;

        let compiled_story = compile_default_story();
        let mut quest_graph = QuestGraphRuntime::new(compiled_story);
        let _ = quest_graph.on_event(&QuestEvent::Discover {
            quest_id: "q_ch1_deepwell_threshold".to_string(),
            trigger: DiscoveryTriggerId::NpcHail,
            tick: 0,
        });
        let _ = quest_graph.on_event(&QuestEvent::Track {
            quest_id: "q_ch1_deepwell_threshold".to_string(),
        });
        let _ = quest_graph.on_event(&QuestEvent::Discover {
            quest_id: "q_side_companion_oath".to_string(),
            trigger: DiscoveryTriggerId::RumorOverhear,
            tick: 0,
        });
        self.quest_graph = quest_graph;

        self.factions = build_default_factions();
        self.campaign_engine = build_default_campaign_engine();
        self.delta_store = RegionDeltaStore::new();
        self.warfront_region = build_default_warfront_region();
        self.warfront_supply = build_default_supply_state();
        self.warfront_ledger = WarfrontLedger::new();
        self.last_warfront_orders = None;
        self.region_scheduler = build_default_scheduler();
        self.recent_regional_events.clear();

        let (companion_registry, raid_seats, companion_roles) = build_default_companions();
        self.companion_registry = companion_registry;
        self.raid_seats = raid_seats;
        self.companion_roles = companion_roles;
        self.formation_kind = FormationKind::Wedge;
        self.formation_alias = "vanguard".to_string();
        self.tactic_order = "follow".to_string();
        self.settlements.clear();
        self.floor_chest_specs.clear();
        self.opened_chest_log.clear();
        self.settled_warfront_txs.clear();
        self.last_floor_layout_json = None;
        self.initialized = true;
    }

    fn build_deepwell_party(&self) -> DeepwellParty {
        let mut members = vec![PartyMemberSlot {
            slot_index: 0,
            connected: true,
            alive: true,
            private_identity_id: format!("slot_host_{PLAYER_COMMANDER_ID}"),
        }];
        for (idx, resident_id) in self.companion_registry.party_bound_ids().iter().enumerate() {
            let alive = self
                .companion_registry
                .resident(resident_id)
                .map(|r| r.health_state != ResidentHealthState::Dead)
                .unwrap_or(true);
            members.push(PartyMemberSlot {
                slot_index: (idx + 1) as u16,
                connected: true,
                alive,
                private_identity_id: format!("slot_companion_{resident_id}"),
            });
        }
        DeepwellParty {
            party_id: PLAYER_PARTY_ID.to_string(),
            members,
        }
    }

    fn pick_available_loot_for_tier(&self, target_tier: u8, rng: &mut SeedRng) -> LootItemSpec {
        let mut candidates: Vec<&LootItemSpec> = self
            .master_loot_catalog
            .iter()
            .filter(|spec| {
                spec.tier <= target_tier
                    && self.loot_subset.is_available(&spec.reward_id)
                    && !(spec.world_unique
                        && self
                            .loot_ledger
                            .is_world_unique_minted(&self.world_id, &spec.reward_id))
            })
            .collect();

        let exact_tier: Vec<&LootItemSpec> = candidates
            .iter()
            .copied()
            .filter(|spec| spec.tier == target_tier)
            .collect();
        if !exact_tier.is_empty() {
            candidates = exact_tier;
        }
        if candidates.is_empty() {
            return self.master_loot_catalog[0].clone();
        }
        let idx = (rng.next_u64() as usize) % candidates.len();
        candidates[idx].clone()
    }

    fn compute_chapter_state(&self) -> (u32, String, Vec<String>) {
        let flags = self.quest_graph.unlock_flags();
        let mut unlocked = vec!["chapter_1_deepwell_collar".to_string()];
        let mut chapter_index: u32 = 1;
        let mut title = "第一章: 深井井口与荒野遗迹".to_string();

        if flags.contains("chapter_2_unlocked") || self.deepwell_run.highest_reached_floor >= 2 {
            unlocked.push("chapter_2_frontier_warfront".to_string());
            chapter_index = 2;
            title = "第二章: 铁棘边疆与补给防线".to_string();
        }
        if flags.contains("chapter_3_unlocked") || self.deepwell_run.highest_reached_floor >= 3 {
            unlocked.push("chapter_3_abyssal_sanctum".to_string());
            chapter_index = 3;
            title = "第三章: 熔渊霸主与深井重塑".to_string();
        }
        if flags.contains("stratum_2_unlocked") || self.deepwell_run.highest_reached_floor >= 11 {
            unlocked.push("chapter_4_second_stratum".to_string());
            chapter_index = 4;
            title = "第四章: 沉钟暗渠与第二生态层".to_string();
        }
        (chapter_index, title, unlocked)
    }

    fn build_quest_dag_payload(&self) -> (Vec<Value>, Vec<Value>, Vec<Value>, Vec<Value>) {
        let mut active = Vec::new();
        let mut ready = Vec::new();
        let mut completed = Vec::new();
        let mut branches = Vec::new();

        for qid in &self.quest_graph.compiled().topo_order {
            let Some(spec) = self.quest_graph.compiled().quests.get(qid) else {
                continue;
            };
            let status = self
                .quest_graph
                .status(qid)
                .unwrap_or(DiscoveryStatus::Hidden);
            let current_stage = self
                .quest_graph
                .current_stage(qid)
                .unwrap_or(spec.start_stage.as_str());
            let next_stages: Vec<String> = spec
                .stages
                .iter()
                .find(|s| s.id == current_stage)
                .map(|s| s.next_stages.clone())
                .unwrap_or_default();
            let is_ready = self.quest_graph.is_ready(qid, self.tick);
            let ending = self.quest_graph.completed_ending(qid);

            let entry = json!({
                "quest_id": qid,
                "title_zh": spec.title_zh,
                "series_id": spec.series_id,
                "arc_id": spec.arc_id,
                "status": format!("{status:?}").to_ascii_lowercase(),
                "current_stage": current_stage,
                "next_stages": next_stages,
                "prereq_quests": spec.prereq_quests,
                "completed_ending": ending,
                "is_ready": is_ready,
                "tracked": self.quest_graph.tracked_quest() == Some(qid.as_str()),
            });

            branches.push(entry.clone());
            match status {
                DiscoveryStatus::Active | DiscoveryStatus::Lead | DiscoveryStatus::Offered => {
                    active.push(entry);
                }
                DiscoveryStatus::Completed => {
                    completed.push(entry);
                }
                DiscoveryStatus::Hidden if is_ready => {
                    ready.push(entry);
                }
                _ => {}
            }
        }

        (active, ready, completed, branches)
    }

    fn build_formation_payload(
        &self,
        origin: [f32; 3],
        facing: [f32; 2],
        spacing_m: f32,
        target_pos: Option<[f32; 3]>,
    ) -> Value {
        let mut specs = vec![FormationMemberSpec {
            member_id: PLAYER_COMMANDER_ID.to_string(),
            role: CombatRole::Warrior,
            alive: true,
            legs_intact: true,
        }];
        for resident_id in self.companion_registry.party_bound_ids() {
            let role = self
                .companion_roles
                .get(&resident_id)
                .cloned()
                .unwrap_or(CombatRole::Warrior);
            let alive = self
                .companion_registry
                .resident(&resident_id)
                .map(|r| r.health_state != ResidentHealthState::Dead)
                .unwrap_or(true);
            specs.push(FormationMemberSpec {
                member_id: resident_id,
                role,
                alive,
                legs_intact: alive,
            });
        }

        let anchor = FormationAnchor {
            origin,
            facing_xz: facing,
            spacing_m: if spacing_m.is_finite() && spacing_m > 0.2 {
                spacing_m
            } else {
                2.4
            },
        };
        let obstacles: Vec<ObstacleCircle> = Vec::new();
        match compute_squad_formation(
            self.formation_kind,
            0,
            &anchor,
            &specs,
            &obstacles,
            target_pos,
        ) {
            Ok(layout) => serde_json::to_value(&layout).unwrap_or_else(|_| json!({})),
            Err(err) => json!({ "error": err.to_string() }),
        }
    }

    fn build_companion_status_value(
        &self,
        origin: [f32; 3],
        facing: [f32; 2],
        spacing_m: f32,
        action_detail: Value,
    ) -> Value {
        let mut members = Vec::new();
        members.push(json!({
            "member_id": PLAYER_COMMANDER_ID,
            "display_name": "烬冠行者",
            "is_player": true,
            "seat_index": self.raid_seats.find_member_seat(PLAYER_COMMANDER_ID).unwrap_or(0),
            "role": "warrior",
            "order": "command",
            "health": "healthy",
        }));

        for resident_id in self.companion_registry.party_bound_ids() {
            if let Some(rec) = self.companion_registry.resident(&resident_id) {
                let (seat_index, order_str) = match &rec.presence {
                    ResidentPresence::PartyBound {
                        seat_index, order, ..
                    } => {
                        let o = match order {
                            CompanionOrder::Follow => "follow",
                            CompanionOrder::HoldPosition { .. } => "hold_position",
                            CompanionOrder::Dismiss => "dismiss",
                        };
                        (*seat_index, o)
                    }
                    ResidentPresence::WorldPool => (0, "world_pool"),
                };
                let role = self
                    .companion_roles
                    .get(&resident_id)
                    .map(role_label)
                    .unwrap_or("warrior");
                members.push(json!({
                    "member_id": rec.resident_id,
                    "display_name": rec.display_name,
                    "is_player": false,
                    "seat_index": seat_index,
                    "role": role,
                    "order": order_str,
                    "health": health_label(rec.health_state),
                    "region_id": rec.current_region_id,
                }));
            }
        }

        let mut available = Vec::new();
        for resident_id in self.companion_registry.world_pool_ids() {
            if let Some(rec) = self.companion_registry.resident(&resident_id) {
                let role = self
                    .companion_roles
                    .get(&resident_id)
                    .map(role_label)
                    .unwrap_or("warrior");
                available.push(json!({
                    "resident_id": rec.resident_id,
                    "display_name": rec.display_name,
                    "role": role,
                    "home_region_id": rec.home_region_id,
                    "current_region_id": rec.current_region_id,
                    "willing_to_join": rec.willing_to_join,
                    "health": health_label(rec.health_state),
                }));
            }
        }

        let identity_audit = self
            .companion_registry
            .verify_single_identity_invariant()
            .ok()
            .and_then(|a| serde_json::to_value(a).ok())
            .unwrap_or_else(|| json!({ "duplicate_clone_count": 0 }));

        let formation_layout = self.build_formation_payload(origin, facing, spacing_m, None);

        json!({
            "ok": true,
            "party_id": self.raid_seats.party_id(),
            "formation": self.formation_alias,
            "formation_kind": self.formation_kind.as_str(),
            "tactic_order": self.tactic_order,
            "party_size": members.len(),
            "occupied_seats": self.raid_seats.occupied_or_reserved_count(),
            "vacant_seats": self.raid_seats.vacant_count(),
            "members": members,
            "available_residents": available,
            "formation_layout": formation_layout,
            "identity_audit": identity_audit,
            "action_detail": action_detail,
        })
    }

    fn compute_frontier_pressure_pm(&self) -> u32 {
        let crown_t = self
            .factions
            .polities
            .get("polity_cinder_crown")
            .map(|p| p.tension_pm)
            .unwrap_or(500);
        let iron_t = self
            .factions
            .polities
            .get("polity_ironthorn_marches")
            .map(|p| p.tension_pm)
            .unwrap_or(500);
        let disrupt = self
            .factions
            .polities
            .get("polity_cinder_crown")
            .map(|p| p.trade_disruption_pm)
            .unwrap_or(0);
        ((crown_t + iron_t) / 2)
            .saturating_add(disrupt / 4)
            .min(1000)
    }

    fn build_macro_summary_value(&self) -> Value {
        let (chapter_index, chapter_title_zh, unlocked_chapters) = self.compute_chapter_state();
        let (active_quests, ready_quests, completed_quests, quest_dag_branches) =
            self.build_quest_dag_payload();
        let frontier_pressure_pm = self.compute_frontier_pressure_pm();
        let crown_stance = self
            .factions
            .polities
            .get("polity_cinder_crown")
            .map(|p| stance_label(p.stance))
            .unwrap_or("hostile");
        let supply_stock = self
            .factions
            .polities
            .get("polity_cinder_crown")
            .map(|p| p.supply_stock)
            .unwrap_or(self.warfront_supply.available_supply);

        let regional_events: Vec<Value> = self
            .recent_regional_events
            .iter()
            .rev()
            .take(12)
            .map(|ev| {
                json!({
                    "tick": ev.tick,
                    "region_id": ev.region_id,
                    "kind": format!("{:?}", ev.kind),
                    "day_boundary_index": ev.day_boundary_index,
                    "economic_boundary_index": ev.economic_boundary_index,
                    "detail": ev.detail,
                })
            })
            .collect();

        let companion_party =
            self.build_companion_status_value([0.0, 0.0, 0.0], [0.0, -1.0], 2.4, json!({}));

        let settled_encounters: Vec<String> = self
            .settlements
            .iter()
            .filter(|(_, s)| s.settled)
            .map(|(k, _)| k.clone())
            .collect();

        json!({
            "ok": true,
            "world_seed": self.world_seed,
            "world_id": self.world_id,
            "origin_world_digest": self.loot_subset.origin_world_digest,
            "day": self.day,
            "tick": self.tick,
            "chapter_index": chapter_index,
            "chapter_title_zh": chapter_title_zh,
            "unlocked_chapters": unlocked_chapters,
            "active_quests": active_quests,
            "ready_quests": ready_quests,
            "completed_quests": completed_quests,
            "quest_dag_branches": quest_dag_branches,
            "tracked_quest_id": self.quest_graph.tracked_quest(),
            "active_hooks": self.quest_graph.active_hooks(),
            "warfront_status": {
                "campaign_id": CAMPAIGN_ID,
                "cycle_id": self.warfront_region.cycle_id,
                "stance": crown_stance,
                "frontier_pressure_pm": frontier_pressure_pm,
                "supply_stock": supply_stock,
                "caravan_in_transit": self.warfront_supply.caravan_in_transit,
                "population_pools": self.warfront_region.pools,
                "population_total": self.warfront_region.pools.total(),
                "settled_marches": self.warfront_ledger.settled_count(),
                "annexation_count": self.campaign_engine.settled_capture_count(),
                "private_contribution_credits": self.factions.private_contributions.total_private_credits(),
                "last_orders": self.last_warfront_orders,
            },
            "regional_events": regional_events,
            "companion_party": companion_party,
            "deepwell_status": {
                "run_id": self.deepwell_run.run_id,
                "current_floor": self.deepwell_run.current_floor,
                "highest_reached_floor": self.deepwell_run.highest_reached_floor,
                "cleared_floors": self.deepwell_run.cleared_floors,
                "unlocked_relay_camps": self.deepwell_run.unlocked_relay_camps,
                "active_encounter_id": self.deepwell_run.active_encounter_id,
                "carried_loot_count": self.deepwell_run.carried_loot_ids.len(),
                "secured_loot_count": self.deepwell_run.secured_loot_ids.len(),
                "opened_chests_count": self.loot_ledger.opened_chests().len(),
            },
            "campaign_rewards_settled": settled_encounters,
        })
    }
}

#[godot_api]
impl SeedWorldDirectorNode {
    /// Initialize (or re-seed) the authoritative macro-world, Deepwell labyrinth,
    /// quest DAG, campaign/warfront logistics, region scheduler, and companion roster.
    #[func]
    pub fn init_director(&mut self, world_seed: i64) -> bool {
        self.reset_state(world_seed);
        true
    }

    /// Generate and enter a deterministic Deepwell dungeon floor (`1..=100`),
    /// backed by `seed_core::deepwell`, `encounter`, `loot`, `apex`, and `taxonomy`.
    #[func]
    pub fn generate_deepwell_floor(&mut self, floor_index: i32) -> GString {
        self.ensure_initialized();
        if floor_index < 1 || floor_index > i32::from(DEEPWELL_TOTAL_FLOORS) {
            return error_json(
                "invalid_floor",
                "floor_index must be within 1..=100",
            );
        }
        let target_floor = floor_index as u16;
        let party = self.build_deepwell_party();

        // Advance sequentially through intermediate floors if jumping ahead so DeepwellRun
        // invariants stay 100% authoritative (e.g. direct Floor 3 boss inspection).
        if target_floor > 1 {
            if self.deepwell_run.current_floor == 0 {
                if !self.deepwell_run.unlocked_relay_camps.contains(&target_floor) {
                    let _ = enter_floor(&mut self.deepwell_run, 1, &party);
                    let _ = clear_current_floor(&mut self.deepwell_run, self.tick);
                }
            }
            while self.deepwell_run.current_floor > 0
                && self.deepwell_run.current_floor.saturating_add(1) < target_floor
                && target_floor > self.deepwell_run.highest_reached_floor
                && !self.deepwell_run.unlocked_relay_camps.contains(&target_floor)
            {
                let next_step = self.deepwell_run.current_floor.saturating_add(1);
                if enter_floor(&mut self.deepwell_run, next_step, &party).is_err() {
                    break;
                }
                let _ = clear_current_floor(&mut self.deepwell_run, self.tick);
            }
        }

        let receipt = match enter_floor(&mut self.deepwell_run, target_floor, &party) {
            Ok(r) => r,
            Err(err) => {
                return error_json("deepwell_enter_failed", &err.to_string());
            }
        };

        let stratum = DeepwellStratum::for_floor(target_floor).unwrap_or(DeepwellStratum::F01To10);
        let is_boss_floor = target_floor % 3 == 0 || target_floor % 10 == 0;
        let is_relay_camp = DeepwellRun::is_relay_camp_floor(target_floor);

        // Deterministic PRNG seeded from world_seed + floor_index.
        let floor_hash = compute_deterministic_hash128(&format!(
            "deepwell_layout::{}::floor::{}",
            self.world_seed, target_floor
        ));
        let seed_lo = u64::from_str_radix(&floor_hash[..16], 16).unwrap_or(target_floor as u64);
        let mut rng = SeedRng::from_seed(seed_lo ^ (self.world_seed as u64));

        // Build deterministic rooms along a vaulted stepped underground spine + side alcoves.
        let mut rooms: Vec<Value> = Vec::new();
        let mut corridors: Vec<Value> = Vec::new();
        let mut hazard_tiles: Vec<Value> = Vec::new();
        let mut monster_spawns: Vec<Value> = Vec::new();
        let mut treasure_chests: Vec<Value> = Vec::new();
        let mut encounter_actors: Vec<EncounterActor> = vec![EncounterActor::new(
            PLAYER_COMMANDER_ID,
            140,
            ResourcePool {
                stamina: 100,
                mana: 100,
                action_points: 6,
            },
        )];

        // Room 0: Entry Antechamber (with glowing Return Portal)
        rooms.push(json!({
            "index": 0,
            "id": format!("f{target_floor:02}_r0_entry"),
            "kind": "entry_antechamber",
            "label_zh": "深井入口前厅",
            "center": [0.0, 0.0, 0.0],
            "size": [14.0, 6.2, 14.0],
            "elevation_y": 0.0,
        }));

        // Room 1: Guard Hall
        let hall_w = 14.0 + (rng.range_i32(0, 2) as f32) * 2.0;
        rooms.push(json!({
            "index": 1,
            "id": format!("f{target_floor:02}_r1_guard_hall"),
            "kind": "guard_hall",
            "label_zh": "石柱戍卫大厅",
            "center": [0.0, 0.0, -24.0],
            "size": [hall_w, 6.8, 16.0],
            "elevation_y": 0.0,
        }));
        corridors.push(json!({
            "id": format!("f{target_floor:02}_c0_1"),
            "from_room": 0,
            "to_room": 1,
            "start": [0.0, 0.0, -7.0],
            "end": [0.0, 0.0, -16.0],
            "width_m": 5.2,
            "height_m": 4.8,
            "elevation_y": 0.0,
        }));

        // Room 2: West Reliquary Vault (side branch with treasure chest)
        rooms.push(json!({
            "index": 2,
            "id": format!("f{target_floor:02}_r2_reliquary"),
            "kind": "reliquary_vault",
            "label_zh": "藏宝壁龛",
            "center": [-20.0, 0.0, -24.0],
            "size": [12.0, 5.8, 12.0],
            "elevation_y": 0.0,
        }));
        corridors.push(json!({
            "id": format!("f{target_floor:02}_c1_2"),
            "from_room": 1,
            "to_room": 2,
            "start": [-(hall_w * 0.5), 0.0, -24.0],
            "end": [-14.0, 0.0, -24.0],
            "width_m": 4.6,
            "height_m": 4.5,
            "elevation_y": 0.0,
        }));

        // Room 3: East Hazard Crypt (side branch with hazard tiles + guard patrol)
        rooms.push(json!({
            "index": 3,
            "id": format!("f{target_floor:02}_r3_hazard_crypt"),
            "kind": "hazard_crypt",
            "label_zh": "符文机关石室",
            "center": [20.0, 0.0, -24.0],
            "size": [12.0, 5.8, 12.0],
            "elevation_y": 0.0,
        }));
        corridors.push(json!({
            "id": format!("f{target_floor:02}_c1_3"),
            "from_room": 1,
            "to_room": 3,
            "start": [hall_w * 0.5, 0.0, -24.0],
            "end": [14.0, 0.0, -24.0],
            "width_m": 4.6,
            "height_m": 4.5,
            "elevation_y": 0.0,
        }));

        // Room 4: Descent Chamber OR Milestone Boss Sanctum
        let final_kind = if is_boss_floor {
            "boss_sanctum"
        } else if is_relay_camp {
            "relay_safe_camp"
        } else {
            "descent_chamber"
        };
        let final_label = if is_boss_floor {
            "深井霸主圣坛"
        } else if is_relay_camp {
            "深井中继安全营地"
        } else {
            "下行石阶厅"
        };
        let final_size = if is_boss_floor {
            [22.0, 9.2, 22.0]
        } else {
            [16.0, 7.2, 16.0]
        };
        let final_center_z = if is_boss_floor { -52.0 } else { -49.0 };
        rooms.push(json!({
            "index": 4,
            "id": format!("f{target_floor:02}_r4_{final_kind}"),
            "kind": final_kind,
            "label_zh": final_label,
            "center": [0.0, 0.0, final_center_z],
            "size": final_size,
            "elevation_y": 0.0,
        }));
        corridors.push(json!({
            "id": format!("f{target_floor:02}_c1_4"),
            "from_room": 1,
            "to_room": 4,
            "start": [0.0, 0.0, -32.0],
            "end": [0.0, 0.0, final_center_z + final_size[2] * 0.5],
            "width_m": 5.6,
            "height_m": 5.2,
            "elevation_y": 0.0,
        }));

        // Hazard tiles scaled by stratum
        let hazard_element = match target_floor % 3 {
            0 => "ember_grate",
            1 => "poison_vent",
            _ => "frost_rune",
        };
        let hazard_dps = 6.0 + (target_floor as f32) * 1.5;
        hazard_tiles.push(json!({
            "id": format!("haz_f{target_floor:02}_01"),
            "room_index": 1,
            "element": hazard_element,
            "pos": [-3.2, 0.0, -24.0],
            "size": [2.6, 0.18, 2.6],
            "radius_m": 1.6,
            "damage_per_sec": hazard_dps,
        }));
        hazard_tiles.push(json!({
            "id": format!("haz_f{target_floor:02}_02"),
            "room_index": 3,
            "element": hazard_element,
            "pos": [20.0, 0.0, -24.0],
            "size": [3.0, 0.18, 3.0],
            "radius_m": 1.9,
            "damage_per_sec": hazard_dps * 1.15,
        }));
        if is_boss_floor {
            hazard_tiles.push(json!({
                "id": format!("haz_f{target_floor:02}_boss_03"),
                "room_index": 4,
                "element": "ember_grate",
                "pos": [5.5, 0.0, final_center_z],
                "size": [3.2, 0.18, 3.2],
                "radius_m": 2.0,
                "damage_per_sec": hazard_dps * 1.35,
            }));
        }

        // Monster spawns validated with UnitTaxonomy (rank x role)
        let regular_archetypes: [(&str, &str, &str, &str, &str, Rank, CombatRole, f32); 4] = [
            (
                "cfam_goblin_camp_scavenger",
                "深井哥布林拾荒兵",
                "goblin",
                "biped",
                "nimble_stab",
                Rank::Minion,
                CombatRole::None,
                55.0,
            ),
            (
                "cfam_wolf_grey_pack",
                "幽穴灰狼猎手",
                "wolf",
                "quadruped",
                "canid_lunge_bite",
                Rank::Common,
                CombatRole::Assassin,
                75.0,
            ),
            (
                "c6_mhe_mossback_bear",
                "石窟苔背守卫熊",
                "bear",
                "quadruped",
                "bear_maul",
                Rank::Elite,
                CombatRole::Tank,
                145.0,
            ),
            (
                "cfam_goblin_camp_scavenger",
                "深井哥布林斥候",
                "goblin",
                "biped",
                "nimble_stab",
                Rank::Common,
                CombatRole::Ranger,
                68.0,
            ),
        ];

        let spawn_points: [(usize, [f32; 3]); 4] = [
            (1, [-2.8, 0.0, -21.5]),
            (1, [3.2, 0.0, -26.5]),
            (2, [-18.5, 0.0, -22.5]),
            (3, [19.0, 0.0, -26.5]),
        ];

        let hp_scale = 1.0 + (f32::from(target_floor.saturating_sub(1))) * 0.18;
        for (i, (room_idx, pos)) in spawn_points.iter().enumerate() {
            let pick = (i + (rng.next_u64() as usize) % 2) % regular_archetypes.len();
            let (entry_id, name_zh, family_id, archetype, attack_style, rank, role, base_hp) =
                &regular_archetypes[pick];

            let sub_tags = if matches!(rank, Rank::Elite) {
                vec![SubTag::Commander]
            } else {
                Vec::new()
            };
            let taxonomy = UnitTaxonomy::new(
                *entry_id,
                rank.clone(),
                role.clone(),
                sub_tags,
            )
            .unwrap_or(UnitTaxonomy {
                species_id: (*entry_id).to_string(),
                rank: Rank::Common,
                role: CombatRole::Warrior,
                sub_tags: Vec::new(),
            });

            let monster_id = format!("dw_f{target_floor:02}_mob_{:02}", i + 1);
            let max_hp = (base_hp * hp_scale).round() as u32;
            encounter_actors.push(EncounterActor::new(
                monster_id.clone(),
                max_hp,
                ResourcePool {
                    stamina: 80,
                    mana: 40,
                    action_points: 4,
                },
            ));

            monster_spawns.push(json!({
                "id": monster_id,
                "entry_id": entry_id,
                "name_zh": name_zh,
                "family_id": family_id,
                "archetype": archetype,
                "attack_style": attack_style,
                "room_index": room_idx,
                "pos": pos,
                "rank": rank_label(&taxonomy.rank),
                "role": role_label(&taxonomy.role),
                "sub_tags": taxonomy.sub_tags,
                "max_hp": max_hp,
                "attack_power": (12.0 * hp_scale).round() as u32,
                "is_boss": false,
                "nocturnal": true,
            }));
        }

        // Boss chamber on milestone floors (3, 6, 9, 10, ...) backed by seed_core::apex
        let mut boss_id_str = String::new();
        let mut boss_info = Value::Null;
        if is_boss_floor {
            let (b_entry, b_name, b_family, b_arch, b_style, b_role) = if target_floor % 6 == 0 {
                (
                    "c7_apex_redsand_frilldrake",
                    "熔渊赤砂扇颈龙王",
                    "drake",
                    "quadruped",
                    "tail_whip",
                    CombatRole::Warrior,
                )
            } else {
                (
                    "c4_ca_mon_steam_slag_furnace_golem",
                    "深井熔渣蒸汽魔像王",
                    "ogre",
                    "biped",
                    "club_overhead",
                    CombatRole::Tank,
                )
            };

            let boss_taxonomy = UnitTaxonomy::new(
                b_entry,
                Rank::Boss,
                b_role,
                vec![SubTag::Commander, SubTag::Strategist],
            )
            .unwrap_or(UnitTaxonomy {
                species_id: b_entry.to_string(),
                rank: Rank::Boss,
                role: CombatRole::Tank,
                sub_tags: vec![SubTag::Commander],
            });

            boss_id_str = format!("dw_f{target_floor:02}_boss_{b_family}");
            let boss_max_hp: u64 = (280.0 * hp_scale).round() as u64;
            let apex_enc_id = format!("apex_{}_{}", receipt.encounter_id, target_floor);
            if self.apex_engine.get(&apex_enc_id).is_none() {
                let _ = self.apex_engine.spawn_apex(
                    &apex_enc_id,
                    &boss_id_str,
                    HuntingBiome::UnderworldDeepCavern,
                    boss_max_hp,
                    self.tick,
                );
            }
            let apex_stage = self
                .apex_engine
                .get(&apex_enc_id)
                .map(|a| format!("{:?}", a.stage))
                .unwrap_or_else(|| "ForagingGrounds".to_string());
            let apex_power_bps = self
                .apex_engine
                .get(&apex_enc_id)
                .map(|a| a.combat_power_bps)
                .unwrap_or(10_000);

            encounter_actors.push(EncounterActor::new(
                boss_id_str.clone(),
                boss_max_hp as u32,
                ResourcePool {
                    stamina: 150,
                    mana: 120,
                    action_points: 8,
                },
            ));

            let boss_pos = [0.0_f32, 0.0_f32, final_center_z + 1.5];
            let boss_spawn = json!({
                "id": boss_id_str,
                "entry_id": b_entry,
                "name_zh": b_name,
                "family_id": b_family,
                "archetype": b_arch,
                "attack_style": b_style,
                "room_index": 4,
                "pos": boss_pos,
                "rank": rank_label(&boss_taxonomy.rank),
                "role": role_label(&boss_taxonomy.role),
                "sub_tags": boss_taxonomy.sub_tags,
                "max_hp": boss_max_hp,
                "attack_power": (28.0 * hp_scale).round() as u32,
                "is_boss": true,
                "nocturnal": true,
                "apex_encounter_id": apex_enc_id,
                "apex_stage": apex_stage,
                "combat_power_bps": apex_power_bps,
                "breakable_parts": ["head", "horn", "wing", "tail", "shell"],
            });
            boss_info = boss_spawn.clone();
            monster_spawns.push(boss_spawn);
        }

        // Treasure chests backed by WorldLootSubset + LootLedger
        self.floor_chest_specs.clear();
        let chest_defs: Vec<(String, usize, [f32; 3], u8, &str)> = if is_boss_floor {
            vec![
                (
                    format!("chest_f{target_floor:02}_reliquary"),
                    2,
                    [-22.5, 0.0, -24.0],
                    (1 + (target_floor / 4).min(2)) as u8,
                    "藏宝壁龛铁箱",
                ),
                (
                    format!("chest_f{target_floor:02}_boss_vault"),
                    4,
                    [0.0, 0.0, final_center_z - 5.5],
                    (2 + (target_floor / 3).min(2)) as u8,
                    "霸主圣坛秘宝箱",
                ),
            ]
        } else {
            vec![
                (
                    format!("chest_f{target_floor:02}_reliquary"),
                    2,
                    [-22.5, 0.0, -24.0],
                    (1 + (target_floor / 5).min(2)) as u8,
                    "藏宝壁龛铁箱",
                ),
                (
                    format!("chest_f{target_floor:02}_crypt"),
                    3,
                    [22.5, 0.0, -24.0],
                    (target_floor / 4).min(2) as u8,
                    "石室遗物箱",
                ),
            ]
        };

        for (chest_id, room_idx, pos, tier, label_zh) in chest_defs {
            let spec = self.pick_available_loot_for_tier(tier, &mut rng);
            let opened = self.loot_ledger.is_chest_opened(
                &self.world_id,
                &receipt.encounter_id,
                &chest_id,
            );
            let reward_id = spec.reward_id.clone();
            self.floor_chest_specs.insert(chest_id.clone(), spec);
            treasure_chests.push(json!({
                "chest_id": chest_id,
                "label_zh": label_zh,
                "room_index": room_idx,
                "pos": pos,
                "tier": tier,
                "reward_id": reward_id,
                "reward_name_zh": loot_display_name_zh(&reward_id),
                "opened": opened,
                "origin_world_digest": self.loot_subset.origin_world_digest,
            }));
        }

        // Start hybrid EncounterController for this floor
        self.active_encounter = Some(EncounterController::start(
            receipt.encounter_id.clone(),
            CombatClockMode::Realtime,
            encounter_actors,
        ));

        let spawn_pos = [0.0_f32, 0.0_f32, 2.5_f32];
        let return_portal_pos = [0.0_f32, 0.0_f32, 5.2_f32];
        let next_floor_pos = [0.0_f32, 0.0_f32, final_center_z - (final_size[2] * 0.5) + 2.2];

        let payload = json!({
            "ok": true,
            "world_seed": self.world_seed,
            "world_id": self.world_id,
            "origin_world_digest": self.loot_subset.origin_world_digest,
            "floor_index": target_floor,
            "stratum": stratum.code(),
            "encounter_id": receipt.encounter_id,
            "is_boss_floor": is_boss_floor,
            "is_relay_camp": is_relay_camp,
            "boss_id": boss_id_str,
            "boss": boss_info,
            "spawn_pos": spawn_pos,
            "return_portal": {
                "id": format!("dw_f{target_floor:02}_return_portal"),
                "label_zh": "深井返回传送门",
                "hint_zh": "[E] 返回地表 (边境遗迹)",
                "pos": return_portal_pos,
            },
            "next_floor_stairs": {
                "id": format!("dw_f{target_floor:02}_next_stairs"),
                "target_floor": (target_floor + 1).min(DEEPWELL_TOTAL_FLOORS),
                "available": target_floor < DEEPWELL_TOTAL_FLOORS,
                "label_zh": format!("下行石阶 (前往第 {} 层)", (target_floor + 1).min(DEEPWELL_TOTAL_FLOORS)),
                "pos": next_floor_pos,
            },
            "rooms": rooms,
            "corridors": corridors,
            "hazard_tiles": hazard_tiles,
            "monster_spawns": monster_spawns,
            "treasure_chests": treasure_chests,
            "highest_reached_floor": self.deepwell_run.highest_reached_floor,
        });
        self.last_floor_layout_json = Some(payload.clone());
        encode_json(payload)
    }

    /// Open a Deepwell chest strictly once via `seed_core::deepwell::open_floor_chest`
    /// and `LootLedger`, returning provenance-stamped loot or failing closed on reopen.
    #[func]
    pub fn open_deepwell_chest(&mut self, chest_id: GString, slot_index: i32) -> GString {
        self.ensure_initialized();
        let cid = chest_id.to_string();
        let slot = slot_index.max(0) as u16;
        let spec = self
            .floor_chest_specs
            .get(&cid)
            .cloned()
            .unwrap_or_else(|| self.master_loot_catalog[0].clone());

        self.tick = self.tick.saturating_add(1);
        match open_floor_chest(
            &mut self.deepwell_run,
            &mut self.loot_ledger,
            &self.loot_subset,
            &cid,
            slot,
            self.tick,
            &spec,
        ) {
            Ok(receipt) => {
                if let Ok(spec_val) = serde_json::to_value(&spec) {
                    self.opened_chest_log.push(json!({
                        "encounter_id": receipt.encounter_id,
                        "chest_id": receipt.chest_id,
                        "slot_index": receipt.opener_slot_index,
                        "tick": receipt.opened_at_tick,
                        "spec": spec_val,
                    }));
                }
                encode_json(json!({
                    "ok": true,
                    "chest_id": receipt.chest_id,
                    "encounter_id": receipt.encounter_id,
                    "slot_index": receipt.opener_slot_index,
                    "reward_id": receipt.drop.reward_id,
                    "reward_name_zh": loot_display_name_zh(&receipt.drop.reward_id),
                    "instance_id": receipt.drop.instance_id,
                    "provenance": receipt.drop.provenance,
                    "carried_loot_count": self.deepwell_run.carried_loot_ids.len(),
                }))
            }
            Err(err) => error_json("chest_open_rejected", &err.to_string()),
        }
    }

    /// Settle the active Deepwell floor encounter via `clear_current_floor`,
    /// `EncounterController::end_encounter`, and `campaign_rewards::settle`.
    #[func]
    pub fn settle_floor_encounter(&mut self, floor_index: i32, clear_floor: bool) -> GString {
        self.ensure_initialized();
        self.tick = self.tick.saturating_add(1);

        let encounter_id = self
            .deepwell_run
            .active_encounter_id
            .clone()
            .unwrap_or_else(|| format!("enc_dw_f{:03}_manual", floor_index.max(1)));

        let mut cleared = false;
        if clear_floor && self.deepwell_run.current_floor > 0 {
            if clear_current_floor(&mut self.deepwell_run, self.tick).is_ok() {
                cleared = true;
            }
        }

        let end_receipt = self
            .active_encounter
            .as_mut()
            .map(|enc| enc.end_encounter("floor_cleared"));

        let reward_id = format!("dw_floor_{}_clear_sigil", floor_index.max(1));
        let participants = vec![ProofParticipant {
            slot_index: 0,
            private_identity_id: format!("slot_host_{PLAYER_COMMANDER_ID}"),
            connected_at_kill_tick: true,
            disconnected_at_tick: None,
            contribution_points: 100,
            alive_at_kill_tick: true,
            reward_id: reward_id.clone(),
        }];
        let proof = EncounterProof::new_signed(
            &encounter_id,
            &self.loot_subset.origin_world_digest,
            self.tick,
            participants,
        );

        let settlement_outcome = if let Ok(mut state) = EncounterSettlementState::new(&encounter_id)
        {
            if let Some(existing) = self.settlements.get(&encounter_id) {
                serde_json::to_value(existing).unwrap_or(Value::Null)
            } else {
                let res = settle(&mut state, &proof);
                self.settlements.insert(encounter_id.clone(), state);
                match res {
                    Ok(out) => serde_json::to_value(out).unwrap_or(Value::Null),
                    Err(e) => json!({ "error": e.to_string() }),
                }
            }
        } else {
            Value::Null
        };

        encode_json(json!({
            "ok": true,
            "floor_index": floor_index,
            "encounter_id": encounter_id,
            "cleared": cleared,
            "encounter_end": end_receipt,
            "settlement": settlement_outcome,
            "cleared_floors": self.deepwell_run.cleared_floors,
        }))
    }

    /// Retreat cleanly from the active Deepwell floor back to the surface (`floor 0`).
    #[func]
    pub fn retreat_deepwell_to_surface(&mut self) -> GString {
        self.ensure_initialized();
        self.tick = self.tick.saturating_add(1);
        if self.deepwell_run.current_floor == 0 {
            return encode_json(json!({
                "ok": true,
                "already_on_surface": true,
                "from_floor": 0,
                "to_floor": 0,
                "preserved_secured_loot_count": self.deepwell_run.secured_loot_ids.len(),
            }));
        }
        if let Some(ref mut enc) = self.active_encounter {
            let _ = enc.end_encounter("retreat_to_surface");
        }
        match retreat_to_safe_camp(&mut self.deepwell_run, 0, self.tick) {
            Ok(receipt) => encode_json(json!({
                "ok": true,
                "already_on_surface": false,
                "from_floor": receipt.from_floor,
                "to_floor": receipt.to_floor,
                "preserved_secured_loot_count": receipt.preserved_secured_loot_count,
                "sealed_unbanked_loot_count": receipt.sealed_unbanked_loot_count,
            })),
            Err(err) => error_json("retreat_failed", &err.to_string()),
        }
    }

    /// Advance macro-world campaign, four-layer quest DAG, warfront logistics &
    /// border arbitration, campaign reward settlement, and multi-region scheduler.
    #[func]
    pub fn advance_campaign_and_warfront(&mut self, day: i32, action_json: GString) -> GString {
        self.ensure_initialized();
        let target_day = day.max(self.day).max(0);
        self.day = target_day;
        let target_tick = (target_day as u64)
            .saturating_mul(self.region_scheduler.ticks_per_day())
            .max(self.tick.saturating_add(1));
        self.tick = target_tick;

        // 1. Advance multi-region scheduler (day & economic boundaries + dormant aggregation)
        let newly_emitted = self.region_scheduler.advance_until(target_tick);
        if !newly_emitted.is_empty() {
            self.recent_regional_events.extend(newly_emitted);
            if self.recent_regional_events.len() > 64 {
                let drop_n = self.recent_regional_events.len() - 64;
                self.recent_regional_events.drain(0..drop_n);
            }
        }

        // 2. Parse optional action payload
        let raw_action = action_json.to_string();
        let action_val: Value = if raw_action.trim().is_empty() {
            json!({})
        } else {
            match serde_json::from_str(&raw_action) {
                Ok(v) => v,
                Err(err) => {
                    return error_json("invalid_action_json", &err.to_string());
                }
            }
        };

        let action_name = action_val
            .get("action")
            .and_then(Value::as_str)
            .unwrap_or("advance_day")
            .trim()
            .to_ascii_lowercase();

        let mut action_result = json!({ "action": action_name, "applied": true });

        match action_name.as_str() {
            "discover_quest" => {
                let qid = action_val
                    .get("quest_id")
                    .and_then(Value::as_str)
                    .unwrap_or("q_ch2_warfront_supply");
                let trig_str = action_val
                    .get("trigger")
                    .and_then(Value::as_str)
                    .unwrap_or("board_notice");
                let trig = parse_trigger_id(trig_str).unwrap_or(DiscoveryTriggerId::BoardNotice);
                match self.quest_graph.on_event(&QuestEvent::Discover {
                    quest_id: qid.to_string(),
                    trigger: trig,
                    tick: self.tick,
                }) {
                    Ok(out) => {
                        action_result = serde_json::to_value(out).unwrap_or(action_result);
                    }
                    Err(e) => {
                        action_result = json!({ "action": action_name, "error": e.to_string() });
                    }
                }
            }
            "accept_quest" => {
                let qid = action_val
                    .get("quest_id")
                    .and_then(Value::as_str)
                    .unwrap_or("q_ch2_warfront_supply");
                match self.quest_graph.on_event(&QuestEvent::Accept {
                    quest_id: qid.to_string(),
                    tick: self.tick,
                }) {
                    Ok(out) => {
                        action_result = serde_json::to_value(out).unwrap_or(action_result);
                    }
                    Err(e) => {
                        action_result = json!({ "action": action_name, "error": e.to_string() });
                    }
                }
            }
            "advance_quest_stage" => {
                let qid = action_val
                    .get("quest_id")
                    .and_then(Value::as_str)
                    .unwrap_or("q_ch1_deepwell_threshold");
                let next_stage = action_val
                    .get("next_stage_id")
                    .and_then(Value::as_str)
                    .unwrap_or("");
                let resolved_next = if !next_stage.is_empty() {
                    next_stage.to_string()
                } else {
                    self.quest_graph
                        .compiled()
                        .quests
                        .get(qid)
                        .and_then(|q| {
                            let cur = self
                                .quest_graph
                                .current_stage(qid)
                                .unwrap_or(&q.start_stage);
                            q.stages
                                .iter()
                                .find(|s| s.id == cur)
                                .and_then(|s| s.next_stages.first().cloned())
                        })
                        .unwrap_or_default()
                };
                match self.quest_graph.on_event(&QuestEvent::AdvanceStage {
                    quest_id: qid.to_string(),
                    next_stage_id: resolved_next,
                    tick: self.tick,
                }) {
                    Ok(out) => {
                        action_result = serde_json::to_value(out).unwrap_or(action_result);
                    }
                    Err(e) => {
                        action_result = json!({ "action": action_name, "error": e.to_string() });
                    }
                }
            }
            "reinforce_front" => {
                let supply_bonus = action_val
                    .get("supply_bonus")
                    .and_then(Value::as_u64)
                    .unwrap_or(60);
                let pressure_delta = action_val
                    .get("pressure_delta")
                    .and_then(Value::as_i64)
                    .unwrap_or(-60);
                self.warfront_supply.available_supply = self
                    .warfront_supply
                    .available_supply
                    .saturating_add(supply_bonus);
                if let Some(crown) = self.factions.polities.get_mut("polity_cinder_crown") {
                    if pressure_delta < 0 {
                        crown.tension_pm =
                            crown.tension_pm.saturating_sub(pressure_delta.unsigned_abs() as u32);
                    } else {
                        crown.tension_pm = crown
                            .tension_pm
                            .saturating_add(pressure_delta as u32)
                            .min(1000);
                    }
                }
                action_result = json!({
                    "action": "reinforce_front",
                    "supply_bonus": supply_bonus,
                    "available_supply": self.warfront_supply.available_supply,
                });
            }
            "resolve_border_campaign" => {
                let polity_id = action_val
                    .get("polity_id")
                    .and_then(Value::as_str)
                    .unwrap_or("polity_cinder_crown");
                let tile_id = action_val
                    .get("tile_id")
                    .and_then(Value::as_str)
                    .unwrap_or("tile_frontier_ruins");
                let region_id = action_val
                    .get("region_id")
                    .and_then(Value::as_str)
                    .unwrap_or("region_frontier_ruins");
                let contributor_id = action_val
                    .get("contributor_id")
                    .and_then(Value::as_str)
                    .unwrap_or("contrib_vanguard_01");
                let cycle_id = self.warfront_region.cycle_id;
                let claims = vec![CaptureClaim {
                    campaign_id: CAMPAIGN_ID.to_string(),
                    cycle_id,
                    claim: TerritorialClaim {
                        claim_id: format!("clm_{cycle_id}_{tile_id}"),
                        claimant_polity_id: polity_id.to_string(),
                        region_id: region_id.to_string(),
                        tile_id: tile_id.to_string(),
                        priority: 85,
                        issued_tick: self.tick,
                    },
                    contributor_id: Some(contributor_id.to_string()),
                    contribution_credit: 50,
                }];
                match self.campaign_engine.resolve_cross_region_captures(
                    CAMPAIGN_ID,
                    cycle_id,
                    self.tick,
                    &claims,
                    &mut self.factions,
                    &mut self.delta_store,
                ) {
                    Ok(report) => {
                        action_result = serde_json::to_value(report).unwrap_or(action_result);
                    }
                    Err(e) => {
                        action_result = json!({ "action": action_name, "error": e.to_string() });
                    }
                }
            }
            "wake_region" => {
                let region_id = action_val
                    .get("region_id")
                    .and_then(Value::as_str)
                    .unwrap_or("region_ironthorn_border");
                let elapsed = target_day.max(1) as u64;
                let camp_wake = self.campaign_engine.wake_dormant_region(region_id, elapsed);
                let wm_res = self.region_scheduler.watermark(region_id).map(|mut wm| {
                    wm.tick = self.tick;
                    self.region_scheduler.activate(region_id, wm)
                });
                action_result = json!({
                    "action": "wake_region",
                    "region_id": region_id,
                    "campaign_was_dormant": camp_wake.unwrap_or(false),
                    "scheduler_activated": wm_res.is_some(),
                });
            }
            "trigger_procedural" => {
                let gen_id = action_val
                    .get("generator_id")
                    .and_then(Value::as_str)
                    .unwrap_or("proc_frontier_bounty");
                match self.quest_graph.on_event(&QuestEvent::TriggerProcedural {
                    generator_id: gen_id.to_string(),
                    tick: self.tick,
                }) {
                    Ok(out) => {
                        action_result = serde_json::to_value(out).unwrap_or(action_result);
                    }
                    Err(e) => {
                        action_result = json!({ "action": action_name, "error": e.to_string() });
                    }
                }
            }
            "settle_campaign_reward" => {
                let enc_id = action_val
                    .get("encounter_id")
                    .and_then(Value::as_str)
                    .unwrap_or("enc_frontier_campaign_01");
                let rew_id = action_val
                    .get("reward_id")
                    .and_then(Value::as_str)
                    .unwrap_or("rew_frontier_merit_seal");
                let proof = EncounterProof::new_signed(
                    enc_id,
                    &self.loot_subset.origin_world_digest,
                    self.tick,
                    vec![ProofParticipant {
                        slot_index: 0,
                        private_identity_id: format!("slot_host_{PLAYER_COMMANDER_ID}"),
                        connected_at_kill_tick: true,
                        disconnected_at_tick: None,
                        contribution_points: 120,
                        alive_at_kill_tick: true,
                        reward_id: rew_id.to_string(),
                    }],
                );
                if let Ok(mut st) = EncounterSettlementState::new(enc_id) {
                    let res = settle(&mut st, &proof);
                    self.settlements.insert(enc_id.to_string(), st);
                    action_result = match res {
                        Ok(o) => serde_json::to_value(o).unwrap_or(action_result),
                        Err(e) => json!({ "action": action_name, "error": e.to_string() }),
                    };
                }
            }
            _ => {}
        }

        // 3. Tick quest_graph deadlines and advance polity diplomacy & warfront orders
        let _ = self.quest_graph.on_event(&QuestEvent::Tick { tick: self.tick });

        let polity_ids: Vec<String> = self.factions.polities.keys().cloned().collect();
        for pid in polity_ids {
            if let Some(polity) = self.factions.polities.get_mut(&pid) {
                if pid == "polity_ironthorn_marches" && target_day > 0 {
                    polity.tension_pm = polity.tension_pm.saturating_add(15).min(860);
                }
            }
            let _ = self.factions.advance_polity_cycle(&pid, self.tick);
        }

        self.warfront_region.cycle_id = (target_day as u64).max(1);
        let cycle_id = self.warfront_region.cycle_id;
        let claims = vec![
            TerritorialClaim {
                claim_id: format!("wf_clm_crown_{cycle_id}"),
                claimant_polity_id: "polity_cinder_crown".to_string(),
                region_id: self.warfront_region.region_id.clone(),
                tile_id: "tile_frontier_ruins".to_string(),
                priority: 80,
                issued_tick: self.tick,
            },
            TerritorialClaim {
                claim_id: format!("wf_clm_iron_{cycle_id}"),
                claimant_polity_id: "polity_ironthorn_marches".to_string(),
                region_id: self.warfront_region.region_id.clone(),
                tile_id: "tile_ironthorn_ridge".to_string(),
                priority: 75,
                issued_tick: self.tick,
            },
        ];

        if let Some(crown_polity) = self.factions.polities.get("polity_cinder_crown").cloned() {
            let orders = plan_front(
                &crown_polity,
                &self.warfront_region,
                &self.warfront_supply,
                &claims,
            );
            // Settle one conserved march if garrison is marching and sufficient
            if orders.orders.iter().any(|o| {
                matches!(o.kind, seed_core::warfront::FrontOrderKind::MarchCapture)
            }) && self.warfront_region.pools.garrison >= 4
            {
                let tx = WarfrontTransaction {
                    tx_id: format!("wf_tx_{cycle_id}_tile_frontier_ruins"),
                    cycle_id,
                    region_id: self.warfront_region.region_id.clone(),
                    tile_id: "tile_frontier_ruins".to_string(),
                    polity_id: "polity_cinder_crown".to_string(),
                    committed_garrison: 20,
                    casualties: 1,
                    displaced_refugees: 1,
                };
                if let Ok(settlement) = self
                    .warfront_ledger
                    .settle_march(&tx, &mut self.warfront_region.pools)
                {
                    if settlement.settled {
                        self.settled_warfront_txs.push(tx);
                    }
                }
            }
            self.last_warfront_orders = Some(orders);
        }

        let mut summary = self.build_macro_summary_value();
        if let Some(obj) = summary.as_object_mut() {
            obj.insert("action_result".to_string(), action_result);
        }
        encode_json(summary)
    }

    /// Manage the single-identity companion party & tactical squad formation
    /// (`recruit`, `dismiss`, `set_formation`, `issue_order`, `sync_health`, `status`).
    #[func]
    pub fn manage_companion_party(&mut self, cmd_json: GString) -> GString {
        self.ensure_initialized();
        let raw = cmd_json.to_string();
        let parsed: Value = if raw.trim().is_empty() {
            json!({ "cmd": "status" })
        } else {
            match serde_json::from_str(&raw) {
                Ok(v) => v,
                Err(err) => {
                    return error_json("invalid_cmd_json", &err.to_string());
                }
            }
        };

        let cmd = parsed
            .get("cmd")
            .or_else(|| parsed.get("action"))
            .and_then(Value::as_str)
            .unwrap_or("status")
            .trim()
            .to_ascii_lowercase();

        let origin = parsed
            .get("origin")
            .and_then(Value::as_array)
            .filter(|a| a.len() >= 3)
            .map(|a| {
                [
                    a[0].as_f64().unwrap_or(0.0) as f32,
                    a[1].as_f64().unwrap_or(0.0) as f32,
                    a[2].as_f64().unwrap_or(0.0) as f32,
                ]
            })
            .unwrap_or([0.0, 0.0, 0.0]);

        let facing = parsed
            .get("facing")
            .and_then(Value::as_array)
            .filter(|a| a.len() >= 2)
            .map(|a| {
                [
                    a[0].as_f64().unwrap_or(0.0) as f32,
                    a[1].as_f64().unwrap_or(-1.0) as f32,
                ]
            })
            .unwrap_or([0.0, -1.0]);

        let spacing_m = parsed
            .get("spacing_m")
            .and_then(Value::as_f64)
            .unwrap_or(2.4) as f32;

        self.tick = self.tick.saturating_add(1);
        let action_detail: Value;

        match cmd.as_str() {
            "recruit" => {
                let target_id = parsed
                    .get("resident_id")
                    .and_then(Value::as_str)
                    .map(str::to_string)
                    .or_else(|| self.companion_registry.world_pool_ids().into_iter().next())
                    .unwrap_or_default();
                if target_id.is_empty() {
                    return error_json("no_available_resident", "no resident available to recruit");
                }
                match self.companion_registry.recruit_companion(
                    &target_id,
                    &mut self.raid_seats,
                    Some(0),
                    self.tick,
                    600,
                ) {
                    Ok(binding) => {
                        action_detail = serde_json::to_value(binding).unwrap_or(json!({}));
                    }
                    Err(err) => {
                        return error_json("recruit_failed", &err.to_string());
                    }
                }
            }
            "dismiss" => {
                let target_id = parsed
                    .get("resident_id")
                    .and_then(Value::as_str)
                    .map(str::to_string)
                    .or_else(|| self.companion_registry.party_bound_ids().into_iter().last())
                    .unwrap_or_default();
                if target_id.is_empty() {
                    return error_json("no_recruited_companion", "no companion to dismiss");
                }
                let return_region = parsed.get("return_region_id").and_then(Value::as_str);
                match self.companion_registry.dismiss_companion(
                    &target_id,
                    &mut self.raid_seats,
                    return_region,
                    self.tick,
                ) {
                    Ok(receipt) => {
                        action_detail = serde_json::to_value(receipt).unwrap_or(json!({}));
                    }
                    Err(err) => {
                        return error_json("dismiss_failed", &err.to_string());
                    }
                }
            }
            "set_formation" | "switch_formation" | "formation" => {
                let raw_form = parsed
                    .get("formation")
                    .and_then(Value::as_str)
                    .unwrap_or("vanguard");
                let Some((kind, alias)) = parse_formation_kind(raw_form) else {
                    return error_json(
                        "invalid_formation",
                        "expected vanguard/skirmish/protect/phalanx/wedge/skirmish_line/protective_ring/flank_pincer/kite_stagger",
                    );
                };
                self.formation_kind = kind;
                self.formation_alias = alias.clone();
                action_detail = json!({
                    "cmd": "set_formation",
                    "formation": alias,
                    "formation_kind": kind.as_str(),
                });
            }
            "issue_order" | "order" => {
                let raw_order = parsed
                    .get("order")
                    .and_then(Value::as_str)
                    .unwrap_or("follow")
                    .trim()
                    .to_ascii_lowercase();
                let region_id = parsed
                    .get("region_id")
                    .and_then(Value::as_str)
                    .unwrap_or("region_frontier_ruins")
                    .to_string();
                let order = match raw_order.as_str() {
                    "follow" => CompanionOrder::Follow,
                    "hold" | "hold_position" | "defend" => {
                        CompanionOrder::HoldPosition { region_id }
                    }
                    "dismiss" => CompanionOrder::Dismiss,
                    _ => {
                        return error_json(
                            "invalid_order",
                            "expected follow, hold_position/hold, or dismiss",
                        );
                    }
                };

                let targets: Vec<String> = match parsed.get("resident_id").and_then(Value::as_str) {
                    Some(rid) if !rid.trim().is_empty() => vec![rid.to_string()],
                    _ => self.companion_registry.party_bound_ids(),
                };
                let mut ordered_ids = Vec::new();
                for rid in targets {
                    if self
                        .companion_registry
                        .issue_order(&rid, order.clone(), &mut self.raid_seats, self.tick)
                        .is_ok()
                    {
                        ordered_ids.push(rid);
                    }
                }
                self.tactic_order = match order {
                    CompanionOrder::Follow => "follow".to_string(),
                    CompanionOrder::HoldPosition { .. } => "hold_position".to_string(),
                    CompanionOrder::Dismiss => "dismiss".to_string(),
                };
                action_detail = json!({
                    "cmd": "issue_order",
                    "order": self.tactic_order,
                    "affected_companions": ordered_ids,
                });
            }
            "sync_health" => {
                let rid = parsed
                    .get("resident_id")
                    .and_then(Value::as_str)
                    .unwrap_or("");
                let h_raw = parsed
                    .get("health")
                    .and_then(Value::as_str)
                    .unwrap_or("healthy")
                    .trim()
                    .to_ascii_lowercase();
                let new_state = match h_raw.as_str() {
                    "healthy" => ResidentHealthState::Healthy,
                    "injured" => ResidentHealthState::Injured,
                    "downed" => ResidentHealthState::Downed,
                    "dead" => ResidentHealthState::Dead,
                    _ => return error_json("invalid_health", "expected healthy/injured/downed/dead"),
                };
                match self.companion_registry.sync_health_state(
                    rid,
                    new_state,
                    &mut self.raid_seats,
                    self.tick,
                ) {
                    Ok(()) => {
                        action_detail = json!({
                            "cmd": "sync_health",
                            "resident_id": rid,
                            "health": health_label(new_state),
                        });
                    }
                    Err(err) => return error_json("sync_health_failed", &err.to_string()),
                }
            }
            _ => {
                action_detail = json!({ "cmd": "status" });
            }
        }

        let payload = self.build_companion_status_value(origin, facing, spacing_m, action_detail);
        encode_json(payload)
    }

    /// Return the full macro-world summary (campaign chapter, quest DAG, warfront,
    /// regional events, companion formation, Deepwell progress) for HUD Journal display.
    #[func]
    pub fn get_macro_world_summary_json(&mut self) -> GString {
        self.ensure_initialized();
        encode_json(self.build_macro_summary_value())
    }

    /// Capture a complete, lossless JSON snapshot of all director state for F5 quick-save.
    #[func]
    pub fn snapshot_director_json(&self) -> GString {
        let mut map = Map::new();
        map.insert(
            "schema_version".to_string(),
            Value::from(DIRECTOR_SNAPSHOT_SCHEMA_VERSION),
        );
        map.insert("initialized".to_string(), Value::Bool(self.initialized));
        map.insert("world_seed".to_string(), Value::from(self.world_seed));
        map.insert("world_id".to_string(), Value::String(self.world_id.clone()));
        map.insert("day".to_string(), Value::from(self.day));
        map.insert("tick".to_string(), Value::from(self.tick));
        map.insert(
            "formation_alias".to_string(),
            Value::String(self.formation_alias.clone()),
        );
        map.insert(
            "tactic_order".to_string(),
            Value::String(self.tactic_order.clone()),
        );

        let factions_val = match (
            serde_json::to_value(&self.factions.config),
            serde_json::to_value(&self.factions.polities),
            serde_json::to_value(&self.factions.public_territory),
            serde_json::to_value(self.factions.private_contributions.entries()),
        ) {
            (Ok(cfg), Ok(pols), Ok(pub_terr), Ok(priv_entries)) => json!({
                "config": cfg,
                "polities": pols,
                "public_territory": pub_terr,
                "private_contribution_entries": priv_entries,
            }),
            _ => return error_json("snapshot_encode_error", "failed to serialize factions"),
        };

        let fields: [(&str, Result<Value, serde_json::Error>); 18] = [
            ("deepwell_run", serde_json::to_value(&self.deepwell_run)),
            ("loot_subset", serde_json::to_value(&self.loot_subset)),
            ("opened_chest_log", serde_json::to_value(&self.opened_chest_log)),
            ("apex_engine", serde_json::to_value(&self.apex_engine)),
            ("active_encounter", serde_json::to_value(&self.active_encounter)),
            ("quest_graph", serde_json::to_value(&self.quest_graph)),
            ("factions", Ok(factions_val)),
            ("campaign_engine", serde_json::to_value(&self.campaign_engine)),
            ("delta_store", serde_json::to_value(&self.delta_store)),
            ("warfront_region", serde_json::to_value(&self.warfront_region)),
            ("warfront_supply", serde_json::to_value(&self.warfront_supply)),
            (
                "settled_warfront_txs",
                serde_json::to_value(&self.settled_warfront_txs),
            ),
            (
                "last_warfront_orders",
                serde_json::to_value(&self.last_warfront_orders),
            ),
            ("region_scheduler", serde_json::to_value(&self.region_scheduler)),
            (
                "recent_regional_events",
                serde_json::to_value(&self.recent_regional_events),
            ),
            (
                "companion_registry",
                serde_json::to_value(&self.companion_registry),
            ),
            ("raid_seats", serde_json::to_value(&self.raid_seats)),
            ("companion_roles", serde_json::to_value(&self.companion_roles)),
        ];

        for (key, res) in fields {
            match res {
                Ok(v) => {
                    map.insert(key.to_string(), v);
                }
                Err(err) => {
                    return error_json(
                        "snapshot_encode_error",
                        &format!("failed to serialize '{key}': {err}"),
                    );
                }
            }
        }

        let extra_fields: [(&str, Result<Value, serde_json::Error>); 3] = [
            ("formation_kind", serde_json::to_value(&self.formation_kind)),
            ("settlements", serde_json::to_value(&self.settlements)),
            (
                "floor_chest_specs",
                serde_json::to_value(&self.floor_chest_specs),
            ),
        ];
        for (key, res) in extra_fields {
            match res {
                Ok(v) => {
                    map.insert(key.to_string(), v);
                }
                Err(err) => {
                    return error_json(
                        "snapshot_encode_error",
                        &format!("failed to serialize '{key}': {err}"),
                    );
                }
            }
        }

        encode_json(Value::Object(map))
    }

    /// Atomically restore all director state from a JSON snapshot (F9 quick-load).
    /// Returns `false` without mutating live state if the snapshot is malformed or incompatible.
    #[func]
    pub fn restore_director_json(&mut self, json_str: GString) -> bool {
        let raw = json_str.to_string();
        let Ok(Value::Object(map)) = serde_json::from_str::<Value>(&raw) else {
            return false;
        };

        let schema_v = map
            .get("schema_version")
            .and_then(Value::as_u64)
            .unwrap_or(0) as u32;
        if schema_v != DIRECTOR_SNAPSHOT_SCHEMA_VERSION {
            return false;
        }

        let Some(world_seed) = map.get("world_seed").and_then(Value::as_i64) else {
            return false;
        };
        let Some(world_id) = map.get("world_id").and_then(Value::as_str) else {
            return false;
        };
        let Some(day) = map.get("day").and_then(Value::as_i64) else {
            return false;
        };
        let Some(tick) = map.get("tick").and_then(Value::as_u64) else {
            return false;
        };

        let Ok(deepwell_run) = map
            .get("deepwell_run")
            .cloned()
            .ok_or(())
            .and_then(|v| serde_json::from_value::<DeepwellRun>(v).map_err(|_| ()))
        else {
            return false;
        };
        let Ok(loot_subset) = map
            .get("loot_subset")
            .cloned()
            .ok_or(())
            .and_then(|v| serde_json::from_value::<WorldLootSubset>(v).map_err(|_| ()))
        else {
            return false;
        };
        let Ok(opened_chest_log) = map
            .get("opened_chest_log")
            .cloned()
            .ok_or(())
            .and_then(|v| serde_json::from_value::<Vec<Value>>(v).map_err(|_| ()))
        else {
            return false;
        };
        let mut loot_ledger = LootLedger::new();
        for entry in &opened_chest_log {
            let Some(enc_id) = entry.get("encounter_id").and_then(Value::as_str) else {
                return false;
            };
            let Some(chest_id) = entry.get("chest_id").and_then(Value::as_str) else {
                return false;
            };
            let Some(slot_index) = entry.get("slot_index").and_then(Value::as_u64) else {
                return false;
            };
            let Some(opened_tick) = entry.get("tick").and_then(Value::as_u64) else {
                return false;
            };
            let Ok(spec) = entry
                .get("spec")
                .cloned()
                .ok_or(())
                .and_then(|v| serde_json::from_value::<LootItemSpec>(v).map_err(|_| ()))
            else {
                return false;
            };
            if loot_ledger
                .open_chest(
                    &loot_subset,
                    enc_id,
                    chest_id,
                    slot_index as u16,
                    opened_tick,
                    &spec,
                )
                .is_err()
            {
                return false;
            }
        }

        let Ok(apex_engine) = map
            .get("apex_engine")
            .cloned()
            .ok_or(())
            .and_then(|v| serde_json::from_value::<ApexEcologyEngine>(v).map_err(|_| ()))
        else {
            return false;
        };
        let active_encounter: Option<EncounterController> = match map.get("active_encounter") {
            Some(Value::Null) | None => None,
            Some(v) => match serde_json::from_value(v.clone()) {
                Ok(enc) => Some(enc),
                Err(_) => return false,
            },
        };
        let Ok(quest_graph) = map
            .get("quest_graph")
            .cloned()
            .ok_or(())
            .and_then(|v| serde_json::from_value::<QuestGraphRuntime>(v).map_err(|_| ()))
        else {
            return false;
        };

        // Reconstruct FactionRegistry losslessly from JSON-safe projection
        let Some(Value::Object(factions_obj)) = map.get("factions") else {
            return false;
        };
        let Ok(f_config) = factions_obj
            .get("config")
            .cloned()
            .ok_or(())
            .and_then(|v| serde_json::from_value::<HysteresisConfig>(v).map_err(|_| ()))
        else {
            return false;
        };
        let Ok(f_polities) = factions_obj
            .get("polities")
            .cloned()
            .ok_or(())
            .and_then(|v| serde_json::from_value::<BTreeMap<String, PolityState>>(v).map_err(|_| ()))
        else {
            return false;
        };
        let Ok(f_public_territory) = factions_obj
            .get("public_territory")
            .cloned()
            .ok_or(())
            .and_then(|v| serde_json::from_value::<PublicTerritoryLedger>(v).map_err(|_| ()))
        else {
            return false;
        };
        let Ok(f_priv_entries) = factions_obj
            .get("private_contribution_entries")
            .cloned()
            .ok_or(())
            .and_then(|v| {
                serde_json::from_value::<Vec<PrivateContributionEntry>>(v).map_err(|_| ())
            })
        else {
            return false;
        };
        let mut private_contributions = PrivateContributionLedger::new();
        for pe in f_priv_entries {
            if private_contributions
                .record_contribution(
                    pe.receipt_id,
                    pe.contributor_id,
                    pe.polity_id,
                    pe.campaign_id,
                    pe.credit_points,
                    pe.recorded_tick,
                )
                .is_err()
            {
                return false;
            }
        }
        let factions = FactionRegistry {
            config: f_config,
            polities: f_polities,
            public_territory: f_public_territory,
            private_contributions,
        };

        let Ok(campaign_engine) = map
            .get("campaign_engine")
            .cloned()
            .ok_or(())
            .and_then(|v| serde_json::from_value::<CampaignEngine>(v).map_err(|_| ()))
        else {
            return false;
        };
        let Ok(delta_store) = map
            .get("delta_store")
            .cloned()
            .ok_or(())
            .and_then(|v| serde_json::from_value::<RegionDeltaStore>(v).map_err(|_| ()))
        else {
            return false;
        };
        let Ok(warfront_region) = map
            .get("warfront_region")
            .cloned()
            .ok_or(())
            .and_then(|v| serde_json::from_value::<WarfrontRegion>(v).map_err(|_| ()))
        else {
            return false;
        };
        let Ok(warfront_supply) = map
            .get("warfront_supply")
            .cloned()
            .ok_or(())
            .and_then(|v| serde_json::from_value::<SupplyState>(v).map_err(|_| ()))
        else {
            return false;
        };
        let Ok(settled_warfront_txs) = map
            .get("settled_warfront_txs")
            .cloned()
            .ok_or(())
            .and_then(|v| serde_json::from_value::<Vec<WarfrontTransaction>>(v).map_err(|_| ()))
        else {
            return false;
        };
        let mut warfront_ledger = WarfrontLedger::new();
        let mut scratch_pools = PopulationPools::new(1_000_000, 0, 0, 0);
        for tx in &settled_warfront_txs {
            if warfront_ledger
                .settle_march(tx, &mut scratch_pools)
                .is_err()
            {
                return false;
            }
        }

        let last_warfront_orders: Option<Orders> = match map.get("last_warfront_orders") {
            Some(Value::Null) | None => None,
            Some(v) => match serde_json::from_value(v.clone()) {
                Ok(o) => Some(o),
                Err(_) => return false,
            },
        };
        let Ok(region_scheduler) = map
            .get("region_scheduler")
            .cloned()
            .ok_or(())
            .and_then(|v| serde_json::from_value::<RegionScheduler>(v).map_err(|_| ()))
        else {
            return false;
        };
        let Ok(recent_regional_events) = map
            .get("recent_regional_events")
            .cloned()
            .ok_or(())
            .and_then(|v| serde_json::from_value::<Vec<RegionEvent>>(v).map_err(|_| ()))
        else {
            return false;
        };
        let Ok(companion_registry) = map
            .get("companion_registry")
            .cloned()
            .ok_or(())
            .and_then(|v| serde_json::from_value::<CompanionRegistry>(v).map_err(|_| ()))
        else {
            return false;
        };
        let Ok(raid_seats) = map
            .get("raid_seats")
            .cloned()
            .ok_or(())
            .and_then(|v| serde_json::from_value::<RaidPartySeats>(v).map_err(|_| ()))
        else {
            return false;
        };
        let Ok(companion_roles) = map
            .get("companion_roles")
            .cloned()
            .ok_or(())
            .and_then(|v| serde_json::from_value::<BTreeMap<String, CombatRole>>(v).map_err(|_| ()))
        else {
            return false;
        };
        let Ok(formation_kind) = map
            .get("formation_kind")
            .cloned()
            .ok_or(())
            .and_then(|v| serde_json::from_value::<FormationKind>(v).map_err(|_| ()))
        else {
            return false;
        };
        let formation_alias = map
            .get("formation_alias")
            .and_then(Value::as_str)
            .map(str::to_string)
            .unwrap_or_else(|| formation_alias_for(formation_kind).to_string());
        let tactic_order = map
            .get("tactic_order")
            .and_then(Value::as_str)
            .unwrap_or("follow")
            .to_string();
        let Ok(settlements) = map
            .get("settlements")
            .cloned()
            .ok_or(())
            .and_then(|v| {
                serde_json::from_value::<BTreeMap<String, EncounterSettlementState>>(v)
                    .map_err(|_| ())
            })
        else {
            return false;
        };
        let Ok(floor_chest_specs) = map
            .get("floor_chest_specs")
            .cloned()
            .ok_or(())
            .and_then(|v| {
                serde_json::from_value::<BTreeMap<String, LootItemSpec>>(v).map_err(|_| ())
            })
        else {
            return false;
        };

        // Atomic commit after every field validated.
        self.initialized = true;
        self.world_seed = world_seed;
        self.world_id = world_id.to_string();
        self.day = day as i32;
        self.tick = tick;
        self.deepwell_run = deepwell_run;
        self.master_loot_catalog = build_master_loot_catalog();
        self.loot_subset = loot_subset;
        self.loot_ledger = loot_ledger;
        self.opened_chest_log = opened_chest_log;
        self.apex_engine = apex_engine;
        self.active_encounter = active_encounter;
        self.quest_graph = quest_graph;
        self.factions = factions;
        self.campaign_engine = campaign_engine;
        self.delta_store = delta_store;
        self.warfront_region = warfront_region;
        self.warfront_supply = warfront_supply;
        self.warfront_ledger = warfront_ledger;
        self.settled_warfront_txs = settled_warfront_txs;
        self.last_warfront_orders = last_warfront_orders;
        self.region_scheduler = region_scheduler;
        self.recent_regional_events = recent_regional_events;
        self.companion_registry = companion_registry;
        self.raid_seats = raid_seats;
        self.companion_roles = companion_roles;
        self.formation_kind = formation_kind;
        self.formation_alias = formation_alias;
        self.tactic_order = tactic_order;
        self.settlements = settlements;
        self.floor_chest_specs = floor_chest_specs;
        self.last_floor_layout_json = None;
        true
    }
}
