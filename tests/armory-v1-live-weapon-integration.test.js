import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { WAVE26_PACKS, buildMergedArmory } from '../scripts/export/sync-wave2-6-armory.mjs';

const REPO_ROOT = fileURLToPath(new URL('../', import.meta.url));
const readText = (rel) => fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8');
const readJson = (rel) => JSON.parse(readText(rel));

const SPACED_MIDDOT_RE = / \u00b7 /;
const EMOJI_RE = /\p{Extended_Pictographic}/gu;
const STATIC_GDEXT_TYPE_RE =
  /(?::\s*|->\s*|as\s+)(Seed(?:Runtime|WorldGen|Save|QuestRuntime|FluidExchange|TerrainEdits|Settlement|NpcAgent|SubsystemHub|Combat|CharacterMotion)Node)\b/;
const PARTICLE_PROCESS_RE = /\bParticleProcessMaterial\b/;
const EPS = 0.000002;
const dot = (a, b) => a.reduce((sum, v, i) => sum + v * b[i], 0);

function stripGdComments(source) {
  return source
    .split('\n')
    .map((line) => {
      const idx = line.indexOf('#');
      return idx >= 0 ? line.slice(0, idx) : line;
    })
    .join('\n');
}

function extractConstBlock(source, constName, openChar, closeChar) {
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

function assertCleanHygiene(source, relPath) {
  assert.equal(SPACED_MIDDOT_RE.test(source), false, `${relPath} contains spaced middot`);
  const emojis = (source.match(EMOJI_RE) || []).filter((ch) => {
    const cp = ch.codePointAt(0);
    return cp !== 0x00a9 && cp !== 0x00ae && cp !== 0x2122;
  });
  assert.equal(emojis.length, 0, `${relPath} contains Unicode emoji: ${emojis.join('')}`);
}

function extractAllWeaponValues(block) {
  const ids = new Set();
  const clean = stripGdComments(block);
  for (const m of clean.matchAll(/"(?:weapon_id|secondary_weapon_id|sidearm_weapon_id|offhand_weapon_id|main_hand|off_hand|spear|tool)":\s*"([^"]*)"/g)) {
    if (m[1]) ids.add(m[1]);
  }
  for (const m of clean.matchAll(/"(?:fire|frost|lightning|arcane|shadow|nature|holy|earth)":\s*"((?:arc_wep_|rga_|mra_|c\d+_)[^"]+)"/g)) {
    ids.add(m[1]);
  }
  return ids;
}

function extractFlatDictValues(block) {
  const ids = new Set();
  const clean = stripGdComments(block);
  for (const m of clean.matchAll(/"[^"]+"\s*:\s*"([^"]+)"/g)) {
    if (m[1]) ids.add(m[1]);
  }
  return ids;
}

function assertVec3(vec, label) {
  assert.ok(Array.isArray(vec) && vec.length === 3 && vec.every(Number.isFinite), label);
}

const EXPECTED_SYNCED_COUNT = WAVE26_PACKS.reduce((sum, pack) => sum + pack.expectedCount, 0);
const EXPECTED_ARMORY_COUNT = 190 + EXPECTED_SYNCED_COUNT;

test(`1. sync-wave2-6-armory.mjs --check parity and ${EXPECTED_ARMORY_COUNT} sorted entries in godot/data/armory_v1.json`, () => {
  const armoryPath = path.join(REPO_ROOT, 'godot/data/armory_v1.json');
  const currentText = fs.readFileSync(armoryPath, 'utf8');
  const { armory, preservedCount, addedCount } = buildMergedArmory({ armoryPath });
  const expectedText = `${JSON.stringify(armory, null, 2)}\n`;
  assert.equal(currentText, expectedText, 'godot/data/armory_v1.json is stale vs sync-wave2-6-armory.mjs');
  assert.equal(armory.schemaVersion, 1);
  assert.equal(armory.coordinateSpace, 'gltf_local_meters');
  assert.equal(preservedCount, 190);
  assert.equal(addedCount, EXPECTED_SYNCED_COUNT);
  assert.equal(armory.count, EXPECTED_ARMORY_COUNT);
  const keys = Object.keys(armory.entries);
  assert.equal(keys.length, EXPECTED_ARMORY_COUNT);
  assert.deepEqual(
    keys,
    [...keys].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0)),
    'armory_v1.json keys must be sorted alphabetically'
  );
});

