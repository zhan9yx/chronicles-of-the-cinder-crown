#!/usr/bin/env node
/**
 * @file scripts/export/export-quests.mjs
 * Session 0 M3 Wave 307A: Real Quest Pack & 4-Layer Story Graph Exporter.
 *
 * Reads all 12 real quest packs under `src/content/quest_packs/seed_*.js` (read-only),
 * validates them via `registerQuestPacks` + `collectQuestRequests` + `compileStory`,
 * compiles a 12-quest 4-layer reachable storyline chain (AND across prereq quests,
 * OR across endings of the same quest, all 8 QuestDiscovery triggers, cooldowns,
 * follow-up hooks, and procedural generator template separation), records negative
 * counterexample vectors, and writes canonical `rust/seed_core/fixtures/native/307a.json`.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  DISCOVERY_TRIGGER_IDS,
  STORY_LAYERS,
  canonicalJson,
  compileStory,
  createStoryRuntime,
  loadRealQuestPacks,
  normalizeAuthoredQuest,
  sha256Hex,
} from './lib/story-graph.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const REPO_ROOT = path.resolve(__dirname, '../..');
export const BASELINE_SHA = 'befe693d8189ef45479a8b4b3a014020cbc8e0f8';
export const DEFAULT_OUTPUT_PATH = path.join(
  REPO_ROOT,
  'rust',
  'seed_core',
  'fixtures',
  'native',
  '307a.json'
);

/**
 * Build a deterministic 12-quest 4-layer storyline topology demonstrating:
 * - Storyline -> 3 Arcs -> 2 Series + standalone nodes -> 12 Quests
 * - All 8 QuestDiscovery trigger IDs
 * - AND between prerequisite quests + OR between admitted endings for the same quest
 * - Timed deadline + expiry follow-up hook + cooldown + fixed vs procedural generator separation
 */
