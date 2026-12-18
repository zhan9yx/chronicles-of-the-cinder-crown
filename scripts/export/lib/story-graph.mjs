/**
 * @file scripts/export/lib/story-graph.mjs
 * Session 0 M3 Wave 307A: Story Graph Compiler, Real Quest Pack Enumerator & Runtime Oracle.
 *
 * Mirrors:
 *  - src/domain/quests/seed/QuestDiscovery.js (exact 8 discovery trigger IDs)
 *  - src/domain/quests/seed/QuestTopology.js (AND across prereq quests, OR across endings of same quest)
 *  - src/domain/quests/seed/SeedQuestSchema.js & QuestAssets.js (customAssetRequests & validation)
 *  - rust/seed_core/src/quest.rs & rust/seed_core/src/quest_graph.rs
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

import { registerQuestPacks } from '../../../src/content/quest_packs/index.js';
import { collectQuestRequests } from '../../../src/domain/quests/seed/QuestAssets.js';
import { discoveryPolicy } from '../../../src/domain/quests/seed/QuestDiscovery.js';

export const STORY_LAYERS = Object.freeze(['quest', 'series', 'arc', 'storyline']);

export const DISCOVERY_TRIGGER_IDS = Object.freeze([
  'board_notice',
  'rumor_overhear',
  'npc_hail',
  'object_inspect',
  'ambush_encounter',
  'environmental_event',
  'hidden_unique_trigger',
  'courier_followup',
]);

export const DISCOVERY_DEFAULTS = Object.freeze({
  board_notice: Object.freeze({ initialStatus: 'offered', guidanceMode: 'exact_anchor', canDecline: true }),
  rumor_overhear: Object.freeze({ initialStatus: 'lead', guidanceMode: 'region_hint', canDecline: false }),
  npc_hail: Object.freeze({ initialStatus: 'offered', guidanceMode: 'region_hint', canDecline: true }),
  object_inspect: Object.freeze({ initialStatus: 'lead', guidanceMode: 'region_hint', canDecline: false }),
  ambush_encounter: Object.freeze({ initialStatus: 'active', guidanceMode: 'region_hint', canDecline: false }),
  environmental_event: Object.freeze({ initialStatus: 'active', guidanceMode: 'region_hint', canDecline: false }),
  hidden_unique_trigger: Object.freeze({ initialStatus: 'active', guidanceMode: 'fuzzy_mystery', canDecline: false }),
  courier_followup: Object.freeze({ initialStatus: 'offered', guidanceMode: 'region_hint', canDecline: true }),
});

export const GUIDANCE_MODES = Object.freeze(['exact_anchor', 'region_hint', 'fuzzy_mystery']);
export const CONTENT_ORIGINS = Object.freeze(['fixed_authored', 'procedural_generator']);

export class StoryGraphError extends Error {
  constructor(code, message, details = {}) {
    super(message);
    this.name = 'StoryGraphError';
    this.code = code;
    this.details = details;
  }
}

/**
 * Deterministic canonical JSON with lexicographically sorted object keys.
 */
export function canonicalJson(value) {
  if (value === null || value === undefined) return 'null';
  if (typeof value === 'boolean') return value ? 'true' : 'false';
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) {
      throw new StoryGraphError('InvalidNumber', `Non-finite number in canonicalJson: ${value}`);
    }
    return JSON.stringify(Object.is(value, -0) ? 0 : value);
  }
  if (typeof value === 'string') return JSON.stringify(value);
  if (Array.isArray(value)) {
    return `[${value.map((item) => canonicalJson(item)).join(',')}]`;
  }
  if (typeof value === 'object') {
    const keys = Object.keys(value).sort();
    const parts = [];
    for (const key of keys) {
      if (value[key] === undefined) continue;
      parts.push(`${JSON.stringify(key)}:${canonicalJson(value[key])}`);
    }
    return `{${parts.join(',')}}`;
  }
  throw new StoryGraphError('InvalidValue', `Unsupported type in canonicalJson: ${typeof value}`);
}

export function sha256Hex(text) {
  return crypto.createHash('sha256').update(text, 'utf8').digest('hex');
}

/**
 * Enumerate real authored quest packs from `src/content/quest_packs/seed_*.js` in sorted order
 * (per Blueprint §1.2) and validate via `registerQuestPacks` + `collectQuestRequests`.
 */
