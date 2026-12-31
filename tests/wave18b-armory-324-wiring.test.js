import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { findHygieneIssues } from '../scripts/engineering/check-repo-ssot-governance.mjs';
import { WAVE26_PACKS, buildMergedArmory } from '../scripts/export/sync-wave2-6-armory.mjs';
import {
  ARMORY_SOCKET_SPECS as SWD_SOCKET_SPECS,
  PACK_ID as SWD_PACK_ID,
  REGIONAL_SWORD_IDS,
  REGIONAL_SWORD_SPECS,
  REGIONAL_SWORD_WEAPON_LINKS,
} from '../src/content/packs/weapons_tools/regional_longswords_sabers_and_rapiers/index.js';
import {
  ARMORY_SOCKET_SPECS as MCE_SOCKET_SPECS,
  PACK_ID as MCE_PACK_ID,
  REGIONAL_MACE_WEAPON_IDS,
  REGIONAL_MACE_WEAPON_LINKS,
} from '../src/content/packs/weapons_tools/regional_maces_warhammers_and_scepters/index.js';

const REPO_ROOT = fileURLToPath(new URL('../', import.meta.url));
const readText = (rel) => fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8');
const readJson = (rel) => JSON.parse(readText(rel));

const STATIC_GDEXT_TYPE_RE =
  /(?::\s*|->\s*|as\s+)(Seed(?:Runtime|WorldGen|Save|QuestRuntime|FluidExchange|TerrainEdits|Settlement|NpcAgent|SubsystemHub|Combat|CharacterMotion)Node)\b/;
const PARTICLE_PROCESS_RE = /\bParticleProcessMaterial\b/;
const EPS = 0.000002;
const dot = (a, b) => a.reduce((sum, v, i) => sum + v * b[i], 0);

const EXPECTED_SWORD_SPECS = Object.freeze({
  swd_morningstar_dawnbreaker_arming_sword: {
    culture: 'morningstar',
    archetype: 'morningstar_dawnbreaker_knight',
    kind: 'sword',
    combat_set: '1h_sword',
    hand: 'one',
    primary_side: 'right',
    offhand: 'shd_morningstar_suncrest_heater_shield',
  },
  swd_ironthorn_frostbite_broadsword: {
    culture: 'ironthorn',
    archetype: 'ironthorn_frostbite_warden',
    kind: 'sword',
    combat_set: '1h_sword',
    hand: 'one',
    primary_side: 'right',
    offhand: 'rga_frostgate_glacier_tower_shield',
  },
  swd_copperanvil_runed_shortsword_gladius: {
    culture: 'copperanvil',
    archetype: 'copperanvil_gladius_legionnaire',
    kind: 'sword',
    combat_set: '1h_sword',
    hand: 'one',
    primary_side: 'right',
    offhand: 'shd_copperanvil_riveted_tower_bulwark',
  },
  swd_sunspire_crescent_shamshir_saber: {
    culture: 'sunspire',
    archetype: 'sunspire_crescent_cavalier',
    kind: 'sword',
    combat_set: '1h_sword',
    hand: 'one',
    primary_side: 'right',
    offhand: '',
  },
  swd_silverwoods_moonleaf_estoc_rapier: {
    culture: 'silverwoods',
    archetype: 'silverwoods_moonleaf_duelist',
    kind: 'sword',
    combat_set: '1h_sword',
    hand: 'one',
    primary_side: 'right',
    offhand: '',
  },
  swd_greyharbor_admiral_basket_cutlass: {
    culture: 'greyharbor',
    archetype: 'greyharbor_admiral_captain',
    kind: 'sword',
    combat_set: '1h_sword',
    hand: 'one',
    primary_side: 'right',
    offhand: 'c5_wt_shd_greyharbor_compass_brass_buckler',
  },
});

