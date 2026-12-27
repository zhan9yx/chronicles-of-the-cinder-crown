/**
 * @file tests/artisan-guild-tools-pack.test.js
 * Comprehensive verification suite for standalone pack_artisan_guild_tools
 * (6 equippable artisan guild trade tools pairing with NpcProfession in
 * daily_jobs.rs and round5-armory.mjs tool classification).
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  ARMORY_SOCKET_SPECS,
  ARTISAN_GUILD_TOOL_SPECS,
  NINE_CANONICAL_POLITY_IDS,
  PACK_BASE_CLASSES_USED,
  PACK_DOMAIN,
  PACK_ID,
  PACK_VERSION,
  createPack,
  entries,
  getEntries,
  pack,
} from '../src/content/packs/weapons_tools/artisan_guild_tools/index.js';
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
const PACK_DIR = path.resolve(__dirname, '../src/content/packs/weapons_tools/artisan_guild_tools');

const EXPECTED_TOOLS = Object.freeze([
  ['tl_dwf_copperanvil_runic_tongs', 'blacksmith', 'T2', 'tool', '', 'one', 'right'],
  ['tl_mir_mistfen_herbal_sickle', 'alchemist', 'T2', 'tool', '', 'one', 'right'],
  ['tl_for_emerald_lumber_felling_axe', 'woodcutter', 'T2', 'tool', '', 'two', 'right'],
  ['tl_udk_deepwell_crystal_pickaxe', 'miner', 'T3', 'tool', '', 'two', 'right'],
  ['tl_ast_scholar_brass_dividers', 'scholar', 'T3', 'tool', '', 'one', 'right'],
  ['tl_tvn_master_cook_copper_ladle', 'cook', 'T1', 'tool', '', 'one', 'right'],
]);

const EMOJI_RE = /(?:\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}]|\uFE0F|\u20E3)/u;
const SPACED_MIDDOT_RE = /\s\u00b7|\u00b7\s/;

test('pack metadata, exports, and AssetPackContract validation pass', () => {
  assert.equal(PACK_ID, 'pack_artisan_guild_tools');
  assert.equal(PACK_VERSION, '1.0.0');
  assert.equal(PACK_DOMAIN, 'weapons_tools');
  assert.deepEqual(PACK_BASE_CLASSES_USED, ['IsekaiRelicAndGuildArtifactBase']);
  assert.equal(NINE_CANONICAL_POLITY_IDS.length, 9);
  assert.equal(entries.length, 6);
  assert.equal(getEntries().length, 6);
  assert.equal(ARTISAN_GUILD_TOOL_SPECS.length, 6);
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

  const loaded = await pack.load();
  assert.equal(loaded.packId, PACK_ID);
  assert.equal(loaded.instances.length, 6);
  assert.equal(loaded.disposed, false);
  loaded.dispose();
  assert.equal(loaded.disposed, true);
  loaded.dispose();
  assert.equal(loaded.disposed, true);
});

test('all 6 tools classify accurately through round5-armory classifyArmoryEntry', () => {
  const byId = new Map(entries.map((e) => [e.id, e]));
  assert.equal(byId.size, EXPECTED_TOOLS.length);

  for (const [id, profession, tier, kind, combatSet, hand, primarySide] of EXPECTED_TOOLS) {
    const entry = byId.get(id);
    assert.ok(entry, `Missing entry ${id}`);
    assert.equal(entry.profession, profession);
    assert.equal(entry.tier, tier);
    assert.ok(entry.tags.includes('tool'), `${id}: missing tool tag`);
    assert.ok(entry.tags.includes('artisan_tools'), `${id}: missing artisan_tools tag`);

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
    assert.equal(sock.profession, profession);
    assert.equal(sock.tier, tier);
    assert.deepEqual(sock.tip_m, [], `${id}: tool tip_m must be []`);
  }
});

test('all 6 tools are single 6-connected components pre/post prune with 0 dropped voxels, drawCalls <= 10, 0 matte_voxel, and calibrated sockets', () => {
  for (const entry of entries) {
    const built = entry.buildAtomicBuffers({ lodLevel: 0 });
    assert.ok(Array.isArray(built.buffers) && built.buffers.length > 0, `${entry.id}: empty buffers`);
    assert.ok(built.stats.drawCalls > 0 && built.stats.drawCalls <= 10, `${entry.id}: drawCalls=${built.stats.drawCalls} exceeds <= 10`);
    assert.ok(built.stats.distinctColorCount >= 16, `${entry.id}: low distinctColorCount=${built.stats.distinctColorCount}`);

    // Pre/post prune zero-dropped-voxel invariant
    const audit = built.pruneAudit;
    assert.equal(audit.prePruneComponents, 1, `${entry.id}: prePruneComponents=${audit.prePruneComponents} (expected 1)`);
    assert.equal(audit.postPruneComponents, 1, `${entry.id}: postPruneComponents=${audit.postPruneComponents} (expected 1)`);
    assert.equal(audit.droppedVoxels, 0, `${entry.id}: droppedVoxels=${audit.droppedVoxels} (expected 0)`);
    assert.equal(countConnectedComponents(built.voxelGrid), 1, `${entry.id}: disconnected floating voxels detected`);

    const occ = computeOccupiedGridBounds(built.voxelGrid);
    assert.ok(occ.solidVoxels > 200, `${entry.id}: unexpectedly low solid voxel count (${occ.solidVoxels})`);

    for (const buf of built.buffers) {
      assert.notEqual(buf.materialKey, 'matte_voxel', `${entry.id}: forbidden matte_voxel material`);
      assert.notEqual(buf.materialKey, 'unknown_solid', `${entry.id}: forbidden unknown_solid material`);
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

    // Verify emissive_rune accents on runic tongs, crystal pickaxe, and brass dividers
    const matKeys = new Set(built.buffers.map((b) => b.materialKey));
    if (
      entry.id === 'tl_dwf_copperanvil_runic_tongs' ||
      entry.id === 'tl_udk_deepwell_crystal_pickaxe' ||
      entry.id === 'tl_ast_scholar_brass_dividers'
    ) {
      assert.ok(matKeys.has('emissive_rune'), `${entry.id}: missing emissive_rune element`);
    }

    // Verify LOD0 and LOD1 buildVisual()/build() handles
    const h0 = entry.buildVisual({ lodLevel: 0 });
    const h1 = entry.build({ lodLevel: 1 });
    assert.ok(h0.object3D.buffers.length > 0 && h1.object3D.buffers.length > 0, `${entry.id}: empty LOD buffers`);
    assert.ok(Math.abs(h0.bounds.min.y) <= 1e-4, `${entry.id}: ungrounded LOD0 min.y=${h0.bounds.min.y}`);
    assert.ok(Math.abs(h1.bounds.min.y) <= 1e-4, `${entry.id}: ungrounded LOD1 min.y=${h1.bounds.min.y}`);
    assert.ok(h1.stats.vertexCount <= h0.stats.vertexCount, `${entry.id}: LOD1 exceeds LOD0`);
    assert.equal(h0.armorySocketSpec.profession, entry.profession);
    assert.deepEqual(h0.armorySocketSpec.tip_m, []);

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
    assert.deepEqual(sock.tip_m, [], `${entry.id}: tip_m must be empty []`);
    if (sock.hand === 'two') {
      assert.ok(inBounds(sock.secondary_m), `${entry.id}: two-handed secondary_m out of bounds`);
      const sep = Math.hypot(
        sock.secondary_m[0] - sock.grip_m[0],
        sock.secondary_m[1] - sock.grip_m[1],
        sock.secondary_m[2] - sock.grip_m[2]
      );
      assert.ok(sep >= 0.22, `${entry.id}: two-handed grip separation too small (${sep.toFixed(3)}m)`);
    } else {
      assert.deepEqual(sock.secondary_m, [], `${entry.id}: one-handed secondary_m must be []`);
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
