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

const TARGET_GD_FILES = [
  'godot/scripts/seed_wilderness_composition.gd',
  'godot/scripts/seed_capital_interior_and_patrol.gd',
  'godot/scripts/creature_animator.gd',
  'godot/scripts/world_services/world_society_service.gd',
  'godot/scripts/world_services/world_streaming_service.gd',
  'godot/tests/headless_botw_ecology_and_camps.gd',
];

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
      assert.ok(top && ch === top.expect, `${relPath}:${line} unbalanced '${ch}' (expected '${top?.expect ?? 'none'}' from line ${top?.line ?? '?'})`);
    }
  }
  assert.equal(stack.length, 0, `${relPath}: unclosed delimiter(s): ${JSON.stringify(stack.slice(0, 3))}`);
}

function extractCatalogIds(source) {
  const ids = new Set();
  for (const line of source.split('\n')) {
    const code = line.replace(/#.*$/, '');
    for (const m of code.matchAll(/"([^"]+)"/g)) {
      const s = m[1];
      if (/^(?:c\d+_|mc\d*_|eco_|lf_|fnd_|u_sec_|pi_item_)[a-z0-9_]+$/.test(s)) {
        ids.add(s);
      }
    }
  }
  return [...ids];
}

function aabbMinSepXZ(ax, az, ahx, ahz, bx, bz, bhx, bhz) {
  const dx = Math.max(0, Math.abs(ax - bx) - (ahx + bhx));
  const dz = Math.max(0, Math.abs(az - bz) - (ahz + bhz));
  if (dx === 0 && dz === 0) {
    return -Math.min((ahx + bhx) - Math.abs(ax - bx), (ahz + bhz) - Math.abs(az - bz));
  }
  return Math.hypot(dx, dz);
}

