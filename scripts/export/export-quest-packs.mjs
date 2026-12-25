#!/usr/bin/env node
/**
 * @file scripts/export/export-quest-packs.mjs
 * Deterministic desktop exporter for all 12 authored quest packs (49 quests,
 * 147 endings + 1 timed expiry outcome, 559 directed branch transitions).
 *
 * Reads `src/content/quest_packs/seed_*.js` (read-only), validates topology,
 * schema, rewards, and bespoke quest assets, and writes canonical pure JSON to
 * `godot/data/quest_packs_v1.json` containing both:
 *   1. Rich authored quest definitions (triggers, predicates, stage requires,
 *      dialogues, skill/item checks, combat beats, endings, aftermaths, rewards)
 *   2. Native Rust `UnifiedQuestBundle` (`compiled_bundle`) directly consumable
 *      by `SeedQuestRuntimeNode.load_compiled_quests(...)` in Godot 4.7.
 */

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';

import { registerQuestPacks } from '../../src/content/quest_packs/index.js';
import { collectQuestRequests } from '../../src/domain/quests/seed/QuestAssets.js';
import { discoveryPolicy } from '../../src/domain/quests/seed/QuestDiscovery.js';
import { seedRewardCatalog } from '../../src/domain/quests/seed/SeedRewards.js';
import { canonicalJson, sha256Hex } from './lib/story-graph.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const REPO_ROOT = path.resolve(__dirname, '../..');
export const QUEST_PACKS_DIR_REL = 'src/content/quest_packs';
export const DEFAULT_OUTPUT_REL = 'godot/data/quest_packs_v1.json';
export const DEFAULT_OUTPUT_PATH = path.join(REPO_ROOT, DEFAULT_OUTPUT_REL);
export const FULL_CATALOG_REGISTRY_REL = 'godot/data/full_catalog_registry.json';
export const TICKS_PER_HOUR = 3600;

const SPACED_MIDDOT_RE = /\s\u00b7|\u00b7\s/;
const EMOJI_RE = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;

function mapStageKindForRust(kind) {
  if (kind === 'ending') return 'ending';
  if (kind === 'combat') return 'combat';
  if (kind === 'dialogue' || kind === 'choice') return 'dialogue';
  return 'objective';
}

function mapQuestCategoryForRust(quest) {
  if (quest.triggerSpec?.repeatable) return 'repeatable_contract';
  if (quest.timeLimitSpec) return 'ecological_event';
  if (quest.seriesSpec) return 'faction_arc';
  return 'regional_side';
}

function mapRewardGrowthTrack(category) {
  switch (category) {
    case 'weapon':
    case 'armor_relic':
    case 'rare_affix':
      return 'combat';
    case 'life_masterwork':
      return 'crafting';
    case 'skill_art':
      return 'exploration';
    case 'title':
    case 'signature_appearance':
      return 'diplomacy';
    default:
      return 'exploration';
  }
}

function deriveRewardPayout(rewardDef) {
  const tier = Number.isInteger(rewardDef.rarityTier) ? rewardDef.rarityTier : 0;
  const gold = 35 + tier * 25;
  const xp = 60 + tier * 40;
  const growthTrack = mapRewardGrowthTrack(rewardDef.category);
  return {
    reward_id: rewardDef.rewardId,
    name_zh: rewardDef.nameZh,
    name_en: rewardDef.nameEn ?? rewardDef.rewardId,
    category: rewardDef.category,
    subtype: rewardDef.subtype ?? null,
    rarity_tier: tier,
    flavor_zh: rewardDef.flavorZh ?? rewardDef.descriptionZh ?? rewardDef.nameZh,
    gold,
    xp,
    growth_track: growthTrack,
    items: [[rewardDef.rewardId, 1]],
  };
}

function deriveQuestGrowthTracks(quest, rewardMap) {
  const tracks = new Set();
  for (const rewardId of quest.rewards) {
    const rw = rewardMap.get(rewardId);
    if (rw?.growth_track) tracks.add(rw.growth_track);
  }
  if (quest.stages.some((stage) => stage.kind === 'combat' || Boolean(stage.combat))) {
    tracks.add('combat');
  }
  if (quest.stages.some((stage) => stage.kind === 'craft')) {
    tracks.add('crafting');
  }
  if (tracks.size === 0) {
    tracks.add('exploration');
  }
  return [...tracks].sort();
}

