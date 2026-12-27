//! Wave 20 deterministic integration tests for the procedural world quest chain,
//! dungeon delve layout, and exploration discovery progression engine
//! (`seed_core::world_quests_and_delves`).

use seed_core::deepwell::DEEPWELL_OUTER_SIDE_SHAFTS;
use seed_core::ecology_ai::{ALL_WILD_MONSTER_SPECIES, WildMonsterSpecies};
use seed_core::ecosystem_migration::{CANONICAL_SUB_BIOMES, canonical_sub_biome_corridors};
use seed_core::faction_economy_contracts::{BountyTier, CANONICAL_POLITIES};
use seed_core::world_event_scheduler::WorldEventKind;
use seed_core::world_quests_and_delves::{
    ClearedDelveRecord, DelveLayoutPlan, DelvePlanRequest, DelveTheme, DiscoveryMilestoneKind,
    DiscoveryProgressInput, MAX_DELVE_CHAMBERS, MAX_FRONTIER_HINTS, MAX_QUEST_CHAIN_STAGES,
    MIN_DELVE_CHAMBERS, MIN_QUEST_CHAIN_STAGES, PACK_DUNGEON_CHAMBER_SETPIECES,
    PACK_DUNGEON_DELVER_TRAPS, PACK_DUNGEON_ENTRANCES, PACK_DUNGEON_RELICS_CHESTS,
    PACK_DUNGEON_SLIMES_MIMICS, QuestChainRequest, QuestStageKind, ChamberRole,
    compose_regional_quest_chain, compose_regional_quest_chain_json,
    evaluate_exploration_discovery, evaluate_exploration_discovery_json,
    generate_dungeon_delve_plan, generate_dungeon_delve_plan_json,
};
use std::collections::{BTreeMap, BTreeSet, VecDeque};

