import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as THREE from 'three';

import { registerQuestPacks } from '../src/content/quest_packs/index.js';
import { validateBlueprint } from '../src/domain/quests/seed/SeedQuestSchema.js';
import { validateVoice, publicCopy } from '../src/domain/quests/seed/QuestVoice.js';
import { seedRewardCatalog } from '../src/domain/quests/seed/SeedRewards.js';
import { evaluateTrigger } from '../src/domain/quests/seed/UniqueScenarioEvaluator.js';
import { WorldSeedQuestDirector } from '../src/domain/quests/seed/WorldSeedQuestDirector.js';
import { QuestWorldBinder } from '../src/domain/quests/seed/QuestWorldBinder.js';
import { createPassportId, createWorldId } from '../src/core/IdentityIds.js';
import { QuestService } from '../src/domain/quests/QuestService.js';
import { WorldRarityBudgetManager } from '../src/domain/encounters/WorldRarityBudgetManager.js';
import { RewardGrantService, ensurePassportRewardSlices } from '../src/domain/rewards/index.js';
import { InteractiveNpcDialogueDirector } from '../src/systems/InteractiveNpcDialogueDirector.js';
import { PackWorldHydrator } from '../src/world/PackWorldHydrator.js';
import { scanSourceForCopyAndIp } from '../scripts/engineering/check-copy-and-ip.mjs';
import { auditTextHygiene } from '../scripts/engineering/check-astra-standards.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const QUEST_PACKS_DIR = path.resolve(__dirname, '../src/content/quest_packs');

const PACK_FILES = readdirSync(QUEST_PACKS_DIR)
  .filter((name) => /^seed_.*_pack(0[1-9]|1[01])\.js$/.test(name))
  .sort();

const LOADED_ENTRIES = await Promise.all(
  PACK_FILES.map(async (file) => ({
    file,
    relPath: `src/content/quest_packs/${file}`,
    raw: readFileSync(path.join(QUEST_PACKS_DIR, file), 'utf8'),
    pack: (await import(new URL(`../src/content/quest_packs/${file}`, import.meta.url))).default,
  }))
);

const STARTER_ENTRY = LOADED_ENTRIES.find((e) => e.file === 'seed_unique_scenarios_pack01.js');
const Q1_ENTRIES = LOADED_ENTRIES.filter((e) => e.file !== 'seed_unique_scenarios_pack01.js');
const Q1_QUESTS = Q1_ENTRIES.flatMap((e) => e.pack.quests);
const FOLLOWUP_ENTRY = Q1_ENTRIES.find((e) => e.file === 'seed_followup_echoes_pack11.js');

const BOOSTED_RARITY = Object.freeze({
  allocationMultiplier: 1000,
  triggerMultiplier: 1000,
});

function createHarness(blueprints, seedTag) {
  const worldSeed = `q1_suite_${seedTag}`;
  const worldId = createWorldId({ deterministicSeed: worldSeed });
  const passportId = createPassportId({ deterministicSeed: `actor_${seedTag}` });
  const passport = ensurePassportRewardSlices(
    { passportId, version: 1, identity: { name: '罗兰' } },
    passportId
  );
  const rewards = new RewardGrantService({
    defaultWorldId: worldId,
    defaultWorldSeed: worldSeed,
    rewardCatalog: seedRewardCatalog,
  });
  rewards.registerPassport(passport);
  const budget = new WorldRarityBudgetManager({ worldId, worldSeed });
  const quests = new QuestService();
  const entities = new Set();
  const notifications = [];
  const binder = new QuestWorldBinder({
    quests,
    rewards,
    budget,
    passportId,
    npcs: new InteractiveNpcDialogueDirector(),
    sample: (x, z) => 4.2 + 0.05 * x + 0.04 * z,
    anchor: () => ({ x: 2, z: 2 }),
    spawn: (entity) => {
      entities.add(entity);
      return () => entities.delete(entity);
    },
    notify: (note) => notifications.push(note),
  });
  const director = new WorldSeedQuestDirector({
    worldSeed,
    blueprints,
    binder,
    rarityConfig: BOOSTED_RARITY,
  });
  return { worldSeed, worldId, passportId, passport, rewards, budget, quests, entities, notifications, binder, director };
}

