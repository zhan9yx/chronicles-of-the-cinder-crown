/**
 * @file tests/legendary-boss-weapons-pack.test.js
 * Comprehensive verification suite for standalone pack_legendary_boss_weapons
 * (6 T4_legendary endgame boss-forged weapons).
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  ARMORY_SOCKET_SPECS,
  LEGENDARY_BOSS_WEAPON_SPECS,
  NINE_CANONICAL_POLITY_IDS,
  PACK_BASE_CLASSES_USED,
  PACK_DOMAIN,
  PACK_ID,
  PACK_VERSION,
  createPack,
  entries,
  getEntries,
  pack,
} from '../src/content/packs/weapons_tools/legendary_boss_weapons/index.js';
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
const PACK_DIR = path.resolve(__dirname, '../src/content/packs/weapons_tools/legendary_boss_weapons');

const EXPECTED_WEAPONS = Object.freeze([
  ['lgd_wep_magmacore_crusher_warhammer', 'cfam_cinder_magma_behemoth_crab', 'hammer', '2h_hammer', 'two', 'right'],
  ['lgd_wep_bog_lantern_halberd', 'cfam_mire_lantern_bog_stalker', 'spear', 'polearm_spear', 'two', 'right'],
  ['lgd_wep_dune_scorpion_glaive', 'cfam_sandstone_dune_scorpion_king', 'spear', 'polearm_spear', 'two', 'right'],
  ['lgd_wep_frostspine_glacier_greatsword', 'cfam_frostspine_glacier_yeti_alpha', 'greatsword', '2h_greatsword', 'two', 'right'],
  ['lgd_wep_cinder_crown_claymore', 'boss_cinder_abyss_cracked_throne', 'greatsword', '2h_greatsword', 'two', 'right'],
  ['lgd_wep_drow_matron_web_longbow', 'cfam_drow_matron_weaver', 'bow', 'bow_ranged', 'two', 'left'],
]);

const EMOJI_RE = /(?:\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}]|\uFE0F|\u20E3)/u;
const SPACED_MIDDOT_RE = /\s\u00b7|\u00b7\s/;
const ALLOWED_ATOMIC_KEYS = new Set(['version', 'ports', 'item']);

test('pack metadata, exports, and AssetPackContract validation pass', () => {
  assert.equal(PACK_ID, 'pack_legendary_boss_weapons');
  assert.equal(PACK_VERSION, '1.0.0');
  assert.equal(PACK_DOMAIN, 'weapons_tools');
  assert.deepEqual(PACK_BASE_CLASSES_USED, ['IsekaiRelicAndGuildArtifactBase']);
  assert.equal(NINE_CANONICAL_POLITY_IDS.length, 9);
  assert.equal(entries.length, 6);
  assert.equal(getEntries().length, 6);
  assert.equal(LEGENDARY_BOSS_WEAPON_SPECS.length, 6);
  assert.equal(Object.keys(ARMORY_SOCKET_SPECS).length, 6);

  const builtPack = createPack();
  assert.equal(builtPack.packId, PACK_ID);
  assert.equal(builtPack.entries.length, 6);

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
  assert.equal(summary.registeredCount, 6);
  assert.equal(registered.length, 6);

  for (const inst of registered) {
    const masked = inst.inspectArtifactView(false);
    const revealed = inst.inspectArtifactView(true);
    assert.equal(masked.isAppraised, false);
    assert.equal(revealed.isAppraised, true);
    assert.equal(revealed.rarity, 'legendary');
    assert.equal(revealed.stats.tier, 'T4_legendary');
  }

  const loaded = await pack.load();
  assert.equal(loaded.packId, PACK_ID);
  assert.equal(loaded.instances.length, 6);
  assert.equal(loaded.disposed, false);
  loaded.dispose();
  assert.equal(loaded.disposed, true);
  loaded.dispose();
  assert.equal(loaded.disposed, true);
});

test('all 6 legendary boss weapons classify accurately through round5-armory classifyArmoryEntry', () => {
  const byId = new Map(entries.map((e) => [e.id, e]));
  assert.equal(byId.size, EXPECTED_WEAPONS.length);

  for (const [id, bossSourceId, kind, combatSet, hand, primarySide] of EXPECTED_WEAPONS) {
    const entry = byId.get(id);
    assert.ok(entry, `Missing entry ${id}`);
    assert.equal(entry.bossSourceId, bossSourceId);
    assert.equal(entry.tier, 'T4_legendary');
    assert.ok(Object.isFrozen(entry.atomicSpec), `${id}: atomicSpec must be frozen`);
    for (const k of Object.keys(entry.atomicSpec)) {
      assert.ok(ALLOWED_ATOMIC_KEYS.has(k), `${id}: disallowed atomicSpec key "${k}"`);
    }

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
    assert.equal(sock.bossSourceId, bossSourceId);
    assert.equal(sock.tier, 'T4_legendary');
  }
});

test('all 6 weapons are single 6-connected components pre/post prune with 0 dropped voxels, drawCalls <= 10, 0 matte_voxel, and calibrated sockets', () => {
  for (const entry of entries) {
    const built = entry.buildAtomicBuffers({ lodLevel: 0 });
    assert.ok(Array.isArray(built.buffers) && built.buffers.length > 0, `${entry.id}: empty buffers`);
    assert.ok(built.stats.drawCalls > 0 && built.stats.drawCalls <= 10, `${entry.id}: drawCalls=${built.stats.drawCalls} exceeds <= 10`);
    assert.ok(built.stats.distinctColorCount >= 20, `${entry.id}: low distinctColorCount=${built.stats.distinctColorCount}`);

    // Pre/post prune zero-dropped-voxel invariant
    const audit = built.pruneAudit;
    assert.equal(audit.prePruneComponents, 1, `${entry.id}: prePruneComponents=${audit.prePruneComponents} (expected 1)`);
    assert.equal(audit.postPruneComponents, 1, `${entry.id}: postPruneComponents=${audit.postPruneComponents} (expected 1)`);
    assert.equal(audit.droppedVoxels, 0, `${entry.id}: droppedVoxels=${audit.droppedVoxels} (expected 0)`);
    assert.equal(countConnectedComponents(built.voxelGrid), 1, `${entry.id}: disconnected floating voxels detected`);

    const occ = computeOccupiedGridBounds(built.voxelGrid);
    assert.ok(occ.solidVoxels > 400, `${entry.id}: unexpectedly low solid voxel count (${occ.solidVoxels})`);

    let hasEmissive = false;
    for (const buf of built.buffers) {
      if (buf.materialKey === 'emissive_rune') hasEmissive = true;
      assert.notEqual(buf.materialKey, 'matte_voxel', `${entry.id}: forbidden matte_voxel material`);
      assert.notEqual(buf.materialKey, 'unknown_solid', `${entry.id}: forbidden unknown_solid material`);
      assert.ok(!['water', 'oil', 'magma'].includes(buf.materialKey), `${entry.id}: forbidden fluid placeholder "${buf.materialKey}"`);
      const resolved = resolveDeclaredMaterial(buf.materialKey);
      assert.ok(
        resolved && resolved.key !== 'matte_voxel' && resolved.key !== 'unknown_solid',
        `${entry.id}: undeclared materialKey "${buf.materialKey}"`
      );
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
    assert.equal(hasEmissive, true, `${entry.id}: legendary boss weapon must include emissive_rune accents`);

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
    assert.ok(inBounds(sock.tip_m), `${entry.id}: tip_m out of bounds`);
    assert.ok(inBounds(sock.secondary_m), `${entry.id}: two-handed secondary_m out of bounds`);
    const sep = Math.hypot(
      sock.secondary_m[0] - sock.grip_m[0],
      sock.secondary_m[1] - sock.grip_m[1],
      sock.secondary_m[2] - sock.grip_m[2]
    );
    assert.ok(sep >= 0.14, `${entry.id}: two-handed grip separation too small (${sep.toFixed(3)}m)`);

    // Verify bow geometry satisfies round5-armory bowProfile orientation (Y > Z > X)
    if (sock.kind === 'bow') {
      const extX = sock.bounds_max_m[0] - sock.bounds_min_m[0];
      const extY = sock.bounds_max_m[1] - sock.bounds_min_m[1];
      const extZ = sock.bounds_max_m[2] - sock.bounds_min_m[2];
      assert.ok(extY > extZ && extZ > extX, `${entry.id}: expected bow extentY > extentZ > extentX, got [${extX}, ${extY}, ${extZ}]`);
      assert.ok(Math.abs(sock.grip_m[2] - sock.secondary_m[2]) >= 0.12, `${entry.id}: bow string brace height too shallow`);
      assert.equal(entry.attachmentProfile.primarySocket, 'grip.L', `${entry.id}: bow primary socket must be grip.L`);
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
  assert.equal(files.length, 3);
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