const EXPECTED_MACE_SPECS = Object.freeze({
  mce_morningstar_sunburst_flanged_mace: {
    culture: 'morningstar',
    archetype: 'morningstar_sun_paladin',
    kind: 'mace',
    combat_set: '1h_axe',
    hand: 'one',
    primary_side: 'right',
    offhand: 'shd_morningstar_suncrest_heater_shield',
  },
  mce_ironthorn_glacier_spiked_morningstar: {
    culture: 'ironthorn',
    archetype: 'ironthorn_glacier_warden',
    kind: 'mace',
    combat_set: '1h_axe',
    hand: 'one',
    primary_side: 'right',
    offhand: 'rga_frostgate_glacier_tower_shield',
  },
  mce_copperanvil_runed_forge_warhammer: {
    culture: 'copperanvil',
    archetype: 'copperanvil_hearth_breaker',
    kind: 'mace',
    combat_set: '1h_axe',
    hand: 'one',
    primary_side: 'right',
    offhand: 'shd_copperanvil_riveted_tower_bulwark',
  },
  mce_sunspire_solar_lotus_scepter: {
    culture: 'sunspire',
    archetype: 'sunspire_solar_vizier',
    kind: 'mace',
    combat_set: '1h_axe',
    hand: 'one',
    primary_side: 'right',
    offhand: '',
  },
  mce_silverwoods_ironwood_druid_shillelagh: {
    culture: 'silverwoods',
    archetype: 'silverwoods_thorn_druid',
    kind: 'club',
    combat_set: '1h_axe',
    hand: 'one',
    primary_side: 'right',
    offhand: 'off_emeraldbough_spirit_bloom_totem',
  },
  mce_greyharbor_boarding_belaying_maul: {
    culture: 'greyharbor',
    archetype: 'greyharbor_deck_bosun',
    kind: 'mace',
    combat_set: '1h_axe',
    hand: 'one',
    primary_side: 'right',
    offhand: 'c5_wt_shd_greyharbor_compass_brass_buckler',
  },
});

const SWORD_SPEC_BY_ID = Object.fromEntries(REGIONAL_SWORD_SPECS.map((s) => [s.id, s]));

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

function assertCalibratedWeaponEntry(entry, sourceSpec, expected, packId, id) {
  assert.ok(entry, `Missing ${id} in armory_v1.json`);
  assert.ok(sourceSpec, `Missing ${id} in ARMORY_SOCKET_SPECS`);
  assert.equal(entry.pack_id, packId);
  assert.equal(entry.kind, expected.kind);
  assert.equal(entry.combat_set, expected.combat_set);
  assert.equal(entry.hand, expected.hand);
  assert.equal(entry.primary_side, expected.primary_side);
  assert.equal(entry.glb_path, `res://assets/catalog/${id}.glb`);
  assert.ok(Array.isArray(entry.grip_m) && entry.grip_m.length === 3 && entry.grip_m.every(Number.isFinite));
  assert.ok(Array.isArray(entry.tip_m) && entry.tip_m.length === 3 && entry.tip_m.every(Number.isFinite));
  assert.deepEqual(entry.grip_m, sourceSpec.grip_m);
  assert.deepEqual(entry.tip_m, sourceSpec.tip_m);
  assert.deepEqual(entry.secondary_m, []);
  assert.ok(Math.abs(Math.hypot(...entry.axis_m) - 1) < EPS, `${id}.axis_m not unit length`);
  assert.ok(Math.abs(Math.hypot(...entry.face_m) - 1) < EPS, `${id}.face_m not unit length`);
  assert.ok(Math.abs(dot(entry.axis_m, entry.face_m)) < EPS, `${id} frame not orthonormal`);
  for (let i = 0; i < 3; i += 1) {
    assert.ok(Number.isFinite(entry.bounds_min_m[i]) && Number.isFinite(entry.bounds_max_m[i]));
    assert.ok(entry.bounds_min_m[i] <= entry.bounds_max_m[i]);
  }
  const hygiene = findHygieneIssues(entry.label);
  assert.equal(hygiene.spacedMiddotCount, 0);
  assert.equal(hygiene.emojiCount, 0);
}

