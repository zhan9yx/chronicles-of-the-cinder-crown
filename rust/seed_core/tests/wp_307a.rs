//! Ticket 307A acceptance tests (C): quest.rs backward compatibility,
//! 4-layer story compiler, 12-quest chain reachability, AND/OR prerequisites,
//! all 8 QuestDiscovery triggers, same-tick deadline expiry, missing bespoke assets,
//! dead-end/cycle rejection, and duplicate reward claim rejection.

use seed_core::quest::{
    ContentOrigin, DiscoveryPolicy, DiscoveryStatus, DiscoveryTriggerId, GuidanceMode, QuestEngine,
    QuestError, QuestLayer, QuestNode, QuestState, QuestTriggerEvent, QuestTriggerKind,
    VERTICAL_SLICE_QUEST_ID,
};
use seed_core::quest_graph::{
    compile_story, ArcSpec, CustomAssetRequest, ExpiredAftermath, PrereqEnding,
    ProceduralGeneratorSpec, QuestEvent, QuestGraphRuntime, QuestSpec, QuestStageSpec, SeriesSpec,
    StageKind, StoryAssetRegistry, StoryGraphError, StoryTopology, StorylineSpec, TimeLimitSpec,
};
use seed_core::{INSTALLED_TICKETS, REGISTERED_CORE_MODULES};

fn simple_linear_stages(end_id: &str, reward: Option<&str>, hook: Option<&str>) -> Vec<QuestStageSpec> {
    vec![
        QuestStageSpec {
            id: "s0".to_string(),
            kind: StageKind::Dialogue,
            next_stages: vec![end_id.to_string()],
            reward_id: None,
            spawn_followup_hook: None,
            faction_id: None,
            faction_delta: 0,
            unlock_flag: None,
        },
        QuestStageSpec {
            id: end_id.to_string(),
            kind: StageKind::Ending,
            next_stages: Vec::new(),
            reward_id: reward.map(ToString::to_string),
            spawn_followup_hook: hook.map(ToString::to_string),
            faction_id: None,
            faction_delta: 0,
            unlock_flag: None,
        },
    ]
}