export function buildReachable12QuestTopology() {
  const triggerCycle = [
    { mode: 'board_notice', initialStatus: 'offered', guidanceMode: 'exact_anchor', canDecline: true, reofferHours: 6 },
    { mode: 'rumor_overhear', initialStatus: 'lead', guidanceMode: 'region_hint', canDecline: false, reofferHours: null },
    { mode: 'npc_hail', initialStatus: 'offered', guidanceMode: 'region_hint', canDecline: true, reofferHours: 12 },
    { mode: 'object_inspect', initialStatus: 'lead', guidanceMode: 'region_hint', canDecline: false, reofferHours: null },
    { mode: 'ambush_encounter', initialStatus: 'active', guidanceMode: 'region_hint', canDecline: false, reofferHours: null },
    { mode: 'environmental_event', initialStatus: 'active', guidanceMode: 'region_hint', canDecline: false, reofferHours: null },
    { mode: 'hidden_unique_trigger', initialStatus: 'active', guidanceMode: 'fuzzy_mystery', canDecline: false, reofferHours: null },
    { mode: 'courier_followup', initialStatus: 'offered', guidanceMode: 'region_hint', canDecline: true, reofferHours: 8 },
  ];

  const makeQuest = ({
    id,
    titleZh,
    arcId,
    seriesId = null,
    chapterIndex = null,
    totalChapters = null,
    triggerIndex,
    prereqQuests = [],
    prereqEndings = [],
    afterHook = null,
    endings,
    minDelayHours = 0,
    scarceUnique = false,
    customAssetRequests = [],
    timeLimit = null,
  }) => {
    const t = triggerCycle[triggerIndex % triggerCycle.length];
    const endingIds = endings.map((e) => e.id);
    return {
      id,
      titleZh,
      layer: 'quest',
      origin: 'fixed_authored',
      tier: scarceUnique ? 'unique_scenario' : 'rare_chain',
      seriesId,
      arcId,
      storylineId: 'sl_cinder_crown_chronicle',
      chapterIndex,
      totalChapters,
      discovery: { ...t },
      cooldownHours: 0,
      minDelayHours,
      repeatable: false,
      allocationCap: 1,
      scarceUnique,
      afterHook,
      prereqQuests,
      prereqEndings,
      startStage: `${id}_start`,
      stages: [
        {
          id: `${id}_start`,
          kind: 'investigation',
          nextStages: [`${id}_resolve`],
          rewardId: null,
          spawnFollowupHook: null,
          factionId: null,
          factionDelta: 0,
          unlockFlag: null,
        },
        {
          id: `${id}_resolve`,
          kind: 'choice',
          nextStages: endingIds,
          rewardId: null,
          spawnFollowupHook: null,
          factionId: null,
          factionDelta: 0,
          unlockFlag: null,
        },
        ...endings.map((e) => ({
          id: e.id,
          kind: 'ending',
          nextStages: [],
          rewardId: e.rewardId,
          spawnFollowupHook: e.hook ?? null,
          factionId: 'kingdom_morningstar',
          factionDelta: e.factionDelta ?? 2,
          unlockFlag: `flag_${e.id}`,
        })),
      ],
      declaredRewards: endings.map((e) => e.rewardId),
      customAssetRequests,
      timeLimit,
    };
  };

  const quests = [
    makeQuest({
      id: 'q01_harbor_ledger',
      titleZh: '港务账册初查',
      arcId: 'arc_01_harbor',
      seriesId: 'series_harbor_audit',
      chapterIndex: 1,
      totalChapters: 3,
      triggerIndex: 0,
      customAssetRequests: [
        {
          assetId: 'qst_white_falcon_dry_hold',
          targetPackId: 'pack_c12_quest_bespoke_props',
          fallbackAssetId: 'c8_str_sloped_cellar_hatch',
          fallbackPackId: 'pack_c8_living_town_streets_and_squares',
        },
      ],
      endings: [
        { id: 'q01_end_audit', rewardId: 'rew_q01_audit', hook: 'hook_harbor_sealed' },
        { id: 'q01_end_bribe', rewardId: 'rew_q01_bribe', hook: 'hook_harbor_sealed' },
      ],
    }),
    makeQuest({
      id: 'q02_quay_rumor',
      titleZh: '外堤暗语传闻',
      arcId: 'arc_01_harbor',
      seriesId: 'series_harbor_audit',
      chapterIndex: 2,
      totalChapters: 3,
      triggerIndex: 1,
      prereqQuests: ['q01_harbor_ledger'],
      prereqEndings: [
        { questId: 'q01_harbor_ledger', endingId: 'q01_end_audit' },
        { questId: 'q01_harbor_ledger', endingId: 'q01_end_bribe' },
      ],
      afterHook: 'hook_harbor_sealed',
      minDelayHours: 2,
      endings: [
        { id: 'q02_end_traced', rewardId: 'rew_q02_traced' },
        { id: 'q02_end_warned', rewardId: 'rew_q02_warned' },
      ],
    }),
    makeQuest({
      id: 'q03_customs_seal',
      titleZh: '海关铜印核验',
      arcId: 'arc_01_harbor',
      seriesId: 'series_harbor_audit',
      chapterIndex: 3,
      totalChapters: 3,
      triggerIndex: 2,
      prereqQuests: ['q02_quay_rumor'],
      endings: [
        { id: 'q03_end_seized', rewardId: 'rew_q03_seized', hook: 'hook_customs_cleared' },
        { id: 'q03_end_paroled', rewardId: 'rew_q03_paroled', hook: 'hook_customs_cleared' },
      ],
    }),
    makeQuest({
      id: 'q04_gully_wagon',
      titleZh: '南沟翻车勘验',
      arcId: 'arc_01_harbor',
      triggerIndex: 3,
      customAssetRequests: [
        {
          assetId: 'qst_splitjaw_overturned_cart',
          targetPackId: 'pack_c12_quest_bespoke_props',
          fallbackAssetId: 'c6_mnt_merchant_four_wheel_wagon',
          fallbackPackId: 'pack_c6_wow_mounts_caravans_companions',
        },
      ],
      endings: [
        { id: 'q04_end_saved', rewardId: 'rew_q04_saved' },
        { id: 'q04_end_slain', rewardId: 'rew_q04_slain' },
      ],
    }),
    // q05 demonstrates AND across q03 AND q04, plus OR across q03 endings & OR across q04 endings
    makeQuest({
      id: 'q05_road_ambush',
      titleZh: '驿道截杀反制',
      arcId: 'arc_02_frontier',
      triggerIndex: 4,
      prereqQuests: ['q03_customs_seal', 'q04_gully_wagon'],
      prereqEndings: [
        { questId: 'q03_customs_seal', endingId: 'q03_end_seized' },
        { questId: 'q03_customs_seal', endingId: 'q03_end_paroled' },
        { questId: 'q04_gully_wagon', endingId: 'q04_end_saved' },
        { questId: 'q04_gully_wagon', endingId: 'q04_end_slain' },
      ],
      endings: [
        { id: 'q05_end_captured', rewardId: 'rew_q05_captured', hook: 'hook_ambush_broken' },
        { id: 'q05_end_repelled', rewardId: 'rew_q05_repelled', hook: 'hook_ambush_broken' },
      ],
    }),
    makeQuest({
      id: 'q06_ash_storm_sluice',
      titleZh: '灰暴水闸抢修',
      arcId: 'arc_02_frontier',
      triggerIndex: 5,
      prereqQuests: ['q05_road_ambush'],
      afterHook: 'hook_ambush_broken',
      timeLimit: {
        durationHours: 12,
        deadlineWindow: 'storm_clears',
        expiredFollowupHook: 'hook_sluice_flooded',
        expiredFactionId: 'kingdom_morningstar',
        expiredFactionDelta: -4,
        expiredPriceDeltaBps: 500,
        expiredUnlockFlag: 'flag_sluice_missed',
      },
      endings: [
        { id: 'q06_end_held', rewardId: 'rew_q06_held', hook: 'hook_sluice_flooded' },
      ],
    }),
    makeQuest({
      id: 'q07_sunken_chronograph',
      titleZh: '沉没时计密室',
      arcId: 'arc_02_frontier',
      triggerIndex: 6,
      prereqQuests: ['q06_ash_storm_sluice'],
      afterHook: 'hook_sluice_flooded',
      scarceUnique: true,
      endings: [
        { id: 'q07_end_unsealed', rewardId: 'rew_q07_unsealed', hook: 'hook_chronograph_lit' },
      ],
    }),
    makeQuest({
      id: 'q08_courier_summons',
      titleZh: '急递信使传诏',
      arcId: 'arc_02_frontier',
      triggerIndex: 7,
      prereqQuests: ['q07_sunken_chronograph'],
      afterHook: 'hook_chronograph_lit',
      endings: [
        { id: 'q08_end_answered', rewardId: 'rew_q08_answered' },
      ],
    }),
    makeQuest({
      id: 'q09_deepforge_valve',
      titleZh: '深炉泄压阀校对',
      arcId: 'arc_03_cinder_gate',
      seriesId: 'series_cinder_finale',
      chapterIndex: 1,
      totalChapters: 4,
      triggerIndex: 0,
      prereqQuests: ['q08_courier_summons'],
      endings: [
        { id: 'q09_end_vented', rewardId: 'rew_q09_vented' },
      ],
    }),
    makeQuest({
      id: 'q10_echo_wax_testimony',
      titleZh: '招魂蜡庭审复核',
      arcId: 'arc_03_cinder_gate',
      seriesId: 'series_cinder_finale',
      chapterIndex: 2,
      totalChapters: 4,
      triggerIndex: 2,
      prereqQuests: ['q09_deepforge_valve'],
      endings: [
        { id: 'q10_end_truth', rewardId: 'rew_q10_truth' },
        { id: 'q10_end_sealed', rewardId: 'rew_q10_sealed' },
      ],
    }),
    makeQuest({
      id: 'q11_beacon_ignition',
      titleZh: '霜脊烽火重燃',
      arcId: 'arc_03_cinder_gate',
      seriesId: 'series_cinder_finale',
      chapterIndex: 3,
      totalChapters: 4,
      triggerIndex: 5,
      prereqQuests: ['q10_echo_wax_testimony'],
      prereqEndings: [
        { questId: 'q10_echo_wax_testimony', endingId: 'q10_end_truth' },
        { questId: 'q10_echo_wax_testimony', endingId: 'q10_end_sealed' },
      ],
      endings: [
        { id: 'q11_end_lit', rewardId: 'rew_q11_lit', hook: 'hook_gate_open' },
      ],
    }),
    makeQuest({
      id: 'q12_cinder_crown_oath',
      titleZh: '烬冠之门誓约',
      arcId: 'arc_03_cinder_gate',
      seriesId: 'series_cinder_finale',
      chapterIndex: 4,
      totalChapters: 4,
      triggerIndex: 6,
      prereqQuests: ['q11_beacon_ignition'],
      afterHook: 'hook_gate_open',
      scarceUnique: true,
      endings: [
        { id: 'q12_end_crowned', rewardId: 'rew_q12_crowned' },
      ],
    }),
  ];

  return {
    quests,
    series: [
      { id: 'series_harbor_audit', titleZh: '灰帆港稽核线', totalChapters: 3 },
      { id: 'series_cinder_finale', titleZh: '烬冠终章线', totalChapters: 4 },
    ],
    arcs: [
      { id: 'arc_01_harbor', titleZh: '第一幕：港口迷雾', storylineId: 'sl_cinder_crown_chronicle' },
      { id: 'arc_02_frontier', titleZh: '第二幕：边疆风雪', storylineId: 'sl_cinder_crown_chronicle' },
      { id: 'arc_03_cinder_gate', titleZh: '第三幕：烬冠之门', storylineId: 'sl_cinder_crown_chronicle' },
    ],
    storylines: [
      { id: 'sl_cinder_crown_chronicle', titleZh: '烬冠编年史主线' },
    ],
    generatorTemplates: [
      {
        id: 'gen_local_road_escort',
        origin: 'procedural_generator',
        allowedRegions: ['wilderness', 'capital_morningstar_dawncrest'],
        cooldownHours: 24,
      },
    ],
  };
}