fn assert_plan_graph_invariants(plan: &DelveLayoutPlan, expect_shortcut: bool) {
    assert!(
        plan.chambers.len() >= MIN_DELVE_CHAMBERS && plan.chambers.len() <= MAX_DELVE_CHAMBERS,
        "chamber count out of bounds: {}",
        plan.chambers.len()
    );
    assert!(CANONICAL_SUB_BIOMES.contains(&plan.sub_biome_id.as_str()));
    assert!(ALL_WILD_MONSTER_SPECIES.contains(&plan.boss_species));
    assert_eq!(plan.entrance_pack_id, PACK_DUNGEON_ENTRANCES);
    assert_eq!(plan.has_shortcut_edge, expect_shortcut);

    if let Some(ref shaft) = plan.linked_side_shaft_id {
        assert!(
            DEEPWELL_OUTER_SIDE_SHAFTS
                .iter()
                .any(|(id, _)| *id == shaft.as_str()),
            "unknown side shaft: {shaft}"
        );
    }

    let valid_packs = [
        PACK_DUNGEON_ENTRANCES,
        PACK_DUNGEON_DELVER_TRAPS,
        PACK_DUNGEON_CHAMBER_SETPIECES,
        PACK_DUNGEON_RELICS_CHESTS,
        PACK_DUNGEON_SLIMES_MIMICS,
    ];
    for pack in &plan.referenced_packs {
        assert!(
            valid_packs.contains(&pack.as_str()),
            "unexpected dungeon pack ID: {pack}"
        );
    }

    let mut depth_by_id: BTreeMap<&str, u8> = BTreeMap::new();
    let mut role_by_id: BTreeMap<&str, ChamberRole> = BTreeMap::new();
    for (idx, ch) in plan.chambers.iter().enumerate() {
        assert_eq!(ch.index, idx);
        assert!(
            depth_by_id.insert(ch.chamber_id.as_str(), ch.depth).is_none(),
            "duplicate chamber id: {}",
            ch.chamber_id
        );
        role_by_id.insert(ch.chamber_id.as_str(), ch.role);
        assert!(valid_packs.contains(&ch.pack_id.as_str()));
        assert!(!ch.setpiece_asset_ids.is_empty());
        assert!((0.0..=1.0).contains(&ch.hazard_rating_01));
    }

    assert_eq!(
        role_by_id.get(plan.entrance_chamber_id.as_str()).copied(),
        Some(ChamberRole::EntrancePortal)
    );
    assert_eq!(depth_by_id.get(plan.entrance_chamber_id.as_str()).copied(), Some(0));
    assert_eq!(
        role_by_id.get(plan.boss_chamber_id.as_str()).copied(),
        Some(ChamberRole::BossSanctum)
    );

    if plan.chambers.len() >= 6 {
        assert!(plan.treasure_vault_chamber_id.is_some());
        if let Some(ref vault_id) = plan.treasure_vault_chamber_id {
            assert_eq!(
                role_by_id.get(vault_id.as_str()).copied(),
                Some(ChamberRole::TreasureVault)
            );
        }
    } else {
        assert!(plan.treasure_vault_chamber_id.is_none());
    }

    let mut primary_adj: BTreeMap<&str, Vec<&str>> = BTreeMap::new();
    let mut full_adj: BTreeMap<&str, Vec<&str>> = BTreeMap::new();
    let mut in_degree: BTreeMap<&str, usize> = BTreeMap::new();
    for ch in &plan.chambers {
        primary_adj.insert(ch.chamber_id.as_str(), Vec::new());
        full_adj.insert(ch.chamber_id.as_str(), Vec::new());
        in_degree.insert(ch.chamber_id.as_str(), 0);
    }

    let mut shortcut_count = 0usize;
    for edge in &plan.corridors {
        let from_depth = depth_by_id.get(edge.from_chamber_id.as_str()).copied();
        let to_depth = depth_by_id.get(edge.to_chamber_id.as_str()).copied();
        assert!(from_depth.is_some() && to_depth.is_some());
        if let (Some(fd), Some(td)) = (from_depth, to_depth) {
            assert!(
                fd < td,
                "edge {} -> {} is not strictly forward ({fd} >= {td})",
                edge.from_chamber_id,
                edge.to_chamber_id
            );
        }
        assert!(edge.traversal_m > 0);
        if let Some(list) = full_adj.get_mut(edge.from_chamber_id.as_str()) {
            list.push(edge.to_chamber_id.as_str());
        }
        if let Some(deg) = in_degree.get_mut(edge.to_chamber_id.as_str()) {
            *deg += 1;
        }
        if edge.is_shortcut {
            shortcut_count += 1;
        } else if let Some(list) = primary_adj.get_mut(edge.from_chamber_id.as_str()) {
            list.push(edge.to_chamber_id.as_str());
        }
    }
    assert_eq!(shortcut_count > 0, expect_shortcut);

    // Every non-entrance chamber must be reachable from EntrancePortal using primary edges only.
    let mut visited: BTreeSet<&str> = BTreeSet::new();
    let mut queue: VecDeque<&str> = VecDeque::new();
    visited.insert(plan.entrance_chamber_id.as_str());
    queue.push_back(plan.entrance_chamber_id.as_str());
    while let Some(node) = queue.pop_front() {
        if let Some(neighbors) = primary_adj.get(node) {
            for &next in neighbors {
                if visited.insert(next) {
                    queue.push_back(next);
                }
            }
        }
    }
    assert_eq!(
        visited.len(),
        plan.chambers.len(),
        "unreachable chamber in delve {}",
        plan.delve_id
    );

    // Kahn topological sort confirms full graph (including shortcut) is strictly acyclic.
    let mut topo_queue: VecDeque<&str> = in_degree
        .iter()
        .filter(|(_, deg)| **deg == 0)
        .map(|(id, _)| *id)
        .collect();
    let mut visited_topo = 0usize;
    while let Some(node) = topo_queue.pop_front() {
        visited_topo += 1;
        if let Some(neighbors) = full_adj.get(node) {
            for &next in neighbors {
                if let Some(deg) = in_degree.get_mut(next) {
                    *deg = deg.saturating_sub(1);
                    if *deg == 0 {
                        topo_queue.push_back(next);
                    }
                }
            }
        }
    }
    assert_eq!(visited_topo, plan.chambers.len(), "cycle detected in delve graph");

    // BossSanctum terminates combat path; only optional TreasureVault may follow it.
    if let Some(boss_out) = primary_adj.get(plan.boss_chamber_id.as_str()) {
        match &plan.treasure_vault_chamber_id {
            Some(vault_id) => {
                assert_eq!(boss_out, &vec![vault_id.as_str()]);
                assert_eq!(
                    primary_adj.get(vault_id.as_str()).map(Vec::len),
                    Some(0)
                );
            }
            None => assert!(boss_out.is_empty()),
        }
    }

    assert!(plan.treasure_hoard.gold_reward > 0);
    assert!(plan.treasure_hoard.xp_reward > 0);
    assert!(!plan.treasure_hoard.chest_asset_ids.is_empty());
}

