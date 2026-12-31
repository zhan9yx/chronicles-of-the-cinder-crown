import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { findHygieneIssues } from '../scripts/engineering/check-repo-ssot-governance.mjs';
import { WAVE26_PACKS, buildMergedArmory } from '../scripts/export/sync-wave2-6-armory.mjs';
import {
  ARMORY_SOCKET_SPECS as STD_SOCKET_SPECS,
  FACTION_STANDARD_IDS,
  FACTION_STANDARD_LINKS,
  PACK_ID as STD_PACK_ID,
} from '../src/content/packs/weapons_tools/faction_war_horns_and_battle_standards/index.js';

const REPO_ROOT = fileURLToPath(new URL('../', import.meta.url));
const readText = (rel) => fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8');
const readJson = (rel) => JSON.parse(readText(rel));

const STATIC_GDEXT_TYPE_RE =
  /(?::\s*|->\s*|as\s+)(Seed(?:Runtime|WorldGen|Save|QuestRuntime|FluidExchange|TerrainEdits|Settlement|NpcAgent|SubsystemHub|Combat|CharacterMotion)Node)\b/;
const PARTICLE_PROCESS_RE = /\bParticleProcessMaterial\b/;
const EPS = 0.000002;
const dot = (a, b) => a.reduce((sum, v, i) => sum + v * b[i], 0);

const EXPECTED_STANDARD_SPECS = Object.freeze({
  std_morningstar_sunburst_warhorn: {
    culture: 'morningstar',
    archetype: 'morningstar_vanguard_herald',
    kind: 'instrument',
    combat_set: '',
    hand: 'one',
    primary_side: 'right',
    offhand: 'shd_morningstar_suncrest_heater_shield',
  },
  std_ironthorn_frost_ram_warhorn: {
    culture: 'ironthorn',
    archetype: 'ironthorn_march_horn_blower',
    kind: 'instrument',
    combat_set: '',
    hand: 'one',
    primary_side: 'right',
    offhand: 'rga_frostgate_glacier_tower_shield',
  },
  std_copperanvil_bronze_signal_trumpet: {
    culture: 'copperanvil',
    archetype: 'copperanvil_shieldwall_trumpeter',
    kind: 'instrument',
    combat_set: '',
    hand: 'one',
    primary_side: 'right',
    offhand: 'shd_copperanvil_riveted_tower_bulwark',
  },
  std_silverwoods_living_antler_standard: {
    culture: 'silverwoods',
    archetype: 'silverwoods_glade_standard_bearer',
    kind: 'spear',
    combat_set: 'polearm_spear',
    hand: 'two',
    primary_side: 'right',
    offhand: '',
  },
  std_sunspire_crescent_horse_tail_tugh: {
    culture: 'sunspire',
    archetype: 'sunspire_emirate_captain',
    kind: 'spear',
    combat_set: 'polearm_spear',
    hand: 'two',
    primary_side: 'right',
    offhand: '',
  },
  std_greyharbor_admiralty_ensign_pike: {
    culture: 'greyharbor',
    archetype: 'greyharbor_flagship_ensign',
    kind: 'spear',
    combat_set: 'polearm_spear',
    hand: 'two',
    primary_side: 'right',
    offhand: '',
  },
});

function stripGdComments(source) {
  return source
    .split('\n')
    .map((line) => {
      let inStr = false;
      let quote = '';
      for (let i = 0; i < line.length; i += 1) {
        const ch = line[i];
        if (inStr) {
          if (ch === '\\') {
            i += 1;
            continue;
          }
          if (ch === quote) inStr = false;
          continue;
        }
        if (ch === '"' || ch === "'") {
          inStr = true;
          quote = ch;
          continue;
        }
        if (ch === '#') return line.slice(0, i);
      }
      return line;
    })
    .join('\n');
}