function buildTriggerContext(q) {
  const t = q.triggerSpec;
  const regionId = t.regions[0] || 'wilderness';
  const biome = t.biomes[0] || (regionId === 'hub_grand_freeport' ? 'ocean_coast' : 'forest');
  const weather = t.weather[0] || 'clear';
  const timeOfDay = t.timeOfDay[0] || 'day';
  const worldState = { lowTide: 1 };
  for (const pred of t.worldStatePredicates) {
    if (pred.op === 'gte') worldState[pred.key] = pred.value + 1;
    else if (pred.op === 'lte') worldState[pred.key] = pred.value - 1;
    else worldState[pred.key] = pred.value;
  }
  const startStage = q.stages.find((s) => s.id === q.start);
  const startScene = q.scenes.find((sc) => sc.id === startStage.scene);
  const privateWorld =
    ['private_trail', 'glade'].includes(startScene.anchor) ||
    Boolean(startStage.requires?.includes('privateWorld'));

  return {
    regionId,
    biome,
    weather,
    timeOfDay,
    privateWorld,
    recentBehaviors: [...t.behavioralHooks],
    itemTags: t.itemTag ? [t.itemTag] : [],
    playerProfile: { hiddenLuck: 0.98 },
    hour: 12,
    waterY: 3.8,
    position: { x: 2, z: 2, y: 4.5 },
    worldState,
    skills: {},
    items: {},
  };
}

function adaptContextForStep(q, stageId, baseCtx, choice, mode) {
  const stage = q.stages.find((s) => s.id === stageId);
  if (!stage || stage.kind === 'ending') return baseCtx;
  const scene = q.scenes.find((sc) => sc.id === stage.scene);
  const dialogue = q.dialogues.find((d) => d.id === stage.dialogue);
  const speaker = q.cast.find((a) => a.id === dialogue.speaker);
  const requires = stage.requires || [];
  const isPrivate =
    ['private_trail', 'glade'].includes(scene.anchor) || requires.includes('privateWorld');

  let timeOfDay = baseCtx.timeOfDay;
  if (requires.includes('night')) {
    timeOfDay = 'night';
  } else if (speaker.schedule.length > 0 && !speaker.schedule.includes(timeOfDay)) {
    timeOfDay = speaker.schedule[0];
  }

  const worldState = { ...baseCtx.worldState };
  if (requires.includes('lowTide')) {
    worldState.lowTide = 1;
  }

  const skills = {};
  const items = {};
  if (choice?.check) {
    if (mode === 'pass') {
      if (choice.check.type === 'skill') skills[choice.check.key] = choice.check.value + 3;
      if (choice.check.type === 'item') items[choice.check.key] = choice.check.value + 1;
    } else {
      if (choice.check.type === 'skill') skills[choice.check.key] = choice.check.value - 1;
      if (choice.check.type === 'item') items[choice.check.key] = choice.check.value - 1;
    }
  }

  return {
    ...baseCtx,
    regionId: isPrivate ? 'wilderness' : baseCtx.regionId,
    privateWorld: isPrivate,
    timeOfDay,
    worldState,
    skills,
    items,
  };
}

function enumerateQuestPaths(q) {
  const stageMap = new Map(q.stages.map((s) => [s.id, s]));
  const dialogueMap = new Map(q.dialogues.map((d) => [d.id, d]));
  const endingPaths = new Map();
  const failEdgePaths = new Map();

  function dfs(stageId, prefix) {
    const stage = stageMap.get(stageId);
    if (stage.kind === 'ending') {
      if (!endingPaths.has(stageId)) endingPaths.set(stageId, prefix);
      for (const step of prefix) {
        if (step.mode === 'fail') {
          const edgeKey = `${step.stageId}:${step.choiceId}`;
          if (!failEdgePaths.has(edgeKey)) failEdgePaths.set(edgeKey, { endingId: stageId, steps: prefix });
        }
      }
      return;
    }
    const dialogue = dialogueMap.get(stage.dialogue);
    for (const choice of dialogue.choices) {
      dfs(choice.to, [...prefix, { stageId, choiceId: choice.id, choice, mode: 'pass', nextId: choice.to }]);
      if (choice.check) {
        dfs(choice.failTo, [...prefix, { stageId, choiceId: choice.id, choice, mode: 'fail', nextId: choice.failTo }]);
      }
    }
  }

  dfs(q.start, []);
  return { endingPaths, failEdgePaths };
}

