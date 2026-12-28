/**
 * @file tests/monster-race-arsenal-pack.test.js
 * Comprehensive verification suite for standalone pack_monster_race_arsenal
 * (24 craft-sculpted procedural weapons across 10 races/factions and T1 to T3).
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  ARMORY_SOCKET_SPECS,
  MONSTER_RACE_ARSENAL_SPECS,
  NINE_CANONICAL_POLITY_IDS,
  PACK_BASE_CLASSES_USED,
  PACK_DOMAIN,
  PACK_ID,
  PACK_VERSION,
  createPack,
  entries,
  getEntries,
  pack,
} from '../src/content/packs/weapons_tools/monster_race_arsenal/index.js';
import {
  computeOccupiedGridBounds,
  countConnectedComponents,
} from '../src/content/packs/weapons_tools/monster_race_arsenal/sculptHelpers.js';
import { validateAssetPackDescriptor } from '../src/contracts/validators.js';
import { registerIntoWorldContentRegistry } from '../src/content/packs/PackLoader.js';
import { classifyArmoryEntry } from '../scripts/export/round5-armory.mjs';
import { resolveDeclaredMaterial } from '../scripts/export/lib/semantic-materials.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PACK_DIR = path.resolve(__dirname, '../src/content/packs/weapons_tools/monster_race_arsenal');

const EXPECTED_WEAPONS = Object.freeze([
  ['mra_goblin_t1_jagged_shiv', 'goblin', 'T1', 'dagger', 'dagger_dual', 'one', 'right'],
  ['mra_goblin_t2_rust_choppa', 'goblin', 'T2', 'axe', '1h_axe', 'one', 'right'],
  ['mra_goblin_t3_skull_shaman_staff', 'goblin', 'T3', 'staff', 'magic_staff', 'two', 'right'],
  ['mra_orc_t1_notched_cleaver', 'orc', 'T1', 'sword', '1h_sword', 'one', 'right'],
  ['mra_orc_t2_ironjaw_battleaxe', 'orc', 'T2', 'axe', '1h_axe', 'one', 'right'],
  ['mra_orc_t3_redfang_warchief_greataxe', 'orc', 'T3', 'greataxe', '2h_greatsword', 'two', 'right'],
  ['mra_kobold_t1_mining_pick_spear', 'kobold', 'T1', 'spear', 'polearm_spear', 'two', 'right'],
  ['mra_kobold_t2_candle_fuse_crossbow', 'kobold', 'T2', 'crossbow', 'bow_ranged', 'two', 'right'],
  ['mra_kobold_t3_geode_sapper_maul', 'kobold', 'T3', 'hammer', '2h_hammer', 'two', 'right'],
  ['mra_boarfolk_t1_tusk_club', 'boarfolk', 'T1', 'club', '1h_axe', 'one', 'right'],
  ['mra_boarfolk_t3_ironbound_boar_spear', 'boarfolk', 'T3', 'spear', 'polearm_spear', 'two', 'right'],
  ['mra_skeleton_t1_corroded_gladius', 'skeleton', 'T1', 'sword', '1h_sword', 'one', 'right'],
  ['mra_skeleton_t2_bellbronze_halberd', 'skeleton', 'T2', 'spear', 'polearm_spear', 'two', 'right'],
  ['mra_skeleton_t3_crypt_warden_greatsword', 'skeleton', 'T3', 'greatsword', '2h_greatsword', 'two', 'right'],
  ['mra_lizardfolk_t1_reed_bone_harpoon', 'lizardfolk', 'T1', 'spear', 'polearm_spear', 'two', 'right'],
  ['mra_lizardfolk_t2_obsidian_macuahuitl', 'lizardfolk', 'T2', 'sword', '1h_sword', 'one', 'right'],
  ['mra_ogre_t2_ironbanded_tree_maul', 'ogre', 'T2', 'hammer', '2h_hammer', 'two', 'right'],
  ['mra_troll_t3_mammoth_rib_greatclub', 'troll', 'T3', 'hammer', '2h_hammer', 'two', 'right'],
  ['mra_drow_t2_venom_curved_sabre', 'drow', 'T2', 'sword', '1h_sword', 'one', 'right'],
  ['mra_drow_t3_spidersilk_hand_crossbow', 'drow', 'T3', 'crossbow', 'bow_ranged', 'two', 'right'],
  ['mra_cult_t2_cinder_ritual_dagger', 'cult', 'T2', 'dagger', 'dagger_dual', 'one', 'right'],
  ['mra_cult_t3_cracked_crown_censer_staff', 'cult', 'T3', 'staff', 'magic_staff', 'two', 'right'],
  ['mra_pirate_t1_boarding_cutlass', 'pirate', 'T1', 'sword', '1h_sword', 'one', 'right'],
  ['mra_pirate_t2_barnacle_buckler', 'pirate', 'T2', 'shield', 'sword_shield', 'offhand', 'left'],
]);

const EMOJI_RE = /(?:\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}]|\uFE0F|\u20E3)/u;
const SPACED_MIDDOT_RE = /\s\u00b7|\u00b7\s/;

test('pack metadata, exports, and AssetPackContract validation pass', () => {
  assert.equal(PACK_ID, 'pack_monster_race_arsenal');
  assert.equal(PACK_VERSION, '1.0.0');
  assert.equal(PACK_DOMAIN, 'weapons_tools');
  assert.deepEqual(PACK_BASE_CLASSES_USED, ['IsekaiRelicAndGuildArtifactBase']);
  assert.equal(NINE_CANONICAL_POLITY_IDS.length, 9);
  assert.equal(entries.length, 24);
  assert.equal(getEntries().length, 24);
  assert.equal(MONSTER_RACE_ARSENAL_SPECS.length, 24);
  assert.equal(Object.keys(ARMORY_SOCKET_SPECS).length, 24);

  const builtPack = createPack();
  assert.equal(builtPack.packId, PACK_ID);
  assert.equal(builtPack.entries.length, 24);

  const validation = validateAssetPackDescriptor(pack);
  assert.equal(validation.ok, true, `Validation errors: ${JSON.stringify(validation.errors)}`);
  assert.equal(validation.errors.length, 0);
});

test('PackLoader registerIntoWorldContentRegistry and load/dispose lifecycle succeed', async () => {
  const registered = [];
  const mockRegistry = {
    registerIsekaiRelicOrArtifact(inst) {
      registered.push(inst);
    },
  };
  const summary = registerIntoWorldContentRegistry(createPack(), mockRegistry);
  assert.equal(summary.packId, PACK_ID);
  assert.equal(summary.domain, PACK_DOMAIN);
  assert.equal(summary.registeredCount, 24);
  assert.equal(registered.length, 24);

  const loaded = await pack.load();
  assert.equal(loaded.packId, PACK_ID);
  assert.equal(loaded.instances.length, 24);
  assert.equal(loaded.disposed, false);
  loaded.dispose();
  assert.equal(loaded.disposed, true);
  loaded.dispose();
  assert.equal(loaded.disposed, true);
});

test('all 24 required weapons classify accurately through round5-armory classifyArmoryEntry', () => {
  const byId = new Map(entries.map((e) => [e.id, e]));
  assert.equal(byId.size, EXPECTED_WEAPONS.length);

  for (const [id, race, tier, kind, combatSet, hand, primarySide] of EXPECTED_WEAPONS) {
    const entry = byId.get(id);
    assert.ok(entry, `Missing entry ${id}`);
    assert.equal(entry.race, race);
    assert.equal(entry.tier, tier);

    const classified = classifyArmoryEntry(entry);
    assert.deepEqual(
      classified,
      { kind, combat_set: combatSet, hand, primary_side: primarySide },
      `Misclassified ${id}`
    );

    const sock = ARMORY_SOCKET_SPECS[id];
    assert.ok(sock, `Missing ARMORY_SOCKET_SPECS for ${id}`);
    assert.equal(sock.kind, kind);
    assert.equal(sock.combat_set, combatSet);
    assert.equal(sock.hand, hand);
    assert.equal(sock.primary_side, primarySide);
    assert.equal(sock.race, race);
    assert.equal(sock.tier, tier);
  }
});

test('all 24 weapons build valid finite buffers with zero matte_voxel, zero floating voxels, and calibrated sockets', () => {
  for (const entry of entries) {
    const built = entry.buildAtomicBuffers({ lodLevel: 0 });
    assert.ok(Array.isArray(built.buffers) && built.buffers.length > 0, `${entry.id}: empty buffers`);
    assert.ok(built.stats.drawCalls > 0 && built.stats.drawCalls <= 16, `${entry.id}: drawCalls=${built.stats.drawCalls}`);
    assert.ok(built.stats.distinctColorCount >= 16, `${entry.id}: low distinctColorCount=${built.stats.distinctColorCount}`);
    assert.equal(countConnectedComponents(built.voxelGrid), 1, `${entry.id}: disconnected floating voxels detected`);

    const occ = computeOccupiedGridBounds(built.voxelGrid);
    assert.ok(occ.solidVoxels > 100, `${entry.id}: unexpectedly low solid voxel count`);

    for (const buf of built.buffers) {
      assert.notEqual(buf.materialKey, 'matte_voxel', `${entry.id}: forbidden matte_voxel material`);
      assert.notEqual(buf.materialKey, 'unknown_solid', `${entry.id}: forbidden unknown_solid material`);
      const resolved = resolveDeclaredMaterial(buf.materialKey);
      assert.ok(resolved && resolved.key !== 'matte_voxel' && resolved.key !== 'unknown_solid',
        `${entry.id}: undeclared materialKey "${buf.materialKey}"`);
      assert.ok(buf.positions.length > 0 && buf.positions.length % 3 === 0, `${entry.id}: invalid positions`);
      assert.equal(buf.normals.length, buf.positions.length, `${entry.id}: normals length mismatch`);
      assert.equal(buf.colors.length, buf.positions.length, `${entry.id}: colors length mismatch`);
      assert.ok(buf.indices.length > 0 && buf.indices.length % 3 === 0, `${entry.id}: invalid indices`);
      for (let i = 0; i < buf.positions.length; i += 1) {
        assert.ok(Number.isFinite(buf.positions[i]), `${entry.id}: non-finite position`);
        assert.ok(Number.isFinite(buf.normals[i]), `${entry.id}: non-finite normal`);
        assert.ok(Number.isFinite(buf.colors[i]), `${entry.id}: non-finite color`);
      }
      for (let i = 0; i < buf.indices.length; i += 1) {
        assert.ok(Number.isInteger(buf.indices[i]) && buf.indices[i] >= 0, `${entry.id}: invalid index`);
      }
    }

    // Verify LOD0 and LOD1 buildVisual()/build() handles
    const h0 = entry.buildVisual({ lodLevel: 0 });
    const h1 = entry.build({ lodLevel: 1 });
    assert.ok(h0.object3D.buffers.length > 0 && h1.object3D.buffers.length > 0, `${entry.id}: empty LOD buffers`);
    assert.ok(Math.abs(h0.bounds.min.y) <= 1e-4, `${entry.id}: ungrounded LOD0 min.y=${h0.bounds.min.y}`);
    assert.ok(h1.stats.vertexCount <= h0.stats.vertexCount, `${entry.id}: LOD1 exceeds LOD0`);

    // Verify socket calibration matches built mesh bounds closely
    const sock = ARMORY_SOCKET_SPECS[entry.id];
    assert.equal(sock.bounds_min_m[1], 0, `${entry.id}: bounds_min_m.y must be 0`);
    assert.ok(Math.abs(sock.bounds_min_m[0] - h0.bounds.min.x) <= 0.002);
    assert.ok(Math.abs(sock.bounds_max_m[0] - h0.bounds.max.x) <= 0.002);
    assert.ok(Math.abs(sock.bounds_max_m[1] - h0.bounds.max.y) <= 0.002);
    assert.ok(Math.abs(sock.bounds_min_m[2] - h0.bounds.min.z) <= 0.002);
    assert.ok(Math.abs(sock.bounds_max_m[2] - h0.bounds.max.z) <= 0.002);

    const inBounds = (pt) =>
      pt.length === 3 &&
      pt[0] >= sock.bounds_min_m[0] - 0.01 && pt[0] <= sock.bounds_max_m[0] + 0.01 &&
      pt[1] >= sock.bounds_min_m[1] - 0.01 && pt[1] <= sock.bounds_max_m[1] + 0.01 &&
      pt[2] >= sock.bounds_min_m[2] - 0.01 && pt[2] <= sock.bounds_max_m[2] + 0.01;

    assert.ok(inBounds(sock.grip_m), `${entry.id}: grip_m out of bounds`);
    if (sock.kind === 'shield') {
      assert.deepEqual(sock.tip_m, [], `${entry.id}: shield tip_m must be []`);
      assert.deepEqual(sock.secondary_m, [], `${entry.id}: shield secondary_m must be []`);
    } else {
      assert.ok(inBounds(sock.tip_m), `${entry.id}: tip_m out of bounds`);
      if (sock.hand === 'two') {
        assert.ok(inBounds(sock.secondary_m), `${entry.id}: two-handed secondary_m out of bounds`);
        const sep = Math.hypot(
          sock.secondary_m[0] - sock.grip_m[0],
          sock.secondary_m[1] - sock.grip_m[1],
          sock.secondary_m[2] - sock.grip_m[2]
        );
        assert.ok(sep >= 0.08, `${entry.id}: two-handed grip separation too small (${sep.toFixed(3)}m)`);
      } else {
        assert.deepEqual(sock.secondary_m, [], `${entry.id}: one-handed secondary_m must be []`);
      }
    }

    assert.ok(Math.abs(Math.hypot(...sock.axis_m) - 1) <= 1e-4, `${entry.id}: axis_m not unit`);
    assert.ok(Math.abs(Math.hypot(...sock.face_m) - 1) <= 1e-4, `${entry.id}: face_m not unit`);

    h0.dispose();
    h0.dispose();
    h1.dispose();
    assert.equal(h0.disposed, true);
  }
});

test('pack source files have zero three imports, zero matte_voxel literals, zero spaced middots, and zero emoji', () => {
  const files = fs.readdirSync(PACK_DIR).filter((f) => f.endsWith('.js'));
  assert.ok(files.length >= 4);
  for (const file of files) {
    const src = fs.readFileSync(path.join(PACK_DIR, file), 'utf8');
    assert.ok(!/\bfrom\s+['"]three(?:\/|['"])/.test(src), `${file}: forbidden three import`);
    assert.ok(!/\bimport\s*\(\s*['"]three(?:\/|['"])/.test(src), `${file}: forbidden dynamic three import`);
    assert.ok(!/\brequire\s*\(\s*['"]three(?:\/|['"])/.test(src), `${file}: forbidden require('three')`);
    assert.ok(!/['"]matte_voxel['"]/.test(src), `${file}: forbidden matte_voxel literal`);
    assert.ok(!SPACED_MIDDOT_RE.test(src), `${file}: forbidden spaced middot`);
    assert.ok(!EMOJI_RE.test(src), `${file}: forbidden Unicode emoji`);
  }
});