export async function loadRealQuestPacks(repoRoot) {
  const packDir = path.join(repoRoot, 'src', 'content', 'quest_packs');
  if (!fs.existsSync(packDir)) {
    throw new StoryGraphError('MissingPackDir', `Quest pack directory not found: ${packDir}`);
  }
  const packFiles = fs
    .readdirSync(packDir)
    .filter((name) => /^seed_.*\.js$/.test(name))
    .sort();

  const packs = [];
  for (const filename of packFiles) {
    const modUrl = pathToFileURL(path.join(packDir, filename)).href;
    const mod = await import(modUrl);
    if (!mod || !mod.default) {
      throw new StoryGraphError('InvalidPackModule', `Pack module missing default export: ${filename}`);
    }
    packs.push(mod.default);
  }

  const quests = registerQuestPacks(packs);
  const customAssetRequests = collectQuestRequests(quests);

  const worldQuestsJsonPath = path.join(repoRoot, 'src', 'content', 'world_registry', '40_local', 'quests.json');
  const worldQuestRefs = fs.existsSync(worldQuestsJsonPath)
    ? JSON.parse(fs.readFileSync(worldQuestsJsonPath, 'utf8'))
    : [];

  return {
    packFiles,
    packs,
    quests,
    customAssetRequests,
    worldQuestRefs,
  };
}

/**
 * Normalize a real authored `SeedQuestBlueprint` into the canonical `StoryTopology` quest node format.
 */
export function normalizeAuthoredQuest(blueprint) {
  const policy = discoveryPolicy(blueprint);
  const series = blueprint.seriesSpec ?? null;
  const timeLimit = blueprint.timeLimitSpec ?? null;
  const triggerSpec = blueprint.triggerSpec ?? {};
  const allocation = blueprint.worldSeedAllocation ?? { cap: 1, probability: 1, regions: [] };
  const dialogueById = new Map((blueprint.dialogues ?? []).map((d) => [d.id, d]));

  const stages = (blueprint.stages ?? []).map((stage) => {
    if (stage.kind === 'ending') {
      return {
        id: stage.id,
        kind: 'ending',
        nextStages: [],
        rewardId: stage.reward ?? null,
        spawnFollowupHook: stage.aftermath?.spawnFollowupHook ?? null,
        factionId: stage.aftermath?.factionDelta?.id ?? null,
        factionDelta: stage.aftermath?.factionDelta?.delta ?? 0,
        unlockFlag: stage.aftermath?.unlockFlag ?? null,
      };
    }
    if (stage.kind === 'combat' && stage.combat) {
      return {
        id: stage.id,
        kind: 'combat',
        nextStages: [stage.combat.victoryTo, stage.combat.defeatTo],
        rewardId: null,
        spawnFollowupHook: null,
        factionId: null,
        factionDelta: 0,
        unlockFlag: null,
      };
    }
    const dlg = dialogueById.get(stage.dialogue);
    const nextSet = new Set();
    if (dlg && Array.isArray(dlg.choices)) {
      for (const choice of dlg.choices) {
        if (choice.to) nextSet.add(choice.to);
        if (choice.failTo) nextSet.add(choice.failTo);
      }
    }
    return {
      id: stage.id,
      kind: stage.kind,
      nextStages: [...nextSet].sort(),
      rewardId: null,
      spawnFollowupHook: null,
      factionId: null,
      factionDelta: 0,
      unlockFlag: null,
    };
  });

  const customAssetRequests = (blueprint.customAssetRequests ?? []).map((req) => ({
    assetId: req.assetId,
    targetPackId: req.targetPackId,
    fallbackAssetId: req.fallbackAssetId,
    fallbackPackId: req.fallbackPackId,
  }));

  return {
    id: blueprint.id,
    titleZh: blueprint.title,
    layer: 'quest',
    origin: 'fixed_authored',
    tier: blueprint.tier,
    seriesId: series?.seriesId ?? null,
    arcId: null,
    storylineId: null,
    chapterIndex: series?.chapterIndex ?? null,
    totalChapters: series?.totalChapters ?? null,
    discovery: {
      mode: policy.mode,
      initialStatus: policy.status,
      guidanceMode: policy.guidanceMode,
      canDecline: policy.canDecline,
      reofferHours: blueprint.discoverySpec?.reofferHours ?? null,
    },
    cooldownHours: triggerSpec.cooldownHours ?? 0,
    minDelayHours: series?.minDelayHours ?? 0,
    repeatable: Boolean(triggerSpec.repeatable),
    allocationCap: allocation.cap ?? 1,
    scarceUnique: blueprint.tier === 'unique_scenario' || blueprint.tier === 'mythic_omen',
    afterHook: series?.afterHook ?? triggerSpec.afterHook ?? null,
    prereqQuests: [...(series?.prereqQuestIds ?? [])].sort(),
    prereqEndings: (series?.prereqEndings ?? []).map((e) => ({
      questId: e.questId,
      endingId: e.endingId,
    })),
    startStage: blueprint.start,
    stages,
    declaredRewards: [...(blueprint.rewards ?? [])].sort(),
    customAssetRequests,
    timeLimit: timeLimit
      ? {
          durationHours: timeLimit.durationHours ?? null,
          deadlineWindow: timeLimit.deadlineWindow ?? null,
          expiredFollowupHook: timeLimit.expiredAftermath?.spawnFollowupHook ?? null,
          expiredFactionId: timeLimit.expiredAftermath?.factionId ?? null,
          expiredFactionDelta: timeLimit.expiredAftermath?.factionRepDelta ?? 0,
          expiredPriceDeltaBps: Math.round((timeLimit.expiredAftermath?.priceDelta ?? 0) * 10000),
          expiredUnlockFlag: timeLimit.expiredAftermath?.unlockFlag ?? null,
        }
      : null,
  };
}