function extractConstBlock(source, constName, openChar = '{', closeChar = '}') {
  const re = new RegExp(`const\\s+${constName}[^=]*=\\s*\\${openChar}`);
  const match = re.exec(source);
  assert.ok(match, `Missing const ${constName}`);
  const startIdx = match.index + match[0].length - 1;
  let depth = 0;
  let inStr = false;
  let quote = '';
  for (let i = startIdx; i < source.length; i += 1) {
    const ch = source[i];
    if (inStr) {
      if (ch === '\\') {
        i += 1;
        continue;
      }
      if (ch === quote) inStr = false;
      continue;
    }
    if (ch === '#') {
      while (i < source.length && source[i] !== '\n') i += 1;
      continue;
    }
    if (ch === '"' || ch === "'") {
      inStr = true;
      quote = ch;
      continue;
    }
    if (ch === openChar) depth += 1;
    else if (ch === closeChar) {
      depth -= 1;
      if (depth === 0) return source.slice(startIdx, i + 1);
    }
  }
  assert.fail(`Unclosed const ${constName}`);
}

function extractFuncBody(source, funcName) {
  const re = new RegExp(`^(?:static\\s+)?func\\s+${funcName}\\s*\\(`, 'm');
  const match = re.exec(source);
  assert.ok(match, `Missing func ${funcName}`);
  const rest = source.slice(match.index);
  const lines = rest.split('\n');
  const collected = [lines[0]];
  for (let i = 1; i < lines.length; i += 1) {
    if (/^(?:static\s+)?func\s+[A-Za-z_][A-Za-z0-9_]*\s*\(/.test(lines[i])) break;
    collected.push(lines[i]);
  }
  return collected.join('\n');
}

function checkBalancedDelimiters(source, relPath) {
  const stack = [];
  const pairs = { '(': ')', '[': ']', '{': '}' };
  let inStr = false;
  let inTriple = false;
  let quote = '';
  let line = 1;
  for (let i = 0; i < source.length; i += 1) {
    const ch = source[i];
    if (ch === '\n') {
      line += 1;
      if (inStr && !inTriple) {
        inStr = false;
        quote = '';
      }
      continue;
    }
    if (inTriple) {
      if (source.slice(i, i + 3) === '"""') {
        inTriple = false;
        i += 2;
      }
      continue;
    }
    if (inStr) {
      if (ch === '\\') {
        i += 1;
        continue;
      }
      if (ch === quote) {
        inStr = false;
        quote = '';
      }
      continue;
    }
    if (ch === '#') {
      while (i < source.length && source[i] !== '\n') i += 1;
      line += 1;
      continue;
    }
    if (source.slice(i, i + 3) === '"""') {
      inTriple = true;
      i += 2;
      continue;
    }
    if (ch === '"' || ch === "'") {
      inStr = true;
      quote = ch;
      continue;
    }
    if (pairs[ch]) {
      stack.push({ open: ch, expect: pairs[ch], line });
    } else if (ch === ')' || ch === ']' || ch === '}') {
      const top = stack.pop();
      assert.ok(
        top && ch === top.expect,
        `${relPath}:${line} unbalanced '${ch}' (expected '${top?.expect ?? 'none'}' from line ${top?.line ?? '?'})`
      );
    }
  }
  assert.equal(stack.length, 0, `${relPath}: unclosed delimiter(s): ${JSON.stringify(stack.slice(0, 3))}`);
}

function checkNoDuplicateTopLevelFunctions(source, relPath) {
  const seen = new Map();
  const lines = source.split('\n');
  for (let i = 0; i < lines.length; i += 1) {
    const m = lines[i].match(/^(?:static\s+)?func\s+([A-Za-z_][A-Za-z0-9_]*)\s*\(/);
    if (!m) continue;
    const fn = m[1];
    assert.ok(!seen.has(fn), `${relPath}:${i + 1} duplicate top-level func ${fn} (previously line ${seen.get(fn)})`);
    seen.set(fn, i + 1);
  }
}

test('1. armory_v1.json reaches >= 300 sorted entries (>= 190 preserved + >= 110 synced) with all 6 Wave 15B-3 war-horns and standards', () => {
  const armoryPath = path.join(REPO_ROOT, 'godot/data/armory_v1.json');
  const currentText = fs.readFileSync(armoryPath, 'utf8');
  const existingArmory = JSON.parse(currentText);
  const wave26Ids = new Set(WAVE26_PACKS.flatMap((p) => p.entries.map((e) => e.id)));
  const expectedPreserved = Object.keys(existingArmory.entries).filter((id) => !wave26Ids.has(id)).length;
  const { armory, preservedCount, addedCount } = buildMergedArmory({ armoryPath });
  const expectedAdded = WAVE26_PACKS.reduce((sum, p) => sum + p.expectedCount, 0);
  const expectedTotal = preservedCount + expectedAdded;
  assert.equal(currentText, `${JSON.stringify(armory, null, 2)}\n`);
  assert.equal(armory.schemaVersion, 1);
  assert.equal(armory.coordinateSpace, 'gltf_local_meters');
  assert.ok(preservedCount >= 190, `Expected at least 190 preserved entries, got ${preservedCount}`);
  assert.equal(preservedCount, expectedPreserved);
  assert.ok(expectedAdded >= 110, `Expected at least 110 synced entries, got ${expectedAdded}`);
  assert.equal(addedCount, expectedAdded);
  assert.ok(expectedTotal >= 300, `Expected at least 300 total entries, got ${expectedTotal}`);
  assert.equal(armory.count, expectedTotal);

  const keys = Object.keys(armory.entries);
  assert.equal(keys.length, expectedTotal);
  assert.deepEqual(
    keys,
    [...keys].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0))
  );

  const stdPack = WAVE26_PACKS.find((p) => p.packId === STD_PACK_ID);
  assert.ok(stdPack, `WAVE26_PACKS missing ${STD_PACK_ID}`);
  assert.equal(stdPack.expectedCount, 6);
  assert.equal(stdPack.entries.length, 6);
  assert.deepEqual(
    stdPack.entries.map((e) => e.id).sort(),
    [...FACTION_STANDARD_IDS].sort()
  );

  for (const [id, expected] of Object.entries(EXPECTED_STANDARD_SPECS)) {
    const entry = armory.entries[id];
    const sourceSpec = STD_SOCKET_SPECS[id];
    assert.ok(entry, `Missing ${id} in armory_v1.json`);
    assert.ok(sourceSpec, `Missing ${id} in ARMORY_SOCKET_SPECS`);
    assert.equal(entry.pack_id, 'pack_faction_war_horns_and_battle_standards');
    assert.equal(entry.kind, expected.kind);
    assert.equal(entry.combat_set, expected.combat_set);
    assert.equal(entry.hand, expected.hand);
    assert.equal(entry.primary_side, expected.primary_side);
    assert.equal(entry.glb_path, `res://assets/catalog/${id}.glb`);
    assert.ok(Array.isArray(entry.grip_m) && entry.grip_m.length === 3 && entry.grip_m.every(Number.isFinite));
    assert.ok(Array.isArray(sourceSpec.tip_m) && sourceSpec.tip_m.length === 3 && sourceSpec.tip_m.every(Number.isFinite));
    if (expected.kind === 'instrument') {
      assert.deepEqual(entry.tip_m, [], `${id} instrument tip_m must be normalized to [] in armory_v1.json`);
    } else {
      assert.ok(Array.isArray(entry.tip_m) && entry.tip_m.length === 3 && entry.tip_m.every(Number.isFinite));
      assert.deepEqual(entry.tip_m, sourceSpec.tip_m);
    }
    assert.ok(Math.abs(Math.hypot(...entry.axis_m) - 1) < EPS);
    assert.ok(Math.abs(Math.hypot(...entry.face_m) - 1) < EPS);
    assert.ok(Math.abs(dot(entry.axis_m, entry.face_m)) < EPS);
    if (entry.hand === 'two') {
      assert.ok(Array.isArray(entry.secondary_m) && entry.secondary_m.length === 3 && entry.secondary_m.every(Number.isFinite));
      const sep = Math.hypot(...entry.grip_m.map((v, i) => v - entry.secondary_m[i]));
      assert.ok(sep >= 0.03, `${id} two-hand grip separation too small: ${sep}`);
    } else {
      assert.deepEqual(entry.secondary_m, []);
    }
    for (let i = 0; i < 3; i += 1) {
      assert.ok(entry.bounds_min_m[i] <= entry.bounds_max_m[i]);
    }
    const hygiene = findHygieneIssues(entry.label);
    assert.equal(hygiene.spacedMiddotCount, 0);
    assert.equal(hygiene.emojiCount, 0);
  }
});