test('2. All merged Wave 2-17 armory entries carry calibrated sockets, bounds, and orthonormal frames', () => {
  const armory = readJson('godot/data/armory_v1.json').entries;
  const combatSets = new Set(readJson('data/motion_library/v2/combat_sets.json').combatSets.map((c) => c.setId));
  let totalNew = 0;

  for (const pack of WAVE26_PACKS) {
    assert.equal(pack.entries.length, pack.expectedCount);
    for (const entry of pack.entries) {
      totalNew += 1;
      const profile = armory[entry.id];
      assert.ok(profile, `Missing new entry ${entry.id} in armory_v1.json`);
      assert.equal(profile.id, entry.id);
      assert.equal(profile.pack_id, pack.packId, entry.id);
      assert.equal(profile.glb_path, `res://assets/catalog/${entry.id}.glb`, entry.id);
      assert.ok(profile.label.trim().length > 0, `${entry.id} missing label`);
      assertCleanHygiene(profile.label, `armory_v1.json:${entry.id}.label`);
      if (profile.kind === 'instrument' || profile.kind === 'tool') {
        assert.equal(profile.combat_set, '', `${entry.id} ${profile.kind} must have empty combat_set`);
        assert.deepEqual(profile.tip_m, [], `${entry.id} ${profile.kind} tip_m should be []`);
      } else {
        assert.ok(combatSets.has(profile.combat_set), `${entry.id} unknown combat_set ${profile.combat_set}`);
        if (
          profile.kind === 'shield' &&
          profile.id !== 'shd_scholar_chained_astral_grimoire' &&
          !profile.id.startsWith('off_') &&
          !profile.id.startsWith('grm_')
        ) {
          assert.deepEqual(profile.tip_m, [], `${entry.id} shield tip_m should be []`);
        } else {
          assertVec3(profile.tip_m, `${entry.id}.tip_m`);
        }
      }
      assert.ok(['one', 'two', 'offhand'].includes(profile.hand), `${entry.id} invalid hand`);
      assert.ok(['left', 'right'].includes(profile.primary_side), `${entry.id} invalid primary_side`);
      assertVec3(profile.grip_m, `${entry.id}.grip_m`);
      assertVec3(profile.bounds_min_m, `${entry.id}.bounds_min_m`);
      assertVec3(profile.bounds_max_m, `${entry.id}.bounds_max_m`);
      assertVec3(profile.axis_m, `${entry.id}.axis_m`);
      assertVec3(profile.face_m, `${entry.id}.face_m`);
      assert.ok(Math.abs(Math.hypot(...profile.axis_m) - 1) < EPS, `${entry.id}.axis_m not unit`);
      assert.ok(Math.abs(Math.hypot(...profile.face_m) - 1) < EPS, `${entry.id}.face_m not unit`);
      assert.ok(Math.abs(dot(profile.axis_m, profile.face_m)) < EPS, `${entry.id} non-orthogonal frame`);
      for (let i = 0; i < 3; i += 1) {
        assert.ok(profile.bounds_min_m[i] <= profile.bounds_max_m[i], `${entry.id} inverted bounds`);
      }
      if (profile.id === 'rng_drow_hand_spider_crossbow') {
        assert.equal(profile.hand, 'one', `${entry.id} must remain one-handed`);
        assert.deepEqual(profile.secondary_m, [], `${entry.id} secondary_m must be []`);
      }
      if (profile.hand === 'two') {
        assertVec3(profile.secondary_m, `${entry.id}.secondary_m`);
        const sep = Math.hypot(...profile.grip_m.map((v, i) => v - profile.secondary_m[i]));
        assert.ok(sep >= 0.03, `${entry.id} two-hand grip separation too small: ${sep}`);
      }
      if (profile.kind === 'dual_blades') {
        assert.ok(['separable', 'fused'].includes(profile.paired_mesh), `${entry.id} missing paired_mesh`);
        assertVec3(profile.secondary_axis_m, `${entry.id}.secondary_axis_m`);
        assertVec3(profile.secondary_face_m, `${entry.id}.secondary_face_m`);
        assertVec3(profile.secondary_tip_m, `${entry.id}.secondary_tip_m`);
        assert.ok(Math.abs(dot(profile.secondary_axis_m, profile.secondary_face_m)) < EPS);
      }
    }
  }
  assert.equal(totalNew, EXPECTED_SYNCED_COUNT);
});