function executeQuestSteps(q, steps, runLabel) {
  const h = createHarness([q], runLabel);
  if (q.triggerSpec.afterHook) {
    h.binder.aftermath.hooks.push(q.triggerSpec.afterHook);
  }
  const baseCtx = buildTriggerContext(q);
  const startRes = h.director.tick(baseCtx);
  assert.ok(startRes?.ok, `Activation failed for ${q.id} (${runLabel})`);

  let lastResult = startRes;
  for (const step of steps) {
    const stepCtx = adaptContextForStep(q, step.stageId, baseCtx, step.choice, step.mode);
    if (!h.entities.size) {
      const syncRes = h.binder.sync(stepCtx);
      assert.ok(syncRes?.ok && !syncRes.waiting, `Sync stalled at ${q.id}.${step.stageId}`);
    }
    const view = h.binder.open(stepCtx);
    assert.ok(view, `Dialogue failed to open at ${q.id}.${step.stageId}`);
    assert.ok(
      view.choices.some((c) => c.choiceId === step.choiceId),
      `Choice ${step.choiceId} missing at ${q.id}.${step.stageId}`
    );
    lastResult = h.binder.choose(step.choiceId, stepCtx);
    assert.ok(lastResult?.ok, `Choice ${step.choiceId} failed at ${q.id}.${step.stageId}`);

    if (lastResult.waiting) {
      const resumeCtx = adaptContextForStep(q, step.nextId, baseCtx, null, 'pass');
      const resumed = h.binder.sync(resumeCtx);
      assert.ok(resumed?.ok, `Resume failed at ${q.id}.${step.nextId}`);
      lastResult = resumed;
    }
  }

  return { harness: h, baseCtx, lastResult };
}

test('Q1 registry admits all 11 packs (43 quests) with global uniqueness and topological hook closure', () => {
  assert.ok(STARTER_ENTRY, 'Starter pack01 must exist');
  assert.equal(LOADED_ENTRIES.length, 11, 'Expected 11 total quest packs');
  assert.equal(Q1_ENTRIES.length, 10, 'Expected 10 new Round Q1 quest packs');

  const allQuests = registerQuestPacks(LOADED_ENTRIES.map((e) => e.pack));
  assert.equal(allQuests.length, 43, 'Expected 4 starter + 39 Q1 quests = 43 total');
  assert.equal(Q1_QUESTS.length, 39, 'Expected 39 new quests in Round Q1');

  const packIds = new Set();
  const questIds = new Set();
  const questTitles = new Set();
  const spokenLines = new Set();

  for (const { pack } of LOADED_ENTRIES) {
    assert.ok(!packIds.has(pack.id), `Duplicate pack.id ${pack.id}`);
    packIds.add(pack.id);
    for (const q of pack.quests) {
      assert.equal(q.voiceVersion, pack === STARTER_ENTRY.pack ? 3 : 2, q.id);
      validateBlueprint(q);
      validateVoice(q, seedRewardCatalog);

      assert.ok(!questIds.has(q.id), `Duplicate quest.id ${q.id}`);
      questIds.add(q.id);

      assert.ok(!questTitles.has(q.title), `Duplicate quest.title ${q.title}`);
      questTitles.add(q.title);

      for (const d of q.dialogues) {
        assert.ok(!spokenLines.has(d.text), `Duplicate spoken line in ${q.id}.${d.id}`);
        spokenLines.add(d.text);
      }
    }
  }

  const starterHooks = new Set(
    STARTER_ENTRY.pack.quests.flatMap((q) =>
      q.stages.map((s) => s.aftermath?.spawnFollowupHook).filter(Boolean)
    )
  );
  assert.deepEqual(
    [...starterHooks].sort(),
    ['families_paid', 'half_watch', 'open_workshop', 'winter_tracks']
  );

  const consumedHooks = new Set(
    FOLLOWUP_ENTRY.pack.quests.map((q) => q.triggerSpec.afterHook).filter(Boolean)
  );
  assert.deepEqual(
    [...consumedHooks].sort(),
    ['families_paid', 'half_watch', 'open_workshop', 'winter_tracks']
  );
});