fn build_12_quest_topology() -> (StoryTopology, StoryAssetRegistry) {
    let mut quests = Vec::new();
    let modes = DiscoveryTriggerId::ALL;

    // q01: root quest with bespoke asset + BoardNotice (can decline + reoffer)
    quests.push(QuestSpec {
        id: "q01".to_string(),
        title_zh: "序章：焦灰告示".to_string(),
        layer: QuestLayer::Quest,
        origin: ContentOrigin::FixedAuthored,
        series_id: Some("ser_ash_road".to_string()),
        arc_id: Some("arc_cinder".to_string()),
        storyline_id: Some("sl_crown".to_string()),
        discovery: DiscoveryPolicy {
            reoffer_hours: Some(2),
            ..DiscoveryTriggerId::BoardNotice.default_policy()
        },
        cooldown_hours: 0,
        min_delay_hours: 0,
        repeatable: false,
        scarce_unique: true,
        after_hook: None,
        prereq_quests: Vec::new(),
        prereq_endings: Vec::new(),
        start_stage: "s0".to_string(),
        stages: simple_linear_stages("end_q01", Some("rew_q01"), Some("hook_q01_done")),
        declared_rewards: vec!["rew_q01".to_string()],
        custom_asset_requests: vec![CustomAssetRequest {
            asset_id: "qst_splitjaw_overturned_cart".to_string(),
            target_pack_id: "pack_c12_quest_bespoke_props".to_string(),
            fallback_asset_id: "c6_mnt_merchant_four_wheel_wagon".to_string(),
            fallback_pack_id: "pack_c6_wow_mounts_caravans_companions".to_string(),
        }],
        time_limit: None,
    });

    // q02: second root quest (RumorOverhear -> Lead)
    quests.push(QuestSpec {
        id: "q02".to_string(),
        title_zh: "酒馆传闻".to_string(),
        layer: QuestLayer::Quest,
        origin: ContentOrigin::FixedAuthored,
        series_id: Some("ser_ash_road".to_string()),
        arc_id: Some("arc_cinder".to_string()),
        storyline_id: Some("sl_crown".to_string()),
        discovery: DiscoveryTriggerId::RumorOverhear.default_policy(),
        cooldown_hours: 0,
        min_delay_hours: 0,
        repeatable: false,
        scarce_unique: false,
        after_hook: None,
        prereq_quests: Vec::new(),
        prereq_endings: Vec::new(),
        start_stage: "s0".to_string(),
        stages: simple_linear_stages("end_q02", Some("rew_q02"), None),
        declared_rewards: vec!["rew_q02".to_string()],
        custom_asset_requests: Vec::new(),
        time_limit: None,
    });

    // q03: requires BOTH q01 AND q02, has two endings (end_mercy / end_iron)
    quests.push(QuestSpec {
        id: "q03".to_string(),
        title_zh: "渡口裁断".to_string(),
        layer: QuestLayer::Quest,
        origin: ContentOrigin::FixedAuthored,
        series_id: Some("ser_ash_road".to_string()),
        arc_id: Some("arc_cinder".to_string()),
        storyline_id: Some("sl_crown".to_string()),
        discovery: DiscoveryTriggerId::NpcHail.default_policy(),
        cooldown_hours: 0,
        min_delay_hours: 0,
        repeatable: false,
        scarce_unique: false,
        after_hook: Some("hook_q01_done".to_string()),
        prereq_quests: vec!["q01".to_string(), "q02".to_string()],
        prereq_endings: Vec::new(),
        start_stage: "s0".to_string(),
        stages: vec![
            QuestStageSpec {
                id: "s0".to_string(),
                kind: StageKind::Dialogue,
                next_stages: vec!["end_mercy".to_string(), "end_iron".to_string()],
                reward_id: None,
                spawn_followup_hook: None,
                faction_id: None,
                faction_delta: 0,
                unlock_flag: None,
            },
            QuestStageSpec {
                id: "end_mercy".to_string(),
                kind: StageKind::Ending,
                next_stages: Vec::new(),
                reward_id: Some("rew_q03_mercy".to_string()),
                spawn_followup_hook: None,
                faction_id: Some("harbor_guild".to_string()),
                faction_delta: 5,
                unlock_flag: Some("flag_mercy".to_string()),
            },
            QuestStageSpec {
                id: "end_iron".to_string(),
                kind: StageKind::Ending,
                next_stages: Vec::new(),
                reward_id: Some("rew_q03_iron".to_string()),
                spawn_followup_hook: None,
                faction_id: Some("harbor_guild".to_string()),
                faction_delta: -3,
                unlock_flag: Some("flag_iron".to_string()),
            },
        ],
        declared_rewards: vec!["rew_q03_mercy".to_string(), "rew_q03_iron".to_string()],
        custom_asset_requests: Vec::new(),
        time_limit: None,
    });

    // q04: requires (q03 == end_mercy OR q03 == end_iron)
    quests.push(QuestSpec {
        id: "q04".to_string(),
        title_zh: "沉船勘验".to_string(),
        layer: QuestLayer::Quest,
        origin: ContentOrigin::FixedAuthored,
        series_id: Some("ser_ash_road".to_string()),
        arc_id: Some("arc_cinder".to_string()),
        storyline_id: Some("sl_crown".to_string()),
        discovery: DiscoveryTriggerId::ObjectInspect.default_policy(),
        cooldown_hours: 0,
        min_delay_hours: 0,
        repeatable: false,
        scarce_unique: false,
        after_hook: None,
        prereq_quests: Vec::new(),
        prereq_endings: vec![
            PrereqEnding {
                quest_id: "q03".to_string(),
                ending_id: "end_mercy".to_string(),
            },
            PrereqEnding {
                quest_id: "q03".to_string(),
                ending_id: "end_iron".to_string(),
            },
        ],
        start_stage: "s0".to_string(),
        stages: simple_linear_stages("end_q04", Some("rew_q04"), None),
        declared_rewards: vec!["rew_q04".to_string()],
        custom_asset_requests: Vec::new(),
        time_limit: None,
    });

    // q05..q12: chain of depth 10+ cycling through remaining DiscoveryTriggerIds
    for idx in 5..=12u32 {
        let qid = format!("q{:02}", idx);
        let prev = format!("q{:02}", idx - 1);
        let mode = modes[(idx as usize - 1) % modes.len()];
        let time_limit = if idx == 6 {
            Some(TimeLimitSpec {
                duration_ticks: Some(100),
                duration_hours: None,
                expired_aftermath: ExpiredAftermath {
                    spawn_followup_hook: Some("hook_q06_expired".to_string()),
                    faction_id: Some("harbor_guild".to_string()),
                    faction_delta: -4,
                    price_delta_bps: 750,
                    unlock_flag: Some("flag_q06_late".to_string()),
                },
            })
        } else {
            None
        };
        quests.push(QuestSpec {
            id: qid.clone(),
            title_zh: format!("链式任务 {}", idx),
            layer: QuestLayer::Quest,
            origin: ContentOrigin::FixedAuthored,
            series_id: Some("ser_ash_road".to_string()),
            arc_id: Some("arc_cinder".to_string()),
            storyline_id: Some("sl_crown".to_string()),
            discovery: mode.default_policy(),
            cooldown_hours: 0,
            min_delay_hours: 0,
            repeatable: false,
            scarce_unique: idx == 12,
            after_hook: None,
            prereq_quests: vec![prev],
            prereq_endings: Vec::new(),
            start_stage: "s0".to_string(),
            stages: simple_linear_stages(&format!("end_{}", qid), Some(&format!("rew_{}", qid)), None),
            declared_rewards: vec![format!("rew_{}", qid)],
            custom_asset_requests: Vec::new(),
            time_limit,
        });
    }

    let topology = StoryTopology {
        ticks_per_hour: 100,
        storylines: vec![StorylineSpec {
            id: "sl_crown".to_string(),
            title_zh: "烬冠主线".to_string(),
        }],
        arcs: vec![ArcSpec {
            id: "arc_cinder".to_string(),
            title_zh: "余烬篇章".to_string(),
            storyline_id: Some("sl_crown".to_string()),
        }],
        series: vec![SeriesSpec {
            id: "ser_ash_road".to_string(),
            title_zh: "灰路连环".to_string(),
            arc_id: Some("arc_cinder".to_string()),
            total_chapters: 12,
        }],
        quests,
        procedural_generators: vec![ProceduralGeneratorSpec {
            id: "gen_road_patrol".to_string(),
            title_zh: "巡路委托生成器".to_string(),
            origin: ContentOrigin::ProceduralGenerator,
            discovery_mode: DiscoveryTriggerId::BoardNotice,
            cooldown_hours: 1,
            max_concurrent: 2,
        }],
    };

    let registry = StoryAssetRegistry::strict(["qst_splitjaw_overturned_cart"]);
    (topology, registry)
}