test('1. armory_v1.json reaches >= 324 unique sorted entries with all 12 Wave 17D-4/17D-2 swords and maces calibrated', () => {
  const armoryPath = path.join(REPO_ROOT, 'godot/data/armory_v1.json');
  const currentText = fs.readFileSync(armoryPath, 'utf8');
  const existingArmory = JSON.parse(currentText);
  const wave26Ids = new Set(WAVE26_PACKS.flatMap((p) => p.entries.map((e) => e.id)));
  const expectedPreserved = Object.keys(existingArmory.entries).filter((id) => !wave26Ids.has(id)).length;
  const { armory, preservedCount, addedCount } = buildMergedArmory({ armoryPath });
  assert.equal(currentText, `${JSON.stringify(armory, null, 2)}\n`);
  assert.equal(armory.schemaVersion, 1);
  assert.equal(armory.coordinateSpace, 'gltf_local_meters');
  assert.ok(preservedCount >= 190, `Expected at least 190 preserved entries, got ${preservedCount}`);
  assert.equal(preservedCount, expectedPreserved);
  assert.ok(addedCount >= 134, `Expected >= 134 synced entries, got ${addedCount}`);
  assert.ok(armory.count >= 324, `Expected >= 324 total entries, got ${armory.count}`);

  const keys = Object.keys(armory.entries);
  assert.equal(keys.length, armory.count);
  assert.equal(new Set(keys).size, keys.length, 'armory_v1.json must have zero duplicate IDs');
  assert.deepEqual(
    keys,
    [...keys].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0))
  );

  const swdPack = WAVE26_PACKS.find((p) => p.packId === SWD_PACK_ID);
  assert.ok(swdPack, `WAVE26_PACKS missing ${SWD_PACK_ID}`);
  assert.equal(swdPack.expectedCount, 6);
  assert.equal(swdPack.entries.length, 6);
  assert.deepEqual(
    swdPack.entries.map((e) => e.id).sort(),
    [...REGIONAL_SWORD_IDS].sort()
  );

  const mcePack = WAVE26_PACKS.find((p) => p.packId === MCE_PACK_ID);
  assert.ok(mcePack, `WAVE26_PACKS missing ${MCE_PACK_ID}`);
  assert.equal(mcePack.expectedCount, 6);
  assert.equal(mcePack.entries.length, 6);
  assert.deepEqual(
    mcePack.entries.map((e) => e.id).sort(),
    [...REGIONAL_MACE_WEAPON_IDS].sort()
  );

  for (const [id, expected] of Object.entries(EXPECTED_SWORD_SPECS)) {
    assertCalibratedWeaponEntry(armory.entries[id], SWD_SOCKET_SPECS[id], expected, SWD_PACK_ID, id);
    assert.ok(REGIONAL_SWORD_WEAPON_LINKS[id], `Missing sword link for ${id}`);
  }

  for (const [id, expected] of Object.entries(EXPECTED_MACE_SPECS)) {
    assertCalibratedWeaponEntry(armory.entries[id], MCE_SOCKET_SPECS[id], expected, MCE_PACK_ID, id);
    assert.ok(REGIONAL_MACE_WEAPON_LINKS[id], `Missing mace link for ${id}`);
  }
});

