#!/usr/bin/env node
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { isDeepStrictEqual, parseArgs } from 'node:util';
import { buildWorldCoverageReport } from './check-world-coverage.mjs';
import { canonicalJson, sha256Hex } from '../export/lib/story-graph.mjs';
import { seedRewardCatalog } from '../../src/domain/quests/seed/SeedRewards.js';
import { validateTopology } from '../../src/domain/quests/seed/QuestTopology.js';
import { professionCatalog } from '../../src/domain/professions/ProfessionCatalog.js';

const root = fileURLToPath(new URL('../../', import.meta.url));
const manifestPath = 'data/delivery/content_manifest.v1.json';
const atlasFile = 'godot/data/world_atlas_v1.json';
const atlasRust = 'rust/seed_core/src/world_atlas.rs';
const settlements = 'rust/seed_core/src/settlements/';
const landforms = 'rust/seed_core/src/world_gen/landforms/';
const landformFile = 'data/worldgen/landforms/catalog.v1.json';
const questDir = 'src/content/quest_packs/';
const questPacksExportFile = 'godot/data/quest_packs_v1.json';
const questPacksExporter = 'scripts/export/export-quest-packs.mjs';
const questPacksDesktopE2e = 'godot/tests/v5_gameplay/headless_m4_05b_authored_quest_packs_e2e.gd';
const legacyNpcQuestsFile = 'godot/data/legacy_npc_quests_v1.json';
const legacyNpcDesktopE2e = 'godot/tests/v5_gameplay/headless_m4_05c_legacy_npc_quests_e2e.gd';
const worldRefsFile = 'src/content/world_registry/40_local/quests.json';
const questTypes = 'rust/seed_core/src/quest.rs';
const questGraph = 'rust/seed_core/src/quest_graph.rs';
const campaign = 'rust/seed_gdext/src/world_director_node.rs';
const combatTactics = 'rust/seed_core/src/combat_tactics.rs';
const encounter = 'rust/seed_core/src/encounter.rs';
const combatLoop = 'godot/scripts/seed_combat_ecology_loop.gd';
const stationFile = 'godot/scripts/seed_station_craft_economy.gd';
const trophyFile = 'godot/data/trophy_catalog_v1.json';
const registryFile = 'godot/data/full_catalog_registry.json';
const tagFile = 'data/asset_standards/world_tag_reviews.v1.json';
const wardrobeIndex = 'godot/data/wardrobe_index_v1.json';
const wardrobeRuntime = 'godot/data/wardrobe_runtime_v1.json';
const clothFile = 'godot/scripts/wardrobe_motion/cloth_motion_verdicts_v1.json';
const polishFile = 'data/asset_standards/deep_polish_waves_v1.json';
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const json = file => JSON.parse(read(file));
const sorted = values => [...new Set(values)].sort();
const snake = value => value.replace(/[A-Z]/g, (letter, index) =>
  (index > 0 ? '_' : '') + letter.toLowerCase());
const evidence = (sourceFile, testRef) => ({ sourceFile, testRef });
const find = (text, pattern) => [...text.matchAll(pattern)].map(match => match[1]);
const strings = text => find(text, /"([^"\\]*(?:\\.[^"\\]*)*)"/g);
const ids = rows => rows.map(row => row.id);
const countsBy = (rows, key) => Object.fromEntries(sorted(rows.map(key)).map(id =>
  [id, rows.filter(row => key(row) === id).length]));

function index(rows, key, label) {
  const result = new Map();
  for (const row of rows) {
    const id = key(row);
    assert(typeof id === 'string' && id && !result.has(id), `${label}: invalid or duplicate ID ${id}`);
    result.set(id, row);
  }
  return result;
}

function sameIds(actual, expected, label) {
  assert.equal(new Set(actual).size, actual.length, `${label}: duplicate IDs`);
  assert.deepEqual([...actual].sort(), [...expected].sort(), label);
}

// These readers target the literal records in the Rust catalogs. Format changes
// that cease to expose those records must fail the ledger check.
function bodyAfter(text, marker) {
  const match = marker.exec(text);
  assert(match, `Source declaration missing: ${marker}`);
  const start = match.index + match[0].length;
  const open = text[start - 1];
  const close = { '{': '}', '[': ']', '(': ')' }[open];
  let depth = 1;
  const tail = text.slice(start);
  for (const token of tail.matchAll(/\/\/[^\n]*|\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\])*"|[{}()[\]]/g)) {
    if (token[0] === open) depth++;
    if (token[0] === close && --depth === 0) return tail.slice(0, token.index);
  }
  throw new Error(`Unclosed source declaration: ${marker}`);
}

function records(text, type) {
  const pattern = new RegExp(`\\b${type}\\s*\\{`, 'g');
  return [...text.matchAll(pattern)].map(match =>
    bodyAfter(text.slice(match.index), new RegExp(`^${type}\\s*\\{`)));
}

const literal = (record, key) => record.match(new RegExp(`^\\s*${key}:\\s*(?:Some\\()?"([^"]+)"`, 'm'))?.[1] ?? null;
const variant = (record, key, type) => record.match(new RegExp(`^\\s*${key}:\\s*${type}::(\\w+)`, 'm'))?.[1];
const number = (record, key) => Number(record.match(new RegExp(`^\\s*${key}:\\s*(?:Some\\()?(-?\\d+)`, 'm'))?.[1] ?? 0);
const yes = (record, key) => new RegExp(`^\\s*${key}:\\s*true\\b`, 'm').test(record);
const vector = (record, key) => new RegExp(`^\\s*${key}:\\s*Vec::new\\(\\)`, 'm').test(record)
  ? '' : bodyAfter(record, new RegExp(`^\\s*${key}:\\s*vec!\\[`, 'm'));

function rustIds(text, type) {
  return find(bodyAfter(text, new RegExp(`pub enum ${type}\\s*\\{`)), /^\s*(\w+),/gm).map(snake);
}