#[test]
fn delve_plans_satisfy_graph_invariants_across_all_themes_tiers_and_sizes() {
    for (t_idx, theme) in DelveTheme::ALL.iter().copied().enumerate() {
        let biome = CANONICAL_SUB_BIOMES[t_idx % CANONICAL_SUB_BIOMES.len()];
        for tier in BountyTier::ALL {
            for count in MIN_DELVE_CHAMBERS..=MAX_DELVE_CHAMBERS {
                let req = DelvePlanRequest {
                    world_seed: 9102026 + (t_idx as u64) * 31 + count as u64,
                    sub_biome_id: biome.to_string(),
                    tier,
                    theme_override: Some(theme),
                    desired_chambers: Some(count),
                    include_shortcut: true,
                    active_event: Some(WorldEventKind::ALL[t_idx % WorldEventKind::ALL.len()]),
                };
                let plan = generate_dungeon_delve_plan(&req);
                assert_eq!(plan.theme, theme);
                assert_eq!(plan.tier, tier);
                assert_eq!(plan.chambers.len(), count);
                assert_plan_graph_invariants(&plan, true);
            }
        }
    }

    // Disabling shortcuts yields strictly zero shortcut edges.
    let no_shortcut = generate_dungeon_delve_plan(&DelvePlanRequest {
        world_seed: 4242,
        sub_biome_id: "deepwell_salt_karst_darkriver".to_string(),
        tier: BountyTier::T2,
        theme_override: Some(DelveTheme::DeepwellMine),
        desired_chambers: Some(7),
        include_shortcut: false,
        active_event: None,
    });
    assert_plan_graph_invariants(&no_shortcut, false);

    // Unknown biome falls back deterministically to a canonical biome.
    let fallback = generate_dungeon_delve_plan(&DelvePlanRequest {
        world_seed: 123,
        sub_biome_id: "nonexistent_biome".to_string(),
        tier: BountyTier::T1,
        theme_override: None,
        desired_chambers: Some(2),
        include_shortcut: true,
        active_event: None,
    });
    assert!(CANONICAL_SUB_BIOMES.contains(&fallback.sub_biome_id.as_str()));
    assert_eq!(fallback.chambers.len(), MIN_DELVE_CHAMBERS);
    assert_plan_graph_invariants(&fallback, true);
}

#[test]
fn delve_rewards_scale_monotonically_with_tier() {
    let mut prev_gold = 0u32;
    let mut prev_xp = 0u32;
    for tier in BountyTier::ALL {
        let plan = generate_dungeon_delve_plan(&DelvePlanRequest {
            world_seed: 77777,
            sub_biome_id: "cinder_charred_thicket".to_string(),
            tier,
            theme_override: Some(DelveTheme::CinderVault),
            desired_chambers: Some(7),
            include_shortcut: true,
            active_event: None,
        });
        assert!(
            plan.treasure_hoard.gold_reward > prev_gold,
            "expected gold to increase for tier {:?}",
            tier
        );
        assert!(
            plan.treasure_hoard.xp_reward > prev_xp,
            "expected xp to increase for tier {:?}",
            tier
        );
        prev_gold = plan.treasure_hoard.gold_reward;
        prev_xp = plan.treasure_hoard.xp_reward;
    }
}