test('2. All 12 Wave 17D-4/17D-2 regional swords and maces/warhammers are live-wired in npc_appearance_presenter.gd and seed_npc_ecology_runtime.gd', () => {
  const armory = readJson('godot/data/armory_v1.json').entries;
  const npcSrc = readText('godot/scripts/npc_appearance_presenter.gd');
  const ecoSrc = readText('godot/scripts/seed_npc_ecology_runtime.gd');

  const swdDictBlock = extractConstBlock(npcSrc, 'REGIONAL_LONGSWORDS_AND_BLADES', '{', '}');
  const mceDictBlock = extractConstBlock(npcSrc, 'REGIONAL_MACES_AND_WARHAMMERS', '{', '}');
  const npcProfBlock = extractConstBlock(npcSrc, 'PROFESSION_ARMORY_WEAPONS', '{', '}');
  const ecoSwdBlock = extractConstBlock(ecoSrc, 'REGIONAL_SWORD_LOADOUTS', '{', '}');
  const ecoMceBlock = extractConstBlock(ecoSrc, 'REGIONAL_MACE_LOADOUTS', '{', '}');

  const npcSwdResolverBody = extractFuncBody(npcSrc, 'resolve_regional_sword');
  const npcMceResolverBody = extractFuncBody(npcSrc, 'resolve_regional_mace_or_hammer');
  const npcMeshBody = extractFuncBody(npcSrc, '_resolve_armory_weapon_mesh');
  const ecoSwdResolverBody = extractFuncBody(ecoSrc, 'resolve_regional_sword_loadout');
  const ecoMceResolverBody = extractFuncBody(ecoSrc, 'resolve_regional_mace_loadout');
  const ecoProfileBody = extractFuncBody(ecoSrc, 'resolve_monster_weapon_profile');

  // Ensure regional mace route precedes legacy hammer/mace fallback while preserving exotic precedence.
  const exoticRouteIdx = npcMeshBody.indexOf('resolve_regional_exotic_weapon(');
  const mceRouteIdx = npcMeshBody.indexOf('resolve_regional_mace_or_hammer(');
  const legacyHammerIdx = npcMeshBody.indexOf('"c2_wep_copperanvil_runic_warhammer"');
  assert.ok(exoticRouteIdx >= 0 && mceRouteIdx > exoticRouteIdx, 'exotic weapon route must keep precedence over regional mace route');
  assert.ok(legacyHammerIdx > mceRouteIdx, 'regional mace route must precede legacy hammer/mace fallback');

  // Ensure regional sword route sits after skirmisher arms and before generic agile blades.
  const skmRouteIdx = npcMeshBody.indexOf('resolve_regional_skirmisher_arm(');
  const swdRouteIdx = npcMeshBody.indexOf('resolve_regional_sword(');
  const bladeRouteIdx = npcMeshBody.indexOf('resolve_regional_agile_blade(');
  assert.ok(skmRouteIdx >= 0 && swdRouteIdx > skmRouteIdx, 'skirmisher arm route must keep precedence over regional sword route');
  assert.ok(bladeRouteIdx > swdRouteIdx, 'regional sword route must precede generic agile blade fallback');

  // Ensure ironthorn disambiguation precedes morningstar fallback / loop in all 4 resolvers.
  assert.ok(
    npcSwdResolverBody.indexOf('"ironthorn"') >= 0 &&
    npcSwdResolverBody.indexOf('return str(REGIONAL_LONGSWORDS_AND_BLADES["morningstar"])') > npcSwdResolverBody.indexOf('"ironthorn"')
  );
  assert.ok(
    npcMceResolverBody.indexOf('"ironthorn"') >= 0 &&
    npcMceResolverBody.indexOf('return str(REGIONAL_MACES_AND_WARHAMMERS["morningstar"])') > npcMceResolverBody.indexOf('"ironthorn"')
  );
  assert.ok(
    ecoSwdResolverBody.indexOf('"ironthorn"') >= 0 &&
    ecoSwdResolverBody.indexOf('for arch_key: String in REGIONAL_SWORD_LOADOUTS.keys():') > ecoSwdResolverBody.indexOf('"ironthorn"')
  );
  assert.ok(
    ecoMceResolverBody.indexOf('"ironthorn"') >= 0 &&
    ecoMceResolverBody.indexOf('for arch_key: String in REGIONAL_MACE_LOADOUTS.keys():') > ecoMceResolverBody.indexOf('"ironthorn"')
  );

  // Preserve Wave 11-17 loadout hook precedence ahead of Wave 18B sword and mace loadouts.
  const grmHookIdx = ecoProfileBody.indexOf('if REGIONAL_ELEMENTAL_GRIMOIRE_LOADOUTS.has(fam_key):');
  const swdHookIdx = ecoProfileBody.indexOf('if REGIONAL_SWORD_LOADOUTS.has(fam_key):');
  const mceHookIdx = ecoProfileBody.indexOf('if REGIONAL_MACE_LOADOUTS.has(fam_key):');
  assert.ok(grmHookIdx >= 0 && swdHookIdx > grmHookIdx, 'REGIONAL_ELEMENTAL_GRIMOIRE_LOADOUTS must precede REGIONAL_SWORD_LOADOUTS');
  assert.ok(mceHookIdx > swdHookIdx, 'resolve_monster_weapon_profile missing REGIONAL_MACE_LOADOUTS hook after REGIONAL_SWORD_LOADOUTS');

  for (const role of ['guard', 'paladin', 'captain', 'cleric', 'blacksmith', 'smith', 'druid', 'harbor', 'sailor', 'champion', 'duelist']) {
    assert.ok(npcProfBlock.includes(`"${role}":`), `PROFESSION_ARMORY_WEAPONS missing ${role}`);
  }

  for (const [id, expected] of Object.entries(EXPECTED_SWORD_SPECS)) {
    const spec = SWORD_SPEC_BY_ID[id];
    assert.ok(spec, `Missing sword spec for ${id}`);
    assert.ok(swdDictBlock.includes(`"${expected.culture}": "${id}"`), `REGIONAL_LONGSWORDS_AND_BLADES missing ${expected.culture} -> ${id}`);
    assert.ok(npcProfBlock.includes(`"${expected.archetype}":`), `PROFESSION_ARMORY_WEAPONS missing ${expected.archetype}`);
    assert.ok(npcProfBlock.includes(`"${id}"`), `PROFESSION_ARMORY_WEAPONS missing ${id}`);
    assert.ok(ecoSwdBlock.includes(`"${expected.archetype}":`), `REGIONAL_SWORD_LOADOUTS missing ${expected.archetype}`);
    assert.ok(ecoSwdBlock.includes(`"weapon_id": "${id}"`), `REGIONAL_SWORD_LOADOUTS missing weapon_id ${id}`);
    assert.ok(ecoSwdBlock.includes(`"faction": "${spec.faction}"`), `REGIONAL_SWORD_LOADOUTS missing faction ${spec.faction}`);
    assert.ok(ecoSwdBlock.includes(`"region": "${spec.region}"`), `REGIONAL_SWORD_LOADOUTS missing region ${spec.region}`);
    if (expected.offhand) {
      assert.equal(armory[expected.offhand].hand, 'offhand');
    }
  }

  for (const [id, expected] of Object.entries(EXPECTED_MACE_SPECS)) {
    const link = REGIONAL_MACE_WEAPON_LINKS[id];
    assert.ok(link, `Missing mace link for ${id}`);
    assert.equal(expected.archetype, link.recommendedBearer);
    assert.ok(mceDictBlock.includes(`"${expected.culture}": "${id}"`), `REGIONAL_MACES_AND_WARHAMMERS missing ${expected.culture} -> ${id}`);
    assert.ok(npcProfBlock.includes(`"${expected.archetype}":`), `PROFESSION_ARMORY_WEAPONS missing ${expected.archetype}`);
    assert.ok(npcProfBlock.includes(`"${id}"`), `PROFESSION_ARMORY_WEAPONS missing ${id}`);
    assert.ok(ecoMceBlock.includes(`"${expected.archetype}":`), `REGIONAL_MACE_LOADOUTS missing ${expected.archetype}`);
    assert.ok(ecoMceBlock.includes(`"weapon_id": "${id}"`), `REGIONAL_MACE_LOADOUTS missing weapon_id ${id}`);
    assert.ok(ecoMceBlock.includes(`"faction": "${link.faction}"`), `REGIONAL_MACE_LOADOUTS missing faction ${link.faction}`);
    assert.ok(ecoMceBlock.includes(`"region": "${link.region}"`), `REGIONAL_MACE_LOADOUTS missing region ${link.region}`);
    if (expected.offhand) {
      assert.equal(armory[expected.offhand].hand, 'offhand');
    }
  }

  const cleanSwd = stripGdComments(ecoSwdBlock);
  for (const m of cleanSwd.matchAll(/"weapon_id":\s*"([^"]+)",\s*"combat_set":\s*"([^"]*)",\s*"offhand_weapon_id":\s*"([^"]*)"/g)) {
    const [, wid, cs, offId] = m;
    assert.ok(armory[wid], `Missing sword weapon ${wid}`);
    assert.equal(cs, armory[wid].combat_set, `${wid} combat_set mismatch`);
    if (offId) {
      assert.ok(armory[offId], `Missing sword off-hand ${offId}`);
      assert.equal(armory[offId].hand, 'offhand');
    }
  }

  const cleanMce = stripGdComments(ecoMceBlock);
  for (const m of cleanMce.matchAll(/"weapon_id":\s*"([^"]+)",\s*"combat_set":\s*"([^"]*)",\s*"offhand_weapon_id":\s*"([^"]*)"/g)) {
    const [, wid, cs, offId] = m;
    assert.ok(armory[wid], `Missing mace weapon ${wid}`);
    assert.equal(cs, armory[wid].combat_set, `${wid} combat_set mismatch`);
    if (offId) {
      assert.ok(armory[offId], `Missing mace off-hand ${offId}`);
      assert.equal(armory[offId].hand, 'offhand');
    }
  }
});

test('3. Wave 18B-1 touched GDScript, JS, and test files pass hygiene, delimiter, duplicate-func, ParticleProcessMaterial, and Seed*Node checks', () => {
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
    'tests/wave18b-armory-324-wiring.test.js',
  ]) {
    const src = readText(rel);
    const hygiene = findHygieneIssues(src);
    assert.equal(hygiene.spacedMiddotCount, 0, `${rel} contains spaced middots`);
    assert.equal(hygiene.emojiCount, 0, `${rel} contains Unicode emoji`);
  }
});