function collectQuestPrereqIds(q) {
  const ids = new Set(q.prereqQuests ?? []);
  for (const pe of q.prereqEndings ?? []) {
    ids.add(pe.questId);
  }
  return [...ids].sort();
}

function collectQuestOutcomes(q) {
  const list = [];
  for (const s of q.stages ?? []) {
    if (s.kind === 'ending') {
      list.push({ endingId: s.id, hook: s.spawnFollowupHook ?? null });
    }
  }
  if (q.timeLimit) {
    list.push({ endingId: 'expired', hook: q.timeLimit.expiredFollowupHook ?? null });
  }
  return list;
}

/**
 * Evaluate prerequisite readiness:
 * - AND across distinct prerequisite quests
 * - OR across admitted endings for a given prerequisite quest
 */
export function isQuestReady(quest, history, currentTick, emittedHooks = new Set()) {
  if (quest.afterHook && !emittedHooks.has(quest.afterHook)) {
    return false;
  }
  const prereqIds = collectQuestPrereqIds(quest);
  for (const prereqId of prereqIds) {
    const rec = history[prereqId];
    if (!rec) return false;
    if (currentTick < rec.completedTick + (quest.minDelayHours ?? 0)) {
      return false;
    }
    const admitted = (quest.prereqEndings ?? []).filter((e) => e.questId === prereqId);
    if (admitted.length > 0) {
      if (!admitted.some((e) => e.endingId === rec.endingId)) {
        return false;
      }
    } else if (rec.endingId === 'expired' || rec.endingId === 'declined') {
      if (!(quest.afterHook && rec.hook === quest.afterHook)) {
        return false;
      }
    }
  }
  return true;
}

/**
 * Compile and validate a 4-layer story topology (`Quest` / `Series` / `Arc` / `Storyline`)
 * against an asset/reward `registry`.
 */