export function runChain12Trace(compiled12) {
  const rt = createStoryRuntime(compiled12);
  const events = [];
  const step = (evt) => {
    const out = rt.onEvent(evt);
    events.push({ evt, out });
    return out;
  };

  // q01: offered via board_notice -> decline -> reoffer after 6h -> accept -> track -> advance -> complete
  step({ kind: 'discover', questId: 'q01_harbor_ledger', trigger: 'board_notice', tick: 10 });
  step({ kind: 'decline', questId: 'q01_harbor_ledger', tick: 11 });
  step({ kind: 'discover', questId: 'q01_harbor_ledger', trigger: 'board_notice', tick: 17 });
  step({ kind: 'accept', questId: 'q01_harbor_ledger', tick: 18 });
  step({ kind: 'track', questId: 'q01_harbor_ledger', tick: 18 });
  step({ kind: 'advance_objective', questId: 'q01_harbor_ledger', nextStageId: 'q01_harbor_ledger_resolve', tick: 19 });
  step({ kind: 'complete_ending', questId: 'q01_harbor_ledger', endingId: 'q01_end_audit', tick: 20 });

  // q02: lead via rumor_overhear (minDelayHours=2 -> tick 22) -> promote_lead -> complete
  step({ kind: 'discover', questId: 'q02_quay_rumor', trigger: 'rumor_overhear', tick: 22 });
  step({ kind: 'promote_lead', questId: 'q02_quay_rumor', tick: 23 });
  step({ kind: 'advance_objective', questId: 'q02_quay_rumor', nextStageId: 'q02_quay_rumor_resolve', tick: 24 });
  step({ kind: 'complete_ending', questId: 'q02_quay_rumor', endingId: 'q02_end_traced', tick: 25 });

  // q03: offered via npc_hail -> accept -> complete
  step({ kind: 'discover', questId: 'q03_customs_seal', trigger: 'npc_hail', tick: 26 });
  step({ kind: 'accept', questId: 'q03_customs_seal', tick: 27 });
  step({ kind: 'advance_objective', questId: 'q03_customs_seal', nextStageId: 'q03_customs_seal_resolve', tick: 28 });
  step({ kind: 'complete_ending', questId: 'q03_customs_seal', endingId: 'q03_end_seized', tick: 29 });

  // q04: lead via object_inspect -> promote_lead -> complete (second prong of AND for q05)
  step({ kind: 'discover', questId: 'q04_gully_wagon', trigger: 'object_inspect', tick: 30 });
  step({ kind: 'promote_lead', questId: 'q04_gully_wagon', tick: 31 });
  step({ kind: 'advance_objective', questId: 'q04_gully_wagon', nextStageId: 'q04_gully_wagon_resolve', tick: 32 });
  step({ kind: 'complete_ending', questId: 'q04_gully_wagon', endingId: 'q04_end_saved', tick: 33 });

  // q05: auto-active via ambush_encounter (AND satisfied: q03 + q04)
  step({ kind: 'discover', questId: 'q05_road_ambush', trigger: 'ambush_encounter', tick: 34 });
  step({ kind: 'advance_objective', questId: 'q05_road_ambush', nextStageId: 'q05_road_ambush_resolve', tick: 35 });
  step({ kind: 'complete_ending', questId: 'q05_road_ambush', endingId: 'q05_end_captured', tick: 36 });

  // q06: auto-active via environmental_event, timed (duration 12 -> deadline 49), completed at 40
  step({ kind: 'discover', questId: 'q06_ash_storm_sluice', trigger: 'environmental_event', tick: 37 });
  step({ kind: 'advance_objective', questId: 'q06_ash_storm_sluice', nextStageId: 'q06_ash_storm_sluice_resolve', tick: 39 });
  step({ kind: 'complete_ending', questId: 'q06_ash_storm_sluice', endingId: 'q06_end_held', tick: 40 });

  // q07: hidden_unique_trigger (fuzzy_mystery)
  step({ kind: 'discover', questId: 'q07_sunken_chronograph', trigger: 'hidden_unique_trigger', tick: 41 });
  step({ kind: 'advance_objective', questId: 'q07_sunken_chronograph', nextStageId: 'q07_sunken_chronograph_resolve', tick: 42 });
  step({ kind: 'complete_ending', questId: 'q07_sunken_chronograph', endingId: 'q07_end_unsealed', tick: 43 });

  // q08: courier_followup -> accept -> complete
  step({ kind: 'discover', questId: 'q08_courier_summons', trigger: 'courier_followup', tick: 44 });
  step({ kind: 'accept', questId: 'q08_courier_summons', tick: 45 });
  step({ kind: 'advance_objective', questId: 'q08_courier_summons', nextStageId: 'q08_courier_summons_resolve', tick: 46 });
  step({ kind: 'complete_ending', questId: 'q08_courier_summons', endingId: 'q08_end_answered', tick: 47 });

  // q09..q12 finale series
  step({ kind: 'discover', questId: 'q09_deepforge_valve', trigger: 'board_notice', tick: 48 });
  step({ kind: 'accept', questId: 'q09_deepforge_valve', tick: 49 });
  step({ kind: 'advance_objective', questId: 'q09_deepforge_valve', nextStageId: 'q09_deepforge_valve_resolve', tick: 50 });
  step({ kind: 'complete_ending', questId: 'q09_deepforge_valve', endingId: 'q09_end_vented', tick: 51 });

  step({ kind: 'discover', questId: 'q10_echo_wax_testimony', trigger: 'npc_hail', tick: 52 });
  step({ kind: 'accept', questId: 'q10_echo_wax_testimony', tick: 53 });
  step({ kind: 'advance_objective', questId: 'q10_echo_wax_testimony', nextStageId: 'q10_echo_wax_testimony_resolve', tick: 54 });
  step({ kind: 'complete_ending', questId: 'q10_echo_wax_testimony', endingId: 'q10_end_truth', tick: 55 });

  step({ kind: 'discover', questId: 'q11_beacon_ignition', trigger: 'environmental_event', tick: 56 });
  step({ kind: 'advance_objective', questId: 'q11_beacon_ignition', nextStageId: 'q11_beacon_ignition_resolve', tick: 57 });
  step({ kind: 'complete_ending', questId: 'q11_beacon_ignition', endingId: 'q11_end_lit', tick: 58 });

  step({ kind: 'discover', questId: 'q12_cinder_crown_oath', trigger: 'hidden_unique_trigger', tick: 59 });
  step({ kind: 'advance_objective', questId: 'q12_cinder_crown_oath', nextStageId: 'q12_cinder_crown_oath_resolve', tick: 60 });
  step({ kind: 'complete_ending', questId: 'q12_cinder_crown_oath', endingId: 'q12_end_crowned', tick: 61 });

  return {
    eventCount: events.length,
    finalState: rt.getState(),
  };
}