#[test]
fn regional_quest_chains_are_coherent_and_cover_all_stage_kinds() {
    let mut seen_kinds: BTreeSet<QuestStageKind> = BTreeSet::new();

    for (p_idx, polity) in CANONICAL_POLITIES.iter().enumerate() {
        for stage_opt in MIN_QUEST_CHAIN_STAGES..=MAX_QUEST_CHAIN_STAGES {
            let biome = CANONICAL_SUB_BIOMES[(p_idx * 2 + stage_opt) % CANONICAL_SUB_BIOMES.len()];
            let event = WorldEventKind::ALL[(p_idx + stage_opt) % WorldEventKind::ALL.len()];
            let tier = BountyTier::ALL[(p_idx + stage_opt) % BountyTier::ALL.len()];
            let chain = compose_regional_quest_chain(&QuestChainRequest {
                world_seed: 20261227 + (p_idx as u64) * 97,
                day_index: 5 + stage_opt as u32,
                polity_id: (*polity).to_string(),
                sub_biome_id: biome.to_string(),
                tier: Some(tier),
                danger_tier: 2,
                active_event: Some(event),
                desired_stages: Some(stage_opt),
                landmark_hint: None,
                delve_theme_override: Some(DelveTheme::ALL[(p_idx + stage_opt) % DelveTheme::ALL.len()]),
            });

            assert_eq!(chain.polity_id, *polity);
            assert!(CANONICAL_POLITIES.contains(&chain.polity_id.as_str()));
            assert!(CANONICAL_SUB_BIOMES.contains(&chain.sub_biome_id.as_str()));
            assert!(ALL_WILD_MONSTER_SPECIES.contains(&chain.antagonist_species));
            assert_eq!(chain.stages.len(), stage_opt);
            assert_eq!(
                chain.stages.first().map(|s| s.kind),
                Some(QuestStageKind::InvestigateLandmark)
            );
            assert_eq!(
                chain.stages.last().map(|s| s.kind),
                Some(QuestStageKind::ReportToGuild)
            );

            let mut sum_xp = 0u32;
            let mut sum_gold = 0u32;
            let mut sum_rep = 0i32;
            for (idx, st) in chain.stages.iter().enumerate() {
                assert_eq!(st.stage_index as usize, idx);
                assert!(CANONICAL_SUB_BIOMES.contains(&st.target_sub_biome_id.as_str()));
                assert!(st.target_count >= 1);
                assert!(st.reward_xp > 0);
                assert!(st.reward_gold > 0);
                assert!(st.reward_reputation > 0);
                if let Some(sp) = st.target_species {
                    assert!(ALL_WILD_MONSTER_SPECIES.contains(&sp));
                }
                sum_xp += st.reward_xp;
                sum_gold += st.reward_gold;
                sum_rep += st.reward_reputation;
                seen_kinds.insert(st.kind);
            }
            assert_eq!(chain.total_xp_reward, sum_xp);
            assert_eq!(chain.total_gold_reward, sum_gold);
            assert_eq!(chain.total_reputation_reward, sum_rep);
            assert!(chain.recommended_level > 0);
        }
    }

    for kind in QuestStageKind::ALL {
        assert!(
            seen_kinds.contains(&kind),
            "QuestStageKind {:?} never exercised across test matrix",
            kind
        );
    }

    // Legacy settlement alias normalizes cleanly to canonical polity ID.
    let aliased = compose_regional_quest_chain(&QuestChainRequest {
        world_seed: 55,
        day_index: 1,
        polity_id: "hub_grand_freeport".to_string(),
        sub_biome_id: String::new(),
        tier: None,
        danger_tier: 4,
        active_event: None,
        desired_stages: None,
        landmark_hint: None,
        delve_theme_override: None,
    });
    assert_eq!(aliased.polity_id, "kingdom_greyharbor_south");
    assert_eq!(aliased.sub_biome_id, "coastal_saltmarsh_harbor");
    assert_eq!(aliased.tier, BountyTier::Boss);
    assert_eq!(aliased.stages.len(), MAX_QUEST_CHAIN_STAGES);

    // Reward scaling: Boss > T1 for identical stage count.
    let t1 = compose_regional_quest_chain(&QuestChainRequest {
        world_seed: 99,
        day_index: 2,
        polity_id: "kingdom_morningstar".to_string(),
        sub_biome_id: "dawncrest_alluvial_farmland".to_string(),
        tier: Some(BountyTier::T1),
        danger_tier: 1,
        active_event: None,
        desired_stages: Some(4),
        landmark_hint: None,
        delve_theme_override: Some(DelveTheme::AncientCrypt),
    });
    let boss = compose_regional_quest_chain(&QuestChainRequest {
        tier: Some(BountyTier::Boss),
        danger_tier: 4,
        ..QuestChainRequest {
            world_seed: 99,
            day_index: 2,
            polity_id: "kingdom_morningstar".to_string(),
            sub_biome_id: "dawncrest_alluvial_farmland".to_string(),
            tier: Some(BountyTier::T1),
            danger_tier: 1,
            active_event: None,
            desired_stages: Some(4),
            landmark_hint: None,
            delve_theme_override: Some(DelveTheme::AncientCrypt),
        }
    });
    assert!(boss.total_xp_reward > t1.total_xp_reward);
    assert!(boss.total_gold_reward > t1.total_gold_reward);
    assert!(boss.total_reputation_reward > t1.total_reputation_reward);
}