export function compileStory(topology, registry = {}) {
  if (!topology || !Array.isArray(topology.quests) || topology.quests.length === 0) {
    throw new StoryGraphError('EmptyTopology', 'Story topology must contain at least one quest');
  }

  const knownAssets = new Set(registry.assets ?? []);
  const knownRewards = registry.rewards ? new Set(registry.rewards) : null;
  const requireBespokeAssets = Boolean(registry.requireBespokeAssets);

  const questsById = new Map();
  const seriesById = new Map();
  const arcsById = new Map();
  const storylinesById = new Map();
  const generatorsById = new Map();

  for (const s of topology.series ?? []) {
    if (!s.id || seriesById.has(s.id)) {
      throw new StoryGraphError('DuplicateId', `Duplicate or empty series id: ${s.id}`);
    }
    seriesById.set(s.id, s);
  }
  for (const a of topology.arcs ?? []) {
    if (!a.id || arcsById.has(a.id)) {
      throw new StoryGraphError('DuplicateId', `Duplicate or empty arc id: ${a.id}`);
    }
    arcsById.set(a.id, a);
  }
  for (const sl of topology.storylines ?? []) {
    if (!sl.id || storylinesById.has(sl.id)) {
      throw new StoryGraphError('DuplicateId', `Duplicate or empty storyline id: ${sl.id}`);
    }
    storylinesById.set(sl.id, sl);
  }

  // Validate separation of fixed authored quests and reusable procedural generator templates.
  for (const q of topology.quests) {
    if (!q.id || typeof q.id !== 'string' || q.id.trim().length === 0) {
      throw new StoryGraphError('EmptyId', 'Quest id must not be empty');
    }
    if (questsById.has(q.id)) {
      throw new StoryGraphError('DuplicateId', `Duplicate quest id: ${q.id}`);
    }
    if (q.origin && !CONTENT_ORIGINS.includes(q.origin)) {
      throw new StoryGraphError('InvalidOrigin', `Unknown content origin for ${q.id}: ${q.origin}`);
    }
    if (q.origin === 'procedural_generator' && q.scarceUnique) {
      throw new StoryGraphError(
        'GeneratorCollision',
        `Procedural generator quest '${q.id}' cannot claim scarce unique tier`
      );
    }
    questsById.set(q.id, q);
  }

  for (const tmpl of topology.generatorTemplates ?? []) {
    if (!tmpl.id || generatorsById.has(tmpl.id)) {
      throw new StoryGraphError('DuplicateId', `Duplicate or empty generator template id: ${tmpl.id}`);
    }
    if (questsById.has(tmpl.id)) {
      throw new StoryGraphError(
        'GeneratorCollision',
        `Generator template '${tmpl.id}' collides with fixed authored quest ID`
      );
    }
    generatorsById.set(tmpl.id, tmpl);
  }

  const assetBindings = {};
  const producedHooks = new Map();
  const consumedHooks = new Set();

  for (const q of topology.quests) {
    // 1. Validate 4-layer links
    if (q.seriesId && seriesById.size > 0 && !seriesById.has(q.seriesId)) {
      throw new StoryGraphError('InvalidLayerLink', `Quest '${q.id}' references unknown series '${q.seriesId}'`);
    }
    if (q.arcId && !arcsById.has(q.arcId)) {
      throw new StoryGraphError('InvalidLayerLink', `Quest '${q.id}' references unknown arc '${q.arcId}'`);
    }
    if (q.storylineId && !storylinesById.has(q.storylineId)) {
      throw new StoryGraphError('InvalidLayerLink', `Quest '${q.id}' references unknown storyline '${q.storylineId}'`);
    }

    // 2. Validate discovery policy against exact QuestDiscovery trigger IDs
    const d = q.discovery;
    if (!d || !DISCOVERY_TRIGGER_IDS.includes(d.mode)) {
      throw new StoryGraphError(
        'InvalidDiscoveryPolicy',
        `Quest '${q.id}' has unknown discovery trigger '${d?.mode}'`
      );
    }
    if (!GUIDANCE_MODES.includes(d.guidanceMode)) {
      throw new StoryGraphError(
        'InvalidDiscoveryPolicy',
        `Quest '${q.id}' has invalid guidance mode '${d.guidanceMode}'`
      );
    }
    if (d.mode === 'hidden_unique_trigger' && d.guidanceMode !== 'fuzzy_mystery') {
      throw new StoryGraphError(
        'InvalidDiscoveryPolicy',
        `Quest '${q.id}' hidden_unique_trigger must use fuzzy_mystery guidance`
      );
    }
    if (d.canDecline && d.initialStatus === 'active') {
      throw new StoryGraphError(
        'InvalidDiscoveryPolicy',
        `Quest '${q.id}' cannot decline automatic active trigger '${d.mode}'`
      );
    }

    // 3. Validate cooldowns and repeatability
    if (!Number.isFinite(q.cooldownHours) || q.cooldownHours < 0) {
      throw new StoryGraphError('InvalidCooldown', `Quest '${q.id}' has negative cooldown`);
    }
    if (q.repeatable && q.cooldownHours < 1) {
      throw new StoryGraphError('InvalidCooldown', `Repeatable quest '${q.id}' requires cooldown >= 1`);
    }
    if (q.scarceUnique && q.repeatable) {
      throw new StoryGraphError('InvalidCooldown', `Scarce unique quest '${q.id}' cannot be repeatable`);
    }
    if (!q.repeatable && q.allocationCap !== 1) {
      throw new StoryGraphError('InvalidCooldown', `Non-repeatable quest '${q.id}' must have allocationCap === 1`);
    }

    // 4. Validate bespoke quest assets against registry
    for (const req of q.customAssetRequests ?? []) {
      const hasBespoke = knownAssets.has(req.assetId);
      const hasFallback = req.fallbackAssetId ? knownAssets.has(req.fallbackAssetId) : false;
      if (requireBespokeAssets && !hasBespoke) {
        throw new StoryGraphError(
          'MissingQuestAsset',
          `Quest '${q.id}' missing required bespoke asset '${req.assetId}'`,
          { questId: q.id, assetId: req.assetId }
        );
      }
      if (!hasBespoke && !hasFallback) {
        throw new StoryGraphError(
          'MissingQuestAsset',
          `Quest '${q.id}' missing both bespoke asset '${req.assetId}' and fallback '${req.fallbackAssetId}'`,
          { questId: q.id, assetId: req.assetId }
        );
      }
      assetBindings[`${q.id}:${req.assetId}`] = {
        requestedAssetId: req.assetId,
        resolvedAssetId: hasBespoke ? req.assetId : req.fallbackAssetId,
        usingFallback: !hasBespoke,
      };
    }

    // 5. Validate internal stage graph (no cycles, all reachable, no dead-ends, valid rewards)
    const stageMap = new Map();
    const endings = new Set();
    const declaredRewards = new Set(q.declaredRewards ?? []);
    for (const st of q.stages ?? []) {
      if (!st.id || stageMap.has(st.id)) {
        throw new StoryGraphError('DuplicateId', `Duplicate or empty stage id '${st.id}' in quest '${q.id}'`);
      }
      if (st.id === 'expired') {
        throw new StoryGraphError('InvalidStage', `Reserved stage id 'expired' in quest '${q.id}'`);
      }
      stageMap.set(st.id, st);
      if (st.kind === 'ending') {
        endings.add(st.id);
        if (st.rewardId) {
          if (declaredRewards.size > 0 && !declaredRewards.has(st.rewardId)) {
            throw new StoryGraphError('UnknownReward', `Undeclared reward '${st.rewardId}' in quest '${q.id}'`);
          }
          if (knownRewards && !knownRewards.has(st.rewardId)) {
            throw new StoryGraphError('UnknownReward', `Registry missing reward '${st.rewardId}' for quest '${q.id}'`);
          }
        }
      }
    }

    if (!stageMap.has(q.startStage) || endings.has(q.startStage)) {
      throw new StoryGraphError('InvalidStage', `Invalid start stage '${q.startStage}' in quest '${q.id}'`);
    }
    if (endings.size === 0) {
      throw new StoryGraphError('DeadEndStage', `Quest '${q.id}' has no ending stages`);
    }

    for (const st of stageMap.values()) {
      for (const nextId of st.nextStages ?? []) {
        if (!stageMap.has(nextId)) {
          throw new StoryGraphError(
            'DeadEndStage',
            `Stage '${st.id}' in quest '${q.id}' transitions to missing stage '${nextId}'`
          );
        }
      }
    }

    // Reachability from startStage
    const visited = new Set([q.startStage]);
    const queue = [q.startStage];
    while (queue.length > 0) {
      const cur = queue.shift();
      for (const nxt of stageMap.get(cur).nextStages ?? []) {
        if (!visited.has(nxt)) {
          visited.add(nxt);
          queue.push(nxt);
        }
      }
    }
    if (visited.size !== stageMap.size) {
      const missing = [...stageMap.keys()].filter((k) => !visited.has(k));
      throw new StoryGraphError(
        'UnreachableStage',
        `Quest '${q.id}' has unreachable stage(s): ${missing.join(', ')}`
      );
    }

    // Cycle check inside stage graph
    const perm = new Set();
    const temp = new Set();
    const dfsStage = (sid) => {
      if (perm.has(sid)) return;
      if (temp.has(sid)) {
        throw new StoryGraphError('StageCycle', `Stage cycle detected at '${sid}' in quest '${q.id}'`);
      }
      temp.add(sid);
      for (const nxt of stageMap.get(sid).nextStages ?? []) {
        dfsStage(nxt);
      }
      temp.delete(sid);
      perm.add(sid);
    };
    dfsStage(q.startStage);

    // Reverse reachability from endings (dead-end detection)
    const canReachEnding = new Set(endings);
    let expanded = true;
    while (expanded) {
      expanded = false;
      for (const st of stageMap.values()) {
        if (canReachEnding.has(st.id)) continue;
        if ((st.nextStages ?? []).some((nxt) => canReachEnding.has(nxt))) {
          canReachEnding.add(st.id);
          expanded = true;
        }
      }
    }
    if (canReachEnding.size !== stageMap.size) {
      const deadEnds = [...stageMap.keys()].filter((k) => !canReachEnding.has(k));
      throw new StoryGraphError(
        'DeadEndStage',
        `Quest '${q.id}' has dead-end stage(s) with no path to an ending: ${deadEnds.join(', ')}`
      );
    }

    // Collect hooks
    for (const out of collectQuestOutcomes(q)) {
      if (out.hook) {
        if (!producedHooks.has(out.hook)) producedHooks.set(out.hook, []);
        producedHooks.get(out.hook).push(q.id);
      }
    }
    if (q.afterHook) consumedHooks.add(q.afterHook);
  }

  // 6. Validate cross-quest prerequisites, endings, hooks, and topological order (no cycles)
  for (const q of topology.quests) {
    for (const prereqId of collectQuestPrereqIds(q)) {
      if (!questsById.has(prereqId)) {
        throw new StoryGraphError(
          'UnknownPrerequisite',
          `Quest '${q.id}' requires missing prerequisite quest '${prereqId}'`
        );
      }
    }
    for (const pe of q.prereqEndings ?? []) {
      const parent = questsById.get(pe.questId);
      const validEndings = new Set(collectQuestOutcomes(parent).map((o) => o.endingId));
      if (!validEndings.has(pe.endingId)) {
        throw new StoryGraphError(
          'UnknownEnding',
          `Quest '${q.id}' requires unknown ending '${pe.endingId}' of '${pe.questId}'`
        );
      }
    }
    if (q.timeLimit?.expiredFollowupHook && !consumedHooks.has(q.timeLimit.expiredFollowupHook)) {
      throw new StoryGraphError(
        'UnknownFollowupHook',
        `Quest '${q.id}' expiry hook '${q.timeLimit.expiredFollowupHook}' has no consumer`
      );
    }
  }

  // Kahn topological sort over prerequisite + hook edges
  const pending = new Set(topology.quests.map((q) => q.id));
  const seen = new Set();
  const emitted = new Set();
  const topoOrder = [];
  const depthByQuest = new Map();

  while (pending.size > 0) {
    const readyThisPass = [];
    for (const qid of [...pending].sort()) {
      const q = questsById.get(qid);
      if (q.afterHook && !emitted.has(q.afterHook)) continue;
      const prereqs = collectQuestPrereqIds(q);
      if (prereqs.some((pid) => !seen.has(pid))) continue;
      readyThisPass.push(qid);
    }
    if (readyThisPass.length === 0) {
      throw new StoryGraphError(
        'DependencyCycle',
        `Circular dependency or unsatisfied hook among quests: ${[...pending].sort().join(', ')}`
      );
    }
    for (const qid of readyThisPass) {
      pending.delete(qid);
      seen.add(qid);
      topoOrder.push(qid);
      const q = questsById.get(qid);
      let maxParentDepth = 0;
      for (const pid of collectQuestPrereqIds(q)) {
        maxParentDepth = Math.max(maxParentDepth, depthByQuest.get(pid) ?? 0);
      }
      if (q.afterHook && producedHooks.has(q.afterHook)) {
        for (const producerId of producedHooks.get(q.afterHook)) {
          if (depthByQuest.has(producerId)) {
            maxParentDepth = Math.max(maxParentDepth, depthByQuest.get(producerId));
          }
        }
      }
      depthByQuest.set(qid, maxParentDepth + 1);
      for (const out of collectQuestOutcomes(q)) {
        if (out.hook) emitted.add(out.hook);
      }
    }
  }

  const maxChainDepth = Math.max(0, ...depthByQuest.values());
  const hookEdges = [...producedHooks.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([hook, producers]) => ({
      hook,
      producers: [...new Set(producers)].sort(),
      consumers: topology.quests
        .filter((q) => q.afterHook === hook)
        .map((q) => q.id)
        .sort(),
    }));

  const compiledBody = {
    layers: [...STORY_LAYERS],
    questCount: topology.quests.length,
    seriesCount: seriesById.size,
    arcCount: arcsById.size,
    storylineCount: storylinesById.size,
    generatorTemplateCount: generatorsById.size,
    topoOrder,
    maxChainDepth,
    assetBindings,
    hookEdges,
    quests: Object.fromEntries(topoOrder.map((id) => [id, questsById.get(id)])),
  };

  return {
    ...compiledBody,
    contentDigest: sha256Hex(canonicalJson(compiledBody)),
  };
}