function normalizeTriggerSpec(triggerSpec) {
  return {
    regions: [...(triggerSpec.regions ?? [])],
    biomes: [...(triggerSpec.biomes ?? [])],
    time_of_day: [...(triggerSpec.timeOfDay ?? [])],
    weather: [...(triggerSpec.weather ?? [])],
    min_hidden_luck: Number(triggerSpec.minHiddenLuck ?? 0),
    luck_weight_curve: {
      base: Number(triggerSpec.luckWeightCurve?.base ?? 1),
      gain: Number(triggerSpec.luckWeightCurve?.gain ?? 0),
      exponent: Number(triggerSpec.luckWeightCurve?.exponent ?? 1),
    },
    behavioral_hooks: [...(triggerSpec.behavioralHooks ?? [])],
    item_tag: triggerSpec.itemTag ?? null,
    world_state_predicates: (triggerSpec.worldStatePredicates ?? []).map((pred) => ({
      key: pred.key,
      op: pred.op,
      value: Number(pred.value),
    })),
    cooldown_hours: Number(triggerSpec.cooldownHours ?? 0),
    repeatable: Boolean(triggerSpec.repeatable),
    after_hook: triggerSpec.afterHook ?? null,
  };
}

function normalizeSeriesSpec(seriesSpec) {
  if (!seriesSpec) return null;
  return {
    series_id: seriesSpec.seriesId,
    series_title_zh: seriesSpec.seriesTitleZh,
    chapter_index: Number(seriesSpec.chapterIndex),
    total_chapters: Number(seriesSpec.totalChapters),
    min_delay_hours: Number(seriesSpec.minDelayHours ?? 0),
    prereq_quest_ids: [...(seriesSpec.prereqQuestIds ?? [])].sort(),
    prereq_endings: (seriesSpec.prereqEndings ?? [])
      .map((entry) => ({
        quest_id: entry.questId,
        ending_id: entry.endingId,
      }))
      .sort((a, b) =>
        a.quest_id === b.quest_id
          ? a.ending_id.localeCompare(b.ending_id)
          : a.quest_id.localeCompare(b.quest_id)
      ),
    after_hook: seriesSpec.afterHook ?? null,
  };
}

function normalizeTimeLimitSpec(timeLimitSpec) {
  if (!timeLimitSpec) return null;
  const expired = timeLimitSpec.expiredAftermath ?? {};
  const priceDelta = Number(expired.priceDelta ?? 0);
  return {
    duration_hours: timeLimitSpec.durationHours ?? null,
    deadline_window: timeLimitSpec.deadlineWindow ?? null,
    urgency_label_zh: timeLimitSpec.urgencyLabelZh ?? '',
    expired_aftermath: {
      journal_zh: expired.journalZh ?? '',
      reaction_zh: expired.reactionZh ?? null,
      faction_id: expired.factionId ?? null,
      faction_rep_delta: Number(expired.factionRepDelta ?? 0),
      price_delta: priceDelta,
      price_delta_bps: Math.round(priceDelta * 10000),
      spawn_followup_hook: expired.spawnFollowupHook ?? null,
      unlock_flag: expired.unlockFlag ?? null,
    },
  };
}