test('1. Hygiene, preloads, balanced delimiters, duplicate-func check, and zero static GDExt annotations', () => {
  for (const rel of TARGET_GD_FILES) {
    const src = readText(rel);
    assert.equal(SPACED_MIDDOT_RE.test(src), false, `${rel} must not contain spaced middots`);
    assert.equal(EMOJI_RE.test(src), false, `${rel} must not contain Unicode emoji`);
    assert.equal(STATIC_GDEXT_TYPE_RE.test(src), false, `${rel} must not use static Seed*Node annotations`);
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

test('2. All 7 monster camp archetypes exist with verified world_glb props, high-tier roles, and full metadata', () => {
  const compSrc = readText('godot/scripts/seed_wilderness_composition.gd');
  const registry = readJson('godot/data/full_catalog_registry.json');
  const byId = new Map(registry.entries.map((e) => [e.id, e]));

  const expectedArchetypes = [
    'goblin_watchtower_camp',
    'kobold_sunken_warren',
    'orc_rib_palisade_warcamp',
    'bandit_ruined_watchpost',
    'wolf_icebone_den',
    'spider_cocoon_hollow',
    'troll_slag_roost',
  ];
  const campBlock = extractConstBlock(compSrc, 'MONSTER_CAMP_TEMPLATES', '{', '}');
  for (const arch of expectedArchetypes) {
    assert.ok(campBlock.includes(`"${arch}":`), `Missing camp archetype ${arch}`);
  }

  for (const role of ['lookout', 'horn_blower', 'fire_bomber', 'shaman', 'chief', 'sapper', 'drummer', 'alpha', 'den_mother']) {
    assert.ok(campBlock.includes(`"role": "${role}"`), `Missing high-tier camp roster role: ${role}`);
  }

  const campIds = extractCatalogIds(campBlock);
  assert.ok(campIds.length >= 20, `Expected >= 20 verified camp prop GLB IDs, got ${campIds.length}`);
  for (const id of campIds) {
    const e = byId.get(id);
    assert.ok(e, `Camp asset ${id} missing from full_catalog_registry.json`);
    assert.equal(e.worldBakeRoute, 'world_glb', `Camp asset ${id} must be world_glb`);
    assert.ok(e.glbRelPath, `Camp asset ${id} must have glbRelPath`);
    assert.ok(!['creature', 'fauna', 'pet'].includes(e.category), `Camp asset ${id} must not be static wildlife`);
  }

  for (const key of [
    '"camp_id":',
    '"archetype":',
    '"faction":',
    '"center":',
    '"alarm_radius_m":',
    '"campfire_pos":',
    '"lookout_pos":',
    '"weapon_rack_pos":',
    '"burrow_entry_pos":',
    '"loot_chest_pos":',
    '"roster":',
    '"day_night_schedule":',
  ]) {
    assert.ok(compSrc.includes(key), `monster_camp() missing metadata key ${key}`);
  }
});

test('3. All 10 BotW emergent camp primitives match across Rust action_vocab.rs, ecology_ai.rs, and Godot creature_animator.gd', () => {
  const rustVocab = readText('rust/seed_core/src/action_vocab.rs');
  const rustEco = readText('rust/seed_core/src/ecology_ai.rs');
  const gdAnim = readText('godot/scripts/creature_animator.gd');

  const expectedPrims = [
    'roast_food',
    'warm_fire',
    'doze_nod',
    'blow_alarm_horn',
    'point_taunt',
    'rock_toss',
    'cower_rain',
    'campfire_banter',
    'celebrate_beat',
    'grab_weapon',
  ];

  const evalStart = gdAnim.indexOf('func _evaluate_pose(');
  const evalEnd = gdAnim.indexOf('func _apply_pose_to_target(');
  const evalBody = gdAnim.slice(evalStart, evalEnd);

  for (const prim of expectedPrims) {
    assert.ok(rustVocab.includes(`"${prim}"`), `Rust action_vocab.rs missing BotW primitive ${prim}`);
    assert.ok(evalBody.includes(`\t\t\t"${prim}":`), `Godot creature_animator.gd missing explicit match arm for ${prim}`);
  }
  assert.ok(rustEco.includes('pub fn decide_camp_life('), 'ecology_ai.rs must expose decide_camp_life');
  assert.ok(rustEco.includes('pub enum CampState'), 'ecology_ai.rs must expose CampState FSM');
});

test('4. 4 non-pilot capitals, 14 Rust-aligned room kits clearance verification, and verified world_glb furnishings', () => {
  const capSrc = readText('godot/scripts/seed_capital_interior_and_patrol.gd');
  const registry = readJson('godot/data/full_catalog_registry.json');
  const byId = new Map(registry.entries.map((e) => [e.id, e]));

  for (const cap of [
    'capital_copperanvil_ironvein',
    'capital_emeraldbough_whitebirch',
    'capital_ironthorn_frostgate',
    'capital_morningstar_dawncrest',
  ]) {
    assert.ok(capSrc.includes(`"${cap}":`), `Missing non-pilot capital profile ${cap}`);
  }

  const expectedRooms14 = [
    'tavern_inn',
    'blacksmith_forge',
    'alchemist_apothecary',
    'library_study',
    'noble_hall',
    'peasant_home',
    'kitchen_bakery',
    'shop_market_interior',
    'temple_shrine',
    'guardhouse_barracks',
    'warehouse_cellar',
    'bathhouse_courtyard',
    'guild_hall',
    'harbor_customs_dock',
  ];
  const kitsBlock = extractConstBlock(capSrc, 'INTERIOR_ROOM_KITS', '{', '}');
  const assetIds = extractCatalogIds(kitsBlock);
  assert.ok(assetIds.length >= 25, `Expected >= 25 unique furnishing GLBs across 14 room kits, got ${assetIds.length}`);
  for (const id of assetIds) {
    const e = byId.get(id);
    assert.ok(e, `Interior asset ${id} missing from full_catalog_registry.json`);
    assert.equal(e.worldBakeRoute, 'world_glb', `Interior asset ${id} must be world_glb`);
    assert.ok(e.glbRelPath, `Interior asset ${id} must have glbRelPath`);
  }

  // Verify every single room kit satisfies doorway sweep >= 1.25m, zero hearth-rug overlap, zero blocked window cone
  const roomHalfW = 4.0;
  const roomHalfD = 4.2;
  const winCenterX = -roomHalfW + 0.75;
  const winCenterZ = -0.5;
  const winHalfX = 0.75;
  const winHalfZ = 0.75;

  for (const roomId of expectedRooms14) {
    const re = new RegExp(`"${roomId}":\\s*\\[([\\s\\S]*?)\\n\\t\\],`);
    const rm = kitsBlock.match(re);
    assert.ok(rm, `Missing room kit ${roomId}`);
    const items = [];
    for (const im of rm[1].matchAll(/Vector3\(([-\d.]+),\s*([-\d.]+),\s*([-\d.]+)\)[\s\S]*?"half":\s*Vector2\(([-\d.]+),\s*([-\d.]+)\)([^}]*)/g)) {
      items.push({
        x: Number(im[1]),
        y: Number(im[2]),
        z: Number(im[3]),
        hx: Number(im[4]),
        hz: Number(im[5]),
        isHearth: im[6].includes('"is_hearth": true'),
        isRug: im[6].includes('"is_rug": true'),
        isTall: im[6].includes('"tall": true'),
      });
    }
    assert.ok(items.length >= 3, `Room kit ${roomId} should place >= 3 items`);
    for (const it of items) {
      if (it.y >= 1.5) continue;
      const doorSep = aabbMinSepXZ(it.x, it.z, it.hx, it.hz, 0.0, roomHalfD, 0.4, 0.0);
      assert.ok(doorSep >= 1.25, `${roomId} item at (${it.x},${it.z}) violates doorway clearance (${doorSep.toFixed(3)}m < 1.25m)`);
      if (it.isTall) {
        const winSep = aabbMinSepXZ(it.x, it.z, it.hx, it.hz, winCenterX, winCenterZ, winHalfX, winHalfZ);
        assert.ok(winSep >= 0.0, `${roomId} tall item at (${it.x},${it.z}) blocks 1.50m window light cone`);
      }
    }
    for (const h of items.filter((i) => i.isHearth)) {
      for (const r of items.filter((i) => i.isRug)) {
        const sep = aabbMinSepXZ(h.x, h.z, h.hx, h.hz, r.x, r.z, r.hx, r.hz);
        assert.ok(sep >= 0.65, `${roomId} hearth/rug overlap (${sep.toFixed(3)}m < 0.65m)`);
      }
    }
  }
});

test('5. WorldSocietyService camp FSM and WorldStreamingService interior/patrol wiring', () => {
  const socSrc = readText('godot/scripts/world_services/world_society_service.gd');
  const streamSrc = readText('godot/scripts/world_services/world_streaming_service.gd');
  const capSrc = readText('godot/scripts/seed_capital_interior_and_patrol.gd');

  for (const state of ['calm_routine', 'curious_investigate', 'horn_alarm_rally', 'coordinated_engage', 'retreat_burrow', 'victory_celebrate']) {
    assert.ok(socSrc.includes(`"${state}"`), `WorldSocietyService missing camp state ${state}`);
  }
  for (const tok of [
    'func register_monster_camp(',
    'func trigger_camp_intruder_sighting(',
    'func drop_camp_food_bait(',
    'func report_camp_casualty_or_victory(',
    'func step_monster_camps(',
    'society.camp_horn_alarm',
    'society.camp_bait_distracted',
    'get_patrol_and_caravan_plan',
  ]) {
    assert.ok(socSrc.includes(tok), `WorldSocietyService missing ${tok}`);
  }
  for (const tok of [
    'const CapitalInteriorAndPatrol = preload("res://scripts/seed_capital_interior_and_patrol.gd")',
    'func update_nearby_capital_interiors(',
    'func teardown_capital_interiors(',
    'func get_bridge_and_camp_patrol_plan(',
    'func get_frontier_guard_patrols(',
    'WildernessComposition.monster_camp(',
  ]) {
    assert.ok(streamSrc.includes(tok), `WorldStreamingService missing ${tok}`);
  }
  assert.ok(capSrc.includes('CAMP_DETOUR_BUFFER_M: float = 18.0'), 'Must enforce alarm_radius_m + 18m detour buffer');
  assert.ok(capSrc.includes('func extract_bridge_and_water_crossings('));
  assert.ok(capSrc.includes('func plan_caravan_route('));
  assert.ok(capSrc.includes('func build_frontier_guard_patrols('));
});