test('2. All 6 Wave 15B-3 war-horns and battle-standards are live-wired in npc_appearance_presenter.gd and seed_npc_ecology_runtime.gd', () => {
  const armory = readJson('godot/data/armory_v1.json').entries;
  const npcSrc = readText('godot/scripts/npc_appearance_presenter.gd');
  const ecoSrc = readText('godot/scripts/seed_npc_ecology_runtime.gd');

  const warhornDictBlock = extractConstBlock(npcSrc, 'REGIONAL_WARHORNS_AND_STANDARDS', '{', '}');
  const npcProfBlock = extractConstBlock(npcSrc, 'PROFESSION_ARMORY_WEAPONS', '{', '}');
  const ecoLoadoutsBlock = extractConstBlock(ecoSrc, 'REGIONAL_BANNER_COMMANDER_LOADOUTS', '{', '}');

  const npcResolverBody = extractFuncBody(npcSrc, 'resolve_regional_warhorn_or_standard');
  const npcMeshBody = extractFuncBody(npcSrc, '_resolve_armory_weapon_mesh');
  const ecoResolverBody = extractFuncBody(ecoSrc, 'resolve_regional_banner_commander_loadout');
  const ecoProfileBody = extractFuncBody(ecoSrc, 'resolve_monster_weapon_profile');

  // Ensure ensign_pike routes to war-horn/standard resolver before generic spear/pike/halberd fallback.
  const warhornRouteIdx = npcMeshBody.indexOf('resolve_regional_warhorn_or_standard(');
  const spearRouteIdx = npcMeshBody.indexOf('id_l.contains("spear") or id_l.contains("pike") or id_l.contains("halberd")');
  assert.ok(warhornRouteIdx >= 0, '_resolve_armory_weapon_mesh must call resolve_regional_warhorn_or_standard');
  assert.ok(spearRouteIdx > warhornRouteIdx, 'warhorn/standard route must precede generic spear/pike/halberd branch');
  for (const token of ['"warhorn"', '"signal_trumpet"', '"tugh"', '"ensign_pike"', '"battle_standard"']) {
    assert.ok(npcMeshBody.includes(token), `_resolve_armory_weapon_mesh missing route token ${token}`);
  }

  // Ensure ironthorn disambiguation precedes default/loop fallback.
  const npcIronIdx = npcResolverBody.indexOf('"ironthorn"');
  const npcDefaultIdx = npcResolverBody.indexOf('return str(REGIONAL_WARHORNS_AND_STANDARDS["morningstar"])');
  assert.ok(npcIronIdx >= 0 && npcDefaultIdx > npcIronIdx, 'resolve_regional_warhorn_or_standard must check ironthorn before morningstar fallback');

  assert.ok(ecoProfileBody.includes('if REGIONAL_BANNER_COMMANDER_LOADOUTS.has(fam_key):'), 'resolve_monster_weapon_profile must check REGIONAL_BANNER_COMMANDER_LOADOUTS');
  const ecoIronIdx = ecoResolverBody.indexOf('"ironthorn"');
  const ecoLoopIdx = ecoResolverBody.indexOf('for arch_key: String in REGIONAL_BANNER_COMMANDER_LOADOUTS.keys():');
  assert.ok(ecoIronIdx >= 0 && ecoLoopIdx > ecoIronIdx, 'resolve_regional_banner_commander_loadout must disambiguate ironthorn before region substring loop');

  for (const role of ['herald', 'horn_blower', 'standard_bearer', 'captain']) {
    assert.ok(npcProfBlock.includes(`"${role}":`), `PROFESSION_ARMORY_WEAPONS missing ${role}`);
  }

  for (const [id, expected] of Object.entries(EXPECTED_STANDARD_SPECS)) {
    const link = FACTION_STANDARD_LINKS[id];
    assert.ok(link, `Missing faction link for ${id}`);
    assert.equal(expected.archetype, link.recommendedBearer, `${id} archetype mismatch vs recommendedBearer`);

    assert.ok(warhornDictBlock.includes(`"${expected.culture}": "${id}"`), `REGIONAL_WARHORNS_AND_STANDARDS missing ${expected.culture} -> ${id}`);
    assert.ok(npcProfBlock.includes(`"${expected.archetype}":`), `PROFESSION_ARMORY_WEAPONS missing ${expected.archetype}`);
    assert.ok(npcProfBlock.includes(`"${id}"`), `PROFESSION_ARMORY_WEAPONS missing ${id}`);
    assert.ok(ecoLoadoutsBlock.includes(`"${expected.archetype}":`), `REGIONAL_BANNER_COMMANDER_LOADOUTS missing ${expected.archetype}`);
    assert.ok(ecoLoadoutsBlock.includes(`"weapon_id": "${id}"`), `REGIONAL_BANNER_COMMANDER_LOADOUTS missing weapon_id ${id}`);
    assert.ok(ecoLoadoutsBlock.includes(`"faction": "${link.faction}"`), `REGIONAL_BANNER_COMMANDER_LOADOUTS missing faction ${link.faction}`);
    assert.ok(ecoLoadoutsBlock.includes(`"region": "${link.region}"`), `REGIONAL_BANNER_COMMANDER_LOADOUTS missing region ${link.region}`);
  }

  const cleanLoadouts = stripGdComments(ecoLoadoutsBlock);
  for (const m of cleanLoadouts.matchAll(/"weapon_id":\s*"([^"]+)",\s*"combat_set":\s*"([^"]*)",\s*"offhand_weapon_id":\s*"([^"]*)"/g)) {
    const [, wid, cs, offId] = m;
    assert.ok(armory[wid], `Missing main-hand item ${wid} in armory_v1.json`);
    if (armory[wid].kind === 'instrument' || armory[wid].kind === 'tool') {
      assert.equal(cs, '', `${wid} (${armory[wid].kind}) must have empty combat_set`);
    } else {
      assert.equal(cs, armory[wid].combat_set, `${wid} combat_set mismatch: ${cs} vs ${armory[wid].combat_set}`);
    }
    if (offId) {
      assert.ok(armory[offId], `Missing off-hand item ${offId} in armory_v1.json`);
      assert.equal(armory[offId].hand, 'offhand', `${offId} must have hand == 'offhand'`);
    }
  }

  const cleanNpcProf = stripGdComments(npcProfBlock);
  for (const m of cleanNpcProf.matchAll(/"(?:main_hand|off_hand|spear|tool|sidearm_weapon_id)":\s*"([^"]+)"/g)) {
    assert.ok(armory[m[1]], `Missing NPC weapon/horn/standard ${m[1]} in armory_v1.json`);
  }
});