function buildAuthoredQuestRecord(quest, packMeta, rewardMap) {
  const policy = discoveryPolicy(quest);
  const trigger = normalizeTriggerSpec(quest.triggerSpec);
  const series = normalizeSeriesSpec(quest.seriesSpec);
  const timeLimit = normalizeTimeLimitSpec(quest.timeLimitSpec);
  const effectiveAfterHook = series?.after_hook ?? trigger.after_hook ?? null;

  const dialogueById = new Map((quest.dialogues ?? []).map((dlg) => [dlg.id, dlg]));
  const dialoguesObj = {};
  for (const dlg of [...(quest.dialogues ?? [])].sort((a, b) => a.id.localeCompare(b.id))) {
    dialoguesObj[dlg.id] = {
      id: dlg.id,
      speaker: dlg.speaker,
      text_key: dlg.textKey,
      text: dlg.text,
      choices: (dlg.choices ?? []).map((choice) => ({
        id: choice.id,
        text_key: choice.textKey,
        text: choice.text,
        to: choice.to,
        check: choice.check
          ? {
              type: choice.check.type,
              key: choice.check.key,
              value: Number(choice.check.value),
            }
          : null,
        fail_to: choice.failTo ?? null,
      })),
    };
  }

  const stages = [];
  const endings = [];
  const rustStages = [];
  const stageEventRules = [];
  const endingLabelsZh = {};

  let choiceBranches = 0;
  let checkFailBranches = 0;
  let combatBranches = 0;

  for (const stage of quest.stages) {
    if (stage.kind === 'ending') {
      const factionId = stage.aftermath?.factionDelta?.id ?? null;
      const factionDelta = Number(stage.aftermath?.factionDelta?.delta ?? 0);
      const tradePriceDelta = Number(stage.aftermath?.tradePriceDelta ?? 0);
      const unlockFlag = stage.aftermath?.unlockFlag ?? null;
      const spawnFollowupHook = stage.aftermath?.spawnFollowupHook ?? null;

      stages.push({
        id: stage.id,
        kind: 'ending',
        text_key: stage.textKey,
        text: stage.text,
        reaction_zh: stage.reactionZh ?? null,
        reward: stage.reward,
        aftermath: {
          faction_id: factionId,
          faction_delta: factionDelta,
          unlock_flag: unlockFlag,
          spawn_followup_hook: spawnFollowupHook,
          trade_price_delta: tradePriceDelta,
        },
      });
      endings.push({
        id: stage.id,
        reward: stage.reward,
        unlock_flag: unlockFlag,
        faction_id: factionId,
        faction_delta: factionDelta,
        trade_price_delta: tradePriceDelta,
        spawn_followup_hook: spawnFollowupHook,
      });
      rustStages.push({
        id: stage.id,
        kind: 'ending',
        next_stages: [],
        reward_id: stage.reward,
        spawn_followup_hook: spawnFollowupHook,
        faction_id: factionId,
        faction_delta: factionDelta,
        unlock_flag: unlockFlag,
      });
      endingLabelsZh[stage.id] = stage.reactionZh ?? stage.text;
      continue;
    }

    if (stage.kind === 'combat' && stage.combat) {
      combatBranches += 2;
      const nextStages = [stage.combat.victoryTo, stage.combat.defeatTo];
      stages.push({
        id: stage.id,
        kind: 'combat',
        scene: stage.scene,
        requires: [...(stage.requires ?? [])],
        objective_zh: stage.objectiveZh ?? '',
        journal_zh: stage.journalZh ?? '',
        combat: {
          archetype: stage.combat.archetype,
          name_zh: stage.combat.nameZh,
          victory_to: stage.combat.victoryTo,
          defeat_to: stage.combat.defeatTo,
        },
      });
      rustStages.push({
        id: stage.id,
        kind: 'combat',
        next_stages: [...new Set(nextStages)].sort(),
        reward_id: null,
        spawn_followup_hook: null,
        faction_id: null,
        faction_delta: 0,
        unlock_flag: null,
      });
      stageEventRules.push(
        {
          from_stage: stage.id,
          event_kind: 'quest_combat_victory',
          target_match: stage.combat.archetype,
          to_stage: stage.combat.victoryTo,
          route_label: `combat_victory:${stage.combat.archetype}`,
          is_failure_transition: false,
        },
        {
          from_stage: stage.id,
          event_kind: 'quest_combat_defeat',
          target_match: stage.combat.archetype,
          to_stage: stage.combat.defeatTo,
          route_label: `alternate_combat_defeat:${stage.combat.archetype}`,
          is_failure_transition: false,
        }
      );
      continue;
    }

    const dlg = dialogueById.get(stage.dialogue);
    assert(dlg, `${quest.id}/${stage.id}: missing dialogue ${stage.dialogue}`);
    const nextSet = new Set();
    for (const choice of dlg.choices) {
      choiceBranches += 1;
      nextSet.add(choice.to);
      if (choice.check) {
        checkFailBranches += 1;
        nextSet.add(choice.failTo);
        stageEventRules.push(
          {
            from_stage: stage.id,
            event_kind: 'quest_choice_pass',
            target_match: choice.id,
            to_stage: choice.to,
            route_label: `check_pass:${choice.id}`,
            is_failure_transition: false,
          },
          {
            from_stage: stage.id,
            event_kind: 'quest_choice_fail',
            target_match: choice.id,
            to_stage: choice.failTo,
            route_label: `alternate_check_fail:${choice.id}`,
            is_failure_transition: false,
          }
        );
      } else {
        stageEventRules.push({
          from_stage: stage.id,
          event_kind: 'quest_choice',
          target_match: choice.id,
          to_stage: choice.to,
          route_label: `choice:${choice.id}`,
          is_failure_transition: false,
        });
      }
    }

    stages.push({
      id: stage.id,
      kind: stage.kind,
      scene: stage.scene,
      dialogue: stage.dialogue,
      requires: [...(stage.requires ?? [])],
      objective_zh: stage.objectiveZh ?? null,
      journal_zh: stage.journalZh ?? null,
      clue_flavor_zh: stage.clueFlavorZh ?? null,
    });
    rustStages.push({
      id: stage.id,
      kind: mapStageKindForRust(stage.kind),
      next_stages: [...nextSet].sort(),
      reward_id: null,
      spawn_followup_hook: null,
      faction_id: null,
      faction_delta: 0,
      unlock_flag: null,
    });
  }

  const prerequisites = [
    ...(series?.prereq_quest_ids ?? []).map((questId) => ({ quest_id: questId })),
    ...(series?.prereq_endings ?? []).map((entry) => ({
      quest_id: entry.quest_id,
      ending_id: entry.ending_id,
    })),
  ];

  const customAssetRequests = (quest.customAssetRequests ?? []).map((req) => ({
    asset_id: req.assetId,
    target_pack_id: req.targetPackId,
    fallback_asset_id: req.fallbackAssetId,
    fallback_pack_id: req.fallbackPackId,
  }));

  const declaredRewards = [...quest.rewards].sort();
  const rewardSpecs = {};
  for (const rewardId of declaredRewards) {
    const rw = rewardMap.get(rewardId);
    assert(rw, `${quest.id}: missing resolved reward ${rewardId}`);
    rewardSpecs[rewardId] = {
      reward_id: rw.reward_id,
      gold: rw.gold,
      xp: rw.xp,
      items: rw.items,
      faction_standing: {},
      unlock_flags: [],
      growth_track: rw.growth_track,
    };
  }

  const primaryRegion = trigger.regions.length > 0 ? trigger.regions[0] : 'unrestricted';
  const primaryFaction = endings.find((ending) => ending.faction_id)?.faction_id ?? null;

  const authored = {
    id: quest.id,
    pack_id: packMeta.id,
    source_file: packMeta.source_file,
    title_zh: quest.title,
    tier: quest.tier,
    voice_version: quest.voiceVersion ?? packMeta.voice_version ?? null,
    topology: quest.topology ?? (series ? 'series' : 'standalone'),
    setting: quest.setting ?? 'mainland',
    discovery: {
      mode: policy.mode,
      initial_status: policy.status,
      guidance_mode: policy.guidanceMode,
      can_decline: Boolean(policy.canDecline),
      reoffer_hours: quest.discoverySpec?.reofferHours ?? null,
      preview_mode: quest.discoverySpec?.previewMode ?? null,
      source_summary_zh: quest.discoverySpec?.sourceSummaryZh ?? quest.title,
    },
    trigger,
    allocation: {
      cap: Number(quest.worldSeedAllocation.cap),
      probability: Number(quest.worldSeedAllocation.probability),
      regions: [...quest.worldSeedAllocation.regions],
      exclusive_group: quest.worldSeedAllocation.exclusiveGroup ?? null,
    },
    series,
    time_limit: timeLimit,
    prerequisites,
    after_hook: effectiveAfterHook,
    start_stage: quest.start,
    cast: quest.cast.map((actor) => ({
      id: actor.id,
      name: actor.name,
      role: actor.role,
      traits: actor.traits,
      pack_id: actor.packId,
      asset_id: actor.assetId,
      anchor: actor.anchor,
      schedule: [...(actor.schedule ?? [])],
      entry: actor.entry,
    })),
    scenes: quest.scenes.map((sc) => ({
      id: sc.id,
      anchor: sc.anchor,
      placement: sc.placement,
      props: sc.props.map((prop) => ({
        pack_id: prop.packId,
        asset_id: prop.assetId,
        kind: prop.kind,
        x: Number(prop.x),
        z: Number(prop.z),
        custom_asset_ref: prop.customAssetRef ?? null,
      })),
    })),
    stages,
    dialogues: dialoguesObj,
    endings,
    rewards: declaredRewards,
    custom_asset_requests: customAssetRequests,
  };

  const rustQuestSpec = {
    id: quest.id,
    title_zh: quest.title,
    layer: 'Quest',
    origin: 'fixed_authored',
    series_id: series?.series_id ?? null,
    arc_id: `arc_pack_${packMeta.id}`,
    storyline_id: 'sl_authored_quest_packs',
    discovery: {
      mode: policy.mode,
      initial_status: policy.status,
      guidance_mode: policy.guidanceMode,
      can_decline: Boolean(policy.canDecline),
      reoffer_hours: quest.discoverySpec?.reofferHours ?? null,
    },
    cooldown_hours: trigger.cooldown_hours,
    min_delay_hours: series?.min_delay_hours ?? 0,
    repeatable: trigger.repeatable,
    scarce_unique: quest.tier === 'unique_scenario' || quest.tier === 'mythic_omen',
    after_hook: effectiveAfterHook,
    prereq_quests: series?.prereq_quest_ids ?? [],
    prereq_endings: series?.prereq_endings ?? [],
    start_stage: quest.start,
    stages: rustStages,
    declared_rewards: declaredRewards,
    custom_asset_requests: customAssetRequests,
    time_limit: timeLimit
      ? {
          duration_ticks: null,
          duration_hours: timeLimit.duration_hours,
          expired_aftermath: {
            spawn_followup_hook: timeLimit.expired_aftermath.spawn_followup_hook,
            faction_id: timeLimit.expired_aftermath.faction_id,
            faction_delta: timeLimit.expired_aftermath.faction_rep_delta,
            price_delta_bps: timeLimit.expired_aftermath.price_delta_bps,
            unlock_flag: timeLimit.expired_aftermath.unlock_flag,
          },
        }
      : null,
  };

  const rustMeta = {
    quest_id: quest.id,
    category: mapQuestCategoryForRust(quest),
    region_id: primaryRegion,
    faction_id: primaryFaction,
    companion_id: null,
    growth_tracks: deriveQuestGrowthTracks(quest, rewardMap),
    summary_zh: quest.discoverySpec?.sourceSummaryZh ?? quest.title,
    discovery_event_kinds: [
      'quest_discover',
      'authored_trigger',
      'object_inspect',
      'npc_talk',
      'enter_region',
      'environmental_event',
      'rumor_heard',
    ],
    discovery_target_filter: null,
    stage_event_rules: stageEventRules,
    failure_consequence: null,
    reward_specs: rewardSpecs,
    is_world_ending: false,
    ending_labels_zh: endingLabelsZh,
  };

  return {
    authored,
    rustQuestSpec,
    rustMeta,
    metrics: {
      endings: endings.length,
      expiryOutcomes: timeLimit ? 1 : 0,
      choiceBranches,
      checkFailBranches,
      combatBranches,
    },
  };
}