function readGeography() {
  const atlas = json(atlasFile);
  const settlementTest = 'rust/seed_core/tests/m2_05_settlements.rs';
  const atlasEvidence = evidence(atlasFile, settlementTest);
  assert(read(atlasRust).includes('include_str!("../../../' + atlasFile + '")'), 'Rust atlas source must use the live atlas');
  const fixed = read(settlements + 'catalog.rs');
  const sites = atlas.sites.map(site => ({
    id: site.id, region: site.region_id ?? site.id, biome: site.biome_id,
    positionM: [site.x, site.z], ...atlasEvidence,
  }));
  const capitals = sites.filter((site, i) => atlas.sites[i].kind === 'capital');
  const anchoredTowns = sites.filter((site, i) => atlas.sites[i].kind === 'town');
  assert.equal(capitals.length, 5, 'five frozen capitals required');
  assert.equal(anchoredTowns.length, 9, 'nine anchored towns required');
  sameIds(ids(capitals), records(fixed, 'CityBlueprint').map(row => literal(row, 'site_id')).filter(Boolean), 'capital blueprints vs. atlas');
  sameIds(ids(anchoredTowns), records(fixed, 'TownBlueprint').map(row => literal(row, 'site_id')).filter(Boolean), 'town blueprints vs. atlas');
  assert.equal(sites.length, capitals.length + anchoredTowns.length, 'unexpected fixed settlement kind');
  const [minX, minZ, maxX, maxZ] = atlas.bounds;
  const areaKm2 = (maxX - minX) * (maxZ - minZ) / 1e6;
  assert.equal(areaKm2, 315, 'atlas area in square kilometers');
  assert(atlas.sites.every(({ x, z }) => x >= minX && x <= maxX && z >= minZ && z <= maxZ), 'atlas site outside bounds');
  const proceduralArchetypes = rustIds(read(settlements + 'mod.rs'), 'SettlementTier')
    .filter(id => id !== 'capital' && id !== 'town')
    .map(id => ({ id, ...evidence(settlements + 'placement.rs', settlementTest) }));
  sameIds(ids(proceduralArchetypes), ['village', 'post_station', 'camp'], 'procedural settlement tiers');
  const belts = atlas.belts.map(belt => ({ id: belt.id, biome: belt.biome_id, ...atlasEvidence }));
  index(belts, row => row.id, 'atlas belts');

  const biomeFile = 'rust/seed_core/src/world_gen.rs';
  const biomeImpl = bodyAfter(read(biomeFile), /impl MultiBiomeId \{/);
  const runtimeBiomes = find(bodyAfter(biomeImpl, /pub const fn id_str\(self\) -> &'static str \{/),
    /MultiBiomeId::\w+ => "([^"]+)"/g);
  const biomes = sorted([...sites, ...belts].map(row => row.biome));
  assert(biomes.every(id => runtimeBiomes.includes(id)), 'unknown atlas biome ID');
  const recipes = json(landformFile).entries.filter(row => row.scaleSemantic === 'landform_prototype');
  const generators = rustIds(read(landforms + 'catalog.rs'), 'LandformGenerator');
  const recipeCounts = countsBy(recipes, row => row.generator);
  assert.equal(generators.length, 7, 'seven landform families required');
  sameIds(generators, Object.keys(recipeCounts), 'Rust landform families vs. macro recipes');
  const macroLandformFamilies = generators.map(id => ({
    id, recipes: recipeCounts[id], ...evidence(landforms + id + '.rs', 'rust/seed_core/tests/round6_landforms.rs'),
  }));
  return {
    ...atlasEvidence, sourceRefs: [atlasRust, biomeFile, settlements + 'catalog.rs', landformFile],
    areaKm2, boundsM: atlas.bounds, capitals, anchoredTowns, proceduralArchetypes,
    biomes, runtimeBiomes, belts, macroLandformFamilies,
  };
}

function readPackQuest(quest, sourceFile, pack) {
  const { triggerSpec: trigger, seriesSpec: series, timeLimitSpec: time } = quest;
  const dialogues = index(quest.dialogues, row => row.id, quest.id + ' dialogues');
  const cast = index(quest.cast, row => row.id, quest.id + ' cast');
  for (const dialog of dialogues.values()) {
    assert(cast.has(dialog.speaker), `${quest.id}: unknown speaker ${dialog.speaker}`);
  }
  for (const reward of quest.rewards) {
    assert(seedRewardCatalog.has(reward), `${quest.id}: unknown authored reward ${reward}`);
  }
  const prerequisites = [
    ...(series?.prereqQuestIds ?? []).map(questId => ({ questId })),
    ...(series?.prereqEndings ?? []).map(({ questId, endingId }) => ({ questId, endingId })),
  ];
  const stages = quest.stages.map(stage => {
    const choices = dialogues.get(stage.dialogue)?.choices ?? [];
    const next = stage.combat ? [stage.combat.victoryTo, stage.combat.defeatTo]
      : choices.flatMap(choice => choice.check ? [choice.to, choice.failTo] : [choice.to]);
    return { id: stage.id, next, ending: stage.kind === 'ending' };
  });
  const endings = quest.stages.filter(stage => stage.kind === 'ending').map(stage => ({
    id: stage.id, type: 'ending', reward: stage.reward,
    ...stage.aftermath,
  }));
  if (time) endings.push({ id: 'expired', type: 'expiry', ...time.expiredAftermath });
  const testRef = sourceFile.endsWith('pack12.js') ? 'tests/seed-quest-v3-topology.test.js'
    : sourceFile.endsWith('pack01.js') ? 'tests/seed-quest-engine.test.js' : 'tests/seed-quest-packs-q1.test.js';
  return {
    row: {
      id: quest.id, kind: trigger.repeatable ? 'repeatable_contract' : quest.tier,
      ...evidence(sourceFile, testRef), pack, region: trigger.regions,
      ...(!trigger.regions.length ? { regionBasis: 'unrestricted_trigger' } : {}),
      prerequisites, actors: ids(quest.cast), rewards: quest.rewards, branchesAndEndings: endings,
      startStage: quest.start,
      stageRequirements: quest.stages.filter(stage => stage.requires?.length)
        .map(stage => ({ stage: stage.id, requires: stage.requires })),
      branches: quest.stages.flatMap(stage => {
        if (stage.combat) return [{
          from: stage.id, victoryTo: stage.combat.victoryTo, defeatTo: stage.combat.defeatTo,
        }];
        return (dialogues.get(stage.dialogue)?.choices ?? []).map(({ id, to, check, failTo }) => ({
          from: stage.id, id, to, ...(check ? { check, failTo } : {}),
        }));
      }),
      afterHook: series?.afterHook ?? trigger.afterHook ?? null,
      ...(series ? { series: series.seriesId, chapter: series.chapterIndex, minDelayHours: series.minDelayHours ?? 0 } : {}),
      trigger, ...(time ? { timeLimit: time } : {}),
      endingEvidence: 'desktop_e2e_and_js_binder',
    },
    start: quest.start, stages, authored: quest,
  };
}

function readRustQuests(sourceFile, body, metadata) {
  const constants = new Map([...read(questTypes).matchAll(/pub const (\w+): &str = "([^"]+)"/g)]
    .map(([, key, value]) => [key, value]));
  const resolve = (record, key) => {
    const first = record.match(new RegExp(`^\\s*${key}:\\s*(?:"([^"]+)"|(\\w+)\\.to_string)`, 'm'));
    return first?.[1] ?? constants.get(first?.[2]);
  };
  const directorRegions = {
    q_ch1_deepwell_threshold: 'region_deepwell_collar',
    q_ch2_warfront_supply: 'region_ironthorn_border',
    q_ch3_floor3_apex_boss: 'region_deepwell_collar',
    q_side_companion_oath: 'region_deepwell_collar',
  };
  const scheduledRegions = metadata ? [] : find(read(sourceFile), /sched\.register_region\("([^"]+)"/g);
  const byMeta = index(records(body, 'QuestCatalogMeta'), row => resolve(row, 'quest_id'), 'native quest metadata');
  const quests = records(body, 'QuestSpec').map(spec => {
    const id = resolve(spec, 'id');
    const meta = byMeta.get(id);
    assert(!metadata || meta, `${id}: missing native metadata`);
    const testRef = metadata ? 'rust/seed_core/tests/m3_quest_graph_full.rs' : 'godot/tests/wp_dungeon_delve_check.gd';
    const stages = records(vector(spec, 'stages'), 'QuestStageSpec');
    const graphStages = stages.map(stage => ({
      id: literal(stage, 'id'), next: strings(vector(stage, 'next_stages')),
      ending: variant(stage, 'kind', 'StageKind') === 'Ending',
    }));
    const endings = stages.filter((_, i) => graphStages[i].ending).map(stage => ({
      id: literal(stage, 'id'), type: 'ending', reward: literal(stage, 'reward_id'),
      spawnFollowupHook: literal(stage, 'spawn_followup_hook'), faction: literal(stage, 'faction_id'),
      factionDelta: number(stage, 'faction_delta'), unlockFlag: literal(stage, 'unlock_flag'),
    }));
    const rules = meta ? records(vector(meta, 'stage_event_rules'), 'StageEventRule') : [];
    const nonFailureRules = rules.filter(rule => !yes(rule, 'is_failure_transition'));
    if (meta) {
      for (const stage of graphStages) {
        const neighbors = nonFailureRules.filter(rule => literal(rule, 'from_stage') === stage.id)
          .map(rule => literal(rule, 'to_stage'));
        sameIds(sorted(neighbors), stage.next, `${id}/${stage.id}: stage edges vs. event rules`);
      }
      for (const rule of rules) {
        assert(graphStages.some(stage => !stage.ending && stage.id === literal(rule, 'from_stage')),
          `${id}: unreachable event-rule origin`);
      }
    }
    const effects = meta ? records(meta, 'FailureConsequenceSpec')[0] : null;
    const effect = record => ({
      spawnFollowupHook: literal(record, 'spawn_followup_hook'),
      faction: literal(record, 'faction_id'), factionDelta: number(record, 'faction_delta'),
      unlockFlag: literal(record, 'unlock_flag'),
    });
    for (const rule of rules.filter(row => yes(row, 'is_failure_transition'))) {
      assert(effects, `${id}: failure rule has no consequence`);
      endings.push({
        id: literal(rule, 'to_stage'), type: 'failure', event: literal(rule, 'event_kind'),
        ...effect(effects), unlockFallback: literal(effects, 'unlock_fallback_quest_id'),
      });
    }
    const expiry = records(spec, 'ExpiredAftermath')[0];
    if (expiry) endings.push({
      id: 'expired', type: 'expiry', ...effect(expiry), priceDeltaBps: number(expiry, 'price_delta_bps'),
      unlockFallback: effects ? literal(effects, 'unlock_fallback_quest_id') : null,
    });
    const region = meta ? literal(meta, 'region_id') : directorRegions[id];
    assert(region && (metadata || scheduledRegions.includes(region)), `${id}: missing region coverage`);
    const rewards = strings(vector(spec, 'declared_rewards'));
    const payouts = meta ? records(meta, 'RewardPayoutSpec') : [];
    if (meta) sameIds(payouts.map(payout => literal(payout, 'reward_id')), rewards, id + ' declared vs. payable rewards');
    const categories = meta ? snake(variant(meta, 'category', 'QuestCategory'))
      : id === 'q_side_companion_oath' ? 'companion_arc' : 'main_storyline';
    return {
      row: {
        id, kind: categories, ...evidence(sourceFile, testRef),
        region: [region],
        ...(!meta ? { regionBasis: 'campaign_setting' } : {}),
        prerequisites: [
          ...strings(vector(spec, 'prereq_quests')).map(questId => ({ questId })),
          ...records(vector(spec, 'prereq_endings'), 'PrereqEnding').map(row => ({
            questId: literal(row, 'quest_id'), endingId: literal(row, 'ending_id'),
          })),
        ],
        actors: meta ? sorted(['faction_id', 'companion_id', 'discovery_target_filter']
          .map(key => literal(meta, key)).filter(Boolean)) : sorted(endings.map(row => row.faction).filter(Boolean)),
        rewards, branchesAndEndings: endings,
        startStage: literal(spec, 'start_stage'),
        branches: meta ? rules.map(rule => ({
          from: literal(rule, 'from_stage'), event: literal(rule, 'event_kind'), to: literal(rule, 'to_stage'),
          target: literal(rule, 'target_match'), route: literal(rule, 'route_label'),
        })) : graphStages.filter(stage => !stage.ending).map(stage => ({ from: stage.id, next: stage.next })),
        afterHook: literal(spec, 'after_hook'), repeatable: yes(spec, 'repeatable'),
        cooldownHours: number(spec, 'cooldown_hours'), minDelayHours: number(spec, 'min_delay_hours'),
        discovery: snake(variant(spec, 'mode', 'DiscoveryTriggerId') ?? variant(spec, 'discovery', 'DiscoveryTriggerId')),
        ...(expiry ? { durationTicks: number(spec, 'duration_ticks') } : {}),
        series: literal(spec, 'series_id'), arc: literal(spec, 'arc_id'), storyline: literal(spec, 'storyline_id'),
        ...(meta ? {
          worldEnding: yes(meta, 'is_world_ending'),
          payoutTracks: payouts.map(payout => ({
            reward: literal(payout, 'reward_id'), track: literal(payout, 'growth_track'),
          })),
        } : {}),
        endingEvidence: 'selected_routes',
      },
      start: literal(spec, 'start_stage'), stages: graphStages,
    };
  });
  if (metadata) sameIds([...byMeta.keys()], quests.map(({ row }) => row.id), 'quest specs vs. native metadata');
  return quests;
}

function validateStages({ row, start, stages }) {
  const byId = index(stages, stage => stage.id, row.id + ' stages');
  const reachable = new Set();
  const pending = [start];
  while (pending.length) {
    const stageId = pending.pop();
    const stage = byId.get(stageId);
    assert(stage, `${row.id}: unknown stage ${stageId}`);
    if (reachable.has(stageId)) continue;
    reachable.add(stageId);
    if (stage.ending) assert(!stage.next.length, `${row.id}: nonterminal ending ${stageId}`);
    pending.push(...stage.next);
  }
  const terminals = stages.filter(stage => stage.ending);
  assert(terminals.length, `${row.id}: no endings`);
  const canFinish = new Set(ids(terminals));
  let size;
  do {
    size = canFinish.size;
    for (const stage of stages) {
      if (stage.next.some(id => canFinish.has(id))) canFinish.add(stage.id);
    }
  } while (size !== canFinish.size);
  for (const stage of stages) {
    assert(reachable.has(stage.id), `${row.id}: unreachable stage or ending ${stage.id}`);
    assert(canFinish.has(stage.id), `${row.id}: dead-end stage ${stage.id}`);
  }
  index(row.branchesAndEndings, ending => ending.id, row.id + ' outcomes');
  const endings = row.branchesAndEndings.filter(ending => ending.type === 'ending');
  sameIds(ids(endings), ids(terminals), row.id + ': declared endings vs. reachable terminal stages');
  sameIds(row.rewards, sorted(endings.map(ending => ending.reward).filter(Boolean)), row.id + ': ending rewards');
}

// Traverse only the target's causal ancestors. Each history has one outcome per
// quest, so mutually exclusive endings cannot jointly satisfy a quest's gates.
export function verifyQuestGraph(quests) {
  const byId = index(quests, quest => quest.row.id, 'quest graph');
  const hookProducers = new Map();
  for (const quest of quests) {
    validateStages(quest);
    for (const ending of quest.row.branchesAndEndings) {
      const hook = ending.spawnFollowupHook;
      if (hook) {
        if (!hookProducers.has(hook)) hookProducers.set(hook, new Set());
        hookProducers.get(hook).add(quest.row.id);
      }
      if (ending.unlockFallback) {
        assert(byId.get(ending.unlockFallback)?.row.afterHook === hook,
          `${quest.row.id}: broken failure fallback ${ending.unlockFallback}`);
      }
    }
  }

  for (const { row } of quests) {
    for (const { questId, endingId } of row.prerequisites) {
      const dependency = byId.get(questId);
      assert(dependency, `${row.id}: broken prerequisite ${questId}`);
      assert(!endingId || dependency.row.branchesAndEndings.some(ending =>
        ending.id === endingId && (ending.type === 'ending' || (dependency.authored && ending.type === 'expiry'))),
        `${row.id}: broken prerequisite ending ${questId}/${endingId}`);
    }
    assert(!row.afterHook || hookProducers.has(row.afterHook), `${row.id}: unknown prerequisite hook ${row.afterHook}`);
  }

  const requirements = row => {
    const byQuest = new Map();
    for (const { questId, endingId } of row.prerequisites) {
      if (!byQuest.has(questId)) byQuest.set(questId, new Set());
      if (endingId) byQuest.get(questId).add(endingId);
    }
    return byQuest;
  };
  const dependencies = new Map(quests.map(({ row }) => [row.id, requirements(row)]));
  for (const { row: target } of quests) {
    const ancestors = new Set();
    const visit = id => {
      if (ancestors.has(id)) return;
      ancestors.add(id);
      const { row } = byId.get(id);
      for (const key of dependencies.get(id).keys()) visit(key);
      for (const key of hookProducers.get(row.afterHook) ?? []) visit(key);
      if (row.chapter > 1) {
        for (const [key, { row: peer }] of byId) {
          if (peer.series === row.series && peer.chapter === row.chapter - 1) visit(key);
        }
      }
    };
    visit(target.id);

    const ready = (row, history) => {
      if (row.afterHook && ![...history.values()].some(ending => ending.spawnFollowupHook === row.afterHook)) return false;
      for (const [id, allowed] of dependencies.get(row.id)) {
        const outcome = history.get(id);
        if (!outcome) return false;
        if (allowed.size && !allowed.has(outcome.id)) return false;
        if (!allowed.size && outcome.type !== 'ending' &&
            !(row.chapter > 1 && outcome.type === 'expiry' && outcome.spawnFollowupHook === row.afterHook)) return false;
      }
      if (!row.chapter) return true;
      const seriesHistory = [...history].filter(([id]) => byId.get(id).row.series === row.series);
      if (seriesHistory.some(([id]) => byId.get(id).row.chapter === row.chapter)) return false;
      if (row.chapter === 1) return true;
      return seriesHistory.some(([id, outcome]) => byId.get(id).row.chapter === row.chapter - 1 &&
        (!row.afterHook || row.afterHook === outcome.spawnFollowupHook));
    };
    const visited = new Set();
    const search = history => {
      if (ready(target, history)) return true;
      const signature = JSON.stringify([...history.keys()].sort().map(id => [id, history.get(id).id]));
      if (visited.has(signature)) return false;
      visited.add(signature);
      for (const id of ancestors) {
        if (id === target.id || history.has(id)) continue;
        const { row } = byId.get(id);
        if (!ready(row, history)) continue;
        for (const ending of row.branchesAndEndings) {
          history.set(id, ending);
          if (search(history)) return true;
          history.delete(id);
        }
      }
      return false;
    };
    assert(search(new Map()), `${target.id}: unreachable quest (cyclic or incompatible prerequisites)`);
  }
}

async function readStory() {
  const authored = [];
  const packs = [];
  const files = fs.readdirSync(path.join(root, questDir)).filter(file => /^seed_.*\.js$/.test(file)).sort();
  for (const file of files) {
    const sourceFile = questDir + file;
    const { default: pack } = await import(new URL('../../' + sourceFile, import.meta.url));
    const quests = pack.quests.map(quest => readPackQuest(quest, sourceFile, pack.id));
    authored.push(...quests);
    packs.push({ id: pack.id, questIds: ids(pack.quests), ...evidence(sourceFile, quests[0].row.testRef) });
  }
  index(packs, pack => pack.id, 'authored quest packs');
  validateTopology(authored.map(quest => quest.authored));
  const fixture = 'rust/seed_core/fixtures/native/307a.json';
  const { realPackSummary } = json(fixture);
  sameIds(files, realPackSummary.packFiles, 'exported vs. live authored quest packs');
  sameIds(authored.map(quest => quest.row.id), realPackSummary.topoOrder, 'exported vs. live authored quests');
  assert.equal(realPackSummary.questCount, authored.length, 'stale quest export count');
  assert.equal(realPackSummary.packCount, packs.length, 'stale pack export count');

  const full = bodyAfter(read(questGraph), /pub fn build_full_world_quest_state\(\) -> QuestState \{/);
  const director = bodyAfter(read(campaign), /fn build_campaign_story_topology\(\) -> StoryTopology \{/);
  const native = readRustQuests(questGraph, full, true);
  const campaignQuests = readRustQuests(campaign, director, false);
  const godotQuestData = fs.readdirSync(path.join(root, 'godot/data'), { recursive: true })
    .map(file => path.posix.join('godot/data', file.replaceAll('\\', '/')))
    .filter(file => /^(quest|storyline|campaign|legacy_npc_quests).*\.json$/i.test(path.basename(file)))
    .sort();
  sameIds(godotQuestData, [questPacksExportFile, legacyNpcQuestsFile], 'Godot quest exports vs. accounted desktop quest exports');

  const desktopPackExport = json(questPacksExportFile);
  assert.equal(desktopPackExport.schema_version, 1, 'unsupported desktop quest_packs_v1 schema');
  sameIds(files, desktopPackExport.pack_files, 'desktop quest export pack files vs. live packs');
  sameIds(authored.map(({ row }) => row.id), Object.keys(desktopPackExport.quests), 'desktop quest export IDs vs. live authored quests');
  sameIds(authored.map(({ row }) => row.id), desktopPackExport.compiled_bundle.topology.quests.map(q => q.id),
    'desktop Rust UnifiedQuestBundle IDs vs. live authored quests');
  assert.equal(desktopPackExport.summary.pack_count, packs.length, 'stale desktop quest export pack_count');
  assert.equal(desktopPackExport.summary.quest_count, authored.length, 'stale desktop quest export quest_count');
  assert.equal(desktopPackExport.summary.ending_count,
    authored.flatMap(({ row }) => row.branchesAndEndings.filter(e => e.type === 'ending')).length,
    'stale desktop quest export ending_count');
  assert.match(desktopPackExport.content_digest_sha256, /^[a-f0-9]{64}$/, 'invalid desktop quest export digest');
  for (const { row } of authored) {
    const expQuest = desktopPackExport.quests[row.id];
    assert(expQuest, `${row.id}: missing from desktop quest export`);
    sameIds(expQuest.endings.map(e => e.id),
      row.branchesAndEndings.filter(e => e.type === 'ending').map(e => e.id),
      `${row.id}: desktop quest export endings vs. live authored endings`);
    sameIds(expQuest.rewards, row.rewards, `${row.id}: desktop quest export rewards vs. live authored rewards`);
  }

  // The desktop starter list mirrors the Rust identities in WorldQuestService (migrated from seed_world_main.gd in M4-01),
  // and WorldQuestService loads res://data/quest_packs_v1.json for all 49 authored quest-pack quests (M4-05B).
  const legacy = 'godot/scripts/world_services/world_quest_service.gd';
  const legacySource = read(legacy);
  sameIds(find(bodyAfter(legacySource, /var _quests: Array\[Dictionary\] = \[/), /"id":\s*"([^"]+)"/g),
    native.filter(({ row }) => row.kind === 'starter_guide').map(({ row }) => row.id), 'desktop starter IDs');
  assert(legacySource.includes('res://data/quest_packs_v1.json') && legacySource.includes('load_authored_quest_packs'),
    'WorldQuestService must consume res://data/quest_packs_v1.json');
  assert(legacySource.includes('res://data/legacy_npc_quests_v1.json') && legacySource.includes('load_legacy_npc_quests'),
    'WorldQuestService must consume res://data/legacy_npc_quests_v1.json');

  const society = 'godot/scripts/seed_society_dialogue_director.gd';
  const ecology = 'godot/scripts/seed_npc_ecology_runtime.gd';
  const societySource = read(society);
  assert(societySource.includes('bind_quest_service') && societySource.includes('accept_legacy_npc_quest') &&
    societySource.includes('complete_legacy_npc_quest') && societySource.includes('fail_legacy_npc_quest'),
  'SeedSocietyDialogueDirector must route NPC offers through authoritative WorldQuestService quest graph');
  const societyOffers = [...societySource.matchAll(/"npc_id": "(\w+)",([\s\S]*?)"quest":\s*\{([\s\S]*?)\n\s*\},/g)]
    .map(([, actor, context, offer]) => ({
      id: offer.match(/"quest_id":\s*"([^"]+)"/)?.[1],
      actor,
      district: context.match(/"district":\s*"([^"]+)"/)?.[1],
      factionId: context.match(/"faction_id":\s*"([^"]+)"/)?.[1],
      rewardGold: Number(offer.match(/"reward_gold":\s*(\d+)/)?.[1]),
      factionDelta: Number(offer.match(/"faction_delta":\s*(\d+)/)?.[1]),
      contributionCredits: Number(offer.match(/"contribution_credits":\s*(\d+)/)?.[1]),
    }));
  const offerById = index(societyOffers, row => row.id, 'society NPC offers');
  const offerIds = [...offerById.keys()];
  sameIds(offerIds, find(societySource, /"quest_id":\s*"(quest_\w+)"/g), 'society NPC offers vs. declarations');
  for (const id of find(read(ecology), /"id":\s*"(quest_\w+)"/g)) {
    assert(offerIds.includes(id), `unaccounted ecology quest offer ${id}`);
  }

  const legacyNpcBundle = json(legacyNpcQuestsFile);
  assert.equal(legacyNpcBundle.schema_version, 1, 'unsupported legacy_npc_quests_v1 schema');
  assert.match(legacyNpcBundle.content_digest_sha256, /^[a-f0-9]{64}$/, 'invalid legacy NPC quest bundle digest');
  const { content_digest_sha256: declaredLegacyDigest, ...legacyBody } = legacyNpcBundle;
  assert.equal(sha256Hex(canonicalJson(legacyBody)), declaredLegacyDigest, 'legacy_npc_quests_v1 digest mismatch');
  sameIds(offerIds, Object.keys(legacyNpcBundle.quests), 'legacy NPC bundle quests vs. society offers');
  sameIds(offerIds, legacyNpcBundle.compiled_bundle.topology.quests.map(q => q.id),
    'legacy NPC Rust UnifiedQuestBundle IDs vs. society offers');
  sameIds(offerIds, Object.keys(legacyNpcBundle.compiled_bundle.quest_meta),
    'legacy NPC Rust QuestCatalogMeta IDs vs. society offers');

  const legacyNpcQuests = legacyNpcBundle.compiled_bundle.topology.quests.map(spec => {
    const id = spec.id;
    const meta = legacyNpcBundle.compiled_bundle.quest_meta[id];
    const rich = legacyNpcBundle.quests[id];
    const socOffer = offerById.get(id);
    assert(meta && rich && socOffer, `${id}: incomplete migrated legacy NPC quest declaration`);
    assert.equal(rich.npc_id, socOffer.actor, `${id}: NPC actor mismatch vs. society director`);
    assert.equal(rich.district, socOffer.district, `${id}: district mismatch vs. society director`);
    assert.equal(rich.faction_id, socOffer.factionId, `${id}: faction mismatch vs. society director`);
    assert.equal(rich.primary_reward_gold, socOffer.rewardGold, `${id}: primary gold mismatch vs. society director`);
    assert.equal(rich.primary_faction_delta, socOffer.factionDelta, `${id}: primary faction_delta mismatch vs. society director`);
    assert.equal(rich.contribution_credits, socOffer.contributionCredits, `${id}: contribution_credits mismatch vs. society director`);

    const graphStages = spec.stages.map(stage => ({
      id: stage.id,
      next: [...(stage.next_stages ?? [])],
      ending: stage.kind === 'ending',
    }));
    const nonFailureRules = meta.stage_event_rules.filter(rule => !rule.is_failure_transition);
    for (const stage of graphStages) {
      const neighbors = nonFailureRules.filter(rule => rule.from_stage === stage.id).map(rule => rule.to_stage);
      sameIds(sorted(neighbors), stage.next, `${id}/${stage.id}: legacy NPC stage edges vs. event rules`);
    }
    for (const rule of meta.stage_event_rules) {
      assert(graphStages.some(stage => !stage.ending && stage.id === rule.from_stage),
        `${id}: unreachable legacy NPC event-rule origin`);
    }
    const endings = spec.stages.filter(stage => stage.kind === 'ending').map(stage => ({
      id: stage.id,
      type: 'ending',
      reward: stage.reward_id,
      spawnFollowupHook: stage.spawn_followup_hook ?? null,
      faction: stage.faction_id ?? null,
      factionDelta: Number(stage.faction_delta ?? 0),
      unlockFlag: stage.unlock_flag ?? null,
    }));
    const failRules = meta.stage_event_rules.filter(rule => rule.is_failure_transition);
    for (const rule of failRules) {
      assert(meta.failure_consequence, `${id}: legacy NPC failure rule missing failure_consequence`);
      endings.push({
        id: rule.to_stage,
        type: 'failure',
        event: rule.event_kind,
        spawnFollowupHook: meta.failure_consequence.spawn_followup_hook ?? null,
        faction: meta.failure_consequence.faction_id ?? null,
        factionDelta: Number(meta.failure_consequence.faction_delta ?? 0),
        unlockFlag: meta.failure_consequence.unlock_flag ?? null,
        unlockFallback: meta.failure_consequence.unlock_fallback_quest_id ?? null,
      });
    }
    const rewardIds = [...spec.declared_rewards];
    sameIds(Object.keys(meta.reward_specs), rewardIds, `${id}: legacy NPC declared vs. payable rewards`);
    return {
      row: {
        id,
        kind: meta.category,
        ...evidence(legacyNpcQuestsFile, legacyNpcDesktopE2e),
        region: [meta.region_id],
        district: rich.district,
        prerequisites: [],
        actors: sorted([rich.npc_id, meta.faction_id].filter(Boolean)),
        rewards: rewardIds,
        branchesAndEndings: endings,
        startStage: spec.start_stage,
        branches: meta.stage_event_rules.map(rule => ({
          from: rule.from_stage,
          event: rule.event_kind,
          to: rule.to_stage,
          target: rule.target_match ?? null,
          route: rule.route_label ?? null,
        })),
        afterHook: spec.after_hook ?? null,
        repeatable: Boolean(spec.repeatable),
        cooldownHours: Number(spec.cooldown_hours ?? 0),
        minDelayHours: Number(spec.min_delay_hours ?? 0),
        discovery: spec.discovery.mode,
        series: spec.series_id ?? null,
        arc: spec.arc_id ?? null,
        storyline: spec.storyline_id ?? null,
        worldEnding: Boolean(meta.is_world_ending),
        payoutTracks: Object.values(meta.reward_specs)
          .sort((a, b) => a.reward_id.localeCompare(b.reward_id))
          .map(payout => ({ reward: payout.reward_id, track: payout.growth_track })),
        endingEvidence: 'desktop_e2e_native_graph',
      },
      start: spec.start_stage,
      stages: graphStages,
    };
  });
  assert.equal(legacyNpcBundle.summary.quest_count, legacyNpcQuests.length, 'stale legacy NPC quest_count');
  assert.equal(legacyNpcBundle.summary.ending_count,
    legacyNpcQuests.flatMap(({ row }) => row.branchesAndEndings.filter(e => e.type === 'ending')).length,
    'stale legacy NPC ending_count');
  assert.equal(legacyNpcBundle.summary.failure_outcome_count,
    legacyNpcQuests.flatMap(({ row }) => row.branchesAndEndings.filter(e => e.type === 'failure')).length,
    'stale legacy NPC failure_outcome_count');
  const legacyOffers = [];

  const refs = json(worldRefsFile);
  const worldRegistryReferences = refs.map(row => ({ id: row.id, kind: row.kind }));
  index(worldRegistryReferences, row => row.id, 'world registry references');
  const testRef = 'tests/seed-quest-packs-q1.test.js';
  const topology = [native, campaignQuests].map((quests, index) => {
    const sourceFile = index ? campaign : questGraph;
    const source = index ? director : full;
    const ref = quests[0].row.testRef;
    const rows = type => records(source, type).map(row => ({
      id: literal(row, 'id'), ...evidence(sourceFile, ref),
    }));
    return {
      ...evidence(sourceFile, ref),
      storylines: rows('StorylineSpec'),
      arcs: records(source, 'ArcSpec').map(row => ({
        id: literal(row, 'id'), storyline: literal(row, 'storyline_id'), ...evidence(sourceFile, ref),
      })),
      series: records(source, 'SeriesSpec').map(row => ({
        id: literal(row, 'id'), arc: literal(row, 'arc_id'), ...evidence(sourceFile, ref),
      })),
      proceduralGenerators: records(source, 'ProceduralGeneratorSpec').map(row => ({
        id: literal(row, 'id'), discovery: snake(variant(row, 'discovery_mode', 'DiscoveryTriggerId')),
        cooldownHours: number(row, 'cooldown_hours'), maxConcurrent: number(row, 'max_concurrent'),
        ...evidence(sourceFile, ref),
      })),
    };
  });
  const legacyNpcTopology = {
    ...evidence(legacyNpcQuestsFile, legacyNpcDesktopE2e),
    storylines: legacyNpcBundle.compiled_bundle.topology.storylines.map(row => ({
      id: row.id, ...evidence(legacyNpcQuestsFile, legacyNpcDesktopE2e),
    })),
    arcs: legacyNpcBundle.compiled_bundle.topology.arcs.map(row => ({
      id: row.id, storyline: row.storyline_id, ...evidence(legacyNpcQuestsFile, legacyNpcDesktopE2e),
    })),
    series: [],
    proceduralGenerators: [],
  };
  topology.push(legacyNpcTopology);
  for (const [i, quests] of [native, campaignQuests, legacyNpcQuests].entries()) {
    const { storylines, arcs, series } = topology[i];
    for (const { row } of quests) {
      const arc = arcs.find(item => item.id === row.arc);
      assert(arc && arc.storyline === row.storyline && ids(storylines).includes(row.storyline),
        `${row.id}: broken storyline or arc`);
      assert(!row.series || series.some(item => item.id === row.series && item.arc === row.arc),
        `${row.id}: broken series`);
    }
  }
  const all = [...authored, ...native, ...campaignQuests, ...legacyNpcQuests];
  return {
    inventory: {
      ...evidence('scripts/export/export-quests.mjs', testRef),
      sourceRefs: [fixture, questPacksExporter, questPacksExportFile, legacyNpcQuestsFile, society, worldRefsFile, legacy, ecology, questTypes,
        'src/domain/quests/seed/SeedRewards.js',
        'rust/seed_gdext/src/quest_runtime_node.rs',
        'godot/scripts/journal.gd'],
      testRefs: [
        'godot/tests/v5_gameplay/headless_m4_05_desktop_gameplay_e2e.gd',
        questPacksDesktopE2e,
        legacyNpcDesktopE2e,
        'godot/tests/wp_society_dialogue_check.gd',
        'tests/v5_gameplay/desktop-gameplay-e2e.test.js',
      ],
      packs,
      authoredSeries: sorted(authored.map(({ row }) => row.series).filter(Boolean)).map(id => ({
        id, quests: authored.filter(({ row }) => row.series === id).map(({ row }) => row.id),
        ...evidence(authored.find(({ row }) => row.series === id).row.sourceFile, 'tests/seed-quest-v3-topology.test.js'),
      })),
      topology, worldRegistryReferences, legacyOffers,
      quests: all.map(({ row }) => ({ ...row, reachabilityVerified: true })),
    },
    graphs: [authored, native, campaignQuests, legacyNpcQuests],
  };
}