/**
 * Deterministic runtime mirroring `rust/seed_core/src/quest_graph.rs::QuestGraphRuntime::on_event`.
 */
export function createStoryRuntime(compiled) {
  const states = new Map();
  const outcomes = {};
  const emittedHooks = new Set();
  const claimedRewards = new Set();
  const claimedUniqueQuests = new Set();
  const factionRepDeltas = {};
  const priceDeltasBps = {};
  const unlockedFlags = new Set();
  const lastCompletedTick = new Map();
  const completionCounts = new Map();
  let trackedQuestId = null;

  function applyExpiry(quest, entry, tick) {
    entry.status = 'expired';
    const tl = quest.timeLimit;
    const hook = tl?.expiredFollowupHook ?? null;
    if (hook) emittedHooks.add(hook);
    if (tl?.expiredFactionId) {
      factionRepDeltas[tl.expiredFactionId] =
        (factionRepDeltas[tl.expiredFactionId] ?? 0) + (tl.expiredFactionDelta ?? 0);
    }
    if (tl?.expiredPriceDeltaBps) {
      priceDeltasBps[quest.id] = (priceDeltasBps[quest.id] ?? 0) + tl.expiredPriceDeltaBps;
    }
    if (tl?.expiredUnlockFlag) {
      unlockedFlags.add(tl.expiredUnlockFlag);
    }
    outcomes[quest.id] = {
      questId: quest.id,
      endingId: 'expired',
      completedTick: tick,
      hook,
    };
    if (trackedQuestId === quest.id) trackedQuestId = null;
    return {
      questId: quest.id,
      expiredAtTick: tick,
      followupHook: hook,
      unlockFlag: tl?.expiredUnlockFlag ?? null,
    };
  }

  function onEvent(evt) {
    const tick = evt.tick ?? 0;
    if (evt.kind === 'tick_clock') {
      const expired = [];
      for (const [qid, entry] of states.entries()) {
        if (entry.status !== 'active' && entry.status !== 'offered') continue;
        if (entry.deadlineTick !== null && tick >= entry.deadlineTick) {
          expired.push(applyExpiry(compiled.quests[qid], entry, tick));
        }
      }
      return { kind: 'clock_ticked', tick, expired };
    }

    if (evt.kind === 'untrack') {
      trackedQuestId = null;
      return { kind: 'untracked', trackedQuestId: null };
    }

    const quest = compiled.quests[evt.questId];
    if (!quest) {
      throw new StoryGraphError('QuestNotFound', `Unknown quest '${evt.questId}'`);
    }

    if (evt.kind === 'discover') {
      if (!DISCOVERY_TRIGGER_IDS.includes(evt.trigger)) {
        throw new StoryGraphError('InvalidDiscoveryPolicy', `Unknown discovery trigger '${evt.trigger}'`);
      }
      if (quest.scarceUnique && claimedUniqueQuests.has(quest.id)) {
        throw new StoryGraphError('AlreadyClaimed', `Unique quest '${quest.id}' was already claimed`);
      }
      const existing = states.get(quest.id);
      if (existing && (existing.status === 'lead' || existing.status === 'offered' || existing.status === 'active')) {
        throw new StoryGraphError('InvalidTransition', `Quest '${quest.id}' is already in state '${existing.status}'`);
      }
      if (existing && existing.status === 'declined') {
        if (existing.reofferAtTick === null || tick < existing.reofferAtTick) {
          throw new StoryGraphError('CooldownActive', `Quest '${quest.id}' cannot be reoffered yet`);
        }
      } else {
        const count = completionCounts.get(quest.id) ?? 0;
        if (count >= quest.allocationCap) {
          throw new StoryGraphError('AlreadyClaimed', `Quest '${quest.id}' reached allocation cap`);
        }
        const lastTick = lastCompletedTick.get(quest.id);
        if (lastTick !== undefined && tick < lastTick + quest.cooldownHours) {
          throw new StoryGraphError('CooldownActive', `Quest '${quest.id}' cooldown still active`);
        }
      }
      if (!isQuestReady(quest, outcomes, tick, emittedHooks)) {
        throw new StoryGraphError('PrerequisiteNotMet', `Prerequisites not met for quest '${quest.id}'`);
      }

      const initialStatus = quest.discovery.initialStatus;
      const deadlineTick =
        initialStatus === 'active' && quest.timeLimit?.durationHours
          ? tick + quest.timeLimit.durationHours
          : null;
      const entry = {
        questId: quest.id,
        status: initialStatus,
        stageId: quest.startStage,
        discoveredTick: tick,
        deadlineTick,
        reofferAtTick: null,
        trigger: evt.trigger,
        guidanceMode: quest.discovery.guidanceMode,
      };
      states.set(quest.id, entry);
      return {
        kind: 'discovered',
        questId: quest.id,
        status: initialStatus,
        trigger: evt.trigger,
        guidanceMode: entry.guidanceMode,
        deadlineTick,
      };
    }

    const entry = states.get(quest.id);
    if (!entry) {
      throw new StoryGraphError('InvalidTransition', `Quest '${quest.id}' has not been discovered`);
    }

    if (evt.kind === 'accept') {
      if (entry.status !== 'offered') {
        throw new StoryGraphError('InvalidTransition', `Cannot accept quest '${quest.id}' from '${entry.status}'`);
      }
      entry.status = 'active';
      entry.deadlineTick = quest.timeLimit?.durationHours ? tick + quest.timeLimit.durationHours : null;
      return { kind: 'accepted', questId: quest.id, status: 'active', deadlineTick: entry.deadlineTick };
    }

    if (evt.kind === 'promote_lead') {
      if (entry.status !== 'lead') {
        throw new StoryGraphError('InvalidTransition', `Cannot promote lead '${quest.id}' from '${entry.status}'`);
      }
      entry.status = 'active';
      entry.deadlineTick = quest.timeLimit?.durationHours ? tick + quest.timeLimit.durationHours : null;
      return { kind: 'promoted', questId: quest.id, status: 'active', deadlineTick: entry.deadlineTick };
    }

    if (evt.kind === 'decline') {
      if (!quest.discovery.canDecline || entry.status === 'active') {
        throw new StoryGraphError('CannotDeclineAutomatic', `Quest '${quest.id}' cannot be declined`);
      }
      if (entry.status !== 'offered' && entry.status !== 'lead') {
        throw new StoryGraphError('InvalidTransition', `Cannot decline quest '${quest.id}' from '${entry.status}'`);
      }
      entry.status = 'declined';
      entry.reofferAtTick = quest.discovery.reofferHours ? tick + quest.discovery.reofferHours : null;
      if (entry.reofferAtTick === null) {
        outcomes[quest.id] = { questId: quest.id, endingId: 'declined', completedTick: tick, hook: null };
      }
      return { kind: 'declined', questId: quest.id, reofferAtTick: entry.reofferAtTick };
    }

    if (evt.kind === 'track') {
      if (entry.status !== 'active') {
        throw new StoryGraphError('NotTrackedCandidate', `Only active quests can be tracked ('${quest.id}')`);
      }
      trackedQuestId = quest.id;
      return { kind: 'tracked', questId: quest.id, trackedQuestId };
    }

    if (evt.kind === 'advance_objective') {
      if (entry.status !== 'active') {
        throw new StoryGraphError('InvalidTransition', `Quest '${quest.id}' is not active`);
      }
      if (entry.deadlineTick !== null && tick >= entry.deadlineTick) {
        applyExpiry(quest, entry, tick);
        throw new StoryGraphError(
          'DeadlineExpired',
          `Quest '${quest.id}' expired at deadline tick ${entry.deadlineTick} (event tick ${tick})`
        );
      }
      const curStage = quest.stages.find((s) => s.id === entry.stageId);
      if (!curStage || !curStage.nextStages.includes(evt.nextStageId)) {
        throw new StoryGraphError(
          'InvalidTransition',
          `Invalid stage transition '${entry.stageId}' -> '${evt.nextStageId}' in '${quest.id}'`
        );
      }
      entry.stageId = evt.nextStageId;
      return { kind: 'stage_advanced', questId: quest.id, stageId: entry.stageId };
    }

    if (evt.kind === 'complete_ending') {
      if (entry.status !== 'active') {
        throw new StoryGraphError('InvalidTransition', `Quest '${quest.id}' is not active`);
      }
      if (entry.deadlineTick !== null && tick >= entry.deadlineTick) {
        applyExpiry(quest, entry, tick);
        throw new StoryGraphError(
          'DeadlineExpired',
          `Quest '${quest.id}' expired on deadline tick ${entry.deadlineTick} (event tick ${tick})`
        );
      }
      const curStage = quest.stages.find((s) => s.id === entry.stageId);
      const endingStage = quest.stages.find((s) => s.id === evt.endingId && s.kind === 'ending');
      if (!endingStage) {
        throw new StoryGraphError('InvalidTransition', `Unknown ending '${evt.endingId}' in quest '${quest.id}'`);
      }
      if (entry.stageId !== evt.endingId && !curStage?.nextStages.includes(evt.endingId)) {
        throw new StoryGraphError(
          'InvalidTransition',
          `Ending '${evt.endingId}' not reachable from current stage '${entry.stageId}'`
        );
      }
      if (endingStage.rewardId && claimedRewards.has(endingStage.rewardId)) {
        throw new StoryGraphError(
          'DuplicateRewardClaim',
          `Reward '${endingStage.rewardId}' has already been claimed`
        );
      }

      entry.stageId = endingStage.id;
      entry.status = 'completed';
      if (endingStage.rewardId) claimedRewards.add(endingStage.rewardId);
      if (quest.scarceUnique) claimedUniqueQuests.add(quest.id);
      if (endingStage.spawnFollowupHook) emittedHooks.add(endingStage.spawnFollowupHook);
      if (endingStage.factionId) {
        factionRepDeltas[endingStage.factionId] =
          (factionRepDeltas[endingStage.factionId] ?? 0) + (endingStage.factionDelta ?? 0);
      }
      if (endingStage.unlockFlag) unlockedFlags.add(endingStage.unlockFlag);

      lastCompletedTick.set(quest.id, tick);
      completionCounts.set(quest.id, (completionCounts.get(quest.id) ?? 0) + 1);
      outcomes[quest.id] = {
        questId: quest.id,
        endingId: endingStage.id,
        completedTick: tick,
        hook: endingStage.spawnFollowupHook ?? null,
      };
      if (trackedQuestId === quest.id) trackedQuestId = null;

      return {
        kind: 'completed',
        questId: quest.id,
        endingId: endingStage.id,
        rewardId: endingStage.rewardId ?? null,
        followupHook: endingStage.spawnFollowupHook ?? null,
      };
    }

    if (evt.kind === 'claim_reward') {
      if (claimedRewards.has(evt.rewardId)) {
        throw new StoryGraphError('DuplicateRewardClaim', `Reward '${evt.rewardId}' has already been claimed`);
      }
      if (!quest.declaredRewards.includes(evt.rewardId)) {
        throw new StoryGraphError('UnknownReward', `Reward '${evt.rewardId}' not declared on quest '${quest.id}'`);
      }
      claimedRewards.add(evt.rewardId);
      return { kind: 'reward_claimed', questId: quest.id, rewardId: evt.rewardId };
    }

    throw new StoryGraphError('InvalidEvent', `Unsupported quest event kind '${evt.kind}'`);
  }

  return {
    onEvent,
    getState: () => ({
      trackedQuestId,
      emittedHooks: [...emittedHooks].sort(),
      claimedRewards: [...claimedRewards].sort(),
      claimedUniqueQuests: [...claimedUniqueQuests].sort(),
      unlockedFlags: [...unlockedFlags].sort(),
      factionRepDeltas: { ...factionRepDeltas },
      priceDeltasBps: { ...priceDeltasBps },
      outcomes: { ...outcomes },
    }),
  };
}