test('v2.2 prose, title diversity, non-Eastern wuxia ban, and strict hygiene hold across all Q1 files', () => {
  const nonEasternWuxiaBan = [
    '客官', '掌柜', '劳驾', '半更', '拜堂', '喜服', '舞狮', '戏班子',
    '师娘', '拜年', '茶摊', '松针茶', '凉茶', '县官', '公差', '账房',
    '咱俩', '老夫', '姑娘', '小二', '银子', '铜板', '大侠', '江湖',
  ];
  const easternGuestAllowlist = new Set(['ag_east_sea_celadon_crack']);

  let modifierNounTitles = 0;
  for (const q of Q1_QUESTS) {
    if (/^.+的.+$/.test(q.title)) modifierNounTitles += 1;
    const serialized = JSON.stringify(q);
    publicCopy(q.title);

    if (!easternGuestAllowlist.has(q.id)) {
      for (const word of nonEasternWuxiaBan) {
        assert.ok(!serialized.includes(word), `Forbidden wuxia term "${word}" in ${q.id}`);
      }
    }
  }

  // Ensure strong title structural variety (vast majority avoid repetitive "XX的YY" templates)
  assert.ok(
    modifierNounTitles <= 10,
    `Too many "XX的YY" titles (${modifierNounTitles}/39); expected diverse title forms`
  );

  // Audit all 10 new quest pack files plus this test file itself with both strict scanners
  const thisTestRaw = readFileSync(__filename, 'utf8');
  const auditTargets = [
    ...Q1_ENTRIES.map((e) => ({ relPath: e.relPath, raw: e.raw })),
    { relPath: 'tests/seed-quest-packs-q1.test.js', raw: thisTestRaw },
  ];
  for (const target of auditTargets) {
    const copyIssues = scanSourceForCopyAndIp(target.raw, target.relPath);
    assert.deepEqual(copyIssues, [], `Copy/IP issues in ${target.relPath}`);
    const hygieneIssues = auditTextHygiene(target.raw, target.relPath);
    assert.deepEqual(hygieneIssues, [], `Astra hygiene issues in ${target.relPath}`);
  }
});