#[test]
fn discovery_mastery_is_monotonic_bounded_and_unlocks_waystones() {
    let empty = evaluate_exploration_discovery(&DiscoveryProgressInput::default());
    assert_eq!(empty.region_mastery_pct, 0.0);
    assert_eq!(empty.mastery_rank, "Wayfarer");
    assert_eq!(empty.sub_biome_codex.len(), CANONICAL_SUB_BIOMES.len());
    assert!(empty.unlocked_waystone_shrines.is_empty());
    assert!(!empty.frontier_hints.is_empty());
    assert!(empty.frontier_hints.len() <= MAX_FRONTIER_HINTS);

    for entry in &empty.sub_biome_codex {
        let expected_neighbors: Vec<String> = canonical_sub_biome_corridors(&entry.sub_biome_id)
            .iter()
            .map(|s| (*s).to_string())
            .collect();
        assert_eq!(entry.neighbor_sub_biomes, expected_neighbors);
    }

    let mut progress = DiscoveryProgressInput {
        world_seed: 10101,
        ..DiscoveryProgressInput::default()
    };
    let mut prev_pct = 0.0f32;

    // Step 1: explore 3 sub-biomes.
    progress.explored_sub_biomes = vec![
        "birch_sunlit_grove".to_string(),
        "ancient_dense_pinewood".to_string(),
        "mistfen_willow_mire".to_string(),
    ];
    let s1 = evaluate_exploration_discovery(&progress);
    assert!(s1.region_mastery_pct > prev_pct);
    assert_eq!(s1.explored_biome_count, 3);
    assert!(
        s1.milestones
            .iter()
            .any(|m| m.kind == DiscoveryMilestoneKind::SubBiomeExplored)
    );
    prev_pct = s1.region_mastery_pct;

    // Step 2: activate one megalith -> unlocks waystone shrine via megalith_attuned.
    let birch_megalith = s1
        .sub_biome_codex
        .iter()
        .find(|e| e.sub_biome_id == "birch_sunlit_grove")
        .map(|e| e.megalith_id.clone());
    assert!(birch_megalith.is_some());
    if let Some(meg) = birch_megalith {
        progress.activated_megaliths.push(meg);
    }
    let s2 = evaluate_exploration_discovery(&progress);
    assert!(s2.region_mastery_pct > prev_pct);
    assert!(
        s2.unlocked_waystone_shrines
            .iter()
            .any(|w| w.sub_biome_id == "birch_sunlit_grove" && w.unlock_reason == "megalith_attuned")
    );
    prev_pct = s2.region_mastery_pct;

    // Step 3: clear delve in an explored biome without megalith -> unlocks waystone via biome_delve_cleared.
    progress.cleared_delves.push(ClearedDelveRecord {
        delve_id: "dlv_mistfen_01".to_string(),
        sub_biome_id: "mistfen_willow_mire".to_string(),
        theme: DelveTheme::SunkenAbbey,
        tier: BountyTier::T2,
    });
    let s3 = evaluate_exploration_discovery(&progress);
    assert!(s3.region_mastery_pct > prev_pct);
    assert!(
        s3.unlocked_waystone_shrines
            .iter()
            .any(|w| w.sub_biome_id == "mistfen_willow_mire" && w.unlock_reason == "biome_delve_cleared")
    );
    prev_pct = s3.region_mastery_pct;

    // Step 4: raise polity reputation and slay an apex beast.
    progress
        .polity_reputation
        .insert("concord_emerald_bough".to_string(), 300);
    progress.slain_apex_species.push(WildMonsterSpecies::Dragonkin);
    let s4 = evaluate_exploration_discovery(&progress);
    assert!(s4.region_mastery_pct > prev_pct);
    assert_eq!(s4.polities_ranked_count, 1);
    assert_eq!(s4.slain_apex_count, 1);
    assert!(
        s4.milestones
            .iter()
            .any(|m| m.kind == DiscoveryMilestoneKind::ApexBeastSlain)
    );

    // Full completion plus duplicates/noise stays strictly clamped at 100.0%.
    let mut full = DiscoveryProgressInput {
        world_seed: 10101,
        explored_sub_biomes: CANONICAL_SUB_BIOMES.iter().map(|s| (*s).to_string()).collect(),
        activated_megaliths: empty.sub_biome_codex.iter().map(|e| e.megalith_id.clone()).collect(),
        cleared_delves: CANONICAL_SUB_BIOMES
            .iter()
            .enumerate()
            .map(|(idx, biome)| ClearedDelveRecord {
                delve_id: format!("dlv_full_{idx}"),
                sub_biome_id: (*biome).to_string(),
                theme: DelveTheme::ALL[idx % DelveTheme::ALL.len()],
                tier: BountyTier::Boss,
            })
            .collect(),
        polity_reputation: CANONICAL_POLITIES
            .iter()
            .map(|p| ((*p).to_string(), 1200))
            .collect(),
        slain_apex_species: vec![
            WildMonsterSpecies::Bear,
            WildMonsterSpecies::Dragonkin,
            WildMonsterSpecies::FireElemental,
            WildMonsterSpecies::Griffin,
            WildMonsterSpecies::IceElemental,
            WildMonsterSpecies::Ogre,
            WildMonsterSpecies::SnowLeopard,
            WildMonsterSpecies::Treant,
            WildMonsterSpecies::Troll,
            WildMonsterSpecies::Vampire,
            // Non-apex extra ignored for cap:
            WildMonsterSpecies::Wolf,
        ],
        milestones_already_claimed: vec![DiscoveryMilestoneKind::ApexBeastSlain],
    };
    full.explored_sub_biomes.push("birch_sunlit_grove".to_string());
    full.explored_sub_biomes.push("invalid_biome".to_string());
    full.activated_megaliths.push("invalid_megalith".to_string());

    let done = evaluate_exploration_discovery(&full);
    assert_eq!(done.region_mastery_pct, 100.0);
    assert_eq!(done.mastery_rank, "Crown Chronicler");
    assert_eq!(done.explored_biome_count, 12);
    assert_eq!(done.activated_megalith_count, 12);
    assert_eq!(done.unlocked_waystone_shrines.len(), 12);
    assert_eq!(done.unique_themes_cleared, 6);
    assert_eq!(done.polities_ranked_count, 6);
    assert_eq!(done.slain_apex_count, 10);
    assert_eq!(done.milestones.len(), DiscoveryMilestoneKind::ALL.len());
    assert!(done.frontier_hints.is_empty());
}

