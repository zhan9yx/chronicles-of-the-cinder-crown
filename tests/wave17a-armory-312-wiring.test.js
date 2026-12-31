import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { findHygieneIssues } from '../scripts/engineering/check-repo-ssot-governance.mjs';
import { WAVE26_PACKS, buildMergedArmory } from '../scripts/export/sync-wave2-6-armory.mjs';
import {
  ARMORY_SOCKET_SPECS as SKM_SOCKET_SPECS,
  PACK_ID as SKM_PACK_ID,
  SKIRMISHER_WEAPON_IDS,
  SKIRMISHER_WEAPON_LINKS,
} from '../src/content/packs/weapons_tools/regional_dual_blades_and_throwing_arms/index.js';
import {
  ARMORY_SOCKET_SPECS as GRM_SOCKET_SPECS,
  ELEMENTAL_GRIMOIRE_IDS,
  ELEMENTAL_GRIMOIRE_LINKS,
  PACK_ID as GRM_PACK_ID,
} from '../src/content/packs/weapons_tools/elemental_grimoires_and_spell_focuses/index.js';

const REPO_ROOT = fileURLToPath(new URL('../', import.meta.url));
const readText = (rel) => fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8');
const readJson = (rel) => JSON.parse(readText(rel));

const STATIC_GDEXT_TYPE_RE =
  /(?::\s*|->\s*|as\s+)(Seed(?:Runtime|WorldGen|Save|QuestRuntime|FluidExchange|TerrainEdits|Settlement|NpcAgent|SubsystemHub|Combat|CharacterMotion)Node)\b/;
const PARTICLE_PROCESS_RE = /\bParticleProcessMaterial\b/;
const EPS = 0.000002;
const dot = (a, b) => a.reduce((sum, v, i) => sum + v * b[i], 0);

const EXPECTED_SKIRMISHER_SPECS = Object.freeze({
  skm_ironthorn_frost_francisca_axe: {
    culture: 'ironthorn',
    archetype: 'ironthorn_frost_skirmisher',
    kind: 'axe',
    combat_set: '1h_axe',
    hand: 'one',
    primary_side: 'right',
    offhand: '',
  },
  skm_silverwoods_leafguard_sai_blade: {
    culture: 'silverwoods',
    archetype: 'silverwoods_glade_shadow',
    kind: 'dagger',
    combat_set: 'dagger_dual',
    hand: 'one',
    primary_side: 'right',
    offhand: '',
  },
  skm_sunspire_curved_jambiya_dagger: {
    culture: 'sunspire',
    archetype: 'sunspire_dune_assassin',
    kind: 'dagger',
    combat_set: 'dagger_dual',
    hand: 'one',
    primary_side: 'right',
    offhand: '',
  },
  skm_copperanvil_runed_miners_hatchet: {
    culture: 'copperanvil',
    archetype: 'copperanvil_tunnel_ranger',
    kind: 'axe',
    combat_set: '1h_axe',
    hand: 'one',
    primary_side: 'right',
    offhand: 'off_copperanvil_deepdelve_miners_lamp',
  },
  skm_greyharbor_boarding_parrying_dirk: {
    culture: 'greyharbor',
    archetype: 'greyharbor_marine_corsair',
    kind: 'dagger',
    combat_set: 'dagger_dual',
    hand: 'one',
    primary_side: 'right',
    offhand: 'c5_wt_shd_greyharbor_compass_brass_buckler',
  },
  skm_morningstar_sunburst_main_gauche: {
    culture: 'morningstar',
    archetype: 'morningstar_court_duelist',
    kind: 'dagger',
    combat_set: 'dagger_dual',
    hand: 'one',
    primary_side: 'right',
    offhand: '',
  },
});