test('all 39 Q1 quests walk every ending (117/117) and every failTo detour with real reward grants', () => {
  let walkedEndings = 0;
  let walkedFailEdges = 0;

  for (const q of Q1_QUESTS) {
    const endings = q.stages.filter((s) => s.kind === 'ending');
    const expectedFailEdges = q.dialogues.flatMap((d) =>
      d.choices.filter((c) => c.check).map((c) => `${d.id}:${c.id}`)
    );
    const { endingPaths, failEdgePaths } = enumerateQuestPaths(q);

    assert.equal(
      endingPaths.size,
      endings.length,
      `Unreachable ending in ${q.id}: expected ${endings.length}, got ${endingPaths.size}`
    );
    assert.equal(
      failEdgePaths.size,
      expectedFailEdges.length,
      `Unreachable failTo branch in ${q.id}`
    );

    const coveredFailEdges = new Set();

    for (const endingStage of endings) {
      const steps = endingPaths.get(endingStage.id);
      for (const s of steps) {
        if (s.mode === 'fail') coveredFailEdges.add(`${s.stageId}:${s.choiceId}`);
      }
      const { harness, baseCtx, lastResult } = executeQuestSteps(
        q,
        steps,
        `${q.id}_end_${endingStage.id}`
      );
      assert.equal(lastResult.ending, endingStage.id);
      assert.equal(lastResult.reactionZh, endingStage.reactionZh);
      assert.equal(lastResult.text, endingStage.text);
      assert.ok(lastResult.grant?.ok, `Reward grant failed on ${q.id}.${endingStage.id}`);
      assert.equal(harness.entities.size, 0, `Entities leaked after ${q.id}.${endingStage.id}`);
      assert.equal(
        harness.quests.getQuestState(`${q.id}_0`)?.status,
        'COMPLETED',
        `Quest state not COMPLETED for ${q.id}.${endingStage.id}`
      );

      const expectedFlag = endingStage.aftermath.unlockFlag;
      assert.equal(harness.quests.getWorldFlags()[expectedFlag], true);

      const priceDelta = endingStage.aftermath.tradePriceDelta ?? 0;
      assert.ok(Math.abs(priceDelta) <= 0.25, `tradePriceDelta out of bounds on ${q.id}.${endingStage.id}`);
      const recordedPrice = harness.binder.aftermath.prices[baseCtx.regionId] || 0;
      assert.ok(Math.abs(recordedPrice - priceDelta) < 1e-9);

      if (endingStage.aftermath.spawnFollowupHook) {
        assert.ok(harness.binder.aftermath.hooks.includes(endingStage.aftermath.spawnFollowupHook));
      }
      walkedEndings += 1;
    }

    for (const edgeKey of expectedFailEdges) {
      if (coveredFailEdges.has(edgeKey)) {
        walkedFailEdges += 1;
        continue;
      }
      const { endingId, steps } = failEdgePaths.get(edgeKey);
      const { harness, lastResult } = executeQuestSteps(
        q,
        steps,
        `${q.id}_fail_${edgeKey.replace(':', '_')}`
      );
      assert.equal(lastResult.ending, endingId);
      assert.ok(lastResult.grant?.ok);
      assert.equal(harness.entities.size, 0);
      walkedFailEdges += 1;
    }
  }

  assert.equal(walkedEndings, 117, 'Must walk all 117 endings across the 39 new quests');
  assert.ok(walkedFailEdges >= 55, `Expected all failTo edges covered, walked ${walkedFailEdges}`);
});

