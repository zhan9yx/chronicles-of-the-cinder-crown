import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const REPO_ROOT = fileURLToPath(new URL('../', import.meta.url));
const readText = (rel) => fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8');
const readJson = (rel) => JSON.parse(readText(rel));

const SPACED_MIDDOT_RE = /\s\u00b7|\u00b7\s/;
const EMOJI_RE = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;
const STATIC_GDEXT_TYPE_RE =
  /(?::\s*|->\s*|as\s+)(Seed(?:Runtime|WorldGen|Save|QuestRuntime|FluidExchange|TerrainEdits|Settlement|NpcAgent|SubsystemHub|Combat|CharacterMotion)Node)\b/;
const PARTICLE_PROCESS_RE = /\bParticleProcessMaterial\b/;

const TARGET_GD_FILES = [
  'godot/scripts/seed_wilderness_composition.gd',
  'godot/scripts/world_services/world_streaming_service.gd',
  'godot/scripts/seed_npc_ecology_runtime.gd',
  'godot/scripts/npc_appearance_presenter.gd',
];

function stripGdComments(source) {
  return source
    .split('\n')
    .map((line) => line.replace(/#.*$/, ''))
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

function extractEntryIds(block) {
  const ids = new Set();
  for (const m of stripGdComments(block).matchAll(/"entry":\s*"([^"]+)"/g)) {
    ids.add(m[1]);
  }
  return [...ids];
}

function extractWeaponIds(block) {
  const ids = new Set();
  for (const m of stripGdComments(block).matchAll(/"(?:weapon_id|offhand_weapon_id|main_hand|off_hand|spear)":\s*"([^"]*)"/g)) {
    if (m[1]) ids.add(m[1]);
  }
  return [...ids];
}

test('1. Hygiene, balanced GDScript, valid preloads, zero static Seed*Node, zero ParticleProcessMaterial', () => {
  for (const rel of TARGET_GD_FILES) {
    const src = readText(rel);
    const code = stripGdComments(src);
    assert.equal(SPACED_MIDDOT_RE.test(src), false, `${rel} contains spaced middots`);
    assert.equal(EMOJI_RE.test(src), false, `${rel} contains Unicode emoji`);
    assert.equal(STATIC_GDEXT_TYPE_RE.test(code), false, `${rel} contains static Seed*Node annotation`);
    assert.equal(PARTICLE_PROCESS_RE.test(code), false, `${rel} contains ParticleProcessMaterial`);
    checkBalancedDelimiters(src, rel);

    const seenFuncs = new Set();
    for (const m of src.matchAll(/^(?:static\s+)?func\s+([A-Za-z0-9_]+)\s*\(/gm)) {
      const fn = m[1];
      assert.equal(seenFuncs.has(fn), false, `${rel} duplicate top-level func: ${fn}`);
      seenFuncs.add(fn);
    }

    for (const pm of src.matchAll(/preload\("res:\/\/([^"]+)"\)/g)) {
      const diskPath = path.join(REPO_ROOT, 'godot', pm[1]);
      assert.ok(fs.existsSync(diskPath), `${rel} broken preload res://${pm[1]}`);
    }
  }
});

test('2. All 11 MONSTER_CAMP_TEMPLATES and 3 LAIR_TIER_SPECS exist with verified world_asset_pool_v1.json props', () => {
  const compSrc = readText('godot/scripts/seed_wilderness_composition.gd');
  const poolJson = readJson('godot/data/world_asset_pool_v1.json');
  const regJson = readJson('godot/data/full_catalog_registry.json');
  const poolIds = new Set(poolJson.entries.map((e) => e.assetId));
  const regById = new Map(regJson.entries.map((e) => [e.id, e]));

  const expectedArchetypes = [
    'goblin_watchtower_camp',
    'kobold_sunken_warren',
    'orc_rib_palisade_warcamp',
    'bandit_ruined_watchpost',
    'wolf_icebone_den',
    'spider_cocoon_hollow',
    'troll_slag_roost',
    'boarfolk_mud_stockade',
    'lizardfolk_fen_shrine_camp',
    'skeleton_sunken_crypt_camp',
    'drow_underdark_watch_camp',
  ];
  const archBlock = extractConstBlock(compSrc, 'MONSTER_CAMP_ARCHETYPES', '[', ']');
  const campBlock = extractConstBlock(compSrc, 'MONSTER_CAMP_TEMPLATES', '{', '}');
  for (const arch of expectedArchetypes) {
    assert.ok(archBlock.includes(`"${arch}"`), `MONSTER_CAMP_ARCHETYPES missing ${arch}`);
    assert.ok(campBlock.includes(`"${arch}":`), `MONSTER_CAMP_TEMPLATES missing ${arch}`);
  }

  assert.ok(campBlock.includes('c7_homeb_lizardfolk_'), 'lizardfolk camp must use real c7_homeb_lizardfolk_* assets');
  assert.ok(campBlock.includes('c9_clu_bell_hung_withered_altar'), 'skeleton crypt camp missing c9_clu_bell_hung_withered_altar');
  assert.ok(campBlock.includes('c10_run_sunken_stairwell_mouth'), 'skeleton crypt camp missing c10_run_sunken_stairwell_mouth');
  assert.ok(campBlock.includes('c7_homeb_drow_'), 'drow camp must use real c7_homeb_drow_* assets');
  assert.ok(campBlock.includes('c10_udk_ruin_drow_wrought_waylamp'), 'drow camp missing c10_udk_ruin_drow_wrought_waylamp');

  const tierBlock = extractConstBlock(compSrc, 'LAIR_TIER_SPECS', '{', '}');
  for (const [tierId, radius, minR, maxR] of [
    ['T1_outpost', '10.0', '2', '3'],
    ['T2_camp', '16.0', '4', '6'],
    ['T3_stronghold', '24.0', '6', '9'],
  ]) {
    assert.ok(tierBlock.includes(`"${tierId}":`), `LAIR_TIER_SPECS missing ${tierId}`);
    assert.ok(tierBlock.includes(`"footprint_radius_m": ${radius}`), `${tierId} missing footprint_radius_m ${radius}`);
    assert.ok(tierBlock.includes(`"min_roster": ${minR}`), `${tierId} missing min_roster ${minR}`);
    assert.ok(tierBlock.includes(`"max_roster": ${maxR}`), `${tierId} missing max_roster ${maxR}`);
  }

  const allPropIds = [...new Set([...extractEntryIds(campBlock), ...extractEntryIds(tierBlock)])];
  assert.ok(allPropIds.length >= 40, `Expected >= 40 unique camp/lair prop IDs, got ${allPropIds.length}`);
  for (const id of allPropIds) {
    assert.ok(poolIds.has(id), `Camp/lair prop ${id} missing from godot/data/world_asset_pool_v1.json`);
    const regEntry = regById.get(id);
    assert.ok(regEntry, `Camp/lair prop ${id} missing from godot/data/full_catalog_registry.json`);
    assert.equal(regEntry.worldBakeRoute, 'world_glb', `Camp/lair prop ${id} must be world_glb`);
    assert.ok(!['creature', 'fauna', 'pet'].includes(regEntry.category), `Camp/lair prop ${id} must not be static wildlife`);
  }

  for (const key of [
    '"lair_tier":',
    '"danger_tier":',
    '"weapon_rack_pos":',
    '"burrow_entry_pos":',
    '"asset_id"',
    '"offset"',
    '"scale"',
    '"rank_id":',
    '"weapon_id":',
    '"combat_set":',
    '"anchor":',
    '"props":',
    '"roster":',
  ]) {
    assert.ok(compSrc.includes(key), `monster_camp() missing required metadata key ${key}`);
  }
});

test('3. ECO_PARITY_DIGESTS stays bit-identical to Rust SYNTHETIC_PARITY_DIGESTS', () => {
  const compSrc = readText('godot/scripts/seed_wilderness_composition.gd');
  const rustSrc = readText('rust/seed_core/src/ecology_bands.rs');
  const gdDigests = [...extractConstBlock(compSrc, 'ECO_PARITY_DIGESTS', '[', ']').matchAll(/"([0-9a-f]{64})"/g)].map((m) => m[1]);
  const rsDigests = [...rustSrc.matchAll(/SYNTHETIC_PARITY_DIGESTS[^=]*=\s*\[([\s\S]*?)\];/g)][0]?.[1];
  assert.ok(rsDigests, 'Missing SYNTHETIC_PARITY_DIGESTS in rust/seed_core/src/ecology_bands.rs');
  const rsList = [...rsDigests.matchAll(/"([0-9a-f]{64})"/g)].map((m) => m[1]);
  assert.deepEqual(gdDigests, rsList, 'ECO_PARITY_DIGESTS drifted from Rust SYNTHETIC_PARITY_DIGESTS');
});

test('4. Every weapon_id across monster and NPC tables exists in godot/data/armory_v1.json with valid combat_set', () => {
  const armory = readJson('godot/data/armory_v1.json').entries;
  const compSrc = readText('godot/scripts/seed_wilderness_composition.gd');
  const ecoSrc = readText('godot/scripts/seed_npc_ecology_runtime.gd');
  const npcSrc = readText('godot/scripts/npc_appearance_presenter.gd');

  const monsterProfilesBlock = extractConstBlock(ecoSrc, 'MONSTER_ROLE_WEAPON_PROFILES', '{', '}');
  const specialRolesBlock = extractConstBlock(ecoSrc, 'CAMP_ROLE_SPECIAL_WEAPONS', '{', '}');
  const campDefaultsBlock = extractConstBlock(compSrc, 'CAMP_ROLE_WEAPON_DEFAULTS', '{', '}');
  const npcProfBlock = extractConstBlock(npcSrc, 'PROFESSION_ARMORY_WEAPONS', '{', '}');

  const requiredFamilies = [
    'goblin', 'kobold', 'orc', 'boarfolk', 'skeleton', 'lizardfolk',
    'bandit', 'ogre', 'troll', 'goatman', 'dragonkin', 'vampire', 'antfolk',
  ];
  for (const fam of requiredFamilies) {
    assert.ok(monsterProfilesBlock.includes(`"${fam}":`), `MONSTER_ROLE_WEAPON_PROFILES missing species ${fam}`);
    for (const tier of ['T0', 'T1', 'T2', 'T3']) {
      const famSliceIdx = monsterProfilesBlock.indexOf(`"${fam}":`);
      const nextSlice = monsterProfilesBlock.slice(famSliceIdx, famSliceIdx + 700);
      assert.ok(nextSlice.includes(`"${tier}":`), `${fam} missing weapon tier ${tier}`);
    }
  }

  const allWeapons = new Set([
    ...extractWeaponIds(monsterProfilesBlock),
    ...extractWeaponIds(specialRolesBlock),
    ...extractWeaponIds(campDefaultsBlock),
    ...extractWeaponIds(npcProfBlock),
  ]);
  assert.ok(allWeapons.size >= 40, `Expected >= 40 unique armory weapon IDs, got ${allWeapons.size}`);
  for (const wid of allWeapons) {
    const entry = armory[wid];
    assert.ok(entry, `Weapon ID ${wid} missing from godot/data/armory_v1.json`);
    assert.ok(entry.glb_path && entry.glb_path.endsWith('.glb'), `Weapon ${wid} missing valid glb_path`);
    assert.ok(Array.isArray(entry.grip_m) && entry.grip_m.length === 3, `Weapon ${wid} missing grip_m`);
  }

  // Verify declared combat_set values on monster profile entries are valid canonical sets.
  const validSets = new Set([
    '1h_sword', 'sword_shield', '2h_greatsword', '2h_hammer',
    'polearm_spear', '1h_axe', 'dagger_dual', 'bow_ranged', 'magic_staff',
  ]);
  for (const m of stripGdComments(monsterProfilesBlock).matchAll(/"combat_set":\s*"([^"]+)"/g)) {
    assert.ok(validSets.has(m[1]), `Unexpected combat_set ${m[1]} in MONSTER_ROLE_WEAPON_PROFILES`);
  }

  // Ensure mount_actor_weapon() and danger_tier_weights wiring exist.
  for (const tok of [
    'func mount_actor_weapon(',
    'func spawn_camp_roster_member(',
    'func despawn_camp_roster_member(',
    'func resolve_monster_weapon_profile(',
    'func resolve_biome_danger_tier(',
    'BIOME_RULES_DATA_PATH',
    '"danger_tier_weights"',
    'active_combat_set',
    'mount_actor_weapon(node, req_weapon_id',
  ]) {
    assert.ok(ecoSrc.includes(tok), `seed_npc_ecology_runtime.gd missing ${tok}`);
  }
});

test('5. WorldStreamingService hydrates camp props/roster physically and cleans up on unload/shutdown', () => {
  const streamSrc = readText('godot/scripts/world_services/world_streaming_service.gd');
  const npcSrc = readText('godot/scripts/npc_appearance_presenter.gd');

  for (const tok of [
    'var _hydrated_monster_camps: Dictionary = {}',
    'func _hydrate_monster_camp_physical(',
    'func _unload_monster_camps_for_chunk(',
    'func _unload_all_monster_camps(',
    'func _resolve_npc_ecology_runtime(',
    '_hydrate_monster_camp_physical(ckey, camp_meta)',
    '_unload_monster_camps_for_chunk(ckey)',
    '_unload_all_monster_camps()',
    'spawn_camp_roster_member',
    'despawn_camp_roster_member',
    'release_hydrated_hierarchy',
  ]) {
    assert.ok(streamSrc.includes(tok), `world_streaming_service.gd missing ${tok}`);
  }

  for (const tok of [
    'const Armory = preload("res://scripts/seed_armory.gd")',
    'func _resolve_armory_weapon_mesh(',
    'Armory.profile(',
    'armory_glb',
    'headless_fallback',
    '_build_sculpted_weapon_mesh(is_hammer)',
  ]) {
    assert.ok(npcSrc.includes(tok), `npc_appearance_presenter.gd missing ${tok}`);
  }
});