test('3. Wave 15E touched GDScript, JS, and test files pass hygiene, delimiter, duplicate-func, ParticleProcessMaterial, and Seed*Node checks', () => {
  for (const rel of [
    'godot/scripts/npc_appearance_presenter.gd',
    'godot/scripts/seed_npc_ecology_runtime.gd',
  ]) {
    const src = readText(rel);
    const code = stripGdComments(src);
    const hygiene = findHygieneIssues(src);
    assert.equal(hygiene.spacedMiddotCount, 0, `${rel} contains spaced middots`);
    assert.equal(hygiene.emojiCount, 0, `${rel} contains Unicode emoji`);
    assert.equal(STATIC_GDEXT_TYPE_RE.test(code), false, `${rel} contains static Seed*Node annotation`);
    assert.equal(PARTICLE_PROCESS_RE.test(code), false, `${rel} contains ParticleProcessMaterial`);
    checkBalancedDelimiters(src, rel);
    checkNoDuplicateTopLevelFunctions(src, rel);
  }
  for (const rel of [
    'scripts/export/sync-wave2-6-armory.mjs',
    'tests/armory-v1-live-weapon-integration.test.js',
    'tests/wave14e-exotic-armory-wiring.test.js',
    'tests/wave15e-armory-300-milestone.test.js',
  ]) {
    const src = readText(rel);
    const hygiene = findHygieneIssues(src);
    assert.equal(hygiene.spacedMiddotCount, 0, `${rel} contains spaced middots`);
    assert.equal(hygiene.emojiCount, 0, `${rel} contains Unicode emoji`);
  }
});