test('lowTide, privateWorld cross-region, scarce world-unique locks, save/restore, and afterHook gates hold', () => {
  // 1. lowTide suspend & resume on fp_fog_bell_halfbeat
  const fogBell = Q1_QUESTS.find((q) => q.id === 'fp_fog_bell_halfbeat');
  assert.ok(fogBell);
  const { endingPaths: fogPaths } = enumerateQuestPaths(fogBell);
  const fogSteps = [...fogPaths.values()].find((steps) =>
    steps.some((st) => fogBell.stages.find((s) => s.id === st.nextId)?.requires?.includes('lowTide'))
  );
  assert.ok(fogSteps);
  const hFog = createHarness([fogBell], 'low_tide_gate');
  const fogBase = buildTriggerContext(fogBell);
  assert.ok(hFog.director.tick(fogBase)?.ok);

  let reachedLowTideWait = false;
  for (const step of fogSteps) {
    const curStage = fogBell.stages.find((s) => s.id === step.stageId);
    const nextStage = fogBell.stages.find((s) => s.id === step.nextId);
    const enteringLowTide =
      !curStage?.requires?.includes('lowTide') && Boolean(nextStage?.requires?.includes('lowTide'));
    const stepCtx = adaptContextForStep(fogBell, step.stageId, fogBase, step.choice, step.mode);
    if (enteringLowTide) stepCtx.worldState = { ...stepCtx.worldState, lowTide: 0 };

    hFog.binder.sync(stepCtx);
    const view = hFog.binder.open(stepCtx);
    assert.ok(view);
    const res = hFog.binder.choose(step.choiceId, stepCtx);
    assert.ok(res.ok);
    if (enteringLowTide) {
      assert.equal(res.waiting, true, 'Expected stage requiring lowTide to wait during high tide');
      assert.equal(hFog.entities.size, 0, 'Entities must despawn while waiting for lowTide');
      assert.equal(hFog.binder.open(stepCtx), null);
      const lowTideCtx = { ...stepCtx, worldState: { ...stepCtx.worldState, lowTide: 1 } };
      const resumed = hFog.director.tick(lowTideCtx);
      assert.ok(resumed?.ok && !resumed.waiting);
      assert.ok(hFog.entities.size > 0);
      reachedLowTideWait = true;
    }
  }
  assert.equal(reachedLowTideWait, true);
  assert.ok(hFog.budget.hasClaimedWorldUnique('scenario_fp_fog_bell_halfbeat'));

  // 2. Cross-region auction -> privateWorld transition on ag_lute_hummed_at_bid
  const luteQuest = Q1_QUESTS.find((q) => q.id === 'ag_lute_hummed_at_bid');
  assert.ok(luteQuest);
  const { endingPaths: lutePaths } = enumerateQuestPaths(luteQuest);
  const luteSteps = [...lutePaths.values()].find((steps) =>
    steps.some((st) => {
      const targetStage = luteQuest.stages.find((s) => s.id === st.nextId);
      const sc = luteQuest.scenes.find((v) => v.id === targetStage?.scene);
      return sc && ['private_trail', 'glade'].includes(sc.anchor);
    })
  );
  assert.ok(luteSteps, 'Expected cross-region path through private_trail in ag_lute_hummed_at_bid');

  const hLute = createHarness([luteQuest], 'cross_region_lute');
  const luteBase = buildTriggerContext(luteQuest);
  assert.ok(hLute.director.tick(luteBase)?.ok);

  let crossedToPrivate = false;
  for (const step of luteSteps) {
    const nextStage = luteQuest.stages.find((s) => s.id === step.nextId);
    const nextScene = luteQuest.scenes.find((v) => v.id === nextStage?.scene);
    const nextIsPrivate = Boolean(nextScene && ['private_trail', 'glade'].includes(nextScene.anchor));
    const curStage = luteQuest.stages.find((s) => s.id === step.stageId);
    const curScene = luteQuest.scenes.find((v) => v.id === curStage?.scene);
    const curIsPrivate = Boolean(curScene && ['private_trail', 'glade'].includes(curScene.anchor));

    const stepCtx = adaptContextForStep(luteQuest, step.stageId, luteBase, step.choice, step.mode);
    hLute.binder.sync(stepCtx);
    assert.ok(hLute.binder.open(stepCtx));

    if (!curIsPrivate && nextIsPrivate) {
      // Choosing while still in public hub_grand_freeport must pause into waiting state
      const paused = hLute.binder.choose(step.choiceId, {
        ...stepCtx,
        regionId: 'hub_grand_freeport',
        privateWorld: false,
      });
      assert.equal(paused.ok, true);
      assert.equal(paused.waiting, true);
      assert.equal(hLute.entities.size, 0);

      // Entering private wilderness resumes cleanly
      const wildCtx = adaptContextForStep(luteQuest, step.nextId, luteBase, null, 'pass');
      const resumed = hLute.director.tick(wildCtx);
      assert.ok(resumed?.ok && !resumed.waiting);
      assert.ok(hLute.entities.size > 0);
      crossedToPrivate = true;
    } else {
      const res = hLute.binder.choose(step.choiceId, stepCtx);
      assert.ok(res.ok);
    }
  }
  assert.equal(crossedToPrivate, true);

  // 3. Save/restore idempotency & no duplicate settlement on unique_scenario
  const uniqueQuest = Q1_QUESTS.find((q) => q.id === 'wb_moss_antler_crown');
  const uniqueSteps = [...enumerateQuestPaths(uniqueQuest).endingPaths.values()][0];
  const { harness: hUnique, baseCtx: uniqueCtx } = executeQuestSteps(uniqueQuest, uniqueSteps, 'unique_reload');
  assert.ok(hUnique.budget.hasClaimedWorldUnique('scenario_wb_moss_antler_crown'));
  const receiptsBefore = hUnique.rewards.serialize().receipts.length;
  assert.equal(receiptsBefore, 1);

  const snapshot = JSON.parse(
    JSON.stringify({
      director: hUnique.director.serialize(),
      quests: hUnique.quests.serialize(),
    })
  );
  const hRestored = createHarness([uniqueQuest], 'unique_reload');
  hRestored.quests.restore(snapshot.quests);
  hRestored.director.restore(snapshot.director, uniqueCtx);
  assert.ok(hRestored.budget.hasClaimedWorldUnique('scenario_wb_moss_antler_crown'));
  assert.equal(hRestored.director.tick({ ...uniqueCtx, hour: 60 }), null);
  assert.equal(hRestored.director.tick({ ...uniqueCtx, hour: 96 }), null);
  assert.deepEqual(hRestored.binder.aftermath, hUnique.binder.aftermath);

  // 4. Follow-up pack11 strict afterHook gating
  for (const fq of FOLLOWUP_ENTRY.pack.quests) {
    const fCtx = buildTriggerContext(fq);
    assert.equal(
      evaluateTrigger(fq, fCtx, BOOSTED_RARITY),
      0,
      `Follow-up ${fq.id} must evaluate to 0 without ${fq.triggerSpec.afterHook}`
    );
    const hFollow = createHarness([fq], `gate_${fq.id}`);
    assert.equal(hFollow.director.tick(fCtx), null);

    hFollow.binder.aftermath.hooks.push(fq.triggerSpec.afterHook);
    const unlockedProb = evaluateTrigger(
      fq,
      { ...fCtx, followupHooks: hFollow.binder.aftermath.hooks },
      BOOSTED_RARITY
    );
    assert.ok(unlockedProb > 0, `Follow-up ${fq.id} must unlock after ${fq.triggerSpec.afterHook}`);
    const activated = hFollow.director.tick({ ...fCtx, hour: fCtx.hour + 2 });
    assert.ok(activated?.ok, `Follow-up ${fq.id} failed to activate with hook`);
    hFollow.binder.clear();
  }
});