export function buildNegativeVectors() {
  return {
    sameTickDeadline: {
      expectedError: 'DeadlineExpired',
      questId: 'q06_ash_storm_sluice',
      discoverTick: 100,
      deadlineTick: 112,
      attemptCompleteTick: 112,
    },
    missingQuestAsset: {
      expectedError: 'MissingQuestAsset',
      missingAssetId: 'qst_white_falcon_dry_hold',
      requireBespokeAssets: true,
    },
    deadEndStage: {
      expectedError: 'DeadEndStage',
      topology: {
        quests: [
          {
            id: 'q_dead_end',
            titleZh: '死路反例任务',
            layer: 'quest',
            origin: 'fixed_authored',
            discovery: { mode: 'board_notice', initialStatus: 'offered', guidanceMode: 'exact_anchor', canDecline: true, reofferHours: null },
            cooldownHours: 0,
            minDelayHours: 0,
            repeatable: false,
            allocationCap: 1,
            scarceUnique: false,
            afterHook: null,
            prereqQuests: [],
            prereqEndings: [],
            startStage: 's_start',
            stages: [
              { id: 's_start', kind: 'choice', nextStages: ['s_trap', 's_end'], rewardId: null, spawnFollowupHook: null, factionId: null, factionDelta: 0, unlockFlag: null },
              { id: 's_trap', kind: 'investigation', nextStages: [], rewardId: null, spawnFollowupHook: null, factionId: null, factionDelta: 0, unlockFlag: null },
              { id: 's_end', kind: 'ending', nextStages: [], rewardId: 'rew_ok', spawnFollowupHook: null, factionId: null, factionDelta: 0, unlockFlag: null },
            ],
            declaredRewards: ['rew_ok'],
            customAssetRequests: [],
            timeLimit: null,
          },
        ],
      },
    },
    dependencyCycle: {
      expectedError: 'DependencyCycle',
      topology: {
        quests: [
          {
            id: 'q_cyc_a',
            titleZh: '循环前置甲',
            layer: 'quest',
            origin: 'fixed_authored',
            discovery: { mode: 'board_notice', initialStatus: 'offered', guidanceMode: 'exact_anchor', canDecline: true, reofferHours: null },
            cooldownHours: 0,
            minDelayHours: 0,
            repeatable: false,
            allocationCap: 1,
            scarceUnique: false,
            afterHook: null,
            prereqQuests: ['q_cyc_b'],
            prereqEndings: [],
            startStage: 'a_start',
            stages: [
              { id: 'a_start', kind: 'dialogue', nextStages: ['a_end'], rewardId: null, spawnFollowupHook: null, factionId: null, factionDelta: 0, unlockFlag: null },
              { id: 'a_end', kind: 'ending', nextStages: [], rewardId: 'rew_a', spawnFollowupHook: null, factionId: null, factionDelta: 0, unlockFlag: null },
            ],
            declaredRewards: ['rew_a'],
            customAssetRequests: [],
            timeLimit: null,
          },
          {
            id: 'q_cyc_b',
            titleZh: '循环前置乙',
            layer: 'quest',
            origin: 'fixed_authored',
            discovery: { mode: 'npc_hail', initialStatus: 'offered', guidanceMode: 'region_hint', canDecline: true, reofferHours: null },
            cooldownHours: 0,
            minDelayHours: 0,
            repeatable: false,
            allocationCap: 1,
            scarceUnique: false,
            afterHook: null,
            prereqQuests: ['q_cyc_a'],
            prereqEndings: [],
            startStage: 'b_start',
            stages: [
              { id: 'b_start', kind: 'dialogue', nextStages: ['b_end'], rewardId: null, spawnFollowupHook: null, factionId: null, factionDelta: 0, unlockFlag: null },
              { id: 'b_end', kind: 'ending', nextStages: [], rewardId: 'rew_b', spawnFollowupHook: null, factionId: null, factionDelta: 0, unlockFlag: null },
            ],
            declaredRewards: ['rew_b'],
            customAssetRequests: [],
            timeLimit: null,
          },
        ],
      },
    },
    duplicateRewardClaim: {
      expectedError: 'DuplicateRewardClaim',
      questId: 'q01_harbor_ledger',
      rewardId: 'rew_q01_audit',
    },
    invalidDiscoveryTrigger: {
      expectedError: 'InvalidDiscoveryPolicy',
      badTrigger: 'unregistered_trigger_id',
    },
  };
}