export async function buildAuthoredQuestPacksExport(repoRoot = REPO_ROOT) {
  const packDir = path.join(repoRoot, QUEST_PACKS_DIR_REL);
  assert(fs.existsSync(packDir), `Missing quest pack directory: ${packDir}`);

  const packFiles = fs
    .readdirSync(packDir)
    .filter((name) => /^seed_.*\.js$/.test(name))
    .sort();

  const rawPacks = [];
  const packByQuestId = new Map();
  for (const filename of packFiles) {
    const absPath = path.join(packDir, filename);
    const mod = await import(pathToFileURL(absPath).href);
    assert(mod?.default, `Quest pack missing default export: ${filename}`);
    const pack = mod.default;
    const sourceFile = `${QUEST_PACKS_DIR_REL}/${filename}`;
    rawPacks.push({ pack, sourceFile });
    for (const q of pack.quests) {
      packByQuestId.set(q.id, {
        id: pack.id,
        source_file: sourceFile,
        version: pack.version,
        voice_version: pack.voiceVersion ?? null,
      });
    }
  }

  const validatedQuests = registerQuestPacks(rawPacks.map((entry) => entry.pack));
  const customAssetRequests = collectQuestRequests(validatedQuests);

  const registryPath = path.join(repoRoot, FULL_CATALOG_REGISTRY_REL);
  assert(fs.existsSync(registryPath), `Missing full catalog registry: ${registryPath}`);
  const registry = JSON.parse(fs.readFileSync(registryPath, 'utf8'));
  const registryIds = new Set(registry.entries.map((entry) => entry.id));

  const knownAssetsSet = new Set();
  for (const req of customAssetRequests) {
    assert(
      registryIds.has(req.assetId),
      `Bespoke quest asset missing from full_catalog_registry.json: ${req.assetId}`
    );
    assert(
      registryIds.has(req.fallbackAssetId),
      `Fallback quest asset missing from full_catalog_registry.json: ${req.fallbackAssetId}`
    );
    knownAssetsSet.add(req.assetId);
    knownAssetsSet.add(req.fallbackAssetId);
  }

  // Resolve every unique authored reward from seedRewardCatalog
  const usedRewardIds = [...new Set(validatedQuests.flatMap((q) => q.rewards))].sort();
  const rewardMap = new Map();
  const rewardsObj = {};
  for (const rewardId of usedRewardIds) {
    const def = seedRewardCatalog.get(rewardId);
    assert(def, `Unknown authored reward ID: ${rewardId}`);
    const resolved = deriveRewardPayout(def);
    rewardMap.set(rewardId, resolved);
    rewardsObj[rewardId] = resolved;
  }

  // Build deterministic packs, arcs, series, quests, and Rust UnifiedQuestBundle
  const packsOut = [];
  const arcsOut = [];
  const seriesById = new Map();

  for (const { pack, sourceFile } of [...rawPacks].sort((a, b) => a.pack.id.localeCompare(b.pack.id))) {
    packsOut.push({
      id: pack.id,
      source_file: sourceFile,
      version: pack.version,
      voice_version: pack.voiceVersion ?? null,
      quest_ids: pack.quests.map((q) => q.id),
    });
    arcsOut.push({
      id: `arc_pack_${pack.id}`,
      title_zh: pack.id,
      storyline_id: 'sl_authored_quest_packs',
    });
  }

  const questsObj = {};
  const rustQuests = [];
  const rustQuestMeta = {};

  let endingCount = 0;
  let expiryOutcomeCount = 0;
  let choiceBranchCount = 0;
  let checkFailBranchCount = 0;
  let combatBranchCount = 0;
  let timedQuestCount = 0;
  let combatQuestCount = 0;
  let repeatableQuestCount = 0;
  let scarceUniqueQuestCount = 0;
  let afterHookQuestCount = 0;

  for (const quest of [...validatedQuests].sort((a, b) => a.id.localeCompare(b.id))) {
    const packMeta = packByQuestId.get(quest.id);
    assert(packMeta, `Missing pack metadata for quest ${quest.id}`);
    if (quest.seriesSpec && !seriesById.has(quest.seriesSpec.seriesId)) {
      seriesById.set(quest.seriesSpec.seriesId, {
        id: quest.seriesSpec.seriesId,
        title_zh: quest.seriesSpec.seriesTitleZh,
        arc_id: `arc_pack_${packMeta.id}`,
        total_chapters: Number(quest.seriesSpec.totalChapters),
      });
    }

    const built = buildAuthoredQuestRecord(quest, packMeta, rewardMap);
    questsObj[quest.id] = built.authored;
    rustQuests.push(built.rustQuestSpec);
    rustQuestMeta[quest.id] = built.rustMeta;

    endingCount += built.metrics.endings;
    expiryOutcomeCount += built.metrics.expiryOutcomes;
    choiceBranchCount += built.metrics.choiceBranches;
    checkFailBranchCount += built.metrics.checkFailBranches;
    combatBranchCount += built.metrics.combatBranches;
    if (quest.timeLimitSpec) timedQuestCount += 1;
    if (quest.stages.some((st) => st.kind === 'combat' || Boolean(st.combat))) combatQuestCount += 1;
    if (quest.triggerSpec.repeatable) repeatableQuestCount += 1;
    if (quest.tier === 'unique_scenario' || quest.tier === 'mythic_omen') scarceUniqueQuestCount += 1;
    if (quest.seriesSpec?.afterHook || quest.triggerSpec.afterHook) afterHookQuestCount += 1;
  }

  const seriesOut = [...seriesById.values()].sort((a, b) => a.id.localeCompare(b.id));
  const summary = {
    pack_count: packsOut.length,
    quest_count: validatedQuests.length,
    ending_count: endingCount,
    expiry_outcome_count: expiryOutcomeCount,
    choice_branch_count: choiceBranchCount,
    check_fail_branch_count: checkFailBranchCount,
    combat_branch_count: combatBranchCount,
    total_directed_branches: choiceBranchCount + checkFailBranchCount + combatBranchCount,
    series_count: seriesOut.length,
    timed_quest_count: timedQuestCount,
    combat_quest_count: combatQuestCount,
    repeatable_quest_count: repeatableQuestCount,
    scarce_unique_quest_count: scarceUniqueQuestCount,
    after_hook_quest_count: afterHookQuestCount,
    unique_reward_count: usedRewardIds.length,
  };

  const compiledBundle = {
    topology: {
      ticks_per_hour: TICKS_PER_HOUR,
      storylines: [
        {
          id: 'sl_authored_quest_packs',
          title_zh: '四境编年支线集',
        },
      ],
      arcs: arcsOut,
      series: seriesOut,
      quests: rustQuests,
      procedural_generators: [],
    },
    quest_meta: rustQuestMeta,
    known_assets: [...knownAssetsSet].sort(),
    allow_fallback_assets: false,
  };

  const body = {
    schema_version: 1,
    source_dir: QUEST_PACKS_DIR_REL,
    pack_files: packFiles,
    summary,
    packs: packsOut,
    rewards: rewardsObj,
    quests: questsObj,
    compiled_bundle: compiledBundle,
  };

  const contentDigestSha256 = sha256Hex(canonicalJson(body));
  const payload = {
    ...body,
    content_digest_sha256: contentDigestSha256,
  };

  const serialized = JSON.stringify(payload, null, 2) + '\n';
  assert.equal(SPACED_MIDDOT_RE.test(serialized), false, 'Exported quest packs JSON must contain zero spaced middots');
  assert.equal(EMOJI_RE.test(serialized), false, 'Exported quest packs JSON must contain zero Unicode emoji');

  return { payload, serialized, contentDigestSha256 };
}