function readCombat() {
  const rust = read(combatTactics);
  const testRef = 'rust/seed_core/tests/m3_dual_mode_combat.rs';
  const archetypes = rustIds(rust, 'EnemyArchetype');
  const shipped = bodyAfter(read(combatLoop), /const DUAL_ARCHETYPES: Array\[String\] = \[/);
  assert.equal(archetypes.length, 8, 'eight combat archetypes required');
  sameIds(strings(shipped), archetypes, 'Rust vs. Godot combat archetypes');
  const showcase = bodyAfter(read(encounter), /pub fn compose_full_8_archetype_showcase\([\s\S]*?-> CombatState \{/);
  const slots = [...showcase.matchAll(/\("([^"]+)"\.to_string\(\), EnemyArchetype::(\w+),/g)]
    .map(([, actor, archetype]) => ({ actor, archetype: snake(archetype) }));
  sameIds(slots.map(row => row.archetype), archetypes, 'showcase encounter archetypes');
  const clockFile = 'rust/seed_core/src/combat.rs';
  const modes = rustIds(read(clockFile), 'CombatClock');
  sameIds(modes, ['real_time', 'tactical_turns'], 'dual-clock combat modes');
  const boss = slots.find(row => row.archetype === 'apex_boss');
  const bossActions = find(read(encounter), /weapon_id:\s*"(boss_\w+)"/g);
  assert(boss && bossActions.length >= 2, 'showcase boss and distinct actions required');
  return {
    ...evidence(encounter, testRef),
    sourceRefs: [combatLoop, clockFile],
    testRefs: [
      'godot/tests/headless_m3_08_combat_interaction.gd',
      'godot/tests/v5_gameplay/headless_m4_05_desktop_gameplay_e2e.gd',
      'tests/v5_gameplay/desktop-gameplay-e2e.test.js',
    ],
    archetypes: archetypes.map(id => ({ id, ...evidence(combatTactics, testRef) })),
    modes,
    encounters: [
      { id: 'compose_full_8_archetype_showcase', actors: slots.map(row => row.actor), modes, ...evidence(encounter, testRef) },
      { id: boss.actor, archetype: boss.archetype, actions: bossActions, modes, ...evidence(encounter, testRef) },
      { id: 'q_ch3_floor3_apex_boss', modes, ...evidence(campaign, 'godot/tests/v5_gameplay/headless_m4_05_desktop_gameplay_e2e.gd') },
    ],
  };
}

function readTrophyChains(catalogEntries) {
  const trophyTest = 'rust/seed_core/tests/round5_trophy.rs';
  const { schema_version, species, aliases, recipes, visuals } = json(trophyFile);
  assert.equal(schema_version, 1, 'unsupported trophy catalog version');
  const speciesIds = Object.keys(species);
  const materials = new Set(find(read('rust/seed_core/src/trophy.rs'), /"(drop_\w+)"/g));
  const dedicatedParts = new Map();
  const validStack = stack => /^[a-z0-9_]+$/.test(stack.item_id ?? '') &&
    Number.isInteger(stack.quantity) && stack.quantity > 0;
  for (const [id, profile] of Object.entries(species)) {
    assert(/^[a-z0-9_]+$/.test(id) && Number.isInteger(profile.tier) && profile.tier >= 1 && profile.tier <= 4,
      `invalid trophy species or tier: ${id}`);
    if (profile.asset_id) {
      assert(catalogEntries.has(profile.asset_id) && (aliases[profile.asset_id] ?? profile.asset_id) === id,
        `${id}: invalid trophy species asset ${profile.asset_id}`);
    }
    for (const part of profile.parts) {
      assert(validStack(part) && !materials.has(part.item_id) && !dedicatedParts.has(part.item_id) && visuals[part.item_id],
        `${id}: invalid dedicated trophy part ${part.item_id}`);
      dedicatedParts.set(part.item_id, id);
    }
  }
  for (const [alias, target] of Object.entries(aliases)) {
    assert(/^[a-z0-9_]+$/.test(alias) && Object.hasOwn(species, target) && !Object.hasOwn(species, alias),
      `broken trophy alias ${alias} -> ${target}`);
  }
  for (const [id, visual] of Object.entries(visuals)) {
    assert(id === visual.asset_id && visual.status === (catalogEntries.has(id) ? 'catalog' : 'pending'),
      `${id}: stale trophy visual`);
  }
  index(recipes, row => row.id, 'trophy recipes');
  index(recipes, row => row.output.item_id, 'trophy recipe outputs');
  const outputCategories = { weapon: 'weapon_tool', armor: 'garment', dish: 'dish_tableware' };
  const armory = json('godot/data/armory_v1.json').entries;
  const usedParts = new Set();
  const chains = recipes.map(recipe => {
    const id = recipe.id;
    const output = catalogEntries.get(recipe.asset_id);
    const { kind, station } = recipe;
    assert(output && output.category === outputCategories[kind] && visuals[recipe.asset_id]?.pack_id === output.packId &&
      validStack(recipe.output) && recipe.output.item_id === output.id &&
      station === (kind === 'dish' ? 'cooking' : 'forge') && Number.isInteger(recipe.effect) && recipe.effect > 0,
    `${id}: invalid trophy recipe output or station`);
    if (kind === 'weapon') assert(recipe.weapon_class && armory[output.id]?.kind === recipe.weapon_class, `${id}: invalid armory link`);
    if (kind === 'armor') assert(output.slot === recipe.slot, `${id}: invalid armor slot`);
    assert(recipe.source_species.length && recipe.source_species.every(source => Object.hasOwn(species, source)),
      `${id}: missing trophy source species`);
    assert(recipe.inputs.length > 0, `${id}: empty trophy recipe`);
    index(recipe.inputs, stack => stack.item_id, id + ' inputs');
    for (const input of recipe.inputs) {
      const owner = dedicatedParts.get(input.item_id);
      assert(validStack(input) && (owner ? recipe.source_species.includes(owner) : materials.has(input.item_id)) &&
        visuals[input.item_id], `${id}: invalid input or trophy source ${input.item_id}`);
      if (owner) usedParts.add(input.item_id);
    }
    return {
      id, kind, station, prerequisites: recipe.inputs,
      actors: recipe.source_species.map(id => ({ id, tier: species[id].tier })),
      rewards: [recipe.output], ...evidence(trophyFile, trophyTest),
    };
  });
  sameIds([...usedParts], [...dedicatedParts.keys()], 'dedicated trophy parts vs. recipes');
  return {
    ...evidence(trophyFile, trophyTest), species: speciesIds.length, aliases: Object.keys(aliases).length,
    visuals: Object.keys(visuals).length, trophyParts: usedParts.size,
    speciesByTier: countsBy(Object.values(species), row => String(row.tier)),
    recipesByKind: countsBy(chains, row => row.kind), chains,
  };
}

function readEconomy(catalog, quests) {
  const source = read(stationFile);
  const economy = 'rust/seed_core/src/economy.rs';
  const loot = 'rust/seed_core/src/loot.rs';
  const economyTest = 'godot/tests/wp_destruction_economy_check.gd';
  const workstationIds = new Map([...source.matchAll(/^const (STATION_\w+): String = "(\w+)"/gm)]
    .map(([, key, id]) => [key, id]));
  const stationSpecs = bodyAfter(source, /const STATION_SPECS: Dictionary = \{/);
  const workstations = [...stationSpecs.matchAll(/^\s*(STATION_\w+):\s*\{([\s\S]*?)^\s*\},/gm)]
    .map(([, key, body]) => ({
      id: workstationIds.get(key), profession: body.match(/"profession": "(\w+)"/)?.[1],
      region: body.match(/"district": "(\w+)"/)?.[1], ...evidence(stationFile, economyTest),
    }));
  sameIds(ids(workstations), [...workstationIds.values()], 'station definitions vs. station constants');
  const recipes = bodyAfter(source, /const RECIPES: Dictionary = \{/);
  const workstationRecipes = [...recipes.matchAll(/"recipe_id":\s*"(\w+)"\s*,\s*"station_type":\s*(STATION_\w+)/g)]
    .map(([, id, station]) => ({ id, station: workstationIds.get(station), ...evidence(stationFile, economyTest) }));
  sameIds(ids(workstationRecipes), find(recipes, /"recipe_id":\s*"(\w+)"/g), 'station recipe declarations');
  assert(workstationRecipes.every(recipe => recipe.station), 'unknown recipe workstation');

  const professions = Object.keys(professionCatalog.professions).sort().map(id => ({
    id, canActivate: professionCatalog.activatableIds.includes(id),
    liveXp: professionCatalog.liveProgressIds.includes(id),
    ...evidence('src/domain/professions/ProfessionCatalog.js', 'tests/turn21-profession-catalog.test.js'),
  }));
  const baseRoutes = bodyAfter(source, /const TRADE_ROUTES: Array\[Dictionary\] = \[/);
  const tradeRoutes = [...baseRoutes.matchAll(/"route_id": "(\w+)", "from": "(\w+)", "to": "(\w+)", "goods": \[([^\]]+)\]/g)]
    .map(([, id, from, to, goods]) => ({ id, from, to, goods: strings(goods), ...evidence(stationFile, economyTest) }));
  sameIds(ids(tradeRoutes), find(baseRoutes, /"route_id": "(\w+)"/g), 'station trade routes');
  const surveyedRoads = json(atlasFile).roads.map(({ id }) => ({
    id, ...evidence(atlasFile, 'rust/seed_core/tests/m2_05_settlements.rs'),
  }));
  index(surveyedRoads, row => row.id, 'surveyed roads');
  const growthTracks = rustIds(read(questTypes), 'GrowthTrack');
  const growthRoutes = growthTracks.map(id => {
    const rewardLinks = quests.flatMap(({ id: questId, payoutTracks }) =>
      (payoutTracks ?? []).filter(row => row.track === id).map(({ reward }) => ({ questId, reward })));
    return { id, rewardLinks, ...evidence(questGraph, 'rust/seed_core/tests/m3_quest_graph_full.rs') };
  });
  for (const track of ['combat', 'crafting', 'trade', 'exploration']) {
    assert(growthRoutes.find(route => route.id === track)?.rewardLinks.length, `unbacked growth route ${track}`);
  }
  return {
    ...evidence(economy, economyTest), sourceRefs: [loot, 'rust/seed_core/src/profession.rs',
      'rust/seed_core/src/trophy.rs', 'rust/seed_core/src/settlements/network.rs', 'godot/scripts/seed_trophy_workshop.gd'],
    testRefs: [
      'godot/tests/headless_round5_trophy_workshop.gd',
      'tests/round5-trophy-catalog.test.js',
      'godot/tests/v5_gameplay/headless_m4_05_desktop_gameplay_e2e.gd',
      'tests/v5_gameplay/desktop-gameplay-e2e.test.js',
    ],
    professions, workstations, workstationRecipes, tradeRoutes, surveyedRoads, growthRoutes,
    trophies: readTrophyChains(catalog),
  };
}

function readCatalog() {
  const registry = json(registryFile);
  const reviewDoc = json(tagFile);
  assert(registry.schemaVersion === 1 && reviewDoc.schemaVersion === 1, 'unsupported catalog or review schema');
  const catalog = index(registry.entries, row => row.id, 'full catalog');
  const reviews = index(reviewDoc.entries, row => row.assetId, 'world tag reviews');
  assert.equal(catalog.size, registry.totalEntries, 'stale full catalog count');
  sameIds([...reviews.keys()], [...catalog.keys()], 'catalog coverage vs. tag reviews');
  for (const [id, entry] of catalog) {
    const review = reviews.get(id);
    assert(review.reviewStatus === 'reviewed' && review.category === entry.category,
      `${id}: unreviewed or mismatched world tag`);
  }
  const categories = countsBy(registry.entries, row => row.category);
  assert.deepEqual(categories, registry.categoryCounts, 'stale registry category counts');
  const creatureIds = registry.entries.filter(row => ['creature', 'fauna', 'pet'].includes(row.category)).map(row => row.id);
  const garmentIds = registry.entries.filter(row => row.category === 'garment').map(row => row.id);
  const indexData = json(wardrobeIndex);
  const runtime = json(wardrobeRuntime);
  const verdicts = json(clothFile);
  const races = Object.keys(runtime.races);
  sameIds(ids(indexData.races), races, 'wardrobe races vs. runtime');
  sameIds(ids(indexData.wearables), garmentIds, 'wardrobe wearables vs. catalog');
  sameIds(Object.keys(runtime.items), garmentIds, 'wardrobe runtime items vs. catalog');

  let admissionPairs = 0;
  let rejectedPairs = 0;
  const runtimeHoldback = [];
  for (const [id, item] of Object.entries(runtime.items)) {
    const pairs = Object.entries(item.pairs);
    if (!pairs.some(([, pair]) => pair.ok === true)) runtimeHoldback.push(id);
    for (const [race, pair] of pairs) {
      assert(Object.hasOwn(runtime.races, race) && typeof pair.ok === 'boolean', `${id}: invalid wardrobe pair ${race}`);
      if (pair.ok) {
        assert(['native_fit', 'adapted_fit', 'verified_layered_fit', 'native_fit_separated_head_feature'].includes(pair.status),
          `${id}: invalid wardrobe admission for ${race}`);
        admissionPairs++;
      } else {
        assert(typeof pair.reason === 'string' && pair.reason, `${id}: missing wardrobe rejection reason for ${race}`);
        rejectedPairs++;
      }
    }
  }
  let verifiedMotionPairs = 0;
  let failedMotionPairs = 0;
  const capeHoldbacks = [];
  const verdictCounts = countsBy(Object.values(verdicts.items), row => row.verdict);
  for (const [id, row] of Object.entries(verdicts.items)) {
    assert(Object.hasOwn(runtime.items, id), `unknown cape verdict item ${id}`);
    const passed = row.verified_races;
    const failed = Object.keys(row.fail);
    const seen = [...passed, ...failed];
    const expectedVerdict = !seen.length ? 'motion_unevaluated'
      : !failed.length ? 'motion_verified_pass'
      : !passed.length ? 'motion_clip_fail' : 'motion_partial_pass';
    assert(row.verdict === expectedVerdict, `${id}: stale cape verdict`);
    assert(seen.every(race => Object.hasOwn(runtime.races, race)) && new Set(seen).size === seen.length,
      `${id}: invalid or conflicting cape race verdict`);
    verifiedMotionPairs += passed.length;
    failedMotionPairs += failed.length;
    if (passed.length !== races.length) capeHoldbacks.push(id);
  }
  const plan = json(polishFile);
  const summarizeWaves = (bucket, expected, label) => {
    const all = bucket.waves.flatMap(wave => {
      assert.equal(wave.items.length, wave.itemCount, `${wave.waveId}: stale polish wave size`);
      return ids(wave.items);
    });
    sameIds(all, expected, label + ' polish wave coverage');
    assert.equal(bucket.total, all.length, label + ' polish item count');
    assert.equal(bucket.waveCount, bucket.waves.length, label + ' polish wave count');
    return bucket.waves.map(wave => wave.waveId);
  };
  assert(plan.garments.d2HoldbackIds.every(id => garmentIds.includes(id)), 'orphan D2 holdback ID');
  return {
    catalog,
    inventory: {
      ...evidence(registryFile, 'tests/m1-world-coverage.test.js'),
      sourceRefs: [tagFile, wardrobeIndex, wardrobeRuntime, clothFile, polishFile],
      testRefs: ['godot/tests/headless_full_catalog_spawning.gd', 'godot/tests/headless_m3_wardrobe_7slot.gd',
        'tests/m3-wardrobe-motion.test.js'],
      totalEntries: catalog.size, reviewedTags: reviews.size, creatures: creatureIds.length, garments: garmentIds.length,
      worldCoverageCheck: 'scripts/engineering/check-world-coverage.mjs',
      worldCoverageStages: ['registered', 'reviewed', 'compiled', 'runtime_resolvable', 'composed_or_consumed'],
      wardrobe: {
        indexedItems: indexData.wearables.length, races: races.length, runtimeItems: Object.keys(runtime.items).length,
        admittedItems: garmentIds.length - runtimeHoldback.length, admittedPairs: admissionPairs, rejectedPairs,
        noRuntimeAdmission: runtimeHoldback.sort(),
        capeCandidates: Object.keys(verdicts.items).length, capePoseCount: verdicts.poses.length,
        capeVerdicts: verdictCounts, verifiedMotionPairs, failedMotionPairs,
        unmeasuredMotionPairs: Object.keys(verdicts.items).length * races.length - verifiedMotionPairs - failedMotionPairs,
        capeClearancePending: capeHoldbacks.sort(),
      },
      deepPolish: {
        creatureWaves: summarizeWaves(plan.creatures, creatureIds, 'creature'),
        garmentWaves: summarizeWaves(plan.garments, garmentIds, 'garment'),
        d2HoldbackIds: plan.garments.d2HoldbackIds,
      },
    },
  };
}

export async function buildLiveInventory() {
  const regionsAndSettlements = readGeography();
  const { inventory: questsAndStorylines, graphs } = await readStory();
  for (const graph of graphs) verifyQuestGraph(graph);
  const combatArchetypesAndEncounters = readCombat();
  const { catalog, inventory: catalogAndWardrobeAccounting } = readCatalog();
  const economyAndProgression = readEconomy(catalog, questsAndStorylines.quests);
  const openGaps = [
    ...(questsAndStorylines.legacyOffers.length > 0 ? [{
      area: 'legacy_quest_offers',
      detail: 'Legacy NPC offers have dialogue and payout metadata. They lack an authoritative graph with verified terminal outcomes.',
      ...evidence('godot/scripts/seed_society_dialogue_director.gd', 'godot/tests/wp_society_dialogue_check.gd'),
    }] : []),
    {
      area: 'cloud_deep_polish',
      detail: 'The creature and garment waves require returned visual and fit evidence.',
      creatureWaves: catalogAndWardrobeAccounting.deepPolish.creatureWaves.length,
      garmentWaves: catalogAndWardrobeAccounting.deepPolish.garmentWaves.length,
      d2Holdbacks: catalogAndWardrobeAccounting.deepPolish.d2HoldbackIds.length,
      ...evidence(polishFile, 'tests/m3-wardrobe-motion.test.js'),
    },
  ];
  return {
    manifest: {
      schemaVersion: 1, workPackage: 'M3-14',
      regionsAndSettlements, questsAndStorylines, combatArchetypesAndEncounters,
      economyAndProgression, catalogAndWardrobeAccounting, openGaps,
    },
    graphs,
  };
}

function checkReferences(manifest, errors) {
  const seen = new Map();
  let declarations = 0;
  const check = (value, field, location) => {
    declarations++;
    if (typeof value !== 'string' || value !== path.posix.normalize(value) ||
        path.isAbsolute(value) || value.startsWith('../') || value.includes('\\')) {
      errors.push(`${location}: invalid repo-relative ${field}`);
      return;
    }
    if (!seen.has(value)) {
      try {
        const absolute = path.join(root, value);
        const resolved = fs.realpathSync(absolute);
        seen.set(value, resolved.startsWith(root) && fs.statSync(resolved).isFile());
      } catch {
        seen.set(value, false);
      }
    }
    if (!seen.get(value)) errors.push(`${location}: missing ${field} ${value}`);
  };
  const visit = (node, location) => {
    if (!node || typeof node !== 'object') return;
    for (const [key, value] of Object.entries(node)) {
      const next = location + '.' + key;
      if (['sourceFile', 'testRef', 'worldCoverageCheck'].includes(key)) check(value, key, next);
      else if (key === 'sourceRefs' || key === 'testRefs') {
        if (Array.isArray(value)) value.forEach(ref => check(ref, key, next));
        else errors.push(`${next}: expected an array of file references`);
      } else visit(value, next);
    }
  };
  visit(manifest, 'manifest');
  return { declarations, uniqueFiles: seen.size };
}

function compareInventory(expected, declared, errors, label = 'manifest') {
  if (isDeepStrictEqual(expected, declared)) return;
  if (Array.isArray(expected) && Array.isArray(declared) && expected.every(row => typeof row?.id === 'string')) {
    const actual = index(declared, row => row?.id, label);
    for (const row of expected) {
      compareInventory(row, actual.get(row.id), errors, `${label}.${row.id}`);
      actual.delete(row.id);
    }
    for (const id of actual.keys()) errors.push(`${label}: unexpected ID ${id}`);
    return;
  }
  if (expected && declared && typeof expected === 'object' && typeof declared === 'object' &&
      !Array.isArray(expected) && !Array.isArray(declared)) {
    for (const [key, value] of Object.entries(expected)) compareInventory(value, declared[key], errors, `${label}.${key}`);
    for (const key of Object.keys(declared)) if (!Object.hasOwn(expected, key)) errors.push(`${label}.${key}: unknown field`);
    return;
  }
  const issue = declared === undefined ? 'missing from ledger' : 'differs from live source';
  errors.push(`${label}: ${issue}`);
}

export async function checkGameCompletion(manifest) {
  const errors = [];
  const references = checkReferences(manifest, errors);
  let counts = null;
  let openGaps = [];
  let worldCoverage = null;
  try {
    const { manifest: live, graphs } = await buildLiveInventory();
    const { questsAndStorylines: story, regionsAndSettlements: geography,
      combatArchetypesAndEncounters: combat, economyAndProgression: economy,
      catalogAndWardrobeAccounting: catalog } = live;
    counts = {
      capitals: geography.capitals.length, anchoredTowns: geography.anchoredTowns.length,
      proceduralArchetypes: geography.proceduralArchetypes.length, biomeRegions: geography.belts.length,
      biomeTypes: geography.biomes.length, macroLandformFamilies: geography.macroLandformFamilies.length,
      areaKm2: geography.areaKm2, authoredPacks: story.packs.length,
      authoredQuests: graphs[0].length, fullWorldQuests: graphs[1].length, deepwellCampaignQuests: graphs[2].length,
      legacyNpcQuests: graphs[3].length,
      quests: story.quests.length,
      reachableEndings: story.quests.flatMap(row => row.branchesAndEndings).filter(row => row.type === 'ending').length,
      worldEndings: story.quests.filter(row => row.worldEnding).flatMap(row => row.branchesAndEndings).length,
      legacyOffers: story.legacyOffers.length, combatArchetypes: combat.archetypes.length, combatModes: combat.modes.length,
      trophySpecies: economy.trophies.species, trophyParts: economy.trophies.trophyParts,
      trophyRecipes: economy.trophies.chains.length, professions: economy.professions.length,
      workstations: economy.workstations.length, tradeRoutes: economy.tradeRoutes.length,
      catalogEntries: catalog.totalEntries, reviewedTags: catalog.reviewedTags,
      creatures: catalog.creatures, garments: catalog.garments, wardrobeAdmittedItems: catalog.wardrobe.admittedItems,
      wardrobeAdmittedPairs: catalog.wardrobe.admittedPairs, capeCandidates: catalog.wardrobe.capeCandidates,
    };
    openGaps = [...live.openGaps];
    if (catalog.wardrobe.noRuntimeAdmission.length || catalog.wardrobe.capeClearancePending.length) {
      openGaps.push({
        area: 'wardrobe_clearance', ...evidence(clothFile, 'tests/m3-wardrobe-motion.test.js'),
        garmentsWithoutPair: catalog.wardrobe.noRuntimeAdmission.length,
        capesWithoutFullClearance: catalog.wardrobe.capeClearancePending.length,
        failedMotionPairs: catalog.wardrobe.failedMotionPairs,
        unmeasuredMotionPairs: catalog.wardrobe.unmeasuredMotionPairs,
      });
    }
    const coverage = buildWorldCoverageReport();
    worldCoverage = { complete: coverage.complete, ...coverage.stages };
    errors.push(...coverage.errors.map(error => 'world coverage: ' + error));
    if (!coverage.complete) openGaps.push({
      area: 'world_catalog_coverage', ...evidence(registryFile, 'tests/m1-world-coverage.test.js'),
      unverifiedComposition: coverage.stages.total - coverage.stages.composed_or_consumed,
    });

    const declared = manifest?.questsAndStorylines?.quests;
    if (Array.isArray(declared)) {
      const rows = index(declared, row => row?.id, 'ledger quests');
      for (const graph of graphs) {
        try {
          verifyQuestGraph(graph.map(quest => ({ ...quest, row: rows.get(quest.row.id) ?? quest.row })));
        } catch (error) {
          errors.push(error.message);
        }
      }
    }
    compareInventory(live, manifest, errors);
  } catch (error) {
    errors.push(error.message);
  }
  return { ok: errors.length === 0, releaseReady: errors.length === 0 && openGaps.length === 0,
    counts, references, worldCoverage, openGaps, errors };
}

function summary(report) {
  const { counts, references, worldCoverage, errors } = report;
  const lines = [
    `M3-14 ledger ${report.ok ? 'PASS' : 'FAIL'} | releaseReady=${report.releaseReady} | errors=${errors.length}`,
    `References: ${references.declarations} declarations across ${references.uniqueFiles} files`,
  ];
  if (counts) {
    lines.push(
      `World: ${counts.areaKm2} km², ${counts.capitals} capitals, ${counts.anchoredTowns} towns, ${counts.proceduralArchetypes} procedural tiers, ${counts.biomeRegions} biome belts, ${counts.macroLandformFamilies} landform families`,
      `Story: ${counts.quests} graph quests (${counts.authoredQuests} authored, ${counts.fullWorldQuests} full-world, ${counts.deepwellCampaignQuests} Deepwell, ${counts.legacyNpcQuests} capital NPC), ${counts.reachableEndings} graph-reachable endings, ${counts.worldEndings} world endings, ${counts.legacyOffers} legacy offers`,
      `Combat: ${counts.combatArchetypes} archetypes, ${counts.combatModes} clocks | Economy: ${counts.trophySpecies} trophy species, ${counts.trophyParts} parts, ${counts.trophyRecipes} recipes`,
      `Catalog: ${counts.reviewedTags}/${counts.catalogEntries} reviewed tags, ${counts.creatures} creatures, ${counts.garments} garments | Wardrobe: ${counts.wardrobeAdmittedItems} admitted items, ${counts.wardrobeAdmittedPairs} pairs, ${counts.capeCandidates} cape candidates`,
    );
  }
  if (worldCoverage) lines.push(
    `World stages: ${worldCoverage.registered} registered, ${worldCoverage.reviewed} reviewed, ${worldCoverage.compiled} compiled, ${worldCoverage.runtime_resolvable} runtime-resolvable, ${worldCoverage.composed_or_consumed} composed or consumed`,
  );
  for (const { area, detail, ...gap } of report.openGaps) {
    const metrics = Object.entries(gap).filter(([, value]) => typeof value === 'number')
      .map(([key, value]) => `${key}=${value}`).join(', ');
    lines.push(`Open ${area}: ${[detail, metrics].filter(Boolean).join(' ')}`);
  }
  if (errors.length) lines.push(...errors.map(error => `ERROR ${error}`));
  return lines.join('\n');
}

async function main() {
  const { values } = parseArgs({ options: {
    json: { type: 'boolean' },
    summary: { type: 'boolean' },
    strict: { type: 'boolean' },
    manifest: { type: 'string' },
  } });
  let manifest;
  try {
    manifest = values.manifest ? JSON.parse(fs.readFileSync(values.manifest, 'utf8')) : json(manifestPath);
  } catch (error) {
    const report = { ok: false, releaseReady: false, errors: [error.message] };
    console.log(values.json ? JSON.stringify(report, null, 2) : `M3-14 ledger FAIL: ${error.message}`);
    process.exitCode = 1;
    return;
  }
  const report = await checkGameCompletion(manifest);
  if (values.json) console.log(JSON.stringify(report, null, 2));
  else if (values.summary) console.log(summary(report));
  else {
    console.log(summary(report));
    if (report.ok && !report.releaseReady) console.log('Desktop release evidence is incomplete. See the open items above.');
  }
  if (values.strict && !report.ok) process.exitCode = 1;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch(error => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