test('3. All referenced monster/NPC weapon, instrument, tool, shield, relic, ranged, polearm, blade, greatweapon, exotic, warhorn, standard, skirmisher, grimoire, sword, mace, and boss IDs exist in armory_v1.json and all merged entries are live-wired', () => {
  const armory = readJson('godot/data/armory_v1.json').entries;
  const ecoSrc = readText('godot/scripts/seed_npc_ecology_runtime.gd');
  const compSrc = readText('godot/scripts/seed_wilderness_composition.gd');
  const npcSrc = readText('godot/scripts/npc_appearance_presenter.gd');

  const monsterProfilesBlock = extractConstBlock(ecoSrc, 'MONSTER_ROLE_WEAPON_PROFILES', '{', '}');
  const specialRolesBlock = extractConstBlock(ecoSrc, 'CAMP_ROLE_SPECIAL_WEAPONS', '{', '}');
  const legendaryBossBlock = extractConstBlock(ecoSrc, 'LEGENDARY_BOSS_WEAPONS', '{', '}');
  const regionalRangedLoadoutsBlock = extractConstBlock(ecoSrc, 'REGIONAL_RANGED_LOADOUTS', '{', '}');
  const regionalChampionLoadoutsBlock = extractConstBlock(ecoSrc, 'REGIONAL_CHAMPION_LOADOUTS', '{', '}');
  const regionalOffhandRelicLoadoutsBlock = extractConstBlock(ecoSrc, 'REGIONAL_OFFHAND_RELIC_LOADOUTS', '{', '}');
  const regionalExoticLoadoutsBlock = extractConstBlock(ecoSrc, 'REGIONAL_EXOTIC_MARTIAL_LOADOUTS', '{', '}');
  const regionalBannerLoadoutsBlock = extractConstBlock(ecoSrc, 'REGIONAL_BANNER_COMMANDER_LOADOUTS', '{', '}');
  const regionalSkirmisherLoadoutsBlock = extractConstBlock(ecoSrc, 'REGIONAL_SKIRMISHER_LOADOUTS', '{', '}');
  const regionalGrimoireLoadoutsBlock = extractConstBlock(ecoSrc, 'REGIONAL_ELEMENTAL_GRIMOIRE_LOADOUTS', '{', '}');
  const regionalSwordLoadoutsBlock = extractConstBlock(ecoSrc, 'REGIONAL_SWORD_LOADOUTS', '{', '}');
  const regionalMaceLoadoutsBlock = extractConstBlock(ecoSrc, 'REGIONAL_MACE_LOADOUTS', '{', '}');
  const campDefaultsBlock = extractConstBlock(compSrc, 'CAMP_ROLE_WEAPON_DEFAULTS', '{', '}');
  const npcProfBlock = extractConstBlock(npcSrc, 'PROFESSION_ARMORY_WEAPONS', '{', '}');
  const bardInstrumentsBlock = extractConstBlock(npcSrc, 'CULTURAL_BARD_INSTRUMENTS', '{', '}');
  const artisanToolsBlock = extractConstBlock(npcSrc, 'ARTISAN_GUILD_TOOLS', '{', '}');
  const regionalShieldsBlock = extractConstBlock(npcSrc, 'REGIONAL_OFFHAND_SHIELDS', '{', '}');
  const regionalOffhandRelicsBlock = extractConstBlock(npcSrc, 'REGIONAL_OFFHAND_RELICS', '{', '}');
  const regionalExoticBlock = extractConstBlock(npcSrc, 'REGIONAL_EXOTIC_MARTIAL_WEAPONS', '{', '}');
  const regionalWarhornsBlock = extractConstBlock(npcSrc, 'REGIONAL_WARHORNS_AND_STANDARDS', '{', '}');
  const regionalSkirmisherBlock = extractConstBlock(npcSrc, 'REGIONAL_SKIRMISHER_ARMS', '{', '}');
  const regionalGrimoiresBlock = extractConstBlock(npcSrc, 'REGIONAL_ELEMENTAL_GRIMOIRES', '{', '}');
  const regionalLongswordsBlock = extractConstBlock(npcSrc, 'REGIONAL_LONGSWORDS_AND_BLADES', '{', '}');
  const regionalMacesBlock = extractConstBlock(npcSrc, 'REGIONAL_MACES_AND_WARHAMMERS', '{', '}');
  const regionalRangedBlock = extractConstBlock(npcSrc, 'REGIONAL_RANGED_ARMS', '{', '}');
  const regionalPolearmsBlock = extractConstBlock(npcSrc, 'REGIONAL_POLEARM_WEAPONS', '{', '}');
  const regionalBladesBlock = extractConstBlock(npcSrc, 'REGIONAL_AGILE_BLADES', '{', '}');
  const regionalHeavyBlock = extractConstBlock(npcSrc, 'REGIONAL_HEAVY_GREATWEAPONS', '{', '}');

  const allFamilies = [
    'goblin', 'kobold', 'orc', 'boarfolk', 'skeleton', 'lizardfolk',
    'bandit', 'ogre', 'troll', 'goatman', 'dragonkin', 'vampire', 'antfolk',
    'drow', 'cinder_cult', 'blacksail_pirate',
  ];
  for (const fam of allFamilies) {
    const idx = monsterProfilesBlock.indexOf(`"${fam}":`);
    assert.ok(idx >= 0, `MONSTER_ROLE_WEAPON_PROFILES missing ${fam}`);
    const slice = monsterProfilesBlock.slice(idx, idx + 700);
    for (const tier of ['T0', 'T1', 'T2', 'T3']) {
      assert.ok(slice.includes(`"${tier}":`), `${fam} missing tier ${tier}`);
    }
  }

  for (const fam of ['drow', 'cinder_cult', 'blacksail_pirate']) {
    assert.ok(campDefaultsBlock.includes(`"${fam}":`), `CAMP_ROLE_WEAPON_DEFAULTS missing ${fam}`);
  }
  assert.ok(
    !compSrc.includes('if fam == "drow":\n\t\t\t\treturn "vampire"'),
    '_camp_species_family must route drow to its own profile'
  );

  // Verify Wave 10A instruments, artisan tools, and legendary boss archetype keys & resolvers.
  for (const culture of ['desert_oasis', 'alpine_frostgate', 'elven_silverwoods', 'dwarven_copperanvil', 'steppe_nomad', 'underdark_myconid']) {
    assert.ok(bardInstrumentsBlock.includes(`"${culture}":`), `CULTURAL_BARD_INSTRUMENTS missing ${culture}`);
  }
  for (const profession of ['blacksmith', 'alchemist', 'woodcutter', 'miner', 'scholar', 'cook']) {
    assert.ok(artisanToolsBlock.includes(`"${profession}":`), `ARTISAN_GUILD_TOOLS missing ${profession}`);
    assert.ok(npcProfBlock.includes(`"${profession}":`), `PROFESSION_ARMORY_WEAPONS missing ${profession}`);
  }
  assert.ok(npcProfBlock.includes('"bard":'), 'PROFESSION_ARMORY_WEAPONS missing bard');
  assert.ok(npcSrc.includes('static func resolve_cultural_bard_instrument('), 'Missing resolve_cultural_bard_instrument');
  assert.ok(npcSrc.includes('static func resolve_artisan_guild_tool('), 'Missing resolve_artisan_guild_tool');

  for (const bossArch of [
    'cinder_magma_behemoth_crab',
    'mire_lantern_bog_stalker',
    'sandstone_dune_scorpion_king',
    'frostspine_glacier_yeti_alpha',
    'cinder_abyss_sovereign',
    'drow_matron_weaver',
  ]) {
    assert.ok(legendaryBossBlock.includes(`"${bossArch}":`), `LEGENDARY_BOSS_WEAPONS missing ${bossArch}`);
  }
  assert.ok(ecoSrc.includes('static func resolve_legendary_boss_weapon('), 'Missing resolve_legendary_boss_weapon');

  for (const culture of ['morningstar', 'copperanvil', 'silverwoods', 'blacksail', 'drow', 'silver_spire']) {
    assert.ok(regionalShieldsBlock.includes(`"${culture}":`), `REGIONAL_OFFHAND_SHIELDS missing ${culture}`);
  }
  for (const culture of ['silverwoods', 'copperanvil', 'steppe', 'blacksail', 'drow', 'ironthorn']) {
    assert.ok(regionalRangedBlock.includes(`"${culture}":`), `REGIONAL_RANGED_ARMS missing ${culture}`);
  }
  assert.ok(npcSrc.includes('static func resolve_regional_offhand_shield('), 'Missing resolve_regional_offhand_shield');
  assert.ok(npcSrc.includes('static func resolve_regional_ranged_weapon('), 'Missing resolve_regional_ranged_weapon');

  for (const specialist of [
    'silverwoods_warden_archer',
    'copperanvil_arbalestier',
    'steppe_horse_archer',
    'blacksail_corsair_gunner',
    'drow_crossbow_raider',
    'ironthorn_frost_skirmisher',
  ]) {
    assert.ok(regionalRangedLoadoutsBlock.includes(`"${specialist}":`), `REGIONAL_RANGED_LOADOUTS missing ${specialist}`);
  }
  assert.ok(ecoSrc.includes('static func resolve_regional_ranged_loadout('), 'Missing resolve_regional_ranged_loadout');

  for (const culture of ['morningstar', 'copperanvil', 'silverwoods', 'blacksail', 'ironthorn', 'drow']) {
    assert.ok(regionalPolearmsBlock.includes(`"${culture}":`), `REGIONAL_POLEARM_WEAPONS missing ${culture}`);
  }
  for (const culture of ['morningstar', 'steppe', 'silverwoods', 'blacksail', 'drow', 'copperanvil']) {
    assert.ok(regionalBladesBlock.includes(`"${culture}":`), `REGIONAL_AGILE_BLADES missing ${culture}`);
  }
  for (const culture of ['morningstar', 'copperanvil', 'ironthorn', 'steppe', 'cinder', 'silverwoods']) {
    assert.ok(regionalHeavyBlock.includes(`"${culture}":`), `REGIONAL_HEAVY_GREATWEAPONS missing ${culture}`);
  }
  assert.ok(npcSrc.includes('static func resolve_regional_polearm('), 'Missing resolve_regional_polearm');
  assert.ok(npcSrc.includes('static func resolve_regional_agile_blade('), 'Missing resolve_regional_agile_blade');
  assert.ok(npcSrc.includes('static func resolve_regional_heavy_greatweapon('), 'Missing resolve_regional_heavy_greatweapon');

  for (const archetype of [
    'morningstar_dawn_paladin',
    'copperanvil_ironbreaker',
    'silverwoods_emerald_warden',
    'blacksail_boarding_captain',
    'ironthorn_frost_halberdier',
    'drow_assassin_matron',
    'cinder_abyss_executioner',
    'steppe_khanate_lancer',
  ]) {
    assert.ok(regionalChampionLoadoutsBlock.includes(`"${archetype}":`), `REGIONAL_CHAMPION_LOADOUTS missing ${archetype}`);
  }
  assert.ok(ecoSrc.includes('static func resolve_regional_champion_loadout('), 'Missing resolve_regional_champion_loadout');

  for (const culture of ['morningstar', 'copperanvil', 'ironthorn', 'silverwoods', 'sunspire', 'deepwell']) {
    assert.ok(regionalExoticBlock.includes(`"${culture}":`), `REGIONAL_EXOTIC_MARTIAL_WEAPONS missing ${culture}`);
  }
  assert.ok(npcSrc.includes('static func resolve_regional_exotic_weapon('), 'Missing resolve_regional_exotic_weapon');
  for (const archetype of [
    'morningstar_crusader_paladin',
    'copperanvil_ironbreaker_captain',
    'ironthorn_trench_vanguard',
    'emerald_bough_gale_dancer',
    'sunspire_citadel_duelist',
    'deepwell_rift_warden',
  ]) {
    assert.ok(regionalExoticLoadoutsBlock.includes(`"${archetype}":`), `REGIONAL_EXOTIC_MARTIAL_LOADOUTS missing ${archetype}`);
  }
  assert.ok(ecoSrc.includes('static func resolve_regional_exotic_loadout('), 'Missing resolve_regional_exotic_loadout');
  assert.ok(ecoSrc.includes('if REGIONAL_EXOTIC_MARTIAL_LOADOUTS.has(fam_key):'), 'resolve_monster_weapon_profile missing REGIONAL_EXOTIC_MARTIAL_LOADOUTS hook');

  for (const culture of ['morningstar', 'ironthorn', 'copperanvil', 'silverwoods', 'sunspire', 'greyharbor']) {
    assert.ok(regionalWarhornsBlock.includes(`"${culture}":`), `REGIONAL_WARHORNS_AND_STANDARDS missing ${culture}`);
  }
  assert.ok(npcSrc.includes('static func resolve_regional_warhorn_or_standard('), 'Missing resolve_regional_warhorn_or_standard');
  for (const archetype of [
    'morningstar_vanguard_herald',
    'ironthorn_march_horn_blower',
    'copperanvil_shieldwall_trumpeter',
    'silverwoods_glade_standard_bearer',
    'sunspire_emirate_captain',
    'greyharbor_flagship_ensign',
  ]) {
    assert.ok(regionalBannerLoadoutsBlock.includes(`"${archetype}":`), `REGIONAL_BANNER_COMMANDER_LOADOUTS missing ${archetype}`);
  }
  assert.ok(ecoSrc.includes('static func resolve_regional_banner_commander_loadout('), 'Missing resolve_regional_banner_commander_loadout');
  assert.ok(ecoSrc.includes('if REGIONAL_BANNER_COMMANDER_LOADOUTS.has(fam_key):'), 'resolve_monster_weapon_profile missing REGIONAL_BANNER_COMMANDER_LOADOUTS hook');

  for (const culture of ['ironthorn', 'silverwoods', 'sunspire', 'copperanvil', 'greyharbor', 'morningstar']) {
    assert.ok(regionalSkirmisherBlock.includes(`"${culture}":`), `REGIONAL_SKIRMISHER_ARMS missing ${culture}`);
  }
  assert.ok(npcSrc.includes('static func resolve_regional_skirmisher_arm('), 'Missing resolve_regional_skirmisher_arm');
  for (const archetype of [
    'ironthorn_frost_skirmisher',
    'silverwoods_glade_shadow',
    'sunspire_dune_assassin',
    'copperanvil_tunnel_ranger',
    'greyharbor_marine_corsair',
    'morningstar_court_duelist',
  ]) {
    assert.ok(regionalSkirmisherLoadoutsBlock.includes(`"${archetype}":`), `REGIONAL_SKIRMISHER_LOADOUTS missing ${archetype}`);
  }
  assert.ok(ecoSrc.includes('static func resolve_regional_skirmisher_loadout('), 'Missing resolve_regional_skirmisher_loadout');
  assert.ok(ecoSrc.includes('if REGIONAL_SKIRMISHER_LOADOUTS.has(fam_key):'), 'resolve_monster_weapon_profile missing REGIONAL_SKIRMISHER_LOADOUTS hook');

  for (const culture of ['cinder_abyss', 'frostpeak', 'copperanvil', 'silverwoods', 'underdark', 'silver_spire']) {
    assert.ok(regionalGrimoiresBlock.includes(`"${culture}":`), `REGIONAL_ELEMENTAL_GRIMOIRES missing ${culture}`);
  }
  assert.ok(npcSrc.includes('static func resolve_regional_elemental_grimoire('), 'Missing resolve_regional_elemental_grimoire');
  for (const archetype of [
    'cinder_cult_pyromancer',
    'frostpeak_rime_weaver',
    'copperanvil_storm_artificer',
    'silverwoods_archdruid',
    'drow_eclipse_arcanist',
    'silver_spire_archmage',
  ]) {
    assert.ok(regionalGrimoireLoadoutsBlock.includes(`"${archetype}":`), `REGIONAL_ELEMENTAL_GRIMOIRE_LOADOUTS missing ${archetype}`);
  }
  assert.ok(ecoSrc.includes('static func resolve_regional_elemental_grimoire_loadout('), 'Missing resolve_regional_elemental_grimoire_loadout');
  assert.ok(ecoSrc.includes('if REGIONAL_ELEMENTAL_GRIMOIRE_LOADOUTS.has(fam_key):'), 'resolve_monster_weapon_profile missing REGIONAL_ELEMENTAL_GRIMOIRE_LOADOUTS hook');

  for (const culture of ['morningstar', 'ironthorn', 'copperanvil', 'sunspire', 'silverwoods', 'greyharbor']) {
    assert.ok(regionalLongswordsBlock.includes(`"${culture}":`), `REGIONAL_LONGSWORDS_AND_BLADES missing ${culture}`);
    assert.ok(regionalMacesBlock.includes(`"${culture}":`), `REGIONAL_MACES_AND_WARHAMMERS missing ${culture}`);
  }
  assert.ok(npcSrc.includes('static func resolve_regional_sword('), 'Missing resolve_regional_sword');
  assert.ok(npcSrc.includes('static func resolve_regional_mace_or_hammer('), 'Missing resolve_regional_mace_or_hammer');
  for (const archetype of [
    'morningstar_dawnbreaker_knight',
    'ironthorn_frostbite_warden',
    'copperanvil_gladius_legionnaire',
    'sunspire_crescent_cavalier',
    'silverwoods_moonleaf_duelist',
    'greyharbor_admiral_captain',
  ]) {
    assert.ok(regionalSwordLoadoutsBlock.includes(`"${archetype}":`), `REGIONAL_SWORD_LOADOUTS missing ${archetype}`);
  }
  for (const archetype of [
    'morningstar_sun_paladin',
    'ironthorn_glacier_warden',
    'copperanvil_hearth_breaker',
    'sunspire_solar_vizier',
    'silverwoods_thorn_druid',
    'greyharbor_deck_bosun',
  ]) {
    assert.ok(regionalMaceLoadoutsBlock.includes(`"${archetype}":`), `REGIONAL_MACE_LOADOUTS missing ${archetype}`);
  }
  assert.ok(ecoSrc.includes('static func resolve_regional_sword_loadout('), 'Missing resolve_regional_sword_loadout');
  assert.ok(ecoSrc.includes('static func resolve_regional_mace_loadout('), 'Missing resolve_regional_mace_loadout');
  assert.ok(ecoSrc.includes('if REGIONAL_SWORD_LOADOUTS.has(fam_key):'), 'resolve_monster_weapon_profile missing REGIONAL_SWORD_LOADOUTS hook');
  assert.ok(ecoSrc.includes('if REGIONAL_MACE_LOADOUTS.has(fam_key):'), 'resolve_monster_weapon_profile missing REGIONAL_MACE_LOADOUTS hook');

  const bardIds = extractFlatDictValues(bardInstrumentsBlock);
  const toolIds = extractFlatDictValues(artisanToolsBlock);
  const shieldIds = extractFlatDictValues(regionalShieldsBlock);
  const offhandRelicIds = extractFlatDictValues(regionalOffhandRelicsBlock);
  const exoticIds = extractFlatDictValues(regionalExoticBlock);
  const warhornStandardIds = extractFlatDictValues(regionalWarhornsBlock);
  const skirmisherIds = extractFlatDictValues(regionalSkirmisherBlock);
  const grimoireIds = extractFlatDictValues(regionalGrimoiresBlock);
  const regionalSwordIds = extractFlatDictValues(regionalLongswordsBlock);
  const regionalMaceIds = extractFlatDictValues(regionalMacesBlock);
  const rangedIds = extractFlatDictValues(regionalRangedBlock);
  const polearmIds = extractFlatDictValues(regionalPolearmsBlock);
  const bladeIds = extractFlatDictValues(regionalBladesBlock);
  const heavyIds = extractFlatDictValues(regionalHeavyBlock);
  const regionalLoadoutIds = extractAllWeaponValues(regionalRangedLoadoutsBlock);
  const championLoadoutIds = extractAllWeaponValues(regionalChampionLoadoutsBlock);
  const offhandRelicLoadoutIds = extractAllWeaponValues(regionalOffhandRelicLoadoutsBlock);
  const exoticLoadoutIds = extractAllWeaponValues(regionalExoticLoadoutsBlock);
  const bannerLoadoutIds = extractAllWeaponValues(regionalBannerLoadoutsBlock);
  const skirmisherLoadoutIds = extractAllWeaponValues(regionalSkirmisherLoadoutsBlock);
  const grimoireLoadoutIds = extractAllWeaponValues(regionalGrimoireLoadoutsBlock);
  const swordLoadoutIds = extractAllWeaponValues(regionalSwordLoadoutsBlock);
  const maceLoadoutIds = extractAllWeaponValues(regionalMaceLoadoutsBlock);
  const legendaryIds = extractAllWeaponValues(legendaryBossBlock);
  const npcProfIds = extractAllWeaponValues(npcProfBlock);
  assert.equal(bardIds.size, 6);
  assert.equal(toolIds.size, 6);
  assert.equal(shieldIds.size, 6);
  assert.equal(offhandRelicIds.size, 6);
  assert.equal(exoticIds.size, 6);
  assert.equal(warhornStandardIds.size, 6);
  assert.equal(skirmisherIds.size, 6);
  assert.equal(grimoireIds.size, 6);
  assert.equal(regionalSwordIds.size, 6);
  assert.equal(regionalMaceIds.size, 6);
  assert.equal(rangedIds.size, 6);
  assert.equal(polearmIds.size, 6);
  assert.equal(bladeIds.size, 6);
  assert.equal(heavyIds.size, 6);
  assert.equal(legendaryIds.size, 6);
  for (const id of [...bardIds, ...toolIds, ...shieldIds, ...offhandRelicIds, ...exoticIds, ...warhornStandardIds, ...skirmisherIds, ...grimoireIds, ...regionalSwordIds, ...regionalMaceIds, ...rangedIds, ...polearmIds, ...bladeIds, ...heavyIds]) {
    assert.ok(npcProfIds.has(id), `PROFESSION_ARMORY_WEAPONS missing synced entry ${id}`);
  }
  for (const id of rangedIds) {
    assert.ok(regionalLoadoutIds.has(id), `REGIONAL_RANGED_LOADOUTS missing ranged weapon ${id}`);
  }
  for (const id of [...polearmIds, ...bladeIds, ...heavyIds]) {
    assert.ok(championLoadoutIds.has(id), `REGIONAL_CHAMPION_LOADOUTS missing Wave 12 weapon ${id}`);
  }
  for (const id of offhandRelicIds) {
    assert.ok(offhandRelicLoadoutIds.has(id), `REGIONAL_OFFHAND_RELIC_LOADOUTS missing Wave 13D-1 relic ${id}`);
  }
  for (const id of exoticIds) {
    assert.ok(exoticLoadoutIds.has(id), `REGIONAL_EXOTIC_MARTIAL_LOADOUTS missing Wave 14C-2 exotic weapon ${id}`);
  }
  for (const id of warhornStandardIds) {
    assert.ok(bannerLoadoutIds.has(id), `REGIONAL_BANNER_COMMANDER_LOADOUTS missing Wave 15B-3 horn/standard ${id}`);
  }
  for (const id of skirmisherIds) {
    assert.ok(skirmisherLoadoutIds.has(id), `REGIONAL_SKIRMISHER_LOADOUTS missing Wave 16C-3 skirmisher arm ${id}`);
  }
  for (const id of grimoireIds) {
    assert.ok(grimoireLoadoutIds.has(id), `REGIONAL_ELEMENTAL_GRIMOIRE_LOADOUTS missing Wave 16E-4 grimoire ${id}`);
  }
  for (const id of regionalSwordIds) {
    assert.ok(swordLoadoutIds.has(id), `REGIONAL_SWORD_LOADOUTS missing Wave 17D-4 sword ${id}`);
  }
  for (const id of regionalMaceIds) {
    assert.ok(maceLoadoutIds.has(id), `REGIONAL_MACE_LOADOUTS missing Wave 17D-2 mace/hammer ${id}`);
  }

  const referencedIds = new Set([
    ...extractAllWeaponValues(monsterProfilesBlock),
    ...extractAllWeaponValues(specialRolesBlock),
    ...legendaryIds,
    ...regionalLoadoutIds,
    ...championLoadoutIds,
    ...offhandRelicLoadoutIds,
    ...exoticLoadoutIds,
    ...bannerLoadoutIds,
    ...skirmisherLoadoutIds,
    ...grimoireLoadoutIds,
    ...swordLoadoutIds,
    ...maceLoadoutIds,
    ...extractAllWeaponValues(campDefaultsBlock),
    ...npcProfIds,
    ...bardIds,
    ...toolIds,
    ...shieldIds,
    ...offhandRelicIds,
    ...exoticIds,
    ...warhornStandardIds,
    ...skirmisherIds,
    ...grimoireIds,
    ...regionalSwordIds,
    ...regionalMaceIds,
    ...rangedIds,
    ...polearmIds,
    ...bladeIds,
    ...heavyIds,
  ]);
  for (const wid of referencedIds) {
    assert.ok(armory[wid], `Referenced weapon ID ${wid} missing from godot/data/armory_v1.json`);
  }

  // Every single one of the merged sculpted entries must be live-referenced across monster/NPC/boss tables.
  const wave26Ids = WAVE26_PACKS.flatMap((p) => p.entries.map((e) => e.id));
  assert.equal(wave26Ids.length, EXPECTED_SYNCED_COUNT);
  const unwired = wave26Ids.filter((id) => !referencedIds.has(id));
  assert.deepEqual(unwired, [], `Unwired merged armory entries: ${unwired.join(', ')}`);

  // Verify declared combat_set matches armory_v1.json on main-hand weapon entries (allow sword_shield pairing).
  for (const m of stripGdComments(monsterProfilesBlock).matchAll(/"weapon_id":\s*"([^"]+)",\s*"combat_set":\s*"([^"]+)"/g)) {
    const [, wid, cs] = m;
    const entry = armory[wid];
    if (cs === 'sword_shield') {
      assert.equal(entry.kind, 'sword', `${wid} paired as sword_shield must be a sword`);
    } else {
      assert.equal(cs, entry.combat_set, `${wid} combat_set mismatch: ${cs} vs ${entry.combat_set}`);
    }
  }
  for (const m of stripGdComments(legendaryBossBlock).matchAll(/"weapon_id":\s*"([^"]+)",\s*"combat_set":\s*"([^"]+)"/g)) {
    const [, wid, cs] = m;
    const entry = armory[wid];
    assert.equal(cs, entry.combat_set, `${wid} legendary combat_set mismatch: ${cs} vs ${entry.combat_set}`);
  }
  for (const m of stripGdComments(regionalRangedLoadoutsBlock).matchAll(/"weapon_id":\s*"([^"]+)",\s*"combat_set":\s*"([^"]+)"/g)) {
    const [, wid, cs] = m;
    const entry = armory[wid];
    assert.equal(cs, entry.combat_set, `${wid} regional ranged combat_set mismatch: ${cs} vs ${entry.combat_set}`);
  }
  for (const m of stripGdComments(regionalChampionLoadoutsBlock).matchAll(/"weapon_id":\s*"([^"]+)",\s*"combat_set":\s*"([^"]+)"/g)) {
    const [, wid, cs] = m;
    const entry = armory[wid];
    assert.equal(cs, entry.combat_set, `${wid} regional champion combat_set mismatch: ${cs} vs ${entry.combat_set}`);
  }
  for (const m of stripGdComments(regionalExoticLoadoutsBlock).matchAll(/"weapon_id":\s*"([^"]+)",\s*"combat_set":\s*"([^"]+)"/g)) {
    const [, wid, cs] = m;
    const entry = armory[wid];
    assert.equal(cs, entry.combat_set, `${wid} regional exotic combat_set mismatch: ${cs} vs ${entry.combat_set}`);
  }
  for (const m of stripGdComments(regionalBannerLoadoutsBlock).matchAll(/"weapon_id":\s*"([^"]+)",\s*"combat_set":\s*"([^"]*)"/g)) {
    const [, wid, cs] = m;
    const entry = armory[wid];
    if (entry.kind === 'instrument' || entry.kind === 'tool') {
      assert.equal(cs, '', `${wid} (${entry.kind}) must declare empty combat_set, got "${cs}"`);
    } else {
      assert.equal(cs, entry.combat_set, `${wid} regional banner combat_set mismatch: ${cs} vs ${entry.combat_set}`);
    }
  }

  for (const m of stripGdComments(regionalSkirmisherLoadoutsBlock).matchAll(/"weapon_id":\s*"([^"]+)",\s*"combat_set":\s*"([^"]*)"/g)) {
    const [, wid, cs] = m;
    const entry = armory[wid];
    assert.equal(cs, entry.combat_set, `${wid} regional skirmisher combat_set mismatch: ${cs} vs ${entry.combat_set}`);
  }
  for (const m of stripGdComments(regionalGrimoireLoadoutsBlock).matchAll(/"weapon_id":\s*"([^"]+)",\s*"combat_set":\s*"([^"]*)",\s*"offhand_weapon_id":\s*"([^"]*)"/g)) {
    const [, wid, cs, offId] = m;
    const entry = armory[wid];
    assert.equal(cs, entry.combat_set, `${wid} regional grimoire main-hand combat_set mismatch: ${cs} vs ${entry.combat_set}`);
    assert.ok(armory[offId], `Missing grimoire off-hand ${offId} in armory_v1.json`);
    assert.equal(armory[offId].hand, 'offhand', `${offId} must have hand == 'offhand'`);
  }
  for (const m of stripGdComments(regionalSwordLoadoutsBlock).matchAll(/"weapon_id":\s*"([^"]+)",\s*"combat_set":\s*"([^"]*)",\s*"offhand_weapon_id":\s*"([^"]*)"/g)) {
    const [, wid, cs, offId] = m;
    const entry = armory[wid];
    assert.equal(cs, entry.combat_set, `${wid} regional sword combat_set mismatch: ${cs} vs ${entry.combat_set}`);
    if (offId) {
      assert.ok(armory[offId], `Missing sword off-hand ${offId} in armory_v1.json`);
      assert.equal(armory[offId].hand, 'offhand', `${offId} must have hand == 'offhand'`);
    }
  }
  for (const m of stripGdComments(regionalMaceLoadoutsBlock).matchAll(/"weapon_id":\s*"([^"]+)",\s*"combat_set":\s*"([^"]*)",\s*"offhand_weapon_id":\s*"([^"]*)"/g)) {
    const [, wid, cs, offId] = m;
    const entry = armory[wid];
    assert.equal(cs, entry.combat_set, `${wid} regional mace combat_set mismatch: ${cs} vs ${entry.combat_set}`);
    if (offId) {
      assert.ok(armory[offId], `Missing mace off-hand ${offId} in armory_v1.json`);
      assert.equal(armory[offId].hand, 'offhand', `${offId} must have hand == 'offhand'`);
    }
  }

  // Preserve backward-compatible core profession keys and Wave 12/15/16/17 profession keys on PROFESSION_ARMORY_WEAPONS.
  for (const role of [
    'guard', 'paladin', 'town_guard', 'blacksmith', 'smith', 'hunter', 'ranger', 'archer',
    'scout', 'mage', 'scholar', 'merchant', 'harbor_merchant', 'harbor', 'sailor',
    'guard_halberdier', 'rogue', 'assassin', 'champion', 'captain', 'berserker',
    'herald', 'horn_blower', 'standard_bearer',
    'skirmisher', 'duelist', 'corsair',
  ]) {
    assert.ok(npcProfBlock.includes(`"${role}":`), `PROFESSION_ARMORY_WEAPONS missing role ${role}`);
  }
});

test('4. Balanced GDScript syntax, hygiene, zero middots/emoji, zero static Seed*Node, zero ParticleProcessMaterial', () => {
  const gdFiles = [
    'godot/scripts/seed_npc_ecology_runtime.gd',
    'godot/scripts/seed_wilderness_composition.gd',
    'godot/scripts/npc_appearance_presenter.gd',
  ];
  for (const rel of gdFiles) {
    const src = readText(rel);
    const code = stripGdComments(src);
    assertCleanHygiene(src, rel);
    assert.equal(STATIC_GDEXT_TYPE_RE.test(code), false, `${rel} contains static Seed*Node annotation`);
    assert.equal(PARTICLE_PROCESS_RE.test(code), false, `${rel} contains ParticleProcessMaterial`);
    checkBalancedDelimiters(src, rel);
  }
  for (const rel of [
    'scripts/export/sync-wave2-6-armory.mjs',
    'tests/armory-v1-live-weapon-integration.test.js',
  ]) {
    assertCleanHygiene(readText(rel), rel);
  }
});