const EXPECTED_GRIMOIRE_SPECS = Object.freeze({
  grm_cinder_pyromancy_ember_codex: {
    culture: 'cinder_abyss',
    archetype: 'cinder_cult_pyromancer',
    spellSchool: 'fire',
    kind: 'shield',
    combat_set: 'sword_shield',
    hand: 'offhand',
    primary_side: 'left',
    mainHand: 'arc_wep_pyroclasm_ember_wand',
  },
  grm_frostpeak_cryomancy_rime_tome: {
    culture: 'frostpeak',
    archetype: 'frostpeak_rime_weaver',
    spellSchool: 'frost',
    kind: 'shield',
    combat_set: 'sword_shield',
    hand: 'offhand',
    primary_side: 'left',
    mainHand: 'arc_wep_glacier_prism_staff',
  },
  grm_copperanvil_stormcall_coil_folio: {
    culture: 'copperanvil',
    archetype: 'copperanvil_storm_artificer',
    spellSchool: 'lightning',
    kind: 'shield',
    combat_set: 'sword_shield',
    hand: 'offhand',
    primary_side: 'left',
    mainHand: 'arc_wep_tempest_copper_coil_staff',
  },
  grm_silverwoods_verdant_bloom_codex: {
    culture: 'silverwoods',
    archetype: 'silverwoods_archdruid',
    spellSchool: 'nature',
    kind: 'shield',
    combat_set: 'sword_shield',
    hand: 'offhand',
    primary_side: 'left',
    mainHand: 'arc_wep_emerald_briar_heart_staff',
  },
  grm_drow_umbral_eclipse_grimoire: {
    culture: 'underdark',
    archetype: 'drow_eclipse_arcanist',
    spellSchool: 'shadow',
    kind: 'shield',
    combat_set: 'sword_shield',
    hand: 'offhand',
    primary_side: 'left',
    mainHand: 'arc_wep_void_obsidian_wand',
  },
  grm_silver_spire_astral_starchart_folio: {
    culture: 'silver_spire',
    archetype: 'silver_spire_archmage',
    spellSchool: 'arcane',
    kind: 'shield',
    combat_set: 'sword_shield',
    hand: 'offhand',
    primary_side: 'left',
    mainHand: 'arc_wep_astral_orrery_scepter',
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

test('1. armory_v1.json reaches >= 312 unique sorted entries with all 12 Wave 16C-3/16E-4 arms and grimoires calibrated', () => {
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
  assert.ok(addedCount >= 122, `Expected >= 122 synced entries, got ${addedCount}`);
  assert.ok(armory.count >= 312, `Expected >= 312 total entries, got ${armory.count}`);

  const keys = Object.keys(armory.entries);
  assert.equal(keys.length, armory.count);
  assert.equal(new Set(keys).size, keys.length, 'armory_v1.json must have zero duplicate IDs');
  assert.deepEqual(
    keys,
    [...keys].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0))
  );

  const skmPack = WAVE26_PACKS.find((p) => p.packId === SKM_PACK_ID);
  assert.ok(skmPack, `WAVE26_PACKS missing ${SKM_PACK_ID}`);
  assert.equal(skmPack.expectedCount, 6);
  assert.equal(skmPack.entries.length, 6);
  assert.deepEqual(
    skmPack.entries.map((e) => e.id).sort(),
    [...SKIRMISHER_WEAPON_IDS].sort()
  );

  const grmPack = WAVE26_PACKS.find((p) => p.packId === GRM_PACK_ID);
  assert.ok(grmPack, `WAVE26_PACKS missing ${GRM_PACK_ID}`);
  assert.equal(grmPack.expectedCount, 6);
  assert.equal(grmPack.entries.length, 6);
  assert.deepEqual(
    grmPack.entries.map((e) => e.id).sort(),
    [...ELEMENTAL_GRIMOIRE_IDS].sort()
  );

  for (const [id, expected] of Object.entries(EXPECTED_SKIRMISHER_SPECS)) {
    const entry = armory.entries[id];
    const sourceSpec = SKM_SOCKET_SPECS[id];
    assert.ok(entry, `Missing ${id} in armory_v1.json`);
    assert.ok(sourceSpec, `Missing ${id} in SKM_SOCKET_SPECS`);
    assert.equal(entry.pack_id, SKM_PACK_ID);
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
    assert.ok(Math.abs(Math.hypot(...entry.axis_m) - 1) < EPS);
    assert.ok(Math.abs(Math.hypot(...entry.face_m) - 1) < EPS);
    assert.ok(Math.abs(dot(entry.axis_m, entry.face_m)) < EPS);
    for (let i = 0; i < 3; i += 1) {
      assert.ok(Number.isFinite(entry.bounds_min_m[i]) && Number.isFinite(entry.bounds_max_m[i]));
      assert.ok(entry.bounds_min_m[i] <= entry.bounds_max_m[i]);
    }
    const hygiene = findHygieneIssues(entry.label);
    assert.equal(hygiene.spacedMiddotCount, 0);
    assert.equal(hygiene.emojiCount, 0);
  }

  for (const [id, expected] of Object.entries(EXPECTED_GRIMOIRE_SPECS)) {
    const entry = armory.entries[id];
    const sourceSpec = GRM_SOCKET_SPECS[id];
    assert.ok(entry, `Missing ${id} in armory_v1.json`);
    assert.ok(sourceSpec, `Missing ${id} in GRM_SOCKET_SPECS`);
    assert.equal(entry.pack_id, GRM_PACK_ID);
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
    assert.ok(Math.abs(Math.hypot(...entry.axis_m) - 1) < EPS);
    assert.ok(Math.abs(Math.hypot(...entry.face_m) - 1) < EPS);
    assert.ok(Math.abs(dot(entry.axis_m, entry.face_m)) < EPS);
    for (let i = 0; i < 3; i += 1) {
      assert.ok(Number.isFinite(entry.bounds_min_m[i]) && Number.isFinite(entry.bounds_max_m[i]));
      assert.ok(entry.bounds_min_m[i] <= entry.bounds_max_m[i]);
    }
    const hygiene = findHygieneIssues(entry.label);
    assert.equal(hygiene.spacedMiddotCount, 0);
    assert.equal(hygiene.emojiCount, 0);
  }
});

test('2. All 12 Wave 16C-3/16E-4 skirmisher arms and elemental grimoires are live-wired in npc_appearance_presenter.gd and seed_npc_ecology_runtime.gd', () => {
  const armory = readJson('godot/data/armory_v1.json').entries;
  const npcSrc = readText('godot/scripts/npc_appearance_presenter.gd');
  const ecoSrc = readText('godot/scripts/seed_npc_ecology_runtime.gd');

  const skmDictBlock = extractConstBlock(npcSrc, 'REGIONAL_SKIRMISHER_ARMS', '{', '}');
  const grmDictBlock = extractConstBlock(npcSrc, 'REGIONAL_ELEMENTAL_GRIMOIRES', '{', '}');
  const npcProfBlock = extractConstBlock(npcSrc, 'PROFESSION_ARMORY_WEAPONS', '{', '}');
  const ecoSkmBlock = extractConstBlock(ecoSrc, 'REGIONAL_SKIRMISHER_LOADOUTS', '{', '}');
  const ecoGrmBlock = extractConstBlock(ecoSrc, 'REGIONAL_ELEMENTAL_GRIMOIRE_LOADOUTS', '{', '}');

  const npcSkmResolverBody = extractFuncBody(npcSrc, 'resolve_regional_skirmisher_arm');
  const npcGrmResolverBody = extractFuncBody(npcSrc, 'resolve_regional_elemental_grimoire');
  const npcMeshBody = extractFuncBody(npcSrc, '_resolve_armory_weapon_mesh');
  const ecoSkmResolverBody = extractFuncBody(ecoSrc, 'resolve_regional_skirmisher_loadout');
  const ecoGrmResolverBody = extractFuncBody(ecoSrc, 'resolve_regional_elemental_grimoire_loadout');
  const ecoProfileBody = extractFuncBody(ecoSrc, 'resolve_monster_weapon_profile');

  // Ensure elemental grimoire route precedes generic grimoire/focus fallback.
  const grmRouteIdx = npcMeshBody.indexOf('resolve_regional_elemental_grimoire(');
  const genericGrmIdx = npcMeshBody.indexOf('resolve_regional_offhand_shield("silver_spire")');
  assert.ok(grmRouteIdx >= 0 && genericGrmIdx > grmRouteIdx, 'elemental grimoire route must precede generic grimoire/focus fallback');

  // Ensure skirmisher route precedes generic agile-blade fallback.
  const skmRouteIdx = npcMeshBody.indexOf('resolve_regional_skirmisher_arm(');
  const bladeRouteIdx = npcMeshBody.indexOf('resolve_regional_agile_blade(');
  assert.ok(skmRouteIdx >= 0 && bladeRouteIdx > skmRouteIdx, 'skirmisher arm route must precede generic agile blade fallback');

  // Ensure ironthorn disambiguation precedes morningstar fallback / region loop.
  assert.ok(
    npcSkmResolverBody.indexOf('"ironthorn"') >= 0 &&
    npcSkmResolverBody.indexOf('return str(REGIONAL_SKIRMISHER_ARMS["morningstar"])') > npcSkmResolverBody.indexOf('"ironthorn"')
  );
  assert.ok(
    ecoSkmResolverBody.indexOf('"ironthorn"') >= 0 &&
    ecoSkmResolverBody.indexOf('for arch_key: String in REGIONAL_SKIRMISHER_LOADOUTS.keys():') > ecoSkmResolverBody.indexOf('"ironthorn"')
  );
  assert.ok(npcGrmResolverBody.includes('"pyromancy"') && npcGrmResolverBody.includes('"starchart"'));
  assert.ok(ecoGrmResolverBody.includes('spell_school'));

  // Preserve Wave 11A-2 ranged ironthorn_frost_skirmisher precedence ahead of skirmisher loadout hook.
  const rangedHookIdx = ecoProfileBody.indexOf('if REGIONAL_RANGED_LOADOUTS.has(fam_key):');
  const skmHookIdx = ecoProfileBody.indexOf('if REGIONAL_SKIRMISHER_LOADOUTS.has(fam_key):');
  const grmHookIdx = ecoProfileBody.indexOf('if REGIONAL_ELEMENTAL_GRIMOIRE_LOADOUTS.has(fam_key):');
  assert.ok(rangedHookIdx >= 0 && skmHookIdx > rangedHookIdx, 'REGIONAL_RANGED_LOADOUTS must keep precedence over REGIONAL_SKIRMISHER_LOADOUTS');
  assert.ok(grmHookIdx >= 0, 'resolve_monster_weapon_profile missing REGIONAL_ELEMENTAL_GRIMOIRE_LOADOUTS hook');

  for (const role of ['skirmisher', 'duelist', 'corsair', 'pyromancer', 'frost_mage', 'storm_artificer', 'druid']) {
    assert.ok(npcProfBlock.includes(`"${role}":`), `PROFESSION_ARMORY_WEAPONS missing ${role}`);
  }

  for (const [id, expected] of Object.entries(EXPECTED_SKIRMISHER_SPECS)) {
    const link = SKIRMISHER_WEAPON_LINKS[id];
    assert.ok(link, `Missing link for ${id}`);
    assert.equal(expected.archetype, link.recommendedBearer);
    assert.ok(skmDictBlock.includes(`"${expected.culture}": "${id}"`), `REGIONAL_SKIRMISHER_ARMS missing ${expected.culture} -> ${id}`);
    assert.ok(npcProfBlock.includes(`"${expected.archetype}":`), `PROFESSION_ARMORY_WEAPONS missing ${expected.archetype}`);
    assert.ok(npcProfBlock.includes(`"${id}"`), `PROFESSION_ARMORY_WEAPONS missing ${id}`);
    assert.ok(ecoSkmBlock.includes(`"${expected.archetype}":`), `REGIONAL_SKIRMISHER_LOADOUTS missing ${expected.archetype}`);
    assert.ok(ecoSkmBlock.includes(`"weapon_id": "${id}"`), `REGIONAL_SKIRMISHER_LOADOUTS missing weapon_id ${id}`);
    assert.ok(ecoSkmBlock.includes(`"faction": "${link.faction}"`), `REGIONAL_SKIRMISHER_LOADOUTS missing faction ${link.faction}`);
    assert.ok(ecoSkmBlock.includes(`"region": "${link.region}"`), `REGIONAL_SKIRMISHER_LOADOUTS missing region ${link.region}`);
    if (expected.offhand) {
      assert.equal(armory[expected.offhand].hand, 'offhand');
    }
  }

  for (const [id, expected] of Object.entries(EXPECTED_GRIMOIRE_SPECS)) {
    const link = ELEMENTAL_GRIMOIRE_LINKS[id];
    assert.ok(link, `Missing link for ${id}`);
    assert.equal(expected.archetype, link.recommendedBearer);
    assert.equal(expected.spellSchool, link.spellSchool);
    assert.ok(grmDictBlock.includes(`"${expected.culture}": "${id}"`), `REGIONAL_ELEMENTAL_GRIMOIRES missing ${expected.culture} -> ${id}`);
    assert.ok(npcProfBlock.includes(`"${expected.archetype}":`), `PROFESSION_ARMORY_WEAPONS missing ${expected.archetype}`);
    assert.ok(npcProfBlock.includes(`"${id}"`), `PROFESSION_ARMORY_WEAPONS missing ${id}`);
    assert.ok(ecoGrmBlock.includes(`"${expected.archetype}":`), `REGIONAL_ELEMENTAL_GRIMOIRE_LOADOUTS missing ${expected.archetype}`);
    assert.ok(ecoGrmBlock.includes(`"offhand_weapon_id": "${id}"`), `REGIONAL_ELEMENTAL_GRIMOIRE_LOADOUTS missing offhand_weapon_id ${id}`);
    assert.ok(ecoGrmBlock.includes(`"spell_school": "${link.spellSchool}"`), `REGIONAL_ELEMENTAL_GRIMOIRE_LOADOUTS missing spell_school ${link.spellSchool}`);
    assert.ok(ecoGrmBlock.includes(`"faction": "${link.faction}"`), `REGIONAL_ELEMENTAL_GRIMOIRE_LOADOUTS missing faction ${link.faction}`);
    assert.ok(ecoGrmBlock.includes(`"region": "${link.region}"`), `REGIONAL_ELEMENTAL_GRIMOIRE_LOADOUTS missing region ${link.region}`);
    assert.ok(armory[expected.mainHand], `Missing paired main-hand ${expected.mainHand}`);
  }

  const cleanSkm = stripGdComments(ecoSkmBlock);
  for (const m of cleanSkm.matchAll(/"weapon_id":\s*"([^"]+)",\s*"combat_set":\s*"([^"]*)",\s*"offhand_weapon_id":\s*"([^"]*)"/g)) {
    const [, wid, cs, offId] = m;
    assert.ok(armory[wid], `Missing skirmisher weapon ${wid}`);
    assert.equal(cs, armory[wid].combat_set, `${wid} combat_set mismatch`);
    if (offId) {
      assert.ok(armory[offId], `Missing off-hand ${offId}`);
      assert.equal(armory[offId].hand, 'offhand');
    }
  }

  const cleanGrm = stripGdComments(ecoGrmBlock);
  for (const m of cleanGrm.matchAll(/"weapon_id":\s*"([^"]+)",\s*"combat_set":\s*"([^"]*)",\s*"offhand_weapon_id":\s*"([^"]*)"/g)) {
    const [, wid, cs, offId] = m;
    assert.ok(armory[wid], `Missing caster main-hand ${wid}`);
    assert.equal(cs, armory[wid].combat_set, `${wid} combat_set mismatch`);
    assert.ok(armory[offId], `Missing grimoire off-hand ${offId}`);
    assert.equal(armory[offId].hand, 'offhand');
  }
});

test('3. Wave 17A touched GDScript, JS, and test files pass hygiene, delimiter, duplicate-func, ParticleProcessMaterial, and Seed*Node checks', () => {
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
    'tests/wave15e-armory-300-milestone.test.js',
    'tests/wave17a-armory-312-wiring.test.js',
  ]) {
    const src = readText(rel);
    const hygiene = findHygieneIssues(src);
    assert.equal(hygiene.spacedMiddotCount, 0, `${rel} contains spaced middots`);
    assert.equal(hygiene.emojiCount, 0, `${rel} contains Unicode emoji`);
  }
});