#[test]
fn ticket_307a_is_registered() {
    assert!(INSTALLED_TICKETS.contains(&"307A"));
    assert!(REGISTERED_CORE_MODULES.contains(&("quest_graph", "307A")));
}

#[test]
fn existing_quest_rs_api_and_new_extensions_are_backward_compatible() {
    let mut engine = QuestEngine::with_vertical_slice_defaults();
    let accepted = engine.accept_quest(VERTICAL_SLICE_QUEST_ID).expect("accept");
    assert_eq!(accepted.state, QuestState::Active);

    // Track is pure HUD view state and does not alter quest state.
    engine.track_quest(VERTICAL_SLICE_QUEST_ID).expect("track");
    assert_eq!(engine.tracked_quest(), Some(VERTICAL_SLICE_QUEST_ID));
    assert_eq!(
        engine.get_quest(VERTICAL_SLICE_QUEST_ID).map(|q| q.state),
        Some(QuestState::Active)
    );

    // Exhaustive QuestNode literal remains 100% compatible with M1/M2.
    let node = QuestNode {
        id: "compat_q".to_string(),
        layer: QuestLayer::Quest,
        title_zh: "兼容任务".to_string(),
        parent_id: None,
        trigger: QuestTriggerKind::TalkNpc,
        trigger_target: "npc_a".to_string(),
        state: QuestState::Available,
        deadline_tick: Some(500),
        timeout_consequence: Some("late".to_string()),
        prerequisites: Vec::new(),
    };
    engine.register_quest(node).expect("register");
    let completed = engine.consume_event(&QuestTriggerEvent {
        kind: QuestTriggerKind::CollectItem,
        target: "stone_trough_water_sample".to_string(),
        tick: 100,
    });
    assert_eq!(completed, vec![VERTICAL_SLICE_QUEST_ID.to_string()]);

    // Duplicate unique reward claim is rejected.
    engine.claim_unique_reward("rew_unique_1").expect("first claim");
    assert!(engine.has_claimed_reward("rew_unique_1"));
    assert_eq!(
        engine.claim_unique_reward("rew_unique_1"),
        Err(QuestError::AlreadyClaimed("rew_unique_1".to_string()))
    );

    // All 8 DiscoveryTriggerId verbatim IDs roundtrip.
    let ids: Vec<&str> = DiscoveryTriggerId::ALL.iter().map(|t| t.as_id()).collect();
    assert_eq!(
        ids,
        vec![
            "board_notice",
            "rumor_overhear",
            "npc_hail",
            "object_inspect",
            "ambush_encounter",
            "environmental_event",
            "hidden_unique_trigger",
            "courier_followup",
        ]
    );
    for trigger in DiscoveryTriggerId::ALL {
        assert_eq!(DiscoveryTriggerId::from_id(trigger.as_id()), Some(trigger));
    }
    assert_eq!(
        DiscoveryTriggerId::HiddenUniqueTrigger.default_policy().guidance_mode,
        GuidanceMode::FuzzyMystery
    );
}

