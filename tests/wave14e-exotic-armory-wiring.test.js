import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { findHygieneIssues } from '../scripts/engineering/check-repo-ssot-governance.mjs';
import { WAVE26_PACKS, buildMergedArmory } from '../scripts/export/sync-wave2-6-armory.mjs';
import {
  EXOTIC_WEAPON_FACTION_LINKS,
  EXOTIC_WEAPON_IDS,
  PACK_ID as EXOTIC_PACK_ID,
} from '../src/content/packs/weapons_tools/exotic_martial_weapons_and_flails/index.js';

const REPO_ROOT = fileURLToPath(new URL('../', import.meta.url));
const readText = (rel) => fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8');
const readJson = (rel) => JSON.parse(readText(rel));

const STATIC_GDEXT_TYPE_RE =
  /(?::\s*|->\s*|as\s+)(Seed(?:Runtime|WorldGen|Save|QuestRuntime|FluidExchange|TerrainEdits|Settlement|NpcAgent|SubsystemHub|Combat|CharacterMotion)Node)\b/;
const PARTICLE_PROCESS_RE = /\bParticleProcessMaterial\b/;
const EPS = 0.000002;
const dot = (a, b) => a.reduce((sum, v, i) => sum + v * b[i], 0);

const EXPECTED_EXOTIC_SPECS = Object.freeze({
  wpn_morningstar_sunburst_flail: {
    culture: 'morningstar',
    archetype: 'morningstar_crusader_paladin',
    kind: 'mace',
    combat_set: '1h_axe',
    hand: 'one',
    primary_side: 'right',
  },
  wpn_copperanvil_runed_war_pick: {
    culture: 'copperanvil',
    archetype: 'copperanvil_ironbreaker_captain',
    kind: 'hammer',
    combat_set: '2h_hammer',
    hand: 'two',
    primary_side: 'right',
  },
  wpn_ironthorn_spiked_morningstar: {
    culture: 'ironthorn',
    archetype: 'ironthorn_trench_vanguard',
    kind: 'mace',
    combat_set: '1h_axe',
    hand: 'one',
    primary_side: 'right',
  },
  wpn_emerald_moonleaf_war_chakram: {
    culture: 'silverwoods',
    archetype: 'emerald_bough_gale_dancer',
    kind: 'whip',
    combat_set: '1h_axe',
    hand: 'one',
    primary_side: 'right',
  },
  wpn_sunspire_gilded_katar_blade: {
    culture: 'sunspire',
    archetype: 'sunspire_citadel_duelist',
    kind: 'dagger',
    combat_set: 'dagger_dual',
    hand: 'one',
    primary_side: 'right',
  },
  wpn_deepwell_amethyst_runeblade: {
    culture: 'deepwell',
    archetype: 'deepwell_rift_warden',
    kind: 'sword',
    combat_set: '1h_sword',
    hand: 'one',
    primary_side: 'right',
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

test('1. armory_v1.json expands reproducibly to >= 294 sorted entries (190 preserved + >= 104 synced) with all 6 Wave 14C-2 exotic weapons', () => {
  const armoryPath = path.join(REPO_ROOT, 'godot/data/armory_v1.json');
  const currentText = fs.readFileSync(armoryPath, 'utf8');
  const { armory, preservedCount, addedCount } = buildMergedArmory({ armoryPath });
  const expectedAdded = WAVE26_PACKS.reduce((sum, p) => sum + p.expectedCount, 0);
  const expectedTotal = preservedCount + expectedAdded;
  assert.equal(currentText, `${JSON.stringify(armory, null, 2)}\n`);
  assert.equal(armory.schemaVersion, 1);
  assert.equal(armory.coordinateSpace, 'gltf_local_meters');
  assert.equal(preservedCount, 190);
  assert.ok(expectedAdded >= 104, `Expected at least 104 synced entries, got ${expectedAdded}`);
  assert.equal(addedCount, expectedAdded);
  assert.ok(expectedTotal >= 294, `Expected at least 294 total entries, got ${expectedTotal}`);
  assert.equal(armory.count, expectedTotal);

  const keys = Object.keys(armory.entries);
  assert.equal(keys.length, expectedTotal);
  assert.deepEqual(
    keys,
    [...keys].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0))
  );

  const exoticPack = WAVE26_PACKS.find((p) => p.packId === EXOTIC_PACK_ID);
  assert.ok(exoticPack, `WAVE26_PACKS missing ${EXOTIC_PACK_ID}`);
  assert.equal(exoticPack.expectedCount, 6);
  assert.equal(exoticPack.entries.length, 6);
  assert.deepEqual(
    exoticPack.entries.map((e) => e.id).sort(),
    [...EXOTIC_WEAPON_IDS].sort()
  );

  for (const [id, expected] of Object.entries(EXPECTED_EXOTIC_SPECS)) {
    const entry = armory.entries[id];
    assert.ok(entry, `Missing ${id} in armory_v1.json`);
    assert.equal(entry.pack_id, 'pack_exotic_martial_weapons_and_flails');
    assert.equal(entry.kind, expected.kind);
    assert.equal(entry.combat_set, expected.combat_set);
    assert.equal(entry.hand, expected.hand);
    assert.equal(entry.primary_side, expected.primary_side);
    assert.equal(entry.glb_path, `res://assets/catalog/${id}.glb`);
    assert.ok(Array.isArray(entry.grip_m) && entry.grip_m.length === 3 && entry.grip_m.every(Number.isFinite));
    assert.ok(Array.isArray(entry.tip_m) && entry.tip_m.length === 3 && entry.tip_m.every(Number.isFinite));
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

test('2. All 6 Wave 14C-2 exotic martial weapons are live-wired in npc_appearance_presenter.gd and seed_npc_ecology_runtime.gd', () => {
  const armory = readJson('godot/data/armory_v1.json').entries;
  const npcSrc = readText('godot/scripts/npc_appearance_presenter.gd');
  const ecoSrc = readText('godot/scripts/seed_npc_ecology_runtime.gd');

  const exoticDictBlock = extractConstBlock(npcSrc, 'REGIONAL_EXOTIC_MARTIAL_WEAPONS', '{', '}');
  const npcProfBlock = extractConstBlock(npcSrc, 'PROFESSION_ARMORY_WEAPONS', '{', '}');
  const ecoLoadoutsBlock = extractConstBlock(ecoSrc, 'REGIONAL_EXOTIC_MARTIAL_LOADOUTS', '{', '}');

  const npcResolverBody = extractFuncBody(npcSrc, 'resolve_regional_exotic_weapon');
  const npcMeshBody = extractFuncBody(npcSrc, '_resolve_armory_weapon_mesh');
  const ecoResolverBody = extractFuncBody(ecoSrc, 'resolve_regional_exotic_loadout');
  const ecoProfileBody = extractFuncBody(ecoSrc, 'resolve_monster_weapon_profile');

  assert.ok(npcMeshBody.includes('resolve_regional_exotic_weapon('), '_resolve_armory_weapon_mesh must call resolve_regional_exotic_weapon');
  assert.ok(ecoProfileBody.includes('if REGIONAL_EXOTIC_MARTIAL_LOADOUTS.has(fam_key):'), 'resolve_monster_weapon_profile must check REGIONAL_EXOTIC_MARTIAL_LOADOUTS');

  // Verify ironthorn/spiked_morningstar disambiguation precedes morningstar fallback/loop.
  const npcIronIdx = npcResolverBody.indexOf('"ironthorn"');
  const npcDefaultIdx = npcResolverBody.indexOf('return str(REGIONAL_EXOTIC_MARTIAL_WEAPONS["morningstar"])');
  assert.ok(npcIronIdx >= 0 && npcDefaultIdx > npcIronIdx, 'resolve_regional_exotic_weapon must check ironthorn before morningstar fallback');

  const ecoIronIdx = ecoResolverBody.indexOf('"ironthorn"');
  const ecoLoopIdx = ecoResolverBody.indexOf('for arch_key: String in REGIONAL_EXOTIC_MARTIAL_LOADOUTS.keys():');
  assert.ok(ecoIronIdx >= 0 && ecoLoopIdx > ecoIronIdx, 'resolve_regional_exotic_loadout must disambiguate ironthorn before region substring loop');

  for (const [id, expected] of Object.entries(EXPECTED_EXOTIC_SPECS)) {
    const link = EXOTIC_WEAPON_FACTION_LINKS[id];
    assert.ok(link, `Missing faction link for ${id}`);
    assert.equal(expected.archetype, link.recommendedBearer, `${id} archetype mismatch vs recommendedBearer`);

    assert.ok(exoticDictBlock.includes(`"${expected.culture}": "${id}"`), `REGIONAL_EXOTIC_MARTIAL_WEAPONS missing ${expected.culture} -> ${id}`);
    assert.ok(npcProfBlock.includes(`"${expected.archetype}":`), `PROFESSION_ARMORY_WEAPONS missing ${expected.archetype}`);
    assert.ok(npcProfBlock.includes(`"${id}"`), `PROFESSION_ARMORY_WEAPONS missing ${id}`);
    assert.ok(ecoLoadoutsBlock.includes(`"${expected.archetype}":`), `REGIONAL_EXOTIC_MARTIAL_LOADOUTS missing ${expected.archetype}`);
    assert.ok(ecoLoadoutsBlock.includes(`"weapon_id": "${id}"`), `REGIONAL_EXOTIC_MARTIAL_LOADOUTS missing weapon_id ${id}`);
    assert.ok(ecoLoadoutsBlock.includes(`"faction": "${link.faction}"`), `REGIONAL_EXOTIC_MARTIAL_LOADOUTS missing faction ${link.faction}`);
    assert.ok(ecoLoadoutsBlock.includes(`"region": "${link.region}"`), `REGIONAL_EXOTIC_MARTIAL_LOADOUTS missing region ${link.region}`);
  }

  const cleanLoadouts = stripGdComments(ecoLoadoutsBlock);
  for (const m of cleanLoadouts.matchAll(/"weapon_id":\s*"([^"]+)",\s*"combat_set":\s*"([^"]+)",\s*"offhand_weapon_id":\s*"([^"]*)"/g)) {
    const [, wid, cs, offId] = m;
    assert.ok(armory[wid], `Missing main-hand weapon ${wid} in armory_v1.json`);
    assert.equal(cs, armory[wid].combat_set, `${wid} combat_set mismatch: ${cs} vs ${armory[wid].combat_set}`);
    if (offId) {
      assert.ok(armory[offId], `Missing off-hand weapon ${offId} in armory_v1.json`);
      assert.equal(armory[offId].hand, 'offhand', `${offId} must have hand == 'offhand'`);
    }
  }

  const cleanNpcProf = stripGdComments(npcProfBlock);
  for (const m of cleanNpcProf.matchAll(/"(?:main_hand|off_hand|spear|tool)":\s*"([^"]+)"/g)) {
    assert.ok(armory[m[1]], `Missing NPC weapon/relic ${m[1]} in armory_v1.json`);
  }
});

test('3. Wave 14E touched GDScript, JS, and test files pass hygiene, delimiter, duplicate-func, ParticleProcessMaterial, and Seed*Node checks', () => {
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
  ]) {
    const src = readText(rel);
    const hygiene = findHygieneIssues(src);
    assert.equal(hygiene.spacedMiddotCount, 0, `${rel} contains spaced middots`);
    assert.equal(hygiene.emojiCount, 0, `${rel} contains Unicode emoji`);
  }
});