export async function writeAuthoredQuestPacksExport({
  repoRoot = REPO_ROOT,
  outputPath = DEFAULT_OUTPUT_PATH,
  checkOnly = false,
} = {}) {
  const { payload, serialized, contentDigestSha256 } = await buildAuthoredQuestPacksExport(repoRoot);
  const fileSha256 = sha256Hex(serialized);

  if (checkOnly) {
    assert(fs.existsSync(outputPath), `Missing exported quest packs file: ${outputPath}`);
    const existing = fs.readFileSync(outputPath, 'utf8');
    assert.equal(
      existing,
      serialized,
      `Stale quest pack export at ${path.relative(repoRoot, outputPath)}; re-run node scripts/export/export-quest-packs.mjs`
    );
    return { ok: true, checked: true, outputPath, contentDigestSha256, fileSha256, summary: payload.summary };
  }

  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  fs.writeFileSync(outputPath, serialized, 'utf8');
  return { ok: true, checked: false, outputPath, contentDigestSha256, fileSha256, summary: payload.summary };
}

async function main() {
  const { values } = parseArgs({
    options: {
      check: { type: 'boolean', default: false },
      json: { type: 'boolean', default: false },
      out: { type: 'string' },
    },
  });

  const outputPath = values.out ? path.resolve(REPO_ROOT, values.out) : DEFAULT_OUTPUT_PATH;
  const result = await writeAuthoredQuestPacksExport({
    repoRoot: REPO_ROOT,
    outputPath,
    checkOnly: Boolean(values.check),
  });

  if (values.json) {
    console.log(JSON.stringify(result, null, 2));
  } else {
    const relOut = path.relative(REPO_ROOT, result.outputPath);
    const s = result.summary;
    console.log(
      `PASS export-quest-packs | mode=${result.checked ? 'check' : 'write'} | out=${relOut} | packs=${s.pack_count} | quests=${s.quest_count} | endings=${s.ending_count} | expiry=${s.expiry_outcome_count} | branches=${s.total_directed_branches} (choice=${s.choice_branch_count}, check_fail=${s.check_fail_branch_count}, combat=${s.combat_branch_count}) | rewards=${s.unique_reward_count} | digest=${result.contentDigestSha256} | file_sha256=${result.fileSha256}`
    );
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  main().catch((err) => {
    console.error(`FAIL export-quest-packs: ${err.message}`);
    process.exitCode = 1;
  });
}