#[test]
fn compile_and_execute_12_quest_chain_with_and_or_prerequisites_and_tracking() {
    let (topology, registry) = build_12_quest_topology();
    let compiled_a = compile_story(&topology, &registry).expect("compile A");
    let compiled_b = compile_story(&topology, &registry).expect("compile B");
    assert_eq!(compiled_a.content_digest, compiled_b.content_digest);
    assert_eq!(compiled_a.quests.len(), 12);
    assert!(compiled_a.max_chain_depth >= 10);

    let mut rt = QuestGraphRuntime::new(compiled_a);

    // q03 requires BOTH q01 AND q02 -> blocked before both complete.
    assert!(!rt.is_ready("q03", 0));

    // Discover q01 -> decline -> early reoffer blocked -> reoffer after 2h (200 ticks) -> accept -> complete.
    let d1 = rt
        .on_event(&QuestEvent::Discover {
            quest_id: "q01".to_string(),
            trigger: DiscoveryTriggerId::BoardNotice,
            tick: 10,
        })
        .expect("discover q01");
    assert_eq!(d1.new_status, Some(DiscoveryStatus::Offered));

    rt.on_event(&QuestEvent::Decline {
        quest_id: "q01".to_string(),
        tick: 10,
    })
    .expect("decline q01");
    assert!(matches!(
        rt.on_event(&QuestEvent::Reoffer {
            quest_id: "q01".to_string(),
            tick: 100,
        }),
        Err(StoryGraphError::CooldownActive { .. })
    ));
    rt.on_event(&QuestEvent::Reoffer {
        quest_id: "q01".to_string(),
        tick: 210,
    })
    .expect("reoffer q01");
    rt.on_event(&QuestEvent::Accept {
        quest_id: "q01".to_string(),
        tick: 210,
    })
    .expect("accept q01");

    // Track/Pin are pure view state and do not alter lifecycle status.
    rt.on_event(&QuestEvent::Track {
        quest_id: "q01".to_string(),
    })
    .expect("track q01");
    assert_eq!(rt.tracked_quest(), Some("q01"));
    assert_eq!(rt.status("q01"), Some(DiscoveryStatus::Active));

    let c1 = rt
        .on_event(&QuestEvent::AdvanceStage {
            quest_id: "q01".to_string(),
            next_stage_id: "end_q01".to_string(),
            tick: 220,
        })
        .expect("complete q01");
    assert_eq!(c1.new_status, Some(DiscoveryStatus::Completed));
    assert!(rt.active_hooks().contains("hook_q01_done"));

    // q03 still blocked because q02 is not completed (AND semantics).
    assert!(!rt.is_ready("q03", 220));

    // Complete q02.
    rt.on_event(&QuestEvent::Discover {
        quest_id: "q02".to_string(),
        trigger: DiscoveryTriggerId::RumorOverhear,
        tick: 230,
    })
    .expect("discover q02");
    rt.on_event(&QuestEvent::Accept {
        quest_id: "q02".to_string(),
        tick: 230,
    })
    .expect("accept q02");
    rt.on_event(&QuestEvent::AdvanceStage {
        quest_id: "q02".to_string(),
        next_stage_id: "end_q02".to_string(),
        tick: 240,
    })
    .expect("complete q02");

    // Now q03 is ready (both q01 AND q02 completed + hook_q01_done present).
    assert!(rt.is_ready("q03", 240));
    rt.on_event(&QuestEvent::Discover {
        quest_id: "q03".to_string(),
        trigger: DiscoveryTriggerId::NpcHail,
        tick: 250,
    })
    .expect("discover q03");
    rt.on_event(&QuestEvent::Accept {
        quest_id: "q03".to_string(),
        tick: 250,
    })
    .expect("accept q03");
    rt.on_event(&QuestEvent::AdvanceStage {
        quest_id: "q03".to_string(),
        next_stage_id: "end_iron".to_string(),
        tick: 260,
    })
    .expect("complete q03 with end_iron");

    // q04 accepts EITHER end_mercy OR end_iron on q03 -> ready!
    assert!(rt.is_ready("q04", 260));

    // Procedural generator works independently of fixed authored quests.
    rt.on_event(&QuestEvent::TriggerProcedural {
        generator_id: "gen_road_patrol".to_string(),
        tick: 300,
    })
    .expect("trigger procedural");
}