export async function exportQuestsFixture(outputPath = DEFAULT_OUTPUT_PATH) {
  const real = await loadRealQuestPacks(REPO_ROOT);

  // Build real asset registry from real bespoke props & fallback assets present in packs
  const realAssets = new Set();
  for (const req of real.customAssetRequests) {
    realAssets.add(req.assetId);
    realAssets.add(req.fallbackAssetId);
  }
  const realRewards = new Set();
  const normalizedRealQuests = real.quests.map((q) => {
    const nq = normalizeAuthoredQuest(q);
    for (const r of nq.declaredRewards) realRewards.add(r);
    return nq;
  });

  const realSeriesMap = new Map();
  for (const q of real.quests) {
    if (q.seriesSpec && !realSeriesMap.has(q.seriesSpec.seriesId)) {
      realSeriesMap.set(q.seriesSpec.seriesId, {
        id: q.seriesSpec.seriesId,
        titleZh: q.seriesSpec.seriesTitleZh,
        totalChapters: q.seriesSpec.totalChapters,
      });
    }
  }

  const compiledReal = compileStory(
    {
      quests: normalizedRealQuests,
      series: [...realSeriesMap.values()],
      arcs: [],
      storylines: [],
      generatorTemplates: [
        {
          id: 'procedural_local_composer_v1',
          origin: 'procedural_generator',
          cooldownHours: 24,
        },
      ],
    },
    {
      assets: [...realAssets].sort(),
      rewards: [...realRewards].sort(),
      requireBespokeAssets: true,
    }
  );

  // Build and compile the 12-quest 4-layer storyline chain
  const chain12Topology = buildReachable12QuestTopology();
  const chain12Rewards = new Set();
  for (const q of chain12Topology.quests) {
    for (const r of q.declaredRewards) chain12Rewards.add(r);
  }
  const compiled12 = compileStory(chain12Topology, {
    assets: [...realAssets].sort(),
    rewards: [...chain12Rewards].sort(),
    requireBespokeAssets: true,
  });
  const chain12Trace = runChain12Trace(compiled12);
  const negativeVectors = buildNegativeVectors();

  const cases = [
    {
      caseId: 'real_packs_enumeration_49',
      input: { packCount: real.packFiles.length, requireBespokeAssets: true },
      expected: {
        questCount: compiledReal.questCount,
        seriesCount: compiledReal.seriesCount,
        customAssetRequestCount: real.customAssetRequests.length,
        contentDigest: compiledReal.contentDigest,
      },
    },
    {
      caseId: 'chain_12_reachable_and_or',
      input: { questCount: chain12Topology.quests.length, layers: [...STORY_LAYERS] },
      expected: {
        maxChainDepth: compiled12.maxChainDepth,
        completedCount: Object.keys(chain12Trace.finalState.outcomes).length,
        claimedRewardCount: chain12Trace.finalState.claimedRewards.length,
        contentDigest: compiled12.contentDigest,
      },
    },
    {
      caseId: 'same_tick_deadline_reject',
      input: negativeVectors.sameTickDeadline,
      expected: { errorCode: 'DeadlineExpired', resultingStatus: 'expired' },
    },
    {
      caseId: 'missing_bespoke_asset_reject',
      input: negativeVectors.missingQuestAsset,
      expected: { errorCode: 'MissingQuestAsset' },
    },
    {
      caseId: 'dead_end_stage_reject',
      input: { questId: 'q_dead_end' },
      expected: { errorCode: 'DeadEndStage' },
    },
    {
      caseId: 'duplicate_reward_claim_reject',
      input: negativeVectors.duplicateRewardClaim,
      expected: { errorCode: 'DuplicateRewardClaim' },
    },
  ];

  const payload = {
    baselineSha: BASELINE_SHA,
    module: 'quest_story_graph_307a',
    source: 'src/content/quest_packs/seed_*.js + src/domain/quests/seed/{QuestDiscovery,QuestTopology,SeedQuestSchema,WorldSeedQuestDirector}.js',
    version: 1,
    status: 'recorded',
    generatedAt: '2026-12-18',
    layers: [...STORY_LAYERS],
    discoveryTriggerIds: [...DISCOVERY_TRIGGER_IDS],
    realPackSummary: {
      packFiles: real.packFiles,
      packCount: real.packFiles.length,
      questCount: real.quests.length,
      seriesIds: [...realSeriesMap.keys()].sort(),
      worldQuestRefCount: real.worldQuestRefs.length,
      customAssetRequests: real.customAssetRequests.map((r) => ({
        assetId: r.assetId,
        targetPackId: r.targetPackId,
        fallbackAssetId: r.fallbackAssetId,
        fallbackPackId: r.fallbackPackId,
      })),
      compiledDigest: compiledReal.contentDigest,
      topoOrder: compiledReal.topoOrder,
    },
    chain12Summary: {
      questCount: compiled12.questCount,
      seriesCount: compiled12.seriesCount,
      arcCount: compiled12.arcCount,
      storylineCount: compiled12.storylineCount,
      generatorTemplateCount: compiled12.generatorTemplateCount,
      maxChainDepth: compiled12.maxChainDepth,
      topoOrder: compiled12.topoOrder,
      contentDigest: compiled12.contentDigest,
      traceEventCount: chain12Trace.eventCount,
      finalState: chain12Trace.finalState,
    },
    negativeVectors,
    cases,
  };

  const sha256 = sha256Hex(canonicalJson(payload));
  const fullOutput = { ...payload, sha256 };

  if (outputPath) {
    fs.mkdirSync(path.dirname(outputPath), { recursive: true });
    fs.writeFileSync(outputPath, `${JSON.stringify(fullOutput, null, 2)}\n`, 'utf8');
  }

  return fullOutput;
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  const out = await exportQuestsFixture(DEFAULT_OUTPUT_PATH);
  process.stdout.write(
    `Exported 307A fixture: ${DEFAULT_OUTPUT_PATH}\n` +
      `  realPacks=${out.realPackSummary.packCount} realQuests=${out.realPackSummary.questCount} ` +
      `chain12Depth=${out.chain12Summary.maxChainDepth} sha256=${out.sha256}\n`
  );
}