#[test]
fn json_wrappers_are_byte_identical_permutation_invariant_and_pure_ascii() {
    let delve_req = DelvePlanRequest {
        world_seed: 888999,
        sub_biome_id: "mistfen_willow_mire".to_string(),
        tier: BountyTier::T3,
        theme_override: Some(DelveTheme::SunkenAbbey),
        desired_chambers: Some(8),
        include_shortcut: true,
        active_event: Some(WorldEventKind::SunkenBellMistProcession),
    };
    let delve_req_json = serde_json::to_string(&delve_req).ok();
    assert!(delve_req_json.is_some());
    if let Some(payload) = delve_req_json {
        let a = generate_dungeon_delve_plan_json(&payload);
        let b = generate_dungeon_delve_plan_json(&payload);
        assert!(a.is_ok());
        assert_eq!(a, b);
        if let Ok(json) = a {
            assert!(json.is_ascii());
            assert!(!json.contains('\u{00b7}'));
        }
    }

    let quest_req = QuestChainRequest {
        world_seed: 888999,
        day_index: 12,
        polity_id: "commonwealth_copperanvil".to_string(),
        sub_biome_id: "deepwell_salt_karst_darkriver".to_string(),
        tier: Some(BountyTier::T3),
        danger_tier: 3,
        active_event: Some(WorldEventKind::SideWellDeepBreach),
        desired_stages: Some(5),
        landmark_hint: None,
        delve_theme_override: Some(DelveTheme::DeepwellMine),
    };
    let quest_req_json = serde_json::to_string(&quest_req).ok();
    assert!(quest_req_json.is_some());
    if let Some(payload) = quest_req_json {
        let a = compose_regional_quest_chain_json(&payload);
        let b = compose_regional_quest_chain_json(&payload);
        assert!(a.is_ok());
        assert_eq!(a, b);
        if let Ok(json) = a {
            assert!(json.is_ascii());
            assert!(!json.contains('\u{00b7}'));
        }
    }

    let mut rep_a = BTreeMap::new();
    rep_a.insert("kingdom_greyharbor_south".to_string(), 260);
    rep_a.insert("marches_ironthorn".to_string(), 520);
    let disc_a = DiscoveryProgressInput {
        world_seed: 888999,
        explored_sub_biomes: vec![
            "coastal_saltmarsh_harbor".to_string(),
            "alpine_frost_ridge".to_string(),
            "amber_canyon_badlands".to_string(),
        ],
        activated_megaliths: vec![
            "megalith_greysail_beacon_monolith".to_string(),
            "megalith_frostspine_granite_stele".to_string(),
        ],
        cleared_delves: vec![
            ClearedDelveRecord {
                delve_id: "d1".to_string(),
                sub_biome_id: "coastal_saltmarsh_harbor".to_string(),
                theme: DelveTheme::SunkenAbbey,
                tier: BountyTier::T2,
            },
            ClearedDelveRecord {
                delve_id: "d2".to_string(),
                sub_biome_id: "alpine_frost_ridge".to_string(),
                theme: DelveTheme::AncientCrypt,
                tier: BountyTier::T3,
            },
        ],
        polity_reputation: rep_a,
        slain_apex_species: vec![WildMonsterSpecies::Troll, WildMonsterSpecies::Griffin],
        milestones_already_claimed: vec![DiscoveryMilestoneKind::SubBiomeExplored],
    };
    let mut disc_b = disc_a.clone();
    disc_b.explored_sub_biomes.reverse();
    disc_b.activated_megaliths.reverse();
    disc_b.cleared_delves.reverse();
    disc_b.slain_apex_species.reverse();

    let ja = serde_json::to_string(&disc_a).ok();
    let jb = serde_json::to_string(&disc_b).ok();
    assert!(ja.is_some() && jb.is_some());
    if let (Some(pa), Some(pb)) = (ja, jb) {
        let ra = evaluate_exploration_discovery_json(&pa);
        let rb = evaluate_exploration_discovery_json(&pb);
        assert!(ra.is_ok());
        assert_eq!(ra, rb);
        if let Ok(json) = ra {
            assert!(json.is_ascii());
            assert!(!json.contains('\u{00b7}'));
        }
    }
}

#[test]
fn json_wrappers_reject_empty_and_malformed_inputs_gracefully() {
    assert!(generate_dungeon_delve_plan_json("").is_err());
    assert!(generate_dungeon_delve_plan_json("   ").is_err());
    assert!(generate_dungeon_delve_plan_json("{not valid json").is_err());
    assert!(generate_dungeon_delve_plan_json("{\"world_seed\":\"oops\"}").is_err());

    assert!(compose_regional_quest_chain_json("").is_err());
    assert!(compose_regional_quest_chain_json("   ").is_err());
    assert!(compose_regional_quest_chain_json("[1,2,3]").is_err());

    assert!(evaluate_exploration_discovery_json("").is_err());
    assert!(evaluate_exploration_discovery_json("   ").is_err());
    assert!(evaluate_exploration_discovery_json("{broken").is_err());
}