#[test]
fn counterexample_same_tick_deadline_rejects_completion_and_applies_aftermath() {
    let (mut topology, registry) = build_12_quest_topology();
    // Make q06 a root quest for focused deadline test.
    if let Some(q06) = topology.quests.iter_mut().find(|q| q.id == "q06") {
        q06.prereq_quests.clear();
    }
    let compiled = compile_story(&topology, &registry).expect("compile");
    let mut rt = QuestGraphRuntime::new(compiled);

    // q06 uses EnvironmentalEvent -> immediately Active at tick 500 with duration 100 -> deadline 600.
    rt.on_event(&QuestEvent::Discover {
        quest_id: "q06".to_string(),
        trigger: DiscoveryTriggerId::EnvironmentalEvent,
        tick: 500,
    })
    .expect("discover q06");

    // Attempt completion at exact same tick as deadline (tick == 600) -> MUST reject & expire!
    let err = rt.on_event(&QuestEvent::AdvanceStage {
        quest_id: "q06".to_string(),
        next_stage_id: "end_q06".to_string(),
        tick: 600,
    });
    assert_eq!(
        err,
        Err(StoryGraphError::DeadlineExpired {
            quest_id: "q06".to_string(),
            tick: 600,
            deadline_tick: 600,
        })
    );
    assert_eq!(rt.status("q06"), Some(DiscoveryStatus::Expired));
    assert!(rt.active_hooks().contains("hook_q06_expired"));
    assert_eq!(rt.faction_deltas().get("harbor_guild").copied(), Some(-4));
    assert_eq!(rt.price_deltas_bps().get("q06").copied(), Some(750));
    assert!(rt.unlock_flags().contains("flag_q06_late"));
}

#[test]
fn counterexamples_missing_asset_dead_end_cycle_and_duplicate_reward() {
    let (topology, _) = build_12_quest_topology();

    // 1. Missing bespoke quest asset.
    let empty_reg = StoryAssetRegistry::default();
    assert!(matches!(
        compile_story(&topology, &empty_reg),
        Err(StoryGraphError::MissingQuestAsset { quest_id, asset_id })
            if quest_id == "q01" && asset_id == "qst_splitjaw_overturned_cart"
    ));

    // 2. Dead-end non-ending stage.
    let (mut dead_topo, registry) = build_12_quest_topology();
    if let Some(q02) = dead_topo.quests.iter_mut().find(|q| q.id == "q02") {
        q02.stages[0].next_stages.clear();
    }
    assert!(matches!(
        compile_story(&dead_topo, &registry),
        Err(StoryGraphError::DeadEndStage { quest_id, stage_id })
            if quest_id == "q02" && stage_id == "s0"
    ));

    // 3. Quest dependency cycle.
    let (mut cyc_topo, registry) = build_12_quest_topology();
    if let Some(q01) = cyc_topo.quests.iter_mut().find(|q| q.id == "q01") {
        q01.prereq_quests.push("q12".to_string());
    }
    assert!(matches!(
        compile_story(&cyc_topo, &registry),
        Err(StoryGraphError::DependencyCycle { .. })
    ));

    // 4. Duplicate reward claim & duplicate scarce unique quest re-discovery.
    let (topology, registry) = build_12_quest_topology();
    let compiled = compile_story(&topology, &registry).expect("compile");
    let mut rt = QuestGraphRuntime::new(compiled);
    rt.on_event(&QuestEvent::Discover {
        quest_id: "q01".to_string(),
        trigger: DiscoveryTriggerId::BoardNotice,
        tick: 1,
    })
    .expect("discover");
    rt.on_event(&QuestEvent::Accept {
        quest_id: "q01".to_string(),
        tick: 1,
    })
    .expect("accept");
    rt.on_event(&QuestEvent::AdvanceStage {
        quest_id: "q01".to_string(),
        next_stage_id: "end_q01".to_string(),
        tick: 2,
    })
    .expect("complete");

    assert_eq!(
        rt.on_event(&QuestEvent::ClaimReward {
            quest_id: "q01".to_string(),
            reward_id: "rew_q01".to_string(),
            tick: 3,
        }),
        Err(StoryGraphError::DuplicateRewardClaim {
            quest_id: "q01".to_string(),
            reward_id: "rew_q01".to_string(),
        })
    );
    assert_eq!(
        rt.on_event(&QuestEvent::Discover {
            quest_id: "q01".to_string(),
            trigger: DiscoveryTriggerId::BoardNotice,
            tick: 4,
        }),
        Err(StoryGraphError::AlreadyClaimed("q01".to_string()))
    );
}