test('PackWorldHydrator loads and clones every 3D micro-voxel asset across all 10 Q1 quest packs', async () => {
  const hydrator = new PackWorldHydrator();
  const assetRefs = new Map();
  for (const q of Q1_QUESTS) {
    for (const c of q.cast) {
      assetRefs.set(`${c.packId}::${c.assetId}`, { packId: c.packId, assetId: c.assetId, questId: q.id });
    }
    for (const sc of q.scenes) {
      for (const prop of sc.props) {
        assetRefs.set(`${prop.packId}::${prop.assetId}`, {
          packId: prop.packId,
          assetId: prop.assetId,
          questId: q.id,
        });
      }
    }
  }

  try {
    const uniquePacks = [...new Set([...assetRefs.values()].map((r) => r.packId))];
    await hydrator.preloadPacks(uniquePacks);

    for (const ref of assetRefs.values()) {
      const mesh = hydrator.cloneLoadedAsset(ref.packId, ref.assetId);
      assert.ok(mesh, `Failed to clone ${ref.packId}/${ref.assetId} (${ref.questId})`);
      assert.ok(
        mesh.userData?.vertexCount > 0,
        `Zero vertexCount on ${ref.packId}/${ref.assetId} (${ref.questId})`
      );
      const box = new THREE.Box3().setFromObject(mesh);
      assert.ok(
        Number.isFinite(box.min.x) &&
          Number.isFinite(box.min.y) &&
          Number.isFinite(box.min.z) &&
          box.max.x > box.min.x &&
          box.max.y > box.min.y &&
          box.max.z > box.min.z,
        `Invalid bounding box on ${ref.packId}/${ref.assetId}`
      );
    }
  } finally {
    await hydrator.dispose();
  }
});
